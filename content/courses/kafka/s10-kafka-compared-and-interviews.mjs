/**
 * kafka — Chapter 10 — Kafka compared, and interviews / Chương 10 — So sánh Kafka, và phỏng vấn
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kafka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 10 — Kafka compared, and interviews|||Chương 10 — So sánh Kafka, và phỏng vấn",
  description: "Chọn đúng công cụ và trả lời có cơ sở.",
  lessons: [
    {
      title: "10.1 — Kafka vs RabbitMQ vs Redis Streams vs Pulsar vs SQS|||10.1 — Kafka vs RabbitMQ vs Redis Streams vs Pulsar vs SQS",
      slug: "kafka-10-1-so-sanh",
      type: "LESSON",
      isFreePreview: true,
      description: "Đặt lên bàn cân 5 hệ thống nhắn tin (Kafka, RabbitMQ, Redis Streams, Apache Pulsar, Amazon SQS) theo mô hình dữ liệu, thứ tự vs nghẽn đầu hàng, phát lại và tổng chi phí vận hành TCO — kèm thí nghiệm Redis Streams 8.2.2 thật và 2 mô phỏng Node.js.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.1 · Comparing Kafka with other brokers</span>
<h2>Kafka vs RabbitMQ vs Redis Streams vs Pulsar vs SQS: picking the right messaging engine by data model and real TCO</h2>
<p class="lead">Across Chapters 0 through 9, you learned Apache Kafka from disk segments and KRaft controllers to transactions, Debezium CDC, Kafka Streams, and production operations. That creates a dangerous temptation: once you hold a Kafka hammer, every async problem starts looking like a Kafka nail. This lesson puts <strong>Apache Kafka</strong> head-to-head against <strong>RabbitMQ</strong>, <strong>Redis Streams</strong>, <strong>Apache Pulsar</strong>, and <strong>Amazon SQS</strong> across three lenses that actually matter in engineering reviews and interviews: <strong>data and storage architecture</strong>, <strong>ordering vs replay vs head-of-line behavior</strong>, and <strong>total operational cost (hardware + on-call hours)</strong> — verified with a live Redis 8.2.2 Streams experiment and two deterministic Node.js simulations.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5 — Choosing Pub/Sub, Streams, Lists, or a Real Broker</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 — Message Queues with RabbitMQ</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">Cloud AWS 9.1 — SQS: Standard, FIFO, and Dead-Letter Queues</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3 — Queues, Logs, and Pub/Sub</a>: you already know the foundations of RabbitMQ exchanges/prefetch/DLX, SQS visibility timeout/FIFO/long polling, Redis Streams consumer groups, and the high-level split between queues, logs, and pub/sub. <strong>This lesson does not repeat those basics or their examples</strong> — instead, it delivers the full five-system comparison (bringing <strong>Apache Pulsar</strong> into the picture), contrasts their internal storage and scaling mechanics, measures Redis Streams silent trimming against Kafka disk retention live, and models real operational TCO across company stages.</p></div>

<h3>1. Five everyday analogies — one core trade-off behind every system</h3>
<p>Before opening a 30-cell feature table, anchor each of the five systems to one physical picture. Every operational strength and failure mode flows directly from how each tool stores bytes and tracks who has read them:</p>
<ul>
  <li><strong>Apache Kafka — a multi-volume shift logbook archived on cheap warehouse shelves (sequential disk):</strong> Entries are appended to partitioned logs on disk and stay there for days or weeks (default <code>log.retention.hours=168</code>). Reading never erases a line; each team (Consumer Group) keeps only its own bookmark (committed offset).</li>
  <li><strong>RabbitMQ — a smart post-office sorting room (AMQP 0-9-1):</strong> Senders drop letters at a routing desk (<code>exchange</code>), sorting rules (<code>bindings</code>) copy letters into specific pigeonholes (<code>queues</code>), and the broker actively pushes letters to mail carriers (bounded by <code>prefetch</code>). Once a carrier signs off (<code>ACK</code>), the classic queue removes that letter.</li>
  <li><strong>Redis Streams — an ultra-fast electronic whiteboard inside the meeting room (RAM):</strong> Introduced in Redis 5.0 (2018), it works like a mini append-only log with consumer groups (<code>XREADGROUP</code>), pending lists (PEL), and crash recovery (<code>XAUTOCLAIM</code>). Because the board lives in RAM, you cap its size with <code>MAXLEN</code> or <code>MINID</code> — and when the board fills up, old lines get wiped whether a slow team finished copying them or not.</li>
  <li><strong>Apache Pulsar — a library that separates the librarian desk from the bookshelves:</strong> Open-sourced by Yahoo and now an Apache top-level project, Pulsar splits stateless <strong>Brokers</strong> (serving clients) from <strong>Apache BookKeeper</strong> (distributed segment storage across <em>bookies</em>). Adding a new broker requires zero historical partition copying, and a single topic supports four subscription modes (<code>Exclusive</code>, <code>Failover</code>, <code>Shared</code>, and <code>Key_Shared</code>) — combining streaming and work-queue styles on one platform.</li>
  <li><strong>Amazon SQS — a fully outsourced managed mailbox service:</strong> AWS runs every server, disk, and Multi-AZ replica behind an HTTP API. You pay per request (with batching up to 10 messages per call) and spend near-zero hours patching brokers. In exchange, once a worker deletes a message, it is gone — there is no built-in multi-group replay, and fan-out requires pairing with <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-2-sns">Amazon SNS</a>.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Apache Kafka</span><span class="lz-v"><strong>Coupled disk log (broker = compute + disk segments):</strong> Sequential I/O + OS page cache, pull batches, dumb broker / smart consumer. Scaling brokers historically moves partition data unless Tiered Storage is enabled (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Lesson 9.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">RabbitMQ</span><span class="lz-v"><strong>Smart routing broker (Exchange → Binding → Queue):</strong> Push delivery with <code>prefetch</code>, per-message ACK/NACK and deletion. Quorum Queues add Raft replication for durability; RabbitMQ Streams adds an optional append-only log mode for simpler replay cases.</span></div>
  <div class="lz-layer"><span class="lz-k">Redis Streams</span><span class="lz-v"><strong>In-memory log (radix tree / listpack in RAM + optional AOF/RDB):</strong> Sub-millisecond pull with <code>XREADGROUP</code> and PEL. Fast and convenient when Redis already exists, but bounded by RAM cost and silent trimming under <code>MAXLEN</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Apache Pulsar</span><span class="lz-v"><strong>Two-tier decoupled architecture (Stateless Brokers + BookKeeper + Metadata Store):</strong> Messages write to distributed ledger segments across bookies; supports native multi-tenancy, tiered offloading, and 4 subscription modes (including <code>Key_Shared</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Amazon SQS</span><span class="lz-v"><strong>Serverless pull queue (Standard &amp; FIFO):</strong> Multi-AZ managed by AWS, visibility timeout + native DLQ + redrive. No broker servers to patch, max 14-day retention, no replay after <code>DeleteMessage</code>, fan-out via SNS → multiple SQS queues.</span></div>
</div>

<h3>2. Master comparison matrix — all five systems side by side</h3>
<p>Use this matrix during architecture design reviews. Notice how no single column wins every row — every "Yes" on one line creates a cost on another line:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Apache Kafka 4.x (KRaft)</th>
      <th>RabbitMQ (AMQP / Quorum)</th>
      <th>Redis Streams</th>
      <th>Apache Pulsar</th>
      <th>Amazon SQS (Standard / FIFO)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Core data model</strong></td>
      <td>Partitioned append-only log on disk</td>
      <td>Exchange → Queue (classic/quorum); optional Streams</td>
      <td>In-memory append-only stream with PEL</td>
      <td>Segmented distributed log (BookKeeper ledgers)</td>
      <td>Managed pull-based work queue</td>
    </tr>
    <tr>
      <td><strong>Delivery style</strong></td>
      <td>Pull batches (<code>poll()</code>)</td>
      <td>Push (bounded by <code>prefetch</code>)</td>
      <td>Pull (<code>XREADGROUP</code>)</td>
      <td>Broker-managed dispatch (4 subscription modes)</td>
      <td>Pull (long polling up to 20s, batch up to 10)</td>
    </tr>
    <tr>
      <td><strong>Ordering guarantee</strong></td>
      <td>Strict FIFO <em>within 1 partition</em> (keyed via <code>murmur2</code>)</td>
      <td>Single queue + single consumer; breaks with competing workers/retries</td>
      <td>Strict FIFO within 1 stream key; consumer groups compete across entries</td>
      <td>Strict per partition (<code>Exclusive</code>/<code>Failover</code>) or per key (<code>Key_Shared</code>)</td>
      <td>Standard: best-effort (setting <code>MessageGroupId</code> turns on fair queues, not ordering); FIFO: strict per <code>MessageGroupId</code></td>
    </tr>
    <tr>
      <td><strong>Multi-service fan-out</strong></td>
      <td>Native — each service uses its own <code>group.id</code></td>
      <td>Via Fanout/Topic Exchange copying to N queues</td>
      <td>Native — multiple consumer groups on 1 stream</td>
      <td>Native — independent subscriptions with separate cursors</td>
      <td>Needs Amazon SNS topic fanning into N SQS queues</td>
    </tr>
    <tr>
      <td><strong>Retention &amp; replay</strong></td>
      <td>Days/weeks/compacted on cheap disk (+ Tiered Storage); rewind offset anytime</td>
      <td>Deleted after ACK (classic/quorum); replay only via RabbitMQ Streams</td>
      <td>Short RAM window (<code>MAXLEN</code>/<code>MINID</code>); slow consumers risk silent data loss</td>
      <td>Deletes once all existing subscriptions ACK by default (<code>retention=0</code>); keeps ACKed data for late subscriptions &amp; cursor reset when a retention policy or tiered offload is enabled on BookKeeper</td>
      <td>Up to 14 days <em>unconsumed</em>; gone forever once deleted (no multi-group replay)</td>
    </tr>
    <tr>
      <td><strong>Per-message ACK / slow jobs</strong></td>
      <td>Consumer groups commit offsets in order, so slow jobs can block a partition and trigger a rebalance (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>). Share groups (production-ready since 4.2) acknowledge record by record, allow more consumers than partitions and count deliveries; 4.4 adds a DLQ for them. You lose ordering, and there is still no per-job delay or priority (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>).</td>
      <td>Strong — individual ACK/NACK, DLX, priorities (quorum queues have 32 levels since 4.3)</td>
      <td>Good — individual <code>XACK</code> in PEL + <code>XAUTOCLAIM</code></td>
      <td>Strong — supports cumulative ACK (stream) AND individual ACK (<code>Shared</code>/<code>Key_Shared</code>)</td>
      <td>Strong — per-message visibility timeout + <code>DeleteMessage</code> + DLQ</td>
    </tr>
    <tr>
      <td><strong>Scaling brokers / storage</strong></td>
      <td>Coupled: adding a broker requires partition reassignment data copy (unless Tiered Storage)</td>
      <td>Scale queues across nodes; single huge queue still has throughput ceilings</td>
      <td>Vertical RAM scaling or manual sharding across Redis Cluster slots</td>
      <td>Decoupled: add brokers or bookies independently; zero historical copy for new segments</td>
      <td>Automatic &amp; invisible (Standard scales elastically; FIFO has per-queue throughput quotas)</td>
    </tr>
    <tr>
      <td><strong>Streaming ecosystem</strong></td>
      <td>Richest: Kafka Connect, Debezium, Kafka Streams, Flink, Schema Registry</td>
      <td>Broad AMQP/MQTT/STOMP client libraries, Spring AMQP</td>
      <td>Tiny footprint inside Redis; pairs with BullMQ/caching</td>
      <td>Pulsar Functions, Pulsar IO, KoP (Kafka-protocol handler on Pulsar), native multi-tenancy</td>
      <td>Deep AWS integration (Lambda triggers, IAM, CloudWatch, EventBridge)</td>
    </tr>
    <tr>
      <td><strong>Operational footprint</strong></td>
      <td>Medium-High: ≥ 3 KRaft brokers, JVM/page cache, partition &amp; lag ops (or rent Managed: <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Lesson 9.4</a>)</td>
      <td>Medium: ≥ 3 nodes for Quorum HA, Erlang VM memory watermarks, queue depth care</td>
      <td>Low if Redis already runs; watch RAM ceiling and <code>noeviction</code></td>
      <td>High self-hosted: Stateless Brokers + BookKeeper Bookies + Metadata Store (ZooKeeper/etcd)</td>
      <td>Lowest: zero servers to patch or upgrade; watch IAM policy, DLQ alerts, and request bill</td>
    </tr>
  </tbody>
</table>

<p><strong>A sixth name you will meet: <a href="https://docs.nats.io/nats-concepts/jetstream" target="_blank" rel="noopener">NATS JetStream</a></strong> (NATS Server 2.15). It adds stored streams with replay and per-message acknowledgement to the lightweight NATS server. Consider it when you want a small binary for service messaging, edge or IoT. Its connector and stream-processing ecosystem is much smaller than Kafka's.</p>
<p><strong>Versions behind this table (December 2026):</strong></p>
<ul>
  <li><strong>RabbitMQ 4.4</strong> (<a href="https://www.rabbitmq.com/release-information" target="_blank" rel="noopener">releases</a>).</li>
  <li><strong>Apache Pulsar 5.0</strong> adds scalable topics and removes the old "classic" <code>Shared</code>/<code>Key_Shared</code> dispatchers. The subscription modes themselves stay (<a href="https://pulsar.apache.org/release-notes/" target="_blank" rel="noopener">release notes</a>).</li>
  <li><strong>Amazon SQS</strong> accepts messages up to 1 MiB (<a href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html" target="_blank" rel="noopener">quotas</a>).</li>
</ul>

<h3>3. Deep dive into data models — what actually differs under the hood</h3>
<p>Three architectural splits explain almost every real-world surprise when teams switch between these five tools:</p>

<h4>Split A: Coupled Disk Log (Kafka) vs Decoupled Two-Tier Log (Apache Pulsar)</h4>
<p>In classic Apache Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>), a broker owns both the network serving loop and the local disk files for its assigned partition replicas. That design is remarkably simple and fast (sequential writes + OS page cache + zero-copy), which is why Kafka has dominated high-throughput event streaming for over a decade. The trade-off appears during scaling (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a>): if 3 brokers each hold 40 GiB of logs and you add a 4th broker, the new broker starts empty until you run partition reassignment and stream gigabytes of historical data across the network (Tiered Storage eases this for older segments by offloading them to object storage, as discussed in <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Lesson 9.4</a>).</p>
<p><strong>Apache Pulsar</strong> attacks that exact coupling by splitting serving and storage into two separate layers. Stateless <strong>Pulsar Brokers</strong> handle client connections and caching, while <strong>Apache BookKeeper</strong> stores topic partitions as a chain of immutable <em>ledgers</em> (segments) striped across storage nodes called <em>bookies</em>. When you add a new broker or bookie, new segments immediately land on the new capacity without copying old gigabytes. Even better, Pulsar exposes <strong>four subscription modes</strong> on the same topic:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Exclusive &amp; Failover (Kafka-like stream order)</div><div class="lz-nsub">One active consumer per partition (with standby consumers ready on Failover). Preserves strict partition order using cumulative ACK — just like Kafka's consumer group model.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Shared (RabbitMQ/SQS-like competing work queue)</div><div class="lz-nsub">Many consumers pull from the <em>same</em> partition round-robin and acknowledge messages individually (selective ACK). Scaling workers is no longer capped by partition count, at the cost of relaxing order.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Key_Shared (Per-key order + horizontal scale beyond partition count)</div><div class="lz-nsub">Multiple consumers share one partition, while the broker pins all messages with the same key (e.g., <code>room-01</code>) to one consumer. One slow key no longer blocks unrelated keys sharing the same partition!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The hidden price of Pulsar's flexibility</div><div class="lz-nsub">Operating Pulsar yourself means running, monitoring, and upgrading <strong>three</strong> distributed components: Pulsar Brokers + BookKeeper Bookies + a Metadata Store (such as ZooKeeper or etcd). Kafka 4.0+ dropped ZooKeeper entirely into a single Kafka KRaft runtime.</div></div></div>
</div>

<h4>Split B: Disk-Backed Retention (Kafka/Pulsar) vs RAM-Capped Trimming (Redis Streams)</h4>
<p>Redis Streams looks deceptively similar to Kafka on paper: append-only IDs, multiple consumer groups, crash recovery. The physical difference is where the bytes live. Because Redis keeps active stream entries in <strong>RAM</strong>, production teams must bound every stream with <code>MAXLEN</code> (or <code>MINID</code>) to prevent Redis from hitting <code>maxmemory</code> and rejecting writes. Crucially, <strong>by default <code>MAXLEN</code> trims old entries by stream length alone — it does NOT check whether every consumer group has read or acknowledged them!</strong> Redis 8.2 added an <a href="https://redis.io/docs/latest/commands/xadd/" target="_blank" rel="noopener"><code>ACKED</code> option</a> to <code>XADD</code> and <code>XTRIM</code> that removes only entries every group has read and acknowledged.</p>

<h4>Demo 1 (REAL Redis 8.2.2 vs Simulated Kafka Disk Log) — Watching silent data loss under <code>MAXLEN</code></h4>
<p>This script runs against a <strong>real local <code>redis-server</code> 8.2.2</strong> (started temporarily on port <code>20041</code> using <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>, with <code>ioredis</code>) and compares it side-by-side against a minimal Kafka disk-retention simulation. Scenario: <strong>LabFlow campus door badge swipes</strong> (<code>labflow:badge:events</code>, 200 swipe events, Redis capped at <code>MAXLEN 50</code>). Group <code>realtime-door-group</code> stays online and reads continuously, while <code>audit-export-group</code> goes offline during a deployment/maintenance window and comes back after the spike:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-10-1-so-sanh/01-redis-streams-that-vs-mo-phong-kafka.mjs</span>
<span class="tok-comment">// Requires cong-cu/redis-tam.mjs (from Lesson 0.2) and ioredis</span>
await redis.xgroup(<span class="tok-string">'CREATE'</span>, STREAM_KEY, <span class="tok-string">'realtime-door-group'</span>, <span class="tok-string">'0'</span>, <span class="tok-string">'MKSTREAM'</span>);
await redis.xgroup(<span class="tok-string">'CREATE'</span>, STREAM_KEY, <span class="tok-string">'audit-export-group'</span>, <span class="tok-string">'0'</span>, <span class="tok-string">'MKSTREAM'</span>);

for (let i = 1; i &lt;= TOTAL_EVENTS; i++) {
  const payload = JSON.stringify({
    seq: i,
    cardId: &#96;SV-&#36;{String((i % 25) + 1).padStart(3, <span class="tok-string">'0'</span>)}&#96;,
    door: &#96;LAB-B&#36;{(i % 4) + 1}&#96;,
    action: i % 2 === 0 ? <span class="tok-string">'EXIT'</span> : <span class="tok-string">'ENTER'</span>,
  });

  <span class="tok-comment">// Real Redis Streams: exact MAXLEN caps RAM deterministically</span>
  await redis.xadd(STREAM_KEY, <span class="tok-string">'MAXLEN'</span>, String(REDIS_MAXLEN), <span class="tok-string">'*'</span>, <span class="tok-string">'data'</span>, payload);
  kafkaSim.append(payload);

  if (i % 10 === 0) {
    <span class="tok-comment">// Only realtime-door-group is online; audit-export-group is offline</span>
    const res = await redis.xreadgroup(
      <span class="tok-string">'GROUP'</span>, <span class="tok-string">'realtime-door-group'</span>, <span class="tok-string">'door-w1'</span>,
      <span class="tok-string">'COUNT'</span>, <span class="tok-string">'50'</span>, <span class="tok-string">'STREAMS'</span>, STREAM_KEY, <span class="tok-string">'&gt;'</span>
    );
    ...
  }
}</code></pre>

<p>Run it from the workspace root (Node 22+, with <code>redis-server</code> installed):</p>
<pre><code class="language-bash">node chay/kafka-10-1-so-sanh/01-redis-streams-that-vs-mo-phong-kafka.mjs</code></pre>

<p>Real execution output (measured on the authoring machine — macOS arm64, Node v26.8.1, Redis 8.2.2; exact byte footprint in <code>MEMORY USAGE</code> may vary slightly by Redis build/platform, while event counts are deterministic):</p>
<div class="out">[THẬT: Redis Streams 8.2.2] đối chiếu [MÔ PHỎNG — không phải Kafka thật]
Kịch bản: LabFlow quẹt thẻ cửa phòng lab (200 sự kiện, Redis MAXLEN=50)

Hệ thống                        | Realtime đọc | Audit (tắt→bật) | Mất ngầm | Phát lại | Còn lưu
--------------------------------+--------------+-----------------+----------+----------+--------
Redis Streams thật (MAXLEN=50)  |      200/200 |          50/200 |      150 |   50/200 | 50 mục (~10983 B RAM)
Kafka đĩa (mô phỏng, lưu 7 ngày)|      200/200 |         200/200 |        0 |  200/200 | 200 mục (đĩa)

=&gt; Trên Redis Streams thật: audit-export-group bật lại chỉ thấy từ sự kiện #151 tới #200.
=&gt; 150 sự kiện đầu bị MAXLEN cắt mất NGẦM trong lúc nhóm tắt — Redis không hề báo lỗi!
=&gt; Trên mô phỏng đĩa Kafka (retention 7 ngày): cả 2 nhóm nhận đủ 200/200 và phát lại trọn vẹn từ offset 0.</div>

<p>Read those numbers twice. On real Redis 8.2.2, <code>realtime-door-group</code> received <code>200/200</code> — everything looked green on the live dashboard. Meanwhile, <code>audit-export-group</code> came back online, called <code>XREADGROUP</code> with zero exceptions, and quietly started at badge swipe <code>#151</code>: <strong>150 security audit events vanished forever without a single error log!</strong> And when an engineer later ran <code>XRANGE</code> to replay the morning, only <code>50/200</code> entries remained in RAM (~10,983 bytes). That single experiment explains why Redis Streams is great for low-latency, short-window fan-out (with strict lag alerts), while Kafka's disk-backed retention exists for multi-day durability and replay.</p>
<p><strong>The same run with <code>ACKED</code>:</strong> on Redis 8.2.2, writing with <code>XADD labflow:badge:events ACKED MAXLEN 50 * …</code> and acknowledging in the online group lets <code>audit-export-group</code> receive <code>200/200</code> instead of <code>50/200</code>. The cost is memory: the stream kept all 200 entries despite <code>MAXLEN 50</code>, because it now grows with the slowest group. A group that never comes back can fill the RAM, so you still need a lag alert.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating Redis Streams with a small <code>MAXLEN</code> as a "cheaper Kafka".</strong> Teams often see <code>XREADGROUP</code> and think they can drop Kafka for compliance logs or billing events while capping Redis at <code>MAXLEN ~ 100000</code>. The first time a downstream consumer hangs during a traffic spike, Redis silently evicts unread entries from the head of the stream, unless you write with <code>ACKED</code> (Redis 8.2+). To use Redis Streams safely, either size <code>MAXLEN</code> far above your worst-case downtime × peak rate <em>and</em> alert when group lag reaches 30% of <code>MAXLEN</code>, or move durable multi-day event streams to Kafka/Pulsar.</p></div>

<h4>Split C: Partition-Level Ordering vs Head-of-Line Blocking across all five systems</h4>
<p>Every backend engineer eventually gets hit by this "what if": <em>What happens if one slow event (say, generating a heavy PDF certificate for <code>room-01</code>) lands at the front of a queue or partition while 19 fast events sit right behind it?</em></p>
<ul>
  <li><strong>Apache Kafka (1 consumer per partition):</strong> If <code>room-01</code> and <code>room-04</code> hash onto the same partition <code>P0</code>, a slow event on <code>room-01</code> blocks <em>not only</em> subsequent events for <code>room-01</code>, but also every event for <code>room-04</code> on <code>P0</code>! That is <strong>head-of-line blocking</strong>. (And if processing takes longer than <code>max.poll.interval.ms</code>, default 300,000 ms, the consumer gets kicked out and triggers a rebalance storm — <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>.)</li>
  <li><strong>Apache Kafka share group (4.2+):</strong> Several consumers read the same partition and acknowledge records one by one, so the slow <code>room-01</code> event no longer holds back <code>room-04</code>. Processing order inside the partition is not guaranteed. Each record is locked for 30 seconds by default, so longer work must renew the lock (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>).</li>
  <li><strong>RabbitMQ &amp; Amazon SQS Standard (competing workers):</strong> Workers grab individual messages and ACK them independently. Worker 2 and Worker 3 skip right past the slow message — completing the batch faster, <em>at the cost of breaking strict per-room order</em>.</li>
  <li><strong>Amazon SQS FIFO (<code>MessageGroupId</code>) &amp; Apache Pulsar (<code>Key_Shared</code>):</strong> Lock ordering strictly per key/group (<code>room-01</code>) rather than blocking the entire partition. <code>room-01</code> stays strictly ordered while <code>room-04</code> runs immediately on another worker!</li>
</ul>

<h4>Demo 2 (Pure Node.js simulation) — Running all 5 systems through the exact same 3 architectural tests</h4>
<p>Run <code>chay/kafka-10-1-so-sanh/02-mo-phong-5-he-thong-cung-kich-ban.mjs</code> (Node 22+, zero dependencies). Scenario: <strong>LabFlow Exam Proctoring &amp; Certificate Pipeline</strong> (120 events across 6 exam rooms). It tests (A) 3-service fan-out + late BI join, (B) 1 slow 5-tick event on <code>room-01</code> vs 35 fast 1-tick events with 3 workers, and (C) adding a 4th broker when 120 GiB already sits on disk:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-10-1-so-sanh/02-mo-phong-5-he-thong-cung-kich-ban.mjs</span>
<span class="tok-comment">// Comparing Kafka (partition lock), RabbitMQ/SQS Standard (competing), and SQS FIFO/Pulsar Key_Shared (key lock)</span>
if (mode === <span class="tok-string">'kafka'</span>) {
  const next = queues[w.id].shift(); <span class="tok-comment">// Worker owns 1 partition exclusively</span>
  if (next) { w.item = next; w.busy = next.cost; }
} else if (mode === <span class="tok-string">'competing'</span>) {
  const next = shared.shift();       <span class="tok-comment">// Any free worker grabs next item (breaks key order)</span>
  if (next) { w.item = next; w.busy = next.cost; }
} else if (mode === <span class="tok-string">'key_locked'</span>) {
  <span class="tok-comment">// SQS FIFO (MessageGroupId) / Pulsar Key_Shared: only lock keys currently in flight</span>
  const activeKeys = new Set(workers.filter((x) =&gt; x.item).map((x) =&gt; x.item.key));
  const idx = shared.findIndex((it) =&gt; !activeKeys.has(it.key));
  if (idx &gt;= 0) {
    const [next] = shared.splice(idx, 1);
    w.item = next; w.busy = next.cost;
  }
}</code></pre>

<pre><code class="language-bash">node chay/kafka-10-1-so-sanh/02-mo-phong-5-he-thong-cung-kich-ban.mjs</code></pre>

<p>Real execution output (authoring machine: macOS arm64, Node v26.8.1; all counts are deterministic):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka/RabbitMQ/Pulsar/SQS thật]
Kịch bản: LabFlow giám sát thi &amp; cấp chứng chỉ (120 sự kiện, 6 phòng thi)

=== PHẦN A: 3 DỊCH VỤ ĐỘC LẬP &amp; PHÁT LẠI KHI BI-ANALYTICS CẮM TRỄ Ở SỰ KIỆN #90 ===
Hệ thống                          | Notify  | AntiCheat | BI (cắm trễ) | Phát lại từ #1
----------------------------------+---------+-----------+--------------+---------------------------------------
Apache Kafka (3 group độc lập)    | 120/120 |   120/120 |      120/120 | Có (tua offset=0, giữ mặc định 7 ngày)
RabbitMQ (1 queue dùng chung)     |  60/120 |    60/120 |        0/120 | Không (đã xoá sau ACK)
RabbitMQ (Fanout -&gt; 3 queue)      | 120/120 |   120/120 |       30/120 | Không (chỉ từ lúc bind)
Redis Streams (MAXLEN=40)         | 120/120 |   120/120 |       70/120 | Một phần (40 cũ RAM + 30 mới)
Apache Pulsar (3 sub, retention)  | 120/120 |   120/120 |      120/120 | Có (reset cursor; cần bật retention)
Amazon SQS (SNS -&gt; 3 queue)       | 120/120 |   120/120 |       30/120 | Không (xoá sau Delete)
Lưu ý Pulsar: mặc định retention = 0 (xoá ngay khi mọi subscription hiện có đã ACK); chỉ giữ cho nhóm đến sau / reset cursor khi bật retention policy hoặc tiered offload.

=== PHẦN B: 1 TIN NẶNG (5 NHỊP) Ở room-01 — 36 TIN, 3 WORKER, 3 PARTITION ===
Chế độ giao nhận                        | Sai thứ tự | room-04 xong (nhịp) | Cả lô xong (nhịp)
----------------------------------------+------------+---------------------+------------------
Kafka (1 consumer/partition, P0 chung)  |          0 |                  16 |                16
RabbitMQ / SQS Standard (Shared queue)  |          1 |                  13 |                14
SQS FIFO / Pulsar Key_Shared (khoá key) |          0 |                  13 |                14

=== PHẦN C: THÊM BROKER THỨ 4 KHI ĐANG LƯU 120 GiB DỮ LIỆU LỊCH SỬ ===
- Apache Kafka (đĩa gắn liền broker, chưa bật Tiered Storage): cần chép ~30 GiB qua mạng khi reassign partition.
- Apache Pulsar (broker phi trạng thái + BookKeeper tách rời): chép 0.0 GiB lịch sử — segment mới ghi ngay lên bookie mới.
- Amazon SQS (dịch vụ managed hoàn toàn): 0 broker phải quản lý, co giãn tự động nhưng không giữ lịch sử sau khi xoá.</div>

<p>Notice two subtle details in Part A before reading Part B: on <strong>Redis Streams (<code>MAXLEN=40</code>)</strong>, when BI joins at <code>#90</code> and stays online through <code>#120</code>, it receives <code>70/120</code> — the <code>40</code> backlog entries still in RAM (<code>#51..#90</code>) plus the <code>30</code> live events (<code>#91..#120</code>), while <code>#1..#50</code> were already trimmed. And on <strong>Apache Pulsar</strong>, unlike Kafka's default 7-day retention (<code>log.retention.hours=168</code>), Pulsar deletes messages by default once all existing subscriptions ACK them (<code>retention=0</code>); a late-joining subscription or <code>reset cursor</code> only replays all <code>120/120</code> when you explicitly enable a retention policy (or tiered offload) or create the subscription beforehand.</p>
<p>Now look closely at Part B: because <code>room-01</code> and <code>room-04</code> shared partition <code>P0</code> in Kafka, <code>room-04</code> was collateral damage and took <code>16</code> ticks to finish (even though every event in <code>room-04</code> was fast!). RabbitMQ / SQS Standard finished <code>room-04</code> in <code>13</code> ticks, but broke ordering on <code>room-01</code> (<code>1</code> out-of-order event). SQS FIFO / Pulsar <code>Key_Shared</code> hit both goals simultaneously: <code>0</code> out-of-order events <em>and</em> <code>room-04</code> finished in <code>13</code> ticks! That is why understanding the exact internal model beats memorizing buzzwords. The Kafka row in this simulation is a classic consumer group. A share group behaves like the competing-workers row: <code>room-04</code> is not held back, and order can break.</p>

<h3>4. Operational cost (TCO) — hardware bills are only half the story</h3>
<p>Students frequently compare cloud pricing pages and miss the single biggest line item in production: <strong>engineering hours spent upgrading, monitoring, sizing, and waking up at 3 AM</strong>. A tool with a $210/month VM bill that burns 20 hours/month of backend engineering time costs far more than a $124/month fully managed SQS queue that needs 2 hours/month — until sustained throughput and multi-group fan-out cross the break-even point.</p>
<p>On the flip side, per-request managed queues (SQS + SNS) and in-memory streams (Redis Streams) scale <em>linearly</em> with message count × consumer groups or RAM retention days. Once you hit tens of thousands of messages per second across 8 independent services with 7-day replay, their cost explodes while Kafka's sequential disk log stays economical.</p>

<h4>Demo 3 (Illustrative TCO estimation model) — 5 systems across 4 company stages</h4>
<p>Run <code>chay/kafka-10-1-so-sanh/03-mo-phong-chi-phi-van-hanh.mjs</code>. <strong>Important note:</strong> every unit rate in this script (<code>$25/hr</code> engineering time, <code>$70/mo</code> VM node, <code>$0.12/GiB/mo</code> SSD, <code>$12/GiB/mo</code> managed RAM, <code>$0.40/million</code> SQS requests with 10-message batching) is an <strong>illustrative back-of-the-envelope assumption</strong> — NOT an official vendor quote. The goal is to give you a transparent calculator you can plug your real cloud prices and salary rates into:</p>

<pre><code class="language-bash">node chay/kafka-10-1-so-sanh/03-mo-phong-chi-phi-van-hanh.mjs</code></pre>

<p>Real execution output (authoring machine: macOS arm64, Node v26.8.1; deterministic arithmetic from stated assumptions):</p>
<div class="out">[MÔ PHỎNG — mô hình ước lượng minh hoạ, không phải báo giá chính thức]
Giả định minh hoạ: kỹ sư = $25/giờ | SSD = $0.12/GiB/th | RAM managed = $12/GiB/th | SQS = $0.40/triệu req (gom 10 tin/lệnh) | nút VM = $70/th

--- 1. Solo (một máy chủ nhỏ) | 10 msg/s · lưu 1 ngày (0.82 GiB thô) · 1 nhóm ---
Công cụ               | Hạ tầng/th | Giờ trực/th |  Tổng TCO | Ghi chú
----------------------+------------+-------------+-----------+-------------------------------
Kafka (tự vận hành)   |       $210 |        $500 |      $710 | 3 nút, 2.5 GiB đĩa RF=3
RabbitMQ (Quorum HA)  |       $212 |        $300 |      $512 | 3 nút HA, định tuyến mạnh
Redis Streams (RAM)   |        $13 |        $100 |      $113 | 1.1 GiB RAM
Pulsar (tự vận hành)  |       $420 |        $700 |     $1120 | 6 nút (Broker+BookKeeper)
Amazon SQS (+SNS)     |         $3 |         $50 |       $53 | 7.8M req/th, gần như 0 trực

--- 2. Startup AWS (4 dev, không SRE) | 200 msg/s · lưu 3 ngày (49.44 GiB thô) · 2 nhóm ---
Công cụ               | Hạ tầng/th | Giờ trực/th |  Tổng TCO | Ghi chú
----------------------+------------+-------------+-----------+-------------------------------
Kafka (tự vận hành)   |       $228 |        $500 |      $728 | 3 nút, 148.3 GiB đĩa RF=3
RabbitMQ (Quorum HA)  |       $212 |        $300 |      $512 | 3 nút HA, định tuyến mạnh
Redis Streams (RAM)   |       $801 |        $100 |      $901 | 66.7 GiB RAM (VƯỢT NGƯỠNG RAM!)
Pulsar (tự vận hành)  |       $438 |        $700 |     $1138 | 6 nút (Broker+BookKeeper)
Amazon SQS (+SNS)     |       $124 |         $50 |      $174 | 311.0M req/th, gần như 0 trực

--- 3. LabFlow toàn quốc (8 dịch vụ) | 15000 msg/s · lưu 7 ngày (8651.73 GiB thô) · 8 nhóm ---
Công cụ               | Hạ tầng/th | Giờ trực/th |  Tổng TCO | Ghi chú
----------------------+------------+-------------+-----------+-------------------------------
Kafka (tự vận hành)   |      $3535 |        $500 |     $4035 | 6 nút, 25955.2 GiB đĩa RF=3
RabbitMQ (Quorum HA)  |       $597 |        $300 |      $897 | KHÔNG phát lại dài ngày
Redis Streams (RAM)   |    $140158 |        $100 |   $140258 | 11679.8 GiB RAM (VƯỢT NGƯỠNG RAM!)
Pulsar (tự vận hành)  |      $3535 |        $700 |     $4235 | 6 nút (Broker+BookKeeper)
Amazon SQS (+SNS)     |     $37324 |         $50 |    $37374 | 93312M req, KHÔNG replay

--- 4. Nền tảng đa khách (queue+log) | 40000 msg/s · lưu 14 ngày (46142.58 GiB thô) · 15 nhóm ---
Công cụ               | Hạ tầng/th | Giờ trực/th |  Tổng TCO | Ghi chú
----------------------+------------+-------------+-----------+-------------------------------
Kafka (tự vận hành)   |     $17451 |        $500 |    $17951 | 12 nút, 138427.7 GiB đĩa RF=3
RabbitMQ (Quorum HA)  |      $2899 |        $300 |     $3199 | KHÔNG phát lại dài ngày
Redis Streams (RAM)   |    $747510 |        $100 |   $747610 | 62292.5 GiB RAM (VƯỢT NGƯỠNG RAM!)
Pulsar (tự vận hành)  |     $17451 |        $700 |    $18151 | 12 nút (Broker+BookKeeper)
Amazon SQS (+SNS)     |    $186624 |         $50 |   $186674 | 466560M req, KHÔNG replay</div>

<p>Look at the inflection points across the four stages — this is the exact quantitative reasoning senior engineers use:</p>
<ul>
  <li><strong>Stage 1 (Solo / small VPS):</strong> Self-managed Kafka ($710) and Pulsar ($1,120) are wildly overpriced because of their minimum HA node floor and engineering maintenance hours. Amazon SQS ($53) or an existing Redis instance ($113, or BullMQ on your existing VPS Redis) wins easily.</li>
  <li><strong>Stage 2 (4-dev AWS startup, 200 msg/s, no multi-day replay):</strong> Amazon SQS with 10-message batching ($174) beats self-managed Kafka ($728) by more than 4× while freeing all 4 developers to build product features. <em>Warning:</em> forget batching (<code>SQS_BATCH=1</code>) and the request bill grows 10×, which makes the SQS total about 7× higher — you will test that in the Practice section!</li>
  <li><strong>Stage 3 (15,000 msg/s × 7 days × 8 services):</strong> The crossover flips violently. Redis Streams trying to hold 7 days in RAM would need ~11.7 TiB of RAM ($140,258 — impossible). SQS + SNS even <em>with</em> 10-message batching hits $37,374/month and <em>still cannot replay history</em>. Kafka ($4,035) and Pulsar ($4,235) win hands down because cheap sequential SSDs + <code>RF=3</code> handle 8 services with almost zero extra storage cost. (And if you rent Managed Kafka instead of self-hosting, remember Cross-AZ &amp; Tiered Storage pricing from <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Lesson 9.4</a>.)</li>
  <li><strong>Stage 4 (40,000 msg/s, multi-tenant platform mixing work-queue and stream semantics):</strong> Kafka and Pulsar have nearly identical infra footprints; here the tie-breaker is organizational: Kafka gives you the largest ecosystem, hiring pool, and single-layer KRaft runtime simplicity, while Pulsar pays off if you genuinely need built-in multi-tenancy, instant stateless scaling without data copy, and <code>Key_Shared</code> subscriptions.</li>
</ul>

<div class="note-ct"><strong>What changes with scale?</strong> Suppose one worker sends reminders for LabFlow. A database table can hold the due time and cancellation status. Now consider the cost of coordinating many teams that need to read the same history. At <strong>Cloudflare's</strong> own scale (official engineering blog, July 19, 2022), running 14 Kafka clusters (~330 nodes across data centers) to process over <strong>one trillion</strong> inter-service messages since 2014 — plus custom offset-progression liveness restarts on Kubernetes (blog, January 24, 2023) — completely justifies a dedicated platform team. Match the engine to your real scale, never to someone else's blog post!</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Pulsar has more features than Kafka, so Pulsar is strictly better."</strong> On a checklist, Pulsar checks nearly every box (decoupled BookKeeper storage, 4 subscription modes, multi-tenancy, tiered storage). What the checklist hides is the <strong>operational surface area</strong>: when a production outage hits at 2 AM, debugging a self-managed Pulsar cluster means chasing logs across stateless Brokers, BookKeeper Bookies, and a Metadata Store (ZooKeeper/etcd) — with a far smaller community and hiring pool than Kafka. Unless your team has platform engineers who specifically need Pulsar's decoupled storage or <code>Key_Shared</code>/multi-tenant model (or you buy managed Pulsar), Kafka's simpler KRaft runtime and huge ecosystem (Debezium, Spring Kafka, Confluent/MSK) usually carry lower real-world risk.</p></div>

<h3>5. Practical 5-step decision flow — how to pick in 2 minutes</h3>
<p>Follow this decision sequence whenever a teammate proposes adding a broker to a project (from a university capstone like LabFlow to a fintech microservice):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Do you even need a broker?</span><span class="lz-d">Small team, low traffic, already have PostgreSQL? Start with transactional outbox / DB queue (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) or BullMQ on existing Redis (<a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Background Jobs 0.1</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Need delayed / long jobs or complex routing?</span><span class="lz-d">Per-job delays, priority, cancel by ID, 30-second AI/FFmpeg tasks, or AMQP wildcard routing? Pick <strong>BullMQ</strong>, <strong>RabbitMQ</strong>, or <strong>Amazon SQS</strong> — NOT Kafka.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">On AWS with low-to-medium volume and zero SREs?</span><span class="lz-d">Pick <strong>Amazon SQS</strong> (add <strong>SNS</strong> for 2–4 fan-out consumers; enable batching &amp; long polling). Zero servers to patch.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Need multi-day replay, CDC, or 5+ consumer groups?</span><span class="lz-d">Or sustained high throughput where RAM/SQS pricing explodes? Pick <strong>Apache Kafka</strong> (self-managed KRaft or Managed MSK/Confluent/Redpanda from <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Lesson 9.4</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Need strict multi-tenancy + both Queue &amp; Stream on one platform?</span><span class="lz-d">And you have platform engineers (or a managed service) to run Brokers + BookKeeper? Evaluate <strong>Apache Pulsar</strong>.</span></div>
</div>

<h3>6. Same LabFlow event in real client code (Node.js &amp; Java/Spring Boot)</h3>
<p>Notice how the client code itself reflects each system's mental model. Below is how a Node.js backend publishes the exact same LabFlow badge swipe event across KafkaJS, Redis Streams, and Amazon SQS — followed by Spring Boot comparing <code>KafkaTemplate</code> vs <code>RabbitTemplate</code>. <em>(These client snippets are not executed in this lesson — they require real Kafka, RabbitMQ, or AWS credentials; equivalent behavioral differences were executed live in Demos 1 and 2 above.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js — sending the same LabFlow badge event across 3 engines</span>
<span class="tok-comment">// (not executed in this lesson — requires real Kafka / Redis / AWS SQS; behavior verified in Demos 1 &amp; 2)</span>
const event = { cardId: <span class="tok-string">'SV-042'</span>, door: <span class="tok-string">'LAB-B2'</span>, action: <span class="tok-string">'ENTER'</span>, ts: Date.now() };

<span class="tok-comment">// 1) Apache Kafka (KafkaJS) — key controls partition order; record stays for retention.ms</span>
await kafkaProducer.send({
  topic: <span class="tok-string">'labflow.badge.events'</span>,
  acks: -1, <span class="tok-comment">// acks=all</span>
  messages: [{ key: event.door, value: JSON.stringify(event) }],
});

<span class="tok-comment">// 2) Redis Streams (ioredis) — MUST cap RAM with MAXLEN ~ and monitor group lag!</span>
await redis.xadd(
  <span class="tok-string">'labflow:badge:events'</span>, <span class="tok-string">'MAXLEN'</span>, <span class="tok-string">'~'</span>, <span class="tok-string">'200000'</span>, <span class="tok-string">'*'</span>,
  <span class="tok-string">'door'</span>, event.door, <span class="tok-string">'payload'</span>, JSON.stringify(event)
);

<span class="tok-comment">// 3) Amazon SQS FIFO (@aws-sdk/client-sqs) — MessageGroupId locks per-door order, deleted after ack</span>
await sqs.send(new SendMessageCommand({
  QueueUrl: process.env.BADGE_FIFO_QUEUE_URL,
  MessageGroupId: event.door,
  MessageDeduplicationId: &#96;&#36;{event.cardId}-&#36;{event.ts}&#96;,
  MessageBody: JSON.stringify(event),
}));</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java / Spring Boot — KafkaTemplate (append-only log by key) vs RabbitTemplate (exchange + routing key)</span>
<span class="tok-comment">// (not executed in this lesson — requires Kafka/RabbitMQ broker; see Lesson 6.1 &amp; Spring Boot 14.5)</span>
@Service
public class BadgePublisher {
  private final KafkaTemplate&lt;String, String&gt; kafka;
  private final RabbitTemplate rabbit;

  public BadgePublisher(KafkaTemplate&lt;String, String&gt; kafka, RabbitTemplate rabbit) {
    this.kafka = kafka;
    this.rabbit = rabbit;
  }

  public void publishToKafka(String doorId, String jsonPayload) {
    <span class="tok-comment">// Partitioned log: every consumer group gets its own independent replayable view</span>
    kafka.send(<span class="tok-string">"labflow.badge.events"</span>, doorId, jsonPayload);
  }

  public void publishToRabbit(String doorId, String jsonPayload) {
    <span class="tok-comment">// Smart routing: exchange copies into bound queues by wildcard pattern "badge.door.*"</span>
    rabbit.convertAndSend(<span class="tok-string">"labflow.badge.exchange"</span>, <span class="tok-string">"badge.door."</span> + doorId, jsonPayload);
  }
}</code></pre>

<p>Notice one subtle detail in both snippets: in Kafka you pass a <strong>topic + partition key</strong> (<code>doorId</code>) and never know how many downstream services will subscribe next year. In RabbitMQ you pass an <strong>exchange + routing key</strong> (<code>badge.door.LAB-B2</code>) so the broker routes copies into queues bound right now. In SQS FIFO you pass a <strong>queue URL + <code>MessageGroupId</code></strong> (and if a second service wants a copy, you switch the producer to publish to an SNS topic instead of directly to SQS).</p>

<h3>7. Security &amp; attacker angle — adding a second broker widens your attack surface</h3>
<p>Every messaging engine you add to production is another privileged internal highway carrying customer data, payment triggers, and admin commands. When teams blindly mix Kafka + RabbitMQ + Redis without hardening each one, attackers exploit predictable misconfigurations:</p>
<ul>
  <li><strong>Exposed unauthenticated ports:</strong> Binding Kafka <code>PLAINTEXT</code> (9092), Redis without password/ACL (6379), RabbitMQ management UI (15672), or Pulsar admin API (8080) to a public IP lets an external attacker dump PII events or inject forged commands (e.g., fake <code>payment.succeeded</code> events!).</li>
  <li><strong>Overly broad permissions:</strong> A single shared broker user (or an SQS policy with <code>"Principal": "*"</code>) means compromising one low-risk microservice gives an attacker write access to every high-value queue/topic in the company.</li>
  <li><strong>Cross-broker poison pills &amp; schema mismatches:</strong> When teams bridge RabbitMQ or Redis into Kafka without strict schema validation (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>) and DLQ caps (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>), one malformed external payload can crash consumers on both sides.</li>
</ul>
<p><strong>How to defend across all five systems:</strong> keep every broker inside private subnets/VPN (never public Internet); enforce TLS in transit and per-service least-privilege credentials (Kafka SASL/mTLS + ACLs from <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>, AWS IAM policies scoped by exact ARN for SQS, Redis 6+ ACL users per app, RabbitMQ vhosts/users per app, Pulsar JWT/mTLS per tenant/namespace); validate every incoming payload as untrusted input; and minimize the number of broker engines you operate so your team actually masters patching and auditing them.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Resume-Driven Development" (installing Kafka or Pulsar on a small team just because big tech uses it).</strong> Spinning up 3 Kafka brokers or a Pulsar + BookKeeper cluster for a 3-developer product running 20 requests/second does not make your architecture "enterprise" — it adds TLS rotation, disk alerts, rebalance bugs, and 20 hours/month of operational drag that delays real features. Start with the simplest tool that fits today's workload and design your <strong>event envelope + Transactional Outbox</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) cleanly so you can swap or add Kafka later without rewriting business logic.</p></div>

<h3>8. How companies make this call in production (and how they migrate safely)</h3>
<p>Mature engineering organizations rarely run all five tools — and they never pick a broker in a 5-minute Slack thread. Here is how production teams operate:</p>
<ul>
  <li><strong>Write a 1-page ADR (Architecture Decision Record):</strong> Before provisioning any broker, record peak msg/s, payload size, required retention/replay days, number of independent consumer groups, ordering scope, team size, and a TCO table like Demo 3. Require sign-off from both backend and platform/SRE leads.</li>
  <li><strong>Standardize on at most two complementary backbones:</strong> Many large companies intentionally pair <em>two</em> engines instead of forcing one to do everything — for example, <strong>Apache Kafka</strong> as the company-wide durable event backbone (analytics, CDC, microservice events, audit) <em>plus</em> <strong>Amazon SQS / BullMQ / RabbitMQ</strong> for per-job delayed tasks, webhooks, or long-running AI/video jobs.</li>
  <li><strong>Provision everything via IaC (Terraform / GitOps) with clear ownership:</strong> Topics, SQS queues, RabbitMQ exchanges, Schema Registry compatibility modes, and per-service ACLs live in Git with PR review. Every topic/queue has a documented owner team, a consumer lag / DLQ alarm (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>), and a runbook.</li>
  <li><strong>Test contract behavior in CI with Testcontainers:</strong> Use Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) to verify serialization, idempotent consumers (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>), and DLQ routing against the real broker image before merging.</li>
  <li><strong>Migrate safely via the Outbox bridge (zero big-bang cutover):</strong> When a growing startup outgrows Redis Streams, RabbitMQ, or SQS and needs Kafka, they do <em>not</em> rewrite 10 services in one weekend:</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1</span><span class="lz-t">Isolate behind Outbox</span><span class="lz-d">Write domain events into a PostgreSQL <code>outbox</code> table in the same DB transaction (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>), keeping existing RabbitMQ/SQS delivery running.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2</span><span class="lz-t">Dual-publish to Kafka</span><span class="lz-d">Attach Debezium CDC to stream the exact same outbox rows into Kafka topics (with Schema Registry contracts), while old consumers still read the old queue.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3</span><span class="lz-t">Migrate consumers one by one</span><span class="lz-d">Switch one service at a time (starting with non-critical analytics) to Kafka consumer groups; verify idempotence and compare counts side-by-side.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 4</span><span class="lz-t">Decommission old path</span><span class="lz-d">Once every consumer group runs cleanly on Kafka (zero lag spikes, clean DLQ), shut down the legacy queue publisher — zero downtime, zero lost events.</span></div>
</div>

<h3>9. What interviewers will ask</h3>
<p>Comparing messaging systems is one of the top backend interview questions from internship to senior levels (you will practice 40+ Kafka interview questions in <a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">Lesson 10.4</a> and system design diagrams in <a href="/courses/kafka/learn?lessonSlug=kafka-10-3-system-design">Lesson 10.3</a>). Prepare for these four levels:</p>
<ol>
  <li><strong>[Intern / Fresher] "What is the core difference between Kafka and RabbitMQ? When would you pick RabbitMQ over Kafka?"</strong>
    <br><em>Model answer:</em> RabbitMQ is a smart push broker built around exchanges and queues that tracks per-message ACK and deletes messages once acknowledged; Kafka is a partitioned append-only disk log where multiple consumer groups pull batches independently and can replay history by rewinding offsets. Pick RabbitMQ for complex routing, per-job retry/priority/delayed tasks, and moderate volume without multi-day replay; pick Kafka for high-throughput event streaming, CDC, and multiple independent downstream consumers.
    <br><em>Follow-up "why":</em> "Why shouldn't I run 60-second PDF generation jobs directly inside a Kafka consumer loop?" → Because a classic consumer group commits offsets linearly per partition (head-of-line blocking), and many jobs in one batch can pass <code>max.poll.interval.ms</code>, which kicks the consumer out and triggers a rebalance. A share group (4.2+) acknowledges record by record, but its default lock is 30 seconds, so a 60-second job must renew it. A job queue is still simpler here.
    <br><em>Common mistake:</em> Answering only "Kafka is faster than RabbitMQ" without mentioning data model (delete vs retain), replay, or routing.</li>
  <li><strong>[1–2 years] "We already run Redis for caching. Why not use Redis Streams instead of Kafka to save ops cost?"</strong>
    <br><em>Model answer:</em> For low-to-medium throughput with a short retention window (minutes to an hour) and a small team, Redis Streams <em>is</em> a solid choice — on a dedicated Redis instance with <code>noeviction</code>. It breaks down when you need multi-day replay or high sustained volume because entries live in expensive RAM and <code>MAXLEN</code> by default silently drops unread entries if a consumer group lags behind (as we proved in Demo 1). Redis 8.2's <code>ACKED</code> option prevents that, but memory then grows with the slowest group.
    <br><em>Follow-up "why":</em> "How would you catch silent data loss if you do use Redis Streams?" → Track each consumer group's lag against <code>MAXLEN</code> and alert early (e.g., before lag hits a fraction of the trim window), and isolate the stream from cache keys so cache eviction never touches stream memory.
    <br><em>Common mistake:</em> Claiming "Redis Streams cannot do consumer groups" (false — it has <code>XREADGROUP</code> and <code>XAUTOCLAIM</code> since Redis 5.0!).</li>
  <li><strong>[1–2 years] "Our whole backend is on AWS. When should we choose SQS + SNS over Managed Kafka (MSK / Confluent)?"</strong>
    <br><em>Model answer:</em> Choose SQS (+ SNS for 2–4 fan-out consumers) when you want near-zero operations, pay-per-use scaling, per-message visibility timeout/DLQ, and you do not need multi-day replay or stream processing. Switch to Kafka/MSK when sustained throughput × consumer groups makes per-request SQS billing expensive, when late-joining services need to replay days of history, or when you need Debezium CDC / Kafka Streams / compacted state topics.
    <br><em>Follow-up "why":</em> "How does SQS FIFO's ordering differ from Kafka's partition ordering?" → SQS FIFO locks per <code>MessageGroupId</code> (so one slow group does not block other groups), whereas Kafka locks per partition (so multiple keys hashed to the same partition block each other). However, SQS FIFO still deletes messages after processing and has lower per-queue throughput ceilings.
    <br><em>Common mistake:</em> Forgetting SQS batching (10 messages/request) or forgetting that SQS alone cannot fan out to multiple services without SNS.</li>
  <li><strong>[3+ years] "How does Apache Pulsar's architecture solve Kafka's broker-scaling pain, and why do most companies still pick Kafka?"</strong>
    <br><em>Model answer:</em> Pulsar separates stateless Brokers from BookKeeper segment storage, so adding a broker or bookie immediately serves new segments with zero historical partition copying; it also supports <code>Shared</code> and <code>Key_Shared</code> subscriptions plus native multi-tenancy. Most teams still choose Kafka because Kafka 4.x (KRaft) has a simpler single-layer operational model, Tiered Storage narrows the scaling gap, and Kafka's ecosystem (Debezium, Connect, Kafka Streams, managed offerings, and engineer familiarity) is far larger.
    <br><em>Follow-up "why":</em> "In what concrete scenario would you actually recommend Pulsar over Kafka?" → A large multi-tenant platform team that needs strict tenant isolation, millions of lightweight topics, tiered offloading out of the box, and both work-queue (<code>Key_Shared</code>) and streaming semantics in one unified cluster — and has dedicated platform engineers (or a managed Pulsar provider) to operate BookKeeper.
    <br><em>Common mistake:</em> Treating Pulsar as a drop-in free upgrade without weighing the operational complexity of running BookKeeper + metadata store alongside brokers.</li>
</ol>

<p>Next up in <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Lesson 10.2 — Classic production incidents</a>, we shift from choosing the right engine to surviving the worst failures once Kafka is live in production (lag explosions, rebalance storms, <code>acks=1</code> data loss, and hot partitions). If you want to go deeper into the distributed-systems consensus theory behind KRaft and BookKeeper, you will study it in depth in <a href="/courses/distributed-systems">/courses/distributed-systems</a> (in progress) and follow the <a href="/roadmap/backend">/roadmap/backend</a> and <a href="/roadmap/system-design">/roadmap/system-design</a> roadmaps.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Prove Redis Streams silent loss under different trim windows:</strong> Run <code>TOTAL_EVENTS=300 REDIS_MAXLEN=80 node chay/kafka-10-1-so-sanh/01-redis-streams-that-vs-mo-phong-kafka.mjs</code> (requires local <code>redis-server</code> and <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>). Record how many events <code>audit-export-group</code> loses silently and which event <code>#seq</code> it starts reading from. Now re-run with <code>REDIS_MAXLEN=350</code> and verify silent loss drops to <code>0</code> — and note the higher RAM usage reported by <code>MEMORY USAGE</code>.</li>
    <li><strong>Amplify head-of-line blocking:</strong> Run <code>SLOW_TICKS=10 DISK_GIB=240 node chay/kafka-10-1-so-sanh/02-mo-phong-5-he-thong-cung-kich-ban.mjs</code>. Compare how many ticks <code>room-04</code> takes to finish under Kafka vs SQS FIFO / Pulsar <code>Key_Shared</code>, and how many GiB Kafka must copy when scaling from 3 to 4 brokers.</li>
    <li><strong>See what happens when a startup forgets SQS batching:</strong> Run <code>SQS_BATCH=1 node chay/kafka-10-1-so-sanh/03-mo-phong-chi-phi-van-hanh.mjs</code> and compare Stage 2 (<code>Startup AWS</code>) against the default <code>SQS_BATCH=10</code> run. Then re-run with <code>ENG_RATE=50 SQS_BATCH=10</code> to see how higher senior-engineer hourly costs shift the Stage 1–2 TCO gap between self-managed Kafka and SQS.</li>
    <li><strong>Write a 6-line ADR for LabFlow:</strong> Decide which messaging tool(s) you would pick for (a) LabFlow as a 4-student team capstone on one VPS, versus (b) LabFlow deployed across 30 universities with 6 downstream services needing 7-day replay. State your workload numbers and why you rejected the other four options.</li>
  </ol>
  <p><strong>Done when:</strong> You have concrete outputs for all three parameter runs (<code>Mất ngầm = 220</code> at <code>TOTAL_EVENTS=300, REDIS_MAXLEN=80</code> and <code>0</code> at <code>REDIS_MAXLEN=350</code>; <code>room-04</code> blocked longer in Kafka than <code>Key_Shared</code> at <code>SLOW_TICKS=10</code>; Stage 2 SQS TCO going from <code>$174</code> to <code>$1294</code>, about 7×, when <code>SQS_BATCH=1</code>), plus a written 6-line ADR distinguishing both LabFlow scales.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Coupled vs Decoupled Storage</span><span class="v">Whether brokers store partition data on local disks (classic Kafka) or offload segments to a separate storage tier (Pulsar + BookKeeper, or Kafka Tiered Storage).</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking</span><span class="v">When one slow record at the front of a partition or queue stalls unrelated faster records queued behind it.</span></div>
  <div class="kv"><span class="k">Key_Shared Subscription</span><span class="v">Apache Pulsar subscription mode allowing multiple consumers to share one partition while guaranteeing all messages with the same key go to the same consumer in order.</span></div>
  <div class="kv"><span class="k">Silent Trimming (MAXLEN)</span><span class="v">In Redis Streams, capping stream length by default removes the oldest entries from RAM even if lagging consumer groups have not read them yet. <code>ACKED</code> (Redis 8.2+) changes that.</span></div>
  <div class="kv"><span class="k">Apache BookKeeper</span><span class="v">Distributed write-ahead log storage layer used by Apache Pulsar to store topic segments independently of stateless brokers.</span></div>
  <div class="kv"><span class="k">TCO (Total Cost of Ownership)</span><span class="v">Full monthly cost combining cloud/server infrastructure AND engineering hours spent on upgrades, monitoring, and on-call incidents.</span></div>
  <div class="kv"><span class="k">ADR (Architecture Decision Record)</span><span class="v">Short written document recording why a team chose a specific technology, the numbers behind it, and the rejected alternatives.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>No single broker wins everywhere:</strong> Kafka and Pulsar are durable replayable event logs; RabbitMQ and SQS are message/work queues that delete after ACK; Redis Streams is a fast in-memory log bounded by RAM.</li>
  <li><strong>Real Redis 8.2.2 proved the RAM trap:</strong> With <code>MAXLEN=50</code> and 200 events, an offline consumer group silently lost 150 events with zero errors — always monitor group lag against trim limits.</li>
  <li><strong>Ordering scope controls head-of-line blocking:</strong> Kafka locks ordering per partition (co-hashed keys wait on each other), RabbitMQ/SQS Standard skip slow messages at the cost of order, while SQS FIFO and Pulsar <code>Key_Shared</code> lock per key.</li>
  <li><strong>Pulsar trades operational simplicity for storage decoupling:</strong> Stateless brokers + BookKeeper eliminate historical partition copying and unify queue + stream subscriptions, but add a second distributed storage cluster to operate.</li>
  <li><strong>TCO flips with scale and replay needs:</strong> SQS (with batching) or existing Redis wins at small/startup scale because engineering hours dominate; Kafka wins at high sustained throughput with multi-service fan-out and multi-day replay.</li>
  <li><strong>Avoid Resume-Driven Development:</strong> Pick the simplest tool for today's scale, standardize on at most two complementary backbones, and use the Outbox pattern if you ever need to migrate to Kafka later.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative reference for Kafka 4.x KRaft architecture, broker/topic configs, and Tiered Storage.</span></span>
</a>
<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">RabbitMQ Official Documentation</span><span class="lc-sub">Exchanges, Quorum Queues, prefetch QoS, Dead-Letter Exchanges, and RabbitMQ Streams.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Streams Documentation</span><span class="lc-sub">Official guide to XADD, MAXLEN/MINID trimming, XREADGROUP consumer groups, PEL, and XAUTOCLAIM.</span></span>
</a>
<a class="link-card" href="https://pulsar.apache.org/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🌌</span>
  <span class="lc-body"><span class="lc-title">Apache Pulsar Official Documentation</span><span class="lc-sub">Broker vs BookKeeper two-tier architecture, Exclusive/Failover/Shared/Key_Shared subscriptions, and multi-tenancy.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/sqs/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Amazon SQS Developer Guide</span><span class="lc-sub">Standard vs FIFO queues, MessageGroupId ordering, batching APIs, visibility timeout, and DLQ redrive.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Using Apache Kafka to Process 1 Trillion Messages</span><span class="lc-sub">Real-world case study showing at what scale (14 clusters, ~330 nodes) Kafka's operational investment pays off.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.1 · So sánh Kafka với các hệ thống nhắn tin khác</span>
<h2>Kafka vs RabbitMQ vs Redis Streams vs Pulsar vs SQS: chọn đúng công cụ theo mô hình dữ liệu và chi phí vận hành thật</h2>
<p class="lead">Qua Chương 0 tới Chương 9, bạn đã nắm Apache Kafka từ segment trên đĩa, controller KRaft cho tới transaction (giao dịch), Debezium CDC, Kafka Streams và vận hành production. Điều đó kéo theo một cái bẫy rất dễ dính: khi trong tay chỉ cầm chiếc búa Kafka, bài toán bất đồng bộ nào nhìn cũng giống cây đinh Kafka. Bài này đặt <strong>Apache Kafka</strong> lên bàn cân trực diện với <strong>RabbitMQ</strong>, <strong>Redis Streams</strong>, <strong>Apache Pulsar</strong> và <strong>Amazon SQS</strong> theo đúng ba tiêu chí quyết định trong buổi duyệt thiết kế và phỏng vấn: <strong>mô hình dữ liệu &amp; lưu trữ</strong>, <strong>thứ tự vs phát lại vs nghẽn đầu hàng</strong>, và <strong>tổng chi phí vận hành (hạ tầng + giờ trực kỹ sư)</strong> — kiểm chứng bằng một thí nghiệm chạy thật trên Redis Streams 8.2.2 và hai mô phỏng Node.js tất định.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5 — Chọn: Pub/Sub, Stream, list hay một broker thật</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 — Hàng đợi tin nhắn với RabbitMQ</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">Cloud AWS 9.1 — Hàng đợi SQS: standard, FIFO và dead-letter</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3 — Hàng đợi, nhật ký và pub/sub</a>: bạn đã biết nền tảng về exchange/prefetch/DLX của RabbitMQ, visibility timeout/FIFO/long polling của SQS, consumer group của Redis Streams và sự tách bạch tổng quan giữa hàng đợi, nhật ký và pub/sub. <strong>Bài này không giảng lại các nền tảng hay ví dụ đó</strong> — thay vào đó, ta đi trọn bảng so sánh 5 hệ thống (đưa <strong>Apache Pulsar</strong> vào cuộc chơi), mổ xẻ cơ chế lưu trữ và mở rộng bên trong, đo thật lỗi cắt mất tin ngầm của Redis Streams so với đĩa Kafka, và tính toán tổng chi phí vận hành (TCO) qua từng giai đoạn công ty.</p></div>

<h3>1. Năm liên tưởng đời thường — một đánh đổi gốc đằng sau từng hệ thống</h3>
<p>Trước khi đọc bảng so sánh chi tiết, hãy ghim mỗi công cụ vào một hình ảnh đời thường. Mọi điểm mạnh và cách hỏng của cả năm hệ thống đều bắt nguồn từ đúng cách chúng cất byte và đánh dấu ai đã đọc xong:</p>
<ul>
  <li><strong>Apache Kafka — cuốn sổ giao ca tách thành nhiều quyển cất trên kệ kho giá rẻ (đĩa ghi tuần tự):</strong> Sự kiện chỉ được ghi nối vào cuối từng quyển (partition) trên đĩa và nằm yên nhiều ngày/nhiều tuần (mặc định broker <code>log.retention.hours=168</code> = 7 ngày). Đọc không bao giờ xoá dòng; mỗi tổ đọc (Consumer Group — nhóm tiêu thụ) chỉ cần kẹp một chiếc đánh dấu trang riêng (committed offset — mốc dòng sẽ đọc tiếp).</li>
  <li><strong>RabbitMQ — phòng phân loại bưu điện thông minh (giao thức AMQP 0-9-1):</strong> Người gửi bỏ thư vào quầy phân loại (<code>exchange</code> — bộ định tuyến), các quy tắc ghép nối (<code>binding</code>) chép thư sang từng ngăn riêng (<code>queue</code> — hàng đợi), rồi broker chủ động đẩy thư sang bưu tá (giới hạn bởi <code>prefetch</code> — số tin tối đa đang cầm chưa xác nhận). Bưu tá ký nhận xong (<code>ACK</code> — xác nhận hoàn tất) thì hàng classic xoá lá thư đó đi.</li>
  <li><strong>Redis Streams — bảng ghi chú điện tử siêu nhanh đặt ngay trong phòng họp (RAM):</strong> Có từ Redis 5.0 (2018), nó chạy như một nhật ký chỉ ghi thêm thu nhỏ với nhóm tiêu thụ (<code>XREADGROUP</code>), danh sách chờ xác nhận (PEL — Pending Entries List) và đòi việc khi worker chết (<code>XAUTOCLAIM</code>). Nhưng vì bảng nằm trong RAM đắt đỏ, bạn buộc phải chặn kích thước bằng <code>MAXLEN</code> hoặc <code>MINID</code> — và khi bảng đầy, dòng cũ bị lau đi bất kể tổ đọc chậm đã kịp chép hay chưa.</li>
  <li><strong>Apache Pulsar — thư viện tách hẳn quầy thủ thư khỏi kho giá sách:</strong> Do Yahoo mở mã nguồn và nay là dự án cấp cao của Apache, Pulsar tách rời <strong>Broker phi trạng thái (stateless broker)</strong> chuyên tiếp nhận kết nối client khỏi tầng lưu trữ phân đoạn <strong>Apache BookKeeper</strong> (chạy trên các nút lưu gọi là <em>bookie</em>). Thêm quầy thủ thư mới không phải bê sách cũ sang, và cùng một topic hỗ trợ tận bốn chế độ đăng ký (<code>Exclusive</code>, <code>Failover</code>, <code>Shared</code>, <code>Key_Shared</code>) — gộp cả kiểu hàng đợi lẫn kiểu luồng trên một nền tảng.</li>
  <li><strong>Amazon SQS — dịch vụ hộp thư gửi–nhận thuê ngoài hoàn toàn (managed service):</strong> AWS vận hành toàn bộ máy chủ, đĩa và bản sao đa vùng sẵn sàng (Multi-AZ) sau một giao diện API HTTP. Bạn trả tiền theo số yêu cầu (được gom tối đa 10 tin mỗi lệnh) và gần như không tốn giờ vá lỗi broker. Đổi lại, worker gọi xoá (<code>DeleteMessage</code>) xong là tin biến mất — không có phát lại lịch sử cho nhiều nhóm độc lập, và muốn phát tán tới nhiều dịch vụ phải ghép thêm <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-2-sns">Amazon SNS</a>.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Apache Kafka</span><span class="lz-v"><strong>Nhật ký đĩa gắn liền broker (coupled storage — broker = tính toán + tệp segment trên đĩa):</strong> Ghi tuần tự + OS page cache (bộ đệm trang hệ điều hành), kéo theo lô (pull), broker đơn giản / consumer thông minh. Thêm broker kiểu cổ điển phải chép dữ liệu partition trừ khi bật Tiered Storage (lưu trữ phân tầng — <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Bài 9.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">RabbitMQ</span><span class="lz-v"><strong>Broker định tuyến thông minh (Exchange → Binding → Queue):</strong> Đẩy tin (push) có giới hạn <code>prefetch</code>, ACK/NACK và xoá từng tin lẻ. Quorum Queue bổ sung nhân bản Raft cho độ bền cao; RabbitMQ Streams có thêm chế độ nhật ký chỉ ghi thêm cho nhu cầu phát lại đơn giản.</span></div>
  <div class="lz-layer"><span class="lz-k">Redis Streams</span><span class="lz-v"><strong>Nhật ký trong RAM (cây radix / listpack trong RAM + tuỳ chọn AOF/RDB):</strong> Kéo tin dưới mili-giây bằng <code>XREADGROUP</code> và PEL. Rất nhanh và gọn khi hệ thống đã có sẵn Redis, nhưng bị trần giá RAM và bẫy cắt ngầm dữ liệu khi đặt <code>MAXLEN</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Apache Pulsar</span><span class="lz-v"><strong>Kiến trúc hai tầng tách rời (Broker phi trạng thái + BookKeeper + kho siêu dữ liệu Metadata Store):</strong> Dữ liệu ghi thành chuỗi sổ cái phân đoạn (ledger) rải trên các bookie; hỗ trợ sẵn đa khách thuê (multi-tenancy), đẩy dữ liệu cũ ra object storage và 4 chế độ subscription (gồm <code>Key_Shared</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Amazon SQS</span><span class="lz-v"><strong>Hàng đợi kéo không máy chủ (Standard &amp; FIFO):</strong> AWS quản lý Multi-AZ trọn gói, có visibility timeout (thời gian ẩn tạm tin đang làm) + DLQ + redrive sẵn. Không có máy chủ để vá, giữ tin tối đa 14 ngày, không phát lại sau khi xoá, phát tán nhiều dịch vụ qua SNS → nhiều queue SQS.</span></div>
</div>

<h3>2. Bảng so sánh tổng hợp 5 hệ thống</h3>
<p>Hãy dùng bảng này trong các buổi duyệt thiết kế kiến trúc. Để ý rằng không có cột nào thắng tuyệt đối mọi dòng — mỗi chữ "Có" ở một hàng đều đổi bằng một cái giá ở hàng khác:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Apache Kafka 4.x (KRaft)</th>
      <th>RabbitMQ (AMQP / Quorum)</th>
      <th>Redis Streams</th>
      <th>Apache Pulsar</th>
      <th>Amazon SQS (Standard / FIFO)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Mô hình dữ liệu gốc</strong></td>
      <td>Nhật ký chỉ ghi thêm phân mảnh (partition) trên đĩa</td>
      <td>Exchange → Queue (classic/quorum); tuỳ chọn Streams</td>
      <td>Luồng chỉ ghi thêm trong RAM có PEL</td>
      <td>Nhật ký phân đoạn phân tán (BookKeeper ledger)</td>
      <td>Hàng đợi công việc kéo (pull) dạng dịch vụ cloud</td>
    </tr>
    <tr>
      <td><strong>Kiểu giao tin</strong></td>
      <td>Kéo theo lô (<code>poll()</code>)</td>
      <td>Đẩy tin (push, chặn bằng <code>prefetch</code>)</td>
      <td>Kéo tin (<code>XREADGROUP</code>)</td>
      <td>Broker điều phối theo 4 chế độ subscription</td>
      <td>Kéo (long polling tối đa 20 giây, gom tối đa 10 tin)</td>
    </tr>
    <tr>
      <td><strong>Bảo đảm thứ tự</strong></td>
      <td>FIFO tuyệt đối <em>trong 1 partition</em> (băm key bằng <code>murmur2</code>)</td>
      <td>1 hàng + 1 consumer; dễ đảo thứ tự khi nhiều worker hoặc thử lại</td>
      <td>FIFO tuyệt đối trong 1 khoá stream; nhóm tiêu thụ tranh nhau từng mục</td>
      <td>Chặt theo partition (<code>Exclusive</code>/<code>Failover</code>) hoặc theo từng key (<code>Key_Shared</code>)</td>
      <td>Standard: cố gắng hết sức, không bảo đảm (đặt <code>MessageGroupId</code> để bật fair queue, không phải để giữ thứ tự); FIFO: chặt theo từng <code>MessageGroupId</code></td>
    </tr>
    <tr>
      <td><strong>Phát tán nhiều dịch vụ (fan-out)</strong></td>
      <td>Tự nhiên — mỗi dịch vụ dùng một <code>group.id</code> riêng</td>
      <td>Qua Fanout/Topic Exchange chép sang N hàng đợi riêng</td>
      <td>Tự nhiên — nhiều Consumer Group cùng đọc 1 stream</td>
      <td>Tự nhiên — nhiều subscription độc lập giữ con trỏ (cursor) riêng</td>
      <td>Phải đặt Amazon SNS phía trước phát tán vào N hàng SQS</td>
    </tr>
    <tr>
      <td><strong>Lưu trữ &amp; phát lại (replay)</strong></td>
      <td>Nhiều ngày/tuần hoặc compaction trên đĩa rẻ (+ Tiered Storage); tua lại offset lúc nào cũng được</td>
      <td>Xoá sau khi ACK (classic/quorum); chỉ phát lại được nếu dùng RabbitMQ Streams</td>
      <td>Cửa sổ RAM ngắn (<code>MAXLEN</code>/<code>MINID</code>); consumer chậm dễ bị cắt mất tin ngầm</td>
      <td>Mặc định xoá ngay khi mọi subscription hiện có đã ACK (<code>retention=0</code>); chỉ giữ dữ liệu đã ACK cho subscription đến sau &amp; đặt lại cursor khi bật chính sách retention (hoặc tiered offload) trên BookKeeper</td>
      <td>Giữ tối đa 14 ngày <em>nếu chưa ai xoá</em>; đã xoá là mất hẳn (không phát lại nhiều nhóm)</td>
    </tr>
    <tr>
      <td><strong>ACK từng tin lẻ / việc chậm</strong></td>
      <td>Consumer group commit offset theo thứ tự nên việc chậm có thể chặn cả partition và gây rebalance (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>). Share group (dùng được cho production từ 4.2) ACK từng tin, cho nhiều consumer hơn số partition và đếm lượt giao; 4.4 thêm DLQ cho nó. Đổi lại mất thứ tự, và chưa có hẹn giờ hay ưu tiên cho từng việc (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>).</td>
      <td>Rất mạnh — ACK/NACK từng tin, DLX, ưu tiên (quorum queue có 32 mức từ bản 4.3)</td>
      <td>Tốt — <code>XACK</code> từng ID trong PEL + <code>XAUTOCLAIM</code></td>
      <td>Rất mạnh — hỗ trợ cả ACK cộng dồn (stream) LẪN ACK từng tin lẻ (<code>Shared</code>/<code>Key_Shared</code>)</td>
      <td>Rất mạnh — visibility timeout từng tin + <code>DeleteMessage</code> + DLQ</td>
    </tr>
    <tr>
      <td><strong>Mở rộng broker / lưu trữ</strong></td>
      <td>Gắn liền: thêm broker phải chạy reassign chép dữ liệu partition (trừ khi bật Tiered Storage)</td>
      <td>Rải nhiều queue sang nhiều node; 1 queue đơn quá lớn vẫn có trần thông lượng</td>
      <td>Nâng RAM theo chiều dọc hoặc tự chia mảnh theo slot Redis Cluster</td>
      <td>Tách rời: thêm broker hoặc bookie độc lập; không cần chép dữ liệu lịch sử cho segment mới</td>
      <td>Tự động &amp; vô hình (Standard co giãn mượt; FIFO có hạn mức thông lượng theo hàng)</td>
    </tr>
    <tr>
      <td><strong>Hệ sinh thái luồng sự kiện</strong></td>
      <td>Giàu nhất: Kafka Connect, Debezium, Kafka Streams, Flink, Schema Registry</td>
      <td>Rộng về thư viện AMQP/MQTT/STOMP, Spring AMQP</td>
      <td>Rất gọn ngay trong Redis; đi cặp tốt với BullMQ/cache</td>
      <td>Pulsar Functions, Pulsar IO, KoP (cổng tương thích giao thức Kafka trên Pulsar), đa khách thuê sẵn</td>
      <td>Tích hợp sâu AWS (Lambda trigger, IAM, CloudWatch, EventBridge)</td>
    </tr>
    <tr>
      <td><strong>Gánh nặng vận hành</strong></td>
      <td>Trung bình–Cao: ≥ 3 broker KRaft, tinh chỉnh JVM/page cache, canh lag/partition (hoặc thuê dịch vụ: <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Bài 9.4</a>)</td>
      <td>Trung bình: ≥ 3 node cho Quorum HA, canh ngưỡng RAM Erlang VM và độ dài queue</td>
      <td>Thấp nếu đã có Redis; phải canh trần RAM và tắt đẩy khoá (<code>noeviction</code>)</td>
      <td>Cao nếu tự chạy: Broker phi trạng thái + BookKeeper Bookie + kho Metadata (ZooKeeper/etcd)</td>
      <td>Thấp nhất: 0 máy chủ phải vá hay nâng cấp; canh IAM policy, cảnh báo DLQ và hoá đơn request</td>
    </tr>
  </tbody>
</table>

<p><strong>Cái tên thứ sáu bạn sẽ gặp: <a href="https://docs.nats.io/nats-concepts/jetstream" target="_blank" rel="noopener">NATS JetStream</a></strong> (NATS Server 2.15). Nó thêm luồng có lưu trữ, phát lại và ACK từng tin vào máy chủ NATS gọn nhẹ. Hãy cân nhắc khi cần một tệp chạy nhỏ cho nhắn tin giữa dịch vụ, thiết bị biên hoặc IoT. Hệ sinh thái connector và xử lý luồng của nó nhỏ hơn Kafka nhiều.</p>
<p><strong>Các bản dùng để lập bảng này (tháng 12/2026):</strong></p>
<ul>
  <li><strong>RabbitMQ 4.4</strong> (<a href="https://www.rabbitmq.com/release-information" target="_blank" rel="noopener">danh sách bản phát hành</a>).</li>
  <li><strong>Apache Pulsar 5.0</strong> thêm topic co giãn và bỏ bộ phân phối "classic" cũ của <code>Shared</code>/<code>Key_Shared</code>. Bản thân các chế độ đăng ký vẫn còn (<a href="https://pulsar.apache.org/release-notes/" target="_blank" rel="noopener">ghi chú phát hành</a>).</li>
  <li><strong>Amazon SQS</strong> nhận tin tối đa 1 MiB (<a href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html" target="_blank" rel="noopener">hạn mức</a>).</li>
</ul>

<h3>3. Mở nắp bên trong mô hình dữ liệu — khác nhau thật sự ở đâu?</h3>
<p>Có đúng ba lát cắt kiến trúc giải thích gần như mọi cú bất ngờ khi một đội chuyển qua lại giữa năm công cụ này:</p>

<h4>Lát cắt A: Nhật ký đĩa gắn liền broker (Kafka) vs Kiến trúc hai tầng tách rời (Apache Pulsar)</h4>
<p>Trong Apache Kafka cổ điển (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>), một broker vừa nhận kết nối mạng vừa giữ luôn tệp đĩa cục bộ của các bản sao partition nó phụ trách. Thiết kế này cực kỳ đơn giản và đạt tốc độ rất cao (ghi tuần tự + bộ đệm trang hệ điều hành + zero-copy), giúp Kafka dẫn đầu mảng luồng sự kiện suốt hơn một thập kỷ. Điểm đánh đổi lộ ra khi mở rộng cụm (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>): nếu 3 broker mỗi máy đang ôm 40 GiB nhật ký và bạn thêm broker thứ 4, máy mới trống trơn cho tới khi bạn chạy lệnh phân bổ lại partition (reassignment) để chép hàng chục GiB dữ liệu cũ qua mạng (tính năng Tiered Storage giúp giảm nhẹ gánh nặng này với các segment cũ bằng cách đẩy ra object storage như đã học ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Bài 9.4</a>).</p>
<p><strong>Apache Pulsar</strong> đánh thẳng vào điểm gắn chặt đó bằng cách chẻ đôi tầng phục vụ và tầng lưu trữ. <strong>Pulsar Broker phi trạng thái</strong> chỉ lo giao tiếp client và bộ đệm nóng, còn <strong>Apache BookKeeper</strong> lưu các partition thành chuỗi <em>ledger (sổ cái phân đoạn)</em> bất biến rải trên các máy lưu gọi là <em>bookie</em>. Khi thêm broker hoặc bookie mới, các phân đoạn mới lập tức ghi lên hạ tầng mới mà không cần chép một byte lịch sử nào. Đáng chú ý hơn, Pulsar cho phép cùng một topic chạy <strong>bốn chế độ đăng ký (subscription mode)</strong>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Exclusive &amp; Failover (thứ tự luồng giống Kafka)</div><div class="lz-nsub">Đúng một consumer hoạt động cho mỗi partition (chế độ Failover có consumer dự phòng sẵn sàng thế chỗ khi máy chính chết). Giữ thứ tự tuyệt đối trong partition bằng ACK cộng dồn — y hệt mô hình Consumer Group của Kafka.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Shared (hàng đợi tranh việc giống RabbitMQ/SQS)</div><div class="lz-nsub">Nhiều consumer cùng đọc xoay vòng trên <em>cùng một</em> partition và ACK từng tin lẻ độc lập (selective ACK). Số worker không còn bị chặn cứng bởi số partition, đổi lại không giữ thứ tự nghiêm ngặt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Key_Shared (giữ thứ tự theo từng key + mở rộng vượt số partition)</div><div class="lz-nsub">Nhiều consumer chia nhau một partition, nhưng broker ghim mọi tin cùng một khoá (vd <code>room-01</code>) về đúng một consumer. Một khoá xử lý chậm không còn chặn đứng các khoá khác tình cờ nằm chung partition!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cái giá ẩn sau sự linh hoạt của Pulsar</div><div class="lz-nsub">Tự vận hành Pulsar nghĩa là phải dựng, giám sát và nâng cấp đồng thời <strong>ba</strong> tầng phân tán: Pulsar Broker + BookKeeper Bookie + kho Metadata (ZooKeeper hoặc etcd). Trong khi đó, Kafka 4.0+ đã bỏ hẳn ZooKeeper để gọn về một tầng phần mềm Kafka (chế độ KRaft).</div></div></div>
</div>

<h4>Lát cắt B: Lưu trữ trên đĩa (Kafka/Pulsar) vs Cắt ngầm trong RAM (Redis Streams)</h4>
<p>Đọc tài liệu lướt qua, Redis Streams trông giống Kafka đến ngạc nhiên: ID tăng dần chỉ ghi thêm, nhiều Consumer Group độc lập, đòi việc khi worker sập. Khác biệt vật lý nằm ở nơi chứa byte. Vì Redis giữ mọi phần tử stream trong <strong>RAM</strong>, hệ thống chạy thật bắt buộc phải đặt trần bằng <code>MAXLEN</code> (hoặc <code>MINID</code>) kẻo Redis chạm ngưỡng <code>maxmemory</code> và từ chối ghi mới. Điều chí mạng là: <strong>mặc định <code>MAXLEN</code> cắt các dòng cũ chỉ theo độ dài stream — nó KHÔNG kiểm xem các Consumer Group chậm đã kịp đọc hay ACK chúng chưa!</strong> Redis 8.2 thêm tuỳ chọn <a href="https://redis.io/docs/latest/commands/xadd/" target="_blank" rel="noopener"><code>ACKED</code></a> cho <code>XADD</code>/<code>XTRIM</code>: chỉ cắt những mục mà mọi nhóm đã đọc và xác nhận.</p>

<h4>Demo 1 (Redis 8.2.2 THẬT vs Mô phỏng đĩa Kafka) — Tận mắt thấy <code>MAXLEN</code> cắt mất tin ngầm</h4>
<p>Chương trình dưới đây chạy trên <strong><code>redis-server</code> 8.2.2 thật</strong> (tự bật tạm trên cổng <code>20041</code> nhờ tệp <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">bài 0.2</a>, kết nối bằng <code>ioredis</code>) và đối chiếu trực tiếp với mô phỏng lưu đĩa của Kafka. Kịch bản mới của LabFlow: <strong>luồng quẹt thẻ mở cửa phòng lab</strong> (<code>labflow:badge:events</code>, 200 lượt quẹt, Redis đặt trần <code>MAXLEN 50</code>). Nhóm <code>realtime-door-group</code> bật liên tục đọc đều, còn nhóm <code>audit-export-group</code> (xuất nhật ký kiểm toán) tạm tắt để bảo trì trong lúc cao điểm rồi mới bật lại:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-10-1-so-sanh/01-redis-streams-that-vs-mo-phong-kafka.mjs</span>
<span class="tok-comment">// Cần cong-cu/redis-tam.mjs (dựng ở bài 0.2) và gói ioredis</span>
await redis.xgroup(<span class="tok-string">'CREATE'</span>, STREAM_KEY, <span class="tok-string">'realtime-door-group'</span>, <span class="tok-string">'0'</span>, <span class="tok-string">'MKSTREAM'</span>);
await redis.xgroup(<span class="tok-string">'CREATE'</span>, STREAM_KEY, <span class="tok-string">'audit-export-group'</span>, <span class="tok-string">'0'</span>, <span class="tok-string">'MKSTREAM'</span>);

for (let i = 1; i &lt;= TOTAL_EVENTS; i++) {
  const payload = JSON.stringify({
    seq: i,
    cardId: &#96;SV-&#36;{String((i % 25) + 1).padStart(3, <span class="tok-string">'0'</span>)}&#96;,
    door: &#96;LAB-B&#36;{(i % 4) + 1}&#96;,
    action: i % 2 === 0 ? <span class="tok-string">'EXIT'</span> : <span class="tok-string">'ENTER'</span>,
  });

  <span class="tok-comment">// Redis Streams thật: cắt đúng MAXLEN để chặn tràn RAM (số đếm tất định)</span>
  await redis.xadd(STREAM_KEY, <span class="tok-string">'MAXLEN'</span>, String(REDIS_MAXLEN), <span class="tok-string">'*'</span>, <span class="tok-string">'data'</span>, payload);
  kafkaSim.append(payload);

  if (i % 10 === 0) {
    <span class="tok-comment">// Chỉ realtime-door-group đang bật; audit-export-group đang tắt bảo trì</span>
    const res = await redis.xreadgroup(
      <span class="tok-string">'GROUP'</span>, <span class="tok-string">'realtime-door-group'</span>, <span class="tok-string">'door-w1'</span>,
      <span class="tok-string">'COUNT'</span>, <span class="tok-string">'50'</span>, <span class="tok-string">'STREAMS'</span>, STREAM_KEY, <span class="tok-string">'&gt;'</span>
    );
    ...
  }
}</code></pre>

<p>Chạy từ thư mục gốc của dự án (Node 22+, máy đã cài <code>redis-server</code>):</p>
<pre><code class="language-bash">node chay/kafka-10-1-so-sanh/01-redis-streams-that-vs-mo-phong-kafka.mjs</code></pre>

<p>Output chạy thật (đo trên máy soạn — macOS arm64, Node v26.8.1, Redis 8.2.2; số byte từ <code>MEMORY USAGE</code> có thể xê dịch nhẹ tuỳ bản build/máy bạn, còn các số đếm sự kiện là hoàn toàn tất định):</p>
<div class="out">[THẬT: Redis Streams 8.2.2] đối chiếu [MÔ PHỎNG — không phải Kafka thật]
Kịch bản: LabFlow quẹt thẻ cửa phòng lab (200 sự kiện, Redis MAXLEN=50)

Hệ thống                        | Realtime đọc | Audit (tắt→bật) | Mất ngầm | Phát lại | Còn lưu
--------------------------------+--------------+-----------------+----------+----------+--------
Redis Streams thật (MAXLEN=50)  |      200/200 |          50/200 |      150 |   50/200 | 50 mục (~10983 B RAM)
Kafka đĩa (mô phỏng, lưu 7 ngày)|      200/200 |         200/200 |        0 |  200/200 | 200 mục (đĩa)

=&gt; Trên Redis Streams thật: audit-export-group bật lại chỉ thấy từ sự kiện #151 tới #200.
=&gt; 150 sự kiện đầu bị MAXLEN cắt mất NGẦM trong lúc nhóm tắt — Redis không hề báo lỗi!
=&gt; Trên mô phỏng đĩa Kafka (retention 7 ngày): cả 2 nhóm nhận đủ 200/200 và phát lại trọn vẹn từ offset 0.</div>

<p>Hãy đọc kỹ con số đó hai lần. Trên Redis 8.2.2 thật, <code>realtime-door-group</code> đọc đủ <code>200/200</code> — màn hình giám sát cửa ra vào xanh mướt. Trong khi đó, <code>audit-export-group</code> bật lại sau bảo trì, gọi <code>XREADGROUP</code> không gặp lấy một dòng ngoại lệ nào và âm thầm bắt đầu từ lượt quẹt <code>#151</code>: <strong>150 bản ghi kiểm toán an ninh bốc hơi vĩnh viễn mà không có lấy một dòng log lỗi!</strong> Và khi kỹ sư gọi <code>XRANGE</code> để phát lại cả buổi sáng, trong RAM chỉ còn đúng <code>50/200</code> mục (~10.983 byte). Một thí nghiệm duy nhất đó giải thích rạch ròi vì sao Redis Streams hợp với luồng độ trễ thấp, cửa sổ ngắn (kèm cảnh báo lag sát sao), còn Kafka trên đĩa sinh ra để giữ dữ liệu bền nhiều ngày và phát lại an toàn.</p>
<p><strong>Chạy lại đúng kịch bản với <code>ACKED</code>:</strong> trên Redis 8.2.2, ghi bằng <code>XADD labflow:badge:events ACKED MAXLEN 50 * …</code> và để nhóm đang chạy xác nhận đủ, <code>audit-export-group</code> nhận <code>200/200</code> thay vì <code>50/200</code>. Cái giá là bộ nhớ: stream giữ cả 200 mục dù đặt <code>MAXLEN 50</code>, vì giờ nó phình theo nhóm chậm nhất. Một nhóm không bao giờ quay lại có thể làm đầy RAM, nên vẫn cần cảnh báo lag.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi Redis Streams đặt <code>MAXLEN</code> nhỏ là "bản Kafka giá rẻ".</strong> Nhiều đội thấy Redis có <code>XREADGROUP</code> liền bỏ qua Kafka cho dữ liệu kiểm toán hay đối soát tài chính rồi chặn RAM bằng <code>MAXLEN ~ 100000</code>. Ngay lần đầu một dịch vụ hạ lưu treo trong lúc lưu lượng tăng đột biến, Redis lặng lẽ cắt sạch phần đầu stream chưa ai đọc, trừ khi bạn ghi kèm <code>ACKED</code> (Redis 8.2+). Muốn dùng Redis Streams an toàn, bạn phải chọn <code>MAXLEN</code> dư xa so với thời gian chết xấu nhất × tải đỉnh <em>và</em> đặt cảnh báo khi lag của bất kỳ nhóm nào vượt 30% trần <code>MAXLEN</code> — hoặc đưa các luồng cần giữ nhiều ngày sang Kafka/Pulsar.</p></div>

<h4>Lát cắt C: Thứ tự theo partition vs Nghẽn đầu hàng (Head-of-Line Blocking) trên cả 5 hệ thống</h4>
<p>Bất kỳ lập trình viên backend nào cũng sẽ gặp câu hỏi "nếu… thì sao" này: <em>Nếu có MỘT sự kiện xử lý nặng (ví dụ xuất file chứng chỉ PDF cho <code>room-01</code> mất 5 nhịp) nằm ngay đầu hàng hoặc đầu partition, còn 19 sự kiện nhẹ nằm phía sau thì sao?</em></p>
<ul>
  <li><strong>Apache Kafka (1 consumer cho mỗi partition):</strong> Nếu <code>room-01</code> và <code>room-04</code> tình cờ băm rơi vào cùng partition <code>P0</code>, tin nặng của <code>room-01</code> không chỉ chặn các tin sau của <code>room-01</code> mà còn chặn lây toàn bộ sự kiện của <code>room-04</code> trên <code>P0</code>! Đó gọi là <strong>nghẽn đầu hàng (head-of-line blocking)</strong>. (Và nếu xử lý lâu vượt <code>max.poll.interval.ms</code> — mặc định 300.000 ms — consumer bị đá khỏi nhóm và gây bão rebalance, xem <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>.)</li>
  <li><strong>Apache Kafka share group (4.2+):</strong> Nhiều consumer cùng đọc một partition và ACK từng tin, nên tin nặng của <code>room-01</code> không giữ chân <code>room-04</code> nữa. Thứ tự xử lý trong partition không được bảo đảm. Mỗi tin mặc định bị khoá 30 giây, việc dài hơn phải gia hạn khoá (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>).</li>
  <li><strong>RabbitMQ &amp; Amazon SQS Standard (nhiều worker tranh việc):</strong> Các worker rút từng tin lẻ và ACK độc lập. Worker 2 và Worker 3 lập tức vượt qua tin nặng để chạy các tin nhẹ — xong cả lô nhanh hơn, <em>đổi lại làm đảo thứ tự bên trong cùng một phòng thi</em>.</li>
  <li><strong>Amazon SQS FIFO (<code>MessageGroupId</code>) &amp; Apache Pulsar (<code>Key_Shared</code>):</strong> Chỉ khoá thứ tự chặt theo từng khoá/nhóm (<code>room-01</code>) thay vì khoá cả partition. <code>room-01</code> vẫn đúng thứ tự tuyệt đối trong khi <code>room-04</code> chạy băng băng trên worker khác!</li>
</ul>

<h4>Demo 2 (Mô phỏng thuần Node.js) — Đưa cả 5 hệ thống qua cùng 3 bài kiểm tra kiến trúc</h4>
<p>Chạy <code>chay/kafka-10-1-so-sanh/02-mo-phong-5-he-thong-cung-kich-ban.mjs</code> (Node 22+, không cần gói ngoài). Kịch bản: <strong>LabFlow giám sát thi &amp; cấp chứng chỉ</strong> (120 sự kiện trên 6 phòng thi). Script đo đồng thời (A) phát tán 3 dịch vụ + BI Analytics cắm trễ sau sự kiện #90, (B) 1 tin nặng 5 nhịp ở <code>room-01</code> với 35 tin nhẹ trên 3 worker, và (C) thêm broker thứ 4 khi đĩa đã có 120 GiB dữ liệu lịch sử:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-10-1-so-sanh/02-mo-phong-5-he-thong-cung-kich-ban.mjs</span>
<span class="tok-comment">// So sánh Kafka (khoá cả partition), RabbitMQ/SQS Standard (tranh việc) và SQS FIFO/Pulsar Key_Shared (khoá từng key)</span>
if (mode === <span class="tok-string">'kafka'</span>) {
  const next = queues[w.id].shift(); <span class="tok-comment">// Mỗi worker ôm độc quyền 1 partition</span>
  if (next) { w.item = next; w.busy = next.cost; }
} else if (mode === <span class="tok-string">'competing'</span>) {
  const next = shared.shift();       <span class="tok-comment">// Worker rảnh bốc ngay tin kế (vỡ thứ tự theo key)</span>
  if (next) { w.item = next; w.busy = next.cost; }
} else if (mode === <span class="tok-string">'key_locked'</span>) {
  <span class="tok-comment">// SQS FIFO (MessageGroupId) / Pulsar Key_Shared: chỉ khoá đúng key đang xử lý</span>
  const activeKeys = new Set(workers.filter((x) =&gt; x.item).map((x) =&gt; x.item.key));
  const idx = shared.findIndex((it) =&gt; !activeKeys.has(it.key));
  if (idx &gt;= 0) {
    const [next] = shared.splice(idx, 1);
    w.item = next; w.busy = next.cost;
  }
}</code></pre>

<pre><code class="language-bash">node chay/kafka-10-1-so-sanh/02-mo-phong-5-he-thong-cung-kich-ban.mjs</code></pre>

<p>Output chạy thật (trên máy soạn macOS arm64, Node v26.8.1; mọi số đếm hoàn toàn tất định):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka/RabbitMQ/Pulsar/SQS thật]
Kịch bản: LabFlow giám sát thi &amp; cấp chứng chỉ (120 sự kiện, 6 phòng thi)

=== PHẦN A: 3 DỊCH VỤ ĐỘC LẬP &amp; PHÁT LẠI KHI BI-ANALYTICS CẮM TRỄ Ở SỰ KIỆN #90 ===
Hệ thống                          | Notify  | AntiCheat | BI (cắm trễ) | Phát lại từ #1
----------------------------------+---------+-----------+--------------+---------------------------------------
Apache Kafka (3 group độc lập)    | 120/120 |   120/120 |      120/120 | Có (tua offset=0, giữ mặc định 7 ngày)
RabbitMQ (1 queue dùng chung)     |  60/120 |    60/120 |        0/120 | Không (đã xoá sau ACK)
RabbitMQ (Fanout -&gt; 3 queue)      | 120/120 |   120/120 |       30/120 | Không (chỉ từ lúc bind)
Redis Streams (MAXLEN=40)         | 120/120 |   120/120 |       70/120 | Một phần (40 cũ RAM + 30 mới)
Apache Pulsar (3 sub, retention)  | 120/120 |   120/120 |      120/120 | Có (reset cursor; cần bật retention)
Amazon SQS (SNS -&gt; 3 queue)       | 120/120 |   120/120 |       30/120 | Không (xoá sau Delete)
Lưu ý Pulsar: mặc định retention = 0 (xoá ngay khi mọi subscription hiện có đã ACK); chỉ giữ cho nhóm đến sau / reset cursor khi bật retention policy hoặc tiered offload.

=== PHẦN B: 1 TIN NẶNG (5 NHỊP) Ở room-01 — 36 TIN, 3 WORKER, 3 PARTITION ===
Chế độ giao nhận                        | Sai thứ tự | room-04 xong (nhịp) | Cả lô xong (nhịp)
----------------------------------------+------------+---------------------+------------------
Kafka (1 consumer/partition, P0 chung)  |          0 |                  16 |                16
RabbitMQ / SQS Standard (Shared queue)  |          1 |                  13 |                14
SQS FIFO / Pulsar Key_Shared (khoá key) |          0 |                  13 |                14

=== PHẦN C: THÊM BROKER THỨ 4 KHI ĐANG LƯU 120 GiB DỮ LIỆU LỊCH SỬ ===
- Apache Kafka (đĩa gắn liền broker, chưa bật Tiered Storage): cần chép ~30 GiB qua mạng khi reassign partition.
- Apache Pulsar (broker phi trạng thái + BookKeeper tách rời): chép 0.0 GiB lịch sử — segment mới ghi ngay lên bookie mới.
- Amazon SQS (dịch vụ managed hoàn toàn): 0 broker phải quản lý, co giãn tự động nhưng không giữ lịch sử sau khi xoá.</div>

<p>Để ý hai chi tiết rất dễ nhầm ở Phần A trước khi đọc Phần B: với <strong>Redis Streams (<code>MAXLEN=40</code>)</strong>, khi BI bật lên ở mốc <code>#90</code> rồi chạy tiếp tới <code>#120</code>, nó nhận được <code>70/120</code> — gồm <code>40</code> tin cũ còn lại trong RAM (<code>#51..#90</code>) cộng thêm <code>30</code> tin mới đến trực tiếp (<code>#91..#120</code>), còn <code>#1..#50</code> đã bị cắt mất. Còn với <strong>Apache Pulsar</strong>, khác với Kafka giữ mặc định 7 ngày (<code>log.retention.hours=168</code>), Pulsar mặc định xoá tin ngay sau khi mọi subscription hiện có đã ACK (<code>retention=0</code>); subscription đến sau hoặc thao tác <code>reset cursor</code> chỉ phát lại đủ <code>120/120</code> khi bạn cấu hình rõ chính sách retention (hoặc tiered offload) hay tạo subscription từ trước. Dòng Kafka trong mô phỏng là consumer group thường; share group sẽ cư xử giống các dòng nhiều worker tranh việc.</p>
<p>Giờ nhìn kỹ Phần B: vì <code>room-01</code> và <code>room-04</code> rơi chung partition <code>P0</code> trong Kafka, <code>room-04</code> bị vạ lây và phải chờ tới nhịp <code>16</code> mới xong (dù toàn bộ sự kiện của <code>room-04</code> đều rất nhẹ!). RabbitMQ / SQS Standard cho <code>room-04</code> xong ở nhịp <code>13</code>, nhưng làm sai thứ tự <code>1</code> sự kiện của <code>room-01</code>. Còn SQS FIFO / Pulsar <code>Key_Shared</code> đạt cả hai mục tiêu cùng lúc: <code>0</code> sai thứ tự <em>và</em> <code>room-04</code> xong ngay ở nhịp <code>13</code>! Hiểu đúng cơ chế bên trong giúp bạn chọn chuẩn hơn hẳn việc học vẹt từ khoá.</p>

<h3>4. Chi phí vận hành (TCO) — tiền máy chủ chỉ là một nửa hoá đơn</h3>
<p>Sinh viên và kỹ sư mới đi làm hay mở trang bảng giá cloud rồi quên mất khoản mục đắt nhất ngoài đời thật: <strong>số giờ kỹ sư dành để nâng cấp, giám sát, quy hoạch đĩa và thức dậy lúc 3 giờ sáng sửa sự cố</strong>. Trong ngành gọi tổng cả hai khoản đó là <strong>TCO (Total Cost of Ownership — tổng chi phí sở hữu)</strong>. Một cụm broker chỉ tốn $210/tháng tiền máy ảo nhưng ngốn 20 giờ trực mỗi tháng của kỹ sư thực ra đắt hơn rất nhiều so với hàng đợi thuê ngoài SQS giá $124/tháng chỉ tốn 2 giờ quản lý — cho tới khi tải bền vững và số nhóm đọc vượt qua điểm đảo chiều.</p>
<p>Ngược lại, hàng đợi tính tiền theo từng request (SQS + SNS) và luồng lưu trong RAM (Redis Streams) tăng chi phí <em>tuyến tính</em> theo số tin nhắn × số dịch vụ hoặc số ngày lưu RAM. Hễ tải chạm mức chục nghìn tin/giây cho 8 dịch vụ cần phát lại 7 ngày, chi phí của chúng vọt thẳng lên trời trong khi nhật ký đĩa tuần tự của Kafka lại cực kỳ kinh tế.</p>

<h4>Demo 3 (Mô hình ước lượng TCO minh hoạ) — 5 hệ thống qua 4 giai đoạn công ty</h4>
<p>Chạy <code>chay/kafka-10-1-so-sanh/03-mo-phong-chi-phi-van-hanh.mjs</code>. <strong>Lưu ý quan trọng:</strong> mọi đơn giá trong script này (<code>$25/giờ</code> kỹ sư, <code>$70/tháng</code> nút VM, <code>$0.12/GiB/tháng</code> SSD, <code>$12/GiB/tháng</code> RAM managed, <code>$0.40/triệu</code> lệnh SQS khi gom 10 tin/lệnh) đều là <strong>giả định ước lượng minh hoạ (back-of-the-envelope)</strong> — KHÔNG phải bảng giá chính thức của hãng nào. Mục tiêu là trao cho bạn công thức minh bạch để tự thay đơn giá cloud và lương đội mình vào tính lại:</p>

<pre><code class="language-bash">node chay/kafka-10-1-so-sanh/03-mo-phong-chi-phi-van-hanh.mjs</code></pre>

<p>Output chạy thật (trên máy soạn macOS arm64, Node v26.8.1; phép tính tất định từ các giả định đã nêu):</p>
<div class="out">[MÔ PHỎNG — mô hình ước lượng minh hoạ, không phải báo giá chính thức]
Giả định minh hoạ: kỹ sư = $25/giờ | SSD = $0.12/GiB/th | RAM managed = $12/GiB/th | SQS = $0.40/triệu req (gom 10 tin/lệnh) | nút VM = $70/th

--- 1. Solo (một máy chủ nhỏ) | 10 msg/s · lưu 1 ngày (0.82 GiB thô) · 1 nhóm ---
Công cụ               | Hạ tầng/th | Giờ trực/th |  Tổng TCO | Ghi chú
----------------------+------------+-------------+-----------+-------------------------------
Kafka (tự vận hành)   |       $210 |        $500 |      $710 | 3 nút, 2.5 GiB đĩa RF=3
RabbitMQ (Quorum HA)  |       $212 |        $300 |      $512 | 3 nút HA, định tuyến mạnh
Redis Streams (RAM)   |        $13 |        $100 |      $113 | 1.1 GiB RAM
Pulsar (tự vận hành)  |       $420 |        $700 |     $1120 | 6 nút (Broker+BookKeeper)
Amazon SQS (+SNS)     |         $3 |         $50 |       $53 | 7.8M req/th, gần như 0 trực

--- 2. Startup AWS (4 dev, không SRE) | 200 msg/s · lưu 3 ngày (49.44 GiB thô) · 2 nhóm ---
Công cụ               | Hạ tầng/th | Giờ trực/th |  Tổng TCO | Ghi chú
----------------------+------------+-------------+-----------+-------------------------------
Kafka (tự vận hành)   |       $228 |        $500 |      $728 | 3 nút, 148.3 GiB đĩa RF=3
RabbitMQ (Quorum HA)  |       $212 |        $300 |      $512 | 3 nút HA, định tuyến mạnh
Redis Streams (RAM)   |       $801 |        $100 |      $901 | 66.7 GiB RAM (VƯỢT NGƯỠNG RAM!)
Pulsar (tự vận hành)  |       $438 |        $700 |     $1138 | 6 nút (Broker+BookKeeper)
Amazon SQS (+SNS)     |       $124 |         $50 |      $174 | 311.0M req/th, gần như 0 trực

--- 3. LabFlow toàn quốc (8 dịch vụ) | 15000 msg/s · lưu 7 ngày (8651.73 GiB thô) · 8 nhóm ---
Công cụ               | Hạ tầng/th | Giờ trực/th |  Tổng TCO | Ghi chú
----------------------+------------+-------------+-----------+-------------------------------
Kafka (tự vận hành)   |      $3535 |        $500 |     $4035 | 6 nút, 25955.2 GiB đĩa RF=3
RabbitMQ (Quorum HA)  |       $597 |        $300 |      $897 | KHÔNG phát lại dài ngày
Redis Streams (RAM)   |    $140158 |        $100 |   $140258 | 11679.8 GiB RAM (VƯỢT NGƯỠNG RAM!)
Pulsar (tự vận hành)  |      $3535 |        $700 |     $4235 | 6 nút (Broker+BookKeeper)
Amazon SQS (+SNS)     |     $37324 |         $50 |    $37374 | 93312M req, KHÔNG replay

--- 4. Nền tảng đa khách (queue+log) | 40000 msg/s · lưu 14 ngày (46142.58 GiB thô) · 15 nhóm ---
Công cụ               | Hạ tầng/th | Giờ trực/th |  Tổng TCO | Ghi chú
----------------------+------------+-------------+-----------+-------------------------------
Kafka (tự vận hành)   |     $17451 |        $500 |    $17951 | 12 nút, 138427.7 GiB đĩa RF=3
RabbitMQ (Quorum HA)  |      $2899 |        $300 |     $3199 | KHÔNG phát lại dài ngày
Redis Streams (RAM)   |    $747510 |        $100 |   $747610 | 62292.5 GiB RAM (VƯỢT NGƯỠNG RAM!)
Pulsar (tự vận hành)  |     $17451 |        $700 |    $18151 | 12 nút (Broker+BookKeeper)
Amazon SQS (+SNS)     |    $186624 |         $50 |   $186674 | 466560M req, KHÔNG replay</div>

<p>Nhìn điểm đảo chiều qua bốn giai đoạn — đây chính là cách lập luận định lượng mà kỹ sư cấp cao dùng khi bảo vệ phương án trước sếp:</p>
<ul>
  <li><strong>Giai đoạn 1 (Solo / VPS nhỏ):</strong> Tự dựng Kafka ($710) hay Pulsar ($1.120) là lãng phí khủng khiếp vì sàn tối thiểu 3–6 nút chịu lỗi và giờ bảo trì. Amazon SQS ($53) hoặc dùng ngay Redis sẵn có ($113, hay BullMQ ngay trên VPS) thắng tuyệt đối.</li>
  <li><strong>Giai đoạn 2 (Startup AWS 4 dev, 200 msg/s, chưa cần phát lại dài ngày):</strong> Amazon SQS bật gom lô 10 tin ($174) rẻ hơn tự vận hành Kafka ($728) hơn 4 lần và giải phóng cả 4 dev tập trung làm sản phẩm. <em>Cảnh báo:</em> quên gom lô (<code>SQS_BATCH=1</code>) thì tiền gọi API tăng 10 lần, kéo tổng chi phí SQS lên khoảng 7 lần — bạn sẽ tự kiểm chứng ở phần Thực hành!</li>
  <li><strong>Giai đoạn 3 (15.000 msg/s × 7 ngày × 8 dịch vụ):</strong> Thế cờ lật ngược hoàn toàn. Redis Streams nếu cố giữ 7 ngày trong RAM cần gần 11,7 TiB RAM ($140.258 — bất khả thi). SQS + SNS dù <em>đã</em> gom lô 10 tin vẫn vọt lên $37.374/tháng mà <em>vẫn không phát lại được lịch sử</em>. Kafka ($4.035) và Pulsar ($4.235) thắng áp đảo vì đĩa SSD ghi tuần tự + <code>RF=3</code> phục vụ thêm dịch vụ thứ 8 gần như không tốn thêm dung lượng. (Còn nếu thuê Kafka dịch vụ thay vì tự vận hành, nhớ cộng thêm cước Cross-AZ và Tiered Storage đã mổ xẻ ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Bài 9.4</a>.)</li>
  <li><strong>Giai đoạn 4 (40.000 msg/s, nền tảng đa khách cần trộn cả hàng đợi lẫn luồng):</strong> Hạ tầng Kafka và Pulsar gần ngang nhau; lúc này yếu tố quyết định là tổ chức: Kafka mang lại hệ sinh thái rộng nhất, dễ tuyển người nhất và mô hình KRaft một tầng gọn hơn; còn Pulsar xứng đáng nếu bạn thật sự cần đa khách thuê (multi-tenancy) có sẵn, mở rộng không chép dữ liệu lịch sử và chế độ <code>Key_Shared</code>.</li>
</ul>

<div class="note-ct"><strong>Quy mô thay đổi thì quyết định thay đổi thế nào?</strong> Giả sử một worker gửi thư nhắc lịch cho LabFlow. Một bảng trong CSDL có thể lưu giờ gửi và trạng thái huỷ. Khi nhiều đội cần đọc lại cùng một lịch sử, bạn còn phải tính chi phí phối hợp giữa các đội. Theo blog kỹ thuật ngày 19/07/2022, <strong>Cloudflare</strong> chạy 14 cụm Kafka (~330 node qua nhiều trung tâm dữ liệu) để xử lý hơn <strong>một nghìn tỉ</strong> tin nhắn giữa các dịch vụ từ năm 2014 — cộng thêm cơ chế kiểm tra sống (liveness) theo tiến triển offset trên Kubernetes (blog 24/01/2023) — hoàn toàn xứng đáng đầu tư một đội ngũ hạ tầng chuyên trách. Luôn chọn công cụ khớp cỡ thật của mình, đừng chọn theo bài blog của người khổng lồ!</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Pulsar có nhiều tính năng hơn Kafka nên Pulsar chắc chắn tốt hơn."</strong> Trên bảng đánh dấu tính năng, Pulsar gần như có đủ mọi ô (tách BookKeeper, 4 chế độ subscription, đa khách thuê, đẩy tầng lưu trữ). Thứ bảng tính năng giấu đi là <strong>bề mặt vận hành (operational surface area)</strong>: khi production sập lúc 2 giờ sáng, tự sửa một cụm Pulsar nghĩa là phải truy vết qua ba tầng phân tán riêng biệt — Pulsar Broker, BookKeeper Bookie và kho Metadata (ZooKeeper/etcd) — với cộng đồng và nguồn nhân lực biết gỡ lỗi nhỏ hơn Kafka nhiều. Trừ khi đội bạn có kỹ sư hạ tầng thật sự cần mô hình tách lưu trữ hoặc <code>Key_Shared</code>/đa khách thuê của Pulsar (hoặc thuê bản Pulsar dịch vụ), Kafka 4.x với KRaft đơn giản hơn và hệ sinh thái rộng (Debezium, Spring Kafka, Confluent/MSK) thường có rủi ro vận hành thấp hơn.</p></div>

<h3>5. Quy trình 5 bước chọn công cụ trong 2 phút</h3>
<p>Mỗi khi đồng đội đề xuất cài thêm một broker vào dự án (từ đồ án nhóm LabFlow tới hệ thống microservices ở công ty), hãy đi đúng 5 bước này:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Có thật sự cần broker không?</span><span class="lz-d">Đội nhỏ, tải nhẹ, đã có PostgreSQL? Bắt đầu bằng bảng Outbox / hàng đợi CSDL (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) hoặc BullMQ trên Redis sẵn có (<a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Background Jobs 0.1</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cần hẹn giờ, việc chậm hay định tuyến phức tạp?</span><span class="lz-d">Trì hoãn từng job, ưu tiên, huỷ theo ID, việc nặng 30 giây (AI/FFmpeg), hoặc định tuyến ký tự đại diện AMQP? Chọn <strong>BullMQ</strong>, <strong>RabbitMQ</strong> hoặc <strong>Amazon SQS</strong> — KHÔNG dùng Kafka.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy trên AWS, tải nhỏ–vừa và không có SRE?</span><span class="lz-d">Chọn <strong>Amazon SQS</strong> (ghép <strong>SNS</strong> nếu cần phát tán 2–4 dịch vụ; nhớ bật gom lô và long polling). Không có máy chủ nào phải thức đêm vá lỗi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cần phát lại nhiều ngày, CDC hay 5+ nhóm đọc?</span><span class="lz-d">Hoặc tải bền vững cao khiến cước RAM/SQS phình to? Chọn <strong>Apache Kafka</strong> (tự chạy KRaft hoặc thuê MSK/Confluent/Redpanda như <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Bài 9.4</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Cần đa khách thuê chặt + trộn Queue &amp; Stream trên 1 cụm?</span><span class="lz-d">Và có đội nền tảng (hoặc thuê dịch vụ) vận hành Broker + BookKeeper? Lúc đó mới đánh giá <strong>Apache Pulsar</strong>.</span></div>
</div>

<h3>6. Cùng một sự kiện LabFlow qua mã client thật (Node.js &amp; Java/Spring Boot)</h3>
<p>Hãy để ý ngay chính API của thư viện client đã phản ánh rõ mô hình tư duy của từng công cụ. Dưới đây là cách backend Node.js phát cùng một sự kiện quẹt thẻ cửa LabFlow bằng KafkaJS, Redis Streams và Amazon SQS — tiếp theo là bản Spring Boot so sánh <code>KafkaTemplate</code> với <code>RabbitTemplate</code>. <em>(Các đoạn mã client này không chạy trong bài — cần broker Kafka, RabbitMQ hoặc tài khoản AWS thật; hành vi tương đương về lưu trữ, thứ tự và phát lại đã chạy thật ở Demo 1 và Demo 2 phía trên.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js — phát cùng 1 sự kiện quẹt thẻ LabFlow lên 3 công cụ khác nhau</span>
<span class="tok-comment">// (không chạy trong bài — cần Kafka / Redis / AWS SQS thật; hành vi đã kiểm ở Demo 1 &amp; 2)</span>
const event = { cardId: <span class="tok-string">'SV-042'</span>, door: <span class="tok-string">'LAB-B2'</span>, action: <span class="tok-string">'ENTER'</span>, ts: Date.now() };

<span class="tok-comment">// 1) Apache Kafka (KafkaJS) — key quyết định thứ tự trong partition; tin ở lại đủ retention.ms</span>
await kafkaProducer.send({
  topic: <span class="tok-string">'labflow.badge.events'</span>,
  acks: -1, <span class="tok-comment">// tương đương acks=all</span>
  messages: [{ key: event.door, value: JSON.stringify(event) }],
});

<span class="tok-comment">// 2) Redis Streams (ioredis) — BẮT BUỘC chặn RAM bằng MAXLEN ~ và canh lag từng nhóm!</span>
await redis.xadd(
  <span class="tok-string">'labflow:badge:events'</span>, <span class="tok-string">'MAXLEN'</span>, <span class="tok-string">'~'</span>, <span class="tok-string">'200000'</span>, <span class="tok-string">'*'</span>,
  <span class="tok-string">'door'</span>, event.door, <span class="tok-string">'payload'</span>, JSON.stringify(event)
);

<span class="tok-comment">// 3) Amazon SQS FIFO (@aws-sdk/client-sqs) — MessageGroupId khoá thứ tự theo từng cửa, xoá sau khi xong</span>
await sqs.send(new SendMessageCommand({
  QueueUrl: process.env.BADGE_FIFO_QUEUE_URL,
  MessageGroupId: event.door,
  MessageDeduplicationId: &#96;&#36;{event.cardId}-&#36;{event.ts}&#96;,
  MessageBody: JSON.stringify(event),
}));</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java / Spring Boot — KafkaTemplate (nhật ký theo key) vs RabbitTemplate (exchange + routing key)</span>
<span class="tok-comment">// (không chạy trong bài — cần broker Kafka/RabbitMQ thật; xem Bài 6.1 &amp; Spring Boot 14.5)</span>
@Service
public class BadgePublisher {
  private final KafkaTemplate&lt;String, String&gt; kafka;
  private final RabbitTemplate rabbit;

  public BadgePublisher(KafkaTemplate&lt;String, String&gt; kafka, RabbitTemplate rabbit) {
    this.kafka = kafka;
    this.rabbit = rabbit;
  }

  public void publishToKafka(String doorId, String jsonPayload) {
    <span class="tok-comment">// Nhật ký phân mảnh: mọi consumer group tự đọc và phát lại độc lập</span>
    kafka.send(<span class="tok-string">"labflow.badge.events"</span>, doorId, jsonPayload);
  }

  public void publishToRabbit(String doorId, String jsonPayload) {
    <span class="tok-comment">// Định tuyến thông minh: exchange chép tin sang các queue khớp mẫu "badge.door.*"</span>
    rabbit.convertAndSend(<span class="tok-string">"labflow.badge.exchange"</span>, <span class="tok-string">"badge.door."</span> + doorId, jsonPayload);
  }
}</code></pre>

<p>Để ý một chi tiết rất hay ở cả hai đoạn mã: với Kafka, bạn chỉ truyền <strong>tên topic + khoá partition</strong> (<code>doorId</code>) và không cần biết năm sau sẽ có thêm bao nhiêu dịch vụ đăng ký đọc. Với RabbitMQ, bạn truyền <strong>exchange + routing key</strong> (<code>badge.door.LAB-B2</code>) để broker chép ngay vào những hàng đợi đang gắn sẵn quy tắc. Còn với SQS FIFO, bạn gửi thẳng tới <strong>URL của một hàng đợi + <code>MessageGroupId</code></strong> (khi có dịch vụ thứ hai muốn nhận bản sao, bên gửi phải chuyển sang phát vào SNS topic thay vì bắn thẳng tới SQS).</p>

<h3>7. Góc kẻ xấu — thêm một broker là mở thêm một mặt trận tấn công</h3>
<p>Mỗi hệ thống nhắn tin bạn dựng thêm trên production là một tuyến đường cao tốc nội bộ chở dữ liệu cá nhân, lệnh thanh toán và tác vụ quản trị. Khi các đội trộn bừa Kafka + RabbitMQ + Redis mà không siết bảo mật đồng đều, kẻ tấn công khai thác đúng những lỗ hổng quen thuộc sau:</p>
<ul>
  <li><strong>Mở cổng không xác thực ra mạng công cộng:</strong> Để hở Kafka <code>PLAINTEXT</code> (cổng 9092), Redis không mật khẩu/ACL (6379), giao diện quản trị RabbitMQ (15672) hoặc Pulsar Admin API (8080) trên IP công khai cho phép kẻ xấu hút sạch dữ liệu cá nhân hoặc tự tiêm sự kiện giả (ví dụ tự phát sự kiện <code>payment.succeeded</code> để lấy hàng miễn phí!).</li>
  <li><strong>Phân quyền quá rộng:</strong> Dùng chung một tài khoản quản trị broker cho mọi dịch vụ (hoặc đặt SQS policy <code>"Principal": "*"</code>) khiến chỉ cần một dịch vụ nhỏ bị chiếm quyền là kẻ xấu ghi đè được lên toàn bộ hàng đợi/topic trọng yếu của cả công ty.</li>
  <li><strong>Tin độc xuyên cầu nối đa broker:</strong> Khi nối cầu từ RabbitMQ hay Redis sang Kafka mà thiếu chốt kiểm schema (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) và giới hạn DLQ (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>), một payload độc hại từ bên ngoài có thể đánh sập consumer ở cả hai hệ thống.</li>
</ul>
<p><strong>Cách phòng trên cả năm hệ thống:</strong> luôn đặt mọi broker trong mạng riêng (private subnet/VPN), không bao giờ mở thẳng ra Internet; bật mã hoá đường truyền TLS và cấp quyền tối thiểu riêng từng dịch vụ (Kafka SASL/mTLS + ACL như <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>, AWS IAM gắn đúng ARN cho SQS, Redis 6+ ACL tách người dùng, RabbitMQ tách vhost/user, Pulsar dùng JWT/mTLS theo tenant/namespace); kiểm hợp lệ mọi payload ở phía consumer như đầu vào không tin cậy; và giữ số lượng chủng loại broker ở mức tối thiểu để đội vận hành đủ sức vá lỗi và kiểm toán kỹ từng cái.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Lập trình để làm đẹp CV" (Resume-Driven Development — cài Kafka hoặc Pulsar cho đội nhỏ chỉ vì các tập đoàn lớn dùng).</strong> Dựng cụm 3 broker Kafka hoặc cụm Pulsar + BookKeeper cho một sản phẩm 3 lập trình viên chạy 20 yêu cầu/giây không làm hệ thống của bạn "đẳng cấp doanh nghiệp" — nó chỉ cộng thêm xoay chứng chỉ TLS, cảnh báo đầy đĩa, lỗi rebalance và 20 giờ vận hành mỗi tháng khiến tính năng thật bị chậm. Hãy bắt đầu bằng công cụ đơn giản nhất vừa tầm hôm nay, đồng thời thiết kế <strong>khung sự kiện + bảng Transactional Outbox</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) sạch sẽ để sau này đổi hoặc bổ sung Kafka mà không phải đập bỏ mã nghiệp vụ.</p></div>

<h3>8. Ở công ty làm thế nào (và cách chuyển đổi an toàn)</h3>
<p>Các đội kỹ thuật trưởng thành hiếm khi ôm cả năm công cụ cùng lúc — và không bao giờ chốt chọn broker chỉ sau 5 phút nhắn tin trên Slack. Quy trình thực chiến thường gồm năm bước kỷ luật:</p>
<ul>
  <li><strong>Viết ADR (Architecture Decision Record — biên bản quyết định kiến trúc) dài 1 trang:</strong> Trước khi tạo bất kỳ cụm broker nào, ghi rõ tải đỉnh (msg/s), kích thước tin, số ngày cần lưu/phát lại, số nhóm tiêu thụ độc lập, yêu cầu thứ tự, quân số đội và bảng TCO kiểu Demo 3. Phải có chữ ký duyệt của cả trưởng nhóm backend lẫn platform/SRE.</li>
  <li><strong>Chuẩn hoá tối đa hai xương sống bổ trợ nhau:</strong> Nhiều công ty lớn cố ý chạy <em>đúng hai</em> công cụ thay vì ép một công cụ làm mọi thứ — ví dụ <strong>Apache Kafka</strong> làm xương sống sự kiện bền cho toàn công ty (phân tích, CDC, sự kiện liên dịch vụ, kiểm toán) <em>cộng với</em> <strong>Amazon SQS / BullMQ / RabbitMQ</strong> cho tác vụ hẹn giờ, webhook hoặc job chạy lâu (AI/video).</li>
  <li><strong>Khai báo hạ tầng bằng mã (IaC — Terraform / GitOps) và gắn chủ sở hữu:</strong> Mọi topic, queue SQS, exchange RabbitMQ, luật tương thích Schema Registry và ACL theo dịch vụ đều nằm trong Git có review PR. Mỗi topic/queue đều ghi rõ đội sở hữu, cảnh báo consumer lag / DLQ (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>) và runbook (sổ tay xử lý sự cố).</li>
  <li><strong>Kiểm hợp đồng sự kiện trong CI bằng Testcontainers:</strong> Dùng Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) để kiểm tra tuần tự hoá, consumer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>) và định tuyến DLQ trên ảnh broker thật trước khi merge.</li>
  <li><strong>Chuyển dịch dần qua cầu nối Outbox (không cắt đứt một phát ăn ngay):</strong> Khi startup lớn lên, vượt ngưỡng Redis Streams, RabbitMQ hoặc SQS và cần chuyển sang Kafka, họ không đập 10 dịch vụ trong một cuối tuần mà đi theo 4 pha an toàn:</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pha 1</span><span class="lz-t">Cô lập sau bảng Outbox</span><span class="lz-d">Ghi sự kiện nghiệp vụ vào bảng <code>outbox</code> trong cùng transaction PostgreSQL (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>), trong khi đường gửi RabbitMQ/SQS cũ vẫn chạy bình thường.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 2</span><span class="lz-t">Phát song song sang Kafka</span><span class="lz-d">Cắm Debezium CDC đẩy đúng các dòng outbox đó vào topic Kafka (có Schema Registry), trong khi các consumer cũ vẫn đọc hàng đợi cũ.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 3</span><span class="lz-t">Chuyển từng consumer một</span><span class="lz-d">Đổi từng dịch vụ (bắt đầu từ nhóm phân tích ít rủi ro) sang đọc Consumer Group trên Kafka; kiểm tra idempotence và đối chiếu số đếm hai bên.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 4</span><span class="lz-t">Tắt hẳn đường cũ</span><span class="lz-d">Khi mọi dịch vụ đã chạy êm trên Kafka (không đột biến lag, DLQ sạch), tắt bộ phát sang hàng đợi cũ — không gián đoạn dịch vụ, không mất sự kiện.</span></div>
</div>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<p>So sánh các hệ thống nhắn tin là câu hỏi kinh điển từ vòng thực tập tới kỹ sư cấp cao (bạn sẽ luyện trọn bộ 40+ câu hỏi ở <a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">Bài 10.4</a> và vẽ sơ đồ thiết kế ở <a href="/courses/kafka/learn?lessonSlug=kafka-10-3-system-design">Bài 10.3</a>). Hãy chuẩn bị kỹ bốn cấp độ sau:</p>
<ol>
  <li><strong>[Intern / Fresher] "Kafka khác RabbitMQ ở điểm cốt lõi nào? Khi nào em chọn RabbitMQ thay vì Kafka?"</strong>
    <br><em>Câu trả lời mẫu:</em> RabbitMQ là broker thông minh đẩy tin qua exchange/queue, theo dõi ACK từng tin lẻ và xoá tin sau khi xử lý xong; Kafka là nhật ký chỉ ghi thêm phân mảnh trên đĩa, các Consumer Group tự kéo lô độc lập và phát lại lịch sử bằng cách tua offset. Em chọn RabbitMQ khi cần định tuyến phức tạp, ưu tiên/hẹn giờ/retry từng việc lẻ ở tải vừa mà không cần phát lại nhiều ngày; chọn Kafka khi cần luồng sự kiện tải cao, CDC hoặc nhiều dịch vụ đọc độc lập cùng một dòng sự kiện.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao không nên chạy việc xuất PDF 60 giây trực tiếp trong vòng lặp consumer Kafka?" → Vì consumer group thường commit offset tuyến tính theo partition (gây nghẽn đầu hàng cho các key chung partition), và nhiều việc dồn trong một lô có thể vượt <code>max.poll.interval.ms</code> khiến consumer bị đá khỏi nhóm, gây rebalance. Share group (4.2+) ACK từng tin nhưng khoá mặc định chỉ 30 giây, việc 60 giây phải gia hạn. Hàng đợi việc vẫn gọn hơn ở đây.
    <br><em>Lỗi hay gặp:</em> Chỉ trả lời "Kafka nhanh hơn RabbitMQ" mà không nói tới mô hình dữ liệu (xoá vs lưu), phát lại hay định tuyến.</li>
  <li><strong>[1–2 năm] "Công ty đang chạy sẵn Redis làm cache rồi. Sao không dùng Redis Streams thay Kafka cho đỡ tốn công vận hành?"</strong>
    <br><em>Câu trả lời mẫu:</em> Với tải nhỏ–vừa, cửa sổ lưu ngắn (vài phút tới một giờ) và đội ít người, Redis Streams <em>là</em> lựa chọn hợp lý — miễn tách sang một Redis riêng có <code>noeviction</code>. Nó vỡ trận khi cần phát lại nhiều ngày hoặc tải lớn vì dữ liệu nằm trong RAM đắt đỏ và <code>MAXLEN</code> mặc định âm thầm cắt mất tin chưa đọc nếu một nhóm bị chậm (như đã đo ở Demo 1). Tuỳ chọn <code>ACKED</code> của Redis 8.2 chặn được việc đó, đổi lại bộ nhớ phình theo nhóm chậm nhất.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Nếu vẫn chọn Redis Streams, em phát hiện mất tin ngầm thế nào?" → Theo dõi lag từng Consumer Group so với ngưỡng <code>MAXLEN</code> để cảnh báo sớm trước khi tin bị đẩy khỏi đầu stream, và tách biệt hoàn toàn khỏi Redis cache để chính sách đẩy khoá cache không bao giờ đụng tới stream.
    <br><em>Lỗi hay gặp:</em> Khẳng định sai rằng "Redis Streams không có Consumer Group" (thực tế Redis Streams có <code>XREADGROUP</code> và <code>XAUTOCLAIM</code> từ Redis 5.0).</li>
  <li><strong>[1–2 năm] "Hệ thống chạy trọn trên AWS. Khi nào dùng SQS + SNS thay vì dựng Kafka hay thuê MSK?"</strong>
    <br><em>Câu trả lời mẫu:</em> Chọn SQS (+ SNS nếu phát tán 2–4 dịch vụ) khi muốn vận hành gần như bằng 0, tự co giãn theo tải, có visibility timeout và DLQ sẵn cho từng tin lẻ, và không cần phát lại nhiều ngày. Chuyển sang Kafka/MSK khi tải bền vững × số dịch vụ làm cước theo request của SQS đội lên quá cao, khi dịch vụ mới cắm vào cần đọc lại dữ liệu cũ, hoặc khi cần Debezium CDC / Kafka Streams / compacted topic.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Thứ tự của SQS FIFO khác thứ tự partition của Kafka ở điểm nào?" → SQS FIFO khoá theo từng <code>MessageGroupId</code> (một nhóm chậm không chặn nhóm khác), còn Kafka khoá theo cả partition (các key băm chung partition phải chờ nhau). Tuy nhiên SQS FIFO vẫn xoá tin sau khi xử lý và có trần thông lượng theo hàng đợi thấp hơn.
    <br><em>Lỗi hay gặp:</em> Quên kỹ thuật gom lô 10 tin/lệnh của SQS (làm tiền gọi API gấp 10 lần) hoặc quên rằng bản thân SQS không tự phát tán nhiều dịch vụ nếu thiếu SNS.</li>
  <li><strong>[3+ năm] "Kiến trúc của Apache Pulsar giải quyết nỗi đau mở rộng broker của Kafka ra sao, và vì sao nhiều công ty vẫn chọn Kafka?"</strong>
    <br><em>Câu trả lời mẫu:</em> Pulsar tách Broker phi trạng thái khỏi tầng lưu trữ phân đoạn BookKeeper, nên thêm broker hay bookie sẽ ghi segment mới ngay mà không phải chép hàng chục GiB dữ liệu partition cũ; đồng thời hỗ trợ cả <code>Shared</code>/<code>Key_Shared</code> lẫn đa khách thuê. Phần lớn công ty vẫn chọn Kafka vì Kafka 4.x (KRaft) gọn hơn về mặt vận hành (một lớp tiến trình thay vì Broker + BookKeeper + Metadata Store), Tiered Storage thu hẹp khoảng cách mở rộng, và hệ sinh thái + nguồn nhân lực Kafka áp đảo.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Tình huống cụ thể nào bạn sẽ thật sự đề xuất Pulsar thay Kafka?" → Một nền tảng đa khách thuê quy mô lớn cần cách ly chặt theo tenant, hàng triệu topic nhẹ, đẩy tầng object storage sẵn và trộn cả hàng đợi (<code>Key_Shared</code>) lẫn luồng trên cùng một cụm — đồng thời có đội ngũ platform đủ mạnh (hoặc mua Pulsar dịch vụ) để vận hành BookKeeper.
    <br><em>Lỗi hay gặp:</em> Coi Pulsar như bản nâng cấp miễn phí của Kafka mà bỏ qua độ phức tạp vận hành khi phải trực sự cố thêm tầng BookKeeper + kho Metadata.</li>
</ol>

<p>Tiếp theo ở <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Bài 10.2 — Sự cố production kinh điển</a>, khi bạn đã chọn đúng Kafka, ta sẽ đối mặt với bốn kịch bản cháy nhà nổi tiếng nhất trên production (lag phình, bão rebalance, mất tin vì <code>acks=1</code> và partition nóng). Nếu muốn đào sâu lý thuyết nền tảng phân tán đằng sau cơ chế đồng thuận của KRaft và BookKeeper, bạn sẽ học kỹ ở <a href="/courses/distributed-systems">/courses/distributed-systems</a> (đang soạn) và theo dõi lộ trình <a href="/roadmap/backend">/roadmap/backend</a> cùng <a href="/roadmap/system-design">/roadmap/system-design</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chứng minh mất tin ngầm của Redis Streams với các ngưỡng cắt khác nhau:</strong> Chạy <code>TOTAL_EVENTS=300 REDIS_MAXLEN=80 node chay/kafka-10-1-so-sanh/01-redis-streams-that-vs-mo-phong-kafka.mjs</code> (cần <code>redis-server</code> trên máy và <code>cong-cu/redis-tam.mjs</code> dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">bài 0.2</a>). Ghi lại số sự kiện <code>audit-export-group</code> bị mất ngầm và mã <code>#seq</code> đầu tiên nó đọc được. Sau đó chạy lại với <code>REDIS_MAXLEN=350</code> để thấy số mất ngầm về <code>0</code> — và so sánh mức RAM báo bởi <code>MEMORY USAGE</code>.</li>
    <li><strong>Phóng đại hiện tượng nghẽn đầu hàng:</strong> Chạy <code>SLOW_TICKS=10 DISK_GIB=240 node chay/kafka-10-1-so-sanh/02-mo-phong-5-he-thong-cung-kich-ban.mjs</code>. So sánh số nhịp <code>room-04</code> cần để hoàn tất giữa Kafka với SQS FIFO / Pulsar <code>Key_Shared</code>, và xem Kafka phải chép thêm bao nhiêu GiB khi mở rộng từ 3 lên 4 broker.</li>
    <li><strong>Đo cái giá khi startup quên gom lô SQS:</strong> Chạy <code>SQS_BATCH=1 node chay/kafka-10-1-so-sanh/03-mo-phong-chi-phi-van-hanh.mjs</code> rồi so Giai đoạn 2 (<code>Startup AWS</code>) với lần chạy mặc định <code>SQS_BATCH=10</code>. Tiếp tục chạy với <code>ENG_RATE=50 SQS_BATCH=10</code> để thấy khi lương giờ kỹ sư tăng gấp đôi, chênh lệch TCO ở Giai đoạn 1–2 giữa Kafka tự vận hành và SQS giãn rộng tới mức nào.</li>
    <li><strong>Viết bản ADR 6 dòng cho LabFlow:</strong> Chốt công cụ nhắn tin cho hai bối cảnh: (a) LabFlow làm đồ án nhóm 4 sinh viên chạy trên 1 VPS, và (b) LabFlow triển khai cho 30 trường đại học với 6 dịch vụ hạ lưu cần phát lại 7 ngày. Ghi rõ con số tải và lý do loại 4 công cụ còn lại.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bạn thu được đủ kết quả chạy thật cho cả ba lệnh (<code>Mất ngầm = 220</code> khi <code>TOTAL_EVENTS=300, REDIS_MAXLEN=80</code> và <code>0</code> khi <code>REDIS_MAXLEN=350</code>; <code>room-04</code> bị chặn lâu hơn ở Kafka so với <code>Key_Shared</code> khi <code>SLOW_TICKS=10</code>; TCO SQS ở Giai đoạn 2 tăng từ <code>$174</code> lên <code>$1294</code>, khoảng 7 lần, khi <code>SQS_BATCH=1</code>), kèm bản ADR 6 dòng phân biệt rõ hai quy mô LabFlow.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Coupled vs Decoupled Storage (Lưu trữ gắn liền vs tách rời)</span><span class="v">Broker tự giữ tệp partition trên đĩa cục bộ (Kafka cổ điển) hay tách sang tầng lưu trữ riêng (Pulsar + BookKeeper, hoặc Kafka Tiered Storage).</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking (Nghẽn đầu hàng)</span><span class="v">Hiện tượng một tin xử lý chậm nằm đầu partition/hàng đợi làm ách tắc các tin nhẹ không liên quan xếp phía sau.</span></div>
  <div class="kv"><span class="k">Key_Shared Subscription (Đăng ký chia sẻ giữ khoá)</span><span class="v">Chế độ của Apache Pulsar cho nhiều consumer cùng đọc 1 partition nhưng vẫn bảo đảm mọi tin cùng khoá đi về đúng một consumer theo đúng thứ tự.</span></div>
  <div class="kv"><span class="k">Silent Trimming / MAXLEN (Cắt ngầm giới hạn độ dài)</span><span class="v">Trong Redis Streams, chặn độ dài stream sẽ xoá các mục cũ nhất khỏi RAM ngay cả khi các Consumer Group chậm chưa kịp đọc; đó là mặc định, <code>ACKED</code> (Redis 8.2+) thì không.</span></div>
  <div class="kv"><span class="k">Apache BookKeeper (Tầng sổ cái phân đoạn)</span><span class="v">Hệ thống lưu trữ nhật ký ghi trước phân tán mà Apache Pulsar dùng để tách đĩa khỏi các broker phi trạng thái.</span></div>
  <div class="kv"><span class="k">TCO — Total Cost of Ownership (Tổng chi phí sở hữu)</span><span class="v">Tổng chi phí hằng tháng gồm cả tiền hạ tầng/cloud LẪN số giờ kỹ sư bỏ ra nâng cấp, giám sát và trực sự cố.</span></div>
  <div class="kv"><span class="k">ADR — Architecture Decision Record (Biên bản quyết định kiến trúc)</span><span class="v">Tài liệu ngắn ghi lại vì sao đội chọn công nghệ này, các con số làm căn cứ và lý do loại phương án khác.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Không có broker nào thắng mọi bài toán:</strong> Kafka và Pulsar là nhật ký sự kiện bền có phát lại; RabbitMQ và SQS là hàng đợi việc/tin nhắn xoá sau khi ACK; Redis Streams là nhật ký siêu nhanh bị chặn bởi RAM.</li>
  <li><strong>Redis 8.2.2 chạy thật đã chứng minh bẫy RAM:</strong> Với <code>MAXLEN=50</code> và 200 sự kiện, nhóm tiêu thụ tạm tắt mất ngầm 150 sự kiện mà không một dòng lỗi — luôn giám sát lag sát ngưỡng cắt.</li>
  <li><strong>Phạm vi khoá thứ tự quyết định nghẽn đầu hàng:</strong> Kafka khoá theo cả partition (các key chung partition chờ nhau), RabbitMQ/SQS Standard vượt tin chậm nhưng vỡ thứ tự, còn SQS FIFO và Pulsar <code>Key_Shared</code> khoá mịn theo từng key.</li>
  <li><strong>Pulsar đổi độ đơn giản vận hành lấy sự tách rời lưu trữ:</strong> Broker phi trạng thái + BookKeeper xoá bỏ cảnh chép dữ liệu partition cũ khi mở rộng và gộp cả chế độ queue lẫn stream, nhưng thêm hẳn tầng phân tán thứ hai phải trực.</li>
  <li><strong>TCO đảo chiều theo tải và nhu cầu phát lại:</strong> SQS (có gom lô) hoặc Redis sẵn có thắng ở quy mô nhỏ/startup vì giờ trực kỹ sư áp đảo; Kafka thắng ở tải bền vững cao với nhiều nhóm đọc và nhu cầu phát lại nhiều ngày.</li>
  <li><strong>Tránh chọn công nghệ để làm đẹp CV:</strong> Chọn công cụ gọn nhất vừa cỡ hôm nay, chuẩn hoá tối đa hai xương sống bổ trợ nhau, và dùng mẫu Outbox để mở đường chuyển sang Kafka khi thật sự cần.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Nguồn gốc cho kiến trúc KRaft Kafka 4.x, bảng cấu hình broker/topic và Tiered Storage.</span></span>
</a>
<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức RabbitMQ</span><span class="lc-sub">Chi tiết về Exchange, Quorum Queues, prefetch QoS, Dead-Letter Exchanges và RabbitMQ Streams.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis Streams</span><span class="lc-sub">Hướng dẫn chuẩn về XADD, cắt giới hạn MAXLEN/MINID, Consumer Group XREADGROUP, PEL và XAUTOCLAIM.</span></span>
</a>
<a class="link-card" href="https://pulsar.apache.org/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🌌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Pulsar</span><span class="lc-sub">Kiến trúc 2 tầng Broker vs BookKeeper, 4 chế độ Exclusive/Failover/Shared/Key_Shared và đa khách thuê.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/sqs/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu nhà phát triển Amazon SQS</span><span class="lc-sub">So sánh hàng Standard và FIFO, MessageGroupId, API gom lô 10 tin, visibility timeout và DLQ redrive.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Dùng Apache Kafka xử lý 1 nghìn tỉ tin nhắn</span><span class="lc-sub">Ca thực tế chứng minh ở quy mô nào (14 cụm, ~330 node) đầu tư vận hành Kafka thật sự xứng đáng.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.2 — Classic production incidents|||10.2 — Sự cố production kinh điển",
      slug: "kafka-10-2-su-co",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân tích bốn sự cố Kafka production kinh điển — lag phình, rebalance liên hồi, mất dữ liệu vì acks=1, partition nóng — cùng chuỗi sập dây chuyền, ba mô phỏng chạy thật, lệnh chẩn đoán 5 phút đầu và runbook phòng ngừa.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.2 · Production war room</span>
<h2>Classic Kafka production incidents: diagnosing runaway lag, rebalance storms, silent acks=1 loss, and hot partitions under fire</h2>
<p class="lead">In earlier chapters you studied keys, <code>acks</code>, rebalancing, and monitoring one mechanism at a time. Real production incidents never arrive that politely. At 02:15 AM, PagerDuty wakes you with a vague alert — notifications delayed by 40 minutes, missing penalty records in the ledger, or one broker crashing from a full disk — and the four classic Kafka failures often <strong>chain together into a cascading outage</strong>. This lesson puts you in the incident commander chair: you will dissect all four classic incidents, run three deterministic Node.js incident simulations to see the exact numbers behind each failure and panic-fix trap, and walk away with a 5-minute CLI triage runbook and hardened Spring Boot and Node.js configs.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-4-tu-canh-bao">Debugging Methodically 10.4 — From Alert to Root Cause on a Real System</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debugging Methodically 11.3 — Mini Postmortem: Timeline, 5 Whys, Actions, Blameless</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">Observability 11.3 — Reading Four Real Incidents of This Repo</a>, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-4-ra-mat-tuan-dau">Deploy VPS 15.4 — Launch and First Week: One-Page Runbook and Eight Classic Incidents</a>: you already know the general discipline of reading alerts, writing blameless postmortems, and keeping a one-page runbook. <strong>This lesson focuses strictly on Kafka-specific production incidents</strong> — how lag, rebalancing, durability settings, and key skew break a live Kafka cluster and feed into one another. Broader on-call rotations and formal incident command will be covered in depth in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> and <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a> (currently in progress).</p></div>

<h3>1. The map of four classic incidents — and how they cascade in production</h3>
<p>Think of a busy regional parcel hub during a flash sale. Four very different failures can paralyze the hub: (1) parcels pile up faster than clerks can sort them (<strong>consumer lag spike</strong>); (2) every time a clerk takes too long on one difficult box, the floor manager blows a whistle, pauses every belt, and reassigns desks from scratch (<strong>rebalance storm</strong>); (3) the receiving clerk stamps "accepted" on a parcel slip before copying it to the backup vault, and a fire at the front desk erases those receipts forever (<strong>silent data loss with <code>acks=1</code></strong>); and (4) 82% of parcels carry the exact same hub tag, flooding one conveyor belt until its storage room bursts and blocks neighboring lanes (<strong>hot partition</strong>).</p>
<p>On production systems, these four failures rarely happen in isolation. As the <a href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">Google SRE Book chapter on Addressing Cascading Failures</a> explains, an overloaded component combined with aggressive retries or poor isolation turns a localized slowdown into a full-system collapse. In Kafka, the domino chain usually runs in this exact order:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trigger: Hot partition or slow downstream</div><div class="lz-nsub">A skewed key concentrates traffic onto 1 partition (or a slow DB/SMTP slows consumer processing from 50 ms to 1,200 ms).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Incident #1: Runaway consumer lag</div><div class="lz-nsub">Log-end-offset outpaces committed offset; each <code>poll()</code> now returns a full batch of <code>max.poll.records</code> (default 500) instead of a trickle.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Incident #2: Rebalance storm</div><div class="lz-nsub">Processing 500 slow records exceeds <code>max.poll.interval.ms</code> (default 300,000 ms). The consumer is evicted, <code>CommitFailedException</code> fires, offsets do not advance, and the next consumer pulls the exact same batch and dies too.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Incident #3 &amp; #4 compound: Panic fixes &amp; disk crash</div><div class="lz-nsub">Meanwhile, uncollected segments on the hot partition's broker fill disk to 100% (causing collateral URP on healthy partitions), or an exhausted engineer flips <code>acks=1</code> / <code>unclean.leader.election.enable=true</code> and quietly loses committed records.</div></div></div>
</div>

<p>Keep this quick-reference war-room matrix handy. Notice the column <strong>Wrong panic fix</strong> — half of severe Kafka outages are made worse during the first 15 minutes of firefighting:</p>

<table>
  <thead>
    <tr>
      <th>Classic incident</th>
      <th>First symptom in alerts</th>
      <th>Wrong panic fix</th>
      <th>Real root cause</th>
      <th>Immediate first aid &amp; root fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>#1 Runaway Consumer Lag</strong></td>
      <td>High lag or rising time-lag; notifications/orders delayed</td>
      <td>Blindly scaling pods past partition count (extra pods sit idle)</td>
      <td>Burst traffic exceeding consumer capacity, slow downstream DB/API, or 1 poison pill blocking 1 partition</td>
      <td>Raise topic <code>retention.ms</code> temporarily to avoid truncation; isolate poison pill to DLT; fix slow downstream / scale up to partition count</td>
    </tr>
    <tr>
      <td><strong>#2 Rebalance Storm</strong></td>
      <td>Throughput drops to near zero; <code>CommitFailedException</code> spikes; group stuck in <code>PreparingRebalance</code></td>
      <td>Raising <code>max.poll.interval.ms</code> to 30 minutes without fixing batch size</td>
      <td><code>max.poll.records * latency &gt; max.poll.interval.ms</code>, Full GC / event-loop stall, or aggressive liveness probe restarts</td>
      <td>Lower <code>max.poll.records</code>; switch to <code>CooperativeStickyAssignor</code> or KIP-848 (<code>group.protocol=consumer</code>); enable static membership (<code>group.instance.id</code>)</td>
    </tr>
    <tr>
      <td><strong>#3 Silent Data Loss (<code>acks=1</code>)</strong></td>
      <td>No producer errors at all; audit reconciliation finds missing records days later</td>
      <td>Enabling <code>unclean.leader.election.enable=true</code> to bring offline partitions back fast</td>
      <td>Producer ACKed before followers copied the record; leader crashed; follower elected at HW and old leader truncated</td>
      <td>Enforce <code>acks=all</code> + <code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>unclean.leader.election.enable=false</code> + transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>)</td>
    </tr>
    <tr>
      <td><strong>#4 Hot Partition</strong></td>
      <td>1 consumer at 100% CPU while peers are idle; 1 broker disk growing 5x faster</td>
      <td>Adding more consumer instances without changing producer key</td>
      <td>Low-cardinality key (e.g., <code>campusId</code>, <code>"GUEST"</code>, flash-sale shop) hashing most volume to 1 partition</td>
      <td>Use finer composite key, key salting (when strict global key order is not required), or isolate whale tenant into a dedicated bulkhead topic</td>
    </tr>
  </tbody>
</table>

<h3>2. Incidents #1 &amp; #2: Runaway consumer lag escalating into a rebalance storm</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a> you learned how <code>max.poll.interval.ms</code> (default <code>300000</code> ms in Kafka 4.x) and <code>session.timeout.ms</code> (default <code>45000</code> ms) govern consumer membership, and in <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a> you saw how to monitor lag. Now look at how those two pieces collide during a live incident.</p>
<p><strong>Why normal tests hide this bomb:</strong> On an average Tuesday, your LabFlow notification consumer pulls 20 records per <code>poll()</code> and calls PostgreSQL/SMTP in 50 ms each — 1 second per batch, nowhere near the 300-second ceiling. Then semester lab registration opens: traffic jumps 5x, the database slows down to 1,200 ms per query, and backlog builds up so every <code>poll()</code> suddenly returns the full default <code>max.poll.records=500</code>. Multiply them: <code>500 * 1.2s = 600s &gt; 300s</code>. The consumer misses its poll deadline, gets evicted from the group, fails to commit with <code>CommitFailedException</code>, and triggers a stop-the-world rebalance. Every single record it just spent 5 minutes processing is redelivered to another consumer, which also pulls 500 records and dies 5 minutes later. The group burns 100% CPU doing duplicate work while committed offset barely moves.</p>
<p><strong>Real-world production lesson (Cloudflare, 24/01/2023):</strong> In their official engineering post <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">"Intelligent, automatic restarts for unhealthy Kafka consumers"</a>, Cloudflare documented the flip side of stuck consumers running on Kubernetes: traditional liveness probes only checked whether the process stayed connected to the broker, so a consumer stuck inside an infinite error loop or deadlocked handler still reported "healthy" while lag grew silently. Cloudflare replaced that check with an offset/lag progress check (verifying whether committed offsets actually advance when lag exists) so Kubernetes automatically restarts truly wedged consumers — while avoiding blind restarts of healthy-but-busy ones.</p>

<p><strong>Demo 1 — Live simulation (hypothetical LabFlow incident scenario):</strong> Run <code>chay/kafka-10-2-su-co/01-mo-phong-lag-phinh-va-bao-rebalance.mjs</code> to compare three responses under the exact same registration burst and 1,200 ms downstream slowdown: (A) dangerous defaults causing lag to ignite a rebalance storm, (B) panic scaling to 9 consumers on a 6-partition topic while forgetting a Dead-Letter Topic (DLT) when a poison pill lands at offset 25 of <code>P0</code>, and (C) production-grade hardening.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-2-su-co/01-mo-phong-lag-phinh-va-bao-rebalance.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/kafka-10-2-su-co/01-mo-phong-lag-phinh-va-bao-rebalance.mjs</span>
const PARTITIONS = 6;
const MAX_POLL_INTERVAL_MS = 300_000; <span class="tok-comment">// Kafka 4.x default: 300000 ms (5 min)</span>
const BASE_DOWNSTREAM_MS = Number(process.env.DOWNSTREAM_MS ?? 1200);
const CUSTOM_MAX_POLL = Number(process.env.MAX_POLL_RECORDS ?? 500);
const CUSTOM_CONSUMERS = Number(process.env.CONSUMERS ?? 3);

<span class="tok-comment">// When backlog fills a batch, batchDurationMs = batchSize * msPerRec.</span>
<span class="tok-comment">// Exceeding MAX_POLL_INTERVAL_MS evicts the consumer -&gt; CommitFailedException -&gt; rebalance storm.</span>
if (batchDurationMs &gt; MAX_POLL_INTERVAL_MS) {
  kickedConsumers.add(c);
  batchRebalanceTriggered = true;
  commitFailed++;
  wastedDuplicates += batchSize;
}</code></pre>

<p>Actual output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic simulation; your machine produces the same counts):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mô phỏng Sự cố #1 (Lag phình) leo thang thành Sự cố #2 (Bão Rebalance) ===
Đề bài: 6 partition, 10 nhịp (60s/nhịp), độ trễ downstream lúc nghẽn=1200ms, max.poll.interval.ms=300000ms

[Kịch bản A — Mặc định nguy hiểm (Lag phình -&gt; nổ Bão Rebalance)]
  cau_hinh    : consumers=3 (hoat_dong=3, ngoi_choi=0), max.poll.records=500, giao_thuc=Eager, DLT=TAT
  tong_ket    : sinh=3180 | da_commit=3180 | lag_dinh=2430 | lag_cuoi=0
  su_co       : bao_rebalance=4 | CommitFailed=12 | nhip_dong_bang=4 | xu_ly_trung_vo_ich=5550 | DLT=0
  lag_tung_P  : P0:0 P1:0 P2:0 P3:0 P4:0 P5:0

[Kịch bản B — Chữa vội sai cách (scale 9 consumer &gt; 6P + quên DLT gặp poison pill)]
  cau_hinh    : consumers=9 (hoat_dong=6, ngoi_choi=3), max.poll.records=50, giao_thuc=Cooperative, DLT=TAT
  tong_ket    : sinh=3180 | da_commit=2675 | lag_dinh=1395 | lag_cuoi=505
  su_co       : bao_rebalance=0 | CommitFailed=0 | nhip_dong_bang=0 | xu_ly_trung_vo_ich=90 | DLT=0
  lag_tung_P  : P0:505 P1:0 P2:0 P3:0 P4:0 P5:0

[Kịch bản C — Chữa chuẩn production (6 consumer = 6P + max.poll.records=50 + Cooperative + DLT)]
  cau_hinh    : consumers=6 (hoat_dong=6, ngoi_choi=0), max.poll.records=50, giao_thuc=Cooperative, DLT=BAT
  tong_ket    : sinh=3180 | da_commit=3180 | lag_dinh=1200 | lag_cuoi=0
  su_co       : bao_rebalance=0 | CommitFailed=0 | nhip_dong_bang=0 | xu_ly_trung_vo_ich=0 | DLT=1
  lag_tung_P  : P0:0 P1:0 P2:0 P3:0 P4:0 P5:0</div>

<p>Read those three blocks carefully:</p>
<ul>
  <li><strong>Scenario A (Cascade):</strong> Lag hits <code>2,430</code>, <strong>4 rebalance storms</strong> freeze all 6 partitions for 4 full minutes, <code>CommitFailedException</code> fires <strong>12 times</strong>, and the group wastes <strong>5,550 duplicate executions</strong> — hammering the already-slow database even harder (classic cascading failure).</li>
  <li><strong>Scenario B (Panic fix):</strong> Adding 9 consumers on a 6-partition topic wastes <strong>3 idle pods</strong> (<code>ngoi_choi=3</code>). Worse, because nobody configured a Dead-Letter Topic (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>), one corrupt JSON poison pill at offset 25 freezes <code>P0</code> permanently at <code>lag_cuoi=505</code> while <code>P1..P5</code> are completely clean at <code>0</code>!</li>
  <li><strong>Scenario C (Hardened):</strong> Scaling consumers to match partitions (<code>6 = 6P</code>), capping <code>max.poll.records=50</code> (worst-case batch = <code>60s &lt; 300s</code>), using Cooperative rebalance, and routing the poison pill to DLT (<code>DLT=1</code>) drops rebalance storms, <code>CommitFailedException</code>, and wasted duplicates to <strong>0</strong>, and drains lag cleanly back to <code>0</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Just set max.poll.interval.ms to 30 minutes and add 20 pods!"</strong> Raising <code>max.poll.interval.ms</code> to 30 minutes does not speed up your consumer — it merely forces Kafka to wait 30 minutes before noticing a genuinely deadlocked consumer, stretching recovery time by 6x. Likewise, adding consumer instances beyond the topic's partition count adds zero parallelism (extra pods sit completely idle) and can even trigger extra rebalances during deployment. Fix the formula from the left side: shrink <code>max.poll.records</code>, enforce strict downstream HTTP/DB timeouts, route unrecoverable errors to a DLT, and match consumer concurrency to partition count.</p></div>

<h3>3. Incident #3: Silent data loss with acks=1 — and the 03:00 AM Unclean Leader Election trap</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Lesson 2.3</a> you measured latency differences between <code>acks=0</code>, <code>acks=1</code>, and <code>acks=all</code>, and noted that the Java producer in Kafka 3.0+ (KIP-679) and Kafka 4.x defaults to <code>acks=all</code> + <code>enable.idempotence=true</code>. So why does <code>acks=1</code> data loss STILL show up in production incidents today? Three reasons: (1) legacy services upgraded from Kafka 2.x with hardcoded <code>acks=1</code> in YAML/code; (2) engineers manually switching to <code>acks=1</code> during a performance tuning sprint to shave a few milliseconds off p99 producer latency; and (3) Node.js KafkaJS codebases where someone explicitly overrides <code>acks: 1</code> on <code>producer.send()</code> without realizing the leader can ACK without waiting for <code>min.insync.replicas=2</code>!</p>
<p>What makes Incident #3 far more dangerous than a loud outage is <strong>silence</strong>. No exception is logged. No alert fires. The producer receives a clean <code>ACK</code> and marks the invoice or penalty as "published". Days later, accounting reconciles PostgreSQL against the downstream billing ledger and discovers money missing. Here is the exact five-step anatomy of how those bytes vanish:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Producer writes with acks=1</span><span class="lz-d">Leader broker <code>B1</code> appends offsets 33..39 to its local log (LEO = 40) and immediately returns <code>ACK</code> to the producer.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Followers are slightly behind</span><span class="lz-d">Follower <code>B2</code> is still fetching asynchronously; its log only reaches offset 32 (LEO = 33), so the partition's High Watermark (HW) stays at 33.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Leader B1 crashes hard</span><span class="lz-d">A sudden disk failure, kernel panic, or OOM kill takes <code>B1</code> down before <code>B2</code> fetches offsets 33..39.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">B2 becomes new leader (Epoch 2)</span><span class="lz-d">The KRaft controller promotes in-sync replica <code>B2</code> as Leader starting at offset 33. New records are appended at offset 33+ under Leader Epoch 2.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Old B1 returns and truncates</span><span class="lz-d">When <code>B1</code> restarts as a follower, Kafka compares leader epochs and truncates <code>B1</code>'s un-replicated tail (offsets 33..39). Those 7 ACKed records disappear forever.</span></div>
</div>

<p><strong>And its 03:00 AM twin — <code>unclean.leader.election.enable=true</code>:</strong> Suppose you did everything right (<code>acks=all</code>, <code>RF=3</code>, <code>min.insync.replicas=2</code>, default <code>unclean.leader.election.enable=false</code>), and a rare rack failure kills BOTH in-sync replicas <code>B1</code> and <code>B2</code> at once. Kafka deliberately marks the partition <strong>OFFLINE</strong> rather than promoting out-of-sync broker <code>B3</code> (which is missing the last 12 committed records). Newer clusters soften this case with <a href="https://kafka.apache.org/44/operations/eligible-leader-replicas/" target="_blank" rel="noopener">Eligible Leader Replicas</a> (ELR, on by default for new clusters since 4.1): Kafka remembers replicas that left the ISR but still hold every committed record, and elects them first. <code>B3</code> does not qualify, because it is genuinely behind. Under pressure at 03:00 AM, someone flips <code>unclean.leader.election.enable=true</code> to "get traffic flowing". Not only are those 12 already-committed records permanently wiped out, new writes immediately reuse those same offset numbers — causing existing consumers whose committed offset is already ahead to silently skip new records or see a corrupted history!</p>

<p><strong>Demo 2 — Live simulation (hypothetical LabFlow penalty-ledger incident):</strong> Run <code>chay/kafka-10-2-su-co/02-mo-phong-mat-du-lieu-acks-1-va-unclean.mjs</code> to audit 40 penalty charges (50,000 VND each) across all three cases (3A: <code>acks=1</code> crash, 3B: <code>acks=all</code> + <code>min.insync.replicas=2</code> loud refusal, 3C: <code>unclean.leader.election.enable=true</code> offset overwrite):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-2-su-co/02-mo-phong-mat-du-lieu-acks-1-va-unclean.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/kafka-10-2-su-co/02-mo-phong-mat-du-lieu-acks-1-va-unclean.mjs</span>
const TOTAL_RECORDS = 40;
const FEE_VND = 50_000;
const FOLLOWER_LAG = Number(process.env.FOLLOWER_LAG ?? 7);
const UNCLEAN_OUT_OF_SYNC_LAG = Number(process.env.UNCLEAN_LAG ?? 12);

<span class="tok-comment">// Under acks=1, producer receives ACK as soon as Leader B1 appends.</span>
<span class="tok-comment">// When B1 dies before B2 fetches FOLLOWER_LAG tail records, B1 truncates them on recovery.</span>
const b1TruncatedCount = b1Log.length - b2Log.length;
const survivingIds = new Set(b2Log.map((r) =&gt; r.id));
const silentlyLost = producerAcked.filter((r) =&gt; !survivingIds.has(r.id));</code></pre>

<p>Actual output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mô phỏng Sự cố #3: Mất dữ liệu vì acks=1 và bẫy Unclean Leader Election ===
Đề bài: 40 phiếu phạt LabFlow (50,000 VND/phiếu), follower trễ=7, B3 ngoài ISR trễ=12

[Kịch bản 3A — Producer đặt acks=1 (dù cụm có RF=3, min.insync.replicas=2)]
  truoc_sap   : B1(Leader) LEO=40 | B2(Follower) LEO=33 | HW=33
  doi_soat    : Producer da nhan ACK=40 | Con song tren B2(Leader moi)=33 | Loi bao ve app=0
  hau_qua     : B1 hoi sinh cat duoi=7 ban ghi | MAT AM THAM=7 ban ghi (350,000 VND)
  ma_bi_mat   : PEN-034, PEN-035, PEN-036, PEN-037 ... (PEN-040)

[Kịch bản 3B — Chuẩn production: acks=all + RF=3 + min.insync.replicas=2 + unclean=false]
  pha_1_sapB1 : Producer da nhan ACK=30 | Con song tren B2=30 | MAT AM THAM=0 ban ghi (0 VND)
  pha_2_isr1  : Gui tiep 10 ban ghi khi ISR=1 &lt; min.insync.replicas=2 =&gt; Broker tu choi=10 (NotEnoughReplicasException)
  ket_luan    : Tu choi cong khai de app giu lai Outbox/retry — KHONG mat du lieu am tham

[Kịch bản 3C — Bẫy 03:00 sáng: bật unclean.leader.election.enable=true khi 2/3 ISR chết]
  truoc_bat   : ISR cu(B1,B2) da commit=40 | B3(ngoai ISR) chi co=28 | partition OFFLINE (an toan du lieu)
  sau_khi_bat : B3 len Leader =&gt; MAT VINH VIEN=12 ban ghi da commit (600,000 VND)
  lech_offset : 5 ban ghi moi ghi de len dung dai offset 28..32 =&gt; consumer cu dang o offset 40 se BO QUA hoac lech lich su!</div>

<p>Notice the golden contrast between 3A and 3B: in 3B, when two brokers fail, Kafka fails <strong>loudly</strong> (<code>NotEnoughReplicasException</code>). A loud failure is a gift — your application keeps the unsent event safely inside its PostgreSQL Outbox table (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) and retries once a second replica recovers. In 3A, <code>acks=1</code> returns <code>0</code> errors while quietly erasing <code>350,000 VND</code> of penalty records (<code>PEN-034..PEN-040</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Our topic has RF=3 and min.insync.replicas=2, so we are safe even if a team sets acks=1!"</strong> False! With <code>acks=1</code>, the leader can acknowledge a write without waiting for <code>min.insync.replicas</code>. With ELR enabled, the High Watermark still stops advancing while the ISR is too small. Equally dangerous: flipping <code>unclean.leader.election.enable=true</code> at 03:00 AM without written business sign-off trades permanent financial data loss and consumer offset divergence for temporary uptime. Only consider unclean election for disposable telemetry (metrics/clickstreams), NEVER for payments, orders, or audit logs.</p></div>

<h3>4. Incident #4: Hot partition — when one skewed key fills a broker's disk and drags healthy partitions down</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a> you saw how a skewed key like <code>"GUEST"</code> or <code>"SHOP-FLASH"</code> creates consumer lag on one partition. In real production operations, the blast radius of a hot partition reaches much further than one slow consumer: because Kafka couples compute and storage on each broker (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Lesson 10.1</a>), a single hot partition writes gigabytes of log segments onto <strong>one specific broker's disk</strong>. While the cluster-wide average disk usage looks calm at 38%, that one broker races to 100%, crashes with <code>IOException</code> / <code>no space left on device</code>, and instantly turns <strong>every unrelated, healthy partition hosted on that same broker</strong> into an Under-Replicated Partition (URP)!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Producer key</span><span class="lz-v">A coarse key such as <code>campusId="UNIV-A8"</code> (82% of students) hashes deterministically to a single partition (e.g., <code>P4</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Consumer group</span><span class="lz-v">Because 1 partition = at most 1 consumer in a group, Consumer #4 pins at 100% CPU and builds massive lag while 5 sibling consumers sit mostly idle. Adding pods #7..#12 changes nothing.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Broker disk</span><span class="lz-v">Broker <code>B1</code> (hosting <code>P4</code>) absorbs 5x more bytes/sec than <code>B0</code> and <code>B2</code>. Retention hasn't expired yet, so <code>B1</code> hits 100% disk and shuts down.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Collateral URP</span><span class="lz-v">Unrelated healthy partitions sharing <code>B1</code> (such as <code>P1</code>) lose a replica and drop into <code>URP &gt; 0</code> — dragging other teams into an incident caused by one bad key.</span></div>
</div>

<p><strong>Demo 3 — Live simulation (hypothetical LabFlow IoT &amp; booking cluster):</strong> Run <code>chay/kafka-10-2-su-co/03-mo-phong-partition-nong-va-hieu-ung-domino.mjs</code>. Notice that total incoming volume is <code>300</code> events/tick — well BELOW total cluster consumer capacity (<code>6 * 70 = 420</code> events/tick). Yet watch what happens when 82% of events share <code>campus:UNIV-A8</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-2-su-co/03-mo-phong-partition-nong-va-hieu-ung-domino.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/kafka-10-2-su-co/03-mo-phong-partition-nong-va-hieu-ung-domino.mjs</span>
const PARTITIONS = 6;
const BROKERS = 3; <span class="tok-comment">// B0: P0,P3 | B1: P1,P4 | B2: P2,P5</span>
const BROKER_DISK_LIMIT_MB = 900;
const HOT_SHARE_PCT = Number(process.env.HOT_SHARE_PCT ?? 82);
const SALT_BUCKETS = Number(process.env.SALT_BUCKETS ?? 6);

<span class="tok-comment">// Fix mode: composite key + salting spreads the hot campus across SALT_BUCKETS</span>
const p = mode === 'skew'
  ? hotPartFixed
  : hashKey(&#96;campus:UNIV-A8#slot-&#36;{i % SALT_BUCKETS}&#96;);</code></pre>

<p>Actual output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mô phỏng Sự cố #4: Partition nóng -&gt; Cạn đĩa Broker &amp; Hiệu ứng Domino ===
Đề bài: 10 nhịp × 300 sự kiện/nhịp (tổng tải &lt; năng lực cụm 420/nhịp), trần đĩa=900MB/broker

[Kịch bản A — Key lệch campusId="UNIV-A8" (6 consumer)]
  cau_hinh    : consumers=6 (hoat_dong=6, ngoi_choi=0), mode=skew, hot_share=82%
  phan_bo     : P0=110 P1=40 P2=70 P3=110 P4=2560 P5=110 | do_lech(max/avg)=5.12x
  dia_broker  : B0:99MB B1:936MB(SAP!) B2:81MB (tran=900MB, dinh=936.0MB)
  domino      : broker_sap=B1 tai nhip 8 | partition_lanh_bi_URP=1 | lag_dinh_1P=1860
  lag_cuoi    : P0:0 P1:0 P2:0 P3:0 P4:1860 P5:0

[Kịch bản B — Bẫy chữa vội: tăng nóng consumer lên 12 (&gt; 6 partition) mà không đổi key]
  cau_hinh    : consumers=12 (hoat_dong=6, ngoi_choi=6), mode=skew, hot_share=82%
  phan_bo     : P0=110 P1=40 P2=70 P3=110 P4=2560 P5=110 | do_lech(max/avg)=5.12x
  dia_broker  : B0:99MB B1:936MB(SAP!) B2:81MB (tran=900MB, dinh=936.0MB)
  domino      : broker_sap=B1 tai nhip 8 | partition_lanh_bi_URP=1 | lag_dinh_1P=1860
  lag_cuoi    : P0:0 P1:0 P2:0 P3:0 P4:1860 P5:0

[Kịch bản C — Sửa gốc: tách key hạt mịn + Salting (6 xô) trên 6 consumer]
  cau_hinh    : consumers=6 (hoat_dong=6, ngoi_choi=0), mode=salted, hot_share=82%
  phan_bo     : P0=520 P1=450 P2=480 P3=520 P4=510 P5=520 | do_lech(max/avg)=1.04x
  dia_broker  : B0:468MB B1:432MB B2:450MB (tran=900MB, dinh=468.0MB)
  domino      : broker_sap=KHONG | partition_lanh_bi_URP=0 | lag_dinh_1P=0
  lag_cuoi    : P0:0 P1:0 P2:0 P3:0 P4:0 P5:0</div>

<p>Look at how starkly those numbers separate symptom-fighting from root-cause fixing:</p>
<ul>
  <li>In Scenario A, even though total cluster capacity (<code>420/tick</code>) comfortably exceeds total traffic (<code>300/tick</code>), <code>P4</code> takes <strong>2,560</strong> events (<code>5.12x</code> the average), crashing Broker <code>B1</code> at tick 8 (<code>936 MB &gt; 900 MB</code>), dragging healthy <code>P1</code> into URP, and leaving <code>P4</code> buried under <code>1,860</code> lag while <code>B0</code> (<code>99 MB</code>) and <code>B2</code> (<code>81 MB</code>) are barely touched.</li>
  <li>In Scenario B, panicking and doubling consumer pods from <code>6</code> to <code>12</code> leaves <strong>6 pods idle</strong> and produces the <strong>exact same crash and <code>1,860</code> lag</strong> — down to the last digit.</li>
  <li>In Scenario C, spreading the hot campus across finer keys (<code>campusId:deviceId</code> or 6 salt buckets when strict per-campus ordering is unnecessary) drops skew from <code>5.12x</code> to <code>1.04x</code>, balances broker disks evenly at <code>432–468 MB</code>, prevents the broker crash completely (<code>broker_sap=KHONG</code>, <code>URP=0</code>), and drains lag to <code>0</code>. Note: our simulation uses a local FNV hash solely to demonstrate skew and balancing — remember from <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a> that real Java/KafkaJS 2.x clients use <code>murmur2</code>, so never assume a specific key lands on a specific partition number from a simulation.</li>
</ul>
<p><strong>Real-world isolation principle (Cloudflare, 19/07/2022):</strong> In their official blog <a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">"Using Apache Kafka to process 1 trillion inter-service messages"</a>, Cloudflare notes that since 2014 they run <strong>14 separate Kafka clusters (~330 nodes)</strong> across data centers rather than one giant shared cluster — isolating blast radius so one runaway topic or hot workload cannot fill the disks of unrelated critical pipelines.</p>

<h3>5. Five-minute war-room triage, real Kafka 4.x CLI commands, and hardened client configs</h3>
<p>When an alert wakes you up at 02:15 AM, do NOT start restarting brokers or changing random configs. Follow this five-step triage sequence to pinpoint which of the four incidents you are facing within five minutes:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Min 1</span><span class="lz-t">Check cluster &amp; broker disks</span><span class="lz-d">Run URP, KRaft quorum, and log-dirs size checks first. A full disk or dead broker causes fake lag symptoms everywhere.</span></div>
  <div class="lz-step"><span class="lz-k">Min 2</span><span class="lz-t">Check per-partition lag &amp; skew</span><span class="lz-d">Inspect <code>LAG</code> and <code>CURRENT-OFFSET</code> on every partition (never only the sum). Is 1 partition stuck while 5 are at 0? (Poison pill or Hot partition.)</span></div>
  <div class="lz-step"><span class="lz-k">Min 3</span><span class="lz-t">Check group state &amp; rebalances</span><span class="lz-d">Check whether the consumer group stays <code>Stable</code> or loops in <code>PreparingRebalance</code> / <code>CompletingRebalance</code>; correlate with <code>CommitFailedException</code> logs.</span></div>
  <div class="lz-step"><span class="lz-k">Min 4</span><span class="lz-t">Verify durability guardrails</span><span class="lz-d">Inspect topic <code>min.insync.replicas</code>, <code>unclean.leader.election.enable</code>, and producer <code>acks</code> before touching any broker restart or leader failover.</span></div>
  <div class="lz-step"><span class="lz-k">Min 5</span><span class="lz-t">Stop bleeding, then fix root cause</span><span class="lz-d">Temporarily extend <code>retention.ms</code> if lag risks truncation; shed/DLT poison pills; fix config or key skew cleanly via GitOps — never improvise unclean election.</span></div>
</div>

<p><strong>Real Apache Kafka 4.x CLI triage commands</strong> <em>(not executed inside this lesson — requires a local Kafka broker set up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>; equivalent mechanics were executed in Demos 1–3 above)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Check for Under-Replicated or Unavailable Partitions (Broker crash / Disk full / Network)</span>
kafka-topics.sh --bootstrap-server localhost:9092 --describe --under-replicated-partitions
kafka-topics.sh --bootstrap-server localhost:9092 --describe --unavailable-partitions

<span class="tok-comment"># 2. Check KRaft controller quorum health (Kafka 4.x has no ZooKeeper)</span>
kafka-metadata-quorum.sh --bootstrap-server localhost:9092 describe --status

<span class="tok-comment"># 3. Spot Hot Partitions by inspecting byte size per partition per broker</span>
kafka-log-dirs.sh --bootstrap-server localhost:9092 --describe --topic-list labflow.telemetry

<span class="tok-comment"># 4. Inspect per-partition CURRENT-OFFSET, LOG-END-OFFSET, LAG, and CONSUMER-ID</span>
<span class="tok-comment"># Run twice 15 seconds apart: if CURRENT-OFFSET never moves while LAG &gt; 0, that partition is wedged!</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group labflow-notify-cg

<span class="tok-comment"># 5. Detect Rebalance Storms (check STATE: Stable vs PreparingRebalance and MEMBER count)</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group labflow-notify-cg --state

<span class="tok-comment"># 6. Verify durability settings + emergency retention extension (first aid against truncation)</span>
kafka-configs.sh --bootstrap-server localhost:9092 --entity-type topics --entity-name labflow.penalties --describe
kafka-configs.sh --bootstrap-server localhost:9092 --entity-type topics --entity-name labflow.notifications --alter --add-config retention.ms=1209600000</code></pre>

<p>When you run <code>kafka-consumer-groups.sh --describe</code> on your own broker, read the table columns from left to right: <code>GROUP</code>, <code>TOPIC</code>, <code>PARTITION</code>, <code>CURRENT-OFFSET</code>, <code>LOG-END-OFFSET</code>, <code>LAG</code>, <code>CONSUMER-ID</code>, <code>HOST</code>, and <code>CLIENT-ID</code>. Running it twice 15 seconds apart tells you immediately whether a partition is draining slowly (capacity issue) or completely frozen (poison pill or deadlock — just like Cloudflare's offset-progress detector).</p>

<p><strong>Hardened Spring Boot (Java) production configuration</strong> combining all four defenses (<code>acks=all</code>, bounded <code>max.poll.records</code>, Cooperative/KIP-848 rebalance, manual ack, and non-blocking DLT — <em>not executed in this lesson; requires a Kafka broker and Spring Kafka runtime</em>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># application.yml — Spring Boot + Spring for Apache Kafka (hardened for Kafka 4.x)</span>
spring:
  kafka:
    bootstrap-servers: kafka-1:9092,kafka-2:9092,kafka-3:9092
    producer:
      acks: all                           <span class="tok-comment"># Never override to 1 for financial/order topics</span>
      retries: 2147483647                 <span class="tok-comment"># Bound retries by delivery.timeout.ms, not count</span>
      properties:
        enable.idempotence: true          <span class="tok-comment"># Default in Kafka 4.x; prevents retry duplicates</span>
        delivery.timeout.ms: 120000       <span class="tok-comment"># Must be &gt;= linger.ms + request.timeout.ms</span>
        linger.ms: 5                      <span class="tok-comment"># Default 5 from Kafka 4.0</span>
    consumer:
      group-id: labflow-notify-cg
      enable-auto-commit: false           <span class="tok-comment"># Manual commit AFTER processing / DLT handoff</span>
      auto-offset-reset: earliest
      max-poll-records: 50                <span class="tok-comment"># Keep 50 * worst_case_ms &lt;&lt; max.poll.interval.ms</span>
      properties:
        max.poll.interval.ms: 300000      <span class="tok-comment"># 5 min processing ceiling</span>
        session.timeout.ms: 45000         <span class="tok-comment"># Heartbeat liveness window (classic group protocol only)</span>
        isolation.level: read_committed   <span class="tok-comment"># Required if upstream uses Kafka transactions</span>
        partition.assignment.strategy: org.apache.kafka.clients.consumer.CooperativeStickyAssignor
        <span class="tok-comment"># On Kafka 4.0+, alternatively set group.protocol: consumer (KIP-848) and remove BOTH</span>
        <span class="tok-comment"># partition.assignment.strategy and session.timeout.ms on the client</span>
        <span class="tok-comment"># (tune session timeout on the broker via group.consumer.session.timeout.ms if needed)</span>
    listener:
      ack-mode: MANUAL_IMMEDIATE
      concurrency: 6                      <span class="tok-comment"># Match partition count; never exceed total partitions</span></code></pre>

<p><strong>Hardened Node.js (TypeScript / KafkaJS) producer &amp; consumer sketch</strong> — remember from <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a> to use <a href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener"><code>@confluentinc/kafka-javascript</code></a> (wraps <code>librdkafka</code> with a KafkaJS-compatible API) <em>(not executed in this lesson; requires a Kafka broker and client package)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// labflow-hardened-worker.ts — Node.js / KafkaJS incident-hardened skeleton</span>
import { Kafka, Partitioners } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-notify-worker',
  brokers: ['kafka-1:9092', 'kafka-2:9092', 'kafka-3:9092'],
});

<span class="tok-comment">// 1. Durable producer: acks=-1 (all) + idempotent + composite key to avoid hot partitions</span>
const producer = kafka.producer({
  createPartitioner: Partitioners.DefaultPartitioner,
  idempotent: true,        <span class="tok-comment">// Experimental in KafkaJS — check kafka.js.org</span>
  maxInFlightRequests: 1,  <span class="tok-comment">// KafkaJS idempotent mode requires 1 (the &lt;= 5 limit is for Java KafkaProducer)</span>
});

export async function publishTelemetry(campusId: string, deviceId: string, payload: object) {
  <span class="tok-comment">// Finer composite key instead of coarse campusId prevents 1 hot partition crashing 1 broker</span>
  const key = &#96;&#36;{campusId}:&#36;{deviceId}&#96;;
  await producer.send({
    topic: 'labflow.telemetry',
    acks: -1, <span class="tok-comment">// Enforce acks=all so broker min.insync.replicas=2 is honored</span>
    messages: [{ key, value: JSON.stringify(payload) }],
  });
}

<span class="tok-comment">// 2. Rebalance-safe consumer: call heartbeat() inside eachBatch, cap downstream timeout, route poison pills to DLT</span>
const consumer = kafka.consumer({
  groupId: 'labflow-notify-cg',
  sessionTimeout: 45_000,
  heartbeatInterval: 3_000,
  rebalanceTimeout: 60_000,
});

export async function startConsumer() {
  await producer.connect(); <span class="tok-comment">// Connect producer upfront before sending DLT/telemetry events</span>
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.notifications', fromBeginning: false });
  await consumer.run({
    autoCommit: false,
    eachBatchAutoResolve: false,
    eachBatch: async ({ batch, resolveOffset, heartbeat, isRunning, isStale }) =&gt; {
      let lastResolvedOffset: string | null = null;
      for (const message of batch.messages) {
        if (!isRunning() || isStale()) break;
        try {
          <span class="tok-comment">// Enforce strict downstream timeout (e.g., AbortSignal.timeout(3000))</span>
          await processWithTimeout(message.value?.toString() ?? '', 3_000);
        } catch (err) {
          <span class="tok-comment">// Route unrecoverable poison pill to DLT instead of freezing this partition forever</span>
          await producer.send({
            topic: 'labflow.notifications.dlt',
            acks: -1,
            messages: [{ key: message.key, value: message.value, headers: { error: String(err) } }],
          });
        }
        resolveOffset(message.offset);
        lastResolvedOffset = message.offset;
        await heartbeat(); <span class="tok-comment">// KafkaJS has no background heartbeat thread — call explicitly!</span>
      }
      <span class="tok-comment">// With autoCommit: false, bare commitOffsetsIfNecessary() commits nothing; commit next offset</span>
      <span class="tok-comment">// explicitly here (also commits progress made before an early break on !isRunning() || isStale())</span>
      if (lastResolvedOffset !== null) {
        await consumer.commitOffsets([{
          topic: batch.topic,
          partition: batch.partition,
          offset: (BigInt(lastResolvedOffset) + 1n).toString(),
        }]);
      }
    },
  });
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Watching only total consumer lag (<code>sum</code>) and TCP-only liveness probes.</strong> If <code>P0</code> is stuck on a poison pill with 500 messages of lag while <code>P1..P5</code> are at <code>0</code>, the group average is only 83 — easily hiding below a lazy static alert threshold. Worse, if your Kubernetes liveness probe only pings <code>/health</code> or checks broker TCP connectivity, a deadlocked consumer reports "200 OK" for hours (the exact failure mode Cloudflare fixed in January 2023). Always alert on <strong>per-partition lag</strong> AND <strong>offset stall duration</strong> (<code>delta(committed_offset) == 0</code> while <code>lag &gt; 0</code>) as taught in <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a>.</p></div>

<h3>6. "What if…", lessons from Cloudflare, and the attacker's angle</h3>
<p>Test your incident instincts against four tough "what if" war-room questions:</p>
<ul>
  <li><strong>What if lag keeps growing and approaches topic <code>retention.ms</code> (default 7 days = <code>604800000</code> ms)?</strong> Kafka deletes old segments by age regardless of whether your consumer group has read them! Once deleted, those offsets are gone forever and the consumer jumps ahead (silent data loss). <em>First aid:</em> immediately raise <code>retention.ms</code> via <code>kafka-configs.sh</code> (as long as broker disk has headroom) to buy time while fixing the consumer.</li>
  <li><strong>What if a consumer finishes writing to PostgreSQL, then gets evicted by a rebalance right before committing offset?</strong> The next consumer re-reads that exact record and runs the write a second time. That is why <code>acks=all</code> alone never guarantees end-to-end safety — every consumer with external side effects MUST be idempotent using a <code>UNIQUE</code> deduplication key in PostgreSQL (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</li>
  <li><strong>What if you see BOTH <code>URP &gt; 0</code> and surging consumer lag at the same time?</strong> Always stabilize brokers first (check disk space, network, dead broker, KRaft quorum). Consumers read only up to the High Watermark and fetch from leaders; restarting consumer pods while a broker is choking on a full disk only adds rebalance storms on top of a sick cluster.</li>
  <li><strong>What if one VIP customer triggers a hot partition during a flash sale and you cannot ship new producer code for 2 hours?</strong> Apply emergency containment at the edge: rate-limit or shed non-critical events for that key at the API gateway, temporarily increase broker disk alert headroom or shorten retention on non-critical log topics sharing that broker, and then migrate the hot tenant onto a dedicated bulkhead topic or composite key.</li>
</ul>


<div class="callout danger"><p><strong>Attacker's angle (hypothetical incident scenarios — not attributed to any real company):</strong> An adversary who understands these four Kafka failure modes does not need root access to take down your backend:</p>
<ul>
  <li><strong>Scenario 1 — Poison-Pill Rebalance Amplification DoS (hypothetical):</strong> An attacker submits a single malformed payload (deeply nested JSON, invalid UTF-8 surrogate, or a trigger for an unguarded 15-second regex/DB query) through a public endpoint that writes to Kafka. If your consumer lacks strict schema validation, query timeouts, and a DLT, that ONE request freezes its partition, pushes batch processing past <code>max.poll.interval.ms</code>, and triggers endless rebalance storms across the consumer group. <em>Defense:</em> validate strict schemas at the API edge before producing (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>), cap per-record processing timeouts, and route bad messages to a DLT after bounded retries.</li>
  <li><strong>Scenario 2 — Hot-Key Broker Disk Exhaustion DoS (hypothetical):</strong> An attacker spams events using a single public account/tenant key (e.g., anonymous <code>"GUEST"</code> or one fake shop ID) to force 100% of attack traffic onto one partition and one broker's disk, crashing that broker and taking down healthy tenants sharing it. <em>Defense:</em> enforce per-user/per-IP rate limits at the API edge, set Kafka client produce quotas (<code>producer_byte_rate</code>), never use a single sentinel key like <code>"GUEST"</code> for unauthenticated traffic (use <code>key=null</code> or composite keys), and enforce broker disk alerts well before 80%.</li>
</ul></div>

<h3>How companies handle this in production</h3>
<p>Mature engineering teams do not rely on heroic 03:00 AM firefighting. They bake guards against all four classic incidents directly into tooling and team rituals:</p>
<ul>
  <li><strong>Topic &amp; durability guardrails in GitOps (Terraform / CI):</strong> Developers do not click buttons in Kafka UI on production. Topic specs live in Git; a CI policy check automatically rejects any critical-tier topic with <code>replication.factor &lt; 3</code>, <code>min.insync.replicas &lt; 2</code>, or <code>unclean.leader.election.enable=true</code>, and flags any producer config setting <code>acks=1</code> or <code>acks=0</code> on financial/order services.</li>
  <li><strong>Alert-linked runbooks &amp; clear topic ownership:</strong> Every topic has a documented owner team and a 1-page runbook linked directly inside Grafana/Alertmanager notifications — listing exact <code>kafka-consumer-groups.sh</code> and <code>kafka-log-dirs.sh</code> commands so an on-call junior never has to Google syntax at 02:15 AM.</li>
  <li><strong>Chaos / GameDay drills before peak sales:</strong> Before flash sales (e.g., 11.11 or semester registration), teams intentionally kill one staging broker, inject 1,500 ms downstream latency, and inject one poison pill to verify that <code>acks=all</code> loses zero records, DLT catches the bad record, and Cooperative rebalance keeps healthy partitions moving.</li>
  <li><strong>Automated integration tests with Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>):</strong> CI tests explicitly verify that a corrupt message lands on the <code>.dlt</code> topic and that duplicate deliveries do not double-charge PostgreSQL.</li>
  <li><strong>Blameless postmortems (<a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debugging 11.3</a>):</strong> Every production incident produces a timeline, root cause, and permanent engineering guardrails (such as adding a linter rule or disk alert), rather than blaming whoever pushed the config.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Consumer lag on our order-notification topic just jumped from 10 to 50,000. What are the first three things you check?"</strong>
    <br><em>Model answer:</em> First, check <strong>per-partition lag</strong> (<code>kafka-consumer-groups.sh --describe</code>) to see if all partitions are lagging (traffic burst or slow downstream DB/API) or only 1 partition is stuck (poison pill or hot key). Second, check whether <code>CURRENT-OFFSET</code> is advancing or frozen and whether the group is stuck rebalancing (<code>--state</code>). Third, check consumer error logs and broker health (URP / disk) before touching pod count.
    <br><em>Follow-up "why":</em> "Why not immediately scale consumer pods from 6 to 12?" → Because each partition is assigned to at most one consumer in a group; on a 6-partition topic, pods 7–12 sit completely idle and solve nothing.
    <br><em>Common mistake:</em> Saying "just restart Kafka brokers" or "just add more consumer containers" without checking partition count or per-partition lag.</li>
  <li><strong>[Junior] "Our consumer group keeps throwing <code>CommitFailedException</code> and throughput dropped to zero, even though pods are healthy and CPU isn't crashed. What is happening?"</strong>
    <br><em>Model answer:</em> That is a classic <strong>Rebalance Storm</strong> caused by processing a batch slower than <code>max.poll.interval.ms</code> (default 300 s). Even while heartbeats keep the session alive, failing to call <code>poll()</code> in time evicts the consumer; when it finishes the batch and tries to commit, Kafka rejects the stale generation with <code>CommitFailedException</code> and redelivers the whole batch. Fix: lower <code>max.poll.records</code>, enforce downstream timeouts, move poison pills to a DLT, and use <code>CooperativeStickyAssignor</code> or KIP-848 (<code>group.protocol=consumer</code>).
    <br><em>Follow-up "why":</em> "Why not simply raise <code>max.poll.interval.ms</code> to 1 hour?" → Because if a consumer genuinely hangs, Kafka won't reassign its partitions for 1 hour, turning a quick recovery into a 1-hour partition outage.
    <br><em>Common mistake:</em> Confusing <code>session.timeout.ms</code> (heartbeat thread) with <code>max.poll.interval.ms</code> (main poll/processing loop).</li>
  <li><strong>[Mid · 1–2 years] "We configured <code>RF=3</code> and <code>min.insync.replicas=2</code> on our payment topic, yet after a single broker disk failure we lost 7 confirmed payments. How is that possible?"</strong>
    <br><em>Model answer:</em> Check the producer's <code>acks</code> setting! <code>min.insync.replicas</code> only blocks writes when the producer uses <code>acks=all</code>. If a legacy or misconfigured producer sets <code>acks=1</code>, the leader ACKs as soon as it writes locally; if that leader crashes before followers fetch the tail, the newly promoted leader starts at the High Watermark and the old leader truncates those 7 un-replicated records on restart — silent data loss with zero producer errors.
    <br><em>Follow-up "why":</em> "What if two brokers fail simultaneously and the partition goes OFFLINE — should we enable <code>unclean.leader.election.enable=true</code>?" → Never on payment/order data; it promotes an out-of-sync replica, permanently erasing committed records and reusing old offsets. Keep it <code>false</code>, let producers fail loudly into an Outbox table, and recover at least one broker that has all committed data. With ELR (default on new clusters since 4.1) Kafka elects such a replica by itself, even if it had already left the ISR.
    <br><em>Common mistake:</em> Believing broker-side <code>min.insync.replicas=2</code> overrides client-side <code>acks=1</code>.</li>
  <li><strong>[Senior · 3+ years] "One VIP merchant sends 80% of events during a flash sale, causing a hot partition that threatens to fill one broker's disk and drag down healthy partitions. How do you mitigate immediately AND redesign long-term?"</strong>
    <br><em>Model answer:</em> Immediately: verify skew via <code>kafka-log-dirs.sh</code>, protect the broker from hitting 100% disk (temporarily tighten retention on non-critical topics on that broker or expand volume), and rate-limit/shed non-critical telemetry for that key at the edge. Long-term: if strict per-merchant ordering is not needed, use a finer composite key (<code>merchantId:orderId</code>) or key salting (<code>merchantId#0..K-1</code>); if strict ordering IS needed for a whale tenant, isolate that tenant into a dedicated bulkhead topic/cluster (similar to Cloudflare's multi-cluster isolation strategy) and enforce broker client quotas.
    <br><em>Follow-up "why":</em> "Why not just increase the topic from 6 to 24 partitions?" → Increasing partitions changes the hash modulo (breaking in-flight ordering during migration), does NOT re-balance old data, and STILL hashes 100% of one identical key (<code>merchantId="VIP-1"</code>) onto a single partition!
    <br><em>Common mistake:</em> Thinking more partitions fixes a single-key hot partition — one key ALWAYS hashes to one partition unless you change the key itself.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Find the rebalance tipping point (Demo 1):</strong> Run <code>node chay/kafka-10-2-su-co/01-mo-phong-lag-phinh-va-bao-rebalance.mjs</code> first with defaults (<code>1200ms</code> → 4 rebalance storms, 5,550 wasted duplicates), then run again with lower downstream latency: <code>DOWNSTREAM_MS=400 MAX_POLL_RECORDS=500 CONSUMERS=3 node chay/kafka-10-2-su-co/01-mo-phong-lag-phinh-va-bao-rebalance.mjs</code>. Verify why <code>bao_rebalance</code> drops to <code>0</code> when <code>500 * 400ms = 200,000ms &lt; 300,000ms</code> — and why Scenario B STILL freezes <code>P0</code> at <code>505</code> lag due to the poison pill!</li>
    <li><strong>Measure wider replication loss windows (Demo 2):</strong> Run <code>FOLLOWER_LAG=12 UNCLEAN_LAG=18 node chay/kafka-10-2-su-co/02-mo-phong-mat-du-lieu-acks-1-va-unclean.mjs</code>. Observe silent loss jump to <code>12</code> records (<code>600,000 VND</code>) in 3A and permanent loss jump to <code>18</code> records (<code>900,000 VND</code>) with offset overwrite <code>22..26</code> in 3C, while 3B still loses <code>0</code> records silently.</li>
    <li><strong>Tune salting buckets against broker disk crash (Demo 3):</strong> Run <code>HOT_SHARE_PCT=60 SALT_BUCKETS=3 node chay/kafka-10-2-su-co/03-mo-phong-partition-nong-va-hieu-ung-domino.mjs</code>. Compare <code>SALT_BUCKETS=3</code> (skew <code>1.68x</code>, B1 survives at <code>414MB</code>, small residual lag <code>P2:60 P3:140 P4:140</code>) against the default <code>SALT_BUCKETS=6</code> (skew <code>1.04x</code>, lag <code>0</code>).</li>
    <li><strong>Draft your LabFlow 1-page Incident Runbook (prep for <a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10.5</a>):</strong> Write a short markdown checklist covering LabFlow's 3 core topics (<code>labflow.bookings</code>, <code>labflow.penalties</code>, <code>labflow.telemetry</code>): for each of the 4 classic incidents, write down (a) the exact alert metric, (b) the 2 CLI commands you run in minutes 1–3, and (c) the one forbidden panic action your team agrees never to take at 03:00 AM.</li>
  </ol>
  <p><strong>Done when:</strong> You have run all three scripts with both default and custom environment variables, reproduced <code>bao_rebalance=0</code> at <code>DOWNSTREAM_MS=400</code>, verified <code>MAT AM THAM=12</code> vs <code>0</code> in Demo 2, verified <code>broker_sap=KHONG</code> with salting in Demo 3, and saved your 1-page LabFlow Incident Runbook ready for <a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10.5</a> (next up: <a href="/courses/kafka/learn?lessonSlug=kafka-10-3-system-design">Lesson 10.3 — Kafka in System Design Interviews</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">Lesson 10.4 — Interview Questions</a>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cascading failure</span><span class="v">A chain reaction where one localized slowdown (hot key or slow DB) amplifies retries and rebalances until the entire pipeline collapses.</span></div>
  <div class="kv"><span class="k">Rebalance storm</span><span class="v">A continuous loop of consumer evictions, <code>CommitFailedException</code>, and partition reassignments that freezes progress while burning CPU on duplicate work.</span></div>
  <div class="kv"><span class="k">Poison pill</span><span class="v">A single unprocessable record (corrupt schema or logic crash) that traps its partition in infinite retries unless routed to a Dead-Letter Topic (DLT).</span></div>
  <div class="kv"><span class="k">Leader Epoch truncation</span><span class="v">When a crashed former leader returns as a follower and cuts off un-replicated tail records that never reached the new leader's High Watermark.</span></div>
  <div class="kv"><span class="k">Unclean leader election</span><span class="v">Promoting an out-of-sync replica (<code>unclean.leader.election.enable=true</code>) to restore availability at the cost of permanently losing committed records and diverging offsets.</span></div>
  <div class="kv"><span class="k">Hot partition (Data skew)</span><span class="v">Uneven key distribution funneling most traffic onto one partition, saturating one consumer and risking single-broker disk exhaustion.</span></div>
  <div class="kv"><span class="k">Collateral URP</span><span class="v">Healthy, unrelated partitions dropping into Under-Replicated Partition state because they share a broker crashed by a neighbor's hot partition.</span></div>
  <div class="kv"><span class="k">Offset-progress liveness</span><span class="v">Checking whether committed offsets actually move when lag exists (Cloudflare's 2023 pattern), rather than trusting TCP-only health probes.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>The four classic Kafka incidents — <strong>runaway lag</strong>, <strong>rebalance storms</strong>, <strong>silent <code>acks=1</code> loss</strong>, and <strong>hot partitions</strong> — rarely stay isolated; in production they cascade unless contained early.</li>
  <li>Runaway lag turns into a rebalance storm the moment <code>max.poll.records * processing_ms &gt; max.poll.interval.ms</code>; fix it by bounding <code>max.poll.records</code>, enforcing downstream timeouts, isolating poison pills to a DLT, and using Cooperative / KIP-848 rebalancing.</li>
  <li>With <code>acks=1</code>, the leader can acknowledge a write even below <code>min.insync.replicas=2</code>; enforce <code>acks=all</code> + <code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>unclean.leader.election.enable=false</code> plus a PostgreSQL Outbox so failures are loud instead of silent.</li>
  <li>A hot partition does not just slow one consumer — it fills one broker's disk and drags unrelated healthy partitions into URP; adding more consumer pods past partition count changes nothing, so fix the key granularity, salt when ordering allows, or isolate whale tenants.</li>
  <li>In the first 5 minutes of an outage, check broker health and disk first, then per-partition lag and offset progress (twice, 15 seconds apart), then group rebalance state — and extend <code>retention.ms</code> if lag threatens segment deletion.</li>
  <li>Treat alerts on per-partition lag and stalled offset progress as first-class signals, and harden configs via GitOps and staging chaos drills instead of 03:00 AM panic tweaks.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation (Operations, Producer &amp; Consumer Configs)</span><span class="lc-sub">Authoritative reference for Kafka 4.x defaults, acks, min.insync.replicas, unclean.leader.election.enable, and CLI admin tools.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) — Intelligent, automatic restarts for unhealthy Kafka consumers</span><span class="lc-sub">Real production case study on why TCP-only liveness probes miss wedged consumers and how offset/lag progress checks fix it.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (19/07/2022) — Using Apache Kafka to process 1 trillion inter-service messages</span><span class="lc-sub">Lessons from operating 14 isolated Kafka clusters (~330 nodes) since 2014 to contain blast radius at scale.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Addressing Cascading Failures</span><span class="lc-sub">Essential reference on how slowdowns, retries, and resource exhaustion chain into full-system collapse — and how to break the loop.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference Documentation</span><span class="lc-sub">Official guide for configuring DefaultErrorHandler, DeadLetterPublishingRecoverer, @RetryableTopic, and manual ACK modes.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation (Node.js)</span><span class="lc-sub">Reference for eachBatch, explicit heartbeat(), manual offset resolution, and producer acks in Node.js (use @confluentinc/kafka-javascript).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.2 · Phòng chiến sự production</span>
<h2>Sự cố Kafka production kinh điển: chẩn đoán lag phình, bão rebalance, mất dữ liệu âm thầm vì acks=1 và partition nóng</h2>
<p class="lead">Ở các chương trước bạn đã học từng cơ chế riêng lẻ: key, <code>acks</code>, rebalance và giám sát. Nhưng sự cố production thật KHÔNG BAO GIỜ gõ cửa lịch sự theo từng chương. Lúc 02:15 sáng, cảnh báo gọi bạn dậy chỉ có triệu chứng mơ hồ — thông báo trễ 40 phút, sổ phạt mất tiền, hay một broker sập vì đầy đĩa — và bốn sự cố kinh điển của Kafka thường <strong>kéo nhau thành sập dây chuyền (cascading failure)</strong>. Bài này đặt bạn vào ghế người chỉ huy xử lý sự cố: mổ xẻ đủ bốn sự cố kinh điển, tự chạy ba mô phỏng Node.js để thấy tận mắt con số hậu quả của từng cái bẫy chữa vội, và nắm trọn quy trình chẩn đoán CLI 5 phút đầu cùng cấu hình phòng thủ thật trên Spring Boot và Node.js.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-4-tu-canh-bao">Debug có phương pháp 10.4 — Từ cảnh báo tới nguyên nhân trên một hệ thống thật</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debug có phương pháp 11.3 — Postmortem nhỏ: dòng thời gian, 5 Whys, hành động, không đổ lỗi</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">Observability 11.3 — Đọc bốn sự cố THẬT của chính kho này</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-4-ra-mat-tuan-dau">Deploy VPS 15.4 — Ra mắt và tuần đầu: runbook một trang và tám sự cố kinh điển</a>: bạn đã có kỷ luật chung về lần dấu từ cảnh báo, viết postmortem (báo cáo sau sự cố) không đổ lỗi và giữ runbook một trang. <strong>Bài này đi sâu hoàn toàn vào bốn sự cố đặc thù của Apache Kafka</strong> — cách lag, rebalance, độ bền ghi và lệch key phá cụm đang chạy và châm ngòi cho nhau. Quy trình trực on-call và điều phối sự cố quy mô lớn sẽ học kỹ ở <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> và <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống cỡ triệu người dùng</a> (đang soạn).</p></div>

<h3>1. Bản đồ 4 sự cố kinh điển — và vì sao trên production chúng hay kéo sập dây chuyền</h3>
<p>Hãy liên tưởng tới một trạm chia bưu phẩm lớn vào đêm flash sale. Có bốn kiểu hỏng rất khác nhau đều có thể làm tê liệt cả trạm: (1) hàng đổ vào nhanh hơn nhân viên chia (<strong>lag phình — runaway consumer lag</strong>); (2) cứ nhân viên nào ôm một kiện khó quá lâu là quản lý thổi còi, dừng TOÀN BỘ băng chuyền để chia lại bàn từ đầu (<strong>bão rebalance — rebalance storm</strong>); (3) bảo vệ cổng đóng dấu "đã nhận" ngay khi ghi sổ ngoài cổng mà chưa chuyển bản sao vào két phụ, nửa đêm cổng cháy là mất sạch bằng chứng (<strong>mất dữ liệu âm thầm vì <code>acks=1</code></strong>); và (4) 82% bưu phẩm mang đúng một mã quận, dồn hết vào một băng chuyền làm tràn kho dãy đó rồi chặn luôn lối đi của băng chuyền lành bên cạnh (<strong>partition nóng — hot partition</strong>).</p>
<p>Trên hệ thống thật, bốn sự cố này hiếm khi đứng riêng rẽ. Như chương <a href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">Addressing Cascading Failures trong sách Google SRE</a> phân tích, một điểm chậm cục bộ kết hợp với cơ chế thử lại/xử lý lại thiếu rào chắn sẽ biến thành sập dây chuyền toàn hệ thống. Với Kafka, hiệu ứng domino kinh điển thường chạy đúng theo 4 nấc sau:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ngòi nổ: Partition nóng hoặc dịch vụ đích chậm</div><div class="lz-nsub">Một key lệch dồn tải vào 1 partition (hoặc CSDL/SMTP chậm từ 50 ms lên 1.200 ms mỗi bản ghi).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sự cố #1: Lag phình (Consumer lag spike)</div><div class="lz-nsub">Log-end-offset chạy nhanh hơn committed offset; mỗi lệnh <code>poll()</code> giờ gom đầy trần <code>max.poll.records</code> (mặc định 500 bản ghi) thay vì vài bản ghi lẻ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sự cố #2: Bão rebalance (Rebalance storm)</div><div class="lz-nsub">Xử lý 500 bản ghi chậm vượt <code>max.poll.interval.ms</code> (mặc định 300.000 ms). Consumer bị đá khỏi nhóm, nổ <code>CommitFailedException</code>, offset đứng yên, người kế tiếp kéo lại đúng lô cũ và chết y hệt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sự cố #3 &amp; #4 cộng hưởng: Chữa vội &amp; sập đĩa</div><div class="lz-nsub">Cùng lúc đó, segment trên broker giữ partition nóng ăn đầy 100% đĩa (kéo partition lành chung máy vào URP), hoặc kỹ sư mệt mỏi lúc 3 giờ sáng bật <code>acks=1</code> / <code>unclean.leader.election.enable=true</code> khiến dữ liệu đã xác nhận bốc hơi âm thầm.</div></div></div>
</div>

<p>Hãy ghim bảng tra cứu phòng chiến sự này lại. Chú ý kỹ cột <strong>Cách chữa vội SAI</strong> — phần lớn sự cố Kafka nặng đều bị làm trầm trọng thêm trong 15 phút đầu ứng cứu hoảng loạn:</p>

<table>
  <thead>
    <tr>
      <th>Sự cố kinh điển</th>
      <th>Triệu chứng đầu tiên trên cảnh báo</th>
      <th>Cách chữa vội SAI</th>
      <th>Nguyên nhân gốc thật sự</th>
      <th>Cầm máu ngay &amp; cách vá gốc</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>#1 Lag phình (Runaway Lag)</strong></td>
      <td>Offset lag hoặc time lag dựng đứng; thông báo/đơn hàng bị trễ</td>
      <td>Tăng nóng pod consumer vượt quá số partition (pod thừa ngồi chơi)</td>
      <td>Lưu lượng nổ vượt năng lực đọc, CSDL/API đích chậm, hoặc 1 poison pill (tin độc) khoá cứng 1 partition</td>
      <td>Tạm nâng <code>retention.ms</code> để tránh xoá mất đoạn chưa đọc; đẩy poison pill sang DLT; sửa đích chậm / scale tối đa bằng số partition</td>
    </tr>
    <tr>
      <td><strong>#2 Bão rebalance (Rebalance Storm)</strong></td>
      <td>Thông lượng tụt gần 0; log ngập <code>CommitFailedException</code>; nhóm kẹt ở <code>PreparingRebalance</code></td>
      <td>Tăng mù quáng <code>max.poll.interval.ms</code> lên 30 phút mà giữ nguyên cỡ lô</td>
      <td><code>max.poll.records × thời_gian_xử_lý &gt; max.poll.interval.ms</code>, Full GC / nghẽn event loop, hoặc liveness probe khởi động lại quá gắt</td>
      <td>Hạ <code>max.poll.records</code>; chuyển sang <code>CooperativeStickyAssignor</code> hoặc KIP-848 (<code>group.protocol=consumer</code>); bật static membership (<code>group.instance.id</code>)</td>
    </tr>
    <tr>
      <td><strong>#3 Mất dữ liệu âm thầm (<code>acks=1</code>)</strong></td>
      <td>Producer KHÔNG báo một lỗi nào; vài ngày sau đối soát kế toán mới phát hiện thiếu giao dịch</td>
      <td>Bật <code>unclean.leader.election.enable=true</code> để partition offline chạy lại cho nhanh</td>
      <td>Producer nhận ACK trước khi follower kịp chép; leader sập; follower lên thay ở HW và leader cũ cắt đuôi khi sống lại</td>
      <td>Khoá cứng <code>acks=all</code> + <code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>unclean.leader.election.enable=false</code> + Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>)</td>
    </tr>
    <tr>
      <td><strong>#4 Partition nóng (Hot Partition)</strong></td>
      <td>1 pod consumer CPU 100% trong khi các pod khác rảnh; đĩa 1 broker phình nhanh gấp 5 lần</td>
      <td>Tăng số lượng consumer mà không đụng tới key của producer</td>
      <td>Key quá thô (vd <code>campusId</code>, <code>"GUEST"</code>, gian hàng flash sale) băm phần lớn tải vào đúng 1 partition</td>
      <td>Đổi sang key ghép mịn hơn, rắc muối (key salting) nếu không cần thứ tự chặt toàn khoá, hoặc tách khách hàng lớn sang topic riêng (bulkhead)</td>
    </tr>
  </tbody>
</table>

<h3>2. Sự cố #1 &amp; #2: Lag phình (Consumer Lag Spike) leo thang thành Bão Rebalance (Rebalance Storm)</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a> bạn đã biết hai đồng hồ sống <code>max.poll.interval.ms</code> (mặc định <code>300000</code> ms ở Kafka 4.x) và <code>session.timeout.ms</code> (mặc định <code>45000</code> ms), còn ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a> bạn đã biết cách đo lag. Giờ hãy xem hai thứ đó va chạm vào nhau ra sao giữa một đêm sự cố thật.</p>
<p><strong>Vì sao test bình thường che giấu quả bom này:</strong> Ngày thường, consumer gửi thông báo của LabFlow mỗi lần <code>poll()</code> chỉ lấy 20 bản ghi, gọi PostgreSQL/SMTP hết 50 ms mỗi bản ghi — cả lô xong trong 1 giây, cách xa trần 300 giây. Tới sáng mở cổng đăng ký phòng lab đầu học kỳ: lượng sự kiện tăng 5 lần, CSDL chậm lên 1.200 ms mỗi truy vấn, lag bắt đầu dồn nên mỗi lượt <code>poll()</code> lập tức trả về đầy trần mặc định <code>max.poll.records=500</code>. Nhân lên: <code>500 × 1,2 giây = 600 giây &gt; 300 giây</code>. Consumer lỡ hạn gọi <code>poll()</code>, bị đá khỏi nhóm, nổ <code>CommitFailedException</code> khi định commit, và kích hoạt rebalance dừng toàn nhóm. Toàn bộ 500 bản ghi vừa hì hục xử lý suốt 5 phút bị giao lại cho consumer khác — người này lại kéo 500 bản ghi, lại chạy quá 300 giây và lại bị đá. Cả nhóm đốt 100% CPU để chạy trùng vô ích trong khi committed offset hầu như đứng im.</p>
<p><strong>Bài học production thật có nguồn (Cloudflare, 24/01/2023):</strong> Trong bài blog kỹ thuật chính thức <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">"Intelligent, automatic restarts for unhealthy Kafka consumers"</a>, Cloudflare kể mặt trái của consumer kẹt chạy trên Kubernetes: liveness probe (lượt thăm dò sống/chết) kiểu cũ chỉ kiểm tra tiến trình có còn giữ kết nối tới broker không, nên một consumer bị treo vòng lặp lỗi vẫn báo "khoẻ" trong khi lag phình âm thầm. Cloudflare đổi sang kiểm tra dựa trên tiến triển offset/lag (xem committed offset có thật sự nhích lên khi còn lag hay không) để Kubernetes tự khởi động lại đúng consumer bị kẹt, mà không khởi động lại nhầm những consumer khoẻ đang bận.</p>

<p><strong>Demo 1 — Mô phỏng chạy thật (kịch bản giả định sự cố LabFlow):</strong> Chạy tệp <code>chay/kafka-10-2-su-co/01-mo-phong-lag-phinh-va-bao-rebalance.mjs</code> để đối chiếu ba cách ứng phó trước CÙNG một đợt nổ đăng ký + CSDL chậm 1.200 ms: (A) cấu hình mặc định để lag châm ngòi bão rebalance, (B) chữa vội bằng cách scale lên 9 consumer cho topic 6 partition nhưng quên Dead-Letter Topic (DLT — khay thư chết) khi dính 1 poison pill ở offset 25 của <code>P0</code>, và (C) cấu hình phòng thủ chuẩn production.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-2-su-co/01-mo-phong-lag-phinh-va-bao-rebalance.mjs (trích phần cốt lõi)</span>
<span class="tok-comment">// Chạy thật: node chay/kafka-10-2-su-co/01-mo-phong-lag-phinh-va-bao-rebalance.mjs</span>
const PARTITIONS = 6;
const MAX_POLL_INTERVAL_MS = 300_000; <span class="tok-comment">// Mặc định Kafka 4.x: 300000 ms (5 phút)</span>
const BASE_DOWNSTREAM_MS = Number(process.env.DOWNSTREAM_MS ?? 1200);
const CUSTOM_MAX_POLL = Number(process.env.MAX_POLL_RECORDS ?? 500);
const CUSTOM_CONSUMERS = Number(process.env.CONSUMERS ?? 3);

<span class="tok-comment">// Khi lag dồn làm đầy lô poll(), thời gian xử lý lô = batchSize * msPerRec.</span>
<span class="tok-comment">// Vượt MAX_POLL_INTERVAL_MS =&gt; bị đá khỏi nhóm =&gt; CommitFailedException =&gt; bão rebalance.</span>
if (batchDurationMs &gt; MAX_POLL_INTERVAL_MS) {
  kickedConsumers.add(c);
  batchRebalanceTriggered = true;
  commitFailed++;
  wastedDuplicates += batchSize;
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — mô phỏng tất định nên máy bạn ra đúng số đếm này):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mô phỏng Sự cố #1 (Lag phình) leo thang thành Sự cố #2 (Bão Rebalance) ===
Đề bài: 6 partition, 10 nhịp (60s/nhịp), độ trễ downstream lúc nghẽn=1200ms, max.poll.interval.ms=300000ms

[Kịch bản A — Mặc định nguy hiểm (Lag phình -&gt; nổ Bão Rebalance)]
  cau_hinh    : consumers=3 (hoat_dong=3, ngoi_choi=0), max.poll.records=500, giao_thuc=Eager, DLT=TAT
  tong_ket    : sinh=3180 | da_commit=3180 | lag_dinh=2430 | lag_cuoi=0
  su_co       : bao_rebalance=4 | CommitFailed=12 | nhip_dong_bang=4 | xu_ly_trung_vo_ich=5550 | DLT=0
  lag_tung_P  : P0:0 P1:0 P2:0 P3:0 P4:0 P5:0

[Kịch bản B — Chữa vội sai cách (scale 9 consumer &gt; 6P + quên DLT gặp poison pill)]
  cau_hinh    : consumers=9 (hoat_dong=6, ngoi_choi=3), max.poll.records=50, giao_thuc=Cooperative, DLT=TAT
  tong_ket    : sinh=3180 | da_commit=2675 | lag_dinh=1395 | lag_cuoi=505
  su_co       : bao_rebalance=0 | CommitFailed=0 | nhip_dong_bang=0 | xu_ly_trung_vo_ich=90 | DLT=0
  lag_tung_P  : P0:505 P1:0 P2:0 P3:0 P4:0 P5:0

[Kịch bản C — Chữa chuẩn production (6 consumer = 6P + max.poll.records=50 + Cooperative + DLT)]
  cau_hinh    : consumers=6 (hoat_dong=6, ngoi_choi=0), max.poll.records=50, giao_thuc=Cooperative, DLT=BAT
  tong_ket    : sinh=3180 | da_commit=3180 | lag_dinh=1200 | lag_cuoi=0
  su_co       : bao_rebalance=0 | CommitFailed=0 | nhip_dong_bang=0 | xu_ly_trung_vo_ich=0 | DLT=1
  lag_tung_P  : P0:0 P1:0 P2:0 P3:0 P4:0 P5:0</div>

<p>Đọc kỹ ba kết quả trên:</p>
<ul>
  <li><strong>Kịch bản A (Sập dây chuyền):</strong> Lag leo đỉnh <code>2.430</code>, <strong>4 cơn bão rebalance</strong> đóng băng toàn bộ 6 partition suốt 4 phút, nổ <strong>12 lần <code>CommitFailedException</code></strong>, và cả nhóm đốt công sức cho <strong>5.550 lượt xử lý trùng vô ích</strong> — càng dội thêm truy vấn lên CSDL vốn đang chậm.</li>
  <li><strong>Kịch bản B (Chữa vội):</strong> Tăng lên 9 consumer cho topic 6 partition để thừa <strong>3 pod ngồi chơi</strong> (<code>ngoi_choi=3</code>) tốn tiền cloud vô ích. Tệ hơn, vì không gắn Dead-Letter Topic (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>), chỉ MỘT bản ghi lỗi JSON tại offset 25 đã khoá cứng <code>P0</code> ở mức <code>lag_cuoi=505</code> mãi mãi dù <code>P1..P5</code> đều đã sạch bong về <code>0</code>!</li>
  <li><strong>Kịch bản C (Phòng thủ chuẩn):</strong> Scale đúng bằng số partition (<code>6 = 6P</code>), hạ <code>max.poll.records=50</code> (lô chậm nhất chỉ <code>60 giây &lt; 300 giây</code>), dùng Cooperative rebalance và đẩy tin độc sang DLT (<code>DLT=1</code>) giúp kéo bão rebalance, <code>CommitFailedException</code> và lượt chạy trùng về <strong>0</strong>, xả sạch lag về <code>0</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Cứ tăng max.poll.interval.ms lên 30 phút rồi bơm thêm 20 pod là hết lag!"</strong> Tăng <code>max.poll.interval.ms</code> lên 30 phút không làm consumer chạy nhanh hơn chút nào — nó chỉ bắt Kafka ngồi chờ tận 30 phút mới phát hiện ra một consumer bị treo thật, kéo thời gian hồi phục dài gấp 6 lần. Tương tự, tăng số consumer vượt quá số partition không tạo thêm một chút song song nào (pod thừa ngồi chơi) mà còn tạo thêm sóng rebalance lúc deploy. Hãy sửa vế trái của bất đẳng thức: giảm <code>max.poll.records</code>, đặt timeout chặt khi gọi DB/API, đẩy lỗi không phục hồi được sang DLT và đặt số consumer tối đa bằng số partition.</p></div>

<h3>3. Sự cố #3: Mất dữ liệu âm thầm vì acks=1 — và cái bẫy 03:00 sáng mang tên Unclean Leader Election</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Bài 2.3</a> bạn đã đo độ trễ giữa <code>acks=0</code>, <code>acks=1</code>, <code>acks=all</code> và biết từ Kafka 3.0 (KIP-679) tới Kafka 4.x mặc định producer Java là <code>acks=all</code> + <code>enable.idempotence=true</code>. Vậy tại sao sự cố mất dữ liệu vì <code>acks=1</code> VẪN xảy ra trên production? Có ba nguồn rất hay gặp ở công ty: (1) dịch vụ cũ nâng cấp từ Kafka 2.x còn ghim cứng <code>acks=1</code> trong tệp cấu hình; (2) một lập trình viên tự hạ xuống <code>acks=1</code> để "tối ưu độ trễ p99 vài mili-giây"; và (3) mã Node.js KafkaJS truyền tường minh <code>acks: 1</code> trong <code>producer.send()</code> mà không biết leader có thể trả ACK mà không chờ đủ <code>min.insync.replicas=2</code>!</p>
<p>Điều đáng sợ nhất của Sự cố #3 không phải là lỗi sập ồn ào, mà là <strong>sự im lặng</strong>. Không một ngoại lệ nào được ném ra. Không một cảnh báo nào kêu. Producer nhận <code>ACK</code> ngon lành rồi báo cho người dùng "đã ghi nhận phiếu phạt". Vài ngày sau kế toán đối soát bảng PostgreSQL với sổ đối chiếu mới tá hoả thấy mất tiền. Đây là giải phẫu 5 bước cách những byte đó bốc hơi:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Producer ghi với acks=1</span><span class="lz-d">Broker leader <code>B1</code> ghi nối các offset 33..39 vào log cục bộ (LEO = 40) rồi trả <code>ACK</code> ngay cho producer.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Follower chép trễ một nhịp</span><span class="lz-d">Follower <code>B2</code> kéo bản sao bất đồng bộ nên mới tới offset 32 (LEO = 33); High Watermark (HW — mực nước an toàn) của partition vẫn dừng ở 33.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Leader B1 sập đột ngột</span><span class="lz-d">Lỗi ổ cứng, kernel panic hoặc OOM giết chết <code>B1</code> trước khi <code>B2</code> kịp kéo các offset 33..39 về.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">B2 lên làm Leader (Epoch 2)</span><span class="lz-d">KRaft controller bầu bản sao trong ISR là <code>B2</code> lên làm Leader mới từ offset 33. Các bản ghi mới bắt đầu ghi nối ở offset 33+ dưới Leader Epoch 2.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">B1 sống lại và cắt đuôi (truncate)</span><span class="lz-d">Khi <code>B1</code> khởi động lại làm follower, Kafka so sánh Leader Epoch và cắt bỏ đoạn đuôi chưa nhân bản (33..39) trên <code>B1</code>. 7 bản ghi đã ACK biến mất vĩnh viễn.</span></div>
</div>

<p><strong>Và "người anh em song sinh" lúc 03:00 sáng — <code>unclean.leader.election.enable=true</code> (bầu leader không sạch):</strong> Giả sử bạn đã làm đúng hết (<code>acks=all</code>, <code>RF=3</code>, <code>min.insync.replicas=2</code>, mặc định <code>unclean.leader.election.enable=false</code>), nhưng một sự cố mất điện rack hiếm gặp làm CẢ hai broker trong ISR (<code>B1</code> và <code>B2</code>) chết cùng lúc. Kafka cố tình đưa partition sang trạng thái <strong>OFFLINE</strong> thay vì đưa broker <code>B3</code> ngoài ISR (đang thiếu 12 bản ghi đã commit) lên làm leader. Cụm mới đỡ khổ hơn ở ca này nhờ <a href="https://kafka.apache.org/44/operations/eligible-leader-replicas/" target="_blank" rel="noopener">Eligible Leader Replicas</a> (ELR, bật mặc định cho cụm mới từ 4.1): Kafka ghi nhớ những bản sao vừa rời ISR nhưng vẫn còn đủ dữ liệu đã commit và bầu chúng trước. <code>B3</code> không được vào danh sách đó vì nó thiếu dữ liệu thật. Dưới áp lực 03:00 sáng, ai đó bật <code>unclean.leader.election.enable=true</code> để "cho hệ chạy lại". Hậu quả kép: 12 bản ghi đã xác nhận bị xoá sổ vĩnh viễn, VÀ các bản ghi mới lập tức ghi đè lên ĐÚNG các số offset cũ đó — khiến consumer cũ (đang nhớ offset cao hơn) âm thầm bỏ qua dữ liệu mới hoặc lệch hoàn toàn lịch sử!</p>

<p><strong>Demo 2 — Mô phỏng chạy thật (kịch bản giả định sổ phạt thiết bị LabFlow):</strong> Chạy tệp <code>chay/kafka-10-2-su-co/02-mo-phong-mat-du-lieu-acks-1-va-unclean.mjs</code> để đối soát 40 phiếu phạt (50.000đ/phiếu) qua cả ba tình huống (3A: <code>acks=1</code> khi B1 sập, 3B: <code>acks=all</code> + <code>min.insync.replicas=2</code> từ chối công khai, 3C: bật <code>unclean.leader.election.enable=true</code> làm mất tin và đè offset):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-2-su-co/02-mo-phong-mat-du-lieu-acks-1-va-unclean.mjs (trích phần cốt lõi)</span>
<span class="tok-comment">// Chạy thật: node chay/kafka-10-2-su-co/02-mo-phong-mat-du-lieu-acks-1-va-unclean.mjs</span>
const TOTAL_RECORDS = 40;
const FEE_VND = 50_000;
const FOLLOWER_LAG = Number(process.env.FOLLOWER_LAG ?? 7);
const UNCLEAN_OUT_OF_SYNC_LAG = Number(process.env.UNCLEAN_LAG ?? 12);

<span class="tok-comment">// Với acks=1, producer nhận ACK ngay khi Leader B1 ghi xong cục bộ.</span>
<span class="tok-comment">// B1 sập trước khi B2 kịp kéo FOLLOWER_LAG bản ghi cuối =&gt; B1 sống lại phải cắt đuôi (truncate).</span>
const b1TruncatedCount = b1Log.length - b2Log.length;
const survivingIds = new Set(b2Log.map((r) =&gt; r.id));
const silentlyLost = producerAcked.filter((r) =&gt; !survivingIds.has(r.id));</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mô phỏng Sự cố #3: Mất dữ liệu vì acks=1 và bẫy Unclean Leader Election ===
Đề bài: 40 phiếu phạt LabFlow (50,000 VND/phiếu), follower trễ=7, B3 ngoài ISR trễ=12

[Kịch bản 3A — Producer đặt acks=1 (dù cụm có RF=3, min.insync.replicas=2)]
  truoc_sap   : B1(Leader) LEO=40 | B2(Follower) LEO=33 | HW=33
  doi_soat    : Producer da nhan ACK=40 | Con song tren B2(Leader moi)=33 | Loi bao ve app=0
  hau_qua     : B1 hoi sinh cat duoi=7 ban ghi | MAT AM THAM=7 ban ghi (350,000 VND)
  ma_bi_mat   : PEN-034, PEN-035, PEN-036, PEN-037 ... (PEN-040)

[Kịch bản 3B — Chuẩn production: acks=all + RF=3 + min.insync.replicas=2 + unclean=false]
  pha_1_sapB1 : Producer da nhan ACK=30 | Con song tren B2=30 | MAT AM THAM=0 ban ghi (0 VND)
  pha_2_isr1  : Gui tiep 10 ban ghi khi ISR=1 &lt; min.insync.replicas=2 =&gt; Broker tu choi=10 (NotEnoughReplicasException)
  ket_luan    : Tu choi cong khai de app giu lai Outbox/retry — KHONG mat du lieu am tham

[Kịch bản 3C — Bẫy 03:00 sáng: bật unclean.leader.election.enable=true khi 2/3 ISR chết]
  truoc_bat   : ISR cu(B1,B2) da commit=40 | B3(ngoai ISR) chi co=28 | partition OFFLINE (an toan du lieu)
  sau_khi_bat : B3 len Leader =&gt; MAT VINH VIEN=12 ban ghi da commit (600,000 VND)
  lech_offset : 5 ban ghi moi ghi de len dung dai offset 28..32 =&gt; consumer cu dang o offset 40 se BO QUA hoac lech lich su!</div>

<p>Hãy nhìn độ tương phản sống còn giữa 3A và 3B: ở 3B, khi 2/3 broker sập, Kafka báo lỗi <strong>công khai</strong> (<code>NotEnoughReplicasException</code>). Lỗi công khai là một món quà — ứng dụng biết ngay chưa gửi được, giữ nguyên sự kiện trong bảng PostgreSQL Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) và phát lại ngay khi đủ 2 bản sao. Trái lại, ở 3A, <code>acks=1</code> báo <code>0</code> lỗi trong khi âm thầm xoá sổ <code>350.000 VND</code> phiếu phạt (<code>PEN-034..PEN-040</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Topic đã đặt RF=3 và min.insync.replicas=2 rồi nên producer lỡ để acks=1 cũng không mất dữ liệu đâu!"</strong> Sai hoàn toàn! Với <code>acks=1</code>, leader có thể trả ACK mà không chờ đủ <code>min.insync.replicas</code>. Khi bật ELR, High Watermark vẫn đứng yên nếu ISR dưới ngưỡng tối thiểu. Nguy hiểm ngang ngửa: tự ý bật <code>unclean.leader.election.enable=true</code> lúc 03:00 sáng mà không có xác nhận bằng văn bản từ phía nghiệp vụ sẽ đánh đổi mất dữ liệu tài chính vĩnh viễn và lệch offset consumer chỉ để đổi lấy uptime tạm thời. Chỉ cân nhắc bầu leader không sạch cho luồng log/clickstream chấp nhận mất, TUYỆT ĐỐI KHÔNG cho thanh toán, đơn hàng hay kiểm toán.</p></div>

<h3>4. Sự cố #4: Partition nóng (Hot Partition) — khi 1 key lệch làm đầy đĩa broker và kéo chết cả partition lành</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a> bạn đã thấy key lệch như <code>"GUEST"</code> hay <code>"SHOP-FLASH"</code> làm phình lag ở một partition. Khi vận hành cụm production thật, bán kính sát thương của partition nóng còn rộng hơn nhiều so với một consumer chậm: vì Kafka gắn liền tính toán và lưu trữ trên từng đĩa broker (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Bài 10.1</a>), một partition nóng sẽ đổ hàng gigabyte tệp segment lên <strong>đĩa của đúng một broker</strong>. Trong lúc mức dùng đĩa trung bình toàn cụm trông rất đẹp ở 38%, đúng broker đó phi thẳng lên 100%, sập cứng vì <code>IOException</code> / <code>no space left on device</code>, và kéo <strong>toàn bộ các partition lành không liên quan nằm chung máy đó</strong> rơi vào trạng thái thiếu bản sao (URP — Under-Replicated Partitions)!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Key producer</span><span class="lz-v">Key quá thô như <code>campusId="UNIV-A8"</code> (chiếm 82% sinh viên) băm tất định vào duy nhất một partition (vd <code>P4</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Consumer group</span><span class="lz-v">Vì 1 partition = tối đa 1 consumer trong nhóm, Consumer #4 chạm trần 100% CPU và dồn lag khổng lồ trong khi 5 consumer còn lại nhàn rỗi. Tăng thêm pod #7..#12 hoàn toàn vô tác dụng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Đĩa broker</span><span class="lz-v">Broker <code>B1</code> (chứa <code>P4</code>) gánh lượng byte/giây gấp 5 lần <code>B0</code> và <code>B2</code>. Thời hạn lưu trữ (retention) chưa tới hạn xoá nên <code>B1</code> đầy 100% đĩa rồi sập tiến trình.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · URP vạ lây</span><span class="lz-v">Các partition lành nằm chung <code>B1</code> (như <code>P1</code>) lập tức mất 1 bản sao và báo <code>URP &gt; 0</code> — kéo cả các đội khác vào sự cố dù lỗi xuất phát từ một key sai.</span></div>
</div>

<p><strong>Demo 3 — Mô phỏng chạy thật (kịch bản giả định cụm IoT &amp; đặt phòng LabFlow):</strong> Chạy tệp <code>chay/kafka-10-2-su-co/03-mo-phong-partition-nong-va-hieu-ung-domino.mjs</code>. Chú ý tổng lưu lượng vào chỉ là <code>300</code> sự kiện/nhịp — NHỎ HƠN HẲN tổng năng lực đọc của cụm (<code>6 × 70 = 420</code> sự kiện/nhịp). Thế nhưng hãy xem điều gì xảy ra khi 82% sự kiện dùng chung key <code>campus:UNIV-A8</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-2-su-co/03-mo-phong-partition-nong-va-hieu-ung-domino.mjs (trích phần cốt lõi)</span>
<span class="tok-comment">// Chạy thật: node chay/kafka-10-2-su-co/03-mo-phong-partition-nong-va-hieu-ung-domino.mjs</span>
const PARTITIONS = 6;
const BROKERS = 3; <span class="tok-comment">// B0: P0,P3 | B1: P1,P4 | B2: P2,P5</span>
const BROKER_DISK_LIMIT_MB = 900;
const HOT_SHARE_PCT = Number(process.env.HOT_SHARE_PCT ?? 82);
const SALT_BUCKETS = Number(process.env.SALT_BUCKETS ?? 6);

<span class="tok-comment">// Sửa gốc: ghép key mịn hơn + rắc muối (salting) chia đều campus nóng ra SALT_BUCKETS xô</span>
const p = mode === 'skew'
  ? hotPartFixed
  : hashKey(&#96;campus:UNIV-A8#slot-&#36;{i % SALT_BUCKETS}&#96;);</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mô phỏng Sự cố #4: Partition nóng -&gt; Cạn đĩa Broker &amp; Hiệu ứng Domino ===
Đề bài: 10 nhịp × 300 sự kiện/nhịp (tổng tải &lt; năng lực cụm 420/nhịp), trần đĩa=900MB/broker

[Kịch bản A — Key lệch campusId="UNIV-A8" (6 consumer)]
  cau_hinh    : consumers=6 (hoat_dong=6, ngoi_choi=0), mode=skew, hot_share=82%
  phan_bo     : P0=110 P1=40 P2=70 P3=110 P4=2560 P5=110 | do_lech(max/avg)=5.12x
  dia_broker  : B0:99MB B1:936MB(SAP!) B2:81MB (tran=900MB, dinh=936.0MB)
  domino      : broker_sap=B1 tai nhip 8 | partition_lanh_bi_URP=1 | lag_dinh_1P=1860
  lag_cuoi    : P0:0 P1:0 P2:0 P3:0 P4:1860 P5:0

[Kịch bản B — Bẫy chữa vội: tăng nóng consumer lên 12 (&gt; 6 partition) mà không đổi key]
  cau_hinh    : consumers=12 (hoat_dong=6, ngoi_choi=6), mode=skew, hot_share=82%
  phan_bo     : P0=110 P1=40 P2=70 P3=110 P4=2560 P5=110 | do_lech(max/avg)=5.12x
  dia_broker  : B0:99MB B1:936MB(SAP!) B2:81MB (tran=900MB, dinh=936.0MB)
  domino      : broker_sap=B1 tai nhip 8 | partition_lanh_bi_URP=1 | lag_dinh_1P=1860
  lag_cuoi    : P0:0 P1:0 P2:0 P3:0 P4:1860 P5:0

[Kịch bản C — Sửa gốc: tách key hạt mịn + Salting (6 xô) trên 6 consumer]
  cau_hinh    : consumers=6 (hoat_dong=6, ngoi_choi=0), mode=salted, hot_share=82%
  phan_bo     : P0=520 P1=450 P2=480 P3=520 P4=510 P5=520 | do_lech(max/avg)=1.04x
  dia_broker  : B0:468MB B1:432MB B2:450MB (tran=900MB, dinh=468.0MB)
  domino      : broker_sap=KHONG | partition_lanh_bi_URP=0 | lag_dinh_1P=0
  lag_cuoi    : P0:0 P1:0 P2:0 P3:0 P4:0 P5:0</div>

<p>Những con số này tách bạch rạch ròi giữa "chữa ngọn" và "chữa gốc":</p>
<ul>
  <li>Ở Kịch bản A, dù năng lực cụm (<code>420/nhịp</code>) dư sức gánh tổng lưu lượng (<code>300/nhịp</code>), riêng <code>P4</code> ôm <strong>2.560</strong> sự kiện (lệch <code>5,12x</code> so với trung bình), đánh sập Broker <code>B1</code> ngay nhịp 8 (<code>936 MB &gt; 900 MB</code>), làm vạ lây partition lành <code>P1</code> vào URP, và để lại <code>1.860</code> lag trên <code>P4</code> trong khi <code>B0</code> (<code>99 MB</code>) và <code>B2</code> (<code>81 MB</code>) còn trống thênh thang.</li>
  <li>Ở Kịch bản B, hoảng loạn tăng gấp đôi consumer từ <code>6</code> lên <code>12</code> chỉ tạo ra <strong>6 pod ngồi chơi</strong> và cho ra <strong>y hệt vụ sập và <code>1.860</code> lag</strong> — không bớt dù chỉ 1 sự kiện.</li>
  <li>Ở Kịch bản C, rải campus nóng bằng key hạt mịn hơn (<code>campusId:deviceId</code> hoặc rắc muối 6 xô khi không cần thứ tự tuyệt đối toàn campus) kéo độ lệch từ <code>5,12x</code> xuống <code>1,04x</code>, chia đĩa đều trên cả 3 broker (<code>432–468 MB</code>), không sập broker nào (<code>broker_sap=KHONG</code>, <code>URP=0</code>) và lag về <code>0</code>. Lưu ý: mô phỏng dùng hàm băm FNV cục bộ chỉ để minh hoạ độ lệch và cân bằng — nhớ từ <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a> rằng client Java/KafkaJS 2.x thật dùng <code>murmur2</code>, không suy số thứ tự partition trên Kafka thật từ mô phỏng.</li>
</ul>
<p><strong>Nguyên tắc cô lập bán kính sát thương ngoài đời thật (Cloudflare, 19/07/2022):</strong> Trong bài blog chính thức <a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">"Using Apache Kafka to process 1 trillion inter-service messages"</a>, Cloudflare cho biết họ vận hành Kafka từ năm 2014 bằng <strong>14 cụm Kafka riêng (~330 node)</strong> trải nhiều trung tâm dữ liệu thay vì nhồi hết vào một cụm khổng lồ — nhờ đó một topic nóng hay một luồng hỏng không thể làm tràn đĩa kéo sập các đường ống trọng yếu khác.</p>

<h3>5. Quy trình chẩn đoán 5 phút đầu (War-Room Triage), lệnh CLI Kafka 4.x và cấu hình chống sự cố thật</h3>
<p>Khi cảnh báo dựng bạn dậy lúc 02:15 sáng, ĐỪNG vội khởi động lại broker hay sửa bừa cấu hình. Hãy đi đúng 5 bước sàng lọc (triage) này để gọi đúng tên sự cố trong vòng 5 phút:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phút 1</span><span class="lz-t">Kiểm cụm &amp; đĩa broker</span><span class="lz-d">Chạy lệnh kiểm URP, KRaft quorum và dung lượng log-dirs trước. Đĩa đầy hoặc broker chết sẽ tạo triệu chứng lag giả khắp nơi.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 2</span><span class="lz-t">Kiểm lag &amp; độ lệch từng partition</span><span class="lz-d">Xem <code>LAG</code> và <code>CURRENT-OFFSET</code> của TỪNG partition (không nhìn tổng). Có phải 1 partition đứng im còn 5 cái kia bằng 0? (Poison pill hoặc Partition nóng.)</span></div>
  <div class="lz-step"><span class="lz-k">Phút 3</span><span class="lz-t">Kiểm trạng thái nhóm &amp; rebalance</span><span class="lz-d">Xem consumer group đang <code>Stable</code> hay kẹt lặp ở <code>PreparingRebalance</code> / <code>CompletingRebalance</code>; đối chiếu log <code>CommitFailedException</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 4</span><span class="lz-t">Soát rào chắn độ bền</span><span class="lz-d">Kiểm <code>min.insync.replicas</code>, <code>unclean.leader.election.enable</code> và <code>acks</code> trước khi đụng tới bất kỳ thao tác restart hay chuyển leader nào.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 5</span><span class="lz-t">Cầm máu trước, vá gốc sau</span><span class="lz-d">Tạm nới <code>retention.ms</code> nếu lag sắp chạm hạn xoá; cô lập poison pill sang DLT; vá cấu hình/key qua GitOps — tuyệt đối không bật bầu leader không sạch bừa bãi.</span></div>
</div>

<p><strong>Chuỗi lệnh CLI chẩn đoán Apache Kafka 4.x thật</strong> <em>(không chạy trong bài — cần broker Kafka ở máy bạn, dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>; hành vi tương đương đã chạy ở 3 mô phỏng phía trên)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Kiểm partition thiếu bản sao (URP) hoặc mất hoàn toàn (Offline) — dấu hiệu broker sập/đầy đĩa</span>
kafka-topics.sh --bootstrap-server localhost:9092 --describe --under-replicated-partitions
kafka-topics.sh --bootstrap-server localhost:9092 --describe --unavailable-partitions

<span class="tok-comment"># 2. Kiểm sức khoẻ KRaft controller quorum (Kafka 4.x đã bỏ ZooKeeper)</span>
kafka-metadata-quorum.sh --bootstrap-server localhost:9092 describe --status

<span class="tok-comment"># 3. Bắt quả tang Partition nóng bằng dung lượng byte từng partition trên mỗi broker</span>
kafka-log-dirs.sh --bootstrap-server localhost:9092 --describe --topic-list labflow.telemetry

<span class="tok-comment"># 4. Soi CURRENT-OFFSET, LOG-END-OFFSET, LAG và CONSUMER-ID theo từng partition</span>
<span class="tok-comment"># Chạy 2 lần cách nhau 15 giây: nếu CURRENT-OFFSET đứng im khi LAG &gt; 0 =&gt; partition đó đã kẹt!</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group labflow-notify-cg

<span class="tok-comment"># 5. Phát hiện Bão Rebalance (soi cột STATE: Stable hay PreparingRebalance và số thành viên)</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group labflow-notify-cg --state

<span class="tok-comment"># 6. Kiểm cấu hình độ bền + lệnh cầm máu tạm nới retention.ms lên 14 ngày để không bị xoá tin khi lag</span>
kafka-configs.sh --bootstrap-server localhost:9092 --entity-type topics --entity-name labflow.penalties --describe
kafka-configs.sh --bootstrap-server localhost:9092 --entity-type topics --entity-name labflow.notifications --alter --add-config retention.ms=1209600000</code></pre>

<p>Khi chạy <code>kafka-consumer-groups.sh --describe</code> trên broker máy bạn, đọc bảng kết quả từ trái sang phải theo các cột: <code>GROUP</code>, <code>TOPIC</code>, <code>PARTITION</code>, <code>CURRENT-OFFSET</code>, <code>LOG-END-OFFSET</code>, <code>LAG</code>, <code>CONSUMER-ID</code>, <code>HOST</code> và <code>CLIENT-ID</code>. Chạy lặp hai lần cách nhau 15 giây giúp bạn phân biệt ngay trong nửa phút xem partition đang đọc chậm (thiếu năng lực/đích chậm) hay kẹt cứng không nhúc nhích (poison pill hoặc deadlock — đúng cách phát hiện tiến triển offset của Cloudflare).</p>

<p><strong>Cấu hình phòng thủ thật trên Spring Boot (Java)</strong> gom đủ cả bốn lớp bảo vệ (<code>acks=all</code>, giới hạn <code>max.poll.records</code>, rebalance hợp tác/KIP-848, commit tay sau xử lý/DLT — <em>không chạy trong bài; cần broker Kafka và runtime Spring Kafka</em>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># application.yml — Spring Boot + Spring for Apache Kafka (gia cố cho Kafka 4.x)</span>
spring:
  kafka:
    bootstrap-servers: kafka-1:9092,kafka-2:9092,kafka-3:9092
    producer:
      acks: all                           <span class="tok-comment"># Tuyệt đối không hạ về 1 cho topic tiền/đơn hàng</span>
      retries: 2147483647                 <span class="tok-comment"># Chặn thử lại bằng delivery.timeout.ms, không đếm số lần</span>
      properties:
        enable.idempotence: true          <span class="tok-comment"># Mặc định Kafka 4.x; chặn bản ghi trùng khi retry</span>
        delivery.timeout.ms: 120000       <span class="tok-comment"># Luôn &gt;= linger.ms + request.timeout.ms</span>
        linger.ms: 5                      <span class="tok-comment"># Mặc định 5 từ Kafka 4.0</span>
    consumer:
      group-id: labflow-notify-cg
      enable-auto-commit: false           <span class="tok-comment"># Commit tay SAU KHI xử lý xong hoặc đẩy DLT</span>
      auto-offset-reset: earliest
      max-poll-records: 50                <span class="tok-comment"># Giữ 50 * độ_trễ_xấu_nhất &lt;&lt; max.poll.interval.ms</span>
      properties:
        max.poll.interval.ms: 300000      <span class="tok-comment"># Trần 5 phút giữa hai lần poll()</span>
        session.timeout.ms: 45000         <span class="tok-comment"># Cửa sổ heartbeat (chỉ dùng cho giao thức nhóm classic)</span>
        isolation.level: read_committed   <span class="tok-comment"># Bắt buộc nếu producer dùng Kafka transaction</span>
        partition.assignment.strategy: org.apache.kafka.clients.consumer.CooperativeStickyAssignor
        <span class="tok-comment"># Trên Kafka 4.0+, có thể chuyển sang group.protocol: consumer (KIP-848) và bỏ CẢ</span>
        <span class="tok-comment"># partition.assignment.strategy lẫn session.timeout.ms ở phía client</span>
        <span class="tok-comment"># (nếu cần chỉnh session timeout, cấu hình trên broker qua group.consumer.session.timeout.ms)</span>
    listener:
      ack-mode: MANUAL_IMMEDIATE
      concurrency: 6                      <span class="tok-comment"># Khớp số partition; không đặt vượt tổng số partition</span></code></pre>

<p><strong>Khung Producer &amp; Consumer phòng thủ thật trên Node.js (TypeScript / KafkaJS)</strong> — nhớ lưu ý ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>: dự án mới dùng <a href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener"><code>@confluentinc/kafka-javascript</code></a> của Confluent (bọc <code>librdkafka</code>, có API tương thích KafkaJS) <em>(không chạy trong bài; cần broker Kafka và gói thư viện client)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// labflow-hardened-worker.ts — Khung Node.js / KafkaJS gia cố chống 4 sự cố kinh điển</span>
import { Kafka, Partitioners } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-notify-worker',
  brokers: ['kafka-1:9092', 'kafka-2:9092', 'kafka-3:9092'],
});

<span class="tok-comment">// 1. Producer bền vững: acks=-1 (all) + idempotent + key ghép mịn tránh partition nóng</span>
const producer = kafka.producer({
  createPartitioner: Partitioners.DefaultPartitioner,
  idempotent: true,        <span class="tok-comment">// Tính năng experimental ở KafkaJS — đối chiếu kafka.js.org</span>
  maxInFlightRequests: 1,  <span class="tok-comment">// Chế độ idempotent của KafkaJS yêu cầu 1 (ngưỡng &lt;= 5 chỉ áp dụng cho Java KafkaProducer)</span>
});

export async function publishTelemetry(campusId: string, deviceId: string, payload: object) {
  <span class="tok-comment">// Dùng key ghép mịn thay vì campusId thô để 1 partition không làm sập đĩa 1 broker</span>
  const key = &#96;&#36;{campusId}:&#36;{deviceId}&#96;;
  await producer.send({
    topic: 'labflow.telemetry',
    acks: -1, <span class="tok-comment">// Ép acks=all để broker thực thi đúng min.insync.replicas=2</span>
    messages: [{ key, value: JSON.stringify(payload) }],
  });
}

<span class="tok-comment">// 2. Consumer chống bão rebalance: gọi heartbeat() trong eachBatch, đặt timeout chặt, đẩy poison pill sang DLT</span>
const consumer = kafka.consumer({
  groupId: 'labflow-notify-cg',
  sessionTimeout: 45_000,
  heartbeatInterval: 3_000,
  rebalanceTimeout: 60_000,
});

export async function startConsumer() {
  await producer.connect(); <span class="tok-comment">// Kết nối producer lúc khởi tạo trước khi gửi DLT/telemetry</span>
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.notifications', fromBeginning: false });
  await consumer.run({
    autoCommit: false,
    eachBatchAutoResolve: false,
    eachBatch: async ({ batch, resolveOffset, heartbeat, isRunning, isStale }) =&gt; {
      let lastResolvedOffset: string | null = null;
      for (const message of batch.messages) {
        if (!isRunning() || isStale()) break;
        try {
          <span class="tok-comment">// Chặn treo vô hạn khi gọi DB/API ngoài (vd AbortSignal.timeout(3000))</span>
          await processWithTimeout(message.value?.toString() ?? '', 3_000);
        } catch (err) {
          <span class="tok-comment">// Đẩy tin độc sang DLT thay vì retry vô tận làm đóng băng cả partition</span>
          await producer.send({
            topic: 'labflow.notifications.dlt',
            acks: -1,
            messages: [{ key: message.key, value: message.value, headers: { error: String(err) } }],
          });
        }
        resolveOffset(message.offset);
        lastResolvedOffset = message.offset;
        await heartbeat(); <span class="tok-comment">// KafkaJS không có luồng heartbeat nền — phải gọi tường minh!</span>
      }
      <span class="tok-comment">// Khi autoCommit: false, gọi commitOffsetsIfNecessary() không tham số sẽ không commit gì;</span>
      <span class="tok-comment">// commit tường minh offset kế tiếp tại đây (kể cả khi break sớm do !isRunning() || isStale())</span>
      if (lastResolvedOffset !== null) {
        await consumer.commitOffsets([{
          topic: batch.topic,
          partition: batch.partition,
          offset: (BigInt(lastResolvedOffset) + 1n).toString(),
        }]);
      }
    },
  });
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ canh tổng consumer lag (<code>sum</code>) và đặt liveness probe chỉ kiểm cổng TCP.</strong> Nếu <code>P0</code> kẹt cứng poison pill ở mức 500 bản ghi trong khi <code>P1..P5</code> đều bằng <code>0</code>, lag trung bình cả nhóm chỉ là 83 — dễ dàng lọt qua ngưỡng cảnh báo tĩnh cẩu thả. Tệ hơn, nếu liveness probe trên Kubernetes chỉ gọi <code>/health</code> hoặc xem còn nối TCP tới broker, một consumer bị deadlock vẫn báo "200 OK" suốt nhiều tiếng (đúng lỗi Cloudflare đã khắc phục tháng 01/2023). Hãy luôn đặt cảnh báo trên <strong>lag từng partition</strong> VÀ <strong>thời gian đứng im của committed offset</strong> (<code>delta(committed_offset) == 0</code> trong khi <code>lag &gt; 0</code>) như đã học ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a>.</p></div>

<h3>6. "Nếu… thì sao", bài học từ Cloudflare và góc kẻ xấu</h3>
<p>Thử sức phản xạ trực sự cố của bạn qua bốn tình huống "nếu… thì sao" rất hay gặp ngoài đời:</p>
<ul>
  <li><strong>Nếu lag cứ phình mãi và sắp chạm hạn lưu trữ <code>retention.ms</code> (mặc định 7 ngày = <code>604800000</code> ms) thì sao?</strong> Kafka xoá segment quá hạn bất kể consumer đã đọc tới đó hay chưa! Khi bị xoá, các bản ghi đó mất vĩnh viễn và consumer bị nhảy cóc qua khoảng trống (mất dữ liệu âm thầm). <em>Cầm máu ngay:</em> dùng <code>kafka-configs.sh</code> tạm nới <code>retention.ms</code> (nếu đĩa broker còn dư) để câu giờ sửa consumer.</li>
  <li><strong>Nếu consumer vừa ghi xong vào PostgreSQL thì đúng lúc đó bị đá do rebalance trước khi kịp commit offset thì sao?</strong> Consumer kế tiếp sẽ đọc lại đúng bản ghi đó và ghi thêm lần nữa. Đó là lý do <code>acks=all</code> một mình không bao giờ đủ — mọi consumer có tác dụng phụ ra ngoài BẮT BUỘC phải idempotent (chạy nhiều lần ra một kết quả) bằng khoá chống trùng <code>UNIQUE</code> trong PostgreSQL (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</li>
  <li><strong>Nếu trên Grafana vừa thấy <code>URP &gt; 0</code> vừa thấy consumer lag tăng vọt cùng lúc thì sửa cái nào trước?</strong> Luôn cứu cụm broker trước (kiểm đĩa đầy, mạng, broker chết, KRaft quorum). Consumer chỉ đọc được tới High Watermark và kéo dữ liệu từ leader; khởi động lại pod consumer khi broker đang ngắc ngoải chỉ đổ thêm bão rebalance lên cụm đang bệnh.</li>
  <li><strong>Nếu một khách hàng VIP gây partition nóng đúng giờ flash sale mà 2 tiếng nữa mới deploy kịp bản sửa producer thì sao?</strong> Cô lập khẩn cấp ở lớp biên: giới hạn tốc độ (rate limit) hoặc cắt bớt sự kiện telemetry không thiết yếu của key đó ở API gateway, tạm giải phóng đĩa bằng cách rút ngắn retention của các topic log phụ nằm chung broker, rồi sau đó mới di trú khách lớn sang topic riêng (bulkhead) hoặc key ghép mịn.</li>
</ul>


<div class="callout danger"><p><strong>Góc kẻ xấu (các kịch bản giả định — không gán cho công ty cụ thể nào):</strong> Một kẻ tấn công hiểu bốn điểm yếu này không cần chiếm quyền root vẫn có thể đánh sập hệ thống backend dùng Kafka của bạn:</p>
<ul>
  <li><strong>Kịch bản 1 — Tấn công khuếch đại bão rebalance bằng Poison Pill (giả định):</strong> Kẻ xấu gửi đúng một request chứa payload dị dạng (JSON lồng sâu bất thường, chuỗi sai mã hoá hoặc kích hoạt truy vấn chậm 15 giây) qua API công khai ghi vào Kafka. Nếu consumer thiếu kiểm schema chặt, thiếu timeout và không có DLT, MỘT request đó khoá cứng partition, đẩy thời gian xử lý lô vượt <code>max.poll.interval.ms</code> và gây bão rebalance liên hoàn khắp nhóm consumer. <em>Cách phòng:</em> kiểm chặt schema ngay ở API biên trước khi produce (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>), ép timeout cứng cho từng bản ghi, và đẩy tin lỗi sang DLT sau số lần thử giới hạn.</li>
  <li><strong>Kịch bản 2 — Tấn công cạn đĩa broker bằng Hot-Key DoS (giả định):</strong> Kẻ xấu xả hàng loạt sự kiện gắn cùng một key công khai (vd khách vãng lai <code>"GUEST"</code> hoặc một mã cửa hàng giả) để ép 100% lưu lượng tấn công đổ vào đúng 1 partition và 1 đĩa broker, làm sập broker đó rồi kéo chết vạ lây các khách hàng lành nằm chung máy. <em>Cách phòng:</em> giới hạn tốc độ theo người dùng/IP ở lớp API, bật hạn mức băng thông client của Kafka (<code>producer_byte_rate</code>), tuyệt đối không gom khách ẩn danh vào một chuỗi key cố định như <code>"GUEST"</code> (dùng <code>key=null</code> hoặc key ghép), và đặt cảnh báo đĩa broker sớm từ dưới ngưỡng 80%.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội kỹ sư có kinh nghiệm không trông chờ vào những màn "cứu hoả anh hùng" lúc 03:00 sáng. Họ đóng cứng hàng rào chặn cả bốn sự cố ngay vào công cụ và quy trình hằng ngày:</p>
<ul>
  <li><strong>Khoá cấu hình topic &amp; độ bền bằng GitOps (Terraform / CI):</strong> Không ai bấm tay tạo hay sửa topic production trên giao diện web. Cấu hình topic nằm trong Git; bước kiểm tra CI tự động từ chối mọi topic quan trọng có <code>replication.factor &lt; 3</code>, <code>min.insync.replicas &lt; 2</code> hay <code>unclean.leader.election.enable=true</code>, đồng thời quét mã nguồn chặn <code>acks=1</code>/<code>acks=0</code> trên dịch vụ thanh toán và đơn hàng.</li>
  <li><strong>Gắn link runbook ngay trong tin nhắn cảnh báo &amp; rõ chủ sở hữu topic:</strong> Mỗi topic đều ghi rõ đội chịu trách nhiệm và đường dẫn tới runbook 1 trang ngay trong cảnh báo Grafana/Alertmanager — chép sẵn đúng lệnh <code>kafka-consumer-groups.sh</code> và <code>kafka-log-dirs.sh</code> để kỹ sư trực đêm (kể cả junior) không phải mò cú pháp lúc 02:15 sáng.</li>
  <li><strong>Diễn tập sự cố (GameDay / Chaos Drill) trước mùa cao điểm:</strong> Trước ngày sale lớn (11.11 hay mở đăng ký tín chỉ), đội vận hành cố tình tắt 1 broker staging, tiêm độ trễ 1.500 ms vào CSDL đích và bơm thử 1 poison pill để chứng minh <code>acks=all</code> không mất tin, DLT bắt gọn tin lỗi và Cooperative rebalance giữ các partition lành chạy mượt.</li>
  <li><strong>Test tích hợp tự động bằng Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>):</strong> Bộ test CI kiểm chứng tường minh rằng bản ghi hỏng rơi đúng sang topic <code>.dlt</code> và gửi trùng bản ghi không làm trừ tiền hai lần trong PostgreSQL.</li>
  <li><strong>Viết postmortem không đổ lỗi (<a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debug 11.3</a>):</strong> Sau mỗi sự cố đều có dòng thời gian, nguyên nhân gốc và hạng mục phòng ngừa bằng máy (thêm luật linter hoặc cảnh báo đĩa) thay vì quy trách nhiệm cá nhân.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Consumer lag của topic thông báo đơn hàng vừa vọt từ 10 lên 50.000. Ba việc đầu tiên em kiểm tra là gì?"</strong>
    <br><em>Trả lời mẫu:</em> Một là soi <strong>lag từng partition</strong> (<code>kafka-consumer-groups.sh --describe</code>) để xem cả 6 partition cùng tăng (nổ tải hoặc DB/API đích chậm) hay chỉ 1 partition đứng im (poison pill hoặc key nóng). Hai là chạy lặp lại sau 15 giây xem <code>CURRENT-OFFSET</code> có nhích lên không và nhóm có đang kẹt rebalance (<code>--state</code>) không. Ba là đọc log lỗi consumer và kiểm sức khoẻ broker (URP/đĩa) trước khi đổi số pod.
    <br><em>Câu đào sâu "vì sao":</em> "Sao không scale ngay từ 6 lên 12 pod consumer cho nhanh?" → Vì mỗi partition chỉ giao cho tối đa 1 consumer trong cùng nhóm; trên topic 6 partition thì pod 7–12 sẽ ngồi chơi hoàn toàn, không tăng thêm năng lực.
    <br><em>Lỗi hay gặp:</em> Đáp vội "restart broker Kafka" hoặc "tăng gấp đôi container consumer" mà chưa kiểm số partition và lag từng partition.</li>
  <li><strong>[Junior] "Consumer group liên tục ném <code>CommitFailedException</code> và thông lượng tụt về 0 dù pod vẫn sống và CPU không sập. Chuyện gì đang xảy ra?"</strong>
    <br><em>Trả lời mẫu:</em> Đó là <strong>Bão Rebalance (Rebalance Storm)</strong> do thời gian xử lý một lô vượt <code>max.poll.interval.ms</code> (mặc định 300 giây). Dù luồng heartbeat vẫn giữ phiên sống, việc không kịp quay lại gọi <code>poll()</code> khiến consumer bị đá; lúc xử lý xong định commit thì generation đã cũ nên nổ <code>CommitFailedException</code> và cả lô bị giao lại cho consumer khác lặp vòng. Cách sửa: giảm <code>max.poll.records</code>, đặt timeout cho lệnh gọi DB/API, đẩy poison pill sang DLT, và dùng <code>CooperativeStickyAssignor</code> hoặc KIP-848 (<code>group.protocol=consumer</code>).
    <br><em>Câu đào sâu "vì sao":</em> "Sao không tăng <code>max.poll.interval.ms</code> lên 1 tiếng cho khỏi bị đá?" → Vì nếu một consumer bị treo thật, Kafka phải đợi tròn 1 tiếng mới thu hồi partition giao người khác, biến lỗi nhỏ thành 1 tiếng mất dịch vụ trên partition đó.
    <br><em>Lỗi hay gặp:</em> Nhầm giữa <code>session.timeout.ms</code> (đồng hồ heartbeat) với <code>max.poll.interval.ms</code> (đồng hồ vòng lặp xử lý <code>poll()</code>).</li>
  <li><strong>[1–2 năm] "Cụm đặt sẵn <code>RF=3</code> và <code>min.insync.replicas=2</code> cho topic thanh toán, vậy mà mới hỏng đĩa 1 broker đã mất 7 giao dịch đã báo thành công. Vì sao lại thế?"</strong>
    <br><em>Trả lời mẫu:</em> Phải kiểm ngay tham số <code>acks</code> phía producer! <code>min.insync.replicas</code> chỉ chặn lượt ghi khi producer gửi bằng <code>acks=all</code>. Nếu một dịch vụ cũ đặt <code>acks=1</code>, leader ghi xong cục bộ là trả ACK ngay; leader sập trước khi follower kịp chép đuôi thì follower lên làm leader mới ở High Watermark, còn leader cũ lúc sống lại sẽ cắt đuôi 7 bản ghi chưa nhân bản — mất âm thầm với 0 lỗi ở producer.
    <br><em>Câu đào sâu "vì sao":</em> "Nếu 2 broker chết cùng lúc làm partition OFFLINE thì có nên bật <code>unclean.leader.election.enable=true</code> không?" → Tuyệt đối không với dữ liệu tiền/đơn hàng; bật lên sẽ đưa bản sao chậm lên làm leader, xoá vĩnh viễn dữ liệu đã commit và ghi đè lên các số offset cũ. Giữ <code>false</code>, để app nhận lỗi rõ rồi lưu ở Outbox, chờ một broker còn đủ dữ liệu đã commit sống lại. Có ELR (mặc định ở cụm mới từ 4.1) thì Kafka tự bầu bản sao như vậy, kể cả khi nó đã rời ISR.
    <br><em>Lỗi hay gặp:</em> Nghĩ rằng đặt <code>min.insync.replicas=2</code> trên broker là tự động ép được producer dùng <code>acks=all</code>.</li>
  <li><strong>[3+ năm] "Một gian hàng VIP đổ 80% sự kiện vào đêm flash sale gây partition nóng, sắp làm đầy đĩa 1 broker và kéo sập các partition lành khác. Bạn xử lý khẩn cấp trước mắt VÀ thiết kế lại dài hạn thế nào?"</strong>
    <br><em>Trả lời mẫu:</em> Trước mắt: xác nhận độ lệch dung lượng bằng <code>kafka-log-dirs.sh</code>, giữ broker không chạm 100% đĩa (tạm rút ngắn retention các topic log không quan trọng trên broker đó hoặc mở rộng volume), và rate-limit/cắt bớt sự kiện phụ của key nóng tại API gateway. Dài hạn: nếu không cần thứ tự chặt toàn gian hàng thì đổi sang key ghép mịn (<code>merchantId:orderId</code>) hoặc rắc muối (<code>merchantId#0..K-1</code>); nếu BẮT BUỘC giữ thứ tự cho khách "cá voi" thì tách sang topic/cụm cô lập riêng (bulkhead — giống cách Cloudflare tách 14 cụm) kèm client quota trên broker.
    <br><em>Câu đào sâu "vì sao":</em> "Tăng topic từ 6 lên 24 partition có hết nóng không?" → Không! Tăng partition vừa làm đổi ánh xạ băm (phá thứ tự đơn đang chạy), vừa không tự chia lại dữ liệu cũ, VÀ 100% bản ghi mang cùng key <code>merchantId="VIP-1"</code> vẫn rơi vào ĐÚNG 1 partition duy nhất!
    <br><em>Lỗi hay gặp:</em> Tưởng tăng số partition sẽ chia nhỏ được tải của một key duy nhất.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tìm điểm gãy kích hoạt bão rebalance (Demo 1):</strong> Chạy mặc định <code>node chay/kafka-10-2-su-co/01-mo-phong-lag-phinh-va-bao-rebalance.mjs</code> (<code>1200ms</code> → nổ 4 bão rebalance, 5.550 lượt chạy trùng), sau đó hạ độ trễ đích xuống: <code>DOWNSTREAM_MS=400 MAX_POLL_RECORDS=500 CONSUMERS=3 node chay/kafka-10-2-su-co/01-mo-phong-lag-phinh-va-bao-rebalance.mjs</code>. Đối chiếu vì sao <code>bao_rebalance</code> về <code>0</code> khi <code>500 × 400ms = 200.000ms &lt; 300.000ms</code> — nhưng Kịch bản B VẪN kẹt cứng <code>P0:505</code> vì poison pill!</li>
    <li><strong>Đo vùng mất dữ liệu khi follower trễ sâu hơn (Demo 2):</strong> Chạy <code>FOLLOWER_LAG=12 UNCLEAN_LAG=18 node chay/kafka-10-2-su-co/02-mo-phong-mat-du-lieu-acks-1-va-unclean.mjs</code>. Quan sát mức mất âm thầm ở 3A tăng lên <code>12</code> bản ghi (<code>600.000 VND</code>), mất vĩnh viễn ở 3C lên <code>18</code> bản ghi (<code>900.000 VND</code>) kèm ghi đè offset <code>22..26</code>, trong khi 3B vẫn mất âm thầm đúng <code>0</code> bản ghi.</li>
    <li><strong>Chỉnh số xô salting chống sập đĩa broker (Demo 3):</strong> Chạy <code>HOT_SHARE_PCT=60 SALT_BUCKETS=3 node chay/kafka-10-2-su-co/03-mo-phong-partition-nong-va-hieu-ung-domino.mjs</code>. So sánh <code>SALT_BUCKETS=3</code> (độ lệch <code>1.68x</code>, B1 sống an toàn ở <code>414MB</code>, còn dư chút lag <code>P2:60 P3:140 P4:140</code>) với mặc định <code>SALT_BUCKETS=6</code> (độ lệch <code>1.04x</code>, lag sạch <code>0</code>).</li>
    <li><strong>Soạn Runbook sự cố 1 trang cho dự án LabFlow (chuẩn bị cho <a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10.5</a>):</strong> Viết một bảng checklist ngắn cho 3 topic cốt lõi của LabFlow (<code>labflow.bookings</code>, <code>labflow.penalties</code>, <code>labflow.telemetry</code>): ứng với mỗi sự cố trong 4 sự cố kinh điển, ghi rõ (a) chỉ số cảnh báo, (b) 2 lệnh CLI chạy trong 3 phút đầu, và (c) 1 thao tác chữa vội bị CẤM lúc 03:00 sáng.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bạn đã tự chạy đủ cả 3 script với cấu hình mặc định lẫn biến môi trường tuỳ biến, tái hiện được <code>bao_rebalance=0</code> ở <code>DOWNSTREAM_MS=400</code>, kiểm chứng <code>MAT AM THAM=12</code> so với <code>0</code> ở Demo 2, thấy <code>broker_sap=KHONG</code> nhờ salting ở Demo 3, và lưu xong Runbook sự cố 1 trang của LabFlow cho <a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10.5</a> (bài tiếp theo: <a href="/courses/kafka/learn?lessonSlug=kafka-10-3-system-design">Bài 10.3 — Kafka trong phỏng vấn thiết kế hệ thống</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">Bài 10.4 — Câu hỏi phỏng vấn về Kafka</a>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cascading failure (Sập dây chuyền)</span><span class="v">Hiệu ứng domino khi một điểm chậm cục bộ (key nóng hay DB chậm) khuếch đại retry và rebalance làm sập cả đường ống.</span></div>
  <div class="kv"><span class="k">Rebalance storm (Bão chia lại partition)</span><span class="v">Vòng lặp liên hồi gồm đá consumer, nổ <code>CommitFailedException</code> và chia lại partition làm dừng tiến độ trong khi đốt CPU xử lý trùng.</span></div>
  <div class="kv"><span class="k">Poison pill (Bản ghi độc)</span><span class="v">Một bản ghi không thể xử lý (sai định dạng hoặc gây lỗi cứng) làm kẹt vĩnh viễn cả partition nếu không tách sang Dead-Letter Topic (DLT).</span></div>
  <div class="kv"><span class="k">Leader Epoch truncation (Cắt đuôi theo kỷ nguyên leader)</span><span class="v">Cơ chế broker leader cũ lúc sống lại cắt bỏ các bản ghi chưa kịp nhân bản sang High Watermark của leader mới.</span></div>
  <div class="kv"><span class="k">Unclean leader election (Bầu leader không sạch)</span><span class="v">Đưa bản sao ngoài ISR (<code>unclean.leader.election.enable=true</code>) lên làm leader để lấy lại uptime nhưng chấp nhận mất dữ liệu đã commit và lệch offset.</span></div>
  <div class="kv"><span class="k">Hot partition (Partition nóng / lệch tải)</span><span class="v">Key phân bố lệch dồn phần lớn lưu lượng vào một partition, làm quá tải một consumer và có nguy cơ đánh sập đĩa một broker.</span></div>
  <div class="kv"><span class="k">Collateral URP (Thiếu bản sao vạ lây)</span><span class="v">Các partition lành không liên quan bị rơi vào trạng thái Under-Replicated Partition vì nằm chung broker vừa sập đĩa do hàng xóm nóng.</span></div>
  <div class="kv"><span class="k">Offset-progress liveness (Kiểm sống theo tiến triển offset)</span><span class="v">Kiểm tra committed offset có thật sự tăng lên khi còn lag hay không (mẫu Cloudflare 2023), thay vì chỉ tin probe kết nối TCP.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bốn sự cố Kafka kinh điển — <strong>lag phình</strong>, <strong>bão rebalance</strong>, <strong>mất dữ liệu âm thầm vì <code>acks=1</code></strong> và <strong>partition nóng</strong> — hiếm khi đứng một mình mà thường châm ngòi cho nhau thành sập dây chuyền.</li>
  <li>Lag phình nổ thành bão rebalance ngay khoảnh khắc <code>max.poll.records × thời_gian_xử_lý &gt; max.poll.interval.ms</code>; khắc phục bằng cách hạ <code>max.poll.records</code>, đặt timeout đích chặt, cô lập poison pill sang DLT và dùng Cooperative / KIP-848 rebalance.</li>
  <li>Với <code>acks=1</code>, leader có thể trả ACK dù ISR dưới ngưỡng <code>min.insync.replicas=2</code>; hãy khoá cứng <code>acks=all</code> + <code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>unclean.leader.election.enable=false</code> kèm Outbox để lỗi luôn ồn ào thay vì mất ngầm.</li>
  <li>Partition nóng không chỉ làm chậm một consumer mà còn đánh đầy đĩa một broker rồi kéo URP vạ lây sang các partition lành; tăng consumer vượt số partition vô ích — phải đổi độ mịn key, rắc muối (khi thứ tự cho phép) hoặc tách topic cô lập.</li>
  <li>Trong 5 phút đầu phòng chiến sự: kiểm đĩa và sức khoẻ broker trước, rồi soi lag từng partition + tiến triển offset (hai lần cách nhau 15 giây), rồi soi trạng thái rebalance — và tạm nới <code>retention.ms</code> nếu lag sắp chạm hạn xoá.</li>
  <li>Đặt cảnh báo theo từng partition + offset đứng im, khoá cấu hình độ bền bằng GitOps và diễn tập sự cố trên staging thay vì chữa cháy cảm tính lúc 03:00 sáng.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka (Vận hành &amp; Bảng cấu hình)</span><span class="lc-sub">Tra cứu giá trị mặc định Kafka 4.x cho acks, min.insync.replicas, unclean.leader.election.enable và bộ lệnh quản trị CLI.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare (24/01/2023) — Tự khởi động lại consumer Kafka bị kẹt</span><span class="lc-sub">Nghiên cứu tình huống production thật về vì sao liveness probe kiểm TCP bỏ sót consumer kẹt và cách kiểm tiến triển offset/lag.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare (19/07/2022) — Xử lý hơn 1 nghìn tỉ tin nhắn với Kafka</span><span class="lc-sub">Kinh nghiệm vận hành 14 cụm Kafka cô lập (~330 node) từ năm 2014 để giới hạn bán kính sát thương khi có sự cố.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Xử lý sập dây chuyền (Addressing Cascading Failures)</span><span class="lc-sub">Tài liệu nền tảng về cách độ trễ, thử lại và cạn tài nguyên cộng hưởng thành sập toàn hệ thống cùng cách cắt vòng lặp.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Spring for Apache Kafka</span><span class="lc-sub">Hướng dẫn chính thức cấu hình DefaultErrorHandler, DeadLetterPublishingRecoverer, @RetryableTopic và chế độ commit tay.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu KafkaJS (Node.js)</span><span class="lc-sub">Tham chiếu eachBatch, gọi heartbeat() tường minh, commit offset và acks trên Node.js (dự án mới dùng @confluentinc/kafka-javascript).</span></span>
</a>
</div>
`,
    },
    {
      title: "10.3 — Kafka in system design interviews|||10.3 — Kafka trong phỏng vấn thiết kế hệ thống",
      slug: "kafka-10-3-system-design",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách đặt Apache Kafka lên bảng trắng phỏng vấn thiết kế hệ thống có con số thực tế (thông lượng, số partition, retention) qua ba bài toán kinh điển — thông báo đa kênh, news feed, đặt xe — và quy tắc khi nào nên hoặc không nên vẽ Kafka.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.3 · System Design Interviews</span>
<h2>Drawing Apache Kafka on a system design whiteboard with real numbers — notifications, news feeds, ride-hailing, and knowing when to leave it off</h2>
<p class="lead">Nothing sinks a backend system design interview faster than casually dropping a box labeled "Kafka" onto the whiteboard without being able to justify why a plain database or work queue is not enough, how many partitions it needs, what the partition key is, or how long data stays on disk. This lesson turns every Kafka concept from Chapters 1–10 into an interview-ready toolkit: a 5-signal checklist for when to draw (and when NOT to draw) Kafka, back-of-the-envelope sizing math you can compute in 60 seconds, deep architectural walkthroughs of the three most frequently asked designs — <strong>multi-channel notifications</strong>, <strong>social news feeds</strong>, and <strong>ride-hailing</strong> — backed by three deterministic Node.js simulations, real Kafka 4.x CLI and Node.js/Spring Boot snippets, and the exact follow-up questions interviewers love to ask.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3 — Queues, Logs, and Pub/Sub</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">System Design 2.4 — Stage 4: Cache, Read Replicas, and Queues</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1 — Fast Estimation with Real Measurements</a>, and <a href="/courses/api-design/learn?lessonSlug=api-11-3-feed-chat">API Design 11.4 — Interview: Designing a News Feed API</a>: you already know the conceptual differences between work queues, append-only logs, and pub/sub, general back-of-the-envelope math, backpressure, and cursor pagination for news feeds. <strong>This lesson goes deeper strictly from the Apache Kafka whiteboard angle</strong>: how to justify Kafka with concrete throughput, partition counts, partition keys, durability settings, and retention windows across Notifications, News Feed, and Ride-Hailing — and how to survive the interviewer's "what breaks first?" probes.</p></div>

<h3>1. When to draw Kafka on the whiteboard — and when NOT to</h3>
<p>Think of designing a building's utility blueprint. You do not install an industrial three-phase power substation inside a studio apartment just because skyscrapers use one — you bring in a substation only when dozens of floors draw heavy continuous load and need independent circuit breakers. On a system design whiteboard, <strong>Apache Kafka is that industrial event backbone</strong>. Interviewers actively watch for "Resume-Driven Development" (drawing Kafka everywhere because it sounds impressive) and award high marks to candidates who know both when Kafka shines and when it is expensive overkill (recall <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Lesson 0.9</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Lesson 10.1</a>).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Multiple independent consumers (Fan-out)</div><div class="lz-nsub">Three or more distinct services need the exact same event stream at their own pace (e.g., billing, push notifications, fraud detection, search index, analytics warehouse) without competing for messages.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">High sustained write throughput or massive bursts</div><div class="lz-nsub">Thousands to tens of thousands of events/sec (IoT sensors, GPS pings, clickstreams, flash-sale orders) where sequential disk append + page cache beats RAM-bound queues or OLTP polling.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Replayability and multi-day retention</div><div class="lz-nsub">Teams need to rewind consumer offsets after fixing a bug, onboard a brand-new analytics consumer reading the last 7 days, or audit state transitions.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Strict per-entity ordering at scale</div><div class="lz-nsub">Events for the same <code>tripId</code>, <code>orderId</code>, or <code>accountId</code> must be processed in strict FIFO sequence via a partition key while scaling horizontally across entities.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Decoupled CDC / streaming pipelines</div><div class="lz-nsub">Streaming PostgreSQL WAL changes (Debezium Outbox / CDC, <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) or computing sliding-window aggregations (Kafka Streams / Flink, Chapter 8).</div></div></div>
</div>

<p>Just as important: memorize the <strong>"Do NOT draw Kafka here"</strong> table. Saying out loud <em>"I am deliberately NOT using Kafka for this path because..."</em> is one of the strongest seniority signals in any interview:</p>

<table>
  <thead>
    <tr>
      <th>Interview scenario</th>
      <th>Should you draw Kafka?</th>
      <th>What to draw instead</th>
      <th>One-sentence justification for the interviewer</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>User login, check balance, reserve seat (sync request-reply)</strong></td>
      <td><strong>No</strong></td>
      <td>Direct REST/gRPC + PostgreSQL (acid transaction / Redis)</td>
      <td>The caller needs an immediate synchronous answer; putting Kafka in a request-reply path adds latency and awkward correlation IDs.</td>
    </tr>
    <tr>
      <td><strong>Long-running jobs (5-min FFmpeg transcode, heavy LLM batch)</strong></td>
      <td><strong>No</strong> (for the slow execution loop)</td>
      <td>Work Queue (BullMQ, AWS SQS, PostgreSQL <code>SKIP LOCKED</code>)</td>
      <td>Slow jobs block a Kafka partition and breach <code>max.poll.interval.ms</code> (default 5 min), triggering rebalance storms (<a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Lesson 10.2</a>). That is the classic consumer group. A <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">share group</a> (4.2+) acknowledges record by record, so one slow job does not hold the partition, but each record is locked for only 30 seconds by default and the lock must be renewed. Multi-minute or scheduled jobs still belong in a job queue.</td>
    </tr>
    <tr>
      <td><strong>Per-job arbitrary scheduling / delay ("send reminder in 37 hours")</strong></td>
      <td><strong>No</strong></td>
      <td>Work Queue with delayed jobs (BullMQ) or DB scheduler</td>
      <td>Kafka partitions are append-only FIFO logs; they do not support random-access per-message timers or cancelling one job by ID.</td>
    </tr>
    <tr>
      <td><strong>Small MVP / student project / 1-VPS web app (&lt; 200 req/s, 1–2 services)</strong></td>
      <td><strong>No</strong></td>
      <td>PostgreSQL + Redis / BullMQ (see <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a>)</td>
      <td>A production Kafka KRaft cluster requires at least 3 brokers plus monitoring and ops overhead — pure waste when 1 VPS handles the entire load.</td>
    </tr>
    <tr>
      <td><strong>Multi-channel notifications, hybrid news feed, ride-hailing telemetry + trips</strong></td>
      <td><strong>Yes</strong> (with explicit sizing)</td>
      <td>Kafka as the event backbone + Redis/DB/Work Queue where appropriate</td>
      <td>Combines fan-out across teams, burst absorption, per-entity ordering, and replayable retention on cheap disk.</td>
    </tr>
  </tbody>
</table>


<div class="pitfall co-tieu-de"><p><strong>Trap — "I will add Kafka between Service A and Service B so it scales!"</strong> When an interviewer hears a candidate drop Kafka between two services with zero numbers, their immediate follow-up is: <em>"Okay, how many partitions? What is the key? What happens if Service B crashes halfway through?"</em> If you cannot answer those three questions within 15 seconds, drawing Kafka hurts your score more than keeping a clean synchronous API or simple queue. Never draw a Kafka cylinder unless you also state its <strong>topic split, partition key, partition count, durability (<code>acks</code>), and retention</strong>.</p></div>

<h3>2. Sizing Kafka on the whiteboard in 60 seconds (with explicit assumptions)</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a> you studied the exact partition formula <code>N = max(ceil(Peak / P), ceil(Peak / C))</code>. During a 45-minute system design interview, you do not have a spreadsheet — you need four crisp formulas you can compute on the whiteboard while narrating your assumptions clearly:</p>
<ol>
  <li><strong>Peak ingress bandwidth (MiB/s):</strong> <code>Peak_msg_per_sec * Avg_payload_bytes / 1024^2</code>. Multiply by Replication Factor (<code>RF = 3</code>) for cluster-wide write bandwidth.</li>
  <li><strong>Disk storage for retention:</strong> <code>Avg_msg_per_sec * Avg_payload_bytes * 3600 * Retention_hours * RF * 1.2</code> (where <code>1.2</code> accounts for segment indexes, record headers, and metadata overhead). Always check whether default 7 days (<code>log.retention.hours=168</code>) makes sense — for 50,000 GPS pings/sec, 7 days blows up storage by <strong>168x</strong> compared to 1 hour!</li>
  <li><strong>Minimum partition count:</strong> <code>max(ceil(Peak_MiB_s / P), ceil(Peak_msg_per_sec / C))</code> — for example, <code>max(ceil(Peak_MiB_s / 10), ceil(Peak_msg_per_sec / Consumer_rate_per_instance))</code> (assuming a single-partition write ceiling of <code>P = 10 MiB/s</code>, depending on NVMe hardware and compression). In almost every real interview problem, <strong>downstream consumer speed <code>C</code> (calling DB/Redis/APNs/SMTP)</strong> — NOT broker disk write speed — is the bottleneck that dictates partition count!</li>
  <li><strong>Clean operational multiple:</strong> Round up to a multiple of your broker count (e.g., 6 brokers → 12, 24, 36 partitions) so leaders and consumer instances balance evenly without skew.</li>
</ol>

<p><strong>Demo 1 — Whiteboard sizing simulation across all three interview designs (+ a 1-VPS web app):</strong> Run <code>chay/kafka-10-3-system-design/01-mo-phong-uoc-luong-bang-trang.mjs</code> to see all four formulas computed side by side with explicit binary units (1 MiB = 1,024² B, 1 GiB = 1,024³ B, 1 TiB = 1,024⁴ B):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-3-system-design/01-mo-phong-uoc-luong-bang-trang.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/kafka-10-3-system-design/01-mo-phong-uoc-luong-bang-trang.mjs</span>
const RF = Number(process.env.RF ?? 3);
const BROKERS = Number(process.env.BROKERS ?? 6);
const OVERHEAD = Number(process.env.OVERHEAD ?? 1.2);
const PRODUCER_PART_MB_S = Number(process.env.PRODUCER_PART_MB_S ?? 10);

<span class="tok-comment">// Compute peak MiB/s, replicated retention storage, and consumer-driven partition count</span>
const peakInMiBs = (s.peakRps * s.payloadBytes) / MIB;
const clusterWriteMiBs = peakInMiBs * RF;
const totalBytes = s.avgRps * s.payloadBytes * 3600 * s.retentionHours * RF * OVERHEAD;
const pByWrite = Math.max(1, Math.ceil(peakInMiBs / PRODUCER_PART_MB_S));
const pByConsumer = Math.max(1, Math.ceil(s.peakRps / s.consumerRps));
const pMin = Math.max(pByWrite, pByConsumer);</code></pre>

<p>Actual output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic calculation; your machine produces the exact same numbers under the same assumptions):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Bảng tính định cỡ Kafka trên bảng trắng (Back-of-the-Envelope) ===
Giả định: RF=3, cụm=6 broker, hệ số index/header=1.2x, trần ghi 1P=10 MiB/s (1 MiB = 1024^2 B)

Hệ thống                           | Peak/s |  Vào MiB/s | Ghi RF3 | Lưu giữ | Đĩa (RF3)  | P tối thiểu | P đẹp | Kết luận
--------------------------------------------------------------------------------------------------------------------------
1. Thong bao da kenh (OTP+Push)    |  12000 |       6.87 |    20.6 |      3d |   1.27 TiB |          20 |    24 | VE KAFKA (tach topic uu tien)
2. News Feed (post + tuong tac)    |  20000 |      19.53 |    58.6 |      7d |  10.14 TiB |          20 |    24 | VE KAFKA (hybrid voi celeb)
3A. Dat xe: GPS tai xe (Telemetry) |  50000 |      12.21 |    36.6 |      1h |  77.25 GiB |          20 |    24 | VE KAFKA (retention ngan, lz4)
3B. Dat xe: Vong doi chuyen (Trip) |   3000 |       4.39 |    13.2 |      7d |   2.43 TiB |          10 |    12 | VE KAFKA (acks=all, Outbox)
4. Web nho (mot may chu nho)       |     50 |       0.05 |     0.1 |      1d |   2.97 GiB |           1 |   N/A | KHONG VE KAFKA (PG/BullMQ du)

Đối chiếu chi phí retention cho luồng GPS tài xế:
  - Giữ 1 giờ (đủ tính ETA &amp; phát lại nóng): 77.25 GiB
  - Để mặc định 7 ngày (168 giờ)           : 12.67 TiB (gấp 168x đĩa!)
Nhận xét: Trên bảng trắng, nút cổ chai quyết định số partition hầu như luôn là tốc độ consumer (ceil(Peak/C)), không phải băng thông ghi.</div>

<p>Look at two eye-opening numbers in that output that immediately impress interviewers:</p>
<ul>
  <li><strong>Write bandwidth looks small, consumer rate drives partitions:</strong> Even at <code>50,000</code> GPS pings/sec (256 B each), raw ingress is only <code>12.21 MiB/s</code> (<code>36.6 MiB/s</code> across RF=3) — easily handled by 2 partitions on disk! Yet because each geospatial consumer handles <code>2,500</code> pings/sec, you still need <code>20</code> minimum partitions (rounded to <code>24</code> for 6 brokers).</li>
  <li><strong>Retention math saves terabytes:</strong> Leaving Kafka's default 7-day retention (<code>168h</code>) on raw GPS pings balloons disk from <code>77.25 GiB</code> (1 hour) to <code>12.67 TiB</code> — <strong>168x more SSD cost</strong> for stale coordinates nobody will ever read in Kafka (historical trip routes belong in compressed object storage like S3/R2, not hot broker SSDs!).</li>
</ul>

<h3>3. Design #1 — Multi-channel Notification System (Push, SMS, Email, In-App)</h3>
<p><strong>Everyday analogy:</strong> Think of a city hospital road during rush hour. Ambulances (OTP codes, bank transfer alerts, password resets) and delivery trucks (flash-sale promotional blasts to 2 million users) cannot share a single narrow one-lane bridge. If 500 delivery trucks enter the bridge first, every ambulance gets stuck behind them for 20 minutes — even if the hospital has ten emergency rooms waiting.</p>
<p><strong>Why Kafka fits:</strong> Multiple upstream services (Order, Auth, Payment, Marketing) emit notification events; multiple downstream channel workers (iOS APNs, Android FCM, Email SMTP, SMS Gateway, In-App WebSocket) plus an Audit/Analytics service consume independently; external providers (SMS/APNs) throttle and go down frequently, so Kafka absorbs bursts safely on disk without dropping alerts. <em>(Full product-level notification batching, templates, and user-preference systems will be covered in depth in <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">System Design 6.4</a>, currently in progress.)</em></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Upstream Services + Outbox</span><span class="lz-d">Auth, Payment, and Marketing write to DB + Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) or emit directly to the Notification Gateway with a deterministic <code>notificationId</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Priority-Isolated Kafka Topics</span><span class="lz-d">Never dump all traffic into one topic! Split into <code>notif.critical.v1</code> (OTP, fraud, payment — key <code>userId</code>, dedicated fast workers) and <code>notif.marketing.v1</code> (bulk promos — rate-limited workers).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Channel Consumer Groups</span><span class="lz-d">Separate consumer groups per channel (<code>cg.notif.push</code>, <code>cg.notif.email</code>, <code>cg.notif.sms</code>) plus <code>cg.notif.audit</code>. Each checks user preferences, rate limits, and an idempotency store (Redis/PG <code>UNIQUE(notification_id, channel)</code>) so retries never spam a user twice.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Non-blocking Retry &amp; DLT</span><span class="lz-d">Transient provider 429/503 errors route to delayed retry topics (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>); permanent errors (invalid FCM/APNs device token) go straight to <code>notif.*.dlt</code> and trigger token deactivation.</span></div>
</div>

<h3>4. Design #2 — Social News Feed (Fan-out on Write vs Hybrid Celebrity Bypass)</h3>
<p><strong>Everyday analogy:</strong> Imagine two ways to deliver neighborhood news. For a normal resident with 200 friends, dropping a printed flyer into each friend's personal mailbox as soon as they post (<strong>Fan-out on Write</strong>) makes reading the morning mail instant. Now imagine a national pop star with 10 million followers posting a selfie — trying to hand-deliver 10 million flyers into 10 million mailboxes blocks the entire postal office! Instead, you pin the pop star's poster on a public bulletin board and let each reader glance at it when they open their mailbox (<strong>Fan-out on Read</strong>). Combining both is <strong>Hybrid Fan-out</strong>.</p>
<p><strong>Where Kafka sits on the News Feed diagram:</strong> When a user publishes a post, the Post Service writes the post to PostgreSQL/object storage, emits <code>feed.post.created.v1</code> (keyed by <code>authorId</code>) to Kafka, and returns <code>201 Created</code> immediately. Multiple consumer groups read that same topic: (1) <code>cg.feed.fanout</code> writes <code>postId</code> into followers' Redis sorted-set inboxes for normal authors, (2) <code>cg.feed.search</code> updates Elasticsearch, (3) <code>cg.feed.moderation</code> runs safety checks, and (4) <code>cg.feed.analytics</code> feeds ranking models. <em>(End-to-end feed data modeling and ranking will be covered in depth in <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">System Design 6.1</a>, currently in progress.)</em></p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Write Path (API)</span><span class="lz-v">Post Service saves post to DB + Outbox → publishes <code>feed.post.created.v1</code> with <code>authorId</code> as key and includes <code>isCelebrity</code> (or follower tier) metadata.</span></div>
  <div class="lz-layer"><span class="lz-k">Kafka Backbone</span><span class="lz-v"><code>feed.post.created.v1</code> (e.g., 24P, RF=3, 7d retention). Decouples publish latency from fan-out and feeds Search, Moderation, Notifications, and Analytics in parallel.</span></div>
  <div class="lz-layer"><span class="lz-k">Hybrid Fan-out Consumer</span><span class="lz-v">If <code>followers &lt;= 10,000</code> (regular user): fetch follower list and push <code>postId</code> to each active follower's Redis Timeline cache. If <code>followers &gt; 10,000</code> (celebrity): skip inbox fan-out completely!</span></div>
  <div class="lz-layer"><span class="lz-k">Read Path (Merge)</span><span class="lz-v">Feed Read API fetches precomputed inbox from Redis (O(1) fast) + pulls recent posts of the few celebrities this user follows (cached per celebrity), merges, ranks, and returns cursor-paginated JSON (<a href="/courses/api-design/learn?lessonSlug=api-11-3-feed-chat">API Design 11.4</a>).</span></div>
</div>

<p><strong>Demo 2 — Live simulation of BOTH Design #1 (Notification Priority Isolation) and Design #2 (Hybrid News Feed Fan-out):</strong> Run <code>chay/kafka-10-3-system-design/02-mo-phong-thong-bao-va-feed-fanout.mjs</code> to see exact SLA breach counts, duplicate suppression, DLT routing, and celebrity partition skew:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-3-system-design/02-mo-phong-thong-bao-va-feed-fanout.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/kafka-10-3-system-design/02-mo-phong-thong-bao-va-feed-fanout.mjs</span>
<span class="tok-comment">// Part A: Split critical OTP topic vs bulk marketing topic + idempotent dedup + DLT</span>
if (seenIds.has(item.id)) { dupSuppressed++; continue; }
seenIds.add(item.id);
if (item.badToken) { dltRouted++; continue; }

<span class="tok-comment">// Part B: Hybrid fan-out bypasses celebrity accounts (&gt; FANOUT_THRESHOLD followers)</span>
if (hybrid &amp;&amp; post.followers &gt; FANOUT_THRESHOLD) {
  bypassedToPull++;
  continue; <span class="tok-comment">// merged on read instead of flooding one Kafka partition</span>
}</code></pre>

<p>Actual output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic simulation):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mô phỏng Thiết kế #1 (Thông báo đa kênh) &amp; #2 (News Feed Fan-out) ===

--- PHẦN A: HỆ THỐNG THÔNG BÁO (1800 tin khuyến mãi + 120 OTP + 12 bản trùng retry) ---
[A1 — 1 topic chung notifications.all (6P)]   OTP giao=120 | chờ p95=6 nhịp, max=6 nhịp | vỡ SLA(&gt;2)=120 | chặn trùng=12 | DLT=15
[A2 — Tách topic ưu tiên critical + bulk]    OTP giao=120 | chờ p95=2 nhịp, max=2 nhịp | vỡ SLA(&gt;2)=0 | chặn trùng=12 | DLT=15

--- PHẦN B: NEWS FEED (200 bài thường × 300 follower + 2 bài celeb × 50000 follower) ---
[B1 — Fan-out on Write thuần (mọi tác giả vào Kafka)]
  ghi_Redis_theo_P : P0:9600 P1:11400 P2:11700 P3:59000 P4:58700 P5:9600
  tong_ghi=160000 | partition_nong=P3(59000 ghi) | lech=6.15x | thoi_gian_xong_P_nong=11.80s
[B2 — Hybrid Fan-out (ngưỡng &gt; 10000 follower tách sang Pull-on-Read)]
  ghi_Redis_theo_P : P0:9600 P1:11400 P2:11700 P3:9000 P4:8700 P5:9600
  tong_ghi=60000 | bo_qua_fanout=2 bài celeb | lech=1.34x | thoi_gian_xong_P_nong=2.34s</div>

<p>Read those numbers like an interviewer grading a whiteboard:</p>
<ul>
  <li><strong>Notification Part A:</strong> In a single shared topic (<code>A1</code>), <strong>120 out of 120 OTP codes</strong> breach the 2-tick SLA (waiting up to 6 ticks behind promotional spam). Splitting into <code>critical</code> and <code>bulk</code> topics (<code>A2</code>) drops SLA breaches from <code>120</code> to <strong><code>0</code></strong>, while the idempotency store blocks all <code>12</code> retry duplicates and isolates all <code>15</code> dead device tokens to DLT without stalling any partition.</li>
  <li><strong>News Feed Part B:</strong> Under pure Fan-out on Write (<code>B1</code>), just 2 celebrity posts force <code>P3</code> and <code>P4</code> to absorb <code>59,000</code> and <code>58,700</code> Redis inbox writes — a <strong><code>6.15x</code> hot-partition skew</strong> that takes <code>11.80s</code> to drain and delays every regular user hashed onto <code>P3</code> and <code>P4</code>! Switching to Hybrid Fan-out (<code>B2</code>) cuts total inbox writes from <code>160,000</code> to <code>60,000</code>, lowers skew to <code>1.34x</code>, and drops worst-case partition drain time from <code>11.80s</code> to <strong><code>2.34s</code></strong>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Kafka supports message priority, right?" and "We will just fan out celebrity posts through Kafka!"</strong> Two classic interview landmines! First, Apache Kafka has <strong>no native priority queue</strong> inside a partition — every partition is strictly FIFO. To give OTPs priority over marketing blasts, you MUST split them into separate topics (with separate consumer groups and thread pools). Second, shoving a 5-million-follower celebrity fan-out into a single Kafka consumer handler guarantees a hot partition and risks blowing past <code>max.poll.interval.ms</code> — always draw Hybrid Fan-out (or fan-out chunking) on the whiteboard.</p></div>

<h3>5. Design #3 — Ride-Hailing System (Two-Plane Split: GPS Telemetry vs Trip Lifecycle)</h3>
<p><strong>Everyday analogy:</strong> An airport runs two completely different systems side by side. The <strong>radar screen</strong> updates an airplane's GPS coordinates every few seconds — if one radar blip drops due to radio static, nobody stops the airport because a fresh blip arrives 3 seconds later, and nobody needs to keep raw second-by-second radar blips in hot RAM for a week. Meanwhile, the <strong>ticket and baggage ledger</strong> handles far fewer events per second, but losing even one payment or swapping "boarded" before "checked in" is unacceptable. A ride-hailing platform (Grab/Uber/Be style) has the exact same split.</p>
<p>This is where mid-level candidates separate from seniors in system design interviews: <strong>never put high-frequency driver GPS pings and money-critical trip state transitions into the same Kafka topic</strong>. Their partition keys, durability (<code>acks</code>), compression, and retention windows are polar opposites:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Plane 1 · Telemetry</span><span class="lz-t"><code>ride.driver.locations.v1</code></span><span class="lz-d"><strong>Key:</strong> <code>driverId</code> (high cardinality, avoids hot city!). <strong>Throughput:</strong> very high (e.g., 50k/s). <strong>Config:</strong> <code>compression.type=lz4</code>, short <code>retention.ms=3600000</code> (1h) or compacted latest state; consumers update in-memory geo-index (Redis GEO / H3), ETA, and surge heatmaps.</span></div>
  <div class="lz-step"><span class="lz-k">Plane 2 · State/Money</span><span class="lz-t"><code>ride.trip.lifecycle.v1</code></span><span class="lz-d"><strong>Key:</strong> <code>tripId</code> (strict FIFO: <code>REQUESTED → ASSIGNED → STARTED → COMPLETED</code>). <strong>Config:</strong> <code>acks=all</code>, <code>enable.idempotence=true</code>, <code>RF=3</code>, <code>min.insync.replicas=2</code>, <code>retention.ms=604800000</code> (7d), emitted via PostgreSQL Transactional Outbox.</span></div>
  <div class="lz-step"><span class="lz-k">Independent Consumers</span><span class="lz-t">Matching, Billing, Receipts, Fraud</span><span class="lz-d">Each domain subscribes with its own consumer group. Billing/Payment uses an idempotent PostgreSQL ledger keyed by <code>(trip_id, event_type)</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>) so replay never double-charges a rider.</span></div>
</div>

<p><strong>Demo 3 — Live simulation of Ride-Hailing: Mixed single topic vs Dropping keys vs Two-Plane Split:</strong> Run <code>chay/kafka-10-3-system-design/03-mo-phong-dat-xe-hai-luong.mjs</code> to see what happens when 80% of traffic comes from one mega-city (HCM), a broker leader crashes at tick 7, and someone tries to "fix" the hot city partition by removing the partition key:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-3-system-design/03-mo-phong-dat-xe-hai-luong.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/kafka-10-3-system-design/03-mo-phong-dat-xe-hai-luong.mjs</span>
<span class="tok-comment">// Scenario 2 (Correct): Split Telemetry Plane (key=driverId, short retention)</span>
<span class="tok-comment">// from Transactional Trip Plane (key=tripId, acks=all + min.insync.replicas=2, 7d)</span>
const driverId = &#96;DRV-&#36;{g % 400}&#96;;
gpsQueues[hashKey(driverId)].push({ kind: &#39;GPS&#39;, createdAt: t });

const p = hashKey(tripId); <span class="tok-comment">// strict FIFO per trip across all 4 lifecycle states</span>
for (let s = 0; s &lt; TRIP_STATES.length; s++) {
  tripQueues[p].push({ kind: &#39;TRIP&#39;, tripId, stateIdx: s, createdAt: t });
}</code></pre>

<p>Actual output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic simulation):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mô phỏng Thiết kế #3: Đặt xe — Gộp chung 1 topic vs Bỏ key vs Tách 2 mặt phẳng ===

Đề bài: 10 nhịp × 800 GPS/nhịp + 100 chuyến (400 sự kiện trạng thái, 40/nhịp), sập leader ở nhịp 7
[1A — Gộp chung ride.events (key=cityId, acks=1, 7d)]      Chờ max chuyến=18 nhịp | Mất sự kiện chuyến=20 | Sai thứ tự=0 | Đĩa(RF3)=415.3 GiB
[1B — Gộp chung nhưng bỏ key (round-robin, acks=1, 7d)]    Chờ max chuyến=2 nhịp | Mất sự kiện chuyến=20 | Sai thứ tự=54 | Đĩa(RF3)=415.3 GiB
[2  — Tách 2 mặt phẳng (GPS 1h + Trip acks=all 7d)]       Chờ max chuyến=0 nhịp | Mất sự kiện chuyến=0 (rớt GPS lẻ=20) | Sai thứ tự=0 | Đĩa(RF3)=71.3 GiB

Kết luận: Tách 2 mặt phẳng cắt chờ chuyến từ 18 về 0 nhịp, chặn hoàn toàn mất sự kiện tiền/chuyến (20 -&gt; 0) lẫn loạn thứ tự (54 -&gt; 0), và giảm đĩa từ 415.3 GiB xuống 71.3 GiB.</div>

<p>Look at how cleanly all three failures appear in one table: in <code>1A</code>, keying by <code>cityId</code> starves trip state updates for <code>18</code> ticks behind HCM GPS pings, wastes <code>415.3 GiB</code> of disk keeping stale coordinates for 7 days, and loses <code>20</code> trip events when <code>acks=1</code> meets a leader crash. In <code>1B</code>, panic-fixing the hot city by dropping the key (round-robin) immediately causes <strong><code>54</code> out-of-order trip state transitions</strong> (e.g., <code>COMPLETED</code> arriving before <code>STARTED</code>!). Only the Two-Plane Split (<code>2</code>) achieves <code>0</code> trip wait, <code>0</code> lost trip events, <code>0</code> out-of-order transitions, and nearly <strong>6x less disk</strong> (<code>71.3 GiB</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Using <code>cityId</code> as the partition key in Ride-Hailing, or removing the key to fix skew.</strong> A mega-city like Ho Chi Minh City or Hanoi carries most of a country's ride traffic, turning <code>key=cityId</code> into an instant hot partition (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Lesson 10.2</a>). Conversely, removing the key on trip lifecycle events spreads <code>STARTED</code> and <code>COMPLETED</code> across different partitions so payment can fire before the ride even starts. Always key telemetry by <code>driverId</code> (high cardinality) and trip state by <code>tripId</code> (entity-level FIFO).</p></div>

<h3>6. Real Apache Kafka 4.x CLI, Node.js (KafkaJS), and Spring Boot code behind the whiteboard</h3>
<p>When an interviewer drills down from boxes into real implementation, being able to name actual topic configs and client code in Node.js or Java/Spring Boot turns a theoretical sketch into production credibility. <em>(The three blocks below are NOT executed in this lesson — they require a local Apache Kafka 4.4.0 broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> plus KafkaJS / Spring Kafka dependencies; the equivalent queueing, priority, fan-out, and split-plane behaviors were verified live in Demos 1–3 above.)</em></p>

<p><strong>1. Contrasting Kafka 4.x topic creation for Ride-Hailing's two planes</strong> (run on your local KRaft broker to see the partition layout via <code>--describe</code>, which displays columns <code>Partition</code>, <code>Leader</code>, <code>Replicas</code>, and <code>Isr</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Plane 1: High-frequency driver GPS telemetry — short 1h retention, LZ4 compression</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create &#92;
  --topic ride.driver.locations.v1 --partitions 24 --replication-factor 3 &#92;
  --config retention.ms=3600000 &#92;
  --config compression.type=lz4 &#92;
  --config cleanup.policy=delete

<span class="tok-comment"># Plane 2: Money-critical trip lifecycle — strict durability, 7d retention, no unclean election</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create &#92;
  --topic ride.trip.lifecycle.v1 --partitions 12 --replication-factor 3 &#92;
  --config min.insync.replicas=2 &#92;
  --config unclean.leader.election.enable=false &#92;
  --config retention.ms=604800000</code></pre>

<p><strong>2. Node.js (TypeScript + KafkaJS) — Notification priority router &amp; idempotent consumer</strong> <em>(recall <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>: for new services use <code>@confluentinc/kafka-javascript</code> which wraps <code>librdkafka</code> with a KafkaJS-compatible API)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Not executed in sandbox — requires local Kafka broker + kafkajs + PostgreSQL pool</span>
import { Kafka } from &#39;kafkajs&#39;;

const kafka = new Kafka({ clientId: &#39;notif-service&#39;, brokers: [&#39;localhost:9092&#39;] });
const producer = kafka.producer({ idempotent: true, maxInFlightRequests: 5 });

<span class="tok-comment">// Call once at app boot; in KafkaJS, producer.send() throws if connect() was not called</span>
export async function initNotificationProducer() {
  await producer.connect();
}

export async function publishNotification(evt: {
  notificationId: string; userId: string; priority: &#39;CRITICAL&#39; | &#39;MARKETING&#39;; body: string;
}) {
  <span class="tok-comment">// Priority isolation: separate topics prevent bulk promos from blocking OTPs</span>
  const topic = evt.priority === &#39;CRITICAL&#39; ? &#39;notif.critical.v1&#39; : &#39;notif.marketing.v1&#39;;
  await producer.send({
    topic,
    acks: -1, <span class="tok-comment">// acks=all</span>
    messages: [{ key: evt.userId, value: JSON.stringify(evt) }],
  });
}

<span class="tok-comment">// Dedicated consumer group for critical OTP alerts (autoCommit disabled -&gt; manual commit)</span>
const consumer = kafka.consumer({ groupId: &#39;cg.notif.critical.push&#39; });

type PushWorkerDeps = {
  <span class="tok-comment">// SELECT 1 FROM notif_deliveries WHERE notification_id=$1 AND channel=$2 AND status=&#39;SENT&#39;</span>
  isSentSql: (notificationId: string, channel: &#39;push&#39;) =&gt; Promise&lt;boolean&gt;;
  <span class="tok-comment">// INSERT INTO notif_deliveries(notification_id, channel, status) VALUES ($1,$2,&#39;SENT&#39;) ON CONFLICT (notification_id, channel) DO UPDATE SET status=&#39;SENT&#39;</span>
  markSentSql: (notificationId: string, channel: &#39;push&#39;) =&gt; Promise&lt;void&gt;;
  sendPush: (evt: { notificationId: string; userId: string; body: string }, idempotencyKey: string) =&gt; Promise&lt;void&gt;;
  publishToDlt: (raw: Buffer, reason: string) =&gt; Promise&lt;void&gt;;
};

export async function startCriticalPushWorker(deps: PushWorkerDeps) {
  await consumer.connect(); <span class="tok-comment">// Required in KafkaJS before subscribe()/run()</span>
  await consumer.subscribe({ topic: &#39;notif.critical.v1&#39;, fromBeginning: false });
  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ topic, partition, message }) =&gt; {
      const evt = JSON.parse(message.value!.toString());
      <span class="tok-comment">// Check SENT by UNIQUE(notification_id, channel) first; never mark before calling APNs/FCM</span>
      const alreadySent = await deps.isSentSql(evt.notificationId, &#39;push&#39;);
      if (!alreadySent) {
        try {
          <span class="tok-comment">// Call APNs/FCM with strict timeout + idempotency key; finalize SENT only after success</span>
          await deps.sendPush(evt, evt.notificationId + &#39;:push&#39;);
          await deps.markSentSql(evt.notificationId, &#39;push&#39;);
        } catch (err: any) {
          if (err?.code === &#39;INVALID_DEVICE_TOKEN&#39;) {
            await deps.publishToDlt(message.value!, err.code);
          } else {
            <span class="tok-comment">// Transient 503/timeout: leave unmarked so error handler routes to retry topic without losing OTP</span>
            throw err;
          }
        }
      }
      const nextOffset = (BigInt(message.offset) + 1n).toString();
      await consumer.commitOffsets([{ topic, partition, offset: nextOffset }]);
    },
  });
}</code></pre>

<p><strong>3. Java / Spring Boot (Spring for Apache Kafka) — Hybrid News Feed fan-out consumer</strong> <em>(not executed in sandbox; uses <code>@KafkaListener</code> + manual <code>Acknowledgment</code> as taught in <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// Not executed in sandbox — requires Spring Boot + spring-kafka + local Kafka broker</span>
@Service
public class HybridFeedFanoutListener {
  private static final int CELEBRITY_THRESHOLD = 10_000;

  @KafkaListener(
      topics = &quot;feed.post.created.v1&quot;,
      groupId = &quot;cg.feed.fanout&quot;,
      concurrency = &quot;6&quot; <span class="tok-comment">// never exceed topic partition count</span>
  )
  public void onPostCreated(PostCreatedEvent evt, Acknowledgment ack) {
    if (evt.followerCount() &gt; CELEBRITY_THRESHOLD) {
      <span class="tok-comment">// Celebrity bypass: skip inbox writes; Feed Read API merges on read</span>
      ack.acknowledge();
      return;
    }
    fanoutService.pushToFollowerInboxes(evt.authorId(), evt.postId());
    ack.acknowledge(); <span class="tok-comment">// at-least-once: commit only after idempotent Redis ZADD succeeds</span>
  }
}</code></pre>

<h3>7. The 90-second whiteboard script, "What if..." twists, real-world proof, and attacker angle</h3>
<p>When you draw Kafka during an interview, deliver your design in five tight beats so the interviewer immediately sees structured engineering thinking instead of buzzwords:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">State WHY Kafka (not just "queue")</div><div class="lz-nsub">Name the exact trigger: fan-out to 4+ independent services, 20k/s burst absorption, per-entity ordering, or 7-day replay.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Name Topics &amp; Partition Keys</div><div class="lz-nsub">Split planes/priorities explicitly (e.g., <code>notif.critical.v1</code> vs <code>notif.marketing.v1</code>; key = <code>tripId</code> vs <code>driverId</code>) and explain why no hot key forms.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Write the 3 numbers on the board</div><div class="lz-nsub">Peak throughput (msg/s &amp; MiB/s), partition count (driven by consumer speed, rounded to broker multiple), and retention window + RF=3 disk size.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lock down reliability &amp; edge cases</div><div class="lz-nsub">Transactional Outbox at producer (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>), <code>acks=all</code> + <code>min.insync.replicas=2</code>, idempotent consumer, and retry topic + DLT.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Call out monitoring &amp; failure mode</div><div class="lz-nsub">Monitor per-partition consumer lag, URP, and offset progress (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>) — and state what happens if Kafka or a downstream provider slows down.</div></div></div>
</div>

<h4>Four "What if..." twists interviewers love to throw after you finish drawing</h4>
<ul>
  <li><strong>What if a downstream provider (APNs/SMS gateway) goes down for 2 hours during a flash sale?</strong> Because Kafka stores events on disk for 3–7 days, incoming events stay safely buffered without crashing the upstream API; consumer lag rises cleanly, alerts fire, and once the provider recovers (or failover routes to a backup SMS vendor), consumers drain the backlog while rate-limiting outbound calls so they do not DDoS the recovering provider.</li>
  <li><strong>What if your PostgreSQL commit succeeds, then the Node.js/Spring pod crashes 2 milliseconds before calling <code>producer.send()</code>?</strong> Dual-write failure! The trip/order exists in DB, yet no Kafka event was emitted — payment and notification never happen. Fix: <strong>Transactional Outbox + Debezium CDC</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>), writing the domain row and outbox row inside one atomic PostgreSQL transaction.</li>
  <li><strong>What if traffic grows 5x next year and 24 partitions are no longer enough?</strong> Remember <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>: you can increase partitions, NEVER decrease them, and increasing partitions changes <code>murmur2(key) % N</code> — breaking ordering for in-flight entities and compacted state. On the whiteboard, mention provisioning reasonable headroom upfront (e.g., 24–48P) and using a versioned topic migration (<code>.v1 → .v2</code>) when strict ordering cannot tolerate a mid-stream rehash.</li>
  <li><strong>What if a single merchant or campus unexpectedly accounts for 60% of events?</strong> Split into a composite key or salted key when global entity order is not required, or isolate the whale tenant onto a dedicated bulkhead topic (as seen in <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Lesson 10.2</a>).</li>
</ul>

<p><strong>Real-world industry proof (official sources):</strong> On its official engineering blog (<a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">Cloudflare, 19/07/2022 — "Using Apache Kafka to process 1 trillion inter-service messages"</a>), Cloudflare documented operating Kafka in production since 2014 across <strong>14 separate clusters (~330 nodes)</strong> spanning multiple data centers, enforcing strict topic discipline such as one Protobuf schema per topic on its Messagebus cluster and isolating workloads across clusters so one noisy domain cannot disrupt another. And on <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">24/01/2023</a>, Cloudflare showed that healthy-looking Kubernetes pods can silently stall if liveness only checks broker connectivity, leading them to monitor actual committed offset progress. You can also point to the official <a href="https://kafka.apache.org/powered-by" target="_blank" rel="noopener">Apache Kafka Powered By</a> catalog qualitatively when noting that large-scale messaging, ride-hailing, e-commerce, and banking platforms use Kafka as an inter-service event backbone — without ever inventing unverified percentages or internal numbers in an interview!</p>

<div class="callout danger"><p><strong>Attacker angle in system design interviews (hypothetical scenarios &amp; defenses):</strong> Senior interviewers increasingly ask <em>"How would an attacker abuse the Kafka diagram you just drew?"</em> Keep two concrete hypothetical attack vectors ready:</p>
<ul>
  <li><strong>1. Notification / Fan-out Amplification Abuse (hypothetical scenario):</strong> An attacker creates thousands of fake accounts to spam "forgot password" OTPs or trigger mass comments/likes on a high-follower account, flooding Kafka topics and exhausting paid SMS/Push provider quotas (financial DoS) while starving legitimate users. <em>Defense:</em> enforce strict per-IP and per-user rate limits at the API gateway BEFORE writing to Kafka, split critical vs bulk topics, cap fan-out via Hybrid mode, and enforce daily spend/quota circuit breakers.</li>
  <li><strong>2. Spoofed GPS / Unauthenticated Telemetry Flood (hypothetical scenario):</strong> Malicious scripts forge driver GPS pings with fabricated <code>driverId</code>s or replay stale locations to trigger fake surge pricing or saturate <code>ride.driver.locations.v1</code> partitions. <em>Defense:</em> authenticate every mobile client at the edge (short-lived JWT + device binding), validate plausible speed/coordinates before producing to Kafka, enable broker-side TLS + SASL + per-service ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>) so compromised non-location services cannot write to location topics, and apply broker client quotas (<code>producer_byte_rate</code>).</li>
</ul></div>

<h3>How teams do this in production</h3>
<p>In real engineering organizations, nobody jumps straight from a whiteboard sketch to creating topics in production by hand:</p>
<ul>
  <li><strong>Design Doc &amp; ADR review first:</strong> Before introducing Kafka into a service architecture, the author writes a short Architecture Decision Record (ADR) showing the exact sizing table (like Demo 1), proving why PostgreSQL/BullMQ/SQS is insufficient, and naming a clear <strong>topic owner team</strong>.</li>
  <li><strong>Topics and ACLs as code (Terraform / GitOps):</strong> Every topic (partition count, <code>retention.ms</code>, <code>min.insync.replicas</code>, <code>cleanup.policy</code>) and per-service ACL lives in Git with pull-request review — <code>auto.create.topics.enable=false</code> is enforced on production brokers.</li>
  <li><strong>Schema contracts reviewed across teams:</strong> Event schemas (Avro/Protobuf/JSON Schema in Schema Registry, Chapter 5) are versioned with compatibility checks so a producer team cannot break five downstream consumer teams overnight.</li>
  <li><strong>CI verification with Testcontainers + lag runbooks:</strong> Teams verify outbox/consumer idempotency and DLT routing against a real Kafka container in CI (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>), ship per-partition lag alerts + one-page runbooks before launch, and roll out broker upgrades sequentially.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher — internship interview] "In your team project / LabFlow project, would you put Apache Kafka between the Express backend and email sending?"</strong><br />
  <em>Model answer:</em> "No, not at 1-campus student scale. At a few dozen requests per second with only 1–2 services, a PostgreSQL Outbox table or BullMQ on Redis gives us retries, delayed jobs, and zero 3-broker operational overhead. I would introduce Kafka only when traffic climbs significantly, multiple independent services (notifications, IoT analytics, audit, billing) need to consume the same event stream, and we need multi-day replay."<br />
  <em>"Why" follow-up:</em> "What if LabFlow scales to 50 universities with 5,000 IoT sensor readings/sec and 4 teams consuming them?" → Explain switching to Kafka for cheap sequential disk retention, independent consumer groups, and replay.<br />
  <em>Common mistake:</em> Saying "Yes! Kafka is super fast and everyone uses it" — instantly reveals lack of cost/ops judgment.</li>

  <li><strong>[Junior] "You drew Kafka in a Notification System. Marketing just launched a 2-million-user promo blast and now users are waiting 15 minutes for login OTPs. Why did that happen and how do you fix it?"</strong><br />
  <em>Model answer:</em> "Kafka partitions are strictly FIFO with no built-in message priority, so mixing bulk promo events and critical OTPs in the same topic caused Head-of-Line blocking. The fix is Priority Isolation (Bulkhead): split into separate topics (<code>notif.critical.v1</code> vs <code>notif.marketing.v1</code>) with independent consumer groups and rate-limited worker pools on the marketing lane, plus an idempotency store and DLT for bad device tokens."<br />
  <em>"Why" follow-up:</em> "Why not just increase partitions on the shared topic from 6 to 60?" → Even with 60 partitions, a 2M-message blast fills all 60 partitions evenly, so OTPs still queue behind tens of thousands of promo messages in every single partition!<br />
  <em>Common mistake:</em> Claiming Kafka has a built-in priority field like RabbitMQ or BullMQ.</li>

  <li><strong>[Mid-level, 1–2 years] "In a Social News Feed design, walk me through what happens in Kafka when a celebrity with 10 million followers posts an update."</strong><br />
  <em>Model answer:</em> "If we run pure Fan-out on Write keyed by <code>authorId</code>, that single post lands on one partition and forces one consumer to write 10 million Redis inbox entries — creating a severe hot partition, stalling other authors sharing that partition, and risking a <code>max.poll.interval.ms</code> rebalance storm. Instead, we use Hybrid Fan-out: Kafka fans out posts for regular users (e.g., &le; 10,000 followers), while celebrity posts skip inbox fan-out and are merged dynamically on read from a per-celebrity cache."<br />
  <em>"Why" follow-up:</em> "How do you handle a user who grows from 9,999 to 10,001 followers?" → Maintain a cached tier flag (<code>is_celebrity</code>) with hysteresis (e.g., promote at 10k, demote at 8k) and let old inbox entries expire naturally by TTL.<br />
  <em>Common mistake:</em> Trying to solve celebrity fan-out simply by adding more consumer pods (which sit idle beyond partition count or still pin on one partition).</li>

  <li><strong>[Senior, 3+ years] "For a Ride-Hailing platform, design the Kafka topics, keys, durability, and retention for driver GPS updates and trip payments. How do you guarantee no rider is charged twice and no trip event is lost?"</strong><br />
  <em>Model answer:</em> "I split them into two separate planes. First, <code>ride.driver.locations.v1</code> keyed by <code>driverId</code> (never <code>cityId</code>, to prevent mega-city hot partitions), with LZ4 compression, short retention (e.g., 1 hour) or compaction since coordinates overwrite every few seconds, and higher partition count sized by geo-consumer throughput. Second, <code>ride.trip.lifecycle.v1</code> keyed by <code>tripId</code> (strict per-trip state machine order), written via PostgreSQL Transactional Outbox + Debezium CDC, configured with <code>acks=all</code>, <code>enable.idempotence=true</code>, <code>RF=3</code>, <code>min.insync.replicas=2</code>, <code>unclean.leader.election.enable=false</code>, and 7-day retention. On the payment consumer side, Kafka gives at-least-once delivery, so we enforce an idempotent PostgreSQL ledger using a <code>UNIQUE(trip_id, charge_type)</code> constraint plus payment-gateway idempotency keys."<br />
  <em>"Why" follow-up:</em> "Why doesn't Kafka's <code>exactly_once</code> transaction alone prevent charging the rider's credit card twice?" → Kafka transactions only cover Kafka-to-Kafka atomic read-process-write; an external credit card API sits outside Kafka's transaction boundary, so end-to-end idempotency is still mandatory.<br />
  <em>Common mistake:</em> Putting GPS and trip events in one topic, keying by city, or claiming Kafka EOS solves external payment gateway deduplication.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Resize for a mega-city holiday spike (Demo 1):</strong> Run <code>PEAK_GPS_RPS=80000 RETENTION_GPS_H=24 CONSUMER_GPS_RPS=4000 node chay/kafka-10-3-system-design/01-mo-phong-uoc-luong-bang-trang.mjs</code>. Observe how <code>3A</code> ingress reaches <code>19.53 MiB/s</code> (<code>58.6 MiB/s</code> RF3), 24-hour retention requires <code>2.90 TiB</code> (vs <code>123.60 GiB</code> at 1h and <code>20.28 TiB</code> at 7d!), and explain in 2 sentences why <code>P</code> stays <code>24</code> despite traffic rising from 50k to 80k.</li>
  <li><strong>Stress-test Notification SLA &amp; Celebrity skew (Demo 2):</strong> Run <code>PROMO_BURST=3600 CELEB_FOLLOWERS=120000 FANOUT_THRESHOLD=10000 node chay/kafka-10-3-system-design/02-mo-phong-thong-bao-va-feed-fanout.mjs</code>. Compare how shared-topic OTP max wait doubles from <code>6</code> to <code>12</code> ticks while split-topic SLA breaches remain <code>0</code>, and how pure fan-out partition skew jumps from <code>6.15x</code> to <code>13.44x</code> (<code>25.80s</code> drain) vs Hybrid staying flat at <code>1.34x</code> (<code>2.34s</code>).</li>
  <li><strong>Double Ride-Hailing load (Demo 3):</strong> Run <code>GPS_PER_TICK=1600 TRIPS_COUNT=200 RETENTION_GPS_H=2 node chay/kafka-10-3-system-design/03-mo-phong-dat-xe-hai-luong.mjs</code>. Record the jump in mixed-topic trip wait (<code>18 → 45</code> ticks), lost trip events (<code>20 → 40</code>), out-of-order states in <code>1B</code> (<code>54 → 126</code>), and disk savings (<code>830.6 GiB → 146.7 GiB</code>).</li>
  <li><strong>One-page whiteboard drill for LabFlow (prep for <a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10.5</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Capstone 11.1</a>):</strong> On paper or in Markdown, sketch a 50-university LabFlow architecture with 3 topics (IoT telemetry, room bookings, urgent lab alerts). For each topic, write: (a) why Kafka vs BullMQ, (b) partition key, (c) peak msg/s + partition count, (d) <code>acks</code> + retention, and (e) consumer idempotency strategy.</li>
</ol>
<p><strong>Done when:</strong> All three CLI simulation overrides produce the exact numbers listed above, and your 3-topic LabFlow whiteboard sheet states every key, durability setting, partition count, and retention window with zero hand-waving.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Back-of-the-Envelope Sizing</span><span class="v">Fast whiteboard estimation of throughput (MiB/s), replicated disk storage (RF=3), and consumer-driven partition counts using explicit assumptions.</span></div>
  <div class="kv"><span class="k">Priority Isolation (Bulkhead Topics)</span><span class="v">Splitting urgent traffic (OTPs, payments) and bulk traffic (marketing promos) into separate Kafka topics and consumer groups to prevent Head-of-Line blocking.</span></div>
  <div class="kv"><span class="k">Fan-out on Write vs Fan-out on Read</span><span class="v">Pushing new posts into followers' cached timelines at publish time (fast reads, breaks on celebrities) versus merging followed authors' posts at read time.</span></div>
  <div class="kv"><span class="k">Hybrid Fan-out</span><span class="v">Using Kafka Fan-out on Write for regular users below a follower threshold while bypassing inbox writes for celebrities and merging them on read.</span></div>
  <div class="kv"><span class="k">Telemetry Plane vs Transactional Plane</span><span class="v">Separating high-frequency, short-retention ephemeral streams (driver GPS pings) from strict-order, <code>acks=all</code>, long-retention business state streams (trip payments).</span></div>
  <div class="kv"><span class="k">Head-of-Line (HoL) Blocking</span><span class="v">A slow or massive burst of low-priority records stalling urgent messages queued behind them inside the same FIFO partition.</span></div>
  <div class="kv"><span class="k">Resume-Driven Development (RDD)</span><span class="v">Drawing heavy distributed systems like Kafka onto a small-scale architecture solely for prestige rather than measured technical requirements.</span></div>
  <div class="kv"><span class="k">Transactional Outbox + CDC</span><span class="v">Writing domain data and an outbox event row in one atomic DB transaction, then streaming WAL changes to Kafka via Debezium to eliminate dual-write loss.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Draw Kafka on a system design whiteboard only when you have clear triggers — multi-team fan-out, high sustained throughput/bursts, multi-day replay, strict per-entity ordering, or CDC/stream processing — and explicitly skip Kafka for synchronous CRUD, long 5-minute jobs, or small single-server apps.</li>
  <li>Always back your Kafka cylinder with three numbers: peak ingress/replicated bandwidth, consumer-driven partition count (<code>ceil(Peak/C)</code> rounded to a broker multiple), and retention disk size (never leave default 7-day retention on raw high-frequency telemetry!).</li>
  <li>For <strong>Notifications</strong>, split critical alerts from bulk marketing into separate topics (Kafka has no native per-message priority), pair with idempotent deduplication, and isolate bad tokens to a DLT.</li>
  <li>For <strong>News Feeds</strong>, use <strong>Hybrid Fan-out</strong> so celebrity posts bypass Kafka inbox fan-out and never create a hot partition or rebalance storm.</li>
  <li>For <strong>Ride-Hailing</strong>, split <strong>GPS Telemetry</strong> (keyed by <code>driverId</code>, short retention, LZ4) from <strong>Trip Lifecycle</strong> (keyed by <code>tripId</code>, <code>acks=all</code> + <code>min.insync.replicas=2</code>, 7-day retention, Outbox + idempotent payment ledger) — and never key by <code>cityId</code> or drop the key on state transitions.</li>
  <li>Next up: consolidate everything across 40 real Kafka interview Q&amp;As in <a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">Lesson 10.4</a> and practice end-to-end architecture trade-offs in <a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10.5</a> (and browse the full <a href="/roadmap/system-design">System Design</a> and <a href="/roadmap/backend">Backend</a> roadmaps).</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative reference for Kafka 4.x topic configs (retention.ms, min.insync.replicas, cleanup.policy) and producer/consumer defaults.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/powered-by" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka — Powered By</span><span class="lc-sub">Official catalog of production organizations and architectural patterns running Apache Kafka at scale.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Using Apache Kafka to Process 1 Trillion Messages (2022)</span><span class="lc-sub">Real production architecture lessons: isolating 14 Kafka clusters (~330 nodes) and enforcing one Protobuf schema per topic.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, Automatic Restarts for Unhealthy Kafka Consumers (2023)</span><span class="lc-sub">Why offset-progress monitoring beats shallow connection checks when defending production consumers on Kubernetes.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">Concise architectural blueprint for eliminating dual-write bugs between PostgreSQL and Kafka in payment and trip systems.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Event-Driven Architecture Guides</span><span class="lc-sub">Reference patterns for topic design, stream processing, schema evolution, and microservices integration with Kafka.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.3 · Phỏng vấn thiết kế hệ thống</span>
<h2>Vẽ Apache Kafka lên bảng trắng phỏng vấn thiết kế hệ thống CÓ CON SỐ — thông báo, news feed, đặt xe và biết khi nào KHÔNG nên vẽ</h2>
<p class="lead">Không gì làm rớt điểm phỏng vấn thiết kế hệ thống (system design interview) nhanh hơn việc vẽ đại một khối ghi chữ "Kafka" lên bảng trắng rồi cứng họng khi người phỏng vấn hỏi: <em>"Sao không dùng PostgreSQL hay BullMQ cho gọn? Topic này mấy partition, khoá là gì, giữ trên đĩa bao lâu?"</em> Bài này biến toàn bộ kiến thức Kafka từ Chương 1–10 thành bộ vũ khí đi phỏng vấn: bảng 5 dấu hiệu để quyết định <strong>khi nào nên vẽ và khi nào KHÔNG nên vẽ Kafka</strong>, công thức định cỡ bảng trắng bấm trong 60 giây, phân tích sâu ba đề bài kinh điển nhất — <strong>hệ thống thông báo đa kênh</strong>, <strong>bảng tin mạng xã hội (news feed)</strong> và <strong>hệ thống đặt xe (ride-hailing)</strong> — kèm ba chương trình mô phỏng Node.js chạy thật ra số đếm cụ thể, lệnh CLI Kafka 4.x cùng mã Node.js/Spring Boot thực tế, và bộ câu hỏi đào sâu hay gặp nhất.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3 — Hàng đợi, nhật ký và pub/sub</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">System Design 2.4 — Giai đoạn 4: cache, bản sao đọc và hàng đợi</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1 — Ước lượng nhanh bằng số đo thật</a> và <a href="/courses/api-design/learn?lessonSlug=api-11-3-feed-chat">API Design 11.4 — Phỏng vấn: thiết kế API cho news feed</a>: bạn đã nắm bản chất khác nhau giữa hàng đợi công việc, nhật ký chỉ ghi thêm và pub/sub, cách ước lượng năng lực chung, áp suất ngược (backpressure) và phân trang kiểu cursor cho bảng tin. <strong>Bài này không giảng lại phần nền đó mà đi sâu riêng góc độ đặt Apache Kafka lên bảng trắng phỏng vấn</strong>: bảo vệ khối Kafka bằng con số thông lượng, số partition, khoá partition, độ bền <code>acks</code> và thời gian lưu giữ cho ba bài toán Thông báo, News Feed và Đặt xe — cùng cách sống sót qua câu hỏi xoáy "chỗ nào vỡ trước?".</p></div>

<h3>1. Khi nào vẽ Kafka lên sơ đồ phỏng vấn — và khi nào tuyệt đối KHÔNG vẽ</h3>
<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng bạn vẽ sơ đồ điện cho một công trình. Không ai lắp trạm biến áp công nghiệp 3 pha cho một căn phòng trọ sinh viên chỉ vì toà nhà 40 tầng dùng nó — bạn chỉ kéo trạm biến áp khi có hàng chục tầng cùng tiêu thụ công suất lớn liên tục và cần từng cầu dao đóng ngắt độc lập. Trên bảng trắng system design, <strong>Apache Kafka chính là trạm biến áp xương sống sự kiện đó</strong>. Người phỏng vấn cực kỳ nhạy với bệnh "thiết kế theo CV" (Resume-Driven Development — vẽ Kafka vào mọi bài cho ngầu) và đánh giá rất cao ứng viên biết rõ cả lúc Kafka toả sáng lẫn lúc nó là gánh nặng vô ích (nhớ lại <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Bài 0.9</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Bài 10.1</a>).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nhiều dịch vụ độc lập cùng nghe (Fan-out — rẽ nhánh)</div><div class="lz-nsub">Từ 3 dịch vụ trở lên cần đọc cùng một dòng sự kiện theo tốc độ riêng (vd: thanh toán, thông báo, chống gian lận, chỉ mục tìm kiếm, kho dữ liệu phân tích) mà không tranh mất tin của nhau.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lưu lượng ghi lớn bền vững hoặc sóng tải đột biến</div><div class="lz-nsub">Hàng nghìn tới hàng chục nghìn sự kiện/giây (cảm biến IoT, toạ độ GPS, clickstream, đơn flash sale) nơi ghi tuần tự lên đĩa + page cache thắng áp đảo hàng đợi nằm trong RAM hay quét bảng CSDL.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cần phát lại lịch sử (Replay) &amp; lưu giữ nhiều ngày</div><div class="lz-nsub">Đội ngũ cần tua ngược offset đọc lại sau khi vá bug, bật thêm dịch vụ phân tích mới đọc lại dữ liệu 7 ngày gần nhất, hoặc đối soát dấu vết chuyển trạng thái.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thứ tự nghiêm ngặt theo từng thực thể ở quy mô lớn</div><div class="lz-nsub">Mọi sự kiện của cùng một <code>tripId</code>, <code>orderId</code> hay <code>accountId</code> phải đi đúng thứ tự FIFO nhờ khoá partition trong khi vẫn mở rộng ngang giữa các thực thể khác nhau.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đường ống CDC / xử lý luồng tách ghép</div><div class="lz-nsub">Đẩy dòng thay đổi WAL từ PostgreSQL (Debezium Outbox / CDC, <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) hoặc tính thống kê theo cửa sổ thời gian (Kafka Streams / Flink, Chương 8).</div></div></div>
</div>

<p>Quan trọng không kém là thuộc lòng bảng <strong>"KHÔNG vẽ Kafka ở đây"</strong>. Chủ động nói với người phỏng vấn <em>"Ở luồng này em cố ý KHÔNG vẽ Kafka vì…"</em> là một trong những dấu hiệu chín chắn mạnh nhất trong phòng phỏng vấn:</p>

<table>
  <thead>
    <tr>
      <th>Tình huống trong đề bài</th>
      <th>Có vẽ Kafka không?</th>
      <th>Nên vẽ gì thay thế?</th>
      <th>Câu giải thích gọn 1 dòng cho người phỏng vấn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Đăng nhập, xem số dư, giữ ghế (yêu cầu–trả lời đồng bộ)</strong></td>
      <td><strong>Không</strong></td>
      <td>REST/gRPC trực tiếp + PostgreSQL (transaction ACID / Redis)</td>
      <td>Client cần kết quả ngay tức thì; nhét Kafka vào đường hỏi–đáp đồng bộ chỉ tăng độ trễ và phải chế mã ghép cặp (correlation ID) rườm rà.</td>
    </tr>
    <tr>
      <td><strong>Việc chạy nặng nhiều phút (nén video FFmpeg, vòng lặp AI dài)</strong></td>
      <td><strong>Không</strong> (cho vòng xử lý nặng)</td>
      <td>Work Queue (BullMQ, AWS SQS, PostgreSQL <code>SKIP LOCKED</code>)</td>
      <td>Việc chậm chặn cứng partition Kafka và vượt trần <code>max.poll.interval.ms</code> (mặc định 5 phút), gây bão rebalance (<a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Bài 10.2</a>). Đó là consumer group thường. <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Share group</a> (4.2+) xác nhận từng bản ghi nên một việc chậm không giữ cả partition, nhưng khoá mỗi bản ghi mặc định chỉ 30 giây và phải gia hạn. Việc chạy nhiều phút hay hẹn giờ vẫn nên nằm ở hàng đợi việc.</td>
    </tr>
    <tr>
      <td><strong>Hẹn giờ trễ tuỳ ý theo từng việc ("nhắc lịch sau 37 giờ")</strong></td>
      <td><strong>Không</strong></td>
      <td>Work Queue có delayed job (BullMQ) hoặc lịch quét DB</td>
      <td>Partition Kafka là nhật ký FIFO ghi nối; không hỗ trợ đặt giờ riêng từng bản ghi hay huỷ một việc lẻ theo ID.</td>
    </tr>
    <tr>
      <td><strong>MVP nhỏ / đồ án nhóm / web 1 VPS (&lt; 200 req/s, 1–2 dịch vụ)</strong></td>
      <td><strong>Không</strong></td>
      <td>PostgreSQL + Redis / BullMQ (xem <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a>)</td>
      <td>Cụm Kafka KRaft chạy production cần tối thiểu 3 broker kèm giám sát, vận hành — phí tiền và công khi 1 VPS dư sức gánh tải.</td>
    </tr>
    <tr>
      <td><strong>Thông báo đa kênh, News Feed hybrid, Đặt xe (GPS + Chuyến đi)</strong></td>
      <td><strong>Có</strong> (kèm con số định cỡ)</td>
      <td>Kafka làm xương sống sự kiện + Redis/DB/Work Queue đúng chỗ</td>
      <td>Hội tụ đủ rẽ nhánh nhiều đội, đệm sóng tải lớn, thứ tự theo thực thể và lưu giữ nhiều ngày trên đĩa rẻ.</td>
    </tr>
  </tbody>
</table>


<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Em đặt Kafka giữa Dịch vụ A và Dịch vụ B để hệ thống mở rộng tốt!"</strong> Khi người phỏng vấn nghe bạn thả hình trụ Kafka giữa hai dịch vụ mà không kèm con số, câu phản đòn ngay lập tức sẽ là: <em>"Thế topic đó mấy partition? Key là gì? Dịch vụ B sập giữa chừng thì sao?"</em> Nếu bạn lúng túng quá 15 giây, việc vẽ Kafka còn trừ điểm nặng hơn là giữ một cuộc gọi API hay hàng đợi đơn giản. Quy tắc vàng: không bao giờ vẽ hình trụ Kafka trừ khi bạn đọc luôn được <strong>cách tách topic, khoá partition, số partition, độ bền (<code>acks</code>) và thời gian lưu giữ (<code>retention</code>)</strong>.</p></div>

<h3>2. Định cỡ Kafka trên bảng trắng trong 60 giây (nêu rõ mọi giả định)</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>, bạn đã học công thức chọn số partition <code>N = max(ceil(Peak / P), ceil(Peak / C))</code>. Trong buổi phỏng vấn 45 phút không có bảng tính Excel, bạn chỉ cần thuộc 4 phép nhân chia gọn gàng và đọc to giả định lên bảng trắng:</p>
<ol>
  <li><strong>Băng thông ghi đỉnh (MiB/s):</strong> <code>Peak_tin_s * Co_ban_ghi_byte / 1024^2</code>. Nhân với hệ số nhân bản (<code>RF = 3</code>) để ra tổng băng thông ghi toàn cụm.</li>
  <li><strong>Dung lượng đĩa theo thời gian lưu giữ (Retention):</strong> <code>TB_tin_s * Co_ban_ghi_byte * 3600 * So_gio_luu * RF * 1.2</code> (hệ số <code>1.2</code> trừ hao cho tệp index, header và siêu dữ liệu). Luôn soi kỹ xem mặc định 7 ngày (<code>log.retention.hours=168</code>) có hợp lý không — với 50.000 toạ độ GPS/giây, giữ 7 ngày làm phình đĩa gấp <strong>168 lần</strong> so với giữ 1 giờ!</li>
  <li><strong>Số partition tối thiểu:</strong> <code>max(ceil(Peak_MiB_s / P), ceil(Peak_tin_s / C))</code> — ví dụ <code>max(ceil(Peak_MiB_s / 10), ceil(Peak_tin_s / Toc_do_1_consumer))</code> (giả sử trần ghi 1 partition <code>P = 10 MiB/s</code>, tuỳ phần cứng NVMe/nén). Trong gần như mọi bài phỏng vấn thực tế, <strong>tốc độ xử lý của 1 consumer <code>C</code> (gọi DB/Redis/APNs/SMTP)</strong> — chứ KHÔNG phải tốc độ ghi đĩa của broker — mới là nút cổ chai quyết định số partition!</li>
  <li><strong>Làm tròn bội số đẹp theo số broker:</strong> Làm tròn lên bội số của số broker (vd 6 broker → 12, 24, 36 partition) để leader và consumer chia đều tăm tắp, không bị lệch tải.</li>
</ol>

<p><strong>Demo 1 — Mô phỏng bảng tính định cỡ bảng trắng cho cả 3 đề bài phỏng vấn (+ 1 web 1 VPS):</strong> Chạy tệp <code>chay/kafka-10-3-system-design/01-mo-phong-uoc-luong-bang-trang.mjs</code> để thấy cả 4 công thức tính chính xác theo đơn vị nhị phân (1 MiB = 1.024² B, 1 GiB = 1.024³ B, 1 TiB = 1.024⁴ B):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-3-system-design/01-mo-phong-uoc-luong-bang-trang.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Chạy: node chay/kafka-10-3-system-design/01-mo-phong-uoc-luong-bang-trang.mjs</span>
const RF = Number(process.env.RF ?? 3);
const BROKERS = Number(process.env.BROKERS ?? 6);
const OVERHEAD = Number(process.env.OVERHEAD ?? 1.2);
const PRODUCER_PART_MB_S = Number(process.env.PRODUCER_PART_MB_S ?? 10);

<span class="tok-comment">// Tính băng thông đỉnh (MiB/s), đĩa lưu giữ (RF=3) và số partition theo consumer</span>
const peakInMiBs = (s.peakRps * s.payloadBytes) / MIB;
const clusterWriteMiBs = peakInMiBs * RF;
const totalBytes = s.avgRps * s.payloadBytes * 3600 * s.retentionHours * RF * OVERHEAD;
const pByWrite = Math.max(1, Math.ceil(peakInMiBs / PRODUCER_PART_MB_S));
const pByConsumer = Math.max(1, Math.ceil(s.peakRps / s.consumerRps));
const pMin = Math.max(pByWrite, pByConsumer);</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — phép tính ước lượng tất định theo giả định ghi ở dòng đầu; máy bạn sẽ ra đúng con số này):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Bảng tính định cỡ Kafka trên bảng trắng (Back-of-the-Envelope) ===
Giả định: RF=3, cụm=6 broker, hệ số index/header=1.2x, trần ghi 1P=10 MiB/s (1 MiB = 1024^2 B)

Hệ thống                           | Peak/s |  Vào MiB/s | Ghi RF3 | Lưu giữ | Đĩa (RF3)  | P tối thiểu | P đẹp | Kết luận
--------------------------------------------------------------------------------------------------------------------------
1. Thong bao da kenh (OTP+Push)    |  12000 |       6.87 |    20.6 |      3d |   1.27 TiB |          20 |    24 | VE KAFKA (tach topic uu tien)
2. News Feed (post + tuong tac)    |  20000 |      19.53 |    58.6 |      7d |  10.14 TiB |          20 |    24 | VE KAFKA (hybrid voi celeb)
3A. Dat xe: GPS tai xe (Telemetry) |  50000 |      12.21 |    36.6 |      1h |  77.25 GiB |          20 |    24 | VE KAFKA (retention ngan, lz4)
3B. Dat xe: Vong doi chuyen (Trip) |   3000 |       4.39 |    13.2 |      7d |   2.43 TiB |          10 |    12 | VE KAFKA (acks=all, Outbox)
4. Web nho (mot may chu nho)       |     50 |       0.05 |     0.1 |      1d |   2.97 GiB |           1 |   N/A | KHONG VE KAFKA (PG/BullMQ du)

Đối chiếu chi phí retention cho luồng GPS tài xế:
  - Giữ 1 giờ (đủ tính ETA &amp; phát lại nóng): 77.25 GiB
  - Để mặc định 7 ngày (168 giờ)           : 12.67 TiB (gấp 168x đĩa!)
Nhận xét: Trên bảng trắng, nút cổ chai quyết định số partition hầu như luôn là tốc độ consumer (ceil(Peak/C)), không phải băng thông ghi.</div>

<p>Nhìn hai con số "ăn điểm tuyệt đối" ngay trong bảng trên:</p>
<ul>
  <li><strong>Băng thông ghi trông nhỏ, chính tốc độ consumer mới quyết định số partition:</strong> Kể cả ở mức <code>50.000</code> toạ độ GPS/giây (256 B/tin), luồng vào chỉ là <code>12,21 MiB/s</code> (<code>36,6 MiB/s</code> với RF=3) — đĩa chỉ cần 2 partition là ghi kịp! Nhưng vì mỗi consumer cập nhật chỉ mục vị trí chỉ xử lý được <code>2.500</code> tin/giây, bạn vẫn cần tối thiểu <code>20</code> partition (làm tròn <code>24</code> cho cụm 6 broker).</li>
  <li><strong>Tính retention tiết kiệm hàng chục terabyte SSD:</strong> Để nguyên mặc định 7 ngày (<code>168h</code>) cho dòng GPS thô làm dung lượng đĩa vọt từ <code>77,25 GiB</code> (1 giờ) lên <code>12,67 TiB</code> — <strong>đắt gấp 168 lần</strong> cho những toạ độ cũ chẳng ai đọc lại trên Kafka (lịch sử lộ trình chuyến đi nên nén đẩy sang lưu trữ đối tượng S3/R2, không để trên SSD nóng của broker!).</li>
</ul>

<h3>3. Thiết kế #1 — Hệ thống thông báo đa kênh (Push, SMS, Email, In-App)</h3>
<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung cây cầu một làn dẫn vào bệnh viện thành phố giờ tan tầm. Xe cấp cứu (mã OTP đăng nhập, cảnh báo biến động số dư, đặt lại mật khẩu) và xe tải chở tờ rơi quảng cáo (chiến dịch khuyến mãi gửi tới 2 triệu người dùng) không thể đi chung một làn duy nhất. Nếu 500 chiếc xe tải vào cầu trước, mọi xe cấp cứu đều bị kẹt cứng phía sau suốt 20 phút — dù bên trong bệnh viện đang trống chục phòng trực!</p>
<p><strong>Vì sao vẽ Kafka hợp lý:</strong> Nhiều dịch vụ nguồn (Đơn hàng, Xác thực, Thanh toán, Tiếp thị) cùng phát sự kiện thông báo; nhiều nhóm tiêu thụ theo kênh (iOS APNs, Android FCM, Email SMTP, SMS Gateway, In-App WebSocket) cộng thêm dịch vụ Kiểm toán/Phân tích đọc độc lập; các cổng bên ngoài (SMS/APNs) hay giới hạn tốc độ hoặc chập chờn nên Kafka làm vùng đệm trên đĩa mà không làm chậm hay mất đơn của dịch vụ gọi. <em>(Kiến trúc sản phẩm thông báo đầy đủ gồm gom lô, mẫu tin và cài đặt người dùng sẽ học kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">System Design 6.4</a>, đang soạn.)</em></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dịch vụ nguồn + Outbox</span><span class="lz-d">Auth, Thanh toán, Tiếp thị ghi DB + Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) hoặc gửi qua Cổng Thông báo kèm mã chống trùng tất định <code>notificationId</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tách topic theo độ ưu tiên</span><span class="lz-d">Tuyệt đối không dồn chung 1 topic! Tách <code>notif.critical.v1</code> (OTP, cảnh báo gian lận, thanh toán — key <code>userId</code>, cụm worker riêng chạy hết tốc lực) khỏi <code>notif.marketing.v1</code> (tin khuyến mãi lô lớn — worker có giới hạn tốc độ).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Consumer Group theo từng kênh</span><span class="lz-d">Mỗi kênh một nhóm riêng (<code>cg.notif.push</code>, <code>cg.notif.email</code>, <code>cg.notif.sms</code>) cộng <code>cg.notif.audit</code>. Mỗi consumer kiểm cài đặt tắt thông báo của người dùng, rate limit, và kho chống trùng (Redis/PG <code>UNIQUE(notification_id, channel)</code>) để thử lại không bao giờ gửi 2 tin OTP/biên lai giống hệt nhau.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Retry không chặn &amp; DLT</span><span class="lz-d">Lỗi tạm thời từ nhà cung cấp (429/503) đẩy sang topic thử lại trễ (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>); lỗi vĩnh viễn (token thiết bị FCM/APNs đã gỡ app) chuyển thẳng vào <code>notif.*.dlt</code> và đánh dấu vô hiệu hoá token đó.</span></div>
</div>

<h3>4. Thiết kế #2 — Bảng tin mạng xã hội (News Feed: Fan-out on Write vs Hybrid)</h3>
<p><strong>Liên tưởng đời thường:</strong> Có hai cách phát bản tin trong một khu phố. Với người dân bình thường có 200 bạn bè, mỗi khi họ viết bài, nhân viên bưu điện bỏ sẵn tờ rơi vào hộp thư của cả 200 người bạn ngay lúc đăng (<strong>Fan-out on Write — phân tán lúc ghi</strong>) để sáng ra ai mở hộp thư cũng đọc tức thì. Nhưng với một ca sĩ nổi tiếng có 10 triệu người theo dõi vừa đăng ảnh, bỏ 10 triệu tờ rơi vào 10 triệu hộp thư sẽ làm tê liệt cả bưu cục! Thay vào đó, ta dán bài của ca sĩ lên bảng tin công cộng; khi ai mở hộp thư ra thì liếc thêm bảng tin đó rồi gộp lại (<strong>Fan-out on Read — gom lúc đọc</strong>). Kết hợp cả hai gọi là <strong>Hybrid Fan-out (phân tán lai)</strong>.</p>
<p><strong>Kafka nằm ở đâu trên sơ đồ News Feed:</strong> Khi người dùng bấm đăng bài, Dịch vụ Bài viết (Post Service) lưu bài xuống PostgreSQL/lưu trữ đối tượng, phát sự kiện <code>feed.post.created.v1</code> (khoá <code>authorId</code>) vào Kafka rồi trả <code>201 Created</code> ngay lập tức. Nhiều Consumer Group độc lập đọc chung topic đó: (1) <code>cg.feed.fanout</code> đẩy <code>postId</code> vào hộp thư bảng tin trên Redis (Sorted Set) cho tác giả thường, (2) <code>cg.feed.search</code> cập nhật chỉ mục tìm kiếm, (3) <code>cg.feed.moderation</code> kiểm duyệt nội dung độc hại, và (4) <code>cg.feed.analytics</code> nạp dữ liệu cho bộ xếp hạng. <em>(Mô hình dữ liệu bảng tin và xếp hạng trọn vẹn sẽ học kỹ ở <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">System Design 6.1</a>, đang soạn.)</em></p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Luồng ghi (API)</span><span class="lz-v">Post Service lưu bài vào DB + Outbox → phát <code>feed.post.created.v1</code> với key <code>authorId</code> kèm siêu dữ liệu cờ <code>isCelebrity</code> (hoặc số lượng follower).</span></div>
  <div class="lz-layer"><span class="lz-k">Xương sống Kafka</span><span class="lz-v"><code>feed.post.created.v1</code> (vd 24P, RF=3, lưu 7 ngày). Tách hoàn toàn độ trễ bấm nút "Đăng" khỏi công việc phân tán, đồng thời cấp dữ liệu song song cho Tìm kiếm, Kiểm duyệt, Thông báo và Phân tích.</span></div>
  <div class="lz-layer"><span class="lz-k">Consumer Fan-out lai</span><span class="lz-v">Nếu <code>followers &lt;= 10.000</code> (người dùng thường): lấy danh sách người theo dõi đang hoạt động rồi ghi <code>postId</code> vào hộp thư Redis của từng người. Nếu <code>followers &gt; 10.000</code> (người nổi tiếng): bỏ qua hoàn toàn bước ghi hộp thư!</span></div>
  <div class="lz-layer"><span class="lz-k">Luồng đọc (Trộn)</span><span class="lz-v">Feed Read API đọc hộp thư dựng sẵn từ Redis (cực nhanh) + kéo vài bài mới nhất của những người nổi tiếng mà người dùng theo dõi (đã cache sẵn theo từng celeb), trộn, xếp hạng và trả JSON phân trang cursor (<a href="/courses/api-design/learn?lessonSlug=api-11-3-feed-chat">API Design 11.4</a>).</span></div>
</div>

<p><strong>Demo 2 — Mô phỏng chạy thật cả Thiết kế #1 (Tách topic ưu tiên Thông báo) lẫn Thiết kế #2 (News Feed Hybrid Fan-out):</strong> Chạy <code>chay/kafka-10-3-system-design/02-mo-phong-thong-bao-va-feed-fanout.mjs</code> để nhìn tận mắt số mã OTP vỡ SLA, số bản trùng được chặn, số token hỏng vào DLT và độ lệch partition nóng do người nổi tiếng gây ra:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-3-system-design/02-mo-phong-thong-bao-va-feed-fanout.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Chạy: node chay/kafka-10-3-system-design/02-mo-phong-thong-bao-va-feed-fanout.mjs</span>
<span class="tok-comment">// Phần A: Tách topic critical (OTP) vs bulk (khuyến mãi) + chống trùng idempotent + DLT</span>
if (seenIds.has(item.id)) { dupSuppressed++; continue; }
seenIds.add(item.id);
if (item.badToken) { dltRouted++; continue; }

<span class="tok-comment">// Phần B: Hybrid fan-out bỏ qua tài khoản người nổi tiếng (&gt; FANOUT_THRESHOLD follower)</span>
if (hybrid &amp;&amp; post.followers &gt; FANOUT_THRESHOLD) {
  bypassedToPull++;
  continue; <span class="tok-comment">// trộn lúc đọc thay vì làm nghẽn 1 partition Kafka</span>
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — mô phỏng tất định):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mô phỏng Thiết kế #1 (Thông báo đa kênh) &amp; #2 (News Feed Fan-out) ===

--- PHẦN A: HỆ THỐNG THÔNG BÁO (1800 tin khuyến mãi + 120 OTP + 12 bản trùng retry) ---
[A1 — 1 topic chung notifications.all (6P)]   OTP giao=120 | chờ p95=6 nhịp, max=6 nhịp | vỡ SLA(&gt;2)=120 | chặn trùng=12 | DLT=15
[A2 — Tách topic ưu tiên critical + bulk]    OTP giao=120 | chờ p95=2 nhịp, max=2 nhịp | vỡ SLA(&gt;2)=0 | chặn trùng=12 | DLT=15

--- PHẦN B: NEWS FEED (200 bài thường × 300 follower + 2 bài celeb × 50000 follower) ---
[B1 — Fan-out on Write thuần (mọi tác giả vào Kafka)]
  ghi_Redis_theo_P : P0:9600 P1:11400 P2:11700 P3:59000 P4:58700 P5:9600
  tong_ghi=160000 | partition_nong=P3(59000 ghi) | lech=6.15x | thoi_gian_xong_P_nong=11.80s
[B2 — Hybrid Fan-out (ngưỡng &gt; 10000 follower tách sang Pull-on-Read)]
  ghi_Redis_theo_P : P0:9600 P1:11400 P2:11700 P3:9000 P4:8700 P5:9600
  tong_ghi=60000 | bo_qua_fanout=2 bài celeb | lech=1.34x | thoi_gian_xong_P_nong=2.34s</div>

<p>Đọc những con số đó bằng con mắt của người chấm phỏng vấn:</p>
<ul>
  <li><strong>Thông báo (Phần A):</strong> Khi dồn chung vào 1 topic (<code>A1</code>), toàn bộ <strong>120/120 mã OTP</strong> đều vỡ SLA (&gt; 2 nhịp, chờ tới 6 nhịp sau đống tin khuyến mãi). Chỉ cần tách thành hai topic <code>critical</code> và <code>bulk</code> (<code>A2</code>), số OTP vỡ SLA tụt thẳng từ <code>120</code> về <strong><code>0</code></strong>, đồng thời kho chống trùng chặn sạch <code>12</code> bản gửi lặp và cách ly <code>15</code> token thiết bị hỏng sang DLT mà không làm kẹt bất kỳ partition nào.</li>
  <li><strong>News Feed (Phần B):</strong> Ở chế độ Fan-out on Write thuần (<code>B1</code>), chỉ riêng 2 bài của người nổi tiếng đã ép <code>P3</code> và <code>P4</code> phải gánh tới <code>59.000</code> và <code>58.700</code> lệnh ghi hộp thư Redis — tạo độ lệch <strong><code>6,15x</code></strong>, mất <code>11,80 giây</code> mới rút xong và kéo chậm mọi người dùng thường nằm chung <code>P3</code>/<code>P4</code>! Chuyển sang Hybrid Fan-out (<code>B2</code>) giảm tổng lệnh ghi từ <code>160.000</code> xuống <code>60.000</code>, hạ độ lệch còn <code>1,34x</code> và cắt thời gian xả partition nặng nhất từ <code>11,80s</code> xuống còn <strong><code>2,34s</code></strong>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Kafka có mức ưu tiên tin nhắn mà!" và "Cứ đẩy bài người nổi tiếng vào Kafka để fan-out!"</strong> Hai cú sẩy chân kinh điển trên bảng trắng! Thứ nhất, Apache Kafka <strong>KHÔNG có hàng đợi ưu tiên (priority queue)</strong> bên trong một partition — mọi partition đều chạy FIFO tuyệt đối. Muốn OTP đi trước tin quảng cáo, bạn BẮT BUỘC phải tách thành các topic riêng (kèm consumer group và nhóm worker riêng). Thứ hai, nhét lượt fan-out 5 triệu follower của người nổi tiếng vào 1 hàm xử lý consumer Kafka chắc chắn tạo partition nóng và dễ vượt <code>max.poll.interval.ms</code> gây bão rebalance — luôn vẽ Hybrid Fan-out (hoặc chia lô fan-out) ngay từ đầu.</p></div>

<h3>5. Thiết kế #3 — Hệ thống đặt xe (Tách 2 mặt phẳng: Toạ độ GPS vs Vòng đời chuyến đi)</h3>
<p><strong>Liên tưởng đời thường:</strong> Một sân bay luôn vận hành hai hệ thống tách biệt hoàn toàn. <strong>Màn hình radar</strong> cập nhật toạ độ GPS của máy bay mỗi vài giây — nếu một chấm radar bị nhiễu rớt mất, không ai đóng cửa sân bay cả vì 3 giây sau chấm mới lại hiện lên, và cũng chẳng ai giữ từng chấm radar thô đó trên đĩa nóng suốt 7 ngày. Ngược lại, <strong>sổ thu tiền vé và hành lý</strong> có tần suất ít hơn rất nhiều, nhưng mất dù chỉ một hoá đơn hay đảo ngược "đã lên máy bay" trước "đã check-in" đều là thảm hoạ. Hệ thống đặt xe (kiểu Grab/Uber/Be) có cấu trúc y hệt như vậy.</p>
<p>Đây chính là điểm phân biệt ứng viên tầm trung với ứng viên giỏi trong phỏng vấn: <strong>tuyệt đối không nhét chung dòng toạ độ GPS tài xế tần suất cực cao với dòng sự kiện trạng thái chuyến đi (liên quan tiền bạc) vào cùng một topic Kafka</strong>. Khoá partition, độ bền (<code>acks</code>), thuật toán nén và thời gian lưu giữ của hai dòng này trái ngược nhau hoàn toàn:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mặt phẳng 1 · Đo đạc</span><span class="lz-t"><code>ride.driver.locations.v1</code></span><span class="lz-d"><strong>Key:</strong> <code>driverId</code> (độ phân tán cao, tránh partition nóng theo thành phố!). <strong>Lưu lượng:</strong> rất lớn (vd 50k/s). <strong>Cấu hình:</strong> <code>compression.type=lz4</code>, <code>retention.ms=3600000</code> (1 giờ) hoặc compacted giữ vị trí mới nhất; consumer cập nhật chỉ mục vị trí (Redis GEO / H3), ETA và bản đồ nhiệt tăng giá (surge).</span></div>
  <div class="lz-step"><span class="lz-k">Mặt phẳng 2 · Nghiệp vụ/Tiền</span><span class="lz-t"><code>ride.trip.lifecycle.v1</code></span><span class="lz-d"><strong>Key:</strong> <code>tripId</code> (FIFO tuyệt đối: <code>REQUESTED → ASSIGNED → STARTED → COMPLETED</code>). <strong>Cấu hình:</strong> <code>acks=all</code>, <code>enable.idempotence=true</code>, <code>RF=3</code>, <code>min.insync.replicas=2</code>, <code>retention.ms=604800000</code> (7 ngày), phát qua PostgreSQL Transactional Outbox.</span></div>
  <div class="lz-step"><span class="lz-k">Consumer độc lập</span><span class="lz-t">Ghép chuyến, Thanh toán, Hoá đơn, Chống gian lận</span><span class="lz-d">Mỗi miền nghiệp vụ dùng một consumer group riêng. Dịch vụ Thanh toán ghi sổ cái idempotent trên PostgreSQL với khoá <code>UNIQUE(trip_id, event_type)</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>) để phát lại không bao giờ trừ tiền khách 2 lần.</span></div>
</div>

<p><strong>Demo 3 — Mô phỏng chạy thật hệ thống Đặt xe: Gộp chung 1 topic vs Bỏ key sửa vội vs Tách 2 mặt phẳng:</strong> Chạy <code>chay/kafka-10-3-system-design/03-mo-phong-dat-xe-hai-luong.mjs</code> khi 80% lưu lượng tập trung ở một siêu đô thị (TP.HCM), leader sập ở nhịp 7, và ai đó thử "chữa vội" partition nóng bằng cách bỏ key:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-3-system-design/03-mo-phong-dat-xe-hai-luong.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Chạy: node chay/kafka-10-3-system-design/03-mo-phong-dat-xe-hai-luong.mjs</span>
<span class="tok-comment">// Kịch bản 2 (Đúng): Tách Mặt phẳng GPS (key=driverId, retention ngắn)</span>
<span class="tok-comment">// khỏi Mặt phẳng Chuyến đi (key=tripId, acks=all + min.insync.replicas=2, 7 ngày)</span>
const driverId = &#96;DRV-&#36;{g % 400}&#96;;
gpsQueues[hashKey(driverId)].push({ kind: &#39;GPS&#39;, createdAt: t });

const p = hashKey(tripId); <span class="tok-comment">// giữ FIFO chặt cho cả 4 trạng thái của cùng 1 chuyến</span>
for (let s = 0; s &lt; TRIP_STATES.length; s++) {
  tripQueues[p].push({ kind: &#39;TRIP&#39;, tripId, stateIdx: s, createdAt: t });
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — mô phỏng tất định):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mô phỏng Thiết kế #3: Đặt xe — Gộp chung 1 topic vs Bỏ key vs Tách 2 mặt phẳng ===

Đề bài: 10 nhịp × 800 GPS/nhịp + 100 chuyến (400 sự kiện trạng thái, 40/nhịp), sập leader ở nhịp 7
[1A — Gộp chung ride.events (key=cityId, acks=1, 7d)]      Chờ max chuyến=18 nhịp | Mất sự kiện chuyến=20 | Sai thứ tự=0 | Đĩa(RF3)=415.3 GiB
[1B — Gộp chung nhưng bỏ key (round-robin, acks=1, 7d)]    Chờ max chuyến=2 nhịp | Mất sự kiện chuyến=20 | Sai thứ tự=54 | Đĩa(RF3)=415.3 GiB
[2  — Tách 2 mặt phẳng (GPS 1h + Trip acks=all 7d)]       Chờ max chuyến=0 nhịp | Mất sự kiện chuyến=0 (rớt GPS lẻ=20) | Sai thứ tự=0 | Đĩa(RF3)=71.3 GiB

Kết luận: Tách 2 mặt phẳng cắt chờ chuyến từ 18 về 0 nhịp, chặn hoàn toàn mất sự kiện tiền/chuyến (20 -&gt; 0) lẫn loạn thứ tự (54 -&gt; 0), và giảm đĩa từ 415.3 GiB xuống 71.3 GiB.</div>

<p>Nhìn cả ba lỗi lộ rõ trên cùng một bảng: ở <code>1A</code>, chọn <code>key=cityId</code> làm sự kiện chuyến đi phải xếp hàng chờ <code>18</code> nhịp sau biển toạ độ GPS của TP.HCM, tốn oan <code>415,3 GiB</code> đĩa giữ GPS cũ 7 ngày, và mất <code>20</code> sự kiện chuyến đi khi <code>acks=1</code> gặp leader sập. Ở <code>1B</code>, chữa vội partition nóng bằng cách bỏ key (chia vòng round-robin) lập tức sinh ra <strong><code>54</code> lỗi nhảy cóc/sai thứ tự trạng thái</strong> (vd <code>COMPLETED</code> tới trước <code>STARTED</code>!). Chỉ thiết kế Tách 2 mặt phẳng (<code>2</code>) mới đạt đồng thời <code>0</code> nhịp chờ, <code>0</code> mất sự kiện chuyến, <code>0</code> sai thứ tự và giảm gần <strong>6 lần đĩa</strong> (<code>71,3 GiB</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chọn <code>cityId</code> làm partition key cho hệ thống đặt xe, hoặc xoá key để chữa lệch tải.</strong> Một siêu đô thị như TP.HCM hay Hà Nội chiếm phần lớn lưu lượng cả nước, biến <code>key=cityId</code> thành partition nóng ngay lập tức (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Bài 10.2</a>). Ngược lại, bỏ key trên sự kiện vòng đời chuyến đi sẽ rải <code>STARTED</code> và <code>COMPLETED</code> ra nhiều partition khác nhau khiến hệ thống thanh toán có thể chạy trước khi chuyến đi kịp bắt đầu. Luôn dùng <code>driverId</code> (độ phân tán cao) cho GPS và <code>tripId</code> (FIFO theo từng chuyến) cho vòng đời chuyến đi.</p></div>

<h3>6. Lệnh CLI Kafka 4.x, mã Node.js (KafkaJS) và Spring Boot thật đứng sau sơ đồ bảng trắng</h3>
<p>Khi người phỏng vấn hỏi sâu từ sơ đồ xuống tầng cài đặt thật, việc đọc trúng tên cấu hình topic và khung mã Node.js hoặc Java/Spring Boot giúp bài thiết kế của bạn thuyết phục tuyệt đối. <em>(Ba khối dưới đây không chạy trong bài — cần cụm broker Apache Kafka 4.4.0 dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> kèm thư viện KafkaJS / Spring Kafka; hành vi tương đương về chia làn ưu tiên, fan-out lai và tách 2 mặt phẳng đã chạy kiểm chứng thật ở Demo 1–3 phía trên.)</em></p>

<p><strong>1. Hai lệnh tạo topic Kafka 4.x đối lập cho 2 mặt phẳng hệ thống Đặt xe</strong> (chạy trên broker KRaft ở máy bạn rồi kiểm bằng <code>--describe</code> để thấy các cột <code>Partition</code>, <code>Leader</code>, <code>Replicas</code> và <code>Isr</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Mặt phẳng 1: GPS tài xế tần suất cao — giữ ngắn 1 giờ, nén LZ4</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create &#92;
  --topic ride.driver.locations.v1 --partitions 24 --replication-factor 3 &#92;
  --config retention.ms=3600000 &#92;
  --config compression.type=lz4 &#92;
  --config cleanup.policy=delete

<span class="tok-comment"># Mặt phẳng 2: Vòng đời chuyến đi (tiền bạc) — độ bền chặt, giữ 7 ngày, cấm bầu unclean</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create &#92;
  --topic ride.trip.lifecycle.v1 --partitions 12 --replication-factor 3 &#92;
  --config min.insync.replicas=2 &#92;
  --config unclean.leader.election.enable=false &#92;
  --config retention.ms=604800000</code></pre>

<p><strong>2. Node.js (TypeScript + KafkaJS) — Bộ định tuyến thông báo tách ưu tiên &amp; consumer idempotent</strong> <em>(nhớ lại <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>: dự án mới dùng <code>@confluentinc/kafka-javascript</code> bọc <code>librdkafka</code> với API tương thích KafkaJS)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Không chạy trong bài — cần broker Kafka cục bộ + kafkajs + pool PostgreSQL</span>
import { Kafka } from &#39;kafkajs&#39;;

const kafka = new Kafka({ clientId: &#39;notif-service&#39;, brokers: [&#39;localhost:9092&#39;] });
const producer = kafka.producer({ idempotent: true, maxInFlightRequests: 5 });

<span class="tok-comment">// Gọi 1 lần lúc khởi động dịch vụ; trong KafkaJS, producer.send() sẽ ném lỗi nếu chưa connect()</span>
export async function initNotificationProducer() {
  await producer.connect();
}

export async function publishNotification(evt: {
  notificationId: string; userId: string; priority: &#39;CRITICAL&#39; | &#39;MARKETING&#39;; body: string;
}) {
  <span class="tok-comment">// Cách ly ưu tiên: tách topic để chiến dịch khuyến mãi không chặn mã OTP</span>
  const topic = evt.priority === &#39;CRITICAL&#39; ? &#39;notif.critical.v1&#39; : &#39;notif.marketing.v1&#39;;
  await producer.send({
    topic,
    acks: -1, <span class="tok-comment">// tương đương acks=all</span>
    messages: [{ key: evt.userId, value: JSON.stringify(evt) }],
  });
}

<span class="tok-comment">// Consumer group riêng cho làn OTP khẩn cấp (tắt autoCommit -&gt; commit tay)</span>
const consumer = kafka.consumer({ groupId: &#39;cg.notif.critical.push&#39; });

type PushWorkerDeps = {
  <span class="tok-comment">// SELECT 1 FROM notif_deliveries WHERE notification_id=$1 AND channel=$2 AND status=&#39;SENT&#39;</span>
  isSentSql: (notificationId: string, channel: &#39;push&#39;) =&gt; Promise&lt;boolean&gt;;
  <span class="tok-comment">// INSERT INTO notif_deliveries(notification_id, channel, status) VALUES ($1,$2,&#39;SENT&#39;) ON CONFLICT (notification_id, channel) DO UPDATE SET status=&#39;SENT&#39;</span>
  markSentSql: (notificationId: string, channel: &#39;push&#39;) =&gt; Promise&lt;void&gt;;
  sendPush: (evt: { notificationId: string; userId: string; body: string }, idempotencyKey: string) =&gt; Promise&lt;void&gt;;
  publishToDlt: (raw: Buffer, reason: string) =&gt; Promise&lt;void&gt;;
};

export async function startCriticalPushWorker(deps: PushWorkerDeps) {
  await consumer.connect(); <span class="tok-comment">// Bắt buộc trong KafkaJS trước khi gọi subscribe()/run()</span>
  await consumer.subscribe({ topic: &#39;notif.critical.v1&#39;, fromBeginning: false });
  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ topic, partition, message }) =&gt; {
      const evt = JSON.parse(message.value!.toString());
      <span class="tok-comment">// Kiểm tra đã SENT theo UNIQUE(notification_id, channel) trước; không đánh dấu trước khi gọi APNs/FCM</span>
      const alreadySent = await deps.isSentSql(evt.notificationId, &#39;push&#39;);
      if (!alreadySent) {
        try {
          <span class="tok-comment">// Gọi APNs/FCM có timeout chặt + idempotency key; chỉ chốt SENT SAU KHI gửi thành công</span>
          await deps.sendPush(evt, evt.notificationId + &#39;:push&#39;);
          await deps.markSentSql(evt.notificationId, &#39;push&#39;);
        } catch (err: any) {
          if (err?.code === &#39;INVALID_DEVICE_TOKEN&#39;) {
            await deps.publishToDlt(message.value!, err.code);
          } else {
            <span class="tok-comment">// Lỗi tạm thời (503/timeout): không đánh dấu SENT, ném lỗi để đẩy sang retry topic, không mất OTP</span>
            throw err;
          }
        }
      }
      const nextOffset = (BigInt(message.offset) + 1n).toString();
      await consumer.commitOffsets([{ topic, partition, offset: nextOffset }]);
    },
  });
}</code></pre>

<p><strong>3. Java / Spring Boot (Spring for Apache Kafka) — Consumer News Feed Fan-out lai</strong> <em>(không chạy trong bài; dùng <code>@KafkaListener</code> + xác nhận tay <code>Acknowledgment</code> đã học ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// Không chạy trong bài — cần Spring Boot + spring-kafka + broker Kafka cục bộ</span>
@Service
public class HybridFeedFanoutListener {
  private static final int CELEBRITY_THRESHOLD = 10_000;

  @KafkaListener(
      topics = &quot;feed.post.created.v1&quot;,
      groupId = &quot;cg.feed.fanout&quot;,
      concurrency = &quot;6&quot; <span class="tok-comment">// không vượt quá số partition của topic</span>
  )
  public void onPostCreated(PostCreatedEvent evt, Acknowledgment ack) {
    if (evt.followerCount() &gt; CELEBRITY_THRESHOLD) {
      <span class="tok-comment">// Nhánh người nổi tiếng: bỏ qua ghi hộp thư; API đọc feed sẽ trộn lúc đọc</span>
      ack.acknowledge();
      return;
    }
    fanoutService.pushToFollowerInboxes(evt.authorId(), evt.postId());
    ack.acknowledge(); <span class="tok-comment">// at-least-once: chỉ commit sau khi Redis ZADD idempotent xong</span>
  }
}</code></pre>

<h3>7. Kịch bản nói trong 90 giây, tình huống "nếu… thì sao", bằng chứng thật và góc kẻ xấu</h3>
<p>Khi vẽ Kafka lên bảng trắng, hãy trình bày đúng 5 nhịp ngắn gọn dưới đây để người phỏng vấn thấy ngay tư duy kỹ sư thực chiến thay vì đọc thuộc lòng thuật ngữ:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nêu rõ VÌ SAO dùng Kafka (không nói chung chung "queue")</div><div class="lz-nsub">Chỉ đích danh lý do: rẽ nhánh cho 4+ dịch vụ độc lập, đệm đỉnh 20k tin/s, giữ thứ tự theo thực thể, hay phát lại 7 ngày.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đặt tên Topic &amp; Khoá Partition ngay lúc vẽ</div><div class="lz-nsub">Tách rõ làn ưu tiên / mặt phẳng (vd <code>notif.critical.v1</code> vs <code>notif.marketing.v1</code>; key <code>tripId</code> vs <code>driverId</code>) và chứng minh không bị hot key.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ghi 3 con số lên cạnh hình trụ Kafka</div><div class="lz-nsub">Thông lượng đỉnh (tin/s &amp; MiB/s), số partition (tính theo tốc độ consumer, làm tròn bội số broker), và thời gian lưu giữ + dung lượng đĩa RF=3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chốt độ bền &amp; xử lý góc cạnh</div><div class="lz-nsub">Transactional Outbox phía producer (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>), <code>acks=all</code> + <code>min.insync.replicas=2</code>, consumer idempotent, và retry topic + DLT.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chủ động nêu giám sát &amp; khi hỏng thì sao</div><div class="lz-nsub">Theo dõi consumer lag từng partition, URP và tiến triển offset (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>) — nói rõ hệ thống xuống cấp êm ra sao khi Kafka hay đối tác chậm.</div></div></div>
</div>

<h4>Bốn câu xoáy "Nếu… thì sao?" người phỏng vấn hay tung ra sau khi bạn vẽ xong</h4>
<ul>
  <li><strong>Nếu cổng gửi bên ngoài (APNs/SMS gateway) chết 2 tiếng đúng giờ cao điểm thì sao?</strong> Vì Kafka giữ sự kiện trên đĩa 3–7 ngày, sự kiện mới vẫn vào bình thường mà không đánh sập API gọi vào; consumer lag tăng lên, cảnh báo kêu, và khi đối tác sống lại (hoặc chuyển sang nhà cung cấp SMS dự phòng), consumer xả dần hàng tồn kèm giới hạn tốc độ gửi ra để không đánh sập ngược nhà cung cấp vừa hồi sinh.</li>
  <li><strong>Nếu lệnh ghi PostgreSQL commit xong, rồi pod Node.js/Spring sập đúng 2 mili-giây trước khi gọi <code>producer.send()</code> thì sao?</strong> Lỗi ghi kép (dual-write)! Chuyến đi/đơn hàng đã nằm trong DB nhưng không có sự kiện Kafka nào phát ra — mất thanh toán và mất thông báo. Cách chặn: <strong>Transactional Outbox + Debezium CDC</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>), ghi dòng nghiệp vụ và dòng outbox trong cùng một transaction PostgreSQL nguyên tử.</li>
  <li><strong>Nếu năm sau lưu lượng tăng gấp 5 lần và 24 partition không còn đủ thì sao?</strong> Nhớ lại <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>: Kafka chỉ cho tăng chứ KHÔNG cho giảm partition, và tăng partition làm đổi kết quả băm <code>murmur2(key) % N</code> — gãy thứ tự các thực thể đang chạy dở và làm lệch topic compaction. Trên bảng trắng, hãy nói rõ chiến lược cấp dư hợp lý từ đầu (vd 24–48P) và di trú sang topic phiên bản mới (<code>.v1 → .v2</code>) khi cần bảo toàn thứ tự chặt.</li>
  <li><strong>Nếu bất ngờ có một đối tác hoặc cơ sở đại học chiếm tới 60% lưu lượng thì sao?</strong> Chuyển sang khoá ghép mịn hơn hoặc rắc muối (salting) khi không cần thứ tự toàn cục theo khách lớn đó, hoặc tách riêng họ ra một topic cách ly (bulkhead topic) như ở <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Bài 10.2</a>.</li>
</ul>

<p><strong>Bằng chứng thực tế ngoài ngành (có nguồn chính thống):</strong> Trên blog kỹ thuật chính thức (<a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">Cloudflare, 19/07/2022 — "Using Apache Kafka to process 1 trillion inter-service messages"</a>), Cloudflare chia sẻ kinh nghiệm chạy Kafka trên production từ năm 2014 với <strong>14 cụm riêng biệt (~330 node)</strong> trải nhiều trung tâm dữ liệu, giữ kỷ luật chặt như chỉ cho phép một kiểu thông điệp Protobuf trên mỗi topic của cụm Messagebus và tách cụm theo miền tải để một dịch vụ ồn ào không kéo chết phần còn lại. Ở bài viết ngày <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">24/01/2023</a>, họ chỉ ra rằng kiểm tra sống (liveness) trên Kubernetes chỉ xem còn kết nối tới broker là chưa đủ vì consumer bị kẹt vẫn báo "khoẻ", buộc phải theo dõi tiến triển committed offset thực tế. Bạn cũng có thể dẫn định tính danh mục <a href="https://kafka.apache.org/powered-by" target="_blank" rel="noopener">Apache Kafka Powered By</a> khi nhắc các nền tảng lớn dùng Kafka làm xương sống sự kiện — tuyệt đối không tự bịa số liệu hay tỉ lệ phần trăm nội bộ của bất kỳ công ty nào trong buổi phỏng vấn!</p>

<div class="callout danger"><p><strong>Góc kẻ xấu trong phỏng vấn thiết kế hệ thống (kịch bản giả định &amp; cách phòng):</strong> Người phỏng vấn cấp cao rất hay hỏi thêm: <em>"Nếu anh là kẻ tấn công, anh sẽ phá cái sơ đồ Kafka em vừa vẽ kiểu gì?"</em> Hãy chuẩn bị sẵn 2 kịch bản giả định sắc nét sau:</p>
<ul>
  <li><strong>1. Lạm dụng khuếch đại Thông báo / Fan-out (kịch bản giả định):</strong> Kẻ xấu tạo hàng nghìn tài khoản ảo bấm "quên mật khẩu" liên tục để xả OTP hoặc spam tương tác vào bài của người nổi tiếng, làm ngập topic Kafka và đốt sạch hạn mức tiền SMS/Push (tấn công từ chối dịch vụ kiểu đốt ví — financial DoS) đồng thời làm nghẽn người dùng thật. <em>Cách phòng:</em> chặn giới hạn tần suất (rate limit) theo IP và theo tài khoản ngay tại tầng API Gateway TRƯỚC khi ghi vào Kafka, tách topic khẩn cấp khỏi topic hàng loạt, dùng Hybrid Fan-out và đặt cầu dao trần chi phí/hạn mức theo ngày.</li>
  <li><strong>2. Giả mạo toạ độ GPS / Xả rác luồng đo đạc (kịch bản giả định):</strong> Kịch bản tự động gửi toạ độ GPS giả với hàng loạt <code>driverId</code> bịa đặt hoặc phát lại toạ độ cũ nhằm bóp méo giá cước tăng giá (surge pricing) hoặc làm bão hoà băng thông partition của <code>ride.driver.locations.v1</code>. <em>Cách phòng:</em> xác thực chặt thiết bị di động ở biên (JWT ngắn hạn gắn định danh thiết bị), kiểm tính hợp lý của vận tốc/toạ độ trước khi đẩy vào Kafka, bật TLS + SASL + phân quyền ACL theo từng dịch vụ trên broker (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>) để dịch vụ không liên quan không ghi bậy được vào topic vị trí, và bật hạn ngạch băng thông theo client (<code>producer_byte_rate</code>).</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Đi làm thực tế, không đội kỹ thuật bài bản nào vẽ xong trên bảng trắng rồi lên broker production bấm tay tạo topic:</p>
<ul>
  <li><strong>Viết Design Doc &amp; ADR trước khi thêm Kafka:</strong> Trước khi đưa Kafka vào kiến trúc dịch vụ, kỹ sư phải viết bản ghi quyết định kiến trúc (ADR) kèm bảng định cỡ như Demo 1, chứng minh vì sao PostgreSQL/BullMQ/SQS chưa đủ, và chốt rõ <strong>đội sở hữu (topic owner)</strong>.</li>
  <li><strong>Quản lý topic và ACL bằng mã (Terraform / GitOps):</strong> Mọi topic (số partition, <code>retention.ms</code>, <code>min.insync.replicas</code>, <code>cleanup.policy</code>) và quyền ACL theo dịch vụ đều quản lý qua Git + review PR — đặt <code>auto.create.topics.enable=false</code> trên production.</li>
  <li><strong>Duyệt hợp đồng sự kiện (Event Contract &amp; Schema Registry):</strong> Schema Avro/Protobuf/JSON Schema (Chương 5) được kiểm tương thích tự động trong CI để đội producer không thể vô tình làm vỡ 5 đội consumer khác.</li>
  <li><strong>Kiểm thử bằng Testcontainers + Runbook sẵn sàng trước ngày ra mắt:</strong> Kiểm tra consumer idempotent, outbox và DLT chạy trên container Kafka thật trong CI (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>), gắn cảnh báo consumer lag từng partition kèm runbook 1 trang trước khi mở tải thật, và nâng cấp broker cuốn chiếu từng nút một.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher — Phỏng vấn thực tập] "Trong đồ án nhóm / LabFlow của em, em có đặt Apache Kafka giữa backend Express và chức năng gửi email không?"</strong><br />
  <em>Trả lời mẫu:</em> "Dạ không ở quy mô 1 cơ sở trường học. Với tải vài chục request/giây và chỉ 1–2 dịch vụ, dùng bảng Outbox trong PostgreSQL hoặc BullMQ trên Redis đã có sẵn thử lại, hẹn giờ và không tốn công vận hành cụm 3 broker. Em chỉ đưa Kafka vào khi tải tăng lên nhiều, có từ 3–4 dịch vụ độc lập (thông báo, phân tích IoT, kiểm toán, thanh toán) cùng đọc chung dòng sự kiện và cần phát lại nhiều ngày."<br />
  <em>Câu đào sâu "vì sao":</em> "Nếu LabFlow mở rộng ra 50 trường với 5.000 gói cảm biến IoT/giây và 4 đội cùng đọc thì sao?" → Giải thích lúc đó mới chuyển sang Kafka nhờ lưu giữ đĩa tuần tự giá rẻ, nhiều consumer group độc lập và khả năng replay.<br />
  <em>Lỗi hay gặp:</em> Trả lời "Dạ có, Kafka nhanh và công ty lớn hay dùng!" — lộ ngay tư duy chạy theo công nghệ mà không tính chi phí vận hành.</li>

  <li><strong>[Junior] "Em vẽ Kafka cho Hệ thống thông báo. Đội Marketing vừa bắn chiến dịch khuyến mãi 2 triệu người dùng khiến mã OTP đăng nhập bị trễ 15 phút. Vì sao hỏng và sửa thế nào?"</strong><br />
  <em>Trả lời mẫu:</em> "Vì mỗi partition Kafka là hàng FIFO thuần, không có cơ chế ưu tiên từng tin nhắn. Trộn tin khuyến mãi và OTP vào cùng topic gây chặn đầu hàng (Head-of-Line blocking). Cách sửa là cách ly ưu tiên (Bulkhead): tách thành các topic riêng (<code>notif.critical.v1</code> và <code>notif.marketing.v1</code>) với consumer group độc lập và giới hạn tốc độ ở làn marketing, kèm kho chống trùng idempotent và DLT cho token hỏng."<br />
  <em>Câu đào sâu "vì sao":</em> "Sao không tăng topic chung từ 6 lên 60 partition cho nhanh?" → Dù có 60 partition, 2 triệu tin quảng cáo vẫn rải đều phủ kín cả 60 partition nên OTP vẫn phải xếp hàng sau hàng chục nghìn tin quảng cáo ở từng partition!<br />
  <em>Lỗi hay gặp:</em> Tưởng nhầm Kafka có trường priority đặt ưu tiên từng tin giống RabbitMQ hay BullMQ.</li>

  <li><strong>[Mid-level, 1–2 năm] "Trong thiết kế News Feed, hãy mô tả chuyện gì xảy ra bên trong Kafka khi một người nổi tiếng có 10 triệu follower đăng bài mới."</strong><br />
  <em>Trả lời mẫu:</em> "Nếu chạy Fan-out on Write thuần với key là <code>authorId</code>, bài đăng đó rơi vào đúng 1 partition và bắt 1 consumer ghi 10 triệu mục vào hộp thư Redis — tạo partition nóng cực nặng, chặn đứng mọi người dùng thường nằm chung partition và rất dễ vượt <code>max.poll.interval.ms</code> gây bão rebalance. Giải pháp là Hybrid Fan-out: người dùng thường (vd &le; 10.000 follower) vẫn fan-out qua Kafka vào Redis; bài của người nổi tiếng bỏ qua fan-out hộp thư và được trộn trực tiếp lúc đọc từ bộ đệm riêng của celeb."<br />
  <em>Câu đào sâu "vì sao":</em> "Nếu một người tăng từ 9.999 lên 10.001 follower thì xử lý chuyển trạng thái thế nào?" → Dùng cờ phân tầng (<code>is_celebrity</code>) có vùng đệm chống giật (vd lên mốc 10k thì bật, tụt dưới 8k mới tắt) và để các mục inbox cũ tự hết hạn theo TTL.<br />
  <em>Lỗi hay gặp:</em> Nghĩ rằng cứ tăng thêm pod consumer là xử lý nhanh hơn (vượt quá số partition thì pod thừa ngồi chơi, còn 1 bài celeb vẫn nằm trên đúng 1 partition).</li>

  <li><strong>[Senior, 3+ năm] "Thiết kế các topic Kafka, khoá, độ bền và thời gian lưu cho hệ thống Đặt xe gồm luồng GPS tài xế và thanh toán chuyến đi. Làm sao bảo đảm không mất sự kiện chuyến và không trừ tiền khách 2 lần?"</strong><br />
  <em>Trả lời mẫu:</em> "Em tách thành 2 mặt phẳng riêng. Thứ nhất, <code>ride.driver.locations.v1</code> dùng key <code>driverId</code> (tuyệt đối không dùng <code>cityId</code> để tránh nóng siêu đô thị), nén LZ4, retention ngắn (vd 1 giờ) hoặc compaction vì toạ độ ghi đè mỗi vài giây, số partition tính theo tốc độ consumer cập nhật chỉ mục địa lý. Thứ hai, <code>ride.trip.lifecycle.v1</code> dùng key <code>tripId</code> (giữ FIFO chặt theo máy trạng thái chuyến), phát qua PostgreSQL Transactional Outbox + Debezium CDC, bật <code>acks=all</code>, <code>enable.idempotence=true</code>, <code>RF=3</code>, <code>min.insync.replicas=2</code>, <code>unclean.leader.election.enable=false</code> và giữ 7 ngày. Ở phía consumer thanh toán, vì giao nhận là at-least-once nên phải có bảng sổ cái idempotent trên PostgreSQL với ràng buộc <code>UNIQUE(trip_id, charge_type)</code> kết hợp idempotency key gọi cổng thanh toán."<br />
  <em>Câu đào sâu "vì sao":</em> "Sao không bật Kafka transaction <code>exactly_once</code> để khỏi viết bảng chống trùng thanh toán?" → Giao dịch của Kafka chỉ phủ phạm vi Kafka → Kafka (đọc–xử lý–ghi nguyên tử trong cụm Kafka); API cổng thẻ tín dụng nằm ngoài ranh giới giao dịch Kafka nên vẫn bắt buộc phải chống trùng đầu-cuối.<br />
  <em>Lỗi hay gặp:</em> Gộp GPS và chuyến đi vào 1 topic, chọn key theo thành phố, hoặc tưởng Kafka EOS tự chống trừ tiền 2 lần ở cổng thanh toán bên ngoài.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Định cỡ lại cho đợt cao điểm lễ lớn (Demo 1):</strong> Chạy <code>PEAK_GPS_RPS=80000 RETENTION_GPS_H=24 CONSUMER_GPS_RPS=4000 node chay/kafka-10-3-system-design/01-mo-phong-uoc-luong-bang-trang.mjs</code>. Quan sát băng thông dòng <code>3A</code> lên <code>19.53 MiB/s</code> (<code>58.6 MiB/s</code> với RF3), lưu 24 giờ tốn <code>2.90 TiB</code> (so với <code>123.60 GiB</code> ở 1 giờ và <code>20.28 TiB</code> ở 7 ngày!), rồi tự giải thích trong 2 câu vì sao <code>P đẹp</code> vẫn giữ <code>24</code> dù tải tăng từ 50k lên 80k.</li>
  <li><strong>Ép tải Thông báo &amp; độ lệch Người nổi tiếng (Demo 2):</strong> Chạy <code>PROMO_BURST=3600 CELEB_FOLLOWERS=120000 FANOUT_THRESHOLD=10000 node chay/kafka-10-3-system-design/02-mo-phong-thong-bao-va-feed-fanout.mjs</code>. Đối chiếu thời gian chờ OTP ở topic chung tăng gấp đôi từ <code>6</code> lên <code>12</code> nhịp trong khi topic tách ưu tiên vẫn <code>vỡ SLA=0</code>, và độ lệch fan-out thuần vọt từ <code>6.15x</code> lên <code>13.44x</code> (<code>25.80s</code>) còn Hybrid giữ phẳng ở <code>1.34x</code> (<code>2.34s</code>).</li>
  <li><strong>Nhân đôi tải Đặt xe (Demo 3):</strong> Chạy <code>GPS_PER_TICK=1600 TRIPS_COUNT=200 RETENTION_GPS_H=2 node chay/kafka-10-3-system-design/03-mo-phong-dat-xe-hai-luong.mjs</code>. Ghi lại mức tăng thời gian chờ chuyến ở <code>1A</code> (<code>18 → 45</code> nhịp), số sự kiện chuyến mất (<code>20 → 40</code>), lỗi sai thứ tự ở <code>1B</code> (<code>54 → 126</code>), và mức tiết kiệm đĩa của thiết kế tách 2 mặt phẳng (<code>830.6 GiB → 146.7 GiB</code>).</li>
  <li><strong>Tập vẽ bảng trắng 1 trang cho LabFlow (chuẩn bị cho <a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10.5</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Dự án cuối khoá 11.1</a>):</strong> Tự phác thảo kiến trúc LabFlow quy mô 50 trường với 3 topic (cảm biến IoT, đặt phòng lab, cảnh báo sự cố khẩn). Với mỗi topic, ghi đủ 5 mục: (a) vì sao chọn Kafka thay vì BullMQ, (b) partition key, (c) tải đỉnh + số partition, (d) <code>acks</code> + retention, và (e) cách chống trùng phía consumer.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba biến thể dòng lệnh chạy ra khớp đúng các con số nêu trên, và bản thiết kế 3 topic cho LabFlow của bạn trả lời đầy đủ cả 5 mục mà không có ô nào bỏ trống hoặc ghi chung chung.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Back-of-the-Envelope Sizing (Ước lượng bảng trắng)</span><span class="v">Phép tính nhanh thông lượng (MiB/s), dung lượng đĩa nhân bản (RF=3) và số partition theo tốc độ consumer dựa trên giả định tường minh.</span></div>
  <div class="kv"><span class="k">Priority Isolation / Bulkhead Topics (Cách ly ưu tiên)</span><span class="v">Tách luồng khẩn cấp (OTP, thanh toán) và luồng lô lớn (khuyến mãi) sang các topic và consumer group riêng để chống chặn đầu hàng.</span></div>
  <div class="kv"><span class="k">Fan-out on Write vs Fan-out on Read (Phân tán lúc ghi vs Gom lúc đọc)</span><span class="v">Đẩy sẵn bài mới vào hộp thư Redis của từng follower lúc đăng (đọc nhanh nhưng vỡ với celeb) đối lập với việc kéo bài của tác giả lúc mở bảng tin.</span></div>
  <div class="kv"><span class="k">Hybrid Fan-out (Phân tán lai)</span><span class="v">Dùng Kafka đẩy hộp thư cho người dùng thường dưới ngưỡng follower, còn bài của người nổi tiếng bỏ qua fan-out và trộn lúc đọc.</span></div>
  <div class="kv"><span class="k">Telemetry Plane vs Transactional Plane (Mặt phẳng đo đạc vs Nghiệp vụ)</span><span class="v">Tách luồng dữ liệu đo tần suất cực cao, lưu ngắn (GPS tài xế) khỏi luồng trạng thái chặt thứ tự, <code>acks=all</code>, lưu dài ngày (thanh toán chuyến đi).</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking (Chặn đầu hàng)</span><span class="v">Tình trạng tin ưu tiên thấp hoặc khối lượng lớn đứng trước làm kẹt toàn bộ tin khẩn cấp xếp phía sau trong cùng một partition FIFO.</span></div>
  <div class="kv"><span class="k">Resume-Driven Development (Thiết kế theo CV)</span><span class="v">Cố nhét hệ thống phân tán nặng như Kafka vào bài toán nhỏ chỉ cho đẹp sơ đồ thay vì xuất phát từ số liệu và yêu cầu thật.</span></div>
  <div class="kv"><span class="k">Transactional Outbox + CDC (Hộp thư đi nguyên tử + Bắt thay đổi)</span><span class="v">Ghi dữ liệu nghiệp vụ và bản ghi sự kiện trong cùng một giao dịch PostgreSQL, rồi dùng Debezium đọc WAL đẩy lên Kafka để xoá lỗi ghi kép.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chỉ vẽ Kafka lên bảng trắng phỏng vấn khi hội tụ tín hiệu rõ ràng — rẽ nhánh nhiều dịch vụ độc lập, tải ghi/sóng tải lớn, cần phát lại nhiều ngày, thứ tự chặt theo thực thể, hoặc CDC/xử lý luồng — và chủ động nói KHÔNG với Kafka cho CRUD đồng bộ, việc chạy nặng nhiều phút, hay web nhỏ chạy một máy chủ.</li>
  <li>Mỗi hình trụ Kafka trên bảng phải đi kèm 3 con số: băng thông đỉnh (kèm RF=3), số partition (do tốc độ consumer quyết định, làm tròn bội số broker) và dung lượng đĩa theo retention (tuyệt đối không để mặc định 7 ngày cho luồng GPS thô!).</li>
  <li><strong>Hệ thống Thông báo:</strong> tách riêng topic khẩn cấp (OTP) khỏi topic khuyến mãi lô lớn (vì Kafka không có priority queue nội tại), kết hợp kho chống trùng idempotent và DLT cho token hỏng.</li>
  <li><strong>News Feed:</strong> áp dụng <strong>Hybrid Fan-out</strong> để bài đăng người nổi tiếng không chạy qua luồng ghi hộp thư Kafka và không tạo partition nóng hay bão rebalance.</li>
  <li><strong>Hệ thống Đặt xe:</strong> tách <strong>Mặt phẳng GPS</strong> (key <code>driverId</code>, lưu ngắn, nén LZ4) khỏi <strong>Mặt phẳng Chuyến đi</strong> (key <code>tripId</code>, <code>acks=all</code> + <code>min.insync.replicas=2</code>, lưu 7 ngày, Outbox + sổ cái thanh toán idempotent) — không bao giờ đặt key theo <code>cityId</code> hay xoá key trên luồng trạng thái.</li>
  <li>Bước tiếp theo: hệ thống hoá toàn bộ 40 câu hỏi phỏng vấn Kafka hay gặp ở <a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">Bài 10.4</a> và luyện thực chiến chọn kiến trúc ở <a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10.5</a> (kèm tham khảo lộ trình <a href="/roadmap/system-design">System Design</a> và <a href="/roadmap/backend">Backend</a>; kiến trúc phân tán sâu hơn và vận hành quy mô lớn sẽ học kỹ ở <a href="/courses/distributed-systems">Distributed Systems</a> và <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>).</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Tra cứu cấu hình topic Kafka 4.x (retention.ms, min.insync.replicas, cleanup.policy) và các giá trị mặc định producer/consumer.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/powered-by" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka — Powered By</span><span class="lc-sub">Danh mục chính thức các tổ chức và bài toán kiến trúc áp dụng Apache Kafka trên production.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare — Xử lý 1 nghìn tỉ tin nhắn bằng Apache Kafka (2022)</span><span class="lc-sub">Bài học kiến trúc thật: tách 14 cụm Kafka (~330 node) cô lập miền tải và quy định 1 schema Protobuf mỗi topic.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare — Tự khởi động lại consumer Kafka bị kẹt (2023)</span><span class="lc-sub">Vì sao theo dõi tiến triển committed offset hiệu quả hơn kiểm tra kết nối nông khi bảo vệ consumer trên Kubernetes.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu Transactional Outbox</span><span class="lc-sub">Bản thiết kế chuẩn để xoá lỗi ghi kép giữa PostgreSQL và Kafka trong hệ thống thanh toán và đặt xe.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Kiến trúc hướng sự kiện với Kafka</span><span class="lc-sub">Bộ tài liệu mẫu về thiết kế topic, xử lý luồng, tiến hoá schema và tích hợp microservices với Apache Kafka.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.4 — Interview questions on Kafka|||10.4 — Câu hỏi phỏng vấn về Kafka",
      slug: "kafka-10-4-phong-van",
      type: "LESSON",
      isFreePreview: true,
      description: "Trọn bộ 40 câu hỏi phỏng vấn Apache Kafka hay gặp kèm khung trả lời 4 bước, 4 bẫy cấu hình chạy mô phỏng thật, mẫu mã review Node.js/Spring Boot và cách kể dự án Kafka-like trên /projects.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.4 · Kafka Interview Playbook</span>
<h2>40 Kafka interview questions you will actually face — and how to turn a Kafka-like project on /projects into your strongest story</h2>
<p class="lead">Memorizing textbook definitions will not pass a backend interview at an outsourcing company, a bank, or a high-traffic product company. Interviewers test whether you understand <strong>what happens inside Kafka when a broker dies, a consumer hangs, or a partition count changes</strong> — and whether you can back up your answers with real config names, trade-offs, and hands-on code. This lesson gives you a 4-step answer framework, <strong>all 40 high-frequency interview questions</strong> across 5 domains (with concise model answers, failure modes, and traps), three runnable Node.js verification labs, live-interview CLI/Node.js/Spring Boot snippets, and a concrete guide to leveraging the <strong>Kafka-like project on <code>/projects</code></strong> plus your Chapter 11 Capstone into an honest, memorable STAR story.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2 — STAR Stories from Your Projects</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-1-node">IT Interview Prep 4.1 — Node.js &amp; JavaScript Questions</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">IT Interview Prep 4.5 — Java, OOP &amp; Spring Boot Questions</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">IT Interview Prep 8.4 — When You Do Not Understand a Question</a>, and <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Technical English at Work 8.5 — English internship interviews</a>: you already know how to structure STAR answers, handle language gaps calmly, and answer core Node.js/Java backend questions. <strong>This lesson focuses strictly on Apache Kafka technical interviews</strong> — the 40 questions interviewers ask most often, the 4 configuration traps that eliminate candidates, real code-review bugs, and how to present a from-scratch Kafka-like engine without exaggerating production experience.</p></div>
<p><em>Note: general work-queue interview questions (BullMQ/workers) will be covered in depth in <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Queues &amp; Background Jobs 9.4</a> (currently in progress).</em></p>

<h3>1. How interviewers grade a Kafka answer: the 4-step framework</h3>
<p><strong>Everyday analogy:</strong> A backend interview is not a vocabulary quiz where you recite a dictionary entry — it is a <strong>driving test</strong>. The examiner does not care if you can recite the factory brochure for anti-lock brakes; they want to know what you do when the road is wet and the warning light flashes. When an interviewer asks <em>"How does Kafka offset commit work?"</em>, a textbook answer ("Kafka stores the offset of each consumer") scores poorly because it reveals zero operational judgment. A strong answer always moves through four beats in 45–60 seconds:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Beat 1</span><span class="lz-t">1-sentence plain model</span><span class="lz-d">Anchor the concept in plain language (e.g., "An offset commit bookmarks the NEXT record index a consumer group will read, stored in <code>__consumer_offsets</code>").</span></div>
  <div class="lz-step"><span class="lz-k">Beat 2</span><span class="lz-t">Internal mechanism</span><span class="lz-d">Name the real moving parts: leader/ISR/high watermark, <code>poll()</code> loop, heartbeat vs poll interval, PID + sequence, or PostgreSQL WAL slot.</span></div>
  <div class="lz-step"><span class="lz-k">Beat 3</span><span class="lz-t">How it breaks if wrong</span><span class="lz-d">State the exact failure mode: lost acked writes under <code>acks=1</code>, duplicate work on crash, rebalance storm, or broken key order after adding partitions.</span></div>
  <div class="lz-step"><span class="lz-k">Beat 4</span><span class="lz-t">Real config &amp; trade-off</span><span class="lz-d">Quote the real Kafka 4.x parameter and what you pay for it (e.g., <code>acks=all</code> + <code>min.insync.replicas=2</code> trades write availability under 2 broker failures for zero committed data loss).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — reciting a 1-sentence textbook definition and stopping.</strong> Many students prepare by memorizing flashcards like <em>"Kafka is a distributed event streaming platform with high throughput."</em> That sentence tells the interviewer nothing about whether you have ever debugged a consumer or read a broker config. Even as an intern or fresher, adding Beat 3 ("if you misconfigure X, you lose/duplicate messages") and Beat 4 ("so in Kafka 4.x we set Y") immediately puts you ahead of most applicants.</p></div>

<p><strong>Demo 1 — Proving the 4 configuration traps that trip up candidates:</strong> Instead of taking anyone's word for it, run <code>chay/kafka-10-4-phong-van/01-mo-phong-bay-phong-van-cau-hinh.mjs</code> to simulate the four exact "what breaks if…" follow-ups interviewers use to test whether you truly understand Kafka:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-4-phong-van/01-mo-phong-bay-phong-van-cau-hinh.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/kafka-10-4-phong-van/01-mo-phong-bay-phong-van-cau-hinh.mjs</span>
const RECORDS = Number(process.env.RECORDS ?? 100);
const CRASH_AT = Number(process.env.CRASH_AT ?? 67);
const PARTITIONS_OLD = Number(process.env.PARTITIONS_OLD ?? 4);
const PARTITIONS_NEW = Number(process.env.PARTITIONS_NEW ?? 6);
const POLL_RECORDS = Number(process.env.POLL_RECORDS ?? 500);
const MAX_POLL_INTERVAL_MS = Number(process.env.MAX_POLL_INTERVAL_MS ?? 300000);
const HANDLE_MS = Number(process.env.HANDLE_MS ?? 800);

<span class="tok-comment">// Trap 3: Hash-partitioning remaps keys when partition count changes mid-flight</span>
let remappedKeys = 0;
for (let i = 1; i &lt;= 200; i++) {
  const key = 'order-' + i;
  if (simpleHash(key) % PARTITIONS_OLD !== simpleHash(key) % PARTITIONS_NEW) remappedKeys++;
}
<span class="tok-comment">// Trap 4: batchTimeMs = max.poll.records * handleMs &gt; max.poll.interval.ms triggers rebalance storm</span></code></pre>

<p>Actual output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic simulation; your machine produces the exact same counts with the same parameters):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Kiểm chứng 4 bẫy cấu hình hay bị hỏi xoáy trong phỏng vấn Kafka ===
Tham số: RECORDS=100, CRASH_AT=67, P=4-&gt;6, max.poll.records=500, handle=800ms

1) Bẫy độ bền (acks=1 vs acks=all + min.insync.replicas=2 khi leader sập):
   - acks=1, min.insync.replicas=1   : đã báo OK=100, sống sau failover=90, MẤT DỮ LIỆU ĐÃ ACK=10
   - acks=all, min.insync.replicas=2 : đã báo OK=90, từ chối rõ ràng=10, sống sau failover=90, MẤT DỮ LIỆU ĐÃ ACK=0

2) Bẫy commit offset (commit TRƯỚC xử lý vs commit SAU xử lý, sập ở offset 67):
   - Commit TRƯỚC xử lý (at-most-once)  : xử lý duy nhất=87/100, MẤT=13, TRÙNG=0
   - Commit SAU xử lý (at-least-once)   : xử lý duy nhất=100/100, MẤT=0, TRÙNG=7 (cần consumer idempotent)

3) Bẫy tăng số partition giữa chừng (4 -&gt; 6 partition với 200 key):
   - Số key đổi sang partition khác: 127/200 (63.5%) -&gt; sự kiện mới và cũ của cùng orderId có thể bị đọc SAI THỨ TỰ!

4) Bẫy rebalance liên hồi (max.poll.interval.ms=300000ms, xử lý 800ms/bản ghi):
   - max.poll.records=500 : thời gian 1 lô=400000ms -&gt; bị đá khỏi nhóm=CÓ, rebalance=3, xử lý trùng phí công=1500
   - max.poll.records=50  : thời gian 1 lô=40000ms -&gt; bị đá khỏi nhóm=KHÔNG, rebalance=0, xử lý trùng phí công=0</div>

<p>Keep those four concrete failure patterns right at the front of your mind — you will see them reappear across the 40 questions below: <strong>(1)</strong> <code>acks=1</code> silently loses <code>10</code> acknowledged records on leader crash, while <code>acks=all</code> + <code>min.insync.replicas=2</code> explicitly rejects writes when ISR shrinks rather than lying to the producer; <strong>(2)</strong> committing before processing loses <code>13</code> records on a mid-batch crash, whereas committing after processing loses <code>0</code> and creates <code>7</code> duplicates (which an idempotent consumer absorbs safely); <strong>(3)</strong> expanding <code>4 → 6</code> partitions remaps <code>127/200</code> (<code>63.5%</code>) of keys; and <strong>(4)</strong> leaving <code>max.poll.records=500</code> with an <code>800 ms</code> handler takes <code>400,000 ms &gt; 300,000 ms</code>, kicking the consumer out and wasting <code>1,500</code> duplicate re-reads.</p>

<h3>2. Map of the 40 interview questions (5 domains × 8 questions)</h3>
<p>Every Kafka interview question from internship to senior backend falls into one of five buckets. Use this map to spot your weak domain before an interview:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Q1–Q8 · Core Architecture, Storage &amp; KRaft</div><div class="lz-nsub">Append-only log vs queues, partitions, offsets, page cache/zero-copy, ISR/High Watermark, RF/min.insync.replicas, KRaft in Kafka 4.x, retention vs log compaction.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Q9–Q16 · Producers, Keys, Batching &amp; Durability</div><div class="lz-nsub">Send pipeline, murmur2 vs sticky partitioning, acks=0/1/all, idempotent producer (PID+seq), max.in.flight=5, batching/linger.ms/compression, hot partitions, partition expansion.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Q17–Q24 · Consumers, Offsets, Rebalance &amp; Delivery Semantics</div><div class="lz-nsub">Consumer-to-partition scaling cap, auto.offset.reset trap, auto vs manual commit, session vs poll timeout, Cooperative Sticky &amp; KIP-848, at-least-once, PostgreSQL idempotency, Kafka transactions.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Q25–Q32 · Poison Pills, Schemas, Clients, CDC &amp; Streams</div><div class="lz-nsub">Non-blocking retry &amp; DLT, Schema Registry compatibility, Spring Kafka error handlers, Node.js KafkaJS lifecycle, Testcontainers, Transactional Outbox, Debezium WAL slots, KStream vs KTable.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Q33–Q40 · Operations, Security, Troubleshooting &amp; Project Stories</div><div class="lz-nsub">Consumer lag 2 AM playbook, 4 critical broker metrics, Cloudflare unhealthy consumer insight, TLS/SASL/ACL, reassignment &amp; rolling upgrades, self-hosted vs managed vs Redpanda, when NOT to use Kafka, STAR project story.</div></div></div>
</div>

<h3>3. Group 1 (Q1–Q8) — Core Architecture, Storage &amp; KRaft</h3>
<p>These eight questions appear in almost every intern, fresher, and junior screening call (Chapters 0–1 and <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>):</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Interview Question</th>
      <th>Model Answer (Core Mechanism + Real Config + Watch-out)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Q1</strong></td>
      <td>What is Apache Kafka, and how does it differ from RabbitMQ, BullMQ, or Redis Streams?</td>
      <td>Kafka is a distributed <strong>append-only event log</strong> stored on disk. Unlike traditional work queues (RabbitMQ/BullMQ) that delete a message once acknowledged by one worker, Kafka retains records for a configured retention window so <strong>multiple independent consumer groups</strong> read the same stream at their own pace and can rewind/replay offsets. Redis Streams shares the log/consumer-group model in RAM (great for modest scale, see <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Lesson 10.1</a>), whereas Kafka scales horizontally across multi-terabyte disks. The line has blurred since Kafka 4.2: <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">share groups</a> let many workers take records one by one with per-record acknowledgement, at the price of ordering, and still without per-job delay or priority.</td>
    </tr>
    <tr>
      <td><strong>Q2</strong></td>
      <td>Explain the relationship between Topic, Partition, Offset, and Consumer Group.</td>
      <td>A <strong>Topic</strong> is a logical category (like a shift logbook for orders). It is split into <strong>Partitions</strong> (separate volumes) for horizontal parallelism. Each record inside a partition gets an immutable sequential <strong>Offset</strong> (line number starting at 0). A <strong>Consumer Group</strong> is a team of consumers sharing a topic: each partition is assigned to at most one consumer inside the same group, while different groups maintain independent offsets (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a>).</td>
    </tr>
    <tr>
      <td><strong>Q3</strong></td>
      <td>Why does Kafka guarantee ordering only WITHIN a partition, not across the entire topic?</td>
      <td>Ordering across multiple partitions would require global coordination/locking across brokers, destroying horizontal throughput. Kafka trades global ordering for <strong>per-key ordering</strong>: send all events for the same entity (e.g., <code>orderId</code>) with the same key so they land in one partition and stay strictly FIFO, while different orders scale in parallel across other partitions.</td>
    </tr>
    <tr>
      <td><strong>Q4</strong></td>
      <td>Kafka writes everything to disk — why is it still so fast?</td>
      <td>Three OS-level mechanics (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>): (1) <strong>Sequential append-only I/O</strong> on segment files (default <code>segment.bytes=1073741824</code>, 1 GiB) avoids random disk seeks; (2) Kafka relies heavily on the Linux <strong>OS Page Cache</strong> rather than cramming messages into JVM heap (minimizing Garbage Collection — GC — pauses) and relies on replication across brokers rather than <code>fsync</code> on every message; (3) <strong>Zero-copy (<code>sendfile</code>)</strong> transfers bytes from page cache to the network socket without copying into user-space memory (note: TLS encryption prevents raw kernel zero-copy). Batching and compression multiply the gain.</td>
    </tr>
    <tr>
      <td><strong>Q5</strong></td>
      <td>How do Leader, Follower, ISR (In-Sync Replicas), and High Watermark work together?</td>
      <td>Each partition has one <strong>Leader</strong> broker (handles all writes and normal reads) and <code>RF - 1</code> <strong>Followers</strong> that continuously fetch from the leader. Followers keeping up belong to the <strong>ISR</strong>. The <strong>High Watermark (HW)</strong> is the first offset beyond the committed log. With ELR enabled, it stops advancing below the minimum ISR size. Consumers read only offsets below HW so they never see uncommitted data that could disappear if the leader crashes (<a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Q6</strong></td>
      <td>How do <code>replication.factor</code>, <code>min.insync.replicas</code>, and <code>unclean.leader.election.enable</code> protect data?</td>
      <td>Standard production durability trio: <code>RF=3</code> + <code>min.insync.replicas=2</code> + producer <code>acks=all</code> + <code>unclean.leader.election.enable=false</code> (default in Kafka 4.x). Losing 1 broker still leaves 2 ISR replicas, so writes and reads keep working. Losing 2 brokers drops ISR to 1 (&lt; 2), so the broker refuses <code>acks=all</code> writes with <code>NotEnoughReplicas</code> instead of risking silent data loss. Keeping unclean leader election <code>false</code> stops an out-of-date replica from becoming leader and truncating committed records.</td>
    </tr>
    <tr>
      <td><strong>Q7</strong></td>
      <td>What is KRaft, why did Kafka replace ZooKeeper, and what changed in Kafka 4.x?</td>
      <td><strong>KRaft</strong> (Kafka Raft metadata mode) manages cluster metadata (topics, partitions, leaders, ACLs) internally via a Raft quorum of Kafka controllers instead of an external Apache ZooKeeper cluster. It removes a second distributed system to operate, speeds up controller failover, and scales to far more partitions. <strong>Crucial current fact:</strong> Apache Kafka <strong>4.0.0</strong> (released 18/03/2025) removed ZooKeeper completely — Kafka 4.x runs KRaft only (current release 4.4.0, 22/10/2026; <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Q8</strong></td>
      <td>Contrast Retention (<code>delete</code>) vs Log Compaction (<code>compact</code>), and explain Tombstones.</td>
      <td>With <code>cleanup.policy=delete</code> (default), closed segments older than <code>retention.ms</code> (default <code>604800000</code> ms = 7 days, broker <code>log.retention.hours=168</code>) or exceeding <code>retention.bytes</code> (default <code>-1</code>, unlimited) are deleted whole. With <code>cleanup.policy=compact</code>, Kafka keeps at least the <strong>latest record per key</strong> (like a phone directory or state table). To delete a key in a compacted topic, the producer sends a <strong>Tombstone</strong> (same key, <code>value=null</code>), which tells consumers to remove the key and lets the log cleaner purge it after a retention grace window (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>).</td>
    </tr>
  </tbody>
</table>

<h3>4. Group 2 (Q9–Q16) — Producers, Keys, Batching &amp; Durability</h3>
<p>These eight questions test whether your producer code is safe under retries, bursts, and skewed keys (Chapter 2 and <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>):</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Interview Question</th>
      <th>Model Answer (Core Mechanism + Real Config + Watch-out)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Q9</strong></td>
      <td>Trace a record from <code>producer.send()</code> until it lands on a broker.</td>
      <td>(1) Optional interceptors run; (2) Key and value <strong>Serializers</strong> convert objects to byte arrays; (3) <strong>Partitioner</strong> picks the target partition; (4) Record is appended into an in-memory per-partition batch inside the <code>RecordAccumulator</code>; (5) A background <strong>Sender</strong> I/O thread groups batches by leader broker, compresses them, sends them over TCP, awaits broker ack according to <code>acks</code>, and invokes your callback/Promise (or retries transient errors until <code>delivery.timeout.ms</code>, default <code>120000</code> ms).</td>
    </tr>
    <tr>
      <td><strong>Q10</strong></td>
      <td>How does Kafka choose a partition when a key is present vs when key is <code>null</code>?</td>
      <td>In the Java client: <strong>with a key</strong>, it hashes the serialized key bytes with <code>murmur2(key) % numPartitions</code> (made positive) so the same key always hits the same partition while partition count is unchanged. <strong>Without a key (<code>null</code>)</strong>, modern Kafka uses a <strong>Sticky</strong> strategy (filling one batch on a partition before switching, avoiding tiny 1-record batches per partition). Watch-out: KafkaJS 2.x default partitioner matches Java's <code>murmur2</code>, whereas old <code>LegacyPartitioner</code> did not — critical when Java and Node share a topic (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Q11</strong></td>
      <td>Compare <code>acks=0</code>, <code>acks=1</code>, and <code>acks=all</code>. How does <code>acks=1</code> lose data?</td>
      <td><code>acks=0</code>: fire-and-forget, never waits for broker (highest speed, silent loss). <code>acks=1</code>: waits only for the <strong>leader</strong> to write to its local log; if the leader crashes before followers replicate that record (just like Demo 1 where <code>10</code> acked records vanished), a follower becomes the new leader without those records — confirmed data is permanently lost. <code>acks=all</code> (default since Kafka 3.0): waits for all current ISR replicas; paired with <code>min.insync.replicas=2</code> on <code>RF=3</code>, it guarantees durability against a single broker crash (<a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Lesson 2.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Q12</strong></td>
      <td>How does an Idempotent Producer work, and what are its defaults in Kafka 4.x?</td>
      <td>When <code>enable.idempotence=true</code> (default since Kafka 3.0 alongside <code>acks=all</code> and <code>retries=2147483647</code>), the broker assigns each producer instance a unique <strong>Producer ID (PID)</strong>, and the producer stamps every batch per partition with a monotonically increasing <strong>sequence number</strong>. If a network glitch drops the ack and the producer retries, the broker sees the duplicate sequence number and discards the duplicate while returning success. Scope watch-out: PID resets on producer restart, so it prevents <em>retry duplicates within one session</em>, not application-level double submits.</td>
    </tr>
    <tr>
      <td><strong>Q13</strong></td>
      <td>Does <code>max.in.flight.requests.per.connection=5</code> break message ordering on retry?</td>
      <td>With <code>enable.idempotence=false</code>, yes: if batch 1 fails and retries while batch 2 succeeds, batch 2 lands before batch 1. With <code>enable.idempotence=true</code> (Kafka 4.x default), <strong>no — up to 5 in-flight requests per connection still preserve strict per-partition ordering</strong> because the broker tracks the last 5 sequence numbers and rejects out-of-order batches with <code>OutOfOrderSequenceException</code> until the earlier batch arrives (<a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>).</td>
    </tr>
    <tr>
      <td><strong>Q14</strong></td>
      <td>How do <code>batch.size</code>, <code>linger.ms</code>, and <code>compression.type</code> trade latency for throughput?</td>
      <td><code>batch.size</code> (default <code>16384</code> bytes = 16 KiB) caps per-partition batch size; <code>linger.ms</code> (default <strong><code>5</code> ms starting in Kafka 4.0</strong>, previously <code>0</code>) tells the producer to wait briefly so more records pack into one batch; <code>compression.type</code> (default <code>none</code>; production commonly sets <code>lz4</code> or <code>zstd</code>) compresses the entire batch, slashing network and disk I/O. Raising <code>linger.ms</code> and <code>batch.size</code> boosts throughput and compression ratio at the cost of a few milliseconds of extra send latency.</td>
    </tr>
    <tr>
      <td><strong>Q15</strong></td>
      <td>What is a hot partition (skewed key), how do you spot it, and how do you fix it?</td>
      <td>A hot partition happens when one key (e.g., a giant merchant, a celebrity author, or a coarse key like <code>cityId</code> or <code>country="VN"</code>) generates far more traffic than other keys. Symptom: one partition's consumer lag climbs while sibling partitions sit at lag 0, and one broker's CPU/disk spikes. Fixes: (1) choose a finer-grained key (<code>orderId</code>/<code>userId</code> instead of <code>merchantId</code>); (2) for giant entities, <strong>key salting</strong> (<code>merchantId + "#" + (hash % K)</code>) — explicitly noting the trade-off that strict ordering is now per-shard rather than global for that merchant; or (3) isolate hot VIP tenants into a dedicated topic (<a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Lesson 10.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Q16</strong></td>
      <td>What happens if you increase partition count on a keyed topic? Can you decrease it?</td>
      <td>Increasing partitions changes <code>hash(key) % N</code> for a huge fraction of keys (<code>63.5%</code> in Demo 1 when moving <code>4 → 6</code>). Old events for <code>order-42</code> stay on the old partition while new events go to a different partition, so two consumers may process them <strong>out of order</strong>. Workaround for strict ordering: create a new versioned topic (e.g., <code>orders.v2</code>), dual-migrate/drain cleanly, and switch consumers. You <strong>cannot decrease</strong> partition count on an existing Kafka topic — you must recreate/migrate to a new topic.</td>
    </tr>
  </tbody>
</table>

<h3>5. Group 3 (Q17–Q24) — Consumers, Offsets, Rebalance &amp; Delivery Semantics</h3>
<p>This is where mid-level and senior backend candidates are separated from beginners (Chapters 3–4):</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Interview Question</th>
      <th>Model Answer (Core Mechanism + Real Config + Watch-out)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Q17</strong></td>
      <td>A topic has 6 partitions. What happens with 10 consumers vs 4 consumers in one group?</td>
      <td>Kafka assigns each partition to at most ONE consumer in a group. With <strong>10 consumers</strong>, 6 consumers get 1 partition each and <strong>4 consumers sit completely idle</strong> (wasting pods/RAM unless kept as hot standbys). With <strong>4 consumers</strong>, two consumers take 2 partitions and two take 1 partition. In a classic consumer group, scaling consumers beyond partition count does nothing — you must plan partition count ahead (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>). <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Share groups</a> (4.2+) do allow more consumers than partitions, if you can give up ordering.</td>
    </tr>
    <tr>
      <td><strong>Q18</strong></td>
      <td>When does <code>auto.offset.reset</code> (<code>earliest</code> vs <code>latest</code>) actually take effect?</td>
      <td><strong>Classic interview trap:</strong> <code>auto.offset.reset</code> (default <code>latest</code>) ONLY runs when the consumer group has <strong>no valid committed offset</strong> for that partition (brand-new group, committed offset expired after <code>offsets.retention.minutes=10080</code> = 7 days, or committed offset fell behind log-start after retention deleted old segments). If a group already has a valid committed offset, changing <code>auto.offset.reset=earliest</code> does <em>nothing</em> — you must explicitly reset offsets (e.g., <code>kafka-consumer-groups.sh --reset-offsets</code>) while the group is stopped.</td>
    </tr>
    <tr>
      <td><strong>Q19</strong></td>
      <td>Why is <code>enable.auto.commit=true</code> dangerous? Compare committing before vs after processing.</td>
      <td>By default, <code>enable.auto.commit=true</code> commits the highest offset returned by the previous <code>poll()</code> every <code>auto.commit.interval.ms=5000</code> ms. If you poll 500 records, process them asynchronously or crash halfway through after an auto-commit fires, unprocessed records are <strong>permanently lost</strong> (at-most-once — <code>13</code> lost in Demo 1). Committing <strong>manually AFTER</strong> processing + DB persistence guarantees <strong>at-least-once</strong> (<code>0</code> lost, <code>7</code> duplicates on crash in Demo 1), which you make safe via an idempotent consumer (<a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Q20</strong></td>
      <td>What triggers a rebalance? Distinguish <code>session.timeout.ms</code> from <code>max.poll.interval.ms</code>.</td>
      <td>Rebalance reassigns partitions whenever a member joins, leaves, or is presumed dead, or topic partitions increase. Two separate timers detect dead members: (1) <code>session.timeout.ms</code> (default <code>45000</code> ms) watches background <strong>heartbeat</strong> threads (<code>heartbeat.interval.ms=3000</code> ms) — detects crashed processes or network splits; (2) <code>max.poll.interval.ms</code> (default <code>300000</code> ms = 5 min) watches how long your application thread takes between two <code>poll()</code> calls — detects slow/blocked handlers! If a batch of <code>max.poll.records=500</code> takes &gt; 5 min (Demo 1 Trap 4), the consumer is kicked out even though heartbeats are fine, causing a rebalance storm. Fix: lower <code>max.poll.records</code>, offload slow I/O, or bound timeouts.</td>
    </tr>
    <tr>
      <td><strong>Q21</strong></td>
      <td>Compare Eager rebalance, Cooperative Sticky, Static Membership, and KIP-848 (Kafka 4.0).</td>
      <td><strong>Eager</strong> (classic <code>RangeAssignor</code>/<code>RoundRobinAssignor</code>): revokes ALL partitions from ALL consumers ("stop-the-world" pause) before reassigning. <strong>Cooperative Sticky</strong> (<code>CooperativeStickyAssignor</code>, KIP-429): revokes only the partitions that actually need to move, keeping healthy consumers processing uninterrupted. <strong>Static Membership</strong> (<code>group.instance.id</code>, KIP-345): avoids unnecessary rebalances during brief rolling restarts within <code>session.timeout.ms</code>. <strong>KIP-848 new consumer protocol</strong> (<code>group.protocol=consumer</code>, GA in Kafka 4.0): moves assignment logic onto the broker coordinator for faster, incremental per-member rebalances without global sync barriers (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>).</td>
    </tr>
    <tr>
      <td><strong>Q22</strong></td>
      <td>Explain At-most-once, At-least-once, and Exactly-once delivery semantics.</td>
      <td><strong>At-most-once:</strong> never duplicates, may lose records (e.g., <code>acks=0</code> or commit before processing) — acceptable for disposable telemetry. <strong>At-least-once:</strong> never loses committed records, may deliver duplicates on retries/crashes (<code>acks=all</code> + manual commit after processing) — the <strong>default practical foundation</strong> for business events. <strong>Exactly-once (EOS):</strong> each record's effect is applied once — achieved either via <em>at-least-once + idempotent consumer</em> (for external DBs/APIs) or <em>Kafka Transactions</em> (for Kafka-to-Kafka pipelines; <a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Lesson 4.1</a>).</td>
    </tr>
    <tr>
      <td><strong>Q23</strong></td>
      <td>How do you build an Idempotent Consumer writing to PostgreSQL?</td>
      <td>Put a deduplication table (e.g., <code>processed_events(event_id TEXT PRIMARY KEY, processed_at TIMESTAMPTZ)</code> — using either a business <code>eventId</code> or <code>topic:partition:offset</code>) inside the <strong>exact same PostgreSQL transaction</strong> as your business mutation. Run <code>INSERT INTO processed_events ... ON CONFLICT DO NOTHING RETURNING event_id</code>; if no row is returned, the event was already applied, so commit the transaction/offset and skip side effects. Never store the dedup flag in Redis separately from a PostgreSQL write, or a crash between the two breaks atomicity (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Q24</strong></td>
      <td>How do Kafka Transactions work, and what is their hard boundary?</td>
      <td>A transactional producer sets a stable <code>transactional.id</code> (reusing the ID on restart advances the epoch and fences the old instance), writes to output topics AND sends consumed offsets to <code>__consumer_offsets</code> inside one atomic transaction (<code>read-process-write</code>). With a 4.0+ producer and <code>transaction.version=2</code>, the epoch also advances after each transaction. Downstream consumers must set <code>isolation.level=read_committed</code> (default is <code>read_uncommitted</code>!) so they only read up to the <strong>Last Stable Offset (LSO)</strong> and skip aborted markers. <strong>Hard boundary:</strong> Kafka transactions ONLY cover Kafka-to-Kafka hops (e.g., Kafka Streams with <code>processing.guarantee=exactly_once_v2</code>) — they CANNOT atomically roll back an external HTTP call, email, or PostgreSQL row (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>).</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — claiming Kafka 4.x still needs ZooKeeper, that <code>acks=1</code> is still the default, or that Kafka Transactions make external HTTP/email calls exactly-once.</strong> Three rapid-fire misconceptions that instantly date or disqualify a candidate: (1) Apache Kafka 4.0 removed ZooKeeper completely; (2) since Kafka 3.0, producer defaults are already <code>acks=all</code> and <code>enable.idempotence=true</code> (and from 4.0, <code>linger.ms=5</code>); (3) Kafka Transactions do NOT span external databases or payment gateways — for external side effects, always combine at-least-once + idempotency key / Transactional Outbox.</p></div>

<h3>6. Group 4 (Q25–Q32) — Poison Pills, Schemas, Clients, CDC &amp; Streams</h3>
<p>These eight questions cover real application code (Node.js &amp; Spring Boot), schema evolution, Debezium CDC, and stream processing (Chapters 4–8):</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Interview Question</th>
      <th>Model Answer (Core Mechanism + Real Config + Watch-out)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Q25</strong></td>
      <td>What is a poison pill, and how do you handle retries without blocking the whole partition?</td>
      <td>A <strong>poison pill</strong> is a malformed or business-invalid record (e.g., corrupt JSON, missing required field, deserialization error) that throws an exception every time it is processed. If a consumer retries infinitely in-place, the partition stalls completely (head-of-line blocking) and lag climbs forever. Solution: distinguish <strong>transient</strong> errors (DB/HTTP 503 → bounded backoff or <strong>non-blocking retry topics</strong> like <code>orders.retry.5s</code>, <code>orders.retry.1m</code>) from <strong>non-retryable</strong> errors (bad payload → route immediately to a <strong>Dead-Letter Topic (DLT)</strong> with error headers, commit offset, alert ops, and replay after fixing; <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>). Note trade-off: non-blocking retry topics relax strict per-key ordering for the failing key.</td>
    </tr>
    <tr>
      <td><strong>Q26</strong></td>
      <td>Why use Schema Registry (Avro/Protobuf/JSON Schema) instead of free-form JSON? Explain compatibility modes.</td>
      <td>Free-form JSON lets a producer rename or change a field type and silently crash downstream consumers in production. A <strong>Schema Registry</strong> stores versioned schemas and enforces compatibility rules before a new schema is registered. The Confluent serializer writes a schema ID in the payload prefix by default or a GUID in a header from 8.1.1 onward. Compatibility modes include <strong>BACKWARD</strong> (default — new consumers read old data; safe to add optional fields with defaults or delete optional fields; upgrade consumers first), <strong>FORWARD</strong> (old consumers read new data; upgrade producers first), <strong>FULL</strong> (both), plus <code>*_TRANSITIVE</code> across all prior versions (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Q27</strong></td>
      <td>In Spring for Apache Kafka, how do <code>DefaultErrorHandler</code>, <code>DeadLetterPublishingRecoverer</code>, and <code>@RetryableTopic</code> differ?</td>
      <td><code>DefaultErrorHandler</code> (replacing the old <code>SeekToCurrentErrorHandler</code>) performs <strong>blocking in-partition retries</strong> with a configured <code>BackOff</code> (e.g., 3 tries) and hands exhausted or non-retryable records to <code>DeadLetterPublishingRecoverer</code>, which by default publishes them to <code>&lt;topic&gt;-dlt</code> when no custom destination resolver is supplied (preserving ordering during short retries). <code>@RetryableTopic</code> creates a chain of <strong>non-blocking delayed retry topics + DLT</strong> (default suffix <code>-dlt</code>) automatically so one failing record never stalls healthy records behind it in the same partition (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Q28</strong></td>
      <td>What production rules matter when using Kafka with Node.js (KafkaJS vs alternatives)?</td>
      <td>Four essentials (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>): (1) disable auto-commit (<code>autoCommit: false</code>) and call <code>commitOffsets</code> manually with <code>offset + 1</code> (next offset!) only after DB persistence; (2) handle <code>SIGTERM</code>/<code>SIGINT</code> by disconnecting consumer and producer gracefully so in-flight work finishes and the group rebalances cleanly instead of waiting 45s for <code>session.timeout.ms</code>; (3) never block Node's single-threaded event loop or exceed <code>max.poll.interval.ms</code>; (4) for new services use <code>@confluentinc/kafka-javascript</code> (wrapping <code>librdkafka</code> with a KafkaJS-compatible API).</td>
    </tr>
    <tr>
      <td><strong>Q29</strong></td>
      <td>How do you write reliable integration tests for Kafka producers and consumers?</td>
      <td>Avoid mocking Kafka clients for critical flows (mocks miss serialization, partition assignment, offset commit, and DLT routing bugs). Use <strong>Testcontainers</strong> (<code>org.testcontainers.kafka.KafkaContainer</code> running the real <code>apache/kafka</code> image in KRaft mode for Java, <code>@testcontainers/kafka</code> with <code>confluentinc/cp-kafka:8.4.2</code> for Node.js, or <code>@EmbeddedKafka</code> in <code>spring-kafka-test</code> for lighter JVM tests). Because Kafka delivery is asynchronous, never use fragile <code>Thread.sleep()</code> — poll assertions with bounded timeouts (e.g., Awaitility in Java or a wait helper in Node; <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>).</td>
    </tr>
    <tr>
      <td><strong>Q30</strong></td>
      <td>What is the dual-write problem, and how does Transactional Outbox + CDC solve it?</td>
      <td>If your service writes to PostgreSQL and then calls <code>kafkaProducer.send()</code>, a crash or network error between the two leaves DB updated with no event (phantom order) — or event sent while DB rolls back! <strong>Transactional Outbox</strong> writes both the domain row AND an <code>outbox_events</code> row inside the <strong>same PostgreSQL ACID transaction</strong>. A relay (ideally <strong>Debezium CDC</strong> with the <code>Outbox Event Router</code> SMT, avoiding heavy DB polling) reads committed WAL entries and publishes them to Kafka reliably (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a>).</td>
    </tr>
    <tr>
      <td><strong>Q31</strong></td>
      <td>How does Debezium capture changes from PostgreSQL, and what is the biggest operational risk?</td>
      <td>Debezium uses PostgreSQL <strong>Logical Decoding</strong> (<code>wal_level=logical</code>, explicitly set <code>plugin.name=pgoutput</code> for the built-in plugin available since PostgreSQL 10; <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2</a>) via a persistent <strong>Replication Slot</strong> to stream committed <code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code> events with near-zero impact on OLTP queries. <strong>Biggest operational risk:</strong> if Kafka Connect / Debezium goes down for hours or days, PostgreSQL <em>refuses to recycle WAL segments</em> still needed by that inactive replication slot, which can <strong>fill the primary database disk and crash PostgreSQL</strong>! Defense: monitor slot lag bytes, configure <code>max_slot_wal_keep_size</code>, and use heartbeat queries on low-traffic DBs (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Q32</strong></td>
      <td>Differentiate <code>KStream</code> vs <code>KTable</code>, window types, and why Kafka alone is not a complete Event Store.</td>
      <td>A <strong><code>KStream</code></strong> is an unbounded stream of immutable facts (every record is an <code>INSERT</code>, e.g., payments). A <strong><code>KTable</code></strong> is a changelog representing the <em>latest state per key</em> (each record is an <code>UPSERT</code>, tombstone = <code>DELETE</code>, backed by a local state store like RocksDB + changelog topic; <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a>). Window types: <strong>Tumbling</strong> (fixed non-overlapping), <strong>Hopping</strong> (fixed overlapping), <strong>Session</strong> (inactivity-gap driven). Why Kafka is not a full Event Store: it lacks <strong>per-entity optimistic concurrency control</strong> ("append only if entity version == 5") and cheap random lookup by aggregate ID — you still need a DB/Event Store for write-side invariants (<a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Lesson 8.4</a>).</td>
    </tr>
  </tbody>
</table>

<h3>7. Group 5 (Q33–Q40) — Operations, Security, Troubleshooting &amp; Project Stories</h3>
<p>These final eight questions separate engineers who only watched tutorials from engineers who can keep a million-user system alive on call (Chapters 9–10):</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Interview Question</th>
      <th>Model Answer (Core Mechanism + Real Config + Watch-out)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Q33</strong></td>
      <td>How is Consumer Lag calculated, and what are your 5 steps when lag spikes at 2 AM?</td>
      <td><code>Lag = LOG-END-OFFSET - CURRENT-OFFSET</code> per partition. 5-step triage (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>): (1) Check whether lag is on <strong>one partition</strong> (hot key or poison pill) or <strong>all partitions</strong> (traffic spike or downstream DB/API slowdown); (2) Check if consumer committed offsets are moving at all (stuck/rebalancing?); (3) Inspect logs/metrics for rebalance storms (<code>max.poll.interval.ms</code>), GC pauses, or poison pills; (4) Mitigate bottleneck first (fix slow DB query, route poison pill to DLT, or scale consumers up to <code>&lt;= partition count</code>); (5) Verify lag slope turns downward before closing the incident.</td>
    </tr>
    <tr>
      <td><strong>Q34</strong></td>
      <td>Beyond Consumer Lag, what 4 broker-side metric groups must have alerts in production?</td>
      <td>(1) <strong><code>UnderReplicatedPartitions &gt; 0</code></strong> (a broker is dead, slow, or network-partitioned — durability is degraded); (2) <strong><code>OfflinePartitionsCount &gt; 0</code></strong> (critical P1 — a partition has no active leader and cannot serve reads/writes); (3) <strong>Disk utilization &amp; I/O saturation</strong> (if broker disk hits 100%, Kafka crashes — keep alerts at 70%/85% and check retention); (4) <strong>ISR shrink/expand rate &amp; Request handler idle % / produce-fetch p99 latency</strong> (early warning before cascading timeouts).</td>
    </tr>
    <tr>
      <td><strong>Q35</strong></td>
      <td>How can a Kafka consumer pass a normal health check yet be completely stuck? (Real-world case)</td>
      <td>If a Kubernetes liveness probe only checks an HTTP <code>/healthz</code> endpoint or whether the TCP socket to the broker is alive, a consumer whose processing thread is deadlocked or stuck on an un-timed-out downstream call still reports "healthy" while lag climbs indefinitely. As Cloudflare documented on <strong>24/01/2023</strong> (<em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>), the fix is an <strong>offset-progress liveness check</strong>: if lag is non-zero and committed offsets fail to advance over a threshold window, mark the pod unhealthy so Kubernetes restarts it automatically.</td>
    </tr>
    <tr>
      <td><strong>Q36</strong></td>
      <td>How do you secure a production Kafka cluster?</td>
      <td>Three layers (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>): (1) <strong>Encryption in transit (TLS)</strong> between clients ↔ brokers and inter-broker replication so credentials and PII cannot be sniffed; (2) <strong>Authentication (SASL/SCRAM, OAUTHBEARER, or mTLS)</strong> to prove who each client service is (never leave plaintext unauthenticated listeners on reachable networks); (3) <strong>Authorization (ACLs)</strong> enforcing least privilege — e.g., <code>order-service</code> gets <code>WRITE</code> only on <code>orders.*</code>, while <code>billing-service</code> gets <code>READ</code> only on <code>orders.*</code> and its own consumer group prefix. Also set <code>auto.create.topics.enable=false</code> in production.</td>
    </tr>
    <tr>
      <td><strong>Q37</strong></td>
      <td>Does adding a new broker automatically move existing partitions onto it? How do you scale and upgrade safely?</td>
      <td><strong>No!</strong> Existing partitions stay on old brokers until you run a <strong>partition reassignment</strong> (<code>kafka-reassign-partitions.sh</code>) with a <strong>replication bandwidth throttle</strong> so copying gigabytes of segments does not starve live production traffic (then remove the throttle afterward). For version upgrades, perform a <strong>rolling upgrade</strong> one broker at a time: verify <code>UnderReplicatedPartitions == 0</code> and controlled leadership transfer before stopping the next broker (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Q38</strong></td>
      <td>How do you decide between self-hosted Kafka, Managed Kafka (Confluent Cloud / Amazon MSK), and Redpanda?</td>
      <td>Compare <strong>Total Cost of Ownership (TCO)</strong>, not just EC2 server bills (<a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Lesson 9.4</a>). <strong>Managed (Confluent Cloud / Amazon MSK)</strong> wins for small-to-medium backend teams without dedicated Kafka SREs — you pay service fees to avoid 2 AM broker-disk/upgrade pages. <strong>Self-hosted</strong> makes sense only with strong platform engineering or strict on-prem/regulatory requirements. <strong>Redpanda</strong> offers Kafka-API compatibility written in C++ with no JVM (Kafka 4 has no ZooKeeper either, so that is no longer a difference), lowering tail latency and memory footprint while trading away parts of the native JVM ecosystem.</td>
    </tr>
    <tr>
      <td><strong>Q39</strong></td>
      <td>When should you deliberately NOT use Kafka?</td>
      <td>Do NOT use Kafka for: (1) synchronous request-reply APIs (login, balance check — use REST/gRPC + DB); (2) small MVPs, student projects, or single-server apps where PostgreSQL + Redis/BullMQ handles the entire load cleanly; (3) per-job arbitrary delays/cancellations ("remind user in 37 hours" — use BullMQ/DB scheduler); or (4) multi-minute blocking jobs directly inside a consumer loop without offloading — a <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">share group</a> (4.2+) no longer blocks the partition, but its record lock is 30 seconds by default (<a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Lesson 0.9</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-10-3-system-design">Lesson 10.3</a>). Saying "no" to Kafka when it does not fit is a top seniority signal.</td>
    </tr>
    <tr>
      <td><strong>Q40</strong></td>
      <td>Tell me about a project where you worked with Kafka or event-driven architecture.</td>
      <td>Be <strong>100% honest about scope</strong> and use the <strong>STAR structure</strong> (<a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2</a>). Never claim "I ran a 10-broker production cluster" if you did not. Instead, pair: (a) a real problem you saw on your own system (e.g., race conditions / duplicate runs / long tasks), (b) building a <strong>from-scratch Kafka-like engine</strong> (from <code>/projects</code>) to prove you master append-only segments, sparse indexes, offset commits, and replay, and (c) your multi-service <strong>Chapter 11 Capstone</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Lesson 11.1</a>) with Outbox, idempotent consumer, and measured failure tests. Section 9 below gives you the exact script!</td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 2 — Runnable 40-question drill &amp; 10-point answer grader:</strong> Run <code>chay/kafka-10-4-phong-van/02-mo-phong-bo-luyen-40-cau-va-cham-diem.mjs</code> to filter the 40-question bank by level (<code>intern</code> / <code>mid</code> / <code>senior</code>) or domain (<code>1..5</code>) and see how the 4-criterion rubric scores a textbook answer vs a 4-step answer:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-4-phong-van/02-mo-phong-bo-luyen-40-cau-va-cham-diem.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/kafka-10-4-phong-van/02-mo-phong-bo-luyen-40-cau-va-cham-diem.mjs</span>
<span class="tok-comment">// Filter: LEVEL=senior node chay/kafka-10-4-phong-van/02-mo-phong-bo-luyen-40-cau-va-cham-diem.mjs</span>
function gradeAnswer(answerText) {
  const lower = answerText.toLowerCase();
  const c1Mechanism = /(poll|offset|batch|commit|5000|interval)/.test(lower) ? 3 : 1;
  const c2Failure = /(crash|sập|mất|trùng|lost|duplicate)/.test(lower) ? 3 : 0;
  const c3Config = /(enable&#92;.auto&#92;.commit|auto&#92;.commit&#92;.interval|commitsync|idempotent|unique)/.test(lower) ? 2 : 0;
  const c4Tradeoff = /(đánh đổi|trade-off|at-least-once|at-most-once|chậm hơn|throughput)/.test(lower) ? 2 : 0;
  return { c1Mechanism, c2Failure, c3Config, c4Tradeoff, total: c1Mechanism + c2Failure + c3Config + c4Tradeoff };
}</code></pre>

<p>Actual output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic script):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Bộ luyện 40 câu phỏng vấn Kafka &amp; Rubric chấm câu trả lời ===
Bộ lọc hiện tại: LEVEL=all, GROUP=all -&gt; 40/40 câu
Phân bổ theo cấp độ: Intern/Fresher=14 | Junior/Mid=17 | Senior=9
Phân bổ theo 5 nhóm: N1(Lõi)=8 | N2(Producer)=8 | N3(Consumer/EOS)=8 | N4(Hệ sinh thái)=8 | N5(Vận hành)=8

Danh sách mục tiêu ôn nhanh (mẫu 5 câu đầu theo bộ lọc):
  Q01 [INTERN] Kafka vs RabbitMQ/BullMQ/Redis Streams | Từ khoá cần chạm: append-only log, replay, consumer group, retention
  Q02 [INTERN] Topic, Partition, Offset, Consumer Group | Từ khoá cần chạm: partition, offset, parallelism, group
  Q03 [INTERN] Thu tu chi trong 1 partition | Từ khoá cần chạm: key, single partition, trade-off, parallel
  Q04 [MID] Vi sao ghi dia nhanh: sequential I/O, page cache, zero-copy | Từ khoá cần chạm: sequential, page cache, sendfile, zero-copy
  Q05 [MID] Leader, Follower, ISR, High Watermark | Từ khoá cần chạm: leader, ISR, high watermark, uncommitted

So sánh chấm điểm cùng câu Q19 (Rubric 10đ = Cơ chế 3đ + Chế độ hỏng 3đ + Cấu hình 2đ + Đánh đổi 2đ):
  - Câu trả lời học thuộc sách giáo khoa : 3/10 (Cơ chế=3/3, Hỏng=0/3, Cấu hình=0/2, Đánh đổi=0/2)
  - Câu trả lời theo khung 4 bước        : 10/10 (Cơ chế=3/3, Hỏng=3/3, Cấu hình=2/2, Đánh đổi=2/2)</div>

<h3>8. Live-interview code review &amp; CLI cheat sheet (Kafka 4.x, Node.js, Spring Boot)</h3>
<p>Many technical interviews hand you a terminal prompt or a 20-line consumer snippet and ask: <em>"Find the 3 production bugs in this code"</em> or <em>"Which CLI commands do you run first when lag spikes?"</em> Memorize this diagnostic flow and inspect the real Node.js and Spring Boot code below:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Health</span><span class="lz-t">Check URP &amp; Offline</span><span class="lz-d">Run <code>kafka-topics.sh --describe --under-replicated-partitions</code> to confirm brokers and leaders are healthy before blaming app code.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Lag shape</span><span class="lz-t">Inspect Consumer Group</span><span class="lz-d">Run <code>kafka-consumer-groups.sh --describe</code> — check <code>CURRENT-OFFSET</code>, <code>LOG-END-OFFSET</code>, <code>LAG</code>, and <code>CONSUMER-ID</code> per partition.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Diagnose</span><span class="lz-t">1 partition vs all</span><span class="lz-d">One partition stuck = poison pill or hot key. All partitions growing = slow downstream DB/API or rebalance storm.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Recover</span><span class="lz-t">Isolate, scale, or reset</span><span class="lz-d">Route poison pill to DLT, fix DB bottleneck, scale consumers up to partition count, or dry-run <code>--reset-offsets</code> if replay is required.</span></div>
</div>

<p><strong>1) Real Kafka 4.x CLI diagnostic commands</strong> <em>(not executed in this lesson — requires a local Kafka 4.4.0 broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>; run on your machine to inspect live columns such as <code>CURRENT-OFFSET</code>, <code>LOG-END-OFFSET</code>, and <code>LAG</code>)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Check whether any partition is missing in-sync replicas (broker-level health)</span>
kafka-topics.sh --bootstrap-server localhost:9092 &#92;
  --describe --under-replicated-partitions

<span class="tok-comment"># 2. Inspect per-partition CURRENT-OFFSET, LOG-END-OFFSET, LAG, and assigned CONSUMER-ID</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 &#92;
  --describe --group cg-order-billing

<span class="tok-comment"># 3. Always --dry-run before resetting offsets on a STOPPED consumer group</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 &#92;
  --group cg-order-billing --topic orders.created.v1 &#92;
  --reset-offsets --to-earliest --dry-run</code></pre>

<p><strong>2) Real Node.js (TypeScript / KafkaJS) "bug-free interview consumer"</strong> — notice the five details interviewers look for: <code>autoCommit: false</code>, idempotent PostgreSQL write in one transaction, committing <code>String(Number(message.offset) + 1)</code> (the <em>next</em> offset!), actively sending permanent errors (such as <code>SyntaxError</code> from <code>JSON.parse</code>) to a DLT before committing because KafkaJS has no built-in DLT, and graceful <code>SIGTERM</code> shutdown <em>(not executed here — requires a local Kafka broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>; use <code>@confluentinc/kafka-javascript</code> for new projects; equivalent crash/commit mechanics were verified in Demo 1)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Safe Node.js consumer pattern to write or explain in a live-coding / review round</span>
import { Kafka } from 'kafkajs';
import type { Pool } from 'pg';

export async function startBillingConsumer(pgPool: Pool) {
  const kafka = new Kafka({ clientId: 'billing-svc', brokers: ['localhost:9092'] });
  const consumer = kafka.consumer({ groupId: 'cg-order-billing', sessionTimeout: 45000 });
  const dltProducer = kafka.producer();
  await Promise.all([consumer.connect(), dltProducer.connect()]);
  await consumer.subscribe({ topic: 'orders.created.v1', fromBeginning: false });

  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ topic, partition, message }) =&gt; {
      const eventId = message.headers?.eventId?.toString() ?? topic + ':' + partition + ':' + message.offset;
      const nextOffset = String(Number(message.offset) + 1);
      const client = await pgPool.connect();
      try {
        await client.query('BEGIN');
        const dup = await client.query(
          'INSERT INTO processed_events(event_id) VALUES ($1) ON CONFLICT DO NOTHING RETURNING event_id',
          [eventId]
        );
        if (dup.rowCount === 1) {
          const payload = JSON.parse(message.value?.toString() ?? '{}');
          await client.query('INSERT INTO invoices(order_id, amount) VALUES ($1, $2)', [payload.orderId, payload.amount]);
        }
        await client.query('COMMIT');
        <span class="tok-comment">// Commit NEXT offset (+1) ONLY after DB commit succeeded</span>
        await consumer.commitOffsets([{ topic, partition, offset: nextOffset }]);
      } catch (err) {
        await client.query('ROLLBACK');
        <span class="tok-comment">// KafkaJS has NO built-in DLT: catch permanent errors (e.g. SyntaxError from JSON.parse),</span>
        <span class="tok-comment">// actively publish to DLT and commit offset + 1 so the partition does not stall</span>
        if (err instanceof SyntaxError) {
          await dltProducer.send({
            topic: topic + '-dlt',
            messages: [{ key: message.key, value: message.value, headers: { error: err.message } }],
          });
          await consumer.commitOffsets([{ topic, partition, offset: nextOffset }]);
          return;
        }
        <span class="tok-comment">// Only rethrow transient errors (e.g. DB timeout) so KafkaJS runner retries (and stops consumer once exhausted)</span>
        throw err;
      } finally {
        client.release();
      }
    },
  });

  const shutdown = async () =&gt; { await Promise.all([consumer.disconnect(), dltProducer.disconnect()]); };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}</code></pre>

<p><strong>3) Real Java / Spring Boot (<code>spring-kafka</code>) interview snippet</strong> — showing manual ack (which requires <code>spring.kafka.consumer.enable-auto-commit=false</code> and <code>spring.kafka.listener.ack-mode=manual_immediate</code>, or calling <code>factory.getContainerProperties().setAckMode(ContainerProperties.AckMode.MANUAL_IMMEDIATE)</code>; otherwise Spring Kafka defaults to <code>AckMode.BATCH</code> and throws <code>IllegalStateException</code> when <code>Acknowledgment</code> is injected) + <code>DefaultErrorHandler</code> with <code>DeadLetterPublishingRecoverer</code> so poison pills never lock a partition <em>(not executed here — requires Spring Boot + Kafka broker from <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>; equivalent mechanics verified in Demo 1)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># application.yml — required so Spring Kafka injects Acknowledgment into @KafkaListener</span>
<span class="tok-comment"># (default AckMode.BATCH throws IllegalStateException if Acknowledgment is declared)</span>
spring:
  kafka:
    consumer:
      enable-auto-commit: false
    listener:
      ack-mode: manual_immediate</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Spring Kafka production-safe error handler + manual acknowledgment</span>
<span class="tok-comment">// If configuring ConcurrentKafkaListenerContainerFactory in Java instead of application.yml:</span>
<span class="tok-comment">//   factory.getContainerProperties().setAckMode(ContainerProperties.AckMode.MANUAL_IMMEDIATE);</span>
@Bean
public DefaultErrorHandler kafkaErrorHandler(KafkaTemplate&lt;Object, Object&gt; template) {
    DeadLetterPublishingRecoverer recoverer = new DeadLetterPublishingRecoverer(template);
    <span class="tok-comment">// Retry transient failures 3 times with 2s delay, then route to &lt;topic&gt;-dlt</span>
    <span class="tok-comment">// (Both DeadLetterPublishingRecoverer and @RetryableTopic default to -dlt)</span>
    DefaultErrorHandler handler = new DefaultErrorHandler(recoverer, new FixedBackOff(2000L, 3L));
    handler.addNotRetryableExceptions(IllegalArgumentException.class, DeserializationException.class);
    return handler;
}

@KafkaListener(topics = "orders.created.v1", groupId = "cg-order-billing", concurrency = "3")
public void onOrderCreated(ConsumerRecord&lt;String, String&gt; record, Acknowledgment ack) {
    billingService.applyIdempotently(record.topic(), record.partition(), record.offset(), record.value());
    ack.acknowledge(); <span class="tok-comment">// Commit offset immediately (MANUAL_IMMEDIATE) only after transactional DB write succeeds</span>
}</code></pre>

<h3>9. The Kafka-like project on <code>/projects</code> — your unfair advantage in interviews</h3>
<p>Think about an internship or junior backend interview at an outsourcing company. Twenty candidates walk in with identical resumes: <em>"CRUD app with React + Node.js/Spring Boot, familiar with Kafka."</em> Now imagine candidate #21 opens their GitHub and says: <em>"I did not just call <code>producer.send()</code> — I built a miniature Kafka-like log engine from scratch following the Kafka-like project track on <code>/projects</code>, with append-only segment files, sparse indexes, checksums, independent consumer-group offsets, and crash-recovery tests — and then I paired it with a multi-service Order Capstone on real Kafka 4.4.0 (<a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Lesson 11.1</a>)."</em> Say the last half only after you have finished Chapter 11 and can run it in front of the interviewer; until then, stop at the part you have built.</p>
<p>That single engineering artifact answers Q4, Q2, Q19, and Q40 simultaneously — because nobody can fake understanding sequential segments, sparse index byte-seeking, and independent consumer group lag when they wrote the storage engine themselves! Open the <strong>Kafka-like project track</strong> in the <code>/projects</code> section of the site (and map your architecture against the 5-layer stack below):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Storage Segment</span><span class="lz-v">Append-only <code>.log</code> segment files with length/checksum framing + sparse <code>.index</code> mapping <code>offset → bytePosition</code> so replays seek straight to disk offset instead of scanning from byte 0.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Partition Router</span><span class="lz-v">Deterministic key hashing (<code>hash(key) % P</code>) assigning records to per-partition log directories while guaranteeing strict FIFO ordering per key.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Group &amp; Offsets</span><span class="lz-v">Persistent offset store (<code>__consumer_offsets</code>) tracking committed "next offset" per <code>(groupId, topic, partition)</code>, enabling independent fan-out and exact lag computation.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Wire / HTTP API</span><span class="lz-v">Clean produce, fetch-from-offset, commit-offset, and describe-lag endpoints (plus graceful shutdown and retention/compaction cleanup jobs).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Chaos &amp; Metrics</span><span class="lz-v">Automated tests proving checksum corruption detection, mid-batch consumer crash replay without data loss, and benchmark numbers documented in the GitHub README.</span></div>
</div>

<p><strong>Demo 3 — Working miniature Kafka-like engine writing real segments &amp; sparse index on disk:</strong> Run <code>chay/kafka-10-4-phong-van/03-mo-phong-mini-kafka-like-du-an.mjs</code> to see Layers 1–3 working on real files (automatically cleaned up in <code>finally</code>) — this is the exact seed you can expand into your full Kafka-like repository on <code>/projects</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-4-phong-van/03-mo-phong-mini-kafka-like-du-an.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/kafka-10-4-phong-van/03-mo-phong-mini-kafka-like-du-an.mjs</span>
append(key, payload) {
  const offset = this.nextOffset++;
  const body = JSON.stringify({ offset, key, payload });
  const checksum = crcHex(Buffer.from(body, 'utf8'));
  const line = checksum + '|' + body + '&#92;n';
  if (offset % INDEX_STRIDE === 0) {
    this.indexEntries.push({ offset, bytePos: this.bytePos });
    fs.appendFileSync(this.idxPath, offset + ':' + this.bytePos + '&#92;n');
  }
  fs.appendFileSync(this.logPath, line);
  this.bytePos += Buffer.byteLength(line, 'utf8');
  return { offset };
}</code></pre>

<p>Actual output measured on the authoring machine (macOS arm64, Node v26.8.1 — writes real temporary files into <code>tmp/kafka-10-4-phong-van-mini-broker</code> and removes them cleanly):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mini Kafka-like Engine trên đĩa thật (gợi ý kiến trúc cho dự án /projects) ===
Đã ghi 12 sự kiện vào 2 partition (index thưa mỗi 4 bản ghi):
  - partition-0: LEO=8, log=698 B, index=10 B (2 mốc)
  - partition-1: LEO=4, log=349 B, index=4 B (1 mốc)

Hai consumer group đọc độc lập cùng nhật ký (tổng 1047 B):
  - cg-billing : đã đọc=12, lag=0, committed={"0":8,"1":4}
  - cg-audit   : lag=8, committed={"0":2,"1":2}
  - Replay partition-0 từ offset=4: nhảy thẳng tới byte=348 qua .index, đọc 4 bản ghi hợp lệ (checksum OK).
Đã dọn sạch thư mục tạm tmp/kafka-10-4-phong-van-mini-broker.</div>

<div class="note-ct"><strong>Tell your own story with STAR.</strong> Choose a failure you investigated in a project or reproduced in a lab. Say where it happened and use your own measurements. Fill in the blanks: “In [project or lab], [symptom] affected [users or workflow]. I needed to [goal]. I checked [evidence], found [cause] and changed [specific step]. When I repeated [test], [metric] went from [before] to [after].”</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — exaggerating Kafka experience on your CV.</strong> Writing <em>"Operated high-availability Kafka clusters serving millions of events"</em> when you only ran a single-node Docker Compose container will backfire within 60 seconds of follow-up questions ("What JVM heap did you allocate? How did you throttle partition reassignment?"). Always state your scope honestly: <em>"Built a from-scratch Kafka-like storage/consumer-group engine (<code>/projects</code>) and a multi-service Docker Compose Kafka 4.4.0 Order Capstone with Debezium Outbox, idempotent PostgreSQL consumers, and simulated broker-failure tests."</em> Keep only the parts you have actually finished; the Capstone half belongs on your CV after Chapter 11, not before. Honesty + verifiable GitHub code + real numbers wins offers.</p></div>

<h3>10. "What if…", real-world evidence &amp; security angle in interviews</h3>
<p>Strong interviewers love twisting one assumption right after you answer correctly. Practice these 3 rapid "What if…" curves plus the security angle:</p>
<ul>
  <li><strong>What if you are asked a Kafka question in English and do not know the exact config name?</strong> Never freeze or make up a fake parameter! Apply <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">IT Interview Prep 8.4</a>: explain the <em>mechanism</em> accurately ("I do not recall the exact Kafka 4.x property name off the top of my head, so I would verify it in <code>kafka.apache.org/documentation</code>, but the mechanism is the broker holding back reads at the High Watermark until all ISR replicas confirm..."). Interviewers forgive forgotten flag names; they never forgive bluffing.</li>
  <li><strong>What if the interviewer says "We only have 100 orders/minute right now — should we put Kafka in?"</strong> Answer firmly: "No — at 100 orders/minute with 1–2 services, PostgreSQL transactional outbox + a simple work queue (BullMQ/SQS) or Redis Streams keeps ops cost near zero. I would introduce Kafka only once we have multiple independent consumer teams needing replay, sustained high throughput, or CDC/streaming pipelines."</li>
  <li><strong>What if a consumer crashes right between writing to PostgreSQL and committing the offset?</strong> Answer calmly: "On restart, Kafka redelivers that record (at-least-once). Because my consumer inserted <code>eventId</code> into <code>processed_events</code> with <code>UNIQUE</code> inside the same PostgreSQL transaction as the invoice update, the second attempt hits <code>ON CONFLICT DO NOTHING</code>, skips the side effect, and commits the offset cleanly."</li>
</ul>

<p><strong>Real-world production evidence to cite accurately (never invent stats):</strong> When interviewers ask how large companies actually run Kafka, cite verified engineering blogs — for example, <strong>Cloudflare</strong> (official blog <strong>19/07/2022</strong>, <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>) ran Kafka in production since 2014 across 14 separate clusters (~330 nodes) processing over 1 trillion inter-service messages in 8 years, enforcing a strict rule of <strong>one Protobuf message type per topic</strong> on their Messagebus; and on <strong>24/01/2023</strong> (<em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>) showed why Kubernetes liveness probes must track <strong>committed offset progress</strong> rather than mere broker connectivity.</p>

<div class="callout danger">
  <p><strong>Attacker &amp; security angle (hypothetical interview scenarios — labeled as scenarios):</strong> Senior and fintech/banking interviewers frequently inject a security twist:</p>
  <ol>
    <li><strong>Scenario A — Unauthenticated internal Kafka cluster (no SASL/ACL):</strong> Imagine a developer assumes "Kafka is inside our private VPC, so PLAINTEXT without ACLs is fine." If an attacker compromises a low-privilege web container via SSRF (Server-Side Request Forgery) or RCE (Remote Code Execution), they can spin up a rogue consumer group reading <code>payments.events</code> and <code>users.kyc</code> from offset 0 — silently exfiltrating days of customer PII without triggering normal API rate limits. <em>Defense:</em> Enforce TLS + SASL/mTLS + strict per-service ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), never store raw secrets/passwords in Kafka payloads, and audit consumer group creation.</li>
    <li><strong>Scenario B — Poison-pill / amplification DoS from external webhook:</strong> Imagine an unvalidated public webhook writes raw payloads directly into a Kafka topic. An attacker floods malformed payloads or oversized messages to trigger deserialization crashes (poison pills) or amplify downstream SMS/email alerts. <em>Defense:</em> Validate and enforce schema + rate limits at the API gateway before producing, isolate permanent parse errors to a DLT immediately, and enforce broker quotas and <code>max.message.bytes</code>.</li>
  </ol>
</div>

<h3>How companies do this in practice</h3>
<p>Beyond verbal Q&amp;A, here is how real engineering teams (product companies, banks, and outsourcing teams) both <strong>interview</strong> and <strong>operate</strong> Kafka day to day:</p>
<ul>
  <li><strong>Practical interview formats:</strong> Instead of 40 rapid-fire trivia questions, many mid/senior rounds give you a <strong>mock pull request</strong> with 4 planted bugs (<code>autoCommit: true</code>, missing <code>ON CONFLICT</code> idempotency, <code>key=null</code> on order updates, unbounded <code>max.poll.records</code>) or run a 20-minute <strong>incident role-play</strong> ("Lag just crossed 500k on <code>cg-billing</code> — what command do you run first?").</li>
  <li><strong>Operational standards teams expect you to mention:</strong> Strict topic naming conventions + Schema Registry PR review before merging breaking changes; creating/updating topics via <strong>Terraform/GitOps</strong> with <code>auto.create.topics.enable=false</code> instead of ad-hoc clicking; assigning a clear <strong>owner team</strong> to every topic; Prometheus/Grafana alerts on Consumer Lag and <code>UnderReplicatedPartitions</code> backed by on-call runbooks (lag spike, rebalance storm, broker disk full); <strong>Testcontainers</strong> integration tests in CI; rolling upgrades one broker at a time; least-privilege per-service ACLs; and published event contract docs for downstream teams.</li>
</ul>

<h3>What interviewers will ask</h3>
<p>Practice these four multi-turn dialogues out loud (combining <a href="/roadmap/backend">/roadmap/backend</a>, <a href="/roadmap/nodejs">/roadmap/nodejs</a>, and <a href="/roadmap/phong-van-java-backend">/roadmap/phong-van-java-backend</a>):</p>
<ol>
  <li><strong>Intern / Fresher (internship at an outsourcing company):</strong> <em>"Why can't we just use one Kafka partition for everything so all messages stay in order?"</em>
    <ul>
      <li><strong>Concise model answer:</strong> With 1 partition, at most 1 consumer in a consumer group can read at a time — running 10 pods leaves 9 of them idle, capping throughput to one machine. Instead, we partition by an entity key like <code>orderId</code> so each order stays strictly ordered while different orders process in parallel across partitions.</li>
      <li><strong>Follow-up "why?" probe:</strong> <em>"What if we start with 4 partitions and later increase to 8?"</em> → Explain that <code>hash(key) % N</code> remaps keys (<code>63.5%</code> in Demo 1 for 4→6), temporarily risking out-of-order reads for in-flight keys; for strict ordering, migrate via a new versioned topic.</li>
      <li><strong>Common mistake:</strong> Answering "Kafka guarantees order across the whole topic" or "more consumers always make 1 partition faster."</li>
    </ul>
  </li>
  <li><strong>Junior (0–1 year, Node.js or Java):</strong> <em>"Your consumer writes an invoice to PostgreSQL and then commits the Kafka offset. What happens if the pod is killed right between those two lines?"</em>
    <ul>
      <li><strong>Concise model answer:</strong> The DB transaction committed, but Kafka never received the offset commit, so on restart Kafka redelivers that same record (at-least-once). Without protection, we create a duplicate invoice. I prevent that by inserting <code>eventId</code> (or <code>topic:partition:offset</code>) into a <code>processed_events</code> table with a <code>UNIQUE</code> constraint inside the exact same PostgreSQL transaction as the invoice write.</li>
      <li><strong>Follow-up "why?" probe:</strong> <em>"Why not just check Redis <code>SETNX</code> before writing to PostgreSQL?"</em> → Because Redis and PostgreSQL do not share an atomic transaction; crashing after Redis succeeds but before PostgreSQL commits causes permanent silent loss of that invoice.</li>
      <li><strong>Common mistake:</strong> Answering "Turn on <code>enable.idempotence=true</code> on the producer" (that only deduplicates producer retries, NOT consumer crashes!).</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 years):</strong> <em>"Our consumer group keeps rebalancing every 5 minutes during flash sales even though the pods are not crashing. Why?"</em>
    <ul>
      <li><strong>Concise model answer:</strong> That matches a <code>max.poll.interval.ms</code> (default 5 min) timeout. Under heavy DB load, processing a full batch of <code>max.poll.records=500</code> takes longer than 5 minutes, so even though background heartbeats pass <code>session.timeout.ms</code>, the broker kicks the consumer out, triggers a rebalance, and forces another consumer to re-read the same slow batch in an endless loop (Demo 1 Trap 4).</li>
      <li><strong>Follow-up "why?" probe:</strong> <em>"How do you stop the bleeding tonight and fix it permanently?"</em> → Tonight: lower <code>max.poll.records</code> (e.g., 500 → 50), switch to <code>CooperativeStickyAssignor</code> (or Kafka 4.0 KIP-848 <code>group.protocol=consumer</code>), and optimize the slow DB query. Permanently: add bounded downstream timeouts, offload multi-minute work to a work queue, and alert on rebalance rate + offset progress (Cloudflare 24/01/2023 pattern).</li>
      <li><strong>Common mistake:</strong> Blindly cranking <code>max.poll.interval.ms</code> to 1 hour (hiding dead consumers for an hour instead of fixing the slow batch!).</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years):</strong> <em>"We need to update PostgreSQL, publish an event to Kafka, and notify Stripe — and product demands 'strictly exactly-once'. How do you design it?"</em>
    <ul>
      <li><strong>Concise model answer:</strong> First, clarify the boundary honestly: Kafka Transactions cannot atomically span PostgreSQL and Stripe. I decompose the pipeline into two reliable links: (1) PostgreSQL → Kafka via <strong>Transactional Outbox + Debezium CDC</strong> (<code>wal_level=logical</code>, <code>pgoutput</code>, monitoring replication slot WAL size) so DB and event never diverge; (2) Kafka → Stripe via <strong>at-least-once manual commit</strong> + deterministic <strong>Stripe Idempotency-Key</strong> (e.g., <code>orderId</code>) + PostgreSQL <code>processed_events</code> ledger, achieving effective end-to-end exactly-once semantics.</li>
      <li><strong>Follow-up "why?" probe:</strong> <em>"What happens if Debezium is down for 12 hours on Black Friday?"</em> → The PostgreSQL replication slot retains 12 hours of WAL, risking disk exhaustion; I enforce <code>max_slot_wal_keep_size</code>, alert early on slot lag bytes, and keep a snapshot-recovery runbook ready.</li>
      <li><strong>Common mistake:</strong> Claiming "Use Kafka Transactions with <code>read_committed</code> and the whole Postgres-to-Stripe flow is exactly-once."</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Verify the 4 config traps under harsher load:</strong> Run <code>PARTITIONS_OLD=6 PARTITIONS_NEW=12 HANDLE_MS=1200 node chay/kafka-10-4-phong-van/01-mo-phong-bay-phong-van-cau-hinh.mjs</code>. Confirm that scaling <code>6 → 12</code> partitions still remaps <code>94/200</code> (<code>47.0%</code>) of keys and that <code>max.poll.records=500</code> balloons batch time to <code>600000ms</code> (2× the 5-minute poll limit).</li>
    <li><strong>Run a targeted 10-minute mock drill:</strong> Run <code>LEVEL=senior node chay/kafka-10-4-phong-van/02-mo-phong-bo-luyen-40-cau-va-cham-diem.mjs</code> (then try <code>LEVEL=intern</code> and <code>GROUP=3</code>). Pick 5 questions, close the browser tab, set a 60-second timer per question, and speak your answers aloud using the 4-step framework (1-sentence model → mechanism → failure mode → config &amp; trade-off).</li>
    <li><strong>Inspect a key-cardinality edge case on the mini Kafka-like engine:</strong> Run <code>EVENTS_COUNT=24 PARTITIONS=4 INDEX_STRIDE=3 node chay/kafka-10-4-phong-van/03-mo-phong-mini-kafka-like-du-an.mjs</code>. Look at <code>partition-1</code> in the output (<code>LEO=0</code>!) — explain in 2 sentences why 3 distinct keys (<code>lab-room-1..3</code>) across 4 partitions leave at least one partition empty, and how that links to Q15/Q17.</li>
    <li><strong>Draft your 90-second Q40 STAR pitch:</strong> Write a 1-paragraph STAR note combining one real lesson (e.g., LabFlow or your own project) + your plan for the Kafka-like project on <code>/projects</code> and the Chapter 11 Capstone (<a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Lesson 11.1</a>), ready to finish in <a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10.5</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-11-4-tong-ket">Lesson 11.4</a>.</li>
  </ol>
  <p><strong>Done when:</strong> All three Node commands exit with code 0 printing the expected counts (<code>94/200</code> remapped keys, <code>9/40</code> senior questions, and <code>partition-1: LEO=0</code> on 4 partitions with 3 keys), and you can explain 5 random questions from Q1–Q40 aloud in under 60 seconds each without reading notes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">High Watermark (HW)</span><span class="v">The first offset beyond the committed log. Consumers can only read offsets below it.</span></div>
  <div class="kv"><span class="k">KRaft (Kafka Raft)</span><span class="v">Kafka's built-in Raft metadata quorum that completely replaced ZooKeeper starting in Kafka 4.0.</span></div>
  <div class="kv"><span class="k">Idempotent Producer</span><span class="v">Producer mode using PID + per-partition sequence numbers (default since 3.0) to drop retry duplicates.</span></div>
  <div class="kv"><span class="k">Cooperative Sticky Rebalance</span><span class="v">Incremental partition reassignment (KIP-429 / evolved in KIP-848) that avoids global stop-the-world pauses.</span></div>
  <div class="kv"><span class="k">Poison Pill</span><span class="v">An unprocessable record that crashes consumers repeatedly and stalls a partition unless routed to a DLT.</span></div>
  <div class="kv"><span class="k">Transactional Outbox</span><span class="v">Writing business data and an outbox event row in one DB transaction so CDC publishes to Kafka without dual-write drift.</span></div>
  <div class="kv"><span class="k">Consumer Lag</span><span class="v"><code>LOG-END-OFFSET - CURRENT-OFFSET</code> per partition — how many records behind real time a consumer group is.</span></div>
  <div class="kv"><span class="k">Tombstone</span><span class="v">A record with a non-null key and <code>null</code> value used in compacted topics to signal key deletion.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Structure every answer in 4 beats:</strong> 1-sentence plain model → internal mechanism → how it breaks if misconfigured → real Kafka 4.x config and trade-off — turning a 3/10 textbook flashcard into a 10/10 engineering answer.</li>
  <li><strong>Master the 4 classic config traps:</strong> <code>acks=1</code> loses acked data on leader crash; committing before processing loses records while committing after requires idempotency; expanding partitions remaps keys and risks ordering; excessive <code>max.poll.records</code> breaches <code>max.poll.interval.ms</code> and triggers rebalance storms.</li>
  <li><strong>Know Kafka 4.x facts accurately:</strong> ZooKeeper is gone (KRaft only since 4.0.0); <code>acks=all</code> and <code>enable.idempotence=true</code> are defaults (since 3.0), <code>linger.ms=5</code> (since 4.0), and KIP-848 (<code>group.protocol=consumer</code>) is GA in 4.0.</li>
  <li><strong>Respect the boundaries of Kafka:</strong> Kafka Transactions only cover Kafka-to-Kafka hops (use PostgreSQL <code>UNIQUE</code> + Outbox/CDC for external DBs/APIs), and saying "do NOT use Kafka here" for small/sync apps is a strong seniority signal.</li>
  <li><strong>Lead with verifiable code in Q40:</strong> Combine the from-scratch Kafka-like project on <code>/projects</code> (segments, sparse index, checksums, independent group lag) with the Chapter 11 multi-service Capstone (<a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Lesson 11.1</a>) and honest STAR stories — next up is <a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10.5</a> (plus explore the <a href="/roadmap/system-design">/roadmap/system-design</a> roadmap and upcoming advanced courses <a href="/courses/distributed-systems">Distributed Systems</a> and <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>)!</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative configuration tables, KRaft architecture, and Kafka 4.x producer/consumer/broker defaults to double-check before any interview.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Kafka Tutorials &amp; Patterns</span><span class="lc-sub">Hands-on visual guides on Kafka internals, Schema Registry, Kafka Connect, and Kafka Streams patterns frequently discussed in interviews.</span></span>
</a>
<a class="link-card" href="https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Exactly-once Semantics Are Possible: Here's How Apache Kafka Does It</span><span class="lc-sub">Deep dive into idempotent producers, PIDs, sequence numbers, and Kafka transactions — essential reading for Q12, Q22, and Q24.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Using Apache Kafka to Process 1 Trillion Messages (19/07/2022)</span><span class="lc-sub">Real large-scale production architecture (14 clusters, ~330 nodes, one Protobuf type per topic) you can cite accurately in interviews.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Intelligent, Automatic Restarts for Unhealthy Kafka Consumers (24/01/2023)</span><span class="lc-sub">Real operations case study explaining why Kubernetes liveness probes must verify committed offset progress (Q35).</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference Documentation</span><span class="lc-sub">Official reference for KafkaTemplate, @KafkaListener, DefaultErrorHandler, DeadLetterPublishingRecoverer, and @RetryableTopic (Q27).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.4 · Cẩm nang phỏng vấn Kafka</span>
<h2>40 câu hỏi phỏng vấn về Kafka hay gặp nhất — và cách biến dự án Kafka-like trên /projects thành điểm sáng của bạn</h2>
<p class="lead">Học thuộc định nghĩa sách giáo khoa không giúp bạn qua vòng phỏng vấn backend ở một công ty outsourcing, ngân hàng hay các công ty sản phẩm tải lớn. Người phỏng vấn muốn kiểm xem bạn có thật sự hiểu <strong>chuyện gì xảy ra bên trong Kafka khi một broker sập, một consumer bị treo, hay số partition thay đổi</strong> — và bạn có gọi đúng tên cấu hình, đánh đổi và viết được mã sạch hay không. Bài này trang bị cho bạn khung trả lời 4 bước, <strong>trọn bộ 40 câu hỏi hay gặp nhất</strong> chia theo 5 nhóm chủ đề (kèm ý trả lời cốt lõi, bẫy và cấu hình thật), 3 mô phỏng Node.js chạy thật trên máy bạn, các đoạn mã CLI/Node.js/Spring Boot hay gặp khi phỏng vấn, cùng hướng dẫn biến <strong>dự án tự dựng hệ thống giống Kafka (Kafka-like) trên trang <code>/projects</code></strong> và Dự án cuối khoá Chương 11 thành câu chuyện STAR chân thật và thuyết phục.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Luyện phỏng vấn IT 2.2 — Câu chuyện STAR từ dự án của bạn</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-1-node">Luyện phỏng vấn IT 4.1 — Câu hỏi Node.js và JavaScript</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Luyện phỏng vấn IT 4.5 — Câu hỏi Java, OOP và Spring Boot</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">Luyện phỏng vấn IT 8.4 — Khi không hiểu câu hỏi</a> và <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Tiếng Anh kỹ thuật đi làm 8.5 — Phỏng vấn tiếng Anh xin thực tập</a>: bạn đã nắm khung kể chuyện STAR, cách xử lý bình tĩnh khi vấp từ vựng tiếng Anh và bộ câu hỏi nền Node.js/Java. <strong>Bài này đi sâu RIÊNG vào vòng phỏng vấn kỹ thuật Apache Kafka</strong> — trọn bộ 40 câu hỏi hay gặp, 4 bẫy cấu hình đánh trượt nhiều ứng viên nhất, lỗi thật trong mã cần bắt khi review, và cách trình bày dự án tự code mini-Kafka trung thực mà vẫn nổi bật.</p></div>
<p><em>Lưu ý: bộ câu hỏi phỏng vấn chung cho hàng đợi việc BullMQ sẽ học kỹ ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Queues &amp; Background Jobs 9.4</a> (hiện đang soạn).</em></p>

<h3>1. Người phỏng vấn chấm một câu trả lời Kafka như thế nào: khung 4 bước</h3>
<p><strong>Liên tưởng đời thường:</strong> Phỏng vấn kỹ thuật không phải buổi trả bài thuộc lòng từ điển — nó giống một <strong>bài thi sát hạch lái xe</strong>. Giám khảo không cần bạn đọc thuộc tờ quảng cáo hệ thống phanh ABS; họ muốn biết khi đường trơn và đèn cảnh báo nháy đỏ thì tay chân bạn xử lý bước nào trước. Khi được hỏi <em>"Commit offset (đánh dấu vị trí đã đọc) trong Kafka hoạt động thế nào?"</em>, câu trả lời bề mặt kiểu "Kafka lưu lại vị trí đọc của consumer" chỉ được điểm rất thấp vì không lộ chút kinh nghiệm vận hành nào. Một câu trả lời mạnh luôn đi đủ 4 nhịp trong khoảng 45–60 giây:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhịp 1</span><span class="lz-t">1 câu đời thường</span><span class="lz-d">Chốt hình ảnh dễ hiểu ngay lập tức (vd: "Commit offset giống như kẹp dấu trang vào dòng KẾ TIẾP mà tổ consumer sẽ đọc, lưu trong topic nội bộ <code>__consumer_offsets</code>").</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 2</span><span class="lz-t">Cơ chế bên trong</span><span class="lz-d">Gọi đúng các bộ phận thật: leader/ISR/high watermark, vòng lặp <code>poll()</code>, luồng heartbeat (nhịp tim) vs poll interval, PID + sequence, hoặc replication slot của WAL.</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 3</span><span class="lz-t">Hỏng thế nào nếu sai</span><span class="lz-d">Nêu rõ chế độ hỏng (failure mode): mất tin đã xác nhận khi dùng <code>acks=1</code>, mất hoặc trùng tin khi sập giữa lô, bão rebalance, hoặc vỡ thứ tự khi tăng số partition.</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 4</span><span class="lz-t">Cấu hình thật &amp; đánh đổi</span><span class="lz-d">Nêu tên cấu hình Kafka 4.x thật và cái giá phải trả (vd: <code>acks=all</code> + <code>min.insync.replicas=2</code> chấp nhận từ chối ghi nếu mất 2 broker để đổi lấy không mất dữ liệu đã xác nhận).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc thuộc lòng 1 câu định nghĩa rồi im lặng.</strong> Rất nhiều sinh viên ôn phỏng vấn bằng cách học thuộc thẻ ghi nhớ kiểu <em>"Kafka là nền tảng truyền dòng sự kiện phân tán thông lượng cao."</em> Câu đó không cho người phỏng vấn thấy bạn từng tự gỡ lỗi consumer hay đụng vào cấu hình broker hay chưa. Dù mới ở mức thực tập (intern) hay mới ra trường (fresher), chỉ cần nối thêm Nhịp 3 ("nếu cấu hình sai X thì mất/trùng tin ra sao") và Nhịp 4 ("nên trên Kafka 4.x ta đặt Y") là bạn đã tách hẳn khỏi phần đông ứng viên.</p></div>

<p><strong>Demo 1 — Kiểm chứng 4 bẫy cấu hình đánh trượt nhiều ứng viên nhất:</strong> Đừng chỉ nghe kể — hãy tự chạy tệp <code>chay/kafka-10-4-phong-van/01-mo-phong-bay-phong-van-cau-hinh.mjs</code> trên máy bạn để nhìn tận mắt số đếm mất tin, trùng tin, đổi partition và bão rebalance ở 4 câu hỏi xoáy kinh điển:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-4-phong-van/01-mo-phong-bay-phong-van-cau-hinh.mjs (trích phần cốt lõi)</span>
<span class="tok-comment">// Chạy: node chay/kafka-10-4-phong-van/01-mo-phong-bay-phong-van-cau-hinh.mjs</span>
const RECORDS = Number(process.env.RECORDS ?? 100);
const CRASH_AT = Number(process.env.CRASH_AT ?? 67);
const PARTITIONS_OLD = Number(process.env.PARTITIONS_OLD ?? 4);
const PARTITIONS_NEW = Number(process.env.PARTITIONS_NEW ?? 6);
const POLL_RECORDS = Number(process.env.POLL_RECORDS ?? 500);
const MAX_POLL_INTERVAL_MS = Number(process.env.MAX_POLL_INTERVAL_MS ?? 300000);
const HANDLE_MS = Number(process.env.HANDLE_MS ?? 800);

<span class="tok-comment">// Bẫy 3: Hàm băm theo số partition đổi ánh xạ của phần lớn key khi tăng partition giữa chừng</span>
let remappedKeys = 0;
for (let i = 1; i &lt;= 200; i++) {
  const key = 'order-' + i;
  if (simpleHash(key) % PARTITIONS_OLD !== simpleHash(key) % PARTITIONS_NEW) remappedKeys++;
}
<span class="tok-comment">// Bẫy 4: thời gian 1 lô = max.poll.records * handleMs &gt; max.poll.interval.ms gây bão rebalance</span></code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — mô phỏng tất định; máy bạn chạy cùng tham số sẽ ra đúng các con số này):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Kiểm chứng 4 bẫy cấu hình hay bị hỏi xoáy trong phỏng vấn Kafka ===
Tham số: RECORDS=100, CRASH_AT=67, P=4-&gt;6, max.poll.records=500, handle=800ms

1) Bẫy độ bền (acks=1 vs acks=all + min.insync.replicas=2 khi leader sập):
   - acks=1, min.insync.replicas=1   : đã báo OK=100, sống sau failover=90, MẤT DỮ LIỆU ĐÃ ACK=10
   - acks=all, min.insync.replicas=2 : đã báo OK=90, từ chối rõ ràng=10, sống sau failover=90, MẤT DỮ LIỆU ĐÃ ACK=0

2) Bẫy commit offset (commit TRƯỚC xử lý vs commit SAU xử lý, sập ở offset 67):
   - Commit TRƯỚC xử lý (at-most-once)  : xử lý duy nhất=87/100, MẤT=13, TRÙNG=0
   - Commit SAU xử lý (at-least-once)   : xử lý duy nhất=100/100, MẤT=0, TRÙNG=7 (cần consumer idempotent)

3) Bẫy tăng số partition giữa chừng (4 -&gt; 6 partition với 200 key):
   - Số key đổi sang partition khác: 127/200 (63.5%) -&gt; sự kiện mới và cũ của cùng orderId có thể bị đọc SAI THỨ TỰ!

4) Bẫy rebalance liên hồi (max.poll.interval.ms=300000ms, xử lý 800ms/bản ghi):
   - max.poll.records=500 : thời gian 1 lô=400000ms -&gt; bị đá khỏi nhóm=CÓ, rebalance=3, xử lý trùng phí công=1500
   - max.poll.records=50  : thời gian 1 lô=40000ms -&gt; bị đá khỏi nhóm=KHÔNG, rebalance=0, xử lý trùng phí công=0</div>

<p>Hãy khắc sâu 4 con số vừa đo được vì chúng lặp đi lặp lại trong trọn bộ 40 câu hỏi bên dưới: <strong>(1)</strong> <code>acks=1</code> làm mất âm thầm <code>10</code> bản ghi đã báo thành công khi leader sập, còn <code>acks=all</code> + <code>min.insync.replicas=2</code> thà từ chối ghi rõ ràng khi ISR hụt còn hơn nói dối producer; <strong>(2)</strong> commit TRƯỚC khi xử lý làm mất <code>13</code> bản ghi khi consumer sập ở offset 67, còn commit SAU khi xử lý mất <code>0</code> và chỉ lặp <code>7</code> bản ghi (consumer idempotent — xử lý lặp vẫn ra một kết quả — sẽ chặn gọn); <strong>(3)</strong> tăng partition <code>4 → 6</code> làm <code>127/200</code> (<code>63.5%</code>) key đổi partition; và <strong>(4)</strong> giữ nguyên <code>max.poll.records=500</code> với hàm xử lý <code>800 ms</code> làm 1 lô tốn <code>400.000 ms &gt; 300.000 ms</code>, khiến consumer bị đá khỏi nhóm liên tục và lãng phí <code>1.500</code> lượt đọc trùng.</p>

<h3>2. Bản đồ 40 câu hỏi phỏng vấn (5 nhóm × 8 câu)</h3>
<p>Gần như mọi câu hỏi Kafka từ thực tập sinh tới kỹ sư backend nhiều năm kinh nghiệm đều rơi vào 5 nhóm dưới đây. Nhìn bản đồ để biết nhóm nào mình còn mỏng trước ngày đi phỏng vấn:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Q1–Q8 · Kiến trúc cốt lõi, Lưu trữ &amp; KRaft</div><div class="lz-nsub">Nhật ký chỉ ghi nối vs hàng đợi, partition, offset, page cache/zero-copy, ISR/High Watermark, RF/min.insync.replicas, KRaft trên Kafka 4.x, retention vs log compaction.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Q9–Q16 · Producer, Key, Gom lô &amp; Độ bền</div><div class="lz-nsub">Đường đi bản ghi khi gửi, murmur2 vs sticky, acks=0/1/all, producer idempotent (PID+seq), max.in.flight=5, batch/linger.ms/nén, partition nóng, tăng số partition.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Q17–Q24 · Consumer, Offset, Rebalance &amp; Ngữ nghĩa giao nhận</div><div class="lz-nsub">Trần scale theo số partition, bẫy auto.offset.reset, commit tự động vs thủ công, session vs poll timeout, Cooperative Sticky &amp; KIP-848, at-least-once, idempotent PostgreSQL, Kafka Transaction.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Q25–Q32 · Tin độc, Schema, Client, CDC &amp; Streams</div><div class="lz-nsub">Retry topic không chặn &amp; DLT, Schema Registry, Spring Kafka error handler, Node.js KafkaJS, Testcontainers, Transactional Outbox, Debezium WAL slot, KStream vs KTable.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Q33–Q40 · Vận hành, Bảo mật, Xử lý sự cố &amp; Kể chuyện dự án</div><div class="lz-nsub">Quy trình 5 bước khi consumer lag tăng lúc 2h sáng, 4 nhóm metric sống còn, bài học Cloudflare 24/01/2023, TLS/SASL/ACL, chia lại partition &amp; nâng cấp cuốn chiếu, tự vận hành vs thuê vs Redpanda, khi nào KHÔNG dùng Kafka, câu chuyện STAR.</div></div></div>
</div>

<h3>3. Nhóm 1 (Q1–Q8) — Kiến trúc cốt lõi, Lưu trữ &amp; KRaft</h3>
<p>Tám câu này xuất hiện trong gần như mọi buổi phỏng vấn intern, fresher và junior (Chương 0–1 và <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>):</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Câu hỏi phỏng vấn</th>
      <th>Ý trả lời cốt lõi (Cơ chế + Cấu hình thật + Điểm cần chú ý)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Q1</strong></td>
      <td>Kafka là gì, khác gì RabbitMQ, BullMQ hay Redis Streams?</td>
      <td>Kafka là <strong>nhật ký sự kiện chỉ ghi thêm (append-only log)</strong> phân tán lưu trên đĩa — giống cuốn sổ giao ca không tẩy xoá. Khác hàng đợi việc truyền thống (RabbitMQ/BullMQ) xoá tin ngay khi một worker xác nhận xong, Kafka giữ bản ghi theo thời hạn lưu (retention) để <strong>nhiều nhóm đọc độc lập (consumer group)</strong> cùng đọc một luồng theo tốc độ riêng và tua lại (replay) được. Redis Streams có mô hình nhật ký/consumer group tương tự nhưng sống trên RAM (rất hợp quy mô vừa, xem <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Bài 10.1</a>), còn Kafka mở rộng ngang lên hàng terabyte trên đĩa. Ranh giới này mờ đi từ Kafka 4.2: <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">share group</a> cho nhiều worker nhận từng bản ghi và xác nhận từng bản ghi, đổi lại mất thứ tự, và vẫn chưa có hẹn giờ hay ưu tiên riêng từng việc.</td>
    </tr>
    <tr>
      <td><strong>Q2</strong></td>
      <td>Giải thích mối quan hệ giữa Topic, Partition, Offset và Consumer Group.</td>
      <td><strong>Topic</strong> (chủ đề) là cuốn sổ gom sự kiện cùng loại (vd đơn hàng). Một topic tách thành nhiều <strong>Partition</strong> (nhiều quyển sổ nhỏ) để ghi và đọc song song. Mỗi dòng trong một partition mang một số thứ tự bất biến tăng dần từ 0 gọi là <strong>Offset</strong>. Một <strong>Consumer Group</strong> (nhóm tiêu thụ) là tổ nhân viên chia nhau đọc topic: mỗi partition chỉ giao cho tối đa MỘT consumer trong cùng nhóm, còn hai nhóm khác nhau giữ dấu trang offset hoàn toàn độc lập (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a>).</td>
    </tr>
    <tr>
      <td><strong>Q3</strong></td>
      <td>Vì sao Kafka chỉ đảm bảo thứ tự TRONG một partition chứ không phải toàn bộ topic?</td>
      <td>Đảm bảo thứ tự toàn topic đòi hỏi khoá/đồng bộ toàn cục giữa nhiều máy chủ (broker), làm sụp đổ thông lượng song song. Kafka chọn đánh đổi thông minh là <strong>thứ tự theo khoá (per-key ordering)</strong>: gắn cùng key (vd <code>orderId</code>) để mọi sự kiện của cùng một đơn hàng rơi vào đúng một partition và giữ đúng thứ tự trước-sau, trong khi các đơn hàng khác chạy song song trên các partition còn lại.</td>
    </tr>
    <tr>
      <td><strong>Q4</strong></td>
      <td>Kafka ghi hết dữ liệu xuống đĩa — vì sao nó vẫn chạy rất nhanh?</td>
      <td>Nhờ ba cơ chế tầng hệ điều hành (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>): (1) <strong>Ghi tuần tự nối đuôi (sequential I/O)</strong> vào các tệp phân đoạn segment (mặc định <code>segment.bytes=1073741824</code> = 1 GiB), tránh dịch đầu đọc ngẫu nhiên; (2) Tận dụng mạnh <strong>OS Page Cache</strong> (bộ nhớ đệm trang của Linux) thay vì nhồi dữ liệu vào bộ nhớ heap JVM — giảm khựng do GC (Garbage Collection — thu gom rác bộ nhớ) — và dựa vào nhân bản nhiều broker thay vì ép <code>fsync</code> từng tin; (3) <strong>Zero-copy (<code>sendfile</code>)</strong> chuyển thẳng byte từ page cache ra socket mạng mà không chép qua vùng nhớ ứng dụng (lưu ý: bật mã hoá TLS sẽ tắt đường tắt zero-copy thuần nhân). Gom lô và nén làm tốc độ nhân lên thêm nữa.</td>
    </tr>
    <tr>
      <td><strong>Q5</strong></td>
      <td>Leader, Follower, ISR (In-Sync Replicas — bản sao đồng bộ kịp) và High Watermark (mực nước cao) phối hợp ra sao?</td>
      <td>Mỗi partition có một broker <strong>Leader</strong> (nhận mọi lượt ghi và đọc mặc định) và <code>RF - 1</code> <strong>Follower</strong> liên tục kéo dữ liệu theo sau. Các follower bám kịp leader nằm trong tập <strong>ISR</strong>. <strong>High Watermark (HW)</strong> là offset đầu tiên ngoài phần log đã commit. Khi bật ELR, HW đứng yên nếu ISR thiếu bản sao so với ngưỡng tối thiểu. Consumer chỉ đọc offset nhỏ hơn HW để không bao giờ thấy bản ghi chưa kịp sao lưu (có nguy cơ biến mất nếu leader sập; <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Q6</strong></td>
      <td>Ba tham số <code>replication.factor</code>, <code>min.insync.replicas</code> và <code>unclean.leader.election.enable</code> bảo vệ dữ liệu thế nào?</td>
      <td>Bộ ba chuẩn production cho dữ liệu quan trọng: <code>RF=3</code> + <code>min.insync.replicas=2</code> + producer <code>acks=all</code> + <code>unclean.leader.election.enable=false</code> (mặc định Kafka 4.x). Khi chết 1 broker, vẫn còn 2 bản trong ISR nên ghi/đọc chạy bình thường. Khi chết 2 broker, ISR tụt xuống 1 (&lt; 2), broker chủ động từ chối lệnh ghi <code>acks=all</code> bằng lỗi <code>NotEnoughReplicas</code> thay vì chấp nhận rủi ro mất dữ liệu. Giữ <code>unclean.leader.election.enable=false</code> ngăn một follower tụt hậu lên làm leader rồi cắt mất các bản ghi đã xác nhận.</td>
    </tr>
    <tr>
      <td><strong>Q7</strong></td>
      <td>KRaft là gì, vì sao thay thế ZooKeeper, và Kafka 4.x có mốc thay đổi nào quan trọng?</td>
      <td><strong>KRaft</strong> (Kafka Raft metadata mode — chế độ siêu dữ liệu Raft tích hợp) quản lý toàn bộ thông tin cụm (topic, partition, leader, ACL) ngay trong tập controller của Kafka thay vì phải nuôi thêm một cụm Apache ZooKeeper rời bên ngoài. Nó bớt hẳn một hệ thống phân tán phải vận hành, chuyển giao controller nhanh hơn và gánh được nhiều partition hơn. <strong>Mốc cập nhật phải thuộc:</strong> Apache Kafka <strong>4.0.0</strong> (phát hành 18/03/2025) đã bỏ hẳn ZooKeeper — Kafka 4.x chỉ chạy KRaft (bản hiện hành 4.4.0 phát hành 22/10/2026; <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Q8</strong></td>
      <td>Phân biệt Retention (<code>delete</code> — xoá theo hạn) và Log Compaction (<code>compact</code> — nén giữ bản mới nhất), và Tombstone (bia mộ) là gì?</td>
      <td>Với <code>cleanup.policy=delete</code> (mặc định), các tệp segment đã đóng quá hạn <code>retention.ms</code> (mặc định <code>604800000</code> ms = 7 ngày; mức broker <code>log.retention.hours=168</code>) hoặc vượt <code>retention.bytes</code> (mặc định <code>-1</code>, không giới hạn) bị xoá cả tệp. Với <code>cleanup.policy=compact</code>, Kafka giữ lại ít nhất <strong>bản ghi mới nhất cho mỗi key</strong> (như cuốn danh bạ điện thoại). Để xoá một key trong compacted topic, producer gửi một <strong>Tombstone</strong> (cùng key, <code>value=null</code>) báo consumer xoá trạng thái rồi log cleaner sẽ dọn hẳn sau một khoảng chờ (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>).</td>
    </tr>
  </tbody>
</table>

<h3>4. Nhóm 2 (Q9–Q16) — Producer, Key, Gom lô &amp; Độ bền</h3>
<p>Tám câu này kiểm xem mã producer của bạn có chịu được lỗi mạng, tải dồn đột ngột và lệch key hay không (Chương 2 và <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>):</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Câu hỏi phỏng vấn</th>
      <th>Ý trả lời cốt lõi (Cơ chế + Cấu hình thật + Điểm cần chú ý)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Q9</strong></td>
      <td>Đường đi của một bản ghi từ lúc gọi <code>producer.send()</code> tới khi nằm trên broker gồm những bước nào?</td>
      <td>(1) Đi qua interceptor (nếu có); (2) <strong>Serializer</strong> (bộ tuần tự hoá) đổi key và value thành mảng byte; (3) <strong>Partitioner</strong> (bộ chọn partition) quyết định đích đến; (4) Bản ghi được xếp vào lô (batch) theo từng partition trong vùng đệm RAM <code>RecordAccumulator</code>; (5) Luồng nền <strong>Sender</strong> gom các lô theo broker leader, nén (nếu bật), gửi qua TCP, chờ xác nhận theo <code>acks</code> rồi gọi callback/Promise (hoặc tự thử lại lỗi tạm thời cho tới khi hết <code>delivery.timeout.ms</code>, mặc định <code>120000</code> ms).</td>
    </tr>
    <tr>
      <td><strong>Q10</strong></td>
      <td>Partitioner chọn partition thế nào khi CÓ key và khi key là <code>null</code>?</td>
      <td>Trên client Java: <strong>có key</strong> thì băm byte của key bằng <code>murmur2(key) % số_partition</code> (dương hoá) nên cùng key luôn vào cùng partition khi số partition không đổi. <strong>Không key (<code>null</code>)</strong>, Kafka hiện đại dùng chiến lược <strong>Sticky</strong> (dồn đầy một lô vào một partition rồi mới đổi sang partition khác để gom lô hiệu quả thay vì gửi lẻ tẻ). Lưu ý khi đa ngôn ngữ: bộ chia mặc định của KafkaJS 2.x tương thích <code>murmur2</code> với Java, còn <code>LegacyPartitioner</code> cũ thì không (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Q11</strong></td>
      <td>So sánh <code>acks=0</code>, <code>acks=1</code> và <code>acks=all</code>. Khi nào <code>acks=1</code> làm mất dữ liệu?</td>
      <td><code>acks=0</code>: bắn rồi quên, không chờ broker (nhanh nhất nhưng mất âm thầm). <code>acks=1</code>: chỉ chờ <strong>leader</strong> ghi xong là báo OK; nếu leader chết trước khi follower kịp kéo bản ghi đó sang (như Demo 1 làm bay mất <code>10</code> bản ghi đã báo OK), follower lên làm leader mới sẽ không có các bản ghi ấy — dữ liệu đã xác nhận mất vĩnh viễn. <code>acks=all</code> (mặc định từ Kafka 3.0): chờ toàn bộ ISR xác nhận; ghép với <code>min.insync.replicas=2</code> trên <code>RF=3</code> sẽ không mất dữ liệu đã xác nhận khi chết 1 broker (<a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Bài 2.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Q12</strong></td>
      <td>Producer idempotent (gửi lại không sinh trùng) hoạt động ra sao, và mặc định trên Kafka 4.x thế nào?</td>
      <td>Khi <code>enable.idempotence=true</code> (bật mặc định từ Kafka 3.0 đi kèm <code>acks=all</code> và <code>retries=2147483647</code>), broker cấp cho mỗi phiên producer một <strong>Producer ID (PID)</strong>, còn producer đánh số thứ tự tăng dần (<strong>sequence number</strong>) cho từng lô trên từng partition. Nếu rớt gói ack khiến producer gửi lại cùng lô, broker thấy số thứ tự đã nhận rồi nên bỏ qua bản trùng mà vẫn trả thành công. Giới hạn cần nêu rõ: PID đổi khi producer khởi động lại, nên nó chỉ chống trùng do <em>thử lại mạng trong cùng phiên</em>, không thay thế chống trùng ở consumer.</td>
    </tr>
    <tr>
      <td><strong>Q13</strong></td>
      <td>Để <code>max.in.flight.requests.per.connection=5</code> (mặc định) có làm xáo thứ tự khi thử lại không?</td>
      <td>Nếu tắt idempotence (<code>enable.idempotence=false</code>) thì CÓ: lô 1 lỗi phải gửi lại trong lúc lô 2 lọt qua trước, khiến lô 2 nằm trước lô 1. Nhưng khi <code>enable.idempotence=true</code> (mặc định Kafka 4.x), <strong>KHÔNG xáo thứ tự với tối đa 5 request đang bay trên một kết nối</strong> vì broker giữ cửa sổ theo dõi 5 số sequence gần nhất và từ chối lô đến sớm hơn bằng <code>OutOfOrderSequenceException</code> cho tới khi lô trước vào đúng chỗ (<a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>).</td>
    </tr>
    <tr>
      <td><strong>Q14</strong></td>
      <td><code>batch.size</code>, <code>linger.ms</code> và <code>compression.type</code> đánh đổi giữa thông lượng và độ trễ ra sao?</td>
      <td><code>batch.size</code> (mặc định <code>16384</code> byte = 16 KiB) giới hạn cỡ một lô mỗi partition; <code>linger.ms</code> (mặc định <strong><code>5</code> ms từ Kafka 4.0</strong>, trước đó là <code>0</code>) bảo producer nán lại vài mili-giây để gom thêm tin vào lô trước khi gửi; <code>compression.type</code> (mặc định <code>none</code>; thực tế hay bật <code>lz4</code> hoặc <code>zstd</code>) nén cả lô để giảm mạnh băng thông mạng và dung lượng đĩa. Tăng <code>linger.ms</code> và <code>batch.size</code> giúp thông lượng tăng vọt và nén tốt hơn, đổi lại độ trễ gửi nhích thêm vài mili-giây.</td>
    </tr>
    <tr>
      <td><strong>Q15</strong></td>
      <td>Hot partition (partition nóng / key lệch) là gì, nhận ra thế nào và xử lý ra sao?</td>
      <td>Xảy ra khi một key chiếm lưu lượng quá lớn so với phần còn lại (vd một gian hàng siêu lớn, tài khoản người nổi tiếng, hay chọn nhầm key quá thô như <code>cityId</code> / <code>country="VN"</code>). Dấu hiệu: lag của duy nhất một partition tăng vọt trong khi các partition anh em lag bằng 0, một broker nóng CPU/đĩa. Cách xử lý: (1) đổi sang key mịn hơn (<code>orderId</code>/<code>userId</code>); (2) <strong>key salting</strong> (thêm hậu tố chia nhánh <code>merchantId + "#" + (hash % K)</code>) — và phải nói thẳng đánh đổi là mất thứ tự toàn cục của merchant đó, chỉ giữ thứ tự theo từng nhánh; hoặc (3) tách đối tác siêu lớn sang topic riêng (<a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Bài 10.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Q16</strong></td>
      <td>Tăng số partition của một topic đang dùng key gây hậu quả gì? Có giảm số partition được không?</td>
      <td>Tăng số partition làm đổi kết quả <code>hash(key) % N</code> cho phần lớn key (Demo 1 đo được <code>63.5%</code> key đổi chỗ khi tăng từ <code>4 → 6</code>). Sự kiện cũ của <code>order-42</code> vẫn nằm ở partition cũ còn sự kiện mới đi sang partition mới, khiến hai consumer có thể đọc <strong>sai thứ tự</strong>. Nếu buộc giữ thứ tự nghiêm ngặt, phải tạo topic phiên bản mới (vd <code>orders.v2</code>), chuyển dần và xả sạch topic cũ. Kafka <strong>không cho giảm</strong> số partition của một topic đang có — muốn giảm chỉ có cách tạo topic mới rồi di chuyển.</td>
    </tr>
  </tbody>
</table>

<h3>5. Nhóm 3 (Q17–Q24) — Consumer, Offset, Rebalance &amp; Ngữ nghĩa giao nhận</h3>
<p>Đây là khu vực tách biệt rõ nhất ứng viên mới biết sơ với kỹ sư đã hiểu sâu hệ thống phân tán (Chương 3–4):</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Câu hỏi phỏng vấn</th>
      <th>Ý trả lời cốt lõi (Cơ chế + Cấu hình thật + Điểm cần chú ý)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Q17</strong></td>
      <td>Topic có 6 partition. Chuyện gì xảy ra nếu một consumer group chạy 10 consumer, hoặc chỉ chạy 4 consumer?</td>
      <td>Mỗi partition chỉ thuộc tối đa MỘT consumer trong một nhóm. Với <strong>10 consumer</strong>, 6 máy nhận mỗi máy 1 partition còn <strong>4 máy ngồi chơi hoàn toàn</strong> (chỉ dùng làm dự phòng nóng). Với <strong>4 consumer</strong>, 2 máy gánh 2 partition và 2 máy gánh 1 partition. Với consumer group thường, thêm container consumer vượt số partition là vô ích — phải tính số partition ngay từ lúc thiết kế (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>). <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Share group</a> (4.2+) thì cho nhiều consumer hơn số partition, nếu bạn chấp nhận bỏ thứ tự.</td>
    </tr>
    <tr>
      <td><strong>Q18</strong></td>
      <td>Cấu hình <code>auto.offset.reset</code> (<code>earliest</code> vs <code>latest</code>) chỉ có tác dụng khi nào?</td>
      <td><strong>Bẫy phỏng vấn kinh điển:</strong> <code>auto.offset.reset</code> (mặc định <code>latest</code>) CHỈ chạy khi consumer group <strong>chưa có committed offset hợp lệ</strong> cho partition đó (nhóm mới tinh, offset cũ hết hạn sau <code>offsets.retention.minutes=10080</code> = 7 ngày, hoặc offset đã commit bị tụt sau điểm đầu do retention xoá mất segment cũ). Nếu nhóm đã có offset hợp lệ, đổi sang <code>earliest</code> hoàn toàn <em>không làm gì cả</em> — muốn đọc lại phải dừng nhóm và chạy <code>kafka-consumer-groups.sh --reset-offsets</code>.</td>
    </tr>
    <tr>
      <td><strong>Q19</strong></td>
      <td>Vì sao <code>enable.auto.commit=true</code> (mặc định) nguy hiểm? So sánh commit TRƯỚC và SAU khi xử lý.</td>
      <td>Mặc định <code>enable.auto.commit=true</code> cứ mỗi <code>auto.commit.interval.ms=5000</code> ms tự commit offset cao nhất của lần <code>poll()</code> trước. Nếu bạn xử lý bất đồng bộ hoặc sập giữa lô sau khi auto-commit vừa chạy, các bản ghi chưa xử lý xong bị <strong>mất vĩnh viễn</strong> (at-most-once — mất <code>13</code> bản ghi ở Demo 1). Tắt auto-commit và chỉ <strong>commit thủ công SAU</strong> khi xử lý + lưu DB thành công sẽ đạt <strong>at-least-once</strong> (mất <code>0</code>, trùng <code>7</code> khi sập ở Demo 1), rồi dùng consumer idempotent để dọn trùng (<a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Q20</strong></td>
      <td>Khi nào xảy ra Rebalance (chia lại partition)? Phân biệt <code>session.timeout.ms</code> với <code>max.poll.interval.ms</code>.</td>
      <td>Rebalance diễn ra khi thành viên vào/ra nhóm, bị coi là chết, hoặc topic thêm partition. Hai đồng hồ tách biệt dùng để phát hiện consumer hỏng: (1) <code>session.timeout.ms</code> (mặc định <code>45000</code> ms) theo dõi luồng nền gửi <strong>nhịp tim</strong> (<code>heartbeat.interval.ms=3000</code> ms) — bắt lỗi tiến trình chết hoặc đứt mạng; (2) <code>max.poll.interval.ms</code> (mặc định <code>300000</code> ms = 5 phút) đo khoảng cách giữa hai lần luồng chính gọi <code>poll()</code> — bắt lỗi hàm xử lý quá chậm! Nếu một lô <code>max.poll.records=500</code> xử lý quá 5 phút (Demo 1 Bẫy 4), dù nhịp tim vẫn đập đều, broker vẫn đá consumer ra gây bão rebalance. Cách sửa: giảm <code>max.poll.records</code>, đẩy việc nặng sang hàng đợi khác hoặc đặt timeout chặt.</td>
    </tr>
    <tr>
      <td><strong>Q21</strong></td>
      <td>So sánh Eager rebalance, Cooperative Sticky, Static Membership và giao thức KIP-848 (Kafka 4.0).</td>
      <td><strong>Eager</strong> (kiểu cũ <code>RangeAssignor</code>/<code>RoundRobinAssignor</code>): thu hồi TOÀN BỘ partition của mọi consumer ("dừng cả thế giới") rồi mới chia lại. <strong>Cooperative Sticky</strong> (<code>CooperativeStickyAssignor</code>, KIP-429): chỉ thu hồi đúng vài partition cần chuyển, các máy khác vẫn đọc bình thường. <strong>Static Membership</strong> (<code>group.instance.id</code>, KIP-345): tránh rebalance thừa khi deploy/khởi động lại nhanh trong hạn <code>session.timeout.ms</code>. <strong>Giao thức consumer mới KIP-848</strong> (<code>group.protocol=consumer</code>, lên GA ở Kafka 4.0): chuyển việc điều phối chia partition sang phía broker coordinator để chia tăng dần từng thành viên, bỏ rào chắn đồng bộ toàn nhóm (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>).</td>
    </tr>
    <tr>
      <td><strong>Q22</strong></td>
      <td>Phân biệt At-most-once (tối đa một lần), At-least-once (ít nhất một lần) và Exactly-once (đúng một lần).</td>
      <td><strong>At-most-once:</strong> không trùng nhưng có thể mất tin (vd <code>acks=0</code> hoặc commit trước xử lý) — chỉ hợp dữ liệu cảm biến chấp nhận rơi. <strong>At-least-once:</strong> không mất tin đã xác nhận nhưng có thể giao trùng khi thử lại/sập máy (<code>acks=all</code> + commit tay sau xử lý) — là <strong>nền thực tế phổ biến nhất</strong> cho nghiệp vụ. <strong>Exactly-once (EOS):</strong> tác dụng mỗi sự kiện xảy ra đúng một lần — đạt được bằng <em>at-least-once + consumer idempotent</em> (khi ghi DB/API ngoài) hoặc <em>Kafka Transactions</em> (khi đọc-xử lý-ghi hoàn toàn trong Kafka; <a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Bài 4.1</a>).</td>
    </tr>
    <tr>
      <td><strong>Q23</strong></td>
      <td>Làm sao viết một Idempotent Consumer (consumer chống trùng) với PostgreSQL?</td>
      <td>Đặt bảng chống trùng (vd <code>processed_events(event_id TEXT PRIMARY KEY, processed_at TIMESTAMPTZ)</code> — khoá là <code>eventId</code> nghiệp vụ hoặc <code>topic:partition:offset</code>) trong <strong>cùng một transaction PostgreSQL</strong> với thao tác nghiệp vụ. Chạy <code>INSERT INTO processed_events ... ON CONFLICT DO NOTHING RETURNING event_id</code>; nếu không trả dòng nào nghĩa là sự kiện đã xử lý rồi thì bỏ qua tác dụng phụ và commit offset. Đừng kiểm trùng bằng Redis rời bên ngoài rồi mới ghi PostgreSQL vì sập giữa hai bước sẽ phá vỡ tính nguyên tử (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Q24</strong></td>
      <td>Kafka Transactions hoạt động thế nào, và giới hạn cứng của nó là gì?</td>
      <td>Producer giao dịch đặt <code>transactional.id</code> cố định (dùng lại ID khi khởi động lại sẽ tăng epoch và chặn tiến trình cũ), ghi dữ liệu ra topic đích VÀ gửi offset đã đọc vào <code>__consumer_offsets</code> trong cùng một giao dịch nguyên tử (<code>read-process-write</code>). Với producer từ 4.0 và <code>transaction.version=2</code>, epoch còn tăng sau mỗi giao dịch. Consumer hạ lưu bắt buộc đặt <code>isolation.level=read_committed</code> (mặc định là <code>read_uncommitted</code>!) để chỉ đọc tới <strong>Last Stable Offset (LSO — offset ổn định cuối)</strong> và bỏ qua dấu huỷ (aborted). <strong>Giới hạn cứng:</strong> Kafka Transactions CHỈ bao phủ chặng Kafka → Kafka (như Kafka Streams với <code>processing.guarantee=exactly_once_v2</code>) — nó KHÔNG thể hoàn tác một email đã gửi, cuộc gọi HTTP hay dòng PostgreSQL bên ngoài (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>).</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nói Kafka 4.x vẫn cần ZooKeeper, vẫn nghĩ <code>acks=1</code> là mặc định, hoặc tưởng Kafka Transactions đảm bảo EOS tới tận PostgreSQL/Email.</strong> Ba câu trượt điểm ngay lập tức trong mắt người phỏng vấn senior: (1) Apache Kafka 4.0 đã bỏ hẳn ZooKeeper; (2) từ Kafka 3.0, mặc định producer đã là <code>acks=all</code> và <code>enable.idempotence=true</code> (và từ 4.0, <code>linger.ms=5</code>); (3) Kafka Transactions KHÔNG ôm được CSDL hay cổng thanh toán ngoài — với tác dụng phụ bên ngoài, luôn phải ghép at-least-once + khoá chống trùng / Transactional Outbox.</p></div>

<h3>6. Nhóm 4 (Q25–Q32) — Tin độc, Schema, Client, CDC &amp; Streams</h3>
<p>Tám câu này kiểm khả năng viết ứng dụng thật bằng Node.js &amp; Spring Boot, quản lý schema, đồng bộ DB bằng CDC và xử lý luồng (Chương 4–8):</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Câu hỏi phỏng vấn</th>
      <th>Ý trả lời cốt lõi (Cơ chế + Cấu hình thật + Điểm cần chú ý)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Q25</strong></td>
      <td>Poison pill (tin độc) là gì, và xử lý thử lại thế nào để không kẹt cả partition?</td>
      <td><strong>Poison pill</strong> là bản ghi hỏng định dạng hoặc sai nghiệp vụ (JSON vỡ, thiếu trường bắt buộc, lỗi deserialize) làm consumer văng lỗi mỗi lần đụng tới. Nếu thử lại vô hạn tại chỗ, cả partition bị tắc cứng (head-of-line blocking) và lag phình không dừng. Cách làm chuẩn: tách <strong>lỗi tạm thời</strong> (DB/HTTP 503 → thử lại có giới hạn hoặc đẩy sang <strong>retry topic không chặn</strong> như <code>orders.retry.5s</code>, <code>orders.retry.1m</code>) khỏi <strong>lỗi vĩnh viễn</strong> (payload sai → đẩy thẳng sang <strong>Dead-Letter Topic — DLT</strong> kèm header ghi nguyên nhân lỗi, commit offset đi tiếp, bắn cảnh báo và phát lại sau khi sửa; <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>). Lưu ý đánh đổi: retry topic không chặn làm nới lỏng thứ tự tuyệt đối cho đúng key đang lỗi.</td>
    </tr>
    <tr>
      <td><strong>Q26</strong></td>
      <td>Vì sao nên dùng Schema Registry (Avro/Protobuf/JSON Schema) thay vì JSON tự do? Giải thích các chế độ tương thích.</td>
      <td>JSON tự do cho phép đội producer đổi tên hoặc kiểu trường rồi âm thầm làm sập consumer ở production. <strong>Schema Registry</strong> lưu phiên bản cấu trúc dữ liệu và chặn ngay bản schema phá vỡ tương thích. Serializer của Confluent mặc định gắn ID vào tiền tố payload, từ bản 8.1.1 có thể đặt GUID trong header. Các chế độ tương thích gồm <strong>BACKWARD</strong> (mặc định — consumer mới đọc được dữ liệu cũ; thêm trường tuỳ chọn có giá trị mặc định hoặc xoá trường tuỳ chọn là an toàn; nâng consumer trước), <strong>FORWARD</strong> (consumer cũ đọc được dữ liệu mới; nâng producer trước), <strong>FULL</strong> (cả hai chiều), cùng bản <code>*_TRANSITIVE</code> kiểm xuyên nhiều phiên bản (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Q27</strong></td>
      <td>Trong Spring for Apache Kafka, <code>DefaultErrorHandler</code>, <code>DeadLetterPublishingRecoverer</code> và <code>@RetryableTopic</code> khác gì nhau?</td>
      <td><code>DefaultErrorHandler</code> (thay cho <code>SeekToCurrentErrorHandler</code> cũ) thử lại <strong>chặn tại chỗ trong partition</strong> theo lịch <code>BackOff</code> (vd thử 3 lần) rồi bàn giao bản ghi quá lượt hoặc lỗi không thể thử lại cho <code>DeadLetterPublishingRecoverer</code> — mặc định đẩy sang <code>&lt;topic&gt;-dlt</code> khi không truyền destination resolver tuỳ chỉnh (giữ nguyên thứ tự trong các đợt thử ngắn). Còn <code>@RetryableTopic</code> tự dựng chuỗi <strong>retry topic trễ không chặn + DLT</strong> (hậu tố mặc định là <code>-dlt</code>) để một bản ghi lỗi không cản đường các bản ghi sạch phía sau trong cùng partition (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Q28</strong></td>
      <td>Khi dùng Kafka với Node.js (KafkaJS và lựa chọn thay thế), cần nhớ những nguyên tắc production nào?</td>
      <td>Bốn điểm bắt buộc (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>): (1) tắt auto-commit (<code>autoCommit: false</code>) và gọi <code>commitOffsets</code> bằng tay với <code>offset + 1</code> (offset kế tiếp!) chỉ sau khi DB đã commit; (2) bắt tín hiệu <code>SIGTERM</code>/<code>SIGINT</code> để gọi <code>disconnect()</code> tắt êm, giúp nhóm rebalance ngay thay vì ngồi chờ hết 45 giây <code>session.timeout.ms</code>; (3) không chặn event loop đơn luồng của Node và không vượt <code>max.poll.interval.ms</code>; (4) với dịch vụ mới hãy dùng <code>@confluentinc/kafka-javascript</code> của Confluent (bọc <code>librdkafka</code>, có API tương thích KafkaJS).</td>
    </tr>
    <tr>
      <td><strong>Q29</strong></td>
      <td>Viết test tích hợp (integration test) cho ứng dụng Kafka thế nào để không bị chập chờn?</td>
      <td>Đừng mock Kafka client cho luồng quan trọng (mock bỏ sót lỗi serializer, chia partition, commit offset và định tuyến DLT). Hãy dùng <strong>Testcontainers</strong> (<code>org.testcontainers.kafka.KafkaContainer</code> chạy ảnh <code>apache/kafka</code> chế độ KRaft cho Java, <code>@testcontainers/kafka</code> với <code>confluentinc/cp-kafka:8.4.2</code> cho Node.js, hoặc <code>@EmbeddedKafka</code> trong <code>spring-kafka-test</code> cho bài test JVM nhẹ). Vì Kafka giao tin bất đồng bộ, tuyệt đối tránh <code>Thread.sleep()</code> cứng — hãy dùng hàm chờ có hạn (như Awaitility trong Java hoặc vòng lặp kiểm tra trong Node; <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>).</td>
    </tr>
    <tr>
      <td><strong>Q30</strong></td>
      <td>Bài toán dual-write (ghi đôi: ghi DB rồi gọi <code>producer.send()</code>) hỏng thế nào? Transactional Outbox + CDC giải quyết ra sao?</td>
      <td>Nếu ghi PostgreSQL xong rồi mới gọi <code>kafkaProducer.send()</code>, ứng dụng sập hoặc mạng đứt ở giữa sẽ làm DB đã cập nhật mà không hề có sự kiện (hoặc ngược lại gửi sự kiện rồi mà DB rollback!). Mẫu <strong>Transactional Outbox</strong> (hộp thư đi trong giao dịch) ghi cả dữ liệu nghiệp vụ LẪN một dòng vào bảng <code>outbox_events</code> trong <strong>cùng một transaction ACID của PostgreSQL</strong>. Sau đó bộ chuyển tiếp (tốt nhất là <strong>Debezium CDC</strong> kèm bộ chuyển đổi <code>Outbox Event Router</code>, đỡ phải quét DB liên tục) đọc nhật ký WAL đã commit rồi đẩy ra Kafka an toàn (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a>).</td>
    </tr>
    <tr>
      <td><strong>Q31</strong></td>
      <td>Debezium bắt thay đổi từ PostgreSQL bằng cách nào, và rủi ro vận hành lớn nhất là gì?</td>
      <td>Debezium đọc WAL của PostgreSQL qua <strong>Logical Decoding</strong> (<code>wal_level=logical</code>, đặt rõ <code>plugin.name=pgoutput</code> để dùng plugin có sẵn từ PostgreSQL 10; <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2</a>) gắn với một <strong>Replication Slot</strong> (khe nhân bản) để truyền mọi lệnh <code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code> đã commit mà hầu như không đè tải truy vấn chính. <strong>Rủi ro vận hành lớn nhất:</strong> nếu Kafka Connect / Debezium chết hàng giờ hoặc nhiều ngày, PostgreSQL <em>giữ chặt mọi tệp WAL</em> mà slot đó chưa đọc tới, có thể làm <strong>đầy 100% đĩa CSDL chính và đánh sập PostgreSQL</strong>! Cách phòng: theo dõi dung lượng WAL bị slot giữ, đặt giới hạn <code>max_slot_wal_keep_size</code> và bật heartbeat trên DB ít ghi (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Q32</strong></td>
      <td>Phân biệt <code>KStream</code> vs <code>KTable</code>, các loại cửa sổ thời gian, và vì sao Kafka tự nó chưa phải Event Store hoàn chỉnh?</td>
      <td><strong><code>KStream</code></strong> là dòng vô hạn các sự kiện bất biến (mỗi bản ghi như một lệnh <code>INSERT</code>, vd từng giao dịch). <strong><code>KTable</code></strong> là bảng nhật ký thay đổi biểu diễn <em>trạng thái mới nhất theo từng key</em> (mỗi bản ghi như <code>UPSERT</code>, tombstone = <code>DELETE</code>, lưu cục bộ trên RocksDB kèm changelog topic; <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a>). Ba loại cửa sổ: <strong>Tumbling</strong> (cố định, không chồng), <strong>Hopping</strong> (cố định, trượt chồng nhau), <strong>Session</strong> (gom theo khoảng lặng). Vì sao Kafka chưa phải Event Store hoàn chỉnh: nó thiếu <strong>khoá lạc quan theo thực thể</strong> (optimistic locking kiểu "chỉ ghi nếu version thực thể == 5") và không hỗ trợ tra cứu ngẫu nhiên rẻ theo mã thực thể (<a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Bài 8.4</a>).</td>
    </tr>
  </tbody>
</table>

<h3>7. Nhóm 5 (Q33–Q40) — Vận hành, Bảo mật, Xử lý sự cố &amp; Kể chuyện dự án</h3>
<p>Tám câu cuối phân biệt người mới xem video hướng dẫn với kỹ sư trực hệ thống triệu người dùng (Chương 9–10):</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Câu hỏi phỏng vấn</th>
      <th>Ý trả lời cốt lõi (Cơ chế + Cấu hình thật + Điểm cần chú ý)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Q33</strong></td>
      <td>Consumer Lag (độ trễ tồn đọng) tính thế nào, và 5 bước xử lý khi lag tăng vọt lúc 2 giờ sáng?</td>
      <td><code>Lag = LOG-END-OFFSET - CURRENT-OFFSET</code> trên từng partition. Quy trình 5 bước (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>): (1) Kiểm tra lag dồn ở <strong>1 partition</strong> (key nóng hoặc tin độc) hay <strong>mọi partition</strong> (tải tăng đột biến hoặc DB/API hạ lưu chậm); (2) Xem committed offset có còn nhích không (đang kẹt hay rebalance?); (3) Soi log/metric tìm bão rebalance (<code>max.poll.interval.ms</code>), khựng GC (thu gom rác bộ nhớ) hay poison pill; (4) Gỡ nút cổ chai trước (tối ưu truy vấn DB chậm, đẩy tin độc sang DLT, hoặc tăng consumer tối đa bằng số partition); (5) Xác nhận đồ thị lag cắm đầu đi xuống trước khi đóng sự cố.</td>
    </tr>
    <tr>
      <td><strong>Q34</strong></td>
      <td>Ngoài Consumer Lag, 4 nhóm chỉ số (metric) nào trên broker bắt buộc phải đặt cảnh báo ở production?</td>
      <td>(1) <strong><code>UnderReplicatedPartitions &gt; 0</code></strong> (partition thiếu bản sao kịp — một broker đang chết, chậm hoặc nghẽn mạng); (2) <strong><code>OfflinePartitionsCount &gt; 0</code></strong> (khẩn cấp mức P1 — partition mất leader, ngừng đọc/ghi); (3) <strong>Dung lượng đĩa &amp; nghẽn I/O</strong> (đĩa broker chạm 100% là Kafka sập — đặt cảnh báo ở 70%/85% và kiểm retention); (4) <strong>Tốc độ thu hẹp ISR (ISR shrink) &amp; độ trễ produce/fetch p99 / % rảnh của request handler</strong> (tín hiệu báo trước chuỗi timeout dây chuyền).</td>
    </tr>
    <tr>
      <td><strong>Q35</strong></td>
      <td>Vì sao một consumer qua bài kiểm tra sống (health check) bình thường mà thật ra đã treo cứng? (Sự cố thật)</td>
      <td>Nếu liveness probe của Kubernetes chỉ gọi HTTP <code>/healthz</code> hoặc kiểm xem còn giữ kết nối TCP tới broker hay không, một consumer bị kẹt luồng xử lý hay treo ở lệnh gọi mạng không timeout vẫn báo "khoẻ" trong khi lag phình vô tận. Như Cloudflare công bố ngày <strong>24/01/2023</strong> (<em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>), cách sửa đúng là <strong>kiểm tra tiến triển offset đã commit</strong>: nếu lag khác 0 mà committed offset đứng im quá ngưỡng, đánh dấu pod không khoẻ để Kubernetes tự khởi động lại.</td>
    </tr>
    <tr>
      <td><strong>Q36</strong></td>
      <td>Bảo mật một cụm Kafka production gồm những lớp nào?</td>
      <td>Ba lớp bắt buộc (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>): (1) <strong>Mã hoá đường truyền (TLS)</strong> giữa client ↔ broker và giữa các broker nhân bản với nhau để chống nghe lén dữ liệu cá nhân; (2) <strong>Xác thực danh tính (SASL/SCRAM, OAUTHBEARER hoặc mTLS)</strong> — không bao giờ mở cổng không xác thực trên mạng có thể chạm tới; (3) <strong>Phân quyền tối thiểu (ACL — Access Control List)</strong> — vd <code>order-service</code> chỉ được <code>WRITE</code> vào <code>orders.*</code>, còn <code>billing-service</code> chỉ được <code>READ</code> trên <code>orders.*</code> và tiền tố consumer group của riêng nó. Đồng thời đặt <code>auto.create.topics.enable=false</code> ở production.</td>
    </tr>
    <tr>
      <td><strong>Q37</strong></td>
      <td>Thêm broker mới có tự chia lại dữ liệu không? Mở rộng và nâng cấp an toàn thế nào?</td>
      <td><strong>Không!</strong> Partition cũ vẫn nằm nguyên trên broker cũ cho tới khi bạn chạy <strong>chia lại partition (partition reassignment)</strong> bằng <code>kafka-reassign-partitions.sh</code> kèm <strong>giới hạn băng thông nhân bản (throttle)</strong> để việc chép hàng chục GB không bóp nghẹt lưu lượng thật (chạy xong nhớ gỡ throttle). Khi nâng cấp phiên bản, làm <strong>nâng cấp cuốn chiếu (rolling upgrade)</strong> từng broker một: chỉ dừng broker kế tiếp khi <code>UnderReplicatedPartitions == 0</code> và đã chuyển leader gọn gàng (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Q38</strong></td>
      <td>Chọn giữa tự vận hành Kafka (self-hosted), Kafka dịch vụ (Confluent Cloud / Amazon MSK) và Redpanda theo tiêu chí nào?</td>
      <td>So theo <strong>tổng chi phí sở hữu (TCO — Total Cost of Ownership)</strong> chứ không chỉ tiền thuê máy ảo (<a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Bài 9.4</a>). <strong>Managed (Confluent Cloud / Amazon MSK)</strong> thắng cho đội backend vừa và nhỏ không có kỹ sư SRE chuyên trực Kafka — trả phí dịch vụ để đổi lại không bị dựng dậy lúc 2 giờ sáng vì đầy đĩa hay nâng cấp cụm. <strong>Tự vận hành</strong> chỉ hợp khi có đội hạ tầng cứng hoặc yêu cầu dữ liệu nội bộ (on-prem) khắt khe. <strong>Redpanda</strong> tương thích API Kafka nhưng viết bằng C++, không cần JVM (Kafka 4 cũng đã bỏ ZooKeeper nên đó không còn là điểm khác), giảm độ trễ đuôi và RAM nhưng đổi lại bỏ một phần hệ sinh thái JVM gốc.</td>
    </tr>
    <tr>
      <td><strong>Q39</strong></td>
      <td>Khi nào bạn chủ động KHÔNG dùng Kafka?</td>
      <td>KHÔNG dùng Kafka cho: (1) API đồng bộ hỏi-đáp ngay (đăng nhập, kiểm số dư — dùng REST/gRPC + DB); (2) đồ án sinh viên, sản phẩm mới (MVP) hoặc web chạy một máy chủ nhỏ, nơi PostgreSQL + Redis/BullMQ dư sức gánh gọn; (3) việc hẹn giờ trễ tuỳ ý hay huỷ từng việc theo ID ("nhắc lịch sau 37 tiếng" — dùng BullMQ hoặc bộ lập lịch DB); hay (4) tác vụ nặng chạy nhiều phút trực tiếp trong vòng lặp consumer — <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">share group</a> (4.2+) không còn chặn cả partition nhưng khoá mỗi bản ghi mặc định chỉ 30 giây (<a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Bài 0.9</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-10-3-system-design">Bài 10.3</a>). Dám nói "không cần Kafka" khi không hợp là điểm cộng lớn.</td>
    </tr>
    <tr>
      <td><strong>Q40</strong></td>
      <td>Hãy kể về một dự án bạn từng làm với Kafka hoặc kiến trúc hướng sự kiện.</td>
      <td>Hãy <strong>trung thực 100% về phạm vi</strong> và dùng cấu trúc <strong>STAR</strong> (<a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Luyện phỏng vấn IT 2.2</a>). Đừng bao giờ chém gió "em vận hành cụm 10 broker production". Thay vào đó, hãy ghép ba mảnh thật: (a) vấn đề đồng thời/trùng lặp bạn từng gặp thật trên hệ thống của mình, (b) <strong>dự án tự code lõi giống Kafka (Kafka-like) từ trang <code>/projects</code></strong> chứng minh bạn hiểu tận gốc segment, index thưa, offset commit và phát lại, và (c) <strong>Dự án cuối khoá Chương 11</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Bài 11.1</a>) nhiều dịch vụ có Outbox, consumer idempotent và kịch bản tự tắt broker kiểm chứng. Mục 9 dưới đây hướng dẫn chi tiết cách kể!</td>
    </tr>
  </tbody>
</table>

<p><strong>Demo 2 — Bộ luyện 40 câu &amp; chấm điểm câu trả lời theo rubric 10 điểm:</strong> Chạy <code>chay/kafka-10-4-phong-van/02-mo-phong-bo-luyen-40-cau-va-cham-diem.mjs</code> để lọc bộ 40 câu theo cấp độ (<code>intern</code> / <code>mid</code> / <code>senior</code>) hoặc theo nhóm (<code>1..5</code>) và thấy tận mắt vì sao câu trả lời học thuộc sách chỉ đạt 3/10 trong khi câu theo khung 4 bước đạt 10/10:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-4-phong-van/02-mo-phong-bo-luyen-40-cau-va-cham-diem.mjs (trích phần cốt lõi)</span>
<span class="tok-comment">// Chạy: node chay/kafka-10-4-phong-van/02-mo-phong-bo-luyen-40-cau-va-cham-diem.mjs</span>
<span class="tok-comment">// Lọc: LEVEL=senior node chay/kafka-10-4-phong-van/02-mo-phong-bo-luyen-40-cau-va-cham-diem.mjs</span>
function gradeAnswer(answerText) {
  const lower = answerText.toLowerCase();
  const c1Mechanism = /(poll|offset|batch|commit|5000|interval)/.test(lower) ? 3 : 1;
  const c2Failure = /(crash|sập|mất|trùng|lost|duplicate)/.test(lower) ? 3 : 0;
  const c3Config = /(enable&#92;.auto&#92;.commit|auto&#92;.commit&#92;.interval|commitsync|idempotent|unique)/.test(lower) ? 2 : 0;
  const c4Tradeoff = /(đánh đổi|trade-off|at-least-once|at-most-once|chậm hơn|throughput)/.test(lower) ? 2 : 0;
  return { c1Mechanism, c2Failure, c3Config, c4Tradeoff, total: c1Mechanism + c2Failure + c3Config + c4Tradeoff };
}</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — chương trình tất định):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Bộ luyện 40 câu phỏng vấn Kafka &amp; Rubric chấm câu trả lời ===
Bộ lọc hiện tại: LEVEL=all, GROUP=all -&gt; 40/40 câu
Phân bổ theo cấp độ: Intern/Fresher=14 | Junior/Mid=17 | Senior=9
Phân bổ theo 5 nhóm: N1(Lõi)=8 | N2(Producer)=8 | N3(Consumer/EOS)=8 | N4(Hệ sinh thái)=8 | N5(Vận hành)=8

Danh sách mục tiêu ôn nhanh (mẫu 5 câu đầu theo bộ lọc):
  Q01 [INTERN] Kafka vs RabbitMQ/BullMQ/Redis Streams | Từ khoá cần chạm: append-only log, replay, consumer group, retention
  Q02 [INTERN] Topic, Partition, Offset, Consumer Group | Từ khoá cần chạm: partition, offset, parallelism, group
  Q03 [INTERN] Thu tu chi trong 1 partition | Từ khoá cần chạm: key, single partition, trade-off, parallel
  Q04 [MID] Vi sao ghi dia nhanh: sequential I/O, page cache, zero-copy | Từ khoá cần chạm: sequential, page cache, sendfile, zero-copy
  Q05 [MID] Leader, Follower, ISR, High Watermark | Từ khoá cần chạm: leader, ISR, high watermark, uncommitted

So sánh chấm điểm cùng câu Q19 (Rubric 10đ = Cơ chế 3đ + Chế độ hỏng 3đ + Cấu hình 2đ + Đánh đổi 2đ):
  - Câu trả lời học thuộc sách giáo khoa : 3/10 (Cơ chế=3/3, Hỏng=0/3, Cấu hình=0/2, Đánh đổi=0/2)
  - Câu trả lời theo khung 4 bước        : 10/10 (Cơ chế=3/3, Hỏng=3/3, Cấu hình=2/2, Đánh đổi=2/2)</div>

<h3>8. Bảng lệnh CLI &amp; đoạn mã hay gặp trong vòng review/code trực tiếp (Kafka 4.x, Node.js, Spring Boot)</h3>
<p>Nhiều công ty không chỉ hỏi miệng — họ mở màn hình đưa bạn một đoạn mã consumer 20 dòng rồi hỏi <em>"Tìm giúp anh 3 lỗi chết người trên production"</em> hoặc hỏi <em>"Lag tăng vọt thì em gõ lệnh gì đầu tiên?"</em> Hãy nhớ mạch 4 bước chẩn đoán và thuộc ba mẫu mã chuẩn bên dưới:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Sức khoẻ</span><span class="lz-t">Kiểm URP &amp; Offline</span><span class="lz-d">Chạy <code>kafka-topics.sh --describe --under-replicated-partitions</code> để chắc chắn broker và leader khoẻ trước khi đổ lỗi cho mã ứng dụng.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Hình dáng lag</span><span class="lz-t">Soi Consumer Group</span><span class="lz-d">Chạy <code>kafka-consumer-groups.sh --describe</code> — đọc các cột <code>CURRENT-OFFSET</code>, <code>LOG-END-OFFSET</code>, <code>LAG</code> và <code>CONSUMER-ID</code> theo từng partition.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Khoanh vùng</span><span class="lz-t">1 partition hay tất cả</span><span class="lz-d">Chỉ 1 partition đứng im = tin độc (poison pill) hoặc key nóng. Mọi partition cùng tăng = DB/API hạ lưu chậm hoặc bão rebalance.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Gỡ nghẽn</span><span class="lz-t">Cô lập, scale hoặc tua</span><span class="lz-d">Đẩy tin độc sang DLT, sửa truy vấn DB chậm, tăng consumer tối đa bằng số partition, hoặc chạy thử <code>--reset-offsets --dry-run</code> nếu cần phát lại.</span></div>
</div>

<p><strong>1) Ba lệnh CLI Kafka 4.x thật để chẩn đoán sự cố</strong> <em>(đoạn này không chạy trong bài — cần broker Kafka 4.4.0 dựng ở máy bạn theo <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>; chạy trên máy bạn để xem trực tiếp các cột <code>CURRENT-OFFSET</code>, <code>LOG-END-OFFSET</code> và <code>LAG</code>)</em>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Kiểm xem có partition nào đang thiếu bản sao trong ISR hay không (sức khoẻ broker)</span>
kafka-topics.sh --bootstrap-server localhost:9092 &#92;
  --describe --under-replicated-partitions

<span class="tok-comment"># 2. Xem CURRENT-OFFSET, LOG-END-OFFSET, LAG và CONSUMER-ID của từng partition</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 &#92;
  --describe --group cg-order-billing

<span class="tok-comment"># 3. Luôn chạy --dry-run trước khi đặt lại offset trên một consumer group ĐÃ DỪNG</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 &#92;
  --group cg-order-billing --topic orders.created.v1 &#92;
  --reset-offsets --to-earliest --dry-run</code></pre>

<p><strong>2) Mẫu consumer Node.js (TypeScript / KafkaJS) "sạch bẫy" cho vòng live-coding / review</strong> — để ý 5 chi tiết người phỏng vấn soi kỹ nhất: <code>autoCommit: false</code>, ghi PostgreSQL idempotent trong cùng 1 transaction, commit <code>String(Number(message.offset) + 1)</code> (offset <em>kế tiếp</em>!), chủ động gửi lỗi vĩnh viễn (vd <code>SyntaxError</code> khi <code>JSON.parse</code>) sang DLT rồi commit vì KafkaJS không có cơ chế DLT tích hợp, và tắt êm khi nhận <code>SIGTERM</code> <em>(đoạn này không chạy trong bài — cần broker Kafka ở máy bạn dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>; dùng <code>@confluentinc/kafka-javascript</code> cho dự án mới; cơ chế sập/commit tương đương đã chạy kiểm chứng ở Demo 1)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Mẫu consumer Node.js an toàn để viết hoặc giải thích trong vòng review mã phỏng vấn</span>
import { Kafka } from 'kafkajs';
import type { Pool } from 'pg';

export async function startBillingConsumer(pgPool: Pool) {
  const kafka = new Kafka({ clientId: 'billing-svc', brokers: ['localhost:9092'] });
  const consumer = kafka.consumer({ groupId: 'cg-order-billing', sessionTimeout: 45000 });
  const dltProducer = kafka.producer();
  await Promise.all([consumer.connect(), dltProducer.connect()]);
  await consumer.subscribe({ topic: 'orders.created.v1', fromBeginning: false });

  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ topic, partition, message }) =&gt; {
      const eventId = message.headers?.eventId?.toString() ?? topic + ':' + partition + ':' + message.offset;
      const nextOffset = String(Number(message.offset) + 1);
      const client = await pgPool.connect();
      try {
        await client.query('BEGIN');
        const dup = await client.query(
          'INSERT INTO processed_events(event_id) VALUES ($1) ON CONFLICT DO NOTHING RETURNING event_id',
          [eventId]
        );
        if (dup.rowCount === 1) {
          const payload = JSON.parse(message.value?.toString() ?? '{}');
          await client.query('INSERT INTO invoices(order_id, amount) VALUES ($1, $2)', [payload.orderId, payload.amount]);
        }
        await client.query('COMMIT');
        <span class="tok-comment">// Chỉ commit offset KẾ TIẾP (+1) sau khi DB đã COMMIT thành công</span>
        await consumer.commitOffsets([{ topic, partition, offset: nextOffset }]);
      } catch (err) {
        await client.query('ROLLBACK');
        <span class="tok-comment">// KafkaJS KHÔNG có cơ chế DLT tích hợp: bắt lỗi vĩnh viễn (vd SyntaxError khi JSON.parse),</span>
        <span class="tok-comment">// chủ động gọi producer.send sang DLT rồi commit offset + 1 để không làm kẹt partition</span>
        if (err instanceof SyntaxError) {
          await dltProducer.send({
            topic: topic + '-dlt',
            messages: [{ key: message.key, value: message.value, headers: { error: err.message } }],
          });
          await consumer.commitOffsets([{ topic, partition, offset: nextOffset }]);
          return;
        }
        <span class="tok-comment">// Chỉ throw err với lỗi tạm thời (vd DB timeout) để runner của KafkaJS thử lại (hết lượt sẽ dừng consumer)</span>
        throw err;
      } finally {
        client.release();
      }
    },
  });

  const shutdown = async () =&gt; { await Promise.all([consumer.disconnect(), dltProducer.disconnect()]); };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}</code></pre>

<p><strong>3) Mẫu Java / Spring Boot (<code>spring-kafka</code>) hay gặp khi phỏng vấn</strong> — kết hợp ack thủ công (bắt buộc cấu hình <code>spring.kafka.consumer.enable-auto-commit=false</code> và <code>spring.kafka.listener.ack-mode=manual_immediate</code>, hoặc gọi <code>factory.getContainerProperties().setAckMode(ContainerProperties.AckMode.MANUAL_IMMEDIATE)</code>; nếu không, mặc định <code>AckMode.BATCH</code> của Spring Kafka sẽ ném <code>IllegalStateException</code> khi khai báo tham số <code>Acknowledgment</code>) với <code>DefaultErrorHandler</code> và <code>DeadLetterPublishingRecoverer</code> để tin độc không bao giờ khoá cứng partition <em>(đoạn này không chạy trong bài — cần Spring Boot và broker Kafka theo <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>; hành vi tương đương đã chạy ở Demo 1)</em>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># application.yml — bắt buộc để Spring Kafka cấp tham số Acknowledgment cho @KafkaListener</span>
<span class="tok-comment"># (mặc định AckMode.BATCH sẽ ném IllegalStateException nếu khai báo Acknowledgment)</span>
spring:
  kafka:
    consumer:
      enable-auto-commit: false
    listener:
      ack-mode: manual_immediate</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Bộ xử lý lỗi an toàn production + xác nhận offset thủ công trong Spring Kafka</span>
<span class="tok-comment">// Nếu cấu hình ConcurrentKafkaListenerContainerFactory bằng Java thay vì application.yml:</span>
<span class="tok-comment">//   factory.getContainerProperties().setAckMode(ContainerProperties.AckMode.MANUAL_IMMEDIATE);</span>
@Bean
public DefaultErrorHandler kafkaErrorHandler(KafkaTemplate&lt;Object, Object&gt; template) {
    DeadLetterPublishingRecoverer recoverer = new DeadLetterPublishingRecoverer(template);
    <span class="tok-comment">// Thử lại lỗi tạm thời 3 lần cách nhau 2 giây, hết lượt thì đẩy sang &lt;topic&gt;-dlt</span>
    <span class="tok-comment">// (Cả DeadLetterPublishingRecoverer và @RetryableTopic đều mặc định dùng hậu tố -dlt)</span>
    DefaultErrorHandler handler = new DefaultErrorHandler(recoverer, new FixedBackOff(2000L, 3L));
    handler.addNotRetryableExceptions(IllegalArgumentException.class, DeserializationException.class);
    return handler;
}

@KafkaListener(topics = "orders.created.v1", groupId = "cg-order-billing", concurrency = "3")
public void onOrderCreated(ConsumerRecord&lt;String, String&gt; record, Acknowledgment ack) {
    billingService.applyIdempotently(record.topic(), record.partition(), record.offset(), record.value());
    ack.acknowledge(); <span class="tok-comment">// Commit offset ngay (MANUAL_IMMEDIATE) sau khi transaction DB thành công</span>
}</code></pre>

<h3>9. Dự án tự dựng hệ thống giống Kafka trên trang <code>/projects</code> — vũ khí tạo khác biệt khi phỏng vấn</h3>
<p>Hãy đặt mình vào vị trí người tuyển thực tập hay junior backend ở một công ty outsourcing. Hai mươi ứng viên nộp CV giống hệt nhau: <em>"Web CRUD React + Node.js/Spring Boot, biết cơ bản Kafka."</em> Rồi ứng viên thứ 21 mở kho GitHub và nói: <em>"Em không chỉ gọi hàm <code>producer.send()</code> — em đã tự code một lõi nhật ký giống Kafka (Kafka-like) từ số 0 theo dự án trên trang <code>/projects</code>, có tệp segment ghi nối đuôi, tệp index thưa (sparse index), checksum kiểm toàn vẹn, nhiều consumer group giữ offset riêng và bài test sập giữa chừng — rồi ghép với Dự án cuối khoá hệ đặt hàng nhiều dịch vụ chạy trên Kafka 4.4.0 thật (<a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Bài 11.1</a>)."</em> Nửa sau của câu chỉ được nói khi bạn đã làm xong Chương 11 và chạy được ngay trước mặt người phỏng vấn; chưa làm thì dừng ở phần mình đã tự viết.</p>
<p>Chỉ một dự án như thế đã chứng minh cùng lúc Q2, Q4, Q19 và Q40 — vì không ai có thể giả vờ hiểu tệp segment tuần tự, nhảy byte bằng sparse index và độ trễ lag độc lập giữa hai consumer group nếu họ chính tay viết ra lõi lưu trữ đó! Hãy mở mục <strong>dự án Kafka-like</strong> trên trang <code>/projects</code> của web và dựng đủ 5 tầng dưới đây để ghim lên đầu trang GitHub của bạn:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Tệp Segment &amp; Index</span><span class="lz-v">Tệp <code>.log</code> chỉ ghi nối đuôi kèm mã kiểm toàn vẹn (checksum) + tệp <code>.index</code> thưa ánh xạ <code>offset → vị trí byte</code> để tua lại nhảy thẳng tới đúng chỗ trên đĩa mà không quét từ byte 0.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Bộ chia Partition</span><span class="lz-v">Hàm băm tất định theo key (<code>hash(key) % P</code>) định tuyến bản ghi vào đúng thư mục partition, đảm bảo thứ tự nghiêm ngặt cho từng thực thể.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Nhóm &amp; Offset</span><span class="lz-v">Kho lưu offset bền vững (<code>__consumer_offsets</code>) ghi "offset kế tiếp" cho từng <code>(groupId, topic, partition)</code>, cho phép nhiều nhóm đọc độc lập và tính đúng lag.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Giao diện Produce/Fetch</span><span class="lz-v">API gửi tin, kéo từ offset bất kỳ, commit offset và xem báo cáo lag (kèm tắt êm và tác vụ dọn retention/compaction).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Kiểm thử sự cố &amp; README</span><span class="lz-v">Bộ test tự động chứng minh phát hiện bản ghi hỏng checksum, khôi phục sau khi consumer sập giữa lô không mất tin, và ghi rõ số đo thực tế trong README GitHub.</span></div>
</div>

<p><strong>Demo 3 — Phiên bản thu nhỏ của lõi Kafka-like ghi tệp segment &amp; index thật lên đĩa:</strong> Chạy <code>chay/kafka-10-4-phong-van/03-mo-phong-mini-kafka-like-du-an.mjs</code> để nhìn Tầng 1–3 chạy bằng tệp thật (tự dọn sạch trong <code>finally</code>) — đây chính là hạt giống bạn mở rộng thành dự án Kafka-like đầy đủ theo trang <code>/projects</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-10-4-phong-van/03-mo-phong-mini-kafka-like-du-an.mjs (trích phần cốt lõi)</span>
<span class="tok-comment">// Chạy: node chay/kafka-10-4-phong-van/03-mo-phong-mini-kafka-like-du-an.mjs</span>
append(key, payload) {
  const offset = this.nextOffset++;
  const body = JSON.stringify({ offset, key, payload });
  const checksum = crcHex(Buffer.from(body, 'utf8'));
  const line = checksum + '|' + body + '&#92;n';
  if (offset % INDEX_STRIDE === 0) {
    this.indexEntries.push({ offset, bytePos: this.bytePos });
    fs.appendFileSync(this.idxPath, offset + ':' + this.bytePos + '&#92;n');
  }
  fs.appendFileSync(this.logPath, line);
  this.bytePos += Buffer.byteLength(line, 'utf8');
  return { offset };
}</code></pre>

<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — ghi tệp thật vào <code>tmp/kafka-10-4-phong-van-mini-broker</code> rồi dọn sạch):</p>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mini Kafka-like Engine trên đĩa thật (gợi ý kiến trúc cho dự án /projects) ===
Đã ghi 12 sự kiện vào 2 partition (index thưa mỗi 4 bản ghi):
  - partition-0: LEO=8, log=698 B, index=10 B (2 mốc)
  - partition-1: LEO=4, log=349 B, index=4 B (1 mốc)

Hai consumer group đọc độc lập cùng nhật ký (tổng 1047 B):
  - cg-billing : đã đọc=12, lag=0, committed={"0":8,"1":4}
  - cg-audit   : lag=8, committed={"0":2,"1":2}
  - Replay partition-0 từ offset=4: nhảy thẳng tới byte=348 qua .index, đọc 4 bản ghi hợp lệ (checksum OK).
Đã dọn sạch thư mục tạm tmp/kafka-10-4-phong-van-mini-broker.</div>

<div class="note-ct"><strong>Kể sự cố của chính bạn theo STAR.</strong> Hãy chọn một lỗi bạn từng điều tra trong dự án hoặc tự tái hiện khi làm lab. Nêu rõ bối cảnh và dùng số đo của bạn. Điền vào mẫu sau. “Trong [dự án hoặc bài lab], [triệu chứng] ảnh hưởng đến [người dùng hoặc luồng xử lý]. Em cần [mục tiêu]. Em kiểm tra [dấu vết], tìm ra [nguyên nhân] và sửa [bước cụ thể]. Khi chạy lại [phép thử], [chỉ số] thay đổi từ [trước] thành [sau].”</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — phóng đại kinh nghiệm Kafka trong CV.</strong> Viết <em>"Vận hành cụm Kafka HA xử lý hàng triệu sự kiện"</em> khi bạn mới chỉ chạy Docker Compose 1 node ở một máy build riêng sẽ bị lộ chỉ sau 60 giây hỏi xoáy ("Em cấp bao nhiêu GB heap cho broker? Throttle băng thông lúc reassign thế nào?"). Hãy ghi thật thà và sắc nét: <em>"Tự xây lõi nhật ký kiểu Kafka (dự án <code>/projects</code>: segment, sparse index, offset commit, replay) và dựng hệ đặt hàng nhiều dịch vụ trên Kafka 4.4.0 Docker Compose với Debezium Outbox, consumer PostgreSQL idempotent và bài test tắt broker."</em> Chỉ giữ lại phần bạn đã làm xong; nửa về hệ đặt hàng chỉ ghi vào CV sau khi xong Chương 11. Trung thực + mã nguồn kiểm chứng được + số đo thật luôn thắng.</p></div>

<h3>10. Tình huống "nếu… thì sao", bằng chứng thật và góc kẻ xấu trong phỏng vấn</h3>
<p>Người phỏng vấn giỏi hay bẻ lái ngay sau khi bạn vừa trả lời đúng. Hãy tập trước 3 cú bẻ lái và góc bảo mật sau:</p>
<ul>
  <li><strong>Nếu được phỏng vấn bằng tiếng Anh và quên tên chính xác của một tham số cấu hình thì sao?</strong> Đừng đứng hình hay bịa tên tham số! Áp dụng <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">Luyện phỏng vấn IT 8.4</a>: giải thích đúng <em>cơ chế</em> ("Em không nhớ chính xác tên biến trên Kafka 4.x nên em sẽ tra bảng cấu hình ở <code>kafka.apache.org/documentation</code>, nhưng cơ chế là broker chặn consumer đọc vượt High Watermark cho tới khi toàn bộ ISR xác nhận..."). Người phỏng vấn dễ dàng bỏ qua việc quên tên cờ; họ không bao giờ tha thứ việc bịa đặt.</li>
  <li><strong>Nếu người phỏng vấn hỏi "Hệ thống hiện chỉ có 100 đơn/phút — em có đặt Kafka vào không?"</strong> Trả lời dứt khoát: "Không ạ — ở mức 100 đơn/phút với 1–2 dịch vụ, PostgreSQL transactional outbox + hàng đợi việc gọn (BullMQ/SQS) hoặc Redis Streams giữ chi phí vận hành gần như bằng 0. Em chỉ đưa Kafka vào khi có nhiều đội consumer độc lập cần phát lại, tải ghi lớn kéo dài hoặc cần đường ống CDC/streaming."</li>
  <li><strong>Nếu consumer sập đúng kẽ hở giữa lúc ghi PostgreSQL xong và trước lúc commit offset thì sao?</strong> Trả lời bình tĩnh: "Khi khởi động lại, Kafka gửi lại đúng bản ghi đó (at-least-once). Vì em đã chèn <code>eventId</code> vào bảng <code>processed_events</code> có ràng buộc <code>UNIQUE</code> ngay trong cùng transaction PostgreSQL tạo hoá đơn, lượt chạy thứ hai chạm <code>ON CONFLICT DO NOTHING</code>, bỏ qua việc tạo trùng và commit offset sạch sẽ."</li>
</ul>

<p><strong>Bằng chứng hệ thống thật có nguồn chính thống để trích dẫn (tuyệt đối không bịa số):</strong> Khi được hỏi công ty lớn dùng Kafka thật ra sao, hãy dẫn nguồn công bố chính thức — ví dụ <strong>Cloudflare</strong> (blog kỹ thuật ngày <strong>19/07/2022</strong>, <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>) chạy Kafka trên production từ năm 2014 qua 14 cụm riêng (~330 node), xử lý hơn một nghìn tỉ tin nhắn liên dịch vụ trong tám năm, đặt quy ước cứng <strong>một kiểu thông điệp Protobuf cho mỗi topic</strong> trên cụm Messagebus; và bài ngày <strong>24/01/2023</strong> (<em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>) chứng minh liveness probe trên Kubernetes phải đo <strong>tiến triển committed offset</strong> thay vì chỉ kiểm còn kết nối broker.</p>

<div class="callout danger">
  <p><strong>Góc kẻ xấu &amp; câu hỏi bảo mật (kịch bản giả định trong phỏng vấn — ghi rõ là kịch bản):</strong> Các vòng phỏng vấn fintech, ngân hàng và senior rất hay lồng câu hỏi tấn công:</p>
  <ol>
    <li><strong>Kịch bản A — Cụm Kafka nội bộ tắt xác thực/ACL:</strong> Giả sử đội dev nghĩ "Kafka nằm trong mạng nội bộ nên chạy PLAINTEXT không cần ACL". Nếu kẻ xấu chiếm được một container web ít đặc quyền qua lỗ hổng SSRF (giả mạo yêu cầu từ phía máy chủ) hoặc RCE (thực thi mã từ xa), chúng có thể tạo một consumer group lạ rồi đọc <code>payments.events</code> và <code>users.kyc</code> từ offset 0 — hút sạch dữ liệu cá nhân nhiều ngày mà không chạm giới hạn tốc độ API. <em>Cách phòng:</em> Bắt buộc TLS + SASL/mTLS + ACL nguyên tắc tối thiểu theo từng dịch vụ (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), không đẩy mật khẩu/khoá thô vào sự kiện, và giám sát việc tạo consumer group mới.</li>
    <li><strong>Kịch bản B — Bơm tin độc / khuếch đại từ webhook công khai:</strong> Giả sử một webhook công khai đổ thẳng payload chưa kiểm tra vào Kafka topic. Kẻ xấu bơm dữ liệu vỡ cấu trúc hoặc kích thước cực lớn để gây crash vòng lặp (poison pill) hoặc kích hoạt bão gửi SMS/email tốn tiền. <em>Cách phòng:</em> Kiểm tra schema và giới hạn tốc độ ngay tại tầng API trước khi produce, tách lỗi định dạng vĩnh viễn sang DLT ngay lập tức, và đặt hạn mức broker quota cùng <code>max.message.bytes</code>.</li>
  </ol>
</div>

<h3>Ở công ty làm thế nào</h3>
<p>Ngoài hỏi đáp miệng, đây là cách các đội kỹ sư thật (công ty sản phẩm, ngân hàng, đội dự án outsourcing) vừa <strong>tổ chức phỏng vấn</strong> vừa <strong>vận hành Kafka hằng ngày</strong>:</p>
<ul>
  <li><strong>Hình thức phỏng vấn thực tế:</strong> Thay vì hỏi 40 câu lý thuyết liên thanh, nhiều vòng mid/senior đưa bạn một <strong>pull request giả lập</strong> cài sẵn 4 lỗi (<code>autoCommit: true</code>, thiếu bảng chống trùng <code>ON CONFLICT</code>, để <code>key=null</code> cho cập nhật đơn hàng, bỏ quên <code>max.poll.records</code>) hoặc diễn tập <strong>xử lý sự cố 20 phút</strong> ("Lag trên <code>cg-billing</code> vừa vượt 500 nghìn — em gõ lệnh nào trước?").</li>
  <li><strong>Kỷ luật vận hành mà công ty mong ứng viên nhắc tới:</strong> Quy ước đặt tên topic theo miền + duyệt thay đổi trên Schema Registry như duyệt code PR; tạo/sửa topic bằng mã <strong>Terraform/GitOps</strong> và đặt <code>auto.create.topics.enable=false</code> thay vì bấm tay; mỗi topic gắn rõ một <strong>đội chủ sở hữu (owner)</strong>; bảng giám sát Prometheus/Grafana kèm cảnh báo Consumer Lag và <code>UnderReplicatedPartitions</code> nối với <strong>runbook</strong> (sổ tay xử lý khi lag phình, rebalance liên tục, đĩa broker đầy); chạy test tích hợp bằng <strong>Testcontainers</strong> trong CI; nâng cấp cuốn chiếu từng broker; phân quyền ACL riêng cho từng dịch vụ; và viết tài liệu hợp đồng sự kiện cho các đội hạ lưu.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Hãy tập nói thành tiếng 4 đoạn hội thoại nhiều vòng theo cấp độ dưới đây (kết hợp lộ trình <a href="/roadmap/backend">/roadmap/backend</a>, <a href="/roadmap/nodejs">/roadmap/nodejs</a> và <a href="/roadmap/phong-van-java-backend">/roadmap/phong-van-java-backend</a>):</p>
<ol>
  <li><strong>Cấp độ Intern / Fresher (phỏng vấn thực tập):</strong> <em>"Vì sao không dùng đúng 1 partition cho cả topic để mọi tin đều giữ đúng thứ tự?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu ngắn:</strong> Nếu topic chỉ có 1 partition, một consumer group chỉ có tối đa 1 consumer được đọc — có tăng lên 10 pod thì 9 pod vẫn ngồi chơi, tốc độ bị trần ở một máy. Thay vào đó, ta tách nhiều partition và đặt key theo thực thể (như <code>orderId</code>) để từng đơn hàng giữ đúng thứ tự còn các đơn khác chạy song song.</li>
      <li><strong>Câu hỏi đào sâu "vì sao" tiếp theo:</strong> <em>"Thế ban đầu chọn 4 partition rồi sau tăng lên 8 thì sao?"</em> → Giải thích công thức băm <code>hash(key) % N</code> đổi chỗ phần lớn key (<code>63.5%</code> ở Demo 1 khi tăng 4→6), khiến tin cũ và tin mới của cùng đơn hàng có thể bị đọc lệch thứ tự; muốn giữ thứ tự tuyệt đối phải chuyển sang topic phiên bản mới.</li>
      <li><strong>Lỗi trả lời hay gặp:</strong> Nói nhầm "Kafka đảm bảo thứ tự toàn topic" hoặc "cứ tăng thêm consumer là đọc nhanh hơn dù chỉ có 1 partition".</li>
    </ul>
  </li>
  <li><strong>Cấp độ Junior (0–1 năm, Node.js hoặc Java):</strong> <em>"Consumer của em ghi hoá đơn vào PostgreSQL xong rồi mới commit offset lên Kafka. Nếu pod bị giết đúng giữa hai dòng đó thì chuyện gì xảy ra?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu ngắn:</strong> Transaction DB đã commit nhưng Kafka chưa nhận lệnh commit offset, nên khi khởi động lại Kafka giao lại đúng bản ghi đó (at-least-once). Nếu không bảo vệ sẽ tạo ra 2 hoá đơn trùng. Em chặn bằng cách chèn <code>eventId</code> (hoặc <code>topic:partition:offset</code>) vào bảng <code>processed_events</code> có ràng buộc <code>UNIQUE</code> trong chính transaction PostgreSQL ghi hoá đơn.</li>
      <li><strong>Câu hỏi đào sâu "vì sao" tiếp theo:</strong> <em>"Sao không kiểm Redis <code>SETNX</code> trước rồi mới ghi PostgreSQL cho nhanh?"</em> → Vì Redis và PostgreSQL không nằm chung một giao dịch nguyên tử; nếu sập sau khi Redis ghi xong mà PostgreSQL chưa commit, lượt đọc lại thấy key trong Redis rồi bỏ qua, gây mất hoá đơn vĩnh viễn.</li>
      <li><strong>Lỗi trả lời hay gặp:</strong> Trả lời "Bật <code>enable.idempotence=true</code> ở producer là hết trùng" (cấu hình đó chỉ chống trùng khi producer thử lại mạng, KHÔNG cứu được consumer sập!).</li>
    </ul>
  </li>
  <li><strong>Cấp độ Mid (1–2 năm):</strong> <em>"Cứ tới giờ flash sale là consumer group bị rebalance liên tục mỗi 5 phút dù pod không hề crash. Nguyên nhân là gì?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu ngắn:</strong> Đúng triệu chứng chạm trần <code>max.poll.interval.ms</code> (mặc định 5 phút). Khi DB hạ lưu chậm đi dưới tải lớn, thời gian xử lý trọn một lô <code>max.poll.records=500</code> vượt 5 phút; dù luồng nhịp tim nền vẫn qua <code>session.timeout.ms</code>, broker vẫn đá consumer khỏi nhóm, gây rebalance và ép máy khác đọc lại đúng lô chậm đó thành vòng lặp vô tận (Demo 1 Bẫy 4).</li>
      <li><strong>Câu hỏi đào sâu "vì sao" tiếp theo:</strong> <em>"Tối nay em cầm máu thế nào và sửa tận gốc ra sao?"</em> → Cầm máu ngay: hạ <code>max.poll.records</code> (vd 500 → 50), dùng <code>CooperativeStickyAssignor</code> (hoặc giao thức KIP-848 <code>group.protocol=consumer</code> trên Kafka 4.0) và tối ưu truy vấn DB đang chậm. Sửa tận gốc: đặt timeout cứng cho lệnh gọi hạ lưu, đẩy tác vụ chạy nhiều phút sang hàng đợi việc, và bật cảnh báo tần suất rebalance + kiểm tra tiến triển offset (mẫu Cloudflare 24/01/2023).</li>
      <li><strong>Lỗi trả lời hay gặp:</strong> Tăng bừa <code>max.poll.interval.ms</code> lên 1 tiếng (chỉ che giấu consumer bị treo suốt 1 tiếng chứ không sửa được lô xử lý chậm!).</li>
    </ul>
  </li>
  <li><strong>Cấp độ Senior (3+ năm):</strong> <em>"Nghiệp vụ yêu cầu cập nhật PostgreSQL, bắn sự kiện lên Kafka rồi gọi cổng thanh toán Stripe — sếp đòi 'exactly-once tuyệt đối'. Em thiết kế thế nào?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu ngắn:</strong> Đầu tiên phải nói thẳng ranh giới kỹ thuật: Kafka Transactions không thể bao trùm nguyên tử cả PostgreSQL lẫn Stripe. Em tách chuỗi thành hai mắt xích tin cậy: (1) PostgreSQL → Kafka dùng <strong>Transactional Outbox + Debezium CDC</strong> (<code>wal_level=logical</code>, <code>pgoutput</code>, giám sát dung lượng WAL của replication slot) để DB và sự kiện không bao giờ lệch; (2) Kafka → Stripe dùng <strong>at-least-once commit tay</strong> + khoá <strong>Idempotency-Key</strong> tất định gửi sang Stripe (như <code>orderId</code>) + bảng <code>processed_events</code> trong PostgreSQL, đạt hiệu quả tương đương đúng-một-lần đầu-cuối.</li>
      <li><strong>Câu hỏi đào sâu "vì sao" tiếp theo:</strong> <em>"Nếu Debezium chết suốt 12 tiếng ngày sale lớn thì sao?"</em> → Replication slot sẽ ghim 12 tiếng WAL có nguy cơ làm đầy đĩa PostgreSQL; em đặt sẵn trần <code>max_slot_wal_keep_size</code>, bắn cảnh báo sớm theo dung lượng slot lag và chuẩn bị runbook chụp lại snapshot khi cần.</li>
      <li><strong>Lỗi trả lời hay gặp:</strong> Khẳng định "Chỉ cần bật Kafka Transactions với <code>read_committed</code> là cả luồng Postgres → Stripe thành exactly-once."</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Kiểm chứng 4 bẫy cấu hình dưới tải gắt hơn:</strong> Chạy <code>PARTITIONS_OLD=6 PARTITIONS_NEW=12 HANDLE_MS=1200 node chay/kafka-10-4-phong-van/01-mo-phong-bay-phong-van-cau-hinh.mjs</code>. Xác nhận rằng ngay cả khi nhân đôi partition <code>6 → 12</code> vẫn có tới <code>94/200</code> (<code>47.0%</code>) key đổi chỗ và <code>max.poll.records=500</code> đẩy thời gian 1 lô lên <code>600000ms</code> (gấp đôi trần 5 phút).</li>
    <li><strong>Tự diễn tập 10 phút theo cấp độ:</strong> Chạy <code>LEVEL=senior node chay/kafka-10-4-phong-van/02-mo-phong-bo-luyen-40-cau-va-cham-diem.mjs</code> (sau đó thử thêm <code>LEVEL=intern</code> và <code>GROUP=3</code>). Chọn 5 câu bất kỳ, gập màn hình, bấm đồng hồ 60 giây/câu và nói thành tiếng đúng 4 nhịp (1 câu đời thường → cơ chế → hỏng nếu sai → cấu hình &amp; đánh đổi).</li>
    <li><strong>Bắt lỗi phân bố key trên lõi Kafka-like:</strong> Chạy <code>EVENTS_COUNT=24 PARTITIONS=4 INDEX_STRIDE=3 node chay/kafka-10-4-phong-van/03-mo-phong-mini-kafka-like-du-an.mjs</code>. Nhìn dòng <code>partition-1</code> trong output (<code>LEO=0</code>!) — tự giải thích trong 2 câu vì sao chỉ có 3 giá trị key khác nhau (<code>lab-room-1..3</code>) trên 4 partition lại để trống hẳn một partition, và liên hệ với Q15/Q17.</li>
    <li><strong>Viết nháp đoạn tự kể 90 giây cho Q40 (STAR):</strong> Viết 1 đoạn STAR kết hợp bài học thực tế từ dự án của bạn (LabFlow hoặc hệ thống cá nhân) + kế hoạch hoàn thiện dự án Kafka-like trên trang <code>/projects</code> và Dự án cuối khoá Chương 11 (<a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Bài 11.1</a>), sẵn sàng ráp vào <a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10.5</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-11-4-tong-ket">Bài 11.4</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 lệnh Node kết thúc với mã thoát 0, in đúng các mốc (<code>94/200</code> key đổi partition, <code>9/40</code> câu cấp Senior, và <code>partition-1: LEO=0</code> khi chạy 4 partition với 3 key), và bạn trả lời trôi chảy 5 câu ngẫu nhiên trong Q1–Q40 dưới 60 giây/câu mà không nhìn ghi chú.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">High Watermark — HW (Mực nước cao)</span><span class="v">Offset đầu tiên ngoài phần log đã commit. Consumer chỉ đọc được offset nhỏ hơn mốc này.</span></div>
  <div class="kv"><span class="k">KRaft — Kafka Raft (Chế độ siêu dữ liệu Raft)</span><span class="v">Cơ chế đồng thuận Raft nội bộ của Kafka đã thay thế hoàn toàn ZooKeeper kể từ bản Kafka 4.0.</span></div>
  <div class="kv"><span class="k">Idempotent Producer (Producer chống trùng khi gửi lại)</span><span class="v">Chế độ dùng PID + số thứ tự theo partition (mặc định từ 3.0) để broker loại bỏ bản ghi trùng do retry mạng.</span></div>
  <div class="kv"><span class="k">Cooperative Sticky Rebalance (Chia lại hợp tác dính)</span><span class="v">Cơ chế chia lại partition tăng dần (KIP-429 / tiến hoá lên KIP-848) tránh dừng toàn bộ consumer group.</span></div>
  <div class="kv"><span class="k">Poison Pill (Tin độc)</span><span class="v">Bản ghi lỗi làm consumer văng ngoại lệ lặp vô hạn và chặn đứng cả partition nếu không tách sang DLT.</span></div>
  <div class="kv"><span class="k">Transactional Outbox (Hộp thư đi trong giao dịch)</span><span class="v">Ghi dữ liệu nghiệp vụ và bản ghi outbox trong cùng một transaction DB để CDC đẩy sang Kafka không bị lệch.</span></div>
  <div class="kv"><span class="k">Consumer Lag (Độ trễ tồn đọng)</span><span class="v">Hiệu số <code>LOG-END-OFFSET - CURRENT-OFFSET</code> của từng partition — cho biết nhóm đọc đang chậm bao nhiêu bản ghi.</span></div>
  <div class="kv"><span class="k">Tombstone (Bản ghi bia mộ)</span><span class="v">Bản ghi có key nhưng <code>value=null</code> gửi vào compacted topic để báo xoá trạng thái của key đó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Trả lời mọi câu hỏi theo 4 nhịp:</strong> 1 câu đời thường → cơ chế bên trong → hỏng thế nào nếu cấu hình sai → tên cấu hình Kafka 4.x thật và đánh đổi — biến câu trả lời học vẹt 3/10 thành câu trả lời kỹ sư 10/10.</li>
  <li><strong>Nắm chắc 4 bẫy cấu hình đánh trượt:</strong> <code>acks=1</code> mất dữ liệu đã xác nhận khi leader sập; commit trước xử lý mất tin còn commit sau phải có consumer idempotent; tăng partition làm đổi ánh xạ key phá thứ tự; <code>max.poll.records</code> quá lớn vượt <code>max.poll.interval.ms</code> gây bão rebalance.</li>
  <li><strong>Cập nhật đúng kiến thức Kafka 4.x:</strong> ZooKeeper đã bị bỏ hoàn toàn (chỉ còn KRaft từ 4.0.0); <code>acks=all</code> và <code>enable.idempotence=true</code> là mặc định (từ 3.0), <code>linger.ms=5</code> (từ 4.0) và giao thức KIP-848 (<code>group.protocol=consumer</code>) lên GA ở 4.0.</li>
  <li><strong>Biết rõ ranh giới của Kafka:</strong> Kafka Transactions chỉ phủ chặng Kafka → Kafka (tác dụng phụ ra DB/API ngoài cần bảng <code>UNIQUE</code> + Outbox/CDC), và biết nói "KHÔNG dùng Kafka" cho hệ thống nhỏ/đồng bộ là điểm cộng rất lớn.</li>
  <li><strong>Tạo khác biệt ở Q40 bằng mã nguồn thật:</strong> Kết hợp dự án tự code lõi giống Kafka trên trang <code>/projects</code> (segment, sparse index, checksum, consumer group lag) cùng Dự án cuối khoá Chương 11 (<a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Bài 11.1</a>) và câu chuyện STAR trung thực — bước tiếp theo là thực chiến ở <a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10.5</a> (xem thêm lộ trình <a href="/roadmap/system-design">/roadmap/system-design</a> và các khoá nâng cao sẽ học kỹ ở <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>)!</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Bảng cấu hình chuẩn xác, kiến trúc KRaft và toàn bộ giá trị mặc định producer/consumer/broker của Kafka 4.x để tra lại trước buổi phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Hướng dẫn và mẫu thiết kế Kafka</span><span class="lc-sub">Tài liệu trực quan về lõi Kafka, Schema Registry, Kafka Connect và Kafka Streams cho các câu hỏi Nhóm 1–4.</span></span>
</a>
<a class="link-card" href="https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Exactly-once Semantics Are Possible: Here's How Apache Kafka Does It</span><span class="lc-sub">Bài viết nền tảng về producer idempotent (PID, sequence) và Kafka Transactions — đọc kỹ để trả lời chắc Q12, Q22 và Q24.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Xử lý 1 nghìn tỉ tin nhắn liên dịch vụ bằng Apache Kafka (19/07/2022)</span><span class="lc-sub">Kiến trúc production quy mô lớn có thật (14 cụm, ~330 node, 1 kiểu Protobuf mỗi topic) để trích dẫn chính xác trong phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Tự khởi động lại thông minh cho Kafka consumer bị kẹt (24/01/2023)</span><span class="lc-sub">Tình huống vận hành thật giải thích vì sao kiểm tra sống trên Kubernetes phải theo dõi tiến triển committed offset (Q35).</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tham khảo Spring for Apache Kafka</span><span class="lc-sub">Tài liệu chính thức cho KafkaTemplate, @KafkaListener, DefaultErrorHandler, DeadLetterPublishingRecoverer và @RetryableTopic (Q27).</span></span>
</a>
</div>
`,
    },
    {
      title: "10.5 — 🧪 Lab 10: Tool Choice, Incidents, System Design & Interviews (Milestone 10)|||10.5 — 🧪 Lab 10: Chọn công cụ, Sự cố, Thiết kế & Phỏng vấn (Mốc 10)",
      slug: "kafka-10-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 10 (So sánh 5 hệ thống & TCO, 4 sự cố production kinh điển, System Design bảng trắng có định cỡ và 40 câu phỏng vấn + dự án Kafka-like) kèm Mốc dự án 10 chạy thật Redis 8.2.2, nhật ký đĩa .log/.index và PostgreSQL 14.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.5 · Lab 10 + Project Milestone 10</span>
<h2>Defending tool choices, surviving production incidents, sizing on a whiteboard, and passing the Kafka interview</h2>
<p class="lead">Across Lessons 10.1 to 10.4 you stepped back from individual Kafka APIs to build senior engineering judgment: choosing honestly among Kafka, RabbitMQ, Redis Streams, Pulsar, and SQS (including TCO); containing the four classic production outages; sizing and drawing Kafka on a system design whiteboard; and answering 40 interview questions with verifiable evidence. In this lab you take ownership of Architecture &amp; Interview Readiness ticket <strong>LF-1001</strong> for <strong>LabFlow</strong>: fix four failing decision stations to move the automated suite from <code>0/4 &rarr; 4/4 PASS</code>, then ship <strong>Project Milestone 10</strong> (Technology Selection Matrix + Honest STAR Interview Kit) verified against a real Redis 8.2.2 stream, a real append-only disk <code>.log</code>/<code>.index</code> replay engine, and a real PostgreSQL 14 Outbox + idempotent ledger.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5 (Choosing Pub/Sub, Stream, List or broker)</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 (RabbitMQ)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">Cloud AWS 9.1 (SQS Standard, FIFO &amp; DLQ)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3 (Queues, logs &amp; pub/sub)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">System Design 2.4 (Cache, replicas &amp; queues)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1 (Quick estimation)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-4-tu-canh-bao">Debugging 10.4 (From alert to root cause)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debugging 11.3 (Blameless postmortem)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Interview Prep 2.2 (STAR project stories)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">Interview Prep 8.4 (When you do not know)</a>, and <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Technical English 8.5 (internship mock interview)</a>: general queue primitives, RabbitMQ/SQS setup, basic estimation, postmortem templates, and STAR structure. This lab does <strong>not</strong> repeat those foundations — it tests your end-to-end Kafka architecture judgment, incident triage, whiteboard sizing, and Kafka 4.x interview defense.</p></div>

<p>This lab synthesizes all four lessons of Chapter 10: <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">10.1 (Kafka vs RabbitMQ vs Redis Streams vs Pulsar vs SQS)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">10.2 (Classic production incidents)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-10-3-system-design">10.3 (Kafka in system design interviews)</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">10.4 (Interview questions on Kafka)</a>.</p>

<h3>1. Review Context &amp; Real-World Brief (Ticket LF-1001)</h3>
<p>Think of Chapter 10's lab like an airline captain's final <strong>simulator checkride</strong> before taking command of a real flight (Capstone Chapter 11) and walking into a backend interview. Reading cockpit manuals (Chapters 1–9) is necessary, but in the checkride the examiner tests four reflexes together: picking the right aircraft for the route instead of flying a jumbo jet across town (10.1), recovering from four compound mid-air failures without pulling the wrong lever (10.2), computing fuel and runway margins on a whiteboard in 60 seconds (10.3), and defending every engineering trade-off honestly without bluffing (10.4).</p>

<p>Before greenlighting your team's graduation capstone architecture and internship interview packet, the Architecture Review Board opened Ticket <strong>LF-1001</strong> against <strong>LabFlow</strong> (building on your <a href="/courses/kafka/learn?lessonSlug=kafka-9-5-lab">Milestone 9</a> ops bundle) because four review stations failed simultaneously:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Station 1 (10.1)</span>
    <span class="lz-t">Tool Overkill &amp; TCO Blind Spots</span>
    <span class="lz-d">The draft proposal installs self-managed Kafka on a single small server student portal (30 req/s, 1 email worker), puts a 4-team 14-day replay audit log on classic RabbitMQ (which deletes after ACK), forces Kafka onto a wildcard-routing/per-message-priority job queue, puts self-managed Kafka in front of an AWS serverless webhook burst with zero ops staff, trusts Redis Streams <code>MAXLEN</code> silent trimming for audit data, and omits engineer on-call hours from TCO.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 2 (10.2)</span>
    <span class="lz-t">Compound Outage Misconfigurations</span>
    <span class="lz-d">Under a 900 ms downstream slowdown, <code>max.poll.records=500</code> takes 450 s (&gt; <code>max.poll.interval.ms=300000</code>), so consumers are evicted 3 times, and under <code>eager_range</code> each of the 4 rebalances (3 evictions + 1 deploy) pauses the whole group; scaling to 10 consumers on 6 partitions leaves 4 pods idle; no Dead-Letter Topic (DLT) stalls a partition on one poison record; TCP broker-ping liveness misses frozen consumers; <code>acks=1</code> + <code>min.insync.replicas=1</code> silently drops 9 fee records; <code>unclean.leader.election.enable=true</code> erases 14 committed records; and <code>key=campus_id</code> fills one broker's disk.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 3 (10.3)</span>
    <span class="lz-t">Broken Whiteboard Blueprint &amp; Sizing</span>
    <span class="lz-d">OTP and marketing campaigns share one topic (90/90 OTPs miss the SLA) and nothing blocks redelivered records (9 codes are sent twice); News Feed uses pure Fan-out on Write for campus celebrity accounts (skewing hot partitions); Shuttle/Ride tracking merges GPS pings (assuming average <code>25,000 msg/s</code>, i.e. 50% of the <code>50,000 msg/s</code> peak from Lesson 10.3, &times; 256 B &times; RF=3 &times; 1.2 overhead &asymp; <code>0.075 TiB/h</code>) and trip payments into one <code>city_id</code>-keyed topic with 168 h (7-day) retention, burning an illustrative <code>12.6 TiB</code> of disk; and a 15,000 msg/s notification peak (1,000 msg/s per consumer on 3 brokers) is given only 6 partitions.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 4 (10.4)</span>
    <span class="lz-t">Textbook Recital, Kafka 4.x Myths &amp; CV Bluffing</span>
    <span class="lz-d">The candidate answers using only memorized definitions (3/10 rubric score), misses four Kafka 4.x facts (thinks <code>linger.ms</code> is still 0, thinks ZooKeeper is required in Kafka 4.x, claims Kafka EOS guarantees external email delivery, and believes increasing partitions preserves key-to-partition mapping), exaggerates managing a huge production cluster on their CV, and lacks measured numbers or a real mini Kafka-like project.</span>
  </div>
</div>

<p><strong>Your numbered requirements for Ticket LF-1001:</strong></p>
<ol>
  <li><strong>Fix Station 1 (<code>buildToolSelectionDecisions</code>):</strong> choose <code>redis_bullmq</code> (or <code>sqs</code>) for the 1-VPS student portal; choose <code>kafka</code> (or <code>pulsar</code>) for the 4-team 14-day replay audit pipeline; choose <code>rabbitmq</code> for wildcard routing + per-message priority without replay; choose <code>sqs</code> for zero-ops AWS serverless webhook bursts; set <code>acceptRedisMaxlenTrimForAudit=false</code>; and set <code>includeOnCallHoursInTco=true</code>.</li>
  <li><strong>Fix Station 2 (<code>buildIncidentDefensePlan</code>):</strong> reduce <code>maxPollRecords</code> into <code>20..100</code> so a batch finishes well inside <code>max.poll.interval.ms=300000</code> (this alone ends the evictions); set <code>scaleConsumersFor6Partitions=6</code>; switch <code>partitionAssignor</code> to <code>cooperative_sticky</code> so a rebalance no longer pauses the whole group (or <code>kip848_consumer</code> — note that in real Kafka 4.x clients, Cooperative Sticky is set via <code>partition.assignment.strategy=org.apache.kafka.clients.consumer.CooperativeStickyAssignor</code> under the classic protocol, whereas KIP-848 is enabled with <code>group.protocol=consumer</code> and must <em>not</em> be placed in <code>partition.assignment.strategy</code>); enable <code>enableDltForPoisonPill=true</code>; switch <code>livenessCheckMode</code> to <code>offset_progress</code>; enforce <code>producerAcks='all'</code>, <code>minInsyncReplicas=2</code> (under <code>RF=3</code>), <code>uncleanLeaderElectionEnable=false</code>; and change <code>partitionKeyStrategy</code> to <code>entity_id_or_salted</code>.</li>
  <li><strong>Fix Station 3 (<code>buildSystemDesignBlueprint</code>):</strong> enable <code>separatePriorityTopics=true</code> (clears the late OTPs) and <code>idempotentDedupEnabled=true</code> (clears the double sends); switch News Feed to <code>hybrid_fanout</code> with <code>celebrityThreshold</code> in <code>5000..25000</code>; split telemetry from transactions (<code>splitTelemetryAndTransactional=true</code>, <code>gpsRetentionHours</code> in <code>1..4</code>, <code>tripAcksAllAndOutbox=true</code>, <code>gpsPartitionKey='driver_id'</code>, <code>tripPartitionKey='trip_id'</code>); and size <code>notificationPartitions</code> to at least <code>15</code> and divisible by <code>3</code> (e.g., <code>18</code> or <code>24</code>).</li>
  <li><strong>Fix Station 4 (<code>buildInterviewReadinessKit</code>):</strong> include all 4 steps in <code>answerStructureSteps</code> (<code>analogy</code>, <code>internal_mechanism</code>, <code>failure_mode</code>, <code>config_and_tradeoff</code>); fix all 4 Kafka 4.x facts (<code>lingerMsDefaultInKafka4=5</code>, <code>zookeeperRequiredInKafka4=false</code>, <code>eosCoversExternalEmail=false</code>, <code>increasingPartitionsKeepsKeyMapping=false</code>); and keep your STAR story honest and evidence-backed (<code>exaggeratedProductionScale=false</code>, <code>hasRealMeasuredNumbers=true</code>, <code>hasMiniKafkaLikeProof=true</code>).</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Run starter checkride (0/4 FAIL)</div><div class="lz-nsub">Execute <code>node chay/kafka-10-5-lab/01-khoi-dau-lab-10.mjs</code> to see every failure counter across Stations 1–4.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Repair all 4 TODO builders</div><div class="lz-nsub">Edit only the four <code>TODO</code> functions without altering the grading harness until all four stations print <code>[PASS]</code> (<code>4/4</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Run Milestone 10 real integration suite</div><div class="lz-nsub">Execute <code>03-moc-10-tich-hop-that.ts</code> in <code>safe</code>, <code>unsafe</code>, and <code>MUTATION</code> modes against real Redis 8.2.2, real disk <code>.log</code>/<code>.index</code>, and real PostgreSQL 14.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ship Milestone 10 ADR &amp; Interview Pack</div><div class="lz-nsub">Commit your technology selection matrix, 1-page incident &amp; whiteboard sheets, honest STAR stories, and proof logs under tag <code>milestone-10</code>.</div></div></div>
</div>

<h3>2. Starter Code — Run Immediately to Observe All 4 Stations FAIL</h3>
<p>The starter file <code>chay/kafka-10-5-lab/01-khoi-dau-lab-10.mjs</code> runs on pure Node.js 22+ with zero external dependencies. It models all four Chapter 10 pillars deterministically so you immediately see how each architectural mistake or interview myth scores:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt of chay/kafka-10-5-lab/01-khoi-dau-lab-10.mjs (4 TODO builders to repair)</span>
<span class="tok-comment">// Pure Node.js simulation — run directly: node chay/kafka-10-5-lab/01-khoi-dau-lab-10.mjs</span>
function buildToolSelectionDecisions() {
  return {
    singleVpsPortal: 'kafka_self_managed',
    multiTeamAudit14dReplay: 'rabbitmq_classic',
    complexRoutingPriorityNoReplay: 'kafka',
    awsServerlessBurstWebhook: 'kafka_self_managed',
    acceptRedisMaxlenTrimForAudit: true,
    includeOnCallHoursInTco: false,
  };
}

function buildIncidentDefensePlan() {
  return {
    maxPollRecords: 500,
    scaleConsumersFor6Partitions: 10,
    partitionAssignor: 'eager_range',
    enableDltForPoisonPill: false,
    livenessCheckMode: 'tcp_broker_ping',
    replicationFactor: 3,
    producerAcks: '1',
    minInsyncReplicas: 1,
    uncleanLeaderElectionEnable: true,
    partitionKeyStrategy: 'campus_id',
  };
}

function buildSystemDesignBlueprint() {
  return {
    separatePriorityTopics: false,
    idempotentDedupEnabled: false,
    feedStrategy: 'fanout_on_write',
    celebrityThreshold: 0,
    splitTelemetryAndTransactional: false,
    gpsRetentionHours: 168,
    tripAcksAllAndOutbox: false,
    gpsPartitionKey: 'city_id',
    tripPartitionKey: 'city_id',
    notificationPartitions: 6,
  };
}

function buildInterviewReadinessKit() {
  return {
    answerStructureSteps: ['memorized_definition'],
    lingerMsDefaultInKafka4: 0,
    zookeeperRequiredInKafka4: true,
    eosCoversExternalEmail: true,
    increasingPartitionsKeepsKeyMapping: true,
    exaggeratedProductionScale: true,
    hasRealMeasuredNumbers: false,
    hasMiniKafkaLikeProof: false,
  };
}</code></pre>

<p>Two counters in the grading section are worth reading before you start, because each pair is often mixed up:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Assumptions: 900 ms per record downstream, max.poll.interval.ms = 300000, 1 deploy and 3 slow polls</span>
const batchTimeMs = c.maxPollRecords * 900;
const biDuoiKhoiNhom = batchTimeMs &gt; 300000 ? 3 : 0;   <span class="tok-comment">// poll deadline missed -&gt; evicted; depends on batch size only</span>
const soLanChiaLai = 1 + biDuoiKhoiNhom;               <span class="tok-comment">// a deploy always causes 1 rebalance</span>
const kieuChiaMem = ['cooperative_sticky', 'kip848_consumer'].includes(c.partitionAssignor);
const dungCaNhom = kieuChiaMem ? 0 : soLanChiaLai;     <span class="tok-comment">// eager: every rebalance pauses the whole group</span>

<span class="tok-comment">// Assumptions: 90 OTPs queued behind a campaign; 9 records redelivered when a consumer restarts</span>
const otpTre = c.separatePriorityTopics ? 0 : 90;          <span class="tok-comment">// splitting the topic is enough to meet the SLA</span>
const otpGuiTrung = c.idempotentDedupEnabled ? 0 : 9;      <span class="tok-comment">// dedup only blocks redelivered records</span></code></pre>
<p>With <code>max.poll.records=50</code> a batch takes 50 &times; 0.9 s = 45 s, far under 300 s, so evictions drop to 0 even while the assignor is still eager. Eager is a separate cost: every rebalance, including an ordinary deploy, makes the whole group stop reading. In the same way, a separate topic makes OTPs arrive on time, while dedup only stops the same code from being sent twice.</p>

<p>Real run output of <code>node chay/kafka-10-5-lab/01-khoi-dau-lab-10.mjs</code> (measured on the authoring machine: <code>macOS arm64, Node v22.23.3</code> — deterministic simulation, your machine will print the exact same counts):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 10 (MÃ KHỞI ĐẦU — Ticket LF-1001: Chọn công cụ + Sự cố + System Design + Phỏng vấn) ===
[FAIL] 1. Chọn công cụ &amp; TCO cho 4 tải thực tế (10.1) -&gt; sai1Vps=1 | mấtReplay4Nhóm=1 | saiRoutingƯuTiên=1 | saiServerlessAws=1 | tinNhầmRedisMaxlenAudit=1 | quênGiờTrựcTco=1
[FAIL] 2. Phòng thủ 4 sự cố production kinh điển (10.2) -&gt; bịĐuổiKhỏiNhóm=3 | dừngCảNhóm=4 | podNgồiChơi=4 | kẹtTinĐộc=1 | zombieMùLiveness=1 | mấtTiềnAcks1=9 | mấtUnclean=14 | sậpĐĩaPartitionNóng=1
[FAIL] 3. Bản thiết kế bảng trắng &amp; định cỡ 60 giây (10.3) -&gt; otpTrễ=90 | otpGửiTrùng=9 | lệchFanoutCeleb=1 | gộpGpsVàTrip=1 | đĩaGpsTiB=12.6(phí=1) | thiếuPartition=1
[FAIL] 4. Khung trả lời, bẫy Kafka 4.x &amp; STAR trung thực (10.4) -&gt; điểmKhungTrảLời=3/10 | saiMặcĐịnhKafka4=4 | bẫyNóiQuáCV=1 | thiếuBằngChứng=2
TỔNG KẾT: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 10 = 10.0)</div>

<p>Notice how closely those four lines mirror a real technical interview panel: failing Station 1 looks like Resume-Driven Development ("putting Kafka everywhere"), failing Station 2 exposes dangerous 3 AM reflexes (scaling pods past partition count or enabling unclean leader election), failing Station 3 shows you drew a Kafka rectangle without doing 60 seconds of math (6 partitions for 15,000 msg/s and <code>12.6 TiB</code> wasted on 7-day GPS pings at avg 25,000 msg/s, peak 50,000 msg/s), and failing Station 4 gets you caught on outdated Kafka 2.x/3.x assumptions or CV bluffing.</p>

<h3>3. Three-Tier Hints (Try First, Read One Tier at a Time)</h3>
<p>Attempt all four <code>TODO</code> builders yourself first. Read Tier 1 only when stuck, then Tier 2, then Tier 3.</p>

<div class="callout ok">
  <p><strong>💡 Hint Tier 1 — Direction of thought (which Chapter 10 lesson owns each fix)</strong></p>
  <ul>
    <li><strong>Station 1 (<a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Lesson 10.1</a>):</strong> Never put self-managed Kafka on a single small server with one worker; classic RabbitMQ deletes messages after ACK so it cannot serve a 14-day multi-team replay audit log, whereas RabbitMQ shines at complex wildcard routing + per-message priority; AWS Lambda bursts with zero ops budget belong on SQS; Redis Streams <code>MAXLEN</code> by default trims older entries silently, and with <code>ACKED</code> (8.2+) the RAM grows with the slowest group, so never trust it as a compliance audit log; and real TCO always adds engineer on-call hours to infrastructure spend.</li>
    <li><strong>Station 2 (<a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Lesson 10.2</a>):</strong> Check <code>max.poll.records &times; 900 ms &lt; 300,000 ms</code> (leaving wide safety margin); never scale consumers past partition count (6 partitions &rarr; max 6 active consumers); adopt Cooperative Sticky (or Kafka 4.0 KIP-848); route poison records to a DLT; base Kubernetes liveness on offset progress (Cloudflare 2023); protect money with <code>acks=all</code> + <code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>unclean.leader.election.enable=false</code>; and replace coarse <code>campus_id</code> keys with fine-grained entity IDs or salted keys.</li>
    <li><strong>Station 3 (<a href="/courses/kafka/learn?lessonSlug=kafka-10-3-system-design">Lesson 10.3</a>):</strong> Kafka has no native per-message priority queue, so isolate urgent OTPs into a dedicated topic to fix lateness, and add idempotent dedup as a separate fix for double sends; switch News Feed to Hybrid Fan-out above a celebrity follower threshold; split high-volume short-TTL GPS telemetry (assuming avg <code>25,000 msg/s</code> — 50% of the <code>50,000 msg/s</code> peak — &times; 256 B &times; RF=3 &times; 1.2 overhead &asymp; <code>0.075 TiB/h</code>, so keep 1–4 h retention with key <code>driver_id</code>) from durable transactional trip events (<code>acks=all</code> + Outbox, key <code>trip_id</code>); and compute <code>ceil(15000 / 1000) = 15</code>, then round up to a multiple of 3 brokers (<code>18</code> or <code>24</code>).</li>
    <li><strong>Station 4 (<a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">Lesson 10.4</a>):</strong> Structure every answer in 4 steps (analogy &rarr; internal mechanism &rarr; failure mode &rarr; real config &amp; trade-offs); remember Kafka 4.0 changed <code>linger.ms</code> default from 0 to <code>5</code> (KIP-1030) and completely removed ZooKeeper; Kafka transactions/EOS stop at Kafka's boundary (external email still needs idempotency/outbox); adding partitions breaks <code>murmur2(key) % P</code> mapping; and never exaggerate production cluster size on a student CV — show real measured lab numbers and a working mini Kafka-like project.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Hint Tier 2 — Exact target values per station</strong></p>
  <ul>
    <li><strong>Station 1:</strong> <code>singleVpsPortal='redis_bullmq'</code>, <code>multiTeamAudit14dReplay='kafka'</code>, <code>complexRoutingPriorityNoReplay='rabbitmq'</code>, <code>awsServerlessBurstWebhook='sqs'</code>, <code>acceptRedisMaxlenTrimForAudit=false</code>, <code>includeOnCallHoursInTco=true</code>.</li>
    <li><strong>Station 2:</strong> <code>maxPollRecords=50</code>, <code>scaleConsumersFor6Partitions=6</code>, <code>partitionAssignor='cooperative_sticky'</code>, <code>enableDltForPoisonPill=true</code>, <code>livenessCheckMode='offset_progress'</code>, <code>producerAcks='all'</code>, <code>minInsyncReplicas=2</code>, <code>uncleanLeaderElectionEnable=false</code>, <code>partitionKeyStrategy='entity_id_or_salted'</code>.</li>
    <li><strong>Station 3:</strong> <code>separatePriorityTopics=true</code>, <code>idempotentDedupEnabled=true</code>, <code>feedStrategy='hybrid_fanout'</code>, <code>celebrityThreshold=10000</code>, <code>splitTelemetryAndTransactional=true</code>, <code>gpsRetentionHours=2</code>, <code>tripAcksAllAndOutbox=true</code>, <code>gpsPartitionKey='driver_id'</code>, <code>tripPartitionKey='trip_id'</code>, <code>notificationPartitions=18</code>.</li>
    <li><strong>Station 4:</strong> <code>answerStructureSteps=['analogy', 'internal_mechanism', 'failure_mode', 'config_and_tradeoff']</code>, <code>lingerMsDefaultInKafka4=5</code>, <code>zookeeperRequiredInKafka4=false</code>, <code>eosCoversExternalEmail=false</code>, <code>increasingPartitionsKeepsKeyMapping=false</code>, <code>exaggeratedProductionScale=false</code>, <code>hasRealMeasuredNumbers=true</code>, <code>hasMiniKafkaLikeProof=true</code>.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Hint Tier 3 — Counter zero-out check before opening the reference solution</strong></p>
  <p>Re-run <code>node chay/kafka-10-5-lab/01-khoi-dau-lab-10.mjs</code> after each station edit: Station 1 should zero all 6 tool/TCO flags; Station 2 should drop <code>bịĐuổiKhỏiNhóm</code> (batch size), <code>dừngCảNhóm</code> (assignor), <code>podNgồiChơi</code>, <code>kẹtTinĐộc</code>, <code>zombieMùLiveness</code>, <code>mấtTiềnAcks1</code>, <code>mấtUnclean</code>, and <code>sậpĐĩaPartitionNóng</code> to <code>0</code>; Station 3 should reach <code>otpTrễ=0</code> and <code>otpGửiTrùng=0</code>, cut illustrative GPS disk (at avg <code>25,000 msg/s</code>, peak <code>50,000 msg/s</code> &rarr; <code>0.075 TiB/h</code>) from <code>12.6 TiB</code> (168 h) to <code>0.15 TiB</code> (2 h), and zero <code>thiếuPartition</code>; Station 4 should reach <code>điểmKhungTrảLời=10/10</code> with zero Kafka 4.x default errors and zero CV red flags.</p>
</div>

<h3>4. Lab 10 Grading Rubric (10.0 Points Total)</h3>
<p>Grade your work objectively (or run a peer mock-interview review with a teammate) using this 10-point rubric covering all four Lab 10 stations (8.0 points) plus Project Milestone 10 (2.0 points):</p>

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
      <td><strong>Station 1 — Tool Selection &amp; TCO (10.1)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 1: Right broker chosen for all 4 workloads (Redis/BullMQ on 1 VPS, Kafka/Pulsar for 4-team 14-day replay, RabbitMQ for wildcard/priority, SQS for AWS serverless), rejects Redis <code>MAXLEN</code> for audit, includes on-call hours in TCO.</td>
    </tr>
    <tr>
      <td><strong>Station 2 — Production Incident Defense (10.2)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 2: <code>maxPollRecords</code> safe under 900 ms slowdown (0 evictions), 6 consumers for 6 partitions, Cooperative Sticky / KIP-848 (0 whole-group pauses), DLT enabled, offset-progress liveness, <code>acks=all</code> + <code>RF=3 / min.insync=2</code> + <code>unclean=false</code>, fine-grained/salted keys.</td>
    </tr>
    <tr>
      <td><strong>Station 3 — Whiteboard Design &amp; Sizing (10.3)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 3: Priority lanes + dedup for Notifications, Hybrid Fan-out for News Feed, Telemetry vs Transactional split (short GPS retention + <code>driver_id</code>/<code>trip_id</code>), and <code>&gt;= 15</code> partitions divisible by 3 brokers.</td>
    </tr>
    <tr>
      <td><strong>Station 4 — Interview Mastery &amp; Honest STAR (10.4)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 4: Complete 4-step answer framework (10/10), zero Kafka 4.x default myths, zero CV exaggeration, real measured numbers and mini Kafka-like project proof included.</td>
    </tr>
    <tr>
      <td><strong>Project Milestone 10 — Real Redis/Disk/PG Suite &amp; Repo Tag</strong></td>
      <td>2.0</td>
      <td><code>03-moc-10-tich-hop-that.ts</code> passes <code>6/6 ĐẠT</code> in <code>safe</code> mode, fails <code>0/6</code> in <code>unsafe</code> mode, catches <code>MUTATION=M1_REDIS_TRIM_AND_NO_DEDUP</code> (<code>4/6</code>), plus ADR matrix, 1-page whiteboard/incident sheets, STAR interview sheet, and proof logs tagged <code>milestone-10</code>.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Project Milestone 10 — Technology Selection Matrix &amp; Honest Interview Story</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a>, we scheduled <strong>Project Milestone 10</strong> right here: <em>write your technology selection matrix (Kafka vs RabbitMQ/Redis/SQS/Pulsar) and finalize your honest interview story</em> — bridging your Chapter 1–9 engineering artifacts into the final Capstone in <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Chapter 11</a> and your upcoming backend interviews.</p>

<p><strong>What Milestone 10 means for each suggested course project topic (registered in Lesson 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Course project topic (Lesson 0.8)</th>
      <th>Technology Selection ADR (10.1 &amp; 10.3)</th>
      <th>Incident Sheet &amp; STAR Interview Story (10.2 &amp; 10.4)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Event-driven LabFlow (default)</strong></td>
      <td>ADR comparing Redis/BullMQ (Stage 1 campus MVP on 1 VPS) vs Kafka (Stage 2 multi-campus: Booking + Notify + IoT + Billing + 14-day Audit replay); whiteboard sizing sheet with explicit assumptions</td>
      <td>1-page War-Room sheet for exam-week lag spike + hot room key; 2-minute STAR story citing real Redis <code>MAXLEN</code> trim loss (55/80), PG Outbox dedup (8 blocked), and mini disk <code>.log</code>/<code>.index</code> proof</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (E-commerce)</strong></td>
      <td>ADR explaining why Checkout &rarr; Inventory &rarr; Payment &rarr; Analytics uses Kafka (replay + 4 consumer groups) while one-off invoice PDF generation stays on a simple job queue; separate <code>orders.critical</code> vs <code>promo.emails</code></td>
      <td>Incident sheet for flash-sale <code>hot seller_id</code> salting + <code>acks=all / min.insync=2</code> payment durability; STAR story showing zero double charges under 8 re-deliveries in PostgreSQL</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Mini ride-hailing)</strong></td>
      <td>ADR splitting GPS telemetry (short 1–2 h retention, <code>driver_id</code> key, LZ4) from Trip Lifecycle (<code>trip_id</code>, <code>acks=all</code>, Outbox); explicit comparison against RabbitMQ and SQS FIFO</td>
      <td>Incident sheet for GPS burst blocking trip fare calculation and offset-progress liveness; STAR story defending why 7-day GPS retention wastes terabytes of broker SSD</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Wallet &amp; reconciliation)</strong></td>
      <td>ADR defending Kafka + PostgreSQL Outbox + idempotent ledger over Redis Streams (proving silent <code>MAXLEN</code> trim is unacceptable for financial audit) and comparing against Pulsar</td>
      <td>Incident sheet proving why <code>acks=1</code> and <code>unclean.leader.election.enable=true</code> break ledger reconciliation; STAR story clarifying the hard boundary of Kafka EOS</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Student community feed)</strong></td>
      <td>ADR for a small CampusPulse deployment using PostgreSQL and Redis, with explicit replay or throughput criteria for adopting Kafka</td>
      <td>Use an incident you investigated or a lab failure you reproduced. Fill in “I observed [symptom], traced it to [cause] and verified [fix] with [test result].”</td>
    </tr>
    <tr>
      <td><strong>6. Self-chosen topic</strong></td>
      <td>5-system comparison matrix (Kafka, RabbitMQ, Redis Streams, Pulsar, SQS) + 60-second whiteboard sizing sheet for your domain</td>
      <td>4-incident triage table + 3 STAR stories backed by your own measured test outputs and <code>/projects</code> Kafka-like repo link</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Architecture Decision Record (ADR)</span><span class="lz-v"><code>docs/adr-010-messaging-choice.md</code>: explicit comparison of Kafka vs RabbitMQ vs Redis Streams vs Pulsar vs SQS for your domain, including TCO (infra + engineer on-call hours) and clear "when NOT to use Kafka" triggers.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Whiteboard &amp; War-Room 1-Pagers</span><span class="lz-v"><code>docs/milestone-10-whiteboard-and-triage.md</code>: 60-second throughput/disk/partition sizing math with explicit average vs. peak assumptions (e.g., GPS avg <code>25,000 msg/s</code>, peak <code>50,000 msg/s</code> &rarr; <code>0.075 TiB/h</code> at RF=3) + 5-minute CLI triage tree for Lag/Rebalance, <code>acks=1</code>/Unclean Election, and Hot Partition.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Real Integration Verification Suite</span><span class="lz-v"><code>chay/kafka-10-5-lab/03-moc-10-tich-hop-that.ts</code> runs REAL Redis 8.2.2 (port <code>20046</code>), REAL disk <code>.log</code>/<code>.index</code> + CRC replay (<code>tmp/</code>), and REAL PostgreSQL 14 Outbox + <code>UNIQUE</code> dedup (port <code>20047</code>) across <code>safe</code>, <code>unsafe</code>, and <code>MUTATION</code> modes.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Honest STAR Interview Packet &amp; Tag</span><span class="lz-v"><code>docs/milestone-10-interview-star.md</code> (3 honest STAR stories + top-10 rapid-fire answers in the 4-step framework + mini Kafka-like <code>/projects</code> link) + <code>docs/milestone-10-proof.txt</code>, tagged <code>milestone-10</code>.</span></div>
</div>

<p><strong>Real End-to-End Verification Script — <code>chay/kafka-10-5-lab/03-moc-10-tich-hop-that.ts</code></strong> <em>(requires <code>cong-cu/redis-tam.mjs</code> and <code>cong-cu/pg-tam.mjs</code> set up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>, plus local <code>redis-server</code>, <code>ioredis</code>, and PostgreSQL 14; runs directly as TypeScript on Node 22.18+/26+, deletes temporary log files, and shuts down both temporary servers cleanly in <code>finally</code>)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt of chay/kafka-10-5-lab/03-moc-10-tich-hop-that.ts</span>
<span class="tok-comment">// Runs REAL Redis 8.2.2 (127.0.0.1:20046), REAL disk .log/.index + SHA-256 CRC replay,</span>
<span class="tok-comment">// REAL PostgreSQL 14 (127.0.0.1:20047) Outbox + UNIQUE dedup, plus 3 simulated Chapter 10 gates.</span>
<span class="tok-comment">// Modes: MODE=safe|unsafe and MUTATION=none|M1_REDIS_TRIM_AND_NO_DEDUP|M2_ACKS1_AND_HOT_KEY|M3_SINGLE_LANE_AND_BLUFF</span>
const cfg = {
  rejectRedisTrimForAudit: SAFE &amp;&amp; MUTATION !== 'M1_REDIS_TRIM_AND_NO_DEDUP',
  enableDiskReplayProof: SAFE,
  enablePgIdempotentDedup: SAFE &amp;&amp; MUTATION !== 'M1_REDIS_TRIM_AND_NO_DEDUP',
  hardenedIncidentDefense: SAFE &amp;&amp; MUTATION !== 'M2_ACKS1_AND_HOT_KEY',
  cleanWhiteboardDesign: SAFE &amp;&amp; MUTATION !== 'M3_SINGLE_LANE_AND_BLUFF',
  honestInterviewKit: SAFE &amp;&amp; MUTATION !== 'M3_SINGLE_LANE_AND_BLUFF',
};
<span class="tok-comment">// 1) REAL Redis XADD MAXLEN 25 on 80 audit events -&gt; measures 55 silently trimmed vs 0 lost on disk log</span>
<span class="tok-comment">// 2) REAL disk append-only 3-partition .log + sparse .index -&gt; seeks offset 10, verifies CRC &amp; 2 consumer groups</span>
<span class="tok-comment">// 3) REAL PostgreSQL 14 Outbox (30 rows) + 38 deliveries (8 duplicates) -&gt; UNIQUE blocks all 8 double charges</span>
<span class="tok-comment">// 4-6) [SIMULATED] Verifies Incident Defense, Whiteboard Sizing/Split, and 4-step Interview + Honest STAR kit.</span></code></pre>

<p>Real run output of <code>node chay/kafka-10-5-lab/03-moc-10-tich-hop-that.ts</code> (<code>MODE=safe | MUTATION=none</code>, measured on the authoring machine: <code>macOS arm64, Node v26.8.1, Redis 8.2.2, PostgreSQL 14.19</code> — local server startup timings vary on your machine, while the counts are deterministic):</p>
<div class="out">[CHẠY THẬT Redis 8.2.2 + Đĩa .log/.index + PostgreSQL 14 | MÔ PHỎNG Sự cố/System Design/Phỏng vấn]
=== Mốc dự án 10 (MODE=safe | MUTATION=none | REDIS=20046 | PG=20047) ===
[PASS] 1. Redis Streams thật (MAXLEN=25) vs Audit Disk Log (10.1) -&gt; produced=80 | redisKept=25 | redisTrimmed=55 | auditEngine=disk_log_kafka | auditLost=0
[PASS] 2. Mini Kafka-like ghi đĩa thật (.log/.index + CRC + Replay) (10.4) -&gt; partitions=3(LEO=14/20/26) | totalLogBytes=4191B | p0SeekByte=692 | replayedOk=4 | crcErr=0 | lag(notify=0,audit=40)
[PASS] 3. PostgreSQL 14 thật — Outbox + Idempotent UNIQUE chặn trùng (10.2/10.3) -&gt; outbox=30 | deliveries=38(8dup) | committedRows=30 | dupBlocked=8 | doubleCharges=0 | ledgerVnd=1500000
[PASS] 4. [MÔ PHỎNG] Phòng thủ 4 sự cố kinh điển (Rebalance/acks=1/Hot Key) (10.2) -&gt; rebalanceStorms=0 | silentLossAcks1=0 | hotBrokerCrash=0
[PASS] 5. [MÔ PHỎNG] Bảng trắng System Design (Thông báo/Feed/Đặt xe/18P) (10.3) -&gt; otpSlaBreach=0/60 | feedSkew=1.22x | gpsBlockingTrips=0 | notifPartitions=18
[PASS] 6. [MÔ PHỎNG] Khung trả lời 4 bước, Mặc định Kafka 4.x &amp; STAR (10.4) -&gt; rubricScore=10/10 | kafka4DefaultMyths=0 | cvRedFlags=0
KẾT QUẢ MỐC 10: 6/6 ĐẠT</div>

<p>Now run the exact same suite with <code>MODE=unsafe</code> to see all six gates fail (<code>0/6</code> — including <code>55</code> audit records silently trimmed by Redis <code>MAXLEN</code> and <code>8</code> duplicate charges inflating the real PostgreSQL ledger from <code>1,500,000 VND</code> to <code>1,900,000 VND</code>):</p>
<div class="out">[CHẠY THẬT Redis 8.2.2 + Đĩa .log/.index + PostgreSQL 14 | MÔ PHỎNG Sự cố/System Design/Phỏng vấn]
=== Mốc dự án 10 (MODE=unsafe | MUTATION=none | REDIS=20046 | PG=20047) ===
[FAIL] 1. Redis Streams thật (MAXLEN=25) vs Audit Disk Log (10.1) -&gt; produced=80 | redisKept=25 | redisTrimmed=55 | auditEngine=redis_maxlen | auditLost=55
[FAIL] 2. Mini Kafka-like ghi đĩa thật (.log/.index + CRC + Replay) (10.4) -&gt; partitions=3(LEO=14/20/26) | totalLogBytes=4191B | p0SeekByte=-1 | replayedOk=0 | crcErr=0 | lag(notify=0,audit=40)
[FAIL] 3. PostgreSQL 14 thật — Outbox + Idempotent UNIQUE chặn trùng (10.2/10.3) -&gt; outbox=30 | deliveries=38(8dup) | committedRows=38 | dupBlocked=0 | doubleCharges=8 | ledgerVnd=1900000
[FAIL] 4. [MÔ PHỎNG] Phòng thủ 4 sự cố kinh điển (Rebalance/acks=1/Hot Key) (10.2) -&gt; rebalanceStorms=4 | silentLossAcks1=9 | hotBrokerCrash=1
[FAIL] 5. [MÔ PHỎNG] Bảng trắng System Design (Thông báo/Feed/Đặt xe/18P) (10.3) -&gt; otpSlaBreach=60/60 | feedSkew=7.40x | gpsBlockingTrips=18 | notifPartitions=6
[FAIL] 6. [MÔ PHỎNG] Khung trả lời 4 bước, Mặc định Kafka 4.x &amp; STAR (10.4) -&gt; rubricScore=3/10 | kafka4DefaultMyths=4 | cvRedFlags=1
KẾT QUẢ MỐC 10: 0/6 ĐẠT</div>

<p>Finally, run a <strong>mutation test</strong> (<code>MODE=safe MUTATION=M1_REDIS_TRIM_AND_NO_DEDUP</code>) simulating a rushed PR that routes audit events to bounded Redis Streams and drops the PostgreSQL <code>UNIQUE</code> constraint — your suite immediately catches both regressions on real engines (<code>4/6</code>):</p>
<div class="out">[CHẠY THẬT Redis 8.2.2 + Đĩa .log/.index + PostgreSQL 14 | MÔ PHỎNG Sự cố/System Design/Phỏng vấn]
=== Mốc dự án 10 (MODE=safe | MUTATION=M1_REDIS_TRIM_AND_NO_DEDUP | REDIS=20046 | PG=20047) ===
[FAIL] 1. Redis Streams thật (MAXLEN=25) vs Audit Disk Log (10.1) -&gt; produced=80 | redisKept=25 | redisTrimmed=55 | auditEngine=redis_maxlen | auditLost=55
[PASS] 2. Mini Kafka-like ghi đĩa thật (.log/.index + CRC + Replay) (10.4) -&gt; partitions=3(LEO=14/20/26) | totalLogBytes=4191B | p0SeekByte=692 | replayedOk=4 | crcErr=0 | lag(notify=0,audit=40)
[FAIL] 3. PostgreSQL 14 thật — Outbox + Idempotent UNIQUE chặn trùng (10.2/10.3) -&gt; outbox=30 | deliveries=38(8dup) | committedRows=38 | dupBlocked=0 | doubleCharges=8 | ledgerVnd=1900000
[PASS] 4. [MÔ PHỎNG] Phòng thủ 4 sự cố kinh điển (Rebalance/acks=1/Hot Key) (10.2) -&gt; rebalanceStorms=0 | silentLossAcks1=0 | hotBrokerCrash=0
[PASS] 5. [MÔ PHỎNG] Bảng trắng System Design (Thông báo/Feed/Đặt xe/18P) (10.3) -&gt; otpSlaBreach=0/60 | feedSkew=1.22x | gpsBlockingTrips=0 | notifPartitions=18
[PASS] 6. [MÔ PHỎNG] Khung trả lời 4 bước, Mặc định Kafka 4.x &amp; STAR (10.4) -&gt; rubricScore=10/10 | kafka4DefaultMyths=0 | cvRedFlags=0
KẾT QUẢ MỐC 10: 4/6 ĐẠT</div>

<div class="callout ok">
  <p><strong>🎯 Done when (Project Milestone 10)</strong></p>
  <ul>
    <li>Your edited <code>01-khoi-dau-lab-10.mjs</code> prints <code>4/4 kiểm tra ĐẠT</code> with every failure counter at <code>0</code>.</li>
    <li><code>03-moc-10-tich-hop-that.ts</code> proves <code>6/6 ĐẠT</code> (safe), <code>0/6 ĐẠT</code> (unsafe), and <code>4/6 ĐẠT</code> (mutation) against real Redis 8.2.2, disk <code>.log</code>/<code>.index</code>, and PostgreSQL 14.</li>
    <li>Your repository includes <code>docs/adr-010-messaging-choice.md</code>, <code>docs/milestone-10-whiteboard-and-triage.md</code>, <code>docs/milestone-10-interview-star.md</code>, and <code>docs/milestone-10-proof.txt</code>, tagged <code>milestone-10</code>.</li>
  </ul>
</div>

<h3>6. Classic Traps, "What If…" Reflexes, Real-World Evidence &amp; Attacker Angle</h3>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Drawing Kafka on every whiteboard and comparing only broker RAM/CPU while ignoring on-call TCO.</strong> Putting a 3-broker Kafka cluster on a small server or choosing Kafka when one team only needs a simple priority job queue tells an experienced interviewer you pick tools by hype. Always ask three questions first: <em>How many independent consumer groups read the same stream? Do we need historical replay? Who is on call at 3 AM?</em></p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Panic-scaling consumer pods past partition count or flipping <code>unclean.leader.election.enable=true</code> during an outage.</strong> On a 6-partition topic, scaling from 6 to 10 consumers adds 4 completely idle pods while triggering another rebalance. Worse, flipping <code>unclean.leader.election.enable=true</code> at 3 AM when the leader dies lets an out-of-sync follower overwrite committed offsets, permanently erasing acknowledged financial events (as simulated in Station 2 and Lesson 10.2).</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Quoting outdated Kafka 2.x defaults or exaggerating cluster scale on a student CV.</strong> Interviewers quickly spot candidates who still claim Kafka 4.x requires ZooKeeper, that <code>linger.ms</code> defaults to 0 (it changed to <code>5</code> in Kafka 4.0 under KIP-1030), or that Kafka's <code>exactly_once</code> guarantees an external email/SMS API fires once. Even worse is inflating a local Docker lab into "operated a high-traffic Kafka cluster" — one follow-up about real broker metrics or JVM tuning exposes the bluff immediately.</p>
</div>

<p><strong>Four "What if…" curveballs interviewers and production outages love to throw:</strong></p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">What if #1</span>
    <span class="lz-t">Interviewer cuts your budget to 1 VPS?</span>
    <span class="lz-d">Drop Kafka immediately without defensiveness. Propose PostgreSQL + transactional Outbox + Redis/BullMQ (or managed SQS on cloud), and state the exact growth trigger (multiple independent reader teams, replay requirement, sustained high throughput) when you would migrate to Kafka.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if #2</span>
    <span class="lz-t">Notification traffic triples overnight?</span>
    <span class="lz-d">If <code>notificationPartitions=18</code> already handles 18,000 msg/s and traffic hits 45,000 msg/s, first check if consumer processing time can shrink (batch DB writes, async HTTP) before adding partitions — because increasing partition count remaps <code>murmur2(key) % P</code> and can break temporary ordering per user key.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if #3</span>
    <span class="lz-t">A single VIP partner causes 70% of traffic?</span>
    <span class="lz-d">Adding more consumers cannot relieve one hot partition. Isolate the VIP onto a dedicated topic or apply key salting (e.g., <code>vipId#0..5</code>) while documenting the trade-off: ordering now holds per salt bucket rather than globally across the VIP.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if #4</span>
    <span class="lz-t">You forget a Kafka config name mid-interview?</span>
    <span class="lz-d">Never bluff a fake flag name. Explain the exact mechanism (e.g., "the consumer heartbeat vs max poll processing window that kicks a slow consumer out of the group, default 5 minutes"), state that you verify exact parameter names in official Apache Kafka docs, and move to the trade-off (see <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">Interview Prep 8.4</a>).</span>
  </div>
</div>

<p><strong>Real-world production evidence:</strong> Both official Cloudflare engineering posts remain your strongest real-world citations in Chapter 10 discussions: (1) on <strong>19/07/2022</strong> (<em>Using Apache Kafka to process 1 trillion inter-service messages</em>), Cloudflare explained why operating 14 isolated Kafka clusters (~330 nodes since 2014) and enforcing one Protobuf type per topic on Messagebus contains blast radius; and (2) on <strong>24/01/2023</strong> (<em>Intelligent, automatic restarts for unhealthy Kafka consumers</em>), Cloudflare demonstrated why connection-based Kubernetes liveness checks fail on stuck consumers and must be replaced with committed-offset / lag progress checks.</p>

<div class="note-ct">
  <p><strong>Connect your ADR to your own STAR story</strong></p>
  <ul>
    <li><strong>State the constraint.</strong> Describe the workload you measured and explain which requirement would change your choice of messaging system.</li>
    <li><strong>Use an incident from your own work.</strong> Fill in “During [project or lab], [failure] affected [workflow]. My task was [goal]. I used [trace or test] to find [cause] and changed [code or configuration]. On the next run, [measured result].”</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>🕵️ Attacker Angle (2 Hypothetical Scenarios — when architecture shortcuts become security incidents)</strong></p>
  <ul>
    <li><strong>Hypothetical Scenario A — Public Webhook Fan-out &amp; Hot-Key Broker Exhaustion DoS:</strong> A team puts an unthrottled public webhook straight into a shared Kafka topic keyed by <code>tenant_id</code> and fans out notifications synchronously. An attacker registers one free tenant and replays huge malformed JSON payloads: one hot partition fills Broker 1's disk (triggering collateral URP on healthy tenants' partitions), poison records loop in consumers without a DLT, and downstream SMS/email quotas burn out. <strong>Defense:</strong> enforce per-IP/per-tenant rate limits and payload size caps at the API edge, validate schemas before producing, route poison records to a DLT with max retry bounds, isolate urgent OTP topics, and alert on broker disk &lt;= 80%.</li>
    <li><strong>Hypothetical Scenario B — Over-engineered Self-Managed Broker Left Without Auth/Encryption:</strong> A small team rushes to self-host Kafka on cloud VMs without on-call security capacity ("Resume-Driven Development"), leaves a broker port open on <code>PLAINTEXT</code> without ACLs and reuses one credential across dev and prod. An attacker scans the subnet, reads customer PII directly from offset 0, and injects fake payment-confirmed events. <strong>Defense:</strong> do not self-host Kafka until you can operate TLS/SASL/ACL hygiene (or pick Managed SQS/Managed Kafka with private VPC networking), enforce <code>SASL_SSL</code> + fail-closed ACLs, and isolate dev/prod credentials strictly.</li>
  </ul>
</div>

<h3>How Companies Do It in Production</h3>
<ul>
  <li><strong>Written ADRs before provisioning any cluster:</strong> Engineering teams write a 1–2 page Architecture Decision Record (ADR) comparing Kafka, RabbitMQ, Redis Streams, Pulsar, and managed queues with explicit TCO (cloud bill + engineer on-call hours), topic ownership, and exit criteria before creating a Terraform PR.</li>
  <li><strong>Schema review + GitOps guardrails:</strong> Topics are never created ad-hoc (<code>auto.create.topics.enable=false</code>); CI policy checks reject <code>acks=1</code> on transactional topics, forbid <code>unclean.leader.election.enable=true</code>, and enforce backward-compatible schema changes in Schema Registry.</li>
  <li><strong>GameDays &amp; CI Testcontainers drills:</strong> Rather than discovering rebalance storms or poison pills at 3 AM, teams run periodic staging fault-injection drills and verify consumer idempotency + DLT routing automatically in CI with Testcontainers (full SRE on-call practices will be covered in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> and <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>).</li>
  <li><strong>Evidence-driven hiring interviews:</strong> Interviewers at outsourcing and product companies alike prefer candidates who walk through one small, honest, well-tested repository (such as a mini Kafka-like project from <code>/projects</code> or Capstone Chapter 11) with real failure metrics over candidates reciting textbook buzzwords (queue interview prep will also be covered in <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Background Jobs 9.4</a>).</li>
</ul>

<h3>What Interviewers Will Ask</h3>
<ol>
  <li><strong>Intern / Fresher — "Your university project LabFlow runs on one small server. Why didn't you put Apache Kafka on it, and when would you add Kafka?"</strong><br>
    <em>Model answer:</em> On a single small server serving low traffic with one background worker, a 3-broker Kafka cluster wastes RAM and engineer ops time while Redis/BullMQ or PostgreSQL Outbox solves the job cleanly. I would introduce Kafka when multiple independent consumer teams need the same event stream, when historical replay (days/weeks) is required, or when sustained throughput outgrows single-node queues.<br>
    <em>Follow-up "why":</em> "Why not just use Redis Streams for a 14-day financial audit log?" &rarr; Because Redis stores streams in RAM; bounding memory with <code>MAXLEN</code> silently trims older audit records by default (the Milestone 10 run on real Redis 8.2.2 trims 55/80). Redis 8.2's <code>ACKED</code> option keeps unread entries, but then 14 days of audit data has to fit in RAM.<br>
    <em>Common mistake:</em> Answering "Kafka is always faster and more modern so every microservice project should use it."</li>
  <li><strong>Junior — "At 2 AM, consumer lag on our 6-partition payment topic spikes and pods keep rebalancing. A teammate suggests scaling to 12 pods and turning on <code>unclean.leader.election.enable=true</code>. What do you say?"</strong><br>
    <em>Model answer:</em> Stop both actions immediately. Scaling beyond 6 pods leaves 6 idle pods while triggering yet another rebalance, and <code>unclean.leader.election.enable=true</code> risks silently erasing committed payment records. Instead, check per-partition lag and logs for a slow downstream call or poison record, lower <code>max.poll.records</code> so batch time stays below <code>max.poll.interval.ms</code>, use Cooperative Sticky (or KIP-848), and route poison records to a DLT.<br>
    <em>Follow-up "why":</em> "What if Kubernetes shows all 6 pods as <code>Running / Ready</code> while lag keeps climbing?" &rarr; Cite Cloudflare's 24/01/2023 post: replace shallow TCP/broker-ping liveness probes with offset-progress checks.<br>
    <em>Common mistake:</em> Blindly raising <code>max.poll.interval.ms</code> to 30 minutes without fixing the slow call or poison pill.</li>
  <li><strong>Mid (1–2 years) — "Design a Notification + Ride-Tracking pipeline with Kafka on the whiteboard: how do you size partitions and prevent marketing or GPS traffic from starving critical events?"</strong><br>
    <em>Model answer:</em> Never mix priority classes or telemetry with transactions in one topic. Split <code>notif.critical</code> (OTP) from <code>notif.marketing</code>, and split <code>ride.driver.locations</code> (short 1–2 h retention, key <code>driver_id</code>, LZ4) from <code>ride.trip.lifecycle</code> (7-day retention, key <code>trip_id</code>, <code>acks=all</code>, <code>min.insync.replicas=2</code>, Outbox + idempotent ledger). Size partitions using <code>max(ceil(Peak/ProducerP), ceil(Peak/ConsumerC))</code> rounded to a multiple of broker count — e.g., 15,000 msg/s at 1,000 msg/s per consumer across 3 brokers needs 18 partitions.<br>
    <em>Follow-up "why":</em> "Why can't we just use Kafka's built-in priority queue or key GPS by <code>city_id</code>?" &rarr; Kafka is an append-only log with no per-message priority queue, and <code>city_id</code> concentrates 70%+ of traffic into one hot partition.<br>
    <em>Common mistake:</em> Drawing a single Kafka box without stating payload size, retention, RF=3 disk math, or partition key.</li>
  <li><strong>Senior (3+ years) — "Walk me through the limits of Kafka's Exactly-Once Semantics (EOS) and how you prove end-to-end correctness when writing to PostgreSQL and calling an external SMS gateway."</strong><br>
    <em>Model answer:</em> Kafka's transactional producer (<code>transactional.id</code>) plus <code>isolation.level=read_committed</code> provides EOS strictly inside the Kafka-to-Kafka read-process-write boundary. The moment a consumer updates PostgreSQL or calls an external SMS API, we cannot share a single atomic transaction with Kafka. We guarantee end-to-end safety with At-Least-Once delivery + manual offset commit after work + PostgreSQL Outbox on the write side + a <code>UNIQUE(event_id)</code> dedup table committed inside the same PostgreSQL transaction (plus provider idempotency keys for SMS).<br>
    <em>Follow-up "why":</em> "What changes in Apache Kafka 4.x compared to older Kafka 2.x/3.x tutorials?" &rarr; Kafka 4.0 (March 2025) removed ZooKeeper entirely (KRaft only), made the KIP-848 consumer protocol generally available as an opt-in for Java consumers, and changed producer <code>linger.ms</code> default from 0 to <code>5</code> (KIP-1030), while <code>acks=all</code> + <code>enable.idempotence=true</code> has been the Java producer default since 3.0.<br>
    <em>Common mistake:</em> Claiming "turning on <code>enable.idempotence=true</code> gives end-to-end exactly-once across databases and third-party APIs."</li>
</ol>

<h3>✅ Reference Solution (Read Only After Completing Your Attempt)</h3>
<p>Complete your own edits in <code>01-khoi-dau-lab-10.mjs</code> before reading below! Here is the reference solution in <code>chay/kafka-10-5-lab/02-loi-giai-lab-10.mjs</code>, its real execution output, and three production-ready templates for your Milestone 10 repository:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt of chay/kafka-10-5-lab/02-loi-giai-lab-10.mjs (4 fixed TODO builders)</span>
function buildToolSelectionDecisions() {
  return {
    singleVpsPortal: 'redis_bullmq',
    multiTeamAudit14dReplay: 'kafka',
    complexRoutingPriorityNoReplay: 'rabbitmq',
    awsServerlessBurstWebhook: 'sqs',
    acceptRedisMaxlenTrimForAudit: false,
    includeOnCallHoursInTco: true,
  };
}

function buildIncidentDefensePlan() {
  return {
    maxPollRecords: 50,
    scaleConsumersFor6Partitions: 6,
    partitionAssignor: 'cooperative_sticky',
    enableDltForPoisonPill: true,
    livenessCheckMode: 'offset_progress',
    replicationFactor: 3,
    producerAcks: 'all',
    minInsyncReplicas: 2,
    uncleanLeaderElectionEnable: false,
    partitionKeyStrategy: 'entity_id_or_salted',
  };
}

function buildSystemDesignBlueprint() {
  return {
    separatePriorityTopics: true,
    idempotentDedupEnabled: true,
    feedStrategy: 'hybrid_fanout',
    celebrityThreshold: 10000,
    splitTelemetryAndTransactional: true,
    gpsRetentionHours: 2,
    tripAcksAllAndOutbox: true,
    gpsPartitionKey: 'driver_id',
    tripPartitionKey: 'trip_id',
    notificationPartitions: 18,
  };
}

function buildInterviewReadinessKit() {
  return {
    answerStructureSteps: ['analogy', 'internal_mechanism', 'failure_mode', 'config_and_tradeoff'],
    lingerMsDefaultInKafka4: 5,
    zookeeperRequiredInKafka4: false,
    eosCoversExternalEmail: false,
    increasingPartitionsKeepsKeyMapping: false,
    exaggeratedProductionScale: false,
    hasRealMeasuredNumbers: true,
    hasMiniKafkaLikeProof: true,
  };
}</code></pre>

<p>Real run output of <code>node chay/kafka-10-5-lab/02-loi-giai-lab-10.mjs</code> (measured on the authoring machine: <code>macOS arm64, Node v22.23.3</code>):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 10 (LỜI GIẢI THAM KHẢO — Ticket LF-1001) ===
[PASS] 1. Chọn công cụ &amp; TCO cho 4 tải thực tế (10.1) -&gt; sai1Vps=0 | mấtReplay4Nhóm=0 | saiRoutingƯuTiên=0 | saiServerlessAws=0 | tinNhầmRedisMaxlenAudit=0 | quênGiờTrựcTco=0
[PASS] 2. Phòng thủ 4 sự cố production kinh điển (10.2) -&gt; bịĐuổiKhỏiNhóm=0 | dừngCảNhóm=0 | podNgồiChơi=0 | kẹtTinĐộc=0 | zombieMùLiveness=0 | mấtTiềnAcks1=0 | mấtUnclean=0 | sậpĐĩaPartitionNóng=0
[PASS] 3. Bản thiết kế bảng trắng &amp; định cỡ 60 giây (10.3) -&gt; otpTrễ=0 | otpGửiTrùng=0 | lệchFanoutCeleb=0 | gộpGpsVàTrip=0 | đĩaGpsTiB=0.15(phí=0) | thiếuPartition=0
[PASS] 4. Khung trả lời, bẫy Kafka 4.x &amp; STAR trung thực (10.4) -&gt; điểmKhungTrảLời=10/10 | saiMặcĐịnhKafka4=0 | bẫyNóiQuáCV=0 | thiếuBằngChứng=0
TỔNG KẾT: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 10 = 10.0)</div>

<p><strong>Milestone 10 Blueprint 1 — Architecture Decision Record Template (<code>docs/adr-010-messaging-choice.md</code>)</strong>:</p>
<pre><code class="language-text"># ADR-010: Messaging Backbone Selection for LabFlow (Stage 1 vs Stage 2)
Status: Accepted | Owner: Backend Platform Team

1. Context &amp; Constraints
   - Stage 1 (Campus MVP): 1 VPS, ~30 req/s, 1 email/notification worker, 0 dedicated SREs.
   - Stage 2 (Multi-Campus): 4 independent consumer groups (Notify, Billing, Analytics, 14-day Audit),
     peak 15,000 notif/s + telemetry avg 25,000 msg/s (peak 50,000 msg/s; 256 B, RF=3, 1.2x overhead ~ 0.075 TiB/h),
     strict no-loss on fee/booking transitions.

2. Options Evaluated (Including Infrastructure + Engineer On-Call TCO)
   - Redis Streams / BullMQ: Chosen for Stage 1 (zero extra broker ops; bounded RAM unacceptable for 14-day audit).
   - RabbitMQ: Best for complex wildcard routing + per-message priority; rejected for Stage 2 replay audit (ACK deletes).
   - Amazon SQS: Best for zero-ops AWS serverless bursts; fan-out to 4 teams requires SNS + 4 queues without replay.
   - Apache Kafka 4.x (KRaft) / Pulsar: Chosen for Stage 2 multi-group disk log + replay; Kafka selected for ecosystem maturity.

3. Guardrails &amp; Exit Criteria
   - Separate priority topics (notif.critical vs notif.marketing) and split Telemetry (2 h ~ 0.15 TiB vs 168 h ~ 12.6 TiB) vs Transactional (7-14 d).
   - Enforce RF=3, min.insync.replicas=2, acks=all, unclean.leader.election.enable=false, DLT, and PostgreSQL Outbox + UNIQUE dedup.</code></pre>

<p><strong>Milestone 10 Blueprint 2 — Kafka 4.x War-Room 5-Minute Triage &amp; Topic Creation Commands</strong> <em>(not executed in this lesson; equivalent invariants already ran in <code>02-loi-giai-lab-10.mjs</code> and <code>03-moc-10-tich-hop-that.ts</code> above. Note: <code>--replication-factor 3</code> and <code>--config min.insync.replicas=2</code> require a <strong>staging/production Kafka 4.x KRaft cluster with &ge; 3 brokers</strong>; if you test these commands on the <strong>1-node KRaft container from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a></strong>, <code>--replication-factor 3</code> will fail with <code>InvalidReplicationFactorException</code> — change to <code>--replication-factor 1</code> and omit <code>--config min.insync.replicas=2</code>)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1) Split priority &amp; telemetry topics cleanly (staging/production Kafka 4.x KRaft cluster with &gt;= 3 brokers)</span>
<span class="tok-comment">#    On the 1-node local cluster from Lesson 0.2: switch to --replication-factor 1 and drop --config min.insync.replicas=2</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create --topic notif.critical.v1 --partitions 18 --replication-factor 3 --config min.insync.replicas=2 --config retention.ms=259200000
kafka-topics.sh --bootstrap-server localhost:9092 --create --topic ride.driver.locations.v1 --partitions 24 --replication-factor 3 --config retention.ms=7200000 --config compression.type=lz4

<span class="tok-comment"># 2) 5-minute War-Room triage: URP -&gt; broker disk skew -&gt; per-partition lag -&gt; durability guardrails</span>
kafka-topics.sh --bootstrap-server localhost:9092 --describe --under-replicated-partitions
kafka-log-dirs.sh --bootstrap-server localhost:9092 --describe --topic-list notif.critical.v1
kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group notif-critical-workers
kafka-configs.sh --bootstrap-server localhost:9092 --describe --entity-type topics --entity-name notif.critical.v1</code></pre>

<p><strong>Milestone 10 Blueprint 3 — Production-Hardened Node.js (KafkaJS) &amp; Spring Boot Consumer Snippets</strong> <em>(not executed in this lesson — requires a real Kafka broker and client libraries; use <code>@confluentinc/kafka-javascript</code> for new Node.js services)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Node.js (TypeScript / KafkaJS): manual commit (offset + 1) AFTER PostgreSQL UNIQUE dedup + graceful SIGTERM</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-notif-critical', brokers: (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(',') });
const consumer = kafka.consumer({ groupId: 'notif-critical-workers', sessionTimeout: 45000, heartbeatInterval: 3000 });

export async function startCriticalConsumer(dedupAndSend: (eventId: string, body: string) =&gt; Promise&lt;void&gt;) {
  await consumer.connect();
  await consumer.subscribe({ topic: 'notif.critical.v1', fromBeginning: false });
  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ topic, partition, message }) =&gt; {
      const eventId = message.headers?.['x-event-id']?.toString() ?? [topic, partition, message.offset].join('-');
      await dedupAndSend(eventId, message.value?.toString() ?? '');
      await consumer.commitOffsets([{ topic, partition, offset: (BigInt(message.offset) + 1n).toString() }]);
    },
  });
  process.once('SIGTERM', async () =&gt; { await consumer.disconnect(); });
}</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot (application.yml): safe poll sizing + Cooperative Sticky (classic) + manual ACK + Kafka 4.x durability</span>
spring:
  kafka:
    bootstrap-servers: &#36;{KAFKA_BROKERS:localhost:9092}
    producer:
      acks: all
      compression-type: lz4
      properties:
        enable.idempotence: true
        linger.ms: 5
    consumer:
      group-id: notif-critical-workers
      enable-auto-commit: false
      max-poll-records: 50
      properties:
        <span class="tok-comment"># Classic protocol: CooperativeStickyAssignor. For Kafka 4.x KIP-848, REMOVE this line and set:</span>
        <span class="tok-comment"># group.protocol: consumer  (optional server-side assignor: group.remote.assignor: uniform)</span>
        partition.assignment.strategy: org.apache.kafka.clients.consumer.CooperativeStickyAssignor
        max.poll.interval.ms: 300000
    listener:
      ack-mode: manual_immediate
      concurrency: 6</code></pre>

<div class="callout ok">
  <p><strong>Real Kafka 4.x &amp; Spring Boot wiring notes (avoid two subtle configuration mistakes):</strong></p>
  <ul>
    <li><strong>KIP-848 vs. <code>partition.assignment.strategy</code>:</strong> On Kafka 4.x, enabling the next-generation KIP-848 consumer protocol uses <code>group.protocol=consumer</code> (with optional <code>group.remote.assignor=uniform</code>) — <strong>not</strong> a value inside <code>partition.assignment.strategy</code>. In fact, <code>partition.assignment.strategy</code> only applies to the classic protocol (<code>group.protocol=classic</code>); combining it with <code>group.protocol=consumer</code> fails client configuration validation.</li>
    <li><strong><code>ack-mode: manual_immediate</code> requires <code>Acknowledgment</code> in code:</strong> Setting <code>ack-mode: manual_immediate</code> (with <code>enable-auto-commit: false</code>) tells Spring not to commit offsets automatically. Every <code>@KafkaListener</code> method <strong>must</strong> accept an <code>Acknowledgment ack</code> parameter and call <code>ack.acknowledge()</code> right after your idempotent DB work succeeds — otherwise offsets are never committed and messages redeliver on restart:</li>
  </ul>
</div>

<pre><code class="language-java"><span class="tok-comment">// Spring for Apache Kafka: required Acknowledgment parameter when ack-mode: manual_immediate</span>
@KafkaListener(topics = "notif.critical.v1", groupId = "notif-critical-workers")
public void onCritical(ConsumerRecord&lt;String, String&gt; record, Acknowledgment ack) {
    dedupAndSendIdempotently(record.key(), record.value());
    ack.acknowledge(); <span class="tok-comment">// commits offset immediately ONLY after idempotent work succeeds</span>
}</code></pre>

<h3>🚀 Stretch Challenges</h3>
<ul>
  <li><strong>Challenge 1 (Break-and-Verify All 3 Mutations):</strong> Run <code>03-moc-10-tich-hop-that.ts</code> with <code>MUTATION=M2_ACKS1_AND_HOT_KEY</code> and <code>MUTATION=M3_SINGLE_LANE_AND_BLUFF</code>, confirm exactly which checks fail in each mode, and add a fourth mutation <code>M4_CORRUPT_LOG_CRC</code> that flips one byte in <code>p0.log</code> to prove Check 2's SHA-256 checksum catches silent disk corruption.</li>
  <li><strong>Challenge 2 (Live 90-Second Whiteboard Recording):</strong> Set a 90-second timer and explain your LabFlow Stage 1 vs Stage 2 ADR + Notification/Telemetry split aloud (in Vietnamese, then in English), checking that you mention payload size, retention, partition key, and RF=3 math without peeking at notes.</li>
  <li><strong>Challenge 3 (Expand Your <code>/projects</code> Mini Kafka-like Engine):</strong> Take Check 2's append-only <code>.log</code>/<code>.index</code> logic and add segment rolling (new file every 1,024 bytes) plus a JSON offset store file so consumer lag survives process restarts — then link that repository in your CV alongside Capstone Chapter 11.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Pass the Checkride (Ticket LF-1001):</strong> Run <code>node chay/kafka-10-5-lab/01-khoi-dau-lab-10.mjs</code> to inspect <code>0/4</code>, then fix all four <code>TODO</code> builders one station at a time until all four checks print <code>[PASS]</code> (<code>4/4</code>) before peeking at <code>02-loi-giai-lab-10.mjs</code>.</li>
    <li><strong>Run Milestone 10 across 3 real verification modes:</strong> Execute <code>node chay/kafka-10-5-lab/03-moc-10-tich-hop-that.ts</code> (<code>6/6 ĐẠT</code>), then <code>MODE=unsafe node chay/kafka-10-5-lab/03-moc-10-tich-hop-that.ts</code> (<code>0/6 ĐẠT</code>), and <code>MODE=safe MUTATION=M1_REDIS_TRIM_AND_NO_DEDUP node chay/kafka-10-5-lab/03-moc-10-tich-hop-that.ts</code> (<code>4/6 ĐẠT</code>), saving all three logs into <code>docs/milestone-10-proof.txt</code>.</li>
    <li><strong>Author your Milestone 10 architecture &amp; interview pack:</strong> Create <code>docs/adr-010-messaging-choice.md</code>, <code>docs/milestone-10-whiteboard-and-triage.md</code>, and <code>docs/milestone-10-interview-star.md</code> tailored to your course project topic (LabFlow or your chosen variant), linking any real measured outputs.</li>
    <li><strong>Tag Milestone 10 and enter Chapter 10 Quiz &amp; Capstone:</strong> Commit and tag <code>milestone-10</code>, complete <a href="/courses/kafka/learn?lessonSlug=kafka-10-6-quiz">Quiz 10.6</a>, then step into the final multi-service Capstone in <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Lesson 11.1</a> (see also <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/system-design">System Design</a>, <a href="/roadmap/nodejs">Node.js</a>, and <a href="/roadmap/phong-van-java-backend">Java Backend Interview</a> roadmaps).</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-khoi-dau-lab-10.mjs</code> prints <code>4/4 kiểm tra ĐẠT</code> with every failure counter at <code>0</code>, <code>03-moc-10-tich-hop-that.ts</code> proves <code>6/6</code> (safe) / <code>0/6</code> (unsafe) / <code>4/6</code> (mutation) on real Redis 8.2.2, disk <code>.log</code>/<code>.index</code>, and PostgreSQL 14, and tag <code>milestone-10</code> contains your ADR, whiteboard/triage sheet, STAR stories, and proof logs.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ADR (Architecture Decision Record)</span><span class="v">A concise versioned document capturing why a messaging tool was chosen, alternatives rejected, TCO assumptions, and exit triggers.</span></div>
  <div class="kv"><span class="k">TCO (Total Cost of Ownership)</span><span class="v">True system cost combining cloud/server bills with engineer on-call, upgrade, and incident-response hours.</span></div>
  <div class="kv"><span class="k">Rebalance Storm</span><span class="v">A cascading loop where slow poll processing exceeds <code>max.poll.interval.ms</code>, triggering repeated partition revocations and wasted reprocessing.</span></div>
  <div class="kv"><span class="k">Unclean Leader Election</span><span class="v">Promoting an out-of-sync follower to leader when no safe candidate is available. This can overwrite committed records (default <code>false</code> in Kafka).</span></div>
  <div class="kv"><span class="k">Two-Plane Separation</span><span class="v">Splitting high-volume short-retention telemetry (GPS) from durable transactional events (payments/trips) into separate topics with different durability and retention.</span></div>
  <div class="kv"><span class="k">Hybrid Fan-out</span><span class="v">Pushing posts to followers' inboxes for normal users while switching to pull-on-read for high-follower celebrity accounts to prevent hot partitions.</span></div>
  <div class="kv"><span class="k">4-Step Interview Framework</span><span class="v">Answering Kafka questions via (1) everyday analogy, (2) internal mechanism, (3) failure mode, and (4) real Kafka 4.x configuration &amp; trade-offs.</span></div>
  <div class="kv"><span class="k">Honest STAR Story</span><span class="v">A Situation–Task–Action–Result narrative grounded in your own lab, capstone, or an incident you handled yourself, with measured numbers and zero CV exaggeration.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Tool selection starts with workload shape and on-call TCO: keep 1-VPS low-traffic apps on Redis/BullMQ or PostgreSQL, pick RabbitMQ for complex priority routing without replay, SQS for zero-ops AWS serverless bursts, and Kafka/Pulsar when multiple independent groups need durable disk replay.</li>
  <li>Surviving classic Kafka incidents requires disciplined defaults and reflexes: bound <code>max.poll.records</code> under <code>max.poll.interval.ms</code>, never scale consumers past partition count, isolate poison pills into a DLT, check offset progress for liveness (Cloudflare 2023), keep <code>acks=all</code> + <code>RF=3 / min.insync=2</code> + <code>unclean=false</code>, and avoid coarse hot keys.</li>
  <li>Whiteboard system design earns senior credit when you show 60-second math (bandwidth &times; RF=3, retention disk, partitions rounded to broker multiples), separate priority lanes for Notifications, apply Hybrid Fan-out for News Feeds, and split Telemetry from Transactions in Ride-Hailing.</li>
  <li>Interview mastery combines the 4-step answer framework, up-to-date Kafka 4.x facts (KRaft with zero ZooKeeper, <code>linger.ms=5</code>, EOS boundary at Kafka), and verifiable hands-on proof (real Redis/PG/disk experiments plus a mini Kafka-like repo from <code>/projects</code>).</li>
  <li>Milestone 10 locks in your ADR, 1-page whiteboard/triage sheets, and honest STAR kit — preparing you directly for <a href="/courses/kafka/learn?lessonSlug=kafka-10-6-quiz">Quiz 10.6</a> and the multi-service Capstone in <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Chapter 11</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation (4.x Configuration &amp; Operations)</span><span class="lc-sub">Authoritative reference for Kafka 4.x KRaft, producer/consumer defaults, KIP-848, and CLI tools.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, automatic restarts for unhealthy Kafka consumers (2023)</span><span class="lc-sub">Real production evidence for replacing shallow broker-ping liveness probes with offset/lag progress checks.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Using Apache Kafka to process 1 trillion inter-service messages (2022)</span><span class="lc-sub">Real multi-cluster blast-radius isolation and Protobuf topic governance lessons at scale.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Addressing Cascading Failures</span><span class="lc-sub">Classic reference on how overload, retries, and slow queues amplify into cascading production outages.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Streams Documentation</span><span class="lc-sub">Official reference for <code>XADD</code>, <code>MAXLEN</code> trimming behavior, and Redis consumer groups compared in Station 1 &amp; Milestone 10.</span></span>
</a>
<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">RabbitMQ Official Documentation</span><span class="lc-sub">Reference for AMQP routing, priority queues, and delete-after-ACK semantics compared against Kafka in Station 1.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.5 · Lab 10 + Mốc dự án 10</span>
<h2>Bảo vệ quyết định chọn công cụ, dập sự cố production, định cỡ bảng trắng và vượt phỏng vấn Kafka</h2>
<p class="lead">Qua 4 bài từ 10.1 đến 10.4, bạn đã bước khỏi mức "gõ đúng API" để rèn tư duy của kỹ sư backend thực chiến: chọn công cụ trung thực giữa Kafka, RabbitMQ, Redis Streams, Pulsar và SQS (tính đủ TCO — tổng chi phí sở hữu); dập 4 sự cố production kinh điển; định cỡ và vẽ Kafka lên bảng trắng phỏng vấn; và trả lời 40 câu hỏi phỏng vấn bằng bằng chứng đo được. Trong bài lab này, bạn nhận phiếu kiểm định kiến trúc và sẵn sàng phỏng vấn <strong>LF-1001</strong> cho <strong>LabFlow</strong>: sửa 4 trạm đang hỏng để kéo bộ chấm tự động từ <code>0/4 &rarr; 4/4 ĐẠT</code>, rồi bàn giao <strong>Mốc dự án 10</strong> (Bảng lựa chọn công nghệ + Bộ câu chuyện phỏng vấn STAR trung thực) được kiểm chứng trực tiếp trên Redis 8.2.2 thật, nhật ký đĩa <code>.log</code>/<code>.index</code> thật và PostgreSQL 14 thật.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5 (Chọn Pub/Sub, Stream, list hay broker thật)</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 (RabbitMQ)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">Cloud AWS 9.1 (SQS Standard, FIFO và DLQ)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3 (Hàng đợi, nhật ký và pub/sub)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">System Design 2.4 (Cache, bản sao đọc và hàng đợi)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1 (Ước lượng nhanh)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-4-tu-canh-bao">Debug 10.4 (Từ cảnh báo tới nguyên nhân)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debug 11.3 (Postmortem nhỏ)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Phỏng vấn IT 2.2 (Câu chuyện STAR)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">Phỏng vấn IT 8.4 (Khi không hiểu câu hỏi)</a> và <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Tiếng Anh kỹ thuật 8.5 (phỏng vấn thực tập)</a>: các mô hình hàng đợi cơ bản, thiết lập RabbitMQ/SQS, ước lượng đại cương, mẫu postmortem và cấu trúc STAR. Bài lab này <strong>không</strong> giảng lại phần nền đó — mà kiểm tra trọn vẹn tư duy chọn công cụ, phản xạ dập sự cố, định cỡ bảng trắng và phản biện phỏng vấn đặc thù của Apache Kafka 4.x.</p></div>

<p>Bài lab tổng hợp cả 4 bài dạy của Chương 10: <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">10.1 (Kafka vs RabbitMQ vs Redis Streams vs Pulsar vs SQS)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">10.2 (Sự cố production kinh điển)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-10-3-system-design">10.3 (Kafka trong phỏng vấn thiết kế hệ thống)</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">10.4 (Câu hỏi phỏng vấn về Kafka)</a>.</p>

<h3>1. Bối cảnh kiểm định &amp; Đề bài thực tế (Ticket LF-1001)</h3>
<p>Hãy tưởng tượng bài lab Chương 10 giống như <strong>buổi thi sát hạch buồng lái mô phỏng của cơ trưởng</strong> (simulator checkride) trước khi bạn tự lái chuyến bay thật (Dự án cuối khoá Chương 11) và bước vào phòng phỏng vấn thực tập ở một công ty outsourcing. Đọc hết tài liệu từng nút bấm (Chương 1–9) mới là điều kiện cần; vào bài sát hạch, giám khảo kiểm tra đồng thời 4 phản xạ: chọn đúng loại máy bay cho chặng bay thay vì lấy máy bay thân rộng bay nội thành (10.1), xử lý 4 hỏng hóc dồn dập mà không gạt nhầm cần gạt nguy hiểm (10.2), tính lượng nhiên liệu và chiều dài đường băng trên bảng trắng trong 60 giây (10.3), và giải thích trung thực mọi đánh đổi mà không bịa (10.4).</p>

<p>Trước khi duyệt kiến trúc đồ án và hồ sơ phỏng vấn cho <strong>LabFlow</strong> (nối tiếp gói vận hành bạn đã làm ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-5-lab">Mốc dự án 9</a>), Hội đồng duyệt kiến trúc (Architecture Review Board) mở Ticket <strong>LF-1001</strong> vì cả 4 trạm kiểm định đều trượt cùng lúc:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Trạm 1 (10.1)</span>
    <span class="lz-t">Lạm dụng Kafka &amp; Mù TCO</span>
    <span class="lz-d">Bản đề xuất nhồi Kafka tự vận hành lên cổng sinh viên chạy trên 1 VPS (30 req/s, 1 worker gửi email), đặt nhật ký kiểm toán 4 đội cần phát lại 14 ngày lên RabbitMQ cổ điển (xoá sau ACK), ép Kafka gánh hàng đợi định tuyến wildcard + ưu tiên từng tin, dựng Kafka tự vận hành trước webhook serverless AWS không có người trực, tin tưởng cắt ngầm <code>MAXLEN</code> của Redis Streams cho dữ liệu kiểm toán và quên tính giờ trực kỹ sư vào TCO.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 2 (10.2)</span>
    <span class="lz-t">Cấu hình dễ nổ 4 sự cố kinh điển</span>
    <span class="lz-d">Khi hạ lưu chậm 900 ms/bản ghi, <code>max.poll.records=500</code> ngốn 450 giây (&gt; <code>max.poll.interval.ms=300000</code>), nên consumer bị đuổi khỏi nhóm 3 lần, và với <code>eager_range</code> thì cả 4 lần chia lại (3 lần bị đuổi + 1 lần deploy) đều làm cả nhóm dừng đọc; tăng lên 10 consumer trên 6 partition để thừa 4 pod ngồi chơi; không có Dead-Letter Topic (DLT — khay thư chết) làm 1 tin độc chặn đứng cả partition; kiểm tra sống (liveness) kiểu ping TCP broker bỏ lọt consumer kẹt; <code>acks=1</code> + <code>min.insync.replicas=1</code> mất âm thầm 9 phiếu thu; <code>unclean.leader.election.enable=true</code> xoá 14 bản ghi đã commit; và <code>key=campus_id</code> làm đầy đĩa 1 broker.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 3 (10.3)</span>
    <span class="lz-t">Sơ đồ bảng trắng sai &amp; Thiếu định cỡ</span>
    <span class="lz-d">OTP và tin khuyến mãi đi chung 1 topic (90/90 OTP trễ SLA), lại không chặn tin bị giao lại (9 mã bị gửi hai lần); Bảng tin (News Feed) dùng Fan-out on Write thuần cho tài khoản nhiều follower (lệch partition nóng); Đặt xe/xe buýt trường gộp toạ độ GPS (giả định trung bình <code>25.000 msg/s</code> — 50% đỉnh <code>50.000 msg/s</code> như Bài 10.3 &times; 256 B &times; RF=3 &times; overhead 1,2 &asymp; <code>0,075 TiB/giờ</code>) và thanh toán chuyến đi vào 1 topic dùng <code>key=city_id</code> với retention 168 giờ (7 ngày), đốt mức minh hoạ <code>12.6 TiB</code> đĩa; và đỉnh thông báo 15.000 msg/s (1.000 msg/s mỗi consumer trên 3 broker) chỉ được cấp 6 partition.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 4 (10.4)</span>
    <span class="lz-t">Học thuộc, Nhầm Kafka 4.x &amp; Nói quá CV</span>
    <span class="lz-d">Ứng viên chỉ đọc thuộc định nghĩa (chỉ đạt 3/10 điểm khung chấm), nhầm cả 4 sự thật của Kafka 4.x (tưởng <code>linger.ms</code> vẫn là 0, tưởng Kafka 4.x vẫn cần ZooKeeper, tin rằng EOS của Kafka bao phủ luôn gửi email ngoài, và tin tăng partition giữ nguyên ánh xạ key), thổi phồng kinh nghiệm vận hành cụm lớn trong CV, và không có số đo thật lẫn dự án mini giống Kafka.</span>
  </div>
</div>

<p><strong>Yêu cầu đánh số cho Ticket LF-1001:</strong></p>
<ol>
  <li><strong>Sửa Trạm 1 (<code>buildToolSelectionDecisions</code>):</strong> chọn <code>redis_bullmq</code> (hoặc <code>sqs</code>) cho cổng sinh viên 1 máy chủ nhỏ; chọn <code>kafka</code> (hoặc <code>pulsar</code>) cho luồng kiểm toán 4 nhóm phát lại 14 ngày; chọn <code>rabbitmq</code> cho hàng đợi định tuyến wildcard + ưu tiên từng tin không cần phát lại; chọn <code>sqs</code> cho webhook serverless trên AWS không người trực; đặt <code>acceptRedisMaxlenTrimForAudit=false</code>; và đặt <code>includeOnCallHoursInTco=true</code>.</li>
  <li><strong>Sửa Trạm 2 (<code>buildIncidentDefensePlan</code>):</strong> hạ <code>maxPollRecords</code> về khoảng <code>20..100</code> để mỗi lô xong gọn trong <code>max.poll.interval.ms=300000</code> (riêng việc này đã hết bị đuổi); đặt <code>scaleConsumersFor6Partitions=6</code>; đổi <code>partitionAssignor</code> sang <code>cooperative_sticky</code> để mỗi lần chia lại không còn làm cả nhóm dừng (hoặc <code>kip848_consumer</code> — lưu ý trên client Kafka 4.x thật, Cooperative Sticky cấu hình qua <code>partition.assignment.strategy=org.apache.kafka.clients.consumer.CooperativeStickyAssignor</code> ở giao thức classic, còn KIP-848 bật bằng <code>group.protocol=consumer</code> và <em>không</em> đặt trong <code>partition.assignment.strategy</code>); bật <code>enableDltForPoisonPill=true</code>; đổi <code>livenessCheckMode</code> sang <code>offset_progress</code>; ép <code>producerAcks='all'</code>, <code>minInsyncReplicas=2</code> (dưới <code>RF=3</code>), <code>uncleanLeaderElectionEnable=false</code>; và đổi <code>partitionKeyStrategy</code> sang <code>entity_id_or_salted</code>.</li>
  <li><strong>Sửa Trạm 3 (<code>buildSystemDesignBlueprint</code>):</strong> bật <code>separatePriorityTopics=true</code> (hết OTP trễ) và <code>idempotentDedupEnabled=true</code> (hết gửi trùng); đổi News Feed sang <code>hybrid_fanout</code> với <code>celebrityThreshold</code> trong <code>5000..25000</code>; tách mặt phẳng dữ liệu đo đạc (telemetry) khỏi giao dịch (<code>splitTelemetryAndTransactional=true</code>, <code>gpsRetentionHours</code> trong <code>1..4</code>, <code>tripAcksAllAndOutbox=true</code>, <code>gpsPartitionKey='driver_id'</code>, <code>tripPartitionKey='trip_id'</code>); và định cỡ <code>notificationPartitions</code> đạt ít nhất <code>15</code> đồng thời chia hết cho <code>3</code> (vd <code>18</code> hoặc <code>24</code>).</li>
  <li><strong>Sửa Trạm 4 (<code>buildInterviewReadinessKit</code>):</strong> điền đủ 4 bước vào <code>answerStructureSteps</code> (<code>analogy</code>, <code>internal_mechanism</code>, <code>failure_mode</code>, <code>config_and_tradeoff</code>); sửa cả 4 mặc định/giới hạn Kafka 4.x (<code>lingerMsDefaultInKafka4=5</code>, <code>zookeeperRequiredInKafka4=false</code>, <code>eosCoversExternalEmail=false</code>, <code>increasingPartitionsKeepsKeyMapping=false</code>); và giữ câu chuyện STAR trung thực có bằng chứng (<code>exaggeratedProductionScale=false</code>, <code>hasRealMeasuredNumbers=true</code>, <code>hasMiniKafkaLikeProof=true</code>).</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chạy bộ khởi đầu (0/4 FAIL)</div><div class="lz-nsub">Chạy <code>node chay/kafka-10-5-lab/01-khoi-dau-lab-10.mjs</code> để nhìn rõ từng bộ đếm lỗi ở cả 4 trạm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sửa đủ 4 hàm TODO</div><div class="lz-nsub">Chỉ sửa 4 hàm <code>TODO</code>, giữ nguyên khung chấm phía dưới cho tới khi cả 4 dòng hiện <code>[PASS]</code> (<code>4/4</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chạy bộ kiểm tích hợp Mốc 10 thật</div><div class="lz-nsub">Chạy <code>03-moc-10-tich-hop-that.ts</code> ở 3 chế độ <code>safe</code>, <code>unsafe</code> và <code>MUTATION</code> trên Redis 8.2.2 thật, đĩa <code>.log</code>/<code>.index</code> thật và PostgreSQL 14 thật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đóng gói Mốc 10 &amp; gắn tag</div><div class="lz-nsub">Commit bảng ADR chọn công cụ, tờ bảng trắng/dập sự cố 1 trang, bộ STAR trung thực và log chứng minh dưới tag <code>milestone-10</code>.</div></div></div>
</div>

<h3>2. Mã khởi đầu — Chạy ngay để thấy cả 4 trạm FAIL</h3>
<p>Tệp khởi đầu <code>chay/kafka-10-5-lab/01-khoi-dau-lab-10.mjs</code> chạy thuần trên Node.js 22+, không cần cài thư viện hay bật broker. Chương trình mô phỏng tất định cả 4 mảng của Chương 10 để bạn thấy rõ từng quyết định sai biến thành con số hỏng cụ thể như thế nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn chay/kafka-10-5-lab/01-khoi-dau-lab-10.mjs (4 hàm TODO cần sửa)</span>
<span class="tok-comment">// Mô phỏng thuần Node.js — chạy trực tiếp: node chay/kafka-10-5-lab/01-khoi-dau-lab-10.mjs</span>
function buildToolSelectionDecisions() {
  return {
    singleVpsPortal: 'kafka_self_managed',
    multiTeamAudit14dReplay: 'rabbitmq_classic',
    complexRoutingPriorityNoReplay: 'kafka',
    awsServerlessBurstWebhook: 'kafka_self_managed',
    acceptRedisMaxlenTrimForAudit: true,
    includeOnCallHoursInTco: false,
  };
}

function buildIncidentDefensePlan() {
  return {
    maxPollRecords: 500,
    scaleConsumersFor6Partitions: 10,
    partitionAssignor: 'eager_range',
    enableDltForPoisonPill: false,
    livenessCheckMode: 'tcp_broker_ping',
    replicationFactor: 3,
    producerAcks: '1',
    minInsyncReplicas: 1,
    uncleanLeaderElectionEnable: true,
    partitionKeyStrategy: 'campus_id',
  };
}

function buildSystemDesignBlueprint() {
  return {
    separatePriorityTopics: false,
    idempotentDedupEnabled: false,
    feedStrategy: 'fanout_on_write',
    celebrityThreshold: 0,
    splitTelemetryAndTransactional: false,
    gpsRetentionHours: 168,
    tripAcksAllAndOutbox: false,
    gpsPartitionKey: 'city_id',
    tripPartitionKey: 'city_id',
    notificationPartitions: 6,
  };
}

function buildInterviewReadinessKit() {
  return {
    answerStructureSteps: ['memorized_definition'],
    lingerMsDefaultInKafka4: 0,
    zookeeperRequiredInKafka4: true,
    eosCoversExternalEmail: true,
    increasingPartitionsKeepsKeyMapping: true,
    exaggeratedProductionScale: true,
    hasRealMeasuredNumbers: false,
    hasMiniKafkaLikeProof: false,
  };
}</code></pre>

<p>Nên đọc trước hai cặp số đếm trong phần chấm, vì đây là chỗ hay bị gộp làm một:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Giả định: hạ lưu chậm 900ms/bản ghi, max.poll.interval.ms = 300000ms, 1 lần deploy và 3 lần poll chậm</span>
const batchTimeMs = c.maxPollRecords * 900;
const biDuoiKhoiNhom = batchTimeMs &gt; 300000 ? 3 : 0;   <span class="tok-comment">// quá hạn poll -&gt; consumer bị đuổi, chỉ phụ thuộc cỡ lô</span>
const soLanChiaLai = 1 + biDuoiKhoiNhom;               <span class="tok-comment">// deploy luôn gây 1 lần chia lại partition</span>
const kieuChiaMem = ['cooperative_sticky', 'kip848_consumer'].includes(c.partitionAssignor);
const dungCaNhom = kieuChiaMem ? 0 : soLanChiaLai;     <span class="tok-comment">// eager: mỗi lần chia lại là cả nhóm dừng đọc</span>

<span class="tok-comment">// Giả định: 90 mã OTP xếp hàng sau chiến dịch khuyến mãi; 9 tin bị giao lại khi consumer khởi động lại</span>
const otpTre = c.separatePriorityTopics ? 0 : 90;          <span class="tok-comment">// tách topic là đủ để mã đi kịp SLA</span>
const otpGuiTrung = c.idempotentDedupEnabled ? 0 : 9;      <span class="tok-comment">// chống trùng chỉ chặn tin giao lại</span></code></pre>
<p>Với <code>max.poll.records=50</code>, một lô mất 50 &times; 0,9 giây = 45 giây, còn xa mốc 300 giây, nên số lần bị đuổi về 0 dù assignor vẫn là eager. Eager là một cái giá khác: mỗi lần chia lại, kể cả một lần deploy bình thường, đều làm cả nhóm dừng đọc. Tương tự, tách topic giúp mã OTP tới kịp giờ, còn chống trùng chỉ ngăn cùng một mã bị gửi hai lần.</p>

<p>Output chạy thật của <code>node chay/kafka-10-5-lab/01-khoi-dau-lab-10.mjs</code> (đo trên máy soạn: <code>macOS arm64, Node v22.23.3</code> — mô phỏng tất định, máy bạn ra đúng y hệt các số đếm này):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 10 (MÃ KHỞI ĐẦU — Ticket LF-1001: Chọn công cụ + Sự cố + System Design + Phỏng vấn) ===
[FAIL] 1. Chọn công cụ &amp; TCO cho 4 tải thực tế (10.1) -&gt; sai1Vps=1 | mấtReplay4Nhóm=1 | saiRoutingƯuTiên=1 | saiServerlessAws=1 | tinNhầmRedisMaxlenAudit=1 | quênGiờTrựcTco=1
[FAIL] 2. Phòng thủ 4 sự cố production kinh điển (10.2) -&gt; bịĐuổiKhỏiNhóm=3 | dừngCảNhóm=4 | podNgồiChơi=4 | kẹtTinĐộc=1 | zombieMùLiveness=1 | mấtTiềnAcks1=9 | mấtUnclean=14 | sậpĐĩaPartitionNóng=1
[FAIL] 3. Bản thiết kế bảng trắng &amp; định cỡ 60 giây (10.3) -&gt; otpTrễ=90 | otpGửiTrùng=9 | lệchFanoutCeleb=1 | gộpGpsVàTrip=1 | đĩaGpsTiB=12.6(phí=1) | thiếuPartition=1
[FAIL] 4. Khung trả lời, bẫy Kafka 4.x &amp; STAR trung thực (10.4) -&gt; điểmKhungTrảLời=3/10 | saiMặcĐịnhKafka4=4 | bẫyNóiQuáCV=1 | thiếuBằngChứng=2
TỔNG KẾT: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 10 = 10.0)</div>

<p>Hãy để ý 4 dòng <code>[FAIL]</code> này phản chiếu y hệt 4 lý do ứng viên thường rớt vòng kỹ thuật: trượt Trạm 1 bị đánh giá là "làm kiến trúc theo phong trào" (nhồi Kafka vào mọi chỗ), trượt Trạm 2 lộ phản xạ nguy hiểm lúc 3 giờ sáng (tăng pod vượt số partition hoặc bật bầu leader thiếu dữ liệu), trượt Trạm 3 cho thấy chỉ vẽ hộp Kafka cho đẹp mà không tính toán 60 giây (cấp 6 partition cho 15.000 msg/s và đốt <code>12.6 TiB</code> đĩa lưu GPS 7 ngày ở mức trung bình 25.000 msg/s, đỉnh 50.000 msg/s), còn trượt Trạm 4 bị bắt thóp vì nhớ nhầm mặc định Kafka cũ hoặc thổi phồng CV.</p>

<h3>3. Gợi ý theo 3 bậc (Tự làm trước, kẹt mới đọc từng bậc)</h3>
<p>Hãy tự sửa cả 4 hàm <code>TODO</code> trước. Chỉ đọc Bậc 1 khi kẹt, rồi mới sang Bậc 2 và Bậc 3.</p>

<div class="callout ok">
  <p><strong>💡 Gợi ý Bậc 1 — Hướng suy nghĩ (bài nào của Chương 10 giữ chìa khoá)</strong></p>
  <ul>
    <li><strong>Trạm 1 (<a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Bài 10.1</a>):</strong> Không bao giờ dựng Kafka tự vận hành trên 1 máy chủ nhỏ chỉ có 1 worker; RabbitMQ cổ điển xoá tin sau ACK nên không phát lại 14 ngày cho 4 đội được, ngược lại RabbitMQ rất mạnh khi cần định tuyến wildcard + ưu tiên từng tin; tải serverless vọt trên AWS Lambda không người trực hợp với SQS; Redis Streams giới hạn <code>MAXLEN</code> mặc định cắt ngầm tin cũ, còn thêm <code>ACKED</code> (8.2+) thì RAM phình theo nhóm chậm nhất, nên không dùng làm kho kiểm toán; và TCO thực tế bắt buộc cộng giờ trực kỹ sư vào tiền hạ tầng.</li>
    <li><strong>Trạm 2 (<a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Bài 10.2</a>):</strong> Tính <code>max.poll.records &times; 900 ms &lt; 300.000 ms</code> (chừa biên an toàn lớn); không tăng consumer vượt số partition (6 partition &rarr; tối đa 6 consumer làm việc); dùng Cooperative Sticky (hoặc KIP-848); đẩy tin độc sang DLT; kiểm tra sống Kubernetes dựa trên tiến triển offset (bài học Cloudflare 2023); bảo vệ tiền bằng <code>acks=all</code> + <code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>unclean.leader.election.enable=false</code>; và thay khoá thô <code>campus_id</code> bằng khoá thực thể mịn hoặc có salting.</li>
    <li><strong>Trạm 3 (<a href="/courses/kafka/learn?lessonSlug=kafka-10-3-system-design">Bài 10.3</a>):</strong> Kafka không có hàng đợi ưu tiên (priority queue) nội tại nên phải tách OTP sang topic riêng để hết trễ, còn chống trùng idempotent là việc riêng để hết gửi hai lần; đổi News Feed sang Hybrid Fan-out với ngưỡng follower rõ ràng; tách dữ liệu GPS lưu ngắn (giả định trung bình <code>25.000 msg/s</code> — 50% đỉnh <code>50.000 msg/s</code> — &times; 256 B &times; RF=3 &times; overhead 1,2 &asymp; <code>0,075 TiB/giờ</code>, nên chỉ giữ 1–4 giờ, key <code>driver_id</code>) khỏi vòng đời chuyến đi (<code>acks=all</code> + Outbox, key <code>trip_id</code>); và tính <code>ceil(15000 / 1000) = 15</code>, làm tròn lên bội số của 3 broker (<code>18</code> hoặc <code>24</code>).</li>
    <li><strong>Trạm 4 (<a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">Bài 10.4</a>):</strong> Trả lời theo khung 4 bước (liên tưởng &rarr; cơ chế bên trong &rarr; hỏng thế nào nếu sai &rarr; cấu hình thật &amp; đánh đổi); nhớ từ Kafka 4.0 mặc định <code>linger.ms</code> đổi từ 0 lên <code>5</code> (KIP-1030) và bỏ hẳn ZooKeeper; EOS của Kafka dừng ở biên Kafka (gửi email ngoài vẫn cần idempotent/outbox); tăng số partition làm đổi ánh xạ <code>murmur2(key) % P</code>; và tuyệt đối không phóng đại quy mô cụm trong CV sinh viên — hãy đưa số đo tự chạy và dự án mini giống Kafka.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Gợi ý Bậc 2 — Giá trị mục tiêu cụ thể từng trạm</strong></p>
  <ul>
    <li><strong>Trạm 1:</strong> <code>singleVpsPortal='redis_bullmq'</code>, <code>multiTeamAudit14dReplay='kafka'</code>, <code>complexRoutingPriorityNoReplay='rabbitmq'</code>, <code>awsServerlessBurstWebhook='sqs'</code>, <code>acceptRedisMaxlenTrimForAudit=false</code>, <code>includeOnCallHoursInTco=true</code>.</li>
    <li><strong>Trạm 2:</strong> <code>maxPollRecords=50</code>, <code>scaleConsumersFor6Partitions=6</code>, <code>partitionAssignor='cooperative_sticky'</code>, <code>enableDltForPoisonPill=true</code>, <code>livenessCheckMode='offset_progress'</code>, <code>producerAcks='all'</code>, <code>minInsyncReplicas=2</code>, <code>uncleanLeaderElectionEnable=false</code>, <code>partitionKeyStrategy='entity_id_or_salted'</code>.</li>
    <li><strong>Trạm 3:</strong> <code>separatePriorityTopics=true</code>, <code>idempotentDedupEnabled=true</code>, <code>feedStrategy='hybrid_fanout'</code>, <code>celebrityThreshold=10000</code>, <code>splitTelemetryAndTransactional=true</code>, <code>gpsRetentionHours=2</code>, <code>tripAcksAllAndOutbox=true</code>, <code>gpsPartitionKey='driver_id'</code>, <code>tripPartitionKey='trip_id'</code>, <code>notificationPartitions=18</code>.</li>
    <li><strong>Trạm 4:</strong> <code>answerStructureSteps=['analogy', 'internal_mechanism', 'failure_mode', 'config_and_tradeoff']</code>, <code>lingerMsDefaultInKafka4=5</code>, <code>zookeeperRequiredInKafka4=false</code>, <code>eosCoversExternalEmail=false</code>, <code>increasingPartitionsKeepsKeyMapping=false</code>, <code>exaggeratedProductionScale=false</code>, <code>hasRealMeasuredNumbers=true</code>, <code>hasMiniKafkaLikeProof=true</code>.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Gợi ý Bậc 3 — Danh sách đối chiếu bộ đếm về 0 trước khi xem lời giải</strong></p>
  <p>Chạy lại <code>node chay/kafka-10-5-lab/01-khoi-dau-lab-10.mjs</code> sau mỗi lần sửa: Trạm 1 phải đưa cả 6 cờ chọn công cụ/TCO về <code>0</code>; Trạm 2 kéo <code>bịĐuổiKhỏiNhóm</code> (do cỡ lô), <code>dừngCảNhóm</code> (do assignor), <code>podNgồiChơi</code>, <code>kẹtTinĐộc</code>, <code>zombieMùLiveness</code>, <code>mấtTiềnAcks1</code>, <code>mấtUnclean</code> và <code>sậpĐĩaPartitionNóng</code> về <code>0</code>; Trạm 3 đưa <code>otpTrễ</code> và <code>otpGửiTrùng</code> về <code>0</code>, hạ dung lượng đĩa GPS minh hoạ (trung bình <code>25.000 msg/s</code>, đỉnh <code>50.000 msg/s</code> &rarr; <code>0,075 TiB/giờ</code>) từ <code>12.6 TiB</code> (168 giờ) xuống <code>0.15 TiB</code> (2 giờ) và xoá <code>thiếuPartition</code>; Trạm 4 đạt <code>điểmKhungTrảLời=10/10</code> với 0 nhầm mặc định Kafka 4.x và 0 cờ đỏ CV.</p>
</div>

<h3>4. Thang chấm điểm Lab 10 (Tổng 10.0 điểm)</h3>
<p>Tự chấm bài khách quan (hoặc phỏng vấn thử chéo với bạn cùng nhóm đồ án) theo bảng 10 điểm gồm 4 trạm Lab 10 (8.0 điểm) và Mốc dự án 10 (2.0 điểm):</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Điểm</th>
      <th>Điều kiện đạt tối đa</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Trạm 1 — Chọn công cụ &amp; TCO (10.1)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> mục 1: chọn đúng công cụ cho cả 4 tải (Redis/BullMQ cho 1 VPS, Kafka/Pulsar cho 4 nhóm phát lại 14 ngày, RabbitMQ cho định tuyến/ưu tiên, SQS cho AWS serverless), từ chối cắt ngầm Redis <code>MAXLEN</code> cho audit, tính giờ trực vào TCO.</td>
    </tr>
    <tr>
      <td><strong>Trạm 2 — Phòng thủ 4 sự cố kinh điển (10.2)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> mục 2: <code>maxPollRecords</code> an toàn dưới hạ lưu 900 ms (0 lần bị đuổi), 6 consumer cho 6 partition, Cooperative Sticky / KIP-848 (0 lần cả nhóm dừng), bật DLT, liveness theo tiến triển offset, <code>acks=all</code> + <code>RF=3 / min.insync=2</code> + <code>unclean=false</code>, khoá mịn/salted.</td>
    </tr>
    <tr>
      <td><strong>Trạm 3 — Bảng trắng System Design &amp; Định cỡ (10.3)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> mục 3: tách làn ưu tiên + dedup cho Thông báo, Hybrid Fan-out cho News Feed, tách Telemetry khỏi Transactional (retention GPS ngắn + <code>driver_id</code>/<code>trip_id</code>), và <code>&gt;= 15</code> partition chia hết cho 3 broker.</td>
    </tr>
    <tr>
      <td><strong>Trạm 4 — Phỏng vấn &amp; STAR trung thực (10.4)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> mục 4: đủ khung trả lời 4 bước (10/10), không sai mặc định Kafka 4.x, không thổi phồng CV, có số đo tự chạy và dự án mini giống Kafka.</td>
    </tr>
    <tr>
      <td><strong>Mốc dự án 10 — Bộ kiểm thật Redis/Đĩa/PG &amp; Tag repo</strong></td>
      <td>2.0</td>
      <td><code>03-moc-10-tich-hop-that.ts</code> đạt <code>6/6 ĐẠT</code> ở chế độ <code>safe</code>, trượt <code>0/6</code> ở <code>unsafe</code>, bắt đúng <code>MUTATION=M1_REDIS_TRIM_AND_NO_DEDUP</code> (<code>4/6</code>), kèm tài liệu ADR, tờ bảng trắng/sự cố, bộ STAR và log chứng minh gắn tag <code>milestone-10</code>.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Mốc dự án 10 — Bảng lựa chọn công nghệ &amp; Câu chuyện phỏng vấn trung thực</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bài 0.8</a>, chúng ta đã hẹn sẵn <strong>Mốc dự án 10</strong> ngay tại đây: <em>lập bảng lựa chọn công nghệ (Kafka vs RabbitMQ/Redis/SQS/Pulsar) và chốt câu chuyện kể khi phỏng vấn</em> — nối toàn bộ tài liệu Chương 1–9 sang Dự án cuối khoá ở <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Chương 11</a> và buổi phỏng vấn thực tập/Fresher sắp tới của bạn.</p>

<p><strong>Mốc 10 nghĩa là gì với từng đề tài gợi ý (đã đăng ký ở Bài 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Đề tài dự án xuyên suốt (Bài 0.8)</th>
      <th>Bảng ADR chọn công nghệ (10.1 &amp; 10.3)</th>
      <th>Tờ dập sự cố &amp; Câu chuyện STAR phỏng vấn (10.2 &amp; 10.4)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. LabFlow hướng sự kiện (mặc định)</strong></td>
      <td>ADR so sánh Redis/BullMQ (Giai đoạn 1 MVP 1 trường trên 1 VPS) vs Kafka (Giai đoạn 2 nhiều cơ sở: Đặt phòng + Thông báo + IoT + Phí phạt + Kiểm toán phát lại 14 ngày); bảng tính định cỡ nêu rõ giả định</td>
      <td>Tờ dập sự cố 1 trang cho bão lag tuần thi + khoá phòng nóng; câu chuyện STAR 2 phút trích số đo thật Redis cắt ngầm 55/80 tin, PostgreSQL Outbox chặn 8 trùng và bằng chứng ghi đĩa <code>.log</code>/<code>.index</code></td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (Thương mại điện tử)</strong></td>
      <td>ADR giải thích vì sao luồng Đơn hàng &rarr; Kho &rarr; Thanh toán &rarr; Phân tích dùng Kafka (4 nhóm đọc + phát lại) còn xuất PDF hoá đơn lẻ giữ ở hàng đợi việc; tách <code>orders.critical</code> khỏi <code>promo.emails</code></td>
      <td>Tờ xử lý <code>seller_id</code> nóng ngày flash sale bằng salting + độ bền <code>acks=all / min.insync=2</code>; câu chuyện STAR chứng minh 0 lần trừ tiền đúp khi gặp 8 bản ghi gửi lại trên PostgreSQL</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Đặt xe mini)</strong></td>
      <td>ADR tách mặt phẳng GPS (lưu ngắn 1–2 giờ, key <code>driver_id</code>, nén LZ4) khỏi Vòng đời chuyến đi (<code>trip_id</code>, <code>acks=all</code>, Outbox); đối chiếu rõ với RabbitMQ và SQS FIFO</td>
      <td>Tờ xử lý bão GPS nghẽn tính cước + liveness kiểm tiến triển offset; câu chuyện STAR bảo vệ lý do để GPS 7 ngày lãng phí hàng chục TiB đĩa SSD</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Ví &amp; đối soát)</strong></td>
      <td>ADR bảo vệ Kafka + PostgreSQL Outbox + sổ cái idempotent thay vì Redis Streams (chứng minh cắt ngầm <code>MAXLEN</code> không thể dùng cho kiểm toán tiền) và so sánh với Pulsar</td>
      <td>Tờ xử lý chứng minh <code>acks=1</code> và <code>unclean.leader.election.enable=true</code> làm lệch đối soát; câu chuyện STAR làm rõ ranh giới cứng của Kafka EOS</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Bảng tin cộng đồng sinh viên)</strong></td>
      <td>ADR cho phiên bản nhỏ của CampusPulse dùng PostgreSQL và Redis, nêu rõ nhu cầu phát lại hoặc ngưỡng tải để cân nhắc Kafka</td>
      <td>Chọn sự cố bạn từng điều tra hoặc lỗi bạn tự tái hiện trong lab. Điền vào mẫu “Em thấy [triệu chứng], tìm ra [nguyên nhân] và kiểm chứng [cách sửa] bằng [kết quả thử lại].”</td>
    </tr>
    <tr>
      <td><strong>6. Đề tài tự chọn</strong></td>
      <td>Bảng so sánh 5 hệ thống (Kafka, RabbitMQ, Redis Streams, Pulsar, SQS) + tờ định cỡ bảng trắng 60 giây cho miền nghiệp vụ của bạn</td>
      <td>Bảng 4 sự cố + 3 câu chuyện STAR kèm số đo tự chạy và link repo mini Kafka-like từ <code>/projects</code></td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Bản ghi quyết định kiến trúc (ADR)</span><span class="lz-v"><code>docs/adr-010-messaging-choice.md</code>: bảng so sánh Kafka vs RabbitMQ vs Redis Streams vs Pulsar vs SQS cho đề tài của bạn, tính đủ TCO (hạ tầng + giờ trực kỹ sư) và điều kiện "khi nào KHÔNG dùng Kafka".</span></div>
  <div class="lz-layer"><span class="lz-k">2. Tờ Bảng trắng &amp; Phòng chiến sự 1 trang</span><span class="lz-v"><code>docs/milestone-10-whiteboard-and-triage.md</code>: phép tính 60 giây (băng thông, đĩa, số partition) ghi rõ giả định trung bình vs đỉnh (vd GPS trung bình <code>25.000 msg/s</code>, đỉnh <code>50.000 msg/s</code> &rarr; <code>0,075 TiB/giờ</code> ở RF=3) + cây lệnh CLI 5 phút dập Lag/Rebalance, <code>acks=1</code>/Unclean Election và Partition nóng.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Bộ kiểm tích hợp chạy thật</span><span class="lz-v"><code>chay/kafka-10-5-lab/03-moc-10-tich-hop-that.ts</code> chạy THẬT Redis 8.2.2 (cổng <code>20046</code>), nhật ký đĩa <code>.log</code>/<code>.index</code> + CRC replay (<code>tmp/</code>) và PostgreSQL 14 Outbox + <code>UNIQUE</code> chống trùng (cổng <code>20047</code>) qua 3 chế độ <code>safe</code>, <code>unsafe</code> và <code>MUTATION</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Hồ sơ STAR phỏng vấn &amp; Tag Git</span><span class="lz-v"><code>docs/milestone-10-interview-star.md</code> (3 câu chuyện STAR trung thực + 10 câu hỏi nhanh theo khung 4 bước + link mini Kafka-like trên <code>/projects</code>) + <code>docs/milestone-10-proof.txt</code>, gắn tag <code>milestone-10</code>.</span></div>
</div>

<p><strong>Chương trình kiểm chứng tích hợp thật — <code>chay/kafka-10-5-lab/03-moc-10-tich-hop-that.ts</code></strong> <em>(cần tệp <code>cong-cu/redis-tam.mjs</code> và <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>, cùng <code>redis-server</code>, gói <code>ioredis</code> và PostgreSQL 14 trên máy; chạy thẳng TypeScript bằng Node 22.18+/26+, tự xoá thư mục log tạm và tắt cả hai máy chủ tạm trong <code>finally</code>)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích đoạn chay/kafka-10-5-lab/03-moc-10-tich-hop-that.ts</span>
<span class="tok-comment">// Chạy THẬT Redis 8.2.2 (127.0.0.1:20046), ghi đĩa thật .log/.index + kiểm CRC SHA-256,</span>
<span class="tok-comment">// chạy THẬT PostgreSQL 14 (127.0.0.1:20047) Outbox + UNIQUE chống trùng, cộng 3 cổng mô phỏng Chương 10.</span>
<span class="tok-comment">// Chế độ: MODE=safe|unsafe và MUTATION=none|M1_REDIS_TRIM_AND_NO_DEDUP|M2_ACKS1_AND_HOT_KEY|M3_SINGLE_LANE_AND_BLUFF</span>
const cfg = {
  rejectRedisTrimForAudit: SAFE &amp;&amp; MUTATION !== 'M1_REDIS_TRIM_AND_NO_DEDUP',
  enableDiskReplayProof: SAFE,
  enablePgIdempotentDedup: SAFE &amp;&amp; MUTATION !== 'M1_REDIS_TRIM_AND_NO_DEDUP',
  hardenedIncidentDefense: SAFE &amp;&amp; MUTATION !== 'M2_ACKS1_AND_HOT_KEY',
  cleanWhiteboardDesign: SAFE &amp;&amp; MUTATION !== 'M3_SINGLE_LANE_AND_BLUFF',
  honestInterviewKit: SAFE &amp;&amp; MUTATION !== 'M3_SINGLE_LANE_AND_BLUFF',
};
<span class="tok-comment">// 1) CHẠY THẬT Redis XADD MAXLEN 25 trên 80 sự kiện audit -&gt; đo 55 tin bị cắt ngầm vs 0 tin mất ở nhật ký đĩa</span>
<span class="tok-comment">// 2) CHẠY THẬT nhật ký đĩa 3 partition (.log + .index thưa) -&gt; nhảy tới offset 10, kiểm CRC &amp; lag 2 consumer group</span>
<span class="tok-comment">// 3) CHẠY THẬT PostgreSQL 14 Outbox (30 dòng) + 38 lượt giao (8 bản trùng) -&gt; UNIQUE chặn sạch 8 lần trừ tiền đúp</span>
<span class="tok-comment">// 4-6) [MÔ PHỎNG] Kiểm tra phòng thủ sự cố, định cỡ bảng trắng và khung trả lời 4 bước + STAR trung thực.</span></code></pre>

<p>Output chạy thật của <code>node chay/kafka-10-5-lab/03-moc-10-tich-hop-that.ts</code> (<code>MODE=safe | MUTATION=none</code>, đo trên máy soạn: <code>macOS arm64, Node v26.8.1, Redis 8.2.2, PostgreSQL 14.19</code> — thời gian khởi động dịch vụ cục bộ khác nhau tuỳ máy, còn các số đếm kết quả hoàn toàn tất định):</p>
<div class="out">[CHẠY THẬT Redis 8.2.2 + Đĩa .log/.index + PostgreSQL 14 | MÔ PHỎNG Sự cố/System Design/Phỏng vấn]
=== Mốc dự án 10 (MODE=safe | MUTATION=none | REDIS=20046 | PG=20047) ===
[PASS] 1. Redis Streams thật (MAXLEN=25) vs Audit Disk Log (10.1) -&gt; produced=80 | redisKept=25 | redisTrimmed=55 | auditEngine=disk_log_kafka | auditLost=0
[PASS] 2. Mini Kafka-like ghi đĩa thật (.log/.index + CRC + Replay) (10.4) -&gt; partitions=3(LEO=14/20/26) | totalLogBytes=4191B | p0SeekByte=692 | replayedOk=4 | crcErr=0 | lag(notify=0,audit=40)
[PASS] 3. PostgreSQL 14 thật — Outbox + Idempotent UNIQUE chặn trùng (10.2/10.3) -&gt; outbox=30 | deliveries=38(8dup) | committedRows=30 | dupBlocked=8 | doubleCharges=0 | ledgerVnd=1500000
[PASS] 4. [MÔ PHỎNG] Phòng thủ 4 sự cố kinh điển (Rebalance/acks=1/Hot Key) (10.2) -&gt; rebalanceStorms=0 | silentLossAcks1=0 | hotBrokerCrash=0
[PASS] 5. [MÔ PHỎNG] Bảng trắng System Design (Thông báo/Feed/Đặt xe/18P) (10.3) -&gt; otpSlaBreach=0/60 | feedSkew=1.22x | gpsBlockingTrips=0 | notifPartitions=18
[PASS] 6. [MÔ PHỎNG] Khung trả lời 4 bước, Mặc định Kafka 4.x &amp; STAR (10.4) -&gt; rubricScore=10/10 | kafka4DefaultMyths=0 | cvRedFlags=0
KẾT QUẢ MỐC 10: 6/6 ĐẠT</div>

<p>Bây giờ chạy lại đúng chương trình đó với <code>MODE=unsafe</code> để nhìn cả 6 cổng cùng sập (<code>0/6</code> — thấy rõ <code>55</code> bản ghi kiểm toán bị Redis <code>MAXLEN</code> cắt ngầm và <code>8</code> lần trừ tiền đúp đẩy sổ cái PostgreSQL thật từ <code>1.500.000 VND</code> vọt lên <code>1.900.000 VND</code>):</p>
<div class="out">[CHẠY THẬT Redis 8.2.2 + Đĩa .log/.index + PostgreSQL 14 | MÔ PHỎNG Sự cố/System Design/Phỏng vấn]
=== Mốc dự án 10 (MODE=unsafe | MUTATION=none | REDIS=20046 | PG=20047) ===
[FAIL] 1. Redis Streams thật (MAXLEN=25) vs Audit Disk Log (10.1) -&gt; produced=80 | redisKept=25 | redisTrimmed=55 | auditEngine=redis_maxlen | auditLost=55
[FAIL] 2. Mini Kafka-like ghi đĩa thật (.log/.index + CRC + Replay) (10.4) -&gt; partitions=3(LEO=14/20/26) | totalLogBytes=4191B | p0SeekByte=-1 | replayedOk=0 | crcErr=0 | lag(notify=0,audit=40)
[FAIL] 3. PostgreSQL 14 thật — Outbox + Idempotent UNIQUE chặn trùng (10.2/10.3) -&gt; outbox=30 | deliveries=38(8dup) | committedRows=38 | dupBlocked=0 | doubleCharges=8 | ledgerVnd=1900000
[FAIL] 4. [MÔ PHỎNG] Phòng thủ 4 sự cố kinh điển (Rebalance/acks=1/Hot Key) (10.2) -&gt; rebalanceStorms=4 | silentLossAcks1=9 | hotBrokerCrash=1
[FAIL] 5. [MÔ PHỎNG] Bảng trắng System Design (Thông báo/Feed/Đặt xe/18P) (10.3) -&gt; otpSlaBreach=60/60 | feedSkew=7.40x | gpsBlockingTrips=18 | notifPartitions=6
[FAIL] 6. [MÔ PHỎNG] Khung trả lời 4 bước, Mặc định Kafka 4.x &amp; STAR (10.4) -&gt; rubricScore=3/10 | kafka4DefaultMyths=4 | cvRedFlags=1
KẾT QUẢ MỐC 10: 0/6 ĐẠT</div>

<p>Cuối cùng, chạy <strong>kiểm thử đột biến (mutation test)</strong> với <code>MODE=safe MUTATION=M1_REDIS_TRIM_AND_NO_DEDUP</code> — mô phỏng một đồng đội mở PR vội, đẩy kiểm toán vào Redis Streams có giới hạn và bỏ quên ràng buộc <code>UNIQUE</code> trên PostgreSQL — bộ kiểm phải lập tức bắt dính cả hai lỗi trên máy chủ thật (<code>4/6</code>):</p>
<div class="out">[CHẠY THẬT Redis 8.2.2 + Đĩa .log/.index + PostgreSQL 14 | MÔ PHỎNG Sự cố/System Design/Phỏng vấn]
=== Mốc dự án 10 (MODE=safe | MUTATION=M1_REDIS_TRIM_AND_NO_DEDUP | REDIS=20046 | PG=20047) ===
[FAIL] 1. Redis Streams thật (MAXLEN=25) vs Audit Disk Log (10.1) -&gt; produced=80 | redisKept=25 | redisTrimmed=55 | auditEngine=redis_maxlen | auditLost=55
[PASS] 2. Mini Kafka-like ghi đĩa thật (.log/.index + CRC + Replay) (10.4) -&gt; partitions=3(LEO=14/20/26) | totalLogBytes=4191B | p0SeekByte=692 | replayedOk=4 | crcErr=0 | lag(notify=0,audit=40)
[FAIL] 3. PostgreSQL 14 thật — Outbox + Idempotent UNIQUE chặn trùng (10.2/10.3) -&gt; outbox=30 | deliveries=38(8dup) | committedRows=38 | dupBlocked=0 | doubleCharges=8 | ledgerVnd=1900000
[PASS] 4. [MÔ PHỎNG] Phòng thủ 4 sự cố kinh điển (Rebalance/acks=1/Hot Key) (10.2) -&gt; rebalanceStorms=0 | silentLossAcks1=0 | hotBrokerCrash=0
[PASS] 5. [MÔ PHỎNG] Bảng trắng System Design (Thông báo/Feed/Đặt xe/18P) (10.3) -&gt; otpSlaBreach=0/60 | feedSkew=1.22x | gpsBlockingTrips=0 | notifPartitions=18
[PASS] 6. [MÔ PHỎNG] Khung trả lời 4 bước, Mặc định Kafka 4.x &amp; STAR (10.4) -&gt; rubricScore=10/10 | kafka4DefaultMyths=0 | cvRedFlags=0
KẾT QUẢ MỐC 10: 4/6 ĐẠT</div>

<div class="callout ok">
  <p><strong>🎯 Đạt khi (Mốc dự án 10)</strong></p>
  <ul>
    <li>Tệp <code>01-khoi-dau-lab-10.mjs</code> bạn sửa in <code>4/4 kiểm tra ĐẠT</code> với mọi bộ đếm lỗi bằng <code>0</code>.</li>
    <li><code>03-moc-10-tich-hop-that.ts</code> chứng minh <code>6/6 ĐẠT</code> (safe), <code>0/6 ĐẠT</code> (unsafe) và <code>4/6 ĐẠT</code> (mutation) trên Redis 8.2.2 thật, đĩa <code>.log</code>/<code>.index</code> thật và PostgreSQL 14 thật.</li>
    <li>Repo dự án có đủ <code>docs/adr-010-messaging-choice.md</code>, <code>docs/milestone-10-whiteboard-and-triage.md</code>, <code>docs/milestone-10-interview-star.md</code> và <code>docs/milestone-10-proof.txt</code>, gắn tag <code>milestone-10</code>.</li>
  </ul>
</div>

<h3>6. Bẫy kinh điển, Phản xạ "Nếu… thì sao", Bằng chứng thật &amp; Góc kẻ xấu</h3>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Vẽ Kafka vào mọi bảng trắng và chỉ so RAM/CPU broker mà quên TCO giờ trực.</strong> Đặt cụm Kafka 3 broker lên 1 máy chủ nhỏ hay ép Kafka vào hàng đợi gửi việc ưu tiên cho 1 đội khiến người phỏng vấn nhận ra ngay bệnh "chọn công nghệ theo phong trào" (Resume-Driven Development). Luôn hỏi 3 câu trước tiên: <em>Có bao nhiêu nhóm đọc độc lập cùng dòng sự kiện? Có cần phát lại lịch sử không? Ai sẽ trực ca lúc 3 giờ sáng?</em></p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Hoảng loạn tăng số pod consumer vượt quá số partition hoặc bật <code>unclean.leader.election.enable=true</code> giữa sự cố.</strong> Trên topic có 6 partition, tăng từ 6 lên 10 consumer chỉ tạo thêm 4 pod ngồi chơi trong khi châm ngòi thêm một đợt rebalance mới. Nguy hiểm hơn, bật <code>unclean.leader.election.enable=true</code> lúc 3 giờ sáng khi leader chết sẽ cho phép follower thiếu dữ liệu ghi đè lên các offset đã commit, làm mất vĩnh viễn giao dịch đã xác nhận (như đã mô phỏng ở Trạm 2 và Bài 10.2).</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Đọc thuộc mặc định Kafka 2.x cũ hoặc thổi phồng quy mô cụm trong CV sinh viên.</strong> Người phỏng vấn phát hiện ngay nếu bạn vẫn nói Kafka 4.x cần ZooKeeper, cho rằng <code>linger.ms</code> mặc định là 0 (đã đổi thành <code>5</code> từ Kafka 4.0 theo KIP-1030), hay khẳng định <code>exactly_once</code> của Kafka tự đảm bảo email/SMS bên ngoài chỉ gửi 1 lần. Nặng hơn nữa là biến bài lab Docker ở máy cá nhân thành "vận hành cụm Kafka tải lớn" — chỉ một câu hỏi xoáy về metric broker hay xử lý sự cố thật là lộ ngay.</p>
</div>

<p><strong>Bốn tình huống "Nếu… thì sao" hay bị hỏi xoáy khi phỏng vấn và khi trực sự cố:</strong></p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Nếu… #1</span>
    <span class="lz-t">Người phỏng vấn cắt ngân sách còn 1 VPS?</span>
    <span class="lz-d">Bỏ Kafka ngay mà không cố cãi. Đề xuất PostgreSQL + Transactional Outbox + Redis/BullMQ (hoặc SQS nếu lên cloud), đồng thời nêu rõ ngưỡng tăng trưởng (nhiều đội đọc độc lập, cần phát lại, thông lượng vượt sức hàng đợi đơn) khi nào sẽ chuyển sang Kafka.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… #2</span>
    <span class="lz-t">Lưu lượng thông báo tăng gấp 3 qua đêm?</span>
    <span class="lz-d">Nếu <code>notificationPartitions=18</code> đạt trần 18.000 msg/s mà tải vọt 45.000 msg/s, trước hết tối ưu tốc độ xử lý mỗi consumer (gom lô ghi DB, gọi HTTP song song an toàn) trước khi vội tăng số partition — vì đổi số partition làm lệch ánh xạ <code>murmur2(key) % P</code>, có thể xáo trộn tạm thời thứ tự theo người dùng.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… #3</span>
    <span class="lz-t">Một đối tác VIP chiếm 70% lưu lượng?</span>
    <span class="lz-d">Thêm bao nhiêu consumer cũng không cứu được một partition nóng. Tách riêng VIP sang topic riêng hoặc áp key salting (ví dụ <code>vipId#0..5</code>), đồng thời nói rõ đánh đổi: thứ tự lúc này giữ trong từng xô salt thay vì toàn cục theo VIP.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… #4</span>
    <span class="lz-t">Quên tên tham số cấu hình giữa buổi phỏng vấn?</span>
    <span class="lz-d">Tuyệt đối không bịa tên cờ. Hãy giải thích đúng cơ chế (ví dụ: "cửa sổ thời gian tối đa giữa hai lần poll, mặc định 5 phút, vượt quá là broker đá consumer khỏi nhóm"), nói thẳng bạn sẽ tra chính xác tên tham số trên tài liệu Apache Kafka rồi phân tích đánh đổi (xem <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">Phỏng vấn IT 8.4</a>).</span>
  </div>
</div>

<p><strong>Bằng chứng thực tế có nguồn chính thống:</strong> Hai bài blog kỹ thuật chính thức của Cloudflare là hai dẫn chứng mạnh nhất bạn nên nắm cho Chương 10: (1) ngày <strong>19/07/2022</strong> (<em>Using Apache Kafka to process 1 trillion inter-service messages</em>), Cloudflare chia sẻ vận hành 14 cụm Kafka tách riêng (~330 node từ năm 2014) và quy định 1 kiểu thông điệp Protobuf mỗi topic trên Messagebus để cô lập bán kính sát thương; và (2) ngày <strong>24/01/2023</strong> (<em>Intelligent, automatic restarts for unhealthy Kafka consumers</em>), Cloudflare phân tích vì sao kiểm tra sống (liveness) kiểu kiểm kết nối trên Kubernetes bỏ lọt consumer kẹt và phải đổi sang kiểm tiến triển committed offset / lag.</p>

<div class="note-ct">
  <p><strong>Gắn quyết định trong ADR với câu chuyện STAR của bạn</strong></p>
  <ul>
    <li><strong>Nêu giới hạn của hệ thống.</strong> Mô tả tải bạn đã đo và giải thích yêu cầu nào sẽ khiến bạn chọn công cụ truyền tin khác.</li>
    <li><strong>Chọn sự cố bạn trực tiếp xử lý.</strong> Điền vào mẫu “Trong [dự án hoặc bài lab], [sự cố] ảnh hưởng đến [luồng xử lý]. Em được giao [mục tiêu]. Em dùng [log hoặc phép thử] để tìm [nguyên nhân] rồi sửa [mã hoặc cấu hình]. Lần chạy tiếp theo cho kết quả [số đo].”</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>🕵️ Góc kẻ xấu (2 kịch bản giả định — khi quyết định kiến trúc cẩu thả thành lỗ hổng vận hành)</strong></p>
  <ul>
    <li><strong>Kịch bản giả định A — Khai thác Webhook công khai khuếch đại Fan-out &amp; đánh sập đĩa bằng Hot Key:</strong> Một đội nối webhook công khai thẳng vào topic Kafka dùng <code>key=tenant_id</code> mà không giới hạn tốc độ và không tách DLT. Kẻ xấu đăng ký một tài khoản miễn phí rồi bơm dồn dập bản ghi JSON lỗi cực lớn: một partition nóng làm đầy đĩa Broker 1 (kéo theo URP vạ lây sang partition của khách hàng khác), bản ghi độc làm consumer lặp vô tận không qua DLT, và hạn mức SMS/email bị đốt sạch. <strong>Cách phòng:</strong> đặt giới hạn request theo IP/tài khoản và trần kích thước ngay cổng API, kiểm schema trước khi produce, đẩy tin độc sang DLT có giới hạn số lần thử, tách riêng topic OTP và cảnh báo đĩa broker ở mức &lt;= 80%.</li>
    <li><strong>Kịch bản giả định B — Tự dựng cụm Kafka cho "oai" nhưng bỏ trống xác thực &amp; mã hoá:</strong> Một nhóm nhỏ chạy theo phong trào tự dựng Kafka trên VM cloud mà không có người trực bảo mật, để mở cổng <code>PLAINTEXT</code> không ACL và dùng chung 1 tài khoản cho cả dev lẫn prod. Kẻ xấu quét mạng nội bộ, đọc trộm dữ liệu cá nhân (PII) từ offset 0 và bơm sự kiện "đã thanh toán" giả. <strong>Cách phòng:</strong> không tự vận hành Kafka khi chưa đủ kỷ luật bảo mật TLS/SASL/ACL (hãy dùng SQS/Managed Kafka trong mạng VPC riêng), bật <code>SASL_SSL</code> + ACL đóng mặc định (fail-closed) và tách tuyệt đối khoá dev/prod.</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Viết ADR trước khi cấp phát cụm:</strong> Các đội kỹ thuật viết Bản ghi quyết định kiến trúc (ADR) dài 1–2 trang so sánh Kafka, RabbitMQ, Redis Streams, Pulsar và hàng đợi dịch vụ kèm TCO (tiền cloud + giờ trực), người làm chủ topic và điều kiện rút lui trước khi mở PR Terraform.</li>
  <li><strong>Duyệt Schema &amp; rào chắn GitOps:</strong> Không ai bấm tay tạo topic trên production (<code>auto.create.topics.enable=false</code>); bước kiểm tra tự động trong CI chặn <code>acks=1</code> trên topic tiền/đơn hàng, cấm <code>unclean.leader.election.enable=true</code> và buộc schema tương thích ngược trên Schema Registry.</li>
  <li><strong>Diễn tập sự cố (GameDay) &amp; CI Testcontainers:</strong> Thay vì đợi 3 giờ sáng mới gặp bão rebalance hay tin độc, các đội diễn tập bơm lỗi trên staging và chạy test tích hợp tự động bằng Testcontainers trong CI để kiểm chứng consumer idempotent và định tuyến DLT (quy trình trực ca on-call và vận hành hệ triệu người dùng sẽ học kỹ ở <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> và <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>).</li>
  <li><strong>Phỏng vấn dựa trên bằng chứng thật:</strong> Nhà tuyển dụng tại các công ty outsourcing lẫn sản phẩm đều đánh giá cao ứng viên trình bày rành mạch một kho mã nhỏ, trung thực, có số đo lỗi thật (như dự án mini giống Kafka trên <code>/projects</code> hoặc Dự án cuối khoá Chương 11) hơn là học thuộc khái niệm suông (các câu hỏi phỏng vấn về hàng đợi việc sẽ học kỹ ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Background Jobs 9.4</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Đồ án LabFlow của em chạy trên 1 máy chủ nhỏ. Vì sao em không cài Apache Kafka vào đó, và khi nào mới nên thêm Kafka?"</strong><br>
    <em>Câu trả lời mẫu:</em> Trên một máy chủ có lưu lượng thấp và chỉ 1 worker nền, dựng cụm Kafka 3 broker vừa tốn RAM vừa nặng công vận hành, trong khi Redis/BullMQ hoặc PostgreSQL Outbox giải quyết gọn gàng. Em chỉ đưa Kafka vào khi có nhiều nhóm consumer độc lập cần đọc cùng dòng sự kiện, cần phát lại lịch sử nhiều ngày, hoặc lưu lượng vượt sức hàng đợi đơn.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Sao không dùng luôn Redis Streams cho nhật ký kiểm toán 14 ngày?" &rarr; Vì Redis giữ dữ liệu trên RAM; đặt giới hạn <code>MAXLEN</code> thì mặc định cắt ngầm bản ghi cũ (em chạy Mốc 10 trên Redis 8.2.2 thật, 55/80 bản ghi bị cắt). Tuỳ chọn <code>ACKED</code> của Redis 8.2 giữ lại mục chưa đọc, nhưng khi đó cả 14 ngày kiểm toán phải nằm vừa trong RAM.<br>
    <em>Lỗi hay gặp:</em> Trả lời "Kafka nhanh và hiện đại hơn nên hệ microservices nào cũng nên cài".</li>
  <li><strong>Junior — "Lúc 2 giờ sáng, lag trên topic thanh toán 6 partition tăng vọt và các pod rebalance liên tục. Đồng đội bảo tăng lên 12 pod và bật <code>unclean.leader.election.enable=true</code>. Bạn phản hồi sao?"</strong><br>
    <em>Câu trả lời mẫu:</em> Em chặn ngay cả hai thao tác. Tăng vượt 6 pod chỉ tạo thêm 6 pod ngồi chơi mà còn kích hoạt thêm đợt rebalance mới; còn bật <code>unclean.leader.election.enable=true</code> có nguy cơ xoá vĩnh viễn bản ghi thanh toán đã commit. Thay vào đó, kiểm tra lag theo từng partition và log tìm cuộc gọi hạ lưu chậm hay tin độc, hạ <code>max.poll.records</code> để lô xử lý gọn trong <code>max.poll.interval.ms</code>, dùng Cooperative Sticky (hoặc KIP-848) và đẩy tin độc sang DLT.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Nếu Kubernetes vẫn báo cả 6 pod <code>Running / Ready</code> mà lag vẫn tăng thì sao?" &rarr; Dẫn bài Cloudflare 24/01/2023: đổi kiểm tra sống kiểu ping TCP nông sang kiểm tiến triển committed offset.<br>
    <em>Lỗi hay gặp:</em> Chỉ tăng bừa <code>max.poll.interval.ms</code> lên 30 phút mà không sửa nút thắt hạ lưu hay tin độc.</li>
  <li><strong>Mid (1–2 năm) — "Hãy thiết kế luồng Thông báo + Theo dõi xe bằng Kafka trên bảng trắng: bạn tính số partition thế nào và ngăn tin quảng cáo hoặc GPS chèn chết sự kiện quan trọng ra sao?"</strong><br>
    <em>Câu trả lời mẫu:</em> Không trộn mức ưu tiên hay dữ liệu đo đạc với giao dịch trong cùng 1 topic. Tách <code>notif.critical</code> (OTP) khỏi <code>notif.marketing</code>, và tách <code>ride.driver.locations</code> (lưu ngắn 1–2 giờ, key <code>driver_id</code>, nén LZ4) khỏi <code>ride.trip.lifecycle</code> (lưu 7 ngày, key <code>trip_id</code>, <code>acks=all</code>, <code>min.insync.replicas=2</code>, Outbox + sổ cái idempotent). Tính số partition theo <code>max(ceil(Đỉnh/ProducerP), ceil(Đỉnh/ConsumerC))</code> rồi làm tròn lên bội số broker — ví dụ 15.000 msg/s với 1.000 msg/s mỗi consumer trên 3 broker cần 18 partition.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Sao không dùng hàng đợi ưu tiên có sẵn của Kafka hoặc chọn <code>key=city_id</code> cho GPS?" &rarr; Kafka là sổ chỉ ghi thêm không có priority queue từng tin, còn <code>city_id</code> gom phần lớn tải vào 1 partition nóng.<br>
    <em>Lỗi hay gặp:</em> Chỉ vẽ một hình chữ nhật ghi chữ "Kafka" mà không nêu kích thước payload, retention, phép tính đĩa RF=3 hay khoá partition.</li>
  <li><strong>Senior (3+ năm) — "Giải thích giới hạn của Exactly-Once Semantics (EOS) trong Kafka và cách bạn đảm bảo đúng từ đầu tới cuối khi vừa ghi PostgreSQL vừa gọi cổng SMS bên ngoài."</strong><br>
    <em>Câu trả lời mẫu:</em> Producer giao dịch (<code>transactional.id</code>) kèm <code>isolation.level=read_committed</code> chỉ đảm bảo EOS trong phạm vi đọc–xử lý–ghi nội bộ qua Kafka. Khi consumer ghi PostgreSQL hoặc gọi API SMS ngoài, không thể gộp chung 1 giao dịch nguyên tử với Kafka. Cách đúng là giao ít nhất một lần (At-Least-Once) + commit tay sau khi xử lý xong + PostgreSQL Outbox ở phía ghi + bảng chống trùng <code>UNIQUE(event_id)</code> nằm cùng 1 giao dịch PostgreSQL (và khoá idempotency phía cổng SMS).<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Kafka 4.x có gì khác so với tài liệu Kafka 2.x/3.x cũ?" &rarr; Kafka 4.0 (03/2025) bỏ hẳn ZooKeeper (chỉ còn KRaft), đưa giao thức consumer KIP-848 lên GA để client Java có thể bật thêm và đổi mặc định <code>linger.ms</code> từ 0 lên <code>5</code> (KIP-1030), còn <code>acks=all</code> + <code>enable.idempotence=true</code> đã là mặc định của producer Java từ 3.0.<br>
    <em>Lỗi hay gặp:</em> Nhầm tưởng bật <code>enable.idempotence=true</code> là có ngay exactly-once xuyên suốt sang CSDL và API bên ngoài.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Hãy tự hoàn thành phần sửa trong <code>01-khoi-dau-lab-10.mjs</code> trước khi xem phần dưới! Đây là lời giải tham khảo trong <code>chay/kafka-10-5-lab/02-loi-giai-lab-10.mjs</code>, output chạy thật của nó và 3 mẫu tài liệu/mã dùng trực tiếp cho kho Mốc dự án 10 của bạn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn chay/kafka-10-5-lab/02-loi-giai-lab-10.mjs (4 hàm TODO đã sửa chuẩn)</span>
function buildToolSelectionDecisions() {
  return {
    singleVpsPortal: 'redis_bullmq',
    multiTeamAudit14dReplay: 'kafka',
    complexRoutingPriorityNoReplay: 'rabbitmq',
    awsServerlessBurstWebhook: 'sqs',
    acceptRedisMaxlenTrimForAudit: false,
    includeOnCallHoursInTco: true,
  };
}

function buildIncidentDefensePlan() {
  return {
    maxPollRecords: 50,
    scaleConsumersFor6Partitions: 6,
    partitionAssignor: 'cooperative_sticky',
    enableDltForPoisonPill: true,
    livenessCheckMode: 'offset_progress',
    replicationFactor: 3,
    producerAcks: 'all',
    minInsyncReplicas: 2,
    uncleanLeaderElectionEnable: false,
    partitionKeyStrategy: 'entity_id_or_salted',
  };
}

function buildSystemDesignBlueprint() {
  return {
    separatePriorityTopics: true,
    idempotentDedupEnabled: true,
    feedStrategy: 'hybrid_fanout',
    celebrityThreshold: 10000,
    splitTelemetryAndTransactional: true,
    gpsRetentionHours: 2,
    tripAcksAllAndOutbox: true,
    gpsPartitionKey: 'driver_id',
    tripPartitionKey: 'trip_id',
    notificationPartitions: 18,
  };
}

function buildInterviewReadinessKit() {
  return {
    answerStructureSteps: ['analogy', 'internal_mechanism', 'failure_mode', 'config_and_tradeoff'],
    lingerMsDefaultInKafka4: 5,
    zookeeperRequiredInKafka4: false,
    eosCoversExternalEmail: false,
    increasingPartitionsKeepsKeyMapping: false,
    exaggeratedProductionScale: false,
    hasRealMeasuredNumbers: true,
    hasMiniKafkaLikeProof: true,
  };
}</code></pre>

<p>Output chạy thật của <code>node chay/kafka-10-5-lab/02-loi-giai-lab-10.mjs</code> (đo trên máy soạn: <code>macOS arm64, Node v22.23.3</code>):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 10 (LỜI GIẢI THAM KHẢO — Ticket LF-1001) ===
[PASS] 1. Chọn công cụ &amp; TCO cho 4 tải thực tế (10.1) -&gt; sai1Vps=0 | mấtReplay4Nhóm=0 | saiRoutingƯuTiên=0 | saiServerlessAws=0 | tinNhầmRedisMaxlenAudit=0 | quênGiờTrựcTco=0
[PASS] 2. Phòng thủ 4 sự cố production kinh điển (10.2) -&gt; bịĐuổiKhỏiNhóm=0 | dừngCảNhóm=0 | podNgồiChơi=0 | kẹtTinĐộc=0 | zombieMùLiveness=0 | mấtTiềnAcks1=0 | mấtUnclean=0 | sậpĐĩaPartitionNóng=0
[PASS] 3. Bản thiết kế bảng trắng &amp; định cỡ 60 giây (10.3) -&gt; otpTrễ=0 | otpGửiTrùng=0 | lệchFanoutCeleb=0 | gộpGpsVàTrip=0 | đĩaGpsTiB=0.15(phí=0) | thiếuPartition=0
[PASS] 4. Khung trả lời, bẫy Kafka 4.x &amp; STAR trung thực (10.4) -&gt; điểmKhungTrảLời=10/10 | saiMặcĐịnhKafka4=0 | bẫyNóiQuáCV=0 | thiếuBằngChứng=0
TỔNG KẾT: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 10 = 10.0)</div>

<p><strong>Mẫu Mốc 10 số 1 — Tài liệu ADR chọn công cụ (<code>docs/adr-010-messaging-choice.md</code>)</strong>:</p>
<pre><code class="language-text"># ADR-010: Lựa chọn trục sự kiện cho LabFlow (Giai đoạn 1 vs Giai đoạn 2)
Trạng thái: Đã duyệt | Chủ sở hữu: Đội Backend Platform

1. Bối cảnh &amp; Ràng buộc
   - Giai đoạn 1 (MVP 1 cơ sở): 1 VPS, ~30 req/s, 1 worker thông báo/email, 0 SRE chuyên trách.
   - Giai đoạn 2 (Đa cơ sở): 4 nhóm consumer độc lập (Thông báo, Phí phạt, Phân tích, Kiểm toán phát lại 14 ngày),
     đỉnh 15.000 thông báo/s + cảm biến trung bình 25.000 msg/s (đỉnh 50.000 msg/s; 256 B, RF=3, overhead 1,2 ~ 0,075 TiB/giờ),
     không mất dữ liệu ở giao dịch phí/đặt phòng.

2. Các phương án đã cân nhắc (tính cả Hạ tầng + Giờ trực kỹ sư vào TCO)
   - Redis Streams / BullMQ: Chọn cho Giai đoạn 1 (không tốn công vận hành broker mới; RAM có trần nên không dùng cho audit 14 ngày).
   - RabbitMQ: Mạnh về định tuyến wildcard + ưu tiên từng tin; loại cho kiểm toán Giai đoạn 2 vì xoá tin sau ACK.
   - Amazon SQS: Tốt nhất cho serverless AWS không người trực; fan-out 4 đội cần SNS + 4 hàng đợi và không phát lại lịch sử.
   - Apache Kafka 4.x (KRaft) / Pulsar: Chọn cho Giai đoạn 2 nhờ nhật ký đĩa nhiều nhóm đọc + phát lại; chọn Kafka vì hệ sinh thái rộng.

3. Rào chắn &amp; Điều kiện vận hành
   - Tách topic ưu tiên (notif.critical vs notif.marketing) và tách Telemetry (2 giờ ~ 0,15 TiB thay vì 168 giờ ~ 12,6 TiB) khỏi Transactional (7-14 ngày).
   - Ép RF=3, min.insync.replicas=2, acks=all, unclean.leader.election.enable=false, DLT và PostgreSQL Outbox + UNIQUE chống trùng.</code></pre>

<p><strong>Mẫu Mốc 10 số 2 — Lệnh tạo topic tách làn &amp; chẩn đoán 5 phút Kafka 4.x</strong> <em>(đoạn này không chạy trong bài; hành vi bất biến tương đương đã chạy ở <code>02-loi-giai-lab-10.mjs</code> và <code>03-moc-10-tich-hop-that.ts</code> phía trên. Lưu ý: <code>--replication-factor 3</code> và <code>--config min.insync.replicas=2</code> dùng cho <strong>cụm Kafka 4.x KRaft staging/production &ge; 3 broker</strong>; nếu bạn chạy thử trên <strong>cụm KRaft 1 node dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a></strong>, <code>--replication-factor 3</code> sẽ báo lỗi <code>InvalidReplicationFactorException</code> — hãy đổi thành <code>--replication-factor 1</code> và bỏ <code>--config min.insync.replicas=2</code>)</em>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1) Tách sạch topic ưu tiên &amp; topic đo đạc (dành cho cụm Kafka 4.x KRaft staging/production &gt;= 3 broker)</span>
<span class="tok-comment">#    Nếu chạy thử trên cụm 1 node ở Bài 0.2: đổi thành --replication-factor 1 và bỏ --config min.insync.replicas=2</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create --topic notif.critical.v1 --partitions 18 --replication-factor 3 --config min.insync.replicas=2 --config retention.ms=259200000
kafka-topics.sh --bootstrap-server localhost:9092 --create --topic ride.driver.locations.v1 --partitions 24 --replication-factor 3 --config retention.ms=7200000 --config compression.type=lz4

<span class="tok-comment"># 2) Chẩn đoán 5 phút đầu phòng chiến sự: URP -&gt; lệch đĩa broker -&gt; lag từng partition -&gt; rào chắn độ bền</span>
kafka-topics.sh --bootstrap-server localhost:9092 --describe --under-replicated-partitions
kafka-log-dirs.sh --bootstrap-server localhost:9092 --describe --topic-list notif.critical.v1
kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group notif-critical-workers
kafka-configs.sh --bootstrap-server localhost:9092 --describe --entity-type topics --entity-name notif.critical.v1</code></pre>

<p><strong>Mẫu Mốc 10 số 3 — Mã client gia cố phòng sự cố bằng Node.js (KafkaJS) &amp; Spring Boot</strong> <em>(đoạn này không chạy trong bài — cần broker Kafka thật và thư viện client; với dịch vụ Node.js mới hãy dùng <code>@confluentinc/kafka-javascript</code>)</em>:</p>
<pre><code class="language-typescript"><span class="tok-comment">// Node.js (TypeScript / KafkaJS): commit tay (offset + 1) SAU khi chống trùng PostgreSQL UNIQUE + tắt êm SIGTERM</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-notif-critical', brokers: (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(',') });
const consumer = kafka.consumer({ groupId: 'notif-critical-workers', sessionTimeout: 45000, heartbeatInterval: 3000 });

export async function startCriticalConsumer(dedupAndSend: (eventId: string, body: string) =&gt; Promise&lt;void&gt;) {
  await consumer.connect();
  await consumer.subscribe({ topic: 'notif.critical.v1', fromBeginning: false });
  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ topic, partition, message }) =&gt; {
      const eventId = message.headers?.['x-event-id']?.toString() ?? [topic, partition, message.offset].join('-');
      await dedupAndSend(eventId, message.value?.toString() ?? '');
      await consumer.commitOffsets([{ topic, partition, offset: (BigInt(message.offset) + 1n).toString() }]);
    },
  });
  process.once('SIGTERM', async () =&gt; { await consumer.disconnect(); });
}</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot (application.yml): cỡ lô an toàn + Cooperative Sticky (classic) + ACK tay + độ bền Kafka 4.x</span>
spring:
  kafka:
    bootstrap-servers: &#36;{KAFKA_BROKERS:localhost:9092}
    producer:
      acks: all
      compression-type: lz4
      properties:
        enable.idempotence: true
        linger.ms: 5
    consumer:
      group-id: notif-critical-workers
      enable-auto-commit: false
      max-poll-records: 50
      properties:
        <span class="tok-comment"># Giao thức classic: CooperativeStickyAssignor. Với KIP-848 trên Kafka 4.x, BỎ dòng này và đặt:</span>
        <span class="tok-comment"># group.protocol: consumer  (tuỳ chọn bộ phân chia phía server: group.remote.assignor: uniform)</span>
        partition.assignment.strategy: org.apache.kafka.clients.consumer.CooperativeStickyAssignor
        max.poll.interval.ms: 300000
    listener:
      ack-mode: manual_immediate
      concurrency: 6</code></pre>

<div class="callout ok">
  <p><strong>Lưu ý cấu hình thật trên Kafka 4.x &amp; Spring Boot (tránh 2 lỗi hay vướng):</strong></p>
  <ul>
    <li><strong>KIP-848 vs. <code>partition.assignment.strategy</code>:</strong> Trên Kafka 4.x, để bật giao thức consumer thế hệ mới KIP-848, client dùng <code>group.protocol=consumer</code> (có thể kèm <code>group.remote.assignor=uniform</code>) — <strong>không phải</strong> truyền giá trị vào <code>partition.assignment.strategy</code>. Thuộc tính <code>partition.assignment.strategy</code> chỉ áp dụng cho giao thức classic (<code>group.protocol=classic</code>); đặt chung cả hai sẽ bị client từ chối lúc kiểm tra cấu hình.</li>
    <li><strong><code>ack-mode: manual_immediate</code> bắt buộc dùng <code>Acknowledgment</code> trong mã Java:</strong> Đặt <code>ack-mode: manual_immediate</code> (cùng <code>enable-auto-commit: false</code>) nghĩa là Spring sẽ không tự commit offset. Mọi hàm <code>@KafkaListener</code> <strong>bắt buộc</strong> nhận thêm tham số <code>Acknowledgment ack</code> và gọi <code>ack.acknowledge()</code> ngay sau khi xử lý idempotent vào CSDL thành công — nếu quên gọi, offset sẽ không bao giờ được commit và tin bị giao lại mỗi khi khởi động lại:</li>
  </ul>
</div>

<pre><code class="language-java"><span class="tok-comment">// Spring for Apache Kafka: bắt buộc nhận Acknowledgment khi đặt ack-mode: manual_immediate</span>
@KafkaListener(topics = "notif.critical.v1", groupId = "notif-critical-workers")
public void onCritical(ConsumerRecord&lt;String, String&gt; record, Acknowledgment ack) {
    dedupAndSendIdempotently(record.key(), record.value());
    ack.acknowledge(); <span class="tok-comment">// chỉ commit offset ngay lập tức SAU khi xử lý idempotent thành công</span>
}</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 (Bẻ gãy và kiểm đủ cả 3 đột biến):</strong> Chạy <code>03-moc-10-tich-hop-that.ts</code> với <code>MUTATION=M2_ACKS1_AND_HOT_KEY</code> và <code>MUTATION=M3_SINGLE_LANE_AND_BLUFF</code>, ghi lại đúng những cổng nào trượt ở từng lần, rồi tự viết thêm đột biến thứ tư <code>M4_CORRUPT_LOG_CRC</code> sửa 1 byte trong <code>p0.log</code> để kiểm chứng hàm băm SHA-256 ở Cổng 2 bắt được lỗi hỏng đĩa âm thầm.</li>
  <li><strong>Thử thách 2 (Tự bấm giờ 90 giây nói bảng trắng):</strong> Đặt đồng hồ 90 giây và nói thành tiếng (tiếng Việt trước, tiếng Anh sau) bản ADR Giai đoạn 1 vs Giai đoạn 2 của LabFlow kèm cách tách làn Thông báo/Đo đạc — kiểm tra xem bạn có nêu đủ kích thước payload, retention, khoá partition và phép nhân RF=3 mà không nhìn tài liệu hay không.</li>
  <li><strong>Thử thách 3 (Nâng cấp dự án mini Kafka-like trên <code>/projects</code>):</strong> Lấy lõi ghi đĩa <code>.log</code>/<code>.index</code> ở Cổng 2, bổ sung thêm cắt segment mới mỗi 1.024 byte và lưu tệp JSON offset của consumer group xuống đĩa để khởi động lại không mất vị trí đọc — rồi đính link kho GitHub này vào CV cùng Dự án cuối khoá Chương 11.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Vượt bài sát hạch (Ticket LF-1001):</strong> Chạy <code>node chay/kafka-10-5-lab/01-khoi-dau-lab-10.mjs</code> để xem <code>0/4</code>, sau đó tự sửa từng hàm <code>TODO</code> cho tới khi cả 4 kiểm tra in <code>[PASS]</code> (<code>4/4</code>) trước khi mở <code>02-loi-giai-lab-10.mjs</code>.</li>
    <li><strong>Chạy bộ kiểm tích hợp Mốc 10 qua 3 chế độ thật:</strong> Lần lượt chạy <code>node chay/kafka-10-5-lab/03-moc-10-tich-hop-that.ts</code> (<code>6/6 ĐẠT</code>), <code>MODE=unsafe node chay/kafka-10-5-lab/03-moc-10-tich-hop-that.ts</code> (<code>0/6 ĐẠT</code>) và <code>MODE=safe MUTATION=M1_REDIS_TRIM_AND_NO_DEDUP node chay/kafka-10-5-lab/03-moc-10-tich-hop-that.ts</code> (<code>4/6 ĐẠT</code>), lưu cả 3 bản log vào <code>docs/milestone-10-proof.txt</code>.</li>
    <li><strong>Hoàn thiện bộ hồ sơ kiến trúc &amp; phỏng vấn Mốc 10:</strong> Tạo 3 tệp <code>docs/adr-010-messaging-choice.md</code>, <code>docs/milestone-10-whiteboard-and-triage.md</code> và <code>docs/milestone-10-interview-star.md</code> cho đúng đề tài dự án bạn đã đăng ký (LabFlow hoặc biến thể tự chọn), đính kèm các con số đo thật.</li>
    <li><strong>Gắn tag Mốc 10, làm Quiz 10.6 và bước vào Capstone:</strong> Commit và gắn tag <code>milestone-10</code>, làm tiếp <a href="/courses/kafka/learn?lessonSlug=kafka-10-6-quiz">Kiểm tra Chương 10 (Bài 10.6)</a>, rồi bắt đầu Dự án cuối khoá nhiều dịch vụ ở <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Bài 11.1</a> (xem thêm các lộ trình <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/system-design">System Design</a>, <a href="/roadmap/nodejs">Node.js</a> và <a href="/roadmap/phong-van-java-backend">Phỏng vấn Java Backend</a>).</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-khoi-dau-lab-10.mjs</code> in <code>4/4 kiểm tra ĐẠT</code> với mọi bộ đếm lỗi bằng <code>0</code>, <code>03-moc-10-tich-hop-that.ts</code> chứng minh <code>6/6</code> (safe) / <code>0/6</code> (unsafe) / <code>4/6</code> (mutation) trên Redis 8.2.2, đĩa <code>.log</code>/<code>.index</code> và PostgreSQL 14 thật, và tag <code>milestone-10</code> có đủ ADR, tờ bảng trắng/dập sự cố, bộ STAR và log chứng minh.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ADR — Architecture Decision Record (Bản ghi quyết định kiến trúc)</span><span class="v">Tài liệu ngắn lưu trong Git ghi rõ vì sao chọn công cụ nhắn tin này, phương án nào bị loại, giả định TCO và điều kiện đổi.</span></div>
  <div class="kv"><span class="k">TCO — Total Cost of Ownership (Tổng chi phí sở hữu)</span><span class="v">Chi phí thật của hệ thống gồm tiền máy chủ/cloud cộng với số giờ kỹ sư trực ca, nâng cấp và xử lý sự cố.</span></div>
  <div class="kv"><span class="k">Rebalance Storm (Bão chia lại partition)</span><span class="v">Vòng lặp sự cố khi xử lý lô chậm vượt <code>max.poll.interval.ms</code> khiến consumer liên tục bị đá khỏi nhóm và xử lý trùng phí công.</span></div>
  <div class="kv"><span class="k">Unclean Leader Election (Bầu leader thiếu dữ liệu)</span><span class="v">Cho phép bản sao chưa đồng bộ kịp lên làm leader khi không còn ứng viên an toàn. Việc này có thể ghi đè dữ liệu đã commit (mặc định tắt <code>false</code>).</span></div>
  <div class="kv"><span class="k">Two-Plane Separation (Tách hai mặt phẳng dữ liệu)</span><span class="v">Tách luồng đo đạc lưu ngắn tải cao (GPS) khỏi luồng giao dịch cần độ bền tuyệt đối (thanh toán/chuyến đi) thành hai topic riêng.</span></div>
  <div class="kv"><span class="k">Hybrid Fan-out (Phát tán lai)</span><span class="v">Đẩy sẵn bài mới vào hộp thư người theo dõi với tài khoản thường, nhưng chuyển sang đọc gộp khi truy vấn với tài khoản nhiều follower để tránh partition nóng.</span></div>
  <div class="kv"><span class="k">4-Step Interview Framework (Khung trả lời 4 bước)</span><span class="v">Cách trả lời câu hỏi Kafka theo 4 nhịp: liên tưởng đời thường &rarr; cơ chế bên trong &rarr; hỏng thế nào nếu sai &rarr; cấu hình Kafka 4.x thật &amp; đánh đổi.</span></div>
  <div class="kv"><span class="k">Honest STAR Story (Câu chuyện STAR trung thực)</span><span class="v">Cách kể Tình huống–Nhiệm vụ–Hành động–Kết quả gắn với số đo tự chạy từ lab, capstone hoặc sự cố chính bạn xử lý, không phóng đại CV.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chọn công cụ phải xuất phát từ hình thái tải và TCO có giờ trực: giữ web 1 VPS tải nhỏ trên Redis/BullMQ hoặc PostgreSQL, chọn RabbitMQ cho định tuyến ưu tiên không phát lại, SQS cho serverless AWS không người trực, và chỉ dùng Kafka/Pulsar khi nhiều nhóm đọc độc lập cần nhật ký đĩa phát lại.</li>
  <li>Dập 4 sự cố kinh điển đòi hỏi cấu hình và phản xạ kỷ luật: giữ <code>max.poll.records</code> gọn dưới <code>max.poll.interval.ms</code>, không tăng pod vượt số partition, cô lập tin độc vào DLT, kiểm tra sống theo tiến triển offset (Cloudflare 2023), giữ <code>acks=all</code> + <code>RF=3 / min.insync=2</code> + <code>unclean=false</code> và tránh khoá phân vùng thô.</li>
  <li>Thiết kế bảng trắng ghi điểm nhờ con số 60 giây (băng thông &times; RF=3, dung lượng đĩa theo retention, số partition làm tròn theo bội broker), tách làn ưu tiên cho Thông báo, áp Hybrid Fan-out cho News Feed và tách hai mặt phẳng GPS/Chuyến đi cho Đặt xe.</li>
  <li>Chuẩn bị phỏng vấn vững vàng kết hợp khung trả lời 4 bước, kiến thức cập nhật đúng Kafka 4.x (KRaft bỏ ZooKeeper, <code>linger.ms=5</code>, ranh giới EOS nội bộ Kafka) và bằng chứng tay làm thật (thí nghiệm Redis/PG/đĩa + dự án mini Kafka-like trên <code>/projects</code>).</li>
  <li>Hoàn thành Mốc dự án 10 giúp bạn chốt xong ADR, tờ bảng trắng/dập sự cố 1 trang và bộ STAR trung thực — sẵn sàng làm <a href="/courses/kafka/learn?lessonSlug=kafka-10-6-quiz">Kiểm tra Chương 10 (10.6)</a> và bước vào Dự án cuối khoá nhiều dịch vụ ở <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Chương 11</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka (Cấu hình &amp; Vận hành 4.x)</span><span class="lc-sub">Nguồn gốc chuẩn xác nhất về KRaft, mặc định producer/consumer Kafka 4.x, KIP-848 và bộ lệnh CLI.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — Tự khởi động lại consumer Kafka kẹt (2023)</span><span class="lc-sub">Bằng chứng thực tế vì sao liveness kiểu ping kết nối thất bại và cách chuyển sang đo tiến triển offset/lag.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — Xử lý 1 nghìn tỉ tin nhắn với Apache Kafka (2022)</span><span class="lc-sub">Bài học vận hành 14 cụm Kafka tách biệt (~330 node) để cô lập bán kính sát thương và quy chuẩn Protobuf.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Xử lý sập dây chuyền (Addressing Cascading Failures)</span><span class="lc-sub">Tài liệu kinh điển phân tích cách quá tải, thử lại và hàng đợi chậm khuếch đại thành sự cố liên hoàn.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis Streams</span><span class="lc-sub">Tham chiếu chính thức về <code>XADD</code>, cơ chế cắt <code>MAXLEN</code> và consumer group đối chiếu ở Trạm 1 &amp; Mốc 10.</span></span>
</a>
<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức RabbitMQ</span><span class="lc-sub">Tham chiếu về định tuyến AMQP, hàng đợi ưu tiên và cơ chế xoá tin sau ACK so sánh với Kafka ở Trạm 1.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.6 — Chapter 10 quiz|||10.6 — Kiểm tra Chương 10",
      slug: "kafka-10-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 10 về so sánh Kafka với RabbitMQ/Redis Streams/Pulsar/SQS (mô hình dữ liệu, cắt ngầm MAXLEN, nghẽn đầu hàng, kiến trúc tách tầng BookKeeper và TCO gồm giờ trực kỹ sư), bốn sự cố production kinh điển (lag phình leo thang bão rebalance, tin độc + DLT, liveness Cloudflare 2023, mất dữ liệu âm thầm vì acks=1 / unclean.leader.election và partition nóng sập đĩa broker), thiết kế hệ thống bảng trắng có con số (Thông báo tách làn ưu tiên, News Feed Hybrid Fan-out, Đặt xe 2 mặt phẳng GPS/Trip và định cỡ partition), cùng phỏng vấn Kafka 4.x (mặc định mới, biên EOS, review code KafkaJS/Spring, Mốc dự án 10 chạy thật và câu chuyện STAR trung thực).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.6 · Quiz</span>
<h2>Check whether broker comparisons, production-incident triage, system-design sizing, and Kafka interviews truly clicked</h2>
<p class="lead">Eight real-world architecture, war-room triage, whiteboard sizing, code-review, and interview-discipline scenarios following the exact order of Chapter 10 (Lessons 10.1 through 10.5). Answer from memory in 12 minutes without opening your notes &mdash; every missed question flags an architectural decision, incident reflex, or interview trap to tighten before building the multi-service event-driven capstone in Chapter 11.</p>

<div class="callout ok">
  <p><strong>Target: 7/8.</strong> Two Chapter 10 reflexes separate engineers who design calm event-driven systems from teams who fight preventable fires: (1) <em>choose and size the right tool from real workload physics and TCO, not hype</em> &mdash; knowing when PostgreSQL, Redis, or Amazon SQS beats Kafka on a 1-VPS or small-team budget, separating priority lanes and Telemetry vs Transactional planes on the whiteboard, and proving disk/partition counts with explicit assumptions; and (2) <em>defend against the four classic failure modes and answer interviews with verifiable mechanisms</em> &mdash; stopping Lag &rarr; Rebalance Storms (<code>max.poll.records</code> + DLT + committed-offset liveness), blocking silent <code>acks=1</code> / <code>unclean.leader.election</code> data loss, breaking Hot Partitions at the producer key, and presenting honest STAR evidence instead of padded CV claims.</p>
</div>

<div class="callout ok">
  <p>↪ Built on foundations from <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a> &amp; <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">14.5</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">Cloud AWS 9.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">2.4</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">3.3</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-4-tu-canh-bao">Debugging 10.4</a> &amp; <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">11.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a> &amp; <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">11.3</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Interview Prep 2.2</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-1-node">4.1</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">4.5</a> &amp; <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">8.4</a>, and <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Technical English 8.5</a>. Full multi-team on-call operations, deep distributed-consensus theory, and end-to-end feed/notification product tracks will be covered in depth in <a href="/courses/incident-response">Incident Response</a>, <a href="/courses/van-hanh-he-thong-lon">Operating at Scale</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">System Design 6.1</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">6.4</a>.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>I can compare Kafka 4.x KRaft against RabbitMQ, Redis Streams, Apache Pulsar, and Amazon SQS on data models and real TCO (10.1):</strong> explaining why Redis Streams <code>MAXLEN</code> by default silently trims unread events (measured on real Redis 8.2.2) and what <code>ACKED</code> costs and why RabbitMQ/SQS delete messages after ACK/Delete (no historical replay for late-joining groups); contrasting the partition-level head-of-line blocking of a classic Kafka consumer group with share groups (4.2+), Pulsar <code>Key_Shared</code> / SQS FIFO per-key locking and Pulsar's stateless Broker + BookKeeper scaling; factoring on-call engineer hours into TCO; and knowing when a small single-server app or a 4-dev AWS startup should pick PostgreSQL/Redis/SQS + Outbox instead of self-hosted Kafka.</li>
  <li><strong>I can diagnose and stop the four classic Kafka production incidents in the first 5 minutes (10.2):</strong> recognizing how a Lag Spike triggers a Rebalance Storm when the time to process a <code>max.poll.records=500</code> batch exceeds <code>max.poll.interval.ms=300000</code> (<code>CommitFailedException</code>); knowing why scaling pods past partition count leaves extra pods idle and never clears a poison pill without a DLT; replacing TCP-only Kubernetes liveness with committed-offset progress checks (Cloudflare 24/01/2023); blocking silent <code>acks=1</code> data loss and 03:00 <code>unclean.leader.election.enable=true</code> offset overwrites via <code>acks=all</code> + <code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>unclean.leader.election.enable=false</code>; and fixing Hot Partitions (broker disk 100% + collateral URP) at the producer key (composite key / bounded salting) plus cluster isolation (Cloudflare 19/07/2022).</li>
  <li><strong>I can draw and size Kafka on a System Design whiteboard with explicit numbers in 60 seconds (10.3):</strong> refusing Resume-Driven Development when a 50 msg/s single-VPS site does not need Kafka; sizing peak throughput (<code>MiB/s &times; RF=3</code>), disk retention (<code>&times; 1.2</code> overhead), and partition count via <code>max(ceil(Peak/P), ceil(Peak/C))</code> rounded to a broker multiple; splitting Notification priority lanes (<code>notif.critical.v1</code> vs <code>notif.marketing.v1</code>) because Kafka has no native priority queue; using Hybrid Fan-out for News Feed celebrities; and splitting Ride-Hailing into a short-retention GPS Telemetry plane (<code>key=driverId</code>) and a durable Trip Lifecycle plane (<code>key=tripId</code>, <code>acks=all</code>, Outbox).</li>
  <li><strong>I can pass Kafka 4.x technical interviews and live code reviews without textbook traps (10.4):</strong> answering with the 4-step framework (analogy &rarr; mechanism &rarr; failure mode &rarr; real config &amp; tradeoff); knowing Kafka 4.x facts (ZooKeeper removed in 4.0, KIP-848 <code>group.protocol=consumer</code> GA, <code>acks=all</code> + <code>enable.idempotence=true</code> since 3.0, <code>linger.ms=5</code> since 4.0); articulating Kafka EOS boundaries (inside Kafka only &mdash; PostgreSQL/email still need Outbox + idempotent consumers); explaining why expanding partitions remaps <code>murmur2(key) % P</code>; and catching KafkaJS traps (<code>autoCommit: false</code>, transactional <code>ON CONFLICT</code>, committing <code>Number(offset) + 1</code>, and <code>SIGTERM</code> shutdown) plus Spring Kafka <code>DefaultErrorHandler</code> / <code>@RetryableTopic</code>.</li>
  <li><strong>I can prove architecture decisions and build an honest STAR story from Milestone 10 artifacts (10.4&ndash;10.5):</strong> running Lab 10 (Ticket LF-1001) and Milestone 10's live verification on real Redis 8.2.2, real PostgreSQL 14 (Outbox + <code>UNIQUE</code> dedup), and real on-disk <code>.log</code>/<code>.index</code> + SHA-256 CRC replay; verifying that mutation <code>M1_REDIS_TRIM_AND_NO_DEDUP</code> drops the score from <code>6/6</code> to <code>4/6</code>; leveraging a mini Kafka-like project from <code>/projects</code> to illustrate an issue you reproduced; and never padding a CV with fabricated production throughput.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap &mdash; The three Chapter 10 reflexes that fail senior architecture reviews and technical interviews.</strong> First, <em>Resume-Driven Kafka</em>: drawing Kafka onto a 1-VPS 50 msg/s app or assuming Kafka acts as a built-in priority queue, a celebrity fan-out worker, or a cross-database exactly-once transaction manager. Second, <em>panic fixes that violate Kafka's physics</em>: adding 12 consumer pods to a 6-partition hot/wedged topic (leaving 6 pods idle while the hot broker disk still hits 100%), assuming <code>min.insync.replicas=2</code> protects <code>acks=1</code>, or flipping <code>unclean.leader.election.enable=true</code> at 03:00 and silently overwriting committed offsets. Third, <em>memorized slogans without proof</em>: reciting outdated Kafka 2.x defaults (<code>ZooKeeper</code>, <code>acks=1</code>, <code>linger.ms=0</code>) or inflating CV numbers instead of walking through real ADR tradeoffs, failure modes, and runnable benchmarks.</p>
</div>

<h3>Chapter 10 recap map</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 10.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Kafka vs RabbitMQ vs Redis Streams vs Pulsar vs SQS</a></span>
    <span class="lz-d">9-dimension comparison, real Redis 8.2.2 <code>MAXLEN</code> silent trim vs Kafka disk replay, head-of-line blocking vs Pulsar <code>Key_Shared</code> / SQS FIFO, stateless BookKeeper scaling, and TCO including on-call hours (Q1&ndash;Q2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 10.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Classic Production Incidents</a></span>
    <span class="lz-d">Lag Spike &rarr; Rebalance Storm (<code>max.poll.records</code>, poison pill + DLT, Cloudflare 24/01/2023 liveness), silent <code>acks=1</code> loss + <code>unclean.leader.election</code> trap, Hot Partition broker disk crash + collateral URP, and 5-minute war-room triage (Q3&ndash;Q4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 10.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-10-3-system-design">Kafka in System Design Interviews</a></span>
    <span class="lz-d">When NOT to draw Kafka, 60-second whiteboard sizing (throughput, disk retention, partitions), Notification priority-topic separation, Hybrid News Feed fan-out, and Ride-Hailing Telemetry vs Transactional dual-plane design (Q5&ndash;Q6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 10.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">40 Kafka Interview Questions</a></span>
    <span class="lz-d">4-step answer framework, 40 questions across 5 domains, Kafka 4.x defaults &amp; EOS boundaries, partition expansion key remapping, KafkaJS &amp; Spring Kafka live code-review traps, and building a Kafka-like engine on <code>/projects</code> (Q7&ndash;Q8).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 10.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10 &amp; Milestone 10</a></span>
    <span class="lz-d">4-station assessment (Ticket LF-1001), ADR + STAR kit, and live Milestone 10 verification on real Redis 8.2.2, PostgreSQL 14, and on-disk <code>.log</code>/<code>.index</code> with mutation <code>M1_REDIS_TRIM_AND_NO_DEDUP</code> before Capstone <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Lesson 11.1</a> (Q8).</span>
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
      <td>You can justify Kafka against alternative brokers with TCO numbers, triage the four classic production failures calmly, size Kafka cleanly on a System Design whiteboard, and pass Node.js/Spring Kafka technical interviews without falling for outdated myths.</td>
      <td>Move straight to <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Lesson 11.1 &mdash; Capstone: Designing services, topics and events</a>.</td>
    </tr>
    <tr>
      <td><strong>5&ndash;6 / 8</strong></td>
      <td>Your overarching Kafka intuition is solid, but one or two sharp architectural or interview traps (<code>MAXLEN</code> silent trim, <code>min.insync.replicas</code> vs <code>acks=1</code>, Notification priority topics, Ride-Hailing keys, Kafka 4.x defaults, or KafkaJS <code>offset + 1</code>) still need reinforcement.</td>
      <td>Read the explanation for every missed question carefully, revisit the matching Chapter 10 lesson above, and retake once.</td>
    </tr>
    <tr>
      <td><strong>0&ndash;4 / 8</strong></td>
      <td>Core architecture-selection, incident-defense, and whiteboard-sizing reflexes are not yet locked in &mdash; Chapter 11's multi-service capstone will ask you to design, build, monitor, and intentionally break these exact mechanics.</td>
      <td>Re-run Ticket LF-1001 and the live Milestone 10 suite in <a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10</a> and review Lessons 10.1&ndash;10.4 before starting Chapter 11.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka 4.x Official Documentation</span><span class="lc-sub">Authoritative configuration reference for KRaft, KIP-848 consumer protocol, producer/consumer/broker defaults (acks, linger.ms, max.poll.interval.ms, unclean.leader.election.enable), and CLI tools.</span></span>
</a>
<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">RabbitMQ Official Documentation</span><span class="lc-sub">Reference for AMQP 0-9-1 exchange routing, per-message ACK deletion, prefetch concurrency, Quorum Queues, and when a smart-broker queue fits better than an append-only log.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Streams Official Documentation</span><span class="lc-sub">Details on XADD, MAXLEN trimming behavior in RAM, XREADGROUP consumer groups, and XAUTOCLAIM &mdash; essential for knowing Redis Streams' boundaries vs Kafka's disk log.</span></span>
</a>
<a class="link-card" href="https://pulsar.apache.org/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🌌</span>
  <span class="lc-body"><span class="lc-title">Apache Pulsar Official Documentation</span><span class="lc-sub">Architecture reference for Pulsar's two-layer stateless Broker + Apache BookKeeper storage design and four subscription modes (including Key_Shared).</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/sqs/" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">Amazon SQS Official Documentation</span><span class="lc-sub">Official guide to SQS Standard vs FIFO (MessageGroupId), 14-day max retention, 10-message batching, SNS fan-out, and near-zero-ops cloud queue economics.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) &mdash; Intelligent, Automatic Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Real production case study showing why TCP-only liveness probes miss wedged consumers and how committed-offset progress monitoring resolves silent stalls.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book &mdash; Addressing Cascading Failures</span><span class="lc-sub">Classic engineering reference explaining how overload, timeouts, and retries amplify into cascading system outages &mdash; directly illuminating Kafka Rebalance Storms and broker disk dominoes.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.6 · Kiểm tra</span>
<h2>Kiểm tra xem so sánh broker, xử lý sự cố production, thiết kế hệ thống và phỏng vấn Kafka đã thực sự ngấm chưa</h2>
<p class="lead">Tám câu hỏi tình huống thực tế về lựa chọn kiến trúc, chẩn đoán phòng chiến sự (war-room triage), định cỡ bảng trắng (whiteboard sizing), rà soát mã nguồn (code review) và kỷ luật phỏng vấn bám sát đúng thứ tự các bài Chương 10 (Bài 10.1 đến Bài 10.5). Hãy tự làm bằng trí nhớ trong 12 phút mà không mở lại ghi chú &mdash; mỗi câu làm sai sẽ chỉ đúng một quyết định công nghệ, phản xạ sự cố hay cái bẫy phỏng vấn cần chốt chặt trước khi bước vào dự án cuối khoá nhiều dịch vụ ở Chương 11.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: 7/8 câu.</strong> Hai phản xạ Chương 10 phân biệt người thiết kế hệ thống hướng sự kiện tỉnh táo với đội ngũ suốt ngày đi chữa cháy: (1) <em>chọn và định cỡ đúng công cụ theo đặc tính tải và tổng chi phí sở hữu TCO (Total Cost of Ownership) thật, không theo phong trào</em> &mdash; biết rõ lúc nào PostgreSQL, Redis hay Amazon SQS thắng Kafka trên quy mô 1 VPS hay đội nhỏ, tách làn ưu tiên và tách hai mặt phẳng Đo đạc (Telemetry) với Giao dịch (Transactional) trên bảng trắng, và chứng minh dung lượng đĩa cùng số partition bằng giả định tường minh; và (2) <em>chặn đứng bốn sự cố kinh điển và trả lời phỏng vấn bằng cơ chế kiểm chứng được</em> &mdash; dập chuỗi Lag phình &rarr; Bão Rebalance (<code>max.poll.records</code> + DLT + liveness theo tiến triển committed offset), chặn mất dữ liệu âm thầm vì <code>acks=1</code> / <code>unclean.leader.election</code>, trị Partition nóng từ khoá producer, và kể chuyện STAR trung thực thay vì tô vẽ CV.</p>
</div>

<div class="callout ok">
  <p>↪ Dựa trên nền tảng đã học ở <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a> &amp; <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">14.5</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">Cloud AWS 9.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-4-cache-replica-queue">2.4</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">3.3</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-4-tu-canh-bao">Debug có phương pháp 10.4</a> &amp; <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">11.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a> &amp; <a href="/courses/observability-monitoring/learn?lessonSlug=obs-11-3-bon-su-co-that">11.3</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Phỏng vấn IT 2.2</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-1-node">4.1</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">4.5</a> &amp; <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">8.4</a>, và <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Tiếng Anh kỹ thuật 8.5</a>. Quy trình trực ca đa đội, lý thuyết đồng thuận phân tán chuyên sâu và thiết kế sản phẩm Feed/Thông báo đầy đủ sẽ học kỹ ở <a href="/courses/incident-response">Incident Response</a>, <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, và <a href="/courses/system-design/learn?lessonSlug=sysd-6-1-mo-hinh-feed">System Design 6.1</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">6.4</a>.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>Tôi so sánh rạch ròi Kafka 4.x KRaft với RabbitMQ, Redis Streams, Apache Pulsar và Amazon SQS về mô hình dữ liệu lẫn chi phí TCO thật (10.1):</strong> giải thích được vì sao <code>MAXLEN</code> của Redis Streams mặc định cắt ngầm tin chưa đọc (đã đo trên Redis 8.2.2 thật) và <code>ACKED</code> đổi lại cái giá gì và vì sao RabbitMQ/SQS xoá tin sau khi ACK/Delete (không phát lại lịch sử cho nhóm cắm trễ); đối chiếu nghẽn đầu hàng (head-of-line blocking) theo partition của consumer group thường với share group (4.2+), cơ chế khoá theo key của Pulsar <code>Key_Shared</code> / SQS FIFO và mở rộng tách tầng Broker phi trạng thái + BookKeeper của Pulsar; cộng đủ giờ trực kỹ sư vào TCO; và biết lúc nào web nhỏ chạy một máy chủ hay startup AWS 4 người nên chọn PostgreSQL/Redis/SQS + Outbox thay vì tự dựng Kafka.</li>
  <li><strong>Tôi chẩn đoán và cầm máu được bốn sự cố Kafka kinh điển trong 5 phút đầu (10.2):</strong> nhận diện ngay chuỗi Lag phình (Consumer Lag Spike) châm ngòi Bão Rebalance (Rebalance Storm) khi thời gian xử lý lô <code>max.poll.records=500</code> vượt <code>max.poll.interval.ms=300000</code> (<code>CommitFailedException</code>); hiểu vì sao tăng pod vượt số partition chỉ làm thừa pod ngồi chơi và không giải được tin độc (poison pill) nếu thiếu hàng đợi thư chết DLT (Dead-Letter Topic); đổi kiểm tra sống (liveness probe) Kubernetes chỉ kiểm TCP sang kiểm tiến triển committed offset (Cloudflare 24/01/2023); chặn mất dữ liệu âm thầm vì <code>acks=1</code> và bẫy 03:00 sáng bật <code>unclean.leader.election.enable=true</code> đè offset nhờ <code>acks=all</code> + <code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>unclean.leader.election.enable=false</code>; và trị Partition nóng (Hot Partition làm đầy đĩa broker 100% + kéo URP vạ lây) từ khoá producer (khoá ghép mịn / salting có biên) kèm cô lập cụm (Cloudflare 19/07/2022).</li>
  <li><strong>Tôi vẽ và định cỡ được Kafka trên bảng trắng phỏng vấn thiết kế hệ thống có con số trong 60 giây (10.3):</strong> nói KHÔNG với bệnh vẽ Kafka theo phong trào (Resume-Driven Development) khi web 1 VPS 50 msg/s không cần; tính nhanh băng thông đỉnh (<code>MiB/s &times; RF=3</code>), dung lượng đĩa theo retention (<code>&times; 1.2</code> hệ số dư) và số partition theo <code>max(ceil(Peak/P), ceil(Peak/C))</code> làm tròn bội số broker; tách làn topic ưu tiên cho Hệ thống Thông báo (<code>notif.critical.v1</code> vs <code>notif.marketing.v1</code>) vì Kafka không có priority queue nội tại; áp Hybrid Fan-out cho người nổi tiếng ở News Feed; và tách hệ Đặt xe thành 2 mặt phẳng: GPS lưu ngắn (<code>key=driverId</code>) và Vòng đời chuyến đi bền chặt (<code>key=tripId</code>, <code>acks=all</code>, Outbox).</li>
  <li><strong>Tôi vượt qua vòng phỏng vấn kỹ thuật và review code Kafka 4.x mà không dính bẫy học thuộc (10.4):</strong> trả lời theo khung 4 bước (liên tưởng đời thường &rarr; cơ chế bên trong &rarr; hỏng thế nào nếu sai &rarr; cấu hình thật &amp; đánh đổi); nắm chắc sự thật Kafka 4.x (bỏ hẳn ZooKeeper từ 4.0, KIP-848 <code>group.protocol=consumer</code> lên GA, <code>acks=all</code> + <code>enable.idempotence=true</code> từ 3.0, <code>linger.ms=5</code> từ 4.0); phân định rõ biên EOS (chỉ trong nội bộ Kafka &mdash; PostgreSQL/email vẫn cần Outbox + consumer idempotent); giải thích hệ quả tăng số partition làm đổi ánh xạ <code>murmur2(key) % P</code>; và bắt gọn lỗi review code KafkaJS (<code>autoCommit: false</code>, giao dịch <code>ON CONFLICT</code>, commit <code>Number(offset) + 1</code>, tắt êm <code>SIGTERM</code>) cùng Spring Kafka <code>DefaultErrorHandler</code> / <code>@RetryableTopic</code>.</li>
  <li><strong>Tôi chứng minh được quyết định kiến trúc và kể chuyện STAR trung thực từ thành phẩm Mốc dự án 10 (10.4&ndash;10.5):</strong> chạy được Lab 10 (Ticket LF-1001) và bộ kiểm định Mốc 10 trên Redis 8.2.2 thật, PostgreSQL 14 thật (Outbox + <code>UNIQUE</code> chống trùng) và tệp đĩa thật <code>.log</code>/<code>.index</code> + kiểm SHA-256 CRC &amp; phát lại; hiểu vì sao đột biến <code>M1_REDIS_TRIM_AND_NO_DEDUP</code> kéo điểm từ <code>6/6</code> xuống <code>4/6</code>; biết tận dụng dự án tự dựng lõi giống Kafka trên <code>/projects</code> để minh hoạ lỗi bạn tự tái hiện; và tuyệt đối không thổi phồng thông lượng production trong CV.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy &mdash; Ba phản xạ Chương 10 hay trượt vòng đánh giá kiến trúc và phỏng vấn kỹ thuật nhất.</strong> Thứ nhất, <em>vẽ Kafka theo phong trào (Resume-Driven Kafka)</em>: nhét cụm Kafka vào web 1 VPS 50 msg/s, hoặc tưởng Kafka có sẵn hàng đợi ưu tiên (priority queue), tự gánh được fan-out cho người nổi tiếng, hay tự bảo đảm exactly-once xuyên thẳng sang PostgreSQL/SMTP. Thứ hai, <em>chữa cháy trái vật lý Kafka</em>: tăng 12 pod consumer cho một topic 6 partition đang nóng/kẹt (để thừa 6 pod ngồi chơi trong khi đĩa broker nóng vẫn chạm 100%), tưởng <code>min.insync.replicas=2</code> tự bảo vệ được <code>acks=1</code>, hay bấm bật <code>unclean.leader.election.enable=true</code> lúc 03:00 sáng làm đè mất bản ghi đã commit. Thứ ba, <em>học thuộc khẩu hiệu cũ không kiểm chứng</em>: đọc thuộc mặc định thời Kafka 2.x (<code>ZooKeeper</code>, <code>acks=1</code>, <code>linger.ms=0</code>) hay thổi phồng số liệu CV thay vì trình bày rành mạch ADR đánh đổi, kịch bản hỏng và bằng chứng tự tay chạy đo được.</p>
</div>

<h3>Ôn nhanh mạch Chương 10</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 10.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Kafka vs RabbitMQ vs Redis Streams vs Pulsar vs SQS</a></span>
    <span class="lz-d">Bảng so sánh 9 chiều, thí nghiệm Redis 8.2.2 thật cắt ngầm <code>MAXLEN</code> vs đĩa Kafka phát lại, nghẽn đầu hàng vs Pulsar <code>Key_Shared</code> / SQS FIFO, mở rộng tách tầng BookKeeper và TCO gồm cả giờ trực kỹ sư (Câu 1&ndash;2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 10.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Sự cố production kinh điển</a></span>
    <span class="lz-d">Lag phình &rarr; Bão Rebalance (<code>max.poll.records</code>, tin độc + DLT, liveness Cloudflare 24/01/2023), mất dữ liệu âm thầm <code>acks=1</code> + bẫy <code>unclean.leader.election</code>, Partition nóng sập đĩa broker + URP vạ lây và sàng lọc 5 phút đầu (Câu 3&ndash;4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 10.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-10-3-system-design">Kafka trong phỏng vấn thiết kế hệ thống</a></span>
    <span class="lz-d">Khi nào KHÔNG vẽ Kafka, định cỡ bảng trắng trong 60 giây (thông lượng, đĩa lưu trữ, số partition), tách làn ưu tiên Thông báo, Hybrid Fan-out cho News Feed và tách 2 mặt phẳng Đo đạc vs Giao dịch cho Đặt xe (Câu 5&ndash;6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 10.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">40 câu hỏi phỏng vấn về Kafka</a></span>
    <span class="lz-d">Khung trả lời 4 bước, 40 câu hỏi theo 5 nhóm, mặc định Kafka 4.x &amp; ranh giới EOS, đổi ánh xạ key khi tăng partition, bẫy review code KafkaJS &amp; Spring Kafka, và dự án tự code lõi giống Kafka trên <code>/projects</code> (Câu 7&ndash;8).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 10.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10 &amp; Mốc dự án 10</a></span>
    <span class="lz-d">Bài sát hạch 4 trạm (Ticket LF-1001), bộ ADR + câu chuyện STAR và kiểm định Mốc 10 chạy thật trên Redis 8.2.2, PostgreSQL 14, tệp <code>.log</code>/<code>.index</code> kèm đột biến <code>M1_REDIS_TRIM_AND_NO_DEDUP</code> trước Dự án cuối khoá <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Bài 11.1</a> (Câu 8).</span>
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
      <td>Bạn đã đủ bản lĩnh so sánh Kafka với các broker khác bằng con số TCO, bình tĩnh xử lý bốn sự cố production kinh điển, định cỡ gọn gàng trên bảng trắng phỏng vấn thiết kế hệ thống và vượt qua câu hỏi xoáy Node.js/Spring Kafka mà không dính huyền thoại cũ.</td>
      <td>Chuyển thẳng sang <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Bài 11.1 &mdash; Dự án cuối khoá: Thiết kế dịch vụ, topic và sự kiện</a>.</td>
    </tr>
    <tr>
      <td><strong>5&ndash;6 / 8</strong></td>
      <td>Tư duy kiến trúc Kafka tổng thể đã vững, nhưng còn một hai bẫy sắc về công cụ hoặc phỏng vấn (cắt ngầm <code>MAXLEN</code>, <code>min.insync.replicas</code> vs <code>acks=1</code>, tách topic ưu tiên Thông báo, key Đặt xe, mặc định Kafka 4.x hay commit <code>offset + 1</code> ở KafkaJS) cần gia cố thêm.</td>
      <td>Đọc kỹ phần giải thích của từng câu làm sai, mở lại đúng bài Chương 10 tương ứng phía trên rồi làm lại một lượt.</td>
    </tr>
    <tr>
      <td><strong>0&ndash;4 / 8</strong></td>
      <td>Các phản xạ chọn công cụ, phòng thủ sự cố và định cỡ bảng trắng chưa thực sự ăn khớp &mdash; Dự án cuối khoá Chương 11 sẽ yêu cầu bạn tự thiết kế, dựng dịch vụ, giám sát và cố tình đánh sập đúng những cơ chế này.</td>
      <td>Chạy lại Ticket LF-1001 cùng bộ kiểm định Mốc 10 chạy thật ở <a href="/courses/kafka/learn?lessonSlug=kafka-10-5-lab">Lab 10</a> và ôn kỹ Bài 10.1&ndash;10.4 trước khi bước sang Chương 11.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka 4.x</span><span class="lc-sub">Nguồn tra cứu chuẩn về KRaft, giao thức consumer KIP-848, bảng mặc định producer/consumer/broker (acks, linger.ms, max.poll.interval.ms, unclean.leader.election.enable) và bộ lệnh CLI.</span></span>
</a>
<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức RabbitMQ</span><span class="lc-sub">Tham khảo định tuyến exchange AMQP 0-9-1, cơ chế xoá tin sau ACK, prefetch, Quorum Queues và các tình huống hàng đợi broker thông minh hợp hơn nhật ký ghi nối.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis Streams</span><span class="lc-sub">Chi tiết về XADD, hành vi cắt ngầm MAXLEN trong RAM, consumer group XREADGROUP và XAUTOCLAIM &mdash; ranh giới cốt lõi khi đặt cạnh nhật ký đĩa của Kafka.</span></span>
</a>
<a class="link-card" href="https://pulsar.apache.org/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🌌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Pulsar</span><span class="lc-sub">Tài liệu kiến trúc hai tầng tách Broker phi trạng thái khỏi Apache BookKeeper và bốn chế độ subscription (gồm Key_Shared khoá thứ tự theo key).</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/sqs/" target="_blank" rel="noopener">
  <span class="lc-ico">🟧</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Amazon SQS</span><span class="lc-sub">Hướng dẫn SQS Standard vs FIFO (MessageGroupId), lưu tối đa 14 ngày, gom lô 10 tin, fan-out qua SNS và bài toán kinh tế hàng đợi gần như 0 giờ trực trên AWS.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) &mdash; Tự động khởi động lại thông minh cho Kafka consumer kẹt</span><span class="lc-sub">Bằng chứng production thật giải thích vì sao liveness probe chỉ kiểm kết nối TCP bỏ sót consumer kẹt và cách giám sát tiến triển committed offset giải quyết dứt điểm.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE &mdash; Xử lý sập dây chuyền (Addressing Cascading Failures)</span><span class="lc-sub">Tài liệu kinh điển giải thích cách quá tải, timeout và thử lại khuếch đại thành sập dây chuyền &mdash; soi sáng trực tiếp cơ chế Bão Rebalance và sập đĩa broker domino trong Kafka.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "LabFlow evaluates five messaging engines on two staging tests: (1) 200 badge-scan events where audit-export-group restarts after maintenance (Redis Streams with MAXLEN=50 silently delivers only 50/200 events with 0 errors, whereas Kafka delivers 200/200); (2) 120 exam events with 3 independent services where bi-analytics joins late at event #90, plus a 5-tick heavy record for room-01 sharing partition P0 with room-04, and adding broker #4 when 120 GiB of history is stored. Which comparative architectural conclusion is completely accurate?|||LabFlow thử nghiệm năm hệ thống nhắn tin trên hai kịch bản staging: (1) 200 sự kiện quẹt thẻ cửa phòng lab khi audit-export-group tắt bảo trì rồi bật lại (Redis Streams thật đặt MAXLEN=50 chỉ giao ngầm 50/200 sự kiện mà không báo lỗi, trong khi Kafka giao đủ 200/200); (2) 120 sự kiện thi với 3 dịch vụ độc lập mà bi-analytics cắm trễ ở sự kiện #90, kèm 1 tin nặng tốn 5 nhịp của room-01 chung partition P0 với room-04, và bài toán thêm broker thứ 4 khi cụm đang lưu 120 GiB lịch sử. Kết luận so sánh kiến trúc nào hoàn toàn chính xác?",
            "options": [
              "Redis Streams throws a backpressure error before MAXLEN drops unread events; RabbitMQ Fanout lets late-joining bi-analytics replay events #1-#89 after binding; Kafka avoids head-of-line blocking on P0; and adding broker #4 to Kafka copies 0 GiB like Apache Pulsar|||Redis Streams ném lỗi backpressure trước khi MAXLEN cắt tin chưa đọc; RabbitMQ Fanout cho bi-analytics cắm trễ phát lại sự kiện #1-#89 sau khi bind; Kafka tránh nghẽn đầu hàng trên P0; và thêm broker #4 vào Kafka chép 0 GiB giống Apache Pulsar",
              "Kafka and Pulsar with retention let a late reader replay 120/120 via independent offsets or cursors. Kafka blocks room-04 behind room-01 on P0. Pulsar Key_Shared and SQS FIFO isolate keys, and BookKeeper lets Pulsar add a broker without copying stored data|||Kafka và Pulsar có retention cho nhóm đến muộn đọc đủ 120/120 nhờ offset hoặc cursor riêng. Kafka để room-01 chặn room-04 trên P0. Pulsar Key_Shared và SQS FIFO tách theo key. Với BookKeeper, Pulsar thêm broker mà không cần chép dữ liệu",
              "RabbitMQ broadcasts a shared queue to all services. SQS Standard preserves room order and lets a late group replay acknowledged records for 14 days. Pulsar must move stored segments when adding a broker|||RabbitMQ phát tin từ một queue chung đến mọi dịch vụ. SQS Standard giữ thứ tự theo phòng và cho nhóm đến muộn đọc lại tin đã xác nhận trong 14 ngày. Pulsar phải dời segment khi thêm broker",
              "Kafka eliminates head-of-line blocking by letting multiple consumers in the same group read different keys from P0 concurrently; Redis Streams keeps unlimited 7-day history on SSD by default like Kafka; RabbitMQ retains ACKed messages for 7 days; and Amazon SQS requires self-managing 3 broker VMs for high availability|||Kafka xoá nghẽn đầu hàng bằng cách cho nhiều consumer cùng nhóm đọc song song nhiều key trên cùng P0; Redis Streams mặc định lưu lịch sử 7 ngày trên SSD như Kafka; RabbitMQ giữ lại tin đã ACK suốt 7 ngày; và Amazon SQS đòi hỏi tự vận hành 3 máy ảo broker để chịu lỗi"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "(1) On real Redis 8.2.2 in Lesson 10.1 Demo 1, XADD MAXLEN=50 by default (without the ACKED option added in Redis 8.2) trims the oldest 150/200 records in RAM silently with zero error (Redis Streams is RAM-backed, not SSD-backed like Kafka). RabbitMQ and Amazon SQS delete messages after ACK/Delete; binding a new fanout queue at event #90 only captures #91-#120 (30/120, zero replay of #1-#89), and a single shared RabbitMQ queue splits messages 60/60 across competing consumers instead of broadcasting. Both Kafka (independent consumer group offsets, 7-day default retention) and Apache Pulsar when a retention policy is enabled (independent cursors; note Pulsar defaults to retention=0, deleting segments once all existing subscriptions ACK unless retention is configured) allow late-joining bi-analytics to replay 120/120. (2) Because Kafka assigns each partition to at most ONE consumer in a group, a heavy room-01 record on P0 blocks room-04 behind it (head-of-line blocking, tick 16 vs 13); RabbitMQ/SQS Standard avoid blocking but break per-room ordering, whereas Pulsar Key_Shared and SQS FIFO lock per key so room-04 finishes without breaking order. (3) Adding broker #4 on Kafka (without Tiered Storage) requires reassigning and copying ~30 GiB of existing segments across the network, whereas Pulsar's stateless brokers + Apache BookKeeper write new segments to new bookies with 0.0 GiB historical copy.|||(1) Ở Demo 1 Bài 10.1 chạy trên Redis 8.2.2 thật, XADD MAXLEN=50 mặc định (chưa dùng ACKED của Redis 8.2) cắt ngầm 150/200 sự kiện cũ trong RAM mà hoàn toàn không báo lỗi (Redis Streams lưu trên RAM chứ không lưu đĩa SSD như Kafka). RabbitMQ và Amazon SQS xoá tin sau ACK/Delete; gắn queue fanout mới ở sự kiện #90 chỉ hứng được #91-#120 (30/120, không phát lại #1-#89), còn dùng chung 1 queue RabbitMQ thì hai dịch vụ tranh nhau mỗi bên 60/120 chứ không phát đủ. Chỉ Kafka (offset độc lập theo consumer group, mặc định giữ 7 ngày) và Apache Pulsar khi bật retention policy (cursor độc lập; lưu ý Pulsar mặc định retention=0, xoá segment khi mọi subscription hiện có đã ACK nếu chưa cấu hình retention) cho bi-analytics cắm trễ phát lại đủ 120/120. (2) Vì Kafka giao mỗi partition cho tối đa MỘT consumer trong nhóm, tin nặng của room-01 trên P0 chặn luôn room-04 đứng sau (nghẽn đầu hàng, xong ở nhịp 16 thay vì 13); RabbitMQ/SQS Standard hết nghẽn nhưng phá thứ tự theo phòng, còn Pulsar Key_Shared và SQS FIFO khoá theo từng key nên room-04 chạy trước mà không sai thứ tự. (3) Thêm broker thứ 4 vào Kafka (khi chưa bật Tiered Storage) phải reassign chép ~30 GiB lịch sử qua mạng, trong khi Broker phi trạng thái + Apache BookKeeper của Pulsar ghi segment mới lên bookie mới với 0,0 GiB chép lịch sử."
          },
          {
            "question": "Using Lesson 10.1's illustrative TCO model (infrastructure + on-call engineer hours), an architect reviews four hypothetical workloads: (1) a solo app on one small server (10 msg/s, 1-day retention, 1 consumer); (2) a 4-developer AWS startup with no SRE (200 msg/s, 3-day retention, 2 consumers); (3) nationwide LabFlow (15,000 msg/s, 7-day retention, 8 independent consumer groups needing replay); and (4) keeping a clean future migration path without rewriting domain logic. Which set of tool decisions is economically and architecturally sound?|||Dựa trên mô hình TCO minh hoạ của Bài 10.1 (gồm hạ tầng + giờ trực kỹ sư), một kiến trúc sư đánh giá bốn tình huống giả định: (1) web cá nhân trên 1 VPS (10 msg/s, lưu 1 ngày, 1 consumer); (2) startup AWS 4 lập trình viên không có SRE (200 msg/s, lưu 3 ngày, 2 consumer); (3) LabFlow toàn quốc (15.000 msg/s, lưu 7 ngày, 8 consumer group độc lập cần phát lại); và (4) giữ đường nâng cấp về sau mà không phải viết lại nghiệp vụ. Bộ quyết định chọn công cụ nào vững vàng về cả kinh tế lẫn kiến trúc?",
            "options": [
              "(1) Deploy a 3-broker self-hosted Kafka KRaft cluster on the small server right away so you never migrate later; (2) use Redis Streams in RAM for the 4-dev startup; (3) pick Amazon SQS (+SNS) for nationwide LabFlow (15,000 msg/s x 8 groups) because serverless is always cheapest; (4) publish events directly inside Express/Spring controllers without Outbox|||(1) Dựng ngay cụm Kafka KRaft 3 broker tự vận hành trên máy chủ nhỏ để khỏi di chuyển về sau; (2) dùng Redis Streams trong RAM cho startup 4 dev; (3) chọn Amazon SQS (+SNS) cho LabFlow toàn quốc (15.000 msg/s x 8 nhóm) vì serverless luôn rẻ nhất; (4) bắn sự kiện trực tiếp từ controller Express/Spring không cần Outbox",
              "(1) Run self-hosted Apache Pulsar (6 nodes) on the solo project for clean separation of compute and storage; (2) self-host 3 Kafka brokers for the 4-dev AWS startup to avoid managed cloud fees; (3) run nationwide LabFlow on RabbitMQ Quorum Queues for 7-day multi-group historical replay; (4) call each broker's proprietary SDK directly inside domain services|||(1) Chạy Apache Pulsar tự vận hành (6 nút) cho dự án cá nhân để tách rõ tính toán và lưu trữ; (2) tự vận hành 3 broker Kafka cho startup AWS 4 dev để tránh phí cloud; (3) chạy LabFlow toàn quốc trên RabbitMQ Quorum Queues để phát lại lịch sử 7 ngày đa nhóm; (4) gọi thẳng SDK độc quyền của từng broker trong dịch vụ nghiệp vụ",
              "(1) Use Redis Streams on the 1-VPS app; (2) deploy 6-node self-hosted Apache Pulsar for the 4-dev AWS startup without an SRE; (3) keep nationwide LabFlow on Redis Streams in RAM (~11,680 GiB RAM) to preserve sub-millisecond latency across 8 groups; (4) skip Transactional Outbox because dual-write failures only occur above 100,000 msg/s|||(1) Dùng Redis Streams trên web 1 VPS; (2) dựng Apache Pulsar 6 nút tự vận hành cho startup AWS 4 dev không có SRE; (3) giữ LabFlow toàn quốc trên Redis Streams trong RAM (~11.680 GiB RAM) để giữ độ trễ dưới 1 ms qua 8 nhóm; (4) bỏ qua Transactional Outbox vì lỗi ghi kép chỉ xảy ra trên mức 100.000 msg/s",
              "(1) Use PostgreSQL/Redis for the solo app. (2) Use SQS with SNS for the small AWS team. (3) Use Kafka for nationwide LabFlow to support replay across eight groups. (4) Use a transactional Outbox to isolate domain logic from broker changes|||(1) Dùng PostgreSQL/Redis cho web cá nhân. (2) Dùng SQS với SNS cho nhóm nhỏ trên AWS. (3) Dùng Kafka cho LabFlow toàn quốc để tám nhóm đọc lại lịch sử. (4) Dùng Transactional Outbox để đổi broker mà không sửa nghiệp vụ"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "(1) On a small app on one server (10 msg/s, 1 group), a 3-broker Kafka cluster (~$710/mo illustrative including on-call hours) or 6-node Pulsar (~$1,120/mo) wastes money and RAM; existing PostgreSQL/Redis (or SQS on AWS at ~$53/mo) is the disciplined engineering choice. (2) For a 4-dev AWS startup without SRE (200 msg/s, 3 days, 2 groups), Amazon SQS (+SNS) wins cleanly (~$174/mo, near-zero on-call), while Redis already hits ~66.7 GiB RAM (~$901/mo) and self-hosted Kafka/Pulsar burn engineer on-call hours (~$728–$1,138/mo). (3) Once scale hits nationwide LabFlow (15,000 msg/s, 7 days, 8 independent groups needing replay), TCO flips dramatically: per-request SQS explodes (~$37,374/mo and still cannot replay deleted messages), Redis RAM hits ~11,680 GiB (~$140k/mo — infeasible!), and RabbitMQ does not natively serve 7-day multi-group historical replay, making Apache Kafka (~$4,035/mo) the decisive winner. (4) Writing domain events to a PostgreSQL Transactional Outbox table lets you start with a simple poller/SQS/Redis and later plug in Debezium + Kafka with zero rewrite of core business transactions.|||(1) Với web nhỏ chạy trên một máy chủ (10 msg/s, 1 nhóm), tự dựng cụm Kafka 3 broker (~$710/tháng minh hoạ gồm giờ trực) hay Pulsar 6 nút (~$1.120/tháng) có chi phí cao so với nhu cầu; tận dụng PostgreSQL/Redis sẵn có (hoặc SQS trên AWS ~$53/tháng) mới là lựa chọn tỉnh táo. (2) Ở startup AWS 4 dev không có SRE (200 msg/s, lưu 3 ngày, 2 nhóm), Amazon SQS (+SNS) thắng áp đảo (~$174/tháng, gần như 0 giờ trực), trong khi Redis đã phình lên ~66,7 GiB RAM (~$901/tháng) còn tự vận hành Kafka/Pulsar tốn nặng giờ trực kỹ sư (~$728–$1.138/tháng). (3) Khi lên quy mô LabFlow toàn quốc (15.000 msg/s, lưu 7 ngày, 8 nhóm độc lập cần phát lại), điểm đảo chiều TCO xuất hiện rõ rệt: SQS tính theo lượt gọi vọt lên ~$37.374/tháng mà vẫn không replay được tin đã xoá, Redis đòi ~11.680 GiB RAM (~$140k/tháng — bất khả thi!), còn RabbitMQ không phục vụ phát lại lịch sử 7 ngày đa nhóm, nên Apache Kafka (~$4.035/tháng) thắng tuyệt đối. (4) Ghi sự kiện vào bảng Transactional Outbox trong PostgreSQL cho phép khởi đầu gọn bằng poller/SQS/Redis rồi sau này cắm Debezium + Kafka mà không phải viết lại giao dịch nghiệp vụ cốt lõi."
          },
          {
            "question": "On a 6-partition LabFlow topic, a downstream API slows to 1,200 ms/record while consumers run Kafka's default max.poll.records=500 and max.poll.interval.ms=300000 (5 min). A single batch takes ~600s > 300s, triggering CommitFailedException, 4 rebalance storms, and 5,550 wasted duplicate executions. Meanwhile, one malformed poison-pill message lands on P0. An on-call engineer tries two quick fixes: (a) scaling consumers from 3 pods to 9 pods (without adding a DLT); and (b) raising max.poll.interval.ms blindly to 30 minutes while keeping a Kubernetes liveness probe that only checks the TCP socket to the broker. What happens, and what is the true root-cause fix?|||Trên một topic LabFlow 6 partition, API hạ lưu chậm lên 1.200 ms/bản ghi trong khi consumer chạy mặc định Kafka max.poll.records=500 và max.poll.interval.ms=300000 (5 phút). Một lô xử lý mất ~600 giây > 300 giây, châm ngòi CommitFailedException, 4 cơn bão rebalance và 5.550 lượt xử lý trùng vô ích. Cùng lúc, một tin độc (poison pill) sai định dạng rơi vào P0. Kỹ sư trực thử hai cách chữa vội: (a) tăng consumer từ 3 pod lên 9 pod (mà không thêm DLT); và (b) nâng mù quáng max.poll.interval.ms lên 30 phút trong khi vẫn giữ liveness probe Kubernetes chỉ kiểm kết nối TCP tới broker. Chuyện gì xảy ra và cách vá gốc đúng là gì?",
            "options": [
              "Three pods sit idle and P0 stays blocked by the poison record. Reduce max.poll.records to 50, run six pods with CooperativeSticky or KIP-848, route poison records to a DLT and monitor committed-offset progress|||Ba pod dư và P0 vẫn kẹt tin độc. Giảm max.poll.records còn 50, chạy sáu pod với CooperativeSticky hoặc KIP-848, chuyển tin độc sang DLT và theo dõi tiến độ committed offset",
              "Scaling from 3 to 9 pods automatically splits P0 across two consumers so one pod isolates the poison pill while the other drains valid records; raising max.poll.interval.ms to 30 minutes stops all rebalance storms cleanly; and TCP liveness probes restart wedged consumers immediately once processing stalls|||Tăng từ 3 lên 9 pod tự động chia P0 cho hai consumer để một pod tách tin độc còn pod kia xử lý tin hợp lệ; nâng max.poll.interval.ms lên 30 phút dập sạch bão rebalance; và liveness probe kiểm TCP sẽ tự khởi động lại consumer ngay khi logic xử lý bị treo cứng",
              "Keep max.poll.records=500 and enable enable.auto.commit=true with auto.commit.interval.ms=5000 so offsets commit every 5 seconds in the background before business logic finishes; this permanently eliminates CommitFailedException and rebalance storms while guaranteeing zero lost records on crash|||Giữ max.poll.records=500 và bật enable.auto.commit=true với auto.commit.interval.ms=5000 để offset tự commit nền mỗi 5 giây trước khi xử lý xong; cách này xoá vĩnh viễn CommitFailedException cùng bão rebalance mà vẫn bảo đảm không mất bản ghi khi pod sập",
              "Keep 9 pods running Eager RangeAssignor so every rebalance pauses all partitions for clean checkpoints, skip adding a DLT so no malformed event is ever skipped, and lower session.timeout.ms from 45s to 5s because session.timeout.ms is the parameter enforcing the max batch-processing deadline|||Giữ 9 pod chạy Eager RangeAssignor để mỗi đợt rebalance dừng hết mọi partition lấy mốc sạch, bỏ qua DLT để không bao giờ bỏ sót sự kiện lỗi, và hạ session.timeout.ms từ 45 giây xuống 5 giây vì session.timeout.ms mới là tham số chặn thời gian xử lý lô"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "(1) In a classic consumer group, each partition is assigned to at most ONE consumer — scaling to 9 pods on 6 partitions leaves 3 pods completely idle (never splitting P0), and without a Dead-Letter Topic (DLT), the malformed poison pill retries forever and wedges P0 at lag=505 (proven in Lesson 10.2 Demo 1 the poison record scenario). (2) A rebalance storm happens when batch processing time (max.poll.records x per-record latency = 500 x 1.2s = 600s) exceeds max.poll.interval.ms (300s) — NOTE that session.timeout.ms governs background heartbeats, NOT business processing time. Raising max.poll.interval.ms blindly to 30 min delays real failure recovery by half an hour, and as Cloudflare documented on 24/01/2023, TCP-only liveness probes still report a wedged consumer as 'Healthy'. (3) Enabling auto-commit before processing finishes does NOT stop max.poll.interval.ms eviction AND causes silent data loss if the pod crashes mid-batch. (4) The root-cause fix cuts max.poll.records (e.g. 50 -> 60s << 300s), runs 6 consumers matching 6 partitions with CooperativeStickyAssignor (or Kafka 4.0+ KIP-848 group.protocol=consumer) to avoid stop-the-world pauses, isolates poison pills into a DLT after bounded retries, and monitors per-partition committed-offset progress.|||(1) Trong consumer group thường, mỗi partition chỉ giao cho tối đa MỘT consumer — tăng 9 pod trên 6 partition làm thừa đúng 3 pod ngồi chơi (không bao giờ chia đôi P0), và nếu thiếu Dead-Letter Topic (DLT), tin độc sai định dạng sẽ thử lại vô tận làm kẹt cứng P0 ở lag=505 (đã chứng minh ở kịch bản tin độc Demo 1 Bài 10.2). (2) Bão rebalance nổ ra vì thời gian xử lý 1 lô (max.poll.records x độ trễ mỗi bản ghi = 500 x 1,2s = 600s) vượt max.poll.interval.ms (300s) — LƯU Ý session.timeout.ms quản lý nhịp tim nền (heartbeat), KHÔNG phải hạn xử lý nghiệp vụ. Nâng mù quáng max.poll.interval.ms lên 30 phút khiến phát hiện consumer treo bị trễ nửa tiếng, và đúng như bài blog Cloudflare 24/01/2023, liveness chỉ kiểm TCP vẫn báo consumer kẹt là 'Khoẻ'. (3) Bật auto-commit trước khi xử lý xong vừa không chặn việc bị đá quá max.poll.interval.ms, vừa gây mất dữ liệu âm thầm khi pod sập giữa lô. (4) Cách vá gốc là giảm max.poll.records (vd 50 -> 60s << 300s), chạy 6 pod khớp 6 partition với CooperativeStickyAssignor (hoặc KIP-848 group.protocol=consumer trên Kafka 4.0+) tránh dừng toàn nhóm, tách tin độc sang DLT sau số lần thử hữu hạn, và giám sát tiến triển committed offset từng partition."
          },
          {
            "question": "Two severe failures strike LabFlow's 3-broker Kafka cluster (RF=3, min.insync.replicas=2): (1) a legacy Node.js producer overrides acks=1 on a late-fee topic; when leader B0 crashes while follower B1 lags by 7 records, 7 already-acknowledged invoices (350,000 VND) vanish with 0 producer errors — and at 03:00 when both ISR brokers (B0 and B1) crash simultaneously leaving ISR=0 / partition OFFLINE with only B2 alive, missing committed records and ineligible for ELR, a teammate suggests setting unclean.leader.election.enable=true to elect B2 and bring the partition back online; (2) on a 6-partition IoT topic keyed by campus_id, one main campus emits 82% of traffic (P4 skew 5.12x), filling broker B1's disk to 100% (936 MB cap) at tick 8 and causing collateral UnderReplicatedPartitions on healthy partitions on B1; someone scales consumers from 6 to 12 to drain P4. Which diagnosis and defense fixes BOTH failures?|||Hai sự cố nghiêm trọng giáng xuống cụm Kafka 3 broker của LabFlow (RF=3, min.insync.replicas=2): (1) một producer Node.js cũ ghi đè acks=1 trên topic phí phạt; khi leader B0 sập lúc follower B1 trễ 7 bản ghi, 7 phiếu phạt đã báo thành công (350.000 VND) bốc hơi sạch với 0 lỗi producer — và lúc 03:00 sáng khi cả 2 broker trong ISR (B0 và B1) sập cùng lúc khiến ISR=0 / partition OFFLINE chỉ còn B2 sống sót nhưng thiếu bản ghi đã commit nên không đủ điều kiện vào ELR, một đồng đội đề xuất bật unclean.leader.election.enable=true để bầu B2 lên đưa partition online trở lại; (2) trên topic IoT 6 partition dùng key=campus_id, một cơ sở chính chiếm 82% lưu lượng (P4 lệch 5,12x), làm đầy đĩa broker B1 chạm trần 100% (936 MB) ở nhịp 8 và gây UnderReplicatedPartitions vạ lây sang partition lành chung máy B1; có người tăng consumer từ 6 lên 12 để xả P4. Chẩn đoán và cách phòng thủ nào trị ĐÚNG cả hai sự cố?",
            "options": [
              "(1) Keep acks=1 because broker-level min.insync.replicas=2 automatically forces followers to replicate before returning acks=1, and turn on unclean.leader.election.enable=true briefly when ISR=0 makes the partition OFFLINE; (2) double consumers from 6 to 12 so two consumers share P4 and free broker B1's disk twice as fast|||(1) Giữ acks=1 vì min.insync.replicas=2 ở broker tự ép follower chép xong trước khi trả acks=1, và tạm bật unclean.leader.election.enable=true lúc ISR=0 làm partition OFFLINE; (2) tăng đôi consumer từ 6 lên 12 để hai consumer chia nhau xả P4 giúp giải phóng đĩa B1 nhanh gấp đôi",
              "(1) Switch to acks=all + min.insync.replicas=2, but keep unclean.leader.election.enable=true because electing out-of-sync follower B2 only replays old offsets and never drops committed records; (2) fix the hot partition by expanding from 6 to 12 partitions while keeping key=campus_id unchanged|||(1) Đổi sang acks=all + min.insync.replicas=2 nhưng vẫn bật unclean.leader.election.enable=true vì bầu follower B2 ngoài ISR chỉ phát lại offset cũ chứ không mất bản ghi đã commit; (2) trị partition nóng bằng cách tăng từ 6 lên 12 partition mà giữ nguyên key=campus_id",
              "(1) Use acks=all, idempotence, min.insync.replicas=2 and disable unclean election. (2) Extra consumers cannot split P4. Spread writes with a composite key or salting where ordering permits, and isolate traffic with quotas or separate clusters|||(1) Dùng acks=all, idempotence, min.insync.replicas=2 và tắt unclean election. (2) Tăng consumer không chia được P4. Dùng khoá ghép hoặc salting nếu yêu cầu thứ tự cho phép, cô lập tải bằng quota hoặc cụm riêng",
              "(1) Lower min.insync.replicas=1 with acks=all so producers never encounter NotEnoughReplicasException when a broker drops while keeping full 2-replica durability; (2) drop partition keys completely (key=null) on every topic including financial ledgers so all 6 partitions stay perfectly balanced on disk|||(1) Hạ min.insync.replicas=1 cùng acks=all để producer không bao giờ gặp NotEnoughReplicasException khi rớt broker mà vẫn giữ đủ độ bền 2 bản sao; (2) bỏ hẳn partition key (key=null) trên mọi topic kể cả sổ cái tài chính để cả 6 partition luôn cân đều trên đĩa"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "(1) A classic Kafka trap proven in Lesson 10.2 Demo 2: min.insync.replicas=2 does not prevent the leader from acknowledging acks=1 writes. With ELR enabled, the High Watermark still freezes below the minimum ISR size. Under acks=1, leader B0 acknowledges immediately after writing locally; if B0 dies before followers copy those 7 records, B1 becomes leader without them, and when old leader B0 restarts and rejoins as a follower, B0 truncates those 7 unreplicated tail records from its disk according to B1's Leader Epoch -> 7 invoices vanish with 0 errors. Equally dangerous, when both ISR brokers (B0 and B1) crash leaving ISR=0 / partition OFFLINE at 03:00, flipping unclean.leader.election.enable=true elects out-of-sync follower B2, permanently losing committed records (12 records = 600,000 VND in Demo 2 Scenario 3C) AND overwriting offsets 28..32 with brand-new records so consumers never even know data disappeared. Keeping acks=all + enable.idempotence=true + RF=3 + min.insync.replicas=2 + unclean.leader.election.enable=false surfaces an honest NotEnoughReplicasException when ISR drops to 1 and keeps the partition safely OFFLINE when ISR=0 and no safe candidate survives instead of silent financial corruption (lowering min.insync.replicas=1 sacrifices durability). (2) On a 6-partition topic with key=campus_id, neither scaling consumers from 6 to 12 (leaving 6 pods idle!) nor expanding to 12 partitions while keeping the same single campus_id key (all 82% still hashes to ONE partition!) solves the hot partition or saves broker B1's disk. Fix it at the key design (finer composite key campus_id:room_id or bounded salting e.g. 6 buckets -> skew drops 5.12x to 1.04x, 0 broker crash, 0 URP — without throwing away ordering globally via key=null on ledgers) and isolate blast radius with quotas or separate clusters (like Cloudflare's 14 Kafka clusters / ~330 nodes).|||(1) Một cái bẫy kinh điển đã chứng minh ở Demo 2 Bài 10.2: min.insync.replicas=2 không ngăn leader trả ACK khi producer dùng acks=1. Tuy nhiên, nếu bật ELR thì High Watermark vẫn đứng yên khi ISR dưới ngưỡng tối thiểu. Với acks=1, leader B0 báo thành công ngay khi ghi cục bộ; nếu B0 sập trước khi follower chép kịp 7 bản ghi đó, B1 lên làm leader mà không có chúng, và khi leader cũ B0 hồi sinh gia nhập lại làm follower, chính B0 tự cắt bỏ (truncate) 7 bản ghi đuôi chưa kịp nhân bản trên đĩa của B0 theo Leader Epoch của B1 -> bốc hơi 7 phiếu phạt với 0 lỗi. Nguy hiểm không kém, lúc 03:00 sáng khi cả 2 broker trong ISR (B0 và B1) sập cùng lúc khiến ISR=0 / partition OFFLINE, bật unclean.leader.election.enable=true sẽ bầu follower B2 ngoài ISR lên làm leader, làm mất vĩnh viễn bản ghi đã commit (12 phiếu = 600.000 VND ở Kịch bản 3C Demo 2) VÀ ghi đè bản ghi mới lên đúng offset 28..32 khiến consumer không hề hay biết. Giữ acks=all + enable.idempotence=true + RF=3 + min.insync.replicas=2 + unclean.leader.election.enable=false sẽ báo lỗi rõ NotEnoughReplicasException khi ISR tụt còn 1 và giữ partition OFFLINE an toàn khi ISR=0 và không còn ứng viên an toàn thay vì làm hỏng sổ tiền âm thầm (hạ min.insync.replicas=1 là đánh đổi mất độ bền). (2) Trên topic 6 partition dùng key=campus_id, cả tăng consumer lên 12 (thừa 6 pod ngồi chơi!) lẫn tăng lên 12 partition mà vẫn giữ nguyên 1 giá trị key=campus_id (82% lưu lượng vẫn băm vào ĐÚNG 1 partition!) đều không trị được partition nóng hay cứu đĩa B1. Phải xử lý ngay ở khoá producer (khoá ghép mịn campus_id:room_id hoặc salting có biên vd 6 xô -> độ lệch tụt từ 5,12x xuống 1,04x, 0 sập broker, 0 URP — chứ không bỏ trắng key=null trên sổ tài chính) và cô lập bán kính sát thương bằng quota hoặc tách cụm (như 14 cụm / ~330 node của Cloudflare)."
          },
          {
            "question": "In a System Design interview, you must architect two Kafka-backed features: (1) a Multi-Channel Notification system handling urgent OTP/payment alerts alongside a 3,600-msg promotional burst, duplicate retries, and 15 invalid push tokens; and (2) a Social News Feed (20,000 posts/sec peak) where normal users have ~200 followers while 2 celebrities have 50,000-120,000 followers. Another candidate draws a single notifications.all topic (relying on Kafka's 'priority queue') and pure Fan-out on Write for all posts (key=authorId). What breaks in their design, and what is the production-grade architecture?|||Trong buổi phỏng vấn Thiết kế hệ thống (System Design), bạn phải thiết kế hai tính năng dùng Kafka: (1) Hệ thống Thông báo đa kênh xử lý mã OTP/cảnh báo thanh toán khẩn song song với đợt xả 3.600 tin khuyến mãi, bản tin gửi trùng và 15 push token hỏng; và (2) Bảng tin mạng xã hội (News Feed, đỉnh 20.000 bài/giây) nơi người dùng thường có ~200 người theo dõi còn 2 người nổi tiếng có 50.000-120.000 người theo dõi. Một ứng viên khác vẽ duy nhất 1 topic notifications.all (tin vào 'hàng đợi ưu tiên' của Kafka) và chạy Fan-out on Write thuần cho mọi bài đăng (key=authorId). Thiết kế đó gãy ở đâu và kiến trúc đạt chuẩn production là gì?",
            "options": [
              "Keep one notifications.all topic and attach a Kafka record header priority=HIGH so brokers automatically deliver OTPs ahead of promotional bursts; isolate invalid tokens via retries=0; and keep pure Fan-out on Write for celebrities by raising broker segment.bytes to 4 GiB and batch.size to 1 MiB|||Giữ một topic notifications.all duy nhất và gắn header priority=HIGH để broker Kafka tự giao mã OTP trước đợt khuyến mãi; cô lập token hỏng bằng retries=0; và giữ Fan-out on Write thuần cho người nổi tiếng bằng cách tăng segment.bytes lên 4 GiB và batch.size lên 1 MiB",
              "Put Push, SMS, and Email workers inside ONE shared consumer group reading notifications.all to minimize partition count while delivering to all three channels; and eliminate celebrity hot partitions by keeping pure Fan-out on Write with auto.offset.reset=earliest and enable.auto.commit=true|||Gộp worker Push, SMS và Email vào chung MỘT consumer group đọc notifications.all để tiết kiệm số partition mà vẫn giao đủ cả 3 kênh; và trị partition nóng của người nổi tiếng bằng cách giữ Fan-out on Write thuần kèm auto.offset.reset=earliest và enable.auto.commit=true",
              "Create one Kafka topic per user (notifications.user.<id>) so OTPs never queue behind promotions across thousands of users; and push every celebrity's 120,000 Redis inbox writes synchronously inside the HTTP POST /posts handler before returning 201 Created so timelines stay immediately consistent|||Tạo mỗi người dùng một topic Kafka (notifications.user.<id>) để OTP không bao giờ chờ khuyến mãi; và đẩy đồng bộ cả 120.000 lượt ghi hộp thư Redis của người nổi tiếng ngay trong hàm HTTP POST /posts trước khi trả 201 Created để bảng tin nhất quán tức thì",
              "Split critical and marketing topics. Give each channel a group, deduplicate and use retry topics and a DLT. For the feed, fan out ordinary posts on write and merge posts from large accounts at read time|||Tách topic khẩn và tiếp thị. Cấp nhóm riêng cho từng kênh, chống trùng và dùng retry topic cùng DLT. Với bảng tin, phát bài thường khi ghi và trộn bài của tài khoản lớn lúc đọc"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "(1) Kafka partitions are strictly append-only FIFO logs — brokers NEVER reorder records by a priority header. Putting OTP and marketing in one topic can cause OTP deadlines to be missed during promotional bursts (120/120 breached in Lesson 10.3 Demo 2). Putting Push/SMS/Email in ONE shared consumer group splits each notification to only ONE channel instead of fan-out, and creating one topic per user explodes broker metadata/partitions. The clean architecture splits priority topics (notif.critical.v1 vs notif.marketing.v1) with dedicated consumer pools per channel, idempotent deduplication (blocking duplicate retries), and non-blocking retry topics + DLT (isolating the 15 invalid push tokens). (2) Pure Fan-out on Write for a 50k–120k-follower celebrity causes massive write amplification and hot-partition skew (6.15x to 13.44x in Demo 2 — segment.bytes or auto.offset.reset cannot fix that, and synchronous HTTP fan-out blows past API timeouts). Hybrid Fan-out pushes ordinary authors asynchronously via Kafka while skipping fan-out for accounts above a threshold (e.g., 10,000 followers) and merging their posts at read time, slashing skew to 1.34x.|||(1) Partition Kafka là nhật ký FIFO chỉ ghi nối — broker KHÔNG BAO GIỜ tự đảo thứ tự tin theo header ưu tiên. Nhét chung OTP và khuyến mãi vào một topic có thể làm OTP trễ hạn khi tin khuyến mãi tăng vọt (vỡ 120/120 ở Demo 2 Bài 10.3). Gộp Push/SMS/Email vào chung MỘT consumer group khiến mỗi thông báo chỉ đi tới ĐÚNG 1 kênh thay vì phát đa kênh, còn tạo mỗi user một topic làm bùng nổ metadata/partition cụm. Kiến trúc chuẩn là tách topic theo mức ưu tiên (notif.critical.v1 vs notif.marketing.v1) với nhóm consumer độc lập theo từng kênh, chống trùng idempotent và retry topic không chặn + DLT (cô lập 15 push token hỏng). (2) Chạy Fan-out on Write thuần cho người nổi tiếng 50k–120k follower tạo khuếch đại ghi cực lớn và lệch partition nghiêm trọng (6,15x tới 13,44x ở Demo 2 — tăng segment.bytes hay auto.offset.reset đều vô ích, còn đẩy đồng bộ trong HTTP POST sẽ vỡ timeout). Hybrid Fan-out đẩy người dùng thường bất đồng bộ qua Kafka, bỏ qua fan-out khi vượt ngưỡng (vd 10.000 follower) rồi trộn bài người nổi tiếng lúc đọc, kéo độ lệch xuống 1,34x."
          },
          {
            "question": "In a Ride-Hailing System Design interview, you handle two streams: driver GPS pings (50,000 msg/s, 256 B, transient) and trip lifecycle transitions (3,000 msg/s, 1.5 KiB, BOOKED -> PICKED_UP -> PAID, zero-loss). Another candidate merges both into one topic keyed by cityId with acks=1 and 7-day retention, then tries to fix hot cities by setting key=null. Next, the interviewer asks you to size partitions for a 15,000 msg/s notification stream where each consumer processes 1,000 msg/s on a 3-broker cluster, and asks whether a small site handling 50 msg/s should put Kafka on the diagram. Which design and sizing answer is completely solid?|||Trong phỏng vấn Thiết kế hệ thống Đặt xe (Ride-Hailing), bạn xử lý hai luồng: toạ độ GPS tài xế (50.000 msg/s, 256 B, dữ liệu tức thời) và vòng đời chuyến đi (3.000 msg/s, 1,5 KiB, BOOKED -> PICKED_UP -> PAID, không được mất). Một ứng viên khác gộp cả hai vào một topic đặt key=cityId với acks=1 và lưu 7 ngày, rồi thử chữa điểm nóng thành phố bằng cách bỏ khoá (key=null). Kế đó, người phỏng vấn yêu cầu bạn tính số partition cho luồng thông báo 15.000 msg/s khi mỗi consumer xử lý được 1.000 msg/s trên cụm 3 broker, và hỏi web nhỏ xử lý 50 msg/s có nên vẽ Kafka lên sơ đồ không. Phương án thiết kế và định cỡ nào hoàn toàn vững chắc?",
            "options": [
              "Send GPS by driverId with lz4 and 1–2h retention. Use tripId, Outbox, acks=all, min.insync.replicas=2 and 7d retention for trips. Round 15 partitions up to 18 for three brokers. Keep the small site on a job queue|||Gửi GPS theo driverId, nén lz4 và lưu 1–2 giờ. Với chuyến đi, dùng tripId, Outbox, acks=all, min.insync.replicas=2 và lưu 7 ngày. Làm tròn 15 partition lên 18 cho ba broker. Giữ hàng đợi việc cho web nhỏ",
              "Merge GPS and trip events into one topic with key=null and acks=1 so no city becomes a hot partition while preserving per-trip ordering, keeping 7-day SSD retention for GPS replay; size notifications at 6 partitions (2/broker); and draw a 3-broker Kafka cluster for the small site to show senior foresight|||Gộp GPS và sự kiện chuyến đi vào một topic với key=null và acks=1 để không thành phố nào bị nóng mà vẫn giữ thứ tự chuyến đi, giữ lưu SSD 7 ngày để phát lại GPS; chọn 6 partition cho thông báo (2/broker); và vẽ cụm Kafka 3 broker cho web nhỏ để thể hiện tầm nhìn senior",
              "Split two planes, but use key=cityId on ride.trip.lifecycle.v1 so all trips inside Ho Chi Minh City stay strictly ordered together, and keep 7-day retention on ride.driver.locations.v1 since broker disk is cheap; pick 150 partitions for 15,000 msg/s (10x headroom) and put Kafka on the small site for future scale|||Tách hai mặt phẳng, nhưng dùng key=cityId trên ride.trip.lifecycle.v1 để mọi chuyến đi ở TP.HCM giữ thứ tự chung, và giữ lưu 7 ngày trên ride.driver.locations.v1 vì đĩa broker rẻ; chọn 150 partition cho 15.000 msg/s (dư 10x) và đặt Kafka vào web nhỏ để sẵn sàng mở rộng",
              "Use key=driverId on GPS with acks=all + 30-day retention so zero pings ever drop, and use key=null on ride.trip.lifecycle.v1 because trip payments do not depend on event order; calculate notification partitions solely from disk size (18 GiB -> 3 partitions) ignoring consumer throughput, and skip Kafka on the small site|||Dùng key=driverId trên GPS với acks=all + lưu 30 ngày để không rơi ping nào, còn dùng key=null trên ride.trip.lifecycle.v1 vì thanh toán chuyến không cần thứ tự; tính số partition thông báo chỉ theo dung lượng đĩa (18 GiB -> 3 partition) bỏ qua tốc độ consumer, và bỏ Kafka ở web nhỏ"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "(1) As proven in Lesson 10.3 Demo 3, merging 50,000 msg/s GPS pings with trip lifecycle events under key=cityId + acks=1 causes massive city hot-partition queuing (18-tick wait), loses 20 trips under leader crash, and wastes ~415 GiB–12.6 TiB storing stale GPS coordinates for 7 days. Removing the key (key=null) breaks per-trip ordering immediately (54 out-of-order transitions like PAID arriving before BOOKED!). Splitting into Telemetry (ride.driver.locations.v1, key=driverId, lz4, 1–2h retention cutting illustrative disk from ~12.6 TiB to ~77–150 GiB) and Transactional (ride.trip.lifecycle.v1, key=tripId, acks=all + min.insync.replicas=2, 7d, Outbox + idempotent ledger) achieves 0 trip wait, 0 lost trips, 0 ordering bugs, and slashes disk dramatically. (2) Whiteboard partition sizing uses max(ceil(Peak/P), ceil(Peak/C)): here 15,000 / 1,000 = 15, rounded cleanly to a multiple of 3 brokers -> 18 partitions (6 partitions can only drain 6,000 msg/s -> infinite lag; 3 partitions ignores consumer throughput; 150 partitions wastes RAM/file handles/rebalance time). (3) Refusing Resume-Driven Development by saying a small site handling 50 msg/s can use a simple queue.|||(1) Như Demo 3 Bài 10.3 đã chứng minh, gộp 50.000 msg/s GPS với sự kiện chuyến đi dưới key=cityId + acks=1 gây nghẽn nặng theo thành phố nóng (chờ 18 nhịp), làm mất 20 chuyến khi leader sập, và đốt oan ~415 GiB–12,6 TiB đĩa để giữ toạ độ GPS cũ 7 ngày. Chữa vội bằng key=null lập tức phá thứ tự từng chuyến (54 lỗi sai thứ tự kiểu PAID chạy trước BOOKED!). Tách 2 mặt phẳng Đo đạc (ride.driver.locations.v1, key=driverId, nén lz4, lưu 1–2 giờ hạ đĩa minh hoạ từ ~12,6 TiB xuống ~77–150 GiB) và Giao dịch (ride.trip.lifecycle.v1, key=tripId, acks=all + min.insync.replicas=2, lưu 7 ngày, Outbox + sổ cái idempotent) cho 0 nhịp chờ chuyến, 0 mất chuyến, 0 lỗi thứ tự và cắt mạnh dung lượng đĩa. (2) Công thức tính partition bảng trắng là max(ceil(Peak/P), ceil(Peak/C)): ở đây 15.000 / 1.000 = 15, làm tròn lên bội số của 3 broker -> 18 partition (6 partition chỉ tiêu thụ nổi 6.000 msg/s -> lag tăng vô hạn; 3 partition bỏ qua tốc độ consumer; 150 partition lãng phí RAM/file descriptor/thời gian rebalance). (3) Web nhỏ xử lý 50 msg/s có thể dùng hàng đợi việc."
          },
          {
            "question": "In a backend technical interview (Node.js + Spring Boot), the interviewer drills four Kafka 4.x topics and shows a buggy KafkaJS consumer (autoCommit: true, executing UPDATE balances directly in PostgreSQL without a deduplication table, and no SIGTERM handler): (1) Kafka 4.x defaults (ZooKeeper, acks, enable.idempotence, linger.ms, KIP-848); (2) whether Kafka exactly-once (EOS) automatically covers external PostgreSQL writes or email APIs; (3) what happens when increasing a keyed topic from 4 to 6 partitions; and (4) fixing the KafkaJS snippet + distinguishing Spring Kafka's DefaultErrorHandler (+ DeadLetterPublishingRecoverer) from @RetryableTopic. Which response scores 10/10?|||Trong vòng phỏng vấn backend (Node.js + Spring Boot), người phỏng vấn hỏi xoáy bốn ý Kafka 4.x và đưa một đoạn consumer KafkaJS cài bẫy (autoCommit: true, chạy thẳng UPDATE balances vào PostgreSQL không có bảng chống trùng, không bắt SIGTERM): (1) mặc định Kafka 4.x (ZooKeeper, acks, enable.idempotence, linger.ms, KIP-848); (2) liệu exactly-once (EOS) của Kafka có tự phủ tới lệnh ghi PostgreSQL hay gửi email ngoài không; (3) chuyện gì xảy ra khi tăng một topic có key từ 4 lên 6 partition; và (4) sửa đoạn KafkaJS + phân biệt DefaultErrorHandler (+ DeadLetterPublishingRecoverer) với @RetryableTopic trong Spring Kafka. Câu trả lời nào đạt trọn 10/10?",
            "options": [
              "(1) Kafka 4.x still requires ZooKeeper for controller metadata and defaults to acks=1, enable.idempotence=false, linger.ms=0; (2) Kafka EOS automatically wraps PostgreSQL and SMTP in one distributed transaction; (3) expanding 4 -> 6 partitions keeps existing keys on their old partitions; (4) keep autoCommit: true in KafkaJS, commit Number(offset), and note Spring Kafka's DefaultErrorHandler runs non-blocking retry topics while @RetryableTopic blocks the partition|||(1) Kafka 4.x vẫn cần ZooKeeper giữ metadata controller và mặc định acks=1, enable.idempotence=false, linger.ms=0; (2) EOS của Kafka tự bọc cả PostgreSQL lẫn SMTP vào chung một giao dịch phân tán; (3) tăng 4 -> 6 partition giữ nguyên khoá cũ ở partition cũ; (4) giữ autoCommit: true ở KafkaJS, commit Number(offset), và nhớ DefaultErrorHandler của Spring Kafka chạy retry topic không chặn còn @RetryableTopic chặn tại partition",
              "(1) Kafka 4.x uses KRaft, KIP-848 is GA and Java defaults to acks=all, idempotence and linger.ms=5. (2) External writes need Outbox and deduplication. (3) Adding partitions remaps keys and cannot be reversed. (4) Commit offset + 1 after the DB transaction and disconnect on SIGTERM. Spring’s DefaultErrorHandler with a recoverer blocks retries, while @RetryableTopic uses separate topics|||(1) Kafka 4.x dùng KRaft, KIP-848 lên GA, Java mặc định acks=all, idempotence và linger.ms=5. (2) Ghi ra ngoài cần Outbox và chống trùng. (3) Tăng partition đổi ánh xạ key và không thể giảm lại. (4) Commit offset + 1 sau giao dịch DB rồi ngắt kết nối khi nhận SIGTERM. DefaultErrorHandler kèm recoverer thử lại tại chỗ, @RetryableTopic dùng topic riêng",
              "(1) Kafka 4.0+ removed ZooKeeper and defaults to acks=all + linger.ms=5; (2) setting isolation.level=read_committed guarantees external REST email calls never fire twice; (3) if 6 partitions prove too many later, shrink back to 4 via kafka-topics.sh --alter; (4) in KafkaJS commit Number(offset) BEFORE running the PostgreSQL UPDATE; in Spring Kafka, DefaultErrorHandler automatically deletes failed records without needing DeadLetterPublishingRecoverer|||(1) Kafka 4.0+ bỏ ZooKeeper và mặc định acks=all + linger.ms=5; (2) đặt isolation.level=read_committed bảo đảm lệnh REST gửi email ngoài không bao giờ chạy hai lần; (3) nếu 6 partition dư thì giảm lại về 4 bằng kafka-topics.sh --alter; (4) ở KafkaJS commit Number(offset) TRƯỚC khi chạy UPDATE PostgreSQL; ở Spring Kafka, DefaultErrorHandler tự xoá hẳn tin lỗi mà không cần DeadLetterPublishingRecoverer",
              "(1) Kafka 4.x keeps ZooKeeper optional and defaults consumers to isolation.level=read_committed; (2) Kafka EOS automatically covers PostgreSQL tables whenever Debezium is running; (3) expanding partitions never disturbs ordering because brokers re-hash old segments; (4) in KafkaJS call process.exit(0) on SIGTERM without consumer.disconnect(), and in Spring Kafka @RetryableTopic always guarantees strict partition-wide ordering without creating extra topics|||(1) Kafka 4.x giữ ZooKeeper tuỳ chọn và mặc định consumer là isolation.level=read_committed; (2) EOS của Kafka tự phủ sang bảng PostgreSQL miễn có chạy Debezium; (3) tăng partition không ảnh hưởng thứ tự vì broker tự băm lại segment cũ; (4) ở KafkaJS gọi ngay process.exit(0) khi nhận SIGTERM khỏi cần consumer.disconnect(), và ở Spring Kafka @RetryableTopic luôn bảo đảm tuyệt đối thứ tự toàn partition mà không tạo thêm topic nào"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "(1) Apache Kafka 4.0.0 (18/03/2025) completely removed ZooKeeper (KRaft-only), made KIP-848 (group.protocol=consumer) generally available with classic still the Java consumer default, and changed default linger.ms from 0 to 5 (KIP-1030), building on the Java producer defaults introduced in Kafka 3.0 of acks=all + enable.idempotence=true (note consumer default isolation.level is still read_uncommitted). (2) Kafka Transactions / EOS (transactional.id + read_committed) ONLY cover Kafka -> Kafka pipelines; external side effects like PostgreSQL writes or SMTP/HTTP email calls still need Transactional Outbox and idempotent consumers (UNIQUE constraint in the same PostgreSQL transaction). (3) Expanding partitions from 4 to 6 does NOT re-hash existing segments, remaps hash(key) % P for most keys (Java and KafkaJS 2.x default partitioners use murmur2(key) % P; Lesson 10.4 Demo 1 illustrates this with FNV-1a showing 127/200 ≈ 63.5% of keys shifting partitions), temporarily breaks per-key ordering across old vs new partitions, and CANNOT be decreased later. (4) In KafkaJS, committed offset always represents the NEXT offset to read, so manual commits MUST pass String(Number(message.offset) + 1) AFTER the transactional PG write + ON CONFLICT succeeds (committing before processing loses data on crash; committing Number(offset) re-reads the same record), and SIGTERM must call consumer.disconnect() cleanly to avoid waiting for session.timeout.ms. In Spring Kafka, DefaultErrorHandler paired with DeadLetterPublishingRecoverer performs blocking in-partition retries (preserving order during short BackOff retries) and routes exhausted/non-retryable records to <topic>-dlt by default, whereas @RetryableTopic creates a chain of non-blocking delayed retry topics + DLT (default suffix -dlt) so healthy records can overtake a failed record. Answering with the 4-step framework (analogy -> mechanism -> failure mode -> config & tradeoff) turns a 3/10 memorized reply into a 10/10 senior-grade answer.|||(1) Apache Kafka 4.0.0 (18/03/2025) đã bỏ hẳn ZooKeeper (chỉ còn KRaft), đưa KIP-848 (group.protocol=consumer) lên GA (client Java vẫn mặc định dùng classic) và đổi mặc định linger.ms từ 0 sang 5 (KIP-1030), nối tiếp mặc định của producer Java là acks=all + enable.idempotence=true từ Kafka 3.0 (lưu ý mặc định consumer vẫn là isolation.level=read_uncommitted). (2) Transaction / EOS của Kafka (transactional.id + read_committed) CHỈ phủ luồng đọc-xử lý-ghi NỘI BỘ Kafka; tác dụng phụ ra ngoài như ghi PostgreSQL hay gọi API gửi email vẫn cần Transactional Outbox và consumer idempotent (ràng buộc UNIQUE trong cùng giao dịch PostgreSQL). (3) Tăng số partition từ 4 lên 6 không băm lại dữ liệu cũ, làm đổi kết quả hash(key) % P của phần lớn khoá (client Java và KafkaJS 2.x dùng murmur2(key) % P; Demo 1 Bài 10.4 minh hoạ bằng FNV-1a cho 127/200 ≈ 63,5% key đổi partition), phá tạm thứ tự theo key giữa partition cũ/mới và KHÔNG THỂ giảm lại về sau. (4) Ở KafkaJS, offset commit trong Kafka luôn là offset KẾ TIẾP sẽ đọc, nên commit tay BẮT BUỘC truyền String(Number(message.offset) + 1) SAU khi giao dịch PG + ON CONFLICT thành công (commit trước khi xử lý sẽ mất tin khi crash; commit Number(offset) sẽ đọc lại chính tin vừa xong), và nhận SIGTERM phải gọi consumer.disconnect() tắt êm thay vì process.exit(0) làm nhóm phải chờ hết session.timeout.ms. Ở Spring Kafka, DefaultErrorHandler ghép với DeadLetterPublishingRecoverer thử lại chặn tại chỗ trong partition theo BackOff (giữ thứ tự trong các đợt thử ngắn) rồi đẩy bản ghi quá lượt/không thể thử lại sang <topic>-dlt theo mặc định, còn @RetryableTopic tự tạo chuỗi retry topic trễ không chặn + DLT (hậu tố mặc định -dlt) nên bản ghi sau có thể đi trước bản ghi lỗi. Trả lời theo khung 4 bước (liên tưởng -> cơ chế -> kịch bản hỏng -> cấu hình & đánh đổi) nâng câu trả lời từ 3/10 học thuộc lên 10/10 thực chiến."
          },
          {
            "question": "While finishing Lab 10 / Milestone 10 (03-moc-10-tich-hop-that.ts) and polishing your CV before interviews, two things happen: (1) running Milestone 10 with MUTATION=M1_REDIS_TRIM_AND_NO_DEDUP drops the verification score from 6/6 PASS to 4/6 PASS — failing Gate 1 (real Redis 8.2.2 with MAXLEN=25 silently trims 55/80 audit events) and Gate 3 (real PostgreSQL 14 without UNIQUE dedup lets 8 duplicate deliveries double-charge 1,900,000 VND instead of 1,500,000 VND), while Gate 2 (real on-disk .log/.index + SHA-256 CRC + replay) passes; (2) a friend advises writing 'operated 100,000 msg/s production Kafka cluster for 3 years' on your CV to beat HR filters. How should you handle Milestone 10 and your STAR interview story?|||Khi hoàn thành Lab 10 / Mốc dự án 10 (03-moc-10-tich-hop-that.ts) và hoàn thiện CV trước buổi phỏng vấn, hai việc xảy ra: (1) chạy Mốc 10 với đột biến MUTATION=M1_REDIS_TRIM_AND_NO_DEDUP kéo điểm kiểm định từ 6/6 ĐẠT xuống 4/6 ĐẠT — rớt đúng Cổng 1 (Redis 8.2.2 thật đặt MAXLEN=25 cắt ngầm 55/80 sự kiện audit) và Cổng 3 (PostgreSQL 14 thật bỏ UNIQUE chống trùng để 8 bản ghi trùng tính tiền hai lần lên 1.900.000 VND thay vì 1.500.000 VND), trong khi Cổng 2 (tệp đĩa thật .log/.index + SHA-256 CRC + phát lại) vẫn xanh; (2) một người bạn khuyên ghi lên CV 'vận hành cụm Kafka production 100.000 msg/s suốt 3 năm' để dễ qua vòng lọc hồ sơ. Bạn nên xử lý Mốc 10 và kể câu chuyện STAR phỏng vấn thế nào?",
            "options": [
              "Treat 4/6 PASS under M1_REDIS_TRIM_AND_NO_DEDUP as a flaky bug in the test script and delete the mutation check so CI always stays 6/6 green; and put '100,000 msg/s production Kafka' on your CV because senior interviewers rarely probe production throughput numbers in detail|||Coi 4/6 ĐẠT khi chạy M1_REDIS_TRIM_AND_NO_DEDUP là lỗi chập chờn của script kiểm định và xoá kiểm thử đột biến để CI luôn xanh 6/6; đồng thời ghi 'Kafka production 100.000 msg/s' lên CV vì người phỏng vấn ít khi hỏi xoáy chi tiết các con số thông lượng",
              "Keep Redis MAXLEN=25 for financial audit logs (just bump MAXLEN to 50) and drop PostgreSQL UNIQUE dedup because Kafka's enable.auto.commit=true already prevents double billing; in interviews say you only read Kafka docs so expectations stay comfortably low|||Giữ Redis MAXLEN=25 cho nhật ký audit tài chính (chỉ tăng lên 50) và bỏ UNIQUE chống trùng ở PostgreSQL vì enable.auto.commit=true của Kafka đã chặn tính tiền hai lần; trong phỏng vấn cứ nói chỉ đọc tài liệu Kafka cho nhẹ kỳ vọng",
              "Keep the mutation test. The drop to 4/6 shows it catches lost audit records and double charges. Tell a STAR story about a failure you reproduced, using your ADR and measured results|||Giữ phép thử đột biến. Điểm giảm còn 4/6 cho thấy test bắt được mất bản ghi kiểm toán và tính phí hai lần. Kể STAR về lỗi bạn tự tái hiện, kèm ADR và số đo của bạn",
              "Replace real PostgreSQL 14 and Redis 8.2.2 gates in Milestone 10 with mocked boolean flags so CI finishes in 100 ms; and in interviews keep saying 'our team built everything' without specifying what you personally coded, measured, or fixed during failures|||Thay các cổng chạy thật PostgreSQL 14 và Redis 8.2.2 trong Mốc 10 bằng biến boolean giả lập để CI chạy xong trong 100 ms; và khi phỏng vấn cứ nói chung chung 'nhóm em làm hết' thay vì nêu rõ bản thân bạn đã tự code, đo và sửa gì lúc xảy ra lỗi"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "(1) In mutation testing, a passing test suite that drops from 6/6 to 4/6 when you intentionally inject M1_REDIS_TRIM_AND_NO_DEDUP is a HUGE win — it proves your real Redis 8.2.2 and PostgreSQL 14 verification gates genuinely catch silent MAXLEN audit trimming (55/80 lost) and missing UNIQUE deduplication (8 double charges = 1,900,000 VND vs 1,500,000 VND). Deleting mutation checks or replacing real DB/Redis gates with mocked booleans turns CI into false-green theater, and enable.auto.commit=true NEVER prevents duplicate processing. (2) Padding a CV with '100,000 msg/s production Kafka' fails instantly under two senior follow-ups ('what was your BytesOut per broker?', 'how did you handle partition reassignment throttle?') — honesty is non-negotiable. Conversely, walking an interviewer through an honest STAR story ('I' rather than vague 'we') backed by verifiable evidence — your ADR, an incident you investigated, and your working /projects Kafka-like on-disk .log/.index + SHA-256 CRC + replay & PostgreSQL Outbox/dedup benchmarks — stands out far above generic buzzwords.|||(1) Trong kiểm thử đột biến (mutation testing), việc bộ kiểm rớt từ 6/6 xuống 4/6 khi bạn cố tình tiêm lỗi M1_REDIS_TRIM_AND_NO_DEDUP là tín hiệu RẤT TỐT — nó chứng minh hai cổng chạy thật trên Redis 8.2.2 và PostgreSQL 14 thực sự bắt sống lỗi cắt ngầm audit MAXLEN (mất 55/80) và thiếu UNIQUE chống trùng (8 lần tính tiền hai lần = 1.900.000 VND thay vì 1.500.000 VND). Xoá kiểm thử đột biến hay thay DB/Redis thật bằng biến boolean giả lập biến CI thành kịch xanh giả, còn enable.auto.commit=true không bao giờ ngăn được xử lý trùng. (2) Bịa 'vận hành Kafka production 100.000 msg/s' trên CV sẽ sụp ngay sau hai câu hỏi đào sâu của senior ('BytesOut mỗi broker lúc đó bao nhiêu?', 'anh đặt throttle reassign thế nào?') — trung thực là nguyên tắc không được vi phạm. Ngược lại, kể một câu chuyện STAR trung thực (nêu rõ 'em đã làm gì' thay vì nói chung chung 'nhóm em') kèm bằng chứng kiểm chứng được — ADR, một sự cố bạn trực tiếp xử lý và dự án /projects tự code lõi tệp .log/.index + SHA-256 CRC + replay cùng số đo PostgreSQL Outbox/chống trùng — tạo ấn tượng vượt xa mọi từ khoá rỗng."
          }
        ]
      },
    },
  ],
};
