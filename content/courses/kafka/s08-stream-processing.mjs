/**
 * kafka — Chapter 8 — Stream processing / Chương 8 — Xử lý luồng
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kafka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 8 — Stream processing|||Chương 8 — Xử lý luồng",
  description: "Tính toán liên tục trên dòng sự kiện.",
  lessons: [
    {
      title: "8.1 — Kafka Streams basics|||8.1 — Kafka Streams cơ bản",
      slug: "kafka-8-1-kafka-streams",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu Kafka Streams là thư viện xử lý luồng nhúng ngay trong ứng dụng: phân biệt KStream vs KTable, Topology, Stream Task, Repartition, phép toán stateless/stateful, RocksDB State Store, Changelog Topic và Exactly-Once v2 qua 3 mô phỏng chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.1 · Stream processing</span>
<h2>Kafka Streams turns your application into a continuous stream processor — without standing up a separate cluster</h2>
<p class="lead">Across Chapters 1–7, you moved events into Kafka (Producers, Connect Source, Debezium CDC, Outbox) and pushed them out to databases, search indexes, and caches (Consumers, Connect Sinks). Now Chapter 8 unlocks the middle layer: <strong>computing continuously on event streams as they arrive</strong> — filtering bad records, enriching bookings, and maintaining live room counts in real time. Instead of deploying a whole separate computing cluster, <strong>Kafka Streams</strong> (introduced in Apache Kafka 0.10) is an official Java library you drop straight into your microservice. In this lesson you will master <strong>KStream vs KTable</strong>, <strong>Topology &amp; Repartitioning</strong>, and <strong>Stateless vs Stateful operations</strong> (local RocksDB State Stores, compacted Changelog Topics, and one-line <code>exactly_once_v2</code>) through three runnable Node.js simulations.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">Java Core 6.2 — Java Stream API internals</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot 2.1 — Stream API</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">System Design 2.3 — Stateless app servers behind a load balancer</a>: you already know chained pipeline operators like <code>filter</code>/<code>map</code> on finite in-memory Java collections, and why web app servers are usually kept stateless behind a load balancer. <strong>We will not repeat those fundamentals here</strong> — instead, this lesson focuses on how Kafka Streams processes <em>unbounded</em> event streams across partitions, and why stateful stream processors intentionally keep local disk state backed by Kafka changelog topics.</p></div>

<p><em>Scope boundary:</em> time windows (tumbling, hopping, session), windowed aggregations, and stream-table joins are covered next in <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a>; SQL on streams with ksqlDB and distributed cluster engines like Apache Flink appear in <a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Lesson 8.3</a> (and will be covered in depth in <a href="/courses/data-engineering/learn?lessonSlug=dataeng-10-3-cong-cu">Data Engineering 10.3</a> and <a href="/courses/spark-lakehouse/learn?lessonSlug=spark-lh-4-1-mo-hinh">Spark &amp; Lakehouse 4.1</a>); Event Sourcing and CQRS boundaries appear in <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Lesson 8.4</a>.</p>

<h3>1. Why Kafka Streams exists: a stream-processing library embedded right inside your app</h3>
<p>Suppose LabFlow's management dashboard wants a live view: <em>"Right now, how many confirmed bookings does each lab room have, and which rooms are currently occupied?"</em> You already know two tools from earlier chapters, and neither fits cleanly:</p>
<ul>
  <li><strong>Kafka Connect (<a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a>)</strong> is a courier moving data between Kafka and external systems (PostgreSQL, Elasticsearch, S3). Its Single Message Transforms (SMTs) are strictly stateless, one-record-at-a-time edits — Connect cannot count bookings across records or join two topics.</li>
  <li><strong>A hand-written Consumer + Producer loop (<a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Chapters 3</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">4</a>)</strong> works for simple stateless forwarding, but the moment you need stateful counting, you end up reinventing a distributed database: Where do you store the running counts? What happens when a consumer crashes and loses RAM/disk? How do you repartition when the key changes? How do you wrap local state + output topic + input offset inside one atomic transaction?</li>
</ul>

<p><strong>Everyday analogy:</strong> Think of a standalone cluster engine like Apache Flink or Spark as <strong>hiring an external industrial processing factory</strong> — hugely powerful for massive workloads, but you must deploy, monitor, and pay for a whole separate fleet of coordinator and worker nodes. <strong>Kafka Streams</strong> is like <strong>putting a modular assembly workbench right inside your own workshop</strong>: it is just a regular library JAR (<code>org.apache.kafka:kafka-streams</code>) packaged inside your Java or Spring Boot app. To scale out, you do not learn a new cluster manager — you simply start a second or third copy of your app with the exact same <code>application.id</code>, and Kafka's Consumer Group protocol (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>) automatically divides the partitions among your running instances.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Your Microservice Process</span><span class="lz-v">A normal Java / Spring Boot container deployed on Docker or Kubernetes — no separate stream-processing cluster required.</span></div>
  <div class="lz-layer"><span class="lz-k">KafkaStreams Client &amp; Threads</span><span class="lz-v">Spawns <code>num.stream.threads</code> worker threads, each running an embedded Kafka Consumer + Producer under the hood under group <code>application.id</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Stream Tasks (per Sub-topology)</span><span class="lz-v">Parallel execution units executing your <strong>Topology</strong> (DAG of source, transform, aggregation, and sink nodes); each Sub-topology spawns one task per input partition.</span></div>
  <div class="lz-layer"><span class="lz-k">Local State Store (RocksDB)</span><span class="lz-v">Embedded key-value store on local disk (<code>state.dir</code>) for microsecond stateful lookups without hammering PostgreSQL or Redis over the network.</span></div>
  <div class="lz-layer"><span class="lz-k">Kafka Broker (Topics &amp; Logs)</span><span class="lz-v">Holds input topics, output topics, compacted <code>-changelog</code> topics (State Store backup), and <code>-repartition</code> topics (key reshuffling).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Raw Consumer + Producer</th>
      <th>Kafka Connect (Ch.7)</th>
      <th>Kafka Streams (Ch.8)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Primary job</strong></td>
      <td>Custom business side effects (call APIs, send email, write custom DB logic)</td>
      <td>Copy data between Kafka and external systems (DB, ES, S3) via JSON config</td>
      <td>Continuous Kafka &rarr; Kafka transformation, aggregation, and enrichment</td>
    </tr>
    <tr>
      <td><strong>Stateful counting / joins</strong></td>
      <td>You must build state storage, crash recovery, and repartitioning yourself</td>
      <td>Not supported (SMTs are strictly stateless per single record)</td>
      <td>Built-in: RocksDB State Store + Changelog Topic + Repartition Topic</td>
    </tr>
    <tr>
      <td><strong>Exactly-Once (Kafka &rarr; Kafka)</strong></td>
      <td>Manual transactional producer + <code>sendOffsetsToTransaction()</code> + seek on abort</td>
      <td>Depends on connector plugin and destination support</td>
      <td>One config line: <code>processing.guarantee=exactly_once_v2</code></td>
    </tr>
    <tr>
      <td><strong>Deployment model</strong></td>
      <td>Embedded inside your app (Node.js, Java, Go, Python…)</td>
      <td>Separate Connect Worker cluster + REST API (port 8083)</td>
      <td>Embedded library inside your JVM app (Java / Spring Boot / Kotlin / Scala)</td>
    </tr>
  </tbody>
</table>

<p><strong>How does the LabFlow management dashboard actually read the live counts?</strong> Because Kafka Streams only reads and writes Kafka topics plus its own local State Store, teams expose results to a UI via one of two standard paths:</p>
<ul>
  <li><strong>Path 1 — Output topic &rarr; Consumer / WebSocket (most common &amp; decoupled):</strong> Kafka Streams publishes every count update to an output topic such as <code>labflow.room.counts</code> (<code>key = roomId</code>, <code>value = count</code>). A lightweight backend consumer (configured with <code>isolation.level=read_committed</code> when EOS is enabled) reads <code>labflow.room.counts</code>, upserts into Redis/PostgreSQL, or pushes live events over WebSocket/SSE straight to the browser. <em>Concrete example:</em> <code>labflow.bookings</code> &rarr; Kafka Streams <code>count()</code> &rarr; <code>labflow.room.counts</code> (emits <code>LAB-A101 &rarr; 5</code>) &rarr; Node.js/Spring WebSocket gateway &rarr; dashboard updates room <code>LAB-A101</code> to <code>5</code> in milliseconds without ever querying the Streams service directly.</li>
  <li><strong>Path 2 — Interactive Queries (read directly from local State Store):</strong> You expose an HTTP/gRPC endpoint inside the Kafka Streams app and call <code>KafkaStreams#store(...)</code> to read RocksDB directly. Because state is split by partition across multiple instances, you must configure <code>application.server</code> (each node's <code>host:port</code>), check which instance owns a key via metadata lookup, and forward an internal RPC call whenever the key lives on a peer instance.</li>
</ul>

<div class="callout warn"><p><strong>Important note for Node.js developers:</strong> Official Apache Kafka Streams is a <strong>JVM library</strong> (Java, Kotlin, Scala) — there is no official Apache Kafka Streams runtime for Node.js. If your team mainly writes Node.js/TypeScript (like Express/NestJS services in <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>), you still have three real-world options: (1) write thin stateless pipes in Node.js with KafkaJS / <code>@confluentinc/kafka-javascript</code>; (2) run a focused Spring Boot / Java Kafka Streams microservice for heavy stateful stream math while your API stays in Node.js (very common in polyglot companies); or (3) offload SQL stream queries to ksqlDB or Flink (<a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Lesson 8.3</a>). Knowing how Kafka Streams works makes you valuable in both Java and Node.js backend interviews.</p></div>

<h3>2. KStream vs KTable (and GlobalKTable): Stream–Table Duality — events versus current state</h3>
<p>The single most important mental shift in Kafka Streams is realizing that <strong>a stream and a table are two views of the exact same data</strong> — known as <strong>Stream–Table Duality</strong>. Even though both read from ordinary Kafka topics (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a>), they interpret the exact same key-value records completely differently:</p>
<ul>
  <li><strong>KStream (Event Stream — <code>INSERT</code>-only):</strong> Think of a <strong>bank transaction statement</strong> or LabFlow's <strong>booking logbook</strong>. Every record is an independent, immutable fact: <code>(LAB-A101, 60 min)</code> followed by <code>(LAB-A101, 120 min)</code> means two separate bookings totaling 180 minutes. Later records with the same key NEVER erase earlier ones.</li>
  <li><strong>KTable (Changelog Table — <code>UPSERT</code> + <code>DELETE</code>):</strong> Think of your <strong>current bank balance</strong> or LabFlow's <strong>live room-status board</strong>. Every record with key <code>LAB-A101</code> overwrites (upserts) the previous value for <code>LAB-A101</code>. And a record with <code>key = LAB-C303, value = null</code> — the <strong>Tombstone</strong> you mastered in <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a> — acts as a <code>DELETE</code>, removing <code>LAB-C303</code> from the table! Because a table needs the latest value for every active key even after months, its backing topic should use <code>cleanup.policy=compact</code>.</li>
  <li><strong>GlobalKTable (Broadcast Reference Table):</strong> Think of a <strong>small lab room directory booklet photocopied onto every employee's desk</strong>. Whereas a normal <code>KTable</code> is partitioned (each Stream Task holds only its assigned partitions), a <code>GlobalKTable</code> replicates <em>every partition</em> of the source topic into <em>every running application instance</em>. That makes lookups by arbitrary foreign keys easy in joins (<a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a>), at the cost of extra disk/RAM on every node — so reserve <code>GlobalKTable</code> strictly for small, slow-changing reference tables (like 50 lab rooms or 200 equipment categories).</li>
</ul>

<p>How do the two convert into each other? Turning a <strong>Stream &rarr; Table</strong> happens whenever you aggregate events (summing every transaction in a statement gives you the current balance). Turning a <strong>Table &rarr; Stream</strong> happens whenever you emit every row change as a changelog event (calling <code>table.toStream()</code> — the exact mirror image of PostgreSQL Debezium CDC in <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>!).</p>

<table>
  <thead>
    <tr>
      <th>Property</th>
      <th>KStream</th>
      <th>KTable</th>
      <th>GlobalKTable</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Semantic meaning</strong></td>
      <td>Unbounded sequence of facts (<code>INSERT</code>-only)</td>
      <td>Latest state per key (<code>UPSERT</code> / <code>DELETE</code>)</td>
      <td>Full copy of latest state on every instance</td>
    </tr>
    <tr>
      <td><strong>Same key arrives twice</strong></td>
      <td>Both records are kept and processed independently</td>
      <td>New value overwrites old value for that key</td>
      <td>New value overwrites old value on every instance</td>
    </tr>
    <tr>
      <td><strong>Record with <code>value = null</code></strong></td>
      <td>Processed as a normal record with null value</td>
      <td><strong>Tombstone</strong>: deletes the key from the table</td>
      <td><strong>Tombstone</strong>: deletes the key on every instance</td>
    </tr>
    <tr>
      <td><strong>Record with <code>key = null</code></strong></td>
      <td>Allowed and processed normally</td>
      <td>Skipped (a table requires a primary key!)</td>
      <td>Skipped (requires a primary key!)</td>
    </tr>
    <tr>
      <td><strong>Recommended topic cleanup</strong></td>
      <td><code>cleanup.policy=delete</code> (time/size retention)</td>
      <td><code>cleanup.policy=compact</code> (retain latest per key)</td>
      <td><code>cleanup.policy=compact</code> (small reference data)</td>
    </tr>
    <tr>
      <td><strong>LabFlow example</strong></td>
      <td><code>labflow.bookings</code> (every booking click &amp; duration)</td>
      <td><code>labflow.room.status</code> (current status of each room)</td>
      <td><code>labflow.buildings.ref</code> (10 campus building metadata rows)</td>
    </tr>
  </tbody>
</table>

<h4>Demo 1 (pure Node.js simulation): feeding the exact same 9 events into KStream vs KTable</h4>
<p>Run this standalone Node.js simulation. It feeds the exact same 9 LabFlow records from <code>labflow.room.status</code> — including repeated status changes on <code>LAB-A101</code> and <code>LAB-B202</code>, a broken producer record with <code>key = null</code> at offset 6, and a Tombstone <code>(LAB-C303, null)</code> at offset 7 — into both a <code>KStream</code> pipeline and a <code>KTable</code> pipeline:</p>

<pre><code class="language-bash">node chay/kafka-8-1-kafka-streams/01-mo-phong-kstream-vs-ktable.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-8-1-kafka-streams/01-mo-phong-kstream-vs-ktable.mjs</span>
function runAsKTable(records) {
  const table = new Map(); <span class="tok-comment">// key -&gt; latest value (UPSERT/DELETE)</span>
  let upserts = 0, deletes = 0, skippedNullKey = 0;

  for (const r of records) {
    <span class="tok-comment">// In real Kafka Streams, KTable ignores records with key === null</span>
    if (r.key === null) { skippedNullKey++; continue; }
    if (r.value === null) {
      if (table.delete(r.key)) deletes++; <span class="tok-comment">// Tombstone -&gt; DELETE</span>
    } else {
      table.set(r.key, r.value);
      upserts++;
    }
  }
  return { table, upserts, deletes, skippedNullKey };
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] KStream vs KTable trên cùng topic labflow.room.status
Môi trường đo: darwin arm64, Node v22.23.3
Tham số: INCLUDE_TOMBSTONE=true | EXTRA_BOOKING=0 | đầu vào=9 bản ghi

=== 1. Đọc dưới dạng KStream (sao kê sự kiện — INSERT-only) ===
  Tổng bản ghi đã duyệt : 9 (gồm 1 bản ghi key=null, 1 tombstone)
  Lượt đặt OCCUPIED     : 5 lượt (mọi bản ghi OCCUPIED, gồm 1 bản ghi hỏng key=null)
  Tổng phút đặt phòng   : 360 phút (tổng mọi bản ghi, kể cả bản ghi hỏng key=null; bỏ key=null còn 315 phút)
  Nếu dùng KStream đoán "số phòng đang bận": BỊ SAI (5 lượt != thực tế đang bận)

=== 2. Đọc dưới dạng KTable (bảng trạng thái hiện tại — UPSERT + DELETE) ===
  Thao tác trên bảng    : upserts=7 | deletes(tombstone)=1 | bỏ qua key=null=1
  Số phòng còn tồn tại  : 2 phòng (đang bận=2, đang trống=0)
    - LAB-A101: status=OCCUPIED | by=SV03 | minutes=120
    - LAB-B202: status=OCCUPIED | by=SV04 | minutes=45
    - LAB-C303: ĐÃ XOÁ KHỎI BẢNG (nhờ tombstone value=null ở offset 7)
  Nếu dùng KTable cộng "tổng phút đặt lịch sử": BỊ MẤT (165 phút &lt; 360 phút tổng mọi bản ghi / 315 phút hợp lệ vì bản ghi cũ bị ghi đè!)</div>

<p>Read the two halves side by side (measured on the authoring machine: macOS arm64, Node v22.23.3 — output numbers are deterministic here). Choosing the wrong abstraction silently produces plausible-looking garbage: using <code>KStream</code> to answer "how many rooms are busy right now?" gives <strong>5</strong> (counting every historical <code>OCCUPIED</code> record, including 1 malformed <code>key = null</code> record from <code>BAD_PROD</code>), while using <code>KTable</code> to sum total booked minutes gives <strong>165 minutes</strong> instead of <strong>360 minutes</strong> across all records (or <strong>315 valid minutes</strong> after excluding the 45-minute malformed <code>key = null</code> record) because newer updates overwrote older bookings! Notice also that <code>KTable</code> cleanly deleted <code>LAB-C303</code> on the tombstone and skipped the malformed <code>key = null</code> record — and remember that keyed stateful operations like <code>groupByKey().count()</code> on a <code>KStream</code> also skip <code>key = null</code> records automatically.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Keyless records silently drop in <code>KTable</code>, and leaving a source topic on <code>cleanup.policy=delete</code> creates subtle recovery loss.</strong> Two mistakes trip teams up: (1) producing events with <code>key = null</code> to a topic read as a <code>KTable</code> — Kafka Streams silently drops every keyless record because a table cannot store a row without a primary key; (2) leaving the source topic on the default <code>cleanup.policy=delete</code> (7-day retention, <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>). Note the exact mechanism: by default, <code>builder.table()</code> creates its own internal compacted <code>-changelog</code> topic for the store, so a new instance restoring from that changelog does <em>not</em> automatically lose a quiet room like <code>LAB-C303</code>. However, real data loss hits in three common cases: when you enable <code>topology.optimization=reuse.ktable.source.topics</code> (which reuses the source topic itself as the changelog), when reading as a <code>GlobalKTable</code> (which has no separate changelog and always reloads from the source topic), or when you reset or spin up a new <code>application.id</code> from offset 0 after 7 days. Therefore, <code>KTable</code>/<code>GlobalKTable</code> source topics <strong>should use</strong> <code>cleanup.policy=compact</code> (strongly recommended), and producers should always set non-null keys.</p></div>

<h3>3. Topology, Stream Tasks, and Sub-topologies: how Kafka Streams parallelizes work automatically</h3>
<p>Every Kafka Streams application defines a <strong>Topology</strong> — a Directed Acyclic Graph (DAG) describing how data flows from one or more <strong>Source Processors</strong> (reading Kafka topics), through <strong>Stream Processors</strong> (filtering, mapping, grouping, aggregating), to <strong>Sink Processors</strong> (writing output Kafka topics). You usually build it with the high-level <strong>Streams DSL</strong> (<code>StreamsBuilder</code>) — or drop down to the low-level <strong>Processor API</strong> when you need custom scheduled timers or direct State Store control (an advanced API beyond this introductory lesson).</p>

<p><strong>Everyday analogy:</strong> A Topology is the <strong>factory blueprint</strong>; <strong>Stream Tasks</strong> are the <strong>actual assembly lanes</strong> stamped out from that blueprint. Crucially, Kafka Streams creates Stream Tasks <strong>per Sub-topology</strong>, bounded by the input partition count of each Sub-topology (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a>):</p>
<ul>
  <li>For a <strong>single Sub-topology</strong> without repartition (for example, a stateless <code>filter</code>/<code>mapValues</code> pipeline on <code>labflow.bookings</code> with <strong>4 partitions</strong>), Kafka Streams creates <strong>4 Stream Tasks</strong> (<code>0_0</code>, <code>0_1</code>, <code>0_2</code>, <code>0_3</code>). If you run <strong>2 app instances</strong> with <code>num.stream.threads=2</code> each (4 threads total) sharing the same <code>application.id</code>, each thread runs 1 active task. If you spin up a 3rd instance (6 threads total) with <code>num.standby.replicas=0</code>, <strong>2 threads sit idle</strong> — the exact same active-assignment limit as Consumer Groups in <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>! <em>(Important nuance: if you set <code>num.standby.replicas=1</code> in Section 4, those "extra" threads are not idle at all — they run warm standby tasks for faster failover!)</em></li>
  <li>For a <strong>2-Sub-topology</strong> pipeline with a 4-partition repartition topic (like <code>selectKey()</code> + <code>count()</code> below), Kafka Streams creates tasks for <em>both</em> Sub-topologies: <strong>4 + 4 = 8 active Stream Tasks</strong> (<code>0_0..0_3</code> for Sub-topology 0 and <code>1_0..1_3</code> for Sub-topology 1), so up to <strong>8 StreamThreads</strong> can stay busy in parallel!</li>
</ul>

<p>Now comes the subtle part that trips up real production services: <strong>Sub-topologies and Internal Repartition Topics</strong>. Suppose <code>labflow.bookings</code> arrives keyed by <code>bookingId</code> (<code>BK-101</code>, <code>BK-102</code>…), so bookings for the same room <code>LAB-A101</code> are scattered across all 4 partitions. Now you want to count confirmed bookings <em>per <code>roomId</code></em>:</p>
<ol>
  <li>First you <code>filter</code> only <code>CONFIRMED</code> bookings (stateless — stays in the same task).</li>
  <li>Next you call <code>selectKey((bookingId, booking) -&gt; booking.roomId)</code> to switch the key from <code>bookingId</code> to <code>roomId</code>.</li>
  <li>Finally you call <code>groupByKey().count()</code> (stateful aggregation by key).</li>
</ol>
<p>If Task <code>0_0</code> and Task <code>0_3</code> both counted <code>LAB-A101</code> locally without talking to each other, you would get broken split counts! So Kafka Streams automatically slices your Topology into <strong>two Sub-topologies</strong> connected by a hidden <strong>Internal Repartition Topic</strong> (<code>&lt;application.id&gt;-&lt;name&gt;-repartition</code>). Sub-topology 0 writes the re-keyed records to the repartition topic (so Kafka hashes every <code>LAB-A101</code> to the exact same partition); Sub-topology 1 reads that repartition topic and counts each room accurately inside a single task!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Sub-topology 0</span><span class="lz-t">Source + Filter + SelectKey</span><span class="lz-d">Reads <code>labflow.bookings</code> (key=<code>bookingId</code>), drops <code>CANCELLED</code>, switches key to <code>roomId</code> (4 tasks: <code>0_0..0_3</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Internal Topic</span><span class="lz-t">Repartition Topic</span><span class="lz-d"><code>labflow-room-stats-v1-by-room-repartition</code> hashes by new key <code>roomId</code> so all records for <code>LAB-A101</code> land on one partition.</span></div>
  <div class="lz-step"><span class="lz-k">Sub-topology 1</span><span class="lz-t">GroupByKey + Count (Stateful)</span><span class="lz-d">4 more tasks (<code>1_0..1_3</code>); one task owns <code>LAB-A101</code> exclusively, updating RocksDB + <code>labflow-room-stats-v1-room-confirmed-counts-store-changelog</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Sink Node</span><span class="lz-t">Output Topic</span><span class="lz-d">Emits updated counts to <code>labflow.room.counts</code> for downstream dashboards and alerts.</span></div>
</div>

<h4>Demo 2 (pure Node.js simulation): proving split-brain wrong counts without Repartition vs exact counts with 2 Sub-topologies</h4>
<p>Note: this simulation uses a simple deterministic hash function in Node.js to illustrate the partitioning property (same key &rarr; same partition while partition count is fixed); real Java Kafka clients use <code>murmur2</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>), so the exact partition numbers on a live Kafka broker will differ, while the guarantee that identical keys land on the same partition is identical. Section 1 of the script illustrates task assignment for a <strong>single Sub-topology</strong> (e.g., stateless <code>filter</code>/<code>mapValues</code>, 4 tasks <code>0_0..0_3</code>), while Section 3 shows the full 2-Sub-topology repartition pipeline (<code>4 + 4 = 8</code> tasks).</p>

<pre><code class="language-bash">node chay/kafka-8-1-kafka-streams/02-mo-phong-topology-repartition.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-8-1-kafka-streams/02-mo-phong-topology-repartition.mjs</span>
<span class="tok-comment">// Sub-topology 0: Source -&gt; filter(CONFIRMED) -&gt; selectKey(roomId) -&gt; Sink(repartition)</span>
for (let p = 0; p &lt; PARTITIONS; p++) {
  for (const r of sourceTopic[p]) {
    if (r.value.status !== 'CONFIRMED') continue;
    const newKey = r.value.roomId;
    const destP = simpleHashPartition(newKey, PARTITIONS);
    repartitionTopic[destP].push({ key: newKey, value: r.value });
    repartitionWrites++;
  }
}
<span class="tok-comment">// Sub-topology 1: Source(repartition) -&gt; groupByKey().count()</span>
for (let p = 0; p &lt; PARTITIONS; p++) {
  const taskStore = new Map();
  for (const r of repartitionTopic[p]) {
    taskStore.set(r.key, (taskStore.get(r.key) ?? 0) + 1);
  }
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Topology, Stream Task và Repartition Topic
Môi trường đo: darwin arm64, Node v22.23.3
Cấu hình: topic=labflow.bookings (4 partition) | instances=2 | num.stream.threads=2

=== 1. Chia Stream Task — Topology 1 Sub-topology không repartition (VD: filter/mapValues; application.id=labflow-room-stats-v1) ===
  Số Stream Task (Sub-topology 0): 4 (0_0 .. 0_3; nếu thêm Sub-topology 1 sau repartition thì tổng là 4+4=8 task)
  Tổng StreamThread              : 4 (2 instance x 2 thread) -&gt; hoạt động=4 | ngồi chơi=0
  Task 0_0 -&gt; instance-1/thread-1 | 2 bản ghi: [BK-104:LAB-A101(OK), BK-108:LAB-B202(CANC)]
  Task 0_1 -&gt; instance-1/thread-2 | 3 bản ghi: [BK-103:LAB-A101(CANC), BK-107:LAB-A101(OK), BK-110:LAB-C303(OK)]
  Task 0_2 -&gt; instance-2/thread-1 | 3 bản ghi: [BK-102:LAB-B202(OK), BK-106:LAB-B202(OK), BK-111:LAB-A101(OK)]
  Task 0_3 -&gt; instance-2/thread-2 | 4 bản ghi: [BK-101:LAB-A101(OK), BK-105:LAB-C303(OK), BK-109:LAB-A101(OK), BK-112:LAB-B202(OK)]

=== 2. Kịch bản A (SAI): đổi key sang roomId rồi đếm cục bộ mà KHÔNG Repartition ===
  LAB-A101: bị xé ra 4 bản đếm mâu thuẫn -&gt; [p0=1, p1=1, p2=1, p3=2]
  LAB-B202: bị xé ra 2 bản đếm mâu thuẫn -&gt; [p2=2, p3=1]
  LAB-C303: bị xé ra 2 bản đếm mâu thuẫn -&gt; [p1=1, p3=1]
  Kết luận Kịch bản A: tổng CONFIRMED=10 | số phòng bị đếm vỡ mảnh=3 (SAI!)

=== 3. Kịch bản B (ĐÚNG — Kafka Streams 2 Sub-topology): tự tạo Internal Repartition Topic ===
  Sub-topology 0 -&gt; ghi 10 bản ghi sang topic nội bộ labflow-room-stats-v1-by-room-repartition
  Tổng Stream Task (2 Sub-topology): 4 (0_0..0_3) + 4 (1_0..1_3) = 8 task
  LAB-A101 -&gt; gom về duy nhất Task 1_2 | tổng CONFIRMED=5
  LAB-B202 -&gt; gom về duy nhất Task 1_1 | tổng CONFIRMED=3
  LAB-C303 -&gt; gom về duy nhất Task 1_0 | tổng CONFIRMED=2
  Kết luận Kịch bản B: số phòng vỡ mảnh=0 | chính xác 100% | chi phí mạng thêm=10 bản ghi repartition

=== 4. Bẫy hiệu năng: dùng map() thay vì mapValues() khi KHÔNG đổi key ===
  mapValues() + groupByKey().count() : 1 Sub-topology | repartitionWrites=0
  map() trả cùng key + groupByKey()  : 2 Sub-topology | repartitionWrites=10 (tốn mạng &amp; đĩa vô ích!)</div>

<p>Look closely at Scenario A vs B: without repartitioning, all 3 rooms split into conflicting partial counts across partitions (<code>LAB-A101</code> produces four contradictory counts: 1, 1, 1, and 2!). With Kafka Streams' 2 Sub-topologies, every room lands on a single exclusive task (<code>LAB-A101=5</code>, <code>LAB-B202=3</code>, <code>LAB-C303=2</code>, 0 split rooms), creating 8 Stream Tasks in total (<code>0_0..0_3</code> + <code>1_0..1_3</code>) at the explicit cost of 10 extra writes through the repartition topic.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>map()</code> instead of <code>mapValues()</code> when you did NOT actually change the key.</strong> Even if your lambda writes <code>.map((k, v) -&gt; KeyValue.pair(k, transform(v)))</code> returning the exact same key <code>k</code>, Kafka Streams cannot statically prove the key stayed unchanged — so it marks the stream as <em>repartition-required</em>! The very next <code>groupByKey().count()</code> or join creates an unnecessary internal repartition topic, doubling network traffic, broker disk I/O, and end-to-end latency. Rule of thumb: <strong>always prefer <code>mapValues()</code> and <code>flatMapValues()</code></strong> unless you genuinely intend to change the partition key — and verify your graph with <code>topology.describe()</code> before shipping.</p></div>

<h3>4. Stateless vs Stateful operations: local State Stores, Changelog topics, and crash recovery</h3>
<p>Every operator in a Kafka Streams Topology falls into one of two worlds:</p>
<ul>
  <li><strong>Stateless operations</strong> (<code>filter</code>, <code>filterNot</code>, <code>mapValues</code>, <code>flatMapValues</code>, <code>map</code>, <code>selectKey</code>, <code>split</code>/<code>branch</code>, <code>peek</code>): think of a <strong>gate security guard checking each pass card individually</strong>. The guard only inspects the card currently in hand — no memory of past cards is needed. If the guard restarts, nothing is forgotten.</li>
  <li><strong>Stateful operations</strong> (<code>count</code>, <code>aggregate</code>, <code>reduce</code>, and <code>join</code> — covered deeply in <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a>): think of a <strong>warehouse clerk summing cumulative room fees</strong>. To add 70,000 VND to <code>LAB-A101</code>, the clerk must remember the running total so far. Calling PostgreSQL or Redis over the network for every single event at 50,000 events/sec would choke the pipeline — so Kafka Streams keeps a <strong>Local State Store</strong> (embedded <strong>RocksDB</strong> by default, stored on local disk inside <code>state.dir</code>) right next to each Stream Task for microsecond reads and writes.</li>
</ul>

<p>Immediately ask the critical engineering question: <strong>"What if the container crashes and loses its local disk?!"</strong></p>
<p>This is where Kafka Streams' architecture shines. Every mutation written to a local RocksDB State Store is simultaneously logged to an internal <strong>Changelog Topic</strong> on the Kafka broker (<code>&lt;application.id&gt;-&lt;store-name&gt;-changelog</code>, automatically created with <code>cleanup.policy=compact</code> as you learned in <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>). When a container dies and another instance takes over its partition during rebalance (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>), the new instance replays the compacted changelog topic to rebuild RocksDB locally before resuming normal processing!</p>

<p>Two production configurations turn that recovery from "acceptable" to "rock-solid":</p>
<ol>
  <li><strong><code>num.standby.replicas=1</code> (Warm Standby Replicas):</strong> Replaying a 20 GB changelog topic from scratch on a cold container can take minutes of downtime. Setting <code>num.standby.replicas=1</code> tells Kafka Streams to maintain a shadow copy of each State Store continuously tailing the changelog on a second instance. If the active instance dies, the standby already holds warm state and takes over in seconds! Notice the resource nuance: extra instances/threads that look "idle" for active partitions actually receive these standby tasks — so adding an extra instance is not always wasted, though standby tasks still consume RAM, local RocksDB disk space, and broker read bandwidth.</li>
  <li><strong><code>processing.guarantee=exactly_once_v2</code> (EOS v2):</strong> Under default <code>at_least_once</code>, if a task updates its State Store and writes to the changelog topic right BEFORE crashing — before committing the input offset — the restarted task restores that changelog entry and then <em>replays</em> the uncommitted input record, <strong>double-counting it</strong>! Enabling <code>exactly_once_v2</code> wraps all three writes (output topic, changelog topic, and input consumer offset via <a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a> Kafka Transactions) inside a single atomic transaction, while internal changelog restores use <code>read_committed</code> so aborted writes are ignored. <strong>Crucial downstream requirement:</strong> blocking duplicates end-to-end only holds if every downstream consumer reading the output topic (<code>labflow.room.counts</code>) ALSO sets <code>isolation.level=read_committed</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>) — because Kafka consumers default to <code>read_uncommitted</code> and will otherwise still read aborted transaction records!</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Read &amp; Update Local RocksDB Store</div><div class="lz-nsub">Task processes <code>(LAB-A101, 70000)</code> and updates its local embedded State Store on <code>state.dir</code> in microseconds.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Replicate to Compacted Changelog Topic</div><div class="lz-nsub">Simultaneously appends the new key-value state to <code>&lt;app-id&gt;-&lt;store&gt;-changelog</code> inside the same Kafka Transaction (under <code>exactly_once_v2</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Instance Crashes &amp; Loses Local Disk</div><div class="lz-nsub">Uncommitted transaction is aborted; <code>read_committed</code> hides the partial changelog write so no half-applied update leaks.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Warm Standby Failover &amp; Exact Resume</div><div class="lz-nsub">Standby replica (<code>num.standby.replicas=1</code>) already has committed state ready (zero cold replay) and resumes cleanly from committed offset.</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Aspect</th>
      <th>Stateless operations</th>
      <th>Stateful operations</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Examples in Streams DSL</strong></td>
      <td><code>filter</code>, <code>mapValues</code>, <code>flatMapValues</code>, <code>selectKey</code>, <code>split</code></td>
      <td><code>count</code>, <code>aggregate</code>, <code>reduce</code>, <code>join</code>, windowed ops (8.2)</td>
    </tr>
    <tr>
      <td><strong>Local disk (RocksDB)</strong></td>
      <td>None</td>
      <td>Required (<code>state.dir</code>) — grows with unique keys</td>
    </tr>
    <tr>
      <td><strong>Internal Changelog Topic</strong></td>
      <td>None</td>
      <td>Created automatically (<code>cleanup.policy=compact</code>)</td>
    </tr>
    <tr>
      <td><strong>Crash / Rebalance recovery</strong></td>
      <td>Instant (just resume from committed offset)</td>
      <td>Must restore State Store from changelog (or switch to warm standby)</td>
    </tr>
    <tr>
      <td><strong>Double-count risk on crash</strong></td>
      <td>Duplicate output record under <code>at_least_once</code></td>
      <td>Corrupted running sum/count unless <code>exactly_once_v2</code> is enabled!</td>
    </tr>
  </tbody>
</table>

<h4>Demo 3 (pure Node.js simulation with real local disk files): proving lost state, double-counting under at-least-once, and zero-error recovery under EOS v2 + Standby</h4>
<p>This script writes real local state and changelog files inside <code>tmp/kafka-8-1-kafka-streams/</code> (cleaned up automatically in <code>finally</code>), processes 10 LabFlow room-fee events totaling <code>LAB-A101 = 300,000đ</code> and <code>LAB-B202 = 200,000đ</code>, and injects a hard crash + local disk wipe right after event #6 (before the input offset commits):</p>

<pre><code class="language-bash">node chay/kafka-8-1-kafka-streams/03-mo-phong-stateful-store-changelog-eos.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-8-1-kafka-streams/03-mo-phong-stateful-store-changelog-eos.mjs</span>
if (useChangelog) {
  <span class="tok-comment">// Under EOS v2, the changelog record at crash point stays uncommitted (aborted)</span>
  const entry = { key: ev.key, total: nextTotal, committed: !eosV2 || !isCrashPoint };
  changelog.push(entry);
  fs.appendFileSync(changelogFile, JSON.stringify(entry) + '&#92;n', 'utf8');
  if (standbyReplicas &gt; 0 &amp;&amp; entry.committed) standbyStore.set(entry.key, entry.total);
}
if (isCrashPoint) {
  fs.rmSync(storeFile, { force: true }); <span class="tok-comment">// wipe local disk before input offset commits</span>
  localStore = new Map();
  break;
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Stateful State Store, Changelog Topic &amp; Exactly-Once v2
Môi trường đo: darwin arm64, Node v22.23.3
Tham số: CRASH_AFTER=6 | STANDBY_REPLICAS=1 | tổng đầu vào=10 sự kiện
Đáp án chuẩn : LAB-A101=300000đ | LAB-B202=200000đ

=== Kịch bản A (SAI): Chỉ giữ State Store đĩa cục bộ, KHÔNG có Changelog Topic ===
  Kết quả cuối : LAB-A101=140000đ | LAB-B202=120000đ | saiLệch=-240000đ (MẤT TRẠNG THÁI trước lúc sập!)
  Chi tiết     : committedOffset=10/10 | replay=1 | restoreĐọcChangelog=0

=== Kịch bản B (AT_LEAST_ONCE): Có Changelog Topic, không Transaction (EOS tắt) ===
  Kết quả cuối : LAB-A101=370000đ | LAB-B202=200000đ | saiLệch=+70000đ (CỘNG TRÙNG bản ghi lúc sập!)
  Chi tiết     : committedOffset=10/10 | replay=1 | restoreĐọcChangelog=6 (nguội)

=== Kịch bản C (ĐÚNG): processing.guarantee=exactly_once_v2 + num.standby.replicas=1 ===
  Kết quả cuối : LAB-A101=300000đ | LAB-B202=200000đ | saiLệch=0đ (CHÍNH XÁC TUYỆT ĐỐI!)
  Chi tiết     : committedOffset=10/10 | replay=1 | restoreĐọcChangelog=0 (bản sao ấm)</div>

<p>Compare the three failure outcomes right in the numbers: without a changelog (A), wiping local disk silently destroys <strong>240,000đ</strong> of prior state; with a changelog under <code>at_least_once</code> (B), the aborted 70,000đ event gets counted twice (<strong>+70,000đ</strong> error) and requires reading all 6 changelog records cold; with <code>exactly_once_v2</code> + <code>num.standby.replicas=1</code> (C), the error drops to <strong>0đ</strong> and cold changelog reads drop from 6 to <strong>0</strong> because the standby replica already held the committed state warm!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Leaving <code>state.dir</code> on ephemeral container storage (<code>/tmp/kafka-streams</code>) with <code>num.standby.replicas=0</code>.</strong> Inside Docker or Kubernetes, every rolling deployment destroys the container's <code>/tmp</code> directory. If your stateful Kafka Streams service holds a 15 GB RocksDB State Store and you have neither a persistent volume (<code>state.dir</code>) nor standby replicas, every single deploy forces every new container to stream 15 GB from the changelog topic over the network before processing a single new event — stalling consumer lag for minutes and hammering your Kafka brokers! Mount persistent storage for <code>state.dir</code> (StatefulSet in Kubernetes, which you will learn in <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">Kubernetes 5.2</a>) and set <code>num.standby.replicas=1</code>.</p></div>

<h3>5. Real Kafka Streams code on Apache Kafka 4.x (Java &amp; Spring Boot) — plus what Node.js teams do</h3>
<p><em>(The code blocks below are not executed on the authoring machine — running them requires a live Kafka broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> plus Maven/Gradle dependencies for <code>org.apache.kafka:kafka-streams</code> / <code>spring-kafka</code> or npm <code>kafkajs</code>; the exact stream/table, repartition, and EOS behaviors were already verified in Demos 1–3 above.)</em></p>

<h4>5.1 Pure Java Kafka Streams DSL (Apache Kafka 4.x)</h4>
<p>Before reading the code, one quick term: <strong><code>Serdes</code></strong> (Serializer/Deserializer) is simply the converter between raw Kafka bytes and Java objects for each record's key and value (bundling the serializer and deserializer from Chapters 2–3 into one pair). Notice three production habits baked right into this Topology: (1) explicit names via <code>Named.as(...)</code>, <code>Repartitioned.with(...).withName(...)</code>, and <code>Materialized.as(...)</code> so internal topic names never shift unpredictably on refactor; (2) printing <code>topology.describe()</code> at startup to inspect every Sub-topology; and (3) enabling <code>EXACTLY_ONCE_V2</code> + <code>num.standby.replicas=1</code> + a clean shutdown hook.</p>

<pre><code class="language-java"><span class="tok-comment">// Requires dependency: org.apache.kafka:kafka-streams (Apache Kafka 4.x)</span>
import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.streams.*;
import org.apache.kafka.streams.kstream.*;
import java.time.Duration;
import java.util.Properties;

public class LabflowRoomStatsApp {
  public static void main(String[] args) {
    Properties props = new Properties();
    props.put(StreamsConfig.APPLICATION_ID_CONFIG, "labflow-room-stats-v1");
    props.put(StreamsConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
    props.put(StreamsConfig.DEFAULT_KEY_SERDE_CLASS_CONFIG, Serdes.StringSerde.class);
    props.put(StreamsConfig.DEFAULT_VALUE_SERDE_CLASS_CONFIG, Serdes.StringSerde.class);
    props.put(StreamsConfig.PROCESSING_GUARANTEE_CONFIG, StreamsConfig.EXACTLY_ONCE_V2);
    props.put(StreamsConfig.NUM_STREAM_THREADS_CONFIG, 2);
    props.put(StreamsConfig.NUM_STANDBY_REPLICAS_CONFIG, 1);
    props.put(StreamsConfig.STATE_DIR_CONFIG, "/var/lib/labflow/kafka-streams");

    StreamsBuilder builder = new StreamsBuilder();

    <span class="tok-comment">// 1. Read booking events as KStream (Consumed sets key/value Serdes + source node name)</span>
    KStream&lt;String, String&gt; bookings = builder.stream(
        "labflow.bookings",
        Consumed.with(Serdes.String(), Serdes.String()).withName("source-bookings"));

    <span class="tok-comment">// 2. Stateless filter -&gt; key change -&gt; explicit Repartition -&gt; Stateful KTable count</span>
    KTable&lt;String, Long&gt; confirmedPerRoom = bookings
        .filter((bookingId, val) -&gt; val != null &amp;&amp; val.startsWith("CONFIRMED:"),
            Named.as("filter-confirmed"))
        .selectKey((bookingId, val) -&gt; val.split(":")[1],
            Named.as("rekey-to-room-id"))
        <span class="tok-comment">// .repartition() (Kafka &gt;= 2.6) only pins the internal topic name/partitions (does NOT repartition twice!).</span>
        <span class="tok-comment">// Omit it and groupByKey() still auto-creates a repartition topic, but with an auto-generated KSTREAM-... name.</span>
        .repartition(Repartitioned.with(Serdes.String(), Serdes.String()).withName("by-room"))
        <span class="tok-comment">// Grouped sets Serdes for grouping; Materialized pins the RocksDB store &amp; changelog topic name</span>
        .groupByKey(Grouped.with(Serdes.String(), Serdes.String()))
        .count(Materialized.as("room-confirmed-counts-store"));

    <span class="tok-comment">// 3. Convert KTable changelog back to KStream; Produced sets output Serdes (String key, Long count)</span>
    confirmedPerRoom.toStream(Named.as("table-to-stream"))
        .to("labflow.room.counts",
            Produced.with(Serdes.String(), Serdes.Long()).withName("sink-room-counts"));

    Topology topology = builder.build();
    System.out.println(topology.describe()); <span class="tok-comment">// Always inspect Sub-topologies!</span>

    KafkaStreams streams = new KafkaStreams(topology, props);
    Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; streams.close(Duration.ofSeconds(10))));
    streams.start();
  }
}</code></pre>

<p>Notice how the helper classes keep serialization and naming explicit: <code>Consumed</code> configures Serdes when reading the source topic, <code>Repartitioned</code> pins the internal repartition topic name to <code>labflow-room-stats-v1-by-room-repartition</code> (without causing a second repartition!), <code>Grouped</code> sets Serdes for <code>groupByKey()</code>, <code>Materialized</code> pins the local RocksDB store and its compacted changelog topic <code>labflow-room-stats-v1-room-confirmed-counts-store-changelog</code>, and <code>Produced</code> sets output Serdes (<code>String</code> key, <code>Long</code> count). When you run that app on your own machine, <code>topology.describe()</code> prints every <code>Sub-topology: 0</code> and <code>Sub-topology: 1</code>, letting you verify immediately that no accidental repartition snuck in!</p>

<div class="callout warn"><p><strong>Why does <code>count().toStream()</code> look delayed or skip numbers in a live demo?</strong> Kafka Streams enables an in-memory <strong>Record Cache</strong> (<code>statestore.cache.max.bytes</code>, default <strong>10 MB</strong>) that buffers and <strong>coalesces updates for the same key</strong> until the cache fills or <code>commit.interval.ms</code> fires (default <strong>30,000 ms</strong> under <code>at_least_once</code>, and <strong>100 ms</strong> under <code>exactly_once_v2</code>). So if 5 bookings for <code>LAB-A101</code> arrive rapidly, <code>toStream()</code> may emit a single jump straight to <code>5</code> (or wait up to 30 seconds under <code>at_least_once</code>) instead of emitting <code>1, 2, 3, 4, 5</code> — totally normal behavior designed to cut broker I/O, and one of the top surprises when demoing to your manager!</p></div>

<h4>5.2 Spring Boot integration (<code>spring-kafka</code> + <code>@EnableKafkaStreams</code>)</h4>
<p>If your backend already uses Spring Boot (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>), you do not even manage <code>KafkaStreams</code> lifecycle hooks manually — Spring Boot binds <code>StreamsBuilder</code> automatically via <code>@EnableKafkaStreams</code>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># application.yml (Spring Boot + spring-kafka + org.apache.kafka:kafka-streams)</span>
spring:
  kafka:
    streams:
      application-id: labflow-room-stats-v1
      bootstrap-servers: localhost:9092
      state-dir: /var/lib/labflow/kafka-streams
      properties:
        processing.guarantee: exactly_once_v2
        num.stream.threads: 2
        num.standby.replicas: 1
        default.key.serde: org.apache.kafka.common.serialization.Serdes&#36;StringSerde
        default.value.serde: org.apache.kafka.common.serialization.Serdes&#36;StringSerde</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Spring Boot configuration class</span>
@Configuration
@EnableKafkaStreams
public class LabflowStreamsTopologyConfig {

  @Bean
  public KStream&lt;String, String&gt; confirmedRoomCountsTopology(StreamsBuilder builder) {
    KStream&lt;String, String&gt; stream = builder.stream("labflow.bookings");
    stream
        .filter((k, v) -&gt; v != null &amp;&amp; v.startsWith("CONFIRMED:"), Named.as("filter-confirmed"))
        .selectKey((k, v) -&gt; v.split(":")[1], Named.as("rekey-room"))
        .repartition(Repartitioned.with(Serdes.String(), Serdes.String()).withName("by-room"))
        .groupByKey(Grouped.with(Serdes.String(), Serdes.String()))
        .count(Materialized.as("room-confirmed-counts-store"))
        .toStream()
        .to("labflow.room.counts", Produced.with(Serdes.String(), Serdes.Long()));
    return stream;
  }
}</code></pre>

<h4>5.3 What Node.js / TypeScript teams write instead (stateless pipe in KafkaJS)</h4>
<p>Because Apache Kafka Streams is JVM-only, a Node.js team (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a> — check maintenance activity of <code>kafkajs</code> on GitHub/npm or evaluate <code>@confluentinc/kafka-javascript</code> before picking for production) uses a lean Consumer &rarr; Producer worker for <em>stateless</em> filter/transform pipelines, and delegates heavy stateful windowing/joins to a Spring Boot Kafka Streams service or ksqlDB/Flink (<a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Lesson 8.3</a>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Stateless filter + value-enrichment pipe in Node.js (KafkaJS — not executed without broker)</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-node-filter', brokers: ['localhost:9092'] });
const consumer = kafka.consumer({ groupId: 'labflow-confirmed-router-v1' });
<span class="tok-comment">// KafkaJS docs pair idempotent: true with maxInFlightRequests: 1</span>
const producer = kafka.producer({ idempotent: true, maxInFlightRequests: 1 });

export async function startStatelessPipe() {
  await Promise.all([consumer.connect(), producer.connect()]);
  await consumer.subscribe({ topic: 'labflow.bookings', fromBeginning: false });

  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ topic, partition, message }) =&gt; {
      const raw = message.value?.toString('utf8');
      if (raw) {
        const ev = JSON.parse(raw) as { roomId: string; status: string; user: string };
        if (ev.status === 'CONFIRMED') { <span class="tok-comment">// stateless filter</span>
          <span class="tok-comment">// Re-key to roomId and forward to next topic (at-least-once unless transactional)</span>
          await producer.send({
            topic: 'labflow.bookings.confirmed',
            acks: -1,
            messages: [{ key: ev.roomId, value: JSON.stringify({ ...ev, routedAt: Date.now() }) }],
          });
        }
      }
      <span class="tok-comment">// Commit offset on EVERY branch (even filtered/empty records); otherwise tail lag stalls!</span>
      await consumer.commitOffsets([{
        topic, partition, offset: String(Number(message.offset) + 1),
      }]);
    },
  });
}</code></pre>

<p>One more gem worth knowing for Java/Spring teams (connecting back to <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>): the <code>kafka-streams-test-utils</code> artifact ships <strong><code>TopologyTestDriver</code></strong>, which lets you pump mock input records straight into your <code>Topology</code>, inspect output topics and RocksDB State Stores, and run hundreds of unit tests in milliseconds with zero Docker containers — reserving Testcontainers for end-to-end serialization and broker tests.</p>

<h3>6. "What if…", production reality from Cloudflare &amp; cuongthai.com, and the attacker's angle</h3>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">What if 1?</span><span class="lz-t">You rename a processor or add a node under the same <code>application.id</code>?</span><span class="lz-d">Auto-generated store/repartition topic names shift (e.g. <code>KSTREAM-AGGREGATE-STATE-STORE-0000000003</code>), causing topology incompatibility or lost state! Always pin names with <code>Named.as()</code> / <code>Materialized.as()</code>, or roll out a brand-new <code>application.id</code> for breaking topology edits.</span></div>
  <div class="lz-step"><span class="lz-k">What if 2?</span><span class="lz-t">You increase partitions on an input topic while Kafka Streams is live?</span><span class="lz-d">Keys hash to different partitions than before, scattering keys away from their existing State Stores and breaking joins (see <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a>)! Never alter partition counts in place for stateful topologies; migrate cleanly to a new topic + new <code>application.id</code>.</span></div>
  <div class="lz-step"><span class="lz-k">What if 3?</span><span class="lz-t">One hot room key dominates 70% of traffic?</span><span class="lz-d">All events for that key hit one partition &rarr; one Stream Task &rarr; one instance's CPU and RocksDB disk (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>). Monitor per-partition skew and per-instance <code>state.dir</code> disk usage, or shard the key with a two-stage aggregation.</span></div>
  <div class="lz-step"><span class="lz-k">What if 4?</span><span class="lz-t">You call an external HTTP API (send email / VNPay) inside <code>mapValues()</code>?</span><span class="lz-d">Slow HTTP calls block the <code>StreamThread</code>, blow past <code>max.poll.interval.ms</code> (default 300,000 ms), trigger rebalance storms (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>), AND break <code>exactly_once_v2</code> because EOS never spans external APIs! Emit to an output topic and let an idempotent consumer handle external side effects.</span></div>
</div>

<h4>Production evidence from Cloudflare</h4>
<ul>
  <li><strong>Strict topic contracts first (Cloudflare, 19/07/2022):</strong> In <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (operating Kafka since 2014 across 14 clusters and ~330 nodes), Cloudflare enforces <strong>one Protobuf message schema per topic</strong> on its Messagebus cluster. Stream processors like Kafka Streams rely heavily on strongly typed key/value Serdes — without strict topic schemas (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>), one rogue producer change breaks deserialization across every downstream topology.</li>
  <li><strong>Stuck consumers look "healthy" to naive probes (Cloudflare, 24/01/2023):</strong> In <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare showed that Kubernetes liveness checks inspecting only TCP broker connectivity failed to detect stuck consumers — so they switched to monitoring whether committed offsets/lag actually advance. Because Kafka Streams wraps Kafka consumers inside its <code>StreamThread</code>s, applying the same lesson means monitoring both consumer lag AND <code>KafkaStreams.State</code> (<code>RUNNING</code> vs stuck <code>REBALANCING</code> / <code>ERROR</code>).</li>
</ul>

<div class="note-ct"><p><strong>Real lesson from cuongthai.com:</strong> <code>cuongthai.com</code> runs on a single 6 GB RAM VPS (Cloudflare &rarr; nginx &rarr; Docker Compose: Next.js, Express + TypeScript, PostgreSQL, Redis, Cloudflare R2). On <strong>18/08/2026</strong>, a deployment aborted with <code>no space left on device</code> when VPS free disk dropped to 1.8 GB during a Next.js build (and Docker build cache had previously ballooned to 7.6 GB on the same disk as PostgreSQL); earlier, running parallel Docker builds directly on the VPS triggered OOM kills (<code>exit 137</code>). That hardware reality teaches two lessons for Kafka Streams: (1) <strong>never run a stateful RocksDB Kafka Streams service without isolated persistent disk, disk alerts, and off-heap RAM headroom</strong> (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>); and (2) a small single-VPS web app does <strong>not</strong> need Kafka Streams — SQL queries and Redis are far cheaper and simpler until you truly process high-throughput multi-service event streams.</p></div>

<div class="callout danger"><p><strong>Attacker's angle (two hypothetical scenarios — not attributed to any real company):</strong></p>
<ol>
  <li><strong>Unbounded Key-Space Exhaustion ("State Store Bomb"):</strong> Suppose an attacker floods a public API that publishes events keyed by unvalidated user input (e.g., millions of random fake <code>deviceId</code> or <code>sessionId</code> UUIDs) into a topic feeding a stateful <code>KTable</code> / <code>count()</code> without window expiration. Every new unique key allocates a permanent entry in RocksDB AND in the compacted <code>-changelog</code> topic! Disk usage on both the app containers (<code>state.dir</code>) and Kafka brokers climbs until every instance crashes with <code>no space left on device</code>. <em>Defense:</em> strictly validate and rate-limit keys at API ingress (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2</a>), never build an unbounded non-windowed <code>KTable</code> over untrusted high-cardinality keys (use windowed stores with retention in <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a>), and alert on RocksDB disk growth.</li>
  <li><strong>Poison-Pill Deserialization &amp; Forged Tombstone Wipe:</strong> If a compromised or misconfigured producer has write access to a <code>KTable</code> source topic, it can either send malformed JSON/Avro bytes — hitting Kafka Streams' default <code>LogAndFailExceptionHandler</code>, which immediately stops the <code>StreamThread</code> — or publish forged Tombstone records (<code>key = "LAB-A101", value = null</code>) that silently erase active room/account state across every downstream topology! <em>Defense:</em> lock down topic <code>WRITE</code> ACLs per service principal (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), enforce Schema Registry validation (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>), configure <code>deserialization.exception.handler</code> (note: the old <code>default.deserialization.exception.handler</code> name was deprecated in Kafka 4.0 under KIP-1056) with a custom handler or Kafka Streams' built-in DLQ support (KIP-1034) plus metrics instead of blind crash loops, and audit tombstone producers.</li>
</ol></div>

<h3>How companies do this in production</h3>
<ol>
  <li><strong>Pin every operator name and commit <code>topology.describe()</code> into Git:</strong> Teams require explicit <code>Named.as()</code>, <code>Materialized.as()</code>, and <code>Repartitioned.as()</code> in code review, and run a CI test asserting the text of <code>topology.describe()</code> against a golden snapshot file so nobody accidentally introduces an unplanned repartition topic or renames a state store.</li>
  <li><strong>Deploy stateful topologies on StatefulSets with persistent volumes + warm standbys:</strong> Pair persistent <code>state.dir</code> storage (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">Kubernetes 5.2</a>), <code>num.standby.replicas=1</code>, and static group membership (<code>group.instance.id</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>) so routine rolling upgrades do not trigger full state-store re-downloads.</li>
  <li><strong>Strict topic ownership &amp; ACL scoping by <code>application.id</code>:</strong> Name the app <code>&lt;domain&gt;-&lt;service&gt;-v1</code> (e.g., <code>labflow-room-stats-v1</code>). Grant that service's Kafka ACL <code>READ</code> on input topics, <code>WRITE</code> on output topics, and <code>ALL</code> strictly on prefix <code>labflow-room-stats-v1-*</code> for its internal changelog and repartition topics (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</li>
  <li><strong>Fast CI with <code>TopologyTestDriver</code> + targeted Testcontainers:</strong> Run business-logic and edge-case tests (tombstones, null keys, repartition counts) in milliseconds using <code>TopologyTestDriver</code> on every PR, and run Testcontainers Kafka tests (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) on merge to verify Serdes and <code>exactly_once_v2</code>.</li>
  <li><strong>Stream-specific monitoring &amp; UncaughtExceptionHandler runbooks:</strong> Track consumer lag (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>), <code>KafkaStreams.State</code>, RocksDB disk size, and restore duration. Always register <code>setUncaughtExceptionHandler</code> explicitly (deciding between <code>REPLACE_THREAD</code>, <code>SHUTDOWN_CLIENT</code>, or <code>SHUTDOWN_APPLICATION</code>) and document the reset procedure (<code>kafka-streams-application-reset.sh</code> — only on controlled maintenance windows!).</li>
  <li><strong>Know when to stay on Kafka Streams vs move up:</strong> For microservice-scoped stream transformations in Java/Spring Boot, Kafka Streams is unbeatable in operational simplicity; when analysts need ad-hoc streaming SQL or you run multi-terabyte state across huge clusters, evaluate ksqlDB or Apache Flink (<a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Lesson 8.3</a>).</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher:</strong> <em>What is the difference between a <code>KStream</code> and a <code>KTable</code>, and what happens when a record with <code>value = null</code> enters each one?</em>
    <ul>
      <li><strong>Model answer:</strong> A <code>KStream</code> is an append-only stream of immutable events (<code>INSERT</code>-only), so duplicate keys are all kept and processed; a <code>KTable</code> is a changelog table representing the latest state per key (<code>UPSERT</code>), so a new record overwrites the previous value for that key. A <code>value = null</code> record in a <code>KTable</code> acts as a Tombstone that deletes the key from the table, whereas in a <code>KStream</code> it is just a normal event with a null payload.</li>
      <li><strong>Follow-up "why?":</strong> <em>Why should a <code>KTable</code>'s source topic use <code>cleanup.policy=compact</code> instead of the default <code>delete</code>?</em> (By default <code>builder.table()</code> backs its store with an internal compacted changelog, so <code>compact</code> on the source topic is <em>recommended</em> rather than strictly mandatory — yet crucial so quiet keys do not expire after 7 days when <code>topology.optimization=reuse.ktable.source.topics</code> is enabled, for <code>GlobalKTable</code> which always reloads from the source topic, or when resetting / starting a new <code>application.id</code> from offset 0.)</li>
      <li><strong>Common mistake:</strong> Saying "KTable stores data in PostgreSQL" — no, it is backed by a Kafka topic and cached locally in an embedded State Store (RocksDB).</li>
    </ul>
  </li>
  <li><strong>Junior (0–1 year):</strong> <em>How is Kafka Streams different from Kafka Connect, and why not just write a raw Kafka Consumer + Producer loop?</em>
    <ul>
      <li><strong>Model answer:</strong> Kafka Connect copies data between Kafka and external systems (DB, Elasticsearch, S3) with stateless SMTs; Kafka Streams runs Kafka &rarr; Kafka computations inside your application process. Compared to a hand-written Consumer + Producer loop, Kafka Streams automatically manages Stream Tasks per partition, local RocksDB State Stores, compacted Changelog recovery, automatic Repartition topics on key changes, and one-line <code>exactly_once_v2</code>.</li>
      <li><strong>Follow-up "why?":</strong> <em>If my backend is Node.js, can I import Apache Kafka Streams directly?</em> (No, official Kafka Streams is a JVM library; a Node.js team either writes thin stateless pipes in Node.js, adds a small Java/Spring Streams microservice for stateful workloads, or uses ksqlDB/Flink.)</li>
      <li><strong>Common mistake:</strong> Thinking Kafka Streams requires deploying a separate master/worker cluster like Spark or Flink — it is just a library inside your app instances.</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 years):</strong> <em>Why is calling <code>map()</code> before <code>groupByKey().count()</code> much more expensive than <code>mapValues()</code> — and if a container's local disk is wiped, does RocksDB state get lost?</em>
    <ul>
      <li><strong>Model answer:</strong> <code>map()</code> is marked as a key-changing operator even if you return the original key, forcing Kafka Streams to split the Topology into two Sub-topologies and write every record through an internal Repartition Topic (extra network + broker disk I/O + latency); <code>mapValues()</code> guarantees the key is untouched so no repartition happens. As for local disk loss: RocksDB state is NOT permanently lost because every state update is replicated to an internal compacted Changelog Topic on Kafka; the replacement task replays that changelog to rebuild its State Store.</li>
      <li><strong>Follow-up "why?":</strong> <em>For a topology without repartition (1 Sub-topology), what happens if you scale your app from 4 to 8 instances when the input topic has only 4 partitions?</em> (4 instances sit idle for active tasks because a single Sub-topology only creates 4 active Stream Tasks — though with <code>num.standby.replicas=1</code>, extra instances can run warm standby tasks; and if the topology splits into 2 Sub-topologies via repartition, it has 4 + 4 = 8 active tasks so all 8 instances can work!)</li>
      <li><strong>Common mistake:</strong> Believing <code>selectKey()</code> alone immediately creates a repartition topic — Kafka Streams only triggers repartitioning lazily when a subsequent stateful operation (<code>groupByKey</code>, <code>aggregate</code>, <code>join</code>) requires key co-location!</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years):</strong> <em>How does <code>processing.guarantee=exactly_once_v2</code> work in Kafka Streams, where does that guarantee stop, and how do you avoid long downtime during rolling deploys of a 20 GB stateful Streams app?</em>
    <ul>
      <li><strong>Model answer:</strong> <code>exactly_once_v2</code> uses Kafka Transactions (KIP-447) to commit output topic writes, State Store changelog writes, and input consumer offsets atomically in one transaction, while restores and downstream consumers configured with <code>isolation.level=read_committed</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>) ignore aborted writes — preventing double-counting end-to-end (forgetting <code>read_committed</code> on downstream consumers still exposes aborted records!). That guarantee stops strictly at Kafka's boundary (Kafka &rarr; Kafka): any external HTTP call or database write inside a processor is NOT transactional and must instead be moved to an output topic + idempotent sink/consumer. To avoid multi-minute restore downtime during rolling deploys, mount persistent volumes for <code>state.dir</code> (e.g., Kubernetes StatefulSet), enable <code>num.standby.replicas=1</code> for warm failover, pin operator names (<code>Materialized.as</code>), and tune static membership (<code>group.instance.id</code>).</li>
      <li><strong>Follow-up "why?":</strong> <em>What breaks if someone increases the partition count of an input topic for a running stateful Kafka Streams app?</em> (Key-to-partition mapping changes, scattering incoming keys away from their historical RocksDB State Stores and breaking joins — see <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a>; you must migrate via a new topic + new <code>application.id</code>.)</li>
      <li><strong>Common mistake:</strong> Claiming <code>exactly_once_v2</code> guarantees an external email or payment gateway call inside <code>peek()</code>/<code>mapValues()</code> runs exactly once!</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Experiment with Tombstones &amp; extra events in KStream vs KTable:</strong> Run Demo 1 with Tombstone disabled and 1 extra release event on <code>LAB-A101</code>:
      <pre><code class="language-bash">INCLUDE_TOMBSTONE=false EXTRA_BOOKING=1 node chay/kafka-8-1-kafka-streams/01-mo-phong-kstream-vs-ktable.mjs</code></pre>
      Verify that <code>KTable</code> now keeps <strong>3 rooms</strong> (<code>LAB-C303</code> stays alive, <code>LAB-A101</code> flips to <code>AVAILABLE</code> so <code>đang bận=1, đang trống=2</code>), while <code>KTable</code>'s historical minutes drop even further to <strong>45 phút</strong> vs <code>KStream</code>'s sum across all records of <strong>360 phút</strong> (including the 45-minute malformed <code>key=null</code> record; <strong>315 phút</strong> valid).</li>
    <li><strong>Observe idle StreamThreads on a 1-Sub-topology pipeline when over-scaling:</strong> Run Demo 2 with 3 instances &times; 2 threads on a 4-partition topic:
      <pre><code class="language-bash">PARTITIONS=4 INSTANCES=3 THREADS=2 node chay/kafka-8-1-kafka-streams/02-mo-phong-topology-repartition.mjs</code></pre>
      Confirm Section 1 (single Sub-topology without repartition, 4 tasks <code>0_0..0_3</code>, assuming <code>num.standby.replicas=0</code>) prints <code>Tổng StreamThread              : 6 (3 instance x 2 thread) -&gt; hoạt động=4 | ngồi chơi=2</code>, while Section 3 shows that adding Sub-topology 1 after repartition doubles total tasks to <code>4+4=8 task</code> (and with standby replicas enabled, extra instances take standby tasks rather than sitting totally idle).</li>
    <li><strong>Compare Warm Standby vs Cold Changelog Restore:</strong> Run Demo 3 with standby replicas disabled:
      <pre><code class="language-bash">CRASH_AFTER=6 STANDBY_REPLICAS=0 node chay/kafka-8-1-kafka-streams/03-mo-phong-stateful-store-changelog-eos.mjs</code></pre>
      Confirm Scenario C still achieves <strong><code>saiLệch=0đ</code></strong> (thanks to <code>exactly_once_v2</code>), but <code>restoreĐọcChangelog</code> jumps from <code>0 (bản sao ấm)</code> to <code>6 (nguội)</code> — demonstrating the exact trade-off of <code>num.standby.replicas</code>.</li>
    <li><strong>Mini LabFlow Topology design check:</strong> Suppose LabFlow has topic <code>labflow.iot.telemetry</code> (6 partitions, key = <code>sensorId</code>, payload has <code>roomId</code>, <code>tempC</code>, <code>ts</code>). You want two outputs: (a) filter alerts where <code>tempC &gt; 40</code> to <code>labflow.iot.alerts</code> (same key), and (b) count total alert events per <code>roomId</code> into <code>labflow.room.alert-counts</code>. Sketch on paper: which branch is stateless vs stateful, which branch triggers a Repartition Topic, and what is the maximum useful number of active StreamThreads across all instances? <em>(Self-check: branch (a) is stateless, runs in Sub-topology 0 with 6 tasks <code>0_0..0_5</code>, 0 repartition, 0 RocksDB; branch (b) switches key <code>sensorId &rarr; roomId</code> + <code>count()</code> so it is stateful, creating 1 6-partition Repartition Topic + Sub-topology 1 with 6 more tasks <code>1_0..1_5</code> + 1 compacted Changelog Topic + RocksDB store; total tasks across the combined Topology = <strong>6 + 6 = 12 tasks</strong>, so max useful active StreamThreads = <strong>12</strong> — it would be 6 only if branch (a) ran alone without repartition!)</em></li>
  </ol>
  <p><strong>Done when:</strong> All three command variants run cleanly on your machine matching the exact numbers above (<code>3 phòng</code> / <code>45 phút</code>, <code>ngồi chơi=2</code> in 1-Sub-topology Demo 2 Step 1, <code>restoreĐọcChangelog=6</code> with <code>saiLệch=0đ</code>), and you can explain without peeking why <code>mapValues()</code> avoids repartitioning while <code>selectKey() + count()</code> creates a second Sub-topology and doubles the task count.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Kafka Streams</span><span class="v">Official Apache Kafka JVM library (since 0.10) that embeds continuous stream processing inside normal app instances without a separate cluster.</span></div>
  <div class="kv"><span class="k">KStream</span><span class="v">Unbounded append-only event stream (<code>INSERT</code>-only) where every record is an independent fact and duplicate keys never overwrite each other.</span></div>
  <div class="kv"><span class="k">KTable</span><span class="v">Partitioned changelog table (<code>UPSERT</code>/<code>DELETE</code>) holding the latest value per key; a <code>value = null</code> tombstone deletes the key.</span></div>
  <div class="kv"><span class="k">GlobalKTable</span><span class="v">Unpartitioned reference table replicated across every partition onto every running application instance — suited only for small, slow-changing datasets.</span></div>
  <div class="kv"><span class="k">Topology &amp; Sub-topology</span><span class="v">The DAG of source, processor, and sink nodes; split into Sub-topologies whenever a key-changing step feeds a stateful operation via a Repartition Topic.</span></div>
  <div class="kv"><span class="k">Stream Task</span><span class="v">Unit of parallelism assigned to a <code>StreamThread</code>; created per Sub-topology (bounded by its max input partition count) and summed across all Sub-topologies.</span></div>
  <div class="kv"><span class="k">State Store &amp; Changelog Topic</span><span class="v">Local embedded key-value store (RocksDB on <code>state.dir</code>) backed by an internal compacted Kafka topic so stateful tasks recover after crashes.</span></div>
  <div class="kv"><span class="k">Standby Replica</span><span class="v">Warm shadow copy of a State Store (<code>num.standby.replicas</code>) continuously tailing the changelog on another instance to slash failover restore time.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Library, not a cluster:</strong> Kafka Streams runs inside your Java/Spring Boot microservices and scales horizontally via Kafka Consumer Groups (<code>application.id</code>), up to the total number of Stream Tasks across its Sub-topologies (with extra instances able to host warm standby tasks when <code>num.standby.replicas &gt; 0</code>).</li>
  <li><strong>Pick KStream vs KTable deliberately:</strong> use <code>KStream</code> for immutable event history (<code>INSERT</code>-only) and <code>KTable</code> (recommended on a <code>compact</code> topic with non-null keys) for current entity state (<code>UPSERT</code> + tombstone <code>DELETE</code>).</li>
  <li><strong>Watch out for hidden Repartition Topics:</strong> changing a key before a stateful aggregation splits the Topology into two Sub-topologies; always prefer <code>mapValues()</code> over <code>map()</code> when the key stays unchanged, and inspect <code>topology.describe()</code>.</li>
  <li><strong>Stateful = Local RocksDB + Compacted Changelog:</strong> local disk speed comes with crash durability through internal compacted changelog topics; add persistent <code>state.dir</code> storage and <code>num.standby.replicas=1</code> to keep rolling deploys fast.</li>
  <li><strong>One-line EOS for Kafka &rarr; Kafka:</strong> set <code>processing.guarantee=exactly_once_v2</code> to prevent double-counting on crashes, set <code>isolation.level=read_committed</code> on every downstream consumer reading the output topic (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>), and keep external HTTP/DB side effects out of stream processors.</li>
  <li><strong>Next up (<a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a>):</strong> now that you know how Streams, Tables, Tasks, and State Stores work, we will build time windows (tumbling, hopping, session), per-minute counts, and Stream–Table joins!</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Streams — Official Documentation</span><span class="lc-sub">Complete official guide to Streams DSL, Processor API, Architecture, State Stores, Sizing, and Upgrade notes.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka 4.x — Main Documentation &amp; Configuration Reference</span><span class="lc-sub">Authoritative parameter defaults for Kafka Streams configs, brokers, transactions, and topic compaction.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Kafka Streams Tutorials &amp; Patterns</span><span class="lc-sub">Visual walkthroughs of Stream-Table Duality, repartitioning, TopologyTestDriver, and stateful operations.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka — Reference Documentation</span><span class="lc-sub">Official guide to @EnableKafkaStreams, StreamsBuilderFactoryBean, and Spring Boot YAML properties.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (2022) — Processing 1 Trillion Inter-Service Messages</span><span class="lc-sub">Production lessons from 14 Kafka clusters (~330 nodes) and strict single-schema topic discipline.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (2023) — Intelligent Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Why offset/lag progression beats naive connection liveness checks when operating Kafka consumers on Kubernetes.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.1 · Xử lý luồng</span>
<h2>Kafka Streams biến chính ứng dụng của bạn thành bộ xử lý luồng liên tục — mà không cần dựng thêm cụm riêng</h2>
<p class="lead">Suốt Chương 1–7, bạn đã đưa được sự kiện vào Kafka (Producer, Connect Source, Debezium CDC, Outbox) và đẩy sự kiện ra CSDL, công cụ tìm kiếm, bộ đệm (Consumer, Connect Sink). Giờ Chương 8 mở ra tầng ở giữa: <strong>tính toán liên tục ngay trên dòng sự kiện đang chảy tới</strong> — lọc bản ghi hỏng, làm giàu đơn đặt phòng, đếm số lượt mượn phòng theo thời gian thực. Thay vì phải dựng hẳn một cụm máy chủ tính toán riêng, <strong>Kafka Streams</strong> (ra mắt từ Apache Kafka 0.10) là một thư viện Java chính thức nhúng thẳng vào microservice của bạn. Bài này giúp bạn nắm chắc <strong>KStream vs KTable</strong>, <strong>Topology (đồ thị xử lý) &amp; Repartition (chia lại partition)</strong>, và <strong>phép toán Stateless (không trạng thái) vs Stateful (có trạng thái)</strong> (Local State Store dùng RocksDB, Changelog Topic và một dòng cấu hình <code>exactly_once_v2</code>) qua ba mô phỏng Node.js chạy thật.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">Java Core 6.2 — Stream từ bên trong</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot 2.1 — Stream API</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">System Design 2.3 — App server không trạng thái sau load balancer</a>: bạn đã quen chuỗi phép toán <code>filter</code>/<code>map</code> trên tập dữ liệu hữu hạn trong RAM của Java và hiểu vì sao web server thường giữ không trạng thái. <strong>Bài này không giảng lại các nền tảng đó</strong> — mà đi thẳng vào cách Kafka Streams xử lý dòng sự kiện <em>vô hạn</em> trên nhiều partition, và vì sao ứng dụng xử lý luồng có trạng thái lại cố tình giữ State Store trên đĩa cục bộ kèm Changelog Topic trên Kafka.</p></div>

<p><em>Ranh giới phạm vi:</em> cửa sổ thời gian (tumbling, hopping, session), gom nhóm theo phút và join luồng với bảng sẽ học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a>; viết SQL trên luồng với ksqlDB và động cơ cụm riêng như Apache Flink nằm ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Bài 8.3</a> (và sẽ học kỹ hơn ở <a href="/courses/data-engineering/learn?lessonSlug=dataeng-10-3-cong-cu">Data Engineering 10.3</a> cùng <a href="/courses/spark-lakehouse/learn?lessonSlug=spark-lh-4-1-mo-hinh">Spark &amp; Lakehouse 4.1</a>); ranh giới với Event Sourcing và CQRS nằm ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Bài 8.4</a>.</p>

<h3>1. Vì sao có Kafka Streams: thư viện xử lý luồng nằm ngay trong ứng dụng của bạn</h3>
<p>Hãy đặt mình vào bài toán của dự án <strong>LabFlow</strong>: bảng điều khiển quản trị muốn thấy ngay lập tức <em>"Lúc này mỗi phòng lab có bao nhiêu lượt đặt đã xác nhận, và những phòng nào đang bận?"</em>. Bạn đã biết hai công cụ ở các chương trước, nhưng cả hai đều có khoảng hở:</p>
<ul>
  <li><strong>Kafka Connect (<a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a>)</strong> là đội vận chuyển chép dữ liệu giữa Kafka và hệ thống ngoài (PostgreSQL, Elasticsearch, S3). Bộ biến đổi SMT của Connect chỉ xử lý từng bản ghi riêng lẻ không trạng thái — Connect không thể cộng dồn số lượt đặt hay ghép nối (join) hai topic.</li>
  <li><strong>Tự viết vòng lặp Consumer + Producer (<a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Chương 3</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Chương 4</a>)</strong> dùng ổn cho việc chuyển tiếp đơn giản không trạng thái, nhưng hễ cần đếm/cộng dồn có trạng thái là bạn sẽ phải tự chế lại gần như một hệ thống phân tán: lưu số đếm đang chạy ở đâu? Container sập mất RAM/đĩa thì khôi phục sao? Đổi key thì gom bản ghi về cùng partition thế nào? Gói cả cập nhật trạng thái + ghi topic đích + commit offset vào một transaction ra sao?</li>
</ul>

<p><strong>Liên tưởng đời thường:</strong> Dùng một hệ thống cụm xử lý riêng (như Apache Flink hay Spark) giống như <strong>thuê hẳn một nhà máy gia công ở khu công nghiệp khác</strong> — cực mạnh khi dữ liệu khổng lồ, nhưng bạn phải dựng, canh chừng và trả tiền cho cả cụm máy chủ điều phối lẫn máy chủ chạy việc riêng. Còn <strong>Kafka Streams</strong> giống như <strong>đặt một bàn sơ chế lắp ráp ngay trong xưởng ứng dụng của chính bạn</strong>: nó chỉ là một thư viện JAR (<code>org.apache.kafka:kafka-streams</code>) đóng gói cùng app Java hoặc Spring Boot. Muốn tăng tải, bạn không cần học thêm trình quản lý cụm mới — chỉ cần bật thêm bản sao thứ 2, thứ 3 của app dùng chung một <code>application.id</code>, giao thức Consumer Group của Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>) sẽ tự động chia partition cho các thực thể đang chạy.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tiến trình Microservice</span><span class="lz-v">Một container Java / Spring Boot bình thường chạy trên Docker hay Kubernetes — không cần cụm xử lý luồng riêng.</span></div>
  <div class="lz-layer"><span class="lz-k">KafkaStreams &amp; StreamThread</span><span class="lz-v">Tạo ra <code>num.stream.threads</code> luồng làm việc; mỗi luồng ngầm bọc sẵn Consumer + Producer thuộc nhóm <code>application.id</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Stream Task (theo Sub-topology)</span><span class="lz-v">Đơn vị chạy song song thực thi <strong>Topology</strong> (đồ thị gồm nút nguồn, biến đổi, gom nhóm và nút đích); mỗi Sub-topology tạo một task ứng với từng partition đầu vào.</span></div>
  <div class="lz-layer"><span class="lz-k">Local State Store (RocksDB)</span><span class="lz-v">Kho khoá–giá trị nhúng ngay trên đĩa cục bộ (<code>state.dir</code>) để tra cứu trong vài micro-giây mà không gọi PostgreSQL/Redis qua mạng.</span></div>
  <div class="lz-layer"><span class="lz-k">Kafka Broker (Topic &amp; Log)</span><span class="lz-v">Lưu topic nguồn, topic đích, <code>-changelog</code> nén theo khoá (sao lưu State Store) và <code>-repartition</code> (chia lại key).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Tự viết Consumer + Producer</th>
      <th>Kafka Connect (Ch.7)</th>
      <th>Kafka Streams (Ch.8)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Việc làm chính</strong></td>
      <td>Tác dụng phụ nghiệp vụ (gọi API ngoài, gửi mail, ghi CSDL tuỳ biến)</td>
      <td>Chép dữ liệu Kafka &harr; hệ ngoài (DB, ES, S3) bằng cấu hình JSON</td>
      <td>Biến đổi, cộng dồn, làm giàu liên tục từ Kafka &rarr; Kafka</td>
    </tr>
    <tr>
      <td><strong>Đếm / gom nhóm có trạng thái</strong></td>
      <td>Phải tự viết nơi lưu trạng thái, khôi phục khi sập, chia lại key</td>
      <td>Không hỗ trợ (SMT chỉ chạy không trạng thái trên từng bản ghi)</td>
      <td>Có sẵn: RocksDB State Store + Changelog Topic + Repartition Topic</td>
    </tr>
    <tr>
      <td><strong>Exactly-Once (Kafka &rarr; Kafka)</strong></td>
      <td>Tự cấu hình transactional producer + <code>sendOffsetsToTransaction()</code> + seek khi abort</td>
      <td>Tuỳ plugin connector và đích hỗ trợ</td>
      <td>Một dòng cấu hình: <code>processing.guarantee=exactly_once_v2</code></td>
    </tr>
    <tr>
      <td><strong>Cách triển khai</strong></td>
      <td>Chạy trong ứng dụng của bạn (Node.js, Java, Go, Python…)</td>
      <td>Cụm Connect Worker riêng + REST API cổng 8083</td>
      <td>Thư viện nhúng ngay trong app JVM (Java / Spring Boot / Kotlin / Scala)</td>
    </tr>
  </tbody>
</table>

<p><strong>Bảng điều khiển LabFlow đọc kết quả số đếm trực tiếp bằng cách nào?</strong> Vì Kafka Streams chỉ đọc/ghi các topic Kafka và kho State Store cục bộ, ngoài đời thực có hai đường chuẩn để đưa kết quả lên giao diện:</p>
<ul>
  <li><strong>Đường 1 — Topic đầu ra &rarr; Consumer / WebSocket (phổ biến và tách rời nhất):</strong> Kafka Streams ghi mọi cập nhật số đếm ra topic đích như <code>labflow.room.counts</code> (<code>key = roomId</code>, <code>value = count</code>). Một consumer backend gọn nhẹ (nhớ đặt <code>isolation.level=read_committed</code> khi bật EOS) đọc <code>labflow.room.counts</code>, cập nhật vào Redis/PostgreSQL hoặc đẩy thẳng qua WebSocket/SSE lên trình duyệt. <em>Ví dụ cụ thể:</em> <code>labflow.bookings</code> &rarr; Kafka Streams <code>count()</code> &rarr; <code>labflow.room.counts</code> (phát <code>LAB-A101 &rarr; 5</code>) &rarr; cổng WebSocket Node.js/Spring &rarr; màn hình quản trị đổi số phòng <code>LAB-A101</code> thành <code>5</code> trong vài mili-giây mà không cần gọi trực tiếp vào dịch vụ Streams.</li>
  <li><strong>Đường 2 — Interactive Queries (đọc thẳng từ State Store cục bộ):</strong> Mở một API HTTP/gRPC ngay trong ứng dụng Kafka Streams rồi gọi <code>KafkaStreams#store(...)</code> để tra cứu RocksDB trực tiếp. Vì state bị chia theo partition giữa nhiều thực thể, bạn bắt buộc phải cấu hình <code>application.server</code> (địa chỉ <code>host:port</code> của từng máy), tra metadata xem thực thể nào đang giữ key đó, rồi chuyển tiếp lời gọi RPC nội bộ sang máy đồng cấp nếu key nằm ở máy khác.</li>
</ul>

<div class="callout warn"><p><strong>Lưu ý thẳng cho lập trình viên Node.js:</strong> Apache Kafka Streams chính chủ là <strong>thư viện dành cho JVM</strong> (Java, Kotlin, Scala) — KHÔNG có bản Apache Kafka Streams chính thức cho Node.js. Nếu đội của bạn chủ yếu viết Node.js/TypeScript (như các dịch vụ Express/NestJS ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>), ngoài đời thực có ba lối đi phổ biến: (1) các luồng lọc/đổi dạng không trạng thái nhẹ thì tự viết Consumer &rarr; Producer bằng Node.js (KafkaJS hoặc <code>@confluentinc/kafka-javascript</code>); (2) với bài toán đếm/join có trạng thái phức tạp, đội dựng một microservice Spring Boot / Java nhỏ chuyên chạy Kafka Streams cạnh backend Node.js (rất phổ biến ở công ty đa ngôn ngữ); hoặc (3) đẩy sang ksqlDB / Apache Flink (<a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Bài 8.3</a>). Hiểu chắc Kafka Streams giúp bạn ghi điểm trong cả phỏng vấn backend Java lẫn Node.js.</p></div>

<h3>2. KStream vs KTable (và GlobalKTable): hai mặt của cùng một dòng dữ liệu — sự kiện và trạng thái</h3>
<p>Cú chuyển tư duy quan trọng nhất của Kafka Streams là nhìn ra <strong>luồng sự kiện và bảng trạng thái chỉ là hai góc nhìn của cùng một dữ liệu</strong> — gọi là <strong>Stream–Table Duality (Tính đối ngẫu Luồng–Bảng)</strong>. Dù đều đọc từ topic Kafka thông thường (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a>), chúng hiểu cùng một chuỗi bản ghi key–value theo hai cách trái ngược:</p>
<ul>
  <li><strong>KStream (Luồng sự kiện — chỉ <code>INSERT</code>):</strong> Hãy tưởng tượng <strong>bản sao kê giao dịch ngân hàng</strong> hay <strong>sổ ghi từng lượt đặt phòng của LabFlow</strong>. Mỗi bản ghi là một sự kiện độc lập, bất biến: <code>(LAB-A101, 60 phút)</code> rồi sau đó <code>(LAB-A101, 120 phút)</code> là HAI lượt đặt riêng biệt, tổng cộng 180 phút. Bản ghi đến sau cùng key KHÔNG bao giờ xoá bản ghi cũ.</li>
  <li><strong>KTable (Bảng nhật ký thay đổi — <code>UPSERT</code> + <code>DELETE</code>):</strong> Hãy tưởng tượng <strong>bảng số dư hiện tại</strong> hay <strong>bảng trạng thái phòng lab lúc này</strong>. Mỗi bản ghi mới mang key <code>LAB-A101</code> sẽ ghi đè (upsert) giá trị cũ của <code>LAB-A101</code>. Còn bản ghi có <code>key = LAB-C303, value = null</code> — chính là <strong>Tombstone (bản ghi bia mộ)</strong> đã học ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a> — đóng vai lệnh <code>DELETE</code>, gỡ <code>LAB-C303</code> khỏi bảng! Vì bảng cần giữ trạng thái mới nhất của từng khoá kể cả sau nhiều tháng, topic nguồn của <code>KTable</code> nên bật <code>cleanup.policy=compact</code>.</li>
  <li><strong>GlobalKTable (Bảng tham chiếu toàn cục):</strong> Hãy tưởng tượng <strong>cuốn danh mục phòng/toà nhà mỏng được photo phát đủ một bản cho bàn làm việc của MỌI nhân viên</strong>. Trong khi <code>KTable</code> thường bị chia theo partition (mỗi Stream Task chỉ giữ vài partition của mình), <code>GlobalKTable</code> chép <em>toàn bộ mọi partition</em> của topic nguồn về <em>mọi thực thể ứng dụng đang chạy</em>. Điều này giúp join theo khoá ngoại rất tiện (<a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a>), nhưng tốn RAM và đĩa trên từng node — nên chỉ dùng <code>GlobalKTable</code> cho bảng danh mục nhỏ, ít thay đổi (như 50 phòng lab hay 200 loại thiết bị).</li>
</ul>

<p>Hai dạng này biến hoá qua lại tự nhiên: biến <strong>Stream &rarr; Table</strong> khi bạn gom nhóm/cộng dồn sự kiện (cộng hết sao kê giao dịch sẽ ra số dư hiện tại). Biến <strong>Table &rarr; Stream</strong> khi bạn phát từng thay đổi trên bảng ra thành dòng sự kiện thay đổi (gọi <code>table.toStream()</code> — chính là hình ảnh đối xứng với Debezium CDC đọc WAL PostgreSQL ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>!).</p>

<table>
  <thead>
    <tr>
      <th>Đặc điểm</th>
      <th>KStream</th>
      <th>KTable</th>
      <th>GlobalKTable</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ý nghĩa dữ liệu</strong></td>
      <td>Chuỗi sự kiện vô hạn (chỉ <code>INSERT</code>)</td>
      <td>Trạng thái mới nhất mỗi khoá (<code>UPSERT</code> / <code>DELETE</code>)</td>
      <td>Bản sao đầy đủ trạng thái mới nhất ở mọi thực thể</td>
    </tr>
    <tr>
      <td><strong>Cùng một key đến 2 lần</strong></td>
      <td>Giữ và xử lý độc lập cả 2 bản ghi</td>
      <td>Giá trị mới ghi đè giá trị cũ của key đó</td>
      <td>Giá trị mới ghi đè giá trị cũ trên mọi thực thể</td>
    </tr>
    <tr>
      <td><strong>Bản ghi <code>value = null</code></strong></td>
      <td>Xử lý như bản ghi bình thường có payload rỗng</td>
      <td><strong>Tombstone</strong>: xoá key khỏi bảng</td>
      <td><strong>Tombstone</strong>: xoá key trên mọi thực thể</td>
    </tr>
    <tr>
      <td><strong>Bản ghi <code>key = null</code></strong></td>
      <td>Được phép và xử lý bình thường</td>
      <td>Bị bỏ qua (bảng bắt buộc có khoá chính!)</td>
      <td>Bị bỏ qua (bắt buộc có khoá chính!)</td>
    </tr>
    <tr>
      <td><strong>Chính sách dọn topic nên dùng</strong></td>
      <td><code>cleanup.policy=delete</code> (giữ theo thời gian/dung lượng)</td>
      <td><code>cleanup.policy=compact</code> (nén giữ bản mới nhất mỗi key)</td>
      <td><code>cleanup.policy=compact</code> (dữ liệu tham chiếu nhỏ)</td>
    </tr>
    <tr>
      <td><strong>Ví dụ trong LabFlow</strong></td>
      <td><code>labflow.bookings</code> (từng lượt bấm đặt &amp; số phút)</td>
      <td><code>labflow.room.status</code> (trạng thái hiện tại từng phòng)</td>
      <td><code>labflow.buildings.ref</code> (danh mục 10 toà nhà)</td>
    </tr>
  </tbody>
</table>

<h4>Demo 1 (mô phỏng thuần Node.js): đổ đúng 9 sự kiện vào cả KStream lẫn KTable để thấy sự khác biệt</h4>
<p>Chạy kịch bản mô phỏng sau trên máy bạn. Nó đưa đúng 9 bản ghi từ <code>labflow.room.status</code> — gồm nhiều lần đổi trạng thái của <code>LAB-A101</code> và <code>LAB-B202</code>, một bản ghi lỗi <code>key = null</code> ở offset 6, và một Tombstone <code>(LAB-C303, null)</code> ở offset 7 — đi qua cả hai đường ống <code>KStream</code> và <code>KTable</code>:</p>

<pre><code class="language-bash">node chay/kafka-8-1-kafka-streams/01-mo-phong-kstream-vs-ktable.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-8-1-kafka-streams/01-mo-phong-kstream-vs-ktable.mjs</span>
function runAsKTable(records) {
  const table = new Map(); <span class="tok-comment">// key -&gt; giá trị mới nhất (UPSERT/DELETE)</span>
  let upserts = 0, deletes = 0, skippedNullKey = 0;

  for (const r of records) {
    <span class="tok-comment">// Trong Kafka Streams thật, KTable bỏ qua bản ghi key === null</span>
    if (r.key === null) { skippedNullKey++; continue; }
    if (r.value === null) {
      if (table.delete(r.key)) deletes++; <span class="tok-comment">// Tombstone -&gt; DELETE</span>
    } else {
      table.set(r.key, r.value);
      upserts++;
    }
  }
  return { table, upserts, deletes, skippedNullKey };
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] KStream vs KTable trên cùng topic labflow.room.status
Môi trường đo: darwin arm64, Node v22.23.3
Tham số: INCLUDE_TOMBSTONE=true | EXTRA_BOOKING=0 | đầu vào=9 bản ghi

=== 1. Đọc dưới dạng KStream (sao kê sự kiện — INSERT-only) ===
  Tổng bản ghi đã duyệt : 9 (gồm 1 bản ghi key=null, 1 tombstone)
  Lượt đặt OCCUPIED     : 5 lượt (mọi bản ghi OCCUPIED, gồm 1 bản ghi hỏng key=null)
  Tổng phút đặt phòng   : 360 phút (tổng mọi bản ghi, kể cả bản ghi hỏng key=null; bỏ key=null còn 315 phút)
  Nếu dùng KStream đoán "số phòng đang bận": BỊ SAI (5 lượt != thực tế đang bận)

=== 2. Đọc dưới dạng KTable (bảng trạng thái hiện tại — UPSERT + DELETE) ===
  Thao tác trên bảng    : upserts=7 | deletes(tombstone)=1 | bỏ qua key=null=1
  Số phòng còn tồn tại  : 2 phòng (đang bận=2, đang trống=0)
    - LAB-A101: status=OCCUPIED | by=SV03 | minutes=120
    - LAB-B202: status=OCCUPIED | by=SV04 | minutes=45
    - LAB-C303: ĐÃ XOÁ KHỎI BẢNG (nhờ tombstone value=null ở offset 7)
  Nếu dùng KTable cộng "tổng phút đặt lịch sử": BỊ MẤT (165 phút &lt; 360 phút tổng mọi bản ghi / 315 phút hợp lệ vì bản ghi cũ bị ghi đè!)</div>

<p>Đặt hai nửa kết quả cạnh nhau (đo trên máy soạn: macOS arm64, Node v22.23.3 — các con số đếm này là tất định). Chọn nhầm khái niệm sẽ sinh ra con số trông rất "hợp lý" nhưng sai hoàn toàn: dùng <code>KStream</code> để hỏi "có bao nhiêu phòng đang bận lúc này?" sẽ ra <strong>5</strong> (đếm mọi bản ghi <code>OCCUPIED</code> trong lịch sử, gồm cả 1 bản ghi hỏng <code>key = null</code> do <code>BAD_PROD</code> gửi), còn dùng <code>KTable</code> để cộng tổng số phút đặt trong lịch sử lại chỉ ra <strong>165 phút</strong> thay vì <strong>360 phút</strong> của tổng mọi bản ghi (hoặc <strong>315 phút</strong> hợp lệ nếu lọc bỏ bản ghi hỏng 45 phút có <code>key = null</code>) vì lượt mới đã ghi đè lượt cũ! Cũng để ý <code>KTable</code> đã gỡ sạch <code>LAB-C303</code> nhờ Tombstone và tự bỏ qua bản ghi <code>key = null</code> — đồng thời nhớ rằng phép gom nhóm theo key như <code>groupByKey().count()</code> trên <code>KStream</code> cũng tự động bỏ bản ghi <code>key = null</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bản ghi thiếu key bị âm thầm bỏ qua trong <code>KTable</code>, còn để topic nguồn ở <code>cleanup.policy=delete</code> tiềm ẩn rủi ro mất dữ liệu khi dựng lại bảng.</strong> Người mới hay dính hai điểm sau: (1) đẩy bản ghi thiếu key (<code>key = null</code>) vào topic đọc bởi <code>KTable</code> — Kafka Streams âm thầm bỏ qua mọi bản ghi thiếu key vì bảng không thể lưu dòng không có khoá chính; (2) để nguyên topic nguồn của <code>KTable</code> ở mặc định <code>cleanup.policy=delete</code> (giữ 7 ngày như <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>). Cần nắm đúng cơ chế: mặc định, <code>builder.table()</code> tạo riêng một topic <code>-changelog</code> nén cho store nguồn, nên thực thể mới khôi phục từ changelog đó sẽ <em>không</em> tự mất phòng ít biến động như <code>LAB-C303</code>. Tuy nhiên, rủi ro mất dữ liệu thật sẽ xảy ra ở ba tình huống rất hay gặp: khi bạn bật tối ưu <code>topology.optimization=reuse.ktable.source.topics</code> (Streams dùng thẳng topic nguồn làm changelog), khi dùng <code>GlobalKTable</code> (không có changelog riêng mà luôn nạp lại từ topic nguồn), hoặc khi reset/đổi sang <code>application.id</code> mới buộc đọc lại từ offset 0 sau 7 ngày. Vì vậy, topic nguồn của <code>KTable</code>/<code>GlobalKTable</code> <strong>nên bật</strong> <code>cleanup.policy=compact</code> (khuyến nghị mạnh, dù không bắt buộc ở chế độ mặc định) và producer luôn gắn key khác null.</p></div>

<h3>3. Topology (Đồ thị xử lý), Stream Task và Sub-topology: Kafka Streams tự chia song song thế nào?</h3>
<p>Mọi ứng dụng Kafka Streams đều khai báo một <strong>Topology (đồ thị xử lý)</strong> — một đồ thị có hướng không chu trình (DAG) mô tả đường đi của dữ liệu từ một hay nhiều <strong>Source Processor (nút nguồn)</strong> đọc topic đầu vào, qua các <strong>Stream Processor (nút xử lý)</strong> lọc/biến đổi/cộng dồn, tới <strong>Sink Processor (nút đích)</strong> ghi ra topic đầu ra. Thông thường bạn viết bằng <strong>Streams DSL</strong> bậc cao (<code>StreamsBuilder</code>) — chỉ khi cần lịch chạy định kỳ tuỳ biến (timer) hay thao tác thẳng trên State Store mới xuống <strong>Processor API</strong> bậc thấp (phần nâng cao, ngoài phạm vi bài mở đầu này).</p>

<p><strong>Liên tưởng đời thường:</strong> Topology là <strong>bản vẽ dây chuyền lắp ráp</strong>; còn <strong>Stream Task (tác vụ luồng)</strong> là <strong>các dây chuyền chạy thật</strong> được nhân bản từ bản vẽ đó. Điểm cực kỳ quan trọng là Kafka Streams tạo Stream Task <strong>theo từng Sub-topology</strong>, bị chặn bởi số partition đầu vào của mỗi Sub-topology (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a>):</p>
<ul>
  <li>Với <strong>Topology 1 Sub-topology</strong> không repartition (ví dụ đường ống stateless <code>filter</code>/<code>mapValues</code> trên <code>labflow.bookings</code> có <strong>4 partition</strong>), Kafka Streams tạo đúng <strong>4 Stream Task</strong> (<code>0_0</code>, <code>0_1</code>, <code>0_2</code>, <code>0_3</code>). Nếu bạn chạy <strong>2 thực thể app</strong>, mỗi thực thể đặt <code>num.stream.threads=2</code> (tổng 4 luồng) dùng chung <code>application.id</code>, mỗi luồng gánh đúng 1 task hoạt động. Nếu bật thêm thực thể thứ 3 (tổng 6 luồng) khi <code>num.standby.replicas=0</code>, <strong>2 luồng sẽ ngồi chơi không có việc</strong> — y hệt giới hạn chia việc hoạt động của Consumer Group ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>! <em>(Lưu ý quan trọng: nếu bật <code>num.standby.replicas=1</code> ở mục 4, các luồng "dư" đó không ngồi chơi vô ích — chúng nhận task standby ấm để chuyển mạch siêu nhanh khi có máy chết!)</em></li>
  <li>Với <strong>Topology 2 Sub-topology</strong> có topic repartition 4 partition (như ví dụ <code>selectKey()</code> + <code>count()</code> ngay dưới đây), Kafka Streams tạo task cho <em>cả hai</em> Sub-topology: <strong>4 + 4 = 8 Stream Task hoạt động</strong> (<code>0_0..0_3</code> cho Sub-topology 0 và <code>1_0..1_3</code> cho Sub-topology 1), nên tối đa <strong>8 StreamThread</strong> có thể chạy song song!</li>
</ul>

<p>Giờ tới điểm tinh tế rất hay gây sự cố trên production: <strong>Sub-topology (đồ thị con) và Internal Repartition Topic (topic chia lại partition nội bộ)</strong>. Giả sử <code>labflow.bookings</code> ban đầu lấy <code>bookingId</code> (<code>BK-101</code>, <code>BK-102</code>…) làm key, nên các lượt đặt của cùng một phòng <code>LAB-A101</code> bị rải rác khắp 4 partition. Nay bạn muốn đếm số lượt đặt đã xác nhận <em>theo từng <code>roomId</code></em>:</p>
<ol>
  <li>Đầu tiên gọi <code>filter</code> chỉ giữ bản ghi <code>CONFIRMED</code> (không trạng thái — chạy ngay tại chỗ).</li>
  <li>Tiếp theo gọi <code>selectKey((bookingId, booking) -&gt; booking.roomId)</code> để đổi key từ <code>bookingId</code> sang <code>roomId</code>.</li>
  <li>Cuối cùng gọi <code>groupByKey().count()</code> (cộng dồn có trạng thái theo key mới).</li>
</ol>
<p>Nếu Task <code>0_0</code> và Task <code>0_3</code> mạnh ai nấy tự đếm <code>LAB-A101</code> cục bộ mà không gom lại, kết quả sẽ vỡ mảnh thành nhiều số đếm mâu thuẫn! Vì vậy Kafka Streams tự động cắt Topology của bạn làm <strong>hai Sub-topology</strong> nối với nhau qua một <strong>Internal Repartition Topic</strong> (<code>&lt;application.id&gt;-&lt;tên&gt;-repartition</code>). Sub-topology 0 đẩy bản ghi đã đổi key sang topic repartition (để Kafka băm toàn bộ <code>LAB-A101</code> về đúng một partition); Sub-topology 1 đọc topic repartition đó và đếm trọn vẹn từng phòng bên trong duy nhất một task!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Sub-topology 0</span><span class="lz-t">Source + Filter + SelectKey</span><span class="lz-d">Đọc <code>labflow.bookings</code> (key=<code>bookingId</code>), loại <code>CANCELLED</code>, đổi key sang <code>roomId</code> (4 task: <code>0_0..0_3</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Topic nội bộ</span><span class="lz-t">Repartition Topic</span><span class="lz-d"><code>labflow-room-stats-v1-by-room-repartition</code> băm theo key mới <code>roomId</code> để mọi bản ghi <code>LAB-A101</code> dồn về cùng một partition.</span></div>
  <div class="lz-step"><span class="lz-k">Sub-topology 1</span><span class="lz-t">GroupByKey + Count (Stateful)</span><span class="lz-d">Thêm 4 task (<code>1_0..1_3</code>); duy nhất một task giữ <code>LAB-A101</code>, cập nhật RocksDB + <code>labflow-room-stats-v1-room-confirmed-counts-store-changelog</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nút đích (Sink)</span><span class="lz-t">Topic đầu ra</span><span class="lz-d">Phát số đếm mới nhất ra <code>labflow.room.counts</code> cho bảng điều khiển và cảnh báo phía sau.</span></div>
</div>

<h4>Demo 2 (mô phỏng thuần Node.js): chứng minh đếm vỡ mảnh khi thiếu Repartition vs đếm chuẩn nhờ 2 Sub-topology</h4>
<p>Lưu ý: bản mô phỏng dưới đây dùng một hàm băm tất định đơn giản trong Node.js để minh hoạ tính chất chia partition (cùng key &rarr; cùng partition khi số partition giữ nguyên); client Java thật của Kafka dùng hàm <code>murmur2</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>), nên số thứ tự partition cụ thể trên broker thật sẽ khác, còn tính chất gom cùng key về cùng task là hoàn toàn giống nhau. Mục 1 của kịch bản minh hoạ phép chia task cho <strong>Topology 1 Sub-topology</strong> không repartition (VD: <code>filter</code>/<code>mapValues</code>, 4 task <code>0_0..0_3</code>), còn Mục 3 minh hoạ đủ đường ống 2 Sub-topology sau repartition (<code>4 + 4 = 8</code> task).</p>

<pre><code class="language-bash">node chay/kafka-8-1-kafka-streams/02-mo-phong-topology-repartition.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-8-1-kafka-streams/02-mo-phong-topology-repartition.mjs</span>
<span class="tok-comment">// Sub-topology 0: Source -&gt; filter(CONFIRMED) -&gt; selectKey(roomId) -&gt; Sink(repartition)</span>
for (let p = 0; p &lt; PARTITIONS; p++) {
  for (const r of sourceTopic[p]) {
    if (r.value.status !== 'CONFIRMED') continue;
    const newKey = r.value.roomId;
    const destP = simpleHashPartition(newKey, PARTITIONS);
    repartitionTopic[destP].push({ key: newKey, value: r.value });
    repartitionWrites++;
  }
}
<span class="tok-comment">// Sub-topology 1: Source(repartition) -&gt; groupByKey().count()</span>
for (let p = 0; p &lt; PARTITIONS; p++) {
  const taskStore = new Map();
  for (const r of repartitionTopic[p]) {
    taskStore.set(r.key, (taskStore.get(r.key) ?? 0) + 1);
  }
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Topology, Stream Task và Repartition Topic
Môi trường đo: darwin arm64, Node v22.23.3
Cấu hình: topic=labflow.bookings (4 partition) | instances=2 | num.stream.threads=2

=== 1. Chia Stream Task — Topology 1 Sub-topology không repartition (VD: filter/mapValues; application.id=labflow-room-stats-v1) ===
  Số Stream Task (Sub-topology 0): 4 (0_0 .. 0_3; nếu thêm Sub-topology 1 sau repartition thì tổng là 4+4=8 task)
  Tổng StreamThread              : 4 (2 instance x 2 thread) -&gt; hoạt động=4 | ngồi chơi=0
  Task 0_0 -&gt; instance-1/thread-1 | 2 bản ghi: [BK-104:LAB-A101(OK), BK-108:LAB-B202(CANC)]
  Task 0_1 -&gt; instance-1/thread-2 | 3 bản ghi: [BK-103:LAB-A101(CANC), BK-107:LAB-A101(OK), BK-110:LAB-C303(OK)]
  Task 0_2 -&gt; instance-2/thread-1 | 3 bản ghi: [BK-102:LAB-B202(OK), BK-106:LAB-B202(OK), BK-111:LAB-A101(OK)]
  Task 0_3 -&gt; instance-2/thread-2 | 4 bản ghi: [BK-101:LAB-A101(OK), BK-105:LAB-C303(OK), BK-109:LAB-A101(OK), BK-112:LAB-B202(OK)]

=== 2. Kịch bản A (SAI): đổi key sang roomId rồi đếm cục bộ mà KHÔNG Repartition ===
  LAB-A101: bị xé ra 4 bản đếm mâu thuẫn -&gt; [p0=1, p1=1, p2=1, p3=2]
  LAB-B202: bị xé ra 2 bản đếm mâu thuẫn -&gt; [p2=2, p3=1]
  LAB-C303: bị xé ra 2 bản đếm mâu thuẫn -&gt; [p1=1, p3=1]
  Kết luận Kịch bản A: tổng CONFIRMED=10 | số phòng bị đếm vỡ mảnh=3 (SAI!)

=== 3. Kịch bản B (ĐÚNG — Kafka Streams 2 Sub-topology): tự tạo Internal Repartition Topic ===
  Sub-topology 0 -&gt; ghi 10 bản ghi sang topic nội bộ labflow-room-stats-v1-by-room-repartition
  Tổng Stream Task (2 Sub-topology): 4 (0_0..0_3) + 4 (1_0..1_3) = 8 task
  LAB-A101 -&gt; gom về duy nhất Task 1_2 | tổng CONFIRMED=5
  LAB-B202 -&gt; gom về duy nhất Task 1_1 | tổng CONFIRMED=3
  LAB-C303 -&gt; gom về duy nhất Task 1_0 | tổng CONFIRMED=2
  Kết luận Kịch bản B: số phòng vỡ mảnh=0 | chính xác 100% | chi phí mạng thêm=10 bản ghi repartition

=== 4. Bẫy hiệu năng: dùng map() thay vì mapValues() khi KHÔNG đổi key ===
  mapValues() + groupByKey().count() : 1 Sub-topology | repartitionWrites=0
  map() trả cùng key + groupByKey()  : 2 Sub-topology | repartitionWrites=10 (tốn mạng &amp; đĩa vô ích!)</div>

<p>Nhìn kỹ Kịch bản A đối chiếu Kịch bản B: nếu không repartition, cả 3 phòng đều bị xé thành nhiều số đếm mâu thuẫn nhau (<code>LAB-A101</code> phát ra tận 4 con số đếm rời rạc 1, 1, 1 và 2!). Khi tách thành 2 Sub-topology chuẩn của Kafka Streams, mỗi phòng gom gọn về đúng một task (<code>LAB-A101=5</code>, <code>LAB-B202=3</code>, <code>LAB-C303=2</code>, 0 phòng vỡ mảnh), sinh ra tổng cộng 8 Stream Task (<code>0_0..0_3</code> + <code>1_0..1_3</code>) đổi lại cái giá minh bạch là 10 lượt ghi qua topic repartition.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi <code>map()</code> thay vì <code>mapValues()</code> trong khi thực tế KHÔNG đổi key.</strong> Kể cả bạn viết <code>.map((k, v) -&gt; KeyValue.pair(k, transform(v)))</code> trả lại nguyên xi key cũ <code>k</code>, Kafka Streams không thể tự chứng minh lúc biên dịch rằng key không đổi — nên nó vẫn đánh cờ <em>cần repartition</em>! Ngay bước <code>groupByKey().count()</code> hay <code>join</code> phía sau, một topic repartition nội bộ vô ích sẽ mọc ra, làm tăng gấp đôi lưu lượng mạng, lượt ghi đĩa broker và độ trễ. Nguyên tắc vàng: <strong>luôn ưu tiên <code>mapValues()</code> và <code>flatMapValues()</code></strong> trừ khi bạn thật sự muốn đổi partition key — và luôn kiểm đồ thị bằng <code>topology.describe()</code> trước khi đẩy lên production.</p></div>

<h3>4. Phép toán Không trạng thái (Stateless) vs Có trạng thái (Stateful): State Store, Changelog và khôi phục sau sự cố</h3>
<p>Mọi phép toán trong Topology của Kafka Streams đều thuộc một trong hai thế giới:</p>
<ul>
  <li><strong>Phép toán Không trạng thái (Stateless)</strong> (<code>filter</code>, <code>filterNot</code>, <code>mapValues</code>, <code>flatMapValues</code>, <code>map</code>, <code>selectKey</code>, <code>split</code>/<code>branch</code>, <code>peek</code>): giống <strong>bác bảo vệ cổng kiểm từng thẻ ra vào</strong>. Bác chỉ cần nhìn đúng tấm thẻ đang cầm trên tay, không cần nhớ các thẻ trước đó. Khởi động lại cũng chẳng quên thứ gì.</li>
  <li><strong>Phép toán Có trạng thái (Stateful)</strong> (<code>count</code>, <code>aggregate</code>, <code>reduce</code>, và <code>join</code> — đi sâu ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a>): giống <strong>thủ kho cộng dồn tiền phí dùng phòng</strong>. Muốn cộng thêm 70.000đ cho <code>LAB-A101</code>, thủ kho bắt buộc phải nhớ tổng tích luỹ từ trước tới giờ. Nếu mỗi sự kiện ở mức hàng chục nghìn tin/giây đều gọi qua mạng sang PostgreSQL hay Redis, đường ống sẽ nghẽn cổ chai ngay lập tức — vì thế Kafka Streams đặt một <strong>Local State Store (kho trạng thái cục bộ)</strong> (mặc định là <strong>RocksDB</strong> nhúng trên đĩa trong thư mục <code>state.dir</code>) ngay cạnh mỗi Stream Task để đọc–ghi trong vài micro-giây.</li>
</ul>

<p>Câu hỏi kỹ sư phải bật ra ngay lập tức: <strong>"Nếu container sập và bay sạch đĩa cục bộ thì sao?!"</strong></p>
<p>Đây là thiết kế đắt giá nhất của Kafka Streams. Mọi thay đổi ghi vào RocksDB cục bộ đều được ghi song song vào một <strong>Changelog Topic (topic nhật ký thay đổi trạng thái)</strong> nội bộ trên cụm Kafka (<code>&lt;application.id&gt;-&lt;tên-store&gt;-changelog</code>, tự động bật <code>cleanup.policy=compact</code> như bạn đã học ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>). Khi một container chết và thực thể khác tiếp quản partition trong lúc Rebalance (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>), thực thể mới tự động đọc lại Changelog Topic nén theo khoá này để dựng lại nguyên vẹn RocksDB cục bộ trước khi xử lý tiếp!</p>

<p>Hai dòng cấu hình biến khả năng phục hồi đó từ mức "dùng tạm" lên chuẩn production:</p>
<ol>
  <li><strong><code>num.standby.replicas=1</code> (Bản sao dự bị ấm — Standby Replica):</strong> Đọc lại một Changelog Topic 20 GB từ đầu trên container nguội có thể kéo dài nhiều phút gián đoạn. Đặt <code>num.standby.replicas=1</code> bảo Kafka Streams nuôi sẵn một bản sao State Store âm thầm bám theo changelog trên một thực thể khác. Khi máy chính sập, máy dự bị đã có sẵn dữ liệu ấm và tiếp quản chỉ trong vài giây! Điểm cần lưu ý về tài nguyên: những thực thể/luồng tưởng như "ngồi chơi" (không giữ active task) thực ra nhận các task standby này — nên bật thêm instance không hẳn luôn vô ích, nhưng hãy nhớ task standby vẫn tiêu tốn RAM, ổ đĩa RocksDB cục bộ và băng thông đọc broker để đồng bộ changelog.</li>
  <li><strong><code>processing.guarantee=exactly_once_v2</code> (EOS v2):</strong> Ở mặc định <code>at_least_once</code>, nếu task kịp cập nhật State Store và đẩy vào changelog ngay TRƯỚC khi sập — mà chưa kịp commit offset đầu vào — thì thực thể mới sẽ khôi phục bản ghi changelog đó rồi lại <em>đọc lại</em> bản ghi đầu vào chưa commit, dẫn tới <strong>cộng trùng hai lần</strong>! Bật <code>exactly_once_v2</code> gói cả ba thao tác (ghi topic đích, ghi changelog topic, và commit offset đầu vào qua Transaction của <a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>) vào chung một giao dịch nguyên tử, còn bước khôi phục changelog nội bộ dùng <code>read_committed</code> nên bản ghi dở bị bỏ qua. <strong>Điều kiện bắt buộc ở phía sau:</strong> việc chặn hoàn toàn cộng trùng chỉ đúng tới cuối chuỗi khi mọi consumer đọc topic đích (<code>labflow.room.counts</code>) CŨNG đặt <code>isolation.level=read_committed</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>) — bởi mặc định của Kafka Consumer là <code>read_uncommitted</code>, nếu quên đặt thì consumer phía sau vẫn nhìn thấy bản ghi của transaction bị abort!</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đọc &amp; cập nhật RocksDB cục bộ</div><div class="lz-nsub">Task nhận <code>(LAB-A101, 70000)</code> và cập nhật Local State Store trên thư mục <code>state.dir</code> trong vài micro-giây.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sao lưu vào Compacted Changelog Topic</div><div class="lz-nsub">Đồng thời ghi trạng thái mới vào <code>&lt;app-id&gt;-&lt;store&gt;-changelog</code> trong cùng Kafka Transaction (khi bật <code>exactly_once_v2</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Thực thể sập &amp; mất sạch đĩa cục bộ</div><div class="lz-nsub">Giao dịch dở bị huỷ (abort); mức <code>read_committed</code> che kín bản ghi changelog dở để không lọt số cộng nửa chừng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển mạch Standby ấm &amp; chạy tiếp chuẩn xác</div><div class="lz-nsub">Bản sao dự bị (<code>num.standby.replicas=1</code>) đã giữ sẵn trạng thái đã commit (0 lượt đọc nguội) và nối tiếp từ đúng committed offset.</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Khía cạnh</th>
      <th>Phép toán Stateless (Không trạng thái)</th>
      <th>Phép toán Stateful (Có trạng thái)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ví dụ trong Streams DSL</strong></td>
      <td><code>filter</code>, <code>mapValues</code>, <code>flatMapValues</code>, <code>selectKey</code>, <code>split</code></td>
      <td><code>count</code>, <code>aggregate</code>, <code>reduce</code>, <code>join</code>, cửa sổ thời gian (8.2)</td>
    </tr>
    <tr>
      <td><strong>Đĩa cục bộ (RocksDB)</strong></td>
      <td>Không dùng</td>
      <td>Bắt buộc (<code>state.dir</code>) — phình theo số lượng key duy nhất</td>
    </tr>
    <tr>
      <td><strong>Changelog Topic nội bộ</strong></td>
      <td>Không có</td>
      <td>Tự động tạo (<code>cleanup.policy=compact</code>)</td>
    </tr>
    <tr>
      <td><strong>Phục hồi sau sập / Rebalance</strong></td>
      <td>Tức thì (chỉ đọc tiếp từ committed offset)</td>
      <td>Phải khôi phục State Store từ changelog (hoặc chuyển sang standby ấm)</td>
    </tr>
    <tr>
      <td><strong>Rủi ro cộng trùng khi sập</strong></td>
      <td>Phát trùng bản ghi đầu ra nếu để <code>at_least_once</code></td>
      <td>Hỏng luôn tổng tích luỹ nếu không bật <code>exactly_once_v2</code>!</td>
    </tr>
  </tbody>
</table>

<h4>Demo 3 (mô phỏng Node.js ghi tệp đĩa cục bộ thật): chứng minh mất trạng thái, cộng trùng dưới at-least-once và chính xác 0đ sai lệch với EOS v2 + Standby</h4>
<p>Kịch bản sau ghi tệp trạng thái cục bộ và tệp changelog thật vào thư mục <code>tmp/kafka-8-1-kafka-streams/</code> (tự xoá sạch trong <code>finally</code>), chạy qua 10 sự kiện thu phí phòng lab có tổng chuẩn <code>LAB-A101 = 300.000đ</code> và <code>LAB-B202 = 200.000đ</code>, rồi tiêm cú sập cứng kèm xoá sạch đĩa cục bộ ngay sau bản ghi thứ 6 (trước khi commit offset):</p>

<pre><code class="language-bash">node chay/kafka-8-1-kafka-streams/03-mo-phong-stateful-store-changelog-eos.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-8-1-kafka-streams/03-mo-phong-stateful-store-changelog-eos.mjs</span>
if (useChangelog) {
  <span class="tok-comment">// Dưới EOS v2, bản ghi changelog ở điểm sập giữ trạng thái chưa commit (bị abort)</span>
  const entry = { key: ev.key, total: nextTotal, committed: !eosV2 || !isCrashPoint };
  changelog.push(entry);
  fs.appendFileSync(changelogFile, JSON.stringify(entry) + '&#92;n', 'utf8');
  if (standbyReplicas &gt; 0 &amp;&amp; entry.committed) standbyStore.set(entry.key, entry.total);
}
if (isCrashPoint) {
  fs.rmSync(storeFile, { force: true }); <span class="tok-comment">// xoá sạch đĩa cục bộ trước khi commit offset</span>
  localStore = new Map();
  break;
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Stateful State Store, Changelog Topic &amp; Exactly-Once v2
Môi trường đo: darwin arm64, Node v22.23.3
Tham số: CRASH_AFTER=6 | STANDBY_REPLICAS=1 | tổng đầu vào=10 sự kiện
Đáp án chuẩn : LAB-A101=300000đ | LAB-B202=200000đ

=== Kịch bản A (SAI): Chỉ giữ State Store đĩa cục bộ, KHÔNG có Changelog Topic ===
  Kết quả cuối : LAB-A101=140000đ | LAB-B202=120000đ | saiLệch=-240000đ (MẤT TRẠNG THÁI trước lúc sập!)
  Chi tiết     : committedOffset=10/10 | replay=1 | restoreĐọcChangelog=0

=== Kịch bản B (AT_LEAST_ONCE): Có Changelog Topic, không Transaction (EOS tắt) ===
  Kết quả cuối : LAB-A101=370000đ | LAB-B202=200000đ | saiLệch=+70000đ (CỘNG TRÙNG bản ghi lúc sập!)
  Chi tiết     : committedOffset=10/10 | replay=1 | restoreĐọcChangelog=6 (nguội)

=== Kịch bản C (ĐÚNG): processing.guarantee=exactly_once_v2 + num.standby.replicas=1 ===
  Kết quả cuối : LAB-A101=300000đ | LAB-B202=200000đ | saiLệch=0đ (CHÍNH XÁC TUYỆT ĐỐI!)
  Chi tiết     : committedOffset=10/10 | replay=1 | restoreĐọcChangelog=0 (bản sao ấm)</div>

<p>So ba kịch bản ngay trên con số: không có changelog (A), mất đĩa cục bộ làm bốc hơi <strong>240.000đ</strong> trạng thái cũ; có changelog nhưng chạy <code>at_least_once</code> (B), khoản 70.000đ ngay lúc sập bị cộng hai lần (<strong>+70.000đ</strong>) và phải đọc nguội lại toàn bộ 6 dòng changelog; bật <code>exactly_once_v2</code> + <code>num.standby.replicas=1</code> (C), sai lệch về đúng <strong>0đ</strong> và số dòng phải đọc nguội tụt từ 6 xuống <strong>0</strong> nhờ bản sao ấm đã trực sẵn!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Để mặc định <code>state.dir</code> trong thư mục tạm <code>/tmp/kafka-streams</code> của container cùng với <code>num.standby.replicas=0</code>.</strong> Trên Docker hay Kubernetes, mỗi lần deploy bản mới là <code>/tmp</code> cũ bị xoá sạch. Nếu dịch vụ Kafka Streams có State Store RocksDB nặng 15 GB mà vừa không gắn ổ đĩa bền vững cho <code>state.dir</code>, vừa không bật bản sao dự bị, thì cứ mỗi lần rolling deploy là container mới phải kéo lại trọn 15 GB changelog qua mạng trước khi xử lý nổi một bản ghi mới — lag dựng đứng hàng phút và đốt băng thông cụm broker! Hãy gắn persistent volume cho <code>state.dir</code> (StatefulSet trên Kubernetes, bạn sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">Kubernetes 5.2</a>) và đặt <code>num.standby.replicas=1</code>.</p></div>

<h3>5. Mã Kafka Streams thật trên Apache Kafka 4.x (Java thuần &amp; Spring Boot) — và góc nhìn cho lập trình viên Node.js</h3>
<p><em>(Các đoạn mã dưới đây không chạy trong bài — cần broker Kafka trên máy bạn dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> cùng Maven/Gradle tải gói <code>org.apache.kafka:kafka-streams</code> / <code>spring-kafka</code> hoặc npm <code>kafkajs</code>; hành vi tương đương của KStream/KTable, Repartition và EOS đã chạy kiểm chứng ở Demo 1–3 phía trên.)</em></p>

<h4>5.1 Java thuần với Kafka Streams DSL (Apache Kafka 4.x)</h4>
<p>Trước khi đọc mã, giải nghĩa nhanh một thuật ngữ xuất hiện nhiều: <strong><code>Serdes</code></strong> (Serializer/Deserializer) là bộ chuyển đổi byte &harr; đối tượng Java cho key và value của mỗi bản ghi (gộp cặp serializer và deserializer ở Chương 2–3 thành một). Chú ý ba thói quen production cài sẵn ngay trong đoạn Topology này: (1) đặt tên tường minh bằng <code>Named.as(...)</code>, <code>Repartitioned.with(...).withName(...)</code> và <code>Materialized.as(...)</code> để tên topic nội bộ không bị nhảy loạn khi sửa code; (2) in <code>topology.describe()</code> lúc khởi động để soi từng Sub-topology; và (3) bật <code>EXACTLY_ONCE_V2</code> + <code>num.standby.replicas=1</code> + shutdown hook tắt êm.</p>

<pre><code class="language-java"><span class="tok-comment">// Cần phụ thuộc: org.apache.kafka:kafka-streams (Apache Kafka 4.x)</span>
import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.streams.*;
import org.apache.kafka.streams.kstream.*;
import java.time.Duration;
import java.util.Properties;

public class LabflowRoomStatsApp {
  public static void main(String[] args) {
    Properties props = new Properties();
    props.put(StreamsConfig.APPLICATION_ID_CONFIG, "labflow-room-stats-v1");
    props.put(StreamsConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
    props.put(StreamsConfig.DEFAULT_KEY_SERDE_CLASS_CONFIG, Serdes.StringSerde.class);
    props.put(StreamsConfig.DEFAULT_VALUE_SERDE_CLASS_CONFIG, Serdes.StringSerde.class);
    props.put(StreamsConfig.PROCESSING_GUARANTEE_CONFIG, StreamsConfig.EXACTLY_ONCE_V2);
    props.put(StreamsConfig.NUM_STREAM_THREADS_CONFIG, 2);
    props.put(StreamsConfig.NUM_STANDBY_REPLICAS_CONFIG, 1);
    props.put(StreamsConfig.STATE_DIR_CONFIG, "/var/lib/labflow/kafka-streams");

    StreamsBuilder builder = new StreamsBuilder();

    <span class="tok-comment">// 1. Đọc sự kiện dạng KStream (Consumed chỉ định Serdes key/value + tên nút nguồn)</span>
    KStream&lt;String, String&gt; bookings = builder.stream(
        "labflow.bookings",
        Consumed.with(Serdes.String(), Serdes.String()).withName("source-bookings"));

    <span class="tok-comment">// 2. Lọc không trạng thái -&gt; đổi key -&gt; Repartition rõ tên -&gt; đếm KTable có trạng thái</span>
    KTable&lt;String, Long&gt; confirmedPerRoom = bookings
        .filter((bookingId, val) -&gt; val != null &amp;&amp; val.startsWith("CONFIRMED:"),
            Named.as("filter-confirmed"))
        .selectKey((bookingId, val) -&gt; val.split(":")[1],
            Named.as("rekey-to-room-id"))
        <span class="tok-comment">// .repartition() (Kafka &gt;= 2.6) chỉ để đặt tên &amp; số partition topic nội bộ (KHÔNG repartition hai lần!).</span>
        <span class="tok-comment">// Bỏ đi thì groupByKey() vẫn tự tạo repartition, nhưng tên là KSTREAM-... tự sinh dễ lệch khi refactor.</span>
        .repartition(Repartitioned.with(Serdes.String(), Serdes.String()).withName("by-room"))
        <span class="tok-comment">// Grouped khai báo Serdes khi gom nhóm; Materialized ghim tên kho RocksDB &amp; topic changelog</span>
        .groupByKey(Grouped.with(Serdes.String(), Serdes.String()))
        .count(Materialized.as("room-confirmed-counts-store"));

    <span class="tok-comment">// 3. Chuyển bảng KTable thành luồng thay đổi; Produced chỉ định Serdes đầu ra (key String, count Long)</span>
    confirmedPerRoom.toStream(Named.as("table-to-stream"))
        .to("labflow.room.counts",
            Produced.with(Serdes.String(), Serdes.Long()).withName("sink-room-counts"));

    Topology topology = builder.build();
    System.out.println(topology.describe()); <span class="tok-comment">// Luôn soi các Sub-topology!</span>

    KafkaStreams streams = new KafkaStreams(topology, props);
    Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; streams.close(Duration.ofSeconds(10))));
    streams.start();
  }
}</code></pre>

<p>Để ý vai trò của từng lớp cấu hình trong đoạn mã trên: <code>Consumed</code> khai báo Serdes khi đọc topic nguồn, <code>Repartitioned</code> ghim tên topic repartition nội bộ thành <code>labflow-room-stats-v1-by-room-repartition</code> (hoàn toàn không làm repartition hai lần!), <code>Grouped</code> chỉ định Serdes cho bước <code>groupByKey()</code>, <code>Materialized</code> ghim tên kho RocksDB cục bộ cùng topic changelog nén <code>labflow-room-stats-v1-room-confirmed-counts-store-changelog</code>, còn <code>Produced</code> chỉ định Serdes đầu ra (key <code>String</code>, số đếm <code>Long</code>). Khi chạy ứng dụng này trên máy bạn, <code>topology.describe()</code> sẽ in sơ đồ chữ từng <code>Sub-topology: 0</code>, <code>Sub-topology: 1</code>, giúp bạn phát hiện ngay lập tức nếu có bước repartition nào mọc ra ngoài ý muốn!</p>

<div class="callout warn"><p><strong>Vì sao khi demo cho sếp, <code>count().toStream()</code> hiện số đếm chậm hoặc nhảy bước?</strong> Kafka Streams bật sẵn bộ đệm <strong>Record Cache</strong> trong RAM (<code>statestore.cache.max.bytes</code>, mặc định <strong>10 MB</strong>) để gom và <strong>gộp các cập nhật cùng key</strong> cho tới khi đầy cache hoặc đến nhịp <code>commit.interval.ms</code> (mặc định <strong>30.000 ms</strong> ở <code>at_least_once</code> và <strong>100 ms</strong> ở <code>exactly_once_v2</code>). Vì vậy nếu có 5 lượt đặt phòng <code>LAB-A101</code> tới dồn dập, <code>toStream()</code> có thể nhảy thẳng một phát lên <code>5</code> (hoặc trễ tới 30 giây ở <code>at_least_once</code>) thay vì phát lần lượt <code>1, 2, 3, 4, 5</code> — đây là cơ chế tối ưu chủ đích để giảm ghi đĩa/mạng, không phải lỗi mất tin!</p></div>

<h4>5.2 Tích hợp vào Spring Boot (<code>spring-kafka</code> + <code>@EnableKafkaStreams</code>)</h4>
<p>Nếu backend của bạn đã dùng Spring Boot (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>), bạn không cần tự gọi <code>streams.start()</code> hay viết shutdown hook — Spring Boot tự quản lý vòng đời <code>StreamsBuilder</code> khi gắn <code>@EnableKafkaStreams</code>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># application.yml (Spring Boot + spring-kafka + org.apache.kafka:kafka-streams)</span>
spring:
  kafka:
    streams:
      application-id: labflow-room-stats-v1
      bootstrap-servers: localhost:9092
      state-dir: /var/lib/labflow/kafka-streams
      properties:
        processing.guarantee: exactly_once_v2
        num.stream.threads: 2
        num.standby.replicas: 1
        default.key.serde: org.apache.kafka.common.serialization.Serdes&#36;StringSerde
        default.value.serde: org.apache.kafka.common.serialization.Serdes&#36;StringSerde</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Lớp cấu hình Spring Boot</span>
@Configuration
@EnableKafkaStreams
public class LabflowStreamsTopologyConfig {

  @Bean
  public KStream&lt;String, String&gt; confirmedRoomCountsTopology(StreamsBuilder builder) {
    KStream&lt;String, String&gt; stream = builder.stream("labflow.bookings");
    stream
        .filter((k, v) -&gt; v != null &amp;&amp; v.startsWith("CONFIRMED:"), Named.as("filter-confirmed"))
        .selectKey((k, v) -&gt; v.split(":")[1], Named.as("rekey-room"))
        .repartition(Repartitioned.with(Serdes.String(), Serdes.String()).withName("by-room"))
        .groupByKey(Grouped.with(Serdes.String(), Serdes.String()))
        .count(Materialized.as("room-confirmed-counts-store"))
        .toStream()
        .to("labflow.room.counts", Produced.with(Serdes.String(), Serdes.Long()));
    return stream;
  }
}</code></pre>

<h4>5.3 Đội Node.js / TypeScript làm thế nào (đường ống không trạng thái với KafkaJS)</h4>
<p>Vì Apache Kafka Streams chỉ có trên JVM, đội viết Node.js (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a> — nhớ kiểm tra hoạt động bảo trì của <code>kafkajs</code> trên GitHub/npm hoặc cân nhắc <code>@confluentinc/kafka-javascript</code> trước khi chọn cho production) thường viết worker Consumer &rarr; Producer gọn nhẹ cho các đường ống lọc/biến đổi <em>không trạng thái</em>, còn bài toán cộng dồn cửa sổ/join có trạng thái nặng thì giao cho một dịch vụ Spring Boot Kafka Streams nhỏ hoặc ksqlDB/Flink (<a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Bài 8.3</a>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Đường ống lọc + đổi key không trạng thái bằng Node.js (KafkaJS — không chạy khi chưa có broker)</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-node-filter', brokers: ['localhost:9092'] });
const consumer = kafka.consumer({ groupId: 'labflow-confirmed-router-v1' });
<span class="tok-comment">// Tài liệu KafkaJS ghép idempotent: true với maxInFlightRequests: 1</span>
const producer = kafka.producer({ idempotent: true, maxInFlightRequests: 1 });

export async function startStatelessPipe() {
  await Promise.all([consumer.connect(), producer.connect()]);
  await consumer.subscribe({ topic: 'labflow.bookings', fromBeginning: false });

  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ topic, partition, message }) =&gt; {
      const raw = message.value?.toString('utf8');
      if (raw) {
        const ev = JSON.parse(raw) as { roomId: string; status: string; user: string };
        if (ev.status === 'CONFIRMED') { <span class="tok-comment">// lọc không trạng thái</span>
          <span class="tok-comment">// Đổi key sang roomId rồi đẩy sang topic kế tiếp (at-least-once nếu không mở TX)</span>
          await producer.send({
            topic: 'labflow.bookings.confirmed',
            acks: -1,
            messages: [{ key: ev.roomId, value: JSON.stringify({ ...ev, routedAt: Date.now() }) }],
          });
        }
      }
      <span class="tok-comment">// Bắt buộc commit offset ở MỌI nhánh (kể cả tin bị lọc/rỗng) để lag không kẹt đứng yên!</span>
      await consumer.commitOffsets([{
        topic, partition, offset: String(Number(message.offset) + 1),
      }]);
    },
  });
}</code></pre>

<p>Một vũ khí kiểm thử cực mạnh cho đội Java/Spring (nối mạch từ <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>): thư viện <code>kafka-streams-test-utils</code> đi kèm <strong><code>TopologyTestDriver</code></strong>, cho phép bạn bơm thẳng bản ghi mẫu vào <code>Topology</code>, kiểm tra topic đầu ra và đọc hẳn RocksDB State Store trong vài mili-giây mà KHÔNG cần bật Docker hay broker — chỉ để dành Testcontainers cho bài test tích hợp Serdes và giao dịch thật.</p>

<h3>6. "Nếu… thì sao", thực tế vận hành từ Cloudflare &amp; cuongthai.com, và góc kẻ xấu</h3>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nếu 1?</span><span class="lz-t">Đổi tên nút hoặc chèn thêm bước vào Topology đang dùng chung <code>application.id</code>?</span><span class="lz-d">Tên topic store/repartition tự sinh bị đánh số lại (kiểu <code>KSTREAM-AGGREGATE-STATE-STORE-0000000003</code>), gây lỗi không tương thích hoặc mất trạng thái cũ! Luôn ghim tên bằng <code>Named.as()</code> / <code>Materialized.as()</code>, hoặc đổi sang <code>application.id</code> mới khi sửa cấu trúc lớn.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 2?</span><span class="lz-t">Tăng số partition của topic đầu vào lúc Kafka Streams đang chạy?</span><span class="lz-d">Cùng một key sẽ băm sang partition khác trước, tách key khỏi State Store lịch sử của nó và làm gãy các phép join (xem <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a>)! Không bao giờ tăng partition tại chỗ cho topic của ứng dụng stateful; hãy tạo topic mới + <code>application.id</code> mới rồi chuyển dần.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 3?</span><span class="lz-t">Một phòng nóng (hot key) chiếm 70% lưu lượng sự kiện?</span><span class="lz-d">Mọi bản ghi của phòng đó dồn vào đúng 1 partition &rarr; 1 Stream Task &rarr; 1 thực thể bị quá tải CPU và đĩa RocksDB (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>). Cần giám sát độ lệch theo partition và đĩa <code>state.dir</code>, hoặc tách khoá gom hai tầng.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 4?</span><span class="lz-t">Gọi API HTTP bên ngoài (gửi email / VNPay) ngay trong <code>mapValues()</code>?</span><span class="lz-d">Lời gọi mạng chậm sẽ chặn cứng <code>StreamThread</code>, vượt <code>max.poll.interval.ms</code> (mặc định 300.000 ms) gây bão Rebalance (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>), ĐỒNG THỜI phá vỡ <code>exactly_once_v2</code> vì EOS không bao phủ API ngoài! Hãy đẩy kết quả ra topic đích rồi để consumer idempotent xử lý tác dụng phụ.</span></div>
</div>

<h4>Bằng chứng thực tế từ Cloudflare</h4>
<ul>
  <li><strong>Siết hợp đồng schema trước khi xếp lớp xử lý (Cloudflare, 19/07/2022):</strong> Trong bài <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (chạy Kafka production từ 2014 trên 14 cụm và ~330 node), Cloudflare áp kỷ luật <strong>đúng một kiểu Protobuf cho mỗi topic</strong> trên cụm Messagebus. Bộ xử lý luồng như Kafka Streams dựa rất chặt vào Serdes kiểu mạnh — nếu thiếu kỷ luật schema (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>), chỉ cần một producer tự ý sửa cấu trúc JSON là làm gãy deserialization trên toàn bộ Topology phía sau.</li>
  <li><strong>Consumer kẹt vẫn báo "khoẻ" trước chốt kiểm ngây thơ (Cloudflare, 24/01/2023):</strong> Trong bài <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare chỉ ra liveness probe trên Kubernetes chỉ kiểm còn kết nối tới broker đã bỏ lọt các consumer bị treo — buộc họ chuyển sang giám sát xem offset đã commit/lag có thật sự tiến lên hay không. Vì Kafka Streams bọc Kafka Consumer bên trong các <code>StreamThread</code>, vận hành Kafka Streams cũng bắt buộc theo dõi cả consumer lag lẫn trạng thái <code>KafkaStreams.State</code> (<code>RUNNING</code> vs kẹt ở <code>REBALANCING</code> / <code>ERROR</code>).</li>
</ul>

<div class="note-ct"><p><strong>Bài học từ thực tế của cuongthai.com:</strong> <code>cuongthai.com</code> chạy trên một VPS 6 GB RAM (Cloudflare &rarr; nginx &rarr; Docker Compose: Next.js, Express + TypeScript, PostgreSQL, Redis, Cloudflare R2). Ngày <strong>18/08/2026</strong>, một lần deploy chết giữa chừng vì <code>no space left on device</code> khi đĩa trống tụt còn 1,8 GB lúc build Next.js (và trước đó cache build Docker từng phình 7,6 GB trên chính ổ đĩa chứa PostgreSQL); ngoài ra việc build song song trên VPS từng bị hệ điều hành giết vì hết RAM (<code>exit 137</code>). Trải nghiệm phần cứng thật đó nhắc bạn hai điều khi đụng tới Kafka Streams: (1) <strong>tuyệt đối không chạy Kafka Streams có trạng thái (RocksDB trên đĩa + JVM heap + bộ nhớ đệm ngoài heap của RocksDB) mà thiếu ổ đĩa riêng, cảnh báo đầy đĩa và giới hạn RAM</strong> (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>); và (2) một trang web một VPS như <code>cuongthai.com</code> <strong>không hề cần Kafka Streams</strong> — truy vấn SQL và Redis gọn rẻ hơn rất nhiều cho tới khi hệ thống thật sự có nhiều luồng sự kiện lưu lượng lớn.</p></div>

<div class="callout danger"><p><strong>Góc nhìn kẻ xấu (hai kịch bản giả định — không gán cho công ty có tên):</strong></p>
<ol>
  <li><strong>Tấn công làm nổ khoá State Store ("Bom State Store" — Unbounded Key-Space Exhaustion):</strong> Kẻ tấn công xả yêu cầu vào một API công khai đẩy sự kiện lấy dữ liệu người dùng chưa kiểm duyệt (ví dụ hàng triệu <code>deviceId</code> hay <code>sessionId</code> UUID giả) làm key cho một topic nuôi <code>KTable</code> / <code>count()</code> không có cửa sổ hết hạn. Mỗi key lạ mới sinh ra một dòng sống vĩnh viễn trong RocksDB LẪN trong topic <code>-changelog</code> nén theo khoá! Ổ đĩa trên cả container ứng dụng (<code>state.dir</code>) lẫn broker Kafka đầy dần tới khi toàn bộ thực thể chết vì <code>no space left on device</code>. <em>Cách phòng:</em> kiểm duyệt chặt và giới hạn tốc độ key ngay cửa API (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2</a>), không tạo <code>KTable</code> không giới hạn thời gian trên tập key do bên ngoài tự sinh (dùng cửa sổ thời gian có hạn lưu ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a>), và đặt cảnh báo dung lượng đĩa RocksDB.</li>
  <li><strong>Tiêm bản ghi thuốc độc Deserialization &amp; giả mạo Tombstone xoá bảng:</strong> Nếu một producer bị chiếm quyền hoặc cấu hình sai có quyền ghi vào topic nguồn của <code>KTable</code>, nó có thể bơm chuỗi JSON/Avro méo dạng — kích hoạt handler mặc định là <code>LogAndFailExceptionHandler</code> khiến <code>StreamThread</code> dừng ngay lập tức — hoặc tung bản ghi Tombstone giả (<code>key = "LAB-A101", value = null</code>) khiến trạng thái các phòng/tài khoản đang sống bị xoá sạch âm thầm trên mọi bảng phía sau! <em>Cách phòng:</em> khoá quyền <code>WRITE</code> bằng ACL theo từng service (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), bắt buộc kiểm Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>), cấu hình <code>deserialization.exception.handler</code> (lưu ý: tên cũ <code>default.deserialization.exception.handler</code> đã bị deprecate từ Kafka 4.0 theo KIP-1056) kết hợp handler tự viết hoặc cơ chế DLQ tích hợp của KIP-1034 kèm đếm chỉ số thay vì chết vòng lặp, và kiểm toán nguồn phát Tombstone.</li>
</ol></div>

<h3>Ở công ty làm thế nào</h3>
<ol>
  <li><strong>Ghim tên mọi nút có trạng thái và lưu ảnh chụp <code>topology.describe()</code> vào Git:</strong> Khi review PR, đội bắt buộc phải có <code>Named.as()</code>, <code>Materialized.as()</code>, <code>Repartitioned.as()</code> và một bài test CI so đầu ra <code>topology.describe()</code> với tệp mẫu để không ai vô tình đẻ thêm topic repartition hay đổi tên State Store làm gãy bản deploy.</li>
  <li><strong>Chạy ứng dụng stateful trên StatefulSet có ổ đĩa bền vững + Standby Replica:</strong> Ghép persistent volume cho <code>state.dir</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">Kubernetes 5.2</a>), <code>num.standby.replicas=1</code> và thành viên tĩnh <code>group.instance.id</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>) để những lần nâng cấp cuốn chiếu không buộc tải lại hàng chục GB changelog.</li>
  <li><strong>Quy ước tên &amp; phân quyền ACL bám theo <code>application.id</code>:</strong> Đặt tên ứng dụng rõ miền và phiên bản như <code>labflow-room-stats-v1</code>. Cấp ACL <code>READ</code> cho topic nguồn, <code>WRITE</code> cho topic đích và <code>ALL</code> giới hạn chặt trên tiền tố <code>labflow-room-stats-v1-*</code> cho các topic changelog/repartition nội bộ (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</li>
  <li><strong>Test siêu nhanh bằng <code>TopologyTestDriver</code> kết hợp Testcontainers:</strong> Mọi PR chạy test logic (tombstone, key rỗng, số đếm sau repartition) trong vài mili-giây bằng <code>TopologyTestDriver</code>; khi gộp nhánh mới chạy Testcontainers Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) để kiểm Serdes và giao dịch <code>exactly_once_v2</code> thật.</li>
  <li><strong>Giám sát chuyên biệt cho Kafka Streams &amp; runbook <code>UncaughtExceptionHandler</code>:</strong> Ngoài consumer lag (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>), phải đo <code>KafkaStreams.State</code>, dung lượng đĩa RocksDB và thời gian restore. Luôn đăng ký <code>setUncaughtExceptionHandler</code> rõ ràng (chọn <code>REPLACE_THREAD</code>, <code>SHUTDOWN_CLIENT</code> hay <code>SHUTDOWN_APPLICATION</code>) và có runbook khi cần reset ứng dụng (<code>kafka-streams-application-reset.sh</code> — chỉ chạy trong khung bảo trì có kiểm soát!).</li>
  <li><strong>Biết điểm dừng của Kafka Streams:</strong> Với bài toán biến đổi luồng gọn trong phạm vi microservice Java/Spring Boot, Kafka Streams cực nhẹ về vận hành; khi đội phân tích cần gõ SQL trực tiếp trên luồng hoặc cần quản lý trạng thái cỡ hàng TB qua nhiều nhóm lớn, hãy cân nhắc ksqlDB hoặc Apache Flink (<a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Bài 8.3</a>).</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher:</strong> <em><code>KStream</code> và <code>KTable</code> khác nhau ở đâu, và chuyện gì xảy ra khi một bản ghi có <code>value = null</code> đi vào từng loại?</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> <code>KStream</code> là luồng sự kiện chỉ ghi nối (<code>INSERT</code>-only), cùng một key xuất hiện nhiều lần đều được giữ và xử lý độc lập; <code>KTable</code> là bảng trạng thái mới nhất theo từng key (<code>UPSERT</code>), bản ghi mới cùng key sẽ ghi đè bản cũ. Bản ghi <code>value = null</code> đi vào <code>KTable</code> là Tombstone để xoá key đó khỏi bảng, còn trong <code>KStream</code> nó chỉ là một sự kiện bình thường có payload rỗng.</li>
      <li><strong>Hỏi đào sâu "vì sao":</strong> <em>Vì sao topic nguồn nuôi <code>KTable</code> nên bật <code>cleanup.policy=compact</code> thay vì để mặc định <code>delete</code>?</em> (Mặc định <code>builder.table()</code> tạo changelog nén riêng nên <code>compact</code> trên topic nguồn là <em>nên bật</em> chứ không bắt buộc tuyệt đối — nhưng cực kỳ cần thiết để các key ít biến động quá 7 ngày không biến mất khi bật tối ưu <code>topology.optimization=reuse.ktable.source.topics</code>, khi dùng <code>GlobalKTable</code> vốn luôn nạp lại từ topic nguồn, hoặc khi reset/đổi sang <code>application.id</code> mới đọc lại từ offset 0.)</li>
      <li><strong>Lỗi hay gặp:</strong> Nói "KTable là bảng lưu trong PostgreSQL" — sai, nó dựa trên topic Kafka và lưu cục bộ trong State Store nhúng (RocksDB).</li>
    </ul>
  </li>
  <li><strong>Junior (0–1 năm):</strong> <em>Kafka Streams khác gì Kafka Connect, và vì sao không tự viết vòng lặp Consumer + Producer cho khoẻ?</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Kafka Connect chuyên chép dữ liệu giữa Kafka và hệ thống ngoài (CSDL, Elasticsearch, S3) với SMT không trạng thái; Kafka Streams xử lý luồng Kafka &rarr; Kafka ngay bên trong tiến trình ứng dụng. So với tự viết Consumer + Producer, Kafka Streams lo trọn việc chia Stream Task theo partition, RocksDB State Store cục bộ, khôi phục từ Changelog Topic, tự động tạo Repartition Topic khi đổi key và bật <code>exactly_once_v2</code> bằng một dòng cấu hình.</li>
      <li><strong>Hỏi đào sâu "vì sao":</strong> <em>Đội viết Node.js có import thẳng Apache Kafka Streams được không?</em> (Không, thư viện chính chủ chỉ chạy trên JVM; đội Node.js hoặc tự viết pipe không trạng thái bằng Node, hoặc chạy kèm một microservice Spring Boot Kafka Streams nhỏ cho việc stateful, hoặc dùng ksqlDB/Flink.)</li>
      <li><strong>Lỗi hay gặp:</strong> Nhầm rằng Kafka Streams phải cài riêng một cụm master/worker như Spark hay Flink — thực tế nó là thư viện nằm ngay trong app của bạn.</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 năm):</strong> <em>Vì sao gọi <code>map()</code> trước <code>groupByKey().count()</code> lại đắt hơn <code>mapValues()</code> rất nhiều — và nếu container bị xoá sạch đĩa cục bộ thì dữ liệu trong RocksDB có mất không?</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> <code>map()</code> bị đánh dấu là phép toán đổi key kể cả khi bạn trả lại y nguyên key cũ, khiến Kafka Streams cắt Topology làm 2 Sub-topology và đẩy mọi bản ghi qua một Repartition Topic nội bộ (tốn thêm mạng, đĩa broker và độ trễ); <code>mapValues()</code> cam kết giữ nguyên key nên không sinh repartition. Khi mất đĩa cục bộ, trạng thái RocksDB KHÔNG mất vĩnh viễn vì mọi thay đổi đã được sao lưu sang Changelog Topic nén theo khoá trên Kafka; thực thể thay thế đọc lại changelog để dựng lại State Store.</li>
      <li><strong>Hỏi đào sâu "vì sao":</strong> <em>Với topology không repartition (1 Sub-topology), tăng từ 4 lên 8 container khi topic nguồn chỉ có 4 partition thì tốc độ có tăng gấp đôi không?</em> (Không, 4 container thừa sẽ ngồi chơi đối với tác vụ hoạt động vì 1 Sub-topology chỉ sinh 4 active Stream Task — dù nếu bật <code>num.standby.replicas=1</code>, các container dư vẫn gánh task standby ấm; còn nếu topology tách làm 2 Sub-topology qua repartition thì có 4 + 4 = 8 task nên cả 8 container đều có việc!)</li>
      <li><strong>Lỗi hay gặp:</strong> Nghĩ rằng chỉ cần gọi <code>selectKey()</code> là lập tức sinh Repartition Topic — thực chất Kafka Streams chỉ tạo repartition khi phía sau có phép toán stateful (<code>groupByKey</code>, <code>aggregate</code>, <code>join</code>) đòi hỏi các bản ghi cùng key nằm chung một task!</li>
    </ul>
  </li>
  <li><strong>Senior (3+ năm):</strong> <em><code>processing.guarantee=exactly_once_v2</code> trong Kafka Streams hoạt động thế nào, phạm vi đảm bảo dừng ở đâu, và làm sao tránh thời gian chết lâu khi rolling-deploy một ứng dụng stateful có State Store 20 GB?</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> <code>exactly_once_v2</code> dùng Kafka Transaction (KIP-447) gói cả ba thao tác ghi topic đích, ghi changelog State Store và commit offset đầu vào vào một giao dịch nguyên tử, còn bước khôi phục và mọi consumer phía sau đọc topic đích đặt <code>isolation.level=read_committed</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>) sẽ bỏ qua bản ghi của transaction bị abort — chặn hoàn toàn việc cộng trùng (quên đặt <code>read_committed</code> ở consumer phía sau vẫn sẽ thấy bản ghi abort!). Đảm bảo này dừng đúng tại ranh giới cụm Kafka (Kafka &rarr; Kafka): mọi lời gọi HTTP hay ghi CSDL bên ngoài nằm trong processor đều KHÔNG nằm trong giao dịch và phải tách sang topic đích + consumer idempotent. Để rolling deploy không mất hàng phút tải lại 20 GB changelog, gắn ổ đĩa bền vững cho <code>state.dir</code> (StatefulSet), bật <code>num.standby.replicas=1</code>, ghim tên nút (<code>Materialized.as</code>) và dùng static membership (<code>group.instance.id</code>).</li>
      <li><strong>Hỏi đào sâu "vì sao":</strong> <em>Chuyện gì vỡ nếu ai đó tăng số partition của topic đầu vào trên một ứng dụng Kafka Streams stateful đang chạy?</em> (Ánh xạ key &rarr; partition đổi, key mới bay sang task khác với State Store lịch sử của nó và làm gãy các phép join — xem <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a>; bắt buộc phải di trú sang topic mới + <code>application.id</code> mới.)</li>
      <li><strong>Lỗi hay gặp:</strong> Khẳng định <code>exactly_once_v2</code> đảm bảo lệnh gửi email hay trừ tiền VNPay đặt trong <code>peek()</code>/<code>mapValues()</code> chỉ chạy đúng một lần!</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Thử nghiệm bỏ Tombstone và thêm sự kiện trên KStream vs KTable:</strong> Chạy lại Demo 1 với Tombstone tắt và thêm 1 lượt trả phòng cho <code>LAB-A101</code>:
      <pre><code class="language-bash">INCLUDE_TOMBSTONE=false EXTRA_BOOKING=1 node chay/kafka-8-1-kafka-streams/01-mo-phong-kstream-vs-ktable.mjs</code></pre>
      Kiểm chứng rằng <code>KTable</code> giờ giữ lại <strong>3 phòng</strong> (<code>LAB-C303</code> không bị xoá, <code>LAB-A101</code> đổi về <code>AVAILABLE</code> nên <code>đang bận=1, đang trống=2</code>), trong khi tổng phút đọc từ <code>KTable</code> tụt sâu hơn nữa còn <strong>45 phút</strong> so với tổng mọi bản ghi của <code>KStream</code> là <strong>360 phút</strong> (gồm cả 45 phút từ bản ghi hỏng <code>key=null</code>; bản ghi hợp lệ là <strong>315 phút</strong>).</li>
    <li><strong>Tận mắt thấy StreamThread ngồi chơi trên Topology 1 Sub-topology khi bật quá số partition:</strong> Chạy Demo 2 với 3 thực thể &times; 2 luồng trên topic 4 partition:
      <pre><code class="language-bash">PARTITIONS=4 INSTANCES=3 THREADS=2 node chay/kafka-8-1-kafka-streams/02-mo-phong-topology-repartition.mjs</code></pre>
      Xác nhận Mục 1 (Topology 1 Sub-topology không repartition, 4 task <code>0_0..0_3</code>, giả định <code>num.standby.replicas=0</code>) in <code>Tổng StreamThread              : 6 (3 instance x 2 thread) -&gt; hoạt động=4 | ngồi chơi=2</code>, đồng thời Mục 3 chỉ rõ khi thêm Sub-topology 1 sau repartition thì tổng số task tăng gấp đôi lên <code>4+4=8 task</code> (và nếu bật standby replica thì thực thể dư sẽ nhận task standby thay vì ngồi không).</li>
    <li><strong>So sánh Bản sao ấm (Standby) vs Khôi phục nguội từ Changelog:</strong> Chạy Demo 3 khi tắt bản sao dự bị:
      <pre><code class="language-bash">CRASH_AFTER=6 STANDBY_REPLICAS=0 node chay/kafka-8-1-kafka-streams/03-mo-phong-stateful-store-changelog-eos.mjs</code></pre>
      Xác nhận Kịch bản C vẫn đạt <strong><code>saiLệch=0đ</code></strong> (nhờ <code>exactly_once_v2</code>), nhưng <code>restoreĐọcChangelog</code> nhảy từ <code>0 (bản sao ấm)</code> lên <code>6 (nguội)</code> — thấy tận mắt giá trị của <code>num.standby.replicas</code>.</li>
    <li><strong>Bài tập tự vẽ Topology cho LabFlow:</strong> Giả sử LabFlow có topic <code>labflow.iot.telemetry</code> (6 partition, key = <code>sensorId</code>, payload có <code>roomId</code>, <code>tempC</code>, <code>ts</code>). Bạn cần hai đầu ra: (a) lọc cảnh báo khi <code>tempC &gt; 40</code> đẩy sang <code>labflow.iot.alerts</code> (giữ nguyên key), và (b) đếm tổng số lần cảnh báo theo từng <code>roomId</code> đẩy ra <code>labflow.room.alert-counts</code>. Hãy tự vẽ trên giấy: nhánh nào stateless, nhánh nào stateful, nhánh nào phát sinh Repartition Topic, và số StreamThread hoạt động tối đa có ích trên toàn bộ các thực thể là bao nhiêu? <em>(Tự đối chiếu: nhánh (a) là stateless, nằm trong Sub-topology 0 gồm 6 task <code>0_0..0_5</code>, 0 repartition, 0 RocksDB; nhánh (b) đổi key <code>sensorId &rarr; roomId</code> + <code>count()</code> nên là stateful, sinh 1 Repartition Topic 6 partition + Sub-topology 1 gồm thêm 6 task <code>1_0..1_5</code> + 1 Changelog Topic nén + kho RocksDB; tổng số task của cả Topology = <strong>6 + 6 = 12 task</strong>, nên số StreamThread hoạt động tối đa có ích = <strong>12</strong> — chỉ bằng 6 nếu chỉ có riêng nhánh (a) không repartition!)</em></li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba biến thể lệnh chạy mượt trên máy bạn và khớp đúng các con số trên (<code>3 phòng</code> / <code>45 phút</code>, <code>ngồi chơi=2</code> ở Mục 1 của Demo 2 với Topology 1 Sub-topology, <code>restoreĐọcChangelog=6</code> với <code>saiLệch=0đ</code>), đồng thời bạn tự giải thích được không nhìn tài liệu vì sao <code>mapValues()</code> tránh được repartition còn <code>selectKey() + count()</code> sinh thêm Sub-topology thứ hai và nhân đôi số task.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Kafka Streams (thư viện xử lý luồng)</span><span class="v">Thư viện JVM chính thức của Apache Kafka (từ 0.10) nhúng xử lý luồng liên tục ngay trong ứng dụng mà không cần cụm riêng.</span></div>
  <div class="kv"><span class="k">KStream (luồng sự kiện)</span><span class="v">Dòng sự kiện chỉ ghi nối (<code>INSERT</code>-only), mỗi bản ghi là một sự kiện độc lập và cùng key không ghi đè nhau.</span></div>
  <div class="kv"><span class="k">KTable (bảng trạng thái)</span><span class="v">Bảng nhật ký thay đổi phân mảnh theo partition (<code>UPSERT</code>/<code>DELETE</code>) giữ giá trị mới nhất mỗi key; Tombstone <code>value = null</code> xoá key.</span></div>
  <div class="kv"><span class="k">GlobalKTable (bảng tham chiếu toàn cục)</span><span class="v">Bảng không phân mảnh, chép trọn mọi partition về mọi thực thể ứng dụng — chỉ dùng cho dữ liệu danh mục nhỏ, ít đổi.</span></div>
  <div class="kv"><span class="k">Topology &amp; Sub-topology (đồ thị xử lý &amp; đồ thị con)</span><span class="v">Đồ thị DAG nối nút nguồn, xử lý và đích; bị cắt thành các đồ thị con khi bước đổi key nối vào phép toán stateful qua Repartition Topic.</span></div>
  <div class="kv"><span class="k">Stream Task (tác vụ luồng)</span><span class="v">Đơn vị chạy song song giao cho một <code>StreamThread</code>; tạo theo từng Sub-topology (bằng số partition đầu vào lớn nhất của Sub-topology đó) rồi cộng dồn qua mọi Sub-topology.</span></div>
  <div class="kv"><span class="k">State Store &amp; Changelog Topic (kho trạng thái &amp; nhật ký thay đổi)</span><span class="v">Kho khoá–giá trị cục bộ (RocksDB tại <code>state.dir</code>) sao lưu song song sang topic nén theo khoá trên Kafka để khôi phục sau khi sập.</span></div>
  <div class="kv"><span class="k">Standby Replica (bản sao dự bị ấm)</span><span class="v">Bản sao State Store chạy ngầm trên thực thể khác (<code>num.standby.replicas</code>) bám sát changelog để rút ngắn thời gian chuyển mạch khi có máy chết.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Thư viện, không phải cụm riêng:</strong> Kafka Streams nhúng ngay trong ứng dụng Java/Spring Boot và mở rộng ngang qua Consumer Group (<code>application.id</code>), tối đa bằng tổng số Stream Task của các Sub-topology (và các thực thể dư vẫn có thể giữ task standby ấm khi <code>num.standby.replicas &gt; 0</code>).</li>
  <li><strong>Chọn KStream vs KTable có chủ đích:</strong> dùng <code>KStream</code> cho lịch sử sự kiện bất biến (chỉ <code>INSERT</code>) và <code>KTable</code> (nên dùng topic <code>compact</code>, luôn có key khác null) cho trạng thái hiện tại (<code>UPSERT</code> + Tombstone <code>DELETE</code>).</li>
  <li><strong>Cảnh giác Repartition Topic ẩn:</strong> đổi key trước phép toán stateful sẽ tách Topology làm hai Sub-topology; luôn dùng <code>mapValues()</code> thay vì <code>map()</code> khi không đổi key và soi đồ thị bằng <code>topology.describe()</code>.</li>
  <li><strong>Stateful = RocksDB cục bộ + Changelog nén theo khoá:</strong> đọc–ghi micro-giây đi kèm độ bền nhờ Changelog Topic; gắn ổ đĩa bền vững cho <code>state.dir</code> và đặt <code>num.standby.replicas=1</code> để rolling deploy không kéo dài nhiều phút.</li>
  <li><strong>Một dòng EOS cho Kafka &rarr; Kafka:</strong> bật <code>processing.guarantee=exactly_once_v2</code> để chặn cộng trùng khi sập, đồng thời bắt buộc đặt <code>isolation.level=read_committed</code> trên mọi consumer phía sau đọc topic đích (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>), và tách hẳn các lời gọi HTTP/CSDL ngoài ra khỏi processor.</li>
  <li><strong>Bước tiếp theo (<a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a>):</strong> khi đã nắm vững KStream, KTable, Task và State Store, bạn sẽ xây dựng cửa sổ thời gian (tumbling, hopping, session), đếm theo phút và join luồng với bảng!</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka Streams</span><span class="lc-sub">Hướng dẫn đầy đủ về Streams DSL, Processor API, kiến trúc State Store, ước lượng tài nguyên và nâng cấp.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka 4.x &amp; Bảng cấu hình</span><span class="lc-sub">Nguồn chuẩn kiểm tra mọi tham số mặc định của Kafka Streams, broker, transaction và log compaction.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Hướng dẫn &amp; mẫu thiết kế Kafka Streams</span><span class="lc-sub">Bài hướng dẫn trực quan về Stream–Table Duality, repartition, TopologyTestDriver và xử lý stateful.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka — Tài liệu tham chiếu</span><span class="lc-sub">Tài liệu chính thức về @EnableKafkaStreams, StreamsBuilderFactoryBean và cấu hình YAML Spring Boot.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare (2022) — Xử lý 1 nghìn tỉ tin nhắn liên dịch vụ</span><span class="lc-sub">Kinh nghiệm vận hành 14 cụm Kafka (~330 node) và kỷ luật một kiểu Protobuf mỗi topic.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare (2023) — Tự khởi động lại Kafka consumer bất thường</span><span class="lc-sub">Vì sao theo dõi tiến triển offset/lag vượt trội kiểm tra kết nối ngây thơ khi chạy Kafka consumer trên Kubernetes.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.2 — Windows, aggregations and joins|||8.2 — Cửa sổ thời gian, gom nhóm và join",
      slug: "kafka-8-2-window-join",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu Event Time, Stream Time và Grace Period; phân biệt Tumbling, Hopping, Session và Sliding Window; đếm theo phút có suppress() không spam cảnh báo; và join KStream với KTable/GlobalKTable cùng quy tắc đồng phân vùng qua 3 mô phỏng chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.2 · Stream processing</span>
<h2>Time windows, aggregations, and stream–table joins turn endless Kafka logs into live metrics and enriched events</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a>, you learned how Kafka Streams models events as <code>KStream</code>, current state as <code>KTable</code>, and local RocksDB State Stores backed by Changelog Topics. Yet real monitoring and business dashboards rarely ask "how many bookings happened since the beginning of time?" — they ask <strong>"how many check-ins hit room <code>LAB-A101</code> in the last 1 minute?"</strong>, <strong>"how long was this student's active session?"</strong>, and <strong>"which building and capacity belong to each booking event as it arrives?"</strong> In this lesson, you will master <strong>Event Time vs Processing Time</strong>, <strong>Tumbling / Hopping / Session windows</strong>, <strong>windowed aggregations with <code>suppress()</code></strong>, and <strong>Stream–Table / GlobalKTable / Stream–Stream joins</strong> through three runnable Node.js simulations.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-6-2-group-by">PostgreSQL 6.2 — GROUP BY</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-5-1-inner-join">PostgreSQL 5.1 — INNER JOIN</a>, and <a href="/courses/postgresql/learn?lessonSlug=postgresql-8-1-window-la-gi">PostgreSQL 8.1 — SQL Window Functions</a>: you already know how to group rows, compute aggregates, and join tables on finite SQL datasets where every row is already sitting on disk before the query runs. <strong>We will not repeat SQL syntax here</strong> — instead, this lesson tackles what changes when your data is an <em>unbounded</em> Kafka stream where rows never stop arriving, network delays deliver events out of order, and joins must execute across partitioned Stream Tasks.</p></div>

<p><em>Scope boundary:</em> core <code>KStream</code>/<code>KTable</code>/RocksDB mechanics were covered in <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a>; SQL-based stream engines (ksqlDB and Apache Flink) come next in <a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Lesson 8.3</a>; Event Sourcing and CQRS boundaries appear in <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Lesson 8.4</a>. Deeper watermark theory across big-data engines will be covered in <a href="/courses/data-engineering/learn?lessonSlug=dataeng-10-2-cua-so">Data Engineering 10.2</a> and <a href="/courses/spark-lakehouse/learn?lessonSlug=spark-lh-2-3-join-agg-window">Spark &amp; Lakehouse 2.3</a>, while fixed/sliding windows specifically for API rate limiting will be covered in <a href="/courses/ddos-protection/learn?lessonSlug=ddos-10-2-thuat-toan">DDoS Protection 10.2</a>.</p>

<h3>1. Event Time, Stream Time, and Grace Period: why "count per minute" is harder than it looks</h3>
<p>Suppose LabFlow's badge reader in room <code>LAB-A101</code> records a student swiping in at <code>10:00:55</code>. Just then, the lab's Wi-Fi drops for 17 seconds. The reader buffers the swipe locally and finally sends it to Kafka at <code>10:01:12</code>. Which minute bucket should that swipe belong to: <strong><code>10:00</code></strong> (when the student actually walked in) or <strong><code>10:01</code></strong> (when the Kafka broker received it)?</p>

<p><strong>Everyday analogy:</strong> Think of mailing a scholarship application by post. <strong>Event Time (thời điểm sự kiện)</strong> is the <strong>postmark stamped when you dropped the letter into the mailbox</strong>. <strong>Processing Time (thời điểm xử lý)</strong> is the <strong>day the admissions clerk opens the envelope</strong>. And <strong>Grace Period (thời gian ân hạn)</strong> is the <strong>extra wait window after the deadline</strong> — for example, "applications postmarked before 17:00 are accepted if the postman delivers them within 15 extra minutes; anything arriving after 17:15 is rejected as too late."</p>

<p>Before placing any record into a time window, Kafka Streams runs a small pluggable function called a <strong><code>TimestampExtractor</code></strong> to decide what timestamp that record carries (by default it reads the timestamp stored in the Kafka record header, or you can parse a field such as <code>createdAt</code> from the JSON payload). In Apache Kafka (since version 0.10, which added a timestamp field to every record), Kafka Streams supports three distinct time notions:</p>
<ul>
  <li><strong>Event Time (<code>CreateTime</code> — default):</strong> The timestamp stamped by the producer (or extracted from the payload by a custom <code>TimestampExtractor</code>) representing when the event truly occurred. Replaying yesterday's topic today still puts yesterday's swipes into yesterday's exact minutes!</li>
  <li><strong>Ingestion Time (<code>LogAppendTime</code>):</strong> The timestamp stamped by the Kafka broker when it appends the record to the partition log. Useful when untrusted edge devices have broken clocks, but loses network-delay precision.</li>
  <li><strong>Processing Time (<code>WallclockTimestampExtractor</code>):</strong> The local system clock of the Kafka Streams consumer thread at the moment it reads the record. Simple, but non-deterministic — replaying a topic from offset 0 dumps an entire week of history into "this current minute"!</li>
</ul>

<p>Because a distributed stream processor cannot look at a wall clock to decide when all delayed events for minute <code>10:00</code> have finished arriving, Kafka Streams maintains a per-task internal clock called <strong>Stream Time</strong>: the <strong>highest event timestamp observed so far</strong> by that Stream Task (every incoming record updates <code>streamTime = max(streamTime, eventTs)</code>; it only moves forward, never backward). A window <code>[start, end)</code> stays open for out-of-order late records until Stream Time crosses <code>end + grace</code>, after which older stragglers are <strong>dropped</strong> and counted in <code>dropped-records-total</code>.</p>

<p><strong>Worked calculation:</strong> Take the 1-minute window <code>[10:00:00..10:01:00)</code> (seconds <code>[0, 60)</code>) with <code>grace = 15s</code>: its closing threshold is <code>windowEnd + grace = 60s + 15s = 75s</code>. When event <code>E3</code> (<code>eventTime = 70s</code>) arrives, <code>streamTime</code> advances to <code>70s</code>. When delayed swipe <code>E4</code> (<code>eventTime = 55s</code>) arrives next, <code>streamTime</code> stays <code>70s &lt;= 75s</code>, so window <code>[0, 60)</code> is still open and accepts <code>E4</code>. Once <code>E5</code> (<code>eventTime = 100s</code>) arrives, <code>streamTime</code> jumps to <code>100s &gt; 75s</code>, closing <code>[0, 60)</code> permanently so late swipe <code>E6</code> (<code>eventTime = 50s</code>) is dropped. <em>(Boundary note: at the exact boundary <code>end + grace</code>, Kafka Streams treats a window as closed/emittable at <code>streamTime &gt;= end + grace</code>, matching Demo 2, whereas Demo 1 drops strictly past the boundary at <code>streamTime &gt; end + grace</code> — both agree for every timestamp beyond 75s.)</em></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Extract Event Timestamp &amp; Advance Stream Time</span><span class="lz-d"><code>TimestampExtractor</code> reads the record's timestamp (e.g., <code>10:00:55</code>) and advances the task's monotonic clock: <code>streamTime = max(streamTime, eventTs)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Map to Window Bucket(s)</span><span class="lz-d">Kafka Streams computes which window(s) <code>[start, end)</code> cover <code>eventTs</code> (one window for Tumbling, multiple for Hopping, dynamic for Session).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Check Grace Period</span><span class="lz-d">While Stream Time has not crossed <code>end + grace</code> (e.g., <code>70s &lt;= 75s</code>), the window stays open and updates the local RocksDB WindowStore + Changelog Topic.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Close &amp; Drop Late Records</span><span class="lz-d">Once Stream Time passes <code>end + grace</code> (e.g., <code>100s &gt; 75s</code>), the window is permanently closed; older stragglers are dropped and increment <code>dropped-records-total</code>.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Time Semantics</th>
      <th>Who stamps it?</th>
      <th>Handles Wi-Fi / consumer lag?</th>
      <th>Deterministic on replay?</th>
      <th>Typical use case</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Event Time</strong> (<code>CreateTime</code>)</td>
      <td>Producer / payload field</td>
      <td>Yes (within <code>grace</code>)</td>
      <td>Yes — same results on replay</td>
      <td>Billing, room-usage stats, IoT metrics, fraud detection</td>
    </tr>
    <tr>
      <td><strong>Ingestion Time</strong> (<code>LogAppendTime</code>)</td>
      <td>Kafka Broker leader</td>
      <td>No (ignores producer-to-broker delay)</td>
      <td>Yes — broker timestamp is stored in log</td>
      <td>Untrusted mobile/IoT clocks where server receipt time suffices</td>
    </tr>
    <tr>
      <td><strong>Processing Time</strong> (Wall clock)</td>
      <td>StreamThread local clock</td>
      <td>No (lag spikes skew buckets)</td>
      <td>No — replay collapses history into "now"</td>
      <td>Rough live ops throughput counters where replay is never needed</td>
    </tr>
  </tbody>
</table>

<h3>2. Four Window Types in Kafka Streams: Tumbling, Hopping, Session, and Sliding</h3>
<p>Every window cuts an infinite stream into finite time slices per key, but they slice time in four very different ways:</p>
<ul>
  <li><strong>Tumbling Window (fixed, non-overlapping):</strong> <em>Everyday analogy:</em> <strong>Back-to-back 1-hour lab attendance sheets or duty shifts</strong> (<code>07:00–08:00</code>, <code>08:00–09:00</code>, <code>09:00–10:00</code>). Fixed size, aligned to exact clock hours (epoch-aligned), zero gaps, zero overlap — every event belongs to <strong>strictly one</strong> window. API: <code>TimeWindows.ofSizeAndGrace(Duration.ofMinutes(1), Duration.ofSeconds(15))</code>. Best for: "bookings per minute", "revenue per hour".</li>
  <li><strong>Hopping Window (Cửa sổ nhảy — fixed size, overlapping):</strong> <em>Everyday analogy:</em> <strong>A rolling 5-minute alert check refreshed every 1 minute</strong> (<code>10:00–10:05</code>, <code>10:01–10:06</code>, <code>10:02–10:07</code>). Defined by both <code>size</code> and a smaller <code>advanceBy</code> step. Because windows overlap, <strong>one event can land in multiple windows</strong> (specifically <code>size / advance</code> windows). API: <code>TimeWindows.ofSizeAndGrace(...).advanceBy(...)</code>. Best for: "moving average temperature over the last 5 minutes, updated every 30 seconds".</li>
  <li><strong>Session Window (Cửa sổ phiên — activity-driven, variable length):</strong> <em>Everyday analogy:</em> <strong>A student browsing the LabFlow portal</strong>. No fixed clock grid! A session begins at the first click and keeps extending as long as the next click arrives within the <strong>inactivity gap</strong> (e.g., 45 seconds or 5 minutes). If a late event arrives right in the middle of a gap between two separate sessions, Kafka Streams <strong>merges both sessions into one larger session</strong>! API: <code>SessionWindows.ofInactivityGapAndGrace(gap, grace)</code>. Best for: user click sessions, active lab occupancy bursts.</li>
  <li><strong>Sliding Window (Cửa sổ trượt theo sự kiện — event-driven boundaries):</strong> Do not confuse this with Hopping! In Kafka Streams, <code>SlidingWindows.ofTimeDifferenceAndGrace(timeDifference, grace)</code> creates windows anchored strictly to <em>actual event timestamps</em> (only recalculating when an event enters or exits the range), rather than fixed clock ticks — saving storage when you want exact "within 5 minutes of each other" aggregations without generating empty hopping buckets.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Window Type</th>
      <th>Fixed clock boundaries?</th>
      <th>Can 1 event hit &gt; 1 window?</th>
      <th>Merges on late bridge?</th>
      <th>Kafka Streams DSL API</th>
      <th>LabFlow example</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tumbling</strong></td>
      <td>Yes (epoch-aligned)</td>
      <td>No (exactly 1)</td>
      <td>No</td>
      <td><code>TimeWindows.ofSizeAndGrace(size, grace)</code></td>
      <td>Count badge swipes per exact 1-minute bucket</td>
    </tr>
    <tr>
      <td><strong>Hopping</strong></td>
      <td>Yes (fixed step)</td>
      <td>Yes (<code>size / advance</code>)</td>
      <td>No</td>
      <td><code>TimeWindows.ofSizeAndGrace(...).advanceBy(step)</code></td>
      <td>Rolling 1-minute count updated every 30s</td>
    </tr>
    <tr>
      <td><strong>Session</strong></td>
      <td>No (data-driven)</td>
      <td>No (1 active session, may merge)</td>
      <td>Yes!</td>
      <td><code>SessionWindows.ofInactivityGapAndGrace(gap, grace)</code></td>
      <td>Group continuous student portal clicks into visits</td>
    </tr>
    <tr>
      <td><strong>Sliding</strong></td>
      <td>No (anchored to events)</td>
      <td>Yes (event-triggered)</td>
      <td>No</td>
      <td><code>SlidingWindows.ofTimeDifferenceAndGrace(diff, grace)</code></td>
      <td>Max temperature delta across any 60s span</td>
    </tr>
  </tbody>
</table>

<h4>Demo 1 (pure Node.js simulation): Tumbling vs Hopping vs Session with late events &amp; session merging</h4>
<p>Run this standalone Node.js simulation (measured on the authoring machine: macOS arm64, Node v26.8.1 — timing on your machine may differ, though every count below is deterministic). It feeds 8 LabFlow badge-swipe events for <code>LAB-A101</code> — including <code>E4</code> delayed by <strong>17 seconds</strong> (<code>eventSec=55s</code>, <code>arriveSec=72s</code>; still accepted because grace checks <code>streamTime</code> against <code>windowEnd + grace</code>, NOT record delivery delay: here <code>streamTime=70s &lt;= 60s + 15s = 75s</code>), <code>E6</code> delayed by <strong>52 seconds</strong> (<code>eventSec=50s</code>, <code>arriveSec=102s</code>; dropped because <code>E5</code> already pushed <code>streamTime</code> to <code>100s &gt; 75s</code>), and <code>E8</code> arriving late right between two sessions to bridge and merge them:</p>

<pre><code class="language-bash">node chay/kafka-8-2-window-join/01-mo-phong-cua-so-thoi-gian.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-8-2-window-join/01-mo-phong-cua-so-thoi-gian.mjs</span>
function runTumbling(list, useEventTime) {
  const counts = new Map();
  let streamTime = 0, dropped = 0;
  for (const e of list) {
    const ts = useEventTime ? e.eventSec : e.arriveSec;
    if (ts &gt; streamTime) streamTime = ts;
    const start = Math.floor(ts / TUMBLING_SIZE) * TUMBLING_SIZE;
    const end = start + TUMBLING_SIZE;
    <span class="tok-comment">// Window closes once streamTime &gt; end + GRACE_SEC (Event Time)</span>
    if (useEventTime &amp;&amp; streamTime &gt; end + GRACE_SEC) {
      dropped++;
      continue;
    }
    const key = '[' + fmt(start) + '..' + fmt(end) + ')';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return { counts, dropped };
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: TUMBLING=60s | HOP=60s/30s | GRACE=15s | SESSION_GAP=45s
Tổng sự kiện đầu vào cho LAB-A101: 8

--- 1) TUMBLING 60s (Event Time vs Processing Time) ---
Event Time (chuẩn, grace=15s):
  [10:00:00..10:01:00) -&gt; 3 lượt
  [10:01:00..10:02:00) -&gt; 2 lượt
  [10:02:00..10:03:00) -&gt; 2 lượt
  droppedLate=1 (bản ghi đến trễ sau khi cửa sổ hết ân hạn)
Processing Time (nhóm theo lúc tới broker — sai lệch phút!):
  [10:00:00..10:01:00) -&gt; 2 lượt
  [10:01:00..10:02:00) -&gt; 4 lượt
  [10:02:00..10:03:00) -&gt; 2 lượt

--- 2) HOPPING (size=60s, advance=30s — 1 sự kiện có thể nằm trong 2 cửa sổ) ---
  [10:00:00..10:01:00) -&gt; 3 lượt
  [10:00:30..10:01:30) -&gt; 4 lượt
  [10:01:00..10:02:00) -&gt; 2 lượt
  [10:01:30..10:02:30) -&gt; 2 lượt
  [10:02:00..10:03:00) -&gt; 2 lượt
  [10:02:30..10:03:30) -&gt; 1 lượt
  Tổng cộng dồn các cửa sổ=14 (&gt; 8 sự kiện gốc vì chồng lấn) | droppedAssignments=1

--- 3) SESSION (inactivityGap=45s, grace=60s) ---
  Phiên #1: [10:00:10..10:02:35] -&gt; 8 sự kiện (E1,E2,E3,E4,E5,E6,E7,E8)
  Số lần gộp phiên (session merges)=1 | droppedLate=0</div>

<p>Read those three sections carefully — every single number teaches a vital production truth:</p>
<ul>
  <li><strong>Event Time vs Processing Time:</strong> Under Event Time with <code>grace=15s</code>, window <code>[10:00:00..10:01:00)</code> (<code>[0s, 60s)</code>) stays open until <code>windowEnd + grace = 60s + 15s = 75s</code>. Even though <code>E4</code> (swiped at <code>10:00:55</code>, arrived at <code>10:01:12</code>) was delayed by 17 seconds, <code>streamTime</code> at arrival is only <code>70s &lt;= 75s</code>, so <code>E4</code> is rescued into minute <code>10:00</code> (count = 3). Meanwhile <code>E6</code> (swiped at <code>10:00:50</code>, arrived at <code>10:01:42</code>, 52s late, after <code>E5</code> pushed <code>streamTime</code> to <code>100s &gt; 75s</code>) is dropped (<code>droppedLate=1</code>). Under Processing Time, both <code>E4</code> and <code>E6</code> pollute minute <code>10:01</code>, inflating it falsely from <code>2</code> to <code>4</code>!</li>
  <li><strong>Hopping overlap:</strong> Look at <code>Tổng cộng dồn các cửa sổ=14</code> from only <code>8</code> input events — because each event belongs to two overlapping 60s/30s buckets. Notice also that <code>E6</code> (at <code>50s</code>, when <code>streamTime=100s</code>) was dropped from <code>[10:00:00..10:01:00)</code> (cutoff <code>60s + 15s = 75s</code>, and <code>100s &gt; 75s</code>), yet still accepted into <code>[10:00:30..10:01:30)</code> (cutoff <code>90s + 15s = 105s</code>, and <code>100s &lt;= 105s</code>)!</li>
  <li><strong>Session merging:</strong> After <code>E5</code> (at <code>100s</code>), <code>E7</code> arrives at <code>155s</code> (gap <code>55s &gt; 45s</code>), starting a second session. Then late event <code>E8</code> arrives with timestamp <code>125s</code> — within <code>45s</code> of BOTH sessions (<code>125 - 100 = 25s</code> and <code>155 - 125 = 30s</code>) — triggering <code>session merges=1</code> and collapsing them into one continuous session <code>[10:00:10..10:02:35]</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>ofSizeWithNoGrace(...)</code> on mobile/IoT streams, or summing Hopping windows as total revenue.</strong> Two classic mistakes happen every week in student and junior projects: (1) setting <code>grace = 0</code> (<code>ofSizeWithNoGrace</code>), which immediately drops every single event delayed by even 1 millisecond across a minute boundary; and (2) letting a BI dashboard run <code>SUM(count)</code> across Hopping windows, which silently double- or triple-counts every booking! Always choose a realistic grace period based on measured producer delay, and use <strong>Tumbling</strong> windows whenever downstream totals will be summed.</p></div>

<h3>3. Windowed Aggregations: <code>count()</code>, <code>reduce()</code>, <code>aggregate()</code>, and <code>suppress()</code></h3>
<p>Once you call <code>.groupByKey().windowedBy(...)</code> on a <code>KStream</code>, Kafka Streams gives you three stateful aggregation operators — all backed by a local <strong>RocksDB WindowStore</strong> plus a compacted-and-retained Changelog Topic (<a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a>):</p>
<ul>
  <li><strong><code>count()</code>:</strong> Counts records per <code>(key, window)</code> and outputs a <code>KTable&lt;Windowed&lt;K&gt;, Long&gt;</code>. Simplest way to build "check-ins per room per minute".</li>
  <li><strong><code>reduce((aggVal, newVal) -&gt; ...)</code>:</strong> Combines values when the input and output share the <strong>exact same type</strong> (e.g., summing integers or keeping the maximum temperature).</li>
  <li><strong><code>aggregate(initializer, aggregator, Materialized)</code>:</strong> The Swiss-army knife when the accumulated object differs from the input event — for instance, turning individual sensor readings <code>{ tempC }</code> into a running <code>{ count, sumTemp, maxTemp }</code> stats object so you can compute average temperature per minute.</li>
</ul>

<p><strong>The surprise that trips up almost every beginner:</strong> A windowed aggregation does <strong>NOT</strong> wait until the minute ends to emit its output! Because the output is a <code>KTable&lt;Windowed&lt;K&gt;, V&gt;</code>, Kafka Streams emits intermediate updates whenever its internal record cache (<code>statestore.cache.max.bytes</code>, flushed every <code>commit.interval.ms</code>) flushes. Because default caching coalesces consecutive updates for the same key within a commit interval, the exact number of updates emitted is <strong>not fixed</strong> (it is usually fewer than one per input record). Still, whenever multiple flushes occur during minute <code>10:00</code> (or when caching is disabled), a naive downstream consumer with rule <code>count &gt;= 3</code> can receive multiple intermediate updates such as <code>count=3</code>, <code>count=4</code>, and <code>count=5</code> — firing <strong>duplicate Slack/Telegram alerts for the exact same minute</strong>!</p>

<p><strong>Fix 1 — <code>suppress(Suppressed.untilWindowCloses(...))</code>:</strong> Think of <code>suppress()</code> as an <strong>exam proctor holding all answer sheets until the bell rings plus 10 seconds of grace time, then handing in one final grade sheet per student</strong>. Chaining <code>.suppress(Suppressed.untilWindowCloses(Suppressed.BufferConfig.maxBytes(10_000_000L).shutDownWhenFull()))</code> buffers intermediate updates in RAM and emits <strong>strictly ONE final record per <code>(key, window)</code></strong> once <code>streamTime &gt;= windowEnd + grace</code>. Notice the mandatory <code>.shutDownWhenFull()</code>: <code>untilWindowCloses</code> only accepts a <code>StrictBufferConfig</code> (whereas <code>maxBytes()</code> / <code>withMaxRecords()</code> return an <code>EagerBufferConfig</code> that will not compile without it; <code>.unbounded()</code> compiles too, but is strictly for toy demos). The trade-off is clear: if the RAM buffer hits its byte/record cap, the app <strong>shuts down cleanly instead of emitting partial results early</strong>.</p>

<p><strong>Fix 2 (Idiomatic option since Kafka 3.3, KIP-825 — opt-in; the default is <code>onWindowUpdate()</code>) — <code>EmitStrategy.onWindowClose()</code>:</strong> In modern Apache Kafka Streams (3.3+ and 4.x), the default emit strategy for windowed aggregations is still <code>EmitStrategy.onWindowUpdate()</code>, so you must opt in explicitly with <code>.windowedBy(...).emitStrategy(EmitStrategy.onWindowClose())</code> (<a href="https://kafka.apache.org/documentation/streams/" target="_blank" rel="noopener">Apache Kafka Streams docs</a>) to emit strictly final results. Unlike <code>suppress()</code>, <code>EmitStrategy.onWindowClose()</code> works across <code>TimeWindows</code>, <code>SessionWindows</code>, and <code>SlidingWindows</code> <strong>without allocating a separate in-memory suppression buffer</strong> (it reads final records straight from the WindowStore, avoiding buffer-full shutdowns). However, it shares the exact same Stream Time behavior — a quiet partition still pauses window closure until a newer event arrives.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>groupByKey().windowedBy(TimeWindows)</code></div><div class="lz-nsub">Groups records by key (e.g., <code>roomId</code>) and maps each record's Event Time into its 1-minute bucket.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>count()</code> / <code>aggregate()</code> &rarr; RocksDB WindowStore</div><div class="lz-nsub">Updates running count inside local RocksDB segments and backs up each mutation to the internal Changelog Topic.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>suppress(untilWindowCloses)</code></div><div class="lz-nsub">Holds intermediate counts in a RAM buffer until <code>streamTime &gt;= windowEnd + grace</code>; absorbs noisy updates <code>1 -&gt; 2 -&gt; 3 -&gt; 4 -&gt; 5</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Single Final Emit &rarr; Alert Topic</div><div class="lz-nsub">Emits exactly ONE final result (<code>LAB-A101@[10:00..10:01) = 5</code>) downstream so alerting services send 1 clean alert instead of spamming.</div></div></div>
</div>

<h4>Demo 2 (pure Node.js simulation): minute-by-minute alerting WITHOUT vs WITH <code>suppress()</code></h4>
<p>Run Demo 2 to see the difference between continuous updates and <code>suppress(untilWindowCloses)</code> — including the "quiet partition" trap on the last window. Note that Mode A simulates <strong>record caching disabled (<code>statestore.cache.max.bytes = 0</code>)</strong>, emitting one update per input record (<code>updatesEmitted=11</code>); in real Kafka Streams with default caching enabled, coalescing makes the actual update count smaller and dependent on cache size and <code>commit.interval.ms</code>, yet still never guaranteed to emit just once per window without <code>suppress()</code> or <code>EmitStrategy.onWindowClose()</code>:</p>

<pre><code class="language-bash">node chay/kafka-8-2-window-join/02-mo-phong-gom-nhom-suppress.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-8-2-window-join/02-mo-phong-gom-nhom-suppress.mjs</span>
<span class="tok-comment">// Flush windows whose (end + GRACE_SEC) has passed according to current streamTime</span>
for (const [k, w] of [...buffer.entries()]) {
  if (streamTime &gt;= w.end + GRACE_SEC) {
    buffer.delete(k);
    finalEmits++;
    emitted.push(k + ' finalCount=' + w.count + ' (xả khi streamTime=' + streamTime + 's)');
    if (w.count &gt;= THRESHOLD) {
      alertsSent++;
      alertLog.push('ALERT ' + k + ' finalCount=' + w.count);
    }
  }
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: WIN=60s | GRACE=10s | THRESHOLD&gt;=3 | SEND_HEARTBEAT=false
Tổng bản ghi check-in: 11

--- Chế độ A: KHÔNG suppress() (giả định cache = 0 — phát mỗi bản ghi) ---
  updatesEmitted=11 | alertsSent=5 (gửi trùng nhiều lần cho cùng 1 phút!)
  -&gt; LAB-A101@[10:00..10:01) count=3 (tại t=29s)
  -&gt; LAB-A101@[10:00..10:01) count=4 (tại t=45s)
  -&gt; LAB-A101@[10:00..10:01) count=5 (tại t=58s)
  -&gt; LAB-A101@[10:02..10:03) count=3 (tại t=151s)
  -&gt; LAB-A101@[10:02..10:03) count=4 (tại t=165s)

--- Chế độ B: CÓ suppress(untilWindowCloses) ---
  finalEmits=2 | alertsSent=1 | stillBuffered=1
  emit:  LAB-A101@[10:00..10:01) finalCount=5 (xả khi streamTime=72s)
  emit:  LAB-A101@[10:01..10:02) finalCount=2 (xả khi streamTime=135s)
  alert: ALERT LAB-A101@[10:00..10:01) finalCount=5
  CHÚ Ý (đang chờ trong buffer vì streamTime chưa vượt end+grace): LAB-A101@[10:02..10:03)</div>

<p>Look at Mode A vs Mode B: with record cache disabled (<code>cache = 0</code>), Mode A emitted 11 updates and fired <code>alertsSent=5</code> for just two busy minutes (3 spam alerts during <code>10:00</code> alone — in real Kafka Streams with caching on, the exact count varies with <code>statestore.cache.max.bytes</code> and <code>commit.interval.ms</code>, but duplicates still happen across commits). Mode B emitted exactly <strong>1</strong> clean alert for <code>10:00</code> (<code>finalCount=5</code>), and cleanly skipped alerting on <code>10:01</code> (<code>finalCount=2 &lt; 3</code>). Now look at the bottom line of Mode B: <strong><code>stillBuffered=1</code> for <code>[10:02..10:03)</code>!</strong> Why did <code>10:02</code> not emit yet even though its count reached 4? Because the last event arrived at <code>t=165s</code>, and the window only closes when <code>streamTime &gt;= 180 + 10 = 190s</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>suppress(untilWindowCloses)</code> on a quiet partition and thinking your app froze.</strong> In Kafka Streams, <code>suppress()</code> is driven purely by <strong>Stream Time</strong> (incoming record timestamps on that partition), NOT wall-clock time. On a low-traffic topic — such as LabFlow late at night when the last student leaves at <code>21:02</code> and nobody swipes again until <code>07:00</code> next morning — the suppressed <code>21:02</code> result will sit in RAM for 10 hours until the morning swipe advances Stream Time! <em>Workarounds:</em> either accept continuous updates + idempotent downstream deduplication (if you need real-time alerting without waiting), send periodic lightweight heartbeat/punctuation markers on quiet partitions, or use the Processor API with wall-clock <code>Punctuator</code>.</p></div>

<h3>4. Joins in Kafka Streams: Stream–Table, Stream–GlobalKTable, Stream–Stream, and Table–Table</h3>
<p>In a microservices architecture, a booking event in <code>labflow.bookings</code> is usually thin (<a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Lesson 5.1</a>): it carries <code>{ bookingId, roomId: "LAB-A101", user: "khanh" }</code>, without the building name or room capacity. Meanwhile, room metadata lives in PostgreSQL and streams into a compacted topic <code>labflow.rooms.ref</code> via Debezium CDC (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>). Calling PostgreSQL over the network for every single Kafka event would crush the database under load. Instead, Kafka Streams joins the stream directly against a local RocksDB table in microseconds!</p>

<p><strong>Everyday analogies for the four join types:</strong></p>
<ol>
  <li><strong><code>KStream</code> &times; <code>KTable</code> Join (Enrichment Lookup — most common):</strong> Like a <strong>supermarket cashier scanning an item barcode (the stream) and looking up its current price in the price binder (the KTable)</strong>. <em>Trigger rule:</em> ONLY a new record on the <code>KStream</code> side triggers a join output! Updating a room's capacity in the <code>KTable</code> later does <em>not</em> retroactively re-emit yesterday's bookings — it only enriches future bookings arriving after the update.</li>
  <li><strong><code>KStream</code> &times; <code>GlobalKTable</code> Join (Foreign-Key Broadcast Lookup):</strong> Like <strong>every cashier having a complete photocopied store directory booklet on their counter</strong>. Because every app instance holds <em>all</em> partitions of the <code>GlobalKTable</code>, your <code>KStream</code> does NOT need to be keyed by <code>roomId</code> (it can stay keyed by <code>bookingId</code>!), you extract the lookup key dynamically via a <code>KeyValueMapper</code> (<code>(bookingId, booking) -&gt; booking.roomId</code>), and you require <strong>zero repartitioning and zero co-partitioning</strong>! Use strictly for small, slow-changing reference tables.</li>
  <li><strong><code>KStream</code> &times; <code>KStream</code> Join (Windowed Event Correlation):</strong> Like <strong>matching a student's lab-door badge-in swipe with an equipment checkout scan within &plusmn;5 minutes</strong>. Both sides are unbounded streams, so a Stream–Stream join <strong>MUST</strong> specify a <code>JoinWindows.ofTimeDifferenceAndGrace(...)</code> — otherwise both RocksDB stores would grow infinitely until the disk explodes. Either side arriving within the window triggers output.</li>
  <li><strong><code>KTable</code> &times; <code>KTable</code> Join (Materialized View):</strong> Like a <strong>live SQL view</strong> joining <code>rooms</code> and <code>room_quotas</code>. A change on <em>either</em> table immediately updates the resulting <code>KTable</code>. Kafka Streams also supports a <em>Foreign-Key Table–Table join</em> (where the left table's value holds the right table's primary key): under the hood it uses two internal topics — a <em>subscription</em> topic (left asks right for the foreign key) and a <em>response</em> topic (right returns the joined value back to left's partition) — trading extra network hops for flexibility.</li>
</ol>

<h4>The #1 Rule of Partitioned Joins: Co-partitioning</h4>
<p>Before diving into the rule, keep three quick terms in mind: a <strong>State Store</strong> is the local embedded database (RocksDB by default) inside each Stream Task that holds table or window state on disk; a <strong>Repartition Topic</strong> is an internal Kafka topic Streams automatically creates whenever a stream's key changes (e.g., via <code>selectKey</code>) so records are re-shuffled into matching partitions; and <strong><code>murmur2</code></strong> is the default fast deterministic hash function Kafka's Java producer uses to map a key's bytes to a partition (<code>murmur2(key) % numPartitions</code>).</p>

<p>For <code>KStream–KTable</code>, <code>KStream–KStream</code>, and Primary-Key <code>KTable–KTable</code> joins, Kafka Streams performs joins <strong>locally inside each Stream Task</strong> — Task 2 only reads Partition 2 of the left topic and Partition 2 of the right topic. Therefore, both input topics MUST satisfy <strong>Co-partitioning</strong>:</p>
<ul>
  <li><strong>Exact same partition count</strong> (e.g., both <code>labflow.bookings</code> and <code>labflow.rooms.ref</code> have 4 partitions). If counts differ (such as 4p &times; 6p), Kafka Streams refuses to start with a <code>TopologyException</code>.</li>
  <li><strong>Exact same key type, serializer, and partitioner</strong> (e.g., both use <code>StringSerializer</code> + default <code>murmur2</code> hashing on <code>roomId</code>). Beware: if one service is written in Node.js with a legacy partitioner (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>) and another in Java with <code>murmur2</code> — even when BOTH topics have 4 partitions — Kafka Streams starts with zero error, yet the same key <code>LAB-A101</code> can hash to two different partitions on left and right, causing <strong>silent missed joins</strong>!</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Co-partitioned (4p &times; 4p, same hash)</span><span class="lz-v">In Demo 3 (FNV-1a), <code>LAB-A101</code> hashes to <code>p=2</code> on BOTH topics &rarr; Task 2 reads <code>bookings[p=2]</code> and hits local RocksDB <code>rooms[p=2]</code> &rarr; <strong>100% matched in microseconds</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Mismatched hash (4p &times; 4p, FNV-1a vs Jenkins)</span><span class="lz-v">Same partition count so no <code>TopologyException</code> (unlike 4p &times; 6p, which fails at startup), yet <code>LAB-A101</code> lands in <code>bookings[p=2]</code> (Task 2) while its metadata sits in <code>rooms[p=0]</code> (Task 0) &rarr; Task 2 sees <code>null</code> &rarr; <strong>silent data loss on <code>innerJoin</code></strong>!</span></div>
  <div class="lz-layer"><span class="lz-k">GlobalKTable (4p &times; 2p)</span><span class="lz-v">Every Task holds ALL rooms locally &rarr; Stream stays keyed by <code>bookingId</code>, looks up by foreign key <code>roomId</code> &rarr; <strong>0 repartitions, 0 missed joins</strong> (small tables only).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Join Pair</th>
      <th>What triggers output?</th>
      <th>Window required?</th>
      <th>Co-partitioning required?</th>
      <th>Inner / Left / Outer</th>
      <th>LabFlow use case</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>KStream</code> &times; <code>KTable</code></td>
      <td>Left <code>KStream</code> only</td>
      <td>No</td>
      <td>Yes (same key + partitions)</td>
      <td>Inner, Left</td>
      <td>Enrich bookings with room capacity &amp; building</td>
    </tr>
    <tr>
      <td><code>KStream</code> &times; <code>GlobalKTable</code></td>
      <td>Left <code>KStream</code> only</td>
      <td>No</td>
      <td>No (supports foreign key!)</td>
      <td>Inner, Left</td>
      <td>Enrich <code>bookingId</code>-keyed stream with 10 buildings</td>
    </tr>
    <tr>
      <td><code>KStream</code> &times; <code>KStream</code></td>
      <td>Either stream</td>
      <td>Yes (<code>JoinWindows</code>)</td>
      <td>Yes</td>
      <td>Inner, Left, Outer</td>
      <td>Match badge-in swipe with equipment checkout (&plusmn;5m)</td>
    </tr>
    <tr>
      <td><code>KTable</code> &times; <code>KTable</code></td>
      <td>Either table</td>
      <td>No</td>
      <td>Yes (primary key); No (foreign key)</td>
      <td>Inner, Left, Outer</td>
      <td>Maintain live combined view of room + quota state</td>
    </tr>
  </tbody>
</table>

<h4>Demo 3 (pure Node.js simulation): Co-partitioned Join vs Mismatched Hash (4p &times; 4p) vs <code>GlobalKTable</code></h4>
<p>Run Demo 3. It replays room metadata updates (including <code>LAB-A101</code> upgrading capacity from 30 to 45 at <code>t=20s</code>) alongside 5 bookings (including unknown room <code>LAB-Z999</code>) across three scenarios. Note that this simulation uses deterministic <strong>FNV-1a</strong> and <strong>Jenkins</strong> hash functions (NOT Java Kafka client's <code>murmur2</code>). Case B keeps the <strong>exact same 4 partitions (<code>4p x 4p</code>)</strong> on both sides while changing only the right producer's hash function — reproducing the real-world bug where Kafka Streams starts with zero <code>TopologyException</code> (whereas mismatched partition counts like <code>4p x 6p</code> fail fast at startup) yet silently drops joins:</p>

<pre><code class="language-bash">node chay/kafka-8-2-window-join/03-mo-phong-join-luong-bang.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-8-2-window-join/03-mo-phong-join-luong-bang.mjs</span>
function runPartitionedJoin(numParts, leftHash, rightHash) {
  const localTables = Array.from({ length: numParts }, () =&gt; new Map());
  let innerMatched = 0, innerDropped = 0, leftMatched = 0, leftNull = 0;

  for (const e of events) {
    if (e.src === 'TABLE') {
      const p = rightHash(e.key, numParts);
      localTables[p].set(e.key, e.val);
    } else {
      const p = leftHash(e.roomId, numParts);
      const room = localTables[p]?.get(e.roomId) ?? null;
      if (room) { innerMatched++; leftMatched++; }
      else { innerDropped++; leftNull++; }
    }
  }
  return { innerMatched, innerDropped, leftMatched, leftNull };
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: NUM_PARTS=4 | COLD_TABLE_DELAY=false | hash=FNV-1a vs Jenkins (không phải murmur2)

--- Trường hợp A: Đồng phân vùng chuẩn (4p x 4p, cùng hash FNV-1a) — KStream join KTable ---
  BK-01 (LAB-A101, p=2) -&gt; Alpha, cap=30
  BK-02 (LAB-B202, p=1) -&gt; Beta, cap=20
  BK-03 (LAB-C303, p=0) -&gt; Gamma, cap=40
  BK-04 (LAB-A101, p=2) -&gt; Alpha, cap=45
  BK-05 (LAB-Z999, p=0) -&gt; NULL (innerJoin BỎ QUA, leftJoin giữ null)
  innerJoin: matched=4 | dropped=1
  leftJoin:  matched=4 | nullRight=1

--- Trường hợp B: CÙNG 4p x 4p nhưng LỆCH hàm băm (FNV-1a vs Jenkins) — mất khớp âm thầm! ---
  BK-01 (LAB-A101, p=2) -&gt; NULL (innerJoin BỎ QUA, leftJoin giữ null) [lệch hash: bảng nằm ở rooms[p=0]!]
  BK-02 (LAB-B202, p=1) -&gt; Beta, cap=20
  BK-03 (LAB-C303, p=0) -&gt; NULL (innerJoin BỎ QUA, leftJoin giữ null) [lệch hash: bảng nằm ở rooms[p=2]!]
  BK-04 (LAB-A101, p=2) -&gt; NULL (innerJoin BỎ QUA, leftJoin giữ null) [lệch hash: bảng nằm ở rooms[p=0]!]
  BK-05 (LAB-Z999, p=0) -&gt; NULL (innerJoin BỎ QUA, leftJoin giữ null)
  innerJoin: matched=1 | dropped=4 (không TopologyException, nhưng mất khớp âm thầm!)

--- Trường hợp C: KStream (key=bookingId, 4p) leftJoin GlobalKTable (2p, foreignKey=roomId) ---
  matched=4 | nullRight=1 | repartitionWrites=0</div>

<p>Notice four crucial findings in that output: (1) In Case A, <code>BK-01</code> (at <code>t=10s</code>) gets <code>cap=30</code> while <code>BK-04</code> (at <code>t=25s</code>, after the room update at <code>t=20s</code>) gets <code>cap=45</code> — proving temporal point-in-time enrichment; (2) In Case A, <code>BK-05</code> (<code>LAB-Z999</code>) is silently discarded by <code>innerJoin</code> (<code>dropped=1</code>) whereas <code>leftJoin</code> preserves it with <code>nullRight=1</code> so your alerting pipeline can flag an unregistered room; (3) In Case B, even with identical <code>4p x 4p</code> partition counts (no <code>TopologyException</code>!), using FNV-1a on the stream and Jenkins on the table puts <code>LAB-A101</code> in <code>bookings[p=2]</code> vs <code>rooms[p=0]</code> and <code>LAB-C303</code> in <code>bookings[p=0]</code> vs <code>rooms[p=2]</code> — silently dropping matches down to <code>matched=1 | dropped=4</code> (only <code>LAB-B202</code> happened by chance to collide on <code>p=1</code>!); and (4) Case C achieves <code>matched=4</code> with <code>repartitionWrites=0</code> using <code>GlobalKTable</code> even though the stream stays keyed by <code>bookingId</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — joining a <code>KStream</code> with a <code>KTable</code> before the CDC table record arrives (out-of-order race).</strong> Imagine an admin creates room <code>LAB-A101</code> in PostgreSQL and a student books it 1 second later. If the booking event reaches Kafka Streams 200 ms before Debezium delivers the room's CDC row to <code>labflow.rooms.ref</code>, a <code>KStream.join(KTable)</code> looks up an empty table and drops the booking (<code>innerJoin</code>) or outputs <code>null</code> (<code>leftJoin</code>)! Worse, because a table update does NOT retroactively trigger a <code>KStream–KTable</code> join, that missed join is gone forever! Understand how <code>max.task.idle.ms</code> works since Kafka 3.0 (KIP-695): <code>0</code> (the default) waits until the task has attempted to fetch from every input partition (so it will not process a stream record while it knows the broker already has unfetched records on the table partition), <strong>but does not wait for records that have not yet arrived on the broker</strong> (such as our 200 ms delayed CDC row); a positive value <code>N</code> waits up to <code>N</code> ms for not-yet-arrived data on empty partitions; and <code>-1</code> disables task idling completely. <em>Mitigations:</em> set a positive <code>max.task.idle.ms</code> so the task pauses briefly for in-flight CDC rows that have not reached the broker yet; use a <strong>versioned state store</strong> (Kafka 3.5+, <code>Stores.persistentVersionedKeyValueStore(...)</code>) on the <code>KTable</code> so late or out-of-order stream records look up the table's value <em>as of the stream record's exact Event Time</em> rather than only the latest row; combine with <code>leftJoin</code> + a retry/enrichment DLQ for genuinely unarrived rows; and finish initial table snapshots before enabling high-volume stream producers during migrations.</p></div>

<h3>5. Real Apache Kafka 4.x Streams Code (Java DSL &amp; Spring Boot) — and the Node.js Perspective</h3>
<p><em>(The code blocks in this section are not executed here — they require an Apache Kafka 4.4.0 broker set up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> plus JVM/Node dependencies; equivalent windowing, suppression, and join behavior has been verified in Demos 1–3 above.)</em></p>

<h4>5.1 Minimum runnable config + Tumbling 1-minute count with Grace Period &amp; <code>suppress()</code> (Java Kafka Streams DSL)</h4>
<p>Every Kafka Streams app needs at least four properties to start: <code>application.id</code> (also acts as consumer group ID and prefix for internal changelog/repartition topics), <code>bootstrap.servers</code>, <code>default.key.serde</code> / <code>default.value.serde</code>, and optionally <code>processing.guarantee</code>. Note that <code>at_least_once</code> is the default; enabling <code>exactly_once_v2</code> guarantees read–process–write exactly-once semantics <strong>strictly within Kafka topics and State Stores</strong> — external side effects (sending Slack/email, writing to PostgreSQL or Redis) still require idempotent consumers or the Outbox pattern.</p>

<pre><code class="language-java"><span class="tok-comment">// Apache Kafka 4.x Streams DSL (not executed in this lesson — needs Kafka broker &amp; kafka-streams JAR)</span>
import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.streams.KafkaStreams;
import org.apache.kafka.streams.StreamsBuilder;
import org.apache.kafka.streams.StreamsConfig;
import org.apache.kafka.streams.kstream.*;
import java.time.Duration;
import java.util.Properties;

<span class="tok-comment">// Minimum runnable Properties (in Spring Boot, set the same keys under spring.kafka.streams.*)</span>
Properties props = new Properties();
props.put(StreamsConfig.APPLICATION_ID_CONFIG, "labflow-window-alerts-v1");
props.put(StreamsConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
props.put(StreamsConfig.DEFAULT_KEY_SERDE_CLASS_CONFIG, Serdes.StringSerde.class);
props.put(StreamsConfig.DEFAULT_VALUE_SERDE_CLASS_CONFIG, Serdes.StringSerde.class);
<span class="tok-comment">// Default is at_least_once; exactly_once_v2 covers Kafka-to-Kafka read/process/write only</span>
props.put(StreamsConfig.PROCESSING_GUARANTEE_CONFIG, StreamsConfig.EXACTLY_ONCE_V2);

StreamsBuilder builder = new StreamsBuilder();

KStream&lt;String, String&gt; checkins = builder.stream(
    "labflow.room.checkins",
    Consumed.with(Serdes.String(), Serdes.String())
);

checkins
    .groupByKey(Grouped.with(Serdes.String(), Serdes.String()))
    .windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofMinutes(1), Duration.ofSeconds(15)))
    <span class="tok-comment">// Modern Kafka 3.3+/4.x option (KIP-825): uncomment next line and remove .suppress(...) below</span>
    <span class="tok-comment">// .emitStrategy(EmitStrategy.onWindowClose())</span>
    .count(Materialized.as("room-checkins-1m-store"))
    <span class="tok-comment">// untilWindowCloses requires StrictBufferConfig -&gt; chain .shutDownWhenFull() (shuts down if full; no early emit)</span>
    .suppress(Suppressed.untilWindowCloses(
        Suppressed.BufferConfig.maxBytes(10_000_000L).withMaxRecords(50_000L).shutDownWhenFull()
    ))
    .toStream((windowedKey, count) -&gt;
        windowedKey.key() + "@" + windowedKey.window().startTime()
    )
    .filter((roomMinuteKey, count) -&gt; count != null &amp;&amp; count &gt;= 3L)
    .to("labflow.room.high-traffic-alerts", Produced.with(Serdes.String(), Serdes.Long()));

KafkaStreams streams = new KafkaStreams(builder.build(), props);
streams.start();</code></pre>

<h4>5.2 Session Window + <code>KStream–KTable</code> &amp; <code>KStream–GlobalKTable</code> Join (Spring Boot)</h4>
<pre><code class="language-java"><span class="tok-comment">// Spring for Apache Kafka (@EnableKafkaStreams, Lesson 6.1 &amp; 8.1 — not executed without broker)</span>
@Bean
public KStream&lt;String, String&gt; enrichAndTrackSessions(StreamsBuilder builder) {
    <span class="tok-comment">// 1) Co-partitioned Stream-Table Join (both topics: 4 partitions, key = roomId)</span>
    KStream&lt;String, String&gt; bookingsByRoom = builder.stream(
        "labflow.bookings.by-room", Consumed.with(Serdes.String(), Serdes.String())
    );
    KTable&lt;String, String&gt; roomsTable = builder.table(
        "labflow.rooms.ref",
        Consumed.with(Serdes.String(), Serdes.String()),
        Materialized.as("rooms-ref-store")
    );

    KStream&lt;String, String&gt; enriched = bookingsByRoom.leftJoin(
        roomsTable,
        (bookingJson, roomJson) -&gt; roomJson == null
            ? "{&#92;"booking&#92;":" + bookingJson + ",&#92;"room&#92;":null,&#92;"alert&#92;":&#92;"UNKNOWN_ROOM&#92;"}"
            : "{&#92;"booking&#92;":" + bookingJson + ",&#92;"room&#92;":" + roomJson + "}",
        Joined.with(Serdes.String(), Serdes.String(), Serdes.String())
    );
    enriched.to("labflow.bookings.enriched", Produced.with(Serdes.String(), Serdes.String()));

    <span class="tok-comment">// 2) Foreign-key lookup with GlobalKTable (small table: 10 campus buildings, 0 repartitions)</span>
    GlobalKTable&lt;String, String&gt; buildingsGlobal = builder.globalTable(
        "labflow.buildings.ref",
        Consumed.with(Serdes.String(), Serdes.String()),
        Materialized.as("buildings-global-store")
    );
    KStream&lt;String, String&gt; bookingsById = builder.stream(
        "labflow.bookings.by-id", Consumed.with(Serdes.String(), Serdes.String())
    );
    bookingsById.leftJoin(
        buildingsGlobal,
        (bookingId, bookingJson) -&gt; extractBuildingId(bookingJson),
        (bookingJson, buildingJson) -&gt; mergeJson(bookingJson, buildingJson)
    ).to("labflow.bookings.with-building", Produced.with(Serdes.String(), Serdes.String()));

    <span class="tok-comment">// 3) Session Window: group student portal clicks with 5-minute inactivity gap</span>
    builder.stream("labflow.portal.clicks", Consumed.with(Serdes.String(), Serdes.String()))
        .groupByKey(Grouped.with(Serdes.String(), Serdes.String()))
        .windowedBy(SessionWindows.ofInactivityGapAndGrace(Duration.ofMinutes(5), Duration.ofMinutes(1)))
        .count(Materialized.as("portal-click-sessions"))
        .toStream((wk, cnt) -&gt; wk.key() + "@" + wk.window().startTime() + ".." + wk.window().endTime())
        .to("labflow.portal.session-counts", Produced.with(Serdes.String(), Serdes.Long()));

    return enriched;
}</code></pre>

<h4>5.3 What if your backend is pure Node.js / TypeScript?</h4>
<p>Because official Apache Kafka Streams is JVM-only, a Node.js team (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a> — check maintenance activity of <code>kafkajs</code> on GitHub/npm or consider <code>@confluentinc/kafka-javascript</code>) typically picks between two practical paths depending on accuracy requirements:</p>
<ul>
  <li><strong>Pick Node.js + Redis</strong> when you only need lightweight, approximate operational counters (live traffic meters, soft rate limits) or simple read-only reference lookups (<code>HGET</code> populated by a CDC Sink in <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a>), want zero JVM footprint, and can tolerate occasional double-counting on consumer retries (<strong>no atomic Kafka–Redis EOS transaction</strong>; late events and grace cutoffs are manual).</li>
  <li><strong>Pick a dedicated Kafka Streams (JVM) / ksqlDB / Flink service</strong> when you need exact Event Time windows with Grace Period, Session merging, <code>exactly_once_v2</code> inside Kafka, or replayable stateful joins without external DB round-trips — keep your public REST/WebSocket API in Express/NestJS and consume the clean enriched/aggregated output topics from Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Lesson 8.3</a>).</li>
</ul>

<pre><code class="language-typescript"><span class="tok-comment">// Lightweight Node.js alternative: KafkaJS + Redis minute counter &amp; lookup (not executed without broker)</span>
import { Kafka } from 'kafkajs';
import Redis from 'ioredis';

const kafka = new Kafka({ clientId: 'labflow-node-window', brokers: ['localhost:9092'] });
const redis = new Redis({ host: '127.0.0.1', port: 6379 });
const consumer = kafka.consumer({ groupId: 'labflow-minute-counter-v1' });

export async function runNodeMinuteCounter() {
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.room.checkins', fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ message }) =&gt; {
      if (!message.value) return;
      const ev = JSON.parse(message.value.toString('utf8')) as { roomId: string; eventMs: number };
      <span class="tok-comment">// Bucket by Event Time (1-minute Tumbling key) and enrich from Redis hash</span>
      const minuteBucket = Math.floor(ev.eventMs / 60_000) * 60_000;
      const counterKey = 'cnt:' + ev.roomId + ':' + minuteBucket;

      const [count, roomMeta] = await Promise.all([
        redis.incr(counterKey),
        redis.hget('labflow:rooms', ev.roomId),
      ]);
      if (count === 1) await redis.expire(counterKey, 3600); <span class="tok-comment">// retain 1h in Redis</span>
      <span class="tok-comment">// Caution: at-least-once only — a consumer retry after redis.incr() will double-count!</span>
      if (count === 3) console.log('Threshold hit:', ev.roomId, roomMeta);
    },
  });
}</code></pre>

<h3>6. "What if…", Real-World Lessons (Cloudflare &amp; cuongthai.com), and the Attacker's Angle</h3>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">What if 1?</span><span class="lz-t">One phone with a wrong clock sends a 2035 timestamp?</span><span class="lz-d"><code>streamTime</code> jumps to year 2035 on that partition! Every real 2026 window closes instantly and 100% of subsequent real events are dropped as "late" until you wipe or reset the state store.</span></div>
  <div class="lz-step"><span class="lz-k">What if 2?</span><span class="lz-t">You raise <code>grace</code> from 15s to 2 hours on a Hopping window?</span><span class="lz-d">RocksDB WindowStore must keep 2+ hours of overlapping window segments open per key, and <code>suppress()</code> buffers 2 hours of updates in RAM — exploding memory, disk, and alert latency.</span></div>
  <div class="lz-step"><span class="lz-k">What if 3?</span><span class="lz-t">You put 50 million user profiles in a <code>GlobalKTable</code>?</span><span class="lz-d">Every single microservice instance downloads and stores all 50M rows on local disk instead of splitting them across partitions, triggering OOM or <code>no space left on device</code> crashes across the fleet.</span></div>
  <div class="lz-step"><span class="lz-k">What if 4?</span><span class="lz-t">You run a 24-hour <code>KStream–KStream</code> join at 10,000 events/s?</span><span class="lz-d">Both left and right tasks must persist 24 hours of raw events in RocksDB WindowStores (~864 million records per side). Keep Stream–Stream join windows short (seconds to minutes) or redesign as a KTable join!</span></div>
</div>

<h4>Real-world engineering evidence from Cloudflare</h4>
<ul>
  <li><strong>Cloudflare (19/07/2022): one Protobuf message type per topic — implication for joins:</strong> In <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (operating Kafka since 2014 across 14 clusters and ~330 nodes), Cloudflare enforced <strong>one Protobuf message type per topic</strong> on its Messagebus cluster. <em>Applying this lesson to Kafka Streams joins:</em> strict per-topic schema discipline (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>) guarantees that join keys and event-timestamp fields never drift silently across producer teams.</li>
  <li><strong>Watching offset progress catches stalled windowed pipelines (Cloudflare, 24/01/2023):</strong> In <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare showed why Kubernetes liveness probes that only verify broker connectivity miss wedged consumers — prompting offset/lag-progress health checks. For windowed aggregations using <code>suppress()</code>, a stalled consumer thread stops Stream Time cold, freezing downstream alerts even while the container appears "alive."</li>
</ul>

<div class="note-ct"><p><strong>Real-world parallel from cuongthai.com:</strong> Even without Apache Kafka, you already run the exact conceptual cousins of Tumbling and Session windows on <code>cuongthai.com</code>! First, <code>cuongthai.com</code> enforces AI anti-spam rate limits by counting <strong>questions per minute and per day per IP</strong> (fixed Tumbling counters). Second, in CT Work (the project-management tool inside <code>cuongthai.com</code>), AI agents hold a task via a timed <strong>lease</strong> renewed by heartbeats, and a scanner checks every 60 seconds — if the inactivity gap expires without a heartbeat, the task flips to <code>Blocked</code> (the exact same timeout intuition behind a <strong>Session Window</strong>!). And remembering the <strong>18/08/2026</strong> disk-full incident (VPS free disk dropped to 1.8 GB on a 6 GB RAM server, plus earlier <code>exit 137</code> OOM kills during parallel builds) reminds you never to run unbounded RocksDB WindowStores or <code>BufferConfig.unbounded()</code> suppression on small boxes without strict byte caps and disk alerts (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>).</p></div>

<div class="callout danger"><p><strong>Attacker's angle (two hypothetical scenarios — not attributed to any named company):</strong></p>
<ol>
  <li><strong>Future-Timestamp Poisoning (Stream-Time Clock-Jump DoS):</strong> An attacker inspects a mobile API that forwards client-supplied <code>eventTimestamp</code> straight into Kafka as the record timestamp. The attacker sends a single crafted request stamped 1 year in the future. That partition's <code>streamTime</code> jumps forward by 1 year — immediately closing every real Tumbling/Hopping window and silently dropping 100% of legitimate users' events (including fraud-detection alerts!) as "late records." <em>Defense:</em> never trust client clocks as authoritative Event Time; stamp timestamps on the backend server (<code>CreateTime</code>) or enforce a custom <code>TimestampExtractor</code> that clamps/rejects timestamps outside <code>[now - maxPast, now + maxFuture]</code>, and alert immediately whenever <code>dropped-records-total</code> spikes!</li>
  <li><strong>Window-Overlap &amp; Unbounded-Suppression Memory Bomb:</strong> An attacker floods an unprotected endpoint with millions of synthetic keys feeding a high-overlap Hopping window (e.g., 1-hour size / 1-second advance = 3,600 buckets per event) or a topology configured with <code>Suppressed.BufferConfig.unbounded()</code>. JVM heap and local RocksDB disk fill rapidly until every stream pod dies with <code>OOMKilled</code> or <code>no space left on device</code>. <em>Defense:</em> always configure bounded suppression buffers with <code>maxBytes(...).withMaxRecords(...).shutDownWhenFull()</code> for <code>untilWindowCloses</code> (note: <code>emitEarlyWhenFull()</code> does not compile with <code>untilWindowCloses</code> and breaks the single-final-result guarantee — if you want early flushing when full, switch to <code>Suppressed.untilTimeLimit(...)</code>; or use <code>EmitStrategy.onWindowClose()</code> to avoid a separate suppress RAM buffer), keep overlap ratios sane, validate/rate-limit keys at the API edge (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2</a>), and restrict Kafka topic <code>WRITE</code> access via ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</li>
</ol></div>

<h3>How companies do it in practice</h3>
<ol>
  <li><strong>Sanitize Event Timestamps at the gate:</strong> Production topologies wrap a custom <code>TimestampExtractor</code> that clamps out-of-range future timestamps or returns a negative timestamp so Kafka Streams drops the bad record and increments <code>dropped-records-total</code> instead of jumping Stream Time. Because <code>TimestampExtractor.extract()</code> only returns a timestamp (it cannot publish to a DLQ topic), teams that need a DLQ filter or branch bad records earlier with <code>split()</code>/<code>process()</code>, or catch broken payloads in a <code>DeserializationExceptionHandler</code>.</li>
  <li><strong>Always bound <code>suppress()</code> (or use <code>EmitStrategy.onWindowClose()</code>) and alert on <code>dropped-records-total</code>:</strong> Production code forbids <code>BufferConfig.unbounded()</code> on untrusted traffic, explicitly sets <code>maxBytes(...).withMaxRecords(...).shutDownWhenFull()</code> (accepting that hitting the cap shuts the app down cleanly rather than emitting early) — or prefers <code>EmitStrategy.onWindowClose()</code> on Kafka 3.3+/4.x — and wires Prometheus/Grafana alerts (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>) on both <code>dropped-records-total</code> (grace period too short or clock jump!) and consumer lag.</li>
  <li><strong>Enforce Co-partitioning in Infrastructure-as-Code &amp; CI:</strong> Topic partition counts for join pairs are declared together in Terraform/GitOps (never created by hand, <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>), and <code>TopologyTestDriver</code> unit tests (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) verify late events, grace boundaries, session merges, and <code>leftJoin</code> null cases on every pull request.</li>
  <li><strong>Tune <code>max.task.idle.ms</code> for Stream–Table synchronization:</strong> Because the KIP-695 default <code>0</code> only waits until every input partition has been fetched (and does not wait for records not yet on the broker, whereas <code>-1</code> disables idling completely), teams set a small positive <code>max.task.idle.ms</code> (up to <code>N</code> ms) when joining fast streams with delayed CDC tables so tasks pause briefly for in-flight table records and reduce null joins.</li>
  <li><strong>Size WindowStore retention explicitly:</strong> Remember the rule <code>retention &gt;= windowSize + grace</code> (configured via <code>Materialized.withRetention(...)</code> plus the Streams application <code>StreamsConfig</code> setting <code>windowstore.changelog.additional.retention.ms</code>, default 24 hours, which is added to the changelog topic's retention) so RocksDB segments expire cleanly and never fill container disks.</li>
  <li><strong>Know when to graduate to ksqlDB or Apache Flink:</strong> When dozens of analysts need ad-hoc SQL joins across multi-terabyte state or complex multi-stream watermarks, teams step up to Flink or ksqlDB (<a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Lesson 8.3</a>).</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher:</strong> <em>Explain the difference between Tumbling, Hopping, and Session windows with a real example for each.</em>
    <ul>
      <li><strong>Model answer:</strong> Tumbling windows have fixed, non-overlapping time buckets (e.g., check-ins per exact 1-minute slot — every event falls in one bucket). Hopping windows have a fixed size but advance by a smaller step, so windows overlap and one event can be counted in several buckets (e.g., rolling 5-minute error rate updated every 1 minute). Session windows have no fixed clock grid; they group events separated by less than an inactivity gap and can merge if a late event bridges two sessions (e.g., a user's website visit with a 5-minute idle timeout).</li>
      <li><strong>Follow-up "why":</strong> <em>Why is summing the counts across Hopping windows wrong for calculating daily totals?</em> (Because overlapping windows count the same event multiple times; use Tumbling windows for additive totals.)</li>
      <li><strong>Common mistake:</strong> Confusing Hopping windows with Sliding windows or claiming Tumbling windows can overlap.</li>
    </ul>
  </li>
  <li><strong>Junior (0–1 year):</strong> <em>Why do we use Event Time instead of Processing Time for windowed metrics, and what is the Grace Period for?</em>
    <ul>
      <li><strong>Model answer:</strong> Processing Time buckets events by when the consumer happened to read them, so Wi-Fi delays, consumer restarts, or topic replays skew historical minutes. Event Time uses when the event actually occurred, making results accurate and reproducible on replay. Because out-of-order late events still arrive after a window's end time, the Grace Period keeps the window open until <code>streamTime &gt; windowEnd + grace</code> before permanently closing it and dropping older stragglers.</li>
      <li><strong>Follow-up "why":</strong> <em>What happens if you set <code>grace = 0</code>?</em> (Any event arriving even milliseconds out of order past the window boundary is silently dropped.)</li>
      <li><strong>Common mistake:</strong> Thinking the Grace Period is measured by the server's wall clock rather than Stream Time.</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 years):</strong> <em>Our 1-minute windowed alert topology is spamming Slack 10 times per minute — how do you fix it, and what new edge case does that fix introduce?</em>
    <ul>
      <li><strong>Model answer:</strong> Windowed aggregations emit continuous updates as records arrive and caches flush. Adding <code>.suppress(Suppressed.untilWindowCloses(...))</code> with a bounded buffer holds intermediate updates until <code>streamTime &gt;= windowEnd + grace</code> and emits strictly one final count per window. The trade-off/edge case: it adds <code>windowSize + grace</code> latency AND relies on incoming events to advance Stream Time — so on a quiet partition with no new traffic, the final result remains stuck in the buffer until a later record arrives.</li>
      <li><strong>Follow-up "why":</strong> <em>Why should you never use <code>BufferConfig.unbounded()</code> in production?</em> (A key flood or stalled stream time can grow the RAM buffer without limit and trigger an OOM crash.)</li>
      <li><strong>Common mistake:</strong> Assuming <code>suppress()</code> uses a background wall-clock timer to flush closed windows automatically.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years):</strong> <em>Compare <code>KStream–KTable</code> vs <code>KStream–GlobalKTable</code> joins, explain Co-partitioning, and describe two production failure modes in stream joins.</em>
    <ul>
      <li><strong>Model answer:</strong> A <code>KStream–KTable</code> join is partitioned: both topics must be co-partitioned (exact same partition count, key type, and partitioning strategy) so matching keys land in the same Stream Task for microsecond local RocksDB lookups; only the stream side triggers output. A <code>KStream–GlobalKTable</code> join replicates the entire table to every instance, allowing foreign-key joins without co-partitioning or repartitioning — but strictly for small reference tables. Two classic failure modes: (1) mismatched partitioners (e.g., Node legacy hash vs Java <code>murmur2</code>) causing silent missed joins with no startup error; and (2) out-of-order race where a stream event arrives before its CDC table row finishes loading, producing permanent <code>null</code>/dropped joins (mitigated with <code>max.task.idle.ms</code>, <code>leftJoin</code> + retry/DLQ, and pre-loading tables before enabling producers).</li>
      <li><strong>Follow-up "why":</strong> <em>What happens if a single buggy producer sends a timestamp 5 years in the future into a windowed topology?</em> (Stream Time jumps 5 years ahead, closing every active window and dropping all real incoming events as late until state is reset — defended by clamping timestamps in a custom <code>TimestampExtractor</code>.)</li>
      <li><strong>Common mistake:</strong> Putting a massive, rapidly changing table (like 20M orders or users) into a <code>GlobalKTable</code> just to avoid repartitioning.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Rescue late event <code>E6</code> and watch Session windows split:</strong> Re-run Demo 1 with a wider grace period (45s) and a tighter session inactivity gap (25s):
      <pre><code class="language-bash">GRACE_SEC=45 SESSION_GAP_SEC=25 node chay/kafka-8-2-window-join/01-mo-phong-cua-so-thoi-gian.mjs</code></pre>
      Verify that Tumbling <code>[10:00:00..10:01:00)</code> rises from <code>3</code> to <strong><code>4 lượt</code></strong> with <strong><code>droppedLate=0</code></strong> (saving <code>E6</code>!), Hopping total climbs to <strong><code>15</code></strong> with <code>droppedAssignments=0</code>, and the single 8-event session splits into <strong>4 separate sessions</strong> (<code>Phiên #1..#4</code>).</li>
    <li><strong>Unstick the buffered <code>10:02</code> window with a heartbeat event:</strong> Re-run Demo 2 with <code>SEND_HEARTBEAT=true</code> to push Stream Time past <code>190s</code>:
      <pre><code class="language-bash">SEND_HEARTBEAT=true node chay/kafka-8-2-window-join/02-mo-phong-gom-nhom-suppress.mjs</code></pre>
      Confirm that Mode B now flushes <code>LAB-A101@[10:02..10:03) finalCount=4</code> (<code>finalEmits=3 | alertsSent=2</code> — strictly 2 clean alerts instead of Mode A's 5 duplicate alerts!), while the new <code>[10:03..10:04)</code> bucket enters the buffer.</li>
    <li><strong>Trigger the out-of-order cold-table join race:</strong> Re-run Demo 3 with <code>COLD_TABLE_DELAY=true</code> (simulating <code>LAB-A101</code>'s CDC row arriving at <code>t=15s</code>, 5 seconds AFTER booking <code>BK-01</code>):
      <pre><code class="language-bash">COLD_TABLE_DELAY=true node chay/kafka-8-2-window-join/03-mo-phong-join-luong-bang.mjs</code></pre>
      Verify that even with perfect <code>4p x 4p</code> co-partitioning, <code>BK-01</code> turns into <strong><code>NULL</code></strong> (<code>innerJoin: matched=3 | dropped=2</code>), while <code>BK-04</code> (after the table row arrived) still matches <code>cap=45</code> — proving why <code>KStream–KTable</code> joins are strictly point-in-time and never retroactive!</li>
    <li><strong>LabFlow architecture drill (pen &amp; paper):</strong> LabFlow needs two new streaming features: (a) trigger an alert if any IoT sensor reports 5 consecutive-minute rolling average temperature above 38&deg;C, updated every 1 minute; and (b) enrich every <code>labflow.equipment.loans</code> event (12 partitions, keyed by <code>loanId</code>) with equipment category metadata (150 rows total) AND student profile data (200,000 rows, 12 partitions keyed by <code>studentId</code>). Pick the exact window type for (a), and choose between <code>KTable</code> vs <code>GlobalKTable</code> (plus where a repartition happens) for both lookups in (b). <em>(Self-check: (a) Hopping window <code>size=5m, advance=1m</code> with <code>aggregate()</code> tracking <code>{ sum, count }</code>; (b) 150-row equipment category &rarr; <code>GlobalKTable</code> via foreign key with 0 repartitions; for 200,000-row student profiles, BOTH designs can work depending on row size and constraints: <strong>Option 1 — <code>GlobalKTable</code></strong> if each profile row is small (~hundreds of bytes, a few dozen MB total) and updates infrequently, replicating all 200k rows to every instance for 0 repartitioning; <strong>Option 2 — partitioned <code>KTable</code> (12p) + Repartition Topic</strong> (re-keying the loan stream by <code>studentId</code> before <code>leftJoin</code>) if rows are large/high-churn, pod RAM/disk is tight, or you need co-partitioned event-time synchronization / versioned lookups!)</em></li>
  </ol>
  <p><strong>Done when:</strong> All three command variants match the exact counts above (<code>4 lượt / droppedLate=0 / 4 sessions</code>, <code>finalEmits=3 / alertsSent=2</code>, and <code>BK-01 -&gt; NULL / matched=3</code>), and you can explain without notes why <code>suppress()</code> stalls on quiet partitions and when <code>GlobalKTable</code> beats <code>KTable</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Event Time vs Processing Time</span><span class="v">Event Time is when an event actually happened; Processing Time is the consumer's wall clock when reading it (non-deterministic on replay).</span></div>
  <div class="kv"><span class="k">Stream Time</span><span class="v">The highest event timestamp observed so far in a Stream Task; moves strictly forward and governs window closing and suppression.</span></div>
  <div class="kv"><span class="k">Grace Period</span><span class="v">Extra duration past a window's end time during which late out-of-order records are still accepted before being dropped.</span></div>
  <div class="kv"><span class="k">Tumbling Window</span><span class="v">Fixed-size, non-overlapping, epoch-aligned time buckets where each event belongs to strictly one window.</span></div>
  <div class="kv"><span class="k">Hopping Window</span><span class="v">Fixed-size overlapping windows advancing by a smaller step; one event can fall into multiple buckets (never sum them for totals).</span></div>
  <div class="kv"><span class="k">Session Window</span><span class="v">Dynamic activity-driven window bounded by an inactivity gap; late bridging events merge two existing sessions into one.</span></div>
  <div class="kv"><span class="k">Suppression (<code>suppress()</code>)</span><span class="v">Operator that buffers intermediate windowed updates in RAM until <code>streamTime &gt;= windowEnd + grace</code> to emit one final result.</span></div>
  <div class="kv"><span class="k">Co-partitioning</span><span class="v">Requirement that both topics in a partitioned join share identical partition counts, key types, and partitioning strategies.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Always design around Event Time + Grace Period:</strong> Processing Time corrupts metrics during lag and replays; set a realistic <code>grace</code> based on measured delay and monitor <code>dropped-records-total</code>.</li>
  <li><strong>Pick the right window shape:</strong> Tumbling for exact additive counts per minute, Hopping for smooth rolling alerts (never sum across buckets), Session for bursty user visits (expect merges), and Sliding for event-anchored ranges.</li>
  <li><strong>Stop alert spam with bounded <code>suppress()</code> or <code>EmitStrategy.onWindowClose()</code>:</strong> Windowed aggregations emit intermediate updates by default (coalesced by record cache); use <code>Suppressed.untilWindowCloses(BufferConfig.maxBytes(...).shutDownWhenFull())</code> (app shuts down if buffer fills) or modern <code>EmitStrategy.onWindowClose()</code> (Kafka 3.3+/4.x, no separate RAM buffer), and plan for quiet partitions where Stream Time pauses.</li>
  <li><strong>Co-partitioning is non-negotiable for <code>KStream–KTable</code> joins:</strong> Same partition count AND same key partitioner; use <code>GlobalKTable</code> for small reference tables when joining on a foreign key with zero repartitioning.</li>
  <li><strong>Guard against clock jumps and cold-table races:</strong> Clamp future client timestamps in a custom <code>TimestampExtractor</code>, use <code>leftJoin</code> + <code>max.task.idle.ms</code> to handle late CDC rows, and never use unbounded RAM buffers on untrusted traffic.</li>
  <li><strong>Next up (<a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Lesson 8.3</a>):</strong> see how ksqlDB lets you write these exact windows and joins in SQL, and when big workloads outgrow Kafka Streams and move to Apache Flink!</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Streams Official Documentation</span><span class="lc-sub">Authoritative reference for TimeWindows, SessionWindows, SlidingWindows, Suppressed, Joins, and TimestampExtractor.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka 4.x Documentation &amp; Configuration Reference</span><span class="lc-sub">Official config table for max.task.idle.ms, statestore.cache.max.bytes, and windowstore changelog retention.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Kafka Streams Windowing &amp; Joins Tutorials</span><span class="lc-sub">Hands-on visual guides comparing Tumbling, Hopping, Session windows, suppression, and co-partitioned joins.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference Documentation</span><span class="lc-sub">Official guide for integrating Kafka Streams topologies, Serdes, and testing inside Spring Boot applications.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering Blog (2022) — Processing 1 Trillion Messages with Kafka</span><span class="lc-sub">Lessons from running 14 Kafka clusters (~330 nodes), processing 1+ trillion messages, and enforcing one Protobuf message type per topic on Messagebus.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering Blog (2023) — Intelligent Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Why offset-progress monitoring catches stalled stream consumers that naive connectivity probes miss.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.2 · Xử lý luồng</span>
<h2>Cửa sổ thời gian, gom nhóm và join biến nhật ký Kafka vô tận thành số liệu trực tiếp và sự kiện giàu ngữ cảnh</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a>, bạn đã nắm cách Kafka Streams mô hình hoá sự kiện bằng <code>KStream</code>, trạng thái bằng <code>KTable</code> và lưu cục bộ trên RocksDB State Store kèm Changelog Topic. Nhưng bảng theo dõi thực tế hiếm khi hỏi "từ lúc mở trường tới giờ có tổng cộng bao nhiêu lượt đặt phòng?" — người vận hành cần biết <strong>"trong 1 phút vừa qua có bao nhiêu lượt quẹt thẻ vào phòng <code>LAB-A101</code>?"</strong>, <strong>"phiên thao tác vừa rồi của sinh viên kéo dài bao lâu?"</strong>, và <strong>"mỗi lượt đặt phòng vừa phát ra thuộc toà nhà nào, sức chứa bao nhiêu?"</strong>. Bài này giúp bạn làm chủ <strong>Event Time vs Processing Time</strong>, <strong>cửa sổ Tumbling / Hopping / Session</strong>, <strong>đếm theo phút có <code>suppress()</code></strong> và <strong>join luồng với bảng (<code>KTable</code> / <code>GlobalKTable</code>)</strong> qua ba mô phỏng chạy thật bằng Node.js.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-6-2-group-by">PostgreSQL 6.2 — GROUP BY</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-5-1-inner-join">PostgreSQL 5.1 — INNER JOIN</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-8-1-window-la-gi">PostgreSQL 8.1 — Hàm cửa sổ SQL</a>: bạn đã biết cách gom nhóm, đếm tổng hợp và nối bảng trên tập dữ liệu SQL hữu hạn nằm sẵn trên đĩa trước lúc chạy truy vấn. <strong>Bài này KHÔNG giảng lại cú pháp SQL</strong> — thay vào đó, ta đi thẳng vào những bài toán hoàn toàn mới khi dữ liệu là một dòng sự kiện Kafka <em>vô tận</em> không bao giờ kết thúc, mạng chập chờn làm sự kiện tới trễ/đảo thứ tự, và phép join phải chạy cục bộ trên các Stream Task phân mảnh.</p></div>

<p><em>Ranh giới bài học:</em> nền tảng <code>KStream</code>/<code>KTable</code>/RocksDB đã học ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a>; gõ SQL trực tiếp trên luồng bằng ksqlDB và chuyển sang Apache Flink xem ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Bài 8.3</a>; ranh giới Event Sourcing/CQRS xem ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Bài 8.4</a>. Lý thuyết watermark sâu trên các hệ dữ liệu lớn sẽ học kỹ ở <a href="/courses/data-engineering/learn?lessonSlug=dataeng-10-2-cua-so">Data Engineering 10.2</a> và <a href="/courses/spark-lakehouse/learn?lessonSlug=spark-lh-2-3-join-agg-window">Spark &amp; Lakehouse 2.3</a>, còn cửa sổ cố định/trượt chuyên cho chống DDoS/giới hạn tốc độ API sẽ học kỹ ở <a href="/courses/ddos-protection/learn?lessonSlug=ddos-10-2-thuat-toan">DDoS Protection 10.2</a>.</p>

<h3>1. Event Time, Stream Time và Grace Period: vì sao "đếm theo phút" lại khó hơn tưởng tượng?</h3>
<p>Giả sử đầu đọc thẻ phòng <code>LAB-A101</code> của LabFlow ghi nhận một sinh viên quẹt thẻ lúc <code>10:00:55</code>. Đúng giây đó, Wi-Fi phòng lab chập chờn mất mạng 17 giây. Đầu đọc giữ sự kiện trong bộ nhớ tạm rồi đẩy được lên Kafka lúc <code>10:01:12</code>. Lượt quẹt thẻ đó phải tính vào phút <strong><code>10:00</code></strong> (lúc sinh viên thật sự bước vào) hay phút <strong><code>10:01</code></strong> (lúc broker Kafka nhận được)?</p>

<p><strong>Liên tưởng đời thường:</strong> Hãy nghĩ tới việc nộp hồ sơ học bổng qua đường bưu điện. <strong>Event Time (thời điểm sự kiện xảy ra)</strong> là <strong>dấu bưu điện đóng lúc bạn bỏ thư vào hòm</strong>. <strong>Processing Time (thời điểm xử lý)</strong> là <strong>ngày nhân viên phòng đào tạo mở phong bì</strong>. Còn <strong>Grace Period (thời gian ân hạn)</strong> là <strong>khoảng chờ thêm sau giờ chốt sổ</strong> — ví dụ "hồ sơ đóng dấu trước 17:00 vẫn được nhận nếu bưu tá giao tới trước 17:15; thư nào tới sau 17:15 thì sổ đã khoá, loại bỏ."</p>

<p>Trước khi xếp bất kỳ bản ghi nào vào cửa sổ thời gian, Kafka Streams chạy một hàm nhỏ có thể thay đổi được gọi là <strong><code>TimestampExtractor</code></strong> để quyết định bản ghi đó mang mốc giờ nào (mặc định nó đọc trường timestamp gắn sẵn trong bản ghi Kafka, hoặc bạn tự viết để rút một trường như <code>createdAt</code> trong payload JSON). Trong Apache Kafka (từ bản 0.10 đã gắn sẵn trường timestamp vào từng bản ghi), Kafka Streams phân biệt rõ ba khái niệm thời gian:</p>
<ul>
  <li><strong>Event Time (thời điểm sự kiện — <code>CreateTime</code>, mặc định):</strong> Mốc giờ do producer đóng dấu (hoặc rút từ payload bằng <code>TimestampExtractor</code> tuỳ chỉnh) phản ánh lúc sự kiện thật sự diễn ra. Khi bạn đọc lại (replay) topic của hôm qua vào hôm nay, sự kiện vẫn rơi về đúng từng phút của hôm qua!</li>
  <li><strong>Ingestion Time (thời điểm nạp broker — <code>LogAppendTime</code>):</strong> Mốc giờ do broker leader đóng lúc ghi nối bản ghi vào log partition. Hữu ích khi thiết bị đầu cuối bị lệch đồng hồ, nhưng không bù được độ trễ từ lúc sinh sự kiện tới lúc lên tới broker.</li>
  <li><strong>Processing Time (thời điểm xử lý — <code>WallclockTimestampExtractor</code>):</strong> Đồng hồ hệ thống trên máy chạy <code>StreamThread</code> ngay lúc đọc bản ghi. Đơn giản nhưng không tất định — nếu bạn phát lại (replay) 7 ngày dữ liệu từ offset 0, toàn bộ sự kiện cả tuần sẽ bị dồn hết vào "phút hiện tại"!</li>
</ul>

<p>Vì một bộ xử lý luồng phân tán không thể nhìn đồng hồ treo tường để đoán xem mọi gói tin trễ của phút <code>10:00</code> đã tới hết chưa, Kafka Streams duy trì một đồng hồ nội bộ riêng cho từng Stream Task gọi là <strong>Stream Time (thời gian luồng)</strong>: chính là <strong>mốc Event Time lớn nhất từng thấy cho tới lúc này</strong> trên task đó (mỗi bản ghi đi vào đều cập nhật <code>streamTime = max(streamTime, eventTs)</code>; đồng hồ chỉ tiến lên, không bao giờ lùi). Một cửa sổ <code>[start, end)</code> vẫn mở cửa đón các bản ghi đến trễ/đảo thứ tự cho tới khi Stream Time vượt mốc <code>end + grace</code>, sau đó mọi bản ghi cũ hơn sẽ bị <strong>bỏ qua (dropped)</strong> và cộng vào chỉ số <code>dropped-records-total</code>.</p>

<p><strong>Tính mẫu từng bước:</strong> Xét cửa sổ 1 phút <code>[10:00:00..10:01:00)</code> (giây <code>[0, 60)</code>) với <code>grace = 15s</code>: ngưỡng đóng là <code>windowEnd + grace = 60s + 15s = 75s</code>. Khi sự kiện <code>E3</code> (<code>eventTime = 70s</code>) tới, <code>streamTime</code> tiến lên <code>70s</code>. Kế tiếp, lượt quẹt trễ <code>E4</code> (<code>eventTime = 55s</code>) tới nhưng <code>streamTime</code> vẫn là <code>70s &lt;= 75s</code>, nên cửa sổ <code>[0, 60)</code> vẫn mở và nhận <code>E4</code>. Tới khi <code>E5</code> (<code>eventTime = 100s</code>) tới, <code>streamTime</code> nhảy lên <code>100s &gt; 75s</code>, đóng vĩnh viễn cửa sổ <code>[0, 60)</code> khiến bản ghi trễ <code>E6</code> (<code>eventTime = 50s</code>) bị loại bỏ. <em>(Ghi chú về biên: ngay tại đúng mốc <code>end + grace</code>, Kafka Streams coi cửa sổ đã đóng/đủ điều kiện xả khi <code>streamTime &gt;= end + grace</code> như ở Demo 2, còn Demo 1 loại bỏ khi vượt hẳn biên <code>streamTime &gt; end + grace</code> — cả hai cho kết quả y hệt với mọi mốc giờ sau 75s.)</em></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Rút Event Timestamp &amp; đẩy Stream Time</span><span class="lz-d"><code>TimestampExtractor</code> lấy mốc giờ bản ghi (vd <code>10:00:55</code>) và đẩy đồng hồ đơn điệu của task: <code>streamTime = max(streamTime, eventTs)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ánh xạ vào cửa sổ</span><span class="lz-d">Kafka Streams tính bản ghi rơi vào những cửa sổ <code>[start, end)</code> nào (1 cửa sổ với Tumbling, nhiều cửa sổ với Hopping, phiên động với Session).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm tra ân hạn (Grace)</span><span class="lz-d">Chừng nào Stream Time chưa vượt <code>end + grace</code> (vd <code>70s &lt;= 75s</code>), cửa sổ vẫn mở: cập nhật số đếm/tổng trong RocksDB WindowStore cục bộ và ghi sang Changelog Topic.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đóng sổ &amp; bỏ bản ghi quá trễ</span><span class="lz-d">Khi Stream Time vượt qua <code>end + grace</code> (vd <code>100s &gt; 75s</code>), cửa sổ khoá vĩnh viễn; bản ghi tới muộn hơn bị loại và tăng chỉ số <code>dropped-records-total</code>.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Ngữ nghĩa thời gian</th>
      <th>Ai đóng dấu giờ?</th>
      <th>Chịu được trễ Wi-Fi / consumer lag?</th>
      <th>Kết quả giống hệt khi replay?</th>
      <th>Khi nào nên dùng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Event Time</strong> (<code>CreateTime</code>)</td>
      <td>Producer / trường trong payload</td>
      <td>Có (trong phạm vi <code>grace</code>)</td>
      <td>Có — replay cho ra đúng số cũ</td>
      <td>Tính cước, thống kê phòng lab, cảm biến IoT, phát hiện gian lận</td>
    </tr>
    <tr>
      <td><strong>Ingestion Time</strong> (<code>LogAppendTime</code>)</td>
      <td>Broker leader của partition</td>
      <td>Không (mất độ trễ trước khi tới broker)</td>
      <td>Có — mốc giờ lưu sẵn trong log</td>
      <td>Thiết bị mobile/IoT hay sai giờ, chỉ cần mốc giờ phía máy chủ</td>
    </tr>
    <tr>
      <td><strong>Processing Time</strong> (Đồng hồ máy)</td>
      <td>Đồng hồ cục bộ của <code>StreamThread</code></td>
      <td>Không (lag làm phình sai phút)</td>
      <td>Không — replay dồn cả tuần vào hiện tại</td>
      <td>Đếm lưu lượng vận hành nhanh, không bao giờ cần phát lại</td>
    </tr>
  </tbody>
</table>

<h3>2. Bốn loại cửa sổ trong Kafka Streams: Tumbling, Hopping, Session và Sliding</h3>
<p>Mọi cửa sổ đều cắt dòng sự kiện vô tận thành các lát thời gian hữu hạn theo từng key, nhưng chia lưới thời gian theo bốn cách rất khác nhau:</p>
<ul>
  <li><strong>Tumbling Window (Cửa sổ lật cố định — không chồng lấn):</strong> <em>Liên tưởng đời thường:</em> <strong>Bảng điểm danh theo từng giờ chẵn hoặc các ca trực phòng lab nối liền nhau</strong> (<code>07:00–08:00</code>, <code>08:00–09:00</code>, <code>09:00–10:00</code>). Độ dài cố định, bám mốc giờ chẵn (bám epoch), không khoảng trống, không chồng lấn — mỗi sự kiện rơi vào <strong>đúng một</strong> cửa sổ duy nhất. API: <code>TimeWindows.ofSizeAndGrace(Duration.ofMinutes(1), Duration.ofSeconds(15))</code>. Dùng cho: "số lượt đặt phòng mỗi phút", "doanh thu mỗi giờ".</li>
  <li><strong>Hopping Window (Cửa sổ nhảy — độ dài cố định, có chồng lấn):</strong> <em>Liên tưởng đời thường:</em> <strong>Kiểm tra cảnh báo 5 phút gần nhất, cứ mỗi 1 phút cập nhật lại một lần</strong> (<code>10:00–10:05</code>, <code>10:01–10:06</code>, <code>10:02–10:07</code>). Xác định bởi độ rộng <code>size</code> và bước nhảy nhỏ hơn <code>advanceBy</code>. Vì các cửa sổ gối lên nhau, <strong>một sự kiện có thể nằm trong nhiều cửa sổ</strong> (đúng <code>size / advance</code> cửa sổ). API: <code>TimeWindows.ofSizeAndGrace(...).advanceBy(...)</code>. Dùng cho: "nhiệt độ trung bình trượt 5 phút, cập nhật mỗi 30 giây".</li>
  <li><strong>Session Window (Cửa sổ phiên — co giãn theo khoảng lặng):</strong> <em>Liên tưởng đời thường:</em> <strong>Một phiên sinh viên lướt cổng đặt phòng LabFlow</strong>. Không có vạch chia giờ cố định! Phiên bắt đầu ở cú click đầu tiên và cứ kéo dài mãi chừng nào cú click tiếp theo tới trong phạm vi <strong>khoảng lặng tối đa (inactivity gap)</strong> (vd 45 giây hoặc 5 phút). Đặc biệt, nếu một sự kiện đến trễ rơi đúng giữa hai phiên tưởng đã tách rời, Kafka Streams sẽ <strong>gộp (merge) hai phiên đó thành một phiên lớn duy nhất</strong>! API: <code>SessionWindows.ofInactivityGapAndGrace(gap, grace)</code>. Dùng cho: phiên truy cập người dùng, đợt hoạt động liên tục trong phòng lab.</li>
  <li><strong>Sliding Window (Cửa sổ trượt neo theo sự kiện):</strong> Đừng nhầm với Hopping! Trong Kafka Streams, <code>SlidingWindows.ofTimeDifferenceAndGrace(timeDifference, grace)</code> tạo cửa sổ bám sát <em>mốc giờ thực tế của từng sự kiện</em> (chỉ tính lại khi có sự kiện bước vào hoặc rời khoảng thời gian), thay vì chia lưới đồng hồ cố định — tiết kiệm lưu trữ khi bạn cần gom nhóm chính xác "các sự kiện cách nhau tối đa 60 giây" mà không sinh ra hàng loạt cửa sổ rỗng.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Loại cửa sổ</th>
      <th>Mốc giờ cố định?</th>
      <th>1 sự kiện vào &gt; 1 cửa sổ?</th>
      <th>Tự gộp khi có tin bắc cầu?</th>
      <th>API trong Kafka Streams DSL</th>
      <th>Ví dụ trên LabFlow</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tumbling</strong> (lật)</td>
      <td>Có (bám mốc epoch)</td>
      <td>Không (đúng 1)</td>
      <td>Không</td>
      <td><code>TimeWindows.ofSizeAndGrace(size, grace)</code></td>
      <td>Đếm lượt quẹt thẻ chuẩn từng phút một</td>
    </tr>
    <tr>
      <td><strong>Hopping</strong> (nhảy)</td>
      <td>Có (theo bước nhảy)</td>
      <td>Có (<code>size / advance</code>)</td>
      <td>Không</td>
      <td><code>TimeWindows.ofSizeAndGrace(...).advanceBy(step)</code></td>
      <td>Đếm trượt 60 giây, cập nhật mỗi 30 giây</td>
    </tr>
    <tr>
      <td><strong>Session</strong> (phiên)</td>
      <td>Không (theo dữ liệu)</td>
      <td>Không (1 phiên, có thể gộp)</td>
      <td>Có!</td>
      <td><code>SessionWindows.ofInactivityGapAndGrace(gap, grace)</code></td>
      <td>Gom chuỗi click liên tục thành phiên lướt web</td>
    </tr>
    <tr>
      <td><strong>Sliding</strong> (trượt)</td>
      <td>Không (neo theo sự kiện)</td>
      <td>Có (kích hoạt theo sự kiện)</td>
      <td>Không</td>
      <td><code>SlidingWindows.ofTimeDifferenceAndGrace(diff, grace)</code></td>
      <td>Biên độ nhiệt độ cực đại trong mọi quãng 60 giây</td>
    </tr>
  </tbody>
</table>

<h4>Demo 1 (mô phỏng thuần Node.js): Tumbling vs Hopping vs Session với sự kiện đến trễ và gộp phiên</h4>
<p>Chạy mô phỏng độc lập dưới đây (đo trên máy soạn: macOS arm64, Node v26.8.1 — máy bạn có thể khác về tốc độ chạy, còn toàn bộ số đếm đều tất định). Chương trình bơm 8 lượt quẹt thẻ vào phòng <code>LAB-A101</code> — gồm <code>E4</code> tới trễ <strong>17 giây</strong> (<code>eventSec=55s</code>, <code>arriveSec=72s</code>; vẫn được nhận vì ân hạn không so độ trễ của bản ghi mà so <code>streamTime</code> với <code>windowEnd + grace</code>: ở đây <code>streamTime=70s &lt;= 60s + 15s = 75s</code>), <code>E6</code> tới trễ <strong>52 giây</strong> (<code>eventSec=50s</code>, <code>arriveSec=102s</code>; bị loại vì <code>E5</code> đã đẩy <code>streamTime</code> lên <code>100s &gt; 75s</code>) và <code>E8</code> đến trễ rơi đúng giữa hai phiên để bắc cầu gộp phiên:</p>

<pre><code class="language-bash">node chay/kafka-8-2-window-join/01-mo-phong-cua-so-thoi-gian.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-8-2-window-join/01-mo-phong-cua-so-thoi-gian.mjs</span>
function runTumbling(list, useEventTime) {
  const counts = new Map();
  let streamTime = 0, dropped = 0;
  for (const e of list) {
    const ts = useEventTime ? e.eventSec : e.arriveSec;
    if (ts &gt; streamTime) streamTime = ts;
    const start = Math.floor(ts / TUMBLING_SIZE) * TUMBLING_SIZE;
    const end = start + TUMBLING_SIZE;
    <span class="tok-comment">// Cửa sổ đóng khi streamTime &gt; end + GRACE_SEC (tính theo Event Time)</span>
    if (useEventTime &amp;&amp; streamTime &gt; end + GRACE_SEC) {
      dropped++;
      continue;
    }
    const key = '[' + fmt(start) + '..' + fmt(end) + ')';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return { counts, dropped };
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: TUMBLING=60s | HOP=60s/30s | GRACE=15s | SESSION_GAP=45s
Tổng sự kiện đầu vào cho LAB-A101: 8

--- 1) TUMBLING 60s (Event Time vs Processing Time) ---
Event Time (chuẩn, grace=15s):
  [10:00:00..10:01:00) -&gt; 3 lượt
  [10:01:00..10:02:00) -&gt; 2 lượt
  [10:02:00..10:03:00) -&gt; 2 lượt
  droppedLate=1 (bản ghi đến trễ sau khi cửa sổ hết ân hạn)
Processing Time (nhóm theo lúc tới broker — sai lệch phút!):
  [10:00:00..10:01:00) -&gt; 2 lượt
  [10:01:00..10:02:00) -&gt; 4 lượt
  [10:02:00..10:03:00) -&gt; 2 lượt

--- 2) HOPPING (size=60s, advance=30s — 1 sự kiện có thể nằm trong 2 cửa sổ) ---
  [10:00:00..10:01:00) -&gt; 3 lượt
  [10:00:30..10:01:30) -&gt; 4 lượt
  [10:01:00..10:02:00) -&gt; 2 lượt
  [10:01:30..10:02:30) -&gt; 2 lượt
  [10:02:00..10:03:00) -&gt; 2 lượt
  [10:02:30..10:03:30) -&gt; 1 lượt
  Tổng cộng dồn các cửa sổ=14 (&gt; 8 sự kiện gốc vì chồng lấn) | droppedAssignments=1

--- 3) SESSION (inactivityGap=45s, grace=60s) ---
  Phiên #1: [10:00:10..10:02:35] -&gt; 8 sự kiện (E1,E2,E3,E4,E5,E6,E7,E8)
  Số lần gộp phiên (session merges)=1 | droppedLate=0</div>

<p>Đọc kỹ từng con số trong ba khối kết quả trên — mỗi con số là một bài học sống còn khi chạy thật:</p>
<ul>
  <li><strong>Event Time vs Processing Time:</strong> Với Event Time và <code>grace=15s</code>, cửa sổ <code>[10:00:00..10:01:00)</code> (<code>[0s, 60s)</code>) mở tới ngưỡng <code>windowEnd + grace = 60s + 15s = 75s</code>. Dù <code>E4</code> (quẹt lúc <code>10:00:55</code>, tới lúc <code>10:01:12</code>) bị trễ 17 giây, <code>streamTime</code> lúc đó mới là <code>70s &lt;= 75s</code> nên <code>E4</code> vẫn được cứu về đúng phút <code>10:00</code> (đủ 3 lượt). Trong khi đó, <code>E6</code> (quẹt lúc <code>10:00:50</code>, tới tận <code>10:01:42</code>, trễ 52 giây, sau khi <code>E5</code> đã kéo <code>streamTime</code> lên <code>100s &gt; 75s</code>) bị loại bỏ (<code>droppedLate=1</code>). Còn nếu gom theo Processing Time, cả <code>E4</code> lẫn <code>E6</code> bị đổ nhầm sang phút <code>10:01</code>, thổi phồng sai từ <code>2</code> lên <code>4</code> lượt!</li>
  <li><strong>Chồng lấn ở Hopping:</strong> Nhìn dòng <code>Tổng cộng dồn các cửa sổ=14</code> trong khi chỉ có <code>8</code> sự kiện đầu vào — vì mỗi sự kiện thuộc hai cửa sổ 60s/30s gối nhau. Đáng chú ý hơn: khi <code>E6</code> (mốc <code>50s</code>) tới lúc <code>streamTime=100s</code>, nó bị loại khỏi cửa sổ <code>[10:00:00..10:01:00)</code> (ngưỡng đóng <code>60s + 15s = 75s</code>, mà <code>100s &gt; 75s</code>) nhưng vẫn lọt vào cửa sổ <code>[10:00:30..10:01:30)</code> (ngưỡng đóng <code>90s + 15s = 105s</code>, mà <code>100s &lt;= 105s</code>)!</li>
  <li><strong>Gộp phiên ở Session:</strong> Sau <code>E5</code> (mốc <code>100s</code>), <code>E7</code> tới ở mốc <code>155s</code> (khoảng lặng <code>55s &gt; 45s</code>) nên tách thành phiên thứ hai. Rồi sự kiện trễ <code>E8</code> mốc <code>125s</code> rơi đúng khoảng giữa (cách cả hai phiên lần lượt <code>25s</code> và <code>30s</code>, đều <code>&lt;= 45s</code>), kích hoạt <code>session merges=1</code> gộp gọn thành một phiên liên tục <code>[10:00:10..10:02:35]</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt <code>ofSizeWithNoGrace(...)</code> cho luồng mobile/IoT, hoặc cộng dồn cửa sổ Hopping thành tổng doanh thu.</strong> Hai lỗi này lặp đi lặp lại trong cả đồ án sinh viên lẫn hệ thống đi làm: (1) đặt <code>grace = 0</code> (<code>ofSizeWithNoGrace</code>) làm mọi bản ghi trễ dù chỉ 1 mili-giây qua ranh giới phút bị vứt bỏ âm thầm; và (2) để bảng báo cáo chạy <code>SUM(count)</code> trên các cửa sổ Hopping khiến doanh thu/lượt đặt phòng bị nhân đôi, nhân ba! Luôn chọn <code>grace</code> dựa trên độ trễ đo thật của producer, và chỉ dùng <strong>Tumbling</strong> khi phía sau cần cộng tổng các cửa sổ.</p></div>

<h3>3. Gom nhóm theo cửa sổ: <code>count()</code>, <code>reduce()</code>, <code>aggregate()</code> và <code>suppress()</code></h3>
<p>Sau khi gọi <code>.groupByKey().windowedBy(...)</code> trên một <code>KStream</code>, Kafka Streams cung cấp ba phép gom nhóm có trạng thái — tất cả đều lưu cục bộ trong <strong>RocksDB WindowStore</strong> kèm Changelog Topic (<a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a>):</p>
<ul>
  <li><strong><code>count()</code>:</strong> Đếm số bản ghi theo từng cặp <code>(key, window)</code>, trả ra <code>KTable&lt;Windowed&lt;K&gt;, Long&gt;</code>. Cách ngắn nhất để đếm lượt vào phòng theo phút.</li>
  <li><strong><code>reduce((aggVal, newVal) -&gt; ...)</code>:</strong> Gộp giá trị khi đầu vào và kết quả <strong>cùng một kiểu dữ liệu</strong> (vd cộng tổng số nguyên hoặc tìm nhiệt độ lớn nhất).</li>
  <li><strong><code>aggregate(initializer, aggregator, Materialized)</code>:</strong> Công cụ đa năng khi đối tượng cộng dồn khác kiểu với bản ghi đầu vào — ví dụ biến từng bản tin cảm biến <code>{ tempC }</code> thành đối tượng tích luỹ <code>{ count, sumTemp, maxTemp }</code> để tính nhiệt độ trung bình mỗi phút.</li>
</ul>

<p><strong>Điều khiến hầu hết người mới giật mình:</strong> Phép gom nhóm theo cửa sổ <strong>KHÔNG</strong> đợi hết phút mới bắn kết quả ra! Vì đầu ra là một <code>KTable&lt;Windowed&lt;K&gt;, V&gt;</code>, Kafka Streams phát các bản cập nhật trung gian mỗi khi bộ đệm bản ghi nội bộ (record cache: <code>statestore.cache.max.bytes</code>, xả định kỳ theo <code>commit.interval.ms</code>) xả ra ngoài. Nhờ cache mặc định gộp các cập nhật liên tiếp cùng key trong mỗi chu kỳ xả, số lượng bản cập nhật thực tế <strong>không cố định</strong> (thường ít hơn số bản ghi đầu vào). Tuy vậy, bất cứ khi nào có nhiều đợt xả trong phút <code>10:00</code> (hoặc khi tắt cache), consumer phía sau với luật <code>count &gt;= 3</code> vẫn có thể nhận nhiều bản cập nhật trung gian như <code>count=3</code>, <code>count=4</code>, <code>count=5</code> — bắn <strong>nhiều tin nhắn cảnh báo trùng nhau lên Slack/Telegram cho cùng một phút</strong>!</p>

<p><strong>Cách chữa 1 — <code>suppress(Suppressed.untilWindowCloses(...))</code>:</strong> Hãy tưởng tượng <code>suppress()</code> như <strong>giám thị thu bài giữ hết phiếu trả lời tới đúng lúc hết giờ cộng 10 giây ân hạn, rồi mới công bố duy nhất một bảng điểm cuối cùng cho mỗi sinh viên</strong>. Gắn thêm <code>.suppress(Suppressed.untilWindowCloses(Suppressed.BufferConfig.maxBytes(10_000_000L).shutDownWhenFull()))</code> bảo Kafka Streams giữ các bản cập nhật trung gian trong RAM và chỉ phát <strong>đúng MỘT kết quả cuối cho mỗi cặp <code>(key, window)</code></strong> khi <code>streamTime &gt;= windowEnd + grace</code>. Chú ý đuôi <code>.shutDownWhenFull()</code> là bắt buộc: <code>untilWindowCloses</code> chỉ nhận <code>StrictBufferConfig</code> (còn <code>maxBytes()</code> / <code>withMaxRecords()</code> trả về <code>EagerBufferConfig</code> nên sẽ <strong>lỗi biên dịch</strong> nếu thiếu; <code>.unbounded()</code> cũng biên dịch được nhưng chỉ dùng để minh hoạ). Đánh đổi rất rõ: nếu bộ đệm RAM chạm trần dung lượng, ứng dụng sẽ <strong>chủ động tắt an toàn thay vì tự xả sớm kết quả dở dang</strong>.</p>

<p><strong>Cách chữa 2 (Cách chính thống từ Kafka 3.3, KIP-825 — bật tường minh; mặc định là <code>onWindowUpdate()</code>) — <code>EmitStrategy.onWindowClose()</code>:</strong> Từ Apache Kafka 3.3 (và chuẩn trên 4.x), chiến lược phát mặc định của phép gom nhóm theo cửa sổ vẫn là <code>EmitStrategy.onWindowUpdate()</code>; bạn phải bật tường minh bằng <code>.windowedBy(...).emitStrategy(EmitStrategy.onWindowClose())</code> (<a href="https://kafka.apache.org/documentation/streams/" target="_blank" rel="noopener">Tài liệu Kafka Streams</a>) để chỉ phát kết quả cuối khi cửa sổ đóng. So với <code>suppress()</code>, <code>EmitStrategy.onWindowClose()</code> chạy được trên cả <code>TimeWindows</code>, <code>SessionWindows</code> lẫn <code>SlidingWindows</code> mà <strong>không cần cấp phát bộ đệm RAM <code>suppress</code> riêng</strong> (đọc thẳng từ WindowStore, tránh rủi ro tắt app vì đầy buffer). Tuy nhiên, nó vẫn có đúng cái bẫy Stream Time như <code>suppress()</code> — partition vắng lưu lượng vẫn giữ cửa sổ mở tới khi có sự kiện mới đi vào.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>groupByKey().windowedBy(TimeWindows)</code></div><div class="lz-nsub">Gom bản ghi theo key (vd <code>roomId</code>) và đưa mốc Event Time của từng bản ghi vào ô 1 phút tương ứng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>count()</code> / <code>aggregate()</code> &rarr; RocksDB WindowStore</div><div class="lz-nsub">Cộng dồn số đếm trong các phân đoạn RocksDB cục bộ và sao lưu thay đổi lên Changelog Topic nội bộ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>suppress(untilWindowCloses)</code></div><div class="lz-nsub">Giữ các bản cập nhật trung gian trong bộ đệm RAM tới khi <code>streamTime &gt;= windowEnd + grace</code>; nuốt gọn chuỗi nhiễu <code>1 -&gt; 2 -&gt; 3 -&gt; 4 -&gt; 5</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phát 1 kết quả cuối &rarr; Topic cảnh báo</div><div class="lz-nsub">Đẩy ra đúng MỘT con số chốt (<code>LAB-A101@[10:00..10:01) = 5</code>) để dịch vụ thông báo gửi 1 cảnh báo sạch sẽ thay vì spam.</div></div></div>
</div>

<h4>Demo 2 (mô phỏng thuần Node.js): cảnh báo theo phút KHÔNG vs CÓ <code>suppress()</code></h4>
<p>Chạy Demo 2 để thấy tận mắt sự khác biệt giữa phát cập nhật liên tục và <code>suppress(untilWindowCloses)</code> — cùng cái bẫy "partition vắng khách" ở cửa sổ cuối cùng. Lưu ý Chế độ A mô phỏng trong điều kiện <strong>đã tắt record cache (<code>statestore.cache.max.bytes = 0</code>)</strong> nên phát đúng 1 cập nhật cho mỗi bản ghi (<code>updatesEmitted=11</code>); trên Kafka Streams thật có bật cache mặc định, số cập nhật thực tế thường ít hơn và thay đổi theo kích thước cache cùng <code>commit.interval.ms</code>, nhưng vẫn không đảm bảo chỉ phát 1 lần nếu thiếu <code>suppress()</code> hay <code>EmitStrategy.onWindowClose()</code>:</p>

<pre><code class="language-bash">node chay/kafka-8-2-window-join/02-mo-phong-gom-nhom-suppress.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-8-2-window-join/02-mo-phong-gom-nhom-suppress.mjs</span>
<span class="tok-comment">// Xả các cửa sổ đã quá (end + GRACE_SEC) theo streamTime hiện tại</span>
for (const [k, w] of [...buffer.entries()]) {
  if (streamTime &gt;= w.end + GRACE_SEC) {
    buffer.delete(k);
    finalEmits++;
    emitted.push(k + ' finalCount=' + w.count + ' (xả khi streamTime=' + streamTime + 's)');
    if (w.count &gt;= THRESHOLD) {
      alertsSent++;
      alertLog.push('ALERT ' + k + ' finalCount=' + w.count);
    }
  }
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: WIN=60s | GRACE=10s | THRESHOLD&gt;=3 | SEND_HEARTBEAT=false
Tổng bản ghi check-in: 11

--- Chế độ A: KHÔNG suppress() (giả định cache = 0 — phát mỗi bản ghi) ---
  updatesEmitted=11 | alertsSent=5 (gửi trùng nhiều lần cho cùng 1 phút!)
  -&gt; LAB-A101@[10:00..10:01) count=3 (tại t=29s)
  -&gt; LAB-A101@[10:00..10:01) count=4 (tại t=45s)
  -&gt; LAB-A101@[10:00..10:01) count=5 (tại t=58s)
  -&gt; LAB-A101@[10:02..10:03) count=3 (tại t=151s)
  -&gt; LAB-A101@[10:02..10:03) count=4 (tại t=165s)

--- Chế độ B: CÓ suppress(untilWindowCloses) ---
  finalEmits=2 | alertsSent=1 | stillBuffered=1
  emit:  LAB-A101@[10:00..10:01) finalCount=5 (xả khi streamTime=72s)
  emit:  LAB-A101@[10:01..10:02) finalCount=2 (xả khi streamTime=135s)
  alert: ALERT LAB-A101@[10:00..10:01) finalCount=5
  CHÚ Ý (đang chờ trong buffer vì streamTime chưa vượt end+grace): LAB-A101@[10:02..10:03)</div>

<p>So sánh Chế độ A và Chế độ B: khi giả định tắt record cache (<code>cache = 0</code>), Chế độ A phát 11 bản cập nhật và bắn tới <code>alertsSent=5</code> cho vỏn vẹn hai phút đông khách (riêng phút <code>10:00</code> spam liền 3 lần — trên Kafka Streams thật có bật cache, con số này phụ thuộc <code>statestore.cache.max.bytes</code> và <code>commit.interval.ms</code>, nhưng cảnh báo trùng vẫn xảy ra giữa các đợt commit). Chế độ B chỉ phát đúng <strong>1</strong> cảnh báo chốt cho phút <code>10:00</code> (<code>finalCount=5</code>), và bỏ qua gọn phút <code>10:01</code> (<code>finalCount=2 &lt; 3</code>). Giờ nhìn dòng cuối của Chế độ B: <strong><code>stillBuffered=1</code> cho phút <code>[10:02..10:03)</code>!</strong> Vì sao phút <code>10:02</code> đã đạt 4 lượt mà chưa chịu xả ra? Vì bản ghi cuối cùng tới ở <code>t=165s</code>, còn cửa sổ chỉ đóng khi <code>streamTime &gt;= 180 + 10 = 190s</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>suppress(untilWindowCloses)</code> trên partition ít lưu lượng rồi tưởng ứng dụng bị treo.</strong> Trong Kafka Streams, <code>suppress()</code> chạy hoàn toàn theo <strong>Stream Time</strong> (mốc giờ của các bản ghi đi vào partition đó), KHÔNG chạy theo đồng hồ treo tường. Trên một topic thưa sự kiện — ví dụ LabFlow ban đêm sinh viên cuối cùng quẹt thẻ lúc <code>21:02</code> rồi tới <code>07:00</code> sáng hôm sau mới có người quẹt tiếp — kết quả đã nén của phút <code>21:02</code> sẽ nằm im trong RAM suốt 10 tiếng chờ sự kiện sáng hôm sau đẩy Stream Time tiến lên! <em>Cách xử lý:</em> chấp nhận phát cập nhật liên tục + chống trùng phía consumer (nếu cần cảnh báo tức thì không chờ), bơm định kỳ bản ghi nhịp tim (heartbeat) nhẹ trên các partition vắng, hoặc dùng Processor API với bộ hẹn giờ đồng hồ thật (<code>Punctuator</code>).</p></div>

<h3>4. Join trong Kafka Streams: Stream–Table, Stream–GlobalKTable, Stream–Stream và Table–Table</h3>
<p>Trong hệ microservice, sự kiện đặt phòng trong <code>labflow.bookings</code> thường là sự kiện mỏng (<a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Bài 5.1</a>): chỉ chứa <code>{ bookingId, roomId: "LAB-A101", user: "khanh" }</code>, chưa có tên toà nhà hay sức chứa phòng. Trong khi đó, thông tin phòng nằm ở PostgreSQL và chảy sang topic nén <code>labflow.rooms.ref</code> qua Debezium CDC (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>). Nếu mỗi sự kiện Kafka tới lại gọi ngược qua mạng vào PostgreSQL để tra cứu thì CSDL sẽ gãy ngay lúc tải cao. Thay vào đó, Kafka Streams nối thẳng luồng sự kiện với bảng RocksDB cục bộ trong vài micro-giây!</p>

<p><strong>Liên tưởng đời thường cho bốn kiểu join:</strong></p>
<ol>
  <li><strong>Join <code>KStream</code> &times; <code>KTable</code> (Tra cứu làm giàu sự kiện — phổ biến nhất):</strong> Như <strong>thu ngân siêu thị quét mã vạch món hàng (luồng sự kiện) rồi tra giá hiện tại trong sổ giá (KTable)</strong>. <em>Quy tắc kích hoạt:</em> CHỈ bản ghi mới bên <code>KStream</code> mới kích hoạt đầu ra! Sau này bạn tăng sức chứa phòng trong <code>KTable</code> thì nó <em>không</em> quay ngược lại sửa các hoá đơn đặt phòng hôm qua — chỉ áp cho những lượt đặt phòng mới tới sau đó.</li>
  <li><strong>Join <code>KStream</code> &times; <code>GlobalKTable</code> (Tra cứu khoá ngoại toàn cục):</strong> Như <strong>mỗi quầy thu ngân đều có sẵn một cuốn danh bạ toà nhà photo đầy đủ ngay trên bàn</strong>. Vì mọi thực thể ứng dụng giữ trọn <em>tất cả</em> partition của <code>GlobalKTable</code>, <code>KStream</code> KHÔNG cần mang key là <code>roomId</code> (cứ giữ nguyên key là <code>bookingId</code>!), bạn rút khoá tra cứu linh hoạt bằng hàm <code>KeyValueMapper</code> (<code>(bookingId, booking) -&gt; booking.roomId</code>), và đạt <strong>0 lần repartition, không cần đồng phân vùng</strong>! Chỉ dùng cho bảng danh mục nhỏ, ít đổi.</li>
  <li><strong>Join <code>KStream</code> &times; <code>KStream</code> (Ghép đôi hai luồng trong cửa sổ thời gian):</strong> Như <strong>ghép lượt quẹt thẻ mở cửa phòng lab với lượt mượn thiết bị trong vòng &plusmn;5 phút</strong>. Vì cả hai bên đều là luồng vô tận, phép join Stream–Stream <strong>BẮT BUỘC</strong> có <code>JoinWindows.ofTimeDifferenceAndGrace(...)</code> — nếu không hai kho RocksDB sẽ phình vô hạn tới lúc nổ đĩa. Bất kỳ bên nào tới trong cửa sổ đều kích hoạt kết quả.</li>
  <li><strong>Join <code>KTable</code> &times; <code>KTable</code> (Khung nhìn vật hoá sống):</strong> Như <strong>một View SQL tự cập nhật</strong> nối bảng <code>rooms</code> và <code>room_quotas</code>. Bất kỳ bảng nào thay đổi đều lập tức cập nhật bảng <code>KTable</code> kết quả. Kafka Streams cũng hỗ trợ <em>Foreign-Key Table–Table join</em> (join theo khoá ngoại — khi phần giá trị của bảng trái chứa khoá chính của bảng phải): bên dưới nó tự tạo hai topic nội bộ là topic <em>subscription</em> (bên trái gửi yêu cầu đăng ký khoá ngoại sang bên phải) và topic <em>response</em> (bên phải trả giá trị khớp về đúng partition của bên trái), đánh đổi thêm chặng mạng lấy sự linh hoạt.</li>
</ol>

<h4>Quy tắc số 1 của Join phân mảnh: Đồng phân vùng (Co-partitioning)</h4>
<p>Trước khi vào quy tắc, hãy nắm nhanh ba từ khoá hay gặp: <strong>State Store (kho trạng thái cục bộ)</strong> là CSDL nhúng cục bộ (mặc định là RocksDB) nằm ngay bên trong từng Stream Task để giữ dữ liệu bảng hoặc cửa sổ trên đĩa; <strong>Repartition Topic (topic phân vùng lại)</strong> là topic nội bộ do Kafka Streams tự tạo mỗi khi bạn đổi key của luồng (vd gọi <code>selectKey</code>) trước phép join/gom nhóm để băm và chia lại bản ghi về đúng partition tương ứng; còn <strong><code>murmur2</code></strong> là hàm băm tất định mặc định của Kafka Java producer dùng để ánh xạ mảng byte của key sang số partition (<code>murmur2(key) % số partition</code>).</p>

<p>Với <code>KStream–KTable</code>, <code>KStream–KStream</code> và Primary-Key <code>KTable–KTable</code>, Kafka Streams thực hiện join <strong>cục bộ ngay bên trong từng Stream Task</strong> — Task 2 chỉ đọc Partition 2 của topic trái và Partition 2 của topic phải. Do đó, cả hai topic đầu vào BẮT BUỘC thoả mãn <strong>Đồng phân vùng (Co-partitioning)</strong>:</p>
<ul>
  <li><strong>Cùng đúng số lượng partition</strong> (vd cả <code>labflow.bookings</code> và <code>labflow.rooms.ref</code> đều có 4 partition). Nếu lệch số partition (như 4p &times; 6p), Kafka Streams báo lỗi <code>TopologyException</code> ngay lúc khởi động.</li>
  <li><strong>Cùng kiểu khoá, bộ tuần tự hoá (serializer) và chiến lược chia partition</strong> (vd cả hai dùng <code>StringSerializer</code> + hàm băm <code>murmur2</code> mặc định trên <code>roomId</code>). Cảnh giác: nếu một dịch vụ viết bằng Node.js dùng bộ chia partition cũ (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>) còn dịch vụ kia viết bằng Java dùng <code>murmur2</code> — ngay cả khi CẢ HAI topic đều có 4 partition — Kafka Streams vẫn khởi động xanh không báo lỗi, nhưng cùng một key <code>LAB-A101</code> có thể bị băm vào hai partition khác nhau ở bên trái và bên phải, gây <strong>mất khớp âm thầm</strong>!</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Đồng phân vùng (4p &times; 4p, cùng hash)</span><span class="lz-v">Trong Demo 3 (hash FNV-1a), <code>LAB-A101</code> băm vào <code>p=2</code> trên CẢ HAI topic &rarr; Task 2 đọc <code>bookings[p=2]</code> và tra RocksDB <code>rooms[p=2]</code> cục bộ &rarr; <strong>khớp 100% trong micro-giây</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lệch hàm băm (4p &times; 4p, FNV-1a vs Jenkins)</span><span class="lz-v">Cùng số partition nên không nổ <code>TopologyException</code> (khác với 4p &times; 6p bị chặn lúc khởi động), nhưng <code>LAB-A101</code> rơi vào <code>bookings[p=2]</code> (Task 2) trong khi thông tin phòng nằm ở <code>rooms[p=0]</code> (Task 0) &rarr; Task 2 thấy <code>null</code> &rarr; <strong>mất dữ liệu âm thầm ở <code>innerJoin</code></strong>!</span></div>
  <div class="lz-layer"><span class="lz-k">GlobalKTable (4p &times; 2p)</span><span class="lz-v">Mọi Task đều giữ TRỌN mọi phòng tại chỗ &rarr; Stream giữ nguyên key <code>bookingId</code>, tra theo khoá ngoại <code>roomId</code> &rarr; <strong>0 repartition, 0 mất khớp</strong> (chỉ dùng bảng nhỏ).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Cặp Join</th>
      <th>Bên nào kích hoạt đầu ra?</th>
      <th>Cần cửa sổ thời gian?</th>
      <th>Cần đồng phân vùng?</th>
      <th>Inner / Left / Outer</th>
      <th>Ví dụ trên LabFlow</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>KStream</code> &times; <code>KTable</code></td>
      <td>Chỉ <code>KStream</code> bên trái</td>
      <td>Không</td>
      <td>Có (cùng key + số partition)</td>
      <td>Inner, Left</td>
      <td>Làm giàu lượt đặt phòng bằng sức chứa &amp; toà nhà</td>
    </tr>
    <tr>
      <td><code>KStream</code> &times; <code>GlobalKTable</code></td>
      <td>Chỉ <code>KStream</code> bên trái</td>
      <td>Không</td>
      <td>Không (hỗ trợ khoá ngoại!)</td>
      <td>Inner, Left</td>
      <td>Làm giàu luồng mang key <code>bookingId</code> bằng 10 toà nhà</td>
    </tr>
    <tr>
      <td><code>KStream</code> &times; <code>KStream</code></td>
      <td>Bất kỳ luồng nào</td>
      <td>Có (<code>JoinWindows</code>)</td>
      <td>Có</td>
      <td>Inner, Left, Outer</td>
      <td>Ghép quẹt thẻ vào cửa với lượt mượn thiết bị (&plusmn;5 phút)</td>
    </tr>
    <tr>
      <td><code>KTable</code> &times; <code>KTable</code></td>
      <td>Bất kỳ bảng nào</td>
      <td>Không</td>
      <td>Có (khoá chính); Không (khoá ngoại)</td>
      <td>Inner, Left, Outer</td>
      <td>Duy trì bảng tổng hợp trực tiếp phòng + hạn mức</td>
    </tr>
  </tbody>
</table>

<h4>Demo 3 (mô phỏng thuần Node.js): Join đồng phân vùng vs lệch hàm băm (4p &times; 4p) vs <code>GlobalKTable</code></h4>
<p>Chạy Demo 3. Kịch bản phát lại các bản cập nhật phòng (gồm <code>LAB-A101</code> tăng sức chứa từ 30 lên 45 ở <code>t=20s</code>) xen kẽ 5 lượt đặt phòng (có 1 phòng lạ <code>LAB-Z999</code>) qua ba trường hợp. Lưu ý mô phỏng này dùng hai hàm băm tất định <strong>FNV-1a</strong> và <strong>Jenkins</strong> (KHÔNG phải <code>murmur2</code> của Kafka Java client). Trường hợp B giữ <strong>cùng đúng 4 partition (<code>4p x 4p</code>)</strong> ở cả hai bên và chỉ đổi hàm băm phía bảng — tái hiện đúng lỗi thực tế nơi Kafka Streams không ném <code>TopologyException</code> lúc khởi động (khác với lệch số partition như <code>4p x 6p</code> vốn bị từ chối chạy ngay), nhưng mất khớp âm thầm:</p>

<pre><code class="language-bash">node chay/kafka-8-2-window-join/03-mo-phong-join-luong-bang.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-8-2-window-join/03-mo-phong-join-luong-bang.mjs</span>
function runPartitionedJoin(numParts, leftHash, rightHash) {
  const localTables = Array.from({ length: numParts }, () =&gt; new Map());
  let innerMatched = 0, innerDropped = 0, leftMatched = 0, leftNull = 0;

  for (const e of events) {
    if (e.src === 'TABLE') {
      const p = rightHash(e.key, numParts);
      localTables[p].set(e.key, e.val);
    } else {
      const p = leftHash(e.roomId, numParts);
      const room = localTables[p]?.get(e.roomId) ?? null;
      if (room) { innerMatched++; leftMatched++; }
      else { innerDropped++; leftNull++; }
    }
  }
  return { innerMatched, innerDropped, leftMatched, leftNull };
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: NUM_PARTS=4 | COLD_TABLE_DELAY=false | hash=FNV-1a vs Jenkins (không phải murmur2)

--- Trường hợp A: Đồng phân vùng chuẩn (4p x 4p, cùng hash FNV-1a) — KStream join KTable ---
  BK-01 (LAB-A101, p=2) -&gt; Alpha, cap=30
  BK-02 (LAB-B202, p=1) -&gt; Beta, cap=20
  BK-03 (LAB-C303, p=0) -&gt; Gamma, cap=40
  BK-04 (LAB-A101, p=2) -&gt; Alpha, cap=45
  BK-05 (LAB-Z999, p=0) -&gt; NULL (innerJoin BỎ QUA, leftJoin giữ null)
  innerJoin: matched=4 | dropped=1
  leftJoin:  matched=4 | nullRight=1

--- Trường hợp B: CÙNG 4p x 4p nhưng LỆCH hàm băm (FNV-1a vs Jenkins) — mất khớp âm thầm! ---
  BK-01 (LAB-A101, p=2) -&gt; NULL (innerJoin BỎ QUA, leftJoin giữ null) [lệch hash: bảng nằm ở rooms[p=0]!]
  BK-02 (LAB-B202, p=1) -&gt; Beta, cap=20
  BK-03 (LAB-C303, p=0) -&gt; NULL (innerJoin BỎ QUA, leftJoin giữ null) [lệch hash: bảng nằm ở rooms[p=2]!]
  BK-04 (LAB-A101, p=2) -&gt; NULL (innerJoin BỎ QUA, leftJoin giữ null) [lệch hash: bảng nằm ở rooms[p=0]!]
  BK-05 (LAB-Z999, p=0) -&gt; NULL (innerJoin BỎ QUA, leftJoin giữ null)
  innerJoin: matched=1 | dropped=4 (không TopologyException, nhưng mất khớp âm thầm!)

--- Trường hợp C: KStream (key=bookingId, 4p) leftJoin GlobalKTable (2p, foreignKey=roomId) ---
  matched=4 | nullRight=1 | repartitionWrites=0</div>

<p>Chú ý bốn điểm đắt giá từ kết quả chạy thật trên: (1) Ở Trường hợp A, <code>BK-01</code> (lúc <code>t=10s</code>) nhận <code>cap=30</code> còn <code>BK-04</code> (lúc <code>t=25s</code>, sau bản cập nhật <code>t=20s</code>) nhận <code>cap=45</code> — chứng minh phép làm giàu đúng thời điểm (point-in-time); (2) Ở Trường hợp A, <code>BK-05</code> (<code>LAB-Z999</code>) bị <code>innerJoin</code> vứt bỏ âm thầm (<code>dropped=1</code>) còn <code>leftJoin</code> giữ lại với <code>nullRight=1</code> để đội vận hành bắt được phòng chưa khai báo; (3) Ở Trường hợp B, dù cùng <code>4p x 4p</code> (không hề nổ <code>TopologyException</code>!), việc bên luồng băm bằng FNV-1a còn bên bảng băm bằng Jenkins làm <code>LAB-A101</code> rơi vào <code>bookings[p=2]</code> vs <code>rooms[p=0]</code> và <code>LAB-C303</code> rơi vào <code>bookings[p=0]</code> vs <code>rooms[p=2]</code> — khiến kết quả khớp tụt âm thầm xuống <code>matched=1 | dropped=4</code> (chỉ mỗi <code>LAB-B202</code> vô tình trùng <code>p=1</code>!); và (4) Trường hợp C khớp đủ <code>4</code> bản ghi với <code>repartitionWrites=0</code> nhờ <code>GlobalKTable</code> dù luồng vẫn giữ nguyên key <code>bookingId</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — join <code>KStream</code> với <code>KTable</code> trước khi dòng CDC của bảng kịp tới (đua thứ tự bảng nguội).</strong> Hình dung quản trị viên vừa tạo phòng <code>LAB-A101</code> trên PostgreSQL và 1 giây sau sinh viên đặt phòng luôn. Nếu sự kiện đặt phòng bay tới Kafka Streams sớm hơn 200 ms so với dòng CDC của Debezium vào <code>labflow.rooms.ref</code>, phép <code>KStream.join(KTable)</code> tra bảng thấy rỗng nên bỏ luôn lượt đặt (<code>innerJoin</code>) hoặc trả <code>null</code> (<code>leftJoin</code>)! Tệ hơn: vì bảng cập nhật sau đó KHÔNG tự chạy lại phép join <code>KStream–KTable</code>, bản ghi bị hụt đó mất vĩnh viễn! Hãy nắm đúng ngữ nghĩa của <code>max.task.idle.ms</code> từ Kafka 3.0 (KIP-695): <code>0</code> (mặc định) chỉ chờ tới khi task đã thử fetch mọi partition đầu vào — tức không xử lý bản ghi luồng khi biết broker còn dữ liệu của partition bảng chưa lấy về — nhưng <strong>không chờ dữ liệu chưa tới broker</strong> (đúng ca dòng CDC trễ 200 ms); giá trị dương <code>N</code> chờ tối đa <code>N</code> ms cho dữ liệu chưa có trên broker ở partition đang rỗng; còn <code>-1</code> tắt hẳn cơ chế chờ này. <em>Cách giảm thiểu:</em> đặt <code>max.task.idle.ms</code> dương để task tạm dừng ngắn chờ dòng CDC đang trên đường tới broker; dùng <strong>versioned state store</strong> (kho trạng thái có phiên bản, từ Kafka 3.5+, <code>Stores.persistentVersionedKeyValueStore(...)</code>) cho <code>KTable</code> để các bản ghi luồng đến trễ hoặc đảo thứ tự tra đúng giá trị của bảng <em>tại chính mốc Event Time của bản ghi luồng</em> thay vì chỉ đọc giá trị mới nhất; kết hợp <code>leftJoin</code> kèm nhánh đẩy DLQ/thử lại khi dòng bảng thực sự chưa kịp tới; và nạp xong snapshot bảng trước khi mở tải producer lúc di trú hệ thống.</p></div>

<h3>5. Mã Kafka Streams thật trên Apache Kafka 4.x (Java DSL &amp; Spring Boot) — và góc nhìn Node.js</h3>
<p><em>(Các đoạn mã trong mục này không chạy trong bài — cần broker Apache Kafka 4.4.0 dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> cùng thư viện JVM/Node tương ứng; hành vi cửa sổ, <code>suppress()</code> và join tương đương đã chạy kiểm chứng ở Demo 1–3 phía trên.)</em></p>

<h4>5.1 Cấu hình tối thiểu để chạy + Đếm Tumbling 1 phút kèm Grace Period &amp; <code>suppress()</code> (Java Kafka Streams DSL)</h4>
<p>Mọi ứng dụng Kafka Streams đều cần tối thiểu bốn nhóm cấu hình để khởi chạy: <code>application.id</code> (kiêm luôn consumer group ID và tiền tố cho các topic nội bộ changelog/repartition), <code>bootstrap.servers</code>, <code>default.key.serde</code> / <code>default.value.serde</code>, và tuỳ chọn <code>processing.guarantee</code>. Lưu ý rằng <code>at_least_once</code> là mặc định; khi bật <code>exactly_once_v2</code>, ngữ nghĩa đúng-một-lần chỉ bao phủ <strong>trong phạm vi đọc–xử lý–ghi qua Kafka (topic &amp; State Store)</strong> — mọi tác dụng phụ ra ngoài (gửi Slack/email, ghi PostgreSQL hay Redis) vẫn cần consumer idempotent hoặc mẫu Outbox.</p>

<pre><code class="language-java"><span class="tok-comment">// Apache Kafka 4.x Streams DSL (không chạy trong bài — cần broker Kafka &amp; jar kafka-streams)</span>
import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.streams.KafkaStreams;
import org.apache.kafka.streams.StreamsBuilder;
import org.apache.kafka.streams.StreamsConfig;
import org.apache.kafka.streams.kstream.*;
import java.time.Duration;
import java.util.Properties;

<span class="tok-comment">// Cấu hình Properties tối thiểu (với Spring Boot, khai báo cùng nhóm khoá dưới spring.kafka.streams.*)</span>
Properties props = new Properties();
props.put(StreamsConfig.APPLICATION_ID_CONFIG, "labflow-window-alerts-v1");
props.put(StreamsConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
props.put(StreamsConfig.DEFAULT_KEY_SERDE_CLASS_CONFIG, Serdes.StringSerde.class);
props.put(StreamsConfig.DEFAULT_VALUE_SERDE_CLASS_CONFIG, Serdes.StringSerde.class);
<span class="tok-comment">// Mặc định là at_least_once; exactly_once_v2 chỉ bao phủ đọc-xử lý-ghi trong phạm vi Kafka</span>
props.put(StreamsConfig.PROCESSING_GUARANTEE_CONFIG, StreamsConfig.EXACTLY_ONCE_V2);

StreamsBuilder builder = new StreamsBuilder();

KStream&lt;String, String&gt; checkins = builder.stream(
    "labflow.room.checkins",
    Consumed.with(Serdes.String(), Serdes.String())
);

checkins
    .groupByKey(Grouped.with(Serdes.String(), Serdes.String()))
    .windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofMinutes(1), Duration.ofSeconds(15)))
    <span class="tok-comment">// Cách mới từ Kafka 3.3+/4.x (KIP-825): bỏ chú thích dòng dưới và xoá .suppress(...)</span>
    <span class="tok-comment">// .emitStrategy(EmitStrategy.onWindowClose())</span>
    .count(Materialized.as("room-checkins-1m-store"))
    <span class="tok-comment">// untilWindowCloses chỉ nhận StrictBufferConfig -&gt; buộc gọi .shutDownWhenFull() (đầy buffer thì tắt app, không xả sớm)</span>
    .suppress(Suppressed.untilWindowCloses(
        Suppressed.BufferConfig.maxBytes(10_000_000L).withMaxRecords(50_000L).shutDownWhenFull()
    ))
    .toStream((windowedKey, count) -&gt;
        windowedKey.key() + "@" + windowedKey.window().startTime()
    )
    .filter((roomMinuteKey, count) -&gt; count != null &amp;&amp; count &gt;= 3L)
    .to("labflow.room.high-traffic-alerts", Produced.with(Serdes.String(), Serdes.Long()));

KafkaStreams streams = new KafkaStreams(builder.build(), props);
streams.start();</code></pre>

<h4>5.2 Cửa sổ Session + Join <code>KStream–KTable</code> &amp; <code>KStream–GlobalKTable</code> (Spring Boot)</h4>
<pre><code class="language-java"><span class="tok-comment">// Spring for Apache Kafka (@EnableKafkaStreams, Bài 6.1 &amp; 8.1 — không chạy khi chưa có broker)</span>
@Bean
public KStream&lt;String, String&gt; enrichAndTrackSessions(StreamsBuilder builder) {
    <span class="tok-comment">// 1) Stream-Table Join đồng phân vùng (cả hai topic: 4 partition, key = roomId)</span>
    KStream&lt;String, String&gt; bookingsByRoom = builder.stream(
        "labflow.bookings.by-room", Consumed.with(Serdes.String(), Serdes.String())
    );
    KTable&lt;String, String&gt; roomsTable = builder.table(
        "labflow.rooms.ref",
        Consumed.with(Serdes.String(), Serdes.String()),
        Materialized.as("rooms-ref-store")
    );

    KStream&lt;String, String&gt; enriched = bookingsByRoom.leftJoin(
        roomsTable,
        (bookingJson, roomJson) -&gt; roomJson == null
            ? "{&#92;"booking&#92;":" + bookingJson + ",&#92;"room&#92;":null,&#92;"alert&#92;":&#92;"UNKNOWN_ROOM&#92;"}"
            : "{&#92;"booking&#92;":" + bookingJson + ",&#92;"room&#92;":" + roomJson + "}",
        Joined.with(Serdes.String(), Serdes.String(), Serdes.String())
    );
    enriched.to("labflow.bookings.enriched", Produced.with(Serdes.String(), Serdes.String()));

    <span class="tok-comment">// 2) Tra cứu khoá ngoại bằng GlobalKTable (bảng nhỏ: 10 toà nhà, 0 repartition)</span>
    GlobalKTable&lt;String, String&gt; buildingsGlobal = builder.globalTable(
        "labflow.buildings.ref",
        Consumed.with(Serdes.String(), Serdes.String()),
        Materialized.as("buildings-global-store")
    );
    KStream&lt;String, String&gt; bookingsById = builder.stream(
        "labflow.bookings.by-id", Consumed.with(Serdes.String(), Serdes.String())
    );
    bookingsById.leftJoin(
        buildingsGlobal,
        (bookingId, bookingJson) -&gt; extractBuildingId(bookingJson),
        (bookingJson, buildingJson) -&gt; mergeJson(bookingJson, buildingJson)
    ).to("labflow.bookings.with-building", Produced.with(Serdes.String(), Serdes.String()));

    <span class="tok-comment">// 3) Session Window: gom chuỗi click của sinh viên với khoảng lặng 5 phút</span>
    builder.stream("labflow.portal.clicks", Consumed.with(Serdes.String(), Serdes.String()))
        .groupByKey(Grouped.with(Serdes.String(), Serdes.String()))
        .windowedBy(SessionWindows.ofInactivityGapAndGrace(Duration.ofMinutes(5), Duration.ofMinutes(1)))
        .count(Materialized.as("portal-click-sessions"))
        .toStream((wk, cnt) -&gt; wk.key() + "@" + wk.window().startTime() + ".." + wk.window().endTime())
        .to("labflow.portal.session-counts", Produced.with(Serdes.String(), Serdes.Long()));

    return enriched;
}</code></pre>

<h4>5.3 Đội Node.js / TypeScript xử lý cửa sổ và tra cứu bảng ra sao?</h4>
<p>Vì Apache Kafka Streams chỉ chạy trên JVM, một đội thuần Node.js (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a> — nhớ kiểm hoạt động bảo trì của <code>kafkajs</code> trên GitHub/npm hoặc cân nhắc <code>@confluentinc/kafka-javascript</code>) thường chọn giữa hai lối dựa trên mức độ chính xác cần thiết:</p>
<ul>
  <li><strong>Chọn Node.js + Redis</strong> khi bạn chỉ cần bộ đếm vận hành gần đúng (đồng hồ lưu lượng trực tiếp, giới hạn tốc độ mềm) hoặc tra cứu bảng tham chiếu chỉ đọc gọn nhẹ (<code>HGET</code> do CDC Sink đẩy sang ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a>), không muốn vận hành thêm JVM, và chấp nhận rủi ro đếm trùng nhẹ khi consumer thử lại (<strong>không có giao dịch EOS gộp chung Kafka + Redis</strong>; tự xử lý bản ghi trễ và ngưỡng ân hạn).</li>
  <li><strong>Chọn dịch vụ riêng bằng Kafka Streams (JVM) / ksqlDB / Flink</strong> khi bạn cần cửa sổ Event Time chuẩn xác có Grace Period, gộp phiên Session, <code>exactly_once_v2</code> trong Kafka, hoặc join có trạng thái phát lại được mà không phải gọi ngược CSDL — giữ API công khai bằng Express/NestJS và đọc topic kết quả đã làm giàu/gom nhóm từ Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Bài 8.3</a>).</li>
</ul>

<pre><code class="language-typescript"><span class="tok-comment">// Giải pháp nhẹ cho đội Node.js: KafkaJS + Redis đếm theo phút &amp; tra bảng (không chạy khi chưa có broker)</span>
import { Kafka } from 'kafkajs';
import Redis from 'ioredis';

const kafka = new Kafka({ clientId: 'labflow-node-window', brokers: ['localhost:9092'] });
const redis = new Redis({ host: '127.0.0.1', port: 6379 });
const consumer = kafka.consumer({ groupId: 'labflow-minute-counter-v1' });

export async function runNodeMinuteCounter() {
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.room.checkins', fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ message }) =&gt; {
      if (!message.value) return;
      const ev = JSON.parse(message.value.toString('utf8')) as { roomId: string; eventMs: number };
      <span class="tok-comment">// Gom vào ô Tumbling 1 phút theo Event Time và tra cứu bảng phòng trên Redis</span>
      const minuteBucket = Math.floor(ev.eventMs / 60_000) * 60_000;
      const counterKey = 'cnt:' + ev.roomId + ':' + minuteBucket;

      const [count, roomMeta] = await Promise.all([
        redis.incr(counterKey),
        redis.hget('labflow:rooms', ev.roomId),
      ]);
      if (count === 1) await redis.expire(counterKey, 3600); <span class="tok-comment">// giữ bộ đếm 1 giờ trên Redis</span>
      <span class="tok-comment">// Cảnh báo: chỉ là at-least-once — nếu consumer sập sau redis.incr(), lần đọc lại sẽ đếm trùng!</span>
      if (count === 3) console.log('Threshold hit:', ev.roomId, roomMeta);
    },
  });
}</code></pre>

<h3>6. "Nếu… thì sao", thực tế từ Cloudflare &amp; cuongthai.com, và góc kẻ xấu</h3>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nếu 1?</span><span class="lz-t">Một điện thoại sai đồng hồ gửi timestamp năm 2035?</span><span class="lz-d"><code>streamTime</code> của partition đó nhảy vọt lên năm 2035! Mọi cửa sổ năm 2026 lập tức đóng sạch và 100% sự kiện thật về sau bị loại vì "quá trễ" cho tới khi bạn reset State Store.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 2?</span><span class="lz-t">Tăng <code>grace</code> từ 15 giây lên 2 tiếng trên cửa sổ Hopping?</span><span class="lz-d">RocksDB WindowStore phải giữ mở suốt hơn 2 tiếng phân đoạn chồng lấn cho mọi key, còn <code>suppress()</code> ôm 2 tiếng bản ghi trong RAM — nổ bộ nhớ, nổ đĩa và cảnh báo trễ 2 tiếng.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 3?</span><span class="lz-t">Đưa bảng 50 triệu hồ sơ người dùng vào <code>GlobalKTable</code>?</span><span class="lz-d">Mọi thực thể microservice đều phải tải và lưu trọn cả 50 triệu dòng xuống đĩa cục bộ thay vì chia theo partition, làm sập hàng loạt container vì OOM hoặc đầy đĩa.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 4?</span><span class="lz-t">Join <code>KStream–KStream</code> với <code>JoinWindows</code> 24 giờ ở mức 10.000 tin/giây?</span><span class="lz-d">Cả hai bên phải lưu đệm 24 giờ bản ghi thô trong RocksDB WindowStore (~864 triệu bản ghi mỗi bên). Hãy giữ cửa sổ Stream–Stream ngắn (vài giây tới vài phút) hoặc đổi sang mô hình join với KTable!</span></div>
</div>

<h4>Bằng chứng thực tế từ Cloudflare</h4>
<ul>
  <li><strong>Cloudflare (19/07/2022): một kiểu Protobuf mỗi topic — suy ra cho join:</strong> Trong bài <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (vận hành Kafka từ 2014 trên 14 cụm và ~330 node), Cloudflare quy định <strong>đúng một kiểu thông điệp Protobuf cho mỗi topic</strong> trên cụm Messagebus. <em>Suy ra cho các phép join trong Kafka Streams:</em> kỷ luật schema chặt theo từng topic (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) bảo đảm kiểu khoá join và trường timestamp không bị các đội producer tự ý đổi làm hỏng khớp nối âm thầm.</li>
  <li><strong>Theo dõi tiến triển offset phát hiện đường ống cửa sổ bị đóng băng (Cloudflare, 24/01/2023):</strong> Trong bài <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare chứng minh liveness probe chỉ kiểm kết nối tới broker đã bỏ lọt các consumer kẹt — buộc họ giám sát tiến triển offset/lag. Với đường ống cửa sổ có <code>suppress()</code>, một luồng consumer treo cứng sẽ đóng băng Stream Time khiến mọi cảnh báo phía sau tắt lịm dù container vẫn báo "sống".</li>
</ul>

<div class="note-ct"><p><strong>Liên hệ thực tế từ chính cuongthai.com:</strong> Ngay cả khi chưa dùng Apache Kafka, <code>cuongthai.com</code> đã có sẵn hai "anh em ruột" về mặt tư duy của cửa sổ Tumbling và Session! Thứ nhất, hệ thống chống spam câu hỏi AI của <code>cuongthai.com</code> đếm giới hạn <strong>số câu/phút và số câu/ngày theo IP</strong> (chính là bộ đếm Tumbling cố định). Thứ hai, trong CT Work (công cụ quản lý dự án của <code>cuongthai.com</code>), các agent AI nhận việc theo cơ chế <strong>lease</strong> gia hạn bằng heartbeat và một bộ quét chạy mỗi 60 giây — nếu khoảng lặng quá hạn không có heartbeat thì gắn cờ <code>Blocked</code> (đúng hệt trực giác khoảng lặng của <strong>Session Window</strong>!). Và bài học đĩa đầy ngày <strong>18/08/2026</strong> (đĩa trống VPS 6 GB RAM tụt còn 1,8 GB, cùng các lần build song song bị hệ điều hành giết <code>exit 137</code>) nhắc bạn tuyệt đối không bật RocksDB WindowStore không giới hạn hay <code>BufferConfig.unbounded()</code> trên máy nhỏ mà thiếu trần byte và cảnh báo đầy đĩa (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>).</p></div>

<div class="callout danger"><p><strong>Góc nhìn kẻ xấu (hai kịch bản giả định — không gán cho công ty có tên):</strong></p>
<ol>
  <li><strong>Đầu độc mốc giờ tương lai (Tấn công nhảy cóc Stream Time — Future-Timestamp Poisoning):</strong> Kẻ tấn công dò ra một API mobile cho phép client tự gửi trường <code>eventTimestamp</code> và backend đưa thẳng vào làm mốc giờ bản ghi Kafka. Kẻ tấn công chỉ cần gửi 1 yêu cầu duy nhất mang mốc giờ của năm sau. <code>streamTime</code> trên partition đó nhảy vọt tới năm sau — lập tức đóng sạch mọi cửa sổ Tumbling/Hopping đang chạy và làm hệ thống vứt bỏ 100% sự kiện thật của người dùng (kể cả luồng phát hiện gian lận!) vì bị coi là "đến quá trễ". <em>Cách phòng:</em> không bao giờ tin đồng hồ client làm Event Time gốc; đóng dấu <code>CreateTime</code> tại máy chủ backend hoặc viết <code>TimestampExtractor</code> kẹp cứng mốc giờ trong khoảng <code>[now - maxPast, now + maxFuture]</code>, đồng thời bật cảnh báo ngay khi <code>dropped-records-total</code> tăng đột biến!</li>
  <li><strong>Bom chồng lấn cửa sổ &amp; tràn bộ đệm <code>suppress()</code>:</strong> Kẻ tấn công xả hàng triệu khoá giả vào một API không giới hạn tốc độ nối thẳng vào cửa sổ Hopping chồng lấn dày (vd rộng 1 giờ / bước nhảy 1 giây = 3.600 cửa sổ cho mỗi sự kiện) hoặc cấu hình <code>Suppressed.BufferConfig.unbounded()</code>. RAM JVM và đĩa RocksDB phình cực nhanh tới khi toàn bộ pod chết <code>OOMKilled</code> hoặc <code>no space left on device</code>. <em>Cách phòng:</em> luôn đặt trần cứng cho bộ đệm <code>suppress()</code> bằng <code>maxBytes(...).withMaxRecords(...).shutDownWhenFull()</code> khi dùng <code>untilWindowCloses</code> (lưu ý: <code>emitEarlyWhenFull()</code> không biên dịch được với <code>untilWindowCloses</code> và phá vỡ mục tiêu "một kết quả cuối" — muốn xả sớm khi đầy thì chuyển sang <code>Suppressed.untilTimeLimit(...)</code>; hoặc dùng <code>EmitStrategy.onWindowClose()</code> để bỏ hẳn bộ đệm RAM <code>suppress</code> riêng), khống chế tỉ lệ chồng lấn hợp lý, kiểm duyệt &amp; giới hạn tốc độ khoá ở cửa API (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2</a>), và khoá quyền <code>WRITE</code> topic bằng ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</li>
</ol></div>

<h3>Ở công ty làm thế nào</h3>
<ol>
  <li><strong>Lọc sạch Event Timestamp ngay tại cổng vào:</strong> Các Topology production luôn bọc một <code>TimestampExtractor</code> tuỳ chỉnh để kẹp biên mốc giờ tương lai hoặc trả về số âm để Kafka Streams bỏ qua bản ghi lỗi và tăng <code>dropped-records-total</code> (tránh làm nhảy cóc Stream Time). Vì <code>TimestampExtractor.extract()</code> chỉ trả về mốc giờ (không thể ghi thẳng sang topic DLQ), nếu cần đẩy DLQ thì lọc/rẽ nhánh các bản ghi hỏng giờ ở bước trước đó bằng <code>split()</code>/<code>process()</code> hoặc bắt payload lỗi trong <code>DeserializationExceptionHandler</code>.</li>
  <li><strong>Luôn giới hạn bộ đệm <code>suppress()</code> (hoặc dùng <code>EmitStrategy.onWindowClose()</code>) và đặt cảnh báo <code>dropped-records-total</code>:</strong> Cấm tuyệt đối <code>BufferConfig.unbounded()</code> với luồng có dữ liệu ngoài, ghi tường minh <code>maxBytes(...).withMaxRecords(...).shutDownWhenFull()</code> (chấp nhận chạm trần thì app tắt an toàn thay vì xả sớm) — hoặc ưu tiên <code>EmitStrategy.onWindowClose()</code> trên Kafka 3.3+/4.x — và gắn cảnh báo Prometheus/Grafana (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>) cho cả <code>dropped-records-total</code> (dấu hiệu grace quá ngắn hoặc lệch đồng hồ!) lẫn consumer lag.</li>
  <li><strong>Khoá chặt Đồng phân vùng bằng Infrastructure-as-Code &amp; CI:</strong> Số partition của các cặp topic cần join được khai báo chung trong Terraform/GitOps (không tạo tay, <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>), và mọi PR đều chạy test <code>TopologyTestDriver</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) kiểm đủ sự kiện đến trễ, biên grace, gộp phiên và nhánh <code>leftJoin</code> bị <code>null</code>.</li>
  <li><strong>Chỉnh <code>max.task.idle.ms</code> cho đồng bộ Stream–Table:</strong> Vì giá trị mặc định <code>0</code> theo KIP-695 chỉ chờ tới khi đã thử fetch mọi partition đầu vào (không chờ dữ liệu chưa tới broker, còn <code>-1</code> thì tắt hẳn), đội kỹ thuật đặt một giá trị <code>max.task.idle.ms</code> dương nhỏ (chờ tối đa <code>N</code> ms) khi join luồng nhanh với bảng CDC có độ trễ để task kịp đón bản ghi bảng đang trên đường tới và giảm lỗi <code>null</code>.</li>
  <li><strong>Khống chế thời gian giữ WindowStore tường minh:</strong> Ghi nhớ bất đẳng thức <code>retention &gt;= windowSize + grace</code> (đặt qua <code>Materialized.withRetention(...)</code> cùng cấu hình <code>windowstore.changelog.additional.retention.ms</code> của ứng dụng Streams trong <code>StreamsConfig</code>, mặc định 24 giờ, được cộng thêm vào retention của topic changelog) để các phân đoạn RocksDB cũ tự dọn gọn, không ăn cạn đĩa container.</li>
  <li><strong>Biết lúc nào cần nâng cấp lên ksqlDB hoặc Apache Flink:</strong> Khi hàng chục chuyên viên dữ liệu cần viết truy vấn SQL tự do trên trạng thái cỡ nhiều TB hoặc ghép nhiều luồng phức tạp với watermark tuỳ biến, công ty sẽ đưa bài toán đó sang Flink hoặc ksqlDB (<a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Bài 8.3</a>).</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher:</strong> <em>Phân biệt Tumbling, Hopping và Session Window kèm ví dụ thực tế cho từng loại.</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Tumbling là các ô thời gian cố định không chồng lấn (vd đếm lượt check-in từng phút một — mỗi sự kiện chỉ thuộc đúng 1 ô). Hopping có độ rộng cố định nhưng bước nhảy nhỏ hơn nên các ô chồng lên nhau, một sự kiện có thể nằm ở nhiều ô (vd tỉ lệ lỗi trượt 5 phút, cập nhật mỗi 1 phút). Session không chia lưới giờ cố định mà gom các sự kiện cách nhau không quá một khoảng lặng (inactivity gap), và tự gộp hai phiên nếu có sự kiện trễ rơi vào giữa (vd phiên lướt web của người dùng với ngưỡng nghỉ 5 phút).</li>
      <li><strong>Hỏi đào sâu "vì sao":</strong> <em>Vì sao cộng tổng các cửa sổ Hopping lại ra sai tổng số đơn trong ngày?</em> (Vì các cửa sổ gối lên nhau đếm lặp cùng một sự kiện nhiều lần; muốn cộng dồn thì phải dùng Tumbling.)</li>
      <li><strong>Lỗi hay gặp:</strong> Nhầm Hopping với Sliding Window hoặc nói cửa sổ Tumbling có thể chồng lấn.</li>
    </ul>
  </li>
  <li><strong>Junior (0–1 năm):</strong> <em>Vì sao tính số liệu cửa sổ nên dùng Event Time thay vì Processing Time, và Grace Period dùng để làm gì?</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Processing Time chia nhóm theo lúc consumer đọc được tin, nên chỉ cần mạng trễ, consumer khởi động lại hoặc phát lại (replay) topic là số liệu lịch sử bị dồn sai phút. Event Time bám đúng thời điểm sự kiện thật sự xảy ra nên chính xác và tái tạo y hệt khi replay. Vì sự kiện trễ/đảo thứ tự vẫn có thể tới sau giờ kết thúc cửa sổ, Grace Period giữ cửa sổ mở tới khi <code>streamTime &gt; windowEnd + grace</code> rồi mới khoá hẳn và loại bỏ các bản ghi quá muộn.</li>
      <li><strong>Hỏi đào sâu "vì sao":</strong> <em>Chuyện gì xảy ra nếu đặt <code>grace = 0</code>?</em> (Mọi sự kiện đến trễ hoặc đảo thứ tự dù chỉ vài mili-giây qua ranh giới cửa sổ đều bị vứt bỏ âm thầm.)</li>
      <li><strong>Lỗi hay gặp:</strong> Nghĩ Grace Period đếm ngược theo đồng hồ treo tường của máy chủ thay vì theo Stream Time.</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 năm):</strong> <em>Hệ thống đếm theo phút của team đang bắn trùng 10 cảnh báo lên Slack trong cùng 1 phút — sửa thế nào và giải pháp đó đẻ ra rủi ro mới gì?</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Phép gom nhóm cửa sổ mặc định phát cập nhật liên tục mỗi khi có sự kiện mới và bộ đệm xả ra. Thêm <code>.suppress(Suppressed.untilWindowCloses(...))</code> với bộ đệm có trần dung lượng sẽ giữ các bản cập nhật trung gian tới khi <code>streamTime &gt;= windowEnd + grace</code> rồi chỉ phát duy nhất 1 kết quả chốt cho mỗi cửa sổ. Đánh đổi/rủi ro mới: tăng độ trễ bằng <code>windowSize + grace</code> VÀ phụ thuộc vào sự kiện mới để đẩy Stream Time — trên partition vắng lưu lượng, kết quả chốt sẽ bị kẹt lại trong bộ đệm cho tới khi có bản ghi tiếp theo đi vào.</li>
      <li><strong>Hỏi đào sâu "vì sao":</strong> <em>Vì sao không được dùng <code>BufferConfig.unbounded()</code> trên production?</em> (Khi lượng key bùng nổ hoặc Stream Time đứng im, bộ đệm RAM phình không giới hạn gây chết OOM.)</li>
      <li><strong>Lỗi hay gặp:</strong> Tưởng <code>suppress()</code> tự chạy một bộ hẹn giờ theo đồng hồ thật để xả cửa sổ đã đóng.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ năm):</strong> <em>So sánh join <code>KStream–KTable</code> với <code>KStream–GlobalKTable</code>, giải thích Co-partitioning và nêu hai kiểu hỏng kinh điển khi join luồng trên production.</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Join <code>KStream–KTable</code> là join phân mảnh: hai topic phải đồng phân vùng (cùng số partition, cùng kiểu key và cùng thuật toán chia partition) để cùng key rơi vào đúng một Stream Task và tra cứu RocksDB cục bộ trong micro-giây; chỉ phía <code>KStream</code> kích hoạt đầu ra. Join <code>KStream–GlobalKTable</code> chép trọn bảng về mọi thực thể, cho phép join theo khoá ngoại không cần đồng phân vùng và không cần repartition — nhưng chỉ dành cho bảng danh mục nhỏ. Hai kiểu hỏng kinh điển: (1) lệch thuật toán băm giữa các client (vd bộ chia cũ của Node vs <code>murmur2</code> của Java) làm mất khớp âm thầm mà không báo lỗi lúc bật app; và (2) đua thứ tự bảng nguội khi sự kiện luồng tới trước dòng CDC của bảng, gây mất/<code>null</code> vĩnh viễn (giảm thiểu bằng <code>max.task.idle.ms</code>, <code>leftJoin</code> + DLQ/thử lại, và nạp sẵn bảng trước khi mở tải).</li>
      <li><strong>Hỏi đào sâu "vì sao":</strong> <em>Chuyện gì xảy ra nếu một producer lỗi gửi 1 bản ghi có timestamp của 5 năm sau vào Topology đếm cửa sổ?</em> (Stream Time nhảy vọt 5 năm, đóng toàn bộ cửa sổ hiện tại và loại sạch mọi sự kiện thật về sau như tin quá trễ — phòng bằng cách kẹp biên timestamp trong <code>TimestampExtractor</code> tuỳ chỉnh.)</li>
      <li><strong>Lỗi hay gặp:</strong> Ném cả bảng lớn biến động mạnh (như 20 triệu đơn hàng hay hồ sơ người dùng) vào <code>GlobalKTable</code> chỉ để né bước repartition.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Cứu bản ghi trễ <code>E6</code> và quan sát cửa sổ Session tách làm nhiều phiên:</strong> Chạy lại Demo 1 với ân hạn rộng hơn (45 giây) và khoảng lặng phiên hẹp hơn (25 giây):
      <pre><code class="language-bash">GRACE_SEC=45 SESSION_GAP_SEC=25 node chay/kafka-8-2-window-join/01-mo-phong-cua-so-thoi-gian.mjs</code></pre>
      Kiểm chứng rằng Tumbling <code>[10:00:00..10:01:00)</code> tăng từ <code>3</code> lên <strong><code>4 lượt</code></strong> với <strong><code>droppedLate=0</code></strong> (cứu được <code>E6</code>!), tổng cộng dồn Hopping lên <strong><code>15</code></strong> với <code>droppedAssignments=0</code>, còn phiên lớn 8 sự kiện tách thành <strong>4 phiên riêng biệt</strong> (<code>Phiên #1..#4</code>).</li>
    <li><strong>Giải phóng cửa sổ <code>10:02</code> đang kẹt bằng sự kiện nhịp tim:</strong> Chạy lại Demo 2 với <code>SEND_HEARTBEAT=true</code> để đẩy Stream Time vượt mốc <code>190s</code>:
      <pre><code class="language-bash">SEND_HEARTBEAT=true node chay/kafka-8-2-window-join/02-mo-phong-gom-nhom-suppress.mjs</code></pre>
      Xác nhận Chế độ B lúc này xả ra <code>LAB-A101@[10:02..10:03) finalCount=4</code> (<code>finalEmits=3 | alertsSent=2</code> — đúng 2 cảnh báo gọn gàng thay vì 5 cảnh báo trùng ở Chế độ A!), trong khi ô mới <code>[10:03..10:04)</code> vào hàng chờ đệm.</li>
    <li><strong>Tái hiện lỗi đua thứ tự bảng nguội khi join Stream–Table:</strong> Chạy lại Demo 3 với <code>COLD_TABLE_DELAY=true</code> (giả lập dòng CDC của <code>LAB-A101</code> tới muộn ở <code>t=15s</code>, sau lượt đặt <code>BK-01</code> 5 giây):
      <pre><code class="language-bash">COLD_TABLE_DELAY=true node chay/kafka-8-2-window-join/03-mo-phong-join-luong-bang.mjs</code></pre>
      Kiểm chứng rằng dù đã đồng phân vùng chuẩn <code>4p x 4p</code>, <code>BK-01</code> vẫn bị <strong><code>NULL</code></strong> (<code>innerJoin: matched=3 | dropped=2</code>), còn <code>BK-04</code> (tới sau khi bảng có dữ liệu) vẫn khớp <code>cap=45</code> — chứng minh join <code>KStream–KTable</code> hoàn toàn theo thời điểm và không quay ngược sửa quá khứ!</li>
    <li><strong>Bài tập thiết kế cho LabFlow (giấy &amp; bút):</strong> LabFlow cần thêm hai tính năng xử lý luồng: (a) bật cảnh báo nếu cảm biến IoT báo nhiệt độ trung bình trượt 5 phút vượt 38&deg;C, cập nhật mỗi 1 phút; và (b) làm giàu mọi sự kiện <code>labflow.equipment.loans</code> (12 partition, key = <code>loanId</code>) bằng danh mục loại thiết bị (tổng cộng 150 dòng) VÀ hồ sơ sinh viên (200.000 dòng, 12 partition mang key <code>studentId</code>). Hãy chọn đúng loại cửa sổ cho (a), và chọn giữa <code>KTable</code> hay <code>GlobalKTable</code> (kèm chỗ nào phát sinh Repartition Topic) cho từng phép tra cứu ở (b). <em>(Tự đối chiếu: (a) Hopping Window <code>size=5m, advance=1m</code> với <code>aggregate()</code> giữ <code>{ sum, count }</code>; (b) 150 dòng loại thiết bị &rarr; <code>GlobalKTable</code> theo khoá ngoại với 0 repartition; với 200.000 dòng hồ sơ sinh viên, CẢ HAI phương án đều hợp lý tuỳ kích thước dòng và yêu cầu: <strong>Phương án 1 — <code>GlobalKTable</code></strong> nếu mỗi dòng hồ sơ nhỏ (~vài trăm byte, tổng chỉ vài chục MB) và ít đổi, chép đủ 200k dòng về mọi instance để join khoá ngoại với 0 repartition; <strong>Phương án 2 — <code>KTable</code> phân mảnh (12p) + Repartition Topic</strong> (đổi key luồng mượn sang <code>studentId</code> trước khi <code>leftJoin</code>) nếu mỗi dòng lớn/thay đổi liên tục, RAM/đĩa pod hẹp, hoặc cần đồng bộ mốc giờ co-partitioned / tra cứu bảng có phiên bản!)</em></li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba lệnh biến thể khớp đúng từng con số trên (<code>4 lượt / droppedLate=0 / 4 phiên</code>, <code>finalEmits=3 / alertsSent=2</code>, và <code>BK-01 -&gt; NULL / matched=3</code>), và bạn tự giải thích được không nhìn tài liệu vì sao <code>suppress()</code> bị kẹt trên partition vắng khách cũng như khi nào <code>GlobalKTable</code> thắng <code>KTable</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Event Time vs Processing Time (thời điểm sự kiện vs xử lý)</span><span class="v">Event Time là lúc sự kiện thật sự xảy ra; Processing Time là đồng hồ máy lúc consumer đọc (sai lệch khi có lag hoặc replay).</span></div>
  <div class="kv"><span class="k">Stream Time (thời gian luồng)</span><span class="v">Mốc Event Time lớn nhất từng thấy trong một Stream Task; chỉ tiến lên và quyết định lúc đóng cửa sổ cũng như xả <code>suppress()</code>.</span></div>
  <div class="kv"><span class="k">Grace Period (thời gian ân hạn)</span><span class="v">Khoảng thời gian chờ thêm sau giờ kết thúc cửa sổ để vẫn đón nhận bản ghi đến trễ/đảo thứ tự trước khi loại bỏ.</span></div>
  <div class="kv"><span class="k">Tumbling Window (cửa sổ lật cố định)</span><span class="v">Các ô thời gian độ dài đều nhau, không chồng lấn, bám mốc chuẩn; mỗi sự kiện chỉ rơi vào đúng một ô.</span></div>
  <div class="kv"><span class="k">Hopping Window (cửa sổ nhảy chồng lấn)</span><span class="v">Các ô độ dài cố định dịch chuyển theo bước nhảy nhỏ hơn; một sự kiện có thể nằm ở nhiều ô (không được cộng dồn làm tổng).</span></div>
  <div class="kv"><span class="k">Session Window (cửa sổ phiên)</span><span class="v">Cửa sổ co giãn theo khoảng lặng hoạt động; sự kiện trễ rơi vào giữa sẽ gộp hai phiên cũ thành một phiên duy nhất.</span></div>
  <div class="kv"><span class="k">Suppression (<code>suppress()</code> — nén bản ghi trung gian)</span><span class="v">Toán tử giữ các bản cập nhật cửa sổ trong bộ đệm RAM tới khi <code>streamTime &gt;= windowEnd + grace</code> để phát duy nhất một kết quả cuối.</span></div>
  <div class="kv"><span class="k">Co-partitioning (đồng phân vùng)</span><span class="v">Điều kiện bắt buộc của join phân mảnh: hai topic phải có cùng số partition, cùng kiểu khoá và cùng thuật toán chia partition.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Luôn thiết kế xoay quanh Event Time + Grace Period:</strong> Processing Time làm lệch số liệu khi có lag hay phát lại; hãy chọn <code>grace</code> theo độ trễ đo thật và giám sát <code>dropped-records-total</code>.</li>
  <li><strong>Chọn đúng hình dạng cửa sổ:</strong> Tumbling cho số đếm cộng dồn theo phút, Hopping cho cảnh báo trượt mượt (tuyệt đối không cộng tổng các ô), Session cho chuỗi phiên hoạt động (biết sẽ có gộp phiên), và Sliding cho khoảng neo theo sự kiện.</li>
  <li><strong>Chặn spam cảnh báo bằng <code>suppress()</code> có trần bộ nhớ hoặc <code>EmitStrategy.onWindowClose()</code>:</strong> Gom nhóm cửa sổ mặc định phát bản cập nhật trung gian (được gộp bớt qua record cache); dùng <code>Suppressed.untilWindowCloses(BufferConfig.maxBytes(...).shutDownWhenFull())</code> (đầy buffer thì tắt app) hoặc cách mới <code>EmitStrategy.onWindowClose()</code> (Kafka 3.3+/4.x, không cần buffer RAM riêng), và tính sẵn phương án cho partition vắng lưu lượng.</li>
  <li><strong>Đồng phân vùng là luật sắt của join <code>KStream–KTable</code>:</strong> Phải khớp cả số partition LẪN hàm băm khoá; dùng <code>GlobalKTable</code> cho bảng danh mục nhỏ khi cần join khoá ngoại với 0 repartition.</li>
  <li><strong>Phòng nhảy cóc đồng hồ và đua bảng nguội:</strong> Kẹp biên mốc giờ tương lai trong <code>TimestampExtractor</code>, dùng <code>leftJoin</code> + <code>max.task.idle.ms</code> để đón dòng CDC trễ, và cấm dùng bộ đệm RAM không giới hạn với dữ liệu bên ngoài.</li>
  <li><strong>Bước tiếp theo (<a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Bài 8.3</a>):</strong> xem ksqlDB cho phép viết gọn toàn bộ cửa sổ và phép join này bằng SQL ra sao, và khi nào hệ thống lớn cần bước sang Apache Flink!</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka Streams</span><span class="lc-sub">Tài liệu gốc về TimeWindows, SessionWindows, SlidingWindows, Suppressed, các kiểu Join và TimestampExtractor.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka 4.x &amp; Bảng cấu hình</span><span class="lc-sub">Bảng tham số chuẩn cho max.task.idle.ms, statestore.cache.max.bytes và thời gian lưu changelog WindowStore.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Hướng dẫn Windowing &amp; Joins trên Kafka Streams</span><span class="lc-sub">Các bài thực hành trực quan so sánh Tumbling, Hopping, Session, suppression và join đồng phân vùng.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka — Tài liệu tham chiếu</span><span class="lc-sub">Hướng dẫn chính thức tích hợp Kafka Streams Topology, Serdes và kiểm thử trong ứng dụng Spring Boot.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare (2022) — Xử lý 1 nghìn tỉ tin nhắn với Kafka</span><span class="lc-sub">Bài học vận hành 14 cụm Kafka (~330 node), xử lý hơn 1 nghìn tỉ tin nhắn và quy định một kiểu Protobuf mỗi topic trên cụm Messagebus.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare (2023) — Tự khởi động lại Kafka consumer bất thường</span><span class="lc-sub">Vì sao giám sát tiến triển offset bắt được consumer xử lý luồng bị treo mà kiểm tra kết nối ngây thơ bỏ sót.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.3 — ksqlDB and Apache Flink at a glance|||8.3 — Lướt qua ksqlDB và Apache Flink",
      slug: "kafka-8-3-ksqldb-flink",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu SQL trên luồng (Push Query vs Pull Query trong ksqlDB), kiến trúc cụm phân tán của Apache Flink (Watermark, Side Output ở DataStream, Checkpoint lấy cảm hứng từ Chandy-Lamport, Savepoint), và biết rõ khi nào dừng ở Kafka Streams/ksqlDB hay nâng cấp lên Apache Flink qua 3 mô phỏng chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.3 · Stream processing</span>
<h2>Streaming SQL with ksqlDB and distributed scale with Apache Flink: picking the right stream engine</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a>, you built stateful topologies, time windows, and stream–table joins with <strong>Kafka Streams</strong>. Two practical questions immediately show up on real teams: first, <em>"My team writes Node.js and SQL — do we really have to write Java Kafka Streams code just to count bookings per minute?"</em> Second, <em>"What happens when our workload outgrows Kafka partitions, holds hundreds of gigabytes of state, or needs to join live Kafka topics with 90 days of historical S3 files?"</em> This lesson introduces <strong>ksqlDB</strong> (Streaming SQL on top of Kafka Streams) and <strong>Apache Flink</strong> (a standalone distributed stream-and-batch engine), showing exactly how Push/Pull queries, Watermarks, Side Outputs, and Checkpoints inspired by Chandy-Lamport work — and when each tool is worth its operational cost.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-12-3-view">PostgreSQL 12.3 — View</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-12-4-materialized-view">PostgreSQL 12.4 — Materialized View</a>: you already understand how SQL views wrap reusable queries and how materialized views trade extra storage for fast reads on static tables. <strong>We will not repeat standard SQL syntax here</strong> — instead, this lesson shows how SQL changes when rows never stop arriving (Push vs Pull queries in ksqlDB) and why dedicated distributed engines like Apache Flink exist beyond Kafka Streams.</p></div>

<p><em>Scope boundary:</em> core <code>KStream</code>/<code>KTable</code>/RocksDB mechanics were covered in <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a> and window/join semantics in <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a>; Event Sourcing and CQRS boundaries with Kafka come next in <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Lesson 8.4</a>. Deeper analytics trade-offs across Flink, ClickHouse materialized views, and Spark Structured Streaming will be covered in <a href="/courses/data-engineering/learn?lessonSlug=dataeng-10-1-khi-nao">Data Engineering 10.1</a>, <a href="/courses/data-engineering/learn?lessonSlug=dataeng-10-3-cong-cu">Data Engineering 10.3</a>, and <a href="/courses/spark-lakehouse/learn?lessonSlug=spark-lh-4-5-spark-vs-flink">Spark &amp; Lakehouse 4.5</a>.</p>

<h3>1. What Streaming SQL really is: Push Query, Pull Query, and how ksqlDB compiles SQL into Kafka Streams</h3>
<p>Traditional SQL on PostgreSQL runs against a <strong>bounded table</strong> sitting still on disk. You send <code>SELECT COUNT(*) FROM checkins</code>, PostgreSQL scans the rows (or an index), returns a single number, and closes the query. On a Kafka topic, new events keep arriving every second forever — the table never finishes!</p>

<p><strong>Everyday analogy:</strong> Traditional SQL is <strong>asking a librarian to count how many books are on a shelf right now</strong> — you get one answer and the conversation ends. A Streaming SQL <strong>Push Query</strong> is <strong>subscribing to a live airport departures board</strong>: the connection stays open and pushes every new flight update to your screen the moment it changes. A Streaming SQL <strong>Pull Query</strong> is <strong>glancing at the stadium scoreboard</strong>: a dedicated operator continuously updates the score behind the scenes (a <strong>Materialized View</strong>), so your lookup returns the latest number in milliseconds without re-watching the whole match from kickoff!</p>

<p><strong>ksqlDB</strong> (built by Confluent on top of Apache Kafka) puts a SQL engine directly over <strong>Kafka Streams</strong>. Every <code>CREATE STREAM</code>, <code>CREATE TABLE</code>, and <code>SELECT ... AS SELECT</code> statement is parsed by a <strong>ksqlDB Server</strong> and compiled into a real Kafka Streams Topology — using the exact same RocksDB State Stores, Changelog Topics, and consumer groups you learned in Lessons 8.1 and 8.2.</p>

<div class="callout warn"><p><strong>Ecosystem, license, and version check before adopting ksqlDB:</strong> Unlike Kafka Streams (which is part of Apache Kafka under the Apache 2.0 license), <strong>ksqlDB is NOT an Apache Kafka project</strong>. It is developed by Confluent under the <strong>Confluent Community License</strong> (source-available, with restrictions on offering it as a competing managed SaaS), and Confluent has increasingly focused its streaming-SQL investment on <strong>Apache Flink</strong>. Before selecting ksqlDB or Flink for production, verify the <strong>current project status, maintenance activity, and exact release versions</strong> on <code>docs.ksqldb.io</code> and <code>flink.apache.org</code>.</p></div>

<div class="callout ok"><p><strong>Great news for Node.js and non-JVM developers:</strong> In <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a>, you saw that Kafka Streams is a JVM-only library. Because ksqlDB runs as a separate server exposing an HTTP/REST API and writing results back to standard Kafka topics, an Express/TypeScript backend or data analyst can define stateful windows and joins in pure SQL, query live materialized tables over HTTP (Pull Query), or consume the enriched output topic with KafkaJS / <code>@confluentinc/kafka-javascript</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>) — without writing a single line of Java!</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Client / App Layer</span><span class="lz-v">ksqlDB CLI, Node.js / Express via HTTP REST (<code>/query-stream</code>, <code>/ksql</code>), or downstream consumers reading enriched Kafka output topics.</span></div>
  <div class="lz-layer"><span class="lz-k">ksqlDB Server</span><span class="lz-v">SQL parser, query planner, and DDL/DML coordinator. Compiles each persistent SQL statement into a runnable stream topology and validates schemas against Schema Registry.</span></div>
  <div class="lz-layer"><span class="lz-k">Kafka Streams Engine</span><span class="lz-v">Embedded inside ksqlDB Server: runs Stream Tasks, local RocksDB State Stores for materialized tables, and internal Repartition/Changelog topics.</span></div>
  <div class="lz-layer"><span class="lz-k">Apache Kafka Cluster</span><span class="lz-v">Stores raw input topics (e.g. <code>labflow.checkins.v1</code>), internal compacted changelogs, and derived output topics that any service can consume.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Query Style</th>
      <th>Data Shape</th>
      <th>Terminates?</th>
      <th>How results arrive</th>
      <th>LabFlow example</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Traditional SQL</strong> (PostgreSQL)</td>
      <td>Bounded table on disk</td>
      <td>Yes (returns once)</td>
      <td>Single snapshot result set</td>
      <td>Monthly lab usage report for last semester</td>
    </tr>
    <tr>
      <td><strong>Push Query</strong> (<code>EMIT CHANGES</code>)</td>
      <td>Unbounded stream or table changelog</td>
      <td>No (stays open until cancelled)</td>
      <td>Continuous stream of updates pushed as events arrive</td>
      <td>Live operations wallboard showing room check-in spikes</td>
    </tr>
    <tr>
      <td><strong>Windowed Persistent Query</strong> (<code>CREATE TABLE ... AS SELECT ... EMIT FINAL</code>)</td>
      <td>Windowed stream aggregation persisted to a Kafka topic</td>
      <td>Runs continuously on the server</td>
      <td>Suppresses intermediate updates and emits strictly one final row per key after window + grace closes</td>
      <td>1-minute final room occupancy alert stream without intermediate spam</td>
    </tr>
    <tr>
      <td><strong>Pull Query</strong> (ksqlDB Materialized Table)</td>
      <td>Continuously maintained RocksDB state store</td>
      <td>Yes (key lookup in ms; range scan <code>O(windows per key)</code> on windowed tables)</td>
      <td>Current value(s) for a specific key (e.g. <code>WHERE room_id = 'LAB-A101'</code>)</td>
      <td>Express API endpoint checking current 1-minute occupancy of room <code>LAB-A101</code></td>
    </tr>
  </tbody>
</table>

<h3>2. Seeing Streaming SQL in action: Push Query vs Pull Query and the <code>auto.offset.reset</code> trap</h3>
<p>Two things trip up nearly every engineer running their first ksqlDB query:</p>
<ol>
  <li><strong><code>EMIT CHANGES</code> vs <code>EMIT FINAL</code>:</strong> A Push Query or persistent query with <code>EMIT CHANGES</code> emits an updated row on <em>every</em> incoming check-in (noisy for alerts), whereas <code>EMIT FINAL</code> is the final-result emission mode for windowed persistent queries (<code>CREATE TABLE ... AS SELECT ... WINDOW ... GROUP BY ... EMIT FINAL</code>), buffering until the window closes plus grace period and emitting strictly one final row per key (the SQL equivalent of Kafka Streams' <code>suppress()</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a> — see §5A for an actual SQL example and version support caveats).</li>
  <li><strong>The <code>auto.offset.reset = 'latest'</code> trap:</strong> Just like a standard Kafka consumer (<a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Lesson 3.1</a>), ksqlDB defaults to <code>auto.offset.reset = 'latest'</code>. If 4 historical check-ins are already sitting in <code>labflow.checkins.v1</code> when you run <code>CREATE TABLE</code> without first executing <code>SET 'auto.offset.reset' = 'earliest';</code>, your materialized table silently skips all 4 prior records!</li>
</ol>

<p>Run Simulation 1 on your machine (pure Node.js, no broker required; deterministic run verified on macOS arm64, Node v26.8.1 — your machine will match these exact counts):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-8-3-ksqldb-flink/01-mo-phong-streaming-sql-push-pull.mjs (key simulation logic)</span>
function runKsqlTableQuery({ autoOffsetReset, emitMode }) {
  const startOffset = autoOffsetReset === 'earliest' ? 0 : topicLog.findIndex((r) =&gt; r.phase === 'live');
  const materializedTable = new Map();
  const pushLog = [];
  let streamTime = 0;

  for (let i = startOffset; i &lt; topicLog.length; i++) {
    const rec = topicLog[i];
    streamTime = Math.max(streamTime, rec.ts);
    const winStart = Math.floor(rec.ts / WINDOW_SEC) * WINDOW_SEC;
    const key = rec.roomId + '@' + winStart;
    const row = materializedTable.get(key) ?? { roomId: rec.roomId, winStart, count: 0, closed: false };
    row.count += 1;
    materializedTable.set(key, row);

    if (emitMode === 'changes') {
      pushLog.push('  [PUSH CHANGES] offset=' + rec.offset + ' ts=' + fmtTime(rec.ts) + ' -&gt; ' + rec.roomId + ' ... count=' + row.count);
    } else {
      for (const entry of materializedTable.values()) {
        if (!entry.closed &amp;&amp; streamTime &gt;= entry.winStart + WINDOW_SEC + GRACE_SEC) {
          entry.closed = true;
          pushLog.push('  [PUSH FINAL]   streamTime=' + fmtTime(streamTime) + ' -&gt; ' + entry.roomId + ' ... finalCount=' + entry.count);
        }
      }
    }
  }
  return { startOffset, skipped: startOffset, pushLog, pullQuery: (r, w) =&gt; materializedTable.get(r + '@' + w)?.count ?? 0 };
}</code></pre>
<pre><code class="language-bash">node chay/kafka-8-3-ksqldb-flink/01-mo-phong-streaming-sql-push-pull.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình: EMIT_MODE=changes | GRACE_SEC=10s | topic=labflow.checkins.v1 (8 bản ghi: 4 lịch sử + 4 trực tiếp)

--- 1. Persistent Query ĐÚNG (auto.offset.reset = earliest) ---
  [PUSH CHANGES] offset=0 ts=10:00:05 -&gt; LAB-A101 [10:00:00..10:01:00) count=1
  [PUSH CHANGES] offset=1 ts=10:00:14 -&gt; LAB-A101 [10:00:00..10:01:00) count=2
  [PUSH CHANGES] offset=2 ts=10:00:22 -&gt; LAB-B202 [10:00:00..10:01:00) count=1
  [PUSH CHANGES] offset=3 ts=10:00:31 -&gt; LAB-A101 [10:00:00..10:01:00) count=3
  [PUSH CHANGES] offset=4 ts=10:00:42 -&gt; LAB-A101 [10:00:00..10:01:00) count=4
  [PUSH CHANGES] offset=5 ts=10:00:49 -&gt; LAB-B202 [10:00:00..10:01:00) count=2
  [PUSH CHANGES] offset=6 ts=10:00:55 -&gt; LAB-A101 [10:00:00..10:01:00) count=5
  [PUSH CHANGES] offset=7 ts=10:01:15 -&gt; LAB-A101 [10:01:00..10:02:00) count=1
Tổng dòng đẩy ra (Push Query): 8 | bỏ sót lịch sử=0
Pull Query tra theo khoá (mili-giây; bảng có cửa sổ quét dải O(số cửa sổ của khoá)) tại t=10:01:15:
  SELECT count WHERE room='LAB-A101' AND win='10:00' -&gt; 5
  SELECT count WHERE room='LAB-B202' AND win='10:00' -&gt; 2
  SELECT count WHERE room='LAB-A101' AND win='10:01' -&gt; 1

--- 2. Bẫy cấu hình SAI (mặc định auto.offset.reset = latest) ---
Bỏ sót bản ghi lịch sử: 4 (bắt đầu đọc từ offset=4)
  Pull Query LAB-A101 [10:00] = 2 (thiếu 3 lượt!)
  Pull Query LAB-B202 [10:00] = 1 (thiếu 1 lượt!)
Tổng sai lệch đếm cửa sổ 10:00 khi quên 'earliest': -4 lượt.</div>

<p>Read the numbers side by side. With <code>auto.offset.reset = 'earliest'</code>, the persistent table processes all 8 records (<code>bỏ sót lịch sử=0</code>) and serves millisecond key-based Pull Queries (<code>LAB-A101 [10:00] -&gt; 5</code>, <code>LAB-B202 [10:00] -&gt; 2</code>; note that on a windowed table RocksDB performs a range scan across the windows stored for that key, so complexity is <code>O(number of windows for that key)</code> rather than strict <code>O(1)</code>). Leaving the default <code>latest</code> silently skips offsets <code>0..3</code> — your Pull Query returns <code>2</code> instead of <code>5</code> for <code>LAB-A101</code> (an undercount of <code>-4</code> across the minute) with zero errors logged!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — confusing an interactive Push Query with a Persistent Query, and forgetting <code>earliest</code>.</strong> Running bare <code>SELECT room_id, COUNT(*) FROM checkins GROUP BY room_id EMIT CHANGES;</code> in the ksqlDB CLI only creates a <em>transient</em> query — the second you press <code>Ctrl+C</code> or close your terminal, it stops and leaves no materialized table or output topic behind. To keep state alive 24/7 in production, always use <code>CREATE TABLE ... AS SELECT</code> (or <code>CREATE STREAM ... AS SELECT</code>) — and explicitly decide whether you need <code>SET 'auto.offset.reset' = 'earliest';</code> before creating it so existing compacted lookup tables or recent events are not silently skipped!</p></div>

<h3>3. What Apache Flink is: a standalone distributed stream-and-batch engine (and how it differs from Kafka Streams / ksqlDB)</h3>
<p>Because ksqlDB is built directly on Kafka Streams, it inherits both Kafka Streams' strengths <em>and</em> its architectural limits: every input and output lives in Kafka, maximum parallelism is tied to input topic partition counts, and state scales with local instance disks and Kafka changelog topics. Once an organization scales to massive real-time fraud scoring, multi-hundred-gigabyte stateful aggregations, or joining live Kafka streams with historical data lakes, it meets <strong>Apache Flink</strong>.</p>

<p><strong>Everyday analogy:</strong></p>
<ul>
  <li><strong>Kafka Streams</strong> is a <strong>prep station built right inside your restaurant kitchen</strong> (your Spring/Java microservice): zero separate building to rent, simple to staff, but bounded by the size of your restaurant.</li>
  <li><strong>ksqlDB</strong> is <strong>handing SQL order tickets to that same Kafka-powered kitchen</strong>: fast for analysts and Node.js teams who speak SQL, still limited to ingredients coming off Kafka's conveyor belt.</li>
  <li><strong>Apache Flink</strong> is a <strong>dedicated industrial central food-processing plant</strong> (its own distributed cluster): raw ingredients arrive from <em>anywhere</em> (Kafka, PostgreSQL CDC, S3/Iceberg Parquet files, HTTP APIs), finished goods ship to <em>anywhere</em> (Kafka, ClickHouse, PostgreSQL, S3), and you can scale the factory floor independently of how many delivery docks (Kafka partitions) you have!</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">JobManager (Coordinator)</span><span class="lz-v">Receives the compiled <code>JobGraph</code> (planned on the client or SQL Gateway), builds the <code>ExecutionGraph</code>, schedules subtasks onto slots, triggers distributed <strong>Checkpoint Barriers</strong>, and handles failover.</span></div>
  <div class="lz-layer"><span class="lz-k">TaskManagers &amp; Task Slots</span><span class="lz-v">Worker JVM processes executing parallel subtasks (e.g. 4 Kafka source subtasks feeding 12 heavy scoring subtasks) with local RocksDB state backends.</span></div>
  <div class="lz-layer"><span class="lz-k">Watermarks &amp; Side Outputs</span><span class="lz-v">Explicit event-time watermarks advance across operators; in the DataStream API, records arriving past allowed lateness can be routed to a dedicated <strong>Side Output</strong> stream instead of disappearing silently (note: Flink SQL drops late records past the watermark).</span></div>
  <div class="lz-layer"><span class="lz-k">Durable Checkpoint / Savepoint Storage</span><span class="lz-v">Distributed snapshots written asynchronously to S3 / GCS / HDFS (inspired by the Chandy-Lamport algorithm) so failed TaskManagers restore exact source offsets + operator state without stopping the world.</span></div>
</div>

<p>Four concrete engineering superpowers separate Apache Flink from Kafka Streams and ksqlDB:</p>
<ol>
  <li><strong>Automatic Checkpoints (for crash recovery):</strong> Flink periodically injects lightweight <em>checkpoint barriers</em> into every input stream (inspired by the Chandy-Lamport algorithm). Each operator aligns barriers from all upstream branches and then copies its RocksDB state and Kafka offsets <em>asynchronously</em> to durable object storage (like S3) while continuing to process new events. If a TaskManager crashes, Flink rewinds Kafka offsets and operator state together to the last completed checkpoint.</li>
  <li><strong>Manual Savepoints (for planned rescaling &amp; compatible upgrades):</strong> Unlike automatic checkpoints, a <strong>Savepoint</strong> is triggered manually by an operator and stored in a self-contained format. Savepoints work reliably for <strong>changing parallelism</strong> (e.g. rescaling from 4 to 12 slots), cluster migration, and <strong>DataStream API code upgrades</strong> where operators have explicit, stable <code>uid()</code> identifiers. By contrast, in <strong>Flink SQL</strong>, modifying a query frequently changes the generated execution plan so old Savepoint state cannot be reused — teams instead run a parallel (Blue-Green) job or backfill (Flink's <code>COMPILE PLAN</code> feature for SQL upgrades is still experimental/limited).</li>
  <li><strong>Decoupled Parallelism (beyond default partition counts):</strong> In Kafka Streams (<a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a>), a 4-partition topic defaults to 4 active Stream Tasks. That partition ceiling <em>can</em> be worked around — for instance, calling <code>repartition()</code> into a wider intermediate topic or using a plain consumer with an internal worker pool — but at extra cost (more broker I/O, storage, or manual ordering/commit complexity). In Flink, 4 source subtasks read the 4 Kafka partitions and redistribute (<code>rebalance</code> or <code>keyBy</code>) heavy CPU/ML scoring directly across 12, 32, or 100 Task Slots inside the same pipeline.</li>
  <li><strong>Event-Time Watermarks, Allowed Lateness &amp; Side Outputs + Unified Batch/Streaming:</strong> Flink tracks event time explicitly via Watermarks (formula below), supports DataStream <code>allowedLateness</code> and <code>sideOutputLateData</code> so ultra-late records can be reconciled instead of silently dropped, and treats batch data as a <em>bounded stream</em> — letting one Flink SQL query backfill 90 days of S3/R2 Parquet files and continue live on Kafka across multi-source/multi-sink ecosystems (Kafka, PostgreSQL, ClickHouse, Iceberg) without a separate Kafka Connect cluster.</li>
</ol>

<h4>How a Checkpoint Barrier flows across two parallel branches</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Inject</span><span class="lz-t">JobManager triggers Checkpoint <code>chk-1</code></span><span class="lz-d">Both Kafka source subtasks (Partition 0 and Partition 1) record their current offsets and emit barrier <code>[B1]</code> into the stream.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Align</span><span class="lz-t">Downstream operator aligns both branches</span><span class="lz-d">If Partition 0's <code>[B1]</code> arrives first, the stateful operator buffers post-<code>[B1]</code> records from Partition 0 until Partition 1's <code>[B1]</code> also arrives.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Snapshot</span><span class="lz-t">Async RocksDB snapshot to S3</span><span class="lz-d">Once aligned, the operator snapshots its RocksDB state asynchronously in the background to S3/GCS while forwarding <code>[B1]</code> downstream and resuming normal processing.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Complete</span><span class="lz-t">JobManager commits metadata</span><span class="lz-d">When all operators acknowledge <code>chk-1</code>, the JobManager marks it complete — guaranteeing offsets and state match the exact same point in the stream.</span></div>
</div>

<h4>How Flink Watermarks work (formula &amp; step-by-step trace for Simulation 2)</h4>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a>, you saw Stream Time and grace period in Kafka Streams. Apache Flink uses an explicit <strong>Watermark</strong> formula for bounded out-of-orderness:</p>
<ul>
  <li><code>watermark = max_event_time_seen &minus; out_of_orderness</code> (in Simulation 2 below: <code>watermark = max_event_time &minus; 10s</code>).</li>
  <li>A window <code>[start, end)</code> closes as soon as <code>watermark &gt;= end</code>. Here, the 1-minute window <code>[10:00:00, 10:01:00)</code> stays open until <code>watermark &gt;= 10:01:00</code>.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Seq</th>
      <th>Room</th>
      <th>Event time</th>
      <th>Max event time</th>
      <th>Watermark after event (<code>max &minus; 10s</code>)</th>
      <th>What happens to the event</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><code>#1..#5</code></td><td>A101 / B202</td><td><code>10:00:10..10:00:58</code></td><td><code>10:00:58</code></td><td><code>10:00:48</code></td><td>All 5 enter window <code>10:00</code> (A101=3, B202=2). Checkpoint <code>chk-1</code> saved after <code>#5</code>.</td></tr>
    <tr><td><code>#6</code></td><td>LAB-B202</td><td><code>10:01:02</code></td><td><code>10:01:02</code></td><td><code>10:00:52</code></td><td>Enters window <code>10:01</code> (B202=1). Watermark <code>10:00:52 &lt; 10:01:00</code> &rarr; window <code>10:00</code> is still OPEN!</td></tr>
    <tr><td><code>#7</code></td><td>LAB-A101</td><td><code>10:00:52</code> (late 10s)</td><td><code>10:01:02</code></td><td><code>10:00:52</code></td><td>Arrives while watermark is <code>10:00:52 &lt; 10:01:00</code> &rarr; still accepted into <code>10:00</code> (<strong>A101 count=4</strong>). Crash happens right after <code>#7</code>.</td></tr>
    <tr><td><code>#8</code></td><td>LAB-B202</td><td><code>10:01:16</code></td><td><code>10:01:16</code></td><td><code>10:01:06</code></td><td>Enters window <code>10:01</code> (B202=2). Watermark hits <code>10:01:06 &gt;= 10:01:00</code> &rarr; <strong>closes window <code>10:00</code></strong>!</td></tr>
    <tr><td><code>#9</code></td><td>LAB-A101</td><td><code>10:00:40</code> (too late)</td><td><code>10:01:16</code></td><td><code>10:01:06</code></td><td>Window <code>10:00</code> is already CLOSED &rarr; routed to DataStream <strong>Side Output (<code>late-events</code>)</strong>.</td></tr>
    <tr><td><code>#10</code></td><td>LAB-A101</td><td><code>10:01:22</code></td><td><code>10:01:22</code></td><td><code>10:01:12</code></td><td>Enters window <code>10:01</code> (A101=1). Final watermark = <code>10:01:12</code>.</td></tr>
  </tbody>
</table>

<p>Run Simulation 2 to watch Flink's Watermark + Side Output routing and real on-disk Checkpoint Barrier recovery (writes and cleans up a real JSON snapshot inside <code>tmp/kafka-8-3-ksqldb-flink/</code>; deterministic run verified on macOS arm64, Node v26.8.1):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-8-3-ksqldb-flink/02-mo-phong-flink-checkpoint-watermark.mjs (key checkpoint logic)</span>
for (const ev of events) {
  state[ev.roomId] += 1;
  offsets[ev.part] = ev.offset;

  if (useCheckpoint &amp;&amp; ev.seq === 5) {
    <span class="tok-comment">// Simplified sync write for readability; real Flink snapshots asynchronously in the background</span>
    const snapshot = { checkpointId: 'chk-1', offsets: { ...offsets }, state: { ...state } };
    fs.writeFileSync(CHK_FILE, JSON.stringify(snapshot), 'utf8');
  }
  if (ev.seq === CRASH_AT_SEQ) break; <span class="tok-comment">// TaskManager crashes mid-flight!</span>
}</code></pre>
<pre><code class="language-bash">node chay/kafka-8-3-ksqldb-flink/02-mo-phong-flink-checkpoint-watermark.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình: OUT_OF_ORDERNESS_SEC=10s | CRASH_AT_SEQ=7 | tổng sự kiện=10

--- 1. Watermark &amp; Side Output (không lặng lẽ vứt bản ghi trễ) ---
  Cửa sổ chính LAB-A101@10:00:00 -&gt; count=4
  Cửa sổ chính LAB-A101@10:01:00 -&gt; count=1
  Cửa sổ chính LAB-B202@10:00:00 -&gt; count=2
  Cửa sổ chính LAB-B202@10:01:00 -&gt; count=2
  Side Output (late-events): 1 bản ghi (seq#9@10:00:40) | inWindows=9 | droppedSilently=0
  Watermark cuối cùng: 10:01:12

--- 2. Khôi phục sau sập TaskManager (Checkpoint Barrier ghi tệp thật ở tmp/) ---
  [Mô hình đơn giản hoá: offset tiến, state mất] LAB-A101=2 | LAB-B202=1 | replay=0 | saiLệch=-7
  [ĐÚNG - bật Checkpoint]                        LAB-A101=6 | LAB-B202=4 | replay=2 | chkBytes=84B | saiLệch=0
  Đáp án chuẩn (không sập): LAB-A101=6 | LAB-B202=4</div>

<p>Look at both halves of that output:</p>
<ul>
  <li><strong>Watermark + Side Output:</strong> Following the timeline table above with <code>OUT_OF_ORDERNESS_SEC=10s</code>, <code>seq#7</code> (<code>10:00:52</code>) arrives when watermark is only <code>10:00:52 &lt; 10:01:00</code>, so it still lands inside <code>LAB-A101@10:00:00</code> (<code>count=4</code>). Only <code>seq#9@10:00:40</code> arrives after <code>seq#8</code> pushes the watermark to <code>10:01:06</code>, so it is routed to <code>Side Output (late-events)</code>. The script calculates <code>droppedSilently = total(10) &minus; inWindows(9) &minus; sideOutput(1) = 0</code>, confirming every simulated event is accounted for.</li>
  <li><strong>Checkpoint Recovery (and what real Flink does when checkpoints are off):</strong> With Checkpoint <code>chk-1</code> persisted (<code>84B</code> JSON file on disk — written synchronously here for simplicity, whereas real Flink snapshots asynchronously in the background), Flink restores offsets and counts at <code>seq#5</code>, replays strictly the <code>2</code> post-checkpoint records (<code>seq#6</code> and <code>seq#7</code>), and finishes with <strong>zero drift</strong> (<code>LAB-A101=6 | LAB-B202=4 | saiLệch=0</code>). Notice the first line is explicitly labeled <em>"simplified model: offsets advance, state lost"</em> (<code>saiLệch=-7</code>) to illustrate the danger of losing state; in <strong>real Apache Flink</strong>, the Kafka source only commits offsets when a checkpoint completes — so when checkpointing is disabled, a crashed job either <strong>fails outright</strong> (default restart strategy is no-restart) or <strong>restarts from <code>scan.startup.mode</code></strong> (losing state and replaying/recounting from the start) rather than skipping offsets forward!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — running Flink with Checkpointing disabled (or writing checkpoints to ephemeral local container disk).</strong> By default in many Flink quickstarts, checkpointing is <strong>off</strong> until you explicitly configure <code>execution.checkpointing.interval</code> and a remote storage URI (like S3/GCS/HDFS). Everything looks blazing fast in dev until a Kubernetes pod restarts and wipes hours of stateful windows! Also watch for <strong>Backpressure</strong>: when a slow sink stalls downstream operators, aligned checkpoint barriers pile up behind buffered records until checkpoints time out — consider Flink's <em>unaligned checkpoints</em> or fix the slow sink first.</p></div>

<h3>4. Decision guide: Plain Consumer vs Kafka Streams vs ksqlDB vs Apache Flink</h3>
<p>You do not earn bonus points in engineering for picking the heaviest distributed cluster. The best architecture is the <strong>simplest engine that cleanly meets your throughput, state, team skill, and source/sink requirements</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Plain Consumer + DB/Redis</th>
      <th>Kafka Streams</th>
      <th>ksqlDB</th>
      <th>Apache Flink</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Deployment &amp; Ops Cost</strong></td>
      <td>Lowest (just your app)</td>
      <td>Low (library embedded inside Java/Spring app; no extra cluster; Apache 2.0)</td>
      <td>Medium (separate ksqlDB server cluster + Kafka; Confluent Community License — not Apache Kafka)</td>
      <td>Highest (dedicated JobManager + TaskManagers + durable checkpoint storage; Apache 2.0)</td>
    </tr>
    <tr>
      <td><strong>Language &amp; Team Fit</strong></td>
      <td>Node.js, Java, Go, Python — anything</td>
      <td>Java / Kotlin / Scala (JVM only)</td>
      <td>Streaming SQL + HTTP REST (great for Node.js &amp; SQL analysts)</td>
      <td>Flink SQL, Java, Scala, Python (PyFlink)</td>
    </tr>
    <tr>
      <td><strong>Sources &amp; Sinks</strong></td>
      <td>Any (you write the code)</td>
      <td>Kafka &rarr; Kafka only</td>
      <td>Kafka &rarr; Kafka (+ optional Connect integration)</td>
      <td>Multi-source &amp; multi-sink (Kafka, CDC, S3/Iceberg, JDBC, ClickHouse, files)</td>
    </tr>
    <tr>
      <td><strong>Parallelism &amp; State Ceiling</strong></td>
      <td>Bounded by DB/Redis &amp; partitions (can fan out to worker pools with care)</td>
      <td>Defaults to input partition count (workaround via <code>repartition()</code> costs extra I/O); local RocksDB + Kafka changelog</td>
      <td>Same as Kafka Streams (runs Kafka Streams under the hood)</td>
      <td>Decoupled from partition count; scales to hundreds of GB / TB state + S3 checkpoints</td>
    </tr>
    <tr>
      <td><strong>Batch + Stream Backfill</strong></td>
      <td>Separate batch script</td>
      <td>Replay Kafka retention only</td>
      <td>Replay Kafka retention only</td>
      <td>Native unified Batch + Streaming (e.g. backfill S3 Parquet + live Kafka)</td>
    </tr>
    <tr>
      <td><strong>Best Fit</strong></td>
      <td>Simple CRUD reactions, sending emails, small projects (LabFlow MVP)</td>
      <td>Event-driven Java/Spring microservices doing Kafka-to-Kafka enrichment/windows</td>
      <td>Fast SQL streaming transformations, materialized views &amp; Pull Queries for Node/SQL teams</td>
      <td>High-throughput analytics, huge state, complex CEP/watermarks, multi-source pipelines</td>
    </tr>
  </tbody>
</table>

<p>Run Simulation 3 to compare the <strong>default partition ceiling</strong> (Kafka Streams / ksqlDB vs Flink's decoupled Task Slots) using a simple linear assumed formula (<code>COMPUTE_MS=2 ms/ev</code>, not a cluster benchmark) alongside three realistic workloads (LabFlow MVP on a 6 GB VPS, a Java microservice, and a Flash-Sale fraud-scoring pipeline; deterministic math verified on macOS arm64, Node v26.8.1):</p>
<pre><code class="language-bash">node chay/kafka-8-3-ksqldb-flink/03-mo-phong-chon-dong-co-tai.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Kịch bản đột biến tải 10s: đầu vào=4000 ev/s | xử lý=2ms/ev | topic nguồn=4 partition | state=180 GB

--- 1. Tính theo công thức giả định (COMPUTE_MS=2ms/ev, không phải benchmark thật) ---
  Kafka Streams / ksqlDB (mặc định = số partition nguồn; lách được bằng repartition nhưng tốn thêm chi phí)
    workerHoạtĐộng=4 | thôngLượngTốiĐa=2000 ev/s | đãXửLý=20000 | lagSau10s=20000 | state/worker=45 GB
  Apache Flink (tách compute = Task Slots độc lập)
    workerHoạtĐộng=12 | thôngLượngTốiĐa=6000 ev/s | đãXửLý=40000 | lagSau10s=0 | state/worker=15 GB

--- 2. So sánh nhanh 3 bài toán thực tế ---
  * LabFlow MVP (VPS 6 GB RAM): 20 ev/s | state=0.02 GB | Kafka (chỉ 1 nguồn) | đội=Node.js + SQL
    -&gt; Chọn: PostgreSQL / Node consumer là đủ (hoặc ksqlDB nếu muốn thử SQL trên luồng; KHÔNG dựng Flink)
  * Microservice Java/Spring (đặt phòng + phí phạt): 1500 ev/s | state=4 GB | Kafka -&gt; Kafka | đội=Java / Spring Boot
    -&gt; Chọn: Kafka Streams nhúng thẳng trong app (0 cụm phụ để vận hành)
  * Flash-Sale chống gian lận + Backfill S3 90 ngày: 4000 ev/s | state=180 GB | Kafka + PostgreSQL CDC + S3 Parquet | đội=Data Platform + SRE
    -&gt; Chọn: Apache Flink (tách compute khỏi số partition, state phân tán + checkpoint lên S3, batch+stream)</div>

<p>Note that these figures (<code>lagSau10s=20000</code> vs <code>0</code>, <code>45 GB</code> vs <code>15 GB/worker</code>) are <strong>computed from a linear assumed formula (<code>COMPUTE_MS=2 ms/ev</code>)</strong> to illustrate the scaling mechanics — not a real cluster benchmark. With a <code>4</code>-partition topic receiving <code>4,000 events/s</code>, Kafka Streams and ksqlDB default to <code>4</code> active tasks (<code>2,000 events/s</code> max). You <em>can</em> work around that partition ceiling — for example, by adding a <code>repartition()</code> step into a 12-partition intermediate topic or running a plain consumer dispatching to a worker pool — <strong>but it costs extra broker I/O, disk, rebalance overhead, or manual ordering/offset complexity</strong>. Apache Flink reads the same <code>4</code> partitions and natively fans out the scoring operator across <code>12</code> Task Slots (<code>6,000 events/s</code> assumed capacity, <code>lagSau10s=0</code>, <code>15 GB/slot</code>). Conversely, for LabFlow MVP at <code>20 events/s</code> on a 6 GB RAM VPS, deploying Flink would be pure operational self-harm. Also remember to check current ksqlDB vs Flink versions and Confluent's licensing/roadmap before committing a new production project to ksqlDB.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Do you truly need sub-second continuous streaming?</div><div class="lz-nsub">If a 5-minute cron job or PostgreSQL query/Materialized View answers the business question, stop here — skip stream engines entirely!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kafka &rarr; Kafka + Java/Spring microservice team?</div><div class="lz-nsub">Pick <strong>Kafka Streams</strong>: embedded library, zero extra cluster to maintain, scales naturally with your app replicas up to partition count.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kafka &rarr; Kafka + Node.js/SQL team needing fast materialized views?</div><div class="lz-nsub">Pick <strong>ksqlDB</strong>: write declarative Streaming SQL, expose instant Pull Queries over HTTP, or consume derived topics from Node.js.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Multi-source (Kafka + S3/CDC), huge state (100 GB+), batch backfill, or decoupled compute?</div><div class="lz-nsub">Graduate to <strong>Apache Flink</strong> (Flink SQL or DataStream API) with durable object-storage Checkpoints and Savepoints.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">No dedicated platform/SRE team for Flink?</div><div class="lz-nsub">Evaluate managed offerings (Confluent Cloud for Flink, AWS Managed Service for Apache Flink — previewed in <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Lesson 9.4</a>) before self-hosting a cluster.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Resume-Driven Development (deploying Flink on a tiny app).</strong> Spinning up a full Apache Flink cluster (JobManager + TaskManagers + RocksDB + S3 checkpoint bucket + Prometheus exporters) just to count 20 room bookings per second wastes gigabytes of RAM, slows every deployment, and adds a whole new class of failure modes (checkpoint timeouts, savepoint incompatibilities, JVM GC pauses). Use the simplest layer that fits today's load, and keep your Kafka topic schemas clean (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>) so you can plug Flink in smoothly <em>when</em> scale genuinely demands it.</p></div>

<h3>5. Real ksqlDB SQL, Apache Flink SQL, and how a Node.js backend talks to them</h3>
<p><em>(The four real code/SQL blocks below are not executed in this lesson — they require a live Kafka broker plus a ksqlDB or Apache Flink cluster on your machine, building on <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>; the equivalent Push/Pull, Watermark, and Checkpoint behaviors ran directly in Simulations 1 and 2 above.)</em></p>

<h4>A. ksqlDB SQL: Stream, Materialized Window Table, Push Query, and Pull Query</h4>
<pre><code class="language-sql"><span class="tok-comment">-- 1. Explicitly read from the beginning when initializing a new materialized table</span>
SET 'auto.offset.reset' = 'earliest';

<span class="tok-comment">-- 2. Declare a Stream schema over an existing Kafka topic</span>
CREATE STREAM labflow_checkins (
  room_id VARCHAR KEY,
  student_id VARCHAR,
  event_ts BIGINT
) WITH (
  KAFKA_TOPIC = 'labflow.checkins.v1',
  VALUE_FORMAT = 'JSON',
  TIMESTAMP = 'event_ts'
);

<span class="tok-comment">-- 3. Persistent Query: 1-minute Tumbling Materialized Table (runs 24/7 as Kafka Streams)</span>
CREATE TABLE room_checkins_per_min AS
  SELECT
    room_id,
    WINDOWSTART AS win_start,
    WINDOWEND AS win_end,
    COUNT(*) AS checkin_count
  FROM labflow_checkins
  WINDOW TUMBLING (SIZE 1 MINUTE, GRACE PERIOD 10 SECONDS)
  GROUP BY room_id
  EMIT CHANGES;

<span class="tok-comment">-- 4. Push Query (stays open, streams live updates) vs Pull Query (ms key lookup; range scan O(windows per key))</span>
SELECT room_id, checkin_count FROM room_checkins_per_min EMIT CHANGES;
SELECT room_id, win_start, checkin_count FROM room_checkins_per_min WHERE room_id = 'LAB-A101';

<span class="tok-comment">-- 5. EMIT FINAL example: emit strictly one final count per key after window + grace period closes</span>
CREATE TABLE room_checkins_final AS
  SELECT
    room_id,
    WINDOWSTART AS win_start,
    WINDOWEND AS win_end,
    COUNT(*) AS final_count
  FROM labflow_checkins
  WINDOW TUMBLING (SIZE 1 MINUTE, GRACE PERIOD 10 SECONDS)
  GROUP BY room_id
  EMIT FINAL;</code></pre>
<p><em>Note on <code>EMIT FINAL</code>:</em> unlike <code>EMIT CHANGES</code>, <code>EMIT FINAL</code> is only supported on specific windowed aggregations (such as <code>TUMBLING</code>/<code>HOPPING</code> tables with a grace period) and can depend on server settings such as <code>ksql.suppress.enabled</code> depending on your ksqlDB release — always check <code>docs.ksqldb.io</code> for the exact support matrix of your installed version.</p>

<h4>B. Apache Flink SQL: Kafka source with Event-Time Watermark + Tumbling Window TVF + Checkpoint config</h4>
<pre><code class="language-sql"><span class="tok-comment">-- 1. Enable durable S3 Checkpoints every 30s (EXACTLY_ONCE protects Flink internal state)</span>
SET 'execution.checkpointing.interval' = '30s';
SET 'execution.checkpointing.mode' = 'EXACTLY_ONCE';
SET 'state.checkpoints.dir' = 's3://labflow-flink-checkpoints/room-metrics';
SET 'table.exec.source.idle-timeout' = '15s';  <span class="tok-comment">-- prevents quiet partitions from freezing Watermarks!</span>

<span class="tok-comment">-- 2. Declare Kafka source table with a 10-second bounded out-of-orderness Watermark</span>
CREATE TABLE labflow_checkins_src (
  room_id STRING,
  student_id STRING,
  event_time TIMESTAMP_LTZ(3),
  WATERMARK FOR event_time AS event_time - INTERVAL '10' SECOND
) WITH (
  'connector' = 'kafka',
  'topic' = 'labflow.checkins.v1',
  'properties.bootstrap.servers' = 'kafka:9092',
  'properties.group.id' = 'flink-room-metrics',
  'scan.startup.mode' = 'earliest-offset',
  'format' = 'json'
);

<span class="tok-comment">-- 3. Declare sink table (defaults to sink.delivery-guarantee = 'at-least-once')</span>
CREATE TABLE room_metrics_sink (
  room_id STRING,
  window_start TIMESTAMP(3),
  window_end TIMESTAMP(3),
  checkin_count BIGINT
) WITH (
  'connector' = 'kafka',
  'topic' = 'labflow.room.metrics.v1',
  'properties.bootstrap.servers' = 'kafka:9092',
  'format' = 'json'
  <span class="tok-comment">-- For end-to-end exactly-once into Kafka, add transactional sink options:</span>
  <span class="tok-comment">-- 'sink.delivery-guarantee' = 'exactly-once',</span>
  <span class="tok-comment">-- 'sink.transactional-id-prefix' = 'room-metrics-tx'</span>
);

<span class="tok-comment">-- 4. Continuous Tumbling window aggregation using Flink Window TVF syntax</span>
INSERT INTO room_metrics_sink
SELECT
  room_id,
  window_start,
  window_end,
  COUNT(*) AS checkin_count
FROM TABLE(
  TUMBLE(TABLE labflow_checkins_src, DESCRIPTOR(event_time), INTERVAL '1' MINUTE)
)
GROUP BY room_id, window_start, window_end;</code></pre>

<div class="callout warn">
  <p><strong>Two critical Flink SQL caveats you must know before production:</strong></p>
  <ul>
    <li><strong>Flink internal state vs end-to-end exactly-once:</strong> Setting <code>execution.checkpointing.mode = 'EXACTLY_ONCE'</code> only protects <em>Flink's internal operator state</em>. Because the Kafka sink above uses the default <code>'sink.delivery-guarantee' = 'at-least-once'</code>, duplicates can still be written to Kafka after failover. True end-to-end exactly-once into Kafka requires configuring a transactional sink (<code>'sink.delivery-guarantee' = 'exactly-once'</code> plus <code>'sink.transactional-id-prefix'</code>) <em>and</em> configuring downstream Kafka consumers with <code>isolation.level = 'read_committed'</code>. External side effects outside Kafka (writing to non-transactional databases, sending emails, webhooks) are <strong>not</strong> covered and still require idempotent sinks or the outbox pattern.</li>
    <li><strong>Late records in Flink SQL vs DataStream API (<code>allowedLateness</code> &amp; Side Output):</strong> Flink SQL has <strong>no Side Output</strong> — in the <code>TUMBLE</code> TVF query above, any record arriving after the watermark passes <code>window_end</code> is <strong>silently dropped</strong>. If you must capture and reconcile late records, use the <strong>DataStream API</strong>: <code>allowedLateness</code> keeps window state open for an extra grace period after <code>window_end</code> so late events still emit updated window results, and <code>.sideOutputLateData(lateTag)</code> routes records arriving even past <code>window_end + allowedLateness</code> to a separate audit stream.</li>
  </ul>
</div>

<h4>C. Node.js / TypeScript backend: running a ksqlDB Pull Query over HTTP (zero Java needed)</h4>
<pre><code class="language-typescript"><span class="tok-comment">// Express/Node.js route querying ksqlDB's Materialized Table via HTTP Pull Query</span>
<span class="tok-comment">// (Not executed here — requires a running ksqlDB server on http://127.0.0.1:8088)</span>
export async function getRoomMinuteStats(roomId: string) {
  <span class="tok-comment">// Always validate roomId strictly against an allowlist to prevent SQL injection!</span>
  if (!/^[A-Z0-9-]{3,20}$/.test(roomId)) {
    throw new Error('Invalid roomId');
  }

  const res = await fetch('http://127.0.0.1:8088/query', {
    method: 'POST',
    headers: { 'Content-Type': 'application/vnd.ksql.v1+json; charset=utf-8' },
    body: JSON.stringify({
      ksql: "SELECT room_id, win_start, checkin_count FROM room_checkins_per_min WHERE room_id = '" + roomId + "';",
      streamsProperties: {},
    }),
  });

  if (!res.ok) throw new Error('ksqlDB query failed: HTTP ' + res.status);
  return res.json();
}</code></pre>

<h4>D. Alternative Node.js pattern: consuming Flink's enriched output topic</h4>
<p>In production with Apache Flink, a Node.js backend rarely queries Flink's internal RocksDB state directly. Instead, Flink computes the heavy windowed aggregations or multi-source joins and writes clean results into a sink (either an output Kafka topic like <code>labflow.room.metrics.v1</code>, Redis, or PostgreSQL), and your Express/TypeScript API simply reads from Redis/PostgreSQL or subscribes with a lightweight Kafka consumer (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a> — remember to check KafkaJS maintenance activity on GitHub/npm or consider <code>@confluentinc/kafka-javascript</code>).</p>

<h3>6. "What if…", Real-World Lessons (Cloudflare &amp; cuongthai.com), and the Attacker's Angle</h3>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">What if 1?</span><span class="lz-t">You close your ksqlDB terminal after running <code>SELECT ... EMIT CHANGES</code>?</span><span class="lz-d">That was a transient Push Query — it dies immediately and nothing is persisted. Production pipelines must be declared as Persistent Queries (<code>CREATE TABLE/STREAM ... AS SELECT</code>).</span></div>
  <div class="lz-step"><span class="lz-k">What if 2?</span><span class="lz-t">One Kafka partition gets zero events in an Apache Flink job?</span><span class="lz-d">Because a downstream operator's Watermark is the <code>min()</code> across all upstream subtasks, one idle partition freezes the global Watermark and stalls every window! Fix: set <code>table.exec.source.idle-timeout</code> (or <code>withIdleness()</code>).</span></div>
  <div class="lz-step"><span class="lz-k">What if 3?</span><span class="lz-t">You change an upstream topic's JSON/Avro schema mid-flight?</span><span class="lz-d">A breaking field rename crashes deserialization across ksqlDB and Flink tasks alike. Enforce Schema Registry <code>BACKWARD</code> compatibility (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>) before exposing any topic to SQL users.</span></div>
  <div class="lz-step"><span class="lz-k">What if 4?</span><span class="lz-t">You must upgrade a stateful Flink job without losing 24 hours of state?</span><span class="lz-d">Split two cases: for <strong>rescaling parallelism</strong> or upgrading a <strong>DataStream API</strong> job with stable operator <code>uid()</code>s, take a <strong>Savepoint</strong>, stop gracefully, and resume. For <strong>Flink SQL</strong>, editing a query often alters the execution plan so the old Savepoint cannot be reused — run a parallel Blue-Green job or backfill instead (<code>COMPILE PLAN</code> is still experimental/limited).</span></div>
</div>

<h4>Reference lessons from Cloudflare's Kafka operations</h4>
<ul>
  <li><strong>One Protobuf schema per topic (Cloudflare, 19/07/2022):</strong> In <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (operating Kafka since 2014 across 14 clusters and ~330 nodes), Cloudflare reports enforcing <strong>one Protobuf message type per topic</strong> on its Messagebus cluster. <em>Takeaway for Streaming SQL &amp; Flink (lesson synthesis — Cloudflare's blog does not cover ksqlDB or Flink SQL):</em> before placing any SQL layer over Kafka, you need that exact schema discipline, because SQL deserializers break fast when a topic mixes undocumented JSON shapes.</li>
  <li><strong>Offset/lag progress probes over naive liveness checks (Cloudflare, 24/01/2023):</strong> In <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare reports that checking only broker connectivity missed wedged consumers on Kubernetes, so they moved to offset/lag-progress checks. <em>Takeaway for Streaming SQL &amp; Flink (lesson synthesis — not stated in Cloudflare's blog):</em> apply the same mindset to ksqlDB and Flink — a JobManager Web UI returning HTTP 200 proves nothing if Checkpoints are timing out or Watermarks stopped advancing!</li>
</ul>

<div class="note-ct"><p><strong>Real-world reality check from cuongthai.com:</strong> Remember that <code>cuongthai.com</code> runs its entire production stack (Next.js, Express + TypeScript, PostgreSQL, Redis behind Cloudflare and nginx) on <strong>a single 6 GB RAM VPS</strong>, where parallel Docker builds once triggered <code>exit 137</code> (OOM) and the <strong>18/08/2026</strong> disk incident dropped free space to 1.8 GB (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>). Trying to squeeze a standalone ksqlDB server or an Apache Flink cluster (JobManager + TaskManagers + JVM heap + RocksDB) onto that 6 GB VPS would starve PostgreSQL immediately! At <code>cuongthai.com</code> or student-project scale, PostgreSQL queries and Materialized Views (<a href="/courses/postgresql/learn?lessonSlug=postgresql-12-4-materialized-view">PostgreSQL 12.4</a>) win hands down. Also remember the common dev/test-hitting-production incident (where local tests polluted production R2 and sent real emails): never point an ad-hoc ksqlDB or Flink SQL CLI at a production Kafka cluster without strict read-only ACLs and sandbox isolation!</p></div>

<div class="callout danger"><p><strong>Attacker's angle (two hypothetical scenarios — not attributed to any named company):</strong></p>
<ol>
  <li><strong>Exposed ksqlDB REST API &amp; SQL-to-Cluster DoS (plus Pull-Query SQL Injection):</strong> ksqlDB listens on an HTTP REST endpoint (default port 8088). If exposed without authentication/TLS/ACLs — or if a Node.js backend interpolates unvalidated user input straight into a Pull Query string — an attacker can leak sensitive topic keys or submit dozens of unbounded <code>CREATE TABLE ... AS SELECT</code> joins that spawn runaway Kafka Streams topologies and exhaust broker disk and cluster CPU. <em>Defense:</em> never expose port 8088 publicly; enforce TLS + authentication + Kafka ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), deploy production ksqlDB in locked-down/headless mode (no interactive DDL), and strictly validate Pull Query inputs at the API gate (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2</a>).</li>
  <li><strong>Unauthenticated Flink JobManager JAR Upload / RCE &amp; Checkpoint Starvation:</strong> Apache Flink's JobManager REST/Web UI (default port 8081) supports submitting executable JAR jobs. Left exposed on an unprotected network without network isolation or proxy authentication/mTLS, an attacker can upload a malicious JAR to gain Remote Code Execution (RCE) directly inside TaskManager pods (a well-known misconfiguration pattern in cloud security, described here generally without naming a specific victim). Separately, flooding hot keys can trigger severe backpressure that stalls aligned Checkpoint Barriers until checkpoints fail repeatedly. <em>Defense:</em> explicitly disable web uploads with <code>web.submit.enable: false</code>, enable mTLS for REST endpoints (<code>security.ssl.rest.*</code>), isolate port 8081 inside a private network or behind an authenticating reverse proxy (note: Flink has no built-in RBAC — RBAC belongs at the Kubernetes or proxy layer), and alert immediately on consecutive checkpoint failures. (Using <strong>Application Mode</strong> isolates one cluster per job to limit blast radius, but is a deployment topology rather than a switch that disables JAR uploads.)</li>
</ol></div>

<h3>How companies do it in practice</h3>
<ol>
  <li><strong>Streaming SQL lives in Git, never in ad-hoc production terminals:</strong> Production ksqlDB queries are deployed from version-controlled SQL migration files (headless mode or CI/CD runners), and production Flink jobs deploy as immutable artifacts in Application Mode (on Kubernetes, often paired with StatefulSets or the Flink Kubernetes Operator — StatefulSet concepts will be covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">Kubernetes 5.2</a>).</li>
  <li><strong>Schema Registry before SQL self-service:</strong> Companies enforce Avro/Protobuf schemas with <code>BACKWARD</code> compatibility (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>) so analysts and SQL pipelines cannot be broken overnight by an undocumented JSON change.</li>
  <li><strong>Durable remote Checkpoints + regular Savepoint restore drills:</strong> Flink clusters store incremental RocksDB checkpoints on S3/GCS/R2 with lifecycle cleanup rules, and teams rehearse upgrading from a Savepoint in staging before touching production.</li>
  <li><strong>Monitor engine-specific health metrics:</strong> Beyond Kafka consumer lag (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>), SRE teams alert on <em>Checkpoint duration / failure count</em>, <em>Backpressure ratio</em>, and <em>Current Watermark lag</em>.</li>
  <li><strong>Buy managed when you lack a streaming-platform SRE team:</strong> Running highly available Flink or ksqlDB clusters yourself is real infrastructure work; many teams use managed services (Confluent Cloud for Flink / ksqlDB, AWS Managed Service for Apache Flink — explored in <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Lesson 9.4</a>) so engineers focus on business SQL instead of JVM tuning.</li>
  <li><strong>Split ownership cleanly between Backend and Data Platform:</strong> Backend microservices (<a href="/roadmap/backend">Backend roadmap</a>) own lightweight Kafka consumers or embedded Kafka Streams; dedicated Data Engineering teams (<a href="/roadmap/data-engineer">Data Engineer roadmap</a>) own shared Flink clusters feeding warehouses and real-time analytics.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher:</strong> <em>How is Streaming SQL in ksqlDB different from normal SQL in PostgreSQL? What is the difference between a Push Query and a Pull Query?</em>
    <ul>
      <li><strong>Model answer:</strong> PostgreSQL SQL queries a finite table on disk and returns once. Streaming SQL queries unbounded Kafka topics that never stop growing. A <strong>Push Query</strong> (<code>EMIT CHANGES</code>) stays open and continuously pushes new updates as events arrive, while a <strong>Pull Query</strong> performs a fast one-shot lookup against a continuously updated Materialized Table (backed by RocksDB) and returns immediately.</li>
      <li><strong>Follow-up "why":</strong> <em>What happens if you run a Push Query in the CLI and close your terminal?</em> (It is a transient query, so it stops immediately; only <code>CREATE TABLE/STREAM ... AS SELECT</code> creates a Persistent Query that keeps running.)</li>
      <li><strong>Common mistake:</strong> Thinking ksqlDB replaces PostgreSQL as a general-purpose transactional OLTP database with arbitrary ad-hoc multi-table joins and ACID transactions.</li>
    </ul>
  </li>
  <li><strong>Junior (0–1 year):</strong> <em>Under the hood, what engine powers ksqlDB — and why would a Node.js backend team consider ksqlDB when they already know Kafka Streams exists?</em>
    <ul>
      <li><strong>Model answer:</strong> ksqlDB compiles SQL queries into <strong>Kafka Streams</strong> topologies running inside ksqlDB Server (using RocksDB State Stores and Kafka changelog topics). Because Kafka Streams is JVM-only, a Node.js/TypeScript team can use ksqlDB to build windowed aggregations and materialized views in pure SQL, then query them over HTTP Pull Queries or consume the derived Kafka topics from Node.js without introducing Java microservices.</li>
      <li><strong>Follow-up "why":</strong> <em>Why did your new ksqlDB materialized table miss all events written yesterday?</em> (Because <code>auto.offset.reset</code> defaults to <code>latest</code>; you must explicitly set <code>'earliest'</code> before creating the table if historical records matter.)</li>
      <li><strong>Common mistake:</strong> Believing ksqlDB can scale past Kafka Streams' Kafka-only source/sink or partition-count constraints.</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 years):</strong> <em>When should a team choose Kafka Streams vs ksqlDB vs Apache Flink? Give concrete triggers for moving to Flink.</em>
    <ul>
      <li><strong>Model answer:</strong> Choose <strong>Kafka Streams</strong> when you have Java/Spring microservices doing Kafka-to-Kafka processing and want zero extra cluster operations. Choose <strong>ksqlDB</strong> when your team prefers SQL (or uses Node.js/Python) for Kafka-to-Kafka views at moderate scale. Graduate to <strong>Apache Flink</strong> when you hit clear triggers: (1) multi-source / multi-sink pipelines beyond Kafka (e.g. joining Kafka with S3/Iceberg/CDC), (2) unified batch backfill + live streaming with the same query, (3) massive state (hundreds of GB to TB) needing durable S3 checkpoints and Savepoints, or (4) compute-heavy operators that need parallelism decoupled from Kafka's partition count.</li>
      <li><strong>Follow-up "why":</strong> <em>Why NOT start every project with Apache Flink since it is the most powerful?</em> (Because Flink requires running and operating a distributed JobManager/TaskManager cluster, checkpoint storage, and upgrade/savepoint workflows — overkill for small workloads.)</li>
      <li><strong>Common mistake:</strong> Saying "Flink is faster so always use Flink" without mentioning operational overhead or partition-bound vs decoupled scaling.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years):</strong> <em>Explain how Apache Flink achieves fault-tolerant stateful recovery with Checkpoint Barriers, how a Savepoint differs from a Checkpoint, and why an idle Kafka partition can stall Flink windows.</em>
    <ul>
      <li><strong>Model answer:</strong> Flink's JobManager periodically injects lightweight Checkpoint Barriers (inspired by the Chandy-Lamport algorithm) into the stream. Operators align barriers across inputs and asynchronously snapshot their RocksDB state + Kafka source offsets to durable object storage (S3/HDFS); on crash, Flink rewinds source offsets and state together for consistent recovery. A <strong>Checkpoint</strong> is automated, lightweight, incremental, and managed by Flink for crash recovery; a <strong>Savepoint</strong> is manually triggered, self-contained, and designed for rescaling parallelism, cluster migration, or planned <strong>DataStream API</strong> upgrades with stable <code>uid()</code>s (for Flink SQL, query edits often alter the execution plan so teams use parallel Blue-Green runs or backfills; <code>COMPILE PLAN</code> is still experimental). Finally, because an operator's event-time Watermark is the minimum across all upstream subtasks, a quiet Kafka partition with zero traffic holds its watermark at negative infinity, freezing downstream windows unless you configure an idle source timeout (<code>table.exec.source.idle-timeout</code> / <code>withIdleness()</code>).</li>
      <li><strong>Follow-up "why":</strong> <em>What happens to aligned Checkpoint Barriers when a downstream database sink becomes slow?</em> (Backpressure slows barrier propagation through buffered queues, inflating checkpoint duration until checkpoints time out — solved by fixing the sink bottleneck or enabling unaligned checkpoints.)</li>
      <li><strong>Common mistake:</strong> Confusing Checkpoints with Savepoints, or assuming Flink drops late data permanently without mentioning Side Outputs and allowed lateness.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Switch ksqlDB from noisy <code>EMIT CHANGES</code> to clean <code>EMIT FINAL</code>:</strong> Re-run Simulation 1 with <code>EMIT_MODE=final</code>:
      <pre><code class="language-bash">EMIT_MODE=final node chay/kafka-8-3-ksqldb-flink/01-mo-phong-streaming-sql-push-pull.mjs</code></pre>
      Verify that the Push Query output drops from <code>8</code> noisy incremental lines down to strictly <strong><code>2</code></strong> final lines (<code>LAB-A101 [10:00:00..10:01:00) finalCount=5</code> and <code>LAB-B202 [10:00:00..10:01:00) finalCount=2</code>), while the key-based Pull Query still immediately returns <code>LAB-A101 [10:01] -&gt; 1</code>!</li>
    <li><strong>Break Flink's Watermark by setting zero out-of-orderness tolerance:</strong> Re-run Simulation 2 with <code>OUT_OF_ORDERNESS_SEC=0</code>:
      <pre><code class="language-bash">OUT_OF_ORDERNESS_SEC=0 node chay/kafka-8-3-ksqldb-flink/02-mo-phong-flink-checkpoint-watermark.mjs</code></pre>
      Confirm that <code>LAB-A101@10:00:00</code> drops from <code>4</code> to <strong><code>3</code></strong>, <code>Side Output (late-events)</code> rises from <code>1</code> to <strong><code>2 bản ghi</code></strong> (<code>seq#7@10:00:52, seq#9@10:00:40</code>), and <code>Watermark cuối cùng</code> shifts to <strong><code>10:01:22</code></strong> — proving why realistic out-of-orderness bounds matter (and why Side Output saves late records from silent loss).</li>
    <li><strong>Flip the scaling race by pre-sizing partitions vs under-provisioning Flink:</strong> Re-run Simulation 3 with <code>SOURCE_PARTITIONS=12</code> and <code>FLINK_SLOTS=4</code>:
      <pre><code class="language-bash">SOURCE_PARTITIONS=12 FLINK_SLOTS=4 node chay/kafka-8-3-ksqldb-flink/03-mo-phong-chon-dong-co-tai.mjs</code></pre>
      Verify that the results reverse completely: Kafka Streams / ksqlDB climbs to <code>workerHoạtĐộng=12 | thôngLượngTốiĐa=6000 ev/s | lagSau10s=0 | state/worker=15 GB</code>, while under-provisioned Flink drops to <code>workerHoạtĐộng=4 | lagSau10s=20000 | state/worker=45 GB</code> — proving Flink is not magic; it wins only when you provision decoupled compute slots!</li>
    <li><strong>Architecture review drill (pen &amp; paper):</strong> Decide which engine (Plain Consumer + PostgreSQL, Kafka Streams, ksqlDB, or Apache Flink) fits each case and write 2 sentences justifying your choice: (a) LabFlow capstone project on a single 6 GB VPS needing a live room-occupancy badge on Next.js (~15 events/s); (b) a Java/Spring Boot payment microservice enriching Kafka transactions with a 2 GB account-tier KTable (3,000 events/s, Kafka &rarr; Kafka); (c) a nationwide e-commerce platform joining clickstreams from Kafka, orders from Debezium CDC, and 180 days of historical Parquet files on S3 to score fraud in real time. <em>(Self-check: (a) Plain Node/Express consumer + PostgreSQL/Redis — zero cluster overhead; (b) Kafka Streams embedded in Spring Boot — low ops, fits Kafka-to-Kafka JVM; (c) Apache Flink — multi-source, huge state, unified batch backfill + live stream.)</em></li>
  </ol>
  <p><strong>Done when:</strong> All three CLI experiments reproduce the exact numbers above (<code>2</code> final push lines; <code>count=3 / 2 late records / Watermark 10:01:22</code>; <code>Kafka Streams lag=0 vs Flink lag=20000</code>), and you can clearly articulate 4 triggers for upgrading from Kafka Streams/ksqlDB to Apache Flink.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Streaming SQL</span><span class="v">SQL executed continuously over unbounded event streams rather than once over a static table.</span></div>
  <div class="kv"><span class="k">ksqlDB</span><span class="v">An event-streaming SQL engine built on top of Kafka Streams that compiles SQL statements into Kafka Streams topologies.</span></div>
  <div class="kv"><span class="k">Push Query (<code>EMIT CHANGES</code>)</span><span class="v">A long-lived streaming query that continuously pushes every new event or aggregate update to subscribers.</span></div>
  <div class="kv"><span class="k">Pull Query</span><span class="v">A fast, point-in-time key lookup against a continuously updated Materialized Table inside ksqlDB.</span></div>
  <div class="kv"><span class="k">Apache Flink</span><span class="v">A standalone distributed stream-and-batch processing engine supporting massive state, multi-source pipelines, and decoupled compute scaling.</span></div>
  <div class="kv"><span class="k">Watermark</span><span class="v">An explicit event-time progress marker flowing through Flink operators signaling that no older events are expected for earlier windows.</span></div>
  <div class="kv"><span class="k">Checkpoint vs Savepoint</span><span class="v">Checkpoints are automatic fault-tolerance snapshots for crash recovery; Savepoints are manual, portable snapshots for planned upgrades and rescaling.</span></div>
  <div class="kv"><span class="k">Side Output</span><span class="v">A dedicated auxiliary stream in Flink where late or anomalous records are routed instead of being silently dropped.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>ksqlDB is SQL on top of Kafka Streams:</strong> it lets Node.js, Python, and SQL teams build stateful streams, windows, and Materialized Tables without Java — while still inheriting Kafka Streams' Kafka-only and partition-bound boundaries.</li>
  <li><strong>Know Push vs Pull and persistent queries:</strong> use <code>CREATE TABLE/STREAM ... AS SELECT</code> for 24/7 production queries, set <code>auto.offset.reset = 'earliest'</code> deliberately when historical state matters, and pick <code>EMIT FINAL</code> to avoid alert spam.</li>
  <li><strong>Apache Flink is a dedicated distributed processing plant:</strong> it decouples compute slots from Kafka partition counts, unifies batch backfill with live streaming, connects multi-source/multi-sink ecosystems, and handles huge state via durable remote Checkpoints.</li>
  <li><strong>Checkpoints, Savepoints, Watermarks, and Side Outputs protect correctness:</strong> never run stateful Flink jobs without remote checkpoints, guard against idle partitions freezing Watermarks (<code>idle-timeout</code>), and route late records to Side Outputs.</li>
  <li><strong>Right-size the engine to your workload:</strong> start with PostgreSQL/plain consumers on small apps (like LabFlow or <code>cuongthai.com</code>'s 6 GB VPS), use Kafka Streams/ksqlDB for Kafka-centric microservices, and bring in Flink only when scale, state, or multi-source requirements justify cluster ops.</li>
  <li><strong>Next up (<a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Lesson 8.4</a>):</strong> explore what Event Sourcing and CQRS demand from Kafka — and why Kafka alone is not a complete event store!</li>
</ul>

<a class="link-card" href="https://docs.ksqldb.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ksqlDB Official Documentation</span><span class="lc-sub">Authoritative reference for Streams, Tables, Push Queries, Pull Queries, REST API, and production deployment modes.</span></span>
</a>
<a class="link-card" href="https://flink.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🐿️</span>
  <span class="lc-body"><span class="lc-title">Apache Flink Official Website &amp; Documentation</span><span class="lc-sub">Core docs covering Flink SQL, DataStream API, Watermarks, Side Outputs, Checkpoints, Savepoints, and Kubernetes deployment.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Streams Documentation</span><span class="lc-sub">Reference for the embedded stream processing library underneath ksqlDB, helpful for comparing architecture trade-offs.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Streaming SQL &amp; Flink Tutorials</span><span class="lc-sub">Hands-on SQL recipes and architectural comparisons across Kafka Streams, ksqlDB, and Apache Flink.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering Blog (2022) — Processing 1 Trillion Messages with Kafka</span><span class="lc-sub">Real production lessons on strict one-Protobuf-per-topic schema governance across 14 Kafka clusters (~330 nodes).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering Blog (2023) — Intelligent Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Why offset-progress monitoring catches stalled stream pipelines that naive HTTP or connectivity probes miss.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.3 · Xử lý luồng</span>
<h2>SQL trên luồng với ksqlDB và mở rộng phân tán với Apache Flink: chọn đúng động cơ cho bài toán thật</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a>, bạn đã dựng topology có trạng thái, cửa sổ thời gian và phép join luồng–bảng bằng <strong>Kafka Streams</strong>. Đi làm thực tế, hai câu hỏi lập tức bật ra: thứ nhất, <em>"Đội mình viết Node.js và SQL — chẳng lẽ chỉ để đếm lượt đặt phòng theo phút mà phải dựng thêm dịch vụ Java viết Kafka Streams?"</em> Thứ hai, <em>"Chuyện gì xảy ra khi tải vượt trần số partition Kafka, trạng thái phình lên hàng trăm gigabyte, hay sếp yêu cầu nối luồng Kafka trực tiếp với 90 ngày tệp lịch sử trên S3?"</em> Bài này giúp bạn nắm rõ <strong>ksqlDB</strong> (SQL trên luồng chạy ngay trên nền Kafka Streams) và <strong>Apache Flink</strong> (động cơ xử lý luồng kiêm xử lý lô phân tán độc lập), thấy tận mắt Push/Pull Query, Watermark, Side Output và Checkpoint lấy cảm hứng từ Chandy-Lamport qua 3 mô phỏng chạy thật — và biết chính xác khi nào nên chọn công cụ nào.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-12-3-view">PostgreSQL 12.3 — View</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-12-4-materialized-view">PostgreSQL 12.4 — Materialized View</a>: bạn đã biết cách bọc truy vấn SQL thành View và đánh đổi dung lượng lấy tốc độ đọc bằng Materialized View trên bảng dữ liệu tĩnh. <strong>Bài này KHÔNG giảng lại cú pháp SQL chuẩn</strong> — thay vào đó, ta đi thẳng vào cách SQL thay đổi khi dòng sự kiện không bao giờ dừng (Push Query vs Pull Query trong ksqlDB) và lý do các cụm xử lý độc lập như Apache Flink ra đời vượt khỏi giới hạn của Kafka Streams.</p></div>

<p><em>Ranh giới bài học:</em> nền tảng <code>KStream</code>/<code>KTable</code>/RocksDB đã học ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a>, cửa sổ thời gian và join ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a>; phần Event Sourcing và CQRS đòi hỏi gì ở Kafka xem ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Bài 8.4</a>. So sánh sâu mảng dữ liệu lớn giữa Flink, Materialized View của ClickHouse và Spark Structured Streaming sẽ học kỹ ở <a href="/courses/data-engineering/learn?lessonSlug=dataeng-10-1-khi-nao">Data Engineering 10.1</a>, <a href="/courses/data-engineering/learn?lessonSlug=dataeng-10-3-cong-cu">Data Engineering 10.3</a> và <a href="/courses/spark-lakehouse/learn?lessonSlug=spark-lh-4-5-spark-vs-flink">Spark &amp; Lakehouse 4.5</a>.</p>

<h3>1. SQL trên luồng (Streaming SQL) là gì: Push Query, Pull Query và cách ksqlDB biến SQL thành Topology</h3>
<p>Câu SQL quen thuộc trên PostgreSQL chạy trên một <strong>bảng hữu hạn (bounded table)</strong> đang nằm yên trên đĩa. Bạn gõ <code>SELECT COUNT(*) FROM checkins</code>, PostgreSQL quét các dòng (hoặc chỉ mục), trả về đúng một con số rồi đóng truy vấn. Nhưng trên một topic Kafka, sự kiện mới cứ đổ tới từng giây mãi mãi — bảng không bao giờ chốt sổ xong!</p>

<p><strong>Liên tưởng đời thường:</strong> SQL truyền thống giống như <strong>hỏi thủ thư xem trên kệ ngay lúc này có bao nhiêu quyển sách</strong> — nhận đúng một con số là xong. <strong>Push Query (truy vấn đẩy liên tục)</strong> trong Streaming SQL giống như <strong>mở bảng điện tử chuyến bay ở sân bay</strong>: kết nối giữ mở liên tục, hễ có chuyến mới hoặc đổi giờ là màn hình tự đẩy dòng mới tới mắt bạn. Còn <strong>Pull Query (truy vấn kéo tức thì)</strong> giống như <strong>nhìn bảng tỉ số ở cổng sân vận động</strong>: phía sau có một bộ xử lý luôn cập nhật tỉ số thành bảng kết quả sẵn (<strong>Materialized View — bảng tổng hợp vật hoá</strong>), nên bạn hỏi một phát là có số mới nhất trong vài mili-giây mà không cần xem lại trận đấu từ phút đầu!</p>

<p><strong>ksqlDB</strong> (do Confluent phát triển trên nền Apache Kafka) đặt một bộ biên dịch SQL lên ngay trên <strong>Kafka Streams</strong>. Mọi câu lệnh <code>CREATE STREAM</code>, <code>CREATE TABLE</code> và <code>CREATE ... AS SELECT</code> đều được <strong>ksqlDB Server</strong> phân tích rồi dịch thành một Kafka Streams Topology thật sự — dùng chính RocksDB State Store cục bộ, Changelog Topic và cơ chế consumer group bạn đã học ở Bài 8.1 và 8.2.</p>

<div class="callout warn"><p><strong>Lưu ý hệ sinh thái, giấy phép và phiên bản trước khi chọn ksqlDB:</strong> Khác với Kafka Streams (thuộc dự án Apache Kafka, giấy phép Apache 2.0), <strong>ksqlDB KHÔNG thuộc Apache Kafka</strong>. Nó do Confluent phát triển dưới giấy phép <strong>Confluent Community License</strong> (mã nguồn mở xem được — source-available, hạn chế đem đóng gói làm dịch vụ SaaS cạnh tranh), và những năm gần đây Confluent đang dồn trọng tâm phát triển SQL trên luồng sang <strong>Apache Flink</strong>. Trước khi chốt ksqlDB hay Flink cho production, bạn hãy luôn kiểm tra <strong>tình trạng dự án hiện tại và phiên bản ksqlDB / Flink đang phát hành</strong> tại <code>docs.ksqldb.io</code> và <code>flink.apache.org</code>.</p></div>

<div class="callout ok"><p><strong>Tin vui cho lập trình viên Node.js (như bạn!):</strong> Ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a>, ta đã nói thẳng Kafka Streams chỉ chạy trên JVM (Java/Kotlin). Vì ksqlDB chạy như một máy chủ riêng có cổng HTTP/REST và ghi kết quả ra topic Kafka chuẩn, một backend Express/TypeScript hay chuyên viên phân tích dữ liệu có thể định nghĩa cửa sổ thời gian, phép join và bảng tổng hợp hoàn toàn bằng SQL — sau đó gọi HTTP Pull Query để lấy số ngay lập tức, hoặc đọc topic đầu ra bằng KafkaJS / <code>@confluentinc/kafka-javascript</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>) mà không cần viết dòng Java nào!</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng Client / Ứng dụng</span><span class="lz-v">ksqlDB CLI, ứng dụng Node.js / Express gọi HTTP REST (<code>/query-stream</code>, <code>/ksql</code>), hoặc các consumer đọc topic đầu ra đã làm giàu.</span></div>
  <div class="lz-layer"><span class="lz-k">ksqlDB Server</span><span class="lz-v">Bộ phân tích cú pháp SQL, lập kế hoạch truy vấn và quản lý vòng đời. Biên dịch câu SQL bền vững thành topology xử lý luồng và kiểm tra lược đồ với Schema Registry.</span></div>
  <div class="lz-layer"><span class="lz-k">Động cơ Kafka Streams</span><span class="lz-v">Nhúng sẵn bên trong ksqlDB Server: chạy Stream Task, RocksDB State Store cục bộ cho bảng vật hoá, cùng Repartition Topic và Changelog Topic nội bộ.</span></div>
  <div class="lz-layer"><span class="lz-k">Cụm Apache Kafka</span><span class="lz-v">Lưu topic đầu vào thô (vd <code>labflow.checkins.v1</code>), changelog nén gọn (compacted) và topic kết quả để mọi dịch vụ khác cùng đọc.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Kiểu truy vấn</th>
      <th>Hình dạng dữ liệu</th>
      <th>Có tự kết thúc?</th>
      <th>Cách trả kết quả</th>
      <th>Ví dụ trong LabFlow</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>SQL truyền thống</strong> (PostgreSQL)</td>
      <td>Bảng hữu hạn trên đĩa</td>
      <td>Có (trả một lần)</td>
      <td>Một ảnh chụp kết quả tại thời điểm hỏi</td>
      <td>Báo cáo tổng lượt đặt phòng của cả học kỳ trước</td>
    </tr>
    <tr>
      <td><strong>Push Query</strong> (<code>EMIT CHANGES</code>)</td>
      <td>Luồng vô tận hoặc nhật ký thay đổi của bảng</td>
      <td>Không (mở tới khi huỷ)</td>
      <td>Đẩy liên tục từng dòng cập nhật mỗi khi có sự kiện mới</td>
      <td>Màn hình trực ca báo động tăng đột biến lượt quẹt thẻ phòng lab</td>
    </tr>
    <tr>
      <td><strong>Truy vấn bền vững có cửa sổ</strong> (<code>CREATE TABLE ... AS SELECT ... EMIT FINAL</code>)</td>
      <td>Tổng hợp theo cửa sổ trên luồng, ghi bền vững ra topic Kafka</td>
      <td>Chạy liên tục trên máy chủ</td>
      <td>Nén cập nhật trung gian và chỉ phát đúng một dòng chốt cuối cho mỗi khoá sau khi cửa sổ + grace đóng</td>
      <td>Luồng cảnh báo chốt cuối mỗi phút cho từng phòng không bị spam giữa chừng</td>
    </tr>
    <tr>
      <td><strong>Pull Query</strong> (Materialized Table của ksqlDB)</td>
      <td>Kho trạng thái RocksDB luôn được cập nhật</td>
      <td>Có (tra theo khoá trong vài ms; bảng có cửa sổ quét dải <code>O(số cửa sổ của khoá)</code>)</td>
      <td>Giá trị hiện tại theo khoá cụ thể (vd <code>WHERE room_id = 'LAB-A101'</code>)</td>
      <td>API Express kiểm tra số sinh viên vừa vào phòng <code>LAB-A101</code> trong 1 phút qua</td>
    </tr>
  </tbody>
</table>

<h3>2. Tận mắt thấy SQL trên luồng: Push Query vs Pull Query và bẫy quên <code>auto.offset.reset</code></h3>
<p>Có hai cái bẫy mà gần như lập trình viên nào lần đầu gõ ksqlDB cũng đạp phải:</p>
<ol>
  <li><strong><code>EMIT CHANGES</code> vs <code>EMIT FINAL</code>:</strong> Một Push Query hay truy vấn bền vững dùng <code>EMIT CHANGES</code> sẽ đẩy dòng mới ra sau <em>mỗi</em> lượt quẹt thẻ (dễ gây spam cảnh báo), còn <code>EMIT FINAL</code> là kiểu phát kết quả chốt cuối dành cho truy vấn bền vững có cửa sổ (<code>CREATE TABLE ... AS SELECT ... WINDOW ... GROUP BY ... EMIT FINAL</code>), giữ lại tới khi cửa sổ đóng cộng thời gian ân hạn (grace period) rồi chỉ phát đúng một dòng chốt cuối cho mỗi khoá (bản SQL tương đương với <code>suppress()</code> của Kafka Streams ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a> — xem ví dụ SQL thật và phạm vi hỗ trợ ở §5A).</li>
  <li><strong>Bẫy mặc định <code>auto.offset.reset = 'latest'</code>:</strong> Giống hệt consumer Kafka chuẩn (<a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1</a>), ksqlDB đặt mặc định <code>auto.offset.reset = 'latest'</code>. Nếu trong topic <code>labflow.checkins.v1</code> đã có sẵn 4 bản ghi lịch sử trước lúc bạn chạy <code>CREATE TABLE</code> mà quên gõ <code>SET 'auto.offset.reset' = 'earliest';</code>, bảng tổng hợp của bạn sẽ lặng lẽ bỏ qua trọn vẹn 4 bản ghi cũ!</li>
</ol>

<p>Chạy Mô phỏng 1 trên máy bạn (thuần Node.js, không cần broker; chạy tất định đo trên máy soạn macOS arm64, Node v26.8.1 — máy bạn sẽ ra đúng các số đếm này):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-8-3-ksqldb-flink/01-mo-phong-streaming-sql-push-pull.mjs (lõi mô phỏng)</span>
function runKsqlTableQuery({ autoOffsetReset, emitMode }) {
  const startOffset = autoOffsetReset === 'earliest' ? 0 : topicLog.findIndex((r) =&gt; r.phase === 'live');
  const materializedTable = new Map();
  const pushLog = [];
  let streamTime = 0;

  for (let i = startOffset; i &lt; topicLog.length; i++) {
    const rec = topicLog[i];
    streamTime = Math.max(streamTime, rec.ts);
    const winStart = Math.floor(rec.ts / WINDOW_SEC) * WINDOW_SEC;
    const key = rec.roomId + '@' + winStart;
    const row = materializedTable.get(key) ?? { roomId: rec.roomId, winStart, count: 0, closed: false };
    row.count += 1;
    materializedTable.set(key, row);

    if (emitMode === 'changes') {
      pushLog.push('  [PUSH CHANGES] offset=' + rec.offset + ' ts=' + fmtTime(rec.ts) + ' -&gt; ' + rec.roomId + ' ... count=' + row.count);
    } else {
      for (const entry of materializedTable.values()) {
        if (!entry.closed &amp;&amp; streamTime &gt;= entry.winStart + WINDOW_SEC + GRACE_SEC) {
          entry.closed = true;
          pushLog.push('  [PUSH FINAL]   streamTime=' + fmtTime(streamTime) + ' -&gt; ' + entry.roomId + ' ... finalCount=' + entry.count);
        }
      }
    }
  }
  return { startOffset, skipped: startOffset, pushLog, pullQuery: (r, w) =&gt; materializedTable.get(r + '@' + w)?.count ?? 0 };
}</code></pre>
<pre><code class="language-bash">node chay/kafka-8-3-ksqldb-flink/01-mo-phong-streaming-sql-push-pull.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình: EMIT_MODE=changes | GRACE_SEC=10s | topic=labflow.checkins.v1 (8 bản ghi: 4 lịch sử + 4 trực tiếp)

--- 1. Persistent Query ĐÚNG (auto.offset.reset = earliest) ---
  [PUSH CHANGES] offset=0 ts=10:00:05 -&gt; LAB-A101 [10:00:00..10:01:00) count=1
  [PUSH CHANGES] offset=1 ts=10:00:14 -&gt; LAB-A101 [10:00:00..10:01:00) count=2
  [PUSH CHANGES] offset=2 ts=10:00:22 -&gt; LAB-B202 [10:00:00..10:01:00) count=1
  [PUSH CHANGES] offset=3 ts=10:00:31 -&gt; LAB-A101 [10:00:00..10:01:00) count=3
  [PUSH CHANGES] offset=4 ts=10:00:42 -&gt; LAB-A101 [10:00:00..10:01:00) count=4
  [PUSH CHANGES] offset=5 ts=10:00:49 -&gt; LAB-B202 [10:00:00..10:01:00) count=2
  [PUSH CHANGES] offset=6 ts=10:00:55 -&gt; LAB-A101 [10:00:00..10:01:00) count=5
  [PUSH CHANGES] offset=7 ts=10:01:15 -&gt; LAB-A101 [10:01:00..10:02:00) count=1
Tổng dòng đẩy ra (Push Query): 8 | bỏ sót lịch sử=0
Pull Query tra theo khoá (mili-giây; bảng có cửa sổ quét dải O(số cửa sổ của khoá)) tại t=10:01:15:
  SELECT count WHERE room='LAB-A101' AND win='10:00' -&gt; 5
  SELECT count WHERE room='LAB-B202' AND win='10:00' -&gt; 2
  SELECT count WHERE room='LAB-A101' AND win='10:01' -&gt; 1

--- 2. Bẫy cấu hình SAI (mặc định auto.offset.reset = latest) ---
Bỏ sót bản ghi lịch sử: 4 (bắt đầu đọc từ offset=4)
  Pull Query LAB-A101 [10:00] = 2 (thiếu 3 lượt!)
  Pull Query LAB-B202 [10:00] = 1 (thiếu 1 lượt!)
Tổng sai lệch đếm cửa sổ 10:00 khi quên 'earliest': -4 lượt.</div>

<p>Đặt hai phần kết quả cạnh nhau để thấy rõ độ nguy hiểm. Khi đặt <code>auto.offset.reset = 'earliest'</code>, truy vấn bền vững đọc đủ cả 8 bản ghi (<code>bỏ sót lịch sử=0</code>) và trả lời Pull Query theo khoá trong vài mili-giây chính xác (<code>LAB-A101 [10:00] -&gt; 5</code>, <code>LAB-B202 [10:00] -&gt; 2</code>; lưu ý trên bảng có cửa sổ, RocksDB phải quét dải qua các cửa sổ của khoá đó nên độ phức tạp là <code>O(số cửa sổ của khoá)</code> chứ không phải <code>O(1)</code> cứng). Ngược lại, để quên mặc định <code>latest</code> khiến nó nhảy thẳng tới <code>offset=4</code>, lặng lẽ bỏ qua 4 bản ghi lịch sử — Pull Query trả về <code>2</code> thay vì <code>5</code> (lệch <code>-4</code> lượt trong phút <code>10:00</code>) mà không hề báo một dòng lỗi nào!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm truy vấn Push tương tác với Persistent Query (truy vấn chạy bền vững), và quên <code>earliest</code>.</strong> Khi bạn gõ trần <code>SELECT room_id, COUNT(*) FROM checkins GROUP BY room_id EMIT CHANGES;</code> trong CLI ksqlDB, đó chỉ là truy vấn <em>tạm thời</em> — vừa bấm <code>Ctrl+C</code> hoặc tắt terminal là nó chết ngay, không lưu bảng vật hoá cũng chẳng tạo topic đầu ra. Để chạy 24/7 trên production, bắt buộc phải dùng <code>CREATE TABLE ... AS SELECT</code> (hoặc <code>CREATE STREAM ... AS SELECT</code>) — và luôn cân nhắc rõ có cần <code>SET 'auto.offset.reset' = 'earliest';</code> trước khi tạo hay không, nhất là với bảng tra cứu đã nén gọn (compacted table)!</p></div>

<h3>3. Apache Flink là gì: động cơ xử lý luồng phân tán độc lập (và khác gì Kafka Streams / ksqlDB?)</h3>
<p>Vì ksqlDB đứng trên vai Kafka Streams nên nó hưởng trọn ưu điểm nhưng cũng mang nguyên giới hạn kiến trúc của Kafka Streams: mọi đầu vào và đầu ra đều phải qua Kafka, mức song song tối đa bị khoá chặt bởi số partition của topic nguồn, và kích thước trạng thái bị bó bởi ổ đĩa cục bộ của từng instance cùng changelog trên Kafka. Khi hệ thống lớn dần tới mức chấm điểm gian lận hàng chục nghìn sự kiện/giây, giữ hàng trăm gigabyte trạng thái, hoặc cần nối luồng Kafka trực tiếp với dữ liệu lịch sử trên S3, các đội kỹ thuật chuyển sang <strong>Apache Flink</strong>.</p>

<p><strong>Liên tưởng đời thường:</strong></p>
<ul>
  <li><strong>Kafka Streams</strong> giống như <strong>một bàn sơ chế đặt ngay trong bếp nhà hàng của bạn</strong> (chính microservice Java/Spring): không cần thuê thêm mặt bằng, vận hành gọn, nhưng công suất bị chặn bởi diện tích bếp nhà hàng.</li>
  <li><strong>ksqlDB</strong> giống như <strong>gửi phiếu đặt món bằng SQL cho đúng cái bếp chạy trên Kafka đó</strong>: rất tiện cho đội Node.js hoặc phân tích dữ liệu quen SQL, nhưng nguyên liệu vẫn chỉ được lấy từ băng chuyền Kafka.</li>
  <li><strong>Apache Flink</strong> giống như <strong>một nhà máy chế biến trung tâm độc lập</strong> (một cụm phân tán riêng biệt): nguyên liệu đổ vào từ <em>mọi nơi</em> (Kafka, PostgreSQL CDC, tệp Parquet trên S3/Iceberg, API), thành phẩm xuất đi <em>mọi nơi</em> (Kafka, ClickHouse, PostgreSQL, S3), và bạn có thể mở rộng số dây chuyền trong nhà máy độc lập với số cửa nhập hàng (số partition Kafka)!</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">JobManager (Bộ điều phối)</span><span class="lz-v">Nhận <code>JobGraph</code> (đã được lập kế hoạch/biên dịch ở client hoặc SQL Gateway), dựng thành <code>ExecutionGraph</code>, phân bổ tác vụ con vào các ô chạy, phát <strong>Checkpoint Barrier (rào chắn điểm kiểm tra)</strong> phân tán và điều phối phục hồi khi có máy sập.</span></div>
  <div class="lz-layer"><span class="lz-k">TaskManagers &amp; Task Slots (Máy thợ &amp; ô chạy)</span><span class="lz-v">Các tiến trình JVM thực thi song song nhiều tác vụ con (vd 4 tác vụ đọc Kafka đẩy sang 12 ô chấm điểm nặng) kèm RocksDB State Backend cục bộ.</span></div>
  <div class="lz-layer"><span class="lz-k">Watermark &amp; Side Output (Dấu mốc thời gian &amp; luồng rẽ nhánh)</span><span class="lz-v">Dấu mốc Event Time chảy tường minh qua từng phép toán; ở DataStream API, bản ghi tới quá trễ sau thời hạn cho phép có thể được rẽ gọn sang một <strong>Side Output</strong> riêng để đối soát (lưu ý: Flink SQL sẽ vứt lặng lẽ bản ghi trễ sau watermark).</span></div>
  <div class="lz-layer"><span class="lz-k">Kho lưu Checkpoint / Savepoint bền vững</span><span class="lz-v">Ảnh chụp trạng thái phân tán ghi bất đồng bộ lên S3 / GCS / HDFS (lấy cảm hứng từ thuật toán Chandy-Lamport) để khi TaskManager sập thì khôi phục đồng bộ cả offset nguồn lẫn trạng thái mà không phải dừng cả cụm.</span></div>
</div>

<p>Bốn năng lực kỹ thuật cốt lõi tách biệt Apache Flink khỏi Kafka Streams và ksqlDB:</p>
<ol>
  <li><strong>Checkpoint tự động (phục hồi sau sập):</strong> Flink định kỳ chèn các <em>rào chắn điểm kiểm tra (checkpoint barrier)</em> nhẹ vào mọi luồng đầu vào (lấy cảm hứng từ thuật toán Chandy-Lamport). Mỗi phép toán căn hàng rào chắn từ các nhánh đầu vào rồi sao chép ảnh chụp RocksDB cùng offset Kafka <em>bất đồng bộ trên nền</em> lên kho đối tượng bền vững (như S3) trong khi vẫn xử lý tiếp sự kiện mới. Nếu một TaskManager sập giữa chừng, Flink tua ngược đồng thời cả offset nguồn lẫn trạng thái về đúng checkpoint hoàn tất gần nhất.</li>
  <li><strong>Savepoint chủ động (đổi độ song song &amp; nâng cấp có kế hoạch):</strong> Khác với checkpoint tự động, <strong>Savepoint</strong> do người vận hành chủ động bấm lệnh và lưu ở định dạng tự đầy đủ. Savepoint hoạt động tin cậy khi <strong>đổi độ song song</strong> (vd từ 4 lên 12 ô chạy), di chuyển cụm, và <strong>nâng cấp mã DataStream API</strong> khi các phép toán có gắn <code>uid()</code> ổn định. Ngược lại, với <strong>Flink SQL</strong>, sửa câu truy vấn thường làm kế hoạch thực thi (execution plan) thay đổi nên state trong Savepoint cũ không dùng lại được — thực tế đội vận hành phải chạy job mới song song (Blue-Green) hoặc nạp bù (backfill), còn tính năng <code>COMPILE PLAN</code> mới chỉ ở mức thử nghiệm / còn nhiều giới hạn.</li>
  <li><strong>Tách rời độ song song (vượt trần partition mặc định):</strong> Ở Kafka Streams (<a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a>), topic có 4 partition mặc định chỉ chạy được 4 Stream Task. Trần theo partition này <em>vẫn có cách lách</em> — chẳng hạn gọi <code>repartition()</code> sang một topic trung gian nhiều partition hơn hoặc dùng consumer thường kết hợp worker pool — nhưng tốn thêm chi phí (nhiều I/O broker, tốn đĩa, rebalance hoặc phải tự lo thứ tự/commit offset). Ở Flink, 4 tác vụ nguồn đọc 4 partition Kafka rồi chia tải (<code>rebalance</code> hoặc <code>keyBy</code>) bước tính toán CPU/ML nặng thẳng sang 12, 32 hay 100 Task Slot ngay trong cùng pipeline.</li>
  <li><strong>Watermark, Allowed Lateness, Side Output &amp; Hợp nhất Batch + Streaming:</strong> Flink theo dõi thời gian sự kiện tường minh bằng Watermark (công thức ngay bên dưới), hỗ trợ <code>allowedLateness</code> và <code>sideOutputLateData</code> ở DataStream API để đối soát bản ghi trễ thay vì bỏ lặng lẽ, đồng thời xem dữ liệu lô (batch) là một luồng có điểm dừng — giúp một câu Flink SQL duy nhất vừa nạp bù 90 ngày tệp Parquet trên S3/R2 vừa chạy tiếp trên luồng Kafka qua đa nguồn / đa đích (Kafka, PostgreSQL, ClickHouse, Iceberg) mà không cần dựng riêng Kafka Connect.</li>
</ol>

<h4>Cách một Checkpoint Barrier đi qua hai nhánh song song</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Chèn</span><span class="lz-t">JobManager kích hoạt Checkpoint <code>chk-1</code></span><span class="lz-d">Cả hai tác vụ nguồn Kafka (Partition 0 và Partition 1) chốt offset hiện tại rồi bơm rào chắn <code>[B1]</code> vào dòng sự kiện.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Căn hàng</span><span class="lz-t">Phép toán phía sau chờ đủ 2 nhánh</span><span class="lz-d">Nếu <code>[B1]</code> từ Partition 0 tới trước, phép toán có trạng thái tạm đệm các bản ghi sau <code>[B1]</code> của Partition 0 cho tới khi <code>[B1]</code> từ Partition 1 cũng tới nơi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Chụp nền</span><span class="lz-t">Ghi bất đồng bộ RocksDB lên S3</span><span class="lz-d">Vừa căn hàng xong, phép toán sao chép trạng thái RocksDB bất đồng bộ trên nền lên S3/GCS, đồng thời đẩy tiếp <code>[B1]</code> xuống dưới và xử lý bình thường.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Xác nhận</span><span class="lz-t">JobManager chốt siêu dữ liệu</span><span class="lz-d">Khi mọi phép toán báo đã xong <code>chk-1</code>, JobManager đánh dấu hoàn tất — bảo đảm offset nguồn và trạng thái khớp cùng một lát cắt thời điểm.</span></div>
</div>

<h4>Cách tính Watermark trong Flink (công thức &amp; dòng thời gian <code>seq 1&rarr;10</code> của Mô phỏng 2)</h4>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a> bạn mới học Stream Time và grace của Kafka Streams. Trong Apache Flink, <strong>Watermark</strong> cho dữ liệu lệch thứ tự có công thức rất gọn:</p>
<ul>
  <li><code>watermark = max event time đã thấy &minus; out_of_orderness</code> (trong Mô phỏng 2 bên dưới: <code>watermark = max event time &minus; 10s</code>).</li>
  <li>Một cửa sổ <code>[start, end)</code> sẽ đóng khi <code>watermark &gt;= end</code>. Ở đây, cửa sổ 1 phút <code>[10:00:00, 10:01:00)</code> mở cho tới khi <code>watermark &gt;= 10:01:00</code>.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Thứ tự</th>
      <th>Phòng</th>
      <th>Event time</th>
      <th>Max event time</th>
      <th>Watermark sau sự kiện (<code>max &minus; 10s</code>)</th>
      <th>Điều gì xảy ra</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><code>#1..#5</code></td><td>A101 / B202</td><td><code>10:00:10..10:00:58</code></td><td><code>10:00:58</code></td><td><code>10:00:48</code></td><td>Cả 5 vào cửa sổ <code>10:00</code> (A101=3, B202=2). Lưu Checkpoint <code>chk-1</code> sau <code>#5</code>.</td></tr>
    <tr><td><code>#6</code></td><td>LAB-B202</td><td><code>10:01:02</code></td><td><code>10:01:02</code></td><td><code>10:00:52</code></td><td>Vào cửa sổ <code>10:01</code> (B202=1). Watermark <code>10:00:52 &lt; 10:01:00</code> &rarr; cửa sổ <code>10:00</code> vẫn MỞ!</td></tr>
    <tr><td><code>#7</code></td><td>LAB-A101</td><td><code>10:00:52</code> (trễ 10s)</td><td><code>10:01:02</code></td><td><code>10:00:52</code></td><td>Tới lúc watermark mới là <code>10:00:52 &lt; 10:01:00</code> &rarr; vẫn kịp vào cửa sổ <code>10:00</code> (<strong>A101 count=4</strong>). Giả lập sập ngay sau <code>#7</code>.</td></tr>
    <tr><td><code>#8</code></td><td>LAB-B202</td><td><code>10:01:16</code></td><td><code>10:01:16</code></td><td><code>10:01:06</code></td><td>Vào cửa sổ <code>10:01</code> (B202=2). Watermark đạt <code>10:01:06 &gt;= 10:01:00</code> &rarr; <strong>đóng cửa sổ <code>10:00</code></strong>!</td></tr>
    <tr><td><code>#9</code></td><td>LAB-A101</td><td><code>10:00:40</code> (quá trễ)</td><td><code>10:01:16</code></td><td><code>10:01:06</code></td><td>Cửa sổ <code>10:00</code> đã ĐÓNG &rarr; rẽ sang <strong>Side Output (<code>late-events</code>)</strong> của DataStream.</td></tr>
    <tr><td><code>#10</code></td><td>LAB-A101</td><td><code>10:01:22</code></td><td><code>10:01:22</code></td><td><code>10:01:12</code></td><td>Vào cửa sổ <code>10:01</code> (A101=1). Watermark cuối cùng = <code>10:01:12</code>.</td></tr>
  </tbody>
</table>

<p>Chạy Mô phỏng 2 để tận mắt thấy cơ chế Watermark + Side Output và khôi phục bằng Checkpoint Barrier ghi tệp thật xuống đĩa trong <code>tmp/kafka-8-3-ksqldb-flink/</code> (tự xoá sạch trong <code>finally</code>; chạy tất định đo trên máy soạn macOS arm64, Node v26.8.1):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-8-3-ksqldb-flink/02-mo-phong-flink-checkpoint-watermark.mjs (lõi Checkpoint Barrier)</span>
for (const ev of events) {
  state[ev.roomId] += 1;
  offsets[ev.part] = ev.offset;

  if (useCheckpoint &amp;&amp; ev.seq === 5) {
    <span class="tok-comment">// Bản mô phỏng ghi đồng bộ cho dễ theo dõi; Flink thật chụp snapshot bất đồng bộ trên nền</span>
    const snapshot = { checkpointId: 'chk-1', offsets: { ...offsets }, state: { ...state } };
    fs.writeFileSync(CHK_FILE, JSON.stringify(snapshot), 'utf8');
  }
  if (ev.seq === CRASH_AT_SEQ) break; <span class="tok-comment">// Giả lập TaskManager sập đột ngột giữa chừng!</span>
}</code></pre>
<pre><code class="language-bash">node chay/kafka-8-3-ksqldb-flink/02-mo-phong-flink-checkpoint-watermark.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình: OUT_OF_ORDERNESS_SEC=10s | CRASH_AT_SEQ=7 | tổng sự kiện=10

--- 1. Watermark &amp; Side Output (không lặng lẽ vứt bản ghi trễ) ---
  Cửa sổ chính LAB-A101@10:00:00 -&gt; count=4
  Cửa sổ chính LAB-A101@10:01:00 -&gt; count=1
  Cửa sổ chính LAB-B202@10:00:00 -&gt; count=2
  Cửa sổ chính LAB-B202@10:01:00 -&gt; count=2
  Side Output (late-events): 1 bản ghi (seq#9@10:00:40) | inWindows=9 | droppedSilently=0
  Watermark cuối cùng: 10:01:12

--- 2. Khôi phục sau sập TaskManager (Checkpoint Barrier ghi tệp thật ở tmp/) ---
  [Mô hình đơn giản hoá: offset tiến, state mất] LAB-A101=2 | LAB-B202=1 | replay=0 | saiLệch=-7
  [ĐÚNG - bật Checkpoint]                        LAB-A101=6 | LAB-B202=4 | replay=2 | chkBytes=84B | saiLệch=0
  Đáp án chuẩn (không sập): LAB-A101=6 | LAB-B202=4</div>

<p>Hãy đọc kỹ cả hai nửa của output vừa chạy:</p>
<ul>
  <li><strong>Watermark + Side Output:</strong> Theo đúng bảng dòng thời gian phía trên với <code>OUT_OF_ORDERNESS_SEC=10s</code>, bản ghi <code>seq#7</code> (<code>10:00:52</code>) tới lúc watermark mới ở <code>10:00:52 &lt; 10:01:00</code> nên vẫn kịp lọt vào cửa sổ <code>LAB-A101@10:00:00</code> (<code>count=4</code>). Chỉ <code>seq#9@10:00:40</code> tới sau khi <code>seq#8</code> đẩy watermark lên <code>10:01:06</code> nên bị rẽ vào <code>Side Output (late-events)</code>. Kịch bản tính thật <code>droppedSilently = tổng(10) &minus; vàoCửaSổ(9) &minus; sideOutput(1) = 0</code>, xác nhận cả 10 sự kiện mô phỏng đều có đích đến rõ ràng.</li>
  <li><strong>Khôi phục từ Checkpoint (và điều Flink thật làm khi tắt checkpoint):</strong> Khi bật Checkpoint <code>chk-1</code> (ghi tệp thật <code>84B</code> trong <code>tmp/</code> — mã mô phỏng dùng <code>fs.writeFileSync</code> đồng bộ cho gọn, còn Flink thật chụp snapshot bất đồng bộ trên nền), Flink khôi phục đúng offset và trạng thái tại <code>seq#5</code>, đọc lại đúng <code>2</code> bản ghi sau rào chắn (<code>seq#6</code> và <code>seq#7</code>), và về đích với <strong>sai lệch bằng 0</strong> (<code>LAB-A101=6 | LAB-B202=4 | saiLệch=0</code>). Lưu ý dòng đầu được dán nhãn rõ là <em>"mô hình đơn giản hoá: offset tiến, state mất"</em> (<code>saiLệch=-7</code>) để minh hoạ hậu quả mất trạng thái; trong <strong>Apache Flink thật</strong>, nguồn Kafka chỉ commit offset khi checkpoint hoàn tất — nên khi tắt checkpoint, job sập sẽ <strong>dừng lỗi hẳn</strong> (chiến lược khởi động lại mặc định là không restart) hoặc <strong>chạy lại từ <code>scan.startup.mode</code></strong> (mất state cũ rồi đọc lại và đếm lại từ đầu) chứ không "nhảy cóc" offset!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy Flink mà quên bật Checkpointing (hoặc lưu checkpoint vào ổ đĩa tạm của container).</strong> Trong nhiều hướng dẫn khởi động nhanh Flink, Checkpointing mặc định bị <strong>tắt</strong> cho tới khi bạn khai báo rõ <code>execution.checkpointing.interval</code> cùng đường dẫn kho lưu từ xa (S3/GCS/HDFS). Chạy thử trên máy thì nhanh vù vù, nhưng lên production chỉ cần một pod Kubernetes khởi động lại là mất trắng hàng giờ trạng thái cửa sổ! Ngoài ra hãy để ý <strong>Backpressure (áp lực ngược)</strong>: khi đích ghi chậm gây nghẽn hàng đợi, các Checkpoint Barrier xếp hàng chờ phía sau bản ghi cho tới khi quá giờ (timeout) — lúc đó cần xử lý nút thắt ở đích hoặc bật <em>unaligned checkpoints</em> (checkpoint không cần căn hàng).</p></div>

<h3>4. Khi nào dùng Kafka Streams, khi nào dùng ksqlDB, và khi nào THẬT SỰ cần Apache Flink?</h3>
<p>Đi làm kỹ thuật không ai thưởng điểm cho việc dựng cụm phân tán nặng nhất. Kiến trúc giỏi nhất là <strong>động cơ đơn giản nhất nhưng đáp ứng gọn thông lượng, kích thước trạng thái, thế mạnh ngôn ngữ của đội và yêu cầu nguồn/đích</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Consumer thường + DB/Redis</th>
      <th>Kafka Streams</th>
      <th>ksqlDB</th>
      <th>Apache Flink</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Chi phí triển khai &amp; vận hành</strong></td>
      <td>Thấp nhất (chỉ có app của bạn)</td>
      <td>Thấp (thư viện nhúng ngay trong app Java/Spring; 0 cụm phụ; Apache 2.0)</td>
      <td>Trung bình (thêm cụm ksqlDB Server + Kafka; Confluent Community License — không thuộc Apache Kafka)</td>
      <td>Cao nhất (cụm riêng JobManager + TaskManagers + kho lưu Checkpoint bền vững; Apache 2.0)</td>
    </tr>
    <tr>
      <td><strong>Ngôn ngữ &amp; đội ngũ</strong></td>
      <td>Node.js, Java, Go, Python — mọi ngôn ngữ</td>
      <td>Chỉ JVM (Java / Kotlin / Scala)</td>
      <td>SQL trên luồng + HTTP REST (rất hợp đội Node.js &amp; phân tích dữ liệu)</td>
      <td>Flink SQL, Java, Scala, Python (PyFlink)</td>
    </tr>
    <tr>
      <td><strong>Nguồn &amp; Đích (Source / Sink)</strong></td>
      <td>Tuỳ ý (tự viết mã)</td>
      <td>Chỉ Kafka &rarr; Kafka</td>
      <td>Kafka &rarr; Kafka (có thể nối thêm Connect)</td>
      <td>Đa nguồn &amp; đa đích (Kafka, CDC, S3/Iceberg, JDBC, ClickHouse, tệp)</td>
    </tr>
    <tr>
      <td><strong>Trần song song &amp; Trạng thái</strong></td>
      <td>Giới hạn bởi DB/Redis &amp; partition (có thể chia việc sang worker pool nhưng phải tự lo thứ tự/commit)</td>
      <td>Mặc định theo số partition nguồn (có thể lách bằng <code>repartition()</code> nhưng tốn thêm I/O); RocksDB cục bộ + changelog Kafka</td>
      <td>Y hệt Kafka Streams (chạy Kafka Streams bên dưới)</td>
      <td>Tách rời khỏi số partition; gánh hàng trăm GB–TB trạng thái + checkpoint S3</td>
    </tr>
    <tr>
      <td><strong>Nạp bù lịch sử (Batch + Stream)</strong></td>
      <td>Viết script lô riêng</td>
      <td>Chỉ đọc lại trong thời hạn lưu của Kafka</td>
      <td>Chỉ đọc lại trong thời hạn lưu của Kafka</td>
      <td>Hợp nhất Batch + Streaming tự nhiên (nạp bù Parquet trên S3 + luồng Kafka)</td>
    </tr>
    <tr>
      <td><strong>Hợp nhất với bài toán nào</strong></td>
      <td>Phản ứng CRUD đơn giản, gửi email, đồ án/MVP (LabFlow)</td>
      <td>Microservice Java/Spring xử lý Kafka &rarr; Kafka, làm giàu &amp; cửa sổ vừa phải</td>
      <td>Dựng nhanh biến đổi SQL, Materialized View &amp; Pull Query cho đội Node/SQL</td>
      <td>Phân tích tải khủng, trạng thái khổng lồ, mẫu sự kiện phức tạp, đa nguồn dữ liệu</td>
    </tr>
  </tbody>
</table>

<p>Chạy Mô phỏng 3 để so sánh <strong>trần song song mặc định theo partition</strong> (Kafka Streams / ksqlDB vs Task Slot tách rời của Apache Flink) bằng công thức tuyến tính giả định (<code>COMPUTE_MS=2 ms/ev</code>, không phải benchmark trên cụm thật), kèm 3 bài toán thực tế (LabFlow MVP trên VPS 6 GB RAM, microservice Java/Spring, và hệ thống chấm điểm gian lận Flash-Sale; tính toán tất định đo trên máy soạn macOS arm64, Node v26.8.1):</p>
<pre><code class="language-bash">node chay/kafka-8-3-ksqldb-flink/03-mo-phong-chon-dong-co-tai.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Kịch bản đột biến tải 10s: đầu vào=4000 ev/s | xử lý=2ms/ev | topic nguồn=4 partition | state=180 GB

--- 1. Tính theo công thức giả định (COMPUTE_MS=2ms/ev, không phải benchmark thật) ---
  Kafka Streams / ksqlDB (mặc định = số partition nguồn; lách được bằng repartition nhưng tốn thêm chi phí)
    workerHoạtĐộng=4 | thôngLượngTốiĐa=2000 ev/s | đãXửLý=20000 | lagSau10s=20000 | state/worker=45 GB
  Apache Flink (tách compute = Task Slots độc lập)
    workerHoạtĐộng=12 | thôngLượngTốiĐa=6000 ev/s | đãXửLý=40000 | lagSau10s=0 | state/worker=15 GB

--- 2. So sánh nhanh 3 bài toán thực tế ---
  * LabFlow MVP (VPS 6 GB RAM): 20 ev/s | state=0.02 GB | Kafka (chỉ 1 nguồn) | đội=Node.js + SQL
    -&gt; Chọn: PostgreSQL / Node consumer là đủ (hoặc ksqlDB nếu muốn thử SQL trên luồng; KHÔNG dựng Flink)
  * Microservice Java/Spring (đặt phòng + phí phạt): 1500 ev/s | state=4 GB | Kafka -&gt; Kafka | đội=Java / Spring Boot
    -&gt; Chọn: Kafka Streams nhúng thẳng trong app (0 cụm phụ để vận hành)
  * Flash-Sale chống gian lận + Backfill S3 90 ngày: 4000 ev/s | state=180 GB | Kafka + PostgreSQL CDC + S3 Parquet | đội=Data Platform + SRE
    -&gt; Chọn: Apache Flink (tách compute khỏi số partition, state phân tán + checkpoint lên S3, batch+stream)</div>

<p>Lưu ý các con số trên (<code>lagSau10s=20000</code> vs <code>0</code>, <code>45 GB</code> vs <code>15 GB/worker</code>) là <strong>kết quả tính theo công thức tuyến tính giả định (<code>COMPUTE_MS=2 ms/ev</code>)</strong> để minh hoạ cơ chế mở rộng — không phải benchmark thật. Trên topic nguồn <code>4</code> partition nhận <code>4.000 sự kiện/giây</code>, Kafka Streams và ksqlDB mặc định chỉ chạy tối đa <code>4</code> worker (<code>2.000 sự kiện/giây</code>). Trần theo partition <em>có cách lách</em> — ví dụ gọi <code>repartition()</code> sang topic trung gian 12 partition hoặc dùng consumer thường kết hợp worker pool — <strong>nhưng tốn thêm chi phí</strong> (nhiều I/O broker, đĩa, rebalance hoặc phải tự quản lý thứ tự và commit offset). Apache Flink đọc đúng <code>4</code> partition đó rồi bung trực tiếp bước tính toán nặng ra <code>12</code> Task Slot (công suất giả định <code>6.000 sự kiện/giây</code>, <code>lagSau10s=0</code>, <code>15 GB/worker</code>). Ngược lại, với LabFlow MVP chỉ <code>20 sự kiện/giây</code> chạy trên VPS 6 GB RAM, dựng cả cụm Flink là tự làm khổ mình vô ích. Ngoài ra, trước khi chốt ksqlDB cho dự án production mới, nhớ kiểm lại tình trạng phát triển, giấy phép Confluent Community License và phiên bản ksqlDB / Flink hiện hành.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Có thật sự cần xử lý liên tục dưới 1 giây không?</div><div class="lz-nsub">Nếu một cron job chạy mỗi 5 phút hoặc truy vấn/Materialized View trên PostgreSQL đã trả lời được bài toán nghiệp vụ, hãy dừng ở đây — đừng thêm động cơ luồng!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ đi Kafka &rarr; Kafka + đội viết Java/Spring?</div><div class="lz-nsub">Chọn <strong>Kafka Streams</strong>: thư viện nhúng gọn trong microservice, không có cụm phụ phải trực ca, mở rộng theo instance app tới giới hạn số partition.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ đi Kafka &rarr; Kafka + đội Node.js/SQL cần dựng bảng tổng hợp nhanh?</div><div class="lz-nsub">Chọn <strong>ksqlDB</strong>: khai báo bằng SQL trên luồng, gọi HTTP Pull Query lấy kết quả ngay hoặc đọc topic đầu ra từ Node.js.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đa nguồn (Kafka + S3/CDC), trạng thái lớn (100 GB+), nạp bù lịch sử, hoặc tách song song khỏi partition?</div><div class="lz-nsub">Nâng cấp lên <strong>Apache Flink</strong> (Flink SQL hoặc DataStream API) kèm Checkpoint và Savepoint lưu trên kho đối tượng bền vững.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chưa có đội nền tảng/SRE chuyên trực cụm Flink?</div><div class="lz-nsub">Cân nhắc dịch vụ quản lý sẵn (Confluent Cloud for Flink, AWS Managed Service for Apache Flink — xem thêm ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Bài 9.4</a>) trước khi tự dựng cụm.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn công nghệ để làm đẹp CV (Resume-Driven Development).</strong> Dựng cả cụm Apache Flink (JobManager + TaskManagers + RocksDB + bucket S3 lưu checkpoint + giám sát Prometheus) chỉ để đếm 20 lượt đặt phòng/giây trên đồ án sinh viên hoặc VPS 6 GB sẽ nuốt sạch RAM, làm chậm mọi đợt deploy, và mở ra hàng loạt lỗi mới (checkpoint timeout, lệch Savepoint khi sửa SQL, dừng rác JVM). Hãy chọn lớp công nghệ gọn nhất hợp với tải hiện tại, đồng thời giữ schema topic Kafka sạch sẽ (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) để sau này tải lớn thật thì cắm Flink vào vẫn trơn tru.</p></div>

<h3>5. Cú pháp ksqlDB SQL, Apache Flink SQL và cách backend Node.js giao tiếp thực tế</h3>
<p><em>(Bốn đoạn mã/SQL thật dưới đây không chạy trong bài — cần broker Kafka thật dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> kèm máy chủ ksqlDB hoặc cụm Apache Flink ở máy bạn; hành vi tương đương của Push/Pull Query, Watermark và Checkpoint đã chạy thật ở Mô phỏng 1 và 2 phía trên.)</em></p>

<h4>A. ksqlDB SQL: khai báo Stream, bảng cửa sổ vật hoá (Materialized Table), Push Query và Pull Query</h4>
<pre><code class="language-sql"><span class="tok-comment">-- 1. Bắt buộc đặt earliest nếu muốn đọc cả bản ghi lịch sử khi khởi tạo bảng mới</span>
SET 'auto.offset.reset' = 'earliest';

<span class="tok-comment">-- 2. Khai báo lược đồ Stream phủ lên topic Kafka có sẵn</span>
CREATE STREAM labflow_checkins (
  room_id VARCHAR KEY,
  student_id VARCHAR,
  event_ts BIGINT
) WITH (
  KAFKA_TOPIC = 'labflow.checkins.v1',
  VALUE_FORMAT = 'JSON',
  TIMESTAMP = 'event_ts'
);

<span class="tok-comment">-- 3. Persistent Query: Bảng tổng hợp cửa sổ Tumbling 1 phút (chạy ngầm 24/7 trên Kafka Streams)</span>
CREATE TABLE room_checkins_per_min AS
  SELECT
    room_id,
    WINDOWSTART AS win_start,
    WINDOWEND AS win_end,
    COUNT(*) AS checkin_count
  FROM labflow_checkins
  WINDOW TUMBLING (SIZE 1 MINUTE, GRACE PERIOD 10 SECONDS)
  GROUP BY room_id
  EMIT CHANGES;

<span class="tok-comment">-- 4. Push Query (mở liên tục đẩy thay đổi) vs Pull Query (tra theo khoá trong vài ms; quét dải O(số cửa sổ của khoá))</span>
SELECT room_id, checkin_count FROM room_checkins_per_min EMIT CHANGES;
SELECT room_id, win_start, checkin_count FROM room_checkins_per_min WHERE room_id = 'LAB-A101';

<span class="tok-comment">-- 5. Ví dụ EMIT FINAL: chỉ phát đúng một dòng chốt cuối cho mỗi khoá sau khi hết cửa sổ + grace period</span>
CREATE TABLE room_checkins_final AS
  SELECT
    room_id,
    WINDOWSTART AS win_start,
    WINDOWEND AS win_end,
    COUNT(*) AS final_count
  FROM labflow_checkins
  WINDOW TUMBLING (SIZE 1 MINUTE, GRACE PERIOD 10 SECONDS)
  GROUP BY room_id
  EMIT FINAL;</code></pre>
<p><em>Lưu ý về <code>EMIT FINAL</code>:</em> khác với <code>EMIT CHANGES</code>, <code>EMIT FINAL</code> chỉ được hỗ trợ cho một số dạng truy vấn gom nhóm theo cửa sổ cụ thể (thường là <code>TUMBLING</code>/<code>HOPPING</code> có <code>GRACE PERIOD</code>) và có thể phụ thuộc cấu hình máy chủ như <code>ksql.suppress.enabled</code> tuỳ phiên bản ksqlDB — hãy đối chiếu trực tiếp <code>docs.ksqldb.io</code> theo đúng phiên bản bạn đang cài.</p>

<h4>B. Apache Flink SQL: nguồn Kafka có Event-Time Watermark + cửa sổ Tumbling TVF + cấu hình Checkpoint</h4>
<pre><code class="language-sql"><span class="tok-comment">-- 1. Bật Checkpoint bền vững lên S3 mỗi 30 giây (EXACTLY_ONCE cho trạng thái bên trong Flink)</span>
SET 'execution.checkpointing.interval' = '30s';
SET 'execution.checkpointing.mode' = 'EXACTLY_ONCE';
SET 'state.checkpoints.dir' = 's3://labflow-flink-checkpoints/room-metrics';
SET 'table.exec.source.idle-timeout' = '15s';  <span class="tok-comment">-- tránh partition vắng khách làm đóng băng Watermark!</span>

<span class="tok-comment">-- 2. Khai báo bảng nguồn Kafka với Watermark cho phép lệch thứ tự 10 giây</span>
CREATE TABLE labflow_checkins_src (
  room_id STRING,
  student_id STRING,
  event_time TIMESTAMP_LTZ(3),
  WATERMARK FOR event_time AS event_time - INTERVAL '10' SECOND
) WITH (
  'connector' = 'kafka',
  'topic' = 'labflow.checkins.v1',
  'properties.bootstrap.servers' = 'kafka:9092',
  'properties.group.id' = 'flink-room-metrics',
  'scan.startup.mode' = 'earliest-offset',
  'format' = 'json'
);

<span class="tok-comment">-- 3. Khai báo bảng đích (mặc định sink.delivery-guarantee = 'at-least-once')</span>
CREATE TABLE room_metrics_sink (
  room_id STRING,
  window_start TIMESTAMP(3),
  window_end TIMESTAMP(3),
  checkin_count BIGINT
) WITH (
  'connector' = 'kafka',
  'topic' = 'labflow.room.metrics.v1',
  'properties.bootstrap.servers' = 'kafka:9092',
  'format' = 'json'
  <span class="tok-comment">-- Muốn exactly-once đầu-cuối vào Kafka, bật sink giao dịch:</span>
  <span class="tok-comment">-- 'sink.delivery-guarantee' = 'exactly-once',</span>
  <span class="tok-comment">-- 'sink.transactional-id-prefix' = 'room-metrics-tx'</span>
);

<span class="tok-comment">-- 4. Gom nhóm cửa sổ Tumbling liên tục bằng cú pháp Window TVF của Flink SQL</span>
INSERT INTO room_metrics_sink
SELECT
  room_id,
  window_start,
  window_end,
  COUNT(*) AS checkin_count
FROM TABLE(
  TUMBLE(TABLE labflow_checkins_src, DESCRIPTOR(event_time), INTERVAL '1' MINUTE)
)
GROUP BY room_id, window_start, window_end;</code></pre>

<div class="callout warn">
  <p><strong>Hai điểm sống còn của Flink SQL phải nắm chắc trước khi lên production:</strong></p>
  <ul>
    <li><strong>Exactly-once bên trong Flink vs đầu-cuối:</strong> Dòng <code>execution.checkpointing.mode = 'EXACTLY_ONCE'</code> chỉ bảo đảm trạng thái <em>bên trong Flink</em>. Vì bảng đích Kafka ở trên dùng mặc định <code>'sink.delivery-guarantee' = 'at-least-once'</code>, sau khi phục hồi Flink vẫn có thể ghi trùng ra Kafka. Muốn exactly-once đầu-cuối vào Kafka, bạn cần sink giao dịch (<code>'sink.delivery-guarantee' = 'exactly-once'</code> kèm <code>'sink.transactional-id-prefix'</code>) <em>và</em> consumer đọc đích đặt <code>isolation.level = 'read_committed'</code>. Còn mọi tác dụng phụ ngoài Kafka (ghi CSDL thường, gửi email, gọi webhook) đều <strong>không</strong> được bao trùm — vẫn phải thiết kế đích idempotent hoặc dùng mẫu Outbox.</li>
    <li><strong>Bản ghi trễ trong Flink SQL vs DataStream API (<code>allowedLateness</code> &amp; Side Output):</strong> Flink SQL <strong>không có Side Output</strong> — trong câu <code>TUMBLE</code> TVF ở trên, mọi bản ghi tới sau khi watermark vượt <code>window_end</code> đều bị <strong>vứt lặng lẽ</strong>. Nếu cần đối soát dữ liệu trễ, hãy dùng <strong>DataStream API</strong>: <code>allowedLateness</code> giữ trạng thái cửa sổ mở thêm một khoảng thời gian sau <code>window_end</code> để cập nhật và phát lại kết quả cho bản ghi trễ, còn <code>.sideOutputLateData(lateTag)</code> rẽ những bản ghi tới quá cả mốc <code>window_end + allowedLateness</code> sang luồng kiểm toán riêng.</li>
  </ul>
</div>

<h4>C. Backend Node.js / TypeScript: gọi Pull Query sang ksqlDB qua HTTP (không cần viết Java)</h4>
<pre><code class="language-typescript"><span class="tok-comment">// Route Express/Node.js tra bảng Materialized Table của ksqlDB qua HTTP Pull Query</span>
<span class="tok-comment">// (Không chạy trong bài — cần máy chủ ksqlDB đang bật tại http://127.0.0.1:8088)</span>
export async function getRoomMinuteStats(roomId: string) {
  <span class="tok-comment">// Luôn kiểm tra chặt định dạng roomId theo danh sách cho phép để chặn SQL injection!</span>
  if (!/^[A-Z0-9-]{3,20}$/.test(roomId)) {
    throw new Error('Invalid roomId');
  }

  const res = await fetch('http://127.0.0.1:8088/query', {
    method: 'POST',
    headers: { 'Content-Type': 'application/vnd.ksql.v1+json; charset=utf-8' },
    body: JSON.stringify({
      ksql: "SELECT room_id, win_start, checkin_count FROM room_checkins_per_min WHERE room_id = '" + roomId + "';",
      streamsProperties: {},
    }),
  });

  if (!res.ok) throw new Error('ksqlDB query failed: HTTP ' + res.status);
  return res.json();
}</code></pre>

<h4>D. Cách phổ biến hơn với Node.js khi đi cùng Apache Flink: đọc từ topic đích hoặc CSDL đích</h4>
<p>Trên production với Apache Flink, backend Node.js hầu như không chọc trực tiếp vào trạng thái RocksDB bên trong Flink. Thay vào đó, Flink đảm nhận phần tính toán cửa sổ nặng hay nối đa nguồn rồi đẩy kết quả gọn gàng ra một đích (topic Kafka đầu ra như <code>labflow.room.metrics.v1</code>, Redis hoặc PostgreSQL), còn API Express/TypeScript của bạn chỉ việc đọc Redis/PostgreSQL hoặc gắn một consumer Kafka nhẹ (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a> — nhớ kiểm hoạt động bảo trì của <code>kafkajs</code> trên GitHub/npm hoặc cân nhắc <code>@confluentinc/kafka-javascript</code>).</p>

<h3>6. "Nếu… thì sao", thực tế từ Cloudflare &amp; cuongthai.com, và góc kẻ xấu</h3>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nếu 1?</span><span class="lz-t">Bạn đóng cửa sổ terminal ksqlDB sau khi chạy <code>SELECT ... EMIT CHANGES</code>?</span><span class="lz-d">Đó chỉ là Push Query tạm thời — nó dừng ngay và chẳng lưu lại gì cả. Muốn chạy bền vững 24/7 trên production phải viết <code>CREATE TABLE/STREAM ... AS SELECT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 2?</span><span class="lz-t">Một partition Kafka trong job Apache Flink không có sự kiện nào tới?</span><span class="lz-d">Vì Watermark ở phép toán phía sau lấy giá trị nhỏ nhất (<code>min()</code>) của tất cả nhánh đầu vào, một partition rảnh rỗi sẽ kéo tụt Watermark chung đứng im và làm kẹt mọi cửa sổ! Cách sửa: bật <code>table.exec.source.idle-timeout</code> (hoặc <code>withIdleness()</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 3?</span><span class="lz-t">Đội producer tự ý đổi tên trường JSON/Avro khi truy vấn SQL đang chạy?</span><span class="lz-d">Thay đổi phá tương thích làm lỗi giải mã hàng loạt trên cả ksqlDB lẫn Flink. Bắt buộc áp chế độ tương thích <code>BACKWARD</code> trên Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) trước khi mở topic cho các đội dùng SQL.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 4?</span><span class="lz-t">Bạn cần nâng cấp một job Flink có trạng thái mà không mất 24 giờ số liệu đang cộng dồn?</span><span class="lz-d">Tách rõ hai trường hợp: khi <strong>đổi độ song song</strong> hoặc nâng cấp job <strong>DataStream API</strong> có gắn <code>uid()</code> ổn định, tạo <strong>Savepoint</strong>, dừng êm đẹp rồi chạy tiếp. Còn với <strong>Flink SQL</strong>, sửa câu truy vấn thường làm đổi kế hoạch thực thi khiến Savepoint cũ không tương thích — hãy chạy song song Blue-Green hoặc backfill (<code>COMPILE PLAN</code> mới ở mức thử nghiệm).</span></div>
</div>

<h4>Bài học tham chiếu từ vận hành Kafka tại Cloudflare</h4>
<ul>
  <li><strong>Một kiểu Protobuf cho mỗi topic (Cloudflare, 19/07/2022):</strong> Trong bài blog <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (vận hành Kafka từ năm 2014 với 14 cụm và khoảng 330 node), Cloudflare chia sẻ việc họ áp quy tắc <strong>một kiểu thông điệp Protobuf cho mỗi topic</strong> trên cụm Messagebus. <em>Suy ra cho SQL trên luồng &amp; Flink (ý của bài, hai bài blog Cloudflare không nhắc tới ksqlDB hay Flink SQL):</em> bất kỳ đội nào muốn đặt tầng SQL lên Kafka cũng cần kỷ luật lược đồ tương tự, vì bộ giải mã SQL sẽ gãy ngay nếu một topic trộn lẫn nhiều định dạng JSON tự phát.</li>
  <li><strong>Giám sát tiến độ offset/lag thay cho kiểm sống ngây thơ (Cloudflare, 24/01/2023):</strong> Trong bài <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare cho biết kiểm tra sống (liveness) kiểu cũ chỉ nhìn kết nối tới broker đã bỏ sót consumer bị kẹt trên Kubernetes, nên họ đổi sang theo dõi tiến triển offset/lag. <em>Suy ra cho SQL trên luồng &amp; Flink (nhận định của bài, không phải nội dung blog Cloudflare):</em> tinh thần tương tự áp dụng khi vận hành ksqlDB và Flink — Web UI của JobManager trả HTTP 200 chẳng bảo đảm gì nếu Checkpoint liên tục quá giờ hoặc Watermark đã đứng im!</li>
</ul>

<div class="note-ct"><p><strong>Góc nhìn thực tế từ chính <code>cuongthai.com</code>:</strong> Hãy nhớ <code>cuongthai.com</code> chạy toàn bộ hệ thống thật (Next.js, Express + TypeScript, PostgreSQL, Redis sau Cloudflare và nginx) trên <strong>đúng một VPS 6 GB RAM</strong> — nơi từng bị hệ điều hành giết OOM (<code>exit 137</code>) khi build Docker song song và gặp sự cố đầy đĩa ngày <strong>18/08/2026</strong> khi dung lượng trống tụt còn 1,8 GB (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>). Nếu cố nhồi thêm một máy chủ ksqlDB riêng hay cụm Apache Flink (JobManager + TaskManagers + JVM heap + RocksDB) vào con VPS 6 GB đó, PostgreSQL và Next.js sẽ chết ngạt ngay lập tức! Ở quy mô của <code>cuongthai.com</code> hay đồ án LabFlow, truy vấn PostgreSQL và Materialized View (<a href="/courses/postgresql/learn?lessonSlug=postgresql-12-4-materialized-view">PostgreSQL 12.4</a>) vừa rẻ vừa bền hơn gấp nhiều lần. Ngoài ra hãy nhớ sự cố hay gặp (khi chạy dev/test nhầm khoá production làm rác bucket R2 và gửi nhầm email thật): tuyệt đối không bao giờ chĩa phiên CLI ksqlDB/Flink SQL tự do vào cụm Kafka production khi chưa có phân quyền ACL chỉ-đọc và hộp cát cách ly!</p></div>

<div class="callout danger"><p><strong>Góc kẻ xấu (hai kịch bản giả định — không gán cho công ty có tên):</strong></p>
<ol>
  <li><strong>Lộ cổng REST API của ksqlDB &amp; tấn công cạn tài nguyên bằng SQL (kèm SQL Injection trên Pull Query):</strong> ksqlDB mở cổng HTTP REST (mặc định 8088). Nếu để lộ trong mạng nội bộ không xác thực/TLS/ACL — hoặc backend Node.js ghép thẳng chuỗi người dùng nhập vào câu Pull Query — kẻ xấu có thể đọc trộm dữ liệu theo khoá hoặc gửi hàng loạt câu <code>CREATE TABLE ... AS SELECT</code> nối luồng không giới hạn, đẻ ra hàng chục topology Kafka Streams nuốt cạn CPU, đĩa RocksDB và băng thông broker. <em>Cách phòng:</em> không bao giờ mở cổng 8088 ra ngoài; bật TLS + xác thực + ACL Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), chạy ksqlDB production ở chế độ không giao diện tương tác (headless mode), và kiểm chặt dữ liệu đầu vào ở cửa API (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2</a>).</li>
  <li><strong>Lộ giao diện JobManager của Flink cho phép tải tệp JAR thực thi mã từ xa (RCE) &amp; làm nghẽn Checkpoint:</strong> Giao diện REST/Web UI của Flink JobManager (mặc định cổng 8081) có chức năng nộp tệp JAR để chạy job. Nếu cấu hình hở mạng không cách ly và không bật xác thực/mTLS, kẻ tấn công có thể tải lên một JAR độc hại để thực thi mã tuỳ ý ngay bên trong các pod TaskManager (mẫu lỗ hổng cấu hình sai kinh điển trên đám mây, mô tả ở mức nguyên lý chung không nêu tên nạn nhân). Ngoài ra, bơm dồn dập khoá lệch (hot key) có thể gây áp lực ngược (backpressure) làm rào chắn Checkpoint bị kẹt tới lúc quá giờ liên tiếp. <em>Cách phòng:</em> đặt <code>web.submit.enable: false</code> để tắt nộp JAR qua web, bật mTLS cho REST (<code>security.ssl.rest.*</code>), đặt cổng 8081 sau mạng riêng hoặc reverse proxy có xác thực (lưu ý: bản thân Flink không có RBAC — RBAC nằm ở tầng Kubernetes hoặc proxy phía trước), và đặt cảnh báo ngay khi checkpoint thất bại liên tiếp. (Còn <strong>Application Mode</strong> chỉ là cách triển khai tách cụm theo từng job để cô lập phạm vi ảnh hưởng, không phải công tắc tắt upload JAR.)</li>
</ol></div>

<h3>Ở công ty làm thế nào</h3>
<ol>
  <li><strong>SQL trên luồng là mã nguồn quản lý bằng Git, không gõ tay trên production:</strong> Truy vấn ksqlDB trên production được triển khai từ tệp SQL có review PR (chế độ headless hoặc chạy qua CI/CD), còn job Flink đóng gói thành sản phẩm bất biến chạy theo Application Mode (trên Kubernetes thường đi kèm StatefulSet hoặc Flink Kubernetes Operator — khái niệm StatefulSet sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">Kubernetes 5.2</a>).</li>
  <li><strong>Đặt Schema Registry làm cửa gác trước khi cho dùng SQL:</strong> Công ty áp chuẩn Avro/Protobuf cùng chế độ tương thích <code>BACKWARD</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) để một thay đổi JSON tuỳ tiện không đánh sập dây chuyền SQL của đội dữ liệu.</li>
  <li><strong>Lưu Checkpoint lên kho bền vững + diễn tập khôi phục Savepoint định kỳ:</strong> Cụm Flink lưu RocksDB checkpoint tăng dần lên S3/GCS/R2 kèm chính sách dọn bản cũ, và đội vận hành luôn diễn tập nâng cấp từ Savepoint ở môi trường staging trước khi chạm vào production.</li>
  <li><strong>Giám sát chỉ số riêng của động cơ luồng:</strong> Ngoài consumer lag của Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>), đội SRE cảnh báo trên <em>thời gian hoàn tất / số lần lỗi Checkpoint</em>, <em>tỉ lệ Backpressure</em> và <em>độ trễ Watermark</em>.</li>
  <li><strong>Thuê dịch vụ quản lý sẵn khi chưa có đội SRE nền tảng:</strong> Tự vận hành cụm Flink hay ksqlDB chịu lỗi cao tốn rất nhiều công trực ca; nhiều công ty chọn dịch vụ thuê (Confluent Cloud for Flink / ksqlDB, AWS Managed Service for Apache Flink — xem ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">Bài 9.4</a>) để kỹ sư tập trung viết nghiệp vụ thay vì canh bộ nhớ JVM.</li>
  <li><strong>Phân rõ chủ sở hữu giữa đội Backend và đội Data Platform:</strong> Đội Backend (<a href="/roadmap/backend">lộ trình Backend</a>) sở hữu consumer gọn hoặc Kafka Streams nhúng trong microservice; đội Data Engineering (<a href="/roadmap/data-engineer">lộ trình Data Engineer</a>) vận hành cụm Flink dùng chung đẩy dữ liệu sang kho phân tích.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher:</strong> <em>SQL trên luồng trong ksqlDB khác gì SQL thường trên PostgreSQL? Phân biệt Push Query và Pull Query.</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> SQL trên PostgreSQL truy vấn bảng hữu hạn nằm yên trên đĩa và trả kết quả một lần. SQL trên luồng chạy liên tục trên các topic Kafka vô tận. <strong>Push Query</strong> (<code>EMIT CHANGES</code>) giữ kết nối mở và đẩy liên tục từng bản cập nhật mới khi sự kiện tới, còn <strong>Pull Query</strong> tra nhanh một lần theo khoá trên bảng tổng hợp vật hoá (Materialized Table lưu trong RocksDB) và trả kết quả ngay lập tức.</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>Nếu bạn gõ một Push Query trong CLI rồi tắt terminal thì chuyện gì xảy ra?</em> (Đó chỉ là truy vấn tạm thời nên sẽ dừng ngay; chỉ <code>CREATE TABLE/STREAM ... AS SELECT</code> mới tạo Persistent Query chạy bền vững.)</li>
      <li><strong>Lỗi hay gặp:</strong> Tưởng ksqlDB thay thế được PostgreSQL làm cơ sở dữ liệu giao dịch OLTP đa bảng có giao dịch ACID tuỳ ý.</li>
    </ul>
  </li>
  <li><strong>Junior (0–1 năm):</strong> <em>Bên dưới ksqlDB chạy động cơ gì — và vì sao một đội viết Node.js lại cân nhắc dùng ksqlDB dù đã biết có Kafka Streams?</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> ksqlDB biên dịch câu SQL thành topology <strong>Kafka Streams</strong> chạy bên trong ksqlDB Server (dùng RocksDB State Store và changelog topic của Kafka). Vì Kafka Streams chỉ có cho JVM, đội Node.js/TypeScript có thể dùng ksqlDB để viết cửa sổ thời gian và bảng vật hoá hoàn toàn bằng SQL, rồi tra cứu qua HTTP Pull Query hoặc đọc topic đầu ra từ Node.js mà không cần thêm microservice Java.</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>Vì sao bảng vật hoá vừa tạo trong ksqlDB lại bị thiếu sạch dữ liệu đã ghi từ hôm qua?</em> (Do <code>auto.offset.reset</code> mặc định là <code>latest</code>; phải đặt rõ <code>'earliest'</code> trước khi tạo bảng nếu cần đọc lại lịch sử.)</li>
      <li><strong>Lỗi hay gặp:</strong> Tưởng ksqlDB phá được giới hạn chỉ-đọc-Kafka hay giới hạn song song theo số partition của Kafka Streams.</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 năm):</strong> <em>Khi nào chọn Kafka Streams, khi nào chọn ksqlDB, và những dấu hiệu cụ thể nào cho thấy đã tới lúc nâng cấp lên Apache Flink?</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> Chọn <strong>Kafka Streams</strong> khi đội viết microservice Java/Spring xử lý Kafka &rarr; Kafka và muốn 0 cụm phụ để vận hành. Chọn <strong>ksqlDB</strong> khi đội mạnh SQL (hoặc dùng Node.js/Python) cần dựng bảng tổng hợp nhanh trên Kafka ở tải vừa. Chuyển lên <strong>Apache Flink</strong> khi chạm rõ các ngưỡng: (1) cần đa nguồn/đa đích ngoài Kafka (nối Kafka + CDC + S3/Iceberg), (2) cần hợp nhất nạp bù lịch sử lô (batch backfill) với luồng trực tiếp trên cùng câu truy vấn, (3) trạng thái rất lớn (hàng trăm GB–TB) cần Checkpoint bền vững lên S3 và Savepoint khi nâng cấp, hoặc (4) tác vụ tính toán nặng cần tách độ song song khỏi số partition Kafka.</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>Nếu Flink mạnh nhất, sao không dùng Flink cho mọi dự án ngay từ ngày đầu?</em> (Vì Flink kéo theo chi phí vận hành cả một cụm phân tán JobManager/TaskManagers, kho checkpoint, quy trình Savepoint khi nâng cấp — quá cồng kềnh cho bài toán nhỏ.)</li>
      <li><strong>Lỗi hay gặp:</strong> Nói chung chung "Flink nhanh hơn nên cứ chọn Flink" mà không nhắc chi phí vận hành cụm hay sự khác nhau giữa song song khoá theo partition vs tách rời.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ năm):</strong> <em>Trình bày cách Apache Flink phục hồi trạng thái chịu lỗi bằng Checkpoint Barrier, phân biệt Checkpoint với Savepoint, và giải thích vì sao một partition Kafka vắng khách lại làm treo cửa sổ thời gian trong Flink.</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> JobManager của Flink định kỳ chèn các Checkpoint Barrier (lấy cảm hứng từ thuật toán Chandy-Lamport) vào luồng dữ liệu. Các phép toán căn hàng rào chắn giữa các nhánh đầu vào rồi ghi bất đồng bộ ảnh chụp RocksDB cùng offset Kafka lên kho lưu bền vững (S3/HDFS); khi sập, Flink tua ngược đồng bộ cả offset nguồn và trạng thái để khôi phục nhất quán. <strong>Checkpoint</strong> là ảnh chụp tự động, gọn nhẹ, tăng dần do Flink tự quản lý để chống sập; còn <strong>Savepoint</strong> do người vận hành chủ động tạo, tự đầy đủ, dùng cho đổi độ song song (rescale), di chuyển cụm hoặc nâng cấp mã <strong>DataStream API</strong> có <code>uid()</code> ổn định (với Flink SQL, đổi câu truy vấn thường làm đổi kế hoạch thực thi nên hay chạy song song Blue-Green hoặc backfill; <code>COMPILE PLAN</code> mới ở mức thử nghiệm). Cuối cùng, vì Watermark của phép toán phía sau là giá trị nhỏ nhất trên mọi nhánh nguồn, một partition không có sự kiện nào giữ watermark ở âm vô cùng, làm đóng băng mọi cửa sổ phía sau trừ khi bạn cấu hình thời gian chờ rảnh (<code>table.exec.source.idle-timeout</code> / <code>withIdleness()</code>).</li>
      <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>Chuyện gì xảy ra với Checkpoint Barrier căn hàng khi đích ghi CSDL phía sau bị chậm?</em> (Áp lực ngược làm rào chắn bị kẹt sau hàng đợi bản ghi, kéo dài thời gian checkpoint tới khi timeout — xử lý bằng cách gỡ nút thắt ở đích hoặc bật unaligned checkpoint.)</li>
      <li><strong>Lỗi hay gặp:</strong> Đánh đồng Checkpoint với Savepoint, hoặc nói Flink luôn vứt mất dữ liệu trễ mà không nhắc Side Output và allowed lateness.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Đổi ksqlDB từ <code>EMIT CHANGES</code> ồn ào sang <code>EMIT FINAL</code> gọn gàng:</strong> Chạy lại Mô phỏng 1 với <code>EMIT_MODE=final</code>:
      <pre><code class="language-bash">EMIT_MODE=final node chay/kafka-8-3-ksqldb-flink/01-mo-phong-streaming-sql-push-pull.mjs</code></pre>
      Kiểm chứng rằng số dòng Push Query giảm từ <code>8</code> dòng lẻ xuống đúng <strong><code>2</code></strong> dòng chốt cuối (<code>LAB-A101 [10:00:00..10:01:00) finalCount=5</code> và <code>LAB-B202 [10:00:00..10:01:00) finalCount=2</code>), trong khi Pull Query theo khoá vẫn lập tức thấy <code>LAB-A101 [10:01] -&gt; 1</code>!</li>
    <li><strong>Thử làm gãy Watermark của Flink bằng ngưỡng lệch bằng 0:</strong> Chạy lại Mô phỏng 2 với <code>OUT_OF_ORDERNESS_SEC=0</code>:
      <pre><code class="language-bash">OUT_OF_ORDERNESS_SEC=0 node chay/kafka-8-3-ksqldb-flink/02-mo-phong-flink-checkpoint-watermark.mjs</code></pre>
      Xác nhận cửa sổ <code>LAB-A101@10:00:00</code> tụt từ <code>4</code> xuống <strong><code>3</code></strong>, <code>Side Output (late-events)</code> tăng từ <code>1</code> lên <strong><code>2 bản ghi</code></strong> (<code>seq#7@10:00:52, seq#9@10:00:40</code>), và <code>Watermark cuối cùng</code> nhảy lên <strong><code>10:01:22</code></strong> — chứng minh vì sao cần đặt độ chịu lệch thứ tự hợp lý (và Side Output cứu dữ liệu trễ khỏi bị mất lặng lẽ).</li>
    <li><strong>Đảo ngược cuộc đua tải bằng cách tăng partition nguồn vs cấp thiếu slot Flink:</strong> Chạy lại Mô phỏng 3 với <code>SOURCE_PARTITIONS=12</code> và <code>FLINK_SLOTS=4</code>:
      <pre><code class="language-bash">SOURCE_PARTITIONS=12 FLINK_SLOTS=4 node chay/kafka-8-3-ksqldb-flink/03-mo-phong-chon-dong-co-tai.mjs</code></pre>
      Kiểm chứng kết quả đảo ngược hoàn toàn: Kafka Streams / ksqlDB vọt lên <code>workerHoạtĐộng=12 | thôngLượngTốiĐa=6000 ev/s | lagSau10s=0 | state/worker=15 GB</code>, còn Flink cấp thiếu slot tụt xuống <code>workerHoạtĐộng=4 | lagSau10s=20000 | state/worker=45 GB</code> — chứng minh Flink không có phép màu; nó chỉ thắng khi bạn thật sự cấp đủ Task Slot tách rời!</li>
    <li><strong>Bài tập chọn kiến trúc (giấy bút):</strong> Chọn một trong bốn phương án (Consumer thường + PostgreSQL, Kafka Streams, ksqlDB, Apache Flink) cho từng tình huống sau và viết 2 câu giải thích: (a) Đồ án tốt nghiệp LabFlow chạy trên một VPS 6 GB cần hiện số người đang ở trong phòng lab lên Next.js (~15 sự kiện/giây); (b) Một microservice thanh toán Java/Spring Boot làm giàu giao dịch Kafka với bảng hạng tài khoản 2 GB (3.000 sự kiện/giây, chỉ Kafka &rarr; Kafka); (c) Sàn thương mại điện tử toàn quốc nối luồng click từ Kafka, đơn hàng từ Debezium CDC và 180 ngày tệp Parquet lịch sử trên S3 để chấm điểm gian lận trực tiếp. <em>(Tự kiểm: (a) Consumer Node/Express + PostgreSQL/Redis — 0 chi phí cụm phụ; (b) Kafka Streams nhúng trong Spring Boot — gọn, đúng JVM và Kafka &rarr; Kafka; (c) Apache Flink — đa nguồn, trạng thái lớn, hợp nhất nạp bù lô + luồng trực tiếp.)</em></li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba lệnh biến thể ra khớp đúng các con số trên (<code>2</code> dòng push cuối; <code>count=3 / 2 bản ghi trễ / Watermark 10:01:22</code>; <code>Kafka Streams lag=0 vs Flink lag=20000</code>), và bạn tự nêu được không cần nhìn bài 4 dấu hiệu cụ thể để nâng cấp từ Kafka Streams/ksqlDB lên Apache Flink.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Streaming SQL (SQL trên luồng)</span><span class="v">Ngôn ngữ SQL chạy liên tục trên dòng sự kiện vô tận thay vì chạy một lần trên bảng dữ liệu tĩnh.</span></div>
  <div class="kv"><span class="k">ksqlDB (Động cơ SQL cho Kafka)</span><span class="v">Hệ quản trị SQL xử lý luồng xây trên nền Kafka Streams, biên dịch câu lệnh SQL thành topology Kafka Streams.</span></div>
  <div class="kv"><span class="k">Push Query (Truy vấn đẩy liên tục)</span><span class="v">Truy vấn giữ kết nối mở (<code>EMIT CHANGES</code>) để đẩy liên tục từng bản cập nhật mới mỗi khi có sự kiện tới.</span></div>
  <div class="kv"><span class="k">Pull Query (Truy vấn kéo tức thì)</span><span class="v">Truy vấn tra nhanh một lần theo khoá trên bảng tổng hợp vật hoá (Materialized Table) của ksqlDB rồi trả kết quả ngay.</span></div>
  <div class="kv"><span class="k">Apache Flink (Động cơ luồng &amp; lô phân tán)</span><span class="v">Cụm xử lý độc lập hỗ trợ trạng thái khổng lồ, đa nguồn/đa đích và tách độ song song khỏi số partition Kafka.</span></div>
  <div class="kv"><span class="k">Watermark (Dấu mốc thời gian sự kiện)</span><span class="v">Dấu mốc chảy tường minh qua các phép toán Flink báo hiệu không còn mong đợi sự kiện cũ hơn cho các cửa sổ trước đó.</span></div>
  <div class="kv"><span class="k">Checkpoint vs Savepoint (Điểm kiểm tra vs Điểm lưu chủ động)</span><span class="v">Checkpoint là ảnh chụp tự động để phục hồi sau sập; Savepoint là ảnh chụp tạo bằng tay để nâng cấp mã hoặc đổi độ song song.</span></div>
  <div class="kv"><span class="k">Side Output (Luồng rẽ nhánh phụ)</span><span class="v">Đường ra phụ trong Flink dùng để gom các bản ghi đến quá trễ hoặc bất thường thay vì lặng lẽ vứt bỏ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>ksqlDB là tầng SQL đặt trên Kafka Streams:</strong> giúp đội Node.js, Python và phân tích dữ liệu dựng cửa sổ thời gian và Materialized Table không cần viết Java — nhưng vẫn mang giới hạn chỉ-Kafka và trần song song theo số partition của Kafka Streams.</li>
  <li><strong>Phân biệt Push vs Pull và Persistent Query:</strong> luôn dùng <code>CREATE TABLE/STREAM ... AS SELECT</code> cho truy vấn chạy 24/7, đặt rõ <code>auto.offset.reset = 'earliest'</code> khi cần lịch sử, và dùng <code>EMIT FINAL</code> để tránh spam cảnh báo.</li>
  <li><strong>Apache Flink là nhà máy xử lý phân tán độc lập:</strong> tách ô chạy tính toán (Task Slots) khỏi số partition Kafka, hợp nhất nạp bù lô với luồng trực tiếp, nối đa nguồn/đa đích và gánh trạng thái hàng trăm GB–TB nhờ Checkpoint lưu trên S3.</li>
  <li><strong>Checkpoint, Savepoint, Watermark và Side Output bảo vệ tính đúng đắn:</strong> không bao giờ chạy Flink có trạng thái mà tắt checkpoint từ xa, đặt <code>idle-timeout</code> chống partition vắng làm treo Watermark, và rẽ bản ghi trễ sang Side Output.</li>
  <li><strong>Chọn đúng cỡ công cụ cho đúng tải:</strong> hệ nhỏ như LabFlow hay VPS 6 GB của <code>cuongthai.com</code> chỉ cần PostgreSQL/consumer thường; microservice Kafka &rarr; Kafka chọn Kafka Streams/ksqlDB; chỉ dựng Flink khi tải, trạng thái hoặc bài toán đa nguồn thật sự xứng đáng với chi phí vận hành cụm.</li>
  <li><strong>Bài tiếp theo (<a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Bài 8.4</a>):</strong> khám phá Event Sourcing và CQRS đòi hỏi gì ở Kafka — và vì sao chỉ riêng Kafka chưa phải là kho sự kiện hoàn chỉnh!</li>
</ul>

<a class="link-card" href="https://docs.ksqldb.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức ksqlDB</span><span class="lc-sub">Tham chiếu đầy đủ về Stream, Table, Push Query, Pull Query, HTTP REST API và chế độ triển khai production.</span></span>
</a>
<a class="link-card" href="https://flink.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🐿️</span>
  <span class="lc-body"><span class="lc-title">Trang chủ &amp; tài liệu chính thức Apache Flink</span><span class="lc-sub">Tài liệu chuẩn về Flink SQL, DataStream API, Watermark, Side Output, Checkpoint, Savepoint và vận hành trên Kubernetes.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka Streams</span><span class="lc-sub">Tài liệu gốc của thư viện xử lý luồng nhúng đứng ngay bên dưới ksqlDB, giúp đối chiếu trực tiếp ưu nhược điểm kiến trúc.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Hướng dẫn Streaming SQL &amp; Apache Flink</span><span class="lc-sub">Các mẫu SQL xử lý luồng và bài so sánh kiến trúc giữa Kafka Streams, ksqlDB và Apache Flink.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare (2022) — Xử lý 1 nghìn tỉ tin nhắn với Kafka</span><span class="lc-sub">Bài học vận hành thực tế 14 cụm (~330 node) và kỷ luật một kiểu thông điệp Protobuf cho mỗi topic trên Messagebus.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare (2023) — Tự khởi động lại thông minh cho consumer Kafka kẹt</span><span class="lc-sub">Vì sao giám sát tiến độ offset/lag phát hiện được dây chuyền xử lý luồng bị treo mà kiểm tra kết nối thông thường bỏ sót.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.4 — What event sourcing and CQRS ask of Kafka (patterns → Software Architecture)|||8.4 — Event sourcing và CQRS đòi hỏi gì ở Kafka (mẫu thiết kế → khoá Software Architecture)",
      slug: "kafka-8-4-event-sourcing",
      type: "LESSON",
      isFreePreview: true,
      description: "Tách rạch ròi vai trò của Apache Kafka trong Event Sourcing và CQRS: retention vô hạn vs compaction, dựng Read Model bằng KTable, và 4 giới hạn khiến Kafka không thay thế được Event Store có khoá lạc quan theo thực thể.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.4 · Stream processing</span>
<h2>What Event Sourcing and CQRS actually ask of Kafka — and where Kafka stops</h2>
<p class="lead">Because Apache Kafka stores an immutable, append-only log of events, teams routinely jump to a tempting conclusion: <em>"Great! Let's replace PostgreSQL with Kafka as our Event Store, turn on Event Sourcing, and run CQRS on top!"</em> In production, that shortcut breaks fast. This lesson separates what Kafka does brilliantly for <strong>Event Sourcing</strong> and <strong>CQRS</strong> (distributing domain events, keeping infinite logs or compacted snapshots, and building fast, rebuildable <strong>Read Models</strong> with <code>KTable</code>) from what Kafka <em>cannot</em> do on its own — especially <strong>per-entity optimistic concurrency control (OCC)</strong> — and shows the hybrid architecture used on real backend systems.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Software Architecture 4.3 — Event-Driven Architecture as a Style</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4 — Row Locks, Lost Updates &amp; Deadlocks</a>, and <a href="/courses/nestjs/learn?lessonSlug=nst-6-5-chong-dat-trung">NestJS 6.5 — Preventing Double Bookings with Constraints &amp; Optimistic Locking</a>: you already understand event-driven styles (Broker vs Mediator), why concurrent transactions cause lost updates, and how unique constraints or version columns block double bookings in SQL. <strong>We will not repeat those fundamentals here</strong> — instead, we focus strictly on what Event Sourcing and CQRS demand from Apache Kafka's storage model, retention/compaction, <code>KTable</code> projections, and concurrency limits.</p></div>

<p><em>Scope boundary:</em> designing full domain aggregates, snapshotting strategies, event upcasting, and full CQRS/Event Sourcing architecture patterns will be covered systematically in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Software Architecture 9.4 — CQRS</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-5-event-sourcing">Software Architecture 9.5 — Event Sourcing</a> (and the four meanings of "event-driven" in <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Software Architecture 8.1</a>). Here we examine the <strong>Kafka layer</strong>: what to configure, how to build <code>KTable</code> read models, and why Kafka alone is not a complete Event Store.</p>

<h3>1. Event Sourcing and CQRS in two minutes — and what each pattern asks of Kafka</h3>
<p>Before tuning a single Kafka parameter, separate two patterns that teams constantly mash together:</p>
<ul>
  <li><strong>Event Sourcing (Lưu trữ theo chuỗi sự kiện):</strong> Instead of overwriting a single mutable row (<code>UPDATE wallets SET balance = 200000</code>), you persist every state transition as an immutable fact in order (<code>WalletOpened +500k</code>, <code>DepositHeld -200k</code>, <code>DepositHeld -150k</code>, …). The current state of any entity is calculated by replaying its events from version 1 (or from the latest snapshot).</li>
  <li><strong>CQRS — Command Query Responsibility Segregation (Tách mô hình Ghi và mô hình Đọc):</strong> You separate the <strong>Write Model</strong> (handles commands, validates business invariants like "wallet balance must never go below zero") from one or more <strong>Read Models / Projections</strong> (tables, caches, or search indexes tailored strictly for fast screen queries, updated asynchronously from events).</li>
</ul>

<p><strong>Everyday analogy:</strong> Traditional CRUD is an <strong>erasable whiteboard</strong> showing only the latest lab deposit balance (<code>200,000đ</code>) — when someone asks <em>"why did it drop by 50,000đ last Tuesday?"</em>, the history is gone. <strong>Event Sourcing</strong> is a <strong>bank teller's bound ledger</strong> where every credit and debit line is written in permanent ink and never erased; your balance is simply the sum of all lines. <strong>CQRS</strong> is placing <strong>specialized summary boards</strong> around the building — a quick counter display for the student (<code>KTable</code> / Redis), a monthly accounting sheet for finance (PostgreSQL), and a full-text search kiosk (Elasticsearch) — all updated from the same stream of ledger entries.</p>

<div class="callout warn"><p><strong>You can (and usually should) use CQRS without full Event Sourcing!</strong> On real Node.js and Spring Boot teams, most services keep normal state tables in PostgreSQL (Write Model), emit domain events reliably via Transactional Outbox + Debezium CDC (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>), and use Kafka + <code>KTable</code> / sink consumers to feed fast Read Models. Reach for full Event Sourcing only when strict audit history, time-travel queries, or regulatory traceability justify the extra complexity.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Write Side (Command API)</span><span class="lz-v">Express / Spring Boot API validates commands and enforces per-entity invariants (e.g. balance &gt;= 0) against a real transactional Event Store or state DB with <code>UNIQUE(aggregate_id, version)</code> (or, if avoiding a DB, via a single-writer command processor — see Section 4).</span></div>
  <div class="lz-layer"><span class="lz-k">Outbox + CDC Bridge</span><span class="lz-v">Writes the accepted event and an Outbox row in the same SQL transaction; Debezium streams committed WAL entries into Kafka, eliminating the DB↔Kafka dual-write bug (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>). Delivery to Kafka is still at-least-once (duplicates can occur after connector restarts), so downstream consumers must remain idempotent (see Section 5).</span></div>
  <div class="lz-layer"><span class="lz-k">Kafka Event Backbone</span><span class="lz-v">Distributes ordered per-key domain events (<code>retention.ms=-1</code> if replayable forever, or bounded retention when PostgreSQL holds full history) plus optional compacted Snapshot topics.</span></div>
  <div class="lz-layer"><span class="lz-k">Read Side (CQRS Projections)</span><span class="lz-v">Independent consumer groups — Kafka Streams <code>KTable</code> + RocksDB, Node.js consumers writing PostgreSQL/Redis, or Connect sinks to Elasticsearch (<a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a>) — each rebuildable from offset 0.</span></div>
</div>

<h3>2. Requirement 1: Infinite retention vs the <code>cleanup.policy=compact</code> trap</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>, you learned Kafka's two cleanup policies: <code>delete</code> (default, drops closed segments older than <code>retention.ms=604800000</code> — 7 days) and <code>compact</code> (keeps only the latest record per key). When teams try to store an Event Sourcing log in Kafka, they routinely make one of two catastrophic configuration mistakes:</p>
<ol>
  <li><strong>Mistake A — Turning on <code>cleanup.policy=compact</code> on an Event Log:</strong> All events for student <code>wallet:SV-101</code> share the same partition key (<code>wallet:SV-101</code>) so they stay ordered inside one partition (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>). If you enable <code>compact</code> on that topic, Kafka's <strong>Log Cleaner</strong> (the background broker thread pool that compacts closed segments; see <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>) assumes each new record <em>replaces</em> the previous record for key <code>wallet:SV-101</code>! Compaction runs asynchronously only on closed (non-active) segments and depends on thresholds such as <code>min.cleanable.dirty.ratio</code> (never touching the active segment being written to) — but once older segments roll and get compacted, the Log Cleaner quietly erases <code>WalletOpened (+500k)</code>, <code>DepositHeld (-200k)</code>, <code>DepositRefunded (+200k)</code>, and keeps <strong>only the final delta</strong> (<code>DepositHeld -100k</code>). Even worse, on a compacted topic, publishing a <strong>tombstone</strong> (a record with a key and <code>value=null</code>, covered in <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>) tells the Log Cleaner to delete that key completely after <code>delete.retention.ms</code>. <strong>An Event Log must never contain tombstones</strong> — model entity closure as an explicit domain event (e.g., <code>WalletClosed</code>) instead!</li>
  <li><strong>Mistake B — Leaving the default 7-day retention (<code>retention.ms=604800000</code>):</strong> Everything looks perfect during your 5-day sprint demo. Note an important Kafka storage detail: Kafka deletes data at the <strong>closed log-segment</strong> level, never record by record. The active segment currently being written to is never deleted, and <code>segment.bytes</code> defaults to 1 GiB — so a tiny low-traffic topic like our 8-record demo will not actually lose data right on Day 8. In real production traffic, deletion happens once a segment has rolled (via <code>segment.ms</code> or <code>segment.bytes</code>) <strong>and</strong> every record inside that closed segment has aged past <code>retention.ms</code>. The risk is still completely real — it simply fires when the rolled segment ages out rather than literally on "Day 8" — and once that closed segment containing <code>WalletOpened (+500k)</code> is dropped, any new Read Model built from the topic starts mid-history and produces a completely wrong balance.</li>
</ol>

<p><strong>The clean rule:</strong></p>
<ul>
  <li>An <strong>Event Log topic</strong> (delta facts: <em>"what happened"</em>) that must support full replay requires <code>cleanup.policy=delete</code> with <strong>infinite retention</strong>: <code>retention.ms=-1</code> and <code>retention.bytes=-1</code> (or rely on your primary Event Store database for long-term history and keep bounded retention on Kafka), and must never emit <code>value=null</code> tombstones.</li>
  <li>A <strong>Compacted topic</strong> (<code>cleanup.policy=compact</code>) is ONLY for <strong>state snapshots</strong> (<em>"the full current state of <code>wallet:SV-101</code> at version 4 is 350,000đ, up to partition 0 offset 3"</em>) or <strong>Event-Carried State Transfer (ECST)</strong> — a messaging pattern where each message carries the complete current state of an entity so downstream services can keep a local replica without calling back to the source service — never partial deltas!</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Topic Role</th>
      <th>Message Payload</th>
      <th>Required Kafka Config</th>
      <th>Safe for Event Replay?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Domain Event Log</strong> (<code>labflow.wallet.events</code>)</td>
      <td>Immutable delta facts (<code>WalletOpened</code>, <code>DepositHeld</code>) — no tombstones</td>
      <td><code>cleanup.policy=delete</code>, <code>retention.ms=-1</code>, <code>retention.bytes=-1</code></td>
      <td>Yes — full history preserved forever (watch disk growth / Tiered Storage).</td>
    </tr>
    <tr>
      <td><strong>State Snapshot Topic</strong> (<code>labflow.wallet.snapshots</code>)</td>
      <td>Full state checkpoint including partition &amp; offset (<code>&#123;partition:0, lastIncludedOffset:3, version:4, balance:350000&#125;</code>)</td>
      <td><code>cleanup.policy=compact</code></td>
      <td>Fast bootstrap: load latest snapshot, call <code>seek(partition, lastIncludedOffset + 1)</code>, then scan the <strong>partition tail</strong> and filter by <code>key</code>.</td>
    </tr>
    <tr>
      <td><strong>Mistake: Compacted Delta Log</strong></td>
      <td>Delta facts with <code>key=walletId</code></td>
      <td><code>cleanup.policy=compact</code> (WRONG!)</td>
      <td><strong>NO — destroys prior deltas</strong> (and tombstones wipe the key), corrupting every replay and audit trail.</td>
    </tr>
  </tbody>
</table>

<p>Run Simulation 1 on your machine to see exact balance corruption under both misconfigurations versus the safe infinite-log + compacted-snapshot design. <strong>Important note:</strong> Simulation 1 models compaction and retention <strong>at the record level</strong> (assuming earlier segments have already rolled and been cleaned/deleted) so you can observe the math without generating gigabytes of segment files. Also notice Part C carefully: Kafka cannot <code>seek</code> by entity <code>version</code> — it only seeks by <code>(partition, offset)</code>. Therefore the snapshot stores <code>(partition, lastIncludedOffset)</code>, the consumer calls <code>seek(partition, offset + 1)</code>, and scans the <strong>tail of the entire partition</strong> (including records of other keys like <code>wallet:SV-202</code>) while filtering for <code>wallet:SV-101</code> — which previews Limit 2 in Section 4 (pure Node.js, deterministic run verified on macOS arm64, Node v26.8.1):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-8-4-event-sourcing/01-mo-phong-retention-vs-compaction-es.mjs (record-level replay comparison)</span>
const compactedMap = new Map();
for (const ev of partition0Log) compactedMap.set(ev.key, ev); <span class="tok-comment">// models post-compaction: ONLY latest delta per key survives!</span>
const compactedBalance = replayEvents([...compactedMap.values()].filter((ev) =&gt; ev.key === TARGET_KEY));

const cutoffDay = NOW_DAY - RETENTION_DAYS; <span class="tok-comment">// models rolled closed segments whose records are all older than retention.ms</span>
const retainedBalance = replayEvents(partition0Log.filter((ev) =&gt; ev.day &gt;= cutoffDay &amp;&amp; ev.key === TARGET_KEY));

<span class="tok-comment">// Correct setup: snapshot stores (partition, lastIncludedOffset); consumer seeks to offset+1 and filters the partition tail by key</span>
const snap = snapshotTopic.get(TARGET_KEY);
const seekOffset = snap.lastIncludedOffset + 1;
const partitionTail = partition0Log.filter((ev) =&gt; ev.offset &gt;= seekOffset);
const matchedTailEvents = partitionTail.filter((ev) =&gt; ev.key === TARGET_KEY);
const fastReplayBalance = replayEvents(matchedTailEvents, snap.balance);</code></pre>
<pre><code class="language-bash">node chay/kafka-8-4-event-sourcing/01-mo-phong-retention-vs-compaction-es.mjs</code></pre>
<div class="out">[MÔ PHỎNG MỨC BẢN GHI — không phải Kafka thật; Kafka thật xoá/compact theo segment đã đóng, không chạm segment active]
Cấu hình: NOW_DAY=Ngày 10 | RETENTION_DAYS=7d | SNAPSHOT_AT_VERSION=4 | partition0=8 bản ghi (6 của wallet:SV-101)
Đáp án chuẩn (Event Log đầy đủ 6/6 sự kiện của wallet:SV-101): sốDư=200,000đ

--- A. Bẫy bật cleanup.policy=compact lên chính Event Log (sau khi segment đóng được nén) ---
  Còn lại cho wallet:SV-101: 1/6 sự kiện (mất 5 sự kiện lịch sử!)
  Bản ghi duy nhất sót lại: offset=7 v6 DepositHeld (-100,000đ)
  Replay từ offset 0 -&gt; sốDư=-100,000đ | saiLệch=-300,000đ

--- B. Bẫy giữ mặc định cleanup.policy=delete + retention.ms=7 ngày (giả định segment Ngày &lt; 3 đã roll &amp; quá hạn) ---
  Còn lại cho wallet:SV-101: 3/6 sự kiện (mất 3)
  Replay từ log-start-offset -&gt; sốDư=50,000đ | saiLệch=-150,000đ

--- C. ĐÚNG: Event Log retention.ms=-1 (delete) + Snapshot Topic riêng (compact) ---
  Event Log gốc (labflow.wallet.events): giữ 6/6 sự kiện của wallet:SV-101 (mất 0)
  Snapshot (labflow.wallet.snapshots, compact): key=wallet:SV-101 -&gt; partition=0, lastIncludedOffset=3, version=4, balance=350,000đ
  Consumer seek(partition=0, offset=4) -&gt; quét đuôi cả partition 4 bản ghi (offset 4..7), lọc lấy 2 sự kiện của wallet:SV-101 (bỏ qua 2 bản ghi key khác)
  Số dư sau replay nối đuôi -&gt; sốDư=200,000đ | saiLệch=0đ</div>

<p>Notice both lessons in that output: enabling <code>compact</code> on the delta event topic deletes 5 out of 6 events of <code>wallet:SV-101</code> once closed segments are cleaned and produces a bogus balance of <code>-100,000đ</code> (<code>saiLệch=-300,000đ</code>), while finite 7-day retention yields <code>50,000đ</code> (<code>saiLệch=-150,000đ</code>) once old rolled segments expire. In Part C, the snapshot records <code>partition=0, lastIncludedOffset=3</code> so the consumer calls <code>seek(partition=0, offset=4)</code>, scans the <strong>4-record partition tail</strong> (offsets <code>4..7</code>), skips 2 records belonging to <code>wallet:SV-202</code>, and applies the 2 matching events of <code>wallet:SV-101</code> to reach <code>0đ</code> drift.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming <code>retention.ms=-1</code> is "free forever" on broker disks.</strong> Infinite retention means your Kafka broker disks grow monotonically every single day until they hit 100% and crash the broker. In production, infinite retention topics require either capacity planning with disk alerts (Chapter 9), <strong>Tiered Storage</strong> (offloading cold closed segments to object storage such as S3 — must be enabled at both broker and topic level, and does not apply to compacted topics; see the official Kafka documentation), or offloading archival history to an Event Store DB / S3 Lakehouse while keeping Kafka's retention finite (e.g. 14–30 days).</p></div>

<h3>3. Requirement 2 (CQRS Read Side): Building Read Models with <code>KTable</code> and rebuilding from offset 0</h3>
<p>While Kafka struggles as a primary transactional Write-Side Event Store, it is <strong>world-class for the CQRS Read Side</strong>. Why? Because Kafka allows <strong>multiple independent consumer groups</strong> to read the exact same ordered event stream at their own pace — and to rewind back to <code>offset=0</code> whenever you deploy a new screen, fix a projection bug, or migrate to a new read database.</p>

<p>With <strong>Kafka Streams</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a>), you turn an event stream (<code>KStream</code> of <code>BookingCreated</code>, <code>BookingConfirmed</code>, <code>BookingCancelled</code>, <code>LateFeeAdded</code>) directly into a materialized CQRS Read Model using <code>groupByKey().aggregate()</code> backed by a local <strong>RocksDB State Store</strong> (a <code>KTable</code>):</p>
<ul>
  <li><strong>O(1) Local Lookups (Interactive Queries):</strong> Your service exposes a REST endpoint that queries its local RocksDB <code>ReadOnlyKeyValueStore</code> directly without a network hop to the primary database, keeping read latency very low (not benchmarked in this lesson). (If the key lives on another instance's partition, Kafka Streams' <code>queryMetadataForKey</code> API tells you which host owns that key so you can route the HTTP call.)</li>
  <li><strong>Polyglot Projections for Node.js &amp; Java teams:</strong> Not running JVM Kafka Streams? A standard Node.js consumer group (KafkaJS / <code>@confluentinc/kafka-javascript</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>) or Kafka Connect sink (<a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a>) achieves the exact same CQRS separation by projecting Kafka events into a dedicated read-optimized PostgreSQL schema, Redis hash, or Elasticsearch index.</li>
  <li><strong>Zero-Downtime Blue/Green Rebuild:</strong> Suppose Projection v1 had a bug (for example, forgetting to decrement <code>activeBookings</code> when <code>BookingCancelled</code> arrives). You never write risky one-off SQL repair scripts against production tables. Instead, you spin up a brand-new consumer group (<code>rm-room-stats-v2</code>) starting at <code>auto.offset.reset=earliest</code>, let it replay the event topic into a fresh table/store until <code>lag=0</code>, verify counts, and flip API traffic from v1 to v2!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Command</span><span class="lz-t">Write Side accepts event</span><span class="lz-d">API validates invariants, commits event to PostgreSQL + Outbox, returns HTTP 201 with <code>version</code> / event token.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Kafka Log</span><span class="lz-t">Ordered per-key stream</span><span class="lz-d"><code>labflow.bookings.events</code> fans out the same immutable stream to every independent Read Model consumer group.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Projections</span><span class="lz-t">KTable &amp; Read DBs</span><span class="lz-d">Group 1 folds events into a <code>KTable</code> (fast booking lookup); Group 2 maintains room statistics; Group 3 indexes search.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Rebuild</span><span class="lz-t">Bug fix via Group v2</span><span class="lz-d">Deploy <code>rm-room-stats-v2</code> from <code>offset=0</code> into a clean store; cut traffic over cleanly once <code>lag=0</code>.</span></div>
</div>

<p><strong>The unavoidable CQRS trade-off — Eventual Consistency (Read-Your-Own-Writes):</strong> Because Read Models consume Kafka asynchronously, there is always a gap (typically milliseconds, occasionally seconds under burst lag) between the Write Side accepting <code>BOOK-105</code> at <code>offset=9</code> and the <code>KTable</code> committing offset <code>10</code>. Watch out for the off-by-one trap: <strong>record <code>offset=9</code> only becomes visible when <code>committedOffset &gt;= 10</code>, because Kafka's <code>committedOffset</code> means the next offset to read</strong> (so the catch-up token is <code>waitForCommitted = writtenOffset + 1 = 10</code> — at <code>committedOffset=9</code>, record 9 has not been consumed yet!). If your React/Next.js frontend redirects straight to <code>GET /bookings/BOOK-105</code> right after <code>POST /bookings</code>, the Read Model may return <strong><code>404 STALE_READ</code></strong>!</p>

<p>Run Simulation 2 to observe both the <code>KTable</code> stale-read gap (and waiting for <code>waitForCommitted &gt;= 10</code>) and a clean Blue/Green Rebuild from offset 0 (pure Node.js, deterministic run verified on macOS arm64, Node v26.8.1):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-8-4-event-sourcing/02-mo-phong-cqrs-ktable-projection.mjs (KTable fold + v2 rebuild)</span>
function buildBookingKTable(events, upToOffset) {
  const ktable = new Map();
  let lastOffset = -1;
  for (const ev of events) {
    if (ev.offset &gt; upToOffset) break;
    lastOffset = ev.offset;
    const prev = ktable.get(ev.key) ?? { bookingId: ev.key, room: ev.room, status: 'NEW', totalFee: 0, version: 0 };
    const next = { ...prev, version: prev.version + 1, lastOffset: ev.offset };
    if (ev.type === 'BookingCreated') next.status = 'PENDING';
    if (ev.type === 'BookingConfirmed') next.status = 'CONFIRMED';
    if (ev.type === 'BookingCancelled') next.status = 'CANCELLED';
    if (ev.type === 'LateFeeAdded') next.totalFee += ev.fee;
    ktable.set(ev.key, next);
  }
  return { ktable, committedOffset: lastOffset + 1 };
}</code></pre>
<pre><code class="language-bash">node chay/kafka-8-4-event-sourcing/02-mo-phong-cqrs-ktable-projection.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình: topic=labflow.bookings.events (10 sự kiện, offset 0..9) | READ_MODEL_LAG=2

--- 1. Read Model 1 (KTable trạng thái từng đơn đặt) &amp; Eventual Consistency ---
  [KTable] BOOK-101 | room=LAB-A101 | status=CONFIRMED | fee=0đ | version=2
  [KTable] BOOK-102 | room=LAB-A101 | status=CANCELLED | fee=0đ | version=2
  [KTable] BOOK-103 | room=LAB-B202 | status=CONFIRMED | fee=50000đ | version=3
  [KTable] BOOK-104 | room=LAB-C303 | status=PENDING | fee=0đ | version=1
  Trạng thái consumer group rm-booking-ktable: committedOffset=8 | logEndOffset=10 | lag=2
  UI vừa ghi BOOK-105 (offset=9), lập tức GET /bookings/BOOK-105 -&gt; 404 STALE_READ (Read Model mới committedOffset=8, cần committedOffset&gt;=10 mới thấy bản ghi offset=9!)
  Sau khi chờ waitForCommitted&gt;=10 đuổi kịp (committedOffset=10, lag=0): GET /bookings/BOOK-105 -&gt; 200 OK (status=PENDING, lastOffset=9)

--- 2. Read Model 2 (Projection theo phòng): Rebuild v1 (bug) -&gt; v2 từ offset 0 ---
  LAB-A101: v1(bug) active=3 cancelled=1 | v2(rebuild từ offset 0) active=2 cancelled=1 fee=0đ | lệchActive=+1
  LAB-B202: v1(bug) active=1 cancelled=0 | v2(rebuild từ offset 0) active=1 cancelled=0 fee=50000đ | lệchActive=+0
  LAB-C303: v1(bug) active=1 cancelled=0 | v2(rebuild từ offset 0) active=1 cancelled=0 fee=0đ | lệchActive=+0
  Kết quả Blue/Green Rebuild: nhóm rm-room-stats-v2 đọc lại đủ 10 sự kiện từ offset=0, sửa sạch sai lệch mà KHÔNG chạm Write Side.</div>

<p>Look at how cleanly the simulation demonstrates both sides of CQRS: when <code>rm-booking-ktable</code> lags by just 2 offsets (<code>committedOffset=8</code> vs <code>logEndOffset=10</code>), querying <code>BOOK-105</code> immediately returns <code>404 STALE_READ</code> — and waiting for the Read Model to reach <code>waitForCommitted &gt;= 10</code> (<code>committedOffset = writtenOffset + 1 = 10</code>, <code>lag=0</code>) turns it cleanly into <code>200 OK</code>. Meanwhile, <code>rm-room-stats-v2</code> fixes the <code>+1</code> booking count bug on <code>LAB-A101</code> simply by replaying all 10 events from offset 0 without touching the Write Side.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — embedding external side effects (sending emails, charging cards, calling webhooks) inside a CQRS Projection handler.</strong> A Read Model projection MUST be a pure function of the event stream writing ONLY to its own read store. If a developer slips <code>emailService.sendConfirmation(ev)</code> inside the projection consumer, then six months later when you rebuild <code>rm-room-stats-v2</code> from offset 0 across 50,000 historical events, your system blasts 50,000 duplicate confirmation emails to every student from the past semester! Always isolate external side effects in a separate notification consumer group with strict idempotency checks and timestamp/replay guards.</p></div>

<h3>4. Why Kafka is NOT a complete Event Store — four structural limits (especially no per-entity OCC)</h3>
<p>Now comes the most important architectural question in this entire lesson: <em>"If Kafka can store events forever with <code>retention.ms=-1</code>, why not skip PostgreSQL or EventStoreDB and use Kafka directly as our Event Store?"</em></p>

<p><strong>Everyday analogy:</strong> Imagine two lab assistants standing at opposite ends of a counter. Both look at student <code>SV-101</code>'s deposit card and see <strong>200,000đ remaining (version 2)</strong>. Within the same millisecond, both assistants approve a 150,000đ equipment deposit hold and drop their slip into Kafka's drop-box. Kafka is an ultra-fast <strong>mail chute</strong>, NOT a bank cashier: it stamps sequential ticket numbers (<code>offset=10002</code>, <code>offset=10003</code>) and drops <em>both</em> slips straight into the box without ever checking whether someone already wrote <code>version 3</code> for <code>SV-101</code>! When you tally the box later, the student's balance is <strong><code>-100,000đ</code></strong> — your business invariant is broken forever.</p>

<p>Specifically, Apache Kafka lacks <strong>four capabilities</strong> that a dedicated Event Store (like PostgreSQL's <code>domain_events</code> table or EventStoreDB/KurrentDB) provides out of the box:</p>
<ol>
  <li><strong>No Per-Entity Optimistic Concurrency Control (OCC — Khoá lạc quan theo thực thể):</strong> A real Event Store supports conditional append: <em>"Append <code>DepositHeld</code> to stream <code>wallet:SV-101</code> ONLY IF its current version is still <code>expectedVersion = 2</code>; otherwise fail atomically."</em> Kafka's <code>ProduceRequest</code> has <strong>no conditional check on a key's prior version</strong>. Even if you use <code>enable.idempotence=true</code> or Kafka Transactions (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>), those only prevent duplicate retries from a <em>single</em> producer or make multi-partition writes atomic — they do <strong>not</strong> stop two concurrent API pods from appending conflicting events for the same key!</li>
  <li><strong>No O(1) Single-Entity Stream Reads:</strong> To validate a new command on <code>wallet:SV-101</code>, the Write Side must load <em>only</em> <code>wallet:SV-101</code>'s past events to check its current balance. Kafka indexes records by <code>(partition, offset)</code>, <strong>not</strong> by <code>key</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>). Loading one student's 2 events from a partition holding 10,000 mixed events requires scanning all 10,000 records (or maintaining an in-memory <code>KTable</code> cache on the Write Side — which introduces its own stale-cache race window during rebalances!).</li>
  <li><strong>Cannot Create "One Topic per Entity":</strong> Someone always asks: <em>"What if we create a separate Kafka topic for every student wallet so each stream is isolated?"</em> Do not try it! Every topic and partition consumes file descriptors, log segments, and KRaft controller metadata. Even with KRaft removing ZooKeeper limits, a Kafka cluster still has a practical ceiling on partition count (dependent on hardware and Kafka version — see the official Kafka documentation), so it cannot host one topic per user/entity at scale.</li>
  <li><strong>Increasing Partitions Permanently Breaks Key Ordering:</strong> In <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>, you saw that keys route via <code>murmur2(key) % numPartitions</code>. If you grow an infinite-retention Event Store topic from 6 to 12 partitions two years later, historical events for <code>wallet:SV-101</code> stay stuck on Partition 2 while new events land on Partition 8 — permanently destroying strict causal ordering when any consumer replays the topic!</li>
</ol>

<div class="callout warn"><p><strong>Interview follow-up — "What if a team still wants to drop the database and enforce invariants using ONLY Kafka?" (The Single-Writer Pattern):</strong> Instead of letting HTTP pods append directly to the event topic, APIs publish requests into a <strong>command topic</strong> partitioned by entity key (<code>walletId</code>). Because Kafka assigns each partition to at most <strong>one</strong> consumer or Kafka Streams instance in a group, that single partition owner serializes every command for <code>wallet:SV-101</code>, checks invariants against its local state store (RocksDB / in-memory), and writes the accepted event to the event topic. This works in specialized low-dependency streaming systems, but comes with three steep operational trade-offs: (1) <strong>rebalance pauses</strong> whenever a pod restarts or scales while the new owner restores state, (2) <strong>zombie-instance risk</strong> (a GC-stalled old owner waking up and writing stale decisions unless strictly fenced via Kafka Transactions / <code>exactly_once_v2</code>), and (3) <strong>higher end-to-end latency</strong> plus async request/reply UX instead of a simple synchronous HTTP <code>201</code>/<code>409</code> response.</p></div>

<p><strong>The industry-proven hybrid architecture:</strong> Let each tool do what it was engineered for! Use <strong>PostgreSQL</strong> (with <code>UNIQUE(aggregate_id, version)</code> + Transactional Outbox) or a dedicated Event Store as the <strong>Write-Side Event Store</strong>, and bridge committed events to <strong>Kafka</strong> via Debezium CDC (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) to power all downstream CQRS Read Models and cross-service fan-out:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Load Entity Events via B-Tree Index (PostgreSQL)</div><div class="lz-nsub">Query <code>WHERE aggregate_id = 'wallet:SV-101' ORDER BY version</code>. Postgres jumps straight to the 2 rows via index without scanning unrelated entities.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Atomic Append + Optimistic Lock + Outbox</div><div class="lz-nsub">In one SQL transaction: <code>INSERT INTO domain_events(..., version = seen + 1)</code> AND <code>INSERT INTO outbox_events</code>. Concurrent writers hit <code>SQLSTATE 23505</code> and roll back cleanly.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Debezium CDC Streams to Kafka</div><div class="lz-nsub">Debezium reads PostgreSQL WAL (<code>pgoutput</code>) and publishes only committed events to <code>labflow.wallet.events</code> keyed by <code>aggregate_id</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kafka Powers Unlimited CQRS Read Models</div><div class="lz-nsub">Kafka Streams <code>KTable</code>, Node.js projections, Redis caches, and Elasticsearch sinks consume independently and rebuild cleanly whenever needed.</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Capability</th>
      <th>Kafka Directly as Event Store</th>
      <th>PostgreSQL Event Store + Outbox + Kafka</th>
      <th>Dedicated Event Store (e.g. EventStoreDB)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Per-entity OCC (<code>expectedVersion</code>)</strong></td>
      <td>No (race condition breaks invariants)</td>
      <td>Yes — <code>UNIQUE(aggregate_id, version)</code></td>
      <td>Yes — native <code>ExpectedRevision</code> check</td>
    </tr>
    <tr>
      <td><strong>Read 1 entity's history</strong></td>
      <td>Full partition scan O(N)</td>
      <td>B-tree Index Scan O(log N + k)</td>
      <td>Native per-stream read O(k)</td>
    </tr>
    <tr>
      <td><strong>Millions of entities (streams)</strong></td>
      <td>Shared partitions only (cannot do 1 topic/entity)</td>
      <td>Trivial (rows in indexed table)</td>
      <td>Built natively for millions of streams</td>
    </tr>
    <tr>
      <td><strong>Cross-service fan-out &amp; stream processing</strong></td>
      <td>World-class (KTable, Connect, Flink, multi-group)</td>
      <td>World-class (via Debezium CDC → Kafka)</td>
      <td>Needs bridge/connector to Kafka for large-scale streaming</td>
    </tr>
    <tr>
      <td><strong>Operational cost for small/medium teams</strong></td>
      <td>High if hacking OCC workarounds</td>
      <td>Low — reuses PostgreSQL + Kafka you already run</td>
      <td>Extra database cluster to learn, back up, and operate</td>
    </tr>
  </tbody>
</table>

<p>Now witness the concurrency race <strong>live</strong>: Demo 3 runs a Kafka direct-append simulation side by side with a <strong>real PostgreSQL 14 instance</strong> (via <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>, port <code>20042</code>) containing 10,002 real rows and a real <code>UNIQUE(aggregate_id, version)</code> constraint (measured on macOS arm64, Node v26.8.1 + PostgreSQL 14.19 — exact query plan and SQLSTATE <code>23505</code> will match on your machine):</p>
<pre><code class="language-sql"><span class="tok-comment">-- Real SQL schema executed in Demo 3 (chay/kafka-8-4-event-sourcing/03-pg-vs-kafka-khoa-lac-quan.mjs)</span>
<span class="tok-keyword">CREATE TABLE</span> domain_events (
  seq_id       BIGSERIAL <span class="tok-keyword">PRIMARY KEY</span>,
  aggregate_id TEXT    <span class="tok-keyword">NOT NULL</span>,
  version      INT     <span class="tok-keyword">NOT NULL</span>,
  event_type   TEXT    <span class="tok-keyword">NOT NULL</span>,
  delta        INT     <span class="tok-keyword">NOT NULL</span>,
  created_at   TIMESTAMPTZ <span class="tok-keyword">NOT NULL DEFAULT</span> now(),
  <span class="tok-keyword">CONSTRAINT</span> domain_events_aggregate_id_version_key <span class="tok-keyword">UNIQUE</span> (aggregate_id, version)
);
<span class="tok-keyword">CREATE TABLE</span> outbox_events (
  id           BIGSERIAL <span class="tok-keyword">PRIMARY KEY</span>,
  aggregate_id TEXT <span class="tok-keyword">NOT NULL</span>,
  version      INT  <span class="tok-keyword">NOT NULL</span>,
  event_type   TEXT <span class="tok-keyword">NOT NULL</span>,
  payload      JSONB <span class="tok-keyword">NOT NULL</span>
);</code></pre>
<pre><code class="language-bash">node chay/kafka-8-4-event-sourcing/03-pg-vs-kafka-khoa-lac-quan.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật] Phần A: Dùng Kafka trực tiếp làm Event Store
  Trạng thái ban đầu wallet:SV-101: balance=200,000đ | version=2
  Chi phí nạp lại 1 thực thể từ partition: phải quét 10002 bản ghi để lấy 2 sự kiện của SV-101!
  2 request đồng thời cùng xin trừ 150,000đ (cùng expectedVersion=2):
  Kafka chấp nhận: 2/2 ghi (broker KHÔNG kiểm khoá lạc quan theo key)
  Số dư sau replay (4 sự kiện): -100,000đ -&gt; BẤT BIẾN VỠ! (Âm ví cọc / Double-spend)

[PostgreSQL 14 THẬT — qua cong-cu/pg-tam.mjs] Phần B: Event Store + Outbox với UNIQUE(aggregate_id, version)
  Tổng số dòng trong bảng domain_events: 10002 (gồm 2 sự kiện của SV-101 + 10000 sự kiện nền)
  Kế hoạch truy vấn nạp 1 thực thể: -&gt;  Bitmap Heap Scan on domain_events (actual rows=2 loops=1)
  Cả 2 request đọc thấy: balance=200,000đ | version=2, cùng thử ghi version=3:
    Request-A: COMMITTED (version=3, ghi kèm Outbox để Debezium đẩy sang Kafka)
    Request-B: BLOCKED_OCC (duplicate key domain_events_aggregate_id_version_key — SQLSTATE 23505)
  Kết quả cuối cùng của wallet:SV-101: sốSựKiện=3 | sốDư=50,000đ | sốBảnGhiOutboxĐẩySangKafka=1 | âmVí=0</div>

<p>Compare those two blocks line for line — that output is the single clearest proof you can show in an architecture review:</p>
<ul>
  <li><strong>Part A (Kafka directly):</strong> Scanning <code>10002</code> partition records just to reconstruct <code>2</code> events of <code>SV-101</code>; accepting <code>2/2</code> concurrent debits of <code>150,000đ</code> at the same <code>expectedVersion=2</code>; crashing the invariant to <code>-100,000đ</code> (double-spend!).</li>
  <li><strong>Part B (Real PostgreSQL 14 + Outbox):</strong> Fetching <code>actual rows=2</code> via the index on 10,002 rows; committing <code>Request-A</code> with its Outbox row atomically; rejecting <code>Request-B</code> immediately via <code>SQLSTATE 23505</code> on <code>domain_events_aggregate_id_version_key</code>; leaving exact balance <code>50,000đ</code>, <code>1</code> Outbox event for Debezium → Kafka, and <code>âmVí=0</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — confusing Kafka's <code>enable.idempotence=true</code> or Transactions with per-entity Optimistic Concurrency Control.</strong> Engineers often claim in design reviews: <em>"We turned on Kafka Transactions and <code>enable.idempotence=true</code>, so concurrent writes won't corrupt the wallet."</em> False! Producer idempotence (<a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>) uses <code>(ProducerId, SequenceNumber)</code> to deduplicate network retries from the <em>same</em> producer instance. Two different Express or Spring Boot instances have <strong>two different ProducerIds</strong> — Kafka Transactions happily commit both of their transactions back-to-back, producing the exact same <code>-100,000đ</code> double-spend! Only an atomic version guard (like PostgreSQL's <code>UNIQUE(aggregate_id, version)</code> or a single-writer command processor owning that partition) enforces per-entity OCC.</p></div>

<h3>5. Real Kafka 4.x CLI, Java Kafka Streams <code>KTable</code> Read Model, and Node.js Write/Read code</h3>
<p>The three code blocks below show the real production configuration and APIs corresponding to Demos 1, 2, and 3 <em>(not executed inside this lesson — requires a local Apache Kafka 4.4.0 broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> plus Kafka Streams / PostgreSQL drivers; the exact runtime semantics were verified in Demos 1–3 above)</em>.</p>

<p><strong>1) Apache Kafka 4.x CLI — creating the infinite Event Log topic vs the compacted Snapshot topic:</strong></p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Event Log topic (immutable deltas): cleanup.policy=delete + infinite retention</span>
kafka-topics.sh --bootstrap-server 127.0.0.1:9092 --create &#92;
  --topic labflow.wallet.events --partitions 6 --replication-factor 3 &#92;
  --config cleanup.policy=delete &#92;
  --config retention.ms=-1 &#92;
  --config retention.bytes=-1 &#92;
  --config min.insync.replicas=2

<span class="tok-comment"># 2. Snapshot topic (full entity state at version N): cleanup.policy=compact</span>
kafka-topics.sh --bootstrap-server 127.0.0.1:9092 --create &#92;
  --topic labflow.wallet.snapshots --partitions 6 --replication-factor 3 &#92;
  --config cleanup.policy=compact &#92;
  --config min.cleanable.dirty.ratio=0.5 &#92;
  --config min.insync.replicas=2</code></pre>
<p>When you inspect these topics with <code>kafka-configs.sh --bootstrap-server 127.0.0.1:9092 --entity-type topics --entity-name labflow.wallet.events --describe</code> on your machine, the output lists each dynamic topic override line (<code>cleanup.policy=delete</code>, <code>retention.ms=-1</code>, <code>retention.bytes=-1</code>, <code>min.insync.replicas=2</code>) with its source marked as <code>DYNAMIC_TOPIC_CONFIG</code>.</p>

<p><strong>2) Java / Spring Kafka Streams — folding <code>labflow.bookings.events</code> into a queryable <code>KTable</code> CQRS Read Model:</strong></p>
<pre><code class="language-java"><span class="tok-comment">// Builds a materialized CQRS Read Model (KTable + RocksDB store) and exposes O(1) Interactive Query</span>
KStream&lt;String, BookingEvent&gt; events = builder.stream(
    "labflow.bookings.events",
    Consumed.with(Serdes.String(), bookingEventSerde)
);

KTable&lt;String, BookingView&gt; bookingReadModel = events
    .groupByKey(Grouped.with(Serdes.String(), bookingEventSerde))
    .aggregate(
        BookingView::empty,
        (bookingId, ev, current) -&gt; current.apply(ev), <span class="tok-comment">// Pure state transition — NO emails or external HTTP calls!</span>
        Materialized.&lt;String, BookingView, KeyValueStore&lt;Bytes, byte[]&gt;&gt;as("booking-read-model-store")
            .withKeySerde(Serdes.String())
            .withValueSerde(bookingViewSerde)
    );

<span class="tok-comment">// Inside a Spring REST controller (CQRS Query endpoint — reads local RocksDB in O(1))</span>
KeyQueryMetadata meta = kafkaStreams.queryMetadataForKey(
    "booking-read-model-store", bookingId, Serdes.String().serializer()
);
<span class="tok-comment">// If meta.activeHost() is another instance, forward the HTTP request to that host!</span>
try {
  ReadOnlyKeyValueStore&lt;String, BookingView&gt; store = kafkaStreams.store(
      StoreQueryParameters.fromNameAndType("booking-read-model-store", QueryableStoreTypes.keyValueStore())
  );
  BookingView view = store.get(bookingId);
  <span class="tok-comment">// If view == null or view.version() &lt; minVersion: wait briefly or return HTTP 202/404 per your Read-Your-Own-Writes contract</span>
} catch (InvalidStateStoreException ex) {
  <span class="tok-comment">// Thrown while the instance is rebalancing or starting up -&gt; return HTTP 503 (Retry-After)</span>
}</code></pre>

<p><strong>3) Node.js / TypeScript — Hybrid Write Side (PostgreSQL OCC + Outbox) and CQRS Read-Model Consumer:</strong></p>
<pre><code class="language-typescript"><span class="tok-comment">// Write Side (Express + PostgreSQL): enforce OCC via UNIQUE(aggregate_id, version) + atomic Outbox</span>
async function holdDeposit(pgPool: any, walletId: string, amount: number, expectedVersion: number) {
  const client = await pgPool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      'SELECT COALESCE(SUM(delta), 0)::int AS balance FROM domain_events WHERE aggregate_id = $1',
      [walletId]
    );
    if (rows[0].balance &lt; amount) throw new Error('INSUFFICIENT_FUNDS');

    const nextVersion = expectedVersion + 1;
    await client.query(
      'INSERT INTO domain_events (aggregate_id, version, event_type, delta) VALUES ($1, $2, $3, $4)',
      [walletId, nextVersion, 'DepositHeld', -amount]
    );
    await client.query(
      'INSERT INTO outbox_events (aggregate_id, version, event_type, payload) VALUES ($1, $2, $3, $4)',
      [walletId, nextVersion, 'DepositHeld', JSON.stringify({ walletId, amount, version: nextVersion })]
    );
    await client.query('COMMIT');
    return { walletId, version: nextVersion }; <span class="tok-comment">// Client passes version token for Read-Your-Own-Writes</span>
  } catch (err: any) {
    await client.query('ROLLBACK');
    if (err.code === '23505') throw new Error('OPTIMISTIC_LOCK_CONFLICT'); <span class="tok-comment">// HTTP 409 Conflict -&gt; client retries</span>
    throw err;
  } finally {
    client.release();
  }
}

<span class="tok-comment">// Read Side (Node.js consumer — check kafkajs maintenance or use @confluentinc/kafka-javascript)</span>
<span class="tok-comment">// Because labflow.bookings.events is keyed by bookingId, bookings for ONE room span MULTIPLE partitions!</span>
<span class="tok-comment">// NEVER dedupe with a single last_offset column on rm_room_stats_v2 (partition 1 offset 5 would be dropped after partition 0 offset 100).</span>
<span class="tok-comment">// Instead, track (consumer_group, topic, partition) -&gt; last_offset in the SAME transaction (or dedupe by event_id / (booking_id, version)).</span>
async function projectRoomStats(
  readDb: any,
  groupId: string,
  ev: { topic: string; partition: number; offset: string; bookingId: string; room: string; type: string }
) {
  const client = await readDb.connect();
  try {
    await client.query('BEGIN');
    const cp = await client.query(
      'INSERT INTO rm_checkpoints (consumer_group, topic, partition, last_offset) VALUES ($1, $2, $3, $4) ' +
      'ON CONFLICT (consumer_group, topic, partition) DO UPDATE SET last_offset = EXCLUDED.last_offset ' +
      'WHERE rm_checkpoints.last_offset &lt; EXCLUDED.last_offset RETURNING last_offset',
      [groupId, ev.topic, ev.partition, BigInt(ev.offset)]
    );
    if (cp.rowCount === 0) {
      await client.query('ROLLBACK');
      return; <span class="tok-comment">// Already processed on this partition (e.g. at-least-once redelivery after restart)</span>
    }
    const delta = ev.type === 'BookingCreated' ? 1 : ev.type === 'BookingCancelled' ? -1 : 0;
    if (delta !== 0) {
      await client.query(
        'INSERT INTO rm_room_stats_v2 (room_id, active_bookings) VALUES ($1, $2) ' +
        'ON CONFLICT (room_id) DO UPDATE SET active_bookings = rm_room_stats_v2.active_bookings + $2',
        [ev.room, delta]
      );
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}</code></pre>

<h3>6. "What if…", industry evidence from Cloudflare &amp; cuongthai.com, and the attacker's angle</h3>
<p>Four tough "What if…" questions always surface after a team adopts Kafka alongside Event Sourcing or CQRS:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">What if 1 · Schema changes</span><span class="lz-t">Old v1 events live forever</span><span class="lz-d">You cannot edit immutable events from 2 years ago. Enforce backward-compatible Schema Registry rules (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>) and write an <strong>Upcaster</strong> layer that converts v1 payloads into v2 in memory during replay.</span></div>
  <div class="lz-step"><span class="lz-k">What if 2 · GDPR / Delete PII</span><span class="lz-t">"Right to be forgotten" on infinite log</span><span class="lz-d">You cannot run <code>DELETE WHERE user_id=42</code> inside a Kafka log. Use <strong>Crypto-Shredding</strong>: encrypt each user's PII field with a per-user key stored in a key vault; deleting that user's key renders all historical PII in the log permanently unreadable.</span></div>
  <div class="lz-step"><span class="lz-k">What if 3 · Repartitioning</span><span class="lz-t">Need more partitions on infinite log</span><span class="lz-d">Never alter partition count in place on an ordered event log! Create topic <code>v2</code> with more partitions, drain <code>v1</code> or migrate via a cutover window, and update producers/consumers cleanly.</span></div>
  <div class="lz-step"><span class="lz-k">What if 4 · Slow Rebuild</span><span class="lz-t">Replaying 50M events takes 20 min</span><span class="lz-d">Never truncate your live Read Model table first! Run Blue/Green rebuild: keep <code>v1</code> serving traffic while consumer group <code>v2</code> populates a shadow table, then swap atomically once <code>lag=0</code>.</span></div>
</div>

<p><strong>Real-world industry evidence (official sources):</strong></p>
<ul>
  <li><strong>Martin Fowler on Event Sourcing (<code>martinfowler.com/eaaDev/EventSourcing.html</code>):</strong> Fowler's foundational article highlights two non-negotiable consequences of Event Sourcing that map directly to what you just ran in Demos 1–3: (1) complete rebuildability means you can throw away and reconstruct application state by replaying the event log, and (2) <em>external gateways</em> (sending emails, calling third-party APIs) must be guarded so replaying historical events never re-triggers real-world side effects!</li>
  <li><strong>Cloudflare Engineering (official blog, 19/07/2022 &amp; 24/01/2023):</strong> Cloudflare has operated Apache Kafka in production since 2014 across 14 clusters and roughly 330 nodes (over 1 trillion inter-service messages in eight years), using Kafka as the inter-service event backbone ("Messagebus", enforcing one Protobuf message type per topic). In their 24/01/2023 post on unhealthy Kafka consumers in Kubernetes, they showed that naive broker-connection liveness probes miss stuck consumers — forcing them to switch to checking committed-offset progress and lag. <em>Lesson for CQRS Read Models:</em> a stuck Read Model consumer still looks "green" to a simple HTTP health check while silently serving stale data for hours — always alert on Read Model consumer lag and committed-offset movement (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>)!</li>
</ul>

<div class="note-ct"><p><strong>Lessons straight from <code>cuongthai.com</code>'s real production incidents:</strong> You do not need a giant bank to feel why per-entity concurrency guards and replay isolation matter:</p>
<ul>
  <li><strong>Why OCC matters (<code>03/07/2026</code>, <code>06/07/2026</code> &amp; <code>19–20/08/2026</code>):</strong> On <code>03/07/2026</code>, two deploy workflows auto-triggered on push to <code>main</code> raced against each other (causing 500 errors because the DB schema lagged behind the new image); on <code>06/07/2026</code>, another race occurred while recreating the backend container (leaving an <code>Exited (137)</code> container and an orphaned container). Even more strikingly, on <code>19–20/08/2026</code>, multiple concurrent desktop-app release sessions bumped version numbers 11 times in 4.5 hours and built one release twice concurrently — proving that GitHub Actions' <code>concurrency:</code> queue still does not replace an explicit version guard. The fix was checking <em>"no build currently running"</em> and <em>"this exact version number has never been published"</em> — the exact same principle as <code>UNIQUE(aggregate_id, version)</code> in Demo 3!</li>
  <li><strong>Why replay must never fire external side effects:</strong> In a very common mishap, running dev/test with production keys caused an automated run to send real report emails to fake addresses (triggering dozens of bounces) and left test files on production R2. Imagine that exact mistake inside a CQRS Read Model rebuild from offset 0: if your consumer calls an email or R2 gateway without a strict sandbox/replay barrier, one replay hits every real user!</li>
</ul></div>

<p><strong>The attacker's angle (two hypothetical scenarios — not attributed to any named company):</strong></p>
<ul>
  <li><strong>Hypothetical Scenario 1 — Race-Condition Double-Spend against a Kafka-only Event Store:</strong> An attacker notices that LabFlow's deposit-withdrawal or voucher-redemption endpoint checks balance from a cache/KTable and appends directly to Kafka without per-entity OCC. Using an async HTTP script, the attacker fires 20 identical <code>POST /deposits/hold</code> requests within 2 milliseconds. Because Kafka has no <code>expectedVersion</code> check, multiple requests pass the stale balance check and append into the partition before the KTable updates — draining more credit than the student ever deposited (exact pattern reproduced in Demo 3 Part A). <strong>Defense:</strong> Enforce atomic OCC in PostgreSQL (<code>UNIQUE(aggregate_id, version)</code> or transactional row lock/check constraint) on the Write Side before emitting to Kafka, plus idempotency keys on mutating HTTP APIs (<a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a>).</li>
  <li><strong>Hypothetical Scenario 2 — Replay-Amplified Side Effects &amp; Forged Event Injection:</strong> If an internal topic lacks per-topic ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), a compromised low-privilege microservice injects a forged <code>DepositRefunded (+5,000,000đ)</code> event directly into <code>labflow.wallet.events</code>. Worse, because the topic has infinite retention, that poisoned event survives forever and re-corrupts every future Read Model rebuild! <strong>Defense:</strong> Restrict Kafka topic <code>WRITE</code> ACLs strictly to the Debezium Connect principal (never arbitrary microservices), sign or validate schema contracts via Schema Registry, and keep Read Model consumers strictly side-effect-free.</li>
</ul>

<h3>How companies do it in production</h3>
<ul>
  <li><strong>Default to CQRS + Outbox/CDC before full Event Sourcing:</strong> Most production backend teams keep authoritative state in PostgreSQL/MySQL, use Transactional Outbox + Debezium CDC to publish domain events to Kafka, and build CQRS Read Models (KTable, Redis, Elasticsearch, read-optimized Postgres) from Kafka. Only core financial ledgers or strict audit domains adopt full Event Sourcing.</li>
  <li><strong>Topic naming, retention &amp; ownership via IaC (GitOps/Terraform):</strong> Event topics (<code>&lt;domain&gt;.&lt;entity&gt;.events.v1</code>) and compacted state/snapshot topics (<code>&lt;domain&gt;.&lt;entity&gt;.state.v1</code>) are declared in Git with code review so nobody accidentally sets <code>cleanup.policy=compact</code> on a delta event topic or forgets <code>retention.ms=-1</code>.</li>
  <li><strong>Read Model consumer lag alerts + runbook:</strong> Every CQRS projection group has its own Prometheus/Grafana consumer-lag dashboard (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>) and offset-progress liveness check (the Cloudflare lesson), plus a tested Blue/Green Rebuild runbook (<code>group-v1</code> → <code>group-v2</code>).</li>
  <li><strong>Strict ACL separation between Write Bridge and Read Consumers:</strong> Only the Write-Side Outbox/Debezium producer holds <code>WRITE</code> permission on the domain event topic; all Read Model services hold <code>READ</code>-only ACLs.</li>
  <li><strong>Versioned event contracts &amp; Testcontainers replay tests in CI:</strong> Schema Registry enforces <code>BACKWARD</code> compatibility (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>), and CI runs integration tests (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) verifying that replaying historical v1 + v2 fixtures reproduces exact expected Read Model rows.</li>
  <li><strong>Explicit Read-Your-Own-Writes contract with frontend teams:</strong> Write endpoints return the new <code>version</code> (or optimistic UI payload) so frontend clients either render immediately or poll/wait until the Read Model reflects <code>version &gt;= expected</code> instead of flashing spurious 404s.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "Can we turn on <code>cleanup.policy=compact</code> on an Event Sourcing topic in Kafka to save disk space?"</strong>
    <p><em>Model answer:</em> No! In Event Sourcing, every record for key <code>wallet:SV-101</code> is a delta fact (<code>+500k</code>, <code>-200k</code>, <code>-100k</code>). Compaction keeps only the latest record per key and deletes earlier deltas, corrupting replay and destroying audit history. Event logs need <code>cleanup.policy=delete</code> with <code>retention.ms=-1</code>; <code>compact</code> is only for full-state snapshots or KTable state topics.</p>
    <p><em>Likely follow-up ("Why?"):</em> "Then how do we keep replay fast after 100,000 events for one entity?" → Combine the infinite Event Log with a separate compacted Snapshot topic recording full state plus <code>(partition, lastIncludedOffset)</code>, so consumers load the snapshot, <code>seek</code> to <code>lastIncludedOffset + 1</code>, and filter the partition tail by key.</p>
    <p><em>Common mistake:</em> Saying "yes, compaction compresses old data without losing history" (confusing log compaction with record compression like <code>lz4</code>/<code>zstd</code>!).</p>
  </li>
  <li><strong>Junior — "How do you fix a bug in a CQRS Read Model built from Kafka without downtime?"</strong>
    <p><em>Model answer:</em> Because the Read Model is derived from an immutable event stream, you fix the projection code, deploy a new version under a brand-new consumer group ID (e.g. <code>rm-stats-v2</code>) with <code>auto.offset.reset=earliest</code> writing into a shadow table or new KTable store, wait until consumer lag reaches 0, verify counts against v1, and atomically switch query traffic to v2.</p>
    <p><em>Likely follow-up ("Why?"):</em> "What if a user creates a booking and immediately refreshes the page while the Read Model is 500 ms behind?" → Handle eventual consistency explicitly: return the created entity/version from the Write API for optimistic UI rendering, or pass a <code>minVersion</code> token so the Query API briefly waits or falls back cleanly.</p>
    <p><em>Common mistake:</em> Recommending <code>TRUNCATE TABLE</code> on the live production Read Model and resetting offsets in place, causing minutes of empty/broken screens for active users.</p>
  </li>
  <li><strong>Mid-level (1–2 years) — "Why isn't Apache Kafka a complete Event Store on its own?"</strong>
    <p><em>Model answer:</em> Four concrete gaps, led by lack of <strong>per-entity optimistic concurrency control (OCC)</strong>: Kafka cannot conditionally append only if <code>aggregate_id</code> is at <code>expectedVersion = N</code>, so two concurrent API instances can append conflicting events and break invariants (like negative balance). Additionally, Kafka cannot read a single entity's event stream in O(1) without scanning a whole partition, cannot scale to millions of 1-topic-per-entity streams, and changing partition counts breaks key-to-partition ordering on replay.</p>
    <p><em>Likely follow-up ("Why?"):</em> "Doesn't Kafka Transactions or <code>enable.idempotence=true</code> solve concurrent writes — and what if we still want to avoid a database?" → Idempotence deduplicates retries from one ProducerId and transactions make multi-topic writes atomic, so two separate API instances still commit conflicting writes back-to-back. If you must stay Kafka-only, use a <strong>single-writer command topic</strong> partitioned by key so one consumer/Kafka Streams owner serializes commands for each partition — accepting rebalance pauses, zombie-instance fencing overhead (<code>exactly_once_v2</code>), and higher async round-trip latency.</p>
    <p><em>Common mistake:</em> Answering only "Kafka deletes data after 7 days" — which is trivially changed via <code>retention.ms=-1</code> and misses the deeper OCC and per-entity indexing limitations.</p>
  </li>
  <li><strong>Senior (3+ years) — "Design a high-throughput wallet &amp; booking platform needing strict balance invariants, audit history, and 3 different read views (mobile balance, admin reports, search)."</strong>
    <p><em>Model answer:</em> Use the hybrid Write/Read split: PostgreSQL holds <code>domain_events</code> with <code>UNIQUE(aggregate_id, version)</code> plus an atomic <code>outbox_events</code> table to enforce OCC and O(log N) per-entity loads (or EventStoreDB if the team already operates it). Debezium CDC streams committed events to Kafka with strict <code>WRITE</code> ACLs. Downstream, three independent CQRS consumer groups build specialized Read Models (Kafka Streams <code>KTable</code>/Redis for O(1) mobile balance, read-optimized PostgreSQL for admin reports, Elasticsearch sink for search), monitored by lag/offset-progress alerts, with backward-compatible schemas, Upcasters, and Crypto-Shredding for PII compliance.</p>
    <p><em>Likely follow-up ("Why?"):</em> "What happens if your Write Side PostgreSQL table grows past a single node?" → Shard the Write-Side Event Store by <code>aggregate_id</code> (since OCC only applies within one aggregate) while still fanning out CDC into partitioned Kafka topics.</p>
    <p><em>Common mistake:</em> Putting business validation inside a Kafka Streams KTable consumer while letting HTTP APIs accept writes blindly, leaving users with async rejection UX and race conditions during rebalances.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Test retention vs snapshot offset math:</strong> Run <code>RETENTION_DAYS=14 SNAPSHOT_AT_VERSION=3 node chay/kafka-8-4-event-sourcing/01-mo-phong-retention-vs-compaction-es.mjs</code>. Compare with the default run (<code>RETENTION_DAYS=7</code>): confirm why Part B now has <code>saiLệch=0đ</code> at Day 10 (still dangerous once older rolled segments expire after Day 14!), while Part A (<code>compact</code>) still corrupts the balance to <code>-100,000đ</code>, and Part C seeks to <code>(partition=0, offset=3)</code>, scans the <code>5</code>-record partition tail (offsets <code>3..7</code>), skips <code>2</code> records of another key, and replays <code>3</code> matching events after <code>version=3</code> (<code>150,000đ</code>).</li>
  <li><strong>Eliminate Read-Your-Own-Writes lag:</strong> Run <code>READ_MODEL_LAG=0 node chay/kafka-8-4-event-sourcing/02-mo-phong-cqrs-ktable-projection.mjs</code>. Verify that <code>committedOffset=10</code> (&gt;= <code>waitForCommitted=10</code>), <code>lag=0</code>, and <code>GET /bookings/BOOK-105</code> immediately returns <code>200 OK (status=PENDING, committedOffset=10&gt;=10)</code> while <code>rm-room-stats-v2</code> still catches the <code>+1</code> cancel bug on <code>LAB-A101</code>.</li>
  <li><strong>Test a subtle OCC race that does NOT go negative:</strong> Run <code>HOLD_AMOUNT=80000 node chay/kafka-8-4-event-sourcing/03-pg-vs-kafka-khoa-lac-quan.mjs</code> (requires PostgreSQL via <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>). Notice why this case is even more dangerous in real life: Kafka's balance stays positive (<code>40,000đ</code>), yet <em>both</em> duplicate version-2 debits slipped through, whereas PostgreSQL still blocks <code>Request-B</code> with <code>SQLSTATE 23505</code> and preserves exact balance <code>120,000đ</code>!</li>
  <li><strong>Architecture design check (5 min on paper):</strong> For your LabFlow capstone project, list 2 features where plain CRUD + PostgreSQL is enough, 1 feature where CQRS + Outbox → Kafka → Read Model pays off, and explain in 3 sentences why you will NOT turn on <code>cleanup.policy=compact</code> on <code>labflow.bookings.events</code>.</li>
</ol>
<p><strong>Done when:</strong> All three CLI runs finish cleanly with the exact numbers above (<code>saiLệch=0đ</code> in Step 1B/1C, <code>lag=0</code> + <code>200 OK</code> in Step 2, and <code>SQLSTATE 23505</code> + <code>sốDư=120,000đ</code> in Step 3), and you can explain the difference between Kafka idempotence and per-entity OCC without looking at notes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Event Sourcing</span><span class="v">Storing every state change as an ordered, immutable sequence of domain events and deriving current state by replaying them.</span></div>
  <div class="kv"><span class="k">CQRS (Command Query Responsibility Segregation)</span><span class="v">Separating the Write Model (validating commands and invariants) from specialized, asynchronously updated Read Models.</span></div>
  <div class="kv"><span class="k">Read Model / Projection</span><span class="v">A query-optimized table, cache, or <code>KTable</code> built by folding events from Kafka; can be discarded and rebuilt from offset 0.</span></div>
  <div class="kv"><span class="k">Optimistic Concurrency Control (OCC)</span><span class="v">Conditional write check (<code>expectedVersion</code> / <code>UNIQUE(aggregate_id, version)</code>) rejecting concurrent edits to the same entity.</span></div>
  <div class="kv"><span class="k">Snapshot</span><span class="v">A full state checkpoint storing <code>(partition, lastIncludedOffset, version, state)</code> in a compacted topic so consumers <code>seek</code> to <code>offset+1</code> and filter only the partition tail.</span></div>
  <div class="kv"><span class="k">Eventual Consistency</span><span class="v">The brief lag between committing an event on the Write Side and seeing that change reflected in asynchronous Read Models.</span></div>
  <div class="kv"><span class="k">Upcasting</span><span class="v">Transforming older immutable event schema versions (v1) into the current schema (v2) on the fly while reading or replaying.</span></div>
  <div class="kv"><span class="k">Crypto-Shredding</span><span class="v">Encrypting per-user PII inside an immutable log with a dedicated key so deleting the key fulfills deletion laws without mutating the log.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Separate the two patterns:</strong> CQRS (splitting writes from specialized read views) is widely useful with plain PostgreSQL + Outbox + Kafka even when you do not adopt full Event Sourcing.</li>
  <li><strong>Never enable <code>cleanup.policy=compact</code> on a delta Event Log:</strong> Compaction keeps only the latest record per key and destroys prior deltas; use <code>cleanup.policy=delete</code> with <code>retention.ms=-1</code> for replayable event logs, and reserve <code>compact</code> for full-state snapshots or <code>KTable</code> state topics.</li>
  <li><strong>Kafka shines on the CQRS Read Side:</strong> Multiple consumer groups (<code>KTable</code> + RocksDB, Node.js/Spring projections, Connect sinks) build independent read views and support zero-downtime Blue/Green rebuilds from offset 0 — provided projection handlers stay free of external side effects.</li>
  <li><strong>Kafka alone is NOT a complete Event Store:</strong> It lacks per-entity Optimistic Concurrency Control (<code>expectedVersion</code>), O(1) single-entity stream reads, millions of per-entity topics, and safe in-place repartitioning.</li>
  <li><strong>Use the hybrid sweet spot:</strong> Enforce invariants and OCC in PostgreSQL (<code>UNIQUE(aggregate_id, version)</code> + Outbox) or a dedicated Event Store, stream committed events to Kafka via Debezium CDC, and let Kafka power every CQRS Read Model.</li>
  <li><strong>Where to learn the patterns deeply:</strong> Full domain design for CQRS, Event Sourcing, snapshots, and upcasting continues in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Software Architecture 9.4</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-5-event-sourcing">Software Architecture 9.5</a>; next in this course, put Chapter 8 together in <a href="/courses/kafka/learn?lessonSlug=kafka-8-5-lab">Lab 8.5</a>.</li>
</ul>

<a class="link-card" href="https://martinfowler.com/eaaDev/EventSourcing.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler — Event Sourcing</span><span class="lc-sub">The foundational reference explaining state reconstruction, snapshots, and why external gateways must never re-fire during replay.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Streams Documentation</span><span class="lc-sub">Official reference for KTable materialization, RocksDB State Stores, and Interactive Queries for CQRS Read Models.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative topic configuration reference for cleanup.policy, retention.ms=-1, log compaction, and ACLs in Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">How to combine atomic database writes/OCC with reliable event publishing into Kafka without dual-write bugs.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Processing 1 Trillion Messages with Kafka (2022)</span><span class="lc-sub">How Cloudflare runs Kafka as a strict inter-service event backbone with one Protobuf schema per topic across 14 clusters.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Automatic Restarts for Unhealthy Kafka Consumers (2023)</span><span class="lc-sub">Why simple connection health checks miss stuck consumers and why CQRS Read Models need offset-progress monitoring.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.4 · Xử lý luồng</span>
<h2>Event sourcing và CQRS thật sự đòi hỏi gì ở Kafka — và Kafka dừng lại ở đâu</h2>
<p class="lead">Vì Apache Kafka lưu một nhật ký chỉ ghi nối (append-only log) bất biến, rất nhiều đội dự án lập tức nảy ra ý tưởng đầy cám dỗ: <em>"Tuyệt! Bỏ luôn PostgreSQL, dùng Kafka làm Event Store cho Event Sourcing rồi dựng CQRS lên trên!"</em> Lên production, đường tắt đó vỡ rất nhanh. Bài học này tách rạch ròi những gì Kafka làm cực tốt cho <strong>Event Sourcing (Lưu trữ theo chuỗi sự kiện)</strong> và <strong>CQRS (Tách mô hình Ghi và mô hình Đọc)</strong> — phát tán sự kiện, giữ nhật ký vô hạn hoặc snapshot nén theo khoá, và dựng các <strong>Read Model (mô hình đọc)</strong> siêu nhanh, dựng lại được bằng <code>KTable</code> — khỏi những gì Kafka <em>KHÔNG làm nổi một mình</em>, đặc biệt là <strong>khoá lạc quan theo thực thể (Optimistic Concurrency Control — OCC)</strong>, rồi chốt mô hình lai đang chạy thực tế ngoài công ty.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Software Architecture 4.3 — Kiến trúc hướng sự kiện như một phong cách</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4 — Khoá dòng, lost update và deadlock</a> và <a href="/courses/nestjs/learn?lessonSlug=nst-6-5-chong-dat-trung">NestJS 6.5 — Không đặt trùng: ràng buộc, exclusion constraint và optimistic locking</a>: bạn đã nắm phong cách hướng sự kiện (Broker vs Mediator), vì sao ghi đồng thời gây lost update (mất cập nhật), và cách ràng buộc <code>UNIQUE</code> hay cột phiên bản chặn đặt trùng trong SQL. <strong>Bài này không giảng lại phần nền đó</strong> — mà đi thẳng vào những đòi hỏi cụ thể của Event Sourcing và CQRS đặt lên hạ tầng Apache Kafka: retention/compaction, dựng <code>KTable</code> projection, và 4 giới hạn chí mạng về đồng thời/chỉ mục.</p></div>

<p><em>Ranh giới khoá học:</em> thiết kế mẫu kiến trúc Event Sourcing và CQRS bài bản (aggregate, chiến lược snapshot, nâng phiên bản sự kiện) bạn <strong>sẽ học kỹ ở</strong> <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Software Architecture 9.4 — CQRS</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-5-event-sourcing">Software Architecture 9.5 — Event Sourcing</a> (cùng bốn nghĩa của chữ "event-driven" ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-1-bon-nghia">Software Architecture 8.1</a>). Ở đây ta đứng đúng góc nhìn <strong>tầng Kafka</strong>: cấu hình topic ra sao, dựng Read Model bằng <code>KTable</code> thế nào, và vì sao Kafka không thay thế được Event Store hoàn chỉnh.</p>

<h3>1. Event Sourcing và CQRS trong 2 phút — và mỗi mẫu đòi hỏi gì ở Kafka?</h3>
<p>Trước khi chỉnh bất kỳ tham số Kafka nào, hãy tách bạch hai mẫu thiết kế mà người mới cực hay gộp làm một:</p>
<ul>
  <li><strong>Event Sourcing (Lưu trữ theo chuỗi sự kiện):</strong> Thay vì ghi đè một dòng trạng thái hiện tại (<code>UPDATE wallets SET balance = 200000</code>), bạn lưu từng bước thay đổi thành các sự thật bất biến nối tiếp nhau (<code>WalletOpened +500k</code>, <code>DepositHeld -200k</code>, <code>DepositHeld -150k</code>, …). Trạng thái hiện tại của thực thể được tính bằng cách phát lại (replay) các sự kiện từ phiên bản 1 (hoặc từ bản chụp snapshot gần nhất).</li>
  <li><strong>CQRS — Command Query Responsibility Segregation (Tách mô hình Ghi và mô hình Đọc):</strong> Bạn tách riêng <strong>Write Model (Mô hình Ghi)</strong> — nơi nhận lệnh (command) và canh giữ bất biến nghiệp vụ kiểu "số dư ví cọc không bao giờ được âm" — khỏi một hoặc nhiều <strong>Read Model / Projection (Mô hình Đọc / Bảng chiếu)</strong> chuyên phục vụ truy vấn hiển thị cực nhanh, được cập nhật bất đồng bộ từ dòng sự kiện.</li>
</ul>

<p><strong>Liên tưởng đời thường:</strong> CRUD truyền thống giống một <strong>tấm bảng trắng viết phấn xoá được</strong>, chỉ ghi con số dư ví cọc hiện tại của sinh viên (<code>200.000đ</code>) — lúc sinh viên khiếu nại <em>"vì sao thứ Ba tuần trước em bị trừ 50.000đ?"</em> thì dấu vết đã bị xoá sạch. <strong>Event Sourcing</strong> là <strong>cuốn sổ kế toán đóng gáy của ngân hàng</strong>: mọi bút toán cộng/trừ viết bằng mực không tẩy, không bao giờ xoá dòng cũ; số dư chỉ là tổng cộng dồn mọi dòng trong sổ. Còn <strong>CQRS</strong> là đặt <strong>nhiều bảng tổng hợp chuyên dụng</strong> ở các phòng khác nhau — màn hình tra cứu tức thì cho sinh viên (<code>KTable</code> / Redis), bảng đối soát cuối tháng cho kế toán (PostgreSQL), và quầy tìm kiếm toàn văn (Elasticsearch) — tất cả đều cập nhật từ cùng một cuốn sổ gốc đó.</p>

<div class="callout warn"><p><strong>Bạn hoàn toàn có thể (và đa số nên) dùng CQRS mà KHÔNG cần Event Sourcing toàn phần!</strong> Ở các đội Node.js và Spring Boot thực tế, hầu hết dịch vụ vẫn giữ bảng trạng thái bình thường trong PostgreSQL (Write Model), phát sự kiện miền an toàn bằng mẫu Transactional Outbox + Debezium CDC (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>), rồi dùng Kafka + <code>KTable</code> / consumer sink để nuôi các Read Model đọc cực nhanh. Chỉ dùng Event Sourcing toàn phần khi nghiệp vụ thật sự đòi lịch sử kiểm toán tuyệt đối, du hành thời gian về trạng thái ngày cũ, hoặc quy định pháp lý tài chính.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng Ghi (Write Side / Command API)</span><span class="lz-v">API Express / Spring Boot kiểm tra lệnh và giữ chặt bất biến theo từng thực thể (ví dụ số dư &gt;= 0) trên Event Store hoặc CSDL giao dịch thật có <code>UNIQUE(aggregate_id, version)</code> (hoặc nếu muốn bỏ hẳn CSDL thì đi theo mẫu single-writer qua command topic — xem Mục 4).</span></div>
  <div class="lz-layer"><span class="lz-k">Cầu nối Outbox + CDC</span><span class="lz-v">Ghi sự kiện đã duyệt cùng một dòng Outbox trong CÙNG giao dịch SQL; Debezium đọc WAL đã commit đẩy sang Kafka, loại lỗi ghi kép DB↔Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>). Vì giao hàng sang Kafka vẫn là at-least-once (có thể lặp khi connector khởi động lại), consumer phía sau vẫn phải luỹ đẳng (xem Mục 5).</span></div>
  <div class="lz-layer"><span class="lz-k">Xương sống Kafka</span><span class="lz-v">Phân phối sự kiện miền đúng thứ tự theo khoá (<code>retention.ms=-1</code> nếu cần replay vô hạn, hoặc lưu hữu hạn khi PostgreSQL giữ lịch sử gốc) kèm topic Snapshot nén riêng nếu cần.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Đọc (CQRS Read Models)</span><span class="lz-v">Nhiều consumer group độc lập — Kafka Streams <code>KTable</code> + RocksDB, consumer Node.js ghi PostgreSQL/Redis, hoặc Connect sink sang Elasticsearch (<a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a>) — đều dựng lại được từ offset 0.</span></div>
</div>

<h3>2. Đòi hỏi 1 của Event Sourcing: Retention vô hạn vs cái bẫy chết người <code>cleanup.policy=compact</code></h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>, bạn đã nắm hai chính sách dọn log của Kafka: <code>delete</code> (mặc định, xoá các segment đã đóng cũ hơn <code>retention.ms=604800000</code> — 7 ngày) và <code>compact</code> (nén nhật ký theo khoá, chỉ giữ bản ghi mới nhất cho mỗi key). Khi mới đưa Event Sourcing lên Kafka, gần như đội nào cũng dễ dính một trong hai lỗi cấu hình chết người sau:</p>
<ol>
  <li><strong>Sai lầm A — Bật <code>cleanup.policy=compact</code> lên chính Event Log:</strong> Mọi sự kiện của ví cọc <code>wallet:SV-101</code> đều mang chung partition key <code>wallet:SV-101</code> để giữ thứ tự trong cùng một partition (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>). Nếu bạn bật <code>compact</code> trên topic đó, <strong>Log Cleaner</strong> (nhóm luồng chạy nền trên broker Kafka chuyên gom và nén các segment cũ; xem <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>) sẽ hiểu mỗi bản ghi mới <em>thay thế hoàn toàn</em> bản ghi cũ của key <code>wallet:SV-101</code>! Compaction chạy bất đồng bộ, chỉ tác động lên các segment đã đóng (KHÔNG bao giờ chạm segment đang ghi — active segment) và còn phụ thuộc ngưỡng như <code>min.cleanable.dirty.ratio</code>; nhưng ngay khi segment cũ cuộn (roll) và được nén, Log Cleaner sẽ âm thầm xoá sạch <code>WalletOpened (+500k)</code>, <code>DepositHeld (-200k)</code>, <code>DepositRefunded (+200k)</code> rồi chỉ chừa lại <strong>đúng mảnh chênh lệch cuối cùng</strong> (<code>DepositHeld -100k</code>). Ngoài ra, trên topic <code>compact</code>, một bản ghi có key kèm <code>value=null</code> được gọi là <strong>tombstone (bia mộ)</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>) — nó ra lệnh cho Log Cleaner xoá sạch hoàn toàn key đó sau thời hạn <code>delete.retention.ms</code>. <strong>Event Log tuyệt đối không bao giờ nên có tombstone</strong>; nếu đóng ví hãy ghi một sự kiện miền tường minh (như <code>WalletClosed</code>)!</li>
  <li><strong>Sai lầm B — Để nguyên mặc định <code>retention.ms=604800000</code> (7 ngày):</strong> Demo đồ án 5 ngày chạy mượt không tì vết. Cần nắm đúng cơ chế đĩa của Kafka: Kafka xoá dữ liệu theo <strong>segment đã đóng</strong>, không bao giờ xoá lẻ từng bản ghi. Segment đang ghi (active) không bao giờ bị xoá, và <code>segment.bytes</code> mặc định là 1 GiB — nên một topic nhỏ xíu chỉ vài bản ghi như bản demo này sẽ chưa mất gì đúng "ngày thứ 8". Trên hệ thống thật có lưu lượng đều, mốc xoá xảy ra khi segment đã cuộn đóng (theo <code>segment.ms</code> hoặc <code>segment.bytes</code>) <strong>và</strong> mọi bản ghi trong segment đó đều đã quá hạn <code>retention.ms</code>. Rủi ro vẫn hoàn toàn có thật — chỉ là không xảy ra chính xác từng ngày như đồng hồ bấm giờ — và một khi segment đóng chứa <code>WalletOpened (+500k)</code> bị cắt bỏ, mọi Read Model mới đọc lại từ đầu topic sẽ hụt gốc lịch sử và tính sai toàn bộ số dư.</li>
</ol>

<p><strong>Quy tắc vàng cần thuộc lòng:</strong></p>
<ul>
  <li><strong>Topic Event Log</strong> (chứa các sự kiện thay đổi/delta: <em>"chuyện gì vừa xảy ra"</em>) muốn phát lại đầy đủ bắt buộc phải dùng <code>cleanup.policy=delete</code> kết hợp <strong>lưu trữ vô hạn</strong>: <code>retention.ms=-1</code> và <code>retention.bytes=-1</code> (hoặc giữ lịch sử dài hạn trong CSDL Event Store gốc rồi để Kafka lưu hữu hạn), và tuyệt đối không phát <code>tombstone</code> (<code>value=null</code>).</li>
  <li><strong>Topic Compaction (<code>cleanup.policy=compact</code>)</strong> CHỈ dùng cho <strong>topic Snapshot trạng thái</strong> (<em>"trạng thái đầy đủ của <code>wallet:SV-101</code> tại version 4 là 350.000đ, tính tới partition 0 offset 3"</em>) hoặc mẫu <strong>Event-Carried State Transfer (ECST — Chuyển trạng thái kèm sự kiện)</strong> — kiểu sự kiện mà mỗi bản ghi mang trọn bộ trạng thái hiện tại của thực thể để dịch vụ phía sau tự cập nhật bản sao cục bộ mà không cần gọi ngược lại dịch vụ gốc — tuyệt đối không dùng cho mảnh delta!</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Vai trò Topic</th>
      <th>Nội dung bản ghi (Payload)</th>
      <th>Cấu hình Kafka đúng</th>
      <th>An toàn để Replay Event Sourcing?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Event Log miền</strong> (<code>labflow.wallet.events</code>)</td>
      <td>Sự kiện delta bất biến (<code>WalletOpened</code>, <code>DepositHeld</code>) — không có tombstone</td>
      <td><code>cleanup.policy=delete</code>, <code>retention.ms=-1</code>, <code>retention.bytes=-1</code></td>
      <td>Có — giữ nguyên toàn bộ lịch sử (cần theo dõi dung lượng đĩa / Tiered Storage).</td>
    </tr>
    <tr>
      <td><strong>Topic Snapshot trạng thái</strong> (<code>labflow.wallet.snapshots</code>)</td>
      <td>Bản chụp đầy đủ kèm partition &amp; offset (<code>&#123;partition:0, lastIncludedOffset:3, version:4, balance:350000&#125;</code>)</td>
      <td><code>cleanup.policy=compact</code></td>
      <td>Tăng tốc khởi động: nạp snapshot, gọi <code>seek(partition, lastIncludedOffset + 1)</code> rồi quét <strong>đuôi cả partition</strong> và lọc theo <code>key</code>.</td>
    </tr>
    <tr>
      <td><strong>Cấu hình SAI: Compact lên Delta Log</strong></td>
      <td>Sự kiện delta cùng <code>key=walletId</code></td>
      <td><code>cleanup.policy=compact</code> (SAI!)</td>
      <td><strong>KHÔNG — xoá sạch các bước delta trước đó</strong> (và tombstone xoá trắng key), làm hỏng toàn bộ replay và sổ kiểm toán.</td>
    </tr>
  </tbody>
</table>

<p>Hãy tự tay chạy Mô phỏng 1 trên máy để nhìn tận mắt số dư ví cọc bị hỏng ra sao ở hai cấu hình sai so với cấu hình chuẩn. <strong>Lưu ý quan trọng:</strong> Mô phỏng 1 mô hình hoá compaction và retention <strong>ở mức bản ghi</strong> (giả định các segment cũ đã roll và được nén/xoá) để bạn thấy rõ phép tính sai lệch mà không phải sinh hàng GiB tệp segment. Đồng thời chú ý Phần C: Kafka không thể <code>seek</code> theo <code>version</code> của thực thể mà chỉ <code>seek</code> được theo <code>(partition, offset)</code>. Vì vậy snapshot bắt buộc lưu kèm <code>(partition, lastIncludedOffset)</code>; consumer gọi <code>seek(partition, offset + 1)</code> rồi quét <strong>đuôi của cả partition</strong> (bao gồm cả bản ghi của key khác như <code>wallet:SV-202</code>) và lọc lấy <code>wallet:SV-101</code> — đây chính là bước đệm dẫn sang Giới hạn số 2 ở Mục 4 (thuần Node.js, kết quả tất định đo trên máy soạn macOS arm64, Node v26.8.1):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-8-4-event-sourcing/01-mo-phong-retention-vs-compaction-es.mjs (mô phỏng mức bản ghi)</span>
const compactedMap = new Map();
for (const ev of partition0Log) compactedMap.set(ev.key, ev); <span class="tok-comment">// mô phỏng sau khi segment đóng bị compact: chỉ còn delta cuối mỗi key!</span>
const compactedBalance = replayEvents([...compactedMap.values()].filter((ev) =&gt; ev.key === TARGET_KEY));

const cutoffDay = NOW_DAY - RETENTION_DAYS; <span class="tok-comment">// mô phỏng khi các segment đã roll có mọi bản ghi quá hạn retention.ms</span>
const retainedBalance = replayEvents(partition0Log.filter((ev) =&gt; ev.day &gt;= cutoffDay &amp;&amp; ev.key === TARGET_KEY));

<span class="tok-comment">// Cấu hình đúng: snapshot lưu (partition, lastIncludedOffset); consumer seek(offset+1) rồi lọc key trên đuôi cả partition</span>
const snap = snapshotTopic.get(TARGET_KEY);
const seekOffset = snap.lastIncludedOffset + 1;
const partitionTail = partition0Log.filter((ev) =&gt; ev.offset &gt;= seekOffset);
const matchedTailEvents = partitionTail.filter((ev) =&gt; ev.key === TARGET_KEY);
const fastReplayBalance = replayEvents(matchedTailEvents, snap.balance);</code></pre>
<pre><code class="language-bash">node chay/kafka-8-4-event-sourcing/01-mo-phong-retention-vs-compaction-es.mjs</code></pre>
<div class="out">[MÔ PHỎNG MỨC BẢN GHI — không phải Kafka thật; Kafka thật xoá/compact theo segment đã đóng, không chạm segment active]
Cấu hình: NOW_DAY=Ngày 10 | RETENTION_DAYS=7d | SNAPSHOT_AT_VERSION=4 | partition0=8 bản ghi (6 của wallet:SV-101)
Đáp án chuẩn (Event Log đầy đủ 6/6 sự kiện của wallet:SV-101): sốDư=200,000đ

--- A. Bẫy bật cleanup.policy=compact lên chính Event Log (sau khi segment đóng được nén) ---
  Còn lại cho wallet:SV-101: 1/6 sự kiện (mất 5 sự kiện lịch sử!)
  Bản ghi duy nhất sót lại: offset=7 v6 DepositHeld (-100,000đ)
  Replay từ offset 0 -&gt; sốDư=-100,000đ | saiLệch=-300,000đ

--- B. Bẫy giữ mặc định cleanup.policy=delete + retention.ms=7 ngày (giả định segment Ngày &lt; 3 đã roll &amp; quá hạn) ---
  Còn lại cho wallet:SV-101: 3/6 sự kiện (mất 3)
  Replay từ log-start-offset -&gt; sốDư=50,000đ | saiLệch=-150,000đ

--- C. ĐÚNG: Event Log retention.ms=-1 (delete) + Snapshot Topic riêng (compact) ---
  Event Log gốc (labflow.wallet.events): giữ 6/6 sự kiện của wallet:SV-101 (mất 0)
  Snapshot (labflow.wallet.snapshots, compact): key=wallet:SV-101 -&gt; partition=0, lastIncludedOffset=3, version=4, balance=350,000đ
  Consumer seek(partition=0, offset=4) -&gt; quét đuôi cả partition 4 bản ghi (offset 4..7), lọc lấy 2 sự kiện của wallet:SV-101 (bỏ qua 2 bản ghi key khác)
  Số dư sau replay nối đuôi -&gt; sốDư=200,000đ | saiLệch=0đ</div>

<p>Nhìn thẳng vào cả hai bài học trong output: khi segment đóng bị nén hoặc quá hạn, bật <code>compact</code> lên topic delta xoá mất 5/6 sự kiện của <code>wallet:SV-101</code> và cho ra số dư giả <code>-100.000đ</code> (<code>saiLệch=-300.000đ</code>), còn giữ retention 7 ngày cho ra <code>50.000đ</code> (<code>saiLệch=-150.000đ</code>). Ở Phần C, snapshot lưu rõ <code>partition=0, lastIncludedOffset=3</code> để consumer gọi <code>seek(partition=0, offset=4)</code>, quét <strong>4 bản ghi ở đuôi cả partition</strong> (offset <code>4..7</code>), bỏ qua 2 bản ghi của <code>wallet:SV-202</code> và cộng đúng 2 sự kiện khớp <code>wallet:SV-101</code> để đạt <code>saiLệch=0đ</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng đặt <code>retention.ms=-1</code> là "lưu miễn phí mãi mãi" trên đĩa broker.</strong> Lưu vô hạn đồng nghĩa dung lượng ổ đĩa trên các broker Kafka chỉ có tăng lên từng ngày cho tới khi chạm 100% làm sập cụm. Trên production, mọi topic đặt <code>retention.ms=-1</code> đều phải đi kèm quy hoạch dung lượng + cảnh báo đĩa (Chương 9), tính năng <strong>Tiered Storage (Lưu trữ phân tầng)</strong> đẩy các segment cũ đã đóng lên object storage như S3 (cần bật ở cả broker và topic; không áp dụng cho topic <code>compact</code> — xem tài liệu chính thức), hoặc chỉ giữ lịch sử vĩnh viễn ở CSDL Event Store / kho dữ liệu S3 rồi giữ Kafka lưu hữu hạn (14–30 ngày).</p></div>

<h3>3. Đòi hỏi 2 (Nửa CQRS Read Side): Dựng mô hình đọc bằng <code>KTable</code> và dựng lại từ offset 0</h3>
<p>Nếu Kafka yếu ở vai trò Event Store ghi giao dịch, thì ở nửa <strong>CQRS Read Side (mô hình đọc)</strong>, Kafka lại toả sáng rực rỡ. Vì sao? Vì Kafka cho phép <strong>nhiều consumer group độc lập</strong> cùng đọc một dòng sự kiện chuẩn thứ tự theo tốc độ riêng — và tua ngược về <code>offset=0</code> bất cứ lúc nào bạn ra mắt màn hình mới, sửa bug tính toán, hay đổi sang công nghệ CSDL đọc khác.</p>

<p>Với <strong>Kafka Streams</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a>), bạn gấp trực tiếp một dòng sự kiện (<code>KStream</code> gồm <code>BookingCreated</code>, <code>BookingConfirmed</code>, <code>BookingCancelled</code>, <code>LateFeeAdded</code>) thành một CQRS Read Model được vật hoá bằng <code>groupByKey().aggregate()</code> lưu trên <strong>RocksDB State Store</strong> cục bộ (một <code>KTable</code>):</p>
<ul>
  <li><strong>Tra cứu O(1) tại chỗ (Interactive Queries — Truy vấn tương tác):</strong> Dịch vụ đọc cục bộ từ RocksDB qua <code>ReadOnlyKeyValueStore</code>, không qua mạng tới PostgreSQL chính nên độ trễ rất thấp (chưa đo trong bài). (Nếu khoá nằm ở partition do instance khác giữ, API <code>queryMetadataForKey</code> của Kafka Streams chỉ đúng địa chỉ host giữ khoá đó để chuyển tiếp request HTTP.)</li>
  <li><strong>Dựng Read Model đa ngôn ngữ cho đội Node.js &amp; Java:</strong> Không dùng JVM Kafka Streams? Một consumer group Node.js bình thường (KafkaJS hoặc <code>@confluentinc/kafka-javascript</code> ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>) hay Kafka Connect sink (<a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a>) cũng đạt đúng sức mạnh CQRS khi chiếu sự kiện Kafka vào bảng đọc tối ưu trên PostgreSQL, bảng băm Redis hay chỉ mục Elasticsearch.</li>
  <li><strong>Tái dựng không downtime (Blue/Green Rebuild):</strong> Giả sử Projection v1 có bug (ví dụ quên trừ <code>activeBookings</code> khi gặp sự kiện <code>BookingCancelled</code>). Bạn không cần viết những câu SQL vá dữ liệu đầy rủi ro lên bảng production. Chỉ việc bật một consumer group hoàn toàn mới (<code>rm-room-stats-v2</code>) đặt <code>auto.offset.reset=earliest</code>, cho nó đọc lại từ <code>offset=0</code> vào bảng/store mới tới khi <code>lag=0</code>, đối chiếu số liệu rồi chuyển luồng đọc từ v1 sang v2!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Ghi lệnh</span><span class="lz-t">Write Side duyệt sự kiện</span><span class="lz-d">API kiểm tra bất biến, ghi sự kiện vào PostgreSQL + Outbox, trả HTTP 201 kèm mã <code>version</code> / mốc sự kiện.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Kafka Log</span><span class="lz-t">Dòng sự kiện theo khoá</span><span class="lz-d"><code>labflow.bookings.events</code> phát tán cùng một dòng sự kiện bất biến cho mọi nhóm Read Model độc lập.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Chiếu dữ liệu</span><span class="lz-t">KTable &amp; CSDL đọc</span><span class="lz-d">Nhóm 1 gấp thành <code>KTable</code> (tra cứu đơn O(1)); Nhóm 2 tính thống kê phòng; Nhóm 3 đẩy sang Elasticsearch.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Dựng lại</span><span class="lz-t">Sửa bug bằng nhóm v2</span><span class="lz-d">Chạy <code>rm-room-stats-v2</code> từ <code>offset=0</code> vào bảng sạch; chuyển lưu lượng đọc êm ru khi <code>lag=0</code>.</span></div>
</div>

<p><strong>Cái giá không thể tránh của CQRS — Nhất quán cuối cùng (Eventual Consistency / Read-Your-Own-Writes):</strong> Vì Read Model đọc Kafka bất đồng bộ, luôn tồn tại một khoảng trễ (thường vài mili-giây, đôi khi vài giây lúc lag tăng) giữa lúc Write Side ghi xong <code>BOOK-105</code> ở <code>offset=9</code> và lúc <code>KTable</code> commit tới offset <code>10</code>. Lưu ý tránh nhầm lệch 1 offset: <strong>bản ghi <code>offset=9</code> chỉ nhìn thấy được khi <code>committedOffset &gt;= 10</code>, vì <code>committedOffset</code> trong Kafka là offset kế tiếp sẽ đọc</strong> (nên token đợi là <code>waitForCommitted = offsetGhi + 1 = 10</code> — nếu mới <code>committedOffset=9</code> thì bản ghi 9 vẫn chưa được xử lý!). Nếu giao diện Next.js/React vừa gọi <code>POST /bookings</code> xong liền nhảy ngay sang <code>GET /bookings/BOOK-105</code>, Read Model hoàn toàn có thể trả <strong><code>404 STALE_READ</code> (đọc dữ liệu cũ)</strong>!</p>

<p>Chạy Mô phỏng 2 để tận mắt thấy cả hai hiện tượng: khoảng trống <code>404 STALE_READ</code> (cùng cách đợi mốc <code>waitForCommitted &gt;= 10</code> đuổi kịp) và màn Blue/Green Rebuild sửa bug v1 → v2 từ offset 0 (thuần Node.js, kết quả tất định đo trên máy soạn macOS arm64, Node v26.8.1):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-8-4-event-sourcing/02-mo-phong-cqrs-ktable-projection.mjs (gấp KTable + rebuild v2)</span>
function buildBookingKTable(events, upToOffset) {
  const ktable = new Map();
  let lastOffset = -1;
  for (const ev of events) {
    if (ev.offset &gt; upToOffset) break;
    lastOffset = ev.offset;
    const prev = ktable.get(ev.key) ?? { bookingId: ev.key, room: ev.room, status: 'NEW', totalFee: 0, version: 0 };
    const next = { ...prev, version: prev.version + 1, lastOffset: ev.offset };
    if (ev.type === 'BookingCreated') next.status = 'PENDING';
    if (ev.type === 'BookingConfirmed') next.status = 'CONFIRMED';
    if (ev.type === 'BookingCancelled') next.status = 'CANCELLED';
    if (ev.type === 'LateFeeAdded') next.totalFee += ev.fee;
    ktable.set(ev.key, next);
  }
  return { ktable, committedOffset: lastOffset + 1 };
}</code></pre>
<pre><code class="language-bash">node chay/kafka-8-4-event-sourcing/02-mo-phong-cqrs-ktable-projection.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình: topic=labflow.bookings.events (10 sự kiện, offset 0..9) | READ_MODEL_LAG=2

--- 1. Read Model 1 (KTable trạng thái từng đơn đặt) &amp; Eventual Consistency ---
  [KTable] BOOK-101 | room=LAB-A101 | status=CONFIRMED | fee=0đ | version=2
  [KTable] BOOK-102 | room=LAB-A101 | status=CANCELLED | fee=0đ | version=2
  [KTable] BOOK-103 | room=LAB-B202 | status=CONFIRMED | fee=50000đ | version=3
  [KTable] BOOK-104 | room=LAB-C303 | status=PENDING | fee=0đ | version=1
  Trạng thái consumer group rm-booking-ktable: committedOffset=8 | logEndOffset=10 | lag=2
  UI vừa ghi BOOK-105 (offset=9), lập tức GET /bookings/BOOK-105 -&gt; 404 STALE_READ (Read Model mới committedOffset=8, cần committedOffset&gt;=10 mới thấy bản ghi offset=9!)
  Sau khi chờ waitForCommitted&gt;=10 đuổi kịp (committedOffset=10, lag=0): GET /bookings/BOOK-105 -&gt; 200 OK (status=PENDING, lastOffset=9)

--- 2. Read Model 2 (Projection theo phòng): Rebuild v1 (bug) -&gt; v2 từ offset 0 ---
  LAB-A101: v1(bug) active=3 cancelled=1 | v2(rebuild từ offset 0) active=2 cancelled=1 fee=0đ | lệchActive=+1
  LAB-B202: v1(bug) active=1 cancelled=0 | v2(rebuild từ offset 0) active=1 cancelled=0 fee=50000đ | lệchActive=+0
  LAB-C303: v1(bug) active=1 cancelled=0 | v2(rebuild từ offset 0) active=1 cancelled=0 fee=0đ | lệchActive=+0
  Kết quả Blue/Green Rebuild: nhóm rm-room-stats-v2 đọc lại đủ 10 sự kiện từ offset=0, sửa sạch sai lệch mà KHÔNG chạm Write Side.</div>

<p>Đọc kỹ cả hai phần output: chỉ cần <code>rm-booking-ktable</code> trễ 2 offset (<code>committedOffset=8</code> so với <code>logEndOffset=10</code>), lệnh đọc <code>BOOK-105</code> ngay sau khi ghi dính <code>404 STALE_READ</code> — và chờ Read Model đạt mốc <code>waitForCommitted &gt;= 10</code> (<code>committedOffset = offsetGhi + 1 = 10</code>, <code>lag=0</code>) liền trả về <code>200 OK</code>. Ở nửa dưới, nhóm <code>rm-room-stats-v2</code> quét lại đúng 10 sự kiện từ offset 0 đã sửa sạch lỗi dư <code>+1</code> lượt đặt trên phòng <code>LAB-A101</code> mà không hề đụng một dòng nào bên Write Side.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhét tác dụng phụ ra ngoài (gửi email, trừ thẻ, gọi webhook) vào chung hàm dựng CQRS Projection.</strong> Một bộ chiếu Read Model BẮT BUỘC phải là hàm thuần tuý chỉ đọc sự kiện và ghi vào chính bảng đọc của nó. Nếu ai đó tiện tay viết thêm dòng <code>emailService.sendConfirmation(ev)</code> trong consumer dựng bảng thống kê, thì sáu tháng sau khi bạn chạy Blue/Green Rebuild cho <code>rm-room-stats-v2</code> từ offset 0 qua 50.000 sự kiện lịch sử, hệ thống sẽ xả thẳng 50.000 email xác nhận cũ tới toàn bộ sinh viên học kỳ trước! Luôn tách riêng dịch vụ gửi thông báo thành consumer group riêng, có chốt chống trùng và kiểm hạn tươi trước khi bắn ra ngoài.</p></div>

<h3>4. Vì sao Kafka KHÔNG phải một Event Store hoàn chỉnh — 4 giới hạn chí mạng (trọng tâm: thiếu khoá lạc quan theo thực thể)</h3>
<p>Giờ là câu hỏi kiến trúc quan trọng nhất cả bài: <em>"Nếu Kafka lưu vô hạn được bằng <code>retention.ms=-1</code>, tại sao ta không bỏ luôn PostgreSQL hay EventStoreDB mà dùng thẳng Kafka làm Event Store?"</em></p>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung hai trợ giảng đứng ở hai đầu bàn trực phòng lab. Cả hai cùng nhìn thẻ cọc của sinh viên <code>SV-101</code> và thấy còn <strong>200.000đ (phiên bản 2)</strong>. Trong cùng một mili-giây, cả hai đều duyệt cho sinh viên mượn thiết bị cọc 150.000đ rồi thả tờ phiếu trừ tiền vào khe hộp thư Kafka. Kafka là một <strong>ống thả phiếu siêu tốc</strong>, KHÔNG phải thủ quỹ kiểm sổ: nó đóng số thứ tự liên tiếp (<code>offset=10002</code>, <code>offset=10003</code>) rồi thả CẢ HAI tờ phiếu vào hộp mà không bao giờ kiểm xem đã có ai ghi <code>version 3</code> cho <code>SV-101</code> hay chưa! Tối đến cộng sổ lại, số dư của sinh viên tụt xuống <strong><code>-100.000đ</code></strong> — bất biến nghiệp vụ đã vỡ vĩnh viễn.</p>

<p>Cụ thể, Apache Kafka thiếu <strong>4 năng lực cốt lõi</strong> mà một Event Store thực thụ (như bảng <code>domain_events</code> trong PostgreSQL hay EventStoreDB/KurrentDB) có sẵn:</p>
<ol>
  <li><strong>Không có Khoá lạc quan theo thực thể (Per-Entity Optimistic Concurrency Control — OCC):</strong> Một Event Store thật cho phép ghi có điều kiện: <em>"Chỉ nối sự kiện <code>DepositHeld</code> vào dòng <code>wallet:SV-101</code> NẾU phiên bản hiện tại của nó vẫn đúng là <code>expectedVersion = 2</code>; nếu đã có người ghi lên 3 thì từ chối nguyên tử."</em> Yêu cầu <code>ProduceRequest</code> của Kafka <strong>không hề có kiểm tra điều kiện theo phiên bản cũ của key</strong>. Kể cả khi bạn bật <code>enable.idempotence=true</code> hay Kafka Transactions (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>), hai cơ chế đó chỉ chống gửi lặp từ <em>một</em> producer hoặc gộp ghi nhiều topic nguyên tử — chúng <strong>không chặn được</strong> hai pod backend khác nhau cùng ghi hai sự kiện xung đột vào chung một key!</li>
  <li><strong>Không đọc được lịch sử của MỘT thực thể trong O(1):</strong> Để duyệt lệnh rút cọc mới của <code>wallet:SV-101</code>, Write Side cần nạp lại <em>riêng</em> các sự kiện của <code>wallet:SV-101</code> để biết số dư hiện tại. Nhưng Kafka chỉ đánh chỉ mục theo <code>(partition, offset)</code>, <strong>không</strong> đánh chỉ mục theo <code>key</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>). Muốn lấy 2 sự kiện của một sinh viên trong partition chứa 10.000 sự kiện trộn lẫn, bạn buộc phải quét cả 10.000 bản ghi (hoặc giữ cache <code>KTable</code> trên Write Side — nhưng lúc rebalance hoặc lag thì chính cache đó lại bị trễ, gây ra lỗ hổng đua ghi!).</li>
  <li><strong>Không thể tạo "mỗi thực thể một topic":</strong> Người mới hay hỏi: <em>"Vậy em tạo mỗi ví sinh viên một topic riêng cho gọn?"</em> Tuyệt đối không! Mỗi topic và partition đều tiêu tốn tệp mở (file descriptor), segment trên đĩa và siêu dữ liệu trong KRaft controller. Dù KRaft đã gỡ nút thắt ZooKeeper, số partition trên mỗi cụm vẫn có trần thực tế (phụ thuộc phần cứng và phiên bản Kafka — xem tài liệu chính thức), nên không bao giờ tạo nổi mỗi người dùng/thực thể một topic riêng.</li>
  <li><strong>Tăng số partition làm vỡ thứ tự replay vĩnh viễn:</strong> Ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>, bạn biết key được chia bằng <code>murmur2(key) % sốPartition</code>. Nếu hai năm sau bạn tăng số partition của topic Event Log vô hạn từ 6 lên 12, các sự kiện cũ của <code>wallet:SV-101</code> vẫn nằm chết ở Partition 2 trong khi sự kiện mới rơi sang Partition 8 — consumer đọc song song hai partition khi replay sẽ mất thứ tự nhân–quả vĩnh viễn!</li>
</ol>

<div class="callout warn"><p><strong>Câu hỏi phỏng vấn tiếp theo — "Nếu vẫn muốn bỏ hẳn CSDL và chỉ dùng Kafka để giữ bất biến thì làm thế nào?" (Mô hình Single-Writer):</strong> Thay vì để các pod API HTTP ghi thẳng vào topic sự kiện, API đẩy yêu cầu vào một <strong>command topic</strong> (topic lệnh) chia partition theo khoá thực thể (<code>walletId</code>). Vì Kafka giao mỗi partition cho tối đa <strong>một</strong> consumer hoặc instance Kafka Streams trong nhóm, đúng một chủ sở hữu partition duy nhất đó sẽ tuần tự hoá mọi lệnh của <code>wallet:SV-101</code>, kiểm bất biến dựa trên state store cục bộ (RocksDB / RAM) rồi mới ghi sự kiện hợp lệ sang topic sự kiện. Cách này khả thi ở các hệ xử lý luồng thuần tuý nhưng đi kèm 3 hạn chế nặng: (1) <strong>dừng xử lý lúc rebalance</strong> mỗi khi pod khởi động lại hoặc scale để chủ mới khôi phục state, (2) <strong>rủi ro zombie instance</strong> (một chủ cũ bị treo GC tỉnh dậy ghi đè quyết định cũ nếu không chặn bằng Kafka Transactions / <code>exactly_once_v2</code>), và (3) <strong>tăng độ trễ đầu–cuối</strong> cùng trải nghiệm bất đồng bộ (command/reply) thay vì trả thẳng HTTP <code>201</code>/<code>409</code> tức thì.</p></div>

<p><strong>Kiến trúc Lai chuẩn thực chiến ngoài công ty:</strong> Hãy để mỗi công cụ làm đúng sở trường của nó! Dùng <strong>PostgreSQL</strong> (bảng <code>domain_events</code> có <code>UNIQUE(aggregate_id, version)</code> + Transactional Outbox) hoặc Event Store chuyên dụng làm <strong>Event Store bên Write Side</strong>, rồi dùng Debezium CDC (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) đẩy các sự kiện đã commit sang <strong>Kafka</strong> để nuôi toàn bộ hệ CQRS Read Model phía sau:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nạp sự kiện 1 thực thể qua B-Tree Index (PostgreSQL)</div><div class="lz-nsub">Truy vấn <code>WHERE aggregate_id = 'wallet:SV-101' ORDER BY version</code>. Postgres nhảy thẳng tới đúng 2 dòng qua chỉ mục mà không quét các thực thể khác.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ghi nối nguyên tử + Khoá lạc quan + Outbox</div><div class="lz-nsub">Trong CÙNG giao dịch SQL: <code>INSERT INTO domain_events(..., version = seen + 1)</code> VÀ <code>INSERT INTO outbox_events</code>. Yêu cầu ghi đua lập tức dính <code>SQLSTATE 23505</code> và rollback sạch.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Debezium CDC đẩy an toàn sang Kafka</div><div class="lz-nsub">Debezium đọc WAL của PostgreSQL (<code>pgoutput</code>) và chỉ đẩy những sự kiện đã commit lên <code>labflow.wallet.events</code> theo khoá <code>aggregate_id</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kafka nuôi không giới hạn các CQRS Read Model</div><div class="lz-nsub">Kafka Streams <code>KTable</code>, consumer Node.js, cache Redis và Elasticsearch sink đọc độc lập và dựng lại bất cứ lúc nào.</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Năng lực</th>
      <th>Dùng thẳng Kafka làm Event Store</th>
      <th>PostgreSQL Event Store + Outbox + Kafka</th>
      <th>Event Store chuyên dụng (vd EventStoreDB)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Khoá lạc quan theo thực thể (<code>expectedVersion</code>)</strong></td>
      <td>Không (đua ghi làm vỡ bất biến)</td>
      <td>Có — <code>UNIQUE(aggregate_id, version)</code></td>
      <td>Có — kiểm <code>ExpectedRevision</code> gốc</td>
    </tr>
    <tr>
      <td><strong>Đọc lịch sử 1 thực thể</strong></td>
      <td>Quét cả partition O(N)</td>
      <td>B-tree Index Scan O(log N + k)</td>
      <td>Đọc thẳng stream thực thể O(k)</td>
    </tr>
    <tr>
      <td><strong>Hàng triệu thực thể (stream)</strong></td>
      <td>Phải dùng chung partition (cấm 1 topic/thực thể)</td>
      <td>Dễ dàng (dòng trong bảng có index)</td>
      <td>Thiết kế gốc cho hàng triệu stream</td>
    </tr>
    <tr>
      <td><strong>Phát tán đa dịch vụ &amp; xử lý luồng</strong></td>
      <td>Hạng nhất (KTable, Connect, Flink, nhiều group)</td>
      <td>Hạng nhất (qua Debezium CDC → Kafka)</td>
      <td>Cần cầu nối/connector đẩy sang Kafka cho luồng lớn</td>
    </tr>
    <tr>
      <td><strong>Chi phí vận hành đội nhỏ/vừa</strong></td>
      <td>Cao nếu tự chế mẹo vòng OCC</td>
      <td>Thấp — tận dụng ngay PostgreSQL + Kafka sẵn có</td>
      <td>Thêm 1 cụm CSDL mới phải học, backup và trực ca</td>
    </tr>
  </tbody>
</table>

<p>Giờ hãy chứng kiến cuộc đua ghi <strong>chạy thật</strong>: Demo 3 đặt Mô phỏng Kafka ghi trực tiếp cạnh một <strong>cụm PostgreSQL 14 THẬT</strong> (bật bằng <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>, cổng <code>20042</code>) chứa đúng 10.002 dòng thật cùng ràng buộc <code>UNIQUE(aggregate_id, version)</code> (đo thật trên máy soạn macOS arm64, Node v26.8.1 + PostgreSQL 14.19 — kế hoạch truy vấn và mã lỗi <code>SQLSTATE 23505</code> sẽ khớp y hệt trên máy bạn):</p>
<pre><code class="language-sql"><span class="tok-comment">-- Lược đồ SQL thật chạy trong Demo 3 (chay/kafka-8-4-event-sourcing/03-pg-vs-kafka-khoa-lac-quan.mjs)</span>
<span class="tok-keyword">CREATE TABLE</span> domain_events (
  seq_id       BIGSERIAL <span class="tok-keyword">PRIMARY KEY</span>,
  aggregate_id TEXT    <span class="tok-keyword">NOT NULL</span>,
  version      INT     <span class="tok-keyword">NOT NULL</span>,
  event_type   TEXT    <span class="tok-keyword">NOT NULL</span>,
  delta        INT     <span class="tok-keyword">NOT NULL</span>,
  created_at   TIMESTAMPTZ <span class="tok-keyword">NOT NULL DEFAULT</span> now(),
  <span class="tok-keyword">CONSTRAINT</span> domain_events_aggregate_id_version_key <span class="tok-keyword">UNIQUE</span> (aggregate_id, version)
);
<span class="tok-keyword">CREATE TABLE</span> outbox_events (
  id           BIGSERIAL <span class="tok-keyword">PRIMARY KEY</span>,
  aggregate_id TEXT <span class="tok-keyword">NOT NULL</span>,
  version      INT  <span class="tok-keyword">NOT NULL</span>,
  event_type   TEXT <span class="tok-keyword">NOT NULL</span>,
  payload      JSONB <span class="tok-keyword">NOT NULL</span>
);</code></pre>
<pre><code class="language-bash">node chay/kafka-8-4-event-sourcing/03-pg-vs-kafka-khoa-lac-quan.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật] Phần A: Dùng Kafka trực tiếp làm Event Store
  Trạng thái ban đầu wallet:SV-101: balance=200,000đ | version=2
  Chi phí nạp lại 1 thực thể từ partition: phải quét 10002 bản ghi để lấy 2 sự kiện của SV-101!
  2 request đồng thời cùng xin trừ 150,000đ (cùng expectedVersion=2):
  Kafka chấp nhận: 2/2 ghi (broker KHÔNG kiểm khoá lạc quan theo key)
  Số dư sau replay (4 sự kiện): -100,000đ -&gt; BẤT BIẾN VỠ! (Âm ví cọc / Double-spend)

[PostgreSQL 14 THẬT — qua cong-cu/pg-tam.mjs] Phần B: Event Store + Outbox với UNIQUE(aggregate_id, version)
  Tổng số dòng trong bảng domain_events: 10002 (gồm 2 sự kiện của SV-101 + 10000 sự kiện nền)
  Kế hoạch truy vấn nạp 1 thực thể: -&gt;  Bitmap Heap Scan on domain_events (actual rows=2 loops=1)
  Cả 2 request đọc thấy: balance=200,000đ | version=2, cùng thử ghi version=3:
    Request-A: COMMITTED (version=3, ghi kèm Outbox để Debezium đẩy sang Kafka)
    Request-B: BLOCKED_OCC (duplicate key domain_events_aggregate_id_version_key — SQLSTATE 23505)
  Kết quả cuối cùng của wallet:SV-101: sốSựKiện=3 | sốDư=50,000đ | sốBảnGhiOutboxĐẩySangKafka=1 | âmVí=0</div>

<p>Đối chiếu từng dòng hai nửa output — đây là bằng chứng đanh thép nhất bạn có thể mang vào bất kỳ buổi review thiết kế hay phỏng vấn nào:</p>
<ul>
  <li><strong>Phần A (dùng thẳng Kafka):</strong> Quét tận <code>10002</code> bản ghi trong partition chỉ để lấy <code>2</code> sự kiện của <code>SV-101</code>; nhận luôn <code>2/2</code> lượt trừ <code>150.000đ</code> ở cùng <code>expectedVersion=2</code>; làm vỡ bất biến thành <code>-100.000đ</code> (chi tiêu kép / âm ví!).</li>
  <li><strong>Phần B (PostgreSQL 14 THẬT + Outbox):</strong> Chỉ rút đúng <code>actual rows=2</code> nhờ chỉ mục trên 10.002 dòng; commit nguyên tử <code>Request-A</code> kèm 1 dòng Outbox; chặn cứng <code>Request-B</code> ngay lập tức bằng <code>SQLSTATE 23505</code> trên ràng buộc <code>domain_events_aggregate_id_version_key</code>; giữ đúng số dư <code>50.000đ</code>, <code>1</code> bản ghi Outbox chờ Debezium đẩy sang Kafka và <code>âmVí=0</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm <code>enable.idempotence=true</code> hoặc Kafka Transactions với Khoá lạc quan theo thực thể (OCC).</strong> Rất nhiều lập trình viên phát biểu trong buổi review: <em>"Em đã bật Kafka Transactions và <code>enable.idempotence=true</code> nên ghi đồng thời sẽ không làm âm ví."</em> Sai hoàn toàn! Producer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>) dùng cặp <code>(ProducerId, SequenceNumber)</code> để chống gửi trùng khi mạng chập chờn từ <em>cùng một</em> instance producer. Hai pod Express hay Spring Boot chạy song song mang <strong>hai ProducerId khác nhau</strong> — Kafka Transactions vui vẻ commit cả hai giao dịch nối tiếp nhau, vẫn sinh đúng lỗi âm ví <code>-100.000đ</code>! Chỉ có chốt phiên bản nguyên tử (như <code>UNIQUE(aggregate_id, version)</code> trong PostgreSQL hoặc mô hình 1-worker-duy-nhất sở hữu partition lệnh) mới giữ được OCC theo thực thể.</p></div>

<h3>5. Lệnh CLI Kafka 4.x, mã Java Kafka Streams dựng <code>KTable</code> và mã Node.js Write/Read thật</h3>
<p>Ba đoạn lệnh và mã dưới đây là cấu hình và API chạy thật ngoài dự án tương ứng với Demo 1, 2 và 3 <em>(không chạy trong bài — cần broker Apache Kafka 4.4.0 ở máy bạn đã dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> cùng thư viện Kafka Streams / PostgreSQL; hành vi tương đương đã chạy kiểm chứng ở Demo 1–3 phía trên)</em>.</p>

<p><strong>1) CLI Apache Kafka 4.x — tạo topic Event Log vô hạn và topic Snapshot nén theo khoá:</strong></p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Topic Event Log (sự kiện delta bất biến): cleanup.policy=delete + lưu vô hạn</span>
kafka-topics.sh --bootstrap-server 127.0.0.1:9092 --create &#92;
  --topic labflow.wallet.events --partitions 6 --replication-factor 3 &#92;
  --config cleanup.policy=delete &#92;
  --config retention.ms=-1 &#92;
  --config retention.bytes=-1 &#92;
  --config min.insync.replicas=2

<span class="tok-comment"># 2. Topic Snapshot (trạng thái đầy đủ tại version N): cleanup.policy=compact</span>
kafka-topics.sh --bootstrap-server 127.0.0.1:9092 --create &#92;
  --topic labflow.wallet.snapshots --partitions 6 --replication-factor 3 &#92;
  --config cleanup.policy=compact &#92;
  --config min.cleanable.dirty.ratio=0.5 &#92;
  --config min.insync.replicas=2</code></pre>
<p>Khi chạy <code>kafka-configs.sh --bootstrap-server 127.0.0.1:9092 --entity-type topics --entity-name labflow.wallet.events --describe</code> trên máy bạn, màn hình sẽ liệt kê từng dòng cấu hình động của topic (<code>cleanup.policy=delete</code>, <code>retention.ms=-1</code>, <code>retention.bytes=-1</code>, <code>min.insync.replicas=2</code>) kèm nguồn <code>DYNAMIC_TOPIC_CONFIG</code>.</p>

<p><strong>2) Java / Spring Kafka Streams — gấp <code>labflow.bookings.events</code> thành <code>KTable</code> CQRS Read Model truy vấn O(1):</strong></p>
<pre><code class="language-java"><span class="tok-comment">// Dựng CQRS Read Model vật hoá (KTable + RocksDB store) và mở Interactive Query O(1)</span>
KStream&lt;String, BookingEvent&gt; events = builder.stream(
    "labflow.bookings.events",
    Consumed.with(Serdes.String(), bookingEventSerde)
);

KTable&lt;String, BookingView&gt; bookingReadModel = events
    .groupByKey(Grouped.with(Serdes.String(), bookingEventSerde))
    .aggregate(
        BookingView::empty,
        (bookingId, ev, current) -&gt; current.apply(ev), <span class="tok-comment">// Hàm chuyển trạng thái thuần tuý — CẤM gửi email hay gọi HTTP ngoài!</span>
        Materialized.&lt;String, BookingView, KeyValueStore&lt;Bytes, byte[]&gt;&gt;as("booking-read-model-store")
            .withKeySerde(Serdes.String())
            .withValueSerde(bookingViewSerde)
    );

<span class="tok-comment">// Trong Spring REST controller (endpoint Query của CQRS — đọc RocksDB cục bộ trong O(1))</span>
KeyQueryMetadata meta = kafkaStreams.queryMetadataForKey(
    "booking-read-model-store", bookingId, Serdes.String().serializer()
);
<span class="tok-comment">// Nếu meta.activeHost() là instance khác, chuyển tiếp HTTP request sang host đó!</span>
try {
  ReadOnlyKeyValueStore&lt;String, BookingView&gt; store = kafkaStreams.store(
      StoreQueryParameters.fromNameAndType("booking-read-model-store", QueryableStoreTypes.keyValueStore())
  );
  BookingView view = store.get(bookingId);
  <span class="tok-comment">// Nếu view == null hoặc view.version() &lt; minVersion: chờ ngắn hoặc trả HTTP 202/404 theo hợp đồng Read-Your-Own-Writes</span>
} catch (InvalidStateStoreException ex) {
  <span class="tok-comment">// Bị ném ra khi instance đang rebalance hoặc đang khởi động -&gt; trả HTTP 503 (Retry-After)</span>
}</code></pre>

<p><strong>3) Node.js / TypeScript — Write Side lai (PostgreSQL OCC + Outbox) và Consumer dựng Read Model CQRS:</strong></p>
<pre><code class="language-typescript"><span class="tok-comment">// Write Side (Express + PostgreSQL): khoá lạc quan bằng UNIQUE(aggregate_id, version) + Outbox nguyên tử</span>
async function holdDeposit(pgPool: any, walletId: string, amount: number, expectedVersion: number) {
  const client = await pgPool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      'SELECT COALESCE(SUM(delta), 0)::int AS balance FROM domain_events WHERE aggregate_id = $1',
      [walletId]
    );
    if (rows[0].balance &lt; amount) throw new Error('INSUFFICIENT_FUNDS');

    const nextVersion = expectedVersion + 1;
    await client.query(
      'INSERT INTO domain_events (aggregate_id, version, event_type, delta) VALUES ($1, $2, $3, $4)',
      [walletId, nextVersion, 'DepositHeld', -amount]
    );
    await client.query(
      'INSERT INTO outbox_events (aggregate_id, version, event_type, payload) VALUES ($1, $2, $3, $4)',
      [walletId, nextVersion, 'DepositHeld', JSON.stringify({ walletId, amount, version: nextVersion })]
    );
    await client.query('COMMIT');
    return { walletId, version: nextVersion }; <span class="tok-comment">// Trả version token cho client chống stale read</span>
  } catch (err: any) {
    await client.query('ROLLBACK');
    if (err.code === '23505') throw new Error('OPTIMISTIC_LOCK_CONFLICT'); <span class="tok-comment">// HTTP 409 Conflict -&gt; client thử lại</span>
    throw err;
  } finally {
    client.release();
  }
}

<span class="tok-comment">// Read Side (Consumer Node.js — kiểm hoạt động bảo trì kafkajs trên GitHub/npm hoặc dùng @confluentinc/kafka-javascript)</span>
<span class="tok-comment">// Vì labflow.bookings.events chia key theo bookingId nên các đơn của CÙNG 1 phòng nằm ở NHIỀU partition!</span>
<span class="tok-comment">// CẤM khử trùng bằng một cột last_offset trên rm_room_stats_v2 (offset 5 của partition 1 sẽ bị bỏ sót sau offset 100 của partition 0).</span>
<span class="tok-comment">// Thay vào đó, lưu bảng (consumer_group, topic, partition) -&gt; last_offset CÙNG giao dịch với UPSERT (hoặc khử trùng theo event_id / (booking_id, version)).</span>
async function projectRoomStats(
  readDb: any,
  groupId: string,
  ev: { topic: string; partition: number; offset: string; bookingId: string; room: string; type: string }
) {
  const client = await readDb.connect();
  try {
    await client.query('BEGIN');
    const cp = await client.query(
      'INSERT INTO rm_checkpoints (consumer_group, topic, partition, last_offset) VALUES ($1, $2, $3, $4) ' +
      'ON CONFLICT (consumer_group, topic, partition) DO UPDATE SET last_offset = EXCLUDED.last_offset ' +
      'WHERE rm_checkpoints.last_offset &lt; EXCLUDED.last_offset RETURNING last_offset',
      [groupId, ev.topic, ev.partition, BigInt(ev.offset)]
    );
    if (cp.rowCount === 0) {
      await client.query('ROLLBACK');
      return; <span class="tok-comment">// Đã xử lý bản ghi này trên partition này (vd nhận lặp at-least-once sau khi restart)</span>
    }
    const delta = ev.type === 'BookingCreated' ? 1 : ev.type === 'BookingCancelled' ? -1 : 0;
    if (delta !== 0) {
      await client.query(
        'INSERT INTO rm_room_stats_v2 (room_id, active_bookings) VALUES ($1, $2) ' +
        'ON CONFLICT (room_id) DO UPDATE SET active_bookings = rm_room_stats_v2.active_bookings + $2',
        [ev.room, delta]
      );
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}</code></pre>

<h3>6. "Nếu… thì sao", thực tế vận hành từ Cloudflare &amp; cuongthai.com, và góc kẻ xấu</h3>
<p>Bốn câu hỏi "Nếu… thì sao" hóc búa nhất mà đội nào ghép Kafka với Event Sourcing/CQRS cũng sớm đụng phải:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nếu 1 · Đổi schema</span><span class="lz-t">Sự kiện v1 từ 2 năm trước còn nguyên</span><span class="lz-d">Bạn không sửa được sự kiện bất biến trong quá khứ. Hãy giữ tương thích ngược ở Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) và viết lớp <strong>Upcaster (chuyển đổi phiên bản khi đọc)</strong> nâng v1 lên v2 trong RAM lúc replay.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 2 · Xoá PII / GDPR</span><span class="lz-t">Luật đòi xoá dữ liệu cá nhân trên log vô hạn</span><span class="lz-d">Không thể chạy <code>DELETE WHERE user_id=42</code> trong log Kafka. Giải pháp chuẩn là <strong>Crypto-Shredding (huỷ khoá mã hoá)</strong>: mã hoá trường PII mỗi người bằng khoá riêng trong kho khoá; khi cần xoá, chỉ xoá khoá của người đó là dữ liệu cũ trong log biến thành rác vô nghĩa vĩnh viễn.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 3 · Tăng partition</span><span class="lz-t">Topic Event Log vô hạn quá tải</span><span class="lz-d">Cấm tăng partition tại chỗ trên topic Event Log cần thứ tự! Hãy tạo topic <code>v2</code> nhiều partition hơn, chuyển đổi có kiểm soát (cutover) sau khi đọc cạn nhánh cũ.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 4 · Rebuild lâu</span><span class="lz-t">Phát lại 50 triệu sự kiện mất 20 phút</span><span class="lz-d">Không bao giờ xoá bảng Read Model đang chạy! Dùng Blue/Green Rebuild: để <code>v1</code> phục vụ người dùng trong khi nhóm <code>v2</code> dựng song song vào bảng bóng, rồi tráo gọn khi <code>lag=0</code>.</span></div>
</div>

<p><strong>Bằng chứng thực tế ngoài ngành (nguồn chính thống):</strong></p>
<ul>
  <li><strong>Martin Fowler về Event Sourcing (<code>martinfowler.com/eaaDev/EventSourcing.html</code>):</strong> Bài viết kinh điển của Fowler nhấn mạnh hai hệ quả sống còn khớp trọn với những gì bạn vừa chạy ở Demo 1–3: (1) nhờ khả năng dựng lại trạng thái hoàn toàn từ nhật ký sự kiện, bạn có thể xoá sạch và tái dựng Read Model bất kỳ lúc nào; và (2) mọi <em>cổng giao tiếp ra ngoài</em> (external gateway: gửi email, gọi API bên thứ ba) phải có rào chắn để quá trình replay lịch sử tuyệt đối không kích hoạt lại tác dụng phụ ngoài đời thật!</li>
  <li><strong>Blog kỹ thuật Cloudflare (chính thức, 19/07/2022 &amp; 24/01/2023):</strong> Cloudflare vận hành Apache Kafka trên production từ 2014 với 14 cụm và khoảng 330 node (hơn một nghìn tỉ tin nhắn giữa các dịch vụ trong tám năm), dùng Kafka làm xương sống sự kiện ("Messagebus", kỷ luật mỗi topic đúng một kiểu Protobuf). Ở bài viết ngày 24/01/2023 về consumer trên Kubernetes, họ chỉ ra cách kiểm tra sống (liveness) kiểu cũ chỉ xem còn nối tới broker đã bỏ lọt những consumer bị kẹt đứng im — buộc họ chuyển sang giám sát tiến triển của committed offset và lag. <em>Bài học cho CQRS Read Model:</em> một consumer dựng Read Model bị kẹt vẫn báo "khoẻ" trên health-check thường trong khi âm thầm trả dữ liệu cũ suốt nhiều giờ — luôn gắn cảnh báo tiến triển offset/lag cho từng Read Model (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>)!</li>
</ul>

<div class="note-ct"><p><strong>Bài học thật ngay từ chính <code>cuongthai.com</code>:</strong> Không cần chờ tới hệ thống ngân hàng triệu người dùng mới thấm vì sao khoá phiên bản theo thực thể và cách ly tác dụng phụ khi phát lại lại sống còn:</p>
<ul>
  <li><strong>Vì sao OCC không thể bỏ qua (sự cố <code>03/07/2026</code>, <code>06/07/2026</code> &amp; <code>19–20/08/2026</code>):</strong> Ngày <code>03/07/2026</code>, hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau (khiến feed trả lỗi 500 vì schema CSDL đi sau ảnh mới); đến <code>06/07/2026</code>, lại xảy ra cuộc đua khi tạo lại container backend (làm container chết <code>Exited (137)</code> và sinh container mồ côi). Rõ nét hơn nữa là sự cố phát hành app desktop ngày <code>19–20/08/2026</code>: nhiều phiên cùng bấm phát hành khiến số phiên bản nhảy 11 lần trong 4,5 giờ và một bản bị dựng HAI lượt chồng lên nhau — chứng minh <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không thay được chốt kiểm phiên bản. Cách sửa là kiểm cứng <em>"không có lượt dựng nào đang chạy"</em> và <em>"số phiên bản này chưa từng công bố"</em> — chính là cùng một bản chất với <code>UNIQUE(aggregate_id, version)</code> trong Demo 3!</li>
  <li><strong>Vì sao replay tuyệt đối không được bắn tác dụng phụ ra ngoài (sự cố hay gặp):</strong> Một lỗi rất hay gặp là chạy dev/test với khoá thật khiến một lượt tự động gửi hàng loạt email báo cáo thật tới địa chỉ giả (sinh hàng chục thư trả về) và để lại tệp rác trên bucket R2 production. Hãy tưởng tượng sai lầm tương tự khi rebuild một Read Model CQRS từ offset 0: nếu consumer gọi cổng email hay R2 mà không có chốt cách ly replay, một cú reset offset sẽ gửi nhầm thông báo cho toàn bộ người dùng thật!</li>
</ul></div>

<p><strong>Góc kẻ xấu (hai kịch bản giả định — không gán cho công ty có tên):</strong></p>
<ul>
  <li><strong>Kịch bản giả định 1 — Tấn công đua ghi chi tiêu kép (Race-Condition Double-Spend) vào hệ dùng Kafka làm Event Store trực tiếp:</strong> Kẻ xấu phát hiện endpoint trừ tiền cọc hoặc đổi mã giảm giá chỉ đọc số dư từ cache/KTable rồi đẩy thẳng sự kiện vào Kafka mà không có khoá lạc quan theo thực thể. Chỉ bằng một script bất đồng bộ bắn 20 request <code>POST /deposits/hold</code> giống hệt nhau trong 2 mili-giây, nhiều request cùng vượt qua bước kiểm số dư cũ và cùng lọt vào partition Kafka trước khi KTable kịp cập nhật — rút lố số tiền sinh viên thực có (đúng hiện tượng vừa tái hiện ở Demo 3 Phần A). <strong>Cách phòng:</strong> Khoá chặt OCC ở Write Side bằng ràng buộc nguyên tử của PostgreSQL (<code>UNIQUE(aggregate_id, version)</code> hoặc khoá dòng/CHECK constraint) trước khi đẩy sự kiện ra Kafka, kết hợp idempotency key ở tầng API (<a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a>).</li>
  <li><strong>Kịch bản giả định 2 — Tiêm sự kiện giả mạo sống vĩnh viễn &amp; Khuếch đại tác dụng phụ khi Replay:</strong> Nếu topic nội bộ không bật ACL phân quyền (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), một dịch vụ phụ bị chiếm quyền có thể bơm thẳng sự kiện giả <code>DepositRefunded (+5.000.000đ)</code> vào <code>labflow.wallet.events</code>. Nguy hiểm hơn: vì topic lưu vô hạn (<code>retention.ms=-1</code>), sự kiện độc đó tồn tại mãi mãi và sẽ tái đầu độc mọi lần rebuild Read Model trong tương lai! <strong>Cách phòng:</strong> Chỉ cấp quyền <code>WRITE</code> ACL cho đúng cầu nối Debezium/Outbox (tuyệt đối không mở <code>WRITE</code> cho dịch vụ phụ), kiểm khuôn schema chặt qua Schema Registry, và giữ consumer dựng Read Model hoàn toàn sạch tác dụng phụ ngoài.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Ưu tiên CQRS + Outbox/CDC trước khi cân nhắc Event Sourcing toàn phần:</strong> Phần lớn đội backend production giữ trạng thái chuẩn ở PostgreSQL/MySQL, dùng Transactional Outbox + Debezium CDC đẩy sự kiện miền sang Kafka, rồi dựng CQRS Read Model (KTable, Redis, Elasticsearch, bảng đọc PostgreSQL) từ Kafka. Chỉ các sổ cái tài chính hoặc miền cần dấu vết kiểm toán pháp lý mới gánh thêm độ phức tạp của Event Sourcing toàn phần.</li>
  <li><strong>Khai báo topic, chính sách retention và chủ sở hữu bằng mã (GitOps/Terraform):</strong> Topic sự kiện (<code>&lt;miền&gt;.&lt;thực-thể&gt;.events.v1</code>) và topic trạng thái/snapshot nén (<code>&lt;miền&gt;.&lt;thực-thể&gt;.state.v1</code>) đều được review qua pull request — tránh tuyệt đối cảnh ai đó bấm tay bật nhầm <code>cleanup.policy=compact</code> lên Event Log hoặc quên đặt <code>retention.ms=-1</code>.</li>
  <li><strong>Giám sát Consumer Lag + Runbook Blue/Green Rebuild cho từng Read Model:</strong> Mỗi nhóm consumer dựng Read Model đều có bảng điều khiển lag riêng trên Prometheus/Grafana (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>), kiểm tra sống dựa trên tiến triển offset (bài học Cloudflare), và tài liệu quy trình dựng lại <code>group-v1</code> → <code>group-v2</code> đã tập dượt trước.</li>
  <li><strong>Tách cứng ACL giữa cầu ghi và nhóm đọc:</strong> Chỉ duy nhất tài khoản Debezium/Outbox Connect có quyền <code>WRITE</code> lên topic sự kiện gốc; mọi dịch vụ dựng Read Model chỉ có quyền <code>READ</code>.</li>
  <li><strong>Kiểm thử replay bằng Testcontainers trong CI:</strong> Schema Registry khoá chế độ tương thích <code>BACKWARD</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>), và bộ test tích hợp (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) phát lại mẫu sự kiện cũ v1 + v2 để xác nhận Read Model dựng ra khớp từng con số trước khi merge.</li>
  <li><strong>Thống nhất hợp đồng Read-Your-Own-Writes với đội Frontend:</strong> API ghi trả về <code>version</code> mới (hoặc payload lạc quan) để Frontend hiển thị ngay hoặc chờ Read Model bắt kịp mốc <code>version</code> thay vì để người dùng thấy lỗi 404 giật mình ngay sau khi bấm lưu.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Có nên bật <code>cleanup.policy=compact</code> lên topic Event Sourcing trong Kafka để đỡ tốn ổ đĩa không?"</strong>
    <p><em>Câu trả lời mẫu:</em> Không! Trong Event Sourcing, mỗi bản ghi cùng key <code>wallet:SV-101</code> là một mảnh thay đổi (<code>+500k</code>, <code>-200k</code>, <code>-100k</code>). Compaction chỉ giữ đúng bản ghi cuối cùng của mỗi key và xoá sạch các bản ghi trước, làm sai hoàn toàn số dư khi replay và mất sổ kiểm toán. Event Log phải dùng <code>cleanup.policy=delete</code> kèm <code>retention.ms=-1</code>; còn <code>compact</code> chỉ dùng cho topic Snapshot mang đầy đủ trạng thái hoặc bảng KTable.</p>
    <p><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Vậy một thực thể có 100.000 sự kiện thì replay lâu lắm, giải quyết sao?" → Kết hợp Event Log vô hạn với một topic Snapshot nén (<code>compact</code>) riêng ghi trạng thái đầy đủ kèm <code>(partition, lastIncludedOffset)</code>, giúp consumer nạp snapshot, <code>seek</code> tới <code>lastIncludedOffset + 1</code> rồi lọc key trên phần đuôi của partition.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Trả lời "có, compact nén dữ liệu cũ cho nhẹ đĩa mà không mất thông tin" (nhầm giữa <em>log compaction</em> với <em>record compression</em> như <code>lz4</code>/<code>zstd</code>!).</p>
  </li>
  <li><strong>Junior — "Một CQRS Read Model dựng từ Kafka bị bug tính sai số liệu trên production, em sửa sao cho không downtime?"</strong>
    <p><em>Câu trả lời mẫu:</em> Nhờ Read Model được dẫn xuất từ dòng sự kiện bất biến, ta sửa code projection, triển khai bản mới với một <code>group.id</code> hoàn toàn mới (ví dụ <code>rm-stats-v2</code>) đặt <code>auto.offset.reset=earliest</code> ghi vào bảng bóng hoặc store mới, chờ consumer lag về 0, kiểm tra khớp số liệu rồi tráo luồng truy vấn sang v2.</p>
    <p><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Nếu người dùng vừa đặt phòng xong bấm F5 ngay lúc Read Model trễ 500 ms thì sao?" → Xử lý tường minh nhất quán cuối cùng: API ghi trả về dữ liệu/version vừa tạo để UI hiển thị lạc quan, hoặc truyền token <code>minVersion</code> để đầu đọc đợi ngắn/chuyển hướng sạch.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Đề xuất chạy <code>TRUNCATE TABLE</code> lên bảng Read Model đang phục vụ người dùng rồi reset offset tại chỗ, khiến toàn bộ màn hình trống rỗng suốt lúc replay.</p>
  </li>
  <li><strong>Mid-level (1–2 năm) — "Vì sao không nên dùng thuần Apache Kafka làm Event Store hoàn chỉnh?"</strong>
    <p><em>Câu trả lời mẫu:</em> Có 4 giới hạn cấu trúc, đứng đầu là <strong>thiếu khoá lạc quan theo thực thể (OCC)</strong>: Kafka không kiểm được điều kiện "chỉ ghi nếu <code>aggregate_id</code> đang ở <code>expectedVersion = N</code>", nên hai instance API chạy song song có thể ghi chồng hai sự kiện xung đột làm vỡ bất biến (như âm ví). Ngoài ra, Kafka không đọc được lịch sử riêng 1 thực thể trong O(1) mà phải quét cả partition, không tạo nổi hàng triệu topic theo từng thực thể, và đổi số partition sẽ làm gãy thứ tự replay vĩnh viễn.</p>
    <p><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Thế bật Kafka Transactions hoặc <code>enable.idempotence=true</code> có chặn được đua ghi không — còn nếu vẫn muốn bỏ hẳn CSDL thì sao?" → Idempotence chỉ khử trùng retry từ cùng một ProducerId và Transaction chỉ gom ghi nhiều topic nguyên tử, nên hai pod API vẫn commit xung đột nối đuôi nhau. Nếu bắt buộc chỉ dùng Kafka, ta chuyển sang mô hình <strong>single-writer với command topic</strong> chia partition theo key để đúng một consumer/Kafka Streams sở hữu partition tuần tự hoá kiểm bất biến — nhưng phải đánh đổi thời gian dừng lúc rebalance, chi phí chặn zombie instance (<code>exactly_once_v2</code>) và độ trễ vòng lặp bất đồng bộ cao hơn.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Chỉ trả lời "vì Kafka xoá tin sau 7 ngày" — chi tiết đó chỉnh được ngay bằng <code>retention.ms=-1</code> và bỏ sót cốt lõi về OCC và chỉ mục theo thực thể.</p>
  </li>
  <li><strong>Senior (3+ năm) — "Hãy thiết kế hệ ví cọc &amp; đặt phòng tải cao cần giữ chặt bất biến số dư, có lịch sử kiểm toán, và phục vụ 3 màn hình đọc khác nhau (số dư mobile, báo cáo admin, tìm kiếm)."</strong>
    <p><em>Câu trả lời mẫu:</em> Dùng kiến trúc lai Write/Read: PostgreSQL giữ bảng <code>domain_events</code> có ràng buộc <code>UNIQUE(aggregate_id, version)</code> kèm bảng <code>outbox_events</code> trong cùng transaction để bảo vệ OCC và đọc 1 thực thể qua B-tree index O(log N) (hoặc dùng EventStoreDB nếu đội có kinh nghiệm vận hành). Debezium CDC đẩy sự kiện đã commit sang Kafka với quyền <code>WRITE</code> ACL siết chặt. Phía sau, 3 consumer group độc lập dựng 3 Read Model chuyên biệt (Kafka Streams <code>KTable</code>/Redis cho mobile O(1), bảng đọc PostgreSQL cho báo cáo admin, Elasticsearch sink cho tìm kiếm), giám sát bằng cảnh báo tiến triển lag/offset, kèm tương thích ngược schema, Upcaster và Crypto-Shredding cho PII.</p>
    <p><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Nếu bảng <code>domain_events</code> bên PostgreSQL phình vượt một máy chủ thì mở rộng thế nào?" → Chia mảnh (shard) bảng Event Store theo <code>aggregate_id</code> (vì OCC chỉ cần bên trong từng thực thể), mỗi shard vẫn đẩy CDC vào các partition Kafka.</p>
    <p><em>Lỗi trả lời hay gặp:</em> Đẩy logic kiểm tra số dư sang consumer <code>KTable</code> còn API HTTP cứ nhận đại mọi lệnh ghi vào Kafka, khiến người dùng phải nhận lỗi từ chối trễ và vẫn dính đua ghi lúc rebalance.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Đo thử đổi retention và mốc snapshot:</strong> Chạy <code>RETENTION_DAYS=14 SNAPSHOT_AT_VERSION=3 node chay/kafka-8-4-event-sourcing/01-mo-phong-retention-vs-compaction-es.mjs</code>. Đối chiếu với lượt mặc định (<code>RETENTION_DAYS=7</code>): kiểm chứng vì sao Phần B lúc này ra <code>saiLệch=0đ</code> ở Ngày 10 (nhưng vẫn sẽ hỏng khi segment đã roll quá hạn sau Ngày 14!), Phần A (<code>compact</code>) vẫn làm âm số dư <code>-100,000đ</code>, còn Phần C nạp snapshot tại <code>version=3</code> (<code>150,000đ</code>, <code>lastIncludedOffset=2</code>), gọi <code>seek(partition=0, offset=3)</code>, quét <code>5</code> bản ghi đuôi cả partition (offset <code>3..7</code>), bỏ qua <code>2</code> bản ghi key khác và cộng đúng <code>3</code> sự kiện của <code>wallet:SV-101</code>.</li>
  <li><strong>Xoá khoảng trễ Read-Your-Own-Writes:</strong> Chạy <code>READ_MODEL_LAG=0 node chay/kafka-8-4-event-sourcing/02-mo-phong-cqrs-ktable-projection.mjs</code>. Xác nhận <code>committedOffset=10</code> (&gt;= <code>waitForCommitted=10</code>), <code>lag=0</code>, lệnh <code>GET /bookings/BOOK-105</code> trả ngay <code>200 OK (status=PENDING, committedOffset=10&gt;=10)</code>, trong khi nhóm <code>rm-room-stats-v2</code> vẫn phát hiện đúng sai lệch <code>+1</code> trên <code>LAB-A101</code>.</li>
  <li><strong>Tái hiện ca đua ghi "nguy hiểm âm thầm" (không âm ví nhưng vẫn sai!):</strong> Chạy <code>HOLD_AMOUNT=80000 node chay/kafka-8-4-event-sourcing/03-pg-vs-kafka-khoa-lac-quan.mjs</code> (cần PostgreSQL cục bộ qua <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>). Quan sát điểm tinh vi: bên Kafka số dư vẫn dương (<code>40,000đ</code>) nên không báo lỗi ồn ào, nhưng CẢ HAI lượt trừ cùng version 2 đã lọt vào sổ! Trong khi đó PostgreSQL thật vẫn chặn đứng <code>Request-B</code> bằng <code>SQLSTATE 23505</code> và giữ chuẩn số dư <code>120,000đ</code>.</li>
  <li><strong>Chốt kiến trúc cho LabFlow (5 phút ra giấy):</strong> Với dự án xuyên suốt LabFlow của bạn, hãy liệt kê 2 tính năng chỉ cần CRUD + PostgreSQL là đủ, 1 tính năng thực sự đáng dùng CQRS + Outbox → Kafka → Read Model, và viết 3 câu giải thích vì sao KHÔNG BAO GIỜ bật <code>cleanup.policy=compact</code> lên topic <code>labflow.bookings.events</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 3 lệnh đều chạy ra đúng các con số đối chiếu trên (<code>saiLệch=0đ</code> ở bước 1B/1C, <code>lag=0</code> + <code>200 OK</code> ở bước 2, và <code>SQLSTATE 23505</code> + <code>sốDư=120,000đ</code> ở bước 3), và bạn tự giải thích trôi chảy được khác biệt giữa producer idempotent của Kafka với khoá lạc quan theo thực thể (OCC) mà không cần nhìn lại bài.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Event Sourcing (Lưu trữ theo chuỗi sự kiện)</span><span class="v">Lưu mọi thay đổi trạng thái thành chuỗi sự kiện bất biến theo thứ tự và dựng lại trạng thái hiện tại bằng cách phát lại chúng.</span></div>
  <div class="kv"><span class="k">CQRS (Tách mô hình Ghi và mô hình Đọc)</span><span class="v">Tách Write Model (duyệt lệnh, giữ bất biến nghiệp vụ) khỏi các Read Model tối ưu riêng cho truy vấn, cập nhật bất đồng bộ.</span></div>
  <div class="kv"><span class="k">Read Model / Projection (Mô hình đọc / Bảng chiếu)</span><span class="v">Bảng, cache hay <code>KTable</code> dựng bằng cách gấp sự kiện từ Kafka; có thể xoá và tái dựng hoàn toàn từ offset 0.</span></div>
  <div class="kv"><span class="k">Optimistic Concurrency Control — OCC (Khoá lạc quan)</span><span class="v">Cơ chế ghi có điều kiện theo phiên bản (<code>expectedVersion</code> / <code>UNIQUE(aggregate_id, version)</code>) chặn hai ghi đồng thời đè lên cùng một thực thể.</span></div>
  <div class="kv"><span class="k">Snapshot (Bản chụp trạng thái)</span><span class="v">Ảnh chụp trọn trạng thái lưu kèm <code>(partition, lastIncludedOffset, version, state)</code> trong topic <code>compact</code> giúp consumer <code>seek</code> tới <code>offset+1</code> rồi lọc key trên đuôi partition.</span></div>
  <div class="kv"><span class="k">Eventual Consistency (Nhất quán cuối cùng)</span><span class="v">Khoảng trễ ngắn giữa lúc Write Side ghi xong sự kiện và lúc Read Model bất đồng bộ phản ánh thay đổi đó.</span></div>
  <div class="kv"><span class="k">Upcasting (Nâng phiên bản khi đọc)</span><span class="v">Chuyển đổi sự kiện lịch sử bản cũ (v1) sang khuôn mới (v2) trong RAM lúc đọc/replay mà không sửa nhật ký bất biến.</span></div>
  <div class="kv"><span class="k">Crypto-Shredding (Huỷ khoá mã hoá)</span><span class="v">Mã hoá dữ liệu cá nhân (PII) trên log bất biến bằng khoá riêng từng người dùng; xoá khoá là tuân thủ quyền được quên mà không sửa log.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Tách rạch ròi hai mẫu:</strong> CQRS (tách ghi và đọc) cực kỳ hữu dụng ngay cả khi bạn dùng PostgreSQL CRUD thường + Outbox + Kafka mà không cần làm Event Sourcing toàn phần.</li>
  <li><strong>Cấm bật <code>cleanup.policy=compact</code> lên Event Log chứa delta:</strong> Compaction chỉ giữ bản ghi cuối mỗi key và xoá sạch lịch sử trước đó; dùng <code>cleanup.policy=delete</code> + <code>retention.ms=-1</code> cho Event Log, chỉ dùng <code>compact</code> cho topic Snapshot đầy đủ trạng thái hoặc bảng <code>KTable</code>.</li>
  <li><strong>Kafka toả sáng ở nửa CQRS Read Side:</strong> Nhiều consumer group (<code>KTable</code> + RocksDB, consumer Node.js/Spring, Connect sink) dựng đa mô hình đọc và cho phép Blue/Green Rebuild không downtime từ offset 0 — miễn là hàm projection tuyệt đối không có tác dụng phụ ra ngoài.</li>
  <li><strong>Kafka đứng một mình KHÔNG phải Event Store hoàn chỉnh:</strong> Thiếu khoá lạc quan theo thực thể (<code>expectedVersion</code>), không đọc được lịch sử riêng 1 thực thể trong O(1), không tạo nổi hàng triệu topic theo thực thể, và tăng số partition làm hỏng thứ tự replay.</li>
  <li><strong>Điểm cân bằng thực chiến:</strong> Giữ bất biến và OCC bằng PostgreSQL (<code>UNIQUE(aggregate_id, version)</code> + Outbox) hoặc Event Store chuyên dụng, đẩy sự kiện đã commit sang Kafka qua Debezium CDC, rồi để Kafka nuôi mọi CQRS Read Model.</li>
  <li><strong>Bước học tiếp theo:</strong> Phần thiết kế mẫu CQRS/Event Sourcing bài bản bạn sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Software Architecture 9.4</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-5-event-sourcing">Software Architecture 9.5</a>; ngay sau bài này, hãy tổng hợp toàn bộ Chương 8 trong <a href="/courses/kafka/learn?lessonSlug=kafka-8-5-lab">Lab 8.5</a>.</li>
</ul>

<a class="link-card" href="https://martinfowler.com/eaaDev/EventSourcing.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler — Event Sourcing</span><span class="lc-sub">Tài liệu gốc kinh điển về dựng lại trạng thái từ chuỗi sự kiện, snapshot và lý do cổng giao tiếp ngoài không được bắn lại khi replay.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka Streams</span><span class="lc-sub">Tham khảo chuẩn về vật hoá KTable, RocksDB State Store và Interactive Queries khi dựng CQRS Read Model.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Bảng cấu hình gốc cho cleanup.policy, retention.ms=-1, log compaction và phân quyền ACL trên Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu Transactional Outbox</span><span class="lc-sub">Cách kết hợp giao dịch CSDL giữ khoá lạc quan với phát sự kiện sang Kafka an toàn, không lỗi ghi kép.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare — Xử lý 1 nghìn tỉ tin nhắn bằng Kafka (2022)</span><span class="lc-sub">Cách Cloudflare vận hành Kafka làm xương sống sự kiện với kỷ luật một kiểu Protobuf mỗi topic qua 14 cụm.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare — Tự khởi động lại consumer Kafka bị kẹt (2023)</span><span class="lc-sub">Vì sao kiểm tra kết nối đơn giản bỏ sót consumer đứng hình và vì sao CQRS Read Model cần theo dõi tiến triển offset.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.5 — 🧪 Lab 8: Streams, Windows, Flink & CQRS (Milestone 8)|||8.5 — 🧪 Lab 8: Kafka Streams, Cửa sổ, Flink & CQRS (Mốc 8)",
      slug: "kafka-8-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 8 (Kafka Streams KTable/Topology/RocksDB/EOS v2, cửa sổ thời gian/Suppress/Join đồng phân vùng, ksqlDB Push/Pull & Apache Flink Watermark/Side Output/Checkpoint, và Event Sourcing/CQRS + khoá lạc quan PostgreSQL) kèm Mốc dự án 8 thống kê dùng phòng theo cửa sổ thời gian.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.5 · Lab 8 + Project Milestone 8</span>
<h2>Repairing a broken Stream Processing, Windowed Analytics &amp; CQRS pipeline from PostgreSQL OCC to Kafka Streams, ksqlDB and Flink</h2>
<p class="lead">Across Lessons 8.1 to 8.4 you built each pillar of real-time stream processing separately: embedded Kafka Streams topologies with local RocksDB state stores, event-time windows with grace periods and co-partitioned joins, streaming SQL with ksqlDB alongside Apache Flink for heavy workloads, and Event Sourcing / CQRS boundaries on Kafka. In this lab you take ownership of incident ticket <strong>LF-801</strong> in LabFlow: audit four failing stations to lift the automated suite from <code>0/4 &rarr; 4/4 PASS</code>, then complete <strong>Project Milestone 8</strong> running against a real PostgreSQL 14 OCC write side and real disk-backed state checkpoints.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4 (Row locks &amp; lost updates)</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Software Architecture 4.3 (Event-driven style)</a>, and <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1 (Idempotency key for POST)</a>: row locking against lost updates, event-driven architecture styles, and API idempotency. This lab does <strong>not</strong> repeat those foundations — it focuses strictly on unbounded Kafka stream processing, event-time windows, ksqlDB/Flink boundaries, and CQRS/Event Sourcing on Kafka (you will study broader CQRS/Event Sourcing patterns further in Software Architecture 9.4–9.5).</p></div>
<p>This lab synthesizes all four lessons of Chapter 8: <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">8.1 (Kafka Streams basics)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">8.2 (Windows, aggregations &amp; joins)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">8.3 (ksqlDB &amp; Apache Flink)</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">8.4 (Event Sourcing &amp; CQRS on Kafka)</a>.</p>

<h3>1. Incident Context &amp; Real-World Brief (Ticket LF-801)</h3>
<p>Think of <strong>LabFlow</strong> during mid-term exam week as a busy automated dispatch center: every student room check-in, IoT vibration sensor reading, and equipment deposit adjustment flows out of PostgreSQL (built in <a href="/courses/kafka/learn?lessonSlug=kafka-7-5-lab">Milestone 7</a>) into Kafka topics. On top of those topics, the engineering team launched four real-time data pipelines: (1) a Kafka Streams processor tracking live room occupancy and cumulative late fees, (2) a 1-minute room-usage window aggregator alerting technicians on crowding while enriching bookings with room capacity, (3) a ksqlDB dashboard plus an Apache Flink job digesting high-rate IoT sensor bursts, and (4) a CQRS read model paired with a deposit wallet event log.</p>

<p>Within one hour of staging load tests, four incident alarms fired simultaneously under Ticket <strong>LF-801</strong> — one per Chapter 8 lesson:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Station 1 (8.1)</span>
    <span class="lz-t">Kafka Streams Core &amp; RocksDB State</span>
    <span class="lz-d">The room-status topic uses <code>delete</code> instead of <code>compact</code> and is read as a <code>KStream</code> instead of a <code>KTable</code>; bookings are counted without repartitioning by <code>roomId</code> (splitting 3 rooms across partitions); <code>map()</code> triggers 8 needless repartition writes; 6 threads on 4 partitions leave 2 threads idle; and storing state on ephemeral <code>/tmp</code> without changelog, standby replicas, or <code>exactly_once_v2</code> loses 240,000 VND on crash.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 2 (8.2)</span>
    <span class="lz-t">Windows, Suppress &amp; Co-partitioned Joins</span>
    <span class="lz-d">Counting by <code>processing_time</code> with 0s grace mis-buckets a 20s-late check-in; a <code>hopping</code> window double-counts billing totals; disabling <code>suppress()</code> spams 4 illustrative alerts instead of 1 (and enabling it without an idle-partition heartbeat traps the final window); joining a 4-partition stream with a 6-partition <code>KTable</code> fails immediately at startup with <code>TopologyException</code> ("Topics not co-partitioned") — and even after matching 4 &times; 4 partitions, a mismatched producer partitioner (or <code>max.task.idle.ms=0</code>) silently misses joins; and rekeying an equipment table forces 4 needless repartitions instead of using <code>GlobalKTable</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 3 (8.3)</span>
    <span class="lz-t">ksqlDB Streaming SQL &amp; Apache Flink</span>
    <span class="lz-d">ksqlDB defaults to <code>auto.offset.reset=latest</code> (missing 4 historical rows), serves HTTP dashboard lookups via a hanging <code>push_changes</code> query, concatenates raw API strings into Pull Queries without API-layer validation/allowlisting, and exposes port <code>8088</code> publicly; meanwhile a 3,600 ev/s heavy IoT workload stuck behind 4 Kafka Streams partitions piles up 16,000 lag in 10 seconds, lacks Flink downstream parallelism (<code>rebalance()</code>/<code>keyBy()</code> to 12 Task Slots plus source idle-timeout so unassigned source subtasks do not stall watermarks), misses normal 10s-late records and silently drops 45s-late records without Watermark + DataStream Side Output, loses 6 illustrative events on crash without checkpointing, and exposes Flink REST <code>8081</code> to unauthorized JAR uploads.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 4 (8.4)</span>
    <span class="lz-t">Event Sourcing &amp; CQRS Boundaries</span>
    <span class="lz-d">Enabling <code>cleanup.policy=compact</code> on the delta wallet log (<code>+500k, -150k, +50k, -200k</code>; true balance <code>+200,000 VND</code>) leaves only the final <code>-200k</code> record (<code>-400,000 VND</code> skew; while 7-day <code>delete</code> retention losing the initial <code>+500k</code> top-up causes <code>-500,000 VND</code> skew) while snapshots expire on <code>delete</code>; the read side hits <code>404 STALE_READ</code> right after writes, truncates tables in place during rebuilds, and fires 6 illustrative duplicate emails when replaying history; and appending concurrent 150,000 VND holds directly into Kafka without per-entity optimistic concurrency control (OCC) overdraws a 200,000 VND wallet to -100,000 VND while scanning 5,000 illustrative unrelated records.</span>
  </div>
</div>

<p><strong>Your numbered requirements for Ticket LF-801:</strong></p>
<ol>
  <li><strong>Fix Station 1 (<code>buildStreamsCoreConfig</code>):</strong> enforce <code>compact</code> + <code>ktable</code> for room status, repartition by <code>roomId</code>, replace <code>map()</code> with <code>mapValues()</code> when the key is unchanged, match total <code>StreamThread</code>s to the 4 source partitions (0 idle threads), and enable persistent <code>state.dir</code> + compacted changelog + <code>standbyReplicas &gt;= 1</code> + <code>exactly_once_v2</code>.</li>
  <li><strong>Fix Station 2 (<code>buildWindowJoinConfig</code>):</strong> switch to <code>event_time</code> with a <code>&gt;= 20s</code> grace period (e.g., <code>30s</code>) to catch the 20s-late check-in, use a non-overlapping <code>tumbling</code> window for billing counts, enable <code>suppressUntilWindowCloses</code> paired with an idle-partition heartbeat, align the right <code>KTable</code> to <code>4</code> partitions (avoiding startup <code>TopologyException</code>) AND the same <code>murmur2</code> partitioner + <code>maxTaskIdleMs &gt; 0</code> (avoiding silent join misses), and load small equipment metadata via <code>global_ktable</code>.</li>
  <li><strong>Fix Station 3 (<code>buildKsqlFlinkConfig</code>):</strong> set <code>ksqlAutoOffsetReset='earliest'</code>, use <code>pull_query</code> with strict API-layer input validation/allowlisting + least-privilege account behind a private network (port <code>8088</code> closed publicly), move the 3,600 ev/s heavy IoT job to <code>flink</code> with <code>&gt;= 8</code> downstream Task Slots (e.g., <code>12</code> after <code>rebalance()</code>/<code>keyBy()</code>) + <code>flinkSourceIdleTimeoutSec &gt; 0</code>, configure a bounded out-of-orderness watermark in <code>[10, 30]</code> seconds (e.g., <code>15s</code> or <code>20s</code> — accepting normal 10s-late events while routing 45s-late events to DataStream Side Output) + durable checkpointing, and lock down Flink REST <code>8081</code>.</li>
  <li><strong>Fix Station 4 (<code>buildEventSourcingCqrsConfig</code>):</strong> configure the delta event log with <code>delete</code> + <code>retentionMs=-1</code> (infinite retention) and keep <code>compact</code> strictly for the snapshot topic; add a Read-Your-Own-Writes <code>minOffset</code> guard, switch rebuilds to <code>blue_green_new_group</code>, remove email side effects from projections, and route concurrent wallet writes through <code>postgres_occ_outbox</code>.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Run starter suite (0/4 FAIL)</div><div class="lz-nsub">Run <code>node chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs</code> to inspect all baseline error counters across Stations 1–4.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Fix the 4 TODO config builders</div><div class="lz-nsub">Edit only the four <code>TODO</code> functions without altering the grading harness; re-run until every station prints <code>[PASS]</code> (<code>4/4</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Verify Milestone 8 on real PG 14 + disk</div><div class="lz-nsub">Run <code>tests/stream-cqrs-check.ts</code> in <code>safe</code>, <code>unsafe</code>, and <code>MUTATION</code> modes against real PostgreSQL 14 OCC and disk checkpoints.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Commit Milestone 8 artifacts &amp; tag</div><div class="lz-nsub">Add the Kafka Streams/SQL topology, PostgreSQL OCC DDL, runbook, and proof logs to your course project repo and tag <code>milestone-8</code>.</div></div></div>
</div>

<h3>2. Starter Code — Run Immediately to See All 4 Checks FAIL</h3>
<p>The starter file <code>chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs</code> runs on pure Node.js 22 LTS (use <strong>Node 22.18+</strong> for direct <code>.ts</code> execution in Milestone 8, or add <code>--experimental-strip-types</code> on older 22.x) with zero external packages. It is a deterministic <strong>configuration-audit simulator</strong> whose error counters (such as <code>đếmTrùngHop=5</code>, <code>repartitionThừa=8</code>, <code>alertsSent=4</code>, <code>emailTrùngReplay=6</code>) are <strong>illustrative numbers</strong> modeling each failure mode — not measurements from a live Kafka broker (for a real brokerless Kafka Streams test using <code>TopologyTestDriver</code>, see the self-check section below). Run it first to observe the exact failing baseline:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt of chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs (4 TODO functions to fix)</span>
<span class="tok-comment">// Pure Node.js config-audit simulator (illustrative error counts) — run: node chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs</span>
function buildStreamsCoreConfig() {
  return {
    roomStatusTopicPolicy: 'delete', roomStatusMode: 'kstream',
    repartitionByRoomKey: false, transformOp: 'map',
    instances: 3, threadsPerInstance: 2,
    stateDirPersistent: false, changelogEnabled: false,
    standbyReplicas: 0, processingGuarantee: 'at_least_once',
  };
}

function buildWindowJoinConfig() {
  return {
    timeSemantics: 'processing_time', gracePeriodSec: 0,
    windowTypeForBilling: 'hopping', suppressUntilWindowCloses: false,
    emitHeartbeatOnIdlePartition: false, rightTablePartitions: 6,
    rightTablePartitioner: 'legacy_mismatch',
    equipmentRefLookupMode: 'ktable_rekey', maxTaskIdleMs: 0,
  };
}

function buildKsqlFlinkConfig() {
  return {
    ksqlAutoOffsetReset: 'latest', ksqlQueryMode: 'push_changes',
    ksqlValidateApiInput: false, ksqlRestExposedPublic: true,
    engineForHeavyIot: 'kafka_streams', flinkTaskSlots: 4,
    flinkSourceIdleTimeoutSec: 0, flinkOutOfOrdernessSec: 0,
    flinkSideOutputEnabled: false, flinkCheckpointingEnabled: false,
    flinkRestProtected: false,
  };
}

function buildEventSourcingCqrsConfig() {
  return {
    eventLogCleanupPolicy: 'compact', eventLogRetentionMs: 604800000,
    snapshotTopicPolicy: 'delete', readYourOwnWritesGuard: false,
    rebuildStrategy: 'in_place_truncate', sideEffectInsideProjection: true,
    writeSideOccStore: 'kafka_direct',
  };
}</code></pre>

<details><summary><strong>Full grader for <code>01-khoi-dau-lab-8.mjs</code> (paste it under the four functions, do not edit it)</strong></summary>
<p>This part only measures your choices and prints PASS or FAIL.</p>
<pre><code class="language-javascript">function hashKey(key, parts) {
  let h = 2166136261;
  for (let i = 0; i &lt; key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h &gt;&gt;&gt; 0) % parts;
}

function legacyHashKey(key, parts) {
  let h = 7;
  for (let i = 0; i &lt; key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
  return (h &gt;&gt;&gt; 0) % parts;
}

function check1StreamsCore(cfg) {
  const sourcePartitions = 4;
  const lostState = cfg.roomStatusTopicPolicy === 'compact' ? 0 : 1;
  const wrongTableMode = cfg.roomStatusMode === 'ktable' ? 0 : 1;

  const bookings = [
    { bookingId: 'BK-01', roomId: 'LAB-A101' }, { bookingId: 'BK-02', roomId: 'LAB-A101' },
    { bookingId: 'BK-03', roomId: 'LAB-A101' }, { bookingId: 'BK-04', roomId: 'LAB-B202' },
    { bookingId: 'BK-05', roomId: 'LAB-B202' }, { bookingId: 'BK-06', roomId: 'LAB-C303' },
    { bookingId: 'BK-07', roomId: 'LAB-C303' }, { bookingId: 'BK-08', roomId: 'LAB-A101' },
  ];
  const roomPartitions = new Map();
  for (const b of bookings) {
    const p = cfg.repartitionByRoomKey ? hashKey(b.roomId, sourcePartitions) : hashKey(b.bookingId, sourcePartitions);
    if (!roomPartitions.has(b.roomId)) roomPartitions.set(b.roomId, new Set());
    roomPartitions.get(b.roomId).add(p);
  }
  let splitRooms = 0;
  for (const parts of roomPartitions.values()) if (parts.size &gt; 1) splitRooms++;

  const extraRepartition = cfg.transformOp === 'mapValues' ? 0 : bookings.length;
  const totalThreads = cfg.instances * cfg.threadsPerInstance;
  const idleThreads = Math.max(0, totalThreads - sourcePartitions);
  const underThreads = Math.max(0, sourcePartitions - totalThreads);

  const penalties = [40000, 50000, 30000, 60000, 60000, 40000, 20000];
  const truth = penalties.reduce((a, b) =&gt; a + b, 0);
  const crashAfter = 5;
  let total = 0;
  let coldRestoreReads = 0;
  if (!cfg.stateDirPersistent &amp;&amp; !cfg.changelogEnabled) {
    total = penalties.slice(crashAfter).reduce((a, b) =&gt; a + b, 0);
  } else {
    coldRestoreReads = cfg.standbyReplicas &gt;= 1 ? 0 : crashAfter;
    if (cfg.processingGuarantee === 'exactly_once_v2') {
      total = truth;
    } else {
      total = truth + penalties[crashAfter - 1];
    }
  }
  const feeDiff = total - truth;

  const pass =
    lostState === 0 &amp;&amp; wrongTableMode === 0 &amp;&amp; splitRooms === 0 &amp;&amp;
    extraRepartition === 0 &amp;&amp; idleThreads === 0 &amp;&amp; underThreads === 0 &amp;&amp;
    feeDiff === 0 &amp;&amp; coldRestoreReads === 0;
  return {
    pass,
    summary: &#96;mấtTrạngThái=&#36;{lostState} | saiKTable=&#36;{wrongTableMode} | phòngVỡMảnh=&#36;{splitRooms} | repartitionThừa=&#36;{extraRepartition} | threadThừa=&#36;{idleThreads} | saiLệchPhí=&#36;{feeDiff} | restoreNguội=&#36;{coldRestoreReads}&#96;,
  };
}

function check2WindowJoin(cfg) {
  const events = [
    { id: 'E1', room: 'LAB-A101', evSec: 10, procSec: 11 },
    { id: 'E2', room: 'LAB-A101', evSec: 25, procSec: 26 },
    { id: 'E3', room: 'LAB-A101', evSec: 40, procSec: 41 },
    { id: 'E4', room: 'LAB-A101', evSec: 80, procSec: 81 },
    { id: 'E5', room: 'LAB-A101', evSec: 50, procSec: 82 },
    { id: 'E6', room: 'LAB-A101', evSec: 95, procSec: 96 },
  ];
  let streamTime = 0;
  let droppedLate = 0;
  const bucketCounts = new Map();
  let updatesAboveThreshold = 0;
  for (const e of events) {
    const t = cfg.timeSemantics === 'event_time' ? e.evSec : e.procSec;
    if (t &gt; streamTime) streamTime = t;
    const winStart = Math.floor(t / 60) * 60;
    const winEnd = winStart + 60;
    if (cfg.timeSemantics === 'event_time' &amp;&amp; streamTime &gt; winEnd + cfg.gracePeriodSec) {
      droppedLate++;
      continue;
    }
    const next = (bucketCounts.get(winStart) ?? 0) + 1;
    bucketCounts.set(winStart, next);
    if (next &gt;= 3) updatesAboveThreshold++;
  }
  const minuteZeroCount = bucketCounts.get(0) ?? 0;
  const minuteSkew = Math.abs(4 - minuteZeroCount);
  const hopDoubleCount = cfg.windowTypeForBilling === 'tumbling' ? 0 : 5;
  const alertsSent = cfg.suppressUntilWindowCloses ? 1 : Math.max(updatesAboveThreshold + 2, 4);
  const stillBuffered = cfg.suppressUntilWindowCloses &amp;&amp; !cfg.emitHeartbeatOnIdlePartition ? 1 : 0;

  const leftParts = 4;
  const roomKeys = ['LAB-A101', 'LAB-B202', 'LAB-C303', 'LAB-D404'];
  const coPartStartupErr = cfg.rightTablePartitions === leftParts ? 0 : 1;
  let joinMissed = 0;
  if (coPartStartupErr === 0) {
    for (let i = 0; i &lt; roomKeys.length; i++) {
      const k = roomKeys[i];
      const lp = hashKey(k, leftParts);
      const rp = cfg.rightTablePartitioner === 'murmur2'
        ? hashKey(k, cfg.rightTablePartitions)
        : legacyHashKey(k, cfg.rightTablePartitions);
      const coldRaceMiss = i === 0 &amp;&amp; cfg.maxTaskIdleMs &lt;= 0;
      if (lp !== rp || coldRaceMiss) joinMissed++;
    }
  }
  const refRepartition = cfg.equipmentRefLookupMode === 'global_ktable' ? 0 : roomKeys.length;

  const pass =
    minuteSkew === 0 &amp;&amp; droppedLate === 0 &amp;&amp; hopDoubleCount === 0 &amp;&amp;
    alertsSent === 1 &amp;&amp; stillBuffered === 0 &amp;&amp; coPartStartupErr === 0 &amp;&amp;
    joinMissed === 0 &amp;&amp; refRepartition === 0;
  return {
    pass,
    summary: &#96;lệchPhút=&#36;{minuteSkew} | droppedLate=&#36;{droppedLate} | đếmTrùngHop=&#36;{hopDoubleCount} | alertsSent=&#36;{alertsSent} | stillBuffered=&#36;{stillBuffered} | lỗiStartCoPart=&#36;{coPartStartupErr} | joinTrượtThầm=&#36;{joinMissed} | refRepartition=&#36;{refRepartition}&#96;,
  };
}

function check3KsqlFlink(cfg) {
  const missedHistory = cfg.ksqlAutoOffsetReset === 'earliest' ? 0 : 4;
  const hangingHttpStreams = cfg.ksqlQueryMode === 'pull_query' ? 0 : 1;
  const ksqlVulns = (cfg.ksqlValidateApiInput ? 0 : 1) + (cfg.ksqlRestExposedPublic ? 1 : 0);

  const sourcePartitions = 4;
  const activeWorkers = cfg.engineForHeavyIot === 'flink' ? cfg.flinkTaskSlots : sourcePartitions;
  const maxThroughput = activeWorkers * 500;
  const incoming = 3600;
  const lagAfter10s = Math.max(0, (incoming - maxThroughput) * 10);
  const watermarkStalledByIdleSource =
    cfg.engineForHeavyIot === 'flink' &amp;&amp; cfg.flinkTaskSlots &gt; sourcePartitions &amp;&amp; cfg.flinkSourceIdleTimeoutSec &lt;= 0 ? 1 : 0;

  const normalLateSec = 10;
  const tooLateSec = 45;
  const normalLateMissed = cfg.flinkOutOfOrdernessSec &gt;= normalLateSec &amp;&amp; cfg.flinkOutOfOrdernessSec &lt;= 30 ? 0 : 1;
  const isBeyondWatermark = tooLateSec &gt; cfg.flinkOutOfOrdernessSec;
  const droppedSilently = isBeyondWatermark &amp;&amp; !cfg.flinkSideOutputEnabled ? 1 : 0;
  const sideOutputCaptured = isBeyondWatermark &amp;&amp; cfg.flinkSideOutputEnabled ? 1 : 0;
  const crashLoss = cfg.flinkCheckpointingEnabled ? 0 : -6;
  const flinkRceRisk = cfg.flinkRestProtected ? 0 : 1;

  const pass =
    missedHistory === 0 &amp;&amp; hangingHttpStreams === 0 &amp;&amp; ksqlVulns === 0 &amp;&amp;
    lagAfter10s === 0 &amp;&amp; watermarkStalledByIdleSource === 0 &amp;&amp; normalLateMissed === 0 &amp;&amp;
    droppedSilently === 0 &amp;&amp; sideOutputCaptured === 1 &amp;&amp;
    crashLoss === 0 &amp;&amp; flinkRceRisk === 0;
  return {
    pass,
    summary: &#96;thiếuLịchSử=&#36;{missedHistory} | kếtNốiTreo=&#36;{hangingHttpStreams} | lỗHổngKsql=&#36;{ksqlVulns} | lagSau10s=&#36;{lagAfter10s} | treoWatermark=&#36;{watermarkStalledByIdleSource} | hụtTrễThường=&#36;{normalLateMissed} | droppedSilently=&#36;{droppedSilently} | sideOutput=&#36;{sideOutputCaptured} | saiLệchCrash=&#36;{crashLoss} | rceFlink=&#36;{flinkRceRisk}&#96;,
  };
}

function check4EventSourcingCqrs(cfg) {
  const walletEvents = [500000, -150000, 50000, -200000];
  const expectedBalance = walletEvents.reduce((a, b) =&gt; a + b, 0);
  let keptEvents = walletEvents;
  if (cfg.eventLogCleanupPolicy === 'compact') {
    keptEvents = [walletEvents[walletEvents.length - 1]];
  } else if (cfg.eventLogRetentionMs !== -1) {
    keptEvents = walletEvents.slice(1);
  }
  const replayedBalance = keptEvents.reduce((a, b) =&gt; a + b, 0);
  const walletDiff = replayedBalance - expectedBalance;
  const snapshotLost = cfg.snapshotTopicPolicy === 'compact' ? 0 : 1;

  const staleRead = cfg.readYourOwnWritesGuard ? 0 : 1;
  const rebuildDowntime = cfg.rebuildStrategy === 'blue_green_new_group' ? 0 : 1;
  const duplicateEmailsOnReplay = cfg.sideEffectInsideProjection ? 6 : 0;

  const negativeWallet = cfg.writeSideOccStore === 'postgres_occ_outbox' ? 0 : 1;
  const wastedPartitionScan = cfg.writeSideOccStore === 'postgres_occ_outbox' ? 0 : 5000;

  const pass =
    walletDiff === 0 &amp;&amp; snapshotLost === 0 &amp;&amp; staleRead === 0 &amp;&amp;
    rebuildDowntime === 0 &amp;&amp; duplicateEmailsOnReplay === 0 &amp;&amp;
    negativeWallet === 0 &amp;&amp; wastedPartitionScan === 0;
  return {
    pass,
    summary: &#96;saiLệchVí=&#36;{walletDiff} | mấtSnapshot=&#36;{snapshotLost} | staleRead=&#36;{staleRead} | downtimeRebuild=&#36;{rebuildDowntime} | emailTrùngReplay=&#36;{duplicateEmailsOnReplay} | âmVí=&#36;{negativeWallet} | quétThừa=&#36;{wastedPartitionScan}&#96;,
  };
}

console.log('[MÔ PHỎNG CẤU HÌNH — số đếm lỗi mang tính minh hoạ, không phải Kafka thật]');
console.log('=== Lab 8 (MÃ KHỞI ĐẦU — Ticket LF-801: Streams + Window/Join + ksqlDB/Flink + ES/CQRS) ===');
const checks = [
  ['1. Kafka Streams cơ bản: KTable, Repartition, State Store &amp; EOS v2 (8.1)', check1StreamsCore(buildStreamsCoreConfig())],
  ['2. Cửa sổ thời gian, Suppress &amp; Join đồng phân vùng (8.2)', check2WindowJoin(buildWindowJoinConfig())],
  ['3. ksqlDB SQL trên luồng &amp; Apache Flink tải cao (8.3)', check3KsqlFlink(buildKsqlFlinkConfig())],
  ['4. Event Sourcing &amp; CQRS trên Kafka: Retention, Rebuild &amp; OCC (8.4)', check4EventSourcingCqrs(buildEventSourcingCqrsConfig())],
];
let passed = 0;
for (const [name, res] of checks) {
  if (res.pass) passed++;
  console.log(&#96;[&#36;{res.pass ? 'PASS' : 'FAIL'}] &#36;{name} -&gt; &#36;{res.summary}&#96;);
}
console.log(&#96;TỔNG KẾT: &#36;{passed}/4 kiểm tra ĐẠT (&#36;{(passed * 2).toFixed(1)}/8.0 điểm phần mã; cộng 2.0 điểm Mốc 8 = 10.0)&#96;);</code></pre>
</details>

<p>Real run output of <code>node chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs</code> (measured on the authoring machine: <code>macOS arm64, Node v22.23.3</code> — deterministic configuration simulation with illustrative counters):</p>
<div class="out">[MÔ PHỎNG CẤU HÌNH — số đếm lỗi mang tính minh hoạ, không phải Kafka thật]
=== Lab 8 (MÃ KHỞI ĐẦU — Ticket LF-801: Streams + Window/Join + ksqlDB/Flink + ES/CQRS) ===
[FAIL] 1. Kafka Streams cơ bản: KTable, Repartition, State Store &amp; EOS v2 (8.1) -&gt; mấtTrạngThái=1 | saiKTable=1 | phòngVỡMảnh=3 | repartitionThừa=8 | threadThừa=2 | saiLệchPhí=-240000 | restoreNguội=0
[FAIL] 2. Cửa sổ thời gian, Suppress &amp; Join đồng phân vùng (8.2) -&gt; lệchPhút=1 | droppedLate=0 | đếmTrùngHop=5 | alertsSent=4 | stillBuffered=0 | lỗiStartCoPart=1 | joinTrượtThầm=0 | refRepartition=4
[FAIL] 3. ksqlDB SQL trên luồng &amp; Apache Flink tải cao (8.3) -&gt; thiếuLịchSử=4 | kếtNốiTreo=1 | lỗHổngKsql=2 | lagSau10s=16000 | treoWatermark=0 | hụtTrễThường=1 | droppedSilently=1 | sideOutput=0 | saiLệchCrash=-6 | rceFlink=1
[FAIL] 4. Event Sourcing &amp; CQRS trên Kafka: Retention, Rebuild &amp; OCC (8.4) -&gt; saiLệchVí=-400000 | mấtSnapshot=1 | staleRead=1 | downtimeRebuild=1 | emailTrùngReplay=6 | âmVí=1 | quétThừa=5000
TỔNG KẾT: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 8 = 10.0)</div>

<p>Watch out for three classic "onion-peeling" traps hidden inside that baseline output! First, in Station 1, cold restore reads look like <code>0</code> only because both persistence and the changelog are turned off — the processor simply threw away 240,000 VND on crash; once you enable the changelog without setting <code>standbyReplicas &gt;= 1</code>, cold restores jump to <code>5</code>, and until you enable <code>exactly_once_v2</code>, the fee skew flips from <code>-240000</code> to <code>+60000</code>. Second, in Station 2, <code>joinTrượtThầm=0</code> looks clean only because <code>lỗiStartCoPart=1</code> (4 vs 6 partitions) already blocked startup with <code>TopologyException</code>! As soon as you fix <code>rightTablePartitions=4</code> without aligning <code>rightTablePartitioner='murmur2'</code> and <code>maxTaskIdleMs &gt; 0</code>, silent join misses immediately surface; likewise, switching to <code>event_time</code> without raising <code>gracePeriodSec &gt;= 20</code> triggers <code>droppedLate=1</code>, and turning on <code>suppressUntilWindowCloses</code> without a heartbeat traps <code>stillBuffered=1</code>. Third, in Station 3, switching to Flink with 12 slots without setting <code>flinkSourceIdleTimeoutSec &gt; 0</code> flips <code>treoWatermark=1</code> because the 8 unassigned source subtasks stall the watermark!</p>

<h3>3. Three-Tier Hints (Try First, Read One Tier at a Time)</h3>
<p>Edit a copy of the starter file and fix the TODO functions yourself first. Open one hint at a time, and only when you are stuck.</p>

<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
    <li><strong>Station 1 (<a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a>):</strong> Current entity state requires a compacted topic read as a <code>KTable</code>; stateful aggregations grouped by a different field need a repartition step; value-only transforms should never mark the key dirty; active <code>StreamThread</code>s cannot exceed source partition count; and surviving crashes without cold replays or duplicate counts requires persistent <code>state.dir</code>, changelog, warm standby replicas, and <code>exactly_once_v2</code>.</li>
    <li><strong>Station 2 (<a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a>):</strong> Billing/usage windows must use <code>event_time</code> with a grace period wide enough for out-of-order arrivals (<code>&gt;= 20s</code>) and non-overlapping <code>tumbling</code> buckets; <code>suppress()</code> eliminates duplicate intermediate alerts only if Stream Time keeps advancing via per-partition heartbeats; <code>KStream–KTable</code> joins require identical partition counts (otherwise Kafka Streams fails at startup with <code>TopologyException</code>), matching partitioners/keys (otherwise joins silently miss), plus <code>max.task.idle.ms &gt; 0</code>; and tiny reference tables belong in a <code>GlobalKTable</code>.</li>
    <li><strong>Station 3 (<a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Lesson 8.3</a>):</strong> Materializing a full table in ksqlDB requires reading from <code>earliest</code>; HTTP request/response dashboards call Pull Queries (with API-layer input validation/allowlisting, a least-privilege account, and private port <code>8088</code> — ksqlDB has no prepared-statement bind parameters), not Push Queries; heavy CPU workloads exceeding 4 source partitions belong on Flink (4 active Kafka source subtasks feeding 12 downstream Task Slots via <code>rebalance()</code>/<code>keyBy()</code> plus source idle-timeout); and late data beyond the watermark should route to a DataStream Side Output while checkpoints guard state and port <code>8081</code> stays locked down.</li>
    <li><strong>Station 4 (<a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Lesson 8.4</a>):</strong> Delta event logs must NEVER use <code>compact</code> — they need <code>delete</code> with infinite retention (<code>-1</code>), reserving <code>compact</code> strictly for full-state snapshots; read-after-write consistency waits for <code>minOffset</code>; zero-downtime rebuilds spin up a Blue/Green consumer group with pure projections (zero email side effects); and per-entity OCC belongs in PostgreSQL + Outbox ahead of Kafka.</li>
  </ul>
</details>

<details><summary><strong>Hint 2 of 3 — settings to use and lessons to reread</strong></summary>
<p>Station 1 comes from <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a>, Station 2 from <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a>, Station 3 from <a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Lesson 8.3</a> and Station 4 from <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Lesson 8.4</a>. These fields map directly to real settings:</p>
<table>
  <thead><tr><th>Lab field</th><th>Real setting</th><th>What it decides</th></tr></thead>
  <tbody>
    <tr><td><code>roomStatusTopicPolicy</code></td><td><code>cleanup.policy</code></td><td>two values: keep all changes, or keep the last value per key</td></tr>
    <tr><td><code>processingGuarantee</code></td><td><code>processing.guarantee</code></td><td>the setting that ties state, output and offsets together</td></tr>
    <tr><td><code>standbyReplicas</code></td><td><code>num.standby.replicas</code></td><td>copies of the state on other instances</td></tr>
    <tr><td><code>stateDirPersistent</code></td><td><code>state.dir</code></td><td>folder of the RocksDB state store</td></tr>
    <tr><td><code>gracePeriodSec</code></td><td><code>TimeWindows.ofSizeAndGrace(...)</code></td><td>window size and how long late events are accepted</td></tr>
    <tr><td><code>suppressUntilWindowCloses</code></td><td><code>Suppressed.untilWindowCloses(...)</code></td><td>one result when the window closes; needs a strict buffer</td></tr>
    <tr><td><code>maxTaskIdleMs</code></td><td><code>max.task.idle.ms</code></td><td>how long a task waits for the other side of a join</td></tr>
    <tr><td><code>ksqlAutoOffsetReset</code></td><td><code>SET 'auto.offset.reset'</code></td><td>must be set before you create the table</td></tr>
    <tr><td><code>flinkOutOfOrdernessSec</code></td><td><code>forBoundedOutOfOrderness(...)</code></td><td>how much delay the watermark accepts</td></tr>
    <tr><td><code>flinkSourceIdleTimeoutSec</code></td><td><code>withIdleness(...)</code></td><td>ignore a source that has no data</td></tr>
    <tr><td><code>flinkSideOutputEnabled</code></td><td><code>sideOutputLateData(...)</code></td><td>a separate stream for records that come too late</td></tr>
    <tr><td><code>eventLogRetentionMs</code></td><td><code>retention.ms</code></td><td>delta log and snapshot need different answers</td></tr>
    <tr><td><code>writeSideOccStore</code></td><td><code>UNIQUE (aggregate_id, version)</code></td><td>PostgreSQL answers with error 23505</td></tr>
  </tbody>
</table>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>This frame has the right shape but no decisions. Replace each <code>undefined</code> with your value and be ready to explain it in one sentence. As it stands, the checks do not pass.</p>
<pre><code class="language-javascript">function buildStreamsCoreConfig() {
  return {
    roomStatusTopicPolicy: undefined, <span class="tok-comment">// TODO: only the newest status of a room matters: 'compact' | 'delete'</span>
    roomStatusMode: undefined, <span class="tok-comment">// TODO: a table or a list of changes? 'ktable' | 'kstream'</span>
    repartitionByRoomKey: undefined, <span class="tok-comment">// TODO: bookings of one room sit in several partitions. Can you count them there?</span>
    transformOp: undefined, <span class="tok-comment">// TODO: you change only the value: 'mapValues' | 'map'</span>
    instances: undefined, <span class="tok-comment">// TODO: instances x threads against 4 partitions</span>
    threadsPerInstance: undefined, <span class="tok-comment">// TODO: see the line above</span>
    stateDirPersistent: undefined, <span class="tok-comment">// TODO: is /tmp still there after a restart?</span>
    changelogEnabled: undefined, <span class="tok-comment">// TODO: where does the state come from if the disk is lost?</span>
    standbyReplicas: undefined, <span class="tok-comment">// TODO: who has a warm copy when an instance dies?</span>
    processingGuarantee: undefined, <span class="tok-comment">// TODO: 'exactly_once_v2' | 'at_least_once'</span>
  };
}

function buildWindowJoinConfig() {
  return {
    timeSemantics: undefined, <span class="tok-comment">// TODO: when it happened or when you read it? 'event_time' | 'processing_time'</span>
    gracePeriodSec: undefined, <span class="tok-comment">// TODO: one event is 20 s late</span>
    windowTypeForBilling: undefined, <span class="tok-comment">// TODO: may one booking count in two windows? 'tumbling' | 'hopping'</span>
    suppressUntilWindowCloses: undefined, <span class="tok-comment">// TODO: one alert or one per update?</span>
    emitHeartbeatOnIdlePartition: undefined, <span class="tok-comment">// TODO: what moves the clock when nobody books?</span>
    rightTablePartitions: undefined, <span class="tok-comment">// TODO: the left topic has 4</span>
    rightTablePartitioner: undefined, <span class="tok-comment">// TODO: 'murmur2' | 'legacy_mismatch'</span>
    equipmentRefLookupMode: undefined, <span class="tok-comment">// TODO: a small table that every instance needs: 'global_ktable' | 'ktable_rekey'</span>
    maxTaskIdleMs: undefined, <span class="tok-comment">// TODO: 0 or a few seconds? What if the table loads later than the stream?</span>
  };
}

function buildKsqlFlinkConfig() {
  return {
    ksqlAutoOffsetReset: undefined, <span class="tok-comment">// TODO: 'earliest' | 'latest'</span>
    ksqlQueryMode: undefined, <span class="tok-comment">// TODO: one HTTP request, one answer: 'pull_query' | 'push_changes'</span>
    ksqlValidateApiInput: undefined, <span class="tok-comment">// TODO: ksqlDB has no bind parameters</span>
    ksqlRestExposedPublic: undefined, <span class="tok-comment">// TODO: who may reach port 8088?</span>
    engineForHeavyIot: undefined, <span class="tok-comment">// TODO: 4 partitions limit one of them: 'flink' | 'kafka_streams'</span>
    flinkTaskSlots: undefined, <span class="tok-comment">// TODO: slots x 500 events per second must cover 3600</span>
    flinkSourceIdleTimeoutSec: undefined, <span class="tok-comment">// TODO: some source subtasks have no partition. Who stops them from holding the clock?</span>
    flinkOutOfOrdernessSec: undefined, <span class="tok-comment">// TODO: accept 10 s of delay, but not much more than 30 s</span>
    flinkSideOutputEnabled: undefined, <span class="tok-comment">// TODO: where does a record go that is 45 s late?</span>
    flinkCheckpointingEnabled: undefined, <span class="tok-comment">// TODO: what survives a crash?</span>
    flinkRestProtected: undefined, <span class="tok-comment">// TODO: what can a stranger upload to port 8081?</span>
  };
}

function buildEventSourcingCqrsConfig() {
  return {
    eventLogCleanupPolicy: undefined, <span class="tok-comment">// TODO: you need every change, not only the last one: 'delete' | 'compact'</span>
    eventLogRetentionMs: undefined, <span class="tok-comment">// TODO: which value means keep forever?</span>
    snapshotTopicPolicy: undefined, <span class="tok-comment">// TODO: here the newest record is enough: 'compact' | 'delete'</span>
    readYourOwnWritesGuard: undefined, <span class="tok-comment">// TODO: a student books and reloads at once</span>
    rebuildStrategy: undefined, <span class="tok-comment">// TODO: can users keep reading during a rebuild? 'blue_green_new_group' | 'in_place_truncate'</span>
    sideEffectInsideProjection: undefined, <span class="tok-comment">// TODO: what happens to emails when you replay from offset 0?</span>
    writeSideOccStore: undefined, <span class="tok-comment">// TODO: two requests spend the same money: 'postgres_occ_outbox' | 'kafka_direct'</span>
  };
}</code></pre>
</details>

<h3>4. Lab 8 Grading Rubric (10.0 Points Total)</h3>
<p>Grade your work objectively (or pair-review your PR) against this 10-point rubric combining the four Lab 8 stations (8.0 points) and Project Milestone 8 (2.0 points):</p>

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
      <td><strong>Station 1 — Kafka Streams Core &amp; State Store (8.1)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 1: compacted <code>KTable</code> room status, repartitioned <code>roomId</code> counts (0 split rooms), <code>mapValues()</code> (0 extra repartitions), 4 matched threads (0 idle), persistent store + changelog + standby + <code>exactly_once_v2</code> (0 fee skew, 0 cold restores).</td>
    </tr>
    <tr>
      <td><strong>Station 2 — Windows, Suppress &amp; Joins (8.2)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 2: Event-Time Tumbling window + Grace Period <code>&gt;= 20s</code> (0 minute skew, 0 drops), <code>suppress()</code> + per-partition heartbeat (<code>alertsSent=1</code>, <code>stillBuffered=0</code>), co-partitioned <code>4p x 4p</code> Stream–Table join with matching <code>murmur2</code> partitioner + <code>max.task.idle.ms</code> (0 startup errors, 0 silent misses), and <code>GlobalKTable</code> lookup (0 repartitions).</td>
    </tr>
    <tr>
      <td><strong>Station 3 — ksqlDB &amp; Apache Flink (8.3)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 3: ksqlDB <code>earliest</code> + Pull Query with API-layer input validation/allowlisting + private port <code>8088</code>; Flink 12 downstream slots (after <code>rebalance()</code>/<code>keyBy()</code>) with source idle-timeout clear 3,600 ev/s with <code>lagSau10s=0</code> &amp; <code>treoWatermark=0</code>, Watermark <code>[10..30s]</code> + DataStream Side Output accept normal jitter and capture 45s-late records (<code>droppedSilently=0</code>), Checkpointing keeps crash loss at 0, and REST <code>8081</code> is protected.</td>
    </tr>
    <tr>
      <td><strong>Station 4 — Event Sourcing &amp; CQRS on Kafka (8.4)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 4: delta log uses <code>delete</code> + <code>retention.ms=-1</code> while snapshots use <code>compact</code>; Read-Your-Own-Writes guard prevents stale reads; Blue/Green rebuild runs cleanly with 0 replay emails; and PostgreSQL OCC + Outbox prevents negative balances and full partition scans.</td>
    </tr>
    <tr>
      <td><strong>Project Milestone 8 — Real PG 14 + Disk Suite &amp; Repo Tag</strong></td>
      <td>2.0</td>
      <td><code>tests/stream-cqrs-check.ts</code> passes <code>6/6 PASS</code> in <code>safe</code> mode, fails <code>0/6</code> in <code>unsafe</code> mode, catches <code>MUTATION=M2_NO_GRACE_AND_SUPPRESS</code> (<code>5/6</code>), plus topology/SQL/DDL/proof committed to your project repo under tag <code>milestone-8</code>.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Project Milestone 8 — Room-Usage Windowed Analytics, CQRS Read Model &amp; Hybrid Write Side</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a>, we planned <strong>Project Milestone 8</strong> right here: <em>time-windowed room-usage statistics</em> — extending your <code>milestone-7</code> Outbox + CDC pipeline (<a href="/courses/kafka/learn?lessonSlug=kafka-7-5-lab">Lab 7.5</a>) with real-time stateful stream processing, a CQRS read model rebuildable from offset 0, and a PostgreSQL OCC write-side guard for concurrent balance/quota updates.</p>

<p><strong>What Milestone 8 means for each suggested course project topic (registered in Lesson 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Course project topic (Lesson 0.8)</th>
      <th>Windowed Stream Analytics &amp; Join (8.1–8.3)</th>
      <th>CQRS Read Model &amp; Write-Side OCC (8.4)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Event-driven LabFlow (default)</strong></td>
      <td>Tumbling 1-min &amp; 15-min room check-in counts (Event Time + Grace + <code>suppress()</code>) joined with <code>rooms</code> <code>KTable</code> (4p &times; 4p) &amp; <code>equipment</code> <code>GlobalKTable</code></td>
      <td><code>wallet:SV-*</code> deposit writes guarded by PostgreSQL <code>UNIQUE(aggregate_id, version)</code> + Outbox; infinite delta log + Blue/Green <code>KTable</code> room-stats rebuild</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (E-commerce)</strong></td>
      <td>Hopping 5-min (1-min advance) product velocity &amp; fraud alerts + Tumbling 1-min order revenue joined with <code>products</code> <code>KTable</code></td>
      <td>Inventory/coupon quota guarded by PostgreSQL OCC + Outbox; Blue/Green order-search Read Model rebuilt with zero duplicate confirmation emails</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Mini ride-hailing)</strong></td>
      <td>Tumbling 1-min surge-pricing demand per city zone joined with <code>zone_multipliers</code> <code>GlobalKTable</code>; Flink Side Output for delayed GPS pings</td>
      <td>Driver wallet &amp; trip-claim concurrency guarded in PostgreSQL OCC; passenger trip-history CQRS projection with Read-Your-Own-Writes <code>minOffset</code></td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Wallet &amp; reconciliation)</strong></td>
      <td>Session window detecting rapid transfer bursts per account + Tumbling 1-min reconciliation totals with <code>exactly_once_v2</code></td>
      <td>Strict PostgreSQL <code>UNIQUE(account_id, version)</code> preventing double-spend overdrafts; infinite immutable delta log + compacted balance snapshots</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (<code>cuongthai.com</code> extension)</strong></td>
      <td>Tumbling 1-min post/comment rate analytics &amp; spam-burst detection (mirroring <code>cuongthai.com</code>'s per-minute AI quota checks) joined with <code>authors</code> <code>KTable</code></td>
      <td>Post engagement counters built as a CQRS <code>KTable</code> projection; Blue/Green rebuild on formula change without re-triggering notification webhooks</td>
    </tr>
    <tr>
      <td><strong>6. Self-chosen topic</strong></td>
      <td>One Event-Time Tumbling/Hopping/Session window with Grace + <code>suppress()</code> + one co-partitioned Stream–Table or <code>GlobalKTable</code> join</td>
      <td>One entity protected by PostgreSQL OCC + Outbox, infinite event-log topic design, and documented Blue/Green projection rebuild procedure</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Stream Topology &amp; Streaming SQL</span><span class="lz-v"><code>streams/RoomUsageTopology.java</code> (or <code>streams/ksqldb-room-usage.sql</code> / <code>flink-iot-job.sql</code>): Event-Time Tumbling 1-min window, Grace Period, <code>Suppressed.untilWindowCloses</code>, co-partitioned <code>KTable</code> join, <code>GlobalKTable</code> lookup, and <code>processing.guarantee=exactly_once_v2</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Hybrid Write-Side OCC DDL</span><span class="lz-v"><code>db/milestone-8-occ-events.sql</code>: <code>domain_events</code> with <code>UNIQUE(aggregate_id, version)</code> + B-tree index + <code>outbox_events</code> written in one PostgreSQL transaction so concurrent commands never overdraw balances.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Real PG 14 + Disk Verification</span><span class="lz-v"><code>tests/stream-cqrs-check.ts</code> runs real PostgreSQL 14 OCC (port <code>20045</code>) + real disk state/checkpoint files in <code>tmp/kafka-8-5-lab/</code> across <code>safe</code>, <code>unsafe</code>, and <code>MUTATION</code> modes.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Proof Bundle &amp; Git Tag</span><span class="lz-v"><code>docs/milestone-8-streams-cqrs.md</code> (topology diagram, engine choice rationale, Blue/Green rebuild runbook) + <code>docs/milestone-8-proof.txt</code> (Lab 8 <code>4/4 PASS</code> + Milestone 8 <code>6/6 PASS</code>, <code>0/6 unsafe</code>, and <code>MUTATION</code> catch), tagged <code>milestone-8</code>.</span></div>
</div>

<p><strong>Requirements for <code>tests/stream-cqrs-check.ts</code>.</strong> The script uses a real PostgreSQL 14 and real files on disk. Kafka Streams itself is simulated. CI runs it before every merge.</p>
<ul>
  <li>Two requests try to spend <code>150000</code> from a wallet of <code>200000</code>. One succeeds, the other gets <code>BLOCKED_23505</code>, and the balance is <code>50000</code>.</li>
  <li>Replaying the wallet log gives the exact balance. After a crash the fee total is exact too.</li>
  <li>The window at 10:00 counts four check-ins, sends one alert and puts one late record into the side output.</li>
  <li>All four rooms join, and the rebuild sends no email.</li>
  <li><code>MODE=safe</code> prints <code>6/6</code>, <code>MODE=unsafe</code> prints <code>0/6</code>, and each mutation fails exactly one check.</li>
</ul>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Draw the seven check-ins on a time line. Mark the end of the window and the end of the grace period.</li>
  <li>After a crash you have a total and an offset. What goes wrong if you save only one of them?</li>
  <li>Both requests read version 1. Who decides which one may write version 2: your code or the database?</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — APIs and lessons to reread</strong></summary>
<p>Use <code>UNIQUE (...)</code> and an outbox row in one <code>BEGIN ... COMMIT</code>, <code>fs.writeFileSync</code> and <code>JSON.parse</code>, and <code>Math.floor(t / 60) * 60</code> for the start of a window. Reread <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a> for state and recovery, <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a> for windows and joins, and <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Lesson 8.4</a> for event logs, versions and rebuilds.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>The database start, the data and the report are ready. The script stops with a <code>TODO</code> error until you write the eleven parts. It needs PostgreSQL 14 and <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>, plus Node 22.18 or newer.</p>
<pre><code class="language-typescript"><span class="tok-comment">// tests/stream-cqrs-check.ts — frame. Real PostgreSQL and real files, simulated Kafka Streams.</span>
import fs from 'node:fs';
import path from 'node:path';
import { batPgTam } from '../cong-cu/pg-tam.mjs';

const MODE = process.env.MODE === 'unsafe' ? 'unsafe' : 'safe';
const MUTATION = process.env.MUTATION ?? 'none';
const SAFE = MODE === 'safe';
const PG_PORT = 20045;
const TMP_DIR = path.resolve('tmp/kafka-8-5-lab');

const cfg = {
  usePgOccConstraint: SAFE &amp;&amp; MUTATION !== 'M1_DROP_PG_OCC',
  keepInfiniteDeltaLog: SAFE &amp;&amp; MUTATION !== 'M3_COMPACT_DELTA_LOG',
  persistentStoreAndEos: SAFE,
  windowGraceSuppressAndSideOutput: SAFE &amp;&amp; MUTATION !== 'M2_NO_GRACE_AND_SUPPRESS',
  coPartitionedJoinAndGlobalRef: SAFE,
  cleanBlueGreenProjection: SAFE &amp;&amp; MUTATION !== 'M4_SIDE_EFFECT_REPLAY',
};

function hashKey(key: string, parts: number): number {
  let h = 2166136261;
  for (let i = 0; i &lt; key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h &gt;&gt;&gt; 0) % parts;
}

function legacyHashKey(key: string, parts: number): number {
  let h = 7;
  for (let i = 0; i &lt; key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
  return (h &gt;&gt;&gt; 0) % parts;
}

const timer = setTimeout(() =&gt; {
  console.error('Quá thời gian 20 giây — tự dừng để tránh treo.');
  process.exit(1);
}, 20000);
timer.unref();

fs.mkdirSync(TMP_DIR, { recursive: true });
const pg = await batPgTam(PG_PORT, { conf: ['wal_level=logical'] });

try {
  console.log('[CHẠY THẬT PostgreSQL 14.19 + tệp State Store/Checkpoint trên đĩa | MÔ PHỎNG Kafka Streams/Window/Join/CQRS]');
  console.log(&#96;=== Mốc dự án 8 (MODE=&#36;{MODE} | MUTATION=&#36;{MUTATION} | PG=&#36;{PG_PORT}) ===&#96;);

  <span class="tok-comment">// CHECK 1: PostgreSQL</span>
  <span class="tok-comment">// TODO 1: in safe mode, which rule lets only one request create version 2 of a wallet?</span>
  const uniqueClause = 'CHECK (version &gt; 0)';
  pg.psql(&#96;
    CREATE TABLE domain_events (
      seq BIGSERIAL PRIMARY KEY,
      aggregate_id TEXT NOT NULL,
      version INT NOT NULL,
      event_type TEXT NOT NULL,
      delta_vnd INT NOT NULL,
      &#36;{uniqueClause}
    );
    CREATE TABLE outbox_events (
      id BIGSERIAL PRIMARY KEY,
      aggregate_id TEXT NOT NULL,
      version INT NOT NULL,
      event_type TEXT NOT NULL
    );
    CREATE INDEX idx_domain_agg_ver ON domain_events (aggregate_id, version);
    INSERT INTO domain_events (aggregate_id, version, event_type, delta_vnd)
    SELECT 'wallet:BG-' || g, 1, 'TOPUP', 50000 FROM generate_series(1, 3000) AS g;
    INSERT INTO domain_events (aggregate_id, version, event_type, delta_vnd) VALUES
      ('wallet:SV-201', 1, 'DEPOSIT_TOPUP', 200000);
    ANALYZE domain_events;
  &#96;);

  const tryHold = (reqName: string): string =&gt; {
    <span class="tok-comment">// TODO 2: in ONE transaction add version 2 (-150000) to domain_events and one row to outbox_events</span>
    <span class="tok-comment">// TODO 3: return 'COMMITTED', or 'BLOCKED_23505' when PostgreSQL reports a duplicate key</span>
    throw new Error('TODO 1-3: tryHold');
  };
  const r1 = tryHold('REQ_A');
  const r2 = tryHold('REQ_B');
  const balanceStr = pg.psql(&#96;SELECT COALESCE(SUM(delta_vnd), 0) FROM domain_events WHERE aggregate_id = 'wallet:SV-201';&#96;);
  const outboxCount = Number(pg.psql(&#96;SELECT COUNT(*) FROM outbox_events WHERE aggregate_id = 'wallet:SV-201';&#96;));
  const plan = pg.psql(&#96;EXPLAIN (COSTS OFF) SELECT version, delta_vnd FROM domain_events WHERE aggregate_id = 'wallet:SV-201' ORDER BY version;&#96;);
  const balance = Number(balanceStr);
  const usedIndex = /Index Scan|Bitmap Heap Scan/i.test(plan);
  const pass1 = r1 === 'COMMITTED' &amp;&amp; r2 === 'BLOCKED_23505' &amp;&amp; balance === 50000 &amp;&amp; outboxCount === 1 &amp;&amp; usedIndex;

  const walletHistory = [
    { ver: 1, delta: 200000 }, { ver: 2, delta: 300000 }, { ver: 3, delta: -150000 },
    { ver: 4, delta: 50000 }, { ver: 5, delta: -200000 },
  ];
  const expectedWallet = walletHistory.reduce((s, e) =&gt; s + e.delta, 0);
  <span class="tok-comment">// TODO 4: keep the full history in safe mode; show what compaction leaves in the other mode</span>
  const retained: typeof walletHistory = [];
  const replayedWallet = retained.reduce((s, e) =&gt; s + e.delta, 0);
  const walletDiff = replayedWallet - expectedWallet;
  const pass2 = walletDiff === 0 &amp;&amp; retained.length === 5;

  const storePath = path.join(TMP_DIR, 'rocksdb-penalty-store.json');
  const chkPath = path.join(TMP_DIR, 'flink-checkpoint-1.json');
  const feeEvents = [40000, 60000, 50000, 30000, 70000, 50000];
  const truthFee = feeEvents.reduce((a, b) =&gt; a + b, 0);
  const crashAfter = 4;
  let storeTotal = 0;
  for (let i = 0; i &lt; crashAfter; i++) storeTotal += feeEvents[i];
  <span class="tok-comment">// TODO 5: write the total AND the committed offset to storePath, and a checkpoint to chkPath</span>
  const diskBytes = fs.existsSync(chkPath) ? fs.statSync(chkPath).size : 0;
  let recoveredTotal = 0;
  <span class="tok-comment">// TODO 6: after the crash, load the file and add only the events that come after its offset</span>
  const feeDiff = recoveredTotal - truthFee;
  const pass3 = feeDiff === 0 &amp;&amp; diskBytes &gt; 0;

  const checkins = [
    { id: 'C1', room: 'LAB-A101', evSec: 8 },
    { id: 'C2', room: 'LAB-A101', evSec: 22 },
    { id: 'C3', room: 'LAB-A101', evSec: 39 },
    { id: 'C4', room: 'LAB-A101', evSec: 70 },  <span class="tok-comment">// streamTime=70s</span>
    { id: 'C5', room: 'LAB-A101', evSec: 52 },
    { id: 'C6', room: 'LAB-A101', evSec: 105 },
    { id: 'C7', room: 'LAB-A101', evSec: 45 },
  ];
  let streamTime = 0;
  let min0Count = 0;
  let sideOutput = 0;
  let droppedSilently = 0;
  let alertsSent = 0;
  for (const c of checkins) {
    if (c.evSec &gt; streamTime) streamTime = c.evSec;
    <span class="tok-comment">// TODO 7: find the 1-minute window of this event; is it still open when you add 15 s of grace?</span>
    <span class="tok-comment">// TODO 8: too late: side output in safe mode, a silent drop in the other mode</span>
    <span class="tok-comment">// TODO 9: one alert when the window closes, not one for every update</span>
  }
  const pass4 = min0Count === 4 &amp;&amp; alertsSent === 1 &amp;&amp; sideOutput === 1 &amp;&amp; droppedSilently === 0;

  const rooms = ['LAB-A101', 'LAB-B202', 'LAB-C303', 'LAB-D404'];
  const rightParts = 4;
  let matched = 0;
  <span class="tok-comment">// TODO 10: a room matches only when both sides put it in the same partition (hashKey or legacyHashKey)</span>
  const partitioner = cfg.coPartitionedJoinAndGlobalRef ? 'murmur2' : 'legacy_mismatch';
  const refRepartition = cfg.coPartitionedJoinAndGlobalRef ? 0 : rooms.length;
  const pass5 = matched === 4 &amp;&amp; refRepartition === 0;

  const logEvents = [
    { offset: 0, room: 'LAB-A101', type: 'BOOKED' },
    { offset: 1, room: 'LAB-A101', type: 'BOOKED' },
    { offset: 2, room: 'LAB-A101', type: 'CANCELLED' },
    { offset: 3, room: 'LAB-A101', type: 'BOOKED' },
  ];
  <span class="tok-comment">// TODO 11: build the new read model from offset 0 without sending any email</span>
  const v2Active = 0;
  const emailSentDuringRebuild = logEvents.length;
  const staleRead = 1;
  const pass6 = v2Active === 2 &amp;&amp; emailSentDuringRebuild === 0 &amp;&amp; staleRead === 0;

  const rows: Array&lt;[string, boolean, string]&gt; = [
    ['1. PostgreSQL 14 thật — OCC UNIQUE(aggregate_id, version) &amp; Outbox', pass1, &#96;reqA=&#36;{r1} | reqB=&#36;{r2} | sốDư=&#36;{balance} | outbox=&#36;{outboxCount} | indexScan=&#36;{usedIndex}&#96;],
    ['2. Event Log retention vô hạn vs Compaction phá lịch sử delta', pass2, &#96;sựKiệnCòn=&#36;{retained.length}/5 | sốDưReplay=&#36;{replayedWallet} | saiLệchVí=&#36;{walletDiff}&#96;],
    ['3. State Store &amp; Checkpoint trên đĩa thật + phục hồi EOS v2', pass3, &#96;chkBytes=&#36;{diskBytes}B | recovered=&#36;{recoveredTotal} | saiLệchPhí=&#36;{feeDiff}&#96;],
    ['4. Cửa sổ Tumbling 1 phút (Event Time + Grace + Suppress + Side Output)', pass4, &#96;LAB-A101@10:00=&#36;{min0Count} | alertsSent=&#36;{alertsSent} | sideOutput=&#36;{sideOutput} | droppedSilently=&#36;{droppedSilently}&#96;],
    ['5. Stream-Table Join đồng phân vùng (4p x 4p) &amp; GlobalKTable', pass5, &#96;joinKhớp=&#36;{matched}/4 | rightParts=&#36;{rightParts} | partitioner=&#36;{partitioner} | refRepartition=&#36;{refRepartition}&#96;],
    ['6. CQRS Read Model Blue/Green Rebuild &amp; Read-Your-Own-Writes', pass6, &#96;v2Active=&#36;{v2Active} | emailTrùngReplay=&#36;{emailSentDuringRebuild} | staleRead=&#36;{staleRead}&#96;],
  ];

  let passed = 0;
  for (const [label, ok, detail] of rows) {
    if (ok) passed++;
    console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{label} -&gt; &#36;{detail}&#96;);
  }
  console.log(&#96;KẾT QUẢ: &#36;{passed}/6 kiểm tra đường ống Stream Processing + CQRS ĐẠT&#96;);
  console.log(
    passed === 6
      ? 'KẾT LUẬN: ĐẠT CHUẨN MỐC 8 (Write Side PG OCC -&gt; Stream Window/Join/State Store -&gt; CQRS Read Model 0 âm ví, 0 mất trạng thái, 0 spam cảnh báo)'
      : 'KẾT LUẬN: VI PHẠM CHUẨN MỐC 8 (CI chặn merge Pull Request)'
  );
} finally {
  await pg.tat();
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
}</code></pre>
</details>

<p>Run the three cases:</p>
<pre><code class="language-bash">node tests/stream-cqrs-check.ts
MODE=unsafe node tests/stream-cqrs-check.ts
MUTATION=M2_NO_GRACE_AND_SUPPRESS node tests/stream-cqrs-check.ts</code></pre>

<p><strong>Reference result, <code>MODE=safe</code></strong> (your target, from an earlier real run; the file size can differ a little):</p>
<div class="out">[CHẠY THẬT PostgreSQL 14.19 + tệp State Store/Checkpoint trên đĩa | MÔ PHỎNG Kafka Streams/Window/Join/CQRS]
=== Mốc dự án 8 (MODE=safe | MUTATION=none | PG=20045) ===
[PASS] 1. PostgreSQL 14 thật — OCC UNIQUE(aggregate_id, version) &amp; Outbox -&gt; reqA=COMMITTED | reqB=BLOCKED_23505 | sốDư=50000 | outbox=1 | indexScan=true
[PASS] 2. Event Log retention vô hạn vs Compaction phá lịch sử delta -&gt; sựKiệnCòn=5/5 | sốDưReplay=200000 | saiLệchVí=0
[PASS] 3. State Store &amp; Checkpoint trên đĩa thật + phục hồi EOS v2 -&gt; chkBytes=47B | recovered=300000 | saiLệchPhí=0
[PASS] 4. Cửa sổ Tumbling 1 phút (Event Time + Grace + Suppress + Side Output) -&gt; LAB-A101@10:00=4 | alertsSent=1 | sideOutput=1 | droppedSilently=0
[PASS] 5. Stream-Table Join đồng phân vùng (4p x 4p) &amp; GlobalKTable -&gt; joinKhớp=4/4 | rightParts=4 | partitioner=murmur2 | refRepartition=0
[PASS] 6. CQRS Read Model Blue/Green Rebuild &amp; Read-Your-Own-Writes -&gt; v2Active=2 | emailTrùngReplay=0 | staleRead=0
KẾT QUẢ: 6/6 kiểm tra đường ống Stream Processing + CQRS ĐẠT
KẾT LUẬN: ĐẠT CHUẨN MỐC 8 (Write Side PG OCC -&gt; Stream Window/Join/State Store -&gt; CQRS Read Model 0 âm ví, 0 mất trạng thái, 0 spam cảnh báo)</div>

<p><strong>Reference result, <code>MODE=unsafe</code></strong>. The wallet goes below zero, four of five events are lost and four emails are sent again:</p>
<div class="out">[CHẠY THẬT PostgreSQL 14.19 + tệp State Store/Checkpoint trên đĩa | MÔ PHỎNG Kafka Streams/Window/Join/CQRS]
=== Mốc dự án 8 (MODE=unsafe | MUTATION=none | PG=20045) ===
[FAIL] 1. PostgreSQL 14 thật — OCC UNIQUE(aggregate_id, version) &amp; Outbox -&gt; reqA=COMMITTED | reqB=COMMITTED | sốDư=-100000 | outbox=2 | indexScan=true
[FAIL] 2. Event Log retention vô hạn vs Compaction phá lịch sử delta -&gt; sựKiệnCòn=1/5 | sốDưReplay=-200000 | saiLệchVí=-400000
[FAIL] 3. State Store &amp; Checkpoint trên đĩa thật + phục hồi EOS v2 -&gt; chkBytes=0B | recovered=120000 | saiLệchPhí=-180000
[FAIL] 4. Cửa sổ Tumbling 1 phút (Event Time + Grace + Suppress + Side Output) -&gt; LAB-A101@10:00=3 | alertsSent=2 | sideOutput=0 | droppedSilently=2
[FAIL] 5. Stream-Table Join đồng phân vùng (4p x 4p) &amp; GlobalKTable -&gt; joinKhớp=2/4 | rightParts=4 | partitioner=legacy_mismatch | refRepartition=4
[FAIL] 6. CQRS Read Model Blue/Green Rebuild &amp; Read-Your-Own-Writes -&gt; v2Active=2 | emailTrùngReplay=4 | staleRead=1
KẾT QUẢ: 0/6 kiểm tra đường ống Stream Processing + CQRS ĐẠT
KẾT LUẬN: VI PHẠM CHUẨN MỐC 8 (CI chặn merge Pull Request)</div>

<p><strong>Reference result, <code>MUTATION=M2_NO_GRACE_AND_SUPPRESS</code></strong>. Only check 4 fails:</p>
<div class="out">[CHẠY THẬT PostgreSQL 14.19 + tệp State Store/Checkpoint trên đĩa | MÔ PHỎNG Kafka Streams/Window/Join/CQRS]
=== Mốc dự án 8 (MODE=safe | MUTATION=M2_NO_GRACE_AND_SUPPRESS | PG=20045) ===
[PASS] 1. PostgreSQL 14 thật — OCC UNIQUE(aggregate_id, version) &amp; Outbox -&gt; reqA=COMMITTED | reqB=BLOCKED_23505 | sốDư=50000 | outbox=1 | indexScan=true
[PASS] 2. Event Log retention vô hạn vs Compaction phá lịch sử delta -&gt; sựKiệnCòn=5/5 | sốDưReplay=200000 | saiLệchVí=0
[PASS] 3. State Store &amp; Checkpoint trên đĩa thật + phục hồi EOS v2 -&gt; chkBytes=47B | recovered=300000 | saiLệchPhí=0
[FAIL] 4. Cửa sổ Tumbling 1 phút (Event Time + Grace + Suppress + Side Output) -&gt; LAB-A101@10:00=3 | alertsSent=2 | sideOutput=0 | droppedSilently=2
[PASS] 5. Stream-Table Join đồng phân vùng (4p x 4p) &amp; GlobalKTable -&gt; joinKhớp=4/4 | rightParts=4 | partitioner=murmur2 | refRepartition=0
[PASS] 6. CQRS Read Model Blue/Green Rebuild &amp; Read-Your-Own-Writes -&gt; v2Active=2 | emailTrùngReplay=0 | staleRead=0
KẾT QUẢ: 5/6 kiểm tra đường ống Stream Processing + CQRS ĐẠT
KẾT LUẬN: VI PHẠM CHUẨN MỐC 8 (CI chặn merge Pull Request)</div>

<h4>Common mistakes</h4>
<ul>
  <li>Reading the balance first and writing later without a version. Both requests pass the check.</li>
  <li>Turning on <code>compact</code> for a log of changes. Only the last change of each wallet stays.</li>
  <li>Closing the window by the clock of your computer. Late events then fall into the wrong minute.</li>
  <li>Sending emails inside the code that builds the read model. Every rebuild sends them again.</li>
</ul>

<div class="callout ok">
  <p><strong>🎯 Done when (Milestone 8 acceptance criteria):</strong></p>
  <ul>
    <li>Your modified <code>01-khoi-dau-lab-8.mjs</code> passes <code>4/4 PASS (8.0/8.0)</code> across all four Chapter 8 stations.</li>
    <li><code>tests/stream-cqrs-check.ts</code> outputs <code>6/6 PASS</code> in <code>safe</code> mode, <code>0/6</code> in <code>unsafe</code> mode, and catches at least one mutation (e.g., <code>MUTATION=M2_NO_GRACE_AND_SUPPRESS</code> or <code>MUTATION=M1_DROP_PG_OCC</code>).</li>
    <li>Your course project repo contains the windowed stream topology (Java Streams or ksqlDB/Flink SQL), PostgreSQL OCC DDL (<code>db/milestone-8-occ-events.sql</code>), and <code>docs/milestone-8-proof.txt</code>, tagged <code>milestone-8</code>.</li>
  </ul>
</div>

<h3>6. Production Traps, Real-World Evidence &amp; Attacker Angle</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating Kafka Streams <code>processing.guarantee=exactly_once_v2</code> or Kafka compaction as a silver bullet for external databases and Event Sourcing.</strong> Two expensive production outages stem from mixing up these guarantees. First, <code>exactly_once_v2</code> uses Kafka Transactions (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">4.3</a>) strictly across Kafka input offsets, internal changelog topics, and Kafka output topics — it does <em>not</em> wrap an HTTP webhook, email API, or external PostgreSQL row, nor does it provide per-entity optimistic concurrency control (<code>expectedVersion</code>). Second, flipping <code>cleanup.policy=compact</code> on an Event Sourcing delta topic (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">5.4</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">8.4</a>) permanently erases earlier balance deltas and corrupts every future replay; reserve <code>compact</code> strictly for current-state <code>KTable</code> topics and full snapshots.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running stateful Kafka Streams or Apache Flink on ephemeral container disks or oversized stacks on a small VPS.</strong> Putting RocksDB <code>state.dir</code> on ephemeral <code>/tmp</code> with <code>num.standby.replicas=0</code> means every rolling deploy wipes the local store and forces a cold replay of gigabytes of changelog records before the pod can resume traffic. Conversely, spinning up an entire Apache Flink cluster (JobManager + TaskManagers + ZooKeeper/HA storage) for a 20 ev/s student MVP on a 6 GB VPS starves PostgreSQL and triggers Linux OOM kills (<code>exit 137</code>). Match the engine to the actual bottleneck: Node/Spring consumer for simple stateless work, Kafka Streams/ksqlDB for Kafka-native stateful windows within partition count, and Flink only when state size, multi-source pipelines, or scaling downstream processing beyond source partition count (via <code>rebalance()</code>/<code>keyBy()</code> + source idle-timeout) genuinely demand it.</p></div>

<p><strong>Four "What if…" reflexes for Chapter 8:</strong></p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">What if… 1</span>
    <span class="lz-t">A room has no check-ins after 10:02?</span>
    <span class="lz-d">Both <code>Suppressed.untilWindowCloses</code> and <code>Suppressed.untilTimeLimit</code> flush strictly by <em>Stream Time</em> (event-time progress on that partition), never wall-clock time! If a partition goes completely silent at night, the last window stays buffered until morning unless you emit periodic <strong>heartbeat records into each partition</strong> (or use low-level Processor API wall-clock punctuation when wall-clock flushing is required).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if… 2</span>
    <span class="lz-t">Someone scales a 4-partition topic to 8?</span>
    <span class="lz-d">Increasing partitions changes <code>murmur2(key) % N</code>! New events for <code>LAB-A101</code> land in a different partition from historical events, breaking stateful aggregations, co-partitioned joins, and Event Sourcing replay order unless you migrate to a new topic version cleanly.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if… 3</span>
    <span class="lz-t">A projection bug miscounted active rooms for 3 days?</span>
    <span class="lz-d">Never truncate the live Read Model table in place! Spin up a Blue/Green consumer group (e.g., <code>rm-room-stats-v2</code>) reading from offset 0 into a fresh table with side effects disabled, verify counts at lag 0, flip the read API pointer atomically, then retire <code>v1</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if… 4</span>
    <span class="lz-t">You run Node.js without a JVM service?</span>
    <span class="lz-d">Apache Kafka Streams is JVM-only. A Node.js team can still consume Kafka via KafkaJS (check maintenance status on GitHub/npm first) or <code>@confluentinc/kafka-javascript</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">6.3</a>) for stateless/CQRS projections, or query a dedicated ksqlDB / Flink SQL / Java Streams service over HTTP or compacted output topics.</span>
  </div>
</div>

<p><strong>Real-world production evidence (official sources):</strong></p>
<ul>
  <li><strong>Martin Fowler (<a href="https://martinfowler.com/eaaDev/EventSourcing.html" target="_blank" rel="noopener">Event Sourcing</a>):</strong> established the foundational engineering rules you just tested in Station 4 — rebuild application state deterministically from the append-only event log, accelerate long replays with periodic snapshots, and strictly isolate external gateways (emails, payment APIs) during replay so historical recovery never triggers duplicate real-world actions.</li>
  <li><strong>Cloudflare Engineering (<a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">July 19, 2022</a> &amp; <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">January 24, 2023</a>):</strong> running Kafka across 14 clusters and ~330 nodes since 2014 (over one trillion messages, one Protobuf message type per topic on Messagebus), Cloudflare learned that liveness checks verifying only broker sockets miss stuck stream consumers — moving to committed-offset/lag progress checks caught silent stalls automatically on Kubernetes.</li>
</ul>

<div class="note-ct">
  <p><strong>Real lessons from <code>cuongthai.com</code> applied to Lab 8:</strong></p>
  <ul>
    <li><strong>VPS 6 GB RAM &amp; OOM <code>exit 137</code> during parallel builds:</strong> building Docker images in parallel directly on the 6 GB VPS running Next.js, Express, PostgreSQL, and Redis got killed by the OS (<code>exit 137</code>), proving why heavy JVM/Flink clusters must not share a tiny VPS with your primary database.</li>
    <li><strong>August 18, 2026 disk exhaustion (<code>no space left on device</code>, 1.8 GB free during a Next.js build):</strong> reminds us to cap RocksDB <code>state.dir</code> growth, set window retention bounds, and monitor disk free space aggressively (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>).</li>
    <li><strong>Per-minute/per-day AI anti-spam &amp; CT Work 60s heartbeat leases:</strong> counting AI requests per minute/day per IP mirrors Station 2's fixed/tumbling time windows, while CT Work's 60-second lease scanner marking silent agents as <code>Blocked</code> mirrors how idle-partition heartbeats and inactivity gaps detect stalled streams.</li>
    <li><strong>August 19–20, 2026 (11 overlapping releases) &amp; Test keys in the wrong place (dev/test sending real emails &amp; stray R2 files):</strong> parallel release clicks proved why Station 4 needs database-level OCC (<code>UNIQUE(aggregate_id, version)</code>) rather than hoping events arrive one by one — and why CQRS projections must isolate email/external gateways before any replay!</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>Attacker angle (two hypothetical scenarios &amp; concrete defenses):</strong></p>
  <ul>
    <li><strong>Hypothetical Scenario 1 — Future-Timestamp Poisoning &amp; Unbounded Window/State Store Bomb:</strong> An attacker sends crafted IoT events with timestamps 10 years in the future to jump <em>Stream Time</em> / <em>Watermark</em> forward, causing legitimate live events to be discarded as "late", OR floods millions of random synthetic <code>roomId</code> keys to bloat RocksDB <code>state.dir</code> and <code>Suppressed</code> memory buffers until the pod OOMs or fills the disk. <em>Defense:</em> validate keys against an allowlist and clamp/reject unreasonable future event timestamps at the API/ingest gateway (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2</a>), bound <code>Suppressed.BufferConfig.maxBytes().shutDownWhenFull()</code>, set finite window store retention, and monitor <code>dropped-records-total</code> + disk usage.</li>
    <li><strong>Hypothetical Scenario 2 — Exposed ksqlDB <code>8088</code> / Flink <code>8081</code> &amp; Replay-Amplified Side Effects:</strong> Leaving ksqlDB REST <code>8088</code> unauthenticated or concatenating raw user input into Pull Queries enables SQL injection or runaway persistent queries, while exposing Flink JobManager <code>8081</code> lets an attacker upload a malicious JAR for direct Remote Code Execution (RCE); meanwhile, if a compromised or buggy replay hits a projection containing live email/webhook calls, replaying 100,000 events becomes an automated spam/charge cannon. <em>Defense:</em> bind ports <code>8088</code> and <code>8081</code> strictly to private networks behind mTLS/RBAC, disable ad-hoc JAR uploads in Flink Application Mode, validate/allowlist &amp; escape all inputs at the backend API layer using a least-privilege ksqlDB account (never concatenate raw strings), and keep CQRS projections 100% pure (zero external side effects).</li>
  </ul>
</div>

<h3>How Companies Do It in Production</h3>
<ul>
  <li><strong>Topology Naming &amp; Upgrade Discipline:</strong> Java teams name every stateful operator explicitly (<code>Named.as(...)</code>, <code>Materialized.as(...)</code>, <code>Repartitioned.as(...)</code>) and snapshot <code>topology.describe()</code> in Git tests so a harmless refactor never silently changes internal changelog/repartition topic names and breaks upgrades.</li>
  <li><strong>Stateful Persistence on Kubernetes:</strong> stateful Kafka Streams and Flink jobs run with persistent volumes (for example Kubernetes <code>StatefulSet</code> + PVC — you will study StatefulSets in depth in <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">Kubernetes 5.2</a>), <code>num.standby.replicas=1</code>, and durable object-storage checkpoints (S3/R2) so rolling restarts recover in seconds instead of hours.</li>
  <li><strong>Engine Selection Without Hype:</strong> teams keep stateless fan-out and simple CQRS projections in standard Node.js/Spring consumers, adopt Kafka Streams or ksqlDB when transformations live wholly inside Kafka, and reserve Apache Flink for multi-terabyte state, complex event-time watermarks/Side Outputs, or unified batch+streaming across heterogeneous sinks (you will compare streaming engines further in <a href="/courses/data-engineering/learn?lessonSlug=dataeng-10-3-cong-cu">Data Engineering 10.3</a> and <a href="/courses/spark-lakehouse/learn?lessonSlug=spark-lh-4-5-spark-vs-flink">Spark &amp; Lakehouse 4.5</a>).</li>
  <li><strong>Hybrid Event Store + CQRS Governance:</strong> unless a company invests in a dedicated Event Store database, most production systems use PostgreSQL with <code>UNIQUE(aggregate_id, version)</code> + Transactional Outbox as the strongly consistent Write Side (<a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a>), Kafka as the immutable event backbone, and Blue/Green CQRS projections on the Read Side (full architectural patterns are covered in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Software Architecture 9.4</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-5-event-sourcing">9.5</a>).</li>
  <li><strong>End-to-End Stream Observability:</strong> on-call dashboards track consumer lag, <code>dropped-records-total</code>, RocksDB disk usage, Flink checkpoint duration/failures, and Read Model offset freshness across boundaries (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a> and upcoming <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
</ul>

<h3>What Interviewers Will Ask</h3>
<ol>
  <li><strong>Intern / Fresher:</strong> <em>"In Kafka Streams, when do you model a topic as a <code>KStream</code> versus a <code>KTable</code>, and what breaks if you mix them up?"</em><br>
  <strong>Sample answer:</strong> A <code>KStream</code> is an append-only ledger of immutable events (every record is an <code>INSERT</code>, like each room check-in or deposit delta), while a <code>KTable</code> is a changelog of current state per key (each record is an <code>UPSERT</code>, and a <code>null</code> value tombstone acts as <code>DELETE</code>, like current room status). Reading room status as a <code>KStream</code> keeps stale entries and misses deletions, while compacting a delta event log into a <code>KTable</code> wipes historical transactions and destroys audit/balance sums.<br>
  <strong>Follow-up "why":</strong> <em>"Why must a <code>KTable</code> source topic usually use <code>cleanup.policy=compact</code> instead of <code>delete</code>?"</em> &rarr; With <code>delete</code> (default 7 days), the running RocksDB State Store keeps existing keys in memory/disk, but any entity unchanged for a week disappears when an instance restarts, fails over, or rebuilds/restores its store from the expired source topic.<br>
  <strong>Common mistake:</strong> Saying <code>KTable</code> is stored inside Kafka brokers as a SQL table rather than materialized locally in each Streams instance's RocksDB State Store backed by a compacted topic.</li>

  <li><strong>Junior (0–1 year):</strong> <em>"Why does a 1-minute Tumbling window alert fire 4 times for the same minute, and how do you fix it without losing late check-ins?"</em><br>
  <strong>Sample answer:</strong> Kafka Streams updates windowed aggregates continuously as each event arrives (emitting intermediate counts). To alert once per closed window while still catching late records, configure Event Time + a bounded Grace Period (<code>TimeWindows.ofSizeAndGrace(Duration.ofMinutes(1), Duration.ofSeconds(30))</code>) and chain <code>.suppress(Suppressed.untilWindowCloses(...))</code> so output emits only after Stream Time advances past <code>windowEnd + grace</code>.<br>
  <strong>Follow-up "why":</strong> <em>"What happens if traffic stops completely at 10:02 and no more records arrive on that partition?"</em> &rarr; Stream Time stops advancing, so the <code>10:02</code> window remains buffered inside <code>suppress()</code> until a newer event (or periodic heartbeat record) pushes Stream Time past <code>10:03:30</code>.<br>
  <strong>Common mistake:</strong> Using <code>ofSizeWithNoGrace()</code> thinking it makes results faster, which silently drops every slightly out-of-order network packet.</li>

  <li><strong>Mid-level (1–2 years):</strong> <em>"Your team already uses Kafka Streams, and traffic on one IoT topic jumps to 3,600 ev/s on 4 partitions with 180 GB of state. Would you scale Kafka Streams, add ksqlDB, or adopt Apache Flink?"</em><br>
  <strong>Sample answer:</strong> Scaling Kafka Streams or ksqlDB (which runs on Kafka Streams) hits a hard ceiling at 4 active Stream Tasks because parallelism cannot exceed the 4 source partitions — adding more pods just creates idle threads (unless you migrate to a new topic with more partitions, which reshuffles keys). In Apache Flink, the Kafka source still assigns at most 1 active source subtask per partition (4 active readers), <em>but</em> downstream CPU-heavy processing scales out to 12 Task Slots after <code>rebalance()</code> or <code>keyBy()</code> — remembering to set <code>table.exec.source.idle-timeout</code> / <code>withIdleness(...)</code> so the 8 unassigned source subtasks do not stall the Event-Time Watermark! Flink also manages large checkpoints/savepoints cleanly and routes excessively late events to DataStream Side Outputs without silent drops — though for a small MVP we would never pay Flink's cluster overhead prematurely.<br>
  <strong>Follow-up "why":</strong> <em>"If you instead use ksqlDB for a Node.js dashboard, should the HTTP endpoint run a Push Query or a Pull Query — and how do you prevent SQL injection?"</em> &rarr; Call a Pull Query (point-in-time O(1) lookup against the materialized table), because a Push Query holds an unbounded streaming connection open forever. Because ksqlDB lacks prepared-statement bind parameters (<code>DEFINE</code>/<code>&#36;{var}</code> is only string substitution), validate/allowlist and escape inputs strictly at the backend API layer, never concatenate raw user strings, and connect with a least-privilege ksqlDB account behind private port <code>8088</code>.<br>
  <strong>Common mistake:</strong> Recommending Apache Flink for every Kafka workload regardless of traffic/team size, forgetting source idle-timeout when Flink parallelism exceeds Kafka partitions, or leaving ksqlDB port <code>8088</code> and Flink REST <code>8081</code> exposed.</li>

  <li><strong>Senior (3+ years):</strong> <em>"Can Apache Kafka alone serve as the Event Store for an Event Sourcing + CQRS wallet system? Explain where it works and where it breaks."</em><br>
  <strong>Sample answer:</strong> Kafka excels as the Read-Side event backbone (infinite retention with <code>cleanup.policy=delete</code> and <code>retention.ms=-1</code>, compacted snapshots, and fast Blue/Green <code>KTable</code>/consumer rebuilds from offset 0). However, Kafka is <strong>not</strong> a complete Write-Side Event Store for strict domain invariants: it lacks per-entity optimistic concurrency control (no conditional <code>append if expectedVersion == N</code>), cannot read a single entity's history in O(1) without scanning an entire partition, cannot scale to millions of per-entity topics, and breaks replay order if partition count changes. The proven production architecture uses PostgreSQL with <code>UNIQUE(aggregate_id, version)</code> + Transactional Outbox as the Write Side, Debezium CDC into Kafka, and pure Blue/Green CQRS projections on the Read Side.<br>
  <strong>Follow-up "why":</strong> <em>"Wait — doesn't Kafka's <code>enable.idempotence=true</code> or Kafka Transactions stop two concurrent wallet withdrawals from double-spending?"</em> &rarr; No! Producer idempotence only deduplicates network retries from the same producer session, and Kafka Transactions only make multi-topic writes atomic; neither checks business state (<code>expectedVersion</code>) across two independent API requests.<br>
  <strong>Common mistake:</strong> Turning on <code>cleanup.policy=compact</code> on the event-sourcing log "to save disk space", which permanently destroys historical delta events.</li>
</ol>

<h3>✅ Self-check: requirements, pass criteria and common mistakes</h3>
<p>LabFlow is your own project, so this lesson gives you requirements, reference numbers and hints, not a finished solution. Your proof is a run on your machine that meets the criteria below.</p>

<h4>Requirements and pass criteria</h4>
<table>
  <thead><tr><th>Station</th><th>Requirement</th><th>Pass when the report shows</th></tr></thead>
  <tbody>
    <tr><td>Station 1</td><td>The room table is right, one room is counted in one place, no idle thread, exact fees after a crash</td><td>every counter <code>0</code></td></tr>
    <tr><td>Station 2</td><td>Late events are counted, one alert per window, every room joins</td><td><code>alertsSent=1</code>, every other counter <code>0</code></td></tr>
    <tr><td>Station 3</td><td>Full history, safe HTTP queries, no lag, late data is kept</td><td><code>lagSau10s=0</code>, <code>sideOutput=1</code>, every other counter <code>0</code></td></tr>
    <tr><td>Station 4</td><td>Exact balance after a replay, no stale read, no downtime, no repeated email, no negative wallet</td><td>every counter <code>0</code></td></tr>
  </tbody>
</table>

<p>Run your edited copy:</p>
<pre><code class="language-bash">node chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs</code></pre>

<p><strong>Reference result</strong> (from an earlier real run, Node.js, macOS arm64; use it to compare, your numbers may differ where the note says so):</p>
<div class="out">[MÔ PHỎNG CẤU HÌNH — số đếm lỗi mang tính minh hoạ, không phải Kafka thật]
=== Lab 8 (MÃ KHỞI ĐẦU — Ticket LF-801: Streams + Window/Join + ksqlDB/Flink + ES/CQRS) ===
[PASS] 1. Kafka Streams cơ bản: KTable, Repartition, State Store &amp; EOS v2 (8.1) -&gt; mấtTrạngThái=0 | saiKTable=0 | phòngVỡMảnh=0 | repartitionThừa=0 | threadThừa=0 | saiLệchPhí=0 | restoreNguội=0
[PASS] 2. Cửa sổ thời gian, Suppress &amp; Join đồng phân vùng (8.2) -&gt; lệchPhút=0 | droppedLate=0 | đếmTrùngHop=0 | alertsSent=1 | stillBuffered=0 | lỗiStartCoPart=0 | joinTrượtThầm=0 | refRepartition=0
[PASS] 3. ksqlDB SQL trên luồng &amp; Apache Flink tải cao (8.3) -&gt; thiếuLịchSử=0 | kếtNốiTreo=0 | lỗHổngKsql=0 | lagSau10s=0 | treoWatermark=0 | hụtTrễThường=0 | droppedSilently=0 | sideOutput=1 | saiLệchCrash=0 | rceFlink=0
[PASS] 4. Event Sourcing &amp; CQRS trên Kafka: Retention, Rebuild &amp; OCC (8.4) -&gt; saiLệchVí=0 | mấtSnapshot=0 | staleRead=0 | downtimeRebuild=0 | emailTrùngReplay=0 | âmVí=0 | quétThừa=0
TỔNG KẾT: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 8 = 10.0)</div>
<p>The counters are illustrative numbers from a simulation. More than one value can pass, for example any grace period of 20 seconds or more.</p>

<p><strong>Now with the real tools.</strong> <code>RoomUsageTopologyTest</code> below is your acceptance test. It uses <code>kafka-streams-test-utils</code> 4.4.0 and needs no broker. It fails until <code>RoomUsageTopology.build()</code> is right. Run it with <code>mvn test</code>. It was not run while writing this lesson, because the Kafka and Flink libraries are not on that machine.</p>

<details><summary><strong>Acceptance test: RoomUsageTopologyTest.java</strong></summary>
<pre><code class="language-java"><span class="tok-comment">// 2) RoomUsageTopologyTest.java — the acceptance test for your topology. No broker needed.</span>
class RoomUsageTopologyTest {
  @Test
  void onlyOneAlertWhenTheWindowCloses() {
    Properties props = new Properties();
    props.put(StreamsConfig.APPLICATION_ID_CONFIG, "labflow-room-usage-test");
    props.put(StreamsConfig.BOOTSTRAP_SERVERS_CONFIG, "dummy:9092");

    try (TopologyTestDriver driver = new TopologyTestDriver(RoomUsageTopology.build(), props)) {
      TestInputTopic&lt;String, String&gt; in = driver.createInputTopic(
          "labflow.checkins.by-room", Serdes.String().serializer(), Serdes.String().serializer());
      TestOutputTopic&lt;Windowed&lt;String&gt;, Long&gt; out = driver.createOutputTopic(
          "labflow.room.crowding.alerts",
          WindowedSerdes.timeWindowedSerdeFrom(String.class, 60_000L).deserializer(),
          Serdes.Long().deserializer());

      Instant t0 = Instant.parse("2026-10-15T10:00:00Z");
      in.pipeInput("LAB-A101", "C1", t0.plusSeconds(10));
      in.pipeInput("LAB-A101", "C2", t0.plusSeconds(25));
      in.pipeInput("LAB-A101", "C3", t0.plusSeconds(40));
      assertTrue(out.isEmpty()); <span class="tok-comment">// Suppressed: 0 premature alerts while window [10:00..10:01) is still open</span>

      in.pipeInput("LAB-A101", "C4", t0.plusSeconds(80)); <span class="tok-comment">// Stream Time = 10:01:20 (&lt; 10:01:30 close)</span>
      in.pipeInput("LAB-A101", "C5-late-20s", t0.plusSeconds(50)); <span class="tok-comment">// 20s past end, inside 30s grace -&gt; count=4</span>
      assertTrue(out.isEmpty()); <span class="tok-comment">// Still buffered until Stream Time passes windowEnd + grace (10:01:30)</span>

      in.pipeInput("LAB-A101", "HB", t0.plusSeconds(91)); <span class="tok-comment">// Heartbeat pushes Stream Time to 10:01:31 -&gt; flushes ONCE!</span>
      List&lt;KeyValue&lt;Windowed&lt;String&gt;, Long&gt;&gt; alerts = out.readKeyValuesToList();
      assertEquals(1, alerts.size());
      assertEquals("LAB-A101", alerts.get(0).key.key());
      assertEquals(4L, alerts.get(0).value);

      in.pipeInput("LAB-A101", "C6-too-late", t0.plusSeconds(45)); <span class="tok-comment">// Past grace -&gt; dropped (check dropped-records-total)</span>
      assertTrue(out.isEmpty());
    }
  }
}</code></pre>
</details>

<details><summary><strong>Frames: topology, ksqlDB and Flink SQL, Flink side output, DDL, with TODOs</strong></summary>
<p>These frames need your own Kafka cluster and installed client packages, so they were not run while writing this lesson. Each <code>TODO</code> is one decision you already made in the simulation.</p>
<p>Flink SQL drops records that come after the watermark, so late records need the DataStream API. The delta log keeps everything (<code>delete</code> with no time limit), and only the snapshot topic is compacted.</p>
<pre><code class="language-java"><span class="tok-comment">// 1) streams/RoomUsageTopology.java</span>
public final class RoomUsageTopology {

  <span class="tok-comment">// TODO 1: settings: guarantee, standby copies, state folder, and how long a join waits</span>
  public static Properties settings() {
    throw new UnsupportedOperationException("TODO");
  }

  public static Topology build() {
    StreamsBuilder builder = new StreamsBuilder();
    <span class="tok-comment">// TODO 2: read labflow.checkins.by-room, group by key</span>
    <span class="tok-comment">// TODO 3: 1-minute window with 30 s of grace, then count</span>
    <span class="tok-comment">// TODO 4: one result when the window closes. Why does emitEarlyWhenFull() not compile here?</span>
    <span class="tok-comment">// TODO 5: keep counts of 3 or more and write them to labflow.room.crowding.alerts</span>
    <span class="tok-comment">// TODO 6, later: read labflow.checkins.events, change the key to roomId, repartition to 4, join the room table and the equipment table</span>
    throw new UnsupportedOperationException("TODO");
  }
}</code></pre>

<pre><code class="language-sql"><span class="tok-comment">-- 3) streams/room-usage.sql (ksqlDB, then Flink SQL)</span>
<span class="tok-comment">-- [ksqlDB] TODO 1: which offset setting must come BEFORE the table is created?</span>
<span class="tok-comment">-- TODO 2: CREATE TABLE room_usage_1m: 1-minute tumbling window, 30 s grace, count per room_id, only the final result</span>
<span class="tok-comment">-- TODO 3: the pull query of the dashboard. Where do you validate room_id, since there are no bind parameters?</span>

<span class="tok-comment">-- [Flink SQL] TODO 4: parallelism, checkpoint interval and the idle timeout of the source</span>
CREATE TABLE iot_vibration (
  room_id STRING,
  rms DOUBLE,
  event_ts TIMESTAMP(3)
  <span class="tok-comment">-- TODO 5: a watermark that accepts normal network delay</span>
) WITH (
  'connector' = 'kafka',
  'topic' = 'labflow.iot.vibration'
  <span class="tok-comment">-- TODO 6: servers, group, start position and format</span>
);
<span class="tok-comment">-- TODO 7: count per room and minute with TUMBLE(...)</span></code></pre>

<pre><code class="language-java"><span class="tok-comment">// 4) streams/IotSideOutputJob.java</span>
public final class IotSideOutputJob {

  static final OutputTag&lt;IotEvent&gt; LATE = new OutputTag&lt;IotEvent&gt;("late-iot-events") {};

  static void build(StreamExecutionEnvironment env, KafkaSource&lt;IotEvent&gt; source, Sink&lt;IotEvent&gt; lateSink) {
    <span class="tok-comment">// TODO 1: a watermark strategy that accepts normal delay and ignores idle subtasks</span>
    <span class="tok-comment">// TODO 2: 4 partitions, 12 slots: how do you spread the work after the source?</span>
    <span class="tok-comment">// TODO 3: key by room, 1-minute event-time window, send late records to LATE</span>
    <span class="tok-comment">// TODO 4: write the LATE stream to lateSink</span>
    throw new UnsupportedOperationException("TODO");
  }
}</code></pre>

<pre><code class="language-sql"><span class="tok-comment">-- 5) db/milestone-8-occ-events.sql (PostgreSQL 14+)</span>
CREATE TABLE domain_events (
  seq BIGSERIAL PRIMARY KEY,
  aggregate_id TEXT NOT NULL,
  version INT NOT NULL CHECK (version &gt; 0),
  event_type TEXT NOT NULL,
  delta_vnd INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  <span class="tok-comment">-- TODO 1: one rule that makes a double spend impossible</span>
);
<span class="tok-comment">-- TODO 2: outbox_events, written in the same transaction</span>
<span class="tok-comment">-- TODO 3: the query that rebuilds one wallet. Does it use an index? Check with EXPLAIN</span></code></pre>
</details>

<p><strong>Rebuild from offset 0.</strong> Stop every instance first, look at the dry run, and only then remove <code>--dry-run</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># Rebuilding a real Kafka Streams app from offset 0 (Apache Kafka 4.4.0 container from Lesson 0.2)</span>
<span class="tok-comment"># Step 1: Stop ALL running instances of application.id=labflow-room-usage first!</span>
<span class="tok-comment"># Step 2: Preview (--dry-run), then remove --dry-run to reset input offsets &amp; delete internal topics:</span>
docker exec -it kafka /opt/kafka/bin/kafka-streams-application-reset.sh &#92;
  --application-id labflow-room-usage &#92;
  --bootstrap-server kafka:29092 &#92;
  --input-topics labflow.checkins.events &#92;
  --to-earliest &#92;
  --dry-run
<span class="tok-comment"># Step 3: Clean local RocksDB state.dir on every node (or call KafkaStreams#cleanUp()) before restarting:</span>
rm -rf /var/lib/kafka-streams/labflow-room-usage</code></pre>

<h4>Common mistakes</h4>
<ul>
  <li>Fixing one setting and stopping there. Several faults hide behind another one, so run the grader after each change.</li>
  <li>Using <code>map()</code> when only the value changes. Kafka Streams then repartitions for nothing.</li>
  <li>Joining two topics with different partition counts. The application does not start.</li>
  <li>Forgetting the heartbeat. A suppressed window stays closed until a newer event arrives.</li>
  <li>Giving the event log and the snapshot topic the same clean-up policy.</li>
</ul>

<h3>🚀 Stretch Challenges</h3>
<ul>
  <li><strong>Stretch 1 — Test all four Milestone 8 mutations:</strong> run <code>tests/stream-cqrs-check.ts</code> with <code>MUTATION=M1_DROP_PG_OCC</code>, <code>MUTATION=M3_COMPACT_DELTA_LOG</code>, and <code>MUTATION=M4_SIDE_EFFECT_REPLAY</code> — verify each mutation trips its exact target check (<code>5/6</code>) while leaving the other five green.</li>
  <li><strong>Stretch 2 — Add Session Window merging to Milestone 8:</strong> extend <code>tests/stream-cqrs-check.ts</code> with a 7th check computing a 30-second inactivity Session Window over student LabFlow portal clicks, proving that a late middle click merges two separate sessions into one (<code>sessionMerges=1</code>).</li>
  <li><strong>Stretch 3 — Node.js Read-Your-Own-Writes API guard:</strong> write a small Express/TypeScript middleware that accepts an <code>X-Min-Offset</code> header returned by the Write API and polls your CQRS Read Model's <code>last_applied_offset</code> (with a 2-second timeout) before returning <code>200 OK</code> so users never see <code>404 STALE_READ</code> right after booking a lab room.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs</code> and record the baseline <code>0/4 kiểm tra ĐẠT</code> illustrative counters across all four stations.</li>
    <li>Fix only the four <code>TODO</code> functions in <code>chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs</code> one station at a time (notice the "onion-peeling" traps in Stations 1, 2, and 3!) until all four pass (<code>4/4 kiểm tra ĐẠT</code>, <code>8.0/8.0</code>).</li>
    <li>Finish <code>tests/stream-cqrs-check.ts</code>, then run it on <strong>Node 22.18+</strong> (on older Node 22.x add <code>--experimental-strip-types</code>; requires PostgreSQL 14 + <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>) in three modes: default (<code>safe</code>), <code>MODE=unsafe</code>, and <code>MUTATION=M2_NO_GRACE_AND_SUPPRESS</code>. Save all three outputs into <code>docs/milestone-8-proof.txt</code> in your course project repo.</li>
    <li>Add <code>RoomUsageTopologyTest.java</code> (using <code>kafka-streams-test-utils</code> 4.4.0 — no broker needed) to your Java/Spring module and run <code>mvn test</code> to verify real Tumbling + 30s Grace + <code>Suppressed.untilWindowCloses</code> + heartbeat flushing, then test <code>kafka-streams-application-reset.sh --dry-run</code> against your Kafka 4.4.0 Docker container from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>.</li>
    <li>Commit your Milestone 8 stream topology, <code>TopologyTestDriver</code> test, PostgreSQL OCC DDL (<code>db/milestone-8-occ-events.sql</code>), and proof log, then tag <code>milestone-8</code> before proceeding to <a href="/courses/kafka/learn?lessonSlug=kafka-8-6-quiz">Quiz 8.6</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Chapter 9 (Operating Kafka in Production)</a>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-khoi-dau-lab-8.mjs</code> prints <code>4/4 kiểm tra ĐẠT (8.0/8.0)</code>, <code>tests/stream-cqrs-check.ts</code> prints <code>6/6 ĐẠT</code> (safe), <code>0/6</code> (unsafe), and <code>5/6</code> (<code>MUTATION=M2_NO_GRACE_AND_SUPPRESS</code>), your <code>TopologyTestDriver</code> unit test is green, and your project repo carries tag <code>milestone-8</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">KStream vs KTable</span><span class="v">Append-only stream of immutable events (<code>INSERT</code>) versus keyed changelog table representing latest state (<code>UPSERT</code> + tombstone <code>DELETE</code>).</span></div>
  <div class="kv"><span class="k">RocksDB State Store &amp; Standby Replica</span><span class="v">Local embedded disk store holding stateful aggregations, backed by a compacted changelog topic and warm replicas for fast failover.</span></div>
  <div class="kv"><span class="k">Event Time &amp; Grace Period</span><span class="v">Window bucketing by when an event actually happened, waiting an extra grace interval after window end for late arrivals.</span></div>
  <div class="kv"><span class="k"><code>Suppressed.untilWindowCloses</code></span><span class="v">Kafka Streams operator buffering intermediate window updates (requiring a <code>StrictBufferConfig</code>) so downstream alerts emit once after Stream Time passes <code>windowEnd + grace</code>.</span></div>
  <div class="kv"><span class="k">Co-partitioning &amp; <code>GlobalKTable</code></span><span class="v">Requirement that <code>KStream–KTable</code> joins share identical partition counts (checked at startup with <code>TopologyException</code>) and matching partitioners/keys (avoiding silent misses), versus broadcasting small reference data to every instance with zero repartitioning.</span></div>
  <div class="kv"><span class="k">Push Query vs Pull Query (ksqlDB)</span><span class="v">Continuous unbounded stream query (<code>SELECT ... EMIT CHANGES</code>) versus point-in-time O(1) lookup against a materialized table (while <code>EMIT FINAL</code> configures persistent windowed CTAS tables to emit only after window close).</span></div>
  <div class="kv"><span class="k">Watermark &amp; Side Output (Flink)</span><span class="v">Progress marker declaring event-time completeness while Flink's DataStream API routes overly late events to a separate Side Output instead of silent drops.</span></div>
  <div class="kv"><span class="k">Per-Entity OCC &amp; Blue/Green Rebuild</span><span class="v">Enforcing <code>UNIQUE(aggregate_id, version)</code> in PostgreSQL ahead of Kafka while rebuilding pure CQRS read models in a new consumer group with zero downtime.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Kafka Streams runs directly inside your JVM service using local RocksDB state stores, compacted changelogs, warm standby replicas, and <code>exactly_once_v2</code> — match threads to partitions, prefer <code>mapValues()</code> over <code>map()</code>, test topologies locally with <code>TopologyTestDriver</code>, and use <code>kafka-streams-application-reset.sh</code> for clean resets.</li>
  <li>Reliable real-time metrics require Event-Time Tumbling windows with an explicit Grace Period, <code>Suppressed.untilWindowCloses</code> (with <code>StrictBufferConfig</code> + explicit <code>WindowedSerdes</code> + per-partition heartbeats), co-partitioned <code>KStream–KTable</code> joins (matching partition count AND partitioner + <code>max.task.idle.ms</code>), and <code>GlobalKTable</code> for small reference lookups.</li>
  <li>Use ksqlDB for rapid Kafka-native SQL (remembering <code>auto.offset.reset=earliest</code> and Pull Queries protected by API-layer input validation/allowlisting, a least-privilege account, and private port <code>8088</code>), and adopt Apache Flink when downstream parallelism beyond source partitions (via <code>rebalance()</code>/<code>keyBy()</code> + <code>table.exec.source.idle-timeout</code>), massive state, or DataStream Side Outputs justify a dedicated cluster.</li>
  <li>For Event Sourcing &amp; CQRS, keep delta event logs on <code>cleanup.policy=delete</code> with infinite retention (<code>retention.ms=-1</code>), reserve <code>compact</code> strictly for snapshots and current-state tables, rebuild projections via Blue/Green consumer groups with zero side effects, and guard write-side invariants with PostgreSQL <code>UNIQUE(aggregate_id, version)</code> + Outbox.</li>
  <li>Running end-to-end verification against real PostgreSQL 14 OCC and real disk checkpoints — plus mutation testing and <code>TopologyTestDriver</code> unit tests — catches silent data-loss and double-spend regressions before they reach production.</li>
  <li>With Milestone 8 tagged, LabFlow now transforms raw CDC events into windowed analytics and consistent CQRS views — ready for production monitoring, security, and scaling in <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Chapter 9</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Streams Documentation</span><span class="lc-sub">Official reference for KStream/KTable, Topology, RocksDB State Stores, TimeWindows, Suppressed, Co-partitioning, and exactly_once_v2.</span></span>
</a>
<a class="link-card" href="https://docs.ksqldb.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ksqlDB Documentation</span><span class="lc-sub">Official guide to persistent Streaming SQL queries, Push vs Pull queries, windowing, and security hardening.</span></span>
</a>
<a class="link-card" href="https://flink.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Flink Official Documentation</span><span class="lc-sub">Reference for Event-Time Watermarks, Side Outputs, Chandy-Lamport Checkpoints, Savepoints, and Flink SQL Window TVFs.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/eaaDev/EventSourcing.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Event Sourcing — Martin Fowler</span><span class="lc-sub">Classic architectural explanation of deterministic event replay, snapshots, and isolating external gateways during rebuilds.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka 4.x Broker &amp; Topic Configurations</span><span class="lc-sub">Official configuration reference for cleanup.policy, retention.ms=-1, compaction, and transactions.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Intelligent Automatic Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Production case study showing why stream/consumer health checks must watch committed-offset/lag progress rather than socket connectivity.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.5 · Lab 8 + Mốc dự án 8</span>
<h2>Sửa dây chuyền Xử lý luồng, Thống kê cửa sổ &amp; CQRS từ PostgreSQL OCC tới Kafka Streams, ksqlDB và Flink</h2>
<p class="lead">Qua các Bài 8.1 đến 8.4, bạn đã mổ xẻ từng trụ cột của xử lý luồng thời gian thực: đồ thị Kafka Streams nhúng với RocksDB State Store (kho trạng thái cục bộ), cửa sổ theo Event Time (giờ sự kiện) kèm Grace Period (thời gian ân hạn) và join đồng phân vùng, SQL trên luồng với ksqlDB song hành cùng Apache Flink cho tải nặng, và ranh giới Event Sourcing / CQRS trên Kafka. Ở bài lab này, bạn nhận Ticket sự cố <strong>LF-801</strong> của LabFlow: kiểm toán bốn trạm đang báo đỏ để kéo bộ kiểm từ <code>0/4 &rarr; 4/4 ĐẠT</code>, rồi hoàn thành <strong>Mốc dự án 8</strong> chạy thật trên khoá lạc quan PostgreSQL 14 và tệp trạng thái/checkpoint trên đĩa thật.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4 (Khoá dòng &amp; lost update)</a>, <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Software Architecture 4.3 (Phong cách hướng sự kiện)</a> và <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1 (Idempotency key cho POST)</a>: khoá dòng chống mất cập nhật, phong cách kiến trúc hướng sự kiện và idempotency cho API. Bài lab này <strong>không</strong> giảng lại các nền tảng đó — mà tập trung trọn vẹn vào xử lý luồng vô hạn trên Kafka, cửa sổ Event Time, ranh giới ksqlDB/Flink và CQRS/Event Sourcing (các mẫu CQRS/Event Sourcing mở rộng sẽ học kỹ hơn ở Software Architecture 9.4–9.5).</p></div>
<p>Bài lab này tổng hợp đủ cả bốn bài dạy của Chương 8: <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">8.1 (Kafka Streams cơ bản)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">8.2 (Cửa sổ thời gian, gom nhóm &amp; join)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">8.3 (ksqlDB &amp; Apache Flink)</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">8.4 (Event Sourcing &amp; CQRS trên Kafka)</a>.</p>

<h3>1. Bối cảnh sự cố &amp; Đề bài thực tế (Ticket LF-801)</h3>
<p>Hãy hình dung <strong>LabFlow</strong> trong tuần thi giữa kỳ như một trung tâm điều phối tự động: mọi lượt check-in phòng lab của sinh viên, tín hiệu cảm biến rung IoT và biến động ví cọc thiết bị chảy từ PostgreSQL (đã dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-5-lab">Mốc dự án 7</a>) sang các topic Kafka. Trên dòng sự kiện đó, nhóm kỹ sư vừa bật bốn đường ống xử lý thời gian thực: (1) bộ xử lý Kafka Streams theo dõi trạng thái phòng hiện tại và cộng dồn phí phạt trả muộn, (2) bộ gom cửa sổ 1 phút cảnh báo phòng quá tải và ghép thêm sức chứa phòng, (3) bảng điều khiển ksqlDB cộng thêm một job Apache Flink xử lý luồng IoT dày đặc, và (4) mô hình đọc CQRS đi cùng nhật ký sự kiện ví cọc.</p>

<p>Chỉ sau một giờ chạy diễn tập tải trên staging, bốn cụm cảnh báo đồng loạt nổ đỏ dưới Ticket <strong>LF-801</strong> — mỗi trạm tương ứng đúng một bài của Chương 8:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Trạm 1 (8.1)</span>
    <span class="lz-t">Kafka Streams cơ bản &amp; RocksDB State</span>
    <span class="lz-d">Topic trạng thái phòng để <code>delete</code> thay vì <code>compact</code> và bị đọc như <code>KStream</code> thay vì <code>KTable</code>; đếm lượt đặt mà không chia lại partition theo <code>roomId</code> (làm vỡ mảnh 3 phòng); dùng <code>map()</code> gây 8 lượt ghi repartition thừa; 6 luồng trên 4 partition làm thừa 2 luồng ngồi chơi; để State Store trên <code>/tmp</code> không changelog, không standby, không <code>exactly_once_v2</code> nên sập máy mất trắng 240.000đ.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 2 (8.2)</span>
    <span class="lz-t">Cửa sổ thời gian, Suppress &amp; Join đồng phân vùng</span>
    <span class="lz-d">Đếm theo <code>processing_time</code> với ân hạn 0 giây đẩy nhầm bản ghi trễ 20 giây sang sai phút; dùng cửa sổ <code>hopping</code> cho thống kê tính tiền gây đếm trùng; tắt <code>suppress()</code> khiến cảnh báo bắn spam 4 lần minh hoạ thay vì 1 (bật lên mà thiếu nhịp tim lại treo cửa sổ cuối); join luồng 4 partition với bảng <code>KTable</code> 6 partition bị Kafka Streams chặn ngay lúc khởi động bằng <code>TopologyException</code> ("Topics not co-partitioned") — và ngay cả khi sửa cùng 4 &times; 4 partition, khác partitioner giữa hai producer (hoặc <code>max.task.idle.ms=0</code>) vẫn gây join trượt thầm; còn đổi key tra bảng thiết bị gây 4 lượt repartition thừa thay vì dùng <code>GlobalKTable</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 3 (8.3)</span>
    <span class="lz-t">ksqlDB SQL trên luồng &amp; Apache Flink tải cao</span>
    <span class="lz-d">ksqlDB giữ mặc định <code>auto.offset.reset=latest</code> (bỏ sót 4 dòng lịch sử), phục vụ trang HTTP bằng <code>push_changes</code> làm treo kết nối, nối chuỗi đầu vào thô vào Pull Query mà không kiểm/allowlist ở lớp API và mở trần cổng <code>8088</code>; trong khi đó luồng IoT nặng 3.600 ev/s bị kẹt trần 4 partition của Kafka Streams nên tụt hậu 16.000 bản ghi chỉ sau 10 giây, thiếu mở rộng phía sau trên Flink (<code>rebalance()</code>/<code>keyBy()</code> sang 12 Task Slot kèm idle-timeout để subtask nguồn thừa không giữ đứng Watermark), hụt bản trễ mạng thường 10 giây và rơi im lặng bản quá trễ 45 giây vì thiếu Watermark + Side Output ở DataStream API, mất 6 bản ghi minh hoạ khi sập do tắt checkpoint, và để hở cổng Flink REST <code>8081</code> cho upload JAR tuỳ ý.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 4 (8.4)</span>
    <span class="lz-t">Ranh giới Event Sourcing &amp; CQRS trên Kafka</span>
    <span class="lz-d">Bật <code>cleanup.policy=compact</code> trên nhật ký delta ví cọc (<code>+500k, -150k, +50k, -200k</code>; số dư chuẩn <code>+200.000đ</code>) chỉ giữ lại bản cuối <code>-200k</code> nên lệch <code>-400.000đ</code> (còn để <code>delete</code> 7 ngày làm mất bản nạp <code>+500k</code> đầu tiên sẽ lệch <code>-500.000đ</code>), trong khi topic snapshot lại để <code>delete</code>; phía đọc vừa đặt xong dính ngay <code>404 STALE_READ</code>, dựng lại bằng cách xoá bảng tại chỗ gây downtime và bắn lặp 6 email minh hoạ khi phát lại lịch sử; còn đẩy thẳng hai lệnh giữ cọc 150.000đ đồng thời vào Kafka không có khoá lạc quan theo thực thể (OCC — Optimistic Concurrency Control) khiến ví 200.000đ âm -100.000đ và phải quét thừa 5.000 bản ghi minh hoạ.</span>
  </div>
</div>

<p><strong>Các yêu cầu đánh số của Ticket LF-801:</strong></p>
<ol>
  <li><strong>Sửa Trạm 1 (<code>buildStreamsCoreConfig</code>):</strong> khoá <code>compact</code> + <code>ktable</code> cho trạng thái phòng, chia lại partition theo <code>roomId</code>, đổi <code>map()</code> sang <code>mapValues()</code> khi không đổi key, khớp tổng số <code>StreamThread</code> với đúng 4 partition nguồn (0 luồng thừa), và bật <code>state.dir</code> bền vững + changelog nén + <code>standbyReplicas &gt;= 1</code> + <code>exactly_once_v2</code>.</li>
  <li><strong>Sửa Trạm 2 (<code>buildWindowJoinConfig</code>):</strong> chuyển sang <code>event_time</code> với thời gian ân hạn <code>&gt;= 20s</code> (vd <code>30s</code>) để đón lượt check-in trễ 20 giây, dùng cửa sổ <code>tumbling</code> không chồng lấn cho thống kê tính tiền, bật <code>suppressUntilWindowCloses</code> đi kèm nhịp tim vào từng partition vắng, căn bảng <code>KTable</code> bên phải về đúng <code>4</code> partition (tránh <code>TopologyException</code> lúc khởi động) CÙNG bộ chia <code>murmur2</code> đồng bộ + <code>maxTaskIdleMs &gt; 0</code> (tránh join trượt thầm), và nạp danh mục thiết bị nhỏ bằng <code>global_ktable</code>.</li>
  <li><strong>Sửa Trạm 3 (<code>buildKsqlFlinkConfig</code>):</strong> đặt <code>ksqlAutoOffsetReset='earliest'</code>, dùng <code>pull_query</code> kèm kiểm/allowlist &amp; escape đầu vào ở lớp API + tài khoản ksqlDB quyền tối thiểu trong mạng nội bộ (đóng cổng <code>8088</code> công khai), chuyển luồng IoT nặng 3.600 ev/s sang <code>flink</code> với <code>&gt;= 8</code> Task Slot phía sau (vd <code>12</code> sau <code>rebalance()</code>/<code>keyBy()</code>) + <code>flinkSourceIdleTimeoutSec &gt; 0</code>, cấu hình Watermark trong khoảng <code>[10, 30]</code> giây (vd <code>15s</code> hoặc <code>20s</code> — đón bản trễ thường 10s trong khi đẩy bản quá trễ 45s vào Side Output của DataStream API) + Checkpoint bền vững, và khoá bảo vệ cổng Flink REST <code>8081</code>.</li>
  <li><strong>Sửa Trạm 4 (<code>buildEventSourcingCqrsConfig</code>):</strong> đặt nhật ký sự kiện delta dùng <code>delete</code> + <code>retentionMs=-1</code> (lưu vô hạn) và chỉ dành <code>compact</code> cho topic snapshot; bật chốt Read-Your-Own-Writes theo <code>minOffset</code>, đổi dựng lại sang <code>blue_green_new_group</code>, tách sạch gửi email khỏi projection, và đẩy lệnh ghi ví đồng thời qua <code>postgres_occ_outbox</code>.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chạy bộ khởi đầu (0/4 FAIL)</div><div class="lz-nsub">Chạy <code>node chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs</code> để nhìn rõ từng con số lỗi nền của cả 4 trạm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sửa 4 hàm cấu hình TODO</div><div class="lz-nsub">Chỉ sửa bốn hàm <code>TODO</code> mà không đụng khung chấm điểm; chạy lại tới khi cả 4 trạm in <code>[PASS]</code> (<code>4/4</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm định Mốc 8 trên PG 14 &amp; đĩa thật</div><div class="lz-nsub">Chạy <code>tests/stream-cqrs-check.ts</code> ở 3 chế độ <code>safe</code>, <code>unsafe</code> và <code>MUTATION</code> trên PostgreSQL 14 OCC và tệp checkpoint đĩa thật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nộp đầu ra Mốc 8 &amp; gắn tag</div><div class="lz-nsub">Đưa Topology/SQL, DDL khoá lạc quan PostgreSQL, runbook và nhật ký bằng chứng vào repo dự án của bạn rồi gắn tag <code>milestone-8</code>.</div></div></div>
</div>

<h3>2. Mã khởi đầu — Chạy ngay để thấy cả 4 kiểm tra FAIL</h3>
<p>Tệp khởi đầu <code>chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs</code> chạy bằng Node.js 22 LTS thuần (dùng <strong>Node 22.18+</strong> để chạy thẳng tệp <code>.ts</code> ở Mốc 8; bản 22 cũ hơn thêm <code>--experimental-strip-types</code>) không cần cài bất kỳ gói ngoài nào. Đây là <strong>bộ kiểm cấu hình mô phỏng</strong> tất định với các chỉ số lỗi (như <code>đếmTrùngHop=5</code>, <code>repartitionThừa=8</code>, <code>alertsSent=4</code>, <code>emailTrùngReplay=6</code>) là <strong>số minh hoạ</strong> cho từng dạng hỏng — không phải số đo từ broker Kafka thật (bài kiểm chứng Kafka Streams thật không cần broker bằng <code>TopologyTestDriver</code> nằm ở phần tự kiểm bên dưới). Chạy ngay để tận mắt thấy toàn bộ chỉ số đang hỏng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs (4 hàm TODO cần sửa)</span>
<span class="tok-comment">// Bộ kiểm cấu hình mô phỏng thuần Node.js (số đếm lỗi minh hoạ) — chạy: node chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs</span>
function buildStreamsCoreConfig() {
  return {
    roomStatusTopicPolicy: 'delete', roomStatusMode: 'kstream',
    repartitionByRoomKey: false, transformOp: 'map',
    instances: 3, threadsPerInstance: 2,
    stateDirPersistent: false, changelogEnabled: false,
    standbyReplicas: 0, processingGuarantee: 'at_least_once',
  };
}

function buildWindowJoinConfig() {
  return {
    timeSemantics: 'processing_time', gracePeriodSec: 0,
    windowTypeForBilling: 'hopping', suppressUntilWindowCloses: false,
    emitHeartbeatOnIdlePartition: false, rightTablePartitions: 6,
    rightTablePartitioner: 'legacy_mismatch',
    equipmentRefLookupMode: 'ktable_rekey', maxTaskIdleMs: 0,
  };
}

function buildKsqlFlinkConfig() {
  return {
    ksqlAutoOffsetReset: 'latest', ksqlQueryMode: 'push_changes',
    ksqlValidateApiInput: false, ksqlRestExposedPublic: true,
    engineForHeavyIot: 'kafka_streams', flinkTaskSlots: 4,
    flinkSourceIdleTimeoutSec: 0, flinkOutOfOrdernessSec: 0,
    flinkSideOutputEnabled: false, flinkCheckpointingEnabled: false,
    flinkRestProtected: false,
  };
}

function buildEventSourcingCqrsConfig() {
  return {
    eventLogCleanupPolicy: 'compact', eventLogRetentionMs: 604800000,
    snapshotTopicPolicy: 'delete', readYourOwnWritesGuard: false,
    rebuildStrategy: 'in_place_truncate', sideEffectInsideProjection: true,
    writeSideOccStore: 'kafka_direct',
  };
}</code></pre>

<details><summary><strong>Bộ chấm đầy đủ của <code>01-khoi-dau-lab-8.mjs</code> (dán dưới bốn hàm, không sửa)</strong></summary>
<p>Phần này chỉ đo lựa chọn của bạn rồi in PASS hoặc FAIL.</p>
<pre><code class="language-javascript">function hashKey(key, parts) {
  let h = 2166136261;
  for (let i = 0; i &lt; key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h &gt;&gt;&gt; 0) % parts;
}

function legacyHashKey(key, parts) {
  let h = 7;
  for (let i = 0; i &lt; key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
  return (h &gt;&gt;&gt; 0) % parts;
}

function check1StreamsCore(cfg) {
  const sourcePartitions = 4;
  <span class="tok-comment">// 1a. KTable vs KStream + compaction cho trạng thái phòng</span>
  const lostState = cfg.roomStatusTopicPolicy === 'compact' ? 0 : 1;
  const wrongTableMode = cfg.roomStatusMode === 'ktable' ? 0 : 1;

  <span class="tok-comment">// 1b. Topology &amp; Repartition theo roomId trên 4 partition</span>
  const bookings = [
    { bookingId: 'BK-01', roomId: 'LAB-A101' }, { bookingId: 'BK-02', roomId: 'LAB-A101' },
    { bookingId: 'BK-03', roomId: 'LAB-A101' }, { bookingId: 'BK-04', roomId: 'LAB-B202' },
    { bookingId: 'BK-05', roomId: 'LAB-B202' }, { bookingId: 'BK-06', roomId: 'LAB-C303' },
    { bookingId: 'BK-07', roomId: 'LAB-C303' }, { bookingId: 'BK-08', roomId: 'LAB-A101' },
  ];
  const roomPartitions = new Map();
  for (const b of bookings) {
    const p = cfg.repartitionByRoomKey ? hashKey(b.roomId, sourcePartitions) : hashKey(b.bookingId, sourcePartitions);
    if (!roomPartitions.has(b.roomId)) roomPartitions.set(b.roomId, new Set());
    roomPartitions.get(b.roomId).add(p);
  }
  let splitRooms = 0;
  for (const parts of roomPartitions.values()) if (parts.size &gt; 1) splitRooms++;

  <span class="tok-comment">// 1c. mapValues() vs map() thừa repartition (số minh hoạ = số bản ghi) &amp; trần thread</span>
  const extraRepartition = cfg.transformOp === 'mapValues' ? 0 : bookings.length;
  const totalThreads = cfg.instances * cfg.threadsPerInstance;
  const idleThreads = Math.max(0, totalThreads - sourcePartitions);
  const underThreads = Math.max(0, sourcePartitions - totalThreads);

  <span class="tok-comment">// 1d. State Store RocksDB + Changelog + Standby + EOS v2 khi sập sau bản ghi #5</span>
  const penalties = [40000, 50000, 30000, 60000, 60000, 40000, 20000]; <span class="tok-comment">// chuẩn = 300.000đ</span>
  const truth = penalties.reduce((a, b) =&gt; a + b, 0);
  const crashAfter = 5;
  let total = 0;
  let coldRestoreReads = 0;
  if (!cfg.stateDirPersistent &amp;&amp; !cfg.changelogEnabled) {
    <span class="tok-comment">// Mất sạch 5 bản ghi trước crash, chỉ cộng 2 bản ghi sau</span>
    total = penalties.slice(crashAfter).reduce((a, b) =&gt; a + b, 0);
  } else {
    coldRestoreReads = cfg.standbyReplicas &gt;= 1 ? 0 : crashAfter;
    if (cfg.processingGuarantee === 'exactly_once_v2') {
      total = truth;
    } else {
      <span class="tok-comment">// at_least_once: bản ghi #5 (60.000đ) đã ghi store nhưng chưa commit offset -&gt; cộng lặp 1 lần</span>
      total = truth + penalties[crashAfter - 1];
    }
  }
  const feeDiff = total - truth;

  const pass =
    lostState === 0 &amp;&amp; wrongTableMode === 0 &amp;&amp; splitRooms === 0 &amp;&amp;
    extraRepartition === 0 &amp;&amp; idleThreads === 0 &amp;&amp; underThreads === 0 &amp;&amp;
    feeDiff === 0 &amp;&amp; coldRestoreReads === 0;
  return {
    pass,
    summary: &#96;mấtTrạngThái=&#36;{lostState} | saiKTable=&#36;{wrongTableMode} | phòngVỡMảnh=&#36;{splitRooms} | repartitionThừa=&#36;{extraRepartition} | threadThừa=&#36;{idleThreads} | saiLệchPhí=&#36;{feeDiff} | restoreNguội=&#36;{coldRestoreReads}&#96;,
  };
}

function check2WindowJoin(cfg) {
  <span class="tok-comment">// 2a. Event Time vs Processing Time &amp; Grace Period trên 1 phút [10:00..10:01)</span>
  <span class="tok-comment">// 4 sự kiện gốc trong phút 10:00 (E5 trễ 20s khi streamTime=80s -&gt; cần gracePeriodSec &gt;= 20) + 2 sự kiện phút 10:01</span>
  const events = [
    { id: 'E1', room: 'LAB-A101', evSec: 10, procSec: 11 },
    { id: 'E2', room: 'LAB-A101', evSec: 25, procSec: 26 },
    { id: 'E3', room: 'LAB-A101', evSec: 40, procSec: 41 },
    { id: 'E4', room: 'LAB-A101', evSec: 80, procSec: 81 }, <span class="tok-comment">// đẩy streamTime lên 80s (quá mốc đóng 60s đúng 20s)</span>
    { id: 'E5', room: 'LAB-A101', evSec: 50, procSec: 82 }, <span class="tok-comment">// đến trễ 20s so với cuối cửa sổ 60s</span>
    { id: 'E6', room: 'LAB-A101', evSec: 95, procSec: 96 },
  ];
  let streamTime = 0;
  let droppedLate = 0;
  const bucketCounts = new Map();
  let updatesAboveThreshold = 0;
  for (const e of events) {
    const t = cfg.timeSemantics === 'event_time' ? e.evSec : e.procSec;
    if (t &gt; streamTime) streamTime = t;
    const winStart = Math.floor(t / 60) * 60;
    const winEnd = winStart + 60;
    if (cfg.timeSemantics === 'event_time' &amp;&amp; streamTime &gt; winEnd + cfg.gracePeriodSec) {
      droppedLate++;
      continue;
    }
    const next = (bucketCounts.get(winStart) ?? 0) + 1;
    bucketCounts.set(winStart, next);
    if (next &gt;= 3) updatesAboveThreshold++;
  }
  const minuteZeroCount = bucketCounts.get(0) ?? 0;
  const minuteSkew = Math.abs(4 - minuteZeroCount);
  const hopDoubleCount = cfg.windowTypeForBilling === 'tumbling' ? 0 : 5; <span class="tok-comment">// số minh hoạ khi dùng hopping chồng lấn</span>
  const alertsSent = cfg.suppressUntilWindowCloses ? 1 : Math.max(updatesAboveThreshold + 2, 4); <span class="tok-comment">// số minh hoạ bắn lặp</span>
  const stillBuffered = cfg.suppressUntilWindowCloses &amp;&amp; !cfg.emitHeartbeatOnIdlePartition ? 1 : 0;

  <span class="tok-comment">// 2b. Co-partitioning: khác số partition -&gt; TopologyException lúc start (không phải trượt thầm);</span>
  <span class="tok-comment">//     cùng số partition (4x4) nhưng khác partitioner hoặc max.task.idle.ms=0 -&gt; join trượt thầm!</span>
  const leftParts = 4;
  const roomKeys = ['LAB-A101', 'LAB-B202', 'LAB-C303', 'LAB-D404'];
  const coPartStartupErr = cfg.rightTablePartitions === leftParts ? 0 : 1;
  let joinMissed = 0;
  if (coPartStartupErr === 0) {
    for (let i = 0; i &lt; roomKeys.length; i++) {
      const k = roomKeys[i];
      const lp = hashKey(k, leftParts);
      const rp = cfg.rightTablePartitioner === 'murmur2'
        ? hashKey(k, cfg.rightTablePartitions)
        : legacyHashKey(k, cfg.rightTablePartitions);
      const coldRaceMiss = i === 0 &amp;&amp; cfg.maxTaskIdleMs &lt;= 0;
      if (lp !== rp || coldRaceMiss) joinMissed++;
    }
  }
  const refRepartition = cfg.equipmentRefLookupMode === 'global_ktable' ? 0 : roomKeys.length;

  const pass =
    minuteSkew === 0 &amp;&amp; droppedLate === 0 &amp;&amp; hopDoubleCount === 0 &amp;&amp;
    alertsSent === 1 &amp;&amp; stillBuffered === 0 &amp;&amp; coPartStartupErr === 0 &amp;&amp;
    joinMissed === 0 &amp;&amp; refRepartition === 0;
  return {
    pass,
    summary: &#96;lệchPhút=&#36;{minuteSkew} | droppedLate=&#36;{droppedLate} | đếmTrùngHop=&#36;{hopDoubleCount} | alertsSent=&#36;{alertsSent} | stillBuffered=&#36;{stillBuffered} | lỗiStartCoPart=&#36;{coPartStartupErr} | joinTrượtThầm=&#36;{joinMissed} | refRepartition=&#36;{refRepartition}&#96;,
  };
}

function check3KsqlFlink(cfg) {
  <span class="tok-comment">// 3a. ksqlDB: auto.offset.reset + Pull vs Push + Kiểm/allowlist đầu vào lớp API + Bảo mật 8088</span>
  const missedHistory = cfg.ksqlAutoOffsetReset === 'earliest' ? 0 : 4;
  const hangingHttpStreams = cfg.ksqlQueryMode === 'pull_query' ? 0 : 1;
  const ksqlVulns = (cfg.ksqlValidateApiInput ? 0 : 1) + (cfg.ksqlRestExposedPublic ? 1 : 0);

  <span class="tok-comment">// 3b. Apache Flink: source vẫn 1 subtask/partition (4), nhưng sau rebalance()/keyBy() mở ra 12 slot</span>
  <span class="tok-comment">//     cho 3600 ev/s @ 2ms/ev (500 ev/s mỗi slot) trong 10s; cần idle-timeout để subtask thừa không treo watermark</span>
  const sourcePartitions = 4;
  const activeWorkers = cfg.engineForHeavyIot === 'flink' ? cfg.flinkTaskSlots : sourcePartitions;
  const maxThroughput = activeWorkers * 500;
  const incoming = 3600;
  const lagAfter10s = Math.max(0, (incoming - maxThroughput) * 10);
  const watermarkStalledByIdleSource =
    cfg.engineForHeavyIot === 'flink' &amp;&amp; cfg.flinkTaskSlots &gt; sourcePartitions &amp;&amp; cfg.flinkSourceIdleTimeoutSec &lt;= 0 ? 1 : 0;

  <span class="tok-comment">// 3c. Tách 2 sự kiện trễ: bản trễ mạng thường 10s (phải nằm trong watermark [10..30s]) và bản quá trễ 45s (phải vào Side Output)</span>
  const normalLateSec = 10;
  const tooLateSec = 45;
  const normalLateMissed = cfg.flinkOutOfOrdernessSec &gt;= normalLateSec &amp;&amp; cfg.flinkOutOfOrdernessSec &lt;= 30 ? 0 : 1;
  const isBeyondWatermark = tooLateSec &gt; cfg.flinkOutOfOrdernessSec;
  const droppedSilently = isBeyondWatermark &amp;&amp; !cfg.flinkSideOutputEnabled ? 1 : 0;
  const sideOutputCaptured = isBeyondWatermark &amp;&amp; cfg.flinkSideOutputEnabled ? 1 : 0;
  const crashLoss = cfg.flinkCheckpointingEnabled ? 0 : -6; <span class="tok-comment">// số minh hoạ</span>
  const flinkRceRisk = cfg.flinkRestProtected ? 0 : 1;

  const pass =
    missedHistory === 0 &amp;&amp; hangingHttpStreams === 0 &amp;&amp; ksqlVulns === 0 &amp;&amp;
    lagAfter10s === 0 &amp;&amp; watermarkStalledByIdleSource === 0 &amp;&amp; normalLateMissed === 0 &amp;&amp;
    droppedSilently === 0 &amp;&amp; sideOutputCaptured === 1 &amp;&amp;
    crashLoss === 0 &amp;&amp; flinkRceRisk === 0;
  return {
    pass,
    summary: &#96;thiếuLịchSử=&#36;{missedHistory} | kếtNốiTreo=&#36;{hangingHttpStreams} | lỗHổngKsql=&#36;{ksqlVulns} | lagSau10s=&#36;{lagAfter10s} | treoWatermark=&#36;{watermarkStalledByIdleSource} | hụtTrễThường=&#36;{normalLateMissed} | droppedSilently=&#36;{droppedSilently} | sideOutput=&#36;{sideOutputCaptured} | saiLệchCrash=&#36;{crashLoss} | rceFlink=&#36;{flinkRceRisk}&#96;,
  };
}

function check4EventSourcingCqrs(cfg) {
  <span class="tok-comment">// 4a. Event Log retention vô hạn vs compaction phá lịch sử delta</span>
  <span class="tok-comment">// Ví nạp +500k, giữ -150k, hoàn +50k, giữ -200k =&gt; số dư chuẩn = +200.000đ</span>
  const walletEvents = [500000, -150000, 50000, -200000];
  const expectedBalance = walletEvents.reduce((a, b) =&gt; a + b, 0); <span class="tok-comment">// +200.000đ</span>
  let keptEvents = walletEvents;
  if (cfg.eventLogCleanupPolicy === 'compact') {
    keptEvents = [walletEvents[walletEvents.length - 1]]; <span class="tok-comment">// chỉ còn -200k -&gt; lệch -400.000đ</span>
  } else if (cfg.eventLogRetentionMs !== -1) {
    keptEvents = walletEvents.slice(1); <span class="tok-comment">// mất bản nạp +500k quá 7 ngày -&gt; còn -300k -&gt; lệch -500.000đ</span>
  }
  const replayedBalance = keptEvents.reduce((a, b) =&gt; a + b, 0);
  const walletDiff = replayedBalance - expectedBalance;
  const snapshotLost = cfg.snapshotTopicPolicy === 'compact' ? 0 : 1;

  <span class="tok-comment">// 4b. CQRS Read Model: Read-Your-Own-Writes, Blue/Green rebuild, không side effect khi replay</span>
  const staleRead = cfg.readYourOwnWritesGuard ? 0 : 1;
  const rebuildDowntime = cfg.rebuildStrategy === 'blue_green_new_group' ? 0 : 1;
  const duplicateEmailsOnReplay = cfg.sideEffectInsideProjection ? 6 : 0; <span class="tok-comment">// số minh hoạ</span>

  <span class="tok-comment">// 4c. Write Side OCC: 2 yêu cầu trừ 150k đồng thời trên ví 200k</span>
  const negativeWallet = cfg.writeSideOccStore === 'postgres_occ_outbox' ? 0 : 1;
  const wastedPartitionScan = cfg.writeSideOccStore === 'postgres_occ_outbox' ? 0 : 5000; <span class="tok-comment">// số minh hoạ</span>

  const pass =
    walletDiff === 0 &amp;&amp; snapshotLost === 0 &amp;&amp; staleRead === 0 &amp;&amp;
    rebuildDowntime === 0 &amp;&amp; duplicateEmailsOnReplay === 0 &amp;&amp;
    negativeWallet === 0 &amp;&amp; wastedPartitionScan === 0;
  return {
    pass,
    summary: &#96;saiLệchVí=&#36;{walletDiff} | mấtSnapshot=&#36;{snapshotLost} | staleRead=&#36;{staleRead} | downtimeRebuild=&#36;{rebuildDowntime} | emailTrùngReplay=&#36;{duplicateEmailsOnReplay} | âmVí=&#36;{negativeWallet} | quétThừa=&#36;{wastedPartitionScan}&#96;,
  };
}

console.log('[MÔ PHỎNG CẤU HÌNH — số đếm lỗi mang tính minh hoạ, không phải Kafka thật]');
console.log('=== Lab 8 (MÃ KHỞI ĐẦU — Ticket LF-801: Streams + Window/Join + ksqlDB/Flink + ES/CQRS) ===');
const checks = [
  ['1. Kafka Streams cơ bản: KTable, Repartition, State Store &amp; EOS v2 (8.1)', check1StreamsCore(buildStreamsCoreConfig())],
  ['2. Cửa sổ thời gian, Suppress &amp; Join đồng phân vùng (8.2)', check2WindowJoin(buildWindowJoinConfig())],
  ['3. ksqlDB SQL trên luồng &amp; Apache Flink tải cao (8.3)', check3KsqlFlink(buildKsqlFlinkConfig())],
  ['4. Event Sourcing &amp; CQRS trên Kafka: Retention, Rebuild &amp; OCC (8.4)', check4EventSourcingCqrs(buildEventSourcingCqrsConfig())],
];
let passed = 0;
for (const [name, res] of checks) {
  if (res.pass) passed++;
  console.log(&#96;[&#36;{res.pass ? 'PASS' : 'FAIL'}] &#36;{name} -&gt; &#36;{res.summary}&#96;);
}
console.log(&#96;TỔNG KẾT: &#36;{passed}/4 kiểm tra ĐẠT (&#36;{(passed * 2).toFixed(1)}/8.0 điểm phần mã; cộng 2.0 điểm Mốc 8 = 10.0)&#96;);</code></pre>
</details>

<p>Output chạy thật của <code>node chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs</code> (đo trên máy soạn: <code>macOS arm64, Node v22.23.3</code> — mô phỏng cấu hình tất định với các số đếm minh hoạ):</p>
<div class="out">[MÔ PHỎNG CẤU HÌNH — số đếm lỗi mang tính minh hoạ, không phải Kafka thật]
=== Lab 8 (MÃ KHỞI ĐẦU — Ticket LF-801: Streams + Window/Join + ksqlDB/Flink + ES/CQRS) ===
[FAIL] 1. Kafka Streams cơ bản: KTable, Repartition, State Store &amp; EOS v2 (8.1) -&gt; mấtTrạngThái=1 | saiKTable=1 | phòngVỡMảnh=3 | repartitionThừa=8 | threadThừa=2 | saiLệchPhí=-240000 | restoreNguội=0
[FAIL] 2. Cửa sổ thời gian, Suppress &amp; Join đồng phân vùng (8.2) -&gt; lệchPhút=1 | droppedLate=0 | đếmTrùngHop=5 | alertsSent=4 | stillBuffered=0 | lỗiStartCoPart=1 | joinTrượtThầm=0 | refRepartition=4
[FAIL] 3. ksqlDB SQL trên luồng &amp; Apache Flink tải cao (8.3) -&gt; thiếuLịchSử=4 | kếtNốiTreo=1 | lỗHổngKsql=2 | lagSau10s=16000 | treoWatermark=0 | hụtTrễThường=1 | droppedSilently=1 | sideOutput=0 | saiLệchCrash=-6 | rceFlink=1
[FAIL] 4. Event Sourcing &amp; CQRS trên Kafka: Retention, Rebuild &amp; OCC (8.4) -&gt; saiLệchVí=-400000 | mấtSnapshot=1 | staleRead=1 | downtimeRebuild=1 | emailTrùngReplay=6 | âmVí=1 | quétThừa=5000
TỔNG KẾT: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 8 = 10.0)</div>

<p>Để ý kỹ ba cái bẫy "bóc vỏ hành" ẩn ngay trong bảng FAIL đó! Thứ nhất, ở Trạm 1, <code>restoreNguội=0</code> trông có vẻ sạch chỉ vì cả lưu đĩa lẫn changelog đều đang tắt — app cứ thế vứt mất 240.000đ khi sập; vừa bật <code>changelogEnabled=true</code> mà quên <code>standbyReplicas &gt;= 1</code> là <code>restoreNguội</code> nhảy lên <code>5</code>, còn chưa bật <code>exactly_once_v2</code> thì <code>saiLệchPhí</code> lật sang <code>+60000</code>. Thứ hai, ở Trạm 2, <code>joinTrượtThầm=0</code> ban đầu bằng 0 chỉ vì <code>lỗiStartCoPart=1</code> (4 vs 6 partition) đã chặn ngay lúc khởi động bằng <code>TopologyException</code>! Vừa sửa <code>rightTablePartitions=4</code> mà quên đồng bộ <code>rightTablePartitioner='murmur2'</code> và <code>maxTaskIdleMs &gt; 0</code> là lỗi join trượt thầm lập tức lộ mặt; tương tự, vừa bật <code>event_time</code> mà quên tăng <code>gracePeriodSec &gt;= 20</code> thì <code>droppedLate=1</code>, còn vừa bật <code>suppressUntilWindowCloses</code> mà thiếu nhịp tim thì <code>stillBuffered=1</code>. Thứ ba, ở Trạm 3, vừa đổi sang Flink 12 slot mà quên <code>flinkSourceIdleTimeoutSec &gt; 0</code> là <code>treoWatermark</code> bật lên <code>1</code> vì 8 subtask nguồn thừa kéo đứng Watermark!</p>

<h3>3. Gợi ý theo 3 bậc (Tự làm trước, kẹt mới mở từng bậc)</h3>
<p>Hãy sửa trên một bản sao của tệp khởi đầu và tự làm các hàm TODO trước. Kẹt ở đâu thì mở từng nấc một, đừng mở cả ba cùng lúc.</p>

<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
    <li><strong>Trạm 1 (<a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a>):</strong> Trạng thái hiện tại của thực thể phải nằm trên topic nén (<code>compact</code>) và đọc bằng <code>KTable</code>; gom nhóm có trạng thái theo trường khác cần repartition; biến đổi chỉ sửa value không được đánh dấu bẩn key; số <code>StreamThread</code> hoạt động không vượt quá số partition nguồn; và sống sót qua sập máy mà không đọc nguội hay cộng lặp cần <code>state.dir</code> bền vững, changelog, standby replica ấm và <code>exactly_once_v2</code>.</li>
    <li><strong>Trạm 2 (<a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a>):</strong> Cửa sổ tính tiền/thống kê phải chạy theo <code>event_time</code> kèm thời gian ân hạn đủ đón gói trễ (<code>&gt;= 20s</code>) và dùng cửa sổ <code>tumbling</code> không chồng lấn; <code>suppress()</code> triệt spam cảnh báo chỉ xả đúng hạn khi Stream Time tiếp tục tiến nhờ nhịp tim bắn vào từng partition; join <code>KStream–KTable</code> buộc cùng số partition (nếu khác Kafka Streams báo lỗi <code>TopologyException</code> ngay lúc start), cùng partitioner/key (nếu khác sẽ join trượt thầm) cộng thêm <code>max.task.idle.ms &gt; 0</code>; còn bảng danh mục nhỏ thuộc về <code>GlobalKTable</code>.</li>
    <li><strong>Trạm 3 (<a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Bài 8.3</a>):</strong> Vật hoá bảng đầy đủ trong ksqlDB phải đọc từ <code>earliest</code>; trang tra cứu HTTP gọi Pull Query (kiểm/allowlist &amp; escape đầu vào ở lớp API, tài khoản quyền tối thiểu, khoá cổng <code>8088</code> nội bộ — ksqlDB không có bind-parameter kiểu prepared statement) thay vì Push Query; tải CPU nặng vượt trần 4 partition nguồn chuyển sang Flink (4 subtask nguồn Kafka đọc partition rồi <code>rebalance()</code>/<code>keyBy()</code> sang 12 Task Slot xử lý kèm source idle-timeout); còn bản ghi quá trễ sau Watermark đi sang Side Output của DataStream API trong lúc Checkpoint bảo vệ trạng thái và cổng <code>8081</code> được khoá chặt.</li>
    <li><strong>Trạm 4 (<a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Bài 8.4</a>):</strong> Nhật ký delta Event Sourcing TUYỆT ĐỐI không bật <code>compact</code> — phải dùng <code>delete</code> với lưu giữ vô hạn (<code>-1</code>), chỉ dành <code>compact</code> cho topic snapshot; đọc ngay sau ghi chờ đuổi kịp <code>minOffset</code>; dựng lại không downtime dùng nhóm consumer Blue/Green với projection thuần (0 tác dụng phụ gửi email); và khoá lạc quan theo thực thể đặt ở PostgreSQL + Outbox trước Kafka.</li>
  </ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — khoá cấu hình cần dùng và bài cần ôn</strong></summary>
<p>Trạm 1 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a>, Trạm 2 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a>, Trạm 3 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Bài 8.3</a>, Trạm 4 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Bài 8.4</a>. Các trường sau ứng thẳng với cấu hình thật:</p>
<table>
  <thead><tr><th>Trường trong lab</th><th>Cấu hình thật</th><th>Nó quyết định điều gì</th></tr></thead>
  <tbody>
    <tr><td><code>roomStatusTopicPolicy</code></td><td><code>cleanup.policy</code></td><td>hai giá trị: giữ mọi thay đổi, hoặc giữ giá trị cuối của mỗi khoá</td></tr>
    <tr><td><code>processingGuarantee</code></td><td><code>processing.guarantee</code></td><td>cấu hình gắn trạng thái, kết quả và offset vào một khối</td></tr>
    <tr><td><code>standbyReplicas</code></td><td><code>num.standby.replicas</code></td><td>bản sao trạng thái ở instance khác</td></tr>
    <tr><td><code>stateDirPersistent</code></td><td><code>state.dir</code></td><td>thư mục của state store RocksDB</td></tr>
    <tr><td><code>gracePeriodSec</code></td><td><code>TimeWindows.ofSizeAndGrace(...)</code></td><td>cỡ cửa sổ và thời gian còn nhận tin trễ</td></tr>
    <tr><td><code>suppressUntilWindowCloses</code></td><td><code>Suppressed.untilWindowCloses(...)</code></td><td>một kết quả khi cửa sổ đóng; cần bộ đệm nghiêm ngặt</td></tr>
    <tr><td><code>maxTaskIdleMs</code></td><td><code>max.task.idle.ms</code></td><td>task chờ phía bên kia của phép join bao lâu</td></tr>
    <tr><td><code>ksqlAutoOffsetReset</code></td><td><code>SET 'auto.offset.reset'</code></td><td>phải đặt trước khi tạo bảng</td></tr>
    <tr><td><code>flinkOutOfOrdernessSec</code></td><td><code>forBoundedOutOfOrderness(...)</code></td><td>watermark chịu được trễ bao nhiêu</td></tr>
    <tr><td><code>flinkSourceIdleTimeoutSec</code></td><td><code>withIdleness(...)</code></td><td>bỏ qua nguồn không có dữ liệu</td></tr>
    <tr><td><code>flinkSideOutputEnabled</code></td><td><code>sideOutputLateData(...)</code></td><td>một luồng riêng cho bản ghi tới quá muộn</td></tr>
    <tr><td><code>eventLogRetentionMs</code></td><td><code>retention.ms</code></td><td>nhật ký thay đổi và bản chụp cần hai câu trả lời khác nhau</td></tr>
    <tr><td><code>writeSideOccStore</code></td><td><code>UNIQUE (aggregate_id, version)</code></td><td>PostgreSQL trả lỗi 23505</td></tr>
  </tbody>
</table>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Khung dưới đây đúng hình dạng nhưng chưa có quyết định nào. Thay từng <code>undefined</code> bằng giá trị của bạn và giải thích được mỗi giá trị trong một câu. Để nguyên thì các kiểm tra không đạt.</p>
<pre><code class="language-javascript">function buildStreamsCoreConfig() {
  return {
    roomStatusTopicPolicy: undefined, <span class="tok-comment">// TODO: chỉ cần trạng thái mới nhất của phòng: 'compact' | 'delete'</span>
    roomStatusMode: undefined, <span class="tok-comment">// TODO: một bảng hay một dãy thay đổi? 'ktable' | 'kstream'</span>
    repartitionByRoomKey: undefined, <span class="tok-comment">// TODO: lượt đặt của một phòng nằm ở nhiều partition. Đếm tại chỗ được không?</span>
    transformOp: undefined, <span class="tok-comment">// TODO: chỉ đổi value: 'mapValues' | 'map'</span>
    instances: undefined, <span class="tok-comment">// TODO: số instance x số thread so với 4 partition</span>
    threadsPerInstance: undefined, <span class="tok-comment">// TODO: xem dòng trên</span>
    stateDirPersistent: undefined, <span class="tok-comment">// TODO: khởi động lại thì /tmp còn không?</span>
    changelogEnabled: undefined, <span class="tok-comment">// TODO: mất đĩa thì lấy trạng thái từ đâu?</span>
    standbyReplicas: undefined, <span class="tok-comment">// TODO: một instance chết thì ai có sẵn bản sao nóng?</span>
    processingGuarantee: undefined, <span class="tok-comment">// TODO: 'exactly_once_v2' | 'at_least_once'</span>
  };
}

function buildWindowJoinConfig() {
  return {
    timeSemantics: undefined, <span class="tok-comment">// TODO: lúc việc xảy ra hay lúc bạn đọc? 'event_time' | 'processing_time'</span>
    gracePeriodSec: undefined, <span class="tok-comment">// TODO: có một sự kiện trễ 20 giây</span>
    windowTypeForBilling: undefined, <span class="tok-comment">// TODO: một lượt đặt có được đếm ở hai cửa sổ không? 'tumbling' | 'hopping'</span>
    suppressUntilWindowCloses: undefined, <span class="tok-comment">// TODO: báo một lần hay báo mỗi lần cập nhật?</span>
    emitHeartbeatOnIdlePartition: undefined, <span class="tok-comment">// TODO: không ai đặt phòng thì cái gì đẩy đồng hồ?</span>
    rightTablePartitions: undefined, <span class="tok-comment">// TODO: topic bên trái có 4</span>
    rightTablePartitioner: undefined, <span class="tok-comment">// TODO: 'murmur2' | 'legacy_mismatch'</span>
    equipmentRefLookupMode: undefined, <span class="tok-comment">// TODO: bảng nhỏ mà instance nào cũng cần: 'global_ktable' | 'ktable_rekey'</span>
    maxTaskIdleMs: undefined, <span class="tok-comment">// TODO: 0 hay vài giây? Nếu bảng nạp chậm hơn luồng thì sao?</span>
  };
}

function buildKsqlFlinkConfig() {
  return {
    ksqlAutoOffsetReset: undefined, <span class="tok-comment">// TODO: 'earliest' | 'latest'</span>
    ksqlQueryMode: undefined, <span class="tok-comment">// TODO: một yêu cầu HTTP, một câu trả lời: 'pull_query' | 'push_changes'</span>
    ksqlValidateApiInput: undefined, <span class="tok-comment">// TODO: ksqlDB không có tham số bind</span>
    ksqlRestExposedPublic: undefined, <span class="tok-comment">// TODO: ai được chạm vào cổng 8088?</span>
    engineForHeavyIot: undefined, <span class="tok-comment">// TODO: 4 partition là trần của một trong hai: 'flink' | 'kafka_streams'</span>
    flinkTaskSlots: undefined, <span class="tok-comment">// TODO: số slot x 500 sự kiện mỗi giây phải đủ cho 3600</span>
    flinkSourceIdleTimeoutSec: undefined, <span class="tok-comment">// TODO: vài subtask nguồn không có partition. Làm sao để chúng không giữ đồng hồ?</span>
    flinkOutOfOrdernessSec: undefined, <span class="tok-comment">// TODO: chịu được trễ 10 giây, nhưng đừng quá 30 giây nhiều</span>
    flinkSideOutputEnabled: undefined, <span class="tok-comment">// TODO: bản ghi trễ 45 giây đi về đâu?</span>
    flinkCheckpointingEnabled: undefined, <span class="tok-comment">// TODO: sập rồi thì còn lại gì?</span>
    flinkRestProtected: undefined, <span class="tok-comment">// TODO: người lạ tải được gì lên cổng 8081?</span>
  };
}

function buildEventSourcingCqrsConfig() {
  return {
    eventLogCleanupPolicy: undefined, <span class="tok-comment">// TODO: bạn cần mọi thay đổi, không chỉ cái cuối: 'delete' | 'compact'</span>
    eventLogRetentionMs: undefined, <span class="tok-comment">// TODO: giá trị nào nghĩa là giữ mãi?</span>
    snapshotTopicPolicy: undefined, <span class="tok-comment">// TODO: ở đây chỉ cần bản mới nhất: 'compact' | 'delete'</span>
    readYourOwnWritesGuard: undefined, <span class="tok-comment">// TODO: sinh viên vừa đặt xong là tải lại trang ngay</span>
    rebuildStrategy: undefined, <span class="tok-comment">// TODO: dựng lại thì người dùng còn đọc được không? 'blue_green_new_group' | 'in_place_truncate'</span>
    sideEffectInsideProjection: undefined, <span class="tok-comment">// TODO: replay từ offset 0 thì email sẽ ra sao?</span>
    writeSideOccStore: undefined, <span class="tok-comment">// TODO: hai yêu cầu cùng tiêu một khoản tiền: 'postgres_occ_outbox' | 'kafka_direct'</span>
  };
}</code></pre>
</details>

<h3>4. Rubric chấm điểm Lab 8 (Tổng 10,0 điểm)</h3>
<p>Tự chấm trung thực (hoặc nhờ đồng đội duyệt PR) theo bảng 10 điểm gồm bốn trạm Lab 8 (8,0 điểm) và Mốc dự án 8 (2,0 điểm):</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Điểm</th>
      <th>Điều kiện đạt điểm tối đa</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Trạm 1 — Kafka Streams cơ bản &amp; State Store (8.1)</strong></td>
      <td>2,0</td>
      <td><code>[PASS]</code> kiểm tra 1: trạng thái phòng <code>compact</code>/<code>KTable</code>, đếm theo <code>roomId</code> có repartition (0 phòng vỡ mảnh), <code>mapValues()</code> (0 repartition thừa), 4 luồng khớp 4 partition (0 luồng thừa), đĩa bền + changelog + standby + <code>exactly_once_v2</code> (0 lệch phí, 0 đọc nguội).</td>
    </tr>
    <tr>
      <td><strong>Trạm 2 — Cửa sổ, Suppress &amp; Join (8.2)</strong></td>
      <td>2,0</td>
      <td><code>[PASS]</code> kiểm tra 2: Tumbling theo Event Time + Grace Period <code>&gt;= 20s</code> (0 lệch phút, 0 rơi bản ghi), <code>suppress()</code> + nhịp tim vào từng partition (<code>alertsSent=1</code>, <code>stillBuffered=0</code>), join <code>4p x 4p</code> cùng partitioner <code>murmur2</code> + <code>max.task.idle.ms</code> (0 lỗi start, 0 trượt thầm), và <code>GlobalKTable</code> (0 repartition).</td>
    </tr>
    <tr>
      <td><strong>Trạm 3 — ksqlDB &amp; Apache Flink (8.3)</strong></td>
      <td>2,0</td>
      <td><code>[PASS]</code> kiểm tra 3: ksqlDB <code>earliest</code> + Pull Query có kiểm/allowlist đầu vào ở lớp API + khoá cổng <code>8088</code>; Flink 12 slot phía sau (qua <code>rebalance()</code>/<code>keyBy()</code>) kèm source idle-timeout xử lý gọn 3.600 ev/s với <code>lagSau10s=0</code> &amp; <code>treoWatermark=0</code>, Watermark <code>[10..30s]</code> + Side Output DataStream đón bản trễ thường và hứng bản quá trễ 45s (<code>droppedSilently=0</code>), Checkpoint giữ lệch sau sập = 0, và khoá cổng REST <code>8081</code>.</td>
    </tr>
    <tr>
      <td><strong>Trạm 4 — Event Sourcing &amp; CQRS trên Kafka (8.4)</strong></td>
      <td>2,0</td>
      <td><code>[PASS]</code> kiểm tra 4: nhật ký delta dùng <code>delete</code> + <code>retention.ms=-1</code> còn snapshot dùng <code>compact</code>; chốt Read-Your-Own-Writes chặn đọc cũ; dựng lại Blue/Green sạch không gửi trùng email; và PostgreSQL OCC + Outbox chặn âm ví lẫn quét thừa cả partition.</td>
    </tr>
    <tr>
      <td><strong>Mốc dự án 8 — Bộ kiểm PG 14 + Đĩa thật &amp; Tag repo</strong></td>
      <td>2,0</td>
      <td><code>tests/stream-cqrs-check.ts</code> đạt <code>6/6 ĐẠT</code> ở chế độ <code>safe</code>, rớt <code>0/6</code> ở <code>unsafe</code>, bắt đúng <code>MUTATION=M2_NO_GRACE_AND_SUPPRESS</code> (<code>5/6</code>), kèm Topology/SQL/DDL/nhật ký bằng chứng đẩy lên repo gắn tag <code>milestone-8</code>.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Mốc dự án 8 — Thống kê dùng phòng theo cửa sổ thời gian, Mô hình đọc CQRS &amp; Khoá lạc quan Write Side</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bài 0.8</a>, chúng ta đã hẹn <strong>Mốc dự án 8</strong> ở đúng điểm này: <em>thống kê dùng phòng theo cửa sổ thời gian</em> — nối thẳng lên dây chuyền Outbox + CDC của <code>milestone-7</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-5-lab">Lab 7.5</a>) bằng tầng xử lý luồng có trạng thái, mô hình đọc CQRS dựng lại được từ offset 0, và chốt khoá lạc quan PostgreSQL cho các thao tác cập nhật số dư/hạn mức đồng thời.</p>

<p><strong>Mốc 8 nghĩa là gì với từng đề tài gợi ý (đã đăng ký ở Bài 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Đề tài dự án xuyên suốt (Bài 0.8)</th>
      <th>Thống kê cửa sổ &amp; Join trên luồng (8.1–8.3)</th>
      <th>Mô hình đọc CQRS &amp; OCC phía ghi (8.4)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. LabFlow hướng sự kiện (mặc định)</strong></td>
      <td>Đếm lượt check-in phòng theo cửa sổ Tumbling 1 phút &amp; 15 phút (Event Time + Grace + <code>suppress()</code>) join với <code>KTable</code> phòng (4p &times; 4p) và <code>GlobalKTable</code> thiết bị</td>
      <td>Ví cọc <code>wallet:SV-*</code> bảo vệ bằng PostgreSQL <code>UNIQUE(aggregate_id, version)</code> + Outbox; nhật ký delta lưu vô hạn + dựng lại Blue/Green <code>KTable</code> thống kê phòng</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (Thương mại điện tử)</strong></td>
      <td>Cửa sổ Hopping 5 phút (trượt 1 phút) bắt sản phẩm tăng tốc/gian lận + Tumbling 1 phút doanh thu đơn hàng join <code>KTable</code> sản phẩm</td>
      <td>Khoá tồn kho/voucher bằng PostgreSQL OCC + Outbox; dựng lại Blue/Green bảng tra cứu đơn hàng mà không bắn lặp email xác nhận</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Đặt xe mini)</strong></td>
      <td>Cửa sổ Tumbling 1 phút đo nhu cầu tăng giá theo khu vực join <code>GlobalKTable</code> hệ số khu vực; Flink Side Output hứng toạ độ GPS về trễ</td>
      <td>Ví tài xế &amp; tranh nhận chuyến chốt bằng PostgreSQL OCC; mô hình đọc lịch sử chuyến của khách kèm chốt <code>minOffset</code> Read-Your-Own-Writes</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Ví &amp; đối soát)</strong></td>
      <td>Cửa sổ Session bắt chuỗi chuyển khoản liên tiếp bất thường theo tài khoản + Tumbling 1 phút tổng đối soát với <code>exactly_once_v2</code></td>
      <td>PostgreSQL <code>UNIQUE(account_id, version)</code> chặn cứng rút tiền đồng thời gây âm ví; nhật ký delta vô hạn + topic snapshot nén số dư</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (mở rộng <code>cuongthai.com</code>)</strong></td>
      <td>Tumbling 1 phút thống kê bài viết/bình luận &amp; phát hiện spam (cùng tinh thần giới hạn AI theo phút của <code>cuongthai.com</code>) join <code>KTable</code> tác giả</td>
      <td>Bộ đếm tương tác bài viết dựng bằng CQRS <code>KTable</code>; đổi công thức tính bằng Blue/Green rebuild mà không kích hoạt lại webhook thông báo</td>
    </tr>
    <tr>
      <td><strong>6. Đề tài tự chọn</strong></td>
      <td>Ít nhất một cửa sổ Tumbling/Hopping/Session theo Event Time + Grace + <code>suppress()</code> và một phép join đồng phân vùng hoặc <code>GlobalKTable</code></td>
      <td>Ít nhất một thực thể bảo vệ bằng PostgreSQL OCC + Outbox, thiết kế topic Event Log vô hạn và quy trình dựng lại projection Blue/Green</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Topology Luồng &amp; Streaming SQL</span><span class="lz-v"><code>streams/RoomUsageTopology.java</code> (hoặc <code>streams/ksqldb-room-usage.sql</code> / <code>flink-iot-job.sql</code>): cửa sổ Tumbling 1 phút theo Event Time, Grace Period, <code>Suppressed.untilWindowCloses</code>, join <code>KTable</code> đồng phân vùng, tra <code>GlobalKTable</code> và <code>processing.guarantee=exactly_once_v2</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. DDL Khoá lạc quan Write Side</span><span class="lz-v"><code>db/milestone-8-occ-events.sql</code>: bảng <code>domain_events</code> gắn <code>UNIQUE(aggregate_id, version)</code> + chỉ mục B-tree + <code>outbox_events</code> ghi chung một giao dịch PostgreSQL để hai yêu cầu đồng thời không bao giờ làm âm ví.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Bộ kiểm định PG 14 + Đĩa thật</span><span class="lz-v"><code>tests/stream-cqrs-check.ts</code> chạy PostgreSQL 14 OCC thật (cổng <code>20045</code>) + ghi tệp State Store/Checkpoint thật trong <code>tmp/kafka-8-5-lab/</code> qua đủ ba chế độ <code>safe</code>, <code>unsafe</code> và <code>MUTATION</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Hồ sơ bằng chứng &amp; Git Tag</span><span class="lz-v"><code>docs/milestone-8-streams-cqrs.md</code> (sơ đồ topology, lý do chọn động cơ, runbook dựng lại Blue/Green) + <code>docs/milestone-8-proof.txt</code> (Lab 8 <code>4/4 ĐẠT</code> + Mốc 8 <code>6/6 ĐẠT</code>, <code>0/6 unsafe</code> và bắt <code>MUTATION</code>), gắn tag <code>milestone-8</code>.</span></div>
</div>

<p><strong>Yêu cầu cho <code>tests/stream-cqrs-check.ts</code>.</strong> Chương trình dùng PostgreSQL 14 thật và tệp thật trên đĩa. Riêng Kafka Streams là mô phỏng. CI chạy nó trước mỗi lần merge.</p>
<ul>
  <li>Hai yêu cầu cùng muốn tiêu <code>150000</code> từ ví có <code>200000</code>. Một yêu cầu thành công, yêu cầu kia nhận <code>BLOCKED_23505</code>, số dư còn <code>50000</code>.</li>
  <li>Phát lại nhật ký ví cho ra đúng số dư. Sập rồi phục hồi thì tổng phí cũng đúng.</li>
  <li>Cửa sổ 10:00 đếm bốn lượt vào, gửi một cảnh báo và đưa một bản ghi quá muộn vào side output.</li>
  <li>Cả bốn phòng đều join khớp, và lần dựng lại không gửi email nào.</li>
  <li><code>MODE=safe</code> in <code>6/6</code>, <code>MODE=unsafe</code> in <code>0/6</code>, và mỗi đột biến làm hỏng đúng một kiểm tra.</li>
</ul>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Vẽ bảy lượt vào lên một trục thời gian. Đánh dấu lúc cửa sổ kết thúc và lúc hết thời gian ân hạn.</li>
  <li>Sau khi sập, bạn có một tổng tiền và một offset. Nếu chỉ lưu một trong hai thì hỏng ở đâu?</li>
  <li>Cả hai yêu cầu đều đọc thấy phiên bản 1. Ai quyết định yêu cầu nào được ghi phiên bản 2: mã của bạn hay database?</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — API cần dùng và bài cần ôn</strong></summary>
<p>Dùng <code>UNIQUE (...)</code> và một dòng outbox trong cùng <code>BEGIN ... COMMIT</code>, <code>fs.writeFileSync</code> và <code>JSON.parse</code>, và <code>Math.floor(t / 60) * 60</code> để tìm đầu cửa sổ. Ôn <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a> về trạng thái và phục hồi, <a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a> về cửa sổ và join, <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Bài 8.4</a> về nhật ký sự kiện, phiên bản và dựng lại.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Phần bật database, dữ liệu và báo cáo đã có sẵn. Chương trình dừng ở lỗi <code>TODO</code> cho tới khi bạn viết xong mười một chỗ. Cần PostgreSQL 14 và <code>cong-cu/pg-tam.mjs</code> ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>, cùng Node 22.18 trở lên.</p>
<pre><code class="language-typescript"><span class="tok-comment">// tests/stream-cqrs-check.ts — khung. PostgreSQL và tệp là thật, Kafka Streams là mô phỏng.</span>
import fs from 'node:fs';
import path from 'node:path';
import { batPgTam } from '../cong-cu/pg-tam.mjs';

const MODE = process.env.MODE === 'unsafe' ? 'unsafe' : 'safe';
const MUTATION = process.env.MUTATION ?? 'none';
const SAFE = MODE === 'safe';
const PG_PORT = 20045;
const TMP_DIR = path.resolve('tmp/kafka-8-5-lab');

const cfg = {
  usePgOccConstraint: SAFE &amp;&amp; MUTATION !== 'M1_DROP_PG_OCC',
  keepInfiniteDeltaLog: SAFE &amp;&amp; MUTATION !== 'M3_COMPACT_DELTA_LOG',
  persistentStoreAndEos: SAFE,
  windowGraceSuppressAndSideOutput: SAFE &amp;&amp; MUTATION !== 'M2_NO_GRACE_AND_SUPPRESS',
  coPartitionedJoinAndGlobalRef: SAFE,
  cleanBlueGreenProjection: SAFE &amp;&amp; MUTATION !== 'M4_SIDE_EFFECT_REPLAY',
};

function hashKey(key: string, parts: number): number {
  let h = 2166136261;
  for (let i = 0; i &lt; key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h &gt;&gt;&gt; 0) % parts;
}

function legacyHashKey(key: string, parts: number): number {
  let h = 7;
  for (let i = 0; i &lt; key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
  return (h &gt;&gt;&gt; 0) % parts;
}

const timer = setTimeout(() =&gt; {
  console.error('Quá thời gian 20 giây — tự dừng để tránh treo.');
  process.exit(1);
}, 20000);
timer.unref();

fs.mkdirSync(TMP_DIR, { recursive: true });
const pg = await batPgTam(PG_PORT, { conf: ['wal_level=logical'] });

try {
  console.log('[CHẠY THẬT PostgreSQL 14.19 + tệp State Store/Checkpoint trên đĩa | MÔ PHỎNG Kafka Streams/Window/Join/CQRS]');
  console.log(&#96;=== Mốc dự án 8 (MODE=&#36;{MODE} | MUTATION=&#36;{MUTATION} | PG=&#36;{PG_PORT}) ===&#96;);

  <span class="tok-comment">// KIỂM TRA 1: PostgreSQL</span>
  <span class="tok-comment">// TODO 1: ở chế độ safe, luật nào chỉ cho một yêu cầu tạo được phiên bản 2 của ví?</span>
  const uniqueClause = 'CHECK (version &gt; 0)';
  pg.psql(&#96;
    CREATE TABLE domain_events (
      seq BIGSERIAL PRIMARY KEY,
      aggregate_id TEXT NOT NULL,
      version INT NOT NULL,
      event_type TEXT NOT NULL,
      delta_vnd INT NOT NULL,
      &#36;{uniqueClause}
    );
    CREATE TABLE outbox_events (
      id BIGSERIAL PRIMARY KEY,
      aggregate_id TEXT NOT NULL,
      version INT NOT NULL,
      event_type TEXT NOT NULL
    );
    CREATE INDEX idx_domain_agg_ver ON domain_events (aggregate_id, version);
    INSERT INTO domain_events (aggregate_id, version, event_type, delta_vnd)
    SELECT 'wallet:BG-' || g, 1, 'TOPUP', 50000 FROM generate_series(1, 3000) AS g;
    INSERT INTO domain_events (aggregate_id, version, event_type, delta_vnd) VALUES
      ('wallet:SV-201', 1, 'DEPOSIT_TOPUP', 200000);
    ANALYZE domain_events;
  &#96;);

  const tryHold = (reqName: string): string =&gt; {
    <span class="tok-comment">// TODO 2: trong MỘT transaction, thêm phiên bản 2 (-150000) vào domain_events và một dòng vào outbox_events</span>
    <span class="tok-comment">// TODO 3: trả 'COMMITTED', hoặc 'BLOCKED_23505' khi PostgreSQL báo trùng khoá</span>
    throw new Error('TODO 1-3: tryHold');
  };
  const r1 = tryHold('REQ_A');
  const r2 = tryHold('REQ_B');
  const balanceStr = pg.psql(&#96;SELECT COALESCE(SUM(delta_vnd), 0) FROM domain_events WHERE aggregate_id = 'wallet:SV-201';&#96;);
  const outboxCount = Number(pg.psql(&#96;SELECT COUNT(*) FROM outbox_events WHERE aggregate_id = 'wallet:SV-201';&#96;));
  const plan = pg.psql(&#96;EXPLAIN (COSTS OFF) SELECT version, delta_vnd FROM domain_events WHERE aggregate_id = 'wallet:SV-201' ORDER BY version;&#96;);
  const balance = Number(balanceStr);
  const usedIndex = /Index Scan|Bitmap Heap Scan/i.test(plan);
  const pass1 = r1 === 'COMMITTED' &amp;&amp; r2 === 'BLOCKED_23505' &amp;&amp; balance === 50000 &amp;&amp; outboxCount === 1 &amp;&amp; usedIndex;

  const walletHistory = [
    { ver: 1, delta: 200000 }, { ver: 2, delta: 300000 }, { ver: 3, delta: -150000 },
    { ver: 4, delta: 50000 }, { ver: 5, delta: -200000 },
  ]; <span class="tok-comment">// tổng chuẩn = 200.000đ</span>
  const expectedWallet = walletHistory.reduce((s, e) =&gt; s + e.delta, 0);
  <span class="tok-comment">// TODO 4: chế độ safe giữ đủ lịch sử; chế độ còn lại cho thấy compaction để lại gì</span>
  const retained: typeof walletHistory = [];
  const replayedWallet = retained.reduce((s, e) =&gt; s + e.delta, 0);
  const walletDiff = replayedWallet - expectedWallet;
  const pass2 = walletDiff === 0 &amp;&amp; retained.length === 5;

  const storePath = path.join(TMP_DIR, 'rocksdb-penalty-store.json');
  const chkPath = path.join(TMP_DIR, 'flink-checkpoint-1.json');
  const feeEvents = [40000, 60000, 50000, 30000, 70000, 50000]; <span class="tok-comment">// chuẩn 300.000đ</span>
  const truthFee = feeEvents.reduce((a, b) =&gt; a + b, 0);
  const crashAfter = 4;
  let storeTotal = 0;
  for (let i = 0; i &lt; crashAfter; i++) storeTotal += feeEvents[i];
  <span class="tok-comment">// TODO 5: ghi tổng tiền VÀ offset đã commit vào storePath, và một checkpoint vào chkPath</span>
  const diskBytes = fs.existsSync(chkPath) ? fs.statSync(chkPath).size : 0;
  let recoveredTotal = 0;
  <span class="tok-comment">// TODO 6: sau khi sập, đọc tệp và chỉ cộng các sự kiện nằm sau offset đó</span>
  const feeDiff = recoveredTotal - truthFee;
  const pass3 = feeDiff === 0 &amp;&amp; diskBytes &gt; 0;

  const checkins = [
    { id: 'C1', room: 'LAB-A101', evSec: 8 },
    { id: 'C2', room: 'LAB-A101', evSec: 22 },
    { id: 'C3', room: 'LAB-A101', evSec: 39 },
    { id: 'C4', room: 'LAB-A101', evSec: 70 },  <span class="tok-comment">// streamTime=70s</span>
    { id: 'C5', room: 'LAB-A101', evSec: 52 },  <span class="tok-comment">// trễ 10s so với mốc đóng 60s -&gt; trong grace 15s</span>
    { id: 'C6', room: 'LAB-A101', evSec: 105 }, <span class="tok-comment">// streamTime=105s (quá 60+15=75s)</span>
    { id: 'C7', room: 'LAB-A101', evSec: 45 },  <span class="tok-comment">// quá trễ 45s -&gt; Side Output nếu bật, rơi im lặng nếu tắt</span>
  ];
  let streamTime = 0;
  let min0Count = 0;
  let sideOutput = 0;
  let droppedSilently = 0;
  let alertsSent = 0;
  for (const c of checkins) {
    if (c.evSec &gt; streamTime) streamTime = c.evSec;
    <span class="tok-comment">// TODO 7: tìm cửa sổ 1 phút của sự kiện; cộng 15 giây ân hạn thì cửa sổ còn mở không?</span>
    <span class="tok-comment">// TODO 8: quá muộn: safe thì vào side output, chế độ còn lại thì rơi im lặng</span>
    <span class="tok-comment">// TODO 9: một cảnh báo khi cửa sổ đóng, không phải mỗi lần cập nhật một cảnh báo</span>
  }
  const pass4 = min0Count === 4 &amp;&amp; alertsSent === 1 &amp;&amp; sideOutput === 1 &amp;&amp; droppedSilently === 0;

  <span class="tok-comment">// Lệch số partition (4 vs 6) bị Kafka Streams chặn ngay lúc start (TopologyException);</span>
  <span class="tok-comment">// còn cùng 4 partition nhưng khác partitioner (vd legacy vs murmur2) mới gây join trượt thầm.</span>
  const rooms = ['LAB-A101', 'LAB-B202', 'LAB-C303', 'LAB-D404'];
  const rightParts = 4;
  let matched = 0;
  <span class="tok-comment">// TODO 10: một phòng chỉ khớp khi hai bên xếp nó vào cùng partition (hashKey hoặc legacyHashKey)</span>
  const partitioner = cfg.coPartitionedJoinAndGlobalRef ? 'murmur2' : 'legacy_mismatch';
  const refRepartition = cfg.coPartitionedJoinAndGlobalRef ? 0 : rooms.length;
  const pass5 = matched === 4 &amp;&amp; refRepartition === 0;

  const logEvents = [
    { offset: 0, room: 'LAB-A101', type: 'BOOKED' },
    { offset: 1, room: 'LAB-A101', type: 'BOOKED' },
    { offset: 2, room: 'LAB-A101', type: 'CANCELLED' },
    { offset: 3, room: 'LAB-A101', type: 'BOOKED' },
  ]; <span class="tok-comment">// active chuẩn = 2</span>
  <span class="tok-comment">// TODO 11: dựng mô hình đọc mới từ offset 0 mà không gửi email nào</span>
  const v2Active = 0;
  const emailSentDuringRebuild = logEvents.length;
  const staleRead = 1;
  const pass6 = v2Active === 2 &amp;&amp; emailSentDuringRebuild === 0 &amp;&amp; staleRead === 0;

  const rows: Array&lt;[string, boolean, string]&gt; = [
    ['1. PostgreSQL 14 thật — OCC UNIQUE(aggregate_id, version) &amp; Outbox', pass1, &#96;reqA=&#36;{r1} | reqB=&#36;{r2} | sốDư=&#36;{balance} | outbox=&#36;{outboxCount} | indexScan=&#36;{usedIndex}&#96;],
    ['2. Event Log retention vô hạn vs Compaction phá lịch sử delta', pass2, &#96;sựKiệnCòn=&#36;{retained.length}/5 | sốDưReplay=&#36;{replayedWallet} | saiLệchVí=&#36;{walletDiff}&#96;],
    ['3. State Store &amp; Checkpoint trên đĩa thật + phục hồi EOS v2', pass3, &#96;chkBytes=&#36;{diskBytes}B | recovered=&#36;{recoveredTotal} | saiLệchPhí=&#36;{feeDiff}&#96;],
    ['4. Cửa sổ Tumbling 1 phút (Event Time + Grace + Suppress + Side Output)', pass4, &#96;LAB-A101@10:00=&#36;{min0Count} | alertsSent=&#36;{alertsSent} | sideOutput=&#36;{sideOutput} | droppedSilently=&#36;{droppedSilently}&#96;],
    ['5. Stream-Table Join đồng phân vùng (4p x 4p) &amp; GlobalKTable', pass5, &#96;joinKhớp=&#36;{matched}/4 | rightParts=&#36;{rightParts} | partitioner=&#36;{partitioner} | refRepartition=&#36;{refRepartition}&#96;],
    ['6. CQRS Read Model Blue/Green Rebuild &amp; Read-Your-Own-Writes', pass6, &#96;v2Active=&#36;{v2Active} | emailTrùngReplay=&#36;{emailSentDuringRebuild} | staleRead=&#36;{staleRead}&#96;],
  ];

  let passed = 0;
  for (const [label, ok, detail] of rows) {
    if (ok) passed++;
    console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{label} -&gt; &#36;{detail}&#96;);
  }
  console.log(&#96;KẾT QUẢ: &#36;{passed}/6 kiểm tra đường ống Stream Processing + CQRS ĐẠT&#96;);
  console.log(
    passed === 6
      ? 'KẾT LUẬN: ĐẠT CHUẨN MỐC 8 (Write Side PG OCC -&gt; Stream Window/Join/State Store -&gt; CQRS Read Model 0 âm ví, 0 mất trạng thái, 0 spam cảnh báo)'
      : 'KẾT LUẬN: VI PHẠM CHUẨN MỐC 8 (CI chặn merge Pull Request)'
  );
} finally {
  await pg.tat();
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
}</code></pre>
</details>

<p>Chạy ba trường hợp:</p>
<pre><code class="language-bash">node tests/stream-cqrs-check.ts
MODE=unsafe node tests/stream-cqrs-check.ts
MUTATION=M2_NO_GRACE_AND_SUPPRESS node tests/stream-cqrs-check.ts</code></pre>

<p><strong>Kết quả tham khảo, <code>MODE=safe</code></strong> (đích của bạn, lấy từ một lần chạy thật trước đó; kích thước tệp có thể chênh nhẹ):</p>
<div class="out">[CHẠY THẬT PostgreSQL 14.19 + tệp State Store/Checkpoint trên đĩa | MÔ PHỎNG Kafka Streams/Window/Join/CQRS]
=== Mốc dự án 8 (MODE=safe | MUTATION=none | PG=20045) ===
[PASS] 1. PostgreSQL 14 thật — OCC UNIQUE(aggregate_id, version) &amp; Outbox -&gt; reqA=COMMITTED | reqB=BLOCKED_23505 | sốDư=50000 | outbox=1 | indexScan=true
[PASS] 2. Event Log retention vô hạn vs Compaction phá lịch sử delta -&gt; sựKiệnCòn=5/5 | sốDưReplay=200000 | saiLệchVí=0
[PASS] 3. State Store &amp; Checkpoint trên đĩa thật + phục hồi EOS v2 -&gt; chkBytes=47B | recovered=300000 | saiLệchPhí=0
[PASS] 4. Cửa sổ Tumbling 1 phút (Event Time + Grace + Suppress + Side Output) -&gt; LAB-A101@10:00=4 | alertsSent=1 | sideOutput=1 | droppedSilently=0
[PASS] 5. Stream-Table Join đồng phân vùng (4p x 4p) &amp; GlobalKTable -&gt; joinKhớp=4/4 | rightParts=4 | partitioner=murmur2 | refRepartition=0
[PASS] 6. CQRS Read Model Blue/Green Rebuild &amp; Read-Your-Own-Writes -&gt; v2Active=2 | emailTrùngReplay=0 | staleRead=0
KẾT QUẢ: 6/6 kiểm tra đường ống Stream Processing + CQRS ĐẠT
KẾT LUẬN: ĐẠT CHUẨN MỐC 8 (Write Side PG OCC -&gt; Stream Window/Join/State Store -&gt; CQRS Read Model 0 âm ví, 0 mất trạng thái, 0 spam cảnh báo)</div>

<p><strong>Kết quả tham khảo, <code>MODE=unsafe</code></strong>. Ví bị âm, mất bốn trên năm sự kiện và bốn email bị gửi lại:</p>
<div class="out">[CHẠY THẬT PostgreSQL 14.19 + tệp State Store/Checkpoint trên đĩa | MÔ PHỎNG Kafka Streams/Window/Join/CQRS]
=== Mốc dự án 8 (MODE=unsafe | MUTATION=none | PG=20045) ===
[FAIL] 1. PostgreSQL 14 thật — OCC UNIQUE(aggregate_id, version) &amp; Outbox -&gt; reqA=COMMITTED | reqB=COMMITTED | sốDư=-100000 | outbox=2 | indexScan=true
[FAIL] 2. Event Log retention vô hạn vs Compaction phá lịch sử delta -&gt; sựKiệnCòn=1/5 | sốDưReplay=-200000 | saiLệchVí=-400000
[FAIL] 3. State Store &amp; Checkpoint trên đĩa thật + phục hồi EOS v2 -&gt; chkBytes=0B | recovered=120000 | saiLệchPhí=-180000
[FAIL] 4. Cửa sổ Tumbling 1 phút (Event Time + Grace + Suppress + Side Output) -&gt; LAB-A101@10:00=3 | alertsSent=2 | sideOutput=0 | droppedSilently=2
[FAIL] 5. Stream-Table Join đồng phân vùng (4p x 4p) &amp; GlobalKTable -&gt; joinKhớp=2/4 | rightParts=4 | partitioner=legacy_mismatch | refRepartition=4
[FAIL] 6. CQRS Read Model Blue/Green Rebuild &amp; Read-Your-Own-Writes -&gt; v2Active=2 | emailTrùngReplay=4 | staleRead=1
KẾT QUẢ: 0/6 kiểm tra đường ống Stream Processing + CQRS ĐẠT
KẾT LUẬN: VI PHẠM CHUẨN MỐC 8 (CI chặn merge Pull Request)</div>

<p><strong>Kết quả tham khảo, <code>MUTATION=M2_NO_GRACE_AND_SUPPRESS</code></strong>. Chỉ kiểm tra 4 thất bại:</p>
<div class="out">[CHẠY THẬT PostgreSQL 14.19 + tệp State Store/Checkpoint trên đĩa | MÔ PHỎNG Kafka Streams/Window/Join/CQRS]
=== Mốc dự án 8 (MODE=safe | MUTATION=M2_NO_GRACE_AND_SUPPRESS | PG=20045) ===
[PASS] 1. PostgreSQL 14 thật — OCC UNIQUE(aggregate_id, version) &amp; Outbox -&gt; reqA=COMMITTED | reqB=BLOCKED_23505 | sốDư=50000 | outbox=1 | indexScan=true
[PASS] 2. Event Log retention vô hạn vs Compaction phá lịch sử delta -&gt; sựKiệnCòn=5/5 | sốDưReplay=200000 | saiLệchVí=0
[PASS] 3. State Store &amp; Checkpoint trên đĩa thật + phục hồi EOS v2 -&gt; chkBytes=47B | recovered=300000 | saiLệchPhí=0
[FAIL] 4. Cửa sổ Tumbling 1 phút (Event Time + Grace + Suppress + Side Output) -&gt; LAB-A101@10:00=3 | alertsSent=2 | sideOutput=0 | droppedSilently=2
[PASS] 5. Stream-Table Join đồng phân vùng (4p x 4p) &amp; GlobalKTable -&gt; joinKhớp=4/4 | rightParts=4 | partitioner=murmur2 | refRepartition=0
[PASS] 6. CQRS Read Model Blue/Green Rebuild &amp; Read-Your-Own-Writes -&gt; v2Active=2 | emailTrùngReplay=0 | staleRead=0
KẾT QUẢ: 5/6 kiểm tra đường ống Stream Processing + CQRS ĐẠT
KẾT LUẬN: VI PHẠM CHUẨN MỐC 8 (CI chặn merge Pull Request)</div>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Đọc số dư trước rồi mới ghi mà không có phiên bản. Cả hai yêu cầu đều qua được bước kiểm.</li>
  <li>Bật <code>compact</code> cho nhật ký các thay đổi. Mỗi ví chỉ còn lại thay đổi cuối cùng.</li>
  <li>Đóng cửa sổ theo đồng hồ máy tính. Sự kiện tới trễ sẽ rơi nhầm sang phút khác.</li>
  <li>Gửi email ngay trong đoạn mã dựng mô hình đọc. Mỗi lần dựng lại là gửi thêm một lượt.</li>
</ul>

<div class="callout ok">
  <p><strong>🎯 Đạt khi (tiêu chí nghiệm thu Mốc dự án 8):</strong></p>
  <ul>
    <li>Bản bạn sửa của <code>01-khoi-dau-lab-8.mjs</code> đạt <code>4/4 kiểm tra ĐẠT (8.0/8.0)</code> qua đủ bốn trạm Chương 8.</li>
    <li><code>tests/stream-cqrs-check.ts</code> in <code>6/6 ĐẠT</code> ở chế độ <code>safe</code>, <code>0/6</code> ở <code>unsafe</code>, và bắt đúng ít nhất một biến thể lỗi (vd <code>MUTATION=M2_NO_GRACE_AND_SUPPRESS</code> hoặc <code>MUTATION=M1_DROP_PG_OCC</code>).</li>
    <li>Repo dự án của bạn có đủ Topology/SQL cửa sổ thời gian, tệp DDL khoá lạc quan PostgreSQL (<code>db/milestone-8-occ-events.sql</code>) và tệp bằng chứng <code>docs/milestone-8-proof.txt</code>, đã gắn tag <code>milestone-8</code>.</li>
  </ul>
</div>

<h3>6. Bẫy thực chiến, bằng chứng thực tế và góc nhìn kẻ xấu</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi <code>processing.guarantee=exactly_once_v2</code> hoặc compaction của Kafka là "đũa thần" cho CSDL bên ngoài và Event Sourcing.</strong> Hai sự cố tốn kém nhất trên production đều xuất phát từ hiểu nhầm ranh giới này. Thứ nhất, <code>exactly_once_v2</code> dùng Kafka Transactions (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">4.3</a>) CHỈ trong phạm vi Kafka → Kafka (offset đầu vào + changelog nội bộ + topic đầu ra) — nó không bọc được lệnh gọi email, webhook hay dòng PostgreSQL bên ngoài, và càng không phải khoá lạc quan theo thực thể (<code>expectedVersion</code>). Thứ hai, bật <code>cleanup.policy=compact</code> lên topic delta của Event Sourcing (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">5.4</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">8.4</a>) sẽ xoá vĩnh viễn các giao dịch cũ và làm sai mọi lần tính lại số dư; chỉ dành <code>compact</code> cho bảng trạng thái <code>KTable</code> và topic snapshot toàn trạng thái.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy Kafka Streams / Flink có trạng thái trên đĩa tạm container hoặc vác cụm quá cỡ lên VPS nhỏ.</strong> Đặt <code>state.dir</code> của RocksDB trong thư mục <code>/tmp</code> tạm thời kèm <code>num.standby.replicas=0</code> đồng nghĩa mỗi lần deploy cuốn chiếu sẽ xoá sạch State Store, ép pod phải đọc nguội hàng gigabyte changelog trước khi xử lý tiếp. Ngược lại, dựng nguyên cụm Apache Flink (JobManager + TaskManagers + lưu trữ HA) cho đồ án MVP 20 sự kiện/giây trên VPS 6 GB RAM sẽ bóp nghẹt PostgreSQL và bị Linux giết OOM (<code>exit 137</code>). Chọn động cơ theo đúng nút thắt thật: consumer Node/Spring cho xử lý nhẹ, Kafka Streams/ksqlDB cho xử lý luồng thuần Kafka vừa số partition, và chỉ dùng Flink khi trạng thái cực lớn, đa nguồn/đa đích hoặc cần mở rộng xử lý phía sau vượt trần số partition nguồn (qua <code>rebalance()</code>/<code>keyBy()</code> kèm source idle-timeout).</p></div>

<p><strong>Bốn phản xạ "Nếu… thì sao" cho Chương 8:</strong></p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Nếu… thì sao 1</span>
    <span class="lz-t">Sau 10:02 phòng không còn lượt check-in nào?</span>
    <span class="lz-d">Cả <code>Suppressed.untilWindowCloses</code> lẫn <code>Suppressed.untilTimeLimit</code> đều xả kết quả thuần theo <em>Stream Time</em> (tiến triển giờ sự kiện trên partition đó), KHÔNG theo giờ tường! Nếu partition im bặt cả đêm, cửa sổ cuối sẽ nằm chờ tới sáng hôm sau — bắt buộc phải bắn <strong>bản ghi nhịp tim định kỳ vào đúng từng partition</strong> (hoặc xuống tầng Processor API dùng wall-clock punctuation nếu thật sự cần xả theo giờ tường).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… thì sao 2</span>
    <span class="lz-t">Ai đó tăng topic từ 4 lên 8 partition?</span>
    <span class="lz-d">Tăng số partition đổi ngay kết quả hàm băm <code>murmur2(key) % N</code>! Sự kiện mới của <code>LAB-A101</code> rơi sang partition khác với lịch sử cũ, làm gãy gom nhóm có trạng thái, gãy join đồng phân vùng và đảo thứ tự replay Event Sourcing — phải di chuyển sang topic phiên bản mới chứ không tăng nóng tuỳ tiện.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… thì sao 3</span>
    <span class="lz-t">Bug trong projection đếm sai số phòng 3 ngày liền?</span>
    <span class="lz-d">Tuyệt đối không <code>TRUNCATE</code> bảng đọc đang chạy! Bật nhóm consumer Blue/Green mới (vd <code>rm-room-stats-v2</code>) đọc lại từ offset 0 vào bảng v2 với toàn bộ gửi email/webhook đã tách sạch, đối chiếu số ở lag 0, tráo đường đọc API trong tích tắc rồi mới tắt <code>v1</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… thì sao 4</span>
    <span class="lz-t">Đội bạn thuần Node.js, không viết Java?</span>
    <span class="lz-d">Apache Kafka Streams là thư viện JVM. Đội Node.js vẫn chạy tốt consumer KafkaJS (kiểm tình trạng bảo trì trên GitHub/npm trước khi chọn) hoặc <code>@confluentinc/kafka-javascript</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">6.3</a>) cho tác vụ không trạng thái/CQRS, hoặc truy vấn sang một dịch vụ ksqlDB / Flink SQL / Java Streams qua HTTP hoặc topic đích đã nén.</span>
  </div>
</div>

<p><strong>Bằng chứng thực tế từ các nguồn chính thống:</strong></p>
<ul>
  <li><strong>Martin Fowler (<a href="https://martinfowler.com/eaaDev/EventSourcing.html" target="_blank" rel="noopener">Event Sourcing</a>):</strong> đặt nền móng cho đúng những kỷ luật bạn vừa kiểm chứng ở Trạm 4 — dựng lại trạng thái tất định từ nhật ký chỉ ghi thêm, tăng tốc replay dài bằng bản chụp (snapshot), và cách ly tuyệt đối cổng bên ngoài (email, thanh toán) khi phát lại để lịch sử không kích hoạt lặp tác dụng thật.</li>
  <li><strong>Kỹ sư Cloudflare (<a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">19/07/2022</a> &amp; <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">24/01/2023</a>):</strong> vận hành Kafka trên 14 cụm (~330 node) từ năm 2014 với hơn một nghìn tỉ tin nhắn (quy định một kiểu Protobuf mỗi topic trên cụm Messagebus), Cloudflare chỉ ra rằng kiểm tra sống (liveness) chỉ ngó kết nối tới broker bỏ sót consumer kẹt — chuyển sang kiểm tiến triển committed offset/lag giúp Kubernetes tự khởi động lại các luồng xử lý bị đóng băng.</li>
</ul>

<div class="note-ct">
  <p><strong>Bài học thật từ <code>cuongthai.com</code> áp thẳng vào Lab 8:</strong></p>
  <ul>
    <li><strong>VPS 6 GB RAM và lỗi OOM <code>exit 137</code> khi build song song:</strong> dựng ảnh Docker song song ngay trên VPS 6 GB đang gánh Next.js, Express, PostgreSQL và Redis từng bị hệ điều hành giết OOM (<code>exit 137</code>), cho thấy ranh giới rõ ràng của Trạm 3 &amp; Bài <code>8.3</code> — tuyệt đối không nhồi cụm JVM/Flink nặng lên VPS nhỏ dùng chung CSDL chính.</li>
    <li><strong>Sự cố ngày 18/08/2026 (<code>no space left on device</code>, đĩa tụt còn 1,8 GB khi build Next.js):</strong> nhắc chúng ta luôn đặt trần tăng trưởng cho RocksDB <code>state.dir</code>, giới hạn lưu trữ cửa sổ và theo dõi dung lượng đĩa trống sát sao (xem thêm <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>).</li>
    <li><strong>Giới hạn chống spam AI theo phút/ngày &amp; cơ chế thuê việc (lease) 60 giây của CT Work:</strong> đếm số câu hỏi AI theo phút/ngày theo IP chính là bài toán cửa sổ cố định/Tumbling ở Trạm 2, còn bộ quét 60 giây gắn cờ <code>Blocked</code> khi agent im bặt phản ánh đúng vai trò của nhịp tim và khoảng trống phiên (inactivity gap) để phát hiện luồng đứng im.</li>
    <li><strong>Sự cố 19–20/08/2026 (11 lần tăng phiên bản chồng nhau) &amp; Khoá thật lọt vào test (dev/test bắn nhầm email thật &amp; tệp rác R2):</strong> các lượt bấm chồng chứng minh vì sao Trạm 4 cần khoá lạc quan ngay tầng PostgreSQL (<code>UNIQUE(aggregate_id, version)</code>) thay vì hy vọng sự kiện đến tuần tự — và vì sao projection CQRS phải cắt sạch cổng email/R2 trước mọi lượt phát lại!</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>Góc nhìn kẻ xấu (hai kịch bản giả định &amp; cách phòng cụ thể):</strong></p>
  <ul>
    <li><strong>Kịch bản giả định 1 — Đầu độc mốc giờ tương lai (Future-Timestamp Poisoning) &amp; Bom bộ nhớ cửa sổ/State Store:</strong> Kẻ tấn công gửi sự kiện IoT mang dấu thời gian 10 năm sau để kéo <em>Stream Time</em> / <em>Watermark</em> nhảy vọt, khiến mọi sự kiện thật tới sau bị loại bỏ như "dữ liệu quá trễ"; hoặc bơm hàng triệu <code>roomId</code> ngẫu nhiên làm phình RocksDB <code>state.dir</code> và bộ đệm <code>Suppressed</code> cho tới khi pod chết OOM hoặc đầy đĩa. <em>Cách phòng:</em> kiểm duyệt key theo danh sách hợp lệ và chặn/kẹp dấu thời gian tương lai ngay cửa API (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2</a>), giới hạn trần <code>Suppressed.BufferConfig.maxBytes().shutDownWhenFull()</code>, đặt hạn lưu cho WindowStore và theo dõi chỉ số <code>dropped-records-total</code> cùng dung lượng đĩa.</li>
    <li><strong>Kịch bản giả định 2 — Mở trần cổng ksqlDB <code>8088</code> / Flink <code>8081</code> &amp; Khuếch đại tác dụng phụ khi phát lại:</strong> Để cổng REST <code>8088</code> của ksqlDB không xác thực hoặc nối chuỗi đầu vào người dùng thô vào Pull Query mở cửa cho SQL injection hoặc tạo truy vấn ngốn tài nguyên; còn mở trần Flink JobManager <code>8081</code> cho phép kẻ tấn công tải lên tệp JAR độc hại để thực thi mã từ xa (RCE); trong khi nếu một lượt replay quét qua projection còn dính lời gọi email/webhook thật, 100.000 sự kiện lịch sử biến thành khẩu pháo spam/trừ tiền tự động. <em>Cách phòng:</em> khoá cổng <code>8088</code> và <code>8081</code> trong mạng nội bộ sau mTLS/RBAC, tắt upload JAR tự do bằng chế độ Flink Application Mode, kiểm/allowlist &amp; escape đầu vào ở lớp API kết hợp tài khoản ksqlDB quyền tối thiểu (tuyệt đối không nối chuỗi thô), và giữ projection CQRS thuần khiết 100%.</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Kỷ luật đặt tên toán tử Topology &amp; nâng cấp an toàn:</strong> đội Java luôn đặt tên tường minh cho mọi bước có trạng thái (<code>Named.as(...)</code>, <code>Materialized.as(...)</code>, <code>Repartitioned.as(...)</code>) và lưu ảnh chụp <code>topology.describe()</code> trong test Git để một lần refactor nhỏ không vô tình đổi tên topic changelog/repartition nội bộ gây vỡ nâng cấp.</li>
  <li><strong>Lưu trữ bền vững trên Kubernetes:</strong> ứng dụng Kafka Streams và Flink có trạng thái luôn gắn đĩa bền vững (chẳng hạn <code>StatefulSet</code> + PVC — bạn sẽ học kỹ hơn ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">Kubernetes 5.2</a>), bật <code>num.standby.replicas=1</code> và lưu Checkpoint lên lưu trữ đối tượng bền vững (S3/R2) để khởi động lại cuốn chiếu trong vài giây thay vì vài giờ.</li>
  <li><strong>Chọn động cơ thực dụng, không chạy theo trào lưu:</strong> các công ty giữ fan-out đơn giản và projection CQRS gọn nhẹ trên consumer Node.js/Spring thường, chọn Kafka Streams hoặc ksqlDB khi mọi phép biến đổi nằm gọn trong Kafka, và chỉ triển khai cụm Apache Flink khi trạng thái hàng terabyte, cần Watermark/Side Output phức tạp hoặc gom chung lô + luồng đa nguồn/đa đích (bạn sẽ học so sánh sâu hơn ở <a href="/courses/data-engineering/learn?lessonSlug=dataeng-10-3-cong-cu">Data Engineering 10.3</a> và <a href="/courses/spark-lakehouse/learn?lessonSlug=spark-lh-4-5-spark-vs-flink">Spark &amp; Lakehouse 4.5</a>).</li>
  <li><strong>Kiến trúc lai Event Store + CQRS:</strong> trừ khi đầu tư CSDL Event Store chuyên dụng, đa số hệ thống production dùng PostgreSQL với <code>UNIQUE(aggregate_id, version)</code> + Transactional Outbox làm Write Side nhất quán mạnh (<a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a>), Kafka làm xương sống sự kiện bất biến, và các projection Blue/Green ở Read Side (các mẫu kiến trúc đầy đủ sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Software Architecture 9.4</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-5-event-sourcing">9.5</a>).</li>
  <li><strong>Giám sát luồng đầu-cuối:</strong> bảng điều khiển trực chiến theo dõi song song consumer lag, <code>dropped-records-total</code>, dung lượng đĩa RocksDB, thời gian/lỗi Checkpoint của Flink và độ trễ cập nhật offset của Read Model qua các ranh giới (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a> và sắp tới ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher:</strong> <em>"Trong Kafka Streams, khi nào mô hình hoá topic thành <code>KStream</code>, khi nào thành <code>KTable</code>, và chọn nhầm thì hỏng thế nào?"</em><br>
  <strong>Câu trả lời mẫu:</strong> <code>KStream</code> là sổ nhật ký chỉ ghi thêm cho các sự kiện bất biến (mỗi bản ghi là một lệnh <code>INSERT</code>, như từng lượt check-in phòng hay từng bút toán cộng/trừ ví), còn <code>KTable</code> là bảng thay đổi biểu diễn trạng thái mới nhất theo từng key (mỗi bản ghi là <code>UPSERT</code>, giá trị <code>null</code> tombstone là <code>DELETE</code>, như trạng thái phòng hiện tại). Đọc trạng thái phòng bằng <code>KStream</code> sẽ giữ lại bản ghi cũ và bỏ sót thao tác xoá; ngược lại nén nhật ký delta thành <code>KTable</code> sẽ xoá sạch lịch sử giao dịch và làm sai số dư.<br>
  <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Vì sao topic nguồn cho <code>KTable</code> thường phải đặt <code>cleanup.policy=compact</code> thay vì <code>delete</code>?"</em> &rarr; Vì với <code>delete</code> (mặc định 7 ngày), State Store đang chạy vẫn tạm giữ giá trị cũ trong RAM/đĩa, nhưng thực thể nào một tuần không đổi sẽ biến mất ngay khi instance khởi động lại, failover hoặc dựng lại store từ topic nguồn đã hết hạn segment.<br>
  <strong>Lỗi hay gặp:</strong> Tưởng <code>KTable</code> là một bảng SQL nằm trên broker Kafka, thay vì được vật hoá cục bộ trong RocksDB State Store của từng instance Streams và sao lưu bởi topic nén.</li>

  <li><strong>Junior (0–1 năm):</strong> <em>"Vì sao cảnh báo cửa sổ Tumbling 1 phút lại bắn 4 lần cho cùng một phút, và sửa thế nào để không đánh rơi lượt check-in tới trễ?"</em><br>
  <strong>Câu trả lời mẫu:</strong> Kafka Streams cập nhật và phát kết quả gom nhóm liên tục mỗi khi có sự kiện mới rơi vào cửa sổ. Để chỉ báo động đúng một lần khi cửa sổ đóng mà vẫn đón kịp gói trễ, ta cấu hình Event Time kèm Grace Period (<code>TimeWindows.ofSizeAndGrace(Duration.ofMinutes(1), Duration.ofSeconds(30))</code>) rồi nối <code>.suppress(Suppressed.untilWindowCloses(...))</code> để giữ lại và chỉ phát sau khi Stream Time vượt mốc <code>windowEnd + grace</code>.<br>
  <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Nếu sau 10:02 lưu lượng ngừng hẳn và partition im bặt thì chuyện gì xảy ra?"</em> &rarr; Stream Time ngừng tiến, nên cửa sổ <code>10:02</code> nằm chờ trong bộ đệm <code>suppress()</code> cho tới khi có sự kiện mới (hoặc bản ghi nhịp tim định kỳ) đẩy Stream Time vượt qua <code>10:03:30</code>.<br>
  <strong>Lỗi hay gặp:</strong> Dùng <code>ofSizeWithNoGrace()</code> vì nghĩ sẽ chạy nhanh hơn, dẫn tới rơi im lặng mọi bản ghi tới hơi lệch thứ tự qua mạng.</li>

  <li><strong>Mid-level (1–2 năm):</strong> <em>"Đội bạn đang dùng Kafka Streams, bỗng một topic IoT vọt lên 3.600 ev/s trên 4 partition với 180 GB trạng thái. Bạn scale Kafka Streams, thêm ksqlDB, hay chuyển sang Apache Flink?"</em><br>
  <strong>Câu trả lời mẫu:</strong> Scale Kafka Streams hay ksqlDB (vốn chạy trên Kafka Streams) đều đụng trần cứng 4 Stream Task hoạt động vì độ song song không vượt quá 4 partition nguồn — thêm pod chỉ sinh luồng ngồi chơi (trừ phi di chuyển sang topic mới nhiều partition hơn, kéo theo đổi ánh xạ key). Ở Apache Flink, phần Source Kafka vẫn mỗi partition tối đa một subtask đọc (4 subtask đọc thật), <em>nhưng</em> phần xử lý CPU nặng phía sau nhân lên được 12 Task Slot sau bước <code>rebalance()</code> hoặc <code>keyBy()</code> — nhớ cấu hình thêm <code>table.exec.source.idle-timeout</code> / <code>withIdleness(...)</code> để 8 subtask nguồn thừa (không có partition) không giữ đứng Event-Time Watermark! Flink cũng quản lý checkpoint/savepoint trạng thái lớn bài bản và hứng bản ghi quá trễ qua Side Output ở DataStream API thay vì đánh rơi — tất nhiên với MVP tải nhỏ thì không bao giờ dựng cụm Flink cho tốn chi phí vận hành.<br>
  <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Nếu dùng ksqlDB cho dashboard Node.js thì endpoint HTTP nên gọi Push Query hay Pull Query — và chống SQL injection thế nào?"</em> &rarr; Gọi Pull Query (tra cứu điểm O(1) trên bảng đã vật hoá), vì Push Query giữ kết nối mở vô hạn. Vì ksqlDB không có bind-parameter kiểu prepared statement (<code>DEFINE</code>/<code>&#36;{var}</code> chỉ là thay thế chuỗi), ta phải kiểm/allowlist và escape đầu vào chặt ở lớp backend API, tuyệt đối không nối chuỗi thô, và chạy ksqlDB bằng tài khoản quyền tối thiểu sau cổng nội bộ <code>8088</code>.<br>
  <strong>Lỗi hay gặp:</strong> Đề xuất Apache Flink cho mọi bài toán Kafka bất chấp tải nhỏ/đội ít người, quên đặt source idle-timeout khi parallelism Flink lớn hơn số partition nguồn, hoặc quên khoá cổng ksqlDB <code>8088</code> và Flink REST <code>8081</code>.</li>

  <li><strong>Senior (3+ năm):</strong> <em>"Chỉ dùng mình Apache Kafka làm Event Store cho hệ thống ví áp dụng Event Sourcing + CQRS có được không? Chỉ rõ chỗ làm tốt và chỗ gãy."</em><br>
  <strong>Câu trả lời mẫu:</strong> Kafka là xương sống tuyệt vời cho phía Read Side (lưu vô hạn với <code>cleanup.policy=delete</code> và <code>retention.ms=-1</code>, snapshot nén, dựng lại Blue/Green <code>KTable</code>/consumer từ offset 0). Nhưng Kafka <strong>không</strong> phải Event Store Write Side hoàn chỉnh cho bất biến nghiệp vụ chặt: nó thiếu khoá lạc quan theo từng thực thể (không có lệnh ghi có điều kiện <code>expectedVersion == N</code>), không đọc lịch sử một thực thể trong O(1) mà phải quét cả partition, không tạo nổi hàng triệu topic theo từng thực thể, và đổi số partition là gãy thứ tự replay. Kiến trúc thực chiến vững nhất là dùng PostgreSQL với <code>UNIQUE(aggregate_id, version)</code> + Transactional Outbox ở Write Side, Debezium CDC đẩy vào Kafka, và projection CQRS thuần Blue/Green ở Read Side.<br>
  <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Khoan — <code>enable.idempotence=true</code> hoặc Kafka Transactions không chặn được hai lệnh rút tiền đồng thời làm âm ví sao?"</em> &rarr; Không! Producer idempotent chỉ khử trùng khi chính một phiên producer gửi lại do rớt mạng, còn Kafka Transactions chỉ làm thao tác ghi nhiều topic thành nguyên tử; cả hai đều không kiểm bất biến phiên bản (<code>expectedVersion</code>) giữa hai request API độc lập.<br>
  <strong>Lỗi hay gặp:</strong> Bật <code>cleanup.policy=compact</code> trên nhật ký Event Sourcing để "tiết kiệm đĩa", vô tình xoá mất lịch sử giao dịch delta.</li>
</ol>

<h3>✅ Tự kiểm: yêu cầu, tiêu chí đạt và lỗi hay gặp</h3>
<p>LabFlow là dự án của chính bạn, nên bài này chỉ đưa yêu cầu, con số tham khảo và gợi ý, không đưa lời giải hoàn chỉnh. Bằng chứng bạn làm được là một lần chạy trên máy bạn đạt đủ các tiêu chí bên dưới.</p>

<h4>Yêu cầu và tiêu chí đạt</h4>
<table>
  <thead><tr><th>Trạm</th><th>Yêu cầu</th><th>Đạt khi báo cáo in</th></tr></thead>
  <tbody>
    <tr><td>Trạm 1</td><td>Bảng phòng đúng, một phòng đếm ở một chỗ, không thread nào ngồi chơi, sập rồi phí vẫn đúng</td><td>mọi bộ đếm bằng <code>0</code></td></tr>
    <tr><td>Trạm 2</td><td>Sự kiện trễ vẫn được đếm, mỗi cửa sổ một cảnh báo, phòng nào cũng join khớp</td><td><code>alertsSent=1</code>, các bộ đếm khác <code>0</code></td></tr>
    <tr><td>Trạm 3</td><td>Đủ lịch sử, truy vấn HTTP an toàn, không tồn đọng, giữ được dữ liệu muộn</td><td><code>lagSau10s=0</code>, <code>sideOutput=1</code>, các bộ đếm khác <code>0</code></td></tr>
    <tr><td>Trạm 4</td><td>Phát lại ra đúng số dư, không đọc dữ liệu cũ, không ngừng phục vụ, không gửi lại email, không âm ví</td><td>mọi bộ đếm bằng <code>0</code></td></tr>
  </tbody>
</table>

<p>Chạy bản bạn đã sửa:</p>
<pre><code class="language-bash">node chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs</code></pre>

<p><strong>Kết quả tham khảo</strong> (lấy từ một lần chạy thật trước đó, Node.js, macOS arm64; dùng để so, số của bạn có thể khác ở chỗ có ghi chú):</p>
<div class="out">[MÔ PHỎNG CẤU HÌNH — số đếm lỗi mang tính minh hoạ, không phải Kafka thật]
=== Lab 8 (MÃ KHỞI ĐẦU — Ticket LF-801: Streams + Window/Join + ksqlDB/Flink + ES/CQRS) ===
[PASS] 1. Kafka Streams cơ bản: KTable, Repartition, State Store &amp; EOS v2 (8.1) -&gt; mấtTrạngThái=0 | saiKTable=0 | phòngVỡMảnh=0 | repartitionThừa=0 | threadThừa=0 | saiLệchPhí=0 | restoreNguội=0
[PASS] 2. Cửa sổ thời gian, Suppress &amp; Join đồng phân vùng (8.2) -&gt; lệchPhút=0 | droppedLate=0 | đếmTrùngHop=0 | alertsSent=1 | stillBuffered=0 | lỗiStartCoPart=0 | joinTrượtThầm=0 | refRepartition=0
[PASS] 3. ksqlDB SQL trên luồng &amp; Apache Flink tải cao (8.3) -&gt; thiếuLịchSử=0 | kếtNốiTreo=0 | lỗHổngKsql=0 | lagSau10s=0 | treoWatermark=0 | hụtTrễThường=0 | droppedSilently=0 | sideOutput=1 | saiLệchCrash=0 | rceFlink=0
[PASS] 4. Event Sourcing &amp; CQRS trên Kafka: Retention, Rebuild &amp; OCC (8.4) -&gt; saiLệchVí=0 | mấtSnapshot=0 | staleRead=0 | downtimeRebuild=0 | emailTrùngReplay=0 | âmVí=0 | quétThừa=0
TỔNG KẾT: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 8 = 10.0)</div>
<p>Các bộ đếm là số minh hoạ của mô phỏng. Có thể có nhiều giá trị cùng đạt, ví dụ ân hạn từ 20 giây trở lên đều được.</p>

<p><strong>Giờ làm với công cụ thật.</strong> <code>RoomUsageTopologyTest</code> bên dưới là bài nghiệm thu của bạn. Nó dùng <code>kafka-streams-test-utils</code> 4.4.0 và không cần broker. Test đỏ cho tới khi <code>RoomUsageTopology.build()</code> đúng. Chạy bằng <code>mvn test</code>. Test này không chạy khi soạn bài vì máy soạn không có thư viện Kafka và Flink.</p>

<details><summary><strong>Bài nghiệm thu: RoomUsageTopologyTest.java</strong></summary>
<pre><code class="language-java"><span class="tok-comment">// 2) RoomUsageTopologyTest.java — bài kiểm nghiệm thu cho topology của bạn. Không cần broker.</span>
class RoomUsageTopologyTest {
  @Test
  void onlyOneAlertWhenTheWindowCloses() {
    Properties props = new Properties();
    props.put(StreamsConfig.APPLICATION_ID_CONFIG, "labflow-room-usage-test");
    props.put(StreamsConfig.BOOTSTRAP_SERVERS_CONFIG, "dummy:9092");

    try (TopologyTestDriver driver = new TopologyTestDriver(RoomUsageTopology.build(), props)) {
      TestInputTopic&lt;String, String&gt; in = driver.createInputTopic(
          "labflow.checkins.by-room", Serdes.String().serializer(), Serdes.String().serializer());
      TestOutputTopic&lt;Windowed&lt;String&gt;, Long&gt; out = driver.createOutputTopic(
          "labflow.room.crowding.alerts",
          WindowedSerdes.timeWindowedSerdeFrom(String.class, 60_000L).deserializer(),
          Serdes.Long().deserializer());

      Instant t0 = Instant.parse("2026-10-15T10:00:00Z");
      in.pipeInput("LAB-A101", "C1", t0.plusSeconds(10));
      in.pipeInput("LAB-A101", "C2", t0.plusSeconds(25));
      in.pipeInput("LAB-A101", "C3", t0.plusSeconds(40));
      assertTrue(out.isEmpty()); <span class="tok-comment">// Suppress giữ lại: 0 cảnh báo sớm khi cửa sổ [10:00..10:01) chưa đóng</span>

      in.pipeInput("LAB-A101", "C4", t0.plusSeconds(80)); <span class="tok-comment">// Stream Time = 10:01:20 (&lt; mốc đóng 10:01:30)</span>
      in.pipeInput("LAB-A101", "C5-late-20s", t0.plusSeconds(50)); <span class="tok-comment">// Trễ 20s, còn trong 30s grace -&gt; count=4</span>
      assertTrue(out.isEmpty()); <span class="tok-comment">// Vẫn giữ trong đệm cho tới khi Stream Time vượt windowEnd + grace (10:01:30)</span>

      in.pipeInput("LAB-A101", "HB", t0.plusSeconds(91)); <span class="tok-comment">// Nhịp tim đẩy Stream Time lên 10:01:31 -&gt; xả ĐÚNG 1 lần!</span>
      List&lt;KeyValue&lt;Windowed&lt;String&gt;, Long&gt;&gt; alerts = out.readKeyValuesToList();
      assertEquals(1, alerts.size());
      assertEquals("LAB-A101", alerts.get(0).key.key());
      assertEquals(4L, alerts.get(0).value);

      in.pipeInput("LAB-A101", "C6-too-late", t0.plusSeconds(45)); <span class="tok-comment">// Quá grace -&gt; bị loại (xem dropped-records-total)</span>
      assertTrue(out.isEmpty());
    }
  }
}</code></pre>
</details>

<details><summary><strong>Khung: topology, ksqlDB và Flink SQL, side output của Flink, DDL, có TODO</strong></summary>
<p>Các khung này cần cụm Kafka ở máy bạn và gói client đã cài, nên không chạy khi soạn bài. Mỗi <code>TODO</code> là một quyết định bạn đã đưa ra ở phần mô phỏng.</p>
<p>Flink SQL bỏ bản ghi tới sau watermark, nên muốn giữ bản ghi muộn phải dùng DataStream API. Nhật ký thay đổi giữ tất cả (<code>delete</code>, không giới hạn thời gian), chỉ topic bản chụp mới dùng compact.</p>
<pre><code class="language-java"><span class="tok-comment">// 1) streams/RoomUsageTopology.java</span>
public final class RoomUsageTopology {

  <span class="tok-comment">// TODO 1: cấu hình: mức bảo đảm, bản sao dự phòng, thư mục trạng thái, và thời gian phép join chờ</span>
  public static Properties settings() {
    throw new UnsupportedOperationException("TODO");
  }

  public static Topology build() {
    StreamsBuilder builder = new StreamsBuilder();
    <span class="tok-comment">// TODO 2: đọc labflow.checkins.by-room, gom theo key</span>
    <span class="tok-comment">// TODO 3: cửa sổ 1 phút, ân hạn 30 giây, rồi đếm</span>
    <span class="tok-comment">// TODO 4: một kết quả khi cửa sổ đóng. Vì sao emitEarlyWhenFull() không biên dịch được ở đây?</span>
    <span class="tok-comment">// TODO 5: giữ số đếm từ 3 trở lên và ghi vào labflow.room.crowding.alerts</span>
    <span class="tok-comment">// TODO 6, làm sau: đọc labflow.checkins.events, đổi key sang roomId, repartition về 4, join bảng phòng và bảng thiết bị</span>
    throw new UnsupportedOperationException("TODO");
  }
}</code></pre>

<pre><code class="language-sql"><span class="tok-comment">-- 3) streams/room-usage.sql (ksqlDB, rồi Flink SQL)</span>
<span class="tok-comment">-- [ksqlDB] TODO 1: cấu hình offset nào phải đặt TRƯỚC khi tạo bảng?</span>
<span class="tok-comment">-- TODO 2: CREATE TABLE room_usage_1m: cửa sổ tumbling 1 phút, ân hạn 30 giây, đếm theo room_id, chỉ lấy kết quả cuối</span>
<span class="tok-comment">-- TODO 3: câu pull query của dashboard. Kiểm room_id ở đâu khi không có tham số bind?</span>

<span class="tok-comment">-- [Flink SQL] TODO 4: parallelism, chu kỳ checkpoint và idle timeout của nguồn</span>
CREATE TABLE iot_vibration (
  room_id STRING,
  rms DOUBLE,
  event_ts TIMESTAMP(3)
  <span class="tok-comment">-- TODO 5: watermark chịu được độ trễ mạng thường</span>
) WITH (
  'connector' = 'kafka',
  'topic' = 'labflow.iot.vibration'
  <span class="tok-comment">-- TODO 6: máy chủ, group, vị trí bắt đầu và định dạng</span>
);
<span class="tok-comment">-- TODO 7: đếm theo phòng và theo phút bằng TUMBLE(...)</span></code></pre>

<pre><code class="language-java"><span class="tok-comment">// 4) streams/IotSideOutputJob.java</span>
public final class IotSideOutputJob {

  static final OutputTag&lt;IotEvent&gt; LATE = new OutputTag&lt;IotEvent&gt;("late-iot-events") {};

  static void build(StreamExecutionEnvironment env, KafkaSource&lt;IotEvent&gt; source, Sink&lt;IotEvent&gt; lateSink) {
    <span class="tok-comment">// TODO 1: chiến lược watermark chịu được trễ thường và bỏ qua subtask rảnh</span>
    <span class="tok-comment">// TODO 2: 4 partition, 12 slot: sau nguồn thì chia việc bằng cách nào?</span>
    <span class="tok-comment">// TODO 3: key theo phòng, cửa sổ 1 phút theo event time, đưa bản ghi muộn vào LATE</span>
    <span class="tok-comment">// TODO 4: ghi luồng LATE ra lateSink</span>
    throw new UnsupportedOperationException("TODO");
  }
}</code></pre>

<pre><code class="language-sql"><span class="tok-comment">-- 5) db/milestone-8-occ-events.sql (PostgreSQL 14+)</span>
CREATE TABLE domain_events (
  seq BIGSERIAL PRIMARY KEY,
  aggregate_id TEXT NOT NULL,
  version INT NOT NULL CHECK (version &gt; 0),
  event_type TEXT NOT NULL,
  delta_vnd INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  <span class="tok-comment">-- TODO 1: một luật khiến không thể tiêu hai lần</span>
);
<span class="tok-comment">-- TODO 2: outbox_events, ghi trong cùng transaction</span>
<span class="tok-comment">-- TODO 3: câu truy vấn dựng lại một ví. Nó có dùng index không? Kiểm bằng EXPLAIN</span></code></pre>
</details>

<p><strong>Dựng lại từ offset 0.</strong> Dừng mọi instance trước, xem kết quả chạy thử, rồi mới bỏ <code>--dry-run</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># Dựng lại ứng dụng Kafka Streams thật từ offset 0 (container Apache Kafka 4.4.0 dựng ở Bài 0.2)</span>
<span class="tok-comment"># Bước 1: Dừng TẤT CẢ instance đang chạy của application.id=labflow-room-usage trước!</span>
<span class="tok-comment"># Bước 2: Chạy thử (--dry-run), sau đó bỏ --dry-run để reset offset đầu vào &amp; xoá topic nội bộ:</span>
docker exec -it kafka /opt/kafka/bin/kafka-streams-application-reset.sh &#92;
  --application-id labflow-room-usage &#92;
  --bootstrap-server kafka:29092 &#92;
  --input-topics labflow.checkins.events &#92;
  --to-earliest &#92;
  --dry-run
<span class="tok-comment"># Bước 3: Xoá thư mục RocksDB state.dir cục bộ trên từng máy (hoặc gọi KafkaStreams#cleanUp()) trước khi bật lại:</span>
rm -rf /var/lib/kafka-streams/labflow-room-usage</code></pre>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Sửa một cấu hình rồi dừng. Nhiều lỗi nấp sau lỗi khác, nên hãy chạy bộ chấm sau mỗi lần sửa.</li>
  <li>Dùng <code>map()</code> khi chỉ đổi value. Kafka Streams sẽ repartition thừa.</li>
  <li>Join hai topic khác số partition. Ứng dụng không khởi động được.</li>
  <li>Quên nhịp tim. Cửa sổ đang bị giữ lại sẽ không xả cho tới khi có sự kiện mới hơn.</li>
  <li>Đặt cùng một chính sách dọn cho nhật ký sự kiện và topic bản chụp.</li>
</ul>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Kiểm đủ cả bốn biến thể lỗi Mốc 8:</strong> chạy <code>tests/stream-cqrs-check.ts</code> với <code>MUTATION=M1_DROP_PG_OCC</code>, <code>MUTATION=M3_COMPACT_DELTA_LOG</code> và <code>MUTATION=M4_SIDE_EFFECT_REPLAY</code> — kiểm chứng mỗi biến thể chỉ đánh rớt đúng mục tiêu của nó (<code>5/6</code>) trong khi 5 kiểm tra còn lại vẫn xanh.</li>
  <li><strong>Thử thách 2 — Thêm cửa sổ Session gộp phiên vào Mốc 8:</strong> mở rộng <code>tests/stream-cqrs-check.ts</code> thêm kiểm tra #7 tính cửa sổ Session (khoảng trống không hoạt động 30 giây) trên lượt bấm cổng LabFlow, chứng minh một bản ghi đến trễ rơi đúng giữa hai phiên sẽ tự gộp thành một phiên duy nhất (<code>sessionMerges=1</code>).</li>
  <li><strong>Thử thách 3 — Middleware Read-Your-Own-Writes cho Node.js:</strong> viết một middleware Express/TypeScript đọc header <code>X-Min-Offset</code> do API ghi trả về và chờ cột <code>last_applied_offset</code> trên Read Model CQRS đuổi kịp (có timeout 2 giây) trước khi trả <code>200 OK</code>, triệt sạch lỗi <code>404 STALE_READ</code> ngay sau khi sinh viên vừa đặt phòng.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs</code> và ghi lại các chỉ số lỗi minh hoạ nền <code>0/4 kiểm tra ĐẠT</code> trên cả bốn trạm.</li>
    <li>Chỉ sửa bốn hàm <code>TODO</code> trong <code>chay/kafka-8-5-lab/01-khoi-dau-lab-8.mjs</code> từng trạm một (chú ý ba cái bẫy "bóc vỏ hành" ở Trạm 1, Trạm 2 và Trạm 3!) cho tới khi cả bốn trạm báo xanh (<code>4/4 kiểm tra ĐẠT</code>, <code>8.0/8.0</code>).</li>
    <li>Viết xong <code>tests/stream-cqrs-check.ts</code> rồi chạy trên <strong>Node 22.18+</strong> (bản Node 22 cũ hơn thêm <code>--experimental-strip-types</code>; cần PostgreSQL 14 + <code>cong-cu/pg-tam.mjs</code> từ <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>) ở đủ ba chế độ: mặc định (<code>safe</code>), <code>MODE=unsafe</code> và <code>MUTATION=M2_NO_GRACE_AND_SUPPRESS</code>. Lưu trọn cả ba output vào tệp <code>docs/milestone-8-proof.txt</code> trong repo dự án của bạn.</li>
    <li>Thêm bài test <code>RoomUsageTopologyTest.java</code> (dùng <code>kafka-streams-test-utils</code> 4.4.0 — không cần broker) vào module Java/Spring rồi chạy <code>mvn test</code> để tự tay kiểm chứng cửa sổ Tumbling + 30s Grace + <code>Suppressed.untilWindowCloses</code> + nhịp tim xả cửa sổ thật; sau đó chạy thử <code>kafka-streams-application-reset.sh --dry-run</code> vào container Kafka 4.4.0 dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>.</li>
    <li>Commit Topology cửa sổ thời gian, test <code>TopologyTestDriver</code>, DDL khoá lạc quan PostgreSQL (<code>db/milestone-8-occ-events.sql</code>) và nhật ký bằng chứng, rồi gắn tag <code>milestone-8</code> trước khi sang <a href="/courses/kafka/learn?lessonSlug=kafka-8-6-quiz">Bài kiểm tra 8.6</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Chương 9 (Vận hành Kafka trên production)</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-khoi-dau-lab-8.mjs</code> in <code>4/4 kiểm tra ĐẠT (8.0/8.0)</code>, <code>tests/stream-cqrs-check.ts</code> in <code>6/6 ĐẠT</code> (safe), <code>0/6</code> (unsafe) và <code>5/6</code> (<code>MUTATION=M2_NO_GRACE_AND_SUPPRESS</code>), test <code>TopologyTestDriver</code> chạy xanh và repo dự án của bạn đã gắn tag <code>milestone-8</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">KStream vs KTable (Luồng sự kiện vs Bảng trạng thái)</span><span class="v">Dòng sự kiện bất biến chỉ ghi thêm (<code>INSERT</code>) đối chiếu với bảng nhật ký trạng thái mới nhất theo key (<code>UPSERT</code> + tombstone <code>DELETE</code>).</span></div>
  <div class="kv"><span class="k">RocksDB State Store &amp; Standby Replica (Kho trạng thái &amp; Bản sao ấm)</span><span class="v">Kho đĩa nhúng cục bộ giữ tổng hợp có trạng thái, sao lưu bằng topic changelog nén và bản sao ấm để chuyển dự phòng nhanh.</span></div>
  <div class="kv"><span class="k">Event Time &amp; Grace Period (Giờ sự kiện &amp; Thời gian ân hạn)</span><span class="v">Xếp cửa sổ theo thời điểm sự kiện thật sự xảy ra, chờ thêm một khoảng ân hạn sau khi đóng cửa sổ để đón bản ghi về trễ.</span></div>
  <div class="kv"><span class="k"><code>Suppressed.untilWindowCloses</code> (Nén phát tới khi đóng cửa sổ)</span><span class="v">Toán tử Kafka Streams giữ các cập nhật trung gian trong bộ đệm (buộc dùng <code>StrictBufferConfig</code>) để chỉ phát cảnh báo một lần sau khi Stream Time vượt mốc <code>windowEnd + grace</code>.</span></div>
  <div class="kv"><span class="k">Co-partitioning &amp; <code>GlobalKTable</code> (Đồng phân vùng &amp; Bảng toàn cục)</span><span class="v">Điều kiện cùng số partition (kiểm ngay lúc start bằng <code>TopologyException</code>) và cùng partitioner/key (tránh trượt thầm) để join <code>KStream–KTable</code>, đối lập với nhân bản danh mục nhỏ tới mọi instance không cần repartition.</span></div>
  <div class="kv"><span class="k">Push Query vs Pull Query (Truy vấn đẩy vs kéo trên ksqlDB)</span><span class="v">Truy vấn đẩy luồng kết quả liên tục vô hạn (<code>SELECT ... EMIT CHANGES</code>) khác với tra cứu điểm O(1) tại một thời điểm trên bảng vật hoá (còn <code>EMIT FINAL</code> là cấu hình của bảng CTAS cửa sổ bền vững để chỉ phát khi cửa sổ đóng).</span></div>
  <div class="kv"><span class="k">Watermark &amp; Side Output (Mốc nước &amp; Lối rẽ phụ của Flink)</span><span class="v">Mốc báo tiến độ hoàn tất theo Event Time, trong khi DataStream API của Flink hứng các bản ghi quá trễ sang nhánh phụ thay vì đánh rơi im lặng.</span></div>
  <div class="kv"><span class="k">Per-Entity OCC &amp; Blue/Green Rebuild (Khoá lạc quan thực thể &amp; Dựng lại không gián đoạn)</span><span class="v">Khoá <code>UNIQUE(aggregate_id, version)</code> trong PostgreSQL trước Kafka, đi cùng việc dựng lại Read Model CQRS thuần trên nhóm consumer mới không downtime.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kafka Streams chạy nhúng ngay trong dịch vụ JVM với RocksDB State Store, changelog nén, bản sao ấm (standby replica) và <code>exactly_once_v2</code> — khớp số luồng với số partition, ưu tiên <code>mapValues()</code> thay vì <code>map()</code>, kiểm thử cục bộ bằng <code>TopologyTestDriver</code> và dùng <code>kafka-streams-application-reset.sh</code> khi cần dựng lại sạch.</li>
  <li>Thống kê thời gian thực chính xác đòi hỏi cửa sổ Tumbling theo Event Time kèm Grace Period tường minh, <code>Suppressed.untilWindowCloses</code> (dùng <code>StrictBufferConfig</code> + <code>WindowedSerdes</code> + nhịp tim vào từng partition), join <code>KStream–KTable</code> đồng phân vùng (cùng số partition LẪN partitioner + <code>max.task.idle.ms</code>) và <code>GlobalKTable</code> cho danh mục nhỏ.</li>
  <li>Dùng ksqlDB khi cần SQL nhanh thuần Kafka (nhớ <code>auto.offset.reset=earliest</code> và Pull Query có kiểm/allowlist đầu vào ở lớp API, tài khoản quyền tối thiểu sau cổng nội bộ <code>8088</code>), và chỉ chuyển sang Apache Flink khi cần mở rộng xử lý phía sau vượt trần partition (qua <code>rebalance()</code>/<code>keyBy()</code> + <code>table.exec.source.idle-timeout</code>), trạng thái cực lớn hoặc Side Output ở DataStream API.</li>
  <li>Với Event Sourcing &amp; CQRS, giữ nhật ký delta ở <code>cleanup.policy=delete</code> + <code>retention.ms=-1</code>, chỉ dành <code>compact</code> cho snapshot/bảng trạng thái, dựng lại projection bằng nhóm Blue/Green thuần (0 gửi email lặp) và chặn đua ghi phía Write Side bằng PostgreSQL <code>UNIQUE(aggregate_id, version)</code> + Outbox.</li>
  <li>Chạy kiểm định đầu-cuối trên PostgreSQL 14 thật và tệp đĩa thật — kết hợp mutation testing và unit test <code>TopologyTestDriver</code> — giúp phát hiện ngay các lỗi mất trạng thái, âm ví và spam cảnh báo trước khi lên production.</li>
  <li>Hoàn tất gắn tag <code>milestone-8</code>, LabFlow đã biến dòng sự kiện CDC thành thống kê cửa sổ thời gian và mô hình đọc CQRS nhất quán — sẵn sàng bước sang giám sát, bảo mật và mở rộng production ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Chương 9</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka Streams</span><span class="lc-sub">Tài liệu gốc về KStream/KTable, Topology, RocksDB State Store, TimeWindows, Suppressed, đồng phân vùng và exactly_once_v2.</span></span>
</a>
<a class="link-card" href="https://docs.ksqldb.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức ksqlDB</span><span class="lc-sub">Hướng dẫn viết truy vấn SQL bền vững trên luồng, phân biệt Push vs Pull Query, cửa sổ thời gian và cấu hình bảo mật.</span></span>
</a>
<a class="link-card" href="https://flink.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Flink</span><span class="lc-sub">Tài liệu gốc về Watermark theo Event Time, Side Output, Checkpoint Chandy-Lamport, Savepoint và Flink SQL Window TVF.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/eaaDev/EventSourcing.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Event Sourcing — Martin Fowler</span><span class="lc-sub">Bài viết kinh điển giải thích dựng lại trạng thái tất định từ nhật ký sự kiện, snapshot và cách ly cổng ngoài khi phát lại.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cấu hình Broker &amp; Topic Apache Kafka 4.x</span><span class="lc-sub">Bảng cấu hình chính thức cho cleanup.policy, retention.ms=-1, compaction và giao dịch Kafka.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Tự động khởi động lại Kafka consumer bị kẹt</span><span class="lc-sub">Kinh nghiệm production chứng minh kiểm tra sống phải đo tiến triển committed offset/lag thay vì chỉ kiểm kết nối tới broker.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.6 — Chapter 8 quiz|||8.6 — Kiểm tra Chương 8",
      slug: "kafka-8-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 8 về Kafka Streams (KStream vs KTable, Topology/Repartition, mapValues vs map, RocksDB State Store, Changelog, num.standby.replicas và exactly_once_v2), cửa sổ thời gian và join (Event Time, Stream Time, Grace Period, Tumbling/Hopping/Session, suppress(), đồng phân vùng KStream–KTable, GlobalKTable và max.task.idle.ms), SQL trên luồng với ksqlDB (auto.offset.reset, Push vs Pull Query, cổng 8088) và Apache Flink (Task Slots vượt trần partition, Watermark + Side Output, Checkpoint, cổng 8081), Event Sourcing và CQRS trên Kafka (retention.ms=-1 vs bẫy compact, dựng KTable Read Model + Blue/Green rebuild không side effect, kiến trúc lai PostgreSQL OCC UNIQUE(aggregate_id, version) + Outbox) và kiểm định Mốc dự án 8.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.6 · Quiz</span>
<h2>Check whether Kafka Streams, windowing &amp; joins, ksqlDB/Flink, and Event Sourcing/CQRS on Kafka truly clicked</h2>
<p class="lead">Eight real-world architecture-review, stream-debugging, and production-triage scenarios following the exact order of Chapter 8 (Lessons 8.1 through 8.5). Answer from memory in 12 minutes without opening your notes &mdash; every missed question pinpoints a Kafka Streams, Event-Time windowing, ksqlDB/Flink right-sizing, or Event Sourcing/OCC habit to tighten before production operations in Chapter 9.</p>

<div class="callout ok">
  <p><strong>Target: 7/8.</strong> Two reflexes separate reliable stream pipelines from silent data corruption:</p>
  <ul>
    <li><strong>Stateful streams live and die by keys, clocks, and durable state:</strong> preserve keys with <code>mapValues()</code>, mount RocksDB <code>state.dir</code> on persistent storage with compacted changelogs + <code>num.standby.replicas=1</code> + <code>exactly_once_v2</code>, use Event-Time windows with explicit Grace Periods and <code>suppress()</code>, and satisfy full co-partitioning (or <code>GlobalKTable</code>) on joins.</li>
    <li><strong>Respect engine and Kafka limits:</strong> skip Apache Flink on a 6 GB VPS at 20 ev/s, never enable <code>cleanup.policy=compact</code> on an Event Sourcing delta log, and never use raw Kafka as a complete Event Store when you need per-entity Optimistic Concurrency Control (<code>UNIQUE(aggregate_id, version)</code> in PostgreSQL + Outbox).</li>
  </ul>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>8.1 &mdash; <code>KStream</code> vs <code>KTable</code> vs <code>GlobalKTable</code>:</strong> <code>KStream</code> is an append-only event log (<code>INSERT</code>-only), while <code>KTable</code> stores the latest value per key (<code>UPSERT</code>, deletes on Tombstone <code>value=null</code>, ignores <code>key=null</code>) and requires <code>cleanup.policy=compact</code> on its source topic.</li>
  <li><strong>8.1 &mdash; Topology, Repartition &amp; Parallelism:</strong> Changing keys before a stateful step splits the Topology into 2 Sub-topologies linked by an internal Repartition Topic, so use <code>mapValues()</code> instead of <code>map()</code> when keys do not change. Total useful <code>StreamThread</code>s are capped by <strong>total Stream Tasks across all Sub-topologies</strong> (at most 4 active threads for a 1-Sub-topology 4-partition app, or 8&ndash;12 tasks once repartitioning and another source add Sub-topologies).</li>
  <li><strong>8.1 &mdash; Crash-safe State Stores &amp; EOS scope:</strong> Put RocksDB <code>state.dir</code> on a persistent volume (never <code>/tmp</code>) backed by a compacted <code>-changelog</code> topic, and set <code>num.standby.replicas=1</code> so failover stays warm and only catches up a small recent changelog delta. Enable <code>processing.guarantee=exactly_once_v2</code> for Kafka-to-Kafka atomicity (external SMTP/DB calls still need idempotency/Outbox), and remember Apache Kafka Streams is a JVM library, not a Node.js runtime.</li>
  <li><strong>8.2 &mdash; Event Time, Grace Period &amp; Window Types:</strong> Separate Event Time, Stream Time, and Processing Time, and always configure an explicit Grace Period (<code>TimeWindows.ofSizeAndGrace(...)</code>) instead of zero grace. Use non-overlapping <strong>Tumbling</strong> windows for exact per-minute totals &mdash; never sum across overlapping <strong>Hopping</strong> windows (e.g., 60s/30s counts each on-time booking twice: 8 bookings become 16), and reserve <strong>Session</strong> windows for inactivity gaps.</li>
  <li><strong>8.2 &mdash; <code>suppress()</code> &amp; Idle Partitions:</strong> Prevent alert storms with <code>Suppressed.untilWindowCloses(BufferConfig.maxBytes(n).shutDownWhenFull())</code> (note <code>.shutDownWhenFull()</code> is required to compile a <code>StrictBufferConfig</code>, and hitting the cap performs a controlled shutdown rather than dropping records, so size RAM carefully). Remember Stream Time only advances when a new record arrives on that partition, so quiet partitions need heartbeat ticks or wait for the next event.</li>
  <li><strong>8.2 &mdash; Joins &amp; Future-Timestamp Defense:</strong> A <code>KStream&ndash;KTable</code> join requires full co-partitioning &mdash; both matching partition counts (mismatch like <code>4p &times; 6p</code> fails at startup with <code>TopologyException</code>) AND matching key serializer/partitioner (otherwise <code>4p &times; 4p</code> starts silently and drops valid records). Use <code>GlobalKTable</code> for small foreign-key catalogs (0 repartition), remember <code>max.task.idle.ms</code> (default <code>0</code>) only waits up to that ms limit for an empty partition (still bootstrap the table or use <code>leftJoin</code>), and clamp future timestamps at both the API boundary and <code>TimestampExtractor</code>.</li>
  <li><strong>8.3 &mdash; ksqlDB Queries &amp; Security:</strong> ksqlDB runs on Kafka Streams and defaults to <code>auto.offset.reset=latest</code> (set <code>earliest</code> before <code>CREATE TABLE ... AS SELECT</code> to include backlog). Distinguish streaming <strong>Push Queries</strong> (<code>EMIT CHANGES</code>, open connection), windowed persistent-query final output (<code>CREATE TABLE ... AS SELECT ... EMIT FINAL</code>), and synchronous <strong>Pull Queries</strong> (no <code>EMIT</code>, safe for Node.js HTTP endpoints, strictly allowlist-validated with regex <code>^LAB-[A-Z0-9]+$</code> before building the ksqlDB query string, or served via a PostgreSQL/Redis sink with real parameterized queries on PostgreSQL / key lookups on Redis), and lock REST port <code>8088</code> behind private auth.</li>
  <li><strong>8.3 &mdash; When Apache Flink is Worth It:</strong> Pick Flink only when workload scale truly needs its four strengths &mdash; Task Slots decoupled from Kafka partition count, Event-Time Watermarks + Side Outputs (<code>0</code> silent drops) + <code>table.exec.source.idle-timeout</code>, durable barrier-based distributed Checkpoints (Chandy-Lamport snapshots) on object storage, and unified multi-source/multi-sink connectors. Lock port <code>8081</code> behind private auth/proxy with <code>web.submit.enable: false</code> (Application Mode is a deployment option, not an RCE patch), and avoid over-engineering a heavy cluster on a 6 GB VPS for 20 ev/s traffic.</li>
  <li><strong>8.4 &mdash; Event Sourcing Retention &amp; CQRS Projections:</strong> Configure Event Sourcing delta logs with <code>cleanup.policy=delete</code> + <code>retention.ms=-1</code> + <code>retention.bytes=-1</code>, using <code>cleanup.policy=compact</code> ONLY for full-state Snapshot topics. Handle CQRS lag via Read-Your-Own-Writes (wait until <code>committedOffset &gt; writtenOffset</code>, e.g., <code>waitForCommitted = 10</code> for offset <code>9</code>), rebuild zero-downtime via Blue/Green groups (<code>v1 &rarr; v2</code>), and ban external side effects (emails/webhooks) inside replayable projections (full patterns coming in <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Software Architecture 9.4</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-5-event-sourcing">9.5</a>).</li>
  <li><strong>8.4&ndash;8.5 &mdash; Why Raw Kafka is NOT a Complete Event Store:</strong> Kafka lacks per-entity Optimistic Concurrency Control (<code>expectedVersion</code>), cannot read one entity's history in O(1) without scanning its partition, cannot scale to millions of per-entity topics, and breaks replay order on partition expansion. Combine PostgreSQL <code>UNIQUE(aggregate_id, version)</code> (<code>SQLSTATE 23505</code>) + Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) &rarr; Debezium CDC &rarr; Kafka &rarr; Read Models, and validate Milestone 8 on real PostgreSQL 14 + disk checkpoints with mutation tests like <code>M2_NO_GRACE_AND_SUPPRESS</code>.</li>
</ul>

<h3>Four Chapter 8 traps at a glance</h3>
<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Topic cleanup</span>
    <span class="lz-v"><code>KTable</code> source (<code>labflow.room-status</code>) needs <code>compact</code> so quiet rooms do not expire; Event Sourcing delta log (<code>wallet:SV-101</code>) needs <code>delete</code> + <code>retention.ms=-1</code> so compaction never erases intermediate deposits/holds.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Co-partitioning</span>
    <span class="lz-v"><code>4p &times; 6p</code> fails immediately at startup with <code>TopologyException</code>; <code>4p &times; 4p</code> with two different key hash/partitioners starts cleanly yet silently drops <code>innerJoin</code> matches.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Query &amp; Engine</span>
    <span class="lz-v">Express HTTP endpoints need ksqlDB <strong>Pull Query</strong> (no <code>EMIT</code>), never Push Query (<code>EMIT CHANGES</code>, hangs until HTTP 524); skip Flink at 20 ev/s on a 6 GB VPS and lock Flink port <code>8081</code> with private auth + <code>web.submit.enable: false</code>.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Event Store OCC</span>
    <span class="lz-v">Two concurrent <code>150,000 VND</code> holds on a <code>200,000 VND</code> wallet both append to raw Kafka (<code>-100,000 VND</code>) despite <code>enable.idempotence=true</code>; PostgreSQL <code>UNIQUE(aggregate_id, version)</code> blocks the second with <code>SQLSTATE 23505</code>.</span>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap &mdash; Two Chapter 8 shortcuts that look tidy on slides and silently corrupt production state.</strong></p>
  <p><strong>1. Mixing up <code>compact</code> and <code>delete</code>:</strong> Leaving default 7-day <code>delete</code> on a <code>KTable</code> source topic wipes metadata of quiet rooms like <code>LAB-A101</code> after a week. Conversely, enabling <code>cleanup.policy=compact</code> on an Event Sourcing delta topic deletes intermediate top-up and hold events, so replaying <code>wallet:SV-101</code> produces <code>-100,000 VND</code> instead of <code>+200,000 VND</code>.</p>
  <p><strong>2. Treating raw Kafka as an Event Store:</strong> Neither <code>enable.idempotence=true</code> nor Kafka Transactions checks an entity's <code>expectedVersion</code> across two concurrent HTTP requests. Enforce per-entity Optimistic Concurrency Control in PostgreSQL (<code>UNIQUE(aggregate_id, version)</code>) and publish via Transactional Outbox / Debezium CDC.</p>
</div>

<h3>Chapter 8 recap map</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 8.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Kafka Streams Basics</a></span>
    <span class="lz-d">Embedded JVM library, <code>KStream</code> vs <code>KTable</code> vs <code>GlobalKTable</code>, Topology/Sub-topology &amp; Repartition, <code>mapValues()</code> vs <code>map()</code>, <code>StreamThread &le; total Stream Tasks</code>, RocksDB <code>state.dir</code> + compacted changelog + <code>num.standby.replicas=1</code> + <code>exactly_once_v2</code> (Q1&ndash;Q2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 8.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Windows, Aggregations &amp; Joins</a></span>
    <span class="lz-d">Event Time / Stream Time / Grace Period, Tumbling vs Hopping vs Session vs Sliding, <code>suppress(untilWindowCloses(...shutDownWhenFull()))</code> + idle-partition trap, co-partitioned <code>KStream&ndash;KTable</code> (<code>4p &times; 4p</code> + same partitioner) + <code>max.task.idle.ms</code>, <code>GlobalKTable</code>, and Future-Timestamp defense (Q3&ndash;Q4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 8.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">ksqlDB &amp; Apache Flink at a Glance</a></span>
    <span class="lz-d">ksqlDB <code>auto.offset.reset=earliest</code>, Push Query (<code>EMIT CHANGES</code>) vs windowed persistent <code>EMIT FINAL</code> vs Pull Query, port 8088 hardening; Flink decoupled Task Slots, Watermarks + Side Output, distributed barrier Checkpoints, port 8081 + <code>web.submit.enable: false</code>, and right-sizing (Q5&ndash;Q6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 8.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Event Sourcing &amp; CQRS on Kafka</a></span>
    <span class="lz-d"><code>retention.ms=-1</code> for Event Logs vs <code>compact</code> ONLY for Snapshots, <code>KTable</code> Read Models + Read-Your-Own-Writes (<code>committedOffset &gt; writtenOffset</code>) + Blue/Green zero-side-effect rebuilds, and Hybrid PostgreSQL <code>UNIQUE(aggregate_id, version)</code> + Outbox (Q7&ndash;Q8).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 8.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-8-5-lab">Lab 8 &amp; Milestone 8</a></span>
    <span class="lz-d">Four-station stream-pipeline audit (Ticket LF-801) + real PostgreSQL 14 OCC &amp; disk State Store/Checkpoint Milestone 8 verification with <code>M2_NO_GRACE_AND_SUPPRESS</code> mutation checks before entering production operations in <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a> (Q8).</span>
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
      <td>You can design crash-safe Kafka Streams topologies, reason accurately about Event-Time windows and co-partitioned joins, pick wisely between Kafka Streams, ksqlDB, and Apache Flink, and pair PostgreSQL OCC + Outbox with Kafka for Event Sourcing and CQRS.</td>
      <td>Move straight to <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1 &mdash; Monitoring: Consumer Lag, Throughput &amp; Under-Replicated Partitions</a>.</td>
    </tr>
    <tr>
      <td><strong>5&ndash;6 / 8</strong></td>
      <td>Your core stream-processing mental model is solid, but one or two sharp production traps (<code>map()</code> vs <code>mapValues()</code>, <code>suppress()</code> idle partitions, ksqlDB <code>latest</code> vs <code>earliest</code>, Flink Task Slots vs Kafka partitions, or <code>compact</code> on Event Logs vs PostgreSQL OCC) need reinforcing.</td>
      <td>Read the explanation for every missed question carefully, revisit the matching Chapter 8 lesson above, and retake once.</td>
    </tr>
    <tr>
      <td><strong>0&ndash;4 / 8</strong></td>
      <td>Key stream-processing and state-consistency invariants have not clicked yet &mdash; Chapter 9 (production monitoring, security, scaling) and Chapter 11 (the multi-service event-driven capstone) build directly on them.</td>
      <td>Re-run the 4-station starter and real PostgreSQL 14 Milestone 8 suite in <a href="/courses/kafka/learn?lessonSlug=kafka-8-5-lab">Lab 8</a> and review Lessons 8.1&ndash;8.4 before starting Chapter 9.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">🌊</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation &mdash; Kafka Streams</span><span class="lc-sub">Authoritative reference for KStream, KTable, GlobalKTable, Topologies, RocksDB State Stores, Windowing, Joins, Suppress, Standby Replicas, and exactly_once_v2.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation &mdash; Topic &amp; Broker Configs</span><span class="lc-sub">Complete configuration reference for cleanup.policy=delete|compact, retention.ms=-1, log compaction tombstones, and consumer/producer defaults in Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://docs.ksqldb.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">ksqlDB Official Documentation</span><span class="lc-sub">Reference for Streaming SQL DDL/DML, Persistent Queries (CREATE TABLE AS SELECT with EMIT CHANGES/FINAL), Push vs Pull Queries, Windowing, and REST API security.</span></span>
</a>
<a class="link-card" href="https://flink.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🐿️</span>
  <span class="lc-body"><span class="lc-title">Apache Flink Official Documentation</span><span class="lc-sub">Architecture guide for JobManager/TaskManager slots, Event-Time Watermarks, Side Outputs, distributed barrier Checkpoints/Savepoints, and Flink SQL Window TVFs.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/eaaDev/EventSourcing.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler &mdash; Event Sourcing</span><span class="lc-sub">Foundational explanation of rebuilding state deterministically from an immutable event log, snapshotting, and isolating external gateways during replay.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) &mdash; Intelligent, Automatic Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Why liveness checks based only on broker connectivity miss wedged stream/consumer apps, and why committed-offset progress monitoring is essential.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.6 · Kiểm tra</span>
<h2>Kiểm tra xem Kafka Streams, cửa sổ thời gian &amp; join, ksqlDB/Flink và Event Sourcing/CQRS trên Kafka đã thực sự ngấm chưa</h2>
<p class="lead">Tám câu hỏi tình huống duyệt kiến trúc, gỡ lỗi luồng sự kiện và ứng phó sự cố production (môi trường thật) bám sát đúng thứ tự các bài Chương 8 (Bài 8.1 đến Bài 8.5). Hãy tự làm bằng trí nhớ trong 12 phút mà không mở lại ghi chú &mdash; mỗi câu làm sai sẽ chỉ đúng một thói quen về Kafka Streams, cửa sổ Event Time, chọn đúng ksqlDB/Flink hay ranh giới Event Sourcing/khoá lạc quan cần gia cố trước khi bước sang vận hành production ở Chương 9.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: 7/8 câu.</strong> Hai phản xạ phân biệt đường ống xử lý luồng chạy vững với những sự cố lệch dữ liệu âm thầm:</p>
  <ul>
    <li><strong>Xử lý luồng có trạng thái sống chết nhờ khoá, đồng hồ và trạng thái bền vững:</strong> giữ khoá sạch bằng <code>mapValues()</code>, đặt RocksDB <code>state.dir</code> trên ổ bền vững kèm changelog <code>compact</code> + <code>num.standby.replicas=1</code> + <code>exactly_once_v2</code>, tính cửa sổ theo Event Time có Grace Period tường minh kèm <code>suppress()</code>, và đáp ứng đủ đồng phân vùng (hoặc dùng <code>GlobalKTable</code>) khi join.</li>
    <li><strong>Tôn trọng giới hạn của động cơ và của chính Kafka:</strong> không dựng cụm Apache Flink trên VPS 6 GB cho tải 20 ev/s, tuyệt đối không bật <code>cleanup.policy=compact</code> lên nhật ký sự kiện delta của Event Sourcing, và không dùng Kafka trần thay cho Event Store hoàn chỉnh khi cần khoá lạc quan theo thực thể (<code>UNIQUE(aggregate_id, version)</code> trong PostgreSQL + Outbox).</li>
  </ul>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>8.1 &mdash; <code>KStream</code> vs <code>KTable</code> vs <code>GlobalKTable</code>:</strong> <code>KStream</code> là nhật ký sự kiện chỉ ghi nối (<code>INSERT</code>-only), còn <code>KTable</code> lưu giá trị mới nhất theo khoá (<code>UPSERT</code>, xoá khi gặp Tombstone <code>value=null</code>, bỏ qua <code>key=null</code>) và đòi hỏi topic nguồn bật <code>cleanup.policy=compact</code>.</li>
  <li><strong>8.1 &mdash; Topology, Repartition và độ song song:</strong> Đổi khoá trước phép toán có trạng thái sẽ tách Topology thành 2 Sub-topology nối qua Repartition Topic nội bộ, nên hãy dùng <code>mapValues()</code> thay vì <code>map()</code> khi không đổi khoá. Tổng số <code>StreamThread</code> hiệu dụng bị chặn bởi <strong>tổng số Stream Task qua mọi Sub-topology</strong> (tối đa 4 luồng cho app 1 Sub-topology đọc topic 4 partition, còn app nhiều Sub-topology có thể lên 8&ndash;12 task).</li>
  <li><strong>8.1 &mdash; State Store chịu lỗi sập và phạm vi EOS:</strong> Đặt RocksDB <code>state.dir</code> trên ổ bền vững (không dùng <code>/tmp</code>) kèm topic <code>-changelog</code> dạng <code>compact</code>, và đặt <code>num.standby.replicas=1</code> để failover ấm, chỉ cần bắt kịp phần chênh nhỏ của changelog. Bật <code>processing.guarantee=exactly_once_v2</code> cho tính nguyên tử Kafka&ndash;sang&ndash;Kafka (email SMTP/CSDL bên ngoài vẫn cần idempotent/Outbox), và nhớ Apache Kafka Streams là thư viện JVM, không phải thư viện Node.js.</li>
  <li><strong>8.2 &mdash; Event Time, Grace Period và các loại cửa sổ:</strong> Tách bạch Event Time, Stream Time và Processing Time, luôn đặt Grace Period tường minh (<code>TimeWindows.ofSizeAndGrace(...)</code>) thay vì bỏ ân hạn. Dùng cửa sổ <strong>Tumbling</strong> không chồng lấn để cộng tổng chuẩn theo phút &mdash; tuyệt đối không cộng dồn cửa sổ <strong>Hopping</strong> chồng lấn (vd 60s/30s đếm mỗi lượt đúng giờ 2 lần: 8 lượt thành 16), và dành <strong>Session</strong> cho khoảng lặng hoạt động.</li>
  <li><strong>8.2 &mdash; <code>suppress()</code> và bẫy partition vắng khách:</strong> Chặn bão cảnh báo bằng <code>Suppressed.untilWindowCloses(BufferConfig.maxBytes(n).shutDownWhenFull())</code> (bắt buộc có <code>.shutDownWhenFull()</code> để biên dịch thành <code>StrictBufferConfig</code>, và khi đầy bộ đệm thì app tắt có kiểm soát thay vì rớt tin, nên phải cấp đủ RAM). Nhớ Stream Time chỉ tiến khi có bản ghi mới vào đúng partition đó, nên partition vắng cần nhịp tim nhẹ hoặc chờ tin kế tiếp.</li>
  <li><strong>8.2 &mdash; Join luồng và phòng thủ mốc giờ tương lai:</strong> Phép join <code>KStream&ndash;KTable</code> đòi hỏi đồng phân vùng đủ hai vế &mdash; cùng số partition (lệch như <code>4p &times; 6p</code> làm app từ chối khởi động bằng <code>TopologyException</code>) VÀ cùng serializer/partitioner khoá (nếu không thì <code>4p &times; 4p</code> vẫn chạy nhưng âm thầm làm rớt bản ghi). Dùng <code>GlobalKTable</code> cho danh mục nhỏ tra khoá ngoại (0 repartition), nhớ <code>max.task.idle.ms</code> (mặc định <code>0</code>) chỉ là thời gian tối đa chờ partition rỗng nên không bảo đảm hết đua (vẫn cần nạp xong bảng hoặc <code>leftJoin</code>), và kẹp mốc giờ tương lai ở cả cửa API lẫn <code>TimestampExtractor</code>.</li>
  <li><strong>8.3 &mdash; Truy vấn ksqlDB và bảo mật:</strong> ksqlDB chạy trên Kafka Streams và mặc định <code>auto.offset.reset=latest</code> (phải đặt <code>earliest</code> trước <code>CREATE TABLE ... AS SELECT</code> nếu cần tính lịch sử). Phân biệt <strong>Push Query</strong> phát luồng liên tục (<code>EMIT CHANGES</code>, giữ mở kết nối), kiểu phát chốt cuối của truy vấn bền vững có cửa sổ (<code>CREATE TABLE ... AS SELECT ... EMIT FINAL</code>), và <strong>Pull Query</strong> đồng bộ (không <code>EMIT</code>, an toàn cho API HTTP Node.js, luôn kiểm allowlist chặt bằng regex <code>^LAB-[A-Z0-9]+$</code> trước khi ghép vào chuỗi truy vấn ksqlDB, hoặc đọc qua sink PostgreSQL/Redis với truy vấn tham số hoá thật trên PostgreSQL / tra khoá trên Redis), đồng thời khoá cổng REST <code>8088</code> sau mạng riêng có xác thực.</li>
  <li><strong>8.3 &mdash; Khi nào Apache Flink thật sự xứng đáng:</strong> Chỉ chọn Flink khi cỡ tải thật sự cần 4 thế mạnh của nó &mdash; Task Slots tách rời số partition Kafka, Event-Time Watermark + Side Output (<code>0</code> rơi im lặng) + <code>table.exec.source.idle-timeout</code>, Checkpoint chụp trạng thái phân tán bằng rào chắn (thuật toán Chandy-Lamport) lên kho đối tượng bền vững, và kết nối hợp nhất đa nguồn/đa đích. Khoá cổng <code>8081</code> sau mạng riêng + xác thực/proxy kèm <code>web.submit.enable: false</code> (Application Mode chỉ là lựa chọn triển khai, không vá RCE), và tránh chọn công nghệ nặng quá cỡ trên VPS 6 GB cho tải 20 ev/s.</li>
  <li><strong>8.4 &mdash; Lưu trữ Event Sourcing và CQRS Projection:</strong> Cấu hình nhật ký sự kiện delta bằng <code>cleanup.policy=delete</code> + <code>retention.ms=-1</code> + <code>retention.bytes=-1</code>, CHỈ dùng <code>cleanup.policy=compact</code> cho topic Snapshot chứa toàn trạng thái. Xử lý độ trễ CQRS bằng Read-Your-Own-Writes (chờ <code>committedOffset &gt; offsetGhi</code>, vd <code>waitForCommitted = 10</code> cho offset <code>9</code>), dựng lại không downtime bằng nhóm Blue/Green (<code>v1 &rarr; v2</code>), và cấm tuyệt đối đặt tác dụng phụ bên ngoài (email/webhook) trong projection có thể chạy lại (các mẫu bài bản sẽ học kỹ ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-4-cqrs">Software Architecture 9.4</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-5-event-sourcing">9.5</a>).</li>
  <li><strong>8.4&ndash;8.5 &mdash; Vì sao Kafka trần KHÔNG phải Event Store hoàn chỉnh:</strong> Kafka thiếu khoá lạc quan theo thực thể (<code>expectedVersion</code>), không đọc lịch sử một thực thể O(1) mà phải quét cả partition, không tạo nổi hàng triệu topic theo thực thể, và tăng partition làm gãy thứ tự phát lại. Ghép kiến trúc lai PostgreSQL <code>UNIQUE(aggregate_id, version)</code> (<code>SQLSTATE 23505</code>) + Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) &rarr; Debezium CDC &rarr; Kafka &rarr; Mô hình đọc, và kiểm chứng Mốc 8 trên PostgreSQL 14 + Checkpoint đĩa thật kèm kiểm thử đột biến <code>M2_NO_GRACE_AND_SUPPRESS</code>.</li>
</ul>

<h3>Bốn bẫy Chương 8 nhìn qua là nhớ</h3>
<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Chính sách topic</span>
    <span class="lz-v">Topic nguồn <code>KTable</code> (<code>labflow.room-status</code>) cần <code>compact</code> để phòng ít đổi không bị xoá; nhật ký delta Event Sourcing (<code>wallet:SV-101</code>) cần <code>delete</code> + <code>retention.ms=-1</code> để không bị nén mất lịch sử nạp/giữ tiền.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Đồng phân vùng</span>
    <span class="lz-v">Lệch số partition (<code>4p &times; 6p</code>) chết ngay lúc khởi động với <code>TopologyException</code>; cùng <code>4p &times; 4p</code> nhưng khác hàm băm/partitioner khoá vẫn chạy trơn tru nhưng âm thầm làm rớt bản ghi ở <code>innerJoin</code>.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Truy vấn &amp; Động cơ</span>
    <span class="lz-v">API HTTP Express cần ksqlDB <strong>Pull Query</strong> (không <code>EMIT</code>), không dùng Push Query (<code>EMIT CHANGES</code>, treo tới lỗi 524); bỏ qua Flink ở mức 20 ev/s trên VPS 6 GB và khoá cổng Flink <code>8081</code> sau mạng riêng + xác thực kèm <code>web.submit.enable: false</code>.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">OCC Event Store</span>
    <span class="lz-v">Hai lệnh giữ <code>150.000đ</code> song song trên ví <code>200.000đ</code> đều ghi nối lọt vào Kafka trần (<code>-100.000đ</code>) dù bật <code>enable.idempotence=true</code>; PostgreSQL <code>UNIQUE(aggregate_id, version)</code> chặn cứng lệnh thứ hai bằng <code>SQLSTATE 23505</code>.</span>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy &mdash; Hai lối tắt Chương 8 nhìn rất gọn trên slide nhưng làm hỏng dữ liệu trên production.</strong></p>
  <p><strong>1. Đảo lộn <code>compact</code> và <code>delete</code>:</strong> Để mặc định <code>delete</code> 7 ngày trên topic nguồn của <code>KTable</code> sẽ xoá sạch siêu dữ liệu những phòng ít cập nhật như <code>LAB-A101</code> sau một tuần. Ngược lại, bật <code>cleanup.policy=compact</code> lên topic delta của Event Sourcing sẽ xoá mất các sự kiện nạp/trừ trung gian, khiến phát lại <code>wallet:SV-101</code> tính ra <code>-100.000đ</code> thay vì <code>+200.000đ</code>.</p>
  <p><strong>2. Coi Kafka trần là Event Store hoàn chỉnh:</strong> Cả <code>enable.idempotence=true</code> lẫn Kafka Transactions đều không kiểm tra <code>expectedVersion</code> của một thực thể giữa hai request HTTP song song. Hãy đặt khoá lạc quan theo thực thể ở PostgreSQL (<code>UNIQUE(aggregate_id, version)</code>) rồi đẩy sang Kafka qua Transactional Outbox / Debezium CDC.</p>
</div>

<h3>Ôn nhanh mạch Chương 8</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 8.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Kafka Streams cơ bản</a></span>
    <span class="lz-d">Thư viện JVM nhúng trong app, <code>KStream</code> vs <code>KTable</code> vs <code>GlobalKTable</code>, Topology/Sub-topology &amp; Repartition, <code>mapValues()</code> vs <code>map()</code>, <code>StreamThread &le; tổng số Stream Task</code>, RocksDB <code>state.dir</code> + changelog <code>compact</code> + <code>num.standby.replicas=1</code> + <code>exactly_once_v2</code> (Câu 1&ndash;2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 8.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Cửa sổ thời gian, gom nhóm và join</a></span>
    <span class="lz-d">Event Time / Stream Time / Grace Period, Tumbling vs Hopping vs Session vs Sliding, <code>suppress(untilWindowCloses(...shutDownWhenFull()))</code> + bẫy partition vắng, join đồng phân vùng <code>KStream&ndash;KTable</code> (<code>4p &times; 4p</code> + cùng partitioner) + <code>max.task.idle.ms</code>, <code>GlobalKTable</code> và phòng thủ Future-Timestamp (Câu 3&ndash;4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 8.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-8-3-ksqldb-flink">Lướt qua ksqlDB và Apache Flink</a></span>
    <span class="lz-d">ksqlDB <code>auto.offset.reset=earliest</code>, Push Query (<code>EMIT CHANGES</code>) vs persistent có cửa sổ <code>EMIT FINAL</code> vs Pull Query, khoá cổng 8088; Flink Task Slots vượt trần partition, Watermark + Side Output, Checkpoint phân tán bằng rào chắn, khoá cổng 8081 + <code>web.submit.enable: false</code> và chọn đúng cỡ tải (Câu 5&ndash;6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 8.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Event sourcing và CQRS đòi hỏi gì ở Kafka</a></span>
    <span class="lz-d"><code>retention.ms=-1</code> cho Event Log vs <code>compact</code> CHỈ cho Snapshot, dựng <code>KTable</code> Read Model + Read-Your-Own-Writes (<code>committedOffset &gt; offsetGhi</code>) + Blue/Green rebuild không side effect, và kiến trúc lai PostgreSQL <code>UNIQUE(aggregate_id, version)</code> + Outbox (Câu 7&ndash;8).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 8.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-8-5-lab">Lab 8 &amp; Mốc dự án 8</a></span>
    <span class="lz-d">Kiểm toán đường ống xử lý luồng 4 trạm (Ticket LF-801) + kiểm định Mốc 8 chạy thật trên PostgreSQL 14 OCC &amp; Checkpoint đĩa thật kèm kiểm thử đột biến <code>M2_NO_GRACE_AND_SUPPRESS</code> trước khi sang vận hành production ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a> (Câu 8).</span>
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
      <td>Bạn đã đủ vững để thiết kế Topology Kafka Streams chịu lỗi sập, xử lý đúng cửa sổ theo Event Time và join đồng phân vùng, chọn tỉnh táo giữa Kafka Streams, ksqlDB và Apache Flink, cùng ghép PostgreSQL OCC + Outbox với Kafka cho Event Sourcing và CQRS.</td>
      <td>Chuyển thẳng sang <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1 &mdash; Giám sát: consumer lag, thông lượng, partition thiếu bản sao</a>.</td>
    </tr>
    <tr>
      <td><strong>5&ndash;6 / 8</strong></td>
      <td>Nắm được tư duy cốt lõi về xử lý luồng, nhưng còn một hai bẫy sắc trên production (<code>map()</code> vs <code>mapValues()</code>, <code>suppress()</code> trên partition vắng, <code>latest</code> vs <code>earliest</code> ở ksqlDB, Task Slots Flink vs partition Kafka, hay <code>compact</code> trên Event Log vs khoá lạc quan PostgreSQL) cần chốt chặt lại.</td>
      <td>Đọc kỹ phần giải thích của từng câu làm sai, mở lại đúng bài Chương 8 tương ứng phía trên rồi làm lại một lượt.</td>
    </tr>
    <tr>
      <td><strong>0&ndash;4 / 8</strong></td>
      <td>Các bất biến cốt lõi của xử lý luồng và nhất quán trạng thái chưa liền mạch &mdash; Chương 9 (giám sát, bảo mật, mở rộng production) và Chương 11 (dự án cuối khoá hướng sự kiện nhiều dịch vụ) xây trực tiếp lên chúng.</td>
      <td>Chạy lại mã khởi đầu 4 trạm và bộ kiểm định Mốc 8 chạy thật trên PostgreSQL 14 ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-5-lab">Lab 8</a>, ôn kỹ Bài 8.1&ndash;8.4 trước khi sang Chương 9.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">🌊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka &mdash; Kafka Streams</span><span class="lc-sub">Nguồn gốc về KStream, KTable, GlobalKTable, Topology, RocksDB State Store, cửa sổ thời gian, Join, Suppress, Standby Replica và exactly_once_v2.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka &mdash; Cấu hình Topic &amp; Broker</span><span class="lc-sub">Bảng tham số đầy đủ về cleanup.policy=delete|compact, retention.ms=-1, Tombstone trong log compaction và mặc định consumer/producer ở Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://docs.ksqldb.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức ksqlDB</span><span class="lc-sub">Hướng dẫn DDL/DML cho SQL trên luồng, Persistent Query (CREATE TABLE AS SELECT với EMIT CHANGES/FINAL), Push vs Pull Query, cửa sổ thời gian và bảo mật REST API.</span></span>
</a>
<a class="link-card" href="https://flink.apache.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🐿️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Flink</span><span class="lc-sub">Kiến trúc JobManager/TaskManager Slots, Event-Time Watermark, Side Output, Checkpoint/Savepoint phân tán bằng rào chắn và Flink SQL Window TVF.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/eaaDev/EventSourcing.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler &mdash; Event Sourcing</span><span class="lc-sub">Bài viết nền tảng giải thích cách dựng lại trạng thái tất định từ nhật ký sự kiện bất biến, snapshot và cách ly cổng bên ngoài khi phát lại.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) &mdash; Tự động khởi động lại thông minh cho Kafka consumer kẹt</span><span class="lc-sub">Vì sao kiểm tra sống chỉ dựa vào kết nối tới broker bỏ sót ứng dụng luồng/consumer bị kẹt, và vì sao phải theo dõi tiến độ committed offset.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "LabFlow's Java Kafka Streams service processes room events from labflow.room-status (4 partitions) and booking events from labflow.bookings (4 partitions, currently keyed by studentId). Four issues appear in staging: (1) room-status is modeled as a KTable, yet its topic still uses default cleanup.policy=delete (7-day retention), wiping quiet rooms' metadata after a week; (2) when counting bookings per roomId, the team aggregates without re-keying by roomId, splitting LAB-A101 across all 4 partitions; (3) after normalizing payloads without changing keys, the developer used map() instead of mapValues(), triggering 100% unnecessary internal repartition writes; (4) for a separate stateless filter-only app (1 Sub-topology reading the 4-partition labflow.bookings with no repartition and num.standby.replicas=0, i.e., 4 Stream Tasks total), the team deploys 3 instances x 2 num.stream.threads = 6 threads expecting 6x parallelism. Which fix addresses ALL four issues?|||Dịch vụ Kafka Streams (Java) của LabFlow xử lý sự kiện trạng thái phòng từ labflow.room-status (4 partition) và sự kiện đặt phòng từ labflow.bookings (4 partition, hiện đặt key theo studentId). Bốn vấn đề lộ ra trên staging: (1) room-status được mô hình hoá thành KTable nhưng topic vẫn để mặc định cleanup.policy=delete (giữ 7 ngày), làm mất siêu dữ liệu các phòng ít cập nhật sau một tuần; (2) khi đếm lượt đặt theo roomId, đội gom nhóm mà không đổi key sang roomId, làm số đếm của LAB-A101 vỡ mảnh trên cả 4 partition; (3) sau khi chuẩn hoá payload không đổi khoá, lập trình viên gọi map() thay vì mapValues(), gây 100% lượt ghi Repartition Topic thừa; (4) cho một dịch vụ lọc không trạng thái tách riêng (1 Sub-topology đọc topic 4 partition labflow.bookings, không repartition, num.standby.replicas=0 — tổng cộng 4 Stream Task), đội chạy 3 bản x 2 num.stream.threads = 6 luồng và kỳ vọng song song 6 lần. Cách sửa nào giải quyết ĐỦ cả bốn vấn đề?",
            "options": [
              "(1) Switch room-status from KTable to KStream while keeping cleanup.policy=delete; (2) keep studentId as the key because Kafka Streams merges counts across all partitions globally without repartitioning; (3) keep map() since returning the same key automatically skips repartitioning; (4) keep 6 threads on the 1-Sub-topology 4-partition app so Kafka Streams splits each partition across multiple threads|||(1) Đổi room-status từ KTable sang KStream và giữ cleanup.policy=delete; (2) giữ key studentId vì Kafka Streams tự cộng gộp toàn cục qua mọi partition không cần repartition; (3) giữ map() vì chỉ cần trả về cùng key thì Kafka Streams tự bỏ qua repartition; (4) giữ 6 luồng trên app 1 Sub-topology 4 partition để Kafka Streams chia một partition cho nhiều luồng cùng đọc",
              "(1) Set cleanup.policy=compact on labflow.room-status (KTable drops key=null and deletes on Tombstone value=null); (2) selectKey by roomId so Kafka Streams splits into 2 Sub-topologies via a Repartition Topic; (3) use mapValues() for key-preserving transforms (0 repartition writes); (4) cap active StreamThreads <= total Stream Tasks (at most 4 threads for that 1-Sub-topology 4p app; multi-Sub-topology apps sum tasks across Sub-topologies)|||(1) Bật cleanup.policy=compact cho labflow.room-status (KTable bỏ key=null, xoá theo Tombstone value=null); (2) selectKey theo roomId để tách 2 Sub-topology qua Repartition Topic; (3) dùng mapValues() khi không đổi khoá (0 lượt repartition thừa); (4) giữ tổng StreamThread hiệu dụng <= tổng số Stream Task (tối đa 4 luồng cho app 1 Sub-topology 4p đó; app nhiều Sub-topology cộng dồn task qua mọi Sub-topology)",
              "(1) Set cleanup.policy=compact on labflow.bookings (the append-only booking log) while keeping cleanup.policy=delete on labflow.room-status; (2) selectKey by roomId before groupByKey so all bookings of a room align; (3) use mapValues() to avoid unnecessary repartition writes; (4) deploy 6 instances x 1 thread on the 1-Sub-topology 4-partition app so every instance processes a slice of all 4 partitions concurrently|||(1) Bật cleanup.policy=compact cho labflow.bookings (nhật ký sự kiện đặt phòng) còn giữ cleanup.policy=delete cho labflow.room-status; (2) selectKey theo roomId trước groupByKey để gom đơn của từng phòng; (3) dùng mapValues() tránh ghi repartition thừa; (4) chạy 6 bản x 1 luồng trên app 1 Sub-topology 4 partition để mỗi bản xử lý song song một phần của cả 4 partition",
              "(1) Set cleanup.policy=compact on labflow.room-status so quiet rooms never expire after 7 days; (2) skip selectKey and instead read labflow.bookings as a KTable to count every booking event accurately per room; (3) keep map() because mapValues() cannot sit before stateful operators in the DSL; (4) cap total StreamThreads <= 4 for every Kafka Streams app regardless of how many Sub-topologies or Stream Tasks it has|||(1) Bật cleanup.policy=compact cho labflow.room-status để phòng ít ghi không mất sau 7 ngày; (2) bỏ selectKey mà đọc labflow.bookings thành KTable để đếm đủ mọi lượt đặt phòng; (3) giữ map() vì mapValues() không đặt được trước phép toán có trạng thái trong DSL; (4) luôn chặn tổng StreamThread <= 4 cho mọi ứng dụng Kafka Streams bất kể có bao nhiêu Sub-topology hay Stream Task"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) A KTable represents the latest state per key (UPSERT + Tombstone value=null delete, ignoring key=null), so its backing topic (labflow.room-status) MUST use cleanup.policy=compact so quiet rooms never expire after 7-day retention — whereas labflow.bookings is an append-only event stream (KStream) that must NOT be compacted (so A and C are wrong; and modeling an event stream as a KTable overwrites earlier bookings for the same key and miscounts totals, so D is wrong). (2) Stateful aggregations run locally per Stream Task/partition; because bookings arrive keyed by studentId, you must re-key by roomId (selectKey / groupBy), which splits the Topology into 2 Sub-topologies connected by an internal Repartition Topic so every event for LAB-A101 lands in the same partition. (3) Calling map() always marks the stream as repartition-required before a downstream stateful operator even when your code returns the exact same key; mapValues() guarantees key preservation and emits 0 unnecessary repartition writes. (4) Effective parallelism in Kafka Streams is capped by the TOTAL number of Stream Tasks across all Sub-topologies (each Sub-topology gets max(source partitions) tasks). For the standalone 1-Sub-topology stateless app on 4 partitions (4 tasks total, 0 standby replicas), 6 threads leave 2 threads idle, so cap it at <= 4 threads (e.g., 2 instances x 2 threads). By contrast, the multi-Sub-topology app in issues (1)-(3) creates 4 + 4 (+ 4 for room-status) = 8-12 Stream Tasks, where 6 threads all stay busy — which is why capping every app at <= 4 threads regardless of Sub-topologies (D) is also wrong.|||B đúng: (1) KTable biểu diễn trạng thái mới nhất theo khoá (UPSERT + xoá khi gặp Tombstone value=null, bỏ qua key=null), nên topic nguồn của nó (labflow.room-status) BẮT BUỘC đặt cleanup.policy=compact để phòng ít cập nhật không bị xoá sau 7 ngày — ngược lại labflow.bookings là luồng sự kiện chỉ ghi nối (KStream) không được compact (nên A và C sai; còn lấy KTable để đếm mọi sự kiện đặt phòng sẽ ghi đè lượt trước của cùng khoá làm tụt tổng số lượt, nên D sai). (2) Phép gom nhóm có trạng thái chạy cục bộ theo từng Stream Task/partition; vì bản ghi đến theo key studentId, bạn phải đổi khoá sang roomId (selectKey / groupBy) để Kafka Streams tách Topology làm 2 Sub-topology nối qua Repartition Topic nội bộ, gom trọn sự kiện của LAB-A101 về cùng một partition. (3) Gọi map() luôn gắn cờ bắt buộc repartition trước phép toán có trạng thái kế tiếp ngay cả khi bạn trả lại đúng khoá cũ; mapValues() bảo đảm giữ nguyên khoá nên tốn đúng 0 lượt ghi repartition thừa. (4) Trần song song hiệu dụng trong Kafka Streams là TỔNG số Stream Task qua mọi Sub-topology (mỗi Sub-topology tạo số task bằng max số partition đầu vào của nó). Với dịch vụ 1 Sub-topology không trạng thái đọc topic 4 partition (tổng 4 task, 0 standby replica), chạy 6 luồng sẽ dư 2 luồng ngồi chơi nên chỉ cần <= 4 luồng (vd 2 bản x 2 luồng). Ngược lại, dịch vụ nhiều Sub-topology ở mục (1)-(3) tạo 4 + 4 (+ 4 của room-status) = 8-12 Stream Task nên 6 luồng đều có việc — vì vậy khẳng định mọi app luôn tối đa 4 luồng bất kể số Sub-topology (D) cũng sai."
          },
          {
            "question": "LabFlow's stateful late-fee accumulator (Kafka Streams on Java/Spring Boot) runs inside Docker containers with state.dir=/tmp/kafka-streams, num.standby.replicas=0, and default processing.guarantee=at_least_once. During a crash-and-rebalance test after 6 events: (1) without a changelog, local state loses -240,000 VND; (2) with a changelog under at_least_once and 0 standby replicas, failover stalls on a cold changelog restore AND double-adds +70,000 VND for LAB-A101; (3) a teammate asks whether enabling processing.guarantee=exactly_once_v2 also guarantees LabFlow's external SMTP email alerts are sent strictly once, and whether they can import org.apache.kafka.streams directly into their Node.js Express service. Which answer is completely accurate?|||Dịch vụ cộng dồn phí trả muộn có trạng thái của LabFlow (Kafka Streams trên Java/Spring Boot) chạy trong container Docker với state.dir=/tmp/kafka-streams, num.standby.replicas=0 và mặc định processing.guarantee=at_least_once. Trong bài kiểm thử sập và rebalance sau 6 sự kiện: (1) không có changelog thì trạng thái cục bộ hụt -240.000đ; (2) có changelog nhưng chạy at_least_once với 0 bản sao dự phòng thì failover phải dừng để đọc nguội changelog VÀ cộng trùng +70.000đ cho LAB-A101; (3) một đồng đội hỏi bật processing.guarantee=exactly_once_v2 có bảo đảm email SMTP gửi ra ngoài chỉ bắn đúng một lần không, và liệu có cài thẳng org.apache.kafka.streams vào dịch vụ Express Node.js được không. Phương án nào chính xác hoàn toàn?",
            "options": [
              "Keep state.dir on /tmp so containers start cleanly without stale files, keep num.standby.replicas=0 to save RAM, enable processing.guarantee=exactly_once_v2 which automatically makes external SMTP email alerts strictly once, and install Apache Kafka Streams natively via npm inside the Express Node.js backend|||Giữ state.dir trên /tmp để container khởi động sạch không rác cũ, giữ num.standby.replicas=0 để tiết kiệm RAM, bật processing.guarantee=exactly_once_v2 để tự động bảo đảm email SMTP gửi ra ngoài chỉ bắn đúng một lần, và cài trực tiếp Apache Kafka Streams qua npm vào backend Express Node.js",
              "Store RocksDB state.dir on a persistent volume and disable the internal -changelog topic to save Kafka broker disk space, keep processing.guarantee=at_least_once because local RocksDB snapshots prevent double-counting on replay, and run Kafka Streams natively in Node.js via KafkaJS's built-in KTable engine|||Đặt RocksDB state.dir trên ổ bền vững và tắt topic -changelog nội bộ để tiết kiệm đĩa broker Kafka, giữ processing.guarantee=at_least_once vì bản chụp RocksDB cục bộ tự chặn cộng trùng khi phát lại, và chạy Kafka Streams gốc trong Node.js bằng bộ máy KTable tích hợp sẵn của KafkaJS",
              "Mount RocksDB state.dir on a persistent volume with a compacted -changelog topic and num.standby.replicas=1 for warm failover, switch to processing.guarantee=exactly_once_v2 which covers both Kafka topics and external SMTP/PostgreSQL side effects atomically, and deploy the service as a JVM (Java/Spring Boot) process|||Gắn RocksDB state.dir trên ổ bền vững kèm topic -changelog dạng compact và num.standby.replicas=1 để failover ấm, chuyển sang processing.guarantee=exactly_once_v2 để bao phủ nguyên tử cả topic Kafka lẫn tác dụng phụ SMTP/PostgreSQL bên ngoài, và chạy dịch vụ trên JVM (Java/Spring Boot)",
              "Mount state.dir on a persistent volume with the compacted -changelog topic, set num.standby.replicas=1 (warm failover catching up only the small changelog delta), and enable exactly_once_v2 for Kafka-to-Kafka atomicity (0 VND drift); still make external SMTP/DB side effects idempotent separately, and keep Kafka Streams on JVM (Node.js uses KafkaJS or a JVM/ksqlDB/Flink tier)|||Gắn state.dir trên ổ bền vững cùng topic -changelog dạng compact, đặt num.standby.replicas=1 (failover ấm, chỉ bắt kịp phần chênh nhỏ của changelog) và bật exactly_once_v2 cho tính nguyên tử Kafka-sang-Kafka (sai lệch 0đ); vẫn làm idempotent riêng cho SMTP/CSDL bên ngoài, và nhớ Kafka Streams là thư viện JVM (Node.js dùng KafkaJS hoặc gọi tầng JVM/ksqlDB/Flink)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) Putting RocksDB state.dir on ephemeral /tmp wipes local state on every container restart, forcing a full cold restore from the changelog topic; always mount state.dir on a persistent volume AND keep the compacted -changelog topic (disabling the changelog loses state permanently if the disk dies — so B is wrong). (2) Setting num.standby.replicas=1 continuously tails the compacted -changelog topic into a warm shadow State Store on another instance; when the active instance crashes, the standby takes over and only has to catch up the small remaining changelog delta instead of replaying the whole store from offset 0 (so A is wrong). (3) processing.guarantee=exactly_once_v2 wraps consumer offset commit, output writes, and changelog updates in one Kafka Transaction (fixing the +70,000 VND double-count to 0 VND drift), BUT its scope is strictly Kafka-to-Kafka — it CANNOT roll back an external SMTP email or third-party HTTP call (so C is wrong; external side effects still require idempotent consumers / Transactional Outbox). (4) Apache Kafka Streams is a JVM library (Java/Spring Boot); KafkaJS has no built-in RocksDB KTable/Streams engine, so Node.js teams either run stateless consumers/producers (KafkaJS or @confluentinc/kafka-javascript) with an external store like Redis/PostgreSQL, or pair with a JVM Kafka Streams / ksqlDB / Flink tier.|||D đúng: (1) Đặt RocksDB state.dir trong thư mục tạm /tmp làm bay sạch trạng thái cục bộ mỗi lần khởi động lại container, buộc phải đọc nguội toàn bộ từ topic changelog; luôn gắn state.dir vào ổ bền vững VÀ giữ topic -changelog dạng compact (tắt changelog sẽ mất vĩnh viễn trạng thái khi hỏng đĩa — nên B sai). (2) Đặt num.standby.replicas=1 liên tục bám đuôi topic -changelog để giữ sẵn một State Store ấm ở bản chạy khác; khi bản chạy chính sập, bản dự phòng nhận việc và chỉ cần bắt kịp phần chênh nhỏ còn thiếu của changelog thay vì đọc nguội lại toàn bộ từ offset 0 (nên A sai). (3) processing.guarantee=exactly_once_v2 gộp commit offset, ghi topic đích và ghi changelog trong một Kafka Transaction (đưa mức cộng trùng +70.000đ về sai lệch 0đ), NHƯNG phạm vi của nó CHỈ là Kafka-sang-Kafka — nó KHÔNG thể hoàn tác một email SMTP hay lời gọi HTTP đã bắn ra ngoài (nên C sai; tác dụng phụ bên ngoài vẫn cần consumer idempotent / Transactional Outbox). (4) Apache Kafka Streams là thư viện JVM (Java/Spring Boot); KafkaJS không có bộ máy KTable/RocksDB tích hợp sẵn, nên đội Node.js hoặc viết consumer/producer không trạng thái (KafkaJS hoặc @confluentinc/kafka-javascript) đi kèm Redis/PostgreSQL, hoặc kết hợp với một tầng JVM Kafka Streams / ksqlDB / Flink."
          },
          {
            "question": "LabFlow builds a 1-minute per-room booking counter and overload alert (threshold >= 3 bookings/min) using Kafka Streams. Four bugs show up in staging: (1) an event that happened at 10:00:50 arrives 12 seconds late due to mobile lag — Processing Time miscounts it into [10:01..10:02), while Event Time with TimeWindows.ofSizeWithNoGrace(1m) drops it completely; (2) the analytics dashboard uses a 60s Hopping window advancing every 30s over 8 on-time bookings inside [10:00:30..10:02:00) and sums all emitted window totals (getting 16 = 2x8 instead of 8 actual bookings); (3) without suppress(), a busy minute with 5 bookings fires 3 repeated Slack alerts (at counts 3, 4, 5) instead of 1 final alert; (4) after adding Suppressed.untilWindowCloses(...), a quiet room partition stops receiving events at 10:02:55 and its final window stays stuck in RAM indefinitely. Which combination fixes ALL four bugs?|||LabFlow xây bộ đếm lượt đặt phòng theo từng phút và cảnh báo quá tải (ngưỡng >= 3 lượt/phút) bằng Kafka Streams. Bốn lỗi xuất hiện trên staging: (1) một sự kiện xảy ra lúc 10:00:50 đến trễ 12 giây do mạng điện thoại — dùng Processing Time thì đếm nhầm sang [10:01..10:02), còn dùng Event Time với TimeWindows.ofSizeWithNoGrace(1m) thì vứt bỏ hoàn toàn; (2) màn hình báo cáo dùng cửa sổ Hopping 60 giây bước trượt 30 giây cho 8 lượt đặt đúng giờ nằm trong [10:00:30..10:02:00) rồi cộng dồn tổng mọi cửa sổ phát ra (ra 16 = 2x8 thay vì 8 lượt thật); (3) không dùng suppress() nên một phút cao điểm có 5 lượt đặt bắn tới 3 cảnh báo Slack lặp (ở các mốc count 3, 4, 5) thay vì 1 cảnh báo chốt; (4) sau khi bật Suppressed.untilWindowCloses(...), một partition vắng khách ngừng có tin lúc 10:02:55 khiến cửa sổ cuối kẹt mãi trong RAM không chịu xả. Bộ giải pháp nào sửa ĐỦ cả bốn lỗi?",
            "options": [
              "(1) Use Event Time + TimeWindows.ofSizeAndGrace(1m, 15s+) and monitor dropped-records-total; (2) use non-overlapping Tumbling windows for exact per-minute totals; (3) apply Suppressed.untilWindowCloses(BufferConfig.maxBytes(n).shutDownWhenFull()) with sufficient RAM; (4) emit periodic heartbeat ticks (or accept next-event flush) because Stream Time advances only on new records in that partition|||(1) Dùng Event Time + TimeWindows.ofSizeAndGrace(1m, >=15s) và theo dõi dropped-records-total; (2) dùng Tumbling không chồng lấn để tổng hợp chuẩn theo phút; (3) áp Suppressed.untilWindowCloses(BufferConfig.maxBytes(n).shutDownWhenFull()) kèm cấp đủ RAM; (4) gửi nhịp tim nhẹ định kỳ (hoặc chờ tin kế tiếp) vì Stream Time chỉ tiến khi có bản ghi mới vào partition đó",
              "(1) Switch to WallclockTimestampExtractor (Processing Time) so late mobile events are never dropped; (2) keep the 60s/30s Hopping window and divide its summed total by 2 for exact counts; (3) use Suppressed.untilWindowCloses with BufferConfig.unbounded() so memory never limits alerts; (4) wait 15 seconds of wall-clock time because Kafka Streams closes suppressed windows by broker clock|||(1) Chuyển sang WallclockTimestampExtractor (Processing Time) để sự kiện trễ không bao giờ bị rơi; (2) giữ cửa sổ Hopping 60s/30s rồi chia đôi tổng cộng dồn là ra số đếm chuẩn; (3) dùng Suppressed.untilWindowCloses với BufferConfig.unbounded() để RAM không chặn cảnh báo; (4) chờ 15 giây theo đồng hồ tường vì Kafka Streams tự đóng cửa sổ theo đồng hồ broker",
              "(1) Keep Event Time with TimeWindows.ofSizeWithNoGrace(1m) because Grace Period applies only to SessionWindows; (2) replace Tumbling with SessionWindows(60s) to aggregate exact clock minutes cleanly; (3) remove suppress() and lower commit.interval.ms to 100 ms so only 1 alert fires per minute; (4) raise topic retention.ms to flush idle suppressed partitions automatically|||(1) Giữ Event Time với TimeWindows.ofSizeWithNoGrace(1m) vì Grace Period chỉ dùng cho SessionWindows; (2) thay Tumbling bằng SessionWindows(60s) để gom đúng từng phút tròn; (3) bỏ suppress() và giảm commit.interval.ms xuống 100 ms để chỉ bắn 1 cảnh báo/phút; (4) tăng retention.ms của topic để tự động xả các partition vắng đang bị suppress",
              "(1) Use Event Time with TimeWindows.ofSizeAndGrace(1m, 15s) to absorb 12-second mobile delays; (2) switch to SlidingWindows for exact per-minute billing totals without any event overlap; (3) apply Suppressed.untilWindowCloses(BufferConfig.maxBytes(n)) without shutDownWhenFull() so full buffers drop excess records gracefully; (4) rely on auto.commit.interval.ms=5000 to advance Stream Time on quiet partitions automatically|||(1) Dùng Event Time với TimeWindows.ofSizeAndGrace(1m, 15s) để đón độ trễ di động 12 giây; (2) đổi sang SlidingWindows để tổng hợp doanh thu từng phút không chồng lấn; (3) áp Suppressed.untilWindowCloses(BufferConfig.maxBytes(n)) không cần shutDownWhenFull() để bộ đệm đầy tự bỏ bớt tin; (4) dựa vào auto.commit.interval.ms=5000 để tự đẩy Stream Time trên partition vắng"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) Event Time puts the 10:00:50 booking into its true [10:00..10:01) bucket; pairing it with an explicit Grace Period >= 15s (TimeWindows.ofSizeAndGrace) lets 12-second-late mobile records update the window cleanly while tracking anything beyond grace via dropped-records-total (Processing Time misattributes late events to 10:01 — so B is wrong; ofSizeWithNoGrace drops any late record once Stream Time crosses 10:01:00 — so C is wrong). (2) In a 60s/30s Hopping window, every on-time event falls into 60s / 30s = 2 overlapping buckets, so summing all emitted windows doubles 8 bookings into 16 = 2x8; simply dividing by 2 (B) STILL breaks in production whenever a late record is dropped from the earlier window yet accepted into the later one, or at query range boundaries (and SlidingWindows also overlap while SessionWindows group by inactivity gaps — so B, C, and D are wrong). Always use non-overlapping Tumbling windows for exact per-minute totals. (3) Windowed aggregations emit intermediate updates as records arrive; Suppressed.untilWindowCloses(BufferConfig.maxBytes(n).shutDownWhenFull()) holds emissions until windowEnd + grace, reducing 3 spam alerts (at counts 3, 4, 5) to 1 final alert. Note the exact Java signature: untilWindowCloses requires a StrictBufferConfig — calling BufferConfig.maxBytes(n) alone returns an EagerBufferConfig and will not compile (so D is wrong), and never use unbounded() in production (risks OOM exit 137). When the buffer hits maxBytes, the app shuts down cleanly rather than silently dropping records or emitting partial results, so you must allocate enough RAM. (4) Stream Time is event-driven and advances ONLY when a new record arrives on that partition — neither wall-clock time nor auto.commit.interval.ms advances it. Quiet partitions stay buffered until a newer record or a lightweight periodic heartbeat tick advances Stream Time.|||A đúng: (1) Event Time xếp đúng lượt đặt 10:00:50 vào ô [10:00..10:01); ghép với Grace Period >= 15 giây (TimeWindows.ofSizeAndGrace) cho phép bản ghi di động trễ 12 giây vẫn cập nhật đúng cửa sổ và theo dõi bản ghi quá trễ qua chỉ số dropped-records-total (Processing Time xếp sai sang phút 10:01 — nên B sai; ofSizeWithNoGrace vứt sạch mọi tin trễ ngay khi Stream Time vượt 10:01:00 — nên C sai). (2) Ở cửa sổ Hopping 60s/30s, mỗi sự kiện đúng giờ rơi vào đúng 60s / 30s = 2 cửa sổ chồng lấn nên cộng dồn 8 lượt thành 16 = 2x8; mẹo chia đôi (B) VẪN sai trên production khi bản ghi đến trễ bị vứt khỏi cửa sổ trước nhưng vẫn lọt cửa sổ sau hoặc ở hai biên khoảng truy vấn (còn SlidingWindows cũng chồng lấn và SessionWindows gom theo khoảng lặng hoạt động — nên B, C, D đều sai). Luôn dùng cửa sổ Tumbling không chồng lấn cho tổng đếm chính xác theo phút. (3) Gom nhóm theo cửa sổ phát cập nhật liên tục mỗi khi có tin mới; Suppressed.untilWindowCloses(BufferConfig.maxBytes(n).shutDownWhenFull()) giữ lại tới khi qua windowEnd + grace, hạ 3 cảnh báo spam (ở các mốc count 3, 4, 5) xuống đúng 1 cảnh báo chốt. Lưu ý chữ ký Java chính xác: untilWindowCloses nhận StrictBufferConfig — gọi riêng BufferConfig.maxBytes(n) trả về EagerBufferConfig nên không biên dịch được (nên D sai), và không dùng unbounded() trên production (dễ OOM exit 137). Khi bộ đệm đầy maxBytes, ứng dụng sẽ tắt có kiểm soát thay vì âm thầm rớt tin hay xả sớm kết quả dở, nên phải cấp RAM đủ. (4) Stream Time chỉ tiến lên khi có bản ghi MỚI đi vào đúng partition đó — cả đồng hồ tường lẫn auto.commit.interval.ms đều không đẩy được nó. Partition vắng khách sẽ giữ cửa sổ tới khi có bản ghi mới hơn hoặc một sự kiện nhịp tim nhẹ định kỳ đẩy Stream Time đi qua."
          },
          {
            "question": "LabFlow enriches labflow.bookings (4 partitions, keyed by roomId, written by a Java producer) with two reference sources in Kafka Streams: (a) labflow.rooms-table (4 partitions, keyed by roomId, but written by a legacy service using a different key partitioner/hash function) via KStream-KTable join; and (b) labflow.equipment-catalog (small 200-item catalog keyed by equipmentId, which differs from booking key roomId). On staging: (1) Kafka Streams starts without throwing TopologyException, yet KStream-KTable innerJoin silently drops 3 out of 5 valid bookings even though every room exists in labflow.rooms-table; (2) on a cold start, booking BK-01 arrives before the KTable finishes loading LAB-A101, causing innerJoin to drop BK-01 silently; (3) a malicious client submits an event with clientTimestamp = now + 24 hours, jumping Stream Time forward by a day and dropping every legitimate booking for the next 24 hours. Which design resolves ALL issues?|||LabFlow làm giàu luồng labflow.bookings (4 partition, key roomId, do producer Java ghi) với hai nguồn tham chiếu trong Kafka Streams: (a) labflow.rooms-table (4 partition, key roomId, nhưng do một dịch vụ cũ ghi bằng partitioner/hàm băm khoá khác) bằng join KStream-KTable; và (b) labflow.equipment-catalog (danh mục nhỏ 200 thiết bị đặt key theo equipmentId, khác với key roomId của đơn đặt). Trên staging: (1) Kafka Streams vẫn khởi động bình thường không ném TopologyException, nhưng phép innerJoin KStream-KTable âm thầm làm rớt mất 3/5 đơn hợp lệ dù phòng nào cũng tồn tại trong labflow.rooms-table; (2) lúc khởi động nguội, đơn BK-01 vào trước khi KTable kịp nạp LAB-A101 nên innerJoin âm thầm vứt bỏ BK-01; (3) một client xấu gửi sự kiện mang clientTimestamp = hiện tại + 24 giờ, làm Stream Time nhảy vọt một ngày và vứt sạch mọi đơn đặt hợp lệ suốt 24 giờ kế tiếp. Thiết kế nào giải quyết ĐỦ mọi vấn đề?",
            "options": [
              "(1) Keep the legacy partitioner on labflow.rooms-table because Kafka Streams broadcasts KTables to every task automatically; (2) use a second KTable for equipment-catalog without repartitioning; (3) stay on innerJoin with max.task.idle.ms=0 to resolve cold starts; (4) trust clientTimestamp inside TimestampExtractor so offline mobile timestamps remain untouched|||(1) Giữ nguyên partitioner cũ trên labflow.rooms-table vì Kafka Streams tự sao chép toàn bộ KTable sang mọi Task; (2) dùng thêm một KTable thứ hai cho equipment-catalog mà không cần repartition; (3) giữ innerJoin với max.task.idle.ms=0 để trị khởi động nguội; (4) tin tưởng tuyệt đối clientTimestamp trong TimestampExtractor để giữ nguyên mốc giờ điện thoại ngoại tuyến",
              "(1) Keep the mismatched partitioner on labflow.rooms-table (since 4p x 4p avoids TopologyException) and convert labflow.bookings itself into a GlobalKTable; (2) use leftJoin on bookings so missing rooms never drop records while keeping max.task.idle.ms=0 for lowest latency; (3) raise Grace Period to 48 hours to neutralize future timestamps without validating them at the API boundary|||(1) Giữ partitioner lệch trên labflow.rooms-table (vì 4p x 4p đã tránh được TopologyException) và biến luôn luồng labflow.bookings thành GlobalKTable; (2) dùng leftJoin để không rơi đơn khi thiếu phòng và giữ max.task.idle.ms=0 cho độ trễ thấp nhất; (3) tăng Grace Period lên 48 giờ để vô hiệu hoá mốc giờ tương lai mà không cần kiểm ở cửa API",
              "(1) Enforce full co-partitioning on labflow.bookings and labflow.rooms-table (4p x 4p AND matching key serializer/partitioner, or repartition to align); (2) load the small 200-item equipment-catalog as a GlobalKTable (0 repartition, foreign-key lookup); (3) set max.task.idle.ms > 0 plus table bootstrap / leftJoin against cold-start drops; (4) clamp future timestamps at API ingestion and TimestampExtractor|||(1) Bảo đảm đồng phân vùng đủ cả hai điều kiện cho labflow.bookings và labflow.rooms-table (4p x 4p VÀ cùng serializer/partitioner khoá, hoặc repartition cho khớp); (2) nạp danh mục nhỏ 200 món equipment-catalog thành GlobalKTable (0 repartition, tra khoá ngoại); (3) đặt max.task.idle.ms > 0 kèm nạp xong bảng trước hoặc leftJoin ngừa rơi khi khởi động nguội; (4) chặn/kẹp mốc giờ tương lai ở cửa API và TimestampExtractor",
              "(1) Convert both labflow.rooms-table and labflow.bookings into KStream-KStream windowed joins with a 7-day JoinWindow so differing partitioners no longer need to match; (2) also join equipment-catalog via KStream-KStream without GlobalKTable; (3) keep max.task.idle.ms disabled; (4) switch the entire application to Processing Time to ignore timestamps completely|||(1) Chuyển cả labflow.rooms-table và labflow.bookings sang join cửa sổ KStream-KStream với JoinWindow 7 ngày để không cần khớp partitioner; (2) join cả equipment-catalog bằng KStream-KStream không dùng GlobalKTable; (3) tắt max.task.idle.ms; (4) đổi toàn bộ ứng dụng sang Processing Time để bỏ qua hoàn toàn mốc giờ sự kiện"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) A KStream-KTable join is strictly local per partition (co-partitioning rule), which requires BOTH matching partition counts AND the exact same key serializer/partitioner. If partition counts differ (e.g., 4p x 6p), Kafka Streams refuses to start with TopologyException ('not co-partitioned'). Here both topics have 4 partitions (4p x 4p), so startup succeeds — yet the mismatched hash/partitioner puts LAB-A101 on different partitions on the two sides, causing innerJoin to silently drop 3/5 valid bookings! (A is wrong because only GlobalKTable broadcasts, not KTable; D is wrong because KStream-KStream also requires co-partitioning AND buffers 7 days of streams in RocksDB.) (2) A GlobalKTable replicates ALL partitions of a small, slow-changing reference topic (like 200 equipment items) to every instance, enabling foreign-key lookups (equipmentId from a roomId-keyed stream) with 0 repartition writes (never turn a high-volume booking stream itself into a GlobalKTable — so B is wrong). (3) max.task.idle.ms defaults to 0 (immediately advancing without waiting for an empty partition). Setting max.task.idle.ms > 0 defines the maximum time in milliseconds a task waits for an empty input partition to receive data — it narrows the cold-start race, but does NOT guarantee eliminating it if the table takes longer to populate; you still need the KTable bootstrapped beforehand or leftJoin so unmapped bookings are not silently dropped. (4) Future-Timestamp Poisoning jumps Stream Time ahead by +24h and drops legitimate real-time events (raising Grace Period to 48h just blows up WindowStore RAM/disk without fixing the attack!); ALWAYS validate/clamp future timestamps at the API gateway AND inside a custom TimestampExtractor.|||C đúng: (1) Phép join KStream-KTable chạy cục bộ trên từng partition (quy tắc đồng phân vùng / co-partitioning), đòi hỏi ĐỦ cả hai điều kiện: khớp số partition VÀ khớp serializer/partitioner (hàm băm khoá). Nếu lệch số partition (vd 4p x 6p), Kafka Streams sẽ từ chối khởi động ngay bằng TopologyException ('not co-partitioned'). Ở đây cả hai đều có 4 partition (4p x 4p) nên app vẫn chạy được — nhưng hàm băm lệch đẩy LAB-A101 sang hai partition khác nhau ở hai phía, làm innerJoin âm thầm làm rớt 3/5 đơn hợp lệ! (A sai vì chỉ GlobalKTable mới sao chép toàn bộ chứ KTable thường thì không; D sai vì KStream-KStream cũng đòi đồng phân vùng VÀ phải lưu 7 ngày luồng trong RocksDB.) (2) GlobalKTable nhân bản TOÀN BỘ partition của một danh mục nhỏ, ít đổi (như 200 thiết bị) lên mọi bản chạy, cho phép tra cứu theo khoá ngoại (equipmentId từ luồng đang đặt key roomId) với đúng 0 lượt ghi repartition (tuyệt đối không biến luồng đặt phòng lớn thành GlobalKTable — nên B sai). (3) max.task.idle.ms mặc định là 0 (xử lý ngay mà không chờ partition rỗng). Đặt max.task.idle.ms > 0 là thời gian tối đa (tính bằng ms) chờ một partition đầu vào rỗng có dữ liệu, giúp giảm nhưng KHÔNG bảo đảm triệt tiêu hoàn toàn cuộc đua khởi động nguội nếu bảng nạp lâu hơn khoảng chờ đó; bạn vẫn cần nạp xong bảng trước hoặc dùng leftJoin để không vứt im lặng các đơn chưa khớp. (4) Tấn công Future-Timestamp Poisoning làm Stream Time nhảy vọt +24 giờ rồi vứt sạch đơn thật (tăng Grace Period lên 48 giờ chỉ làm phình RAM/đĩa WindowStore mà không chặn được kẻ xấu!); LUÔN kiểm tra/kẹp mốc giờ tương lai ngay ở cửa API VÀ trong TimestampExtractor tuỳ biến."
          },
          {
            "question": "LabFlow's Node.js backend team wants quick streaming SQL analytics without maintaining a separate Java Kafka Streams codebase, so they evaluate ksqlDB. Four problems surface during their staging trial: (1) their persistent CREATE TABLE room_counts_1m AS SELECT ... misses 4 historical bookings already sitting in labflow.bookings (total drift = -4); (2) their Express GET /rooms/:id/count endpoint issues a Push Query (EMIT CHANGES), causing HTTP requests to hang until Cloudflare cuts them with HTTP 524 after ~100-125s; (3) the Express handler interpolates req.params.id straight into the ksqlDB query string; (4) ksqlDB's REST port 8088 is exposed on the public VPS interface without authentication, letting anyone submit infinite persistent queries. What is the complete fix?|||Đội backend Node.js của LabFlow muốn làm phân tích SQL trên luồng nhanh mà chưa muốn duy trì thêm mã nguồn Java Kafka Streams, nên họ thử nghiệm ksqlDB. Bốn vấn đề lộ ra trên staging: (1) câu lệnh bền vững CREATE TABLE room_counts_1m AS SELECT ... bỏ sót mất 4 đơn đặt lịch sử đang nằm sẵn trong labflow.bookings (lệch -4 lượt); (2) route Express GET /rooms/:id/count gửi Push Query (EMIT CHANGES), làm request HTTP treo cứng cho tới khi Cloudflare cắt đứt bằng lỗi 524 sau ~100-125 giây; (3) hàm Express nối thẳng req.params.id vào chuỗi câu SQL gửi sang ksqlDB; (4) cổng REST 8088 của ksqlDB mở trần ra mạng công cộng VPS không xác thực, ai cũng có thể gửi hàng loạt truy vấn bền vững làm cạn cụm. Đâu là cách sửa đầy đủ?",
            "options": [
              "(1) Keep auto.offset.reset='latest' because ksqlDB automatically backfills historical records for CREATE TABLE AS SELECT; (2) keep EMIT CHANGES on GET /rooms/:id/count and raise Cloudflare's proxy timeout past 125 seconds; (3) strip single quotes manually in Express; (4) keep port 8088 publicly reachable over HTTP with a custom X-App header|||(1) Giữ auto.offset.reset='latest' vì ksqlDB luôn tự quét lại lịch sử cho CREATE TABLE AS SELECT; (2) giữ EMIT CHANGES trên GET /rooms/:id/count và nâng proxy timeout của Cloudflare vượt 125 giây; (3) tự xoá dấu nháy đơn bằng tay trong Express; (4) giữ cổng 8088 mở công khai qua HTTP kèm một header X-App tự đặt",
              "(1) Set auto.offset.reset='earliest' before launching the persistent query so backlog is included; (2) switch GET /rooms/:id/count to an ad-hoc SELECT ... EMIT FINAL query so each HTTP request closes immediately in 1 ms; (3) allowlist-validate req.params.id; (4) disable ksqlDB's RocksDB State Store so port 8088 cannot execute persistent queries|||(1) Đặt auto.offset.reset='earliest' trước khi chạy truy vấn bền vững để tính đủ lịch sử; (2) đổi GET /rooms/:id/count sang câu SELECT ... EMIT FINAL để mỗi request HTTP đóng ngay trong 1 ms; (3) kiểm allowlist cho req.params.id; (4) tắt RocksDB State Store của ksqlDB để cổng 8088 không chạy được truy vấn bền vững",
              "(1) Replace CREATE TABLE AS SELECT with an ad-hoc CLI SELECT ... EMIT CHANGES query so state persists even after the terminal closes; (2) issue a Pull Query from Express without validating req.params.id since ksqlDB queries are read-only; (3) keep port 8088 unauthenticated but move it to port 8089 so internet scanners cannot discover it|||(1) Thay CREATE TABLE AS SELECT bằng lệnh tạm SELECT ... EMIT CHANGES từ CLI để trạng thái tự lưu sau khi tắt terminal; (2) gọi Pull Query từ Express không cần kiểm tra req.params.id vì ksqlDB chỉ đọc; (3) không cần xác thực cổng 8088 mà chỉ đổi sang cổng 8089 để máy quét ngoài mạng không dò ra",
              "(1) Set 'auto.offset.reset'='earliest' before CREATE TABLE ... AS SELECT; (2) serve GET /rooms/:id/count via a Pull Query (no EMIT, RocksDB lookup) or a PostgreSQL/Redis sink; (3) strictly allowlist-validate req.params.id (^LAB-[A-Z0-9]+$) before building the ksqlDB query; (4) lock port 8088 behind private auth (headless/GitOps SQL)|||(1) Đặt 'auto.offset.reset'='earliest' trước CREATE TABLE ... AS SELECT; (2) phục vụ GET /rooms/:id/count bằng Pull Query (không EMIT, tra RocksDB) hoặc sink PostgreSQL/Redis; (3) kiểm allowlist chặt req.params.id (^LAB-[A-Z0-9]+$) trước khi ghép chuỗi truy vấn ksqlDB; (4) khoá cổng 8088 sau mạng riêng có xác thực (SQL headless/GitOps)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) Just like Kafka consumers, ksqlDB defaults to auto.offset.reset='latest', so a newly created persistent CREATE TABLE ... AS SELECT query ignores existing backlog (-4 drift) unless you explicitly set 'auto.offset.reset'='earliest' beforehand (so A is wrong; and an ad-hoc CLI SELECT ... EMIT CHANGES stops as soon as the client disconnects — it is NOT persistent, so C is wrong). (2) A Push Query (EMIT CHANGES) holds an open streaming connection forever, hanging synchronous HTTP requests until Cloudflare's ~100-125s HTTP 524 timeout. Meanwhile, EMIT FINAL is NOT a synchronous ad-hoc SELECT lookup that closes in 1 ms — it is the final-result emission mode for windowed aggregations in persistent queries (CREATE TABLE ... AS SELECT ... WINDOW ... GROUP BY ... EMIT FINAL) that waits for each window plus grace period to close (so B is wrong). Synchronous HTTP endpoints like Express GET /rooms/:id/count MUST use a Pull Query (no EMIT clause, fast lookup against the materialized RocksDB table) or read a sink table in Redis/PostgreSQL. (3) Never concatenate raw req.params.id into ksqlDB query strings (Pull-Query SQL Injection risk). Because ksqlDB's REST API does not offer prepared statements or bind parameters for Express, enforce strict allowlist validation (regex ^LAB-[A-Z0-9]+$) before interpolating into the query string — or read from a PostgreSQL/Redis sink (PostgreSQL supports true parameterized queries; Redis uses direct key lookups). (4) Port 8088 is an administrative control plane that can launch resource-draining persistent queries; bind it to a private network with authentication/RBAC (never public HTTP or security-by-obscurity port 8089) and run versioned GitOps / headless deployments in production.|||D đúng: (1) Giống consumer Kafka, ksqlDB mặc định auto.offset.reset='latest', nên truy vấn bền vững CREATE TABLE ... AS SELECT mới tạo sẽ bỏ qua toàn bộ lịch sử đang có (lệch -4) trừ khi bạn chủ động đặt 'auto.offset.reset'='earliest' trước đó (nên A sai; còn lệnh tạm thời SELECT ... EMIT CHANGES từ CLI sẽ dừng ngay khi đóng kết nối, không lưu trạng thái bền vững, nên C sai). (2) Push Query (EMIT CHANGES) giữ mở kết nối dòng liên tục nên làm treo request HTTP đồng bộ cho tới khi Cloudflare cắt lỗi 524 sau ~100-125 giây. Còn EMIT FINAL KHÔNG phải lệnh SELECT ad-hoc đồng bộ trả về trong 1 ms — nó là kiểu phát kết quả cuối cho truy vấn bền vững có cửa sổ (CREATE TABLE ... AS SELECT ... WINDOW ... GROUP BY ... EMIT FINAL), chỉ phát sau khi cửa sổ cộng grace period đóng lại (nên B sai). API HTTP đồng bộ như Express GET /rooms/:id/count BẮT BUỘC dùng Pull Query (không có mệnh đề EMIT, tra theo khoá trên bảng vật hoá RocksDB) hoặc đọc bảng đích ở Redis/PostgreSQL. (3) Tuyệt đối không nối thẳng req.params.id vào chuỗi truy vấn ksqlDB (lỗ hổng SQL Injection). Vì REST API của ksqlDB không có prepared statement hay bind-parameter để Express dùng, hãy kiểm allowlist chặt (regex ^LAB-[A-Z0-9]+$) trước khi ghép vào chuỗi truy vấn — hoặc đọc qua sink PostgreSQL/Redis (PostgreSQL hỗ trợ truy vấn tham số hoá thật; Redis tra thẳng theo khoá). (4) Cổng 8088 là mặt phẳng điều khiển có thể tung hàng loạt truy vấn bền vững gây cạn tài nguyên; phải khoá trong mạng nội bộ có xác thực/RBAC (không mở công khai hay chỉ đổi sang cổng 8089) và triển khai SQL theo phiên bản qua GitOps / chế độ headless trên production."
          },
          {
            "question": "Compare two workloads in your engineering review: Workload 1 is a heavy IoT + fraud-analytics pipeline receiving 4,000 events/s from a 4-partition Kafka topic (2 ms CPU per event, 180 GB total state, joining Kafka + PostgreSQL + S3, requiring zero silent drops for late events even past the watermark). Workload 2 is LabFlow's MVP running at 20 events/s on cuongthai.com's single 6 GB RAM VPS. Meanwhile, a staging Apache Flink trial shows 3 issues: checkpointing is off (losing -7 count drift on crash), late events past watermark vanish silently, and Flink JobManager REST port 8081 is open without auth. Which architectural decision and Flink hardening plan is right?|||Hãy so sánh hai bài toán trong buổi duyệt kiến trúc: Tải 1 là đường ống phân tích IoT + chống gian lận nặng nhận 4.000 sự kiện/giây từ một topic Kafka 4 partition (tốn 2 ms CPU/sự kiện, tổng trạng thái 180 GB, cần ghép Kafka + PostgreSQL + S3 và tuyệt đối không được vứt im lặng sự kiện trễ vượt quá watermark). Tải 2 là bản MVP của LabFlow chạy 20 sự kiện/giây trên chiếc VPS duy nhất 6 GB RAM của cuongthai.com. Trong khi đó, bản chạy thử Apache Flink trên staging lộ 3 lỗi: tắt checkpointing (sập là hụt -7 lượt), sự kiện trễ vượt watermark biến mất im lặng, và cổng REST 8081 của Flink JobManager mở trần không xác thực. Quyết định kiến trúc và phương án gia cố Flink nào đúng?",
            "options": [
              "Use Flink for Workload 1 (12 Task Slots beyond 4 Kafka partitions -> 6,000 ev/s, 0 lag, 15 GB/worker; durable distributed Checkpoints + Watermark/Side Output for 0 silent drops + idle-source timeout; lock port 8081 behind private network + auth/proxy and web.submit.enable: false); skip Flink for Workload 2 (20 ev/s on 6 GB VPS — keep Node.js/PostgreSQL/Redis or lean Kafka consumer)|||Dùng Flink cho Tải 1 (12 Task Slots vượt 4 partition -> 6.000 ev/s, lag 0, 15 GB/worker; Checkpoint phân tán bền vững + Watermark/Side Output 0 rơi im lặng + idle-source timeout; khoá cổng 8081 sau mạng riêng + xác thực/proxy và web.submit.enable: false); KHÔNG dựng Flink cho Tải 2 (20 ev/s trên VPS 6 GB — giữ Node.js/PostgreSQL/Redis hoặc consumer gọn nhẹ)",
              "Use Kafka Streams for Workload 1 by deploying 12 instances x 1 thread on the 4-partition topic so all 12 instances share CPU to reach 6,000 ev/s with 0 lag and 15 GB state/worker; and deploy a full Apache Flink cluster onto the 6 GB RAM VPS for Workload 2 so LabFlow is 'future-proof' for high traffic from day one|||Dùng Kafka Streams cho Tải 1 bằng cách chạy 12 bản x 1 luồng trên topic 4 partition để cả 12 bản chia tải đạt 6.000 ev/s, lag 0 và 15 GB/worker; đồng thời dựng luôn một cụm Apache Flink đầy đủ trên VPS 6 GB RAM cho Tải 2 để LabFlow 'sẵn sàng tương lai' cho tải lớn ngay từ ngày đầu",
              "Use Apache Flink for Workload 1 with checkpoints stored on each container's local /tmp disk for fastest recovery and keep JobManager port 8081 open so developers can upload new JARs via Web UI; drop late events past the watermark because Flink has no Side Output mechanism; and also run Flink on the 6 GB VPS for Workload 2|||Dùng Apache Flink cho Tải 1 với checkpoint lưu trên /tmp cục bộ của container để hồi nhanh nhất và mở cổng 8081 của JobManager để dev tải JAR qua Web UI; chấp nhận vứt sự kiện quá watermark vì Flink không có Side Output; đồng thời chạy luôn Flink trên VPS 6 GB cho Tải 2",
              "Use ksqlDB for Workload 1 because ksqlDB automatically decouples compute parallelism beyond the 4 Kafka partitions without repartitioning and natively joins S3 Parquet lakes with PostgreSQL; keep checkpointing disabled on Flink because Kafka offsets alone restore all 180 GB of aggregated state instantaneously after a crash|||Dùng ksqlDB cho Tải 1 vì ksqlDB tự tách độ song song tính toán vượt quá 4 partition Kafka mà không cần repartition và join thẳng kho S3 Parquet với PostgreSQL; tắt checkpointing trên Flink vì chỉ cần Kafka offset là khôi phục tức thì toàn bộ 180 GB trạng thái cộng dồn sau khi sập"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) At 2 ms CPU/event, one worker tops out at 500 ev/s; because Kafka Streams and ksqlDB are capped by the 4 source partitions in a single-stage pipeline (max 4 active workers = 2,000 ev/s < 4,000 ev/s, piling up 20,000 lag in 10s and 45 GB state/worker — so B and D are wrong!), Apache Flink shines on Workload 1: its JobManager/TaskManager architecture decouples compute slots (12 Task Slots = 6,000 ev/s, 0 lag, 15 GB/worker) from source partition count, unifies Kafka + PostgreSQL + S3 connectors, routes late events past the watermark to a Side Output (0 silent drops, paired with table.exec.source.idle-timeout for quiet partitions), and persists barrier-based distributed Checkpoints (Chandy-Lamport snapshots) / Savepoints to durable object storage (S3/R2/HDFS — NEVER ephemeral /tmp, and Kafka offsets alone never restore in-memory aggregated state — so C and D are wrong). (2) Exposing Flink JobManager port 8081 without authentication allows remote JAR upload and Remote Code Execution (RCE); lock port 8081 behind a private network + authentication/reverse proxy and set web.submit.enable: false to disable JAR uploads (Application Mode is a helpful companion deployment option for per-job isolation, but it does NOT close port 8081 or patch the RCE exposure by itself). (3) For Workload 2 (20 ev/s on a single 6 GB RAM VPS where cuongthai.com already saw OOM exit 137 during parallel builds), deploying a separate Flink cluster is pure over-engineering — keep a lean stack until real scale justifies the operational cost.|||A đúng: (1) Với 2 ms CPU/sự kiện, mỗi worker chỉ đạt tối đa 500 ev/s; vì Kafka Streams và ksqlDB bị khoá trần theo 4 partition nguồn ở tầng đọc (tối đa 4 worker chạy = 2.000 ev/s < 4.000 ev/s, tích 20.000 lag sau 10 giây và nhồi 45 GB trạng thái/worker — nên B và D sai!), Apache Flink toả sáng ở Tải 1: kiến trúc JobManager/TaskManager tách rời số Task Slot (12 slot = 6.000 ev/s, lag 0, 15 GB/worker) khỏi số partition nguồn, kết nối đa nguồn/đa đích Kafka + PostgreSQL + S3, đẩy sự kiện quá watermark ra Side Output (0 rơi im lặng, ghép thêm table.exec.source.idle-timeout cho partition vắng), và lưu Checkpoint chụp trạng thái phân tán bằng rào chắn (thuật toán Chandy-Lamport) / Savepoint lên kho đối tượng bền vững (S3/R2/HDFS — TUYỆT ĐỐI không lưu /tmp tạm, và riêng offset Kafka không thể hồi lại trạng thái cộng dồn trong RAM — nên C và D sai). (2) Mở cổng 8081 của Flink JobManager không xác thực cho phép kẻ tấn công tải JAR lên chạy mã từ xa (RCE); cách chặn thật sự là đặt cổng 8081 sau mạng riêng + xác thực/proxy và tắt web.submit.enable: false (Application Mode chỉ là lựa chọn triển khai kèm theo để cô lập từng job, nó KHÔNG đóng cổng 8081 hay tự vá lỗ hổng RCE). (3) Với Tải 2 (20 ev/s trên một VPS 6 GB RAM nơi cuongthai.com từng bị giết OOM exit 137 khi build song song), dựng thêm cụm Flink là sai lầm chọn công nghệ quá cỡ điển hình — hãy giữ hệ thống gọn nhẹ tới khi quy mô thật đòi hỏi."
          },
          {
            "question": "LabFlow stores deposit-wallet delta events (WALLET_TOPUP, DEPOSIT_HOLD, DEPOSIT_RELEASE) for wallet:SV-101 in Kafka and builds a CQRS Read Model (room-stats) from labflow.booking-events. Four staging incidents occur: (1) someone enabled cleanup.policy=compact on the delta event log topic, wiping 5 of 6 events and making replay calculate -100,000 VND instead of +200,000 VND (-300,000 VND drift); (2) another topic kept default 7-day retention, losing 3 early events by Day 10 (-150,000 VND drift); (3) right after creating BOOK-105 (offset 9), the user's browser hits GET /bookings/BOOK-105 while the KTable Read Model is at committedOffset=8 (lag=2), returning HTTP 404 STALE_READ; (4) after fixing a +1 bug in room-stats, rebuilding the projection from offset 0 re-sends 6 duplicate confirmation emails to real students. Which configuration fixes ALL four incidents?|||LabFlow lưu các sự kiện biến động ví cọc (WALLET_TOPUP, DEPOSIT_HOLD, DEPOSIT_RELEASE) của wallet:SV-101 trên Kafka và dựng Mô hình đọc CQRS (room-stats) từ labflow.booking-events. Bốn sự cố xảy ra trên staging: (1) có người bật cleanup.policy=compact lên topic nhật ký sự kiện delta, làm xoá 5/6 sự kiện và khi phát lại tính ra -100.000đ thay vì +200.000đ (lệch -300.000đ); (2) một topic khác giữ mặc định lưu 7 ngày nên tới Ngày 10 mất 3 sự kiện đầu (lệch -150.000đ); (3) ngay sau khi tạo đơn BOOK-105 (offset 9), trình duyệt gọi GET /bookings/BOOK-105 lúc KTable Read Model mới ở committedOffset=8 (lag=2), dính HTTP 404 STALE_READ; (4) sau khi sửa một lỗi cộng thừa +1 trong room-stats, chạy dựng lại projection từ offset 0 lại bắn trùng 6 email xác nhận thật tới sinh viên. Cấu hình nào khắc phục ĐỦ cả bốn sự cố?",
            "options": [
              "(1) Keep cleanup.policy=compact on the delta event log and raise min.cleanable.dirty.ratio=0.99 so events compact less frequently; (2) put a 30-day retention.ms on the event log; (3) add sleep(5000) in the frontend after every POST; (4) keep email sending inside the KTable projection with a manual boolean flag to turn off before rebuilds|||(1) Giữ cleanup.policy=compact trên nhật ký sự kiện delta và tăng min.cleanable.dirty.ratio=0.99 để ít nén hơn; (2) đặt retention.ms 30 ngày cho nhật ký sự kiện; (3) thêm sleep(5000) ở frontend sau mỗi lệnh POST; (4) giữ lệnh gửi email trong projection KTable nhưng gắn cờ tay để tự nhớ tắt trước khi rebuild",
              "(1) Set cleanup.policy=compact,delete on the delta event log so Kafka retains both full history and latest snapshots in a single topic; (2) drop the separate Read Model and scan the raw Kafka partition linearly on every GET /bookings/:id; (3) reset production group rm-room-stats-v1 back to offset 0 in place during maintenance and let confirmation emails resend|||(1) Đặt cleanup.policy=compact,delete trên nhật ký sự kiện delta để Kafka giữ cả lịch sử lẫn snapshot trong một topic; (2) bỏ luôn Mô hình đọc riêng và quét tuyến tính partition Kafka ở mỗi lệnh GET /bookings/:id; (3) reset thẳng consumer group rm-room-stats-v1 về offset 0 tại chỗ lúc bảo trì và để email tự gửi lại",
              "(1) Set delta Event Log to cleanup.policy=delete + retention.ms=-1 + retention.bytes=-1 (use compact ONLY on a separate full-state Snapshot topic); (2) fix 404 STALE_READ via Read-Your-Own-Writes (wait until committedOffset >= 10, i.e., waitForCommitted=10 / optimistic UI); (3) rebuild zero-downtime with a Blue/Green group (rm-room-stats-v2); (4) move emails out of projections into a Notification consumer|||(1) Đặt Event Log delta bằng cleanup.policy=delete + retention.ms=-1 + retention.bytes=-1 (CHỈ dùng compact cho topic Snapshot toàn trạng thái riêng); (2) xử lý 404 STALE_READ bằng Read-Your-Own-Writes (chờ committedOffset >= 10, tức waitForCommitted=10 / UI lạc quan); (3) dựng lại không downtime bằng nhóm Blue/Green (rm-room-stats-v2); (4) tách email khỏi projection sang Notification consumer riêng",
              "(1) Set delta Event Log to cleanup.policy=delete + retention.ms=-1 + retention.bytes=-1; (2) configure Snapshot topics with cleanup.policy=delete and 1-day retention to cap disk usage; (3) update the Read Model synchronously inside the Producer HTTP thread so lag is zero; (4) send emails inside the projection with exactly_once_v2 so replays never duplicate emails|||(1) Đặt Event Log delta bằng cleanup.policy=delete + retention.ms=-1 + retention.bytes=-1; (2) cấu hình topic Snapshot bằng cleanup.policy=delete giữ 1 ngày để chặn đầy đĩa; (3) cập nhật đồng bộ Mô hình đọc ngay trong luồng HTTP Producer để lag bằng 0; (4) gửi email trong projection với exactly_once_v2 để phát lại không gửi trùng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) An Event Sourcing delta log MUST preserve every historical event in sequence — enabling cleanup.policy=compact (or compact,delete) keeps only the last event per key and destroys intermediate topups/holds (-300,000 VND drift — so A and B are wrong!), while finite 7-day or 30-day retention silently drops old history (-150,000 VND drift). Use cleanup.policy=delete with retention.ms=-1 and retention.bytes=-1 (considering Tiered Storage for unbounded disk growth) for the Event Log, and reserve cleanup.policy=compact strictly for a separate full-state Snapshot topic (e.g., v4 = 350,000 VND, so replay only tails v5..v6). (2) CQRS Read Models (KTable / Interactive Queries or DB projections) are eventually consistent; handle 404 STALE_READ cleanly with Read-Your-Own-Writes or optimistic UI, never by linearly scanning raw Kafka partitions on GET or hardcoding sleep(5000). Watch the off-by-one rule: because Kafka's committedOffset is the NEXT offset to read, BOOK-105 at offset 9 is only visible once committedOffset > 9 (committedOffset >= 10, i.e., waitForCommitted = 10 — checking committedOffset >= 9 still misses offset 9!). (3) Rebuild buggy projections zero-downtime by spinning up a fresh Blue/Green consumer group (rm-room-stats-v2) from offset 0 and cutting traffic over once caught up — and NEVER place external side effects (emails, webhooks, payment calls) inside a projection (replaying blasts duplicate real emails to students — echoing the common lesson where a non-production/automated run still sent real outbound emails — and exactly_once_v2 does NOT prevent external SMTP side effects, so D is wrong!).|||C đúng: (1) Nhật ký delta của Event Sourcing BẮT BUỘC giữ trọn từng sự kiện lịch sử theo thứ tự — bật cleanup.policy=compact (hoặc compact,delete) chỉ giữ bản ghi cuối của mỗi khoá và xoá sạch các lệnh nạp/giữ tiền trung gian (lệch -300.000đ — nên A và B sai!), còn giữ thời hạn 7 ngày hay 30 ngày đều âm thầm xoá mất lịch sử cũ (lệch -150.000đ). Hãy đặt cleanup.policy=delete kèm retention.ms=-1 và retention.bytes=-1 (kết hợp Tiered Storage nếu đĩa tăng dài hạn) cho Event Log, và CHỈ dành cleanup.policy=compact cho một topic Snapshot toàn trạng thái riêng (ví dụ v4 = 350.000đ để khi phát lại chỉ đọc nối đuôi v5..v6). (2) Mô hình đọc CQRS (KTable / Interactive Queries hoặc bảng CSDL chiếu) có độ trễ nhất quán cuối cùng; hãy xử lý 404 STALE_READ gọn bằng Read-Your-Own-Writes hoặc hiển thị lạc quan, không quét tuyến tính partition Kafka trên mỗi lệnh GET hay gắn cứng sleep(5000). Lưu ý tránh lệch 1 offset: vì committedOffset trong Kafka là offset KẾ TIẾP sẽ đọc, bản ghi BOOK-105 ở offset 9 chỉ nhìn thấy khi committedOffset > 9 (tức committedOffset >= 10, waitForCommitted = 10 — so committedOffset >= 9 thì bản ghi 9 vẫn chưa xử lý!). (3) Khi sửa lỗi projection, hãy dựng mới không downtime bằng consumer group Blue/Green (rm-room-stats-v2) đọc từ offset 0 rồi chuyển lưu lượng khi đuổi kịp — và TUYỆT ĐỐI không đặt tác dụng phụ bên ngoài (email, webhook, gọi cổng thanh toán) trong projection (chạy lại sẽ bắn trùng email thật tới sinh viên — tương tự bài học hay gặp khi môi trường không phải production / lượt chạy tự động vẫn gửi email thật ra ngoài — còn exactly_once_v2 KHÔNG hề chặn được tác dụng phụ SMTP bên ngoài, nên D sai!)."
          },
          {
            "question": "In LabFlow's Milestone 8 audit (Ticket LF-801), two teaching assistants submit concurrent DEPOSIT_HOLD requests for 150,000 VND each against wallet:SV-101 (balance 200,000 VND, current version 2). When using raw Kafka directly as the Event Store: (1) reading wallet:SV-101's 2 events forces scanning 10,002 background records across the partition; (2) both concurrent requests append to Kafka despite enable.idempotence=true, driving the balance to -100,000 VND (broken invariant!). Meanwhile, a PR introduces mutation M2_NO_GRACE_AND_SUPPRESS into the Milestone 8 stream pipeline, and the team asks whether unit mocks are enough for CI. Which architecture and verification strategy is completely sound?|||Trong đợt kiểm toán Mốc dự án 8 của LabFlow (Ticket LF-801), hai trợ giảng bấm song song hai yêu cầu DEPOSIT_HOLD 150.000đ vào ví wallet:SV-101 (số dư 200.000đ, phiên bản hiện tại là 2). Khi dùng trực tiếp Kafka trần làm Event Store: (1) muốn đọc 2 sự kiện của wallet:SV-101 phải quét hết 10.002 bản ghi nền trong cả partition; (2) cả hai yêu cầu đồng thời đều ghi nối thành công vào Kafka dù đã bật enable.idempotence=true, đẩy số dư xuống -100.000đ (vỡ bất biến!). Song song đó, một PR cài đột biến M2_NO_GRACE_AND_SUPPRESS vào đường ống luồng Mốc 8, và đội hỏi chỉ chạy unit test mock trong CI có đủ không. Kiến trúc và chiến lược kiểm định nào vững chắc hoàn toàn?",
            "options": [
              "Turn Kafka into a complete Event Store by creating one dedicated Kafka topic per wallet (millions of topics for O(1) lookup), enabling Kafka Transactions + enable.idempotence=true to enforce expectedVersion=2 across concurrent requests, and relying on mocked unit tests because real PostgreSQL tests are too slow for CI|||Biến Kafka thành Event Store hoàn chỉnh bằng cách tạo riêng mỗi ví một topic Kafka (hàng triệu topic để đọc O(1)), bật Kafka Transactions + enable.idempotence=true để ép kiểm tra expectedVersion=2 giữa hai request song song, và chỉ cần unit test mock vì test PostgreSQL thật quá chậm cho CI",
              "Use the Hybrid architecture because raw Kafka lacks per-entity OCC (expectedVersion) and O(1) entity reads: PostgreSQL Write Side with UNIQUE(aggregate_id, version) (index scan 2 rows, blocks Request-B with SQLSTATE 23505, balance=50,000 VND) + Outbox -> Debezium CDC -> Kafka -> Read Models; verify Milestone 8 on real PG14 + disk checkpoints with M2_NO_GRACE_AND_SUPPRESS mutation checks|||Dùng kiến trúc Lai vì Kafka trần thiếu OCC theo thực thể (expectedVersion) và không đọc được O(1): tầng ghi PostgreSQL có UNIQUE(aggregate_id, version) (index scan 2 dòng, chặn Request-B bằng SQLSTATE 23505, giữ 50.000đ) + Outbox -> Debezium CDC -> Kafka -> Read Models; kiểm định Mốc 8 trên PG14 + Checkpoint đĩa thật kèm đột biến M2_NO_GRACE_AND_SUPPRESS",
              "Keep raw Kafka as the Event Store and expand labflow.wallet-events from 4 to 16 partitions dynamically whenever partition scanning slows down; add a 1-second sleep between concurrent producer sends so two holds cannot collide; and accept green CI whenever safe mode passes without running failure-mutation checks|||Giữ nguyên Kafka trần làm Event Store và tăng động labflow.wallet-events từ 4 lên 16 partition mỗi khi quét partition bị chậm; thêm sleep 1 giây giữa các lần producer gửi để hai lệnh giữ tiền không đụng nhau; và chấp nhận CI xanh ngay khi chế độ safe qua bài mà không cần chạy kiểm thử đột biến lỗi",
              "Use PostgreSQL as the Write Side without a UNIQUE(aggregate_id, version) constraint (relying on application-level SELECT before INSERT under default Read Committed), dual-write directly to Kafka right after COMMIT without an Outbox table, and run Milestone 8 checks only against in-memory JavaScript arrays in CI|||Dùng PostgreSQL làm tầng ghi nhưng bỏ ràng buộc UNIQUE(aggregate_id, version) (chỉ SELECT rồi INSERT ở ứng dụng dưới mặc định Read Committed), ghi thẳng sang Kafka ngay sau COMMIT không cần bảng Outbox, và chỉ chạy kiểm định Mốc 8 trên mảng JavaScript trong RAM ở CI"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) Raw Kafka is a distributed commit log, NOT a complete Event Store: it has NO per-entity Optimistic Concurrency Control (expectedVersion check on append), cannot read one entity's history in O(1) without scanning all unrelated keys in the partition (10,002 rows for 2 events), cannot scale to millions of per-entity topics (metadata/controller blowup — so A is wrong), and expanding partitions breaks key-to-partition replay ordering (so C is wrong). Note that enable.idempotence=true and Kafka Transactions only deduplicate retries / commit producer batches — they NEVER compare an entity's expectedVersion across two concurrent HTTP requests! (2) The production Hybrid architecture puts a Write Side Event Store in PostgreSQL with a composite index & constraint UNIQUE(aggregate_id, version) (reads 2 rows via Index/Bitmap Scan instead of scanning 10,002, and blocks the losing concurrent hold with SQLSTATE 23505 — keeping balance=50,000 VND and 0 negative balances; a plain SELECT+INSERT under Read Committed without UNIQUE still suffers a race condition, and dual-writing to Kafka after COMMIT loses events on crash without Outbox — so D is wrong). (3) Writing domain_events + outbox_events in one PostgreSQL transaction and streaming via Debezium CDC feeds Kafka's CQRS Read Models cleanly, while running Milestone 8 on real PostgreSQL 14 + real disk checkpoints AND mutation testing (M2_NO_GRACE_AND_SUPPRESS failing check #4) proves CI catches real regressions.|||B đúng: (1) Kafka trần là nhật ký phân tán chứ KHÔNG phải Event Store hoàn chỉnh: nó không có khoá lạc quan theo thực thể (kiểm tra expectedVersion khi ghi nối), không đọc được lịch sử một thực thể trong O(1) mà phải quét hết bản ghi của khoá khác trong partition (10.002 dòng chỉ để lấy 2 sự kiện), không thể mở rộng tới hàng triệu topic theo từng thực thể (vỡ metadata/controller — nên A sai), và tăng số partition sẽ phá vỡ thứ tự phát lại theo khoá (nên C sai). Lưu ý enable.idempotence=true và Kafka Transactions chỉ chống trùng mạng/gộp lô của producer chứ KHÔNG BAO GIỜ so sánh expectedVersion của một ví giữa hai request HTTP song song! (2) Kiến trúc Lai chuẩn production đặt Event Store tầng ghi trên PostgreSQL với chỉ mục và ràng buộc UNIQUE(aggregate_id, version) (Index/Bitmap Scan đọc đúng 2 dòng thay vì quét 10.002, và chặn cứng lệnh giữ tiền thua cuộc bằng SQLSTATE 23505 — giữ số dư 50.000đ và 0 lần âm ví; còn chỉ SELECT+INSERT dưới Read Committed mà bỏ UNIQUE vẫn dính race condition, và ghi thẳng Kafka sau COMMIT không qua Outbox sẽ mất/lệch tin khi sập — nên D sai). (3) Ghi domain_events + outbox_events trong cùng một giao dịch PostgreSQL rồi kéo qua Debezium CDC nuôi sạch các Mô hình đọc CQRS trên Kafka, trong khi kiểm định Mốc 8 trên PostgreSQL 14 thật + tệp Checkpoint đĩa thật KÈM kiểm thử đột biến (M2_NO_GRACE_AND_SUPPRESS làm rớt kiểm tra #4) chứng minh CI bắt được lỗi thật."
          }
        ]
      },
    },
  ],
};
