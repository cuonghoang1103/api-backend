/**
 * kafka — Chapter 7 — Kafka Connect and change data capture / Chương 7 — Kafka Connect và CDC
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kafka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 7 — Kafka Connect and change data capture|||Chương 7 — Kafka Connect và CDC",
  description: "Đồng bộ CSDL và hệ thống khác mà không tự viết code.",
  lessons: [
    {
      title: "7.1 — Kafka Connect: sources and sinks|||7.1 — Kafka Connect: nguồn và đích",
      slug: "kafka-7-1-connect",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu kiến trúc Kafka Connect từ gốc: Source và Sink Connector, Worker, Task, Converter, SMT, DLQ, chế độ phân tán với 3 topic nội bộ dạng compact, REST API cổng 8083 và bảo mật ConfigProvider.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · Kafka Connect and change data capture</span>
<h2>Kafka Connect turns data plumbing into JSON configuration — so Workers, Tasks, Converters, and three compacted topics handle fault-tolerant sync for you</h2>
<p class="lead">Across Chapter 6 (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>), you wrote Spring Boot and Node.js applications for LabFlow's business logic. Now suppose LabFlow also needs to stream PostgreSQL room-booking changes into Kafka, push booking events into Elasticsearch for search, archive audit logs to object storage, and refresh Redis caches — without maintaining four bespoke glue microservices. That is what <strong>Kafka Connect</strong> solves. In this lesson you will learn the full architecture of <strong>Source</strong> and <strong>Sink</strong> connectors, how <strong>Workers</strong>, <strong>Connectors</strong>, <strong>Tasks</strong>, <strong>Converters</strong>, and <strong>Single Message Transforms (SMTs)</strong> fit together, how <strong>Distributed Mode</strong> achieves fault tolerance through <strong>three compacted internal topics</strong> and cooperative rebalancing, how to operate and secure the <strong>REST API (port 8083)</strong> with <strong>ConfigProvider</strong>, and you will verify every trap with three runnable Node.js simulations.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1 — Your first Compose file</a>, <a href="/courses/docker/learn?lessonSlug=dk-11-1-restart">Docker 11.1 — Restart policies &amp; surviving restarts</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Queues &amp; Background Jobs 1.2 — Workers and concurrency</a>, and <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">API Design 10.2 — Queues and workers</a>: you already know how containers run side by side in Docker Compose and what a generic background job worker looks like. We will <strong>not</strong> repeat basic Docker Compose syntax or BullMQ job workers here — instead, we focus exclusively on <strong>Kafka Connect</strong>: why a Connect Worker differs from a job-queue worker, how Connectors split work into Tasks, how Converters and SMTs transform records in flight, and how Distributed Mode coordinates a self-healing cluster on top of Kafka itself.</p></div>

<h3>1. Why Kafka Connect exists: stop writing fragile glue code for every database and sink</h3>
<p>Imagine running a factory with a high-speed conveyor belt in the middle (your Kafka cluster). Every month, a new warehouse or partner system arrives: PostgreSQL, Elasticsearch, S3/R2 object storage, ClickHouse, Redis. Without a standard adapter, your backend team has to hand-wire custom producer and consumer scripts for every single pair — and each custom script has to re-implement offset tracking, retry with backoff, dead-letter handling, serialization, secret management, graceful shutdown, and horizontal scaling from scratch. In a real team, those "quick sync scripts" quietly rot into the most brittle code in production.</p>
<p>Introduced in <strong>Apache Kafka 0.9</strong>, <strong>Kafka Connect</strong> is the <strong>standardized adapter plug system</strong> built directly into the Kafka ecosystem. Instead of writing and deploying a new Node.js or Spring Boot service just to copy data into or out of Kafka, you run a reusable cluster of <strong>Connect Workers</strong>, drop battle-tested connector plugins onto their plugin path, and declare each data pipeline as a small <strong>JSON configuration</strong> submitted over HTTP. Kafka Connect divides every integration into two clean directions:</p>
<ul>
  <li><strong>Source Connector:</strong> pulls data <em>from</em> an external system (such as PostgreSQL's WAL — Write-Ahead Log, the sequential change log of database commits — via Debezium, a database table, or a file stream) and writes records <em>into</em> Kafka topics. Under the hood, its tasks wrap a standard <strong>Kafka Producer</strong> and store external source progress in Connect's own internal offset topic.</li>
  <li><strong>Sink Connector:</strong> reads records <em>from</em> Kafka topics and writes them <em>into</em> an external system (such as Elasticsearch, S3/R2, Redis, or a data warehouse). Under the hood, its tasks wrap a standard <strong>Kafka Consumer</strong> belonging to consumer group <code>connect-&lt;connector-name&gt;</code>, committing Kafka offsets into <code>__consumer_offsets</code> just like the consumers you built in <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a>.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. External Source</span><span class="lz-t">LabFlow PostgreSQL</span><span class="lz-d">Stores bookings, rooms, and equipment rows. Changes are captured without modifying business APIs (covered in depth in Lesson 7.2).</span></div>
  <div class="lz-step"><span class="lz-k">2. Source Connector</span><span class="lz-t">Source Task &rarr; SMT &rarr; Converter</span><span class="lz-d">Reads source changes, transforms records via SMTs, serializes bytes via a Converter, and publishes to Kafka while saving source offsets in <code>connect-offsets</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Kafka Cluster</span><span class="lz-t"><code>labflow.bookings</code> (6 partitions)</span><span class="lz-d">Durable partitioned log decoupling upstream producers from all downstream sinks and microservices.</span></div>
  <div class="lz-step"><span class="lz-k">4. Sink Connectors</span><span class="lz-t">Converter &rarr; SMT &rarr; Sink Task (+ DLQ)</span><span class="lz-d">Independent connector groups read the same topic, decode bytes, run SMTs, and deliver to Elasticsearch, S3/R2, or Redis (Lesson 7.4), routing poison records to a DLQ.</span></div>
</div>

<p>Before comparing Kafka Connect against Spring/Node clients and Kafka Streams, let us open the hood first so terms like <strong>Task</strong>, <strong>Converter</strong>, and <strong>SMT</strong> are crystal clear — we will put the full tool-choice table right at the end of Section 2.</p>

<h3>2. Inside Kafka Connect: Worker, Connector, Task, Converter, SMT, and Sink DLQ</h3>
<p>First, trace the exact <strong>order in which a single record moves through Kafka Connect</strong>. Notice the mirror symmetry between the Source side and the Sink side — beginners mix this up constantly: on the <strong>Source</strong> side, <strong>SMT runs <em>before</em> the Converter</strong> (while data is still structured); on the <strong>Sink</strong> side, <strong>Converter runs <em>before</em> SMT</strong> (bytes must be decoded into a structured record first):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Source Task</span><span class="lz-t"><code>poll()</code> &rarr; <code>ConnectRecord</code></span><span class="lz-d">Reads external rows/events and emits a <code>ConnectRecord</code> (Connect's internal, format-neutral record object holding key, value, schema, and metadata).</span></div>
  <div class="lz-step"><span class="lz-k">2. Source SMT</span><span class="lz-t">Runs BEFORE Converter</span><span class="lz-d">Stateless single-record transforms (mask PII, drop columns, rename target topic) operate on structured fields inside <code>ConnectRecord</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Source Converter</span><span class="lz-t"><code>ConnectRecord</code> &rarr; bytes</span><span class="lz-d">Serializes key and value into raw Kafka bytes (JSON, Avro, Protobuf, or String) for the internal Producer.</span></div>
  <div class="lz-step"><span class="lz-k">4. Kafka Topic</span><span class="lz-t">Raw byte log</span><span class="lz-d">Brokers store opaque key/value byte arrays across partitions — completely unaware of Connect's internal record model.</span></div>
  <div class="lz-step"><span class="lz-k">5. Sink Converter</span><span class="lz-t">Runs BEFORE SMT</span><span class="lz-d">Deserializes Kafka bytes back into a structured <code>ConnectRecord</code> (this is where <code>JsonConverter</code> checks <code>schemas.enable</code>).</span></div>
  <div class="lz-step"><span class="lz-k">6. Sink SMT &rarr; Sink Task</span><span class="lz-t">Transform &rarr; <code>put()</code> (+ DLQ)</span><span class="lz-d">Applies Sink-side SMTs, then hands batches to <code>SinkTask.put()</code> to write to the target system — routing bad records to DLQ when enabled.</span></div>
</div>

<h4>Execution hierarchy: Worker, Connector, and Task</h4>
<p>Think of a Kafka Connect cluster like a <strong>port logistics crew moving shipping containers between trucks and a cargo train (Kafka)</strong>:</p>
<ul>
  <li><strong>Worker:</strong> the actual running JVM process (a container or VM). One Worker can host tasks belonging to many different connectors at the same time. Workers provide CPU, memory, the plugin classpath, and — in distributed mode — the REST API.</li>
  <li><strong>Connector:</strong> a logical configuration instance (for example, <code>labflow-pg-source</code> or <code>labflow-es-sink</code>). Its job is to inspect the external system or topic metadata and <strong>plan how to divide work into Task configurations</strong>. Crucially, <em>a Connector does not copy data rows itself</em>!</li>
  <li><strong>Task:</strong> the real parallel execution unit (a thread inside a Worker) that executes <code>poll()</code> (for <code>SourceTask</code>) or <code>put()</code> (for <code>SinkTask</code>) to move records. You set an upper bound with <strong><code>tasks.max</code></strong>, yet two strict physical ceilings apply:
    <ul>
      <li>For a <strong>Sink Connector</strong>, each Task runs a Kafka consumer inside consumer group <code>connect-&lt;connector-name&gt;</code>. Because one partition is assigned to at most one consumer in a group (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>), setting <code>tasks.max=12</code> on a 6-partition topic creates <strong>6 idle tasks doing nothing</strong> while still consuming JVM threads and memory.</li>
      <li>For a <strong>Source Connector</strong>, the Connector itself decides how many tasks make sense up to <code>tasks.max</code>: a table-polling connector reading 3 tables creates at most 3 tasks even if <code>tasks.max=4</code>, and a Debezium PostgreSQL connector reading one logical WAL stream uses 1 task (more in <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>).</li>
    </ul>
  </li>
</ul>

<h4>Data pipeline inside each Task: Converter, SMT, and Error handling / Sink DLQ</h4>
<ul>
  <li><strong>Converter:</strong> translates between Kafka Connect's internal <code>ConnectRecord</code> object and raw bytes on Kafka topics (<code>key.converter</code>, <code>value.converter</code>). Common converters are <code>StringConverter</code>, <code>JsonConverter</code>, and Schema Registry-backed <code>AvroConverter</code> / <code>ProtobufConverter</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>). <strong>Critical default trap:</strong> <code>org.apache.kafka.connect.json.JsonConverter</code> defaults to <strong><code>schemas.enable=true</code></strong>, which expects every JSON message to wrap a verbose <code>{"schema": {...}, "payload": {...}}</code> envelope! When your Node.js or Spring Boot service publishes plain UTF-8 JSON without that wrapper, a Sink Connector with default <code>JsonConverter</code> crashes immediately on offset 0 with a <code>DataException</code> unless you explicitly set <code>value.converter.schemas.enable=false</code>.</li>
  <li><strong>SMT — Single Message Transform:</strong> a lightweight, stateless chain of filters/mutators applied to one <code>ConnectRecord</code> at a time — <em>before</em> the Converter on a Source Connector, and <em>after</em> the Converter on a Sink Connector. Built-in SMTs cover common plumbing without custom code: <code>MaskField</code> (replaces an entire field's value with the type's empty/zero default such as <code>""</code> or <code>0</code>, or with a fixed literal string set via <code>replacement</code> such as <code>"***@masked"</code> — it does <em>not</em> partially preserve email domains; partial masking requires a custom SMT or source-side masking, since <code>RegexRouter</code> only rewrites topic names), <code>ReplaceField</code> (drop or rename internal columns), <code>RegexRouter</code> (rewrite topic names), <code>InsertField</code> (stamp ingestion timestamps), and specialized plugin SMTs like Debezium's <code>OutboxEventRouter</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>). Rule of thumb: SMTs see <strong>one record at a time</strong> — never use SMTs for multi-record joins, lookups against slow databases, or windowed counts.</li>
  <li><strong>Error handling, Retries, Logging &amp; Dead Letter Queue (DLQ):</strong> by default, <strong><code>errors.tolerance=none</code></strong> — the very first malformed record or converter failure transitions the Task to <strong><code>FAILED</code></strong> and halts processing on its assigned partitions until an operator intervenes! For transient sink/network glitches, configure <strong><code>errors.retry.timeout</code></strong> (default <code>0</code> ms = no retry; e.g., set <code>300000</code> ms to retry for 5 minutes) and <strong><code>errors.retry.delay.max.ms</code></strong> (default <code>60000</code> ms max backoff between retries). When enabling <strong><code>errors.tolerance=all</code></strong> on a Sink Connector, always pair it with two visibility layers: (1) <strong>error logging</strong> via <strong><code>errors.log.enable=true</code></strong> (and <strong><code>errors.log.include.messages=true</code></strong> in dev or on non-PII topics — keep it <code>false</code> when raw payloads contain unmasked PII), which is your primary detection layer if a DLQ is not configured; and (2) a <strong>Sink DLQ</strong> via <strong><code>errors.deadletterqueue.topic.name</code></strong> and <strong><code>errors.deadletterqueue.context.headers.enable=true</code></strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>). <strong>Exact DLQ scope:</strong> Kafka Connect's built-in DLQ applies specifically to <strong>Sink Connectors</strong> for errors during <strong>convert (deserialization), transform (SMT), and sink <code>put()</code></strong> (when the sink connector reports errant records via <code>ErrantRecordReporter</code>; uncaught non-retriable exceptions in <code>put()</code> still fail the Task). Source Connectors do not have a built-in Sink DLQ and rely on <code>errors.tolerance</code>, <code>errors.log.*</code>, or source-side handling.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Plugin Path (JARs)</span><span class="lz-v">Connector, Converter, and SMT plugins loaded in isolated classloaders (Java's class-loading isolation so two plugins depending on different library versions never collide) from <code>plugin.path</code> (immutable inside your Docker image in production).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Connector &amp; Tasks</span><span class="lz-v">Connector plans task configs (capped by <code>tasks.max</code>); SourceTasks/SinkTasks run parallel threads executing <code>poll()</code> or <code>put()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. SMT Chain</span><span class="lz-v">Ordered stateless transforms (<code>MaskField</code>, <code>ReplaceField</code>, <code>RegexRouter</code>) modifying one <code>ConnectRecord</code> at a time (before Converter on Source; after Converter on Sink).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Converters</span><span class="lz-v"><code>key.converter</code> &amp; <code>value.converter</code> encode/decode bytes (<code>JsonConverter</code> with <code>schemas.enable</code>, or Avro/Protobuf with Schema Registry).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Kafka Clients + DLQ</span><span class="lz-v">Standard Kafka Producer (Source) / Consumer group <code>connect-&lt;name&gt;</code> (Sink) + retries (<code>errors.retry.*</code>), error logs, and Sink DLQ routing on <code>errors.tolerance=all</code>.</span></div>
</div>

<h4>Demo 1 (real runnable Node.js simulation): Source &rarr; SMT &rarr; Converter &rarr; Kafka &rarr; Converter &rarr; SMT &rarr; Sink + DLQ</h4>
<p>Run this standalone Node.js simulation to compare three configurations side by side on 6 LabFlow booking records (including student emails and 1 malformed JSON payload at offset 3). Numbers below were measured on the authoring machine (macOS arm64, Node v22.23.3) — your machine will match the exact record counts:</p>

<pre><code class="language-bash">node chay/kafka-7-1-connect/01-mo-phong-source-sink-converter-smt.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-7-1-connect/01-mo-phong-source-sink-converter-smt.mjs</span>
<span class="tok-comment">// Matches real MaskField$Value: replaces the whole field with replacement (does not keep the email domain)</span>
function applySmts(record, { maskPii, maskReplacement = '***@masked', dropInternal, routePrefix }) {
  const value = { ...record.value };
  if (maskPii &amp;&amp; typeof value.studentEmail === 'string') {
    value.studentEmail = maskReplacement;
  }
  if (dropInternal) delete value.internalNote;
  const topic = &#96;&#36;{routePrefix}.&#36;{record.sourceTable}&#96;;
  return { ...record, topic, value };
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Kafka Connect: Source -&gt; SMT -&gt; Converter -&gt; Kafka -&gt; Converter -&gt; SMT -&gt; Sink + DLQ
Môi trường đo: darwin arm64, Node v22.23.3

=== Kich ban A (SAI): mac dinh schemas.enable=true + errors.tolerance=none ===
  Cau hinh Sink : schemas.enable=true | errors.tolerance=none | maskPii=false | dlq=false
  Source offset : connect-offsets[source:bookings]=106 (tong=6 ban ghi)
  Sink Task     : state=FAILED | synced=0 | dlq=0 | committedOffset=0 | lag=6 | piiLo=0
  Ly do FAILED  : offset=0: DataException: JsonConverter with schemas.enable=true requires "schema" and "payload" fields

=== Kich ban B (NUA VOI): schemas.enable=false, nhung errors.tolerance=none + khong che PII ===
  Cau hinh Sink : schemas.enable=false | errors.tolerance=none | maskPii=false | dlq=false
  Source offset : connect-offsets[source:bookings]=106 (tong=6 ban ghi)
  Sink Task     : state=FAILED | synced=3 | dlq=0 | committedOffset=3 | lag=3 | piiLo=3
  Ly do FAILED  : offset=3: Expected property name or '}' in JSON at position 1 (line 1 column 2)
  Mau ban ghi 1 : topic=labflow.synced.bookings | id=101 | room=LAB-A101 | email=cuong.se@fptu.edu.vn

=== Kich ban C (CHUAN): schemas.enable=false + SMT MaskField (replacement="***@masked") + errors.tolerance=all + DLQ ===
  Cau hinh Sink : schemas.enable=false | errors.tolerance=all | maskPii=true | dlq=true
  Source offset : connect-offsets[source:bookings]=106 (tong=6 ban ghi)
  Sink Task     : state=RUNNING | synced=5 | dlq=1 | committedOffset=6 | lag=0 | piiLo=0
  Mau ban ghi 1 : topic=labflow.synced.bookings | id=101 | room=LAB-A101 | email=***@masked
  Mau DLQ       : topic=labflow.connect-sink-dlq | offsetGoc=3 | raw={broken_json</div>

<p>Read those three results side by side. In <strong>Scenario A</strong>, forgetting <code>schemas.enable=false</code> crashes the Sink Task on offset 0 before a single record moves (<code>synced=0</code>, <code>lag=6</code>). In <strong>Scenario B</strong>, plain JSON parses fine for offsets 0–2 (leaking 3 raw student emails because no PII masking SMT was attached), then offset 3's broken JSON kills the Task with <code>errors.tolerance=none</code>, stranding healthy records at offsets 4 and 5 (<code>lag=3</code>). In <strong>Scenario C</strong>, disabling schema envelopes, masking <code>studentEmail</code> with <code>MaskField&#36;Value</code> (<code>replacement="***@masked"</code>, replacing the entire string as real <code>MaskField</code> does — if you wanted to preserve the <code>@fptu.edu.vn</code> domain, you would write a custom SMT or mask at the source), and enabling <code>errors.tolerance=all</code> with a Sink DLQ delivers all 5 valid records with <code>piiLo=0</code>, isolates the 1 poison record in <code>labflow.connect-sink-dlq</code>, and keeps the Task <code>RUNNING</code> at <code>lag=0</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Leaving <code>JsonConverter</code> at <code>schemas.enable=true</code> for plain JSON topics, OR setting <code>errors.tolerance=all</code> WITHOUT configuring a DLQ topic or error logging.</strong> Both extremes hurt you. Leaving <code>schemas.enable=true</code> causes instant <code>DataException</code> crashes against plain JSON from Node.js/Spring producers. Conversely, turning on <code>errors.tolerance=all</code> <em>without</em> <code>errors.deadletterqueue.topic.name</code> (and without <code>errors.log.enable=true</code>) tells Kafka Connect to <strong>silently drop</strong> every failing record while advancing the committed offset — your dashboard stays green while data vanishes forever! Always pair <code>errors.tolerance=all</code> with a DLQ topic, error logging, context headers, and an alert on DLQ message count.</p></div>

<h4>Now that you know Tasks, Converters, and SMTs: when to pick Kafka Connect vs. app clients vs. Kafka Streams</h4>
<p>A common beginner mistake is forcing complex business logic into Kafka Connect SMTs — or conversely, hand-writing Node.js/Spring sync workers for work Connect already handles out of the box. Use this decision table to pick the right tool:</p>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Kafka Connect (Chapter 7)</th>
      <th>Spring Kafka / Node.js KafkaJS (Chapter 6)</th>
      <th>Kafka Streams (Chapter 8)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Primary job</td>
      <td>Standardized ingestion &amp; export between Kafka and external systems</td>
      <td>Custom business logic, domain workflows, external business HTTP APIs</td>
      <td>Continuous stateful stream computation: Kafka &rarr; Kafka (joins, windows, aggregations)</td>
    </tr>
    <tr>
      <td>How you build it</td>
      <td>Declarative JSON config + prebuilt connector plugins (minimal/no app code)</td>
      <td>Application code in Java/Spring Boot or TypeScript/Node.js</td>
      <td>Java Streams topology embedded inside your service</td>
    </tr>
    <tr>
      <td>Transformations</td>
      <td>Light, stateless, single-record SMTs only (mask, drop, rename, route)</td>
      <td>Arbitrary business rules, DB transactions, notifications, payment calls</td>
      <td>Stateful aggregations, tumbling/hopping/session windows, stream-table joins</td>
    </tr>
    <tr>
      <td>LabFlow example</td>
      <td>Capture PostgreSQL tables via CDC (7.2), sink events to Elasticsearch/S3/Redis (7.4)</td>
      <td>Compute late-return penalties, send user emails/push notifications, enforce booking rules</td>
      <td>Count live room utilization per 5-minute window (<a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a>)</td>
    </tr>
  </tbody>
</table>

<h3>3. Standalone vs. Distributed Mode: three compacted internal topics, Rebalancing, and fault tolerance</h3>
<p>Kafka Connect ships with two runtime modes — and choosing the wrong one in production is a classic rookie mistake:</p>
<ul>
  <li><strong>Standalone mode (<code>connect-standalone.sh</code>):</strong> runs a single Worker process configured by local <code>.properties</code> files. Source offsets are saved to a local disk file (<code>offset.storage.file.filename</code>). There is <strong>no failover</strong> and <strong>no horizontal scaling</strong>. If that container dies or gets redeployed on ephemeral storage, the offset file disappears and your Source Connector either stops or replays everything from scratch. Use Standalone strictly for quick local prototyping.</li>
  <li><strong>Distributed mode (<code>connect-distributed.sh</code>):</strong> runs a cluster of multiple stateless Worker processes sharing one <strong><code>group.id</code></strong> (for example, <code>labflow-connect-cluster</code>). Notice the elegance of Kafka Connect's design: <strong>Workers coordinate using Kafka's own consumer group protocol</strong>, and they store <em>zero</em> durable state on local disk. Instead, the entire cluster persists its shared brain inside <strong>three internal Kafka topics</strong> — all three <strong>MUST use <code>cleanup.policy=compact</code></strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>) so Kafka retains the latest state for every key indefinitely rather than deleting it after 7 days:
    <ol>
      <li><strong><code>config.storage.topic</code> (e.g., <code>connect-configs</code>):</strong> stores connector and task configurations. <strong>Must have exactly 1 partition</strong> and <code>cleanup.policy=compact</code> (and <code>replication.factor=3</code> in production). Why strictly 1 partition? Because every Worker reads this topic from start to end to build the identical ordered history of configuration updates — multiple partitions would break global ordering across workers!</li>
      <li><strong><code>offset.storage.topic</code> (e.g., <code>connect-offsets</code>):</strong> stores external source offsets — such as last row ID, file position, or PostgreSQL LSN (Log Sequence Number, the sequential byte position inside the database's WAL) — for <strong>Source Connectors</strong>. Multiple partitions (commonly 25), <code>cleanup.policy=compact</code>. Remember: <strong>Sink Connectors</strong> do <em>not</em> store their Kafka read offsets here — they commit into Kafka's standard <code>__consumer_offsets</code> topic under group <code>connect-&lt;connector-name&gt;</code>.</li>
      <li><strong><code>status.storage.topic</code> (e.g., <code>connect-status</code>):</strong> stores the live status (<code>RUNNING</code>, <code>PAUSED</code>, <code>FAILED</code>, <code>UNASSIGNED</code>) of every connector and task so any Worker answering <code>GET /connectors/&lt;name&gt;/status</code> knows the whole cluster's state. Multiple partitions (commonly 5), <code>cleanup.policy=compact</code>.</li>
    </ol>
  </li>
</ul>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Standalone Mode</th>
      <th>Distributed Mode (Production standard)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Number of Workers</td>
      <td>Exactly 1 process</td>
      <td>N stateless processes sharing one <code>group.id</code></td>
    </tr>
    <tr>
      <td>Configuration management</td>
      <td>Local <code>.properties</code> files on disk</td>
      <td>REST API (port 8083) persisted in compacted <code>connect-configs</code> (1 partition)</td>
    </tr>
    <tr>
      <td>Source offset storage</td>
      <td>Local file (<code>offset.storage.file.filename</code>)</td>
      <td>Compacted Kafka topic (<code>connect-offsets</code>), replicated across brokers</td>
    </tr>
    <tr>
      <td>When a Worker dies</td>
      <td>All connectors &amp; tasks stop until manual restart</td>
      <td>Group coordinator triggers <strong>Incremental Cooperative Rebalance</strong>; only dead worker's tasks move to healthy workers</td>
    </tr>
    <tr>
      <td>When to use</td>
      <td>Quick local experiments on your laptop only</td>
      <td>Staging, production, and any Docker/Kubernetes deployment needing durability</td>
    </tr>
  </tbody>
</table>

<h4>How Distributed Rebalancing recovers a crashed Worker (including the default 5-minute delay!)</h4>
<p>Just like modern Kafka consumers (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>), distributed Kafka Connect uses <strong>Incremental Cooperative Rebalancing</strong>. When <code>worker-2</code> dies from an OOM kill (Out-Of-Memory — the OS killing a process that exceeds its RAM limit) or node reboot, healthy tasks on <code>worker-1</code> and <code>worker-3</code> stay running without interruption. However, orphaned tasks from <code>worker-2</code> are <strong>NOT reassigned instantly</strong>: after detecting the dead worker (roughly <strong><code>session.timeout.ms</code></strong>, default 10 seconds), the Connect leader intentionally waits up to <strong><code>scheduled.rebalance.max.delay.ms</code></strong> (default <strong><code>300000</code> ms = 5 minutes</strong>) to see if <code>worker-2</code> comes back (for example, during a rolling restart). While waiting, orphaned CDC or sink tasks stay <code>UNASSIGNED</code> and their streams pause:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Worker-2 crashes (detected after <code>session.timeout.ms</code>)</div><div class="lz-nsub">After missed heartbeats exceed the worker's <code>session.timeout.ms</code> (default 10s), the coordinator marks <code>worker-2</code> gone from <code>labflow-connect-cluster</code>. Healthy tasks on <code>worker-1</code> and <code>worker-3</code> remain <code>RUNNING</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Leader waits up to <code>scheduled.rebalance.max.delay.ms</code> (default 300000 ms)</div><div class="lz-nsub">Instead of immediately reshuffling, the elected leader schedules a delayed rebalance (5 minutes by default) so a restarting worker can reclaim its tasks. <strong>During this window, orphaned CDC/sink tasks sit paused (<code>UNASSIGNED</code>).</strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Delay expires &rarr; orphaned tasks move &amp; reload offsets</div><div class="lz-nsub">If <code>worker-2</code> has not returned once <code>scheduled.rebalance.max.delay.ms</code> expires, the leader reassigns its orphaned tasks to surviving workers (<code>worker-1</code>, <code>worker-3</code>). Source tasks resume from <code>connect-offsets</code> and Sink tasks resume from <code>__consumer_offsets</code>. <strong>Rule of thumb:</strong> default failover takes up to ~5 minutes — lower <code>scheduled.rebalance.max.delay.ms</code> (e.g., 30000–60000 ms) if you need a tighter RTO!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">New Worker-4 joins &rarr; smooth scale-out</div><div class="lz-nsub">In two cooperative rounds, a few tasks are revoked from busy workers and handed to <code>worker-4</code> without stopping the whole cluster.</div></div></div>
</div>

<h4>Both Sink AND Source Connectors are at-least-once by default (and where KIP-618 fits)</h4>
<p>Many engineers remember that <strong>Sink Connectors</strong> deliver <strong>at-least-once</strong> (replaying an uncommitted batch after a worker crash), yet forget that <strong>Source Connectors are ALSO at-least-once by default</strong>! A Source Worker writes produced records to Kafka continuously, but flushes source offsets to <code>connect-offsets</code> asynchronously every <strong><code>offset.flush.interval.ms</code></strong> (default <strong><code>60000</code> ms = 60 seconds</strong>). If <code>worker-2</code> crashes after publishing 4 database rows to Kafka but <em>before</em> the next 60-second offset flush commits them to <code>connect-offsets</code>, the reassigned Source Task resumes from the older flushed offset, re-reads those 4 rows, and emits <strong>duplicate records</strong> into Kafka (<code>lostOffsets=0</code>, <code>duplicates &gt; 0</code>) — which is why downstream consumers and sinks must remain idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</p>
<p>Since <strong>Apache Kafka 3.3 (KIP-618)</strong>, Connect supports <strong>exactly-once source delivery</strong> when workers enable <strong><code>exactly.once.source.support=enabled</code></strong>, using Kafka transactions to commit produced records and <code>connect-offsets</code> atomically. Know its exact boundary: KIP-618 guarantees exactly-once <em>within Kafka</em> (no duplicate records written to Kafka topics on source crashes/rebalances), <strong>not</strong> end-to-end across external databases or downstream non-transactional sinks.</p>

<h4>Demo 2 (real runnable Node.js simulation): Distributed cluster, <code>tasks.max</code> ceiling, rebalance delay, Source duplicates, and Connect 4.x startup checks</h4>
<p>Run Demo 2 to watch a 3-worker Connect cluster plan tasks, expose 2 idle Sink tasks when <code>tasks.max=8</code> exceeds 6 partitions, simulate the ~310s default recovery window (<code>session.timeout.ms=10000</code> + <code>scheduled.rebalance.max.delay.ms=300000</code>) and 4 replayed Source duplicates from unflushed offsets (<code>offset.flush.interval.ms=60000</code>) when <code>worker-2</code> crashes, scale out when <code>worker-4</code> joins, and verify Connect 4.x rejecting a misconfigured <code>connect-configs</code> topic at startup:</p>

<pre><code class="language-bash">node chay/kafka-7-1-connect/02-mo-phong-distributed-rebalance.mjs</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Kafka Connect Distributed Mode: 3 topic noi bo, delay rebalance &amp; at-least-once
Môi trường đo: darwin arm64, Node v22.23.3

=== 1. Lap ke hoach Task &amp; tran song song ===
  Source labflow-pg-source : tables=3, tasks.max=4 -&gt; tao 3 task (khong vuot so bang)
  Sink   labflow-es-sink   : partitions=6, tasks.max=8 -&gt; tao 8 task, trong do 2 task THUA ngoi choi (0 partition)

=== 2. Cum 3 worker dang chay (group.id=labflow-connect-cluster) ===
  Phan bo ban dau: worker-1=4 task | worker-2=4 task | worker-3=3 task
  Tick 1: connect-offsets[rooms]=10 | __consumer_offsets[p0]=5

=== 3. Su co: worker-2 sap (OOM / mat dien) ===
  Task mo coi         : 4 (labflow-pg-source-1, labflow-es-sink-1, labflow-es-sink-4, labflow-es-sink-7)
  Do tre phuc hoi     : phat hien ~10000ms (session.timeout.ms) + cho 300000ms (scheduled.rebalance.max.delay.ms) -&gt; tong ~310000ms (310s)
  Trong luc cho delay : 7 task tren worker song van RUNNING | 4 task mo coi DUNG (UNASSIGNED)
  Sau het delay       : giu nguyen dang chay=7 | giao lai sang worker song=4
  Phan bo sau sap     : worker-1=6 task | worker-3=5 task
  Tick 2: connect-offsets[rooms]=24 | __consumer_offsets[p0]=10
  Kiem tra at-least-once: lostOffsets=0 | duplicates=4 (do 4 ban ghi Source chua kip flush theo offset.flush.interval.ms=60000ms bi doc lai)

=== 4. Mo rong ngang: them worker-4 vao cum ===
  Cooperative result  : giu nguyen=8 | san sang worker-4=3
  Phan bo sau mo rong : worker-1=4 task | worker-3=4 task | worker-4=3 task

=== 5. Connect 4.x kiem tra connect-configs luc khoi dong ===
  Cau hinh SAI  (delete, 3p)  : startupAllowed=false | result=STARTUP_REJECTED_ConfigException | loi=2
  Cau hinh CHUAN (compact, 1p): startupAllowed=true | result=WORKER_STARTED | loi=0</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Misconfiguring the three internal topics (wrong policy/partitions or <code>RF=1</code>), OR assuming Connect auto-restarts <code>FAILED</code> tasks.</strong> Three costly production surprises live right here: (1) <strong>Wrong <code>cleanup.policy</code> or partition count on <code>connect-configs</code>:</strong> in Apache Kafka Connect 4.x, Workers actively validate <code>config.storage.topic</code> at startup — if it has <code>cleanup.policy=delete</code> or more than 1 partition, the Worker <strong>fails fast and refuses to start with a <code>ConfigException</code></strong> (silent loss of connector definitions after retention expires only occurs when a topic was left on <code>delete</code> in older/unvalidated setups or altered to <code>delete</code> later). Always pre-create all three internal topics explicitly with <code>cleanup.policy=compact</code> and <strong>exactly 1 partition</strong> for <code>connect-configs</code>. (2) <strong>Leaving <code>replication.factor=1</code> on a multi-broker cluster:</strong> losing the broker hosting that single replica breaks REST API config writes and stops new or restarting Workers from booting. Always set <code>replication.factor=3</code> and <code>min.insync.replicas=2</code> in production. (3) <strong>Expecting <code>FAILED</code> tasks to self-heal:</strong> a <code>FAILED</code> task does <strong>not</strong> auto-restart — even while its parent connector still reports <code>connector.state = RUNNING</code>! If you only monitor worker health or connector state, a dead task stays halted indefinitely until you alert on <code>tasks[*].state == FAILED</code> and restart it.</p></div>

<h3>4. Operating Distributed Connect via REST API (port 8083), securing secrets with <code>ConfigProvider</code>, and LabFlow configs</h3>
<p>In distributed mode, every Connect Worker exposes an HTTP <strong>REST API</strong> (default port <strong><code>8083</code></strong>). You can send requests to <em>any</em> Worker in the cluster — if that Worker is not the current leader for a write operation, it transparently forwards the request to the leader Worker! Essential endpoints you will use daily:</p>
<ul>
  <li><code>GET /connector-plugins</code> — verify installed connector JARs on <code>plugin.path</code> before deploying configs.</li>
  <li><code>GET /connectors?expand=status</code> — one-call cluster-wide triage returning the live connector and task states of <em>every</em> connector in the cluster (your fastest first command in any incident runbook).</li>
  <li><code>PUT /connectors/&lt;name&gt;/config</code> — <strong>create or update</strong> a connector idempotently (returns <code>201</code> on create, <code>200</code> on update — far better for CI/CD GitOps than <code>POST /connectors</code>, which fails with <code>409 Conflict</code> on re-runs).</li>
  <li><code>GET /connectors/&lt;name&gt;/status</code> — inspect both <code>connector.state</code> <strong>and</strong> every entry in <code>tasks[].state</code> (plus stack traces when a task is <code>FAILED</code>).</li>
  <li><code>PUT /connectors/&lt;name&gt;/pause</code> and <code>PUT /connectors/&lt;name&gt;/resume</code> — pause ingestion/export cleanly during downstream database maintenance without deleting offsets.</li>
  <li><code>POST /connectors/&lt;name&gt;/restart?includeTasks=true&amp;onlyFailed=true</code> — restart failed tasks after fixing a downstream outage. <strong>Watch the query flags:</strong> calling bare <code>POST /connectors/&lt;name&gt;/restart</code> with default parameters restarts only the Connector planner, leaving a <code>FAILED</code> Task stuck in <code>FAILED</code>!</li>
</ul>

<h4>Demo 3 (real runnable local HTTP server on <code>127.0.0.1:20041</code>): REST API lifecycle, the <code>includeTasks</code> trap, and <code>ConfigProvider</code> vs. plaintext password leak</h4>
<p>Run Demo 3 to spin up a real local HTTP server on <code>127.0.0.1:20041</code> simulating Kafka Connect's REST API, testing idempotent <code>PUT</code>, simulating a <code>FAILED</code> task (via a simulation-only endpoint <code>/_sim/fail-task/...</code>) while checking <code>GET /connectors?expand=status</code>, comparing wrong vs. right restart flags, and testing an unauthenticated caller probing <code>GET /config</code>. <strong>Important distinction:</strong> Apache Kafka Connect does <strong>NOT</strong> ship with built-in authentication enabled by default — the <code>HTTP 401</code> response in Demo 3 is enforced by our simulated server's auth gate so you can contrast protected vs. unprotected deployments:</p>

<pre><code class="language-bash">node chay/kafka-7-1-connect/03-mo-phong-rest-api-va-bao-mat.mjs</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Kafka Connect REST API (cong 8083) &amp; ConfigProvider
Môi trường đo: darwin arm64, Node v22.23.3

1. GitOps PUT idempotent : lan1=201 (tao moi) | lan2=200 (cap nhat, khong bao 409)
2. Task bi FAILED        : GET /connectors?expand=status -&gt; connector=RUNNING | task0=FAILED (luu y: connector VAN RUNNING!)
3. Restart THIEU tham so : includeTasks=false -&gt; task0=FAILED
4. Restart DUNG tham so  : includeTasks=true&amp;onlyFailed=true -&gt; task0=RUNNING
5. Goc ke xau (khong auth): HTTP 401 (do server mo phong bat auth) | mat khau trong connect-configs="&#36;{file:/etc/connect/secrets.properties:pg_password}" | loMatKhauTran=false</div>

<p>Look closely at lines 2–5 of that real run. Even when <code>task0</code> crashed to <code>FAILED</code>, <code>GET /connectors?expand=status</code> showed the parent connector still reporting <code>connector=RUNNING</code>! Calling <code>/restart</code> without <code>includeTasks=true</code> left <code>task0=FAILED</code>, while <code>includeTasks=true&amp;onlyFailed=true</code> recovered it cleanly. On line 5, remember that <strong><code>HTTP 401</code> happened only because our simulated server enabled an auth check</strong> — out of the box, a real Connect Worker returns <code>HTTP 200</code> to anyone who can reach port 8083! On real Apache Kafka Connect, enable authentication and encryption in one (or both) of two ways: (1) turn on TLS with <code>listeners=HTTPS://0.0.0.0:8083</code> plus the built-in REST extension <code>rest.extension.class=org.apache.kafka.connect.rest.basic.auth.extension.BasicAuthSecurityRestExtension</code> paired with a JAAS login file, and/or (2) place an authenticated reverse proxy / ingress enforcing <strong>mTLS</strong> or OIDC/RBAC in front of Workers while keeping port 8083 bound to private interfaces only. Pairing that with <code>FileConfigProvider</code> ensures <code>connect-configs</code> stores only the reference <code>&#36;{file:/etc/connect/secrets.properties:pg_password}</code> — never a plaintext password!</p>

<h4>Apache Kafka 4.4.0 Distributed Worker config &amp; sample Sink JSON template (illustrative connector)</h4>
<p><em>(The following Docker Compose, worker properties, sample JSON template, and <code>curl</code> snippets are not executed in this lesson — they require your local Kafka KRaft broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> plus Docker Compose on your machine; equivalent behavior ran in Demos 1–3 above.)</em></p>

<pre><code class="language-text"><span class="tok-comment"># connect-distributed.properties — mount into apache/kafka:4.4.0 container</span>
bootstrap.servers=kafka:9092
group.id=labflow-connect-cluster

<span class="tok-comment"># Default converters for plain UTF-8 JSON topics (LabFlow Node.js &amp; Spring Boot)</span>
key.converter=org.apache.kafka.connect.storage.StringConverter
value.converter=org.apache.kafka.connect.json.JsonConverter
value.converter.schemas.enable=false

<span class="tok-comment"># 3 compacted internal topics (use replication.factor=3 on a 3-broker production cluster; 1 for local single-node dev)</span>
config.storage.topic=connect-configs
config.storage.replication.factor=1
offset.storage.topic=connect-offsets
offset.storage.replication.factor=1
offset.storage.partitions=25
status.storage.topic=connect-status
status.storage.replication.factor=1
status.storage.partitions=5

<span class="tok-comment"># Recovery &amp; offset flush tuning (defaults: rebalance delay 300000ms = 5m, source flush 60000ms = 60s)</span>
scheduled.rebalance.max.delay.ms=60000
offset.flush.interval.ms=60000
<span class="tok-comment"># Optional (Kafka 3.3+, KIP-618): exactly.once.source.support=enabled</span>

<span class="tok-comment"># Per-connector client overrides (e.g. consumer.override.max.poll.records): default is All since Kafka 3.0; set None or Principal on multi-team clusters to restrict overrides</span>
<span class="tok-comment"># connector.client.config.override.policy=None  # lock down overrides completely</span>

<span class="tok-comment"># Externalize secrets so plaintext passwords never enter connect-configs or GET /config</span>
config.providers=file
config.providers.file.class=org.apache.kafka.common.config.provider.FileConfigProvider

<span class="tok-comment"># Directory containing connector plugin JARs (e.g., Debezium, S3/Elasticsearch sinks)</span>
plugin.path=/opt/kafka/plugins

<span class="tok-comment"># Local dev listener (NEVER expose bare HTTP 8083 publicly!)</span>
listeners=HTTP://0.0.0.0:8083
<span class="tok-comment"># Production auth/TLS example: use HTTPS + BasicAuthSecurityRestExtension (+ JAAS), or put an mTLS/RBAC reverse proxy in front:</span>
<span class="tok-comment"># listeners=HTTPS://0.0.0.0:8083</span>
<span class="tok-comment"># rest.extension.class=org.apache.kafka.connect.rest.basic.auth.extension.BasicAuthSecurityRestExtension</span></code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># Append this service to your Lesson 0.2 docker-compose.yml (same network as apache/kafka:4.4.0)</span>
  kafka-connect:
    image: apache/kafka:4.4.0
    container_name: labflow-connect-1
    depends_on:
      - kafka
    ports:
      - "127.0.0.1:8083:8083"  <span class="tok-comment"># Bind localhost only in dev; never expose 8083 publicly!</span>
    volumes:
      - ./connect/connect-distributed.properties:/etc/kafka-connect/connect-distributed.properties:ro
      - ./connect/secrets.properties:/etc/connect/secrets.properties:ro
      - ./connect/plugins:/opt/kafka/plugins:ro
    command:
      - /opt/kafka/bin/connect-distributed.sh
      - /etc/kafka-connect/connect-distributed.properties</code></pre>

<p><strong>Note on the sample JSON template below:</strong> <code>io.example.LabFlowAuditSinkConnector</code> is a <strong>hypothetical placeholder connector class</strong> used here so you can study the universal Kafka Connect keys (converters, SMTs, retries, error logging, DLQ, client overrides, and <code>ConfigProvider</code>) without installing a third-party sink JAR yet. If you <code>PUT</code> it verbatim onto a live worker, Connect will report class not found — in <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a> you will replace <code>connector.class</code> with real Sink plugins (Elasticsearch, S3, Redis), and note that the exact credential key name (<code>connection.password</code>, <code>database.password</code>, <code>aws.secret.access.key</code>, etc.) varies by connector:</p>

<pre><code class="language-json">{
  "connector.class": "io.example.LabFlowAuditSinkConnector",
  "tasks.max": "6",
  "topics": "labflow.bookings",
  "key.converter": "org.apache.kafka.connect.storage.StringConverter",
  "value.converter": "org.apache.kafka.connect.json.JsonConverter",
  "value.converter.schemas.enable": "false",
  "transforms": "maskEmail,dropInternal",
  "transforms.maskEmail.type": "org.apache.kafka.connect.transforms.MaskField&#36;Value",
  "transforms.maskEmail.fields": "studentEmail",
  "transforms.maskEmail.replacement": "***@masked",
  "transforms.dropInternal.type": "org.apache.kafka.connect.transforms.ReplaceField&#36;Value",
  "transforms.dropInternal.exclude": "internalNote",
  "errors.retry.timeout": "300000",
  "errors.retry.delay.max.ms": "60000",
  "errors.tolerance": "all",
  "errors.log.enable": "true",
  "errors.log.include.messages": "false",
  "errors.deadletterqueue.topic.name": "labflow.connect-sink-dlq",
  "errors.deadletterqueue.topic.replication.factor": "1",
  "errors.deadletterqueue.context.headers.enable": "true",
  "consumer.override.max.poll.records": "100",
  "connection.password": "&#36;{file:/etc/connect/secrets.properties:sink_password}"
}</code></pre>

<p>Notice <code>"errors.log.include.messages": "false"</code> above: keep it <code>false</code> when raw records may contain unmasked PII (like <code>studentEmail</code> before an SMT runs), and switch it to <code>true</code> on non-PII topics or in dev when you want the failing message logged alongside the stack trace.</p>

<pre><code class="language-bash"><span class="tok-comment"># Idempotent deploy &amp; triage runbook on your local Connect worker (port 8083)</span>
curl -sS -X PUT http://127.0.0.1:8083/connectors/labflow-audit-sink/config -H "Content-Type: application/json" -d @labflow-audit-sink.json
curl -sS "http://127.0.0.1:8083/connectors?expand=status"
curl -sS http://127.0.0.1:8083/connectors/labflow-audit-sink/status
curl -sS -X POST "http://127.0.0.1:8083/connectors/labflow-audit-sink/restart?includeTasks=true&amp;onlyFailed=true"</code></pre>

<p>In the upcoming lessons of Chapter 7, you will plug real production connectors into this exact distributed runtime: <strong>Debezium PostgreSQL CDC</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>), the <strong>Transactional Outbox + Outbox Event Router SMT</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>), and real <strong>Elasticsearch, S3, and Redis Sink Connectors</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Exposing port <code>8083</code> without authentication and pasting plaintext passwords into connector JSON.</strong> Kafka Connect's default REST API ships with <em>zero</em> authentication. Anyone who can reach port <code>8083</code> can call <code>GET /connectors/&lt;name&gt;/config</code> to read every database password stored in plaintext, or <code>POST /connectors</code> to launch a rogue connector draining sensitive topics! Worse, plaintext passwords are also written straight into the Kafka topic <code>connect-configs</code>. Always bind port <code>8083</code> to private admin networks only, enable <code>listeners=HTTPS://...</code> with <code>BasicAuthSecurityRestExtension</code> + JAAS (or an mTLS/OIDC reverse proxy in front), and reference credentials via a <code>ConfigProvider</code> (such as <code>FileConfigProvider</code>, Kubernetes Secrets, or a secrets manager).</p></div>

<h3>5. "What if…", real-world evidence with sources, lessons from <code>cuongthai.com</code>, and the attacker's angle</h3>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">What if #1</span><span class="lz-t">A Task flips to <code>FAILED</code> with no alert?</span><span class="lz-d">Worker HTTP <code>/</code> still returns <code>200</code> and <code>connector.state</code> stays <code>RUNNING</code>, yet data sync silently stops while lag climbs. Always alert on <code>tasks[*].state == FAILED</code> and consumer lag.</span></div>
  <div class="lz-step"><span class="lz-k">What if #2</span><span class="lz-t">A Worker is OOM-killed mid-batch?</span><span class="lz-d">After <code>session.timeout.ms</code> + <code>scheduled.rebalance.max.delay.ms</code> (up to ~5 min by default), surviving Workers resume orphaned tasks from last committed offsets — re-delivering uncommitted Sink batches AND unflushed Source records (at-least-once). Keep sinks idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">What if #3</span><span class="lz-t"><code>connect-configs</code> has <code>RF=1</code> on a 3-broker cluster?</span><span class="lz-d">Running Workers keep existing configs in memory so current tasks keep running, <strong>but</strong> REST API config writes fail, rebalances/config sync break, and no new or restarted Worker can boot until that broker returns. Always set <code>RF=3</code> and <code>min.insync.replicas=2</code> on all three internal topics.</span></div>
  <div class="lz-step"><span class="lz-k">What if #4</span><span class="lz-t">Heavy batch sinks share a cluster with critical CDC?</span><span class="lz-d">One memory-hungry sink OOM-kills a shared Worker JVM, forcing rebalances and pauses on critical booking/payment CDC tasks. Lower batch size per connector with <code>consumer.override.max.poll.records</code> (requires a <code>connector.client.config.override.policy</code> that permits overrides; the default <code>All</code> already allows it) and isolate high-criticality connectors into separate Connect clusters (distinct <code>group.id</code>).</span></div>
</div>

<h4>Real-world production evidence (official sources)</h4>
<ul>
  <li><strong>Cloudflare (official engineering blog, 19/07/2022 — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>):</strong> operating Kafka in production since 2014 across 14 separate clusters and roughly 330 nodes processing over one trillion inter-service messages, Cloudflare built their internal connector framework directly on top of <strong>Kafka Connect</strong> so engineering teams could move data reliably between services and data stores without reinventing producer/consumer plumbing per team.</li>
  <li><strong>Cloudflare (official engineering blog, 24/01/2023 — <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>):</strong> Cloudflare documented why naïve liveness checks (only verifying a broker connection is open) miss stuck consumers — and switched to checking whether committed offsets actually advance. The exact same lesson applies to Kafka Connect Workers: an HTTP <code>200</code> on port <code>8083</code> only proves the JVM is up; real health requires checking every <code>tasks[*].state</code>, DLQ rate, and Sink consumer lag (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
</ul>

<div class="note-ct"><strong>Real lessons from <code>cuongthai.com</code>:</strong>
<ul>
  <li><strong>Environment isolation (incident of <code>10/10/2026</code>):</strong> running local dev/tests with real Cloudflare R2 keys polluted the production bucket with 98 test files and fired real emails. With Kafka Connect, copying a production connector JSON to your laptop while leaving the production database host or Kafka <code>group.id</code> intact can hijack live production tasks or pump test data into production sinks. Keep strict environment separation, sandbox credentials, and per-environment <code>ConfigProvider</code> secret files.</li>
  <li><strong>Eliminating deploy races &amp; verifying after deploy (incidents of <code>03/07/2026</code>, <code>06/07/2026</code>, and <code>18/08/2026</code>):</strong> racing deploys corrupted container state, and a green build still crashed 502 after swap. Never manage production Connect configs by ad-hoc manual <code>curl</code> commands from multiple developers' terminals — run a single GitOps pipeline calling idempotent <code>PUT /connectors/&lt;name&gt;/config</code>, followed by a mandatory smoke test asserting <code>GET /connectors/&lt;name&gt;/status</code> shows <code>RUNNING</code> for the connector and <em>all</em> its tasks.</li>
</ul>
</div>

<h4>The attacker's angle (two hypothetical scenarios)</h4>
<ul>
  <li><strong>Hypothetical Scenario 1 — Unauthenticated port <code>8083</code> + SSRF pivot:</strong> an attacker who reaches an internal Connect Worker — either via an exposed port or an SSRF flaw (Server-Side Request Forgery, tricking an internal server into making requests on the attacker's behalf, <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1</a>) — calls <code>GET /connectors/&lt;name&gt;/config</code> to harvest plaintext database and storage credentials, or submits <code>POST /connectors</code> to spin up a sink connector exfiltrating confidential Kafka topics to an external endpoint. <strong>Defense:</strong> keep port <code>8083</code> off public networks, require TLS + admin authentication/RBAC via <code>BasicAuthSecurityRestExtension</code> or an mTLS reverse proxy (<a href="/courses/api-design/learn?lessonSlug=api-6-1-xac-thuc">API Design 6.1</a>), externalize every secret with <code>ConfigProvider</code>, lock down connector plugin directories as read-only in immutable images, and enforce least-privilege Kafka ACLs per connector (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</li>
  <li><strong>Hypothetical Scenario 2 — Accidental PII leakage across tiers via Sink Connectors:</strong> a developer adds a sensitive column (phone number, national ID, student email) to a PostgreSQL table; an overly broad Source Connector ingests every column and a Sink Connector copies it straight into a widely shared search index or analytics warehouse. <strong>Defense:</strong> use explicit column allowlists at the source, attach <code>ReplaceField</code> / <code>MaskField</code> SMTs before records leave the trusted boundary, and enforce schema review in pull requests (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>).</li>
</ul>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Immutable Worker Docker images:</strong> bake exact, version-pinned connector plugin JARs into a custom Docker image at CI build time — never download plugins dynamically on container startup.</li>
  <li><strong>GitOps over manual <code>curl</code>:</strong> store connector JSON templates in Git (without secrets — never commit credentials, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4</a>), inject secrets via <code>ConfigProvider</code> (Vault / AWS Secrets Manager / Kubernetes Secrets — you will explore Kubernetes and Terraform in depth in <a href="/courses/kubernetes">/courses/kubernetes</a> and <a href="/courses/infrastructure-as-code">/courses/infrastructure-as-code</a>), and apply changes through CI using idempotent <code>PUT /connectors/&lt;name&gt;/config</code>.</li>
  <li><strong>Cluster isolation &amp; multi-team client tuning:</strong> split critical transactional CDC connectors into a dedicated Connect cluster (separate <code>group.id</code> and internal topics) away from heavy analytics/warehouse sinks (see <a href="/courses/data-engineering">/courses/data-engineering</a> for large-scale data pipeline patterns). In multi-team clusters, replace the wide-open default <code>All</code> on <code>connector.client.config.override.policy</code> with <code>Principal</code> or a custom policy (or <code>None</code> to lock down overrides) so teams can only override approved <code>consumer.override.*</code> / <code>producer.override.*</code> keys — for example, permitting safe tuning like <code>consumer.override.max.poll.records</code> to stop a heavy Sink from OOM-killing a shared Worker without letting arbitrary connectors alter security settings.</li>
  <li><strong>Task-level observability &amp; quick triage runbook:</strong> monitor JMX/Prometheus metrics for <code>connector-status</code>, <code>task-status</code>, <code>deadletterqueue-produce-requests</code>, and Sink consumer group lag (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>). Standard incident runbook: (1) scan the entire cluster in one call with <code>GET /connectors?expand=status</code>, (2) drill into the failing connector's stack trace via <code>GET /connectors/&lt;name&gt;/status</code>, (3) fix the downstream DB/network issue or inspect poison records in the DLQ, then (4) run <code>POST /connectors/&lt;name&gt;/restart?includeTasks=true&amp;onlyFailed=true</code>.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] What is Kafka Connect, how does a Source Connector differ from a Sink Connector, and when should you NOT use Kafka Connect?</strong>
    <p><em>Sample answer:</em> Kafka Connect is Kafka's pluggable framework for streaming data between external systems and Kafka using JSON configs instead of writing custom glue code. A Source Connector reads from an external system into Kafka (wrapping a Producer); a Sink Connector reads from Kafka into an external system (wrapping a Consumer). Do not use Connect for complex multi-step business logic (use Spring/Node apps) or stateful joins/windowed aggregations (use Kafka Streams).</p>
    <p><em>Follow-up "why":</em> Why can't you just run an SMT to join two topics? (Because SMTs are strictly stateless and inspect only one <code>ConnectRecord</code> at a time.)</p>
    <p><em>Common mistake:</em> Saying "Kafka Connect is just a tool for Debezium" — Debezium is one popular Source Connector plugin, whereas Connect is the general framework for both sources and sinks.</p>
  </li>
  <li><strong>[Junior] Explain the difference between Worker, Connector, and Task. If a topic has 6 partitions and you set <code>tasks.max=12</code> on a Sink Connector, does throughput double?</strong>
    <p><em>Sample answer:</em> A Worker is the running JVM process; a Connector is the logical config and planner that divides work; a Task is the actual execution thread moving data. Setting <code>tasks.max=12</code> on a 6-partition Sink topic does <em>not</em> double throughput: each Sink Task runs a consumer in group <code>connect-&lt;name&gt;</code>, and Kafka assigns at most 1 consumer per partition, so 6 tasks sit completely idle.</p>
    <p><em>Follow-up "why":</em> What about a Source Connector with <code>tasks.max=4</code> reading 1 PostgreSQL WAL stream? (It creates only 1 task because a single WAL stream cannot be parallelized across multiple tasks.)</p>
    <p><em>Common mistake:</em> Confusing Connector with Worker, or claiming Connectors execute data reads directly.</p>
  </li>
  <li><strong>[1–2 years] How does Kafka Connect Distributed Mode work? Where is state stored, why must <code>connect-configs</code> have exactly 1 partition with <code>cleanup.policy=compact</code>, and what happens when one Worker crashes?</strong>
    <p><em>Sample answer:</em> Multiple stateless Workers share one <code>group.id</code>, expose a REST API (8083), and persist cluster state in three compacted Kafka topics: <code>connect-configs</code> (1 partition for a single global config history), <code>connect-offsets</code> (Source offsets, flushed every <code>offset.flush.interval.ms</code>), and <code>connect-status</code> (live states); Sink Kafka offsets live in <code>__consumer_offsets</code>. When a Worker crashes, after <code>session.timeout.ms</code> plus <code>scheduled.rebalance.max.delay.ms</code> (default 300000 ms = 5 minutes), the leader runs an Incremental Cooperative Rebalance to move only the dead worker's tasks to surviving workers without pausing healthy tasks, resuming from saved offsets (at-least-once for both Sink and Source unless KIP-618 <code>exactly.once.source.support</code> is enabled).</p>
    <p><em>Follow-up "why":</em> What goes wrong if <code>connect-configs</code> is created with <code>cleanup.policy=delete</code> or &gt; 1 partition? (In Kafka Connect 4.x, Workers validate <code>connect-configs</code> on startup and refuse to start with a <code>ConfigException</code>. Silent disappearance of connector definitions after retention expires only occurs if the topic was left on <code>delete</code> in older versions without startup checks or altered to <code>delete</code> afterward.)</p>
    <p><em>Common mistake:</em> Claiming Sink Connector offsets are stored in <code>connect-offsets</code> (they are stored in <code>__consumer_offsets</code>!), forgetting the 1-partition rule for <code>connect-configs</code>, or assuming orphaned tasks fail over instantaneously without waiting for <code>scheduled.rebalance.max.delay.ms</code>.</p>
  </li>
  <li><strong>[3+ years] How do you harden and operate a multi-team Kafka Connect platform in production (secrets, poison pills, blast radius, and silent task failures)?</strong>
    <p><em>Sample answer:</em> Keep port 8083 private behind TLS + auth/RBAC; externalize credentials with <code>ConfigProvider</code> so plaintext passwords never hit <code>connect-configs</code> or <code>GET /config</code>; pin connector plugins in immutable Docker images; deploy via GitOps using idempotent <code>PUT /connectors/&lt;name&gt;/config</code>; pair <code>errors.tolerance=all</code> with a Sink DLQ and DLQ alerts; split critical CDC workloads from heavy sinks into separate Connect clusters; and monitor <code>tasks[*].state</code> + lag rather than just worker HTTP liveness.</p>
    <p><em>Follow-up "why":</em> Why does <code>POST /connectors/&lt;name&gt;/restart</code> sometimes fail to fix a broken connector? (Without <code>includeTasks=true</code>, it only restarts the Connector planner and leaves a <code>FAILED</code> Task untouched.)</p>
    <p><em>Common mistake:</em> Enabling <code>errors.tolerance=all</code> without a DLQ (silent data loss) or relying only on Kubernetes HTTP liveness on port <code>8083</code>.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Demo 1 — Converter &amp; PII SMT experiment:</strong> Run <code>node chay/kafka-7-1-connect/01-mo-phong-source-sink-converter-smt.mjs</code> and confirm Scenarios A, B, and C match the outputs above. Next, turn off PII masking while keeping DLQ on: run <code>SCHEMAS_ENABLE=false ERRORS_TOLERANCE=all MASK_PII=false node chay/kafka-7-1-connect/01-mo-phong-source-sink-converter-smt.mjs</code> and observe how <code>piiLo</code> jumps from <code>0</code> to <code>5</code> even though <code>state=RUNNING</code> and <code>lag=0</code>.</li>
    <li><strong>Demo 2 — Right-sizing <code>tasks.max</code> and lowering rebalance delay:</strong> Run <code>node chay/kafka-7-1-connect/02-mo-phong-distributed-rebalance.mjs</code> and note the <code>2</code> idle Sink tasks, the ~<code>310s</code> default failover delay, and <code>duplicates=4</code> from unflushed Source offsets. Now align <code>tasks.max</code> with the partition count and tighten the rebalance delay by running <code>TOPIC_PARTITIONS=6 SINK_TASKS_MAX=6 REBALANCE_DELAY_MS=30000 node chay/kafka-7-1-connect/02-mo-phong-distributed-rebalance.mjs</code> and compare idle tasks, total recovery delay, and worker load before and after <code>worker-2</code> crashes.</li>
    <li><strong>Demo 3 — Reproduce an exposed Connect REST API leak:</strong> Run <code>node chay/kafka-7-1-connect/03-mo-phong-rest-api-va-bao-mat.mjs</code> (safe defaults with simulated auth enabled: <code>HTTP 401</code> and <code>loMatKhauTran=false</code>). Then disable both protections with <code>REQUIRE_AUTH=false USE_CONFIG_PROVIDER=false node chay/kafka-7-1-connect/03-mo-phong-rest-api-va-bao-mat.mjs</code> and verify how an unauthenticated caller receives <code>HTTP 200</code> (matching real Kafka Connect's unprotected default) with the raw database password exposed.</li>
    <li><strong>Design drill for LabFlow:</strong> On paper (or in a scratch note), list which LabFlow flows belong in Kafka Connect (with Source/Sink + SMTs) versus Spring/Node microservices versus Kafka Streams, and write the exact <code>cleanup.policy</code>, partition count, and replication factor you would configure for <code>connect-configs</code>, <code>connect-offsets</code>, and <code>connect-status</code> on a 3-broker cluster.</li>
  </ol>
  <p><strong>Done when:</strong> Demo 1 custom run prints <code>synced=5 | dlq=1 | committedOffset=6 | lag=0 | piiLo=5</code>; Demo 2 with <code>SINK_TASKS_MAX=6 REBALANCE_DELAY_MS=30000</code> prints <code>0 task THUA ngoi choi</code>, total recovery <code>~40000ms (40s)</code>, and <code>lostOffsets=0 | duplicates=4</code> after <code>worker-2</code> crashes; and Demo 3 unprotected run prints <code>HTTP 200</code> and <code>loMatKhauTran=true</code> while the default run prints <code>HTTP 401</code> and <code>loMatKhauTran=false</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Kafka Connect</span><span class="v">Pluggable framework in Apache Kafka (since 0.9) for streaming data between external systems and Kafka using declarative JSON configs.</span></div>
  <div class="kv"><span class="k">Source / Sink Connector</span><span class="v">Logical configuration and work planner: Source pulls external data into Kafka (Producer); Sink pushes Kafka records to external systems (Consumer).</span></div>
  <div class="kv"><span class="k">Worker</span><span class="v">The running JVM process that hosts plugins, executes Tasks, coordinates group membership, and serves the REST API (default port 8083).</span></div>
  <div class="kv"><span class="k">Task (<code>tasks.max</code>)</span><span class="v">Parallel execution unit that actually moves data; Sink parallelism cannot exceed topic partition count.</span></div>
  <div class="kv"><span class="k">Converter</span><span class="v">Serializer/deserializer between internal <code>ConnectRecord</code> and Kafka bytes (e.g., <code>JsonConverter</code>, <code>StringConverter</code>, <code>AvroConverter</code>).</span></div>
  <div class="kv"><span class="k">SMT (Single Message Transform)</span><span class="v">Stateless per-record transformation chain (mask PII, drop/rename fields, route topics) applied in flight without custom app code.</span></div>
  <div class="kv"><span class="k">Distributed Mode</span><span class="v">Fault-tolerant multi-worker cluster storing state in 3 compacted internal topics (<code>connect-configs</code>, <code>connect-offsets</code>, <code>connect-status</code>) with cooperative rebalancing.</span></div>
  <div class="kv"><span class="k">ConfigProvider</span><span class="v">Secret-resolution mechanism (e.g., <code>FileConfigProvider</code>) replacing plaintext credentials in configs with external references like <code>&#36;{file:...}</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Kafka Connect eliminates repetitive glue code:</strong> use Source Connectors (External &rarr; Kafka) and Sink Connectors (Kafka &rarr; External) via JSON config; reserve Spring/Node services for business logic and Kafka Streams for stateful stream processing.</li>
  <li><strong>Know the three roles clearly:</strong> Workers are JVM processes, Connectors plan work, and Tasks actually copy records — never set Sink <code>tasks.max</code> higher than the topic's partition count expecting extra speed.</li>
  <li><strong>Watch Converters, SMTs, Retries, Logging, and Sink DLQ:</strong> remember the mirror pipeline order (<code>Source Task &rarr; SMT &rarr; Converter &rarr; Kafka &rarr; Converter &rarr; SMT &rarr; Sink Task</code>), set <code>value.converter.schemas.enable=false</code> for plain JSON topics, configure <code>errors.retry.*</code> + <code>errors.log.enable=true</code>, and always pair <code>errors.tolerance=all</code> with a Sink DLQ topic so bad records are isolated rather than silently dropped.</li>
  <li><strong>Always run Distributed Mode in production (and tune failover + delivery guarantees):</strong> stateless Workers share a <code>group.id</code>, wait up to <code>scheduled.rebalance.max.delay.ms</code> (default 5 minutes) before reassigning orphaned tasks, deliver at-least-once for both Sink and Source (or use KIP-618 <code>exactly.once.source.support</code> within Kafka), and persist state in three <code>cleanup.policy=compact</code> internal topics — with <code>connect-configs</code> strictly at <strong>1 partition</strong> (while Sink offsets stay in <code>__consumer_offsets</code>).</li>
  <li><strong>Monitor Tasks, not just Workers:</strong> a Task can sit in <code>FAILED</code> while its Worker and Connector still report <code>RUNNING</code>; triage the cluster with <code>GET /connectors?expand=status</code> and restart failed tasks with <code>POST /connectors/&lt;name&gt;/restart?includeTasks=true&amp;onlyFailed=true</code>.</li>
  <li><strong>Lock down port 8083 and secrets:</strong> Connect ships with no REST auth by default — keep port 8083 private behind <code>HTTPS</code> + <code>BasicAuthSecurityRestExtension</code> or an mTLS reverse proxy, deploy idempotently via GitOps (<code>PUT /config</code>), and use <code>ConfigProvider</code> so plaintext passwords never enter <code>connect-configs</code>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Kafka Connect</span><span class="lc-sub">Authoritative reference for Worker configs, Standalone vs. Distributed mode, REST API endpoints, Converters, SMTs, and ConfigProvider.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Kafka Connect Guides &amp; Patterns</span><span class="lc-sub">Practical tutorials on connector architecture, SMTs, error handling with Dead Letter Queues, and production sizing.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Using Apache Kafka to process 1 trillion inter-service messages (2022)</span><span class="lc-sub">Real-world production case study of running Kafka at scale since 2014 and building an internal connector framework on Kafka Connect.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, automatic restarts for unhealthy Kafka consumers (2023)</span><span class="lc-sub">Why shallow liveness checks miss stuck consumers — directly relevant to monitoring Connect Task states and Sink lag.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Debezium PostgreSQL Connector Reference</span><span class="lc-sub">Preview of the flagship Source Connector for PostgreSQL WAL CDC covered next in Lesson 7.2.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/platform/current/schema-registry/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Confluent Schema Registry Documentation</span><span class="lc-sub">Reference for pairing Kafka Connect Avro/Protobuf Converters with Schema Registry for strongly typed schemas.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · Kafka Connect và CDC</span>
<h2>Kafka Connect biến đường ống đồng bộ dữ liệu thành cấu hình JSON — để Worker, Task, Converter và ba topic dạng compact lo chịu lỗi thay bạn</h2>
<p class="lead">Xuyên suốt Chương 6 (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>), bạn đã viết dịch vụ Spring Boot và Node.js để xử lý nghiệp vụ cho LabFlow. Giờ hãy hình dung LabFlow còn cần kéo thay đổi đặt phòng từ PostgreSQL lên Kafka, đẩy sự kiện đặt phòng sang Elasticsearch để tìm kiếm, lưu bản ghi kiểm toán lên kho đối tượng và làm mới cache Redis — mà không phải tự viết và nuôi bốn dịch vụ "code keo dán" (glue code) riêng lẻ. Đó chính là lý do <strong>Kafka Connect</strong> ra đời. Trong bài này, bạn sẽ nắm trọn kiến trúc <strong>Source Connector</strong> (nguồn) và <strong>Sink Connector</strong> (đích), cách <strong>Worker</strong>, <strong>Connector</strong>, <strong>Task</strong>, <strong>Converter</strong> và <strong>Single Message Transform (SMT)</strong> phối hợp, cách <strong>chế độ phân tán (Distributed Mode)</strong> chịu lỗi nhờ <strong>ba topic nội bộ dạng compact</strong> và rebalance hợp tác, cách vận hành + khoá bảo mật <strong>REST API (cổng 8083)</strong> bằng <strong>ConfigProvider</strong>, cùng ba mô phỏng Node.js chạy thật kiểm chứng từng bẫy cấu hình.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1 — File compose đầu tiên</a>, <a href="/courses/docker/learn?lessonSlug=dk-11-1-restart">Docker 11.1 — Chính sách restart và sống sót qua khởi động lại</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Queues &amp; Background Jobs 1.2 — Worker và số việc song song</a> và <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">API Design 10.2 — Hàng đợi và worker</a>: bạn đã biết cách chạy nhiều container cạnh nhau trong Docker Compose và khái niệm worker xử lý việc nền nói chung. Ở đây ta <strong>không</strong> giảng lại cú pháp Docker Compose hay BullMQ worker — mà đi thẳng vào <strong>riêng Kafka Connect</strong>: vì sao Worker của Connect khác worker hàng đợi việc, cách Connector chia việc thành Task, cách Converter và SMT biến đổi từng bản ghi trên đường bay, và cách chế độ phân tán tự cứu cụm ngay trên hạ tầng của Kafka.</p></div>

<h3>1. Vì sao có Kafka Connect: thoát khỏi cảnh tự viết hàng loạt "code keo dán" nối CSDL và dịch vụ ngoài</h3>
<p>Hãy tưởng tượng hệ thống của bạn là một nhà máy có băng chuyền cao tốc chạy ở giữa (cụm Kafka). Cứ vài tháng lại xuất hiện thêm một kho hoặc dịch vụ mới cần nối vào băng chuyền: PostgreSQL, Elasticsearch, kho đối tượng S3/R2, kho dữ liệu phân tích, Redis. Nếu không có ổ cắm chuẩn, mỗi lần nối thêm một hệ thống mới, đội backend lại phải tự hàn tay một chương trình Producer/Consumer riêng — và chương trình nào cũng phải tự viết lại chuyện lưu vị trí đọc (offset), thử lại khi mạng chập chờn, đẩy tin hỏng sang Dead-Letter Topic, chuyển đổi JSON/Avro, quản lý mật khẩu, tắt êm và chạy nhiều bản sao để chịu tải. Ngoài đời ở công ty, mấy script đồng bộ viết vội kiểu đó thường biến thành phần code dễ vỡ và khó bảo trì nhất trong cả hệ thống.</p>
<p>Ra đời từ <strong>Apache Kafka 0.9</strong>, <strong>Kafka Connect</strong> giống như <strong>hệ thống ổ cắm chuyển đổi chuẩn (như chuẩn USB-C của nhà máy dữ liệu)</strong> gắn sẵn trong hệ sinh thái Kafka. Thay vì tự viết, build và nuôi một microservice Node.js hay Spring Boot chỉ để chép dữ liệu vào hoặc ra khỏi Kafka, bạn chạy một cụm <strong>Worker</strong> dùng chung, gắn sẵn các plugin connector đã được kiểm chứng, rồi khai báo mỗi luồng đồng bộ bằng một <strong>tệp cấu hình JSON</strong> gửi qua HTTP. Kafka Connect chia mọi kết nối theo đúng hai chiều rạch ròi:</p>
<ul>
  <li><strong>Source Connector (bộ kết nối nguồn):</strong> kéo dữ liệu <em>từ</em> hệ thống ngoài (như WAL — Write-Ahead Log, nhật ký ghi trước lưu mọi thay đổi giao dịch của PostgreSQL — qua Debezium, bảng CSDL, tệp nhật ký) rồi đẩy <em>vào</em> topic Kafka. Bên dưới, các Task của nó bọc một <strong>Kafka Producer</strong> chuẩn và lưu vị trí đọc phía nguồn vào topic offset nội bộ của chính Connect.</li>
  <li><strong>Sink Connector (bộ kết nối đích):</strong> đọc bản ghi <em>từ</em> topic Kafka rồi ghi <em>ra</em> hệ thống ngoài (như Elasticsearch, S3/R2, Redis, kho dữ liệu). Bên dưới, các Task của nó bọc một <strong>Kafka Consumer</strong> chuẩn thuộc consumer group <code>connect-&lt;tên-connector&gt;</code>, commit offset Kafka vào <code>__consumer_offsets</code> giống hệt consumer bạn học ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a>.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Nguồn ngoài</span><span class="lz-t">PostgreSQL của LabFlow</span><span class="lz-d">Lưu bảng đặt phòng, phòng lab, thiết bị. Mọi thay đổi được thu gom mà không phải sửa code nghiệp vụ API (chi tiết ở Bài 7.2).</span></div>
  <div class="lz-step"><span class="lz-k">2. Source Connector</span><span class="lz-t">Source Task &rarr; SMT &rarr; Converter</span><span class="lz-d">Đọc thay đổi từ nguồn, biến đổi bản ghi qua SMT, mã hoá thành byte qua Converter rồi phát vào Kafka, đồng thời lưu vị trí nguồn vào <code>connect-offsets</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Cụm Kafka</span><span class="lz-t"><code>labflow.bookings</code> (6 partition)</span><span class="lz-d">Nhật ký sự kiện phân mảnh bền vững, tách rời hoàn toàn nguồn phát với mọi dịch vụ và đích đọc phía sau.</span></div>
  <div class="lz-step"><span class="lz-k">4. Sink Connectors</span><span class="lz-t">Converter &rarr; SMT &rarr; Sink Task (+ DLQ)</span><span class="lz-d">Các nhóm connector độc lập cùng đọc một topic, giải mã byte, chạy SMT rồi đẩy sang Elasticsearch, S3/R2 hoặc Redis (Bài 7.4), tách bản ghi độc hại sang DLQ.</span></div>
</div>

<p>Trước khi so sánh rạch ròi giữa Kafka Connect, Spring/Node client và Kafka Streams, ta hãy mở nắp xem bên trong Connect trước để các khái niệm <strong>Task</strong>, <strong>Converter</strong> và <strong>SMT</strong> hoàn toàn rõ ràng — bảng chọn công cụ đầy đủ nằm ngay cuối Mục 2.</p>

<h3>2. Bên trong Kafka Connect: Worker, Connector, Task, Converter, SMT và Sink DLQ</h3>
<p>Trước hết, hãy nhìn thẳng vào <strong>thứ tự dữ liệu đi qua Kafka Connect</strong>. Hãy đặc biệt chú ý tính đối xứng ngược giữa hai chiều — đây là chỗ người mới rất hay nhầm: ở chiều <strong>Source</strong>, <strong>SMT chạy <em>trước</em> Converter</strong> (khi bản ghi còn đang ở dạng có cấu trúc); còn ở chiều <strong>Sink</strong>, <strong>Converter chạy <em>trước</em> SMT</strong> (phải giải mã mảng byte thành bản ghi có cấu trúc trước rồi SMT mới sửa trường được):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Source Task</span><span class="lz-t"><code>poll()</code> &rarr; <code>ConnectRecord</code></span><span class="lz-d">Đọc dòng/sự kiện từ hệ thống ngoài và tạo <code>ConnectRecord</code> (đối tượng bản ghi trung lập nội bộ của Connect chứa key, value, schema và metadata).</span></div>
  <div class="lz-step"><span class="lz-k">2. Source SMT</span><span class="lz-t">Chạy TRƯỚC Converter</span><span class="lz-d">Biến đổi không trạng thái trên từng bản ghi (che PII, bỏ cột, đổi tên topic) trực tiếp trên các trường có cấu trúc của <code>ConnectRecord</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3. Source Converter</span><span class="lz-t"><code>ConnectRecord</code> &rarr; byte</span><span class="lz-d">Mã hoá key và value thành mảng byte thô (JSON, Avro, Protobuf hoặc String) để Producer nội bộ đẩy lên Kafka.</span></div>
  <div class="lz-step"><span class="lz-k">4. Kafka Topic</span><span class="lz-t">Nhật ký byte thô</span><span class="lz-d">Broker chỉ lưu các mảng byte key/value theo từng partition — hoàn toàn không biết cấu trúc <code>ConnectRecord</code> của Connect.</span></div>
  <div class="lz-step"><span class="lz-k">5. Sink Converter</span><span class="lz-t">Chạy TRƯỚC SMT</span><span class="lz-d">Giải mã byte từ Kafka ngược lại thành <code>ConnectRecord</code> có cấu trúc (đây là nơi <code>JsonConverter</code> kiểm tra <code>schemas.enable</code>).</span></div>
  <div class="lz-step"><span class="lz-k">6. Sink SMT &rarr; Sink Task</span><span class="lz-t">Biến đổi &rarr; <code>put()</code> (+ DLQ)</span><span class="lz-d">Chạy chuỗi SMT phía Sink, rồi trao lô bản ghi cho <code>SinkTask.put()</code> ghi ra đích ngoài — đẩy bản ghi hỏng sang DLQ nếu có cấu hình.</span></div>
</div>

<h4>Phân cấp thực thi: Worker, Connector và Task</h4>
<p>Hãy hình dung cụm Kafka Connect như một <strong>đội bốc xếp ở cảng container chuyển hàng giữa xe tải ngoài và đoàn tàu Kafka</strong>:</p>
<ul>
  <li><strong>Worker (tiến trình công nhân):</strong> tiến trình JVM thật đang chạy trên máy chủ hoặc container Docker. Một Worker có thể chạy đồng thời nhiều Task thuộc nhiều Connector khác nhau. Worker cung cấp RAM, CPU, đường dẫn tải plugin (<code>plugin.path</code>) và — ở chế độ phân tán — phục vụ REST API.</li>
  <li><strong>Connector (tổ trưởng lập kế hoạch):</strong> một thực thể cấu hình logic (vd <code>labflow-pg-source</code> hay <code>labflow-es-sink</code>). Việc duy nhất của Connector là đọc cấu hình, nhìn hệ thống nguồn/topic rồi <strong>chia nhỏ thành danh sách cấu hình giao cho các Task</strong>. Điểm phải nhớ kỹ: <em>bản thân Connector KHÔNG trực tiếp đọc hay ghi từng dòng dữ liệu</em>!</li>
  <li><strong>Task (tác vụ thực thi — người trực tiếp bốc hàng):</strong> đơn vị chạy song song thật sự (một luồng bên trong Worker) gọi <code>poll()</code> (với <code>SourceTask</code>) hoặc <code>put()</code> (với <code>SinkTask</code>) để chuyển từng lô bản ghi. Bạn đặt trần số Task bằng <strong><code>tasks.max</code></strong>, nhưng có hai giới hạn vật lý không thể vượt qua:
    <ul>
      <li>Với <strong>Sink Connector</strong>, mỗi Task chạy một Kafka Consumer trong nhóm <code>connect-&lt;tên-connector&gt;</code>. Vì mỗi partition chỉ giao cho tối đa 1 consumer trong cùng nhóm (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>), nếu topic <code>labflow.bookings</code> có 6 partition mà bạn đặt <code>tasks.max=12</code> thì có đúng <strong>6 Task thừa ngồi chơi</strong> không được chia partition nào, chỉ tốn luồng và RAM của Worker!</li>
      <li>Với <strong>Source Connector</strong>, chính Connector tự quyết định số Task thực tế (tối đa bằng <code>tasks.max</code>): ví dụ bộ đọc 3 bảng độc lập chỉ tạo tối đa 3 Task dù đặt <code>tasks.max=4</code>; còn Debezium PostgreSQL đọc 1 luồng WAL duy nhất thì chỉ chạy 1 Task (xem kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>).</li>
    </ul>
  </li>
</ul>

<h4>Đường ống dữ liệu bên trong mỗi Task: Converter, SMT và Xử lý lỗi / Sink DLQ</h4>
<ul>
  <li><strong>Converter (người phiên dịch định dạng):</strong> chuyển đổi qua lại giữa đối tượng <code>ConnectRecord</code> nội bộ của Connect và mảng byte trên Kafka (<code>key.converter</code>, <code>value.converter</code>). Phổ biến có <code>StringConverter</code>, <code>JsonConverter</code>, và <code>AvroConverter</code> / <code>ProtobufConverter</code> đi kèm Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>). <strong>Cái bẫy mặc định mà rất nhiều người mới vấp phải:</strong> <code>org.apache.kafka.connect.json.JsonConverter</code> mặc định bật <strong><code>schemas.enable=true</code></strong>, tức là nó đòi mỗi tin nhắn JSON phải bọc thêm khung <code>{"schema": {...}, "payload": {...}}</code>! Khi dịch vụ Node.js hoặc Spring Boot của LabFlow phát JSON UTF-8 thuần không có khung đó, Sink Connector để mặc định sẽ nổ lỗi <code>DataException</code> và chết ngay ở offset 0 trừ khi bạn đặt tường minh <code>value.converter.schemas.enable=false</code>.</li>
  <li><strong>SMT — Single Message Transform (trạm biến đổi đơn bản ghi):</strong> chuỗi bộ lọc không trạng thái (stateless) xử lý từng <code>ConnectRecord</code> đang đi qua băng chuyền — chạy <em>trước</em> Converter ở chiều Source và <em>sau</em> Converter ở chiều Sink. Các SMT dựng sẵn giải quyết gọn nhiều việc lặt vặt mà không cần viết app riêng: <code>MaskField</code> (thay <em>toàn bộ</em> giá trị của trường bằng giá trị rỗng theo kiểu dữ liệu như <code>""</code> hoặc <code>0</code>, hoặc bằng đúng chuỗi cố định trong <code>replacement</code> như <code>"***@masked"</code> — <code>MaskField</code> thật <em>không</em> giữ lại phần tên miền email; nếu muốn che một phần mà vẫn giữ tên miền thì <code>RegexRouter</code> cũng không làm được vì nó chỉ đổi tên topic, bạn phải viết SMT riêng hoặc xử lý che ngay ở nguồn), <code>ReplaceField</code> (bỏ hoặc đổi tên cột nội bộ), <code>RegexRouter</code> (đổi tên topic đích), <code>InsertField</code> (gắn dấu thời gian), hay SMT chuyên dụng như <code>OutboxEventRouter</code> của Debezium (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>). Nguyên tắc vàng: SMT chỉ nhìn <strong>đúng một bản ghi tại một thời điểm</strong> — tuyệt đối không nhồi join nhiều bảng, gọi API chậm hay đếm theo cửa sổ vào SMT.</li>
  <li><strong>Xử lý lỗi, Thử lại, Ghi log &amp; Dead Letter Queue (DLQ — khay thư chết):</strong> mặc định <strong><code>errors.tolerance=none</code></strong> — chỉ cần gặp 1 bản ghi lỗi JSON hay sai định dạng, Task lập tức chuyển sang <strong><code>FAILED</code></strong> và đóng băng toàn bộ các partition nó phụ trách cho tới khi người vận hành vào xử lý! Với lỗi tạm thời do mạng hay CSDL đích bận, cấu hình <strong><code>errors.retry.timeout</code></strong> (mặc định <code>0</code> ms = không thử lại; vd đặt <code>300000</code> ms để thử lại trong 5 phút) và <strong><code>errors.retry.delay.max.ms</code></strong> (mặc định <code>60000</code> ms thời gian chờ tối đa giữa hai lần thử lại). Khi bật <strong><code>errors.tolerance=all</code></strong> cho Sink Connector, luôn ghép kèm hai lớp phát hiện: (1) <strong>ghi log lỗi</strong> bằng <strong><code>errors.log.enable=true</code></strong> (và <strong><code>errors.log.include.messages=true</code></strong> khi dev hoặc trên topic không có PII — nhớ giữ <code>false</code> nếu payload thô có PII chưa che), đây là lớp phát hiện bắt buộc nếu bạn dùng <code>errors.tolerance=all</code> mà không gắn DLQ; và (2) <strong>Sink DLQ</strong> bằng <strong><code>errors.deadletterqueue.topic.name</code></strong> kèm <strong><code>errors.deadletterqueue.context.headers.enable=true</code></strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>). <strong>Phạm vi chính xác của DLQ:</strong> cơ chế DLQ tích hợp của Kafka Connect chỉ áp dụng cho <strong>Sink Connector</strong> với các lỗi phát sinh trong bước <strong>convert (giải mã), transform (SMT) và <code>put()</code></strong> (khi plugin Sink báo bản ghi lỗi qua <code>ErrantRecordReporter</code>; lỗi nghiêm trọng không bắt được trong <code>put()</code> vẫn làm Task chuyển sang <code>FAILED</code>). Source Connector không có Sink DLQ tương tự mà dựa vào <code>errors.tolerance</code>, <code>errors.log.*</code> hoặc xử lý phía nguồn.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Plugin Path (JAR)</span><span class="lz-v">Các gói plugin Connector, Converter, SMT nạp qua classloader tách biệt (cơ chế nạp thư viện độc lập của Java giúp hai plugin dùng hai phiên bản thư viện khác nhau không đụng độ nhau) từ <code>plugin.path</code> (đóng gói cố định trong ảnh Docker trên production).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Connector &amp; Tasks</span><span class="lz-v">Connector lập kế hoạch chia việc (chặn trần bởi <code>tasks.max</code>); các SourceTask/SinkTask chạy luồng song song gọi <code>poll()</code> hoặc <code>put()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Chuỗi SMT</span><span class="lz-v">Biến đổi không trạng thái theo thứ tự (<code>MaskField</code>, <code>ReplaceField</code>, <code>RegexRouter</code>) trên từng <code>ConnectRecord</code> (chạy trước Converter ở Source; sau Converter ở Sink).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Converters</span><span class="lz-v"><code>key.converter</code> và <code>value.converter</code> đổi byte &harr; dữ liệu (<code>JsonConverter</code> với <code>schemas.enable</code>, hoặc Avro/Protobuf kèm Schema Registry).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Kafka Client + DLQ</span><span class="lz-v">Kafka Producer (Source) / Consumer group <code>connect-&lt;tên&gt;</code> (Sink) + thử lại (<code>errors.retry.*</code>), log lỗi và đẩy bản ghi hỏng sang DLQ khi bật <code>errors.tolerance=all</code>.</span></div>
</div>

<h4>Demo 1 (mô phỏng Node.js chạy thật): Source &rarr; SMT &rarr; Converter &rarr; Kafka &rarr; Converter &rarr; SMT &rarr; Sink + DLQ</h4>
<p>Chạy mô phỏng thuần Node.js sau để so sánh trực tiếp 3 cấu hình trên cùng 6 bản ghi đặt phòng LabFlow (có chứa email sinh viên và 1 bản ghi JSON bị hỏng ở offset 3). Kết quả dưới đây đo trên máy soạn (macOS arm64, Node v22.23.3) — máy bạn sẽ cho cùng số đếm:</p>

<pre><code class="language-bash">node chay/kafka-7-1-connect/01-mo-phong-source-sink-converter-smt.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-7-1-connect/01-mo-phong-source-sink-converter-smt.mjs</span>
<span class="tok-comment">// Khớp đúng hành vi MaskField$Value thật: thay cả trường bằng chuỗi replacement (không giữ tên miền)</span>
function applySmts(record, { maskPii, maskReplacement = '***@masked', dropInternal, routePrefix }) {
  const value = { ...record.value };
  if (maskPii &amp;&amp; typeof value.studentEmail === 'string') {
    value.studentEmail = maskReplacement;
  }
  if (dropInternal) delete value.internalNote;
  const topic = &#96;&#36;{routePrefix}.&#36;{record.sourceTable}&#96;;
  return { ...record, topic, value };
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Kafka Connect: Source -&gt; SMT -&gt; Converter -&gt; Kafka -&gt; Converter -&gt; SMT -&gt; Sink + DLQ
Môi trường đo: darwin arm64, Node v22.23.3

=== Kich ban A (SAI): mac dinh schemas.enable=true + errors.tolerance=none ===
  Cau hinh Sink : schemas.enable=true | errors.tolerance=none | maskPii=false | dlq=false
  Source offset : connect-offsets[source:bookings]=106 (tong=6 ban ghi)
  Sink Task     : state=FAILED | synced=0 | dlq=0 | committedOffset=0 | lag=6 | piiLo=0
  Ly do FAILED  : offset=0: DataException: JsonConverter with schemas.enable=true requires "schema" and "payload" fields

=== Kich ban B (NUA VOI): schemas.enable=false, nhung errors.tolerance=none + khong che PII ===
  Cau hinh Sink : schemas.enable=false | errors.tolerance=none | maskPii=false | dlq=false
  Source offset : connect-offsets[source:bookings]=106 (tong=6 ban ghi)
  Sink Task     : state=FAILED | synced=3 | dlq=0 | committedOffset=3 | lag=3 | piiLo=3
  Ly do FAILED  : offset=3: Expected property name or '}' in JSON at position 1 (line 1 column 2)
  Mau ban ghi 1 : topic=labflow.synced.bookings | id=101 | room=LAB-A101 | email=cuong.se@fptu.edu.vn

=== Kich ban C (CHUAN): schemas.enable=false + SMT MaskField (replacement="***@masked") + errors.tolerance=all + DLQ ===
  Cau hinh Sink : schemas.enable=false | errors.tolerance=all | maskPii=true | dlq=true
  Source offset : connect-offsets[source:bookings]=106 (tong=6 ban ghi)
  Sink Task     : state=RUNNING | synced=5 | dlq=1 | committedOffset=6 | lag=0 | piiLo=0
  Mau ban ghi 1 : topic=labflow.synced.bookings | id=101 | room=LAB-A101 | email=***@masked
  Mau DLQ       : topic=labflow.connect-sink-dlq | offsetGoc=3 | raw={broken_json</div>

<p>Nhìn kỹ 3 kịch bản đặt cạnh nhau. Ở <strong>Kịch bản A</strong>, chỉ quên đặt <code>schemas.enable=false</code> làm Sink Task nổ ngay ở offset 0, không đồng bộ nổi một dòng nào (<code>synced=0</code>, <code>lag=6</code>). Ở <strong>Kịch bản B</strong>, đã tắt khung schema nên 3 dòng đầu đi qua được (nhưng làm lộ 3 email sinh viên thật vì chưa gắn SMT che PII), rồi tới offset 3 gặp JSON hỏng là Task chết đứng vì <code>errors.tolerance=none</code>, làm kẹt luôn 2 bản ghi lành phía sau (<code>lag=3</code>). Ở <strong>Kịch bản C</strong>, kết hợp <code>schemas.enable=false</code> + SMT <code>MaskField&#36;Value</code> (<code>replacement="***@masked"</code> — thay trọn cả trường giống đúng hành vi thật của <code>MaskField</code>; nếu muốn giữ lại tên miền <code>@fptu.edu.vn</code> thì phải viết SMT riêng hoặc che ở nguồn) + <code>errors.tolerance=all</code> + DLQ giúp đồng bộ đủ 5 bản ghi lành với <code>piiLo=0</code>, cách ly đúng 1 bản ghi hỏng sang <code>labflow.connect-sink-dlq</code> và giữ Task ở trạng thái <code>RUNNING</code> với <code>lag=0</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Để mặc định <code>JsonConverter</code> với <code>schemas.enable=true</code> khi đọc topic JSON thuần, HOẶC bật <code>errors.tolerance=all</code> mà QUÊN khai báo topic DLQ lẫn ghi log lỗi.</strong> Hai thái cực đều nguy hiểm ngang nhau. Quên tắt <code>schemas.enable</code> làm Task chết ngay ở dòng đầu tiên khi gặp JSON từ Node.js/Spring. Ngược lại, bật <code>errors.tolerance=all</code> mà <em>không</em> đặt <code>errors.deadletterqueue.topic.name</code> (và không bật <code>errors.log.enable=true</code>) sẽ khiến Kafka Connect <strong>âm thầm nuốt và vứt bỏ</strong> mọi bản ghi lỗi rồi vẫn tăng offset — bảng giám sát xanh rì trong khi dữ liệu bốc hơi không dấu vết! Luôn ghép cặp <code>errors.tolerance=all</code> với topic DLQ, ghi log lỗi, bật header ngữ cảnh và gắn cảnh báo khi DLQ có tin nhắn mới.</p></div>

<h4>Giờ đã hiểu Task, Converter và SMT: khi nào dùng Kafka Connect vs tự viết Spring/Node vs Kafka Streams</h4>
<p>Một lỗi hay gặp ở người mới (và cũng là câu hỏi mở đầu rất hay gặp khi phỏng vấn) là nhồi nghiệp vụ phức tạp vào SMT của Kafka Connect — hoặc ngược lại, tự viết hàng trăm dòng KafkaJS/Spring chỉ để chép dữ liệu chuẩn mà Connect làm sẵn. Hãy phân định ranh giới bằng bảng sau:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Kafka Connect (Chương 7)</th>
      <th>Spring Kafka / Node.js KafkaJS (Chương 6)</th>
      <th>Kafka Streams (Chương 8)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Việc chính</td>
      <td>Đưa dữ liệu chuẩn vào/ra giữa Kafka và hệ thống ngoài (CSDL, search, S3, cache)</td>
      <td>Nghiệp vụ phức tạp, quy trình miền, gọi API đối tác/thanh toán/thông báo</td>
      <td>Tính toán luồng liên tục có trạng thái: Kafka &rarr; Kafka (join, cửa sổ thời gian, gom nhóm)</td>
    </tr>
    <tr>
      <td>Cách dựng</td>
      <td>Cấu hình JSON khai báo + plugin sẵn có (hầu như không viết code app)</td>
      <td>Viết mã ứng dụng Java/Spring Boot hoặc TypeScript/Node.js</td>
      <td>Viết topology Kafka Streams nhúng trong ứng dụng Java</td>
    </tr>
    <tr>
      <td>Mức biến đổi dữ liệu</td>
      <td>Chỉ biến đổi nhẹ, không trạng thái trên từng bản ghi (SMT: che, bỏ cột, đổi tên)</td>
      <td>Tuỳ ý theo nghiệp vụ, giao dịch CSDL, gửi email/push</td>
      <td>Gom nhóm có trạng thái, đếm theo cửa sổ 5 phút, join luồng với bảng</td>
    </tr>
    <tr>
      <td>Ví dụ trong LabFlow</td>
      <td>Bắt thay đổi PostgreSQL bằng CDC (7.2), đẩy sự kiện ra Elasticsearch/S3/Redis (7.4)</td>
      <td>Tính phí phạt trả thiết bị muộn, gửi thông báo đặt phòng, kiểm tra quy tắc mượn</td>
      <td>Thống kê tỷ lệ dùng phòng lab theo từng khung 5 phút (<a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a>)</td>
    </tr>
  </tbody>
</table>

<h3>3. Chế độ đơn lẻ (Standalone) vs Chế độ phân tán (Distributed): ba topic nội bộ, Rebalance và chịu lỗi</h3>
<p>Kafka Connect có hai chế độ chạy — và mang nhầm chế độ dev lên production là sai lầm rất hay gặp:</p>
<ul>
  <li><strong>Chế độ đơn lẻ (Standalone — <code>connect-standalone.sh</code>):</strong> chạy duy nhất 1 tiến trình Worker, đọc cấu hình từ tệp <code>.properties</code> cục bộ và ghi offset nguồn ra một tệp trên đĩa (<code>offset.storage.file.filename</code>). <strong>Không chịu lỗi</strong> và <strong>không mở rộng ngang được</strong>. Nếu container chết hoặc bị tạo lại trên đĩa tạm, tệp offset biến mất — Source Connector hoặc dừng hẳn, hoặc đọc lại từ đầu gây trùng dữ liệu. Chỉ dùng Standalone để thử nhanh trên máy cá nhân.</li>
  <li><strong>Chế độ phân tán (Distributed — <code>connect-distributed.sh</code>):</strong> chạy một cụm nhiều Worker không lưu trạng thái trên đĩa (stateless), cùng chia sẻ một <strong><code>group.id</code></strong> (vd <code>labflow-connect-cluster</code>). Điểm thiết kế cực kỳ khéo của Kafka Connect là: <strong>các Worker điều phối nhau bằng chính giao thức consumer group của Kafka</strong>, và lưu toàn bộ "bộ não chung" của cụm vào <strong>ba topic nội bộ trên Kafka</strong> — cả ba <strong>BẮT BUỘC dùng <code>cleanup.policy=compact</code></strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>) để Kafka luôn giữ phiên bản mới nhất của từng khoá vô thời hạn thay vì xoá sạch sau 7 ngày:
    <ol>
      <li><strong><code>config.storage.topic</code> (vd <code>connect-configs</code>):</strong> lưu cấu hình mọi Connector và Task. <strong>Bắt buộc đúng 1 partition</strong> và <code>cleanup.policy=compact</code> (kèm <code>replication.factor=3</code> trên production). Vì sao nhất định phải 1 partition? Vì mọi Worker phải đọc topic này từ đầu tới cuối để dựng đúng một lịch sử cấu hình giống hệt nhau — nếu có nhiều partition, thứ tự áp dụng các lần cập nhật cấu hình giữa các Worker sẽ lệch nhau!</li>
      <li><strong><code>offset.storage.topic</code> (vd <code>connect-offsets</code>):</strong> lưu vị trí đọc phía nguồn — như ID dòng cuối, vị trí tệp, hay LSN (Log Sequence Number — số thứ tự vị trí byte trong nhật ký WAL của PostgreSQL) — cho các <strong>Source Connector</strong>. Nhiều partition (thường 25), <code>cleanup.policy=compact</code>. Hãy nhớ thật kỹ: <strong>Sink Connector</strong> <em>không</em> lưu offset đọc Kafka ở đây — nó commit ngay vào topic <code>__consumer_offsets</code> chuẩn dưới tên nhóm <code>connect-&lt;tên-connector&gt;</code>.</li>
      <li><strong><code>status.storage.topic</code> (vd <code>connect-status</code>):</strong> lưu trạng thái hiện tại (<code>RUNNING</code>, <code>PAUSED</code>, <code>FAILED</code>, <code>UNASSIGNED</code>) của từng Connector và Task để bất kỳ Worker nào nhận yêu cầu <code>GET /connectors/&lt;tên&gt;/status</code> cũng trả lời được tình trạng cả cụm. Nhiều partition (thường 5), <code>cleanup.policy=compact</code>.</li>
    </ol>
  </li>
</ul>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Chế độ đơn lẻ (Standalone)</th>
      <th>Chế độ phân tán (Distributed — chuẩn production)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Số lượng Worker</td>
      <td>Đúng 1 tiến trình</td>
      <td>Nhiều tiến trình stateless cùng một <code>group.id</code></td>
    </tr>
    <tr>
      <td>Quản lý cấu hình</td>
      <td>Tệp <code>.properties</code> nằm trên đĩa máy</td>
      <td>REST API (cổng 8083), lưu bền vững trong <code>connect-configs</code> (1 partition, compact)</td>
    </tr>
    <tr>
      <td>Lưu offset nguồn</td>
      <td>Tệp cục bộ (<code>offset.storage.file.filename</code>)</td>
      <td>Topic Kafka dạng compact (<code>connect-offsets</code>), nhân bản qua nhiều broker</td>
    </tr>
    <tr>
      <td>Khi một Worker sập</td>
      <td>Mọi connector &amp; task chết theo cho tới khi khởi động tay</td>
      <td>Coordinator chạy <strong>Rebalance hợp tác tăng dần</strong>; chỉ chuyển Task của Worker chết sang Worker còn sống</td>
    </tr>
    <tr>
      <td>Khi nào dùng</td>
      <td>Chỉ thử nhanh cục bộ trên máy dev</td>
      <td>Staging, production và mọi hệ Docker/Kubernetes cần chịu lỗi</td>
    </tr>
  </tbody>
</table>

<h4>Rebalance hợp tác trong chế độ phân tán cứu cụm ra sao khi một Worker sập (và độ trễ mặc định 5 phút!)</h4>
<p>Tương tự consumer hiện đại (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>), chế độ phân tán của Kafka Connect dùng <strong>Rebalance hợp tác tăng dần (Incremental Cooperative Rebalancing)</strong>. Khi <code>worker-2</code> bị OOM kill (Out-Of-Memory — hết RAM nên hệ điều hành buộc dừng tiến trình) hay mất điện, các Task đang chạy khoẻ trên <code>worker-1</code> và <code>worker-3</code> không bị dừng. Tuy nhiên, các Task mồ côi của <code>worker-2</code> <strong>KHÔNG được giao lại ngay lập tức</strong>: sau khi phát hiện Worker chết (mất cỡ <strong><code>session.timeout.ms</code></strong>, mặc định 10 giây), Worker trưởng cố tình chờ thêm tối đa <strong><code>scheduled.rebalance.max.delay.ms</code></strong> (mặc định <strong><code>300000</code> ms = 5 phút</strong>) xem <code>worker-2</code> có quay lại không (chẳng hạn khi rolling restart). Trong suốt thời gian chờ đó, các Task CDC hoặc Sink mồ côi đứng ở trạng thái <code>UNASSIGNED</code> và luồng dữ liệu của chúng tạm ngưng:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Worker-2 sập (phát hiện sau <code>session.timeout.ms</code>)</div><div class="lz-nsub">Khi mất nhịp tim heartbeat quá <code>session.timeout.ms</code> của worker (mặc định 10 giây), coordinator xác nhận <code>worker-2</code> rớt khỏi <code>labflow-connect-cluster</code>. Các Task trên <code>worker-1</code> và <code>worker-3</code> vẫn giữ nguyên <code>RUNNING</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Worker trưởng chờ tối đa <code>scheduled.rebalance.max.delay.ms</code> (mặc định 300000 ms)</div><div class="lz-nsub">Thay vì xáo trộn ngay, Worker trưởng hẹn rebalance trễ (mặc định 5 phút) để Worker cũ có cơ hội quay lại nhận lại Task cũ. <strong>Trong lúc chờ, các Task CDC/Sink mồ côi bị đứng (<code>UNASSIGNED</code>).</strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hết thời gian chờ &rarr; giao lại Task mồ côi &amp; nạp offset</div><div class="lz-nsub">Hết <code>scheduled.rebalance.max.delay.ms</code> mà <code>worker-2</code> chưa quay lại, Worker trưởng mới giao các Task mồ côi cho <code>worker-1</code> và <code>worker-3</code>; Source nạp lại từ <code>connect-offsets</code>, Sink nạp từ <code>__consumer_offsets</code>. <strong>Nguyên tắc thực tế:</strong> mặc định cụm khôi phục sau tối đa ~5 phút — hãy hạ <code>scheduled.rebalance.max.delay.ms</code> (vd 30000–60000 ms) nếu cần RTO ngắn!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thêm Worker-4 &rarr; tự san tải êm ái</div><div class="lz-nsub">Qua hai vòng hợp tác, chỉ vài Task trên Worker đông tải được thu hồi và chuyển sang <code>worker-4</code> mà không làm gián đoạn cả cụm.</div></div></div>
</div>

<h4>Cả Sink LẪN Source Connector mặc định đều giao ít nhất một lần (at-least-once) — và phạm vi của KIP-618</h4>
<p>Nhiều kỹ sư chỉ nhớ <strong>Sink Connector</strong> giao <strong>ít nhất một lần (at-least-once)</strong> mà quên rằng <strong>Source Connector mặc định cũng là at-least-once</strong>! Worker của Source đẩy bản ghi vào Kafka liên tục, nhưng chỉ flush vị trí đọc phía nguồn vào <code>connect-offsets</code> theo định kỳ mỗi <strong><code>offset.flush.interval.ms</code></strong> (mặc định <strong><code>60000</code> ms = 60 giây</strong>). Nếu <code>worker-2</code> sập sau khi đã phát 4 dòng từ PostgreSQL vào Kafka nhưng <em>trước</em> kỳ flush 60 giây kế tiếp, Source Task khi được giao lại trên Worker sống sẽ đọc tiếp từ offset cũ đã flush, kéo lại 4 dòng đó và sinh <strong>bản ghi trùng (duplicate)</strong> vào Kafka (<code>lostOffsets=0</code>, <code>duplicates &gt; 0</code>) — vì vậy consumer và sink phía sau vẫn bắt buộc phải idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</p>
<p>Từ <strong>Apache Kafka 3.3 (KIP-618)</strong>, Connect bổ sung chế độ <strong>exactly-once cho Source Connector</strong> khi bật <strong><code>exactly.once.source.support=enabled</code></strong> trên Worker (dùng giao dịch Kafka để ghi đồng thời bản ghi lên topic và cập nhật <code>connect-offsets</code>). Nhớ rõ ranh giới của nó: KIP-618 chỉ đảm bảo đúng một lần <em>trong phạm vi Kafka</em> (không phát trùng vào topic Kafka khi Source Task sập/rebalance), <strong>không</strong> bao trùm sang hệ thống CSDL hay đích ngoài không có giao dịch phân tán với Kafka.</p>

<h4>Demo 2 (mô phỏng Node.js chạy thật): Cụm phân tán, trần <code>tasks.max</code>, độ trễ rebalance, bản trùng phía Source và kiểm tra khởi động Connect 4.x</h4>
<p>Chạy Demo 2 để tận mắt thấy cụm 3 Worker chia Task, lộ ra 2 Sink Task thừa ngồi chơi khi đặt <code>tasks.max=8</code> trên topic 6 partition, mô phỏng độ trễ phục hồi mặc định ~310 giây (<code>session.timeout.ms=10000</code> + <code>scheduled.rebalance.max.delay.ms=300000</code>) kèm 4 bản ghi Source trùng do chưa kịp flush theo <code>offset.flush.interval.ms=60000</code> khi <code>worker-2</code> sập, tự san tải khi thêm <code>worker-4</code>, và thấy Connect 4.x từ chối khởi động khi cấu hình sai <code>connect-configs</code>:</p>

<pre><code class="language-bash">node chay/kafka-7-1-connect/02-mo-phong-distributed-rebalance.mjs</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Kafka Connect Distributed Mode: 3 topic noi bo, delay rebalance &amp; at-least-once
Môi trường đo: darwin arm64, Node v22.23.3

=== 1. Lap ke hoach Task &amp; tran song song ===
  Source labflow-pg-source : tables=3, tasks.max=4 -&gt; tao 3 task (khong vuot so bang)
  Sink   labflow-es-sink   : partitions=6, tasks.max=8 -&gt; tao 8 task, trong do 2 task THUA ngoi choi (0 partition)

=== 2. Cum 3 worker dang chay (group.id=labflow-connect-cluster) ===
  Phan bo ban dau: worker-1=4 task | worker-2=4 task | worker-3=3 task
  Tick 1: connect-offsets[rooms]=10 | __consumer_offsets[p0]=5

=== 3. Su co: worker-2 sap (OOM / mat dien) ===
  Task mo coi         : 4 (labflow-pg-source-1, labflow-es-sink-1, labflow-es-sink-4, labflow-es-sink-7)
  Do tre phuc hoi     : phat hien ~10000ms (session.timeout.ms) + cho 300000ms (scheduled.rebalance.max.delay.ms) -&gt; tong ~310000ms (310s)
  Trong luc cho delay : 7 task tren worker song van RUNNING | 4 task mo coi DUNG (UNASSIGNED)
  Sau het delay       : giu nguyen dang chay=7 | giao lai sang worker song=4
  Phan bo sau sap     : worker-1=6 task | worker-3=5 task
  Tick 2: connect-offsets[rooms]=24 | __consumer_offsets[p0]=10
  Kiem tra at-least-once: lostOffsets=0 | duplicates=4 (do 4 ban ghi Source chua kip flush theo offset.flush.interval.ms=60000ms bi doc lai)

=== 4. Mo rong ngang: them worker-4 vao cum ===
  Cooperative result  : giu nguyen=8 | san sang worker-4=3
  Phan bo sau mo rong : worker-1=4 task | worker-3=4 task | worker-4=3 task

=== 5. Connect 4.x kiem tra connect-configs luc khoi dong ===
  Cau hinh SAI  (delete, 3p)  : startupAllowed=false | result=STARTUP_REJECTED_ConfigException | loi=2
  Cau hinh CHUAN (compact, 1p): startupAllowed=true | result=WORKER_STARTED | loi=0</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cấu hình sai 3 topic nội bộ (sai policy/số partition hoặc để <code>RF=1</code>), HOẶC tưởng Connect tự khởi động lại Task <code>FAILED</code>.</strong> Có ba cú sốc vận hành rất hay gặp ở đây: (1) <strong>Sai <code>cleanup.policy</code> hoặc sai số partition của <code>connect-configs</code>:</strong> trên Apache Kafka Connect 4.x, Worker kiểm tra chặt <code>config.storage.topic</code> ngay lúc khởi động — nếu topic đặt <code>cleanup.policy=delete</code> hoặc nhiều hơn 1 partition, Worker sẽ <strong>báo lỗi (<code>ConfigException</code>) và từ chối khởi động</strong> chứ không chạy âm thầm (chỉ ở bản cũ không kiểm tra, hoặc khi topic đã bị đặt/đổi sang <code>delete</code> từ trước rồi mới quá hạn retention thì cấu hình mới bị xoá mất). Hãy luôn tạo trước cả 3 topic nội bộ với <code>cleanup.policy=compact</code> và <strong>đúng 1 partition</strong> cho <code>connect-configs</code>. (2) <strong>Để <code>replication.factor=1</code> trên cụm nhiều broker:</strong> mất broker giữ bản sao duy nhất sẽ làm thao tác ghi cấu hình qua REST thất bại và chặn mọi Worker mới khởi động. Luôn đặt <code>replication.factor=3</code> và <code>min.insync.replicas=2</code> trên production. (3) <strong>Tưởng Task <code>FAILED</code> sẽ tự hồi sinh:</strong> một Task đã chuyển sang <code>FAILED</code> sẽ <strong>không tự khởi động lại</strong> — ngay cả khi Connector cha vẫn báo <code>connector.state = RUNNING</code>! Nếu chỉ kiểm tra xem container Worker còn sống hay không, luồng đồng bộ sẽ đứng chết mà chẳng ai hay cho tới khi cảnh báo đúng <code>tasks[*].state == FAILED</code> và chủ động gọi restart.</p></div>

<h3>4. Quản trị cụm phân tán qua REST API (cổng 8083), giấu bí mật bằng <code>ConfigProvider</code> và cấu hình mẫu cho LabFlow</h3>
<p>Ở chế độ phân tán, mọi Worker Connect đều mở một cổng <strong>REST API</strong> (mặc định <strong><code>8083</code></strong>). Bạn gửi lệnh vào <em>bất kỳ</em> Worker nào trong cụm cũng được — nếu Worker đó không phải trưởng nhóm cho thao tác ghi, nó tự chuyển tiếp sang Worker trưởng! Các endpoint dùng hằng ngày:</p>
<ul>
  <li><code>GET /connector-plugins</code> — kiểm tra danh sách plugin JAR đã nạp trên <code>plugin.path</code> trước khi đẩy cấu hình.</li>
  <li><code>GET /connectors?expand=status</code> — lệnh kiểm nhanh toàn cụm chỉ trong một yêu cầu, trả về trạng thái sống/chết của <em>mọi</em> Connector và Task (lệnh đầu tiên trong mọi runbook sự cố).</li>
  <li><code>PUT /connectors/&lt;tên&gt;/config</code> — <strong>tạo mới hoặc cập nhật</strong> connector một cách idempotent (trả <code>201</code> khi tạo mới, <code>200</code> khi cập nhật — hợp với CI/CD GitOps hơn hẳn <code>POST /connectors</code> vì chạy lại lần hai không bị lỗi <code>409 Conflict</code>).</li>
  <li><code>GET /connectors/&lt;tên&gt;/status</code> — soi đồng thời cả <code>connector.state</code> <strong>lẫn</strong> từng phần tử trong <code>tasks[].state</code> (và đọc stack trace khi Task <code>FAILED</code>).</li>
  <li><code>PUT /connectors/&lt;tên&gt;/pause</code> và <code>PUT /connectors/&lt;tên&gt;/resume</code> — tạm dừng êm ái lúc bảo trì CSDL đích mà không mất offset đã lưu.</li>
  <li><code>POST /connectors/&lt;tên&gt;/restart?includeTasks=true&amp;onlyFailed=true</code> — khởi động lại các Task bị lỗi sau khi khắc phục sự cố. <strong>Chú ý tham số truy vấn:</strong> gọi trần <code>POST /connectors/&lt;tên&gt;/restart</code> với mặc định chỉ khởi động lại bộ lập kế hoạch Connector, còn Task đang <code>FAILED</code> vẫn nằm im ở <code>FAILED</code>!</li>
</ul>

<h4>Demo 3 (máy chủ HTTP cục bộ thật trên <code>127.0.0.1:20041</code>): Vòng đời REST API, bẫy <code>includeTasks</code> và <code>ConfigProvider</code> chống lộ mật khẩu</h4>
<p>Chạy Demo 3 để bật một máy chủ HTTP thật trên <code>127.0.0.1:20041</code> mô phỏng REST API cổng 8083 của Kafka Connect, thử <code>PUT</code> idempotent, giả lập Task chết (qua endpoint chỉ có trong mô phỏng <code>/_sim/fail-task/...</code>) rồi kiểm nhanh bằng <code>GET /connectors?expand=status</code>, so sánh lệnh restart thiếu và đủ tham số, và kiểm tra kẻ gọi không xác thực dò <code>GET /config</code>. <strong>Phân biệt cực kỳ quan trọng:</strong> Kafka Connect thật <strong>KHÔNG bật xác thực sẵn</strong> — mã <code>HTTP 401</code> ở Demo 3 là do <strong>máy chủ mô phỏng tự bật lớp kiểm tra token</strong> để bạn đối chiếu chế độ có bảo vệ với chế độ mở trần:</p>

<pre><code class="language-bash">node chay/kafka-7-1-connect/03-mo-phong-rest-api-va-bao-mat.mjs</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Kafka Connect REST API (cong 8083) &amp; ConfigProvider
Môi trường đo: darwin arm64, Node v22.23.3

1. GitOps PUT idempotent : lan1=201 (tao moi) | lan2=200 (cap nhat, khong bao 409)
2. Task bi FAILED        : GET /connectors?expand=status -&gt; connector=RUNNING | task0=FAILED (luu y: connector VAN RUNNING!)
3. Restart THIEU tham so : includeTasks=false -&gt; task0=FAILED
4. Restart DUNG tham so  : includeTasks=true&amp;onlyFailed=true -&gt; task0=RUNNING
5. Goc ke xau (khong auth): HTTP 401 (do server mo phong bat auth) | mat khau trong connect-configs="&#36;{file:/etc/connect/secrets.properties:pg_password}" | loMatKhauTran=false</div>

<p>Đọc kỹ các dòng 2–5 của lần chạy thật đó. Khi <code>task0</code> chết về <code>FAILED</code>, <code>GET /connectors?expand=status</code> cho thấy Connector cha vẫn báo <code>connector=RUNNING</code>! Gọi <code>/restart</code> thiếu <code>includeTasks=true</code> khiến <code>task0</code> vẫn <code>FAILED</code>, còn truyền đủ <code>includeTasks=true&amp;onlyFailed=true</code> đã cứu <code>task0</code> về <code>RUNNING</code>. Ở dòng 5, nhớ kỹ rằng <strong><code>HTTP 401</code> ở đây là do server mô phỏng tự bật kiểm tra xác thực</strong> — trên Apache Kafka Connect thật mặc định không có xác thực, bất kỳ ai chạm cổng 8083 đều nhận <code>HTTP 200</code>! Để bật xác thực và mã hoá trên Connect thật, bạn dùng một (hoặc cả hai) cách: (1) bật TLS bằng <code>listeners=HTTPS://0.0.0.0:8083</code> kết hợp extension xác thực tích hợp <code>rest.extension.class=org.apache.kafka.connect.rest.basic.auth.extension.BasicAuthSecurityRestExtension</code> cùng cấu hình JAAS, và/hoặc (2) đặt reverse proxy / ingress có <strong>mTLS</strong> hoặc OIDC/RBAC chắn phía trước trong khi chỉ mở cổng 8083 trong mạng riêng. Kết hợp thêm <code>FileConfigProvider</code> giúp giá trị lưu trong <code>connect-configs</code> chỉ là chuỗi tham chiếu <code>&#36;{file:/etc/connect/secrets.properties:pg_password}</code> — mật khẩu CSDL thật không bao giờ lọt ra dạng trần!</p>

<h4>Cấu hình Worker Kafka Connect phân tán trên Apache Kafka 4.4.0 và khung JSON mẫu (connector giả định)</h4>
<p><em>(Các đoạn Docker Compose, tệp <code>.properties</code>, khung JSON mẫu và lệnh <code>curl</code> bên dưới không chạy trong bài — cần broker Kafka KRaft dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> cùng Docker Compose trên máy bạn; hành vi tương đương đã chạy thật ở Demo 1–3 phía trên.)</em></p>

<pre><code class="language-text"><span class="tok-comment"># connect-distributed.properties — gắn vào container apache/kafka:4.4.0</span>
bootstrap.servers=kafka:9092
group.id=labflow-connect-cluster

<span class="tok-comment"># Converter mặc định cho topic JSON UTF-8 thuần (Node.js &amp; Spring Boot của LabFlow)</span>
key.converter=org.apache.kafka.connect.storage.StringConverter
value.converter=org.apache.kafka.connect.json.JsonConverter
value.converter.schemas.enable=false

<span class="tok-comment"># 3 topic nội bộ dạng compact (trên production 3 broker đặt replication.factor=3; máy dev 1 node đặt 1)</span>
config.storage.topic=connect-configs
config.storage.replication.factor=1
offset.storage.topic=connect-offsets
offset.storage.replication.factor=1
offset.storage.partitions=25
status.storage.topic=connect-status
status.storage.replication.factor=1
status.storage.partitions=5

<span class="tok-comment"># Tinh chỉnh thời gian phục hồi &amp; flush offset nguồn (mặc định: delay rebalance 300000ms = 5 phút, flush 60000ms = 60 giây)</span>
scheduled.rebalance.max.delay.ms=60000
offset.flush.interval.ms=60000
<span class="tok-comment"># Tuỳ chọn (Kafka 3.3+, KIP-618): exactly.once.source.support=enabled</span>

<span class="tok-comment"># Quyền từng connector tự chỉnh tham số client (vd consumer.override.max.poll.records): mặc định là All từ Kafka 3.0; đặt None hoặc Principal ở cụm nhiều đội để siết quyền</span>
<span class="tok-comment"># connector.client.config.override.policy=None  # khoá hẳn ghi đè</span>

<span class="tok-comment"># Tách bí mật ra ngoài để mật khẩu trần không lọt vào connect-configs hay GET /config</span>
config.providers=file
config.providers.file.class=org.apache.kafka.common.config.provider.FileConfigProvider

<span class="tok-comment"># Thư mục chứa plugin JAR (vd Debezium, Sink Elasticsearch/S3)</span>
plugin.path=/opt/kafka/plugins

<span class="tok-comment"># Cổng dev cục bộ (CẤM mở HTTP 8083 trần ra mạng ngoài!)</span>
listeners=HTTP://0.0.0.0:8083
<span class="tok-comment"># Production: bật HTTPS + BasicAuthSecurityRestExtension (+ JAAS), hoặc đặt reverse proxy mTLS/RBAC phía trước:</span>
<span class="tok-comment"># listeners=HTTPS://0.0.0.0:8083</span>
<span class="tok-comment"># rest.extension.class=org.apache.kafka.connect.rest.basic.auth.extension.BasicAuthSecurityRestExtension</span></code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># Thêm dịch vụ này vào docker-compose.yml của Bài 0.2 (chung mạng với apache/kafka:4.4.0)</span>
  kafka-connect:
    image: apache/kafka:4.4.0
    container_name: labflow-connect-1
    depends_on:
      - kafka
    ports:
      - "127.0.0.1:8083:8083"  <span class="tok-comment"># Chỉ gắn localhost khi dev; cấm mở 8083 ra internet!</span>
    volumes:
      - ./connect/connect-distributed.properties:/etc/kafka-connect/connect-distributed.properties:ro
      - ./connect/secrets.properties:/etc/connect/secrets.properties:ro
      - ./connect/plugins:/opt/kafka/plugins:ro
    command:
      - /opt/kafka/bin/connect-distributed.sh
      - /etc/kafka-connect/connect-distributed.properties</code></pre>

<p><strong>Lưu ý về khung JSON mẫu dưới đây:</strong> <code>io.example.LabFlowAuditSinkConnector</code> là <strong>tên lớp connector giả định</strong> dùng làm khung mẫu để bạn nắm các khoá dùng chung của Kafka Connect (converter, SMT, retry, log lỗi, DLQ, ghi đè client và <code>ConfigProvider</code>) trước khi cài plugin ngoài. Nếu gửi nguyên tệp này lên Connect thật, Worker sẽ báo lỗi không tìm thấy lớp (class not found) — sang <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a> bạn sẽ thay <code>connector.class</code> bằng connector thật (Elasticsearch, S3, Redis), và tên khoá mật khẩu (<code>connection.password</code>, <code>database.password</code>, <code>aws.secret.access.key</code>…) sẽ tuỳ thuộc từng connector:</p>

<pre><code class="language-json">{
  "connector.class": "io.example.LabFlowAuditSinkConnector",
  "tasks.max": "6",
  "topics": "labflow.bookings",
  "key.converter": "org.apache.kafka.connect.storage.StringConverter",
  "value.converter": "org.apache.kafka.connect.json.JsonConverter",
  "value.converter.schemas.enable": "false",
  "transforms": "maskEmail,dropInternal",
  "transforms.maskEmail.type": "org.apache.kafka.connect.transforms.MaskField&#36;Value",
  "transforms.maskEmail.fields": "studentEmail",
  "transforms.maskEmail.replacement": "***@masked",
  "transforms.dropInternal.type": "org.apache.kafka.connect.transforms.ReplaceField&#36;Value",
  "transforms.dropInternal.exclude": "internalNote",
  "errors.retry.timeout": "300000",
  "errors.retry.delay.max.ms": "60000",
  "errors.tolerance": "all",
  "errors.log.enable": "true",
  "errors.log.include.messages": "false",
  "errors.deadletterqueue.topic.name": "labflow.connect-sink-dlq",
  "errors.deadletterqueue.topic.replication.factor": "1",
  "errors.deadletterqueue.context.headers.enable": "true",
  "consumer.override.max.poll.records": "100",
  "connection.password": "&#36;{file:/etc/connect/secrets.properties:sink_password}"
}</code></pre>

<p>Chú ý dòng <code>"errors.log.include.messages": "false"</code>: hãy giữ <code>false</code> khi bản ghi thô có thể chứa PII chưa che (như <code>studentEmail</code> trước khi qua SMT), và chỉ bật <code>true</code> lúc dev hoặc trên topic không có PII để in nội dung tin lỗi kèm stack trace vào log.</p>

<pre><code class="language-bash"><span class="tok-comment"># Đẩy cấu hình idempotent và runbook kiểm nhanh trên máy dev (cổng 8083)</span>
curl -sS -X PUT http://127.0.0.1:8083/connectors/labflow-audit-sink/config -H "Content-Type: application/json" -d @labflow-audit-sink.json
curl -sS "http://127.0.0.1:8083/connectors?expand=status"
curl -sS http://127.0.0.1:8083/connectors/labflow-audit-sink/status
curl -sS -X POST "http://127.0.0.1:8083/connectors/labflow-audit-sink/restart?includeTasks=true&amp;onlyFailed=true"</code></pre>

<p>Ở ba bài kế tiếp của Chương 7, bạn sẽ cắm các connector thật nổi tiếng nhất vào chính cụm phân tán này: <strong>Debezium PostgreSQL CDC</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>), mẫu <strong>Outbox kèm SMT Outbox Event Router</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>), và các <strong>Sink Connector thật tới Elasticsearch, S3, Redis</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Phơi cổng REST API <code>8083</code> không xác thực và dán mật khẩu trần vào JSON cấu hình connector.</strong> Mặc định REST API của Kafka Connect <em>không hề có xác thực</em>. Bất kỳ ai chạm được tới cổng <code>8083</code> đều có thể gọi <code>GET /connectors/&lt;tên&gt;/config</code> đọc trọn mật khẩu CSDL/S3 dạng trần, hoặc gửi <code>POST /connectors</code> tạo connector độc hại hút dữ liệu topic nhạy cảm ra ngoài! Nặng hơn nữa, mật khẩu trần còn bị ghi thẳng vào topic <code>connect-configs</code> trên Kafka. Luôn khoá cổng <code>8083</code> trong mạng quản trị nội bộ, bật <code>listeners=HTTPS://...</code> kèm <code>BasicAuthSecurityRestExtension</code> + JAAS (hoặc đặt reverse proxy mTLS/OIDC phía trước), và luôn kéo mật khẩu qua <code>ConfigProvider</code> (như <code>FileConfigProvider</code>, Kubernetes Secret hoặc kho bí mật).</p></div>

<h3>5. "Nếu… thì sao", bằng chứng thực tế có nguồn, bài học từ <code>cuongthai.com</code> và góc kẻ xấu</h3>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nếu #1</span><span class="lz-t">Một Task chuyển <code>FAILED</code> mà không có cảnh báo?</span><span class="lz-d">Cổng HTTP <code>/</code> của Worker vẫn trả <code>200</code> và <code>connector.state</code> vẫn <code>RUNNING</code>, nhưng dữ liệu ngừng chảy còn lag phình dần. Luôn gắn cảnh báo vào <code>tasks[*].state == FAILED</code> và consumer lag.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu #2</span><span class="lz-t">Worker bị OOM kill giữa lúc đang xử lý lô?</span><span class="lz-d">Sau <code>session.timeout.ms</code> + <code>scheduled.rebalance.max.delay.ms</code> (mặc định tối đa ~5 phút), Worker sống nhận lại Task và đọc từ offset đã lưu — phát lại cả lô Sink chưa commit LẪN bản ghi Source chưa kịp flush (at-least-once). Đích ghi phải idempotent / UPSERT (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Nếu #3</span><span class="lz-t"><code>connect-configs</code> để <code>RF=1</code> trên cụm 3 broker?</span><span class="lz-d">Các Worker đang chạy vẫn giữ cấu hình trong bộ nhớ nên Task hiện tại vẫn tiếp tục chạy, <strong>nhưng</strong> mọi thao tác thêm/sửa/xoá connector qua REST đều thất bại, rebalance/đồng bộ cấu hình bị ảnh hưởng và Worker mới (hoặc Worker khởi động lại) không khởi động được. Trên production luôn đặt <code>RF=3</code> và <code>min.insync.replicas=2</code> cho cả 3 topic nội bộ.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu #4</span><span class="lz-t">Nhồi cả Sink báo cáo nặng lẫn CDC quan trọng vào 1 cụm?</span><span class="lz-d">Sink nặng ăn hết RAM làm OOM kill chung JVM Worker, kéo theo rebalance và gián đoạn cả luồng CDC thanh toán/đặt phòng. Hãy hạ cỡ lô từng connector bằng <code>consumer.override.max.poll.records</code> (cần <code>connector.client.config.override.policy</code> cho phép override; mặc định <code>All</code> đã cho phép) và tách cụm Connect riêng theo mức độ quan trọng (khác <code>group.id</code>).</span></div>
</div>

<h4>Bằng chứng thực tế có nguồn chính thống</h4>
<ul>
  <li><strong>Cloudflare (blog kỹ thuật chính thức, 19/07/2022 — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>):</strong> vận hành Kafka trên production từ 2014 với 14 cụm Kafka riêng và khoảng 330 node xử lý hơn một nghìn tỉ tin nhắn giữa các dịch vụ, Cloudflare đã xây dựng khung connector nội bộ dựa trực tiếp trên <strong>Kafka Connect</strong> để chuẩn hoá việc vận chuyển dữ liệu giữa các dịch vụ và kho lưu trữ mà từng đội không phải tự viết lại hạ tầng producer/consumer.</li>
  <li><strong>Cloudflare (blog kỹ thuật chính thức, 24/01/2023 — <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>):</strong> Cloudflare chỉ ra rằng kiểm tra sống (liveness) nông chỉ xem còn kết nối tới broker đã bỏ sót consumer bị kẹt — buộc họ chuyển sang kiểm tra tiến triển của offset đã commit. Bài học đó khớp thẳng sang Kafka Connect: kiểm tra <code>GET :8083/</code> trả <code>200</code> mới chỉ chứng tỏ tiến trình JVM còn sống; muốn biết hệ thống thật sự khoẻ phải giám sát từng <code>tasks[*].state</code>, tốc độ vào DLQ và consumer lag của nhóm <code>connect-&lt;tên&gt;</code> (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
</ul>

<div class="note-ct"><strong>Bài học thật từ <code>cuongthai.com</code>:</strong>
<ul>
  <li><strong>Tách biệt môi trường và hộp cát (sự cố ngày <code>10/10/2026</code>):</strong> chạy test/dev ở máy cá nhân với khoá R2 thật từng làm 98 tệp rác lọt lên bucket production và bắn email thật ra ngoài. Với Kafka Connect, chỉ cần chép tệp JSON cấu hình production về máy dev mà quên đổi địa chỉ CSDL đích hoặc <code>group.id</code> là worker dev có thể tranh Task với production hoặc bơm dữ liệu thử vào kho thật. Phải luôn tách mạng, tách <code>group.id</code> và tách tệp bí mật <code>ConfigProvider</code> theo từng môi trường.</li>
  <li><strong>Chống đua deploy và kiểm sau khi đẩy (sự cố ngày <code>03/07/2026</code>, <code>06/07/2026</code> và <code>18/08/2026</code>):</strong> hai luồng deploy đua nhau từng làm hỏng container, còn build xanh vẫn chết 502 sau khi tráo ảnh. Đừng quản lý cấu hình Kafka Connect bằng lệnh <code>curl</code> gõ tay từ máy từng lập trình viên — hãy đi qua một đường ống GitOps duy nhất gọi <code>PUT /connectors/&lt;tên&gt;/config</code> (idempotent), rồi bắt buộc có bước smoke-test kiểm <code>GET /connectors/&lt;tên&gt;/status</code> xác nhận cả connector lẫn <em>mọi</em> task đều <code>RUNNING</code>.</li>
</ul>
</div>

<h4>Góc kẻ xấu (hai kịch bản giả định)</h4>
<ul>
  <li><strong>Kịch bản giả định 1 — Cổng REST API <code>8083</code> mở trần và leo thang qua SSRF:</strong> kẻ tấn công trong mạng nội bộ — hoặc đi vòng qua lỗ hổng SSRF (Server-Side Request Forgery — ép máy chủ nội bộ gửi yêu cầu thay kẻ tấn công, <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1</a>) — gọi <code>GET :8083/connectors/&lt;tên&gt;/config</code> để gom trọn mật khẩu CSDL/lưu trữ để trần, hoặc gửi <code>POST :8083/connectors</code> dựng một Sink Connector lạ âm thầm đẩy dữ liệu từ topic nội bộ ra máy chủ ngoài. <strong>Cách phòng:</strong> cấm mở cổng <code>8083</code> ra ngoài mạng quản trị, bật TLS + xác thực/phân quyền qua <code>BasicAuthSecurityRestExtension</code> hoặc reverse proxy mTLS (<a href="/courses/api-design/learn?lessonSlug=api-6-1-xac-thuc">API Design 6.1</a>), giấu mọi mật khẩu bằng <code>ConfigProvider</code>, gắn thư mục plugin chỉ đọc trong ảnh Docker bất biến và siết ACL Kafka tối thiểu cho từng connector (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</li>
  <li><strong>Kịch bản giả định 2 — Rò rỉ dữ liệu cá nhân (PII) sang kho tìm kiếm/phân tích qua Sink Connector:</strong> một thành viên mới thêm cột số điện thoại hoặc email sinh viên vào bảng PostgreSQL; Source Connector cấu hình lấy hết mọi cột tự động đẩy lên topic rồi Sink Connector chép thẳng sang Elasticsearch/kho phân tích nơi nhiều nhóm cùng truy vấn được. <strong>Cách phòng:</strong> khai báo danh sách cột được phép (allowlist) tường minh ở nguồn, gắn SMT <code>ReplaceField</code> / <code>MaskField</code> trước khi dữ liệu rời vùng tin cậy, và duyệt thay đổi schema ngay từ PR (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>).</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Ảnh Docker Worker bất biến:</strong> đóng gói cố định đúng phiên bản plugin JAR vào ảnh Docker lúc build CI — tuyệt đối không tải JAR từ internet khi container khởi động.</li>
  <li><strong>Quản lý JSON bằng GitOps, cấm gõ <code>curl</code> tay trên prod:</strong> lưu mẫu JSON connector trong Git (không bao giờ commit mật khẩu — xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4</a>), kéo bí mật qua <code>ConfigProvider</code> (Vault / Secret Manager / Kubernetes Secret — bạn sẽ học kỹ hơn ở <a href="/courses/kubernetes">/courses/kubernetes</a> và <a href="/courses/infrastructure-as-code">/courses/infrastructure-as-code</a>), và áp dụng cấu hình qua CI bằng <code>PUT /connectors/&lt;tên&gt;/config</code>.</li>
  <li><strong>Tách cụm theo bán kính ảnh hưởng &amp; quản trị tinh chỉnh client nhiều đội:</strong> tách cụm Connect chạy CDC giao dịch/đặt phòng quan trọng (<code>group.id</code> và 3 topic nội bộ riêng) khỏi cụm Sink nặng đẩy sang tìm kiếm hay kho phân tích (xem thêm định hướng pipeline dữ liệu ở <a href="/courses/data-engineering">/courses/data-engineering</a> và <a href="/courses/search-elasticsearch">/courses/search-elasticsearch</a>). Với cụm dùng chung cho nhiều đội, thay cho mặc định <code>All</code> quá rộng của <code>connector.client.config.override.policy</code> bằng <code>Principal</code> hoặc policy tuỳ chỉnh (hoặc <code>None</code> để khoá hẳn) nhằm giới hạn các khoá <code>consumer.override.*</code> / <code>producer.override.*</code> được phép ghi đè — điển hình là cho phép tinh chỉnh an toàn như hạ <code>consumer.override.max.poll.records</code> tránh Sink bị OOM trên Worker dùng chung mà không để connector tuỳ tiện sửa tham số bảo mật.</li>
  <li><strong>Giám sát tới cấp Task &amp; Runbook kiểm nhanh:</strong> thu thập chỉ số <code>connector-status</code>, <code>task-status</code>, lượng tin đẩy vào DLQ và consumer lag của Sink (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>). Runbook chuẩn khi có sự cố: (1) quét nhanh toàn cụm trong một lệnh bằng <code>GET /connectors?expand=status</code>, (2) xem stack trace chi tiết của connector lỗi qua <code>GET /connectors/&lt;tên&gt;/status</code>, (3) kiểm kết nối đích hoặc bản ghi độc hại trong DLQ và xử lý gốc rễ, rồi (4) gọi <code>POST /connectors/&lt;tên&gt;/restart?includeTasks=true&amp;onlyFailed=true</code>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Kafka Connect là gì, Source khác Sink thế nào, và khi nào KHÔNG nên dùng Kafka Connect?</strong>
    <p><em>Câu trả lời mẫu:</em> Kafka Connect là khung tích hợp chuẩn của Apache Kafka giúp chuyển dữ liệu giữa hệ thống ngoài và Kafka bằng cấu hình JSON thay vì tự viết code keo dán. Source Connector đọc từ hệ thống ngoài đẩy vào Kafka (bọc Producer); Sink Connector đọc từ Kafka ghi ra hệ thống ngoài (bọc Consumer). Không dùng Connect cho nghiệp vụ phức tạp nhiều bước (dùng dịch vụ Spring/Node) hoặc phép tính luồng có trạng thái như join/đếm theo cửa sổ (dùng Kafka Streams).</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> Vì sao không viết SMT để join hai topic ngay trong Connect? (Vì SMT là bộ biến đổi không trạng thái, chỉ nhìn đúng một <code>ConnectRecord</code> tại một thời điểm.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Đồng nhất Kafka Connect với Debezium — thực tế Debezium chỉ là một họ plugin Source Connector chạy bên trong Kafka Connect.</p>
  </li>
  <li><strong>[Junior] Phân biệt Worker, Connector và Task. Nếu một topic có 6 partition mà đặt <code>tasks.max=12</code> cho Sink Connector thì tốc độ có tăng gấp đôi không?</strong>
    <p><em>Câu trả lời mẫu:</em> Worker là tiến trình JVM đang chạy; Connector là cấu hình logic kiêm bộ lập kế hoạch chia việc; Task là luồng thực thi thật sự chép dữ liệu. Đặt <code>tasks.max=12</code> trên Sink topic 6 partition <em>không</em> tăng gấp đôi tốc độ: mỗi Sink Task là một consumer trong nhóm <code>connect-&lt;tên&gt;</code>, và Kafka chỉ giao tối đa 1 consumer cho mỗi partition nên 6 Task thừa sẽ ngồi chơi.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> Còn với Source Connector đặt <code>tasks.max=4</code> đọc 1 luồng WAL PostgreSQL thì sao? (Nó cũng chỉ tạo 1 Task vì một luồng WAL tuần tự không chia song song nhiều Task được.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Nhầm Connector với tiến trình Worker, hoặc tưởng Connector trực tiếp đọc/ghi bản ghi.</p>
  </li>
  <li><strong>[1–2 năm] Chế độ phân tán (Distributed Mode) của Kafka Connect hoạt động ra sao? Trạng thái lưu ở đâu, vì sao <code>connect-configs</code> bắt buộc 1 partition dạng <code>compact</code>, và điều gì xảy ra khi 1 Worker chết?</strong>
    <p><em>Câu trả lời mẫu:</em> Nhiều Worker stateless dùng chung <code>group.id</code>, mở REST API (8083), lưu toàn bộ trạng thái vào 3 topic Kafka dạng <code>compact</code>: <code>connect-configs</code> (1 partition để mọi Worker thấy đúng một thứ tự lịch sử cấu hình), <code>connect-offsets</code> (offset phía nguồn của Source, flush theo <code>offset.flush.interval.ms</code>), <code>connect-status</code> (trạng thái sống/chết); còn offset đọc Kafka của Sink lưu trong <code>__consumer_offsets</code>. Khi 1 Worker sập, sau thời gian phát hiện <code>session.timeout.ms</code> cộng thêm thời gian chờ <code>scheduled.rebalance.max.delay.ms</code> (mặc định 300000 ms = 5 phút), Worker trưởng chạy rebalance hợp tác tăng dần để chuyển riêng các Task mồ côi sang Worker còn sống mà không dừng các Task khoẻ, rồi đọc tiếp từ offset đã lưu (at-least-once cho cả Sink lẫn Source, trừ khi bật KIP-618 <code>exactly.once.source.support</code>).</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> Nếu lỡ tạo <code>connect-configs</code> với <code>cleanup.policy=delete</code> hoặc &gt; 1 partition thì hậu quả là gì? (Trên Kafka Connect 4.x, Worker kiểm tra <code>connect-configs</code> ngay lúc khởi động và báo lỗi <code>ConfigException</code>, từ chối chạy. Chỉ khi topic đã bị đặt <code>delete</code> trên bản cũ không kiểm tra, hoặc bị đổi sang <code>delete</code> về sau, thì quá hạn retention cấu hình mới bị xoá mất.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Nói nhầm offset của Sink Connector nằm trong <code>connect-offsets</code> (thực tế nằm ở <code>__consumer_offsets</code>!), quên quy tắc 1 partition của <code>connect-configs</code>, hoặc tưởng Task mồ côi được giao lại tức thì mà quên độ trễ <code>scheduled.rebalance.max.delay.ms</code>.</p>
  </li>
  <li><strong>[3+ năm] Thiết kế vận hành và bảo mật cụm Kafka Connect cho hệ thống nhiều đội như thế nào (bí mật, tin độc hại, tách vùng nổ và Task chết âm thầm)?</strong>
    <p><em>Câu trả lời mẫu:</em> Khoá cổng 8083 trong mạng riêng có TLS + xác thực; kéo mật khẩu qua <code>ConfigProvider</code> để mật khẩu trần không lọt vào <code>connect-configs</code> hay <code>GET /config</code>; đóng gói plugin cố định trong ảnh Docker bất biến; deploy bằng GitOps với <code>PUT /connectors/&lt;tên&gt;/config</code>; bật <code>errors.tolerance=all</code> luôn đi kèm Sink DLQ và cảnh báo DLQ; tách cụm Connect CDC quan trọng khỏi cụm Sink nặng; và giám sát tới từng <code>tasks[*].state</code> cùng consumer lag thay vì chỉ ping cổng 8083.</p>
    <p><em>Câu hỏi đào sâu "vì sao":</em> Vì sao gọi <code>POST /connectors/&lt;tên&gt;/restart</code> đôi khi vẫn không sửa được connector bị chết? (Vì thiếu <code>includeTasks=true</code>, lệnh đó chỉ khởi động lại Connector cha mà bỏ mặc Task đang ở trạng thái <code>FAILED</code>.)</p>
    <p><em>Lỗi trả lời hay gặp:</em> Bật <code>errors.tolerance=all</code> nhưng quên gắn DLQ (làm mất dữ liệu âm thầm) hoặc chỉ cài liveness HTTP trên cổng <code>8083</code>.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Demo 1 — Thử Converter và SMT che PII:</strong> Chạy <code>node chay/kafka-7-1-connect/01-mo-phong-source-sink-converter-smt.mjs</code> và đối chiếu 3 kịch bản A, B, C với output phía trên. Tiếp theo, thử tắt bước che PII trong khi vẫn giữ DLQ: chạy <code>SCHEMAS_ENABLE=false ERRORS_TOLERANCE=all MASK_PII=false node chay/kafka-7-1-connect/01-mo-phong-source-sink-converter-smt.mjs</code> và quan sát <code>piiLo</code> tăng từ <code>0</code> lên <code>5</code> dù <code>state=RUNNING</code> và <code>lag=0</code>.</li>
    <li><strong>Demo 2 — Căn đúng <code>tasks.max</code> và hạ độ trễ rebalance:</strong> Chạy <code>node chay/kafka-7-1-connect/02-mo-phong-distributed-rebalance.mjs</code> để thấy <code>2</code> Sink Task thừa ngồi chơi, độ trễ phục hồi mặc định ~<code>310s</code> và <code>duplicates=4</code> từ offset Source chưa kịp flush. Giờ căn <code>tasks.max</code> bằng đúng số partition và hạ thời gian chờ rebalance bằng <code>TOPIC_PARTITIONS=6 SINK_TASKS_MAX=6 REBALANCE_DELAY_MS=30000 node chay/kafka-7-1-connect/02-mo-phong-distributed-rebalance.mjs</code> rồi so sánh số task thừa, tổng thời gian phục hồi và tải trên các Worker trước/sau khi <code>worker-2</code> sập.</li>
    <li><strong>Demo 3 — Tái hiện lỗ hổng lộ mật khẩu qua REST API:</strong> Chạy <code>node chay/kafka-7-1-connect/03-mo-phong-rest-api-va-bao-mat.mjs</code> (mặc định server mô phỏng bật auth: <code>HTTP 401</code> và <code>loMatKhauTran=false</code>). Sau đó tắt cả hai lớp bảo vệ bằng <code>REQUIRE_AUTH=false USE_CONFIG_PROVIDER=false node chay/kafka-7-1-connect/03-mo-phong-rest-api-va-bao-mat.mjs</code> để thấy kẻ không xác thực nhận thẳng <code>HTTP 200</code> (giống mặc định không xác thực của Connect thật) cùng mật khẩu CSDL trần.</li>
    <li><strong>Bài tập thiết kế cho LabFlow:</strong> Viết ra giấy (hoặc ghi chú) những luồng nào của LabFlow nên dùng Kafka Connect (ghi rõ Source/Sink và SMT cần gắn), luồng nào viết bằng Spring/Node, luồng nào dùng Kafka Streams; đồng thời ghi đúng <code>cleanup.policy</code>, số partition và <code>replication.factor</code> cho 3 topic <code>connect-configs</code>, <code>connect-offsets</code>, <code>connect-status</code> trên cụm 3 broker.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Lần chạy tuỳ chỉnh Demo 1 in <code>synced=5 | dlq=1 | committedOffset=6 | lag=0 | piiLo=5</code>; Demo 2 với <code>SINK_TASKS_MAX=6 REBALANCE_DELAY_MS=30000</code> in <code>0 task THUA ngoi choi</code>, độ trễ tổng <code>~40000ms (40s)</code> và <code>lostOffsets=0 | duplicates=4</code> sau khi <code>worker-2</code> sập; và Demo 3 bản tắt bảo vệ in <code>HTTP 200</code> cùng <code>loMatKhauTran=true</code> trong khi bản mặc định in <code>HTTP 401</code> cùng <code>loMatKhauTran=false</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Kafka Connect (Khung kết nối chuẩn của Kafka)</span><span class="v">Thành phần có từ Kafka 0.9 giúp đồng bộ dữ liệu giữa hệ thống ngoài và Kafka bằng cấu hình JSON thay vì tự viết code keo dán.</span></div>
  <div class="kv"><span class="k">Source / Sink Connector (Bộ kết nối nguồn / đích)</span><span class="v">Cấu hình logic kiêm bộ lập kế hoạch chia việc: Source kéo dữ liệu ngoài vào Kafka (Producer); Sink đẩy từ Kafka ra ngoài (Consumer).</span></div>
  <div class="kv"><span class="k">Worker (Tiến trình công nhân)</span><span class="v">Tiến trình JVM chạy thật, chứa plugin, thực thi các Task, tham gia điều phối nhóm và phục vụ REST API (mặc định cổng 8083).</span></div>
  <div class="kv"><span class="k">Task (Tác vụ thực thi — <code>tasks.max</code>)</span><span class="v">Đơn vị chạy song song thật sự chép dữ liệu; số Sink Task hữu ích không vượt quá số partition của topic.</span></div>
  <div class="kv"><span class="k">Converter (Bộ chuyển đổi định dạng)</span><span class="v">Dịch qua lại giữa <code>ConnectRecord</code> nội bộ và byte trên Kafka (vd <code>JsonConverter</code>, <code>StringConverter</code>, <code>AvroConverter</code>).</span></div>
  <div class="kv"><span class="k">SMT — Single Message Transform (Biến đổi đơn bản ghi)</span><span class="v">Chuỗi biến đổi không trạng thái trên từng bản ghi (che PII, bỏ/đổi tên cột, định tuyến topic) mà không cần viết ứng dụng riêng.</span></div>
  <div class="kv"><span class="k">Distributed Mode (Chế độ phân tán)</span><span class="v">Cụm nhiều Worker stateless lưu trạng thái vào 3 topic nội bộ dạng <code>compact</code> (<code>connect-configs</code>, <code>connect-offsets</code>, <code>connect-status</code>) và tự rebalance khi Worker sập.</span></div>
  <div class="kv"><span class="k">ConfigProvider (Bộ cung cấp cấu hình bí mật)</span><span class="v">Cơ chế thay mật khẩu trần trong cấu hình connector bằng tham chiếu ngoài (vd <code>&#36;{file:...}</code>) để không lộ bí mật trong <code>connect-configs</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Kafka Connect xoá bỏ code keo dán dễ vỡ:</strong> dùng Source Connector (Hệ thống ngoài &rarr; Kafka) và Sink Connector (Kafka &rarr; Hệ thống ngoài) bằng cấu hình JSON; dành Spring/Node cho nghiệp vụ và Kafka Streams cho tính toán luồng có trạng thái.</li>
  <li><strong>Phân biệt rõ ba vai trò:</strong> Worker là tiến trình JVM, Connector lập kế hoạch chia việc, còn Task mới trực tiếp chép dữ liệu — đừng đặt Sink <code>tasks.max</code> lớn hơn số partition của topic vì Task dư chỉ ngồi chơi.</li>
  <li><strong>Cẩn thận Converter, SMT, Thử lại, Ghi log và Sink DLQ:</strong> nhớ đúng thứ tự đối xứng (<code>Source Task &rarr; SMT &rarr; Converter &rarr; Kafka &rarr; Converter &rarr; SMT &rarr; Sink Task</code>), tắt <code>value.converter.schemas.enable=false</code> với topic JSON thuần, cấu hình <code>errors.retry.*</code> + <code>errors.log.enable=true</code>, và luôn ghép <code>errors.tolerance=all</code> với topic DLQ để không làm rơi mất dữ liệu âm thầm.</li>
  <li><strong>Production luôn chạy chế độ phân tán (chú ý độ trễ phục hồi và at-least-once):</strong> các Worker stateless cùng <code>group.id</code> chờ tối đa <code>scheduled.rebalance.max.delay.ms</code> (mặc định 5 phút) trước khi giao lại Task mồ côi, giao at-least-once ở cả Sink lẫn Source (hoặc bật KIP-618 <code>exactly.once.source.support</code> trong phạm vi Kafka), và lưu trạng thái vào 3 topic nội bộ <code>cleanup.policy=compact</code> — trong đó <code>connect-configs</code> bắt buộc <strong>1 partition</strong> (còn offset của Sink nằm trong <code>__consumer_offsets</code>).</li>
  <li><strong>Giám sát tới tận Task, không chỉ Worker:</strong> một Task có thể <code>FAILED</code> trong khi Worker và Connector cha vẫn báo <code>RUNNING</code>; kiểm nhanh toàn cụm bằng <code>GET /connectors?expand=status</code> và khôi phục bằng <code>POST /connectors/&lt;tên&gt;/restart?includeTasks=true&amp;onlyFailed=true</code>.</li>
  <li><strong>Khoá chặt cổng 8083 và bí mật:</strong> Connect mặc định không có xác thực REST — giữ cổng 8083 trong mạng riêng sau <code>HTTPS</code> + <code>BasicAuthSecurityRestExtension</code> hoặc reverse proxy mTLS, triển khai idempotent bằng GitOps (<code>PUT /config</code>) và dùng <code>ConfigProvider</code> để mật khẩu trần không bao giờ lọt vào <code>connect-configs</code>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Mục Kafka Connect</span><span class="lc-sub">Nguồn gốc chuẩn về cấu hình Worker, chế độ Standalone vs Distributed, REST API, Converter, SMT và ConfigProvider.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Hướng dẫn và mẫu kiến trúc Kafka Connect</span><span class="lc-sub">Tài liệu thực hành về kiến trúc connector, chuỗi SMT, xử lý lỗi với Dead Letter Queue và tính toán quy mô cụm.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare — Dùng Apache Kafka xử lý 1 nghìn tỉ tin nhắn (2022)</span><span class="lc-sub">Bằng chứng thực tế vận hành Kafka từ 2014 ở quy mô lớn và xây dựng khung connector nội bộ trên nền Kafka Connect.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare — Tự động khởi động lại consumer Kafka kẹt (2023)</span><span class="lc-sub">Vì sao kiểm tra sống bề mặt bỏ sót consumer kẹt — bài học áp thẳng vào giám sát trạng thái Task và lag trong Kafka Connect.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Debezium PostgreSQL Connector</span><span class="lc-sub">Xem trước Source Connector tiêu biểu cho CDC từ WAL PostgreSQL sẽ học sâu ở Bài 7.2.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/platform/current/schema-registry/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Confluent Schema Registry</span><span class="lc-sub">Tham khảo cách ghép AvroConverter/ProtobufConverter của Kafka Connect với Schema Registry cho lược đồ chặt chẽ.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.2 — Change data capture from PostgreSQL with Debezium|||7.2 — CDC từ PostgreSQL bằng Debezium",
      slug: "kafka-7-2-cdc-debezium",
      type: "LESSON",
      isFreePreview: true,
      description: "Học giải mã WAL logic (logical decoding) chạy thật trên PostgreSQL 14, cấu trúc sự kiện Debezium (snapshot, op r/c/u/d, tombstone, REPLICA IDENTITY), bẫy đầy đĩa replication slot và heartbeat, cùng cấu hình Debezium + consumer Node.js/Spring Boot.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · Kafka Connect and change data capture</span>
<h2>Debezium turns PostgreSQL's Write-Ahead Log into an ordered stream of Kafka events — without polling queries or fragile dual writes</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a>, you saw how Kafka Connect replaces bespoke glue code with declarative JSON connectors. Now zoom into the single most important Source Connector in backend engineering: <strong>Debezium for PostgreSQL</strong>. Think of <strong>Change Data Capture (CDC)</strong> like a security camera mounted inside your main warehouse — every box placed on a shelf, relabeled, or removed is recorded automatically in exact order so every other branch (search index, cache, analytics, microservices) updates itself without anyone re-counting the whole warehouse. In this lesson you will run <strong>real PostgreSQL 14 logical decoding</strong> on your machine, compare <code>REPLICA IDENTITY DEFAULT</code> vs <code>FULL</code>, dissect Debezium's event envelope (snapshots, <code>op</code> codes, tombstones, and <code>ExtractNewRecordState</code>), trigger and survive the silent-table <strong>replication slot WAL bloat</strong> trap with heartbeats and <code>max_slot_wal_keep_size</code>, and wire up production-grade Debezium JSON plus Node.js and Spring Boot consumers.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2 — WAL and point-in-time recovery</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3 — Streaming replication, built for real</a>: you already know that PostgreSQL records every change into its Write-Ahead Log (16 MB segments under <code>pg_wal/</code>, ordered by byte position <strong>LSN</strong>), how <code>wal_level</code> moves from <code>minimal</code> to <code>replica</code> to <code>logical</code>, how physical streaming replicas replay WAL byte-for-byte, and why an abandoned replication slot can pin WAL until disk runs out. We will <strong>not</strong> repeat PITR or physical replica setup here — instead, this lesson dives straight into <strong>logical decoding</strong>, <strong>publications</strong>, <strong><code>REPLICA IDENTITY</code></strong>, <strong>Debezium's Kafka event contract</strong>, and the <strong>heartbeat / schema-coupling traps</strong> unique to PostgreSQL CDC.</p></div>

<h3>1. Why log-based CDC beats query polling and application dual writes</h3>
<p>Suppose LabFlow's booking API writes room reservations into PostgreSQL table <code>public.lab_bookings</code>. Three other teams now need every change within seconds: the search service wants to index active bookings, the analytics pipeline wants a daily room-utilization feed, and the notification service wants to alert students when a booking moves from <code>PENDING</code> to <code>CONFIRMED</code>. Before adopting log-based CDC, most teams try one of two brittle shortcuts — and hit hard walls:</p>
<ul>
  <li><strong>Shortcut 1 — Query polling (<code>SELECT * FROM lab_bookings WHERE updated_at &gt; :last_seen</code>):</strong> like sending a clerk to re-count warehouse shelves every 10 seconds. It puts constant read load on your primary PostgreSQL database, <strong>completely misses hard <code>DELETE</code> rows</strong> (a deleted row is gone before the next poll), <strong>misses intermediate state transitions</strong> (if a booking jumps <code>PENDING &rarr; CONFIRMED &rarr; CANCELLED</code> within 2 seconds, the poll only sees <code>CANCELLED</code>), and breaks subtly on clock skew or long-running transactions that commit with an older <code>updated_at</code> timestamp.</li>
  <li><strong>Shortcut 2 — Dual writes in application code (write to PostgreSQL, then call <code>producer.send()</code> to Kafka):</strong> if PostgreSQL commits and the Node.js or Spring Boot process crashes (or Kafka times out) right before publishing, the database and Kafka permanently diverge. Putting Kafka publish <em>before</em> PostgreSQL commit fails in the opposite direction when the DB rolls back. (You can solve dual writes cleanly with the <strong>Transactional Outbox Pattern</strong> combined with CDC — we dedicate all of <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a> to that pattern.)</li>
  <li><strong>Log-based CDC (Debezium + PostgreSQL Logical Decoding):</strong> PostgreSQL <em>already</em> writes every committed change sequentially to its WAL for crash safety. Debezium connects as a logical replication client, decodes committed row changes directly from that WAL stream in exact commit order, and publishes each change as a Kafka record — with <strong>zero extra <code>SELECT</code> load</strong> on business tables, <strong>100% capture of <code>INSERT</code>, <code>UPDATE</code>, and <code>DELETE</code></strong>, and <strong>zero changes required in existing API routes</strong>.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Query polling (<code>updated_at</code>)</th>
      <th>App dual write (DB + Kafka)</th>
      <th>Log-based CDC (Debezium)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Captures hard <code>DELETE</code></td>
      <td>No (requires soft-delete column everywhere)</td>
      <td>Only if every code path remembers to publish</td>
      <td>Yes — every committed <code>DELETE</code> is in WAL</td>
    </tr>
    <tr>
      <td>Captures intermediate updates</td>
      <td>No (collapses multiple updates between polls)</td>
      <td>Yes, unless app crashes mid-flight</td>
      <td>Yes — every committed change is decoded in order</td>
    </tr>
    <tr>
      <td>Extra query load on primary DB</td>
      <td>High (periodic scans on hot tables)</td>
      <td>None on DB, adds latency to API request</td>
      <td>Minimal (sequential WAL read; snapshot once)</td>
    </tr>
    <tr>
      <td>Consistency when app crashes</td>
      <td>Eventual, misses deletes/uncommitted timing</td>
      <td>Split-brain (DB and Kafka can diverge)</td>
      <td>Atomic with DB commit (rolled-back tx never emitted)</td>
    </tr>
    <tr>
      <td>Main operational trade-off</td>
      <td>Requires <code>updated_at</code> + index + soft deletes</td>
      <td>Cannot guarantee atomicity across two systems</td>
      <td>Must monitor replication slots, WAL disk &amp; DDL drift</td>
    </tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. App commits SQL</span><span class="lz-t">PostgreSQL Primary</span><span class="lz-d">LabFlow API runs normal <code>INSERT/UPDATE/DELETE</code>. PostgreSQL appends WAL bytes under <code>wal_level=logical</code>.</span></div>
  <div class="lz-step"><span class="lz-k">2. Logical decoding</span><span class="lz-t">Slot + Publication + <code>pgoutput</code></span><span class="lz-d">PostgreSQL decodes only committed transactions for published tables and streams binary row changes to Debezium.</span></div>
  <div class="lz-step"><span class="lz-k">3. Debezium Task</span><span class="lz-t">Kafka Connect Source</span><span class="lz-d">Single Source Task wraps each row change into a keyed Debezium envelope (or unwrapped record via SMT) and produces to Kafka.</span></div>
  <div class="lz-step"><span class="lz-k">4. Kafka &rarr; Consumers</span><span class="lz-t"><code>labflow.public.lab_bookings</code></span><span class="lz-d">Partitioned by primary key so every row's history stays ordered; Search, Cache, Analytics, and microservices consume independently.</span></div>
</div>

<h3>2. Inside PostgreSQL logical decoding: <code>wal_level=logical</code>, Publications, Slots, and <code>REPLICA IDENTITY</code></h3>
<p>Physical streaming replication (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3</a>) ships raw disk-page byte diffs — it can only feed another PostgreSQL instance of the exact same major version. Kafka has no idea what a PostgreSQL 8 KB heap page looks like. To translate raw WAL into meaningful row events, PostgreSQL provides a five-layer <strong>Logical Decoding</strong> pipeline:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. <code>wal_level=logical</code></span><span class="lz-v">Instructs PostgreSQL to record extra tuple metadata in WAL so raw page changes can be reconstructed into table rows and columns. Requires a PostgreSQL restart to activate.</span></div>
  <div class="lz-layer"><span class="lz-k">2. <code>REPLICA IDENTITY</code></span><span class="lz-v">Per-table setting controlling how much of the <em>old</em> row is written to WAL on <code>UPDATE</code> and <code>DELETE</code>: <code>DEFAULT</code> (primary key only), <code>FULL</code> (entire old row), <code>USING INDEX</code>, or <code>NOTHING</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Logical Replication Slot</span><span class="lz-v">Named cursor stored in <code>pg_replication_slots</code> tracking <code>restart_lsn</code> (oldest WAL PostgreSQL must retain) and <code>confirmed_flush_lsn</code> (last LSN the consumer acknowledged).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Output Plugin</span><span class="lz-v">Server-side decoder turning WAL into a wire stream: <strong><code>pgoutput</code></strong> (built-in since PostgreSQL 10, default in Debezium, uses Publications) or <strong><code>test_decoding</code></strong> (built-in human-readable text plugin for inspection).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Publication</span><span class="lz-v">Server-side allowlist (<code>CREATE PUBLICATION labflow_cdc_pub FOR TABLE ...</code>) telling <code>pgoutput</code> which tables and operations (<code>INSERT/UPDATE/DELETE/TRUNCATE</code>) to stream.</span></div>
</div>

<p>Two details inside that stack trip up almost every engineer on their first PostgreSQL CDC project:</p>
<ol>
  <li><strong>Committed transactions only (no dirty reads):</strong> PostgreSQL reassembles transactions in memory (spilling large ones to disk) and hands changes to the output plugin <em>only when the transaction commits</em>. If an API request inserts a row and then executes <code>ROLLBACK</code>, logical decoding emits <strong>zero</strong> events for that transaction.</li>
  <li><strong><code>REPLICA IDENTITY DEFAULT</code> vs <code>FULL</code> — the <code>before</code> payload trade-off:</strong> under the default setting (<code>DEFAULT</code>), PostgreSQL assumes the primary key is enough to identify a row, so it does <strong>not</strong> log old non-key columns into WAL. As a result, Debezium emits <code>before: null</code> on <code>UPDATE</code> (unless the PK itself changed) and only the PK column inside <code>before</code> on <code>DELETE</code>. Switching a table to <code>ALTER TABLE lab_bookings REPLICA IDENTITY FULL;</code> logs the entire previous row on every <code>UPDATE</code> and <code>DELETE</code>, giving downstream consumers full before/after diffs — at the price of writing noticeably more WAL bytes on every update!</li>
</ol>

<h4>Demo 1 (real PostgreSQL 14.19; reproducible with Docker <code>postgres:17</code> + <code>psql</code>): inspect logical decoding, ROLLBACK filtering, and <code>REPLICA IDENTITY</code> WAL cost</h4>
<p>The output below was captured on a real PostgreSQL 14.19 server on the authoring machine. To reproduce the exact same experiment on your own machine without any helper scripts, start a disposable PostgreSQL 17 container with logical decoding enabled and run the SQL steps inside <code>psql</code>:</p>

<pre><code class="language-bash">docker run --rm --name pg-cdc-lab -e POSTGRES_PASSWORD=postgres -p 127.0.0.1:5432:5432 postgres:17 -c wal_level=logical -c max_replication_slots=4 -c max_wal_senders=4 -c max_slot_wal_keep_size=32MB
<span class="tok-comment"># In a second terminal, open psql inside the container:</span>
docker exec -it pg-cdc-lab psql -U postgres</code></pre>

<pre><code class="language-sql"><span class="tok-comment">-- Setup table and create the logical slot in a separate statement after DDL commits</span>
CREATE TABLE lab_bookings (
  id INT PRIMARY KEY, room_code TEXT NOT NULL, student_id TEXT NOT NULL, status TEXT NOT NULL, note TEXT NOT NULL
);
SELECT slot_name, lsn FROM pg_create_logical_replication_slot('labflow_cdc_slot', 'test_decoding');

<span class="tok-comment">-- Part 1: REPLICA IDENTITY DEFAULT (separate transactions: INSERT, UPDATE, ROLLBACK, DELETE)</span>
INSERT INTO lab_bookings VALUES (101, 'LAB-A101', 'SV-01', 'PENDING', 'Dat phong thuc hanh mang');
UPDATE lab_bookings SET status = 'CONFIRMED' WHERE id = 101;
BEGIN; INSERT INTO lab_bookings VALUES (999, 'LAB-ERR', 'SV-99', 'CANCELLED', 'Giao dich bi huy'); ROLLBACK;
DELETE FROM lab_bookings WHERE id = 101;

<span class="tok-comment">-- Peek (does not advance confirmed_flush_lsn) vs Get (advances confirmed_flush_lsn)</span>
SELECT lsn, xid, data FROM pg_logical_slot_peek_changes('labflow_cdc_slot', NULL, NULL);
SELECT slot_name, restart_lsn, confirmed_flush_lsn FROM pg_replication_slots WHERE slot_name = 'labflow_cdc_slot';
SELECT count(*) FROM pg_logical_slot_get_changes('labflow_cdc_slot', NULL, NULL);
SELECT slot_name, restart_lsn, confirmed_flush_lsn FROM pg_replication_slots WHERE slot_name = 'labflow_cdc_slot';

<span class="tok-comment">-- Part 2: REPLICA IDENTITY FULL (logs complete old row on UPDATE and DELETE)</span>
ALTER TABLE lab_bookings REPLICA IDENTITY FULL;
INSERT INTO lab_bookings VALUES (102, 'LAB-B202', 'SV-02', 'PENDING', 'Dat phong IoT va cam bien nhiet do');
UPDATE lab_bookings SET status = 'CONFIRMED' WHERE id = 102;
DELETE FROM lab_bookings WHERE id = 102;
SELECT lsn, xid, data FROM pg_logical_slot_get_changes('labflow_cdc_slot', NULL, NULL);

<span class="tok-comment">-- Part 3: Measure apples-to-apples WAL bytes on 200 wide-row UPDATEs (DEFAULT vs FULL)</span>
ALTER TABLE lab_bookings REPLICA IDENTITY DEFAULT;
INSERT INTO lab_bookings
  SELECT g, 'LAB-C303', 'SV-' || g, 'PENDING', repeat('LabFlow-audit-payload-', 12)
  FROM generate_series(1000, 1199) g;
SELECT count(*) FROM pg_logical_slot_get_changes('labflow_cdc_slot', NULL, NULL);
SELECT pg_current_wal_lsn() AS def_start;
UPDATE lab_bookings SET status = 'CONFIRMED' WHERE id &gt;= 1000;
SELECT pg_current_wal_lsn() AS def_end; <span class="tok-comment">-- compute pg_wal_lsn_diff(def_end, def_start)</span>

ALTER TABLE lab_bookings REPLICA IDENTITY FULL;
SELECT pg_current_wal_lsn() AS full_start;
UPDATE lab_bookings SET status = 'COMPLETED' WHERE id &gt;= 1000;
SELECT pg_current_wal_lsn() AS full_end; <span class="tok-comment">-- compute pg_wal_lsn_diff(full_end, full_start)</span></code></pre>

<p>Measured on the authoring machine (macOS arm64, PostgreSQL 14.19, Node v22.23.3 — exact LSN hex values and WAL sizes will vary slightly across runs and PostgreSQL versions):</p>

<div class="out">[PostgreSQL THẬT] server_version=14.19 (Homebrew) | wal_level=logical | Node v22.23.3 (darwin arm64)

=== Phan 1: REPLICA IDENTITY DEFAULT (chi ghi khoa chinh trong WAL) ===
--- Output peek_changes (doc thu, CHUA xac nhan tieu thu) ---
0/17613C0 | xid=734 | BEGIN 734
0/17613C0 | xid=734 | table public.lab_bookings: INSERT: id[integer]:101 room_code[text]:'LAB-A101' student_id[text]:'SV-01' status[text]:'PENDING' note[text]:'Dat phong thuc hanh mang'
0/1761500 | xid=734 | COMMIT 734
0/1761500 | xid=735 | BEGIN 735
0/1761500 | xid=735 | table public.lab_bookings: UPDATE: id[integer]:101 room_code[text]:'LAB-A101' student_id[text]:'SV-01' status[text]:'CONFIRMED' note[text]:'Dat phong thuc hanh mang'
0/17615A8 | xid=735 | COMMIT 735
0/1761678 | xid=737 | BEGIN 737
0/1761678 | xid=737 | table public.lab_bookings: DELETE: id[integer]:101
0/17616E8 | xid=737 | COMMIT 737
Slot sau peek : labflow_cdc_slot | restart_lsn=0/1761388 | confirmed_flush_lsn=0/17613C0
Da tieu thu   : 9 dong ket qua giai ma (con lai trong slot = 0)
Slot sau get  : labflow_cdc_slot | restart_lsn=0/1761388 | confirmed_flush_lsn=0/17616E8
WAL phat sinh (DEFAULT: INSERT + UPDATE + ROLLBACK + DELETE): 808 bytes

=== Phan 2: REPLICA IDENTITY FULL (ghi toan bo dong cu vao WAL) ===
--- Output get_changes voi REPLICA IDENTITY FULL ---
0/17616E8 | xid=738 | BEGIN 738
0/17618A0 | xid=738 | COMMIT 738
0/17618A0 | xid=739 | BEGIN 739
0/17618A0 | xid=739 | table public.lab_bookings: INSERT: id[integer]:102 room_code[text]:'LAB-B202' student_id[text]:'SV-02' status[text]:'PENDING' note[text]:'Dat phong IoT va cam bien nhiet do'
0/1761988 | xid=739 | COMMIT 739
0/1761988 | xid=740 | BEGIN 740
0/1761988 | xid=740 | table public.lab_bookings: UPDATE: old-key: id[integer]:102 room_code[text]:'LAB-B202' student_id[text]:'SV-02' status[text]:'PENDING' note[text]:'Dat phong IoT va cam bien nhiet do' new-tuple: id[integer]:102 room_code[text]:'LAB-B202' student_id[text]:'SV-02' status[text]:'CONFIRMED' note[text]:'Dat phong IoT va cam bien nhiet do'
0/1761A80 | xid=740 | COMMIT 740
0/1761A80 | xid=741 | BEGIN 741
0/1761A80 | xid=741 | table public.lab_bookings: DELETE: id[integer]:102 room_code[text]:'LAB-B202' student_id[text]:'SV-02' status[text]:'CONFIRMED' note[text]:'Dat phong IoT va cam bien nhiet do'
0/1761B30 | xid=741 | COMMIT 741
WAL phat sinh (FULL: INSERT + UPDATE + DELETE): 656 bytes

=== Phan 3: Do chenh lech dung luong WAL khi UPDATE 200 dong co cot note dai ===
UPDATE 200 dong (REPLICA IDENTITY DEFAULT): 99472 bytes WAL
UPDATE 200 dong (REPLICA IDENTITY FULL)   : 162584 bytes WAL (gap 1.63x)

Publication cho pgoutput: labflow_cdc_pub | insert=true | update=true | delete=true | tables=public.lab_bookings</div>

<p>Read four real PostgreSQL facts directly off that output:</p>
<ol>
  <li><strong>Where did <code>xid=736</code> (<code>id=999</code>, <code>ROLLBACK</code>) go?</strong> Notice <code>xid</code> jumps straight from <code>735</code> to <code>737</code>! Logical decoding silently discarded the rolled-back transaction — Kafka will never see uncommitted phantom bookings.</li>
  <li><strong><code>peek_changes</code> vs <code>get_changes</code>:</strong> after <code>peek_changes</code>, <code>confirmed_flush_lsn</code> stayed pinned at <code>0/17613C0</code> (safe for debugging without advancing the cursor). After <code>get_changes</code>, all 9 decoded output lines (3 committed transactions &times; <code>BEGIN</code>/change/<code>COMMIT</code>) were consumed (<code>con lai = 0</code>) and <code>confirmed_flush_lsn</code> jumped to <code>0/17616E8</code>.</li>
  <li><strong><code>DEFAULT</code> vs <code>FULL</code> — and what is the empty <code>xid=738</code> in Part 2?</strong> In Part 1 (<code>DEFAULT</code>), <code>UPDATE</code> has no <code>old-key</code> at all and <code>DELETE</code> only emits <code>id[integer]:101</code>. In Part 2 (<code>FULL</code>), notice the empty <code>xid=738 BEGIN 738 / COMMIT 738</code> pair right at the top: that is the DDL transaction <code>ALTER TABLE lab_bookings REPLICA IDENTITY FULL;</code> (it committed a catalog change rather than a row change). Right after it, <code>UPDATE</code> (<code>xid=740</code>) emits both <code>old-key</code> (<code>status='PENDING'</code>) and <code>new-tuple</code> (<code>status='CONFIRMED'</code>), and <code>DELETE</code> (<code>xid=741</code>) emits every column of row 102.</li>
  <li><strong>The WAL cost of <code>FULL</code> (compare Part 3 ONLY, not Part 1 vs Part 2):</strong> do <em>not</em> compare Part 1's <code>808 bytes</code> against Part 2's <code>656 bytes</code> — Part 1 ran <em>four</em> transactions including the rolled-back <code>INSERT</code> (which still wrote WAL bytes before aborting!), whereas Part 2 ran only <em>three</em> transactions. Compare <strong>Part 3</strong> instead, which updates the exact same 200 wide rows: <strong>99,472 bytes</strong> of WAL under <code>DEFAULT</code> versus <strong>162,584 bytes</strong> under <code>FULL</code> — <strong>1.63&times;</strong> more WAL traffic (which also increases network traffic to streaming replicas and backup storage). Only turn on <code>REPLICA IDENTITY FULL</code> on tables where consumers genuinely need the full <code>before</code> image.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>REPLICA IDENTITY</code> and getting surprised by <code>before: null</code> or TOASTed placeholder strings.</strong> Under PostgreSQL's default <code>REPLICA IDENTITY DEFAULT</code>, two things catch teams off guard in production: (1) Debezium sends <code>before: null</code> on <code>UPDATE</code>, breaking audit consumers that compare <code>before.status !== after.status</code>; and (2) for large <code>TEXT</code>/<code>JSONB</code> columns stored out-of-line in PostgreSQL's <strong>TOAST</strong> table, if an <code>UPDATE</code> does not modify that large column, PostgreSQL does not copy the unchanged TOAST value into WAL — so Debezium emits the literal placeholder <code>"__debezium_unavailable_value"</code>! If your consumer blindly overwrites Elasticsearch or Redis with that string, you corrupt user documents. Fix: either set <code>REPLICA IDENTITY FULL</code> on tables that need complete <code>before</code>/TOAST values (budgeting the extra WAL volume), or teach consumers to ignore/preserve unchanged fields when seeing the unavailable-value placeholder.</p></div>

<h3>3. Every change becomes a Kafka event: Debezium's envelope, Initial Snapshot, Tombstones, and <code>ExtractNewRecordState</code></h3>
<p>Now bridge from PostgreSQL's <code>pgoutput</code> binary stream to Kafka topics. When Debezium's <code>PostgresConnector</code> (using <strong>Debezium 2.x+</strong> configuration syntax, where <code>topic.prefix</code> replaced 1.x's <code>database.server.name</code>) runs inside Kafka Connect (<a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a>), it always runs with <strong><code>tasks.max = 1</code></strong> (one PostgreSQL logical replication slot is one ordered WAL stream, so a single task reads it sequentially to preserve transaction order). For every table in <code>table.include.list</code>, Debezium routes events to topic <strong><code>&lt;topic.prefix&gt;.&lt;schema&gt;.&lt;table&gt;</code></strong> (for LabFlow: <code>labflow.public.lab_bookings</code>) with the <strong>Kafka message key set to the table's primary key</strong> (e.g. <code>{"id": 101}</code>). Because identical keys always hash to the same partition when partition count is fixed (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>), every <code>INSERT</code>, <code>UPDATE</code>, and <code>DELETE</code> for booking 101 arrives in strict chronological order!</p>

<h4>Anatomy of a Debezium change event envelope</h4>
<p>By default, Debezium wraps each row change inside a rich JSON/Avro envelope containing five top-level fields:</p>
<ul>
  <li><strong><code>before</code>:</strong> row state <em>before</em> the change (<code>null</code> on <code>INSERT</code>/snapshot, and <code>null</code> on <code>UPDATE</code> under <code>REPLICA IDENTITY DEFAULT</code>; full object under <code>REPLICA IDENTITY FULL</code>).</li>
  <li><strong><code>after</code>:</strong> row state <em>after</em> the change (<code>null</code> on <code>DELETE</code>).</li>
  <li><strong><code>op</code>:</strong> single-character operation code — <strong><code>r</code></strong> (read during initial snapshot), <strong><code>c</code></strong> (create / <code>INSERT</code>), <strong><code>u</code></strong> (update / <code>UPDATE</code>), <strong><code>d</code></strong> (delete / <code>DELETE</code>), or <strong><code>t</code></strong> (truncate).</li>
  <li><strong><code>source</code>:</strong> exact PostgreSQL provenance — <code>db</code>, <code>schema</code>, <code>table</code>, <code>lsn</code>, <code>txId</code>, <code>ts_ms</code> (database commit timestamp), and <code>snapshot</code> (<code>"true"</code>, <code>"last"</code>, or <code>"false"</code>).</li>
  <li><strong><code>ts_ms</code>:</strong> wall-clock timestamp when Debezium processed the event (comparing <code>ts_ms - source.ts_ms</code> gives you end-to-end CDC lag!).</li>
</ul>

<h4>How Initial Snapshot + WAL Streaming avoid missing rows — and why DELETE emits TWO Kafka records</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Open consistent snapshot + create logical slot</div><div class="lz-nsub">Under default <code>snapshot.mode=initial</code>, Debezium creates the slot at an exact LSN and reads existing rows inside a consistent transaction (<code>op="r"</code>), so rows already in PostgreSQL appear in Kafka too.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Seamless handoff to WAL streaming</div><div class="lz-nsub">Once the last snapshot row (<code>snapshot="last"</code>) is sent, Debezium starts streaming WAL strictly after the snapshot LSN (<code>op="c"/"u"/"d"</code>) with zero gap between historical and live data.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">DELETE = <code>op="d"</code> event + Tombstone (<code>value=null</code>)</div><div class="lz-nsub">With default <code>tombstones.on.delete=true</code>, Debezium follows every <code>op="d"</code> record with a second record having the same PK key and <code>value: null</code> so log compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>) physically removes deleted keys after <code>delete.retention.ms</code> (default 24 h) — <em>provided</em> the topic is configured with <code>cleanup.policy=compact</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Commit Kafka Connect offset &rarr; advance <code>confirmed_flush_lsn</code></div><div class="lz-nsub">Debezium only tells PostgreSQL to advance <code>confirmed_flush_lsn</code> <em>after</em> Kafka Connect flushes offsets to <code>connect-offsets</code> on the worker's <code>offset.flush.interval.ms</code> cadence (default 60 s). Crash before that commit &rArr; <strong>at-least-once replay</strong> on restart, so consumers must be idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</div></div></div>
</div>

<p><strong>Two compaction and key-change details to get right on day one:</strong> first, Kafka topics auto-created by Debezium inherit the broker default <code>cleanup.policy=delete</code>, under which tombstones do nothing for compaction — so either <strong>pre-create</strong> CDC topics with <code>cleanup.policy=compact</code> (or <code>compact,delete</code>) or set Kafka Connect's <code>topic.creation.default.cleanup.policy=compact</code> (or a per-group <code>topic.creation.&lt;group&gt;.*</code> rule), and remember compaction keeps tombstones for <code>delete.retention.ms</code> before purging the key. Second, if a SQL <code>UPDATE</code> modifies a row's <strong>primary key</strong>, the Kafka message key changes (and may hash to a different partition), so Debezium emits <strong>three records</strong>: an <code>op="d"</code> under the <em>old PK</em>, a tombstone (<code>value=null</code>) under the <em>old PK</em>, and an <code>op="c"</code> under the <em>new PK</em>.</p>

<p><strong>Need to add a new table later without stopping the connector or re-snapshotting 500 GB?</strong> Debezium supports <strong>Incremental Snapshots</strong> via a signaling table configured in <code>signal.data.collection</code> (e.g. <code>public.debezium_signal</code>). When <code>publication.autocreate.mode=disabled</code>, you must (1) add both the new table and the signaling table to your PostgreSQL Publication (<code>ALTER PUBLICATION ... ADD TABLE</code>), (2) grant <code>SELECT</code> and update <code>table.include.list</code> + <code>signal.data.collection</code> in the connector config, and (3) insert one row into the signaling table with columns <code>(id, type, data)</code> where <code>data</code> lists <code>data-collections</code>:</p>

<pre><code class="language-sql">CREATE TABLE IF NOT EXISTS public.debezium_signal (id VARCHAR(42) PRIMARY KEY, type VARCHAR(32) NOT NULL, data VARCHAR(2048));
ALTER PUBLICATION labflow_cdc_pub ADD TABLE public.equipment_loans, public.debezium_signal;
INSERT INTO public.debezium_signal (id, type, data) VALUES ('snap-loans-01', 'execute-snapshot', '{"data-collections": ["public.equipment_loans"]}');</code></pre>
<p><strong>Don't want downstream sinks to parse nested <code>before/after/source</code> JSON?</strong> Attach Debezium's built-in SMT <strong><code>io.debezium.transforms.ExtractNewRecordState</code></strong> (called <em>Event Flattening</em>). It unwraps <code>after</code> into a flat record, optionally copies metadata fields like <code>__op</code>, <code>__source_lsn</code>, and <code>__deleted</code>, and lets you configure <code>delete.handling.mode</code> (<code>drop</code>, <code>rewrite</code>, or <code>none</code>) and <code>drop.tombstones</code>.</p>

<h4>Demo 2 (runnable Node.js simulation): Snapshot &rarr; WAL &rarr; Tombstone &rarr; Crash Replay &rarr; <code>ExtractNewRecordState</code></h4>
<p>Because the authoring machine has no running Kafka/Debezium broker, this pure Node.js simulation (authored for this lesson; you can paste the excerpt logic into a local <code>.mjs</code> script or test real tombstones against the Docker Compose Kafka cluster from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>) models the Debezium pipeline on LabFlow <code>lab_bookings</code>: initial snapshot (<code>op="r"</code>), live WAL streaming (<code>c</code>/<code>u</code>/<code>d</code>), PK partitioning across 4 partitions, log compaction with <code>tombstones.on.delete=true</code> vs <code>false</code>, a crash before <code>confirmed_flush_lsn</code> commits, and SMT flattening:</p>

<pre><code class="language-bash">node chay/kafka-7-2-cdc-debezium/02-mo-phong-debezium-envelope-va-snapshot.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-7-2-cdc-debezium/02-mo-phong-debezium-envelope-va-snapshot.mjs</span>
for (const ev of batch) {
  const id = (ev.after ?? ev.before).id;
  publish({ id }, makeEnvelope({ ...ev, snapshot: 'false' }));
  if (ev.op === 'd' &amp;&amp; tombstonesOnDelete) {
    publish({ id }, null); <span class="tok-comment">// Tombstone record for log compaction</span>
  }
}
if (attempt === 1 &amp;&amp; simulateCrash) {
  <span class="tok-comment">// Crash after publishing to Kafka, BEFORE reporting confirmed_flush_lsn back to PostgreSQL</span>
  continue;
}
confirmedFlushLsn = batch.length ? batch[batch.length - 1].lsn : confirmedFlushLsn;</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Debezium PostgreSQL: Snapshot -&gt; WAL -&gt; Envelope -&gt; Tombstone -&gt; Replay
Moi truong do: darwin arm64, Node v22.23.3 | partitions=4

=== Kich ban A (CHUAN): tombstones.on.delete=true + khong sap ===
  P1@off=0 | key={"id":101} | op=r snapshot=true lsn=1000 before=null after=CONFIRMED
  P1@off=1 | key={"id":102} | op=r snapshot=last lsn=1000 before=null after=PENDING
  P1@off=2 | key={"id":101} | op=u snapshot=false lsn=1080 before=CONFIRMED after=COMPLETED
  P1@off=3 | key={"id":102} | op=d snapshot=false lsn=1120 before=PENDING after=null
  P1@off=4 | key={"id":102} | TOMBSTONE (value=null)
  P2@off=0 | key={"id":103} | op=c snapshot=false lsn=1040 before=null after=PENDING
  Ket qua A: tongBanGhi=6 | id=101 nam o partition=[1] | compactedKeys={"id":101}, {"id":103} | ghostKey102=false

=== Kich ban B (SAI): tombstones.on.delete=false (tat tombstone tren compacted topic) ===
  Ket qua B: tongBanGhi=5 | compactedKeys={"id":101}, {"id":102}, {"id":103} | ghostKey102=true (key da xoa van con nam trong topic!)

=== Kich ban C (SAP GIUA CHUNG): sap truoc khi commit confirmed_flush_lsn ===
  Ket qua C: replayedFromWAL=3 | confirmed_flush_lsn=1120
  Consumer ngay tho (khong chong trung) : da xu ly=8 luot (bi lap 3 su kien!)
  Consumer idempotent (chong trung LSN) : ap dung=5 | bo qua trung=3 | searchIndex=[101:COMPLETED, 103:PENDING]

=== Mau SMT ExtractNewRecordState (boc vo envelope cho Sink/Consumer phang) ===
  Truoc SMT (co before/after/source): 334 bytes
  Sau SMT (phang + metadata)        : 126 bytes -&gt; {"id":101,"room_code":"LAB-A101","student_id":"SV-01","status":"COMPLETED","__op":"u","__source_lsn":1080,"__deleted":"false"}</div>

<p>Notice three concrete takeaways from the simulation counts (note: the simulation uses SHA-256 mod 4 for illustration rather than Java's murmur2, so only rely on the invariant: <em>same primary key &rArr; same partition</em> while partition count stays fixed):</p>
<ul>
  <li>In <strong>Scenario A</strong>, both events for <code>id=101</code> (<code>op=r</code> and <code>op=u</code>) stay strictly ordered on the same partition, and the tombstone at offset 4 allows log compaction to remove <code>id=102</code> (<code>ghostKey102=false</code>).</li>
  <li>In <strong>Scenario B</strong>, turning off tombstones leaves <code>{"id":102}</code> trapped in the compacted topic forever (<code>ghostKey102=true</code>) — any new downstream service bootstrapping from offset 0 still sees an <code>op=d</code> record occupying disk space forever.</li>
  <li>In <strong>Scenario C</strong>, a crash right before committing <code>confirmed_flush_lsn</code> replays <code>3</code> WAL events: the naive consumer runs <code>8</code> times (3 duplicates!), while the idempotent consumer tracking <code>(source.lsn, key, op)</code> skips all 3 duplicates and lands on the exact final state <code>[101:COMPLETED, 103:PENDING]</code>. Meanwhile, <code>ExtractNewRecordState</code> shrinks the sample payload from <code>334 bytes</code> down to <code>126 bytes</code>.</li>
</ul>

<h3>4. Production survival on PostgreSQL: the Silent-Table Heartbeat Trap and <code>max_slot_wal_keep_size</code></h3>
<p>In <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2</a> you already saw why an abandoned replication slot fills up disk. With Debezium CDC, there is a <strong>second, much sneakier WAL-bloat trap</strong> that hits even when your Debezium connector is <em>healthy and running</em>:</p>
<p>Suppose your PostgreSQL cluster holds a low-traffic database or table tracked by Debezium (e.g. <code>lab_bookings</code>, quiet over the weekend with 0 writes) alongside heavy write activity elsewhere on the <strong>same PostgreSQL cluster</strong> — either in <strong>another database on the same cluster</strong> (the primary case documented in Debezium's manual, because PostgreSQL shares one <code>pg_wal/</code> directory across the whole cluster while logical decoding only receives WAL events for its own database) or in <strong>untracked tables in the same database</strong> (e.g. <code>iot_raw_logs</code>). Every write advances <code>pg_current_wal_lsn()</code> and creates new 16 MB segments in <code>pg_wal/</code>. Meanwhile, the publication filters out those changes (on PostgreSQL &le;14, <code>pgoutput</code> emits only empty <code>[B,C]</code> transaction markers; from <strong>PostgreSQL 15+</strong>, <code>pgoutput</code> skips empty transactions completely and returns zero rows). If no published events reach Kafka and no offset flush advances <code>confirmed_flush_lsn</code> (note that Kafka Connect flushes offsets on the worker's <code>offset.flush.interval.ms</code> cadence, defaulting to <strong>60 seconds</strong>, which governs both the at-least-once replay window and how frequently LSN acks reach PostgreSQL), <strong><code>restart_lsn</code> stays pinned while <code>pg_wal/</code> grows segment after segment!</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Problem</span><span class="lz-t">Monitored DB/table is quiet</span><span class="lz-d">Another database (or untracked tables) on the same cluster writes heavy WAL; without published events or offset flushes, <code>restart_lsn</code> stays pinned.</span></div>
  <div class="lz-step"><span class="lz-k">2. Defense 1</span><span class="lz-t"><code>heartbeat.action.query</code></span><span class="lz-d">Every <code>heartbeat.interval.ms</code> (e.g. 30 s), Debezium updates a 1-row <code>debezium_heartbeat</code> table inside the monitored database's publication, generating a real committed event so <code>confirmed_flush_lsn</code> and <code>restart_lsn</code> slide forward.</span></div>
  <div class="lz-step"><span class="lz-k">3. Defense 2</span><span class="lz-t"><code>max_slot_wal_keep_size</code></span><span class="lz-d">PostgreSQL hard cap (since PG 13; <strong>defaults to <code>-1</code> = unlimited, i.e., NO fuse by default!</strong>). Set e.g. <code>2GB</code>–<code>10GB</code> so a stalled slot turns <code>wal_status='lost'</code> before disk fills.</span></div>
  <div class="lz-step"><span class="lz-k">4. Defense 3</span><span class="lz-t">Monitoring &amp; Alerts</span><span class="lz-d">Alert on <code>pg_replication_slots</code> where <code>active = false</code> or <code>pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)</code> exceeds threshold (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</span></div>
</div>

<p><strong>Two PostgreSQL production details for Defense 2 that frequently come up in incidents and senior interviews:</strong> first, <code>max_slot_wal_keep_size</code> (available since PostgreSQL 13) defaults to <code>-1</code> (unlimited), so PostgreSQL has <em>no</em> automatic WAL safety fuse unless you configure it explicitly. Second, on <strong>PostgreSQL &lt; 17</strong>, logical replication slots exist only on the primary and are <em>not</em> copied to physical streaming standbys — if your primary fails over to a replica, Debezium's slot disappears and you must recreate it and re-snapshot (starting in <strong>PostgreSQL 17</strong>, native failover slot synchronization via <code>failover=true</code> and <code>sync_replication_slots</code> keeps logical slots synchronized to standbys).</p>

<h4>Demo 3 (real PostgreSQL 14.19; reproducible with Docker <code>postgres:17</code> + <code>psql</code>): simulate a stalled slot, manual heartbeat advance, and <code>max_slot_wal_keep_size</code> rescuing disk</h4>
<p>The output below was captured on PostgreSQL 14.19 on the authoring machine with <code>max_slot_wal_keep_size=32MB</code>. Notice two honest methodological details: (1) Step 2 uses <code>iot_raw_logs</code> in the <em>same</em> database and calls <code>pg_logical_slot_peek_binary_changes</code> (intentionally <em>not</em> acknowledging) to <strong>simulate</strong> a connector/consumer that has not yet acked a new LSN — it illustrates how PostgreSQL retains WAL when a slot does not advance, rather than testing a live Debezium process; and (2) Step 2 inserts 3,000 rows (a few MB) and calls <code>pg_switch_wal()</code> to force-close the WAL segment immediately. On <strong>PostgreSQL 14</strong> (&le;14), Step 2 prints <code>[B,C]</code> empty markers; if you reproduce this on <strong>Docker <code>postgres:17</code></strong> (PG 15+), <code>pgoutput</code> skips empty transactions completely so Step 2 returns <code>0</code> rows (empty result) — everything else about slot retention, heartbeat advancement, and <code>wal_status=lost</code> works identically:</p>

<pre><code class="language-bash">docker run --rm --name pg-slot-lab -e POSTGRES_PASSWORD=postgres -p 127.0.0.1:5433:5432 postgres:17 -c wal_level=logical -c max_replication_slots=4 -c max_wal_senders=4 -c max_slot_wal_keep_size=32MB -c wal_keep_size=0
docker exec -it pg-slot-lab psql -U postgres</code></pre>

<pre><code class="language-sql"><span class="tok-comment">-- Setup tables, Publication, and 2 pgoutput slots (prod vs abandoned staging)</span>
CREATE TABLE lab_bookings (id INT PRIMARY KEY, status TEXT NOT NULL);
CREATE TABLE debezium_heartbeat (id INT PRIMARY KEY, updated_at TIMESTAMPTZ NOT NULL);
CREATE TABLE iot_raw_logs (id SERIAL PRIMARY KEY, payload TEXT NOT NULL);
CREATE PUBLICATION labflow_cdc_pub FOR TABLE lab_bookings, debezium_heartbeat;
SELECT pg_create_logical_replication_slot('debezium_prod_slot', 'pgoutput');
SELECT pg_create_logical_replication_slot('abandoned_staging_slot', 'pgoutput');

<span class="tok-comment">-- Step 2: lab_bookings quiet; untracked iot_raw_logs inserts 3000 rows + forces segment rollover</span>
INSERT INTO iot_raw_logs (payload) SELECT repeat('sensor-frame-1-', 30) FROM generate_series(1, 3000);
SELECT pg_switch_wal();
CHECKPOINT;
<span class="tok-comment">-- Peek simulates no-ack (PG &lt;=14 returns [B,C] empty markers; PG 15+/17 skips empty tx -&gt; 0 rows!)</span>
SELECT count(*) FROM pg_logical_slot_peek_binary_changes('debezium_prod_slot', NULL, NULL, 'proto_version', '1', 'publication_names', 'labflow_cdc_pub');
SELECT slot_name, wal_status, restart_lsn, confirmed_flush_lsn FROM pg_replication_slots;

<span class="tok-comment">-- Step 3: manually run the heartbeat query + consume with get_binary_changes to advance prod slot</span>
INSERT INTO debezium_heartbeat (id, updated_at) VALUES (1, now()) ON CONFLICT (id) DO UPDATE SET updated_at = EXCLUDED.updated_at;
SELECT count(*) FROM pg_logical_slot_get_binary_changes('debezium_prod_slot', NULL, NULL, 'proto_version', '1', 'publication_names', 'labflow_cdc_pub');
CHECKPOINT;

<span class="tok-comment">-- Step 4: repeat WAL switch + heartbeat on prod 3 more times past 32MB -&gt; staging turns wal_status='lost'!</span></code></pre>

<div class="out">[PostgreSQL THẬT] server_version=14.19 (Homebrew) | max_slot_wal_keep_size=32MB | Node v22.23.3

=== Buoc 1: Trang thai ban dau (ca 2 slot vua khoi tao) ===
  prod    : debezium_prod_slot | wal_status=reserved | restart_lsn=0/176F1C0 | confirmed_flush_lsn=0/176F350 | retained_mb=0.00
  staging : abandoned_staging_slot | wal_status=reserved | restart_lsn=0/176F1C0 | confirmed_flush_lsn=0/176F1F8 | retained_mb=0.00
  pg_wal/ : 1 segment (16.0 MB)

=== Buoc 2: lab_bookings im ang, iot_raw_logs ghi 3000 dong + pg_switch_wal() chuyen segment ===
  pgoutput tren PG 14 (peek mo phong chua ack): [B,C] (chi B=BEGIN, C=COMMIT rong -&gt; 0 ban ghi du lieu!)
  prod (chua truot LSN)   : debezium_prod_slot | wal_status=reserved | restart_lsn=0/176F350 | confirmed_flush_lsn=0/176F350 | retained_mb=8.57
  staging (bi bo roi)     : abandoned_staging_slot | wal_status=reserved | restart_lsn=0/176F1C0 | confirmed_flush_lsn=0/176F1F8 | retained_mb=8.57
  pg_wal/                 : 2 segment (32.0 MB)

=== Buoc 3: Chay tay cau INSERT heartbeat vao debezium_heartbeat + get_binary_changes (ack LSN) ===
  Cac goi pgoutput (co heartbeat)   : [B,C,B,R,I,C] (co R=RELATION, I=INSERT -&gt; truot LSN!)
  prod (da truot sat WAL) : debezium_prod_slot | wal_status=reserved | restart_lsn=0/2000028 | confirmed_flush_lsn=0/2000220 | retained_mb=0.00
  staging (van bi bo roi) : abandoned_staging_slot | wal_status=reserved | restart_lsn=0/176F1C0 | confirmed_flush_lsn=0/176F1F8 | retained_mb=8.57
  pg_wal/ (staging giu)   : 2 segment (32.0 MB)

=== Buoc 4: Them 3 segment WAL vuot max_slot_wal_keep_size=32MB ===
  prod (co heartbeat)     : debezium_prod_slot | wal_status=reserved | restart_lsn=0/4000160 | confirmed_flush_lsn=0/5000188 | retained_mb=16.00
  staging (vuot nguong!)  : abandoned_staging_slot | wal_status=lost | restart_lsn=null | confirmed_flush_lsn=0/176F1F8 | retained_mb=null
  pg_wal/ sau tu cuu dia  : 4 segment (64.0 MB)
  Thu doc lai slot lost   : psql lỗi: ERROR:  can no longer get changes from replication slot "abandoned_staging_slot"</div>

<p>Look closely at Step 2, Step 3, and Step 4 from real PostgreSQL 14.19:</p>
<ul>
  <li>In <strong>Step 2</strong>, <code>iot_raw_logs</code> inserted 3,000 rows (a few MB) and <code>pg_switch_wal()</code> forced a WAL segment switch; on PostgreSQL 14, <code>pgoutput</code> emitted only empty <code>[B,C]</code> markers (remember: on PostgreSQL 15+/17 this returns 0 rows), and our unacked <code>peek</code> simulation left <code>debezium_prod_slot</code> retaining <code>8.57 MB</code>.</li>
  <li>In <strong>Step 3</strong>, manually executing the heartbeat <code>INSERT ... ON CONFLICT DO UPDATE</code> into <code>debezium_heartbeat</code> emitted <code>[B,C,B,R,I,C]</code> (Relation + Insert), and consuming it with <code>get_binary_changes</code> let <code>debezium_prod_slot</code> immediately slide to <code>confirmed_flush_lsn=0/2000220</code> with <strong><code>retained_mb=0.00</code></strong>!</li>
  <li>In <strong>Step 4</strong>, once WAL pushed past <code>max_slot_wal_keep_size=32MB</code>, the heartbeat-maintained <code>debezium_prod_slot</code> stayed healthy (<code>wal_status=reserved</code>), while the forgotten <code>abandoned_staging_slot</code> was cleanly sacrificed by PostgreSQL (<code>wal_status=lost</code>, <code>restart_lsn=null</code>) so the database disk would not fill up. Note the trade-off: once a slot turns <code>lost</code>, trying to resume throws <code>ERROR: can no longer get changes from replication slot</code> — the operator must drop/recreate the slot and trigger a fresh snapshot (acceptable for a stalled connector, far better than taking down your primary PostgreSQL!).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>heartbeat.action.query</code> on multi-database or low-traffic PostgreSQL clusters.</strong> According to the Debezium PostgreSQL documentation, <code>heartbeat.interval.ms</code> alone only triggers periodic Kafka heartbeat messages; when your monitored database has zero writes while <strong>another database on the same PostgreSQL cluster</strong> generates heavy WAL, logical decoding receives no WAL events for the monitored database, so PostgreSQL's <code>restart_lsn</code> may fail to advance (note: Demo 3 above simulated a quiet table next to an untracked table in the <em>same</em> database using manual SQL, rather than testing a live Debezium process with <code>heartbeat.interval.ms</code> alone). In production, configure <strong>both</strong> <code>heartbeat.interval.ms</code> and <code>heartbeat.action.query</code> writing to a dedicated 1-row <code>debezium_heartbeat</code> table inside the monitored database's Publication, and always pair it with <code>max_slot_wal_keep_size</code> as PostgreSQL's hard safety fuse.</p></div>

<h3>5. Production configuration: PostgreSQL SQL setup, Debezium Connector JSON, and Node.js + Spring Boot consumers</h3>
<p>The four snippets below are ready-to-use templates for a real Docker Compose + Kafka Connect + Debezium stack (<em>these snippets are not executed in this lesson because the authoring machine has no running Kafka/Debezium broker — build the local stack from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a>; the underlying PostgreSQL logical decoding, envelope, tombstone, and slot behaviors were verified in Demos 1–3 above</em>).</p>

<h4>Step A — Server prerequisites, <code>pg_hba.conf</code>, and least-privilege PostgreSQL setup (never give Debezium <code>SUPERUSER</code>!)</h4>
<pre><code class="language-sql"><span class="tok-comment">-- 0a. Required server settings (changing these three requires a PostgreSQL RESTART!)</span>
<span class="tok-keyword">ALTER SYSTEM SET</span> wal_level = <span class="tok-string">'logical'</span>;
<span class="tok-keyword">ALTER SYSTEM SET</span> max_replication_slots = 4;
<span class="tok-keyword">ALTER SYSTEM SET</span> max_wal_senders = 4;
<span class="tok-keyword">ALTER SYSTEM SET</span> max_slot_wal_keep_size = <span class="tok-string">'4GB'</span>; <span class="tok-comment">-- hard safety fuse (default is -1 = unlimited!)</span>
<span class="tok-comment">-- Restart PostgreSQL now, then add a replication rule in pg_hba.conf (missing this causes the classic</span>
<span class="tok-comment">-- "no pg_hba.conf entry for replication connection" error) and run SELECT pg_reload_conf();</span>
<span class="tok-comment">--   hostssl replication debezium_cdc 10.0.0.0/16 scram-sha-256</span>
<span class="tok-comment">--   hostssl labflow     debezium_cdc 10.0.0.0/16 scram-sha-256</span>

<span class="tok-comment">-- 1. Dedicated least-privilege role: only LOGIN + REPLICATION + SELECT on tracked tables</span>
<span class="tok-keyword">CREATE ROLE</span> debezium_cdc <span class="tok-keyword">WITH LOGIN REPLICATION PASSWORD</span> <span class="tok-string">'replace-with-strong-secret'</span>;
<span class="tok-keyword">GRANT USAGE ON SCHEMA</span> public <span class="tok-keyword">TO</span> debezium_cdc;
<span class="tok-keyword">GRANT SELECT ON TABLE</span> public.lab_bookings, public.debezium_heartbeat <span class="tok-keyword">TO</span> debezium_cdc;
<span class="tok-keyword">GRANT INSERT, UPDATE ON TABLE</span> public.debezium_heartbeat <span class="tok-keyword">TO</span> debezium_cdc;

<span class="tok-comment">-- 2. Enable FULL replica identity ONLY on tables where consumers need full "before" diffs</span>
<span class="tok-keyword">ALTER TABLE</span> public.lab_bookings <span class="tok-keyword">REPLICA IDENTITY FULL</span>;

<span class="tok-comment">-- 3. Pre-create the Publication explicitly so Debezium needs zero DDL privileges</span>
<span class="tok-keyword">CREATE PUBLICATION</span> labflow_cdc_pub <span class="tok-keyword">FOR TABLE</span> public.lab_bookings, public.debezium_heartbeat;</code></pre>

<h4>Step B — Debezium 2.x+ PostgreSQL Source Connector JSON (submitted to Kafka Connect port 8083)</h4>
<p>Notice how this Debezium 2.x+ configuration (using <code>topic.prefix</code>) plugs directly into <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a>'s <code>FileConfigProvider</code> (<code>&#36;{file:...}</code>) so the database password is never stored in plain text inside <code>connect-configs</code>, and excludes the real <code>note</code> column from <code>lab_bookings</code> as an example of trimming internal fields:</p>
<pre><code class="language-json">{
  "name": "labflow-pg-cdc-source",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "tasks.max": "1",
    "database.hostname": "postgres",
    "database.port": "5432",
    "database.user": "debezium_cdc",
    "database.password": "&#36;{file:/etc/kafka-connect/secrets.properties:pg.cdc.password}",
    "database.dbname": "labflow",
    "topic.prefix": "labflow",
    "plugin.name": "pgoutput",
    "slot.name": "debezium_labflow_slot",
    "publication.name": "labflow_cdc_pub",
    "publication.autocreate.mode": "disabled",
    "table.include.list": "public.lab_bookings,public.debezium_heartbeat",
    "column.exclude.list": "public.lab_bookings.note",
    "snapshot.mode": "initial",
    "tombstones.on.delete": "true",
    "skipped.operations": "t",
    "topic.creation.default.replication.factor": "3",
    "topic.creation.default.partitions": "4",
    "topic.creation.default.cleanup.policy": "compact",
    "decimal.handling.mode": "string",
    "heartbeat.interval.ms": "30000",
    "heartbeat.action.query": "INSERT INTO public.debezium_heartbeat (id, updated_at) VALUES (1, now()) ON CONFLICT (id) DO UPDATE SET updated_at = EXCLUDED.updated_at;",
    "key.converter": "org.apache.kafka.connect.json.JsonConverter",
    "key.converter.schemas.enable": "false",
    "value.converter": "org.apache.kafka.connect.json.JsonConverter",
    "value.converter.schemas.enable": "false"
  }
}</code></pre>

<p>Why <code>"decimal.handling.mode": "string"</code>? By default in Debezium, SQL <code>NUMERIC</code>/<code>DECIMAL</code> columns serialize as Base64-encoded binary big-decimals (<code>"precise"</code> mode), which looks like gibberish to JSON consumers; setting <code>"string"</code> preserves exact decimal precision cleanly for both Node.js and Java without floating-point rounding bugs (<a href="/courses/postgresql/learn?lessonSlug=postgresql-2-1-so">PostgreSQL 2.1</a>). Notice also <code>"topic.creation.default.cleanup.policy": "compact"</code> so tombstones actually compact deleted keys, and <code>"skipped.operations": "t"</code> (Debezium's default) which skips <code>TRUNCATE</code> events unless you explicitly want to handle them.</p>

<h4>Step C — Consuming Debezium CDC events safely in Node.js (KafkaJS) and Java (Spring Boot)</h4>
<p>Always handle three CDC specifics in every consumer: (1) check <code>message.value === null</code> (tombstone!) before parsing JSON — and because a tombstone has no payload (thus no <code>source.lsn</code>), guard tombstone deletes by monotonic Kafka <code>(partition, offset)</code> (or skip tombstones if <code>op="d"</code> already deleted with an LSN guard and you never cold-start from a compacted topic); (2) allow nullable keys and branch explicitly on <code>op</code> (including <code>"t"</code> for <code>TRUNCATE</code>, where both <code>key</code> and <code>after</code> are <code>null</code>, so you never fall through to an upsert and crash with an NPE); and (3) guard upserts/deletes against at-least-once replay using <code>source.lsn</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>). <em>Node.js client note: check the KafkaJS project's activity on GitHub/npm before choosing it; you can alternatively use <code>@confluentinc/kafka-javascript</code> (wrapping <code>librdkafka</code> with a KafkaJS-compatible API).</em></p>

<pre><code class="language-typescript"><span class="tok-comment">// Node.js (KafkaJS, TypeScript) — consumer for topic "labflow.public.lab_bookings"</span>
<span class="tok-comment">// (Not executed in this lesson — requires Kafka + Debezium from Lessons 0.2 &amp; 7.1)</span>
import { Kafka } from 'kafkajs';

interface BookingRow { id: number; room_code: string; student_id: string; status: string; }
interface DebeziumEvent {
  before: BookingRow | null;
  after: BookingRow | null;
  op: 'r' | 'c' | 'u' | 'd' | 't';
  source: { lsn: number; txId: number; ts_ms: number; table: string };
}

const kafka = new Kafka({ clientId: 'labflow-search', brokers: ['localhost:9092'] });
const consumer = kafka.consumer({ groupId: 'labflow-search-indexer' });
await consumer.connect();
await consumer.subscribe({ topic: 'labflow.public.lab_bookings', fromBeginning: true });

await consumer.run({
  eachMessage: async ({ partition, message }) =&gt; {
    const key = message.key ? JSON.parse(message.key.toString('utf8')) : null;
    if (!message.value) {
      <span class="tok-comment">// Tombstone (value === null) has no source.lsn -&gt; guard with Kafka (partition, offset)</span>
      if (key?.id != null) await searchIndex.deleteDocIfNewerOffset(key.id, partition, Number(message.offset));
      return;
    }
    const ev: DebeziumEvent = JSON.parse(message.value.toString('utf8'));
    if (ev.op === 't') {
      <span class="tok-comment">// TRUNCATE event has key=null and after=null (only emitted if 't' is removed from skipped.operations)</span>
      return;
    }
    if (ev.op === 'd' &amp;&amp; ev.before) {
      await searchIndex.deleteDocIfOlderLsn(ev.before.id, ev.source.lsn);
      return;
    }
    if ((ev.op === 'r' || ev.op === 'c' || ev.op === 'u') &amp;&amp; ev.after) {
      <span class="tok-comment">// Idempotent upsert guarded by source.lsn so crash replays never regress newer state</span>
      await searchIndex.upsertIfNewerLsn(ev.after, ev.source.lsn);
    }
  },
});</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java (Spring Boot + Spring for Apache Kafka) — handling envelope, op="t", nullable key &amp; guarded tombstone</span>
<span class="tok-comment">// (Not executed in this lesson — requires Kafka + Debezium from Lessons 0.2 &amp; 7.1)</span>
@KafkaListener(topics = "labflow.public.lab_bookings", groupId = "labflow-search-indexer")
public void onBookingCdc(
    @Header(name = KafkaHeaders.RECEIVED_KEY, required = false) String rawKey,
    @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
    @Header(KafkaHeaders.OFFSET) long offset,
    @Payload(required = false) String rawValue
) throws Exception {
  if (rawValue == null) {
    <span class="tok-comment">// Tombstone (no source.lsn): guard with monotonic Kafka (partition, offset)</span>
    if (rawKey != null) {
      long bookingId = objectMapper.readTree(rawKey).get("id").asLong();
      searchIndexer.deleteWithOffsetGuard(bookingId, partition, offset);
    }
    return;
  }
  JsonNode env = objectMapper.readTree(rawValue);
  String op = env.path("op").asText();
  if ("t".equals(op)) {
    <span class="tok-comment">// TRUNCATE has null key and null after — handle explicitly or skip (default skipped.operations=t)</span>
    return;
  }
  if (rawKey == null) {
    return;
  }
  long bookingId = objectMapper.readTree(rawKey).get("id").asLong();
  long lsn = env.path("source").path("lsn").asLong();
  if ("d".equals(op)) {
    searchIndexer.deleteWithLsnGuard(bookingId, lsn);
  } else if (("r".equals(op) || "c".equals(op) || "u".equals(op)) &amp;&amp; env.hasNonNull("after")) {
    searchIndexer.upsertWithLsnGuard(env.get("after"), lsn);
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — exposing raw internal PostgreSQL tables as public event contracts for other teams.</strong> Streaming <code>lab_bookings</code> directly via Debezium is fast to set up, yet it turns every internal database column into a public API! The moment your backend team runs a Prisma/Flyway migration renaming <code>room_code</code> to <code>room_id</code> or splitting one table into two, every downstream microservice reading <code>labflow.public.lab_bookings</code> silently breaks. Rule of thumb: raw table CDC is great for <strong>intra-service projections</strong> (syncing your own search index, Redis cache, or data warehouse bronze layer), whereas for <strong>cross-team domain events</strong> you should decouple the event contract using the <strong>Transactional Outbox Pattern + Debezium Outbox Event Router</strong> — coming right up in <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>!</p></div>

<h3>6. "What if…", real-world lessons from Cloudflare &amp; <code>cuongthai.com</code>, and the attacker perspective</h3>
<h4>Four "What if…" questions to check your mental model</h4>
<ol>
  <li><strong>What if Debezium crashes after publishing a batch to Kafka but before advancing <code>confirmed_flush_lsn</code>?</strong> On restart, Debezium resumes from the last committed offset in <code>connect-offsets</code> and replays those WAL changes — guaranteeing <strong>at-least-once</strong> delivery (proven in Demo 2 Scenario C). Downstream consumers must be idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>), ideally guarding upserts with <code>source.lsn</code> or monotonic entity versions.</li>
  <li><strong>What if a table has NO primary key?</strong> PostgreSQL refuses to execute <code>UPDATE</code> or <code>DELETE</code> on a published table that has no primary key unless you set <code>REPLICA IDENTITY FULL</code>; even then, Debezium publishes with a <code>null</code> Kafka key, causing events for the same row to scatter across partitions and destroying per-row ordering. Always give CDC-tracked tables an explicit primary key (<a href="/courses/postgresql/learn?lessonSlug=postgresql-3-1-khoa-chinh">PostgreSQL 3.1</a>).</li>
  <li><strong>What if a backend developer runs <code>ALTER TABLE lab_bookings ADD COLUMN ...</code> or <code>RENAME COLUMN ...</code>?</strong> Adding a nullable column is usually backward-compatible if consumers ignore unknown fields (and Schema Registry compatibility is <code>BACKWARD</code>, <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>). Renaming or dropping a column breaks downstream deserializers immediately unless you do an expand-and-contract migration or isolate contracts via Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>).</li>
  <li><strong>What if a developer pauses or deletes a staging Debezium connector without dropping its replication slot?</strong> Deleting a connector via Kafka Connect REST API does <strong>not</strong> drop the PostgreSQL slot by default unless configured carefully — the inactive slot keeps pinning WAL until <code>max_slot_wal_keep_size</code> invalidates it (Demo 3 Step 4) or disk hits 100% and PostgreSQL refuses every commit!</li>
</ol>

<h4>Real-world engineering evidence and lessons from <code>cuongthai.com</code></h4>
<p>In its official engineering post <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (19/07/2022, <a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">Cloudflare Blog</a>), Cloudflare reported running Kafka in production since 2014 across 14 clusters (~330 nodes), operating a connector framework built on Kafka Connect, and enforcing strict per-topic schema discipline (one Protobuf message type per topic on its Messagebus cluster). That post is concrete real-world evidence of Kafka and Kafka Connect running with strict schema contracts at scale. <em>Lesson takeaway (not Cloudflare's claim):</em> when you adopt Debezium CDC across services, pairing it with Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>) brings that same schema discipline so raw database column changes do not break downstream consumers silently.</p>

<div class="note-ct"><p><strong>Real lesson from <code>cuongthai.com</code> (and hypothetical CDC takeaway):</strong> on <strong>18/08/2026</strong>, a deployment on <code>cuongthai.com</code>'s single VPS failed mid-way with <code>no space left on device</code> when free disk dropped to 1.8 GB <strong>while building Next.js</strong> — and on <strong>03/07/2026</strong>, two racing deployments caused 500 errors because the database schema lagged behind the new backend container image. Neither incident was caused by CDC, yet as a <em>hypothetical CDC scenario</em> on a compact VPS they illustrate two parallel hazards: (1) adding an unmonitored PostgreSQL logical replication slot without <code>max_slot_wal_keep_size</code> could push a tight VPS into the same <code>ENOSPC</code> failure; and (2) uncoordinated schema changes break consumers reading raw table columns (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4 — ENOSPC</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-16-1-prisma-migration">PostgreSQL 16.1 — Prisma migrations</a>).</p></div>

<h4>Attacker perspective (hypothetical scenarios — how CDC pipelines get abused and how to defend)</h4>
<div class="callout danger">
  <p><strong>Hypothetical scenario 1 — Over-privileged Debezium role + Connect API takeover = full database exfiltration:</strong> Suppose an ops team creates the Debezium user with <code>SUPERUSER</code> (because it was "quicker during setup") and sets <code>publication.autocreate.mode=all_tables</code>. If an attacker compromises the Kafka Connect REST API (port 8083, <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a>) or steals the connector config, they can change <code>table.include.list</code> to include <code>public.users</code>, <code>api_keys</code>, and <code>password_reset_tokens</code> — silently streaming every sensitive table in PostgreSQL into Kafka topics without triggering normal application audit logs! <strong>Defense:</strong> grant Debezium a dedicated non-superuser role with <code>REPLICATION</code> + <code>SELECT</code> <em>strictly</em> on allowlisted tables, pre-create the <code>PUBLICATION</code> and lock <code>publication.autocreate.mode=disabled</code>, strip sensitive columns via <code>column.exclude.list</code> / <code>MaskField</code> SMT, and lock down port 8083 + Kafka ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</p>
  <p><strong>Hypothetical scenario 2 — "Deleted" personal data surviving inside Kafka CDC topics:</strong> A user exercises their data-deletion right and deletes their profile in PostgreSQL. The app executes <code>DELETE FROM users WHERE id = 42</code>, and the backend team believes the PII is gone. In reality, Debezium just published the entire deleted row inside <code>before</code> (under <code>REPLICA IDENTITY FULL</code>), and earlier <code>op="c"/"u"</code> records remain readable in Kafka until retention/compaction clears them — exposing PII to every analytics sink and consumer group! <strong>Defense:</strong> never stream raw PII columns you do not need (<code>column.exclude.list</code>), enable <code>tombstones.on.delete=true</code> on compacted topics with a tight <code>delete.retention.ms</code>, or encrypt per-user PII fields with a user-specific key you destroy on deletion (crypto-shredding).</p>
</div>

<h3>How companies run this in production</h3>
<ul>
  <li><strong>Pre-created Publications + GitOps connector configs:</strong> teams manage <code>CREATE PUBLICATION</code> via Flyway/Prisma/Liquibase migrations and store Debezium connector JSON in Git (deployed via CI/CD or Strimzi/Terraform), keeping <code>publication.autocreate.mode=disabled</code> so Debezium never needs schema-owner or superuser rights.</li>
  <li><strong>Mandatory guardrails on PostgreSQL before the first CDC slot is created:</strong> SREs explicitly set <code>max_slot_wal_keep_size</code> (never leaving the default <code>-1</code> unlimited), configure <code>heartbeat.interval.ms</code> + <code>heartbeat.action.query</code> on every Debezium connector, tune Kafka Connect's worker <code>offset.flush.interval.ms</code> (default 60 seconds, which governs both the at-least-once replay window and how frequently LSN acks reach PostgreSQL), and wire Prometheus/Grafana alerts (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>) on <code>pg_replication_slots</code> (<code>active = false</code> or retained WAL bytes climbing).</li>
  <li><strong>Schema Registry + clear boundary between raw CDC and Outbox:</strong> raw table CDC feeds data lakes (will be covered in <a href="/courses/data-engineering">Data Engineering</a> and <a href="/courses/spark-lakehouse">Spark &amp; Lakehouse</a>) and search indexes (<a href="/courses/search-elasticsearch">Search &amp; Elasticsearch</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a>) using Avro/Protobuf schemas, whereas cross-service business events go through Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>).</li>
  <li><strong>Runbook for <code>wal_status = 'lost'</code> and large table re-snapshots:</strong> every on-call team keeps a tested procedure to drop an invalidated slot, recreate it, and run an incremental snapshot (via Debezium's signaling table) instead of taking production downtime or running a blocking full snapshot during peak traffic.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "Why use Debezium CDC on PostgreSQL WAL instead of polling the table with <code>SELECT ... WHERE updated_at &gt; ?</code> every 5 seconds?"</strong><br>
    <em>Model answer:</em> Query polling misses hard <code>DELETE</code>s, misses multiple updates happening between two polls, adds continuous read load to the primary DB, and is vulnerable to clock skew and uncommitted-transaction timing. Log-based CDC decodes PostgreSQL's WAL directly, capturing every committed <code>INSERT</code>, <code>UPDATE</code>, and <code>DELETE</code> in order with zero extra queries on business tables.<br>
    <em>Follow-up "why":</em> "What happens if an application runs <code>INSERT</code> and then <code>ROLLBACK</code> — does Debezium publish it?" (No — PostgreSQL logical decoding only emits committed transactions, as verified in Demo 1.)<br>
    <em>Common mistake:</em> Saying "CDC reads the database tables faster using an index" — confusing query polling with WAL logical decoding.</li>
  <li><strong>Junior — "Why does a Debezium <code>DELETE</code> emit two records in Kafka, and what breaks if a consumer does not expect the second one?"</strong><br>
    <em>Model answer:</em> First Debezium emits the <code>op="d"</code> change event (containing <code>before</code> metadata), followed by a <strong>tombstone</strong> record with the same primary key and <code>value = null</code>. The tombstone tells Kafka's log compactor to permanently remove that key from a compacted topic. If a consumer calls <code>JSON.parse(message.value)</code> without checking for <code>null</code>, it crashes with a NullPointerException/TypeError on every delete.<br>
    <em>Follow-up "why":</em> "Why doesn't Debezium set <code>tasks.max=4</code> to read PostgreSQL WAL 4&times; faster?" (A PostgreSQL logical replication slot is a single ordered WAL stream; one task reads it sequentially to preserve commit order.)<br>
    <em>Common mistake:</em> Thinking the tombstone is a duplicate bug or disabling <code>tombstones.on.delete</code> on a compacted topic without realizing deleted keys will linger forever.</li>
  <li><strong>Mid-level (1–2 years) — "Our Debezium connector is <code>RUNNING</code> with zero errors, yet PostgreSQL's <code>pg_wal/</code> directory grew by 40 GB overnight. How could that happen?"</strong><br>
    <em>Model answer:</em> Either another forgotten/inactive replication slot is pinning WAL, or the active Debezium slot tracks a quiet table while other untracked tables/databases on the same PostgreSQL cluster generate heavy WAL. Without <code>heartbeat.interval.ms</code> + <code>heartbeat.action.query</code> writing periodically to a tracked heartbeat table, Debezium receives no published data events and never advances <code>confirmed_flush_lsn</code> / <code>restart_lsn</code>. Fix: inspect <code>pg_replication_slots</code>, enable <code>heartbeat.action.query</code>, drop orphaned slots, and set <code>max_slot_wal_keep_size</code> as a hard fuse.<br>
    <em>Follow-up "why":</em> "If <code>max_slot_wal_keep_size</code> invalidates a slot (<code>wal_status='lost'</code>), how do you recover without losing data?" (Recreate the slot and run a Debezium initial/incremental snapshot; you trade a re-snapshot for protecting the primary DB from crashing on a full disk.)<br>
    <em>Common mistake:</em> Only checking <code>GET /connectors/&lt;name&gt;/status</code> and assuming "RUNNING" means PostgreSQL WAL is being recycled.</li>
  <li><strong>Senior (3+ years) — "Explain the trade-offs of <code>REPLICA IDENTITY DEFAULT</code> vs <code>FULL</code>, TOASTed columns, logical slot failover during HA switchover, and when you refuse raw table CDC in favor of the Outbox pattern."</strong><br>
    <em>Model answer:</em> <code>DEFAULT</code> keeps WAL compact but omits old non-key columns on <code>UPDATE</code>/<code>DELETE</code> and produces <code>__debezium_unavailable_value</code> for unmodified TOASTed columns; <code>FULL</code> supplies complete <code>before</code> images and TOAST values at the cost of significantly higher WAL write amplification (e.g. 1.63&times; measured on wide rows in Demo 1), affecting replication and backup bandwidth. For HA, on PostgreSQL &lt; 17 logical replication slots are <em>not</em> automatically copied to physical standbys — a primary failover loses the slot and forces recreating it plus re-snapshotting (from PostgreSQL 17, native failover slot synchronization via <code>failover=true</code> and <code>sync_replication_slots</code> solves this). Finally, raw table CDC tightly couples downstream consumers to internal schemas, so use raw CDC for internal projections (search, cache, bronze lake) and Transactional Outbox + Debezium <code>OutboxEventRouter</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) for stable cross-service domain contracts.<br>
    <em>Follow-up "why":</em> "How does Debezium guarantee no missed rows between the initial snapshot and WAL streaming on a live busy table — and why does <code>max_slot_wal_keep_size</code> still need manual configuration?" (Debezium creates the slot and reads a consistent transaction snapshot at an exact LSN, then resumes WAL strictly after that LSN; and <code>max_slot_wal_keep_size</code> defaults to <code>-1</code> unlimited since PG 13, so without setting it explicitly a stalled slot can still exhaust disk.)<br>
    <em>Common mistake:</em> Enabling <code>REPLICA IDENTITY FULL</code> blindly on every high-write table, assuming physical standby failover automatically preserves logical slots on PG 14–16, or streaming raw internal tables directly to 10 external microservices.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run real logical decoding &amp; measure <code>REPLICA IDENTITY FULL</code> WAL cost on 500 rows:</strong> start PostgreSQL 17 with <code>docker run --rm --name pg-cdc-lab -e POSTGRES_PASSWORD=postgres -p 127.0.0.1:5432:5432 postgres:17 -c wal_level=logical -c max_replication_slots=4 -c max_wal_senders=4 -c max_slot_wal_keep_size=32MB</code> and open <code>docker exec -it pg-cdc-lab psql -U postgres</code>. Run the Demo 1 SQL using <code>generate_series(1000, 1499)</code> (500 rows), compare <code>pg_wal_lsn_diff(...)</code> between <code>DEFAULT</code> and <code>FULL</code>, and confirm that the rolled-back transaction (<code>id=999</code>) emits zero decoded lines.</li>
    <li><strong>Reproduce <code>max_slot_wal_keep_size</code> and observe PG 17's empty-transaction skip:</strong> inside the same Docker container (or a fresh one), run the Demo 3 SQL with <code>debezium_prod_slot</code> and <code>abandoned_staging_slot</code>. Verify that Step 2's <code>pg_logical_slot_peek_binary_changes</code> returns <code>0</code> rows on PostgreSQL 17 (unlike PG 14's <code>[B,C]</code>), then run 4 cycles of <code>iot_raw_logs</code> insert + <code>pg_switch_wal()</code> + heartbeat upsert + <code>get_binary_changes</code> on <code>prod</code> + <code>CHECKPOINT</code> until <code>abandoned_staging_slot</code> transitions to <code>wal_status='lost'</code> while <code>debezium_prod_slot</code> stays <code>reserved</code>.</li>
    <li><strong>Verify tombstone compaction &amp; consumer safety:</strong> on your local Kafka stack from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> (or in a small Node.js script modeled after Demo 2), confirm that a topic needs <code>cleanup.policy=compact</code> for tombstones (<code>value=null</code>) to remove deleted keys, and verify your consumer handles <code>value === null</code>, <code>op === 't'</code> (<code>key === null</code>), and duplicate replays guarded by <code>source.lsn</code> without throwing.</li>
    <li><strong>Design check for your LabFlow project:</strong> list two tables in LabFlow where raw Debezium CDC makes sense (e.g. syncing <code>lab_bookings</code> to search) and one sensitive table/column you must exclude via <code>table.include.list</code> / <code>column.exclude.list</code>.</li>
  </ol>
  <p><strong>Done when:</strong> in <code>psql</code> on <code>postgres:17</code>, Demo 1 shows <code>FULL</code> generating &gt; 1.5&times; the WAL of <code>DEFAULT</code> with zero decoded lines for <code>id=999</code>, Demo 3 prints <code>debezium_prod_slot</code> = <code>reserved</code> alongside <code>abandoned_staging_slot</code> = <code>lost</code> (with <code>restart_lsn</code> null), and your consumer check handles tombstone, <code>op="t"</code>, and duplicate LSN events cleanly.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Change Data Capture (CDC)</span><span class="v">Pattern that captures row-level database inserts, updates, and deletes as a continuous event stream without polling queries.</span></div>
  <div class="kv"><span class="k">Logical Decoding</span><span class="v">PostgreSQL mechanism (under <code>wal_level=logical</code>) that decodes committed WAL records into structured row-level changes via an output plugin.</span></div>
  <div class="kv"><span class="k"><code>pgoutput</code> &amp; Publication</span><span class="v">PostgreSQL's built-in logical output plugin (default for Debezium) and the server-side table allowlist (<code>CREATE PUBLICATION</code>) controlling what it streams.</span></div>
  <div class="kv"><span class="k">Logical Replication Slot</span><span class="v">Persistent PostgreSQL cursor tracking <code>restart_lsn</code> (WAL retained on disk) and <code>confirmed_flush_lsn</code> (last LSN acknowledged by Debezium).</span></div>
  <div class="kv"><span class="k"><code>REPLICA IDENTITY</code></span><span class="v">Per-table setting deciding whether WAL records only the primary key (<code>DEFAULT</code>) or the entire previous row (<code>FULL</code>) on <code>UPDATE</code>/<code>DELETE</code>.</span></div>
  <div class="kv"><span class="k">Debezium Envelope (<code>op</code>)</span><span class="v">Standard CDC payload holding <code>before</code>, <code>after</code>, <code>source</code> metadata, and operation code <code>r</code>/<code>c</code>/<code>u</code>/<code>d</code>.</span></div>
  <div class="kv"><span class="k">Tombstone Record</span><span class="v">Second Kafka record emitted after <code>DELETE</code> with the same key and <code>value = null</code> so compacted topics can garbage-collect deleted keys.</span></div>
  <div class="kv"><span class="k"><code>heartbeat.action.query</code> &amp; <code>max_slot_wal_keep_size</code></span><span class="v">Two-layer WAL protection: heartbeats keep active slots sliding forward on quiet tables, while <code>max_slot_wal_keep_size</code> sacrifices stalled slots before disk fills.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Log-based CDC via PostgreSQL WAL captures every committed <code>INSERT</code>, <code>UPDATE</code>, and <code>DELETE</code> in exact order with zero polling load and never leaks rolled-back transactions.</li>
  <li>PostgreSQL logical decoding relies on five pieces working together: <code>wal_level=logical</code>, per-table <code>REPLICA IDENTITY</code>, a logical replication slot, the built-in <code>pgoutput</code> plugin, and an explicit <code>PUBLICATION</code>.</li>
  <li><code>REPLICA IDENTITY FULL</code> gives consumers full <code>before</code> images and unchanged TOAST columns, but increases WAL write volume (measured 1.63&times; on 200 updated wide rows) — enable it selectively.</li>
  <li>Debezium runs <code>tasks.max=1</code> per PostgreSQL slot, partitions events by primary key to preserve per-row order, combines consistent initial snapshots (<code>op="r"</code>) with live WAL streaming (<code>c</code>/<code>u</code>/<code>d</code>), and pairs deletes with tombstones (<code>value=null</code>) for compacted topics.</li>
  <li>Debezium delivers <strong>at-least-once</strong> (replaying from <code>confirmed_flush_lsn</code> after a crash), so every CDC consumer must handle <code>null</code> tombstones and deduplicate idempotently using <code>source.lsn</code>.</li>
  <li>Never run PostgreSQL CDC in production without a least-privilege <code>REPLICATION</code> role, <code>publication.autocreate.mode=disabled</code>, <code>heartbeat.action.query</code>, and <code>max_slot_wal_keep_size</code> — and when publishing cross-team domain events instead of raw tables, continue to <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3 — The outbox pattern with CDC</a>.</li>
</ul>

<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Debezium Connector for PostgreSQL — Official Reference</span><span class="lc-sub">Full configuration reference for pgoutput, snapshots, tombstones, heartbeat.action.query, REPLICA IDENTITY, and TOAST placeholders.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/logicaldecoding.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — Logical Decoding</span><span class="lc-sub">How wal_level=logical, logical replication slots, output plugins, and peek/get change functions work inside PostgreSQL.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/test-decoding.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — test_decoding Output Plugin</span><span class="lc-sub">Official docs for the built-in human-readable logical decoding plugin used in Demo 1 to inspect WAL events.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/logical-replication.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — Logical Replication &amp; Publications</span><span class="lc-sub">Details on CREATE PUBLICATION, REPLICA IDENTITY, security privileges, and max_slot_wal_keep_size behavior.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Reference for Kafka Connect, compacted topic tombstones, and client/broker configuration defaults.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Using Apache Kafka to process 1 trillion inter-service messages</span><span class="lc-sub">Real production story (19/07/2022) on running Kafka Connect frameworks and strict schema discipline at scale.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · Kafka Connect và CDC</span>
<h2>Debezium biến cuốn nhật ký WAL của PostgreSQL thành dòng sự kiện Kafka có thứ tự — không cần quét bảng định kỳ hay ghi kép mong manh</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a>, bạn đã thấy Kafka Connect thay hàng tá "code keo dán" bằng tệp cấu hình JSON. Bài này đi thẳng vào Source Connector (bộ kết nối nguồn) quan trọng nhất của nghề backend: <strong>Debezium cho PostgreSQL</strong>. Hãy hình dung <strong>CDC — Change Data Capture (bắt thay đổi dữ liệu)</strong> giống như <strong>một chiếc camera gắn trong kho tổng</strong>: mỗi lần có người đặt thêm thùng hàng, đổi nhãn hay đem thùng ra khỏi kho, camera tự ghi lại đúng thứ tự để các chi nhánh khác (tìm kiếm, cache, báo cáo, microservice) tự cập nhật theo mà không ai phải chạy đi kiểm kê lại cả kho. Trong bài này, bạn sẽ chạy <strong>giải mã WAL logic (logical decoding) THẬT trên PostgreSQL 14</strong> ngay trên máy mình, đo tận mắt cái giá WAL của <code>REPLICA IDENTITY DEFAULT</code> so với <code>FULL</code>, mổ xẻ cấu trúc sự kiện Debezium (snapshot ban đầu, mã <code>op</code>, bản ghi bia mộ tombstone, SMT <code>ExtractNewRecordState</code>), tái hiện bẫy <strong>đầy đĩa vì replication slot trên bảng im ắng</strong> cùng lá chắn <code>heartbeat.action.query</code> và <code>max_slot_wal_keep_size</code>, rồi ghép cấu hình Debezium chuẩn production kèm consumer Node.js và Spring Boot.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2 — WAL và khôi phục theo thời điểm</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3 — Nhân bản streaming, dựng thật</a>: bạn đã biết PostgreSQL ghi mọi thay đổi xuống Write-Ahead Log (các tệp segment 16 MB trong <code>pg_wal/</code>, đánh vị trí byte bằng <strong>LSN — Log Sequence Number</strong>), ba mức <code>wal_level</code> (<code>minimal</code>, <code>replica</code>, <code>logical</code>), nhân bản vật lý streaming chép y hệt từng byte, và mối nguy slot bị bỏ rơi giữ WAL làm đầy đĩa. Bài này <strong>KHÔNG</strong> giảng lại PITR hay dựng bản sao vật lý — ta đi sâu trọn vẹn vào <strong>giải mã logic (logical decoding)</strong>, <strong>Publication</strong>, <strong><code>REPLICA IDENTITY</code></strong>, <strong>hợp đồng sự kiện của Debezium trên Kafka</strong> và <strong>bẫy heartbeat / ràng buộc schema</strong> đặc thù của CDC.</p></div>

<h3>1. Vì sao CDC đọc từ WAL thắng đứt quét bảng định kỳ và ghi kép trong mã ứng dụng</h3>
<p>Giả sử API đặt phòng của dự án LabFlow ghi lượt đặt vào bảng PostgreSQL <code>public.lab_bookings</code>. Lúc này ba bộ phận khác đều cần biết mỗi khi bảng đó đổi: dịch vụ tìm kiếm cần đánh chỉ mục phòng đang đặt, luồng phân tích muốn đếm tần suất dùng phòng, còn dịch vụ thông báo muốn báo sinh viên khi lượt đặt chuyển từ <code>PENDING</code> sang <code>CONFIRMED</code>. Trước khi biết CDC đọc từ nhật ký WAL, đa số lập trình viên thử một trong hai cách tắt — và cả hai đều vỡ khi hệ thống chạy thật:</p>
<ul>
  <li><strong>Cách tắt 1 — Quét bảng định kỳ (query polling: <code>SELECT * FROM lab_bookings WHERE updated_at &gt; :last_seen</code>):</strong> giống việc cứ 10 giây lại cử nhân viên chạy vào kho đếm lại kệ hàng. Cách này tạo tải đọc liên tục lên PostgreSQL chính, <strong>bỏ sót hoàn toàn lệnh <code>DELETE</code> cứng</strong> (dòng đã xoá rồi thì lần quét sau không còn thấy đâu), <strong>mất các trạng thái trung gian</strong> (lượt đặt nhảy <code>PENDING &rarr; CONFIRMED &rarr; CANCELLED</code> trong 2 giây thì lần quét sau chỉ thấy <code>CANCELLED</code>), và rất dễ bỏ sót dòng khi đồng hồ lệch hoặc một giao dịch chạy dài commit muộn hơn mốc <code>updated_at</code>.</li>
  <li><strong>Cách tắt 2 — Ghi kép trong mã ứng dụng (dual write: ghi PostgreSQL xong rồi gọi <code>producer.send()</code> lên Kafka):</strong> nếu PostgreSQL vừa commit xong mà tiến trình Node.js/Spring Boot sập (hoặc Kafka timeout) ngay trước lúc gửi tin, CSDL và Kafka vĩnh viễn lệch nhau. Đảo ngược thứ tự gửi Kafka trước rồi mới ghi CSDL thì lại tạo tin ma khi giao dịch CSDL bị <code>ROLLBACK</code>. (Cách giải quyết bài toán ghi kép bằng <strong>mẫu Transactional Outbox kết hợp CDC</strong> sẽ là trọng tâm của trọn <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>.)</li>
  <li><strong>CDC dựa trên nhật ký (Log-based CDC — Debezium + PostgreSQL Logical Decoding):</strong> dù bạn có dùng Kafka hay không, PostgreSQL <em>vốn đã</em> ghi mọi thay đổi đã commit nối tiếp vào WAL để đảm bảo bền dữ liệu sau mất điện. Debezium chỉ việc nối vào PostgreSQL như một máy khách nhân bản logic, đọc lại chính dòng WAL đó theo đúng thứ tự commit và phát mỗi thay đổi thành một bản ghi Kafka — <strong>không thêm một câu <code>SELECT</code> nào lên bảng nghiệp vụ</strong>, bắt trọn <strong>100% <code>INSERT</code>, <code>UPDATE</code> và <code>DELETE</code></strong>, và <strong>không cần sửa một dòng code nào trong các route API cũ</strong>.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Quét bảng (<code>updated_at</code>)</th>
      <th>Ghi kép trong app (DB + Kafka)</th>
      <th>CDC đọc WAL (Debezium)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Bắt được <code>DELETE</code> cứng?</td>
      <td>Không (phải đổi toàn bộ sang xoá mềm)</td>
      <td>Chỉ khi mọi nhánh code đều nhớ phát tin</td>
      <td>Có — mọi <code>DELETE</code> đã commit đều nằm trong WAL</td>
    </tr>
    <tr>
      <td>Bắt được thay đổi trung gian?</td>
      <td>Không (gộp nhiều lần sửa giữa 2 nhịp quét)</td>
      <td>Có, trừ lúc app sập giữa chừng</td>
      <td>Có — mọi thay đổi đã commit đều được giải mã đủ</td>
    </tr>
    <tr>
      <td>Tải thêm lên CSDL chính</td>
      <td>Cao (quét định kỳ liên tục trên bảng nóng)</td>
      <td>Không tăng tải DB, nhưng tăng độ trễ API</td>
      <td>Rất nhẹ (đọc tuần tự WAL; chỉ snapshot một lần đầu)</td>
    </tr>
    <tr>
      <td>Nhất quán khi app sập</td>
      <td>Cuối cùng, hay sót xoá/lệch đồng hồ</td>
      <td>Dễ lệch pha (split-brain giữa DB và Kafka)</td>
      <td>Gắn chặt với commit CSDL (giao dịch ROLLBACK không phát)</td>
    </tr>
    <tr>
      <td>Cái giá vận hành chính</td>
      <td>Bắt buộc có cột <code>updated_at</code> + chỉ mục</td>
      <td>Không bảo đảm nguyên tử qua hai hệ thống</td>
      <td>Phải giám sát replication slot, đĩa WAL và đổi schema</td>
    </tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. App commit SQL</span><span class="lz-t">PostgreSQL Chính</span><span class="lz-d">API LabFlow chạy <code>INSERT/UPDATE/DELETE</code> bình thường. PostgreSQL ghi nối WAL dưới chế độ <code>wal_level=logical</code>.</span></div>
  <div class="lz-step"><span class="lz-k">2. Giải mã logic</span><span class="lz-t">Slot + Publication + <code>pgoutput</code></span><span class="lz-d">PostgreSQL chỉ giải mã giao dịch đã commit của các bảng đăng ký trong Publication rồi truyền dòng thay đổi sang Debezium.</span></div>
  <div class="lz-step"><span class="lz-k">3. Debezium Task</span><span class="lz-t">Kafka Connect Source</span><span class="lz-d">Một Source Task duy nhất đóng gói từng thay đổi dòng thành phong bì Debezium có key là khoá chính và đẩy lên Kafka.</span></div>
  <div class="lz-step"><span class="lz-k">4. Kafka &rarr; Consumer</span><span class="lz-t"><code>labflow.public.lab_bookings</code></span><span class="lz-d">Chia partition theo khoá chính nên lịch sử từng dòng giữ đúng thứ tự; Tìm kiếm, Cache, Phân tích đọc độc lập.</span></div>
</div>

<h3>2. Bên trong PostgreSQL Logical Decoding: <code>wal_level=logical</code>, Publication, Slot và <code>REPLICA IDENTITY</code></h3>
<p>Nhân bản streaming vật lý (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3</a>) truyền đi chênh lệch byte ở mức trang đĩa 8 KB — nên chỉ có một máy chủ PostgreSQL khác cùng phiên bản chính mới hiểu nổi. Kafka hoàn toàn không biết cấu trúc trang đĩa của PostgreSQL. Để biến WAL thô thành từng sự kiện có tên bảng, tên cột và giá trị cụ thể, PostgreSQL dùng một chồng <strong>5 tầng giải mã logic (Logical Decoding)</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. <code>wal_level=logical</code></span><span class="lz-v">Báo cho PostgreSQL ghi bổ sung siêu dữ liệu dòng vào WAL để có thể dựng lại từng bảng/cột từ nhật ký thô. Cần khởi động lại PostgreSQL khi bật lần đầu.</span></div>
  <div class="lz-layer"><span class="lz-k">2. <code>REPLICA IDENTITY</code></span><span class="lz-v">Thiết lập theo từng bảng quyết định PostgreSQL ghi bao nhiêu phần của <em>dòng cũ</em> vào WAL khi <code>UPDATE</code>/<code>DELETE</code>: <code>DEFAULT</code> (chỉ khoá chính), <code>FULL</code> (trọn dòng cũ), <code>USING INDEX</code> hoặc <code>NOTHING</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Logical Replication Slot (khe nhân bản logic)</span><span class="lz-v">Con trỏ bền lưu trong <code>pg_replication_slots</code> giữ <code>restart_lsn</code> (mốc WAL cũ nhất PostgreSQL bắt buộc phải giữ lại trên đĩa) và <code>confirmed_flush_lsn</code> (mốc LSN mới nhất bên đọc đã xác nhận xong).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Output Plugin (trình giải mã đầu ra)</span><span class="lz-v">Mô-đun phía máy chủ dịch WAL sang dòng thông điệp: <strong><code>pgoutput</code></strong> (tích hợp sẵn từ PostgreSQL 10, mặc định của Debezium, lọc theo Publication) hoặc <strong><code>test_decoding</code></strong> (tích hợp sẵn, xuất chữ dễ đọc bằng mắt thường để học và kiểm tra).</span></div>
  <div class="lz-layer"><span class="lz-k">5. Publication (danh mục xuất bản)</span><span class="lz-v">Danh sách cho phép phía PostgreSQL (<code>CREATE PUBLICATION labflow_cdc_pub FOR TABLE ...</code>) quy định <code>pgoutput</code> chỉ xuất thay đổi của đúng những bảng và thao tác nào.</span></div>
</div>

<p>Có hai chi tiết bên trong chồng tầng này làm hầu hết người mới làm CDC PostgreSQL vấp ngay lần đầu:</p>
<ol>
  <li><strong>Chỉ phát giao dịch đã <code>COMMIT</code> (không bao giờ lọt dữ liệu bẩn):</strong> PostgreSQL gom các bản ghi của một giao dịch lại (tràn ra đĩa tạm nếu giao dịch quá lớn) và chỉ đẩy cho output plugin <em>khi giao dịch đó thực sự commit</em>. Nếu API chèn một dòng rồi gặp lỗi và <code>ROLLBACK</code>, logical decoding phát ra <strong>0 sự kiện</strong>.</li>
  <li><strong><code>REPLICA IDENTITY DEFAULT</code> so với <code>FULL</code> — đánh đổi dữ liệu <code>before</code> lấy dung lượng WAL:</strong> ở mức mặc định (<code>DEFAULT</code>), PostgreSQL cho rằng chỉ cần khoá chính là đủ định danh dòng nên <strong>không ghi các cột cũ không phải khoá chính</strong> vào WAL. Hệ quả là Debezium phát <code>before: null</code> khi <code>UPDATE</code> (trừ lúc sửa chính khoá chính) và trong <code>DELETE</code> thì <code>before</code> chỉ có đúng cột khoá chính. Khi bật <code>ALTER TABLE lab_bookings REPLICA IDENTITY FULL;</code>, PostgreSQL ghi nguyên cả dòng cũ vào WAL cho mọi <code>UPDATE</code> và <code>DELETE</code>, giúp consumer so sánh trọn vẹn trước/sau — đổi lại lượng byte WAL ghi ra tăng rõ rệt!</li>
</ol>

<h4>Demo 1 (chạy THẬT trên PostgreSQL 14.19; tự chạy lại bằng Docker <code>postgres:17</code> + <code>psql</code>): soi tận mắt logical decoding, lọc ROLLBACK và đo độ phình WAL của <code>REPLICA IDENTITY</code></h4>
<p>Output dưới đây được ghi từ lần chạy thật trên PostgreSQL 14.19 tại máy soạn. Để tự chạy lại đúng thí nghiệm này trên máy bạn mà không cần bất kỳ tệp công cụ nào, hãy bật một container PostgreSQL 17 tạm đã mở logical decoding rồi gõ các câu SQL sau trong <code>psql</code>:</p>

<pre><code class="language-bash">docker run --rm --name pg-cdc-lab -e POSTGRES_PASSWORD=postgres -p 127.0.0.1:5432:5432 postgres:17 -c wal_level=logical -c max_replication_slots=4 -c max_wal_senders=4 -c max_slot_wal_keep_size=32MB
<span class="tok-comment"># Ở cửa sổ terminal thứ hai, mở psql bên trong container:</span>
docker exec -it pg-cdc-lab psql -U postgres</code></pre>

<pre><code class="language-sql"><span class="tok-comment">-- Tạo bảng và tạo logical slot ở một lệnh riêng sau khi DDL đã commit</span>
CREATE TABLE lab_bookings (
  id INT PRIMARY KEY, room_code TEXT NOT NULL, student_id TEXT NOT NULL, status TEXT NOT NULL, note TEXT NOT NULL
);
SELECT slot_name, lsn FROM pg_create_logical_replication_slot('labflow_cdc_slot', 'test_decoding');

<span class="tok-comment">-- Phần 1: REPLICA IDENTITY DEFAULT (các giao dịch riêng: INSERT, UPDATE, ROLLBACK, DELETE)</span>
INSERT INTO lab_bookings VALUES (101, 'LAB-A101', 'SV-01', 'PENDING', 'Dat phong thuc hanh mang');
UPDATE lab_bookings SET status = 'CONFIRMED' WHERE id = 101;
BEGIN; INSERT INTO lab_bookings VALUES (999, 'LAB-ERR', 'SV-99', 'CANCELLED', 'Giao dich bi huy'); ROLLBACK;
DELETE FROM lab_bookings WHERE id = 101;

<span class="tok-comment">-- Peek (không dịch confirmed_flush_lsn) so với Get (có dịch confirmed_flush_lsn)</span>
SELECT lsn, xid, data FROM pg_logical_slot_peek_changes('labflow_cdc_slot', NULL, NULL);
SELECT slot_name, restart_lsn, confirmed_flush_lsn FROM pg_replication_slots WHERE slot_name = 'labflow_cdc_slot';
SELECT count(*) FROM pg_logical_slot_get_changes('labflow_cdc_slot', NULL, NULL);
SELECT slot_name, restart_lsn, confirmed_flush_lsn FROM pg_replication_slots WHERE slot_name = 'labflow_cdc_slot';

<span class="tok-comment">-- Phần 2: REPLICA IDENTITY FULL (ghi trọn dòng cũ khi UPDATE và DELETE)</span>
ALTER TABLE lab_bookings REPLICA IDENTITY FULL;
INSERT INTO lab_bookings VALUES (102, 'LAB-B202', 'SV-02', 'PENDING', 'Dat phong IoT va cam bien nhiet do');
UPDATE lab_bookings SET status = 'CONFIRMED' WHERE id = 102;
DELETE FROM lab_bookings WHERE id = 102;
SELECT lsn, xid, data FROM pg_logical_slot_get_changes('labflow_cdc_slot', NULL, NULL);

<span class="tok-comment">-- Phần 3: Đo công bằng dung lượng WAL khi UPDATE cùng 200 dòng rộng (DEFAULT so với FULL)</span>
ALTER TABLE lab_bookings REPLICA IDENTITY DEFAULT;
INSERT INTO lab_bookings
  SELECT g, 'LAB-C303', 'SV-' || g, 'PENDING', repeat('LabFlow-audit-payload-', 12)
  FROM generate_series(1000, 1199) g;
SELECT count(*) FROM pg_logical_slot_get_changes('labflow_cdc_slot', NULL, NULL);
SELECT pg_current_wal_lsn() AS def_start;
UPDATE lab_bookings SET status = 'CONFIRMED' WHERE id &gt;= 1000;
SELECT pg_current_wal_lsn() AS def_end; <span class="tok-comment">-- tính pg_wal_lsn_diff(def_end, def_start)</span>

ALTER TABLE lab_bookings REPLICA IDENTITY FULL;
SELECT pg_current_wal_lsn() AS full_start;
UPDATE lab_bookings SET status = 'COMPLETED' WHERE id &gt;= 1000;
SELECT pg_current_wal_lsn() AS full_end; <span class="tok-comment">-- tính pg_wal_lsn_diff(full_end, full_start)</span></code></pre>

<p>Số đo thật trên máy soạn (macOS arm64, PostgreSQL 14.19, Node v22.23.3 — giá trị hex LSN và số byte chính xác sẽ lệch nhẹ theo máy bạn và phiên bản PostgreSQL):</p>

<div class="out">[PostgreSQL THẬT] server_version=14.19 (Homebrew) | wal_level=logical | Node v22.23.3 (darwin arm64)

=== Phan 1: REPLICA IDENTITY DEFAULT (chi ghi khoa chinh trong WAL) ===
--- Output peek_changes (doc thu, CHUA xac nhan tieu thu) ---
0/17613C0 | xid=734 | BEGIN 734
0/17613C0 | xid=734 | table public.lab_bookings: INSERT: id[integer]:101 room_code[text]:'LAB-A101' student_id[text]:'SV-01' status[text]:'PENDING' note[text]:'Dat phong thuc hanh mang'
0/1761500 | xid=734 | COMMIT 734
0/1761500 | xid=735 | BEGIN 735
0/1761500 | xid=735 | table public.lab_bookings: UPDATE: id[integer]:101 room_code[text]:'LAB-A101' student_id[text]:'SV-01' status[text]:'CONFIRMED' note[text]:'Dat phong thuc hanh mang'
0/17615A8 | xid=735 | COMMIT 735
0/1761678 | xid=737 | BEGIN 737
0/1761678 | xid=737 | table public.lab_bookings: DELETE: id[integer]:101
0/17616E8 | xid=737 | COMMIT 737
Slot sau peek : labflow_cdc_slot | restart_lsn=0/1761388 | confirmed_flush_lsn=0/17613C0
Da tieu thu   : 9 dong ket qua giai ma (con lai trong slot = 0)
Slot sau get  : labflow_cdc_slot | restart_lsn=0/1761388 | confirmed_flush_lsn=0/17616E8
WAL phat sinh (DEFAULT: INSERT + UPDATE + ROLLBACK + DELETE): 808 bytes

=== Phan 2: REPLICA IDENTITY FULL (ghi toan bo dong cu vao WAL) ===
--- Output get_changes voi REPLICA IDENTITY FULL ---
0/17616E8 | xid=738 | BEGIN 738
0/17618A0 | xid=738 | COMMIT 738
0/17618A0 | xid=739 | BEGIN 739
0/17618A0 | xid=739 | table public.lab_bookings: INSERT: id[integer]:102 room_code[text]:'LAB-B202' student_id[text]:'SV-02' status[text]:'PENDING' note[text]:'Dat phong IoT va cam bien nhiet do'
0/1761988 | xid=739 | COMMIT 739
0/1761988 | xid=740 | BEGIN 740
0/1761988 | xid=740 | table public.lab_bookings: UPDATE: old-key: id[integer]:102 room_code[text]:'LAB-B202' student_id[text]:'SV-02' status[text]:'PENDING' note[text]:'Dat phong IoT va cam bien nhiet do' new-tuple: id[integer]:102 room_code[text]:'LAB-B202' student_id[text]:'SV-02' status[text]:'CONFIRMED' note[text]:'Dat phong IoT va cam bien nhiet do'
0/1761A80 | xid=740 | COMMIT 740
0/1761A80 | xid=741 | BEGIN 741
0/1761A80 | xid=741 | table public.lab_bookings: DELETE: id[integer]:102 room_code[text]:'LAB-B202' student_id[text]:'SV-02' status[text]:'CONFIRMED' note[text]:'Dat phong IoT va cam bien nhiet do'
0/1761B30 | xid=741 | COMMIT 741
WAL phat sinh (FULL: INSERT + UPDATE + DELETE): 656 bytes

=== Phan 3: Do chenh lech dung luong WAL khi UPDATE 200 dong co cot note dai ===
UPDATE 200 dong (REPLICA IDENTITY DEFAULT): 99472 bytes WAL
UPDATE 200 dong (REPLICA IDENTITY FULL)   : 162584 bytes WAL (gap 1.63x)

Publication cho pgoutput: labflow_cdc_pub | insert=true | update=true | delete=true | tables=public.lab_bookings</div>

<p>Đọc thẳng bốn sự thật quý giá từ lần chạy PostgreSQL thật đó:</p>
<ol>
  <li><strong>Giao dịch <code>xid=736</code> (<code>id=999</code> bị <code>ROLLBACK</code>) biến đi đâu?</strong> Nhìn cột <code>xid</code> nhảy thẳng từ <code>735</code> sang <code>737</code>! Logical decoding âm thầm loại bỏ mọi giao dịch huỷ — Kafka không bao giờ nhận phải lượt đặt ma chưa commit.</li>
  <li><strong><code>peek_changes</code> khác <code>get_changes</code> ở điểm nào?</strong> Sau <code>peek_changes</code>, <code>confirmed_flush_lsn</code> vẫn ghim nguyên ở <code>0/17613C0</code> (dùng để soi thử khi debug mà không làm mất dữ liệu của consumer). Sau <code>get_changes</code>, cả 9 dòng kết quả giải mã (3 giao dịch commit &times; <code>BEGIN</code>/thay đổi/<code>COMMIT</code>) được tiêu thụ (<code>con lai = 0</code>) và <code>confirmed_flush_lsn</code> trượt sang <code>0/17616E8</code>.</li>
  <li><strong>Khác biệt tận mắt giữa <code>DEFAULT</code> và <code>FULL</code> — và <code>xid=738</code> rỗng ở Phần 2 là gì?</strong> Ở Phần 1 (<code>DEFAULT</code>), dòng <code>UPDATE</code> không hề có <code>old-key</code>, còn <code>DELETE</code> chỉ có vỏn vẹn <code>id[integer]:101</code>. Sang Phần 2 (<code>FULL</code>), chú ý cặp <code>xid=738 BEGIN 738 / COMMIT 738</code> rỗng ngay đầu: đó chính là giao dịch DDL <code>ALTER TABLE lab_bookings REPLICA IDENTITY FULL;</code> (thay đổi siêu dữ liệu bảng nên không có dòng dữ liệu nào được giải mã). Ngay sau đó, <code>UPDATE</code> (<code>xid=740</code>) ghi đủ cả <code>old-key</code> (<code>status='PENDING'</code>) lẫn <code>new-tuple</code> (<code>status='CONFIRMED'</code>), và <code>DELETE</code> (<code>xid=741</code>) giữ trọn mọi cột của dòng 102.</li>
  <li><strong>Cái giá dung lượng WAL của <code>FULL</code> (CHỈ so sánh Phần 3, không so Phần 1 với Phần 2!):</strong> đừng lấy <code>808 bytes</code> ở Phần 1 so với <code>656 bytes</code> ở Phần 2 rồi tưởng nhầm <code>FULL</code> nhẹ hơn — Phần 1 chạy tới <em>4 giao dịch</em> bao gồm cả lệnh <code>INSERT</code> bị <code>ROLLBACK</code> (vẫn ghi byte vào WAL trước khi huỷ!), còn Phần 2 chỉ có <em>3 giao dịch</em>. Hãy so ở <strong>Phần 3</strong> (cùng một câu <code>UPDATE</code> trên đúng 200 dòng rộng giống nhau): <strong>99.472 byte</strong> WAL dưới <code>DEFAULT</code> so với <strong>162.584 byte</strong> dưới <code>FULL</code> — tăng gấp <strong>1,63 lần</strong> (kéo theo tăng băng thông sang bản sao streaming và dung lượng sao lưu WAL). Chỉ bật <code>REPLICA IDENTITY FULL</code> cho bảng nào consumer thật sự cần trọn dữ liệu cũ!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên <code>REPLICA IDENTITY</code> rồi giật mình vì <code>before: null</code> hoặc chuỗi giữ chỗ TOAST.</strong> Dưới mặc định <code>REPLICA IDENTITY DEFAULT</code>, hai chuyện rất hay làm gãy hệ thống production: (1) Debezium gửi <code>before: null</code> ở sự kiện <code>UPDATE</code>, làm hỏng consumer kiểm toán đang so <code>before.status !== after.status</code>; và (2) với các cột <code>TEXT</code>/<code>JSONB</code> lớn được PostgreSQL tách sang vùng lưu phụ <strong>TOAST</strong>, nếu câu <code>UPDATE</code> không chạm tới cột lớn đó thì PostgreSQL không chép lại giá trị TOAST không đổi vào WAL — nên Debezium buộc phải điền chuỗi giữ chỗ <code>"__debezium_unavailable_value"</code>! Nếu consumer ghi đè thẳng chuỗi đó sang Elasticsearch hay Redis thì toàn bộ nội dung gốc bị hỏng. Cách tránh: bật <code>REPLICA IDENTITY FULL</code> cho các bảng cần đủ <code>before</code>/TOAST (có tính trước phần WAL tăng thêm), hoặc viết consumer bỏ qua cập nhật cột khi gặp giá trị giữ chỗ.</p></div>

<h3>3. Mỗi thay đổi thành một sự kiện Kafka: phong bì Debezium, Snapshot ban đầu, Tombstone và <code>ExtractNewRecordState</code></h3>
<p>Giờ nối tiếp từ dòng nhị phân <code>pgoutput</code> của PostgreSQL sang topic Kafka. Khi <code>PostgresConnector</code> của Debezium (bài dùng cú pháp <strong>Debezium 2.x+</strong>, nơi <code>topic.prefix</code> thay cho <code>database.server.name</code> của bản 1.x) chạy trong Kafka Connect (<a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a>), nó luôn chạy với <strong><code>tasks.max = 1</code></strong> (một logical replication slot của PostgreSQL là một dòng WAL có thứ tự duy nhất, nên một Task đọc tuần tự để giữ nguyên thứ tự commit). Với mỗi bảng trong <code>table.include.list</code>, Debezium đẩy sự kiện vào topic đặt tên dạng <strong><code>&lt;topic.prefix&gt;.&lt;schema&gt;.&lt;table&gt;</code></strong> (ví dụ cho LabFlow: <code>labflow.public.lab_bookings</code>) và lấy <strong>khoá chính của bảng làm Kafka message key</strong> (ví dụ <code>{"id": 101}</code>). Nhờ tính chất cùng key rơi vào cùng một partition khi số partition không đổi (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>), toàn bộ vòng đời <code>INSERT &rarr; UPDATE &rarr; DELETE</code> của lượt đặt 101 luôn giữ đúng thứ tự thời gian!</p>

<h4>Giải phẫu một phong bì sự kiện (Envelope) của Debezium</h4>
<p>Mặc định, Debezium bọc mỗi thay đổi dòng trong một phong bì gồm 5 trường cốt lõi:</p>
<ul>
  <li><strong><code>before</code>:</strong> trạng thái dòng <em>trước</em> khi đổi (<code>null</code> ở <code>INSERT</code>/snapshot, và cũng là <code>null</code> ở <code>UPDATE</code> nếu bảng dùng <code>REPLICA IDENTITY DEFAULT</code>; đầy đủ khi bật <code>FULL</code>).</li>
  <li><strong><code>after</code>:</strong> trạng thái dòng <em>sau</em> khi đổi (<code>null</code> khi <code>DELETE</code>).</li>
  <li><strong><code>op</code>:</strong> mã thao tác một ký tự — <strong><code>r</code></strong> (read — đọc trong lúc chụp snapshot ban đầu), <strong><code>c</code></strong> (create / <code>INSERT</code>), <strong><code>u</code></strong> (update / <code>UPDATE</code>), <strong><code>d</code></strong> (delete / <code>DELETE</code>), hoặc <strong><code>t</code></strong> (truncate).</li>
  <li><strong><code>source</code>:</strong> lý lịch xuất xứ từ PostgreSQL — <code>db</code>, <code>schema</code>, <code>table</code>, <code>lsn</code>, <code>txId</code>, <code>ts_ms</code> (thời điểm commit tại CSDL) và <code>snapshot</code> (<code>"true"</code>, <code>"last"</code> hoặc <code>"false"</code>).</li>
  <li><strong><code>ts_ms</code>:</strong> thời điểm Debezium xử lý sự kiện (lấy <code>ts_ms - source.ts_ms</code> cho biết độ trễ CDC đầu-cuối!).</li>
</ul>

<h4>Cách Snapshot ban đầu + WAL Streaming khớp nối không sót dòng — và vì sao DELETE phát HAI bản ghi Kafka</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chụp ảnh ban đầu nhất quán + tạo logical slot</div><div class="lz-nsub">Ở chế độ mặc định <code>snapshot.mode=initial</code>, Debezium mở logical slot tại một mốc LSN chuẩn rồi đọc hết các dòng đã có sẵn trong bảng (phát <code>op="r"</code>) để dữ liệu cũ cũng lên Kafka đủ mặt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển mượt sang đọc WAL trực tiếp</div><div class="lz-nsub">Ngay sau dòng snapshot cuối cùng (<code>snapshot="last"</code>), Debezium chuyển sang đọc WAL kể từ đúng sau mốc LSN đó (<code>op="c"/"u"/"d"</code>) — không có khoảng trống giữa dữ liệu cũ và dữ liệu mới.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">DELETE = sự kiện <code>op="d"</code> + bản ghi bia mộ Tombstone (<code>value=null</code>)</div><div class="lz-nsub">Với mặc định <code>tombstones.on.delete=true</code>, ngay sau sự kiện <code>op="d"</code>, Debezium gửi tiếp bản ghi thứ hai cùng key khoá chính nhưng <code>value: null</code> để log compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>) xoá hẳn key đã mất sau <code>delete.retention.ms</code> (mặc định 24 giờ) — <em>với điều kiện</em> topic đã đặt <code>cleanup.policy=compact</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Commit offset Kafka Connect &rarr; báo PostgreSQL trượt <code>confirmed_flush_lsn</code></div><div class="lz-nsub">Debezium chỉ báo PostgreSQL trượt <code>confirmed_flush_lsn</code> <em>sau khi</em> Kafka Connect ghi xong offset vào <code>connect-offsets</code> theo chu kỳ <code>offset.flush.interval.ms</code> của worker (mặc định 60 giây). Sập trước mốc đó &rArr; khởi động lại sẽ <strong>phát lại (at-least-once)</strong>, nên mọi consumer phải idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</div></div></div>
</div>

<p><strong>Hai chi tiết sống còn về compaction và đổi khoá chính:</strong> thứ nhất, topic do Debezium tự tạo mặc định kế thừa <code>cleanup.policy=delete</code> của broker — khi đó Tombstone gần như vô tác dụng với compaction! Để Tombstone thật sự dọn sạch key đã xoá, bạn phải <strong>tạo sẵn topic</strong> với <code>cleanup.policy=compact</code> (hoặc <code>compact,delete</code>) hoặc cấu hình <code>topic.creation.default.cleanup.policy=compact</code> (hay quy tắc nhóm <code>topic.creation.&lt;nhóm&gt;.*</code>) trong JSON connector, đồng thời nhớ rằng compaction chỉ xoá hẳn key sau thời hạn <code>delete.retention.ms</code> để consumer đi chậm vẫn kịp đọc thấy lệnh xoá. Thứ hai, nếu một câu <code>UPDATE</code> <strong>thay đổi chính cột khoá chính (PK)</strong> của dòng, Kafka message key đổi (thậm chí sang partition khác), nên Debezium không thể phát một <code>op="u"</code> đơn lẻ mà phát <strong>3 bản ghi</strong>: một <code>op="d"</code> mang <em>PK cũ</em>, một Tombstone (<code>value=null</code>) mang <em>PK cũ</em>, rồi một <code>op="c"</code> mang <em>PK mới</em>.</p>

<p><strong>Muốn thêm một bảng mới sau này mà không tắt connector hay chụp lại 500 GB dữ liệu cũ?</strong> Debezium hỗ trợ <strong>Incremental Snapshot (chụp tăng dần không dừng)</strong> qua bảng tín hiệu cấu hình ở <code>signal.data.collection</code> (vd <code>public.debezium_signal</code>). Khi <code>publication.autocreate.mode=disabled</code>, bạn phải: (1) đưa cả bảng mới lẫn bảng tín hiệu vào Publication bằng <code>ALTER PUBLICATION ... ADD TABLE</code>, (2) cấp quyền <code>SELECT</code> và cập nhật <code>table.include.list</code> + <code>signal.data.collection</code> trong cấu hình connector, rồi (3) chèn 1 dòng vào bảng tín hiệu có cấu trúc <code>(id, type, data)</code> với <code>data</code> liệt kê <code>data-collections</code>:</p>

<pre><code class="language-sql">CREATE TABLE IF NOT EXISTS public.debezium_signal (id VARCHAR(42) PRIMARY KEY, type VARCHAR(32) NOT NULL, data VARCHAR(2048));
ALTER PUBLICATION labflow_cdc_pub ADD TABLE public.equipment_loans, public.debezium_signal;
INSERT INTO public.debezium_signal (id, type, data) VALUES ('snap-loans-01', 'execute-snapshot', '{"data-collections": ["public.equipment_loans"]}');</code></pre>
<p><strong>Không muốn Sink hoặc Consumer phía sau phải bóc vỏ <code>before/after/source</code> lồng nhiều tầng?</strong> Gắn SMT có sẵn của Debezium là <strong><code>io.debezium.transforms.ExtractNewRecordState</code></strong> (bóc phẳng phong bì). Nó rút gọn trường <code>after</code> ra ngoài cùng, tuỳ chọn đính kèm metadata <code>__op</code>, <code>__source_lsn</code>, <code>__deleted</code>, và cho bạn chỉnh <code>delete.handling.mode</code> (<code>drop</code>, <code>rewrite</code> hoặc <code>none</code>) cùng <code>drop.tombstones</code>.</p>

<h4>Demo 2 (mô phỏng Node.js chạy thật): Snapshot &rarr; WAL &rarr; Tombstone &rarr; Sập phát lại &rarr; <code>ExtractNewRecordState</code></h4>
<p>Do máy soạn không cài broker Kafka/Debezium thật, đoạn mô phỏng thuần Node.js dưới đây (soạn riêng cho bài; bạn có thể chép phần lõi vào một tệp <code>.mjs</code> hoặc thử Tombstone thật trên cụm Kafka Docker Compose ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>) tái hiện đường đi của Debezium trên bảng <code>lab_bookings</code>: snapshot ban đầu (<code>op="r"</code>), streaming WAL (<code>c</code>/<code>u</code>/<code>d</code>), chia 4 partition theo khoá chính, dọn nén compaction khi bật/tắt <code>tombstones.on.delete</code>, kịch bản sập trước lúc báo <code>confirmed_flush_lsn</code>, và bóc vỏ SMT:</p>

<pre><code class="language-bash">node chay/kafka-7-2-cdc-debezium/02-mo-phong-debezium-envelope-va-snapshot.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/kafka-7-2-cdc-debezium/02-mo-phong-debezium-envelope-va-snapshot.mjs</span>
for (const ev of batch) {
  const id = (ev.after ?? ev.before).id;
  publish({ id }, makeEnvelope({ ...ev, snapshot: 'false' }));
  if (ev.op === 'd' &amp;&amp; tombstonesOnDelete) {
    publish({ id }, null); <span class="tok-comment">// Bản ghi Tombstone cho log compaction</span>
  }
}
if (attempt === 1 &amp;&amp; simulateCrash) {
  <span class="tok-comment">// Sập ngay sau khi ghi vào Kafka, TRƯỚC khi báo confirmed_flush_lsn về PostgreSQL</span>
  continue;
}
confirmedFlushLsn = batch.length ? batch[batch.length - 1].lsn : confirmedFlushLsn;</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Debezium PostgreSQL: Snapshot -&gt; WAL -&gt; Envelope -&gt; Tombstone -&gt; Replay
Moi truong do: darwin arm64, Node v22.23.3 | partitions=4

=== Kich ban A (CHUAN): tombstones.on.delete=true + khong sap ===
  P1@off=0 | key={"id":101} | op=r snapshot=true lsn=1000 before=null after=CONFIRMED
  P1@off=1 | key={"id":102} | op=r snapshot=last lsn=1000 before=null after=PENDING
  P1@off=2 | key={"id":101} | op=u snapshot=false lsn=1080 before=CONFIRMED after=COMPLETED
  P1@off=3 | key={"id":102} | op=d snapshot=false lsn=1120 before=PENDING after=null
  P1@off=4 | key={"id":102} | TOMBSTONE (value=null)
  P2@off=0 | key={"id":103} | op=c snapshot=false lsn=1040 before=null after=PENDING
  Ket qua A: tongBanGhi=6 | id=101 nam o partition=[1] | compactedKeys={"id":101}, {"id":103} | ghostKey102=false

=== Kich ban B (SAI): tombstones.on.delete=false (tat tombstone tren compacted topic) ===
  Ket qua B: tongBanGhi=5 | compactedKeys={"id":101}, {"id":102}, {"id":103} | ghostKey102=true (key da xoa van con nam trong topic!)

=== Kich ban C (SAP GIUA CHUNG): sap truoc khi commit confirmed_flush_lsn ===
  Ket qua C: replayedFromWAL=3 | confirmed_flush_lsn=1120
  Consumer ngay tho (khong chong trung) : da xu ly=8 luot (bi lap 3 su kien!)
  Consumer idempotent (chong trung LSN) : ap dung=5 | bo qua trung=3 | searchIndex=[101:COMPLETED, 103:PENDING]

=== Mau SMT ExtractNewRecordState (boc vo envelope cho Sink/Consumer phang) ===
  Truoc SMT (co before/after/source): 334 bytes
  Sau SMT (phang + metadata)        : 126 bytes -&gt; {"id":101,"room_code":"LAB-A101","student_id":"SV-01","status":"COMPLETED","__op":"u","__source_lsn":1080,"__deleted":"false"}</div>

<p>Nhìn kỹ ba kết quả đo được (lưu ý: mô phỏng dùng SHA-256 chia lấy dư cho 4 thay vì murmur2 của client Java nên đừng nhớ số partition cụ thể, chỉ nhớ bất biến: <em>cùng khoá chính &rArr; cùng partition</em> khi số partition không đổi):</p>
<ul>
  <li><strong>Kịch bản A (chuẩn):</strong> mọi sự kiện của <code>id=101</code> (<code>op=r</code> rồi <code>op=u</code>) đều rơi vào đúng một partition, và bản ghi Tombstone ở offset 4 giúp log compaction xoá hẳn <code>id=102</code> (<code>ghostKey102=false</code>).</li>
  <li><strong>Kịch bản B (tắt tombstone):</strong> <code>{"id":102}</code> kẹt lại vĩnh viễn trong topic compacted (<code>ghostKey102=true</code>) — dịch vụ mới khởi tạo lại từ offset 0 vẫn phải đọc lại xác chết <code>op=d</code> chiếm đĩa mãi mãi.</li>
  <li><strong>Kịch bản C (sập giữa chừng):</strong> sập trước lúc báo <code>confirmed_flush_lsn</code> làm Debezium phát lại <code>3</code> sự kiện WAL: consumer ngây thơ chạy tới <code>8</code> lượt (trùng 3 lần!), còn consumer idempotent khử trùng theo <code>(source.lsn, key, op)</code> bỏ qua sạch 3 bản trùng và chốt đúng <code>searchIndex=[101:COMPLETED, 103:PENDING]</code>. Đồng thời SMT <code>ExtractNewRecordState</code> nén kích thước bản ghi mẫu từ <code>334 byte</code> xuống còn <code>126 byte</code>.</li>
</ul>

<h3>4. Sống sót trên production với PostgreSQL: bẫy Heartbeat trên bảng im ắng và cầu chì <code>max_slot_wal_keep_size</code></h3>
<p>Ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2</a>, bạn đã biết một replication slot bị bỏ quên sẽ giữ WAL làm đầy đĩa. Nhưng với Debezium CDC còn một <strong>cái bẫy phình WAL tinh vi hơn nhiều</strong> — xảy ra ngay cả khi connector Debezium của bạn <em>đang chạy khoẻ re</em>:</p>
<p>Hãy tưởng tượng cụm PostgreSQL có một CSDL hoặc bảng ít ghi đang được Debezium theo dõi (vd <code>lab_bookings</code> cuối tuần có 0 lượt ghi), nằm chung với tải ghi rất lớn ở nơi khác trên <strong>cùng cụm PostgreSQL</strong> — cụ thể là ở <strong>một CSDL khác cùng cụm</strong> (trường hợp chính mà tài liệu Debezium nêu ra, vì cả cụm PostgreSQL dùng chung một thư mục <code>pg_wal/</code> trong khi logical decoding chỉ nhận WAL của riêng CSDL nó kết nối) hoặc ở <strong>các bảng không theo dõi trong cùng CSDL</strong> (vd <code>iot_raw_logs</code>). Mọi lệnh ghi đó đều đẩy <code>pg_current_wal_lsn()</code> chạy vùn vụt và đẻ thêm các segment 16 MB trong <code>pg_wal/</code>. Trong khi đó Publication lọc bỏ chúng (trên PostgreSQL &le;14, <code>pgoutput</code> chỉ trả cặp <code>[B,C]</code> rỗng; từ <strong>PostgreSQL 15 trở đi</strong>, <code>pgoutput</code> bỏ qua hẳn giao dịch rỗng và trả về 0 dòng). Nếu không có sự kiện được xuất bản nào lên Kafka và không có đợt commit offset đẩy LSN mới về PostgreSQL (lưu ý tham số <code>offset.flush.interval.ms</code> của Kafka Connect worker mặc định là <strong>60 giây</strong> — nó quyết định cả cửa sổ phát lại <em>at-least-once</em> lẫn tốc độ gửi xác nhận LSN về PostgreSQL), <strong><code>restart_lsn</code> đứng im còn <code>pg_wal/</code> phình ra từng segment!</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Nguyên nhân</span><span class="lz-t">CSDL/bảng theo dõi im ắng</span><span class="lz-d">CSDL khác (hoặc bảng không theo dõi) trên cùng cụm ghi WAL mạnh; không có sự kiện mới hoặc đợt ack LSN ⇒ <code>restart_lsn</code> đứng im.</span></div>
  <div class="lz-step"><span class="lz-k">2. Lớp chắn 1</span><span class="lz-t"><code>heartbeat.action.query</code></span><span class="lz-d">Mỗi <code>heartbeat.interval.ms</code> (vd 30 giây), Debezium cập nhật 1 dòng trong bảng <code>debezium_heartbeat</code> thuộc Publication của CSDL theo dõi, tạo sự kiện thật để <code>confirmed_flush_lsn</code> và <code>restart_lsn</code> trượt theo WAL mới nhất.</span></div>
  <div class="lz-step"><span class="lz-k">3. Lớp chắn 2</span><span class="lz-t"><code>max_slot_wal_keep_size</code></span><span class="lz-d">Trần cứng ở PostgreSQL (có từ PG 13; <strong>mặc định là <code>-1</code> = không giới hạn, tức mặc định KHÔNG có cầu chì!</strong>). Đặt vd <code>2GB</code>–<code>10GB</code> để cắt slot kẹt sang <code>wal_status='lost'</code> trước khi đầy đĩa.</span></div>
  <div class="lz-step"><span class="lz-k">4. Lớp chắn 3</span><span class="lz-t">Giám sát &amp; cảnh báo</span><span class="lz-d">Cảnh báo trên <code>pg_replication_slots</code> ngay khi <code>active = false</code> hoặc <code>pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)</code> vượt ngưỡng (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</span></div>
</div>

<p><strong>Hai điểm vận hành PostgreSQL của Lớp chắn 2 cực kỳ hay gặp trong sự cố và phỏng vấn:</strong> thứ nhất, <code>max_slot_wal_keep_size</code> (có từ PostgreSQL 13) mặc định là <code>-1</code> (không giới hạn), nghĩa là nếu bạn không chủ động cấu hình thì PostgreSQL <em>không hề có cầu chì đĩa</em>. Thứ hai, trên <strong>PostgreSQL &lt; 17</strong>, logical replication slot chỉ tồn tại trên máy chính (primary) và <em>không</em> tự đồng bộ sang bản sao streaming (standby) — khi failover chuyển sang replica, slot của Debezium biến mất buộc phải tạo lại slot và snapshot lại từ đầu (từ <strong>PostgreSQL 17</strong>, tính năng failover slot / <code>sync_replication_slots</code> cùng cờ <code>failover=true</code> mới cho phép đồng bộ logical slot sang standby).</p>

<h4>Demo 3 (chạy THẬT trên PostgreSQL 14.19; tự chạy lại bằng Docker <code>postgres:17</code> + <code>psql</code>): mô phỏng slot chưa ack, kéo slot bằng heartbeat thủ công và xem <code>max_slot_wal_keep_size</code> cứu đĩa</h4>
<p>Output dưới đây ghi từ PostgreSQL 14.19 trên máy soạn với <code>max_slot_wal_keep_size=32MB</code>. Lưu ý rõ hai chi tiết phương pháp: (1) Bước 2 dùng bảng <code>iot_raw_logs</code> trong <em>cùng một CSDL</em> và gọi <code>pg_logical_slot_peek_binary_changes</code> (cố tình <em>không</em> xác nhận tiêu thụ) để <strong>mô phỏng</strong> trạng thái slot chưa ack LSN mới — đây là minh hoạ cách PostgreSQL giữ WAL khi slot chưa trượt, chứ không chạy tiến trình Debezium thật; và (2) Bước 2 chỉ chèn 3.000 dòng (vài MB) rồi gọi <code>pg_switch_wal()</code> để ép đóng segment WAL ngay. Trên <strong>PostgreSQL 14</strong> (&le;14), Bước 2 trả cặp <code>[B,C]</code> rỗng; nếu bạn chạy lại bằng <strong>Docker <code>postgres:17</code></strong> (PG 15+), <code>pgoutput</code> bỏ qua hẳn giao dịch rỗng nên Bước 2 trả về <code>0</code> dòng (rỗng) — còn toàn bộ cơ chế giữ WAL, trượt slot bằng heartbeat và <code>wal_status=lost</code> vẫn diễn ra y hệt:</p>

<pre><code class="language-bash">docker run --rm --name pg-slot-lab -e POSTGRES_PASSWORD=postgres -p 127.0.0.1:5433:5432 postgres:17 -c wal_level=logical -c max_replication_slots=4 -c max_wal_senders=4 -c max_slot_wal_keep_size=32MB -c wal_keep_size=0
docker exec -it pg-slot-lab psql -U postgres</code></pre>

<pre><code class="language-sql"><span class="tok-comment">-- Tạo bảng, Publication và 2 slot pgoutput (prod so với staging bị bỏ rơi)</span>
CREATE TABLE lab_bookings (id INT PRIMARY KEY, status TEXT NOT NULL);
CREATE TABLE debezium_heartbeat (id INT PRIMARY KEY, updated_at TIMESTAMPTZ NOT NULL);
CREATE TABLE iot_raw_logs (id SERIAL PRIMARY KEY, payload TEXT NOT NULL);
CREATE PUBLICATION labflow_cdc_pub FOR TABLE lab_bookings, debezium_heartbeat;
SELECT pg_create_logical_replication_slot('debezium_prod_slot', 'pgoutput');
SELECT pg_create_logical_replication_slot('abandoned_staging_slot', 'pgoutput');

<span class="tok-comment">-- Bước 2: lab_bookings im ắng; iot_raw_logs chèn 3000 dòng + ép đóng segment bằng pg_switch_wal()</span>
INSERT INTO iot_raw_logs (payload) SELECT repeat('sensor-frame-1-', 30) FROM generate_series(1, 3000);
SELECT pg_switch_wal();
CHECKPOINT;
<span class="tok-comment">-- Gọi peek để mô phỏng chưa ack (PG &lt;=14 ra [B,C] rỗng; PG 15+/17 bỏ qua giao dịch rỗng -&gt; 0 dòng!)</span>
SELECT count(*) FROM pg_logical_slot_peek_binary_changes('debezium_prod_slot', NULL, NULL, 'proto_version', '1', 'publication_names', 'labflow_cdc_pub');
SELECT slot_name, wal_status, restart_lsn, confirmed_flush_lsn FROM pg_replication_slots;

<span class="tok-comment">-- Bước 3: chạy tay câu INSERT heartbeat + get_binary_changes để trượt slot prod</span>
INSERT INTO debezium_heartbeat (id, updated_at) VALUES (1, now()) ON CONFLICT (id) DO UPDATE SET updated_at = EXCLUDED.updated_at;
SELECT count(*) FROM pg_logical_slot_get_binary_changes('debezium_prod_slot', NULL, NULL, 'proto_version', '1', 'publication_names', 'labflow_cdc_pub');
CHECKPOINT;

<span class="tok-comment">-- Bước 4: lặp thêm 3 lần đổi WAL + heartbeat cho prod vượt 32MB -&gt; staging chuyển wal_status='lost'!</span></code></pre>

<div class="out">[PostgreSQL THẬT] server_version=14.19 (Homebrew) | max_slot_wal_keep_size=32MB | Node v22.23.3

=== Buoc 1: Trang thai ban dau (ca 2 slot vua khoi tao) ===
  prod    : debezium_prod_slot | wal_status=reserved | restart_lsn=0/176F1C0 | confirmed_flush_lsn=0/176F350 | retained_mb=0.00
  staging : abandoned_staging_slot | wal_status=reserved | restart_lsn=0/176F1C0 | confirmed_flush_lsn=0/176F1F8 | retained_mb=0.00
  pg_wal/ : 1 segment (16.0 MB)

=== Buoc 2: lab_bookings im ang, iot_raw_logs ghi 3000 dong + pg_switch_wal() chuyen segment ===
  pgoutput tren PG 14 (peek mo phong chua ack): [B,C] (chi B=BEGIN, C=COMMIT rong -&gt; 0 ban ghi du lieu!)
  prod (chua truot LSN)   : debezium_prod_slot | wal_status=reserved | restart_lsn=0/176F350 | confirmed_flush_lsn=0/176F350 | retained_mb=8.57
  staging (bi bo roi)     : abandoned_staging_slot | wal_status=reserved | restart_lsn=0/176F1C0 | confirmed_flush_lsn=0/176F1F8 | retained_mb=8.57
  pg_wal/                 : 2 segment (32.0 MB)

=== Buoc 3: Chay tay cau INSERT heartbeat vao debezium_heartbeat + get_binary_changes (ack LSN) ===
  Cac goi pgoutput (co heartbeat)   : [B,C,B,R,I,C] (co R=RELATION, I=INSERT -&gt; truot LSN!)
  prod (da truot sat WAL) : debezium_prod_slot | wal_status=reserved | restart_lsn=0/2000028 | confirmed_flush_lsn=0/2000220 | retained_mb=0.00
  staging (van bi bo roi) : abandoned_staging_slot | wal_status=reserved | restart_lsn=0/176F1C0 | confirmed_flush_lsn=0/176F1F8 | retained_mb=8.57
  pg_wal/ (staging giu)   : 2 segment (32.0 MB)

=== Buoc 4: Them 3 segment WAL vuot max_slot_wal_keep_size=32MB ===
  prod (co heartbeat)     : debezium_prod_slot | wal_status=reserved | restart_lsn=0/4000160 | confirmed_flush_lsn=0/5000188 | retained_mb=16.00
  staging (vuot nguong!)  : abandoned_staging_slot | wal_status=lost | restart_lsn=null | confirmed_flush_lsn=0/176F1F8 | retained_mb=null
  pg_wal/ sau tu cuu dia  : 4 segment (64.0 MB)
  Thu doc lai slot lost   : psql lỗi: ERROR:  can no longer get changes from replication slot "abandoned_staging_slot"</div>

<p>Hãy đọc kỹ diễn biến từ Bước 2 tới Bước 4 trên PostgreSQL 14.19 thật:</p>
<ul>
  <li>Ở <strong>Bước 2</strong>, <code>iot_raw_logs</code> chèn 3.000 dòng (vài MB) rồi <code>pg_switch_wal()</code> ép đóng sang segment WAL mới; trên PostgreSQL 14, <code>pgoutput</code> chỉ trả đúng <code>[B,C]</code> (BEGIN/COMMIT rỗng — lưu ý trên PostgreSQL 15+/17 sẽ trả về 0 dòng), và lệnh <code>peek</code> mô phỏng trạng thái chưa ack khiến <code>debezium_prod_slot</code> giữ <code>8,57 MB</code> WAL.</li>
  <li>Ở <strong>Bước 3</strong>, chạy tay câu <code>INSERT ... ON CONFLICT DO UPDATE</code> vào <code>debezium_heartbeat</code> lập tức tạo luồng <code>[B,C,B,R,I,C]</code> (Relation + Insert), và tiêu thụ bằng <code>get_binary_changes</code> giúp <code>debezium_prod_slot</code> trượt ngay lên <code>confirmed_flush_lsn=0/2000220</code> với <strong><code>retained_mb=0.00</code></strong>!</li>
  <li>Ở <strong>Bước 4</strong>, khi WAL vượt quá trần <code>max_slot_wal_keep_size=32MB</code>, slot <code>debezium_prod_slot</code> được heartbeat bảo vệ vẫn sống tốt (<code>wal_status=reserved</code>), còn slot <code>abandoned_staging_slot</code> bị bỏ quên lập tức bị PostgreSQL hy sinh (<code>wal_status=lost</code>, <code>restart_lsn=null</code>) để cứu đĩa. Đổi lại, đọc lại slot đã <code>lost</code> sẽ ném lỗi <code>ERROR: can no longer get changes from replication slot</code> — người vận hành phải xoá/tạo lại slot và snapshot lại, một cái giá rất đáng để không bao giờ làm chết cả cụm PostgreSQL chính vì đầy đĩa!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên <code>heartbeat.action.query</code> trên cụm PostgreSQL nhiều CSDL hoặc ít ghi.</strong> Theo tài liệu chính thức của Debezium PostgreSQL, <code>heartbeat.interval.ms</code> đơn lẻ chỉ phát tin nhịp tim định kỳ sang topic nhịp tim của Kafka; khi CSDL đang theo dõi im ắng hoàn toàn trong khi <strong>một CSDL khác nằm chung cụm PostgreSQL</strong> ghi WAL ồ ạt, logical decoding không nhận được sự kiện WAL nào của CSDL đang theo dõi nên <code>restart_lsn</code> phía PostgreSQL có thể không trượt lên được (lưu ý: Demo 3 ở trên dùng bảng khác trong <em>cùng một CSDL</em> và chạy tay câu <code>INSERT</code> + <code>peek</code>/<code>get</code> để minh hoạ cơ chế trượt slot, không chạy Debezium thật để kiểm hành vi riêng của <code>heartbeat.interval.ms</code>). Trên production, nên cấu hình <strong>cả hai</strong>: <code>heartbeat.interval.ms</code> kèm <code>heartbeat.action.query</code> ghi vào bảng <code>debezium_heartbeat</code> 1 dòng thuộc Publication của CSDL đang theo dõi, cùng cầu chì <code>max_slot_wal_keep_size</code> trên PostgreSQL.</p></div>

<h3>5. Cấu hình chuẩn production: SQL cấp quyền tối thiểu, JSON Debezium và Consumer Node.js + Spring Boot</h3>
<p>Bốn đoạn mã dưới đây là mẫu chuẩn để bạn đem chạy trên cụm Docker Compose + Kafka Connect + Debezium (<em>các đoạn này không chạy trong bài vì máy soạn không có broker Kafka/Debezium — bạn dựng cụm từ <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a>; mọi hành vi nền tảng về giải mã WAL, phong bì, tombstone và slot đã được chạy kiểm chứng ở Demo 1–3 phía trên</em>).</p>

<h4>Bước A — Điều kiện máy chủ, <code>pg_hba.conf</code> và dựng role PostgreSQL tối thiểu quyền (tuyệt đối không cấp <code>SUPERUSER</code>!)</h4>
<pre><code class="language-sql"><span class="tok-comment">-- 0a. Tham số bắt buộc ở mức máy chủ (đổi 3 dòng đầu PHẢI khởi động lại PostgreSQL!)</span>
<span class="tok-keyword">ALTER SYSTEM SET</span> wal_level = <span class="tok-string">'logical'</span>;
<span class="tok-keyword">ALTER SYSTEM SET</span> max_replication_slots = 4;
<span class="tok-keyword">ALTER SYSTEM SET</span> max_wal_senders = 4;
<span class="tok-keyword">ALTER SYSTEM SET</span> max_slot_wal_keep_size = <span class="tok-string">'4GB'</span>; <span class="tok-comment">-- cầu chì cứng (mặc định -1 = không giới hạn!)</span>
<span class="tok-comment">-- Khởi động lại PostgreSQL, rồi thêm dòng quyền replication vào pg_hba.conf (thiếu là gặp ngay lỗi</span>
<span class="tok-comment">-- kinh điển "no pg_hba.conf entry for replication connection") và chạy SELECT pg_reload_conf();</span>
<span class="tok-comment">--   hostssl replication debezium_cdc 10.0.0.0/16 scram-sha-256</span>
<span class="tok-comment">--   hostssl labflow     debezium_cdc 10.0.0.0/16 scram-sha-256</span>

<span class="tok-comment">-- 1. Role riêng tối thiểu quyền: chỉ LOGIN + REPLICATION + SELECT trên đúng bảng cần theo dõi</span>
<span class="tok-keyword">CREATE ROLE</span> debezium_cdc <span class="tok-keyword">WITH LOGIN REPLICATION PASSWORD</span> <span class="tok-string">'replace-with-strong-secret'</span>;
<span class="tok-keyword">GRANT USAGE ON SCHEMA</span> public <span class="tok-keyword">TO</span> debezium_cdc;
<span class="tok-keyword">GRANT SELECT ON TABLE</span> public.lab_bookings, public.debezium_heartbeat <span class="tok-keyword">TO</span> debezium_cdc;
<span class="tok-keyword">GRANT INSERT, UPDATE ON TABLE</span> public.debezium_heartbeat <span class="tok-keyword">TO</span> debezium_cdc;

<span class="tok-comment">-- 2. Chỉ bật REPLICA IDENTITY FULL ở những bảng consumer thật sự cần trọn dòng "before"</span>
<span class="tok-keyword">ALTER TABLE</span> public.lab_bookings <span class="tok-keyword">REPLICA IDENTITY FULL</span>;

<span class="tok-comment">-- 3. Tạo sẵn Publication tường minh để Debezium không cần bất kỳ quyền DDL nào</span>
<span class="tok-keyword">CREATE PUBLICATION</span> labflow_cdc_pub <span class="tok-keyword">FOR TABLE</span> public.lab_bookings, public.debezium_heartbeat;</code></pre>

<h4>Bước B — Tệp JSON đăng ký Debezium 2.x+ PostgreSQL Source Connector (gửi tới REST API cổng 8083 của Kafka Connect)</h4>
<p>Để ý cấu hình Debezium 2.x+ này (dùng <code>topic.prefix</code>) nối thẳng với <code>FileConfigProvider</code> (<code>&#36;{file:...}</code>) bạn đã học ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a> để mật khẩu CSDL không bao giờ nằm trần trong topic <code>connect-configs</code>, và loại cột có thật <code>note</code> của bảng <code>lab_bookings</code> để minh hoạ việc lọc cột nội bộ:</p>
<pre><code class="language-json">{
  "name": "labflow-pg-cdc-source",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "tasks.max": "1",
    "database.hostname": "postgres",
    "database.port": "5432",
    "database.user": "debezium_cdc",
    "database.password": "&#36;{file:/etc/kafka-connect/secrets.properties:pg.cdc.password}",
    "database.dbname": "labflow",
    "topic.prefix": "labflow",
    "plugin.name": "pgoutput",
    "slot.name": "debezium_labflow_slot",
    "publication.name": "labflow_cdc_pub",
    "publication.autocreate.mode": "disabled",
    "table.include.list": "public.lab_bookings,public.debezium_heartbeat",
    "column.exclude.list": "public.lab_bookings.note",
    "snapshot.mode": "initial",
    "tombstones.on.delete": "true",
    "skipped.operations": "t",
    "topic.creation.default.replication.factor": "3",
    "topic.creation.default.partitions": "4",
    "topic.creation.default.cleanup.policy": "compact",
    "decimal.handling.mode": "string",
    "heartbeat.interval.ms": "30000",
    "heartbeat.action.query": "INSERT INTO public.debezium_heartbeat (id, updated_at) VALUES (1, now()) ON CONFLICT (id) DO UPDATE SET updated_at = EXCLUDED.updated_at;",
    "key.converter": "org.apache.kafka.connect.json.JsonConverter",
    "key.converter.schemas.enable": "false",
    "value.converter": "org.apache.kafka.connect.json.JsonConverter",
    "value.converter.schemas.enable": "false"
  }
}</code></pre>

<p>Vì sao nên đặt <code>"decimal.handling.mode": "string"</code>? Mặc định Debezium tuần tự hoá cột tiền tệ <code>NUMERIC</code>/<code>DECIMAL</code> thành chuỗi byte Base64 (chế độ <code>"precise"</code>) khiến consumer JSON đọc ra chuỗi ký tự lạ; đặt <code>"string"</code> giữ trọn độ chính xác thập phân cho cả Node.js lẫn Java mà không dính lỗi làm tròn số thực dấu phẩy động (<a href="/courses/postgresql/learn?lessonSlug=postgresql-2-1-so">PostgreSQL 2.1</a>). Chú ý thêm <code>"topic.creation.default.cleanup.policy": "compact"</code> để Tombstone thật sự dọn key đã xoá, và <code>"skipped.operations": "t"</code> (mặc định của Debezium) bỏ qua sự kiện <code>TRUNCATE</code> trừ khi bạn chủ động muốn xử lý.</p>

<h4>Bước C — Đọc sự kiện Debezium CDC an toàn trong Node.js (KafkaJS) và Java (Spring Boot)</h4>
<p>Mọi consumer đọc topic CDC đều phải tuân thủ 3 nguyên tắc: (1) kiểm tra <code>message.value === null</code> (bản ghi Tombstone!) trước khi <code>JSON.parse</code> — vì Tombstone không mang payload (không có <code>source.lsn</code>), hãy chốt thao tác xoá bằng <code>(partition, offset)</code> tăng đơn điệu của Kafka (hoặc bỏ qua Tombstone nếu <code>op="d"</code> đã xoá có chốt LSN và bạn không khởi tạo lại từ topic compacted); (2) cho phép key bằng <code>null</code> và rẽ nhánh rõ theo <code>op</code> (kể cả <code>"t"</code> cho <code>TRUNCATE</code>, nơi cả <code>key</code> lẫn <code>after</code> đều là <code>null</code>, tránh rơi vào nhánh upsert gây NPE); và (3) chốt chống trùng/ghi đè ngược khi phát lại bằng <code>source.lsn</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>). <em>Lưu ý chọn thư viện Node.js: hãy kiểm tra hoạt động của dự án KafkaJS trên GitHub/npm trước khi chọn; có thể dùng <code>@confluentinc/kafka-javascript</code> (bọc <code>librdkafka</code>, có API tương thích KafkaJS).</em></p>

<pre><code class="language-typescript"><span class="tok-comment">// Node.js (KafkaJS, TypeScript) — consumer đọc topic "labflow.public.lab_bookings"</span>
<span class="tok-comment">// (Không chạy trong bài — cần Kafka + Debezium dựng từ Bài 0.2 &amp; 7.1)</span>
import { Kafka } from 'kafkajs';

interface BookingRow { id: number; room_code: string; student_id: string; status: string; }
interface DebeziumEvent {
  before: BookingRow | null;
  after: BookingRow | null;
  op: 'r' | 'c' | 'u' | 'd' | 't';
  source: { lsn: number; txId: number; ts_ms: number; table: string };
}

const kafka = new Kafka({ clientId: 'labflow-search', brokers: ['localhost:9092'] });
const consumer = kafka.consumer({ groupId: 'labflow-search-indexer' });
await consumer.connect();
await consumer.subscribe({ topic: 'labflow.public.lab_bookings', fromBeginning: true });

await consumer.run({
  eachMessage: async ({ partition, message }) =&gt; {
    const key = message.key ? JSON.parse(message.key.toString('utf8')) : null;
    if (!message.value) {
      <span class="tok-comment">// Tombstone (value === null) không có source.lsn -&gt; chốt bằng Kafka (partition, offset)</span>
      if (key?.id != null) await searchIndex.deleteDocIfNewerOffset(key.id, partition, Number(message.offset));
      return;
    }
    const ev: DebeziumEvent = JSON.parse(message.value.toString('utf8'));
    if (ev.op === 't') {
      <span class="tok-comment">// Sự kiện TRUNCATE có key=null và after=null (chỉ xuất hiện nếu bỏ 't' khỏi skipped.operations)</span>
      return;
    }
    if (ev.op === 'd' &amp;&amp; ev.before) {
      await searchIndex.deleteDocIfOlderLsn(ev.before.id, ev.source.lsn);
      return;
    }
    if ((ev.op === 'r' || ev.op === 'c' || ev.op === 'u') &amp;&amp; ev.after) {
      <span class="tok-comment">// Upsert idempotent có chốt source.lsn để phát lại sau sập không ghi đè lùi trạng thái</span>
      await searchIndex.upsertIfNewerLsn(ev.after, ev.source.lsn);
    }
  },
});</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java (Spring Boot + Spring for Apache Kafka) — xử lý phong bì, op="t", key null &amp; tombstone có chốt</span>
<span class="tok-comment">// (Không chạy trong bài — cần Kafka + Debezium dựng từ Bài 0.2 &amp; 7.1)</span>
@KafkaListener(topics = "labflow.public.lab_bookings", groupId = "labflow-search-indexer")
public void onBookingCdc(
    @Header(name = KafkaHeaders.RECEIVED_KEY, required = false) String rawKey,
    @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
    @Header(KafkaHeaders.OFFSET) long offset,
    @Payload(required = false) String rawValue
) throws Exception {
  if (rawValue == null) {
    <span class="tok-comment">// Tombstone (không có source.lsn): chốt bằng Kafka (partition, offset) tăng đơn điệu</span>
    if (rawKey != null) {
      long bookingId = objectMapper.readTree(rawKey).get("id").asLong();
      searchIndexer.deleteWithOffsetGuard(bookingId, partition, offset);
    }
    return;
  }
  JsonNode env = objectMapper.readTree(rawValue);
  String op = env.path("op").asText();
  if ("t".equals(op)) {
    <span class="tok-comment">// TRUNCATE có key=null và after=null — xử lý riêng hoặc bỏ qua (mặc định skipped.operations=t)</span>
    return;
  }
  if (rawKey == null) {
    return;
  }
  long bookingId = objectMapper.readTree(rawKey).get("id").asLong();
  long lsn = env.path("source").path("lsn").asLong();
  if ("d".equals(op)) {
    searchIndexer.deleteWithLsnGuard(bookingId, lsn);
  } else if (("r".equals(op) || "c".equals(op) || "u".equals(op)) &amp;&amp; env.hasNonNull("after")) {
    searchIndexer.upsertWithLsnGuard(env.get("after"), lsn);
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — phơi trực tiếp bảng PostgreSQL nội bộ làm hợp đồng sự kiện công khai cho đội khác.</strong> Nối Debezium thẳng vào <code>lab_bookings</code> dựng rất nhanh, nhưng vô tình biến mọi tên cột nội bộ thành API công khai! Chỉ cần đội backend chạy một migration Prisma/Flyway đổi tên <code>room_code</code> thành <code>room_id</code> hoặc tách một bảng thành hai, mọi microservice phía sau đọc <code>labflow.public.lab_bookings</code> lập tức gãy. Nguyên tắc thực chiến: CDC trực tiếp từ bảng gốc rất hợp cho <strong>bản chiếu nội bộ của chính dịch vụ</strong> (đồng bộ tìm kiếm, cache Redis, tầng bronze của kho dữ liệu), còn với <strong>sự kiện miền gửi cho các đội/dịch vụ khác</strong> thì hãy tách hợp đồng bằng <strong>mẫu Transactional Outbox + Debezium Outbox Event Router</strong> — học kỹ ngay ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>!</p></div>

<h3>6. "Nếu… thì sao", bài học thực tế từ Cloudflare &amp; <code>cuongthai.com</code>, và góc kẻ xấu</h3>
<h4>Bốn câu hỏi "Nếu… thì sao" để kiểm tra độ chắc tay</h4>
<ol>
  <li><strong>Nếu Debezium sập ngay sau khi đẩy một lô sự kiện lên Kafka nhưng trước lúc trượt <code>confirmed_flush_lsn</code> thì sao?</strong> Khi sống lại, Debezium đọc tiếp từ offset cuối trong <code>connect-offsets</code> và phát lại các bản ghi WAL đó — giao nhận theo mức <strong>at-least-once (ít nhất một lần)</strong> (đã thấy ở Demo 2 Kịch bản C). Consumer phía sau bắt buộc phải idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>), lý tưởng nhất là chốt theo <code>source.lsn</code> hoặc số phiên bản tăng dần.</li>
  <li><strong>Nếu bảng theo dõi KHÔNG có khoá chính (Primary Key) thì sao?</strong> PostgreSQL sẽ từ chối chạy <code>UPDATE</code> hoặc <code>DELETE</code> trên bảng nằm trong Publication trừ khi bạn bật <code>REPLICA IDENTITY FULL</code>; kể cả khi bật, Kafka message key vẫn là <code>null</code> khiến sự kiện của cùng một dòng văng rải rác sang nhiều partition khác nhau, phá vỡ hoàn toàn thứ tự. Luôn đặt khoá chính rõ ràng cho mọi bảng chạy CDC (<a href="/courses/postgresql/learn?lessonSlug=postgresql-3-1-khoa-chinh">PostgreSQL 3.1</a>).</li>
  <li><strong>Nếu lập trình viên chạy <code>ALTER TABLE lab_bookings ADD COLUMN ...</code> hoặc <code>RENAME COLUMN ...</code> thì sao?</strong> Thêm cột cho phép <code>NULL</code> thường tương thích ngược nếu consumer bỏ qua trường lạ (và Schema Registry đặt <code>BACKWARD</code>, <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>). Ngược lại, đổi tên hoặc xoá cột làm vỡ ngay consumer phía sau nếu không đi theo quy trình mở rộng–thu hẹp (expand-and-contract) hoặc che chắn bằng Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>).</li>
  <li><strong>Nếu ai đó tạm dừng hoặc xoá connector Debezium trên môi trường staging mà quên xoá replication slot thì sao?</strong> Xoá connector qua REST API mặc định không tự dọn slot trên PostgreSQL — slot không ai đọc sẽ tiếp tục ghim WAL cho tới khi chạm trần <code>max_slot_wal_keep_size</code> (Demo 3 Bước 4) hoặc làm đầy 100% đĩa khiến cả PostgreSQL không commit nổi giao dịch nào!</li>
</ol>

<h4>Bằng chứng thực tế ngoài đời và bài học từ chính <code>cuongthai.com</code></h4>
<p>Trong bài blog kỹ thuật chính thức <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (19/07/2022, <a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">Cloudflare Blog</a>), Cloudflare công bố họ vận hành Kafka trên production từ năm 2014 với 14 cụm (~330 node), xây khung connector ngay trên nền Kafka Connect và giữ kỷ luật schema nghiêm ngặt (mỗi topic trên cụm Messagebus chỉ mang đúng một kiểu thông điệp Protobuf). Bài blog là bằng chứng thực tế rõ ràng cho việc chạy Kafka + Kafka Connect kèm kỷ luật schema ở quy mô lớn. <em>Nhận định riêng của bài (không phải phát biểu của Cloudflare):</em> khi áp kỷ luật tương tự cho Debezium CDC giữa nhiều dịch vụ, việc ghép thêm Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) giúp kiểm soát tương thích để thay đổi cột CSDL không âm thầm làm vỡ consumer phía sau.</p>

<div class="note-ct"><p><strong>Bài học thật từ chính <code>cuongthai.com</code> (và suy luận giả định cho CDC):</strong> ngày <strong>18/08/2026</strong>, một lượt deploy trên chiếc VPS duy nhất của <code>cuongthai.com</code> chết giữa chừng vì <code>no space left on device</code> khi dung lượng trống tụt còn 1,8 GB <strong>khi build Next.js</strong> — và ngày <strong>03/07/2026</strong>, hai quy trình deploy đua nhau khiến API trả lỗi 500 vì schema CSDL đi sau ảnh backend mới. Cả hai sự cố thật này không phải do CDC gây ra, nhưng xét như một <em>kịch bản giả định khi bật CDC</em> trên VPS đĩa gọn, chúng minh hoạ hai rủi ro tương đồng: (1) một logical replication slot không giám sát và không đặt <code>max_slot_wal_keep_size</code> có thể đẩy VPS vào đúng lỗi đầy đĩa <code>ENOSPC</code>; và (2) thay đổi schema thiếu phối hợp sẽ làm gãy dây chuyền các consumer đọc thẳng cột bảng gốc (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4 — Đầy đĩa ENOSPC</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-16-1-prisma-migration">PostgreSQL 16.1 — Prisma và migration</a>).</p></div>

<h4>Góc kẻ xấu (kịch bản giả định — đường ống CDC bị lợi dụng ra sao và cách phòng)</h4>
<div class="callout danger">
  <p><strong>Kịch bản giả định 1 — Cấp quyền <code>SUPERUSER</code> cho Debezium + lộ cổng REST API Connect = hút sạch toàn bộ CSDL:</strong> Giả sử đội dự án cấp quyền <code>SUPERUSER</code> cho user Debezium ("cho nhanh khỏi lằng nhằng phân quyền") và để <code>publication.autocreate.mode=all_tables</code>. Nếu kẻ tấn công chiếm được cổng REST API 8083 của Kafka Connect (<a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a>) hoặc sửa cấu hình connector, chúng chỉ cần thêm <code>public.users</code>, <code>api_keys</code>, <code>password_reset_tokens</code> vào <code>table.include.list</code> — âm thầm hút trọn mọi bảng nhạy cảm trong PostgreSQL ra Kafka mà không hề đi qua log kiểm toán của tầng API! <strong>Cách phòng:</strong> cấp role riêng không phải superuser với đúng quyền <code>REPLICATION</code> + <code>SELECT</code> trên các bảng trong danh sách trắng, tạo sẵn <code>PUBLICATION</code> và khoá cứng <code>publication.autocreate.mode=disabled</code>, loại cột nhạy cảm bằng <code>column.exclude.list</code> / SMT <code>MaskField</code>, đồng thời khoá cổng 8083 và đặt ACL Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</p>
  <p><strong>Kịch bản giả định 2 — Dữ liệu cá nhân "đã xoá" vẫn sống dai trong topic CDC của Kafka:</strong> Người dùng yêu cầu xoá tài khoản khỏi hệ thống; backend chạy <code>DELETE FROM users WHERE id = 42</code> và nghĩ dữ liệu cá nhân (PII) đã biến mất. Thực tế, Debezium vừa đẩy nguyên dòng bị xoá vào trường <code>before</code> (dưới <code>REPLICA IDENTITY FULL</code>), còn các bản ghi <code>op="c"/"u"</code> cũ vẫn nằm trong Kafka cho tới khi hết retention/compaction — làm rò rỉ dữ liệu cá nhân sang mọi hệ thống phân tích phía sau! <strong>Cách phòng:</strong> tuyệt đối không stream các cột PII không cần thiết (<code>column.exclude.list</code>), bật <code>tombstones.on.delete=true</code> trên topic <code>compact</code> kèm <code>delete.retention.ms</code> hợp lý, hoặc mã hoá trường PII theo khoá riêng từng người dùng rồi huỷ khoá khi xoá tài khoản (crypto-shredding).</p>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Tạo sẵn Publication bằng migration + quản lý cấu hình Debezium theo GitOps:</strong> các đội quản lý <code>CREATE PUBLICATION</code> bằng Flyway/Prisma/Liquibase và lưu JSON cấu hình Debezium trong Git (triển khai qua CI/CD hoặc Terraform/Strimzi), luôn khoá <code>publication.autocreate.mode=disabled</code> để Debezium không bao giờ cần quyền chủ bảng hay superuser.</li>
  <li><strong>Bắt buộc dựng 3 lớp phòng thủ trước khi mở slot CDC đầu tiên:</strong> SRE luôn chủ động đặt trần <code>max_slot_wal_keep_size</code> (không bao giờ để mặc định <code>-1</code> không giới hạn), bật <code>heartbeat.interval.ms</code> + <code>heartbeat.action.query</code> trên mọi connector Debezium, chỉnh tham số <code>offset.flush.interval.ms</code> của Kafka Connect worker (mặc định 60 giây — quyết định cả cửa sổ phát lại <em>at-least-once</em> lẫn tốc độ gửi xác nhận LSN về PostgreSQL), và gắn cảnh báo Prometheus/Grafana (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>) ngay trên bảng <code>pg_replication_slots</code> khi <code>active = false</code> hoặc lượng WAL bị giữ tăng bất thường.</li>
  <li><strong>Phân ranh rõ CDC bảng thô với Outbox + dùng Schema Registry:</strong> CDC bảng thô được dùng để nuôi kho dữ liệu (sẽ học kỹ ở <a href="/courses/data-engineering">Data Engineering</a> và <a href="/courses/spark-lakehouse">Spark &amp; Lakehouse</a>) và bộ máy tìm kiếm (<a href="/courses/search-elasticsearch">Search &amp; Elasticsearch</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a>) kèm schema Avro/Protobuf; còn sự kiện nghiệp vụ trao đổi giữa các microservice thì đi qua mẫu Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>).</li>
  <li><strong>Runbook xử lý <code>wal_status = 'lost'</code> và snapshot lại bảng lớn:</strong> đội trực luôn có sẵn quy trình đã thử tập trước để xoá slot hỏng, tạo lại slot và chạy <em>incremental snapshot</em> qua bảng tín hiệu của Debezium, tránh việc chạy snapshot chặn toàn bảng giữa giờ cao điểm.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Vì sao nên dùng Debezium CDC đọc WAL PostgreSQL thay vì cứ 5 giây chạy <code>SELECT ... WHERE updated_at &gt; ?</code>?"</strong><br>
    <em>Câu trả lời mẫu:</em> Quét bảng định kỳ bỏ sót hoàn toàn <code>DELETE</code> cứng, mất các lần cập nhật trung gian giữa hai nhịp quét, dồn tải đọc lên CSDL chính và dễ sót dòng khi lệch giờ hay giao dịch commit trễ. CDC giải mã trực tiếp WAL của PostgreSQL nên bắt trọn mọi <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code> đã commit theo đúng thứ tự mà không tăng tải truy vấn lên bảng nghiệp vụ.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Nếu app chạy <code>INSERT</code> rồi <code>ROLLBACK</code> thì Debezium có đẩy lên Kafka không?" (Không — PostgreSQL logical decoding chỉ xuất các giao dịch đã commit, như đã chứng minh ở Demo 1.)<br>
    <em>Lỗi hay gặp:</em> Trả lời "CDC đọc bảng nhanh hơn nhờ đánh index" — nhầm giữa quét bảng bằng SQL với giải mã WAL.</li>
  <li><strong>Junior — "Vì sao một lệnh <code>DELETE</code> trong Debezium lại tạo ra hai bản ghi trong Kafka, và chuyện gì xảy ra nếu consumer không lường trước bản ghi thứ hai?"</strong><br>
    <em>Câu trả lời mẫu:</em> Bản ghi thứ nhất là sự kiện <code>op="d"</code> (mang dữ liệu <code>before</code>), ngay sau đó là một bản ghi <strong>Tombstone</strong> có cùng khoá chính nhưng <code>value = null</code>. Tombstone báo cho bộ nén log compaction của Kafka xoá hẳn key đó khỏi topic. Nếu consumer gọi thẳng <code>JSON.parse(message.value)</code> mà không kiểm tra <code>null</code>, nó sẽ văng lỗi NullPointerException/TypeError và kẹt partition ngay khi có dòng bị xoá.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Tại sao không đặt <code>tasks.max=4</code> để Debezium đọc WAL PostgreSQL nhanh gấp 4 lần?" (Một logical replication slot PostgreSQL là một dòng WAL tuần tự duy nhất; một Task đọc tuần tự để bảo toàn thứ tự commit.)<br>
    <em>Lỗi hay gặp:</em> Tưởng Tombstone là lỗi gửi trùng rồi tắt <code>tombstones.on.delete</code> trên topic compacted khiến key đã xoá nằm mãi không bao giờ dọn được.</li>
  <li><strong>1–2 năm kinh nghiệm — "Connector Debezium báo trạng thái <code>RUNNING</code>, không có lỗi nào, nhưng thư mục <code>pg_wal/</code> trên PostgreSQL phình thêm 40 GB sau một đêm. Nguyên nhân là gì và xử lý thế nào?"</strong><br>
    <em>Câu trả lời mẫu:</em> Có hai thủ phạm chính: hoặc có một slot cũ/staging bị bỏ quên (<code>active = false</code>), hoặc chính slot đang chạy theo dõi một bảng im ắng trong khi các bảng/CSDL khác trên cùng cụm PostgreSQL ghi WAL ồ ạt. Nếu không cấu hình <code>heartbeat.interval.ms</code> + <code>heartbeat.action.query</code> ghi định kỳ vào bảng heartbeat thuộc Publication, Debezium không có sự kiện mới để commit offset nên <code>confirmed_flush_lsn</code>/<code>restart_lsn</code> không trượt. Xử lý: soi <code>pg_replication_slots</code>, bật <code>heartbeat.action.query</code>, xoá slot thừa và đặt cầu chì <code>max_slot_wal_keep_size</code>.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Khi <code>max_slot_wal_keep_size</code> chuyển slot sang <code>wal_status='lost'</code> thì khôi phục sao để không mất dữ liệu?" (Xoá/tạo lại slot rồi cho Debezium chạy snapshot lại / incremental snapshot — chấp nhận re-snapshot để đổi lấy sự sống còn của CSDL chính.)<br>
    <em>Lỗi hay gặp:</em> Chỉ xem <code>GET /connectors/&lt;name&gt;/status</code> thấy <code>RUNNING</code> rồi kết luận WAL phía PostgreSQL chắc chắn đang được dọn sạch.</li>
  <li><strong>3+ năm kinh nghiệm — "Phân tích đánh đổi giữa <code>REPLICA IDENTITY DEFAULT</code> và <code>FULL</code>, vấn đề cột TOAST, chuyện mất logical slot khi failover HA, và khi nào bạn từ chối CDC bảng thô để chuyển sang mẫu Outbox?"</strong><br>
    <em>Câu trả lời mẫu:</em> <code>DEFAULT</code> giữ WAL gọn nhưng thiếu dữ liệu cũ trên <code>UPDATE</code>/<code>DELETE</code> và sinh chuỗi giữ chỗ <code>__debezium_unavailable_value</code> với cột TOAST không đổi; <code>FULL</code> cho đủ ảnh <code>before</code> và cột TOAST nhưng khuếch đại lượng ghi WAL đáng kể (đo thật tăng 1,63&times; trên bảng rộng ở Demo 1), kéo nặng băng thông nhân bản và sao lưu. Về độ sẵn sàng cao (HA), trên PostgreSQL &lt; 17 logical replication slot <em>không</em> tự đồng bộ sang bản sao vật lý (standby) — khi failover chuyển sang replica, slot mất và phải tạo lại + snapshot lại (từ PostgreSQL 17, failover slot / <code>sync_replication_slots</code> với <code>failover=true</code> mới đồng bộ logical slot sang standby). Ngoài ra, CDC bảng thô trói chặt các dịch vụ ngoài vào lược đồ bảng nội bộ, nên chỉ dùng CDC bảng thô cho bản chiếu nội bộ (tìm kiếm, cache, data lake tầng bronze), còn sự kiện miền gửi sang đội khác thì dùng Transactional Outbox + Debezium <code>OutboxEventRouter</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>).<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Debezium làm sao đảm bảo không sót dòng nào ở đoạn chuyển giao giữa snapshot ban đầu và đọc WAL — và vì sao vẫn phải tự đặt <code>max_slot_wal_keep_size</code>?" (Nó mở logical slot và đọc snapshot trong một giao dịch nhất quán ở đúng mốc LSN đó, rồi bắt đầu đọc WAL tiếp ngay sau LSN ấy; còn <code>max_slot_wal_keep_size</code> từ PG 13 mặc định là <code>-1</code> không giới hạn nên không đặt tay thì vẫn không có cầu chì đĩa.)<br>
    <em>Lỗi hay gặp:</em> Bật bừa <code>REPLICA IDENTITY FULL</code> cho toàn bộ bảng ghi cao, mặc định nghĩ failover sang replica trên PG 14–16 sẽ tự giữ nguyên logical slot, hoặc cho hàng chục microservice khác đọc thẳng vào bảng nội bộ qua CDC.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy thật logical decoding &amp; đo độ phình WAL của <code>REPLICA IDENTITY FULL</code> trên 500 dòng:</strong> bật PostgreSQL 17 bằng lệnh <code>docker run --rm --name pg-cdc-lab -e POSTGRES_PASSWORD=postgres -p 127.0.0.1:5432:5432 postgres:17 -c wal_level=logical -c max_replication_slots=4 -c max_wal_senders=4 -c max_slot_wal_keep_size=32MB</code> rồi mở <code>docker exec -it pg-cdc-lab psql -U postgres</code>. Chạy các câu SQL ở Demo 1 với <code>generate_series(1000, 1499)</code> (500 dòng), so sánh <code>pg_wal_lsn_diff(...)</code> giữa <code>DEFAULT</code> và <code>FULL</code>, đồng thời xác nhận giao dịch <code>ROLLBACK</code> (<code>id=999</code>) ra 0 dòng giải mã.</li>
    <li><strong>Tái hiện <code>max_slot_wal_keep_size</code> và quan sát PG 17 bỏ qua giao dịch rỗng:</strong> trong chính container Docker đó (hoặc bật container mới), chạy chuỗi SQL ở Demo 3 với <code>debezium_prod_slot</code> và <code>abandoned_staging_slot</code>. Xác nhận <code>pg_logical_slot_peek_binary_changes</code> ở Bước 2 trả về <code>0</code> dòng trên PostgreSQL 17 (khác với <code>[B,C]</code> trên PG 14), rồi lặp 4 vòng chèn <code>iot_raw_logs</code> + <code>pg_switch_wal()</code> + upsert <code>debezium_heartbeat</code> + <code>get_binary_changes</code> cho <code>prod</code> + <code>CHECKPOINT</code> cho tới khi <code>abandoned_staging_slot</code> chuyển sang <code>wal_status='lost'</code> còn <code>debezium_prod_slot</code> vẫn giữ <code>reserved</code>.</li>
    <li><strong>Kiểm chứng Tombstone compaction và an toàn consumer:</strong> trên cụm Kafka Docker Compose dựng từ <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> (hoặc viết một script Node.js ngắn theo lõi Demo 2), xác nhận topic cần đặt <code>cleanup.policy=compact</code> để Tombstone (<code>value=null</code>) dọn key đã xoá, và kiểm tra handler của bạn xử lý mượt <code>value === null</code>, <code>op === 't'</code> (<code>key === null</code>) cùng bản ghi phát lại trùng <code>source.lsn</code> mà không ném lỗi.</li>
    <li><strong>Thiết kế cho dự án LabFlow của bạn:</strong> liệt kê 2 bảng trong LabFlow phù hợp chạy CDC Debezium trực tiếp (vd đồng bộ <code>lab_bookings</code> sang tìm kiếm) và 1 bảng/cột nhạy cảm bắt buộc phải loại bỏ qua <code>table.include.list</code> / <code>column.exclude.list</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> trong <code>psql</code> trên <code>postgres:17</code>, Demo 1 cho thấy <code>FULL</code> tốn hơn 1,5&times; WAL của <code>DEFAULT</code> và có 0 dòng giải mã cho <code>id=999</code>, Demo 3 in đồng thời <code>debezium_prod_slot</code> = <code>reserved</code> bên cạnh <code>abandoned_staging_slot</code> = <code>lost</code> (với <code>restart_lsn</code> bằng null), và consumer mẫu xử lý gọn cả Tombstone, <code>op="t"</code> lẫn sự kiện trùng LSN.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Change Data Capture — CDC (bắt thay đổi dữ liệu)</span><span class="v">Kỹ thuật ghi nhận mọi lệnh thêm, sửa, xoá dòng trong CSDL thành dòng sự kiện liên tục mà không cần quét bảng định kỳ.</span></div>
  <div class="kv"><span class="k">Logical Decoding (giải mã WAL logic)</span><span class="v">Cơ chế của PostgreSQL (dưới <code>wal_level=logical</code>) dịch các bản ghi WAL đã commit thành thay đổi ở mức bảng/dòng qua output plugin.</span></div>
  <div class="kv"><span class="k"><code>pgoutput</code> &amp; Publication (trình xuất &amp; danh mục xuất bản)</span><span class="v">Output plugin có sẵn của PostgreSQL (mặc định trong Debezium) và danh sách bảng cho phép (<code>CREATE PUBLICATION</code>) quyết định dữ liệu nào được phát.</span></div>
  <div class="kv"><span class="k">Logical Replication Slot (khe nhân bản logic)</span><span class="v">Con trỏ bền trên PostgreSQL lưu <code>restart_lsn</code> (WAL phải giữ trên đĩa) và <code>confirmed_flush_lsn</code> (mốc LSN Debezium đã xác nhận).</span></div>
  <div class="kv"><span class="k"><code>REPLICA IDENTITY</code> (định danh bản sao dòng)</span><span class="v">Cấu hình theo bảng quyết định WAL chỉ ghi khoá chính (<code>DEFAULT</code>) hay ghi trọn dòng cũ (<code>FULL</code>) khi <code>UPDATE</code>/<code>DELETE</code>.</span></div>
  <div class="kv"><span class="k">Debezium Envelope &amp; <code>op</code> (phong bì sự kiện &amp; mã thao tác)</span><span class="v">Cấu trúc thông điệp CDC chuẩn gồm <code>before</code>, <code>after</code>, metadata <code>source</code> và mã thao tác <code>r</code>/<code>c</code>/<code>u</code>/<code>d</code>.</span></div>
  <div class="kv"><span class="k">Tombstone Record (bản ghi bia mộ)</span><span class="v">Bản ghi Kafka thứ hai phát sau <code>DELETE</code> có cùng key nhưng <code>value = null</code> để log compaction xoá hẳn key khỏi topic.</span></div>
  <div class="kv"><span class="k"><code>heartbeat.action.query</code> &amp; <code>max_slot_wal_keep_size</code></span><span class="v">Hai lớp bảo vệ đĩa WAL: heartbeat kéo slot trượt đều trên bảng im ắng, còn <code>max_slot_wal_keep_size</code> cắt slot kẹt trước khi đầy đĩa.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>CDC đọc từ WAL của PostgreSQL bắt trọn mọi <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code> đã commit theo đúng thứ tự mà không tăng tải quét bảng và không bao giờ lọt giao dịch bị <code>ROLLBACK</code>.</li>
  <li>Giải mã logic trên PostgreSQL vận hành nhờ 5 mảnh ghép: <code>wal_level=logical</code>, <code>REPLICA IDENTITY</code> theo bảng, logical replication slot, plugin có sẵn <code>pgoutput</code> và <code>PUBLICATION</code> tường minh.</li>
  <li><code>REPLICA IDENTITY FULL</code> cấp đủ ảnh <code>before</code> và cột TOAST không đổi, nhưng tăng mạnh dung lượng WAL (đo thật gấp 1,63 lần trên 200 dòng rộng) — chỉ bật có chọn lọc.</li>
  <li>Debezium chạy <code>tasks.max=1</code> mỗi slot PostgreSQL, chia partition theo khoá chính để giữ thứ tự từng dòng, nối mượt snapshot ban đầu (<code>op="r"</code>) với WAL trực tiếp (<code>c</code>/<code>u</code>/<code>d</code>), và đi kèm bản ghi Tombstone (<code>value=null</code>) sau mỗi lệnh xoá cho topic compacted.</li>
  <li>Debezium bảo đảm giao nhận <strong>at-least-once</strong> (sập trước khi commit <code>confirmed_flush_lsn</code> sẽ phát lại), nên mọi consumer đọc CDC phải kiểm tra <code>value === null</code> và khử trùng idempotent theo <code>source.lsn</code>.</li>
  <li>Không bao giờ chạy CDC PostgreSQL trên production nếu thiếu role <code>REPLICATION</code> tối thiểu quyền, <code>publication.autocreate.mode=disabled</code>, <code>heartbeat.action.query</code> và <code>max_slot_wal_keep_size</code> — và khi cần phát sự kiện miền cho đội khác thay vì phơi bảng nội bộ, hãy sang tiếp <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3 — Mẫu outbox với CDC</a>.</li>
</ul>

<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Debezium Connector for PostgreSQL — Tài liệu chính thức</span><span class="lc-sub">Tham chiếu đầy đủ về pgoutput, snapshot, tombstone, heartbeat.action.query, REPLICA IDENTITY và chuỗi giữ chỗ TOAST.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/logicaldecoding.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — Logical Decoding</span><span class="lc-sub">Cơ chế wal_level=logical, logical replication slot, output plugin và các hàm peek/get changes trong PostgreSQL.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/test-decoding.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — Output Plugin test_decoding</span><span class="lc-sub">Tài liệu chính thức về plugin giải mã chữ có sẵn dùng trong Demo 1 để soi tận mắt thay đổi WAL.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/logical-replication.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — Logical Replication &amp; Publications</span><span class="lc-sub">Chi tiết về CREATE PUBLICATION, REPLICA IDENTITY, phân quyền nhân bản và hành vi của max_slot_wal_keep_size.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Tham chiếu Kafka Connect, tombstone trên compacted topic và bảng cấu hình mặc định của broker/client.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Using Apache Kafka to process 1 trillion inter-service messages</span><span class="lc-sub">Bài viết kỹ thuật thật (19/07/2022) về vận hành khung Kafka Connect và kỷ luật schema nghiêm ngặt ở quy mô lớn.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.3 — The outbox pattern with CDC|||7.3 — Mẫu outbox với CDC",
      slug: "kafka-7-3-outbox",
      type: "LESSON",
      isFreePreview: true,
      description: "Kết hợp bảng Transactional Outbox với PostgreSQL WAL và Debezium Outbox Event Router để ghi CSDL và phát sự kiện Kafka không lệch nhau, giữ nguyên thứ tự theo thực thể, cách ly schema nội bộ và dọn bảng outbox an toàn bằng INSERT+DELETE hoặc RANGE partition.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · Kafka Connect and change data capture</span>
<h2>Write to PostgreSQL and publish to Kafka without ever drifting apart — the Transactional Outbox with Debezium CDC</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>, you saw how Debezium turns PostgreSQL's Write-Ahead Log (WAL) directly into Kafka events. Yet streaming raw business tables has a painful catch: every internal column rename breaks other teams' consumers. On the other hand, writing to PostgreSQL and calling <code>producer.send()</code> in application code creates the classic <strong>dual-write bug</strong>. Combining the <strong>Transactional Outbox Pattern</strong> with <strong>Debezium's Outbox Event Router</strong> solves both problems at once: your service commits business rows and a clean domain event inside ONE PostgreSQL transaction, and Debezium reads the WAL to route that event to the right Kafka topic, partition key, and headers — with zero polling queries and zero coupling to internal tables.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4 — Transactional outbox pattern</a> and <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API &amp; System Design 12.5 — Making it scale (outbox &amp; notification queue)</a>: why calling a database and a message broker sequentially (dual write) loses events or emits phantom events on rollback, and how a classic polling relay uses <code>FOR UPDATE SKIP LOCKED</code> (or <code>LISTEN/NOTIFY</code>) to forward outbox rows to RabbitMQ or Redis Streams. For background job idempotency, review <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Queues &amp; Background Jobs 3.1</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">3.2</a>. <strong>This lesson does not repeat polling relays</strong> — it focuses entirely on the Kafka + CDC architecture: reading the outbox from PostgreSQL's WAL via Debezium's <code>OutboxEventRouter</code>, keeping strict per-entity ordering, and managing outbox table growth in production.</p></div>

<p><em>Scope boundary:</em> dedicated lessons on dual writes and Postgres outbox for background job queues in <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> will be covered in <a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">6.1</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">6.2</a>. Here we focus specifically on Kafka + Debezium CDC.</p>

<h3>1. Why CDC Outbox beats both Raw Table CDC and Polling Outbox in Kafka</h3>
<p>Picture an office mailroom. <strong>Raw table CDC</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>) is like pointing a security camera straight at an employee's scratchpad: every tiny edit to an internal column goes out to partner departments, so the day the employee reorganizes their scratchpad, partner departments misread everything. A <strong>polling outbox relay</strong> is better — the employee writes official letters into an outgoing tray, and two clerks check the tray every 500 milliseconds — but the clerks burn energy running empty checks when business is quiet, and when two clerks grab letters simultaneously (<code>SKIP LOCKED</code>), clerk B can mail Letter #2 before clerk A finishes mailing Letter #1! <strong>CDC Outbox</strong> puts the security camera (PostgreSQL WAL + Debezium) ONLY on the official outgoing tray: the employee places a clean, contract-approved letter in the tray inside the exact same transaction as their work, and the camera immediately forwards every committed letter to the right Kafka postal bin in strict commit order.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Single PostgreSQL Transaction</span><span class="lz-d">The API service runs <code>BEGIN</code>, writes to business tables (e.g. <code>lab_equipment_loans</code>) AND inserts a clean domain event into <code>outbox_events</code>, then runs <code>COMMIT</code>. No Kafka client in the API service.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">WAL Logical Decoding</span><span class="lz-d">PostgreSQL writes changes to WAL; even rolled-back transactions are recorded in WAL, but <strong>logical decoding</strong> filters them out and emits ONLY committed transactions (0 events on rollback). A dedicated <code>PUBLICATION</code> exposes ONLY <code>outbox_events</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Debezium OutboxEventRouter</span><span class="lz-d">Kafka Connect reads the outbox <code>INSERT</code>, drops any <code>DELETE</code>/<code>UPDATE</code> noise, routes by <code>aggregatetype</code>, sets Kafka key = <code>aggregateid</code>, unwraps <code>payload</code>, and attaches <code>id</code> + <code>eventType</code> + <code>traceId</code> headers.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Idempotent Kafka Consumers</span><span class="lz-d">Downstream services (billing, notification, analytics) read stable domain topics in strict per-aggregate order and deduplicate at-least-once replays using header <code>id</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Raw Table CDC (Lesson 7.2)</th>
      <th>Polling Outbox Relay</th>
      <th>CDC Outbox + EventRouter (Lesson 7.3)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Event contract stability</strong></td>
      <td>Coupled to internal DB schema; DDL renames break other teams</td>
      <td>Stable — explicit domain payload in <code>outbox_events</code></td>
      <td>Stable — explicit domain payload; internal DDL emits 0 events</td>
    </tr>
    <tr>
      <td><strong>DB read load during idle / peak</strong></td>
      <td>Near zero (sequential WAL tailing)</td>
      <td>Continuous <code>SELECT ... FOR UPDATE</code> polling queries + index scans</td>
      <td>Near zero (sequential WAL tailing, 0 polling queries)</td>
    </tr>
    <tr>
      <td><strong>Per-entity ordering across instances</strong></td>
      <td>Preserved (single WAL reader, keyed by PK)</td>
      <td><strong>Can reorder!</strong> Two relays with <code>SKIP LOCKED</code> can push event #2 before #1</td>
      <td><strong>Strictly preserved per key (while partition count stays unchanged)</strong> (WAL commit order + Kafka key = <code>aggregateid</code>)</td>
    </tr>
    <tr>
      <td><strong>Latency (DB commit → broker)</strong></td>
      <td>Milliseconds (streaming WAL)</td>
      <td>Poll interval (hundreds of ms) unless paired with <code>LISTEN/NOTIFY</code></td>
      <td>Milliseconds (streaming WAL)</td>
    </tr>
    <tr>
      <td><strong>Infrastructure footprint</strong></td>
      <td>Needs Kafka Connect + Debezium</td>
      <td>Smallest — just your app + DB</td>
      <td>Needs Kafka Connect + Debezium (already present in Kafka shops)</td>
    </tr>
    <tr>
      <td><strong>Best fit</strong></td>
      <td>Internal projections (own search index, cache, raw lakehouse)</td>
      <td>Small systems / BullMQ / RabbitMQ without Kafka Connect</td>
      <td>Cross-service domain events in Kafka microservice ecosystems</td>
    </tr>
  </tbody>
</table>

<p>Wait: what about Kafka transactions (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>)? A very common beginner misconception is thinking Kafka transactions can wrap a PostgreSQL write and a Kafka publish together. They <strong>cannot</strong>: Kafka transactions only cover atomic read–process–write <em>inside Kafka itself</em>. Anytime PostgreSQL is the system of record and Kafka is the event backbone, Transactional Outbox is the standard way to eliminate dual writes without slow, fragile two-phase commit (2PC / XA).</p>

<h3>2. Designing the outbox table for Debezium — and proving atomicity + INSERT+DELETE on real PostgreSQL 14</h3>
<p>Unlike a polling outbox (which needs a <code>sent_at</code> column and a partial index <code>WHERE sent_at IS NULL</code>), a CDC outbox never gets updated to "sent" by a relay! Debezium tracks its own progress using the PostgreSQL replication slot's <code>confirmed_flush_lsn</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>). That frees you to design a lean, append-only table whose columns map directly to Debezium's <code>OutboxEventRouter</code> expectations:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">id (UUID PK)</span><span class="lz-v">Unique event identifier generated by the application. Routed into Kafka header <code>id</code> so every consumer can deduplicate replays (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">aggregatetype (TEXT + CHECK)</span><span class="lz-v">Business entity family (e.g. <code>equipment_loan</code>, <code>room_booking</code>). Controls the target Kafka topic via <code>route.topic.replacement</code>. Always guard with a <code>CHECK</code> constraint!</span></div>
  <div class="lz-layer"><span class="lz-k">aggregateid (TEXT)</span><span class="lz-v">Entity ID (e.g. <code>LN-401</code>). Becomes the Kafka record <strong>key</strong> so every event for loan <code>LN-401</code> lands in the same partition in exact commit order (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">type (TEXT)</span><span class="lz-v">Specific past-tense domain event name (e.g. <code>EquipmentLoanApproved</code>, <code>EquipmentLoanReturned</code> — <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Lesson 5.1</a>). Placed into Kafka header <code>eventType</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">payload (JSONB)</span><span class="lz-v">Clean, versioned public contract — never raw internal DB columns, and no unnecessary sensitive PII. Becomes the Kafka record value.</span></div>
  <div class="lz-layer"><span class="lz-k">trace_id &amp; created_at</span><span class="lz-v">Optional metadata columns propagated into Kafka headers via <code>table.fields.additional.placement</code> for end-to-end distributed tracing (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>).</span></div>
</div>

<p>Now comes a counterintuitive PostgreSQL + CDC trick that surprises almost every developer the first time they see it: <strong>because Debezium reads the WAL, NOT the live table rows, your transaction can <code>INSERT</code> a row into <code>outbox_events</code> and immediately <code>DELETE</code> that exact row before <code>COMMIT</code>!</strong> Wait — does PostgreSQL still emit the <code>INSERT</code> to logical decoding even though the row lives for zero milliseconds? Let's prove it live on real PostgreSQL 14.19 (using <code>cong-cu/pg-tam.mjs</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>), alongside two more proofs: (2) a rolled-back transaction emits zero logical-decoding events, and (3) renaming/updating columns on the internal <code>lab_equipment_loans</code> table emits zero events on the outbox publication!</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-7-3-outbox/01-pg-outbox-cdc-that.mjs (excerpt — full file in chay/kafka-7-3-outbox/)</span>
<span class="tok-comment">// Run: node chay/kafka-7-3-outbox/01-pg-outbox-cdc-that.mjs (requires cong-cu/pg-tam.mjs from Lesson 0.2)</span>
import { batPgTam } from '../../cong-cu/pg-tam.mjs';

const pg = await batPgTam(20044, { conf: ['wal_level=logical', 'max_replication_slots=4', 'max_wal_senders=4'] });
try {
  pg.psql(&#96;
    CREATE TABLE lab_equipment_loans (
      loan_id TEXT PRIMARY KEY, student_id TEXT NOT NULL, device_code TEXT NOT NULL,
      locker_code TEXT NOT NULL, status TEXT NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE outbox_events (
      id UUID PRIMARY KEY,
      aggregatetype TEXT NOT NULL CHECK (aggregatetype IN ('equipment_loan', 'room_booking')),
      aggregateid TEXT NOT NULL, type TEXT NOT NULL, payload JSONB NOT NULL,
      trace_id TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE PUBLICATION labflow_outbox_pub FOR TABLE outbox_events;
  &#96;);
  pg.psql(&#96;SELECT pg_create_logical_replication_slot('labflow_outbox_slot', 'test_decoding');&#96;);

  <span class="tok-comment">// [1] COMMIT: INSERT business row + INSERT outbox + immediate DELETE outbox in ONE transaction</span>
  pg.psql(&#96;
    BEGIN;
    INSERT INTO lab_equipment_loans (loan_id, student_id, device_code, locker_code, status)
    VALUES ('LN-401', 'SE182041', 'OSC-RIGOL-02', 'CAB-A3', 'APPROVED');
    INSERT INTO outbox_events (id, aggregatetype, aggregateid, type, payload, trace_id)
    VALUES ('11111111-1111-4111-8111-111111111401', 'equipment_loan', 'LN-401', 'EquipmentLoanApproved',
      '{"loanId":"LN-401","studentId":"SE182041","deviceCode":"OSC-RIGOL-02","status":"APPROVED"}'::jsonb, 'tr-9001');
    DELETE FROM outbox_events WHERE id = '11111111-1111-4111-8111-111111111401';
    COMMIT;
  &#96;);
  <span class="tok-comment">// [2] ROLLBACK: business failure rolls back BOTH tables -&gt; WAL still logs it, but logical decoding emits 0 events</span>
  <span class="tok-comment">// [3] ALTER TABLE lab_equipment_loans RENAME COLUMN locker_code TO cabinet_slot -&gt; 0 pgoutput events</span>
} finally { await pg.tat(); }</code></pre>

<div class="out">=== PostgreSQL THẬT 14.19 (Homebrew) (cổng 20044, wal_level=logical, KEEP_ROWS=0) ===

[1] Giao dịch COMMIT: duyệt mượn máy hiện sóng LN-401 + ghi outbox_events
  Số dòng đang nằm trong lab_equipment_loans : 1
  Số dòng đang nằm trong outbox_events       : 0
  WAL trên slot (tổng dòng)                  : 5 (outbox INSERT=1, DELETE=1)
  WAL -&gt; 0/176AFE0 | table public.outbox_events: INSERT: id[uuid]:'11111111-1111-4111-8111-111111111401' aggregatetype[text]:'equipment_loan' aggregateid[text] ...
  WAL -&gt; 0/176B178 | table public.outbox_events: DELETE: id[uuid]:'11111111-1111-4111-8111-111111111401'

[2] Giao dịch ROLLBACK: tạo LN-402 + ghi outbox rồi gặp lỗi nghiệp vụ -&gt; ROLLBACK
  LN-402 có trong lab_equipment_loans        : 0
  Số dòng WAL logical decoding phát ra       : 0 (0 tin ma!)

[3] Refactor bảng nội bộ (RENAME COLUMN + UPDATE) và kiểm tra slot pgoutput chỉ xuất bản outbox_events
  Giá trị cột mới cabinet_slot của LN-401    : CAB-A9
  Bản ghi I/U/D lọt qua labflow_outbox_pub   : 0 (hợp đồng sự kiện hoàn toàn bất biến!)</div>

<p>Read those three real PostgreSQL 14.19 results (measured on the authoring machine: macOS arm64, PostgreSQL 14.19, Node v22.23.3 — exact LSN values will vary on your machine):</p>
<ul>
  <li><strong>Result 1:</strong> <code>outbox_events</code> has <strong>0 live rows</strong>, yet PostgreSQL's WAL logical decoding still emitted the complete <code>INSERT</code> record at LSN <code>0/176AFE0</code> (followed by a <code>DELETE</code> at <code>0/176B178</code> that Debezium's <code>OutboxEventRouter</code> silently drops). Why did the slot print <code>5</code> total lines? Those 5 lines are <code>BEGIN</code> + <code>INSERT</code> on <code>lab_equipment_loans</code> + <code>INSERT</code> on <code>outbox_events</code> + <code>DELETE</code> on <code>outbox_events</code> + <code>COMMIT</code>. Step <code>[1]</code> uses <code>test_decoding</code> purely so we can read plain text — <code>test_decoding</code> ignores publications, whereas production Debezium uses <code>pgoutput</code> with a <code>PUBLICATION</code> (proven in step <code>[3]</code>), so business-table writes never leak out. That leaves zero live outbox rows and a near-instant 0-row initial snapshot when Debezium boots!</li>
  <li><strong>Result 2:</strong> When loan <code>LN-402</code> rolled back, PostgreSQL filtered the entire transaction out of logical decoding — <strong>0 phantom events</strong> can ever reach Kafka.</li>
  <li><strong>Result 3:</strong> We renamed <code>locker_code</code> to <code>cabinet_slot</code> and updated <code>LN-401</code> inside <code>lab_equipment_loans</code>. Because <code>labflow_outbox_pub</code> ONLY publishes <code>outbox_events</code>, <strong>0</strong> <code>pgoutput</code> change messages leaked out — your backend team can refactor internal tables freely without breaking a single downstream Kafka consumer!</li>
</ul>

<h3>3. Inside Debezium's OutboxEventRouter SMT — routing, keys, headers, and how misconfigurations break</h3>
<p>Without a transform, Debezium reading <code>public.outbox_events</code> would dump every event into one generic topic <code>labflow-cdc.public.outbox_events</code> wrapped inside the verbose <code>before/after/op/source</code> envelope from <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>. Debezium ships a built-in Single Message Transform (SMT — introduced in <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a>) called <code>io.debezium.transforms.outbox.EventRouter</code> that reshapes each WAL row on the fly inside Kafka Connect:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Operation filter (<code>op</code>)</div><div class="lz-nsub">Processes ONLY <code>INSERT</code> (<code>c</code> / <code>r</code>). Silently drops <code>DELETE</code> (<code>d</code>) so <code>INSERT+DELETE</code> produces zero delete noise or tombstones. Unexpected <code>UPDATE</code> (<code>u</code>) is logged and skipped by default (<code>table.op.invalid.behavior=warn</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dynamic topic routing</div><div class="lz-nsub">Reads <code>aggregatetype</code> (default <code>route.by.field</code>) and substitutes it into <code>route.topic.replacement</code> (default <code>outbox.event.&#36;{routedByValue}</code>, or custom e.g. <code>labflow.events.&#36;{routedByValue}.v1</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Partition key &amp; payload expansion</div><div class="lz-nsub">Sets Kafka key = <code>aggregateid</code> (preserving strict per-entity partition order) and Kafka value = <code>payload</code>. Setting <code>table.expand.json.payload=true</code> converts PostgreSQL <code>JSONB</code> text into real structured JSON instead of a double-escaped string.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kafka headers injection</div><div class="lz-nsub">Automatically places <code>id</code> into Kafka header <code>id</code> (the consumer deduplication key!), and maps extra columns via <code>table.fields.additional.placement=type:header:eventType,trace_id:header:traceId</code>.</div></div></div>
</div>

<p>Let's run a pure Node.js <strong>simulation</strong> (no Kafka broker needed) that pits 2 polling relays with <code>FOR UPDATE SKIP LOCKED</code> against CDC + <code>OutboxEventRouter</code> on 8 LabFlow lifecycle events, and then deliberately breaks 3 production settings so you can count the exact damage:</p>

<pre><code class="language-bash"><span class="tok-comment"># Pure Node.js simulation — runs on any machine with Node 22+</span>
node chay/kafka-7-3-outbox/02-mo-phong-outbox-event-router.mjs</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]

=== A. 2 Polling Relay (FOR UPDATE SKIP LOCKED) trên 8 dòng outbox ===
  Tổng sự kiện đã đẩy        : 8
  Số lần ĐẢO THỨ TỰ (kịch bản dựng sẵn B đẩy trước A): 1
    ! LN-101: seq 1 đến SAU seq 2
  Số query rỗng khi im 10p   : 2400 câu SELECT (2 relay x 2 lần/giây)

=== B. CDC WAL + OutboxEventRouter SMT (table.field.event.key=aggregateid) ===
  Bản ghi WAL đầu vào        : 17 (8 INSERT + 8 DELETE + 1 UPDATE)
  Router lọc bỏ op='d'       : 8 | cảnh báo bỏ qua op='u': 1
  Kích thước (envelope giả lập rút gọn)              : 2376 bytes -&gt; 374 bytes (sau router)
  Topic labflow.events.equipment_loan.v1: 6 tin | ánh xạ partition: LN-102-&gt;P[0], LN-101-&gt;P[2]
  Topic labflow.events.room_booking.v1: 2 tin | ánh xạ partition: BK-501-&gt;P[0]
  Aggregate bị rải nhiều partition (mất thứ tự): 0

=== C. Kiểm thử 3 lỗi thực chiến ===
  [C1] Đặt sai key=id (UUID): LN-101 rơi vào partition [0,2], LN-102 rơi vào [0,1]
  [C2] Quên expand.json.payload: typeof value=string | mẫu="{&#92;"loanId&#92;":&#92;"LN-102&#92;",&#92;"seq&#92;":1,&#92;"depositVnd&#92;":300000}"
  [C3] Connector sập trước commit LSN -&gt; replay 3 tin (tổng giao 9 tin cho 6 sự kiện gốc):
       Consumer ngây thơ    : xử lý=9 | tổng giữ cọc=1300000 VND (TRÙNG!)
       Consumer idempotent  : áp dụng=6 | bỏ qua trùng=3 | tổng giữ cọc=800000 VND (CHÍNH XÁC)</div>

<p>Look closely at what each <strong>constructed scenario</strong> in that simulation illustrates — these are scripted scenarios designed to demonstrate the failure mechanisms (not measured production frequencies):</p>
<ul>
  <li><strong>Part A (Constructed scenario — how <code>SKIP LOCKED</code> allows reordering):</strong> To model a GC or network pause on Relay A, the script intentionally schedules Relay B ahead of Relay A (so <code>1</code> reordering is the result of this constructed interleaving, not a real-world rate): Relay A locks <code>LN-101</code> seq 1 (<code>LoanRequested</code>) and stalls, while Relay B skips the locked row, grabs <code>LN-101</code> seq 2 (<code>LoanApproved</code>), and pushes it to Kafka first. Meanwhile, 10 idle minutes burn <strong>2,400 empty <code>SELECT</code> queries</strong> at 2 relays × 2 polls/s.</li>
  <li><strong>Part B (CDC + <code>OutboxEventRouter</code>):</strong> Out of 17 WAL records (8 inserts + 8 deletes + 1 stray manual update), the router drops all 8 deletes, warns on the 1 update, strips the verbose <code>before</code>/<code>after</code>/<code>op</code>/<code>source</code> CDC envelope down to just the clean business <code>payload</code> (note: the printed <code>2,376 → 374 bytes</code> compares against the script's simplified mock envelope, not a measured real Debezium envelope), routes into two domain topics, and keeps <strong>0</strong> aggregates split across partitions. (Partition numbers in the simulation come from a deterministic demo hash — on real Kafka Java/KafkaJS clients, <code>murmur2(key) % numPartitions</code> picks the exact partition, with the same guarantee: identical key ⇒ identical partition while partition count stays unchanged.)</li>
  <li><strong>Part C (3 classic misconfigurations):</strong>
    <ol>
      <li><strong>[C1] Wrong Kafka key (<code>id</code> UUID instead of <code>aggregateid</code>):</strong> Every event gets a random UUID key, scattering <code>LN-101</code> across partitions <code>[0,2]</code> and <code>LN-102</code> across <code>[0,1]</code>. Once an entity's events land on different partitions, Kafka gives no cross-partition ordering guarantee — so two consumers reading in parallel <em>can</em> process <code>LoanReturned</code> before <code>LoanApproved</code>!</li>
      <li><strong>[C2] Forgetting <code>table.expand.json.payload=true</code>:</strong> PostgreSQL's <code>JSONB</code> arrives as an escaped JSON string inside JSON (<code>typeof value=string</code>), crashing consumers expecting an object unless they call <code>JSON.parse()</code> twice.</li>
      <li><strong>[C3] Connector crash before committing <code>confirmed_flush_lsn</code>:</strong> Outbox + CDC guarantees <strong>at-least-once</strong> delivery (<a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Lesson 4.1</a>), NOT magic exactly-once into external databases! In this scripted replay of the last 3 events, the naive billing consumer held <strong>1,300,000 VND</strong> in deposits instead of <strong>800,000 VND</strong> — whereas the idempotent consumer checking Kafka header <code>id</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>) skipped all 3 duplicates and kept the exact <strong>800,000 VND</strong>.</li>
    </ol>
  </li>
</ul>

<div class="callout warn"><p><strong>Exact boundary of Outbox + CDC ordering:</strong> Kafka guarantees strict order <strong>only within a single partition</strong>. Ordering breaks in two cases you must plan for: (1) <strong>changing the partition count</strong> of the target topic shifts <code>murmur2(key) % numPartitions</code>, routing new events for an existing <code>aggregateid</code> onto a different partition while older events are still draining from the old one; and (2) <strong>different <code>aggregatetype</code> values</strong> (e.g. <code>equipment_loan</code> vs <code>room_booking</code>) route to <strong>separate Kafka topics</strong>, so even if one PostgreSQL transaction inserts events for both, downstream consumers have <em>no cross-topic ordering guarantee</em>. If two events must be ordered relative to each other, keep them on the same topic with the same <code>aggregateid</code> key and a stable partition count.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>table.field.event.key</code> or stuffing a unique <code>event_id</code> into <code>aggregateid</code>.</strong> Developers sometimes think "every event needs a unique key" and put the event UUID into <code>aggregateid</code>. In Kafka, the record key is NOT a unique primary key — it is the <strong>ordering group key</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>). Put the event's unique UUID in column <code>id</code> (for deduplication in Kafka header <code>id</code>), and put the business entity ID (<code>loanId</code>, <code>bookingId</code>, <code>orderId</code>) in column <code>aggregateid</code> (for partition ordering)!</p></div>

<h3>4. Managing outbox table growth on real PostgreSQL 14: INSERT+DELETE vs Daily RANGE Partitions</h3>
<p>If your service writes 500,000 domain events a day into <code>outbox_events</code>, leaving rows forever creates two headaches: disk bloat and a painfully slow initial snapshot if you ever rebuild the Debezium connector. How do production teams keep <code>outbox_events</code> tiny without fighting PostgreSQL's MVCC (see the <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL course, Lesson 14.3 on VACUUM &amp; bloat</a>)? There are two battle-tested strategies — let's measure BOTH against plain append-only on real PostgreSQL 14.19 across 1,000 events (port <code>20045</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-7-3-outbox/03-pg-outbox-bao-tri-that.mjs (excerpt — full file in chay/kafka-7-3-outbox/)</span>
<span class="tok-comment">// Compares: (1) Append-only, (2) INSERT + DELETE in same tx, (3) Daily RANGE partition + DROP TABLE</span>
<span class="tok-comment">// Also compares publish_via_partition_root = true vs false on pgoutput!</span>
pg.psql(&#96;
  CREATE TABLE outbox_partitioned (
    id BIGINT NOT NULL, aggregatetype TEXT NOT NULL, aggregateid TEXT NOT NULL,
    type TEXT NOT NULL, payload JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (id, created_at)
  ) PARTITION BY RANGE (created_at);
  CREATE TABLE outbox_p_day1 PARTITION OF outbox_partitioned
    FOR VALUES FROM ('2026-12-26 00:00:00+00') TO ('2026-12-27 00:00:00+00');
  CREATE TABLE outbox_p_day2 PARTITION OF outbox_partitioned
    FOR VALUES FROM ('2026-12-27 00:00:00+00') TO ('2026-12-28 00:00:00+00');
  CREATE PUBLICATION pub_outbox_root FOR TABLE outbox_partitioned WITH (publish_via_partition_root = true);
  CREATE PUBLICATION pub_outbox_leaf FOR TABLE outbox_partitioned WITH (publish_via_partition_root = false);
&#96;);</code></pre>

<div class="out">=== PostgreSQL THẬT 14.19 (Homebrew) (cổng 20045) — So sánh 3 chiến lược bảo trì Outbox (1000 sự kiện) ===

[1] Append-only (không dọn):
    Thống kê bảng : live=1000 | heap=264 kB | total(heap+index)=336 kB
    WAL sinh ra   : 354968 bytes

[2] INSERT + DELETE trong cùng transaction:
    Trước VACUUM  : live=0 | heap=264 kB | total(heap+index)=336 kB
    Sau VACUUM    : live=0 | heap=0 bytes | total(heap+index)=64 kB
    WAL sinh ra   : 426976 bytes (gấp 1.20x so với Append-only)

[3] RANGE Partition theo ngày + publish_via_partition_root + DROP TABLE phân vùng cũ:
    pgoutput (publish_via_partition_root=true)  : outbox_partitioned=1000
    pgoutput (publish_via_partition_root=false) : outbox_p_day1=500, outbox_p_day2=500
    Tổng dung lượng 2 ngày trước DROP           : 400 kB
    Sau DROP TABLE outbox_p_day1                : 500 dòng còn lại | size còn lại=200 kB
    WAL sinh ra                                 : 363432 bytes</div>

<p>Pause and read every number in that real PostgreSQL 14.19 output (measured on macOS arm64, PostgreSQL 14.19, Node v22.23.3 — exact bytes vary slightly by platform):</p>
<ul>
  <li><strong>Strategy 2 (<code>INSERT + DELETE</code> in the same transaction):</strong> Live rows stay <code>0</code>! Before <code>VACUUM</code>, the dead tuples still occupy <code>264 kB</code> of heap; after <code>VACUUM</code>, trailing empty pages are truncated back to <code>heap=0 bytes</code> (leaving only the <code>64 kB</code> PK index). The price: extra WAL for the <code>DELETE</code> — in this demo (1,000 rows, small ~120-char payloads on PostgreSQL 14), WAL grew by <strong>1.20×</strong> (<code>426,976</code> vs <code>354,968 bytes</code>); the larger your JSON payload is, the closer this ratio approaches 1× (since a <code>DELETE</code> mainly logs key/tuple metadata under default <code>REPLICA IDENTITY</code>). You also rely on autovacuum and lose any SQL audit trail inside the outbox table.</li>
  <li><strong>Strategy 3 (Daily <code>PARTITION BY RANGE (created_at)</code> + partition drop — see the <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-4-phan-manh">PostgreSQL course, Lesson 15.4 on partitioning</a>):</strong> WAL overhead is virtually identical to append-only (<code>363,432 bytes</code>), you keep 1–7 days of auditable outbox rows for debugging, and dropping yesterday's partition (<code>DROP TABLE outbox_p_day1</code>) reclaims disk space (<code>400 kB → 200 kB</code>) with <strong>zero dead tuples</strong> and <strong>no <code>VACUUM FULL</code> needed</strong>. One important production caveat: running <code>DROP TABLE</code> directly on an attached partition still briefly takes an <code>ACCESS EXCLUSIVE</code> lock on the parent table, which can stall concurrent writes under heavy traffic — on PostgreSQL 14+, run <code>ALTER TABLE outbox_partitioned DETACH PARTITION outbox_p_day1 CONCURRENTLY;</code> first, then <code>DROP TABLE outbox_p_day1;</code>. (And never detach/drop a partition whose WAL has not yet been flushed by Debezium's slot — keep at least 24–72 hours of buffer and check slot lag first.)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — partitioning <code>outbox_events</code> and forgetting <code>WITH (publish_via_partition_root = true)</code>.</strong> Look at line 3 of Demo 3's output above: PostgreSQL's default is <code>publish_via_partition_root = false</code>, which emits every <code>INSERT</code> under the child partition name (<code>outbox_p_day1=500, outbox_p_day2=500</code>)! If your Debezium config says <code>table.include.list=public.outbox_partitioned</code>, Debezium will see child partition names that do NOT match your include list and <strong>silently drop 100% of your events</strong>! Setting <code>WITH (publish_via_partition_root = true)</code> (available since PostgreSQL 13) makes PostgreSQL emit all 1,000 inserts under the single parent table name <code>outbox_partitioned=1000</code>.</p></div>

<h3>5. Production configuration &amp; code: PostgreSQL DDL, Debezium JSON, Node.js (Prisma), Spring Boot, and Idempotent Consumer</h3>
<p>Below is the complete, production-ready wiring across all four layers. <em>(These snippets do not execute inside this lesson — they require the local Kafka + Kafka Connect + Debezium stack set up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a>, plus Prisma/Spring Boot; the equivalent PostgreSQL WAL and <code>OutboxEventRouter</code> behavior ran live in Demos 1, 2, and 3 above.)</em></p>

<h4>5.1. PostgreSQL DDL + least-privilege Publication</h4>
<pre><code class="language-sql"><span class="tok-comment">-- 1. Dedicated outbox table with CHECK constraint preventing topic injection</span>
CREATE TABLE public.outbox_events (
  id             UUID PRIMARY KEY,
  aggregatetype  TEXT NOT NULL CHECK (aggregatetype IN ('equipment_loan', 'room_booking')),
  aggregateid    TEXT NOT NULL,
  type           TEXT NOT NULL,
  payload        JSONB NOT NULL,
  trace_id       TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

<span class="tok-comment">-- 2. Heartbeat table (Lesson 7.2) so quiet hours never pin WAL on the replication slot</span>
CREATE TABLE public.debezium_heartbeat (
  id INT PRIMARY KEY,
  ts TIMESTAMPTZ NOT NULL DEFAULT now()
);

<span class="tok-comment">-- 3. Publication exposing ONLY outbox_events and heartbeat</span>
<span class="tok-comment">-- If partitioning by RANGE (created_at): change PK to PRIMARY KEY (id, created_at) AND add WITH (publish_via_partition_root = true)</span>
CREATE PUBLICATION labflow_outbox_pub
  FOR TABLE public.outbox_events, public.debezium_heartbeat;</code></pre>
<p><em>Partitioning note:</em> The DDL above uses <code>id UUID PRIMARY KEY</code> for an unpartitioned table (e.g. with <code>INSERT+DELETE</code>). If you switch to <code>PARTITION BY RANGE (created_at)</code>, PostgreSQL requires every <code>PRIMARY KEY</code> to contain the partition column — you MUST change it to <code>PRIMARY KEY (id, created_at)</code> (exactly like <code>outbox_partitioned</code> in Demo 3) AND add <code>WITH (publish_via_partition_root = true)</code> to the publication. Consumers still deduplicate solely by Kafka header <code>id</code> (the event UUID).</p>

<h4>5.2. Debezium PostgreSQL Connector + OutboxEventRouter SMT JSON</h4>
<p>Notice the secret references <code>&#36;{file:/etc/kafka-connect/secrets/pg.properties:user}</code> below: these require <code>FileConfigProvider</code> to be enabled in the Kafka Connect Worker configuration (<code>config.providers=file</code> and <code>config.providers.file.class=org.apache.kafka.common.config.provider.FileConfigProvider</code> — already set up in <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a>). Without those two worker lines, Kafka Connect sends the literal string <code>&#36;{file:...}</code> as the database username/password and fails authentication.</p>
<pre><code class="language-json">{
  "name": "labflow-pg-outbox-source",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "tasks.max": "1",
    "database.hostname": "postgres",
    "database.port": "5432",
    "database.user": "&#36;{file:/etc/kafka-connect/secrets/pg.properties:user}",
    "database.password": "&#36;{file:/etc/kafka-connect/secrets/pg.properties:password}",
    "database.dbname": "labflow",
    "topic.prefix": "labflow-cdc",
    "plugin.name": "pgoutput",
    "slot.name": "labflow_outbox_slot",
    "publication.name": "labflow_outbox_pub",
    "publication.autocreate.mode": "disabled",
    "table.include.list": "public.outbox_events",
    "tombstones.on.delete": "false",
    "heartbeat.interval.ms": "10000",
    "heartbeat.action.query": "INSERT INTO public.debezium_heartbeat (id, ts) VALUES (1, now()) ON CONFLICT (id) DO UPDATE SET ts = EXCLUDED.ts",

    "transforms": "outbox",
    "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter",
    "transforms.outbox.route.by.field": "aggregatetype",
    "transforms.outbox.route.topic.replacement": "labflow.events.&#36;{routedByValue}.v1",
    "transforms.outbox.table.field.event.id": "id",
    "transforms.outbox.table.field.event.key": "aggregateid",
    "transforms.outbox.table.field.event.payload": "payload",
    "transforms.outbox.table.expand.json.payload": "true",
    "transforms.outbox.table.fields.additional.placement": "type:header:eventType,trace_id:header:traceId",
    "transforms.outbox.table.op.invalid.behavior": "warn",

    "key.converter": "org.apache.kafka.connect.storage.StringConverter",
    "value.converter": "org.apache.kafka.connect.json.JsonConverter",
    "value.converter.schemas.enable": "false"
  }
}</code></pre>

<h4>5.3. API Service Producer — Node.js (Prisma) and Java (Spring Boot)</h4>
<p>Notice what is <strong>missing</strong> in both snippets below: there is NO KafkaJS producer and NO <code>KafkaTemplate</code> anywhere in the API service! Your API service only depends on PostgreSQL — Kafka can go down for maintenance and student equipment loans still succeed cleanly. Both snippets insert into the <code>lab_equipment_loans</code> schema defined in Demo 1 (Section 2), including its required <code>locker_code</code> column.</p>

<pre><code class="language-typescript"><span class="tok-comment">// Node.js + TypeScript + Prisma (zero KafkaJS dependency in the API service!)</span>
import crypto from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function approveEquipmentLoan(
  loanId: string, studentId: string, deviceCode: string, lockerCode: string, traceId: string
) {
  const eventId = crypto.randomUUID();
  return prisma.&#36;transaction(async (tx) =&gt; {
    const loan = await tx.labEquipmentLoan.create({
      data: { loanId, studentId, deviceCode, lockerCode, status: 'APPROVED' },
    });
    await tx.outboxEvent.create({
      data: {
        id: eventId,
        aggregatetype: 'equipment_loan',
        aggregateid: loanId,
        type: 'EquipmentLoanApproved',
        payload: { loanId, studentId, deviceCode, depositVnd: 500000, status: 'APPROVED' },
        traceId,
      },
    });
    <span class="tok-comment">// Optional INSERT+DELETE strategy: omit this line if using daily RANGE partitions</span>
    await tx.outboxEvent.delete({ where: { id: eventId } });
    return loan;
  });
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java + Spring Boot (zero KafkaTemplate in the write path!)</span>
@Service
public class EquipmentLoanService {
    private final JdbcClient db;
    private final ObjectMapper json;

    public EquipmentLoanService(JdbcClient db, ObjectMapper json) {
        this.db = db;
        this.json = json;
    }

    @Transactional
    public void approveLoan(String loanId, String studentId, String deviceCode, String lockerCode, String traceId) throws Exception {
        UUID eventId = UUID.randomUUID();
        db.sql("INSERT INTO lab_equipment_loans (loan_id, student_id, device_code, locker_code, status) VALUES (?, ?, ?, ?, 'APPROVED')")
          .params(loanId, studentId, deviceCode, lockerCode).update();

        String payload = json.writeValueAsString(Map.of(
            "loanId", loanId, "studentId", studentId, "deviceCode", deviceCode, "depositVnd", 500000, "status", "APPROVED"
        ));
        db.sql("INSERT INTO outbox_events (id, aggregatetype, aggregateid, type, payload, trace_id) VALUES (?, 'equipment_loan', ?, 'EquipmentLoanApproved', ?::jsonb, ?)")
          .params(eventId, loanId, payload, traceId).update();
        <span class="tok-comment">// Optional INSERT+DELETE strategy: omit if using daily RANGE partitions</span>
        db.sql("DELETE FROM outbox_events WHERE id = ?").param(eventId).update();
    }
}</code></pre>

<h4>5.4. Downstream Idempotent Consumer (Node.js KafkaJS — reading routed headers)</h4>
<pre><code class="language-javascript"><span class="tok-comment">// Downstream billing service reading labflow.events.equipment_loan.v1 (KafkaJS, Lesson 6.3 + Lesson 4.2)</span>
await consumer.subscribe({ topic: 'labflow.events.equipment_loan.v1', fromBeginning: false });
await consumer.run({
  eachMessage: async ({ message }) =&gt; {
    const eventId = message.headers?.id?.toString();
    const eventType = message.headers?.eventType?.toString();
    const payload = JSON.parse(message.value.toString());
    if (!eventId || eventType !== 'EquipmentLoanApproved') return;

    <span class="tok-comment">// Deduplicate inside the SAME PostgreSQL transaction as the deposit hold (Lesson 4.2)</span>
    await billingDb.transaction(async (tx) =&gt; {
      const inserted = await tx.query(
        'INSERT INTO processed_events (event_id) VALUES (&#36;1) ON CONFLICT DO NOTHING RETURNING event_id',
        [eventId]
      );
      if (inserted.rowCount === 0) return; <span class="tok-comment">// Replay from Debezium crash -&gt; safely ignored</span>
      await tx.query(
        'INSERT INTO deposit_holds (loan_id, student_id, amount_vnd) VALUES (&#36;1, &#36;2, &#36;3)',
        [payload.loanId, payload.studentId, payload.depositVnd]
      );
    });
  },
});</code></pre>

<h3>6. "What if…", real-world lessons (Cloudflare &amp; cuongthai.com), and the attacker's perspective</h3>

<h4>What if…?</h4>
<ul>
  <li><strong>What if a brand-new microservice joins 6 months later and needs to backfill all existing equipment loans — while <code>outbox_events</code> uses <code>INSERT + DELETE</code>?</strong> This is the #1 architectural trade-off of the Outbox pattern: an outbox table only captures <em>forward-going events</em> (and with <code>INSERT+DELETE</code> it holds 0 rows!). To bootstrap a brand-new consumer, teams typically choose one of three paths: (a) run a rate-limited backfill job that reads current rows from <code>lab_equipment_loans</code> and emits synthetic <code>EquipmentLoanSnapshot</code> events into <code>outbox_events</code>, (b) maintain a log-compacted state topic (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>), or (c) trigger a Debezium incremental snapshot (via a signal table) on a separate Raw Table CDC connector that includes <code>lab_equipment_loans</code>.</li>
  <li><strong>What if an on-call engineer manually runs <code>UPDATE outbox_events SET payload = ...</code> to fix a typo?</strong> <code>OutboxEventRouter</code> ignores <code>UPDATE</code> operations by design (<code>table.op.invalid.behavior=warn</code> logs a warning and drops the message). Never mutate an outbox row — insert a new compensating/correction event instead!</li>
  <li><strong>What if <code>outbox_events</code> has zero writes overnight while an analytics table generates gigabytes of WAL?</strong> Without <code>heartbeat.action.query</code> (proven live in <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>), the replication slot's <code>restart_lsn</code> stays pinned and WAL piles up on disk. Always include the heartbeat table inside <code>labflow_outbox_pub</code>!</li>
</ul>

<h4>Real-world engineering lessons</h4>
<ul>
  <li><strong>Cloudflare (official blog, 19/07/2022 — "Using Apache Kafka to process 1 trillion inter-service messages"):</strong> Cloudflare runs Kafka Connect frameworks across 14 clusters (~330 nodes) and enforces a strict rule on its Messagebus cluster: <strong>one Protobuf message type per topic</strong>. (Cloudflare's post does not discuss outbox or CDC.) In that same spirit of strict single-contract topics, the outbox pattern with <code>OutboxEventRouter</code> gives each aggregate its own clean domain-event contract on a dedicated topic rather than leaking raw database tables.</li>
  <li><strong>Real lessons from <code>cuongthai.com</code>:</strong>
    <ul>
      <li>On <strong>19–20/08/2026</strong>, multiple desktop release sessions raced each other — producing 11 version bumps in 4.5 hours, some versions recorded as bumped yet never actually published, and one version built twice on top of the same release (because GitHub Actions <code>concurrency:</code> queued rather than deduplicated). That is the exact operational shape of "recorded state vs external publish diverged / duplicated": Outbox guarantees state and publish intent commit atomically, while idempotent deduplication by event <code>id</code> guarantees a second trigger never double-publishes.</li>
      <li>On <strong>10/10/2026</strong>, local dev/test ran with production storage and email credentials, dropping 98 test files onto the production bucket and sending real emails to fake addresses. In CDC Outbox architectures, the equivalent disaster is pointing a staging Debezium connector or staging consumer group at a production database or Kafka cluster — always isolate environments via separate clusters/ACLs and sandbox side-effect consumers (email/payment) outside production.</li>
    </ul>
  </li>
</ul>

<h4>🕵️ Attacker's perspective (hypothetical scenarios &amp; defenses)</h4>
<ul>
  <li><strong>Hypothetical Scenario 1 — Outbox Event Spoofing via overly broad PostgreSQL write roles:</strong> Suppose a compromised reporting script or SQL injection vulnerability has <code>INSERT</code> privilege on <code>public.outbox_events</code>. The attacker inserts a forged row with <code>aggregatetype='equipment_loan'</code>, <code>type='DepositRefunded'</code> — Debezium cannot tell SQL injection apart from your legitimate API service and faithfully streams the forged event to Kafka! <em>Defense:</em> grant <code>INSERT</code> (and <code>DELETE</code> if using <code>INSERT+DELETE</code>) on <code>outbox_events</code> ONLY to the owning service's dedicated PostgreSQL role; keep read-only/BI roles strictly <code>SELECT</code>-only (and without access to <code>outbox_events</code>); isolate Kafka topic ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>) so only the authorized Connect principal can produce to <code>labflow.events.*</code>.</li>
  <li><strong>Hypothetical Scenario 2 — Topic Injection via unsanitized <code>aggregatetype</code> + <code>auto.create.topics.enable=true</code>:</strong> Because <code>OutboxEventRouter</code> substitutes <code>aggregatetype</code> directly into the Kafka topic name (<code>labflow.events.&#36;{routedByValue}.v1</code>), if buggy code allows user-controlled strings into <code>aggregatetype</code> while brokers leave Kafka's default <code>auto.create.topics.enable=true</code> enabled, an attacker can spawn thousands of garbage topics and exhaust broker metadata and file descriptors! <em>Defense:</em> enforce a PostgreSQL <code>CHECK (aggregatetype IN (...))</code> constraint (or ENUM) on <code>outbox_events</code>, set <code>auto.create.topics.enable=false</code> on production brokers, and restrict the Connect worker's Kafka ACLs to an explicit topic allowlist.</li>
</ul>

<h3>How companies run this in production</h3>
<ul>
  <li><strong>Shared internal Outbox library:</strong> Platform teams package a tiny shared library (both TypeScript/Prisma and Spring Boot starters) with the standard <code>outbox_events</code> DDL, JSON/Avro payload serializer, automatic OpenTelemetry <code>traceparent</code> propagation into <code>trace_id</code>, and unit/Testcontainers helpers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) so every service uses identical event envelopes.</li>
  <li><strong>Zero Kafka credentials in API pods:</strong> Because API services only write to PostgreSQL, security teams don't hand Kafka SASL/TLS producer credentials to dozens of web pods — only the hardened Kafka Connect cluster authenticates to both PostgreSQL (replication role) and Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</li>
  <li><strong>GitOps topic provisioning + strict contract review:</strong> Production clusters set <code>auto.create.topics.enable=false</code>; every new <code>aggregatetype</code> requires a PR adding the topic in Terraform/GitOps, registering the schema in Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>), and adding the value to the PostgreSQL <code>CHECK</code> constraint.</li>
  <li><strong>Scheduled partition hygiene &amp; replication-slot monitoring:</strong> High-volume services run daily RANGE partitions (e.g. via <code>pg_partman</code>) with <code>PRIMARY KEY (id, created_at)</code> and <code>publish_via_partition_root=true</code>, retiring partitions older than 3–7 days via <code>DETACH PARTITION ... CONCURRENTLY</code> + <code>DROP TABLE</code> only after verifying replication slot lag is near zero; medium-volume services use <code>INSERT+DELETE</code> with tuned aggressive autovacuum on <code>outbox_events</code>. Because the #1 on-call CDC/Outbox incident is an <strong>inactive replication slot (<code>active = false</code>) pinning WAL until PostgreSQL's disk fills up</strong>, teams continuously scrape <code>pg_replication_slots</code> (query below), page on-call when <code>active = false</code> persists &gt; 5 minutes or <code>retained_wal</code> exceeds disk-budget thresholds (e.g., warn &gt; 1–2 GiB, page &gt; 5–10 GiB or &gt; 10–20% of free <code>pg_wal</code> space), and set <code>max_slot_wal_keep_size</code> (PostgreSQL 13+) as a hard safety cap so a dead connector can never crash the primary database (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
  <li><strong>Architectural context:</strong> For deeper theory on why outbox + inbox + CDC work in distributed systems and how they compose with Sagas and CQRS, those patterns will be covered in <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">Distributed Systems 8.4</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Software Architecture 9.3</a>; next in this course, <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a> connects Kafka topics out to Sink targets (Elasticsearch, S3, Redis).</li>
</ul>

<pre><code class="language-sql"><span class="tok-comment">-- On-call health query: check logical slot liveness and WAL pinned on PostgreSQL disk</span>
SELECT
  slot_name,
  active,
  pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS retained_wal,
  pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), confirmed_flush_lsn)) AS flush_lag
FROM pg_replication_slots
WHERE slot_type = 'logical';
<span class="tok-comment">-- Alert rule: page if active = false for &gt; 5 min OR retained_wal crosses disk budget; set max_slot_wal_keep_size in postgresql.conf</span></code></pre>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "Why can't my Node.js or Spring Boot API simply save to PostgreSQL and then call <code>producer.send()</code> to Kafka?"</strong><br>
  <em>Model answer:</em> That is a dual write across two independent systems without a shared transaction. If PostgreSQL commits and the process crashes (or Kafka times out) before <code>send()</code> succeeds, the event is permanently lost; if you call Kafka first and PostgreSQL rolls back, you emit a phantom event. Writing the event to an <code>outbox_events</code> table in the same PostgreSQL transaction guarantees atomicity.<br>
  <em>Follow-up "why":</em> "Can't I wrap both in a Kafka transaction?" → No, Kafka transactions (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>) only span Kafka topics/offsets, not external SQL databases.<br>
  <em>Common mistake:</em> Answering "just add try/catch and retry <code>producer.send()</code>" — if the API pod crashes (OOMKill/restart) right after DB commit, in-memory retries die with the process.</li>

  <li><strong>Junior (0–1 yr) — "If I already have an outbox table, why use Debezium CDC instead of a scheduled polling relay with <code>FOR UPDATE SKIP LOCKED</code>?"</strong><br>
  <em>Model answer:</em> Polling creates constant DB read load even when idle (2,400 queries per 10 minutes with 2 instances polling every 500 ms), adds polling latency, and running multiple relays with <code>SKIP LOCKED</code> can publish events for the same entity out of order when one relay pauses. Debezium tails the sequential WAL once with near-zero read load, millisecond latency, and strict commit-order delivery into Kafka keyed by <code>aggregateid</code>.<br>
  <em>Follow-up "why":</em> "When is a polling relay still the right choice?" → Small teams or stacks without Kafka Connect (e.g., single-VPS apps or BullMQ/RabbitMQ setups where adding Connect + Debezium isn't worth the operational cost).<br>
  <em>Common mistake:</em> Claiming CDC gives "exactly-once delivery" — CDC still delivers at-least-once when the connector crashes before committing <code>confirmed_flush_lsn</code>, so consumers MUST remain idempotent.</li>

  <li><strong>Mid-level (1–2 yrs) — "Our <code>outbox_events</code> table receives millions of rows a day. How do you stop it from bloating disk and slowing down snapshots with Debezium?"</strong><br>
  <em>Model answer:</em> Two proven patterns: (1) <code>INSERT</code> + immediate <code>DELETE</code> in the same transaction — WAL still carries the <code>INSERT</code>, <code>OutboxEventRouter</code> drops the <code>DELETE</code>, table stays at 0 live rows (trade-off: extra WAL for the <code>DELETE</code> — 1.20× in our small-payload demo, closer to 1× for larger payloads — plus autovacuum work and no SQL audit trail); or (2) daily <code>PARTITION BY RANGE (created_at)</code> with <code>PRIMARY KEY (id, created_at)</code>, retiring old partitions via <code>DETACH PARTITION ... CONCURRENTLY</code> + <code>DROP TABLE</code> after verifying replication lag — zero dead tuples, no <code>VACUUM FULL</code> needed, and you MUST set <code>publish_via_partition_root = true</code> on the PostgreSQL publication.<br>
  <em>Follow-up "why":</em> "What happens if you forget <code>publish_via_partition_root = true</code>?" → PostgreSQL publishes under child partition names (<code>outbox_p_day1</code>), so Debezium's <code>table.include.list=public.outbox_events</code> silently filters out every event!<br>
  <em>Common mistake:</em> Suggesting a nightly <code>DELETE FROM outbox_events WHERE created_at &lt; ...</code> followed by <code>VACUUM FULL</code> — <code>VACUUM FULL</code> takes an <code>ACCESS EXCLUSIVE</code> lock that freezes all API writes.</li>

  <li><strong>Senior (3+ yrs) — "Compare Raw Table CDC (Lesson 7.2) vs Outbox + CDC (Lesson 7.3). And if a new service needs to backfill 2 years of history, how does Outbox handle it?"</strong><br>
  <em>Model answer:</em> Raw Table CDC exposes internal schema directly — ideal for intra-service projections (own Elasticsearch index, Redis cache, raw bronze data lake) where the same team owns both sides. Outbox + CDC decouples internal database refactors from public cross-team domain contracts and lets one transaction emit a purposeful business event (e.g. <code>EquipmentLoanApproved</code>) rather than five low-level table diffs. However, Outbox only streams forward events (and is empty under <code>INSERT+DELETE</code>), so bootstrapping a new consumer requires either an explicit backfill job emitting snapshot events into the outbox, a log-compacted state topic (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>), or a separate snapshot endpoint.<br>
  <em>Follow-up "why":</em> "What happens if you dump 2 million backfill events into the same live outbox topic?" → You create massive consumer lag and mix historical snapshots with real-time events; production teams throttle backfill batches, tag them with a distinct <code>eventType</code> (e.g. <code>Snapshot</code>), or publish to a dedicated bootstrap topic.<br>
  <em>Common mistake:</em> Treating Outbox as an event store or thinking Debezium's initial snapshot will backfill historical domain events from an <code>INSERT+DELETE</code> outbox table.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/kafka-7-3-outbox/01-pg-outbox-cdc-that.mjs</code> first (default <code>KEEP_ROWS=0</code>), then re-run with <code>KEEP_ROWS=1 node chay/kafka-7-3-outbox/01-pg-outbox-cdc-that.mjs</code>. Compare the live row count in <code>outbox_events</code> and the WAL <code>INSERT</code>/<code>DELETE</code> counts printed in section <code>[1]</code>.</li>
    <li>Run <code>node chay/kafka-7-3-outbox/02-mo-phong-outbox-event-router.mjs</code>, then break partition ordering on purpose by running <code>KEY_FIELD=id node chay/kafka-7-3-outbox/02-mo-phong-outbox-event-router.mjs</code>. Observe how <code>Aggregate bị rải nhiều partition</code> jumps from <code>0</code> to <code>2</code> while <code>LN-101</code> and <code>LN-102</code> split across partitions.</li>
    <li>Run <code>EVENT_COUNT=2000 node chay/kafka-7-3-outbox/03-pg-outbox-bao-tri-that.mjs</code> on real PostgreSQL 14. Record the heap size before/after <code>VACUUM</code> for strategy <code>[2]</code>, the WAL ratio vs append-only, and verify that <code>publish_via_partition_root=true</code> still maps all <code>2000</code> inserts to <code>outbox_partitioned=2000</code> while <code>false</code> splits them across <code>outbox_p_day1</code> and <code>outbox_p_day2</code>.</li>
    <li>Inspect the Debezium JSON in Section 5.2 and write down which exact two lines protect you from (a) double-escaped JSON strings and (b) silent WAL retention during quiet hours.</li>
  </ol>
  <p><strong>Done when:</strong> you observe <code>outbox_events = 0</code> with <code>WAL INSERT=1</code> in Demo 1 (<code>KEEP_ROWS=0</code>) vs <code>1</code> row with <code>KEEP_ROWS=1</code>; see <code>Aggregate bị rải nhiều partition: 2</code> when setting <code>KEY_FIELD=id</code> in Demo 2; and verify <code>outbox_partitioned=2000</code> vs <code>outbox_p_day1=1000, outbox_p_day2=1000</code> in Demo 3.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dual Write</span><span class="v">Updating a database and publishing to a message broker sequentially without a shared transaction — causing lost or phantom events on failure.</span></div>
  <div class="kv"><span class="k">Transactional Outbox</span><span class="v">Pattern that writes domain events into a dedicated table inside the same database transaction as business state changes.</span></div>
  <div class="kv"><span class="k">OutboxEventRouter (SMT)</span><span class="v">Debezium Single Message Transform that routes outbox <code>INSERT</code> rows to domain topics by <code>aggregatetype</code>, sets key = <code>aggregateid</code>, unwraps <code>payload</code>, and drops <code>DELETE</code> ops.</span></div>
  <div class="kv"><span class="k">INSERT + DELETE Pattern</span><span class="v">Inserting and immediately deleting an outbox row in the same transaction so the table stays at 0 live rows while WAL still streams the <code>INSERT</code>.</span></div>
  <div class="kv"><span class="k">publish_via_partition_root</span><span class="v">PostgreSQL publication option that emits partitioned table changes under the parent table name rather than child partition names.</span></div>
  <div class="kv"><span class="k">table.expand.json.payload</span><span class="v">Debezium OutboxEventRouter option that expands JSON/JSONB payload text into structured JSON instead of a double-escaped string.</span></div>
  <div class="kv"><span class="k">Topic Injection</span><span class="v">Vulnerability where unsanitized user input reaches <code>aggregatetype</code> while <code>auto.create.topics.enable=true</code>, allowing arbitrary topic creation.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Transactional Outbox + Debezium CDC</strong> solves both dual writes (atomicity via one PostgreSQL transaction) and raw table CDC schema coupling (only <code>outbox_events</code> is published, so internal DDL refactors emit 0 events).</li>
  <li>Compared to multi-instance polling relays using <code>FOR UPDATE SKIP LOCKED</code>, CDC tailing PostgreSQL's sequential WAL eliminates empty polling queries and prevents per-aggregate event reordering.</li>
  <li>Debezium's <code>OutboxEventRouter</code> routes by <code>aggregatetype</code>, keys by <code>aggregateid</code> (never by event UUID!), unwraps JSON via <code>table.expand.json.payload=true</code>, attaches deduplication header <code>id</code>, and drops <code>DELETE</code> operations.</li>
  <li>Keep the outbox table bounded via either <strong><code>INSERT + DELETE</code></strong> in the same transaction (0 live rows, extra WAL — 1.20× in our small-payload demo, approaching 1× as payloads grow — requires autovacuum) or <strong>daily <code>RANGE</code> partitions + <code>DETACH CONCURRENTLY</code> / <code>DROP TABLE</code></strong> (zero dead tuples, no <code>VACUUM FULL</code> — MUST use <code>PRIMARY KEY (id, created_at)</code> and <code>publish_via_partition_root = true</code>!).</li>
  <li>Outbox + CDC still delivers <strong>at-least-once</strong> when a connector crashes before committing <code>confirmed_flush_lsn</code> — downstream consumers MUST deduplicate by Kafka header <code>id</code> inside their own DB transaction (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</li>
  <li>Lock down production with a PostgreSQL <code>CHECK</code> constraint on <code>aggregatetype</code>, <code>auto.create.topics.enable=false</code>, <code>heartbeat.action.query</code>, and least-privilege DB roles — then continue to <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a> to stream Kafka topics into Sink targets (Elasticsearch, S3, Redis).</li>
</ul>

<a class="link-card" href="https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Debezium — Outbox Event Router SMT</span><span class="lc-sub">Official reference for table columns, route.topic.replacement, table.expand.json.payload, additional headers, and invalid op handling.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Debezium — PostgreSQL Connector Reference</span><span class="lc-sub">Full property reference for pgoutput, publications, replication slots, heartbeat.action.query, and partitioned tables.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">Chris Richardson's canonical architecture overview comparing Polling Publisher vs Transaction Log Tailing (CDC).</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/logical-replication.html" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — Logical Replication &amp; Publications</span><span class="lc-sub">Official documentation on CREATE PUBLICATION and publish_via_partition_root behavior for partitioned tables.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka — Official Documentation</span><span class="lc-sub">Reference for Kafka Connect SMTs, broker auto.create.topics.enable, ACLs, and delivery semantics.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — 1 Trillion Messages on Apache Kafka</span><span class="lc-sub">Real production architecture lessons on Kafka Connect frameworks and strict single-type topic contracts.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · Kafka Connect và CDC</span>
<h2>Ghi PostgreSQL và phát sự kiện Kafka không bao giờ lệch nhau — Mẫu Transactional Outbox kết hợp Debezium CDC</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>, bạn đã thấy Debezium biến cuốn nhật ký WAL của PostgreSQL thành dòng sự kiện Kafka mượt mà ra sao. Nhưng bắn thẳng bảng nghiệp vụ nội bộ ra Kafka dính một cái giá đau: hễ đội backend đổi tên một cột là consumer của các đội khác vỡ dây chuyền. Ngược lại, tự ghi PostgreSQL rồi gọi <code>producer.send()</code> trong mã ứng dụng lại dính lỗi <strong>ghi hai nơi (dual write)</strong> kinh điển. Ghép <strong>Mẫu Transactional Outbox (hộp thư đi trong giao dịch)</strong> với bộ biến đổi <strong>Debezium Outbox Event Router</strong> giải quyết trọn cả hai: dịch vụ chỉ ghi bảng nghiệp vụ và một sự kiện miền sạch sẽ trong MỘT giao dịch PostgreSQL duy nhất, rồi Debezium đọc WAL để định tuyến đúng topic, đúng partition key, đúng header sang Kafka — không một câu truy vấn quét bảng nào và cách ly tuyệt đối schema nội bộ.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4 — Mẫu transactional outbox</a> và <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API &amp; System Design 12.5 — Làm nó chịu tải (outbox và hàng đợi thông báo)</a>: vì sao ghi CSDL rồi gọi broker tuần tự (dual write) gây mất sự kiện hoặc phát tin ma khi rollback, và cách một relay quét định kỳ (polling relay) dùng <code>FOR UPDATE SKIP LOCKED</code> hoặc <code>LISTEN/NOTIFY</code> để đẩy dòng outbox sang RabbitMQ hay Redis Streams. Phần chống trùng ở worker nền đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Queues &amp; Background Jobs 3.1</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">3.2</a>. <strong>Bài này không giảng lại polling relay</strong> — ta dành toàn bộ bài cho kiến trúc Kafka + CDC: đọc bảng outbox từ WAL bằng <code>OutboxEventRouter</code> của Debezium, giữ chặt thứ tự theo thực thể và dọn bảng outbox trên production.</p></div>

<p><em>Ranh giới khoá học:</em> các bài chuyên về ghi hai nơi và Postgres outbox cho hàng đợi việc trong khoá <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> sẽ học kỹ ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">6.1</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">6.2</a>. Ở đây ta tập trung trọn vẹn vào Kafka + Debezium CDC.</p>

<h3>1. Vì sao CDC Outbox thắng cả Raw Table CDC lẫn Polling Outbox trong hệ Kafka</h3>
<p>Hãy tưởng tượng phòng văn thư của một công ty. <strong>Raw table CDC (CDC thẳng bảng nghiệp vụ — <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>)</strong> giống như chĩa camera quay thẳng vào cuốn sổ nháp trên bàn làm việc của nhân viên: mỗi nét gạch xoá hay đổi cột nháp đều truyền ra ngoài, nên ngày nhân viên sắp xếp lại sổ là các phòng ban khác đọc sai hết. <strong>Polling outbox relay (bộ chuyển tiếp quét định kỳ)</strong> khá hơn nhiều — nhân viên viết công văn chuẩn bỏ vào khay "thư đi", còn hai cậu giao liên cứ 500 mili-giây lại chạy ra mở khay kiểm tra — nhưng lúc vắng khách hai cậu vẫn chạy ra chạy vào tốn sức vô ích, và tệ hơn: khi hai cậu cùng vớ thư trong khay (<code>SKIP LOCKED</code>), cậu B có thể gửi Thư #2 ra bưu cục TRƯỚC khi cậu A kịp gửi Thư #1! Còn <strong>CDC Outbox</strong> đặt chiếc camera WAL của Debezium CHỈ quay vào khay "thư đi chính thức": nhân viên vừa hoàn tất hồ sơ vừa bỏ tờ công văn đúng mẫu vào khay trong cùng một lượt ký (một transaction), và camera lập tức chép mọi công văn đã ký gửi đúng ngăn bưu cục Kafka theo đúng thứ tự ký duyệt.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Một giao dịch PostgreSQL duy nhất</span><span class="lz-d">Dịch vụ API chạy <code>BEGIN</code>, ghi bảng nghiệp vụ (vd <code>lab_equipment_loans</code>) CÙNG LÚC chèn sự kiện miền gọn gàng vào <code>outbox_events</code>, rồi <code>COMMIT</code>. Dịch vụ API không cần thư viện Kafka producer.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Giải mã WAL (Logical Decoding)</span><span class="lz-d">PostgreSQL ghi thay đổi xuống WAL; giao dịch bị <code>ROLLBACK</code> vẫn được ghi vào WAL, nhưng tầng <strong>logical decoding</strong> lọc bỏ và chỉ phát các giao dịch đã <code>COMMIT</code> (0 sự kiện khi rollback). Một <code>PUBLICATION</code> riêng chỉ xuất bản duy nhất <code>outbox_events</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Debezium OutboxEventRouter</span><span class="lz-d">Kafka Connect đọc bản ghi <code>INSERT</code> từ outbox, lọc sạch nhiễu <code>DELETE</code>/<code>UPDATE</code>, định tuyến topic theo <code>aggregatetype</code>, đặt Kafka key = <code>aggregateid</code>, mở rộng <code>payload</code> và gắn header <code>id</code> + <code>eventType</code> + <code>traceId</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Consumer Kafka idempotent</span><span class="lz-d">Các dịch vụ nhận (giữ cọc, thông báo, phân tích) đọc topic miền ổn định theo đúng thứ tự từng thực thể và chống trùng khi phát lại bằng header <code>id</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Raw Table CDC (Bài 7.2)</th>
      <th>Polling Outbox Relay</th>
      <th>CDC Outbox + EventRouter (Bài 7.3)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Độ bền hợp đồng sự kiện</strong></td>
      <td>Dính chặt schema CSDL nội bộ; đổi tên cột làm gãy đội khác</td>
      <td>Ổn định — payload miền tách riêng trong <code>outbox_events</code></td>
      <td>Ổn định — payload miền tách riêng; DDL bảng nội bộ phát 0 sự kiện</td>
    </tr>
    <tr>
      <td><strong>Tải đọc CSDL lúc vắng / cao điểm</strong></td>
      <td>Gần như bằng 0 (đọc nối đuôi WAL tuần tự)</td>
      <td>Liên tục chạy <code>SELECT ... FOR UPDATE</code> + quét index</td>
      <td>Gần như bằng 0 (đọc WAL tuần tự, 0 câu query quét bảng)</td>
    </tr>
    <tr>
      <td><strong>Thứ tự theo thực thể khi chạy nhiều bản</strong></td>
      <td>Giữ nguyên (1 luồng WAL, key theo khoá chính)</td>
      <td><strong>Dễ đảo thứ tự!</strong> 2 relay dùng <code>SKIP LOCKED</code> có thể đẩy tin #2 trước #1</td>
      <td><strong>Giữ tuyệt đối theo từng key (khi số partition không đổi)</strong> (thứ tự commit WAL + Kafka key = <code>aggregateid</code>)</td>
    </tr>
    <tr>
      <td><strong>Độ trễ (DB commit → broker)</strong></td>
      <td>Vài mili-giây (stream WAL)</td>
      <td>Bằng chu kỳ quét (vài trăm ms), trừ khi ghép thêm <code>LISTEN/NOTIFY</code></td>
      <td>Vài mili-giây (stream WAL)</td>
    </tr>
    <tr>
      <td><strong>Hạ tầng cần vận hành</strong></td>
      <td>Cần Kafka Connect + Debezium</td>
      <td>Gọn nhất — chỉ app + CSDL</td>
      <td>Cần Kafka Connect + Debezium (sẵn có ở công ty chạy Kafka)</td>
    </tr>
    <tr>
      <td><strong>Phù hợp nhất cho</strong></td>
      <td>Projection nội bộ cùng một đội (search index, cache, data lake thô)</td>
      <td>Hệ vừa/nhỏ, BullMQ/RabbitMQ chưa muốn gánh Kafka Connect</td>
      <td>Sự kiện miền xuyên đội trong hệ microservices dùng Kafka</td>
    </tr>
  </tbody>
</table>

<p>Khoan đã: vậy <strong>Kafka Transaction (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>)</strong> có giải quyết được ghi PostgreSQL + gửi Kafka cùng lúc không? Câu trả lời là <strong>KHÔNG</strong> — đây là hiểu nhầm cực kỳ phổ biến ở người mới học. Transaction của Kafka chỉ bọc nguyên tử chu trình đọc–xử lý–ghi <em>nội bộ bên trong Kafka</em>, không bao trùm được PostgreSQL. Hễ PostgreSQL là nguồn dữ liệu gốc và Kafka là trục sự kiện, Transactional Outbox là con đường chuẩn mực để dứt điểm lỗi ghi hai nơi mà không cần giao dịch phân tán hai pha (2PC / XA) chậm chạp và mong manh.</p>

<h3>2. Thiết kế bảng outbox cho Debezium — và chứng minh tính nguyên tử + mẹo INSERT+DELETE trên PostgreSQL 14 thật</h3>
<p>Khác với bảng outbox kiểu quét định kỳ (phải có cột <code>sent_at</code> và partial index <code>WHERE sent_at IS NULL</code>), bảng outbox dùng với CDC <strong>không bao giờ bị relay chạy <code>UPDATE</code> đánh dấu đã gửi</strong>! Debezium tự ghi nhớ vị trí đã đọc bằng mốc <code>confirmed_flush_lsn</code> trên replication slot của PostgreSQL (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>). Nhờ vậy bảng <code>outbox_events</code> cực gọn, khớp thẳng các cột chuẩn mà <code>OutboxEventRouter</code> của Debezium mong đợi:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">id (UUID PK)</span><span class="lz-v">Mã sự kiện duy nhất do ứng dụng sinh ra. Được đặt tự động vào Kafka header <code>id</code> để mọi consumer chống trùng khi phát lại (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">aggregatetype (TEXT + CHECK)</span><span class="lz-v">Nhóm thực thể nghiệp vụ (vd <code>equipment_loan</code>, <code>room_booking</code>). Quyết định tên topic Kafka đích qua <code>route.topic.replacement</code>. Luôn khoá danh sách hợp lệ bằng ràng buộc <code>CHECK</code>!</span></div>
  <div class="lz-layer"><span class="lz-k">aggregateid (TEXT)</span><span class="lz-v">Mã thực thể cụ thể (vd <code>LN-401</code>). Trở thành <strong>Kafka key</strong> để mọi sự kiện của cùng lượt mượn <code>LN-401</code> rơi vào cùng một partition đúng thứ tự commit (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">type (TEXT)</span><span class="lz-v">Tên sự kiện miền ở thì quá khứ (vd <code>EquipmentLoanApproved</code>, <code>EquipmentLoanReturned</code> — <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Bài 5.1</a>). Đưa vào Kafka header <code>eventType</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">payload (JSONB)</span><span class="lz-v">Hợp đồng sự kiện công khai, sạch sẽ — không bê nguyên cột nội bộ, không nhét dữ liệu cá nhân thừa. Trở thành phần thân (value) của bản ghi Kafka.</span></div>
  <div class="lz-layer"><span class="lz-k">trace_id &amp; created_at</span><span class="lz-v">Cột siêu dữ liệu (metadata) tuỳ chọn được đẩy vào Kafka header qua <code>table.fields.additional.placement</code> để lần dấu xuyên dịch vụ (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>).</span></div>
</div>

<p>Giờ tới một kỹ thuật PostgreSQL + CDC hơi ngược trực giác nhưng khiến hầu hết lập trình viên bất ngờ khi thấy tận mắt: <strong>vì Debezium đọc cuốn nhật ký WAL chứ KHÔNG quét bảng dữ liệu sống, giao dịch của bạn có thể <code>INSERT</code> một dòng vào <code>outbox_events</code> rồi <code>DELETE</code> ngay chính dòng đó TRƯỚC KHI <code>COMMIT</code>!</strong> Khoan — dòng đó sống chưa đầy một mili-giây mà PostgreSQL vẫn phát đủ bản ghi <code>INSERT</code> qua logical decoding sao? Ta không đoán mà kiểm chứng THẬT trên PostgreSQL 14.19 (dùng <code>cong-cu/pg-tam.mjs</code> đã dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>), kèm hai phép thử nữa: (2) giao dịch <code>ROLLBACK</code> phát đúng 0 sự kiện qua logical decoding, và (3) đổi tên cột + <code>UPDATE</code> bảng nội bộ <code>lab_equipment_loans</code> phát đúng 0 bản ghi lọt qua publication của outbox!</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-7-3-outbox/01-pg-outbox-cdc-that.mjs (trích đoạn — bản đầy đủ trong chay/kafka-7-3-outbox/)</span>
<span class="tok-comment">// Chạy: node chay/kafka-7-3-outbox/01-pg-outbox-cdc-that.mjs (cần cong-cu/pg-tam.mjs dựng ở Bài 0.2)</span>
import { batPgTam } from '../../cong-cu/pg-tam.mjs';

const pg = await batPgTam(20044, { conf: ['wal_level=logical', 'max_replication_slots=4', 'max_wal_senders=4'] });
try {
  pg.psql(&#96;
    CREATE TABLE lab_equipment_loans (
      loan_id TEXT PRIMARY KEY, student_id TEXT NOT NULL, device_code TEXT NOT NULL,
      locker_code TEXT NOT NULL, status TEXT NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE outbox_events (
      id UUID PRIMARY KEY,
      aggregatetype TEXT NOT NULL CHECK (aggregatetype IN ('equipment_loan', 'room_booking')),
      aggregateid TEXT NOT NULL, type TEXT NOT NULL, payload JSONB NOT NULL,
      trace_id TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE PUBLICATION labflow_outbox_pub FOR TABLE outbox_events;
  &#96;);
  pg.psql(&#96;SELECT pg_create_logical_replication_slot('labflow_outbox_slot', 'test_decoding');&#96;);

  <span class="tok-comment">// [1] COMMIT: INSERT bảng nghiệp vụ + INSERT outbox + DELETE outbox ngay trong CÙNG 1 transaction</span>
  pg.psql(&#96;
    BEGIN;
    INSERT INTO lab_equipment_loans (loan_id, student_id, device_code, locker_code, status)
    VALUES ('LN-401', 'SE182041', 'OSC-RIGOL-02', 'CAB-A3', 'APPROVED');
    INSERT INTO outbox_events (id, aggregatetype, aggregateid, type, payload, trace_id)
    VALUES ('11111111-1111-4111-8111-111111111401', 'equipment_loan', 'LN-401', 'EquipmentLoanApproved',
      '{"loanId":"LN-401","studentId":"SE182041","deviceCode":"OSC-RIGOL-02","status":"APPROVED"}'::jsonb, 'tr-9001');
    DELETE FROM outbox_events WHERE id = '11111111-1111-4111-8111-111111111401';
    COMMIT;
  &#96;);
  <span class="tok-comment">// [2] ROLLBACK: lỗi nghiệp vụ hoàn tác CẢ HAI bảng -&gt; WAL vẫn ghi nhưng logical decoding phát 0 sự kiện</span>
  <span class="tok-comment">// [3] ALTER TABLE lab_equipment_loans RENAME COLUMN locker_code TO cabinet_slot -&gt; 0 sự kiện pgoutput</span>
} finally { await pg.tat(); }</code></pre>

<div class="out">=== PostgreSQL THẬT 14.19 (Homebrew) (cổng 20044, wal_level=logical, KEEP_ROWS=0) ===

[1] Giao dịch COMMIT: duyệt mượn máy hiện sóng LN-401 + ghi outbox_events
  Số dòng đang nằm trong lab_equipment_loans : 1
  Số dòng đang nằm trong outbox_events       : 0
  WAL trên slot (tổng dòng)                  : 5 (outbox INSERT=1, DELETE=1)
  WAL -&gt; 0/176AFE0 | table public.outbox_events: INSERT: id[uuid]:'11111111-1111-4111-8111-111111111401' aggregatetype[text]:'equipment_loan' aggregateid[text] ...
  WAL -&gt; 0/176B178 | table public.outbox_events: DELETE: id[uuid]:'11111111-1111-4111-8111-111111111401'

[2] Giao dịch ROLLBACK: tạo LN-402 + ghi outbox rồi gặp lỗi nghiệp vụ -&gt; ROLLBACK
  LN-402 có trong lab_equipment_loans        : 0
  Số dòng WAL logical decoding phát ra       : 0 (0 tin ma!)

[3] Refactor bảng nội bộ (RENAME COLUMN + UPDATE) và kiểm tra slot pgoutput chỉ xuất bản outbox_events
  Giá trị cột mới cabinet_slot của LN-401    : CAB-A9
  Bản ghi I/U/D lọt qua labflow_outbox_pub   : 0 (hợp đồng sự kiện hoàn toàn bất biến!)</div>

<p>Đọc kỹ ba kết quả chạy thật trên PostgreSQL 14.19 (đo trên máy soạn macOS arm64, PostgreSQL 14.19, Node v22.23.3 — giá trị LSN cụ thể trên máy bạn sẽ khác):</p>
<ul>
  <li><strong>Kết quả 1:</strong> Bảng <code>outbox_events</code> có đúng <strong>0 dòng sống</strong>, thế nhưng logical decoding từ WAL vẫn phát trọn vẹn bản ghi <code>INSERT</code> tại LSN <code>0/176AFE0</code> (kèm bản ghi <code>DELETE</code> tại <code>0/176B178</code> mà <code>OutboxEventRouter</code> của Debezium sẽ lẳng lặng bỏ qua). Vì sao dòng thống kê in <code>WAL trên slot (tổng dòng): 5</code>? 5 dòng đó gồm đúng: <code>BEGIN</code> + <code>INSERT</code> vào <code>lab_equipment_loans</code> + <code>INSERT</code> vào <code>outbox_events</code> + <code>DELETE</code> trên <code>outbox_events</code> + <code>COMMIT</code>. Bước <code>[1]</code> dùng plugin <code>test_decoding</code> chỉ để in dạng chữ dễ đọc (plugin này bỏ qua mọi <code>PUBLICATION</code>); trên production, Debezium dùng <code>pgoutput</code> có lọc theo publication như bước <code>[3]</code> chứng minh nên bảng nghiệp vụ hoàn toàn không lọt ra ngoài. Nhờ vậy bảng outbox không phình dòng sống, và lần snapshot ban đầu khi Debezium mới chạy gần như tức thì vì bảng trống!</li>
  <li><strong>Kết quả 2:</strong> Khi giao dịch mượn thiết bị <code>LN-402</code> bị <code>ROLLBACK</code>, PostgreSQL lọc sạch toàn bộ giao dịch đó khỏi luồng giải mã logic — <strong>0 tin ma</strong> có thể lọt ra Kafka.</li>
  <li><strong>Kết quả 3:</strong> Ta đổi tên cột <code>locker_code</code> thành <code>cabinet_slot</code> và chạy <code>UPDATE</code> trên <code>lab_equipment_loans</code>. Vì <code>labflow_outbox_pub</code> chỉ xuất bản duy nhất bảng <code>outbox_events</code>, đúng <strong>0</strong> bản ghi <code>pgoutput</code> lọt ra ngoài — đội backend thoải mái refactor bảng nội bộ mà không làm hỏng bất kỳ consumer Kafka nào!</li>
</ul>

<h3>3. Bên trong Debezium OutboxEventRouter SMT — định tuyến, partition key, header và hỏng thế nào khi cấu hình sai</h3>
<p>Nếu không gắn bộ biến đổi, Debezium đọc bảng <code>public.outbox_events</code> sẽ ném mọi sự kiện chung vào một topic thô <code>labflow-cdc.public.outbox_events</code> bọc trong phong bì dài ngoằng <code>before/after/op/source</code> như <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>. Debezium tích hợp sẵn một bộ biến đổi từng bản ghi (Single Message Transform — SMT, đã học ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a>) tên là <code>io.debezium.transforms.outbox.EventRouter</code> để "gọt vỏ" và định tuyến từng dòng WAL ngay bên trong Kafka Connect:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lọc loại thao tác (<code>op</code>)</div><div class="lz-nsub">Chỉ xử lý <code>INSERT</code> (<code>c</code> / <code>r</code>). Tự động bỏ qua <code>DELETE</code> (<code>d</code>) nên kỹ thuật <code>INSERT+DELETE</code> không sinh nhiễu xoá hay tombstone. Nếu ai đó chạy <code>UPDATE</code> (<code>u</code>) lên bảng outbox, mặc định router ghi log cảnh báo và bỏ qua (<code>table.op.invalid.behavior=warn</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Định tuyến topic động</div><div class="lz-nsub">Đọc giá trị cột <code>aggregatetype</code> (mặc định của <code>route.by.field</code>) rồi thay vào mẫu <code>route.topic.replacement</code> (mặc định <code>outbox.event.&#36;{routedByValue}</code>, có thể tuỳ biến thành <code>labflow.events.&#36;{routedByValue}.v1</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chọn Partition Key &amp; mở rộng Payload</div><div class="lz-nsub">Gán Kafka key = <code>aggregateid</code> (giữ chặt thứ tự từng thực thể trong cùng một partition) và Kafka value = <code>payload</code>. Bật <code>table.expand.json.payload=true</code> để biến cột <code>JSONB</code> của PostgreSQL thành JSON có cấu trúc thay vì chuỗi JSON lồng chuỗi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gắn Kafka Headers</div><div class="lz-nsub">Tự động đưa cột <code>id</code> vào header <code>id</code> (khoá chống trùng cho consumer!), và ánh xạ thêm cột phụ bằng <code>table.fields.additional.placement=type:header:eventType,trace_id:header:traceId</code>.</div></div></div>
</div>

<p>Bây giờ hãy chạy một chương trình <strong>mô phỏng thuần Node.js</strong> (chạy ngay trên máy bạn không cần broker Kafka) đặt 2 polling relay dùng <code>FOR UPDATE SKIP LOCKED</code> cạnh CDC + <code>OutboxEventRouter</code> trên cùng 8 sự kiện vòng đời của LabFlow, rồi cố tình phá 3 chỗ cấu hình/sự cố để đếm tận mắt thiệt hại:</p>

<pre><code class="language-bash"><span class="tok-comment"># Mô phỏng thuần Node.js — chạy ngay trên mọi máy có Node 22+</span>
node chay/kafka-7-3-outbox/02-mo-phong-outbox-event-router.mjs</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]

=== A. 2 Polling Relay (FOR UPDATE SKIP LOCKED) trên 8 dòng outbox ===
  Tổng sự kiện đã đẩy        : 8
  Số lần ĐẢO THỨ TỰ (kịch bản dựng sẵn B đẩy trước A): 1
    ! LN-101: seq 1 đến SAU seq 2
  Số query rỗng khi im 10p   : 2400 câu SELECT (2 relay x 2 lần/giây)

=== B. CDC WAL + OutboxEventRouter SMT (table.field.event.key=aggregateid) ===
  Bản ghi WAL đầu vào        : 17 (8 INSERT + 8 DELETE + 1 UPDATE)
  Router lọc bỏ op='d'       : 8 | cảnh báo bỏ qua op='u': 1
  Kích thước (envelope giả lập rút gọn)              : 2376 bytes -&gt; 374 bytes (sau router)
  Topic labflow.events.equipment_loan.v1: 6 tin | ánh xạ partition: LN-102-&gt;P[0], LN-101-&gt;P[2]
  Topic labflow.events.room_booking.v1: 2 tin | ánh xạ partition: BK-501-&gt;P[0]
  Aggregate bị rải nhiều partition (mất thứ tự): 0

=== C. Kiểm thử 3 lỗi thực chiến ===
  [C1] Đặt sai key=id (UUID): LN-101 rơi vào partition [0,2], LN-102 rơi vào [0,1]
  [C2] Quên expand.json.payload: typeof value=string | mẫu="{&#92;"loanId&#92;":&#92;"LN-102&#92;",&#92;"seq&#92;":1,&#92;"depositVnd&#92;":300000}"
  [C3] Connector sập trước commit LSN -&gt; replay 3 tin (tổng giao 9 tin cho 6 sự kiện gốc):
       Consumer ngây thơ    : xử lý=9 | tổng giữ cọc=1300000 VND (TRÙNG!)
       Consumer idempotent  : áp dụng=6 | bỏ qua trùng=3 | tổng giữ cọc=800000 VND (CHÍNH XÁC)</div>

<p>Đọc kỹ từng <strong>kịch bản dựng sẵn</strong> trong lần chạy mô phỏng trên — đây là các tình huống cố tình dàn dựng để minh hoạ cơ chế lỗi (không phải tần suất đo từ production thật):</p>
<ul>
  <li><strong>Phần A (Kịch bản dựng sẵn minh hoạ cơ chế <code>SKIP LOCKED</code> đảo thứ tự):</strong> Để mô phỏng Relay A bị khựng GC/mạng, mã nguồn cố tình cho Relay B đẩy xong trước Relay A (nên con số <code>1</code> là kết quả của kịch bản dựng sẵn chứ không phải tần suất đo thật): Relay A khoá dòng <code>LN-101</code> seq 1 (<code>LoanRequested</code>) rồi khựng lại, còn Relay B bỏ qua dòng đang khoá, lấy luôn <code>LN-101</code> seq 2 (<code>LoanApproved</code>) đẩy lên Kafka trước. Đồng thời, chỉ 10 phút im ắng đã đốt <strong>2.400 câu <code>SELECT</code> rỗng</strong> vào CSDL (2 relay × 2 lần/giây).</li>
  <li><strong>Phần B (CDC + <code>OutboxEventRouter</code>):</strong> Trong 17 bản ghi WAL đầu vào (8 lệnh thêm + 8 lệnh xoá + 1 lệnh sửa tay lạc loài), router bỏ sạch 8 lệnh xoá, cảnh báo 1 lệnh sửa, gọt bỏ phần phong bì CDC <code>before</code>/<code>after</code>/<code>op</code>/<code>source</code> để chỉ giữ lại phần <code>payload</code> nghiệp vụ gọn gàng (lưu ý: con số <code>2.376 → 374 byte</code> trong mô phỏng chỉ so với envelope giả lập rút gọn của script, không phải phép đo envelope Debezium thật), định tuyến vào 2 topic miền và có đúng <strong>0</strong> thực thể bị rải nhiều partition. (Số hiệu partition trong mô phỏng dùng hàm băm minh hoạ — trên client Kafka thật dùng <code>murmur2(key) % số partition</code> nên số hiệu cụ thể sẽ khác, nhưng tính chất giống hệt: cùng key ⇒ cùng partition khi số partition không đổi.)</li>
  <li><strong>Phần C (3 lỗi thực chiến):</strong>
    <ol>
      <li><strong>[C1] Đặt nhầm key là <code>id</code> (UUID) thay vì <code>aggregateid</code>:</strong> Mỗi sự kiện có một UUID khác nhau, làm <code>LN-101</code> văng sang cả partition <code>[0,2]</code> và <code>LN-102</code> văng sang <code>[0,1]</code>. Khi sự kiện của cùng một thực thể bị tách ra nhiều partition, Kafka không còn đảm bảo thứ tự giữa chúng — hai consumer đọc song song hoàn toàn <em>có thể</em> xử lý <code>LoanReturned</code> trước cả <code>LoanApproved</code>!</li>
      <li><strong>[C2] Quên bật <code>table.expand.json.payload=true</code>:</strong> Cột <code>JSONB</code> bị đóng gói thành chuỗi JSON thoát dấu nháy (<code>typeof value=string</code>), khiến consumer nào gọi đọc trường trực tiếp vỡ ngay lập tức nếu không gọi <code>JSON.parse()</code> hai lần.</li>
      <li><strong>[C3] Connector sập ngay trước khi commit <code>confirmed_flush_lsn</code>:</strong> Outbox + CDC đảm bảo giao <strong>ít nhất một lần (at-least-once — <a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Bài 4.1</a>)</strong>, không có phép màu exactly-once xuyên qua CSDL ngoài! Trong kịch bản giả lập phát lại 3 sự kiện cuối, consumer giữ cọc ngây thơ trừ tới <strong>1.300.000 VND</strong> thay vì <strong>800.000 VND</strong> — còn consumer idempotent kiểm tra Kafka header <code>id</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>) bỏ qua trọn 3 bản trùng và giữ đúng <strong>800.000 VND</strong>.</li>
    </ol>
  </li>
</ul>

<div class="callout warn"><p><strong>Ranh giới chính xác của đảm bảo thứ tự trong Outbox + CDC:</strong> Kafka chỉ đảm bảo thứ tự tuyệt đối <strong>trong phạm vi MỘT partition</strong>. Thứ tự sẽ bị phá vỡ trong hai trường hợp bạn phải lường trước: (1) <strong>đổi số partition</strong> của topic đích làm thay đổi kết quả <code>murmur2(key) % số partition</code>, khiến sự kiện mới của một <code>aggregateid</code> cũ chạy sang partition khác trong khi sự kiện cũ vẫn đang chờ đọc ở partition cũ; và (2) <strong>hai thực thể khác <code>aggregatetype</code></strong> (vd <code>equipment_loan</code> và <code>room_booking</code>) bị định tuyến sang <strong>hai topic Kafka khác nhau</strong>, nên kể cả khi cùng ghi trong một giao dịch PostgreSQL, consumer đọc hai topic đó cũng <em>không có bất kỳ đảm bảo thứ tự nào giữa hai topic</em>. Nếu hai sự kiện bắt buộc phải theo thứ tự nhau, hãy đặt chúng chung topic, chung key <code>aggregateid</code> và giữ nguyên số partition.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt nhầm UUID sự kiện vào cột <code>aggregateid</code> hoặc cấu hình <code>table.field.event.key=id</code>.</strong> Nhiều bạn quen tư duy khoá chính CSDL nên nghĩ "key phải duy nhất cho từng tin nhắn". Trong Kafka, key KHÔNG phải mã định danh tin nhắn — nó là <strong>khoá gom nhóm giữ thứ tự</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>). Hãy để UUID duy nhất ở cột <code>id</code> (biến thành header <code>id</code> để consumer chống trùng), còn mã thực thể nghiệp vụ (<code>loanId</code>, <code>bookingId</code>, <code>orderId</code>) đặt ở cột <code>aggregateid</code> để giữ thứ tự theo từng thực thể!</p></div>

<h3>4. Dọn bảng outbox trên PostgreSQL 14 thật: INSERT+DELETE vs Chia phân vùng RANGE theo ngày</h3>
<p>Nếu hệ thống ghi 500.000 sự kiện mỗi ngày vào <code>outbox_events</code>, giữ nguyên mãi sẽ dẫn tới hai rắc rối: phình đĩa và làm chậm snapshot ban đầu nếu một ngày phải dựng lại connector Debezium. Làm sao giữ <code>outbox_events</code> luôn nhẹ mà không đụng tường với cơ chế MVCC của PostgreSQL (xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">bài 14.3 khoá PostgreSQL về VACUUM và bloat</a>)? Ngành phần mềm có hai chiến lược đã kiểm chứng — hãy đo THẬT cả hai so với append-only trên PostgreSQL 14.19 với 1.000 sự kiện (cổng <code>20045</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-7-3-outbox/03-pg-outbox-bao-tri-that.mjs (trích đoạn — bản đầy đủ trong chay/kafka-7-3-outbox/)</span>
<span class="tok-comment">// So sánh: (1) Append-only, (2) INSERT + DELETE cùng tx, (3) RANGE partition theo ngày + DROP TABLE</span>
<span class="tok-comment">// Đồng thời kiểm chứng publish_via_partition_root = true vs false trên pgoutput!</span>
pg.psql(&#96;
  CREATE TABLE outbox_partitioned (
    id BIGINT NOT NULL, aggregatetype TEXT NOT NULL, aggregateid TEXT NOT NULL,
    type TEXT NOT NULL, payload JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (id, created_at)
  ) PARTITION BY RANGE (created_at);
  CREATE TABLE outbox_p_day1 PARTITION OF outbox_partitioned
    FOR VALUES FROM ('2026-12-26 00:00:00+00') TO ('2026-12-27 00:00:00+00');
  CREATE TABLE outbox_p_day2 PARTITION OF outbox_partitioned
    FOR VALUES FROM ('2026-12-27 00:00:00+00') TO ('2026-12-28 00:00:00+00');
  CREATE PUBLICATION pub_outbox_root FOR TABLE outbox_partitioned WITH (publish_via_partition_root = true);
  CREATE PUBLICATION pub_outbox_leaf FOR TABLE outbox_partitioned WITH (publish_via_partition_root = false);
&#96;);</code></pre>

<div class="out">=== PostgreSQL THẬT 14.19 (Homebrew) (cổng 20045) — So sánh 3 chiến lược bảo trì Outbox (1000 sự kiện) ===

[1] Append-only (không dọn):
    Thống kê bảng : live=1000 | heap=264 kB | total(heap+index)=336 kB
    WAL sinh ra   : 354968 bytes

[2] INSERT + DELETE trong cùng transaction:
    Trước VACUUM  : live=0 | heap=264 kB | total(heap+index)=336 kB
    Sau VACUUM    : live=0 | heap=0 bytes | total(heap+index)=64 kB
    WAL sinh ra   : 426976 bytes (gấp 1.20x so với Append-only)

[3] RANGE Partition theo ngày + publish_via_partition_root + DROP TABLE phân vùng cũ:
    pgoutput (publish_via_partition_root=true)  : outbox_partitioned=1000
    pgoutput (publish_via_partition_root=false) : outbox_p_day1=500, outbox_p_day2=500
    Tổng dung lượng 2 ngày trước DROP           : 400 kB
    Sau DROP TABLE outbox_p_day1                : 500 dòng còn lại | size còn lại=200 kB
    WAL sinh ra                                 : 363432 bytes</div>

<p>Dừng lại đọc kỹ từng con số đo thật trên PostgreSQL 14.19 (đo trên máy soạn macOS arm64, PostgreSQL 14.19, Node v22.23.3 — số byte cụ thể có thể xê dịch nhẹ theo nền tảng):</p>
<ul>
  <li><strong>Chiến lược 2 (<code>INSERT + DELETE</code> trong cùng giao dịch):</strong> Số dòng sống luôn là <code>0</code>! Trước <code>VACUUM</code>, xác dòng chết vẫn chiếm <code>264 kB</code> phần heap; sau <code>VACUUM</code>, các trang trống ở cuối bảng được cắt gọn về đúng <code>heap=0 bytes</code> (chỉ còn <code>64 kB</code> của index khoá chính). Cái giá phải trả: phát sinh thêm WAL cho lệnh <code>DELETE</code> — trong demo này (1.000 dòng, payload nhỏ ~120 ký tự trên PostgreSQL 14), lượng WAL tăng <strong>1,20×</strong> (<code>426.976</code> so với <code>354.968 byte</code>); payload càng lớn thì tỉ lệ này càng tiến gần 1× (vì với <code>REPLICA IDENTITY</code> mặc định, lệnh <code>DELETE</code> chủ yếu ghi khoá/metadata dòng). Ngoài ra autovacuum phải chạy đều và bạn không còn lưu vết SQL trong bảng outbox để tra cứu nhanh.</li>
  <li><strong>Chiến lược 3 (Chia phân vùng <code>PARTITION BY RANGE (created_at)</code> theo ngày + xoá phân vùng cũ — xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-4-phan-manh">bài 15.4 khoá PostgreSQL về phân vùng bảng</a>):</strong> Lượng WAL gần như ngang append-only (<code>363.432 byte</code>), vẫn giữ lại 1–7 ngày sự kiện để kiểm tra khi debug, và khi xoá phân vùng cũ (<code>DROP TABLE outbox_p_day1</code>), đĩa thu hồi dung lượng (<code>400 kB → 200 kB</code>) với <strong>0 dead tuple</strong> và <strong>không cần <code>VACUUM FULL</code></strong>. Lưu ý quan trọng khi chạy tải ghi cao: gọi trực tiếp <code>DROP TABLE</code> trên phân vùng đang gắn vào bảng cha vẫn lấy khoá <code>ACCESS EXCLUSIVE</code> trên bảng cha trong chốc lát (có thể làm khựng lượt ghi đồng thời hoặc xếp hàng sau truy vấn chạy lâu) — trên PostgreSQL 14+, hãy tách an toàn bằng <code>ALTER TABLE outbox_partitioned DETACH PARTITION outbox_p_day1 CONCURRENTLY;</code> trước rồi mới chạy <code>DROP TABLE outbox_p_day1;</code>. (Và tuyệt đối không tách/xoá phân vùng khi replication slot của Debezium chưa đọc vượt qua — luôn giữ đệm ít nhất 24–72 giờ và kiểm tra lag trước khi dọn.)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chia phân vùng cho <code>outbox_events</code> nhưng quên <code>WITH (publish_via_partition_root = true)</code>.</strong> Nhìn lại hai dòng <code>pgoutput</code> của Demo 3 ở trên: mặc định của PostgreSQL là <code>publish_via_partition_root = false</code>, khiến mọi lệnh <code>INSERT</code> phát ra dưới tên các bảng con (<code>outbox_p_day1=500, outbox_p_day2=500</code>)! Nếu cấu hình Debezium ghi <code>table.include.list=public.outbox_partitioned</code>, Debezium thấy tên bảng con KHÔNG khớp danh sách nên <strong>âm thầm bỏ rơi 100% sự kiện</strong>! Bật <code>WITH (publish_via_partition_root = true)</code> (có từ PostgreSQL 13) buộc PostgreSQL gom toàn bộ 1.000 lệnh <code>INSERT</code> về đúng tên bảng cha <code>outbox_partitioned=1000</code>.</p></div>

<h3>5. Cấu hình &amp; mã nguồn production: PostgreSQL DDL, JSON Debezium, Node.js (Prisma), Spring Boot và Consumer idempotent</h3>
<p>Dưới đây là trọn bộ ghép nối 4 tầng chuẩn production. <em>(Các đoạn mã sau không chạy trong bài — cần cụm Kafka + Kafka Connect + Debezium dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a> cùng Prisma/Spring Boot; hành vi WAL PostgreSQL và <code>OutboxEventRouter</code> tương đương đã chạy thật ở Demo 1, 2 và 3 phía trên.)</em></p>

<h4>5.1. PostgreSQL DDL + Publication tối thiểu quyền</h4>
<pre><code class="language-sql"><span class="tok-comment">-- 1. Bảng outbox riêng kèm ràng buộc CHECK chặn tấn công topic injection</span>
CREATE TABLE public.outbox_events (
  id             UUID PRIMARY KEY,
  aggregatetype  TEXT NOT NULL CHECK (aggregatetype IN ('equipment_loan', 'room_booking')),
  aggregateid    TEXT NOT NULL,
  type           TEXT NOT NULL,
  payload        JSONB NOT NULL,
  trace_id       TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

<span class="tok-comment">-- 2. Bảng heartbeat (Bài 7.2) để giờ vắng khách không bị kẹt WAL trên replication slot</span>
CREATE TABLE public.debezium_heartbeat (
  id INT PRIMARY KEY,
  ts TIMESTAMPTZ NOT NULL DEFAULT now()
);

<span class="tok-comment">-- 3. Publication chỉ xuất bản outbox_events và heartbeat</span>
<span class="tok-comment">-- Nếu chia PARTITION BY RANGE (created_at): phải đổi thành PRIMARY KEY (id, created_at) VÀ thêm WITH (publish_via_partition_root = true)</span>
CREATE PUBLICATION labflow_outbox_pub
  FOR TABLE public.outbox_events, public.debezium_heartbeat;</code></pre>
<p><em>Lưu ý khi chia partition:</em> DDL ở trên đặt <code>id UUID PRIMARY KEY</code> cho bảng không phân vùng (vd chiến lược <code>INSERT+DELETE</code>). Nếu chuyển sang <code>PARTITION BY RANGE (created_at)</code>, PostgreSQL bắt buộc mọi <code>PRIMARY KEY</code> phải chứa cột phân vùng — bạn PHẢI đổi thành <code>PRIMARY KEY (id, created_at)</code> (giống <code>outbox_partitioned</code> ở Demo 3) VÀ thêm <code>WITH (publish_via_partition_root = true)</code> vào publication. Phía consumer vẫn chống trùng hoàn toàn bằng Kafka header <code>id</code> (UUID sự kiện).</p>

<h4>5.2. Cấu hình JSON Debezium PostgreSQL Connector + OutboxEventRouter SMT</h4>
<p>Chú ý hai tham chiếu bí mật <code>&#36;{file:/etc/kafka-connect/secrets/pg.properties:user}</code> dưới đây: chúng chỉ hoạt động khi Kafka Connect Worker đã bật <code>FileConfigProvider</code> (<code>config.providers=file</code> và <code>config.providers.file.class=org.apache.kafka.common.config.provider.FileConfigProvider</code> — đã cấu hình ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a>). Nếu thiếu hai dòng đó ở phía worker, Connect sẽ truyền nguyên chuỗi <code>&#36;{file:...}</code> làm tên đăng nhập/mật khẩu và báo lỗi xác thực PostgreSQL.</p>
<pre><code class="language-json">{
  "name": "labflow-pg-outbox-source",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "tasks.max": "1",
    "database.hostname": "postgres",
    "database.port": "5432",
    "database.user": "&#36;{file:/etc/kafka-connect/secrets/pg.properties:user}",
    "database.password": "&#36;{file:/etc/kafka-connect/secrets/pg.properties:password}",
    "database.dbname": "labflow",
    "topic.prefix": "labflow-cdc",
    "plugin.name": "pgoutput",
    "slot.name": "labflow_outbox_slot",
    "publication.name": "labflow_outbox_pub",
    "publication.autocreate.mode": "disabled",
    "table.include.list": "public.outbox_events",
    "tombstones.on.delete": "false",
    "heartbeat.interval.ms": "10000",
    "heartbeat.action.query": "INSERT INTO public.debezium_heartbeat (id, ts) VALUES (1, now()) ON CONFLICT (id) DO UPDATE SET ts = EXCLUDED.ts",

    "transforms": "outbox",
    "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter",
    "transforms.outbox.route.by.field": "aggregatetype",
    "transforms.outbox.route.topic.replacement": "labflow.events.&#36;{routedByValue}.v1",
    "transforms.outbox.table.field.event.id": "id",
    "transforms.outbox.table.field.event.key": "aggregateid",
    "transforms.outbox.table.field.event.payload": "payload",
    "transforms.outbox.table.expand.json.payload": "true",
    "transforms.outbox.table.fields.additional.placement": "type:header:eventType,trace_id:header:traceId",
    "transforms.outbox.table.op.invalid.behavior": "warn",

    "key.converter": "org.apache.kafka.connect.storage.StringConverter",
    "value.converter": "org.apache.kafka.connect.json.JsonConverter",
    "value.converter.schemas.enable": "false"
  }
}</code></pre>

<h4>5.3. Phía dịch vụ API phát sự kiện — Node.js (Prisma) và Java (Spring Boot)</h4>
<p>Hãy để ý điều <strong>không có mặt</strong> trong cả hai đoạn mã dưới đây: hoàn toàn KHÔNG có KafkaJS producer và KHÔNG có <code>KafkaTemplate</code> trong dịch vụ API! Dịch vụ API chỉ phụ thuộc duy nhất vào PostgreSQL — kể cả khi cụm Kafka bảo trì hoặc chập chờn, sinh viên vẫn đặt mượn thiết bị thành công mượt mà. Cả hai đoạn mã ghi vào bảng <code>lab_equipment_loans</code> đúng theo DDL đã định nghĩa ở Demo 1 (Mục 2), gồm cả cột <code>locker_code NOT NULL</code>.</p>

<pre><code class="language-typescript"><span class="tok-comment">// Node.js + TypeScript + Prisma (dịch vụ API KHÔNG cần thư viện KafkaJS!)</span>
import crypto from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function approveEquipmentLoan(
  loanId: string, studentId: string, deviceCode: string, lockerCode: string, traceId: string
) {
  const eventId = crypto.randomUUID();
  return prisma.&#36;transaction(async (tx) =&gt; {
    const loan = await tx.labEquipmentLoan.create({
      data: { loanId, studentId, deviceCode, lockerCode, status: 'APPROVED' },
    });
    await tx.outboxEvent.create({
      data: {
        id: eventId,
        aggregatetype: 'equipment_loan',
        aggregateid: loanId,
        type: 'EquipmentLoanApproved',
        payload: { loanId, studentId, deviceCode, depositVnd: 500000, status: 'APPROVED' },
        traceId,
      },
    });
    <span class="tok-comment">// Chiến lược INSERT+DELETE: bỏ dòng dưới nếu bạn chọn chia RANGE partition theo ngày</span>
    await tx.outboxEvent.delete({ where: { id: eventId } });
    return loan;
  });
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java + Spring Boot (KHÔNG cần KafkaTemplate trên luồng ghi!)</span>
@Service
public class EquipmentLoanService {
    private final JdbcClient db;
    private final ObjectMapper json;

    public EquipmentLoanService(JdbcClient db, ObjectMapper json) {
        this.db = db;
        this.json = json;
    }

    @Transactional
    public void approveLoan(String loanId, String studentId, String deviceCode, String lockerCode, String traceId) throws Exception {
        UUID eventId = UUID.randomUUID();
        db.sql("INSERT INTO lab_equipment_loans (loan_id, student_id, device_code, locker_code, status) VALUES (?, ?, ?, ?, 'APPROVED')")
          .params(loanId, studentId, deviceCode, lockerCode).update();

        String payload = json.writeValueAsString(Map.of(
            "loanId", loanId, "studentId", studentId, "deviceCode", deviceCode, "depositVnd", 500000, "status", "APPROVED"
        ));
        db.sql("INSERT INTO outbox_events (id, aggregatetype, aggregateid, type, payload, trace_id) VALUES (?, 'equipment_loan', ?, 'EquipmentLoanApproved', ?::jsonb, ?)")
          .params(eventId, loanId, payload, traceId).update();
        <span class="tok-comment">// Chiến lược INSERT+DELETE: bỏ dòng dưới nếu bạn chọn chia RANGE partition theo ngày</span>
        db.sql("DELETE FROM outbox_events WHERE id = ?").param(eventId).update();
    }
}</code></pre>

<h4>5.4. Phía Consumer idempotent đọc sự kiện đã định tuyến (Node.js KafkaJS)</h4>
<pre><code class="language-javascript"><span class="tok-comment">// Dịch vụ giữ cọc đọc topic labflow.events.equipment_loan.v1 (KafkaJS, Bài 6.3 + Bài 4.2)</span>
await consumer.subscribe({ topic: 'labflow.events.equipment_loan.v1', fromBeginning: false });
await consumer.run({
  eachMessage: async ({ message }) =&gt; {
    const eventId = message.headers?.id?.toString();
    const eventType = message.headers?.eventType?.toString();
    const payload = JSON.parse(message.value.toString());
    if (!eventId || eventType !== 'EquipmentLoanApproved') return;

    <span class="tok-comment">// Chống trùng TRONG CÙNG giao dịch PostgreSQL với lệnh giữ tiền cọc (Bài 4.2)</span>
    await billingDb.transaction(async (tx) =&gt; {
      const inserted = await tx.query(
        'INSERT INTO processed_events (event_id) VALUES (&#36;1) ON CONFLICT DO NOTHING RETURNING event_id',
        [eventId]
      );
      if (inserted.rowCount === 0) return; <span class="tok-comment">// Bản phát lại sau khi Debezium sập -&gt; bỏ qua an toàn</span>
      await tx.query(
        'INSERT INTO deposit_holds (loan_id, student_id, amount_vnd) VALUES (&#36;1, &#36;2, &#36;3)',
        [payload.loanId, payload.studentId, payload.depositVnd]
      );
    });
  },
});</code></pre>

<h3>6. "Nếu… thì sao", bài học thực tế từ Cloudflare &amp; cuongthai.com, và góc kẻ xấu</h3>

<h4>Nếu… thì sao?</h4>
<ul>
  <li><strong>Nếu 6 tháng sau có một dịch vụ mới ra đời cần nạp lại toàn bộ lịch sử mượn thiết bị (backfill), mà <code>outbox_events</code> đang dùng <code>INSERT + DELETE</code> thì sao?</strong> Đây là đánh đổi kiến trúc số 1 của mẫu Outbox: bảng outbox chỉ phát <em>sự kiện từ lúc này trở đi</em> (và với <code>INSERT+DELETE</code> thì bảng luôn trống!). Để khởi tạo dữ liệu cũ cho dịch vụ mới, đội ngũ thường chọn một trong ba hướng: (a) chạy một job backfill có giới hạn tốc độ đọc bảng <code>lab_equipment_loans</code> rồi chèn sự kiện tổng hợp <code>EquipmentLoanSnapshot</code> vào <code>outbox_events</code>, (b) duy trì một topic trạng thái bật log compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>), hoặc (c) kích hoạt Debezium incremental snapshot (qua bảng signal) trên một connector Raw Table CDC riêng có chứa <code>lab_equipment_loans</code>.</li>
  <li><strong>Nếu kỹ sư trực sự cố tự tay chạy <code>UPDATE outbox_events SET payload = ...</code> để sửa một trường bị sai thì sao?</strong> <code>OutboxEventRouter</code> cố tình bỏ qua thao tác <code>UPDATE</code> (với <code>table.op.invalid.behavior=warn</code>, nó ghi log cảnh báo rồi bỏ qua). Đừng bao giờ sửa dòng cũ trong bảng outbox — hãy chèn thêm một sự kiện điều chỉnh/bù trừ mới!</li>
  <li><strong>Nếu ban đêm <code>outbox_events</code> không có lượt ghi nào trong khi bảng log khác ghi hàng gigabyte WAL thì sao?</strong> Như đã chứng minh thực tế ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>, thiếu <code>heartbeat.action.query</code> sẽ khiến <code>restart_lsn</code> của replication slot bị ghim chặt và WAL chất đầy đĩa. Luôn đưa bảng <code>debezium_heartbeat</code> vào trong <code>labflow_outbox_pub</code>!</li>
</ul>

<h4>Bài học thực tế từ hệ thống thật</h4>
<ul>
  <li><strong>Cloudflare (blog kỹ thuật chính thức, 19/07/2022 — "Using Apache Kafka to process 1 trillion inter-service messages"):</strong> Cloudflare vận hành khung connector trên nền Kafka Connect xuyên 14 cụm (~330 node) và áp luật thép trên cụm Messagebus của họ: <strong>mỗi topic chỉ mang đúng MỘT kiểu thông điệp Protobuf</strong>. (Bài blog của Cloudflare không nhắc tới outbox hay CDC.) Cùng tinh thần hợp đồng topic rõ ràng đó, mẫu outbox với <code>OutboxEventRouter</code> cho mỗi aggregate một hợp đồng sự kiện miền riêng trên topic riêng thay vì xả thẳng bảng CSDL thô.</li>
  <li><strong>Sự cố thật ở <code>cuongthai.com</code>:</strong>
    <ul>
      <li>Ngày <strong>19–20/08/2026</strong>, nhiều phiên làm việc cùng bấm phát hành ứng dụng desktop ⇒ 11 lần tăng số phiên bản trong 4,5 giờ; có phiên bản đã tăng số nhưng KHÔNG BAO GIỜ được phát hành thật, lại có phiên bản bị dựng hai lượt chồng lên nhau (vì <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không khử trùng). Bản chất của sự cố ấy y hệt bài toán "trạng thái ghi sổ lệch với hành động phát ra ngoài + phát trùng": Outbox chốt trạng thái và ý định phát trong cùng một giao dịch, còn consumer idempotent khử trùng theo mã sự kiện <code>id</code> để lượt chạy thứ hai không bao giờ gây tác dụng kép.</li>
      <li>Ngày <strong>10/10/2026</strong>, chạy dev/test ở máy cá nhân với khoá R2 và email production ⇒ 98 tệp rác rơi vào bucket production và hàng chục email thật bị trả về địa chỉ giả. Với kiến trúc CDC Outbox, tai nạn tương đương là chĩa nhầm connector Debezium staging hoặc consumer group dev vào CSDL/Kafka production — luôn cô lập môi trường bằng cụm/ACL riêng và bật "hộp cát" (sandbox) cho các consumer gây tác dụng ngoài (gửi thư, thanh toán) khi không phải production.</li>
    </ul>
  </li>
</ul>

<h4>🕵️ Góc kẻ xấu (kịch bản giả định &amp; cách phòng)</h4>
<ul>
  <li><strong>Kịch bản giả định 1 — Giả mạo sự kiện qua bảng Outbox (Outbox Event Spoofing) khi cấp quyền CSDL quá rộng:</strong> Giả sử một script báo cáo bị chiếm quyền hoặc một lỗ hổng SQL Injection lại dùng chung tài khoản CSDL có quyền <code>INSERT</code> trên <code>public.outbox_events</code>. Kẻ tấn công chèn một dòng giả có <code>aggregatetype='equipment_loan'</code>, <code>type='DepositRefunded'</code> — Debezium không thể phân biệt dòng đó với dòng do dịch vụ API hợp lệ ghi, nên trung thành phát sự kiện hoàn tiền giả lên Kafka! <em>Cách phòng:</em> chỉ cấp quyền <code>INSERT</code> (và <code>DELETE</code> nếu dùng <code>INSERT+DELETE</code>) trên <code>outbox_events</code> cho đúng role PostgreSQL của dịch vụ chủ quản; tách riêng role đọc-chỉ (read-only/BI) không được chạm <code>outbox_events</code>; siết ACL Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>) để chỉ tài khoản Kafka Connect được phép ghi vào <code>labflow.events.*</code>.</li>
  <li><strong>Kịch bản giả định 2 — Tiêm tên topic (Topic Injection) qua cột <code>aggregatetype</code> + <code>auto.create.topics.enable=true</code>:</strong> Vì <code>OutboxEventRouter</code> ghép trực tiếp <code>aggregatetype</code> vào tên topic đích (<code>labflow.events.&#36;{routedByValue}.v1</code>), nếu mã nguồn thiếu kiểm tra để dữ liệu người dùng lọt vào <code>aggregatetype</code> trong khi broker giữ mặc định <code>auto.create.topics.enable=true</code> của Kafka, kẻ tấn công có thể đẻ ra hàng nghìn topic rác làm kiệt bộ nhớ metadata và file handle của broker! <em>Cách phòng:</em> luôn đặt ràng buộc <code>CHECK (aggregatetype IN (...))</code> (hoặc kiểu ENUM) trên cột <code>aggregatetype</code>, đặt <code>auto.create.topics.enable=false</code> trên broker production và giới hạn ACL của Kafka Connect trong danh sách topic được phép.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Thư viện Outbox nội bộ dùng chung:</strong> Đội nền tảng (platform team) đóng gói sẵn thư viện gọn cho cả TypeScript/Prisma lẫn Spring Boot gồm DDL chuẩn của <code>outbox_events</code>, hàm đóng gói JSON/Avro, tự động chuyền <code>traceparent</code> của OpenTelemetry vào <code>trace_id</code>, và bộ kiểm thử tích hợp Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) kiểm chứng commit ⇒ có dòng outbox, rollback ⇒ 0 dòng outbox.</li>
  <li><strong>Tách sạch khoá Kafka khỏi các pod API:</strong> Vì dịch vụ API chỉ nói chuyện với PostgreSQL, đội bảo mật không phải rải mật khẩu/chứng chỉ SASL/TLS Kafka cho hàng chục dịch vụ web — chỉ cụm Kafka Connect được cấp quyền kết nối cả PostgreSQL (role <code>REPLICATION</code>) lẫn Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</li>
  <li><strong>Tạo topic bằng GitOps + duyệt hợp đồng chặt:</strong> Cụm production đặt <code>auto.create.topics.enable=false</code>; mỗi khi thêm một <code>aggregatetype</code> mới, lập trình viên mở PR khai báo topic trong Terraform/GitOps, đăng ký schema lên Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) và bổ sung giá trị vào ràng buộc <code>CHECK</code> của PostgreSQL.</li>
  <li><strong>Dọn bảng theo lịch &amp; giám sát replication slot:</strong> Dịch vụ lưu lượng cao dùng phân vùng RANGE theo ngày (ví dụ qua <code>pg_partman</code>) với <code>PRIMARY KEY (id, created_at)</code> và <code>publish_via_partition_root=true</code>, gỡ phân vùng quá 3–7 ngày bằng <code>DETACH PARTITION ... CONCURRENTLY</code> rồi <code>DROP TABLE</code> sau khi chắc chắn lag replication slot gần bằng 0; dịch vụ lưu lượng vừa dùng <code>INSERT+DELETE</code> kết hợp chỉnh autovacuum chạy sát hơn riêng cho <code>outbox_events</code>. Vì sự cố CDC/outbox hay gặp nhất khi trực là <strong>replication slot ngừng hoạt động (<code>active = false</code>) khiến WAL bị ghim chặt và làm đầy đĩa PostgreSQL</strong>, các đội luôn thu thập số liệu từ <code>pg_replication_slots</code> (truy vấn bên dưới), báo động khẩn khi <code>active = false</code> kéo dài quá 5 phút hoặc <code>retained_wal</code> vượt ngưỡng cho phép (vd cảnh báo &gt; 1–2 GiB, gọi trực &gt; 5–10 GiB hoặc &gt; 10–20% dung lượng đĩa trống <code>pg_wal</code>), đồng thời đặt trần an toàn <code>max_slot_wal_keep_size</code> (PostgreSQL 13+) để một connector chết không bao giờ đánh sập CSDL chính (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
  <li><strong>Mạch kiến trúc mở rộng:</strong> Phần lý thuyết sâu hơn về vì sao bộ ba outbox–inbox–CDC đúng trong hệ phân tán và cách ghép với Saga/CQRS sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">Distributed Systems 8.4</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-3-outbox-inbox">Software Architecture 9.3</a>; ngay bài tiếp theo <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a>, ta nối dòng sự kiện từ Kafka đi ra các đích Sink (Elasticsearch, S3, Redis).</li>
</ul>

<pre><code class="language-sql"><span class="tok-comment">-- Truy vấn kiểm tra trực sự cố: xem trạng thái slot logical và dung lượng WAL đang bị giữ trên đĩa PostgreSQL</span>
SELECT
  slot_name,
  active,
  pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS retained_wal,
  pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), confirmed_flush_lsn)) AS flush_lag
FROM pg_replication_slots
WHERE slot_type = 'logical';
<span class="tok-comment">-- Ngưỡng cảnh báo: báo động nếu active = false &gt; 5 phút HOẶC retained_wal vượt ngân sách đĩa; nhớ đặt max_slot_wal_keep_size trong postgresql.conf</span></code></pre>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Sao không lưu PostgreSQL xong rồi gọi <code>producer.send()</code> lên Kafka luôn cho nhanh, bày ra thêm bảng <code>outbox_events</code> làm gì?"</strong><br>
  <em>Trả lời mẫu:</em> Làm vậy là ghi hai nơi (dual write) trên hai hệ thống độc lập không có giao dịch chung. Nếu PostgreSQL commit xong mà tiến trình sập hoặc Kafka timeout trước khi gửi thành công thì mất sự kiện vĩnh viễn; đảo ngược gửi Kafka trước rồi PostgreSQL rollback thì sinh tin ma. Ghi sự kiện vào bảng <code>outbox_events</code> trong cùng giao dịch PostgreSQL đảm bảo cả hai cùng thành công hoặc cùng huỷ.<br>
  <em>Câu đào sâu "vì sao":</em> "Dùng Kafka Transaction bọc cả hai được không?" → Không, Kafka Transaction (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>) chỉ bọc các thao tác bên trong Kafka, không điều khiển được commit/rollback của PostgreSQL.<br>
  <em>Lỗi hay gặp:</em> Trả lời "bọc <code>try/catch</code> rồi retry <code>producer.send()</code> trong code" — nếu pod API bị OOMKill/sập ngay sau DB commit thì bộ nhớ retry cũng chết theo.</li>

  <li><strong>Junior (0–1 năm) — "Đã có bảng outbox rồi, tại sao hệ dùng Kafka thường chọn Debezium CDC thay vì viết cron job polling bằng <code>FOR UPDATE SKIP LOCKED</code>?"</strong><br>
  <em>Trả lời mẫu:</em> Polling tạo tải đọc liên tục lên CSDL kể cả lúc vắng khách (ví dụ 2 instance quét mỗi 500 ms tốn 2.400 câu SELECT mỗi 10 phút), tăng độ trễ theo chu kỳ quét, và khi chạy nhiều relay với <code>SKIP LOCKED</code> dễ làm đảo thứ tự hai sự kiện của cùng một thực thể nếu một relay khựng chậm. Debezium đọc nối đuôi WAL tuần tự nên tải đọc gần như bằng 0, độ trễ vài mili-giây và bảo toàn tuyệt đối thứ tự commit theo <code>aggregateid</code>.<br>
  <em>Câu đào sâu "vì sao":</em> "Khi nào polling relay vẫn là lựa chọn tốt hơn?" → Ở dự án vừa/nhỏ hoặc hệ dùng BullMQ/RabbitMQ chưa có cụm Kafka Connect, tránh gánh thêm chi phí vận hành Debezium.<br>
  <em>Lỗi hay gặp:</em> Khẳng định CDC cho "exactly-once tuyệt đối" — thực tế connector sập trước khi commit <code>confirmed_flush_lsn</code> vẫn gây phát lại (at-least-once), nên consumer bắt buộc phải idempotent.</li>

  <li><strong>Mid (1–2 năm) — "Bảng <code>outbox_events</code> ghi hàng triệu dòng mỗi ngày sẽ phình đĩa và chậm snapshot. Bạn dọn nó thế nào khi chạy với Debezium?"</strong><br>
  <em>Trả lời mẫu:</em> Có hai cách chuẩn: (1) <code>INSERT</code> rồi <code>DELETE</code> ngay trong cùng giao dịch — WAL vẫn giữ lệnh <code>INSERT</code>, <code>OutboxEventRouter</code> bỏ qua <code>DELETE</code>, bảng luôn có 0 dòng sống (đổi lại phát sinh thêm WAL cho lệnh <code>DELETE</code> — 1,20× trong demo payload nhỏ, payload càng lớn tỉ lệ càng gần 1× — cần autovacuum chạy tốt và mất lịch sử SQL trong bảng); hoặc (2) chia phân vùng <code>PARTITION BY RANGE (created_at)</code> với <code>PRIMARY KEY (id, created_at)</code>, gỡ phân vùng cũ bằng <code>DETACH PARTITION ... CONCURRENTLY</code> rồi <code>DROP TABLE</code> sau khi chắc chắn slot đã đọc qua — 0 dead tuple, không cần <code>VACUUM FULL</code>, nhưng bắt buộc bật <code>publish_via_partition_root = true</code> trên Publication.<br>
  <em>Câu đào sâu "vì sao":</em> "Quên bật <code>publish_via_partition_root = true</code> thì chuyện gì xảy ra?" → PostgreSQL phát sự kiện dưới tên bảng con (<code>outbox_p_day1</code>), khiến <code>table.include.list=public.outbox_events</code> của Debezium âm thầm lọc bỏ sạch 100% sự kiện!<br>
  <em>Lỗi hay gặp:</em> Đề xuất chạy cron <code>DELETE</code> hàng triệu dòng mỗi đêm rồi chạy <code>VACUUM FULL</code> — <code>VACUUM FULL</code> lấy khoá <code>ACCESS EXCLUSIVE</code> làm treo toàn bộ lượt ghi của API.</li>

  <li><strong>Senior (3+ năm) — "Khi nào dùng Raw Table CDC (Bài 7.2), khi nào dùng Outbox + CDC (Bài 7.3)? Và nếu có dịch vụ mới cần nạp lại 2 năm lịch sử thì Outbox + <code>INSERT+DELETE</code> xử lý ra sao?"</strong><br>
  <em>Trả lời mẫu:</em> Raw Table CDC phơi cấu trúc bảng trực tiếp — hợp cho projection nội bộ do cùng một đội quản lý (search index, Redis cache, lớp dữ liệu thô data lake). Outbox + CDC tách biệt hoàn toàn schema CSDL khỏi hợp đồng sự kiện xuyên đội và cho phép một giao dịch phát ra đúng một sự kiện miền có ngữ nghĩa rõ ràng (vd <code>EquipmentLoanApproved</code>) thay vì nhiều dòng thay đổi rời rạc. Tuy nhiên, Outbox chỉ phát các sự kiện mới từ hiện tại trở đi (và trống trơn nếu dùng <code>INSERT+DELETE</code>), nên để backfill cho dịch vụ mới cần một job riêng xuất sự kiện <code>Snapshot</code> theo lô có tiết lưu vào outbox, hoặc dùng topic bật log compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>), hoặc endpoint đồng bộ ban đầu riêng.<br>
  <em>Câu đào sâu "vì sao":</em> "Đổ thẳng 2 triệu dòng backfill vào cùng topic sự kiện thực đang chạy thì rủi ro gì?" → Consumer lag phình đột biến làm chậm sự kiện thời gian thực và consumer có thể nhầm lẫn kích hoạt hành động phụ (như gửi lại 2 triệu email); thực tế phải tiết lưu tốc độ, gắn <code>eventType=Snapshot</code> tách biệt hoặc dùng topic bootstrap riêng.<br>
  <em>Lỗi hay gặp:</em> Tưởng nhầm initial snapshot của Debezium sẽ tự backfill được lịch sử nghiệp vụ từ bảng outbox đang chạy <code>INSERT+DELETE</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/kafka-7-3-outbox/01-pg-outbox-cdc-that.mjs</code> (mặc định <code>KEEP_ROWS=0</code>), rồi chạy lại với <code>KEEP_ROWS=1 node chay/kafka-7-3-outbox/01-pg-outbox-cdc-that.mjs</code>. So sánh số dòng nằm trong <code>outbox_events</code> và số bản ghi WAL <code>INSERT</code>/<code>DELETE</code> in ra ở mục <code>[1]</code>.</li>
    <li>Chạy <code>node chay/kafka-7-3-outbox/02-mo-phong-outbox-event-router.mjs</code>, sau đó cố tình phá thứ tự partition bằng lệnh <code>KEY_FIELD=id node chay/kafka-7-3-outbox/02-mo-phong-outbox-event-router.mjs</code>. Quan sát chỉ số <code>Aggregate bị rải nhiều partition</code> nhảy từ <code>0</code> lên <code>2</code> khi <code>LN-101</code> và <code>LN-102</code> bị tách sang nhiều partition.</li>
    <li>Chạy <code>EVENT_COUNT=2000 node chay/kafka-7-3-outbox/03-pg-outbox-bao-tri-that.mjs</code> trên PostgreSQL 14 thật. Ghi lại kích thước heap trước/sau <code>VACUUM</code> ở chiến lược <code>[2]</code>, tỉ lệ phình WAL so với append-only, và kiểm chứng <code>publish_via_partition_root=true</code> vẫn gom đủ <code>2000</code> lệnh thêm vào <code>outbox_partitioned=2000</code> trong khi <code>false</code> tách ra <code>outbox_p_day1</code> và <code>outbox_p_day2</code>.</li>
    <li>Xem lại cấu hình JSON Debezium ở Mục 5.2 và chỉ ra đúng 2 dòng cấu hình giúp bạn tránh (a) chuỗi JSON bị thoát dấu nháy hai lần và (b) WAL bị giữ đầy đĩa trong khung giờ vắng khách.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn nhìn thấy <code>outbox_events = 0</code> nhưng <code>WAL INSERT=1</code> ở Demo 1 (<code>KEEP_ROWS=0</code>) so với <code>1</code> dòng khi <code>KEEP_ROWS=1</code>; thấy <code>Aggregate bị rải nhiều partition: 2</code> khi truyền <code>KEY_FIELD=id</code> ở Demo 2; và xác nhận <code>outbox_partitioned=2000</code> so với <code>outbox_p_day1=1000, outbox_p_day2=1000</code> ở Demo 3.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dual Write (ghi hai nơi)</span><span class="v">Ghi CSDL rồi gọi phát tin tới broker tuần tự không chung giao dịch — dễ mất tin hoặc sinh tin ma khi gặp lỗi.</span></div>
  <div class="kv"><span class="k">Transactional Outbox (hộp thư đi trong giao dịch)</span><span class="v">Mẫu ghi sự kiện miền vào một bảng riêng trong cùng giao dịch CSDL với dữ liệu nghiệp vụ.</span></div>
  <div class="kv"><span class="k">OutboxEventRouter (bộ định tuyến Outbox SMT)</span><span class="v">Biến đổi SMT của Debezium định tuyến dòng <code>INSERT</code> outbox theo <code>aggregatetype</code>, đặt key = <code>aggregateid</code>, mở rộng <code>payload</code> và bỏ <code>DELETE</code>.</span></div>
  <div class="kv"><span class="k">INSERT + DELETE Pattern (mẫu thêm rồi xoá ngay)</span><span class="v">Chèn và xoá ngay dòng outbox trong cùng giao dịch để bảng luôn 0 dòng sống trong khi WAL vẫn phát đủ bản ghi <code>INSERT</code>.</span></div>
  <div class="kv"><span class="k">publish_via_partition_root (xuất bản qua bảng gốc)</span><span class="v">Tuỳ chọn Publication của PostgreSQL phát thay đổi từ bảng phân vùng dưới tên bảng cha thay vì tên từng bảng con.</span></div>
  <div class="kv"><span class="k">table.expand.json.payload (mở rộng payload JSON)</span><span class="v">Tuỳ chọn của <code>OutboxEventRouter</code> chuyển chuỗi JSON/JSONB thành đối tượng JSON chuẩn thay vì chuỗi lồng chuỗi.</span></div>
  <div class="kv"><span class="k">Topic Injection (tiêm tên topic)</span><span class="v">Lỗ hổng khi chuỗi người dùng lọt vào <code>aggregatetype</code> lúc <code>auto.create.topics.enable=true</code>, cho phép tạo hàng loạt topic rác.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Transactional Outbox + Debezium CDC</strong> giải quyết cùng lúc hai bài toán: loại bỏ lỗi ghi hai nơi (nguyên tử trong một giao dịch PostgreSQL) và cắt đứt phụ thuộc schema nội bộ của Raw Table CDC (chỉ xuất bản <code>outbox_events</code>, đổi cột bảng nghiệp vụ phát 0 sự kiện).</li>
  <li>So với nhiều polling relay dùng <code>FOR UPDATE SKIP LOCKED</code>, đọc nối đuôi WAL tuần tự qua CDC bỏ sạch query quét rỗng và giữ tuyệt đối thứ tự sự kiện theo từng thực thể.</li>
  <li><code>OutboxEventRouter</code> của Debezium định tuyến topic theo <code>aggregatetype</code>, chia partition theo <code>aggregateid</code> (tuyệt đối không dùng UUID sự kiện!), mở rộng JSON bằng <code>table.expand.json.payload=true</code>, gắn header chống trùng <code>id</code> và bỏ qua lệnh <code>DELETE</code>.</li>
  <li>Giữ bảng outbox gọn nhẹ bằng một trong hai chiến lược: <strong><code>INSERT + DELETE</code></strong> cùng giao dịch (0 dòng sống, tốn thêm WAL — 1,20× trong demo payload nhỏ, payload càng lớn tỉ lệ càng gần 1× — cần autovacuum) hoặc <strong>chia phân vùng <code>RANGE</code> theo ngày + <code>DETACH CONCURRENTLY</code> / <code>DROP TABLE</code></strong> (0 dead tuple, không cần <code>VACUUM FULL</code> — BẮT BUỘC dùng <code>PRIMARY KEY (id, created_at)</code> và <code>publish_via_partition_root = true</code>!).</li>
  <li>Outbox + CDC vẫn có ngữ nghĩa <strong>at-least-once</strong> khi connector sập trước lúc commit <code>confirmed_flush_lsn</code> — consumer bắt buộc chống trùng theo Kafka header <code>id</code> trong cùng giao dịch CSDL (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</li>
  <li>Khoá chặt production với ràng buộc <code>CHECK</code> cho <code>aggregatetype</code>, đặt <code>auto.create.topics.enable=false</code>, cấu hình <code>heartbeat.action.query</code> và cấp quyền CSDL tối thiểu — rồi tiếp tục sang <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a> để đưa sự kiện Kafka ra các đích Sink (Elasticsearch, S3, Redis).</li>
</ul>

<a class="link-card" href="https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Debezium — Outbox Event Router SMT</span><span class="lc-sub">Tài liệu chính thức về cấu trúc cột bảng outbox, route.topic.replacement, table.expand.json.payload, header phụ và xử lý op bất thường.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Debezium — PostgreSQL Connector Reference</span><span class="lc-sub">Tài liệu tham chiếu đầy đủ về pgoutput, publication, replication slot, heartbeat.action.query và bảng phân vùng.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">Tổng quan kiến trúc chuẩn của Chris Richardson so sánh Polling Publisher với Transaction Log Tailing (CDC).</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/logical-replication.html" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — Logical Replication &amp; Publications</span><span class="lc-sub">Tài liệu chính thức về CREATE PUBLICATION và hành vi publish_via_partition_root trên bảng phân vùng.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka — Official Documentation</span><span class="lc-sub">Tài liệu tham chiếu về Kafka Connect SMT, cấu hình broker auto.create.topics.enable, ACL và ngữ nghĩa giao nhận.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — 1 Trillion Messages on Apache Kafka</span><span class="lc-sub">Kinh nghiệm vận hành production thật về khung Kafka Connect và kỷ luật một kiểu thông điệp mỗi topic.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — Sinks: search, warehouse, cache|||7.4 — Đích: tìm kiếm, kho dữ liệu, cache",
      slug: "kafka-7-4-sink",
      type: "LESSON",
      isFreePreview: true,
      description: "Đưa một dòng sự kiện Kafka ra ba kiểu đích khác nhau — Elasticsearch (tìm kiếm), S3/R2 (kho dữ liệu) và Redis (cache) — tránh trùng tài liệu, file vụn và ghi đè dữ liệu cũ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · Kafka Connect and change data capture</span>
<h2>One Kafka event stream feeding Elasticsearch, S3/R2, and Redis — how to design sinks without duplicates, tiny files, or stale overwrites</h2>
<p class="lead">Across Lessons <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">7.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">7.2</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">7.3</a>, you built the left half of the data pipeline: getting clean, atomic change events out of PostgreSQL into Kafka without dual writes. Now comes the payoff on the right half: <strong>Sink Connectors and sink consumers</strong> that fan that single Kafka log out into <strong>Elasticsearch</strong> (full-text search), <strong>S3 / Cloudflare R2</strong> (data lake and warehouse archive), and <strong>Redis</strong> (sub-millisecond hot cache). Although all three read from Kafka consumer groups, each destination fails in a completely different way when misconfigured — in this lesson you will master every sink's batching unit, idempotency trick, delete handling, and failure mode, verified with two Node.js simulations and one live Redis 8.2.2 benchmark.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1 — Four caching patterns</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Redis 6.4 — Cache consistency</a>, <a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Redis 1.4 — Pipeline</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-1-s3">Cloud AWS 2.1 — S3 buckets and objects</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-2-r2-giao-thuc-s3">Cloud AWS 2.2 — S3 protocol &amp; Cloudflare R2</a>, <a href="/courses/object-storage/learn?lessonSlug=os-0-2-model">Object Storage 0.2 — Bucket, key, object</a>, and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-3-elk">Logs A–Z — Elasticsearch + Kibana lab</a>: you already know how Redis caching patterns and pipelines work, how S3/R2 buckets and objects work, and what an Elasticsearch index looks like. <strong>We will not repeat those fundamentals here</strong> — instead, this lesson focuses strictly on the <strong>Kafka-to-Sink layer</strong>: deterministic <code>_id</code> and bulk indexing for Elasticsearch, offset-based filenames and batch flushing for S3/R2 warehouses, and atomic Lua version guards plus TTL hygiene for Redis cache sinks.</p></div>

<p><em>Scope boundary:</em> deep dives into Elasticsearch analyzers/mappings/reindexing will be covered in <a href="/courses/search-elasticsearch">Search: Elasticsearch &amp; OpenSearch</a> (<a href="/courses/search-elasticsearch/learn?lessonSlug=search-3-4-reindex-alias">3.4</a> and <a href="/courses/search-elasticsearch/learn?lessonSlug=search-8-3-cdc">8.3</a>); lakehouse file formats (Parquet, Apache Iceberg) and Spark ingestion will be covered in <a href="/courses/data-engineering">Data Engineering</a> (<a href="/courses/data-engineering/learn?lessonSlug=dataeng-5-1-lake">5.1</a>, <a href="/courses/data-engineering/learn?lessonSlug=dataeng-5-2-table-format">5.2</a>) and <a href="/courses/spark-lakehouse/learn?lessonSlug=spark-lh-7-2-cdc-vao-lake">Spark &amp; Lakehouse 7.2</a>. Here we stay focused on what Kafka Connect Sinks and Kafka consumers must get right.</p>

<h3>1. One event stream, three completely different destinations: why Search, Warehouse, and Cache cannot share one sink recipe</h3>
<p>Think of your Kafka topic as a <strong>central editorial newsroom wire</strong> publishing verified facts from LabFlow's PostgreSQL database (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>). Three very different departments subscribe to the exact same wire:</p>
<ul>
  <li><strong>Search (Elasticsearch / OpenSearch)</strong> is the <strong>library card catalog</strong>: students type keywords like "oscilloscope Alpha building" and expect instant full-text matches. Updates must overwrite the exact same card, deletions must pull the card out of the drawer, and a single misspelled field type cannot be allowed to freeze the whole cataloging desk.</li>
  <li><strong>Data Warehouse / Data Lake (S3, Cloudflare R2 &rarr; ClickHouse, BigQuery, Snowflake, Iceberg)</strong> is the <strong>accounting archive vault</strong>: analysts never query one receipt at a time — they scan months of bookings and IoT telemetry in bulk. Filing 240 loose receipts in 240 separate folders wrecks the vault; you must bundle them into compressed hourly boxes with predictable box labels.</li>
  <li><strong>Cache (Redis)</strong> is the <strong>front-desk chalkboard</strong>: the API checks it thousands of times per second to see whether <code>LAB-A101</code> is currently <code>AVAILABLE</code> or <code>OCCUPIED</code>. It cares about sub-millisecond reads, strict memory bounds (TTL), and one sneaky enemy: a delayed retry arriving late and erasing a newer room status!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Source (7.2–7.3)</span><span class="lz-t">PostgreSQL + Outbox/CDC</span><span class="lz-d">LabFlow commits bookings, device catalog edits, and room status changes once in PostgreSQL; Debezium streams clean events into Kafka.</span></div>
  <div class="lz-step"><span class="lz-k">Kafka Backbone</span><span class="lz-t">Durable Partitioned Topics</span><span class="lz-d"><code>labflow.catalog.devices</code>, <code>labflow.audit.bookings</code>, <code>labflow.events.room_status.v1</code> retain events independently of downstream health.</span></div>
  <div class="lz-step"><span class="lz-k">Sink Group 1</span><span class="lz-t">Elasticsearch Sink</span><span class="lz-d">Consumer group <code>connect-labflow-es-sink</code> batches <code>_bulk</code> upserts with <code>_id = key</code>, deletes tombstones, routes bad mappings to DLQ.</span></div>
  <div class="lz-step"><span class="lz-k">Sink Group 2</span><span class="lz-t">S3 / R2 Warehouse Sink</span><span class="lz-d">Consumer group <code>connect-labflow-s3-sink</code> buffers into compressed hourly objects named by <code>topic+partition+startOffset</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Sink Group 3</span><span class="lz-t">Redis Cache Sink</span><span class="lz-d">Consumer group <code>labflow-redis-cache-sink</code> pipelines updates/invalidations with mandatory TTL and an atomic Lua version guard.</span></div>
</div>

<p>Notice the biggest architectural win of putting Kafka in the middle: <strong>blast-radius isolation</strong>. Each sink runs in its own independent consumer group (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>). If Elasticsearch pauses for a 30-minute reindex, <code>connect-labflow-es-sink</code> builds consumer lag safely inside Kafka while PostgreSQL writes, S3 archival, and Redis cache refreshes keep running at full speed without noticing.</p>

<table>
  <thead>
    <tr>
      <th>Design dimension</th>
      <th>Search Sink (Elasticsearch)</th>
      <th>Warehouse / Lake Sink (S3 / R2)</th>
      <th>Cache Sink (Redis)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Read workload</strong></td>
      <td>Full-text search, filters, facets, fuzzy Vietnamese/English queries</td>
      <td>Analytical SQL scans over millions of historical rows</td>
      <td>Point lookups by key (<code>HGETALL</code> / <code>GET</code>) at sub-ms latency</td>
    </tr>
    <tr>
      <td><strong>Natural batching unit</strong></td>
      <td>HTTP <code>_bulk</code> batches (e.g. hundreds of docs or a few MB)</td>
      <td>Large time-partitioned files (tens of MB / thousands of records)</td>
      <td>Redis Pipeline batches (tens–hundreds of commands per RTT)</td>
    </tr>
    <tr>
      <td><strong>Idempotency trick</strong></td>
      <td>Deterministic document <code>_id = Kafka key</code> (<code>key.ignore=false</code>)</td>
      <td>Deterministic object key <code>topic+partition+startOffset</code> (atomic overwrite)</td>
      <td>Idempotent <code>DEL</code> or atomic Lua <code>if newVer &gt; curVer</code> guard</td>
    </tr>
    <tr>
      <td><strong>Delete / Tombstone (<code>null</code>)</strong></td>
      <td><code>behavior.on.null.values=delete</code> removes document by <code>_id</code></td>
      <td>Keep delete event as an audit row (append-only lake / CDC merge later)</td>
      <td><code>UNLINK</code> key immediately so removed items vanish from cache</td>
    </tr>
    <tr>
      <td><strong>Typical freshness target</strong></td>
      <td>~1–5 seconds (near real-time Lucene refresh)</td>
      <td>Minutes (1–15 min flush interval)</td>
      <td>Tens to hundreds of milliseconds</td>
    </tr>
    <tr>
      <td><strong>Worst misconfiguration</strong></td>
      <td><code>key.ignore=true</code> (duplicate docs) + no DLQ on mapping conflict</td>
      <td><code>flush.size=1</code> (millions of tiny files) or random UUID filenames</td>
      <td>Unconditional <code>SET/HSET</code> with no version guard or missing TTL</td>
    </tr>
  </tbody>
</table>

<h3>2. Search Sink (Elasticsearch / OpenSearch): deterministic <code>_id</code>, Bulk API, tombstones, and mapping conflicts</h3>
<p>When a student opens LabFlow and searches for "Rigol Oscilloscope" or filters available devices in Building Alpha, running <code>ILIKE '%rigol%'</code> on PostgreSQL full-scans the table. Instead, LabFlow streams changes from <code>labflow.catalog.devices</code> into an Elasticsearch index via a Kafka Connect Sink Connector. Because Kafka Connect delivers records <strong>at-least-once</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Lesson 4.1</a>), four configuration decisions make or break an Elasticsearch Sink:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Consumer Poll &amp; SMTs</span><span class="lz-v">Sink Task polls a batch from <code>labflow.catalog.devices</code> (whose Debezium envelopes and struct keys are flattened either upstream via source SMTs / Outbox in Lessons 7.2–7.3, or here at the sink via <code>ExtractNewRecordState</code> + <code>ExtractField&#36;Key</code>), then routes aliases and strips PII (<code>RegexRouter</code> / <code>MaskField</code>, Lesson 7.1).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Document ID Mapping</span><span class="lz-v">Set <code>key.ignore=false</code> so Kafka key (<code>DEV-OSC-01</code>) becomes Elasticsearch <code>_id</code>. Every update or crash replay overwrites the exact same document instead of splitting each update into a separate <code>topic+partition+offset</code> document.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Tombstone Handling</span><span class="lz-v">Set <code>behavior.on.null.values=delete</code> so a tombstone (<code>key=DEV-CAM-99, value=null</code>) emits a <code>delete</code> action in the bulk payload instead of being silently ignored.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Bulk Buffer &amp; DLQ</span><span class="lz-v">Group records into one <code>POST /_bulk</code> request (<code>batch.size</code> / <code>max.buffered.records</code>). Pair <code>behavior.on.malformed.documents</code> (<code>warn</code>/<code>ignore</code>) with <code>errors.tolerance=all</code> and a Sink DLQ (when the connector supports <code>ErrantRecordReporter</code>) so one <code>mapper_parsing_exception</code> never freezes the whole index!</span></div>
</div>

<p>One more production essential for Elasticsearch: <strong>never point your backend search API directly at a physical index name like <code>labflow_devices_v1</code></strong>. Point it at an <strong>Index Alias</strong> (<code>labflow_devices</code>). When you need to change a field mapping (for example, switching an analyzer or changing a column type), Elasticsearch does not allow in-place mapping edits — with Kafka as your durable log (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>, compacted catalog topic), you simply create <code>labflow_devices_v2</code>, deploy a second Sink Connector reading from offset <code>earliest</code>, wait until its lag hits <code>0</code>, and atomically swap the alias with zero search downtime!</p>

<h4>Demo 1 (pure Node.js simulation): proving duplicate docs, zombie deleted items, bulk savings, and mapping-conflict DLQ</h4>
<p>Run this standalone Node.js simulation on 10 LabFlow device events — including an update to <code>DEV-OSC-01</code>, a simulated crash-and-replay of offsets 2..3, a tombstone deleting <code>DEV-CAM-99</code> at offset 5, and a broken mapping type (<code>depositVnd: "300k"</code> instead of integer) at offset 6:</p>

<pre><code class="language-bash">node chay/kafka-7-4-sink/01-mo-phong-elasticsearch-sink.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-7-4-sink/01-mo-phong-elasticsearch-sink.mjs</span>
if (rec.value === null) {
  if (cfg.nullBehavior === 'delete') index.delete(rec.key);
  continue;
}
if (typeof rec.value.depositVnd !== 'number') {
  const err = &#96;mapper_parsing_exception: failed to parse field [depositVnd] of type [integer] (value="&#36;{rec.value.depositVnd}")&#96;;
  if (cfg.errorsTolerance === 'all') { dlq.push({ offset: rec.offset, key: rec.key, error: err }); continue; }
  state = 'FAILED';
  return false;
}
<span class="tok-comment">// Real Confluent ES Sink: key.ignore=true generates deterministic _id = topic+partition+offset</span>
const docId = cfg.keyIgnore ? &#96;&#36;{TOPIC}+0+&#36;{rec.offset}&#96; : rec.key;
index.set(docId, { ...rec.value, _id: docId });</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Kafka Connect Elasticsearch Sink
Môi trường đo: darwin arm64, Node v22.23.3
Đầu vào: 10 bản ghi gốc (+2 bản ghi replay offset 2..3 sau sự cố)

=== Kich ban A (SAI): key.ignore=true + bo qua tombstone + errors.tolerance=none ===
  Cau hinh     : key.ignore=true | null=ignore | batch.size=4 | errors.tolerance=none
  Sink Task    : state=FAILED | httpCalls=3 | committedOffset=6/10 | lag=4
  Chi muc ES   : tongDoc=5 | docTrungLap=1 | docMaDaXoa(DEV-CAM-99)=1 | dlq=0
  Ly do FAILED : offset=6: mapper_parsing_exception: failed to parse field [depositVnd] of type [integer] (value="300k")
  Kiem DEV-OSC-01: [labflow.catalog.devices+0+0:500000, labflow.catalog.devices+0+3:550000]

=== Kich ban B (NUA VOI): key.ignore=false + xoa tombstone, nhung batch.size=1 + khong DLQ ===
  Cau hinh     : key.ignore=false | null=delete | batch.size=1 | errors.tolerance=none
  Sink Task    : state=FAILED | httpCalls=9 | committedOffset=6/10 | lag=4
  Chi muc ES   : tongDoc=3 | docTrungLap=0 | docMaDaXoa(DEV-CAM-99)=0 | dlq=0
  Ly do FAILED : offset=6: mapper_parsing_exception: failed to parse field [depositVnd] of type [integer] (value="300k")
  Kiem DEV-OSC-01: [DEV-OSC-01:550000]

=== Kich ban C (CHUAN): key.ignore=false + xoa tombstone + bulk batch.size=4 + DLQ ===
  Cau hinh     : key.ignore=false | null=delete | batch.size=4 | errors.tolerance=all
  Sink Task    : state=RUNNING | httpCalls=3 | committedOffset=10/10 | lag=0
  Chi muc ES   : tongDoc=5 | docTrungLap=0 | docMaDaXoa(DEV-CAM-99)=0 | dlq=1
  Mau DLQ      : topic=labflow.es-sink-dlq | offset=6 | key=DEV-BAD-07 | err=mapper_parsing_exception
  Kiem DEV-OSC-01: [DEV-OSC-01:550000]</div>

<p>Look at the numbers from that simulation (measured on the authoring machine: macOS arm64, Node v22.23.3 — deterministic counts on your machine too):</p>
<ul>
  <li><strong>Scenario A (Broken):</strong> Leaving <code>key.ignore=true</code> makes the Confluent Elasticsearch Sink generate a deterministic <code>_id = topic+partition+offset</code> (not a random ID, so replaying offsets 2..3 overwrites the same offset IDs rather than cloning them). The real duplicate bug happens on <strong>updates</strong>: offset 0 and offset 3 for <code>DEV-OSC-01</code> have different offsets, so searching for <code>DEV-OSC-01</code> returns <strong>2 separate documents</strong> (<code>labflow.catalog.devices+0+0:500000</code> and <code>labflow.catalog.devices+0+3:550000</code> — old deposit price included!). Meanwhile, deleted device <code>DEV-CAM-99</code> survives as a zombie search hit (<code>docMaDaXoa(DEV-CAM-99)=1</code>), and offset 6 crashed the task with <code>lag=4</code>.</li>
  <li><strong>Scenario B (Halfway):</strong> Setting <code>key.ignore=false</code> and <code>null=delete</code> fixed update duplicates (<code>docTrungLap=0</code>) and removed <code>DEV-CAM-99</code> (<code>0</code> zombies), yet <code>batch.size=1</code> fired <strong>9 HTTP calls</strong> instead of 3, and offset 6 still killed the task, stranding healthy devices at offsets 7–9.</li>
  <li><strong>Scenario C (Production-ready):</strong> Deterministic entity <code>_id</code> + tombstone deletion + <code>_bulk</code> batching (<code>httpCalls=3</code>) + DLQ handling (modeled here via <code>errors.tolerance=all</code>; in the real ES connector also pair with <code>behavior.on.malformed.documents</code>, see Section 5.1) indexed all <strong>5</strong> valid active devices with <strong>0 duplicates</strong>, <strong>0 zombies</strong>, <strong>1</strong> isolated bad record in <code>labflow.es-sink-dlq</code>, and <strong><code>lag=0</code></strong>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Setting <code>behavior.on.null.values=delete</code> while forgetting <code>key.ignore=false</code>!</strong> Even if you turn on tombstone deletion, when <code>key.ignore=true</code> the connector indexed each record under its offset-based ID (<code>topic+partition+offset</code>, e.g. <code>labflow.catalog.devices+0+2</code>) rather than the Kafka key — so a delete targeting <code>DEV-CAM-99</code> (or the tombstone's own offset <code>+0+5</code>) never matches the earlier document, leaving zombie items searchable forever and splitting every device update into a new document! You will reproduce this exact trap in Practice Step 1 below.</p></div>

<h3>3. Warehouse &amp; Data Lake Sink (S3 / Cloudflare R2): defeating the "Small File Problem" and the exactly-once vs. freshness trade-off</h3>
<p>Every company eventually wants historical analytics: "How many lab hours were booked per department over the last 12 months?" or "Which sensor model fails most often?" Running heavy <code>GROUP BY</code> queries directly against production PostgreSQL slows down student check-ins. Instead, you attach an <strong>S3 Sink Connector</strong> (which also works with any S3-compatible object store like <strong>Cloudflare R2</strong>, as you learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-2-r2-giao-thuc-s3">Cloud AWS 2.2</a> and <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a>) to archive Kafka topics continuously into a data lake bucket that ClickHouse, DuckDB, Trino, BigQuery, Snowflake, or Spark reads later.</p>
<p>Unlike Elasticsearch or Redis, <strong>object storage hates tiny writes</strong>. Every <code>PutObject</code> call costs money (request charges on AWS S3) and creates a separate object entry; when an analytical engine later scans 1,000,000 tiny 200-byte JSON files, it spends nearly all its time on HTTP metadata handshakes instead of reading data. That famous bottleneck is called the <strong>Small File Problem</strong>. A production S3 Sink Connector solves three problems at once:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Buffer by partition &amp; Hive time folder</div><div class="lz-nsub"><code>TimeBasedPartitioner</code> groups incoming records by Kafka partition and event/wall-clock time path (e.g. <code>topics/labflow.audit.bookings/year=2026/month=12/day=27/hour=10/</code>), so warehouse queries prune irrelevant days/hours without scanning the whole bucket.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Flush triggers: <code>flush.size</code> vs. <code>rotate.interval.ms</code> vs. <code>rotate.schedule.interval.ms</code></div><div class="lz-nsub"><code>flush.size</code> flushes after N records (deterministic). <code>rotate.interval.ms</code> (with <code>timestamp.extractor=Record</code>) checks <strong>record timestamps</strong> only when a new record arrives — keeping boundaries deterministic, so a completely silent partition does NOT flush. Only <code>rotate.schedule.interval.ms</code> uses the <strong>machine wall-clock</strong> to force quiet partitions to flush on schedule, at the cost of breaking determinism!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Compress &amp; choose analytical format</div><div class="lz-nsub">At minimum, compress JSONL with <code>gzip</code> or <code>zstd</code>; for serious analytical warehouses, write columnar <strong>Parquet</strong> (via Schema Registry + Avro/Protobuf — <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>) so queries read only needed columns.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Deterministic offset key &rarr; effectively exactly-once (when rotation is deterministic)</div><div class="lz-nsub">Name each file <code>&lt;topic&gt;+&lt;partition&gt;+&lt;startOffset&gt;.&lt;ext&gt;</code>, upload via atomic <code>PutObject</code>, and <strong>commit the Kafka offset ONLY after S3 returns HTTP 200</strong>. If the task crashes right after upload and replays the exact same batch from the same <code>startOffset</code>, S3 atomically overwrites the exact same key — producing <strong>0 duplicate rows</strong>!</div></div></div>
</div>

<p>Wait — notice the unavoidable <strong>trade-off between on-schedule freshness and strict exactly-once</strong>! Step 4 stays 100% duplicate-free only when batch boundaries are deterministic (<code>flush.size</code> and/or <code>rotate.interval.ms</code> with <code>timestamp.extractor=Record</code>), so a replay reconstructs the exact same offset ranges — yet a completely idle partition will wait until a new record arrives. Turning on wall-clock <code>rotate.schedule.interval.ms</code> guarantees quiet partitions flush on time, <em>but breaks determinism</em> so a crash-replay can shift batch boundaries and create overlapping files with duplicate rows. You must explicitly pick your side: either keep deterministic triggers (accepting delayed flush on silent partitions), or enable <code>rotate.schedule.interval.ms</code> for timely files and pair it with downstream deduplication (Apache Iceberg in <a href="/courses/data-engineering/learn?lessonSlug=dataeng-5-2-table-format">Data Engineering 5.2</a> or warehouse <code>MERGE</code> / <code>QUALIFY ROW_NUMBER()</code>).</p>

<h4>Demo 2 (real files + real gzip in <code>tmp/kafka-7-4-sink/</code>): Small File Disaster vs Batched Offset-Named S3 Sink</h4>
<p>Run Demo 2 to write real temporary files into <code>tmp/kafka-7-4-sink/</code> (automatically cleaned up in <code>finally</code>) for 240 LabFlow audit events across 3 partitions and 2 hours, comparing <code>flush.size=1</code> against <code>flush.size=40</code> + gzip + deterministic offset filename vs random UUID filename during a crash-before-commit replay:</p>

<pre><code class="language-bash">node chay/kafka-7-4-sink/02-mo-phong-s3-warehouse-sink.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-7-4-sink/02-mo-phong-s3-warehouse-sink.mjs</span>
const startOffset = String(recs[0].offset).padStart(10, '0');
const ext = compress ? 'jsonl.gz' : 'jsonl';
const fileName = deterministicName
  ? &#96;&#36;{TOPIC}+&#36;{partition}+&#36;{startOffset}.&#36;{ext}&#96;
  : &#96;&#36;{TOPIC}+&#36;{partition}+run-&#36;{uuidSeq++}.&#36;{ext}&#96;;
const payload = compress ? zlib.gzipSync(Buffer.from(jsonl, 'utf8')) : Buffer.from(jsonl, 'utf8');
fs.writeFileSync(path.join(fullDir, fileName), payload);</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Kafka Connect S3 / R2 Warehouse Sink (ghi tệp thật trong tmp/)
Môi trường đo: darwin arm64, Node v22.23.3
Đầu vào: 240 sự kiện (3 partition x 80 sự kiện, 2 khung giờ)

=== A-tham-hoa-file-vun ===
  Cau hinh     : flush.size=1 | gzip=false | keyTheoOffset=true | crashReplay=false
  Lenh PUT S3  : 240 | so tep trong bucket: 240 | kich thuoc TB/tep: 172 bytes
  Dung luong   : goc=41244 bytes -&gt; luu tren S3=41244 bytes (giam 0%)
  Warehouse doc: 240 dong (goc=240 | dongTrungLap=0)
  Mau khoa S3  : topics/labflow.audit.bookings/year=2026/month=12/day=27/hour=10/labflow.audit.bookings+0+0000000000.jsonl

=== B-gom-lo-gzip-ten-offset-chuan ===
  Cau hinh     : flush.size=40 | gzip=true | keyTheoOffset=true | crashReplay=true
  Lenh PUT S3  : 7 | so tep trong bucket: 6 | kich thuoc TB/tep: 604 bytes
  Dung luong   : goc=41244 bytes -&gt; luu tren S3=3623 bytes (giam 91%)
  Warehouse doc: 240 dong (goc=240 | dongTrungLap=0)
  Mau khoa S3  : topics/labflow.audit.bookings/year=2026/month=12/day=27/hour=10/labflow.audit.bookings+0+0000000000.jsonl.gz

=== C-sai-ten-tep-uuid-khi-replay ===
  Cau hinh     : flush.size=40 | gzip=true | keyTheoOffset=false | crashReplay=true
  Lenh PUT S3  : 7 | so tep trong bucket: 7 | kich thuoc TB/tep: 604 bytes
  Dung luong   : goc=41244 bytes -&gt; luu tren S3=4230 bytes (giam 90%)
  Warehouse doc: 280 dong (goc=240 | dongTrungLap=40)
  Mau khoa S3  : topics/labflow.audit.bookings/year=2026/month=12/day=27/hour=10/labflow.audit.bookings+0+run-1.jsonl.gz</div>

<p>Read the real file counts and byte measurements (measured on the authoring machine: macOS arm64, Node v22.23.3):</p>
<ul>
  <li><strong>Scenario A (Small File Disaster):</strong> <code>flush.size=1</code> fired <strong>240 PUT calls</strong> and littered the bucket with <strong>240 tiny 172-byte files</strong> totaling <strong>41,244 bytes</strong>. Scale that to 1 million daily events and you pay for a million PUT calls every day while drowning your warehouse query planner!</li>
  <li><strong>Scenario B (Batched + Gzip + Offset Filename):</strong> With <code>flush.size=40</code> + real gzip, storage shrank <strong>91%</strong> (from <strong>41,244 bytes down to 3,623 bytes</strong>) into just <strong>6 clean objects</strong>! Even though the task crashed after uploading partition 0's second batch and fired a <strong>7th PUT</strong> during replay, the deterministic key <code>labflow.audit.bookings+0+0000000040.jsonl.gz</code> atomically overwrote itself — leaving <strong>6 files</strong> and <strong>0 duplicate rows</strong> (<code>240/240</code>)! <em>(Caveat: the exact 91% ratio comes from highly repetitive synthetic 172-byte JSON records — real compression ratios depend on your actual payload entropy; what generalizes across workloads is the trend that larger batches compress noticeably better than tiny ones.)</em></li>
  <li><strong>Scenario C (Random / Run-ID Filename Trap):</strong> Changing only the filename scheme to non-deterministic <code>run-&lt;id&gt;</code> left <strong>7 files</strong> in the bucket after the exact same crash replay, inflating the warehouse table to <strong>280 rows (+40 phantom duplicate bookings)</strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing <code>rotate.interval.ms</code> with <code>rotate.schedule.interval.ms</code> on quiet partitions!</strong> Suppose you set <code>flush.size=50000</code> for daytime traffic, but at 2:00 AM a partition receives only 200 bookings and then goes completely silent. With <code>timestamp.extractor=Record</code>, <code>rotate.interval.ms</code> only checks record timestamps <em>when another record arrives</em> — so those 200 bookings still sit unpublished in Sink Task RAM until morning! Only wall-clock <code>rotate.schedule.interval.ms</code> flushes a silent partition on schedule, but doing so sacrifices strict deterministic exactly-once — so decide consciously between deterministic delivery (<code>flush.size</code> + <code>rotate.interval.ms</code>) versus wall-clock freshness (<code>rotate.schedule.interval.ms</code> + downstream Iceberg/<code>MERGE</code> deduplication), and size JVM heap accordingly.</p></div>

<h3>4. Cache Sink (Redis): Cache-Update vs Cache-Invalidate, Pipeline, TTL, and stopping stale overwrites</h3>
<p>Now move to the fastest destination of the three: <strong>Redis</strong>. In <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1</a> and <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Redis 6.4</a>, you learned why updating Redis inside the same REST handler as PostgreSQL causes stale cache races whenever the database commits and the Redis call fails (or two concurrent requests finish out of order). Feeding Redis from Kafka CDC/Outbox turns cache maintenance into a decoupled stream — and you must choose between two clear strategies:</p>

<table>
  <thead>
    <tr>
      <th>Strategy</th>
      <th>What the Kafka Redis Sink executes</th>
      <th>Pros</th>
      <th>Cons &amp; when to pick</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cache-Invalidate (Delete key)</strong></td>
      <td><code>UNLINK labflow:room:&lt;id&gt;</code> on any change event; next HTTP read refills from PostgreSQL (cache-aside)</td>
      <td>Dead simple; small Kafka payload; impossible to cache a half-baked schema; immune to out-of-order Kafka events overwriting fresher cached values</td>
      <td>Hot keys suffer a brief cache miss, and the classic read-refill race still exists (reader fetches an old DB row &rarr; sink runs <code>UNLINK</code> &rarr; reader writes that old row into cache); always pair with a short TTL plus stampede/consistency defenses (<a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Redis 6.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">6.4</a>). Best default when cached JSON joins multiple tables.</td>
    </tr>
    <tr>
      <td><strong>Cache-Update / Push (Đẩy dữ liệu mới)</strong></td>
      <td><code>HSET</code> / <code>SET ... EX &lt;ttl&gt;</code> directly from the Kafka event (+ <code>UNLINK</code> on tombstone)</td>
      <td>Hot keys stay warm 100% of the time (zero cold-miss spikes on flash sales or lab booking openings)</td>
      <td><strong>Vulnerable to out-of-order stale overwrites</strong> on DLQ replay or multi-source merges unless guarded by a monotonic version! Best when one event carries the full read view.</td>
    </tr>
  </tbody>
</table>

<p>Even with Kafka guaranteeing order <em>within one partition</em> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>), how can an older event still arrive <em>after</em> a newer event in a Redis Cache-Update sink? Three very real production paths cause it: (1) a <strong>retry topic or DLQ replay</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>) re-injects a failed <code>version=2</code> event five minutes after <code>version=3</code> already succeeded; (2) two independent topics or services update the same Redis key; or (3) a partition count change remapped keys across partitions (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>). The rock-solid fix runs <strong>inside Redis itself</strong> using an atomic <strong>Lua script</strong> (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis 7.3</a>): compare <code>newVer &lt;= curVer</code> and write only when the incoming event is strictly newer — plus ALWAYS attach a <strong>safety TTL</strong> (<code>EXPIRE</code>) so a missed delete or retired key format never lingers in RAM forever!</p>

<p>Watch one subtle edge case with tombstones and Lua version guards: running an unconditional <code>UNLINK</code> also erases the stored <code>version</code> field! If a delayed out-of-order event (say <code>version=2</code>) arrives <em>after</em> a tombstone (<code>version=3</code>) deleted the key, <code>HGET version</code> returns <code>nil</code> (<code>-1</code>) and the late event <strong>resurrects the deleted key</strong>. In pipelines where late retries can trail behind deletes, replace raw <code>UNLINK</code> with a lightweight versioned <strong>delete marker</strong> (<code>status="__DELETED__"</code> + <code>version</code> + a short TTL longer than your retry/DLQ window) — or track a monotonic <code>version</code> in PostgreSQL and compare incoming events against the marker in Lua, with readers treating <code>__DELETED__</code> as a cache miss:</p>

<pre><code class="language-lua"><span class="tok-comment">-- Tombstone Lua guard: store a short-lived delete marker instead of raw UNLINK to prevent late-event resurrection</span>
local curVer = tonumber(redis.call('HGET', KEYS[1], 'version') or '-1')
if tonumber(ARGV[1]) &lt;= curVer then return 0 end
redis.call('HSET', KEYS[1], 'version', ARGV[1], 'status', '__DELETED__')
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[2]))
return 1</code></pre>

<p><em>(For simplicity, Demo 3 below demonstrates direct <code>UNLINK</code> on <code>LAB-OLD</code> without a trailing late pre-delete retry; when your workload replays DLQs after deletes, use the versioned delete marker above.)</em></p>

<h4>Demo 3 (LIVE Redis 8.2.2 on port <code>20046</code>): Pipeline speedup, out-of-order overwrite trap vs Lua guard, and Tombstone + TTL hygiene</h4>
<p>This demo runs against a <strong>real <code>redis-server</code> 8.2.2</strong> using <code>cong-cu/redis-tam.mjs</code> (set up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>) and <code>ioredis</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Requires cong-cu/redis-tam.mjs from Lesson 0.2 and redis-server on PATH</span>
node chay/kafka-7-4-sink/03-redis-sink-that.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-7-4-sink/03-redis-sink-that.mjs (atomic Lua version guard in real Redis)</span>
const UPSERT_IF_NEWER_LUA = &#96;
local key = KEYS[1]
local newVer = tonumber(ARGV[1])
local status = ARGV[2]
local updatedBy = ARGV[3]
local ttl = tonumber(ARGV[4])
local curVer = tonumber(redis.call('HGET', key, 'version') or '-1')
if newVer &lt;= curVer then
  return 0
end
redis.call('HSET', key, 'version', newVer, 'status', status, 'updatedBy', updatedBy)
redis.call('EXPIRE', key, ttl)
return 1
&#96;;</code></pre>

<div class="out">=== Redis THẬT 8.2.2 (cổng 20046) — Cache Sink: Pipeline, Version Guard &amp; Tombstone ===
Môi trường đo: darwin arm64, Node v22.23.3, BATCH_EVENTS=200

[1] Thông lượng ghi 200 sự kiện (HSET + EXPIRE)
  Ghi lẻ từng lệnh (400 vòng mạng) : 33.22 ms
  Gom 1 Redis Pipeline              : 2.02 ms (nhanh hơn 16.5x)

[2] Sự kiện đến lệch thứ tự (version 1 -&gt; 3 -&gt; 2) + Tombstone (LAB-OLD)
  Sink ngây thơ (HSET trần)       : LAB-A101 -&gt; version=2 status=AVAILABLE | ghiDeCu=1 (SAI!)
  Sink cấu hình (USE_LUA_GUARD=1): LAB-A101 -&gt; version=3 status=OCCUPIED | apDung=3 | boQuaCu=1 | ghiDeCu=0
  Tombstone LAB-OLD (UNLINK)      : exists=0 | TTL con lai LAB-A101=300s

[3] Kiểm vệ sinh TTL (40 khoá phòng đang cache)
  Số khoá thiếu TTL (nguy cơ sống vĩnh viễn): 0</div>

<p>Look at those real Redis 8.2.2 measurements (measured on one run on the authoring machine: macOS arm64, Node v22.23.3, Redis 8.2.2 — exact millisecond timings will vary on your machine, while the version and TTL counts are deterministic):</p>
<ul>
  <li><strong>Result 1 (Batching with Pipeline):</strong> Issuing 200 individual <code>HSET</code> + <code>EXPIRE</code> pairs took <strong>33.22 ms</strong> across 400 loopback round-trips; batching them into a single <code>redis.pipeline()</code> dropped latency to <strong>2.02 ms (16.5&times; faster)</strong> — and across a real VPC network between containers, that multiplier grows even larger!</li>
  <li><strong>Result 2 (Version Guard &amp; Tombstone):</strong> When a delayed retry delivered <code>version=2 (AVAILABLE)</code> <em>after</em> <code>version=3 (OCCUPIED)</code>, the naive <code>HSET</code> sink silently reverted <code>LAB-A101</code> back to <code>AVAILABLE</code> (<code>ghiDeCu=1</code>) — misleading students into trying to book an occupied room! The atomic Lua script rejected <code>version=2</code> (<code>boQuaCu=1</code>, <code>ghiDeCu=0</code>), kept <code>version=3 (OCCUPIED)</code> with a live <code>300s</code> TTL, and removed decommissioned room <code>LAB-OLD</code> via non-blocking <code>UNLINK</code> (<code>exists=0</code>).</li>
  <li><strong>Result 3 (TTL Hygiene):</strong> Out of all 40 cached room keys, <strong>0 keys</strong> lack a TTL — preventing silent memory leaks inside Redis.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating Kafka &rarr; Redis as a "forever key-value store" with no TTL and no version check.</strong> First, if a topic schema changes or a tombstone gets dropped in a DLQ, keys without TTL stay pinned in Redis RAM indefinitely until <code>maxmemory</code> starts evicting hot keys unpredictably. Second, without a monotonic version or LSN check, a single DLQ replay from yesterday can overwrite today's live state. Always attach a safety TTL to every cache sink key AND guard Cache-Update writes with an atomic version check (or fall back to Cache-Invalidate <code>UNLINK</code>).</p></div>

<h3>5. Production Sink configurations (Kafka Connect JSON) and thin Node.js / Spring Boot Cache Sink consumers</h3>
<p>When should you use a ready-made <strong>Kafka Connect Sink Connector</strong> versus writing a small <strong>Node.js (KafkaJS)</strong> or <strong>Spring Boot (Spring Kafka)</strong> sink consumer? Rule of thumb: use <strong>Kafka Connect</strong> for standard bulk data movement (<strong>Elasticsearch Sink</strong> and <strong>S3 / Cloudflare R2 Sink</strong>), where battle-tested connectors already handle bulk retries, Hive time partitioning, gzip/Parquet encoding, and offset commits. For <strong>Redis cache sinks</strong> that need custom domain key patterns, multi-key invalidation, or atomic Lua version scripts, teams very often run either a Redis Sink Connector (for plain key/value mirroring) <em>or</em> a tiny ~80-line Node.js/Spring Boot consumer in its own consumer group.</p>
<p><em>(The JSON connector configs and Node.js / Spring Boot snippets below are NOT executed in this lesson — they require the Kafka + Kafka Connect cluster from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a> plus external Elasticsearch/S3/Redis plugins; the equivalent runtime behavior was proven in Demos 1–3 above.)</em></p>

<h4>5.1 Elasticsearch Sink Connector JSON (with deterministic <code>_id</code>, tombstone delete, DLQ, and <code>FileConfigProvider</code>)</h4>
<pre><code class="language-json">{
  "name": "labflow-devices-es-sink",
  "config": {
    "connector.class": "io.confluent.connect.elasticsearch.ElasticsearchSinkConnector",
    "tasks.max": "3",
    "topics": "labflow.catalog.devices",
    "connection.url": "https://es-internal.labflow.local:9200",
    "connection.username": "&#36;{file:/etc/kafka-connect/secrets.properties:es_user}",
    "connection.password": "&#36;{file:/etc/kafka-connect/secrets.properties:es_pass}",
    "key.converter": "org.apache.kafka.connect.storage.StringConverter",
    "value.converter": "org.apache.kafka.connect.json.JsonConverter",
    "value.converter.schemas.enable": "false",
    "key.ignore": "false",
    "schema.ignore": "true",
    "write.method": "upsert",
    "behavior.on.null.values": "delete",
    "behavior.on.malformed.documents": "warn",
    "batch.size": "500",
    "max.buffered.records": "2000",
    "max.in.flight.requests": "5",
    "transforms": "routeAlias,maskPii",
    "transforms.routeAlias.type": "org.apache.kafka.connect.transforms.RegexRouter",
    "transforms.routeAlias.regex": "labflow&#92;&#92;.catalog&#92;&#92;.devices",
    "transforms.routeAlias.replacement": "labflow_devices",
    "transforms.maskPii.type": "org.apache.kafka.connect.transforms.MaskField&#36;Value",
    "transforms.maskPii.fields": "ownerEmail",
    "errors.tolerance": "all",
    "errors.deadletterqueue.topic.name": "labflow.es-sink-dlq",
    "errors.deadletterqueue.topic.replication.factor": "3",
    "errors.deadletterqueue.context.headers.enable": "true"
  }
}</code></pre>
<p><strong>Two real-world nuances to check before posting this JSON to Kafka Connect:</strong></p>
<ul>
  <li><strong>Flat string keys vs. raw Debezium struct keys:</strong> This config uses <code>StringConverter</code> + <code>key.ignore=false</code> because <code>labflow.catalog.devices</code> already carries flat payloads and plain string keys (<code>DEV-OSC-01</code>) — produced either by the Outbox Event Router (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) or by running <code>ExtractNewRecordState</code> + <code>ExtractField&#36;Key</code> at the Debezium source (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>). If you instead point this sink at a <em>raw</em> Debezium CDC topic whose key is a JSON struct (<code>{"id":"DEV-OSC-01"}</code>), <code>StringConverter</code> will turn Elasticsearch <code>_id</code> into the entire JSON string <code>{"id":"DEV-OSC-01"}</code>! In that case, switch <code>key.converter</code> to <code>JsonConverter</code> and add <code>ExtractNewRecordState</code> + <code>ExtractField&#36;Key</code> (<code>field=id</code>) to the sink's <code>transforms</code> chain.</li>
  <li><strong>Malformed documents &amp; <code>ErrantRecordReporter</code>:</strong> Kafka Connect's <code>errors.tolerance=all</code> + DLQ natively catches Converter and SMT failures, whereas Elasticsearch <code>mapper_parsing_exception</code> rejections during bulk writes are also controlled by the connector's <code>behavior.on.malformed.documents</code> (default <code>fail</code>; set <code>warn</code> or <code>ignore</code> — check your connector version's docs). Only malformed/mapping-error records route to the DLQ (transient cluster outages still retry), and sink-side DLQ routing works only when the connector plugin supports Kafka Connect's <code>ErrantRecordReporter</code>.</li>
</ul>

<h4>5.2 S3 / Cloudflare R2 Warehouse Sink Connector JSON (batched, Hive-partitioned, gzip-compressed)</h4>
<pre><code class="language-json">{
  "name": "labflow-audit-r2-sink",
  "config": {
    "connector.class": "io.confluent.connect.s3.S3SinkConnector",
    "tasks.max": "3",
    "topics": "labflow.audit.bookings",
    "s3.bucket.name": "labflow-datalake-prod",
    "store.url": "https://&lt;account-id&gt;.r2.cloudflarestorage.com",
    "s3.region": "auto",
    "aws.access.key.id": "&#36;{file:/etc/kafka-connect/secrets.properties:r2_access_key}",
    "aws.secret.access.key": "&#36;{file:/etc/kafka-connect/secrets.properties:r2_secret_key}",
    "storage.class": "io.confluent.connect.s3.storage.S3Storage",
    "format.class": "io.confluent.connect.s3.format.json.JsonFormat",
    "s3.compression.type": "gzip",
    "flush.size": "10000",
    "rotate.interval.ms": "300000",
    "partitioner.class": "io.confluent.connect.storage.partitioner.TimeBasedPartitioner",
    "path.format": "'year'=YYYY/'month'=MM/'day'=dd/'hour'=HH",
    "partition.duration.ms": "3600000",
    "locale": "en-US",
    "timezone": "UTC",
    "timestamp.extractor": "Record",
    "value.converter": "org.apache.kafka.connect.json.JsonConverter",
    "value.converter.schemas.enable": "false"
  }
}</code></pre>
<p><em>Note on plugin vendors &amp; rotation choice:</em> exact <code>connector.class</code> and property names vary slightly between Confluent's connectors, Aiven's open-source Elasticsearch/OpenSearch and S3 connectors, and official Elastic/ClickHouse/Snowflake sinks — always verify exact property names against the specific connector plugin documentation you install in <code>plugin.path</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a>). Above, <code>rotate.interval.ms</code> paired with <code>timestamp.extractor=Record</code> keeps batch boundaries deterministic (preserving effectively exactly-once) but only rotates when new records arrive; if silent partitions must flush on wall-clock schedule, add <code>rotate.schedule.interval.ms</code> and deduplicate downstream (Iceberg / SQL <code>MERGE</code>). For columnar Parquet output on S3, swap <code>JsonFormat</code> for <code>ParquetFormat</code> together with Schema Registry (Avro/Protobuf).</p>

<h4>5.3 Thin Redis Cache Sink Consumer in Node.js (KafkaJS + ioredis) and Java (Spring Kafka + StringRedisTemplate)</h4>
<pre><code class="language-typescript"><span class="tok-comment">// Node.js (TypeScript) — KafkaJS batch consumer feeding Redis via Pipeline + atomic Lua version guard</span>
<span class="tok-comment">// (Not executed here — requires broker from Lesson 0.2 and kafkajs; Redis Lua guard verified in Demo 3)</span>
import { Kafka } from 'kafkajs';
import Redis from 'ioredis';

const kafka = new Kafka({ clientId: 'labflow-redis-sink', brokers: ['127.0.0.1:9092'] });
const consumer = kafka.consumer({ groupId: 'labflow-redis-cache-sink' });
const redis = new Redis(process.env.REDIS_URL ?? 'redis://127.0.0.1:6379');
redis.defineCommand('upsertRoomIfNewer', {
  numberOfKeys: 1,
  lua: &#96;local cur = tonumber(redis.call('HGET', KEYS[1], 'version') or '-1')
        if tonumber(ARGV[1]) &lt;= cur then return 0 end
        redis.call('HSET', KEYS[1], 'version', ARGV[1], 'status', ARGV[2])
        redis.call('EXPIRE', KEYS[1], tonumber(ARGV[3]))
        return 1&#96;,
});

await consumer.connect();
await consumer.subscribe({ topic: 'labflow.events.room_status.v1', fromBeginning: false });
await consumer.run({
  autoCommit: false,
  eachBatch: async ({ batch, resolveOffset, heartbeat }) =&gt; {
    if (batch.messages.length === 0) return;
    const pipe = redis.pipeline();
    let lastOffset = batch.messages[0].offset;
    for (const msg of batch.messages) {
      lastOffset = msg.offset;
      const roomId = msg.key?.toString();
      if (!roomId) continue;
      const cacheKey = &#96;labflow:room:&#36;{roomId}&#96;;
      if (msg.value === null) {
        pipe.unlink(cacheKey);
      } else {
        const ev = JSON.parse(msg.value.toString()) as { version: number; status: string };
        (pipe as any).upsertRoomIfNewer(cacheKey, ev.version, ev.status, 300);
      }
    }
    const results = await pipe.exec();
    if (!results) throw new Error('Redis pipeline returned null');
    <span class="tok-comment">// ioredis pipe.exec() returns [err, res] per command without throwing — inspect every entry first!</span>
    const failed = results.find(([err]) =&gt; err !== null);
    if (failed) throw failed[0];

    resolveOffset(lastOffset);
    <span class="tok-comment">// With autoCommit: false, explicitly commit next offset (lastOffset + 1) instead of commitOffsetsIfNecessary()</span>
    await consumer.commitOffsets([{
      topic: batch.topic,
      partition: batch.partition,
      offset: (BigInt(lastOffset) + 1n).toString(),
    }]);
    await heartbeat();
  },
});</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java (Spring Boot / Spring Kafka) — single-record @KafkaListener committing only after Redis Lua guard succeeds</span>
<span class="tok-comment">// Required in application.properties so Acknowledgment can be injected:</span>
<span class="tok-comment">//   spring.kafka.consumer.enable-auto-commit=false</span>
<span class="tok-comment">//   spring.kafka.listener.ack-mode=manual</span>
<span class="tok-comment">// (For batch mode, set spring.kafka.listener.type=batch and accept List&lt;ConsumerRecord&lt;String, RoomStatusEvent&gt;&gt;.)</span>
<span class="tok-comment">// (Not executed here — requires Spring Boot + Kafka from Lesson 6.1; Lua version guard verified in Demo 3)</span>
@Component
public class RoomStatusRedisSink {
    private final StringRedisTemplate redis;
    private final DefaultRedisScript&lt;Long&gt; upsertIfNewer;

    public RoomStatusRedisSink(StringRedisTemplate redis) {
        this.redis = redis;
        this.upsertIfNewer = new DefaultRedisScript&lt;&gt;(
            "local cur = tonumber(redis.call('HGET', KEYS[1], 'version') or '-1') " +
            "if tonumber(ARGV[1]) &lt;= cur then return 0 end " +
            "redis.call('HSET', KEYS[1], 'version', ARGV[1], 'status', ARGV[2]) " +
            "redis.call('EXPIRE', KEYS[1], tonumber(ARGV[3])) return 1",
            Long.class
        );
    }

    @KafkaListener(topics = "labflow.events.room_status.v1", groupId = "labflow-redis-cache-sink")
    public void onRoomEvent(ConsumerRecord&lt;String, RoomStatusEvent&gt; rec, Acknowledgment ack) {
        String key = "labflow:room:" + rec.key();
        if (rec.value() == null) {
            redis.unlink(key);
        } else {
            redis.execute(upsertIfNewer, List.of(key),
                String.valueOf(rec.value().version()), rec.value().status(), "300");
        }
        ack.acknowledge();
    }
}</code></pre>

<h3>6. "What if...?", real production evidence from Cloudflare &amp; cuongthai.com, and the attacker's perspective</h3>
<p>Before running multiple sinks in production, walk through four everyday "What if...?" operational shocks:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">What if 1</span><span class="lz-t">Elasticsearch goes down for 30 minutes?</span><span class="lz-d"><code>connect-labflow-es-sink</code> pauses and builds lag inside Kafka (7-day retention absorbs the burst). PostgreSQL APIs, S3 archival, and Redis cache stay 100% healthy. When ES recovers, bulk catches up automatically.</span></div>
  <div class="lz-step"><span class="lz-k">What if 2</span><span class="lz-t">You must change an ES field mapping?</span><span class="lz-d">Create <code>labflow_devices_v2</code> with the new mapping, start a fresh Sink Connector from <code>earliest</code> on the compacted topic, wait until lag = 0, and atomically swap alias <code>labflow_devices</code> — zero search downtime.</span></div>
  <div class="lz-step"><span class="lz-k">What if 3</span><span class="lz-t">S3/R2 sink has a quiet night partition?</span><span class="lz-d"><code>rotate.interval.ms</code> (with <code>Record</code> timestamps) only rotates when a new record arrives, so a completely silent partition stays buffered until morning! To force wall-clock flushing on schedule, set <code>rotate.schedule.interval.ms</code> — accepting the trade-off of losing strict deterministic exactly-once and deduplicating downstream (Iceberg / <code>MERGE</code>).</span></div>
  <div class="lz-step"><span class="lz-k">What if 4</span><span class="lz-t">Redis Sink lags 3 minutes during peak rush?</span><span class="lz-d">Read endpoints show slightly stale room statuses (eventual consistency), so booking-confirm endpoints MUST still validate availability against PostgreSQL — never trust a cached read for a financial or slot-locking write!</span></div>
</div>

<h4>Verified real-world references: Cloudflare &amp; cuongthai.com</h4>
<ul>
  <li><strong>Cloudflare Engineering (<a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">July 19, 2022</a> &amp; <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">January 24, 2023</a>):</strong> Cloudflare has run Kafka in production since 2014 across 14 clusters (~330 nodes), processing over 1 trillion inter-service messages over eight years as of July 2022, with a connector framework built on Kafka Connect and strict single-type Protobuf topics. Their January 24, 2023 engineering blog shares a general lesson for <strong>Kafka consumers on Kubernetes</strong>: their old liveness check only tested broker connectivity, so wedged consumers still reported "healthy"; they replaced it with an offset/lag progress check (verifying that committed offsets advance) so Kubernetes restarts stuck consumers automatically. <strong>By extension, for Sinks</strong> (which are themselves Kafka consumers): checking broker connectivity alone is not enough — you must monitor whether a sink's committed offsets actually advance.</li>
  <li><strong>Real incidents from <code>cuongthai.com</code>:</strong>
    <div class="note-ct"><p>On <strong>10/10/2026</strong>, running dev/test code with real production Cloudflare R2 credentials dumped <strong>98 test files</strong> directly into the production bucket (requiring manual cleanup). With S3/Elasticsearch/Redis Sink Connectors, that risk is amplified tenfold: a single copy-pasted JSON config pointing a staging Connect cluster at a production R2 bucket or Elasticsearch alias will pollute real analytics and search results within seconds! Likewise, on <strong>18/08/2026</strong>, a deploy on the single <strong>6 GB RAM</strong> VPS failed mid-way with <code>no space left on device</code> (the VPS disk dropped to 1.8 GB free while building Next.js) — from that tight-disk experience on a single VPS, it follows why heavy search indexes and long-term audit archives belong in dedicated external sinks (like Cloudflare R2) rather than sharing the same disk as PostgreSQL.</p></div>
  </li>
</ul>

<h4>Attacker's perspective (two hypothetical scenarios)</h4>
<ul>
  <li><strong>Hypothetical Scenario 1 — Fan-out PII amplification &amp; exposed S3/Elasticsearch sink:</strong> Imagine a developer adds a raw customer phone number or national ID column to an event topic without running SMT <code>MaskField</code>. Three Sink Connectors immediately copy that sensitive field into Elasticsearch, S3/R2, and Redis. If the S3 bucket lacks Block Public Access (<a href="/courses/cloud-aws/learn?lessonSlug=aws-2-3-quyen">Cloud AWS 2.3</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-6-lo-bucket">Cloud AWS 2.6</a>) or Elasticsearch is exposed without authentication/TLS, one upstream mistake leaks PII across three storage layers — and complying with a user's "delete my personal data" request now requires hunting down immutable gzip/Parquet files on S3! <em>Defense:</em> strip or mask PII <em>before</em> the topic or via Connect SMTs, enforce Block Public Access + bucket encryption on S3/R2, enforce TLS + auth on Elasticsearch and Redis, and never archive raw secrets into data lakes.</li>
  <li><strong>Hypothetical Scenario 2 — Mapping explosion &amp; DLQ flood DoS against Elasticsearch Sink:</strong> An attacker discovers a public API field that accepts arbitrary nested JSON objects without strict validation (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2</a>) and sends thousands of events with random field names (<code>"x_9f3a": 1</code>, <code>"x_8b2c": 2</code>...). If the Elasticsearch index leaves dynamic mapping unrestricted, Elasticsearch creates thousands of new mapping fields until cluster metadata chokes (mapping explosion); if strict mapping rejects them, the Sink DLQ floods rapidly. <em>Defense:</em> validate strict schemas at the API boundary and Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>), configure <code>"dynamic": "strict"</code> on production Elasticsearch indexes, and alert on sudden spikes in <code>labflow.es-sink-dlq</code> message rate.</li>
</ul>

<h3>How real teams do this in production</h3>
<ul>
  <li><strong>One connector + one consumer group per sink:</strong> never cram Elasticsearch + S3 + Redis writes into a single custom consumer service. Isolating consumer groups lets each sink scale independently (<code>tasks.max</code> &le; topic partitions), pause for maintenance, and replay from offset 0 without touching the other two sinks.</li>
  <li><strong>Least-privilege ACLs per sink (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>):</strong> the S3 Sink service account gets <code>READ</code> only on <code>labflow.audit.*</code> and S3 <code>PutObject</code> only on its target prefix (no <code>DeleteBucket</code>, no cross-environment credentials — avoiding a <code>10/10/2026</code>-style staging-into-prod leak!).</li>
  <li><strong>GitOps JSON + <code>ConfigProvider</code> secrets:</strong> every Sink Connector JSON lives in Git, passes PR review (checking <code>key.ignore</code>, <code>behavior.on.malformed.documents</code>, <code>flush.size</code>, <code>rotate.interval.ms</code> / <code>rotate.schedule.interval.ms</code>, <code>errors.tolerance</code>, and DLQ topic), and injects ES/R2/Redis credentials at runtime via <code>FileConfigProvider</code> or Vault — never plaintext in Git or <code>connect-configs</code>.</li>
  <li><strong>Three mandatory sink alerts (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>):</strong> (1) Connect Task state <code>FAILED</code> for &gt; 1 min, (2) Sink consumer group lag growing continuously or committed offset frozen (the Cloudflare 2023 lesson!), and (3) non-zero sudden spike in Sink DLQ rate.</li>
  <li><strong>Warehouse compaction &amp; lifecycle rules:</strong> even with sensible <code>flush.size</code>, teams schedule daily compaction/merge jobs (or Apache Iceberg maintenance) to merge hourly landing files into optimal ~128–256 MB Parquet files and attach S3 lifecycle policies to archive or expire raw landing files.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] Why stream PostgreSQL changes through Kafka into Elasticsearch and Redis instead of just updating PostgreSQL, Elasticsearch, and Redis right inside the Express/Spring API handler?</strong>
    <ul>
      <li><em>Model answer:</em> Updating three systems sequentially inside one HTTP handler creates triple dual-write bugs: if PostgreSQL succeeds and Elasticsearch times out, the index permanently drifts from the database, and slow search/S3 calls inflate user API latency. With Outbox/CDC &rarr; Kafka &rarr; independent Sink consumer groups, the API commits once to PostgreSQL, each sink retries and scales independently, and an Elasticsearch outage never breaks checkout or bookings.</li>
      <li><em>Follow-up "why":</em> What trade-off did you just accept by moving to asynchronous sinks? (<em>Eventual consistency:</em> a student might not see a newly added device in search for 1–2 seconds; write-critical checks must still read PostgreSQL.)</li>
      <li><em>Common mistake:</em> Saying "Kafka is faster than HTTP so it makes the API faster" while forgetting the core reason is <strong>decoupling failure domains and eliminating dual-write drift</strong>.</li>
    </ul>
  </li>
  <li><strong>[Junior] An Elasticsearch Sink Connector crashes right after indexing a bulk batch and replays the last 100 Kafka messages. How do you guarantee zero duplicate documents and handle deleted rows?</strong>
    <ul>
      <li><em>Model answer:</em> Set <code>key.ignore=false</code> so Kafka's record key (the entity's primary key, e.g. <code>DEV-OSC-01</code>) becomes Elasticsearch's deterministic <code>_id</code>, making every replayed upsert idempotent. For deletes, emit a Kafka tombstone (<code>value=null</code> with the same key) and set <code>behavior.on.null.values=delete</code> so the Sink issues a delete by <code>_id</code>.</li>
      <li><em>Follow-up "why":</em> What happens if one record in that 100-message bulk has a string where Elasticsearch expects an integer? (With default <code>behavior.on.malformed.documents=fail</code> / <code>errors.tolerance=none</code>, the Task goes <code>FAILED</code> and stops the whole partition; you must set <code>behavior.on.malformed.documents</code> to <code>warn</code>/<code>ignore</code> alongside <code>errors.tolerance=all</code> + a Sink DLQ when the connector supports <code>ErrantRecordReporter</code>, and alert on DLQ count.)</li>
      <li><em>Common mistake:</em> Answering "enable Kafka exactly-once transactions" — Kafka transactions only cover Kafka-to-Kafka pipelines, not external Elasticsearch HTTP bulk calls!</li>
    </ul>
  </li>
  <li><strong>[Mid 1–2 years] Explain the "Small File Problem" in an S3 Sink Connector, and explain how S3 Sink can avoid duplicate rows in a data warehouse when Kafka Connect is at-least-once.</strong>
    <ul>
      <li><em>Model answer:</em> Flushing too frequently (low <code>flush.size</code> or tiny rotation interval) creates millions of tiny S3 objects, blowing up PUT request bills and slowing analytical engines with excessive file-open/LIST overhead. Fix it by batching with <code>flush.size</code> + <code>rotate.interval.ms</code> (deterministic record-time rotation) or <code>rotate.schedule.interval.ms</code> (wall-clock rotation for silent partitions), Hive time partitioning, and gzip/Parquet compression. To avoid duplicate rows on crash-before-commit replay, name objects deterministically by <code>&lt;topic&gt;+&lt;partition&gt;+&lt;startOffset&gt;</code> and commit the Kafka offset only after S3 <code>PutObject</code> succeeds — a deterministic replay overwrites the exact same S3 key atomically.</li>
      <li><em>Follow-up "why":</em> What is the trade-off between on-time flushing and exactly-once? (With <code>timestamp.extractor=Record</code>, <code>rotate.interval.ms</code> stays deterministic so replay is duplicate-free, but a silent partition does not flush; turning on wall-clock <code>rotate.schedule.interval.ms</code> flushes silent partitions on schedule but breaks deterministic batch boundaries — requiring downstream Iceberg or SQL <code>MERGE</code> deduplication.)</li>
      <li><em>Common mistake:</em> Thinking S3 supports appending rows into an existing object — S3/R2 objects are immutable, so every flush creates or atomically replaces an entire object.</li>
    </ul>
  </li>
  <li><strong>[Senior 3+ years] Compare Cache-Invalidate vs Cache-Update when syncing Kafka events into Redis. If you pick Cache-Update, how can stale data still overwrite fresh data even though Kafka preserves order per partition?</strong>
    <ul>
      <li><em>Model answer:</em> Cache-Invalidate (<code>UNLINK</code> on event) is simpler and immune to out-of-order Kafka events (though still needing a short TTL for the classic reader-refill race and stampede protection on hot keys). Cache-Update (<code>HSET</code> + TTL) keeps hot keys warm continuously, but out-of-order events can still arrive via retry topics, DLQ replays, partition rescaling, or multiple upstream topics. To guarantee monotonicity, carry an entity <code>version</code> (or DB LSN) in every event and execute an atomic Redis Lua script that updates the hash only when <code>newVer &gt; curVer</code>, always paired with a safety TTL and either tombstone <code>UNLINK</code> or a short-lived versioned delete marker when late retries can trail deletes.</li>
      <li><em>Follow-up "why":</em> Why do a Lua script instead of <code>GET version</code> in Node.js followed by <code>HSET</code>? (Two concurrent retries/instances can interleave between <code>GET</code> and <code>HSET</code> — a classic TOCTOU race; Lua executes atomically on Redis's single command thread.)</li>
      <li><em>Common mistake:</em> Assuming "same Kafka key = same partition = out-of-order is impossible" and forgetting retry topics, DLQ replays, and multi-producer updates.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Reproduce the zombie-delete trap in Elasticsearch Sink (Demo 1):</strong> Run <code>KEY_IGNORE=true NULL_BEHAVIOR=delete BATCH_SIZE=4 ERRORS_TOLERANCE=all node chay/kafka-7-4-sink/01-mo-phong-elasticsearch-sink.mjs</code>. Observe that even though <code>null=delete</code> is enabled, <code>docMaDaXoa(DEV-CAM-99)</code> stays <strong>1</strong> and <code>docTrungLap</code> jumps to <strong>2</strong> because <code>topic+partition+offset</code> <code>_id</code>s cannot be matched by a Kafka-key delete and split each device update into a new document! Re-run with <code>KEY_IGNORE=false</code> to confirm both drop to <strong>0</strong>.</li>
    <li><strong>Measure the Small File trade-off on real compressed files (Demo 2):</strong> Run <code>FLUSH_SIZE=10 node chay/kafka-7-4-sink/02-mo-phong-s3-warehouse-sink.mjs</code> and compare its file count, PUT count, and total compressed bytes against the default run (<code>flush.size=40</code>). Notice why smaller batches hurt BOTH PUT request count (25 vs 7) AND gzip compression ratio (83% vs 91% reduction on this repetitive synthetic dataset — exact percentages vary by payload, while the trend "larger batches compress better" holds generally!).</li>
    <li><strong>Break and fix the Redis Cache Sink on real Redis 8.2.2 (Demo 3):</strong> Run <code>USE_LUA_GUARD=0 BATCH_EVENTS=400 node chay/kafka-7-4-sink/03-redis-sink-that.mjs</code> (requires <code>cong-cu/redis-tam.mjs</code> from Lesson 0.2 and <code>redis-server</code>). Watch <code>LAB-A101</code> corrupt back to <code>version=2 status=AVAILABLE</code> (<code>ghiDeCu=1</code>), then re-run with default <code>USE_LUA_GUARD=1</code> and verify <code>version=3 status=OCCUPIED</code> with <code>ghiDeCu=0</code>.</li>
    <li><strong>Design the LabFlow sink map for Lab 7:</strong> Before jumping into <a href="/courses/kafka/learn?lessonSlug=kafka-7-5-lab">Lesson 7.5 (Chapter 7 Lab)</a>, sketch which LabFlow topic feeds Elasticsearch, which feeds S3/R2, and which feeds Redis — writing down the exact Kafka key, delete behavior, batching setting, and DLQ topic name for each.</li>
  </ol>
  <p><strong>Done when:</strong> you have verified <code>docTrungLap=0</code> and <code>docMaDaXoa(DEV-CAM-99)=0</code> in Demo 1, compared <code>FLUSH_SIZE=10</code> (24 files / 83% gzip) vs <code>flush.size=40</code> (6 files / 91% gzip, 0 duplicate rows on crash replay) in Demo 2, and seen <code>ghiDeCu=1</code> turn into <code>ghiDeCu=0</code> with <strong>0 keys missing TTL</strong> (the TTL hygiene check prints <code>0</code>) on real Redis in Demo 3.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Fan-out Sink Architecture</span><span class="v">Feeding multiple independent destinations (search, warehouse, cache) from one Kafka topic via separate consumer groups.</span></div>
  <div class="kv"><span class="k">Deterministic <code>_id</code> (<code>key.ignore=false</code>)</span><span class="v">Using the Kafka record key as Elasticsearch's document ID so updates and at-least-once replays overwrite idempotently.</span></div>
  <div class="kv"><span class="k">Index Alias</span><span class="v">A logical pointer in Elasticsearch that lets you replay Kafka into a new <code>v2</code> index and swap atomically with zero downtime.</span></div>
  <div class="kv"><span class="k">Small File Problem</span><span class="v">Flushing tiny objects into S3/R2, inflating PUT costs and choking warehouse query engines on metadata overhead.</span></div>
  <div class="kv"><span class="k">Hive-Style Partitioning</span><span class="v">Organizing S3/R2 keys by <code>year=YYYY/month=MM/day=dd/hour=HH</code> so analytical queries prune irrelevant folders.</span></div>
  <div class="kv"><span class="k">Offset-Based S3 Key</span><span class="v">Naming flushed files <code>topic+partition+startOffset</code> so a deterministic crash replay overwrites the exact same object atomically.</span></div>
  <div class="kv"><span class="k">Cache-Invalidate vs Cache-Update</span><span class="v">Deleting Redis keys on change (<code>UNLINK</code>) versus pushing new payloads directly (<code>HSET</code> + TTL) from Kafka events.</span></div>
  <div class="kv"><span class="k">Atomic Version Guard (Lua)</span><span class="v">A Redis Lua script that compares <code>newVer &gt; curVer</code> atomically so late retries or DLQ replays cannot overwrite fresher cache state.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>One Kafka event log can safely feed Elasticsearch (search), S3/R2 (warehouse), and Redis (cache) simultaneously — giving each sink its own independent consumer group, lag budget, and failure isolation.</li>
  <li>For <strong>Elasticsearch Sinks</strong>, always set <code>key.ignore=false</code> (deterministic entity <code>_id</code>), <code>behavior.on.null.values=delete</code> (tombstone cleanup), <code>_bulk</code> batching, <code>behavior.on.malformed.documents</code> + Sink DLQ (with <code>ErrantRecordReporter</code>) for mapping conflicts, and an Index Alias for zero-downtime reindexing from Kafka.</li>
  <li>For <strong>S3 / Cloudflare R2 Sinks</strong>, defeat the Small File Problem with <code>flush.size</code>, Hive time partitioning, and gzip/Parquet compression — and choose explicitly between deterministic <code>rotate.interval.ms</code> (preserves effectively exactly-once with <code>topic+partition+startOffset</code> filenames, but silent partitions do not flush) versus wall-clock <code>rotate.schedule.interval.ms</code> (flushes silent partitions on schedule, requiring downstream Iceberg/<code>MERGE</code> deduplication).</li>
  <li>For <strong>Redis Cache Sinks</strong>, pick Cache-Invalidate (<code>UNLINK</code>, immune to out-of-order Kafka events — always paired with short TTL and stampede/consistency defenses for read-refill races) by default when views span multiple tables, or Cache-Update with Redis Pipelines, mandatory safety TTLs, an atomic Lua version guard, and a short-lived versioned delete marker if late retries can follow tombstones.</li>
  <li>Real-world lessons from Cloudflare (2022–2023) and <code>cuongthai.com</code> (<code>10/10/2026</code>): monitor whether Sink committed offsets actually advance (not just TCP health), mask PII upstream before fan-out, and strictly isolate staging vs production sink credentials.</li>
  <li>You have now completed the full Chapter 7 pipeline (Connect &rarr; Debezium CDC &rarr; Outbox &rarr; Sinks) and are ready to wire it end to end in <a href="/courses/kafka/learn?lessonSlug=kafka-7-5-lab">Lesson 7.5 — Chapter 7 Lab</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka — Official Documentation (Kafka Connect)</span><span class="lc-sub">Authoritative reference for SinkTask offset commits, Converters, SMTs, Sink DLQs, and Connect worker configuration.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Kafka Connect &amp; Sink Patterns</span><span class="lc-sub">Practical guides and architecture patterns for streaming Kafka topics into Elasticsearch, S3 object storage, warehouses, and Redis.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">KafkaJS — Batch Consumption &amp; Manual Offset Commits</span><span class="lc-sub">Documentation for Node.js eachBatch consumers, resolveOffset, and explicit commitOffsets when building thin cache sinks.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka — Reference Documentation</span><span class="lc-sub">Official reference for @KafkaListener manual acknowledgment, batch listeners, and error handlers in Spring Boot sink services.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — 1 Trillion Messages on Apache Kafka</span><span class="lc-sub">Real production architecture showing Kafka Connect frameworks fanning out typed Protobuf streams across 14 clusters.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Restarting Unhealthy Kafka Consumers</span><span class="lc-sub">Why offset-progress liveness checks on Kubernetes catch stuck Kafka consumers (and by extension, sinks) that still look connected to brokers.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · Kafka Connect và CDC</span>
<h2>Một dòng sự kiện Kafka nuôi đồng thời Elasticsearch, S3/R2 và Redis — cách thiết kế Sink không trùng, không file vụn, không ghi đè dữ liệu cũ</h2>
<p class="lead">Qua ba bài <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">7.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">7.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">7.3</a>, bạn đã dựng xong nửa bên trái của đường ống dữ liệu: đưa thay đổi từ PostgreSQL vào Kafka nguyên tử, sạch sẽ, không lỗi ghi hai nơi. Giờ là phần thu hoạch ở nửa bên phải: các <strong>Sink Connector (bộ nối đích)</strong> và consumer đích chia nhánh (fan-out) đúng một cuốn nhật ký Kafka đó ra <strong>Elasticsearch</strong> (tìm kiếm toàn văn), <strong>S3 / Cloudflare R2</strong> (hồ dữ liệu và kho phân tích), và <strong>Redis</strong> (bộ đệm nóng dưới mili-giây). Tuy cả ba đều đọc Kafka qua consumer group, mỗi đích lại có một kiểu hỏng hoàn toàn khác khi cấu hình sai — trong bài này bạn sẽ nắm chắc đơn vị gom lô, mẹo chống trùng (idempotency), cách xử lý bản ghi xoá (tombstone) và lỗi thực chiến của từng đích, kiểm chứng bằng hai mô phỏng Node.js và một demo chạy THẬT trên Redis 8.2.2.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1 — Bốn khuôn làm bộ đệm</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Redis 6.4 — Nhất quán bộ đệm và CSDL</a>, <a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">Redis 1.4 — Pipeline</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-1-s3">Cloud AWS 2.1 — Bucket và object S3</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-2-r2-giao-thuc-s3">Cloud AWS 2.2 — Giao thức S3 và Cloudflare R2</a>, <a href="/courses/object-storage/learn?lessonSlug=os-0-2-model">Object Storage 0.2 — Mô hình bucket, key, object</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-3-elk">Log từ A–Z — Bộ lab Elasticsearch + Kibana</a>: bạn đã biết bốn khuôn cache và pipeline của Redis, cách bucket/object S3 và R2 hoạt động, và chỉ mục Elasticsearch trông ra sao. <strong>Bài này không giảng lại nền tảng đó</strong> — ta đi sâu trọn vẹn vào tầng <strong>Kafka &rarr; Đích (Sink)</strong>: khoá <code>_id</code> quyết định và ghi lô <code>_bulk</code> cho Elasticsearch, đặt tên tệp theo offset và gom lô cho S3/R2, cùng chốt Lua kiểm phiên bản (version guard) và vệ sinh TTL cho Redis cache sink.</p></div>

<p><em>Ranh giới khoá học:</em> phần chuyên sâu về bộ tách từ (analyzer), mapping và reindex Elasticsearch sẽ học kỹ ở khoá <a href="/courses/search-elasticsearch">Search: Elasticsearch &amp; OpenSearch</a> (<a href="/courses/search-elasticsearch/learn?lessonSlug=search-3-4-reindex-alias">3.4</a> và <a href="/courses/search-elasticsearch/learn?lessonSlug=search-8-3-cdc">8.3</a>); định dạng tệp hồ dữ liệu (Parquet, Apache Iceberg) và nạp bằng Spark sẽ học kỹ ở <a href="/courses/data-engineering">Data Engineering</a> (<a href="/courses/data-engineering/learn?lessonSlug=dataeng-5-1-lake">5.1</a>, <a href="/courses/data-engineering/learn?lessonSlug=dataeng-5-2-table-format">5.2</a>) và <a href="/courses/spark-lakehouse/learn?lessonSlug=spark-lh-7-2-cdc-vao-lake">Spark &amp; Lakehouse 7.2</a>. Ở đây ta bám sát những gì Kafka Connect Sink và consumer Kafka buộc phải làm đúng.</p>

<h3>1. Một dòng sự kiện, ba kiểu đích hoàn toàn khác nhau: vì sao Search, Warehouse và Cache không thể dùng chung một công thức</h3>
<p>Hãy tưởng tượng topic Kafka như <strong>bảng tin trung tâm của toà soạn</strong> phát ra mọi biến động đã chốt từ PostgreSQL của LabFlow (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>). Ba bộ phận khác hẳn nhau cùng đăng ký đọc đúng một bảng tin đó:</p>
<ul>
  <li><strong>Tìm kiếm (Search — Elasticsearch / OpenSearch)</strong> giống <strong>tủ phiếu tra cứu thư viện</strong>: sinh viên gõ "máy hiện sóng toà Alpha" là phải ra ngay danh sách thiết bị khớp từ khoá. Bản cập nhật phải ghi đè đúng lá phiếu cũ, bản xoá phải rút lá phiếu đó khỏi ngăn kéo, và một dòng sai kiểu chữ/số không được phép làm tắc cả quầy thủ thư.</li>
  <li><strong>Kho dữ liệu / Hồ dữ liệu (Data Warehouse / Data Lake — S3, Cloudflare R2 &rarr; ClickHouse, BigQuery, Snowflake, Iceberg)</strong> giống <strong>kho lưu chứng từ kế toán</strong>: đội phân tích không bao giờ mở từng tờ biên lai lẻ — họ quét cả tháng lượt đặt phòng và số đo cảm biến IoT một lần. Bỏ 240 tờ biên lai lẻ vào 240 bìa hồ sơ riêng sẽ làm vỡ kho; bạn phải đóng gói thành từng thùng nén theo khung giờ và dán nhãn số thứ tự rõ ràng.</li>
  <li><strong>Bộ đệm (Cache — Redis)</strong> giống <strong>tấm bảng phấn ngay quầy lễ tân</strong>: API liếc nhìn hàng nghìn lần mỗi giây để biết phòng <code>LAB-A101</code> đang <code>AVAILABLE</code> (trống) hay <code>OCCUPIED</code> (có người). Nó cần đọc dưới mili-giây, có hạn xoá (TTL) chống tràn RAM, và sợ nhất một kẻ thù lén lút: tờ tin cũ bị kẹt mạng đến muộn rồi xoá mất trạng thái mới trên bảng!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nguồn (7.2–7.3)</span><span class="lz-t">PostgreSQL + Outbox/CDC</span><span class="lz-d">LabFlow chỉ ghi đặt phòng, danh mục thiết bị và trạng thái phòng một lần vào PostgreSQL; Debezium đẩy sự kiện sạch vào Kafka.</span></div>
  <div class="lz-step"><span class="lz-k">Trục Kafka</span><span class="lz-t">Topic bền vững phân vùng</span><span class="lz-d"><code>labflow.catalog.devices</code>, <code>labflow.audit.bookings</code>, <code>labflow.events.room_status.v1</code> lưu giữ sự kiện tách biệt khỏi tình trạng sống/chết của từng đích.</span></div>
  <div class="lz-step"><span class="lz-k">Nhóm Đích 1</span><span class="lz-t">Elasticsearch Sink</span><span class="lz-d">Consumer group <code>connect-labflow-es-sink</code> gom lô <code>_bulk</code> với <code>_id = key</code>, xoá theo tombstone, đẩy bản ghi lệch mapping sang DLQ.</span></div>
  <div class="lz-step"><span class="lz-k">Nhóm Đích 2</span><span class="lz-t">S3 / R2 Warehouse Sink</span><span class="lz-d">Consumer group <code>connect-labflow-s3-sink</code> gom lô thành tệp nén theo giờ đặt tên <code>topic+partition+startOffset</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhóm Đích 3</span><span class="lz-t">Redis Cache Sink</span><span class="lz-d">Consumer group <code>labflow-redis-cache-sink</code> dùng Redis Pipeline cập nhật/xoá khoá có TTL bắt buộc và chốt Lua kiểm version.</span></div>
</div>

<p>Điểm đắt giá nhất khi đặt Kafka ở giữa là <strong>cách ly vùng ảnh hưởng (blast-radius isolation)</strong>. Mỗi đích chạy một consumer group độc lập (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>). Nếu Elasticsearch ngừng 30 phút để bảo trì, chỉ nhóm <code>connect-labflow-es-sink</code> tăng lag an toàn trên Kafka, trong khi API ghi PostgreSQL, luồng lưu trữ S3/R2 và bộ đệm Redis vẫn chạy băng băng không hề hấn gì.</p>

<table>
  <thead>
    <tr>
      <th>Chiều thiết kế</th>
      <th>Đích Tìm kiếm (Elasticsearch)</th>
      <th>Đích Kho / Hồ dữ liệu (S3 / R2)</th>
      <th>Đích Bộ đệm (Redis)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Kiểu đọc chính</strong></td>
      <td>Tìm toàn văn, lọc đa tiêu chí, tìm gần đúng tiếng Việt/Anh</td>
      <td>Quét SQL phân tích trên hàng triệu dòng lịch sử</td>
      <td>Tra cứu trực tiếp theo khoá (<code>HGETALL</code> / <code>GET</code>) dưới 1 ms</td>
    </tr>
    <tr>
      <td><strong>Đơn vị gom lô tự nhiên</strong></td>
      <td>Gói HTTP <code>_bulk</code> (vài trăm tài liệu hoặc vài MB)</td>
      <td>Tệp lớn phân vùng theo thời gian (chục MB / hàng nghìn dòng)</td>
      <td>Gói Redis Pipeline (vài chục–vài trăm lệnh mỗi vòng mạng)</td>
    </tr>
    <tr>
      <td><strong>Mẹo chống trùng (idempotency)</strong></td>
      <td>Khoá tài liệu quyết định <code>_id = Kafka key</code> (<code>key.ignore=false</code>)</td>
      <td>Tên object theo offset <code>topic+partition+startOffset</code> (ghi đè nguyên tử)</td>
      <td>Xoá <code>UNLINK</code> tự idempotent, hoặc Lua <code>if newVer &gt; curVer</code></td>
    </tr>
    <tr>
      <td><strong>Xử lý xoá / Tombstone (<code>null</code>)</strong></td>
      <td><code>behavior.on.null.values=delete</code> xoá tài liệu theo <code>_id</code></td>
      <td>Giữ sự kiện xoá như dòng lịch sử (append-only, gộp bảng sau)</td>
      <td><code>UNLINK</code> khoá ngay để dữ liệu đã xoá biến mất khỏi cache</td>
    </tr>
    <tr>
      <td><strong>Độ tươi dữ liệu điển hình</strong></td>
      <td>~1–5 giây (gần thời gian thực theo nhịp refresh Lucene)</td>
      <td>Vài phút (chu kỳ xả tệp 1–15 phút)</td>
      <td>Vài chục đến vài trăm mili-giây</td>
    </tr>
    <tr>
      <td><strong>Lỗi cấu hình tệ nhất</strong></td>
      <td><code>key.ignore=true</code> (tài liệu trùng) + thiếu DLQ khi lệch mapping</td>
      <td><code>flush.size=1</code> (hàng triệu file vụn) hoặc đặt tên tệp bằng UUID ngẫu nhiên</td>
      <td>Ghi đè <code>SET/HSET</code> trần không kiểm version hoặc quên đặt TTL</td>
    </tr>
  </tbody>
</table>

<h3>2. Đích Tìm kiếm (Elasticsearch / OpenSearch): khoá <code>_id</code> quyết định, Bulk API, Tombstone và lệch Mapping</h3>
<p>Khi sinh viên mở LabFlow gõ "Rigol Oscilloscope" hoặc lọc thiết bị còn trống ở toà Alpha, chạy <code>ILIKE '%rigol%'</code> trực tiếp lên PostgreSQL sẽ phải quét toàn bảng. Thay vào đó, LabFlow nối topic <code>labflow.catalog.devices</code> sang chỉ mục Elasticsearch bằng một Sink Connector. Vì Kafka Connect giao bản ghi theo ngữ nghĩa <strong>ít nhất một lần (at-least-once — <a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Bài 4.1</a>)</strong>, bốn cấu hình dưới đây quyết định hệ tìm kiếm của bạn sạch hay loạn:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Poll &amp; SMT làm sạch</span><span class="lz-v">Sink Task đọc lô từ <code>labflow.catalog.devices</code> (đã bóc phong bì Debezium và làm phẳng key thành chuỗi ở source bằng SMT / Outbox Bài 7.2–7.3, hoặc làm ngay tại sink bằng <code>ExtractNewRecordState</code> + <code>ExtractField&#36;Key</code>), rồi định tuyến alias và che dữ liệu cá nhân (<code>RegexRouter</code> / <code>MaskField</code>, Bài 7.1).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Ánh xạ khoá <code>_id</code></span><span class="lz-v">Bắt buộc đặt <code>key.ignore=false</code> để Kafka key (<code>DEV-OSC-01</code>) làm <code>_id</code> của tài liệu Elasticsearch. Mọi bản cập nhật hay phát lại sau sự cố đều ghi đè đúng 1 tài liệu duy nhất, thay vì tách mỗi lần cập nhật thành một tài liệu riêng mang <code>_id = topic+partition+offset</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Xử lý Tombstone</span><span class="lz-v">Đặt <code>behavior.on.null.values=delete</code> để khi nhận bản ghi bia mộ (<code>key=DEV-CAM-99, value=null</code>), Sink gửi lệnh <code>delete</code> trong gói bulk thay vì im lặng bỏ qua.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Gom lô <code>_bulk</code> &amp; DLQ</span><span class="lz-v">Gom nhiều bản ghi thành 1 lệnh <code>POST /_bulk</code> (<code>batch.size</code> / <code>max.buffered.records</code>). Ghép <code>behavior.on.malformed.documents</code> (<code>warn</code>/<code>ignore</code>) với <code>errors.tolerance=all</code> + Sink DLQ (khi connector hỗ trợ <code>ErrantRecordReporter</code>) để một bản ghi lệch kiểu (<code>mapper_parsing_exception</code>) không làm chết cả partition!</span></div>
</div>

<p>Thêm một nguyên tắc sống còn cho Elasticsearch trên production: <strong>không bao giờ trỏ API tìm kiếm thẳng vào tên chỉ mục vật lý như <code>labflow_devices_v1</code></strong>. Hãy luôn trỏ qua một <strong>Index Alias (bí danh chỉ mục)</strong> tên <code>labflow_devices</code>. Khi bạn cần đổi kiểu trường hoặc bộ tách từ tiếng Việt (mapping của Elasticsearch không cho sửa tại chỗ), nhờ Kafka giữ cuốn nhật ký danh mục nén gọn (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a> — compacted topic), bạn chỉ việc tạo <code>labflow_devices_v2</code>, bật một Sink Connector mới đọc từ offset <code>earliest</code>, chờ lag về <code>0</code> rồi tráo alias nguyên tử — không một giây downtime!</p>

<h4>Demo 1 (mô phỏng thuần Node.js chạy thật): chứng minh tài liệu trùng, tài liệu "ma" đã xoá, lợi ích <code>_bulk</code> và DLQ khi lệch mapping</h4>
<p>Chạy chương trình mô phỏng sau trên 10 sự kiện danh mục thiết bị LabFlow — gồm cập nhật tiền cọc của <code>DEV-OSC-01</code>, mô phỏng sập và đọc lại (replay) offset 2..3, bản ghi tombstone xoá <code>DEV-CAM-99</code> ở offset 5, và 1 bản ghi lệch kiểu mapping (<code>depositVnd: "300k"</code> thay vì số nguyên) ở offset 6:</p>

<pre><code class="language-bash">node chay/kafka-7-4-sink/01-mo-phong-elasticsearch-sink.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-7-4-sink/01-mo-phong-elasticsearch-sink.mjs</span>
if (rec.value === null) {
  if (cfg.nullBehavior === 'delete') index.delete(rec.key);
  continue;
}
if (typeof rec.value.depositVnd !== 'number') {
  const err = &#96;mapper_parsing_exception: failed to parse field [depositVnd] of type [integer] (value="&#36;{rec.value.depositVnd}")&#96;;
  if (cfg.errorsTolerance === 'all') { dlq.push({ offset: rec.offset, key: rec.key, error: err }); continue; }
  state = 'FAILED';
  return false;
}
<span class="tok-comment">// Confluent ES Sink thật: key.ignore=true sinh _id xác định = topic+partition+offset</span>
const docId = cfg.keyIgnore ? &#96;&#36;{TOPIC}+0+&#36;{rec.offset}&#96; : rec.key;
index.set(docId, { ...rec.value, _id: docId });</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Kafka Connect Elasticsearch Sink
Môi trường đo: darwin arm64, Node v22.23.3
Đầu vào: 10 bản ghi gốc (+2 bản ghi replay offset 2..3 sau sự cố)

=== Kich ban A (SAI): key.ignore=true + bo qua tombstone + errors.tolerance=none ===
  Cau hinh     : key.ignore=true | null=ignore | batch.size=4 | errors.tolerance=none
  Sink Task    : state=FAILED | httpCalls=3 | committedOffset=6/10 | lag=4
  Chi muc ES   : tongDoc=5 | docTrungLap=1 | docMaDaXoa(DEV-CAM-99)=1 | dlq=0
  Ly do FAILED : offset=6: mapper_parsing_exception: failed to parse field [depositVnd] of type [integer] (value="300k")
  Kiem DEV-OSC-01: [labflow.catalog.devices+0+0:500000, labflow.catalog.devices+0+3:550000]

=== Kich ban B (NUA VOI): key.ignore=false + xoa tombstone, nhung batch.size=1 + khong DLQ ===
  Cau hinh     : key.ignore=false | null=delete | batch.size=1 | errors.tolerance=none
  Sink Task    : state=FAILED | httpCalls=9 | committedOffset=6/10 | lag=4
  Chi muc ES   : tongDoc=3 | docTrungLap=0 | docMaDaXoa(DEV-CAM-99)=0 | dlq=0
  Ly do FAILED : offset=6: mapper_parsing_exception: failed to parse field [depositVnd] of type [integer] (value="300k")
  Kiem DEV-OSC-01: [DEV-OSC-01:550000]

=== Kich ban C (CHUAN): key.ignore=false + xoa tombstone + bulk batch.size=4 + DLQ ===
  Cau hinh     : key.ignore=false | null=delete | batch.size=4 | errors.tolerance=all
  Sink Task    : state=RUNNING | httpCalls=3 | committedOffset=10/10 | lag=0
  Chi muc ES   : tongDoc=5 | docTrungLap=0 | docMaDaXoa(DEV-CAM-99)=0 | dlq=1
  Mau DLQ      : topic=labflow.es-sink-dlq | offset=6 | key=DEV-BAD-07 | err=mapper_parsing_exception
  Kiem DEV-OSC-01: [DEV-OSC-01:550000]</div>

<p>Đọc thẳng con số đo được trên máy soạn (macOS arm64, Node v22.23.3 — số đếm trên máy bạn sẽ khớp hệt):</p>
<ul>
  <li><strong>Kịch bản A (Sai):</strong> Để <code>key.ignore=true</code> khiến Confluent Elasticsearch Sink tạo <code>_id = topic+partition+offset</code> (là ID xác định theo offset, không phải ID ngẫu nhiên — nên việc replay đúng offset 2..3 ghi đè lại cùng <code>_id</code>, không tự tạo trùng). Trùng lặp thật sự xảy ra mỗi khi <strong>cập nhật cùng một thiết bị</strong>: offset 0 và offset 3 của <code>DEV-OSC-01</code> mang hai offset khác nhau nên thành <strong>2 tài liệu riêng biệt</strong> (<code>labflow.catalog.devices+0+0:500000</code> và <code>labflow.catalog.devices+0+3:550000</code> — lẫn cả giá cọc cũ!). Thiết bị đã xoá <code>DEV-CAM-99</code> vẫn sống thành "tài liệu ma" (<code>docMaDaXoa(DEV-CAM-99)=1</code>), còn offset 6 đánh sập luôn task (<code>lag=4</code>).</li>
  <li><strong>Kịch bản B (Nửa vời):</strong> Sửa <code>key.ignore=false</code> + <code>null=delete</code> dứt điểm trùng do cập nhật (<code>docTrungLap=0</code>) và xoá sạch <code>DEV-CAM-99</code> (<code>0</code> bản ma), nhưng <code>batch.size=1</code> bắn tới <strong>9 lệnh HTTP</strong> thay vì 3, và offset 6 vẫn làm chết task, bỏ kẹt các thiết bị lành ở offset 7–9.</li>
  <li><strong>Kịch bản C (Chuẩn production):</strong> Khoá <code>_id</code> quyết định theo thực thể + xoá tombstone + gom lô <code>_bulk</code> (<code>httpCalls=3</code>) + xử lý DLQ (mô phỏng ở đây qua <code>errors.tolerance=all</code>; với connector ES thật nhớ ghép thêm <code>behavior.on.malformed.documents</code> ở Mục 5.1) lập chỉ mục trọn <strong>5</strong> thiết bị còn hiệu lực với <strong>0 trùng lặp</strong>, <strong>0 bản ma</strong>, cách ly đúng <strong>1</strong> bản ghi sai kiểu sang <code>labflow.es-sink-dlq</code> và giữ <strong><code>lag=0</code></strong>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bật <code>behavior.on.null.values=delete</code> nhưng lại quên tắt <code>key.ignore=true</code>!</strong> Khi <code>key.ignore=true</code>, connector thật đã lưu thiết bị dưới mã theo offset (<code>topic+partition+offset</code>, vd <code>labflow.catalog.devices+0+2</code>) chứ không phải Kafka key — nên lúc nhận tombstone, lệnh xoá theo key <code>DEV-CAM-99</code> (hay theo offset tombstone <code>+0+5</code>) đều không khớp với <code>_id</code> offset của bản ghi cũ, khiến tài liệu đã xoá vẫn hiện vĩnh viễn trên ô tìm kiếm và mỗi lần cập nhật lại đẻ thêm một tài liệu mới! Bạn sẽ tự tay tái hiện đúng cái bẫy này ở Bước 1 phần Thực hành.</p></div>

<h3>3. Đích Kho &amp; Hồ dữ liệu (S3 / Cloudflare R2): phá bẫy "file vụn" và đánh đổi giữa Exactly-Once với độ tươi dữ liệu</h3>
<p>Hệ thống nào chạy đủ lâu cũng sẽ có câu hỏi phân tích lịch sử: "Trong 12 tháng qua khoa nào đặt phòng lab nhiều nhất?" hay "Mẫu cảm biến nào hay báo lỗi nhất?". Chạy các câu <code>GROUP BY</code> nặng đó thẳng lên PostgreSQL production sẽ kéo chậm màn hình check-in của sinh viên. Thay vào đó, ta gắn một <strong>S3 Sink Connector</strong> (chạy được cả với kho tương thích S3 như <strong>Cloudflare R2</strong> đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-2-r2-giao-thuc-s3">Cloud AWS 2.2</a> và <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a>) để xả liên tục các topic Kafka vào bucket hồ dữ liệu cho ClickHouse, DuckDB, Trino, BigQuery, Snowflake hoặc Spark đọc về sau.</p>
<p>Khác hẳn Elasticsearch và Redis, <strong>object storage cực ghét ghi lắt nhắt từng mẩu nhỏ</strong>. Mỗi lệnh <code>PutObject</code> vừa tốn phí gọi API (trên AWS S3) vừa đẻ thêm một mục metadata; lúc công cụ phân tích quét 1.000.000 tệp JSON 200 byte, gần như toàn bộ thời gian trôi đi cho bắt tay HTTP và lệnh <code>LIST</code> thay vì đọc dữ liệu thật. Đó chính là <strong>bài toán file vụn (Small File Problem)</strong> kinh điển. Một S3 Sink Connector chuẩn giải quyết gọn bốn việc liên hoàn:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đệm theo partition &amp; thư mục thời gian kiểu Hive</div><div class="lz-nsub"><code>TimeBasedPartitioner</code> gom bản ghi theo partition Kafka và đường dẫn ngày/giờ (vd <code>topics/labflow.audit.bookings/year=2026/month=12/day=27/hour=10/</code>), giúp câu SQL phân tích bỏ qua các ngày/giờ không liên quan mà khỏi quét cả bucket.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cò xả tệp: phân biệt <code>flush.size</code>, <code>rotate.interval.ms</code> và <code>rotate.schedule.interval.ms</code></div><div class="lz-nsub"><code>flush.size</code> xả khi đủ N bản ghi (xác định). <code>rotate.interval.ms</code> (với <code>timestamp.extractor=Record</code>) xét theo <strong>timestamp của bản ghi</strong> và chỉ kiểm khi có bản ghi mới tới — giữ ranh giới xác định nhưng partition im lặng sẽ KHÔNG xả. Chỉ <code>rotate.schedule.interval.ms</code> mới chạy theo <strong>đồng hồ máy (wall-clock)</strong> để ép partition vắng khách ra tệp đúng hẹn, đổi lại phá tính xác định!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nén &amp; chọn định dạng phân tích</div><div class="lz-nsub">Tối thiểu nén JSONL bằng <code>gzip</code>/<code>zstd</code>; với kho dữ liệu lớn, ghi định dạng cột <strong>Parquet</strong> (đi kèm Schema Registry Avro/Protobuf — <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) để truy vấn chỉ đọc đúng vài cột cần thiết.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tên tệp quyết định theo offset &rarr; gần như Exactly-Once (khi xoay lô xác định)</div><div class="lz-nsub">Đặt tên tệp <code>&lt;topic&gt;+&lt;partition&gt;+&lt;startOffset&gt;.&lt;ext&gt;</code>, đẩy bằng lệnh <code>PutObject</code> nguyên tử, rồi <strong>chỉ commit offset Kafka SAU KHI S3 trả HTTP 200</strong>. Nếu Task sập ngay sau khi upload rồi replay lại đúng lô từ <code>startOffset</code> đó, S3 ghi đè nguyên tử lên đúng khoá cũ — kết quả <strong>0 dòng trùng</strong>!</div></div></div>
</div>

<p>Hãy thấy rõ <strong>đánh đổi không thể né giữa "ra tệp đúng hẹn" và "exactly-once"</strong>! Bước 4 chỉ khử trùng tuyệt đối khi ranh giới lô là xác định (dùng <code>flush.size</code> và/hoặc <code>rotate.interval.ms</code> với <code>timestamp.extractor=Record</code>), giúp lần replay dựng lại đúng từng khoảng offset — nhưng đổi lại, partition hoàn toàn im lặng sẽ nằm đợi bản ghi mới. Bật <code>rotate.schedule.interval.ms</code> (đồng hồ máy) ép partition vắng khách xả tệp đúng hẹn, <em>nhưng phá tính xác định</em> khiến lần replay sau sự cố có thể lệch ranh giới lô và sinh tệp chồng lấn (mất exactly-once). Bạn buộc phải chọn rõ: giữ ranh giới xác định (chấp nhận partition im lặng xả muộn), hoặc bật <code>rotate.schedule.interval.ms</code> để ra tệp đều đặn và ghép thêm bước khử trùng ở tầng kho dữ liệu như Apache Iceberg (<a href="/courses/data-engineering/learn?lessonSlug=dataeng-5-2-table-format">Data Engineering 5.2</a>) hay SQL <code>MERGE</code>.</p>

<h4>Demo 2 (ghi tệp &amp; nén gzip THẬT trong <code>tmp/kafka-7-4-sink/</code>): Thảm hoạ file vụn vs Gom lô đặt tên theo offset</h4>
<p>Chạy Demo 2 để ghi tệp thật vào thư mục tạm <code>tmp/kafka-7-4-sink/</code> (tự dọn sạch trong <code>finally</code>) cho 240 sự kiện kiểm toán đặt phòng LabFlow (3 partition, 2 khung giờ), so trực tiếp <code>flush.size=1</code> với <code>flush.size=40</code> + gzip + tên theo offset và bẫy đặt tên ngẫu nhiên khi sập trước commit:</p>

<pre><code class="language-bash">node chay/kafka-7-4-sink/02-mo-phong-s3-warehouse-sink.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-7-4-sink/02-mo-phong-s3-warehouse-sink.mjs</span>
const startOffset = String(recs[0].offset).padStart(10, '0');
const ext = compress ? 'jsonl.gz' : 'jsonl';
const fileName = deterministicName
  ? &#96;&#36;{TOPIC}+&#36;{partition}+&#36;{startOffset}.&#36;{ext}&#96;
  : &#96;&#36;{TOPIC}+&#36;{partition}+run-&#36;{uuidSeq++}.&#36;{ext}&#96;;
const payload = compress ? zlib.gzipSync(Buffer.from(jsonl, 'utf8')) : Buffer.from(jsonl, 'utf8');
fs.writeFileSync(path.join(fullDir, fileName), payload);</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật] Kafka Connect S3 / R2 Warehouse Sink (ghi tệp thật trong tmp/)
Môi trường đo: darwin arm64, Node v22.23.3
Đầu vào: 240 sự kiện (3 partition x 80 sự kiện, 2 khung giờ)

=== A-tham-hoa-file-vun ===
  Cau hinh     : flush.size=1 | gzip=false | keyTheoOffset=true | crashReplay=false
  Lenh PUT S3  : 240 | so tep trong bucket: 240 | kich thuoc TB/tep: 172 bytes
  Dung luong   : goc=41244 bytes -&gt; luu tren S3=41244 bytes (giam 0%)
  Warehouse doc: 240 dong (goc=240 | dongTrungLap=0)
  Mau khoa S3  : topics/labflow.audit.bookings/year=2026/month=12/day=27/hour=10/labflow.audit.bookings+0+0000000000.jsonl

=== B-gom-lo-gzip-ten-offset-chuan ===
  Cau hinh     : flush.size=40 | gzip=true | keyTheoOffset=true | crashReplay=true
  Lenh PUT S3  : 7 | so tep trong bucket: 6 | kich thuoc TB/tep: 604 bytes
  Dung luong   : goc=41244 bytes -&gt; luu tren S3=3623 bytes (giam 91%)
  Warehouse doc: 240 dong (goc=240 | dongTrungLap=0)
  Mau khoa S3  : topics/labflow.audit.bookings/year=2026/month=12/day=27/hour=10/labflow.audit.bookings+0+0000000000.jsonl.gz

=== C-sai-ten-tep-uuid-khi-replay ===
  Cau hinh     : flush.size=40 | gzip=true | keyTheoOffset=false | crashReplay=true
  Lenh PUT S3  : 7 | so tep trong bucket: 7 | kich thuoc TB/tep: 604 bytes
  Dung luong   : goc=41244 bytes -&gt; luu tren S3=4230 bytes (giam 90%)
  Warehouse doc: 280 dong (goc=240 | dongTrungLap=40)
  Mau khoa S3  : topics/labflow.audit.bookings/year=2026/month=12/day=27/hour=10/labflow.audit.bookings+0+run-1.jsonl.gz</div>

<p>Nhìn số tệp và số byte thật đo trên máy soạn (macOS arm64, Node v22.23.3):</p>
<ul>
  <li><strong>Kịch bản A (Thảm hoạ file vụn):</strong> <code>flush.size=1</code> bắn tới <strong>240 lệnh PUT</strong> và rải <strong>240 tệp tí hon 172 byte</strong> chiếm <strong>41.244 byte</strong>. Nhân lên 1 triệu sự kiện mỗi ngày là bạn gánh 1 triệu lệnh PUT mỗi ngày và làm nghẽn cổ chai mọi truy vấn phân tích!</li>
  <li><strong>Kịch bản B (Gom lô + gzip + tên theo offset):</strong> Đặt <code>flush.size=40</code> + nén gzip thật giảm dung lượng tới <strong>91%</strong> (từ <strong>41.244 byte xuống còn 3.623 byte</strong>) gọn trong <strong>6 tệp</strong>! Dù Task sập sau khi PUT lô cuối của partition 0 và phải bắn thêm <strong>lệnh PUT thứ 7</strong> khi replay, khoá <code>labflow.audit.bookings+0+0000000040.jsonl.gz</code> ghi đè nguyên tử chính nó — giữ đúng <strong>6 tệp</strong> và <strong>0 dòng trùng</strong> (<code>240/240</code>)! <em>(Lưu ý: con số 91% ở đây đến từ dữ liệu tổng hợp rất lặp dài 172 byte/bản ghi — tỉ lệ nén thực tế phụ thuộc mạnh vào dữ liệu của bạn; điều đúng chung cho mọi hệ thống là xu hướng "lô lớn nén tốt hơn rõ rệt so với tệp vụn".)</em></li>
  <li><strong>Kịch bản C (Bẫy tên tệp ngẫu nhiên):</strong> Chỉ cần đổi tên tệp sang dạng <code>run-&lt;id&gt;</code>, đúng cùng vụ sập replay đó để lại <strong>7 tệp</strong> trong bucket và thổi phồng bảng kho dữ liệu thành <strong>280 dòng (+40 lượt đặt phòng ảo bị đếm đúp)</strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm <code>rotate.interval.ms</code> với <code>rotate.schedule.interval.ms</code> cho partition vắng khách!</strong> Giả sử bạn đặt <code>flush.size=50000</code> cho giờ cao điểm, nhưng 2 giờ sáng một partition chỉ nhận 200 lượt đặt phòng rồi im bặt. Với <code>timestamp.extractor=Record</code>, <code>rotate.interval.ms</code> chỉ kiểm timestamp <em>khi có bản ghi mới tới</em> — nên 200 lượt đó vẫn kẹt trong RAM Worker tới tận sáng! Chỉ <code>rotate.schedule.interval.ms</code> (đồng hồ máy) mới ép partition im lặng xả tệp đúng hẹn, nhưng lại phá tính xác định và mất exactly-once — nên hãy chọn chủ động giữa xả xác định (<code>flush.size</code> + <code>rotate.interval.ms</code>) hay ra tệp đúng hẹn (<code>rotate.schedule.interval.ms</code> + khử trùng Iceberg/<code>MERGE</code> ở tầng sau) và cấp đủ RAM JVM cho Worker.</p></div>

<h3>4. Đích Bộ đệm (Redis): Đẩy dữ liệu mới (Cache-Update) vs Xoá khoá (Cache-Invalidate), Pipeline, TTL và chặn ghi đè dữ liệu cũ</h3>
<p>Giờ sang đích nhanh nhất trong bộ ba: <strong>Redis</strong>. Ở <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1</a> và <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">Redis 6.4</a>, bạn đã biết vì sao tự sửa Redis ngay trong hàm xử lý API cùng với PostgreSQL dễ sinh lệch dữ liệu khi CSDL commit xong còn lệnh Redis rớt mạng (hoặc hai request song song chạy lệch nhịp). Nuôi Redis từ dòng CDC/Outbox trên Kafka tách gọn việc cập nhật cache thành một luồng riêng — với hai chiến lược rõ ràng:</p>

<table>
  <thead>
    <tr>
      <th>Chiến lược</th>
      <th>Redis Sink thực thi lệnh gì</th>
      <th>Ưu điểm</th>
      <th>Nhược điểm &amp; khi nào chọn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cache-Invalidate (Xoá khoá)</strong></td>
      <td>Chạy <code>UNLINK labflow:room:&lt;id&gt;</code> khi có thay đổi; lượt đọc HTTP kế tiếp tự nạp lại từ PostgreSQL (cache-aside)</td>
      <td>Cực đơn giản; payload Kafka gọn; không bao giờ đẩy nhầm schema dở; miễn nhiễm với sự kiện Kafka đến lệch thứ tự</td>
      <td>Khoá nóng có một nhịp trượt cache, và vẫn còn race nạp lại cổ điển (reader đọc bản cũ từ DB &rarr; sink chạy <code>UNLINK</code> &rarr; reader mới <code>SET</code> bản cũ vào cache); luôn kèm TTL ngắn và chống giẫm đạp/nhất quán như <a href="/courses/redis/learn?lessonSlug=rd-6-3-giam-dap">Redis 6.3</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-4-nhat-quan">6.4</a>. Chọn mặc định khi dữ liệu cache ghép từ nhiều bảng.</td>
    </tr>
    <tr>
      <td><strong>Cache-Update / Push (Đẩy dữ liệu mới)</strong></td>
      <td>Chạy <code>HSET</code> / <code>SET ... EX &lt;ttl&gt;</code> thẳng từ sự kiện Kafka (+ <code>UNLINK</code> khi gặp tombstone)</td>
      <td>Khoá nóng luôn ấm 100% thời gian (không cú trượt lạnh lúc mở đăng ký phòng lab hay flash sale)</td>
      <td><strong>Dính bẫy ghi đè dữ liệu cũ</strong> khi replay DLQ hoặc gộp nhiều luồng nếu thiếu chốt version! Chọn khi một sự kiện mang đủ toàn bộ trạng thái đọc.</td>
    </tr>
  </tbody>
</table>

<p>Khoan đã: Kafka đã giữ thứ tự <em>trong cùng một partition</em> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>), vậy sao một bản ghi cũ vẫn có thể đến <em>sau</em> bản ghi mới ở Redis Cache-Update? Có ba tình huống production rất thật: (1) một <strong>retry topic hoặc đợt phát lại DLQ</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>) đưa bản ghi <code>version=2</code> từng lỗi quay lại 5 phút sau khi <code>version=3</code> đã ghi xong; (2) hai topic hoặc hai dịch vụ cùng cập nhật một khoá Redis; hoặc (3) tăng số partition làm đổi ánh xạ key (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>). Cách chặn triệt để nhất là đặt chốt so sánh <strong>ngay trong Redis</strong> bằng <strong>Lua script nguyên tử</strong> (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis 7.3</a>): kiểm <code>newVer &lt;= curVer</code> rồi chỉ ghi khi bản ghi mới lớn hơn hẳn — đồng thời LUÔN gắn <strong>TTL an toàn</strong> (<code>EXPIRE</code>) để không khoá nào sống vĩnh viễn ăn RAM!</p>

<p>Chú ý thêm một trường hợp biên tinh vi giữa tombstone và chốt Lua: lệnh <code>UNLINK</code> vô điều kiện xoá luôn cả trường <code>version</code> đang lưu! Nếu một sự kiện cũ (vd <code>version=2</code>) đến muộn <em>sau</em> khi tombstone (<code>version=3</code>) đã xoá khoá, <code>HGET version</code> trả về <code>nil</code> (<code>-1</code>) và sự kiện cũ đó sẽ <strong>hồi sinh lại khoá đã xoá</strong>. Với hệ thống có thể gặp retry/DLQ trễ sau lệnh xoá, thay vì <code>UNLINK</code> thẳng, hãy để tombstone ghi một <strong>marker đã xoá</strong> (<code>status="__DELETED__"</code> kèm <code>version</code> và TTL ngắn dài hơn cửa sổ retry) — hoặc giữ <code>version</code> tăng đơn điệu trong DB rồi so cả với marker đó trong Lua, còn phía reader coi <code>__DELETED__</code> như không tồn tại:</p>

<pre><code class="language-lua"><span class="tok-comment">-- Chốt Lua cho tombstone: ghi marker đã xoá kèm version và TTL ngắn thay vì UNLINK thẳng để chặn hồi sinh khoá</span>
local curVer = tonumber(redis.call('HGET', KEYS[1], 'version') or '-1')
if tonumber(ARGV[1]) &lt;= curVer then return 0 end
redis.call('HSET', KEYS[1], 'version', ARGV[1], 'status', '__DELETED__')
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[2]))
return 1</code></pre>

<p><em>(Để giữ ví dụ gọn, Demo 3 dưới đây minh hoạ <code>UNLINK</code> trực tiếp cho <code>LAB-OLD</code> và không kiểm ca event cũ đến sau tombstone; khi hệ thống có phát lại DLQ sau lệnh xoá, hãy dùng marker kèm version như đoạn Lua trên.)</em></p>

<h4>Demo 3 (chạy THẬT trên Redis 8.2.2 cổng <code>20046</code>): tốc độ Pipeline, bẫy ghi đè cũ vs chốt Lua, Tombstone và vệ sinh TTL</h4>
<p>Demo này bật một máy chủ <strong><code>redis-server</code> 8.2.2 thật</strong> qua <code>cong-cu/redis-tam.mjs</code> (đã dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>) và giao tiếp bằng <code>ioredis</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Cần cong-cu/redis-tam.mjs dựng ở Bài 0.2 và redis-server trên PATH</span>
node chay/kafka-7-4-sink/03-redis-sink-that.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-7-4-sink/03-redis-sink-that.mjs (chốt Lua nguyên tử chạy ngay trong Redis)</span>
const UPSERT_IF_NEWER_LUA = &#96;
local key = KEYS[1]
local newVer = tonumber(ARGV[1])
local status = ARGV[2]
local updatedBy = ARGV[3]
local ttl = tonumber(ARGV[4])
local curVer = tonumber(redis.call('HGET', key, 'version') or '-1')
if newVer &lt;= curVer then
  return 0
end
redis.call('HSET', key, 'version', newVer, 'status', status, 'updatedBy', updatedBy)
redis.call('EXPIRE', key, ttl)
return 1
&#96;;</code></pre>

<div class="out">=== Redis THẬT 8.2.2 (cổng 20046) — Cache Sink: Pipeline, Version Guard &amp; Tombstone ===
Môi trường đo: darwin arm64, Node v22.23.3, BATCH_EVENTS=200

[1] Thông lượng ghi 200 sự kiện (HSET + EXPIRE)
  Ghi lẻ từng lệnh (400 vòng mạng) : 33.22 ms
  Gom 1 Redis Pipeline              : 2.02 ms (nhanh hơn 16.5x)

[2] Sự kiện đến lệch thứ tự (version 1 -&gt; 3 -&gt; 2) + Tombstone (LAB-OLD)
  Sink ngây thơ (HSET trần)       : LAB-A101 -&gt; version=2 status=AVAILABLE | ghiDeCu=1 (SAI!)
  Sink cấu hình (USE_LUA_GUARD=1): LAB-A101 -&gt; version=3 status=OCCUPIED | apDung=3 | boQuaCu=1 | ghiDeCu=0
  Tombstone LAB-OLD (UNLINK)      : exists=0 | TTL con lai LAB-A101=300s

[3] Kiểm vệ sinh TTL (40 khoá phòng đang cache)
  Số khoá thiếu TTL (nguy cơ sống vĩnh viễn): 0</div>

<p>Xem từng kết quả chạy THẬT trên Redis 8.2.2 (một lần chạy đo trên máy soạn: macOS arm64, Node v22.23.3, Redis 8.2.2 — thời gian mili-giây trên máy bạn sẽ khác, còn các số đếm version và TTL luôn chính xác tuyệt đối):</p>
<ul>
  <li><strong>Kết quả 1 (Gom lô bằng Pipeline):</strong> Gửi lẻ 200 cặp lệnh <code>HSET</code> + <code>EXPIRE</code> tốn <strong>33,22 ms</strong> qua 400 vòng mạng nội bộ; gom thành một <code>redis.pipeline()</code> kéo xuống còn <strong>2,02 ms (nhanh hơn 16,5 lần)</strong> — chạy qua mạng container/VPC thật mức chênh còn lớn gấp nhiều lần nữa!</li>
  <li><strong>Kết quả 2 (Chốt version &amp; Tombstone):</strong> Khi một lượt retry muộn gửi <code>version=2 (AVAILABLE)</code> <em>sau</em> lúc <code>version=3 (OCCUPIED)</code> đã lên Redis, Sink ngây thơ dùng <code>HSET</code> trần lặng lẽ lật <code>LAB-A101</code> về <code>AVAILABLE</code> (<code>ghiDeCu=1</code>) — khiến sinh viên tưởng phòng trống dù đang có lớp! Chốt Lua nguyên tử chặn đứng <code>version=2</code> (<code>boQuaCu=1</code>, <code>ghiDeCu=0</code>), giữ nguyên <code>version=3 (OCCUPIED)</code> với TTL <code>300s</code>, và xoá sạch phòng cũ <code>LAB-OLD</code> bằng lệnh không chặn luồng <code>UNLINK</code> (<code>exists=0</code>).</li>
  <li><strong>Kết quả 3 (Vệ sinh TTL):</strong> Trong toàn bộ 40 khoá phòng đang cache, <strong>0 khoá</strong> bị quên TTL — chặn triệt để rò rỉ bộ nhớ Redis.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi Redis nhận từ Kafka như "CSDL lưu mãi mãi", bỏ quên TTL và bỏ quên chốt version.</strong> Thứ nhất, hễ đổi tên khoá hoặc rớt một bản ghi tombstone vào DLQ, các khoá không có TTL sẽ bám chết trong RAM Redis tới khi đụng trần <code>maxmemory</code> rồi đẩy nhầm khoá nóng ra ngoài. Thứ hai, không có chốt version tăng dần, chỉ một đợt phát lại DLQ từ hôm qua là đủ lật ngược trạng thái hôm nay. Luôn gắn TTL an toàn cho mọi khoá cache sink VÀ bảo vệ lệnh Cache-Update bằng Lua kiểm version (hoặc dùng Cache-Invalidate <code>UNLINK</code> cho gọn).</p></div>

<h3>5. Cấu hình Kafka Connect Sink thật và mã Consumer Node.js / Spring Boot cho cả 3 đích</h3>
<p>Khi nào nên dùng <strong>Kafka Connect Sink Connector</strong> dựng sẵn, và khi nào tự viết một <strong>consumer mỏng bằng Node.js (KafkaJS) hoặc Spring Boot (Spring Kafka)</strong>? Quy tắc thực chiến rất gọn: dùng <strong>Kafka Connect</strong> cho các đích bơm dữ liệu tiêu chuẩn khối lượng lớn (<strong>Elasticsearch Sink</strong> và <strong>S3 / Cloudflare R2 Sink</strong>), nơi plugin đã xử lý sẵn gom lô bulk, chia thư mục Hive, nén gzip/Parquet và commit offset. Còn với <strong>Redis cache sink</strong> cần mẫu khoá đặc thù theo miền nghiệp vụ, xoá nhiều khoá liên quan hoặc chạy chốt Lua kiểm version, nhiều đội chọn một dịch vụ consumer gọn ~80 dòng Node.js/Spring Boot chạy consumer group riêng.</p>
<p><em>(Các tệp JSON cấu hình Connect và mã Node.js / Spring Boot dưới đây KHÔNG chạy trong bài — cần cụm Kafka + Kafka Connect dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a> kèm plugin đích ngoài; hành vi tương đương đã chạy kiểm chứng ở Demo 1–3 phía trên.)</em></p>

<h4>5.1 JSON Elasticsearch Sink Connector (có <code>_id</code> quyết định, xoá tombstone, DLQ và <code>FileConfigProvider</code>)</h4>
<pre><code class="language-json">{
  "name": "labflow-devices-es-sink",
  "config": {
    "connector.class": "io.confluent.connect.elasticsearch.ElasticsearchSinkConnector",
    "tasks.max": "3",
    "topics": "labflow.catalog.devices",
    "connection.url": "https://es-internal.labflow.local:9200",
    "connection.username": "&#36;{file:/etc/kafka-connect/secrets.properties:es_user}",
    "connection.password": "&#36;{file:/etc/kafka-connect/secrets.properties:es_pass}",
    "key.converter": "org.apache.kafka.connect.storage.StringConverter",
    "value.converter": "org.apache.kafka.connect.json.JsonConverter",
    "value.converter.schemas.enable": "false",
    "key.ignore": "false",
    "schema.ignore": "true",
    "write.method": "upsert",
    "behavior.on.null.values": "delete",
    "behavior.on.malformed.documents": "warn",
    "batch.size": "500",
    "max.buffered.records": "2000",
    "max.in.flight.requests": "5",
    "transforms": "routeAlias,maskPii",
    "transforms.routeAlias.type": "org.apache.kafka.connect.transforms.RegexRouter",
    "transforms.routeAlias.regex": "labflow&#92;&#92;.catalog&#92;&#92;.devices",
    "transforms.routeAlias.replacement": "labflow_devices",
    "transforms.maskPii.type": "org.apache.kafka.connect.transforms.MaskField&#36;Value",
    "transforms.maskPii.fields": "ownerEmail",
    "errors.tolerance": "all",
    "errors.deadletterqueue.topic.name": "labflow.es-sink-dlq",
    "errors.deadletterqueue.topic.replication.factor": "3",
    "errors.deadletterqueue.context.headers.enable": "true"
  }
}</code></pre>
<p><strong>Hai điểm thực chiến cần kiểm kỹ trước khi POST tệp JSON này lên Kafka Connect:</strong></p>
<ul>
  <li><strong>Key phẳng dạng chuỗi vs key struct mặc định của Debezium:</strong> Cấu hình này dùng <code>StringConverter</code> + <code>key.ignore=false</code> vì topic <code>labflow.catalog.devices</code> đã được làm phẳng payload và key thành chuỗi (<code>DEV-OSC-01</code>) — nhờ Outbox Event Router (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) hoặc đã gắn SMT <code>ExtractNewRecordState</code> + <code>ExtractField&#36;Key</code> ngay ở Debezium source (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>). Nếu bạn trỏ thẳng vào một topic Debezium <em>thô</em> có key là JSON struct (<code>{"id":"DEV-OSC-01"}</code>), <code>StringConverter</code> sẽ biến <code>_id</code> Elasticsearch thành cả chuỗi JSON <code>{"id":"DEV-OSC-01"}</code>! Khi đó hãy đổi <code>key.converter</code> sang <code>JsonConverter</code> và thêm <code>ExtractNewRecordState</code> + <code>ExtractField&#36;Key</code> (<code>field=id</code>) vào chuỗi <code>transforms</code> của sink.</li>
  <li><strong>Bản ghi sai mapping &amp; <code>ErrantRecordReporter</code>:</strong> <code>errors.tolerance=all</code> + DLQ của Kafka Connect tự bắt lỗi ở tầng Converter và SMT, còn lỗi lệch mapping do Elasticsearch trả về (<code>mapper_parsing_exception</code>) còn chịu chi phối bởi <code>behavior.on.malformed.documents</code> của chính connector (mặc định <code>fail</code>; đặt <code>warn</code> hoặc <code>ignore</code> tuỳ phiên bản plugin — nhớ đối chiếu tài liệu đúng phiên bản bạn cài). Chỉ bản ghi lỗi mapping/malformed mới đi DLQ (lỗi cụm ES tạm mất kết nối vẫn retry), và DLQ phía sink chỉ hoạt động khi connector hỗ trợ <code>ErrantRecordReporter</code>.</li>
</ul>

<h4>5.2 JSON S3 / Cloudflare R2 Warehouse Sink Connector (gom lô, chia thư mục Hive, nén gzip)</h4>
<pre><code class="language-json">{
  "name": "labflow-audit-r2-sink",
  "config": {
    "connector.class": "io.confluent.connect.s3.S3SinkConnector",
    "tasks.max": "3",
    "topics": "labflow.audit.bookings",
    "s3.bucket.name": "labflow-datalake-prod",
    "store.url": "https://&lt;account-id&gt;.r2.cloudflarestorage.com",
    "s3.region": "auto",
    "aws.access.key.id": "&#36;{file:/etc/kafka-connect/secrets.properties:r2_access_key}",
    "aws.secret.access.key": "&#36;{file:/etc/kafka-connect/secrets.properties:r2_secret_key}",
    "storage.class": "io.confluent.connect.s3.storage.S3Storage",
    "format.class": "io.confluent.connect.s3.format.json.JsonFormat",
    "s3.compression.type": "gzip",
    "flush.size": "10000",
    "rotate.interval.ms": "300000",
    "partitioner.class": "io.confluent.connect.storage.partitioner.TimeBasedPartitioner",
    "path.format": "'year'=YYYY/'month'=MM/'day'=dd/'hour'=HH",
    "partition.duration.ms": "3600000",
    "locale": "en-US",
    "timezone": "UTC",
    "timestamp.extractor": "Record",
    "value.converter": "org.apache.kafka.connect.json.JsonConverter",
    "value.converter.schemas.enable": "false"
  }
}</code></pre>
<p><em>Lưu ý về nhà cung cấp plugin &amp; cơ chế xoay tệp:</em> tên lớp <code>connector.class</code> và tên khoá cấu hình có thể khác đôi chút giữa plugin của Confluent, bản mã nguồn mở của Aiven (OpenSearch/Elasticsearch, S3) hay connector chính chủ của Elastic/ClickHouse/Snowflake — luôn đối chiếu tài liệu đúng plugin bạn gắn vào <code>plugin.path</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a>). Ở cấu hình trên, <code>rotate.interval.ms</code> đi với <code>timestamp.extractor=Record</code> giữ ranh giới lô xác định (gần như exactly-once) nhưng chỉ xoay khi có bản ghi mới tới; nếu cần partition im lặng vẫn xả theo đồng hồ máy, hãy thêm <code>rotate.schedule.interval.ms</code> và khử trùng ở tầng sau (Iceberg / SQL <code>MERGE</code>). Khi muốn xuất dạng cột Parquet lên S3, đổi <code>JsonFormat</code> sang <code>ParquetFormat</code> đi kèm Schema Registry (Avro/Protobuf).</p>

<h4>5.3 Consumer Redis Cache Sink mỏng bằng Node.js (KafkaJS + ioredis) và Java (Spring Kafka + StringRedisTemplate)</h4>
<pre><code class="language-typescript"><span class="tok-comment">// Node.js (TypeScript) — KafkaJS đọc theo lô (eachBatch) ghi Redis qua Pipeline + Lua kiểm version</span>
<span class="tok-comment">// (Không chạy trong bài — cần broker ở Bài 0.2 và gói kafkajs; chốt Lua đã chạy thật ở Demo 3)</span>
import { Kafka } from 'kafkajs';
import Redis from 'ioredis';

const kafka = new Kafka({ clientId: 'labflow-redis-sink', brokers: ['127.0.0.1:9092'] });
const consumer = kafka.consumer({ groupId: 'labflow-redis-cache-sink' });
const redis = new Redis(process.env.REDIS_URL ?? 'redis://127.0.0.1:6379');
redis.defineCommand('upsertRoomIfNewer', {
  numberOfKeys: 1,
  lua: &#96;local cur = tonumber(redis.call('HGET', KEYS[1], 'version') or '-1')
        if tonumber(ARGV[1]) &lt;= cur then return 0 end
        redis.call('HSET', KEYS[1], 'version', ARGV[1], 'status', ARGV[2])
        redis.call('EXPIRE', KEYS[1], tonumber(ARGV[3]))
        return 1&#96;,
});

await consumer.connect();
await consumer.subscribe({ topic: 'labflow.events.room_status.v1', fromBeginning: false });
await consumer.run({
  autoCommit: false,
  eachBatch: async ({ batch, resolveOffset, heartbeat }) =&gt; {
    if (batch.messages.length === 0) return;
    const pipe = redis.pipeline();
    let lastOffset = batch.messages[0].offset;
    for (const msg of batch.messages) {
      lastOffset = msg.offset;
      const roomId = msg.key?.toString();
      if (!roomId) continue;
      const cacheKey = &#96;labflow:room:&#36;{roomId}&#96;;
      if (msg.value === null) {
        pipe.unlink(cacheKey);
      } else {
        const ev = JSON.parse(msg.value.toString()) as { version: number; status: string };
        (pipe as any).upsertRoomIfNewer(cacheKey, ev.version, ev.status, 300);
      }
    }
    const results = await pipe.exec();
    if (!results) throw new Error('Redis pipeline returned null');
    <span class="tok-comment">// pipe.exec() của ioredis trả mảng [err, res] chứ không tự ném lỗi từng lệnh — phải duyệt kiểm trước khi commit!</span>
    const failed = results.find(([err]) =&gt; err !== null);
    if (failed) throw failed[0];

    resolveOffset(lastOffset);
    <span class="tok-comment">// Khi autoCommit: false, gọi trực tiếp commitOffsets (lastOffset + 1) thay vì commitOffsetsIfNecessary()</span>
    await consumer.commitOffsets([{
      topic: batch.topic,
      partition: batch.partition,
      offset: (BigInt(lastOffset) + 1n).toString(),
    }]);
    await heartbeat();
  },
});</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java (Spring Boot / Spring Kafka) — @KafkaListener từng bản ghi chỉ commit offset sau khi Lua Redis thành công</span>
<span class="tok-comment">// Bắt buộc cấu hình trong application.properties để inject được Acknowledgment:</span>
<span class="tok-comment">//   spring.kafka.consumer.enable-auto-commit=false</span>
<span class="tok-comment">//   spring.kafka.listener.ack-mode=manual</span>
<span class="tok-comment">// (Muốn đọc theo lô, đặt spring.kafka.listener.type=batch và đổi tham số thành List&lt;ConsumerRecord&lt;String, RoomStatusEvent&gt;&gt;.)</span>
<span class="tok-comment">// (Không chạy trong bài — cần Spring Boot + Kafka từ Bài 6.1; chốt Lua đã chạy thật ở Demo 3)</span>
@Component
public class RoomStatusRedisSink {
    private final StringRedisTemplate redis;
    private final DefaultRedisScript&lt;Long&gt; upsertIfNewer;

    public RoomStatusRedisSink(StringRedisTemplate redis) {
        this.redis = redis;
        this.upsertIfNewer = new DefaultRedisScript&lt;&gt;(
            "local cur = tonumber(redis.call('HGET', KEYS[1], 'version') or '-1') " +
            "if tonumber(ARGV[1]) &lt;= cur then return 0 end " +
            "redis.call('HSET', KEYS[1], 'version', ARGV[1], 'status', ARGV[2]) " +
            "redis.call('EXPIRE', KEYS[1], tonumber(ARGV[3])) return 1",
            Long.class
        );
    }

    @KafkaListener(topics = "labflow.events.room_status.v1", groupId = "labflow-redis-cache-sink")
    public void onRoomEvent(ConsumerRecord&lt;String, RoomStatusEvent&gt; rec, Acknowledgment ack) {
        String key = "labflow:room:" + rec.key();
        if (rec.value() == null) {
            redis.unlink(key);
        } else {
            redis.execute(upsertIfNewer, List.of(key),
                String.valueOf(rec.value().version()), rec.value().status(), "300");
        }
        ack.acknowledge();
    }
}</code></pre>

<h3>6. "Nếu… thì sao", thực tế vận hành từ Cloudflare &amp; cuongthai.com, và góc kẻ xấu</h3>
<p>Trước khi cho nhiều Sink chạy song song trên production, hãy kiểm thử trong đầu bốn cú sốc vận hành hay gặp nhất:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nếu… 1</span><span class="lz-t">Elasticsearch sập 30 phút giờ cao điểm?</span><span class="lz-d">Chỉ <code>connect-labflow-es-sink</code> dừng lại và tăng lag trong Kafka (retention 7 ngày gánh êm). API PostgreSQL, S3 Sink và Redis Sink chạy bình thường 100%. Khi ES lên lại, gói bulk tự đuổi kịp.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu… 2</span><span class="lz-t">Cần đổi mapping trường trên Elasticsearch?</span><span class="lz-d">Tạo chỉ mục mới <code>labflow_devices_v2</code>, bật một Sink Connector mới đọc từ <code>earliest</code> trên topic compacted, đợi lag = 0 rồi tráo alias <code>labflow_devices</code> nguyên tử — không gián đoạn tìm kiếm.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu… 3</span><span class="lz-t">Partition S3/R2 quá vắng khách ban đêm?</span><span class="lz-d"><code>rotate.interval.ms</code> (với timestamp bản ghi <code>Record</code>) chỉ xoay khi có bản ghi mới tới, nên partition im lặng hoàn toàn vẫn nằm kẹt trong RAM tới sáng! Để ép xả đúng hẹn theo đồng hồ máy, đặt <code>rotate.schedule.interval.ms</code> — chấp nhận đánh đổi mất exactly-once xác định và khử trùng ở tầng kho dữ liệu (Iceberg / <code>MERGE</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Nếu… 4</span><span class="lz-t">Redis Sink bị trễ (lag) 3 phút lúc mở đặt phòng?</span><span class="lz-d">Màn hình xem danh sách có thể chậm vài giây (nhất quán sau cùng — eventual consistency), nên API bấm "Xác nhận đặt phòng" BẮT BUỘC vẫn kiểm tra trực tiếp trên PostgreSQL — không bao giờ tin cache cho lệnh ghi tiền hay giữ chỗ!</span></div>
</div>

<h4>Bằng chứng thực tế có nguồn: Cloudflare &amp; cuongthai.com</h4>
<ul>
  <li><strong>Cloudflare Engineering (<a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">19/07/2022</a> &amp; <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">24/01/2023</a>):</strong> Cloudflare dùng Kafka trên production từ 2014 qua 14 cụm (~330 node), xử lý hơn một nghìn tỉ tin nhắn liên dịch vụ trong tám năm tính đến 7/2022, với khung connector dựa trên Kafka Connect và quy ước mỗi topic đúng một kiểu Protobuf. Bài blog kỹ thuật ngày 24/01/2023 rút ra bài học cho <strong>consumer Kafka nói chung</strong> chạy trên Kubernetes: kiểm tra sống (liveness probe) kiểu cũ chỉ kiểm xem còn kết nối tới broker hay không nên consumer bị kẹt vẫn báo "khoẻ"; họ đổi sang kiểm dựa trên offset/lag (committed offset có tiến lên hay không) để Kubernetes tự khởi động lại consumer kẹt. <strong>Suy ra cho Sink</strong> (vốn cũng là một Kafka consumer): chỉ kiểm kết nối tới broker là chưa đủ, mà phải giám sát committed offset của Sink có thật sự tiến lên hay không.</li>
  <li><strong>Sự cố thật của <code>cuongthai.com</code>:</strong>
    <div class="note-ct"><p>Ngày <strong>10/10/2026</strong>, một lần chạy dev/test trên máy cá nhân với khoá Cloudflare R2 production thật đã đẩy <strong>98 tệp rác</strong> lên thẳng bucket production (phải dọn tay từng tệp). Với S3/Elasticsearch/Redis Sink Connector, rủi ro này nhân lên gấp mười: chỉ một tệp JSON copy nhầm trỏ cụm Connect staging sang bucket R2 hoặc alias Elasticsearch production là rác thử nghiệm phủ kín kết quả tìm kiếm và kho dữ liệu thật trong vài giây! Tương tự, ngày <strong>18/08/2026</strong>, một lần deploy trên chiếc <strong>VPS 6 GB RAM</strong> chết giữa chừng vì <code>no space left on device</code> (đĩa VPS tụt còn 1,8 GB lúc build Next.js) — từ bài học đĩa chật trên một VPS đơn đó, suy ra vì sao chỉ mục tìm kiếm nặng và kho lưu lịch sử dài hạn nên nằm ở đích chuyên biệt bên ngoài (như Cloudflare R2) thay vì nhồi chung vào đĩa VPS của PostgreSQL.</p></div>
  </li>
</ul>

<h4>Góc kẻ xấu (hai kịch bản giả định)</h4>
<ul>
  <li><strong>Kịch bản giả định 1 — Khuếch đại rò rỉ dữ liệu cá nhân (PII) qua fan-out &amp; bucket S3/Elasticsearch để ngỏ:</strong> Giả sử lập trình viên lỡ nhét số điện thoại hay số căn cước vào payload sự kiện mà không che bằng SMT <code>MaskField</code>. Ba Sink Connector lập tức nhân bản trường nhạy cảm đó sang Elasticsearch, S3/R2 và Redis. Nếu bucket S3 quên bật Block Public Access (<a href="/courses/cloud-aws/learn?lessonSlug=aws-2-3-quyen">Cloud AWS 2.3</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-6-lo-bucket">Cloud AWS 2.6</a>) hoặc cụm Elasticsearch mở trần không xác thực/TLS, một lỗi nhỏ ở đầu nguồn lập tức phơi dữ liệu cá nhân trên cả ba kho — và khi người dùng yêu cầu xoá dữ liệu cá nhân, bạn phải lục tìm từng tệp gzip/Parquet bất biến trên S3! <em>Cách phòng:</em> bỏ hoặc che PII <em>trước</em> khi ra topic hoặc bằng SMT ngay trong Connect, khoá chặt Block Public Access + mã hoá trên S3/R2, bật TLS + xác thực cho Elasticsearch và Redis, tuyệt đối không xả bí mật vào hồ dữ liệu.</li>
  <li><strong>Kịch bản giả định 2 — Tấn công phình mapping (mapping explosion) &amp; làm ngập DLQ Elasticsearch Sink:</strong> Kẻ xấu phát hiện một endpoint công khai cho phép gửi JSON lồng nhau tự do thiếu bước kiểm dữ liệu vào (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2</a>), bèn bắn hàng nghìn sự kiện chứa tên trường ngẫu nhiên (<code>"x_9f3a": 1</code>, <code>"x_8b2c": 2</code>...). Nếu chỉ mục Elasticsearch để dynamic mapping mở tự do, nó sẽ sinh hàng nghìn trường mới tới khi metadata cụm tê liệt; còn nếu bật mapping nghiêm mà không chặn từ API, topic DLQ bị ngập lụt dữ liệu rác. <em>Cách phòng:</em> kiểm chặt schema ngay cửa API và Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>), đặt <code>"dynamic": "strict"</code> cho chỉ mục Elasticsearch production, và đặt cảnh báo khi tốc độ tin vào <code>labflow.es-sink-dlq</code> tăng vọt bất thường.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mỗi đích một connector và một consumer group riêng:</strong> tuyệt đối không nhồi lệnh ghi Elasticsearch + S3 + Redis vào chung một dịch vụ consumer. Tách nhóm giúp từng đích co giãn riêng (<code>tasks.max</code> &le; số partition), tạm dừng bảo trì riêng và đọc lại từ offset 0 mà không ảnh hưởng hai đích còn lại.</li>
  <li><strong>Phân quyền tối thiểu (ACL) cho từng Sink (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>):</strong> tài khoản S3 Sink chỉ có quyền <code>READ</code> trên đúng nhóm topic <code>labflow.audit.*</code> và chỉ có quyền <code>PutObject</code> vào đúng prefix đích (không quyền xoá bucket, tách cứng khoá staging với production để không bao giờ lặp sự cố kiểu <code>10/10/2026</code>).</li>
  <li><strong>Quản trị JSON bằng GitOps + <code>ConfigProvider</code>:</strong> mọi tệp JSON Sink Connector nằm trong Git, có bước review PR (soi kỹ <code>key.ignore</code>, <code>behavior.on.malformed.documents</code>, <code>flush.size</code>, <code>rotate.interval.ms</code> / <code>rotate.schedule.interval.ms</code>, <code>errors.tolerance</code> và topic DLQ), còn mật khẩu ES/R2/Redis bơm lúc chạy qua <code>FileConfigProvider</code> hay Vault — không bao giờ ghi chữ trần vào Git hoặc <code>connect-configs</code>.</li>
  <li><strong>Ba cảnh báo bắt buộc cho Sink (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>):</strong> (1) trạng thái Connect Task chuyển <code>FAILED</code> quá 1 phút, (2) consumer lag của nhóm Sink tăng liên tục hoặc committed offset đứng yên (bài học Cloudflare 2023!), và (3) tốc độ bản ghi đổ vào Sink DLQ vọt lên khác 0.</li>
  <li><strong>Gộp tệp (compaction) &amp; vòng đời bucket kho dữ liệu:</strong> ngay cả khi đã chỉnh <code>flush.size</code> hợp lý, đội data vẫn chạy job gộp hằng ngày (hoặc bảo trì Apache Iceberg) để gộp tệp hạ cánh theo giờ thành tệp Parquet chuẩn ~128–256 MB và đặt luật lifecycle trên S3 để chuyển lạnh hoặc dọn tệp thô cũ.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Vì sao phải đẩy thay đổi PostgreSQL qua Kafka sang Elasticsearch và Redis thay vì gọi ghi luôn cả PostgreSQL, Elasticsearch và Redis ngay trong controller Express/Spring?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Ghi nối tiếp ba nơi trong một request HTTP gây lỗi ghi đa nơi (dual/triple write): PostgreSQL commit xong mà Elasticsearch timeout là chỉ mục lệch vĩnh viễn khỏi CSDL, đồng thời độ trễ của search/S3 kéo chậm thẳng API người dùng. Đi qua Outbox/CDC &rarr; Kafka &rarr; các nhóm Sink độc lập, API chỉ commit một lần vào PostgreSQL, mỗi đích tự thử lại và co giãn riêng, và Elasticsearch chết cũng không làm hỏng đặt phòng hay thanh toán.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> Đổi lại bạn phải chấp nhận đánh đổi gì khi tách bất đồng bộ? (<em>Nhất quán sau cùng — eventual consistency:</em> thiết bị mới thêm có thể mất 1–2 giây mới hiện trên ô tìm kiếm; mọi thao tác ghi nhạy cảm như trừ tiền/giữ chỗ vẫn phải kiểm trực tiếp PostgreSQL.)</li>
      <li><em>Lỗi hay gặp:</em> Chỉ trả lời "vì Kafka nhanh hơn HTTP nên API nhanh hơn" mà quên lý do gốc là <strong>tách vùng lỗi và triệt tiêu lệch dữ liệu giữa nhiều kho</strong>.</li>
    </ul>
  </li>
  <li><strong>[Junior] Một Elasticsearch Sink Connector sập ngay sau khi ghi xong một gói bulk và replay lại 100 bản ghi Kafka cuối. Làm sao đảm bảo không sinh tài liệu trùng và xử lý đúng bản ghi đã xoá?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Đặt <code>key.ignore=false</code> để Kafka key (khoá chính thực thể, vd <code>DEV-OSC-01</code>) làm <code>_id</code> quyết định trong Elasticsearch — mọi bản ghi replay sẽ upsert đè đúng 1 tài liệu nên hoàn toàn idempotent. Với bản ghi xoá, phát tombstone (<code>value=null</code> cùng key) và cấu hình <code>behavior.on.null.values=delete</code> để Sink gửi lệnh xoá theo đúng <code>_id</code>.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> Nếu 1 trong 100 bản ghi đó gửi chuỗi vào trường Elasticsearch định nghĩa là số nguyên thì sao? (Với mặc định <code>behavior.on.malformed.documents=fail</code> / <code>errors.tolerance=none</code>, Task chuyển <code>FAILED</code> làm đứng cả partition; phải đặt <code>behavior.on.malformed.documents</code> là <code>warn</code>/<code>ignore</code> cùng <code>errors.tolerance=all</code> + Sink DLQ khi connector hỗ trợ <code>ErrantRecordReporter</code>, và đặt cảnh báo số tin DLQ.)</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "bật Kafka Transaction để đạt exactly-once" — giao dịch Kafka chỉ áp trong nội bộ Kafka &rarr; Kafka, không bọc được lệnh HTTP <code>_bulk</code> ra Elasticsearch!</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] Giải thích "Small File Problem" (bài toán file vụn) ở S3 Sink Connector, và làm sao S3 Sink tránh đếm trùng dòng trong kho dữ liệu khi Kafka Connect chỉ là at-least-once?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Xả tệp quá nhỏ (<code>flush.size</code> hoặc chu kỳ xoay quá thấp) đẻ ra hàng triệu tệp tí hon, đội chi phí lệnh PUT và khiến công cụ truy vấn kho dữ liệu tốn hầu hết thời gian cho thao tác mở/liệt kê tệp. Khắc phục bằng gom lô <code>flush.size</code> + <code>rotate.interval.ms</code> (xoay xác định theo timestamp bản ghi) hoặc <code>rotate.schedule.interval.ms</code> (xoay theo đồng hồ máy cho partition im lặng), phân vùng thư mục Hive theo thời gian và nén gzip/Parquet. Để tránh trùng dòng khi sập trước lúc commit offset, đặt tên tệp quyết định theo <code>&lt;topic&gt;+&lt;partition&gt;+&lt;startOffset&gt;</code> và chỉ commit offset sau khi S3 <code>PutObject</code> trả 200 — khi replay đúng ranh giới lô xác định, S3 ghi đè nguyên tử lên đúng khoá cũ.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> Đánh đổi giữa "ra tệp đúng hẹn" và "exactly-once" nằm ở đâu? (Với <code>timestamp.extractor=Record</code>, <code>rotate.interval.ms</code> giữ tính xác định nên không trùng khi replay nhưng partition im lặng sẽ không xả; còn bật <code>rotate.schedule.interval.ms</code> theo đồng hồ máy giúp partition vắng khách ra tệp đúng hẹn nhưng phá ranh giới lô xác định — nên cần thêm Iceberg hoặc truy vấn khử trùng <code>MERGE</code> ở tầng kho dữ liệu.)</li>
      <li><em>Lỗi hay gặp:</em> Tưởng S3 cho phép "ghi nối thêm (append)" dòng mới vào cuối tệp đang có — object trên S3/R2 là bất biến, mỗi lần flush là tạo mới hoặc ghi đè trọn vẹn một object.</li>
    </ul>
  </li>
  <li><strong>[3+ năm] So sánh Cache-Invalidate và Cache-Update khi đồng bộ sự kiện Kafka vào Redis. Nếu chọn Cache-Update, vì sao dữ liệu cũ vẫn có thể ghi đè dữ liệu mới dù Kafka giữ thứ tự trong mỗi partition?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Cache-Invalidate (<code>UNLINK</code> khi có sự kiện) gọn nhẹ và miễn nhiễm với sự kiện Kafka lệch thứ tự (dù vẫn cần TTL ngắn cho race nạp lại từ reader và chống giẫm đạp với khoá nóng). Cache-Update (<code>HSET</code> + TTL) giữ cache luôn ấm, nhưng bản ghi cũ vẫn có thể tới sau bản ghi mới qua retry topic, phát lại DLQ, đổi số partition hoặc nhiều nguồn cùng ghi một khoá. Để chặn tuyệt đối, gắn trường <code>version</code> (hoặc LSN CSDL) tăng dần vào sự kiện và chạy Lua script nguyên tử trong Redis chỉ cập nhật khi <code>newVer &gt; curVer</code>, luôn kèm TTL an toàn và dùng <code>UNLINK</code> hoặc marker đã xoá có version + TTL ngắn nếu có thể gặp retry trễ sau tombstone.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> Vì sao phải viết Lua trong Redis thay vì đọc <code>HGET version</code> ở Node.js rồi mới gọi <code>HSET</code>? (Hai worker/lượt retry song song có thể xen ngang giữa <code>HGET</code> và <code>HSET</code> — lỗi đua TOCTOU; còn Lua chạy nguyên tử trên luồng lệnh đơn của Redis.)</li>
      <li><em>Lỗi hay gặp:</em> Đinh ninh "cùng key = cùng partition = không bao giờ lệch thứ tự" mà quên mất retry topic, phát lại DLQ và nhiều dịch vụ cùng ghi.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tái hiện bẫy "tài liệu ma" ở Elasticsearch Sink (Demo 1):</strong> Chạy <code>KEY_IGNORE=true NULL_BEHAVIOR=delete BATCH_SIZE=4 ERRORS_TOLERANCE=all node chay/kafka-7-4-sink/01-mo-phong-elasticsearch-sink.mjs</code>. Quan sát rằng dù đã bật <code>null=delete</code>, số <code>docMaDaXoa(DEV-CAM-99)</code> vẫn bằng <strong>1</strong> và <code>docTrungLap</code> nhảy lên <strong>2</strong> vì <code>_id</code> dạng <code>topic+partition+offset</code> không khớp được với lệnh xoá theo Kafka key và tách mỗi lần cập nhật thành một tài liệu riêng! Chạy lại với <code>KEY_IGNORE=false</code> để xác nhận cả hai về <strong>0</strong>.</li>
    <li><strong>Đo đánh đổi file vụn trên tệp nén thật (Demo 2):</strong> Chạy <code>FLUSH_SIZE=10 node chay/kafka-7-4-sink/02-mo-phong-s3-warehouse-sink.mjs</code> rồi so số tệp, số lệnh PUT và tỉ lệ nén với lần chạy mặc định (<code>flush.size=40</code>). Chú ý rằng lô nhỏ vừa tăng số lệnh PUT (25 so với 7) vừa làm giảm hiệu quả nén gzip (chỉ giảm 83% thay vì 91% trên bộ dữ liệu tổng hợp rất lặp này — con số phần trăm phụ thuộc dữ liệu thật, còn xu hướng "gom lô lớn nén tốt hơn" đúng chung cho mọi hệ thống!).</li>
    <li><strong>Phá và sửa Redis Cache Sink trên Redis 8.2.2 thật (Demo 3):</strong> Chạy <code>USE_LUA_GUARD=0 BATCH_EVENTS=400 node chay/kafka-7-4-sink/03-redis-sink-that.mjs</code> (cần <code>cong-cu/redis-tam.mjs</code> từ Bài 0.2 và <code>redis-server</code>). Xem <code>LAB-A101</code> bị lật ngược về <code>version=2 status=AVAILABLE</code> (<code>ghiDeCu=1</code>), rồi chạy lại bản mặc định <code>USE_LUA_GUARD=1</code> để xác nhận giữ đúng <code>version=3 status=OCCUPIED</code> với <code>ghiDeCu=0</code>.</li>
    <li><strong>Vẽ bản đồ Sink LabFlow cho Lab 7:</strong> Trước khi bước vào <a href="/courses/kafka/learn?lessonSlug=kafka-7-5-lab">Bài 7.5 (Lab Chương 7)</a>, phác thảo trên giấy topic nào của LabFlow nuôi Elasticsearch, topic nào nuôi S3/R2 và topic nào nuôi Redis — ghi rõ Kafka key, cách xử lý xoá, cỡ gom lô và tên topic DLQ cho từng đích.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn kiểm được <code>docTrungLap=0</code> và <code>docMaDaXoa(DEV-CAM-99)=0</code> ở Demo 1, so được <code>FLUSH_SIZE=10</code> (24 tệp / giảm 83%) với <code>flush.size=40</code> (6 tệp / giảm 91%, 0 dòng trùng sau replay) ở Demo 2, và thấy <code>ghiDeCu=1</code> chuyển về <code>ghiDeCu=0</code> cùng <strong>Số khoá thiếu TTL = 0</strong> trên Redis thật ở Demo 3.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Fan-out Sink (Đích chia nhánh)</span><span class="v">Kiến trúc cho nhiều đích độc lập (tìm kiếm, kho dữ liệu, cache) cùng đọc một topic Kafka qua các consumer group riêng biệt.</span></div>
  <div class="kv"><span class="k">Deterministic <code>_id</code> (Khoá <code>_id</code> quyết định)</span><span class="v">Dùng Kafka key làm mã tài liệu Elasticsearch (<code>key.ignore=false</code>) để cập nhật và replay đều ghi đè idempotent.</span></div>
  <div class="kv"><span class="k">Index Alias (Bí danh chỉ mục)</span><span class="v">Con trỏ logic trong Elasticsearch cho phép đọc lại Kafka sang chỉ mục <code>v2</code> rồi tráo nóng không downtime.</span></div>
  <div class="kv"><span class="k">Small File Problem (Bài toán file vụn)</span><span class="v">Tình trạng xả quá nhiều tệp tí hon lên S3/R2, làm đội phí PUT và chậm truy vấn kho dữ liệu do chi phí metadata.</span></div>
  <div class="kv"><span class="k">Hive-Style Partitioning (Phân vùng thư mục kiểu Hive)</span><span class="v">Đặt đường dẫn S3/R2 dạng <code>year=YYYY/month=MM/day=dd/hour=HH</code> để công cụ phân tích cắt tỉa thư mục không cần quét.</span></div>
  <div class="kv"><span class="k">Offset-Based S3 Key (Tên tệp theo offset)</span><span class="v">Đặt tên tệp <code>topic+partition+startOffset</code> để lần replay sau sự cố ghi đè nguyên tử đúng khoá cũ trên S3/R2.</span></div>
  <div class="kv"><span class="k">Cache-Invalidate vs Cache-Update (Xoá khoá vs Đẩy mới)</span><span class="v">Xoá khoá Redis bằng <code>UNLINK</code> khi dữ liệu đổi so với đẩy thẳng payload mới (<code>HSET</code> + TTL) từ sự kiện Kafka.</span></div>
  <div class="kv"><span class="k">Atomic Version Guard (Chốt phiên bản nguyên tử bằng Lua)</span><span class="v">Đoạn Lua chạy ngay trong Redis so <code>newVer &gt; curVer</code> để chặn bản ghi cũ đến muộn ghi đè trạng thái mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một dòng sự kiện Kafka nuôi song song Elasticsearch (tìm kiếm), S3/R2 (kho dữ liệu) và Redis (cache) cực an toàn vì mỗi đích là một consumer group độc lập — một đích chậm hay sập không kéo sập hai đích còn lại hay CSDL gốc.</li>
  <li>Với <strong>Elasticsearch Sink</strong>, bộ tứ bắt buộc là <code>key.ignore=false</code> (<code>_id</code> quyết định theo thực thể), <code>behavior.on.null.values=delete</code> (xoá theo tombstone), gom lô <code>_bulk</code>, <code>behavior.on.malformed.documents</code> + Sink DLQ (khi hỗ trợ <code>ErrantRecordReporter</code>) cho lỗi lệch mapping, và dùng Index Alias để reindex từ Kafka không downtime.</li>
  <li>Với <strong>S3 / Cloudflare R2 Sink</strong>, trị bài toán file vụn bằng <code>flush.size</code>, phân vùng thư mục Hive theo thời gian và nén gzip/Parquet — đồng thời chọn rõ đánh đổi giữa <code>rotate.interval.ms</code> (xác định theo timestamp bản ghi, giữ gần như exactly-once với tên tệp <code>topic+partition+startOffset</code> nhưng partition im lặng không xả) với <code>rotate.schedule.interval.ms</code> (xả đúng hẹn theo đồng hồ máy nhưng cần khử trùng Iceberg/<code>MERGE</code> ở tầng sau).</li>
  <li>Với <strong>Redis Cache Sink</strong>, mặc định ưu tiên Cache-Invalidate (<code>UNLINK</code>, miễn nhiễm sự kiện Kafka lệch thứ tự — luôn kèm TTL ngắn và chống giẫm đạp/nhất quán cho race nạp lại từ reader) khi dữ liệu ghép từ nhiều bảng; nếu dùng Cache-Update hãy luôn gom Redis Pipeline, đặt TTL an toàn, chặn ghi đè dữ liệu cũ bằng chốt Lua kiểm version, và dùng marker đã xoá kèm version + TTL ngắn nếu có thể gặp retry trễ sau tombstone.</li>
  <li>Bài học thực tế từ Cloudflare (2022–2023) và <code>cuongthai.com</code> (<code>10/10/2026</code>): giám sát committed offset của Sink có thật sự tiến lên hay không, che dữ liệu cá nhân (PII) trước khi chia nhánh, và tách cứng khoá đích staging khỏi production.</li>
  <li>Bạn đã đi trọn chuỗi đường ống Chương 7 (Connect &rarr; Debezium CDC &rarr; Outbox &rarr; Sinks) và sẵn sàng ghép chạy toàn tuyến trong <a href="/courses/kafka/learn?lessonSlug=kafka-7-5-lab">Bài 7.5 — Lab Chương 7</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka — Tài liệu chính thức (Kafka Connect)</span><span class="lc-sub">Tham chiếu chuẩn về vòng đời SinkTask, commit offset, Converter, SMT, Sink DLQ và cấu hình Worker.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Mẫu kiến trúc Kafka Connect &amp; Sink</span><span class="lc-sub">Hướng dẫn thực hành đưa dòng sự kiện Kafka ra Elasticsearch, kho S3/warehouse và Redis.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">KafkaJS — Đọc theo lô (eachBatch) và commit offset thủ công</span><span class="lc-sub">Tài liệu xây consumer Node.js gom lô đẩy sang Redis Pipeline và kiểm soát chính xác thời điểm commit offset.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka — Tài liệu tham chiếu</span><span class="lc-sub">Tài liệu chính thức về @KafkaListener xác nhận offset thủ công, batch listener và xử lý lỗi khi viết dịch vụ Sink bằng Spring Boot.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — 1 nghìn tỉ tin nhắn trên Apache Kafka</span><span class="lc-sub">Kiến trúc thực tế dùng khung Kafka Connect và topic Protobuf chuẩn hoá trên 14 cụm (~330 node).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Tự khởi động lại consumer Kafka bị kẹt</span><span class="lc-sub">Vì sao kiểm tra tiến triển committed offset trên Kubernetes giúp bắt consumer Kafka (và suy ra là Sink) "kẹt mà vẫn khoẻ".</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — 🧪 Lab 7: Kafka Connect, PostgreSQL CDC, Outbox & Multi-Sink Pipeline (Milestone 7)|||7.5 — 🧪 Lab 7: Kafka Connect, CDC PostgreSQL, Outbox & Đích đa dạng (Mốc 7)",
      slug: "kafka-7-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 7 (Kafka Connect phân tán/Converter/SMT/DLQ/ConfigProvider, CDC PostgreSQL WAL logical decoding/heartbeat/slot, mẫu Transactional Outbox + OutboxEventRouter, và ba đích Elasticsearch/S3/Redis) kèm hướng dẫn hoàn thành Mốc dự án 7.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · Lab 7 + Project Milestone 7</span>
<h2>Repairing a broken CDC, Outbox &amp; Multi-Sink pipeline from PostgreSQL to Search, Warehouse and Cache</h2>
<p class="lead">Across Lessons 7.1 to 7.4 you studied each piece of Kafka data integration separately: Kafka Connect clusters, Debezium PostgreSQL CDC, the Transactional Outbox pattern, and three distinct Sink targets. In this lab you act as a platform engineer owning Ticket <strong>LF-701</strong>: audit four failing stations in LabFlow, pass all four automated checks (<code>0/4 &rarr; 4/4</code>), and complete <strong>Project Milestone 7</strong> running against a real PostgreSQL 14 WAL slot and a real Redis 8 server.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2 (WAL &amp; PITR)</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3 (Streaming Replication)</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4 (Transactional Outbox)</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 (Outbox &amp; Cache at Scale)</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1</a> / <a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">1.4</a> / <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">7.3 (Cache, Pipeline &amp; Lua)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-1-s3">Cloud AWS 2.1 (S3)</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1</a>, and <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Background Jobs 3.2</a>: how WAL files work, how polling outbox prevents dual writes, how S3 buckets store objects, and how Redis pipelines/Lua run atomically. This lab does <strong>not</strong> repeat those foundations — it focuses strictly on the Kafka Connect + Debezium WAL + OutboxEventRouter + Multi-Sink integration layer.</p></div>
<p>This lab synthesizes all four lessons of Chapter 7: <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">7.1 (Kafka Connect)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">7.2 (PostgreSQL CDC &amp; Debezium)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">7.3 (Transactional Outbox)</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">7.4 (Multi-Sink: Search, Warehouse, Cache)</a>.</p>

<h3>1. Incident Context &amp; Real-World Brief (Ticket LF-701)</h3>
<p>Picture a busy university equipment warehouse (<strong>LabFlow</strong>): whenever a student reserves a lab room or borrows an oscilloscope, the source of truth is recorded once inside PostgreSQL. Instead of writing fragile glue scripts that dual-write to four places, the team deployed a unified data pipeline: <strong>PostgreSQL 14 &rarr; Kafka Connect (Debezium + OutboxEventRouter) &rarr; Apache Kafka (6 partitions) &rarr; three independent Sink consumer groups</strong> feeding Elasticsearch (student search), S3 / Cloudflare R2 (analytics archive), and Redis (real-time reception dashboard).</p>

<p>After a one-hour staging dress rehearsal, four alarm groups fired at once under Ticket <strong>LF-701</strong>. Every single alarm corresponds directly to one chapter lesson:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Station 1 (7.1)</span>
    <span class="lz-t">Kafka Connect Cluster &amp; REST 8083</span>
    <span class="lz-d">Sink task crashes on record #0 (<code>schemas.enable=true</code>), no DLQ, PII phone numbers leak unmasked, 3 idle tasks (<code>tasks.max=9</code> on 6 partitions), <code>connect-configs</code> set to <code>delete</code> with 3 partitions, plaintext DB password exposed over unauthenticated port 8083, and connector restart skips failed tasks.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 2 (7.2)</span>
    <span class="lz-t">PostgreSQL CDC &amp; Debezium WAL</span>
    <span class="lz-d">Wrong plugin/publication defaults, numeric fields converted to imprecise doubles, <code>tombstones.on.delete=false</code> leaves ghost records after compaction, quiet business table pins 48 MB of WAL without <code>heartbeat.action.query</code> or <code>max_slot_wal_keep_size</code>, and consumer replays duplicate LSNs after crash.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 3 (7.3)</span>
    <span class="lz-t">Outbox Pattern &amp; OutboxEventRouter</span>
    <span class="lz-d">Two polling relays with <code>SKIP LOCKED</code> reorder events and fire 2,400 empty <code>SELECT</code>s; router uses random UUID <code>id</code> as partition key instead of <code>aggregateid</code>, double-encodes JSON payload, leaks <code>DELETE</code> events, allows unvalidated topic names with <code>auto.create.topics.enable=true</code>, omits <code>publish_via_partition_root=true</code>, and double-charges a 500,000 VND deposit on replay.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 4 (7.4)</span>
    <span class="lz-t">Three Sink Targets (ES, S3, Redis)</span>
    <span class="lz-d">Elasticsearch duplicates docs (<code>key.ignore=true</code>) and crashes on one bad type; S3 shatters 120 simulated single-partition events into 121 tiny uncompressed files with duplicate replay rows and stalls on silent partitions; Redis skips pipelines, sets no TTL, leaves tombstones behind, and lets an old retry overwrite version 3 with version 2.</span>
  </div>
</div>

<p><strong>Your numbered requirements for Ticket LF-701:</strong></p>
<ol>
  <li><strong>Fix Station 1 (<code>buildConnectConfig</code>):</strong> configure JSON conversion for schema-less LabFlow JSON (<code>schemasEnable=false</code>), isolate bad records with <code>errorsTolerance='all'</code> + Sink DLQ, mask PII fields, cap <code>tasksMax</code> to the 6 topic partitions, enforce <code>compact</code> + 1 partition on <code>connect-configs</code>, protect credentials via <code>FileConfigProvider</code> + authenticated REST API, and restart failed tasks with <code>includeTasks=true&amp;onlyFailed=true</code>.</li>
  <li><strong>Fix Station 2 (<code>buildDebeziumCdcConfig</code> — Raw Table CDC):</strong> lock PostgreSQL Raw Table CDC to <code>pgoutput</code>, pre-created publication (<code>publication.autocreate.mode=disabled</code>), exact decimal strings (<code>decimal.handling.mode=string</code>), enable tombstones on delete (<code>tombstonesOnDelete=true</code> for raw business tables — different from the Outbox table in Station 3), configure <code>heartbeat.action.query</code> + a bounded <code>max_slot_wal_keep_size</code> circuit breaker, and deduplicate replays by <code>source.lsn</code>.</li>
  <li><strong>Fix Station 3 (<code>buildOutboxRouterConfig</code> — Transactional Outbox):</strong> switch from polling relay to CDC <code>OutboxEventRouter</code>, key by <code>aggregateid</code>, expand JSON payloads cleanly, ignore cleanup <code>DELETE</code> operations, enforce an <code>aggregatetype</code> allowlist with <code>auto.create.topics.enable=false</code>, enable <code>publish_via_partition_root=true</code> for daily RANGE partitions, and deduplicate consumer side-effects by event <code>id</code> header.</li>
  <li><strong>Fix Station 4 (<code>buildMultiSinkConfig</code>):</strong> configure Elasticsearch deterministic <code>_id</code> + tombstone deletion + batching + DLQ; configure S3/R2 batching (<code>flush.size</code>) + wall-clock scheduled flush for quiet partitions (<code>rotate.schedule.interval.ms</code>, distinct from record-time <code>rotate.interval.ms</code>) + gzip + deterministic per-partition offset file naming; and configure Redis pipelines + atomic Lua version guard + TTL + <code>UNLINK</code> on tombstone.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Run starter suite (0/4 FAIL)</div><div class="lz-nsub">Run <code>node chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs</code> to capture the exact baseline failure counters across all four stations.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Edit the 4 TODO functions</div><div class="lz-nsub">Fix one station at a time without modifying the grading harness below; re-run until every error counter drops to zero (<code>4/4 PASS</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Run Milestone 7 real PG + Redis suite</div><div class="lz-nsub">Run <code>03-moc-7-outbox-cdc-multisink-that.ts</code> in <code>safe</code>, <code>unsafe</code>, and <code>MUTATION</code> modes against real PostgreSQL 14 WAL and Redis 8.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Apply to your course project &amp; tag</div><div class="lz-nsub">Port the DDL, Debezium Outbox JSON, Sink configs, and proof log to your own repository and tag <code>milestone-7</code>.</div></div></div>
</div>

<h3>2. Starter Code — Run Immediately to See All 4 Checks FAIL</h3>
<p>The starter file <code>chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs</code> runs on pure Node.js &ge; 22.18 (note: for the TypeScript script in Milestone 7 below, Node 22.0–22.17 needs the <code>--experimental-strip-types</code> flag) with zero external packages — it uses built-in <code>node:zlib</code> to measure real gzip compression ratios while simulating the Kafka Connect / Debezium / Sink behaviors. Run it first so you can see every broken metric with your own eyes:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt of chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs (4 TODO functions to fix)</span>
<span class="tok-comment">// Pure Node.js simulation — run directly: node chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs</span>
function buildConnectConfig() {
  return {
    schemasEnable: true, errorsTolerance: 'none', dlqTopic: '', maskPii: false,
    tasksMax: 9, configTopicPolicy: 'delete', configTopicPartitions: 3,
    useConfigProvider: false, requireRestAuth: false,
    restartIncludeTasks: false, restartOnlyFailed: false,
  };
}

function buildDebeziumCdcConfig() {
  return {
    pluginName: 'test_decoding', publicationAutocreateMode: 'all_tables',
    decimalHandlingMode: 'double', tombstonesOnDelete: false,
    heartbeatActionQuery: '', maxSlotWalKeepSizeMb: -1, consumerDedupeByLsn: false,
  };
}

function buildOutboxRouterConfig() {
  return {
    relayMode: 'polling-skip-locked', keyField: 'id', expandJsonPayload: false,
    ignoreDeleteOp: false, checkAggregateTypeAllowlist: false,
    autoCreateTopicsEnable: true, publishViaPartitionRoot: false,
    consumerDedupeByEventId: false,
  };
}

function buildMultiSinkConfig() {
  return {
    es: { keyIgnore: true, nullBehavior: 'ignore', batchSize: 1, errorsTolerance: 'none' },
    s3: { flushSize: 1, rotateScheduleIntervalMs: 0, gzip: false, deterministicOffsetKey: false },
    redis: { usePipeline: false, useLuaVersionGuard: false, ttlSeconds: 0, unlinkOnTombstone: false },
  };
}</code></pre>

<p>Real run output of <code>node chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs</code> (measured on the authoring machine: <code>macOS arm64, Node v22.23.3</code> — pure simulation, your counts will match identically):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 7 (MÃ KHỞI ĐẦU — Ticket LF-701: Connect + CDC + Outbox + Multi-Sink) ===
[FAIL] 1. Kafka Connect phân tán, Converter, SMT, DLQ &amp; REST 8083 (7.1) -&gt; state=FAILED | synced=0/4 | dlq=0 | piiLộ=0 | taskThừa=3 | mấtConfig=2 | lộSecret=1 | restTrần=1 | kẹtRestart=1
[FAIL] 2. PostgreSQL CDC &amp; Debezium: Tombstone, Heartbeat &amp; Cầu chì WAL (7.2) -&gt; pgoutput=false | pubDisabled=false | decStr=false | ghostKey=1 | walGhimMB=48 | cầuChìĐĩa=0 | replayTrùng=2
[FAIL] 3. Transactional Outbox + OutboxEventRouter + Bảo trì bảng (7.3) -&gt; đảoThứTự=1 | pollRỗng=2400 | lọtDelete=1 | rảiPartition=1 | jsonLồng=3 | rủiRoTopic=1 | lệchRoot=1 | tiềnCọc=1300000
[FAIL] 4. Ba đích Sink: Elasticsearch, S3/R2 Warehouse &amp; Redis Cache (7.4) -&gt; ES(fail=true,trùng=1,ma=0,dlq=0) | S3(tệp=121,trùng=1,nén=1%,kẹt=1) | Redis(pipe=false,ghiĐèCũ=1,ma=1,thiếuTTL=2)
TỔNG KẾT: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 7 = 10.0)</div>

<p>Look closely at two subtle "onion-peeling" traps hidden in that FAIL output: in Station 1, <code>piiLộ=0</code> only looks clean because the task died on record #0 (<code>schemasEnable=true</code>) before syncing anything — once you flip <code>schemasEnable=false</code> without turning on <code>maskPii=true</code>, PII immediately starts leaking! Likewise in Station 4, <code>ES(ma=0)</code> only looks clean because the Sink crashed on bad record <code>DEV-02</code> before ever reaching the tombstone for <code>DEV-99</code>. Fixing one bug exposes the next hidden bug.</p>

<h3>3. Three-Tier Hints (Try First, Read One Tier at a Time)</h3>
<p>Attempt all four <code>TODO</code> blocks on your own first. Only read Tier 1 if you get stuck, then Tier 2, then Tier 3.</p>

<div class="callout ok">
  <p><strong>💡 Hint Tier 1 — Direction of thought (which lesson &amp; mechanism owns each failure)</strong></p>
  <ul>
    <li><strong>Station 1 (<a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a>):</strong> Kafka Connect <code>JsonConverter</code> defaults to expecting a schema envelope; Sink parallelism can never exceed topic partitions; internal config storage must retain the latest config forever without reordering; secrets belong in a <code>ConfigProvider</code>, not plaintext JSON; and restarting a connector does not automatically restart failed tasks.</li>
    <li><strong>Station 2 (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>):</strong> Debezium on PostgreSQL 10+ should use the built-in binary plugin and pre-created publications; log compaction only deletes a key when a <code>null</code> tombstone follows the delete envelope; quiet tables need periodic writes inside the publication so <code>confirmed_flush_lsn</code> advances; and PostgreSQL needs a hard WAL cap to protect the disk.</li>
    <li><strong>Station 3 (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>):</strong> Polling relays with <code>SKIP LOCKED</code> break per-entity ordering when two workers grab adjacent rows; Kafka ordering requires keying by entity ID rather than random event UUID; <code>INSERT+DELETE</code> cleanup generates WAL delete events that the router must ignore; and PostgreSQL partitioned tables need an explicit publication option to emit under the root table name.</li>
    <li><strong>Station 4 (<a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a>):</strong> Search needs deterministic document IDs + tombstone deletion + DLQ; Object Storage needs per-partition batching + wall-clock scheduled flush for quiet partitions (<code>rotate.schedule.interval.ms</code>, distinct from record-time <code>rotate.interval.ms</code>) + compression + per-partition offset-based filenames for idempotent retries; Cache needs pipelines + atomic version comparison + TTL + tombstone cleanup.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Hint Tier 2 — Exact invariants &amp; parameter trade-offs</strong></p>
  <ul>
    <li><strong>Station 1:</strong> Set <code>schemasEnable=false</code>, <code>errorsTolerance='all'</code> with a non-empty <code>dlqTopic</code>, <code>maskPii=true</code>, <code>tasksMax=6</code> (matching 6 partitions), <code>configTopicPolicy='compact'</code> with <code>configTopicPartitions=1</code>, plus <code>useConfigProvider=true</code>, <code>requireRestAuth=true</code>, <code>restartIncludeTasks=true</code>, <code>restartOnlyFailed=true</code>.</li>
    <li><strong>Station 2 (Raw Table CDC — 7.2):</strong> Use <code>pluginName='pgoutput'</code>, <code>publicationAutocreateMode='disabled'</code>, <code>decimalHandlingMode='string'</code> (never <code>double</code> for money), <code>tombstonesOnDelete=true</code>, a non-empty <code>heartbeatActionQuery</code>, <code>maxSlotWalKeepSizeMb</code> in <code>1..64</code> (e.g., <code>32</code>), and <code>consumerDedupeByLsn=true</code>. <em>Important distinction before you compare with the production Outbox JSON at the end:</em> Station 2 tests <strong>Raw Table CDC</strong> (where deleting a real business row must emit a tombstone so compacted topics drop the key), whereas Station 3 and the Milestone 7 JSON use a <strong>Transactional Outbox</strong> table with <code>INSERT+DELETE</code> housekeeping, so the Outbox connector sets <code>"tombstones.on.delete": "false"</code> to avoid emitting spurious tombstones on table cleanup!</li>
    <li><strong>Station 3 (Transactional Outbox — 7.3):</strong> Switch <code>relayMode</code> to <code>'cdc-outbox-router'</code>, set <code>keyField='aggregateid'</code>, <code>expandJsonPayload=true</code>, <code>ignoreDeleteOp=true</code>, <code>checkAggregateTypeAllowlist=true</code>, <code>autoCreateTopicsEnable=false</code>, <code>publishViaPartitionRoot=true</code>, and <code>consumerDedupeByEventId=true</code> (bringing deposit back from <code>1,300,000</code> to <code>800,000</code> VND).</li>
    <li><strong>Station 4:</strong> ES: <code>keyIgnore=false</code>, <code>nullBehavior='delete'</code>, <code>batchSize=4</code>, <code>errorsTolerance='all'</code>. S3: <code>flushSize=40</code> (<strong>single-partition simulation</strong> — 120 records on partition 0 &rarr; 3 files <code>labflow+0+000000</code>, <code>labflow+0+000040</code>, <code>labflow+0+000080</code>; remember that in a real S3 Sink, both <code>flush.size</code> and offset-based filenames <code>&lt;topic&gt;+&lt;partition&gt;+&lt;startOffset&gt;</code> are counted <strong>per topic-partition</strong>, so 120 records spread evenly across 6 partitions (~20 per partition) would not yet hit 40!), <code>rotateScheduleIntervalMs=60000</code> (wall-clock <code>rotate.schedule.interval.ms</code> so silent partitions flush on schedule — noting the Lesson 7.4 trade-off vs deterministic <code>rotate.interval.ms</code>), <code>gzip=true</code> (~92% compression), <code>deterministicOffsetKey=true</code> (0 duplicate rows on crash replay). Redis: <code>usePipeline=true</code>, <code>useLuaVersionGuard=true</code>, <code>ttlSeconds=300</code>, <code>unlinkOnTombstone=true</code>.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Hint Tier 3 — Near-solution checklist before peeking at the reference answer</strong></p>
  <p>Run <code>node chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs</code> after each edit and verify every line shows <code>[PASS]</code> with: Station 1 <code>synced=4/4 | dlq=1 | piiLộ=0 | taskThừa=0 | mấtConfig=0</code>; Station 2 <code>ghostKey=0 | walGhimMB=0 | cầuChìĐĩa=1 | replayTrùng=0</code>; Station 3 <code>đảoThứTự=0 | pollRỗng=0 | rảiPartition=0 | tiềnCọc=800000</code>; Station 4 <code>ES(fail=false,trùng=0,ma=0,dlq=1) | S3(tệp=3,trùng=0,nén=92%,kẹt=0) | Redis(pipe=true,ghiĐèCũ=0,ma=0,thiếuTTL=0)</code>. If any single number is non-zero, check the exact field name in the starter comments.</p>
</div>

<h3>4. Lab 7 Grading Rubric (10.0 Points Total)</h3>
<p>Grade yourself honestly (or have a teammate review your PR) using this 10-point rubric combining the four Lab 7 stations (8.0 points) and Project Milestone 7 (2.0 points):</p>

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
      <td><strong>Station 1 — Kafka Connect Cluster &amp; Security (7.1)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 1: <code>schemas.enable=false</code>, Sink DLQ isolates bad JSON, PII masked, 0 idle tasks, <code>connect-configs</code> compact/1P, <code>FileConfigProvider</code> + REST auth + task-level restart.</td>
    </tr>
    <tr>
      <td><strong>Station 2 — PostgreSQL CDC &amp; Debezium WAL (7.2)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 2: <code>pgoutput</code> + pre-created publication + exact string decimals, tombstones clear compacted keys (<code>ghostKey=0</code>), heartbeat clears pinned WAL (<code>walGhimMB=0</code>), <code>max_slot_wal_keep_size</code> circuit breaker enabled, and 0 duplicate LSN replays.</td>
    </tr>
    <tr>
      <td><strong>Station 3 — Transactional Outbox &amp; EventRouter (7.3)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 3: CDC Outbox replaces polling relay (<code>đảoThứTự=0</code>, <code>pollRỗng=0</code>), keyed by <code>aggregateid</code> (<code>rảiPartition=0</code>), JSON expanded, <code>DELETE</code> ignored, allowlist + <code>auto.create.topics.enable=false</code>, <code>publish_via_partition_root=true</code>, and idempotent consumer keeps deposit at <code>800000</code>.</td>
    </tr>
    <tr>
      <td><strong>Station 4 — Multi-Sink: Elasticsearch, S3/R2 &amp; Redis (7.4)</strong></td>
      <td>2.0</td>
      <td><code>[PASS]</code> check 4: ES deterministic <code>_id</code> + delete on tombstone + bulk + DLQ; S3 3 compressed files in single-partition simulation (~92% reduction) with 0 replay duplicates + wall-clock scheduled flush (<code>rotate.schedule.interval.ms</code>); Redis pipeline + Lua version guard (<code>v3</code> survives stale <code>v2</code>) + TTL + tombstone <code>UNLINK</code>.</td>
    </tr>
    <tr>
      <td><strong>Project Milestone 7 — Real PG 14 + Redis 8 Suite &amp; Repo Tag</strong></td>
      <td>2.0</td>
      <td><code>03-moc-7-outbox-cdc-multisink-that.ts</code> passes <code>6/6 PASS</code> in <code>safe</code> mode, fails <code>0/6</code> in <code>unsafe</code> mode, catches <code>MUTATION=M2_WRONG_KEY_UUID</code> (<code>5/6</code>), plus DDL/Connector JSON/proof committed to your project repo under tag <code>milestone-7</code>.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Project Milestone 7 — Transactional Outbox + PostgreSQL WAL CDC + Multi-Sink Fan-out</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a>, we scheduled <strong>Project Milestone 7</strong> right here: <em>implement the Transactional Outbox pattern + PostgreSQL WAL CDC</em> — building directly on top of your <code>milestone-6</code> dual-service repository from <a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">Lab 6.5</a> so your services stop dual-writing directly to PostgreSQL and Kafka, and fan out clean domain events into Search, Warehouse, and Cache targets.</p>

<p><strong>What Milestone 7 means for each suggested course project topic (registered in Lesson 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Course project topic (Lesson 0.8)</th>
      <th>PostgreSQL Outbox + Debezium CDC</th>
      <th>Multi-Sink Targets (Search · Warehouse · Cache)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Event-driven LabFlow (default)</strong></td>
      <td><code>lab_equipment_loans</code> + <code>outbox_events</code> (<code>INSERT+DELETE</code> in one transaction) + <code>debezium_heartbeat</code> &rarr; <code>OutboxEventRouter</code> keyed by <code>loan_id</code></td>
      <td>Elasticsearch (search equipment availability), S3/R2 gzip archive (<code>labflow.equipment_loan</code> hourly Hive layout), Redis (live room/loan status with Lua version guard + TTL)</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (E-commerce)</strong></td>
      <td><code>orders</code> + <code>outbox_events</code> partitioned by day (<code>publish_via_partition_root=true</code>) &rarr; Debezium emits <code>shop.order.events</code> keyed by <code>order_id</code></td>
      <td>Elasticsearch (catalog &amp; order search), S3/R2 (daily sales warehouse), Redis (inventory/price read cache with Lua version guard)</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Mini ride-hailing)</strong></td>
      <td><code>trips</code> + <code>outbox_events</code> &rarr; Debezium <code>pgoutput</code> + heartbeat on quiet tables &rarr; <code>ride.trip.events</code> keyed by <code>trip_id</code></td>
      <td>Elasticsearch (trip history search), S3/R2 (driver billing archive), Redis (active trip status card with TTL + tombstone <code>UNLINK</code>)</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Wallet &amp; reconciliation)</strong></td>
      <td><code>ledger_entries</code> + <code>outbox_events</code> (<code>decimal.handling.mode=string</code>) &rarr; <code>OutboxEventRouter</code> keyed by <code>account_id</code></td>
      <td>Elasticsearch (masked audit search, <code>MaskField</code> hides PII), S3/R2 (immutable daily compliance archive), Redis (account balance summary with strict Lua guard)</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (<code>cuongthai.com</code> extension)</strong></td>
      <td><code>posts</code> + <code>outbox_events</code> via Prisma <code>$transaction</code> &rarr; Debezium emits <code>campus.post.events</code> keyed by <code>post_id</code></td>
      <td>Elasticsearch (full-text post search), Cloudflare R2 (analytics JSONL.gz archive), Redis (hot feed metadata cache with TTL)</td>
    </tr>
    <tr>
      <td><strong>6. Self-chosen topic</strong></td>
      <td>Your core entity table + <code>outbox_events</code> (with <code>CHECK</code> allowlist) + <code>debezium_heartbeat</code> + Debezium <code>OutboxEventRouter</code> JSON</td>
      <td>At least one Search/Warehouse/Cache Sink design with deterministic ID/offset naming or Lua version guard + TTL</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. PostgreSQL DDL &amp; Replication Role</span><span class="lz-v"><code>db/milestone-7-outbox.sql</code>: core table, <code>outbox_events</code> with <code>CHECK (aggregatetype IN (...))</code>, <code>debezium_heartbeat</code>, least-privilege <code>REPLICATION</code> role (never <code>SUPERUSER</code>), explicit <code>CREATE PUBLICATION</code> (with <code>publish_via_partition_root = true</code> if partitioned), and <code>max_slot_wal_keep_size</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Kafka Connect &amp; Connector JSONs</span><span class="lz-v"><code>connect/debezium-outbox-source.json</code> (<code>pgoutput</code>, <code>OutboxEventRouter</code>, <code>heartbeat.action.query</code>, <code>FileConfigProvider</code>) + <code>connect/es-sink.json</code> + <code>connect/s3-sink.json</code> — zero plaintext passwords committed to Git.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Real PG 14 + Redis 8 Verification</span><span class="lz-v"><code>chay/kafka-7-5-lab/03-moc-7-outbox-cdc-multisink-that.ts</code> runs real PostgreSQL 14 logical decoding (port <code>20047</code>) + real Redis 8.2.2 Pipeline/Lua (port <code>20048</code>) + real gzip files in <code>tmp/</code> across <code>safe</code>, <code>unsafe</code>, and <code>MUTATION</code> modes.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Proof Bundle &amp; Git Tag</span><span class="lz-v"><code>docs/milestone-7-cdc-outbox.md</code> (architecture, WAL bloat runbook, Sink trade-offs) + <code>docs/milestone-7-proof.txt</code> (Lab 7 <code>4/4 PASS</code> + Milestone 7 <code>6/6 PASS</code>, <code>0/6 unsafe</code>, and <code>MUTATION</code> catch), tagged <code>milestone-7</code>.</span></div>
</div>

<p><strong>Real End-to-End Verification Script — <code>chay/kafka-7-5-lab/03-moc-7-outbox-cdc-multisink-that.ts</code></strong> (requires <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> set up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>, plus <code>ioredis</code>; runs directly as TypeScript on Node &ge; 22.18, or add <code>--experimental-strip-types</code> on Node 22.0–22.17):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt of chay/kafka-7-5-lab/03-moc-7-outbox-cdc-multisink-that.ts</span>
<span class="tok-comment">// Runs REAL PostgreSQL 14.19 (wal_level=logical, test_decoding slot, port 20047) + REAL Redis 8.2.2 (port 20048)</span>
<span class="tok-comment">// + REAL gzip files on disk; simulates the Kafka Connect / Debezium OutboxEventRouter / ES bridge.</span>
<span class="tok-comment">// Supports: MODE=safe|unsafe and MUTATION=none|M2_WRONG_KEY_UUID|M3_UUID_S3_KEY|M4_DROP_LUA_GUARD</span>
const cfg = {
  deleteAfterInsertOutbox: SAFE,
  outboxKeyByAggregateId: SAFE &amp;&amp; MUTATION !== 'M2_WRONG_KEY_UUID',
  ignoreOutboxDeleteOp: SAFE,
  esDeterministicIdAndDlq: SAFE,
  s3BatchGzipAndOffsetKey: SAFE &amp;&amp; MUTATION !== 'M3_UUID_S3_KEY',
  redisLuaGuardAndTtl: SAFE &amp;&amp; MUTATION !== 'M4_DROP_LUA_GUARD',
};
<span class="tok-comment">// 1) Real PG 14 (test_decoding): COMMIT inserts LN-701(v1), LN-701(v2), LN-702(bad deposit) + DELETE cleanup;</span>
<span class="tok-comment">//    ROLLBACK inserts LN-BAD -&gt; verified 0 ghost records appear in pg_logical_slot_get_changes!</span>
<span class="tok-comment">// 2) Simulated OutboxEventRouter filters DELETE and keys by aggregateid into 6 partitions.</span>
<span class="tok-comment">// 3) Multi-Sink fan-out: ES (deterministic _id + DLQ), S3 (real .jsonl.gz + crash replay),</span>
<span class="tok-comment">//    and REAL Redis 8.2.2 Pipeline + Lua script guarding v2 against stale retry v1 + UNLINK tombstone.</span></code></pre>

<p><em>Implementation note on the real PostgreSQL 14 script:</em> this demo creates its logical replication slot with PostgreSQL's built-in <code>test_decoding</code> plugin so the TypeScript script can parse human-readable text output from <code>pg_logical_slot_get_changes</code> directly; in production, Debezium uses the binary <code>pgoutput</code> plugin bound to your <code>CREATE PUBLICATION</code>. Also note that although the script sets <code>max_slot_wal_keep_size=32MB</code> on the temporary PostgreSQL instance, the WAL circuit breaker itself is not triggered or asserted in these 6 Milestone 7 checks (it was verified live in <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a> and can be added in Stretch Challenge 2).</p>

<p>Real run output of <code>node chay/kafka-7-5-lab/03-moc-7-outbox-cdc-multisink-that.ts</code> (<code>MODE=safe | MUTATION=none</code>, measured on the authoring machine: <code>macOS arm64, PostgreSQL 14.19, Redis 8.2.2, Node v22.23.3</code> — your machine timings/LSNs may differ):</p>
<div class="out">[CHẠY THẬT PostgreSQL 14.19 + Redis 8.2.2 + đĩa gzip | MÔ PHỎNG cầu Kafka Connect/Debezium/ES]
=== Mốc dự án 7 (MODE=safe | MUTATION=none | PG=20047 | Redis=20048) ===
[PASS] 1. PostgreSQL 14 WAL thật: COMMIT phát Outbox, ROLLBACK=0 tin ma -&gt; walInsert=3 | rollbackLọt=0 | outboxSống=0
[PASS] 2. OutboxEventRouter: lọc DELETE &amp; gom cùng aggregateid vào 1 partition -&gt; lọtDelete=0 | rảiPartition=0
[PASS] 3. Đích Elasticsearch: khoá _id quyết định, xoá Tombstone &amp; đẩy lỗi vào DLQ -&gt; stopped=false | docs=1 | dlq=1 | lỗiTrùngMa=0
[PASS] 4. Đích S3/R2 (tệp gzip thật): gom lô chống file vụn &amp; replay 0 dòng trùng -&gt; tệp=2 | dòngĐĩa=60 | trùngReplay=0
[PASS] 5. Đích Redis 8.2.2 thật: chốt Lua chặn ghi đè cũ (v2 không bị v1 đè) -&gt; LN-701=v2(CHECKED_IN)
[PASS] 6. Đích Redis 8.2.2 thật: có TTL an toàn &amp; UNLINK sạch khoá Tombstone -&gt; ttl=300s | tombExists=0
KẾT QUẢ: 6/6 kiểm tra đường ống CDC + Outbox + Multi-Sink ĐẠT
KẾT LUẬN: ĐẠT CHUẨN MỐC 7 (PostgreSQL Outbox -&gt; WAL CDC -&gt; 3 đích ES/S3/Redis nhất quán, 0 tin ma, 0 trùng, 0 ghi đè cũ)</div>

<p>Real run output of <code>MODE=unsafe node chay/kafka-7-5-lab/03-moc-7-outbox-cdc-multisink-that.ts</code> (all six pipeline checks FAIL when unsafe settings are used):</p>
<div class="out">[CHẠY THẬT PostgreSQL 14.19 + Redis 8.2.2 + đĩa gzip | MÔ PHỎNG cầu Kafka Connect/Debezium/ES]
=== Mốc dự án 7 (MODE=unsafe | MUTATION=none | PG=20047 | Redis=20048) ===
[FAIL] 1. PostgreSQL 14 WAL thật: COMMIT phát Outbox, ROLLBACK=0 tin ma -&gt; walInsert=3 | rollbackLọt=0 | outboxSống=3
[FAIL] 2. OutboxEventRouter: lọc DELETE &amp; gom cùng aggregateid vào 1 partition -&gt; lọtDelete=0 | rảiPartition=1
[FAIL] 3. Đích Elasticsearch: khoá _id quyết định, xoá Tombstone &amp; đẩy lỗi vào DLQ -&gt; stopped=true | docs=2 | dlq=0 | lỗiTrùngMa=1
[FAIL] 4. Đích S3/R2 (tệp gzip thật): gom lô chống file vụn &amp; replay 0 dòng trùng -&gt; tệp=61 | dòngĐĩa=61 | trùngReplay=1
[FAIL] 5. Đích Redis 8.2.2 thật: chốt Lua chặn ghi đè cũ (v2 không bị v1 đè) -&gt; LN-701=v1(BOOKED)
[FAIL] 6. Đích Redis 8.2.2 thật: có TTL an toàn &amp; UNLINK sạch khoá Tombstone -&gt; ttl=-1s | tombExists=1
KẾT QUẢ: 0/6 kiểm tra đường ống CDC + Outbox + Multi-Sink ĐẠT
KẾT LUẬN: VI PHẠM CHUẨN MỐC 7 (CI chặn merge Pull Request)</div>

<p>Real run output of <code>MUTATION=M2_WRONG_KEY_UUID node chay/kafka-7-5-lab/03-moc-7-outbox-cdc-multisink-that.ts</code> (injecting a single misconfiguration — switching the router key back to random UUID <code>id</code> — immediately breaks check #2 with <code>rảiPartition=1</code> so CI blocks the merge):</p>
<div class="out">[CHẠY THẬT PostgreSQL 14.19 + Redis 8.2.2 + đĩa gzip | MÔ PHỎNG cầu Kafka Connect/Debezium/ES]
=== Mốc dự án 7 (MODE=safe | MUTATION=M2_WRONG_KEY_UUID | PG=20047 | Redis=20048) ===
[PASS] 1. PostgreSQL 14 WAL thật: COMMIT phát Outbox, ROLLBACK=0 tin ma -&gt; walInsert=3 | rollbackLọt=0 | outboxSống=0
[FAIL] 2. OutboxEventRouter: lọc DELETE &amp; gom cùng aggregateid vào 1 partition -&gt; lọtDelete=0 | rảiPartition=1
[PASS] 3. Đích Elasticsearch: khoá _id quyết định, xoá Tombstone &amp; đẩy lỗi vào DLQ -&gt; stopped=false | docs=1 | dlq=1 | lỗiTrùngMa=0
[PASS] 4. Đích S3/R2 (tệp gzip thật): gom lô chống file vụn &amp; replay 0 dòng trùng -&gt; tệp=2 | dòngĐĩa=60 | trùngReplay=0
[PASS] 5. Đích Redis 8.2.2 thật: chốt Lua chặn ghi đè cũ (v2 không bị v1 đè) -&gt; LN-701=v2(CHECKED_IN)
[PASS] 6. Đích Redis 8.2.2 thật: có TTL an toàn &amp; UNLINK sạch khoá Tombstone -&gt; ttl=300s | tombExists=0
KẾT QUẢ: 5/6 kiểm tra đường ống CDC + Outbox + Multi-Sink ĐẠT
KẾT LUẬN: VI PHẠM CHUẨN MỐC 7 (CI chặn merge Pull Request)</div>

<div class="callout ok">
  <p><strong>🎯 Done when (Milestone 7 acceptance criteria):</strong></p>
  <ul>
    <li>Your modified <code>01-khoi-dau-lab-7.mjs</code> passes <code>4/4 PASS (8.0/8.0)</code> with zero PII leaks, zero ghost keys, zero split aggregates, and zero duplicate replays.</li>
    <li><code>03-moc-7-outbox-cdc-multisink-that.ts</code> outputs <code>6/6 PASS</code> in <code>safe</code> mode, <code>0/6</code> in <code>unsafe</code> mode, and catches at least one mutation (e.g., <code>MUTATION=M2_WRONG_KEY_UUID</code> or <code>MUTATION=M4_DROP_LUA_GUARD</code>).</li>
    <li>Your course project repo contains <code>db/milestone-7-outbox.sql</code>, connector JSON files using <code>&#36;{file:...}</code> (zero hardcoded secrets), and <code>docs/milestone-7-proof.txt</code>, tagged <code>milestone-7</code>.</li>
  </ul>
</div>

<h3>6. Production Traps, Real-World Evidence &amp; Attacker Angle</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming "Debezium CDC is running green" means your PostgreSQL disk and downstream caches are safe.</strong> Two silent killers operate behind a green <code>RUNNING</code> badge. First, if your CDC table is quiet overnight while another table (like IoT logs) writes gigabytes of WAL and you forgot <code>heartbeat.action.query</code>, PostgreSQL never advances <code>confirmed_flush_lsn</code> — the replication slot pins WAL segments until the disk hits 100% and PostgreSQL crashes! Always pair <code>heartbeat.action.query</code> with a hard <code>max_slot_wal_keep_size</code> circuit breaker and alert on <code>pg_replication_slots</code>. Second, Kafka Connect shows <code>connector.state = RUNNING</code> even when <code>tasks[0].state = FAILED</code> — monitoring only the connector state hides a dead sink for hours.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating Outbox + CDC as magic "exactly-once" end-to-end and dropping downstream guards.</strong> Transactional Outbox guarantees that PostgreSQL never disagrees with WAL (zero phantom events on <code>ROLLBACK</code>), and Debezium delivers <em>at-least-once</em> into Kafka — NOT exactly-once! If the Debezium worker crashes right after publishing to Kafka but before updating <code>confirmed_flush_lsn</code>, it replays the last batch on restart. Without idempotent event <code>id</code> deduplication in business consumers, deterministic <code>_id</code> in Elasticsearch, offset-based filenames in S3/R2, and a Lua version guard in Redis, one routine worker restart will double-charge deposits, duplicate warehouse rows, or revert fresh cache entries.</p></div>

<p><strong>Four "What if…" reflexes for Chapter 7:</strong></p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">What if… 1</span>
    <span class="lz-t">A staging slot is abandoned for 2 weeks?</span>
    <span class="lz-d">Without <code>max_slot_wal_keep_size</code>, PostgreSQL retains every single 16 MB WAL segment since that slot stopped — filling the disk (<code>ENOSPC</code>). With the circuit breaker set (e.g., 32 MB in lab, gigabytes sized to disk in prod), PostgreSQL marks the abandoned slot <code>wal_status=lost</code> and saves the production database.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if… 2</span>
    <span class="lz-t">Someone runs <code>ALTER TABLE</code> on the core table?</span>
    <span class="lz-d">If you used Raw Table CDC (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">7.2</a>), renaming an internal column breaks every downstream consumer immediately. With Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">7.3</a>), your <code>PUBLICATION</code> only watches <code>outbox_events</code>, so internal schema refactors emit zero breaking CDC records.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if… 3</span>
    <span class="lz-t">Elasticsearch goes down for 20 minutes?</span>
    <span class="lz-d">Because Search, S3/R2, and Redis each run in their own independent Sink consumer group, S3 archival and Redis cache stay at lag 0 while only the ES Sink builds lag — then catches up automatically when Elasticsearch recovers (blast-radius isolation).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if… 4</span>
    <span class="lz-t">A low-traffic night sends only 5 bookings?</span>
    <span class="lz-d">If your S3 Sink sets <code>flush.size=1000</code> and only relies on <code>rotate.interval.ms</code> (with <code>timestamp.extractor=Record</code>), those 5 records still stay buffered if no newer record arrives to advance record time! To guarantee a quiet partition flushes by wall-clock time, use <code>rotate.schedule.interval.ms=60000</code> (wall-clock) — <code>rotate.interval.ms</code> only applies to record timestamps (or when paired with <code>timestamp.extractor=Wallclock</code>). Remember the <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a> trade-off: wall-clock flushing breaks strict deterministic batch boundaries on crash replay, so pair it with downstream deduplication (Iceberg / warehouse <code>MERGE</code>).</span>
  </div>
</div>

<p><strong>Real-world production evidence (official sources):</strong></p>
<ul>
  <li><strong>Cloudflare Engineering (<a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">July 19, 2022</a>):</strong> running Apache Kafka in production since 2014 across 14 clusters and roughly 330 nodes processing over one trillion inter-service messages, Cloudflare built its connector framework on top of Kafka Connect and enforced strict single-Protobuf-message-type contracts per topic on its Messagebus cluster — the exact discipline behind isolating internal schemas from public event contracts.</li>
  <li><strong>Cloudflare Engineering (<a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">January 24, 2023</a>):</strong> traditional Kubernetes liveness probes that only checked broker connectivity left wedged Kafka consumers looking "healthy"; switching to committed-offset/lag progress checks caught silent stalls automatically — directly mirroring why Kafka Connect monitoring must watch <code>tasks[*].state</code> and Sink consumer lag rather than just process uptime.</li>
</ul>

<div class="note-ct">
  <p><strong>Real lessons from <code>cuongthai.com</code> applied to Lab 7:</strong></p>
  <ul>
    <li><strong>August 18, 2026 (<code>no space left on device</code>):</strong> a deploy failed mid-way with <code>no space left on device</code> when the VPS disk dropped to 1.8 GB free while building Next.js. Running an unguarded logical replication slot on a VPS with tight disk headroom would push the disk to full even faster — hence <code>max_slot_wal_keep_size</code> + weekly disk cleanup + lag alerts (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>).</li>
    <li><strong>October 10, 2026 (dev/test keys pointing at production Cloudflare R2):</strong> test runs polluted the production R2 bucket with 98 stray files and sent real emails. In a multi-Sink architecture, one mispointed S3/R2 Sink connector amplifies that blast radius across every event — always isolate dev/staging buckets, inject credentials via <code>FileConfigProvider</code>, and never commit live keys.</li>
    <li><strong>August 19–20, 2026 (overlapping release runs):</strong> 11 version bumps in 4.5 hours proved that queuing alone does not deduplicate duplicate triggers — the exact same lesson behind why Outbox consumers need event-ID idempotency and Redis Sinks need atomic Lua version checks.</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>Attacker angle (two hypothetical scenarios &amp; concrete defenses):</strong></p>
  <ul>
    <li><strong>Hypothetical Scenario 1 — Unauthenticated Connect REST 8083 + SSRF &amp; Secret Exfiltration:</strong> An attacker who reaches an exposed port <code>8083</code> submits a malicious Sink connector targeting internal metadata endpoints (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">SSRF</a>) or calls <code>GET /connectors/pg-outbox/config</code> to read plaintext PostgreSQL credentials straight out of <code>connect-configs</code>. <em>Defense:</em> bind REST 8083 strictly to private VPC/loopback behind mTLS/reverse-proxy authentication, never store plaintext secrets in connector JSON (use <code>FileConfigProvider</code> with read-only mounted secrets), and grant the Debezium DB user minimal <code>REPLICATION</code> + <code>SELECT</code> on outbox/heartbeat tables only (never <code>SUPERUSER</code>).</li>
    <li><strong>Hypothetical Scenario 2 — Topic Injection &amp; Fan-Out PII Amplification:</strong> If an application bug lets user input influence <code>outbox_events.aggregatetype</code> while brokers have <code>auto.create.topics.enable=true</code>, an attacker can spawn arbitrary junk topics and exhaust broker metadata; meanwhile, shipping raw phone numbers/emails into an outbox payload automatically copies PII into Elasticsearch, immutable S3/R2 archives, and Redis at once! <em>Defense:</em> enforce a PostgreSQL <code>CHECK (aggregatetype IN (...))</code> constraint, set <code>auto.create.topics.enable=false</code> on production brokers, omit sensitive PII from outbox payloads by default, and attach <code>MaskField$Value</code> / <code>ReplaceField$Value</code> SMTs on analytics sinks.</li>
  </ul>
</div>

<h3>How Companies Do It in Production</h3>
<ul>
  <li><strong>Declarative GitOps for Connectors:</strong> teams never hand-edit connectors via ad-hoc <code>curl</code> in production. Connector JSONs live in Git with <code>&#36;{file:...}</code> secret references, pass schema/policy checks in CI (rejecting plaintext passwords, <code>schemas.enable=true</code> mismatches, or missing DLQs), and deploy idempotently via <code>PUT /connectors/&lt;name&gt;/config</code> (or Kubernetes Strimzi <code>KafkaConnector</code> CRDs — you will study Kubernetes deeply in <a href="/courses/kubernetes">/courses/kubernetes</a> and Terraform/GitOps in <a href="/courses/infrastructure-as-code">/courses/infrastructure-as-code</a>).</li>
  <li><strong>Dedicated WAL &amp; Task Monitoring:</strong> production runbooks watch four golden signals side by side (see <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a> and upcoming <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>): (1) <code>pg_replication_slots</code> retained WAL bytes &amp; <code>wal_status</code>, (2) Kafka Connect <code>tasks[*].state == FAILED</code>, (3) per-Sink consumer group lag (<code>connect-es-sink</code>, <code>connect-s3-sink</code>, <code>connect-redis-sink</code>), and (4) Sink DLQ message rate.</li>
  <li><strong>Partitioned Outbox Maintenance:</strong> high-throughput services either use the atomic <code>INSERT+DELETE</code> pattern paired with tuned <code>autovacuum</code> (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL 14.3</a>) or daily <code>PARTITION BY RANGE</code> + <code>DROP TABLE</code> with <code>publish_via_partition_root = true</code> (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-4-phan-manh">PostgreSQL 15.4</a>) so the outbox table never bloats into tens of gigabytes.</li>
  <li><strong>Zero-Downtime Reindexing &amp; Backfills:</strong> Elasticsearch Sinks write behind an Index Alias so mapping changes spin up a v2 index fed from a compacted topic (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">5.4</a>) and flip the alias atomically; deeper coverage of CDC with Debezium into Elasticsearch/OpenSearch and S3/R2 data lake layout &amp; partitioning will be available in the Search &amp; Elasticsearch and Data Engineering courses (in progress).</li>
</ul>

<h3>What Interviewers Will Ask</h3>
<ol>
  <li><strong>Intern / Fresher:</strong> <em>"Why did you use Transactional Outbox + Debezium instead of just calling <code>kafka.send()</code> right after <code>prisma.loan.create()</code>?"</em><br>
  <strong>Sample answer:</strong> Calling PostgreSQL and Kafka separately is a dual write — if the app crashes or the network drops between the two, the database commits while Kafka misses the event (or vice versa). Writing the business row and an <code>outbox_events</code> row inside one PostgreSQL transaction guarantees atomicity, and Debezium reads committed WAL entries asynchronously so rolled-back transactions never emit phantom events.<br>
  <strong>Follow-up "why":</strong> <em>"Wait — does Kafka Transactions (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">4.3</a>) solve PostgreSQL + Kafka atomicity?"</em> &rarr; No! Kafka transactions only span Kafka topics (read-process-write inside Kafka); they cannot coordinate a two-phase commit with PostgreSQL.<br>
  <strong>Common mistake:</strong> Claiming Outbox + Debezium gives "exactly-once delivery" without mentioning at-least-once replay and idempotent consumers.</li>

  <li><strong>Junior (0–1 year):</strong> <em>"Your Kafka Connect Sink says <code>connector: RUNNING</code>, yet Elasticsearch hasn't received new LabFlow bookings for 30 minutes. How do you debug?"</em><br>
  <strong>Sample answer:</strong> First call <code>GET /connectors/&lt;name&gt;/status</code> and inspect <code>tasks[*].state</code> — the Connector coordinator can stay <code>RUNNING</code> while <code>task-0</code> is <code>FAILED</code> (for example, hitting a JSON schema mismatch or a mapping error with <code>errors.tolerance=none</code>). Second, check Sink consumer lag on group <code>connect-&lt;name&gt;</code> and inspect the Sink DLQ headers; after fixing the root cause, restart with <code>POST /connectors/&lt;name&gt;/restart?includeTasks=true&amp;onlyFailed=true</code>.<br>
  <strong>Follow-up "why":</strong> <em>"Why did setting <code>tasks.max=12</code> on a 6-partition topic not double throughput?"</em> &rarr; A Sink connector runs as a Kafka consumer group where each partition maps to at most one task, so 6 tasks sit completely idle.<br>
  <strong>Common mistake:</strong> Restarting only <code>/restart</code> without <code>includeTasks=true</code> and wondering why the failed task never recovers.</li>

  <li><strong>Mid-level (1–2 years):</strong> <em>"On a quiet weekend, PostgreSQL disk usage kept climbing even though your Debezium-monitored <code>outbox_events</code> table received zero writes. Why?"</em><br>
  <strong>Sample answer:</strong> Logical replication slots advance <code>confirmed_flush_lsn</code> only when Debezium processes and acknowledges a change from the publication. If unrelated tables (like IoT logs) generate heavy WAL while the monitored table is idle, Debezium sees no matching changes to commit, pinning all intermediate WAL segments. The fix is enabling <code>heartbeat.action.query</code> writing periodically to a dedicated heartbeat table inside the publication, paired with <code>max_slot_wal_keep_size</code> as a disk safety breaker.<br>
  <strong>Follow-up "why":</strong> <em>"What happens when <code>max_slot_wal_keep_size</code> trips and the slot becomes <code>wal_status=lost</code>?"</em> &rarr; PostgreSQL frees the WAL to save the primary DB; you must recreate the slot and run a fresh snapshot (or incremental snapshot) to re-sync.<br>
  <strong>Common mistake:</strong> Suggesting "increase disk size" or "disable WAL" instead of understanding how <code>confirmed_flush_lsn</code> advances.</li>

  <li><strong>Senior (3+ years):</strong> <em>"How do you design one Kafka event stream fanning out to Elasticsearch, S3/R2, and Redis so each target stays consistent during worker crashes and out-of-order retries?"</em><br>
  <strong>Sample answer:</strong> Give each target an isolated consumer group so one slow sink cannot stall the others, and match the idempotency mechanism to each storage engine: (1) Elasticsearch uses deterministic document <code>_id</code> (<code>key.ignore=false</code>), <code>behavior.on.null.values=delete</code>, bulk batching, and a DLQ for mapping errors; (2) S3/R2 batches per topic-partition with <code>flush.size</code> + <code>rotate.interval.ms</code> (deterministic record-time rotation) or <code>rotate.schedule.interval.ms</code> (wall-clock flush for silent partitions, trading strict determinism for timeliness and deduplicating downstream), compresses with gzip/Parquet, and writes deterministic per-partition offset filenames (<code>topic+partition+startOffset</code>) committing offsets only after HTTP 200 so deterministic replays overwrite cleanly with zero duplicate rows; (3) Redis uses pipelining, mandatory TTLs, <code>UNLINK</code> on tombstones, and an atomic Lua script checking <code>newVersion &gt; currentVersion</code> so delayed retries never overwrite newer state.<br>
  <strong>Follow-up "why":</strong> <em>"Why can Redis still receive out-of-order versions even when Kafka preserves order within a partition?"</em> &rarr; Retries via separate retry topics/DLQ replays, parallel async processing, or key migration can deliver an older version after a newer one.<br>
  <strong>Common mistake:</strong> Applying a single generic consumer pattern to all three targets (e.g., 1 HTTP PUT per event to S3, or blind <code>HSET</code> without version guard/TTL to Redis).</li>
</ol>

<h3>✅ Reference Solution (Read Only After Completing Your Attempt)</h3>
<p>Compare your fixes with <code>chay/kafka-7-5-lab/02-loi-giai-lab-7.mjs</code> — every single failure counter across all four stations drops to zero:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt of chay/kafka-7-5-lab/02-loi-giai-lab-7.mjs (all 4 stations fixed)</span>
function buildConnectConfig() {
  return {
    schemasEnable: false, errorsTolerance: 'all', dlqTopic: 'labflow.connect.sink.dlq',
    maskPii: true, tasksMax: 6, configTopicPolicy: 'compact', configTopicPartitions: 1,
    useConfigProvider: true, requireRestAuth: true,
    restartIncludeTasks: true, restartOnlyFailed: true,
  };
}

function buildDebeziumCdcConfig() {
  return {
    pluginName: 'pgoutput', publicationAutocreateMode: 'disabled',
    decimalHandlingMode: 'string', tombstonesOnDelete: true,
    heartbeatActionQuery: 'INSERT INTO debezium_heartbeat (id, updated_at) VALUES (1, now()) ON CONFLICT (id) DO UPDATE SET updated_at = EXCLUDED.updated_at',
    maxSlotWalKeepSizeMb: 32, consumerDedupeByLsn: true,
  };
}

function buildOutboxRouterConfig() {
  return {
    relayMode: 'cdc-outbox-router', keyField: 'aggregateid', expandJsonPayload: true,
    ignoreDeleteOp: true, checkAggregateTypeAllowlist: true,
    autoCreateTopicsEnable: false, publishViaPartitionRoot: true,
    consumerDedupeByEventId: true,
  };
}

function buildMultiSinkConfig() {
  return {
    es: { keyIgnore: false, nullBehavior: 'delete', batchSize: 4, errorsTolerance: 'all' },
    s3: { flushSize: 40, rotateScheduleIntervalMs: 60000, gzip: true, deterministicOffsetKey: true },
    redis: { usePipeline: true, useLuaVersionGuard: true, ttlSeconds: 300, unlinkOnTombstone: true },
  };
}</code></pre>

<p>Real run output of <code>node chay/kafka-7-5-lab/02-loi-giai-lab-7.mjs</code> (measured on the authoring machine: <code>macOS arm64, Node v22.23.3</code>):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 7 (LỜI GIẢI THAM KHẢO — Ticket LF-701: Connect + CDC + Outbox + Multi-Sink) ===
[PASS] 1. Kafka Connect phân tán, Converter, SMT, DLQ &amp; REST 8083 (7.1) -&gt; state=RUNNING | synced=4/4 | dlq=1 | piiLộ=0 | taskThừa=0 | mấtConfig=0 | lộSecret=0 | restTrần=0 | kẹtRestart=0
[PASS] 2. PostgreSQL CDC &amp; Debezium: Tombstone, Heartbeat &amp; Cầu chì WAL (7.2) -&gt; pgoutput=true | pubDisabled=true | decStr=true | ghostKey=0 | walGhimMB=0 | cầuChìĐĩa=1 | replayTrùng=0
[PASS] 3. Transactional Outbox + OutboxEventRouter + Bảo trì bảng (7.3) -&gt; đảoThứTự=0 | pollRỗng=0 | lọtDelete=0 | rảiPartition=0 | jsonLồng=0 | rủiRoTopic=0 | lệchRoot=0 | tiềnCọc=800000
[PASS] 4. Ba đích Sink: Elasticsearch, S3/R2 Warehouse &amp; Redis Cache (7.4) -&gt; ES(fail=false,trùng=0,ma=0,dlq=1) | S3(tệp=3,trùng=0,nén=92%,kẹt=0) | Redis(pipe=true,ghiĐèCũ=0,ma=0,thiếuTTL=0)
TỔNG KẾT: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 7 = 10.0)</div>

<p><strong>Production Blueprint for your Milestone 7 repository</strong> — PostgreSQL Outbox DDL + Debezium Outbox Source Connector JSON using <code>FileConfigProvider</code> <em>(not executed inside this lesson — requires your local Docker Compose stack from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> and Kafka Connect from <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a>; the exact logical decoding, routing, and multi-sink behaviors were verified live above in <code>03-moc-7-outbox-cdc-multisink-that.ts</code>)</em>:</p>

<pre><code class="language-sql">-- db/milestone-7-outbox.sql (PostgreSQL 14+ with wal_level=logical)
CREATE TABLE outbox_events (
  id UUID PRIMARY KEY,
  aggregatetype TEXT NOT NULL CHECK (aggregatetype IN ('equipment_loan', 'room_booking')),
  aggregateid TEXT NOT NULL,
  type TEXT NOT NULL,
  payload JSONB NOT NULL,
  trace_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE debezium_heartbeat (
  id INTEGER PRIMARY KEY,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE ROLE debezium_cdc WITH LOGIN REPLICATION PASSWORD 'replace-via-secrets-manager';
GRANT USAGE ON SCHEMA public TO debezium_cdc;
GRANT SELECT ON TABLE outbox_events, debezium_heartbeat TO debezium_cdc;
GRANT INSERT, UPDATE ON TABLE debezium_heartbeat TO debezium_cdc;
CREATE PUBLICATION labflow_outbox_pub
  FOR TABLE outbox_events, debezium_heartbeat
  WITH (publish_via_partition_root = true);</code></pre>

<pre><code class="language-json">{
  "name": "labflow-pg-outbox-source",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "tasks.max": "1",
    "database.hostname": "postgres",
    "database.port": "5432",
    "database.user": "&#36;{file:/etc/kafka-connect/secrets.properties:pg_user}",
    "database.password": "&#36;{file:/etc/kafka-connect/secrets.properties:pg_pass}",
    "database.dbname": "labflow",
    "topic.prefix": "labflow-cdc",
    "plugin.name": "pgoutput",
    "slot.name": "labflow_outbox_slot",
    "publication.name": "labflow_outbox_pub",
    "publication.autocreate.mode": "disabled",
    "table.include.list": "public.outbox_events",
    "decimal.handling.mode": "string",
    "tombstones.on.delete": "false",
    "heartbeat.interval.ms": "10000",
    "heartbeat.action.query": "INSERT INTO debezium_heartbeat (id, updated_at) VALUES (1, now()) ON CONFLICT (id) DO UPDATE SET updated_at = EXCLUDED.updated_at",
    "transforms": "outbox",
    "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter",
    "transforms.outbox.route.by.field": "aggregatetype",
    "transforms.outbox.route.topic.replacement": "labflow.&#36;{routedByValue}.events",
    "transforms.outbox.table.field.event.id": "id",
    "transforms.outbox.table.field.event.key": "aggregateid",
    "transforms.outbox.table.field.event.payload": "payload",
    "transforms.outbox.table.expand.json.payload": "true",
    "transforms.outbox.table.fields.additional.placement": "type:header:eventType,trace_id:header:traceId",
    "key.converter": "org.apache.kafka.connect.storage.StringConverter",
    "value.converter": "org.apache.kafka.connect.json.JsonConverter",
    "value.converter.schemas.enable": "false"
  }
}</code></pre>

<p><strong>Two subtle details in the Outbox JSON above worth highlighting:</strong></p>
<ul>
  <li><strong>Why <code>debezium_heartbeat</code> is in <code>CREATE PUBLICATION</code> but NOT in <code>table.include.list</code> (and where its changes go):</strong> PostgreSQL's <code>pgoutput</code> only streams WAL transactions for tables listed in the publication, so <code>debezium_heartbeat</code> <em>must</em> be in <code>labflow_outbox_pub</code> for the heartbeat write to reach Debezium at all. Meanwhile, leaving <code>debezium_heartbeat</code> out of <code>table.include.list</code> stops Debezium from emitting raw heartbeat rows into a data topic — and prevents <code>OutboxEventRouter</code> from failing on a table that lacks <code>aggregatetype</code>/<code>payload</code> columns — while <code>heartbeat.interval.ms</code> emits a lightweight heartbeat record carrying the advanced LSN to <code>__debezium-heartbeat.&lt;topic.prefix&gt;</code> so Kafka Connect commits the offset and slides <code>confirmed_flush_lsn</code> forward. <em>(Note: if your Debezium setup/version requires including <code>public.debezium_heartbeat</code> in <code>table.include.list</code>, attach a Kafka Connect <code>TopicNameMatches</code> predicate to <code>transforms.outbox</code> so the router only touches <code>outbox_events</code> — or on PostgreSQL 14+, you can use <code>SELECT pg_logical_emit_message(false, 'heartbeat', now()::varchar)</code> without needing a heartbeat table at all.)</em></li>
  <li><strong>Why <code>tombstones.on.delete</code> is <code>false</code> here vs <code>true</code> in Station 2:</strong> as noted in Hint Tier 2, Station 2 tests Raw Table CDC (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">7.2</a>) where <code>DELETE</code> removes a real entity and needs a tombstone; here, <code>DELETE</code> on <code>outbox_events</code> is only <code>INSERT+DELETE</code> table housekeeping (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">7.3</a>), so domain deletions are published explicitly as domain events (or intentional tombstones).</li>
</ul>

<h3>🚀 Stretch Challenges</h3>
<ul>
  <li><strong>Stretch 1 — Test all three Milestone 7 mutations:</strong> run <code>03-moc-7-outbox-cdc-multisink-that.ts</code> with <code>MUTATION=M3_UUID_S3_KEY</code> and <code>MUTATION=M4_DROP_LUA_GUARD</code>, then add a 4th mutation <code>M5_NO_ES_DLQ</code> that sets <code>esDeterministicIdAndDlq=false</code> and verify which exact check fails.</li>
  <li><strong>Stretch 2 — Add a real PostgreSQL heartbeat check to Milestone 7:</strong> extend <code>03-moc-7-outbox-cdc-multisink-that.ts</code> by creating an unmonitored noisy table <code>iot_raw_logs</code>, writing enough rows to switch WAL segments while <code>outbox_events</code> stays idle, and verifying <code>pg_replication_slots.confirmed_flush_lsn</code> advances only after updating <code>debezium_heartbeat</code>.</li>
  <li><strong>Stretch 3 — Partitioned Outbox with <code>publish_via_partition_root</code>:</strong> replace the plain <code>outbox_events</code> table in your project DDL with a <code>PARTITION BY RANGE (created_at)</code> table (two daily partitions), drop yesterday's partition in milliseconds, and verify Debezium still routes events under one logical table name. <em>Hint:</em> PostgreSQL requires every <code>PRIMARY KEY</code> or <code>UNIQUE</code> constraint on a partitioned table to include the partition key column — you must change <code>id UUID PRIMARY KEY</code> to <code>PRIMARY KEY (id, created_at)</code> or PostgreSQL will reject the DDL immediately. Downstream consumers still deduplicate solely by the event <code>id</code> in the Kafka header rather than relying on the table's primary key.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs</code> and confirm baseline <code>0/4 kiểm tra ĐẠT</code>.</li>
    <li>Edit only the four <code>TODO</code> functions inside <code>chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs</code> (do not touch the grading functions below) until all four checks pass (<code>4/4 kiểm tra ĐẠT</code>, <code>8.0/8.0</code>).</li>
    <li>Run <code>node chay/kafka-7-5-lab/03-moc-7-outbox-cdc-multisink-that.ts</code> (requires PostgreSQL 14 + Redis + <code>cong-cu/</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>) in three modes: default (<code>safe</code>), <code>MODE=unsafe</code>, and <code>MUTATION=M2_WRONG_KEY_UUID</code>. Save all outputs into <code>docs/milestone-7-proof.txt</code> in your project repo.</li>
    <li>Commit your Milestone 7 DDL, Connector JSONs (using <code>FileConfigProvider</code>, zero plaintext passwords), and proof file, then tag <code>milestone-7</code> before moving to <a href="/courses/kafka/learn?lessonSlug=kafka-7-6-quiz">Quiz 7.6</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Chapter 8 (Kafka Streams)</a>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-khoi-dau-lab-7.mjs</code> prints <code>4/4 kiểm tra ĐẠT (8.0/8.0)</code>, <code>03-moc-7-outbox-cdc-multisink-that.ts</code> prints <code>6/6 ĐẠT</code> (safe), <code>0/6</code> (unsafe), and <code>5/6</code> (<code>MUTATION=M2_WRONG_KEY_UUID</code>), and your repo has tag <code>milestone-7</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Kafka Connect Distributed Mode</span><span class="v">Multi-worker cluster storing configs, offsets, and status in three compacted Kafka topics with automatic task rebalancing.</span></div>
  <div class="kv"><span class="k">FileConfigProvider</span><span class="v">Connect secret provider resolving <code>&#36;{file:path:key}</code> at runtime so database passwords never enter <code>connect-configs</code> in plaintext.</span></div>
  <div class="kv"><span class="k">Logical Decoding (<code>pgoutput</code>)</span><span class="v">PostgreSQL mechanism streaming committed row changes from WAL through a replication slot without polling tables.</span></div>
  <div class="kv"><span class="k"><code>heartbeat.action.query</code></span><span class="v">Periodic SQL write to a heartbeat table inside the publication so <code>confirmed_flush_lsn</code> advances even when business tables are idle.</span></div>
  <div class="kv"><span class="k"><code>max_slot_wal_keep_size</code></span><span class="v">PostgreSQL circuit breaker capping how much WAL an inactive or stuck replication slot may pin before being invalidated (<code>wal_status=lost</code>).</span></div>
  <div class="kv"><span class="k">OutboxEventRouter SMT</span><span class="v">Debezium single-message transform routing <code>outbox_events</code> inserts into domain topics keyed by <code>aggregateid</code> while ignoring cleanup deletes.</span></div>
  <div class="kv"><span class="k">Deterministic Offset Filename</span><span class="v">Per-partition S3/R2 Sink naming scheme (<code>topic+partition+startOffset</code>) making deterministic crash-replay uploads idempotent with zero duplicate warehouse rows.</span></div>
  <div class="kv"><span class="k">Lua Version Guard</span><span class="v">Atomic Redis script rejecting writes whose <code>version &lt;= currentVersion</code> so delayed retries never overwrite fresher cached state.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Kafka Connect eliminates fragile glue scripts, but production safety depends on <code>schemas.enable=false</code> (when payloads carry no schema envelope), Sink DLQ isolation, <code>compact</code>/1-partition <code>connect-configs</code>, <code>FileConfigProvider</code>, and restarting failed tasks explicitly.</li>
  <li>PostgreSQL WAL CDC via <code>pgoutput</code> guarantees zero phantom events from rolled-back transactions, yet demands <code>heartbeat.action.query</code> + <code>max_slot_wal_keep_size</code> so idle tables or abandoned slots never fill the database disk.</li>
  <li>Combining Transactional Outbox with Debezium <code>OutboxEventRouter</code> decouples internal table refactors from public Kafka event contracts while preserving per-entity partition ordering through <code>aggregateid</code>.</li>
  <li>Search (Elasticsearch), Warehouse (S3/R2), and Cache (Redis) Sinks run in independent consumer groups for blast-radius isolation, each using its own idempotency guard (deterministic <code>_id</code>, offset-based filenames, or atomic Lua version checks + TTL).</li>
  <li>End-to-end verification against real PostgreSQL 14 WAL and real Redis 8 (plus mutation testing) catches subtle bugs — like keying by random UUID or missing Lua version guards — that unit tests with mocks completely miss.</li>
  <li>With Milestone 7 tagged, LabFlow now streams reliable domain events out of PostgreSQL into Kafka and three downstream stores — ready for stateful stream processing in <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Chapter 8</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Documentation — Kafka Connect</span><span class="lc-sub">Official reference for Connect distributed mode, internal compacted topics, converters, SMTs, ConfigProvider, and REST API.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Debezium Connector for PostgreSQL</span><span class="lc-sub">Official guide to pgoutput, publications, REPLICA IDENTITY, tombstones, decimal handling, and heartbeat.action.query.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Debezium Outbox Event Router SMT</span><span class="lc-sub">Official specification for routing outbox_events into domain topics, expanding JSON payloads, and attaching headers.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/logicaldecoding.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — Logical Decoding</span><span class="lc-sub">Official PostgreSQL manual covering wal_level=logical, replication slots, confirmed_flush_lsn, and max_slot_wal_keep_size.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Pattern: Transactional Outbox (Microservices.io)</span><span class="lc-sub">Concise architectural reference explaining how atomic DB commits + log tailing eliminate dual-write inconsistencies.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Using Apache Kafka to Process 1 Trillion Messages</span><span class="lc-sub">Real-world production case study of running Kafka Connect frameworks and strict per-topic event contracts at scale.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · Lab 7 + Mốc dự án 7</span>
<h2>Sửa dây chuyền CDC, Outbox &amp; Ba đích Sink từ PostgreSQL sang Tìm kiếm, Kho dữ liệu và Bộ đệm</h2>
<p class="lead">Qua các Bài 7.1 đến 7.4, bạn đã mổ xẻ từng mắt xích tích hợp dữ liệu của Kafka: cụm Kafka Connect, CDC PostgreSQL bằng Debezium, mẫu Transactional Outbox (hộp thư đi trong giao dịch) và ba kiểu đích Sink khác nhau. Ở bài lab này, bạn vào vai kỹ sư nền tảng nhận Ticket <strong>LF-701</strong>: kiểm toán bốn trạm đang báo đỏ của LabFlow, đưa toàn bộ bài kiểm từ <code>0/4 &rarr; 4/4 ĐẠT</code>, và hoàn thành <strong>Mốc dự án 7</strong> chạy thật trên WAL PostgreSQL 14 cùng máy chủ Redis 8 thật.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2 (WAL và khôi phục theo thời điểm)</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3 (Nhân bản streaming)</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4 (Mẫu transactional outbox)</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 (Outbox &amp; cache chịu tải)</a>, <a href="/courses/redis/learn?lessonSlug=rd-6-1-bon-khuon">Redis 6.1</a> / <a href="/courses/redis/learn?lessonSlug=rd-1-4-pipeline">1.4</a> / <a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">7.3 (Cache, Pipeline và Lua)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-1-s3">Cloud AWS 2.1 (S3)</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Background Jobs 3.2</a>: cấu trúc tệp WAL, mẫu outbox quét định kỳ tránh ghi kép, mô hình bucket/object S3 và cách Redis Pipeline/Lua chạy nguyên tử. Bài lab này <strong>không</strong> giảng lại các nền tảng đó — toàn bộ dung lượng tập trung vào tầng tích hợp Kafka Connect + Debezium WAL + OutboxEventRouter + ba đích Sink.</p></div>
<p>Bài lab tổng hợp trọn vẹn cả bốn bài dạy của Chương 7: <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1 (Kafka Connect)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2 (CDC PostgreSQL &amp; Debezium)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3 (Mẫu Transactional Outbox)</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4 (Ba đích Sink: Tìm kiếm, Kho dữ liệu, Bộ đệm)</a>.</p>

<h3>1. Bối cảnh sự cố &amp; Đề bài thực tế (Ticket LF-701)</h3>
<p>Hãy hình dung kho thiết bị phòng lab của trường (<strong>LabFlow</strong>): mỗi khi sinh viên đặt phòng hay mượn máy hiện sóng, nguồn chân lý chỉ được ghi đúng một lần vào PostgreSQL. Thay vì tự viết hàng loạt đoạn "code keo dán" ghi kép ra bốn nơi dễ lệch nhau, cả đội dựng một dây chuyền dữ liệu thống nhất: <strong>PostgreSQL 14 &rarr; Kafka Connect (Debezium + OutboxEventRouter) &rarr; Apache Kafka (6 partition) &rarr; ba nhóm đọc Sink độc lập</strong> nuôi Elasticsearch (tìm kiếm cho sinh viên), S3 / Cloudflare R2 (kho lưu trữ phân tích) và Redis (bảng trạng thái phòng thời gian thực cho quầy lễ tân).</p>

<p>Nhưng sau buổi chạy tổng duyệt một giờ trên staging, bốn nhóm cảnh báo đồng loạt bật đỏ trong Ticket <strong>LF-701</strong>. Mỗi trạm hỏng ứng đúng với một bài dạy trong Chương 7:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Trạm 1 (Bài 7.1)</span>
    <span class="lz-t">Cụm Kafka Connect &amp; REST 8083</span>
    <span class="lz-d">Sink task sập ngay bản ghi đầu (<code>schemas.enable=true</code>), thiếu Sink DLQ, số điện thoại sinh viên (PII — dữ liệu cá nhân) lọt nguyên ra ngoài, dư 3 task ngồi chơi (<code>tasks.max=9</code> trên 6 partition), <code>connect-configs</code> lỡ đặt <code>delete</code> + 3 partition, mật khẩu DB nằm trần qua cổng 8083 không xác thực, và lệnh khởi động lại bỏ sót task đang lỗi.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 2 (Bài 7.2)</span>
    <span class="lz-t">CDC PostgreSQL &amp; Debezium WAL</span>
    <span class="lz-d">Sai plugin và chế độ tạo publication, số tiền bị ép sang kiểu dấu phẩy động <code>double</code>, <code>tombstones.on.delete=false</code> để lại khoá bóng ma sau log compaction, bảng nghiệp vụ im ắng ghim 48 MB WAL vì thiếu <code>heartbeat.action.query</code> và cầu chì <code>max_slot_wal_keep_size</code>, và consumer không chống trùng theo <code>source.lsn</code> khi phát lại sau sự cố.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 3 (Bài 7.3)</span>
    <span class="lz-t">Mẫu Outbox &amp; OutboxEventRouter</span>
    <span class="lz-d">Hai bộ quét định kỳ (polling relay) dùng <code>SKIP LOCKED</code> làm đảo thứ tự cùng đơn mượn và đốt 2.400 câu <code>SELECT</code> rỗng; bộ định tuyến chọn nhầm UUID <code>id</code> làm partition key thay vì <code>aggregateid</code>, lồng chuỗi JSON hai lớp, để lọt sự kiện <code>DELETE</code> dọn bảng, hở rủi ro tạo topic rác khi <code>auto.create.topics.enable=true</code>, quên <code>publish_via_partition_root=true</code>, và giữ cọc hai lần (1.300.000 thay vì 800.000 VND) lúc replay.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 4 (Bài 7.4)</span>
    <span class="lz-t">Ba đích Sink (ES, S3/R2, Redis)</span>
    <span class="lz-d">Elasticsearch nhân bản trùng tài liệu (<code>key.ignore=true</code>) và sập khi gặp 1 tin sai kiểu; S3 xé 120 sự kiện (mô phỏng 1 partition) thành 121 tệp vụn không nén, sinh trùng khi replay và kẹt bộ nhớ trên partition vắng khách; Redis bỏ qua Pipeline, thiếu TTL, bỏ sót khoá Tombstone và để một tin thử lại cũ ghi đè phiên bản 3 lùi về phiên bản 2.</span>
  </div>
</div>

<p><strong>Bốn yêu cầu đánh số của Ticket LF-701 bạn phải hoàn thành:</strong></p>
<ol>
  <li><strong>Sửa Trạm 1 (<code>buildConnectConfig</code>):</strong> cấu hình bộ chuyển đổi JSON cho dữ liệu JSON thuần không kèm schema của LabFlow (<code>schemasEnable=false</code>), cô lập tin hỏng bằng <code>errorsTolerance='all'</code> + Sink DLQ, che dữ liệu cá nhân (<code>maskPii=true</code>), giới hạn <code>tasksMax</code> khớp 6 partition, đặt <code>connect-configs</code> chuẩn <code>compact</code> + 1 partition, giấu mật khẩu bằng <code>FileConfigProvider</code> + bật xác thực REST 8083, và khởi động lại cả task lỗi bằng <code>includeTasks=true&amp;onlyFailed=true</code>.</li>
  <li><strong>Sửa Trạm 2 (<code>buildDebeziumCdcConfig</code> — Raw Table CDC):</strong> khoá CDC bảng thô PostgreSQL dùng plugin chuẩn <code>pgoutput</code>, tạo sẵn publication (<code>publication.autocreate.mode=disabled</code>), truyền số thập phân/tiền dưới dạng chuỗi chính xác (<code>decimal.handling.mode=string</code>), bật <code>tombstonesOnDelete=true</code> (cho bảng nghiệp vụ Raw CDC — khác với bảng Outbox ở Trạm 3), gắn <code>heartbeat.action.query</code> + cầu chì <code>max_slot_wal_keep_size</code> bảo vệ đĩa, và chống trùng replay theo <code>source.lsn</code>.</li>
  <li><strong>Sửa Trạm 3 (<code>buildOutboxRouterConfig</code> — Transactional Outbox):</strong> chuyển từ polling relay sang CDC <code>OutboxEventRouter</code>, đặt partition key theo <code>aggregateid</code>, mở rộng JSON payload sạch, bỏ qua thao tác <code>DELETE</code> dọn bảng, khoá danh sách cho phép <code>aggregatetype</code> đi kèm đặt <code>auto.create.topics.enable=false</code>, bật <code>publish_via_partition_root=true</code> cho bảng phân vùng theo ngày, và chống trùng ở consumer bằng header <code>id</code>.</li>
  <li><strong>Sửa Trạm 4 (<code>buildMultiSinkConfig</code>):</strong> cấu hình Elasticsearch với khoá <code>_id</code> quyết định + xoá khi gặp Tombstone + gom lô + Sink DLQ; cấu hình S3/R2 gom lô theo từng partition (<code>flush.size</code>) + xả theo giờ đồng hồ cho partition vắng khách (<code>rotate.schedule.interval.ms</code>, phân biệt với <code>rotate.interval.ms</code> tính theo timestamp bản ghi) + nén gzip + đặt tên tệp theo offset của từng partition; và cấu hình Redis dùng Pipeline + chốt Lua so sánh phiên bản + TTL + <code>UNLINK</code> khi gặp Tombstone.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chạy mã khởi đầu (0/4 FAIL)</div><div class="lz-nsub">Chạy <code>node chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs</code> để tận mắt thấy đầy đủ các chỉ số hỏng ban đầu ở cả bốn trạm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sửa đúng 4 hàm TODO</div><div class="lz-nsub">Sửa từng trạm một, không động vào phần bộ chấm bên dưới; chạy lại tới khi mọi chỉ số lỗi về 0 (<code>4/4 ĐẠT</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chạy bộ Mốc 7 trên PG &amp; Redis thật</div><div class="lz-nsub">Chạy <code>03-moc-7-outbox-cdc-multisink-that.ts</code> ở 3 chế độ <code>safe</code>, <code>unsafe</code> và <code>MUTATION</code> trên PostgreSQL 14 WAL và Redis 8 thật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Áp vào dự án cá nhân &amp; gắn tag</div><div class="lz-nsub">Đưa DDL, JSON Debezium/Sink và tệp bằng chứng vào kho mã dự án của bạn rồi gắn tag <code>milestone-7</code>.</div></div></div>
</div>

<h3>2. Mã khởi đầu — Chạy ngay để thấy cả 4 kiểm tra FAIL</h3>
<p>Tệp khởi đầu <code>chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs</code> chạy bằng Node.js &ge; 22.18 thuần (lưu ý: với tệp TypeScript <code>.ts</code> ở Mốc 7 bên dưới, nếu máy dùng Node 22.0–22.17 cần thêm cờ <code>--experimental-strip-types</code>) không cần cài thêm bất kỳ gói npm nào — dùng sẵn <code>node:zlib</code> đo tỉ lệ nén gzip thật khi mô phỏng hành vi Kafka Connect / Debezium / Sink. Hãy chạy ngay để nhìn thấy bảng lỗi gốc:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs (4 hàm TODO cần sửa)</span>
<span class="tok-comment">// Mô phỏng thuần Node.js — chạy ngay: node chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs</span>
function buildConnectConfig() {
  return {
    schemasEnable: true, errorsTolerance: 'none', dlqTopic: '', maskPii: false,
    tasksMax: 9, configTopicPolicy: 'delete', configTopicPartitions: 3,
    useConfigProvider: false, requireRestAuth: false,
    restartIncludeTasks: false, restartOnlyFailed: false,
  };
}

function buildDebeziumCdcConfig() {
  return {
    pluginName: 'test_decoding', publicationAutocreateMode: 'all_tables',
    decimalHandlingMode: 'double', tombstonesOnDelete: false,
    heartbeatActionQuery: '', maxSlotWalKeepSizeMb: -1, consumerDedupeByLsn: false,
  };
}

function buildOutboxRouterConfig() {
  return {
    relayMode: 'polling-skip-locked', keyField: 'id', expandJsonPayload: false,
    ignoreDeleteOp: false, checkAggregateTypeAllowlist: false,
    autoCreateTopicsEnable: true, publishViaPartitionRoot: false,
    consumerDedupeByEventId: false,
  };
}

function buildMultiSinkConfig() {
  return {
    es: { keyIgnore: true, nullBehavior: 'ignore', batchSize: 1, errorsTolerance: 'none' },
    s3: { flushSize: 1, rotateScheduleIntervalMs: 0, gzip: false, deterministicOffsetKey: false },
    redis: { usePipeline: false, useLuaVersionGuard: false, ttlSeconds: 0, unlinkOnTombstone: false },
  };
}</code></pre>

<p>Output chạy thật của <code>node chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs</code> (đo trên máy soạn <code>macOS arm64, Node v22.23.3</code> — mô phỏng thuần, các số đếm trên máy bạn sẽ khớp hệt):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 7 (MÃ KHỞI ĐẦU — Ticket LF-701: Connect + CDC + Outbox + Multi-Sink) ===
[FAIL] 1. Kafka Connect phân tán, Converter, SMT, DLQ &amp; REST 8083 (7.1) -&gt; state=FAILED | synced=0/4 | dlq=0 | piiLộ=0 | taskThừa=3 | mấtConfig=2 | lộSecret=1 | restTrần=1 | kẹtRestart=1
[FAIL] 2. PostgreSQL CDC &amp; Debezium: Tombstone, Heartbeat &amp; Cầu chì WAL (7.2) -&gt; pgoutput=false | pubDisabled=false | decStr=false | ghostKey=1 | walGhimMB=48 | cầuChìĐĩa=0 | replayTrùng=2
[FAIL] 3. Transactional Outbox + OutboxEventRouter + Bảo trì bảng (7.3) -&gt; đảoThứTự=1 | pollRỗng=2400 | lọtDelete=1 | rảiPartition=1 | jsonLồng=3 | rủiRoTopic=1 | lệchRoot=1 | tiềnCọc=1300000
[FAIL] 4. Ba đích Sink: Elasticsearch, S3/R2 Warehouse &amp; Redis Cache (7.4) -&gt; ES(fail=true,trùng=1,ma=0,dlq=0) | S3(tệp=121,trùng=1,nén=1%,kẹt=1) | Redis(pipe=false,ghiĐèCũ=1,ma=1,thiếuTTL=2)
TỔNG KẾT: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 7 = 10.0)</div>

<p>Hãy để ý hai cái bẫy "bóc vỏ hành" rất tinh vi trong output FAIL ở trên: ở Trạm 1, <code>piiLộ=0</code> nhìn tưởng sạch nhưng thật ra là vì task đã chết ngay ở bản ghi #0 (<code>schemasEnable=true</code>) trước khi đồng bộ được bản ghi nào — hễ bạn chỉ sửa <code>schemasEnable=false</code> mà quên bật <code>maskPii=true</code>, số điện thoại sinh viên sẽ lập tức lộ ra ngoài! Tương tự ở Trạm 4, <code>ES(ma=0)</code> tưởng không có tài liệu ma chỉ vì Sink đã sập ở bản ghi hỏng <code>DEV-02</code> trước khi kịp đọc tới Tombstone của <code>DEV-99</code>. Sửa xong lỗi lớp ngoài sẽ làm lộ lỗi lớp trong.</p>

<h3>3. Gợi ý theo 3 bậc (Tự làm trước, kẹt mới mở từng bậc)</h3>
<p>Tự sửa cả bốn hàm <code>TODO</code> trước. Kẹt ở đâu hãy đọc Bậc 1 trước, rồi mới sang Bậc 2 và Bậc 3.</p>

<div class="callout ok">
  <p><strong>💡 Gợi ý Bậc 1 — Hướng tư duy (lỗi nào thuộc cơ chế của bài nào)</strong></p>
  <ul>
    <li><strong>Trạm 1 (<a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a>):</strong> <code>JsonConverter</code> của Kafka Connect mặc định đòi phong bì có trường <code>schema</code>; số task Sink không bao giờ vượt được số partition của topic; topic lưu cấu hình phải giữ cấu hình mới nhất vĩnh viễn và không lệch thứ tự; bí mật phải đi qua <code>ConfigProvider</code> thay vì chữ trần; và gọi <code>/restart</code> trên connector mặc định không khởi động lại các task đã lỗi.</li>
    <li><strong>Trạm 2 (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>):</strong> Debezium trên PostgreSQL 10+ nên dùng plugin nhị phân tích hợp sẵn và publication tạo sẵn; log compaction chỉ xoá sạch một khoá khi sau bản ghi xoá có thêm một Tombstone <code>null</code>; bảng im ắng cần ghi nhịp tim định kỳ nằm trong publication để <code>confirmed_flush_lsn</code> trượt tới; và PostgreSQL cần ngưỡng trần WAL cứng để cứu đĩa.</li>
    <li><strong>Trạm 3 (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>):</strong> Hai polling relay dùng <code>SKIP LOCKED</code> làm vỡ thứ tự cùng thực thể khi hai worker nhặt hai dòng kề nhau; thứ tự trên Kafka đòi hỏi key theo mã thực thể chứ không phải UUID ngẫu nhiên của sự kiện; mẹo dọn bảng <code>INSERT+DELETE</code> sinh bản ghi WAL <code>DELETE</code> mà bộ định tuyến phải bỏ qua; và bảng phân vùng PostgreSQL cần tuỳ chọn riêng trên publication để giữ tên bảng gốc.</li>
    <li><strong>Trạm 4 (<a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a>):</strong> Đích Tìm kiếm cần <code>_id</code> quyết định + xoá theo Tombstone + DLQ; đích Kho dữ liệu cần gom lô theo từng partition + xả theo giờ đồng hồ cho partition vắng khách (<code>rotate.schedule.interval.ms</code>, khác với <code>rotate.interval.ms</code> tính theo timestamp bản ghi) + nén + tên tệp theo offset của từng partition để retry không sinh trùng; đích Bộ đệm cần Pipeline + chốt Lua so sánh phiên bản + TTL + xoá khoá khi gặp Tombstone.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Gợi ý Bậc 2 — Bất biến và giá trị cấu hình chuẩn</strong></p>
  <ul>
    <li><strong>Trạm 1:</strong> Đặt <code>schemasEnable=false</code>, <code>errorsTolerance='all'</code> kèm <code>dlqTopic</code> khác rỗng, <code>maskPii=true</code>, <code>tasksMax=6</code> (khớp đúng 6 partition), <code>configTopicPolicy='compact'</code> với <code>configTopicPartitions=1</code>, cùng <code>useConfigProvider=true</code>, <code>requireRestAuth=true</code>, <code>restartIncludeTasks=true</code>, <code>restartOnlyFailed=true</code>.</li>
    <li><strong>Trạm 2 (Raw Table CDC — Bài 7.2):</strong> Đặt <code>pluginName='pgoutput'</code>, <code>publicationAutocreateMode='disabled'</code>, <code>decimalHandlingMode='string'</code> (tuyệt đối không dùng <code>double</code> cho tiền), <code>tombstonesOnDelete=true</code>, chuỗi <code>heartbeatActionQuery</code> khác rỗng, <code>maxSlotWalKeepSizeMb</code> nằm trong khoảng <code>1..64</code> (vd <code>32</code>), và <code>consumerDedupeByLsn=true</code>. <em>Lưu ý phân biệt trước khi đối chiếu JSON cuối bài:</em> Trạm 2 kiểm <strong>Raw Table CDC</strong> (xoá dòng nghiệp vụ thật cần phát Tombstone để compacted topic dọn sạch khoá), còn Trạm 3 và JSON Mốc 7 dùng bảng <strong>Transactional Outbox</strong> có mẹo dọn <code>INSERT+DELETE</code> nên connector Outbox đặt <code>"tombstones.on.delete": "false"</code> để tránh phát Tombstone nhầm khi dọn rác bảng!</li>
    <li><strong>Trạm 3 (Transactional Outbox — Bài 7.3):</strong> Đổi <code>relayMode</code> sang <code>'cdc-outbox-router'</code>, đặt <code>keyField='aggregateid'</code>, <code>expandJsonPayload=true</code>, <code>ignoreDeleteOp=true</code>, <code>checkAggregateTypeAllowlist=true</code>, <code>autoCreateTopicsEnable=false</code>, <code>publishViaPartitionRoot=true</code>, và <code>consumerDedupeByEventId=true</code> (đưa tiền cọc từ <code>1.300.000</code> về đúng <code>800.000</code> VND).</li>
    <li><strong>Trạm 4:</strong> ES: <code>keyIgnore=false</code>, <code>nullBehavior='delete'</code>, <code>batchSize=4</code>, <code>errorsTolerance='all'</code>. S3: <code>flushSize=40</code> (<strong>mô phỏng riêng 1 partition</strong> — 120 bản ghi trên partition 0 &rarr; 3 tệp <code>labflow+0+000000</code>, <code>labflow+0+000040</code>, <code>labflow+0+000080</code>; lưu ý trên S3 Sink thật, cả <code>flush.size</code> lẫn tên tệp theo offset <code>&lt;topic&gt;+&lt;partition&gt;+&lt;startOffset&gt;</code> đều đếm <strong>riêng cho từng topic-partition</strong>, nên nếu 120 bản ghi trải đều 6 partition (~20 bản ghi/partition) thì thực tế chưa partition nào đạt 40!), <code>rotateScheduleIntervalMs=60000</code> (wall-clock <code>rotate.schedule.interval.ms</code> để xả partition vắng khách theo giờ đồng hồ — lưu ý đánh đổi ở Bài 7.4 so với <code>rotate.interval.ms</code> quyết định), <code>gzip=true</code> (giảm ~92%), <code>deterministicOffsetKey=true</code> (0 dòng trùng khi replay). Redis: <code>usePipeline=true</code>, <code>useLuaVersionGuard=true</code>, <code>ttlSeconds=300</code>, <code>unlinkOnTombstone=true</code>.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>💡 Gợi ý Bậc 3 — Bảng đối chiếu ngay trước khi xem lời giải</strong></p>
  <p>Chạy lại <code>node chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs</code> sau mỗi lần sửa và kiểm đủ 4 dòng <code>[PASS]</code>: Trạm 1 <code>synced=4/4 | dlq=1 | piiLộ=0 | taskThừa=0 | mấtConfig=0</code>; Trạm 2 <code>ghostKey=0 | walGhimMB=0 | cầuChìĐĩa=1 | replayTrùng=0</code>; Trạm 3 <code>đảoThứTự=0 | pollRỗng=0 | rảiPartition=0 | tiềnCọc=800000</code>; Trạm 4 <code>ES(fail=false,trùng=0,ma=0,dlq=1) | S3(tệp=3,trùng=0,nén=92%,kẹt=0) | Redis(pipe=true,ghiĐèCũ=0,ma=0,thiếuTTL=0)</code>. Còn chỉ số lỗi nào khác 0 thì rà lại đúng tên thuộc tính trong chú thích tệp khởi đầu.</p>
</div>

<h3>4. Rubric chấm điểm Lab 7 (Tổng 10,0 điểm)</h3>
<p>Tự chấm trung thực (hoặc nhờ bạn cùng nhóm review Pull Request) theo bảng điểm 10 dưới đây, gồm 8,0 điểm cho bốn trạm Lab 7 và 2,0 điểm cho Mốc dự án 7:</p>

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
      <td><strong>Trạm 1 — Cụm Kafka Connect &amp; Bảo mật (Bài 7.1)</strong></td>
      <td>2,0</td>
      <td><code>[PASS]</code> kiểm tra 1: <code>schemas.enable=false</code>, Sink DLQ hứng tin JSON hỏng, che PII, 0 task thừa, <code>connect-configs</code> compact/1P, <code>FileConfigProvider</code> + xác thực REST + restart kèm task lỗi.</td>
    </tr>
    <tr>
      <td><strong>Trạm 2 — CDC PostgreSQL &amp; Debezium WAL (Bài 7.2)</strong></td>
      <td>2,0</td>
      <td><code>[PASS]</code> kiểm tra 2: <code>pgoutput</code> + publication tạo sẵn + tiền dạng chuỗi, Tombstone xoá sạch khoá sau compaction (<code>ghostKey=0</code>), heartbeat giải phóng WAL bị ghim (<code>walGhimMB=0</code>), bật cầu chì <code>max_slot_wal_keep_size</code>, và 0 bản trùng LSN khi replay.</td>
    </tr>
    <tr>
      <td><strong>Trạm 3 — Transactional Outbox &amp; EventRouter (Bài 7.3)</strong></td>
      <td>2,0</td>
      <td><code>[PASS]</code> kiểm tra 3: CDC Outbox thay polling relay (<code>đảoThứTự=0</code>, <code>pollRỗng=0</code>), key theo <code>aggregateid</code> (<code>rảiPartition=0</code>), mở rộng JSON, bỏ qua <code>DELETE</code>, khoá allowlist + tắt <code>auto.create.topics.enable</code>, bật <code>publish_via_partition_root=true</code>, và consumer chống trùng giữ đúng <code>800000</code>.</td>
    </tr>
    <tr>
      <td><strong>Trạm 4 — Ba đích Sink: Elasticsearch, S3/R2 &amp; Redis (Bài 7.4)</strong></td>
      <td>2,0</td>
      <td><code>[PASS]</code> kiểm tra 4: ES dùng <code>_id</code> quyết định + xoá Tombstone + gom lô + DLQ; S3 gọn 3 tệp nén (mô phỏng 1 partition, giảm ~92%) không trùng khi replay + xả theo giờ đồng hồ (<code>rotate.schedule.interval.ms</code>); Redis dùng Pipeline + chốt Lua chặn <code>v2</code> đè <code>v3</code> + TTL + <code>UNLINK</code> Tombstone.</td>
    </tr>
    <tr>
      <td><strong>Mốc dự án 7 — Bộ kiểm định PG 14 + Redis 8 thật &amp; Tag Git</strong></td>
      <td>2,0</td>
      <td><code>03-moc-7-outbox-cdc-multisink-that.ts</code> ra <code>6/6 ĐẠT</code> ở chế độ <code>safe</code>, <code>0/6</code> ở <code>unsafe</code>, bắt trúng đột biến <code>MUTATION=M2_WRONG_KEY_UUID</code> (<code>5/6</code>), kèm DDL/JSON Connector/bằng chứng nộp trên repo với tag <code>milestone-7</code>.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Mốc dự án 7 — Cài đặt mẫu Transactional Outbox + CDC đọc WAL từ PostgreSQL + Fan-out đích</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bài 0.8</a>, chúng ta đã hẹn <strong>Mốc dự án 7</strong> ngay tại đây: <em>cài đặt mẫu Transactional Outbox + CDC đọc WAL từ PostgreSQL</em> — dựng nối trực tiếp từ kho mã <code>milestone-6</code> của <a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">Lab 6.5</a> để các dịch vụ bỏ hẳn ghi kép tay sang Kafka, chuyển sang ghi nguyên tử vào PostgreSQL rồi phát tỏa sự kiện sạch ra Tìm kiếm, Kho dữ liệu và Bộ đệm.</p>

<p><strong>Mốc dự án 7 nghĩa là gì với từng đề tài gợi ý (đăng ký ở Bài 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Đề tài dự án cuối khoá (Bài 0.8)</th>
      <th>Outbox PostgreSQL + Debezium CDC</th>
      <th>Đích Sink (Tìm kiếm · Kho dữ liệu · Bộ đệm)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. LabFlow hướng sự kiện (mặc định)</strong></td>
      <td><code>lab_equipment_loans</code> + <code>outbox_events</code> (<code>INSERT+DELETE</code> trong 1 giao dịch) + <code>debezium_heartbeat</code> &rarr; <code>OutboxEventRouter</code> chia key theo <code>loan_id</code></td>
      <td>Elasticsearch (tìm thiết bị trống), kho S3/R2 nén gzip (<code>labflow.equipment_loan</code> chia thư mục theo giờ), Redis (trạng thái phòng/đơn mượn thời gian thực có chốt Lua + TTL)</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (Thương mại điện tử)</strong></td>
      <td><code>orders</code> + <code>outbox_events</code> chia phân vùng theo ngày (<code>publish_via_partition_root=true</code>) &rarr; Debezium phát <code>shop.order.events</code> key <code>order_id</code></td>
      <td>Elasticsearch (tìm sản phẩm &amp; đơn hàng), S3/R2 (kho doanh thu theo ngày), Redis (cache tồn kho/giá có chốt Lua kiểm version)</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Đặt xe mini)</strong></td>
      <td><code>trips</code> + <code>outbox_events</code> &rarr; Debezium <code>pgoutput</code> + heartbeat cho bảng vắng &rarr; <code>ride.trip.events</code> key <code>trip_id</code></td>
      <td>Elasticsearch (tra cứu lịch sử chuyến), S3/R2 (lưu trữ đối soát tài xế), Redis (thẻ trạng thái chuyến đang chạy có TTL + <code>UNLINK</code> khi kết thúc)</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Ví &amp; đối soát)</strong></td>
      <td><code>ledger_entries</code> + <code>outbox_events</code> (<code>decimal.handling.mode=string</code>) &rarr; <code>OutboxEventRouter</code> key <code>account_id</code></td>
      <td>Elasticsearch (tra cứu kiểm toán đã che PII bằng <code>MaskField</code>), S3/R2 (kho tuân thủ bất biến theo ngày), Redis (số dư đọc nhanh có chốt Lua nghiêm ngặt)</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Mở rộng <code>cuongthai.com</code>)</strong></td>
      <td><code>posts</code> + <code>outbox_events</code> trong <code>prisma.$transaction</code> &rarr; Debezium phát <code>campus.post.events</code> key <code>post_id</code></td>
      <td>Elasticsearch (tìm bài viết toàn văn), Cloudflare R2 (kho JSONL.gz phân tích), Redis (cache metadata bảng tin nóng có TTL)</td>
    </tr>
    <tr>
      <td><strong>6. Đề tài tự chọn</strong></td>
      <td>Bảng thực thể lõi + <code>outbox_events</code> (có <code>CHECK</code> allowlist) + <code>debezium_heartbeat</code> + JSON Debezium <code>OutboxEventRouter</code></td>
      <td>Tối thiểu một đích Tìm kiếm / Kho dữ liệu / Bộ đệm có khoá quyết định hoặc chốt Lua kiểm phiên bản + TTL</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. DDL PostgreSQL &amp; Role tối thiểu</span><span class="lz-v"><code>db/milestone-7-outbox.sql</code>: bảng nghiệp vụ, <code>outbox_events</code> có <code>CHECK (aggregatetype IN (...))</code>, <code>debezium_heartbeat</code>, role <code>REPLICATION</code> tối thiểu quyền (tuyệt đối không <code>SUPERUSER</code>), <code>CREATE PUBLICATION</code> tạo sẵn (bật <code>publish_via_partition_root = true</code> nếu chia phân vùng), và <code>max_slot_wal_keep_size</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Bộ JSON Kafka Connect</span><span class="lz-v"><code>connect/debezium-outbox-source.json</code> (<code>pgoutput</code>, <code>OutboxEventRouter</code>, <code>heartbeat.action.query</code>, <code>FileConfigProvider</code>) + <code>connect/es-sink.json</code> + <code>connect/s3-sink.json</code> — tuyệt đối không chứa mật khẩu trần trong Git.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Kiểm định PG 14 + Redis 8 thật</span><span class="lz-v"><code>chay/kafka-7-5-lab/03-moc-7-outbox-cdc-multisink-that.ts</code> chạy thật WAL logical decoding PostgreSQL 14 (cổng <code>20047</code>) + Redis 8.2.2 thật Pipeline/Lua (cổng <code>20048</code>) + tệp gzip thật trong <code>tmp/</code> đủ 3 chế độ <code>safe</code>, <code>unsafe</code> và <code>MUTATION</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Bằng chứng &amp; Tag Git</span><span class="lz-v"><code>docs/milestone-7-cdc-outbox.md</code> (kiến trúc, sổ tay chống phình WAL, đánh đổi 3 đích Sink) + <code>docs/milestone-7-proof.txt</code> (Lab 7 <code>4/4 ĐẠT</code> + Mốc 7 <code>6/6 ĐẠT</code>, <code>0/6 unsafe</code> và bắt <code>MUTATION</code>), gắn tag <code>milestone-7</code>.</span></div>
</div>

<p><strong>Bộ kiểm định đường ống Mốc 7 chạy thật — <code>chay/kafka-7-5-lab/03-moc-7-outbox-cdc-multisink-that.ts</code></strong> (cần <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> cùng gói <code>ioredis</code>; chạy thẳng tệp TypeScript trên Node &ge; 22.18, hoặc thêm cờ <code>--experimental-strip-types</code> trên Node 22.0–22.17):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Trích đoạn chay/kafka-7-5-lab/03-moc-7-outbox-cdc-multisink-that.ts</span>
<span class="tok-comment">// Chạy THẬT trên PostgreSQL 14.19 (wal_level=logical, slot test_decoding, cổng 20047) + Redis 8.2.2 (cổng 20048)</span>
<span class="tok-comment">// + ghi tệp gzip thật lên đĩa; mô phỏng cầu nối Kafka Connect / Debezium OutboxEventRouter / ES.</span>
<span class="tok-comment">// Hỗ trợ: MODE=safe|unsafe và MUTATION=none|M2_WRONG_KEY_UUID|M3_UUID_S3_KEY|M4_DROP_LUA_GUARD</span>
const cfg = {
  deleteAfterInsertOutbox: SAFE,
  outboxKeyByAggregateId: SAFE &amp;&amp; MUTATION !== 'M2_WRONG_KEY_UUID',
  ignoreOutboxDeleteOp: SAFE,
  esDeterministicIdAndDlq: SAFE,
  s3BatchGzipAndOffsetKey: SAFE &amp;&amp; MUTATION !== 'M3_UUID_S3_KEY',
  redisLuaGuardAndTtl: SAFE &amp;&amp; MUTATION !== 'M4_DROP_LUA_GUARD',
};
<span class="tok-comment">// 1) PG 14 thật (test_decoding): COMMIT ghi LN-701(v1), LN-701(v2), LN-702(tiền cọc lỗi) + dọn DELETE;</span>
<span class="tok-comment">//    ROLLBACK ghi LN-BAD -&gt; chứng minh 0 tin ma lọt ra pg_logical_slot_get_changes!</span>
<span class="tok-comment">// 2) Mô phỏng OutboxEventRouter lọc DELETE và chia 6 partition theo aggregateid.</span>
<span class="tok-comment">// 3) Fan-out 3 đích: ES (_id quyết định + DLQ), S3 (tệp .jsonl.gz thật + crash replay),</span>
<span class="tok-comment">//    và Redis 8.2.2 THẬT dùng Pipeline + Lua giữ v2 không bị retry cũ v1 đè + UNLINK Tombstone.</span></code></pre>

<p><em>Lưu ý kỹ thuật về script PostgreSQL 14 thật:</em> PG thật trong demo tạo slot với plugin <code>test_decoding</code> để script TypeScript đọc trực tiếp được chuỗi text từ <code>pg_logical_slot_get_changes</code>; trên production, Debezium dùng plugin nhị phân <code>pgoutput</code> gắn với <code>CREATE PUBLICATION</code>. Ngoài ra, dù script có đặt sẵn <code>max_slot_wal_keep_size=32MB</code> cho cụm PostgreSQL tạm, bản thân cầu chì WAL chưa được kiểm trong 6 tiêu chí của mốc này (đã kiểm thật ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a> và bạn có thể nối thêm ở Thử thách 2).</p>

<p>Output chạy thật của <code>node chay/kafka-7-5-lab/03-moc-7-outbox-cdc-multisink-that.ts</code> (<code>MODE=safe | MUTATION=none</code>, đo trên máy soạn <code>macOS arm64, PostgreSQL 14.19, Redis 8.2.2, Node v22.23.3</code> — thời gian/LSN trên máy bạn sẽ khác):</p>
<div class="out">[CHẠY THẬT PostgreSQL 14.19 + Redis 8.2.2 + đĩa gzip | MÔ PHỎNG cầu Kafka Connect/Debezium/ES]
=== Mốc dự án 7 (MODE=safe | MUTATION=none | PG=20047 | Redis=20048) ===
[PASS] 1. PostgreSQL 14 WAL thật: COMMIT phát Outbox, ROLLBACK=0 tin ma -&gt; walInsert=3 | rollbackLọt=0 | outboxSống=0
[PASS] 2. OutboxEventRouter: lọc DELETE &amp; gom cùng aggregateid vào 1 partition -&gt; lọtDelete=0 | rảiPartition=0
[PASS] 3. Đích Elasticsearch: khoá _id quyết định, xoá Tombstone &amp; đẩy lỗi vào DLQ -&gt; stopped=false | docs=1 | dlq=1 | lỗiTrùngMa=0
[PASS] 4. Đích S3/R2 (tệp gzip thật): gom lô chống file vụn &amp; replay 0 dòng trùng -&gt; tệp=2 | dòngĐĩa=60 | trùngReplay=0
[PASS] 5. Đích Redis 8.2.2 thật: chốt Lua chặn ghi đè cũ (v2 không bị v1 đè) -&gt; LN-701=v2(CHECKED_IN)
[PASS] 6. Đích Redis 8.2.2 thật: có TTL an toàn &amp; UNLINK sạch khoá Tombstone -&gt; ttl=300s | tombExists=0
KẾT QUẢ: 6/6 kiểm tra đường ống CDC + Outbox + Multi-Sink ĐẠT
KẾT LUẬN: ĐẠT CHUẨN MỐC 7 (PostgreSQL Outbox -&gt; WAL CDC -&gt; 3 đích ES/S3/Redis nhất quán, 0 tin ma, 0 trùng, 0 ghi đè cũ)</div>

<p>Output chạy thật của <code>MODE=unsafe node chay/kafka-7-5-lab/03-moc-7-outbox-cdc-multisink-that.ts</code> (cả 6 kiểm tra đều FAIL khi cấu hình sai):</p>
<div class="out">[CHẠY THẬT PostgreSQL 14.19 + Redis 8.2.2 + đĩa gzip | MÔ PHỎNG cầu Kafka Connect/Debezium/ES]
=== Mốc dự án 7 (MODE=unsafe | MUTATION=none | PG=20047 | Redis=20048) ===
[FAIL] 1. PostgreSQL 14 WAL thật: COMMIT phát Outbox, ROLLBACK=0 tin ma -&gt; walInsert=3 | rollbackLọt=0 | outboxSống=3
[FAIL] 2. OutboxEventRouter: lọc DELETE &amp; gom cùng aggregateid vào 1 partition -&gt; lọtDelete=0 | rảiPartition=1
[FAIL] 3. Đích Elasticsearch: khoá _id quyết định, xoá Tombstone &amp; đẩy lỗi vào DLQ -&gt; stopped=true | docs=2 | dlq=0 | lỗiTrùngMa=1
[FAIL] 4. Đích S3/R2 (tệp gzip thật): gom lô chống file vụn &amp; replay 0 dòng trùng -&gt; tệp=61 | dòngĐĩa=61 | trùngReplay=1
[FAIL] 5. Đích Redis 8.2.2 thật: chốt Lua chặn ghi đè cũ (v2 không bị v1 đè) -&gt; LN-701=v1(BOOKED)
[FAIL] 6. Đích Redis 8.2.2 thật: có TTL an toàn &amp; UNLINK sạch khoá Tombstone -&gt; ttl=-1s | tombExists=1
KẾT QUẢ: 0/6 kiểm tra đường ống CDC + Outbox + Multi-Sink ĐẠT
KẾT LUẬN: VI PHẠM CHUẨN MỐC 7 (CI chặn merge Pull Request)</div>

<p>Output chạy thật của <code>MUTATION=M2_WRONG_KEY_UUID node chay/kafka-7-5-lab/03-moc-7-outbox-cdc-multisink-that.ts</code> (chỉ tiêm đúng một lỗi — đổi key định tuyến về UUID <code>id</code> ngẫu nhiên — làm gãy ngay kiểm tra #2 với <code>rảiPartition=1</code> để CI chặn merge Pull Request):</p>
<div class="out">[CHẠY THẬT PostgreSQL 14.19 + Redis 8.2.2 + đĩa gzip | MÔ PHỎNG cầu Kafka Connect/Debezium/ES]
=== Mốc dự án 7 (MODE=safe | MUTATION=M2_WRONG_KEY_UUID | PG=20047 | Redis=20048) ===
[PASS] 1. PostgreSQL 14 WAL thật: COMMIT phát Outbox, ROLLBACK=0 tin ma -&gt; walInsert=3 | rollbackLọt=0 | outboxSống=0
[FAIL] 2. OutboxEventRouter: lọc DELETE &amp; gom cùng aggregateid vào 1 partition -&gt; lọtDelete=0 | rảiPartition=1
[PASS] 3. Đích Elasticsearch: khoá _id quyết định, xoá Tombstone &amp; đẩy lỗi vào DLQ -&gt; stopped=false | docs=1 | dlq=1 | lỗiTrùngMa=0
[PASS] 4. Đích S3/R2 (tệp gzip thật): gom lô chống file vụn &amp; replay 0 dòng trùng -&gt; tệp=2 | dòngĐĩa=60 | trùngReplay=0
[PASS] 5. Đích Redis 8.2.2 thật: chốt Lua chặn ghi đè cũ (v2 không bị v1 đè) -&gt; LN-701=v2(CHECKED_IN)
[PASS] 6. Đích Redis 8.2.2 thật: có TTL an toàn &amp; UNLINK sạch khoá Tombstone -&gt; ttl=300s | tombExists=0
KẾT QUẢ: 5/6 kiểm tra đường ống CDC + Outbox + Multi-Sink ĐẠT
KẾT LUẬN: VI PHẠM CHUẨN MỐC 7 (CI chặn merge Pull Request)</div>

<div class="callout ok">
  <p><strong>🎯 Đạt khi (tiêu chí hoàn thành Mốc dự án 7):</strong></p>
  <ul>
    <li>Tệp <code>01-khoi-dau-lab-7.mjs</code> bạn sửa đạt <code>4/4 kiểm tra ĐẠT (8.0/8.0)</code> với 0 rò rỉ PII, 0 khoá ma, 0 thực thể bị xé partition và 0 trùng lặp replay.</li>
    <li><code>03-moc-7-outbox-cdc-multisink-that.ts</code> in <code>6/6 ĐẠT</code> ở <code>safe</code>, <code>0/6</code> ở <code>unsafe</code> và bắt trúng ít nhất một chế độ đột biến (<code>MUTATION=M2_WRONG_KEY_UUID</code> hoặc <code>MUTATION=M4_DROP_LUA_GUARD</code>).</li>
    <li>Kho mã dự án của bạn có đủ <code>db/milestone-7-outbox.sql</code>, các tệp JSON Connector dùng <code>&#36;{file:...}</code> (không có mật khẩu trần), và <code>docs/milestone-7-proof.txt</code>, đã gắn tag <code>milestone-7</code>.</li>
  </ul>
</div>

<h3>6. Bẫy thực chiến, bằng chứng thực tế và góc nhìn kẻ xấu</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng "Debezium CDC đang hiện màu xanh RUNNING" nghĩa là đĩa PostgreSQL và các đích Sink đều an toàn.</strong> Có hai sát thủ thầm lặng đứng sau chữ <code>RUNNING</code> đó. Thứ nhất, nếu bảng CDC của bạn vắng ghi suốt đêm trong khi một bảng khác (như log IoT) đổ hàng gigabyte WAL mà bạn quên cấu hình <code>heartbeat.action.query</code>, PostgreSQL sẽ không bao giờ đẩy <code>confirmed_flush_lsn</code> lên — replication slot cứ ghim chặt các đoạn WAL cho tới khi đĩa đầy 100% và đánh sập luôn PostgreSQL! Luôn ghép <code>heartbeat.action.query</code> với cầu chì cứng <code>max_slot_wal_keep_size</code> và giám sát bảng <code>pg_replication_slots</code>. Thứ hai, Kafka Connect vẫn báo <code>connector.state = RUNNING</code> ngay cả khi <code>tasks[0].state = FAILED</code> — chỉ nhìn trạng thái connector sẽ bỏ lọt một đích Sink chết đứng hàng giờ liền.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng Outbox + CDC tự mang lại "exactly-once (đúng một lần)" từ đầu tới cuối rồi bỏ hết lớp chốt ở consumer/sink.</strong> Transactional Outbox bảo đảm PostgreSQL không bao giờ lệch với WAL (0 tin ma khi <code>ROLLBACK</code>), nhưng Debezium giao vào Kafka theo ngữ nghĩa <em>at-least-once (ít nhất một lần)</em> — KHÔNG phải đúng một lần! Nếu worker Debezium sập đúng khoảnh khắc đã đẩy sự kiện lên Kafka nhưng chưa kịp cập nhật <code>confirmed_flush_lsn</code>, lúc bật lại nó sẽ phát lại lô cuối. Thiếu bảng chống trùng theo header <code>id</code> ở consumer nghiệp vụ, thiếu <code>_id</code> quyết định ở Elasticsearch, thiếu tên tệp theo offset ở S3/R2 hay thiếu chốt Lua kiểm phiên bản ở Redis thì chỉ một lần khởi động lại worker bình thường cũng đủ trừ tiền cọc hai lần, nhân đôi dòng trong kho dữ liệu hoặc ghi đè dữ liệu cũ lên cache mới.</p></div>

<p><strong>Bốn tình huống "nếu… thì sao" rèn phản xạ Chương 7:</strong></p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Nếu… 1</span>
    <span class="lz-t">Một slot staging bị bỏ quên hai tuần?</span>
    <span class="lz-d">Không có <code>max_slot_wal_keep_size</code>, PostgreSQL giữ nguyên từng đoạn WAL 16 MB kể từ lúc slot ngừng đọc — làm đầy đĩa (<code>ENOSPC</code>). Có cầu chì (32 MB trong lab, vài GB theo dung lượng đĩa trên production), PostgreSQL chuyển slot bỏ quên sang <code>wal_status=lost</code> để cứu CSDL chính.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… 2</span>
    <span class="lz-t">Đội backend chạy <code>ALTER TABLE</code> đổi tên cột?</span>
    <span class="lz-d">Dùng Raw Table CDC (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>) thì đổi tên cột nội bộ làm gãy hàng loạt consumer phía sau ngay lập tức. Dùng Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>), <code>PUBLICATION</code> chỉ theo dõi bảng <code>outbox_events</code> nên việc refactor bảng nghiệp vụ phát ra đúng 0 bản ghi phá vỡ hợp đồng.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… 3</span>
    <span class="lz-t">Elasticsearch sập mất 20 phút?</span>
    <span class="lz-d">Nhờ Tìm kiếm, S3/R2 và Redis chạy trong ba consumer group Sink độc lập, kho lưu trữ S3 và bộ đệm Redis vẫn bám sát lag 0; chỉ riêng Sink Elasticsearch tích lag rồi tự đuổi kịp khi Elasticsearch hồi sinh (cách ly vùng ảnh hưởng — blast-radius isolation).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… 4</span>
    <span class="lz-t">Đêm vắng chỉ có đúng 5 lượt đặt phòng?</span>
    <span class="lz-d">Nếu S3 Sink đặt <code>flush.size=1000</code> mà chỉ dùng <code>rotate.interval.ms</code> (với <code>timestamp.extractor=Record</code>), 5 bản ghi đó vẫn nằm trong bộ nhớ nếu không có bản ghi mới tới đẩy mốc thời gian bản ghi! Muốn xả theo giờ đồng hồ khi vắng khách thì dùng <code>rotate.schedule.interval.ms=60000</code> (wall-clock) — <code>rotate.interval.ms</code> chỉ đúng theo timestamp bản ghi (hoặc khi đi kèm <code>timestamp.extractor=Wallclock</code>). Lưu ý đánh đổi đã học ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a>: xả theo giờ đồng hồ phá tính quyết định của ranh giới lô khi crash replay, nên phải khử trùng ở tầng kho dữ liệu (Iceberg / <code>MERGE</code>).</span>
  </div>
</div>

<p><strong>Bằng chứng thực tế ở hệ thống lớn (nguồn chính thống):</strong></p>
<ul>
  <li><strong>Blog kỹ thuật Cloudflare (<a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">19/07/2022</a>):</strong> vận hành Apache Kafka trên production từ năm 2014 với 14 cụm và khoảng 330 node xử lý hơn một nghìn tỉ tin nhắn giữa các dịch vụ, Cloudflare xây khung connector trên nền Kafka Connect và áp kỷ luật đúng một kiểu thông điệp Protobuf trên mỗi topic của cụm Messagebus — đúng tinh thần tách hợp đồng sự kiện công khai khỏi bảng nội bộ mà bạn vừa thực hành.</li>
  <li><strong>Blog kỹ thuật Cloudflare (<a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">24/01/2023</a>):</strong> kiểm tra sống (liveness) kiểu cũ trên Kubernetes chỉ kiểm tra còn kết nối broker khiến consumer bị kẹt vẫn báo "khoẻ"; họ chuyển sang kiểm tra tiến triển committed offset/lag để tự khởi động lại — phản chiếu trực tiếp lý do giám sát Kafka Connect phải soi từng <code>tasks[*].state</code> và lag của từng Sink chứ không chỉ nhìn tiến trình còn sống.</li>
</ul>

<div class="note-ct">
  <p><strong>Bài học thật từ chính <code>cuongthai.com</code> áp thẳng vào Lab 7:</strong></p>
  <ul>
    <li><strong>Sự cố 18/08/2026 (<code>no space left on device</code>):</strong> một lần deploy chết giữa chừng vì <code>no space left on device</code>, đĩa VPS tụt còn 1,8 GB khi build Next.js. Trên một VPS có dư địa đĩa chật như vậy, nếu chạy thêm một logical replication slot không gắn cầu chì thì đĩa sẽ đầy còn nhanh hơn nữa — vì vậy luôn cần <code>max_slot_wal_keep_size</code> + job dọn đĩa định kỳ + cảnh báo lag (xem thêm <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a>).</li>
    <li><strong>Sự cố 10/10/2026 (khoá dev/test trỏ nhầm vào Cloudflare R2 thật):</strong> lượt chạy test xả 98 tệp rác vào bucket production và gửi email thật ra ngoài. Trong kiến trúc đa Sink, một cấu hình S3/R2 Sink trỏ nhầm khoá sẽ khuếch đại sự cố đó lên toàn bộ luồng sự kiện — luôn tách bucket dev/staging, nạp bí mật qua <code>FileConfigProvider</code> và không bao giờ commit khoá thật.</li>
    <li><strong>Sự cố 19–20/08/2026 (nhiều lượt phát hành chạy chồng):</strong> 11 lần tăng phiên bản trong 4,5 giờ chứng minh xếp hàng không đồng nghĩa với chống trùng — đúng nguyên lý buộc consumer đọc Outbox phải khử trùng theo <code>id</code> và Redis Sink phải có chốt Lua so sánh phiên bản.</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>Góc nhìn kẻ xấu (hai kịch bản giả định &amp; cách phòng cụ thể):</strong></p>
  <ul>
    <li><strong>Kịch bản giả định 1 — Cổng REST 8083 mở trần + SSRF &amp; Đánh cắp mật khẩu DB:</strong> Kẻ tấn công chạm được tới cổng <code>8083</code> không xác thực có thể tạo một Sink connector độc hại gọi tới địa chỉ nội bộ (<a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">SSRF — giả mạo yêu cầu phía máy chủ</a>) hoặc gọi thẳng <code>GET /connectors/pg-outbox/config</code> để đọc mật khẩu PostgreSQL trần nằm trong <code>connect-configs</code>. <em>Cách phòng:</em> chỉ mở cổng 8083 trong mạng riêng/loopback sau reverse proxy có xác thực/mTLS, cấm để mật khẩu trần trong JSON (dùng <code>FileConfigProvider</code> gắn tệp bí mật chỉ đọc), và cấp cho tài khoản DB của Debezium đúng quyền tối thiểu <code>REPLICATION</code> + <code>SELECT</code> trên bảng outbox/heartbeat (tuyệt đối không dùng <code>SUPERUSER</code>).</li>
    <li><strong>Kịch bản giả định 2 — Bơm tên topic (Topic Injection) &amp; Khuếch đại rò rỉ dữ liệu cá nhân (PII):</strong> Nếu lỗ hổng ứng dụng để dữ liệu người dùng lọt vào cột <code>outbox_events.aggregatetype</code> trong khi broker bật mặc định <code>auto.create.topics.enable=true</code>, kẻ tấn công có thể đẻ ra hàng loạt topic rác làm cạn metadata broker; đồng thời, nhét số điện thoại/email thô vào payload outbox sẽ tự động sao chép PII sang cả Elasticsearch, kho S3/R2 khó xoá và Redis cùng một lúc! <em>Cách phòng:</em> khoá ràng buộc <code>CHECK (aggregatetype IN (...))</code> ở PostgreSQL, đặt <code>auto.create.topics.enable=false</code> trên production, không đưa PII thừa vào payload outbox, và gắn SMT <code>MaskField$Value</code> / <code>ReplaceField$Value</code> cho các đích phân tích.</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Quản trị Connector bằng GitOps (khai báo bằng mã):</strong> ở công ty không ai dùng <code>curl</code> sửa tay connector trên production. Toàn bộ JSON connector nằm trong Git kèm tham chiếu <code>&#36;{file:...}</code>, qua cửa kiểm CI (chặn mật khẩu trần, chặn sai <code>schemas.enable</code>, bắt buộc có Sink DLQ), rồi triển khai idempotent bằng <code>PUT /connectors/&lt;name&gt;/config</code> (hoặc CRD <code>KafkaConnector</code> của Strimzi trên Kubernetes — bạn sẽ học kỹ hơn ở <a href="/courses/kubernetes">/courses/kubernetes</a> và <a href="/courses/infrastructure-as-code">/courses/infrastructure-as-code</a>).</li>
  <li><strong>Giám sát đồng bộ 4 chỉ số sống còn:</strong> sổ tay trực sự cố (runbook) luôn đặt 4 bảng cạnh nhau (xem <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>): (1) dung lượng WAL bị ghim và <code>wal_status</code> trong <code>pg_replication_slots</code>, (2) trạng thái <code>tasks[*].state == FAILED</code> của Kafka Connect, (3) consumer lag tách riêng từng Sink (<code>connect-es-sink</code>, <code>connect-s3-sink</code>, <code>connect-redis-sink</code>), và (4) tốc độ tin rơi vào Sink DLQ.</li>
  <li><strong>Bảo trì bảng Outbox không phình đĩa:</strong> dịch vụ tải cao chọn một trong hai cách đã đo ở Bài 7.3: mẹo <code>INSERT+DELETE</code> kèm chỉnh <code>autovacuum</code> (xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL 14.3</a>), hoặc chia phân vùng <code>PARTITION BY RANGE</code> theo ngày + <code>DROP TABLE</code> kèm <code>publish_via_partition_root = true</code> (xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-4-phan-manh">PostgreSQL 15.4</a>) để bảng outbox không bao giờ phình tới hàng chục gigabyte.</li>
  <li><strong>Đánh chỉ mục lại không gián đoạn (Zero-downtime Reindex):</strong> Elasticsearch Sink ghi qua Index Alias để khi đổi mapping chỉ cần dựng index v2 đọc lại từ compacted topic (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>) rồi tráo alias tức thì; phần đi sâu vào CDC bằng Debezium vào Elasticsearch/OpenSearch và bố cục/phân vùng data lake trên S3/R2 sẽ có ở khoá Search &amp; Elasticsearch và Data Engineering (đang soạn).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher:</strong> <em>"Vì sao em dùng Transactional Outbox + Debezium thay vì gọi thẳng <code>kafka.send()</code> ngay sau <code>prisma.loan.create()</code>?"</em><br>
  <strong>Câu trả lời mẫu:</strong> Ghi vào PostgreSQL rồi gọi Kafka là ghi kép (dual write) — nếu app sập hoặc rớt mạng ở giữa, CSDL đã commit còn Kafka mất sự kiện (hoặc ngược lại). Ghi dòng nghiệp vụ và dòng <code>outbox_events</code> trong cùng một giao dịch PostgreSQL bảo đảm tính nguyên tử, còn Debezium đọc WAL các giao dịch đã commit nên giao dịch bị <code>ROLLBACK</code> không bao giờ phát tin ma.<br>
  <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Thế Transaction của Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>) có giải quyết được ghi nguyên tử PostgreSQL + Kafka không?"</em> &rarr; Không! Kafka transaction chỉ phủ phạm vi đọc–xử lý–ghi bên trong các topic Kafka, không làm giao dịch hai pha với PostgreSQL.<br>
  <strong>Lỗi hay gặp:</strong> Khẳng định Outbox + Debezium tự động đạt "exactly-once" mà quên giải thích replay at-least-once và consumer idempotent.</li>

  <li><strong>Junior (0–1 năm):</strong> <em>"Kafka Connect báo <code>connector: RUNNING</code>, nhưng 30 phút rồi Elasticsearch không nhận thêm lượt đặt phòng LabFlow nào. Em khoanh vùng ra sao?"</em><br>
  <strong>Câu trả lời mẫu:</strong> Bước một gọi <code>GET /connectors/&lt;name&gt;/status</code> để soi mảng <code>tasks[*].state</code> — Connector vẫn giữ <code>RUNNING</code> dù <code>task-0</code> đã <code>FAILED</code> (vd lệch <code>schemas.enable</code> hoặc lỗi mapping khi <code>errors.tolerance=none</code>). Bước hai kiểm consumer lag của nhóm <code>connect-&lt;name&gt;</code> và header trong Sink DLQ; sửa xong nguyên nhân gốc thì gọi <code>POST /connectors/&lt;name&gt;/restart?includeTasks=true&amp;onlyFailed=true</code>.<br>
  <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Vì sao tăng <code>tasks.max=12</code> trên topic 6 partition lại không giúp nhanh gấp đôi?"</em> &rarr; Sink Connector chạy như một consumer group Kafka, mỗi partition giao tối đa 1 task, nên 6 task dư chỉ ngồi chơi tốn RAM.<br>
  <strong>Lỗi hay gặp:</strong> Chỉ gọi <code>/restart</code> thiếu cờ <code>includeTasks=true</code> rồi thắc mắc mãi vì sao task lỗi không chạy lại.</li>

  <li><strong>Mid-level (1–2 năm):</strong> <em>"Cuối tuần vắng khách, bảng <code>outbox_events</code> mà Debezium theo dõi không có dòng ghi nào mới nhưng ổ đĩa PostgreSQL vẫn cứ tăng đều. Nguyên nhân là gì?"</em><br>
  <strong>Câu trả lời mẫu:</strong> Logical replication slot chỉ đẩy <code>confirmed_flush_lsn</code> lên khi Debezium nhận và xác nhận được một thay đổi thuộc publication. Nếu bảng khác (như log IoT) đổ WAL liên tục trong khi bảng outbox im ắng, Debezium không có sự kiện khớp để commit LSN mới, khiến slot ghim toàn bộ đoạn WAL ở giữa. Cách sửa là bật <code>heartbeat.action.query</code> ghi định kỳ vào bảng nhịp tim nằm chung publication, kèm cầu chì <code>max_slot_wal_keep_size</code> bảo vệ đĩa.<br>
  <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Khi <code>max_slot_wal_keep_size</code> nhảy cầu chì làm slot chuyển <code>wal_status=lost</code> thì xử lý tiếp thế nào?"</em> &rarr; PostgreSQL đã giải phóng WAL để cứu CSDL chính; ta cần tạo lại slot và chạy lại snapshot ban đầu (hoặc incremental snapshot) để đồng bộ lại.<br>
  <strong>Lỗi hay gặp:</strong> Chỉ khuyên "nâng cấp ổ đĩa" hoặc "tắt WAL" thay vì hiểu cơ chế trượt <code>confirmed_flush_lsn</code>.</li>

  <li><strong>Senior (3+ năm):</strong> <em>"Thiết kế một luồng sự kiện Kafka đổ đồng thời sang Elasticsearch, S3/R2 và Redis sao cho cả ba đích đều nhất quán khi worker sập giữa chừng hoặc tin thử lại đến lệch thứ tự?"</em><br>
  <strong>Câu trả lời mẫu:</strong> Tách mỗi đích vào một consumer group độc lập để cô lập vùng ảnh hưởng, rồi chọn cơ chế chống trùng đúng bản chất từng kho: (1) Elasticsearch dùng khoá <code>_id</code> quyết định (<code>key.ignore=false</code>), <code>behavior.on.null.values=delete</code>, gom lô <code>_bulk</code> và Sink DLQ cho lỗi mapping; (2) S3/R2 gom lô theo từng topic-partition bằng <code>flush.size</code> + <code>rotate.interval.ms</code> (xoay tệp quyết định theo timestamp bản ghi) hoặc <code>rotate.schedule.interval.ms</code> (xả theo giờ đồng hồ cho partition vắng khách, đánh đổi tính quyết định lấy độ tươi rồi khử trùng ở tầng kho), nén gzip/Parquet, đặt tên tệp quyết định theo offset từng partition (<code>topic+partition+startOffset</code>) và chỉ commit offset sau HTTP 200 để lần ghi lại quyết định sau sự cố ghi đè sạch với 0 dòng trùng; (3) Redis dùng Pipeline, bắt buộc có TTL, <code>UNLINK</code> khi gặp Tombstone và script Lua nguyên tử kiểm <code>newVersion &gt; currentVersion</code> chặn bản cũ ghi đè trạng thái mới.<br>
  <strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Kafka đã giữ thứ tự trong một partition rồi, sao Redis vẫn có thể gặp bản ghi lệch phiên bản?"</em> &rarr; Vì tin lỗi đi vòng qua retry topic/DLQ quay lại trễ, hoặc xử lý bất đồng bộ song song, hoặc di chuyển key giữa các partition.<br>
  <strong>Lỗi hay gặp:</strong> Áp một công thức consumer chung cho cả ba đích (vd bắn 1 HTTP PUT cho mỗi sự kiện lên S3, hoặc <code>HSET</code> mù không chốt phiên bản/TTL vào Redis).</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu phần sửa của bạn với <code>chay/kafka-7-5-lab/02-loi-giai-lab-7.mjs</code> — toàn bộ chỉ số lỗi ở cả bốn trạm đều trở về 0:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn chay/kafka-7-5-lab/02-loi-giai-lab-7.mjs (đã sửa đủ 4 trạm)</span>
function buildConnectConfig() {
  return {
    schemasEnable: false, errorsTolerance: 'all', dlqTopic: 'labflow.connect.sink.dlq',
    maskPii: true, tasksMax: 6, configTopicPolicy: 'compact', configTopicPartitions: 1,
    useConfigProvider: true, requireRestAuth: true,
    restartIncludeTasks: true, restartOnlyFailed: true,
  };
}

function buildDebeziumCdcConfig() {
  return {
    pluginName: 'pgoutput', publicationAutocreateMode: 'disabled',
    decimalHandlingMode: 'string', tombstonesOnDelete: true,
    heartbeatActionQuery: 'INSERT INTO debezium_heartbeat (id, updated_at) VALUES (1, now()) ON CONFLICT (id) DO UPDATE SET updated_at = EXCLUDED.updated_at',
    maxSlotWalKeepSizeMb: 32, consumerDedupeByLsn: true,
  };
}

function buildOutboxRouterConfig() {
  return {
    relayMode: 'cdc-outbox-router', keyField: 'aggregateid', expandJsonPayload: true,
    ignoreDeleteOp: true, checkAggregateTypeAllowlist: true,
    autoCreateTopicsEnable: false, publishViaPartitionRoot: true,
    consumerDedupeByEventId: true,
  };
}

function buildMultiSinkConfig() {
  return {
    es: { keyIgnore: false, nullBehavior: 'delete', batchSize: 4, errorsTolerance: 'all' },
    s3: { flushSize: 40, rotateScheduleIntervalMs: 60000, gzip: true, deterministicOffsetKey: true },
    redis: { usePipeline: true, useLuaVersionGuard: true, ttlSeconds: 300, unlinkOnTombstone: true },
  };
}</code></pre>

<p>Output chạy thật của <code>node chay/kafka-7-5-lab/02-loi-giai-lab-7.mjs</code> (đo trên máy soạn <code>macOS arm64, Node v22.23.3</code>):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 7 (LỜI GIẢI THAM KHẢO — Ticket LF-701: Connect + CDC + Outbox + Multi-Sink) ===
[PASS] 1. Kafka Connect phân tán, Converter, SMT, DLQ &amp; REST 8083 (7.1) -&gt; state=RUNNING | synced=4/4 | dlq=1 | piiLộ=0 | taskThừa=0 | mấtConfig=0 | lộSecret=0 | restTrần=0 | kẹtRestart=0
[PASS] 2. PostgreSQL CDC &amp; Debezium: Tombstone, Heartbeat &amp; Cầu chì WAL (7.2) -&gt; pgoutput=true | pubDisabled=true | decStr=true | ghostKey=0 | walGhimMB=0 | cầuChìĐĩa=1 | replayTrùng=0
[PASS] 3. Transactional Outbox + OutboxEventRouter + Bảo trì bảng (7.3) -&gt; đảoThứTự=0 | pollRỗng=0 | lọtDelete=0 | rảiPartition=0 | jsonLồng=0 | rủiRoTopic=0 | lệchRoot=0 | tiềnCọc=800000
[PASS] 4. Ba đích Sink: Elasticsearch, S3/R2 Warehouse &amp; Redis Cache (7.4) -&gt; ES(fail=false,trùng=0,ma=0,dlq=1) | S3(tệp=3,trùng=0,nén=92%,kẹt=0) | Redis(pipe=true,ghiĐèCũ=0,ma=0,thiếuTTL=0)
TỔNG KẾT: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 7 = 10.0)</div>

<p><strong>Bản thiết kế production cho kho mã Mốc dự án 7 của bạn</strong> — DDL Outbox PostgreSQL + JSON Debezium Outbox Source Connector dùng <code>FileConfigProvider</code> <em>(đoạn cấu hình dưới đây không chạy trong bài — cần cụm Docker Compose ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> và Kafka Connect ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a> trên máy bạn; hành vi logical decoding, định tuyến và ba đích Sink tương đương đã chạy thật phía trên trong <code>03-moc-7-outbox-cdc-multisink-that.ts</code>)</em>:</p>

<pre><code class="language-sql">-- db/milestone-7-outbox.sql (PostgreSQL 14+ với wal_level=logical)
CREATE TABLE outbox_events (
  id UUID PRIMARY KEY,
  aggregatetype TEXT NOT NULL CHECK (aggregatetype IN ('equipment_loan', 'room_booking')),
  aggregateid TEXT NOT NULL,
  type TEXT NOT NULL,
  payload JSONB NOT NULL,
  trace_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE debezium_heartbeat (
  id INTEGER PRIMARY KEY,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE ROLE debezium_cdc WITH LOGIN REPLICATION PASSWORD 'replace-via-secrets-manager';
GRANT USAGE ON SCHEMA public TO debezium_cdc;
GRANT SELECT ON TABLE outbox_events, debezium_heartbeat TO debezium_cdc;
GRANT INSERT, UPDATE ON TABLE debezium_heartbeat TO debezium_cdc;
CREATE PUBLICATION labflow_outbox_pub
  FOR TABLE outbox_events, debezium_heartbeat
  WITH (publish_via_partition_root = true);</code></pre>

<pre><code class="language-json">{
  "name": "labflow-pg-outbox-source",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "tasks.max": "1",
    "database.hostname": "postgres",
    "database.port": "5432",
    "database.user": "&#36;{file:/etc/kafka-connect/secrets.properties:pg_user}",
    "database.password": "&#36;{file:/etc/kafka-connect/secrets.properties:pg_pass}",
    "database.dbname": "labflow",
    "topic.prefix": "labflow-cdc",
    "plugin.name": "pgoutput",
    "slot.name": "labflow_outbox_slot",
    "publication.name": "labflow_outbox_pub",
    "publication.autocreate.mode": "disabled",
    "table.include.list": "public.outbox_events",
    "decimal.handling.mode": "string",
    "tombstones.on.delete": "false",
    "heartbeat.interval.ms": "10000",
    "heartbeat.action.query": "INSERT INTO debezium_heartbeat (id, updated_at) VALUES (1, now()) ON CONFLICT (id) DO UPDATE SET updated_at = EXCLUDED.updated_at",
    "transforms": "outbox",
    "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter",
    "transforms.outbox.route.by.field": "aggregatetype",
    "transforms.outbox.route.topic.replacement": "labflow.&#36;{routedByValue}.events",
    "transforms.outbox.table.field.event.id": "id",
    "transforms.outbox.table.field.event.key": "aggregateid",
    "transforms.outbox.table.field.event.payload": "payload",
    "transforms.outbox.table.expand.json.payload": "true",
    "transforms.outbox.table.fields.additional.placement": "type:header:eventType,trace_id:header:traceId",
    "key.converter": "org.apache.kafka.connect.storage.StringConverter",
    "value.converter": "org.apache.kafka.connect.json.JsonConverter",
    "value.converter.schemas.enable": "false"
  }
}</code></pre>

<p><strong>Hai chi tiết tinh tế trong đoạn JSON Outbox ở trên cần nắm chắc:</strong></p>
<ul>
  <li><strong>Vì sao <code>debezium_heartbeat</code> nằm trong <code>CREATE PUBLICATION</code> nhưng KHÔNG nằm trong <code>table.include.list</code> (và thay đổi trên bảng đó đi đâu):</strong> <code>pgoutput</code> của PostgreSQL chỉ phát giao dịch WAL cho các bảng có mặt trong publication, nên <code>debezium_heartbeat</code> <em>bắt buộc</em> phải nằm trong <code>labflow_outbox_pub</code> để lệnh ghi nhịp tim đi tới được Debezium. Ngược lại, bỏ <code>debezium_heartbeat</code> khỏi <code>table.include.list</code> giúp Debezium lọc bỏ dòng thô của bảng nhịp tim (không tạo topic dữ liệu thừa và không làm <code>OutboxEventRouter</code> lỗi vì thiếu cột <code>aggregatetype</code>/<code>payload</code>), trong khi <code>heartbeat.interval.ms</code> vẫn phát bản ghi nhịp tim gọn mang LSN mới vào topic <code>__debezium-heartbeat.&lt;topic.prefix&gt;</code> để Kafka Connect commit offset và đẩy <code>confirmed_flush_lsn</code> tiến lên. <em>(Lưu ý: nếu phiên bản/cấu hình Debezium của bạn yêu cầu đưa <code>public.debezium_heartbeat</code> vào <code>table.include.list</code>, hãy gắn thêm Kafka Connect predicate <code>TopicNameMatches</code> lên <code>transforms.outbox</code> để bộ định tuyến chỉ chạy trên <code>outbox_events</code> — hoặc trên PostgreSQL 14+, có thể dùng <code>SELECT pg_logical_emit_message(false, 'heartbeat', now()::varchar)</code> để đẩy WAL mà không cần tạo bảng nhịp tim.)</em></li>
  <li><strong>Vì sao <code>tombstones.on.delete</code> là <code>false</code> ở đây trong khi Trạm 2 là <code>true</code>:</strong> như đã lưu ý ở Gợi ý Bậc 2, Trạm 2 kiểm Raw Table CDC (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>) nơi lệnh <code>DELETE</code> xoá thực thể thật nên cần Tombstone; còn ở đây lệnh <code>DELETE</code> trên <code>outbox_events</code> chỉ là mẹo dọn rác <code>INSERT+DELETE</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>), nên việc xoá thực thể nghiệp vụ sẽ được phát ra bằng sự kiện miền (hoặc Tombstone chủ đích).</li>
</ul>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Chạy hết ba đột biến Mốc 7:</strong> chạy <code>03-moc-7-outbox-cdc-multisink-that.ts</code> với <code>MUTATION=M3_UUID_S3_KEY</code> và <code>MUTATION=M4_DROP_LUA_GUARD</code>, sau đó tự thêm đột biến thứ tư <code>M5_NO_ES_DLQ</code> (tắt <code>esDeterministicIdAndDlq</code>) và xem đúng kiểm tra nào chuyển <code>[FAIL]</code>.</li>
  <li><strong>Thử thách 2 — Nối thêm kiểm tra Heartbeat trên PostgreSQL thật vào Mốc 7:</strong> mở rộng <code>03-moc-7-outbox-cdc-multisink-that.ts</code> bằng một bảng ồn <code>iot_raw_logs</code> không nằm trong publication, ghi nhiều dòng để chuyển đoạn WAL trong lúc <code>outbox_events</code> im ắng, rồi đối chiếu <code>pg_replication_slots.confirmed_flush_lsn</code> chỉ trượt lên sau khi cập nhật <code>debezium_heartbeat</code>.</li>
  <li><strong>Thử thách 3 — Bảng Outbox chia phân vùng có <code>publish_via_partition_root</code>:</strong> nâng cấp bảng <code>outbox_events</code> trong DDL dự án thành <code>PARTITION BY RANGE (created_at)</code> (hai phân vùng ngày), thử <code>DROP TABLE</code> phân vùng hôm qua trong tích tắc, và xác nhận Debezium vẫn định tuyến thống nhất dưới một tên bảng gốc. <em>Gợi ý:</em> trên bảng phân vùng PostgreSQL, mọi ràng buộc <code>PRIMARY KEY</code> / <code>UNIQUE</code> bắt buộc phải chứa cột khoá phân vùng — bạn phải đổi <code>id UUID PRIMARY KEY</code> thành <code>PRIMARY KEY (id, created_at)</code>, nếu giữ nguyên sẽ báo lỗi ngay khi chạy DDL. Phía consumer vẫn chống trùng hoàn toàn theo <code>id</code> ở Kafka header chứ không dựa vào khoá chính của bảng.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs</code> và xác nhận trạng thái ban đầu <code>0/4 kiểm tra ĐẠT</code>.</li>
    <li>Chỉ sửa bốn hàm <code>TODO</code> trong <code>chay/kafka-7-5-lab/01-khoi-dau-lab-7.mjs</code> (không sửa các hàm chấm bên dưới) tới khi cả bốn trạm chuyển sang <code>4/4 kiểm tra ĐẠT</code> (<code>8.0/8.0</code>).</li>
    <li>Chạy <code>node chay/kafka-7-5-lab/03-moc-7-outbox-cdc-multisink-that.ts</code> (cần PostgreSQL 14 + Redis + <code>cong-cu/</code> từ <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>) ở cả ba chế độ: mặc định (<code>safe</code>), <code>MODE=unsafe</code> và <code>MUTATION=M2_WRONG_KEY_UUID</code>. Lưu toàn bộ kết quả vào <code>docs/milestone-7-proof.txt</code> trong kho mã dự án của bạn.</li>
    <li>Commit DDL Mốc 7, bộ JSON Connector (dùng <code>FileConfigProvider</code>, 0 mật khẩu trần) và tệp bằng chứng, gắn tag <code>milestone-7</code> rồi chuyển sang <a href="/courses/kafka/learn?lessonSlug=kafka-7-6-quiz">Bài kiểm tra 7.6</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Chương 8 (Kafka Streams)</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-khoi-dau-lab-7.mjs</code> in <code>4/4 kiểm tra ĐẠT (8.0/8.0)</code>, <code>03-moc-7-outbox-cdc-multisink-that.ts</code> in <code>6/6 ĐẠT</code> (safe), <code>0/6</code> (unsafe) và <code>5/6</code> (<code>MUTATION=M2_WRONG_KEY_UUID</code>), và kho mã của bạn có tag <code>milestone-7</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Kafka Connect Distributed Mode (Chế độ phân tán)</span><span class="v">Cụm nhiều worker lưu cấu hình, offset và trạng thái vào ba topic compacted của Kafka, tự chia lại task khi worker vào/ra.</span></div>
  <div class="kv"><span class="k">FileConfigProvider (Bộ nạp bí mật từ tệp)</span><span class="v">Cơ chế giải tham chiếu <code>&#36;{file:path:key}</code> lúc chạy để mật khẩu CSDL không bao giờ nằm trần trong <code>connect-configs</code>.</span></div>
  <div class="kv"><span class="k">Logical Decoding — <code>pgoutput</code> (Giải mã logic WAL)</span><span class="v">Cơ chế của PostgreSQL xuất luồng thay đổi đã commit từ WAL qua replication slot mà không cần quét bảng.</span></div>
  <div class="kv"><span class="k"><code>heartbeat.action.query</code> (Truy vấn nhịp tim)</span><span class="v">Lệnh ghi định kỳ vào bảng nhịp tim thuộc publication để <code>confirmed_flush_lsn</code> vẫn trượt lên khi bảng nghiệp vụ vắng khách.</span></div>
  <div class="kv"><span class="k"><code>max_slot_wal_keep_size</code> (Cầu chì giới hạn WAL)</span><span class="v">Ngưỡng trần dung lượng WAL tối đa một slot được phép ghim trước khi PostgreSQL ngắt slot (<code>wal_status=lost</code>) để cứu ổ đĩa.</span></div>
  <div class="kv"><span class="k">OutboxEventRouter SMT (Bộ định tuyến sự kiện Outbox)</span><span class="v">Biến đổi đơn tin của Debezium đưa các dòng <code>INSERT</code> từ <code>outbox_events</code> sang topic miền theo <code>aggregateid</code> và bỏ qua <code>DELETE</code> dọn bảng.</span></div>
  <div class="kv"><span class="k">Deterministic Offset Filename (Tên tệp theo offset)</span><span class="v">Quy ước đặt tên tệp S3/R2 theo từng partition (<code>topic+partition+startOffset</code>) giúp lần ghi lại quyết định sau sự cố ghi đè idempotent với 0 dòng trùng.</span></div>
  <div class="kv"><span class="k">Lua Version Guard (Chốt phiên bản bằng Lua)</span><span class="v">Script chạy nguyên tử trong Redis từ chối lượt ghi có <code>version &lt;= currentVersion</code> để tin retry cũ không đè trạng thái mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kafka Connect xoá bỏ hàng loạt "code keo dán", nhưng chạy an toàn trên production đòi hỏi <code>schemas.enable=false</code> (khi JSON không bọc schema), Sink DLQ cô lập tin hỏng, <code>connect-configs</code> chuẩn <code>compact</code>/1 partition, <code>FileConfigProvider</code> và restart kèm task lỗi.</li>
  <li>CDC đọc WAL PostgreSQL qua <code>pgoutput</code> bảo đảm 0 tin ma từ giao dịch <code>ROLLBACK</code>, nhưng bắt buộc ghép <code>heartbeat.action.query</code> với cầu chì <code>max_slot_wal_keep_size</code> để bảng vắng hoặc slot bỏ quên không làm đầy đĩa.</li>
  <li>Kết hợp Transactional Outbox với Debezium <code>OutboxEventRouter</code> tách hẳn thay đổi cấu trúc bảng nội bộ khỏi hợp đồng sự kiện công khai, đồng thời giữ đúng thứ tự từng thực thể qua key <code>aggregateid</code>.</li>
  <li>Ba đích Tìm kiếm (Elasticsearch), Kho dữ liệu (S3/R2) và Bộ đệm (Redis) phải chạy trong ba consumer group độc lập để cách ly sự cố, mỗi đích dùng chốt chống trùng đúng bản chất kho (<code>_id</code> quyết định, tên tệp theo offset, hoặc script Lua kiểm phiên bản + TTL).</li>
  <li>Kiểm định đầu-cuối trên PostgreSQL 14 WAL thật và Redis 8 thật (kèm kiểm thử đột biến) bắt ngay những lỗi cấu hình tinh vi — như đặt key bằng UUID hay quên chốt Lua — mà unit test dùng mock bỏ lọt.</li>
  <li>Hoàn tất gắn tag <code>milestone-7</code>, LabFlow đã có dòng sự kiện sạch từ PostgreSQL chảy qua Kafka ra ba kho đích — sẵn sàng bước sang xử lý luồng có trạng thái ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Chương 8</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Kafka Connect</span><span class="lc-sub">Chuẩn cấu hình chế độ phân tán, ba topic nội bộ compact, Converter, SMT, ConfigProvider và REST API cổng 8083.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Debezium Connector cho PostgreSQL</span><span class="lc-sub">Tài liệu chính thức về pgoutput, publication, REPLICA IDENTITY, tombstone, decimal.handling.mode và heartbeat.action.query.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Debezium Outbox Event Router SMT</span><span class="lc-sub">Đặc tả chính thức cách định tuyến bảng outbox_events sang topic miền, mở rộng JSON payload và gắn header.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/logicaldecoding.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — Logical Decoding</span><span class="lc-sub">Hướng dẫn chính thức về wal_level=logical, replication slot, confirmed_flush_lsn và max_slot_wal_keep_size.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mẫu kiến trúc Transactional Outbox (Microservices.io)</span><span class="lc-sub">Tài liệu ngắn gọn giải thích vì sao ghi CSDL nguyên tử kèm đọc nhật ký giao dịch triệt tiêu lỗi ghi kép.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Xử lý 1 nghìn tỉ tin nhắn với Apache Kafka</span><span class="lc-sub">Bài viết kỹ thuật thực tế về vận hành khung Kafka Connect và kỷ luật hợp đồng sự kiện ở quy mô lớn.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.6 — Chapter 7 quiz|||7.6 — Kiểm tra Chương 7",
      slug: "kafka-7-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 7 về Kafka Connect (Worker, Connector, Task, JsonConverter schemas.enable, SMT, Sink DLQ, chế độ phân tán 3 topic nội bộ compact, REST 8083 và FileConfigProvider), CDC từ PostgreSQL bằng Debezium (wal_level=logical, pgoutput, REPLICA IDENTITY, TOAST, Tombstone, heartbeat.action.query, max_slot_wal_keep_size và khử trùng source.lsn), mẫu Transactional Outbox với SMT Outbox Event Router (io.debezium.transforms.outbox.EventRouter, INSERT+DELETE, aggregateid, expand.json.payload, publish_via_partition_root và chặn Topic Injection), cùng ba đích hạ nguồn (Elasticsearch Sink, S3/R2 Sink, consumer Redis tự viết dùng Pipeline + Lua version guard + TTL) và kiểm định Mốc dự án 7.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.6 · Quiz</span>
<h2>Check whether Kafka Connect, PostgreSQL CDC, Transactional Outbox, and multi-sink fan-out from Chapter 7 truly clicked</h2>
<p class="lead">Eight real-world architecture-review, production-incident, and data-pipeline triage scenarios following the exact order of Chapter 7 (Lessons 7.1 through 7.5). Answer from memory in 12 minutes without opening your notes — every missed question pinpoints a Connect, WAL decoding, Outbox routing, or Sink safety habit to lock down before entering stateful stream processing with Kafka Streams in Chapter 8.</p>

<div class="callout ok">
  <p><strong>Target: 7/8.</strong> Two Chapter 7 reflexes separate fragile glue scripts from reliable production data pipelines: (1) a green <code>RUNNING</code> badge never proves data is moving — inspect <code>tasks[*].state</code> and committed-offset progress (in the same spirit as Cloudflare's 24/01/2023 Kubernetes consumer liveness post, where a stuck consumer still looks healthy), protect quiet PostgreSQL CDC slots with <code>heartbeat.action.query</code> + <code>max_slot_wal_keep_size</code>, lock down port 8083 with <code>FileConfigProvider</code>, and ensure <code>connect-configs</code> has 1 compacted partition; and (2) Transactional Outbox + Debezium CDC guarantees zero phantom events on <code>ROLLBACK</code> and decouples internal table migrations, yet still delivers <em>at-least-once</em> — so every downstream consumer needs its own independent consumer group and a storage-native idempotency guard.</p>
</div>

<div class="callout warn">
  <p><strong>Verification note &amp; data sources:</strong> Because the authoring machine has no local Kafka broker or Kafka Connect runtime, every connector class name, SMT class (such as <code>io.debezium.transforms.outbox.EventRouter</code> and <code>MaskField$Value</code>), and Debezium / Elasticsearch / S3 Sink property in this quiz was checked against official documentation rather than run on a live Connect cluster — always verify exact property names against the plugin version you install. Numbers cited from Chapter 7 come from three distinct sources: <strong>real PostgreSQL 14.19</strong> (Lessons 7.2, 7.3, 7.5: <code>ROLLBACK</code> = 0 events, ~1.63x WAL under <code>REPLICA IDENTITY FULL</code> on 200 wide rows, ~1.20x WAL for <code>INSERT+DELETE</code> on 1,000 small rows, <code>publish_via_partition_root</code>), <strong>real Redis 8.2.2</strong> (Lessons 7.4, 7.5: ~16.5x Pipeline speedup, atomic Lua version guard, TTL checks, tombstone <code>UNLINK</code>), and <strong>Node.js simulations</strong> (Lessons 7.1–7.5, not a live broker or S3/Elasticsearch cluster: Connect lag/DLQ walkthroughs, Outbox key-scattering / 2,400 idle <code>SELECT</code> illustrations, Elasticsearch Sink scenarios, and S3 batch/gzip figures such as 41,244 B compressed to 3,623 B in a simulated 40-record batch).</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>Kafka Connect Distributed Mode &amp; security (<a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a>):</strong> Distinguish Worker, Connector, and Task; keep Sink <code>tasks.max &le; partitions</code>, set <code>value.converter.schemas.enable=false</code> for plain JSON, and pair <code>errors.tolerance=all</code> with a Sink DLQ. Ensure all 3 internal topics use <code>cleanup.policy=compact</code> (with 1 partition for <code>connect-configs</code>), recover failed tasks with <code>restart?includeTasks=true&amp;onlyFailed=true</code>, and lock port 8083 with auth + <code>FileConfigProvider</code> (<code>&#36;{file:...}</code>) to prevent credential leaks and <strong>SSRF</strong> (<em>Server-Side Request Forgery</em> — forcing a server to call internal endpoints).</li>
  <li><strong>PostgreSQL Logical Decoding &amp; Debezium envelope (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>):</strong> Explain how <code>wal_level=logical</code>, built-in <code>pgoutput</code>, and logical replication slots emit 0 events on <code>ROLLBACK</code>. Know why <code>REPLICA IDENTITY DEFAULT</code> yields <code>before: null</code> and placeholder values for unchanged <strong>TOAST</strong> columns (<em>The Oversized-Attribute Storage Technique</em> — PostgreSQL's out-of-line storage for large fields like wide <code>TEXT</code>), when to enable <code>REPLICA IDENTITY FULL</code> selectively, and why compacted raw CDC topics need <code>tombstones.on.delete=true</code>.</li>
  <li><strong>Protecting PostgreSQL CDC slots in production (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>):</strong> Understand how a quiet monitored database can stall <code>confirmed_flush_lsn</code> (<em>Log Sequence Number</em> — the byte offset marking WAL position) while heavy WAL runs elsewhere on the cluster. Pair <code>heartbeat.interval.ms</code> with <code>heartbeat.action.query</code> plus the <code>max_slot_wal_keep_size</code> disk circuit-breaker, run a least-privilege <code>REPLICATION</code> role with <code>publication.autocreate.mode=disabled</code>, and deduplicate at-least-once replays via <code>source.lsn</code>.</li>
  <li><strong>Transactional Outbox + Outbox Event Router (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>):</strong> Write business state and <code>outbox_events</code> in one transaction and publish only <code>outbox_events</code> via the Outbox Event Router SMT (<code>transforms.outbox.type=io.debezium.transforms.outbox.EventRouter</code>) to insulate internal schema migrations. Always set <code>table.field.event.key=aggregateid</code> (never event UUID <code>id</code>) and <code>table.expand.json.payload=true</code>, block <strong>Topic Injection</strong> (injecting untrusted routing values to create/target arbitrary topics) with a SQL <code>CHECK</code> allowlist + <code>auto.create.topics.enable=false</code>, and keep consumer dedupe by Kafka header <code>id</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</li>
  <li><strong>Keeping the Outbox table lean on PostgreSQL (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>):</strong> Know that <code>INSERT + DELETE</code> in one transaction still logs both to WAL (leaving 0 live rows) while the Outbox Event Router ignores <code>DELETE</code>/<code>UPDATE</code> and a dedicated outbox connector sets <code>tombstones.on.delete=false</code>. For daily <code>PARTITION BY RANGE (created_at)</code> + <code>DROP TABLE</code>, always enable <code>WITH (publish_via_partition_root = true)</code> on the publication.</li>
  <li><strong>Multi-sink fan-out &amp; end-to-end verification (<a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a> · <a href="/courses/kafka/learn?lessonSlug=kafka-7-5-lab">Lab 7.5</a>):</strong> Isolate Elasticsearch Sink, S3/R2 Sink, and a custom Redis cache consumer into separate consumer groups. Configure Elasticsearch with <code>key.ignore=false</code> + <code>behavior.on.null.values=delete</code> + Sink DLQ, S3/R2 with <code>flush.size</code> + <code>rotate.interval.ms</code> (record-timestamp partitioning) + deterministic offset filenames committed after HTTP 200, and Redis with <code>UNLINK</code> or Pipeline + TTL + atomic Lua guard (<code>newVer &gt; curVer</code>) verified on real PG14 WAL + real Redis with mutation checks.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Two Chapter 7 illusions that look green on dashboards and fail in production.</strong> First, trusting a green <code>RUNNING</code> badge: a quiet monitored database with <code>heartbeat.interval.ms</code> alone (missing <code>heartbeat.action.query</code>) and unbounded <code>max_slot_wal_keep_size=-1</code> can pin WAL segments until disk fills up, while a Connect <code>Connector</code> stays <code>RUNNING</code> even after <code>tasks[0]</code> flips to <code>FAILED</code> (and a plain <code>POST .../restart</code> without <code>includeTasks=true</code> leaves the failed task broken). Second, assuming "Transactional Outbox + CDC = end-to-end exactly-once" and dropping downstream guards — Debezium still delivers at-least-once on crash replay, keying outbox events by event UUID shatters per-entity ordering, and Elasticsearch (<code>key.ignore=true</code>), S3 (non-deterministic filenames or wall-clock rotation), or a custom Redis consumer (plain <code>HSET</code> without Lua version guard or TTL) immediately create ghost docs, duplicate objects, or stale-state regressions.</p>
</div>

<h3>Chapter 7 recap map</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 7.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Kafka Connect: Sources &amp; Sinks</a></span>
    <span class="lz-d">Worker / Connector / Task roles, <code>tasks.max &le; P</code>, <code>schemas.enable=false</code>, stateless SMTs &amp; Sink DLQ, 3 compacted internal topics (<code>connect-configs</code> 1P), REST 8083 auth + <code>FileConfigProvider</code>, and <code>restart?includeTasks=true&amp;onlyFailed=true</code> (Q1–Q2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 7.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">PostgreSQL CDC with Debezium</a></span>
    <span class="lz-d"><code>wal_level=logical</code>, <code>pgoutput</code>, <code>ROLLBACK</code> = 0 events, <code>REPLICA IDENTITY DEFAULT</code> vs <code>FULL</code> &amp; TOAST, Tombstones, <code>heartbeat.action.query</code> + <code>max_slot_wal_keep_size</code>, least-privilege role, and <code>source.lsn</code> dedupe (Q3–Q4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 7.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Transactional Outbox with CDC</a></span>
    <span class="lz-d">Decoupling schema migrations, Outbox Event Router SMT (<code>io.debezium.transforms.outbox.EventRouter</code>: <code>aggregateid</code> key, <code>expand.json.payload</code>, Topic Injection defense, header <code>id</code> dedupe), <code>INSERT+DELETE</code> vs daily <code>RANGE</code> partitions + <code>publish_via_partition_root=true</code> (Q5–Q6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 7.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Sinks: Search, Warehouse &amp; Cache</a></span>
    <span class="lz-d">Independent consumer groups, Elasticsearch Sink (<code>key.ignore=false</code>, <code>null=delete</code>, <code>_bulk</code>, DLQ, Alias), S3/R2 Sink (<code>flush.size</code> + <code>rotate.interval.ms</code> with record timestamps, gzip, offset filenames), and custom Redis consumer (<code>UNLINK</code> vs Pipeline + TTL + Lua version guard) (Q7–Q8).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 7.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-7-5-lab">Lab 7 &amp; Milestone 7</a></span>
    <span class="lz-d">Four-station data-pipeline audit + real PostgreSQL 14 WAL &amp; Redis 8 end-to-end Milestone 7 verification with <code>M2_WRONG_KEY_UUID</code> mutation checks before moving into Kafka Streams in <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a> (Q8).</span>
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
      <td>You can run Kafka Connect safely in Distributed Mode, capture PostgreSQL changes via WAL or Transactional Outbox without filling disks or leaking internal schemas, and fan out idempotently to Search, Data Lake, and Cache consumers.</td>
      <td>Move straight to <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1 — Kafka Streams Basics</a>.</td>
    </tr>
    <tr>
      <td><strong>5–6 / 8</strong></td>
      <td>Your core CDC and Outbox mental model is solid, but one or two sharp production traps (<code>connect-configs</code> 1P / <code>includeTasks=true</code>, <code>heartbeat.action.query</code>, <code>publish_via_partition_root=true</code>, or S3 deterministic rotation / Redis Lua guards) need tightening.</td>
      <td>Read the explanation for every missed question carefully, revisit the matching Chapter 7 lesson above, and retake once.</td>
    </tr>
    <tr>
      <td><strong>0–4 / 8</strong></td>
      <td>Key data-integration invariants (Connect Distributed Mode, PostgreSQL WAL slots, Outbox routing, or Sink idempotency) have not clicked yet — Chapter 8 (Kafka Streams) and Chapter 11 (the Outbox + Debezium capstone) build directly on them.</td>
      <td>Re-run the 4-station starter and real PostgreSQL 14 + Redis 8 Milestone 7 verification in <a href="/courses/kafka/learn?lessonSlug=kafka-7-5-lab">Lab 7</a> and review Lessons 7.1–7.4 before starting Chapter 8.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Kafka Connect</span><span class="lc-sub">Authoritative reference for Distributed Mode internal topics, Converters, SMTs, Dead Letter Queue settings, ConfigProvider, and the Connect REST API.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Debezium Connector for PostgreSQL — Reference</span><span class="lc-sub">Complete guide to pgoutput logical decoding, REPLICA IDENTITY, snapshot modes, Tombstones, heartbeat.action.query, and decimal.handling.mode.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html" target="_blank" rel="noopener">
  <span class="lc-ico">📮</span>
  <span class="lc-body"><span class="lc-title">Debezium Outbox Event Router SMT</span><span class="lc-sub">Official specification for io.debezium.transforms.outbox.EventRouter, table.field.event.key, table.expand.json.payload, headers, and DELETE/UPDATE handling.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/logicaldecoding.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — Logical Decoding &amp; Replication Slots</span><span class="lc-sub">Official PostgreSQL manual covering wal_level=logical, pg_replication_slots, confirmed_flush_lsn, and max_slot_wal_keep_size.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">Architectural overview of atomic database state updates paired with reliable asynchronous event publication via Transaction Log Tailing.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (19/07/2022) — Using Apache Kafka to Process 1 Trillion Messages</span><span class="lc-sub">Real-world production scale story covering 14 Kafka clusters, Kafka Connect frameworks, and strict per-topic schema contracts.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.6 · Kiểm tra</span>
<h2>Kiểm tra xem Kafka Connect, CDC từ PostgreSQL, mẫu Outbox và chia nhánh nhiều đích ở Chương 7 đã thực sự ngấm chưa</h2>
<p class="lead">Tám câu hỏi tình huống duyệt kiến trúc, ứng phó sự cố production (môi trường thật) và chẩn đoán đường ống dữ liệu bám sát đúng thứ tự các bài Chương 7 (Bài 7.1 đến Bài 7.5). Hãy tự làm bằng trí nhớ trong 12 phút mà không mở lại ghi chú — mỗi câu làm sai sẽ chỉ đúng một thói quen về Connect, giải mã WAL, định tuyến Outbox hay chốt chống trùng ở đích cần gia cố trước khi bước sang xử lý luồng có trạng thái với Kafka Streams ở Chương 8.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: 7/8 câu.</strong> Hai phản xạ Chương 7 phân biệt script keo dán dễ gãy với đường ống dữ liệu chạy vững trên production: (1) nhãn <code>RUNNING</code> màu xanh chưa bao giờ chứng minh dữ liệu đang chảy — phải theo dõi tới từng <code>tasks[*].state</code> và tiến độ committed offset (cùng tinh thần với bài viết Cloudflare 24/01/2023 về consumer Kafka trên Kubernetes: consumer kẹt vẫn báo "khoẻ" nếu chỉ kiểm kết nối), bảo vệ slot PostgreSQL im ắng bằng <code>heartbeat.action.query</code> + cầu chì <code>max_slot_wal_keep_size</code>, khoá cổng 8083 bằng <code>FileConfigProvider</code>, và bảo đảm <code>connect-configs</code> đúng 1 partition nén (<code>compact</code>); và (2) Transactional Outbox + Debezium CDC bảo đảm 0 tin ma khi <code>ROLLBACK</code> và tách rời migration bảng nội bộ, nhưng vẫn giao theo ngữ nghĩa <em>at-least-once</em> (ít nhất một lần) — nên mỗi consumer hạ nguồn cần một consumer group độc lập và chốt chống trùng đúng bản chất kho đích.</p>
</div>

<div class="callout warn">
  <p><strong>Lưu ý kiểm chứng &amp; nguồn số liệu:</strong> Do máy soạn không cài sẵn Kafka broker hay cụm Kafka Connect cục bộ, toàn bộ tên lớp connector, lớp SMT (như <code>io.debezium.transforms.outbox.EventRouter</code>, <code>MaskField$Value</code>) và tham số Debezium / Elasticsearch / S3 Sink trong bài kiểm tra này được đối chiếu theo tài liệu chính thức chứ chưa chạy trên Kafka Connect thật — khi triển khai hãy đối chiếu lại với đúng phiên bản plugin bạn cài. Các con số nhắc từ Chương 7 đến từ ba nguồn khác nhau: <strong>đo thật trên PostgreSQL 14.19</strong> (Bài 7.2, 7.3, 7.5: <code>ROLLBACK</code> = 0 sự kiện, WAL phình ~1,63 lần với <code>REPLICA IDENTITY FULL</code> trên 200 dòng rộng, WAL ~1,20 lần cho <code>INSERT+DELETE</code> trên 1.000 dòng nhỏ, <code>publish_via_partition_root</code>), <strong>đo thật trên Redis 8.2.2</strong> (Bài 7.4, 7.5: Pipeline nhanh hơn ~16,5 lần, chốt Lua kiểm phiên bản, kiểm TTL, <code>UNLINK</code> khi gặp tombstone), và <strong>mô phỏng Node.js</strong> (Bài 7.1–7.5, không phải broker Kafka hay cụm S3/Elasticsearch thật: các kịch bản lag/DLQ của Connect, minh hoạ rải key Outbox / 2.400 truy vấn <code>SELECT</code> rỗng, kịch bản Elasticsearch Sink, và số liệu gom lô/nén gzip S3 như 41.244 B xuống 3.623 B trong lô 40 bản ghi mô phỏng).</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>Kafka Connect chế độ phân tán &amp; bảo mật (<a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a>):</strong> Phân biệt Worker, Connector và Task; giữ Sink <code>tasks.max &le; số partition</code>, đặt <code>value.converter.schemas.enable=false</code> cho JSON thuần, và ghép <code>errors.tolerance=all</code> với Sink DLQ. Bảo đảm cả 3 topic nội bộ dùng <code>cleanup.policy=compact</code> (riêng <code>connect-configs</code> đúng 1 partition), khôi phục Task lỗi bằng <code>restart?includeTasks=true&amp;onlyFailed=true</code>, và khoá cổng 8083 có xác thực + <code>FileConfigProvider</code> (<code>&#36;{file:...}</code>) để chống lộ mật khẩu và <strong>SSRF</strong> (<em>Server-Side Request Forgery</em> — giả mạo yêu cầu phía máy chủ, buộc server gọi tới địa chỉ nội bộ).</li>
  <li><strong>Giải mã logic WAL PostgreSQL &amp; phong bì Debezium (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>):</strong> Giải thích được vì sao <code>wal_level=logical</code>, plugin có sẵn <code>pgoutput</code> và logical replication slot phát đúng 0 sự kiện khi <code>ROLLBACK</code>. Nắm vì sao <code>REPLICA IDENTITY DEFAULT</code> gây <code>before: null</code> và chuỗi giữ chỗ cho cột <strong>TOAST</strong> không đổi (<em>The Oversized-Attribute Storage Technique</em> — cơ chế PostgreSQL tách dữ liệu cột lớn như <code>TEXT</code> dài ra bảng phụ), khi nào nên bật chọn lọc <code>REPLICA IDENTITY FULL</code>, và vì sao topic CDC thô có compaction cần <code>tombstones.on.delete=true</code>.</li>
  <li><strong>Bảo vệ slot CDC PostgreSQL trên production (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>):</strong> Hiểu vì sao một database được theo dõi rơi vào im lặng có thể làm đứng <code>confirmed_flush_lsn</code> (<em>Log Sequence Number</em> — mốc vị trí byte tăng dần trong nhật ký WAL) trong khi database/bảng khác trong cụm sinh WAL dày đặc. Biết ghép <code>heartbeat.interval.ms</code> với <code>heartbeat.action.query</code> cùng cầu chì đĩa <code>max_slot_wal_keep_size</code>, chạy bằng role <code>REPLICATION</code> tối thiểu quyền kèm <code>publication.autocreate.mode=disabled</code>, và khử trùng phát lại at-least-once theo <code>source.lsn</code>.</li>
  <li><strong>Mẫu Transactional Outbox + Outbox Event Router (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>):</strong> Ghi trạng thái nghiệp vụ và <code>outbox_events</code> trong cùng một giao dịch rồi chỉ xuất bản <code>outbox_events</code> qua SMT Outbox Event Router (<code>transforms.outbox.type=io.debezium.transforms.outbox.EventRouter</code>) để cách ly migration bảng nội bộ. Luôn đặt <code>table.field.event.key=aggregateid</code> (không dùng UUID sự kiện <code>id</code>) cùng <code>table.expand.json.payload=true</code>, chặn <strong>Topic Injection</strong> (bơm giá trị định tuyến lạ để ép tạo/ghi nhầm topic) bằng ràng buộc <code>CHECK</code> + <code>auto.create.topics.enable=false</code>, và giữ consumer khử trùng theo Kafka header <code>id</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</li>
  <li><strong>Giữ bảng Outbox gọn nhẹ trên PostgreSQL (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>):</strong> Hiểu rằng <code>INSERT + DELETE</code> trong cùng giao dịch vẫn ghi đủ cả hai vào WAL (giữ 0 dòng sống), trong khi SMT Outbox Event Router tự bỏ qua <code>DELETE</code>/<code>UPDATE</code> và connector chuyên outbox nên đặt <code>tombstones.on.delete=false</code>. Khi chia phân vùng ngày <code>PARTITION BY RANGE (created_at)</code> + <code>DROP TABLE</code>, luôn bật <code>WITH (publish_via_partition_root = true)</code> ở publication.</li>
  <li><strong>Chia nhánh nhiều đích &amp; kiểm định đầu-cuối (<a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a> · <a href="/courses/kafka/learn?lessonSlug=kafka-7-5-lab">Lab 7.5</a>):</strong> Tách Elasticsearch Sink, S3/R2 Sink và consumer Redis tự viết thành 3 consumer group độc lập. Cấu hình Elasticsearch với <code>key.ignore=false</code> + <code>behavior.on.null.values=delete</code> + Sink DLQ, S3/R2 với <code>flush.size</code> + <code>rotate.interval.ms</code> (chia theo timestamp bản ghi) + tên tệp xác định theo offset commit sau HTTP 200, và Redis với <code>UNLINK</code> hoặc Pipeline + TTL + chốt Lua nguyên tử (<code>newVer &gt; curVer</code>) đã kiểm định trên PG14 WAL + Redis thật kèm kiểm thử đột biến.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Hai ảo giác Chương 7 trông xanh mướt trên bảng giám sát nhưng gây sự cố nặng trên production.</strong> Thứ nhất, tin tuyệt đối vào nhãn <code>RUNNING</code> màu xanh: khi database đang kết nối bị im lặng, chỉ đặt <code>heartbeat.interval.ms</code> (thiếu <code>heartbeat.action.query</code>) kèm cầu chì bỏ ngỏ <code>max_slot_wal_keep_size=-1</code> có thể khiến WAL bị ghim tới khi đầy đĩa, trong khi một Connect <code>Connector</code> vẫn báo <code>RUNNING</code> ngay cả lúc <code>tasks[0]</code> đã chuyển sang <code>FAILED</code> (và gọi <code>POST .../restart</code> thiếu <code>includeTasks=true</code> vẫn để nguyên Task chết). Thứ hai, tưởng "Transactional Outbox + CDC = exactly-once từ đầu tới cuối" rồi bỏ hết chốt bảo vệ ở đích — Debezium vẫn giao at-least-once khi phát lại sau sự cố, đặt nhầm key outbox bằng UUID sự kiện làm vỡ thứ tự từng thực thể, còn Elasticsearch (<code>key.ignore=true</code>), S3 (tên tệp không xác định hoặc xoay tệp theo giờ tường) hay consumer Redis tự viết (<code>HSET</code> trần thiếu chốt Lua kiểm phiên bản và thiếu TTL) sẽ lập tức sinh tài liệu ma, tệp trùng hoặc ghi đè ngược dữ liệu cũ.</p>
</div>

<h3>Ôn nhanh mạch Chương 7</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 7.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Kafka Connect: nguồn và đích</a></span>
    <span class="lz-d">Vai trò Worker / Connector / Task, <code>tasks.max &le; P</code>, <code>schemas.enable=false</code>, SMT không trạng thái &amp; Sink DLQ, 3 topic nội bộ <code>compact</code> (<code>connect-configs</code> 1P), bảo mật REST 8083 + <code>FileConfigProvider</code> và <code>restart?includeTasks=true&amp;onlyFailed=true</code> (Câu 1–2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 7.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">CDC từ PostgreSQL bằng Debezium</a></span>
    <span class="lz-d"><code>wal_level=logical</code>, <code>pgoutput</code>, <code>ROLLBACK</code> = 0 sự kiện, <code>REPLICA IDENTITY DEFAULT</code> vs <code>FULL</code> &amp; TOAST, Tombstone, <code>heartbeat.action.query</code> + <code>max_slot_wal_keep_size</code>, role tối thiểu quyền và khử trùng <code>source.lsn</code> (Câu 3–4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 7.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Mẫu outbox với CDC</a></span>
    <span class="lz-d">Tách rời migration bảng nội bộ, SMT Outbox Event Router (<code>io.debezium.transforms.outbox.EventRouter</code>: key <code>aggregateid</code>, <code>expand.json.payload</code>, chặn Topic Injection, chống trùng header <code>id</code>), <code>INSERT+DELETE</code> vs phân vùng <code>RANGE</code> theo ngày + <code>publish_via_partition_root=true</code> (Câu 5–6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 7.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Đích: tìm kiếm, kho dữ liệu, cache</a></span>
    <span class="lz-d">Tách consumer group độc lập, Elasticsearch Sink (<code>key.ignore=false</code>, <code>null=delete</code>, <code>_bulk</code>, DLQ, Alias), S3/R2 Sink (<code>flush.size</code> + <code>rotate.interval.ms</code> theo timestamp bản ghi, gzip, tên tệp theo offset) và consumer Redis tự viết (<code>UNLINK</code> vs Pipeline + TTL + chốt Lua kiểm phiên bản) (Câu 7–8).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 7.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-7-5-lab">Lab 7 &amp; Mốc dự án 7</a></span>
    <span class="lz-d">Kiểm toán đường ống 4 trạm + kiểm định Mốc 7 chạy thật trên PostgreSQL 14 WAL &amp; Redis 8 kèm kiểm thử đột biến <code>M2_WRONG_KEY_UUID</code> trước khi bước sang Kafka Streams ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a> (Câu 8).</span>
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
      <td>Bạn đã đủ vững để vận hành Kafka Connect ở chế độ phân tán, kéo thay đổi PostgreSQL bằng WAL hoặc Transactional Outbox mà không làm đầy đĩa hay lộ bảng nội bộ, và chia nhánh chống trùng sạch ra ba kho Tìm kiếm, Kho dữ liệu và Bộ đệm.</td>
      <td>Chuyển thẳng sang <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1 — Kafka Streams cơ bản</a>.</td>
    </tr>
    <tr>
      <td><strong>5–6 / 8</strong></td>
      <td>Nắm được tư duy cốt lõi về CDC và Outbox, nhưng còn một hai bẫy vận hành sắc (<code>connect-configs</code> 1P / <code>includeTasks=true</code>, <code>heartbeat.action.query</code>, <code>publish_via_partition_root=true</code>, hay xoay tệp S3 xác định / chốt Lua Redis) cần chốt chặt lại.</td>
      <td>Đọc kỹ phần giải thích của từng câu làm sai, mở lại đúng bài Chương 7 tương ứng phía trên rồi làm lại một lượt.</td>
    </tr>
    <tr>
      <td><strong>0–4 / 8</strong></td>
      <td>Các bất biến tầng tích hợp dữ liệu (Connect phân tán, slot WAL PostgreSQL, định tuyến Outbox hay chống trùng ở đích) chưa liền mạch — Chương 8 (Kafka Streams) và Chương 11 (dự án cuối khoá Outbox + Debezium) xây trực tiếp lên chúng.</td>
      <td>Chạy lại mã khởi đầu 4 trạm và bộ kiểm định Mốc 7 chạy thật trên PostgreSQL 14 + Redis 8 ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-5-lab">Lab 7</a>, ôn kỹ Bài 7.1–7.4 trước khi sang Chương 8.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Kafka Connect</span><span class="lc-sub">Nguồn gốc về 3 topic nội bộ chế độ phân tán, Converter, SMT, cấu hình Sink Dead Letter Queue, ConfigProvider và REST API của Connect.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tham chiếu Debezium Connector cho PostgreSQL</span><span class="lc-sub">Hướng dẫn đầy đủ về giải mã logic pgoutput, REPLICA IDENTITY, chế độ snapshot, Tombstone, heartbeat.action.query và decimal.handling.mode.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html" target="_blank" rel="noopener">
  <span class="lc-ico">📮</span>
  <span class="lc-body"><span class="lc-title">Debezium Outbox Event Router SMT</span><span class="lc-sub">Đặc tả chính thức về io.debezium.transforms.outbox.EventRouter, table.field.event.key, table.expand.json.payload, header và cách xử lý lệnh DELETE/UPDATE.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/logicaldecoding.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL — Logical Decoding &amp; Replication Slots</span><span class="lc-sub">Tài liệu gốc về wal_level=logical, bảng giám sát pg_replication_slots, confirmed_flush_lsn và cầu chì max_slot_wal_keep_size.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu kiến trúc Transactional Outbox</span><span class="lc-sub">Tổng quan kiến trúc kết hợp cập nhật trạng thái CSDL nguyên tử với phát sự kiện bất đồng bộ đáng tin cậy qua đọc đuôi nhật ký giao dịch.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (19/07/2022) — Dùng Apache Kafka xử lý 1 nghìn tỉ tin nhắn</span><span class="lc-sub">Câu chuyện thực tế ở quy mô lớn về 14 cụm Kafka, khung connector dựa trên Kafka Connect và kỷ luật hợp đồng schema chặt theo từng topic.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "LabFlow deploys a Kafka Connect Sink Connector reading plain UTF-8 JSON (no embedded schema envelope) from labflow.bookings (6 partitions) and hits two issues: (1) Task 0 fails on the first record because value.converter.schemas.enable stays true, and flipping errors.tolerance=all without a DLQ silently drops bad records; (2) raw PII fields (studentPhone, studentEmail) leak to the sink while tasks.max=8 leaves 2 tasks permanently idle. Which fix solves BOTH issues?|||LabFlow triển khai một Kafka Connect Sink Connector đọc JSON UTF-8 thuần (không có vỏ schema lồng kèm) từ labflow.bookings (6 partition) và gặp hai vấn đề: (1) Task 0 chết ngay bản ghi đầu do value.converter.schemas.enable vẫn là true, còn bật errors.tolerance=all mà thiếu DLQ làm bản ghi lỗi biến mất âm thầm; (2) trường PII thô (studentPhone, studentEmail) lọt thẳng sang đích trong khi tasks.max=8 khiến 2 Task ngồi chơi vĩnh viễn. Cách sửa nào giải quyết ĐỦ CẢ HAI vấn đề?",
            "options": [
              "(1) Keep value.converter.schemas.enable=true with RegexRouter to synthesize schemas, and keep errors.tolerance=all since Connect auto-creates a default DLQ; (2) redact PII with MaskField$Value and keep tasks.max=8 so Connect splits 6 partitions across 8 tasks|||(1) Giữ value.converter.schemas.enable=true kèm RegexRouter để tự sinh schema, giữ errors.tolerance=all vì Connect tự tạo DLQ mặc định; (2) che PII bằng MaskField$Value và giữ tasks.max=8 để Connect chẻ 6 partition cho 8 Task",
              "(1) Set value.converter.schemas.enable=false and revert to errors.tolerance=none so malformed records pause the pipeline safely without a DLQ; (2) write a stateful SMT joining student profiles across two topics to mask PII and cap tasks.max <= 6|||(1) Đặt value.converter.schemas.enable=false và quay về errors.tolerance=none để tin lỗi dừng an toàn đường ống không cần DLQ; (2) viết SMT có trạng thái join hồ sơ sinh viên từ hai topic để che PII và chặn tasks.max <= 6",
              "(1) Set value.converter.schemas.enable=false and pair errors.tolerance=all with errors.deadletterqueue.topic.name + context headers; (2) redact PII with the stateless MaskField$Value SMT and cap tasks.max <= 6 to match the 6 partitions|||(1) Đặt value.converter.schemas.enable=false và ghép errors.tolerance=all với errors.deadletterqueue.topic.name kèm context headers; (2) che PII bằng SMT không trạng thái MaskField$Value và chặn tasks.max <= 6 khớp 6 partition",
              "(1) Set value.converter.schemas.enable=false and pair errors.tolerance=all with a Sink DLQ; (2) redact PII via MaskField$Value, cap tasks.max <= 6, and store the Sink Connector's consumer offsets in connect-offsets instead of __consumer_offsets|||(1) Đặt value.converter.schemas.enable=false và ghép errors.tolerance=all với Sink DLQ; (2) che PII bằng MaskField$Value, chặn tasks.max <= 6 và lưu consumer offset của Sink Connector trong connect-offsets thay vì __consumer_offsets"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) JsonConverter defaults to schemas.enable=true, expecting {schema, payload} wrappers; reading plain UTF-8 JSON requires value.converter.schemas.enable=false (RegexRouter only renames topics and never generates schemas — so A is wrong). Setting errors.tolerance=all without errors.deadletterqueue.topic.name silently drops bad records (Connect never auto-creates a default DLQ), while errors.tolerance=none halts the Task on the first poison record (so B is wrong). Always pair errors.tolerance=all with a Sink DLQ topic and context headers. (2) SMTs like MaskField$Value are strictly stateless per-record transforms — stateful multi-topic joins belong in Kafka Streams (Lesson 8.1). Because a Sink Connector runs a Kafka consumer group (connect-<name>) whose offsets live in __consumer_offsets (NOT connect-offsets, which stores Source Connector offsets — so D is wrong), tasks.max=8 on 6 partitions leaves 2 idle tasks; cap tasks.max <= 6.|||C đúng: (1) JsonConverter mặc định schemas.enable=true nên đòi vỏ {schema, payload}; đọc JSON UTF-8 thuần bắt buộc đặt value.converter.schemas.enable=false (RegexRouter chỉ đổi tên topic chứ không tự sinh schema — nên A sai). Đặt errors.tolerance=all mà thiếu errors.deadletterqueue.topic.name sẽ âm thầm vứt bỏ bản ghi lỗi (Connect không tự tạo DLQ mặc định), còn errors.tolerance=none làm Task chết cứng ngay ở tin độc đầu tiên (nên B sai). Luôn ghép errors.tolerance=all với topic Sink DLQ kèm context headers. (2) SMT như MaskField$Value chỉ biến đổi không trạng thái trên từng bản ghi — phép join có trạng thái thuộc về Kafka Streams (Bài 8.1). Vì Sink Connector chạy trên một Kafka consumer group (connect-<tên>) lưu offset trong __consumer_offsets (KHÔNG phải connect-offsets vốn của Source Connector — nên D sai), đặt tasks.max=8 trên 6 partition sẽ thừa 2 Task ngồi chơi; hãy chặn tasks.max <= 6."
          },
          {
            "question": "A production incident hits LabFlow's 3-worker Distributed Kafka Connect cluster (apache/kafka:4.4.0): (a) after a restart on day 10, connector definitions vanished because connect-configs had been created with broker defaults (or a faulty script) using cleanup.policy=delete (7-day retention) and 3 partitions, while unauthenticated port 8083 stored plaintext DB passwords inside connect-configs (exposing secrets and SSRF risk); (b) GET /connectors/labflow-pg-source/status shows connector.state=RUNNING while tasks[0].state=FAILED, and calling POST /connectors/labflow-pg-source/restart left Task 0 FAILED. What is the complete fix?|||Một sự cố production xảy ra trên cụm Kafka Connect phân tán 3 worker của LabFlow (apache/kafka:4.4.0): (a) sau lần khởi động lại ngày thứ 10, cấu hình connector biến mất vì connect-configs trước đó bị tạo theo mặc định broker (hoặc script sai) với cleanup.policy=delete (giữ 7 ngày) và 3 partition, còn cổng 8083 không xác thực lưu mật khẩu DB trần vào connect-configs (gây lộ bí mật và rủi ro SSRF — giả mạo yêu cầu phía máy chủ); (b) GET /connectors/labflow-pg-source/status trả connector.state=RUNNING nhưng tasks[0].state=FAILED, và gọi POST /connectors/labflow-pg-source/restart vẫn để Task 0 kẹt FAILED. Cách sửa chuẩn là gì?",
            "options": [
              "(a) Enforce cleanup.policy=compact on all 3 internal topics with 1 partition for connect-configs, lock port 8083 with auth + GitOps PUT /config + FileConfigProvider; (b) alert on tasks[*].state + offset progress and call POST .../restart?includeTasks=true&onlyFailed=true|||(a) Bảo đảm 3 topic nội bộ dùng cleanup.policy=compact với đúng 1 partition cho connect-configs, khoá cổng 8083 có xác thực + GitOps PUT /config + FileConfigProvider; (b) cảnh báo tasks[*].state + tiến độ offset và gọi POST .../restart?includeTasks=true&onlyFailed=true",
              "(a) Set connect-configs to 6 partitions with cleanup.policy=delete (30-day retention) for higher throughput and Base64-encode passwords in connector JSON before posting; (b) call plain POST .../restart twice because Kafka Connect needs two restarts to reset a failed task|||(a) Đặt connect-configs 6 partition với cleanup.policy=delete (giữ 30 ngày) để tăng thông lượng và mã hoá Base64 mật khẩu trong JSON trước khi gửi; (b) gọi POST .../restart thường hai lần vì Kafka Connect cần hai lệnh thường mới hồi được Task đang lỗi",
              "(a) Set connect-configs to cleanup.policy=compact with 1 partition, and leave port 8083 open inside the VPC because Connect automatically masks password fields in GET /config; (b) rely on Connect's built-in 30-second auto-restart for FAILED tasks instead of alerting on tasks[*].state|||(a) Đặt connect-configs dùng cleanup.policy=compact với 1 partition, và mở cổng 8083 trong VPC vì Connect tự che trường mật khẩu trong GET /config; (b) dựa vào cơ chế tự khởi động lại Task FAILED sau 30 giây có sẵn của Connect thay vì cảnh báo tasks[*].state",
              "(a) Switch all 3 workers to Standalone mode (connect-standalone.properties) so configs stay safely on local disk behind an unauthenticated internal reverse proxy; (b) restart the entire JVM Worker process across the cluster whenever any single connector task fails|||(a) Chuyển cả 3 worker sang chế độ Standalone (connect-standalone.properties) để lưu cấu hình an toàn trên đĩa cục bộ sau một reverse proxy nội bộ không xác thực; (b) khởi động lại toàn bộ tiến trình JVM Worker mỗi khi có một Task bất kỳ chuyển trạng thái lỗi"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (a) Distributed Connect stores cluster state in 3 internal topics (connect-configs, connect-offsets, connect-status) that MUST use cleanup.policy=compact, with strictly 1 partition for connect-configs to preserve linear config order. Note that Distributed Connect itself creates missing internal topics with compact when worker permissions allow — cleanup.policy=delete happens when broker auto-creation (auto.create.topics.enable=true) or a faulty script creates the topic first. Either pre-create via IaC or let Connect create them and verify compact + 1P (6P + delete breaks ordering and expires configs — B is wrong; Standalone loses multi-worker fault tolerance — D is wrong). Port 8083 has no authentication by default and Base64 is not encryption, so lock 8083 behind authenticated admin access, deploy idempotently with GitOps PUT /config, and externalize secrets via FileConfigProvider (${file:...}). (b) A Connector stays RUNNING even when tasks[0] is FAILED, and Connect does NOT auto-restart failed tasks (so C is wrong). Plain POST .../restart defaults to includeTasks=false; use POST .../restart?includeTasks=true&onlyFailed=true and monitor both tasks[*].state and committed-offset progress (in the same spirit as Cloudflare's 24/01/2023 blog on stuck Kubernetes Kafka consumers still looking 'green').|||A đúng: (a) Chế độ phân tán lưu trạng thái cụm vào 3 topic nội bộ (connect-configs, connect-offsets, connect-status) bắt buộc đặt cleanup.policy=compact, riêng connect-configs đúng 1 partition để giữ thứ tự tuyến tính cho mọi lần đổi cấu hình. Lưu ý: bản thân worker phân tán của Connect khi tự tạo topic thiếu sẽ đặt sẵn compact nếu quyền cho phép — lỗi cleanup.policy=delete chỉ xảy ra khi broker tự tạo theo mặc định (auto.create.topics.enable=true) hoặc script tạo sai từ trước. Bạn có thể tạo sẵn bằng IaC hoặc để Connect tự tạo miễn là kiểm lại đúng compact + 1P (6P + delete vừa vỡ thứ tự vừa mất cấu hình sau retention — B sai; Standalone mất khả năng chịu lỗi nhiều worker — D sai). Cổng 8083 mặc định không xác thực và Base64 không phải mã hoá bảo mật, nên hãy khoá 8083 trong mạng quản trị có xác thực, triển khai bằng GitOps PUT /config và tách mật khẩu qua FileConfigProvider (${file:...}). (b) Connector cha vẫn báo RUNNING khi tasks[0] đã FAILED, và Connect KHÔNG tự khởi động lại Task lỗi (nên C sai). Lệnh POST .../restart mặc định includeTasks=false; hãy dùng POST .../restart?includeTasks=true&onlyFailed=true và giám sát cả tasks[*].state lẫn tiến độ committed offset (cùng tinh thần với bài Cloudflare 24/01/2023 về consumer kẹt trên Kubernetes vẫn báo 'xanh')."
          },
          {
            "question": "During PostgreSQL 14 CDC testing on lab_bookings (which has a wide TEXT note column stored via TOAST — PostgreSQL's out-of-line storage for oversized values), you observe two behaviors: (1) a transaction runs INSERT (id=999) then ROLLBACK, while an UPDATE under default REPLICA IDENTITY DEFAULT emits before: null and \"__debezium_unavailable_value\" for the unchanged note column; (2) after DELETE of id=102, disabling tombstones.on.delete leaves id=102 as a \"ghost key\" in a compacted Kafka topic. Which analysis is accurate?|||Khi thử nghiệm CDC trên PostgreSQL 14 cho bảng lab_bookings (có cột note kiểu TEXT dài lưu ngoài dòng qua cơ chế TOAST của PostgreSQL), bạn thấy hai hiện tượng: (1) một giao dịch chạy INSERT (id=999) rồi ROLLBACK, còn một lệnh UPDATE dưới mặc định REPLICA IDENTITY DEFAULT phát ra before: null và chuỗi \"__debezium_unavailable_value\" ở cột note không đổi; (2) sau khi DELETE id=102, tắt tombstones.on.delete làm id=102 sót lại thành \"khoá ma\" trong topic Kafka có compaction. Phân tích nào chính xác?",
            "options": [
              "(1) Logical decoding emits an op=\"r\" rollback event, REPLICA IDENTITY FULL adds zero WAL overhead via compression, and Debezium runs tasks.max=6 per slot; (2) keep tombstones.on.delete=true so log compaction removes key id=102|||(1) Giải mã logic phát ra sự kiện huỷ op=\"r\", REPLICA IDENTITY FULL không tốn thêm WAL nhờ nén, và Debezium chạy tasks.max=6 mỗi slot; (2) giữ tombstones.on.delete=true để log compaction xoá sạch khoá id=102",
              "(1) Keep wal_level=replica since pgoutput works without logical WAL, and enable REPLICA IDENTITY FULL globally across every table in the cluster; (2) set tombstones.on.delete=false because value=null records corrupt compacted Kafka topics|||(1) Giữ wal_level=replica vì pgoutput chạy được không cần logical WAL, và bật mặc định REPLICA IDENTITY FULL cho toàn bộ bảng trong cụm; (2) đặt tombstones.on.delete=false vì bản ghi value=null làm hỏng topic compacted",
              "(1) ROLLBACK emits 0 events, and adding the ExtractNewRecordState SMT restores full before images and unchanged TOAST columns under DEFAULT with zero extra WAL; (2) set tombstones.on.delete=false because op=\"d\" already triggers compaction delete|||(1) ROLLBACK sinh 0 sự kiện, và thêm SMT ExtractNewRecordState khôi phục đủ ảnh before cùng cột TOAST không đổi dưới DEFAULT không tốn thêm WAL; (2) đặt tombstones.on.delete=false vì riêng op=\"d\" đã kích hoạt compaction xoá khoá",
              "(1) Logical decoding (wal_level=logical + pgoutput) emits 0 events on ROLLBACK, while DEFAULT logs only the primary key (causing before: null and TOAST placeholders) — enable FULL selectively; (2) keep tombstones.on.delete=true and guard value===null|||(1) Giải mã logic (wal_level=logical + pgoutput) phát 0 sự kiện khi ROLLBACK, còn DEFAULT chỉ ghi khoá chính (gây before: null và chuỗi giữ chỗ TOAST) — bật FULL có chọn lọc; (2) giữ tombstones.on.delete=true và kiểm value===null"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) PostgreSQL logical decoding requires wal_level=logical (not replica — B is wrong) with the built-in pgoutput plugin (PG 10+) and emits ONLY committed transactions, so ROLLBACK produces 0 events (op=\"r\" means initial snapshot READ, not rollback — A is wrong; Debezium PostgreSQL also uses tasks.max=1 per slot). Under REPLICA IDENTITY DEFAULT, PostgreSQL logs only the primary key for old rows and omits unchanged TOAST values, yielding before: null and \"__debezium_unavailable_value\"; an SMT like ExtractNewRecordState only flattens JSON and cannot invent data PostgreSQL never wrote to WAL (so C is wrong). Switching to REPLICA IDENTITY FULL fixes both at the cost of larger WAL (~1.63x measured on real PG 14.19 in Lesson 7.2 across 200 wide rows), so enable it selectively. (2) Kafka log compaction removes a key ONLY when it sees a Tombstone (value=null), never from a non-null op=\"d\" record — so compacted raw CDC topics need tombstones.on.delete=true and consumers must check value === null.|||D đúng: (1) Giải mã logic PostgreSQL bắt buộc wal_level=logical (không phải replica — B sai) cùng plugin tích hợp sẵn pgoutput (từ PG 10+) và CHỈ phát giao dịch đã commit, nên ROLLBACK sinh đúng 0 sự kiện (op=\"r\" là bản ghi READ của snapshot ban đầu, không phải rollback — A sai; ngoài ra Debezium PostgreSQL chạy tasks.max=1 mỗi slot). Dưới REPLICA IDENTITY DEFAULT, PostgreSQL chỉ ghi khoá chính của dòng cũ và bỏ qua cột TOAST không đổi, gây ra before: null và \"__debezium_unavailable_value\"; SMT ExtractNewRecordState chỉ làm phẳng JSON chứ không thể tự bịa dữ liệu chưa từng ghi vào WAL (nên C sai). Chuyển sang REPLICA IDENTITY FULL khắc phục được cả hai nhưng làm WAL phình mạnh (đo thật ~1,63 lần trên PostgreSQL 14.19 ở Bài 7.2 với 200 dòng rộng), nên chỉ bật có chọn lọc. (2) Kafka log compaction CHỈ xoá khoá khi gặp Tombstone (value=null), không xoá từ bản ghi op=\"d\" còn payload — nên topic CDC thô có compaction cần tombstones.on.delete=true và consumer phải kiểm value === null."
          },
          {
            "question": "In a hypothetical production CDC scenario on LabFlow's PostgreSQL 14 cluster, two risks surface: (1) the database that Debezium monitors goes completely quiet overnight while another database (or unrelated high-write table) in the same cluster generates gigabytes of WAL — confirmed_flush_lsn (Log Sequence Number) stalls and disk fills up because heartbeat.interval.ms=30000 is set without heartbeat.action.query and max_slot_wal_keep_size is -1; (2) the connector runs as SUPERUSER with publication.autocreate.mode=all_tables, and after a connector crash before LSN commit, a naive consumer double-applies 3 replayed WAL events. Which hardening plan fixes BOTH risks?|||Trong một kịch bản CDC production giả định trên cụm PostgreSQL 14 của LabFlow, hai rủi ro lộ ra: (1) database mà Debezium đang kết nối im lặng hoàn toàn qua đêm trong khi database khác (hoặc bảng ồn ào ngoài publication) trên cùng cụm sinh hàng gigabyte WAL — confirmed_flush_lsn (Log Sequence Number — mốc byte trong WAL) đứng yên làm đầy đĩa vì mới đặt heartbeat.interval.ms=30000 chưa có heartbeat.action.query và max_slot_wal_keep_size để -1; (2) connector đăng nhập bằng SUPERUSER kèm publication.autocreate.mode=all_tables, và sau một lần connector sập trước khi commit LSN, consumer ngây thơ áp dụng lặp 3 sự kiện WAL. Bộ biện pháp nào gia cố đúng CẢ HAI rủi ro?",
            "options": [
              "(1) Keep heartbeat.interval.ms=30000 alone and keep max_slot_wal_keep_size=-1 so the replication slot never becomes wal_status=lost; (2) keep SUPERUSER with auto-publications and skip consumer deduplication since Debezium is end-to-end exactly-once|||(1) Giữ nguyên chỉ heartbeat.interval.ms=30000 và giữ max_slot_wal_keep_size=-1 để slot nhân bản không bao giờ chuyển wal_status=lost; (2) giữ SUPERUSER cho tự tạo publication và bỏ khử trùng consumer vì Debezium là exactly-once từ đầu tới cuối",
              "(1) Add heartbeat.action.query updating a published heartbeat table plus disk circuit-breaker max_slot_wal_keep_size; (2) use a least-privilege REPLICATION role + publication.autocreate.mode=disabled (decimal.handling.mode=string) and dedupe via source.lsn|||(1) Thêm heartbeat.action.query cập nhật bảng nhịp tim thuộc publication cùng cầu chì max_slot_wal_keep_size; (2) dùng role REPLICATION tối thiểu quyền + publication.autocreate.mode=disabled (decimal.handling.mode=string) và khử trùng theo source.lsn",
              "(1) Add the unrelated high-write log table straight to the CDC publication so every log write pushes confirmed_flush_lsn into Kafka; (2) keep SUPERUSER with publication.autocreate.mode=all_tables and skip consumer deduplication since LSN stops duplicates|||(1) Thêm thẳng bảng log ồn ào ngoài phạm vi vào publication CDC để mọi lượt ghi log đẩy confirmed_flush_lsn vào Kafka; (2) giữ SUPERUSER với publication.autocreate.mode=all_tables và bỏ khử trùng consumer vì LSN đã chặn bản ghi trùng",
              "(1) Run pg_logical_slot_peek_changes every minute to advance confirmed_flush_lsn without heartbeat.action.query, and cap WAL with max_slot_wal_keep_size; (2) drop SUPERUSER for a REPLICATION role and switch decimal.handling.mode=double for VND amounts|||(1) Chạy pg_logical_slot_peek_changes mỗi phút để đẩy confirmed_flush_lsn mà không cần heartbeat.action.query, kèm cầu chì max_slot_wal_keep_size; (2) bỏ SUPERUSER sang role REPLICATION và đổi decimal.handling.mode=double cho tiền VND"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) While Debezium's heartbeat.interval.ms helps the connector acknowledge LSN progress when events flow, it may NOT be enough when the monitored database itself is silent (for example, while another database or unmonitored table in the PostgreSQL cluster writes heavy WAL) — so A is unsafe. Adding heartbeat.action.query (periodically updating a tiny heartbeat table included in the publication) creates real monitored WAL activity to advance confirmed_flush_lsn without flooding Kafka with unrelated log tables (so C is wrong). Note also that pg_logical_slot_peek_changes only previews changes and never advances confirmed_flush_lsn (only get_changes does — so D is wrong). Pair heartbeat with max_slot_wal_keep_size so an abandoned slot flips to wal_status=lost (recoverable via re-snapshot) instead of crashing PostgreSQL with no space left on device (just as cuongthai.com's real 18/08/2026 deploy outage — where a Next.js build hit no space left on device with 1.8 GB free — proved disks always need circuit-breakers and alerts). (2) Replace SUPERUSER with a least-privilege REPLICATION role + pre-created scoped PUBLICATION (publication.autocreate.mode=disabled), use decimal.handling.mode=string (never floating-point double for exact VND amounts), and deduplicate Debezium's at-least-once crash replays using source.lsn.|||B đúng: (1) Dù heartbeat.interval.ms giúp Debezium ack tiến độ LSN khi có luồng dữ liệu, riêng nó có thể CHƯA ĐỦ nhất là khi chính database mà connector đang kết nối rơi vào im lặng (ví dụ khi database khác hoặc bảng ngoài publication trên cụm sinh WAL dày đặc) — nên A rủi ro. Thêm heartbeat.action.query (định kỳ cập nhật một bảng nhịp tim nhỏ nằm trong publication) tạo thay đổi WAL thật trong phạm vi publication để đẩy confirmed_flush_lsn tiến lên mà không đổ bảng log rác vào Kafka (nên C sai). Cũng lưu ý pg_logical_slot_peek_changes chỉ xem thử chứ không bao giờ đẩy confirmed_flush_lsn (chỉ get_changes mới đẩy — nên D sai). Ghép nhịp tim với cầu chì max_slot_wal_keep_size để slot bị bỏ quên chuyển sang wal_status=lost (khôi phục bằng snapshot lại) thay vì làm sập PostgreSQL vì đầy đĩa (cùng bài học thực tế về quản trị đĩa từ sự cố 18/08/2026 của cuongthai.com khi đĩa VPS tụt còn 1,8 GB lúc build Next.js làm chết deploy: đĩa luôn cần cầu chì và cảnh báo). (2) Thay SUPERUSER bằng role REPLICATION tối thiểu quyền + tạo sẵn PUBLICATION giới hạn bảng (publication.autocreate.mode=disabled), đặt decimal.handling.mode=string (không dùng số thực double cho tiền VND), và khử trùng replay at-least-once theo source.lsn."
          },
          {
            "question": "LabFlow's loan service replaces Raw Table CDC and a 2-worker FOR UPDATE SKIP LOCKED polling relay with Transactional Outbox + Debezium's Outbox Event Router SMT (transforms.outbox.type=io.debezium.transforms.outbox.EventRouter). In PR review, you catch two bugs: (1) table.field.event.key is set to event UUID id (scattering LN-101 across partitions) and table.expand.json.payload is omitted (delivering double-escaped JSON strings); (2) aggregatetype has no SQL CHECK allowlist while auto.create.topics.enable=true (Topic Injection risk), and consumer deduplication was deleted assuming Outbox + CDC is end-to-end exactly-once. Which fix resolves BOTH bugs?|||Dịch vụ mượn thiết bị LabFlow thay Raw Table CDC và polling relay 2 worker dùng FOR UPDATE SKIP LOCKED bằng Transactional Outbox + SMT Outbox Event Router của Debezium (transforms.outbox.type=io.debezium.transforms.outbox.EventRouter). Khi duyệt PR, bạn bắt được hai lỗi: (1) đặt table.field.event.key=id (UUID sự kiện, làm các tin của LN-101 rải sang nhiều partition) và quên table.expand.json.payload (consumer nhận chuỗi JSON lồng hai lần); (2) cột aggregatetype thiếu ràng buộc SQL CHECK trong khi auto.create.topics.enable=true (rủi ro Topic Injection — bơm tên topic), và đội xoá luôn khử trùng ở consumer vì tưởng Outbox + CDC là exactly-once từ đầu tới cuối. Cách sửa nào giải quyết ĐỦ CẢ HAI lỗi?",
            "options": [
              "(1) Publish ONLY outbox_events in one transaction via io.debezium.transforms.outbox.EventRouter, set event.key=aggregateid and expand.json.payload=true; (2) enforce CHECK (aggregatetype) + auto.create.topics.enable=false, and dedupe by header id|||(1) Chỉ xuất bản outbox_events trong cùng giao dịch qua io.debezium.transforms.outbox.EventRouter, đặt event.key=aggregateid và expand.json.payload=true; (2) khoá CHECK (aggregatetype) + auto.create.topics.enable=false, và khử trùng theo header id",
              "(1) Write both tables in one transaction, keep table.field.event.key=id so every Kafka record has a unique primary key, and enable table.expand.json.payload=true; (2) drop consumer dedupe since PostgreSQL ACID makes Outbox + CDC exactly-once|||(1) Ghi cả hai bảng trong một giao dịch, giữ table.field.event.key=id để mỗi bản ghi Kafka có khoá duy nhất, và bật table.expand.json.payload=true; (2) bỏ khử trùng consumer vì ACID của PostgreSQL giúp Outbox + CDC đạt exactly-once",
              "(1) Speed up the 2 FOR UPDATE SKIP LOCKED polling workers to 50 ms and set table.field.event.key=aggregatetype so all loans share one ordered partition; (2) keep auto.create.topics.enable=true so new aggregate types deploy without IaC|||(1) Tăng tốc 2 worker polling FOR UPDATE SKIP LOCKED lên chu kỳ 50 ms và đặt table.field.event.key=aggregatetype để mọi lượt mượn đi chung một partition; (2) giữ auto.create.topics.enable=true để loại thực thể mới tự chạy không cần IaC",
              "(1) Publish BOTH lab_equipment_loans and outbox_events in the same publication, set table.field.event.key=aggregateid, and keep table.expand.json.payload=false; (2) deduplicate consumers by aggregateid instead of Kafka header id|||(1) Xuất bản CẢ lab_equipment_loans lẫn outbox_events trong cùng publication, đặt table.field.event.key=aggregateid và giữ table.expand.json.payload=false; (2) khử trùng consumer theo aggregateid thay vì Kafka header id"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) Writing business state and outbox_events in ONE PostgreSQL transaction guarantees 0 phantom events on ROLLBACK, and publishing ONLY outbox_events decouples internal schema migrations (publishing lab_equipment_loans too breaks isolation — D is wrong). Reading WAL sequentially via Debezium replaces multi-worker FOR UPDATE SKIP LOCKED polling (faster 50 ms polling worsens idle queries and reordering, and keying by aggregatetype creates a single hot partition — C is wrong). In the Outbox Event Router SMT (transforms.outbox.type=io.debezium.transforms.outbox.EventRouter), Kafka's key is an ordering/grouping key, NOT a unique event ID — always use table.field.event.key=aggregateid (never event UUID id — B is wrong) and set table.expand.json.payload=true so JSONB payloads expand cleanly instead of shipping as escaped strings. (2) Prevent Topic Injection by locking aggregatetype with a SQL CHECK allowlist plus auto.create.topics.enable=false on production brokers, and keep consumer deduplication using the unique Kafka header id (NOT aggregateid, which repeats across every lifecycle event of LN-101!) inside the consumer's DB transaction, because Debezium still delivers at-least-once on crash replay.|||A đúng: (1) Ghi bảng nghiệp vụ và outbox_events trong CÙNG một giao dịch PostgreSQL bảo đảm 0 tin ma khi ROLLBACK, còn CHỈ xuất bản outbox_events giúp tách rời migration bảng nội bộ (xuất bản cả lab_equipment_loans sẽ phá lớp cách ly — D sai). Đọc WAL tuần tự qua Debezium thay thế hoàn toàn nhiều worker polling FOR UPDATE SKIP LOCKED (quét nhanh 50 ms chỉ làm nặng thêm truy vấn rỗng và đảo thứ tự, còn lấy aggregatetype làm key sẽ dồn mọi đơn vào một partition nóng — C sai). Trong SMT Outbox Event Router (transforms.outbox.type=io.debezium.transforms.outbox.EventRouter), key Kafka là khoá gom nhóm giữ thứ tự chứ KHÔNG phải ID duy nhất từng tin — bắt buộc đặt table.field.event.key=aggregateid (không dùng UUID sự kiện id — B sai) và bật table.expand.json.payload=true để JSONB mở rộng sạch thay vì chuỗi lồng ký tự thoát. (2) Chặn Topic Injection bằng ràng buộc SQL CHECK trên aggregatetype kèm tắt auto.create.topics.enable=false trên broker production, và giữ khử trùng ở consumer theo Kafka header id duy nhất (không phải aggregateid vốn lặp lại qua mọi sự kiện của LN-101!) ngay trong giao dịch CSDL, vì Debezium vẫn giao at-least-once khi phát lại sau sự cố."
          },
          {
            "question": "To keep outbox_events lean on PostgreSQL 14, LabFlow evaluates two cleanup strategies: (1) Strategy A runs INSERT into outbox_events followed immediately by DELETE in the SAME transaction — a teammate worries DELETE cancels INSERT in WAL or emits unwanted Tombstones; (2) Strategy B uses daily PARTITION BY RANGE (created_at) + DROP TABLE outbox_p_day1, yet on staging pgoutput reports child table names (outbox_p_day1, outbox_p_day2) instead of outbox_events. Which explanation and configuration is right?|||Để giữ bảng outbox_events gọn nhẹ trên PostgreSQL 14, LabFlow đánh giá hai cách dọn bảng: (1) Cách A chạy INSERT vào outbox_events rồi DELETE ngay trong CÙNG giao dịch — đồng đội lo DELETE triệt tiêu mất INSERT trong WAL hoặc bắn Tombstone thừa; (2) Cách B chia phân vùng ngày PARTITION BY RANGE (created_at) + DROP TABLE outbox_p_day1, nhưng trên staging pgoutput lại phát tên bảng con (outbox_p_day1, outbox_p_day2) thay vì outbox_events. Giải thích và cấu hình nào đúng?",
            "options": [
              "(1) INSERT + DELETE in one transaction cancels out in PostgreSQL WAL (0 WAL records emitted), so run hourly VACUUM FULL on outbox_events instead; (2) Strategy B emits under outbox_events once you set REPLICA IDENTITY FULL on each daily partition|||(1) INSERT + DELETE trong cùng giao dịch tự triệt tiêu trong WAL PostgreSQL (phát 0 bản ghi WAL), nên hãy chạy VACUUM FULL trên outbox_events mỗi giờ; (2) Cách B phát dưới tên outbox_events ngay khi bật REPLICA IDENTITY FULL cho từng phân vùng",
              "(1) INSERT + DELETE emits WAL, and you MUST keep tombstones.on.delete=true on the outbox connector so downstream topics know the row was cleaned up; (2) fix Strategy B by manually adding each new outbox_p_dayN child table to table.include.list daily|||(1) INSERT + DELETE vẫn phát WAL, và bạn BẮT BUỘC giữ tombstones.on.delete=true trên connector outbox để hạ nguồn biết dòng đã được dọn; (2) sửa Cách B bằng cách mỗi sáng sửa tay table.include.list để thêm tên bảng con outbox_p_dayN mới",
              "(1) The Outbox Event Router SMT turns DELETE into a Tombstone and converts UPDATE on outbox_events into a Kafka retry event for failed rows; (2) Strategy B fails permanently because PostgreSQL 14 logical replication does not support partitioned tables|||(1) SMT Outbox Event Router biến DELETE thành Tombstone và biến UPDATE trên outbox_events thành sự kiện retry cho dòng lỗi; (2) Cách B hỏng hoàn toàn vì logical replication của PostgreSQL 14 không hỗ trợ bảng chia phân vùng",
              "(1) COMMIT still logs both INSERT and DELETE to WAL (0 live rows); io.debezium.transforms.outbox.EventRouter ignores op='d'/'u' and you set tombstones.on.delete=false; (2) enable WITH (publish_via_partition_root = true) on the publication|||(1) Khi COMMIT, WAL vẫn ghi đủ INSERT lẫn DELETE (0 dòng sống); io.debezium.transforms.outbox.EventRouter bỏ qua op='d'/'u' và đặt tombstones.on.delete=false; (2) bật WITH (publish_via_partition_root = true) trên publication"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) Verified on real PostgreSQL 14.19 in Lesson 7.3, INSERT + DELETE inside one transaction still writes BOTH records to WAL on COMMIT (never cancelling out — A is wrong, and hourly VACUUM FULL takes an exclusive table lock!). The table stays at 0 live rows (~1.20x WAL overhead on 1,000 small rows, relying on autovacuum; note you lose SQL backfill history). Debezium's Outbox Event Router SMT (io.debezium.transforms.outbox.EventRouter) automatically ignores DELETE (op='d') and warns/ignores UPDATE (op='u' — C is wrong), and setting tombstones.on.delete=false on a dedicated outbox connector prevents cleanup deletes from emitting unwanted null tombstones (so B is wrong). (2) PostgreSQL 13+ fully supports logical replication on partitioned tables, defaulting to publish_via_partition_root=false (which emits child partition names like outbox_p_day1). Setting WITH (publish_via_partition_root = true) publishes all daily partitions under the parent outbox_events identity — zero manual config churn and instant disk reclamation via DROP TABLE with zero dead tuples.|||D đúng: (1) Đã kiểm chứng chạy thật trên PostgreSQL 14.19 ở Bài 7.3, INSERT + DELETE trong cùng giao dịch vẫn ghi ĐỦ cả hai vào WAL khi COMMIT (không tự triệt tiêu — A sai, còn VACUUM FULL mỗi giờ sẽ khoá độc quyền cả bảng!). Bảng giữ 0 dòng sống (WAL tăng ~1,20 lần trên 1.000 dòng nhỏ, dựa vào autovacuum; đổi lại mất bảng lịch sử SQL để backfill). SMT Outbox Event Router của Debezium (io.debezium.transforms.outbox.EventRouter) tự động bỏ qua DELETE (op='d') và cảnh báo bỏ qua UPDATE (op='u' — C sai), đồng thời đặt tombstones.on.delete=false trên connector chuyên outbox để lệnh dọn bảng không bắn tombstone thừa (nên B sai). (2) PostgreSQL từ bản 13+ hỗ trợ đầy đủ logical replication cho bảng phân vùng nhưng mặc định publish_via_partition_root=false (phát tên bảng con outbox_p_day1). Bật WITH (publish_via_partition_root = true) gom toàn bộ phân vùng ngày phát dưới đúng tên bảng cha outbox_events — không cần sửa tay table.include.list mỗi sáng và DROP TABLE giải phóng đĩa tức thì với 0 dead tuple."
          },
          {
            "question": "LabFlow fans out outbox.event.equipment to two Kafka Connect Sink Connectors — Elasticsearch and S3/Cloudflare R2 — and hits two staging bugs: (1) on Elasticsearch Sink, key.ignore=true sets _id from topic+partition+offset instead of the business key, so updates create separate docs instead of upserting, a delete tombstone for DEV-CAM-99 cannot delete the old doc (leaving a ghost doc), and a malformed depositVnd record halts the task under errors.tolerance=none; (2) on S3/R2 Sink, flush.size=50000 with no time trigger strands quiet 2 AM events in RAM, while random UUID filenames or wall-clock rotation shift boundaries and duplicate rows on crash replay. Which fix resolves BOTH bugs?|||LabFlow chia nhánh outbox.event.equipment ra hai Kafka Connect Sink Connector — Elasticsearch và S3/Cloudflare R2 — và gặp hai lỗi trên staging: (1) ở Elasticsearch Sink, key.ignore=true đặt _id theo topic+partition+offset thay vì khoá nghiệp vụ nên các bản cập nhật tạo tài liệu tách biệt thay vì upsert, tombstone xoá DEV-CAM-99 không tìm thấy tài liệu cũ để xoá (để lại tài liệu ma), còn một bản ghi sai kiểu depositVnd làm chết Task vì errors.tolerance=none; (2) ở S3/R2 Sink, flush.size=50000 thiếu ngưỡng thời gian làm kẹt sự kiện 2 giờ sáng trong RAM, còn tên tệp UUID ngẫu nhiên hoặc xoay tệp theo giờ tường làm lệch ranh giới và sinh trùng dữ liệu khi phát lại sau sự cố. Cách sửa nào xử lý ĐỦ CẢ HAI lỗi?",
            "options": [
              "(1) Keep key.ignore=true with batch.size=1 and errors.tolerance=none on Elasticsearch so updates upsert cleanly and tombstones remove DEV-CAM-99; (2) set S3 flush.size=1 with random UUID filenames so 2 AM events land immediately without duplicates on replay|||(1) Giữ key.ignore=true kèm batch.size=1 và errors.tolerance=none ở Elasticsearch để upsert sạch và tombstone xoá DEV-CAM-99; (2) đặt S3 flush.size=1 với tên tệp UUID ngẫu nhiên để sự kiện 2 giờ sáng xuống kho ngay không bị trùng khi phát lại",
              "(1) Set Elasticsearch key.ignore=false, behavior.on.null.values=delete, _bulk, and errors.tolerance=all + Sink DLQ; (2) pair S3 flush.size + rotate.interval.ms (timestamp.extractor=Record), gzip/Parquet, topic+partition+startOffset names, commit after HTTP 200|||(1) Đặt Elasticsearch key.ignore=false, behavior.on.null.values=delete, _bulk và errors.tolerance=all + Sink DLQ; (2) ghép S3 flush.size + rotate.interval.ms (timestamp.extractor=Record), nén gzip/Parquet, tên tệp topic+partition+startOffset, commit sau HTTP 200",
              "(1) Fix Elasticsearch with key.ignore=false, behavior.on.null.values=delete, _bulk batching, and Sink DLQ; (2) fix S3 by committing Kafka offsets BEFORE the S3 PUT to avoid duplicate files on crash while keeping flush.size=50000 without time rotation|||(1) Sửa Elasticsearch bằng key.ignore=false, behavior.on.null.values=delete, gom lô _bulk và Sink DLQ; (2) sửa S3 bằng cách commit Kafka offset TRƯỚC lệnh PUT S3 để tránh trùng tệp khi sập, đồng thời giữ flush.size=50000 không cần xoay theo thời gian",
              "(1) Enable key.ignore=false, behavior.on.null.values=delete, and Sink DLQ on Elasticsearch; (2) on S3/R2, rely on wall-clock rotate.schedule.interval.ms with random UUID filenames and gzip so crash replays always overwrite the exact same object|||(1) Bật key.ignore=false, behavior.on.null.values=delete và Sink DLQ cho Elasticsearch; (2) ở S3/R2, dựa vào xoay theo giờ tường rotate.schedule.interval.ms kèm tên tệp UUID ngẫu nhiên và gzip để lần phát lại luôn ghi đè đúng đối tượng cũ"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) With key.ignore=true, Confluent's Elasticsearch Sink sets _id to topic+partition+offset (deterministic per offset, not random — so batch.size=1 still cannot upsert by business key, A is wrong). Because _id is not the business key, updates create separate documents and a tombstone for DEV-CAM-99 cannot match the old _id, leaving ghost documents (newer connector versions even reject behavior.on.null.values=delete with key.ignore=true at config validation). Set key.ignore=false so the Kafka key becomes Elasticsearch's _id (idempotent upserts + real tombstone deletes), keep _bulk batching, enable errors.tolerance=all + Sink DLQ for malformed records, and use Index Aliases for zero-downtime reindexing. (2) For S3/R2 Sink, NEVER commit offsets before HTTP 200 (risking data loss — C is wrong) and avoid random UUID filenames. Deterministic topic+partition+startOffset object keys only overwrite the exact same object on replay when file boundaries stay deterministic across runs: pair flush.size with rotate.interval.ms using a deterministic partitioner/timestamp extractor such as record timestamp (timestamp.extractor=Record) — NOT wall-clock rotate.schedule.interval.ms, which shifts boundaries between runs and can create duplicate objects on replay (so D is wrong). Batching + gzip/Parquet solves the Small File Problem (in Lesson 7.4's Node simulation, batching 40 records with gzip shrank 41,244 B to 3,623 B, ~91% smaller on that simulated batch — not measured on live S3/R2 and not applicable to single tiny files).|||B đúng: (1) Khi key.ignore=true, Elasticsearch Sink Connector của Confluent đặt _id theo topic+partition+offset (xác định theo offset chứ không ngẫu nhiên — nên đặt batch.size=1 vẫn không upsert theo khoá nghiệp vụ được, A sai). Vì _id không phải khoá nghiệp vụ, các bản cập nhật sinh tài liệu tách biệt và tombstone của DEV-CAM-99 không khớp _id cũ để xoá, để lại tài liệu ma (các bản connector mới còn từ chối ghép behavior.on.null.values=delete với key.ignore=true ngay lúc kiểm cấu hình). Đặt key.ignore=false sẽ lấy khoá Kafka làm _id trên Elasticsearch (upsert chống trùng + xoá đúng theo tombstone), giữ gom lô _bulk, bật errors.tolerance=all + Sink DLQ cho bản ghi lỗi kiểu và dùng Index Alias khi reindex không downtime. (2) Với S3/R2 Sink, TUYỆT ĐỐI không commit offset trước HTTP 200 (dễ mất dữ liệu — C sai) và tránh tên tệp UUID ngẫu nhiên. Tên tệp topic+partition+startOffset chỉ ghi đè đúng đối tượng cũ khi ranh giới tệp xác định giữa các lần chạy: hãy ghép flush.size với rotate.interval.ms cùng partitioner/timestamp xác định lấy từ bản ghi (timestamp.extractor=Record) — KHÔNG dùng xoay theo giờ tường rotate.schedule.interval.ms vì dễ lệch ranh giới khi replay và sinh tệp trùng (nên D sai). Gom lô + nén gzip/Parquet giải bài toán file vụn (trong mô phỏng Node ở Bài 7.4, gom lô 40 bản ghi kèm gzip rút 41.244 B xuống 3.623 B, giảm ~91% ở lô mô phỏng đó — không phải đo trên S3/R2 thật và không áp dụng cho tệp đơn lẻ tí hon)."
          },
          {
            "question": "In LabFlow's Milestone 7 audit, a custom Redis cache consumer (Node.js/Java, not Kafka Connect) reads outbox.event.loan alongside the Elasticsearch and S3 Sinks, revealing two gaps: (1) it accidentally shares a consumer group.id with another downstream consumer, sends individual HSET commands without TTL, ignores value===null tombstones, and lets a delayed v1 BOOKED retry overwrite v2 CHECKED_IN (while the team also debates Cache-Invalidate vs Cache-Update for a multi-table room view); (2) mocked unit tests stayed green even when a PR mutated the outbox key to event UUID (M2_WRONG_KEY_UUID). Which plan fixes BOTH gaps?|||Trong đợt kiểm toán Mốc dự án 7 của LabFlow, một consumer Redis tự viết (Node.js/Java, không dùng Kafka Connect) đọc outbox.event.loan song song với Elasticsearch và S3 Sink, lộ ra hai lỗ hổng: (1) consumer này dùng nhầm chung group.id với một consumer hạ nguồn khác, bắn lẻ từng lệnh HSET thiếu TTL, bỏ qua tombstone value===null và để bản ghi v1 BOOKED đến trễ từ retry ghi đè ngược v2 CHECKED_IN (đồng thời đội phân vân giữa Cache-Invalidate với Cache-Update cho màn hình phòng ghép nhiều bảng); (2) bộ unit test dùng mock vẫn xanh ngay cả khi PR cài lỗi đổi key outbox sang UUID sự kiện (M2_WRONG_KEY_UUID). Phương án nào bịt đủ CẢ HAI lỗ hổng?",
            "options": [
              "(1) Keep the shared group.id so Kafka broadcasts every partition to all consumers, omit TTL for hot keys, and use plain HSET Cache-Update for multi-table views since Kafka guarantees global ordering across retries; (2) keep mocked unit tests because real PG14 WAL + Redis tests are redundant|||(1) Giữ chung group.id để Kafka phát đủ mọi partition cho các consumer, bỏ TTL cho khoá nóng và dùng HSET Cache-Update cho màn hình ghép nhiều bảng vì Kafka bảo đảm thứ tự toàn cục qua cả retry; (2) chỉ cần unit test mock vì test PG14 WAL + Redis thật là thừa",
              "(1) Give the custom Redis consumer its own group.id, default to Cache-Invalidate (UNLINK) for multi-table views, and batch Cache-Update with Pipeline + plain HSET without Lua or TTL (relying on maxmemory LRU eviction); (2) keep mocked unit tests in CI and monitor only RUNNING status|||(1) Cấp group.id riêng cho consumer Redis tự viết, ưu tiên Cache-Invalidate (UNLINK) cho màn hình ghép nhiều bảng, còn Cache-Update gom Pipeline với HSET thường không cần Lua hay TTL (nhờ maxmemory LRU tự dọn); (2) giữ unit test mock trong CI và chỉ theo dõi trạng thái RUNNING",
              "(1) Give the custom Redis consumer its own group.id; use Cache-Invalidate (UNLINK) for multi-table views, and Pipeline + TTL + Tombstone UNLINK + atomic Lua guard (newVer > curVer) for Cache-Update; (2) verify Milestone 7 on real PG14 WAL + real Redis with M2_WRONG_KEY_UUID mutation checks|||(1) Cấp group.id độc lập cho consumer Redis tự viết; dùng Cache-Invalidate (UNLINK) cho màn hình ghép nhiều bảng, còn Cache-Update dùng Pipeline + TTL + Tombstone UNLINK + chốt Lua (newVer > curVer); (2) kiểm định Mốc 7 trên PG14 WAL + Redis thật kèm kiểm thử đột biến M2_WRONG_KEY_UUID",
              "(1) Give the custom Redis consumer its own group.id, prefer Cache-Update (HSET) for multi-table views, and use Pipeline + TTL + Lua guard while ignoring value===null tombstones since TTL expires deleted keys eventually; (2) skip mutation testing once safe mode passes 6/6 assertions|||(1) Cấp group.id riêng cho consumer Redis tự viết, ưu tiên Cache-Update (HSET) cho màn hình ghép nhiều bảng, dùng Pipeline + TTL + Lua nhưng bỏ qua tombstone value===null vì hết TTL khoá cũng tự xoá; (2) bỏ qua kiểm thử đột biến sau khi chế độ safe qua 6/6 kiểm tra"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) Within ONE consumer group, Kafka splits partitions across members — sharing a group.id means each downstream consumer misses part of the stream (so A is wrong!). Every downstream consumer (each Sink Connector, which defaults to connect-<name>, and every custom consumer like the Node.js/Java Redis cache consumer) must have its own independent consumer group, monitored by committed-offset progress (in the same spirit as Cloudflare's 24/01/2023 blog on stuck Kubernetes consumers) with staging/prod credentials strictly separated (cuongthai.com 10/10/2026 lesson). For multi-table joined views, default to Cache-Invalidate (UNLINK) to avoid assembling stale partial joins (so D is wrong). For single-entity Cache-Update, batch with Redis Pipeline (~16.5x faster measured on real Redis 8.2.2 in Lesson 7.4), enforce a mandatory TTL on every key, immediately UNLINK on value===null tombstones (waiting for TTL leaves deleted items as ghost cache), and wrap writes in an atomic Lua script checking newVer > curVer so delayed v1 retries/DLQ replays never regress v2 (plain HSET cannot stop this — so B is wrong). (2) Running Milestone 7 verification against real PostgreSQL 14 WAL + real Redis + real gzip files AND running mutation checks (like M2_WRONG_KEY_UUID failing CI) proves the suite catches real key/version regressions that mocks miss.|||C đúng: (1) Trong MỘT consumer group, Kafka chia partition giữa các thành viên — dùng chung group.id làm mỗi consumer chỉ nhận được một phần dữ liệu (nên A sai!). Mỗi đích hạ nguồn (mỗi Sink Connector vốn mặc định dùng connect-<tên>, và mỗi consumer tự viết như consumer cache Redis bằng Node.js/Java) đều phải có consumer group độc lập, giám sát tiến độ committed offset (cùng tinh thần bài Cloudflare 24/01/2023 về consumer kẹt trên Kubernetes) và tách cứng khoá staging khỏi production (bài học 10/10/2026 của cuongthai.com). Với màn hình ghép từ nhiều bảng, mặc định ưu tiên Cache-Invalidate (UNLINK) để tránh ghép dữ liệu lệch pha (nên D sai). Khi dùng Cache-Update cho từng thực thể, gom lô bằng Redis Pipeline (đo thật nhanh hơn ~16,5 lần trên Redis 8.2.2 ở Bài 7.4), bắt buộc TTL cho mọi khoá, gọi UNLINK ngay khi gặp tombstone value===null (chờ hết TTL sẽ để lộ cache ma), và bọc lượt ghi bằng script Lua nguyên tử kiểm newVer > curVer để bản ghi v1 đến trễ từ retry/DLQ không ghi đè ngược v2 (HSET trần không chặn được — nên B sai). (2) Chạy kiểm định Mốc 7 trên PostgreSQL 14 WAL thật + Redis thật + tệp gzip thật KÈM kiểm thử đột biến (như M2_WRONG_KEY_UUID làm CI báo đỏ) chứng minh bộ test thật sự bắt được lỗi lệch key/phiên bản mà unit test mock bỏ lọt."
          }
        ]
      },
    },
  ],
};
