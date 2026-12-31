/**
 * kafka — Chapter 1 — Core concepts / Chương 1 — Khái niệm cốt lõi
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kafka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-07T06:05. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 1 — Core concepts|||Chương 1 — Khái niệm cốt lõi",
  description: "Broker, topic, partition, offset — nền của mọi thứ.",
  lessons: [
    {
      title: "1.1 — Topics, partitions and offsets|||1.1 — Topic, partition và offset",
      slug: "kafka-1-1-topic-partition",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc nhật ký chỉ ghi thêm của Kafka, vì sao thứ tự chỉ tồn tại trong một partition, trục offset và consumer lag qua ba mô phỏng Node.js chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · Core concepts</span>
<h2>A topic is the ledger name, a partition is the book you split for parallelism, and an offset is a line number that never goes back</h2>
<p class="lead">Every concept you will meet in the rest of this course — replication, producer keys, consumer groups, lag alerts, and exactly-once processing — sits on top of three primitives: <strong>topic</strong>, <strong>partition</strong>, and <strong>offset</strong>. By the end of this lesson, you will know why Kafka refuses to guarantee global order across a whole topic, how offsets track multiple independent reader groups without deleting data, and you will run three pure Node.js simulations that let you watch order break and lag freeze with your own eyes.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 — Stream: the log that remembers</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3 — Queues, logs, and pub/sub</a>: you already know what an append-only log is, why reading does not delete records, and how a log differs from a work queue at the design level. We will not repeat those foundations here — instead, this lesson goes straight inside Apache Kafka's own data model: splitting a topic into partitions for parallelism and ordering, per-partition offsets, and building a mini-log in Node.js to verify every rule.</p></div>

<h3>1. Append-only log and the Topic → Partition hierarchy</h3>
<p>In Section 0 (<a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Lesson 0.1</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>), you saw Kafka as a distributed event log and stood up a single-node KRaft container. Now let us open the box and inspect how data is actually organized inside.</p>
<p>Think of a hospital or factory shift handover logbook. Staff can only <strong>append</strong> a new line at the bottom of the page; nobody erases or edits line 14 from yesterday. In Kafka, a <strong>topic</strong> is the name of one category of logbook — for example, <code>labflow.bookings</code> for room reservations in the LabFlow course project, or <code>labflow.iot.telemetry</code> for lab sensor readings.</p>
<p>If a busy system writes thousands of events per second into one single physical book, only one person can write to the bottom page at a time, and one machine's disk and network card eventually become a bottleneck. Kafka solves this by splitting a topic into one or more <strong>partitions</strong> — think of splitting the booking ledger into three separate numbered notebooks: <code>P0</code>, <code>P1</code>, and <code>P2</code>. Crucially, a single partition is never split across machines — the entire partition lives on one broker (and each replica copy also lives in full on another broker), so one partition's storage and throughput are bounded by a single machine. Different brokers can host different partitions, and different workers in the same team can read different partitions in parallel. (How brokers host partitions and elect leaders is covered in <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a>, whole-partition replication in <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>, and physical segment and index files on disk in <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>.)</p>
<p>Each line appended to a partition is called a <strong>record</strong> (often loosely called a message or event). A Kafka record carries four main pieces of data plus the offset assigned by the partition leader:</p>
<ul>
  <li><strong>Key</strong> (optional bytes): used by the producer to decide which partition receives the record — records with the same key go to the same partition as long as the partition count stays unchanged.</li>
  <li><strong>Value</strong> (bytes): the event payload itself (JSON, Avro, Protobuf — Kafka brokers treat both key and value as opaque byte arrays).</li>
  <li><strong>Timestamp</strong> (added in Kafka 0.10): creation time or log-append time in milliseconds.</li>
  <li><strong>Headers</strong> (optional key–value metadata): useful for tracing IDs, schema hints, or routing tags without deserializing the payload.</li>
  <li><strong>Offset</strong> (64-bit integer assigned strictly by the partition leader): the immutable, monotonically increasing sequence number of that record <em>inside its specific partition</em>, starting at <code>0</code>. Neither producers nor consumers can choose or assign record offsets — consumers only store which offset they will read next (how a leader assigns and replicates offsets to followers is covered in <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>).</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Kafka Cluster</span><span class="lz-v">One or more brokers holding many topics (detailed in Lesson 1.2).</span></div>
  <div class="lz-layer"><span class="lz-k">Topic: labflow.bookings</span><span class="lz-v">Logical event category — like a named ledger shared by producers and consumer groups.</span></div>
  <div class="lz-layer"><span class="lz-k">Partitions: P0, P1, P2</span><span class="lz-v">Independent, ordered append-only logs. Each partition is the unit of parallelism and ordering.</span></div>
  <div class="lz-layer"><span class="lz-k">Records + Offsets</span><span class="lz-v">Immutable lines numbered 0, 1, 2, … inside each partition. P0 offset 0 and P1 offset 0 are completely different records.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Property</th>
      <th>Topic with 1 partition (broker default <code>num.partitions=1</code>)</th>
      <th>Topic with 3 partitions (<code>P0</code>, <code>P1</code>, <code>P2</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Write &amp; read parallelism</td>
      <td>Single log on one leader broker — one active consumer per group.</td>
      <td>Up to 3 brokers can lead writes; up to 3 consumers per group can read in parallel.</td>
    </tr>
    <tr>
      <td>Ordering guarantee</td>
      <td>Strict FIFO across the entire topic.</td>
      <td>Strict FIFO <em>within each partition only</em> — no order guaranteed across P0, P1, P2.</td>
    </tr>
    <tr>
      <td>Offset numbering</td>
      <td>One sequence: <code>0, 1, 2, …</code></td>
      <td>Three independent sequences: P0 has <code>0, 1, …</code>; P1 has <code>0, 1, …</code>; P2 has <code>0, 1, …</code></td>
    </tr>
  </tbody>
</table>

<h3>2. Demo 1 — Build a mini append-only log with partitions, offsets, and retention in Node.js</h3>
<p>Abstract boxes on slides disappear from memory by tomorrow. Let us run a pure Node.js simulation (<code>chay/kafka-1-1-topic-partition/01-mo-phong-mini-log.mjs</code>) that writes real append-only files into a temporary directory and cleans them up afterward. This is a <strong>simulation</strong> of Kafka's model, not a real broker, so you can see four truths at once: records stay on disk after one group reads them, two groups maintain independent cursors, rewinding an offset replays history, and truncating old records (retention) advances <code>logStartOffset</code> without ever resetting offsets back to zero.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-1-1-topic-partition/01-mo-phong-mini-log.mjs</span>
<span class="tok-comment">// Illustrative hash only — real Java/KafkaJS clients use murmur2</span>
function demoHashPartition(key, numPartitions) {
  let h = 0;
  for (let i = 0; i &lt; key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) &gt;&gt;&gt; 0;
  }
  return h % numPartitions;
}

class MiniPartitionLog {
  append(key, value) {
    const record = { offset: this.logEndOffset, timestamp: Date.now(), key, value };
    fs.appendFileSync(this.filePath, JSON.stringify(record) + '&#92;n');
    this.logEndOffset += 1;
    return record;
  }
  truncateOldest(dropCount) {
    <span class="tok-comment">// Demo trims individual records for brevity; real Kafka deletes only whole closed segments (never the active segment).</span>
    <span class="tok-comment">// logStartOffset moves forward, existing offsets stay unchanged, and future offsets keep incrementing.</span>
    this.logStartOffset += actualDrop;
  }
}</code></pre>
<p>Run it from the workspace root (Node 22+, no external packages required):</p>
<pre><code class="language-bash">node chay/kafka-1-1-topic-partition/01-mo-phong-mini-log.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Mini-Log Topic -&gt; Partition -&gt; Offset + Retention ===

1) Ghi 9 sự kiện LabFlow vào topic "labflow.bookings" (num.partitions=3):
   produce key=BK-101 -&gt; partition=2, offset=0 | BOOKING_CREATED room=A301
   produce key=BK-102 -&gt; partition=0, offset=0 | BOOKING_CREATED room=B204
   produce key=BK-103 -&gt; partition=1, offset=0 | BOOKING_CREATED room=C105
   produce key=BK-101 -&gt; partition=2, offset=1 | BOOKING_APPROVED room=A301
   produce key=BK-104 -&gt; partition=2, offset=2 | BOOKING_CREATED room=A301
   produce key=BK-102 -&gt; partition=0, offset=1 | BOOKING_CHECKED_IN room=B204
   produce key=BK-101 -&gt; partition=2, offset=3 | BOOKING_CHECKED_IN room=A301
   produce key=BK-103 -&gt; partition=1, offset=1 | BOOKING_CANCELLED room=C105
   produce key=BK-104 -&gt; partition=2, offset=4 | BOOKING_APPROVED room=A301

2) Trạng thái log trên từng partition (đọc từ tệp thật trong tmp/):
   P0: logStartOffset=0, logEndOffset=2, count=2
      [offset=0] key=BK-102 value="BOOKING_CREATED room=B204"
      [offset=1] key=BK-102 value="BOOKING_CHECKED_IN room=B204"
   P1: logStartOffset=0, logEndOffset=2, count=2
      [offset=0] key=BK-103 value="BOOKING_CREATED room=C105"
      [offset=1] key=BK-103 value="BOOKING_CANCELLED room=C105"
   P2: logStartOffset=0, logEndOffset=5, count=5
      [offset=0] key=BK-101 value="BOOKING_CREATED room=A301"
      [offset=1] key=BK-101 value="BOOKING_APPROVED room=A301"
      [offset=2] key=BK-104 value="BOOKING_CREATED room=A301"
      [offset=3] key=BK-101 value="BOOKING_CHECKED_IN room=A301"
      [offset=4] key=BK-104 value="BOOKING_APPROVED room=A301"

3) Hai consumer group đọc độc lập (đọc KHÔNG xoá bản ghi):
   email-service đã đọc hết: 9 bản ghi
   committedOffsets(email-service): P0=2, P1=2, P2=5
   analytics-service đọc 1 bản ghi ở P2: offset=0 (committed mới=1)
   analytics-service tua ngược P2 về offset=0 -&gt; đọc lại được 5 bản ghi (offsets: 0, 1, 2, 3, 4)

4) Mô phỏng retention xoá 2 bản ghi cũ nhất ở P2:
   Đã cắt 2 bản ghi cũ ở P2. logStartOffset mới=2
   Ghi thêm 1 bản ghi mới cùng key -&gt; partition=2, offset=5 (KHÔNG reset về 0)
   Các offset còn lại trên đĩa ở P2: [2, 3, 4, 5], logEndOffset=6</div>
<p>Look closely at four details in that output (run on the authoring machine: macOS arm64, Node v26.8.1 — your machine produces the exact same deterministic offsets because the keys and hash function are fixed):</p>
<ol>
  <li><strong>Separate offset counters per partition:</strong> <code>BK-101</code>, <code>BK-102</code>, and <code>BK-103</code> all got <code>offset=0</code> because each landed on a different partition (<code>P2</code>, <code>P0</code>, <code>P1</code>). Notice also that on real Kafka, the Java client uses <code>murmur2</code> hashing, so do not assume <code>BK-101</code> maps to partition 2 on a real broker — the rule to remember is the <em>property</em>: same key, same partition while partition count stays fixed.</li>
  <li><strong>One partition can hold multiple keys:</strong> <code>P2</code> holds both <code>BK-101</code> and <code>BK-104</code> interleaved, yet every event of <code>BK-101</code> (offsets 0, 1, 3) stays strictly in order, and every event of <code>BK-104</code> (offsets 2, 4) stays strictly in order.</li>
  <li><strong>Reading never deletes records:</strong> After <code>email-service</code> read all 9 records and committed <code>P0=2, P1=2, P2=5</code>, <code>analytics-service</code> could still read from offset 0 and even rewind back to offset 0 to replay all 5 records of <code>P2</code>.</li>
  <li><strong>Retention never resets offsets:</strong> After deleting the 2 oldest records from <code>P2</code>, <code>logStartOffset</code> became <code>2</code>, and the next appended record received <code>offset=5</code> — never <code>0</code>. Note that this demo trims individual records for simplicity; real Kafka deletes only whole closed <strong>segment</strong> files (never the active segment), so <code>logStartOffset</code> jumps along segment boundaries (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>).</li>
</ol>
<p>On a real Apache Kafka 4.4.0 broker running in Docker Compose (set up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>), you create and inspect the exact same 3-partition topic using the bundled CLI tools (this snippet is not executed here — it requires a local Kafka broker from Lesson 0.2; the equivalent behavior ran in Demo 1 above):</p>
<pre><code class="language-bash"><span class="tok-comment"># Create topic labflow.bookings with 3 partitions on a local single-node KRaft broker</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic labflow.bookings --partitions 3 --replication-factor 1

<span class="tok-comment"># Inspect partition layout</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic labflow.bookings</code></pre>
<p>Run this on your own machine to see the output table: the header line shows <code>Topic</code>, <code>TopicId</code>, <code>PartitionCount: 3</code>, <code>ReplicationFactor: 1</code>, and each following line lists one partition (<code>Partition: 0</code>, <code>1</code>, <code>2</code>) along with its <code>Leader</code>, <code>Replicas</code>, and <code>Isr</code> broker IDs.</p>

<h3>3. Ordering exists only INSIDE one partition — and how it breaks</h3>
<p>Newcomers often assume: "Kafka is a log, so every consumer receives events in the exact timestamp order they were produced." That is only true if the topic has <strong>1 partition</strong> — which limits your group to 1 consumer. Once a topic has 3 or 12 partitions, each partition is read independently by different consumers running at slightly different speeds (garbage collection pauses, slower DB queries, network jitter). Therefore, <strong>Kafka guarantees strict FIFO order strictly inside a single partition, never across partitions.</strong></p>
<p>How do you keep order for one entity — such as a LabFlow booking going <code>CREATED → APPROVED → CHECKED_IN → COMPLETED</code> — while still scaling across partitions? Attach the entity's ID as the record <strong>key</strong> (<code>key = bookingId</code>). On real Kafka Java clients, keyed records are routed with <code>murmur2(key) % numPartitions</code> (positive modulo), and KafkaJS 2.x uses a murmur2-compatible default partitioner. Unkeyed records in modern Java clients use a sticky partitioner (batching into one partition before switching, KIP-480 / KIP-794). We dive deep into partitioners and hot partitions in <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>; here, focus on the structural rule:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Producer sets key</span><span class="lz-d">Every lifecycle event for booking <code>BK-001</code> carries <code>key = "BK-001"</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Deterministic route</span><span class="lz-d"><code>hash(key) % N</code> maps <code>BK-001</code> to the exact same partition every time (while <code>N</code> is constant).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Append &amp; number</span><span class="lz-d">The partition leader appends the record to the tail and assigns the next offset.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Single-reader order</span><span class="lz-d">Inside one consumer group, at most one consumer reads that partition, so <code>BK-001</code> is processed strictly in order.</span></div>
</div>

<p><strong>What breaks when configured wrong?</strong> Let us test three scenarios in Demo 2 (<code>chay/kafka-1-1-topic-partition/02-mo-phong-vo-thu-tu.mjs</code>) with 20 LabFlow bookings × 4 lifecycle steps = 80 events, where partitions consume at slightly uneven speeds (simulating real production load):</p>
<ul>
  <li><strong>Scenario A (Wrong — no key):</strong> events spread round-robin across 3 partitions (the demo uses per-record round-robin so the ordering failure is easy to see; real Java clients use a sticky partitioner for unkeyed records, which still does not preserve order across partitions once batches switch, so the conclusion does not change).</li>
  <li><strong>Scenario B (Right — <code>key = bookingId</code>, fixed 3 partitions):</strong> all 4 steps of each booking land in the same partition.</li>
  <li><strong>Scenario C (Trap — increasing partitions from 3 to 5 mid-flight):</strong> the first two steps go to <code>hash(key) % 3</code>, and the last two steps go to <code>hash(key) % 5</code>.</li>
</ul>
<pre><code class="language-bash">node chay/kafka-1-1-topic-partition/02-mo-phong-vo-thu-tu.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Thứ tự trong 1 partition vs mất key vs tăng số partition ===

Kịch bản A — KHÔNG truyền key (chia vòng tròn 3 partition):
  Phân bố: P0=27, P1=27, P2=26
  Sự kiện sai thứ tự: 34/80
  Số đơn bị vỡ trạng thái: 17/20
  Ví dụ lỗi: BK-011: nhận APPROVED (P0) khi đang chờ CREATED
  Ví dụ lỗi: BK-014: nhận APPROVED (P0) khi đang chờ CREATED
  Ví dụ lỗi: BK-011: nhận CREATED (P1) khi đang chờ CHECKED_IN

Kịch bản B — Dùng key=bookingId, giữ nguyên 3 partition:
  Phân bố: P0=24, P1=28, P2=28
  Sự kiện sai thứ tự: 0/80
  Số đơn bị vỡ trạng thái: 0/20

Kịch bản C — Dùng key=bookingId nhưng TĂNG từ 3 -&gt; 5 partition giữa chừng:
  Phân bố: P0=18, P1=22, P2=24, P3=8, P4=8
  Số đơn bị nhảy sang partition khác: 15/20
  Sự kiện sai thứ tự: 30/80
  Số đơn bị vỡ trạng thái: 12/20
  Ví dụ lỗi: BK-003: nhận CHECKED_IN (P3) khi đang chờ APPROVED
  Ví dụ lỗi: BK-008: nhận CHECKED_IN (P3) khi đang chờ CREATED
  Ví dụ lỗi: BK-012: nhận CHECKED_IN (P3) khi đang chờ CREATED</div>
<p>The numbers leave no ambiguity (measured on macOS arm64, Node v26.8.1): omitting the key broke state transitions for <strong>17 out of 20 bookings</strong> (34/80 out-of-order events). Adding <code>key = bookingId</code> dropped ordering errors to <strong>0/80</strong> while keeping work distributed across all three partitions (<code>P0=24, P1=28, P2=28</code>). Then increasing the partition count from 3 to 5 mid-stream caused <strong>15 out of 20 bookings</strong> to jump to a different partition, immediately breaking <strong>12 out of 20 bookings</strong>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I will start with 1 partition and add more later when traffic grows."</strong> Two hard rules in Kafka punish that shortcut: (1) you can <em>never</em> decrease the partition count of an existing topic, and (2) increasing partitions does <em>not</em> reshuffle old records — it only changes <code>hash(key) % N</code> for new records. For any keyed topic where order or stateful aggregation matters, new events for an active entity land on a different partition than its earlier events still sitting in the old partition, breaking order during the transition window. Plan partition counts upfront (see <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>).</p></div>

<p>Here is how you pass <code>key = bookingId</code> on real Kafka clients in both Node.js (KafkaJS) and Java (<code>kafka-clients</code>) (not executed here — requires a running broker and client library; equivalent ordering behavior ran in Demo 2 above):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Node.js (KafkaJS) — attach bookingId as key so all steps hit the same partition</span>
await producer.send({
  topic: 'labflow.bookings',
  messages: [
    {
      key: 'BK-001',
      value: JSON.stringify({ event: 'BOOKING_CREATED', roomId: 'A301' }),
      headers: { source: 'booking-api' },
    },
  ],
});</code></pre>
<pre><code class="language-java"><span class="tok-comment">// Java (org.apache.kafka.clients.producer.KafkaProducer)</span>
ProducerRecord&lt;String, String&gt; record = new ProducerRecord&lt;&gt;(
    "labflow.bookings",
    "BK-001",                                                <span class="tok-comment">// key -&gt; determines partition</span>
    "{&#92;"event&#92;":&#92;"BOOKING_CREATED&#92;",&#92;"roomId&#92;":&#92;"A301&#92;"}"    <span class="tok-comment">// value</span>
);
producer.send(record);</code></pre>

<h3>4. Offset is the read position — the offset axis and consumer lag</h3>
<p>Unlike a traditional queue where the broker deletes a message once a worker acknowledges it, Kafka stores every record until retention expires (broker default <code>log.retention.hours=168</code>, i.e., 7 days; topic-level <code>retention.ms=604800000</code>). That design means the broker does <em>not</em> track "whether a message is done" on the record itself. Instead, each <strong>consumer group</strong> tracks one integer per partition — its <strong>committed offset</strong> — stored inside Kafka's internal topic <code>__consumer_offsets</code> (introduced in Kafka 0.9).</p>
<p>To read production dashboards and debug stuck consumers, memorize the four landmarks on a single partition's offset axis (and remember: an offset number is meaningless without its <code>(topic, partition)</code> pair!):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Log-Start-Offset (earliest available offset)</div><div class="lz-nsub">The lowest offset still present on disk. Starts at <code>0</code> and moves right whenever retention deletes old segments.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Committed Offset (next offset to read)</div><div class="lz-nsub">Saved per consumer group per partition in <code>__consumer_offsets</code>. If a group finished processing offsets <code>0..4</code>, its committed offset is <code>5</code> — the <strong>next</strong> record it will fetch on restart.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">High Watermark (HW — safe-to-read boundary)</div><div class="lz-nsub">The first offset that has <em>not yet</em> been replicated to all in-sync replicas (ISR) — following the exact same "next offset" convention as Committed Offset and LEO. Consumers (under default <code>read_uncommitted</code>) can only read records with <code>offset &lt; HW</code> (i.e., up to <code>HW − 1</code>) so they never see data that could vanish on leader failure (details in <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Log-End-Offset (LEO — next offset to write)</div><div class="lz-nsub">The offset that will be assigned to the very next record appended to the partition leader. <strong>Consumer Lag = Log-End-Offset − Committed Offset</strong>.</div></div></div>
</div>

<p>To see all four landmarks on one concrete axis (offsets <code>0</code> through <code>LEO = 15</code>), picture a single partition where retention deleted <code>0..2</code>, a group finished <code>3..9</code>, followers have replicated through <code>12</code>, and the leader has accepted <code>13..14</code>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Offsets 0..2</span><span class="lz-t">Deleted by retention</span><span class="lz-d">Below <code>Log-Start-Offset = 3</code>; these old segments are gone from disk.</span></div>
  <div class="lz-step"><span class="lz-k">Offsets 3..9</span><span class="lz-t">Already processed</span><span class="lz-d"><code>Committed Offset = 10</code> means <code>3..9</code> are done and <strong>10 is the next record to read</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Offsets 10..12</span><span class="lz-t">Readable now (&lt; HW)</span><span class="lz-d"><code>HW = 13</code> is the first un-replicated offset, so the consumer can fetch <code>10, 11, 12</code> (up to <code>HW − 1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Offsets 13..14</span><span class="lz-t">Replicating (&lt; LEO)</span><span class="lz-d">On the leader only while followers catch up. Next appended record receives <code>LEO = 15</code>.</span></div>
</div>
<p><strong>Two common beginner questions answered by that axis:</strong> (1) <em>Consumers only read below <code>HW</code>, so which "end" does Lag use?</em> By definition, Lag is measured to the end of the log: <code>15 − 10 = 5</code> above. But the number that tools print is measured to <code>HW</code>: when a client (including <code>kafka-consumer-groups.sh</code>) asks for the latest offset, the broker answers with the high watermark, so its <code>LOG-END-OFFSET</code> column would show <code>13</code> here and <code>LAG</code> would show <code>3</code>. Under healthy replication followers trail by milliseconds, <code>HW == LEO</code>, and the two numbers are the same. The practical consequence: consumer lag does <em>not</em> reveal a replication stall — watch the under-replicated partition metrics for that (<a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>). (2) <em>Why is there no off-by-one when subtracting?</em> Because <code>Committed</code>, <code>HW</code>, and <code>LEO</code> all mark the <em>next</em> offset: if a fresh partition holds 12 records (<code>0..11</code>), then <code>LEO = 12</code>; once the group finishes <code>0..11</code>, it commits <code>12</code>, so <code>Lag = 12 − 12 = 0</code>. On the <code>0..15</code> axis above, <code>Committed = 10</code> leaves exactly 5 uncommitted records (<code>10, 11, 12, 13, 14</code>) = <code>15 − 10</code>.</p>

<p>Let us run Demo 3 (<code>chay/kafka-1-1-topic-partition/03-mo-phong-truc-offset-lag.mjs</code>) on a simulated 3-partition topic <code>labflow.iot.telemetry</code> with two consumer groups: <code>realtime-alert</code> (healthy) and <code>warehouse-sync</code> (healthy on P0 and P1, but silently stuck on P2 while its TCP connection stays alive):</p>
<pre><code class="language-bash">node chay/kafka-1-1-topic-partition/03-mo-phong-truc-offset-lag.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: Trục offset, Consumer Lag và phát hiện partition bị kẹt ===

[Thời điểm T1] — GROUP: realtime-alert (TOPIC: labflow.iot.telemetry)
PARTITION | LOG-START | CURRENT-OFFSET | LOG-END-OFFSET | LAG
----------+-----------+----------------+----------------+----
    P0    |     10    |         49     |         50     |   1
    P1    |      0    |         40     |         40     |   0
    P2    |      0    |         39     |         40     |   1
=&gt; Tổng lag nhóm "realtime-alert": 2

[Thời điểm T1] — GROUP: warehouse-sync (TOPIC: labflow.iot.telemetry)
PARTITION | LOG-START | CURRENT-OFFSET | LOG-END-OFFSET | LAG
----------+-----------+----------------+----------------+----
    P0    |     10    |         48     |         50     |   2
    P1    |      0    |         39     |         40     |   1
    P2    |      0    |         12     |         40     |  28
=&gt; Tổng lag nhóm "warehouse-sync": 31

[Thời điểm T2 (+10s)] — GROUP: realtime-alert (TOPIC: labflow.iot.telemetry)
PARTITION | LOG-START | CURRENT-OFFSET | LOG-END-OFFSET | LAG
----------+-----------+----------------+----------------+----
    P0    |     10    |         64     |         65     |   1
    P1    |      0    |         55     |         55     |   0
    P2    |      0    |         54     |         55     |   1
=&gt; Tổng lag nhóm "realtime-alert": 2

[Thời điểm T2 (+10s)] — GROUP: warehouse-sync (TOPIC: labflow.iot.telemetry)
PARTITION | LOG-START | CURRENT-OFFSET | LOG-END-OFFSET | LAG
----------+-----------+----------------+----------------+----
    P0    |     10    |         63     |         65     |   2
    P1    |      0    |         54     |         55     |   1
    P2    |      0    |         12     |         55     |  43
=&gt; Tổng lag nhóm "warehouse-sync": 46

Kiểm tra sức khoẻ theo tiến triển offset (kiểu Cloudflare 2023):
  group=realtime-alert P0: committed 49 -&gt; 64, lag= 1 | trạng thái: BÌNH THƯỜNG
  group=realtime-alert P1: committed 40 -&gt; 55, lag= 0 | trạng thái: BÌNH THƯỜNG
  group=realtime-alert P2: committed 39 -&gt; 54, lag= 1 | trạng thái: BÌNH THƯỜNG
  group=warehouse-sync P0: committed 48 -&gt; 63, lag= 2 | trạng thái: BÌNH THƯỜNG
  group=warehouse-sync P1: committed 39 -&gt; 54, lag= 1 | trạng thái: BÌNH THƯỜNG
  group=warehouse-sync P2: committed 12 -&gt; 12, lag=43 | trạng thái: KẸT (cần cảnh báo/khởi động lại)</div>
<p>First notice two details in that output table: <code>P0</code> shows <code>LOG-START = 10</code> because retention already deleted its first 10 records (offsets <code>0..9</code>), and the <code>CURRENT-OFFSET</code> column is the consumer group's <strong>committed offset</strong> (matching Kafka's CLI column name). Now see why per-partition visibility matters: <code>warehouse-sync</code> looks alive on <code>P0</code> (48 → 63) and <code>P1</code> (39 → 54), yet <code>P2</code> never moved past offset <code>12</code> while <code>LOG-END-OFFSET</code> grew from 40 to 55, pushing P2's lag from 28 to 43. On a real Kafka broker, you inspect these exact columns with <code>kafka-consumer-groups.sh</code> (not executed here — requires a local broker from Lesson 0.2):</p>
<pre><code class="language-bash"><span class="tok-comment"># Inspect committed offset, log-end-offset, and lag for a consumer group</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group warehouse-sync</code></pre>
<p>When you run that command on your machine, Kafka prints a table with columns <code>GROUP</code>, <code>TOPIC</code>, <code>PARTITION</code>, <code>CURRENT-OFFSET</code>, <code>LOG-END-OFFSET</code>, <code>LAG</code>, <code>CONSUMER-ID</code>, <code>HOST</code>, and <code>CLIENT-ID</code>. (How consumer groups assign partitions and commit offsets automatically vs manually is taught in <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a>.)</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — off-by-one offset confusion and silent auto-created 1-partition topics.</strong> Two classic bugs hit beginners on week one: (1) assuming <code>CURRENT-OFFSET = 12</code> means "record 12 is already done" — in Kafka it means "records up to 11 are done; <strong>12 is the next record to read</strong>", so when <code>CURRENT-OFFSET == LOG-END-OFFSET</code>, lag is <code>0</code>; and (2) leaving broker default <code>auto.create.topics.enable=true</code> and <code>num.partitions=1</code> enabled. One typo in your Node or Spring code (<code>labflow.booking</code> instead of <code>labflow.bookings</code>) silently creates a brand-new 1-partition topic and swallows your events with zero errors while your real consumer sees nothing.</p></div>

<h3>5. Real-world evidence, "what if" scenarios, and the attacker's angle</h3>
<p><strong>Real production experience (with official sources):</strong></p>
<ul>
  <li><strong>Cloudflare (24/01/2023 — <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>):</strong> Cloudflare ran Kafka consumers on Kubernetes where traditional liveness probes only checked whether the client still had an active broker connection, so a stuck consumer still reported "healthy". Cloudflare switched their health check to monitor offset/lag progress — specifically whether <strong>committed offsets actually move forward</strong> — so Kubernetes automatically restarts stuck consumers (the exact check simulated in Demo 3 above).</li>
  <li><strong>Cloudflare (19/07/2022 — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>):</strong> Running Kafka in production since 2014 across 14 separate clusters (~330 nodes in multiple data centers) and processing over one trillion inter-service messages in eight years, Cloudflare enforced a strict rule on its Messagebus cluster: <strong>one Protobuf message type per topic</strong>. <em>In this lesson's assessment:</em> adopting that habit also keeps partition key choice, schema evolution, and topic ownership clean instead of turning one topic into an unmaintainable grab bag.</li>
</ul>

<div class="note-ct"><p><strong>Comparative real incident from cuongthai.com (unrelated to Kafka — CI/CD):</strong> On <strong>03/07/2026</strong> and <strong>06/07/2026</strong>, two automatic deploy pipelines triggered on push to <code>main</code> raced each other — leaving the database schema behind the new backend image (500 errors) and killing the backend container with <code>Exited (137)</code> plus orphan containers. Similarly, on <strong>19–20/08/2026</strong>, overlapping desktop app release sessions bumped the version 11 times in 4.5 hours and built one release twice. This was a CI/CD incident, not Kafka, yet it illustrates the exact same ordering principle from Section 3: whenever multiple state-changing steps for the <em>same entity</em> run concurrently without being serialized onto a single lane/key, they race and corrupt final state. (See also concurrency ordering in <a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">Queues &amp; Background Jobs 3.4</a>.)</p></div>

<p><strong>What if…?</strong></p>
<ul>
  <li><strong>What if a topic has 3 partitions, and you start 5 consumers in the same consumer group?</strong> Two consumers sit completely idle with zero partitions assigned. A partition can belong to at most one consumer per group (see <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>).</li>
  <li><strong>What if a consumer group stays completely offline for 10 days while topic retention is the default 7 days (<code>log.retention.hours=168</code>)?</strong> Two separate retention timers can trigger <code>auto.offset.reset</code>: (1) <strong>data retention</strong> deletes closed segments older than 7 days, pushing <code>logStartOffset</code> past the group's <code>committedOffset</code> so the old offset no longer exists on disk; and (2) <strong>offset retention</strong> expires an empty group's committed offset itself after <code>offsets.retention.minutes=10080</code> (7 days by default), so even if topic data were kept longer, Kafka forgets where the inactive group stopped. Either way, when the consumer wakes up, Kafka falls back to <code>auto.offset.reset</code> (default <code>latest</code>, or <code>earliest</code> if configured — details in <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Lesson 3.1</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>), and any expired data segments are permanently gone from Kafka.</li>
  <li><strong>What if you partition by <code>userId</code>, and one bot or admin account generates far more events than everyone else?</strong> All of that account's events land on one single partition (a <em>hot partition</em>), so that partition's lag spikes while the other partitions remain nearly idle (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>).</li>
</ul>

<p><strong>The attacker's angle — how misconfigured topics and keys get abused:</strong></p>
<ul>
  <li><strong>Hot-partition denial of service:</strong> If an API accepts a client-supplied routing key directly or fails to rate-limit one noisy tenant/account before producing to Kafka, an attacker can flood a single key and saturate one partition. Every other legitimate user unlucky enough to hash to that same partition suffers high latency and lag. <em>Defense:</em> never trust raw client input as a partition key; enforce per-tenant rate limits at the API gateway before producing, and alert on <strong>per-partition lag</strong> rather than topic-wide averages.</li>
  <li><strong>Topic sprawl / resource exhaustion:</strong> If an application dynamically builds topic names from untrusted input (such as a tenant slug from an HTTP header) while <code>auto.create.topics.enable=true</code>, an attacker can force the cluster to create thousands of empty topics and partitions, exhausting open file descriptors and controller metadata memory. <em>Defense:</em> set <code>auto.create.topics.enable=false</code> in staging and production, restrict topic names to an explicit allowlist, and lock down topic creation with Kafka ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</li>
</ul>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Disable auto-creation and manage topics as code:</strong> Production clusters set <code>auto.create.topics.enable=false</code>. Teams declare topics (name, partition count, <code>retention.ms</code>, replication factor, owner team) in Terraform or GitOps repositories with pull-request review — nobody clicks "Create Topic" in a web UI on production.</li>
  <li><strong>Enforce domain naming conventions and clear ownership:</strong> Topics follow a predictable convention like <code>&lt;domain&gt;.&lt;entity&gt;.&lt;stream&gt;</code> (for example <code>labflow.bookings.events</code>), and every topic has a documented owning team and event contract so downstream consumers know what keys and schemas to rely on.</li>
  <li><strong>Plan partitions carefully and migrate via a new topic when keys matter:</strong> Because partitions cannot shrink and expanding them remaps keys, teams size partitions with headroom upfront. When an ordered keyed topic truly outgrows its partition count, teams often stand up a new versioned topic (e.g., <code>labflow.bookings.v2</code>) and drain the old one cleanly rather than mutating partitions live.</li>
  <li><strong>Monitor lag per partition and test with &gt; 1 partition in CI:</strong> Dashboards track <code>(group, topic, partition)</code> lag and offset progress (see <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>). Integration tests using Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) create topics with at least 3 partitions — testing against a 1-partition topic hides missing-key ordering bugs until production.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "What is the relationship between a topic, a partition, and an offset? Why not just use one single log per topic?"</strong><br>
  <em>Model answer:</em> A topic is a logical category of events split into one or more ordered, append-only partitions; each record in a partition gets a monotonically increasing offset starting from 0. Splitting into partitions lets Kafka spread storage and throughput across multiple brokers and lets a consumer group read in parallel.<br>
  <em>Follow-up "why":</em> "Can two records in the same topic both have offset 0?" — Yes, if they are in different partitions (e.g., P0 offset 0 and P1 offset 0); offsets are only unique per <code>(topic, partition)</code>.<br>
  <em>Common mistake:</em> Saying "a topic is a queue where messages disappear after being consumed" — in Kafka, records remain until retention deletes them.</li>

  <li><strong>Fresher / 1 year — "Does Kafka guarantee global message ordering in a topic? How do you preserve order per order/booking without losing parallelism?"</strong><br>
  <em>Model answer:</em> No, Kafka only guarantees strict FIFO order <em>within a single partition</em>. To preserve order per booking while scaling horizontally, attach <code>bookingId</code> as the record key so all events for that booking hash to the same partition, while different bookings spread across partitions.<br>
  <em>Follow-up "why":</em> "What happens to ordering if you later increase that topic from 3 to 6 partitions?" — <code>hash(key) % N</code> changes for most keys, so new events for an active booking can jump to a different partition while earlier events are still being processed on the old partition.<br>
  <em>Common mistake:</em> Answering "just sort by timestamp in the consumer" — clocks differ across producers and waiting for late events breaks streaming latency unless you explicitly window them.</li>

  <li><strong>1–2 years — "If <code>CURRENT-OFFSET</code> is 50 and <code>LOG-END-OFFSET</code> is 50, how many messages are left to read? And if retention deletes old records, do offsets reset to 0?"</strong><br>
  <em>Model answer:</em> Zero messages are left (<code>lag = 50 - 50 = 0</code>), because committed offset stores the <em>next</em> offset to read (records 0..49 are already processed). When retention deletes old segments, <code>logStartOffset</code> increases, existing offsets never change, and new records keep counting up — offsets never reset to 0.<br>
  <em>Follow-up "why":</em> "What happens if a consumer group was offline longer than retention and tries to resume?" — Either its saved offset is now below <code>logStartOffset</code> (data expired) or an empty group's committed offset itself was purged after <code>offsets.retention.minutes=10080</code> (7 days); in both cases Kafka applies <code>auto.offset.reset</code> (default <code>latest</code>, or <code>earliest</code>), and deleted segments cannot be recovered from Kafka.<br>
  <em>Common mistake:</em> Confusing committed offset with "last processed offset" (off by one) or thinking Kafka compacts/renumbers offsets from 0 after deletion.</li>

  <li><strong>3+ years / Senior — "Your 6-partition consumer group has rising total lag, yet Kubernetes liveness probes say every pod is healthy. How do you diagnose this?"</strong><br>
  <em>Model answer:</em> First, inspect lag <em>per partition</em> (not just the group sum) via <code>kafka-consumer-groups.sh --describe</code> or Prometheus metrics to see whether all 6 partitions are slow or just 1 partition is stuck (hot key, poison pill, or deadlocked worker). Compare committed offsets across two timestamps: a live TCP connection to the broker does not prove records are advancing.<br>
  <em>Follow-up "why":</em> "How would you make health checks catch this automatically?" — Follow the pattern Cloudflare published in 2023: base liveness on whether committed offsets actually progress when lag &gt; 0 so Kubernetes automatically restarts stuck consumers.<br>
  <em>Common mistake:</em> Immediately scaling up pods beyond 6 replicas (extra consumers sit idle when replicas exceed partitions) or blindly increasing partitions on a keyed topic.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/kafka-1-1-topic-partition/01-mo-phong-mini-log.mjs</code>, then rerun it with <code>NUM_PARTITIONS=5 node chay/kafka-1-1-topic-partition/01-mo-phong-mini-log.mjs</code>. Observe how the 9 LabFlow records redistribute across 5 partitions and verify that every partition starts its own offset at <code>0</code> while retention advances <code>logStartOffset</code> without resetting offsets.</li>
    <li>Run <code>node chay/kafka-1-1-topic-partition/02-mo-phong-vo-thu-tu.mjs</code> and then with <code>TOTAL_BOOKINGS=50 node chay/kafka-1-1-topic-partition/02-mo-phong-vo-thu-tu.mjs</code>. Compare the number of broken bookings in Scenario A (no key), Scenario B (keyed, fixed 3 partitions), and Scenario C (keyed, expanded 3 → 5 partitions).</li>
    <li>Open <code>chay/kafka-1-1-topic-partition/03-mo-phong-truc-offset-lag.mjs</code>, change <code>warehouse-sync</code> at time T2 so that P2 advances from <code>12</code> to <code>27</code> (catching up 15 records, matching inflow), rerun it, and see how the health check status switches from <code>KẸT</code> to <code>BÌNH THƯỜNG</code> even though lag is still 28.</li>
    <li><em>Optional (if you already started Kafka from Lesson 0.2):</em> run the <code>kafka-topics.sh --create</code> and <code>--describe</code> commands from Section 2 against your local Docker broker and verify <code>PartitionCount: 3</code>.</li>
  </ol>
  <p><strong>Done when:</strong> You have observed <code>0/50</code> broken bookings in Scenario B of Demo 2, non-zero broken bookings in both Scenarios A and C, and successfully toggled the stuck-partition detector in Demo 3 by advancing P2's committed offset.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Append-Only Log</span><span class="v">An immutable sequence of records where new entries are only added at the end and old ones are never overwritten in place.</span></div>
  <div class="kv"><span class="k">Topic</span><span class="v">A named logical feed of events in Kafka (e.g., <code>labflow.bookings</code>), split into one or more partitions.</span></div>
  <div class="kv"><span class="k">Partition</span><span class="v">A single ordered append-only log inside a topic; the fundamental unit of parallelism and ordering in Kafka.</span></div>
  <div class="kv"><span class="k">Record Key</span><span class="v">An optional byte field on a record used to route related events (e.g., same <code>bookingId</code>) deterministically to the same partition.</span></div>
  <div class="kv"><span class="k">Offset</span><span class="v">A monotonically increasing 64-bit integer identifying a record's position within one specific partition; never resets to 0.</span></div>
  <div class="kv"><span class="k">Committed Offset</span><span class="v">The offset of the <em>next</em> record a consumer group will read on a partition, stored in <code>__consumer_offsets</code>.</span></div>
  <div class="kv"><span class="k">Log-End-Offset (LEO)</span><span class="v">The offset to be assigned to the next record appended to a partition leader.</span></div>
  <div class="kv"><span class="k">Consumer Lag</span><span class="v"><code>Log-End-Offset − Committed Offset</code> — how many records behind a consumer group is on a specific partition.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A Kafka <strong>topic</strong> is split into one or more <strong>partitions</strong> so writes and reads scale horizontally across brokers and consumers.</li>
  <li>Every partition is an independent <strong>append-only log</strong>: reading does not delete records, and multiple consumer groups read the same data at their own pace.</li>
  <li>Strict FIFO <strong>ordering is guaranteed only inside one partition</strong> — attach an entity ID as the record <code>key</code> to keep that entity's events ordered while staying parallel across entities.</li>
  <li>You cannot shrink a topic's partition count, and increasing partitions remaps <code>hash(key) % N</code> for new events, breaking order for in-flight keys.</li>
  <li>An <strong>offset</strong> only has meaning together with <code>(topic, partition)</code>; committed offset marks the <em>next</em> record to read, and retention advances <code>logStartOffset</code> without ever resetting offsets to 0.</li>
  <li>Measure <code>Lag = LEO − Committed Offset</code> and offset progress <strong>per partition</strong> — a healthy TCP connection can still hide a completely stuck partition.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative reference for Kafka 4.x topics, partitions, offsets, and broker/topic configuration defaults.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Apache Kafka Guides</span><span class="lc-sub">Visual walkthroughs of topics, partitions, offsets, and event-streaming patterns.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (2023): Intelligent, automatic restarts for unhealthy Kafka consumers</span><span class="lc-sub">How Cloudflare replaced connection-only health checks with offset/lag progress checks on Kubernetes.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (2022): Using Apache Kafka to process 1 trillion inter-service messages</span><span class="lc-sub">Eight years of production lessons, including Cloudflare's one-Protobuf-type-per-topic discipline.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · Khái niệm cốt lõi</span>
<h2>Topic là tên sổ, Partition là quyển tách ra để chạy song song, còn Offset là số dòng không bao giờ quay lại</h2>
<p class="lead">Mọi khái niệm bạn sẽ gặp ở phần còn lại của khoá học — nhân bản (replication), khoá producer (key), nhóm tiêu thụ (consumer group), cảnh báo trễ (lag) và xử lý đúng một lần — đều đứng trên ba viên gạch nền: <strong>topic</strong> (chủ đề), <strong>partition</strong> (phân vùng) và <strong>offset</strong> (vị trí dòng). Học xong bài này, bạn sẽ hiểu tận gốc vì sao Kafka không đảm bảo thứ tự toàn cục trên cả topic, cách trục offset giúp nhiều dịch vụ đọc độc lập mà không xoá dữ liệu, và tự tay chạy ba mô phỏng Node.js để nhìn tận mắt thứ tự bị vỡ và một partition bị kẹt cứng trông ra sao.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 — Stream: cuốn nhật ký biết nhớ</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3 — Hàng đợi, nhật ký và pub/sub</a>: bạn đã biết khái niệm nhật ký chỉ ghi thêm (append-only log), đọc không làm mất bản ghi, và sự khác nhau ở mức thiết kế so với hàng đợi công việc. Bài này không giảng lại phần nền đó — mà đi thẳng vào mô hình dữ liệu bên trong Apache Kafka: tách topic thành nhiều partition để vừa chạy song song vừa giữ thứ tự, cách đánh số offset riêng trên từng partition, và tự viết một mini-log bằng Node.js để kiểm chứng từng quy tắc.</p></div>

<h3>1. Nhật ký chỉ ghi thêm (Append-Only Log) và cấu trúc Topic → Partition</h3>
<p>Ở Mục 0 (<a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Bài 0.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>), bạn đã nhìn Kafka như một cuốn nhật ký sự kiện phân tán và dựng thử một node KRaft bằng Docker Compose. Giờ ta mở nắp hộp ra xem dữ liệu bên trong thật sự được sắp xếp thế nào.</p>
<p>Hãy liên tưởng tới <strong>cuốn sổ giao ca</strong> ở phòng trực bảo vệ hay phòng lab: ca trực chỉ được <strong>viết thêm</strong> dòng mới vào cuối sổ, tuyệt đối không tẩy xoá hay sửa đè lên dòng số 14 của hôm qua. Trong Kafka, <strong>topic</strong> (chủ đề) là tên của một loại sổ — ví dụ <code>labflow.bookings</code> chuyên ghi mọi sự kiện đặt phòng của dự án xuyên suốt LabFlow, còn <code>labflow.iot.telemetry</code> chuyên ghi số đo cảm biến nhiệt độ phòng lab.</p>
<p>Nhưng nếu hệ thống có hàng nghìn sự kiện mỗi giây mà tất cả cùng xếp hàng ghi vào đúng MỘT quyển sổ duy nhất, thì chỉ một bàn tay viết được vào trang cuối cùng một lúc, và đĩa/mạng của một máy chủ sẽ nhanh chóng nghẽn cổ chai. Kafka giải bài toán đó bằng cách xẻ một topic thành một hoặc nhiều <strong>partition</strong> (phân vùng) — giống như tách sổ đặt phòng thành ba quyển đánh số riêng <code>P0</code>, <code>P1</code>, <code>P2</code>. Điểm quan trọng cần nắm: một partition không bao giờ bị xẻ nhỏ qua nhiều máy — cả partition nằm trọn trên một broker (và mỗi bản sao của nó cũng nằm trọn trên một broker khác), nên sức chứa và thông lượng của một partition bị giới hạn bởi phần cứng một máy. Đổi lại, nhiều partition khác nhau có thể đặt trên nhiều máy chủ (broker) khác nhau để chia tải ghi, và một tổ nhân viên (consumer group) có thể chia nhau mỗi người đọc một quyển song song. (Cách đặt partition lên nhiều broker và bầu leader học ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a>, nhân bản nguyên partition để chống mất dữ liệu học ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>, và cấu trúc tệp segment/index vật lý trên đĩa học ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>.)</p>
<p>Mỗi dòng ghi nối vào cuối một partition gọi là một <strong>record</strong> (bản ghi — nhiều người quen gọi là message hay event). Một bản ghi Kafka mang bốn thành phần chính cùng số offset do broker leader của partition cấp:</p>
<ul>
  <li><strong>Key</strong> (khoá, tuỳ chọn, dạng mảng byte): producer dùng để quyết định bản ghi sẽ rơi vào partition nào — các bản ghi cùng key đi vào cùng một partition chừng nào số partition không đổi.</li>
  <li><strong>Value</strong> (giá trị / nội dung, dạng mảng byte): dữ liệu sự kiện (JSON, Avro, Protobuf — broker Kafka không bóc tách nội dung, chỉ coi cả key và value là mảng byte).</li>
  <li><strong>Timestamp</strong> (dấu thời gian, có từ Kafka 0.10): mốc thời gian tạo bản ghi hoặc lúc broker ghi nối vào log, tính bằng mili-giây.</li>
  <li><strong>Headers</strong> (tiêu đề siêu dữ liệu, tuỳ chọn): cặp khoá–giá trị đính kèm (ví dụ mã trace, nguồn phát) giúp lọc hoặc truy vết mà không cần giải mã phần thân <code>value</code>.</li>
  <li><strong>Offset</strong> (số thứ tự dòng, số nguyên 64-bit do chính broker leader của partition cấp khi ghi): số định danh bất biến, tăng đơn điệu từ <code>0</code> của bản ghi đó <em>bên trong đúng một partition</em>. Producer lẫn consumer đều không tự đặt được offset cho bản ghi — consumer chỉ ghi nhớ mình sẽ đọc tiếp từ offset nào (cách leader cấp và đồng bộ offset sang bản sao học ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>).</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Kafka Cluster (Cụm)</span><span class="lz-v">Gồm một hoặc nhiều broker chứa nhiều topic (chi tiết ở Bài 1.2).</span></div>
  <div class="lz-layer"><span class="lz-k">Topic: labflow.bookings</span><span class="lz-v">Tên loại sổ logic — nơi producer ghi vào và các nhóm consumer cùng đăng ký đọc.</span></div>
  <div class="lz-layer"><span class="lz-k">Partitions: P0, P1, P2</span><span class="lz-v">Các nhật ký chỉ ghi thêm độc lập. Partition vừa là đơn vị chạy song song, vừa là phạm vi giữ thứ tự.</span></div>
  <div class="lz-layer"><span class="lz-k">Records + Offsets</span><span class="lz-v">Từng dòng bất biến đánh số 0, 1, 2, … bên trong mỗi partition. Offset 0 của P0 và offset 0 của P1 là hai bản ghi hoàn toàn khác nhau.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Thuộc tính</th>
      <th>Topic 1 partition (mặc định broker <code>num.partitions=1</code>)</th>
      <th>Topic 3 partition (<code>P0</code>, <code>P1</code>, <code>P2</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Độ song song ghi &amp; đọc</td>
      <td>Một log duy nhất trên một leader broker — tối đa 1 consumer hoạt động trong mỗi nhóm.</td>
      <td>Tối đa 3 broker cùng giữ vai leader ghi; tối đa 3 consumer trong cùng một nhóm đọc song song.</td>
    </tr>
    <tr>
      <td>Đảm bảo thứ tự</td>
      <td>FIFO (vào trước ra trước) tuyệt đối trên toàn bộ topic.</td>
      <td>FIFO tuyệt đối <em>chỉ trong từng partition</em> — không đảm bảo thứ tự giữa P0, P1, P2.</td>
    </tr>
    <tr>
      <td>Đánh số offset</td>
      <td>Một dãy duy nhất: <code>0, 1, 2, …</code></td>
      <td>Ba dãy độc lập: P0 có <code>0, 1, …</code>; P1 có <code>0, 1, …</code>; P2 có <code>0, 1, …</code></td>
    </tr>
  </tbody>
</table>

<h3>2. Demo 1 — Tự viết mini-log có topic, partition, offset và retention bằng Node.js</h3>
<p>Hình hộp trên slide đọc xong rất dễ quên. Hãy chạy thử một chương trình thuần Node.js (<code>chay/kafka-1-1-topic-partition/01-mo-phong-mini-log.mjs</code>) tự ghi tệp chỉ-ghi-thêm thật vào thư mục tạm rồi dọn sạch sau khi chạy. Đây là <strong>mô phỏng</strong> đúng mô hình của Kafka (không phải broker Kafka thật), giúp bạn nhìn tận mắt bốn sự thật cốt lõi: đọc không xoá bản ghi, hai nhóm đọc giữ con trỏ độc lập, tua ngược offset phát lại được dữ liệu cũ, và khi <strong>retention</strong> (chính sách giữ lưu theo thời gian/dung lượng) cắt bản ghi cũ ở đầu log thì <code>logStartOffset</code> tăng lên chứ <strong>offset không bao giờ quay về 0</strong>.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-1-1-topic-partition/01-mo-phong-mini-log.mjs</span>
<span class="tok-comment">// Hàm băm minh hoạ tính chất cùng key -&gt; cùng partition (client Kafka thật dùng murmur2)</span>
function demoHashPartition(key, numPartitions) {
  let h = 0;
  for (let i = 0; i &lt; key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) &gt;&gt;&gt; 0;
  }
  return h % numPartitions;
}

class MiniPartitionLog {
  append(key, value) {
    const record = { offset: this.logEndOffset, timestamp: Date.now(), key, value };
    fs.appendFileSync(this.filePath, JSON.stringify(record) + '&#92;n');
    this.logEndOffset += 1;
    return record;
  }
  truncateOldest(dropCount) {
    <span class="tok-comment">// Demo cắt từng bản ghi cho gọn; Kafka thật chỉ xoá nguyên cả segment đã đóng (không bao giờ xoá active segment).</span>
    <span class="tok-comment">// logStartOffset nhích lên, offset của bản ghi còn lại giữ nguyên và bản ghi mới tiếp tục tăng.</span>
    this.logStartOffset += actualDrop;
  }
}</code></pre>
<p>Chạy từ thư mục làm việc (Node 22+, không cần cài gói ngoài):</p>
<pre><code class="language-bash">node chay/kafka-1-1-topic-partition/01-mo-phong-mini-log.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Mini-Log Topic -&gt; Partition -&gt; Offset + Retention ===

1) Ghi 9 sự kiện LabFlow vào topic "labflow.bookings" (num.partitions=3):
   produce key=BK-101 -&gt; partition=2, offset=0 | BOOKING_CREATED room=A301
   produce key=BK-102 -&gt; partition=0, offset=0 | BOOKING_CREATED room=B204
   produce key=BK-103 -&gt; partition=1, offset=0 | BOOKING_CREATED room=C105
   produce key=BK-101 -&gt; partition=2, offset=1 | BOOKING_APPROVED room=A301
   produce key=BK-104 -&gt; partition=2, offset=2 | BOOKING_CREATED room=A301
   produce key=BK-102 -&gt; partition=0, offset=1 | BOOKING_CHECKED_IN room=B204
   produce key=BK-101 -&gt; partition=2, offset=3 | BOOKING_CHECKED_IN room=A301
   produce key=BK-103 -&gt; partition=1, offset=1 | BOOKING_CANCELLED room=C105
   produce key=BK-104 -&gt; partition=2, offset=4 | BOOKING_APPROVED room=A301

2) Trạng thái log trên từng partition (đọc từ tệp thật trong tmp/):
   P0: logStartOffset=0, logEndOffset=2, count=2
      [offset=0] key=BK-102 value="BOOKING_CREATED room=B204"
      [offset=1] key=BK-102 value="BOOKING_CHECKED_IN room=B204"
   P1: logStartOffset=0, logEndOffset=2, count=2
      [offset=0] key=BK-103 value="BOOKING_CREATED room=C105"
      [offset=1] key=BK-103 value="BOOKING_CANCELLED room=C105"
   P2: logStartOffset=0, logEndOffset=5, count=5
      [offset=0] key=BK-101 value="BOOKING_CREATED room=A301"
      [offset=1] key=BK-101 value="BOOKING_APPROVED room=A301"
      [offset=2] key=BK-104 value="BOOKING_CREATED room=A301"
      [offset=3] key=BK-101 value="BOOKING_CHECKED_IN room=A301"
      [offset=4] key=BK-104 value="BOOKING_APPROVED room=A301"

3) Hai consumer group đọc độc lập (đọc KHÔNG xoá bản ghi):
   email-service đã đọc hết: 9 bản ghi
   committedOffsets(email-service): P0=2, P1=2, P2=5
   analytics-service đọc 1 bản ghi ở P2: offset=0 (committed mới=1)
   analytics-service tua ngược P2 về offset=0 -&gt; đọc lại được 5 bản ghi (offsets: 0, 1, 2, 3, 4)

4) Mô phỏng retention xoá 2 bản ghi cũ nhất ở P2:
   Đã cắt 2 bản ghi cũ ở P2. logStartOffset mới=2
   Ghi thêm 1 bản ghi mới cùng key -&gt; partition=2, offset=5 (KHÔNG reset về 0)
   Các offset còn lại trên đĩa ở P2: [2, 3, 4, 5], logEndOffset=6</div>
<p>Hãy soi kỹ bốn chi tiết trong output trên (chạy trên máy soạn: macOS arm64, Node v26.8.1 — máy bạn sẽ cho cùng dãy offset vì dữ liệu đầu vào và hàm băm là cố định):</p>
<ol>
  <li><strong>Mỗi partition đánh số offset riêng từ 0:</strong> <code>BK-101</code>, <code>BK-102</code> và <code>BK-103</code> đều có <code>offset=0</code> vì chúng rơi vào ba partition khác nhau (<code>P2</code>, <code>P0</code>, <code>P1</code>). Lưu ý quan trọng: client Java của Kafka thật dùng hàm băm <code>murmur2</code>, nên đừng suy từ mô phỏng rằng <code>BK-101</code> chắc chắn rơi vào partition 2 trên Kafka thật — điều cần nhớ là <em>tính chất</em>: cùng key ⇒ luôn vào cùng một partition khi số partition giữ nguyên.</li>
  <li><strong>Một partition chứa nhiều key xen kẽ nhau:</strong> <code>P2</code> chứa cả <code>BK-101</code> lẫn <code>BK-104</code>, nhưng các sự kiện của riêng <code>BK-101</code> (offset 0, 1, 3) vẫn giữ đúng trình tự, và của riêng <code>BK-104</code> (offset 2, 4) cũng giữ đúng trình tự.</li>
  <li><strong>Đọc không làm biến mất bản ghi:</strong> Sau khi <code>email-service</code> đọc hết cả 9 bản ghi và lưu mốc <code>P0=2, P1=2, P2=5</code>, nhóm <code>analytics-service</code> vẫn đọc lại được từ đầu và thậm chí tua ngược con trỏ <code>P2</code> về <code>0</code> để phát lại (replay) đủ 5 bản ghi.</li>
  <li><strong>Xoá theo retention không bao giờ đặt lại offset về 0:</strong> Sau khi cắt 2 bản ghi cũ nhất của <code>P2</code>, <code>logStartOffset</code> tăng lên <code>2</code>, còn bản ghi mới nối vào nhận <code>offset=5</code> (tăng tiếp từ cuối log), tuyệt đối không quay lại số 0. Lưu ý: demo cắt từng bản ghi cho gọn; Kafka thật chỉ xoá nguyên cả tệp <strong>segment</strong> đã đóng và không bao giờ xoá active segment, nên <code>logStartOffset</code> nhảy theo ranh giới segment (học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>).</li>
</ol>
<p>Trên cụm Apache Kafka 4.4.0 chạy thật bằng Docker Compose (dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>), bạn tạo và soi đúng topic 3 partition bằng công cụ dòng lệnh đi kèm (đoạn này không chạy trong bài — cần broker Kafka ở máy bạn từ Bài 0.2; hành vi tương đương đã chạy ở Demo 1 phía trên):</p>
<pre><code class="language-bash"><span class="tok-comment"># Tạo topic labflow.bookings với 3 partition trên broker KRaft một node cục bộ</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic labflow.bookings --partitions 3 --replication-factor 1

<span class="tok-comment"># Xem cấu trúc partition của topic vừa tạo</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic labflow.bookings</code></pre>
<p>Chạy ở máy bạn để thấy bảng kết quả: dòng đầu ghi <code>Topic</code>, <code>TopicId</code>, <code>PartitionCount: 3</code>, <code>ReplicationFactor: 1</code>, và các dòng tiếp theo liệt kê từng phân vùng (<code>Partition: 0</code>, <code>1</code>, <code>2</code>) kèm mã broker giữ vai <code>Leader</code>, danh sách bản sao <code>Replicas</code> và tập bản sao đồng bộ <code>Isr</code>.</p>

<h3>3. Thứ tự chỉ tồn tại TRONG MỘT partition — và cái giá khi mất key hoặc tăng số partition</h3>
<p>Người mới học Kafka rất hay tưởng: "Kafka là nhật ký, nên mọi consumer sẽ nhận sự kiện đúng thứ tự thời gian phát ra trên toàn topic." Điều đó chỉ đúng khi topic có <strong>đúng 1 partition</strong> — và cái giá là mỗi consumer group chỉ có tối đa 1 worker được đọc. Ngay khi bạn chia 3 hay 12 partition để mở rộng, mỗi partition được một consumer khác nhau đọc ở tốc độ hơi lệch nhau (vì tạm dừng dọn rác bộ nhớ, truy vấn CSDL chậm hơn vài mili-giây hay chập chờn mạng). Vì vậy: <strong>Kafka chỉ đảm bảo thứ tự nghiêm ngặt (FIFO) BÊN TRONG từng partition, KHÔNG đảm bảo thứ tự toàn cục giữa các partition với nhau.</strong></p>
<p>Vậy làm sao để một đơn đặt phòng LabFlow luôn đi đúng thứ tự <code>CREATED → APPROVED → CHECKED_IN → COMPLETED</code> mà cả hệ thống vẫn xử lý song song được? Hãy gắn mã định danh của thực thể làm <strong>key</strong> (<code>key = bookingId</code>). Trên client Java thật của Kafka, bản ghi có key được chia bằng công thức <code>murmur2(key) % số partition</code> (dương hoá), và bộ chia mặc định của KafkaJS 2.x cũng tương thích <code>murmur2</code>. Còn bản ghi không có key thì client Java hiện đại dùng chiến lược "sticky" (dồn trọn một lô vào một partition rồi mới đổi sang partition khác, theo KIP-480 và KIP-794). Chi tiết hàm chia và cách xử lý key lệch (hot partition) sẽ học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>; ở đây hãy khắc cốt ghi tâm đường đi cốt lõi:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Producer gắn key</span><span class="lz-d">Mọi sự kiện trong vòng đời đơn <code>BK-001</code> đều mang cùng <code>key = "BK-001"</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Định tuyến tất định</span><span class="lz-d">Phép băm <code>hash(key) % N</code> luôn đưa <code>BK-001</code> về đúng một partition (khi số partition <code>N</code> không đổi).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ghi nối &amp; cấp offset</span><span class="lz-d">Leader của partition đó ghi bản ghi vào cuối log và gắn offset kế tiếp.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Một người đọc tuần tự</span><span class="lz-d">Trong mỗi nhóm consumer, tối đa một consumer giữ partition này ⇒ mọi bước của <code>BK-001</code> được xử lý đúng thứ tự.</span></div>
</div>

<p><strong>Hỏng thế nào nếu cấu hình sai?</strong> Hãy chạy Demo 2 (<code>chay/kafka-1-1-topic-partition/02-mo-phong-vo-thu-tu.mjs</code>) với 20 đơn đặt phòng LabFlow × 4 bước vòng đời = 80 sự kiện, trong điều kiện các partition có tốc độ tiêu thụ chênh lệch nhẹ như ngoài đời thật:</p>
<ul>
  <li><strong>Kịch bản A (SAI — không truyền key):</strong> sự kiện chia vòng tròn qua 3 partition (demo dùng round-robin từng bản ghi cho dễ thấy lỗi; client Java Kafka thật dùng chiến lược sticky cho bản ghi không key, nhưng sticky cũng không giữ thứ tự giữa các partition khi đổi lô, nên kết luận không đổi).</li>
  <li><strong>Kịch bản B (ĐÚNG — truyền <code>key = bookingId</code>, giữ nguyên 3 partition):</strong> cả 4 bước của mỗi đơn luôn về chung một partition.</li>
  <li><strong>Kịch bản C (BẪY — đang chạy 3 partition thì tăng lên 5 partition giữa chừng):</strong> hai bước đầu gửi lúc có 3 partition, hai bước sau gửi sau khi tăng lên 5 partition.</li>
</ul>
<pre><code class="language-bash">node chay/kafka-1-1-topic-partition/02-mo-phong-vo-thu-tu.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Thứ tự trong 1 partition vs mất key vs tăng số partition ===

Kịch bản A — KHÔNG truyền key (chia vòng tròn 3 partition):
  Phân bố: P0=27, P1=27, P2=26
  Sự kiện sai thứ tự: 34/80
  Số đơn bị vỡ trạng thái: 17/20
  Ví dụ lỗi: BK-011: nhận APPROVED (P0) khi đang chờ CREATED
  Ví dụ lỗi: BK-014: nhận APPROVED (P0) khi đang chờ CREATED
  Ví dụ lỗi: BK-011: nhận CREATED (P1) khi đang chờ CHECKED_IN

Kịch bản B — Dùng key=bookingId, giữ nguyên 3 partition:
  Phân bố: P0=24, P1=28, P2=28
  Sự kiện sai thứ tự: 0/80
  Số đơn bị vỡ trạng thái: 0/20

Kịch bản C — Dùng key=bookingId nhưng TĂNG từ 3 -&gt; 5 partition giữa chừng:
  Phân bố: P0=18, P1=22, P2=24, P3=8, P4=8
  Số đơn bị nhảy sang partition khác: 15/20
  Sự kiện sai thứ tự: 30/80
  Số đơn bị vỡ trạng thái: 12/20
  Ví dụ lỗi: BK-003: nhận CHECKED_IN (P3) khi đang chờ APPROVED
  Ví dụ lỗi: BK-008: nhận CHECKED_IN (P3) khi đang chờ CREATED
  Ví dụ lỗi: BK-012: nhận CHECKED_IN (P3) khi đang chờ CREATED</div>
<p>Con số nói lên tất cả (đo trên máy soạn macOS arm64, Node v26.8.1): chỉ cần quên gắn key, <strong>17/20 đơn</strong> bị vỡ máy trạng thái (34/80 sự kiện sai thứ tự — consumer thấy <code>APPROVED</code> trước cả <code>CREATED</code>!). Gắn <code>key = bookingId</code> kéo lỗi thứ tự xuống <strong>0/80</strong> mà tải vẫn rải đều trên cả ba partition (<code>P0=24, P1=28, P2=28</code>). Nhưng ngay khi tăng số partition từ 3 lên 5 giữa lúc đơn đang chạy, <strong>15/20 đơn</strong> lập tức bị đổi partition đích và <strong>12/20 đơn</strong> vỡ thứ tự ngay trong giai đoạn chuyển giao.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Cứ tạo 1 partition trước, sau đông khách thì tăng lên."</strong> Hai luật cứng của Kafka sẽ phạt ngay lối nghĩ tắt này: (1) bạn <em>không bao giờ giảm được</em> số partition của một topic đã tạo, và (2) tăng số partition <em>không tự di chuyển dữ liệu cũ</em> — nó chỉ làm công thức <code>hash(key) % N</code> đổi kết quả cho bản ghi MỚI. Với mọi topic dùng key để giữ thứ tự, sự kiện mới của một đơn đang mở sẽ nhảy sang partition khác trong khi sự kiện cũ của chính đơn đó vẫn nằm chờ ở partition cũ ⇒ phá vỡ thứ tự giữa chừng. Hãy tính số partition có dự phòng ngay từ đầu (xem <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>).</p></div>

<p>Dưới đây là mã truyền <code>key = bookingId</code> trên client Kafka thật ở cả Node.js (KafkaJS) và Java (<code>kafka-clients</code>) (không chạy trong bài — cần broker Kafka và thư viện client trên máy bạn; hành vi giữ thứ tự tương đương đã chạy ở Demo 2 phía trên):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Node.js (KafkaJS) — truyền bookingId làm key để mọi bước của đơn vào cùng partition</span>
await producer.send({
  topic: 'labflow.bookings',
  messages: [
    {
      key: 'BK-001',
      value: JSON.stringify({ event: 'BOOKING_CREATED', roomId: 'A301' }),
      headers: { source: 'booking-api' },
    },
  ],
});</code></pre>
<pre><code class="language-java"><span class="tok-comment">// Java (org.apache.kafka.clients.producer.KafkaProducer)</span>
ProducerRecord&lt;String, String&gt; record = new ProducerRecord&lt;&gt;(
    "labflow.bookings",
    "BK-001",                                                <span class="tok-comment">// key -&gt; quyết định partition</span>
    "{&#92;"event&#92;":&#92;"BOOKING_CREATED&#92;",&#92;"roomId&#92;":&#92;"A301&#92;"}"    <span class="tok-comment">// value</span>
);
producer.send(record);</code></pre>

<h3>4. Offset là vị trí đọc — trục offset, con trỏ từng nhóm và consumer lag</h3>
<p>Khác với hàng đợi truyền thống (nơi broker xoá tin ngay khi worker báo xong), Kafka giữ toàn bộ bản ghi cho tới khi hết hạn lưu (mặc định broker <code>log.retention.hours=168</code>, tức 7 ngày; ở mức topic là <code>retention.ms=604800000</code>). Vì thế broker không đánh dấu "đã xong" lên từng dòng dữ liệu. Thay vào đó, mỗi <strong>consumer group</strong> (nhóm tiêu thụ) tự kẹp một chiếc đánh dấu trang riêng trên từng partition — gọi là <strong>committed offset</strong> (offset đã ghi nhận) — và Kafka lưu các mốc này vào topic nội bộ <code>__consumer_offsets</code> (từ bản 0.9).</p>
<p>Để đọc được bảng giám sát và bắt bệnh consumer kẹt, bạn cần thuộc lòng bốn mốc trên trục offset của MỘT partition (và luôn nhớ: con số offset chỉ có nghĩa khi đi kèm cặp <code>(topic, partition)</code> — nói "offset 42" mà thiếu tên partition là vô nghĩa!):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Log-Start-Offset (mốc đầu log còn trên đĩa)</div><div class="lz-nsub">Offset nhỏ nhất còn tồn tại. Ban đầu bằng <code>0</code> và dịch sang phải mỗi khi retention xoá các đoạn dữ liệu quá hạn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Committed Offset (offset KẾ TIẾP sẽ đọc)</div><div class="lz-nsub">Lưu riêng cho từng consumer group trên từng partition trong <code>__consumer_offsets</code>. Nếu nhóm vừa xử lý xong các bản ghi <code>0..4</code>, giá trị commit sẽ là <code>5</code> — tức là bản ghi <strong>kế tiếp</strong> sẽ đọc khi khởi động lại.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">High Watermark (HW — mốc an toàn được phép đọc)</div><div class="lz-nsub">Offset đầu tiên <em>chưa</em> được chép đủ tới mọi bản sao đồng bộ (ISR) — tuân theo đúng quy ước "offset kế tiếp" như Committed Offset và LEO. Consumer (mặc định <code>read_uncommitted</code>) chỉ đọc được các bản ghi có <code>offset &lt; HW</code> (tức tới <code>HW − 1</code>) để không bao giờ thấy dữ liệu có nguy cơ mất khi leader sập (học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Log-End-Offset (LEO — mốc cuối log sắp ghi)</div><div class="lz-nsub">Offset sẽ được cấp cho bản ghi tiếp theo vừa nối vào leader. Công thức vàng: <strong>Consumer Lag = Log-End-Offset − Committed Offset</strong> (chồng việc còn tồn trên bàn).</div></div></div>
</div>

<p>Để nhìn thấy trọn vẹn bốn mốc trên cùng một trục số cụ thể (từ offset <code>0</code> tới <code>LEO = 15</code>), hãy hình dung một partition đã bị retention xoá <code>0..2</code>, nhóm đọc xong <code>3..9</code>, các bản sao đã chép tới <code>12</code> và leader vừa ghi thêm <code>13..14</code>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Offset 0..2</span><span class="lz-t">Đã xoá (retention)</span><span class="lz-d">Nằm dưới <code>Log-Start-Offset = 3</code>; các segment cũ này đã biến mất khỏi đĩa.</span></div>
  <div class="lz-step"><span class="lz-k">Offset 3..9</span><span class="lz-t">Đã xử lý xong</span><span class="lz-d"><code>Committed Offset = 10</code> nghĩa là xong tới 9 và <strong>10 là bản ghi kế tiếp sẽ đọc</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Offset 10..12</span><span class="lz-t">Đọc được ngay (&lt; HW)</span><span class="lz-d"><code>HW = 13</code> là offset đầu tiên chưa chép đủ ISR, nên consumer đọc được <code>10, 11, 12</code> (tới <code>HW − 1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Offset 13..14</span><span class="lz-t">Đang nhân bản (&lt; LEO)</span><span class="lz-d">Mới có trên leader, chờ follower chép kịp. Bản ghi tiếp theo sẽ nhận <code>LEO = 15</code>.</span></div>
</div>
<p><strong>Hai câu hỏi người mới hay thắc mắc khi nhìn trục số này:</strong> (1) <em>Consumer chỉ đọc được tới <code>HW − 1</code>, vậy Lag đo tới "cuối" nào?</em> Theo định nghĩa thì đo tới cuối log: <code>15 − 10 = 5</code> ở hình trên. Nhưng con số công cụ in ra thì đo tới <code>HW</code>: khi một client (kể cả <code>kafka-consumer-groups.sh</code>) hỏi offset mới nhất, broker trả về high watermark, nên ở hình trên cột <code>LOG-END-OFFSET</code> sẽ là <code>13</code> và <code>LAG</code> là <code>3</code>. Khi nhân bản khoẻ mạnh, follower chỉ chậm vài mili-giây, <code>HW == LEO</code> và hai con số trùng nhau. Hệ quả cần nhớ: consumer lag <em>không</em> cho thấy nhân bản đang nghẽn — muốn biết chuyện đó phải nhìn chỉ số partition thiếu bản sao (<a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>). (2) <em>Kiểm chứng bằng số để hết nhầm lệch 1:</em> giả sử một partition mới tinh có 12 bản ghi ở các offset <code>0..11</code> thì <code>LEO = 12</code> (offset kế tiếp sẽ ghi); nhóm đọc xong cả 12 bản ghi (<code>0..11</code>) sẽ commit <code>12</code> (offset kế tiếp sẽ đọc), suy ra <code>Lag = 12 − 12 = 0</code>. Tương tự trên trục <code>0..15</code> ở trên, <code>Committed = 10</code> nghĩa là còn đúng 5 bản ghi chưa commit (<code>10, 11, 12, 13, 14</code>) = <code>15 − 10</code>.</p>

<p>Chạy Demo 3 (<code>chay/kafka-1-1-topic-partition/03-mo-phong-truc-offset-lag.mjs</code>) trên topic mô phỏng 3 partition <code>labflow.iot.telemetry</code> với hai nhóm đọc: <code>realtime-alert</code> (chạy sát nút) và <code>warehouse-sync</code> (P0 và P1 bình thường, nhưng riêng P2 bị kẹt cứng trong khi kết nối mạng vẫn mở):</p>
<pre><code class="language-bash">node chay/kafka-1-1-topic-partition/03-mo-phong-truc-offset-lag.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: Trục offset, Consumer Lag và phát hiện partition bị kẹt ===

[Thời điểm T1] — GROUP: realtime-alert (TOPIC: labflow.iot.telemetry)
PARTITION | LOG-START | CURRENT-OFFSET | LOG-END-OFFSET | LAG
----------+-----------+----------------+----------------+----
    P0    |     10    |         49     |         50     |   1
    P1    |      0    |         40     |         40     |   0
    P2    |      0    |         39     |         40     |   1
=&gt; Tổng lag nhóm "realtime-alert": 2

[Thời điểm T1] — GROUP: warehouse-sync (TOPIC: labflow.iot.telemetry)
PARTITION | LOG-START | CURRENT-OFFSET | LOG-END-OFFSET | LAG
----------+-----------+----------------+----------------+----
    P0    |     10    |         48     |         50     |   2
    P1    |      0    |         39     |         40     |   1
    P2    |      0    |         12     |         40     |  28
=&gt; Tổng lag nhóm "warehouse-sync": 31

[Thời điểm T2 (+10s)] — GROUP: realtime-alert (TOPIC: labflow.iot.telemetry)
PARTITION | LOG-START | CURRENT-OFFSET | LOG-END-OFFSET | LAG
----------+-----------+----------------+----------------+----
    P0    |     10    |         64     |         65     |   1
    P1    |      0    |         55     |         55     |   0
    P2    |      0    |         54     |         55     |   1
=&gt; Tổng lag nhóm "realtime-alert": 2

[Thời điểm T2 (+10s)] — GROUP: warehouse-sync (TOPIC: labflow.iot.telemetry)
PARTITION | LOG-START | CURRENT-OFFSET | LOG-END-OFFSET | LAG
----------+-----------+----------------+----------------+----
    P0    |     10    |         63     |         65     |   2
    P1    |      0    |         54     |         55     |   1
    P2    |      0    |         12     |         55     |  43
=&gt; Tổng lag nhóm "warehouse-sync": 46

Kiểm tra sức khoẻ theo tiến triển offset (kiểu Cloudflare 2023):
  group=realtime-alert P0: committed 49 -&gt; 64, lag= 1 | trạng thái: BÌNH THƯỜNG
  group=realtime-alert P1: committed 40 -&gt; 55, lag= 0 | trạng thái: BÌNH THƯỜNG
  group=realtime-alert P2: committed 39 -&gt; 54, lag= 1 | trạng thái: BÌNH THƯỜNG
  group=warehouse-sync P0: committed 48 -&gt; 63, lag= 2 | trạng thái: BÌNH THƯỜNG
  group=warehouse-sync P1: committed 39 -&gt; 54, lag= 1 | trạng thái: BÌNH THƯỜNG
  group=warehouse-sync P2: committed 12 -&gt; 12, lag=43 | trạng thái: KẸT (cần cảnh báo/khởi động lại)</div>
<p>Trước hết, để ý hai chi tiết trong bảng trên: ở <code>P0</code> có <code>LOG-START = 10</code> vì retention đã xoá 10 bản ghi đầu (offset <code>0..9</code>), còn cột <code>CURRENT-OFFSET</code> chính là <strong>committed offset</strong> của nhóm (đặt đúng tên cột của lệnh CLI Kafka thật). Giờ hãy nhìn lý do bạn PHẢI theo dõi từng partition riêng biệt: nhóm <code>warehouse-sync</code> vẫn tăng đều ở <code>P0</code> (48 → 63) và <code>P1</code> (39 → 54), nhưng riêng <code>P2</code> đứng yên ở offset <code>12</code> trong khi <code>LOG-END-OFFSET</code> đã nhảy từ 40 lên 55, khiến lag của P2 phình từ 28 lên 43. Trên Kafka thật, bạn xem đúng các cột này bằng lệnh <code>kafka-consumer-groups.sh</code> (không chạy trong bài — cần broker Kafka cục bộ dựng ở Bài 0.2):</p>
<pre><code class="language-bash"><span class="tok-comment"># Kiểm tra committed offset, log-end-offset và lag của một consumer group</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group warehouse-sync</code></pre>
<p>Chạy ở máy bạn để thấy bảng gồm các cột <code>GROUP</code>, <code>TOPIC</code>, <code>PARTITION</code>, <code>CURRENT-OFFSET</code>, <code>LOG-END-OFFSET</code>, <code>LAG</code>, <code>CONSUMER-ID</code>, <code>HOST</code> và <code>CLIENT-ID</code>. (Cách chia partition cho consumer trong nhóm và cách commit tự động/thủ công sẽ học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a>.)</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lệch 1 đơn vị khi đọc offset và bẫy tự tạo topic 1 partition.</strong> Hai lỗi kinh điển hay dính ngay tuần đầu làm việc với Kafka: (1) tưởng <code>CURRENT-OFFSET = 12</code> nghĩa là "đã xử lý xong bản ghi 12" — thật ra nó có nghĩa "đã xong tới 11, <strong>bản ghi 12 là bản ghi KẾ TIẾP sẽ đọc</strong>", nên khi <code>CURRENT-OFFSET == LOG-END-OFFSET</code> thì lag bằng <code>0</code>; và (2) để mặc định broker <code>auto.create.topics.enable=true</code> kèm <code>num.partitions=1</code>. Chỉ một lỗi gõ thiếu chữ <code>s</code> trong mã (<code>labflow.booking</code> thay vì <code>labflow.bookings</code>), Kafka sẽ âm thầm đẻ ra một topic mới toanh chỉ có 1 partition và nuốt gọn mọi sự kiện mà không báo bất kỳ lỗi nào, trong khi consumer thật ngồi chờ dài cổ không thấy tin.</p></div>

<h3>5. Tình huống thực tế, sự cố thật và góc kẻ xấu</h3>
<p><strong>Kinh nghiệm vận hành thật có nguồn chính thống:</strong></p>
<ul>
  <li><strong>Cloudflare (24/01/2023 — bài blog chính thức <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>):</strong> Khi chạy ứng dụng tiêu thụ Kafka trên Kubernetes, cơ chế kiểm tra sống (liveness probe) kiểu cũ chỉ kiểm xem consumer còn kết nối tới broker hay không, khiến consumer bị kẹt vẫn báo "khoẻ". Cloudflare đổi sang kiểm tra dựa trên offset/lag — cụ thể là <strong>offset đã commit có tiến lên không</strong> — để Kubernetes tự khởi động lại consumer bị kẹt (đúng nguyên lý mà Demo 3 vừa mô phỏng).</li>
  <li><strong>Cloudflare (19/07/2022 — bài blog chính thức <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>):</strong> Vận hành Kafka trên production từ năm 2014 với 14 cụm riêng (khoảng 330 node đặt ở nhiều trung tâm dữ liệu) và xử lý hơn một nghìn tỉ tin nhắn giữa các dịch vụ trong 8 năm, Cloudflare áp kỷ luật trên cụm Messagebus: <strong>mỗi topic chỉ chứa đúng một kiểu thông điệp Protobuf</strong>. <em>Theo nhận định của bài này:</em> việc tách mỗi loại sự kiện một topic riêng cũng rất hữu ích vì giúp chọn key chia partition, tiến hoá schema và phân quyền sở hữu gọn gàng thay vì trộn lẫn nhiều loại sự kiện vào chung một chỗ.</li>
</ul>

<div class="note-ct"><p><strong>Ví dụ so sánh từ sự cố thật của cuongthai.com (không liên quan Kafka — sự cố CI/CD):</strong> Ngày <strong>03/07/2026</strong> và <strong>06/07/2026</strong>, hai quy trình deploy tự chạy khi push lên nhánh <code>main</code> đua nhau ⇒ schema CSDL đi sau ảnh backend mới gây lỗi 500, còn lần sau làm container backend chết <code>Exited (137)</code> và để lại container mồ côi. Tương tự, ngày <strong>19–20/08/2026</strong>, nhiều phiên phát hành app desktop chạy chồng khiến số phiên bản nhảy 11 lần trong 4,5 giờ và một bản bị dựng chồng hai lượt. Đây là sự cố CI/CD chứ không phải Kafka, nhưng minh hoạ cùng một quy luật thứ tự như ở Mục 3: khi nhiều thao tác đổi trạng thái của <em>cùng một đối tượng</em> không bị ép đi tuần tự qua cùng một làn/key, chúng sẽ đua nhau và làm hỏng trạng thái cuối. (Xem thêm bài toán thứ tự ở hàng đợi việc tại <a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">Queues &amp; Background Jobs 3.4</a>.)</p></div>

<p><strong>Nếu… thì sao?</strong></p>
<ul>
  <li><strong>Nếu topic có 3 partition nhưng bạn bật tới 5 consumer trong cùng một nhóm?</strong> 2 consumer thừa sẽ ngồi chơi không có việc làm, vì mỗi partition chỉ được giao cho tối đa một consumer trong cùng một nhóm (xem <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>).</li>
  <li><strong>Nếu cả nhóm consumer tắt hẳn 10 ngày trong khi topic chỉ giữ dữ liệu mặc định 7 ngày (<code>log.retention.hours=168</code>)?</strong> Có tới hai cơ chế hết hạn đều dẫn tới <code>auto.offset.reset</code>: (1) <strong>retention dữ liệu</strong> xoá các segment quá 7 ngày, đẩy <code>logStartOffset</code> vượt qua <code>committedOffset</code> nên vị trí cũ không còn trên đĩa; và (2) <strong>retention offset</strong> tự xoá luôn offset đã commit của nhóm không còn consumer nào hoạt động sau <code>offsets.retention.minutes=10080</code> (mặc định cũng là 7 ngày) — tức ngay cả khi dữ liệu topic giữ lâu hơn, Kafka cũng quên nhóm từng đọc tới đâu. Ở cả hai trường hợp, khi consumer bật lại, Kafka áp chính sách <code>auto.offset.reset</code> (mặc định <code>latest</code>, hoặc <code>earliest</code> nếu cấu hình — xem <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>), còn dữ liệu đã bị retention xoá thì không lấy lại từ Kafka được nữa.</li>
  <li><strong>Nếu bạn chọn <code>key = userId</code> mà có một tài khoản bot hoặc admin phát sinh lưu lượng áp đảo?</strong> Toàn bộ sự kiện của tài khoản đó đổ dồn vào đúng một partition (<em>hot partition</em> — phân vùng nóng), làm lag ở riêng partition đó tăng vọt dù các partition còn lại đang rảnh (học cách xử lý ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>).</li>
</ul>

<p><strong>Góc kẻ xấu — topic và key bị lợi dụng thế nào và cách phòng:</strong></p>
<ul>
  <li><strong>Tấn công làm nghẽn một partition (Hot-Partition DoS):</strong> Nếu API cho phép phía client tự truyền trực tiếp chuỗi làm partition key hoặc không giới hạn tốc độ (rate limit) theo từng tài khoản trước khi đẩy vào Kafka, kẻ xấu có thể xả hàng loạt yêu cầu mang cùng một key để đánh sập thông lượng của đúng một partition. Mọi người dùng bình thường không may băm trúng partition đó đều bị kéo trễ theo. <em>Cách phòng:</em> tuyệt đối không nhận partition key thô từ client; đặt rate limit theo đối tượng ngay tại cửa API trước khi ghi Kafka, và đặt cảnh báo lag <strong>theo từng partition</strong> thay vì chỉ nhìn trung bình cả topic.</li>
  <li><strong>Bơm tạo topic rác (Topic Sprawl):</strong> Nếu dịch vụ lỡ ghép chuỗi đầu vào chưa kiểm duyệt (ví dụ mã tenant từ header HTTP) thành tên topic trong khi broker bật <code>auto.create.topics.enable=true</code>, kẻ xấu có thể ép cụm tạo ra hàng nghìn topic/partition rác, làm cạn số file descriptor và phình bộ nhớ metadata của controller. <em>Cách phòng:</em> luôn tắt <code>auto.create.topics.enable=false</code> trên staging và production, chỉ ghi vào danh sách tên topic cố định, và khoá quyền tạo topic bằng ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Tắt tự tạo topic và quản lý topic bằng mã (GitOps / Terraform):</strong> Môi trường production luôn đặt <code>auto.create.topics.enable=false</code>. Mọi topic mới (tên, số partition, <code>retention.ms</code>, replication factor, đội sở hữu) đều được khai báo trong kho mã hạ tầng và có Pull Request review — không bấm tay tạo trực tiếp trên giao diện web.</li>
  <li><strong>Quy ước đặt tên theo miền và gắn chủ sở hữu rõ ràng:</strong> Tên topic thống nhất theo mẫu như <code>&lt;miền&gt;.&lt;thực-thể&gt;.&lt;loại&gt;</code> (ví dụ <code>labflow.bookings.events</code>); mỗi topic có một đội chịu trách nhiệm (owner) và tài liệu hợp đồng sự kiện ghi rõ dùng trường nào làm <code>key</code>.</li>
  <li><strong>Tính số partition có dự phòng; cần đổi cấu trúc thì chuyển sang topic mới:</strong> Vì không thể giảm partition và việc tăng partition làm đảo ánh xạ <code>hash(key) % N</code>, đội kỹ thuật ước tính số partition đủ dùng cho tầm nhìn tăng trưởng ngay từ lúc tạo. Khi một topic nhạy cảm thứ tự buộc phải tăng số partition, nhiều đội chọn tạo topic phiên bản mới (<code>labflow.bookings.v2</code>) rồi chuyển dịch dần thay vì sửa nóng.</li>
  <li><strong>Giám sát lag từng partition và test với &gt; 1 partition trong CI:</strong> Bảng điều khiển theo dõi <code>(group, topic, partition)</code> và nhịp tăng offset (xem <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>). Trong CI dùng Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>), đội luôn tạo topic test với ít nhất 3 partition — vì test trên 1 partition sẽ che giấu hoàn toàn lỗi quên truyền key làm vỡ thứ tự cho tới tận khi lên production.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Topic, partition và offset khác nhau thế nào? Vì sao Kafka không dùng luôn một nhật ký duy nhất cho cả topic?"</strong><br>
  <em>Trả lời mẫu:</em> Topic là tên phân loại logic cho một dòng sự kiện, được chia thành một hoặc nhiều partition (nhật ký chỉ ghi thêm độc lập); mỗi bản ghi trong partition được gán một số offset tăng dần từ 0. Chia thành nhiều partition giúp Kafka rải tải ghi/lưu trữ qua nhiều broker và cho phép nhiều consumer trong cùng nhóm đọc song song.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Trong cùng một topic có thể có hai bản ghi cùng mang offset 0 không?" — Có, miễn chúng nằm ở hai partition khác nhau (P0 offset 0 và P1 offset 0); offset chỉ duy nhất theo cặp <code>(topic, partition)</code>.<br>
  <em>Lỗi hay gặp:</em> Nói nhầm "topic là hàng đợi, đọc xong tin sẽ biến mất" — trên Kafka bản ghi vẫn còn trên đĩa tới khi hết hạn retention.</li>

  <li><strong>Fresher / 1 năm — "Kafka có đảm bảo thứ tự toàn cục trong một topic không? Làm sao giữ thứ tự cho từng đơn hàng mà vẫn xử lý song song?"</strong><br>
  <em>Trả lời mẫu:</em> Không, Kafka chỉ đảm bảo thứ tự FIFO nghiêm ngặt <em>bên trong từng partition</em>. Để giữ thứ tự theo đơn hàng mà vẫn chạy song song, ta gắn <code>orderId</code> (hoặc <code>bookingId</code>) làm <code>key</code> của bản ghi để mọi sự kiện của cùng một đơn luôn đi vào chung một partition, còn các đơn khác nhau trải ra nhiều partition.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Nếu sau này bạn tăng topic đó từ 3 lên 6 partition thì thứ tự bị ảnh hưởng thế nào?" — Kết quả băm <code>hash(key) % N</code> đổi với phần lớn key, nên sự kiện mới của đơn đang xử lý có thể nhảy sang partition khác trong lúc sự kiện cũ vẫn nằm ở partition cũ, làm vỡ thứ tự.<br>
  <em>Lỗi hay gặp:</em> Trả lời "chỉ cần sắp xếp lại theo timestamp ở consumer" — đồng hồ giữa các máy producer có thể lệch và việc chờ tin đến muộn phá hỏng độ trễ nếu không thiết kế cửa sổ thời gian rõ ràng.</li>

  <li><strong>1–2 năm — "Nếu <code>CURRENT-OFFSET</code> là 50 và <code>LOG-END-OFFSET</code> là 50 thì còn bao nhiêu bản ghi chưa đọc? Và khi retention xoá bản ghi cũ thì offset có quay về 0 không?"</strong><br>
  <em>Trả lời mẫu:</em> Còn 0 bản ghi (<code>lag = 50 - 50 = 0</code>), vì committed offset lưu vị trí bản ghi <em>kế tiếp</em> sẽ đọc (từ 0 đến 49 đã xử lý xong). Khi retention cắt bỏ các đoạn cũ, <code>logStartOffset</code> tăng lên, offset các bản ghi còn lại giữ nguyên và bản ghi mới tiếp tục tăng — offset không bao giờ reset về 0.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Nếu cả nhóm consumer sập lâu hơn thời gian retention, lúc bật lại thì chuyện gì xảy ra?" — Hoặc offset đã commit bị nhỏ hơn <code>logStartOffset</code> (dữ liệu hết hạn), hoặc với nhóm rỗng thì chính offset đã commit cũng bị xoá sau <code>offsets.retention.minutes=10080</code> (7 ngày); cả hai trường hợp đều khiến Kafka áp chính sách <code>auto.offset.reset</code> (mặc định <code>latest</code>, hoặc <code>earliest</code>), phần dữ liệu đã xoá không lấy lại từ Kafka được nữa.<br>
  <em>Lỗi hay gặp:</em> Nhầm committed offset là "bản ghi cuối vừa đọc xong" (lệch 1) hoặc nghĩ Kafka đánh số lại từ 0 sau khi dọn dữ liệu cũ.</li>

  <li><strong>3+ năm / Senior — "Consumer group đọc topic 6 partition có tổng lag đang tăng dần, nhưng liveness probe của Kubernetes vẫn báo mọi pod đều khoẻ. Bạn điều tra theo thứ tự nào?"</strong><br>
  <em>Trả lời mẫu:</em> Trước tiên xem lag <em>theo từng partition</em> (không chỉ nhìn tổng lag) qua <code>kafka-consumer-groups.sh --describe</code> hoặc biểu đồ Prometheus để biết cả 6 partition cùng chậm hay chỉ 1 partition bị kẹt (hot key, bản ghi độc/poison pill hoặc deadlock). So sánh <code>CURRENT-OFFSET</code> ở hai thời điểm cách nhau: còn kết nối TCP tới broker không đồng nghĩa consumer đang tiến offset.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Bạn cải tiến kiểm tra sức khoẻ thế nào để tự phát hiện lỗi này?" — Áp cách Cloudflare công bố năm 2023: đánh giá liveness dựa trên việc committed offset có thật sự tiến lên khi lag &gt; 0 hay không để Kubernetes tự khởi động lại consumer bị kẹt.<br>
  <em>Lỗi hay gặp:</em> Vội tăng số pod vượt quá 6 (consumer thừa chỉ ngồi chơi vì số consumer vượt số partition) hoặc vội tăng số partition trên topic đang cần giữ thứ tự theo key.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/kafka-1-1-topic-partition/01-mo-phong-mini-log.mjs</code>, sau đó chạy lại với biến môi trường <code>NUM_PARTITIONS=5 node chay/kafka-1-1-topic-partition/01-mo-phong-mini-log.mjs</code>. Quan sát 9 sự kiện LabFlow phân tán qua 5 partition, kiểm chứng mỗi partition đều đánh số từ <code>0</code> và khi retention cắt đầu log thì <code>logStartOffset</code> tăng lên chứ offset không quay về 0.</li>
    <li>Chạy <code>node chay/kafka-1-1-topic-partition/02-mo-phong-vo-thu-tu.mjs</code> rồi thử tăng quy mô: <code>TOTAL_BOOKINGS=50 node chay/kafka-1-1-topic-partition/02-mo-phong-vo-thu-tu.mjs</code>. So sánh số đơn bị vỡ trạng thái ở Kịch bản A (không key), Kịch bản B (có key, 3 partition cố định) và Kịch bản C (có key, tăng 3 → 5 partition giữa chừng).</li>
    <li>Mở <code>chay/kafka-1-1-topic-partition/03-mo-phong-truc-offset-lag.mjs</code>, sửa con trỏ của <code>warehouse-sync</code> ở thời điểm T2 sao cho P2 nhích từ <code>12</code> lên <code>27</code> (đọc kịp 15 bản ghi mới), chạy lại và quan sát trạng thái chuyển từ <code>KẸT</code> sang <code>BÌNH THƯỜNG</code> dù lag vẫn đang là 28.</li>
    <li><em>Tuỳ chọn (nếu bạn đã dựng broker ở Bài 0.2):</em> chạy hai lệnh <code>kafka-topics.sh --create</code> và <code>--describe</code> ở Mục 2 trên Docker máy mình và kiểm chứng <code>PartitionCount: 3</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bạn thấy số đơn vỡ ở Kịch bản B của Demo 2 là <code>0/50</code>, trong khi Kịch bản A và C đều có đơn vỡ &gt; 0, và đổi thành công trạng thái cảnh báo của P2 trong Demo 3 bằng cách cho committed offset tiến lên.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Append-Only Log (Nhật ký chỉ ghi thêm)</span><span class="v">Cấu trúc dữ liệu bất biến chỉ cho nối bản ghi mới vào cuối, không sửa đè bản ghi cũ.</span></div>
  <div class="kv"><span class="k">Topic (Chủ đề)</span><span class="v">Tên luồng sự kiện logic trong Kafka (vd <code>labflow.bookings</code>), được tách thành một hoặc nhiều partition.</span></div>
  <div class="kv"><span class="k">Partition (Phân vùng)</span><span class="v">Một nhật ký chỉ ghi thêm có thứ tự bên trong topic; đơn vị cơ bản của chạy song song và đảm bảo thứ tự.</span></div>
  <div class="kv"><span class="k">Record Key (Khoá bản ghi)</span><span class="v">Trường tuỳ chọn giúp định tuyến các sự kiện cùng thực thể (vd cùng <code>bookingId</code>) vào đúng một partition.</span></div>
  <div class="kv"><span class="k">Offset (Vị trí dòng)</span><span class="v">Số nguyên 64-bit tăng đơn điệu định danh vị trí một bản ghi bên trong một partition cụ thể; không bao giờ reset về 0.</span></div>
  <div class="kv"><span class="k">Committed Offset (Offset đã ghi nhận)</span><span class="v">Vị trí bản ghi <em>kế tiếp</em> một consumer group sẽ đọc trên một partition, lưu trong <code>__consumer_offsets</code>.</span></div>
  <div class="kv"><span class="k">Log-End-Offset / LEO (Mốc cuối log)</span><span class="v">Offset sẽ được cấp cho bản ghi tiếp theo vừa nối vào leader của partition.</span></div>
  <div class="kv"><span class="k">Consumer Lag (Độ trễ tiêu thụ)</span><span class="v">Hiệu số <code>Log-End-Offset − Committed Offset</code> — số bản ghi một consumer group đang đọc chậm hơn đầu ghi trên một partition.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một <strong>topic</strong> trong Kafka được xẻ thành nhiều <strong>partition</strong> để chia tải ghi/lưu trữ trên nhiều broker và cho phép nhiều consumer cùng nhóm đọc song song.</li>
  <li>Mỗi partition là một <strong>nhật ký chỉ ghi thêm</strong> độc lập: đọc không xoá dữ liệu, nhiều consumer group có thể đọc cùng một dòng sự kiện ở tốc độ khác nhau và tua lại khi cần.</li>
  <li>Kafka <strong>chỉ đảm bảo thứ tự FIFO bên trong một partition</strong> — hãy gắn mã thực thể làm <code>key</code> để giữ thứ tự cho từng đối tượng mà vẫn chạy song song giữa các đối tượng khác nhau.</li>
  <li>Không thể giảm số partition của topic đã tạo, và tăng số partition làm đổi ánh xạ <code>hash(key) % N</code> cho sự kiện mới ⇒ dễ phá thứ tự của các thực thể đang chạy dở.</li>
  <li><strong>Offset</strong> chỉ có nghĩa kèm cặp <code>(topic, partition)</code>; committed offset lưu bản ghi <em>kế tiếp</em> sẽ đọc, còn retention chỉ nâng <code>logStartOffset</code> chứ không bao giờ đưa offset về 0.</li>
  <li>Luôn đo <code>Lag = LEO − Committed Offset</code> và theo dõi tiến triển offset <strong>trên từng partition</strong> — một kết nối broker còn sống vẫn có thể giấu một partition kẹt cứng.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Nguồn gốc cho kiến trúc topic, partition, offset và bảng giá trị cấu hình mặc định Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Hướng dẫn Apache Kafka</span><span class="lc-sub">Tài liệu trực quan về mô hình topic, partition, offset và các mẫu kiến trúc luồng sự kiện.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare (2023): Tự khởi động lại consumer Kafka kẹt</span><span class="lc-sub">Cách Cloudflare thay kiểm tra kết nối bằng kiểm tra tiến triển offset/lag trên Kubernetes.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare (2022): Xử lý 1 nghìn tỉ tin nhắn bằng Apache Kafka</span><span class="lc-sub">8 năm vận hành Kafka production và kỷ luật mỗi topic một kiểu thông điệp Protobuf của Cloudflare.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.2 — Brokers, clusters and the controller|||1.2 — Broker, cụm và controller",
      slug: "kafka-1-2-broker-cluster",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu cách cụm nhiều broker rải tải bằng leader/follower theo từng partition, cách Active Controller xử lý failover bằng leader epoch, và vì sao KRaft thay thế hoàn toàn ZooKeeper ở Kafka 4.x.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · Core concepts</span>
<h2>A Kafka cluster spreads leaders across every broker, and KRaft elects its own controller without ZooKeeper</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a>, you saw how a topic splits into independent append-only partitions with monotonically increasing offsets. Now zoom out to the machines holding those partitions: how multiple <strong>brokers</strong> form a <strong>cluster</strong>, why leadership belongs to each <em>partition</em> rather than to one master server, how the <strong>Active Controller</strong> orchestrates failover with leader epochs, and why <strong>KRaft</strong> replaced ZooKeeper completely in Apache Kafka 4.x. By the end of this lesson, you will run three Node.js cluster simulations and read a real 3-node Kafka 4.4.0 Docker Compose topology with confidence.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4 — Cluster: 16,384 slots and their cost</a> and <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1 — Your first Compose file</a>: you already know the general idea of spreading shards across multiple nodes and writing multi-service Docker Compose files. This lesson does not repeat Redis slot sharding or Docker Compose YAML basics — it goes straight into Apache Kafka's multi-broker architecture: cluster metadata discovery, per-partition leader/follower load distribution, controller failover, and KRaft quorum consensus.</p></div>

<h3>1. Brokers and multi-broker clusters — why production never runs a single node</h3>
<p>A <strong>broker</strong> is a single Kafka server process (JVM process on a VM, physical host, or container) with a unique integer identifier called <code>node.id</code>. Its job is concrete: accept produce requests from producers, append records to partition log files on its local disk, replicate records between peers, and serve fetch requests from consumers. A <strong>cluster</strong> is a group of brokers working together under one shared <code>CLUSTER_ID</code> so they look like a single event backbone to applications.</p>
<p>Picture a chain of three regional archive warehouses (<code>B1</code>, <code>B2</code>, <code>B3</code>) instead of one cramped storeroom. Each warehouse keeps the master copy of some logbooks and backup copies of others. At the front desk of <em>any</em> warehouse sits an identical up-to-date directory telling visitors exactly which warehouse holds the master copy of each book.</p>
<p>Running a single broker on your laptop (like <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>) is great for learning, but production systems almost always run at least <strong>three brokers</strong> for three hard operational reasons:</p>
<ul>
  <li><strong>No single point of failure (SPOF):</strong> If one machine's disk dies or a cloud availability zone loses power, the remaining brokers continue serving writes and reads from replicated partitions.</li>
  <li><strong>Horizontal capacity:</strong> One server has a ceiling on disk space, disk I/O, network bandwidth, and RAM (page cache). Adding brokers lets you spread partitions across more disks and network cards.</li>
  <li><strong>Zero-downtime rolling upgrades:</strong> With multiple brokers, engineers can drain leadership off Broker 1, restart and upgrade it, wait for it to catch up, and move to Broker 2 without taking the whole platform offline (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a>).</li>
</ul>

<p>How does a Node.js or Spring Boot service know which broker holds Partition 4 of <code>labflow.bookings</code>? Through <strong>Metadata Discovery</strong>. Every broker in a Kafka cluster caches the complete cluster metadata map (topics, partitions, current leaders, replicas, and broker addresses). A client only needs a list of seed addresses — <code>bootstrap.servers</code> — to open an initial connection to <em>any</em> reachable broker:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Connect to any bootstrap broker</span><span class="lz-d">The client tries the seed list (for example <code>kafka-1:9092, kafka-2:9092, kafka-3:9092</code>) until one broker answers.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Fetch Cluster Metadata</span><span class="lz-d">The answering broker returns the full map: which broker is currently the leader for P0, P1, P2, P3, P4, P5, and each broker's advertised address.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Talk directly to each Leader</span><span class="lz-d">The client opens direct TCP connections to the leader broker of each target partition — the bootstrap broker does <em>not</em> proxy data.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Refresh automatically on change</span><span class="lz-d">When a leader moves or a broker drops, the broker replies with a metadata error and the client immediately refreshes its cached map.</span></div>
</div>

<p>Because every broker knows the full map, <code>bootstrap.servers</code> is only an entry phonebook, not a load balancer sitting in the data path. (Remember from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> that the addresses returned in Step 2 come from <code>advertised.listeners</code>.)</p>

<h3>2. Partition leaders and followers — and Demo 1 on load spread and leader skew</h3>
<p>Beginners coming from relational databases often carry a dangerous mental model: they imagine one "Primary Broker" handling all writes for the whole cluster while two "Standby Brokers" sit idle copying data. <strong>Kafka does NOT work that way.</strong></p>
<p>In Kafka, the <strong>Leader</strong> and <strong>Follower</strong> roles are assigned <strong>per partition</strong>, never per machine. Take the LabFlow topic <code>labflow.bookings</code> with 6 partitions and <code>replication.factor=3</code> across brokers <code>B1</code>, <code>B2</code>, and <code>B3</code>:</p>

<table>
  <thead>
    <tr>
      <th>Partition</th>
      <th>Leader (handles writes &amp; default reads)</th>
      <th>Followers (pull-replicate from leader)</th>
      <th>Preferred Leader</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>P0</code></td>
      <td><strong>B1</strong></td>
      <td>B2, B3</td>
      <td>B1</td>
    </tr>
    <tr>
      <td><code>P1</code></td>
      <td><strong>B2</strong></td>
      <td>B3, B1</td>
      <td>B2</td>
    </tr>
    <tr>
      <td><code>P2</code></td>
      <td><strong>B3</strong></td>
      <td>B1, B2</td>
      <td>B3</td>
    </tr>
    <tr>
      <td><code>P3</code></td>
      <td><strong>B1</strong></td>
      <td>B3, B2</td>
      <td>B1</td>
    </tr>
    <tr>
      <td><code>P4</code></td>
      <td><strong>B2</strong></td>
      <td>B1, B3</td>
      <td>B2</td>
    </tr>
    <tr>
      <td><code>P5</code></td>
      <td><strong>B3</strong></td>
      <td>B2, B1</td>
      <td>B3</td>
    </tr>
  </tbody>
</table>

<p>Read that table horizontally and vertically: every broker is simultaneously a <strong>Leader</strong> for 2 partitions and a <strong>Follower</strong> for 4 other partitions. Here are the three routing rules that govern every byte moving through the cluster:</p>
<ol>
  <li><strong>All writes go to the partition Leader:</strong> A producer sending a record for <code>P1</code> sends it directly to <code>B2</code>. Only the leader assigns the next 64-bit offset and appends to its local log.</li>
  <li><strong>Followers pull from the Leader:</strong> Followers do not receive records directly from producers. Instead, each follower acts like an internal consumer sending continuous <code>Fetch</code> requests to the partition's leader to copy new records in exact offset order. (How Kafka tracks which followers are caught up — the In-Sync Replicas or ISR set — and how <code>min.insync.replicas</code> protects durability are the main topics of <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>.)</li>
  <li><strong>Consumers read from the Leader by default:</strong> This guarantees every consumer sees a consistent view up to the committed watermark. Since Apache Kafka 2.4 (KIP-392), multi-zone deployments can optionally enable <em>Follower Fetching</em> so a consumer reads from a follower in the same availability zone to reduce cross-zone network traffic.</li>
</ol>

<p><strong>How things break when leadership becomes unbalanced (Leader Skew):</strong> Notice the rightmost column — <strong>Preferred Leader</strong> (the first replica listed in a partition's replica assignment). During normal operation, Kafka aims to keep each partition led by its preferred leader so traffic splits evenly across brokers. If <code>B2</code> and <code>B3</code> restart during maintenance or an outage, their leadership temporarily moves to <code>B1</code>. If automatic preferred-leader rebalancing is disabled or neglected (see <code>auto.leader.rebalance.enable</code> in the official Kafka configuration docs), <code>B1</code> stays stuck holding almost every leader — burning CPU and network while <code>B3</code> sits idle.</p>

<p>Run Demo 1 (<code>chay/kafka-1-2-broker-cluster/01-mo-phong-cum-leader-routing.mjs</code>) to watch three things with real counters: (1) even load distribution across 3 brokers, (2) severe hotspot distortion under leader skew, and (3) what happens when a client lists only a single <code>bootstrap.servers</code> entry while that broker is under maintenance. This is a pure Node.js <strong>simulation</strong> of Kafka's cluster routing model (not a real Kafka broker):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-1-2-broker-cluster/01-mo-phong-cum-leader-routing.mjs</span>
fetchMetadata(bootstrapIds) {
  for (const id of bootstrapIds) {
    const b = this.brokers.get(id);
    if (b &amp;&amp; b.alive) {
      return {
        answeredBy: &#96;B&#36;{b.nodeId} (&#36;{b.host})&#96;,
        partitions: this.partitionPlan.map((p) =&gt; ({
          partition: p.partition,
          leader: p.leader,
          leaderHost: this.brokers.get(p.leader).host,
          replicas: [...p.replicas],
        })),
      };
    }
  }
  throw new Error(&#96;Cannot reach any bootstrap broker in [&#36;{bootstrapIds.map((i) =&gt; &#96;B&#36;{i}&#96;).join(', ')}]&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/kafka-1-2-broker-cluster/01-mo-phong-cum-leader-routing.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Cụm 3 Broker, Metadata Discovery &amp; Lệch Leader (Leader Skew) ===

1) Kịch bản CÂN BẰNG (mỗi broker giữ 2/6 leader, replication.factor=3):
   Metadata trả lời bởi: B1 (kafka-1:9092)
   P0: Leader=B1 (kafka-1:9092) | Followers=[B2,B3]
   P1: Leader=B2 (kafka-2:9092) | Followers=[B3,B1]
   P2: Leader=B3 (kafka-3:9092) | Followers=[B1,B2]
   P3: Leader=B1 (kafka-1:9092) | Followers=[B3,B2]
   P4: Leader=B2 (kafka-2:9092) | Followers=[B1,B3]
   P5: Leader=B3 (kafka-3:9092) | Followers=[B2,B1]
   Phân bố tải ghi sau 600 sự kiện LabFlow:
   - B1: giữ 2/6 leader | nhận ghi=200 (33.3%) | phục vụ follower fetch=400
   - B2: giữ 2/6 leader | nhận ghi=200 (33.3%) | phục vụ follower fetch=400
   - B3: giữ 2/6 leader | nhận ghi=200 (33.3%) | phục vụ follower fetch=400

2) Kịch bản LỆCH LEADER (sau sự cố không cân bằng lại: B1 ôm 5/6 leader, B3 ôm 0):
   Metadata trả lời bởi: B1 (kafka-1:9092)
   P0: Leader=B1 (kafka-1:9092) | Followers=[B2,B3]
   P1: Leader=B1 (kafka-1:9092) | Followers=[B2,B3]
   P2: Leader=B1 (kafka-1:9092) | Followers=[B3,B2]
   P3: Leader=B1 (kafka-1:9092) | Followers=[B3,B2]
   P4: Leader=B1 (kafka-1:9092) | Followers=[B2,B3]
   P5: Leader=B2 (kafka-2:9092) | Followers=[B1,B3]
   Phân bố tải ghi sau 600 sự kiện LabFlow:
   - B1: giữ 5/6 leader | nhận ghi=500 (83.3%) | phục vụ follower fetch=1000
   - B2: giữ 1/6 leader | nhận ghi=100 (16.7%) | phục vụ follower fetch=200
   - B3: giữ 0/6 leader | nhận ghi=0 (0.0%) | phục vụ follower fetch=0

3) Kiểm chứng cấu hình bootstrap.servers khi B1 đang bảo trì (tắt):
   Client A (chỉ khai báo 1 bootstrap: [B1]) -&gt; THẤT BẠI (Không kết nối được bootstrap nào trong [B1])
   Client B (khai báo đủ 3 bootstrap: [B1, B2, B3]) -&gt; THÀNH CÔNG (lấy metadata qua B2 (kafka-2:9092), thấy 6 partition)</div>

<p>Look closely at those numbers (run on the authoring machine: macOS arm64, Node v26.8.1 — your machine will produce the exact same counts because the keys and hash function are deterministic):</p>
<ul>
  <li>In the balanced topology, each broker handles <strong>200 writes (33.3%)</strong> and serves <strong>400 follower fetches</strong> (2 followers × 200 records).</li>
  <li>Under leader skew, <code>B1</code> absorbs <strong>500 writes (83.3%)</strong> plus <strong>1,000 follower fetches</strong>, while <code>B3</code> sits at <strong>0 writes (0.0%)</strong> — even though all three servers are online and billed identically!</li>
  <li>When <code>B1</code> shuts down for a routine OS patch, <strong>Client A</strong> (configured with a single bootstrap host) fails to start completely, while <strong>Client B</strong> falls back to <code>B2</code> seamlessly and discovers all 6 partitions.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — configuring only one broker in <code>bootstrap.servers</code> (or thinking one broker is "the master").</strong> Putting a single address like <code>kafka-1:9092</code> works fine during normal weeks — until the exact night SRE reboots <code>kafka-1</code> for a security update and your newly deployed pod crashes in a loop because it cannot fetch initial metadata, even though <code>kafka-2</code> and <code>kafka-3</code> are completely healthy. Always pass at least 2–3 broker addresses (or a DNS name resolving to multiple healthy brokers) in <code>bootstrap.servers</code>, and monitor leader distribution across brokers after every restart.</p></div>

<h3>3. Who the controller is — and Demo 2 on failover, leader epoch, and fencing zombie leaders</h3>
<div class="callout ok"><p><strong>Three terms to know before Demo 2 (one sentence each):</strong></p>
<ul>
  <li><strong>ISR (In-Sync Replicas):</strong> The set of partition replicas (the leader plus followers) currently caught up with the leader's log — only replicas in the ISR can be elected as the next leader (covered in depth in <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>).</li>
  <li><strong>Leader Epoch:</strong> A monotonically increasing integer (<code>0, 1, 2, …</code>) incremented by the controller every time a partition changes leader, identifying which leadership term is current.</li>
  <li><strong>Session timeout (heartbeat timeout):</strong> The maximum silence window a broker is allowed without sending a heartbeat before the Active Controller declares it fenced (dead/isolated).</li>
</ul></div>

<p>If <code>B2</code> suddenly crashes at 2 AM, who decides whether <code>B1</code> or <code>B3</code> becomes the new leader for <code>P1</code> and <code>P4</code>? If every broker tried to guess on its own, <code>B1</code> and <code>B3</code> could both declare themselves leader for <code>P1</code> and accept conflicting writes — a catastrophic condition called <strong>split-brain</strong>.</p>
<p>Kafka prevents split-brain by electing <strong>exactly one Active Controller</strong> for the entire cluster at any given time. Think of the Active Controller as the <strong>shift dispatcher</strong> of the warehouse chain: it does not carry boxes (data records) itself; instead, it maintains the single source of truth for cluster state:</p>
<ul>
  <li><strong>Broker liveness tracking:</strong> Every broker sends periodic heartbeats to the Active Controller (similar to a time-limited lease). If a broker misses heartbeats past its session timeout, the controller marks that broker <em>fenced</em> (dead/isolated).</li>
  <li><strong>Leader election for affected partitions:</strong> For every partition whose dead broker was the leader, the controller picks a new leader from the remaining <strong>ISR</strong> (replicas that are caught up with the leader's log).</li>
  <li><strong>Metadata log &amp; propagation:</strong> Every state transition — creating a topic, fencing a broker, changing a partition's leader — is appended to an internal replicated log called <code>__cluster_metadata</code>, and all brokers continuously pull updates from it so their local metadata caches stay synchronized.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Heartbeat timeout</span><span class="lz-d">Broker <code>B2</code> crashes or freezes. It stops renewing its heartbeat with the Active Controller.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Fence B2 &amp; elect new leaders</span><span class="lz-d">Active Controller fences <code>B2</code>, picks new leaders for <code>P1</code> and <code>P4</code> from remaining ISR, and increments <code>leaderEpoch</code> (<code>0 → 1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Commit to __cluster_metadata</span><span class="lz-d">The controller appends the new partition assignments to <code>__cluster_metadata</code>; surviving brokers pull the update.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Reject stale routing &amp; fence old epoch</span><span class="lz-d">Producers sending to old leader <code>B2</code> get <code>NOT_LEADER_OR_FOLLOWER</code>, refresh metadata, and retry at <code>B3</code>/<code>B1</code>; follower <code>Fetch</code> and replication requests carrying old <code>epoch=0</code> are rejected with <code>FENCED_LEADER_EPOCH</code>.</span></div>
</div>

<p><strong>Why <code>leaderEpoch</code> matters so much (and how Kafka actually splits the safety checks):</strong> In real distributed systems, a broker does not always die cleanly with power off. Sometimes it suffers a long JVM garbage-collection pause or a brief network cut: the controller already fired it and promoted <code>B3</code> to <code>epoch=1</code>, but <code>B2</code> wakes up a few seconds later still thinking it is the leader at <code>epoch=0</code> (a <strong>zombie leader</strong>). Here is how Kafka blocks bad writes across two distinct layers:</p>
<ul>
  <li><strong>Producer routing layer (<code>NOT_LEADER_OR_FOLLOWER</code>):</strong> A Kafka <code>Produce</code> request does <em>not</em> carry a <code>leaderEpoch</code>. When a producer with a stale metadata cache sends a write to the demoted broker <code>B2</code>, it receives <code>NOT_LEADER_OR_FOLLOWER</code>, refreshes cluster metadata, and retries directly against the new leader.</li>
  <li><strong>Replication &amp; ISR commit layer (<code>leaderEpoch</code> + <code>acks=all</code>):</strong> The <code>leaderEpoch</code> acts as a <strong>fencing token (monotonically increasing term number)</strong> checked by followers and brokers in <code>Fetch</code> and inter-broker replication requests — any request carrying an outdated epoch is rejected with <code>FENCED_LEADER_EPOCH</code>. Moreover, even if a zombie leader briefly writes a record locally before learning it was demoted, that record can only commit when acknowledged by the required ISR (<code>acks=all</code>, covered in <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>), and <code>B2</code> truncates any uncommitted divergence using <code>leaderEpoch</code> once it rejoins.</li>
</ul>

<p>Run Demo 2 (<code>chay/kafka-1-2-broker-cluster/02-mo-phong-controller-failover.mjs</code>) to watch the Active Controller handle a crash of <code>B2</code>, bump <code>leaderEpoch</code>, reject stale writes, and let producers reroute without losing a record. <em>(Note: for clarity, this simulation merges those two checking layers — producer routing rejection and broker/follower <code>leaderEpoch</code> fencing — into a single method.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-1-2-broker-cluster/02-mo-phong-controller-failover.mjs</span>
<span class="tok-comment">// Note: simulation merges two layers into one check:</span>
<span class="tok-comment">// 1) Stale Produce requests (no epoch) receive NOT_LEADER_OR_FOLLOWER.</span>
<span class="tok-comment">// 2) Follower Fetch/replication checks leaderEpoch (FENCED_LEADER_EPOCH); commit requires ISR (acks=all).</span>
writeWithEpochCheck(partitionId, targetBrokerId, expectedEpoch, key, value) {
  const p = this.partitions[partitionId];
  if (targetBrokerId !== p.leader || expectedEpoch &lt; p.leaderEpoch) {
    this.stats.zombieWritesRejected += 1;
    return {
      ok: false,
      error: &#96;NOT_LEADER_OR_FOLLOWER (Produce tới B&#36;{targetBrokerId}, cụm đang ở Leader=B&#36;{p.leader} epoch=&#36;{p.leaderEpoch}; Fetch/replication mang epoch=&#36;{expectedEpoch} cũ bị chặn bằng FENCED_LEADER_EPOCH)&#96;,
    };
  }
  const offset = p.records.length;
  p.records.push({ offset, epoch: p.leaderEpoch, key, value });
  this.stats.writesOk += 1;
  return { ok: true, offset, leader: p.leader, epoch: p.leaderEpoch };
}</code></pre>
<pre><code class="language-bash">node chay/kafka-1-2-broker-cluster/02-mo-phong-controller-failover.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Controller Failover, Leader Epoch &amp; Chặn Zombie Leader ===

1) Trạng thái ban đầu (Active Controller = B1, 6 partition, replication.factor=3):
   P0: Leader=B1 | epoch=0 | ISR=[B1,B2,B3]
   P1: Leader=B2 | epoch=0 | ISR=[B2,B3,B1]
   P2: Leader=B3 | epoch=0 | ISR=[B3,B1,B2]
   P3: Leader=B1 | epoch=0 | ISR=[B1,B3,B2]
   P4: Leader=B2 | epoch=0 | ISR=[B2,B1,B3]
   P5: Leader=B3 | epoch=0 | ISR=[B3,B2,B1]
   Đã ghi 6 bản ghi mở đầu vào các leader ban đầu.

2) SỰ CỐ: Broker B2 mất heartbeat (sập hoặc treo mạng)!
   Nhật ký __cluster_metadata ghi nhận:
   [metaOffset=0] BROKER_FENCED broker=B2
   [metaOffset=1] P1: Leader B2 -&gt; B3 | epoch=1 | ISR=[B3,B1]
   [metaOffset=2] P4: Leader B2 -&gt; B1 | epoch=1 | ISR=[B1,B3]

3) Kiểm chứng Producer dùng cache cũ &amp; chặn Zombie Leader (mô phỏng gộp hai lớp kiểm làm một):
   Ghi P1 bằng cache cũ -&gt; TỪ CHỐI: NOT_LEADER_OR_FOLLOWER (Produce tới B2, cụm đang ở Leader=B3 epoch=1; Fetch/replication mang epoch=0 cũ bị chặn bằng FENCED_LEADER_EPOCH)
   Producer refresh metadata -&gt; ghi lại P1 tới Leader mới B3 (epoch=1) -&gt; THÀNH CÔNG offset=1
   Ghi P4 bằng cache cũ -&gt; TỪ CHỐI: NOT_LEADER_OR_FOLLOWER (Produce tới B2, cụm đang ở Leader=B1 epoch=1; Fetch/replication mang epoch=0 cũ bị chặn bằng FENCED_LEADER_EPOCH)
   Producer refresh metadata -&gt; ghi lại P4 tới Leader mới B1 (epoch=1) -&gt; THÀNH CÔNG offset=1

4) Tổng kết số đếm sau failover:
   - Số partition phải đổi leader : 2
   - Số lượt ghi vào leader cũ/zombie bị chặn : 2
   - Số lượt producer tự refresh &amp; ghi lại : 2
   - Tổng bản ghi thành công (không mất tin) : 8</div>

<p>Notice how surgical the failover is: <code>P0</code>, <code>P2</code>, <code>P3</code>, and <code>P5</code> never even changed leaders because <code>B2</code> was only a follower for them — they simply shrank their ISR to <code>[B1, B3]</code>. Only <strong>2 partitions</strong> (<code>P1</code> and <code>P4</code>) elected new leaders and bumped <code>epoch</code> from <code>0</code> to <code>1</code>. Both stale produce attempts to <code>B2</code> were rejected cleanly (<code>NOT_LEADER_OR_FOLLOWER</code>), and after refreshing metadata, the producer succeeded with <strong>8/8 records preserved</strong>.</p>

<h3>4. KRaft replacing ZooKeeper — quorum consensus and Demo 3 on the even-number trap</h3>
<p>For over a decade, Apache Kafka could not elect its own controller. It depended on an entirely separate distributed coordination system: <strong>Apache ZooKeeper</strong>. That architecture was retired in modern Kafka — and knowing <em>why</em> is one of the most common backend interview topics today.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">ZooKeeper Era (Kafka 0.7 – 3.x)</div><div class="lz-nsub">Teams had to deploy, secure, monitor, and upgrade two separate distributed clusters: Kafka brokers plus a ZooKeeper ensemble storing all cluster metadata.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">KIP-500 &amp; Early Access (Kafka 2.8)</div><div class="lz-nsub">Kafka introduced KRaft (Kafka Raft) in early preview, replacing ZooKeeper with an internal Raft consensus quorum over the <code>__cluster_metadata</code> log.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Production-Ready KRaft (Kafka 3.3)</div><div class="lz-nsub">KRaft became production-ready for new clusters, allowing dramatically faster controller failover and far higher partition counts per cluster.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">ZooKeeper Removed Completely (Kafka 4.0 → 4.4.0)</div><div class="lz-nsub">Apache Kafka 4.0.0 (released March 18, 2025) dropped ZooKeeper entirely. Current release Apache Kafka 4.4.0 (released October 22, 2026) runs exclusively in KRaft mode.</div></div></div>
</div>

<p>Compare the two architectures side by side to see why the Kafka community invested years into KIP-500:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Legacy ZooKeeper mode (removed in Kafka 4.0)</th>
      <th>KRaft mode (standard in Kafka 4.x)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Systems to operate</td>
      <td><strong>Two</strong> separate distributed clusters (Kafka + ZooKeeper), each with its own configs, TLS/auth, monitoring, and upgrades.</td>
      <td><strong>One</strong> unified system: Kafka itself manages both data and metadata.</td>
    </tr>
    <tr>
      <td>Where metadata lives</td>
      <td>Stored in ZooKeeper znodes and cached in the Kafka controller — two states that could occasionally drift out of sync.</td>
      <td>Stored as an append-only event log in Kafka's own internal topic <code>__cluster_metadata</code> — one single source of truth.</td>
    </tr>
    <tr>
      <td>Controller failover speed</td>
      <td>When the active controller died, the newly elected controller had to reload all cluster metadata from ZooKeeper from scratch — slow on large clusters with many partitions.</td>
      <td><strong>Standby Controllers</strong> continuously tail <code>__cluster_metadata</code> into RAM, so taking over as Active Controller is near-instant.</td>
    </tr>
    <tr>
      <td>Metadata propagation</td>
      <td>Controller pushed RPCs (<code>LeaderAndIsr</code>, <code>UpdateMetadata</code>) to every broker.</td>
      <td>Brokers pull delta updates from <code>__cluster_metadata</code> like normal log consumers, tracking an offset.</td>
    </tr>
    <tr>
      <td>Status in Apache Kafka 4.4.0</td>
      <td>Removed (cannot run ZooKeeper mode in 4.x).</td>
      <td>Only supported mode.</td>
    </tr>
  </tbody>
</table>

<p><strong>Dedicated vs. Combined roles in KRaft:</strong> Every node in a KRaft cluster declares its role via <code>process.roles</code>:</p>
<ul>
  <li><strong>Combined mode (<code>process.roles=broker,controller</code>):</strong> A single node acts as both broker and controller. Use this <strong>only for local dev</strong> (1 node, as in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>), learning labs, or tiny edge deployments — official Kafka documentation advises against combined mode for critical production because broker and controller compete for CPU/RAM/I/O and cannot be isolated or upgraded independently.</li>
  <li><strong>Dedicated mode (production standard):</strong> Separate <strong>3 (or 5) dedicated controller nodes</strong> (<code>process.roles=controller</code> — lightweight, no client data traffic) from <strong>N dedicated broker nodes</strong> (<code>process.roles=broker</code> — big disks, heavy client I/O). A sudden traffic spike on brokers cannot starve controller heartbeats or metadata replication, and each tier can be scaled or upgraded independently.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Clients (Node.js / Spring Boot)</span><span class="lz-v">Connect only to <code>broker</code> listeners (never directly to controller ports). Discover leaders via <code>bootstrap.servers</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Data Plane — Broker Nodes (<code>process.roles=broker</code>)</span><span class="lz-v">Hold partition leaders &amp; followers, serve produce/fetch traffic, pull metadata deltas from the Active Controller.</span></div>
  <div class="lz-layer"><span class="lz-k">Control Plane — KRaft Controller Quorum (<code>process.roles=controller</code>)</span><span class="lz-v">Odd number of voters (3 or 5): 1 <strong>Active Controller</strong> + 2 (or 4) <strong>Standby Controllers</strong> replicating <code>__cluster_metadata</code> via Raft consensus.</span></div>
  <div class="lz-layer"><span class="lz-k">Local Disk &amp; OS Page Cache</span><span class="lz-v">Stores partition segments and the metadata log sequentially on disk (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>).</span></div>
</div>

<p><strong>The math behind Quorum (and why even numbers are a trap):</strong> KRaft is based on the <strong>Raft consensus algorithm</strong> (you will study Raft internals deeply in <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-3-raft">Distributed Systems 6.3 — Raft</a> and <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-5-etcd-zk">Distributed Systems 6.5</a>). For a controller quorum of <code>N</code> voting nodes to elect an Active Controller or commit a new metadata record, a strict <strong>majority (quorum)</strong> of <code>⌊N / 2⌋ + 1</code> voters must agree. Why strict majority? Because any two majorities of the same set MUST overlap by at least one node — making it mathematically impossible for two separated network halves to elect two competing Active Controllers at the same time!</p>
<p>Watch what happens in Demo 3 (<code>chay/kafka-1-2-broker-cluster/03-mo-phong-kraft-quorum.mjs</code>) when we test <code>N = 1..5</code> voters and then kill controllers one by one:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-1-2-broker-cluster/03-mo-phong-kraft-quorum.mjs</span>
function quorumSize(n) {
  return Math.floor(n / 2) + 1;
}
<span class="tok-comment">// When active C1 dies in a 3-node quorum, C2 &amp; C3 form a 2/3 majority,</span>
<span class="tok-comment">// promote C2 to term=2 with all __cluster_metadata entries already warm in RAM.</span>
<span class="tok-comment">// When C3 also dies (only 1/3 alive &lt; quorum 2), metadata writes are refused to prevent split-brain.</span></code></pre>
<pre><code class="language-bash">node chay/kafka-1-2-broker-cluster/03-mo-phong-kraft-quorum.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: KRaft Controller Quorum &amp; Bầu Standby Controller ===

1) Thử nghiệm công thức Quorum quá bán cho N = 1..5 nút controller:
   N | Quorum cần | Chịu tối đa | Mất 1 nút | Mất 2 nút | Đánh giá
   --+------------+-------------+-----------+-----------+-----------------------------------------
   1 |     1/1    |    0 nút    | MẤT QUORUM | MẤT QUORUM | Chỉ dùng máy dev (SPOF)
   2 |     2/2    |    0 nút    | MẤT QUORUM | MẤT QUORUM | BẪY SỐ CHẴN: tốn 2 máy, chịu lỗi vẫn = 0!
   3 |     2/3    |    1 nút    | SỐNG      | MẤT QUORUM | Chuẩn production nhỏ/vừa
   4 |     3/4    |    1 nút    | SỐNG      | MẤT QUORUM | BẪY SỐ CHẴN: tốn 4 máy, chịu lỗi vẫn = 1!
   5 |     3/5    |    2 nút    | SỐNG      | SỐNG      | Production quan trọng cao (chịu 2 nút chết)

2) Mô phỏng cụm 3 KRaft Controller (C1 Active, C2 &amp; C3 Standby, quorum=2/3):
   [commit offset=0, term=1] REGISTER_BROKER B1 (acks=3/3: C1,C2,C3)
   [commit offset=1, term=1] REGISTER_BROKER B2 (acks=3/3: C1,C2,C3)
   [commit offset=2, term=1] REGISTER_BROKER B3 (acks=3/3: C1,C2,C3)
   [commit offset=3, term=1] CREATE_TOPIC labflow.bookings (6 partitions) (acks=3/3: C1,C2,C3)
   [commit offset=4, term=1] CREATE_TOPIC labflow.iot.telemetry (3 partitions) (acks=3/3: C1,C2,C3)

3) Giết Active Controller C1 (còn C2 và C3 sống = 2/3 &gt;= quorum):
   Bầu cử thành công -&gt; Active Controller mới: C2 | term=2 | phiếu=2/3 | đã có sẵn 5/5 bản ghi __cluster_metadata trong RAM (không phải nạp lại từ ZooKeeper)
   Ghi metadata mới sau failover -&gt; committed=true (offset=5, term=2, acks=2/3: C2,C3)

4) Giết tiếp Standby C3 (chỉ còn C2 sống = 1/3 &lt; quorum 2):
   Kiểm tra quorum sau khi C3 chết: Còn 1/3 nút sống &lt; quorum 2 -&gt; KHÔNG bầu được Active Controller mới
   Thử tạo topic mới khi mất quorum -&gt; committed=false | CHỈ CÓ 1/3 nút sống &lt; quorum 2 -&gt; TỪ CHỐI ghi metadata để chống split-brain</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — deploying 2 or 4 controller voters ("to save one server") or reusing a disk volume with a mismatched <code>CLUSTER_ID</code>.</strong> As Demo 3 proves mathematically, a 2-controller quorum needs <code>2/2</code> votes — losing <em>either</em> machine stops metadata changes, so paying for 2 servers actually gives you <strong>worse</strong> availability than 1 server (twice the hardware failure surface, still 0 fault tolerance)! Always use an <strong>odd number</strong> of controller voters (<strong>3</strong> to survive 1 failure, <strong>5</strong> to survive 2 failures). Second, every node in a KRaft cluster must share the exact same <code>CLUSTER_ID</code> and have a unique <code>KAFKA_NODE_ID</code>; changing <code>CLUSTER_ID</code> against an existing data volume causes the broker to refuse startup because <code>meta.properties</code> on disk does not match.</p></div>

<h3>5. Running a 3-broker KRaft cluster (Kafka 4.4.0) and configuring Node.js / Spring Boot clients</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>, you built a lightweight 1-node KRaft setup for daily coding. When you want to observe real multi-broker leadership, kill one container, and watch KRaft elect new leaders on your own machine (Mac/Windows/Linux with Docker), use the 3-node combined-mode <code>docker-compose.cluster.yml</code> below. Notice three key changes compared to 1 node: (1) each service has a distinct <code>KAFKA_NODE_ID</code> (<code>1</code>, <code>2</code>, <code>3</code>) and host port (<code>9092</code>, <code>9094</code>, <code>9096</code>); (2) all three share the same <code>CLUSTER_ID</code> and list all three voters in <code>KAFKA_CONTROLLER_QUORUM_VOTERS</code>; and (3) internal topics like <code>__consumer_offsets</code> now use replication factor <code>3</code>. <em>(This YAML and the CLI/client snippets below do not run inside this lesson — they require Docker / a running Kafka cluster on your machine; the exact routing, failover, and quorum mechanics ran in Demos 1–3 above.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.cluster.yml — 3-node Apache Kafka 4.4.0 KRaft cluster (combined mode for local lab)</span>
services:
  kafka-1:
    image: apache/kafka:4.4.0
    container_name: kafka-1
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      CLUSTER_ID: "MkU3OEVBNTcwNTJENDM2Qk"
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka-1:9093,2@kafka-2:9093,3@kafka-3:9093
      KAFKA_LISTENERS: PLAINTEXT_INTERNAL://0.0.0.0:29092,PLAINTEXT_HOST://0.0.0.0:9092,CONTROLLER://0.0.0.0:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT_INTERNAL://kafka-1:29092,PLAINTEXT_HOST://localhost:9092
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT_INTERNAL:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT_INTERNAL
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 3
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 3
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 2
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"

  kafka-2:
    image: apache/kafka:4.4.0
    container_name: kafka-2
    ports:
      - "127.0.0.1:9094:9094"
    environment:
      KAFKA_NODE_ID: 2
      KAFKA_PROCESS_ROLES: broker,controller
      CLUSTER_ID: "MkU3OEVBNTcwNTJENDM2Qk"
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka-1:9093,2@kafka-2:9093,3@kafka-3:9093
      KAFKA_LISTENERS: PLAINTEXT_INTERNAL://0.0.0.0:29092,PLAINTEXT_HOST://0.0.0.0:9094,CONTROLLER://0.0.0.0:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT_INTERNAL://kafka-2:29092,PLAINTEXT_HOST://localhost:9094
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT_INTERNAL:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT_INTERNAL
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 3
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 3
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 2
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"

  kafka-3:
    image: apache/kafka:4.4.0
    container_name: kafka-3
    ports:
      - "127.0.0.1:9096:9096"
    environment:
      KAFKA_NODE_ID: 3
      KAFKA_PROCESS_ROLES: broker,controller
      CLUSTER_ID: "MkU3OEVBNTcwNTJENDM2Qk"
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka-1:9093,2@kafka-2:9093,3@kafka-3:9093
      KAFKA_LISTENERS: PLAINTEXT_INTERNAL://0.0.0.0:29092,PLAINTEXT_HOST://0.0.0.0:9096,CONTROLLER://0.0.0.0:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT_INTERNAL://kafka-3:29092,PLAINTEXT_HOST://localhost:9096
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT_INTERNAL:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT_INTERNAL
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 3
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 3
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 2
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code></pre>

<div class="callout ok"><p><strong>Static voters vs. Dynamic Quorum (KIP-853) in Apache Kafka 4.x:</strong> The lab Compose file above uses <code>KAFKA_CONTROLLER_QUORUM_VOTERS</code> (<code>controller.quorum.voters</code> — a <strong>static voter list</strong>) for simplicity, which requires config updates and restarts to change controller membership. For production in Kafka 4.x, KRaft also supports <strong>Dynamic Quorum (KIP-853)</strong> configured via <code>controller.quorum.bootstrap.servers</code>: operators can add or replace controller voters online without restarting the whole cluster using <code>kafka-metadata-quorum.sh add-controller</code> and <code>kafka-metadata-quorum.sh remove-controller</code>.</p></div>

<p>Once the three containers are up on your machine, inspect the live KRaft controller quorum and partition leader distribution with Kafka's official CLI tools (run them on your own laptop to inspect the live fields):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Inspect the KRaft controller quorum (who is Active Controller, epoch, voters)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-metadata-quorum.sh --bootstrap-server kafka-1:29092 describe --status

<span class="tok-comment"># 2. Inspect replication lag of each controller voter</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-metadata-quorum.sh --bootstrap-server kafka-1:29092 describe --replication

<span class="tok-comment"># 3. Create labflow.bookings with 6 partitions and replication factor 3</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:29092 --create --topic labflow.bookings --partitions 6 --replication-factor 3

<span class="tok-comment"># 4. Inspect which broker leads each partition (Leader, Replicas, Isr columns)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:29092 --describe --topic labflow.bookings

<span class="tok-comment"># 5. Simulate a crash of broker 2, then re-run --describe to watch leaders move!</span>
docker stop kafka-2</code></pre>
<p>When you run those commands on your machine, <code>kafka-metadata-quorum.sh describe --status</code> prints fields including <code>ClusterId</code>, <code>LeaderId</code> (the Active Controller node ID), <code>LeaderEpoch</code>, <code>HighWatermark</code>, and <code>CurrentVoters</code>; and <code>--replication</code> displays a table with <code>NodeId</code>, <code>LogEndOffset</code>, <code>Lag</code>, and <code>State</code> (<code>Leader</code> vs. <code>Follower</code>). To help you read <code>kafka-topics.sh --describe</code> before and after <code>docker stop kafka-2</code>, here is an <strong>illustrative column diagram (not executed output — run on your local Docker cluster to observe live values)</strong>:</p>

<pre><code class="language-text">[ILLUSTRATIVE COLUMN FORMAT — not executed output]
# Before docker stop kafka-2:
Topic: labflow.bookings  Partition: 1  Leader: 2  Replicas: 2,3,1  Isr: 2,3,1
# After docker stop kafka-2:
Topic: labflow.bookings  Partition: 1  Leader: 3  Replicas: 2,3,1  Isr: 3,1</code></pre>

<table>
  <thead>
    <tr>
      <th>Column</th>
      <th>Before <code>docker stop kafka-2</code></th>
      <th>After <code>docker stop kafka-2</code></th>
      <th>How to read it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>Leader</code></td>
      <td><code>2</code></td>
      <td><code>3</code></td>
      <td>The Active Controller promoted surviving broker <code>3</code> from ISR to take over writes and default reads.</td>
    </tr>
    <tr>
      <td><code>Replicas</code></td>
      <td><code>2,3,1</code></td>
      <td><code>2,3,1</code></td>
      <td>The assigned replica list stays unchanged; the first ID (<code>2</code>) is still the <em>preferred leader</em>.</td>
    </tr>
    <tr>
      <td><code>Isr</code></td>
      <td><code>2,3,1</code></td>
      <td><code>3,1</code></td>
      <td>Broker <code>2</code> is removed from In-Sync Replicas until it comes back online and catches up.</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Quorum warning when stopping containers in this 3-node lab:</strong> Because all three containers run as controller voters in combined mode, stopping <code>kafka-2</code> leaves <strong>2/3 voters</strong> alive — still meeting the KRaft majority quorum (<code>2/3</code>), so failover and metadata operations continue working. However, if you stop <strong>one more node</strong> (leaving only <code>1/3</code> alive), the cluster loses quorum completely and cannot elect new leaders or commit metadata changes until a second controller returns.</p></div>

<p>On the application side, always provide multiple seed brokers in <code>bootstrap.servers</code> — both in Node.js (KafkaJS) and in Java / Spring Boot (<em>not run inside this lesson — requires a live cluster; verify KafkaJS maintenance activity on GitHub/npm or consider <code>@confluentinc/kafka-javascript</code> for production Node.js</em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js (KafkaJS) — pass all seed brokers, never just one</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-booking-api',
  brokers: ['localhost:9092', 'localhost:9094', 'localhost:9096'],
});</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot (application.yml) — comma-separated seed brokers</span>
spring:
  kafka:
    bootstrap-servers: localhost:9092,localhost:9094,localhost:9096</code></pre>

<h3>6. Real-world architecture, hypothetical incident scenario, and the attacker's angle</h3>
<p><strong>Real-world cluster architecture from an official engineering blog:</strong></p>
<ul>
  <li><strong>Cloudflare (July 19, 2022 — official blog <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>):</strong> Running Kafka in production since 2014 to move over one trillion inter-service messages across eight years, Cloudflare operated <strong>14 separate Kafka clusters (~330 nodes across multiple data centers)</strong>, including a <em>Messagebus</em> cluster that enforces one Protobuf message type per topic. <em>(Lesson inference — not a stated quote from Cloudflare: splitting workloads across multiple dedicated clusters rather than one mega-cluster is a common pattern at scale to limit blast radius and isolate team configurations.)</em></li>
</ul>

<div class="callout warn"><p><strong>Hypothetical incident scenario — silent Leader Skew after a rolling restart (illustrative scenario, not attributed to any named company):</strong></p>
<ul>
  <li><strong>What happens:</strong> During routine kernel patching on a 3-broker cluster (<code>B1</code>, <code>B2</code>, <code>B3</code>), an engineer restarts <code>B1</code> while <code>auto.leader.rebalance.enable=false</code> was previously set to avoid unexpected elections during business hours. All of <code>B1</code>'s partition leaders fail over to <code>B2</code> and <code>B3</code>. When <code>B1</code> comes back online, it rejoins ISR as a follower — holding <strong>0 leaders</strong> — and nobody runs manual rebalancing. Later, when <code>B3</code> also restarts for patching, almost every leader piles onto <code>B2</code> (just like the 5/1/0 skew in Demo 1). Broker health checks stay green because all 3 nodes are up, until peak traffic saturates the overloaded broker's CPU and network interface, causing p99 produce latency spikes and cascading client timeouts.</li>
  <li><strong>How to prevent &amp; fix:</strong> (1) Alert directly on <strong>leader count per broker</strong> (and per-broker CPU/network imbalance), not just broker-down or under-replicated partitions; (2) keep <code>auto.leader.rebalance.enable</code> enabled unless your operational policy forbids it; and (3) whenever automatic rebalance is off, make running preferred-leader election (<code>kafka-leader-election.sh --election-type preferred</code> — verify exact flags in official docs) and checking <code>kafka-topics.sh --describe</code> a mandatory closing step of every restart runbook.</li>
</ul></div>

<div class="note-ct"><p><strong>Real-world parallel from cuongthai.com (lease &amp; heartbeat liveness):</strong> In cuongthai.com's CT Work module, AI agents claim tasks using a time-limited <strong>lease</strong> and must send periodic <strong>heartbeats</strong>; a background sweeper checks every 60 seconds and marks expired leases as Blocked so work never hangs forever. Kafka's Active Controller uses the exact same liveness philosophy at cluster scale: brokers continuously heartbeat to the controller, and when a broker misses its window, the controller fences it and reassigns partition leadership cleanly. Also remember cuongthai.com's resource discipline on a 6 GB VPS (where heavy Docker builds caused <code>exit 137</code> OOM kills): keep multi-broker Kafka clusters on dedicated hosts or your personal 16–32 GB laptop for labs, never squeezed alongside production PostgreSQL on one small VPS.</p></div>

<p><strong>What if…?</strong></p>
<ul>
  <li><strong>What if the Active Controller itself crashes while all data brokers are fine?</strong> Existing produce and fetch traffic on already-healthy partition leaders keeps flowing without interruption! Meanwhile, one of the Standby Controllers in the KRaft quorum wins a new Raft term (provided a majority is still alive) and immediately takes over metadata operations using its in-memory copy of <code>__cluster_metadata</code>.</li>
  <li><strong>What if a network partition splits a 3-controller cluster into 1 node (Side A) and 2 nodes (Side B)?</strong> Side B has <code>2/3</code> voters (meets quorum), so it can elect an Active Controller and continue operating. Side A has only <code>1/3</code> voters (below quorum), so it cannot elect a leader or commit metadata changes — preventing split-brain completely.</li>
  <li><strong>What if you add a brand-new Broker 4 to an existing 3-broker cluster?</strong> Existing topics do <em>not</em> magically move their partitions onto Broker 4 automatically! Only newly created topics place partitions there unless you explicitly run partition reassignment (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a>).</li>
</ul>

<p><strong>The attacker's angle — cluster &amp; controller attack surface and defenses:</strong></p>
<ul>
  <li><strong>Exposed Controller (<code>9093</code>) or Inter-Broker Listener:</strong> If a team accidentally binds the controller listener or inter-broker replication port to a public interface without authentication or TLS, an attacker on the network can impersonate a cluster peer, eavesdrop on unencrypted replication traffic, or disrupt quorum consensus. <em>Defense:</em> keep <code>CONTROLLER</code> and inter-broker listeners strictly inside a private VPC/subnet with firewall rules allowing only cluster node IPs, and enable TLS + SASL + ACLs on all listeners (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</li>
  <li><strong>Unauthenticated Bootstrap / Metadata Exhaustion:</strong> Leaving port <code>9092</code> open to the public internet (<code>0.0.0.0:9092</code> on a cloud VM without firewall rules) lets anyone enumerate every topic name via a single Metadata request and flood connections to exhaust broker file descriptors. <em>Defense:</em> bind dev clusters to <code>127.0.0.1</code> only, put production clusters in private subnets behind authentication, and configure client connection quotas.</li>
</ul>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Separate dedicated controllers from brokers in production:</strong> Production clusters deploy <strong>3 dedicated KRaft controllers</strong> (or 5 for mission-critical clusters) across 3 different availability zones, separate from broker nodes, so heavy client I/O cannot disturb controller heartbeats and each tier can be upgraded independently.</li>
  <li><strong>Rack awareness (<code>broker.rack</code>):</strong> Teams tag every broker with its physical rack or cloud availability zone (e.g., <code>ap-southeast-1a</code>, <code>1b</code>, <code>1c</code>) so the controller spreads replicas of each partition across <em>different</em> zones — losing an entire zone leaves surviving replicas online.</li>
  <li><strong>Infrastructure-as-Code and rolling upgrades:</strong> Broker configs, <code>CLUSTER_ID</code>, TLS certificates, and topic definitions live in Terraform/GitOps (or Strimzi Operator on Kubernetes). Upgrading Kafka means restarting one broker at a time and waiting until <em>Under-Replicated Partitions</em> drops back to <code>0</code> before touching the next broker (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a>).</li>
  <li><strong>Monitor controller &amp; skew metrics continuously:</strong> Alert immediately if the number of Active Controllers across the cluster is not <code>1</code>, if leader count per broker drifts sharply (leader skew), or if any broker goes offline.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "What is a Kafka broker, and why do we usually run at least 3 brokers instead of 1?"</strong><br>
  <em>Sample answer:</em> A broker is a single Kafka server process that stores partition logs on disk and handles client produce/fetch requests. Running at least 3 brokers eliminates single points of failure via replication, scales disk and network throughput horizontally, allows zero-downtime rolling upgrades, and supports an odd-sized quorum (3 controllers) that survives 1 node failure.<br>
  <em>Follow-up "why":</em> "Does every request always go through the broker listed first in <code>bootstrap.servers</code>?" — No; <code>bootstrap.servers</code> is only used to fetch initial cluster metadata. After that, the client connects directly to each partition's leader broker.<br>
  <em>Common mistake:</em> Thinking <code>bootstrap.servers</code> is a central proxy or that one "master broker" handles all writes for the entire cluster.</li>

  <li><strong>Fresher / 1 year — "In a 3-broker Kafka cluster, is one broker the Leader and the other two Followers?"</strong><br>
  <em>Sample answer:</em> No. Leadership in Kafka is assigned <em>per partition</em>, not per broker. On a healthy 3-broker cluster, Broker 1 is the leader for some partitions while acting as a follower for others, so write and read traffic spreads evenly across all 3 servers.<br>
  <em>Follow-up "why":</em> "What happens if Broker 1 ends up holding 90% of all partition leaders after an outage?" — That causes <em>leader skew</em>: Broker 1 gets overloaded on CPU and network (serving both client writes and follower fetches) while the other brokers stay idle until preferred-leader rebalancing runs.<br>
  <em>Common mistake:</em> Confusing Kafka's per-partition leader model with PostgreSQL's single-primary database replication model.</li>

  <li><strong>1–2 years — "What is the Kafka Controller, and why did Kafka replace ZooKeeper with KRaft?"</strong><br>
  <em>Sample answer:</em> The Active Controller is the single coordinator node that tracks broker liveness, manages topic/partition metadata, and elects new partition leaders when a broker fails. Kafka replaced ZooKeeper with KRaft (production-ready in 3.3, ZooKeeper removed in 4.0) to eliminate operating two separate distributed systems, store metadata in a single internal log (<code>__cluster_metadata</code>), and make controller failover near-instant because Standby Controllers keep metadata warm in memory.<br>
  <em>Follow-up "why":</em> "Why do we deploy 3 or 5 KRaft controllers instead of 2 or 4?" — Raft quorum requires a strict majority <code>⌊N/2⌋ + 1</code>. Two nodes require 2/2 votes (0 fault tolerance — worse than 1 node!), and four nodes require 3/4 votes (still only 1 fault tolerated, wasting the 4th server).<br>
  <em>Common mistake:</em> Saying "Kafka 4.x still needs ZooKeeper to store consumer offsets" — consumer offsets moved out of ZooKeeper way back in Kafka 0.9 (into <code>__consumer_offsets</code>), and ZooKeeper itself is completely gone in Kafka 4.x.</li>

  <li><strong>3+ years / Senior — "Suppose Broker 2 freezes due to a long GC pause, the Controller promotes Broker 3 as the new leader for Partition 1, and then Broker 2 unfreezes. How does Kafka prevent split-brain writes?"</strong><br>
  <em>Sample answer:</em> Kafka protects against split-brain across multiple layers. First, a producer sending a <code>Produce</code> request (which does not carry a leader epoch) to the demoted <code>B2</code> receives <code>NOT_LEADER_OR_FOLLOWER</code>, refreshes metadata, and retries directly against the new leader <code>B3</code>. Second, every leadership change increments the partition's <code>leaderEpoch</code> (a monotonically increasing term number) in <code>__cluster_metadata</code>; followers and brokers check this epoch in <code>Fetch</code> and replication requests, rejecting stale epochs with <code>FENCED_LEADER_EPOCH</code>. Third, even if zombie <code>B2</code> briefly appends a record locally before learning it was demoted, that record cannot commit without enough In-Sync Replicas under <code>acks=all</code> (Lesson 1.3), and <code>B2</code> truncates uncommitted divergence using <code>leaderEpoch</code> when it rejoins.<br>
  <em>Follow-up "why":</em> "What if a network partition isolates the Active Controller on the minority side (1 of 3 controllers)?" — The minority controller cannot commit any new metadata entries because it cannot reach a 2/3 majority, while the majority side elects a new Active Controller in a higher term.<br>
  <em>Common mistake:</em> Saying that <code>Produce</code> requests carry <code>leaderEpoch</code> and return <code>FENCED_LEADER_EPOCH</code> directly — <code>Produce</code> gets <code>NOT_LEADER_OR_FOLLOWER</code>, whereas <code>FENCED_LEADER_EPOCH</code> applies to epoch-bearing requests like follower <code>Fetch</code>/replication, combined with ISR + <code>acks=all</code>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/kafka-1-2-broker-cluster/01-mo-phong-cum-leader-routing.mjs</code>, then scale up with <code>EVENTS=1200 node chay/kafka-1-2-broker-cluster/01-mo-phong-cum-leader-routing.mjs</code>. Compare the exact write counts and follower-fetch counts on <code>B1</code>, <code>B2</code>, and <code>B3</code> between the balanced plan and the skewed plan.</li>
    <li>Run <code>node chay/kafka-1-2-broker-cluster/02-mo-phong-controller-failover.mjs</code>, then simulate a different broker crashing: <code>KILL_BROKER=3 node chay/kafka-1-2-broker-cluster/02-mo-phong-controller-failover.mjs</code>. Verify which partitions change leaders (<code>P2</code> and <code>P5</code>), confirm their <code>leaderEpoch</code> increments to <code>1</code>, and verify <code>zombieWritesRejected = 2</code>.</li>
    <li>Open <code>chay/kafka-1-2-broker-cluster/03-mo-phong-kraft-quorum.mjs</code>, change the simulated controller group from <code>[1, 2, 3]</code> to a 5-node quorum <code>[1, 2, 3, 4, 5]</code>, run it again, and verify that killing both <code>C1</code> and <code>C3</code> still leaves <code>3/5</code> alive (meeting quorum) so metadata writes still commit.</li>
    <li><em>Optional (if you have Docker on your machine):</em> save the 3-node <code>docker-compose.cluster.yml</code> from Section 5, start it with <code>docker compose -f docker-compose.cluster.yml up -d</code>, run <code>kafka-metadata-quorum.sh describe --status</code> and <code>kafka-topics.sh --describe</code>, then run <code>docker stop kafka-2</code> and watch the partition leaders shift live.</li>
  </ol>
  <p><strong>Done when:</strong> In Demo 1 (<code>EVENTS=1200</code>), you observe balanced load (400/400/400) versus skewed load (1001/199/0 — the ±1 difference from the theoretical 5/6 split of 1000/200/0 happens because <code>demoHash</code> divides string keys unevenly across partitions, and 1001/199/0 is the verified actual output of the script); in Demo 2 (<code>KILL_BROKER=3</code>), <code>P2</code> and <code>P5</code> fail over cleanly with 0 lost records; and in Demo 3 modified to 5 controllers, the cluster still commits metadata after losing 2 controller nodes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Broker</span><span class="v">A single Kafka server process (with a unique <code>node.id</code>) that stores partition logs and serves produce/fetch traffic.</span></div>
  <div class="kv"><span class="k">Cluster</span><span class="v">A coordinated group of Kafka brokers sharing one <code>CLUSTER_ID</code> to provide fault tolerance and horizontal throughput.</span></div>
  <div class="kv"><span class="k">Bootstrap Servers</span><span class="v">Seed broker addresses a client uses solely to fetch initial cluster metadata before connecting directly to partition leaders.</span></div>
  <div class="kv"><span class="k">Partition Leader / Follower</span><span class="v">Per-partition roles: the Leader handles writes and default reads; Followers continuously pull records from the Leader to stay in sync.</span></div>
  <div class="kv"><span class="k">Preferred Leader &amp; Leader Skew</span><span class="v">The primary replica intended to lead a partition; leader skew occurs when too many leaders pile onto one broker, creating a hotspot.</span></div>
  <div class="kv"><span class="k">Active Controller</span><span class="v">The single coordinator node that monitors broker heartbeats, manages cluster metadata, and elects new partition leaders on failure.</span></div>
  <div class="kv"><span class="k">Leader Epoch</span><span class="v">A monotonically increasing term number incremented on every leader change, checked in Fetch/replication and log truncation to fence zombie leaders.</span></div>
  <div class="kv"><span class="k">KRaft (Kafka Raft) &amp; Quorum</span><span class="v">Kafka's built-in Raft-based metadata consensus (replacing ZooKeeper in 4.x); requires an odd-sized voter set (3 or 5) with <code>⌊N/2⌋ + 1</code> majority.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A <strong>broker</strong> is one Kafka server; production runs a <strong>multi-broker cluster</strong> (typically ≥ 3) to eliminate single points of failure, scale I/O horizontally, and allow rolling upgrades.</li>
  <li>Clients use <code>bootstrap.servers</code> only to fetch the cluster metadata map, then connect <strong>directly to each partition's Leader</strong> — always configure multiple seed brokers, never just one.</li>
  <li><strong>Leader and Follower roles are per partition</strong>, not per machine: every healthy broker leads some partitions and follows others, spreading write and fetch load evenly.</li>
  <li>Exactly one <strong>Active Controller</strong> tracks broker heartbeats, appends cluster state changes to <code>__cluster_metadata</code>, and increments <code>leaderEpoch</code> during failover; stale producers get <code>NOT_LEADER_OR_FOLLOWER</code>, while Fetch/replication epoch checks plus ISR (<code>acks=all</code>) prevent zombie-leader split-brain.</li>
  <li><strong>KRaft</strong> completely replaced ZooKeeper starting in Apache Kafka 4.0 (current 4.4.0), unifying operations into one system with warm Standby Controllers, dedicated production controllers, and dynamic quorum (KIP-853).</li>
  <li>Always size your KRaft controller quorum with an <strong>odd number of voters</strong> (3 to survive 1 failure, 5 to survive 2) — even numbers like 2 or 4 waste hardware without adding fault tolerance.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative reference for KRaft architecture, broker/controller configuration tables, and cluster administration in Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka Architecture Introduction</span><span class="lc-sub">Clear visual walkthrough of brokers, clusters, partition leadership, and distributed event streaming fundamentals.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Apache Kafka Guides</span><span class="lc-sub">Practical guides on KRaft quorum operations, preferred leader election, and multi-broker cluster design.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (2022): 1 Trillion Messages on Kafka</span><span class="lc-sub">How Cloudflare has operated 14 Kafka clusters (~330 nodes across multiple data centers) since 2014 to move over 1 trillion inter-service messages.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · Khái niệm cốt lõi</span>
<h2>Cụm Kafka rải leader đều qua mọi broker, và KRaft tự bầu controller mà không cần ZooKeeper</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a>, bạn đã thấy một topic tách thành nhiều partition chỉ-ghi-thêm với số offset tăng đơn điệu. Giờ ta lùi lại một bước để nhìn những chiếc máy chủ thật đang ôm các partition đó: cách nhiều <strong>broker</strong> (máy chủ Kafka) ghép thành một <strong>cluster</strong> (cụm), vì sao vai trò <strong>leader</strong> (trưởng phân vùng) gắn theo từng <em>partition</em> chứ không gom vào một máy chủ chính duy nhất, cách <strong>Active Controller</strong> (bộ điều phối cụm) chuyển quyền bằng <strong>leader epoch</strong> (nhiệm kỳ leader) khi một máy sập, và vì sao <strong>KRaft</strong> đã thay thế hoàn toàn <strong>ZooKeeper</strong> ở Apache Kafka 4.x. Học xong bài này, bạn sẽ tự chạy ba mô phỏng cụm bằng Node.js và đọc hiểu trọn vẹn tệp Docker Compose 3 node Kafka 4.4.0.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4 — Cluster: 16384 ô và cái giá của chúng</a> và <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1 — File compose đầu tiên của bạn</a>: bạn đã quen ý tưởng chia mảnh dữ liệu qua nhiều máy chủ và cấu trúc tệp Docker Compose nhiều dịch vụ. Bài này không lặp lại cơ chế chia ô của Redis hay cú pháp Compose cơ bản — mà đi thẳng vào kiến trúc nhiều broker của Apache Kafka: khám phá metadata cụm, chia đều tải ghi bằng leader/follower theo từng partition, failover của controller và đồng thuận quorum trong KRaft.</p></div>

<h3>1. Broker và Cụm nhiều broker — vì sao không bao giờ chạy 1 máy trên production</h3>
<p>Một <strong>broker</strong> (máy chủ trung gian lưu trữ) là một tiến trình máy chủ Kafka duy nhất (chạy trên máy ảo, máy vật lý hoặc container) mang một mã số nguyên duy nhất gọi là <code>node.id</code>. Công việc của nó rất rõ ràng: nhận yêu cầu ghi từ producer, nối bản ghi vào tệp nhật ký partition trên đĩa cục bộ, nhân bản dữ liệu với các broker khác và phục vụ yêu cầu đọc từ consumer. Nhiều broker ghép lại chung một <code>CLUSTER_ID</code> tạo thành một <strong>cluster</strong> (cụm) — nhìn từ ứng dụng bên ngoài, cả cụm hành xử như một xương sống sự kiện thống nhất.</p>
<p>Hãy liên tưởng đời thường tới một <strong>chuỗi ba kho lưu trữ sổ sách</strong> (<code>B1</code>, <code>B2</code>, <code>B3</code>) thay vì dồn hết vào một căn phòng chật hẹp. Mỗi kho giữ bản chính của một vài quyển sổ và giữ bản chép dự phòng của những quyển còn lại. Ngay tại quầy lễ tân của <em>bất kỳ kho nào</em> đều có chung một cuốn danh bạ cập nhật tức thì cho khách biết quyển sổ P0 đang do kho nào cầm bản chính.</p>
<p>Chạy 1 broker duy nhất trên máy cá nhân (như <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>) rất gọn để học và code, nhưng trên production người ta gần như luôn dựng tối thiểu <strong>ba broker</strong> vì ba lý do sống còn:</p>
<ul>
  <li><strong>Loại bỏ điểm lỗi đơn lẻ (SPOF — Single Point of Failure):</strong> Nếu một máy cháy ổ đĩa hay mất điện một vùng (availability zone), các broker còn lại vẫn tiếp tục nhận ghi và trả đọc nhờ các bản sao partition.</li>
  <li><strong>Mở rộng sức chứa theo chiều ngang:</strong> Một máy chủ luôn có trần về dung lượng đĩa, tốc độ I/O đĩa, băng thông mạng và RAM (page cache). Thêm broker giúp rải partition ra nhiều ổ đĩa và card mạng hơn.</li>
  <li><strong>Nâng cấp cuốn chiếu không gián đoạn (rolling upgrade):</strong> Với nhiều broker, kỹ sư có thể chuyển vai leader khỏi Broker 1, tắt máy nâng cấp Kafka hoặc vá hệ điều hành, bật lại cho bắt kịp rồi mới sang Broker 2 mà cả hệ thống không hề ngừng chạy (học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>).</li>
</ul>

<p>Vậy làm sao ứng dụng Node.js hay Spring Boot biết phải gửi sự kiện của <code>P4</code> (topic <code>labflow.bookings</code>) tới đúng broker nào? Nhờ cơ chế <strong>Metadata Discovery</strong> (khám phá siêu dữ liệu cụm). Mọi broker trong cụm Kafka đều giữ sẵn bản đồ metadata toàn cụm (danh sách topic, partition, leader hiện tại, bản sao và địa chỉ mạng của từng broker). Client chỉ cần danh sách vài địa chỉ khởi điểm gọi là <code>bootstrap.servers</code> (máy chủ khởi điểm) để hỏi <em>bất kỳ</em> broker nào đang sống:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gọi một broker khởi điểm</span><span class="lz-d">Client thử lần lượt danh sách <code>bootstrap.servers</code> (vd <code>kafka-1:9092, kafka-2:9092, kafka-3:9092</code>) cho tới khi có một broker trả lời.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nhận bản đồ Metadata cụm</span><span class="lz-d">Broker trả về toàn bộ bản đồ: partition P0..P5 đang do broker nào làm leader và địa chỉ mạng của từng broker.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nối thẳng tới từng Leader</span><span class="lz-d">Client mở kết nối TCP trực tiếp tới đúng broker giữ vai leader của partition cần ghi/đọc — broker khởi điểm <em>không</em> đứng giữa chuyển tiếp dữ liệu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tự làm mới khi bản đồ đổi</span><span class="lz-d">Khi leader chuyển sang máy khác, broker báo lỗi metadata cũ và client tự gọi xin lại bản đồ mới ngay lập tức.</span></div>
</div>

<p>Vì mọi broker đều nắm bản đồ giống nhau, <code>bootstrap.servers</code> chỉ là cuốn danh bạ vào cửa, không phải cổng trung chuyển nằm chắn đường dữ liệu. (Nhớ lại <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>: địa chỉ broker trả về ở Bước 2 chính là giá trị cấu hình trong <code>advertised.listeners</code>.)</p>

<h3>2. Leader và Follower theo từng partition — và Demo 1 về phân tán tải, lệch leader</h3>
<p>Người mới chuyển từ PostgreSQL hay MySQL sang Kafka rất hay mang theo một hình dung sai: tưởng cụm Kafka 3 máy gồm 1 "máy Master" gánh toàn bộ lượt ghi còn 2 "máy Standby" chỉ ngồi chép dữ liệu. <strong>Kafka KHÔNG vận hành như vậy.</strong></p>
<p>Trong Kafka, vai trò <strong>Leader</strong> (bản chính) và <strong>Follower</strong> (bản sao bám theo) được gán <strong>theo từng partition</strong>, tuyệt đối không gán cho cả máy. Hãy nhìn bảng phân bổ topic <code>labflow.bookings</code> gồm 6 partition với hệ số nhân bản <code>replication.factor=3</code> trên 3 broker <code>B1</code>, <code>B2</code>, <code>B3</code>:</p>

<table>
  <thead>
    <tr>
      <th>Partition</th>
      <th>Leader (nhận ghi &amp; đọc mặc định)</th>
      <th>Followers (kéo dữ liệu chép từ leader)</th>
      <th>Preferred Leader (Leader ưu tiên)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>P0</code></td>
      <td><strong>B1</strong></td>
      <td>B2, B3</td>
      <td>B1</td>
    </tr>
    <tr>
      <td><code>P1</code></td>
      <td><strong>B2</strong></td>
      <td>B3, B1</td>
      <td>B2</td>
    </tr>
    <tr>
      <td><code>P2</code></td>
      <td><strong>B3</strong></td>
      <td>B1, B2</td>
      <td>B3</td>
    </tr>
    <tr>
      <td><code>P3</code></td>
      <td><strong>B1</strong></td>
      <td>B3, B2</td>
      <td>B1</td>
    </tr>
    <tr>
      <td><code>P4</code></td>
      <td><strong>B2</strong></td>
      <td>B1, B3</td>
      <td>B2</td>
    </tr>
    <tr>
      <td><code>P5</code></td>
      <td><strong>B3</strong></td>
      <td>B2, B1</td>
      <td>B3</td>
    </tr>
  </tbody>
</table>

<p>Nhìn cả hàng ngang lẫn cột dọc bảng trên: mỗi broker vừa làm <strong>Leader</strong> cho 2 partition, vừa làm <strong>Follower</strong> cho 4 partition còn lại. Mọi byte dữ liệu đi qua cụm tuân theo đúng ba quy tắc định tuyến sau:</p>
<ol>
  <li><strong>Mọi lượt ghi đều đi vào Leader của partition:</strong> Producer gửi sự kiện thuộc <code>P1</code> thì mở đường tới thẳng <code>B2</code>. Chỉ mình Leader được cấp số offset 64-bit kế tiếp và nối vào nhật ký đĩa của nó.</li>
  <li><strong>Follower chủ động kéo (pull) từ Leader:</strong> Follower không nhận bản ghi trực tiếp từ producer. Thay vào đó, mỗi follower đóng vai giống một consumer nội bộ liên tục gửi yêu cầu <code>Fetch</code> tới Leader để chép nối các bản ghi mới theo đúng thứ tự offset. (Cách Kafka theo dõi bản sao nào bắt kịp — tập <strong>ISR</strong> — cùng <code>min.insync.replicas</code> và bảo vệ độ bền dữ liệu là trọng tâm của <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>.)</li>
  <li><strong>Mặc định consumer cũng đọc từ Leader:</strong> Điều này đảm bảo mọi consumer nhìn thấy mốc dữ liệu nhất quán. (Mở rộng: từ Apache Kafka 2.4 theo KIP-392, cụm trải nhiều vùng dữ liệu có thể bật tuỳ chọn <em>Follower Fetching</em> để consumer đọc từ bản sao follower nằm cùng vùng, giảm phí truyền mạng liên vùng.)</li>
</ol>

<p><strong>Hỏng thế nào nếu phân bố leader bị lệch (Leader Skew):</strong> Hãy để ý cột ngoài cùng bên phải — <strong>Preferred Leader</strong> (leader ưu tiên, là bản sao đứng đầu danh sách <code>Replicas</code> của partition). Lúc vận hành bình thường, Kafka mong muốn mỗi partition do đúng Preferred Leader cầm để tải chia đều lên cả cụm. Khi <code>B2</code> và <code>B3</code> lần lượt khởi động lại để bảo trì, quyền leader của chúng tạm dạt sang <code>B1</code>. Nếu cơ chế tự cân bằng preferred leader bị tắt hoặc bỏ quên (xem tham số <code>auto.leader.rebalance.enable</code> trong bảng cấu hình chính thức), <code>B1</code> sẽ kẹt trong cảnh ôm gần như toàn bộ leader — cháy CPU và nghẽn card mạng trong khi <code>B3</code> ngồi không dù bạn vẫn trả tiền thuê đủ 3 máy chủ!</p>

<p>Hãy chạy Demo 1 (<code>chay/kafka-1-2-broker-cluster/01-mo-phong-cum-leader-routing.mjs</code>) để nhìn tận mắt ba con số: (1) phân tán tải ghi đều trên 3 broker, (2) nghẽn cổ chai do lệch leader, và (3) chuyện gì xảy ra khi client chỉ khai báo 1 broker trong <code>bootstrap.servers</code> lúc máy đó tắt bảo trì. Đây là chương trình <strong>mô phỏng</strong> thuần Node.js theo đúng mô hình định tuyến cụm của Kafka (không phải broker Kafka thật):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-1-2-broker-cluster/01-mo-phong-cum-leader-routing.mjs</span>
fetchMetadata(bootstrapIds) {
  for (const id of bootstrapIds) {
    const b = this.brokers.get(id);
    if (b &amp;&amp; b.alive) {
      return {
        answeredBy: &#96;B&#36;{b.nodeId} (&#36;{b.host})&#96;,
        partitions: this.partitionPlan.map((p) =&gt; ({
          partition: p.partition,
          leader: p.leader,
          leaderHost: this.brokers.get(p.leader).host,
          replicas: [...p.replicas],
        })),
      };
    }
  }
  throw new Error(&#96;Không kết nối được bootstrap nào trong [&#36;{bootstrapIds.map((i) =&gt; &#96;B&#36;{i}&#96;).join(', ')}]&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/kafka-1-2-broker-cluster/01-mo-phong-cum-leader-routing.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Cụm 3 Broker, Metadata Discovery &amp; Lệch Leader (Leader Skew) ===

1) Kịch bản CÂN BẰNG (mỗi broker giữ 2/6 leader, replication.factor=3):
   Metadata trả lời bởi: B1 (kafka-1:9092)
   P0: Leader=B1 (kafka-1:9092) | Followers=[B2,B3]
   P1: Leader=B2 (kafka-2:9092) | Followers=[B3,B1]
   P2: Leader=B3 (kafka-3:9092) | Followers=[B1,B2]
   P3: Leader=B1 (kafka-1:9092) | Followers=[B3,B2]
   P4: Leader=B2 (kafka-2:9092) | Followers=[B1,B3]
   P5: Leader=B3 (kafka-3:9092) | Followers=[B2,B1]
   Phân bố tải ghi sau 600 sự kiện LabFlow:
   - B1: giữ 2/6 leader | nhận ghi=200 (33.3%) | phục vụ follower fetch=400
   - B2: giữ 2/6 leader | nhận ghi=200 (33.3%) | phục vụ follower fetch=400
   - B3: giữ 2/6 leader | nhận ghi=200 (33.3%) | phục vụ follower fetch=400

2) Kịch bản LỆCH LEADER (sau sự cố không cân bằng lại: B1 ôm 5/6 leader, B3 ôm 0):
   Metadata trả lời bởi: B1 (kafka-1:9092)
   P0: Leader=B1 (kafka-1:9092) | Followers=[B2,B3]
   P1: Leader=B1 (kafka-1:9092) | Followers=[B2,B3]
   P2: Leader=B1 (kafka-1:9092) | Followers=[B3,B2]
   P3: Leader=B1 (kafka-1:9092) | Followers=[B3,B2]
   P4: Leader=B1 (kafka-1:9092) | Followers=[B2,B3]
   P5: Leader=B2 (kafka-2:9092) | Followers=[B1,B3]
   Phân bố tải ghi sau 600 sự kiện LabFlow:
   - B1: giữ 5/6 leader | nhận ghi=500 (83.3%) | phục vụ follower fetch=1000
   - B2: giữ 1/6 leader | nhận ghi=100 (16.7%) | phục vụ follower fetch=200
   - B3: giữ 0/6 leader | nhận ghi=0 (0.0%) | phục vụ follower fetch=0

3) Kiểm chứng cấu hình bootstrap.servers khi B1 đang bảo trì (tắt):
   Client A (chỉ khai báo 1 bootstrap: [B1]) -&gt; THẤT BẠI (Không kết nối được bootstrap nào trong [B1])
   Client B (khai báo đủ 3 bootstrap: [B1, B2, B3]) -&gt; THÀNH CÔNG (lấy metadata qua B2 (kafka-2:9092), thấy 6 partition)</div>

<p>Soi kỹ các con số đo thật từ mô phỏng trên (chạy trên máy soạn: macOS arm64, Node v26.8.1 — máy bạn sẽ cho đúng cùng số đếm vì tập key và hàm băm cố định):</p>
<ul>
  <li>Ở kịch bản cân bằng, cả 3 broker chia nhau đẹp <strong>200 lượt ghi/máy (33.3%)</strong> và mỗi máy phục vụ đúng <strong>400 lượt follower fetch</strong> (2 follower × 200 bản ghi).</li>
  <li>Ở kịch bản lệch leader, riêng <code>B1</code> phải gánh tới <strong>500 lượt ghi (83.3%)</strong> cộng thêm <strong>1.000 lượt follower fetch</strong>, trong khi <code>B3</code> nhận đúng <strong>0 lượt ghi (0.0%)</strong> — dù cả 3 máy vẫn đang bật và tốn tiền thuê ngang nhau!</li>
  <li>Khi <code>B1</code> tắt để bảo trì định kỳ, <strong>Client A</strong> (chỉ khai báo 1 địa chỉ bootstrap) khởi động thất bại hoàn toàn, còn <strong>Client B</strong> tự nhảy sang hỏi <code>B2</code> và nhìn thấy đủ 6 partition ngay lập tức.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ khai báo 1 broker trong <code>bootstrap.servers</code> (hoặc tưởng có 1 "broker Master" duy nhất).</strong> Điền đúng một địa chỉ kiểu <code>kafka-1:9092</code> sẽ chạy êm ru suốt nhiều tuần — cho tới đúng đêm đội hạ tầng khởi động lại <code>kafka-1</code> để vá bảo mật thì pod ứng dụng mới deploy chết đứng trong vòng lặp không lấy được metadata, dù <code>kafka-2</code> và <code>kafka-3</code> vẫn khoẻ re. Luôn truyền ít nhất 2–3 địa chỉ broker (hoặc tên DNS phân giải ra nhiều broker) vào <code>bootstrap.servers</code>, và luôn kiểm tra lại sự cân bằng số leader trên từng broker sau mỗi lần bảo trì.</p></div>

<h3>3. Controller là ai — và Demo 2 về failover, leader epoch và chặn zombie leader</h3>
<div class="callout ok"><p><strong>Ba thuật ngữ cần nắm nhanh trước khi vào Demo 2 (mỗi thuật ngữ 1 câu):</strong></p>
<ul>
  <li><strong>ISR (In-Sync Replicas — tập bản sao đồng bộ):</strong> Danh sách các bản sao của partition (gồm leader và các follower) đang chép bắt kịp leader — chỉ bản sao nằm trong ISR mới đủ điều kiện lên làm leader mới (học sâu ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>).</li>
  <li><strong>Leader Epoch (Nhiệm kỳ leader):</strong> Số nguyên tăng đơn điệu (<code>0, 1, 2, …</code>) do controller tăng lên mỗi lần partition đổi leader, dùng để phân biệt nhiệm kỳ cũ và nhiệm kỳ hiện hành.</li>
  <li><strong>Session timeout (Ngưỡng quá hạn nhịp tim):</strong> Khoảng thời gian tối đa một broker được phép im bặt không gửi heartbeat trước khi Active Controller đánh dấu nó bị cô lập (fenced / coi như chết).</li>
</ul></div>

<p>Nếu <code>B2</code> đột ngột sập nguồn lúc 2 giờ sáng, ai sẽ đứng ra chọn <code>B1</code> hay <code>B3</code> lên thay làm leader cho <code>P1</code> và <code>P4</code>? Nếu mỗi broker tự đoán theo ý mình, cả <code>B1</code> lẫn <code>B3</code> có thể cùng tự xưng là leader của <code>P1</code> và cùng nhận ghi những sự kiện mâu thuẫn nhau — thảm hoạ chia đôi dữ liệu gọi là <strong>split-brain</strong> (chia đôi não).</p>
<p>Kafka chặn đứng split-brain bằng cách bầu ra <strong>đúng một Active Controller</strong> (bộ điều phối cụm đang cầm quyền) cho toàn cụm tại mỗi thời điểm. Hãy hình dung Active Controller như <strong>điều phối viên trưởng</strong> của chuỗi kho sách: nó không trực tiếp khuân vác từng hộp hàng (bản ghi dữ liệu), mà nắm cuốn sổ cái tối cao về trạng thái cụm:</p>
<ul>
  <li><strong>Theo dõi sức khoẻ broker (heartbeat):</strong> Mọi broker định kỳ gửi nhịp tim (heartbeat) về Active Controller (như gia hạn thẻ thuê có thời hạn). Nếu một broker im bặt quá ngưỡng phiên (session timeout), controller lập tức gắn cờ <em>fenced</em> (cô lập/coi như chết).</li>
  <li><strong>Bầu leader mới cho partition bị ảnh hưởng:</strong> Với từng partition mà broker vừa sập đang làm leader, controller chọn một leader mới từ tập <strong>ISR</strong> còn sống (các bản sao đã bắt kịp log của leader).</li>
  <li><strong>Ghi nhật ký metadata và phân phối:</strong> Mọi thay đổi trạng thái cụm — tạo topic, cô lập broker, đổi leader partition — đều được ghi nối vào một nhật ký nội bộ nhân bản tên là <code>__cluster_metadata</code>; các broker khác liên tục kéo bản cập nhật từ nhật ký này về để đồng bộ bản đồ trong RAM.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mất nhịp tim (Heartbeat)</span><span class="lz-d">Broker <code>B2</code> sập hoặc treo mạng, ngừng gửi nhịp tim về Active Controller.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cô lập B2 &amp; bầu leader mới</span><span class="lz-d">Active Controller đánh dấu <code>B2</code> bị cô lập, bầu leader mới cho <code>P1</code> và <code>P4</code> từ ISR còn lại và tăng <code>leaderEpoch</code> (<code>0 → 1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ghi vào __cluster_metadata</span><span class="lz-d">Controller nối bản ghi đổi leader vào <code>__cluster_metadata</code>; các broker còn sống tự kéo bản cập nhật về.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Từ chối ghi nhầm &amp; chặn epoch cũ</span><span class="lz-d">Producer gửi nhầm vào leader cũ <code>B2</code> nhận <code>NOT_LEADER_OR_FOLLOWER</code> rồi làm mới metadata để gửi lại sang <code>B3</code>/<code>B1</code>; các yêu cầu <code>Fetch</code> và nhân bản mang <code>epoch=0</code> cũ bị chặn bằng <code>FENCED_LEADER_EPOCH</code>.</span></div>
</div>

<p><strong>Vì sao <code>leaderEpoch</code> (nhiệm kỳ leader) quan trọng — và Kafka thật tách hai lớp kiểm ra sao?</strong> Ngoài đời thực, một máy chủ không phải lúc nào cũng tắt nguồn cái rụp. Rất hay xảy ra cảnh máy chỉ bị treo dọn rác bộ nhớ JVM (GC pause) hoặc chập chờn mạng vài giây: Controller đã phế truất nó và bầu <code>B3</code> lên làm leader ở <code>epoch=1</code>, nhưng vài giây sau <code>B2</code> tỉnh lại vẫn đinh ninh mình là leader ở <code>epoch=0</code> (hiện tượng <strong>zombie leader</strong> — leader xác sống). Kafka chặn ghi sai bằng hai lớp bảo vệ riêng biệt:</p>
<ul>
  <li><strong>Lớp định tuyến của producer (<code>NOT_LEADER_OR_FOLLOWER</code>):</strong> Request <code>Produce</code> của Kafka <em>không</em> mang theo <code>leaderEpoch</code>. Khi producer dùng cache metadata cũ gửi bản ghi nhầm tới broker đã bị phế truất <code>B2</code>, nó nhận lỗi <code>NOT_LEADER_OR_FOLLOWER</code>, tự làm mới metadata và gửi lại thẳng vào leader mới.</li>
  <li><strong>Lớp nhân bản &amp; commit đủ ISR (<code>leaderEpoch</code> + <code>acks=all</code>):</strong> Con số nguyên tăng dần <code>leaderEpoch</code> đóng vai trò <strong>fencing token (số nhiệm kỳ tăng dần)</strong> được follower và broker kiểm tra trong các yêu cầu <code>Fetch</code> và nhân bản (replication) — yêu cầu mang epoch cũ sẽ bị từ chối bằng <code>FENCED_LEADER_EPOCH</code>. Hơn nữa, ngay cả khi zombie leader <code>B2</code> kịp ghi tạm một bản ghi lên đĩa cục bộ trước khi biết mình đã bị phế truất, bản ghi đó chỉ có thể commit khi đủ ISR xác nhận (<code>acks=all</code>, học sâu ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>); và khi <code>B2</code> quay lại cụm, nó dùng <code>leaderEpoch</code> để cắt bỏ phần log chưa commit bị lệch.</li>
</ul>

<p>Chạy Demo 2 (<code>chay/kafka-1-2-broker-cluster/02-mo-phong-controller-failover.mjs</code>) để nhìn tận mắt Active Controller xử lý cú sập của <code>B2</code>, tăng <code>leaderEpoch</code>, từ chối lượt ghi vào leader cũ và để producer tự làm mới metadata mà không mất bản ghi nào. <em>(Lưu ý: mô phỏng gộp hai lớp kiểm này — kiểm định tuyến <code>Produce</code> của producer và kiểm <code>leaderEpoch</code> trong <code>Fetch</code>/replication — làm một hàm cho gọn dễ theo dõi.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-1-2-broker-cluster/02-mo-phong-controller-failover.mjs</span>
<span class="tok-comment">// Lưu ý: mô phỏng gộp hai lớp kiểm làm một:</span>
<span class="tok-comment">// 1) Produce gửi nhầm broker cũ (không kèm epoch) nhận NOT_LEADER_OR_FOLLOWER.</span>
<span class="tok-comment">// 2) Fetch/replication kiểm leaderEpoch (FENCED_LEADER_EPOCH); commit cần đủ ISR (acks=all).</span>
writeWithEpochCheck(partitionId, targetBrokerId, expectedEpoch, key, value) {
  const p = this.partitions[partitionId];
  if (targetBrokerId !== p.leader || expectedEpoch &lt; p.leaderEpoch) {
    this.stats.zombieWritesRejected += 1;
    return {
      ok: false,
      error: &#96;NOT_LEADER_OR_FOLLOWER (Produce tới B&#36;{targetBrokerId}, cụm đang ở Leader=B&#36;{p.leader} epoch=&#36;{p.leaderEpoch}; Fetch/replication mang epoch=&#36;{expectedEpoch} cũ bị chặn bằng FENCED_LEADER_EPOCH)&#96;,
    };
  }
  const offset = p.records.length;
  p.records.push({ offset, epoch: p.leaderEpoch, key, value });
  this.stats.writesOk += 1;
  return { ok: true, offset, leader: p.leader, epoch: p.leaderEpoch };
}</code></pre>
<pre><code class="language-bash">node chay/kafka-1-2-broker-cluster/02-mo-phong-controller-failover.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Controller Failover, Leader Epoch &amp; Chặn Zombie Leader ===

1) Trạng thái ban đầu (Active Controller = B1, 6 partition, replication.factor=3):
   P0: Leader=B1 | epoch=0 | ISR=[B1,B2,B3]
   P1: Leader=B2 | epoch=0 | ISR=[B2,B3,B1]
   P2: Leader=B3 | epoch=0 | ISR=[B3,B1,B2]
   P3: Leader=B1 | epoch=0 | ISR=[B1,B3,B2]
   P4: Leader=B2 | epoch=0 | ISR=[B2,B1,B3]
   P5: Leader=B3 | epoch=0 | ISR=[B3,B2,B1]
   Đã ghi 6 bản ghi mở đầu vào các leader ban đầu.

2) SỰ CỐ: Broker B2 mất heartbeat (sập hoặc treo mạng)!
   Nhật ký __cluster_metadata ghi nhận:
   [metaOffset=0] BROKER_FENCED broker=B2
   [metaOffset=1] P1: Leader B2 -&gt; B3 | epoch=1 | ISR=[B3,B1]
   [metaOffset=2] P4: Leader B2 -&gt; B1 | epoch=1 | ISR=[B1,B3]

3) Kiểm chứng Producer dùng cache cũ &amp; chặn Zombie Leader (mô phỏng gộp hai lớp kiểm làm một):
   Ghi P1 bằng cache cũ -&gt; TỪ CHỐI: NOT_LEADER_OR_FOLLOWER (Produce tới B2, cụm đang ở Leader=B3 epoch=1; Fetch/replication mang epoch=0 cũ bị chặn bằng FENCED_LEADER_EPOCH)
   Producer refresh metadata -&gt; ghi lại P1 tới Leader mới B3 (epoch=1) -&gt; THÀNH CÔNG offset=1
   Ghi P4 bằng cache cũ -&gt; TỪ CHỐI: NOT_LEADER_OR_FOLLOWER (Produce tới B2, cụm đang ở Leader=B1 epoch=1; Fetch/replication mang epoch=0 cũ bị chặn bằng FENCED_LEADER_EPOCH)
   Producer refresh metadata -&gt; ghi lại P4 tới Leader mới B1 (epoch=1) -&gt; THÀNH CÔNG offset=1

4) Tổng kết số đếm sau failover:
   - Số partition phải đổi leader : 2
   - Số lượt ghi vào leader cũ/zombie bị chặn : 2
   - Số lượt producer tự refresh &amp; ghi lại : 2
   - Tổng bản ghi thành công (không mất tin) : 8</div>

<p>Hãy để ý độ tinh gọn của cú failover: <code>P0</code>, <code>P2</code>, <code>P3</code> và <code>P5</code> không hề phải đổi leader vì <code>B2</code> chỉ là follower của chúng — chúng chỉ rút gọn tập ISR còn <code>[B1, B3]</code>. Chỉ đúng <strong>2 partition</strong> (<code>P1</code> và <code>P4</code>) phải bầu leader mới và tăng <code>epoch</code> từ <code>0</code> lên <code>1</code>. Cả 2 lượt ghi dùng cache cũ vào <code>B2</code> đều bị từ chối sạch sẽ (<code>NOT_LEADER_OR_FOLLOWER</code>), và sau khi làm mới metadata, producer ghi lại thành công đủ <strong>8/8 bản ghi</strong>.</p>

<h3>4. KRaft thay thế ZooKeeper — đồng thuận quorum và Demo 3 về bẫy số chẵn</h3>
<p>Suốt hơn một thập kỷ, Apache Kafka không tự bầu được controller. Nó buộc phải dựa vào một hệ thống phân tán riêng biệt nằm bên cạnh là <strong>Apache ZooKeeper</strong>. Kiến trúc đó đã chính thức khép lại ở Kafka hiện đại — và hiểu rõ <em>vì sao</em> là câu hỏi phỏng vấn cực kỳ hay gặp khi đi xin việc backend.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Thời ZooKeeper (Kafka 0.7 – 3.x)</div><div class="lz-nsub">Đội vận hành phải dựng, bảo mật, giám sát và nâng cấp hai cụm phân tán riêng biệt: cụm Kafka broker cộng thêm cụm ZooKeeper chuyên giữ metadata.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">KIP-500 &amp; Thử nghiệm sớm (Kafka 2.8)</div><div class="lz-nsub">Kafka giới thiệu KRaft (Kafka Raft) bản thử sớm, thay ZooKeeper bằng một nhóm đồng thuận Raft tích hợp sẵn trên nhật ký <code>__cluster_metadata</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">KRaft sẵn sàng production (Kafka 3.3)</div><div class="lz-nsub">KRaft chính thức đạt mức production cho cụm mới, rút ngắn mạnh thời gian failover controller và tăng vượt bậc số partition chịu được trên một cụm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bỏ hẳn ZooKeeper (Kafka 4.0 → 4.4.0)</div><div class="lz-nsub">Apache Kafka 4.0.0 (phát hành 18/03/2025) loại bỏ hoàn toàn ZooKeeper. Phiên bản hiện hành Apache Kafka 4.4.0 (phát hành 22/10/2026) chỉ chạy chế độ KRaft.</div></div></div>
</div>

<p>Đặt hai kiến trúc cạnh nhau sẽ thấy rõ vì sao cộng đồng Kafka bỏ nhiều năm xây dựng KIP-500:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Chế độ ZooKeeper cũ (đã bỏ ở Kafka 4.0)</th>
      <th>Chế độ KRaft (chuẩn của Kafka 4.x)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Số hệ thống phải vận hành</td>
      <td><strong>Hai</strong> cụm phân tán tách biệt (Kafka + ZooKeeper), hai bộ cấu hình, hai cơ chế bảo mật, hai bộ giám sát và nâng cấp riêng.</td>
      <td><strong>Một</strong> hệ thống thống nhất duy nhất: chính Kafka quản lý cả dữ liệu lẫn metadata.</td>
    </tr>
    <tr>
      <td>Nơi lưu metadata cụm</td>
      <td>Lưu trong znode của ZooKeeper rồi cache lại ở controller Kafka — hai bản trạng thái đôi khi có thể lệch nhau.</td>
      <td>Lưu dưới dạng nhật ký chỉ-ghi-thêm trong topic nội bộ <code>__cluster_metadata</code> — đúng một nguồn sự thật duy nhất.</td>
    </tr>
    <tr>
      <td>Tốc độ failover controller</td>
      <td>Khi controller cũ chết, controller mới lên phải tải lại toàn bộ metadata từ ZooKeeper từ đầu — rất chậm khi cụm có nhiều partition.</td>
      <td>Các <strong>Standby Controller</strong> (controller dự phòng) bám liên tục <code>__cluster_metadata</code> sẵn trong RAM nên lên thay gần như tức thì.</td>
    </tr>
    <tr>
      <td>Cách truyền metadata</td>
      <td>Controller đẩy từng lệnh RPC (<code>LeaderAndIsr</code>, <code>UpdateMetadata</code>) xuống từng broker.</td>
      <td>Broker tự kéo từng đoạn thay đổi (delta) từ <code>__cluster_metadata</code> theo offset, hệt như consumer đọc log.</td>
    </tr>
    <tr>
      <td>Trạng thái ở Apache Kafka 4.4.0</td>
      <td>Đã loại bỏ hoàn toàn (không thể chạy ZooKeeper trên 4.x).</td>
      <td>Chế độ duy nhất được hỗ trợ.</td>
    </tr>
  </tbody>
</table>

<p><strong>Chế độ tách vai (Dedicated) vs gộp vai (Combined) trong KRaft:</strong> Mỗi nút trong cụm KRaft khai báo vai trò của mình bằng <code>process.roles</code>:</p>
<ul>
  <li><strong>Gộp vai (<code>process.roles=broker,controller</code>):</strong> Một nút vừa chứa dữ liệu vừa tham gia bầu controller. <strong>Chỉ dùng cho máy dev cục bộ</strong> (1 node như <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>), môi trường lab học tập hoặc cụm edge nhỏ — tài liệu chính thức của Kafka khuyến cáo không dùng chế độ gộp vai cho production quan trọng vì controller và broker tranh chấp tài nguyên (CPU, RAM, I/O) và không thể cô lập hay nâng cấp riêng rẽ.</li>
  <li><strong>Tách vai (chuẩn cho production):</strong> Tách riêng <strong>3 (hoặc 5) nút controller chuyên biệt</strong> (<code>process.roles=controller</code> — nhẹ tài nguyên, không gánh lưu lượng client) khỏi <strong>N nút broker chuyên biệt</strong> (<code>process.roles=broker</code> — đĩa lớn, mạng mạnh). Nhờ tách biệt, một cơn bão tải ghi vào broker không thể làm nghẽn nhịp tim hay đồng thuận của controller, đồng thời đội vận hành có thể cô lập và nâng cấp từng tầng độc lập.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Client (Node.js / Spring Boot)</span><span class="lz-v">Chỉ kết nối tới cổng của <code>broker</code> (không bao giờ gọi thẳng cổng controller). Khám phá leader qua <code>bootstrap.servers</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng dữ liệu — Các Broker (<code>process.roles=broker</code>)</span><span class="lz-v">Giữ leader &amp; follower của từng partition, phục vụ produce/fetch, tự kéo cập nhật metadata từ Active Controller.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng điều khiển — KRaft Controller Quorum (<code>process.roles=controller</code>)</span><span class="lz-v">Số lẻ nút bỏ phiếu (3 hoặc 5): 1 <strong>Active Controller</strong> + 2 (hoặc 4) <strong>Standby Controller</strong> nhân bản <code>__cluster_metadata</code> bằng đồng thuận Raft.</span></div>
  <div class="lz-layer"><span class="lz-k">Đĩa cục bộ &amp; OS Page Cache</span><span class="lz-v">Lưu tuần tự các tệp segment dữ liệu và nhật ký metadata trên đĩa (học sâu ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>).</span></div>
</div>

<p><strong>Toán học đằng sau Quorum (số phiếu quá bán) — và vì sao số chẵn là cái bẫy:</strong> KRaft xây dựng dựa trên <strong>thuật toán đồng thuận Raft</strong> (bạn sẽ học kỹ cơ chế Raft bên trong ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-3-raft">Distributed Systems 6.3 — Raft</a> và <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-5-etcd-zk">Distributed Systems 6.5</a>). Để một tập <code>N</code> nút controller có quyền bỏ phiếu (voters) bầu được Active Controller hoặc chốt một bản ghi metadata mới, bắt buộc phải có <strong>quá bán tuyệt đối</strong> <code>⌊N / 2⌋ + 1</code> nút đồng ý. Vì sao lại phải quá bán? Bởi hai tập con quá bán bất kỳ của cùng một nhóm luôn giao nhau ít nhất 1 nút — khiến hai nửa mạng bị đứt lìa không bao giờ có thể cùng lúc bầu ra hai Active Controller cạnh tranh nhau!</p>
<p>Chạy Demo 3 (<code>chay/kafka-1-2-broker-cluster/03-mo-phong-kraft-quorum.mjs</code>) để tự mắt kiểm chứng bảng quorum từ <code>N = 1..5</code> và xem điều gì xảy ra khi ta lần lượt giết từng controller trong cụm 3 nút:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-1-2-broker-cluster/03-mo-phong-kraft-quorum.mjs</span>
function quorumSize(n) {
  return Math.floor(n / 2) + 1;
}
<span class="tok-comment">// Khi Active C1 chết trong cụm 3 nút, C2 &amp; C3 đạt 2/3 phiếu quá bán,</span>
<span class="tok-comment">// bầu C2 lên term=2 với toàn bộ __cluster_metadata đã sẵn trong RAM.</span>
<span class="tok-comment">// Khi C3 chết tiếp (chỉ còn 1/3 sống &lt; quorum 2), cụm từ chối ghi metadata mới để chặn split-brain.</span></code></pre>
<pre><code class="language-bash">node chay/kafka-1-2-broker-cluster/03-mo-phong-kraft-quorum.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: KRaft Controller Quorum &amp; Bầu Standby Controller ===

1) Thử nghiệm công thức Quorum quá bán cho N = 1..5 nút controller:
   N | Quorum cần | Chịu tối đa | Mất 1 nút | Mất 2 nút | Đánh giá
   --+------------+-------------+-----------+-----------+-----------------------------------------
   1 |     1/1    |    0 nút    | MẤT QUORUM | MẤT QUORUM | Chỉ dùng máy dev (SPOF)
   2 |     2/2    |    0 nút    | MẤT QUORUM | MẤT QUORUM | BẪY SỐ CHẴN: tốn 2 máy, chịu lỗi vẫn = 0!
   3 |     2/3    |    1 nút    | SỐNG      | MẤT QUORUM | Chuẩn production nhỏ/vừa
   4 |     3/4    |    1 nút    | SỐNG      | MẤT QUORUM | BẪY SỐ CHẴN: tốn 4 máy, chịu lỗi vẫn = 1!
   5 |     3/5    |    2 nút    | SỐNG      | SỐNG      | Production quan trọng cao (chịu 2 nút chết)

2) Mô phỏng cụm 3 KRaft Controller (C1 Active, C2 &amp; C3 Standby, quorum=2/3):
   [commit offset=0, term=1] REGISTER_BROKER B1 (acks=3/3: C1,C2,C3)
   [commit offset=1, term=1] REGISTER_BROKER B2 (acks=3/3: C1,C2,C3)
   [commit offset=2, term=1] REGISTER_BROKER B3 (acks=3/3: C1,C2,C3)
   [commit offset=3, term=1] CREATE_TOPIC labflow.bookings (6 partitions) (acks=3/3: C1,C2,C3)
   [commit offset=4, term=1] CREATE_TOPIC labflow.iot.telemetry (3 partitions) (acks=3/3: C1,C2,C3)

3) Giết Active Controller C1 (còn C2 và C3 sống = 2/3 &gt;= quorum):
   Bầu cử thành công -&gt; Active Controller mới: C2 | term=2 | phiếu=2/3 | đã có sẵn 5/5 bản ghi __cluster_metadata trong RAM (không phải nạp lại từ ZooKeeper)
   Ghi metadata mới sau failover -&gt; committed=true (offset=5, term=2, acks=2/3: C2,C3)

4) Giết tiếp Standby C3 (chỉ còn C2 sống = 1/3 &lt; quorum 2):
   Kiểm tra quorum sau khi C3 chết: Còn 1/3 nút sống &lt; quorum 2 -&gt; KHÔNG bầu được Active Controller mới
   Thử tạo topic mới khi mất quorum -&gt; committed=false | CHỈ CÓ 1/3 nút sống &lt; quorum 2 -&gt; TỪ CHỐI ghi metadata để chống split-brain</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dựng 2 hoặc 4 nút controller ("cho tiết kiệm 1 máy") hoặc đổi <code>CLUSTER_ID</code> trên volume cũ.</strong> Như bảng ở Demo 3 chứng minh bằng con số, nhóm 2 controller cần <code>2/2</code> phiếu — chỉ cần rớt <em>một trong hai</em> máy là mất quorum ngay, nghĩa là trả tiền 2 máy nhưng độ ổn định còn <strong>kém hơn</strong> chạy 1 máy (gấp đôi nguy cơ hỏng phần cứng mà sức chịu lỗi vẫn bằng 0)! Luôn chọn <strong>số lẻ</strong> nút controller voter (<strong>3</strong> để chịu mất 1 nút, <strong>5</strong> để chịu mất 2 nút). Thứ hai, mọi nút trong cùng một cụm KRaft bắt buộc dùng chung đúng một <code>CLUSTER_ID</code> và mang <code>KAFKA_NODE_ID</code> khác nhau; nếu bạn đổi <code>CLUSTER_ID</code> mà giữ lại volume đĩa cũ, broker sẽ từ chối khởi động vì không khớp tệp <code>meta.properties</code> trên đĩa.</p></div>

<h3>5. Dựng cụm 3 broker KRaft (Kafka 4.4.0) và cấu hình client Node.js / Spring Boot</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>, bạn đã có tệp Compose 1 node gọn nhẹ để code hằng ngày. Khi muốn tự tay quan sát phân bổ leader nhiều máy, tắt một container và nhìn KRaft chuyển leader ngay trên máy cá nhân (Mac/Windows/Linux có Docker), bạn dùng tệp <code>docker-compose.cluster.yml</code> 3 node chế độ gộp vai dưới đây. Chú ý ba thay đổi lớn so với bản 1 node: (1) mỗi dịch vụ có <code>KAFKA_NODE_ID</code> riêng (<code>1</code>, <code>2</code>, <code>3</code>) và cổng máy host riêng (<code>9092</code>, <code>9094</code>, <code>9096</code>); (2) cả 3 dùng chung một <code>CLUSTER_ID</code> và liệt kê đủ cả 3 voter trong <code>KAFKA_CONTROLLER_QUORUM_VOTERS</code>; và (3) các topic nội bộ như <code>__consumer_offsets</code> nay nâng hệ số nhân bản lên <code>3</code>. <em>(Đoạn YAML cùng các lệnh CLI và mã client dưới đây không chạy trong bài — cần Docker / cụm Kafka chạy trên máy bạn; cơ chế định tuyến, failover và quorum tương đương đã chạy thật ở Demo 1–3 phía trên.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.cluster.yml — Cụm 3 node Apache Kafka 4.4.0 KRaft (chế độ gộp vai cho lab cục bộ)</span>
services:
  kafka-1:
    image: apache/kafka:4.4.0
    container_name: kafka-1
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      CLUSTER_ID: "MkU3OEVBNTcwNTJENDM2Qk"
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka-1:9093,2@kafka-2:9093,3@kafka-3:9093
      KAFKA_LISTENERS: PLAINTEXT_INTERNAL://0.0.0.0:29092,PLAINTEXT_HOST://0.0.0.0:9092,CONTROLLER://0.0.0.0:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT_INTERNAL://kafka-1:29092,PLAINTEXT_HOST://localhost:9092
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT_INTERNAL:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT_INTERNAL
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 3
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 3
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 2
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"

  kafka-2:
    image: apache/kafka:4.4.0
    container_name: kafka-2
    ports:
      - "127.0.0.1:9094:9094"
    environment:
      KAFKA_NODE_ID: 2
      KAFKA_PROCESS_ROLES: broker,controller
      CLUSTER_ID: "MkU3OEVBNTcwNTJENDM2Qk"
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka-1:9093,2@kafka-2:9093,3@kafka-3:9093
      KAFKA_LISTENERS: PLAINTEXT_INTERNAL://0.0.0.0:29092,PLAINTEXT_HOST://0.0.0.0:9094,CONTROLLER://0.0.0.0:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT_INTERNAL://kafka-2:29092,PLAINTEXT_HOST://localhost:9094
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT_INTERNAL:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT_INTERNAL
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 3
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 3
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 2
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"

  kafka-3:
    image: apache/kafka:4.4.0
    container_name: kafka-3
    ports:
      - "127.0.0.1:9096:9096"
    environment:
      KAFKA_NODE_ID: 3
      KAFKA_PROCESS_ROLES: broker,controller
      CLUSTER_ID: "MkU3OEVBNTcwNTJENDM2Qk"
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka-1:9093,2@kafka-2:9093,3@kafka-3:9093
      KAFKA_LISTENERS: PLAINTEXT_INTERNAL://0.0.0.0:29092,PLAINTEXT_HOST://0.0.0.0:9096,CONTROLLER://0.0.0.0:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT_INTERNAL://kafka-3:29092,PLAINTEXT_HOST://localhost:9096
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT_INTERNAL:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT_INTERNAL
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 3
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 3
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 2
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code></pre>

<div class="callout ok"><p><strong>Static voters vs. Dynamic Quorum (KIP-853) trên Apache Kafka 4.x:</strong> Tệp Compose cho máy lab phía trên dùng <code>KAFKA_CONTROLLER_QUORUM_VOTERS</code> (<code>controller.quorum.voters</code> — danh sách voter tĩnh) cho gọn, nhưng khi muốn thêm/bớt controller phải sửa cấu hình và khởi động lại. Trên Kafka 4.x, KRaft hỗ trợ <strong>Dynamic Quorum (KIP-853)</strong> cấu hình bằng <code>controller.quorum.bootstrap.servers</code>, cho phép thêm hoặc gỡ nút controller trực tiếp mà không cần restart cả cụm bằng lệnh <code>kafka-metadata-quorum.sh add-controller</code> và <code>kafka-metadata-quorum.sh remove-controller</code>.</p></div>

<p>Khi cả ba container đã chạy trên máy bạn, hãy dùng bộ công cụ CLI chính chủ để soi trực tiếp KRaft quorum và bảng phân bổ leader (chạy ở máy bạn để thấy kết quả thật):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Soi trạng thái KRaft controller quorum (ai là Active Controller, epoch, danh sách voter)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-metadata-quorum.sh --bootstrap-server kafka-1:29092 describe --status

<span class="tok-comment"># 2. Soi độ trễ nhân bản metadata của từng nút controller</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-metadata-quorum.sh --bootstrap-server kafka-1:29092 describe --replication

<span class="tok-comment"># 3. Tạo topic labflow.bookings với 6 partition và hệ số nhân bản 3</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:29092 --create --topic labflow.bookings --partitions 6 --replication-factor 3

<span class="tok-comment"># 4. Soi xem broker nào làm leader từng partition (các cột Leader, Replicas, Isr)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:29092 --describe --topic labflow.bookings

<span class="tok-comment"># 5. Cố tình tắt broker 2 rồi chạy lại --describe để tận mắt thấy leader chuyển nhà!</span>
docker stop kafka-2</code></pre>
<p>Chạy ở máy bạn để thấy output thật: lệnh <code>kafka-metadata-quorum.sh describe --status</code> in các trường gồm <code>ClusterId</code>, <code>LeaderId</code> (mã nút Active Controller), <code>LeaderEpoch</code>, <code>HighWatermark</code> và <code>CurrentVoters</code>; còn lệnh <code>--replication</code> in bảng các cột <code>NodeId</code>, <code>LogEndOffset</code>, <code>Lag</code> và <code>State</code> (<code>Leader</code> hay <code>Follower</code>). Để bạn biết cách đọc các cột của <code>kafka-topics.sh --describe</code> trước và sau <code>docker stop kafka-2</code>, dưới đây là <strong>mẫu minh hoạ cấu trúc cột (minh hoạ, không phải output đã chạy — hãy chạy trên Docker máy bạn để thấy kết quả thật)</strong>:</p>

<pre><code class="language-text">[MINH HOẠ CẤU TRÚC CỘT — không phải output đã chạy]
# Trước khi docker stop kafka-2:
Topic: labflow.bookings  Partition: 1  Leader: 2  Replicas: 2,3,1  Isr: 2,3,1
# Sau khi docker stop kafka-2:
Topic: labflow.bookings  Partition: 1  Leader: 3  Replicas: 2,3,1  Isr: 3,1</code></pre>

<table>
  <thead>
    <tr>
      <th>Cột</th>
      <th>Trước <code>docker stop kafka-2</code></th>
      <th>Sau <code>docker stop kafka-2</code></th>
      <th>Cách đọc kết quả</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>Leader</code></td>
      <td><code>2</code></td>
      <td><code>3</code></td>
      <td>Active Controller đã bầu broker <code>3</code> (còn sống trong ISR) lên làm leader mới nhận ghi/đọc.</td>
    </tr>
    <tr>
      <td><code>Replicas</code></td>
      <td><code>2,3,1</code></td>
      <td><code>2,3,1</code></td>
      <td>Danh sách bản sao được phân bổ giữ nguyên; số đứng đầu (<code>2</code>) vẫn là <em>preferred leader</em>.</td>
    </tr>
    <tr>
      <td><code>Isr</code></td>
      <td><code>2,3,1</code></td>
      <td><code>3,1</code></td>
      <td>Broker <code>2</code> bị loại khỏi tập In-Sync Replicas cho tới khi bật lại và chép bắt kịp.</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Cảnh báo về quorum sau khi dừng <code>kafka-2</code>:</strong> Vì cụm lab 3 node này chạy chế độ gộp vai (3 controller voter), khi dừng <code>kafka-2</code> thì quorum 3 controller chỉ còn <strong>2/3 nút sống</strong> — vẫn đạt quá bán nên failover leader và thay đổi metadata vẫn chạy được. Tuy nhiên, nếu bạn <strong>dừng thêm một node nữa</strong> (chỉ còn <code>1/3</code> nút &lt; quorum 2), cụm sẽ mất quorum hoàn toàn và không thể bầu leader hay ghi metadata mới cho tới khi có ít nhất 2 controller sống lại.</p></div>

<p>Về phía ứng dụng, luôn truyền danh sách nhiều broker khởi điểm vào <code>bootstrap.servers</code> — cả ở Node.js (KafkaJS) lẫn Java / Spring Boot (<em>không chạy trong bài — cần cụm Kafka thật; nhớ kiểm hoạt động bảo trì của KafkaJS trên GitHub/npm hoặc cân nhắc <code>@confluentinc/kafka-javascript</code> cho dự án Node.js production</em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js (KafkaJS) — truyền đủ danh sách seed broker, tuyệt đối không truyền 1 máy</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-booking-api',
  brokers: ['localhost:9092', 'localhost:9094', 'localhost:9096'],
});</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot (application.yml) — danh sách seed broker cách nhau bằng dấu phẩy</span>
spring:
  kafka:
    bootstrap-servers: localhost:9092,localhost:9094,localhost:9096</code></pre>

<h3>6. Kiến trúc thực tế, kịch bản sự cố và góc kẻ xấu</h3>
<p><strong>Bằng chứng kiến trúc cụm từ blog kỹ thuật chính thức:</strong></p>
<ul>
  <li><strong>Cloudflare (19/07/2022 — bài blog chính thức <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>):</strong> Dùng Kafka trên production từ năm 2014 để xử lý hơn một nghìn tỉ tin nhắn liên dịch vụ trong tám năm, Cloudflare vận hành <strong>14 cụm Kafka riêng biệt (khoảng 330 node đặt ở nhiều trung tâm dữ liệu)</strong>, trong đó cụm <em>Messagebus</em> quy định một kiểu thông điệp Protobuf cho mỗi topic. <em>(Suy luận của bài, không phải lời Cloudflare: tách workload ra nhiều cụm riêng thay vì gom tất cả vào một siêu cụm là mẫu kiến trúc phổ biến ở quy mô lớn nhằm thu hẹp phạm vi ảnh hưởng và cô lập cấu hình giữa các đội.)</em></li>
</ul>

<div class="callout warn"><p><strong>Kịch bản sự cố giả định — Lệch Leader âm thầm sau lần bảo trì cuốn chiếu (kịch bản minh hoạ, không gán cho công ty nào):</strong></p>
<ul>
  <li><strong>Diễn biến:</strong> Trong một đợt vá hệ điều hành trên cụm 3 broker (<code>B1</code>, <code>B2</code>, <code>B3</code>), kỹ sư khởi động lại <code>B1</code> trong khi trước đó cụm đã cấu hình <code>auto.leader.rebalance.enable=false</code> để tránh dao động bầu cử giữa giờ cao điểm. Toàn bộ leader của <code>B1</code> chuyển sang <code>B2</code> và <code>B3</code>. Khi <code>B1</code> bật lại xong, nó vào lại ISR với vai trò follower — giữ <strong>0 leader</strong> — và không ai chạy cân bằng tay. Sau đó <code>B3</code> tiếp tục restart để vá, đẩy hầu hết leader dồn lên <code>B2</code> (giống kịch bản lệch 5/1/0 ở Demo 1). Hệ thống giám sát máy sống vẫn báo xanh vì đủ 3 broker, mãi tới giờ cao điểm CPU và card mạng của máy ôm leader chạm trần, độ trễ ghi p99 tăng vọt và producer timeout dây chuyền.</li>
  <li><strong>Cách phòng và xử lý:</strong> (1) Đặt cảnh báo trực tiếp theo <strong>số leader trên từng broker</strong> (leader count/broker) và độ lệch CPU/mạng giữa các broker, không chỉ cảnh báo broker chết hay thiếu bản sao; (2) cân nhắc giữ bật <code>auto.leader.rebalance.enable</code> nếu không có chính sách vận hành cấm; và (3) khi đã tắt tự cân bằng, phải đưa bước chạy bầu preferred leader (<code>kafka-leader-election.sh --election-type preferred</code> — tra cờ chính xác trong tài liệu chính thức) cùng lệnh <code>kafka-topics.sh --describe</code> thành bước chốt bắt buộc trong mọi runbook bảo trì/restart.</li>
</ul></div>

<div class="note-ct"><p><strong>Liên hệ thực tế từ cuongthai.com (cơ chế lease &amp; heartbeat):</strong> Trong module CT Work của cuongthai.com, mỗi agent AI nhận việc theo cơ chế <strong>lease</strong> (thuê việc có hạn) và phải gửi <strong>heartbeat</strong> đều đặn; một bộ quét chạy mỗi 60 giây thấy lease hết hạn sẽ gắn cờ Blocked và báo người phụ trách để công việc không bị treo vĩnh viễn. Active Controller của Kafka dùng đúng triết lý sống-chết y hệt ở quy mô cụm: từng broker đều đặn gửi nhịp tim về controller, hễ quá hạn không thấy hồi âm thì controller lập tức cô lập broker đó và giao lại quyền leader cho bản sao khác. Đồng thời nhớ kỷ luật tài nguyên trên VPS 6 GB RAM của cuongthai.com (nơi build Docker nặng từng bị hệ điều hành giết <code>exit 137</code>): chỉ dựng cụm 3 broker Kafka trên máy cá nhân dư RAM để học lab hoặc trên máy chủ riêng trên production — không bao giờ nhét cụm Kafka vào chung một VPS nhỏ đang chạy PostgreSQL.</p></div>

<p><strong>Nếu… thì sao?</strong></p>
<ul>
  <li><strong>Nếu chính Active Controller bị sập trong lúc các data broker vẫn sống khoẻ?</strong> Luồng ghi và đọc vào các leader partition hiện hành vẫn chảy bình thường không đứt quãng! Cùng lúc đó, một Standby Controller trong KRaft quorum thắng bầu cử nhiệm kỳ mới (miễn vẫn còn quá bán nút sống) và lập tức tiếp quản vai trò quản trị nhờ bản <code>__cluster_metadata</code> đã nằm sẵn trong RAM.</li>
  <li><strong>Nếu đứt cáp mạng chia cụm 3 controller thành 1 máy (bên A) và 2 máy (bên B)?</strong> Bên B có <code>2/3</code> nút (đạt quorum) nên tiếp tục bầu Active Controller và hoạt động bình thường. Bên A chỉ có <code>1/3</code> nút (không đủ quorum) nên không bầu được controller và từ chối mọi thay đổi metadata — chặn tuyệt đối tình huống chia đôi não.</li>
  <li><strong>Nếu bạn thêm Broker 4 mới tinh vào cụm 3 broker đang chạy?</strong> Các partition của topic cũ <em>không</em> tự động dịch chuyển sang Broker 4! Chỉ những topic tạo mới sau đó mới đặt partition lên Broker 4, trừ khi bạn chủ động chạy lệnh chia lại partition (reassign — học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>).</li>
</ul>

<p><strong>Góc kẻ xấu — bề mặt tấn công tầng cụm/controller và cách phòng:</strong></p>
<ul>
  <li><strong>Hở cổng Controller (<code>9093</code>) hoặc cổng liên-broker:</strong> Nếu cấu hình nhầm gắn cổng <code>CONTROLLER</code> hay cổng nhân bản giữa các broker ra địa chỉ mạng công cộng mà không bật mã hoá/xác thực, kẻ xấu đứng trong cùng mạng có thể giả mạo nút cụm, nghe lén dữ liệu đang nhân bản giữa các broker hoặc gửi gói tin phá rối vòng đồng thuận quorum. <em>Cách phòng:</em> khoá chặt <code>CONTROLLER</code> và listener liên-broker trong mạng nội bộ riêng (private subnet), dựng tường lửa chỉ cho đúng IP của các nút trong cụm nối tới nhau, và bật TLS + SASL + ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</li>
  <li><strong>Mở trần cổng bootstrap (<code>9092</code>) ra internet:</strong> Gắn <code>0.0.0.0:9092</code> trên máy chủ cloud mà quên đóng firewall cho phép bất kỳ ai ngoài internet gửi một gói Metadata request để đọc sạch danh sách tên topic nội bộ, hoặc mở hàng nghìn kết nối làm cạn file descriptor của broker. <em>Cách phòng:</em> trên máy học luôn ràng vào <code>127.0.0.1</code>; trên production đặt cụm trong mạng riêng, bắt buộc xác thực và đặt giới hạn số kết nối theo client.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Tách cụm controller chuyên biệt khỏi broker trên production:</strong> Cụm production bố trí <strong>3 nút KRaft controller chuyên biệt</strong> (hoặc 5 với hệ thống lõi cực kỳ quan trọng) rải đều trên 3 vùng dữ liệu (availability zones) khác nhau, tách hẳn khỏi các máy broker để tải ghi/đọc nặng không bao giờ làm nghẽn nhịp tim controller và có thể nâng cấp từng tầng độc lập.</li>
  <li><strong>Cấu hình nhận biết tủ máy / vùng (<code>broker.rack</code>):</strong> Đội hạ tầng gắn nhãn vùng địa lý cho từng broker (vd <code>ap-southeast-1a</code>, <code>1b</code>, <code>1c</code>) để controller tự động đặt các bản sao của một partition trên các vùng <em>khác nhau</em> — mất nguyên một vùng vẫn còn bản sao sống sót.</li>
  <li><strong>Quản trị bằng mã (Terraform / GitOps) và nâng cấp cuốn chiếu:</strong> Toàn bộ cấu hình broker, <code>CLUSTER_ID</code>, chứng chỉ TLS và danh sách topic nằm trong Git (hoặc dùng Strimzi Operator trên Kubernetes). Khi nâng cấp phiên bản Kafka, đội vận hành khởi động lại từng broker một và chỉ bước sang máy kế tiếp khi chỉ số <em>Under-Replicated Partitions</em> (partition thiếu bản sao) đã về <code>0</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>).</li>
  <li><strong>Đặt cảnh báo trạng thái controller và độ lệch leader:</strong> Bảng điều khiển giám sát luôn báo động ngay nếu tổng số Active Controller trong cụm khác <code>1</code>, nếu số leader bị dồn lệch hẳn về một broker (leader skew), hoặc khi bất kỳ broker nào rớt khỏi cụm.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Broker trong Kafka là gì, và vì sao trên production thường dựng tối thiểu 3 broker thay vì 1?"</strong><br>
  <em>Trả lời mẫu:</em> Broker là một tiến trình máy chủ Kafka lưu các tệp log partition trên đĩa và phục vụ yêu cầu ghi/đọc của client. Chạy tối thiểu 3 broker giúp loại bỏ điểm lỗi đơn lẻ nhờ nhân bản dữ liệu, mở rộng thông lượng đĩa/mạng theo chiều ngang, cho phép nâng cấp cuốn chiếu không gián đoạn và đủ số lẻ 3 nút controller để chịu được 1 máy hỏng.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Có phải mọi gói tin đều đi qua broker đứng đầu danh sách <code>bootstrap.servers</code> không?" — Không; <code>bootstrap.servers</code> chỉ dùng để xin bản đồ metadata ban đầu. Sau bước đó, client nối thẳng tới broker giữ vai leader của từng partition.<br>
  <em>Lỗi hay gặp:</em> Tưởng <code>bootstrap.servers</code> là proxy trung chuyển dữ liệu hoặc tưởng cụm Kafka có một "broker Master" gánh hết mọi lượt ghi.</li>

  <li><strong>Fresher / 1 năm — "Trong cụm Kafka 3 broker, có phải 1 máy làm Leader còn 2 máy kia làm Follower không?"</strong><br>
  <em>Trả lời mẫu:</em> Không. Vai trò Leader và Follower trong Kafka gắn <em>theo từng partition</em> chứ không gắn theo cả máy. Trên một cụm 3 broker cân bằng, Broker 1 làm leader cho một phần số partition và đồng thời làm follower cho các partition còn lại, nên tải ghi và đọc trải đều ra cả 3 máy.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Nếu sau sự cố, 90% leader dồn hết về Broker 1 thì chuyện gì xảy ra?" — Hiện tượng <em>leader skew</em> (lệch leader): riêng Broker 1 bị quá tải CPU và băng thông mạng (gánh cả ghi từ producer lẫn fetch từ follower), trong khi 2 broker kia rảnh rỗi cho tới khi chạy cân bằng lại preferred leader.<br>
  <em>Lỗi hay gặp:</em> Nhầm mô hình leader theo partition của Kafka với mô hình 1 máy Primary duy nhất của PostgreSQL/MySQL truyền thống.</li>

  <li><strong>1–2 năm — "Controller trong Kafka làm nhiệm vụ gì, và vì sao Kafka bỏ ZooKeeper chuyển sang KRaft?"</strong><br>
  <em>Trả lời mẫu:</em> Active Controller là nút điều phối duy nhất chịu trách nhiệm theo dõi nhịp tim broker, quản lý metadata topic/partition và bầu leader mới cho partition khi có broker sập. Kafka thay ZooKeeper bằng KRaft (sẵn sàng production ở bản 3.3, bỏ hẳn ZooKeeper từ bản 4.0) để không phải vận hành hai hệ phân tán riêng rẽ, gom toàn bộ metadata vào một nhật ký duy nhất <code>__cluster_metadata</code>, và tăng tốc failover controller nhờ các Standby Controller luôn giữ sẵn metadata trong RAM.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao số nút KRaft controller luôn chọn số lẻ 3 hoặc 5 chứ không chọn 2 hoặc 4?" — Vì đồng thuận Raft cần quá bán <code>⌊N/2⌋ + 1</code>. Cụm 2 nút đòi đủ 2/2 phiếu (chịu lỗi = 0, tệ hơn 1 nút), còn cụm 4 nút đòi 3/4 phiếu (chịu lỗi vẫn chỉ = 1, phí hẳn máy thứ 4).<br>
  <em>Lỗi hay gặp:</em> Trả lời "Kafka 4.x vẫn cần ZooKeeper để lưu offset của consumer" — consumer offset đã chuyển sang topic nội bộ <code>__consumer_offsets</code> từ Kafka 0.9, còn ZooKeeper đã bị xoá hoàn toàn ở Kafka 4.x.</li>

  <li><strong>3+ năm / Senior — "Giả sử Broker 2 bị treo GC kéo dài, Controller bầu Broker 3 làm leader mới cho Partition 1, rồi vài giây sau Broker 2 tỉnh lại. Kafka ngăn ghi chồng chia đôi não bằng cách nào?"</strong><br>
  <em>Trả lời mẫu:</em> Kafka chặn split-brain qua nhiều lớp phối hợp. Thứ nhất, producer gửi request <code>Produce</code> (không mang leader epoch) nhầm tới broker đã bị phế truất <code>B2</code> sẽ nhận lỗi <code>NOT_LEADER_OR_FOLLOWER</code>, tự làm mới metadata rồi gửi lại thẳng sang leader mới <code>B3</code>. Thứ hai, mỗi lần đổi leader, Controller tăng <code>leaderEpoch</code> (số nhiệm kỳ tăng dần) trong <code>__cluster_metadata</code>; follower và broker kiểm tra epoch này trong các yêu cầu <code>Fetch</code> và nhân bản (trả <code>FENCED_LEADER_EPOCH</code> nếu gặp epoch cũ). Thứ ba, ngay cả khi zombie <code>B2</code> kịp ghi tạm một bản ghi cục bộ trước khi biết mình bị phế truất, bản ghi đó không thể commit nếu không đủ ISR xác nhận theo <code>acks=all</code> (Bài 1.3), và khi <code>B2</code> quay lại nó sẽ dựa vào <code>leaderEpoch</code> để cắt bỏ phần chưa commit bị lệch.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Nếu đứt mạng cô lập chính Active Controller ở phía thiểu số (1/3 nút) thì sao?" — Controller phía thiểu số không gom đủ 2/3 phiếu quá bán nên không thể commit thay đổi metadata mới nào, trong khi phía đa số (2/3 nút) bầu Active Controller mới ở nhiệm kỳ (term) cao hơn.<br>
  <em>Lỗi hay gặp:</em> Nói rằng request <code>Produce</code> mang <code>leaderEpoch</code> và bị trả <code>FENCED_LEADER_EPOCH</code> trực tiếp — thực tế <code>Produce</code> nhận <code>NOT_LEADER_OR_FOLLOWER</code>, còn <code>FENCED_LEADER_EPOCH</code> xuất hiện ở request có kèm epoch như <code>Fetch</code>/nhân bản của follower, kết hợp cùng ISR và <code>acks=all</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/kafka-1-2-broker-cluster/01-mo-phong-cum-leader-routing.mjs</code>, rồi tăng quy mô sự kiện: <code>EVENTS=1200 node chay/kafka-1-2-broker-cluster/01-mo-phong-cum-leader-routing.mjs</code>. So sánh số lượt ghi và số lượt follower fetch trên <code>B1</code>, <code>B2</code>, <code>B3</code> giữa kịch bản cân bằng và kịch bản lệch leader.</li>
    <li>Chạy <code>node chay/kafka-1-2-broker-cluster/02-mo-phong-controller-failover.mjs</code>, sau đó thử giết một broker khác: <code>KILL_BROKER=3 node chay/kafka-1-2-broker-cluster/02-mo-phong-controller-failover.mjs</code>. Kiểm tra xem đúng hai partition nào phải đổi leader (<code>P2</code> và <code>P5</code>), xác nhận <code>epoch</code> tăng lên <code>1</code> và <code>zombieWritesRejected = 2</code>.</li>
    <li>Mở <code>chay/kafka-1-2-broker-cluster/03-mo-phong-kraft-quorum.mjs</code>, đổi cụm mô phỏng từ 3 nút <code>[1, 2, 3]</code> sang 5 nút <code>[1, 2, 3, 4, 5]</code>, chạy lại và xác nhận rằng sau khi giết cả <code>C1</code> lẫn <code>C3</code>, cụm vẫn còn <code>3/5</code> nút sống (đạt quorum) nên thao tác ghi metadata mới vẫn <code>committed=true</code>.</li>
    <li><em>Tuỳ chọn (nếu máy bạn có Docker):</em> lưu tệp <code>docker-compose.cluster.yml</code> 3 node ở Mục 5, bật bằng <code>docker compose -f docker-compose.cluster.yml up -d</code>, chạy <code>kafka-metadata-quorum.sh describe --status</code> và <code>kafka-topics.sh --describe</code>, rồi gõ <code>docker stop kafka-2</code> để tận mắt thấy leader chuyển sang broker khác.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Ở Demo 1 (<code>EVENTS=1200</code>), bạn thấy rõ tải cân bằng (400/400/400) so với lệch leader (1001/199/0 — mức lệch ±1 so với tỉ lệ lý thuyết 5/6 là 1000/200/0 là do hàm <code>demoHash</code> chia lẻ chuỗi key qua các partition, kết quả đúng theo mã và đã kiểm chạy thật); ở Demo 2 (<code>KILL_BROKER=3</code>), <code>P2</code> và <code>P5</code> failover sạch sẽ không mất bản ghi nào; và ở Demo 3 bản 5 nút, cụm vẫn commit được metadata sau khi mất 2 controller.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Broker (Máy chủ Kafka)</span><span class="v">Một tiến trình máy chủ Kafka mang <code>node.id</code> duy nhất, lưu log các partition trên đĩa và phục vụ ghi/đọc.</span></div>
  <div class="kv"><span class="k">Cluster (Cụm)</span><span class="v">Tập hợp nhiều broker liên kết dưới cùng một <code>CLUSTER_ID</code> để chịu lỗi và mở rộng thông lượng theo chiều ngang.</span></div>
  <div class="kv"><span class="k">Bootstrap Servers (Máy chủ khởi điểm)</span><span class="v">Danh sách địa chỉ broker mồi để client xin bản đồ metadata cụm lần đầu trước khi nối thẳng tới từng leader.</span></div>
  <div class="kv"><span class="k">Partition Leader / Follower (Trưởng / Bản sao phân vùng)</span><span class="v">Vai trò gắn theo từng partition: Leader nhận ghi và đọc mặc định; Follower liên tục kéo bản ghi từ Leader về chép theo.</span></div>
  <div class="kv"><span class="k">Preferred Leader &amp; Leader Skew (Leader ưu tiên &amp; Lệch leader)</span><span class="v">Bản sao được chỉ định làm leader mặc định; lệch leader xảy ra khi nhiều leader dồn vào một broker gây quá tải cục bộ.</span></div>
  <div class="kv"><span class="k">Active Controller (Bộ điều phối cụm đang cầm quyền)</span><span class="v">Nút điều phối duy nhất theo dõi nhịp tim broker, quản lý metadata cụm và bầu leader mới khi có broker sập.</span></div>
  <div class="kv"><span class="k">Leader Epoch (Nhiệm kỳ leader)</span><span class="v">Số nhiệm kỳ tăng dần mỗi lần đổi leader của một partition, được kiểm trong Fetch/nhân bản và cắt log lệch để chặn zombie leader.</span></div>
  <div class="kv"><span class="k">KRaft (Kafka Raft) &amp; Quorum (Số phiếu quá bán)</span><span class="v">Cơ chế đồng thuận metadata tích hợp sẵn thay ZooKeeper từ Kafka 4.x; dùng số lẻ voter (3 hoặc 5) với ngưỡng quá bán <code>⌊N/2⌋ + 1</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một <strong>broker</strong> là một máy chủ Kafka; trên production luôn dựng <strong>cụm nhiều broker</strong> (tối thiểu 3) để tránh điểm lỗi đơn lẻ, chia tải I/O theo chiều ngang và nâng cấp cuốn chiếu không downtime.</li>
  <li>Client chỉ dùng <code>bootstrap.servers</code> để lấy bản đồ metadata cụm, rồi mở kết nối <strong>trực tiếp tới Leader của từng partition</strong> — luôn khai báo nhiều địa chỉ khởi điểm, không bao giờ điền đúng 1 máy.</li>
  <li><strong>Leader và Follower gắn theo từng partition</strong>, không gắn theo cả máy: mỗi broker khoẻ mạnh đồng thời làm leader cho vài partition và làm follower cho các partition khác để chia đều tải.</li>
  <li>Cả cụm chỉ có đúng một <strong>Active Controller</strong> theo dõi nhịp tim broker, ghi mọi thay đổi trạng thái vào <code>__cluster_metadata</code> và tăng <code>leaderEpoch</code> khi failover; producer gửi nhầm broker cũ nhận <code>NOT_LEADER_OR_FOLLOWER</code>, còn kiểm epoch trong Fetch/nhân bản cùng ISR (<code>acks=all</code>) chặn zombie leader gây split-brain.</li>
  <li><strong>KRaft</strong> thay thế hoàn toàn ZooKeeper từ Apache Kafka 4.0 (hiện hành 4.4.0), gom vận hành về một hệ thống duy nhất với Standby Controller ấm trong RAM, controller tách vai trên production và Dynamic Quorum (KIP-853).</li>
  <li>Luôn đặt <strong>số lẻ nút controller voter</strong> (3 nút chịu mất 1, 5 nút chịu mất 2) — số chẵn như 2 hay 4 tốn thêm máy chủ mà không tăng thêm mức chịu lỗi.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Nguồn gốc cho kiến trúc KRaft, bảng cấu hình broker/controller và quản trị cụm trên Apache Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent — Giới thiệu kiến trúc Apache Kafka</span><span class="lc-sub">Tổng quan trực quan về broker, cụm nhiều máy, leader/follower theo partition và truyền luồng sự kiện.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Hướng dẫn Apache Kafka</span><span class="lc-sub">Tài liệu thực hành về KRaft quorum, bầu preferred leader và thiết kế cụm nhiều broker trên production.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare (2022): 1 nghìn tỉ tin nhắn trên Kafka</span><span class="lc-sub">Cách Cloudflare vận hành 14 cụm Kafka (~330 node ở nhiều trung tâm dữ liệu) từ năm 2014 để xử lý hơn 1 nghìn tỉ tin nhắn liên dịch vụ.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.3 — Replication and in-sync replicas|||1.3 — Nhân bản và ISR",
      slug: "kafka-1-3-replication",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu replication.factor, ISR, High Watermark, min.insync.replicas, unclean leader election và chính xác điều gì xảy ra khi mất một hoặc nhiều broker trong Kafka 4.x.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · Core concepts</span>
<h2>Kafka keeps data safe by replicating partitions across brokers — and only counts replicas that keep up (ISR)</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a>, you saw how a Kafka cluster spreads partition leaders across multiple brokers and uses the Active Controller to fail over when a machine crashes. Yet one crucial question remains: <strong>how does Kafka guarantee that the new leader actually has every record the producer was told "saved"?</strong> This lesson unpacks Kafka's durability engine: <code>replication.factor</code>, <strong>In-Sync Replicas (ISR)</strong>, the <strong>High Watermark (HW)</strong>, the <code>min.insync.replicas</code> + <code>acks=all</code> contract, what happens step by step when one or two brokers die, and the high-stakes switch <code>unclean.leader.election.enable</code>. By the end, you will run three pure Node.js simulations that expose exact loss, stall, and truncation counters — and configure Kafka 4.4.0 clusters safely.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3 — Streaming replication, built for real</a> and <a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Redis 11.1 — Replication: how replicas catch up and stay in sync</a>: you already know the core idea of copying a write log to standby nodes, the trade-off between asynchronous speed and synchronous durability, and the rule that replication protects against hardware loss rather than accidental deletes. This lesson does not repeat PostgreSQL WAL streaming or Redis replica commands — it focuses exclusively on Apache Kafka's partition replication model: dynamic ISR membership, High Watermark read visibility, <code>min.insync.replicas</code> interacting with <code>acks=all</code>, and unclean leader election.</p></div>

<h3>1. Per-partition replication (<code>replication.factor</code>), ISR, and High Watermark</h3>
<p>In Apache Kafka (replication was introduced in version 0.8), durability is built at the <strong>partition</strong> level. When you create a topic with <code>replication.factor=3</code> (often shortened to <code>RF=3</code>) on a 3-broker cluster, Kafka stores <strong>3 complete copies</strong> of every partition across 3 <em>distinct</em> brokers: <strong>1 Leader</strong> and <strong>2 Followers</strong>. Kafka will never place two replicas of the same partition on the same broker, so <code>replication.factor</code> can never exceed the number of brokers in the cluster.</p>
<p>Picture an operations ledger kept in three separate branch offices (<code>B1</code>, <code>B2</code>, <code>B3</code>). Office <code>B1</code> holds the master copy (<strong>Leader</strong>) where every new line is written first. Clerks in <code>B2</code> and <code>B3</code> (<strong>Followers</strong>) continuously phone <code>B1</code> to copy every new line in exact order into their backup books. Now ask yourself a practical question: what if the clerk in <code>B3</code> gets buried in other paperwork and falls 200 lines behind? Should <code>B3</code> still count as a "ready backup" right now?</p>
<p><strong>No — and that is why Kafka invented ISR (In-Sync Replicas).</strong> The <strong>ISR</strong> is the dynamic subset of a partition's replicas (always including the Leader) that are currently caught up with the Leader's log. Every follower continuously sends <code>Fetch</code> requests to the Leader. Two offset markers on every replica determine what is safe and what consumers are allowed to see:</p>
<ul>
  <li><strong>LEO (Log-End-Offset):</strong> The offset of the <em>next</em> record to be appended to a specific broker's local log. If <code>B1</code> holds offsets <code>0, 1, 2, 3</code>, then <code>B1.LEO = 4</code>. Each replica tracks its own local LEO.</li>
  <li><strong>High Watermark (HW):</strong> The offset of the next record that has <em>not yet</em> been replicated across <strong>every replica currently in the ISR</strong> — mathematically, <code>HW = min(LEO of all replicas in ISR)</code>. Every record with <code>offset &lt; HW</code> is considered <strong>committed</strong>, and <strong>consumers are strictly forbidden from reading past the High Watermark</strong>.</li>
</ul>

<div class="callout warn"><p><strong>Do not confuse two different meanings of "commit" in Kafka:</strong> a <strong>committed record (at the broker)</strong> means a record that has been safely replicated across the entire ISR (<code>offset &lt; High Watermark</code>). By contrast, a <strong>committed offset (at the consumer</strong>, taught in <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a>) is simply a bookmark that a consumer saves to record how far it has finished reading. In short: <strong>committed (at the broker) ≠ committed offset (at the consumer, Lesson 3.3)</strong> — they are two completely different concepts!</p></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Leader appends locally</span><span class="lz-d">Producer sends records to Leader <code>B1</code>. <code>B1</code> appends them to its local log; <code>B1.LEO</code> advances, while <code>HW</code> has not moved yet.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Followers pull via Fetch</span><span class="lz-d">Followers <code>B2</code> and <code>B3</code> continuously send <code>Fetch</code> requests to <code>B1</code>, appending missing records in exact offset order so <code>B2.LEO</code> and <code>B3.LEO</code> catch up.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Leader advances HW</span><span class="lz-d">Once every broker in the current <code>ISR</code> has fetched up to offset <code>N</code>, <code>B1</code> advances <code>HW</code> to <code>N</code> and shares the new <code>HW</code> on the next fetch round.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Consumers read up to HW</span><span class="lz-d">Consumers can now read offsets <code>0 .. HW - 1</code>. Anything between <code>HW</code> and <code>Leader.LEO</code> stays invisible to consumers so they never read uncommitted data that could vanish on failover.</span></div>
</div>

<p><strong>Why ISR is dynamic (ISR Shrink &amp; ISR Expand):</strong> Suppose follower <code>B3</code> hits a long JVM GC pause, a saturated disk, or a flaky network link and stops catching up. While <code>B3</code> is still inside the ISR, its stalled <code>LEO</code> holds the entire partition's <strong>High Watermark</strong> back! To prevent one sick broker from freezing consumers and <code>acks=all</code> producers forever, the Leader watches each follower's fetch progress against the timeout <code>replica.lag.time.max.ms</code> (this threshold is measured on the order of <strong>seconds</strong> rather than a few milliseconds — generous enough to ignore brief network blips, strict enough to eject a genuinely stuck broker; see the exact numeric default in the official configuration table at <code>kafka.apache.org/documentation</code>):</p>
<ul>
  <li><strong>ISR Shrink:</strong> If <code>B3</code> fails to fetch or stays behind the Leader's LEO for longer than <code>replica.lag.time.max.ms</code>, the Leader asks the Active Controller to remove <code>B3</code> from the ISR (<code>[B1, B2, B3] → [B1, B2]</code>). The High Watermark immediately jumps forward to <code>min(B1.LEO, B2.LEO)</code>, unblocking consumers and producers — while the partition is flagged as an <strong>Under-Replicated Partition (URP)</strong> because <code>|ISR| &lt; replication.factor</code>.</li>
  <li><strong>ISR Expand:</strong> When <code>B3</code> recovers, it keeps sending <code>Fetch</code> requests until <code>B3.LEO</code> catches up to the Leader's log end. The Leader then adds <code>B3</code> back into the ISR (<code>[B1, B2] → [B1, B2, B3]</code>), and the URP flag clears back to <code>false</code>.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Leader LEO (e.g. 7)</span><span class="lz-v">Latest offset written on Leader <code>B1</code>. Not yet visible to consumers until replicated across all ISR.</span></div>
  <div class="lz-layer"><span class="lz-k">Uncommitted gap (4..6)</span><span class="lz-v">Records written on <code>B1</code> (and possibly <code>B2</code>) while lagging ISR member <code>B3</code> has not fetched them yet. Invisible to consumers.</span></div>
  <div class="lz-layer"><span class="lz-k">High Watermark — HW (4)</span><span class="lz-v"><code>min(LEO of all ISR)</code>. The strict visibility boundary — guarantees any future leader elected from ISR holds everything below HW.</span></div>
  <div class="lz-layer"><span class="lz-k">Committed log (0..3)</span><span class="lz-v">Safely replicated on every ISR broker. Readable by consumers immediately and preserved across clean leader failover.</span></div>
</div>

<p>Run Demo 1 (<code>chay/kafka-1-3-replication/01-mo-phong-isr-high-watermark.mjs</code>) to watch <code>LEO</code>, <code>HW</code>, consumer visibility, <strong>ISR shrink</strong>, <strong>URP</strong>, and <strong>ISR expand</strong> happen with real counters. This is a pure Node.js <strong>simulation</strong> of Kafka's replication protocol (not a real Kafka broker) — note that the <strong>"3 ticks"</strong> threshold (<code>REPLICA_LAG_MAX_TICKS = 3</code>) is purely a simulation stand-in for Kafka's time-based <code>replica.lag.time.max.ms</code>, not an actual Kafka setting:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-1-3-replication/01-mo-phong-isr-high-watermark.mjs</span>
<span class="tok-comment">// Shrink ISR when a follower stalls past REPLICA_LAG_MAX_TICKS (models replica.lag.time.max.ms)</span>
if (this.isr.has(id) &amp;&amp; this.lagTicks.get(id) &gt;= REPLICA_LAG_MAX_TICKS) {
  this.isr.delete(id);
  this.stats.isrShrinks += 1;
}
<span class="tok-comment">// Expand ISR once the recovered follower catches up to the Leader's LEO</span>
if (!this.isr.has(id) &amp;&amp; followerLog.length === leaderLeo) {
  this.isr.add(id);
  this.stats.isrExpands += 1;
}
<span class="tok-comment">// High Watermark = minimum LEO across all replicas currently in ISR</span>
this.highWatermark = Math.min(...[...this.isr].map((id) =&gt; this.leo(id)));</code></pre>
<pre><code class="language-bash">node chay/kafka-1-3-replication/01-mo-phong-isr-high-watermark.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Replication, Follower Fetch, ISR &amp; High Watermark (HW) ===

1) Pha 1 — Cụm khoẻ (replication.factor=3, Leader=B1, Followers=B2,B3):
   Ngay sau khi Leader B1 ghi (follower chưa Fetch): B1.LEO=4 | B2.LEO=0 | B3.LEO=0 | ISR=[B1,B2,B3] | HW=0 | Consumer thấy=0 | Chưa commit=4 | URP=false
   Sau 1 nhịp Fetch bình thường                 : B1.LEO=4 | B2.LEO=4 | B3.LEO=4 | ISR=[B1,B2,B3] | HW=4 | Consumer thấy=4 | Chưa commit=0 | URP=false

2) Pha 2 — Follower B3 bị chậm (GC/đĩa tắc), Leader nhận thêm 3 sự kiện:
   Nhịp 1 (B3 bị treo)                          : B1.LEO=7 | B2.LEO=7 | B3.LEO=4 | ISR=[B1,B2,B3] | HW=4 | Consumer thấy=4 | Chưa commit=3 | URP=false
   Nhịp 2 (B3 bị treo)                          : B1.LEO=7 | B2.LEO=7 | B3.LEO=4 | ISR=[B1,B2,B3] | HW=4 | Consumer thấy=4 | Chưa commit=3 | URP=false
   -&gt; [ISR SHRINK] B3 trễ 3 nhịp (&gt;= 3) -&gt; loại khỏi ISR! ISR=[B1,B2]
   Nhịp 3 (B3 bị treo)                          : B1.LEO=7 | B2.LEO=7 | B3.LEO=4 | ISR=[B1,B2] | HW=7 | Consumer thấy=7 | Chưa commit=0 | URP=true

3) Pha 3 — Follower B3 hồi phục, gửi Fetch đuổi kịp và quay lại ISR:
   -&gt; [ISR EXPAND] B3 đã đuổi kịp LEO=7 -&gt; quay lại ISR! ISR=[B1,B2,B3]
   Sau khi B3 hồi phục và bắt kịp               : B1.LEO=7 | B2.LEO=7 | B3.LEO=7 | ISR=[B1,B2,B3] | HW=7 | Consumer thấy=7 | Chưa commit=0 | URP=false

4) Tổng kết số đếm:
   - Tổng bản ghi ghi vào Leader B1        : 7
   - Số nhịp High Watermark bị ghìm vì B3  : 2
   - Số lần thu hẹp ISR (ISR shrink)       : 1
   - Số lần mở rộng lại ISR (ISR expand)   : 1
   - Bản ghi Consumer đọc được ở cuối      : 7/7</div>

<p>Read those numbers line by line (measured on the authoring machine: macOS arm64, Node v26.8.1 — deterministic counts on every machine):</p>
<ul>
  <li>Right after Leader <code>B1</code> appends 4 records, <code>B1.LEO=4</code> yet <strong>Consumer sees 0 records</strong> because <code>HW=0</code> until <code>B2</code> and <code>B3</code> complete their fetch.</li>
  <li>During Phase 2, <code>B3</code> stalls at <code>LEO=4</code>. For <strong>2 ticks</strong>, even though both <code>B1</code> and <code>B2</code> already hold 7 records, <code>HW</code> stays pinned at <code>4</code> (3 uncommitted records hidden from consumers).</li>
  <li>On Tick 3, <code>B3</code> crosses the lag threshold and is ejected from ISR (<code>ISR=[B1,B2]</code>). Instantly, <code>HW</code> jumps from <code>4</code> to <code>7</code>, consumers read all 7 records, and <code>URP=true</code> signals operators that the partition now has only 2/3 in-sync copies.</li>
  <li>Once <code>B3</code> recovers in Phase 3, it fetches offsets <code>4..6</code>, rejoins ISR, and <code>URP</code> drops back to <code>false</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — leaving Kafka's default <code>default.replication.factor=1</code> in production.</strong> Out of the box, Kafka 4.x ships with <code>default.replication.factor=1</code> so a single-node laptop lab works immediately. If a team forgets to raise it to <code>3</code> on a 3-broker production cluster (or creates a topic with <code>--replication-factor 1</code>), each partition exists on only ONE disk. Losing one broker immediately knocks roughly one-third of your partitions offline — and you cannot even reboot a broker for an OS security patch without downtime. Always enforce <code>replication.factor=3</code> for production topics (and internal topics like <code>__consumer_offsets</code>).</p></div>

<h3>2. The durability trio: <code>replication.factor</code>, <code>min.insync.replicas</code>, and <code>acks=all</code> — what happens when a broker dies?</h3>
<p>Having <code>replication.factor=3</code> alone does <strong>not</strong> guarantee zero data loss! Think about what happens if two followers die so <code>ISR</code> shrinks to just <code>[B1]</code> (only 1 copy left). By default in Apache Kafka 4.x, <code>min.insync.replicas=1</code> — meaning even with <code>acks=all</code>, the Leader says "well, everyone in the <em>current</em> ISR (just me!) has the record, ACK!" If <code>B1</code>'s disk fails five seconds later, those ACKed records vanish forever.</p>
<p>That is why Kafka adds a second broker/topic guard called <strong><code>min.insync.replicas</code></strong> (minimum number of replicas that MUST be in the ISR for a partition to accept a write when the producer sends <code>acks=all</code>). Picture a bank vault rule: <code>acks=all</code> means "wait until every on-duty manager signs the receipt"; <code>min.insync.replicas=2</code> means "at least 2 managers MUST be on duty, otherwise refuse new deposits rather than trusting a single handwritten slip."</p>

<p><strong>Crucial rule (tested in nearly every Kafka interview):</strong> <code>min.insync.replicas</code> is enforced <strong>ONLY when the producer configures <code>acks=all</code></strong> (which is the default in the official <strong>Java Kafka client</strong> since version 3.0 under KIP-679 — third-party clients have their own defaults: KafkaJS also sends <code>acks: -1</code>, but leaves idempotence off, as shown in Section 4; we cover producer retries and <code>delivery.timeout.ms</code> in full detail in <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Lesson 2.3</a>). If a producer explicitly downgrades to <code>acks=1</code> (leader-only ACK) or <code>acks=0</code> (fire-and-forget), the broker no longer uses <code>min.insync.replicas</code> to refuse the write!</p>
<div class="callout ok"><p><strong>New since Kafka 4.0/4.1 — Eligible Leader Replicas (ELR, KIP-966 part 1).</strong> Two things change on new clusters from 4.1 on, where ELR is enabled by default. (1) <em>Strict min ISR:</em> while the ISR is smaller than <code>min.insync.replicas</code>, the High Watermark stops moving. An <code>acks=1</code> write is still accepted, but consumers cannot see it until enough replicas are back. (2) <em>A safe reserve list:</em> because of that rule, some replicas that have just left the ISR are still known to hold every committed record. The controller remembers them as the ELR, and when the ISR is empty it elects one of them instead of leaving the partition offline or losing data. One side effect: a <code>min.insync.replicas</code> set on individual brokers is removed, so set it per topic or at cluster level. Source: <a href="https://kafka.apache.org/44/operations/eligible-leader-replicas/" target="_blank" rel="noopener">Apache Kafka 4.4 — Eligible Leader Replicas</a>.</p></div>

<p>Compare the three possible values of <code>min.insync.replicas</code> on a standard 3-broker cluster (<code>replication.factor=3</code>, <code>acks=all</code>):</p>

<table>
  <thead>
    <tr>
      <th>Configuration (<code>acks=all</code>)</th>
      <th>Max brokers lost &amp; still writing</th>
      <th>Minimum surviving copies per ACKed write</th>
      <th>Behavior when 1 broker dies</th>
      <th>Production verdict</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>RF=3, min.insync.replicas=1</code> (Kafka 4.x broker default)</td>
      <td>Up to 2 brokers</td>
      <td>1 copy (Leader alone when ISR shrinks to 1)</td>
      <td>Writes keep succeeding, even down to 1 single copy</td>
      <td><strong>Risky for critical data:</strong> if ISR=1 and that last leader dies, ACKed records are lost.</td>
    </tr>
    <tr>
      <td><code>RF=3, min.insync.replicas=2</code> (<strong>recommended standard</strong>)</td>
      <td><strong>1 broker</strong></td>
      <td><strong>At least 2 copies</strong> on 2 separate brokers</td>
      <td>Writes keep succeeding seamlessly (ISR=2 &ge; 2); losing a 2nd broker rejects new writes with <code>NOT_ENOUGH_REPLICAS</code></td>
      <td><strong>Production gold standard:</strong> balances durability (survives 1 crash with 0 loss) and availability (allows rolling restarts). To survive losing an entire Availability Zone, brokers must also be tagged with <code>broker.rack</code> <em>before</em> creating or reassigning topics.</td>
    </tr>
    <tr>
      <td><code>RF=3, min.insync.replicas=3</code> (<strong>availability trap!</strong>)</td>
      <td><strong>0 brokers</strong></td>
      <td>3 copies</td>
      <td><strong>ALL writes fail immediately</strong> with <code>NOT_ENOUGH_REPLICAS</code> (ISR=2 &lt; 3)</td>
      <td><strong>Dangerous trap:</strong> writes are blocked whenever any 1 of the 3 brokers is briefly unavailable (1 reboot or slow disk), so write availability is worse than a single-broker cluster!</td>
    </tr>
  </tbody>
</table>

<p>Now trace the exact sequence for the core question of this lesson: <strong>"What happens when ONE broker dies in a 3-broker cluster with <code>RF=3, min.insync.replicas=2, acks=all</code>?"</strong></p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Broker B2 crashes (power loss / disk death)</div><div class="lz-nsub">Active Controller detects missed heartbeats (Lesson 1.2) and marks <code>B2</code> as <strong>fenced</strong> (meaning the controller considers it dead and stops routing leader/write duties to it) inside <code>__cluster_metadata</code> (KRaft's internal metadata log storing cluster topology, leaders, and ISRs).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Partitions where B2 was a Follower</div><div class="lz-nsub">Their Leaders (<code>B1</code> or <code>B3</code>) never change. ISR shrinks from <code>3 → 2</code>. Because <code>2 &ge; min.insync.replicas (2)</code>, writes and reads continue with <strong>zero interruption</strong>; <code>UnderReplicatedPartitions</code> alerts ops.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Partitions where B2 was the Leader</div><div class="lz-nsub">Active Controller elects a surviving ISR member (<code>B1</code> or <code>B3</code>) as the new Leader and increments <code>leaderEpoch</code> (a sequential "term number" for the leader that goes up by 1 on every leadership change — thanks to it, a returning broker knows exactly where to truncate its log). Because every ACKed record under <code>acks=all</code> was already copied to ISR before ACK, <strong>0 committed records are lost</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Producers &amp; Consumers recover automatically</div><div class="lz-nsub">Clients receive a retriable metadata error, refresh cluster metadata, and resend any in-flight unACKed batch to the new Leader. Only if a <em>second</em> broker dies before <code>B2</code> returns (leaving ISR=1 &lt; 2) do new writes fail fast with <code>NOT_ENOUGH_REPLICAS</code> (reads of already-committed data still work!).</div></div></div>
</div>

<p>Run Demo 2 (<code>chay/kafka-1-3-replication/02-mo-phong-mat-broker-va-min-isr.mjs</code>) to verify both halves of this contract with exact counts: (1) write availability as 1 and 2 brokers die under <code>min.insync.replicas = 3, 2, 1</code>, and (2) permanent loss of ACKed records when Leader <code>B1</code> crashes under <code>acks=1</code> versus <strong>0 loss</strong> under <code>acks=all</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-1-3-replication/02-mo-phong-mat-broker-va-min-isr.mjs</span>
<span class="tok-comment">// Core rule: min.insync.replicas ONLY takes effect when producer uses acks=all</span>
if (this.acks === 'all' &amp;&amp; this.isr.size &lt; this.minIsr) {
  return {
    ok: false,
    error: &#96;NOT_ENOUGH_REPLICAS (ISR=&#36;{this.isr.size} &lt; min.insync.replicas=&#36;{this.minIsr})&#96;,
  };
}
<span class="tok-comment">// If Leader crashes before followers fetch: acks=1 already ACKed (DATA LOSS); acks=all did not ACK (SAFE)</span>
if (!replicateToFollowers) {
  return this.acks === '1'
    ? { ok: true, offset, ackedBy: 1 }
    : { ok: false, error: 'REQUEST_TIMED_OUT (chưa nhận đủ ACK từ ISR trước khi leader sập)' };
}</code></pre>
<pre><code class="language-bash">node chay/kafka-1-3-replication/02-mo-phong-mat-broker-va-min-isr.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Mất 1–2 Broker, min.insync.replicas &amp; Mất dữ liệu khi acks=1 ===

1) So sánh khả năng nhận ghi khi mất dần broker (RF=3, acks=all):
   - Cấu hình RF=3, min.insync.replicas=3, acks=all:
     * 3/3 broker sống (ISR=3) : THÀNH CÔNG (offset=0)
     * Mất B2 (còn 2/3, ISR=2) : TỪ CHỐI NOT_ENOUGH_REPLICAS (ISR=2 &lt; min.insync.replicas=3)
     * Mất B3 (còn 1/3, ISR=1) : TỪ CHỐI NOT_ENOUGH_REPLICAS (ISR=1 &lt; min.insync.replicas=3)
   - Cấu hình RF=3, min.insync.replicas=2, acks=all:
     * 3/3 broker sống (ISR=3) : THÀNH CÔNG (offset=0)
     * Mất B2 (còn 2/3, ISR=2) : THÀNH CÔNG (offset=1)
     * Mất B3 (còn 1/3, ISR=1) : TỪ CHỐI NOT_ENOUGH_REPLICAS (ISR=1 &lt; min.insync.replicas=2)
   - Cấu hình RF=3, min.insync.replicas=1, acks=all:
     * 3/3 broker sống (ISR=3) : THÀNH CÔNG (offset=0)
     * Mất B2 (còn 2/3, ISR=2) : THÀNH CÔNG (offset=1)
     * Mất B3 (còn 1/3, ISR=1) : THÀNH CÔNG (offset=2)

2) Kịch bản Leader B1 chết đột ngột giữa loạt 5 bản ghi (2 bản ghi đã kịp chép sang B2, 3 bản ghi chưa kịp):
   - Cấu hình RF=3, min.insync.replicas=2, acks=1:
     * Số bản ghi Producer nhận ACK trước khi B1 chết : 5/5
     * Số bản ghi bị timeout/chưa ACK (được retry)    : 0
     * Leader mới sau failover                        : B2 (giữ 2 bản ghi)
     * Bản ghi ĐÃ BÁO ACK NHƯNG BỊ MẤT VĨNH VIỄN      : 3 [labflow.fine#F-3, labflow.fine#F-4, labflow.fine#F-5]
   - Cấu hình RF=3, min.insync.replicas=2, acks=all:
     * Số bản ghi Producer nhận ACK trước khi B1 chết : 2/5
     * Số bản ghi bị timeout/chưa ACK (được retry)    : 3
     * Leader mới sau failover                        : B2 (giữ 2 bản ghi)
     * Bản ghi ĐÃ BÁO ACK NHƯNG BỊ MẤT VĨNH VIỄN      : 0</div>

<p>Look at Part 2 of that output: both runs had the <em>exact same</em> topic settings (<code>RF=3, min.insync.replicas=2</code>) and the <em>exact same</em> hardware crash on <code>B1</code>. Yet with <code>acks=1</code>, the producer told LabFlow "all 5 fines saved!" and <strong>3 ACKed fines (<code>F-3, F-4, F-5</code>) disappeared forever</strong> when <code>B2</code> took over! With <code>acks=all</code>, only the 2 records already replicated to <code>B2</code> received ACKs, while the 3 in-flight records timed out cleanly for retry — <strong>0 ACKed records lost</strong>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — setting <code>min.insync.replicas</code> equal to <code>replication.factor</code> (3 and 3) thinking "strictest is safest".</strong> As Part 1 of Demo 2 just proved, <code>RF=3</code> with <code>min.insync.replicas=3</code> rejects writes the moment <em>even one</em> broker restarts for an OS patch or hiccups on GC. Writes are blocked whenever <em>any 1 of the 3 brokers</em> is temporarily unavailable, so write availability ends up worse than running a single-broker cluster! Always follow the rule <code>min.insync.replicas &lt;= replication.factor - 1</code> (typically <code>RF=3, min.insync.replicas=2</code>).</p></div>

<h3>3. When the entire ISR dies: <code>unclean.leader.election.enable</code> and log truncation</h3>
<p>Now push the failure scenario one step further: what if <code>B3</code> fell out of ISR earlier because of a slow disk (stuck at <code>LEO=4</code>), while <code>B1</code> and <code>B2</code> kept accepting committed records up to <code>LEO=8</code> — and then <strong>both <code>B1</code> and <code>B2</code> lose power at the same time</strong>? Every single broker in the ISR is now dead; only out-of-sync <code>B3</code> (missing offsets <code>4..7</code>) is still running.</p>
<p>At this exact moment, Kafka hits a fundamental distributed-systems trade-off between <strong>Consistency/Durability</strong> and <strong>Availability</strong> (you will study failover and CAP trade-offs formally in <a href="/courses/distributed-systems/learn?lessonSlug=dist-3-2-failover">Distributed Systems 3.2 — Failover &amp; split-brain</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">Operating Systems at Scale 5.2</a>). Kafka lets you choose explicitly with one boolean setting: <strong><code>unclean.leader.election.enable</code></strong>:</p>

<table>
  <thead>
    <tr>
      <th>Setting</th>
      <th>What Kafka does when all ISR brokers die</th>
      <th>Availability</th>
      <th>Data safety &amp; consumer impact</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>unclean.leader.election.enable=false</code><br>(<strong>Kafka 4.x default</strong>)</td>
      <td>Refuses to elect out-of-sync <code>B3</code>. Partition becomes <strong>OFFLINE</strong> (<code>leader=NONE</code>) until an ISR broker (<code>B1</code> or <code>B2</code>) boots back up.</td>
      <td>Partition unavailable for writes &amp; reads during the dual-ISR outage.</td>
      <td><strong>0 committed records lost.</strong> When <code>B2</code> recovers, it leads with full <code>LEO=8</code> and <code>B3</code> fetches the missing records cleanly.</td>
    </tr>
    <tr>
      <td><code>unclean.leader.election.enable=true</code><br>(<strong>dangerous trade-off</strong>)</td>
      <td>Immediately promotes stale <code>B3</code> (<code>LEO=4</code>) as Leader at a higher <code>leaderEpoch</code> so new writes can proceed at offsets <code>4, 5, …</code></td>
      <td>Partition stays writable/readable immediately.</td>
      <td><strong>Permanent data loss + Log Truncation + Offset corruption:</strong> committed offsets <code>4..7</code> vanish forever; returning <code>B2</code> must truncate its log back to <code>4</code> and overwrite it; consumers that already committed offset <code>8</code> are now beyond the new LEO (<code>6</code>)!</td>
    </tr>
  </tbody>
</table>

<p>Run Demo 3 (<code>chay/kafka-1-3-replication/03-mo-phong-unclean-leader-election.mjs</code>) to see all three consequences of unclean leader election measured side by side:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-1-3-replication/03-mo-phong-unclean-leader-election.mjs</span>
if (isrAlive.length === 0 &amp;&amp; uncleanEnabled) {
  <span class="tok-comment">// Unclean election: promote out-of-sync B3 (LEO=4) to Leader at epoch=1</span>
  leader = 'B3';
  epoch += 1;
  isr = ['B3'];
  <span class="tok-comment">// When B2 later returns, it MUST truncate committed records 4..7 to match B3!</span>
} else if (isrAlive.length === 0) {
  <span class="tok-comment">// Safe default (false): partition stays OFFLINE until an ISR member returns</span>
  leader = null;
}</code></pre>
<pre><code class="language-bash">node chay/kafka-1-3-replication/03-mo-phong-unclean-leader-election.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: Toàn bộ ISR sập — unclean.leader.election.enable=false vs true ===

Trạng thái trước sự cố: B1(Leader, LEO=8), B2(ISR, LEO=8), B3(ngoài ISR, LEO=4). Consumer đã commit offset=8.
Sự cố: Cả B1 và B2 mất điện cùng lúc, chỉ còn B3 sống; sau đó B2 hồi phục.

Chế độ unclean.leader.election.enable=false:
   - Partition còn nhận ghi trong lúc B1 &amp; B2 sập? : KHÔNG (Partition OFFLINE, chờ ISR hồi phục)
   - Bản ghi mới nhận thêm trong lúc sự cố         : 0
   - Leader sau khi B2 bật lại                     : B2 (epoch=1, LEO=8)
   - Số bản ghi ĐÃ COMMIT bị mất vĩnh viễn         : 0
   - Số bản ghi trên B2 bị cắt bỏ (log truncation) : 0
   - Offset Consumer (8) vượt quá LEO mới (8)?   : KHÔNG (an toàn)

Chế độ unclean.leader.election.enable=true:
   - Partition còn nhận ghi trong lúc B1 &amp; B2 sập? : CÓ (bầu B3 dù thiếu dữ liệu)
   - Bản ghi mới nhận thêm trong lúc sự cố         : 2
   - Leader sau khi B2 bật lại                     : B3 (epoch=1, LEO=6)
   - Số bản ghi ĐÃ COMMIT bị mất vĩnh viễn         : 4 [fine.issued#INV-05, fine.issued#INV-06, fine.issued#INV-07, fine.issued#INV-08]
   - Số bản ghi trên B2 bị cắt bỏ (log truncation) : 4
   - Offset Consumer (8) vượt quá LEO mới (6)?   : CÓ -&gt; LỆCH OFFSET CONSUMER!</div>

<p>Notice the subtle third disaster in Demo 3: when <code>unclean.leader.election.enable=true</code>, not only were <strong>4 committed invoices</strong> (<code>INV-05 .. INV-08</code>) wiped out and truncated from <code>B2</code>, but a consumer that had already processed them and saved its consumer committed offset at <code>offset=8</code> now wakes up facing a partition whose <code>LEO</code> shrunk to <code>6</code>! Depending on its <code>auto.offset.reset</code> policy (the consumer setting taught in <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Lesson 3.1</a> that decides where to jump when a saved offset is out of range: <code>latest</code> jumps straight to the new end of log <code>LEO=6</code>, silently skipping the brand-new events <code>NEW-A</code> and <code>NEW-B</code> at offsets <code>4</code> and <code>5</code>; <code>earliest</code> rewinds all the way back to offset <code>0</code> and reprocesses the entire history)! That is why Kafka keeps <code>unclean.leader.election.enable=false</code> by default — only enable it on explicitly replaceable, non-financial streams (such as high-volume raw telemetry logs where temporary availability matters more than exact record loss), and never on billing, order, or CDC (Change Data Capture — streaming database changes into Kafka, covered in Chapter 7) topics.</p>

<h3>4. Real Apache Kafka 4.4.0 CLI commands and Node.js / Spring Boot configuration</h3>
<p><em>(The CLI commands and client code below are not executed inside this lesson — they require the 3-broker Kafka 4.4.0 cluster you built in <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a> on your local machine; the exact durability and failover mechanics were verified in Demos 1–3 above.)</em></p>

<p><strong>1) Broker baseline settings (<code>server.properties</code> / container environment variables):</strong> Set safe cluster-wide defaults so no topic can accidentally launch with <code>RF=1</code> or unclean elections (also make sure internal topics such as <code>__consumer_offsets</code> and the transaction state log use replication factor 3 and min ISR 2 in production — check exact broker property names in <code>kafka.apache.org/documentation</code>):</p>

<pre><code class="language-text"><span class="tok-comment"># Safe broker defaults for a 3+ broker production cluster (Kafka 4.x)</span>
default.replication.factor=3
min.insync.replicas=2
unclean.leader.election.enable=false
auto.create.topics.enable=false</code></pre>

<p><strong>2) Create, configure, and inspect replicated topics with Kafka 4.4.0 CLI:</strong></p>

<pre><code class="language-bash"><span class="tok-comment"># Create LabFlow fines topic with RF=3 and min.insync.replicas=2</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:9092,kafka-2:9092,kafka-3:9092 &#92;
  --create --topic labflow.fines &#92;
  --partitions 6 --replication-factor 3 &#92;
  --config min.insync.replicas=2

<span class="tok-comment"># Adjust min.insync.replicas on an existing topic without recreating it</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-configs.sh &#92;
  --bootstrap-server kafka-1:9092,kafka-2:9092,kafka-3:9092 &#92;
  --alter --entity-type topics --entity-name labflow.fines &#92;
  --add-config min.insync.replicas=2

<span class="tok-comment"># Inspect Replicas vs Isr for every partition (or filter only Under-Replicated Partitions)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:9092,kafka-2:9092,kafka-3:9092 &#92;
  --describe --topic labflow.fines

docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:9092,kafka-2:9092,kafka-3:9092 &#92;
  --describe --under-replicated-partitions</code></pre>

<p>Run <code>--describe</code> on your own 3-node Docker Compose cluster before and after running <code>docker stop kafka-2</code> to see the live output columns:</p>
<ul>
  <li><strong>Healthy cluster:</strong> Every row shows <code>Replicas: 1,2,3</code> (3 total copies) and <code>Isr: 1,2,3</code> (all 3 caught up). Running <code>--under-replicated-partitions</code> prints nothing.</li>
  <li><strong>After stopping <code>kafka-2</code>:</strong> Every row still lists <code>Replicas: 1,2,3</code> (the assigned replica set), while <code>Isr</code> shrinks to <code>1,3</code> (only 2 caught up) — and <code>--under-replicated-partitions</code> now lists all 6 partitions until <code>kafka-2</code> starts again and catches up.</li>
</ul>

<p><strong>3) Pair broker durability with <code>acks=all</code> in both Node.js and Spring Boot:</strong> Remember that <code>min.insync.replicas=2</code> only works when the producer sends <code>acks=all</code>. Note that the Kafka 3.0 default of <code>acks=all</code> + <code>enable.idempotence=true</code> (KIP-679) applies to the <strong>official Java Kafka client</strong> (used by Spring Boot). KafkaJS already defaults to <code>acks: -1</code> (all), but idempotence is <em>off</em> by default. In the KafkaJS example below we pass <code>acks: -1</code> explicitly and omit <code>idempotent: true</code> because this lesson only needs full-ISR acknowledgment — in KafkaJS, <code>idempotent: true</code> is marked experimental and additionally requires <code>maxInFlightRequests: 1</code> (we cover idempotent producers in <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>; <em>also verify KafkaJS maintenance status on GitHub/npm or consider <code>@confluentinc/kafka-javascript</code> for new Node.js production services</em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js (KafkaJS) — acks: -1 means "all" (wait for full current ISR)</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-fine-service',
  brokers: ['localhost:9092', 'localhost:9094', 'localhost:9096'],
});

const producer = kafka.producer();
await producer.connect();
await producer.send({
  topic: 'labflow.fines',
  acks: -1, <span class="tok-comment">// Required so broker enforces min.insync.replicas=2</span>
  messages: [{ key: 'student-42', value: JSON.stringify({ fineId: 'INV-09', amount: 50000 }) }],
});</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot (application.yml) — Java KafkaProducer defaults to acks=all &amp; idempotence=true since Kafka 3.0</span>
spring:
  kafka:
    bootstrap-servers: localhost:9092,localhost:9094,localhost:9096
    producer:
      acks: all
      properties:
        enable.idempotence: true</code></pre>

<h3>5. Real-world context, hypothetical failure scenarios, and the attacker's angle</h3>
<p><strong>Real-world scale (verified engineering source):</strong></p>
<ul>
  <li><strong>Cloudflare (July 19, 2022 — official blog <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>):</strong> Cloudflare has operated Apache Kafka in production since 2014 across <strong>14 separate Kafka clusters (~330 nodes across multiple data centers)</strong>, carrying more than one trillion inter-service messages over eight years. <em>(Lesson inference — not a direct quote from Cloudflare: at hundreds-of-nodes scale, hardware failures and rolling kernel patches happen continuously, which is why cross-broker partition replication and ISR monitoring are non-negotiable for keeping inter-service pipelines intact without data loss.)</em></li>
</ul>

<div class="callout warn"><p><strong>Two hypothetical production failure scenarios (illustrative scenarios, not attributed to any named company):</strong></p>
<ul>
  <li><strong>Scenario A — Silent loss of billing events under <code>acks=1</code>:</strong> A team properly configures <code>RF=3</code> and <code>min.insync.replicas=2</code> on their payment topic, assuming their data is bulletproof. Unknown to them, a legacy microservice overrides <code>acks=1</code> to shave a couple of milliseconds off produce latency. One night, Broker 1 suffers a sudden NVMe controller failure right after acknowledging a burst of records that Broker 2 has not fetched yet. Failover completes automatically with no alarm bells in the producer logs — yet those ACKed payment records vanish forever (exact mechanism shown in Demo 2). <em>Prevention:</em> enforce <code>acks=all</code> (plus <code>enable.idempotence=true</code> on Java clients) in shared client templates and CI lint checks; never mix <code>acks=1</code> on topics carrying financial or state-change events.</li>
  <li><strong>Scenario B — Planned patching turns into a full write outage (<code>RF=3, min.insync.replicas=3</code>):</strong> Wanting "maximum durability", an engineer sets <code>min.insync.replicas=3</code> on a 3-broker topic. Weeks later, SRE restarts Broker 1 for a routine OS patch. ISR immediately drops from 3 to 2, and every <code>acks=all</code> producer throws <code>NotEnoughReplicasException</code> across the platform (Demo 2, Part 1). <em>Prevention:</em> enforce the rule <code>min.insync.replicas &lt;= replication.factor - 1</code> via Infrastructure-as-Code policy checks.</li>
</ul></div>

<div class="note-ct"><p><strong>Real-world parallel from cuongthai.com:</strong> cuongthai.com runs its entire stack on a single VPS (6 GB RAM) — effectively <code>RF=1</code> at the host level. Because there is no second replica node, a single bad Dockerfile on 18/08/2026 caused ~7 minutes of 502 API downtime, and a disk drop to 1.8 GB on 18/08/2026 halted deployment with <code>no space left on device</code>. Contrast that with cuongthai.com's AI gateway fallback chain (when gateway 1 fails, requests automatically fall over to gateway 2 and gateway 3 within the same turn so users see no error): Kafka's <code>RF=3, min.insync.replicas=2</code> brings that exact seamless failover discipline down to persistent event storage — and as you will see in <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>, Kafka relies on fast cross-broker replication across machines rather than calling slow <code>fsync()</code> on every single record.</p></div>

<p><strong>What if…?</strong></p>
<ul>
  <li><strong>What if you try to create a topic with <code>replication.factor=3</code> on a 2-broker cluster?</strong> Kafka rejects creation immediately (<code>InvalidReplicationFactorException</code>) because two replicas of the same partition can never live on the same broker.</li>
  <li><strong>What if a bug publishes garbage or someone deletes a topic — does <code>RF=3</code> save you?</strong> No! Just like streaming replicas in PostgreSQL (Lesson 15.3), Kafka followers faithfully copy every bad event and every deletion. Replication defends against <em>hardware/node failure</em>, not software bugs or human mistakes.</li>
  <li><strong>What if 2 out of 3 brokers are down (ISR=1 &lt; <code>min.insync.replicas=2</code>) — can consumers still read?</strong> Yes! <code>min.insync.replicas</code> only blocks <em>writes</em> with <code>acks=all</code>; consumers can still read already-committed records (up to the High Watermark) from the surviving ISR leader while ops brings a second broker back online.</li>
</ul>

<p><strong>The attacker's angle — tampering with replication safety and starving ISR:</strong></p>
<ul>
  <li><strong>Config Tampering (Silent Erasure or Write DoS):</strong> If a compromised microservice credential or overly permissive developer account holds cluster/topic <code>AlterConfigs</code> ACL permission, an attacker can lower <code>min.insync.replicas=1</code> and flip <code>unclean.leader.election.enable=true</code> to create a window for silently dropping audit/billing logs — or raise <code>min.insync.replicas=3</code> on a 3-broker cluster so crashing a single broker triggers a full write outage (Denial of Service).</li>
  <li><strong>Inter-Broker Replication Sniffing &amp; ISR Starvation:</strong> Leaving the inter-broker replication port unencrypted or unauthenticated lets an attacker inside a breached subnet sniff every replicated event in plaintext or saturate follower fetch bandwidth, forcing followers past <code>replica.lag.time.max.ms</code> so ISR collapses and writes fail.</li>
  <li><strong>Defenses:</strong> Apply strict least-privilege ACLs (application principals only get <code>Read</code>/<code>Write</code> on their own topics; only audited GitOps pipelines can execute <code>AlterConfigs</code>), enable TLS + SASL on inter-broker listeners (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), isolate replication traffic on a private subnet with broker quotas, and alert on unexpected topic config changes and ISR shrink spikes.</li>
</ul>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Codify the durability baseline in GitOps/Terraform:</strong> Teams disable <code>auto.create.topics.enable</code> and manage every topic in Git (Terraform, Strimzi <code>KafkaTopic</code> manifests, or Confluent IaC). A pull-request check blocks any critical topic that does not specify <code>replication.factor=3</code>, <code>min.insync.replicas=2</code>, and <code>unclean.leader.election.enable=false</code>.</li>
  <li><strong>Spread replicas across 3 Availability Zones with <code>broker.rack</code>:</strong> Every broker is tagged with its cloud AZ (e.g., <code>az-a</code>, <code>az-b</code>, <code>az-c</code>) so Kafka places the 3 replicas of each partition across 3 separate physical failure domains. Losing an entire data-center zone only drops ISR from 3 to 2 — zero writes rejected, zero data lost. <strong>Important caveat:</strong> <code>broker.rack</code> only spreads replicas when creating a <em>new</em> topic or explicitly reassigning partitions while racks are already configured on the cluster — existing topics do <em>not</em> migrate automatically. Always verify with <code>kafka-topics.sh --describe --topic &lt;topic&gt;</code> that each partition's <code>Replicas</code> list truly spans 3 distinct racks (and run partition reassignment if you added <code>broker.rack</code> after topics were created).</li>
  <li><strong>Rolling restart discipline (one broker at a time + wait for URP = 0):</strong> During upgrades or OS patches, runbooks strictly restart <em>one</em> broker at a time and wait until <code>UnderReplicatedPartitions</code> drops back to <code>0</code> before touching the next broker. Restarting two brokers simultaneously drops ISR to 1 and halts all <code>acks=all</code> writes across the cluster (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a>).</li>
  <li><strong>Two-tier replication alerting:</strong> <code>OfflinePartitionsCount &gt; 0</code> pages on-call immediately (P1 — a partition has no leader); sustained <code>UnderReplicatedPartitions &gt; 0</code> fires a high-priority warning (P2 — redundancy is degraded and one more failure will stop writes; covered in <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
  <li><strong>Verify failover in CI/staging:</strong> Teams test producer retry and idempotence against real Kafka containers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) and run staging chaos drills (stopping one broker container mid-traffic) to confirm zero ACKed events are lost.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "What is <code>replication.factor</code>, and how does ISR differ from the full replica list?"</strong><br>
  <em>Sample answer:</em> <code>replication.factor</code> is the total number of copies of a partition stored across distinct brokers (1 Leader + <code>RF - 1</code> Followers). The full replica list (<code>Replicas</code>) is the static assignment of brokers that <em>should</em> hold a copy, whereas <strong>ISR (In-Sync Replicas)</strong> is the dynamic subset of those replicas currently caught up with the Leader within <code>replica.lag.time.max.ms</code>. Only ISR members can become the next leader cleanly.<br>
  <em>Follow-up "why":</em> "Why doesn't Kafka just wait forever for a slow follower instead of removing it from ISR?" — Because a single stalled follower would freeze the High Watermark and stall every <code>acks=all</code> producer and every consumer on that partition.<br>
  <em>Common mistake:</em> Thinking all followers in <code>Replicas</code> are automatically in sync and eligible to take over at any time.</li>

  <li><strong>Fresher / 1 year — "Why is <code>replication.factor=3</code>, <code>min.insync.replicas=2</code>, and <code>acks=all</code> the standard production combination? What breaks if we set <code>min.insync.replicas=3</code>?"</strong><br>
  <em>Sample answer:</em> With <code>RF=3</code>, <code>min.insync.replicas=2</code>, and <code>acks=all</code>, every acknowledged record is guaranteed to exist on at least 2 separate brokers, so the cluster survives 1 broker crash (or a planned rolling restart) with zero data loss and zero write downtime. If you set <code>min.insync.replicas=3</code>, losing even 1 broker drops ISR to 2 (&lt; 3), causing every <code>acks=all</code> write to fail immediately with <code>NOT_ENOUGH_REPLICAS</code>.<br>
  <em>Follow-up "why":</em> "Does <code>min.insync.replicas=2</code> still protect me if a producer sets <code>acks=1</code>?" — No! <code>min.insync.replicas</code> is only checked when the producer sends <code>acks=all</code>. With <code>acks=1</code>, the leader ACKs locally right away and can still lose ACKed records if it crashes before followers pull.<br>
  <em>Common mistake:</em> Assuming <code>min.insync.replicas</code> controls how many replicas exist on disk, or forgetting that it requires <code>acks=all</code> on the producer side.</li>

  <li><strong>1–2 years — "What is the High Watermark (HW), and why can't a consumer read all the way up to the Leader's LEO?"</strong><br>
  <em>Sample answer:</em> The High Watermark is the minimum LEO across all replicas currently in the ISR — it marks the highest offset replicated across the entire ISR. Consumers are only allowed to read offsets strictly below HW. If a consumer were allowed to read up to the Leader's LEO before followers copied the record, and the Leader then crashed permanently, the consumer would have acted on an event (e.g., shipped an order or sent a receipt) that completely vanished after failover.<br>
  <em>Follow-up "why":</em> "Does High Watermark alone guarantee consumers never see aborted transactional messages?" — No; for transactional producers, consumers with <code>isolation.level=read_committed</code> stop at the Last Stable Offset (LSO), which you will study in Lesson 4.3.<br>
  <em>Common mistake:</em> Confusing High Watermark (broker replication boundary) with Consumer Committed Offset (client read progress stored in <code>__consumer_offsets</code>).</li>

  <li><strong>3+ years / Senior — "All brokers in a partition's ISR go down simultaneously, leaving only one lagging out-of-sync follower alive. Compare <code>unclean.leader.election.enable=false</code> vs <code>true</code> — including what happens after the old ISR broker recovers."</strong><br>
  <em>Sample answer:</em> With <code>false</code> (Kafka 4.x default), Kafka prioritizes durability: the partition stays offline until an ISR broker recovers, preserving 100% of committed records and keeping consumer offsets valid. With <code>true</code>, Kafka prioritizes availability by electing the lagging follower at a new <code>leaderEpoch</code>, which permanently loses committed records the follower lacked; when the old ISR broker later returns, it must <em>truncate</em> its log back to the divergence offset to match the new leader, and consumers whose committed offsets exceed the new shorter LEO can skip new records or trigger unintended offset resets.<br>
  <em>Follow-up "why":</em> "Is there any workload where <code>unclean.leader.election.enable=true</code> is acceptable?" — Only ephemeral, non-critical streams (such as best-effort diagnostic logs or replaceable metrics) where continuing ingestion matters more than losing recent messages — never financial, order, or CDC (Change Data Capture from databases) topics.<br>
  <em>Common mistake:</em> Thinking the returning old ISR broker will "merge" its missing records back into the new leader — Kafka logs are strictly linear per partition, so the returning broker always truncates to match the current leader's epoch history.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/kafka-1-3-replication/01-mo-phong-isr-high-watermark.mjs</code>, then test a larger burst while <code>B3</code> stalls: <code>EXTRA_EVENTS=6 node chay/kafka-1-3-replication/01-mo-phong-isr-high-watermark.mjs</code>. Watch how <code>HW</code> stays pinned at <code>4</code> with <code>6</code> uncommitted records for 2 ticks, jumps straight to <code>10</code> on the ISR shrink tick, and clears <code>URP=false</code> after <code>B3</code> catches up.</li>
    <li>Run <code>node chay/kafka-1-3-replication/02-mo-phong-mat-broker-va-min-isr.mjs</code>, then scale the burst before Leader <code>B1</code> crashes: <code>BATCH_SIZE=8 node chay/kafka-1-3-replication/02-mo-phong-mat-broker-va-min-isr.mjs</code>. Compare the exact number of permanently lost ACKed records under <code>acks=1</code> versus <code>acks=all</code>.</li>
    <li>Run <code>node chay/kafka-1-3-replication/03-mo-phong-unclean-leader-election.mjs</code> and trace why <code>unclean.leader.election.enable=true</code> simultaneously causes <code>committedLostCount = 4</code>, <code>truncatedOnB2 = 4</code>, and <code>consumerCommittedOffset (8) &gt; finalLeo (6)</code>.</li>
    <li><em>Optional (if you have the 3-node Docker Compose cluster from Lesson 1.2 running on your laptop):</em> create <code>labflow.fines</code> with <code>--replication-factor 3 --config min.insync.replicas=2</code>, run <code>kafka-topics.sh --describe --under-replicated-partitions</code> before and after <code>docker stop kafka-2</code>, then start <code>kafka-2</code> back up and verify URP returns to empty.</li>
  </ol>
  <p><strong>Done when:</strong> In Demo 1 with <code>EXTRA_EVENTS=6</code>, you observe <code>Tổng bản ghi ghi vào Leader B1 : 10</code>, <code>Số nhịp High Watermark bị ghìm vì B3 : 2</code>, and final <code>10/10</code> visible to the consumer; in Demo 2 with <code>BATCH_SIZE=8</code>, you observe <code>6</code> permanently lost ACKed records under <code>acks=1</code> versus <code>0</code> lost under <code>acks=all</code>; and in Demo 3, you can explain in your own words why <code>false</code> preserves all 8 committed records while <code>true</code> truncates 4 records on <code>B2</code> and leaves consumer offset 8 past the new LEO 6.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Replication Factor (RF)</span><span class="v">Total number of copies of each partition stored on distinct brokers (1 Leader + <code>RF - 1</code> Followers); production standard is 3.</span></div>
  <div class="kv"><span class="k">ISR (In-Sync Replicas)</span><span class="v">The dynamic subset of a partition's replicas currently caught up with the Leader within <code>replica.lag.time.max.ms</code>; eligible for clean failover.</span></div>
  <div class="kv"><span class="k">LEO (Log-End-Offset)</span><span class="v">The offset of the next record to be appended to a specific replica's local partition log.</span></div>
  <div class="kv"><span class="k">High Watermark (HW)</span><span class="v">The minimum LEO across all replicas in the ISR — the upper boundary of committed records that consumers are allowed to read.</span></div>
  <div class="kv"><span class="k">min.insync.replicas</span><span class="v">Minimum ISR size required for a broker to accept writes when the producer sends <code>acks=all</code>; production standard with <code>RF=3</code> is <code>2</code>.</span></div>
  <div class="kv"><span class="k">Under-Replicated Partition (URP)</span><span class="v">A partition whose current ISR size is smaller than its <code>replication.factor</code> — key operational alert that redundancy is degraded.</span></div>
  <div class="kv"><span class="k">Unclean Leader Election</span><span class="v">Promoting an out-of-sync follower when all ISR brokers are dead (<code>unclean.leader.election.enable=false</code> by default to prevent data loss).</span></div>
  <div class="kv"><span class="k">Log Truncation</span><span class="v">Discarding divergent suffix records on a returning broker so its partition log matches the current leader's epoch and offset history.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Kafka replicates data <strong>per partition</strong> across distinct brokers (<code>replication.factor=3</code> in production; default <code>1</code> is only for local dev).</li>
  <li><strong>ISR (In-Sync Replicas)</strong> dynamically tracks only the replicas keeping up with the Leader; a lagging follower is removed (ISR shrink, triggering a URP alert) so it cannot freeze the partition, and rejoins once caught up (ISR expand).</li>
  <li>Consumers can only read strictly below the <strong>High Watermark (<code>HW = min LEO of ISR</code>)</strong>, guaranteeing they never see uncommitted records that could disappear during failover.</li>
  <li>The production durability gold standard is <strong><code>replication.factor=3</code> + <code>min.insync.replicas=2</code> + <code>acks=all</code></strong>: it survives 1 broker failure (or rolling restart) with 0 lost records and 0 write downtime, and rejects writes cleanly if 2 brokers fail.</li>
  <li>Never set <code>min.insync.replicas = replication.factor</code> (turns 1 broker reboot into a full write outage), and remember <code>min.insync.replicas</code> is completely ignored if a producer downgrades to <code>acks=1</code>.</li>
  <li>Keep <strong><code>unclean.leader.election.enable=false</code></strong> (Kafka 4.x default) for business-critical topics — electing a lagging follower permanently loses committed data, forces log truncation on returning brokers, and corrupts consumer offsets.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Replication &amp; Configs</span><span class="lc-sub">Authoritative reference for ISR, High Watermark, <code>min.insync.replicas</code>, <code>replica.lag.time.max.ms</code>, and <code>unclean.leader.election.enable</code> in Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka Architecture Introduction</span><span class="lc-sub">Clear walkthrough of partition replication, ISR, durability guarantees, and fault tolerance across multi-broker clusters.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Durability &amp; Availability Guides</span><span class="lc-sub">Hands-on guides covering the <code>RF=3 / min.insync.replicas=2 / acks=all</code> trade-off and rack-aware replica placement.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (2022): 1 Trillion Messages on Kafka</span><span class="lc-sub">Real-world engineering scale: 14 Kafka clusters (~330 nodes across multiple data centers) running in production since 2014.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · Khái niệm cốt lõi</span>
<h2>Kafka giữ dữ liệu không mất bằng cách nhân bản từng partition qua nhiều broker — và chỉ tính những bản sao chép kịp (ISR)</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a>, bạn đã thấy cụm Kafka rải đều leader các partition lên nhiều broker và dùng Active Controller để chuyển quyền khi một máy sập. Nhưng còn một câu hỏi cốt lõi chưa giải quyết: <strong>làm sao Kafka chắc chắn rằng leader mới thật sự đang giữ ĐẦY ĐỦ mọi bản ghi mà producer đã được báo "ghi xong"?</strong> Bài này mổ xẻ cỗ máy giữ bền dữ liệu của Kafka: <code>replication.factor</code> (hệ số nhân bản), <strong>ISR — In-Sync Replicas</strong> (tập bản sao đồng bộ kịp), <strong>High Watermark (HW — mức nước cao)</strong>, bộ ba <code>min.insync.replicas</code> + <code>acks=all</code>, điều gì xảy ra từng bước khi mất 1 hoặc 2 broker, và công tắc nhạy cảm <code>unclean.leader.election.enable</code>. Học xong, bạn sẽ tự chạy 3 mô phỏng Node.js nhìn tận mắt số bản ghi bị ghìm/mất/cắt bỏ và cấu hình cụm Kafka 4.4.0 đúng chuẩn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3 — Nhân bản streaming, dựng thật</a> và <a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Redis 11.1 — Nhân bản: bản sao đuổi kịp và bám theo ra sao</a>: bạn đã nắm ý tưởng cốt lõi của việc chép nhật ký ghi sang máy dự phòng, sự đánh đổi giữa tốc độ bất đồng bộ với độ bền đồng bộ, và nguyên tắc nhân bản chỉ cứu bạn khi hỏng phần cứng chứ không cứu được lệnh xoá nhầm. Bài này không lặp lại lệnh nhân bản WAL của PostgreSQL hay bản sao của Redis — mà đi sâu hoàn toàn vào cơ chế nhân bản theo partition của Apache Kafka: tập ISR co giãn động, ranh giới đọc High Watermark cho consumer, tương tác giữa <code>min.insync.replicas</code> với <code>acks=all</code> và bầu leader không sạch (unclean leader election).</p></div>

<h3>1. Nhân bản theo partition (<code>replication.factor</code>), ISR và High Watermark</h3>
<p>Trong Apache Kafka (cơ chế nhân bản được thêm từ bản 0.8), độ bền dữ liệu được thiết kế ở cấp từng <strong>partition</strong>. Khi bạn tạo một topic với <code>replication.factor=3</code> (hay viết tắt là <code>RF=3</code>) trên cụm 3 broker, Kafka lưu <strong>3 bản đầy đủ</strong> của mỗi partition nằm trên 3 broker <em>khác nhau</em>: <strong>1 Leader</strong> (bản chính) và <strong>2 Follower</strong> (bản sao bám theo). Kafka tuyệt đối không đặt hai bản sao của cùng một partition lên chung một broker, nên <code>replication.factor</code> không bao giờ được lớn hơn số broker trong cụm.</p>
<p>Hãy liên tưởng đời thường tới cuốn sổ giao ca được giữ ở ba phòng lưu trữ khác nhau (<code>B1</code>, <code>B2</code>, <code>B3</code>). Phòng <code>B1</code> cầm quyển sổ gốc (<strong>Leader</strong>), mọi dòng mới đều ghi vào đây trước. Hai nhân viên trực ở phòng <code>B2</code> và <code>B3</code> (<strong>Follower</strong>) liên tục gọi sang <code>B1</code> để chép từng dòng mới đúng thứ tự sang quyển dự phòng của mình. Bây giờ thử hỏi: nếu nhân viên phòng <code>B3</code> bị kẹt việc khác nên chép chậm hẳn 200 dòng, liệu <code>B3</code> có còn được tính là "bản chép sẵn sàng thay thế ngay" hay không?</p>
<p><strong>Không — và đó là lý do Kafka có khái niệm ISR (In-Sync Replicas — tập bản sao đồng bộ kịp).</strong> <strong>ISR</strong> là tập con thay đổi linh hoạt gồm những bản sao của partition (luôn có Leader) đang chép đuổi kịp sát nút với nhật ký của Leader. Mọi follower liên tục gửi yêu cầu <code>Fetch</code> (kéo bản ghi) tới Leader. Có hai mốc offset trên mỗi bản sao quyết định bản ghi nào đã an toàn và consumer được phép đọc tới đâu:</p>
<ul>
  <li><strong>LEO (Log-End-Offset — offset cuối nhật ký cục bộ):</strong> Số offset của bản ghi <em>kế tiếp</em> sẽ được ghi nối vào tệp log trên riêng broker đó. Nếu <code>B1</code> đã ghi các offset <code>0, 1, 2, 3</code> thì <code>B1.LEO = 4</code>. Mỗi bản sao có chỉ số LEO riêng.</li>
  <li><strong>High Watermark (HW — mức nước cao):</strong> Mốc offset kế tiếp <em>chưa</em> được chép đủ tới <strong>mọi bản sao hiện đang nằm trong ISR</strong> — tính bằng đúng công thức <code>HW = min(LEO của tất cả bản sao trong ISR)</code>. Mọi bản ghi có <code>offset &lt; HW</code> được coi là <strong>đã commit (committed)</strong>, và <strong>consumer bị cấm tuyệt đối đọc vượt quá High Watermark</strong>.</li>
</ul>

<div class="callout warn"><p><strong>Đừng nhầm hai nghĩa khác nhau của chữ "commit" trong Kafka:</strong> bản ghi <strong>đã commit (committed — ở broker)</strong> nghĩa là bản ghi đã chép đủ sang toàn bộ tập ISR (<code>offset &lt; High Watermark</code>). Ngược lại, <strong>committed offset (ở consumer</strong>, học ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a>) chỉ là dấu trang mà consumer lưu lại để nhớ mình đã đọc xử lý tới đâu. Nói gọn: <strong>committed (ở broker) ≠ committed offset (ở consumer, Bài 3.3)</strong> — hai thứ hoàn toàn khác nhau!</p></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Leader ghi vào log cục bộ</span><span class="lz-d">Producer gửi bản ghi tới Leader <code>B1</code>. <code>B1</code> ghi nối vào đĩa cục bộ; <code>B1.LEO</code> tăng lên, nhưng <code>HW</code> vẫn chưa nhúc nhích.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Follower kéo bằng Fetch</span><span class="lz-d">Follower <code>B2</code> và <code>B3</code> liên tục gửi yêu cầu <code>Fetch</code> tới <code>B1</code>, chép các dòng thiếu theo đúng thứ tự offset để <code>B2.LEO</code> và <code>B3.LEO</code> đuổi kịp.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Leader nâng High Watermark</span><span class="lz-d">Ngay khi mọi broker trong <code>ISR</code> hiện tại đều đã kéo tới offset <code>N</code>, <code>B1</code> nâng <code>HW</code> lên <code>N</code> và gửi kèm mốc <code>HW</code> mới trong lượt Fetch tiếp theo.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Consumer chỉ đọc tới HW</span><span class="lz-d">Consumer đọc được các offset <code>0 .. HW - 1</code>. Khoảng từ <code>HW</code> tới <code>Leader.LEO</code> bị giấu kín để consumer không bao giờ xử lý dữ liệu chưa commit (có nguy cơ biến mất nếu leader sập).</span></div>
</div>

<p><strong>Vì sao ISR phải co giãn động (ISR Shrink &amp; ISR Expand):</strong> Giả sử follower <code>B3</code> gặp cú dừng dọn rác JVM (GC pause), tắc ổ đĩa hoặc chập chờn mạng nên ngừng kéo dữ liệu. Chừng nào <code>B3</code> vẫn còn tên trong ISR, chỉ số <code>LEO</code> đứng im của nó sẽ ghìm chặt <strong>High Watermark</strong> của cả partition! Để tránh cảnh một máy yếu làm treo cả consumer lẫn producer <code>acks=all</code> mãi mãi, Leader theo dõi tiến độ Fetch của từng follower theo ngưỡng thời gian <code>replica.lag.time.max.ms</code> (ngưỡng này tính bằng <strong>giây</strong> chứ không phải vài mili-giây — đủ rộng để bỏ qua giật mạng thoáng qua nhưng đủ chặt để loại broker bị treo thật sự; xem giá trị số mặc định chính xác trong bảng cấu hình tại <code>kafka.apache.org/documentation</code>):</p>
<ul>
  <li><strong>Thu hẹp ISR (ISR Shrink):</strong> Nếu <code>B3</code> không gửi Fetch hoặc tụt lại sau LEO của Leader lâu hơn <code>replica.lag.time.max.ms</code>, Leader báo Active Controller gạch tên <code>B3</code> khỏi ISR (<code>[B1, B2, B3] → [B1, B2]</code>). Lập tức <code>HW</code> nhảy vọt lên <code>min(B1.LEO, B2.LEO)</code>, giải phóng cho consumer và producer tiếp tục chạy — đồng thời partition bị gắn cờ <strong>Under-Replicated Partition (URP — partition thiếu bản sao đồng bộ)</strong> vì <code>|ISR| &lt; replication.factor</code>.</li>
  <li><strong>Mở rộng lại ISR (ISR Expand):</strong> Khi <code>B3</code> khoẻ lại, nó tiếp tục gửi <code>Fetch</code> cho tới khi <code>B3.LEO</code> đuổi kịp đầu log của Leader. Leader liền kết nạp <code>B3</code> trở lại ISR (<code>[B1, B2] → [B1, B2, B3]</code>) và cờ URP trở về <code>false</code>.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Leader LEO (vd: 7)</span><span class="lz-v">Offset mới nhất đã ghi trên Leader <code>B1</code>. Chưa hiển thị cho consumer nếu chưa chép đủ cả ISR.</span></div>
  <div class="lz-layer"><span class="lz-k">Khoảng chưa commit (4..6)</span><span class="lz-v">Bản ghi đã có trên <code>B1</code> (và có thể trên <code>B2</code>) nhưng thành viên ISR đang chậm là <code>B3</code> chưa kịp kéo. Vô hình với consumer.</span></div>
  <div class="lz-layer"><span class="lz-k">High Watermark — HW (4)</span><span class="lz-v"><code>min(LEO của mọi máy trong ISR)</code>. Ranh giới đọc cứng — bảo đảm bất kỳ leader mới nào bầu từ ISR đều giữ đủ mọi dòng dưới HW.</span></div>
  <div class="lz-layer"><span class="lz-k">Đoạn đã commit (0..3)</span><span class="lz-v">Đã chép an toàn sang mọi broker trong ISR. Consumer đọc được ngay và không mất khi chuyển leader sạch.</span></div>
</div>

<p>Chạy Demo 1 (<code>chay/kafka-1-3-replication/01-mo-phong-isr-high-watermark.mjs</code>) để nhìn tận mắt chỉ số <code>LEO</code>, <code>HW</code>, số bản ghi consumer thấy được, cú <strong>thu hẹp ISR</strong>, cờ <strong>URP</strong> và cú <strong>mở rộng ISR</strong> bằng số đếm thật. Đây là chương trình <strong>mô phỏng</strong> thuần Node.js theo đúng mô hình nhân bản của Kafka (không phải broker Kafka thật) — lưu ý mốc <strong>"3 nhịp"</strong> (<code>REPLICA_LAG_MAX_TICKS = 3</code>) chỉ là quy ước mô phỏng thay cho ngưỡng thời gian <code>replica.lag.time.max.ms</code>, không phải con số của Kafka:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-1-3-replication/01-mo-phong-isr-high-watermark.mjs</span>
<span class="tok-comment">// Thu hẹp ISR khi follower trễ quá REPLICA_LAG_MAX_TICKS (mô phỏng replica.lag.time.max.ms)</span>
if (this.isr.has(id) &amp;&amp; this.lagTicks.get(id) &gt;= REPLICA_LAG_MAX_TICKS) {
  this.isr.delete(id);
  this.stats.isrShrinks += 1;
}
<span class="tok-comment">// Mở rộng lại ISR khi follower hồi phục đuổi kịp LEO của Leader</span>
if (!this.isr.has(id) &amp;&amp; followerLog.length === leaderLeo) {
  this.isr.add(id);
  this.stats.isrExpands += 1;
}
<span class="tok-comment">// High Watermark = min LEO của tất cả bản sao đang nằm trong ISR</span>
this.highWatermark = Math.min(...[...this.isr].map((id) =&gt; this.leo(id)));</code></pre>
<pre><code class="language-bash">node chay/kafka-1-3-replication/01-mo-phong-isr-high-watermark.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Replication, Follower Fetch, ISR &amp; High Watermark (HW) ===

1) Pha 1 — Cụm khoẻ (replication.factor=3, Leader=B1, Followers=B2,B3):
   Ngay sau khi Leader B1 ghi (follower chưa Fetch): B1.LEO=4 | B2.LEO=0 | B3.LEO=0 | ISR=[B1,B2,B3] | HW=0 | Consumer thấy=0 | Chưa commit=4 | URP=false
   Sau 1 nhịp Fetch bình thường                 : B1.LEO=4 | B2.LEO=4 | B3.LEO=4 | ISR=[B1,B2,B3] | HW=4 | Consumer thấy=4 | Chưa commit=0 | URP=false

2) Pha 2 — Follower B3 bị chậm (GC/đĩa tắc), Leader nhận thêm 3 sự kiện:
   Nhịp 1 (B3 bị treo)                          : B1.LEO=7 | B2.LEO=7 | B3.LEO=4 | ISR=[B1,B2,B3] | HW=4 | Consumer thấy=4 | Chưa commit=3 | URP=false
   Nhịp 2 (B3 bị treo)                          : B1.LEO=7 | B2.LEO=7 | B3.LEO=4 | ISR=[B1,B2,B3] | HW=4 | Consumer thấy=4 | Chưa commit=3 | URP=false
   -&gt; [ISR SHRINK] B3 trễ 3 nhịp (&gt;= 3) -&gt; loại khỏi ISR! ISR=[B1,B2]
   Nhịp 3 (B3 bị treo)                          : B1.LEO=7 | B2.LEO=7 | B3.LEO=4 | ISR=[B1,B2] | HW=7 | Consumer thấy=7 | Chưa commit=0 | URP=true

3) Pha 3 — Follower B3 hồi phục, gửi Fetch đuổi kịp và quay lại ISR:
   -&gt; [ISR EXPAND] B3 đã đuổi kịp LEO=7 -&gt; quay lại ISR! ISR=[B1,B2,B3]
   Sau khi B3 hồi phục và bắt kịp               : B1.LEO=7 | B2.LEO=7 | B3.LEO=7 | ISR=[B1,B2,B3] | HW=7 | Consumer thấy=7 | Chưa commit=0 | URP=false

4) Tổng kết số đếm:
   - Tổng bản ghi ghi vào Leader B1        : 7
   - Số nhịp High Watermark bị ghìm vì B3  : 2
   - Số lần thu hẹp ISR (ISR shrink)       : 1
   - Số lần mở rộng lại ISR (ISR expand)   : 1
   - Bản ghi Consumer đọc được ở cuối      : 7/7</div>

<p>Đọc kỹ từng dòng output đó (chạy trên máy soạn macOS arm64, Node v26.8.1 — kết quả hoàn toàn tất định, máy bạn ra đúng y hệt các số đếm này):</p>
<ul>
  <li>Ngay khi Leader <code>B1</code> ghi xong 4 bản ghi, <code>B1.LEO=4</code> nhưng <strong>Consumer thấy 0 bản ghi</strong> vì <code>HW=0</code> khi <code>B2</code> và <code>B3</code> chưa kịp Fetch.</li>
  <li>Sang Pha 2, <code>B3</code> bị treo ở <code>LEO=4</code>. Trong suốt <strong>2 nhịp</strong>, dù cả <code>B1</code> lẫn <code>B2</code> đều đã giữ 7 bản ghi, <code>HW</code> vẫn bị ghìm tại <code>4</code> (3 bản ghi chưa commit bị ẩn khỏi consumer).</li>
  <li>Tới Nhịp 3, <code>B3</code> vượt ngưỡng trễ và bị gạch tên khỏi ISR (<code>ISR=[B1,B2]</code>). Ngay lập tức <code>HW</code> nhảy từ <code>4</code> lên <code>7</code>, consumer đọc trọn 7 bản ghi, còn cờ <code>URP=true</code> báo cho đội vận hành biết partition hiện chỉ còn 2/3 bản sao đồng bộ.</li>
  <li>Ở Pha 3, <code>B3</code> hồi phục, kéo bù các offset <code>4..6</code>, nhập lại ISR và cờ <code>URP</code> trở về <code>false</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — để nguyên mặc định <code>default.replication.factor=1</code> lên production.</strong> Kafka 4.x cài mặc định <code>default.replication.factor=1</code> để bạn dựng lab 1 máy trên laptop chạy được ngay. Nếu lên cụm 3 broker production mà quên nâng lên <code>3</code> (hoặc tạo topic với <code>--replication-factor 1</code>), mỗi partition chỉ có DUY NHẤT một bản trên một ổ đĩa. Mất một broker là khoảng một phần ba số partition lập tức chết cứng — và bạn thậm chí không thể khởi động lại từng máy để vá hệ điều hành mà không gây gián đoạn. Luôn đặt <code>replication.factor=3</code> cho mọi topic production (kể cả các topic nội bộ như <code>__consumer_offsets</code>).</p></div>

<h3>2. Bộ ba sống còn: <code>replication.factor</code>, <code>min.insync.replicas</code> và <code>acks=all</code> — mất một broker thì sao?</h3>
<p>Chỉ đặt <code>replication.factor=3</code> thôi vẫn <strong>chưa đủ</strong> để không mất dữ liệu! Hãy nghĩ xem điều gì xảy ra nếu cả 2 follower đều chết, khiến <code>ISR</code> co lại chỉ còn đúng <code>[B1]</code> (còn mỗi 1 bản sao). Trong Kafka 4.x, mặc định của broker là <code>min.insync.replicas=1</code> — nghĩa là ngay cả khi producer gửi <code>acks=all</code>, Leader vẫn bảo "à, tất cả các máy trong ISR <em>lúc này</em> (là mỗi mình tôi!) đã ghi xong, báo ACK!". Năm giây sau ổ đĩa của <code>B1</code> cháy, toàn bộ những bản ghi đã báo ACK đó biến mất vĩnh viễn.</p>
<p>Vì vậy Kafka đặt thêm chốt chặn thứ hai ở phía broker/topic gọi là <strong><code>min.insync.replicas</code></strong> (số bản sao tối thiểu BẮT BUỘC phải đang có mặt trong ISR thì partition mới được phép nhận ghi khi producer yêu cầu <code>acks=all</code>). Liên tưởng tới quy định kho quỹ ngân hàng: <code>acks=all</code> nghĩa là "chờ mọi thủ quỹ đang trực cùng ký biên lai"; còn <code>min.insync.replicas=2</code> nghĩa là "phải có ít nhất 2 thủ quỹ đang trực thì quầy mới nhận tiền gửi, chứ còn 1 người thì thà tạm đóng quầy còn hơn giao dịch không người đối chứng".</p>

<p><strong>Quy tắc sống còn (gần như buổi phỏng vấn Kafka nào cũng hỏi):</strong> <code>min.insync.replicas</code> <strong>CHỈ có tác dụng khi producer đặt <code>acks=all</code></strong> (lưu ý: mặc định producer <code>acks=all</code> và <code>enable.idempotence=true</code> từ Kafka 3.0 theo KIP-679 là của <strong>client Java</strong> chính thức; thư viện khác có mặc định riêng, ví dụ KafkaJS cũng gửi <code>acks: -1</code> nhưng để tắt idempotence, xem Mục 4; chi tiết các mức <code>acks</code>, <code>retries</code> và <code>delivery.timeout.ms</code> ta sẽ đào sâu ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Bài 2.3</a>). Nếu một producer nào đó tự hạ xuống <code>acks=1</code> (chỉ chờ leader ghi xong) hoặc <code>acks=0</code> (bắn rồi quên), broker không còn dùng <code>min.insync.replicas</code> để từ chối lượt ghi nữa!</p>
<div class="callout ok"><p><strong>Mới từ Kafka 4.0/4.1 — Eligible Leader Replicas (ELR, KIP-966 phần 1).</strong> Cụm mới dựng từ bản 4.1 bật sẵn ELR, và có hai điều thay đổi. (1) <em>Luật min ISR nghiêm ngặt:</em> khi ISR nhỏ hơn <code>min.insync.replicas</code>, High Watermark đứng yên. Lượt ghi <code>acks=1</code> vẫn được nhận, nhưng consumer chưa thấy nó cho tới khi đủ bản sao trở lại. (2) <em>Danh sách dự bị an toàn:</em> nhờ luật đó, một số bản sao vừa rời ISR vẫn chắc chắn giữ đủ mọi bản ghi đã commit. Controller ghi nhớ chúng thành ELR, và khi ISR trống thì bầu một bản trong đó, thay vì để partition offline hay chịu mất dữ liệu. Một hệ quả nhỏ: <code>min.insync.replicas</code> đặt riêng trên từng broker sẽ bị gỡ, nên hãy đặt theo topic hoặc ở mức cả cụm. Nguồn: <a href="https://kafka.apache.org/44/operations/eligible-leader-replicas/" target="_blank" rel="noopener">Apache Kafka 4.4 — Eligible Leader Replicas</a>.</p></div>

<p>So sánh cả ba mức <code>min.insync.replicas</code> trên cụm tiêu chuẩn 3 broker (<code>replication.factor=3</code>, <code>acks=all</code>):</p>

<table>
  <thead>
    <tr>
      <th>Cấu hình (<code>acks=all</code>)</th>
      <th>Số broker tối đa được phép chết mà vẫn ghi được</th>
      <th>Số bản sao tối thiểu cho mỗi lần ghi ACK</th>
      <th>Chuyện gì xảy ra khi mất 1 broker</th>
      <th>Đánh giá cho production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>RF=3, min.insync.replicas=1</code> (mặc định broker Kafka 4.x)</td>
      <td>Tối đa 2 broker</td>
      <td>1 bản (chỉ riêng Leader khi ISR tụt còn 1)</td>
      <td>Vẫn nhận ghi bình thường, kể cả khi tụt xuống còn 1 máy duy nhất</td>
      <td><strong>Rủi ro cho dữ liệu quan trọng:</strong> nếu ISR=1 mà leader cuối đó sập thì mất sạch bản ghi đã ACK.</td>
    </tr>
    <tr>
      <td><code>RF=3, min.insync.replicas=2</code> (<strong>chuẩn khuyến nghị</strong>)</td>
      <td><strong>1 broker</strong></td>
      <td><strong>Ít nhất 2 bản</strong> trên 2 broker tách biệt</td>
      <td>Vẫn nhận ghi mượt mà (ISR=2 &ge; 2); chỉ khi chết thêm máy thứ 2 mới từ chối ghi bằng <code>NOT_ENOUGH_REPLICAS</code></td>
      <td><strong>Chuẩn vàng production:</strong> cân bằng hoàn hảo giữa độ bền (chịu 1 máy sập, 0 mất tin) và tính sẵn sàng (nâng cấp cuốn chiếu êm). Để chịu được mất nguyên một AZ, các broker còn phải gắn <code>broker.rack</code> <em>trước</em> khi tạo hoặc gán lại partition.</td>
    </tr>
    <tr>
      <td><code>RF=3, min.insync.replicas=3</code> (<strong>bẫy sập dịch vụ!</strong>)</td>
      <td><strong>0 broker</strong></td>
      <td>3 bản</td>
      <td><strong>TOÀN BỘ lượt ghi bị từ chối ngay</strong> bằng <code>NOT_ENOUGH_REPLICAS</code> (ISR=2 &lt; 3)</td>
      <td><strong>Bẫy nguy hiểm:</strong> ghi sẽ bị chặn khi bất kỳ 1 trong 3 broker tạm vắng (khởi động lại hay đĩa chậm), nên khả năng ghi kém hơn cả cụm 1 máy!</td>
    </tr>
  </tbody>
</table>

<p>Bây giờ ta lần theo đúng câu hỏi trọng tâm của bài: <strong>"Mất MỘT broker trong cụm 3 broker cấu hình chuẩn <code>RF=3, min.insync.replicas=2, acks=all</code> thì sao?"</strong></p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Broker B2 sập đột ngột (mất nguồn / cháy ổ đĩa)</div><div class="lz-nsub">Active Controller phát hiện B2 mất heartbeat (Bài 1.2) và đánh dấu cô lập (<strong>fenced</strong> — bị controller coi là đã chết, không còn được nhận ghi hay giữ quyền leader) cho <code>B2</code> trong <code>__cluster_metadata</code> (topic nhật ký nội bộ của KRaft lưu toàn bộ trạng thái cụm, leader và ISR).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Các partition mà B2 chỉ là Follower</div><div class="lz-nsub">Leader (<code>B1</code> hoặc <code>B3</code>) không hề đổi. ISR co từ <code>3 → 2</code>. Vì <code>2 &ge; min.insync.replicas (2)</code>, luồng ghi và đọc chạy tiếp <strong>không gián đoạn một giây nào</strong>; chỉ báo cảnh báo <code>UnderReplicatedPartitions</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Các partition mà B2 từng là Leader</div><div class="lz-nsub">Active Controller bầu ngay một bản sao trong ISR còn sống (<code>B1</code> hoặc <code>B3</code>) lên làm Leader mới và tăng <code>leaderEpoch</code> (số thứ tự "nhiệm kỳ" của leader, tăng thêm 1 mỗi lần đổi leader — nhờ nó, broker quay lại sau sự cố biết chính xác phải cắt log từ đâu). Vì mọi bản ghi đã báo ACK dưới <code>acks=all</code> đều đã kịp chép sang ISR trước khi trả lời, <strong>0 bản ghi đã commit bị mất</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Producer và Consumer tự hồi phục</div><div class="lz-nsub">Client nhận lỗi metadata có thể thử lại, tự xin bản đồ mới và gửi lại các lô đang bay dở (chưa ACK) sang Leader mới. Chỉ khi mất tiếp broker <em>thứ hai</em> trước khi <code>B2</code> quay về (ISR=1 &lt; 2) thì lượt ghi mới mới bị chặn bằng <code>NOT_ENOUGH_REPLICAS</code> (consumer vẫn đọc được dữ liệu đã commit!).</div></div></div>
</div>

<p>Chạy Demo 2 (<code>chay/kafka-1-3-replication/02-mo-phong-mat-broker-va-min-isr.mjs</code>) để tự mắt kiểm chứng cả hai vế bằng số đếm thật: (1) khả năng nhận ghi khi mất lần lượt 1 rồi 2 broker ứng với <code>min.insync.replicas = 3, 2, 1</code>, và (2) số bản ghi đã báo ACK nhưng mất vĩnh viễn khi Leader <code>B1</code> sập ở chế độ <code>acks=1</code> so với <strong>0 mất</strong> ở chế độ <code>acks=all</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-1-3-replication/02-mo-phong-mat-broker-va-min-isr.mjs</span>
<span class="tok-comment">// Luật cốt lõi: min.insync.replicas CHỈ có hiệu lực khi producer dùng acks=all</span>
if (this.acks === 'all' &amp;&amp; this.isr.size &lt; this.minIsr) {
  return {
    ok: false,
    error: &#96;NOT_ENOUGH_REPLICAS (ISR=&#36;{this.isr.size} &lt; min.insync.replicas=&#36;{this.minIsr})&#96;,
  };
}
<span class="tok-comment">// Khi Leader chết trước lúc follower kịp kéo: acks=1 đã lỡ báo ACK (MẤT TIN); acks=all không báo ACK (AN TOÀN)</span>
if (!replicateToFollowers) {
  return this.acks === '1'
    ? { ok: true, offset, ackedBy: 1 }
    : { ok: false, error: 'REQUEST_TIMED_OUT (chưa nhận đủ ACK từ ISR trước khi leader sập)' };
}</code></pre>
<pre><code class="language-bash">node chay/kafka-1-3-replication/02-mo-phong-mat-broker-va-min-isr.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Mất 1–2 Broker, min.insync.replicas &amp; Mất dữ liệu khi acks=1 ===

1) So sánh khả năng nhận ghi khi mất dần broker (RF=3, acks=all):
   - Cấu hình RF=3, min.insync.replicas=3, acks=all:
     * 3/3 broker sống (ISR=3) : THÀNH CÔNG (offset=0)
     * Mất B2 (còn 2/3, ISR=2) : TỪ CHỐI NOT_ENOUGH_REPLICAS (ISR=2 &lt; min.insync.replicas=3)
     * Mất B3 (còn 1/3, ISR=1) : TỪ CHỐI NOT_ENOUGH_REPLICAS (ISR=1 &lt; min.insync.replicas=3)
   - Cấu hình RF=3, min.insync.replicas=2, acks=all:
     * 3/3 broker sống (ISR=3) : THÀNH CÔNG (offset=0)
     * Mất B2 (còn 2/3, ISR=2) : THÀNH CÔNG (offset=1)
     * Mất B3 (còn 1/3, ISR=1) : TỪ CHỐI NOT_ENOUGH_REPLICAS (ISR=1 &lt; min.insync.replicas=2)
   - Cấu hình RF=3, min.insync.replicas=1, acks=all:
     * 3/3 broker sống (ISR=3) : THÀNH CÔNG (offset=0)
     * Mất B2 (còn 2/3, ISR=2) : THÀNH CÔNG (offset=1)
     * Mất B3 (còn 1/3, ISR=1) : THÀNH CÔNG (offset=2)

2) Kịch bản Leader B1 chết đột ngột giữa loạt 5 bản ghi (2 bản ghi đã kịp chép sang B2, 3 bản ghi chưa kịp):
   - Cấu hình RF=3, min.insync.replicas=2, acks=1:
     * Số bản ghi Producer nhận ACK trước khi B1 chết : 5/5
     * Số bản ghi bị timeout/chưa ACK (được retry)    : 0
     * Leader mới sau failover                        : B2 (giữ 2 bản ghi)
     * Bản ghi ĐÃ BÁO ACK NHƯNG BỊ MẤT VĨNH VIỄN      : 3 [labflow.fine#F-3, labflow.fine#F-4, labflow.fine#F-5]
   - Cấu hình RF=3, min.insync.replicas=2, acks=all:
     * Số bản ghi Producer nhận ACK trước khi B1 chết : 2/5
     * Số bản ghi bị timeout/chưa ACK (được retry)    : 3
     * Leader mới sau failover                        : B2 (giữ 2 bản ghi)
     * Bản ghi ĐÃ BÁO ACK NHƯNG BỊ MẤT VĨNH VIỄN      : 0</div>

<p>Hãy nhìn Phần 2 của output: cả hai lượt chạy đều giữ <em>y hệt</em> cấu hình topic (<code>RF=3, min.insync.replicas=2</code>) và cùng một cú sập phần cứng của <code>B1</code>. Vậy mà với <code>acks=1</code>, producer đã báo cho ứng dụng LabFlow là "đã lưu xong cả 5 phiếu phạt!" rồi <strong>3 phiếu phạt đã ACK (<code>F-3, F-4, F-5</code>) bốc hơi vĩnh viễn</strong> khi <code>B2</code> lên thay! Còn với <code>acks=all</code>, chỉ 2 bản ghi đã kịp chép sang <code>B2</code> mới được báo ACK, 3 bản ghi đang dở bị timeout để producer tự thử lại sang leader mới — <strong>0 bản ghi đã ACK bị mất</strong>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt <code>min.insync.replicas</code> bằng đúng <code>replication.factor</code> (3 và 3) vì nghĩ "càng chặt càng an toàn".</strong> Như Phần 1 Demo 2 vừa chứng minh, <code>RF=3</code> kèm <code>min.insync.replicas=3</code> từ chối mọi lượt ghi ngay khoảnh khắc <em>chỉ một</em> broker khởi động lại để vá bảo mật hay bị đứng GC. Ghi sẽ bị chặn khi <em>bất kỳ 1 trong 3 broker</em> tạm vắng, nên khả năng ghi kém hơn cả cụm 1 máy! Luôn giữ nguyên tắc <code>min.insync.replicas &lt;= replication.factor - 1</code> (phổ biến nhất là <code>RF=3, min.insync.replicas=2</code>).</p></div>

<h3>3. Khi toàn bộ ISR đều sập: <code>unclean.leader.election.enable</code> và cắt bỏ log (log truncation)</h3>
<p>Bây giờ ta đẩy tình huống tới cực đoan hơn: giả sử <code>B3</code> đã rớt khỏi ISR từ sớm vì chậm ổ đĩa (đứng yên ở <code>LEO=4</code>), trong khi <code>B1</code> và <code>B2</code> vẫn nhận thêm 4 bản ghi đã commit lên tới <code>LEO=8</code> — rồi bất ngờ <strong>cả <code>B1</code> lẫn <code>B2</code> cùng mất điện một lúc</strong>! Toàn bộ thành viên trong ISR đều chết; chỉ còn duy nhất bản sao tụt hậu <code>B3</code> (thiếu các offset <code>4..7</code>) đang sống.</p>
<p>Ngay tại thời điểm này, Kafka đứng trước lựa chọn kinh điển của hệ thống phân tán giữa <strong>Nhất quán/Độ bền dữ liệu (Consistency/Durability)</strong> và <strong>Tính sẵn sàng (Availability)</strong> (bạn sẽ học bài bản phần lý thuyết failover và đánh đổi CAP ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-3-2-failover">Distributed Systems 3.2 — Chuyển đổi dự phòng và split-brain</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">Vận hành hệ thống lớn 5.2</a>). Kafka cho phép bạn chọn rõ ràng bằng đúng một công tắc boolean: <strong><code>unclean.leader.election.enable</code></strong> (cho phép bầu chọn leader không sạch — tức bầu một bản sao nằm ngoài ISR):</p>

<table>
  <thead>
    <tr>
      <th>Cấu hình</th>
      <th>Kafka làm gì khi cả tập ISR đều chết</th>
      <th>Tính sẵn sàng</th>
      <th>Độ an toàn dữ liệu &amp; hậu quả với consumer</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>unclean.leader.election.enable=false</code><br>(<strong>mặc định Kafka 4.x</strong>)</td>
      <td>Từ chối bầu <code>B3</code> (ngoài ISR). Partition chuyển trạng thái <strong>OFFLINE</strong> (<code>leader=NONE</code>) để chờ một máy trong ISR cũ (<code>B1</code> hoặc <code>B2</code>) bật lại.</td>
      <td>Partition tạm ngừng nhận ghi và đọc trong suốt lúc cả ISR mất điện.</td>
      <td><strong>Mất 0 bản ghi đã commit.</strong> Khi <code>B2</code> bật lại, nó lên làm Leader với đủ <code>LEO=8</code> và <code>B3</code> kéo bù các bản ghi thiếu một cách sạch sẽ.</td>
    </tr>
    <tr>
      <td><code>unclean.leader.election.enable=true</code><br>(<strong>đánh đổi rất nguy hiểm</strong>)</td>
      <td>Ép <code>B3</code> (đang ở <code>LEO=4</code>) lên làm Leader mới ngay lập tức ở <code>leaderEpoch</code> cao hơn để tiếp tục nhận ghi ở offset <code>4, 5, …</code></td>
      <td>Partition nhận ghi/đọc trở lại ngay lập tức.</td>
      <td><strong>Mất dữ liệu vĩnh viễn + Cắt bỏ log + Lệch offset consumer:</strong> các bản ghi đã commit <code>4..7</code> mất sạch; khi <code>B2</code> quay về nó buộc phải cắt bỏ (truncate) log về <code>4</code> rồi ghi đè theo <code>B3</code>; consumer đã commit offset <code>8</code> giờ đứng vượt quá LEO mới (<code>6</code>)!</td>
    </tr>
  </tbody>
</table>

<p>Chạy Demo 3 (<code>chay/kafka-1-3-replication/03-mo-phong-unclean-leader-election.mjs</code>) để nhìn trực tiếp cả ba hậu quả của việc bật bầu chọn không sạch đặt cạnh chế độ mặc định an toàn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-1-3-replication/03-mo-phong-unclean-leader-election.mjs</span>
if (isrAlive.length === 0 &amp;&amp; uncleanEnabled) {
  <span class="tok-comment">// Bầu chọn không sạch: ép B3 ngoài ISR (LEO=4) lên làm Leader ở epoch=1</span>
  leader = 'B3';
  epoch += 1;
  isr = ['B3'];
  <span class="tok-comment">// Khi B2 bật lại sau đó, B2 BẮT BUỘC cắt bỏ (truncate) các bản ghi 4..7 để khớp theo B3!</span>
} else if (isrAlive.length === 0) {
  <span class="tok-comment">// Mặc định an toàn (false): partition OFFLINE chờ một máy trong ISR hồi phục</span>
  leader = null;
}</code></pre>
<pre><code class="language-bash">node chay/kafka-1-3-replication/03-mo-phong-unclean-leader-election.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: Toàn bộ ISR sập — unclean.leader.election.enable=false vs true ===

Trạng thái trước sự cố: B1(Leader, LEO=8), B2(ISR, LEO=8), B3(ngoài ISR, LEO=4). Consumer đã commit offset=8.
Sự cố: Cả B1 và B2 mất điện cùng lúc, chỉ còn B3 sống; sau đó B2 hồi phục.

Chế độ unclean.leader.election.enable=false:
   - Partition còn nhận ghi trong lúc B1 &amp; B2 sập? : KHÔNG (Partition OFFLINE, chờ ISR hồi phục)
   - Bản ghi mới nhận thêm trong lúc sự cố         : 0
   - Leader sau khi B2 bật lại                     : B2 (epoch=1, LEO=8)
   - Số bản ghi ĐÃ COMMIT bị mất vĩnh viễn         : 0
   - Số bản ghi trên B2 bị cắt bỏ (log truncation) : 0
   - Offset Consumer (8) vượt quá LEO mới (8)?   : KHÔNG (an toàn)

Chế độ unclean.leader.election.enable=true:
   - Partition còn nhận ghi trong lúc B1 &amp; B2 sập? : CÓ (bầu B3 dù thiếu dữ liệu)
   - Bản ghi mới nhận thêm trong lúc sự cố         : 2
   - Leader sau khi B2 bật lại                     : B3 (epoch=1, LEO=6)
   - Số bản ghi ĐÃ COMMIT bị mất vĩnh viễn         : 4 [fine.issued#INV-05, fine.issued#INV-06, fine.issued#INV-07, fine.issued#INV-08]
   - Số bản ghi trên B2 bị cắt bỏ (log truncation) : 4
   - Offset Consumer (8) vượt quá LEO mới (6)?   : CÓ -&gt; LỆCH OFFSET CONSUMER!</div>

<p>Để ý thảm hoạ ngầm thứ ba trong Demo 3: khi <code>unclean.leader.election.enable=true</code>, không chỉ <strong>4 hoá đơn phạt đã commit</strong> (<code>INV-05 .. INV-08</code>) bị xoá sạch và bị cắt bỏ khỏi <code>B2</code>, mà consumer trước đó đã xử lý xong và lưu committed offset ở <code>offset=8</code> nay tỉnh dậy thấy partition chỉ còn <code>LEO=6</code>! Tuỳ theo cấu hình <code>auto.offset.reset</code> (tuỳ chọn của consumer sẽ học ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1</a> để quyết định nhảy đi đâu khi offset đã lưu vượt ngoài log: <code>latest</code> nhảy thẳng tới cuối log <code>LEO=6</code> nên âm thầm bỏ qua hai sự kiện mới <code>NEW-A</code> và <code>NEW-B</code> ở offset <code>4</code> và <code>5</code>; còn <code>earliest</code> tua ngược về đầu log offset <code>0</code> và xử lý trùng lại toàn bộ lịch sử)! Đó là lý do Kafka để mặc định <code>unclean.leader.election.enable=false</code> — bạn chỉ cân nhắc bật <code>true</code> cho những luồng log kỹ thuật/chỉ số đo đếm tạm thời (thà mất vài dòng còn hơn ngừng nhận), tuyệt đối không bật cho thanh toán, đơn hàng, phiếu phạt hay CDC (Change Data Capture — bắt thay đổi dữ liệu từ CSDL đẩy sang Kafka, học ở Chương 7).</p>

<h3>4. Lệnh Kafka 4.4.0 thật và cấu hình ở Node.js / Spring Boot</h3>
<p><em>(Các lệnh CLI và đoạn mã client bên dưới không chạy trong bài — cần cụm Kafka 4.4.0 gồm 3 broker dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a> trên máy bạn; hành vi nhân bản, ISR, mất broker và unclean election tương đương đã chạy ở 3 mô phỏng phía trên.)</em></p>

<p><strong>1) Cấu hình chuẩn ở tầng broker (<code>server.properties</code> hoặc biến môi trường container):</strong> Chốt mặc định an toàn cho toàn cụm để không topic nào lỡ chạy với <code>RF=1</code> hay bầu chọn không sạch (đồng thời nhớ cấu hình nhân bản RF=3 và min ISR=2 cho các topic nội bộ như <code>__consumer_offsets</code> và log trạng thái transaction trên production — tra đúng tên tham số trong bảng cấu hình tại <code>kafka.apache.org/documentation</code>):</p>

<pre><code class="language-text"><span class="tok-comment"># Mặc định broker an toàn cho cụm production từ 3 broker trở lên (Kafka 4.x)</span>
default.replication.factor=3
min.insync.replicas=2
unclean.leader.election.enable=false
auto.create.topics.enable=false</code></pre>

<p><strong>2) Tạo, chỉnh cấu hình và kiểm tra partition thiếu bản sao bằng CLI Kafka 4.4.0:</strong></p>

<pre><code class="language-bash"><span class="tok-comment"># Tạo topic phiếu phạt LabFlow với RF=3 và min.insync.replicas=2</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:9092,kafka-2:9092,kafka-3:9092 &#92;
  --create --topic labflow.fines &#92;
  --partitions 6 --replication-factor 3 &#92;
  --config min.insync.replicas=2

<span class="tok-comment"># Sửa min.insync.replicas cho topic đã có mà không phải xoá tạo lại</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-configs.sh &#92;
  --bootstrap-server kafka-1:9092,kafka-2:9092,kafka-3:9092 &#92;
  --alter --entity-type topics --entity-name labflow.fines &#92;
  --add-config min.insync.replicas=2

<span class="tok-comment"># Xem cột Replicas vs Isr của từng partition (hoặc lọc riêng partition thiếu bản sao)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:9092,kafka-2:9092,kafka-3:9092 &#92;
  --describe --topic labflow.fines

docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:9092,kafka-2:9092,kafka-3:9092 &#92;
  --describe --under-replicated-partitions</code></pre>

<p>Khi chạy <code>--describe</code> trên cụm Docker Compose 3 node ở máy bạn trước và sau lệnh <code>docker stop kafka-2</code>, bạn sẽ thấy sự thay đổi ở các cột sau:</p>
<ul>
  <li><strong>Khi cụm khoẻ:</strong> Mọi dòng đều in <code>Replicas: 1,2,3</code> (3 bản sao được giao) và <code>Isr: 1,2,3</code> (cả 3 đều đồng bộ kịp). Lệnh <code>--under-replicated-partitions</code> không in dòng nào.</li>
  <li><strong>Sau khi dừng <code>kafka-2</code>:</strong> Cột <code>Replicas</code> vẫn giữ <code>1,2,3</code> (danh sách phân công), nhưng cột <code>Isr</code> co lại còn <code>1,3</code> (chỉ 2 máy đồng bộ kịp) — và <code>--under-replicated-partitions</code> liệt kê toàn bộ 6 partition cho tới khi bạn bật lại <code>kafka-2</code> và nó kéo đuổi kịp.</li>
</ul>

<p><strong>3) Khớp cấu hình phía client với <code>acks=all</code> trên cả Node.js lẫn Spring Boot:</strong> Nhớ rằng <code>min.insync.replicas=2</code> chỉ phát huy tác dụng khi producer đặt <code>acks=all</code>. Lưu ý quan trọng: mặc định producer <code>acks=all</code> + <code>enable.idempotence=true</code> từ Kafka 3.0 (KIP-679) là của <strong>client Java</strong> chính thức (Spring Boot dùng client này). KafkaJS mặc định cũng là <code>acks: -1</code> (all), nhưng idempotence thì <em>tắt</em>. Trong ví dụ KafkaJS dưới đây ta chỉ đặt rõ <code>acks: -1</code> (không bật <code>idempotent: true</code>) vì bài này chỉ cần chờ xác nhận đủ ISR — hơn nữa trong KafkaJS, tuỳ chọn <code>idempotent: true</code> được tài liệu ghi là thử nghiệm (experimental) và bắt buộc phải kèm <code>maxInFlightRequests: 1</code> (phần producer idempotent ta học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>; <em>cũng nhớ kiểm hoạt động bảo trì của KafkaJS trên GitHub/npm hoặc cân nhắc <code>@confluentinc/kafka-javascript</code> cho dự án Node.js production mới</em>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js (KafkaJS) — acks: -1 tương đương "all" (chờ toàn bộ ISR hiện tại xác nhận)</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-fine-service',
  brokers: ['localhost:9092', 'localhost:9094', 'localhost:9096'],
});

const producer = kafka.producer();
await producer.connect();
await producer.send({
  topic: 'labflow.fines',
  acks: -1, <span class="tok-comment">// Bắt buộc để broker kích hoạt chốt min.insync.replicas=2</span>
  messages: [{ key: 'student-42', value: JSON.stringify({ fineId: 'INV-09', amount: 50000 }) }],
});</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># Spring Boot (application.yml) — KafkaProducer Java mặc định acks=all &amp; idempotence=true từ Kafka 3.0</span>
spring:
  kafka:
    bootstrap-servers: localhost:9092,localhost:9094,localhost:9096
    producer:
      acks: all
      properties:
        enable.idempotence: true</code></pre>

<h3>5. Tình huống thực tế, kịch bản sự cố và góc kẻ xấu</h3>
<p><strong>Quy mô vận hành thực tế (nguồn kỹ thuật chính thức):</strong></p>
<ul>
  <li><strong>Cloudflare (19/07/2022 — blog chính thức <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>):</strong> Cloudflare vận hành Apache Kafka trên production từ năm 2014 với <strong>14 cụm Kafka riêng (~330 node trải nhiều trung tâm dữ liệu)</strong>, chuyển hơn một nghìn tỉ tin nhắn giữa các dịch vụ trong tám năm. <em>(Suy luận của bài học — không phải phát biểu trực tiếp của Cloudflare: ở quy mô hàng trăm máy chủ, hỏng ổ đĩa và khởi động lại để vá nhân hệ điều hành diễn ra như cơm bữa, nên nhân bản partition qua nhiều broker và giám sát ISR là điều kiện tiên quyết để dòng tin liên dịch vụ không đứt gãy hay mất dữ liệu.)</em></li>
</ul>

<div class="callout warn"><p><strong>Hai kịch bản sự cố kinh điển trên production (kịch bản giả định minh hoạ, không gán cho công ty có tên):</strong></p>
<ul>
  <li><strong>Kịch bản A — Mất âm thầm sự kiện thanh toán vì <code>acks=1</code>:</strong> Một đội đặt chuẩn <code>RF=3</code> và <code>min.insync.replicas=2</code> trên topic thanh toán nên yên tâm tuyệt đối. Không ai để ý một dịch vụ cũ tự ghi đè <code>acks=1</code> để giảm vài mili-giây độ trễ ghi. Đêm nọ, ổ NVMe của Broker 1 chết cứng ngay sau khi kịp trả ACK cho một loạt bản ghi mà Broker 2 chưa kịp kéo. Failover diễn ra tự động, log producer chẳng hề báo lỗi — nhưng những bản ghi thanh toán đã báo ACK ấy biến mất vĩnh viễn (đúng cơ chế Demo 2). <em>Cách phòng:</em> chốt cứng <code>acks=all</code> (kèm <code>enable.idempotence=true</code> ở client Java) trong thư viện dùng chung và bước kiểm CI; cấm dùng <code>acks=1</code> cho topic mang dữ liệu tiền bạc hoặc thay đổi trạng thái.</li>
  <li><strong>Kịch bản B — Bảo trì định kỳ biến thành sập toàn bộ luồng ghi (<code>RF=3, min.insync.replicas=3</code>):</strong> Muốn "bền tối đa", một kỹ sư đặt <code>min.insync.replicas=3</code> trên cụm 3 broker. Vài tuần sau, SRE khởi động lại Broker 1 để vá bảo mật hệ điều hành. ISR tụt từ 3 xuống 2, lập tức mọi producer <code>acks=all</code> đồng loạt bắn lỗi <code>NotEnoughReplicasException</code> làm tê liệt cả hệ thống (Demo 2, Phần 1). <em>Cách phòng:</em> kiểm tự động quy tắc <code>min.insync.replicas &lt;= replication.factor - 1</code> ngay trên PR Infrastructure-as-Code.</li>
</ul></div>

<div class="note-ct"><p><strong>Liên hệ thực tế từ cuongthai.com:</strong> Toàn bộ cuongthai.com hiện chạy trên MỘT VPS (6 GB RAM) — xét ở mức máy chủ thì tương đương <code>RF=1</code> (không có bản dự phòng). Chính vì không có máy thứ hai, một lần nhầm Dockerfile ngày 18/08/2026 khiến API chết 502 khoảng 7 phút, và lần đĩa tụt còn 1,8 GB ngày 18/08/2026 làm deploy chết giữa chừng với lỗi <code>no space left on device</code>. Ngược lại, ở tính năng AI của cuongthai.com, chuỗi dự phòng cổng LLM (cổng 1 hỏng ⇒ tự chuyển sang cổng 2 ⇒ cổng 3 ngay trong cùng lượt nên người dùng không thấy lỗi) cho thấy sức mạnh của việc có bản dự phòng sẵn sàng. Bộ ba <code>RF=3, min.insync.replicas=2, acks=all</code> mang đúng tinh thần dự phòng mượt mà đó xuống tầng lưu trữ sự kiện của Kafka — và như bạn sẽ thấy ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>, Kafka chọn dựa vào nhân bản nhanh giữa nhiều máy thay vì ép đĩa gọi <code>fsync()</code> sau từng bản ghi đơn lẻ.</p></div>

<p><strong>Nếu… thì sao?</strong></p>
<ul>
  <li><strong>Nếu tạo topic với <code>replication.factor=3</code> trên cụm mới chỉ có 2 broker thì sao?</strong> Kafka từ chối tạo ngay (<code>InvalidReplicationFactorException</code>) vì không bao giờ cho phép hai bản sao của cùng một partition nằm chung một broker.</li>
  <li><strong>Nếu code có bug bắn sự kiện rác hoặc ai đó lỡ tay xoá topic — <code>RF=3</code> có cứu được không?</strong> Không! Hệt như bản sao streaming của PostgreSQL (Bài 15.3), các follower của Kafka chép lại trung thành từng sự kiện lỗi lẫn lệnh xoá topic. Nhân bản bảo vệ khỏi <em>hỏng phần cứng/sập máy</em>, không bảo vệ khỏi lỗi phần mềm hay thao tác nhầm.</li>
  <li><strong>Nếu mất tới 2/3 broker (ISR=1 &lt; <code>min.insync.replicas=2</code>) — consumer có còn đọc được không?</strong> Có! <code>min.insync.replicas</code> chỉ chặn lượt <em>ghi</em> có <code>acks=all</code>; consumer vẫn đọc bình thường các bản ghi đã commit (dưới High Watermark) từ broker ISR cuối cùng trong lúc đội vận hành bật lại máy thứ hai.</li>
</ul>

<p><strong>Góc kẻ xấu — phá hoại cấu hình nhân bản và làm sụp ISR:</strong></p>
<ul>
  <li><strong>Sửa lén cấu hình topic (xoá dấu vết hoặc gây DoS luồng ghi):</strong> Nếu một tài khoản dịch vụ bị lộ mang quyền ACL quá rộng (có <code>AlterConfigs</code>), kẻ xấu có thể hạ <code>min.insync.replicas=1</code> và bật <code>unclean.leader.election.enable=true</code> nhằm tạo khe hở làm mất âm thầm nhật ký kiểm toán/thanh toán khi gây sập máy — hoặc ngược lại đẩy <code>min.insync.replicas=3</code> trên cụm 3 máy để chỉ cần đánh gục 1 broker là toàn bộ luồng ghi tê liệt (tấn công từ chối dịch vụ DoS).</li>
  <li><strong>Nghe lén đường truyền nhân bản và bóp nghẽn follower:</strong> Để cổng nhân bản giữa các broker chạy không mã hoá/không xác thực cho phép kẻ đã lọt vào mạng nội bộ nghe lén toàn bộ dữ liệu sự kiện đang chép, hoặc bơm nhiễu làm nghẽn băng thông Fetch khiến follower vượt quá <code>replica.lag.time.max.ms</code>, gây chuỗi thu hẹp ISR và chặn ghi.</li>
  <li><strong>Cách phòng:</strong> Áp phân quyền ACL tối thiểu (tài khoản ứng dụng chỉ có quyền <code>Read</code>/<code>Write</code> trên đúng topic của mình; chỉ pipeline GitOps có kiểm toán mới có quyền <code>AlterConfigs</code>), bật TLS + SASL cho cả kết nối giữa các broker (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), tách mạng nhân bản trong subnet riêng có quota, và bật cảnh báo khi cấu hình topic bị đổi hoặc ISR thu hẹp bất thường.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Khoá chuẩn độ bền bằng GitOps/Terraform:</strong> Doanh nghiệp luôn tắt <code>auto.create.topics.enable</code> trên production và khai báo mọi topic bằng mã trong Git (Terraform, Strimzi <code>KafkaTopic</code> hoặc công cụ IaC). Bước review PR tự động chặn mọi topic nghiệp vụ quan trọng thiếu <code>replication.factor=3</code>, <code>min.insync.replicas=2</code> hoặc lỡ bật <code>unclean.leader.election.enable=true</code>.</li>
  <li><strong>Rải bản sao qua 3 Availability Zone bằng <code>broker.rack</code>:</strong> Mỗi broker được gắn nhãn vùng vật lý (vd <code>az-a</code>, <code>az-b</code>, <code>az-c</code>) để Kafka tự rải 3 bản sao của từng partition sang 3 vùng tách biệt. Mất nguyên một trung tâm dữ liệu vùng thì ISR chỉ tụt từ 3 xuống 2 — không mất tin, không từ chối ghi. <strong>Cảnh báo quan trọng:</strong> <code>broker.rack</code> chỉ rải đều bản sao khi <em>tạo topic mới</em> hoặc <em>gán lại partition</em> lúc cụm đã cấu hình sẵn rack — các topic tạo từ trước <em>không tự dời</em>! Luôn kiểm tra bằng <code>kafka-topics.sh --describe --topic &lt;tên-topic&gt;</code> xem danh sách <code>Replicas</code> có thật sự trải đủ 3 rack hay chưa (nếu mới gắn <code>broker.rack</code> sau thì phải chạy gán lại partition cho topic cũ).</li>
  <li><strong>Kỷ luật nâng cấp cuốn chiếu (mỗi lần 1 broker + chờ URP = 0):</strong> Runbook nâng cấp Kafka hoặc vá hệ điều hành bắt buộc chỉ khởi động lại <em>từng broker một</em> và chờ chỉ số <code>UnderReplicatedPartitions</code> tụt hẳn về <code>0</code> rồi mới đụng tới broker tiếp theo. Khởi động lại 2 máy cùng lúc sẽ đẩy ISR về 1 và làm sập mọi lượt ghi <code>acks=all</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>).</li>
  <li><strong>Cảnh báo 2 tầng cho nhân bản:</strong> <code>OfflinePartitionsCount &gt; 0</code> đánh thức trực ban ngay lập tức (P1 — có partition mất leader); <code>UnderReplicatedPartitions &gt; 0</code> kéo dài bắn cảnh báo mức cao (P2 — lớp dự phòng đã mỏng đi, chỉ cần hỏng thêm 1 máy nữa là ngừng ghi; học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
  <li><strong>Kiểm thử failover tự động trên CI/staging:</strong> Các đội viết test tích hợp với Kafka thật bằng Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) và diễn tập tắt đột ngột 1 container broker trên staging giữa lúc đang bắn tải để xác nhận producer tự retry mượt và không mất bản ghi đã ACK.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "<code>replication.factor</code> là gì, và tập ISR khác gì với danh sách tất cả các bản sao (<code>Replicas</code>)?"</strong><br>
  <em>Trả lời mẫu:</em> <code>replication.factor</code> là tổng số bản sao của mỗi partition được đặt trên các broker khác nhau (1 Leader + <code>RF - 1</code> Follower). Danh sách <code>Replicas</code> là tập phân công tĩnh những broker <em>được giao</em> giữ bản sao, còn <strong>ISR (In-Sync Replicas)</strong> là tập con động gồm những bản sao hiện đang đuổi kịp Leader trong ngưỡng <code>replica.lag.time.max.ms</code>. Chỉ thành viên trong ISR mới đủ điều kiện lên làm Leader sạch.<br>
  <em>Hỏi xoáy "vì sao":</em> "Sao Kafka không chờ mãi một follower đang chậm thay vì loại nó khỏi ISR?" — Vì một follower bị treo sẽ ghìm cứng High Watermark và làm treo mọi producer <code>acks=all</code> cũng như chặn consumer đọc các bản ghi mới.<br>
  <em>Lỗi hay gặp:</em> Tưởng mọi follower trong danh sách <code>Replicas</code> lúc nào cũng đồng bộ kịp và đều có thể lên làm Leader ngay.</li>

  <li><strong>Fresher / 1 năm — "Vì sao bộ ba <code>replication.factor=3</code>, <code>min.insync.replicas=2</code> và <code>acks=all</code> là chuẩn production? Đặt <code>min.insync.replicas=3</code> thì hỏng gì?"</strong><br>
  <em>Trả lời mẫu:</em> Với <code>RF=3</code>, <code>min.insync.replicas=2</code> và <code>acks=all</code>, mỗi bản ghi đã báo ACK chắc chắn nằm trên ít nhất 2 broker riêng biệt, nên cụm chịu được 1 broker sập (hoặc khởi động lại để bảo trì) mà không mất tin và không ngừng nhận ghi. Nếu đặt <code>min.insync.replicas=3</code>, chỉ cần 1 broker tắt thì ISR tụt còn 2 (&lt; 3) khiến mọi lượt ghi <code>acks=all</code> lập tức thất bại với <code>NOT_ENOUGH_REPLICAS</code>.<br>
  <em>Hỏi xoáy "vì sao":</em> "Nếu topic đã đặt <code>min.insync.replicas=2</code> nhưng producer đặt <code>acks=1</code> thì có còn an toàn không?" — Không! <code>min.insync.replicas</code> chỉ có hiệu lực khi producer gửi <code>acks=all</code>. Với <code>acks=1</code>, leader trả ACK ngay tại chỗ và vẫn mất bản ghi đã ACK nếu nó chết trước khi follower kịp Fetch.<br>
  <em>Lỗi hay gặp:</em> Nhầm <code>min.insync.replicas</code> là số bản sao lưu trên đĩa, hoặc quên nhắc nó đòi hỏi <code>acks=all</code> ở phía producer.</li>

  <li><strong>1–2 năm — "High Watermark (HW) là gì, và vì sao consumer không được đọc sát tới LEO của Leader?"</strong><br>
  <em>Trả lời mẫu:</em> High Watermark là giá trị LEO nhỏ nhất trong tất cả các bản sao đang thuộc ISR — đánh dấu ranh giới cao nhất đã được chép đủ sang cả tập ISR. Consumer chỉ được phép đọc các offset nhỏ hơn hẳn HW. Nếu cho consumer đọc sát LEO của Leader trước khi follower kịp chép, rồi Leader đột ngột chết vĩnh viễn, consumer đã kịp hành động (vd giao hàng hay gửi biên lai) trên một sự kiện nay biến mất hoàn toàn sau failover.<br>
  <em>Hỏi xoáy "vì sao":</em> "Chỉ riêng High Watermark có đủ ngăn consumer đọc nhầm tin của transaction bị huỷ (aborted) không?" — Không; với producer có transaction, consumer bật <code>isolation.level=read_committed</code> sẽ dừng ở mốc LSO (Last Stable Offset), học ở Bài 4.3.<br>
  <em>Lỗi hay gặp:</em> Đánh đồng High Watermark (ranh giới nhân bản của broker) với Committed Offset của consumer (vị trí đọc của client lưu trong <code>__consumer_offsets</code>).</li>

  <li><strong>3+ năm / Senior — "Giả sử mọi broker trong ISR của một partition sập cùng lúc, chỉ còn 1 follower tụt hậu ngoài ISR sống sót. Hãy so sánh <code>unclean.leader.election.enable=false</code> với <code>true</code> — kể cả chuyện gì xảy ra khi broker ISR cũ bật lại."</strong><br>
  <em>Trả lời mẫu:</em> Với <code>false</code> (mặc định Kafka 4.x), Kafka ưu tiên độ bền dữ liệu: partition đứng trạng thái offline chờ một máy trong ISR cũ quay về, bảo toàn 100% bản ghi đã commit và giữ nguyên tính đúng đắn của offset consumer. Với <code>true</code>, Kafka ưu tiên tính sẵn sàng bằng cách bầu follower tụt hậu lên làm Leader ở <code>leaderEpoch</code> mới, làm mất vĩnh viễn các bản ghi đã commit mà nó thiếu; khi broker ISR cũ bật lại, nó buộc phải <em>cắt bỏ (truncate)</em> phần log dư cho khớp leader mới, còn các consumer từng commit offset cao hơn LEO mới sẽ bị lệch offset (bỏ sót tin mới hoặc bị tua lại từ đầu).<br>
  <em>Hỏi xoáy "vì sao":</em> "Có bài toán nào chấp nhận bật <code>unclean.leader.election.enable=true</code> không?" — Chỉ những luồng dữ liệu tạm thời, không trọng yếu (như log đo đếm phụ trợ có thể thay thế) nơi tiếp tục nhận dữ liệu quan trọng hơn việc mất vài bản ghi gần nhất — tuyệt đối không bật cho thanh toán, đơn hàng hay CDC (bắt thay đổi dữ liệu từ CSDL).<br>
  <em>Lỗi hay gặp:</em> Tưởng broker ISR cũ khi bật lại sẽ "gộp (merge)" phần bản ghi nó đang có sang leader mới — nhật ký partition trong Kafka là chuỗi tuyến tính tuyệt đối, nên bản sao quay về luôn phải cắt bỏ để đi theo lịch sử epoch của leader hiện hành.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/kafka-1-3-replication/01-mo-phong-isr-high-watermark.mjs</code>, rồi thử tăng số bản ghi bắn vào lúc <code>B3</code> treo: <code>EXTRA_EVENTS=6 node chay/kafka-1-3-replication/01-mo-phong-isr-high-watermark.mjs</code>. Quan sát <code>HW</code> bị ghìm tại <code>4</code> với <code>6</code> bản ghi chưa commit trong 2 nhịp, bật vọt lên <code>10</code> ngay ở nhịp thu hẹp ISR, rồi cờ <code>URP</code> trở lại <code>false</code> khi <code>B3</code> bắt kịp.</li>
    <li>Chạy <code>node chay/kafka-1-3-replication/02-mo-phong-mat-broker-va-min-isr.mjs</code>, rồi nâng kích thước loạt ghi trước cú sập của Leader <code>B1</code>: <code>BATCH_SIZE=8 node chay/kafka-1-3-replication/02-mo-phong-mat-broker-va-min-isr.mjs</code>. So sánh chính xác số bản ghi đã báo ACK nhưng mất vĩnh viễn ở chế độ <code>acks=1</code> so với <code>acks=all</code>.</li>
    <li>Chạy <code>node chay/kafka-1-3-replication/03-mo-phong-unclean-leader-election.mjs</code> và giải thích vì sao bật <code>unclean.leader.election.enable=true</code> đồng thời gây ra <code>4</code> bản ghi đã commit bị mất, <code>4</code> bản ghi trên <code>B2</code> bị cắt bỏ, và <code>Offset Consumer (8)</code> vượt quá <code>LEO mới (6)</code>.</li>
    <li><em>Tuỳ chọn (nếu máy bạn đang bật cụm Docker Compose 3 node của Bài 1.2):</em> tạo topic <code>labflow.fines</code> với <code>--replication-factor 3 --config min.insync.replicas=2</code>, chạy <code>kafka-topics.sh --describe --under-replicated-partitions</code> trước và sau lệnh <code>docker stop kafka-2</code>, rồi bật lại <code>kafka-2</code> kiểm tra danh sách URP quay về rỗng.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Ở Demo 1 với <code>EXTRA_EVENTS=6</code>, bạn thấy <code>Tổng bản ghi ghi vào Leader B1 : 10</code>, <code>Số nhịp High Watermark bị ghìm vì B3 : 2</code> và cuối cùng consumer thấy đủ <code>10/10</code>; ở Demo 2 với <code>BATCH_SIZE=8</code>, bạn thấy mất vĩnh viễn <code>6</code> bản ghi đã ACK dưới <code>acks=1</code> so với <code>0</code> mất dưới <code>acks=all</code>; và ở Demo 3, bạn tự diễn giải được bằng lời của mình vì sao <code>false</code> giữ trọn 8 bản ghi còn <code>true</code> cắt bỏ 4 bản ghi trên <code>B2</code> và làm lệch offset consumer 8 so với LEO 6.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Replication Factor — RF (Hệ số nhân bản)</span><span class="v">Tổng số bản sao của mỗi partition được lưu trên các broker khác nhau (1 Leader + <code>RF - 1</code> Follower); chuẩn production là 3.</span></div>
  <div class="kv"><span class="k">ISR — In-Sync Replicas (Tập bản sao đồng bộ kịp)</span><span class="v">Tập con động gồm các bản sao đang đuổi kịp Leader trong ngưỡng <code>replica.lag.time.max.ms</code>; đủ điều kiện lên làm Leader sạch.</span></div>
  <div class="kv"><span class="k">LEO — Log-End-Offset (Offset cuối nhật ký cục bộ)</span><span class="v">Số offset của bản ghi tiếp theo sẽ được ghi nối vào tệp log cục bộ của riêng một bản sao.</span></div>
  <div class="kv"><span class="k">High Watermark — HW (Mức nước cao)</span><span class="v">Giá trị LEO nhỏ nhất trong toàn bộ tập ISR — ranh giới trên của dữ liệu đã commit mà consumer được phép đọc.</span></div>
  <div class="kv"><span class="k">min.insync.replicas (Số bản sao đồng bộ tối thiểu)</span><span class="v">Số thành viên ISR tối thiểu để broker chấp nhận ghi khi producer dùng <code>acks=all</code>; chuẩn production đi kèm <code>RF=3</code> là <code>2</code>.</span></div>
  <div class="kv"><span class="k">Under-Replicated Partition — URP (Partition thiếu bản sao)</span><span class="v">Partition có kích thước ISR hiện tại nhỏ hơn <code>replication.factor</code> — chỉ số cảnh báo trọng yếu cho thấy độ dự phòng đang suy giảm.</span></div>
  <div class="kv"><span class="k">Unclean Leader Election (Bầu chọn leader không sạch)</span><span class="v">Ép một follower tụt hậu ngoài ISR lên làm Leader khi cả tập ISR đều sập (mặc định <code>false</code> để tránh mất dữ liệu).</span></div>
  <div class="kv"><span class="k">Log Truncation (Cắt bỏ nhật ký lệch)</span><span class="v">Xoá bỏ đoạn đuôi lệch trên một broker vừa khởi động lại để nhật ký partition khớp hoàn toàn với lịch sử epoch của Leader hiện tại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kafka nhân bản dữ liệu <strong>theo từng partition</strong> qua các broker khác nhau (<code>replication.factor=3</code> trên production; mặc định <code>1</code> chỉ dùng học trên máy cá nhân).</li>
  <li><strong>ISR (In-Sync Replicas)</strong> chỉ giữ những bản sao theo kịp Leader; follower chậm bị gạch tên (ISR shrink, bật cảnh báo URP) để không làm treo cả partition, và được nhập lại khi bắt kịp (ISR expand).</li>
  <li>Consumer chỉ được đọc các offset nhỏ hơn hẳn <strong>High Watermark (<code>HW = min LEO của ISR</code>)</strong>, bảo đảm không bao giờ đọc phải dữ liệu chưa commit có thể biến mất khi failover.</li>
  <li>Chuẩn vàng độ bền trên production là <strong><code>replication.factor=3</code> + <code>min.insync.replicas=2</code> + <code>acks=all</code></strong>: chịu được 1 broker sập (hoặc nâng cấp cuốn chiếu) với 0 mất tin, 0 gián đoạn ghi, và tự động chặn ghi an toàn nếu sập tới 2 broker.</li>
  <li>Tuyệt đối không đặt <code>min.insync.replicas = replication.factor</code> (khiến 1 lần khởi động lại broker làm tê liệt luồng ghi), và luôn nhớ <code>min.insync.replicas</code> sẽ bị bỏ qua hoàn toàn nếu producer hạ xuống <code>acks=1</code>.</li>
  <li>Giữ <strong><code>unclean.leader.election.enable=false</code></strong> (mặc định Kafka 4.x) cho mọi topic nghiệp vụ quan trọng — bầu follower tụt hậu gây mất vĩnh viễn dữ liệu đã commit, ép cắt bỏ log trên broker quay về và làm lệch offset consumer.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Nhân bản &amp; Bảng cấu hình</span><span class="lc-sub">Tài liệu gốc tra cứu cơ chế ISR, High Watermark, <code>min.insync.replicas</code>, <code>replica.lag.time.max.ms</code> và <code>unclean.leader.election.enable</code> trên Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent — Giới thiệu kiến trúc Apache Kafka</span><span class="lc-sub">Giải thích trực quan cách nhân bản partition, ISR, độ bền dữ liệu và khả năng chịu lỗi trên cụm nhiều broker.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Hướng dẫn Độ bền &amp; Tính sẵn sàng</span><span class="lc-sub">Các bài hướng dẫn thực tế về bộ ba <code>RF=3 / min.insync.replicas=2 / acks=all</code> và phân bổ bản sao theo rack/AZ.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare (2022): 1 nghìn tỉ tin nhắn trên Kafka</span><span class="lc-sub">Bài viết kỹ thuật về quy mô thực tế: 14 cụm Kafka (~330 node qua nhiều trung tâm dữ liệu) vận hành production từ năm 2014.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — How Kafka stores data on disk|||1.4 — Kafka lưu dữ liệu trên đĩa thế nào",
      slug: "kafka-1-4-luu-tru",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu cấu trúc thư mục partition, log segment, chỉ mục thưa .index/.timeindex, vì sao ghi tuần tự + OS page cache + zero-copy giúp Kafka cực nhanh, và cách cấp RAM/đặt trần retention an toàn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · Core concepts</span>
<h2>Kafka reaches high disk throughput through append-only segments, sparse indexes, OS page cache, and zero-copy</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a> you treated each partition as an abstract append-only log, and in <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a> you saw how Kafka replicates partitions across brokers for durability. Now look straight at the disk: <strong>if Kafka writes every single event to disk instead of keeping everything in RAM like Redis, why can it still sustain hundreds of thousands to millions of messages per second without disk bottlenecks?</strong> This lesson opens a real partition directory and dissects the four pillars of Kafka's storage engine: <strong>log segments</strong> (<code>.log</code>), <strong>sparse indexes</strong> (<code>.index</code> and <code>.timeindex</code>), <strong>sequential batched I/O backed by ISR replication instead of per-record <code>fsync()</code></strong>, and <strong>OS Page Cache plus Zero-Copy (<code>sendfile</code> / <code>transferTo</code>)</strong>. You will run three real Node.js simulations that write real files to disk and measure exact counts and timings.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-2-fsync">Operating Systems 9.3 — write() is not on disk yet: buffering, fsync, O_DIRECT, and atomic rename</a> and <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Redis 9.4 — AOF: the append-only journal of every write</a>: you already know that <code>write()</code> lands in the OS page cache before kernel writeback flushes dirty pages, that calling <code>fsync()</code> per write is orders of magnitude slower than buffered writes, and how an append-only log works in principle. This lesson does not repeat <code>O_DIRECT</code>, <code>crash.sh</code>, <code>fsyncgate</code>, or Redis <code>appendfsync</code> — instead, it goes deep into Apache Kafka's own on-disk design: log segment rolling and O(1) deletion, sparse offset/time indexes, why Kafka relies on ISR replication over per-record <code>fsync()</code>, why JVM Heap stays small for OS Page Cache, and how Zero-Copy bypasses user space.</p></div>

<h3>1. Partition directories, Log Segments (<code>.log</code>), and Sparse Indexes (<code>.index</code> / <code>.timeindex</code>)</h3>
<p>A common beginner assumption is that one Kafka partition equals one giant file that grows forever. If Kafka did that, deleting expired records from seven days ago would require rewriting the entire multi-hundred-gigabyte file from the front — freezing the broker. Instead, think of an operations logbook kept at a lab desk for years: you never bind ten years of entries into one 100-kilogram book. You split it into fixed-size <strong>volumes (segments)</strong> labeled by their starting line number (volume <code>00000</code>, volume <code>00040</code>, volume <code>00080</code>). Clerks only write new lines into the <em>latest</em> volume; all earlier volumes are sealed read-only. Inside the front cover of each volume sits a compact <strong>sparse table of contents (sparse index)</strong> noting the page position every few pages so you can jump near any line number in seconds. When the oldest volume expires past retention, you throw the whole sealed volume away in one motion — an <strong>O(1) file unlink</strong>.</p>
<p>On a real Kafka broker, each partition is a directory named <code>&lt;topic&gt;-&lt;partition&gt;</code> (for example, <code>labflow.bookings-0/</code>). Inside that directory, Kafka splits the partition log into <strong>Log Segments</strong>:</p>
<ul>
  <li><strong>Base-offset file naming (20 zero-padded digits):</strong> Every segment is named after the first offset it holds — for example, <code>00000000000000000000.log</code>, <code>00000000000000000040.log</code>, <code>00000000000000000080.log</code>. Because filenames are zero-padded and monotonically increasing, sorting the directory automatically orders segments by offset.</li>
  <li><strong>Active Segment vs. Immutable Segments:</strong> Only the newest segment is the <strong>Active Segment</strong> accepting new appends. Once its size reaches <code>segment.bytes</code> (default in Kafka 4.x: <code>1073741824</code> bytes = <strong>1 GiB</strong>) — or its age reaches the configured segment roll time — Kafka closes it (making it <strong>immutable / read-only</strong>) and rolls a brand-new active segment whose filename equals the next offset.</li>
  <li><strong>O(1) Retention Deletion (<code>cleanup.policy=delete</code>):</strong> By default in Kafka 4.x, <code>log.retention.hours=168</code> (7 days; topic-level <code>retention.ms=604800000</code>) and <code>retention.bytes=-1</code> (no byte cap — crucially, <code>retention.bytes</code> is a limit <strong>per partition</strong>, not for the entire topic, so total cluster disk usage scales with partitions and replication factor as detailed in Sections 4 and 5). When every record inside a closed segment ages past retention, the broker deletes the entire segment's files with <code>unlink()</code> — never modifying bytes inside an existing file. If a topic goes completely idle past <code>retention.ms</code> so that even a non-empty Active Segment has expired, Kafka rolls a fresh empty Active Segment and deletes the expired one (only log compaction — <code>cleanup.policy=compact</code>, covered in <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a> — never touches the Active Segment). Note that deleting old segments advances <code>Log-Start-Offset</code> while existing offsets stay untouched (they never reset to 0).</li>
  <li><strong>On-disk unit is a Record Batch (not individual standalone frames):</strong> Real Kafka does <em>not</em> write each message as an isolated frame into <code>.log</code>. Instead, records are packed into a <strong>Record Batch</strong> (a batch header storing <code>baseOffset</code>, batch length, compression codec, timestamps, and CRC, followed by packed records with delta offsets). Compression (<code>lz4</code>, <code>zstd</code>, <code>snappy</code>, <code>gzip</code>) runs <strong>per batch</strong>, each sparse <code>.index</code> entry points to the starting byte of a <strong>Record Batch</strong> (not an individual record inside a batch), and scanning inside <code>.log</code> steps across batches (decompressing the matching batch) to locate a target offset.</li>
  <li><strong>Sparse Indexes (<code>.index</code> and <code>.timeindex</code>):</strong> Every <code>.log</code> segment is paired with two lightweight index files of the exact same base-offset name:
    <ul>
      <li><code>.index</code> (<strong>Offset Index</strong>): Maps a <em>relative offset</em> (<code>offset - baseOffset</code>, 4 bytes) to the physical byte position of a <strong>Record Batch</strong> inside <code>.log</code> (4 bytes). Storing relative offsets instead of 64-bit absolute offsets cuts entry size to just 8 bytes. Crucially, Kafka does <strong>not</strong> index every single record or batch — it only appends one index entry after a configured number of log bytes have been written (a <strong>sparse index</strong>). That keeps the populated index tiny enough to be memory-mapped (<code>mmap</code>) comfortably in RAM (we will also explain in Section 4 why an Active Segment's <code>.index</code> temporarily appears as <code>10M</code> in <code>ls -lh</code> due to pre-allocation).</li>
      <li><code>.timeindex</code> (<strong>Timestamp Index</strong>): Maps record timestamps (added in Kafka 0.10) to relative offsets so consumers or tools can seek by wall-clock time (e.g., "replay from 09:00 AM") before jumping into <code>.index</code> and <code>.log</code>.</li>
    </ul>
  </li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Active Segment (tail)</span><span class="lz-v"><code>00000000000000000080.log</code> + <code>.index</code> + <code>.timeindex</code> — the ONLY segment currently accepting appends. On a busy topic its newest record stays fresh so it isn't deleted; if the topic stays idle past <code>retention.ms</code> (<code>cleanup.policy=delete</code>), Kafka rolls a new active segment and deletes this expired one (only compaction leaves the active segment untouched).</span></div>
  <div class="lz-layer"><span class="lz-k">Immutable Segment #2</span><span class="lz-v"><code>00000000000000000040.log</code> + <code>.index</code> + <code>.timeindex</code> — closed when it hit <code>segment.bytes</code>. Read-only; safe for concurrent fetches and compaction.</span></div>
  <div class="lz-layer"><span class="lz-k">Immutable Segment #1</span><span class="lz-v"><code>00000000000000000000.log</code> + <code>.index</code> + <code>.timeindex</code> — oldest closed segment. First candidate for O(1) <code>unlink()</code> once expired past <code>retention.ms</code> / <code>retention.bytes</code>.</span></div>
</div>

<p>How does a broker locate an arbitrary offset — say <code>offset = 87</code> — without scanning gigabytes from offset 0? It uses a fast <strong>two-phase binary search</strong> followed by a tiny sequential scan:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1</span><span class="lz-t">Binary search segments</span><span class="lz-d">Find the segment with the largest <code>baseOffset &lt;= targetOffset</code>. For offset 87 among base offsets <code>[0, 40, 80]</code>, the broker picks <code>00000000000000000080.log</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2</span><span class="lz-t">Binary search sparse .index</span><span class="lz-d">Compute <code>relativeOffset = 87 - 80 = 7</code>. Binary search <code>.index</code> (already memory-mapped) for the largest entry <code>&lt;= 7</code>, yielding e.g. offset 86 at byte 600.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3</span><span class="lz-t">Seek &amp; short batch scan in .log</span><span class="lz-d">Jump straight to byte 600 in <code>.log</code> and scan sequentially across a few <strong>Record Batches</strong> (decompressing the matching batch — or a couple of standalone frames in our simplified demo) until reaching offset 87. No full-file scan needed.</span></div>
</div>

<p>Run Demo 1 (<code>chay/kafka-1-4-luu-tru/01-mo-phong-segment-va-index.mjs</code>). This pure Node.js <strong>simulation</strong> writes real <code>.log</code>, <code>.index</code>, and <code>.timeindex</code> files into <code>tmp/kafka-1-4-luu-tru/labflow.bookings-0/</code> (using a scaled-down <code>SEGMENT_BYTES=4096</code> so you immediately see segment rolling, instead of Kafka's 1 GiB default), runs the 2-phase binary lookup for <code>offset=87</code>, deletes expired segments via <code>fs.unlinkSync</code>, and cleans up automatically in <code>finally</code>. <em>(Intentional simplification: unlike real Kafka, which packs multiple messages into compressed Record Batches, this demo encodes each record as one standalone frame so you can follow the byte jumps cleanly.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-1-4-luu-tru/01-mo-phong-segment-va-index.mjs</span>
<span class="tok-comment">// Roll a new segment when active .log exceeds segmentBytes</span>
if (active.sizeBytes &gt; 0 &amp;&amp; active.sizeBytes + frame.length &gt; this.segmentBytes) {
  active = this.openNewSegment(this.nextOffset);
}
const pos = active.sizeBytes;
fs.appendFileSync(active.logPath, frame);

<span class="tok-comment">// Sparse index: only write an 8-byte (.index) and 12-byte (.timeindex) entry every indexIntervalBytes</span>
if (active.bytesSinceIndex &gt;= this.indexIntervalBytes) {
  const relOffset = this.nextOffset - active.baseOffset;
  const idxBuf = Buffer.allocUnsafe(8);
  idxBuf.writeUInt32BE(relOffset, 0);
  idxBuf.writeUInt32BE(pos, 4);
  fs.appendFileSync(active.indexPath, idxBuf);
  active.bytesSinceIndex = 0;
}</code></pre>
<pre><code class="language-bash">node chay/kafka-1-4-luu-tru/01-mo-phong-segment-va-index.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Segment (.log), Sparse Index (.index/.timeindex) &amp; Xoá Retention O(1) ===

1) Cấu hình mô phỏng: TOTAL_RECORDS=120 | segment.bytes=4096 B | index.interval=512 B
   Thư mục partition tạm: tmp/kafka-1-4-luu-tru/labflow.bookings-0/
   Số segment đã tạo    : 3 (9 tệp thật trên đĩa: .log + .index + .timeindex)
   - 00000000000000000000.log | 4000 B | 40 bản ghi | .index=56 B (7 mục) | .timeindex=84 B | IMMUTABLE (chỉ đọc)
   - 00000000000000000040.log | 4000 B | 40 bản ghi | .index=56 B (7 mục) | .timeindex=84 B | IMMUTABLE (chỉ đọc)
   - 00000000000000000080.log | 4000 B | 40 bản ghi | .index=56 B (7 mục) | .timeindex=84 B | ACTIVE (đang ghi)
   Tổng kích thước .log : 12000 B | Tổng .index: 168 B (21/120 bản ghi được đánh chỉ mục thưa)

2) Tra cứu offset=87 bằng tìm kiếm nhị phân 2 pha:
   - Pha 1 (chọn segment)       : 00000000000000000080.log sau 2 bước tìm nhị phân
   - Pha 2 (tra .index thưa)    : nhảy tới offset 86 (byte 600) sau 3 bước tìm nhị phân
   - Pha 3 (quét đoạn ngắn .log): đọc 2 bản ghi (thay vì quét 88 bản ghi từ offset 0)
   - Nội dung đọc được          : {"bookingId":"BK-1087","room":"LAB-4","student":"SE180087","status":"CONFIRMED"}

3) Xoá retention (cleanup.policy=delete, giữ 2 segment cuối):
   - Đã unlink (O(1))           : 1 segment cũ (3 tệp)
   - Log-Start-Offset mới       : 40 | Log-End-Offset: 120
   - Tệp còn lại trên đĩa       : 6 tệp (2 segment)
   - Đọc lại offset 0           : KHÔNG CÒN (offset &lt; Log-Start-Offset)
   - Đọc lại offset 87          : CÒN NGUYÊN (không reset về 0)</div>

<p>Read those real on-disk numbers carefully (measured on the authoring machine: macOS arm64, Node v26.8.1 — deterministic counts on every machine):</p>
<ul>
  <li>120 LabFlow booking events rolled cleanly into <strong>3 segments (9 real files)</strong>. Only <strong>21 out of 120 records</strong> were indexed, so the total <code>.index</code> footprint is just <strong>168 bytes</strong> compared to <strong>12,000 bytes</strong> of <code>.log</code> data (~1.4% overhead).</li>
  <li>Looking up <code>offset=87</code> took <strong>2 binary-search steps</strong> to pick <code>00000000000000000080.log</code>, <strong>3 binary-search steps</strong> in <code>.index</code> to land at offset 86 (byte 600), and scanned just <strong>2 records</strong> in <code>.log</code> instead of 88 from offset 0.</li>
  <li>Deleting the oldest segment unlinked 3 files in O(1), moved <code>Log-Start-Offset</code> from <code>0</code> to <code>40</code>, made offset 0 unavailable, and kept offset 87 intact with its original offset number.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — setting <code>segment.bytes</code> way too small (file descriptor &amp; <code>mmap</code> explosion).</strong> Each segment opens multiple files (<code>.log</code>, <code>.index</code>, <code>.timeindex</code>, plus optional snapshot files), and Kafka memory-maps the index files. If someone drops <code>segment.bytes</code> from the 1 GiB default down to a few megabytes on a broker holding thousands of partitions, the broker suddenly opens tens of thousands of segment files simultaneously — crashing into Linux's open-file limit (<code>Too many open files</code> / <code>EMFILE</code>) or <code>vm.max_map_count</code>, and slowing broker restarts because every segment must be scanned on startup. Keep <code>segment.bytes</code> near its 1 GiB default unless a low-volume compacted topic genuinely needs smaller segments to roll sooner.</p></div>

<h3>2. Why sequential I/O is fast — and why Kafka relies on ISR replication instead of per-record <code>fsync()</code></h3>
<p>Many developers assume "disk is always slow, RAM is always fast." That mental model is incomplete: what is painfully slow is <strong>random disk I/O</strong> and <strong>forced per-record disk flushes</strong>. Compare two clerks updating a warehouse inventory:</p>
<ul>
  <li><strong>Random I/O (like updating scattered B-Tree pages in a database):</strong> Every write jumps to a completely different shelf and page, modifies a few bytes in place, and jumps again. On spinning HDDs, moving the mechanical read/write head (seek + rotational latency) costs milliseconds per jump. Even on modern NVMe SSDs, tiny scattered writes trigger extra page lookups, more syscalls, and flash write amplification.</li>
  <li><strong>Sequential append-only I/O + batching (Kafka's design):</strong> Every write simply appends bytes straight to the tail of the Active Segment. Better yet, Kafka clients and brokers group many records into contiguous batches (producer default <code>batch.size=16384</code> bytes = 16 KiB, and <code>linger.ms=5</code> starting from Kafka 4.0 — covered in <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>). One <code>write()</code> syscall writes an entire contiguous block, and sequential reads let the OS kernel's <strong>read-ahead</strong> prefetcher stream upcoming blocks into RAM before the consumer even asks for them.</li>
</ul>
<p>Now comes the question that surprises almost every database engineer at first: <strong>if Kafka appends to the OS Page Cache without calling <code>fsync()</code> after every single record, what stops data from disappearing if a broker loses power?</strong></p>
<p>The answer connects directly back to <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>: <strong>Kafka deliberately trades per-record local <code>fsync()</code> for cross-machine replication (<code>replication.factor=3</code> + <code>min.insync.replicas=2</code> + <code>acks=all</code>).</strong> Calling <code>fsync()</code> after every single message forces the storage controller to drain its write cache to physical media on every single record — crushing throughput dramatically. Instead, Kafka lets the operating system flush dirty pages asynchronously in the background, while relying on replication so every ACKed record lives in the memory/page cache of <strong>at least two independent brokers</strong>. Importantly, spreading replicas across separate racks or availability zones only happens when you configure <code>broker.rack</code> on each broker (or assign replicas across failure domains manually) — <code>acks=all</code> and <code>min.insync.replicas</code> alone do not guarantee rack/AZ isolation. Understand the exact failure boundary too: un-fsynced data remains at risk throughout the entire OS writeback window (which can last several seconds), so if <em>every</em> replica holding a record loses power before flushing to disk, that record is still lost. Spreading replicas across independent power domains with <code>broker.rack</code> makes simultaneous power loss across all replicas far rarer than a single broker crash. (Kafka does expose explicit flush parameters at both levels — broker-level <code>log.flush.interval.messages</code> / <code>log.flush.interval.ms</code> and topic-level <code>flush.messages</code> / <code>flush.ms</code>; see the official configuration tables at <code>kafka.apache.org/documentation</code> — and the official documentation explicitly recommends leaving flushing to the OS and relying on replication rather than forcing per-message <code>fsync()</code>.)</p>

<p>Run Demo 2 (<code>chay/kafka-1-4-luu-tru/02-mo-phong-tuan-tu-va-fsync.mjs</code>) to observe two file-I/O effects in <code>tmp/kafka-1-4-luu-tru/io-bench/</code>: Part A compares 16 KiB batched sequential writes vs. single-record 1 KiB sequential writes vs. 1 KiB random writes on identical preallocated 16 MiB files — all with <code>0 fsync</code> (so writes go into the OS Page Cache rather than measuring physical disk head seek); Part B compares buffered Page Cache writes (<code>0 fsync</code>) vs. batched <code>fsync()</code> vs. per-record <code>fsync()</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-1-4-luu-tru/02-mo-phong-tuan-tu-va-fsync.mjs</span>
<span class="tok-comment">// Part A: 16 KiB batched sequential writes (500 syscalls) vs 1 KiB random writes (8000 syscalls), 0 fsync</span>
const rSeqBatch = measure(IO_RECORDS, () =&gt; {
  const fd = fs.openSync(pBatch, 'r+');
  for (let i = 0; i &lt; batchCount; i++) {
    fs.writeSync(fd, batch16k, 0, batch16k.length, i * batch16k.length);
  }
  fs.closeSync(fd);
});
<span class="tok-comment">// Part B: Forced fsync() after EVERY single record (models the log.flush.interval.messages=1 / flush.messages=1 trap)</span>
const rEach = measure(FSYNC_RECORDS, () =&gt; {
  const fd = fs.openSync(bEachPath, 'w');
  for (let i = 0; i &lt; FSYNC_RECORDS; i++) {
    fs.writeSync(fd, rec1k);
    fs.fsyncSync(fd);
  }
  fs.closeSync(fd);
});</code></pre>
<pre><code class="language-bash">node chay/kafka-1-4-luu-tru/02-mo-phong-tuan-tu-va-fsync.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Ghi tuần tự theo lô vs Ghi ngẫu nhiên &amp; Cái giá của ép fsync() từng bản ghi ===

1) Phần A — Ghi nối tuần tự theo lô (16 KiB) vs Ghi lẻ tuần tự vs Ghi ngẫu nhiên (8000 bản ghi × 1 KiB, tệp cấp phát sẵn, 0 fsync / vào Page Cache):
   - Ghi tuần tự theo lô 16 KiB ( 500 syscall) :    2.58 ms |  3103281 rec/s | 1.0x
   - Ghi tuần tự lẻ 1 KiB      (8000 syscall) :   26.23 ms |   305022 rec/s | chậm 10.2x so với lô
   - Ghi ngẫu nhiên 1 KiB      (8000 syscall) :   28.82 ms |   277569 rec/s | chậm 1.1x (cùng 8000 syscall) / 11.2x (so với lô+tuần tự)

2) Phần B — Ghi vào Page Cache (0 fsync) vs Ép fsync() (300 bản ghi × 1 KiB, lô 16):
   - Page Cache (0 fsync)                         :     1.71 ms |  175195 rec/s | fsync=  0 | 1.0x
   - Gom lô 16 bản ghi + fsync cuối lô            :   101.28 ms |    2962 rec/s | fsync= 19 | chậm 59.1x
   - Ép fsync() MỖI bản ghi (bẫy flush mỗi tin)   :  1385.92 ms |     216 rec/s | fsync=300 | chậm 809.4x

Tổng kết (đo thật một lần chạy — máy bạn sẽ khác tuỳ OS &amp; ổ đĩa; trên macOS fs.fsyncSync dùng F_FULLFSYNC chậm hơn fsync trên Linux):
- Phần A (0 fsync, vào Page Cache): cùng 8000 syscall, tuần tự lẻ nhanh hơn ngẫu nhiên 1.1x; gộp thêm gom lô 16 KiB (ít syscall 16x) nhanh hơn ngẫu nhiên 11.2x
- Phần B (mô phỏng I/O tệp, không phải broker Kafka): ép fsync() mỗi bản ghi chậm hơn Page Cache 809.4x và chậm hơn gom lô 13.7x</div>

<p>Read those numbers carefully and avoid two common measurement traps (measured in one run on the authoring machine: macOS arm64 NVMe SSD, Node v26.8.1):</p>
<ul>
  <li><strong>Part A separates sequential access from batching:</strong> Because Part A runs with <code>0 fsync</code>, all three modes write into the <strong>OS Page Cache in RAM</strong> rather than measuring physical disk head seek. Comparing the <strong>exact same 8,000 syscalls</strong>, 1 KiB sequential (<code>26.23 ms</code>) vs. 1 KiB random (<code>28.82 ms</code>) differs by only <strong>1.1x</strong>! The big speedup — <strong>11.2x faster</strong> for 16 KiB batched sequential (<code>2.58 ms</code>) over 1 KiB random (and <strong>10.2x</strong> over 1 KiB sequential) — comes from <strong>batching + sequential access together</strong> (cutting syscalls 16x from 8,000 down to 500). (On physical storage — especially spinning HDDs or uncached cold reads/flushes — sequential layout additionally avoids disk head seeks and enables kernel read-ahead.)</li>
  <li><strong>Part B illustrates the cost of per-record <code>fsync()</code> — with two important caveats:</strong> On this macOS run, per-record <code>fsync()</code> dropped from <strong>175,195 rec/s (1.71 ms)</strong> to <strong>216 rec/s (1,385.92 ms — 809.4x slower)</strong>. However, keep two facts in mind: (1) on macOS, Node.js (<code>libuv</code>) implements <code>fs.fsyncSync()</code> using <code>F_FULLFSYNC</code> (flushing the drive controller cache all the way to non-volatile media), which is <strong>much slower than standard <code>fsync()</code> on Linux</strong>; and (2) this script is a single-threaded Node.js file-I/O benchmark, <strong>not a real Kafka broker</strong> (real Kafka appends batched Record Batches). Treat Part B as an illustration of why forcing per-record disk flushes destroys throughput, not as an exact measurement of a Linux Kafka broker's slowdown factor.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — forcing <code>fsync()</code> per message on Kafka because of single-node database habits.</strong> Engineers coming from single-node PostgreSQL sometimes try to "make Kafka safer" by configuring per-message flushing at the broker level (<code>log.flush.interval.messages=1</code>) or topic level (<code>flush.messages=1</code>). As Demo 2 illustrates at the file-I/O level (noting that macOS <code>F_FULLFSYNC</code> amplifies the ratio compared to Linux <code>fsync()</code> and real Kafka writes in batches), forcing synchronous disk flushes on every message severely degrades broker write throughput, stalls follower fetches (triggering cascading ISR shrinks from Lesson 1.3), and causes producer timeouts past <code>delivery.timeout.ms</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Lesson 2.3</a>). Leave flushing to the OS kernel and enforce durability via <code>replication.factor=3</code> + <code>min.insync.replicas=2</code> + <code>acks=all</code> (plus <code>broker.rack</code> across racks/AZs).</p></div>

<h3>3. OS Page Cache, keeping JVM Heap small, and Zero-Copy (<code>sendfile</code> / <code>transferTo</code>)</h3>
<p>Kafka brokers run on the JVM (Java Virtual Machine). Most traditional JVM servers try to cache hot data inside the JVM Heap using giant Java maps. Kafka intentionally does the exact <strong>opposite</strong>: it keeps its own JVM Heap small and hands almost all remaining server RAM over to the operating system's <strong>Page Cache</strong> (read more on how Linux manages free RAM as Page Cache in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-1-page-cache">Operating Systems 8.1 — Page cache and why "free" memory is near zero</a>). Four huge benefits follow immediately:</p>
<ol>
  <li><strong>No double caching and no Java object overhead:</strong> Every byte written to a <code>.log</code> file already lands in OS Page Cache automatically. Storing a second copy inside JVM Heap wastes half your RAM and adds Java object-header bloat.</li>
  <li><strong>No stop-the-world GC storms:</strong> A 28 GB JVM Heap triggers long Garbage Collection pauses. In a Kafka cluster, a multi-second GC freeze makes a broker miss heartbeats and fetch deadlines — ejecting it from ISR (Lesson 1.3) or dropping controller leadership!</li>
  <li><strong>Warm cache survives broker restarts:</strong> When you perform a rolling restart of a Kafka broker (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a>), the JVM process exits and starts fresh — <em>but the OS Page Cache stays hot in kernel RAM</em>. Consumers resume reading at memory speed immediately instead of hammering the disk.</li>
  <li><strong>Tailing consumers read straight from RAM:</strong> Because producers just wrote recent events into Page Cache, any real-time consumer group that keeps low lag reads those exact bytes straight from RAM — <strong>zero physical disk reads</strong>!</li>
</ol>

<p>Now combine OS Page Cache with <strong>Zero-Copy</strong>. Normally, when a server reads a file and sends it over a TCP socket using traditional <code>read()</code> + <code>write()</code> (reviewed at the syscall level in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-11-5-chi-phi">Operating Systems 11.4 — Syscall cost, sendfile, and copy_file_range</a>), every chunk crosses four copies and four kernel/user context switches. Because Kafka stores records in the exact binary format sent on the wire and does not mutate bytes on read, the broker calls Java's <code>FileChannel.transferTo()</code>, which invokes the Linux <strong><code>sendfile()</code></strong> syscall. With Scatter-Gather DMA supported by modern network cards (NICs), bytes travel <strong>straight from OS Page Cache to the NIC without ever entering JVM User Space!</strong></p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Traditional path: read() + write() — 4 copies, 4 context switches</div><div class="lz-nsub">Disk → Kernel Page Cache (DMA) → <strong>JVM User Buffer (CPU copy)</strong> → <strong>Kernel Socket Buffer (CPU copy)</strong> → Network Card NIC (DMA). Wastes CPU cycles and pollutes CPU caches &amp; JVM buffers.</div></div></div>
  <div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Kafka Zero-Copy path: FileChannel.transferTo() / sendfile() — 2 DMA copies, 2 context switches</div><div class="lz-nsub">Disk → Kernel Page Cache (DMA) → <strong>straight to Network Card NIC (SG-DMA descriptor)</strong>. Zero CPU copies, zero bytes entering JVM Heap — and if the data is already hot in Page Cache, not even a disk read occurs!</div></div></div>
  <div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Important production caveat: TLS/SSL encryption in Apache Kafka</div><div class="lz-nsub">When TLS encryption is enabled between brokers and clients (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), Java's user-space TLS layer in Apache Kafka must read bytes into user space to encrypt them before writing to the socket — so <strong>enabling TLS forfeits <code>sendfile</code> zero-copy</strong>. Always budget extra broker CPU when turning on TLS.</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Read path</th>
      <th>Data copies per chunk</th>
      <th>CPU copies</th>
      <th>Context switches</th>
      <th>Touches JVM Heap?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Traditional <code>read()</code> + <code>write()</code></td>
      <td>4 (2 DMA + 2 CPU)</td>
      <td>2</td>
      <td>4</td>
      <td>Yes</td>
    </tr>
    <tr>
      <td>Zero-Copy (<code>sendfile</code> / <code>transferTo</code>)</td>
      <td>2 (2 DMA)</td>
      <td><strong>0</strong></td>
      <td>2</td>
      <td><strong>No</strong></td>
    </tr>
    <tr>
      <td>With user-space TLS enabled</td>
      <td>4 (must encrypt in user space)</td>
      <td>2</td>
      <td>4</td>
      <td>Yes (extra CPU cost)</td>
    </tr>
  </tbody>
</table>

<p>Run Demo 3 (<code>chay/kafka-1-4-luu-tru/03-mo-phong-page-cache-va-zero-copy.mjs</code>) to explore three parts side by side: (A) how misconfiguring <code>-Xmx28g</code> vs. <code>-Xmx6g</code> on a 32 GB Kafka broker flips <strong>simulated consumer groups</strong> from Page Cache HIT to Disk MISS, (B) a theoretical accounting table of copy and context-switch counts across 100 fetches (model constants hardcoded from the OS I/O paths, not live syscall measurements), and (C) a memory-copy illustration: reading a freshly written 16 MiB file via <code>fs.readFileSync()</code> (which itself already copies kernel → user space from Page Cache) and then allocating + copying that <code>Buffer</code> twice in user space:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-1-4-luu-tru/03-mo-phong-page-cache-va-zero-copy.mjs</span>
function simulatePageCache(heapGb) {
  const osReservedGb = 2;
  const pageCacheGb = Math.max(0, SERVER_RAM_GB - heapGb - osReservedGb);
  return CONSUMER_GROUPS.map((g) =&gt; {
    const hit = g.lagGb &lt;= pageCacheGb;
    return { name: g.name, hits: hit ? g.requests : 0, misses: hit ? 0 : g.requests };
  });
}</code></pre>
<pre><code class="language-bash">node chay/kafka-1-4-luu-tru/03-mo-phong-page-cache-va-zero-copy.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: OS Page Cache (JVM Heap nhỏ) &amp; Zero-Copy (sendfile / transferTo) ===

1) Phần A — Phân bổ RAM máy chủ 32 GB (2 GB cho nhân OS):

   [Cấu hình SAI (-Xmx quá lớn) ] JVM Heap=28 GB | OS Page Cache=2 GB
   - realtime-notify (lag  2 GB) -&gt; HIT=100 | MISS=  0 | nguồn: OS Page Cache (RAM)
   - analytics-15m   (lag 12 GB) -&gt; HIT=  0 | MISS=100 | nguồn: Đĩa vật lý (Disk Read)
   - backfill-3d     (lag 80 GB) -&gt; HIT=  0 | MISS=100 | nguồn: Đĩa vật lý (Disk Read)
   -&gt; Tổng: HIT=100/300 (33.3%), Disk MISS=200

   [Cấu hình ĐÚNG (JVM Heap nhỏ)] JVM Heap=6 GB | OS Page Cache=24 GB
   - realtime-notify (lag  2 GB) -&gt; HIT=100 | MISS=  0 | nguồn: OS Page Cache (RAM)
   - analytics-15m   (lag 12 GB) -&gt; HIT=100 | MISS=  0 | nguồn: OS Page Cache (RAM)
   - backfill-3d     (lag 80 GB) -&gt; HIT=  0 | MISS=100 | nguồn: Đĩa vật lý (Disk Read)
   -&gt; Tổng: HIT=200/300 (66.7%), Disk MISS=100

2) Phần B — Hạch toán lý thuyết (số gán sẵn theo mô hình, không phải đo syscall) cho 100 lượt Fetch:
   - Đọc truyền thống (read + write)        | Tổng copy=400 | CPU copy=200 | Context switch=400 | Chạm Heap: CÓ (User Space / JVM)
   - Zero-Copy (sendfile / transferTo)      | Tổng copy=200 | CPU copy=  0 | Context switch=200 | Chạm Heap: KHÔNG
   - Bật TLS ở User Space (mất zero-copy)   | Tổng copy=400 | CPU copy=200 | Context switch=400 | Chạm Heap: CÓ (User Space / JVM)

3) Phần C — Minh hoạ chi phí đọc nóng &amp; chép bộ nhớ Buffer 16 MiB trong User Space (KHÔNG đo trực tiếp sendfile):
   - Đọc 16 MiB qua readFileSync (kernel-&gt;user từ Page Cache): 2.50 ms (6412 MiB/s)
   - Cấp phát + chép thêm 2 bản Buffer trong User Space         : +4.52 ms (minh hoạ chi phí chép bộ nhớ, không phải số ms sendfile tiết kiệm)</div>

<p>Look at what each part shows (Part C measured in one run on macOS arm64, Node v26.8.1 — your machine will vary): in Part A, shrinking JVM Heap from <code>28 GB</code> down to <code>6 GB</code> expands OS Page Cache from <code>2 GB</code> to <code>24 GB</code>, doubling simulated cache hits from <strong>100/300 (33.3%) to 200/300 (66.7%)</strong> so the 15-minute analytics consumer reads from RAM instead of disk. Part B is a hardcoded theoretical accounting table showing why Zero-Copy cuts total copies and context switches in half. Finally, Part C is a pure memory-copy illustration — <em>not</em> a direct <code>sendfile()</code> benchmark: <code>fs.readFileSync()</code> already copies 16 MiB from kernel Page Cache into user space (<strong>2.50 ms</strong>, 6,412 MiB/s), and allocating + copying that <code>Buffer</code> twice more in user space adds <strong>+4.52 ms</strong>, showing visually that extra user-space buffer allocation and copying are far from free.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — giving a Kafka broker <code>-Xmx24g</code> on a 32 GB server because "more JVM Heap means faster Java."</strong> For most Java web apps that might help; for a Kafka broker it causes a double disaster: you starve the OS Page Cache (forcing slightly lagging consumers onto physical disk I/O) <em>and</em> create massive GC pause times that can knock the broker out of ISR. The standard production rule for Apache Kafka brokers is to keep <strong>JVM Heap modest (typically 4–6 GB)</strong> and leave the rest of machine RAM free for OS Page Cache.</p></div>

<h3>4. Inspecting real Kafka 4.4.0 storage and tuning broker/topic configs</h3>
<p><em>(The commands and snippets below are not executed inside this lesson — they require a local Apache Kafka 4.4.0 broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>; the exact on-disk segment, index, fsync, and page cache behaviors ran in Demos 1–3 above.)</em></p>
<p>On your running single-node KRaft Kafka 4.4.0 Docker Compose container from Lesson 0.2 (<code>apache/kafka:4.4.0</code>), create a dedicated new topic first — we use <code>labflow.storage-lab</code> here rather than <code>labflow.bookings</code> because Lesson 0.2 already created <code>labflow.bookings</code> (re-running <code>--create --topic labflow.bookings</code> would fail with <code>TopicExistsException</code> and none of your <code>--config</code> overrides would be applied). Use <code>--replication-factor 1</code> because Lesson 0.2 runs a single-node lab (passing <code>--replication-factor 3</code> on 1 broker fails with <code>InvalidReplicationFactorException</code>; in multi-broker production clusters, use <code>--replication-factor 3</code> + <code>min.insync.replicas=2</code>), then inspect its partition directory with <code>ls -lh</code> and practice adjusting retention dynamically via <code>kafka-configs.sh</code>. <strong>Check your own Compose file first:</strong> verify both your container name (<code>docker ps</code> — Lesson 0.2 names it <code>kafka</code>) and your <code>KAFKA_LOG_DIRS</code> / <code>log.dirs</code> path (Lesson 0.2 uses <code>/var/lib/kafka/data</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Create a NEW topic FIRST (use labflow.storage-lab so it does not collide with labflow.bookings from Lesson 0.2;</span>
<span class="tok-comment">#    single-node lab uses --replication-factor 1; production uses --replication-factor 3 + min.insync.replicas=2)</span>
<span class="tok-comment">#    Note: retention.bytes=10737418240 is 10 GiB PER PARTITION (not for the whole topic!)</span>
<span class="tok-comment">#    Verify container name ("kafka" in Lesson 0.2) and KAFKA_LOG_DIRS in your docker-compose.yml!</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server localhost:9092 &#92;
  --create --topic labflow.storage-lab &#92;
  --partitions 3 --replication-factor 1 &#92;
  --config segment.bytes=1073741824 &#92;
  --config retention.ms=604800000 &#92;
  --config retention.bytes=10737418240 &#92;
  --config cleanup.policy=delete

<span class="tok-comment"># 2) NOW inspect real segment files inside the partition directory (run on your machine)</span>
docker exec -it kafka ls -lh /var/lib/kafka/data/labflow.storage-lab-0/

<span class="tok-comment"># 3) Dynamically tighten retention.ms or retention.bytes (per partition) during a disk alert (never rm .log manually!)</span>
docker exec -it kafka /opt/kafka/bin/kafka-configs.sh &#92;
  --bootstrap-server localhost:9092 &#92;
  --entity-type topics --entity-name labflow.storage-lab &#92;
  --alter --add-config retention.ms=86400000,retention.bytes=5368709120</code></pre>

<div class="callout warn"><p><strong>Capacity rule — <code>retention.bytes</code> is a limit PER PARTITION, not for the whole topic:</strong> Setting <code>retention.bytes=10737418240</code> (10 GiB) does <em>not</em> cap the entire topic at 10 GiB! Kafka enforces size retention independently on each partition replica, so a topic's total cluster disk footprint is approximately <strong><code>retention.bytes × number of partitions × replication.factor</code></strong>, <strong>plus headroom</strong> because Kafka only deletes <em>whole</em> segments (so each partition can temporarily exceed <code>retention.bytes</code> by up to roughly one segment before the oldest closed segment is unlinked). For example, on a production cluster with <code>retention.bytes=10 GiB</code>, <code>3 partitions</code>, and <code>replication.factor=3</code>, total disk usage for that one topic reaches <strong><code>10 GiB × 3 × 3 ≈ 90 GiB</code></strong> (not counting whole-segment headroom; even on our single-node <code>RF=1</code> lab above, 3 partitions still allow ~30 GiB plus headroom). The exact same per-partition rule applies to broker-level <code>KAFKA_LOG_RETENTION_BYTES</code> (<code>log.retention.bytes</code>) in Docker Compose below.</p></div>

<div class="callout ok"><p><strong>Why does <code>ls -lh</code> show <code>10M</code> for <code>.index</code> and <code>.timeindex</code> on a brand-new topic?</strong> Beginners often run step 2 above, see <code>00000000000000000000.log</code> at <code>0</code> bytes while <code>.index</code> and <code>.timeindex</code> both show <code>10M</code>, and think that contradicts "tiny sparse indexes"! Here is why: because Kafka memory-maps (<code>mmap</code>) the Active Segment's index files, growing them repeatedly on every new entry would be costly. Instead, when opening a new Active Segment, Kafka <strong>pre-allocates</strong> both <code>.index</code> and <code>.timeindex</code> to <code>segment.index.bytes</code> (default <strong>10 MiB</strong> = <code>10485760</code> bytes) — <code>ls -lh</code> reports that pre-allocated logical size even though almost all of it is unused sparse space (<code>du -h</code> shows the real disk blocks used). The moment the Active Segment rolls and becomes immutable, Kafka <strong>truncates</strong> <code>.index</code> and <code>.timeindex</code> down to the exact portion written — much smaller than <code>.log</code>, depending on batch size and <code>index.interval.bytes</code>.</p></div>

<p>In Docker Compose (or broker <code>server.properties</code>), you pin a small JVM Heap via <code>KAFKA_HEAP_OPTS</code> so the host OS keeps the remaining RAM for Page Cache, and mount a dedicated volume for Kafka log data (check that your service/container name and <code>KAFKA_LOG_DIRS</code> match your own <code>docker-compose.yml</code>):</p>

<pre><code class="language-yaml"><span class="tok-comment"># Excerpt for Apache Kafka 4.4.0 broker storage &amp; heap tuning (not executed here)</span>
services:
  kafka:
    image: apache/kafka:4.4.0
    environment:
      <span class="tok-comment"># Production 32-64 GB host: keep JVM Heap small (e.g. -Xms6g -Xmx6g); laptop lab: -Xms512m -Xmx512m</span>
      KAFKA_HEAP_OPTS: "-Xms512m -Xmx512m"
      KAFKA_LOG_DIRS: "/var/lib/kafka/data"
      KAFKA_LOG_SEGMENT_BYTES: "1073741824"
      KAFKA_LOG_RETENTION_HOURS: "168"
      <span class="tok-comment"># Per-partition byte limit (10 GiB per partition; cluster total ≈ retention.bytes × partitions × RF + segment headroom)</span>
      KAFKA_LOG_RETENTION_BYTES: "10737418240"
    volumes:
      - kafka_data:/var/lib/kafka/data</code></pre>

<p>What about application clients in Node.js (KafkaJS / <code>@confluentinc/kafka-javascript</code>) and Java / Spring Boot? Clients do <em>not</em> call <code>sendfile</code> themselves — Zero-Copy and OS Page Cache happen automatically inside the broker. On the JVM side, Kafka's broker network layer uses standard Java NIO's <code>FileChannel.transferTo()</code> to push segment bytes straight from Page Cache to the client's <code>SocketChannel</code>:</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Java NIO Zero-Copy call used conceptually inside Kafka brokers (not executed here)</span>
try (FileChannel segmentChannel = FileChannel.open(segmentPath, StandardOpenOption.READ)) {
    long position = startBytePosition; <span class="tok-comment">// located via 2-phase binary search in .index</span>
    long remaining = maxBytesToSend;
    while (remaining &gt; 0) {
        long transferred = segmentChannel.transferTo(position, remaining, clientSocketChannel);
        if (transferred &lt;= 0) break;
        position += transferred;
        remaining -= transferred;
    }
}</code></pre>

<h3>5. Real-world context, hypothetical failure scenarios, and the attacker's angle</h3>
<p><strong>Real-world production scale (official engineering source):</strong></p>
<ul>
  <li><strong>Cloudflare (July 19, 2022 — official blog <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>):</strong> Cloudflare has operated Apache Kafka in production since 2014 across <strong>14 separate Kafka clusters (~330 nodes across multiple data centers)</strong>, transferring over one trillion inter-service messages in eight years. <em>(Lesson inference — not a direct quote from Cloudflare: sustaining that volume on commodity servers is only practical because Kafka streams append-only segments through OS Page Cache and zero-copy while isolating retention budgets per cluster and topic.)</em></li>
</ul>

<div class="callout warn"><p><strong>Two classic storage incidents in production (hypothetical illustrative scenarios — not attributed to any named company):</strong></p>
<ul>
  <li><strong>Scenario A — Broker disk hits 100% before 7 days because <code>retention.bytes=-1</code>:</strong> A topic uses Kafka 4.x's defaults: <code>retention.ms=604800000</code> (7 days) and <code>retention.bytes=-1</code> (unlimited bytes). One afternoon, a buggy retry loop in a producer service bursts traffic 10x above normal. Because none of the new segments are 7 days old yet, Kafka keeps appending until the data volume fills to 100% and brokers crash with <code>No space left on device</code>. <em>Prevention:</em> Always set a hard <code>retention.bytes</code> ceiling sized to your disk budget — remembering that <strong><code>retention.bytes</code> applies PER PARTITION (not to the whole topic)</strong>, so total cluster disk usage for a topic is roughly <code>retention.bytes × number of partitions × replication.factor</code> plus headroom because Kafka only deletes whole segments (for example, <code>10 GiB × 3 partitions × RF 3 ≈ 90 GiB</code> across the cluster, not counting whole-segment headroom; treating <code>retention.bytes</code> as a topic-wide cap easily under-provisions disk many times over). Pair that cap with 70%–80% disk alerts and isolate <code>log.dirs</code> onto a dedicated disk away from the OS root partition.</li>
  <li><strong>Scenario B — Historical backfill evicts hot real-time consumers from OS Page Cache:</strong> An ad-hoc analytics job starts replaying 5 days of cold historical segments at full line rate. Those cold disk reads flood the OS Page Cache and evict the recent hot segments that real-time notification consumers were reading from RAM. Suddenly, live consumer lag spikes and disk I/O saturates across the broker. <em>Prevention:</em> Enforce client fetch byte-rate quotas, schedule heavy backfills off-peak, or isolate backfill workloads on dedicated clusters/tiered storage.</li>
</ul></div>

<div class="note-ct"><p><strong>Real-world link from cuongthai.com:</strong> Disk exhaustion is not a theoretical Kafka-only problem — on <strong>August 18, 2026</strong>, a deployment of cuongthai.com failed mid-way with <code>no space left on device</code> when the VPS disk dropped to <strong>1.8 GB</strong> during a Next.js build. In the same project, Docker builds were moved to a separate machine because building directly on the VPS had been killed by the OS for running out of RAM (<code>exit 137</code>) during parallel builds and the build cache had ballooned to <strong>7.6 GB on the very same disk holding PostgreSQL</strong>; the system also runs a weekly VPS disk-cleanup job (GitHub Actions cron) as a safeguard after the disk-full incident. On a Kafka broker, leaving <code>retention.bytes=-1</code> or sharing one disk between OS logs and Kafka <code>log.dirs</code> invites the exact same disk-full failure — only faster.</p></div>

<p><strong>What if…?</strong></p>
<ul>
  <li><strong>What if a <code>.index</code> or <code>.timeindex</code> file gets corrupted or deleted after an abrupt crash?</strong> The actual events live inside <code>.log</code>. On startup, the Kafka broker detects missing or corrupt index files and rebuilds them by scanning <code>.log</code> — no committed data is lost, though broker startup takes noticeably longer while rebuilding.</li>
  <li><strong>What if you lower <code>retention.ms</code> to 1 hour — does Kafka delete the Active Segment?</strong> On a topic receiving steady writes, the Active Segment is not deleted right away because its newest record is still fresh (younger than 1 hour), so only older closed segments are unlinked. However, if a topic sits idle past <code>retention.ms</code> under <code>cleanup.policy=delete</code>, Kafka still removes that expired data: the broker automatically rolls a new empty Active Segment and deletes the expired one. (It is log compaction — <code>cleanup.policy=compact</code> — that never touches the Active Segment; see <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>.)</li>
  <li><strong>What if a company runs Kafka on cheaper spinning HDDs instead of NVMe SSDs?</strong> Because Kafka writes and reads largely sequentially and serves real-time tailing consumers from OS Page Cache, well-provisioned HDD arrays can deliver strong sequential throughput when RAM is generous. However, as soon as many partitions write concurrently or lagging consumers trigger mixed historical disk reads, SSD/NVMe drastically reduces tail latency.</li>
</ul>

<p><strong>The attacker's angle — Disk Exhaustion DoS and File-Descriptor Exhaustion:</strong></p>
<ul>
  <li><strong>Disk-fill denial of service:</strong> If a compromised service account has unrestricted write access to a topic configured with <code>retention.bytes=-1</code>, an attacker can flood oversized payloads until broker disks reach 100%, taking down every unrelated service sharing those brokers.</li>
  <li><strong>Segment / file-descriptor storm:</strong> If <code>auto.create.topics.enable=true</code> is left enabled or an attacker abuses overly broad <code>AlterConfigs</code> / <code>Create</code> permissions to spawn thousands of tiny topics or set tiny <code>segment.bytes</code>, the broker quickly exhausts OS open-file limits (<code>EMFILE</code>) and <code>vm.max_map_count</code>.</li>
  <li><strong>How to defend:</strong> Disable <code>auto.create.topics.enable=false</code> in production, enforce <code>retention.bytes</code> + per-topic max message size limits, apply client byte-rate quotas per principal, restrict topic creation and config changes to audited GitOps pipelines via ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), and alert on broker disk usage and per-topic <code>LogSize</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
</ul>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Right-size JVM Heap vs. OS Page Cache:</strong> Platform teams lock broker JVM Heap to a modest fixed size (typically 4–6 GB even on 32–64 GB RAM nodes) and leave the bulk of RAM for OS Page Cache, tracking page cache hit rates and physical disk read bytes in Grafana (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
  <li><strong>Enforce dual retention limits (<code>retention.ms</code> AND <code>retention.bytes</code>) via GitOps/Terraform:</strong> Every topic PR declares an owner and a topic-wide capacity estimate (<code>topic throughput MB/s × retention window × replication.factor</code> with headroom), and translates that budget into a <strong>per-partition</strong> <code>retention.bytes</code> cap (remembering cluster disk ≈ <code>retention.bytes × partitions × replication.factor</code> plus whole-segment deletion headroom — e.g., <code>10 GiB × 3 partitions × RF 3 ≈ 90 GiB</code> before headroom), blocking <code>retention.bytes=-1</code> on unpredictable high-volume topics.</li>
  <li><strong>Dedicate storage volumes and tune OS kernel limits:</strong> Brokers mount dedicated disks/volumes for <code>log.dirs</code> (separate from the OS root disk and JVM application logs) and raise Linux open-file descriptors (<code>LimitNOFILE</code> / <code>ulimit -n</code>) and <code>vm.max_map_count</code> before launch (see disk &amp; file-descriptor diagnostics in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-4-dia-io">Operating Systems 2.4</a>).</li>
  <li><strong>Safe disk-full runbook — NEVER run <code>rm -rf</code> on <code>.log</code> files by hand:</strong> Deleting segment files directly from the filesystem while a broker is running corrupts broker metadata and triggers crashes. The official runbook temporarily lowers <code>retention.ms</code> or <code>retention.bytes</code> via <code>kafka-configs.sh</code> so Kafka cleanly unlinks old segments itself, or expands the volume and reassigns partitions (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a>).</li>
  <li><strong>Pair batch compression with TLS CPU planning:</strong> Teams enable producer batch compression (<code>lz4</code> or <code>zstd</code>, <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>) to shrink on-disk segments and Page Cache footprint, while provisioning extra broker CPU for TLS encryption since user-space TLS forfeits classic <code>sendfile</code> zero-copy.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "Does Kafka store messages in RAM or on disk? What does a partition actually look like on disk?"</strong><br>
  <em>Model answer:</em> Kafka persists every message to disk inside a directory named <code>&lt;topic&gt;-&lt;partition&gt;</code>, split into fixed-size <strong>log segments</strong> (<code>.log</code>) named by their 20-digit base offset, each paired with sparse <code>.index</code> and <code>.timeindex</code> files. However, recent writes stay hot in the <strong>OS Page Cache</strong> in RAM, so real-time consumers usually read straight from memory without hitting the physical disk.<br>
  <em>Follow-up "why":</em> "Why not store everything purely in JVM memory like an in-memory queue?" — Disk is far cheaper for holding days of replayable history, and relying on OS Page Cache avoids massive JVM GC pauses while surviving broker restarts.<br>
  <em>Common mistake:</em> Saying Kafka is "an in-memory broker" or thinking a partition is a single giant file that gets edited from the front.</li>

  <li><strong>Fresher / 1 year — "Why does Kafka split a partition into segments instead of one file, and how does it find an offset fast without scanning from offset 0?"</strong><br>
  <em>Model answer:</em> Splitting into segments (default <code>segment.bytes=1073741824</code> = 1 GiB) makes retention cleanup an <strong>O(1) file unlink</strong> of whole expired segments rather than rewriting gigabytes of data. To find an arbitrary offset, Kafka runs a two-phase binary search: first picking the segment with the largest <code>baseOffset &lt;= targetOffset</code>, then binary-searching that segment's memory-mapped sparse <code>.index</code> file to jump to the nearest <strong>Record Batch</strong> byte position in <code>.log</code>, and finally scanning just a few batches sequentially.<br>
  <em>Follow-up "why":</em> "Why is <code>.index</code> sparse instead of indexing every single message?" — Indexing every record would bloat index files and waste RAM; a sparse index pointing to Record Batches stays tiny once closed (after truncating from its 10 MiB pre-allocated active size) while keeping the final scan short.<br>
  <em>Common mistake:</em> Claiming Kafka builds a B-Tree over every message offset or forgetting that <code>.index</code> maps <em>relative</em> offsets to batch byte positions.</li>

  <li><strong>1–2 years — "Why is Kafka so fast even though it persists to disk? Name at least three mechanisms."</strong><br>
  <em>Model answer:</em> (1) <strong>Sequential append-only I/O combined with batching</strong> avoids random seeks and collapses syscalls; (2) <strong>OS Page Cache</strong> caches hot reads/writes in kernel memory without JVM Heap overhead or GC stalls; (3) <strong>Zero-Copy (<code>sendfile</code> / <code>FileChannel.transferTo()</code>)</strong> streams bytes straight from Page Cache to the network card with zero CPU copies into JVM Heap; and (4) <strong>Relying on cross-broker ISR replication instead of per-record <code>fsync()</code></strong> avoids flushing hardware disk caches on every single message.<br>
  <em>Follow-up "why":</em> "Wait — isn't skipping per-record <code>fsync()</code> unsafe?" — On a single broker (<code>RF=1</code>), yes; even on a cluster, un-fsynced records remain vulnerable if every replica holding them loses power before OS writeback completes. Configuring <code>RF=3, min.insync.replicas=2, acks=all</code> together with <code>broker.rack</code> across separate racks/AZs spreads replicas across independent power domains to make simultaneous loss extremely rare.<br>
  <em>Common mistake:</em> Mentioning only "sequential writes" and forgetting OS Page Cache, Zero-Copy, and the replication-over-<code>fsync</code> trade-off.</li>

  <li><strong>3+ years / Senior — "You are provisioning a Kafka broker on a 64 GB RAM machine. How much RAM do you give JVM Heap (<code>-Xmx</code>)? And does Zero-Copy still work once you turn on TLS?"</strong><br>
  <em>Model answer:</em> Keep JVM Heap small and fixed — typically around <strong>4–6 GB</strong> — and leave the vast majority (~55+ GB) for the <strong>OS Page Cache</strong> so hot consumers read from RAM and the broker avoids long GC pauses that trigger ISR shrinks. Regarding TLS: Apache Kafka encrypts TLS in Java user space, so bytes must be copied into user space before sending over the socket — meaning <strong>turning on TLS forfeits <code>sendfile</code> zero-copy</strong>, and you must budget noticeably higher broker CPU utilization.<br>
  <em>Follow-up "why":</em> "If disk hits 95% on that broker during a traffic spike, what is your safe first action?" — Never <code>rm</code> segment files directly; dynamically tighten <code>retention.ms</code> / <code>retention.bytes</code> via <code>kafka-configs.sh</code> so Kafka safely unlinks expired segments while preserving metadata integrity.<br>
  <em>Common mistake:</em> Giving <code>-Xmx48g</code> "to give Kafka plenty of memory" or claiming Zero-Copy still works identically once TLS is enabled.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/kafka-1-4-luu-tru/01-mo-phong-segment-va-index.mjs</code> to observe 3 segments (9 files) and the 2-phase lookup for <code>offset=87</code>. Next, reproduce the tiny-segment trap: <code>SEGMENT_BYTES=512 node chay/kafka-1-4-luu-tru/01-mo-phong-segment-va-index.mjs</code>. Watch the file count explode from <code>9</code> files to <code>72</code> files (24 segments), and observe how keeping only the last 2 segments moves <code>Log-Start-Offset</code> to <code>110</code> so <code>offset=87</code> is now gone.</li>
    <li>Run <code>node chay/kafka-1-4-luu-tru/02-mo-phong-tuan-tu-va-fsync.mjs</code> on your own machine's disk. Record your own ratios between 16 KiB batched sequential writes, 1 KiB random writes, Page Cache (0 <code>fsync</code>), and per-record <code>fsync()</code>.</li>
    <li>Run <code>node chay/kafka-1-4-luu-tru/03-mo-phong-page-cache-va-zero-copy.mjs</code>, then test a second RAM split and fetch volume: <code>FETCH_REQUESTS=250 BAD_HEAP_GB=24 GOOD_HEAP_GB=6 node chay/kafka-1-4-luu-tru/03-mo-phong-page-cache-va-zero-copy.mjs</code>. Compare total Page Cache HITs vs. Disk MISSes and the exact copy counts across 250 fetches.</li>
    <li><em>Optional (if your local single-node Kafka 4.4.0 Docker Compose container from Lesson 0.2 is running):</em> check your container name (<code>kafka</code> in Lesson 0.2) and <code>log.dirs</code> (<code>/var/lib/kafka/data</code>), create a new test topic first (e.g., <code>labflow.storage-lab</code>, not <code>labflow.bookings</code> which already exists from Lesson 0.2) with <code>--replication-factor 1 --config retention.bytes=10485760</code> (10 MiB per partition), and then run <code>docker exec -it kafka ls -lh /var/lib/kafka/data/labflow.storage-lab-0/</code>. Observe the 20-digit <code>.log</code>, <code>.index</code>, and <code>.timeindex</code> files — and notice that the active segment's <code>.index</code> and <code>.timeindex</code> show <code>10M</code> because Kafka pre-allocates them to <code>segment.index.bytes</code> (default 10 MiB) until the segment rolls and truncates them.</li>
  </ol>
  <p><strong>Done when:</strong> In Demo 1 with <code>SEGMENT_BYTES=512</code> you see <code>24</code> segments (<code>72</code> real files) and <code>Log-Start-Offset mới : 110</code> (with <code>offset 87</code> reported as <code>KHÔNG CÒN</code>); in Demo 2 you confirm per-record <code>fsync()</code> is noticeably slower than buffered Page Cache writes on your machine (and batched 16 KiB sequential writes outperform 1 KiB random writes); and in Demo 3 with <code>FETCH_REQUESTS=250 BAD_HEAP_GB=24 GOOD_HEAP_GB=6</code> you see HITs jump from <code>250/750 (33.3%)</code> to <code>500/750 (66.7%)</code> while the theoretical Zero-Copy table cuts total copies from <code>1000</code> to <code>500</code> and CPU copies from <code>500</code> to <code>0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Log Segment (<code>.log</code>)</span><span class="v">A fixed-size chunk file of a partition log storing packed <strong>Record Batches</strong> (default <code>segment.bytes=1073741824</code> = 1 GiB), named by its 20-digit base offset so old data can be unlinked in O(1).</span></div>
  <div class="kv"><span class="k">Active Segment</span><span class="v">The latest segment of a partition — the only one accepting appends. On a busy topic it stays alive because its newest record is fresh; if idle past <code>retention.ms</code> under <code>cleanup.policy=delete</code>, Kafka rolls a new active segment and deletes it (only compaction skips the active segment).</span></div>
  <div class="kv"><span class="k">Sparse Index (<code>.index</code> / <code>.timeindex</code>)</span><span class="v">A memory-mapped index mapping relative offsets (or timestamps) to <strong>Record Batch</strong> positions every byte interval; pre-allocated to <code>segment.index.bytes</code> (10 MiB) while active and truncated to exact size when rolled.</span></div>
  <div class="kv"><span class="k">Sequential I/O</span><span class="v">Appending and reading contiguous bytes at the tail of a file — friendly to batching (fewer syscalls), avoiding disk seeks on physical media, and OS read-ahead.</span></div>
  <div class="kv"><span class="k">OS Page Cache</span><span class="v">Kernel-managed RAM caching recently written/read file blocks; Kafka relies on it instead of a large JVM Heap so hot consumers read from RAM and restarts keep cache warm.</span></div>
  <div class="kv"><span class="k">Zero-Copy (<code>sendfile</code> / <code>transferTo</code>)</span><span class="v">OS/Java NIO transfer sending bytes directly from Kernel Page Cache to the network card via DMA with 0 CPU copies into JVM User Space (forfeited when TLS is enabled in Kafka).</span></div>
  <div class="kv"><span class="k">Retention (<code>retention.ms</code> / <code>retention.bytes</code>)</span><span class="v">Time-based (default 7 days) and <strong>per-partition</strong> size-based (default <code>-1</code>, unlimited) limits controlling when expired segments are unlinked under <code>cleanup.policy=delete</code> (rolling an idle expired active segment if needed); total topic disk on the cluster ≈ <code>retention.bytes × partitions × replication.factor</code> plus headroom because only whole segments are deleted.</span></div>
  <div class="kv"><span class="k">File Descriptor / <code>vm.max_map_count</code></span><span class="v">OS limits on open files and memory-mapped regions per process — easy to hit if <code>segment.bytes</code> is set too small across many partitions.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Each Kafka partition directory (<code>&lt;topic&gt;-&lt;partition&gt;</code>) splits its append-only log of <strong>Record Batches</strong> into <strong>segments</strong> (default <code>segment.bytes=1073741824</code> = 1 GiB) named by their 20-digit base offset; only the tail <strong>Active Segment</strong> accepts writes, and expired segments are deleted in O(1) via <code>unlink()</code> (with an idle active segment rolled first if it exceeds <code>retention.ms</code> under <code>cleanup.policy=delete</code>).</li>
  <li>Every <code>.log</code> segment pairs with memory-mapped <strong>sparse indexes</strong> (<code>.index</code> for relative offset → Record Batch byte position, <code>.timeindex</code> for timestamp → relative offset), pre-allocated to <code>segment.index.bytes</code> (10 MiB) while active and truncated to tiny exact size on roll, enabling 2-phase binary search plus a short batch scan.</li>
  <li><strong>Batching + sequential writes</strong> drastically cut syscalls (11.2x faster than single random writes in Demo 2's Page Cache run, where same-syscall sequential vs. random differed by just 1.1x because <code>0 fsync</code> stays in RAM), and Kafka deliberately avoids per-record <code>fsync()</code> (which Demo 2 illustrates as heavily penalizing file-I/O latency, amplified by macOS <code>F_FULLFSYNC</code>), relying instead on <strong>cross-broker ISR replication</strong> plus <code>broker.rack</code> across failure domains.</li>
  <li>Kafka keeps <strong>JVM Heap small (4–6 GB)</strong> and leaves the rest of RAM for the <strong>OS Page Cache</strong> — avoiding double caching, avoiding GC pauses that trigger ISR shrinks, keeping cache warm across rolling restarts, and serving low-lag consumers straight from RAM.</li>
  <li><strong>Zero-Copy (<code>FileChannel.transferTo()</code> / <code>sendfile</code>)</strong> streams bytes straight from Page Cache to the NIC with 0 CPU copies into JVM Heap — remember that enabling TLS in Apache Kafka forfeits zero-copy and requires extra CPU capacity.</li>
  <li>In production, always configure both <code>retention.ms</code> and a hard <strong>per-partition</strong> <code>retention.bytes</code> cap (remembering cluster disk ≈ <code>retention.bytes × partitions × replication.factor</code> plus whole-segment headroom, and never leaving <code>-1</code> unchecked), isolate <code>log.dirs</code> onto dedicated disks, and never <code>rm</code> live <code>.log</code> files by hand. Next up: put all of Chapter 1 together in <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">Lesson 1.5 — Chapter 1 Lab &amp; Project Milestone 1</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative reference covering Kafka's Design (Persistence, OS Page Cache, Zero-Copy sendfile) and Broker/Topic Configuration tables for Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Documentation — Introduction to Apache Kafka</span><span class="lc-sub">Official introduction to Apache Kafka's core concepts: topics, partitions, distributed commit logs, brokers, replication, and persistence.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Apache Kafka Learning Portal</span><span class="lc-sub">Confluent's main learning hub collecting free courses, tutorials, and architecture articles on Kafka internals and operations.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (2022): 1 Trillion Messages on Apache Kafka</span><span class="lc-sub">Real-world production perspective operating 14 Kafka clusters (~330 nodes across data centers) since 2014.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · Khái niệm cốt lõi</span>
<h2>Kafka đạt thông lượng đĩa cực cao nhờ cắt segment chỉ ghi thêm, chỉ mục thưa, OS page cache và zero-copy</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a> bạn nhìn mỗi partition như một cuốn nhật ký chỉ ghi thêm trừu tượng, còn ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a> bạn thấy cách Kafka nhân bản từng partition qua nhiều broker để không mất dữ liệu. Giờ hãy mở thẳng ổ đĩa của broker ra xem: <strong>nếu Kafka lưu MỌI sự kiện xuống đĩa cứng chứ không chỉ giữ trong RAM như Redis, vì sao nó vẫn chịu nổi hàng trăm nghìn tới hàng triệu bản ghi mỗi giây mà không bị nghẽn đĩa?</strong> Bài này mổ xẻ bốn trụ cột bên trong tầng lưu trữ của Kafka: <strong>phân đoạn nhật ký (Log Segment — <code>.log</code>)</strong>, <strong>chỉ mục thưa (Sparse Index — <code>.index</code> và <code>.timeindex</code>)</strong>, <strong>ghi nối tuần tự theo lô kết hợp nhân bản ISR thay vì ép <code>fsync()</code> từng bản ghi</strong>, và <strong>bộ nhớ đệm trang của hệ điều hành (OS Page Cache) cùng sao chép không chạm CPU (Zero-Copy — <code>sendfile</code> / <code>transferTo</code>)</strong>. Bạn sẽ chạy ba mô phỏng thuần Node.js ghi tệp thật trên đĩa và đọc số đo thật ngay trên máy mình.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-2-fsync">Hệ điều hành 9.3 — write() chưa phải đã lên đĩa: đệm, fsync, O_DIRECT và rename nguyên tử</a> và <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Redis 9.4 — AOF: cuốn nhật ký mọi lượt ghi</a>: bạn đã nắm rõ lệnh <code>write()</code> mới chỉ chép vào page cache trước khi nhân hệ điều hành xả xuống đĩa sau, cái giá gấp hàng trăm lần khi gọi <code>fsync()</code> cho từng lượt ghi, và ý tưởng nhật ký chỉ ghi nối (append-only). Bài này không giảng lại <code>O_DIRECT</code>, <code>crash.sh</code>, <code>fsyncgate</code> hay <code>appendfsync</code> của Redis — mà đi sâu vào kiến trúc lưu trữ riêng của Apache Kafka: cắt segment và xoá O(1), chỉ mục thưa <code>.index</code>/<code>.timeindex</code>, vì sao Kafka dựa vào nhân bản ISR hơn <code>fsync()</code> từng bản ghi, vì sao JVM Heap phải giữ nhỏ để nhường RAM cho OS Page Cache, và cơ chế Zero-Copy bỏ qua vùng bộ nhớ ứng dụng.</p></div>

<h3>1. Thư mục partition, Log Segment (<code>.log</code>) và chỉ mục thưa (<code>.index</code> / <code>.timeindex</code>)</h3>
<p>Nhiều người mới học tưởng mỗi partition trong Kafka là MỘT tệp khổng lồ phình ra mãi mãi. Nếu làm vậy, khi muốn xoá dữ liệu quá hạn 7 ngày ở đầu tệp, broker sẽ phải viết lại cả tệp hàng trăm gigabyte — làm đứng hình toàn máy chủ. Thay vào đó, hãy hình dung cuốn sổ giao ca của một phòng thí nghiệm dùng suốt nhiều năm: chẳng ai đóng 10 năm thành một quyển dày nặng 100 kg. Ta chia sổ thành từng <strong>tập nhỏ kích thước cố định (segment — phân đoạn)</strong>, ngoài bìa ghi số dòng mở đầu của tập đó (tập <code>00000</code>, tập <code>00040</code>, tập <code>00080</code>). Nhân viên chỉ viết thêm dòng mới vào <em>tập cuối cùng</em>; mọi tập trước đó đều đóng kín chỉ để đọc. Đầu mỗi tập kẹp sẵn một <strong>tờ mục lục thưa (sparse index)</strong>, cứ cách vài trang lại ghi một mốc số dòng để lật tìm cho nhanh. Khi tập cũ nhất quá hạn lưu trữ 7 ngày, ta rút nguyên tập đó ném đi trong đúng một động tác — thao tác xoá tệp <strong><code>unlink()</code> tốn O(1)</strong>!</p>
<p>Trên ổ đĩa của một broker Kafka thật, mỗi partition là một thư mục mang tên <code>&lt;topic&gt;-&lt;partition&gt;</code> (ví dụ <code>labflow.bookings-0/</code>). Bên trong thư mục đó, Kafka chia nhật ký partition thành nhiều <strong>Log Segment (phân đoạn nhật ký)</strong>:</p>
<ul>
  <li><strong>Đặt tên tệp theo base offset (offset gốc — 20 chữ số đệm số 0):</strong> Mỗi segment mang tên chính bằng số offset đầu tiên nằm trong nó — ví dụ <code>00000000000000000000.log</code>, <code>00000000000000000040.log</code>, <code>00000000000000000080.log</code>. Nhờ đệm đủ 20 chữ số tăng dần, chỉ cần sắp xếp tên tệp theo bảng chữ cái là các segment tự động xếp đúng thứ tự offset.</li>
  <li><strong>Active Segment (phân đoạn đang mở) vs. Immutable Segment (phân đoạn bất biến / chỉ đọc):</strong> Chỉ duy nhất segment mới nhất ở cuối là <strong>Active Segment</strong> đang nhận lượt ghi nối. Khi kích thước tệp <code>.log</code> chạm ngưỡng <code>segment.bytes</code> (mặc định Kafka 4.x là <code>1073741824</code> byte = <strong>1 GiB</strong>) — hoặc quá thời gian xoay segment đã cấu hình — Kafka đóng kín segment đó lại (chuyển sang chế độ <strong>chỉ đọc / bất biến</strong>) và mở một Active Segment mới mang tên bằng offset kế tiếp.</li>
  <li><strong>Xoá hết hạn tốn O(1) (<code>cleanup.policy=delete</code>):</strong> Theo mặc định Kafka 4.x, <code>log.retention.hours=168</code> (7 ngày; ở cấp topic là <code>retention.ms=604800000</code>) và <code>retention.bytes=-1</code> (không giới hạn theo dung lượng — lưu ý quan trọng: <code>retention.bytes</code> là giới hạn cho <strong>mỗi partition</strong> chứ không phải cả topic, nên tổng dung lượng đĩa trên cụm nhân theo số partition và hệ số nhân bản như trình bày kỹ ở Mục 4 và Mục 5). Khi toàn bộ bản ghi trong một segment đã đóng vượt quá hạn lưu trữ, broker gọi <code>unlink()</code> xoá sạch nguyên bộ tệp của segment đó mà không bao giờ cắt sửa giữa tệp. Nếu topic ngừng ghi và im lặng quá <code>retention.ms</code> khiến cả Active Segment (không rỗng) đã quá hạn, broker sẽ tự roll sang một Active Segment mới rồi xoá segment đã quá hạn đó (chỉ chế độ nén theo khoá <code>cleanup.policy=compact</code> — học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a> — mới là thứ không đụng vào Active Segment). Lưu ý: xoá segment cũ làm mốc <code>Log-Start-Offset</code> nhích lên, còn số offset của các bản ghi còn lại vẫn giữ nguyên (không bao giờ reset về 0).</li>
  <li><strong>Đơn vị lưu trên đĩa là Record Batch (lô bản ghi), không phải từng khung lẻ:</strong> Kafka thật <em>không</em> ghi mỗi bản ghi thành một khung đứng riêng lẻ trong tệp <code>.log</code>. Thay vào đó, các bản ghi được đóng gói thành <strong>Record Batch</strong> (gồm phần đầu lô chứa <code>baseOffset</code>, chiều dài lô, thuật toán nén, dấu thời gian, mã kiểm CRC, tiếp sau là nhiều bản ghi nén gọn dùng độ lệch delta offset). Nhờ vậy: việc nén dữ liệu (<code>lz4</code>, <code>zstd</code>, <code>snappy</code>, <code>gzip</code>) chạy <strong>theo từng batch</strong>, mỗi mục trong chỉ mục thưa <code>.index</code> trỏ tới vị trí byte đầu của một <strong>Record Batch</strong> (không phải một bản ghi nằm giữa batch), và bước quét trong <code>.log</code> thực chất là quét qua vài batch (giải nén batch trúng đích) để lấy đúng offset cần tìm.</li>
  <li><strong>Chỉ mục thưa — Sparse Index (<code>.index</code> và <code>.timeindex</code>):</strong> Mỗi tệp <code>.log</code> luôn đi kèm hai tệp chỉ mục siêu nhẹ cùng tên base offset:
    <ul>
      <li><code>.index</code> (<strong>Offset Index — chỉ mục theo offset</strong>): Ánh xạ <em>relative offset</em> (offset tương đối = <code>offset - baseOffset</code>, 4 byte) sang vị trí byte vật lý của một <strong>Record Batch</strong> trong tệp <code>.log</code> (4 byte). Nhờ lưu offset tương đối thay vì số 64-bit đầy đủ, mỗi mục chỉ tốn đúng 8 byte. Quan trọng nhất: Kafka <strong>không</strong> đánh chỉ mục từng bản ghi hay từng batch — nó chỉ ghi thêm 1 mục vào <code>.index</code> sau mỗi khoảng byte dữ liệu nhất định (gọi là <strong>chỉ mục thưa — sparse index</strong>). Nhờ vậy lượng dữ liệu chỉ mục thực tế siêu nhỏ, nằm gọn trong RAM qua ánh xạ bộ nhớ (<code>mmap</code>) (ở Mục 4 bạn sẽ biết thêm vì sao chạy <code>ls -lh</code> trên Active Segment lại tạm thấy tệp <code>.index</code> hiện <code>10M</code> do cơ chế cấp phát trước).</li>
      <li><code>.timeindex</code> (<strong>Timestamp Index — chỉ mục theo dấu thời gian</strong>): Ánh xạ dấu thời gian (<code>timestamp</code>, được Kafka bổ sung từ bản 0.10) sang relative offset để consumer hoặc công cụ vận hành có thể tua theo mốc giờ (vd "đọc lại từ 09:00 sáng"), rồi mới tra tiếp sang <code>.index</code> và <code>.log</code>.</li>
    </ul>
  </li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Active Segment (đuôi log)</span><span class="lz-v"><code>00000000000000000080.log</code> + <code>.index</code> + <code>.timeindex</code> — phân đoạn DUY NHẤT đang nhận lượt ghi nối. Khi topic đang ghi đều, bản ghi mới nhất còn mới nên chưa bị xoá; nếu topic im quá <code>retention.ms</code> (<code>cleanup.policy=delete</code>), broker tự roll sang segment mới rồi xoá segment quá hạn này (chỉ compaction mới không đụng active segment).</span></div>
  <div class="lz-layer"><span class="lz-k">Immutable Segment #2</span><span class="lz-v"><code>00000000000000000040.log</code> + <code>.index</code> + <code>.timeindex</code> — đã đóng kín khi chạm <code>segment.bytes</code>. Chỉ đọc; an toàn cho nhiều consumer đọc song song.</span></div>
  <div class="lz-layer"><span class="lz-k">Immutable Segment #1</span><span class="lz-v"><code>00000000000000000000.log</code> + <code>.index</code> + <code>.timeindex</code> — phân đoạn cũ nhất đã đóng. Ứng viên đầu tiên bị <code>unlink()</code> tốn O(1) khi quá hạn <code>retention.ms</code> / <code>retention.bytes</code>.</span></div>
</div>

<p>Vậy khi consumer xin đọc một offset bất kỳ — ví dụ <code>offset = 87</code> — làm sao broker tìm thấy tức thì mà không phải quét hàng gigabyte từ offset 0? Broker chạy <strong>tìm kiếm nhị phân 2 pha (two-phase binary search)</strong> rồi quét tuần tự đúng vài bản ghi:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pha 1</span><span class="lz-t">Tìm nhị phân chọn segment</span><span class="lz-d">Tìm segment có <code>baseOffset &lt;= targetOffset</code> lớn nhất. Với offset 87 trong danh sách <code>[0, 40, 80]</code>, broker chốt ngay <code>00000000000000000080.log</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 2</span><span class="lz-t">Tìm nhị phân trên .index thưa</span><span class="lz-d">Tính <code>relativeOffset = 87 - 80 = 7</code>. Tìm nhị phân trong <code>.index</code> (đã <code>mmap</code> sẵn trong RAM) để lấy mục lớn nhất <code>&lt;= 7</code> — ví dụ nhảy tới offset 86 ở byte 600.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 3</span><span class="lz-t">Nhảy byte &amp; quét ngắn batch trong .log</span><span class="lz-d">Nhảy thẳng tới byte 600 trong tệp <code>.log</code> và quét tuần tự qua đúng vài <strong>Record Batch</strong> (giải nén batch khớp — hoặc vài khung bản ghi lẻ trong bản mô phỏng đơn giản hoá) là chạm offset 87, hoàn toàn không phải quét từ đầu tệp.</span></div>
</div>

<p>Hãy chạy Demo 1 (<code>chay/kafka-1-4-luu-tru/01-mo-phong-segment-va-index.mjs</code>). Chương trình <strong>mô phỏng</strong> thuần Node.js này tạo tệp <code>.log</code>, <code>.index</code> và <code>.timeindex</code> THẬT trong thư mục tạm <code>tmp/kafka-1-4-luu-tru/labflow.bookings-0/</code> (thu nhỏ <code>SEGMENT_BYTES=4096</code> byte thay vì 1 GiB để bạn thấy ngay cơ chế xoay segment), chạy tra cứu nhị phân 2 pha cho <code>offset=87</code>, xoá segment cũ bằng <code>fs.unlinkSync</code> và tự dọn sạch trong <code>finally</code>. <em>(Lưu ý đã đơn giản hoá: khác với Kafka thật gom nhiều tin vào Record Batch có nén, bản mô phỏng này lưu mỗi bản ghi thành một khung riêng để bạn dễ theo dõi từng bước nhảy vị trí byte.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-1-4-luu-tru/01-mo-phong-segment-va-index.mjs</span>
<span class="tok-comment">// Xoay sang segment mới khi tệp .log đang mở vượt segmentBytes</span>
if (active.sizeBytes &gt; 0 &amp;&amp; active.sizeBytes + frame.length &gt; this.segmentBytes) {
  active = this.openNewSegment(this.nextOffset);
}
const pos = active.sizeBytes;
fs.appendFileSync(active.logPath, frame);

<span class="tok-comment">// Chỉ mục thưa: chỉ ghi thêm 1 mục 8 byte (.index) và 12 byte (.timeindex) sau mỗi khoảng indexIntervalBytes</span>
if (active.bytesSinceIndex &gt;= this.indexIntervalBytes) {
  const relOffset = this.nextOffset - active.baseOffset;
  const idxBuf = Buffer.allocUnsafe(8);
  idxBuf.writeUInt32BE(relOffset, 0);
  idxBuf.writeUInt32BE(pos, 4);
  fs.appendFileSync(active.indexPath, idxBuf);
  active.bytesSinceIndex = 0;
}</code></pre>
<pre><code class="language-bash">node chay/kafka-1-4-luu-tru/01-mo-phong-segment-va-index.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Segment (.log), Sparse Index (.index/.timeindex) &amp; Xoá Retention O(1) ===

1) Cấu hình mô phỏng: TOTAL_RECORDS=120 | segment.bytes=4096 B | index.interval=512 B
   Thư mục partition tạm: tmp/kafka-1-4-luu-tru/labflow.bookings-0/
   Số segment đã tạo    : 3 (9 tệp thật trên đĩa: .log + .index + .timeindex)
   - 00000000000000000000.log | 4000 B | 40 bản ghi | .index=56 B (7 mục) | .timeindex=84 B | IMMUTABLE (chỉ đọc)
   - 00000000000000000040.log | 4000 B | 40 bản ghi | .index=56 B (7 mục) | .timeindex=84 B | IMMUTABLE (chỉ đọc)
   - 00000000000000000080.log | 4000 B | 40 bản ghi | .index=56 B (7 mục) | .timeindex=84 B | ACTIVE (đang ghi)
   Tổng kích thước .log : 12000 B | Tổng .index: 168 B (21/120 bản ghi được đánh chỉ mục thưa)

2) Tra cứu offset=87 bằng tìm kiếm nhị phân 2 pha:
   - Pha 1 (chọn segment)       : 00000000000000000080.log sau 2 bước tìm nhị phân
   - Pha 2 (tra .index thưa)    : nhảy tới offset 86 (byte 600) sau 3 bước tìm nhị phân
   - Pha 3 (quét đoạn ngắn .log): đọc 2 bản ghi (thay vì quét 88 bản ghi từ offset 0)
   - Nội dung đọc được          : {"bookingId":"BK-1087","room":"LAB-4","student":"SE180087","status":"CONFIRMED"}

3) Xoá retention (cleanup.policy=delete, giữ 2 segment cuối):
   - Đã unlink (O(1))           : 1 segment cũ (3 tệp)
   - Log-Start-Offset mới       : 40 | Log-End-Offset: 120
   - Tệp còn lại trên đĩa       : 6 tệp (2 segment)
   - Đọc lại offset 0           : KHÔNG CÒN (offset &lt; Log-Start-Offset)
   - Đọc lại offset 87          : CÒN NGUYÊN (không reset về 0)</div>

<p>Đọc kỹ từng con số thật vừa tạo ra trên đĩa (chạy trên máy soạn: macOS arm64, Node v26.8.1 — các số đếm này hoàn toàn cố định trên mọi máy):</p>
<ul>
  <li>120 sự kiện đặt phòng LabFlow tự xoay gọn thành <strong>3 segment (9 tệp thật)</strong>. Chỉ có <strong>21/120 bản ghi</strong> được ghi vào chỉ mục thưa, nên tổng dung lượng <code>.index</code> chỉ vỏn vẹn <strong>168 byte</strong> so với <strong>12.000 byte</strong> của <code>.log</code> (chỉ khoảng ~1,4% dung lượng dữ liệu).</li>
  <li>Tìm <code>offset=87</code> tốn đúng <strong>2 bước tìm nhị phân</strong> để chọn tệp <code>00000000000000000080.log</code>, <strong>3 bước tìm nhị phân</strong> trên <code>.index</code> để nhảy tới offset 86 (byte 600), rồi quét thêm đúng <strong>2 bản ghi</strong> trong <code>.log</code> thay vì phải quét 88 bản ghi từ offset 0.</li>
  <li>Khi xoá 1 segment quá hạn, broker <code>unlink()</code> 3 tệp trong O(1), nhích <code>Log-Start-Offset</code> từ <code>0</code> lên <code>40</code>; offset 0 biến mất nhưng offset 87 vẫn còn nguyên với đúng số hiệu 87.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt <code>segment.bytes</code> quá nhỏ làm bùng nổ số lượng tệp mở và <code>mmap</code>.</strong> Mỗi segment cần nhiều tệp đồng hành (<code>.log</code>, <code>.index</code>, <code>.timeindex</code>, cộng thêm tệp snapshot nếu có), và Kafka dùng <code>mmap</code> ánh xạ các tệp chỉ mục vào bộ nhớ. Nếu ai đó hạ <code>segment.bytes</code> từ mức mặc định 1 GiB xuống vài megabyte trên một broker đang giữ hàng nghìn partition, số lượng tệp mở đồng thời sẽ vọt lên hàng chục nghìn — đụng trần <code>Too many open files</code> (<code>EMFILE</code>) hoặc <code>vm.max_map_count</code> của nhân Linux, đồng thời kéo dài thời gian khởi động lại broker vì phải rà soát từng segment. Hãy giữ <code>segment.bytes</code> quanh mặc định 1 GiB trừ khi bạn có topic compacted lưu lượng rất thấp cần xoay sớm hơn.</p></div>

<h3>2. Vì sao ghi nối tuần tự nhanh hơn ghi ngẫu nhiên — và vì sao Kafka dựa vào nhân bản ISR thay vì ép <code>fsync()</code></h3>
<p>Rất nhiều lập trình viên mang định kiến "ghi đĩa lúc nào cũng chậm, chỉ RAM mới nhanh". Cách hiểu đó thiếu một vế cực quan trọng: thứ thật sự chậm là <strong>ghi/đọc ngẫu nhiên (random I/O)</strong> và <strong>ép xả đĩa (<code>fsync()</code>) sau từng bản ghi nhỏ lẻ</strong>. Hãy so sánh hai thủ kho ghi sổ kiểm kê:</p>
<ul>
  <li><strong>Ghi ngẫu nhiên (Random I/O — giống kiểu cập nhật các trang B-Tree rải rác trong CSDL):</strong> Mỗi lượt ghi lại phải lật sang một trang nằm tít chỗ khác, sửa vài chữ ngay giữa trang rồi lại nhảy sang trang khác. Trên ổ đĩa cơ HDD, mỗi cú nhảy tốn hàng mili-giây để cánh tay từ tìm rãnh đĩa (seek + rotational latency). Ngay cả trên SSD NVMe hiện đại không có đầu đọc cơ học, ghi lẻ rải rác vẫn tốn nhiều lời gọi hệ thống (syscall), làm phân mảnh trang nhớ và tăng khuếch đại ghi (write amplification) lên chip nhớ flash.</li>
  <li><strong>Ghi nối tuần tự (Sequential append-only I/O) kết hợp gom lô (batching — thiết kế của Kafka):</strong> Mọi bản ghi mới đều nối thẳng vào đúng đuôi tệp Active Segment. Đỉnh cao hơn, client và broker của Kafka gom nhiều bản ghi liên tiếp thành từng lô (mặc định producer <code>batch.size=16384</code> byte = 16 KiB, và <code>linger.ms=5</code> từ Kafka 4.0 — học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>). Một lời gọi <code>write()</code> đẩy nguyên một khối liên tiếp, còn khi consumer đọc tuần tự thì nhân hệ điều hành tự bật cơ chế <strong>đọc trước (read-ahead)</strong> kéo sẵn các khối kế tiếp lên RAM trước cả khi consumer kịp hỏi!</li>
</ul>
<p>Tới đây xuất hiện câu hỏi khiến hầu như mọi kỹ sư CSDL đều giật mình lúc mới gặp Kafka: <strong>nếu Kafka chỉ ghi vào OS Page Cache mà KHÔNG gọi <code>fsync()</code> sau từng bản ghi, lỡ máy chủ mất điện đột ngột thì dữ liệu có mất không?</strong></p>
<p>Câu trả lời nối thẳng về <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>: <strong>Kafka cố ý đánh đổi việc ép <code>fsync()</code> cục bộ trên từng bản ghi lấy cơ chế nhân bản xuyên nhiều máy (<code>replication.factor=3</code> + <code>min.insync.replicas=2</code> + <code>acks=all</code>).</strong> Gọi <code>fsync()</code> sau mỗi bản ghi buộc bộ điều khiển đĩa xả sạch bộ đệm xuống phần cứng cho từng mẩu tin lẻ — làm thông lượng sụt giảm nghiêm trọng. Thay vì thế, Kafka để nhân hệ điều hành tự xả trang bẩn (writeback) bất đồng bộ ở nền, còn độ bền dữ liệu dựa vào việc mỗi bản ghi đã báo ACK nằm sẵn trong bộ nhớ/page cache của <strong>ít nhất hai broker độc lập</strong>. Cần lưu ý hai điểm quan trọng: thứ nhất, việc rải các bản sao qua nhiều tủ máy/vùng (Rack/AZ) tách biệt <strong>chỉ xảy ra khi bạn cấu hình <code>broker.rack</code></strong> cho từng broker (hoặc tự xếp replica thủ công) — bản thân <code>acks=all</code> và <code>min.insync.replicas</code> không tự động bảo đảm rải rack/AZ. Thứ hai, dữ liệu chưa <code>fsync()</code> vẫn còn rủi ro suốt khoảng chờ OS writeback (có thể kéo dài nhiều giây): nếu <em>mọi</em> bản sao giữ bản ghi đó cùng mất điện trước khi kịp xả xuống đĩa thì dữ liệu vẫn mất. Nhờ rải replica qua các miền cấp điện độc lập bằng <code>broker.rack</code>, xác suất mọi bản sao cùng mất điện một lúc trở nên cực thấp so với lỗi hỏng một máy đơn lẻ. (Kafka vẫn có các tham số xả đĩa tường minh ở cả hai cấp — cấp broker là <code>log.flush.interval.messages</code> / <code>log.flush.interval.ms</code> và cấp topic là <code>flush.messages</code> / <code>flush.ms</code>; xem bảng cấu hình chính thức tại <code>kafka.apache.org/documentation</code> — nhưng chính tài liệu Apache Kafka khuyến cáo để hệ điều hành tự xả nền và dựa vào nhân bản thay vì ép <code>fsync()</code> theo từng tin.)</p>

<p>Chạy Demo 2 (<code>chay/kafka-1-4-luu-tru/02-mo-phong-tuan-tu-va-fsync.mjs</code>) để quan sát hai hiệu ứng I/O tệp trong <code>tmp/kafka-1-4-luu-tru/io-bench/</code>: Phần A so sánh ghi nối tuần tự theo lô 16 KiB vs. ghi lẻ tuần tự 1 KiB vs. ghi ngẫu nhiên 1 KiB trên cùng tệp 16 MiB cấp phát sẵn với <code>0 fsync</code> (tức ghi vào OS Page Cache chứ không đo hiệu ứng đầu đọc trên đĩa); Phần B so sánh ghi Page Cache (<code>0 fsync</code>) vs. gom lô <code>fsync()</code> vs. ép <code>fsync()</code> sau từng bản ghi:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-1-4-luu-tru/02-mo-phong-tuan-tu-va-fsync.mjs</span>
<span class="tok-comment">// Phần A: Ghi nối tuần tự theo lô 16 KiB (500 syscall) so với ghi ngẫu nhiên 1 KiB (8000 syscall), cùng 0 fsync</span>
const rSeqBatch = measure(IO_RECORDS, () =&gt; {
  const fd = fs.openSync(pBatch, 'r+');
  for (let i = 0; i &lt; batchCount; i++) {
    fs.writeSync(fd, batch16k, 0, batch16k.length, i * batch16k.length);
  }
  fs.closeSync(fd);
});
<span class="tok-comment">// Phần B: Ép fsync() sau MỖI bản ghi (mô phỏng bẫy log.flush.interval.messages=1 / flush.messages=1)</span>
const rEach = measure(FSYNC_RECORDS, () =&gt; {
  const fd = fs.openSync(bEachPath, 'w');
  for (let i = 0; i &lt; FSYNC_RECORDS; i++) {
    fs.writeSync(fd, rec1k);
    fs.fsyncSync(fd);
  }
  fs.closeSync(fd);
});</code></pre>
<pre><code class="language-bash">node chay/kafka-1-4-luu-tru/02-mo-phong-tuan-tu-va-fsync.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Ghi tuần tự theo lô vs Ghi ngẫu nhiên &amp; Cái giá của ép fsync() từng bản ghi ===

1) Phần A — Ghi nối tuần tự theo lô (16 KiB) vs Ghi lẻ tuần tự vs Ghi ngẫu nhiên (8000 bản ghi × 1 KiB, tệp cấp phát sẵn, 0 fsync / vào Page Cache):
   - Ghi tuần tự theo lô 16 KiB ( 500 syscall) :    2.58 ms |  3103281 rec/s | 1.0x
   - Ghi tuần tự lẻ 1 KiB      (8000 syscall) :   26.23 ms |   305022 rec/s | chậm 10.2x so với lô
   - Ghi ngẫu nhiên 1 KiB      (8000 syscall) :   28.82 ms |   277569 rec/s | chậm 1.1x (cùng 8000 syscall) / 11.2x (so với lô+tuần tự)

2) Phần B — Ghi vào Page Cache (0 fsync) vs Ép fsync() (300 bản ghi × 1 KiB, lô 16):
   - Page Cache (0 fsync)                         :     1.71 ms |  175195 rec/s | fsync=  0 | 1.0x
   - Gom lô 16 bản ghi + fsync cuối lô            :   101.28 ms |    2962 rec/s | fsync= 19 | chậm 59.1x
   - Ép fsync() MỖI bản ghi (bẫy flush mỗi tin)   :  1385.92 ms |     216 rec/s | fsync=300 | chậm 809.4x

Tổng kết (đo thật một lần chạy — máy bạn sẽ khác tuỳ OS &amp; ổ đĩa; trên macOS fs.fsyncSync dùng F_FULLFSYNC chậm hơn fsync trên Linux):
- Phần A (0 fsync, vào Page Cache): cùng 8000 syscall, tuần tự lẻ nhanh hơn ngẫu nhiên 1.1x; gộp thêm gom lô 16 KiB (ít syscall 16x) nhanh hơn ngẫu nhiên 11.2x
- Phần B (mô phỏng I/O tệp, không phải broker Kafka): ép fsync() mỗi bản ghi chậm hơn Page Cache 809.4x và chậm hơn gom lô 13.7x</div>

<p>Đọc kỹ các con số này và tránh hai nhầm lẫn hay gặp khi đo hiệu năng (một lần chạy trên máy soạn: macOS arm64, SSD NVMe, Node v26.8.1):</p>
<ul>
  <li><strong>Phần A tách bạch lợi ích của tuần tự và gom lô:</strong> Vì Phần A chạy với <code>0 fsync</code>, cả ba chế độ đều ghi vào <strong>OS Page Cache trên RAM</strong> nên <em>không</em> đo hiệu ứng nhảy đầu đọc trên đĩa vật lý. Nếu so công bằng trên <strong>cùng 8.000 syscall</strong>, ghi tuần tự lẻ 1 KiB (<code>26,23 ms</code>) chỉ nhanh hơn ghi ngẫu nhiên 1 KiB (<code>28,82 ms</code>) đúng <strong>1,1 lần</strong>! Bước nhảy lớn — <strong>nhanh hơn 11,2 lần</strong> ở mức <code>2,58 ms</code> (và nhanh hơn tuần tự lẻ <strong>10,2 lần</strong>) — là hiệu ứng cộng gộp của <strong>lô + tuần tự</strong> (nhờ giảm 16 lần số syscall từ 8.000 xuống 500). (Còn trên đĩa vật lý — nhất là HDD hoặc lúc đọc nguội/xả trang bẩn — ghi/đọc tuần tự còn tránh nhảy đầu đọc cơ học và tận dụng cơ chế read-ahead của nhân OS.)</li>
  <li><strong>Phần B minh hoạ cái giá của ép <code>fsync()</code> từng bản ghi — kèm hai lưu ý kỹ thuật quan trọng:</strong> Trong lần chạy trên macOS này, ép <code>fsync()</code> mỗi bản ghi làm tốc độ tụt từ <strong>175.195 bản ghi/giây (1,71 ms)</strong> xuống <strong>216 bản ghi/giây (1.385,92 ms — chậm 809,4 lần)</strong>. Tuy nhiên cần nhớ rõ hai điều: (1) trên macOS, <code>fs.fsyncSync()</code> của Node.js (qua <code>libuv</code>) dùng lệnh <code>F_FULLFSYNC</code> (xả sạch cả bộ đệm phần cứng đĩa xuống chip nhớ bất biến), vốn <strong>chậm hơn nhiều so với <code>fsync()</code> chuẩn trên máy chủ Linux</strong>; và (2) kịch bản này là phép thử I/O tệp đơn luồng bằng Node.js, <strong>không phải broker Kafka thật</strong> (Kafka thật ghi theo từng Record Batch). Vì vậy con số này chỉ minh hoạ chi phí nặng nề của việc xả đĩa từng bản ghi, không phải mức sụt chính xác của một broker Kafka trên Linux.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ép broker Kafka gọi <code>fsync()</code> sau từng bản ghi theo thói quen từ CSDL đơn máy.</strong> Một số kỹ sư quen với PostgreSQL đơn máy tìm cách cấu hình xả đĩa ngay sau mỗi tin ở cấp broker (<code>log.flush.interval.messages=1</code>) hoặc cấp topic (<code>flush.messages=1</code>) với ý nghĩ "càng fsync càng an toàn". Như Demo 2 minh hoạ ở tầng I/O tệp (lưu ý rằng <code>F_FULLFSYNC</code> trên macOS khuếch đại tỉ lệ hơn so với <code>fsync()</code> trên Linux và Kafka thật ghi theo lô), ép xả đĩa đồng bộ từng bản ghi sẽ kéo sụt mạnh thông lượng ghi của broker, làm follower Fetch chậm dây chuyền dẫn tới thu hẹp ISR (Bài 1.3) và làm producer dính lỗi quá hạn <code>delivery.timeout.ms</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Bài 2.3</a>). Hãy giữ mặc định xả nền của hệ điều hành và bảo vệ độ bền bằng bộ ba <code>replication.factor=3</code> + <code>min.insync.replicas=2</code> + <code>acks=all</code> (kèm cấu hình <code>broker.rack</code> qua các rack/AZ tách biệt).</p></div>

<h3>3. OS Page Cache, nguyên tắc giữ JVM Heap nhỏ và Zero-Copy (<code>sendfile</code> / <code>transferTo</code>)</h3>
<p>Broker Kafka chạy trên máy ảo Java (JVM). Nhiều phần mềm máy chủ Java truyền thống cố tự xây lớp đệm (cache) bên trong <strong>JVM Heap (bộ nhớ cấp phát cho đối tượng Java)</strong>. Kafka cố tình làm <strong>ngược lại hoàn toàn</strong>: nó giữ JVM Heap rất nhỏ và nhường hầu hết phần RAM trống còn lại của máy chủ cho <strong>OS Page Cache (bộ nhớ đệm trang của nhân hệ điều hành)</strong> (đọc thêm cách Linux dùng RAM trống làm Page Cache ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-1-page-cache">Hệ điều hành 8.1 — Page cache và vì sao bộ nhớ "free" gần bằng 0</a>). Quyết định này đem lại bốn lợi ích cực lớn:</p>
<ol>
  <li><strong>Không cache trùng hai lần và không tốn rác đầu mục đối tượng Java:</strong> Mọi byte ghi vào tệp <code>.log</code> mặc nhiên đã nằm sẵn trong OS Page Cache. Nếu nhét thêm một bản vào JVM Heap thì tốn gấp đôi RAM mà còn phình thêm kích thước object header của Java.</li>
  <li><strong>Tránh cơn bão dừng hình của Garbage Collector (GC — bộ dọn rác JVM):</strong> Một JVM Heap phình tới 28 GB sẽ sinh ra những cú dừng toàn tiến trình (stop-the-world GC pause) kéo dài hàng giây. Trong cụm Kafka, broker bị đứng hình vài giây sẽ lỡ nhịp tim và lỡ nhịp Fetch — lập tức bị đá khỏi ISR (Bài 1.3) hoặc mất vai trò controller!</li>
  <li><strong>Cache sống sót qua lần khởi động lại broker:</strong> Khi bạn nâng cấp cuốn chiếu từng broker (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>), tiến trình JVM tắt đi bật lại sạch trơn — <em>nhưng OS Page Cache vẫn còn nằm nóng nguyên trong RAM của nhân hệ điều hành</em>. Consumer kết nối lại lập tức đọc tiếp ở tốc độ RAM mà không giáng búa vào ổ đĩa.</li>
  <li><strong>Consumer bám sát đuôi (tailing consumer) đọc thẳng từ RAM:</strong> Producer vừa ghi dữ liệu mới vào Page Cache xong, các consumer group thời gian thực bám sát phía sau đọc ngay những byte đó từ RAM — <strong>0 lượt đọc đĩa vật lý</strong>!</li>
</ol>

<p>Giờ ghép OS Page Cache với mảnh ghép thứ tư: <strong>Zero-Copy (sao chép không chạm CPU ứng dụng)</strong>. Bình thường, khi một máy chủ đọc tệp từ đĩa rồi đẩy ra kết nối mạng bằng cặp lời gọi truyền thống <code>read()</code> + <code>write()</code> (xem sâu ở tầng syscall tại <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-11-5-chi-phi">Hệ điều hành 11.4 — Một syscall tốn bao nhiêu: vDSO, gộp lời gọi, sendfile và copy_file_range</a>), mỗi khối dữ liệu phải trải qua 4 lần sao chép và 4 lần chuyển ngữ cảnh (context switch) giữa nhân OS và ứng dụng. Vì Kafka lưu định dạng nhị phân trên đĩa trùng khớp với gói tin gửi qua mạng và không sửa nội dung khi đọc, broker gọi hàm <code>FileChannel.transferTo()</code> của Java, bên dưới gọi xuống syscall <strong><code>sendfile()</code></strong> của Linux. Nhờ phần cứng hỗ trợ Scatter-Gather DMA trên card mạng (NIC), dữ liệu chảy <strong>thẳng từ OS Page Cache ra card mạng mà không hề đi ngang qua JVM User Space!</strong></p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Đường truyền thống: read() + write() — 4 lần copy, 4 lần chuyển ngữ cảnh</div><div class="lz-nsub">Đĩa → Kernel Page Cache (DMA) → <strong>Bộ đệm User Space / JVM (CPU copy)</strong> → <strong>Kernel Socket Buffer (CPU copy)</strong> → Card mạng NIC (DMA). Tốn chu kỳ CPU và làm bẩn bộ đệm CPU lẫn JVM.</div></div></div>
  <div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Đường Zero-Copy của Kafka: FileChannel.transferTo() / sendfile() — 2 lần DMA copy, 2 chuyển ngữ cảnh</div><div class="lz-nsub">Đĩa → Kernel Page Cache (DMA) → <strong>thẳng ra Card mạng NIC (SG-DMA)</strong>. 0 lần CPU copy, 0 byte chạm vào JVM Heap — và nếu dữ liệu đang nằm nóng sẵn trong Page Cache thì thậm chí không phát sinh cả lượt đọc đĩa đầu tiên!</div></div></div>
  <div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Lưu ý quan trọng trên production: bật mã hoá TLS/SSL trong Apache Kafka</div><div class="lz-nsub">Khi bật mã hoá đường truyền TLS giữa broker và client (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), tầng TLS ở User Space trong JVM của Apache Kafka buộc phải kéo byte vào vùng ứng dụng để mã hoá trước khi đẩy ra socket — nên <strong>bật TLS thì mất <code>sendfile</code> zero-copy</strong>. Luôn tính dư thêm CPU cho broker khi bật TLS.</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Đường đọc gửi mạng</th>
      <th>Số lần chép dữ liệu / khối</th>
      <th>Số lần CPU chép</th>
      <th>Chuyển ngữ cảnh</th>
      <th>Có chạm JVM Heap?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Truyền thống <code>read()</code> + <code>write()</code></td>
      <td>4 (2 DMA + 2 CPU)</td>
      <td>2</td>
      <td>4</td>
      <td>Có</td>
    </tr>
    <tr>
      <td>Zero-Copy (<code>sendfile</code> / <code>transferTo</code>)</td>
      <td>2 (2 DMA)</td>
      <td><strong>0</strong></td>
      <td>2</td>
      <td><strong>Không</strong></td>
    </tr>
    <tr>
      <td>Khi bật TLS ở User Space</td>
      <td>4 (phải kéo về mã hoá)</td>
      <td>2</td>
      <td>4</td>
      <td>Có (tốn thêm CPU)</td>
    </tr>
  </tbody>
</table>

<p>Chạy Demo 3 (<code>chay/kafka-1-4-luu-tru/03-mo-phong-page-cache-va-zero-copy.mjs</code>) để quan sát ba phần đặt cạnh nhau: (A) cấp sai <code>-Xmx28g</code> so với cấp đúng <code>-Xmx6g</code> trên máy chủ 32 GB RAM làm thay đổi số lượt Page Cache HIT / Disk MISS của <strong>3 nhóm consumer mô phỏng</strong> thế nào, (B) bảng hạch toán lý thuyết về số lần copy và chuyển ngữ cảnh cho 100 lượt Fetch (số hệ số gán sẵn theo mô hình I/O trong mã, không phải phép đo syscall trực tiếp), và (C) phép minh hoạ chi phí chép bộ nhớ: đọc tệp 16 MiB vừa ghi bằng <code>fs.readFileSync()</code> (bản thân hàm này đã chép dữ liệu từ kernel Page Cache sang User Space) rồi cấp phát + chép thêm 2 bản <code>Buffer</code> trong User Space:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-1-4-luu-tru/03-mo-phong-page-cache-va-zero-copy.mjs</span>
function simulatePageCache(heapGb) {
  const osReservedGb = 2;
  const pageCacheGb = Math.max(0, SERVER_RAM_GB - heapGb - osReservedGb);
  return CONSUMER_GROUPS.map((g) =&gt; {
    const hit = g.lagGb &lt;= pageCacheGb;
    return { name: g.name, hits: hit ? g.requests : 0, misses: hit ? 0 : g.requests };
  });
}</code></pre>
<pre><code class="language-bash">node chay/kafka-1-4-luu-tru/03-mo-phong-page-cache-va-zero-copy.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: OS Page Cache (JVM Heap nhỏ) &amp; Zero-Copy (sendfile / transferTo) ===

1) Phần A — Phân bổ RAM máy chủ 32 GB (2 GB cho nhân OS):

   [Cấu hình SAI (-Xmx quá lớn) ] JVM Heap=28 GB | OS Page Cache=2 GB
   - realtime-notify (lag  2 GB) -&gt; HIT=100 | MISS=  0 | nguồn: OS Page Cache (RAM)
   - analytics-15m   (lag 12 GB) -&gt; HIT=  0 | MISS=100 | nguồn: Đĩa vật lý (Disk Read)
   - backfill-3d     (lag 80 GB) -&gt; HIT=  0 | MISS=100 | nguồn: Đĩa vật lý (Disk Read)
   -&gt; Tổng: HIT=100/300 (33.3%), Disk MISS=200

   [Cấu hình ĐÚNG (JVM Heap nhỏ)] JVM Heap=6 GB | OS Page Cache=24 GB
   - realtime-notify (lag  2 GB) -&gt; HIT=100 | MISS=  0 | nguồn: OS Page Cache (RAM)
   - analytics-15m   (lag 12 GB) -&gt; HIT=100 | MISS=  0 | nguồn: OS Page Cache (RAM)
   - backfill-3d     (lag 80 GB) -&gt; HIT=  0 | MISS=100 | nguồn: Đĩa vật lý (Disk Read)
   -&gt; Tổng: HIT=200/300 (66.7%), Disk MISS=100

2) Phần B — Hạch toán lý thuyết (số gán sẵn theo mô hình, không phải đo syscall) cho 100 lượt Fetch:
   - Đọc truyền thống (read + write)        | Tổng copy=400 | CPU copy=200 | Context switch=400 | Chạm Heap: CÓ (User Space / JVM)
   - Zero-Copy (sendfile / transferTo)      | Tổng copy=200 | CPU copy=  0 | Context switch=200 | Chạm Heap: KHÔNG
   - Bật TLS ở User Space (mất zero-copy)   | Tổng copy=400 | CPU copy=200 | Context switch=400 | Chạm Heap: CÓ (User Space / JVM)

3) Phần C — Minh hoạ chi phí đọc nóng &amp; chép bộ nhớ Buffer 16 MiB trong User Space (KHÔNG đo trực tiếp sendfile):
   - Đọc 16 MiB qua readFileSync (kernel-&gt;user từ Page Cache): 2.50 ms (6412 MiB/s)
   - Cấp phát + chép thêm 2 bản Buffer trong User Space         : +4.52 ms (minh hoạ chi phí chép bộ nhớ, không phải số ms sendfile tiết kiệm)</div>

<p>Đọc kỹ ý nghĩa từng phần (Phần C đo một lần chạy trên máy soạn: macOS arm64, Node v26.8.1 — máy bạn sẽ khác): ở Phần A, hạ JVM Heap từ <code>28 GB</code> xuống <code>6 GB</code> giúp OS Page Cache nở từ <code>2 GB</code> lên <code>24 GB</code>, nâng gấp đôi lượt trúng cache mô phỏng từ <strong>100/300 (33,3%) lên 200/300 (66,7%)</strong> để nhóm <code>analytics-15m</code> đọc từ RAM thay vì đĩa. Phần B là bảng tính lý thuyết gán sẵn hệ số trong mã (không phải phép đo syscall trực tiếp) nhằm cho thấy Zero-Copy cắt giảm một nửa số lần sao chép và chuyển ngữ cảnh. Còn Phần C chỉ <em>minh hoạ</em> chi phí cấp phát và sao chép bộ nhớ <code>Buffer</code> trong User Space — <strong>không phải phép đo trực tiếp số mili-giây mà <code>sendfile()</code> tiết kiệm</strong>: bản thân <code>fs.readFileSync()</code> (<strong>2,50 ms</strong>, 6.412 MiB/s) đã chép 16 MiB từ kernel Page Cache lên User Space, còn việc cấp phát và chép thêm 2 bản <code>Buffer</code> trong User Space tốn thêm <strong>+4,52 ms</strong>, cho thấy chi phí chép bộ nhớ thừa trong ứng dụng là không hề nhỏ.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cấp <code>-Xmx24g</code> cho broker Kafka trên máy chủ 32 GB RAM vì nghĩ "cấp nhiều Heap cho Java càng chạy nhanh".</strong> Với app web Java thông thường có thể đúng, nhưng với broker Kafka đó là thảm hoạ kép: bạn bóp chết OS Page Cache (đẩy mọi consumer hơi trễ một chút xuống đọc đĩa vật lý) <em>đồng thời</em> tạo những cú dừng GC kéo dài làm broker bị loại khỏi ISR. Quy tắc chuẩn trên production cho broker Apache Kafka là giữ <strong>JVM Heap nhỏ gọn (thường 4–6 GB)</strong> và nhường phần lớn RAM còn lại cho OS Page Cache.</p></div>

<h3>4. Lệnh kiểm tra đĩa Kafka 4.4.0 thật và cấu hình lưu trữ</h3>
<p><em>(Các lệnh và đoạn cấu hình dưới đây không chạy trong bài — cần broker Apache Kafka 4.4.0 dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> trên máy bạn; hành vi tương đương của segment, index, fsync và page cache đã chạy thật ở Demo 1–3 phía trên.)</em></p>
<p>Trên container Docker Compose Kafka 4.4.0 chạy chế độ KRaft MỘT node từ Bài 0.2 (ảnh <code>apache/kafka:4.4.0</code>), bạn <strong>tạo một topic mới trước</strong> — ở đây dùng tên <code>labflow.storage-lab</code> thay vì <code>labflow.bookings</code> vì Bài 0.2 đã tạo sẵn <code>labflow.bookings</code> (chạy lại <code>--create --topic labflow.bookings</code> sẽ báo lỗi <code>TopicExistsException</code> và các cờ <code>--config</code> sẽ không được áp dụng). Dùng <code>--replication-factor 1</code> vì lab Bài 0.2 chỉ có 1 broker (truyền <code>--replication-factor 3</code> trên cụm 1 node sẽ báo lỗi <code>InvalidReplicationFactorException</code>; trên cụm nhiều broker ở production mới dùng <code>--replication-factor 3</code> kèm <code>min.insync.replicas=2</code>), rồi mới chạy <code>ls -lh</code> soi thư mục partition và thực hành chỉnh retention bằng <code>kafka-configs.sh</code>. <strong>Nhớ kiểm lại tệp Compose của bạn trước khi chạy:</strong> đối chiếu tên container (<code>docker ps</code> — Bài 0.2 đặt là <code>kafka</code>) và đường dẫn <code>KAFKA_LOG_DIRS</code> / <code>log.dirs</code> (Bài 0.2 đặt <code>/var/lib/kafka/data</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Tạo topic MỚI TRƯỚC (dùng labflow.storage-lab để không trùng labflow.bookings đã tạo ở Bài 0.2;</span>
<span class="tok-comment">#    lab 1 node dùng --replication-factor 1; production nhiều node dùng --replication-factor 3 + min.insync.replicas=2)</span>
<span class="tok-comment">#    Lưu ý: retention.bytes=10737418240 là 10 GiB MỖI PARTITION (không phải trần cả topic!)</span>
<span class="tok-comment">#    Kiểm tên container ("kafka" ở Bài 0.2) và đường dẫn KAFKA_LOG_DIRS theo compose của bạn!</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server localhost:9092 &#92;
  --create --topic labflow.storage-lab &#92;
  --partitions 3 --replication-factor 1 &#92;
  --config segment.bytes=1073741824 &#92;
  --config retention.ms=604800000 &#92;
  --config retention.bytes=10737418240 &#92;
  --config cleanup.policy=delete

<span class="tok-comment"># 2) SAU KHI TẠO TOPIC mới soi các tệp segment thật bên trong thư mục partition (chạy trên máy bạn)</span>
docker exec -it kafka ls -lh /var/lib/kafka/data/labflow.storage-lab-0/

<span class="tok-comment"># 3) Hạ tạm retention.ms / retention.bytes (theo từng partition) khi đĩa báo động (TUYỆT ĐỐI không rm tệp .log bằng tay!)</span>
docker exec -it kafka /opt/kafka/bin/kafka-configs.sh &#92;
  --bootstrap-server localhost:9092 &#92;
  --entity-type topics --entity-name labflow.storage-lab &#92;
  --alter --add-config retention.ms=86400000,retention.bytes=5368709120</code></pre>

<div class="callout warn"><p><strong>Quy tắc tính dung lượng — <code>retention.bytes</code> là giới hạn cho MỖI PARTITION, không phải cả topic:</strong> Đặt <code>retention.bytes=10737418240</code> (10 GiB) <em>không</em> có nghĩa là cả topic chỉ chiếm tối đa 10 GiB! Kafka áp giới hạn dung lượng độc lập trên từng bản sao partition, nên tổng dung lượng đĩa của topic trên toàn cụm xấp xỉ <strong><code>retention.bytes × số partition × replication.factor</code></strong>, <strong>cộng phần dư</strong> vì Kafka chỉ xoá <em>nguyên</em> segment đã đóng (mỗi partition có thể tạm vượt ngưỡng <code>retention.bytes</code> thêm tới khoảng một segment trước khi segment cũ nhất bị gỡ). Ví dụ trên cụm production với <code>retention.bytes=10 GiB</code>, <code>3 partition</code> và <code>replication.factor=3</code>, tổng dung lượng đĩa của riêng topic này lên tới <strong><code>10 GiB × 3 × 3 ≈ 90 GiB</code></strong> (chưa tính phần dư do chỉ xoá nguyên segment; ngay cả trên lab 1 node <code>RF=1</code> ở trên, 3 partition vẫn lên tới ~30 GiB chưa tính phần dư). Đúng quy tắc "mỗi partition" này cũng áp dụng cho tham số cấp broker <code>KAFKA_LOG_RETENTION_BYTES</code> (<code>log.retention.bytes</code>) trong Docker Compose dưới đây.</p></div>

<div class="callout ok"><p><strong>Vì sao chạy <code>ls -lh</code> lại thấy tệp <code>.index</code> và <code>.timeindex</code> tới <code>10M</code> dù topic mới tạo?</strong> Rất nhiều bạn chạy bước 2 ở trên thấy <code>00000000000000000000.log</code> chỉ có <code>0</code> byte nhưng <code>.index</code> và <code>.timeindex</code> đều báo <code>10M</code>, liền thắc mắc sao lại mâu thuẫn với "chỉ mục siêu nhỏ"! Lý do rất thực dụng: vì Kafka dùng <code>mmap</code> ánh xạ các tệp chỉ mục của Active Segment vào RAM, việc nới kích thước tệp liên tục sau mỗi lần ghi chỉ mục rất tốn kém. Do đó khi mở một Active Segment mới, Kafka <strong>cấp phát trước (pre-allocate)</strong> tệp <code>.index</code> và <code>.timeindex</code> tới đúng ngưỡng <code>segment.index.bytes</code> (mặc định <strong>10 MiB</strong> = <code>10485760</code> byte) — <code>ls -lh</code> hiển thị kích thước logic đã cấp phát trước đó dù bên trong gần như toàn chỗ trống (chạy <code>du -h</code> mới thấy số block đĩa thật đang dùng). Ngay khi Active Segment đóng lại (roll sang segment mới), Kafka tự <strong>cắt gọn (truncate)</strong> <code>.index</code> và <code>.timeindex</code> về đúng phần đã ghi — nhỏ hơn nhiều so với <code>.log</code>, tuỳ kích thước batch và <code>index.interval.bytes</code>.</p></div>

<p>Trong tệp Docker Compose (hoặc <code>server.properties</code> của broker), bạn khoá cứng JVM Heap nhỏ qua biến <code>KAFKA_HEAP_OPTS</code> để nhân hệ điều hành giữ phần lớn RAM cho Page Cache, đồng thời gắn volume riêng cho thư mục dữ liệu log (đối chiếu tên service/container và <code>KAFKA_LOG_DIRS</code> theo tệp <code>docker-compose.yml</code> của bạn):</p>

<pre><code class="language-yaml"><span class="tok-comment"># Trích cấu hình lưu trữ &amp; bộ nhớ cho broker Apache Kafka 4.4.0 (không chạy trong bài)</span>
services:
  kafka:
    image: apache/kafka:4.4.0
    environment:
      <span class="tok-comment"># Máy production 32-64 GB RAM: giữ Heap nhỏ (vd -Xms6g -Xmx6g); máy laptop học: -Xms512m -Xmx512m</span>
      KAFKA_HEAP_OPTS: "-Xms512m -Xmx512m"
      KAFKA_LOG_DIRS: "/var/lib/kafka/data"
      KAFKA_LOG_SEGMENT_BYTES: "1073741824"
      KAFKA_LOG_RETENTION_HOURS: "168"
      <span class="tok-comment"># Giới hạn theo MỖI PARTITION (10 GiB/partition; tổng cụm ≈ retention.bytes × số partition × RF + phần dư segment)</span>
      KAFKA_LOG_RETENTION_BYTES: "10737418240"
    volumes:
      - kafka_data:/var/lib/kafka/data</code></pre>

<p>Còn phía ứng dụng client bằng Node.js (KafkaJS / <code>@confluentinc/kafka-javascript</code>) hay Java / Spring Boot thì sao? Client <em>không</em> cần tự gọi <code>sendfile</code> — Zero-Copy và OS Page Cache hoạt động hoàn toàn tự động bên trong broker. Ở tầng Java NIO trong lõi broker Kafka, lời gọi Zero-Copy trông ngắn gọn như sau (truyền byte thẳng từ kênh tệp segment sang kênh socket mạng):</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ lời gọi Java NIO Zero-Copy mà lõi broker Kafka sử dụng (không chạy trong bài)</span>
try (FileChannel segmentChannel = FileChannel.open(segmentPath, StandardOpenOption.READ)) {
    long position = startBytePosition; <span class="tok-comment">// vị trí byte vừa tìm được qua 2 pha trên .index</span>
    long remaining = maxBytesToSend;
    while (remaining &gt; 0) {
        long transferred = segmentChannel.transferTo(position, remaining, clientSocketChannel);
        if (transferred &lt;= 0) break;
        position += transferred;
        remaining -= transferred;
    }
}</code></pre>

<h3>5. Tình huống thực tế, kịch bản sự cố và góc kẻ xấu</h3>
<p><strong>Quy mô vận hành thực tế (nguồn kỹ thuật chính thức):</strong></p>
<ul>
  <li><strong>Cloudflare (19/07/2022 — blog chính thức <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>):</strong> Cloudflare vận hành Apache Kafka trên production từ năm 2014 với <strong>14 cụm Kafka riêng (~330 node trải nhiều trung tâm dữ liệu)</strong>, chuyển hơn một nghìn tỉ tin nhắn giữa các dịch vụ trong tám năm. <em>(Suy luận của bài học — không phải phát biểu trực tiếp của Cloudflare: gánh nổi sản lượng đó trên phần cứng phổ thông chỉ khả thi nhờ thiết kế segment chỉ ghi nối, OS Page Cache và Zero-Copy, đồng thời cô lập hạn mức retention riêng cho từng cụm và từng topic.)</em></li>
</ul>

<div class="callout warn"><p><strong>Hai kịch bản sự cố lưu trữ kinh điển trên production (kịch bản giả định minh hoạ, không gán cho công ty có tên):</strong></p>
<ul>
  <li><strong>Kịch bản A — Đĩa broker chạm 100% trước khi hết 7 ngày vì <code>retention.bytes=-1</code>:</strong> Một topic để nguyên mặc định Kafka 4.x: <code>retention.ms=604800000</code> (7 ngày) và <code>retention.bytes=-1</code> (không giới hạn dung lượng). Một buổi chiều, vòng lặp thử lại bị lỗi ở một dịch vụ producer xả tải gấp 10 lần ngày thường. Vì các segment mới chưa đủ tuổi 7 ngày nên Kafka không xoá bất kỳ tệp nào cho tới khi ổ đĩa đầy 100% và các broker đồng loạt sập với lỗi <code>No space left on device</code>. <em>Cách phòng:</em> luôn đặt trần cứng <code>retention.bytes</code> tính theo dung lượng ổ đĩa — nhớ kỹ <strong><code>retention.bytes</code> là giới hạn cho MỖI PARTITION chứ không phải cả topic</strong>, nên dung lượng topic trên cụm xấp xỉ <code>retention.bytes × số partition × replication.factor</code> cộng phần dư vì Kafka chỉ xoá nguyên segment (vd <code>10 GiB × 3 partition × RF 3 ≈ 90 GiB</code>, chưa tính phần dư; tưởng nhầm là trần cả topic sẽ tính thiếu đĩa nhiều lần). Kết hợp cài cảnh báo đĩa ở mốc 70%–80% và tách <code>log.dirs</code> sang phân vùng đĩa riêng khỏi phân vùng hệ điều hành.</li>
  <li><strong>Kịch bản B — Chạy backfill lịch sử đẩy sạch dữ liệu nóng khỏi OS Page Cache:</strong> Một tác vụ phân tích bất ngờ chạy đọc lại (backfill) 5 ngày dữ liệu cũ đang nằm nguội trên đĩa với tốc độ tối đa. Luồng đọc nguội đó tràn vào OS Page Cache và đá văng toàn bộ segment nóng mà các consumer gửi thông báo thời gian thực đang đọc từ RAM. Kết quả: lag của dịch vụ thời gian thực tăng vọt và I/O đĩa bão hoà toàn broker. <em>Cách phòng:</em> áp hạn mức băng thông đọc (quota) theo client, chạy backfill ngoài giờ cao điểm, hoặc tách tải lịch sử sang cụm/tiered storage riêng.</li>
</ul></div>

<div class="note-ct"><p><strong>Liên hệ thực tế từ cuongthai.com:</strong> Đầy đĩa không phải chuyện xa vời chỉ có ở cụm Kafka lớn — ngày <strong>18/08/2026</strong>, một lần deploy của chính cuongthai.com đã chết giữa chừng với lỗi <code>no space left on device</code> khi đĩa VPS tụt còn <strong>1,8 GB</strong> lúc build Next.js. Cũng trên dự án này, bước build ảnh Docker đã được chuyển sang một máy build riêng vì build ngay trên VPS từng bị hệ điều hành giết do hết RAM (<code>exit 137</code>) khi build song song và cache build từng phình tới <strong>7,6 GB ngay trên chính đĩa chứa PostgreSQL</strong>; hệ thống cũng có <strong>job dọn đĩa VPS chạy theo lịch hằng tuần (GitHub Actions cron)</strong> — lá chắn sau lần đĩa đầy. Trên broker Kafka, để mặc <code>retention.bytes=-1</code> hay đặt chung ổ đĩa giữa log hệ thống và <code>log.dirs</code> chính là lặp lại đúng nguy cơ đầy đĩa đó — chỉ khác là đĩa sẽ đầy nhanh hơn gấp nhiều lần.</p></div>

<p><strong>Nếu… thì sao?</strong></p>
<ul>
  <li><strong>Nếu tệp <code>.index</code> hoặc <code>.timeindex</code> bị hỏng hay lỡ mất sau một cú sập đột ngột thì sao?</strong> Dữ liệu gốc nằm trọn trong tệp <code>.log</code>. Khi khởi động lại, broker Kafka phát hiện chỉ mục bị thiếu hoặc hỏng và tự quét tệp <code>.log</code> để dựng lại <code>.index</code> — không mất bản ghi đã commit, nhưng thời gian khởi động broker sẽ kéo dài đáng kể.</li>
  <li><strong>Nếu hạ <code>retention.ms</code> xuống 1 giờ thì Active Segment có bị xoá không?</strong> Trên topic đang ghi đều, Active Segment chưa bị xoá ngay vì bản ghi mới nhất bên trong nó còn mới (chưa quá 1 giờ) — chỉ các segment đã đóng có bản ghi mới nhất quá 1 giờ bị gỡ bỏ. Tuy nhiên, nếu topic ngừng ghi và im lặng quá <code>retention.ms</code> dưới <code>cleanup.policy=delete</code>, dữ liệu trong Active Segment (không rỗng) vẫn sẽ bị broker tự roll sang một Active Segment mới rồi xoá segment quá hạn đó. (Chỉ chế độ nén theo khoá <code>cleanup.policy=compact</code> mới là thứ không đụng vào Active Segment — xem <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>.)</li>
  <li><strong>Nếu công ty dùng đĩa cơ HDD giá rẻ thay vì SSD NVMe cho Kafka thì có chạy được không?</strong> Nhờ bản chất ghi/đọc tuần tự và phục vụ consumer nóng từ OS Page Cache, cụm HDD cấu hình tốt vẫn cho thông lượng tuần tự cao khi máy có nhiều RAM. Tuy nhiên khi nhiều partition ghi đồng thời hoặc nhiều consumer tụt hậu đọc lệch vị trí làm phát sinh I/O ngẫu nhiên, SSD/NVMe giúp cắt mạnh độ trễ đuôi (tail latency).</li>
</ul>

<p><strong>Góc kẻ xấu — Tấn công làm đầy đĩa (Disk Exhaustion DoS) và cạn tài nguyên File Descriptor:</strong></p>
<ul>
  <li><strong>Bơm tràn ổ đĩa (Disk-fill DoS):</strong> Nếu một tài khoản dịch vụ bị lộ quyền ghi vào topic đang để mặc định <code>retention.bytes=-1</code> và không có quota, kẻ xấu có thể xả liên tục bản ghi kích thước lớn làm đầy 100% ổ đĩa broker, đánh sập cả những dịch vụ nghiệp vụ khác dùng chung cụm.</li>
  <li><strong>Bão segment làm cạn File Descriptor:</strong> Nếu quên tắt <code>auto.create.topics.enable=true</code> hoặc kẻ xấu chiếm được quyền <code>Create</code> / <code>AlterConfigs</code> tạo hàng nghìn topic rác hay hạ <code>segment.bytes</code> siêu nhỏ, broker sẽ sớm đụng trần số tệp mở (<code>EMFILE</code>) và <code>vm.max_map_count</code>.</li>
  <li><strong>Cách phòng:</strong> Tắt cứng <code>auto.create.topics.enable=false</code> trên production, bắt buộc đặt trần <code>retention.bytes</code> cùng giới hạn kích thước bản ghi tối đa trên từng topic, cài <strong>client byte-rate quota</strong> theo từng tài khoản, khoá quyền tạo/sửa topic bằng ACL chỉ dành cho pipeline GitOps (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), và đặt cảnh báo dung lượng đĩa + chỉ số <code>LogSize</code> theo từng topic (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Chia RAM chuẩn giữa JVM Heap và OS Page Cache:</strong> Đội hạ tầng khoá cứng JVM Heap ở mức nhỏ cố định (thường 4–6 GB kể cả trên máy chủ 32–64 GB RAM) và để toàn bộ phần RAM còn lại cho OS Page Cache, theo dõi tỉ lệ đọc từ đĩa vật lý và độ trễ I/O trên Grafana (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
  <li><strong>Áp trần kép <code>retention.ms</code> VÀ <code>retention.bytes</code> bằng GitOps/Terraform:</strong> Mỗi pull request tạo topic đều phải ghi rõ chủ sở hữu và bảng ước lượng dung lượng đĩa cho cả topic (<code>thông lượng MB/s của cả topic × thời gian giữ × replication.factor</code> cộng biên dự phòng), rồi quy đổi ra trần <code>retention.bytes</code> <strong>cho mỗi partition</strong> (vì tổng đĩa topic trên cụm ≈ <code>retention.bytes × số partition × replication.factor</code> cộng phần dư do chỉ xoá nguyên segment — vd <code>10 GiB × 3 partition × RF 3 ≈ 90 GiB</code> chưa tính phần dư), đồng thời tự động chặn cấu hình <code>retention.bytes=-1</code> trên các topic có nguy cơ bùng nổ lưu lượng.</li>
  <li><strong>Tách ổ đĩa dữ liệu (<code>log.dirs</code>) và mở rộng trần hệ điều hành:</strong> Luôn gắn ổ đĩa/volume riêng cho <code>log.dirs</code> (tách khỏi phân vùng gốc <code>/</code> của hệ điều hành và log ứng dụng broker), đồng thời nâng giới hạn tệp mở (<code>LimitNOFILE</code> / <code>ulimit -n</code>) và <code>vm.max_map_count</code> trên Linux trước khi vận hành production (xem thêm chẩn đoán đĩa và file descriptor ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-4-dia-io">Hệ điều hành 2.4</a>).</li>
  <li><strong>Runbook ứng cứu đĩa đầy — TUYỆT ĐỐI không <code>rm -rf</code> tệp <code>.log</code> bằng tay:</strong> Xoá thẳng tệp segment trên đĩa khi broker đang chạy sẽ làm lệch siêu dữ liệu và khiến broker sập. Quy trình chuẩn là hạ tạm <code>retention.ms</code> hoặc <code>retention.bytes</code> qua <code>kafka-configs.sh</code> để chính Kafka dọn sạch segment cũ, hoặc mở rộng volume và dời bớt partition sang broker mới (<a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>).</li>
  <li><strong>Kết hợp nén theo lô và tính dư CPU khi bật TLS:</strong> Bật nén lô ở producer (<code>lz4</code> hoặc <code>zstd</code>, <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>) để giảm mạnh dung lượng đĩa lẫn lượng RAM Page Cache bị chiếm, đồng thời dự phòng thêm CPU cho broker khi bật mã hoá TLS vì đường user-space TLS không còn tận dụng được <code>sendfile</code> zero-copy thuần.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Kafka lưu dữ liệu trên RAM hay trên đĩa? Bên trong ổ đĩa, một partition trông như thế nào?"</strong><br>
  <em>Trả lời mẫu:</em> Kafka lưu bền mọi bản ghi xuống đĩa trong một thư mục có tên <code>&lt;topic&gt;-&lt;partition&gt;</code>, cắt thành nhiều <strong>phân đoạn (log segment — <code>.log</code>)</strong> đặt tên theo base offset 20 chữ số, mỗi segment đi kèm cặp chỉ mục thưa <code>.index</code> và <code>.timeindex</code>. Tuy nhiên dữ liệu vừa ghi nằm nóng sẵn trong <strong>OS Page Cache</strong> trên RAM, nên các consumer thời gian thực thường đọc thẳng từ RAM mà không phải đọc đĩa vật lý.<br>
  <em>Hỏi xoáy "vì sao":</em> "Sao Kafka không giữ hết trong JVM RAM cho nhanh?" — Đĩa rẻ hơn rất nhiều để lưu lịch sử nhiều ngày phục vụ đọc lại (replay), còn giao cache cho OS Page Cache giúp tránh GC pause lớn của JVM và giữ ấm cache ngay cả khi khởi động lại broker.<br>
  <em>Lỗi hay gặp:</em> Nói Kafka là "broker lưu trên RAM", hoặc tưởng cả một partition nằm dồn trong một tệp duy nhất rồi bị cắt bớt từ đầu tệp.</li>

  <li><strong>Fresher / 1 năm — "Vì sao Kafka phải cắt partition thành nhiều segment thay vì một tệp, và làm sao nó tìm một offset bất kỳ nhanh mà không quét từ offset 0?"</strong><br>
  <em>Trả lời mẫu:</em> Cắt thành nhiều segment (mặc định <code>segment.bytes=1073741824</code> = 1 GiB) giúp xoá dữ liệu hết hạn chỉ là thao tác <strong><code>unlink()</code> nguyên tệp tốn O(1)</strong> thay vì phải viết lại hàng gigabyte dữ liệu. Khi cần tìm một offset bất kỳ, Kafka tìm kiếm nhị phân 2 pha: pha 1 chọn segment có <code>baseOffset &lt;= targetOffset</code> lớn nhất, pha 2 tìm nhị phân trong tệp chỉ mục thưa <code>.index</code> (được <code>mmap</code> sẵn trong RAM) để nhảy tới vị trí byte đầu của <strong>Record Batch</strong> gần nhất trong <code>.log</code>, rồi quét tuần tự qua vài batch là trúng.<br>
  <em>Hỏi xoáy "vì sao":</em> "Sao <code>.index</code> lại đánh chỉ mục thưa chứ không đánh dấu từng bản ghi một?" — Đánh dấu mọi bản ghi sẽ làm tệp <code>.index</code> phình to tốn RAM; chỉ mục thưa trỏ theo Record Batch giữ tệp <code>.index</code> siêu nhỏ sau khi đóng segment (cắt gọn từ mức cấp phát trước 10 MiB) trong khi đoạn quét cuối trong <code>.log</code> chỉ tốn vài batch.<br>
  <em>Lỗi hay gặp:</em> Đoán rằng Kafka dựng cây B-Tree cho mọi offset, hoặc quên mất <code>.index</code> lưu <em>offset tương đối (relative offset)</em> trỏ tới đầu Record Batch chứ không phải offset 64-bit tuyệt đối.</li>

  <li><strong>1–2 năm — "Tại sao Kafka lưu xuống đĩa mà vẫn đạt thông lượng rất cao? Hãy kể ít nhất 3 cơ chế."</strong><br>
  <em>Trả lời mẫu:</em> (1) <strong>Ghi nối tuần tự kết hợp gom lô</strong> tránh nhảy đầu đọc ngẫu nhiên và giảm mạnh số lần syscall; (2) <strong>OS Page Cache</strong> giúp cả ghi và đọc dữ liệu nóng chạy ở tốc độ RAM mà không tốn overhead hay GC pause của JVM Heap; (3) <strong>Zero-Copy (<code>sendfile</code> / <code>FileChannel.transferTo()</code>)</strong> đẩy byte thẳng từ Page Cache ra card mạng với 0 lần CPU copy vào JVM; và (4) <strong>Dựa vào nhân bản ISR qua nhiều máy thay vì ép <code>fsync()</code> từng bản ghi</strong> giúp không bị tắc ở bước xả phần cứng đĩa.<br>
  <em>Hỏi xoáy "vì sao":</em> "Không gọi <code>fsync()</code> từng bản ghi thế thì có bị mất dữ liệu không?" — Nếu chỉ chạy 1 broker (<code>RF=1</code>) thì rất dễ mất khi mất điện; ngay cả trên cụm nhiều máy, bản ghi chưa <code>fsync</code> vẫn có thể mất nếu mọi bản sao giữ nó cùng mất điện trước khi OS kịp xả writeback. Dùng <code>RF=3, min.insync.replicas=2, acks=all</code> kết hợp cấu hình <code>broker.rack</code> qua nhiều rack/AZ giúp rải bản sao sang các miền cấp điện độc lập để rủi ro cùng mất điện cực kỳ thấp.<br>
  <em>Lỗi hay gặp:</em> Chỉ nhớ đúng một ý "ghi tuần tự" mà bỏ sót OS Page Cache, Zero-Copy và sự đánh đổi giữa nhân bản ISR với <code>fsync()</code>.</li>

  <li><strong>3+ năm / Senior — "Máy chủ broker Kafka có 64 GB RAM: bạn cấp bao nhiêu cho JVM Heap (<code>-Xmx</code>)? Và khi bật mã hoá TLS trên production thì Zero-Copy có còn giữ nguyên tác dụng không?"</strong><br>
  <em>Trả lời mẫu:</em> Giữ JVM Heap nhỏ cố định — thường chỉ khoảng <strong>4–6 GB</strong> — và để phần lớn RAM còn lại (~55+ GB) cho <strong>OS Page Cache</strong> để consumer bám sát đọc từ RAM và broker tránh bị GC pause dài gây thu hẹp ISR. Về TLS: Apache Kafka mã hoá TLS ở tầng User Space trong Java, buộc phải kéo dữ liệu từ Page Cache vào không gian ứng dụng để mã hoá trước khi gửi ra socket, nên <strong>bật TLS thì mất <code>sendfile</code> zero-copy</strong> và cần cấp dư CPU hơn cho broker.<br>
  <em>Hỏi xoáy "vì sao":</em> "Nếu ổ đĩa broker chạm 95% trong lúc tải tăng vọt, thao tác xử lý an toàn đầu tiên là gì?" — Tuyệt đối không vào thư mục <code>log.dirs</code> bấm <code>rm</code> tệp <code>.log</code> bằng tay; hãy dùng <code>kafka-configs.sh</code> hạ tạm <code>retention.ms</code> / <code>retention.bytes</code> để chính Kafka gỡ sạch các segment hết hạn đúng quy trình.<br>
  <em>Lỗi hay gặp:</em> Cấp <code>-Xmx48g</code> theo quán tính "cho Java nhiều RAM cho khoẻ", hoặc khẳng định Zero-Copy vẫn hoạt động y nguyên khi bật TLS.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/kafka-1-4-luu-tru/01-mo-phong-segment-va-index.mjs</code> để quan sát 3 segment (9 tệp) và tra cứu 2 pha cho <code>offset=87</code>. Tiếp theo, tái hiện ngay bẫy đặt <code>segment.bytes</code> quá nhỏ: <code>SEGMENT_BYTES=512 node chay/kafka-1-4-luu-tru/01-mo-phong-segment-va-index.mjs</code>. Quan sát số tệp bùng nổ từ <code>9</code> lên <code>72</code> tệp (24 segment), và thấy khi giữ 2 segment cuối thì <code>Log-Start-Offset</code> nhảy lên <code>110</code> khiến cả <code>offset=87</code> cũng bị xoá mất.</li>
    <li>Chạy <code>node chay/kafka-1-4-luu-tru/02-mo-phong-tuan-tu-va-fsync.mjs</code> trên chính ổ đĩa máy bạn. Ghi lại tỉ lệ chênh lệch đo được trên máy mình giữa ghi nối tuần tự theo lô 16 KiB, ghi ngẫu nhiên 1 KiB, Page Cache (0 <code>fsync</code>) và ép <code>fsync()</code> sau từng bản ghi.</li>
    <li>Chạy <code>node chay/kafka-1-4-luu-tru/03-mo-phong-page-cache-va-zero-copy.mjs</code>, rồi thử kịch bản RAM và số lượt Fetch mới: <code>FETCH_REQUESTS=250 BAD_HEAP_GB=24 GOOD_HEAP_GB=6 node chay/kafka-1-4-luu-tru/03-mo-phong-page-cache-va-zero-copy.mjs</code>. So sánh tổng lượt Page Cache HIT vs. Disk MISS và số lần copy dữ liệu trên 250 lượt Fetch.</li>
    <li><em>Tuỳ chọn (nếu máy bạn đang bật container Kafka 4.4.0 1 node của Bài 0.2):</em> kiểm tên container (<code>kafka</code> ở Bài 0.2) và <code>log.dirs</code> (<code>/var/lib/kafka/data</code>), tạo một topic mới để thử trước (vd <code>labflow.storage-lab</code>, không trùng <code>labflow.bookings</code> đã tạo ở Bài 0.2) với <code>--replication-factor 1 --config retention.bytes=10485760</code> (10 MiB mỗi partition) rồi mới chạy <code>docker exec -it kafka ls -lh /var/lib/kafka/data/labflow.storage-lab-0/</code>. Quan sát bộ ba tệp 20 chữ số <code>.log</code>, <code>.index</code>, <code>.timeindex</code> — và đừng giật mình khi thấy <code>.index</code>/<code>.timeindex</code> của Active Segment hiện <code>10M</code> vì Kafka cấp phát trước theo <code>segment.index.bytes</code> (mặc định 10 MiB) và sẽ cắt gọn về đúng phần đã ghi khi đóng segment.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Ở Demo 1 với <code>SEGMENT_BYTES=512</code>, bạn thấy <code>24</code> segment (<code>72</code> tệp thật) và <code>Log-Start-Offset mới : 110</code> (cùng <code>offset 87</code> báo <code>KHÔNG CÒN</code>); ở Demo 2 bạn tự kiểm chứng trên máy mình rằng ép <code>fsync()</code> từng bản ghi chậm hơn rõ rệt so với ghi Page Cache (và ghi tuần tự theo lô 16 KiB nhanh hơn ghi lẻ ngẫu nhiên); và ở Demo 3 với <code>FETCH_REQUESTS=250 BAD_HEAP_GB=24 GOOD_HEAP_GB=6</code>, bạn thấy lượt HIT tăng từ <code>250/750 (33.3%)</code> lên <code>500/750 (66.7%)</code> trong khi bảng lý thuyết Zero-Copy cắt tổng số lần copy từ <code>1000</code> xuống <code>500</code> và số lần CPU copy từ <code>500</code> về <code>0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Log Segment — <code>.log</code> (Phân đoạn nhật ký)</span><span class="v">Tệp con kích thước cố định của một partition lưu các <strong>Record Batch</strong> (mặc định <code>segment.bytes=1073741824</code> = 1 GiB), đặt tên theo base offset 20 chữ số để xoá cũ tốn O(1).</span></div>
  <div class="kv"><span class="k">Active Segment (Phân đoạn đang mở)</span><span class="v">Segment cuối cùng của partition — phân đoạn duy nhất đang nhận lượt ghi nối. Khi topic đang ghi đều nó chưa bị xoá vì bản ghi mới nhất còn mới; nếu im quá <code>retention.ms</code> với <code>cleanup.policy=delete</code>, broker tự roll sang segment mới rồi xoá (chỉ compaction mới không đụng active segment).</span></div>
  <div class="kv"><span class="k">Sparse Index — <code>.index</code> / <code>.timeindex</code> (Chỉ mục thưa)</span><span class="v">Tệp chỉ mục được <code>mmap</code> vào RAM ánh xạ offset tương đối (hoặc timestamp) tới vị trí <strong>Record Batch</strong> sau mỗi khoảng byte; cấp phát trước 10 MiB (<code>segment.index.bytes</code>) khi đang mở và cắt gọn về kích thước thật khi đóng segment.</span></div>
  <div class="kv"><span class="k">Sequential I/O (Ghi/đọc tuần tự)</span><span class="v">Ghi nối và đọc liên tiếp các byte ở đuôi tệp — thuận lợi cho gom lô (giảm mạnh syscall), tránh nhảy đầu đọc trên đĩa vật lý và tận dụng cơ chế read-ahead của OS.</span></div>
  <div class="kv"><span class="k">OS Page Cache (Bộ nhớ đệm trang của hệ điều hành)</span><span class="v">Vùng RAM do nhân OS quản lý để đệm dữ liệu tệp; Kafka dựa vào nó thay vì JVM Heap lớn để consumer bám sát đọc từ RAM và khởi động lại broker không mất cache.</span></div>
  <div class="kv"><span class="k">Zero-Copy — <code>sendfile</code> / <code>transferTo</code> (Sao chép không chạm CPU)</span><span class="v">Cơ chế đẩy dữ liệu thẳng từ Kernel Page Cache ra card mạng qua DMA với 0 lần CPU copy vào JVM Heap (lưu ý: bật TLS trong Apache Kafka làm mất tối ưu này).</span></div>
  <div class="kv"><span class="k">Retention — <code>retention.ms</code> / <code>retention.bytes</code> (Hạn lưu trữ)</span><span class="v">Giới hạn thời gian (mặc định 7 ngày) và dung lượng <strong>cho mỗi partition</strong> (mặc định <code>-1</code>, không giới hạn) quyết định lúc nào segment quá hạn bị <code>unlink()</code> dưới <code>cleanup.policy=delete</code> (tự roll active segment nếu topic im quá hạn); tổng dung lượng đĩa của topic trên cụm ≈ <code>retention.bytes × số partition × replication.factor</code> cộng phần dư vì chỉ xoá nguyên segment.</span></div>
  <div class="kv"><span class="k">File Descriptor / <code>vm.max_map_count</code> (Trần tệp mở &amp; ánh xạ bộ nhớ)</span><span class="v">Giới hạn của hệ điều hành về số tệp mở và vùng <code>mmap</code> của một tiến trình — rất dễ bị vỡ nếu đặt <code>segment.bytes</code> quá nhỏ trên nhiều partition.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mỗi thư mục partition (<code>&lt;topic&gt;-&lt;partition&gt;</code>) cắt nhật ký các <strong>Record Batch</strong> thành nhiều <strong>segment</strong> (mặc định <code>segment.bytes=1073741824</code> = 1 GiB) đặt tên theo base offset 20 chữ số; chỉ <strong>Active Segment</strong> cuối nhận ghi, còn các segment quá hạn bị gỡ trong O(1) bằng <code>unlink()</code> (nếu topic im quá <code>retention.ms</code> dưới <code>cleanup.policy=delete</code>, broker tự roll active segment rồi xoá).</li>
  <li>Mỗi tệp <code>.log</code> đi kèm cặp <strong>chỉ mục thưa</strong> <code>.index</code> (relative offset → vị trí byte Record Batch) và <code>.timeindex</code> (timestamp → relative offset) được <code>mmap</code> trong RAM — cấp phát trước theo <code>segment.index.bytes</code> (10 MiB) lúc đang mở và cắt về kích thước thật khi đóng segment — giúp tra cứu mọi offset bằng tìm kiếm nhị phân 2 pha cộng quét ngắn vài batch.</li>
  <li><strong>Gom lô + ghi tuần tự</strong> cắt mạnh số syscall (nhanh hơn 11,2 lần ghi lẻ ngẫu nhiên trong Demo 2 chạy ở Page Cache, nơi tuần tự và ngẫu nhiên cùng 8.000 syscall chỉ lệch 1,1 lần vì <code>0 fsync</code> chưa chạm đĩa), và Kafka cố ý không ép <code>fsync()</code> từng bản ghi (Demo 2 minh hoạ mức chậm nặng ở tầng I/O tệp, càng khuếch đại bởi <code>F_FULLFSYNC</code> trên macOS), mà bảo đảm độ bền bằng <strong>nhân bản ISR qua nhiều broker</strong> kèm <code>broker.rack</code>.</li>
  <li>Kafka giữ <strong>JVM Heap nhỏ (4–6 GB)</strong> và nhường phần lớn RAM cho <strong>OS Page Cache</strong> — tránh cache trùng, tránh dừng hình GC gây thu hẹp ISR, giữ ấm cache khi khởi động lại cuốn chiếu, và phục vụ consumer bám sát thẳng từ RAM.</li>
  <li><strong>Zero-Copy (<code>FileChannel.transferTo()</code> / <code>sendfile</code>)</strong> chuyển byte thẳng từ Page Cache ra card mạng với 0 lần CPU copy vào JVM — lưu ý bật TLS trong Apache Kafka làm mất zero-copy nên cần tính thêm CPU cho broker.</li>
  <li>Trên production, luôn đặt trần kép <code>retention.ms</code> lẫn <code>retention.bytes</code> <strong>cho mỗi partition</strong> (nhớ tổng đĩa trên cụm ≈ <code>retention.bytes × số partition × replication.factor</code> cộng phần dư do chỉ xoá nguyên segment, không thả <code>-1</code> vô kiểm soát), tách <code>log.dirs</code> ra đĩa riêng và tuyệt đối không <code>rm</code> tay tệp <code>.log</code>. Bước tiếp theo: tổng hợp toàn bộ Chương 1 trong <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">Bài 1.5 — Lab Chương 1 &amp; Mốc dự án 1</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Tài liệu gốc gồm phần Design (Persistence, OS Page Cache, Zero-Copy sendfile) và bảng tham số cấu hình broker/topic của Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Confluent — Giới thiệu Apache Kafka</span><span class="lc-sub">Trang giới thiệu tổng quan về kiến trúc cốt lõi của Apache Kafka: topic, partition, mô hình nhật ký phân tán (commit log), broker, nhân bản và lưu trữ.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Cổng tài liệu học Apache Kafka</span><span class="lc-sub">Trang chủ học tập của Confluent tập hợp khoá học miễn phí, bài viết kiến trúc và hướng dẫn thực hành về lõi Kafka và vận hành.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare (2022): 1 nghìn tỉ tin nhắn trên Kafka</span><span class="lc-sub">Bối cảnh vận hành production thật: 14 cụm Kafka (~330 node qua nhiều trung tâm dữ liệu) chạy liên tục từ năm 2014.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — 🧪 Lab 1: Audit LabFlow's Core Cluster & Project Milestone 1|||1.5 — 🧪 Lab 1: Kiểm toán cụm lõi LabFlow & Mốc dự án 1",
      slug: "kafka-1-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 1 (partition/offset, cụm 3 broker KRaft & leader epoch, nhân bản ISR/min.insync.replicas, lưu trữ segment/index/Page Cache) kèm hướng dẫn tự viết Mini-Log lưu đĩa hoàn thành Mốc dự án 1.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5 · Chapter 1 Lab &amp; Project Milestone 1</span>
<h2>Lab 1: Audit LabFlow's Core Kafka Cluster — and Build Your Persistent Mini-Log (Milestone 1)</h2>
<p class="lead">Knowing what a partition, KRaft quorum, ISR, and log segment are separately is only half the battle — production incidents happen where those four layers collide. In this hands-on capstone lab for Chapter 1, you take a real architecture audit ticket (<strong>Ticket LF-101</strong>) on <strong>LabFlow</strong>, fix all four failing core layers in a runnable Node.js simulation backed by real segment files on disk, and build your own persistent partitioned Mini-Log to complete <strong>Project Milestone 1</strong> for your registered capstone theme.</p>

<div class="callout ok"><p>↪ Previously covered in <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2</a> (Streams), <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4</a> (Cluster), <a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Redis 11.1</a> / <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3</a> (replication), and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-2-fsync">Operating Systems 9.3</a> / <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Redis 9.4</a> (OS buffering, <code>fsync</code>, and append-only logs).</p></div>
<p>This lab weaves together all four Chapter 1 lessons — <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">1.1 Topics, partitions &amp; offsets</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">1.2 Brokers, clusters &amp; KRaft</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">1.3 Replication &amp; ISR</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">1.4 Disk storage &amp; Page Cache</a> — into one end-to-end engineering ticket and your first hands-on storage milestone.</p>

<h3>1. Scenario &amp; real-world ticket (Ticket LF-101)</h3>
<p>Picture your first week upgrading <strong>LabFlow</strong> (lab room booking, equipment checkout, IoT sensors, and notifications) from the single-node local Docker Compose you built in <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a> to a pre-production <strong>3-broker Apache Kafka 4.4.0 (KRaft)</strong> cluster. A teammate rushed the initial configuration before a load test, and four core-layer defects exploded at once:</p>
<ul>
  <li><strong>Layer 1.1 — Broken ordering &amp; corrupted offset axis:</strong> Booking lifecycle events (<code>BOOKING_CREATED</code> → <code>ROOM_LOCKED</code> → <code>BOOKING_CONFIRMED</code>) were sent with <code>key = null</code>, someone doubled partitions from <code>3</code> to <code>6</code> mid-stream, and their custom log simulator mistakenly reset remaining offsets back to <code>0</code> after retention deleted old records — producing a negative lag (<code>lag = -3</code>)!</li>
  <li><strong>Layer 1.2 — Fragile KRaft quorum, Leader Skew &amp; missing fencing in the simulator:</strong> The cluster was given an <em>even</em> count of <code>2</code> KRaft controllers (zero fault tolerance!), all <code>3</code> partition leaders piled onto Broker 1 (<code>B1</code> taking 100% of writes while <code>B2</code> and <code>B3</code> sit idle), and the simulator's mock switch <code>fenceStaleLeaderEpoch</code> was left <code>false</code> to illustrate <em>what would happen if fencing did not exist</em>. <strong>Important distinction:</strong> real Apache Kafka has <em>no</em> configuration flag to turn leader-epoch fencing off — it is always built in via two layers: a stale <strong>Produce</strong> request to a former leader is rejected with <code>NOT_LEADER_OR_FOLLOWER</code> (or cannot commit under <code>acks=all</code> because an isolated old leader lacks ISR quorum), while <strong>Fetch/replication</strong> carrying an older <code>leaderEpoch</code> is rejected with <code>FENCED_LEADER_EPOCH</code>.</li>
  <li><strong>Layer 1.3 — Silent data loss &amp; log truncation:</strong> Although <code>replication.factor = 3</code>, the topic kept <code>min.insync.replicas = 1</code>, the producer used <code>acks = 1</code>, and <code>unclean.leader.election.enable</code> was set to <code>true</code>. When the leader crashed, <code>3/5</code> ACKed booking records vanished forever (and even if you switched to <code>acks = all</code> while leaving <code>min.insync.replicas = 1</code>, once followers drop out and ISR shrinks to the lone leader, that leader still ACKs writes that die with it). Worse, when both ISR brokers went down, a stale replica was promoted and truncated <code>4</code> committed records.</li>
  <li><strong>Layer 1.4 — File-descriptor explosion, unbounded disk, forced <code>fsync</code> &amp; starved Page Cache:</strong> Someone shrank <code>segment.bytes</code> to a tiny value (creating <code>36</code> files for just <code>36</code> records), left <code>retention.bytes = -1</code> (unbounded disk growth), forced per-record <code>fsync()</code> instead of relying on ISR replication, and gave <code>28 GiB</code> of a <code>32 GiB</code> broker host to JVM Heap — leaving only <code>4 GiB</code> for the OS Page Cache.</li>
</ul>

<p>Think of this ticket like inspecting a three-branch university archive vault before finals week: every booking folder must stay in one numbered binder so pages never shuffle out of order (partition + key + monotonic offset), the three vault branches need an odd-numbered committee of three managers and balanced desk assignments so one manager is not buried (3 KRaft controllers + balanced preferred leaders + stamped epoch seal), every critical receipt must be carbon-copied into at least two synchronized vaults before handing the student a confirmation slip (<code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>acks=all</code> + no unclean promotion), and binders must be reasonably thick, capped by shelf budget, and kept warm on the front reading desk rather than locked inside a bloated back office (sensible <code>segment.bytes</code> + per-partition <code>retention.bytes</code> + lean JVM Heap leaving room for OS Page Cache).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1 (1.1)</span><span class="lz-t">Partitions &amp; Offsets</span><span class="lz-d">Attach <code>bookingId</code> as key, freeze partition count mid-stream, and advance <code>logStartOffset</code> without resetting offsets on retention.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2 (1.2)</span><span class="lz-t">3-Broker KRaft</span><span class="lz-d">Switch to <code>3</code> KRaft controllers (quorum 2, tolerates 1 failure), spread leaders across <code>B1/B2/B3</code>, and turn on the simulator's built-in <code>leaderEpoch</code> fencing check.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3 (1.3)</span><span class="lz-t">ISR &amp; Durability</span><span class="lz-d">Configure <code>RF=3</code>, <code>min.insync.replicas=2</code>, <code>acks=all</code>, and <code>unclean.leader.election.enable=false</code> so maintenance works and 0 ACKed records die.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4 + M1</span><span class="lz-t">Disk Log &amp; Milestone 1</span><span class="lz-d">Fix <code>segment.bytes</code>, bounded retention, Page Cache budget, then build &amp; verify your persistent disk Mini-Log for Milestone 1.</span></div>
</div>

<p><strong>Five numbered requirements to complete:</strong></p>
<ol>
  <li><strong>Requirement 1 (Partitioned Log &amp; Offset Axis — 2.0 pts):</strong> Fix <code>LOG_CONFIG</code> in the starter script so <code>0/6</code> bookings split across partitions, <code>0</code> out-of-order violations occur when partitions are read concurrently, and retention deletion advances <code>logStartOffset</code> from <code>0</code> to <code>3</code> while keeping <code>LEO = 6</code> and <code>lag = 0</code>.</li>
  <li><strong>Requirement 2 (3-Broker Cluster, KRaft Quorum &amp; Epoch Fencing — 2.0 pts):</strong> Fix <code>CLUSTER_CONFIG</code> to use an odd KRaft controller count with fault tolerance ≥ <code>1</code>, balance writes evenly across <code>B1 = 6 / B2 = 6 / B3 = 6</code>, and set the simulator flag <code>fenceStaleLeaderEpoch: true</code> (modeling Kafka's always-on fencing) so <code>2/2</code> stale-leader attempts are rejected.</li>
  <li><strong>Requirement 3 (Replication, ISR &amp; Unclean Election — 2.0 pts):</strong> Fix <code>DURABILITY_CONFIG</code> so a 1-broker maintenance stop STILL accepts <code>4/4</code> writes, a sudden leader crash loses <code>0/5</code> ACKed records, and a dual-ISR outage causes <code>0</code> unclean promotions and <code>0</code> committed log truncations.</li>
  <li><strong>Requirement 4 (Disk Segments, Retention Cap, <code>fsync</code> &amp; Page Cache — 2.0 pts):</strong> Fix <code>STORAGE_CONFIG</code> so the real temporary files written in <code>tmp/kafka-1-5-lab/</code> roll cleanly into <code>2..6</code> segments (instead of <code>18</code>), offset <code>27</code> is located via 2-phase binary search, per-partition retention is bounded (<code>&gt; 0</code>), forced per-record <code>fsync</code> count is <code>0</code>, and JVM Heap leaves enough OS Page Cache for the <code>12 GiB</code> hot working set.</li>
  <li><strong>Requirement 5 (Project Milestone 1 — Persistent Mini-Log &amp; Cluster Spec — 2.0 pts):</strong> Build (or adapt) a real disk-backed partitioned Mini-Log for your registered capstone theme with <code>.log</code> + sparse <code>.index</code> segments, crash-restart recovery, and 2-phase lookup, plus commit <code>docs/milestone-1-core-spec.md</code> and real CLI verification proof against your local Kafka 4.4.0 stack.</li>
</ol>

<h3>2. Starter code — run now to see all 4 FAIL checks</h3>
<p>First, save the complete starter script below as <code>chay/kafka-1-5-lab/01-khoi-dau-lab-1.mjs</code> (or <code>01-khoi-dau-lab-1.mjs</code> in any working folder) and run it with plain Node.js (Node 22+, zero npm packages required). This is a pure Node.js <strong>simulation</strong> of Kafka's Chapter 1 internals that also writes and cleans up genuine segment <code>.log</code> and <code>.index</code> files inside <code>tmp/kafka-1-5-lab/starter/</code> so you can inspect every concrete failure count immediately.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-1-5-lab/01-khoi-dau-lab-1.mjs</span>
<span class="tok-comment">// Pure Node.js SIMULATION — not real Apache Kafka.</span>
<span class="tok-comment">// Context: Ticket LF-101 — Audit all 4 Chapter 1 core layers for LabFlow (1.1 -&gt; 1.4).</span>
<span class="tok-comment">// Edit only the 4 TODO blocks (LOG_CONFIG, CLUSTER_CONFIG, DURABILITY_CONFIG, STORAGE_CONFIG)</span>
<span class="tok-comment">// until all 4 checks print PASS (8.0/8.0 code points; plus 2.0 Milestone 1 points = 10.0).</span>

import fs from 'node:fs';
import path from 'node:path';

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// TODO 1 (Lesson 1.1 — Topic, Partition, Offset):</span>
<span class="tok-comment">// - Every step of one booking must land in the same partition: which field identifies the booking?</span>
<span class="tok-comment">// - What happens to key -&gt; partition mapping if the partition count changes mid-stream?</span>
<span class="tok-comment">// - After retention deletes old segments, may the surviving records be renumbered?</span>
<span class="tok-comment">// ============================================================================</span>
const LOG_CONFIG = {
  partitions: 3,
  partitionKey: null,
  resizeToMidStream: 6,
  resetOffsetOnRetention: true,
};

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// TODO 2 (Lesson 1.2 — Broker, Cluster, KRaft Quorum &amp; Leader Epoch):</span>
<span class="tok-comment">// - How many controllers survive the loss of 1 node? Compute quorum = floor(N/2) + 1 first.</span>
<span class="tok-comment">// - Each broker must carry the same share of writes (no Leader Skew).</span>
<span class="tok-comment">// - A stale leader must be rejected (NOTE: real Kafka has NO toggle to disable this;</span>
<span class="tok-comment">//   fencing is always on — Produce to a stale leader gets NOT_LEADER_OR_FOLLOWER</span>
<span class="tok-comment">//   or cannot commit without ISR under acks=all, while stale Fetch/replication gets</span>
<span class="tok-comment">//   FENCED_LEADER_EPOCH. This flag only simulates "what if fencing were missing").</span>
<span class="tok-comment">// ============================================================================</span>
const CLUSTER_CONFIG = {
  kraftControllers: 2,
  preferredLeaders: [1, 1, 1],
  fenceStaleLeaderEpoch: false,
};

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// TODO 3 (Lesson 1.3 — Replication, ISR, High Watermark, min.insync.replicas):</span>
<span class="tok-comment">// - Writes must continue while 1 broker is down for maintenance.</span>
<span class="tok-comment">// - A record that was ACKed must survive a sudden leader crash.</span>
<span class="tok-comment">// - A lagging replica must never become leader and truncate committed data.</span>
<span class="tok-comment">// ============================================================================</span>
const DURABILITY_CONFIG = {
  replicationFactor: 3,
  minInsyncReplicas: 1,
  producerAcks: '1',
  uncleanLeaderElection: true,
};

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// TODO 4 (Lesson 1.4 — Disk Segments, Sparse Index, Retention &amp; OS Page Cache):</span>
<span class="tok-comment">// - 36 records x 100 B: pick a segment size that gives a handful of segments, not 18.</span>
<span class="tok-comment">// - The disk is finite: retention needs an upper bound.</span>
<span class="tok-comment">// - Who guarantees durability in Kafka: fsync on every record, or replication?</span>
<span class="tok-comment">// - The host has 32 GiB and a 12 GiB hot read set: how much RAM may the JVM Heap take?</span>
<span class="tok-comment">// ============================================================================</span>
const STORAGE_CONFIG = {
  segmentBytes: 256,
  retentionBytesPerPartition: -1,
  fsyncEveryRecord: true,
  brokerHeapGb: 28,
};

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// SIMULATION &amp; AUTO-GRADER (do not edit below this line)</span>
<span class="tok-comment">// ============================================================================</span>
const TMP_DIR = path.resolve('tmp/kafka-1-5-lab/starter');

function toyHash(str) {
  let h = 2166136261;
  for (let i = 0; i &lt; str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h &gt;&gt;&gt; 0;
}

function runCheck1() {
  const bookings = ['BK-01', 'BK-02', 'BK-03', 'BK-04', 'BK-05', 'BK-06'];
  const steps = ['BOOKING_CREATED', 'ROOM_LOCKED', 'BOOKING_CONFIRMED'];
  const maxP = Math.max(LOG_CONFIG.partitions, LOG_CONFIG.resizeToMidStream ?? LOG_CONFIG.partitions);
  const logs = Array.from({ length: maxP }, () =&gt; []);
  let rr = 0;

  for (let s = 0; s &lt; steps.length; s++) {
    const activePartitions = (s &gt;= 1 &amp;&amp; LOG_CONFIG.resizeToMidStream)
      ? LOG_CONFIG.resizeToMidStream
      : LOG_CONFIG.partitions;
    for (const bk of bookings) {
      const key = LOG_CONFIG.partitionKey === 'bookingId' ? bk : null;
      const p = key ? (toyHash(key) % activePartitions) : (rr++ % activePartitions);
      logs[p].push({ offset: logs[p].length, bookingId: bk, step: s + 1, type: steps[s] });
    }
  }

  <span class="tok-comment">// Read partitions in reverse order (simulating workers consuming higher P faster than lower P)</span>
  const seenParts = new Map();
  const lastStep = new Map();
  let outOfOrder = 0;
  for (let p = logs.length - 1; p &gt;= 0; p--) {
    for (const rec of logs[p]) {
      if (!seenParts.has(rec.bookingId)) seenParts.set(rec.bookingId, new Set());
      seenParts.get(rec.bookingId).add(p);
      const prev = lastStep.get(rec.bookingId) ?? 0;
      if (rec.step &lt; prev) outOfOrder++;
      if (rec.step &gt; prev) lastStep.set(rec.bookingId, rec.step);
    }
  }
  const splitBookings = [...seenParts.values()].filter((s) =&gt; s.size &gt; 1).length;

  <span class="tok-comment">// Retention check: delete the 3 oldest records from the longest partition</span>
  const sampleLen = Math.max(...logs.map((l) =&gt; l.length));
  const committedBefore = sampleLen; <span class="tok-comment">// consumer has caught up</span>
  const deletedOld = Math.min(3, sampleLen);
  const logStartAfter = LOG_CONFIG.resetOffsetOnRetention ? 0 : deletedOld;
  const leoAfter = LOG_CONFIG.resetOffsetOnRetention ? (sampleLen - deletedOld) : sampleLen;
  const lagAfter = leoAfter - committedBefore; <span class="tok-comment">// negative means offsets were corrupted/shifted!</span>
  const retentionOk = !LOG_CONFIG.resetOffsetOnRetention &amp;&amp; logStartAfter === deletedOld &amp;&amp; lagAfter === 0;

  const pass = LOG_CONFIG.partitions === 3 &amp;&amp; splitBookings === 0 &amp;&amp; outOfOrder === 0 &amp;&amp; retentionOk;
  return {
    pass,
    score: pass ? 2.0 : 0.0,
    detail: &#96;đơn bị tách partition=&#36;{splitBookings}/6 | sai thứ tự=&#36;{outOfOrder} | sau retention: logStartOffset=&#36;{logStartAfter}, LEO=&#36;{leoAfter}, lag=&#36;{lagAfter}&#96;,
  };
}

function runCheck2() {
  const n = CLUSTER_CONFIG.kraftControllers;
  const quorum = Math.floor(n / 2) + 1;
  const faultTol = n - quorum;
  const oddAndTolerant = (n % 2 === 1) &amp;&amp; faultTol &gt;= 1;

  <span class="tok-comment">// 18 writes split evenly: 6 records per partition (P0, P1, P2)</span>
  const writesPerBroker = { 1: 0, 2: 0, 3: 0 };
  for (let p = 0; p &lt; 3; p++) {
    const leader = CLUSTER_CONFIG.preferredLeaders[p];
    writesPerBroker[leader] = (writesPerBroker[leader] ?? 0) + 6;
  }
  const balanced = writesPerBroker[1] === 6 &amp;&amp; writesPerBroker[2] === 6 &amp;&amp; writesPerBroker[3] === 6;

  <span class="tok-comment">// P0 failover: B1 (epoch=1) stalls, Controller elects B2 (epoch=2).</span>
  <span class="tok-comment">// Simulates Kafka's two always-on fencing layers: Produce to B1 gets NOT_LEADER_OR_FOLLOWER</span>
  <span class="tok-comment">// (or fails to commit without ISR under acks=all); Fetch/replication with epoch=1 gets FENCED_LEADER_EPOCH.</span>
  const currentEpoch = 2;
  const staleAttempts = [{ epoch: 1, id: 'ZOMBIE-1' }, { epoch: 1, id: 'ZOMBIE-2' }];
  let zombieAccepted = 0;
  let zombieRejected = 0;
  for (const req of staleAttempts) {
    if (CLUSTER_CONFIG.fenceStaleLeaderEpoch &amp;&amp; req.epoch &lt; currentEpoch) zombieRejected++;
    else zombieAccepted++;
  }

  const pass = oddAndTolerant &amp;&amp; balanced &amp;&amp; zombieAccepted === 0 &amp;&amp; zombieRejected === 2;
  return {
    pass,
    score: pass ? 2.0 : 0.0,
    detail: &#96;KRaft=&#36;{n} nút (quorum=&#36;{quorum}, chịu hỏng=&#36;{faultTol}) | ghi theo broker B1=&#36;{writesPerBroker[1]}/B2=&#36;{writesPerBroker[2]}/B3=&#36;{writesPerBroker[3]} | zombie lọt=&#36;{zombieAccepted}, bị chặn=&#36;{zombieRejected}&#96;,
  };
}

function runCheck3() {
  const { replicationFactor: rf, minInsyncReplicas: minIsr, producerAcks: acks, uncleanLeaderElection: unclean } = DURABILITY_CONFIG;

  <span class="tok-comment">// 3A. Maintenance stops 1 follower (B3) -&gt; ISR=[B1, B2] (2 nodes). Try writing 4 records.</span>
  const isrDuringMaint = Math.min(rf, 2);
  const maintWritable = (acks === 'all') ? (isrDuringMaint &gt;= minIsr) : true;
  const maintAccepted = maintWritable ? 4 : 0;

  <span class="tok-comment">// 3B. ACKed data-loss scenario on sudden leader B1 crash (5 records):</span>
  <span class="tok-comment">// - With acks='1' or '0': leader ACKs locally before follower B2 catches up (2/5) -&gt; loses 3/5.</span>
  <span class="tok-comment">// - With acks='all': broker waits for EVERY replica currently in ISR. Loss occurs only when followers</span>
  <span class="tok-comment">//   drop out and ISR shrinks to lone leader [B1] -&gt; min.insync.replicas=1 still ACKs, then B1 dies!</span>
  let ackedLost = 0;
  if (acks === '1' || acks === '0') {
    ackedLost = 3; <span class="tok-comment">// 3 ACKed records on B1 never reached B2 and are lost forever</span>
  } else if (acks === 'all' &amp;&amp; minIsr &lt; 2) {
    ackedLost = 3; <span class="tok-comment">// once ISR shrinks to lone leader [B1], min=1 still ACKs -&gt; lost if B1 dies</span>
  }

  <span class="tok-comment">// 3C. Both ISR nodes (B1, B2) crash; only lagging B3 remains (missing 4 committed records)</span>
  const uncleanPromoted = unclean ? 1 : 0;
  const truncatedCommitted = unclean ? 4 : 0;

  const pass = rf === 3 &amp;&amp; minIsr === 2 &amp;&amp; acks === 'all' &amp;&amp; !unclean
    &amp;&amp; maintAccepted === 4 &amp;&amp; ackedLost === 0 &amp;&amp; uncleanPromoted === 0 &amp;&amp; truncatedCommitted === 0;
  return {
    pass,
    score: pass ? 2.0 : 0.0,
    detail: &#96;bảo trì mất 1 broker ghi được=&#36;{maintAccepted}/4 | mất bản ghi đã ACK khi leader chết=&#36;{ackedLost}/5 | bầu bẩn=&#36;{uncleanPromoted}, cắt log đã commit=&#36;{truncatedCommitted}&#96;,
  };
}

function runCheck4() {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  const partDir = path.join(TMP_DIR, 'labflow.bookings-0');
  fs.mkdirSync(partDir, { recursive: true });

  const totalRecords = 36;
  const recordBytes = 100;
  const indexInterval = 300;
  const segments = [];
  let segBase = 0;
  let segSize = 0;
  let bytesSinceIndex = indexInterval;

  const pad20 = (n) =&gt; String(n).padStart(20, '0');
  const openSeg = (base) =&gt; {
    const logPath = path.join(partDir, &#96;&#36;{pad20(base)}.log&#96;);
    const idxPath = path.join(partDir, &#96;&#36;{pad20(base)}.index&#96;);
    fs.writeFileSync(logPath, '');
    fs.writeFileSync(idxPath, '');
    const s = { base, logPath, idxPath, size: 0 };
    segments.push(s);
    return s;
  };

  let cur = openSeg(0);
  let fsyncCalls = 0;
  for (let off = 0; off &lt; totalRecords; off++) {
    const line = &#96;&#36;{String(off).padStart(6, '0')}|BK-&#36;{String((off % 6) + 1).padStart(2, '0')}|&#96;.padEnd(recordBytes - 1, '.') + '&#92;n';
    if (cur.size &gt; 0 &amp;&amp; cur.size + recordBytes &gt; STORAGE_CONFIG.segmentBytes) {
      segBase = off;
      cur = openSeg(segBase);
      bytesSinceIndex = indexInterval;
    }
    const pos = cur.size;
    fs.appendFileSync(cur.logPath, line);
    if (bytesSinceIndex &gt;= indexInterval) {
      fs.appendFileSync(cur.idxPath, &#96;&#36;{off}:&#36;{pos}&#92;n&#96;);
      bytesSinceIndex = 0;
    }
    cur.size += recordBytes;
    bytesSinceIndex += recordBytes;
    if (STORAGE_CONFIG.fsyncEveryRecord) fsyncCalls++;
  }

  <span class="tok-comment">// 2-phase binary search for offset=27 on real disk files</span>
  const targetOffset = 27;
  let lo = 0, hi = segments.length - 1, segIdx = 0;
  while (lo &lt;= hi) {
    const mid = (lo + hi) &gt;&gt; 1;
    if (segments[mid].base &lt;= targetOffset) { segIdx = mid; lo = mid + 1; } else hi = mid - 1;
  }
  const chosen = segments[segIdx];
  const idxRows = fs.readFileSync(chosen.idxPath, 'utf8').trim().split('&#92;n')
    .map((l) =&gt; l.split(':').map(Number));
  let startPos = 0;
  for (const [o, p] of idxRows) if (o &lt;= targetOffset) startPos = p;
  const raw = fs.readFileSync(chosen.logPath, 'utf8').slice(startPos).trim().split('&#92;n');
  const found = raw.some((l) =&gt; Number(l.slice(0, 6)) === targetOffset);

  const fileCount = fs.readdirSync(partDir).length;
  const hostRamGb = 32;
  const hotWorkingSetGb = 12;
  const pageCacheGb = Math.max(0, hostRamGb - STORAGE_CONFIG.brokerHeapGb);
  const cacheHitPct = Math.min(100, Math.round((pageCacheGb / hotWorkingSetGb) * 100));
  const retentionBounded = STORAGE_CONFIG.retentionBytesPerPartition &gt; 0;
  const segOk = segments.length &gt;= 2 &amp;&amp; segments.length &lt;= 6;
  const heapOk = STORAGE_CONFIG.brokerHeapGb &gt;= 4 &amp;&amp; STORAGE_CONFIG.brokerHeapGb &lt;= 8 &amp;&amp; pageCacheGb &gt;= hotWorkingSetGb;

  const pass = found &amp;&amp; segOk &amp;&amp; retentionBounded &amp;&amp; !STORAGE_CONFIG.fsyncEveryRecord &amp;&amp; heapOk;
  return {
    pass,
    score: pass ? 2.0 : 0.0,
    detail: &#96;segment=&#36;{segments.length} (&#36;{fileCount} tệp thật) | tìm offset 27=&#36;{found ? 'OK' : 'FAIL'} | retentionBytes=&#36;{STORAGE_CONFIG.retentionBytesPerPartition} | fsync lẻ=&#36;{fsyncCalls} | PageCache=&#36;{pageCacheGb}GiB (hit~&#36;{cacheHitPct}%)&#96;,
  };
}

try {
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log('=== Lab 1 (Khởi đầu): Kiểm toán kiến trúc lõi LabFlow Chương 1 (Ticket LF-101) ===&#92;n');

  const c1 = runCheck1();
  const c2 = runCheck2();
  const c3 = runCheck3();
  const c4 = runCheck4();

  const rows = [
    ['Kiểm tra 1 — Partition, Key &amp; Trục Offset (Bài 1.1)', c1],
    ['Kiểm tra 2 — Cụm 3 Broker, KRaft &amp; Leader Epoch (Bài 1.2)', c2],
    ['Kiểm tra 3 — Nhân bản, ISR, min.insync &amp; Unclean (Bài 1.3)', c3],
    ['Kiểm tra 4 — Segment, Index đĩa, fsync &amp; Page Cache (Bài 1.4)', c4],
  ];

  let passed = 0;
  let score = 0;
  for (const [label, res] of rows) {
    if (res.pass) passed++;
    score += res.score;
    console.log(&#96;[&#36;{label}] &#36;{res.pass ? 'PASS' : 'FAIL'} (&#36;{res.score.toFixed(1)}/2.0 điểm)&#96;);
    console.log(&#96;  &#36;{res.detail}&#96;);
  }
  console.log(&#96;&#92;nTỔNG KẾT LAB 1: &#36;{passed}/4 kiểm tra ĐẠT (&#36;{score.toFixed(1)}/8.0 điểm phần mã; cộng 2.0 điểm Mốc 1 = 10.0)&#96;);
} finally {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
}</code></pre>

<pre><code class="language-bash">node chay/kafka-1-5-lab/01-khoi-dau-lab-1.mjs</code></pre>

<p>Real execution output (measured on the authoring machine — macOS arm64, Node v26.8.1; deterministic across machines; note that Check 4 creates real segment files in <code>tmp/</code> and counts logical forced-<code>fsync</code> calls rather than invoking slow hardware flushes, since Lesson 1.4 Demo 2 already benchmarked real <code>fsyncSync</code> latency):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 1 (Khởi đầu): Kiểm toán kiến trúc lõi LabFlow Chương 1 (Ticket LF-101) ===

[Kiểm tra 1 — Partition, Key &amp; Trục Offset (Bài 1.1)] FAIL (0.0/2.0 điểm)
  đơn bị tách partition=3/6 | sai thứ tự=3 | sau retention: logStartOffset=0, LEO=1, lag=-3
[Kiểm tra 2 — Cụm 3 Broker, KRaft &amp; Leader Epoch (Bài 1.2)] FAIL (0.0/2.0 điểm)
  KRaft=2 nút (quorum=2, chịu hỏng=0) | ghi theo broker B1=18/B2=0/B3=0 | zombie lọt=2, bị chặn=0
[Kiểm tra 3 — Nhân bản, ISR, min.insync &amp; Unclean (Bài 1.3)] FAIL (0.0/2.0 điểm)
  bảo trì mất 1 broker ghi được=4/4 | mất bản ghi đã ACK khi leader chết=3/5 | bầu bẩn=1, cắt log đã commit=4
[Kiểm tra 4 — Segment, Index đĩa, fsync &amp; Page Cache (Bài 1.4)] FAIL (0.0/2.0 điểm)
  segment=18 (36 tệp thật) | tìm offset 27=OK | retentionBytes=-1 | fsync lẻ=36 | PageCache=4GiB (hit~33%)

TỔNG KẾT LAB 1: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 1 = 10.0)</div>

<p>Look closely at three deceptively sharp numbers in that FAIL report:</p>
<ul>
  <li><strong><code>lag=-3</code> in Check 1:</strong> Why did lag turn <em>negative</em>? Before retention ran, the busiest partition held <code>4</code> records (<code>LEO = 4</code>) and the consumer had caught up (<code>committed = 4</code>). Because <code>resetOffsetOnRetention: true</code> erroneously renumbered the remaining record back to offset <code>0</code> (<code>LEO = 1</code>), the consumer's committed offset (<code>4</code>) suddenly exceeded <code>LEO</code> (<code>1</code>)! Real Kafka NEVER resets offsets when deleting old segments — it only advances <code>logStartOffset</code> (Log Start Offset) forward. <em>(Note: do not abbreviate Log Start Offset as <code>LSO</code> — in Kafka, <strong>LSO</strong> stands for <strong>Last Stable Offset</strong>, the boundary up to which transactional <code>read_committed</code> consumers may read.)</em></li>
  <li><strong><code>KRaft=2 nút (quorum=2, chịu hỏng=0)</code> in Check 2:</strong> Many beginners add a second controller thinking "2 is safer than 1." In Raft quorum math (<code>⌊N/2⌋ + 1</code>), <code>N = 2</code> needs <code>2</code> votes to commit metadata — so losing <em>either</em> node breaks controller quorum and stalls the <strong>metadata control plane</strong> (the cluster cannot elect new partition leaders, create/alter topics, or update ISR). Partitions whose current leader broker is still alive do <em>not</em> immediately stop serving reads and writes, <strong>but the cluster loses self-healing</strong>: any partition whose leader sat on the failed node — or on the next broker that fails — stays offline with no failover until quorum is restored! Worse, with 2 nodes either node failing breaks quorum, making quorum loss more likely than with 1 node. Always choose an odd count (<code>3</code> for 1-node fault tolerance, <code>5</code> for 2-node fault tolerance).</li>
  <li><strong><code>bảo trì mất 1 broker ghi được=4/4</code> alongside <code>mất bản ghi đã ACK=3/5</code> in Check 3:</strong> With <code>acks = 1</code> and <code>min.insync.replicas = 1</code>, writes look "fast and always available" during routine maintenance — hiding the fact that <code>3/5</code> already-confirmed bookings vanish permanently the moment Leader <code>B1</code> crashes before follower <code>B2</code> finishes fetching! Note also how <code>acks = all</code> interacts with <code>min.insync.replicas = 1</code>: <code>acks = all</code> waits for <strong>every replica currently in the ISR</strong> (not just the leader); data loss with <code>acks = all</code> + <code>min.insync.replicas = 1</code> happens specifically when followers drop out so <strong>ISR shrinks to only the leader (<code>[B1]</code>)</strong> — at that moment <code>min.insync.replicas = 1</code> still allows writes and ACKs on the lone leader, and if that leader then dies, those ACKed records are lost forever.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Overcorrecting Check 3 by setting <code>min.insync.replicas = 3</code> on a 3-broker cluster (<code>RF = 3</code>).</strong> Students often think "if <code>2</code> is safe, <code>3</code> must be even safer!" It is not: with <code>RF = 3</code> and <code>min.insync.replicas = 3</code> + <code>acks = all</code>, stopping a <em>single</em> broker for a routine security patch shrinks ISR to <code>2 &lt; 3</code> and immediately halts ALL writes with <code>NOT_ENOUGH_REPLICAS</code> — turning every planned maintenance window into production downtime (you can test this yourself by setting <code>minInsyncReplicas: 3</code> and watching <code>bảo trì mất 1 broker ghi được</code> drop to <code>0/4</code>!). The production sweet spot is <code>replication.factor = 3</code> + <code>min.insync.replicas = 2</code> + <code>acks = all</code> + <code>unclean.leader.election.enable = false</code>.</p></div>

<h3>3. Progressive hints in 3 tiers (try first before reading on)</h3>
<p>Copy the starter script from Section 2 into a working file and fix the 4 TODO blocks yourself first. Open one hint at a time, and only when you are stuck.</p>

<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<div class="callout warn">
  <ul>
    <li><strong>Requirement 1:</strong> Two separate bugs split bookings across partitions: missing key AND doubling the partition count mid-stream. Fix BOTH, and remember Kafka offsets are immutable 64-bit monotonic coordinates.</li>
    <li><strong>Requirement 2:</strong> Apply <code>quorum = ⌊N/2⌋ + 1</code> to find the smallest odd <code>N</code> that survives 1 controller outage. Check why <code>B1</code> received all <code>18</code> writes, and remember how real Kafka's always-on fencing blocks a stalled former leader (<code>NOT_LEADER_OR_FOLLOWER</code> / ISR commit failure on Produce; <code>FENCED_LEADER_EPOCH</code> on Fetch/replication — represented in this simulator by <code>fenceStaleLeaderEpoch</code>).</li>
    <li><strong>Requirement 3:</strong> Ask two questions simultaneously: "Can I survive stopping 1 broker for maintenance?" (rules out <code>min.insync.replicas = 3</code>) and "Can I lose an ACKed record if the leader dies?" (rules out <code>acks = 1</code>, and also rules out <code>min.insync.replicas = 1</code>: even though <code>acks = all</code> waits for <em>every replica currently in ISR</em>, if followers drop out and ISR shrinks down to just the leader, <code>min.insync.replicas = 1</code> still allows writes and ACKs on that lone leader — and losing that leader then loses those ACKed records!).</li>
    <li><strong>Requirement 4:</strong> <code>36</code> records × <code>100</code> bytes = <code>3600</code> bytes total. How big should <code>segmentBytes</code> be so they pack into roughly <code>3</code> neat segments? And on a <code>32 GiB</code> host with a <code>12 GiB</code> hot read window, how small should JVM Heap stay?</li>
  </ul>
</div>
</details>

<details><summary><strong>Hint 2 of 3 — settings to use and lessons to reread</strong></summary>
<p>Requirement 1 uses <code>partitionKey</code>, <code>resizeToMidStream</code> and <code>resetOffsetOnRetention</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a>). Requirement 2 uses <code>kraftControllers</code>, <code>preferredLeaders</code> and <code>fenceStaleLeaderEpoch</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a>). The other fields map to real Kafka parameters like this (defaults verified for Kafka 4.x):</p>
<table>
  <thead>
    <tr>
      <th>Simulation field (Lab 1)</th>
      <th>Real Kafka 4.4.0 parameter</th>
      <th>Kafka 4.x default</th>
      <th>Read again</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>replicationFactor</code></td>
      <td><code>default.replication.factor</code> / topic RF</td>
      <td><code>1</code></td>
      <td><a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a></td>
    </tr>
    <tr>
      <td><code>minInsyncReplicas</code></td>
      <td><code>min.insync.replicas</code></td>
      <td><code>1</code></td>
      <td><a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a></td>
    </tr>
    <tr>
      <td><code>producerAcks</code></td>
      <td><code>acks</code> (producer)</td>
      <td><code>all</code> (Java client since 3.0)</td>
      <td><a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a></td>
    </tr>
    <tr>
      <td><code>uncleanLeaderElection</code></td>
      <td><code>unclean.leader.election.enable</code></td>
      <td><code>false</code></td>
      <td><a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a></td>
    </tr>
    <tr>
      <td><code>segmentBytes</code></td>
      <td><code>segment.bytes</code></td>
      <td><code>1073741824</code> (1 GiB)</td>
      <td><a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a></td>
    </tr>
    <tr>
      <td><code>retentionBytesPerPartition</code></td>
      <td><code>retention.bytes</code> (per partition!)</td>
      <td><code>-1</code> (unlimited)</td>
      <td><a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a></td>
    </tr>
    <tr>
      <td><code>brokerHeapGb</code></td>
      <td><code>KAFKA_HEAP_OPTS</code> (<code>-Xms -Xmx</code>)</td>
      <td>JVM/image default</td>
      <td><a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a></td>
    </tr>
  </tbody>
</table>
<p><strong>Simulator-only flags (NOT real Kafka configs):</strong> Neither <code>fenceStaleLeaderEpoch</code> nor <code>resetOffsetOnRetention</code> exists as a broker setting in Apache Kafka — monotonic offsets and stale-leader fencing are <strong>always enabled</strong> and cannot be turned off. Our starter script exposes <code>fenceStaleLeaderEpoch: false</code> solely to simulate <em>"what breaks if this built-in protection were missing."</em> As taught in <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a>, real Kafka enforces stale-leader protection at two distinct layers: (1) a <strong>Produce</strong> request (which does not carry a leader epoch) sent to a former leader receives <code>NOT_LEADER_OR_FOLLOWER</code> — or, if the old leader is network-partitioned and still thinks it leads, cannot commit under <code>acks=all</code> because it lacks ISR quorum; (2) <strong>Fetch / replication</strong> requests carrying an older <code>leaderEpoch</code> are rejected with <code>FENCED_LEADER_EPOCH</code>.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>This frame has the right shape but no values. Replace each <code>undefined</code> with your decision and be ready to explain it in one sentence. As it stands, the checks still print <code>FAIL</code>.</p>
<pre><code class="language-javascript">const LOG_CONFIG = {
  partitions: 3,
  partitionKey: undefined, <span class="tok-comment">// TODO: Which field identifies the entity whose events must stay in order?</span>
  resizeToMidStream: undefined, <span class="tok-comment">// TODO: What must never change while keys are in use?</span>
  resetOffsetOnRetention: undefined, <span class="tok-comment">// TODO: Does Kafka ever renumber surviving records?</span>
};
const CLUSTER_CONFIG = {
  kraftControllers: undefined, <span class="tok-comment">// TODO: smallest N where N - (floor(N/2) + 1) &gt;= 1</span>
  preferredLeaders: [], <span class="tok-comment">// TODO: one entry per partition: P0, P1, P2</span>
  fenceStaleLeaderEpoch: undefined, <span class="tok-comment">// TODO: simulator flag; always on in real Kafka</span>
};
const DURABILITY_CONFIG = {
  replicationFactor: 3,
  minInsyncReplicas: undefined, <span class="tok-comment">// TODO: Survive maintenance of 1 broker AND never lose an ACKed record</span>
  producerAcks: undefined, <span class="tok-comment">// TODO: who must have the record before the ACK?</span>
  uncleanLeaderElection: undefined, <span class="tok-comment">// TODO: may a replica outside the ISR become leader?</span>
};
const STORAGE_CONFIG = {
  segmentBytes: undefined, <span class="tok-comment">// TODO: aim for about 3600 / 3 bytes</span>
  retentionBytesPerPartition: undefined, <span class="tok-comment">// TODO: any finite upper bound</span>
  fsyncEveryRecord: undefined, <span class="tok-comment">// TODO: what does replication already guarantee?</span>
  brokerHeapGb: undefined, <span class="tok-comment">// TODO: 32 GiB host minus heap must cover the 12 GiB hot set</span>
};</code></pre>
</details>

<h3>4. Scoring rubric for Lab 1 (10 points total)</h3>
<p>Grade your work honestly against this 10-point rubric: the automated Node.js audit scores Checks 1–4 directly (<code>2.0 × 4 = 8.0</code> points, i.e., <code>4/4 PASS</code>), and the final <code>2.0</code> points cover your Project Milestone 1 persistent Mini-Log and cluster specification (<code>8.0 + 2.0 = 10.0</code>):</p>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Full credit when</th>
      <th>Max points</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Partition, Key &amp; Offset Axis (Check 1)</strong></td>
      <td><code>0/6</code> split bookings, <code>0</code> out-of-order steps, retention advances <code>logStartOffset = 3</code> with <code>LEO = 6</code> and <code>lag = 0</code>.</td>
      <td>2.0</td>
    </tr>
    <tr>
      <td><strong>2. 3-Broker KRaft &amp; Epoch Fencing (Check 2)</strong></td>
      <td>Odd KRaft quorum tolerating ≥ <code>1</code> outage, balanced writes <code>6/6/6</code> across <code>B1/B2/B3</code>, and <code>2/2</code> zombie writes fenced.</td>
      <td>2.0</td>
    </tr>
    <tr>
      <td><strong>3. Replication, ISR &amp; Unclean Election (Check 3)</strong></td>
      <td>1-broker maintenance accepts <code>4/4</code> writes, leader crash loses <code>0/5</code> ACKed records, and dual-ISR outage causes <code>0</code> unclean promotions/truncations.</td>
      <td>2.0</td>
    </tr>
    <tr>
      <td><strong>4. Disk Segments, Retention &amp; Page Cache (Check 4)</strong></td>
      <td>Clean segment rolling (<code>2..6</code> segments) on real files, 2-phase lookup of offset <code>27</code> passes, bounded <code>retentionBytes &gt; 0</code>, <code>0</code> forced per-record <code>fsync</code>, and <code>PageCache ≥ 12 GiB</code>.</td>
      <td>2.0</td>
    </tr>
    <tr>
      <td><strong>5. Project Milestone 1 Deliverable</strong></td>
      <td>Working disk-backed partitioned Mini-Log for your capstone domain (restart recovery + 2-phase offset lookup + retention segment deletion) + <code>docs/milestone-1-core-spec.md</code> + real CLI proof.</td>
      <td>2.0</td>
    </tr>
    <tr>
      <td><strong>Total</strong></td>
      <td><strong>Ready for Chapter 1 Quiz (1.6) and Chapter 2 (Producers)</strong></td>
      <td><strong>10.0</strong></td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Project Milestone 1 — Build your persistent partitioned Mini-Log &amp; cluster spec</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a>, we promised that <strong>Milestone 1</strong> would have you <em>write a partitioned append-only Mini-Log with independent per-partition offsets from scratch</em> — and extend the repository you tagged <code>milestone-0</code> in <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a> with your Chapter 1 core cluster specification. Building the log yourself on real disk files turns "segment, sparse index, <code>logStartOffset</code>, <code>LEO</code>, lag" from abstract buzzwords into concrete files you can open and inspect.</p>

<p><strong>What Project Milestone 1 means for each registered capstone theme:</strong></p>
<table>
  <thead>
    <tr>
      <th>Capstone theme (from Lesson 0.8)</th>
      <th>Primary topic &amp; key for your Mini-Log</th>
      <th>Chapter 1 cluster &amp; storage spec to document</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. LabFlow Event-Driven (default)</strong></td>
      <td><code>labflow.bookings</code> (<code>3</code> partitions, key: <code>bookingId</code>) — events: <code>BOOKING_CREATED</code> → <code>ROOM_LOCKED</code> → <code>BOOKING_CONFIRMED</code></td>
      <td>3-broker KRaft (<code>RF=3, min.insync.replicas=2, acks=all, unclean=false</code>), 7-day retention + per-partition <code>retention.bytes</code> cap, 2 independent groups (<code>email-group</code>, <code>analytics-group</code>)</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (E-commerce)</strong></td>
      <td><code>shop.orders.events</code> (<code>3</code> partitions, key: <code>orderId</code>) — events: <code>ORDER_PLACED</code> → <code>STOCK_RESERVED</code> → <code>ORDER_PAID</code></td>
      <td>Same 3-broker durability triad; calculate disk ceiling during a flash-sale burst using <code>retention.bytes × partitions × RF</code></td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Mini ride-hailing)</strong></td>
      <td><code>ride.trips.events</code> (<code>3</code> partitions, key: <code>tripId</code>) — events: <code>TRIP_REQUESTED</code> → <code>DRIVER_ASSIGNED</code> → <code>TRIP_COMPLETED</code></td>
      <td>Separate durability tiers: strict <code>acks=all, unclean=false</code> for trips vs shorter retention for high-volume GPS pings</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (E-wallet)</strong></td>
      <td><code>bank.transfers.events</code> (<code>3</code> partitions, key: <code>accountId</code>) — events: <code>TRANSFER_INITIATED</code> → <code>DEBITED</code> → <code>SETTLED</code></td>
      <td>Strictest tier: <code>RF=3, min.insync.replicas=2, acks=all, unclean=false</code>; justify why <code>unclean=true</code> is forbidden for ledgers</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Scaled <code>cuongthai.com</code> feed)</strong></td>
      <td><code>campus.posts.events</code> (<code>3</code> partitions, key: <code>postId</code>) — events: <code>POST_PUBLISHED</code> → <code>INDEXED</code> → <code>MODERATED</code></td>
      <td>Balance Page Cache budget vs JVM Heap for multi-consumer fan-out (feed, search index, view counter)</td>
    </tr>
    <tr>
      <td><strong>6. Self-chosen theme</strong></td>
      <td>Your primary event topic (<code>3</code> partitions, deterministic entity key, ≥ <code>3</code> ordered lifecycle steps per entity)</td>
      <td>3-broker KRaft quorum math, preferred leader layout, <code>RF / min.insync.replicas / unclean</code> policy, and per-partition <code>retention.bytes</code> math</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Persistent Mini-Log</span><span class="lz-v"><code>mini-log/mini-log.mjs</code> — Real disk directories (<code>&lt;topic&gt;-0</code>, <code>-1</code>, <code>-2</code>), 20-digit <code>.log</code> + sparse <code>.index</code> segments, restart recovery, 2-phase binary-search lookup, and O(1) oldest-segment deletion.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Core Cluster Spec</span><span class="lz-v"><code>docs/milestone-1-core-spec.md</code> — KRaft 3-node topology, leader distribution, durability triad (<code>RF=3 / min.insync.replicas=2 / acks=all / unclean=false</code>), JVM Heap vs Page Cache budget, and per-partition <code>retention.bytes</code> sizing.</span></div>
  <div class="lz-layer"><span class="lz-k">3. 3-Broker Compose</span><span class="lz-v"><code>infra/docker-compose.cluster.yml</code> — Adapted from <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a> (<code>apache/kafka:4.4.0</code> KRaft 3 nodes, ports bound to <code>127.0.0.1</code>, add <code>KAFKA_LOG_DIRS: /var/lib/kafka/data</code> to all 3 services, bound <code>KAFKA_HEAP_OPTS</code> for your laptop RAM, and stop Lab 0.3's 1-node container first to avoid port <code>9092</code> collision).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Proof Log</span><span class="lz-v"><code>docs/milestone-1-proof.txt</code> — Output of your Mini-Log (including restart &amp; retention) plus real <code>kafka-topics.sh --describe</code> / <code>kafka-metadata-quorum.sh</code> / <code>ls -lh</code> output from your local Docker stack.</span></div>
</div>

<p><strong>Template to fill in — <code>docs/milestone-1-core-spec.md</code>:</strong> replace every <code>...</code> with your own decision and calculation.</p>
<pre><code class="language-text"># Milestone 1 — LabFlow Core Cluster &amp; Storage Spec (Kafka 4.4.0 KRaft)

## 1. Topic &amp; Partitioning (Lesson 1.1)
- Topic: labflow.bookings | Partitions: ... | Key: ...
- Ordering contract: order is guaranteed per ... only; if we need more partitions later we will ...

## 2. 3-Broker KRaft Topology (Lesson 1.2)
- Controllers: ... voters -&gt; quorum = ..., tolerates ... controller failure(s)
- Preferred Leaders: P0 -&gt; ..., P1 -&gt; ..., P2 -&gt; ... (why this is balanced: ...)

## 3. Replication &amp; Durability (Lesson 1.3)
- replication.factor = ... | min.insync.replicas = ... | producer acks = ...
- unclean.leader.election.enable = ... because ...

## 4. Storage &amp; Disk Ceiling Math (Lesson 1.4)
- Remember: retention.bytes applies PER PARTITION!
- Budget: ... GiB per partition x ... partitions x RF ... = ... GiB
  (plus up to 1 active segment of segment.bytes per partition replica)
- Broker host RAM: ... GiB -&gt; heap ... GiB, OS Page Cache ... GiB</code></pre>

<div class="note-ct"><strong>Real operations lesson from <code>cuongthai.com</code>:</strong> On <code>18/08/2026</code>, a <code>cuongthai.com</code> deploy crashed mid-flight with <code>no space left on device</code> when VPS disk dropped to <code>1.8 GB</code>, and Docker builds had previously been moved to a separate build machine after parallel builds on the <code>6 GB</code> VPS were killed by the OS with OOM <code>exit 137</code> (now guarded by a weekly GitHub Actions disk-cleanup cron). Meanwhile, CT Work's AI agent module uses time-bounded <em>leases</em> with heartbeats and a 60-second scanner to flag stalled agents as <code>Blocked</code>. Both habits carry straight into Kafka: never leave <code>retention.bytes = -1</code> without disk alerts, never starve the OS Page Cache with an oversized JVM Heap, and treat broker heartbeats + <code>leaderEpoch</code> fencing as your defense against stalled nodes!</div>

<div class="callout ok">
  <p><strong>🎯 Done when (Project Milestone 1 acceptance criteria):</strong></p>
  <ul>
    <li>Your modified <code>01-khoi-dau-lab-1.mjs</code> prints <code>TỔNG KẾT LAB 1: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 1 = 10.0)</code>.</li>
    <li>Your <code>mini-log/</code> implementation writes real <code>.log</code> and sparse <code>.index</code> segment files for your capstone topic, survives a simulated restart (reloads <code>logStartOffset</code>/<code>LEO</code> from disk), finds an offset via 2-phase lookup, and deletes an old segment without resetting remaining offsets.</li>
    <li><code>docs/milestone-1-core-spec.md</code> and <code>docs/milestone-1-proof.txt</code> are committed to your project repository with Git tag <code>milestone-1</code>, documenting your KRaft quorum math, durability triad, and per-partition <code>retention.bytes</code> ceiling.</li>
  </ul>
</div>

<h3>6. Production traps, real incidents, and the attacker's perspective</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating <code>retention.bytes</code> as a topic-wide total, or resizing partitions on a keyed topic while live traffic flows.</strong> Two costly Chapter 1 misunderstandings collide constantly in real teams. First, <code>retention.bytes</code> is enforced <strong>per partition</strong>, NOT per topic: setting <code>retention.bytes = 10 GiB</code> on a 6-partition topic with <code>RF = 3</code> reserves roughly <code>10 × 6 × 3 = 180 GiB</code> across the cluster (plus active segments!), which can fill broker disks fast if you budgeted for <code>10 GiB</code> total. Second, increasing partitions from <code>3</code> to <code>6</code> on an active keyed topic immediately shifts <code>murmur2(key) % N</code> — splitting in-flight entities across old and new partitions (just like Check 1's <code>3/6</code> broken bookings!). When you must scale a keyed topic cleanly, create a versioned topic (e.g., <code>.v2</code>) and migrate consumers in order.</p></div>

<p><strong>Three "what if…" scenarios to sharpen your architectural reflexes:</strong></p>
<ul>
  <li><strong>What if your team deploys <code>4</code> KRaft controllers thinking "more servers = higher resilience"?</strong> Quorum is <code>⌊4/2⌋ + 1 = 3</code>, so a 4-controller cluster tolerates only <code>4 - 3 = 1</code> failure — the <em>exact same</em> fault tolerance as <code>3</code> controllers, while adding 33% more hardware cost and a larger failure surface! Always scale KRaft controllers in odd numbers: <code>3</code> (tolerates 1) or <code>5</code> (tolerates 2). (Consensus algorithms like Raft will be studied in depth in <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-3-raft">Distributed Systems 6.3</a>.)</li>
  <li><strong>What if someone bumps <code>KAFKA_HEAP_OPTS</code> to <code>-Xmx28g</code> on a <code>32 GiB</code> broker because "Kafka runs on the JVM"?</strong> Not only do you trigger long JVM garbage-collection pauses (risking missed controller heartbeats and involuntary failover), you also shrink the Linux OS Page Cache to <code>4 GiB</code>. Hot consumer reads miss RAM, slam disk I/O, and slow down follower replication — triggering Under-Replicated Partitions (URP)!</li>
  <li><strong>What if <code>unclean.leader.election.enable = false</code> and BOTH ISR brokers (<code>B1</code> and <code>B2</code>) suffer hardware failure simultaneously, leaving only stale <code>B3</code>?</strong> The partition pauses writes and reads until <code>B1</code> or <code>B2</code> comes back — preserving zero silent data loss. If <code>B1</code> and <code>B2</code> disks are permanently destroyed and business leadership explicitly approves accepting data loss to restore availability, an operator performs a documented emergency override rather than leaving unclean election permanently enabled. (Failover trade-offs will be studied in depth in <a href="/courses/distributed-systems/learn?lessonSlug=dist-3-2-failover">Distributed Systems 3.2</a>.)</li>
</ul>

<p><strong>Lessons from verified real-world systems &amp; hypothetical failure drills:</strong></p>
<ul>
  <li><strong>Cloudflare engineering scale &amp; health checks (blogs 19/07/2022 &amp; 24/01/2023):</strong> Cloudflare has operated Apache Kafka in production since <code>2014</code> across <code>14</code> clusters (~<code>330</code> nodes spanning multiple data centers), processing over one trillion inter-service messages in eight years (including strict one-Protobuf-type-per-topic rules on their Messagebus cluster). In January 2023, they highlighted why connection-only health checks fail on Kubernetes and shifted to tracking offset/lag progress — reinforcing why every layer from broker replication to consumer offset tracking must be verified by real metrics, not assumptions.</li>
  <li><strong><code>cuongthai.com</code> concurrency &amp; disk incidents (03/07, 06/07 &amp; 18/08/2026):</strong> Two racing auto-deploys caused 500 errors and orphaned <code>Exited (137)</code> containers (solved by serializing deployments through one strict script — the same intuition behind single-partition ordering and leader epochs), while disk exhaustion at <code>1.8 GB</code> on <code>18/08/2026</code> proves why bounded retention and automated disk hygiene are non-negotiable.</li>
  <li><strong>Classic Kafka core failures (hypothetical scenarios reproduced in Lab 1):</strong> Leader Skew overloading one broker, <code>acks = 1</code> losing confirmed writes on leader crash, unclean leader election truncating committed logs, and <code>retention.bytes = -1</code> filling disks are presented here as <em>hypothetical scenarios</em> reproduced deterministically in our simulation rather than attributed to named companies.</li>
</ul>

<div class="callout danger">
  <p><strong>Attacker's perspective (hypothetical scenario) — Disk-exhaustion &amp; topic-flood attack on an exposed broker:</strong> Suppose an internal broker cluster runs without authentication (<code>PLAINTEXT</code>) with Kafka's default <code>auto.create.topics.enable = true</code> and <code>retention.bytes = -1</code>, and a compromised staging container can reach port <code>9092</code> or the KRaft controller port. An attacker can (1) spray writes to thousands of random topic names, exploding partition folders, open file descriptors, and KRaft metadata logs; or (2) flood an existing topic with large payloads until broker disks hit <code>100%</code> and crash the entire cluster — denying service to every legitimate LabFlow microservice.</p>
  <p><strong>Defenses:</strong> (1) Always set <code>auto.create.topics.enable=false</code> in shared/production clusters; (2) isolate the KRaft controller listener (e.g., port <code>9093</code>) on a private internal network unreachable by application clients; (3) enforce TLS encryption, SASL authentication, and least-privilege per-service ACLs plus client produce quotas (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>); (4) set explicit per-partition <code>retention.bytes</code> caps and disk utilization alerts (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</p>
</div>

<h3>How companies do this in practice</h3>
<p>Before taking a Kafka cluster to production, platform and backend teams institutionalize the configurable controls across Lab 1's four core layers (while relying on Kafka's always-on built-in invariants such as monotonic offsets and <code>leaderEpoch</code> fencing):</p>
<ul>
  <li><strong>Cluster &amp; topic configuration as code (Terraform / GitOps):</strong> Every topic's partition count, <code>replication.factor = 3</code>, <code>min.insync.replicas = 2</code>, <code>unclean.leader.election.enable = false</code>, and per-partition <code>retention.bytes</code> are declared in Git and reviewed in Pull Requests — never clicked together manually in a UI.</li>
  <li><strong>Rack-aware replica placement (<code>broker.rack</code>):</strong> Production brokers are tagged by Availability Zone / physical rack so Kafka spreads a partition's 3 replicas across 3 distinct failure domains — ensuring losing an entire rack (power/switch) still leaves 2 ISR replicas alive and zero committed data lost even without per-record <code>fsync()</code>.</li>
  <li><strong>Proactive core metrics &amp; runbooks:</strong> Dashboards alert on <code>UnderReplicatedPartitions &gt; 0</code>, offline partitions (<code>&gt; 0</code> = page immediately), leader imbalance across brokers, KRaft quorum health, and broker disk usage (&gt; 70% warning, &gt; 85% critical) — paired with runbooks for rolling upgrades (one broker at a time, waiting for URP to return to <code>0</code> before touching the next broker) and emergency retention tightening (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">9.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">9.3</a>).</li>
  <li><strong>Automated CI tests &amp; strict contracts:</strong> Integration suites spin up ephemeral Kafka containers via Testcontainers, and every topic names an owning team with a documented partition-key contract so downstream teams know which ordering guarantees hold.</li>
</ul>

<h3>What interviewers will ask</h3>
<p>Mastering Lab 1 prepares you for four high-frequency Chapter 1 backend &amp; platform interview questions:</p>
<ol>
  <li><strong>[Intern / Fresher] "You created a topic with 3 partitions keyed by <code>bookingId</code>. Traffic grew, so someone increased it to 6 partitions live. What breaks?"</strong>
    <br /><em>Model answer:</em> Keyed routing hashes <code>murmur2(key) % partitionCount</code>. Changing the modulus from <code>3</code> to <code>6</code> sends new events for in-flight bookings to different partitions than their earlier events, breaking per-booking ordering when consumers read partitions in parallel.
    <br /><em>Follow-up "why":</em> "Why doesn't Kafka automatically reshuffle existing records into the 6 partitions?" (Existing partition logs are immutable append-only segments on disk; moving records would rewrite offsets and break every consumer group's committed offset.)
    <br /><em>Common mistake:</em> Saying "Kafka automatically rebalances old messages into the new partitions."</li>
  <li><strong>[Junior / 0–1 year] "Why do Kafka clusters deploy 3 or 5 KRaft controllers instead of 2 or 4?"</strong>
    <br /><em>Model answer:</em> KRaft uses Raft majority quorum (<code>⌊N/2⌋ + 1</code>). With <code>N = 2</code>, quorum is <code>2</code>, so losing 1 node stalls metadata commits (0 fault tolerance). With <code>N = 4</code>, quorum is <code>3</code>, tolerating only 1 failure — identical to <code>N = 3</code> but with extra cost and higher failure probability.
    <br /><em>Follow-up "why":</em> "If 1 of 3 KRaft controllers crashes, do existing brokers stop serving produce/fetch traffic?" (No — the remaining 2 controllers still hold quorum (<code>2/3</code>) and keep managing metadata normally.)
    <br /><em>Common mistake:</em> Assuming 2 controllers provide active-standby failover automatically without a tie-breaker.</li>
  <li><strong>[1–2 years] "Explain how <code>replication.factor = 3</code>, <code>min.insync.replicas = 2</code>, and <code>acks = all</code> work together — and why setting <code>min.insync.replicas = 3</code> is usually a mistake."</strong>
    <br /><em>Model answer:</em> With <code>RF = 3</code> and <code>acks = all</code>, a write succeeds only when every broker currently in ISR acknowledges it, and the broker refuses writes if ISR size drops below <code>min.insync.replicas</code>. At <code>min.insync.replicas = 2</code>, every ACKed record lives on at least 2 brokers (surviving a sudden leader crash with 0 loss) while still allowing 1 broker to go down for rolling upgrades. Setting <code>min.insync.replicas = 3</code> leaves zero margin: stopping any single broker halts all writes immediately.
    <br /><em>Follow-up "why":</em> "What if a producer uses <code>acks = 1</code> while the topic has <code>min.insync.replicas = 2</code>?" (<code>min.insync.replicas</code> is NOT enforced for <code>acks = 1</code> — the leader ACKs immediately after writing locally, so confirmed records can still be lost if the leader crashes before followers fetch.)
    <br /><em>Common mistake:</em> Believing <code>min.insync.replicas = 2</code> protects producers that left <code>acks = 1</code>.</li>
  <li><strong>[3+ years] "How does Kafka achieve very high disk throughput without forcing <code>fsync()</code> on every record, and why do production brokers keep JVM Heap small?"</strong>
    <br /><em>Model answer:</em> Kafka appends sequentially in batches into OS Page Cache (avoiding random disk seeks and expensive per-record <code>fsync()</code>) and achieves durability across machines via ISR replication (ideally across racks using <code>broker.rack</code>). Keeping JVM Heap lean (typically <code>4–6 GiB</code> on 32–64 GiB hosts) avoids long GC pauses and leaves most RAM to the OS Page Cache so real-time consumers read straight from RAM — and without TLS, Kafka can send cached bytes directly to the network socket via Zero-Copy (<code>FileChannel.transferTo()</code> / <code>sendfile</code>).
    <br /><em>Follow-up "why":</em> "What changes in that Zero-Copy path when you enable TLS encryption on broker listeners?" (Encrypted bytes must be processed in user space by the JVM/TLS layer, so Apache Kafka loses kernel-to-NIC Zero-Copy when TLS is enabled, though sequential I/O and OS Page Cache still deliver huge speedups.)
    <br /><em>Common mistake:</em> Claiming Kafka caches messages inside a giant JVM Heap or claiming Zero-Copy still applies unchanged over TLS.</li>
</ol>

<h3>✅ Self-check: requirements, pass criteria and common mistakes</h3>
<p>LabFlow is your own project, so this lesson gives you requirements, reference numbers and hints, not a finished solution. Your proof is a run on your machine that meets the criteria below.</p>

<h4>Requirements and pass criteria</h4>
<table>
  <thead><tr><th>Check</th><th>Requirement</th><th>Pass when the report shows</th></tr></thead>
  <tbody>
    <tr><td>Check 1</td><td>No booking is split across partitions, no step is out of order, retention moves <code>logStartOffset</code> without renumbering</td><td><code>0/6</code>, <code>0</code>, <code>logStartOffset=3, LEO=6, lag=0</code></td></tr>
    <tr><td>Check 2</td><td>The KRaft quorum survives 1 lost controller, the three brokers share writes equally, a stale leader is always rejected</td><td>fault tolerance <code>1</code>, <code>6/6/6</code>, <code>0</code> accepted, <code>2</code> rejected</td></tr>
    <tr><td>Check 3</td><td>Writing continues during maintenance and no ACKed record is lost</td><td><code>4/4</code>, <code>0/5</code>, no unclean election, nothing truncated</td></tr>
    <tr><td>Check 4</td><td>A few segments, offset <code>27</code> can be found, retention has an upper bound, no fsync per record, enough Page Cache for the hot set</td><td><code>2</code> to <code>6</code> segments, <code>OK</code>, a positive number, <code>0</code>, at least <code>12 GiB</code></td></tr>
  </tbody>
</table>

<p>Run your edited copy. The grader is already inside the starter file:</p>
<pre><code class="language-bash">node chay/kafka-1-5-lab/01-khoi-dau-lab-1.mjs</code></pre>

<p><strong>Reference result</strong> (from an earlier real run, Node.js, macOS arm64; use it to compare, your numbers may differ where the note says so):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 1 (Khởi đầu): Kiểm toán kiến trúc lõi LabFlow Chương 1 (Ticket LF-101) ===

[Kiểm tra 1 — Partition, Key &amp; Trục Offset (Bài 1.1)] PASS (2.0/2.0 điểm)
  đơn bị tách partition=0/6 | sai thứ tự=0 | sau retention: logStartOffset=3, LEO=6, lag=0
[Kiểm tra 2 — Cụm 3 Broker, KRaft &amp; Leader Epoch (Bài 1.2)] PASS (2.0/2.0 điểm)
  KRaft=3 nút (quorum=2, chịu hỏng=1) | ghi theo broker B1=6/B2=6/B3=6 | zombie lọt=0, bị chặn=2
[Kiểm tra 3 — Nhân bản, ISR, min.insync &amp; Unclean (Bài 1.3)] PASS (2.0/2.0 điểm)
  bảo trì mất 1 broker ghi được=4/4 | mất bản ghi đã ACK khi leader chết=0/5 | bầu bẩn=0, cắt log đã commit=0
[Kiểm tra 4 — Segment, Index đĩa, fsync &amp; Page Cache (Bài 1.4)] PASS (2.0/2.0 điểm)
  segment=3 (6 tệp thật) | tìm offset 27=OK | retentionBytes=3600 | fsync lẻ=0 | PageCache=26GiB (hit~100%)

TỔNG KẾT LAB 1: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 1 = 10.0)</div>
<p>The segment count, <code>retentionBytes</code> and Page Cache figures in Check 4 depend on the values you picked. The other numbers are deterministic.</p>

<p><strong>Real Apache Kafka 4.4.0 CLI verification on your 3-broker KRaft Compose stack:</strong> Before starting the 3-broker cluster from <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a>, do two quick prep steps: (1) <strong>stop the 1-node container from <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a></strong> (<code>docker compose down</code>) so host port <code>9092</code> does not collide; and (2) add <code>KAFKA_LOG_DIRS: /var/lib/kafka/data</code> under <code>environment:</code> for all 3 services (<code>kafka-1</code>, <code>kafka-2</code>, <code>kafka-3</code>) in <code>infra/docker-compose.cluster.yml</code> and recreate the cluster (<code>docker compose -f infra/docker-compose.cluster.yml down &amp;&amp; docker compose -f infra/docker-compose.cluster.yml up -d</code>) — Lesson 1.2's compose did not set <code>KAFKA_LOG_DIRS</code> or volumes (the <code>/var/lib/kafka/data</code> path was from Lesson 0.2), so without adding it, command 5 below will fail with <code>No such file or directory</code>! <em>(Not executed inside the authoring sandbox — requires your local 3-broker Docker Compose stack; the simulation above checks the equivalent rules.)</em></p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Verify KRaft 3-controller quorum health (Lesson 1.2)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-metadata-quorum.sh &#92;
  --bootstrap-server kafka-1:29092 describe --status

<span class="tok-comment"># 2. Create LabFlow topic with RF=3, min.insync.replicas=2, unclean=false, and per-partition retention.bytes</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:29092 --create &#92;
  --topic labflow.bookings.m1 --partitions 3 --replication-factor 3 &#92;
  --config min.insync.replicas=2 &#92;
  --config unclean.leader.election.enable=false &#92;
  --config retention.bytes=104857600

<span class="tok-comment"># 3. Inspect Leader, Replicas, and Isr columns across all 3 partitions (Lessons 1.2 &amp; 1.3)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:29092 --describe --topic labflow.bookings.m1

<span class="tok-comment"># 4. Trigger preferred leader election if leaders ever skew onto one broker (Lesson 1.2)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-leader-election.sh &#92;
  --bootstrap-server kafka-1:29092 --election-type preferred --all-topic-partitions

<span class="tok-comment"># 5. Inspect real .log, .index, .timeindex segment files inside broker-1 data dir (Lesson 1.4)</span>
docker exec -it kafka-1 ls -lh /var/lib/kafka/data/labflow.bookings.m1-0</code></pre>

<p><strong>What you will observe on your terminal (run locally to see):</strong> <code>kafka-metadata-quorum.sh</code> reports one active <code>LeaderId</code> and <code>3</code> voters; <code>kafka-topics.sh --describe</code> prints columns <code>Partition</code>, <code>Leader</code> (spread across <code>1</code>, <code>2</code>, <code>3</code>), <code>Replicas</code> (3 broker IDs per partition), and <code>Isr</code> (matching all 3 healthy brokers); and <code>ls -lh</code> reveals <code>00000000000000000000.log</code> plus its <code>.index</code> and <code>.timeindex</code> files (pre-allocated to <code>10M</code> on the active segment until rolled and truncated).</p>

<details><summary><strong>Client configuration frame (Node.js and Spring Boot, with TODOs)</strong></summary>
<p>Both clients need the same three decisions: several seed brokers, an <code>acks</code> level, and a message key. The frame shows where each decision goes. Producer code is taught in Chapter 2 and Chapter 6. It needs your own Kafka broker, so it was not run while writing this lesson.</p>
<pre><code class="language-javascript">import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-booking-api',
  brokers: [], <span class="tok-comment">// TODO: list more than one seed broker, so discovery survives one broker being down</span>
});

const producer = kafka.producer();
await producer.connect();
await producer.send({
  topic: 'labflow.bookings.m1',
  acks: undefined, <span class="tok-comment">// TODO: the acks level that makes min.insync.replicas count</span>
  messages: [
    {
      key: undefined, <span class="tok-comment">// TODO: the field that keeps one booking in one partition</span>
      value: JSON.stringify({ bookingId: 'BK-01', event: 'BOOKING_CREATED', room: 'A101' }),
    },
  ],
});</code></pre>

<pre><code class="language-yaml">spring:
  kafka:
    bootstrap-servers: <span class="tok-comment"># TODO: several seed brokers, comma separated</span>
    producer:
      acks: <span class="tok-comment"># TODO: acks level</span>
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.apache.kafka.common.serialization.StringSerializer</code></pre>
</details>

<h4>Common mistakes</h4>
<ul>
  <li>Fixing only the missing key and leaving the mid-stream partition resize. Both break the order of one booking.</li>
  <li>Choosing <code>4</code> controllers "to be safer". The quorum becomes <code>3</code>, so the cluster still survives only one failure and costs one more node.</li>
  <li>Setting <code>min.insync.replicas</code> equal to the replication factor. The first maintenance window then blocks every write.</li>
  <li>Believing <code>acks=all</code> alone is enough. If the ISR shrinks to the leader, <code>min.insync.replicas=1</code> still accepts the write and the record can be lost.</li>
  <li>Giving most of the RAM to the JVM Heap. Kafka reads through the OS Page Cache, so a large heap makes reads slower.</li>
  <li>Forgetting that <code>retention.bytes</code> applies per partition. Multiply by partitions and by the replication factor before you size the disk.</li>
</ul>

<h3>🚀 Stretch challenges</h3>
<p><strong>1. Write the Milestone 1 Mini-Log yourself.</strong> Create <code>mini-log/mini-log.mjs</code>, a small partitioned log that stores real files on disk.</p>
<ul>
  <li>Three partition directories, <code>labflow.bookings-0</code> to <code>labflow.bookings-2</code>. Each holds 20-digit <code>.log</code> and sparse <code>.index</code> files.</li>
  <li>Appending 24 events (8 bookings, 3 steps each) keeps every booking in one partition and rolls to a new segment at <code>SEGMENT_BYTES</code> (default <code>420</code>, index interval <code>180</code>).</li>
  <li>A new instance on the same directory recovers <code>logStartOffset</code> and <code>LEO</code> from disk alone.</li>
  <li>Reading an offset takes two steps: find the segment, then use the sparse index and scan.</li>
  <li>Deleting the oldest segment moves <code>logStartOffset</code> and leaves the other offsets unchanged.</li>
  <li>Two consumer groups on one partition report independent lag.</li>
</ul>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>The file name is the base offset of a segment. What does that let you decide without opening the file?</li>
  <li>Recovery must not rely on anything held in memory. Which numbers can you rebuild from file names and the last line?</li>
  <li>A sparse index does not store every offset. After the lookup, how far do you still have to scan?</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — APIs and lessons to reread</strong></summary>
<p>Use <code>fs.readdirSync</code>, <code>fs.appendFileSync</code>, <code>fs.readFileSync</code>, <code>fs.unlinkSync</code> and <code>Buffer.byteLength</code> (positions are bytes, not characters). Reread <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a> for segments, the sparse index and retention, and <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a> for offsets, <code>LEO</code> and lag.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>The main program below already prints the report. The five methods with TODOs are yours, so running it now stops with a <code>TODO</code> error.</p>
<pre><code class="language-javascript"><span class="tok-comment">// mini-log/mini-log.mjs</span>
<span class="tok-comment">// Pure Node.js SIMULATION — not real Apache Kafka.</span>
<span class="tok-comment">// Project Milestone 1 (LabFlow): Persistent multi-partition Mini-Log on real disk files,</span>
<span class="tok-comment">// 20-digit segment rolling (.log + sparse .index), crash-restart recovery from disk,</span>
<span class="tok-comment">// 2-phase binary-search offset lookup, O(1) oldest-segment deletion preserving offsets, and lag tracking.</span>

import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve('tmp/kafka-1-5-lab/milestone1');
const KEEP_DATA = process.env.KEEP_DATA === '1';
const SEGMENT_BYTES = Number(process.env.SEGMENT_BYTES ?? 420);
const INDEX_INTERVAL = Number(process.env.INDEX_INTERVAL ?? 180);

const pad20 = (n) =&gt; String(n).padStart(20, '0');
function toyHash(str) {
  let h = 2166136261;
  for (let i = 0; i &lt; str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h &gt;&gt;&gt; 0;
}

class DiskPartitionLog {
  constructor(dir, segmentBytes, indexInterval) {
    this.dir = dir;
    this.segmentBytes = segmentBytes;
    this.indexInterval = indexInterval;
    this.segments = [];
    this.nextOffset = 0;
    this.bytesSinceIndex = indexInterval;
    fs.mkdirSync(dir, { recursive: true });
    this.recoverFromDisk();
  }

  recoverFromDisk() {
    <span class="tok-comment">// TODO 1: list the .log files in this.dir in ascending order; if there are none, open segment 0</span>
    <span class="tok-comment">// TODO 2: for each file read baseOffset from its name, its size, and the highest offset inside</span>
    <span class="tok-comment">// TODO 3: rebuild this.segments and set this.nextOffset to the highest offset + 1</span>
    throw new Error('TODO 1-3: recoverFromDisk');
  }

  openSegment(base) {
    const logPath = path.join(this.dir, &#96;&#36;{pad20(base)}.log&#96;);
    const idxPath = path.join(this.dir, &#96;&#36;{pad20(base)}.index&#96;);
    fs.writeFileSync(logPath, '');
    fs.writeFileSync(idxPath, '');
    const seg = { base, logPath, idxPath, size: 0 };
    this.segments.push(seg);
    this.bytesSinceIndex = this.indexInterval;
    return seg;
  }

  append(key, payload) {
    <span class="tok-comment">// TODO 4: assign the next offset and serialise { offset, key, payload } as one JSON line</span>
    <span class="tok-comment">// TODO 5: roll to a new segment (openSegment) when the active one would pass this.segmentBytes</span>
    <span class="tok-comment">// TODO 6: write the line, and write a sparse index row "offset:position" only every this.indexInterval bytes</span>
    <span class="tok-comment">// TODO 7: update the segment size and return the offset</span>
    throw new Error('TODO 4-7: append');
  }

  logStartOffset() { return this.segments[0]?.base ?? 0; }
  logEndOffset() { return this.nextOffset; }

  readByOffset(target) {
    <span class="tok-comment">// TODO 8: return null when target is outside [logStartOffset, logEndOffset)</span>
    <span class="tok-comment">// TODO 9: phase 1, binary search for the last segment whose base &lt;= target</span>
    <span class="tok-comment">// TODO 10: phase 2, binary search the sparse index, then scan the .log from that position</span>
    <span class="tok-comment">// TODO 11: return { rec, segFile, segSteps, idxSteps, scanSteps }</span>
    throw new Error('TODO 8-11: readByOffset');
  }

  deleteOldestSegment() {
    <span class="tok-comment">// TODO 12: never delete the active segment; remove both files of the oldest one</span>
    <span class="tok-comment">// TODO 13: return the deleted .log file name. Which offsets must change? (none)</span>
    throw new Error('TODO 12-13: deleteOldestSegment');
  }
}

class MiniTopicCluster {
  constructor(rootDir, topic, numPartitions) {
    this.topic = topic;
    this.partitions = Array.from({ length: numPartitions }, (_, p) =&gt;
      new DiskPartitionLog(path.join(rootDir, &#96;&#36;{topic}-&#36;{p}&#96;), SEGMENT_BYTES, INDEX_INTERVAL)
    );
  }
  produce(key, payload) {
    <span class="tok-comment">// TODO 14: choose the partition from the key, append there, return { partition, offset }</span>
    throw new Error('TODO 14: produce');
  }
}

try {
  fs.rmSync(DATA_DIR, { recursive: true, force: true });
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log(&#96;=== Mốc dự án 1 (LabFlow): Mini-Log lưu đĩa thật (segmentBytes=&#36;{SEGMENT_BYTES}B, indexInterval=&#36;{INDEX_INTERVAL}B) ===&#92;n&#96;);

  <span class="tok-comment">// 1. Append 24 LabFlow events (8 bookings x 3 lifecycle steps) across 3 partitions</span>
  let topic = new MiniTopicCluster(DATA_DIR, 'labflow.bookings', 3);
  const bookings = ['BK-01', 'BK-02', 'BK-03', 'BK-04', 'BK-05', 'BK-06', 'BK-07', 'BK-08'];
  const steps = ['BOOKING_CREATED', 'ROOM_LOCKED', 'BOOKING_CONFIRMED'];
  for (const st of steps) {
    for (const bk of bookings) topic.produce(bk, { event: st, room: 'A101' });
  }

  console.log('1) Trạng thái trên đĩa sau khi ghi 24 sự kiện:');
  topic.partitions.forEach((p, i) =&gt; {
    console.log(&#96;   labflow.bookings-&#36;{i}: segments=&#36;{p.segments.length} | logStartOffset=&#36;{p.logStartOffset()} | LEO=&#36;{p.logEndOffset()}&#96;);
  });

  <span class="tok-comment">// 2. Simulate broker restart -&gt; instantiate fresh cluster recovering entirely from disk</span>
  topic = new MiniTopicCluster(DATA_DIR, 'labflow.bookings', 3);
  const busiestIdx = topic.partitions.reduce((best, p, i, arr) =&gt; (p.logEndOffset() &gt; arr[best].logEndOffset() ? i : best), 0);
  const busiest = topic.partitions[busiestIdx];
  const target = busiest.logEndOffset() - 2;
  const hit = busiest.readByOffset(target);
  console.log(&#96;&#92;n2) Sau khi khởi động lại từ đĩa — tra cứu P&#36;{busiestIdx} offset=&#36;{target}:&#96;);
  console.log(&#96;   Tìm thấy trong &#36;{hit.segFile}: key=&#36;{hit.rec.key}, event=&#36;{hit.rec.payload.event} (bước nhị phân seg=&#36;{hit.segSteps}, index=&#36;{hit.idxSteps}, quét tuần tự=&#36;{hit.scanSteps})&#96;);

  <span class="tok-comment">// 3. Delete oldest segment on busiest partition (O(1) retention) -&gt; logStartOffset advances, surviving offsets unchanged</span>
  const removed = busiest.deleteOldestSegment();
  const stillThere = busiest.readByOffset(target);
  const gone = busiest.readByOffset(0);
  console.log(&#96;&#92;n3) Sau retention xoá segment cũ (&#36;{removed}) trên P&#36;{busiestIdx}:&#96;);
  console.log(&#96;   logStartOffset mới=&#36;{busiest.logStartOffset()} | LEO giữ nguyên=&#36;{busiest.logEndOffset()} | đọc offset 0=&#36;{gone ? 'CÒN' : 'KHÔNG CÒN'} | đọc offset &#36;{target}=&#36;{stillThere ? 'CÒN NGUYÊN' : 'MẤT'}&#96;);

  <span class="tok-comment">// 4. Measure lag for 2 independent consumer groups reading the busiest partition at different speeds</span>
  const emailCommitted = busiest.logEndOffset();
  const analyticsCommitted = Math.max(busiest.logStartOffset(), busiest.logEndOffset() - 3);
  console.log(&#96;&#92;n4) Đo lag 2 consumer group độc lập trên P&#36;{busiestIdx}:&#96;);
  console.log(&#96;   email-group:     committed=&#36;{emailCommitted} | LEO=&#36;{busiest.logEndOffset()} | LAG=&#36;{busiest.logEndOffset() - emailCommitted}&#96;);
  console.log(&#96;   analytics-group: committed=&#36;{analyticsCommitted} | LEO=&#36;{busiest.logEndOffset()} | LAG=&#36;{busiest.logEndOffset() - analyticsCommitted}&#96;);
} finally {
  if (!KEEP_DATA) fs.rmSync(DATA_DIR, { recursive: true, force: true });
}</code></pre>
</details>

<p>Run it when your methods are ready. Add <code>KEEP_DATA=1</code> to keep the files in <code>tmp/kafka-1-5-lab/milestone1/</code> and open them.</p>
<pre><code class="language-bash">node mini-log/mini-log.mjs</code></pre>

<p><strong>Reference result</strong> (from an earlier real run, Node.js, macOS arm64; use it to compare, your numbers may differ where the note says so):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 1 (LabFlow): Mini-Log lưu đĩa thật (segmentBytes=420B, indexInterval=180B) ===

1) Trạng thái trên đĩa sau khi ghi 24 sự kiện:
   labflow.bookings-0: segments=2 | logStartOffset=0 | LEO=6
   labflow.bookings-1: segments=2 | logStartOffset=0 | LEO=9
   labflow.bookings-2: segments=2 | logStartOffset=0 | LEO=9

2) Sau khi khởi động lại từ đĩa — tra cứu P1 offset=7:
   Tìm thấy trong 00000000000000000005.log: key=BK-04, event=BOOKING_CONFIRMED (bước nhị phân seg=2, index=2, quét tuần tự=3)

3) Sau retention xoá segment cũ (00000000000000000000.log) trên P1:
   logStartOffset mới=5 | LEO giữ nguyên=9 | đọc offset 0=KHÔNG CÒN | đọc offset 7=CÒN NGUYÊN

4) Đo lag 2 consumer group độc lập trên P1:
   email-group:     committed=9 | LEO=9 | LAG=0
   analytics-group: committed=6 | LEO=9 | LAG=3</div>
<p>The result is deterministic with these settings. <code>toyHash</code> is a demonstration hash, not the <code>murmur2</code> of the Java client, so real Kafka may pick another partition number for <code>BK-04</code> while still keeping all its events together.</p>

<h4>Common mistakes</h4>
<ul>
  <li>Counting characters instead of bytes. Vietnamese text makes index positions wrong.</li>
  <li>Starting a new segment at offset <code>0</code> instead of the offset of its first record.</li>
  <li>Computing <code>LEO</code> from the number of remaining lines. After retention that number is too small.</li>
  <li>Deleting the <code>.log</code> file but leaving its <code>.index</code> behind.</li>
</ul>

<ol start="2">
  <li><strong>Live 3-broker failover drill on your laptop:</strong> On your Lesson 1.2 Docker Compose stack, stop one broker (<code>docker stop kafka-2</code>), run <code>kafka-topics.sh --describe --topic labflow.bookings.m1</code> to watch <code>Isr</code> shrink from 3 brokers to 2 and see any partition led by <code>2</code> switch automatically to another ISR broker, verify producing with <code>acks=all</code> still succeeds, then run <code>docker start kafka-2</code> and watch <code>Isr</code> expand back to 3!</li>
  <li><strong>Add a <code>.timeindex</code> file to your Milestone 1 Mini-Log:</strong> Extend <code>mini-log/mini-log.mjs</code> so each record stores a millisecond <code>timestamp</code> (just as Kafka added in 0.10), writes sparse <code>timestamp:offset</code> rows into <code>&lt;base&gt;.timeindex</code>, and supports a <code>findOffsetByTimestamp(ts)</code> lookup — the exact mechanism behind <code>--reset-offsets --to-datetime</code>!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Save and run the starter script from Section 2 (<code>node chay/kafka-1-5-lab/01-khoi-dau-lab-1.mjs</code>) and examine every broken metric in the 4 <code>FAIL</code> sections — especially <code>lag=-3</code>, <code>quorum=2, chịu hỏng=0</code>, and <code>mất bản ghi đã ACK=3/5</code>.</li>
    <li>Duplicate <code>01-khoi-dau-lab-1.mjs</code> into a working copy and patch all 4 TODO blocks yourself until you reach <code>4/4 PASS</code>. As an experiment, temporarily set <code>minInsyncReplicas: 3</code> and re-run to observe <code>bảo trì mất 1 broker ghi được=0/4</code> firsthand, then restore it to <code>2</code> (then compare your report with the table in "Self-check").</li>
    <li>Finish the Milestone 1 Mini-Log from the frame in Stretch challenges, then run it with a smaller segment threshold: <code>SEGMENT_BYTES=250 node mini-log/mini-log.mjs</code>. Confirm that <code>labflow.bookings-1</code> now rolls into <code>3</code> segments, <code>offset=7</code> lands in <code>00000000000000000006.log</code>, and deleting the oldest segment advances <code>logStartOffset</code> to <code>3</code> while keeping <code>LEO = 9</code>. (Optional: add <code>KEEP_DATA=1</code> to inspect the files in <code>tmp/kafka-1-5-lab/milestone1/</code>, then delete that temp folder when finished.)</li>
    <li>Adapt <code>mini-log/mini-log.mjs</code> to your registered capstone topic/events, write <code>docs/milestone-1-core-spec.md</code> with your per-partition <code>retention.bytes</code> math, verify the topic on your local Kafka 4.4.0 Compose stack, and tag the commit <code>milestone-1</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your patched Lab 1 script outputs <code>TỔNG KẾT LAB 1: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 1 = 10.0)</code>, your <code>SEGMENT_BYTES=250</code> run confirms <code>segments=3</code> and <code>logStartOffset mới=3 | LEO giữ nguyên=9</code> on P1, and your repository contains <code>mini-log/</code> + <code>docs/milestone-1-core-spec.md</code> + <code>docs/milestone-1-proof.txt</code> tagged <code>milestone-1</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Log Start Offset (<code>logStartOffset</code>)</span><span class="v">The earliest offset still retained in a partition; deleting old segments advances <code>logStartOffset</code> without renumbering later records. Distinct from <strong>LSO (Last Stable Offset)</strong>, which in Kafka marks the offset up to which a transactional <code>read_committed</code> consumer can read.</span></div>
  <div class="kv"><span class="k">KRaft quorum (<code>⌊N/2⌋ + 1</code>)</span><span class="v">The strict majority of KRaft controller voters needed to commit cluster metadata — always deploy an odd count (<code>3</code> or <code>5</code>).</span></div>
  <div class="kv"><span class="k">Leader Skew</span><span class="v">An unbalanced cluster state where too many partition leaders pile onto one broker, overloading its CPU, disk, and network.</span></div>
  <div class="kv"><span class="k">Leader Epoch</span><span class="v">An always-on monotonically increasing generation number incremented on each leader failover: stale Produce requests to an old leader get <code>NOT_LEADER_OR_FOLLOWER</code> (or fail to commit without ISR under <code>acks=all</code>), while Fetch/replication with a stale epoch gets <code>FENCED_LEADER_EPOCH</code>.</span></div>
  <div class="kv"><span class="k">ISR (In-Sync Replicas)</span><span class="v">The dynamic set of replicas caught up with the partition leader; only ISR replicas advance the High Watermark and qualify for clean leader election.</span></div>
  <div class="kv"><span class="k"><code>min.insync.replicas</code></span><span class="v">Minimum ISR size required for a broker to accept <code>acks=all</code> writes — typically <code>2</code> when <code>RF = 3</code>.</span></div>
  <div class="kv"><span class="k"><code>unclean.leader.election.enable</code></span><span class="v">Default <code>false</code> in Kafka 4.x; prevents promoting an out-of-sync replica as leader (avoiding committed data loss and log truncation).</span></div>
  <div class="kv"><span class="k">Sparse index (<code>.index</code>)</span><span class="v">A compact per-segment file mapping periodic offsets to byte positions in <code>.log</code> so brokers locate any offset in O(log S) + a tiny scan.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Strict per-entity order requires BOTH a deterministic partition key (such as <code>bookingId</code>) and a stable partition count; retention only advances <code>logStartOffset</code> and never resets surviving offsets.</li>
  <li>Production KRaft clusters use odd controller counts (<code>3</code> or <code>5</code>), balance preferred leaders evenly across brokers, and rely on Kafka's always-on stale-leader fencing (<code>NOT_LEADER_OR_FOLLOWER</code> / ISR commit checks on Produce; <code>FENCED_LEADER_EPOCH</code> on Fetch/replication).</li>
  <li>The production durability baseline is <code>replication.factor = 3</code> + <code>min.insync.replicas = 2</code> + <code>acks = all</code> + <code>unclean.leader.election.enable = false</code>: zero ACKed data loss on leader crash AND uninterrupted writes during 1-broker maintenance.</li>
  <li>Kafka achieves high disk speed through sequential writes, reasonably sized segments (default <code>1 GiB</code>), sparse <code>.index</code> lookup, ISR replication instead of per-record <code>fsync()</code>, and a lean JVM Heap leaving most RAM to the OS Page Cache.</li>
  <li>Always size <code>retention.bytes</code> per partition (cluster disk ceiling ≈ <code>retention.bytes × partitions × RF</code> + active segments) so traffic spikes never crash broker disks.</li>
  <li>With Lab 1 and Project Milestone 1 complete, test your mastery in <a href="/courses/kafka/learn?lessonSlug=kafka-1-6-quiz">Chapter 1 Quiz (1.6)</a>, then move on to Chapter 2 (<a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">2.1 Your first producer</a>).</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative Kafka 4.x configuration reference for broker, topic, KRaft, replication, and log storage settings.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Confluent — Introduction to Apache Kafka Architecture</span><span class="lc-sub">Clear architectural walkthrough of topics, partitions, brokers, replication, and log retention.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Kafka Tutorials &amp; Patterns</span><span class="lc-sub">Hands-on tutorials covering Kafka internals, durability trade-offs, and Java/Node.js clients.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering: Processing 1 Trillion Messages with Kafka (2022)</span><span class="lc-sub">Real-world lessons from operating 14 Kafka clusters (~330 nodes) across multiple data centers since 2014.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering: Intelligent Automatic Restarts for Unhealthy Consumers (2023)</span><span class="lc-sub">Why offset and lag progression beat connection-only liveness probes on Kubernetes.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5 · Lab chương 1 &amp; Mốc dự án 1</span>
<h2>Lab 1: Kiểm toán cụm lõi LabFlow — và tự viết Mini-Log lưu đĩa thật (Mốc dự án 1)</h2>
<p class="lead">Hiểu riêng lẻ partition (phân vùng), KRaft quorum (đồng thuận quá bán), ISR (tập bản sao đồng bộ) và log segment (đoạn nhật ký trên đĩa) mới chỉ là một nửa chặng đường — sự cố production luôn nổ ra ngay chỗ bốn tầng đó va vào nhau. Trong bài lab tổng hợp Chương 1 này, bạn nhận một ticket kiểm toán kiến trúc thật (<strong>Ticket LF-101</strong>) của <strong>LabFlow</strong>, vá trọn 4 tầng lõi đang hỏng bằng mô phỏng Node.js ghi tệp segment thật trên đĩa, rồi tự tay dựng <strong>Mini-Log lưu đĩa có partition và offset riêng</strong> để chốt <strong>Mốc dự án 1</strong> cho đề tài cuối khoá bạn đã chọn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2</a> (Streams), <a href="/courses/redis/learn?lessonSlug=rd-11-4-cluster">Redis 11.4</a> (Cluster), <a href="/courses/redis/learn?lessonSlug=rd-11-1-nhan-ban">Redis 11.1</a> / <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3</a> (nhân bản), và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-2-fsync">Hệ điều hành 9.3</a> / <a href="/courses/redis/learn?lessonSlug=rd-9-4-aof">Redis 9.4</a> (đệm OS, <code>fsync</code> và nhật ký ghi nối).</p></div>
<p>Bài lab này ghép toàn bộ bốn bài Chương 1 — <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">1.1 Topic, partition và offset</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">1.2 Broker, cụm và controller</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">1.3 Nhân bản và ISR</a>, và <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">1.4 Lưu trữ đĩa &amp; Page Cache</a> — thành một ca kiểm toán thực chiến và mốc dựng kho lưu trữ đầu tiên của dự án xuyên suốt.</p>

<h3>1. Bối cảnh sự cố &amp; Đề bài thực tế (Ticket LF-101)</h3>
<p>Hình dung tuần đầu bạn nâng cấp <strong>LabFlow</strong> (đặt phòng lab, mượn/trả thiết bị, cảm biến IoT và thông báo) từ cụm Docker Compose 1 node ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a> lên cụm tiền-production <strong>3 broker Apache Kafka 4.4.0 (KRaft)</strong>. Một bạn trong nhóm cấu hình vội trước buổi kiểm tải và làm nổ đồng loạt bốn lỗi ở tầng lõi:</p>
<ul>
  <li><strong>Tầng 1.1 — Vỡ thứ tự &amp; hỏng trục offset:</strong> Chuỗi sự kiện đặt phòng (<code>BOOKING_CREATED</code> → <code>ROOM_LOCKED</code> → <code>BOOKING_CONFIRMED</code>) bị gửi với <code>key = null</code>, giữa luồng ai đó lại tăng số partition từ <code>3</code> lên <code>6</code>, và bộ mô phỏng lưu trữ tự viết lại lỡ đánh lại số offset về <code>0</code> sau khi retention (chính sách lưu giữ) xoá bản ghi cũ — làm consumer lag (độ trễ tiêu thụ) tụt xuống số âm (<code>lag = -3</code>)!</li>
  <li><strong>Tầng 1.2 — Quorum KRaft mong manh, Leader Skew &amp; mô phỏng thiếu rào chặn leader cũ:</strong> Cụm được cấp số <em>chẵn</em> <code>2</code> controller KRaft (chịu hỏng 0 nút!), cả <code>3</code> leader partition dồn hết lên Broker 1 (<code>B1</code> gánh 100% lượt ghi trong khi <code>B2</code> và <code>B3</code> ngồi không — hiện tượng <strong>Leader Skew</strong> / lệch leader), và cờ mô phỏng <code>fenceStaleLeaderEpoch</code> được đặt <code>false</code> để giả lập <em>"nếu thiếu cơ chế chặn thì chuyện gì xảy ra"</em>. <strong>Lưu ý quan trọng:</strong> Kafka thật <em>không</em> có cấu hình nào để tắt rào chặn này — cơ chế luôn bật qua hai lớp: lệnh <strong>Produce</strong> (không mang leader epoch) gửi tới leader cũ bị từ chối bằng <code>NOT_LEADER_OR_FOLLOWER</code> (hoặc không commit được vì thiếu ISR khi dùng <code>acks=all</code>), còn lệnh <strong>Fetch/nhân bản</strong> mang <code>leaderEpoch</code> cũ bị chặn bằng <code>FENCED_LEADER_EPOCH</code>.</li>
  <li><strong>Tầng 1.3 — Mất dữ liệu đã xác nhận &amp; cắt bỏ log đã commit:</strong> Dù đặt <code>replication.factor = 3</code> (hệ số nhân bản), topic vẫn để <code>min.insync.replicas = 1</code>, producer dùng <code>acks = 1</code>, và đặt <code>unclean.leader.election.enable = true</code> (cho phép bầu leader bẩn từ bản sao tụt hậu). Khi leader chết đột ngột, <code>3/5</code> đơn đã báo ACK bay hơi vĩnh viễn (và ngay cả khi đổi sang <code>acks = all</code> mà vẫn để <code>min.insync.replicas = 1</code>, hễ follower rớt khiến ISR co còn đúng mình leader thì leader đó vẫn ACK rồi chết kéo mất dữ liệu); còn khi cả 2 nút ISR sập, bản sao tụt hậu được bầu lên và cắt bỏ <code>4</code> bản ghi đã commit.</li>
  <li><strong>Tầng 1.4 — Bùng nổ file descriptor, đĩa không trần, ép <code>fsync</code> &amp; bỏ đói Page Cache:</strong> Ai đó chỉnh <code>segment.bytes</code> bé xíu (đẻ tới <code>36</code> tệp thật chỉ cho <code>36</code> bản ghi), bỏ ngỏ <code>retention.bytes = -1</code> (đĩa phình vô hạn), ép gọi <code>fsync()</code> sau từng bản ghi lẻ thay vì dựa vào nhân bản ISR, và cấp tới <code>28 GiB</code> trên máy chủ <code>32 GiB</code> cho JVM Heap — chỉ chừa lại đúng <code>4 GiB</code> cho OS Page Cache (bộ nhớ đệm trang của hệ điều hành).</li>
</ul>

<p>Hãy liên tưởng Ticket LF-101 như việc kiểm tra kho hồ sơ 3 chi nhánh của trường trước tuần thi: hồ sơ cùng một đơn đặt phòng phải kẹp chung một quyển sổ có đánh số trang tăng dần mãi mãi (partition + key + offset bất biến); ban quản lý 3 chi nhánh phải có số thành viên <em>lẻ</em> để bỏ phiếu quá bán, chia đều sổ chính ra cả 3 phòng và đóng dấu thế hệ mới mỗi lần đổi trưởng phòng (3 KRaft controller + rải đều preferred leader + <code>leaderEpoch</code>); mỗi biên lai quan trọng phải chép sang ít nhất 2 phòng đồng bộ trước khi đưa giấy xác nhận cho sinh viên (<code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>acks=all</code> + cấm bầu bản sao thiếu trang); và mỗi quyển sổ phải dày vừa phải, có hạn mức kệ rõ ràng, đặt sổ đang dùng ngay mặt bàn đọc nhanh thay vì nhốt kín trong kho sau (<code>segment.bytes</code> hợp lý + trần <code>retention.bytes</code> theo từng partition + JVM Heap gọn để chừa RAM cho OS Page Cache).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Yêu cầu 1 (1.1)</span><span class="lz-t">Partition &amp; Offset</span><span class="lz-d">Gắn <code>bookingId</code> làm key, giữ nguyên số partition giữa luồng, và để retention chỉ đẩy <code>logStartOffset</code> chứ không reset offset.</span></div>
  <div class="lz-step"><span class="lz-k">Yêu cầu 2 (1.2)</span><span class="lz-t">Cụm 3 Broker KRaft</span><span class="lz-d">Đổi sang <code>3</code> controller KRaft (quorum 2, chịu mất 1 nút), rải đều leader lên <code>B1/B2/B3</code>, và đặt cờ mô phỏng <code>fenceStaleLeaderEpoch: true</code> (cơ chế luôn bật ở Kafka thật).</span></div>
  <div class="lz-step"><span class="lz-k">Yêu cầu 3 (1.3)</span><span class="lz-t">ISR &amp; Độ bền</span><span class="lz-d">Chốt bộ ba <code>RF=3</code>, <code>min.insync.replicas=2</code>, <code>acks=all</code> cùng <code>unclean.leader.election.enable=false</code> để bảo trì vẫn ghi được và mất 0 tin ACK.</span></div>
  <div class="lz-step"><span class="lz-k">Yêu cầu 4 + M1</span><span class="lz-t">Lưu đĩa &amp; Mốc 1</span><span class="lz-d">Vá <code>segment.bytes</code>, đặt trần retention, giữ Heap gọn cho Page Cache, rồi dựng Mini-Log lưu đĩa thật cho Mốc dự án 1.</span></div>
</div>

<p><strong>Năm yêu cầu đánh số bạn cần hoàn thành:</strong></p>
<ol>
  <li><strong>Yêu cầu 1 (Nhật ký chia partition &amp; trục offset — 2,0 điểm):</strong> Sửa <code>LOG_CONFIG</code> trong mã khởi đầu để <code>0/6</code> đơn bị tách partition, <code>0</code> bản ghi sai thứ tự khi đọc song song, và sau khi retention xoá bản ghi cũ thì <code>logStartOffset</code> tiến từ <code>0</code> lên <code>3</code> trong khi <code>LEO = 6</code> và <code>lag = 0</code>.</li>
  <li><strong>Yêu cầu 2 (Cụm 3 broker, KRaft quorum &amp; rào chặn epoch — 2,0 điểm):</strong> Sửa <code>CLUSTER_CONFIG</code> dùng số lẻ KRaft controller chịu hỏng ≥ <code>1</code> nút, chia đều lượt ghi <code>B1 = 6 / B2 = 6 / B3 = 6</code>, và đặt cờ mô phỏng <code>fenceStaleLeaderEpoch: true</code> (mô phỏng cơ chế luôn bật ở Kafka thật) để chặn sạch <code>2/2</code> lượt truy cập từ leader cũ.</li>
  <li><strong>Yêu cầu 3 (Nhân bản, ISR &amp; bầu leader bẩn — 2,0 điểm):</strong> Sửa <code>DURABILITY_CONFIG</code> sao cho khi tắt 1 broker để bảo trì vẫn ghi thành công <code>4/4</code> bản ghi, khi leader chết đột ngột mất <code>0/5</code> bản ghi đã ACK, và khi cả 2 nút ISR sập xảy ra <code>0</code> lần bầu bẩn và <code>0</code> bản ghi đã commit bị cắt bỏ.</li>
  <li><strong>Yêu cầu 4 (Segment đĩa, trần retention, <code>fsync</code> &amp; Page Cache — 2,0 điểm):</strong> Sửa <code>STORAGE_CONFIG</code> sao cho tệp thật ghi trong <code>tmp/kafka-1-5-lab/</code> cắt gọn thành <code>2..6</code> segment (thay vì <code>18</code>), tra cứu nhị phân 2 pha tìm đúng <code>offset 27</code>, đặt trần retention dương (<code>&gt; 0</code>), số lần ép <code>fsync</code> lẻ bằng <code>0</code>, và JVM Heap chừa đủ OS Page Cache cho tập đọc nóng <code>12 GiB</code>.</li>
  <li><strong>Yêu cầu 5 (Mốc dự án 1 — Mini-Log lưu đĩa &amp; đặc tả cụm — 2,0 điểm):</strong> Xây dựng (hoặc điều chỉnh) Mini-Log lưu đĩa thật có nhiều partition và tệp <code>.log</code> + <code>.index</code> thưa cho đề tài cuối khoá bạn đã chọn (khôi phục sau khởi động lại + tra cứu 2 pha + xoá segment cũ O(1)), đồng thời commit <code>docs/milestone-1-core-spec.md</code> và bằng chứng kiểm CLI thật trên cụm Kafka 4.4.0 ở máy mình.</li>
</ol>

<h3>2. Mã khởi đầu — chạy ngay để thấy 4 lỗi FAIL</h3>
<p>Trước tiên, lưu trọn vẹn tệp kiểm toán khởi đầu bên dưới thành <code>chay/kafka-1-5-lab/01-khoi-dau-lab-1.mjs</code> (hoặc <code>01-khoi-dau-lab-1.mjs</code> trong thư mục làm việc của bạn) và chạy bằng Node.js thuần (Node 22+, không cần cài gói npm nào). Đây là chương trình <strong>mô phỏng</strong> đúng cơ chế 4 bài Chương 1, đồng thời ghi và tự dọn các tệp segment <code>.log</code> và <code>.index</code> thật trong <code>tmp/kafka-1-5-lab/starter/</code> để bạn nhìn tận mắt từng con số hỏng trước khi sửa.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-1-5-lab/01-khoi-dau-lab-1.mjs</span>
<span class="tok-comment">// MÔ PHỎNG thuần Node.js — không phải Kafka thật.</span>
<span class="tok-comment">// Bối cảnh: Ticket LF-101 — Kiểm toán 4 lớp cốt lõi Chương 1 cho LabFlow (1.1 → 1.4).</span>
<span class="tok-comment">// Người học chỉ cần sửa 4 khối TODO (LOG_CONFIG, CLUSTER_CONFIG, DURABILITY_CONFIG, STORAGE_CONFIG)</span>
<span class="tok-comment">// sao cho cả 4 bài kiểm tra in PASS (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 1 = 10.0).</span>

import fs from 'node:fs';
import path from 'node:path';

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// TODO 1 (Bài 1.1 — Topic, Partition, Offset):</span>
<span class="tok-comment">// - Mọi bước của một đơn phải vào chung 1 partition: trường nào định danh đơn đặt phòng?</span>
<span class="tok-comment">// - Đổi số partition giữa luồng thì phép ánh xạ key -&gt; partition ra sao?</span>
<span class="tok-comment">// - Retention xoá segment cũ xong, các bản ghi còn lại có được đánh số lại không?</span>
<span class="tok-comment">// ============================================================================</span>
const LOG_CONFIG = {
  partitions: 3,
  partitionKey: null,
  resizeToMidStream: 6,
  resetOffsetOnRetention: true,
};

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// TODO 2 (Bài 1.2 — Broker, Cluster, KRaft Quorum &amp; Leader Epoch):</span>
<span class="tok-comment">// - Cần mấy controller để chịu mất 1 nút? Tính quorum = floor(N/2) + 1 trước.</span>
<span class="tok-comment">// - Mỗi broker phải gánh lượng ghi bằng nhau (không Leader Skew).</span>
<span class="tok-comment">// - Leader cũ phải bị từ chối (CHÚ Ý: Kafka thật KHÔNG có cờ bật/tắt cấu hình này;</span>
<span class="tok-comment">//   cơ chế chặn leader cũ luôn bật — Produce tới leader cũ nhận NOT_LEADER_OR_FOLLOWER</span>
<span class="tok-comment">//   hoặc không commit được vì thiếu ISR với acks=all, còn Fetch/nhân bản mang epoch cũ nhận</span>
<span class="tok-comment">//   FENCED_LEADER_EPOCH. Cờ này chỉ để mô phỏng "nếu thiếu cơ chế").</span>
<span class="tok-comment">// ============================================================================</span>
const CLUSTER_CONFIG = {
  kraftControllers: 2,
  preferredLeaders: [1, 1, 1],
  fenceStaleLeaderEpoch: false,
};

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// TODO 3 (Bài 1.3 — Replication, ISR, High Watermark, min.insync.replicas):</span>
<span class="tok-comment">// - Tắt 1 broker để bảo trì thì vẫn phải ghi được.</span>
<span class="tok-comment">// - Bản ghi đã ACK phải còn nguyên khi leader chết đột ngột.</span>
<span class="tok-comment">// - Bản sao đang tụt lại không bao giờ được lên leader rồi cắt bỏ dữ liệu đã commit.</span>
<span class="tok-comment">// ============================================================================</span>
const DURABILITY_CONFIG = {
  replicationFactor: 3,
  minInsyncReplicas: 1,
  producerAcks: '1',
  uncleanLeaderElection: true,
};

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// TODO 4 (Bài 1.4 — Segment, Index trên đĩa, Retention &amp; OS Page Cache):</span>
<span class="tok-comment">// - 36 bản ghi x 100 B: chọn cỡ segment để ra vài segment, không phải 18.</span>
<span class="tok-comment">// - Đĩa có hạn: retention phải có trần.</span>
<span class="tok-comment">// - Kafka giữ độ bền nhờ fsync từng bản ghi hay nhờ nhân bản?</span>
<span class="tok-comment">// - Máy 32 GiB, tập đọc nóng 12 GiB: JVM Heap được chiếm bao nhiêu RAM?</span>
<span class="tok-comment">// ============================================================================</span>
const STORAGE_CONFIG = {
  segmentBytes: 256,
  retentionBytesPerPartition: -1,
  fsyncEveryRecord: true,
  brokerHeapGb: 28,
};

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// BỘ MÔ PHỎNG &amp; CHẤM ĐIỂM TỰ ĐỘNG (không cần sửa phía dưới)</span>
<span class="tok-comment">// ============================================================================</span>
const TMP_DIR = path.resolve('tmp/kafka-1-5-lab/starter');

function toyHash(str) {
  let h = 2166136261;
  for (let i = 0; i &lt; str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h &gt;&gt;&gt; 0;
}

function runCheck1() {
  const bookings = ['BK-01', 'BK-02', 'BK-03', 'BK-04', 'BK-05', 'BK-06'];
  const steps = ['BOOKING_CREATED', 'ROOM_LOCKED', 'BOOKING_CONFIRMED'];
  const maxP = Math.max(LOG_CONFIG.partitions, LOG_CONFIG.resizeToMidStream ?? LOG_CONFIG.partitions);
  const logs = Array.from({ length: maxP }, () =&gt; []);
  let rr = 0;

  for (let s = 0; s &lt; steps.length; s++) {
    const activePartitions = (s &gt;= 1 &amp;&amp; LOG_CONFIG.resizeToMidStream)
      ? LOG_CONFIG.resizeToMidStream
      : LOG_CONFIG.partitions;
    for (const bk of bookings) {
      const key = LOG_CONFIG.partitionKey === 'bookingId' ? bk : null;
      const p = key ? (toyHash(key) % activePartitions) : (rr++ % activePartitions);
      logs[p].push({ offset: logs[p].length, bookingId: bk, step: s + 1, type: steps[s] });
    }
  }

  <span class="tok-comment">// Đọc song song ngược chỉ số partition (mô phỏng worker đọc P cao nhanh hơn P thấp)</span>
  const seenParts = new Map();
  const lastStep = new Map();
  let outOfOrder = 0;
  for (let p = logs.length - 1; p &gt;= 0; p--) {
    for (const rec of logs[p]) {
      if (!seenParts.has(rec.bookingId)) seenParts.set(rec.bookingId, new Set());
      seenParts.get(rec.bookingId).add(p);
      const prev = lastStep.get(rec.bookingId) ?? 0;
      if (rec.step &lt; prev) outOfOrder++;
      if (rec.step &gt; prev) lastStep.set(rec.bookingId, rec.step);
    }
  }
  const splitBookings = [...seenParts.values()].filter((s) =&gt; s.size &gt; 1).length;

  <span class="tok-comment">// Kiểm tra retention: xoá 3 bản ghi cũ nhất ở partition có nhiều bản ghi nhất</span>
  const sampleLen = Math.max(...logs.map((l) =&gt; l.length));
  const committedBefore = sampleLen; <span class="tok-comment">// consumer đã đọc hết</span>
  const deletedOld = Math.min(3, sampleLen);
  const logStartAfter = LOG_CONFIG.resetOffsetOnRetention ? 0 : deletedOld;
  const leoAfter = LOG_CONFIG.resetOffsetOnRetention ? (sampleLen - deletedOld) : sampleLen;
  const lagAfter = leoAfter - committedBefore; <span class="tok-comment">// âm nghĩa là offset bị hỏng/lệch!</span>
  const retentionOk = !LOG_CONFIG.resetOffsetOnRetention &amp;&amp; logStartAfter === deletedOld &amp;&amp; lagAfter === 0;

  const pass = LOG_CONFIG.partitions === 3 &amp;&amp; splitBookings === 0 &amp;&amp; outOfOrder === 0 &amp;&amp; retentionOk;
  return {
    pass,
    score: pass ? 2.0 : 0.0,
    detail: &#96;đơn bị tách partition=&#36;{splitBookings}/6 | sai thứ tự=&#36;{outOfOrder} | sau retention: logStartOffset=&#36;{logStartAfter}, LEO=&#36;{leoAfter}, lag=&#36;{lagAfter}&#96;,
  };
}

function runCheck2() {
  const n = CLUSTER_CONFIG.kraftControllers;
  const quorum = Math.floor(n / 2) + 1;
  const faultTol = n - quorum;
  const oddAndTolerant = (n % 2 === 1) &amp;&amp; faultTol &gt;= 1;

  <span class="tok-comment">// 18 lượt ghi chia đều 6 bản ghi mỗi partition (P0, P1, P2)</span>
  const writesPerBroker = { 1: 0, 2: 0, 3: 0 };
  for (let p = 0; p &lt; 3; p++) {
    const leader = CLUSTER_CONFIG.preferredLeaders[p];
    writesPerBroker[leader] = (writesPerBroker[leader] ?? 0) + 6;
  }
  const balanced = writesPerBroker[1] === 6 &amp;&amp; writesPerBroker[2] === 6 &amp;&amp; writesPerBroker[3] === 6;

  <span class="tok-comment">// Failover P0: B1 (epoch=1) treo, Controller bầu B2 (epoch=2).</span>
  <span class="tok-comment">// Mô phỏng hai lớp chặn luôn bật của Kafka thật: Produce tới B1 bị NOT_LEADER_OR_FOLLOWER</span>
  <span class="tok-comment">// (hoặc không commit được vì thiếu ISR với acks=all); Fetch/nhân bản mang epoch=1 bị FENCED_LEADER_EPOCH.</span>
  const currentEpoch = 2;
  const staleAttempts = [{ epoch: 1, id: 'ZOMBIE-1' }, { epoch: 1, id: 'ZOMBIE-2' }];
  let zombieAccepted = 0;
  let zombieRejected = 0;
  for (const req of staleAttempts) {
    if (CLUSTER_CONFIG.fenceStaleLeaderEpoch &amp;&amp; req.epoch &lt; currentEpoch) zombieRejected++;
    else zombieAccepted++;
  }

  const pass = oddAndTolerant &amp;&amp; balanced &amp;&amp; zombieAccepted === 0 &amp;&amp; zombieRejected === 2;
  return {
    pass,
    score: pass ? 2.0 : 0.0,
    detail: &#96;KRaft=&#36;{n} nút (quorum=&#36;{quorum}, chịu hỏng=&#36;{faultTol}) | ghi theo broker B1=&#36;{writesPerBroker[1]}/B2=&#36;{writesPerBroker[2]}/B3=&#36;{writesPerBroker[3]} | zombie lọt=&#36;{zombieAccepted}, bị chặn=&#36;{zombieRejected}&#96;,
  };
}

function runCheck3() {
  const { replicationFactor: rf, minInsyncReplicas: minIsr, producerAcks: acks, uncleanLeaderElection: unclean } = DURABILITY_CONFIG;

  <span class="tok-comment">// 3A. Bảo trì tắt 1 follower (B3) -&gt; còn ISR=[B1, B2] (2 nút). Thử ghi 4 bản ghi.</span>
  const isrDuringMaint = Math.min(rf, 2);
  const maintWritable = (acks === 'all') ? (isrDuringMaint &gt;= minIsr) : true;
  const maintAccepted = maintWritable ? 4 : 0;

  <span class="tok-comment">// 3B. Kịch bản mất dữ liệu đã ACK khi leader B1 chết đột ngột (5 bản ghi):</span>
  <span class="tok-comment">// - Với acks='1' hoặc '0': leader ACK ngay khi ghi cục bộ, follower B2 mới kéo kịp 2/5 -&gt; mất 3/5.</span>
  <span class="tok-comment">// - Với acks='all': broker đợi MỌI bản sao đang trong ISR. Chỉ mất khi follower đã rớt khiến ISR co</span>
  <span class="tok-comment">//   còn đúng mình leader [B1] -&gt; lúc đó min.insync.replicas=1 vẫn cho ghi &amp; ACK, rồi B1 chết trước khi follower hồi phục!</span>
  let ackedLost = 0;
  if (acks === '1' || acks === '0') {
    ackedLost = 3; <span class="tok-comment">// 3 bản ghi đã ACK trên B1 nhưng chưa kịp sang B2 bị mất vĩnh viễn</span>
  } else if (acks === 'all' &amp;&amp; minIsr &lt; 2) {
    ackedLost = 3; <span class="tok-comment">// khi ISR đã co còn mình leader [B1], min=1 vẫn cho ghi &amp; ACK -&gt; mất nếu B1 chết</span>
  }

  <span class="tok-comment">// 3C. Cả 2 nút ISR (B1, B2) sập; chỉ còn B3 tụt hậu thiếu 4 bản ghi đã commit</span>
  const uncleanPromoted = unclean ? 1 : 0;
  const truncatedCommitted = unclean ? 4 : 0;

  const pass = rf === 3 &amp;&amp; minIsr === 2 &amp;&amp; acks === 'all' &amp;&amp; !unclean
    &amp;&amp; maintAccepted === 4 &amp;&amp; ackedLost === 0 &amp;&amp; uncleanPromoted === 0 &amp;&amp; truncatedCommitted === 0;
  return {
    pass,
    score: pass ? 2.0 : 0.0,
    detail: &#96;bảo trì mất 1 broker ghi được=&#36;{maintAccepted}/4 | mất bản ghi đã ACK khi leader chết=&#36;{ackedLost}/5 | bầu bẩn=&#36;{uncleanPromoted}, cắt log đã commit=&#36;{truncatedCommitted}&#96;,
  };
}

function runCheck4() {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  const partDir = path.join(TMP_DIR, 'labflow.bookings-0');
  fs.mkdirSync(partDir, { recursive: true });

  const totalRecords = 36;
  const recordBytes = 100;
  const indexInterval = 300;
  const segments = [];
  let segBase = 0;
  let segSize = 0;
  let bytesSinceIndex = indexInterval;

  const pad20 = (n) =&gt; String(n).padStart(20, '0');
  const openSeg = (base) =&gt; {
    const logPath = path.join(partDir, &#96;&#36;{pad20(base)}.log&#96;);
    const idxPath = path.join(partDir, &#96;&#36;{pad20(base)}.index&#96;);
    fs.writeFileSync(logPath, '');
    fs.writeFileSync(idxPath, '');
    const s = { base, logPath, idxPath, size: 0 };
    segments.push(s);
    return s;
  };

  let cur = openSeg(0);
  let fsyncCalls = 0;
  for (let off = 0; off &lt; totalRecords; off++) {
    const line = &#96;&#36;{String(off).padStart(6, '0')}|BK-&#36;{String((off % 6) + 1).padStart(2, '0')}|&#96;.padEnd(recordBytes - 1, '.') + '&#92;n';
    if (cur.size &gt; 0 &amp;&amp; cur.size + recordBytes &gt; STORAGE_CONFIG.segmentBytes) {
      segBase = off;
      cur = openSeg(segBase);
      bytesSinceIndex = indexInterval;
    }
    const pos = cur.size;
    fs.appendFileSync(cur.logPath, line);
    if (bytesSinceIndex &gt;= indexInterval) {
      fs.appendFileSync(cur.idxPath, &#96;&#36;{off}:&#36;{pos}&#92;n&#96;);
      bytesSinceIndex = 0;
    }
    cur.size += recordBytes;
    bytesSinceIndex += recordBytes;
    if (STORAGE_CONFIG.fsyncEveryRecord) fsyncCalls++;
  }

  <span class="tok-comment">// Tra cứu nhị phân 2 pha cho offset=27 trên tệp thật</span>
  const targetOffset = 27;
  let lo = 0, hi = segments.length - 1, segIdx = 0;
  while (lo &lt;= hi) {
    const mid = (lo + hi) &gt;&gt; 1;
    if (segments[mid].base &lt;= targetOffset) { segIdx = mid; lo = mid + 1; } else hi = mid - 1;
  }
  const chosen = segments[segIdx];
  const idxRows = fs.readFileSync(chosen.idxPath, 'utf8').trim().split('&#92;n')
    .map((l) =&gt; l.split(':').map(Number));
  let startPos = 0;
  for (const [o, p] of idxRows) if (o &lt;= targetOffset) startPos = p;
  const raw = fs.readFileSync(chosen.logPath, 'utf8').slice(startPos).trim().split('&#92;n');
  const found = raw.some((l) =&gt; Number(l.slice(0, 6)) === targetOffset);

  const fileCount = fs.readdirSync(partDir).length;
  const hostRamGb = 32;
  const hotWorkingSetGb = 12;
  const pageCacheGb = Math.max(0, hostRamGb - STORAGE_CONFIG.brokerHeapGb);
  const cacheHitPct = Math.min(100, Math.round((pageCacheGb / hotWorkingSetGb) * 100));
  const retentionBounded = STORAGE_CONFIG.retentionBytesPerPartition &gt; 0;
  const segOk = segments.length &gt;= 2 &amp;&amp; segments.length &lt;= 6;
  const heapOk = STORAGE_CONFIG.brokerHeapGb &gt;= 4 &amp;&amp; STORAGE_CONFIG.brokerHeapGb &lt;= 8 &amp;&amp; pageCacheGb &gt;= hotWorkingSetGb;

  const pass = found &amp;&amp; segOk &amp;&amp; retentionBounded &amp;&amp; !STORAGE_CONFIG.fsyncEveryRecord &amp;&amp; heapOk;
  return {
    pass,
    score: pass ? 2.0 : 0.0,
    detail: &#96;segment=&#36;{segments.length} (&#36;{fileCount} tệp thật) | tìm offset 27=&#36;{found ? 'OK' : 'FAIL'} | retentionBytes=&#36;{STORAGE_CONFIG.retentionBytesPerPartition} | fsync lẻ=&#36;{fsyncCalls} | PageCache=&#36;{pageCacheGb}GiB (hit~&#36;{cacheHitPct}%)&#96;,
  };
}

try {
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log('=== Lab 1 (Khởi đầu): Kiểm toán kiến trúc lõi LabFlow Chương 1 (Ticket LF-101) ===&#92;n');

  const c1 = runCheck1();
  const c2 = runCheck2();
  const c3 = runCheck3();
  const c4 = runCheck4();

  const rows = [
    ['Kiểm tra 1 — Partition, Key &amp; Trục Offset (Bài 1.1)', c1],
    ['Kiểm tra 2 — Cụm 3 Broker, KRaft &amp; Leader Epoch (Bài 1.2)', c2],
    ['Kiểm tra 3 — Nhân bản, ISR, min.insync &amp; Unclean (Bài 1.3)', c3],
    ['Kiểm tra 4 — Segment, Index đĩa, fsync &amp; Page Cache (Bài 1.4)', c4],
  ];

  let passed = 0;
  let score = 0;
  for (const [label, res] of rows) {
    if (res.pass) passed++;
    score += res.score;
    console.log(&#96;[&#36;{label}] &#36;{res.pass ? 'PASS' : 'FAIL'} (&#36;{res.score.toFixed(1)}/2.0 điểm)&#96;);
    console.log(&#96;  &#36;{res.detail}&#96;);
  }
  console.log(&#96;&#92;nTỔNG KẾT LAB 1: &#36;{passed}/4 kiểm tra ĐẠT (&#36;{score.toFixed(1)}/8.0 điểm phần mã; cộng 2.0 điểm Mốc 1 = 10.0)&#96;);
} finally {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
}</code></pre>

<pre><code class="language-bash">node chay/kafka-1-5-lab/01-khoi-dau-lab-1.mjs</code></pre>

<p>Output chạy thật (đo trên máy soạn — macOS arm64, Node v26.8.1; kết quả tất định trên mọi máy; lưu ý ở Kiểm tra 4, script ghi tệp segment thật trong <code>tmp/</code> và đếm số lần cấu hình ép <code>fsync</code> ở mức logic thay vì gọi ép ghi đĩa vật lý chậm vì Bài 1.4 Demo 2 đã đo độ trễ <code>fsyncSync</code> thật rồi):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 1 (Khởi đầu): Kiểm toán kiến trúc lõi LabFlow Chương 1 (Ticket LF-101) ===

[Kiểm tra 1 — Partition, Key &amp; Trục Offset (Bài 1.1)] FAIL (0.0/2.0 điểm)
  đơn bị tách partition=3/6 | sai thứ tự=3 | sau retention: logStartOffset=0, LEO=1, lag=-3
[Kiểm tra 2 — Cụm 3 Broker, KRaft &amp; Leader Epoch (Bài 1.2)] FAIL (0.0/2.0 điểm)
  KRaft=2 nút (quorum=2, chịu hỏng=0) | ghi theo broker B1=18/B2=0/B3=0 | zombie lọt=2, bị chặn=0
[Kiểm tra 3 — Nhân bản, ISR, min.insync &amp; Unclean (Bài 1.3)] FAIL (0.0/2.0 điểm)
  bảo trì mất 1 broker ghi được=4/4 | mất bản ghi đã ACK khi leader chết=3/5 | bầu bẩn=1, cắt log đã commit=4
[Kiểm tra 4 — Segment, Index đĩa, fsync &amp; Page Cache (Bài 1.4)] FAIL (0.0/2.0 điểm)
  segment=18 (36 tệp thật) | tìm offset 27=OK | retentionBytes=-1 | fsync lẻ=36 | PageCache=4GiB (hit~33%)

TỔNG KẾT LAB 1: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 1 = 10.0)</div>

<p>Hãy soi kỹ ba con số cực kỳ "thấm" trong bản báo cáo FAIL phía trên:</p>
<ul>
  <li><strong><code>lag=-3</code> ở Kiểm tra 1:</strong> Vì sao lag lại thành <em>số âm</em>? Trước lúc xoá retention, partition dài nhất có <code>4</code> bản ghi (<code>LEO = 4</code>) và consumer đã đọc kịp (<code>committed = 4</code>). Do đặt <code>resetOffsetOnRetention: true</code> đánh lại số bản ghi còn sót về offset <code>0</code> (<code>LEO = 1</code>), con trỏ đã commit của consumer (<code>4</code>) bỗng lớn hơn cả <code>LEO</code> (<code>1</code>)! Trên Kafka thật, xoá segment cũ KHÔNG BAO GIỜ reset offset — nó chỉ đẩy mốc <code>logStartOffset</code> (Log Start Offset) tiến lên. <em>(Lưu ý: không viết tắt Log Start Offset là <code>LSO</code> — trong Kafka, <strong>LSO</strong> là <strong>Last Stable Offset</strong>, mốc offset cao nhất mà consumer giao dịch <code>read_committed</code> được phép đọc tới.)</em></li>
  <li><strong><code>KRaft=2 nút (quorum=2, chịu hỏng=0)</code> ở Kiểm tra 2:</strong> Nhiều người mới nghĩ "2 controller chắc chắn an toàn hơn 1". Theo công thức quá bán Raft (<code>⌊N/2⌋ + 1</code>), <code>N = 2</code> vẫn cần đủ <code>2/2</code> phiếu mới chốt được metadata — nên hễ rớt <em>bất kỳ</em> nút nào là mất quorum controller và <strong>tầng metadata đứng lại</strong> (không bầu được leader mới, không tạo/sửa topic, không cập nhật ISR). Các partition đang có leader sống <em>không</em> ngừng đọc/ghi ngay lập tức, <strong>nhưng cụm mất hoàn toàn khả năng tự phục hồi</strong>: mọi partition có leader nằm trên nút vừa rớt — hoặc trên broker hỏng kế tiếp — sẽ treo offline không thể failover cho tới khi khôi phục quorum! Tệ hơn, với 2 nút thì một trong hai nút hỏng là mất quorum ngay (xác suất mất quorum còn cao hơn 1 nút). Bắt buộc phải chọn số lẻ (<code>3</code> nút chịu mất 1; <code>5</code> nút chịu mất 2).</li>
  <li><strong><code>bảo trì mất 1 broker ghi được=4/4</code> đi kèm <code>mất bản ghi đã ACK=3/5</code> ở Kiểm tra 3:</strong> Với <code>acks = 1</code> và <code>min.insync.replicas = 1</code>, lúc bảo trì mọi thứ trông có vẻ "nhanh và trơn tru" — che giấu sự thật rằng <code>3/5</code> đơn đặt phòng đã báo thành công cho người dùng sẽ bốc hơi vĩnh viễn ngay giây phút Leader <code>B1</code> sập trước khi Follower <code>B2</code> kéo kịp! Đồng thời hãy nhớ cách <code>acks = all</code> phối hợp với <code>min.insync.replicas = 1</code>: <code>acks = all</code> đợi <strong>MỌI bản sao đang nằm trong ISR</strong> (chứ không phải chỉ đợi leader); mất dữ liệu với <code>acks = all</code> + <code>min.insync.replicas = 1</code> chỉ xảy ra khi follower đã rớt khỏi ISR khiến <strong>ISR co lại còn đúng mình leader (<code>[B1]</code>)</strong> — lúc đó <code>min.insync.replicas = 1</code> vẫn cho phép ghi và trả ACK trên duy nhất leader đó, rồi leader chết kéo mất sạch dữ liệu đã ACK.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa quá tay ở Kiểm tra 3 bằng cách đặt <code>min.insync.replicas = 3</code> trên cụm 3 broker (<code>RF = 3</code>).</strong> Rất nhiều bạn nghĩ "2 đã an toàn thì đặt 3 càng chắc ăn!" Hoàn toàn sai: với <code>RF = 3</code>, <code>min.insync.replicas = 3</code> và <code>acks = all</code>, chỉ cần tắt <em>đúng một</em> broker để vá bảo mật hay nâng cấp cuốn chiếu là ISR tụt xuống <code>2 &lt; 3</code> và toàn bộ lệnh ghi bị từ chối ngay lập tức với lỗi <code>NOT_ENOUGH_REPLICAS</code> — biến mọi ca bảo trì định kỳ thành sự cố sập production (bạn thử đặt <code>minInsyncReplicas: 3</code> chạy lại là thấy ngay <code>bảo trì mất 1 broker ghi được=0/4</code>!). Điểm cân bằng vàng của production là <code>replication.factor = 3</code> + <code>min.insync.replicas = 2</code> + <code>acks = all</code> + <code>unclean.leader.election.enable = false</code>.</p></div>

<h3>3. Gợi ý theo 3 bậc (tự làm trước, kẹt mới đọc tiếp)</h3>
<p>Hãy sao chép mã khởi đầu ở Mục 2 sang một tệp làm việc riêng và tự sửa 4 khối TODO trước. Kẹt ở đâu thì mở từng nấc một, đừng mở cả ba cùng lúc.</p>

<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<div class="callout warn">
  <ul>
    <li><strong>Yêu cầu 1:</strong> Có tới HAI lỗi cùng làm vỡ thứ tự: gửi <code>key = null</code> VÀ tăng số partition từ 3 lên 6 giữa luồng. Phải vá cả hai, đồng thời nhớ trục offset 64-bit của Kafka là bất biến.</li>
    <li><strong>Yêu cầu 2:</strong> Thay vào công thức <code>quorum = ⌊N/2⌋ + 1</code> để tìm số lẻ <code>N</code> nhỏ nhất chịu được mất 1 controller. Kiểm tra vì sao cả <code>18</code> lượt ghi đều dồn vào <code>B1</code>, và nhớ cách cơ chế chặn luôn bật của Kafka ngăn leader cũ tỉnh dậy sau lúc treo GC (Produce bị <code>NOT_LEADER_OR_FOLLOWER</code> hoặc không commit được vì thiếu ISR với <code>acks=all</code>; Fetch/nhân bản mang epoch cũ bị <code>FENCED_LEADER_EPOCH</code> — đại diện trong mô phỏng qua cờ <code>fenceStaleLeaderEpoch</code>).</li>
    <li><strong>Yêu cầu 3:</strong> Đặt đồng thời hai câu hỏi: "Tắt 1 broker bảo trì có còn ghi được không?" (loại ngay <code>min.insync.replicas = 3</code>) và "Leader chết đột ngột có mất bản ghi đã ACK không?" (loại ngay <code>acks = 1</code>, đồng thời loại <code>min.insync.replicas = 1</code>: dù <code>acks = all</code> đợi <em>MỌI bản sao đang trong ISR</em>, nếu follower rớt khiến ISR co lại còn đúng mình leader thì <code>min.insync.replicas = 1</code> vẫn cho phép ghi và ACK trên duy nhất leader đó — rồi leader chết sẽ làm mất các bản ghi vừa ACK!).</li>
    <li><strong>Yêu cầu 4:</strong> <code>36</code> bản ghi × <code>100</code> byte = <code>3600</code> byte. Chọn <code>segmentBytes</code> cỡ nào để chia gọn thành khoảng <code>3</code> segment? Và trên máy chủ <code>32 GiB</code> có tập dữ liệu đọc nóng <code>12 GiB</code>, JVM Heap nên gọn cỡ nào?</li>
  </ul>
</div>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — khoá cấu hình cần dùng và bài cần ôn</strong></summary>
<p>Yêu cầu 1 dùng <code>partitionKey</code>, <code>resizeToMidStream</code> và <code>resetOffsetOnRetention</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a>). Yêu cầu 2 dùng <code>kraftControllers</code>, <code>preferredLeaders</code> và <code>fenceStaleLeaderEpoch</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a>). Các trường còn lại ứng với tham số Kafka thật như sau (mặc định Kafka 4.x đã kiểm):</p>
<table>
  <thead>
    <tr>
      <th>Trường mô phỏng (Lab 1)</th>
      <th>Tham số Kafka 4.4.0 thật</th>
      <th>Mặc định Kafka 4.x</th>
      <th>Bài cần ôn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>replicationFactor</code></td>
      <td><code>default.replication.factor</code> / RF topic</td>
      <td><code>1</code></td>
      <td><a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a></td>
    </tr>
    <tr>
      <td><code>minInsyncReplicas</code></td>
      <td><code>min.insync.replicas</code></td>
      <td><code>1</code></td>
      <td><a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a></td>
    </tr>
    <tr>
      <td><code>producerAcks</code></td>
      <td><code>acks</code> (producer)</td>
      <td><code>all</code> (client Java từ 3.0)</td>
      <td><a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a></td>
    </tr>
    <tr>
      <td><code>uncleanLeaderElection</code></td>
      <td><code>unclean.leader.election.enable</code></td>
      <td><code>false</code></td>
      <td><a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a></td>
    </tr>
    <tr>
      <td><code>segmentBytes</code></td>
      <td><code>segment.bytes</code></td>
      <td><code>1073741824</code> (1 GiB)</td>
      <td><a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a></td>
    </tr>
    <tr>
      <td><code>retentionBytesPerPartition</code></td>
      <td><code>retention.bytes</code> (tính theo MỖI partition!)</td>
      <td><code>-1</code> (không giới hạn)</td>
      <td><a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a></td>
    </tr>
    <tr>
      <td><code>brokerHeapGb</code></td>
      <td><code>KAFKA_HEAP_OPTS</code> (<code>-Xms -Xmx</code>)</td>
      <td>Mặc định JVM/ảnh</td>
      <td><a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a></td>
    </tr>
  </tbody>
</table>
<p><strong>Cờ chỉ có trong mô phỏng (KHÔNG phải cấu hình Kafka thật):</strong> Cả <code>fenceStaleLeaderEpoch</code> lẫn <code>resetOffsetOnRetention</code> đều <strong>không tồn tại</strong> dưới dạng tham số cấu hình trong Apache Kafka — trục offset đơn điệu và cơ chế chặn leader cũ <strong>luôn bật</strong>, không thể tắt. Script khởi đầu chỉ đặt cờ <code>fenceStaleLeaderEpoch: false</code> để mô phỏng <em>"nếu thiếu cơ chế này thì hậu quả ra sao"</em>. Như đã học ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a>, Kafka thật bảo vệ qua hai lớp rõ ràng: (1) lệnh <strong>Produce</strong> (không mang leader epoch) gửi tới leader cũ nhận lỗi <code>NOT_LEADER_OR_FOLLOWER</code> — hoặc nếu leader cũ bị cô lập mạng và vẫn tưởng mình là leader, nó không thể commit vì thiếu ISR với <code>acks=all</code>; (2) lệnh <strong>Fetch / nhân bản</strong> mang <code>leaderEpoch</code> cũ bị chặn bằng lỗi <code>FENCED_LEADER_EPOCH</code>.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Khung dưới đây đúng hình dạng nhưng chưa có giá trị. Thay từng <code>undefined</code> bằng quyết định của bạn và giải thích được mỗi quyết định trong một câu. Để nguyên thì các kiểm tra vẫn in <code>FAIL</code>.</p>
<pre><code class="language-javascript">const LOG_CONFIG = {
  partitions: 3,
  partitionKey: undefined, <span class="tok-comment">// TODO: trường nào định danh thực thể cần giữ thứ tự?</span>
  resizeToMidStream: undefined, <span class="tok-comment">// TODO: điều gì không được đổi khi key đang được dùng?</span>
  resetOffsetOnRetention: undefined, <span class="tok-comment">// TODO: Kafka có bao giờ đánh số lại bản ghi còn sống không?</span>
};
const CLUSTER_CONFIG = {
  kraftControllers: undefined, <span class="tok-comment">// TODO: N nhỏ nhất sao cho N - (floor(N/2) + 1) &gt;= 1</span>
  preferredLeaders: [], <span class="tok-comment">// TODO: mỗi partition một phần tử: P0, P1, P2</span>
  fenceStaleLeaderEpoch: undefined, <span class="tok-comment">// TODO: cờ mô phỏng; Kafka thật luôn bật</span>
};
const DURABILITY_CONFIG = {
  replicationFactor: 3,
  minInsyncReplicas: undefined, <span class="tok-comment">// TODO: vừa chịu bảo trì 1 broker, vừa không mất bản ghi đã ACK</span>
  producerAcks: undefined, <span class="tok-comment">// TODO: những ai phải có bản ghi rồi mới được ACK?</span>
  uncleanLeaderElection: undefined, <span class="tok-comment">// TODO: bản sao ngoài ISR có được lên leader không?</span>
};
const STORAGE_CONFIG = {
  segmentBytes: undefined, <span class="tok-comment">// TODO: nhắm khoảng 3600 / 3 byte</span>
  retentionBytesPerPartition: undefined, <span class="tok-comment">// TODO: một trần hữu hạn bất kỳ</span>
  fsyncEveryRecord: undefined, <span class="tok-comment">// TODO: nhân bản đã bảo đảm điều gì rồi?</span>
  brokerHeapGb: undefined, <span class="tok-comment">// TODO: 32 GiB trừ heap phải đủ chứa 12 GiB đọc nóng</span>
};</code></pre>
</details>

<h3>4. Rubric chấm điểm Lab 1 (tổng 10 điểm)</h3>
<p>Tự chấm bài trung thực theo bảng rubric 10 điểm dưới đây: script Node tự kiểm chấm thẳng 4 bài kiểm tra mã (<code>2,0 × 4 = 8,0</code> điểm, tức <code>4/4 PASS</code>), còn <code>2,0</code> điểm cuối dành cho sản phẩm Mốc dự án 1 (Mini-Log lưu đĩa + đặc tả cụm + bằng chứng CLI thật; tổng <code>8,0 + 2,0 = 10,0</code>):</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Đạt điểm tối đa khi</th>
      <th>Điểm tối đa</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Partition, Key &amp; Trục Offset (Kiểm tra 1)</strong></td>
      <td><code>0/6</code> đơn bị tách partition, <code>0</code> sai thứ tự, retention đẩy <code>logStartOffset = 3</code> trong khi <code>LEO = 6</code> và <code>lag = 0</code>.</td>
      <td>2,0</td>
    </tr>
    <tr>
      <td><strong>2. Cụm 3 Broker KRaft &amp; Leader Epoch (Kiểm tra 2)</strong></td>
      <td>Số lẻ controller chịu hỏng ≥ <code>1</code> nút, ghi đều <code>6/6/6</code> trên <code>B1/B2/B3</code>, và chặn đủ <code>2/2</code> lượt ghi zombie.</td>
      <td>2,0</td>
    </tr>
    <tr>
      <td><strong>3. Nhân bản, ISR &amp; Bầu bẩn (Kiểm tra 3)</strong></td>
      <td>Bảo trì mất 1 broker vẫn ghi <code>4/4</code>, leader chết mất <code>0/5</code> bản ghi đã ACK, và sập 2 nút ISR không bầu bẩn/cắt log (<code>0/0</code>).</td>
      <td>2,0</td>
    </tr>
    <tr>
      <td><strong>4. Segment đĩa, Retention &amp; Page Cache (Kiểm tra 4)</strong></td>
      <td>Cắt gọn <code>2..6</code> segment trên tệp thật, tra cứu 2 pha thấy <code>offset 27</code>, <code>retentionBytes &gt; 0</code>, <code>0</code> lần ép <code>fsync</code> lẻ, <code>PageCache ≥ 12 GiB</code>.</td>
      <td>2,0</td>
    </tr>
    <tr>
      <td><strong>5. Sản phẩm Mốc dự án 1</strong></td>
      <td>Mini-Log lưu đĩa thật cho đề tài bạn đã chọn (khôi phục sau khởi động lại + tra cứu 2 pha + xoá segment cũ) + <code>docs/milestone-1-core-spec.md</code> + bằng chứng CLI thật.</td>
      <td>2,0</td>
    </tr>
    <tr>
      <td><strong>Tổng cộng</strong></td>
      <td><strong>Sẵn sàng làm Kiểm tra Chương 1 (1.6) và sang Chương 2 (Producer)</strong></td>
      <td><strong>10,0</strong></td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Mốc dự án 1 — Tự viết Mini-Log lưu đĩa có partition/offset &amp; chốt đặc tả cụm</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bài 0.8</a>, chúng ta đã hẹn rằng <strong>Mốc dự án 1</strong> là bạn <em>tự viết một mini-log chỉ ghi thêm có partition và offset riêng từng partition</em> — đồng thời xây tiếp lên đúng kho Git đã gắn tag <code>milestone-0</code> ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a> bằng bản đặc tả cụm lõi Chương 1. Tự tay ghi tệp <code>.log</code> và <code>.index</code> xuống đĩa sẽ biến những khái niệm trừu tượng như segment, chỉ mục thưa, <code>logStartOffset</code>, <code>LEO</code>, lag thành những tệp thật bạn mở ra xem được bằng mắt.</p>

<p><strong>Mốc dự án 1 nghĩa là gì với từng đề tài bạn đã đăng ký:</strong></p>
<table>
  <thead>
    <tr>
      <th>Đề tài dự án xuyên suốt (từ Bài 0.8)</th>
      <th>Topic chính &amp; key cho Mini-Log của bạn</th>
      <th>Đặc tả cụm &amp; lưu trữ Chương 1 cần chốt</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. LabFlow hướng sự kiện (mặc định)</strong></td>
      <td><code>labflow.bookings</code> (<code>3</code> partition, key: <code>bookingId</code>) — sự kiện: <code>BOOKING_CREATED</code> → <code>ROOM_LOCKED</code> → <code>BOOKING_CONFIRMED</code></td>
      <td>Cụm 3 broker KRaft (<code>RF=3, min.insync.replicas=2, acks=all, unclean=false</code>), lưu 7 ngày + trần <code>retention.bytes</code> theo mỗi partition, 2 nhóm độc lập (<code>email-group</code>, <code>analytics-group</code>)</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (Thương mại điện tử)</strong></td>
      <td><code>shop.orders.events</code> (<code>3</code> partition, key: <code>orderId</code>) — sự kiện: <code>ORDER_PLACED</code> → <code>STOCK_RESERVED</code> → <code>ORDER_PAID</code></td>
      <td>Cùng bộ ba độ bền 3 broker; tính trần dung lượng đĩa ngày flash sale theo công thức <code>retention.bytes × số partition × RF</code></td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Đặt xe / giao đồ ăn mini)</strong></td>
      <td><code>ride.trips.events</code> (<code>3</code> partition, key: <code>tripId</code>) — sự kiện: <code>TRIP_REQUESTED</code> → <code>DRIVER_ASSIGNED</code> → <code>TRIP_COMPLETED</code></td>
      <td>Tách 2 mức độ bền: chặt (<code>acks=all, unclean=false</code>) cho đơn chuyến đi vs retention ngắn hơn cho dòng toạ độ GPS mật độ cao</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Ví điện tử &amp; đối soát)</strong></td>
      <td><code>bank.transfers.events</code> (<code>3</code> partition, key: <code>accountId</code>) — sự kiện: <code>TRANSFER_INITIATED</code> → <code>DEBITED</code> → <code>SETTLED</code></td>
      <td>Mức nghiêm ngặt nhất: <code>RF=3, min.insync.replicas=2, acks=all, unclean=false</code>; giải thích vì sao cấm tuyệt đối <code>unclean=true</code> với sổ cái tiền bạc</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Bảng tin kiểu <code>cuongthai.com</code> mở rộng)</strong></td>
      <td><code>campus.posts.events</code> (<code>3</code> partition, key: <code>postId</code>) — sự kiện: <code>POST_PUBLISHED</code> → <code>INDEXED</code> → <code>MODERATED</code></td>
      <td>Cân đối ngân sách Page Cache vs JVM Heap để phục vụ nhiều consumer đọc nóng song song (bảng tin, tìm kiếm, đếm lượt xem)</td>
    </tr>
    <tr>
      <td><strong>6. Đề tài tự chọn</strong></td>
      <td>Topic sự kiện chính của bạn (<code>3</code> partition, key thực thể cố định, ≥ <code>3</code> bước vòng đời có thứ tự theo từng thực thể)</td>
      <td>Bài toán quorum 3 controller KRaft, phân bổ preferred leader, chính sách <code>RF / min.insync.replicas / unclean</code>, và phép tính trần <code>retention.bytes</code> theo từng partition</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Mini-Log lưu đĩa</span><span class="lz-v"><code>mini-log/mini-log.mjs</code> — Tạo thư mục thật (<code>&lt;topic&gt;-0</code>, <code>-1</code>, <code>-2</code>), cắt tệp 20 chữ số <code>.log</code> + <code>.index</code> thưa, khởi động lại khôi phục từ đĩa, tra cứu nhị phân 2 pha và xoá segment cũ O(1).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Đặc tả cụm lõi</span><span class="lz-v"><code>docs/milestone-1-core-spec.md</code> — Cấu trúc 3 nút KRaft, phân bổ leader, bộ ba độ bền (<code>RF=3 / min.insync.replicas=2 / acks=all / unclean=false</code>), ngân sách Heap vs Page Cache, và phép tính <code>retention.bytes</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Compose 3 Broker</span><span class="lz-v"><code>infra/docker-compose.cluster.yml</code> — Chỉnh từ <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a> (<code>apache/kafka:4.4.0</code> KRaft 3 nút, khoá cổng <code>127.0.0.1</code>, thêm <code>KAFKA_LOG_DIRS: /var/lib/kafka/data</code> vào cả 3 service, giới hạn <code>KAFKA_HEAP_OPTS</code> vừa RAM máy học, và tắt container 1 node của Lab 0.3 trước để khỏi trùng cổng <code>9092</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Bằng chứng chạy</span><span class="lz-v"><code>docs/milestone-1-proof.txt</code> — Output chạy Mini-Log (gồm khởi động lại &amp; xoá retention) kèm output thật của <code>kafka-topics.sh --describe</code> / <code>kafka-metadata-quorum.sh</code> / <code>ls -lh</code> trên máy bạn.</span></div>
</div>

<p><strong>Khung để điền — <code>docs/milestone-1-core-spec.md</code>:</strong> thay từng <code>...</code> bằng quyết định và phép tính của bạn.</p>
<pre><code class="language-text"># Mốc 1 — Đặc tả cụm lõi &amp; lưu trữ LabFlow (Kafka 4.4.0 KRaft)

## 1. Topic &amp; Chia Partition (Bài 1.1)
- Topic: labflow.bookings | Số partition: ... | Key: ...
- Hợp đồng thứ tự: chỉ giữ thứ tự theo từng ...; sau này cần thêm partition thì sẽ ...

## 2. Cấu trúc cụm 3 Broker KRaft (Bài 1.2)
- Controllers: ... voter -&gt; quorum = ..., chịu hỏng ... controller
- Preferred Leaders: P0 -&gt; ..., P1 -&gt; ..., P2 -&gt; ... (vì sao như vậy là cân: ...)

## 3. Nhân bản &amp; Độ bền (Bài 1.3)
- replication.factor = ... | min.insync.replicas = ... | producer acks = ...
- unclean.leader.election.enable = ... vì ...

## 4. Lưu trữ &amp; Tính trần đĩa (Bài 1.4)
- Nhớ: retention.bytes tính theo MỖI PARTITION!
- Ngân sách: ... GiB/partition x ... partition x RF ... = ... GiB
  (cộng thêm tối đa 1 active segment cỡ segment.bytes cho mỗi bản sao partition)
- RAM máy chủ: ... GiB -&gt; heap ... GiB, OS Page Cache ... GiB</code></pre>

<div class="note-ct"><strong>Bài học vận hành thật từ <code>cuongthai.com</code>:</strong> Ngày <code>18/08/2026</code>, một lần deploy <code>cuongthai.com</code> chết giữa chừng với lỗi <code>no space left on device</code> khi đĩa VPS tụt còn <code>1,8 GB</code>, còn bước build Docker trước đó đã phải chuyển về một máy build riêng sau khi build song song trên VPS <code>6 GB</code> bị hệ điều hành giết bằng OOM <code>exit 137</code> (hiện có GitHub Actions cron dọn đĩa hằng tuần làm lá chắn). Song song, module CT Work của <code>cuongthai.com</code> quản lý agent AI bằng cơ chế <em>lease</em> (thuê việc có hạn) gửi heartbeat định kỳ kèm bộ quét 60 giây đánh dấu <code>Blocked</code> nếu quá hạn. Cả hai bài học đó áp thẳng vào Kafka: đừng bao giờ để <code>retention.bytes = -1</code> mà thiếu cảnh báo đĩa, đừng ôm Heap phình to bỏ đói OS Page Cache, và hãy xem heartbeat + rào chắn <code>leaderEpoch</code> là lá chắn sống còn chống nút treo!</div>

<div class="callout ok">
  <p><strong>🎯 Đạt khi (tiêu chí hoàn thành Mốc dự án 1):</strong></p>
  <ul>
    <li>Tệp <code>01-khoi-dau-lab-1.mjs</code> bạn sửa in ra <code>TỔNG KẾT LAB 1: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 1 = 10.0)</code>.</li>
    <li>Chương trình <code>mini-log/</code> của bạn ghi tệp <code>.log</code> và <code>.index</code> thưa thật trên đĩa cho topic của đề tài đã đăng ký, khởi động lại khôi phục đúng <code>logStartOffset</code>/<code>LEO</code> từ đĩa, tra cứu 2 pha tìm đúng bản ghi, và xoá segment cũ mà không đánh lại số offset còn lại.</li>
    <li>Tệp <code>docs/milestone-1-core-spec.md</code> và <code>docs/milestone-1-proof.txt</code> đã được commit vào kho Git dự án với tag <code>milestone-1</code>, ghi rõ phép tính quorum KRaft, bộ ba độ bền và trần dung lượng theo <code>retention.bytes</code> từng partition.</li>
  </ul>
</div>

<h3>6. Bẫy thực chiến, sự cố thật và góc nhìn kẻ xấu</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng <code>retention.bytes</code> là giới hạn cho CẢ topic, hoặc tăng số partition của topic có key ngay khi đang có tải thật.</strong> Hai hiểu nhầm đắt giá của Chương 1 rất hay nổ cùng lúc ngoài thực tế. Thứ nhất, <code>retention.bytes</code> áp cho <strong>MỖI partition</strong> chứ không phải cả topic: đặt <code>retention.bytes = 10 GiB</code> trên topic 6 partition với <code>RF = 3</code> nghĩa là cụm cần tới khoảng <code>10 × 6 × 3 = 180 GiB</code> (chưa tính các active segment đang ghi!), rất dễ tràn đĩa nếu bạn tưởng cả topic chỉ tốn <code>10 GiB</code>. Thứ hai, tăng số partition từ <code>3</code> lên <code>6</code> trên topic đang dùng key sẽ đổi ngay kết quả <code>murmur2(key) % N</code> — xé đôi chuỗi sự kiện của các đơn đang chạy (y hệt <code>3/6</code> đơn vỡ thứ tự ở Kiểm tra 1!). Khi buộc phải mở rộng topic có key, hãy tạo phiên bản topic mới (ví dụ <code>.v2</code>) và chuyển dần consumer theo đúng lộ trình.</p></div>

<p><strong>Ba câu hỏi "nếu… thì sao" để rèn phản xạ kiến trúc:</strong></p>
<ul>
  <li><strong>Nếu đội bạn dựng <code>4</code> KRaft controller vì nghĩ "thêm máy cho chắc" thì sao?</strong> Quorum là <code>⌊4/2⌋ + 1 = 3</code>, nên cụm 4 controller chỉ chịu mất tối đa <code>4 - 3 = 1</code> nút — <em>y hệt</em> cụm 3 nút nhưng tốn thêm 33% chi phí và tăng xác suất có máy lỗi! Luôn chạy số lẻ controller KRaft: <code>3</code> (chịu mất 1) hoặc <code>5</code> (chịu mất 2). (Thuật toán đồng thuận Raft sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-3-raft">Distributed Systems 6.3</a>.)</li>
  <li><strong>Nếu ai đó tăng <code>KAFKA_HEAP_OPTS</code> lên <code>-Xmx28g</code> trên máy chủ <code>32 GiB</code> vì nghĩ "Kafka viết bằng Java nên phải cấp nhiều Heap" thì sao?</strong> Không chỉ dễ dính các đợt dừng Garbage Collection (GC pause) dài làm trễ heartbeat và gây failover oan, bạn còn bóp OS Page Cache xuống còn <code>4 GiB</code>. Consumer đọc nóng bị hụt RAM phải chọc xuống đĩa, kéo chậm cả lượt kéo nhân bản của follower và gây bùng phát partition thiếu bản sao (URP)!</li>
  <li><strong>Nếu đặt <code>unclean.leader.election.enable = false</code> mà CẢ HAI nút ISR (<code>B1</code> và <code>B2</code>) cùng hỏng phần cứng, chỉ còn nút <code>B3</code> tụt hậu thì sao?</strong> Partition đó tạm dừng ghi/đọc cho tới khi <code>B1</code> hoặc <code>B2</code> lên lại — bảo toàn tuyệt đối không mất âm thầm dữ liệu đã commit. Nếu đĩa <code>B1</code> và <code>B2</code> hỏng vĩnh viễn và phía nghiệp vụ chấp nhận mất phần chênh lệch để mở lại hệ thống, kỹ sư vận hành mới chạy can thiệp có ghi biên bản thay vì bật sẵn bầu bẩn mặc định. (Đánh đổi failover sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-3-2-failover">Distributed Systems 3.2</a>.)</li>
</ul>

<p><strong>Bài học từ hệ thống thật (có nguồn) &amp; kịch bản giả định:</strong></p>
<ul>
  <li><strong>Cloudflare — quy mô vận hành &amp; kiểm tra sống (blog 19/07/2022 &amp; 24/01/2023):</strong> Cloudflare vận hành Apache Kafka trên production từ năm <code>2014</code> với <code>14</code> cụm riêng (~<code>330</code> node trải nhiều trung tâm dữ liệu), xử lý hơn một nghìn tỉ tin nhắn liên dịch vụ trong tám năm (kèm kỷ luật một kiểu Protobuf mỗi topic trên cụm Messagebus). Tháng 01/2023, họ chỉ ra kiểm tra sống chỉ nhìn kết nối TCP trên Kubernetes bỏ sót consumer kẹt và đổi sang giám sát tiến triển offset/lag — nhắc ta rằng mọi tầng từ nhân bản broker tới trục offset đều phải kiểm chứng bằng số đo thực tế.</li>
  <li><strong>Sự cố đua luồng &amp; đầy đĩa thật của <code>cuongthai.com</code> (03/07, 06/07 &amp; 18/08/2026):</strong> Hai quy trình deploy chạy đua gây lỗi 500 và container chết <code>Exited (137)</code> (giải bằng một script tuần tự hoá duy nhất — cùng tinh thần với thứ tự trong 1 partition và <code>leaderEpoch</code>), còn lần tụt đĩa còn <code>1,8 GB</code> ngày <code>18/08/2026</code> nhắc rõ vì sao đặt trần dung lượng và dọn đĩa định kỳ là bắt buộc.</li>
  <li><strong>Các sự cố lõi Kafka kinh điển (kịch bản giả định tái hiện trong Lab 1):</strong> Leader Skew làm quá tải 1 broker, <code>acks = 1</code> mất bản ghi khi leader chết, bầu leader bẩn cắt bỏ log đã commit, và <code>retention.bytes = -1</code> làm đầy đĩa được trình bày ở đây như các <em>kịch bản giả định</em> tái hiện bằng mô phỏng, không gán cho công ty có tên.</li>
</ul>

<div class="callout danger">
  <p><strong>Góc kẻ xấu (kịch bản giả định) — Tấn công làm tràn đĩa &amp; ngập topic lên broker mở cổng:</strong> Giả sử cụm broker nội bộ chạy giao thức <code>PLAINTEXT</code> không xác thực, giữ nguyên mặc định <code>auto.create.topics.enable = true</code> và <code>retention.bytes = -1</code>, và một container staging bị chiếm quyền chạm tới cổng <code>9092</code> hoặc cổng controller KRaft. Kẻ xấu có thể (1) bắn tin vào hàng nghìn tên topic ngẫu nhiên, làm bùng nổ thư mục partition, file descriptor và log metadata KRaft; hoặc (2) xả dữ liệu lớn vào một topic có sẵn tới khi đĩa broker chạm <code>100%</code> và kéo sập toàn bộ cụm — làm tê liệt mọi dịch vụ LabFlow hợp pháp.</p>
  <p><strong>Cách phòng thủ:</strong> (1) Luôn đặt <code>auto.create.topics.enable=false</code> ở môi trường dùng chung và production; (2) cô lập cổng controller KRaft (ví dụ <code>9093</code>) trong mạng nội bộ riêng, chặn hoàn toàn kết nối từ tầng ứng dụng; (3) bật mã hoá TLS, xác thực SASL, phân quyền ACL tối thiểu theo dịch vụ kèm hạn mức ghi quota (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>); (4) đặt trần <code>retention.bytes</code> rõ ràng theo từng partition và bật cảnh báo đĩa sớm (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</p>
</div>

<h3>Ở công ty làm thế nào</h3>
<p>Trước khi đưa một cụm Kafka lên chạy thật, các đội platform và backend chuẩn hoá các tham số cấu hình được trên cả 4 tầng lõi bạn vừa kiểm toán ở Lab 1 (còn những bất biến lõi như trục offset đơn điệu hay rào chặn <code>leaderEpoch</code> luôn được Kafka tự bật sẵn):</p>
<ul>
  <li><strong>Khai báo cụm và topic bằng mã (Terraform / GitOps):</strong> Số partition, <code>replication.factor = 3</code>, <code>min.insync.replicas = 2</code>, <code>unclean.leader.election.enable = false</code> và trần <code>retention.bytes</code> theo từng partition đều khai báo trên Git và duyệt qua Pull Request thay vì bấm tay trên giao diện.</li>
  <li><strong>Đặt bản sao theo vùng lỗi (<code>broker.rack</code>):</strong> Mỗi broker được gắn nhãn vùng vật lý / Availability Zone để Kafka rải 3 bản sao của một partition sang 3 vùng tách biệt — nhờ đó ngay cả khi mất điện cả một tủ máy, 2 bản sao ISR ở 2 vùng còn lại vẫn nguyên vẹn dù không ép <code>fsync()</code> từng bản ghi lẻ.</li>
  <li><strong>Giám sát chỉ số lõi &amp; sổ tay runbook:</strong> Bảng giám sát cảnh báo ngay khi <code>UnderReplicatedPartitions &gt; 0</code>, có partition offline (<code>&gt; 0</code> = gọi trực ngay), lệch leader giữa các broker, sức khoẻ KRaft quorum và dung lượng đĩa (&gt; 70% cảnh báo, &gt; 85% khẩn cấp) — đi kèm runbook nâng cấp cuốn chiếu từng broker một (đợi URP về <code>0</code> mới chạm nút tiếp theo) và siết retention khẩn cấp (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">9.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">9.3</a>).</li>
  <li><strong>Test tự động trong CI &amp; hợp đồng partition key:</strong> Bộ test tích hợp dựng Kafka thật bằng Testcontainers, còn mỗi topic có đội chủ sở hữu công bố rõ quy ước partition key để mọi đội tiêu thụ biết chắc phạm vi đảm bảo thứ tự.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Nắm chắc Lab 1 giúp bạn xử lý gọn bốn câu hỏi phỏng vấn cốt lõi của Chương 1 từ intern tới kỹ sư 3+ năm:</p>
<ol>
  <li><strong>[Intern / Fresher] "Topic đặt phòng đang có 3 partition chia theo key <code>bookingId</code>. Tải tăng nên đồng đội tăng thẳng lên 6 partition lúc đang chạy. Chuyện gì sẽ hỏng?"</strong>
    <br /><em>Trả lời mẫu:</em> Phép định tuyến theo key tính bằng <code>murmur2(key) % số_partition</code>. Đổi mẫu số từ <code>3</code> sang <code>6</code> khiến sự kiện mới của những đơn đang xử lý nhảy sang partition khác so với sự kiện cũ, làm vỡ thứ tự theo đơn khi consumer đọc song song nhiều partition.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao Kafka không tự dời lại các bản ghi cũ sang 6 partition mới?" (Vì log partition trên đĩa là bất biến chỉ ghi thêm; dời bản ghi sẽ đảo lộn offset và làm hỏng toàn bộ committed offset của các consumer group.)
    <br /><em>Lỗi hay gặp:</em> Trả lời "Kafka tự chia lại dữ liệu cũ đều ra 6 partition."</li>
  <li><strong>[Junior / 0–1 năm] "Vì sao cụm Kafka KRaft hay triển khai 3 hoặc 5 controller thay vì 2 hoặc 4?"</strong>
    <br /><em>Trả lời mẫu:</em> KRaft dùng đồng thuận quá bán Raft (<code>⌊N/2⌋ + 1</code>). Với <code>N = 2</code> thì quorum là <code>2</code>, mất 1 nút là mất quorum metadata (không bầu được leader mới, không sửa topic/ISR — chịu hỏng 0). Với <code>N = 4</code> thì quorum là <code>3</code>, cũng chỉ chịu hỏng 1 nút — bằng hệt <code>N = 3</code> nhưng tốn thêm máy và tăng bề mặt lỗi.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu 1 trong 3 controller KRaft chết, các broker còn lại có ngừng nhận ghi/đọc không?" (Không — 2 controller còn lại vẫn đủ quá bán <code>2/3</code> để vận hành metadata bình thường.)
    <br /><em>Lỗi hay gặp:</em> Tưởng 2 controller là tự động chạy kiểu chính–phụ (active–standby) mà không cần nút phân xử thứ 3.</li>
  <li><strong>[1–2 năm] "Giải thích cách <code>replication.factor = 3</code>, <code>min.insync.replicas = 2</code> và <code>acks = all</code> phối hợp với nhau — và vì sao đặt <code>min.insync.replicas = 3</code> thường là sai lầm."</strong>
    <br /><em>Trả lời mẫu:</em> Với <code>RF = 3</code> và <code>acks = all</code>, lượt ghi chỉ thành công khi mọi bản sao đang ở trong ISR đều xác nhận, và broker từ chối ghi nếu số nút ISR tụt dưới <code>min.insync.replicas</code>. Mức <code>2</code> bảo đảm mọi bản ghi đã ACK nằm trên ít nhất 2 máy (chịu được leader chết đột ngột mà mất 0 bản ghi) trong khi vẫn cho phép tắt 1 máy để nâng cấp cuốn chiếu. Đặt <code>3</code> triệt tiêu mọi khoảng dự phòng: tắt bất kỳ broker nào cũng làm tắc toàn bộ lượt ghi.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu topic đã đặt <code>min.insync.replicas = 2</code> nhưng producer vẫn gửi <code>acks = 1</code> thì có an toàn không?" (Không — <code>min.insync.replicas</code> KHÔNG có tác dụng với <code>acks = 1</code>; leader vẫn ACK ngay sau khi ghi cục bộ và vẫn mất dữ liệu nếu chết trước khi follower kéo kịp.)
    <br /><em>Lỗi hay gặp:</em> Tưởng chỉ cần cài <code>min.insync.replicas = 2</code> phía broker là đủ bảo vệ cho mọi producer.</li>
  <li><strong>[3+ năm] "Vì sao Kafka đạt thông lượng đĩa rất cao mà không ép <code>fsync()</code> từng bản ghi, và vì sao broker production thường giữ JVM Heap nhỏ?"</strong>
    <br /><em>Trả lời mẫu:</em> Kafka ghi nối tuần tự theo lô thẳng vào OS Page Cache (tránh tìm đầu đĩa ngẫu nhiên và tránh tốn chi phí <code>fsync()</code> mỗi bản ghi), còn độ bền dựa vào nhân bản ISR sang nhiều máy (tốt nhất khác rack qua <code>broker.rack</code>). Giữ JVM Heap gọn (thường <code>4–6 GiB</code> trên máy 32–64 GiB) giúp tránh GC pause dài và nhường tối đa RAM cho OS Page Cache để consumer thời gian thực đọc thẳng từ RAM — và khi không bật TLS, Kafka đẩy dữ liệu từ Page Cache thẳng ra card mạng bằng Zero-Copy (<code>FileChannel.transferTo()</code> / <code>sendfile</code>).
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Khi bật mã hoá TLS trên cổng broker thì đường Zero-Copy đó thay đổi thế nào?" (Dữ liệu phải đi qua tầng JVM/TLS trong User Space để mã hoá nên Apache Kafka mất Zero-Copy kernel→NIC, nhưng ghi tuần tự và OS Page Cache vẫn giữ hiệu năng rất cao.)
    <br /><em>Lỗi hay gặp:</em> Nói Kafka lưu đệm tin nhắn bên trong JVM Heap thật to, hoặc khẳng định Zero-Copy vẫn giữ nguyên khi bật TLS.</li>
</ol>

<h3>✅ Tự kiểm: yêu cầu, tiêu chí đạt và lỗi hay gặp</h3>
<p>LabFlow là dự án của chính bạn, nên bài này chỉ đưa yêu cầu, con số tham khảo và gợi ý, không đưa lời giải hoàn chỉnh. Bằng chứng bạn làm được là một lần chạy trên máy bạn đạt đủ các tiêu chí bên dưới.</p>

<h4>Yêu cầu và tiêu chí đạt</h4>
<table>
  <thead><tr><th>Kiểm tra</th><th>Yêu cầu</th><th>Đạt khi báo cáo in</th></tr></thead>
  <tbody>
    <tr><td>Kiểm tra 1</td><td>Không đơn nào bị tách partition, không bước nào sai thứ tự, retention đẩy <code>logStartOffset</code> mà không đánh số lại</td><td><code>0/6</code>, <code>0</code>, <code>logStartOffset=3, LEO=6, lag=0</code></td></tr>
    <tr><td>Kiểm tra 2</td><td>Quorum KRaft chịu được mất 1 controller, ba broker chia đều lượt ghi, leader cũ luôn bị từ chối</td><td>chịu hỏng <code>1</code>, <code>6/6/6</code>, lọt <code>0</code>, bị chặn <code>2</code></td></tr>
    <tr><td>Kiểm tra 3</td><td>Bảo trì vẫn ghi được và không mất bản ghi đã ACK</td><td><code>4/4</code>, <code>0/5</code>, không bầu bẩn, không cắt log</td></tr>
    <tr><td>Kiểm tra 4</td><td>Vài segment, tìm được offset <code>27</code>, retention có trần, không fsync từng bản ghi, Page Cache đủ cho tập đọc nóng</td><td>từ <code>2</code> tới <code>6</code> segment, <code>OK</code>, một số dương, <code>0</code>, ít nhất <code>12 GiB</code></td></tr>
  </tbody>
</table>

<p>Chạy bản bạn đã sửa. Bộ chấm nằm sẵn trong tệp khởi đầu:</p>
<pre><code class="language-bash">node chay/kafka-1-5-lab/01-khoi-dau-lab-1.mjs</code></pre>

<p><strong>Kết quả tham khảo</strong> (lấy từ một lần chạy thật trước đó, Node.js, macOS arm64; dùng để so, số của bạn có thể khác ở chỗ có ghi chú):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 1 (Khởi đầu): Kiểm toán kiến trúc lõi LabFlow Chương 1 (Ticket LF-101) ===

[Kiểm tra 1 — Partition, Key &amp; Trục Offset (Bài 1.1)] PASS (2.0/2.0 điểm)
  đơn bị tách partition=0/6 | sai thứ tự=0 | sau retention: logStartOffset=3, LEO=6, lag=0
[Kiểm tra 2 — Cụm 3 Broker, KRaft &amp; Leader Epoch (Bài 1.2)] PASS (2.0/2.0 điểm)
  KRaft=3 nút (quorum=2, chịu hỏng=1) | ghi theo broker B1=6/B2=6/B3=6 | zombie lọt=0, bị chặn=2
[Kiểm tra 3 — Nhân bản, ISR, min.insync &amp; Unclean (Bài 1.3)] PASS (2.0/2.0 điểm)
  bảo trì mất 1 broker ghi được=4/4 | mất bản ghi đã ACK khi leader chết=0/5 | bầu bẩn=0, cắt log đã commit=0
[Kiểm tra 4 — Segment, Index đĩa, fsync &amp; Page Cache (Bài 1.4)] PASS (2.0/2.0 điểm)
  segment=3 (6 tệp thật) | tìm offset 27=OK | retentionBytes=3600 | fsync lẻ=0 | PageCache=26GiB (hit~100%)

TỔNG KẾT LAB 1: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 1 = 10.0)</div>
<p>Số segment, <code>retentionBytes</code> và Page Cache ở Kiểm tra 4 phụ thuộc giá trị bạn chọn. Các con số còn lại là tất định.</p>

<p><strong>Kiểm chứng CLI Apache Kafka 4.4.0 thật trên cụm 3 broker KRaft ở máy bạn:</strong> Trước khi bật cụm 3 broker lấy từ <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a>, làm trước hai bước chuẩn bị: (1) <strong>tắt container 1 node của <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a></strong> (<code>docker compose down</code>) để khỏi trùng cổng <code>9092</code> trên máy host; và (2) thêm <code>KAFKA_LOG_DIRS: /var/lib/kafka/data</code> vào mục <code>environment:</code> của cả 3 service (<code>kafka-1</code>, <code>kafka-2</code>, <code>kafka-3</code>) trong <code>infra/docker-compose.cluster.yml</code> rồi tạo lại cụm (<code>docker compose -f infra/docker-compose.cluster.yml down &amp;&amp; docker compose -f infra/docker-compose.cluster.yml up -d</code>) — tệp compose 3 broker ở Bài 1.2 không đặt <code>KAFKA_LOG_DIRS</code> hay volume (đường dẫn <code>/var/lib/kafka/data</code> là cấu hình của Bài 0.2), nên nếu chưa thêm thì lệnh số 5 bên dưới sẽ báo không tìm thấy thư mục! <em>(Không chạy trong bài — cần cụm Docker Compose 3 broker ở máy bạn; mô phỏng phía trên kiểm các quy tắc tương đương.)</em></p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Kiểm sức khoẻ quorum KRaft 3 controller (Bài 1.2)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-metadata-quorum.sh &#92;
  --bootstrap-server kafka-1:29092 describe --status

<span class="tok-comment"># 2. Tạo topic LabFlow với RF=3, min.insync.replicas=2, unclean=false và trần retention.bytes mỗi partition</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:29092 --create &#92;
  --topic labflow.bookings.m1 --partitions 3 --replication-factor 3 &#92;
  --config min.insync.replicas=2 &#92;
  --config unclean.leader.election.enable=false &#92;
  --config retention.bytes=104857600

<span class="tok-comment"># 3. Xem các cột Leader, Replicas và Isr trên cả 3 partition (Bài 1.2 &amp; 1.3)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:29092 --describe --topic labflow.bookings.m1

<span class="tok-comment"># 4. Bầu lại preferred leader nếu cụm từng bị lệch leader (Bài 1.2)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-leader-election.sh &#92;
  --bootstrap-server kafka-1:29092 --election-type preferred --all-topic-partitions

<span class="tok-comment"># 5. Xem tệp thật .log, .index, .timeindex trong thư mục dữ liệu broker-1 (Bài 1.4)</span>
docker exec -it kafka-1 ls -lh /var/lib/kafka/data/labflow.bookings.m1-0</code></pre>

<p><strong>Chạy ở máy bạn để thấy:</strong> <code>kafka-metadata-quorum.sh</code> in ra một <code>LeaderId</code> đang hoạt động cùng <code>3</code> voter; <code>kafka-topics.sh --describe</code> hiển thị các cột <code>Partition</code>, <code>Leader</code> (rải đều trên <code>1</code>, <code>2</code>, <code>3</code>), <code>Replicas</code> (3 ID broker mỗi partition) và <code>Isr</code> (đủ cả 3 broker khoẻ); còn <code>ls -lh</code> cho thấy tệp <code>00000000000000000000.log</code> cùng cặp <code>.index</code> và <code>.timeindex</code> (cấp phát trước <code>10M</code> trên active segment tới khi đóng và cắt gọn).</p>

<details><summary><strong>Khung cấu hình client (Node.js và Spring Boot, có TODO)</strong></summary>
<p>Cả hai client cần chung ba quyết định: nhiều broker mồi, mức <code>acks</code> và key của tin. Khung dưới đây chỉ chỗ đặt từng quyết định. Mã producer được dạy ở Chương 2 và Chương 6. Phần này cần broker Kafka ở máy bạn nên không chạy khi soạn bài.</p>
<pre><code class="language-javascript">import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-booking-api',
  brokers: [], <span class="tok-comment">// TODO: liệt kê nhiều broker mồi để vẫn dò được cụm khi một broker tắt</span>
});

const producer = kafka.producer();
await producer.connect();
await producer.send({
  topic: 'labflow.bookings.m1',
  acks: undefined, <span class="tok-comment">// TODO: mức acks khiến min.insync.replicas có tác dụng</span>
  messages: [
    {
      key: undefined, <span class="tok-comment">// TODO: trường giữ một đơn nằm trong một partition</span>
      value: JSON.stringify({ bookingId: 'BK-01', event: 'BOOKING_CREATED', room: 'A101' }),
    },
  ],
});</code></pre>

<pre><code class="language-yaml">spring:
  kafka:
    bootstrap-servers: <span class="tok-comment"># TODO: nhiều broker mồi, cách nhau bằng dấu phẩy</span>
    producer:
      acks: <span class="tok-comment"># TODO: mức acks</span>
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.apache.kafka.common.serialization.StringSerializer</code></pre>
</details>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Chỉ vá key bị thiếu mà để nguyên việc tăng partition giữa luồng. Cả hai đều phá thứ tự của một đơn.</li>
  <li>Chọn <code>4</code> controller "cho chắc". Quorum thành <code>3</code>, cụm vẫn chỉ chịu mất một nút mà tốn thêm một máy.</li>
  <li>Đặt <code>min.insync.replicas</code> bằng đúng hệ số nhân bản. Lần bảo trì đầu tiên sẽ chặn mọi lượt ghi.</li>
  <li>Tin rằng chỉ cần <code>acks=all</code>. Khi ISR co lại còn mình leader, <code>min.insync.replicas=1</code> vẫn nhận ghi và bản ghi có thể mất.</li>
  <li>Dành gần hết RAM cho JVM Heap. Kafka đọc qua OS Page Cache, heap càng to thì đọc càng chậm.</li>
  <li>Quên rằng <code>retention.bytes</code> tính theo từng partition. Phải nhân với số partition và hệ số nhân bản rồi mới tính cỡ đĩa.</li>
</ul>

<h3>🚀 Thử thách thêm</h3>
<p><strong>1. Tự viết Mini-Log của Mốc dự án 1.</strong> Tạo <code>mini-log/mini-log.mjs</code>, một log nhỏ có chia partition và lưu thành tệp thật trên đĩa.</p>
<ul>
  <li>Ba thư mục partition, từ <code>labflow.bookings-0</code> tới <code>labflow.bookings-2</code>. Mỗi thư mục chứa tệp <code>.log</code> và chỉ mục thưa <code>.index</code> tên 20 chữ số.</li>
  <li>Ghi 24 sự kiện (8 đơn, mỗi đơn 3 bước): mỗi đơn nằm trọn trong một partition, và mở segment mới khi chạm <code>SEGMENT_BYTES</code> (mặc định <code>420</code>, khoảng cách chỉ mục <code>180</code>).</li>
  <li>Tạo đối tượng mới trên cùng thư mục thì khôi phục được <code>logStartOffset</code> và <code>LEO</code> chỉ từ đĩa.</li>
  <li>Đọc một offset theo hai pha: tìm segment, rồi dùng chỉ mục thưa và quét tiếp.</li>
  <li>Xoá segment cũ nhất chỉ đẩy <code>logStartOffset</code>, các offset còn lại giữ nguyên.</li>
  <li>Hai consumer group trên cùng partition báo lag độc lập.</li>
</ul>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Tên tệp chính là offset gốc của segment. Nhờ vậy bạn quyết định được điều gì mà chưa cần mở tệp?</li>
  <li>Khôi phục không được dựa vào thứ gì còn trong bộ nhớ. Con số nào dựng lại được từ tên tệp và dòng cuối?</li>
  <li>Chỉ mục thưa không ghi mọi offset. Tra xong chỉ mục, bạn còn phải quét bao xa?</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — API cần dùng và bài cần ôn</strong></summary>
<p>Dùng <code>fs.readdirSync</code>, <code>fs.appendFileSync</code>, <code>fs.readFileSync</code>, <code>fs.unlinkSync</code> và <code>Buffer.byteLength</code> (vị trí tính bằng byte, không phải ký tự). Ôn <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a> về segment, chỉ mục thưa, retention và <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a> về offset, <code>LEO</code>, lag.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Chương trình chính bên dưới đã in sẵn báo cáo. Năm hàm có TODO là phần của bạn, nên chạy ngay bây giờ sẽ dừng ở lỗi <code>TODO</code>.</p>
<pre><code class="language-javascript"><span class="tok-comment">// mini-log/mini-log.mjs</span>
<span class="tok-comment">// MÔ PHỎNG thuần Node.js — không phải Kafka thật.</span>
<span class="tok-comment">// Mốc dự án 1 (LabFlow): Tự viết Mini-Log lưu trên đĩa thật gồm nhiều partition,</span>
<span class="tok-comment">// cắt segment tên 20 chữ số (.log + .index thưa), khởi động lại khôi phục từ đĩa,</span>
<span class="tok-comment">// tra cứu nhị phân 2 pha theo offset, xoá segment cũ (O(1)) giữ nguyên trục offset, và theo dõi lag.</span>

import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve('tmp/kafka-1-5-lab/milestone1');
const KEEP_DATA = process.env.KEEP_DATA === '1';
const SEGMENT_BYTES = Number(process.env.SEGMENT_BYTES ?? 420);
const INDEX_INTERVAL = Number(process.env.INDEX_INTERVAL ?? 180);

const pad20 = (n) =&gt; String(n).padStart(20, '0');
function toyHash(str) {
  let h = 2166136261;
  for (let i = 0; i &lt; str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h &gt;&gt;&gt; 0;
}

class DiskPartitionLog {
  constructor(dir, segmentBytes, indexInterval) {
    this.dir = dir;
    this.segmentBytes = segmentBytes;
    this.indexInterval = indexInterval;
    this.segments = [];
    this.nextOffset = 0;
    this.bytesSinceIndex = indexInterval;
    fs.mkdirSync(dir, { recursive: true });
    this.recoverFromDisk();
  }

  recoverFromDisk() {
    <span class="tok-comment">// TODO 1: liệt kê các tệp .log trong this.dir theo thứ tự tăng; chưa có tệp nào thì mở segment 0</span>
    <span class="tok-comment">// TODO 2: với mỗi tệp, lấy baseOffset từ tên tệp, kích thước và offset lớn nhất bên trong</span>
    <span class="tok-comment">// TODO 3: dựng lại this.segments và đặt this.nextOffset = offset lớn nhất + 1</span>
    throw new Error('TODO 1-3: recoverFromDisk');
  }

  openSegment(base) {
    const logPath = path.join(this.dir, &#96;&#36;{pad20(base)}.log&#96;);
    const idxPath = path.join(this.dir, &#96;&#36;{pad20(base)}.index&#96;);
    fs.writeFileSync(logPath, '');
    fs.writeFileSync(idxPath, '');
    const seg = { base, logPath, idxPath, size: 0 };
    this.segments.push(seg);
    this.bytesSinceIndex = this.indexInterval;
    return seg;
  }

  append(key, payload) {
    <span class="tok-comment">// TODO 4: cấp offset kế tiếp và ghi { offset, key, payload } thành một dòng JSON</span>
    <span class="tok-comment">// TODO 5: mở segment mới (openSegment) khi segment đang ghi sắp vượt this.segmentBytes</span>
    <span class="tok-comment">// TODO 6: ghi dòng đó, và chỉ ghi dòng chỉ mục thưa "offset:vị trí" sau mỗi this.indexInterval byte</span>
    <span class="tok-comment">// TODO 7: cập nhật kích thước segment rồi trả về offset</span>
    throw new Error('TODO 4-7: append');
  }

  logStartOffset() { return this.segments[0]?.base ?? 0; }
  logEndOffset() { return this.nextOffset; }

  readByOffset(target) {
    <span class="tok-comment">// TODO 8: trả null khi target nằm ngoài [logStartOffset, logEndOffset)</span>
    <span class="tok-comment">// TODO 9: pha 1, tìm nhị phân segment cuối cùng có base &lt;= target</span>
    <span class="tok-comment">// TODO 10: pha 2, tìm nhị phân trong chỉ mục thưa rồi quét .log từ vị trí đó</span>
    <span class="tok-comment">// TODO 11: trả về { rec, segFile, segSteps, idxSteps, scanSteps }</span>
    throw new Error('TODO 8-11: readByOffset');
  }

  deleteOldestSegment() {
    <span class="tok-comment">// TODO 12: không bao giờ xoá segment đang ghi; xoá cả hai tệp của segment cũ nhất</span>
    <span class="tok-comment">// TODO 13: trả về tên tệp .log đã xoá. Offset nào phải đổi? (không cái nào)</span>
    throw new Error('TODO 12-13: deleteOldestSegment');
  }
}

class MiniTopicCluster {
  constructor(rootDir, topic, numPartitions) {
    this.topic = topic;
    this.partitions = Array.from({ length: numPartitions }, (_, p) =&gt;
      new DiskPartitionLog(path.join(rootDir, &#96;&#36;{topic}-&#36;{p}&#96;), SEGMENT_BYTES, INDEX_INTERVAL)
    );
  }
  produce(key, payload) {
    <span class="tok-comment">// TODO 14: chọn partition từ key, ghi vào đó, trả về { partition, offset }</span>
    throw new Error('TODO 14: produce');
  }
}

try {
  fs.rmSync(DATA_DIR, { recursive: true, force: true });
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log(&#96;=== Mốc dự án 1 (LabFlow): Mini-Log lưu đĩa thật (segmentBytes=&#36;{SEGMENT_BYTES}B, indexInterval=&#36;{INDEX_INTERVAL}B) ===&#92;n&#96;);

  <span class="tok-comment">// 1. Ghi 24 sự kiện LabFlow (8 phòng/đơn × 3 bước) vào 3 partition</span>
  let topic = new MiniTopicCluster(DATA_DIR, 'labflow.bookings', 3);
  const bookings = ['BK-01', 'BK-02', 'BK-03', 'BK-04', 'BK-05', 'BK-06', 'BK-07', 'BK-08'];
  const steps = ['BOOKING_CREATED', 'ROOM_LOCKED', 'BOOKING_CONFIRMED'];
  for (const st of steps) {
    for (const bk of bookings) topic.produce(bk, { event: st, room: 'A101' });
  }

  console.log('1) Trạng thái trên đĩa sau khi ghi 24 sự kiện:');
  topic.partitions.forEach((p, i) =&gt; {
    console.log(&#96;   labflow.bookings-&#36;{i}: segments=&#36;{p.segments.length} | logStartOffset=&#36;{p.logStartOffset()} | LEO=&#36;{p.logEndOffset()}&#96;);
  });

  <span class="tok-comment">// 2. Giả lập khởi động lại broker -&gt; tạo thể hiện mới đọc lại hoàn toàn từ đĩa</span>
  topic = new MiniTopicCluster(DATA_DIR, 'labflow.bookings', 3);
  const busiestIdx = topic.partitions.reduce((best, p, i, arr) =&gt; (p.logEndOffset() &gt; arr[best].logEndOffset() ? i : best), 0);
  const busiest = topic.partitions[busiestIdx];
  const target = busiest.logEndOffset() - 2;
  const hit = busiest.readByOffset(target);
  console.log(&#96;&#92;n2) Sau khi khởi động lại từ đĩa — tra cứu P&#36;{busiestIdx} offset=&#36;{target}:&#96;);
  console.log(&#96;   Tìm thấy trong &#36;{hit.segFile}: key=&#36;{hit.rec.key}, event=&#36;{hit.rec.payload.event} (bước nhị phân seg=&#36;{hit.segSteps}, index=&#36;{hit.idxSteps}, quét tuần tự=&#36;{hit.scanSteps})&#96;);

  <span class="tok-comment">// 3. Xoá 1 segment cũ nhất ở partition bận nhất (retention O(1)) -&gt; logStartOffset tăng, offset còn lại không đổi</span>
  const removed = busiest.deleteOldestSegment();
  const stillThere = busiest.readByOffset(target);
  const gone = busiest.readByOffset(0);
  console.log(&#96;&#92;n3) Sau retention xoá segment cũ (&#36;{removed}) trên P&#36;{busiestIdx}:&#96;);
  console.log(&#96;   logStartOffset mới=&#36;{busiest.logStartOffset()} | LEO giữ nguyên=&#36;{busiest.logEndOffset()} | đọc offset 0=&#36;{gone ? 'CÒN' : 'KHÔNG CÒN'} | đọc offset &#36;{target}=&#36;{stillThere ? 'CÒN NGUYÊN' : 'MẤT'}&#96;);

  <span class="tok-comment">// 4. Hai consumer group độc lập đọc P bận nhất với tốc độ khác nhau</span>
  const emailCommitted = busiest.logEndOffset();
  const analyticsCommitted = Math.max(busiest.logStartOffset(), busiest.logEndOffset() - 3);
  console.log(&#96;&#92;n4) Đo lag 2 consumer group độc lập trên P&#36;{busiestIdx}:&#96;);
  console.log(&#96;   email-group:     committed=&#36;{emailCommitted} | LEO=&#36;{busiest.logEndOffset()} | LAG=&#36;{busiest.logEndOffset() - emailCommitted}&#96;);
  console.log(&#96;   analytics-group: committed=&#36;{analyticsCommitted} | LEO=&#36;{busiest.logEndOffset()} | LAG=&#36;{busiest.logEndOffset() - analyticsCommitted}&#96;);
} finally {
  if (!KEEP_DATA) fs.rmSync(DATA_DIR, { recursive: true, force: true });
}</code></pre>
</details>

<p>Viết xong các hàm thì chạy. Thêm <code>KEEP_DATA=1</code> nếu muốn giữ các tệp trong <code>tmp/kafka-1-5-lab/milestone1/</code> để mở ra xem.</p>
<pre><code class="language-bash">node mini-log/mini-log.mjs</code></pre>

<p><strong>Kết quả tham khảo</strong> (lấy từ một lần chạy thật trước đó, Node.js, macOS arm64; dùng để so, số của bạn có thể khác ở chỗ có ghi chú):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 1 (LabFlow): Mini-Log lưu đĩa thật (segmentBytes=420B, indexInterval=180B) ===

1) Trạng thái trên đĩa sau khi ghi 24 sự kiện:
   labflow.bookings-0: segments=2 | logStartOffset=0 | LEO=6
   labflow.bookings-1: segments=2 | logStartOffset=0 | LEO=9
   labflow.bookings-2: segments=2 | logStartOffset=0 | LEO=9

2) Sau khi khởi động lại từ đĩa — tra cứu P1 offset=7:
   Tìm thấy trong 00000000000000000005.log: key=BK-04, event=BOOKING_CONFIRMED (bước nhị phân seg=2, index=2, quét tuần tự=3)

3) Sau retention xoá segment cũ (00000000000000000000.log) trên P1:
   logStartOffset mới=5 | LEO giữ nguyên=9 | đọc offset 0=KHÔNG CÒN | đọc offset 7=CÒN NGUYÊN

4) Đo lag 2 consumer group độc lập trên P1:
   email-group:     committed=9 | LEO=9 | LAG=0
   analytics-group: committed=6 | LEO=9 | LAG=3</div>
<p>Với cấu hình này kết quả là tất định. <code>toyHash</code> chỉ là hàm băm minh hoạ, không phải <code>murmur2</code> của client Java, nên Kafka thật có thể xếp <code>BK-04</code> vào partition khác nhưng mọi sự kiện của nó vẫn nằm chung một chỗ.</p>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Đếm ký tự thay vì byte. Có chữ tiếng Việt là vị trí trong chỉ mục sai ngay.</li>
  <li>Đặt tên segment mới là <code>0</code> thay vì offset của bản ghi đầu tiên trong nó.</li>
  <li>Tính <code>LEO</code> từ số dòng còn lại. Sau retention con số đó bị hụt.</li>
  <li>Xoá tệp <code>.log</code> mà bỏ quên tệp <code>.index</code> đi kèm.</li>
</ul>

<ol start="2">
  <li><strong>Diễn tập failover 3 broker thật trên máy bạn:</strong> Trên cụm Docker Compose 3 broker của Bài 1.2, tắt một broker (<code>docker stop kafka-2</code>), chạy <code>kafka-topics.sh --describe --topic labflow.bookings.m1</code> để thấy cột <code>Isr</code> co từ 3 còn 2 và partition từng do <code>2</code> làm leader tự chuyển sang một nút ISR khác, xác nhận gửi tin với <code>acks=all</code> vẫn thành công, rồi bật lại <code>docker start kafka-2</code> để xem <code>Isr</code> tự giãn lại đủ 3!</li>
  <li><strong>Bổ sung tệp <code>.timeindex</code> cho Mini-Log Mốc 1:</strong> Mở rộng <code>mini-log/mini-log.mjs</code> để mỗi bản ghi lưu thêm <code>timestamp</code> mili-giây (giống Kafka thêm từ bản 0.10), ghi các dòng thưa <code>timestamp:offset</code> vào <code>&lt;base&gt;.timeindex</code>, và viết hàm <code>findOffsetByTimestamp(ts)</code> — đúng cơ chế phía sau lệnh <code>--reset-offsets --to-datetime</code>!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Lưu và chạy tệp khởi đầu ở Mục 2 (<code>node chay/kafka-1-5-lab/01-khoi-dau-lab-1.mjs</code>) rồi đọc kỹ mọi con số hỏng trong 4 mục <code>FAIL</code> — đặc biệt là <code>lag=-3</code>, <code>quorum=2, chịu hỏng=0</code> và <code>mất bản ghi đã ACK=3/5</code>.</li>
    <li>Sao chép <code>01-khoi-dau-lab-1.mjs</code> sang một tệp làm việc riêng và tự tay sửa cả 4 khối TODO cho tới khi đạt <code>4/4 PASS</code>. Thử đặt tạm <code>minInsyncReplicas: 3</code> rồi chạy lại để tận mắt thấy <code>bảo trì mất 1 broker ghi được=0/4</code>, sau đó trả về <code>2</code> (rồi so báo cáo của bạn với bảng ở mục "Tự kiểm").</li>
    <li>Hoàn thành Mini-Log Mốc 1 từ khung ở mục Thử thách thêm, rồi chạy với ngưỡng segment nhỏ hơn: <code>SEGMENT_BYTES=250 node mini-log/mini-log.mjs</code>. Xác nhận <code>labflow.bookings-1</code> cắt thành <code>3</code> segment, <code>offset=7</code> nằm trong <code>00000000000000000006.log</code>, và xoá segment cũ nhất đẩy <code>logStartOffset</code> lên <code>3</code> trong khi <code>LEO</code> giữ nguyên <code>9</code>. (Tuỳ chọn: thêm <code>KEEP_DATA=1</code> để mở xem tệp trong <code>tmp/kafka-1-5-lab/milestone1/</code>, xong nhớ xoá thư mục tạm đó.)</li>
    <li>Đổi tên topic và chuỗi sự kiện trong <code>mini-log/mini-log.mjs</code> theo đúng đề tài cuối khoá bạn đã đăng ký, viết <code>docs/milestone-1-core-spec.md</code> kèm phép tính <code>retention.bytes</code> theo từng partition, kiểm chứng CLI trên cụm Kafka 4.4.0 ở máy mình, và gắn tag Git <code>milestone-1</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bản sửa Lab 1 của bạn in ra <code>TỔNG KẾT LAB 1: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 1 = 10.0)</code>, lần chạy <code>SEGMENT_BYTES=250</code> xác nhận <code>segments=3</code> và <code>logStartOffset mới=3 | LEO giữ nguyên=9</code> trên P1, và kho dự án có đủ <code>mini-log/</code> + <code>docs/milestone-1-core-spec.md</code> + <code>docs/milestone-1-proof.txt</code> gắn tag <code>milestone-1</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Log Start Offset — <code>logStartOffset</code> (Offset khởi đầu nhật ký)</span><span class="v">Offset nhỏ nhất còn lưu trong một partition; khi retention xoá segment cũ, <code>logStartOffset</code> tiến lên mà không đánh lại số bản ghi còn lại. Phân biệt với <strong>LSO (Last Stable Offset)</strong> — mốc offset mà consumer giao dịch <code>read_committed</code> được phép đọc tới.</span></div>
  <div class="kv"><span class="k">KRaft quorum (Đồng thuận quá bán <code>⌊N/2⌋ + 1</code>)</span><span class="v">Số phiếu đa số tối thiểu của các nút controller KRaft để chốt metadata cụm — luôn triển khai số lẻ (<code>3</code> hoặc <code>5</code>).</span></div>
  <div class="kv"><span class="k">Leader Skew (Lệch phân bổ leader)</span><span class="v">Tình trạng quá nhiều leader partition dồn lên cùng một broker, làm nghẽn CPU, đĩa và mạng của riêng nút đó.</span></div>
  <div class="kv"><span class="k">Leader Epoch (Thế hệ leader)</span><span class="v">Số thế hệ tăng dần luôn được Kafka tự bật khi đổi leader (không thể tắt): Produce tới leader cũ bị <code>NOT_LEADER_OR_FOLLOWER</code> (hoặc không commit được vì thiếu ISR với <code>acks=all</code>), còn Fetch/nhân bản mang epoch cũ bị <code>FENCED_LEADER_EPOCH</code>.</span></div>
  <div class="kv"><span class="k">ISR — In-Sync Replicas (Tập bản sao đồng bộ)</span><span class="v">Tập các bản sao đang theo kịp leader; chỉ nút trong ISR mới đẩy High Watermark lên và đủ chuẩn được bầu làm leader sạch.</span></div>
  <div class="kv"><span class="k"><code>min.insync.replicas</code> (Số bản sao đồng bộ tối thiểu)</span><span class="v">Ngưỡng kích thước ISR nhỏ nhất để broker chấp nhận lượt ghi <code>acks=all</code> — thường đặt <code>2</code> khi <code>RF = 3</code>.</span></div>
  <div class="kv"><span class="k"><code>unclean.leader.election.enable</code> (Bầu leader bẩn)</span><span class="v">Mặc định <code>false</code> ở Kafka 4.x; ngăn bầu bản sao tụt hậu ngoài ISR làm leader để tránh mất và cắt bỏ dữ liệu đã commit.</span></div>
  <div class="kv"><span class="k">Sparse index — <code>.index</code> (Chỉ mục thưa)</span><span class="v">Tệp chỉ mục gọn của mỗi segment ánh xạ định kỳ offset sang vị trí byte trong <code>.log</code> để tìm bản ghi trong O(log S) cộng đoạn quét ngắn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Giữ thứ tự theo thực thể đòi hỏi CẢ partition key cố định (như <code>bookingId</code>) lẫn không tăng số partition giữa luồng; retention chỉ đẩy <code>logStartOffset</code> lên chứ không bao giờ reset offset còn lại.</li>
  <li>Cụm KRaft production luôn dùng số lẻ controller (<code>3</code> hoặc <code>5</code>), rải đều preferred leader ra các broker, và dựa vào cơ chế chặn leader cũ luôn bật của Kafka (<code>NOT_LEADER_OR_FOLLOWER</code> / kiểm ISR ở Produce; <code>FENCED_LEADER_EPOCH</code> ở Fetch/nhân bản).</li>
  <li>Chuẩn độ bền production là bộ bốn <code>replication.factor = 3</code> + <code>min.insync.replicas = 2</code> + <code>acks = all</code> + <code>unclean.leader.election.enable = false</code>: vừa không mất bản ghi đã ACK khi leader chết, vừa tắt được 1 broker để bảo trì mà không gián đoạn ghi.</li>
  <li>Kafka ghi đĩa nhanh nhờ ghi nối tuần tự, cắt segment hợp lý (mặc định <code>1 GiB</code>), chỉ mục thưa <code>.index</code>, nhân bản ISR thay cho ép <code>fsync()</code> từng bản ghi lẻ, và giữ JVM Heap gọn để nhường RAM cho OS Page Cache.</li>
  <li>Luôn tính <code>retention.bytes</code> theo MỖI partition (trần cụm ≈ <code>retention.bytes × số partition × RF</code> cộng active segment) để đột biến tải không bao giờ làm đầy đĩa broker.</li>
  <li>Hoàn thành Lab 1 và Mốc dự án 1 xong, hãy tự kiểm kiến thức ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-6-quiz">Kiểm tra Chương 1 (1.6)</a> rồi bước sang Chương 2 (<a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">2.1 Producer đầu tiên</a>).</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Tài liệu chính thức Kafka 4.x về cấu hình broker, topic, KRaft, nhân bản ISR và lưu trữ segment trên đĩa.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Confluent — Introduction to Apache Kafka Architecture</span><span class="lc-sub">Tổng quan trực quan về kiến trúc topic, partition, broker, nhân bản và thời gian lưu nhật ký.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Kafka Tutorials &amp; Patterns</span><span class="lc-sub">Hướng dẫn thực hành về cơ chế bên trong Kafka, đánh đổi độ bền và lập trình client Java/Node.js.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering: Processing 1 Trillion Messages with Kafka (2022)</span><span class="lc-sub">Bài học vận hành thực tế 14 cụm Kafka (~330 node) qua nhiều trung tâm dữ liệu từ năm 2014.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering: Intelligent Automatic Restarts for Unhealthy Consumers (2023)</span><span class="lc-sub">Vì sao giám sát tiến triển offset và lag hiệu quả hơn kiểm tra kết nối đơn thuần trên Kubernetes.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — Chapter 1 quiz|||1.6 — Kiểm tra Chương 1",
      slug: "kafka-1-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 1 về topic/partition/offset, cụm nhiều broker và KRaft quorum, nhân bản ISR/High Watermark/min.insync.replicas/unclean leader election, và lưu trữ segment/index/Page Cache/Zero-Copy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.6 · Quiz</span>
<h2>Check whether the broker internals from Chapter 1 truly clicked</h2>
<p class="lead">Eight real-world operational scenarios following the exact order of Chapter 1 (Lessons 1.1 through 1.5). Answer from memory in 12 minutes without opening your notes — every missed question pinpoints an internal broker mechanism you should lock down before writing producers in Chapter 2.</p>

<div class="callout ok">
  <p><strong>Target: 7/8.</strong> The two reflexes that save you most often in production incidents and backend interviews: (1) protecting the durability triad <code>replication.factor=3</code> + <code>min.insync.replicas=2</code> + <code>acks=all</code> (never setting <code>min.insync.replicas=RF</code> and never assuming <code>acks=1</code> enforces it), and (2) designing broker storage for Linux — remembering that <code>retention.bytes</code> is enforced <em>per partition</em> and keeping JVM Heap modest so the OS Page Cache stays large and hot.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>I can trace partitions, keys, and offset monotonicity (1.1):</strong> why Kafka guarantees strict FIFO order only inside a single partition, why partition count can never be decreased and increasing it mid-flight breaks <code>hash(key) % N</code> ordering for active entities, and why retention raises <code>Log-Start-Offset</code> without ever resetting existing offsets back to 0.</li>
  <li><strong>I can explain multi-broker clusters and Leader/Follower placement (1.2):</strong> why clients use <code>bootstrap.servers</code> (or <code>brokers</code> in KafkaJS — always multiple brokers, never a single host) only for initial metadata discovery before connecting directly to each partition's Leader, and how Leader Skew overloads one broker after maintenance when <code>auto.leader.rebalance.enable=false</code> (it defaults to <code>true</code> for periodic automatic rebalancing) until you run <code>kafka-leader-election.sh --election-type preferred</code>.</li>
  <li><strong>I can reason about Active Controller failover and KRaft quorum (1.2):</strong> why Apache Kafka 4.x (current 4.4.0) runs ZooKeeper-free in KRaft mode, why quorum <code>floor(N/2) + 1</code> makes even controller counts (2 or 4) waste servers without adding fault tolerance, and how stale zombie leaders are fenced across three layers: <code>acks=all</code> cannot commit without ISR followers, old-epoch Fetch/replication requests hit <code>FENCED_LEADER_EPOCH</code>, and once demoted the broker returns <code>NOT_LEADER_OR_FOLLOWER</code> to misrouted producers.</li>
  <li><strong>I can track ISR, High Watermark, and the durability triad (1.3):</strong> why consumers only read offsets strictly below <code>High Watermark</code> (<code>HW = min LEO</code> of <code>ISR</code>), why ISR shrink lets <code>HW</code> advance while raising an Under-Replicated Partitions (URP) alert, and why <code>RF=3 + min.insync.replicas=2 + acks=all</code> survives one broker outage with zero lost ACKed writes.</li>
  <li><strong>I can weigh availability against data loss when all ISR fail (1.3):</strong> why Kafka 4.x defaults to <code>unclean.leader.election.enable=false</code>, and how flipping it to <code>true</code> causes permanent loss of committed records, forces log truncation on returning ex-ISR brokers, and leaves consumer committed offsets ahead of the new <code>LEO</code>.</li>
  <li><strong>I can size broker disk, segments, JVM Heap, and Zero-Copy (1.4 &amp; 1.5):</strong> why closed segments (default <code>segment.bytes=1 GiB</code>) and sparse <code>.index</code>/<code>.timeindex</code> files enable O(1) <code>unlink()</code> deletion and fast binary search, why Kafka relies on ISR replication rather than per-message <code>fsync()</code>, why <code>retention.bytes</code> scales per partition, and why small JVM Heap (~4–6 GiB) + OS Page Cache + <code>transferTo()</code>/<code>sendfile</code> keep reads fast (noting that TLS disables zero-copy in Apache Kafka).</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — The two Chapter 1 configuration mistakes that trigger real outages.</strong> First, teams often tighten durability in the wrong direction by setting <code>min.insync.replicas = replication.factor</code> (3 and 3), which halts all <code>acks=all</code> writes the instant a single broker restarts for patching — or they drop producers to <code>acks=1</code> for speed without realizing the broker then ignores <code>min.insync.replicas</code> completely. Second, engineers trained on standalone databases or web JVMs often allocate a huge <code>-Xmx24g</code> heap on a 32 GiB broker (starving OS Page Cache and causing long GC pauses that shrink ISR) or set <code>retention.bytes=10 GiB</code> thinking it caps the whole topic when Kafka actually applies it to <em>every partition</em>.</p>
</div>

<h3>Chapter 1 recap map</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 1.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Topics, partitions &amp; offsets</a></span>
    <span class="lz-d">Append-only partition log, per-entity key ordering, why increasing partitions breaks in-flight keys, and monotonic offsets under retention (Q1).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 1.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Brokers, clusters &amp; KRaft</a></span>
    <span class="lz-d">Multi-broker metadata discovery via <code>bootstrap.servers</code> (<code>brokers</code> in KafkaJS), per-partition leaders &amp; Leader Skew, fencing zombie leaders (ISR/<code>acks=all</code>, <code>FENCED_LEADER_EPOCH</code>, <code>NOT_LEADER_OR_FOLLOWER</code>), and odd KRaft quorum counts (Q2–Q3).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 1.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Replication &amp; ISR</a></span>
    <span class="lz-d"><code>ISR</code> shrink/expand, <code>High Watermark</code> read boundary, the <code>RF=3 + min.insync.replicas=2 + acks=all</code> triad, and <code>unclean.leader.election.enable</code> + log truncation (Q4–Q6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 1.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Disk storage &amp; Page Cache</a></span>
    <span class="lz-d">Segments (1 GiB default), sparse <code>.index</code>, per-partition <code>retention.bytes</code>, ISR over per-record <code>fsync()</code>, small JVM Heap + OS Page Cache, and Zero-Copy + TLS caveat (Q7–Q8).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 1.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">Lab 1 &amp; Milestone 1</a></span>
    <span class="lz-d">Full 4-check cluster audit + disk-backed Mini-Log before writing Java and Node.js producers in <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Lesson 2.1</a> (Q7–Q8).</span>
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
      <td><strong>7–8 / 8</strong></td>
      <td>Your broker mental model is rock-solid — you can reason about partitions, KRaft quorum, ISR durability, and disk/Page Cache trade-offs without guessing.</td>
      <td>Move straight to <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Lesson 2.1 — Your first producer (Java and Node.js)</a>.</td>
    </tr>
    <tr>
      <td><strong>5–6 / 8</strong></td>
      <td>You understand the core structure, but one or two failure mechanics (quorum, HW/min.insync.replicas, or storage sizing) are still slightly blurry.</td>
      <td>Read the explanation for each missed question carefully, revisit the matching Chapter 1 lesson above, and retake once.</td>
    </tr>
    <tr>
      <td><strong>0–4 / 8</strong></td>
      <td>Key guarantees inside the broker (how ISR, High Watermark, and OS Page Cache interact) have not settled yet — Chapter 2 producer tuning will feel arbitrary without them.</td>
      <td>Re-run the 4-check audit and Mini-Log scripts in <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">Lab 1</a> and review Lessons 1.2–1.4 before starting Chapter 2.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative reference for Kafka 4.x KRaft quorum, replication and ISR configs, log segment internals, and broker tuning tables.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Documentation — Introduction to Apache Kafka</span><span class="lc-sub">Clear architectural walkthrough of topics, partitions, broker clusters, leader/follower replication, and log storage design.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Using Apache Kafka to process 1 trillion inter-service messages (2022)</span><span class="lc-sub">Real-world production case study: Cloudflare has run Kafka in production since 2014; at the time of the 2022 post it operated 14 multi-node clusters (~330 nodes) across data centers.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.6 · Kiểm tra</span>
<h2>Kiểm tra xem kiến trúc bên trong broker ở Chương 1 đã thực sự ngấm chưa</h2>
<p class="lead">Tám câu hỏi tình huống vận hành thực tế bám sát đúng thứ tự các bài Chương 1 (Bài 1.1 đến Bài 1.5). Hãy tự làm bằng trí nhớ trong 12 phút mà không mở lại ghi chú — mỗi câu trả lời sai sẽ chỉ đúng cơ chế bên trong broker (máy chủ Kafka) cần chốt lại trước khi viết producer ở Chương 2.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: 7/8 câu.</strong> Hai phản xạ cứu bạn nhiều nhất khi xử lý sự cố production và phỏng vấn backend: (1) giữ vững bộ ba độ bền <code>replication.factor=3</code> + <code>min.insync.replicas=2</code> + <code>acks=all</code> (không bao giờ đặt <code>min.insync.replicas=RF</code> và không tưởng <code>acks=1</code> vẫn kiểm ngưỡng này), và (2) thiết kế lưu trữ thuận theo Linux — nhớ <code>retention.bytes</code> (trần dung lượng lưu giữ) tính theo <em>từng partition</em> và giữ JVM Heap (vùng nhớ cấp cho Java) gọn để nhường RAM cho OS Page Cache (bộ nhớ đệm trang của hệ điều hành).</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>Tôi lần đúng đường đi partition, key và tính đơn điệu của offset (1.1):</strong> vì sao Kafka chỉ đảm bảo thứ tự FIFO (vào trước ra trước) bên trong từng partition (phân vùng), vì sao không bao giờ giảm được số partition còn tăng giữa luồng lại phá ánh xạ <code>hash(key) % N</code> của thực thể đang chạy dở, và vì sao retention (thời gian lưu giữ) chỉ nâng <code>Log-Start-Offset</code> (offset bắt đầu của log) chứ không bao giờ đưa offset còn lại về 0.</li>
  <li><strong>Tôi giải thích được cụm nhiều broker và vai trò Leader/Follower (1.2):</strong> vì sao client chỉ dùng <code>bootstrap.servers</code> (hoặc mảng <code>brokers</code> trong KafkaJS — luôn khai báo nhiều broker, không điền đúng 1 máy) để lấy bản đồ metadata (siêu dữ liệu) rồi nối thẳng tới Leader (bản chính) của từng partition, và vì sao Leader Skew (lệch phân bổ leader) dồn tải lên một máy sau bảo trì khi cụm đặt <code>auto.leader.rebalance.enable=false</code> (mặc định là <code>true</code> để controller tự cân lại định kỳ) cho tới khi chạy tay <code>kafka-leader-election.sh --election-type preferred</code>.</li>
  <li><strong>Tôi phân tích được failover của Active Controller và KRaft quorum (1.2):</strong> vì sao Apache Kafka 4.x (hiện hành 4.4.0) chạy thuần KRaft không còn ZooKeeper, vì sao công thức quorum (số phiếu quá bán) <code>floor(N/2) + 1</code> khiến số nút controller chẵn (2 hoặc 4) tốn máy mà không tăng mức chịu hỏng, và cách chặn zombie leader (leader cũ tỉnh dậy) qua ba lớp: ghi <code>acks=all</code> không commit được khi ISR không còn theo nó, yêu cầu Fetch/nhân bản mang <code>leaderEpoch</code> cũ bị <code>FENCED_LEADER_EPOCH</code>, và khi đã biết mình bị giáng nó mới trả <code>NOT_LEADER_OR_FOLLOWER</code> cho producer gửi nhầm.</li>
  <li><strong>Tôi nắm chắc ISR, High Watermark và bộ ba độ bền (1.3):</strong> vì sao consumer (bên đọc) chỉ đọc được các offset nhỏ hơn hẳn <code>High Watermark</code> (mức nước cao, <code>HW = min LEO</code> của tập <code>ISR</code> — các bản sao đồng bộ kịp), vì sao ISR shrink (co tập ISR) giúp <code>HW</code> tiến lên đồng thời bật cảnh báo URP (Under-Replicated Partitions — partition thiếu bản sao), và vì sao <code>RF=3 + min.insync.replicas=2 + acks=all</code> chịu được 1 broker sập với 0 tin đã ACK bị mất.</li>
  <li><strong>Tôi cân nhắc được đánh đổi sẵn sàng vs mất dữ liệu khi cả tập ISR sập (1.3):</strong> vì sao Kafka 4.x mặc định <code>unclean.leader.election.enable=false</code> (tắt bầu leader bẩn), và nếu bật <code>true</code> thì mất vĩnh viễn bản ghi đã commit, ép cắt bỏ log (log truncation) khi broker cũ quay về và làm committed offset của consumer vượt quá <code>LEO</code> mới.</li>
  <li><strong>Tôi tính được đĩa, segment, JVM Heap và Zero-Copy (1.4 &amp; 1.5):</strong> vì sao chia segment (phân đoạn tệp, mặc định <code>segment.bytes=1 GiB</code>) kèm chỉ mục thưa <code>.index</code>/<code>.timeindex</code> giúp xoá hết hạn trong O(1) qua <code>unlink()</code> và tìm nhị phân nhanh, vì sao Kafka dựa vào nhân bản ISR thay vì ép <code>fsync()</code> từng tin, vì sao <code>retention.bytes</code> nhân theo mỗi partition, và vì sao JVM Heap nhỏ (~4–6 GiB) + OS Page Cache + Zero-Copy (chép không qua CPU: <code>transferTo()</code>/<code>sendfile</code>) giữ tốc độ đọc cao (nhớ rằng bật TLS làm mất zero-copy trong Apache Kafka).</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Hai sai lầm cấu hình Chương 1 hay gây sự cố thật nhất.</strong> Thứ nhất, nhiều đội siết độ bền sai hướng bằng cách đặt <code>min.insync.replicas = replication.factor</code> (3 và 3), khiến toàn bộ luồng ghi <code>acks=all</code> tắc ngay khi khởi động lại 1 broker để vá lỗi — hoặc hạ producer xuống <code>acks=1</code> cho nhanh mà không biết broker lúc đó bỏ qua hoàn toàn <code>min.insync.replicas</code>. Thứ hai, kỹ sư quen CSDL đơn máy hoặc web Java hay cấp <code>-Xmx24g</code> cho broker trên máy 32 GiB RAM (bóp nghẹt OS Page Cache và gây dừng hình GC dài làm co ISR) hoặc đặt <code>retention.bytes=10 GiB</code> vì tưởng đó là trần của cả topic trong khi Kafka áp con số đó cho <em>từng partition</em>.</p>
</div>

<h3>Ôn nhanh mạch Chương 1</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 1.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Topic, partition &amp; offset</a></span>
    <span class="lz-d">Nhật ký chỉ ghi thêm theo partition, giữ thứ tự theo key thực thể, cái giá khi tăng số partition giữa luồng và tính đơn điệu của offset khi retention xoá cũ (Câu 1).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 1.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Broker, cụm &amp; KRaft</a></span>
    <span class="lz-d">Khám phá metadata từ nhiều <code>bootstrap.servers</code> (<code>brokers</code> trong KafkaJS), Leader/Follower theo từng partition &amp; Leader Skew, chặn zombie leader (ISR/<code>acks=all</code>, <code>FENCED_LEADER_EPOCH</code>, <code>NOT_LEADER_OR_FOLLOWER</code>) và bẫy số nút KRaft chẵn (Câu 2–3).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 1.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Nhân bản &amp; ISR</a></span>
    <span class="lz-d">Co/giãn <code>ISR</code>, ranh giới đọc <code>High Watermark</code>, bộ ba <code>RF=3 + min.insync.replicas=2 + acks=all</code> và hệ quả bật <code>unclean.leader.election.enable</code> + cắt bỏ log (Câu 4–6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 1.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lưu trữ đĩa &amp; Page Cache</a></span>
    <span class="lz-d">Segment (mặc định 1 GiB), chỉ mục thưa <code>.index</code>, trần <code>retention.bytes</code> theo từng partition, ISR thay ép <code>fsync()</code> lẻ, JVM Heap nhỏ + OS Page Cache và Zero-Copy + ngoại lệ TLS (Câu 7–8).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 1.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">Lab 1 &amp; Mốc dự án 1</a></span>
    <span class="lz-d">Tổng hợp kiểm toán cụm 4 bước và tự viết Mini-Log lưu đĩa trước khi bắt tay code producer Java/Node.js ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Bài 2.1</a> (Câu 7–8).</span>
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
      <td><strong>7–8 / 8</strong></td>
      <td>Bức tranh bên trong broker của bạn đã rất chắc — bạn tự suy luận được partition, KRaft quorum, độ bền ISR và cách Kafka dùng đĩa/Page Cache mà không đoán mò.</td>
      <td>Chuyển thẳng sang <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Bài 2.1 — Producer đầu tiên (Java và Node.js)</a>.</td>
    </tr>
    <tr>
      <td><strong>5–6 / 8</strong></td>
      <td>Nắm được cấu trúc cốt lõi, nhưng còn một hai cơ chế khi lỗi (quorum, HW/min.insync.replicas hoặc tính dung lượng lưu trữ) chưa thật sắc.</td>
      <td>Đọc kỹ giải thích của từng câu làm sai, xem lại đúng bài Chương 1 tương ứng phía trên rồi làm lại một lượt.</td>
    </tr>
    <tr>
      <td><strong>0–4 / 8</strong></td>
      <td>Các đảm bảo bên trong broker (cách ISR, High Watermark và OS Page Cache phối hợp với nhau) chưa liền mạch — sang Chương 2 tinh chỉnh producer sẽ dễ học vẹt.</td>
      <td>Chạy lại bộ kiểm toán 4 bước và Mini-Log lưu đĩa ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">Lab 1</a>, ôn kỹ Bài 1.2–1.4 trước khi bước sang Chương 2.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Nguồn chuẩn về đồng thuận KRaft trên Kafka 4.x, cấu hình nhân bản ISR, cấu trúc segment/index và bảng tham số broker.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Documentation — Giới thiệu kiến trúc Apache Kafka</span><span class="lc-sub">Tài liệu hệ thống hoá trực quan về topic, partition, cụm broker, nhân bản leader/follower và thiết kế lưu trữ log.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Xử lý 1 nghìn tỉ tin nhắn liên dịch vụ bằng Apache Kafka (2022)</span><span class="lc-sub">Bài viết thực chiến từ Cloudflare: dùng Kafka trên production từ năm 2014; tại thời điểm bài viết (2022) có 14 cụm (~330 node) trải qua nhiều trung tâm dữ liệu.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Topic labflow.bookings currently has 3 partitions and keys every event by bookingId. Two things happen on partition 1: (1) 7-day retention (log.retention.hours=168) deletes an expired segment holding offsets 0..499 while LOG-END-OFFSET is 1,200; and (2) an engineer runs kafka-topics.sh --alter --partitions 6 while active bookings (BOOKING_CREATED already appended, BOOKING_CANCELLED arriving next) are still in flight. What happens to offsets after retention, and what happens to ordering for those in-flight bookings?|||Topic labflow.bookings hiện có 3 partition và gắn bookingId làm key cho mọi sự kiện. Hai việc xảy ra trên partition 1: (1) retention 7 ngày (log.retention.hours=168) xoá một segment cũ chứa offset 0..499 khi LOG-END-OFFSET đang là 1.200; và (2) một kỹ sư chạy kafka-topics.sh --alter --partitions 6 trong lúc nhiều đơn đặt phòng đang chạy dở (BOOKING_CREATED đã ghi, BOOKING_CANCELLED sắp tới). Điều gì xảy ra với offset sau khi xoá cũ, và thứ tự các đơn chạy dở bị ảnh hưởng thế nào?",
            "options": [
              "Retention renumbers remaining offsets 500..1,199 back to 0..699 so Log-Start-Offset stays 0, and --alter --partitions 6 moves existing records by key to keep ordering intact|||Retention đánh số lại offset 500..1.199 về 0..699 để Log-Start-Offset giữ mức 0, còn --alter --partitions 6 tự dời bản ghi cũ theo key nên vẫn giữ nguyên thứ tự đơn",
              "Retention keeps offsets monotonic, and --alter --partitions 6 preserves ordering because Kafka pins seen keys to old partitions; you can also shrink back to 3 partitions later|||Retention giữ offset tăng dần, và --alter --partitions 6 vẫn giữ thứ tự vì Kafka ghim các key đã gặp vào partition cũ; sau này vắng tải bạn vẫn giảm về 3 partition được",
              "Retention raises Log-Start-Offset to 500 (next write stays 1,200), and growing 3 to 6 changes hash(bookingId) % N so new events can split partitions and break in-flight order|||Retention đẩy Log-Start-Offset lên 500 (lượt ghi kế vẫn 1.200), còn tăng 3 lên 6 đổi hash(bookingId) % N khiến tin mới văng sang partition khác làm vỡ thứ tự đơn chạy dở",
              "Retention pauses new appends until every consumer group commits past offset 500, and --alter --partitions 6 blocks writes on partitions 0..2 until groups rejoin a new topic|||Retention chặn mọi lượt ghi mới tới khi tất cả consumer group commit qua offset 500, còn --alter --partitions 6 tạm ngưng ghi trên partition 0..2 tới khi đổi sang topic mới"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Kafka offsets on a partition are strictly monotonic and never reset when old segments expire — retention only moves Log-Start-Offset forward (from 0 to 500) while the next append still receives offset 1,200. Meanwhile, Kafka never rehashes existing records when you add partitions and never lets you decrease partition count; changing N from 3 to 6 alters hash(bookingId) % N for incoming events, so BOOKING_CANCELLED can land on a new partition and overtake BOOKING_CREATED. B is the most tempting trap because beginners assume Kafka tracks a key-to-partition table or allows shrinking partitions back down.|||C đúng: offset trong một partition Kafka luôn tăng đơn điệu và không bao giờ reset về 0 khi segment cũ hết hạn — retention chỉ đẩy Log-Start-Offset tiến lên (từ 0 lên 500) còn bản ghi tiếp theo vẫn nhận offset 1.200. Đồng thời Kafka không bao giờ di chuyển bản ghi cũ khi thêm partition và không cho giảm số partition; đổi N từ 3 lên 6 làm thay đổi hash(bookingId) % N với sự kiện mới tới, khiến BOOKING_CANCELLED có thể rơi sang partition khác và chạy trước BOOKING_CREATED. B là bẫy dễ chọn nhất vì người mới hay tưởng Kafka lưu bảng ghim từng key vào partition cũ hoặc cho phép giảm ngược số partition."
          },
          {
            "question": "You run a 3-broker Kafka 4.4.0 cluster (B1, B2, B3) with auto.leader.rebalance.enable=false, hosting labflow.bookings (6 partitions, replication.factor=3). After B2 and B3 reboot during maintenance and come back healthy, kafka-topics.sh --describe shows Leader: 1 and all 3 brokers in Isr for ALL 6 partitions, while Replicas alternates: P0,P3 = 1,2,3; P1,P4 = 2,3,1; P2,P5 = 3,1,2. CPU and network spike on B1 while B2 and B3 sit nearly idle, and a Node.js (KafkaJS) service configured with new Kafka({ brokers: ['kafka-1:9092'] }) (the Node.js equivalent of Java's bootstrap.servers) fails to start later when B1 restarts. What are the two root causes, and how do you fix them?|||Bạn vận hành cụm Kafka 4.4.0 gồm 3 broker (B1, B2, B3) đã đặt auto.leader.rebalance.enable=false, chứa topic labflow.bookings (6 partition, replication.factor=3). Sau khi B2 và B3 khởi động lại để bảo trì rồi khoẻ trở lại, kafka-topics.sh --describe báo Leader: 1 và Isr đủ cả 3 broker cho CẢ 6 partition, trong khi danh sách Replicas xen kẽ: P0,P3 = 1,2,3; P1,P4 = 2,3,1; P2,P5 = 3,1,2. CPU và mạng trên B1 tăng vọt trong khi B2 và B3 gần như rảnh, còn một dịch vụ Node.js (KafkaJS) cấu hình new Kafka({ brokers: ['kafka-1:9092'] }) (tương đương bootstrap.servers bên Java) không khởi động được sau đó khi B1 khởi động lại. Hai nguyên nhân gốc là gì, và cách sửa ra sao?",
            "options": [
              "Leader Skew piled all 6 leaders onto B1 — run kafka-leader-election.sh --election-type preferred to rebalance to B1/B2/B3, and list multiple brokers in brokers (bootstrap.servers)|||Leader Skew (lệch leader) dồn cả 6 leader về B1 — chạy kafka-leader-election.sh --election-type preferred để rải lại ra B1/B2/B3, và khai báo nhiều broker trong brokers (bootstrap.servers)",
              "B1 is the cluster's single Master Broker by design, so all 6 partitions must keep Leader: 1; add a 4th follower broker to offload B1 and keep brokers pointing only to B1|||B1 vốn là Master Broker duy nhất của cụm nên cả 6 partition bắt buộc giữ Leader: 1; thêm broker follower thứ 4 để giảm tải cho B1 và giữ mảng brokers chỉ trỏ vào B1",
              "B2 and B3 are still unhealthy despite all 3 brokers being in Isr; recreate labflow.bookings with replication.factor=1 and change brokers to only ['kafka-2:9092'] instead of B1|||B2 và B3 thực chất vẫn lỗi dù Isr đủ 3 broker; hãy xoá tạo lại labflow.bookings với replication.factor=1 và đổi mảng brokers sang duy nhất ['kafka-2:9092'] thay cho B1",
              "Producers always write to the first host in brokers (bootstrap.servers), so changing client config to ['kafka-2:9092', 'kafka-3:9092'] shifts partition leadership off B1 at once|||Producer luôn gửi mọi lượt ghi vào máy đầu tiên trong brokers (bootstrap.servers), nên đổi cấu hình client sang ['kafka-2:9092', 'kafka-3:9092'] sẽ lập tức chuyển leader khỏi B1"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Kafka assigns Leader and Follower per partition (no single Master Broker), and both producer writes and standard consumer reads hit each partition's Leader. Each partition's preferred leader is the first replica in its Replicas list (B1 for P0,P3; B2 for P1,P4; B3 for P2,P5). By default, auto.leader.rebalance.enable=true lets the controller periodically restore preferred leaders automatically; because this cluster disabled it (false), all 6 leaders stayed skewed on B1 (Leader Skew) after B2/B3 rebooted until you manually run kafka-leader-election.sh --election-type preferred to move P1,P4 back to B2 and P2,P5 back to B3. Separately, KafkaJS's brokers array (equivalent to Java's bootstrap.servers) is used only for initial metadata discovery — listing only ['kafka-1:9092'] creates a single point of failure at startup whenever B1 restarts. D is the most tempting distractor because people confuse initial discovery (brokers / bootstrap.servers) with per-partition leader routing decided by the cluster.|||A đúng: Kafka phân vai Leader và Follower theo từng partition (không có một Master Broker duy nhất), và cả lượt ghi của producer lẫn lượt đọc chuẩn của consumer đều đi qua Leader từng partition. Preferred leader (leader ưu tiên) của mỗi partition là replica đứng đầu danh sách Replicas (B1 cho P0,P3; B2 cho P1,P4; B3 cho P2,P5). Mặc định auto.leader.rebalance.enable=true nên controller sẽ tự cân bằng lại định kỳ; nhưng do cụm này đang tắt (false), cả 6 leader bị kẹt lại trên B1 gây Leader Skew (lệch leader) sau khi B2/B3 khởi động lại cho tới khi chạy tay lệnh kafka-leader-election.sh --election-type preferred để đưa P1,P4 về B2 và P2,P5 về B3. Song song đó, mảng brokers trong KafkaJS (tương đương bootstrap.servers bên Java) chỉ dùng để khám phá metadata ban đầu — khai báo duy nhất ['kafka-1:9092'] tạo điểm lỗi đơn lẻ lúc khởi động app khi B1 tắt. D là bẫy dễ nhầm nhất vì nhiều bạn tưởng thứ tự địa chỉ trong brokers / bootstrap.servers quyết định broker nào nhận ghi, thay vì bản đồ Leader của cụm."
          },
          {
            "question": "Your team deploys Apache Kafka 4.4.0 in KRaft mode (no ZooKeeper) and wonders whether to run 2 controller voters to save a server, or 4 controller voters for extra safety. Separately, during a brief network stall on broker B1, the Active Controller moves partition 0's leader to B2 and increments leaderEpoch from 1 to 2. Which statement is accurate about BOTH KRaft quorum sizing and what happens when stale B1 comes back?|||Đội của bạn triển khai Apache Kafka 4.4.0 ở chế độ KRaft (không ZooKeeper) và phân vân giữa việc chạy 2 nút controller voter cho tiết kiệm máy hay 4 nút cho an toàn hơn. Trong một tình huống khác, broker B1 bị đơ mạng ngắn khiến Active Controller chuyển leader partition 0 sang B2 và tăng leaderEpoch từ 1 lên 2. Nhận định nào đúng về CẢ cách chọn số nút quorum KRaft lẫn chuyện xảy ra khi B1 cũ tỉnh dậy?",
            "options": [
              "2 voters tolerate 1 failure (50% quorum) and 4 voters tolerate 2 failures; when stale B1 wakes up, it keeps accepting writes under epoch 1 and auto-merges logs later|||2 nút chịu hỏng được 1 máy (quorum 50%) và 4 nút chịu được 2 máy; khi B1 cũ tỉnh dậy, nó vẫn nhận ghi với epoch 1 rồi tự động gộp hai nhánh log lại khi mạng thông",
              "Kafka 4.4.0 still relies on an external 3-node ZooKeeper ensemble for failover, so choosing 2 vs 3 KRaft controllers has no effect on quorum or zombie-leader fencing|||Kafka 4.4.0 vẫn phụ thuộc cụm ZooKeeper 3 node bên ngoài để failover, nên chọn 2 hay 3 nút KRaft không ảnh hưởng tới mức chịu lỗi quorum hay việc chặn zombie leader",
              "2 voters tolerate 1 failure when split across racks; when B1 wakes up, the Active Controller deletes partition 0 on B2 and resets leaderEpoch to 1 so B1 resumes leadership|||2 nút chịu hỏng 1 máy miễn đặt khác rack; khi B1 tỉnh dậy, Active Controller sẽ xoá partition 0 trên B2 và hạ leaderEpoch về lại 1 để B1 tiếp tục làm leader như cũ",
              "Quorum is floor(N/2)+1, so 2 voters tolerate 0 failures and 4 tolerate 1 (use 3 or 5); stale B1 cannot commit acks=all, old-epoch Fetch hits FENCED_LEADER_EPOCH, and demoted B1 returns NOT_LEADER_OR_FOLLOWER|||Quorum là floor(N/2)+1, nên 2 nút chịu 0 lỗi còn 4 nút chịu 1 (dùng 3 hoặc 5); B1 cũ không commit được acks=all, Fetch epoch cũ gặp FENCED_LEADER_EPOCH, còn khi đã bị giáng B1 trả NOT_LEADER_OR_FOLLOWER"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Raft/KRaft quorum requires strictly more than half of voters — floor(N/2) + 1. Thus N=2 needs 2/2 votes (0 fault tolerance — worse availability than 1 node!), N=3 needs 2/3 (tolerates 1 failure), and N=4 needs 3/4 (still tolerates only 1 failure while paying for an extra server). When stale B1 returns after B2 became leader at leaderEpoch=2, three separate mechanisms prevent split-brain (while B1 still thinks it is leader, it does not return NOT_LEADER_OR_FOLLOWER on its own): (1) acks=all writes sent to stale B1 cannot commit because followers and the ISR no longer follow it (whereas acks=1 writes could be ACKed locally and later truncated); (2) Fetch/replication requests carrying the stale epoch (leaderEpoch=1 < 2) are rejected with FENCED_LEADER_EPOCH; and (3) once B1 learns it has been demoted, misrouted producer requests sent to it receive NOT_LEADER_OR_FOLLOWER so clients refresh metadata and switch to B2. A is the classic even-number trap because intuition equates 50% with majority.|||D đúng: đồng thuận Raft/KRaft yêu cầu số phiếu quá bán nghiêm ngặt là floor(N/2) + 1. Do đó N=2 cần đủ 2/2 phiếu (chịu hỏng 0 máy — dễ chết hơn cả 1 nút!), N=3 cần 2/3 (chịu hỏng 1), còn N=4 cần 3/4 (vẫn chỉ chịu hỏng 1 trong khi tốn thêm một máy). Khi B1 cũ tỉnh dậy sau lúc B2 đã lên leader ở leaderEpoch=2, ba cơ chế tách biệt cùng chặn split-brain (lưu ý: lúc B1 còn tưởng mình là leader thì nó không tự trả NOT_LEADER_OR_FOLLOWER): (1) lượt ghi acks=all gửi vào B1 cũ không thể commit được vì follower và tập ISR không còn theo nó (còn ghi acks=1 có thể được ACK cục bộ rồi sau đó bị cắt mất khi B1 quay lại); (2) yêu cầu Fetch/nhân bản mang epoch cũ (leaderEpoch=1 < 2) bị từ chối với FENCED_LEADER_EPOCH; và (3) khi B1 đã biết mình bị giáng chức, producer gửi nhầm tới nó mới nhận lỗi NOT_LEADER_OR_FOLLOWER để làm mới metadata và chuyển sang B2. A là cái bẫy số chẵn kinh điển vì trực giác hay nhầm 50% là đủ đa số."
          },
          {
            "question": "On partition 0 (Replicas: [B1, B2, B3], Leader: B1, ISR: [B1, B2, B3]), leader B1 has LEO = 10 (offsets 0..9 appended), follower B2 has replicated up to LEO = 10, and follower B3 is temporarily slow at LEO = 6 (offsets 0..5 replicated). A consumer polls partition 0 right now. What is the High Watermark (HW), which offsets can the consumer read, and what happens if B3 stays too slow and is removed from ISR (ISR shrink)?|||Trên partition 0 (Replicas: [B1, B2, B3], Leader: B1, ISR: [B1, B2, B3]), leader B1 đang có LEO = 10 (đã ghi offset 0..9), follower B2 đã chép tới LEO = 10, còn follower B3 tạm thời chậm ở LEO = 6 (mới chép tới offset 0..5). Một consumer gọi poll() trên partition 0 ngay lúc này. High Watermark (HW) bằng bao nhiêu, consumer đọc được những offset nào, và chuyện gì xảy ra nếu B3 tiếp tục chậm và bị gạch khỏi ISR (ISR shrink)?",
            "options": [
              "HW = 10 because a majority (B1 and B2) already holds 0..9, so the consumer reads 0..9 immediately; removing B3 from ISR pauses all reads until B3 catches up to 10|||HW = 10 vì đa số (B1 và B2) đã giữ đủ 0..9 nên consumer đọc ngay 0..9; khi gạch B3 khỏi ISR thì Kafka tạm ngưng mọi lượt đọc cho tới khi B3 đuổi kịp 10",
              "HW = 6 (min LEO in ISR), so the consumer reads only 0..5 (< HW); dropping B3 from ISR shrinks ISR to [B1, B2] (raising a URP alert) and advances HW to 10 so 6..9 open|||HW = 6 (min LEO trong ISR) nên consumer chỉ đọc 0..5 (< HW); gạch B3 khỏi ISR co tập còn [B1, B2] (bật cảnh báo URP) và đẩy HW lên 10 để mở khoá 6..9",
              "HW = 6 and the consumer reads 0..6 inclusive; if B3 is dropped from ISR, leader B1 must roll back offsets 6..9 on B1 and B2 so all three replicas stay aligned at 6|||HW = 6 và consumer đọc 0..6 (tính cả 6); nếu B3 bị gạch khỏi ISR, leader B1 phải xoá ngược offset 6..9 trên B1 và B2 để cả ba bản sao khớp lại ở mức 6",
              "High Watermark only gates acks=all producers; consumers always read straight up to leader B1's LEO = 10 so dashboards see new events without waiting for slow followers|||High Watermark chỉ chặn producer đặt acks=all; consumer luôn đọc thẳng tới LEO = 10 của leader B1 để bảng điều khiển thấy sự kiện mới không cần đợi follower chậm"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: High Watermark (HW) equals the lowest LEO across all brokers currently in ISR — min(10, 10, 6) = 6. Consumers can only fetch offsets strictly below HW (0..5), guaranteeing they never read a record that has not yet been copied to the whole ISR and could disappear on failover. When B3 lags past the threshold and is kicked out of ISR (ISR shrink -> [B1, B2], firing an Under-Replicated Partitions alert), min(10, 10) = 10, so HW advances to 10 and offsets 6..9 are unlocked. A is the most tempting mistake because people confuse ISR (every in-sync replica) with Raft majority voting.|||B đúng: High Watermark (HW) bằng LEO thấp nhất trong tất cả các broker đang nằm trong ISR — tức min(10, 10, 6) = 6. Consumer chỉ được đọc các offset nhỏ hơn hẳn HW (0..5), bảo đảm không bao giờ đọc phải bản ghi chưa chép đủ tập ISR có nguy cơ bốc hơi nếu leader sập. Khi B3 chậm quá ngưỡng và bị gạch khỏi ISR (ISR shrink còn [B1, B2], bật cảnh báo URP — partition thiếu bản sao), min(10, 10) = 10 nên HW nhảy lên 10 và mở khoá cho consumer đọc 6..9. A là nhầm lẫn dễ mắc nhất khi đánh đồng tập ISR với cơ chế bỏ phiếu đa số của Raft."
          },
          {
            "question": "Topic labflow.late-fees runs on 3 brokers with replication.factor=3. Engineer 1 proposes setting min.insync.replicas=3 \"for maximum safety\", while Engineer 2 proposes keeping min.insync.replicas=2 but lowering the producer to acks=1 \"for lower latency\". What breaks in EACH proposal, and what is the production-standard durability configuration?|||Topic labflow.late-fees chạy trên 3 broker với replication.factor=3. Kỹ sư 1 đề xuất đặt min.insync.replicas=3 \"cho an toàn tuyệt đối\", còn Kỹ sư 2 đề xuất giữ min.insync.replicas=2 nhưng hạ producer xuống acks=1 \"cho đỡ chậm\". Mỗi đề xuất hỏng ở đâu, và cấu hình chuẩn độ bền trên production là gì?",
            "options": [
              "min.insync.replicas=3 blocks acks=all writes when 1 broker restarts; acks=1 ignores min.insync.replicas and loses ACKed data on leader crash — use RF=3, min.isr=2, acks=all|||min.insync.replicas=3 chặn ghi acks=all khi 1 broker khởi động lại; acks=1 bỏ qua min.insync.replicas gây mất tin đã ACK nếu leader sập — chuẩn là RF=3, min.isr=2, acks=all",
              "min.insync.replicas=3 survives rolling restarts because Kafka relaxes it to 2 during maintenance, whereas acks=1 only cuts throughput without losing any ACKed records|||min.insync.replicas=3 vẫn êm khi nâng cấp cuốn chiếu vì Kafka tự hạ tạm xuống 2 lúc bảo trì, còn acks=1 chỉ làm giảm thông lượng chứ không có nguy cơ mất tin đã ACK",
              "acks=1 still enforces min.insync.replicas=2 on the broker before replying to the producer, so RF=3 + min.insync.replicas=2 + acks=1 matches acks=all durability at lower latency|||acks=1 vẫn buộc broker kiểm đủ min.insync.replicas=2 trước khi trả ACK cho producer, nên RF=3 + min.insync.replicas=2 + acks=1 bền y hệt acks=all mà độ trễ thấp hơn",
              "The production standard is RF=3 + min.insync.replicas=1 + acks=all because acks=all always waits for all 3 replicas regardless of how many brokers remain inside ISR|||Chuẩn production là RF=3 + min.insync.replicas=1 + acks=all vì acks=all lúc nào cũng đợi đủ cả 3 bản sao bất kể trong tập ISR thực tế còn mấy broker đang sống"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: with RF=3 and min.insync.replicas=3, losing or simply restarting 1 broker shrinks ISR to 2 (< 3), so every acks=all write fails with NOT_ENOUGH_REPLICAS and rolling upgrades cause downtime. Meanwhile, min.insync.replicas ONLY takes effect when the producer uses acks=all — with acks=1, the leader replies as soon as it appends locally, so a leader crash before follower fetch permanently loses ACKed records. Combining RF=3 + min.insync.replicas=2 + acks=all survives 1 broker outage with zero lost ACKed data and safely refuses writes if 2 brokers fail. C and D are the two most common interview traps around acks and min.insync.replicas.|||A đúng: với RF=3 và min.insync.replicas=3, chỉ cần mất hoặc khởi động lại 1 broker để vá lỗi là ISR tụt còn 2 (< 3), mọi lượt ghi acks=all lập tức bị từ chối với NOT_ENOUGH_REPLICAS khiến nâng cấp cuốn chiếu gây downtime. Trong khi đó, min.insync.replicas CHỈ có tác dụng khi producer đặt acks=all — với acks=1, leader trả ACK ngay khi ghi xong cục bộ, nên nếu leader chết trước khi follower kịp chép thì bản ghi đã ACK mất vĩnh viễn. Bộ ba RF=3 + min.insync.replicas=2 + acks=all chịu được 1 broker sập với 0 mất dữ liệu đã ACK và tự chặn ghi an toàn khi sập 2 broker. C và D là hai bẫy phỏng vấn phổ biến nhất về acks và min.insync.replicas."
          },
          {
            "question": "On partition 0 (Replicas: [B1, B2, B3]) of a financial ledger topic, B3 fell behind at LEO = 6 and was dropped from ISR. Suddenly a fault crashes the broker processes (or drops network access) on BOTH in-sync brokers B1 and B2 while their OS and disks remain intact (each holding committed offsets up to LEO = 10, HW = 10), leaving only out-of-sync B3 reachable. Compare Kafka 4.x's default unclean.leader.election.enable=false against changing it to true.|||Trên partition 0 (Replicas: [B1, B2, B3]) của một topic sổ cái tài chính, B3 bị tụt hậu ở LEO = 6 và đã bị gạch khỏi ISR. Đột ngột sự cố làm sập tiến trình broker (hoặc mất kết nối mạng) trên CẢ HAI máy đồng bộ B1 và B2 trong khi hệ điều hành và đĩa vẫn còn nguyên (cả hai đang giữ dữ liệu đã commit tới LEO = 10, HW = 10), chỉ còn duy nhất B3 tụt hậu liên lạc được. So sánh mặc định unclean.leader.election.enable=false của Kafka 4.x với việc đổi sang true.",
            "options": [
              "With false, Kafka reconstructs missing offsets 6..9 on B3 from __consumer_offsets so B3 immediately takes over leadership with zero data loss and zero downtime|||Với false, Kafka khôi phục các offset 6..9 bị thiếu lên B3 từ __consumer_offsets để B3 lên làm leader ngay lập tức mà không mất dữ liệu hay gián đoạn dịch vụ",
              "With true, B3 serves from LEO = 6 temporarily, and when B2 comes back online, B3 copies offsets 6..9 from B2 and merges them with new writes without data loss|||Với true, B3 tạm phục vụ từ LEO = 6, và khi B2 sống lại, B3 sẽ chép ngược offset 6..9 từ B2 rồi gộp với các bản ghi mới nên không mất dữ liệu đã commit",
              "Kafka 4.x defaults to true to guarantee 100% uptime; setting it to false only restricts consumers using auto.offset.reset=earliest and still elects B3 as leader|||Kafka 4.x mặc định bật true để bảo đảm 100% uptime; đổi sang false chỉ giới hạn các consumer dùng auto.offset.reset=earliest chứ vẫn bầu B3 lên làm leader",
              "Default false keeps partition 0 offline until B1 or B2 recovers (0 data loss); true elects B3 at LEO = 6, permanently losing 6..9 and forcing B2 to truncate its log|||Mặc định false để partition 0 tạm ngưng chờ B1 hoặc B2 hồi phục (0 mất tin); bật true bầu B3 ở LEO = 6 làm mất vĩnh viễn 6..9 và ép B2 cắt bỏ log khi quay về"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: when the entire ISR is unavailable, Kafka faces the classic Durability vs Availability trade-off. Kafka 4.x defaults to unclean.leader.election.enable=false so partition 0 waits offline for an ex-ISR broker (B1 or B2) to recover — with their OS and disks intact, committed offsets up to 9 are preserved (0 data loss) instead of being silently erased. Enabling unclean election promotes lagging B3 (LEO = 6): offsets 6..9 vanish forever, returning B2 must truncate its own log down to 6 to match the new leader, and consumers that already committed offset 8 or 10 end up out-of-range beyond the new LEO. B is the most tempting misconception — Kafka followers never merge divergent logs; they always truncate to follow the current leader.|||D đúng: khi toàn bộ tập ISR không thể phục vụ, Kafka đối mặt đánh đổi kinh điển giữa Độ bền (Durability) và Tính sẵn sàng (Availability). Kafka 4.x mặc định đặt unclean.leader.election.enable=false để partition 0 tạm ngưng phục vụ chờ một broker từng ở trong ISR (B1 hoặc B2) hồi phục — vì hệ điều hành và đĩa của chúng còn nguyên, dữ liệu đã commit tới offset 9 được giữ trọn (0 mất tin) thay vì bị âm thầm xoá mất. Bật true sẽ bầu B3 tụt hậu (LEO = 6): offset 6..9 mất vĩnh viễn, B2 khi quay về bị ép cắt bỏ phần log của chính mình về 6 để khớp leader mới, còn consumer từng commit offset 8 hay 10 bị lệch vượt quá LEO mới. B là hiểu nhầm hấp dẫn nhất — follower Kafka không bao giờ trộn hai nhánh log lệch nhau mà luôn cắt bỏ log để đi theo leader hiện hành."
          },
          {
            "question": "An engineer inspects a broker disk and proposes three changes for a 3-partition, replication.factor=3 topic on Kafka 4.4.0: (1) shrink segment.bytes to 1 MiB so expired events clear faster, (2) force broker fsync() after every single message so nothing sits only in OS Page Cache, and (3) set retention.bytes=10 GiB assuming the entire topic can never exceed 10 GiB across the cluster. Which assessment is completely accurate?|||Một kỹ sư kiểm tra đĩa broker và đề xuất ba thay đổi cho một topic có 3 partition, replication.factor=3 trên Kafka 4.4.0: (1) hạ segment.bytes xuống 1 MiB để tin hết hạn được xoá nhanh hơn, (2) ép broker gọi fsync() sau từng bản ghi lẻ để không có gì chỉ nằm trong OS Page Cache, và (3) đặt retention.bytes=10 GiB vì tin rằng cả topic trên toàn cụm sẽ không bao giờ vượt quá 10 GiB. Nhận định nào hoàn toàn chính xác?",
            "options": [
              "Only (3) is wrong — shrinking segment.bytes to 1 MiB accelerates sparse .index lookups, and per-message fsync() is Kafka's recommended production partner to acks=all|||Chỉ (3) sai — hạ segment.bytes xuống 1 MiB giúp tra cứu chỉ mục thưa .index nhanh hơn, còn ép fsync() sau mỗi bản ghi là cặp đôi khuyến nghị đi cùng acks=all",
              "Only (2) is wrong — retention.bytes=10 GiB is a strict cluster-wide cap across all partitions and replicas, and 1 MiB segments reduce open file descriptor usage|||Chỉ (2) sai — retention.bytes=10 GiB đúng là trần tổng trên toàn cụm cho mọi partition và bản sao, còn cắt segment 1 MiB giúp giảm số tệp mở trên mỗi broker",
              "All three are wrong — 1 MiB segments explode open files/mmap, per-record fsync() ruins throughput (use ISR instead), and retention.bytes is per partition (~90 GiB cluster)|||Cả ba đều sai — segment 1 MiB làm bùng tệp mở/mmap, ép fsync() từng tin phá nát thông lượng (dùng ISR thay thế), còn retention.bytes tính theo mỗi partition (~90 GiB cụm)",
              "Only (1) is wrong — retention.bytes caps the whole topic per broker, and Kafka deletes expired records in place inside the active .log file right after each fsync()|||Chỉ (1) sai — retention.bytes giới hạn tổng cả topic trên mỗi broker, và Kafka xoá từng bản ghi hết hạn tại chỗ ngay trong tệp .log đang ghi sau mỗi lần fsync()"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) every segment creates companion files (.log, .index, .timeindex) and mmap mappings, so shrinking segment.bytes to 1 MiB (the Kafka 4.x minimum under KIP-1030 — still 1,024x smaller than the 1 GiB default) multiplies segment count by 1,024x and exhausts OS file descriptors and mmap limits; (2) Kafka intentionally avoids per-message fsync() to preserve sequential write throughput, relying on ISR replication across distinct brokers/racks for durability; (3) retention.bytes is a PER-PARTITION limit (and Kafka deletes only whole closed segments in O(1) via unlink()), so 10 GiB x 3 partitions x RF=3 allows ~90 GiB across the cluster plus the active segment. B is a very common production trap — misreading retention.bytes as topic-wide has caused unexpected disk-full outages.|||C đúng: (1) mỗi segment sinh thêm nhiều tệp đi kèm (.log, .index, .timeindex) và ánh xạ mmap, nên hạ segment.bytes xuống 1 MiB (ngưỡng tối thiểu của Kafka 4.x theo KIP-1030 — vẫn nhỏ hơn mặc định 1 GiB tới 1.024 lần) sẽ nhân số segment lên gấp 1.024 lần và làm cạn giới hạn file descriptor cùng mmap của OS; (2) Kafka cố ý tránh ép fsync() từng bản ghi để giữ thông lượng ghi lô tuần tự, thay vào đó bảo vệ độ bền bằng nhân bản ISR qua nhiều broker/rack; (3) retention.bytes là giới hạn cho MỖI PARTITION (và Kafka chỉ xoá nguyên segment đã đóng trong O(1) bằng unlink()), nên 10 GiB x 3 partition x RF=3 tương đương khoảng 90 GiB toàn cụm cộng thêm phần dư active segment. B là bẫy production rất hay gặp — tưởng nhầm retention.bytes tính cho cả topic dễ dẫn tới tràn đĩa bất ngờ."
          },
          {
            "question": "A dedicated Kafka broker host has 32 GiB of RAM. An ops teammate sets -Xmx24g on the broker JVM (\"more Java heap means a faster broker\"), leaving only ~6–8 GiB for the OS. Under traffic, real-time consumers suffer frequent disk reads and the broker hits long GC pauses that trigger ISR shrink. Why did -Xmx24g backfire, and how do Page Cache and Zero-Copy behave when heap is kept small (~4–6 GiB)?|||Một máy chủ chạy riêng Kafka broker có 32 GiB RAM. Một đồng nghiệp vận hành cấp -Xmx24g cho JVM của broker (\"cấp nhiều heap Java thì broker chạy nhanh hơn\"), chỉ chừa khoảng 6–8 GiB cho hệ điều hành. Khi có tải, các consumer bám sát liên tục bị đọc chậm từ đĩa còn broker gặp các đợt dừng hình GC dài gây co ISR. Vì sao -Xmx24g phản tác dụng, và Page Cache cùng Zero-Copy hoạt động thế nào khi giữ JVM Heap gọn (~4–6 GiB)?",
            "options": [
              "-Xmx24g was still too small because Kafka caches every active segment as Java objects in JVM Heap; raise -Xmx to 30 GiB and turn off OS Page Cache to stop double caching|||-Xmx24g vẫn quá nhỏ vì Kafka đệm mọi segment đang ghi thành đối tượng Java trong JVM Heap; hãy tăng -Xmx lên 30 GiB và tắt OS Page Cache để tránh cache trùng",
              "-Xmx24g starves OS Page Cache and triggers long GC pauses; a small heap (~4–6 GiB) keeps Page Cache large and warm so Zero-Copy (sendfile) skips JVM copies (unless TLS is on)|||-Xmx24g làm cạn OS Page Cache và sinh dừng GC dài; heap gọn (~4–6 GiB) giữ Page Cache lớn và ấm để Zero-Copy (sendfile) bỏ qua chép JVM (trừ khi bật TLS)",
              "Zero-Copy (sendfile) only works when the whole active partition fits in JVM Heap (-Xmx), and enabling TLS speeds up transferTo() by encrypting inside the .index file|||Zero-Copy (sendfile) chỉ chạy khi cả active partition nằm gọn trong JVM Heap (-Xmx), còn bật TLS làm transferTo() nhanh hơn vì mã hoá ngay bên trong tệp .index",
              "OS Page Cache is wiped every time the broker JVM restarts, so -Xmx24g protects hot records during rolling upgrades; slow reads happened because cleanup.policy defaults to compact|||OS Page Cache bị xoá sạch mỗi khi JVM broker khởi động lại nên cần -Xmx24g giữ tin nóng lúc nâng cấp cuốn chiếu; đọc chậm xảy ra vì cleanup.policy mặc định là compact"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Kafka stores almost no message payload cache in JVM Heap; instead, it lets the Linux OS Page Cache hold hot segments in RAM. Giving 24 GiB to -Xmx starves Page Cache (causing disk I/O for live consumers) and creates massive GC pauses that can make followers miss fetch windows and shrink ISR. Keeping JVM Heap modest (~4–6 GiB is a common production guideline on 32–64 GiB hosts) maximizes Page Cache (which stays warm even when the broker process restarts) and pairs with Zero-Copy (FileChannel.transferTo() / sendfile) to send bytes from Page Cache straight to the NIC without copying into user-space JVM buffers — remembering that enabling TLS in Apache Kafka disables zero-copy and adds broker CPU overhead. A is the most tempting trap for developers used to tuning standard Java web apps.|||B đúng: Kafka hầu như không đệm nội dung bản ghi trong JVM Heap mà giao cho Linux OS Page Cache giữ các segment nóng trong RAM. Cấp 24 GiB cho -Xmx làm cạn Page Cache (ép consumer bám sát phải đọc đĩa) đồng thời gây dừng hình GC dài khiến follower dễ hụt nhịp kéo và bị gạch khỏi ISR. Giữ JVM Heap gọn (~4–6 GiB là mức khuyến nghị phổ biến trên máy 32–64 GiB RAM) giúp tối đa hoá Page Cache (vẫn giữ ấm ngay cả khi tiến trình JVM broker khởi động lại) và kết hợp với Zero-Copy (FileChannel.transferTo() / sendfile) đẩy thẳng byte từ Page Cache ra card mạng mà không chép qua JVM — nhớ lưu ý bật TLS trong Apache Kafka làm mất zero-copy nên cần tính thêm CPU cho broker. A là bẫy dễ mắc nhất với lập trình viên quen tinh chỉnh app web Java thông thường."
          }
        ]
      },
    },
  ],
};
