/**
 * kafka — Section 0 — Why Kafka exists / Mục 0 — Vì sao có Kafka
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kafka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-07T04:34. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Section 0 — Why Kafka exists|||Mục 0 — Vì sao có Kafka",
  description: "Kafka là gì, sinh ra để giải bài toán nào, và ai cần nó.",
  lessons: [
    {
      title: "Start here (1/2) — What Kafka is, in everyday words, and where it came from|||Bắt đầu tại đây (1/2) — Kafka là gì bằng lời đời thường, và nó từ đâu ra",
      slug: "kafka-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu Apache Kafka bằng hình ảnh cuốn sổ chỉ ghi thêm, lịch sử từ LinkedIn 2011 tới Kafka 4.4.0, hai mô phỏng Node.js chạy thật, bản đồ khoá học, dự án xuyên suốt LabFlow và câu hỏi phỏng vấn mở đầu.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2) · Why Kafka exists</span>
<h2>Before your first broker command, understand what Apache Kafka actually is — a shared append-only ledger — and why large systems run on it</h2>
<p class="lead">Welcome to the Apache Kafka course. Maybe you have seen the word "Kafka" on backend job descriptions, system-design diagrams, or internship requirements and wondered why companies need yet another piece of infrastructure when they already have PostgreSQL and Redis. In about twenty-five minutes, you will understand Kafka in everyday words, trace how it grew from LinkedIn in 2010–2011 to Apache Kafka 4.4.0, run two pure Node.js simulations to see both its strengths and its misconfiguration traps, explore real-world adopters, map how this course fits with the rest of your learning path, and pick your course-long capstone project.</p>
<p>This lesson and <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Start here (2/2) — When you need Kafka and when you do not</a> are the front door of the course. Here you get the big picture and the mental model; in 2/2 you will see when direct API calls collapse, when a student project should <em>skip</em> Kafka, and how to pace your weekly study. After that, <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Lesson 0.1</a> contrasts queue, pub/sub, and log in depth, and <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> spins up a real single-node Kafka 4.4.0 KRaft cluster on your laptop with Docker Compose.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5 — Choosing Pub/Sub, Stream, list, or a real broker</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3 — Queues, logs, and pub/sub</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">Software Architecture 0.2 — Course boundaries</a>: you already know the design-level difference between a work queue, pub/sub, and an append-only log, as well as how infrastructure ownership differs from domain modeling. We will not repeat those comparisons or demos here — instead, this lesson introduces Apache Kafka itself: its everyday ledger model, its history through KRaft and 4.4.0, who runs it in production, what you will build, and where it sits in your backend roadmap.</p></div>

<h3>1. What Kafka is in everyday words — the append-only shift handover ledger</h3>
<p>Forget distributed-systems jargon for a minute. Picture a busy hospital ward or factory floor with a thick <strong>shift handover logbook</strong> sitting at the front desk. Whenever something important happens — a patient checks in, a lab sensor crosses a temperature threshold, a room booking is confirmed — the clerk writes one new line at the bottom of the page with the next line number. Nobody erases, rewrites, or tears out yesterday's lines. That single rule — <strong>append-only</strong> — is the heart of Apache Kafka.</p>
<p>Now imagine five different teams need to know what happened on that floor: the <strong>notification team</strong> sends emails, the <strong>analytics team</strong> updates charts, the <strong>search team</strong> indexes records, the <strong>audit team</strong> archives compliance proof, and next month a brand-new <strong>fraud-detection team</strong> joins the company. With a traditional <strong>work queue</strong> (such as BullMQ or Amazon SQS — covered in <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Queues &amp; Background Jobs</a>), each ticket is pulled off a rail by one worker and thrown away once done. With Kafka's <strong>append-only event log</strong>, reading a line <em>does not delete it</em>: every team clips its own bookmark to the page it last read, moves at its own speed, and can even flip its bookmark back to yesterday to replay history after fixing a bug.</p>
<p>Every major Kafka term maps cleanly onto that logbook picture:</p>
<ul>
  <li><strong>Broker:</strong> one Kafka server machine that stores partition notebooks on disk and serves read/write requests from clients (a production cluster runs multiple brokers working together; covered in <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a>).</li>
  <li><strong>Topic:</strong> one named logbook dedicated to a category of events — for example, <code>labflow.bookings</code> for lab reservations or <code>labflow.iot.telemetry</code> for sensor readings.</li>
  <li><strong>Partition:</strong> splitting one busy logbook into several numbered notebooks (<code>P0</code>, <code>P1</code>, <code>P2</code>) so multiple clerks can write and multiple readers can read in parallel. Strict order exists <em>inside each individual notebook</em>, not across separate notebooks (explored hands-on in <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a>).</li>
  <li><strong>Offset:</strong> the sequential, immutable line number (<code>0, 1, 2, …</code>) inside a single partition.</li>
  <li><strong>Producer:</strong> any service that appends new event lines to a topic.</li>
  <li><strong>Consumer group &amp; committed offset:</strong> a team of reader workers that divide a topic's partitions among themselves and save one bookmark per partition — the <strong>committed offset</strong>, which records the <em>next</em> line number to read.</li>
  <li><strong>Replication &amp; ISR (In-Sync Replicas):</strong> photocopy notebooks kept in separate rooms (other broker servers) that stay caught up with the primary room so one machine burning down does not lose recorded events.</li>
  <li><strong>Retention:</strong> the housekeeping rule that shreds old notebooks after a configured window (Kafka's broker default is <code>log.retention.hours=168</code>, i.e., 7 days) or size limit, rather than deleting a line the moment someone reads it.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Producers</span><span class="lz-v">Web APIs, IoT gateways, and database <strong>CDC</strong> (Change Data Capture — capturing every insert/update/delete from a database's write log as an event) connectors append immutable event records (key + value + timestamp + headers) to named topics.</span></div>
  <div class="lz-layer"><span class="lz-k">Kafka Cluster (Brokers)</span><span class="lz-v">A group of broker servers storing partitioned append-only logs sequentially on disk, replicated across brokers (ISR) and coordinated internally via KRaft.</span></div>
  <div class="lz-layer"><span class="lz-k">Consumer Groups</span><span class="lz-v">Independent reader teams (email, analytics, search, audit) each maintain their own committed offset per partition and read at their own pace without deleting records.</span></div>
  <div class="lz-layer"><span class="lz-k">Downstream Systems</span><span class="lz-v">Databases, search indexes, data warehouses, alert pipelines, and microservices stay in sync from one shared event backbone.</span></div>
</div>

<p><strong>What if…?</strong> Suppose your team builds <strong>LabFlow</strong> (our course-long project: lab room booking, equipment checkout, IoT sensors, and notifications). Today, when a student books Room A301, the Booking API writes to PostgreSQL and sends an email. Six months later, the university asks for live room-utilization charts, instant Telegram alerts for lab technicians, full-text search across bookings, and a weekly audit log. If the Booking API calls four separate HTTP endpoints directly on every booking request, one slow analytics server drags down checkout latency, and a 2-minute deploy of the search service drops events permanently. Placing an append-only event log in the middle decouples who <em>produces</em> the fact (<code>BOOKING_CREATED</code>) from everyone who <em>reacts</em> to it — today and six months from now. (We compare the three messaging models side by side in <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Lesson 0.1</a>.)</p>

<h3>2. Where Kafka came from — from LinkedIn's N×M pain (2010–2011) to Apache Kafka 4.4.0</h3>
<p>Kafka was not invented as a classroom theory. Around <strong>2010</strong> at <strong>LinkedIn</strong>, engineers <strong>Jay Kreps</strong>, <strong>Neha Narkhede</strong>, and <strong>Jun Rao</strong> faced a painful operational mess: dozens of backend services and tracking pipelines were wired directly to databases, search clusters, Hadoop warehouses, and monitoring tools. Every new data source or destination added another custom integration — turning an <code>N</code>-source by <code>M</code>-destination architecture into an <code>N × M</code> tangle of brittle scripts. Existing message brokers struggled with high-volume activity streams and long retention.</p>
<p>Their insight was to build a distributed, disk-backed append-only commit log that acted as a single central nervous system: every producer writes once to Kafka, every consumer reads independently from Kafka, collapsing <code>N × M</code> point-to-point wires into <code>N + M</code>. LinkedIn open-sourced Kafka in <strong>2011</strong> and entered the <strong>Apache Incubator</strong> that same year; in <strong>2012</strong> it graduated as an <strong>Apache Top-Level Project</strong>. In <strong>2014</strong>, the three creators founded <strong>Confluent</strong> to build an ecosystem and managed cloud platform around Kafka. (According to Jay Kreps, the project was named after the writer Franz Kafka because it was a system optimized for writing — an anecdote worth knowing as trivia rather than a technical fact.)</p>
<p>Over the next decade, Kafka evolved from a fast log into a full event-streaming platform. One major shift you will notice when comparing older online tutorials with modern Kafka is <strong>Apache ZooKeeper</strong> — an external cluster-coordination service that Kafka used to require (before version 4.0) to track which brokers were alive and which broker led each partition. Running two distributed systems side by side doubled operational effort, so Kafka built its own integrated coordination protocol called <strong>KRaft</strong> (Kafka Raft) and removed ZooKeeper completely in 4.0.0. In the timeline below, <strong>KIP</strong> stands for <em>Kafka Improvement Proposal</em> (Apache Kafka's numbered design specifications):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">2010–2012 · LinkedIn → Apache Top-Level Project</div><div class="lz-nsub">Born at LinkedIn (~2010), open-sourced &amp; Apache Incubator (2011), graduated to Apache Top-Level Project (2012); founders launched Confluent in 2014.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kafka 0.8 → 0.11 (2017) · Durability, Connect, Streams &amp; EOS</div><div class="lz-nsub">0.8 added replication; 0.9 added Kafka Connect, SSL/SASL/ACL security, and storing offsets in <code>__consumer_offsets</code>; 0.10 added Kafka Streams and record timestamps; 0.11 (2017) added <strong>idempotent</strong> producers (repeating the same write produces the exact same result once, with no duplicates) and transactions for <strong>EOS</strong> (Exactly-Once Semantics).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kafka 2.3 → 3.3 · Safer defaults &amp; the road to KRaft</div><div class="lz-nsub">2.3/2.4 introduced <strong>static membership</strong> (keeping a consumer's ID across brief restarts; KIP-345), <strong>cooperative rebalancing</strong> (moving only affected partitions instead of pausing the whole group; KIP-429), and <strong>follower fetching</strong> (reading from a closer replica broker; KIP-392); 2.8 previewed KRaft (KIP-500); 3.0 changed Java <code>kafka-clients</code> producer defaults to <code>acks=all</code> + <code>enable.idempotence=true</code> (KIP-679); 3.3 marked KRaft production-ready for new clusters.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kafka 4.0.0 (18/03/2025) → 4.4.0 (22/10/2026) · ZooKeeper-free era</div><div class="lz-nsub">4.0.0 removed Apache ZooKeeper completely (KRaft-only), made the next-generation consumer group protocol (KIP-848, <code>group.protocol=consumer</code>) <strong>GA</strong> (General Availability — production-ready), and updated default <code>linger.ms</code> (how many milliseconds a producer waits to bundle records into a larger batch) from 0 to 5 (KIP-1030). As of late 2026, <strong>Apache Kafka 4.4.0</strong> (released 22/10/2026, official Docker image <code>apache/kafka:4.4.0</code>) is the current release.</div></div></div>
</div>

<p><strong>Watch the N×M problem and append-only replay with your own eyes.</strong> Before touching Docker, run Demo 1 (<code>chay/kafka-0-8-bat-dau-tai-day/01-mo-phong-so-giao-ca-spaghetti-vs-kafka.mjs</code>) in pure Node.js (Node 22+, zero packages). This is a <strong>simulation</strong> of Kafka's model, not a real broker. It compares wiring 3 LabFlow producers directly to 4 consumers against routing them through one append-only ledger — while <code>analytics-service</code> goes offline for 15 events during a deploy and a brand-new 5th consumer (<code>fraud-detector</code>) joins <em>after</em> all 40 events were produced:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-0-8-bat-dau-tai-day/01-mo-phong-so-giao-ca-spaghetti-vs-kafka.mjs</span>
class AppendOnlyLedger {
  constructor(topic) {
    this.topic = topic;
    this.records = [];
    this.groupOffsets = new Map(); <span class="tok-comment">// groupId -&gt; NEXT offset to read</span>
  }
  append(event) {
    const offset = this.records.length;
    this.records.push({ offset, ...event });
    return offset;
  }
  registerGroup(groupId, autoOffsetReset = 'earliest') {
    const startOffset = autoOffsetReset === 'earliest' ? 0 : this.records.length;
    this.groupOffsets.set(groupId, startOffset);
  }
  pollAll(groupId) {
    const nextOffset = this.groupOffsets.get(groupId) ?? 0;
    const batch = this.records.slice(nextOffset);
    this.groupOffsets.set(groupId, nextOffset + batch.length);
    return batch;
  }
}</code></pre>

<p>Run it from the workspace root:</p>
<pre><code class="language-bash">node chay/kafka-0-8-bat-dau-tai-day/01-mo-phong-so-giao-ca-spaghetti-vs-kafka.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Đường ống N×M (Spaghetti) vs Cuốn sổ chỉ ghi thêm (Mô hình Kafka) ===

1) Đếm số đường nối tích hợp khi hệ thống mở rộng:
   3 producer × 4 consumer -&gt; Nối trực tiếp: 12 đường | Qua trục sổ sự kiện: 7 đường
   3 producer × 5 consumer -&gt; Nối trực tiếp: 15 đường | Qua trục sổ sự kiện: 8 đường
   10 producer × 10 consumer -&gt; Nối trực tiếp: 100 đường | Qua trục sổ sự kiện: 20 đường

2) So sánh kết quả sau 40 sự kiện (analytics-service tắt trong 15 sự kiện #15..#29; fraud-detector bật sau cùng):
Dịch vụ (Consumer Group) | Đẩy trực tiếp | Sổ chỉ ghi thêm | Ghi chú
-------------------------+---------------+-----------------+-------------------------------------------
email-notifier           |         40/40 |           40/40 | Nhận đủ
analytics-service        |         25/40 |           40/40 | Trực tiếp mất 15; Sổ lag đỉnh 15 rồi bù đủ
search-indexer           |         40/40 |           40/40 | Nhận đủ
audit-archive            |         40/40 |           40/40 | Nhận đủ
fraud-detector           |          0/40 |           40/40 | Mới tham gia: đọc lại 40/40, không sửa producer

3) Trạng thái sổ "labflow.events" sau khi cả 5 nhóm đọc xong:
   Số bản ghi còn giữ trong sổ: 40/40 (đọc KHÔNG xoá bản ghi)
   group=email-notifier     committedOffset=40 logEndOffset=40 lag=0
   group=analytics-service  committedOffset=40 logEndOffset=40 lag=0
   group=search-indexer     committedOffset=40 logEndOffset=40 lag=0
   group=audit-archive      committedOffset=40 logEndOffset=40 lag=0
   group=fraud-detector     committedOffset=40 logEndOffset=40 lag=0</div>

<p>Look at the numbers from that run (executed on the authoring machine: macOS arm64, Node v26.8.1 — counts are 100% deterministic on your machine): at 10 producers × 10 consumers, direct wiring requires <strong>100</strong> custom links whereas a central event log needs only <strong>20</strong>. During the 15-event deploy outage, direct HTTP push permanently dropped <strong>15/40</strong> events for <code>analytics-service</code>, while the append-only ledger simply built a temporary <strong>peak lag of 15</strong> and caught up to <strong>40/40</strong> upon restart. Better yet, when <code>fraud-detector</code> joined last, it started from offset 0 and read all <strong>40/40</strong> historical events without changing a single line of code in any producer.</p>
<p>When you spin up a real Apache Kafka 4.4.0 broker in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>, you will see this exact KRaft-only, ZooKeeper-free setup in action via the official image and CLI (not executed here — requires Docker and a local broker from Lesson 0.2; the equivalent log model ran in Demo 1 above):</p>
<pre><code class="language-bash"><span class="tok-comment"># Preview of Lesson 0.2: official Apache Kafka 4.4.0 image (KRaft mode — no ZooKeeper container!)</span>
docker run -d --name kafka -p 127.0.0.1:9092:9092 apache/kafka:4.4.0

<span class="tok-comment"># Create our first topic and verify it with the bundled CLI</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic labflow.events --partitions 3 --replication-factor 1
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic labflow.events</code></pre>
<p>Run those commands on your own machine once you reach Lesson 0.2: <code>--describe</code> prints the topic header (<code>Topic</code>, <code>TopicId</code>, <code>PartitionCount</code>, <code>ReplicationFactor</code>) followed by one line per partition listing its <code>Leader</code>, <code>Replicas</code>, and <code>Isr</code>.</p>

<h3>3. How Kafka breaks when misconfigured — and the attacker's perspective</h3>
<p>Kafka is famous for durability and scale, yet beginners routinely lose data or duplicate charges on their very first week because of two misunderstood settings. Let us reproduce both failures right now in Demo 2 (<code>chay/kafka-0-8-bat-dau-tai-day/02-mo-phong-hong-khi-cau-hinh-sai.mjs</code>):</p>
<ul>
  <li><strong>Failure A — Leaving <code>auto.offset.reset=latest</code> (Kafka's real default) on a brand-new audit consumer:</strong> When a consumer group has no committed offset yet, <code>latest</code> tells Kafka "jump straight to the tail and ignore everything written earlier." If 25 late-fee penalty events are already in the log before <code>audit-service</code> boots, <code>audit-service</code> silently misses all 25!</li>
  <li><strong>Failure B — Disabling delivery safety (<code>acks=0</code> or disabling idempotence):</strong> Setting <code>acks=0</code> ("fire and forget") skips waiting for broker confirmation, so dropped packets disappear silently. Setting <code>acks=all</code> <em>without</em> <code>enable.idempotence=true</code> retries when an ACK packet is lost after the broker already wrote the record — creating duplicate records. Apache Kafka's official Java <code>kafka-clients</code> 3.0+ (and 4.x) defaults both to <code>acks=all</code> and <code>enable.idempotence=true</code> (using a producer ID + sequence number so retries are idempotent and never write broker duplicates), whereas Node.js <strong>KafkaJS still defaults to <code>idempotent: false</code></strong> so you must pass <code>{ idempotent: true }</code> explicitly (deep dive in <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Lesson 2.3</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>).</li>
</ul>

<pre><code class="language-bash">node chay/kafka-0-8-bat-dau-tai-day/02-mo-phong-hong-khi-cau-hinh-sai.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Hỏng thế nào nếu cấu hình sai (auto.offset.reset &amp; acks/idempotence) ===

Phần A — Nhóm mới "audit-service" bật lên khi sổ đã có sẵn 25 sự kiện phí phạt:
  auto.offset.reset=latest   (mặc định Kafka) -&gt; bắt đầu ở offset=25, đọc=0/25, bỏ sót=25
  auto.offset.reset=earliest (cấu hình đúng)  -&gt; bắt đầu ở offset=0, đọc=25/25, bỏ sót=0

Phần B — Gửi 25 sự kiện phí phạt (6 gói rớt lần đầu, 3 gói ACK timeout sau khi broker đã ghi):
Cấu hình Producer                         | Ghi vào sổ | Duy nhất | Mất | Trùng
------------------------------------------+------------+----------+-----+------
acks=0 (bắn rồi quên)                     |         19 |       19 |   6 |     0
acks=all, enable.idempotence=false        |         28 |       25 |   0 |     3
acks=all, enable.idempotence=true (4.x)   |         25 |       25 |   0 |     0</div>

<p>Notice every number in that deterministic simulation (measured on macOS arm64, Node v26.8.1): <code>auto.offset.reset=latest</code> silently skipped <strong>25/25</strong> pre-existing records; <code>acks=0</code> silently lost <strong>6/25</strong> records; <code>acks=all</code> without idempotence wrote <strong>3</strong> duplicates; and Kafka 4.x's safe Java <code>kafka-clients</code> defaults (<code>acks=all</code> + <code>enable.idempotence=true</code>) landed at <strong>25/25 unique, 0 lost, 0 duplicates</strong>. (Important nuance for Chapter 4: producer idempotence deduplicates <em>broker retries</em> within a producer session — if a consumer crashes after writing to PostgreSQL but before committing its offset, you still need an idempotent consumer!)</p>
<p>Here is what those exact settings look like in real Node.js (KafkaJS) and Java (Spring for Apache Kafka) clients (not executed here — requires a broker and client packages; equivalent behavior ran in Demo 2 above):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js (KafkaJS) — KafkaJS defaults idempotent: false, so pass { idempotent: true } explicitly</span>
const producer = kafka.producer({ idempotent: true });
await producer.connect();
await producer.send({
  topic: 'labflow.penalties',
  acks: -1, <span class="tok-comment">// -1 in KafkaJS corresponds to acks=all</span>
  messages: [{ key: 'BK-201', value: JSON.stringify({ event: 'PENALTY_CHARGED', amountVnd: 50000 }) }],
});

const consumer = kafka.consumer({ groupId: 'audit-service' });
await consumer.connect();
await consumer.subscribe({ topics: ['labflow.penalties'], fromBeginning: true }); <span class="tok-comment">// equivalent to auto.offset.reset=earliest</span>
await consumer.run({
  eachMessage: async ({ partition, message }) =&gt; {
    await auditService.recordPenalty(message.key?.toString(), message.value?.toString(), partition, message.offset);
  },
});</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java (Spring for Apache Kafka) — application.yaml sets:</span>
<span class="tok-comment">// spring.kafka.producer.acks=all, spring.kafka.producer.properties.enable.idempotence=true,</span>
<span class="tok-comment">// spring.kafka.consumer.auto-offset-reset=earliest</span>
@KafkaListener(topics = "labflow.penalties", groupId = "audit-service")
public void onPenalty(ConsumerRecord&lt;String, String&gt; record) {
    <span class="tok-comment">// Safe to process; Chapter 4 adds database deduplication for end-to-end safety</span>
    auditService.recordPenalty(record.key(), record.value(), record.partition(), record.offset());
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Kafka is a database, or a drop-in replacement for BullMQ."</strong> Two costly rookie mistakes: (1) trying to query Kafka by arbitrary SQL filters like <code>WHERE studentId = 42 AND status = 'PAID'</code> — Kafka only reads sequentially by offset inside a partition, so it never replaces PostgreSQL; (2) trying to schedule arbitrary delayed jobs ("send a reminder in 37 minutes and cancel it if the user clicks") on Kafka — a partition is a strict FIFO log, so pausing one slow or delayed job blocks every record behind it. Use BullMQ/SQS for per-job scheduling and PostgreSQL for queries; use Kafka as the high-throughput, multi-consumer event backbone.</p></div>

<p><strong>The attacker's perspective — what a malicious actor does to an unprotected Kafka cluster:</strong> Because Kafka is often placed "inside the internal network," teams sometimes leave port <code>9092</code> running with no encryption (no TLS), no authentication (no SASL), and no authorization (no ACLs). If an attacker compromises a single web pod or reaches an accidentally exposed broker port, three high-impact attacks become trivial:</p>
<ul>
  <li><strong>Silent historical PII theft:</strong> Unlike a work queue where processed messages are gone, Kafka retains days of records on disk. An attacker simply subscribes to <code>payments</code> or <code>user.profiles</code> with a fresh <code>groupId</code> and <code>auto.offset.reset=earliest</code> to dump an entire week of sensitive customer data without disrupting any production consumer.</li>
  <li><strong>Event spoofing (forged writes):</strong> Without write ACLs, an attacker publishes fake <code>PAYMENT_SUCCEEDED</code> records directly into the payment topic — tricking downstream fulfillment or wallet consumers into shipping orders or crediting balances for free.</li>
  <li><strong>Disk-exhaustion Denial of Service:</strong> Flooding an unrestricted topic with oversized payloads rapidly fills broker disks, stalling every partition on those brokers.</li>
</ul>
<p><strong>How to defend:</strong> Never expose Kafka ports to the public internet; always enable <strong>TLS</strong> (encrypt traffic in transit), <strong>SASL</strong> (authenticate every client), and least-privilege <strong>ACLs</strong> (e.g., <code>payment-api</code> may <code>WRITE</code> to <code>payments.v1</code>, while <code>shipping-worker</code> may only <code>READ</code> it), plus enforce broker quotas. You will configure TLS, SASL, and ACLs step by step in <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>.</p>

<h3>4. Who runs Kafka in the real world — and lessons for cuongthai.com</h3>
<p>Why do backend, data, and SRE interviews ask about Kafka so consistently? Because once a product grows past a handful of services, an append-only event log becomes standard plumbing across industries:</p>
<ul>
  <li><strong>Cloudflare (verified official engineering blogs):</strong> In its 19/07/2022 engineering post <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>, Cloudflare shared that it has run Kafka in production since <strong>2014</strong>, operating <strong>14 separate Kafka clusters</strong> totaling roughly <strong>330 nodes</strong> across multiple data centers and processing <strong>over one trillion inter-service messages</strong> across eight years. On its internal "Messagebus" cluster, Cloudflare enforces <strong>one Protobuf message type per topic</strong> and builds data pipelines on a Kafka Connect-based connector framework. In a follow-up post on <strong>24/01/2023</strong> (<em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>), Cloudflare published a classic production lesson: their old Kubernetes liveness probes only checked whether a consumer stayed connected to a broker — so a deadlocked consumer still looked "healthy" while lag piled up. Switching liveness checks to watch whether committed offsets and lag were actually progressing allowed Kubernetes to automatically restart stuck consumers.</li>
  <li><strong>LinkedIn:</strong> As Kafka's birthplace (~2010), LinkedIn built it specifically to unify high-volume user activity streams, operational metrics, and cross-system data pipelines without N×M coupling.</li>
  <li><strong>Ride-hailing, streaming, banking, and e-commerce (e.g., Uber, Netflix, major banks, Shopee):</strong> On the official <a href="https://kafka.apache.org/powered-by" target="_blank" rel="noopener">Powered By Apache Kafka</a> directory and across industry architectures, Kafka underpins real-time driver location and trip-state streams in ride-hailing platforms, playback telemetry and recommendation feeds in video streaming, real-time transaction ledgers and fraud-detection pipelines in banking, and flash-sale order ingestion, inventory synchronization, and multi-channel notifications in high-traffic e-commerce platforms. (We describe these roles qualitatively here rather than quoting unverified throughput claims; check each company's own engineering blog for current scale.)</li>
</ul>

<div class="note-ct"><p><strong>Real-world connection to <code>cuongthai.com</code>:</strong> Right now, <code>cuongthai.com</code> runs on a single 6 GB RAM VPS (Cloudflare → nginx → Docker Compose with Next.js, Express/TypeScript, PostgreSQL, Redis, plus Cloudflare R2 for media). At that scale, adding a 3-broker Kafka cluster would burn RAM and operational effort for zero gain — <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Lesson 0.9</a> proves exactly when NOT to use Kafka. Yet the <em>exact distributed problems</em> this course solves have already happened on <code>cuongthai.com</code>: on <strong>03/07/2026</strong> and <strong>06/07/2026</strong>, two concurrent deploy pipelines raced each other (causing HTTP 500 schema mismatches and <code>Exited (137)</code> / orphan containers); on <strong>19–20/08/2026</strong>, overlapping desktop release sessions triggered <strong>11 version bumps in 4.5 hours</strong> and built one version twice; and in <strong>CT Work</strong>, AI agents already use a <strong>lease + heartbeat</strong> pattern swept every 60 seconds — the very same heartbeating principle behind Kafka consumer group liveness (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>)!</p></div>

<h3>5. How Kafka relates to neighboring tools, prerequisites, and your course map</h3>
<p>Kafka does not live in isolation. Knowing which tool — and which course on this site — owns each problem saves you from trying to force everything into Kafka:</p>

<table>
  <thead>
    <tr>
      <th>Neighboring tool / topic</th>
      <th>What it owns (do not confuse with Kafka)</th>
      <th>Course on this platform</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>BullMQ (Redis work queue)</strong></td>
      <td>Background jobs with delays, priorities, per-job exponential backoff, and cancellation.</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Queues &amp; Background Jobs</a> (published Ch.0–5)</td>
    </tr>
    <tr>
      <td><strong>Redis Pub/Sub &amp; Streams</strong></td>
      <td>Fire-and-forget signals (Pub/Sub) and short-window in-RAM logs (Streams, added in Redis 5.0, 2018).</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis Ch.8</a> (published)</td>
    </tr>
    <tr>
      <td><strong>RabbitMQ &amp; Spring Events</strong></td>
      <td>AMQP 0-9-1 exchange routing (push-based queues deleting messages on ACK) and in-process Spring events/outbox.</td>
      <td><a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.3–14.5</a> (published)</td>
    </tr>
    <tr>
      <td><strong>Amazon SQS / EventBridge</strong></td>
      <td>Cloud-managed work queues (Standard/FIFO + visibility timeout) with minimal operations overhead.</td>
      <td><a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">Cloud Fundamentals AWS 9.1</a> (published)</td>
    </tr>
    <tr>
      <td><strong>PostgreSQL WAL &amp; Replication</strong></td>
      <td>Relational source of truth and Write-Ahead Log — the foundation for Debezium CDC in Chapter 7.</td>
      <td><a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2–15.3</a> (published)</td>
    </tr>
    <tr>
      <td><strong>System Design &amp; Architecture</strong></td>
      <td>Capacity sizing and choosing queue vs log (System Design); domain boundaries, Event Sourcing, CQRS, and Saga patterns (Software Architecture).</td>
      <td><a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">Software Architecture 0.2</a> (Ch.8–9 upcoming)</td>
    </tr>
    <tr>
      <td><strong>Observability, Distributed Systems &amp; Large-Scale Ops</strong></td>
      <td>Tracing across queues, metrics/alerts, distributed consensus/partial failure theory, and million-user operations.</td>
      <td><a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a> (published); <a href="/courses/distributed-systems">Distributed Systems</a> &amp; <a href="/courses/van-hanh-he-thong-lon">Large-Scale Ops</a> (upcoming)</td>
    </tr>
  </tbody>
</table>

<p><strong>What you should know before starting (prerequisites):</strong> This course is self-contained from zero — whenever a concept from another course shows up, we explain it briefly in place — but you will move fastest if you already know:</p>
<ul>
  <li>One backend language: <a href="/courses/nodejs">Node.js</a> (TypeScript/Express — our primary track) or <a href="/courses/spring-boot">Spring Boot</a> (Java). Throughout this course, real client examples appear in <strong>both Node.js and Java/Spring Boot</strong>.</li>
  <li>SQL basics and transactions: <a href="/courses/postgresql">PostgreSQL</a> (needed for idempotent consumers in Chapter 4 and WAL/CDC in Chapter 7).</li>
  <li>Docker Compose basics: <a href="/courses/docker">Docker</a> (needed to run a local Kafka KRaft broker in Lesson 0.2 and Testcontainers in Chapter 6).</li>
  <li>Helpful background (optional): <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> and <a href="/courses/redis">Redis</a> Chapter 8.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Before</span><span class="lz-t">Backend + SQL + Docker</span><span class="lz-d"><a href="/courses/nodejs">Node.js</a> / <a href="/courses/spring-boot">Spring Boot</a>, <a href="/courses/postgresql">PostgreSQL</a>, <a href="/courses/docker">Docker</a>, plus <a href="/courses/background-jobs">Background Jobs</a> &amp; <a href="/courses/redis">Redis Ch.8</a>.</span></div>
  <div class="lz-step"><span class="lz-k">This Course</span><span class="lz-t">Kafka: Internals → Ops</span><span class="lz-d">Sec 0 (Why &amp; KRaft setup) → Ch 1–4 (Brokers, Producers, Consumers, Delivery) → Ch 5–8 (Schemas, Spring/Node, CDC, Streams) → Ch 9–11 (Production Ops, Interviews, Capstone).</span></div>
  <div class="lz-step"><span class="lz-k">Parallel / After</span><span class="lz-t">Observe, Architect &amp; Scale</span><span class="lz-d"><a href="/courses/observability-monitoring">Observability</a>, <a href="/courses/cloud-aws">AWS</a>, <a href="/courses/software-architecture">Software Architecture</a> (Ch.8–9 upcoming), and upcoming <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/van-hanh-he-thong-lon">Large-Scale Ops</a>.</span></div>
  <div class="lz-step"><span class="lz-k">Roadmaps</span><span class="lz-t">Career Tracks</span><span class="lz-d">Connects directly to <a href="/roadmap/backend">/roadmap/backend</a>, <a href="/roadmap/nodejs">/roadmap/nodejs</a>, <a href="/roadmap/java">/roadmap/java</a>, <a href="/roadmap/system-design">/roadmap/system-design</a>, <a href="/roadmap/data-engineer">/roadmap/data-engineer</a>, and <a href="/roadmap/software-architect">/roadmap/software-architect</a>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Putting Kafka on my 4-student team project running on one 6 GB VPS to make my CV look senior."</strong> Interviewers spot resume-driven development in thirty seconds. If you add Kafka without a genuine reason (multiple independent consumers, replay, high write throughput, or CDC), they will ask "Why did you not just use PostgreSQL or BullMQ?" and watch the design collapse. Learn Kafka deeply here so you can build the course capstone and answer hard questions — and also know when to say "No, Kafka is overkill here" (the focus of <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Lesson 0.9</a>).</p></div>

<h3>6. What you can build after this course, career paths, and the course-long project</h3>
<p><strong>What you will actually be able to do:</strong> By the end of Chapter 11, you will explain Kafka's storage and replication internals clearly, run a local KRaft cluster via Docker Compose, build production-minded producers and consumers in both Node.js (KafkaJS / <code>@confluentinc/kafka-javascript</code>) and Java (Spring for Apache Kafka), choose partition keys and counts with math rather than guesses, prevent lost or duplicate writes using idempotent consumers and transactions, stream changes out of PostgreSQL with Debezium CDC and the outbox pattern, monitor consumer lag and broker health, and defend your design in technical interviews.</p>
<p><strong>Where this skill lands jobs:</strong> Kafka sits at the core of three major career tracks — <strong>Backend Developer</strong> (Node.js or Java/Spring Boot microservices), <strong>Data Engineer</strong> (real-time ingestion into warehouses and lakehouses), and <strong>Platform Engineer / SRE</strong> (operating clusters, tuning lag/disks, enforcing ACLs/TLS). In Vietnam's software market — including enterprise outsourcing teams in banking, fintech, telecom, and e-commerce — Kafka frequently appears as the event backbone connecting Java and Node.js services.</p>

<p><strong>Your course-long project — Event-Driven LabFlow (Milestones 0 → 11):</strong> Theory fades unless you attach every chapter to one growing system. Throughout this course, each chapter ends with a hands-on <strong>Lab + Project Milestone</strong> evolving <strong>Event-Driven LabFlow</strong> (room booking, equipment loans, IoT sensors, notifications) into a full multi-service capstone:</p>

<table>
  <thead>
    <tr>
      <th>Chapter</th>
      <th>Project Milestone on Event-Driven LabFlow</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><strong>Section 0</strong></td><td>Map LabFlow events (room booking, equipment loan/return, IoT sensors, notifications) + decide which flows truly need Kafka vs a work queue.</td></tr>
    <tr><td><strong>Chapter 1</strong></td><td>Build your own mini append-only log with partitions and per-partition offsets from scratch.</td></tr>
    <tr><td><strong>Chapter 2</strong></td><td>Write the booking event producer and choose partition keys to keep per-booking order.</td></tr>
    <tr><td><strong>Chapter 3</strong></td><td>Build a notification consumer group and measure consumer lag across partitions.</td></tr>
    <tr><td><strong>Chapter 4</strong></td><td>Guarantee safe delivery for late-return penalty fees (zero lost fees, zero double charges).</td></tr>
    <tr><td><strong>Chapter 5</strong></td><td>Design the event catalog, topic naming conventions, and versioned schemas.</td></tr>
    <tr><td><strong>Chapter 6</strong></td><td>Connect one Spring Boot service and one Node.js service over the same Kafka topics + Testcontainers tests.</td></tr>
    <tr><td><strong>Chapter 7</strong></td><td>Implement Transactional Outbox + PostgreSQL WAL logical decoding / Debezium CDC.</td></tr>
    <tr><td><strong>Chapter 8</strong></td><td>Compute real-time lab room utilization statistics over time windows.</td></tr>
    <tr><td><strong>Chapter 9</strong></td><td>Build a monitoring dashboard (lag, under-replicated partitions) and an incident runbook.</td></tr>
    <tr><td><strong>Chapter 10</strong></td><td>Write a technology selection matrix (Kafka vs RabbitMQ/Redis/SQS/Pulsar) and your interview story.</td></tr>
    <tr><td><strong>Chapter 11 (Capstone)</strong></td><td>Build and break-test a complete multi-service event-driven order system running locally via Docker Compose (<a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">11.1</a>–<a href="/courses/kafka/learn?lessonSlug=kafka-11-4-tong-ket">11.4</a>).</td></tr>
  </tbody>
</table>

<p><strong>Pick a capstone domain that excites you (5 suggested themes + custom option):</strong> You can stick with LabFlow or apply the exact same 11 milestones to any of these domains:</p>
<ol>
  <li><strong>Event-Driven LabFlow (default):</strong> Lab booking, equipment checkout, IoT sensor alerts, late-fee billing, and notifications.</li>
  <li><strong>FlashSaleShop (E-commerce):</strong> Order creation → inventory reservation → payment confirmation → shipping updates → real-time sales window analytics.</li>
  <li><strong>RidePulse (Mini ride-hailing / delivery):</strong> Driver GPS telemetry stream, trip matching, fare calculation, and surge-zone window counts.</li>
  <li><strong>MiniBank Ledger (Fintech &amp; audit):</strong> Wallet transfers, idempotent settlement, suspicious-velocity fraud window alerts, and immutable audit trail.</li>
  <li><strong>CampusPulse (Social &amp; activity feed, like an expanded <code>cuongthai.com</code>):</strong> Post publication, multi-channel notifications, CDC search indexing, and per-minute view counters.</li>
  <li><strong>Custom domain (self-chosen):</strong> Propose your own system — as long as it has at least <strong>3 independent consumer groups</strong>, at least <strong>1 entity flow requiring strict per-key order</strong>, and at least <strong>1 PostgreSQL-to-Kafka synchronization flow</strong>.</li>
</ol>
<div class="callout ok"><p><strong>Action before you leave Section 0:</strong> Pick one of the themes above (or draft your own) and <strong>register your capstone project topic</strong> in your study notes / project tracker before starting <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a>. Every milestone from Chapter 1 to Chapter 11 will build directly onto the topic you choose today.</p></div>

<h3>How teams run Kafka in production companies</h3>
<p>Running Kafka on a laptop takes one command; operating it safely for a company takes strict engineering habits that interviewers immediately recognize:</p>
<ul>
  <li><strong>Topic naming conventions &amp; schema review:</strong> Teams enforce structured names (such as <code>&lt;domain&gt;.&lt;entity&gt;.&lt;event&gt;.v1</code> or Cloudflare's one-Protobuf-per-topic rule) and review schema changes in pull requests before anything reaches production.</li>
  <li><strong>Topics managed as code (IaC / GitOps):</strong> Production clusters turn <code>auto.create.topics.enable=false</code> so a typo in code never creates a phantom 1-partition topic. Topics, partition counts, retention, and ACLs are created via Terraform or GitOps PRs — never clicked manually in a UI.</li>
  <li><strong>Clear topic ownership &amp; event contracts:</strong> Every topic has one owning team and a documented event contract (fields, key choice, schema evolution rules, retention) so consuming teams know what will never break silently.</li>
  <li><strong>Lag monitoring, alerts &amp; runbooks:</strong> Teams alert on sustained consumer lag growth, stuck offsets (Cloudflare's 2023 lesson), under-replicated partitions, and broker disk usage — backed by written runbooks for lag spikes, rebalance storms, and disk-full emergencies.</li>
  <li><strong>Automated CI tests &amp; safe upgrades:</strong> Integration tests run against real ephemeral Kafka containers using Testcontainers in CI, brokers are upgraded via rolling restarts one node at a time, and every microservice gets its own least-privilege SASL identity and ACLs.</li>
</ul>

<h3>What interviewers will ask</h3>
<p>Here are four opening Kafka questions graded from internship to senior backend interviews — along with how to answer concisely, what the interviewer will ask next, and the trap that trips candidates up:</p>
<ol>
  <li><strong>[Intern / Fresher] "How is Kafka different from RabbitMQ or BullMQ, and when would you NOT use Kafka?"</strong>
    <br /><em>Model answer:</em> RabbitMQ and BullMQ are work queues where a message is usually removed after a worker acknowledges it — great for delayed jobs, priorities, and per-job retries. Kafka is a disk-backed append-only log where reading does not delete records, so multiple independent consumer groups can read the same stream at their own speed and replay history. I would not use Kafka for a small single-service app or jobs requiring arbitrary scheduling/cancellation.
    <br /><em>Follow-up "why" probe:</em> "Why is arbitrary per-job delay awkward on a Kafka partition?" (Because a partition is strictly sequential; holding up one record blocks every record behind it in that partition.)
    <br /><em>Common mistake:</em> Saying "Kafka is just a faster RabbitMQ" without mentioning the append-only log model, independent consumer offsets, or replay.</li>
  <li><strong>[Intern / Junior] "Why does Kafka guarantee ordering only within a single partition instead of across an entire topic?"</strong>
    <br /><em>Model answer:</em> A topic is split into multiple partitions so different brokers and different consumers in a group can process records in parallel. Because each partition is read independently at slightly different speeds, global ordering across partitions cannot be guaranteed without a single global lock that would destroy parallelism. To keep order for one entity (like one order ID), we pass that entity ID as the message key so all its events land in the same partition.
    <br /><em>Follow-up "why" probe:</em> "What happens to ordering if you increase a keyed topic's partition count from 3 to 6 while traffic is live?" (The modulo <code>hash(key) % N</code> changes, so new events for an active key may jump to a different partition while older events remain on the old one.)
    <br /><em>Common mistake:</em> Claiming "Kafka guarantees global FIFO order by timestamp across the whole topic."</li>
  <li><strong>[1–2 years] "How do you prevent both losing messages and processing duplicates in Kafka?"</strong>
    <br /><em>Model answer:</em> On the producer/broker side, use <code>acks=all</code>, <code>enable.idempotence=true</code> (default in Java <code>kafka-clients</code> 3.0+/4.x; set explicitly in KafkaJS), replication factor 3, and <code>min.insync.replicas=2</code> (at least 2 in-sync replicas must finish writing before confirming success; <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Ch.1</a>) so committed writes survive a broker crash and network retries do not create broker duplicates. On the consumer side, disable blind early <code>auto-commit</code> (saving offsets automatically on a timer before business logic finishes; <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Ch.3</a>), commit offsets only <em>after</em> durable processing, and make the consumer idempotent (safe to process the same event twice without double effects, e.g., recording processed event IDs in a PostgreSQL table with a <code>UNIQUE</code> constraint inside the same transaction; <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Ch.4</a>).
    <br /><em>Follow-up "why" probe:</em> "If Kafka has transactions and exactly-once semantics, why do we still need an idempotent consumer when writing to PostgreSQL?" (Kafka's built-in EOS only covers Kafka → Kafka read-process-write loops, not external side effects like PostgreSQL or email APIs.)
    <br /><em>Common mistake:</em> Answering "Just turn on <code>enable.idempotence=true</code> and you have end-to-end exactly-once everywhere."</li>
  <li><strong>[3+ years] "Consumer lag on a critical topic is climbing rapidly in production — walk me through your diagnosis."</strong>
    <br /><em>Model answer:</em> First check whether lag is growing on <em>all</em> partitions (slow downstream DB/API, traffic spike, or under-provisioned consumers) or on just <em>one</em> partition — caused by a <strong>hot key</strong> (one skewed key sending most traffic to a single partition; <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Ch.2</a>), a <strong>poison-pill record</strong> (a malformed message that keeps crashing and looping retries; <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Ch.4</a>), or one silently stuck consumer. Verify whether committed offsets are moving at all (Cloudflare's liveness lesson), check for <strong>rebalance</strong> loops (the group repeatedly reassigning partitions) triggered when processing exceeds <code>max.poll.interval.ms</code> (the max gap between two <code>poll()</code> calls before a consumer is presumed dead; <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Ch.3</a>), and inspect broker health such as <strong>under-replicated partitions</strong> (follower replicas falling behind the leader; <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Ch.9</a>) and disk I/O. Only scale consumer instances up to the partition count — adding more consumers than partitions leaves extra instances idle.
    <br /><em>Follow-up "why" probe:</em> "If all partitions are lagging because downstream PostgreSQL is saturated, will adding more Kafka partitions fix it?" (No — adding consumers/partitions pushes even more concurrent writes into an already saturated database.)
    <br /><em>Common mistake:</em> Immediately answering "Just add more consumer pods" without checking partition count, single-partition hot spots, or downstream bottlenecks.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run Demo 1: <code>node chay/kafka-0-8-bat-dau-tai-day/01-mo-phong-so-giao-ca-spaghetti-vs-kafka.mjs</code>. Modify <code>DOWN_FROM = 5</code> and <code>DOWN_TO = 34</code> in a temporary copy (or inspect the script) and calculate by hand what <code>analytics-service</code>'s peak lag and direct-push loss become before verifying.</li>
    <li>Run Demo 2: <code>node chay/kafka-0-8-bat-dau-tai-day/02-mo-phong-hong-khi-cau-hinh-sai.mjs</code>. Note the exact difference in lost and duplicate counts across the three producer configurations and between <code>auto.offset.reset=latest</code> vs <code>earliest</code>.</li>
    <li>Pick your course-long capstone theme (Event-Driven LabFlow, one of the 4 variants, or your custom domain) and write down 4 event names in past tense (e.g., <code>BOOKING_CREATED</code>, <code>EQUIPMENT_RETURNED_LATE</code>) along with at least 3 independent consumer groups that need those events.</li>
    <li>Open the official <a href="https://kafka.apache.org/powered-by" target="_blank" rel="noopener">Powered By Apache Kafka</a> page and note two real-world use cases outside your own domain.</li>
  </ol>
  <p><strong>Done when:</strong> both Node.js scripts execute cleanly with <code>[MÔ PHỎNG — không phải Kafka thật]</code>, you can explain in one sentence why reading a Kafka record does not delete it, you know the difference between <code>auto.offset.reset=latest</code> and <code>earliest</code>, and you have written down your registered capstone topic with 4 events and 3 consumer groups.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Append-Only Log</span><span class="v">An immutable sequence of records where new events are only added to the tail and old records are never edited in place.</span></div>
  <div class="kv"><span class="k">Topic</span><span class="v">A named logical event ledger (e.g., <code>labflow.bookings</code>) that producers write to and consumer groups subscribe to.</span></div>
  <div class="kv"><span class="k">Partition</span><span class="v">One ordered physical sub-log inside a topic; the fundamental unit of parallelism and strict ordering in Kafka.</span></div>
  <div class="kv"><span class="k">Offset</span><span class="v">The immutable, monotonically increasing line number (0, 1, 2, …) assigned to each record inside its partition.</span></div>
  <div class="kv"><span class="k">Consumer Group</span><span class="v">A set of cooperating consumer instances that split a topic's partitions and track one independent committed offset per partition.</span></div>
  <div class="kv"><span class="k">Consumer Lag</span><span class="v">The number of unread records waiting: <code>Lag = Log-End-Offset − Committed Offset</code>, where <code>Log-End-Offset</code> is the next offset to be written at the tail of the partition and <code>Committed Offset</code> is the next offset the group will read.</span></div>
  <div class="kv"><span class="k">KRaft</span><span class="v">Kafka's built-in consensus mode (KIP-500) that replaced Apache ZooKeeper completely starting in Kafka 4.0.0.</span></div>
  <div class="kv"><span class="k">Retention</span><span class="v">The time or size policy (broker default 7 days / 168 hours) controlling how long Kafka keeps log segments on disk regardless of reads.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Apache Kafka is a distributed <strong>append-only event log</strong> — like a shift handover ledger where reading a line never deletes it, allowing many independent consumer groups to read at their own pace and replay history.</li>
  <li>Born at LinkedIn (~2010) by Jay Kreps, Neha Narkhede, and Jun Rao to replace N×M spaghetti pipelines, Kafka entered Apache in 2011, graduated in 2012, dropped ZooKeeper completely in 4.0.0 (18/03/2025), and is at <strong>4.4.0</strong> (22/10/2026).</li>
  <li>Misconfiguration bites fast: default <code>auto.offset.reset=latest</code> makes a brand-new group skip pre-existing history, and <code>acks=0</code> silently loses records; Kafka 4.x Java <code>kafka-clients</code> defaults (<code>acks=all</code> + <code>enable.idempotence=true</code>; set explicitly in KafkaJS) protect broker writes, while end-to-end safety still requires idempotent consumers.</li>
  <li>Organizations such as Cloudflare (14 clusters, ~330 nodes, 1T+ messages over 8 years) run Kafka as an inter-service backbone, while smaller single-VPS apps like <code>cuongthai.com</code> do not need Kafka yet (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Lesson 0.9</a>).</li>
  <li>Kafka complements — rather than replaces — PostgreSQL (queries/source of truth) and BullMQ/SQS (delayed/priority work queues).</li>
  <li>Choose and register your capstone theme now (Event-Driven LabFlow or one of the variants) so every milestone from Chapter 1 to Chapter 11 builds a portfolio-ready system.</li>
</ul>

<h3>📚 Official references and further reading</h3>
<p><strong>Recommended books (read alongside the course):</strong></p>
<ul>
  <li><em>Kafka: The Definitive Guide</em> (2nd Edition) — Gwen Shapira, Todd Palino, Rajini Sivaram, Krit Petty (O'Reilly).</li>
  <li><em>Designing Data-Intensive Applications</em> — Martin Kleppmann (O'Reilly), especially Chapter 11 on Stream Processing and event logs.</li>
</ul>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">The authoritative reference for architecture, KRaft, APIs, and the complete broker/producer/consumer configuration tables.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/powered-by" target="_blank" rel="noopener">
  <span class="lc-ico">🌍</span>
  <span class="lc-body"><span class="lc-title">Powered By Apache Kafka</span><span class="lc-sub">Official directory of organizations using Apache Kafka across industries and their documented use cases.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer</span><span class="lc-sub">Practical guides, architecture patterns, and tutorials maintained by the company founded by Kafka's creators.</span></span>
</a>
<a class="link-card" href="https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Confluent Blog (2017) — Exactly-once Semantics in Apache Kafka</span><span class="lc-sub">The original engineering explanation of idempotent producers and Kafka transactions introduced in 0.11.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Official reference for <code>KafkaTemplate</code>, <code>@KafkaListener</code>, <code>DefaultErrorHandler</code>, and <code>@RetryableTopic</code>.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation (Node.js)</span><span class="lc-sub">Pure-JavaScript Kafka client documentation used in Node.js examples (always check repository maintenance before adopting in production).</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka JavaScript Client</span><span class="lc-sub">Official <code>@confluentinc/kafka-javascript</code> client wrapping <code>librdkafka</code> with a KafkaJS-compatible API.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Debezium PostgreSQL Connector Reference</span><span class="lc-sub">How Debezium reads PostgreSQL WAL via logical decoding (<code>pgoutput</code>) into Kafka topics (Chapter 7).</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html" target="_blank" rel="noopener">
  <span class="lc-ico">📮</span>
  <span class="lc-body"><span class="lc-title">Debezium Outbox Event Router</span><span class="lc-sub">Single Message Transform turning a PostgreSQL outbox table into clean domain events on Kafka (Lesson 7.3).</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/logicaldecoding.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Docs — Logical Decoding</span><span class="lc-sub">The PostgreSQL WAL mechanism that makes change data capture into Kafka possible.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (19/07/2022) — Processing 1 Trillion Inter-Service Messages</span><span class="lc-sub">Real production scale since 2014: 14 clusters, ~330 nodes, Protobuf-per-topic rules, and Kafka Connect.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) — Automatic Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Why TCP-only liveness probes miss stuck consumers and how offset/lag-based health checks fix it.</span></span>
</a>
<p class="note-ct"><strong>Next up:</strong> <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Start here (2/2) — When you need Kafka and when you do not</a> — see how direct API calls break under scale, why most student projects should skip Kafka, and get your weekly study plan.</p>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2) · Vì sao có Kafka</span>
<h2>Trước khi gõ lệnh broker đầu tiên, hãy hiểu Apache Kafka thật ra là gì — một cuốn sổ chỉ ghi thêm — và vì sao hệ thống lớn nào cũng cần nó</h2>
<p class="lead">Chào mừng bạn tới khoá Apache Kafka. Có thể bạn đã thấy chữ "Kafka" dày đặc trong tin tuyển dụng backend, sơ đồ thiết kế hệ thống hay yêu cầu thực tập, và tự hỏi: "Mình đã có PostgreSQL và Redis rồi, sao công ty lớn còn phải dựng thêm Kafka làm gì?" Trong khoảng hai mươi lăm phút, bạn sẽ hiểu Kafka bằng hình ảnh đời thường, nắm lịch sử từ LinkedIn năm 2010–2011 tới Apache Kafka 4.4.0, tự tay chạy hai mô phỏng thuần Node.js để thấy cả sức mạnh lẫn cú hỏng khi cấu hình sai, biết các tổ chức lớn đang dùng thật ra sao, nhìn trọn bản đồ kết nối với các khoá khác trên web, và chọn đề tài dự án xuyên suốt khoá cho riêng mình.</p>
<p>Bài này và <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Bắt đầu tại đây (2/2) — Khi nào cần Kafka và khi nào không</a> là cánh cửa bước vào khoá học. Ở bài 1/2 này bạn nắm bức tranh tổng thể và mô hình tư duy; sang bài 2/2 bạn sẽ thấy gọi API trực tiếp vỡ ra sao khi tải lớn, vì sao phần lớn đồ án sinh viên <em>chưa cần</em> Kafka, và nhịp học mỗi tuần để đi tới cuối khoá. Tiếp theo, <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Bài 0.1</a> phân tích kỹ ba mô hình hàng đợi / pub/sub / nhật ký từ góc Kafka, và <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> dựng một cụm Kafka 4.4.0 chế độ KRaft chạy thật trên máy bạn bằng Docker Compose.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5 — Chọn: Pub/Sub, Stream, list hay một broker thật</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3 — Hàng đợi, nhật ký và pub/sub</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">Software Architecture 0.2 — Khoá nào sở hữu chủ đề nào</a>: bạn đã biết ở mức thiết kế sự khác nhau giữa hàng đợi công việc, phát–nghe (pub/sub) và nhật ký chỉ ghi thêm, cũng như ranh giới giữa hạ tầng với mô hình miền. Bài này không giảng lại các bảng so sánh hay demo đó — mà đi thẳng vào bản thân Apache Kafka: hình ảnh cuốn sổ đời thường, lịch sử từ LinkedIn tới KRaft 4.4.0, ai dùng thật, học xong làm được gì và lộ trình dự án xuyên suốt khoá.</p></div>

<h3>1. Kafka là gì bằng lời đời thường — cuốn sổ giao ca chỉ được ghi thêm</h3>
<p>Tạm gác định nghĩa hàn lâm sang một bên. Hãy tưởng tượng một quầy trực bệnh viện hoặc nhà máy có đặt một <strong>cuốn sổ giao ca</strong> thật dày. Mỗi khi có việc quan trọng xảy ra — một sinh viên đặt phòng lab, một cảm biến nhiệt độ vượt ngưỡng, một khoản phí trả muộn được ghi nhận — nhân viên chỉ việc ghi thêm một dòng mới vào cuối trang kèm số thứ tự tăng dần. Không ai được tẩy xoá, sửa đè hay xé trang của hôm qua. Đúng một nguyên tắc đó — <strong>nhật ký chỉ ghi thêm</strong> (append-only log — chỉ nối vào đuôi, không sửa quá khứ) — chính là trái tim của Apache Kafka.</p>
<p>Bây giờ hãy tưởng tượng có năm bộ phận độc lập cùng cần biết chuyện gì vừa xảy ra: <strong>đội gửi thông báo</strong> (email/app), <strong>đội thống kê</strong> (vẽ biểu đồ), <strong>đội tìm kiếm</strong> (đánh chỉ mục), <strong>đội kiểm toán</strong> (lưu bằng chứng đối soát), và tháng sau có thêm <strong>đội chống gian lận</strong> mới thành lập. Nếu dùng <strong>hàng đợi công việc</strong> (work queue — như BullMQ hay Amazon SQS, học kỹ ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Queues &amp; Background Jobs</a>), mỗi phiếu việc giống tờ order kẹp trên thanh bếp: một đầu bếp rút xuống nấu xong là vứt đi — đội khác không đọc lại được. Ngược lại, với <strong>nhật ký sự kiện</strong> (event log) của Kafka, <strong>đọc một dòng KHÔNG xoá dòng đó đi</strong>: mỗi đội tự kẹp một chiếc đánh dấu trang riêng, đọc theo tốc độ của riêng mình, thậm chí khi sửa xong bug còn lật ngược kẹp đánh dấu về sáng hôm qua để đọc lại từ đầu (replay — phát lại).</p>
<p>Gần như toàn bộ thuật ngữ cốt lõi của Kafka đều ánh xạ trực tiếp sang hình ảnh cuốn sổ giao ca này:</p>
<ul>
  <li><strong>Broker (máy chủ Kafka):</strong> một máy chủ trong cụm Kafka chịu trách nhiệm lưu giữ các quyển sổ partition trên đĩa và phục vụ yêu cầu đọc/ghi từ client (một cụm production chạy nhiều broker phối hợp với nhau, học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a>).</li>
  <li><strong>Topic (chủ đề):</strong> tên của một cuốn sổ dành riêng cho một loại sự kiện — ví dụ <code>labflow.bookings</code> cho sự kiện đặt phòng lab, hay <code>labflow.iot.telemetry</code> cho dữ liệu cảm biến.</li>
  <li><strong>Partition (phân mảnh):</strong> tách một cuốn sổ đông người dùng thành nhiều quyển đánh số (<code>P0</code>, <code>P1</code>, <code>P2</code>) để nhiều người ghi và nhiều người đọc song song. Thứ tự chặt chẽ chỉ giữ <em>trong từng quyển riêng lẻ</em>, không đảm bảo xuyên nhiều quyển (mổ xẻ bằng mô phỏng ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a>).</li>
  <li><strong>Offset (vị trí dòng):</strong> số dòng tăng dần bất biến (<code>0, 1, 2, …</code>) nằm bên trong một partition cụ thể.</li>
  <li><strong>Producer (bên phát sự kiện):</strong> bất kỳ dịch vụ nào ghi thêm dòng sự kiện mới vào topic.</li>
  <li><strong>Consumer group (nhóm tiêu thụ) &amp; committed offset (mốc đã xác nhận):</strong> một tổ đọc sổ chia nhau mỗi người giữ vài quyển, và lưu một chiếc kẹp đánh dấu cho từng quyển — chính là <strong>committed offset</strong>, ghi nhớ <em>số dòng kế tiếp</em> tổ đó sẽ đọc.</li>
  <li><strong>Replication (nhân bản) &amp; ISR (In-Sync Replicas — các bản sao đồng bộ kịp):</strong> các bản chép dự phòng đặt ở phòng khác (máy chủ broker khác) luôn chép kịp bản chính để một máy cháy ổ cứng cũng không mất dòng nào đã ghi nhận.</li>
  <li><strong>Retention (thời hạn lưu giữ):</strong> quy định huỷ sổ cũ theo thời gian (mặc định broker của Kafka là <code>log.retention.hours=168</code>, tức 7 ngày) hoặc theo dung lượng, thay vì xoá ngay khi có người vừa đọc xong.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Producer (Bên phát)</span><span class="lz-v">Web API, cổng IoT và bộ <strong>CDC</strong> (Change Data Capture — cơ chế bắt từng thay đổi thêm/sửa/xoá từ nhật ký CSDL chuyển thành sự kiện) ghi thêm các bản ghi bất biến (key + value + timestamp + headers) vào topic theo chủ đề.</span></div>
  <div class="lz-layer"><span class="lz-k">Cụm Kafka (Broker)</span><span class="lz-v">Tập hợp máy chủ broker lưu nhật ký chia partition tuần tự trên đĩa, nhân bản sang các broker khác (ISR) và tự điều phối nội bộ bằng KRaft.</span></div>
  <div class="lz-layer"><span class="lz-k">Consumer Group (Các tổ đọc)</span><span class="lz-v">Nhiều dịch vụ độc lập (email, thống kê, tìm kiếm, kiểm toán) mỗi nhóm giữ kẹp offset riêng theo từng partition, đọc theo tốc độ riêng mà không xoá dữ liệu.</span></div>
  <div class="lz-layer"><span class="lz-k">Hệ thống đích</span><span class="lz-v">CSDL, chỉ mục tìm kiếm, kho dữ liệu phân tích, hệ cảnh báo và microservice đồng bộ từ cùng một xương sống sự kiện.</span></div>
</div>

<p><strong>Nếu… thì sao?</strong> Hình dung nhóm bạn làm <strong>LabFlow</strong> (dự án xuyên suốt khoá: đặt phòng lab, mượn thiết bị, cảm biến IoT, thông báo). Hôm nay khi sinh viên đặt Phòng A301, API Đặt phòng chỉ ghi PostgreSQL rồi gửi một email. Sáu tháng sau, nhà trường đòi thêm biểu đồ mức dùng phòng thời gian thực, tin nhắn Telegram báo kỹ thuật viên phòng lab, tìm kiếm toàn văn đơn đặt phòng và sổ kiểm toán hằng tuần. Nếu API Đặt phòng gọi thẳng HTTP đồng bộ tới cả bốn dịch vụ kia ngay trong request đặt phòng, chỉ cần máy chủ thống kê chậm 3 giây là sinh viên đứng chờ quay vòng, còn lúc dịch vụ tìm kiếm deploy mất 2 phút thì mọi sự kiện phát ra trong 2 phút đó mất trắng. Đặt một cuốn sổ sự kiện chỉ ghi thêm ở giữa giúp tách hẳn bên <em>phát ra sự thật</em> (<code>BOOKING_CREATED</code>) khỏi mọi bên <em>phản ứng</em> với sự thật đó — hôm nay lẫn sáu tháng sau. (Sự khác biệt chi tiết giữa hàng đợi, pub/sub và nhật ký được đào sâu ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Bài 0.1</a>.)</p>

<h3>2. Lịch sử ra đời — từ nỗi đau N×M ở LinkedIn 2010–2011 tới Apache Kafka 4.4.0</h3>
<p>Kafka không sinh ra từ lý thuyết phòng lab. Khoảng năm <strong>2010</strong> tại <strong>LinkedIn</strong>, ba kỹ sư <strong>Jay Kreps</strong>, <strong>Neha Narkhede</strong> và <strong>Jun Rao</strong> đối mặt với một mớ bòng bong vận hành: hàng chục dịch vụ backend và luồng theo dõi hành vi người dùng nối chéo trực tiếp sang CSDL, cụm tìm kiếm, kho Hadoop và hệ giám sát. Cứ thêm một nguồn dữ liệu hay một hệ thống đích mới là phải viết thêm hàng loạt đường nối riêng — biến kiến trúc <code>N</code> nguồn × <code>M</code> đích thành mạng nhện <code>N × M</code> mong manh. Các hàng đợi tin nhắn truyền thống lúc đó không gánh nổi lưu lượng dòng sự kiện khổng lồ kèm nhu cầu giữ lịch sử nhiều ngày.</p>
<p>Ý tưởng đột phá của họ là xây một cuốn nhật ký phân tán ghi tuần tự xuống đĩa làm trục trung tâm: mọi nguồn chỉ ghi MỘT lần vào Kafka, mọi đích tự đọc độc lập từ Kafka, rút gọn <code>N × M</code> đường nối chéo xuống còn <code>N + M</code>. LinkedIn mở mã nguồn Kafka năm <strong>2011</strong> và đưa vào <strong>Apache Incubator</strong> cùng năm đó; năm <strong>2012</strong> Kafka trở thành <strong>dự án cấp cao của Apache</strong> (Apache Top-Level Project). Năm <strong>2014</strong>, cả ba tác giả đồng sáng lập công ty <strong>Confluent</strong> để phát triển hệ sinh thái và dịch vụ đám mây quanh Kafka. (Theo lời Jay Kreps, cái tên Kafka được đặt theo nhà văn Franz Kafka vì đây là hệ thống tối ưu cho việc "ghi" — một giai thoại thú vị để nhớ tên hơn là quy tắc kỹ thuật.)</p>
<p>Trong hơn một thập kỷ sau đó, Kafka tiến hoá từ một cuốn sổ ghi nhanh thành cả một nền tảng xử lý luồng sự kiện. Một điểm khác biệt rất dễ gây bối rối khi đọc tài liệu cũ trên mạng là <strong>Apache ZooKeeper</strong> — dịch vụ điều phối cụm rời mà Kafka trước bản 4.0 bắt buộc phải dựng kèm để theo dõi broker nào đang sống và broker nào làm trưởng (leader) cho từng partition. Vận hành song song hai hệ phân tán tốn gấp đôi công sức, nên Kafka tự tích hợp cơ chế đồng thuận riêng tên là <strong>KRaft</strong> (Kafka Raft — bộ tự điều phối nằm sẵn trong Kafka) và bỏ hẳn ZooKeeper từ bản 4.0.0. Trong các mốc bên dưới, <strong>KIP</strong> là viết tắt của <em>Kafka Improvement Proposal</em> (mã đề xuất cải tiến chính thức của Apache Kafka):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">2010–2012 · LinkedIn → Dự án cấp cao Apache</div><div class="lz-nsub">Ra đời ở LinkedIn (~2010), mở mã nguồn &amp; vào Apache Incubator (2011), thành dự án cấp cao Apache (2012); ba tác giả lập Confluent năm 2014.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kafka 0.8 → 0.11 (2017) · Nhân bản, Connect, Streams &amp; EOS</div><div class="lz-nsub">0.8 thêm nhân bản (replication); 0.9 thêm Kafka Connect, bảo mật SSL/SASL/ACL và lưu offset vào topic nội bộ <code>__consumer_offsets</code>; 0.10 thêm Kafka Streams và timestamp trong bản ghi; 0.11 (2017) thêm producer <strong>idempotent</strong> (tính luỹ đẳng — gửi/xử lý lặp lại nhiều lần kết quả vẫn y hệt một lần, không sinh bản trùng) và transaction cho <strong>EOS</strong> (Exactly-Once Semantics — ngữ nghĩa xử lý đúng một lần).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kafka 2.3 → 3.3 · Mặc định an toàn hơn &amp; bước đệm KRaft</div><div class="lz-nsub">2.3/2.4 thêm <strong>static membership</strong> (giữ định danh consumer khi khởi động lại nhanh để tránh xáo trộn; KIP-345), <strong>cooperative rebalancing</strong> (chia lại chỉ các partition cần đổi thay vì dừng cả nhóm; KIP-429) và <strong>follower fetching</strong> (đọc từ bản sao gần nhất để giảm băng thông liên vùng; KIP-392); 2.8 ra mắt bản thử KRaft (KIP-500); 3.0 đổi mặc định producer của Java <code>kafka-clients</code> sang <code>acks=all</code> + <code>enable.idempotence=true</code> (KIP-679); 3.3 đánh dấu KRaft sẵn sàng production cho cụm mới.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kafka 4.0.0 (18/03/2025) → 4.4.0 (22/10/2026) · Kỷ nguyên không ZooKeeper</div><div class="lz-nsub">4.0.0 bỏ hẳn Apache ZooKeeper (chỉ còn chế độ KRaft), đưa giao thức consumer group thế hệ mới (KIP-848, bật bằng <code>group.protocol=consumer</code>) lên <strong>GA</strong> (General Availability — bản chính thức cho production), và đổi <code>linger.ms</code> (số mili-giây producer nán lại để gom nhiều bản ghi thành lô lớn hơn) mặc định từ 0 thành 5 (KIP-1030). Hiện hành là <strong>Apache Kafka 4.4.0</strong> (phát hành 22/10/2026, ảnh Docker chính thức <code>apache/kafka:4.4.0</code>).</div></div></div>
</div>

<p><strong>Tận mắt nhìn thấy nỗi đau N×M và sức mạnh đọc lại của sổ chỉ ghi thêm.</strong> Trước khi đụng tới Docker, hãy chạy Demo 1 (<code>chay/kafka-0-8-bat-dau-tai-day/01-mo-phong-so-giao-ca-spaghetti-vs-kafka.mjs</code>) bằng Node.js thuần (Node 22+, không cần cài gói ngoài). Đây là <strong>mô phỏng</strong> đúng mô hình Kafka (không phải broker Kafka thật), so sánh việc nối thẳng 3 producer LabFlow sang 4 consumer với việc đi qua một cuốn sổ chỉ ghi thêm — trong lúc <code>analytics-service</code> tắt để deploy suốt 15 sự kiện và một dịch vụ thứ 5 (<code>fraud-detector</code>) bật lên <em>sau khi</em> cả 40 sự kiện đã trôi qua:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-0-8-bat-dau-tai-day/01-mo-phong-so-giao-ca-spaghetti-vs-kafka.mjs</span>
class AppendOnlyLedger {
  constructor(topic) {
    this.topic = topic;
    this.records = [];
    this.groupOffsets = new Map(); <span class="tok-comment">// groupId -&gt; offset KẾ TIẾP sẽ đọc</span>
  }
  append(event) {
    const offset = this.records.length;
    this.records.push({ offset, ...event });
    return offset;
  }
  registerGroup(groupId, autoOffsetReset = 'earliest') {
    const startOffset = autoOffsetReset === 'earliest' ? 0 : this.records.length;
    this.groupOffsets.set(groupId, startOffset);
  }
  pollAll(groupId) {
    const nextOffset = this.groupOffsets.get(groupId) ?? 0;
    const batch = this.records.slice(nextOffset);
    this.groupOffsets.set(groupId, nextOffset + batch.length);
    return batch;
  }
}</code></pre>

<p>Chạy từ thư mục làm việc hiện tại:</p>
<pre><code class="language-bash">node chay/kafka-0-8-bat-dau-tai-day/01-mo-phong-so-giao-ca-spaghetti-vs-kafka.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Đường ống N×M (Spaghetti) vs Cuốn sổ chỉ ghi thêm (Mô hình Kafka) ===

1) Đếm số đường nối tích hợp khi hệ thống mở rộng:
   3 producer × 4 consumer -&gt; Nối trực tiếp: 12 đường | Qua trục sổ sự kiện: 7 đường
   3 producer × 5 consumer -&gt; Nối trực tiếp: 15 đường | Qua trục sổ sự kiện: 8 đường
   10 producer × 10 consumer -&gt; Nối trực tiếp: 100 đường | Qua trục sổ sự kiện: 20 đường

2) So sánh kết quả sau 40 sự kiện (analytics-service tắt trong 15 sự kiện #15..#29; fraud-detector bật sau cùng):
Dịch vụ (Consumer Group) | Đẩy trực tiếp | Sổ chỉ ghi thêm | Ghi chú
-------------------------+---------------+-----------------+-------------------------------------------
email-notifier           |         40/40 |           40/40 | Nhận đủ
analytics-service        |         25/40 |           40/40 | Trực tiếp mất 15; Sổ lag đỉnh 15 rồi bù đủ
search-indexer           |         40/40 |           40/40 | Nhận đủ
audit-archive            |         40/40 |           40/40 | Nhận đủ
fraud-detector           |          0/40 |           40/40 | Mới tham gia: đọc lại 40/40, không sửa producer

3) Trạng thái sổ "labflow.events" sau khi cả 5 nhóm đọc xong:
   Số bản ghi còn giữ trong sổ: 40/40 (đọc KHÔNG xoá bản ghi)
   group=email-notifier     committedOffset=40 logEndOffset=40 lag=0
   group=analytics-service  committedOffset=40 logEndOffset=40 lag=0
   group=search-indexer     committedOffset=40 logEndOffset=40 lag=0
   group=audit-archive      committedOffset=40 logEndOffset=40 lag=0
   group=fraud-detector     committedOffset=40 logEndOffset=40 lag=0</div>

<p>Nhìn thẳng vào các con số (chạy trên máy soạn: macOS arm64, Node v26.8.1 — kết quả hoàn toàn tất định, máy bạn ra đúng y hệt các số đếm này): khi lên 10 producer × 10 consumer, nối trực tiếp cần tới <strong>100</strong> đường tích hợp trong khi trục sổ sự kiện chỉ cần <strong>20</strong>. Trong cửa sổ deploy tắt máy 15 sự kiện, đẩy trực tiếp làm <code>analytics-service</code> mất vĩnh viễn <strong>15/40</strong> sự kiện, còn sổ chỉ ghi thêm chỉ tích tụ <strong>lag đỉnh 15</strong> rồi tự đọc bù đủ <strong>40/40</strong> khi bật lại. Quan trọng hơn nữa: khi dịch vụ thứ 5 (<code>fraud-detector</code>) mới được triển khai sau cùng, nó chỉ cần đặt mốc bắt đầu ở offset 0 để đọc trọn <strong>40/40</strong> lịch sử mà không phải sửa một dòng code nào ở ba producer.</p>
<p>Tới <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>, bạn sẽ dựng chính cụm Apache Kafka 4.4.0 chế độ KRaft (không còn container ZooKeeper!) trên máy bằng ảnh Docker chính thức và lệnh CLI đi kèm (đoạn này không chạy trong bài — cần Docker và broker Kafka ở máy bạn, dựng ở Bài 0.2; hành vi tương đương của cuốn sổ đã chạy ở Demo 1 phía trên):</p>
<pre><code class="language-bash"><span class="tok-comment"># Xem trước Bài 0.2: ảnh chính thức Apache Kafka 4.4.0 (chế độ KRaft — không cần ZooKeeper!)</span>
docker run -d --name kafka -p 127.0.0.1:9092:9092 apache/kafka:4.4.0

<span class="tok-comment"># Tạo topic đầu tiên và kiểm tra bằng công cụ CLI đi kèm</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic labflow.events --partitions 3 --replication-factor 1
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic labflow.events</code></pre>
<p>Khi chạy các lệnh này ở máy bạn tại Bài 0.2, <code>--describe</code> sẽ in dòng tiêu đề gồm <code>Topic</code>, <code>TopicId</code>, <code>PartitionCount</code>, <code>ReplicationFactor</code>, tiếp theo là mỗi partition một dòng ghi rõ broker nào đang làm <code>Leader</code>, danh sách <code>Replicas</code> và <code>Isr</code>.</p>

<h3>3. Hỏng thế nào nếu cấu hình sai — và góc nhìn kẻ xấu</h3>
<p>Kafka nổi tiếng bền bỉ và chịu tải cao, nhưng người mới học vẫn rất hay làm mất dữ liệu hoặc trừ tiền hai lần ngay tuần đầu tiên vì hiểu nhầm hai nhóm cấu hình cốt lõi. Hãy tái hiện tận mắt cả hai cú hỏng đó bằng Demo 2 (<code>chay/kafka-0-8-bat-dau-tai-day/02-mo-phong-hong-khi-cau-hinh-sai.mjs</code>):</p>
<ul>
  <li><strong>Cú hỏng A — Để nguyên <code>auto.offset.reset=latest</code> (mặc định thật của Kafka) cho một nhóm kiểm toán mới:</strong> Khi một consumer group chưa từng lưu committed offset nào, <code>latest</code> bảo Kafka "nhảy thẳng tới đuôi sổ, bỏ qua hết những gì ghi trước đó". Nếu trong sổ đã có sẵn 25 sự kiện thu phí phạt trước khi <code>audit-service</code> khởi động, <code>audit-service</code> sẽ âm thầm bỏ sót cả 25 bản ghi mà không báo một dòng lỗi nào!</li>
  <li><strong>Cú hỏng B — Tắt lưới an toàn phía producer (<code>acks=0</code> hoặc tắt idempotence):</strong> Đặt <code>acks=0</code> ("bắn rồi quên") khiến producer không chờ broker xác nhận nên gói tin rớt sẽ mất im lặng. Đặt <code>acks=all</code> nhưng <em>tắt</em> <code>enable.idempotence</code> thì khi broker đã ghi xong nhưng gói ACK trả về bị rớt mạng, producer thử gửi lại sẽ sinh bản ghi trùng trong sổ. Từ Kafka 3.0 (và mặc định ở 4.x), thư viện Java chính thức <code>kafka-clients</code> bật sẵn <code>acks=all</code> cùng <code>enable.idempotence=true</code> (tính luỹ đẳng — gắn producer ID + số thứ tự để broker tự chặn trùng khi retry), trong khi <strong>KafkaJS trên Node.js vẫn mặc định <code>idempotent: false</code></strong> nên bạn phải truyền tường minh <code>{ idempotent: true }</code> (học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Bài 2.3</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>).</li>
</ul>

<pre><code class="language-bash">node chay/kafka-0-8-bat-dau-tai-day/02-mo-phong-hong-khi-cau-hinh-sai.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Hỏng thế nào nếu cấu hình sai (auto.offset.reset &amp; acks/idempotence) ===

Phần A — Nhóm mới "audit-service" bật lên khi sổ đã có sẵn 25 sự kiện phí phạt:
  auto.offset.reset=latest   (mặc định Kafka) -&gt; bắt đầu ở offset=25, đọc=0/25, bỏ sót=25
  auto.offset.reset=earliest (cấu hình đúng)  -&gt; bắt đầu ở offset=0, đọc=25/25, bỏ sót=0

Phần B — Gửi 25 sự kiện phí phạt (6 gói rớt lần đầu, 3 gói ACK timeout sau khi broker đã ghi):
Cấu hình Producer                         | Ghi vào sổ | Duy nhất | Mất | Trùng
------------------------------------------+------------+----------+-----+------
acks=0 (bắn rồi quên)                     |         19 |       19 |   6 |     0
acks=all, enable.idempotence=false        |         28 |       25 |   0 |     3
acks=all, enable.idempotence=true (4.x)   |         25 |       25 |   0 |     0</div>

<p>Hãy đọc kỹ bảng kết quả (đo trên máy soạn: macOS arm64, Node v26.8.1 — các số đếm hoàn toàn tất định): <code>auto.offset.reset=latest</code> bỏ sót sạch <strong>25/25</strong> sự kiện có sẵn; <code>acks=0</code> làm bốc hơi <strong>6/25</strong> sự kiện; <code>acks=all</code> thiếu idempotence sinh <strong>3</strong> bản ghi trùng; còn bộ mặc định an toàn của Java <code>kafka-clients</code> trên Kafka 4.x (<code>acks=all</code> + <code>enable.idempotence=true</code>) đạt đúng <strong>25/25 duy nhất, 0 mất, 0 trùng</strong>. (Lưu ý cực quan trọng cho Chương 4: producer idempotent chỉ khử trùng <em>lượt thử lại giữa producer và broker</em> trong một phiên; nếu consumer ghi xong vào PostgreSQL rồi sập trước khi commit offset, bạn vẫn bắt buộc phải làm consumer idempotent!)</p>
<p>Dưới đây là chính cấu hình đó khi viết bằng mã client thật ở cả Node.js (KafkaJS) lẫn Java (Spring for Apache Kafka) (không chạy trong bài — cần broker Kafka và thư viện client; hành vi tương đương đã chạy ở Demo 2 phía trên):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js (KafkaJS) — KafkaJS mặc định idempotent: false, nên phải truyền { idempotent: true } tường minh</span>
const producer = kafka.producer({ idempotent: true });
await producer.connect();
await producer.send({
  topic: 'labflow.penalties',
  acks: -1, <span class="tok-comment">// -1 trong KafkaJS tương ứng với acks=all</span>
  messages: [{ key: 'BK-201', value: JSON.stringify({ event: 'PENALTY_CHARGED', amountVnd: 50000 }) }],
});

const consumer = kafka.consumer({ groupId: 'audit-service' });
await consumer.connect();
await consumer.subscribe({ topics: ['labflow.penalties'], fromBeginning: true }); <span class="tok-comment">// tương đương auto.offset.reset=earliest</span>
await consumer.run({
  eachMessage: async ({ partition, message }) =&gt; {
    await auditService.recordPenalty(message.key?.toString(), message.value?.toString(), partition, message.offset);
  },
});</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java (Spring for Apache Kafka) — application.yaml đặt:</span>
<span class="tok-comment">// spring.kafka.producer.acks=all, spring.kafka.producer.properties.enable.idempotence=true,</span>
<span class="tok-comment">// spring.kafka.consumer.auto-offset-reset=earliest</span>
@KafkaListener(topics = "labflow.penalties", groupId = "audit-service")
public void onPenalty(ConsumerRecord&lt;String, String&gt; record) {
    <span class="tok-comment">// Chương 4 sẽ bổ sung bảng chống trùng trong PostgreSQL để an toàn đầu-cuối</span>
    auditService.recordPenalty(record.key(), record.value(), record.partition(), record.offset());
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi Kafka là CSDL thay PostgreSQL, hoặc là hàng đợi việc thay BullMQ.</strong> Có hai cú vấp tốn rất nhiều thời gian của người mới: (1) đòi truy vấn kiểu <code>WHERE studentId = 42 AND status = 'PAID'</code> trên Kafka — Kafka chỉ đọc tuần tự theo offset trong từng partition, không thể thay CSDL quan hệ; (2) cố nhét việc hẹn giờ tuỳ ý ("37 phút nữa gửi nhắc lịch, nếu người dùng bấm huỷ thì bỏ") vào Kafka — partition là dòng tuần tự chặt, giữ lại một việc chậm/trễ sẽ tắc toàn bộ các dòng phía sau nó. Hãy dùng BullMQ/SQS cho hàng đợi việc có hẹn giờ/ưu tiên, dùng PostgreSQL cho truy vấn, và dùng Kafka làm xương sống sự kiện cho nhiều dịch vụ.</p></div>

<p><strong>Góc kẻ xấu — kẻ tấn công làm gì khi cụm Kafka bị để hở?</strong> Vì Kafka thường nằm trong "mạng nội bộ", không ít đội để cổng <code>9092</code> chạy trần: không mã hoá đường truyền (không TLS), không xác thực (không SASL) và không phân quyền (không ACL). Nếu kẻ xấu chiếm được chỉ một container web hoặc quét trúng cổng broker lọt ra ngoài, ba đòn tấn công cực nặng có thể xảy ra ngay:</p>
<ul>
  <li><strong>Rút trộm dữ liệu cá nhân (PII) nhiều ngày trong im lặng:</strong> Khác với hàng đợi việc xoá tin sau khi xử lý, Kafka giữ lịch sử nhiều ngày trên đĩa. Kẻ xấu chỉ việc đăng ký đọc topic <code>payments</code> hay <code>user.profiles</code> bằng một <code>groupId</code> mới kèm <code>auto.offset.reset=earliest</code> để hút trọn 7 ngày dữ liệu khách hàng mà không hề làm gián đoạn dịch vụ thật nào.</li>
  <li><strong>Giả mạo sự kiện (event spoofing):</strong> Thiếu phân quyền ghi (write ACL), kẻ xấu tự phát sự kiện giả <code>PAYMENT_SUCCEEDED</code> thẳng vào topic thanh toán — khiến dịch vụ giao hàng hoặc cộng ví phía sau tưởng khách đã trả tiền thật.</li>
  <li><strong>Tấn công làm đầy đĩa (DoS):</strong> Bơm liên tục bản ghi rác cỡ lớn vào một topic không kiểm soát làm đầy đĩa broker, kéo ngưng trệ mọi partition trên các máy chủ đó.</li>
</ul>
<p><strong>Cách phòng:</strong> Không bao giờ mở cổng Kafka ra Internet công cộng; bật <strong>TLS</strong> (mã hoá đường truyền), <strong>SASL</strong> (xác thực danh tính từng dịch vụ), áp <strong>ACL</strong> theo nguyên tắc tối thiểu quyền (ví dụ <code>payment-api</code> chỉ được quyền <code>WRITE</code> vào <code>payments.v1</code>, còn <code>shipping-worker</code> chỉ được <code>READ</code>), kèm hạn mức băng thông (quota). Bạn sẽ cấu hình đủ TLS, SASL và ACL ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>.</p>

<h3>4. Ai đang dùng Kafka ngoài đời thật — và bài học cho cuongthai.com</h3>
<p>Vì sao phỏng vấn backend, data engineer và SRE lại hỏi Kafka nhiều đến vậy? Bởi khi một hệ thống lớn lên với nhiều đội và nhiều dịch vụ, nhật ký sự kiện trở thành hạ tầng tiêu chuẩn khắp các ngành:</p>
<ul>
  <li><strong>Cloudflare (có nguồn blog kỹ thuật chính thức):</strong> Trong bài viết ngày <strong>19/07/2022</strong> (<em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>), Cloudflare công bố họ đã vận hành Kafka trên production từ năm <strong>2014</strong>, chạy <strong>14 cụm Kafka riêng</strong> với khoảng <strong>330 node</strong> trải qua nhiều trung tâm dữ liệu, xử lý <strong>hơn một nghìn tỉ tin nhắn liên dịch vụ</strong> trong tám năm. Trên cụm "Messagebus", họ quy định chặt <strong>một kiểu thông điệp Protobuf cho mỗi topic</strong> và dựng khung connector trên nền Kafka Connect. Tiếp đó, ngày <strong>24/01/2023</strong> (<em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>), Cloudflare chia sẻ một bài học vận hành đắt giá: cơ chế kiểm tra sống (liveness probe) cũ trên Kubernetes chỉ kiểm xem consumer còn kết nối tới broker không ⇒ consumer bị kẹt cứng vẫn báo "khoẻ" trong khi lag phình to. Họ chuyển sang kiểm tra dựa trên tiến triển của committed offset và lag để Kubernetes tự khởi động lại consumer kẹt.</li>
  <li><strong>LinkedIn:</strong> Là nơi khai sinh Kafka (~2010), dùng Kafka để hợp nhất các luồng hoạt động người dùng, chỉ số vận hành và đường ống dữ liệu lớn thay cho mạng nhện N×M.</li>
  <li><strong>Đặt xe, phát video, ngân hàng và thương mại điện tử (như Uber, Netflix, các ngân hàng lớn, Shopee):</strong> Trên trang danh sách chính thức <a href="https://kafka.apache.org/powered-by" target="_blank" rel="noopener">Powered By Apache Kafka</a> và trong thực tế kiến trúc ngành, các nền tảng cỡ triệu người dùng thường dùng Kafka cho luồng toạ độ tài xế và trạng thái chuyến đi thời gian thực (ứng dụng đặt xe như Uber), luồng sự kiện xem phim và gợi ý cá nhân hoá (như Netflix), đối soát giao dịch và phát hiện gian lận tức thời (ngân hàng), và xương sống xử lý đơn hàng + đồng bộ tồn kho + bắn thông báo ngày flash sale (thương mại điện tử như Shopee). (Ở đây ta nêu định tính đúng bản chất bài toán thay vì trích con số quy mô chưa kiểm chứng; hãy xem trang <em>Powered By</em> và blog kỹ thuật chính thức của từng hãng khi cần số liệu cụ thể.)</li>
</ul>

<div class="note-ct"><p><strong>Liên hệ thật với <code>cuongthai.com</code>:</strong> Hiện tại <code>cuongthai.com</code> chạy trên MỘT VPS 6 GB RAM (Cloudflare → nginx → Docker Compose gồm Next.js, Express/TypeScript, PostgreSQL, Redis, ảnh/video trên Cloudflare R2). Ở quy mô đó, dựng cụm Kafka 3 broker sẽ ngốn RAM và công sức vận hành mà không mang lại lợi ích — <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Bài 0.9</a> sẽ chỉ rõ khi nào KHÔNG nên dùng Kafka. Tuy nhiên, đúng những bài toán phân tán mà khoá này dạy đã từng xuất hiện thật trên <code>cuongthai.com</code>: ngày <strong>03/07/2026</strong> và <strong>06/07/2026</strong>, hai quy trình deploy đua nhau gây lỗi 500 vì lệch schema và container chết <code>Exited (137)</code> + container mồ côi; ngày <strong>19–20/08/2026</strong>, nhiều phiên phát hành app desktop chạy chồng gây <strong>11 lần tăng phiên bản trong 4,5 giờ</strong> và dựng đè một bản hai lượt; còn trong <strong>CT Work</strong>, agent AI đã nhận việc theo cơ chế <strong>lease + heartbeat</strong> quét mỗi 60 giây — chính là nguyên lý giữ nhịp sống mà consumer group của Kafka dùng (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>)!</p></div>

<h3>5. Kafka khác gì các công cụ lân cận, cần nền gì trước, và bản đồ học trên web</h3>
<p>Kafka không đứng một mình. Biết rõ công cụ nào — và khoá nào trên web — giải quyết phần nào giúp bạn không cố nhồi mọi thứ vào Kafka:</p>

<table>
  <thead>
    <tr>
      <th>Công cụ / chủ đề lân cận</th>
      <th>Nó sở hữu bài toán nào (đừng nhầm với Kafka)</th>
      <th>Khoá học trên web</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>BullMQ (hàng đợi việc trên Redis)</strong></td>
      <td>Việc chạy nền cần hẹn giờ trễ, mức ưu tiên, backoff từng job và huỷ theo ID.</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Queues &amp; Background Jobs</a> (đã soạn Ch.0–5)</td>
    </tr>
    <tr>
      <td><strong>Redis Pub/Sub &amp; Streams</strong></td>
      <td>Tín hiệu bắn-rồi-quên (Pub/Sub) và nhật ký cửa sổ ngắn trong RAM (Streams, có từ Redis 5.0 năm 2018).</td>
      <td><a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis Ch.8</a> (đã soạn)</td>
    </tr>
    <tr>
      <td><strong>RabbitMQ &amp; Spring Events</strong></td>
      <td>Định tuyến exchange AMQP 0-9-1 (đẩy tin tới consumer, xoá sau ACK) và sự kiện nội bộ/outbox trong Spring.</td>
      <td><a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.3–14.5</a> (đã soạn)</td>
    </tr>
    <tr>
      <td><strong>Amazon SQS / EventBridge</strong></td>
      <td>Hàng đợi dịch vụ trên AWS (Standard/FIFO + visibility timeout), gần như không tốn công vận hành.</td>
      <td><a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">Cloud Fundamentals AWS 9.1</a> (đã soạn)</td>
    </tr>
    <tr>
      <td><strong>PostgreSQL WAL &amp; Nhân bản</strong></td>
      <td>CSDL quan hệ gốc và nhật ký ghi-trước WAL — nền tảng cho CDC bằng Debezium ở Chương 7.</td>
      <td><a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2–15.3</a> (đã soạn)</td>
    </tr>
    <tr>
      <td><strong>System Design &amp; Software Architecture</strong></td>
      <td>Ước lượng tải và chọn queue vs log ở mức thiết kế (System Design); ranh giới miền, Event Sourcing, CQRS, Saga (Software Architecture).</td>
      <td><a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3</a> &amp; <a href="/courses/software-architecture/learn?lessonSlug=swarch-0-2-neu-da-hoc-khoa-khac">Software Architecture 0.2</a> (Ch.8–9 sẽ học kỹ sau)</td>
    </tr>
    <tr>
      <td><strong>Giám sát, Hệ phân tán &amp; Vận hành hệ lớn</strong></td>
      <td>Truy vết qua hàng đợi, cảnh báo lag, lý thuyết đồng thuận/hỏng một phần và vận hành quy mô triệu người dùng.</td>
      <td><a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a> (đã soạn); <a href="/courses/distributed-systems">Distributed Systems</a> &amp; <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a> (sẽ học kỹ sau)</td>
    </tr>
  </tbody>
</table>

<p><strong>Kiến thức nền cần có trước khi học:</strong> Khoá này tự đủ từ con số 0 — khái niệm nào chưa học sẽ được giải thích gọn ngay tại chỗ — nhưng bạn sẽ đi nhanh và chắc nhất nếu đã nắm:</p>
<ul>
  <li>Một ngôn ngữ backend: <a href="/courses/nodejs">Node.js</a> (TypeScript/Express — nhánh chính của bạn) hoặc <a href="/courses/spring-boot">Spring Boot</a> (Java). Xuyên suốt khoá, mã client Kafka thật luôn được in song song bằng <strong>cả Node.js lẫn Java/Spring Boot</strong>.</li>
  <li>SQL cơ bản &amp; giao dịch (transaction): <a href="/courses/postgresql">PostgreSQL</a> (cần cho consumer idempotent ở Chương 4 và đọc WAL/CDC ở Chương 7).</li>
  <li>Docker Compose cơ bản: <a href="/courses/docker">Docker</a> (cần để dựng broker Kafka KRaft ở Bài 0.2 và chạy Testcontainers ở Chương 6).</li>
  <li>Nên biết thêm (không bắt buộc 100%): <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> và <a href="/courses/redis">Redis</a> Chương 8.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Học trước</span><span class="lz-t">Backend + SQL + Docker</span><span class="lz-d"><a href="/courses/nodejs">Node.js</a> / <a href="/courses/spring-boot">Spring Boot</a>, <a href="/courses/postgresql">PostgreSQL</a>, <a href="/courses/docker">Docker</a>, cộng thêm <a href="/courses/background-jobs">Background Jobs</a> &amp; <a href="/courses/redis">Redis Ch.8</a>.</span></div>
  <div class="lz-step"><span class="lz-k">Khoá này</span><span class="lz-t">Kafka: Lõi → Vận hành</span><span class="lz-d">Mục 0 (Vì sao &amp; dựng KRaft) → Ch.1–4 (Broker, Producer, Consumer, Giao nhận) → Ch.5–8 (Schema, Spring/Node, CDC, Streams) → Ch.9–11 (Production, Phỏng vấn, Dự án cuối khoá).</span></div>
  <div class="lz-step"><span class="lz-k">Kèm / Sau</span><span class="lz-t">Giám sát, Kiến trúc &amp; Mở rộng</span><span class="lz-d"><a href="/courses/observability-monitoring">Observability</a>, <a href="/courses/cloud-aws">AWS</a>, <a href="/courses/software-architecture">Software Architecture</a> (Ch.8–9 đang soạn), và sẽ học kỹ ở <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>.</span></div>
  <div class="lz-step"><span class="lz-k">Lộ trình</span><span class="lz-t">Gắn với mục tiêu nghề</span><span class="lz-d">Nối thẳng vào <a href="/roadmap/backend">/roadmap/backend</a>, <a href="/roadmap/nodejs">/roadmap/nodejs</a>, <a href="/roadmap/java">/roadmap/java</a>, <a href="/roadmap/system-design">/roadmap/system-design</a>, <a href="/roadmap/data-engineer">/roadmap/data-engineer</a> và <a href="/roadmap/software-architect">/roadmap/software-architect</a>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhồi Kafka vào đồ án nhóm bốn sinh viên trên một VPS 6 GB chỉ để "CV trông cho xịn".</strong> Người phỏng vấn nhận ra kiểu làm theo phong trào trong ba mươi giây. Nếu bạn dựng Kafka mà không có lý do thật sự (nhiều nhóm tiêu thụ độc lập, cần phát lại lịch sử, tải ghi lớn hoặc CDC), câu hỏi đầu tiên sẽ là "Vì sao không dùng PostgreSQL hay BullMQ cho gọn?" — và bản thiết kế sẽ sụp đổ. Hãy học Kafka thật chắc ở đây để làm dự án cuối khoá và trả lời phỏng vấn có cơ sở, đồng thời biết khi nào cần nói "Không, chỗ này dùng Kafka là thừa" (trọng tâm của <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Bài 0.9</a>).</p></div>

<h3>6. Học xong làm được gì, nghề nghiệp, và dự án xuyên suốt khoá</h3>
<p><strong>Học xong bạn thật sự làm được gì?</strong> Đi hết Chương 11, bạn sẽ giải thích được kiến trúc bên trong broker bằng lời dễ hiểu, dựng cụm Kafka KRaft bằng Docker Compose, viết producer và consumer chuẩn production bằng cả Node.js (KafkaJS / <code>@confluentinc/kafka-javascript</code>) lẫn Java (Spring for Apache Kafka), chọn partition key và tính số partition có căn cứ, chặn mất tin và trùng tin bằng consumer idempotent cùng transaction, kéo dữ liệu thay đổi từ PostgreSQL bằng Debezium CDC + mẫu outbox, đọc dashboard consumer lag và xử lý sự cố, và trả lời tự tin các câu hỏi phỏng vấn backend.</p>
<p><strong>Vị trí việc làm:</strong> Kafka là kỹ năng lõi của ba vị trí phổ biến: <strong>Backend Developer</strong> (Node.js hoặc Java/Spring Boot trong hệ microservices), <strong>Data Engineer</strong> (dựng đường ống dữ liệu thời gian thực về kho dữ liệu) và <strong>Platform Engineer / SRE</strong> (vận hành cụm Kafka, canh lag/đĩa, siết bảo mật ACL/TLS). Ở thị trường Việt Nam — kể cả các dự án outsourcing mảng ngân hàng, ví điện tử, viễn thông và thương mại điện tử tại các công ty outsourcing — Kafka xuất hiện rất thường xuyên làm trục sự kiện nối các dịch vụ Java và Node.js.</p>

<p><strong>Dự án xuyên suốt khoá — "LabFlow hướng sự kiện" (Mốc 0 → Chương 11):</strong> Lý thuyết sẽ trôi sạch nếu không gắn vào một sản phẩm lớn dần qua từng tuần. Cuối mỗi chương trong khoá này đều có một <strong>Lab + Mốc dự án</strong> áp trực tiếp kiến thức chương đó vào <strong>LabFlow hướng sự kiện</strong> (đặt phòng lab, mượn/trả thiết bị, cảm biến IoT, thông báo):</p>

<table>
  <thead>
    <tr>
      <th>Chương</th>
      <th>Mốc dự án trên LabFlow hướng sự kiện</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><strong>Mục 0</strong></td><td>Vẽ bản đồ sự kiện LabFlow (đặt phòng lab, mượn/trả thiết bị, cảm biến IoT, thông báo) + chốt quyết định luồng nào cần Kafka, luồng nào không.</td></tr>
    <tr><td><strong>Chương 1</strong></td><td>Tự viết một mini-log chỉ ghi thêm có partition và offset riêng từng partition.</td></tr>
    <tr><td><strong>Chương 2</strong></td><td>Viết producer sự kiện đặt phòng và chọn partition key để giữ đúng thứ tự theo từng đơn.</td></tr>
    <tr><td><strong>Chương 3</strong></td><td>Viết consumer group gửi thông báo và đo consumer lag trên từng partition.</td></tr>
    <tr><td><strong>Chương 4</strong></td><td>Đảm bảo giao nhận cho luồng thu phí phạt trả muộn (không mất phí, không thu trùng hai lần).</td></tr>
    <tr><td><strong>Chương 5</strong></td><td>Xây danh mục sự kiện, quy ước đặt tên topic và schema có phiên bản.</td></tr>
    <tr><td><strong>Chương 6</strong></td><td>Nối một dịch vụ Spring Boot và một dịch vụ Node.js nói chuyện qua cùng topic Kafka + viết test với Testcontainers.</td></tr>
    <tr><td><strong>Chương 7</strong></td><td>Cài đặt mẫu Transactional Outbox + CDC đọc WAL từ PostgreSQL.</td></tr>
    <tr><td><strong>Chương 8</strong></td><td>Tính thống kê mức dùng phòng lab theo cửa sổ thời gian (window) trên dòng sự kiện.</td></tr>
    <tr><td><strong>Chương 9</strong></td><td>Thiết kế bảng giám sát (lag, partition thiếu bản sao) và runbook xử lý sự cố.</td></tr>
    <tr><td><strong>Chương 10</strong></td><td>Lập bảng lựa chọn công nghệ (Kafka vs RabbitMQ/Redis/SQS/Pulsar) và chốt câu chuyện kể khi phỏng vấn.</td></tr>
    <tr><td><strong>Chương 11 (Cuối khoá)</strong></td><td>Dựng và cố tình làm hỏng một hệ thống đặt hàng hướng sự kiện nhiều dịch vụ chạy thật bằng Docker Compose (<a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">11.1</a>–<a href="/courses/kafka/learn?lessonSlug=kafka-11-4-tong-ket">11.4</a>).</td></tr>
  </tbody>
</table>

<p><strong>Gợi ý chọn đề tài dự án cuối khoá (5 đề tài mẫu + ô tự chọn):</strong> Bạn có thể đi theo LabFlow mặc định, hoặc áp đúng 11 mốc trên sang một trong các biến thể sau:</p>
<ol>
  <li><strong>LabFlow hướng sự kiện (mặc định):</strong> Đặt phòng lab, mượn/trả thiết bị, cảm biến IoT, thu phí phạt trả muộn và thông báo.</li>
  <li><strong>FlashSaleShop (Thương mại điện tử ngày sale):</strong> Tạo đơn hàng → giữ kho → xác nhận thanh toán → vận chuyển → thống kê doanh thu theo phút.</li>
  <li><strong>RidePulse (Đặt xe / giao đồ ăn mini):</strong> Dòng toạ độ tài xế, ghép chuyến, tính cước và đếm khu vực cao điểm theo cửa sổ thời gian.</li>
  <li><strong>MiniBank Ledger (Ví điện tử &amp; đối soát):</strong> Chuyển tiền, quyết toán chống trùng, cảnh báo giao dịch bất thường theo cửa sổ trượt và sổ kiểm toán bất biến.</li>
  <li><strong>CampusPulse (Mạng thông báo &amp; bảng tin kiểu <code>cuongthai.com</code> mở rộng):</strong> Đăng bài, thông báo đa kênh, đồng bộ chỉ mục tìm kiếm bằng CDC và đếm lượt xem theo phút.</li>
  <li><strong>Đề tài tự chọn:</strong> Tự đề xuất miền ứng dụng của riêng bạn — miễn có ít nhất <strong>3 consumer group độc lập</strong>, ít nhất <strong>1 luồng thực thể bắt buộc giữ thứ tự theo key</strong> và ít nhất <strong>1 luồng đồng bộ từ PostgreSQL</strong>.</li>
</ol>
<div class="callout ok"><p><strong>Việc cần làm trước khi rời Mục 0:</strong> Hãy chọn một trong các đề tài trên (hoặc ghi rõ đề tài tự chọn của bạn) và <strong>đăng ký đề tài dự án cuối khoá của bạn</strong> trong sổ học tập trước khi bước sang <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a>. Mọi mốc dự án từ Chương 1 tới Chương 11 sẽ bám thẳng vào đề tài bạn chọn hôm nay.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Chạy Kafka trên laptop chỉ mất một câu lệnh, nhưng vận hành an toàn trong công ty đòi hỏi kỷ luật kỹ thuật rõ ràng — những thói quen mà người phỏng vấn đánh giá rất cao:</p>
<ul>
  <li><strong>Quy ước đặt tên topic &amp; duyệt schema:</strong> Đội thống nhất cú pháp đặt tên (ví dụ <code>&lt;miền&gt;.&lt;thực-thể&gt;.&lt;sự-kiện&gt;.v1</code> hoặc quy tắc một kiểu Protobuf mỗi topic như Cloudflare) và bắt buộc review schema qua Pull Request trước khi lên production.</li>
  <li><strong>Tạo/sửa topic bằng mã (Terraform / GitOps):</strong> Cụm production tắt <code>auto.create.topics.enable=false</code> để một lỗi gõ nhầm tên topic trong code không bao giờ tự đẻ ra topic 1 partition. Topic, số partition, retention và ACL được khai báo bằng mã và duyệt qua Git thay vì bấm tay trên giao diện.</li>
  <li><strong>Mỗi topic có chủ sở hữu &amp; tài liệu hợp đồng sự kiện:</strong> Một đội chịu trách nhiệm về nội dung, khoá chia partition, quy tắc nâng phiên bản schema và thời hạn lưu, để các đội tiêu thụ khác yên tâm tích hợp mà không bị gãy ngầm.</li>
  <li><strong>Giám sát consumer lag, cảnh báo &amp; runbook:</strong> Theo dõi liên tục consumer lag, phát hiện offset đứng yên (bài học Cloudflare 2023), số partition thiếu bản sao và dung lượng đĩa broker — kèm sẵn sổ tay xử lý sự cố (runbook) cho tình huống lag phình, rebalance liên tục hoặc đĩa đầy.</li>
  <li><strong>Test tự động &amp; nâng cấp an toàn:</strong> Chạy test tích hợp với Kafka thật bằng Testcontainers trong CI, nâng cấp broker cuốn chiếu từng nút một (rolling upgrade), và cấp danh tính SASL + quyền ACL riêng tối thiểu cho từng dịch vụ.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Dưới đây là bốn câu hỏi mở đầu hay gặp nhất theo cấp độ từ thực tập sinh tới kỹ sư 3+ năm — kèm câu trả lời mẫu ngắn gọn, câu hỏi đào sâu "vì sao" tiếp theo và lỗi hay mất điểm:</p>
<ol>
  <li><strong>[Intern / Fresher] "Kafka khác gì RabbitMQ hay BullMQ? Khi nào KHÔNG nên dùng Kafka?"</strong>
    <br /><em>Trả lời mẫu:</em> RabbitMQ và BullMQ là hàng đợi việc: tin thường bị gỡ sau khi worker xác nhận xử lý xong — rất hợp cho job hẹn giờ, mức ưu tiên và retry từng job. Kafka là nhật ký chỉ ghi thêm trên đĩa: đọc không xoá bản ghi, nên nhiều consumer group độc lập đọc cùng một luồng theo tốc độ riêng và tua lại lịch sử được. Không nên dùng Kafka cho app nhỏ chỉ có một dịch vụ, hay bài toán cần hẹn giờ/huỷ từng job tuỳ ý.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao hẹn giờ trễ tuỳ ý cho từng job lại gượng ép trên partition của Kafka?" (Vì partition đọc tuần tự; giữ một tin chưa tới giờ sẽ chặn toàn bộ tin phía sau trong partition đó.)
    <br /><em>Lỗi hay gặp:</em> Trả lời chung chung "Kafka là RabbitMQ bản nhanh hơn" mà không nhắc tới nhật ký chỉ ghi thêm, offset độc lập theo nhóm hay khả năng phát lại.</li>
  <li><strong>[Intern / Junior] "Vì sao Kafka chỉ đảm bảo thứ tự trong MỘT partition chứ không phải toàn bộ topic?"</strong>
    <br /><em>Trả lời mẫu:</em> Topic được chia thành nhiều partition để nhiều broker và nhiều consumer trong cùng nhóm xử lý song song. Vì các partition được đọc độc lập với tốc độ hơi lệch nhau, đảm bảo thứ tự toàn cục sẽ đòi khoá toàn cục và phá vỡ khả năng mở rộng ngang. Muốn giữ thứ tự cho một thực thể (như một mã đơn hàng), ta truyền mã đó làm key để mọi sự kiện của đơn rơi vào cùng một partition.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Chuyện gì xảy ra với thứ tự nếu bạn tăng số partition của một topic có key từ 3 lên 6 khi đang có tải?" (Phép chia dư <code>hash(key) % N</code> đổi, khiến sự kiện mới của một đơn đang chạy nhảy sang partition khác trong khi sự kiện cũ vẫn nằm ở partition cũ.)
    <br /><em>Lỗi hay gặp:</em> Khẳng định "Kafka đảm bảo thứ tự FIFO toàn cục theo timestamp trên cả topic."</li>
  <li><strong>[1–2 năm] "Làm sao để không mất tin và không xử lý trùng tin khi dùng Kafka?"</strong>
    <br /><em>Trả lời mẫu:</em> Phía producer và broker dùng <code>acks=all</code>, <code>enable.idempotence=true</code> (mặc định ở Java <code>kafka-clients</code> 3.0+/4.x; KafkaJS phải bật tường minh), replication factor 3 và <code>min.insync.replicas=2</code> (tối thiểu 2 bản sao đồng bộ phải ghi xong mới báo thành công; <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Ch.1</a>) để dữ liệu đã xác nhận không mất khi một broker chết và lượt retry mạng không ghi trùng vào broker. Phía consumer tắt kiểu <code>auto-commit</code> mù (tự động lưu mốc offset định kỳ ngay cả khi logic chưa xử lý xong; <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Ch.3</a>), chỉ commit offset <em>sau khi</em> xử lý bền xong, và làm consumer idempotent (xử lý lặp lại cùng sự kiện vẫn không gây tác dụng kép — ví dụ lưu mã sự kiện đã xử lý vào bảng PostgreSQL có ràng buộc <code>UNIQUE</code> trong cùng giao dịch; <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Ch.4</a>).
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Kafka có sẵn transaction và exactly-once rồi, sao ghi vào PostgreSQL vẫn phải làm consumer idempotent?" (Exactly-once tích hợp của Kafka chỉ bao phủ vòng đọc–xử lý–ghi thuần Kafka → Kafka, không bao phủ tác dụng phụ ra hệ ngoài như PostgreSQL hay gửi email.)
    <br /><em>Lỗi hay gặp:</em> Nghĩ chỉ cần bật <code>enable.idempotence=true</code> là có exactly-once đầu-cuối cho cả CSDL bên ngoài.</li>
  <li><strong>[3+ năm] "Consumer lag trên một topic quan trọng đang tăng vọt trên production — bạn kiểm tra và xử lý theo trình tự nào?"</strong>
    <br /><em>Trả lời mẫu:</em> Trước tiên xem lag tăng ở <em>mọi</em> partition (CSDL/API đích chậm, tải tăng đột biến, thiếu consumer) hay chỉ kẹt ở <em>một</em> partition — do <strong>hot key</strong> (một key quá phổ biến dồn phần lớn tải vào đúng 1 partition; <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Ch.2</a>), <strong>bản ghi độc</strong> — <code>poison-pill record</code> (bản ghi lỗi định dạng khiến consumer văng lỗi và retry vô tận; <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Ch.4</a>), hoặc một consumer kẹt ngầm. Kiểm tra committed offset có nhích lên không (bài học Cloudflare 2023), rà vòng lặp <strong>rebalance</strong> (nhóm chia lại partition liên tục) do xử lý lâu quá <code>max.poll.interval.ms</code> (thời gian tối đa giữa hai lần gọi <code>poll()</code> trước khi consumer bị coi là chết và bị đá khỏi nhóm; <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Ch.3</a>), và kiểm sức khoẻ broker như <strong>partition thiếu bản sao</strong> — <code>under-replicated partitions</code> (các bản sao phụ không chép kịp bản chính; <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Ch.9</a>) và nghẽn đĩa. Chỉ tăng số consumer tối đa bằng số partition — thêm vượt số partition sẽ thừa consumer ngồi chơi.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu cả 12 partition đều lag vì PostgreSQL phía sau đang quá tải, tăng thêm số partition Kafka có cứu được không?" (Không — tăng song song chỉ đổ thêm truy vấn đồng thời làm CSDL sập nhanh hơn.)
    <br /><em>Lỗi hay gặp:</em> Phản xạ "thêm pod consumer ngay" mà chưa kiểm số partition, chưa kiểm có kẹt 1 partition hay nút thắt ở CSDL đích hay không.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy Demo 1: <code>node chay/kafka-0-8-bat-dau-tai-day/01-mo-phong-so-giao-ca-spaghetti-vs-kafka.mjs</code>. Thử nhẩm trước (rồi sửa thử trên một bản sao tạm) nếu <code>DOWN_FROM = 5</code> và <code>DOWN_TO = 34</code> thì <code>analytics-service</code> mất bao nhiêu sự kiện ở chế độ đẩy trực tiếp và đạt lag đỉnh bao nhiêu ở chế độ sổ chỉ ghi thêm.</li>
    <li>Chạy Demo 2: <code>node chay/kafka-0-8-bat-dau-tai-day/02-mo-phong-hong-khi-cau-hinh-sai.mjs</code>. Ghi lại sự chênh lệch số mất/trùng giữa ba cấu hình producer và giữa <code>auto.offset.reset=latest</code> với <code>earliest</code>.</li>
    <li>Chốt đề tài dự án cuối khoá của bạn (LabFlow hướng sự kiện, một trong 4 biến thể, hoặc đề tài tự chọn) và viết ra 4 tên sự kiện ở thì quá khứ (ví dụ <code>BOOKING_CREATED</code>, <code>EQUIPMENT_RETURNED_LATE</code>) cùng ít nhất 3 consumer group độc lập cần đọc các sự kiện đó.</li>
    <li>Mở trang chính thức <a href="https://kafka.apache.org/powered-by" target="_blank" rel="noopener">Powered By Apache Kafka</a> và ghi chú hai bài toán thực tế ngoài ngành của đề tài bạn chọn.</li>
  </ol>
  <p><strong>Đạt khi:</strong> cả hai kịch bản Node.js chạy sạch với dòng đầu <code>[MÔ PHỎNG — không phải Kafka thật]</code>, bạn giải thích được trong một câu vì sao đọc bản ghi trên Kafka không xoá dữ liệu, phân biệt rõ <code>auto.offset.reset=latest</code> với <code>earliest</code>, và đã đăng ký xong đề tài dự án cuối khoá kèm 4 sự kiện + 3 consumer group trong ghi chú của bạn.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Append-Only Log (Nhật ký chỉ ghi thêm)</span><span class="v">Chuỗi bản ghi bất biến chỉ nối thêm vào cuối, không sửa hay xoá giữa chừng.</span></div>
  <div class="kv"><span class="k">Topic (Chủ đề)</span><span class="v">Tên một cuốn sổ sự kiện logic (vd <code>labflow.bookings</code>) mà producer ghi vào và consumer group đăng ký đọc.</span></div>
  <div class="kv"><span class="k">Partition (Phân mảnh)</span><span class="v">Một quyển sổ vật lý có thứ tự bên trong topic; là đơn vị song song và giữ thứ tự cốt lõi của Kafka.</span></div>
  <div class="kv"><span class="k">Offset (Vị trí dòng)</span><span class="v">Số thứ tự tăng dần bất biến (0, 1, 2, …) gán cho từng bản ghi bên trong partition của nó.</span></div>
  <div class="kv"><span class="k">Consumer Group (Nhóm tiêu thụ)</span><span class="v">Tập hợp các consumer hợp tác chia nhau partition của topic và lưu kẹp committed offset độc lập với nhóm khác.</span></div>
  <div class="kv"><span class="k">Consumer Lag (Độ trễ tồn đọng)</span><span class="v">Số bản ghi đang chờ đọc: <code>Lag = Log-End-Offset − Committed Offset</code>, trong đó <code>Log-End-Offset</code> là offset kế tiếp sẽ được ghi vào cuối partition và <code>Committed Offset</code> là offset kế tiếp nhóm sẽ đọc.</span></div>
  <div class="kv"><span class="k">KRaft</span><span class="v">Cơ chế đồng thuận tích hợp sẵn trong Kafka (KIP-500) đã thay thế hoàn toàn Apache ZooKeeper từ Kafka 4.0.0.</span></div>
  <div class="kv"><span class="k">Retention (Thời hạn lưu giữ)</span><span class="v">Chính sách thời gian hoặc dung lượng (mặc định broker 7 ngày / 168 giờ) quyết định thời điểm huỷ sổ cũ, độc lập với việc đọc.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Apache Kafka là một <strong>nhật ký sự kiện chỉ ghi thêm</strong> phân tán — giống cuốn sổ giao ca mà đọc không xoá dữ liệu, cho phép nhiều consumer group độc lập đọc theo tốc độ riêng và tua lại lịch sử.</li>
  <li>Ra đời ở LinkedIn (~2010) bởi Jay Kreps, Neha Narkhede và Jun Rao để dẹp mạng nhện N×M, Kafka vào Apache năm 2011, tốt nghiệp năm 2012, bỏ hẳn ZooKeeper từ bản 4.0.0 (18/03/2025) và hiện ở bản <strong>4.4.0</strong> (22/10/2026).</li>
  <li>Cấu hình sai hỏng rất nhanh: <code>auto.offset.reset=latest</code> mặc định khiến nhóm mới bỏ sót toàn bộ lịch sử có sẵn, còn <code>acks=0</code> làm mất tin im lặng; mặc định Java <code>kafka-clients</code> trên Kafka 4.x (<code>acks=all</code> + <code>enable.idempotence=true</code>; còn KafkaJS phải bật tường minh) bảo vệ đường ghi vào broker, nhưng an toàn đầu-cuối vẫn cần consumer idempotent.</li>
  <li>Các tổ chức lớn như Cloudflare (14 cụm, ~330 node, hơn 1 nghìn tỉ tin nhắn trong 8 năm) dùng Kafka làm xương sống liên dịch vụ, còn hệ nhỏ trên 1 VPS như <code>cuongthai.com</code> hiện chưa cần Kafka (xem kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Bài 0.9</a>).</li>
  <li>Kafka bổ sung — chứ không thay thế — PostgreSQL (truy vấn/nguồn chân lý) hay BullMQ/SQS (hàng đợi việc có hẹn giờ/ưu tiên).</li>
  <li>Hãy chốt và đăng ký đề tài dự án cuối khoá ngay hôm nay (LabFlow hướng sự kiện hoặc một trong các biến thể) để mỗi mốc từ Chương 1 tới Chương 11 bồi đắp thành một sản phẩm hoàn chỉnh đưa vào CV.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p><strong>Sách nền tảng nên đọc kèm khoá:</strong></p>
<ul>
  <li><em>Kafka: The Definitive Guide</em> (Bản 2) — Gwen Shapira, Todd Palino, Rajini Sivaram, Krit Petty (O'Reilly).</li>
  <li><em>Designing Data-Intensive Applications</em> — Martin Kleppmann (O'Reilly), đặc biệt Chương 11 về Stream Processing và nhật ký sự kiện.</li>
</ul>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Tài liệu chính thức đầy đủ nhất: kiến trúc, KRaft, API và toàn bộ bảng cấu hình broker/producer/consumer.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/powered-by" target="_blank" rel="noopener">
  <span class="lc-ico">🌍</span>
  <span class="lc-body"><span class="lc-title">Powered By Apache Kafka</span><span class="lc-sub">Danh sách chính thức các tổ chức đang dùng Apache Kafka ngoài thực tế và bài toán họ giải quyết.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer</span><span class="lc-sub">Thư viện hướng dẫn thực hành, mẫu kiến trúc sự kiện và bài giảng từ công ty của các tác giả Kafka.</span></span>
</a>
<a class="link-card" href="https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Confluent Blog (2017) — Exactly-once Semantics in Apache Kafka</span><span class="lc-sub">Bài viết gốc giải thích cơ chế producer idempotent và transaction ra mắt từ Kafka 0.11.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Tài liệu chính thức về <code>KafkaTemplate</code>, <code>@KafkaListener</code>, <code>DefaultErrorHandler</code> và <code>@RetryableTopic</code>.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation (Node.js)</span><span class="lc-sub">Tài liệu client Kafka thuần JavaScript cho Node.js (nhớ kiểm hoạt động dự án trên GitHub/npm trước khi chọn cho production).</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka JavaScript Client</span><span class="lc-sub">Thư viện <code>@confluentinc/kafka-javascript</code> bọc <code>librdkafka</code>, hỗ trợ API tương thích KafkaJS.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Debezium PostgreSQL Connector Reference</span><span class="lc-sub">Cách Debezium đọc WAL của PostgreSQL qua logical decoding (<code>pgoutput</code>) đưa vào Kafka (Chương 7).</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html" target="_blank" rel="noopener">
  <span class="lc-ico">📮</span>
  <span class="lc-body"><span class="lc-title">Debezium Outbox Event Router</span><span class="lc-sub">Bộ biến đổi chuyển bảng outbox trong PostgreSQL thành sự kiện sạch trên Kafka (Bài 7.3).</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/logicaldecoding.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Docs — Logical Decoding</span><span class="lc-sub">Cơ chế giải mã logic từ WAL của PostgreSQL làm nền tảng cho CDC vào Kafka.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (19/07/2022) — Processing 1 Trillion Inter-Service Messages</span><span class="lc-sub">Quy mô thật từ 2014: 14 cụm, ~330 node, quy tắc 1 kiểu Protobuf mỗi topic và khung Kafka Connect.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) — Automatic Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Vì sao kiểm tra sống kiểu cũ bỏ sót consumer kẹt và cách Cloudflare đổi sang giám sát tiến triển offset/lag.</span></span>
</a>
<p class="note-ct"><strong>Bài tiếp theo:</strong> <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Bắt đầu tại đây (2/2) — Khi nào cần Kafka và khi nào không</a> — xem gọi API trực tiếp vỡ ra sao khi tải lớn, vì sao đồ án sinh viên thường chưa cần Kafka, và lộ trình học hằng tuần.</p>
</div>
`,
    },
    {
      title: "Start here (2/2) — When you need Kafka and when you do not|||Bắt đầu tại đây (2/2) — Khi nào cần Kafka và khi nào không",
      slug: "kafka-0-9-bat-dau-khi-nao-can",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu vì sao gọi API trực tiếp vỡ dây chuyền ở quy mô lớn, đọc sự cố thật có nguồn, phân biệt khi nào cần Kafka hay PostgreSQL/BullMQ là đủ, kèm 3 mô phỏng Node.js chạy thật và lộ trình học 12 chương.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2) · When to use Kafka</span>
<h2>When you need Kafka, when you do not, and how to learn this course without drowning</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Start here (1/2)</a>, you saw what Apache Kafka is and why LinkedIn built it. Before you spin up a single broker, you need a sharper engineering instinct: knowing <strong>when Kafka saves a large system from cascading failure</strong> — and <strong>when putting Kafka into a small project creates more pain than value</strong>. By the end of this lesson, you will prove both sides with three runnable Node.js simulations, read verified production incidents, and lock in a realistic weekly study plan across all 12 chapters.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Queues &amp; Background Jobs — Start here (1/2)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis — 8.5 Choosing the right tool</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design — 3.3 Queues, logs, and pub/sub</a>: why slow tasks do not belong inside an HTTP request, how Work Queue, Pub/Sub, and Append-Only Log differ structurally, and backpressure fundamentals. This lesson will not repeat those foundations — instead, it focuses specifically on <strong>how synchronous API chains collapse at scale</strong>, <strong>the real operational cost of Kafka</strong>, <strong>concrete Go/No-Go decision signals</strong> (including student projects and <code>cuongthai.com</code>), and <strong>your learning roadmap</strong> for this course.</p></div>

<h3>1. How direct API calls break at scale — cascading failures</h3>
<p>When a backend has only one Express or Spring Boot service talking to PostgreSQL, direct synchronous HTTP calls feel wonderfully simple. Every action finishes inside one request–response cycle. The trouble starts when your product grows into multiple services owned by different teams: a single student lab booking or e-commerce order suddenly has to update inventory, charge payment, send a confirmation notification, record analytics, write an audit trail, and refresh the search index.</p>
<p><strong>Everyday analogy:</strong> Imagine renewing a campus ID card at an office where you must walk through six consecutive desks in one line — registrar, finance, library, dorm, photo booth, and statistics clerk — and you are not allowed to leave until all six stamp your form. Even if the statistics clerk is completely optional for issuing the card, the moment that one clerk takes a long lunch break, the entire line freezes out the door. People at the back keep knocking again and again (retries), making the hallway even more jammed. Putting an <strong>append-only shift ledger (Kafka)</strong> in the middle means you only finish the mandatory desks (registrar + finance), write one stamped entry into the ledger, and walk out immediately. The statistics clerk, notification desk, and archive team each read the ledger at their own pace.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Direct Sync HTTP</span><span class="lz-t">1 slow hop stalls the whole chain</span><span class="lz-d"><code>BookingAPI</code> calls Inventory → Payment → Notification → Audit → Search → Analytics in sequence. When Analytics slows past the 500 ms timeout, every booking request waits 500 ms × 3 attempts.</span></div>
  <div class="lz-step"><span class="lz-k">Retry Amplification</span><span class="lz-t">Retries multiply load on the sick service</span><span class="lz-d">Each failed booking triggers 2 automatic retries, firing 3× traffic straight into the already struggling Analytics service — a textbook cascading failure (Google SRE).</span></div>
  <div class="lz-step"><span class="lz-k">Decoupled Ledger</span><span class="lz-t">Critical path stays short and fast</span><span class="lz-d"><code>BookingAPI</code> runs only DB + Inventory + Payment, appends one <code>BookingCreated</code> record to Kafka, and returns <code>201 Created</code> immediately.</span></div>
  <div class="lz-step"><span class="lz-k">Independent Groups</span><span class="lz-t">Failure stays isolated as consumer lag</span><span class="lz-d"><code>analytics-group</code> (a <strong>consumer group</strong> — a team of consumers sharing partitions and tracking its own reading position; learn in <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>) falls behind while down, then catches up automatically when healthy.</span></div>
</div>

<p>Before running Demo 1, keep this tiny four-step map of Kafka's core data path in mind (we dive into each piece in Chapters 1–3):</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Producer</span><span class="lz-t">Appends an event</span><span class="lz-d"><code>BookingAPI</code> writes a <code>BookingCreated</code> record into Kafka and returns to the user right away.</span></div>
  <div class="lz-step"><span class="lz-k">2. Topic / Partition</span><span class="lz-t">Ordered sub-logs on disk</span><span class="lz-d">A <strong>topic</strong> is split into ordered <strong>partitions</strong> (sub-logs for parallelism; learn in <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a>); the newest tail position is the <strong>log-end-offset</strong> (Lesson 1.1).</span></div>
  <div class="lz-step"><span class="lz-k">3. Consumer Group</span><span class="lz-t">Each team keeps its bookmark</span><span class="lz-d">Each independent <strong>consumer group</strong> (Lesson 3.2) reads partitions at its own speed and saves its bookmark as a <strong>committed offset</strong> (the next record to read; learn in <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a>).</span></div>
  <div class="lz-step"><span class="lz-k">4. Consumer Lag</span><span class="lz-t">Backlog = tail − bookmark</span><span class="lz-d"><code>Lag = log-end-offset − committed offset</code>. If one group slows down, only its lag rises; other groups stay unaffected.</span></div>
</div>

<p>The Google SRE Book chapter on <a href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">Addressing Cascading Failures</a> documents this exact pattern: a single overloaded or slow downstream dependency ties up caller threads/connections, pushes latency past client timeouts, triggers retries, and turns a minor slowdown in a non-critical subsystem into a site-wide outage. On <code>cuongthai.com</code> itself, you already face a hard real-world ceiling on synchronous chains: Cloudflare cuts any HTTP request lasting longer than roughly 100–125 seconds with a <code>524</code> error — meaning slow downstream work must never stay glued to the user-facing request path.</p>

<h4>Demo 1 — Watching a single slow auxiliary service bring down 25/60 bookings (and how Kafka isolates it)</h4>
<p>Run the pure Node.js simulation below on your machine (Node 22+, zero external packages required). It models 60 LabFlow bookings where <code>BookingAPI</code> has a 500 ms HTTP timeout and 2 retries, and the auxiliary <code>Analytics</code> service degrades to 650 ms during bookings #21–#45:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-0-9-bat-dau-khi-nao-can/01-mo-phong-goi-api-truc-tiep-vo-day-chuyen.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/kafka-0-9-bat-dau-khi-nao-can/01-mo-phong-goi-api-truc-tiep-vo-day-chuyen.mjs</span>
<span class="tok-comment">// Experiment: TOTAL_BOOKINGS=100 ANALYTICS_MS=700 TIMEOUT_MS=500 node chay/kafka-0-9-bat-dau-khi-nao-can/01-mo-phong-goi-api-truc-tiep-vo-day-chuyen.mjs</span>
const TOTAL_BOOKINGS = Number(process.env.TOTAL_BOOKINGS ?? 60);
const TIMEOUT_MS = Number(process.env.TIMEOUT_MS ?? 500);
const MAX_RETRIES = Number(process.env.MAX_RETRIES ?? 2);
const ANALYTICS_SLOW_MS = Number(process.env.ANALYTICS_MS ?? 650);

<span class="tok-comment">// Model 1 (direct sync HTTP): every booking calls Analytics synchronously with retry</span>
for (let attempt = 0; attempt &lt;= MAX_RETRIES; attempt++) {
  downstreamCalls++;
  if (attempt &gt; 0) analyticsRetries++;
  if (stepMs &lt;= TIMEOUT_MS) {
    totalMs += stepMs;
    analyticsOk = true;
    break;
  } else {
    totalMs += TIMEOUT_MS; <span class="tok-comment">// waits the full timeout before failing</span>
  }
}

<span class="tok-comment">// Model 2 (decoupled via append-only Kafka log): only critical path + 1 fast append</span>
topicLog.push({ offset: topicLog.length, bookingId: &#96;BK-&#36;{String(i).padStart(3, '0')}&#96; });
const leo = topicLog.length; <span class="tok-comment">// log-end-offset</span>
for (const [name, g] of Object.entries(groups)) {
  const online = !(name === 'analytics-group' &amp;&amp; analyticsDown);
  if (online) {
    while (g.committedOffset &lt; leo) { g.processed++; g.committedOffset++; }
  }
  const lag = leo - g.committedOffset;
  if (lag &gt; g.peakLag) g.peakLag = lag;
}</code></pre>

<p>Real execution output (measured on the authoring machine — macOS arm64, Node v26.8.1; counts and simulated latency math are deterministic across machines):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Kịch bản: 60 lượt đặt phòng LabFlow · timeout HTTP=500ms · retry=2
Sự cố: dịch vụ Analytics chậm lên 650ms từ lượt #21 đến #45 (25 lượt)

Kiến trúc                              | Đặt thành công | Thất bại | p95 phản hồi | Lượt gọi phụ | Retry thừa
---------------------------------------+----------------+----------+--------------+--------------+-----------
1. API đồng bộ (bình thường)           |          60/60 |        0 |       235 ms |          360 |          0
2. API đồng bộ (Analytics chậm 650ms)  |          35/60 |       25 |      1695 ms |          410 |         50
3. Tách bằng nhật ký Kafka (Analytics) |          60/60 |        0 |        89 ms |          180 |          0

Trạng thái 4 consumer group ở Kiến trúc 3 (log-end-offset=60):
  - notification-group   đã xử lý=60/60 | committedOffset=60 | lag đỉnh=0
  - analytics-group      đã xử lý=60/60 | committedOffset=60 | lag đỉnh=25
  - audit-group          đã xử lý=60/60 | committedOffset=60 | lag đỉnh=0
  - search-group         đã xử lý=60/60 | committedOffset=60 | lag đỉnh=0

Kết luận đo từ mô phỏng:
  =&gt; Gọi API đồng bộ: 1 dịch vụ phụ (Analytics) chậm đã kéo sập 25/60 lượt đặt phòng, đẩy p95 lên 1695 ms và bắn thêm 50 lượt retry dội ngược.
  =&gt; Tách qua nhật ký Kafka: đặt phòng đạt 60/60 ở p95=89 ms; 3 nhóm khác lag đỉnh=0 (do mô phỏng xử lý tức thời); analytics-group chỉ lag đỉnh=25 rồi tự bù đủ 60/60.
  =&gt; Lưu ý đối chứng: cô lập lỗi đơn thuần cũng làm được bằng timeout ngắn/circuit breaker hoặc hàng đợi việc (BullMQ); lợi thế riêng của Kafka là nhiều nhóm đọc độc lập cùng sự kiện và phát lại.</div>

<p>Look closely at the three rows of that table — and notice two important caveats so we keep the comparison honest. Even when every service is healthy (row 1), chaining 6 synchronous hops gives a p95 latency of <code>235 ms</code> and <code>360</code> downstream calls. When a single auxiliary service (<code>Analytics</code>) degrades inside a naive synchronous chain (row 2), <strong>25 out of 60 real bookings fail</strong>, p95 explodes over 7× to <code>1695 ms</code>, and <code>50</code> extra retries hammer the struggling service. With the append-only log (row 3), the booking path runs only the 3 critical calls (Inventory + Payment + fast append = <code>180</code> calls total), keeps p95 at <code>89 ms</code>, delivers <code>60/60</code> bookings, and lets <code>analytics-group</code> absorb a peak lag of <code>25</code> before catching up to <code>60/60</code> (note that the other 3 groups show <code>lag=0</code> simply because this simulation models instantaneous consumption; on a real cluster, any consumer slower than the producer builds lag).</p>
<p><strong>Crucial counterpoint — Kafka is NOT the only way to isolate a slow auxiliary service:</strong> If your only problem is preventing a slow <code>Analytics</code> call from breaking checkout, you do <em>not</em> need Kafka. Calling Analytics non-blockingly (fire-and-forget), capping it with a strict short timeout + <strong>circuit breaker / bulkhead</strong>, or pushing one job into a <strong>Work Queue (BullMQ / SQS / PostgreSQL <code>SKIP LOCKED</code>)</strong> also shields the user request. <strong>Kafka's distinct advantage</strong> only kicks in when you need <em>multiple independent consumer groups</em> reading the exact same durable event stream at different speeds <em>and</em> the ability to rewind and replay past events without touching the producer or source database:</p>

<table>
  <thead>
    <tr>
      <th>Failure or growth scenario</th>
      <th>Direct synchronous HTTP chain</th>
      <th>Work queue / Circuit breaker (BullMQ/SQS, short timeout + bulkhead)</th>
      <th>Decoupled event log (Kafka)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>One auxiliary downstream service slows down</td>
      <td>Blocks caller threads, spikes p95 latency, fails user-facing requests</td>
      <td><strong>Also isolates user path cleanly:</strong> circuit breaker/short timeout degrades Analytics gracefully, or BullMQ/SQS buffers jobs for retry</td>
      <td>User path unaffected; slow service accumulates measurable consumer lag on its own offset</td>
    </tr>
    <tr>
      <td>A brand-new team wants the same booking events</td>
      <td>Producer team must edit code, add new HTTP client, timeout, and retry logic</td>
      <td>Producer still has to enqueue an extra job/queue per new consumer (or add custom fan-out routing)</td>
      <td><strong>Kafka's unique edge:</strong> new team creates its own consumer group on the existing topic without touching producer code</td>
    </tr>
    <tr>
      <td>Downstream service is offline for 15 minutes during deploy</td>
      <td>Events dropped or caller must persist and retry manually</td>
      <td>Fire-and-forget / open circuit breaker drops events; a work queue (SQS/BullMQ) buffers until the worker returns — once processed, SQS deletes the message via <code>DeleteMessage</code>, whereas BullMQ keeps completed jobs by default as job-state records (not a multi-group event log) and is typically configured to trim them with <code>removeOnComplete</code></td>
      <td>Broker retains events on disk (default 7 days = <code>log.retention.hours=168</code>); consumer resumes from committed offset without deleting for other teams</td>
    </tr>
    <tr>
      <td>A bug corrupted Analytics numbers for the last 2 days</td>
      <td>Impossible to reconstruct unless manually queried from raw DB dumps</td>
      <td>SQS deletes the message after processing (<code>DeleteMessage</code>); BullMQ keeps completed jobs by default, but those are job-state records — not an event log where each group reads independently and rewinds its offset — and are usually pruned with <code>removeOnComplete</code></td>
      <td><strong>Kafka's unique edge:</strong> reset <code>analytics-group</code> offset back 2 days and replay — other consumer groups are untouched</td>
    </tr>
    <tr>
      <td>What you still MUST keep synchronous</td>
      <td>Anything the user needs immediately to confirm truth (auth, inventory lock, payment authorization)</td>
      <td>Same rule: critical validation stays on the synchronous request path</td>
      <td>Same rule: Kafka does not replace synchronous validation on the critical path</td>
    </tr>
  </tbody>
</table>

<h3>2. Real incidents with verified sources — and how misusing Kafka breaks your app</h3>
<p>Before you fall in love with Kafka and want to install it everywhere, read real production engineering evidence. Kafka solves synchronous coupling brilliantly at large scale — and introduces an entirely new class of failure modes you must own.</p>

<ul>
  <li><strong>Cloudflare (24/01/2023) — "Healthy" consumers that silently stop making progress:</strong> On its official engineering blog (<a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">Intelligent, automatic restarts for unhealthy Kafka consumers</a>), Cloudflare documented a subtle production problem running Kafka consumers on Kubernetes. Traditional liveness checks only verified that the consumer process was alive and still connected to the broker. In reality, a consumer could get stuck internally while keeping its TCP connection open — reporting "healthy" while processing zero messages. Cloudflare had to engineer offset/lag-progression health checks (verifying whether the committed offset was actually advancing) so Kubernetes could automatically restart wedged consumers.</li>
  <li><strong>Cloudflare (19/07/2022) — A real-world example of large-scale Kafka operations and team investment:</strong> In an earlier official blog post (<a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">Using Apache Kafka to process 1 trillion inter-service messages</a>), Cloudflare shared that it has run Kafka in production since 2014 across <strong>14 separate clusters and roughly 330 nodes</strong> across multiple data centers, processing over <strong>one trillion inter-service messages</strong> over eight years — backed by a dedicated Go client wrapper (around Sarama), strict "one Protobuf message type per topic" governance on its Messagebus cluster, and a connector framework built on Kafka Connect. Treat this as a concrete example of the scale, governance discipline, and dedicated platform team needed to self-operate large Kafka clusters (smaller multi-team organizations can still adopt Managed Kafka when fan-out and replay needs justify it, as we evaluate in Section 3).</li>
  <li><strong>Real incidents on <code>cuongthai.com</code> — why the right fix was NOT Kafka:</strong> Look at actual incidents recorded on <code>cuongthai.com</code> (running Next.js + Express/TypeScript + PostgreSQL + Redis via Docker Compose on one 6 GB RAM VPS):
    <ul>
      <li>On <strong>18/08/2026</strong>, a deploy crashed mid-way with <code>no space left on device</code> when VPS disk free space dropped to <strong>1.8 GB</strong> during a Next.js build (and earlier, Docker build cache had swelled to 7.6 GB on the same disk as PostgreSQL, while parallel builds on the 6 GB VPS were killed with exit <code>137</code>). Separately, Docker image builds were moved to a separate build machine so the VPS only pulls images and swaps containers, plus a weekly disk-cleanup cron job was added as a safeguard. Running a 3-broker Kafka cluster plus disk segments on that same 6 GB VPS would have worsened memory and disk pressure dramatically.</li>
      <li>On <strong>03/07/2026</strong> and <strong>06/07/2026</strong>, two push-triggered deploy workflows raced each other (producing 500 errors from lagging DB schema, <code>Exited (137)</code>, and orphan containers) — fixed by removing deploy-on-push and deploying manually via one script with a fixed sequence.</li>
      <li>On <strong>19–20/08/2026</strong>, concurrent desktop app release sessions triggered 11 version bumps in 4.5 hours and built one release twice over itself — fixed by a single release script checking that no build is running and the version is unpublished, verifying files after build, plus a second guardrail inside the GitHub Actions workflow blocking overwrites of published releases. None of these real incidents needed Kafka; each was solved with a simpler, targeted operational fix.</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming "connected to Kafka" means "your consumer is working."</strong> Exactly as Cloudflare reported on 24/01/2023, a Kafka consumer process can stay alive with green CPU and an open socket to the broker while making zero progress on a stuck partition. Whenever you run Kafka in production, your primary health signal is <strong>consumer lag and committed offset progression</strong> (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>), never just HTTP <code>/healthz</code> returning 200.</p></div>

<h4>Demo 2 (Hypothetical scenario) — Breaking Kafka by stuffing a slow job into the poll() loop</h4>
<p>Here is a classic <em>hypothetical scenario</em> (reproduced by simulation, not attributed to any named company) that hits beginners who force Kafka into a task-queue role. Suppose a team puts a slow per-item task — generating a heavy AI/PDF report — into the same Kafka topic as lightweight booking alerts. In real Kafka 4.x, every consumer must return to <code>poll()</code> within <code>max.poll.interval.ms</code> (default <code>300000</code> ms = 5 minutes); otherwise the broker considers the consumer dead, kicks it out of the consumer group, and triggers a <strong>rebalance</strong> (reassigning partitions among remaining members). Because the slow record's offset was never committed, the next consumer pulls the exact same slow record and dies again!</p>
<p>In the simulation below, we scale <code>max.poll.interval.ms</code> down to <code>5000 ms</code> (and the heavy job to <code>6500 ms</code>) and cap the loop at <code>MAX_REBALANCE_ROUNDS = 4</code> so the output stays compact (in a real cluster, the rebalance loop repeats indefinitely until an engineer intervenes):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-0-9-bat-dau-khi-nao-can/02-mo-phong-dung-sai-kafka-cho-viec-cham.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/kafka-0-9-bat-dau-khi-nao-can/02-mo-phong-dung-sai-kafka-cho-viec-cham.mjs</span>
<span class="tok-comment">// Real Kafka 4.x default max.poll.interval.ms = 300000 ms (5 min); scaled to 5000 ms here.</span>
const MAX_POLL_INTERVAL_MS = Number(process.env.MAX_POLL_INTERVAL_MS ?? 5000);
const HEAVY_JOB_MS = Number(process.env.HEAVY_JOB_MS ?? 6500);

<span class="tok-comment">// Wrong pattern: executing the 6500ms job inline inside Kafka's poll() loop</span>
<span class="tok-comment">// (Capped at MAX_REBALANCE_ROUNDS=4 for compact output; repeats until fixed in production)</span>
for (let round = 1; round &lt;= MAX_REBALANCE_ROUNDS; round++) {
  const owner = consumers[ownerIdx];
  const rec = partition0[committedOffset];
  heavyDuplicateStarts++;
  if (rec.durationMs &gt; MAX_POLL_INTERVAL_MS) {
    rebalances++;
    <span class="tok-comment">// Broker evicts owner; committedOffset stays stuck at 2; partition moves to next consumer</span>
    ownerIdx = (ownerIdx + 1) % consumers.length;
  }
}

<span class="tok-comment">// Right pattern: INSERT the job durably into PostgreSQL/BullMQ &amp; await confirmation (~5ms), THEN commit offset</span>
<span class="tok-comment">// (Never hand off to an in-memory worker pool and commit — if the worker crashes, the job is lost = at-most-once!)</span>
for (const rec of partition0) {
  const handlerMs = rec.type === 'HEAVY_AI_PDF_REPORT' ? 5 : rec.durationMs;
  committedOffset = rec.offset + 1;
}</code></pre>

<p>Real execution output (macOS arm64, Node v26.8.1 — deterministic counts):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tỉ lệ thời gian co gọn: max.poll.interval.ms=5000ms (thật trên Kafka 4.x mặc định: 300000ms = 5 phút)
Partition 0 có 12 bản ghi: offset 2 là job nặng (6500ms), phía sau có 9 sự kiện nhẹ (20ms).

=== A) Dùng sai Kafka: chạy job nặng trực tiếp trong vòng poll() ===
  [consumer-A] xử lý xong offset 0..1 (nhẹ) -&gt; committedOffset=2
  [Vòng 1] consumer-A rút offset=2 (HEAVY_AI_PDF_REPORT, mất 6500ms &gt; max.poll.interval.ms=5000ms) -&gt; BỊ LOẠI khỏi nhóm! Rebalance #1; chưa commit offset=2
  [Vòng 2] consumer-B rút offset=2 (HEAVY_AI_PDF_REPORT, mất 6500ms &gt; max.poll.interval.ms=5000ms) -&gt; BỊ LOẠI khỏi nhóm! Rebalance #2; chưa commit offset=2
  [Vòng 3] consumer-A rút offset=2 (HEAVY_AI_PDF_REPORT, mất 6500ms &gt; max.poll.interval.ms=5000ms) -&gt; BỊ LOẠI khỏi nhóm! Rebalance #3; chưa commit offset=2
  [Vòng 4] consumer-B rút offset=2 (HEAVY_AI_PDF_REPORT, mất 6500ms &gt; max.poll.interval.ms=5000ms) -&gt; BỊ LOẠI khỏi nhóm! Rebalance #4; chưa commit offset=2
Kết quả A (mô phỏng dừng ở 4 vòng để in gọn; thực tế lặp tới khi sửa): rebalance=4 lần | job nặng bị chạy trùng=4 lần | committedOffset kẹt ở=2 | sự kiện nhẹ bị chặn phía sau=9/9

=== B) Dùng đúng công cụ: INSERT job bền sang Work Queue (BullMQ / PG SKIP LOCKED) rồi mới commit ===
Kết quả B: rebalance=0 lần | job nặng lưu bền vào Work Queue=1 lần (xác nhận xong mới commit) | thời gian xử lý lâu nhất trong poll()=20ms | committedOffset=12/12 | sự kiện nhẹ bị chặn=0/9</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — using Kafka as a per-job task queue for slow or scheduled work (24h reminders, video transcoding, long AI runs).</strong> As Demo 2 illustrates, a single record taking longer than <code>max.poll.interval.ms</code> traps the partition in a rebalance loop (the simulation stops after 4 rounds — <code>4</code> rebalances and <code>4</code> duplicate starts — to keep output compact; in production it repeats until fixed, leaving <code>9/9</code> healthy fast events stuck behind offset <code>2</code>). And when offloading a slow task from a Kafka consumer, always <strong><code>INSERT</code> the job durably into PostgreSQL or BullMQ and await confirmation before committing the Kafka offset</strong> — handing it to an in-memory worker pool and committing early turns a crash into silent job loss (at-most-once). For per-item delays, cancellations, priorities, and multi-minute jobs, use a Work Queue such as BullMQ (<a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Queues &amp; Background Jobs</a>), AWS SQS (<a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">AWS 9.1</a>), or PostgreSQL <code>SKIP LOCKED</code>. We examine rebalancing deeply in <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>.</p></div>

<h4>What if… and the attacker's perspective</h4>
<ul>
  <li><strong>Attacker angle 1 — Synchronous Fan-Out Amplification DoS:</strong> On an architecture with direct synchronous HTTP chains and aggressive retries (like Demo 1 Row 2), an attacker does not need a massive botnet. Sending a moderate burst of requests to one checkout or search endpoint that fans out synchronously to 4–6 services causes thread-pool exhaustion and retry storms across the whole backend. <em>Defense:</em> keep the HTTP request path minimal, enforce strict timeouts and bounded retries with jitter (<a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2</a>), apply rate limits at the edge, and decouple non-critical side effects via a queue or event log.</li>
  <li><strong>Attacker angle 2 (Hypothetical scenario) — Exposed "demo Kafka" left unhardened on a student VPS:</strong> Consider this <em>hypothetical scenario</em>: a developer installs Kafka on a public VPS just to try it out, leaves port <code>9092</code> exposed on <code>0.0.0.0</code> without TLS/SASL/ACL, and keeps the Kafka default <code>auto.create.topics.enable=true</code>. Any automated scanner can produce junk messages to random topic names until the VPS disk hits <code>no space left on device</code> — crashing PostgreSQL and nginx sharing that disk. <em>Defense:</em> never expose broker ports to the public internet (bind to private Docker/VPC networks), disable <code>auto.create.topics.enable</code> in production, and configure TLS + SASL + per-service ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</li>
  <li><strong>"What if I only have 1 consumer today, but might have 4 teams next year?"</strong> Do not install Kafka a year early! Write clean domain events inside your PostgreSQL transaction using the Transactional Outbox pattern (<a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) or dispatch through BullMQ/Redis Streams today. The day your traffic and team count actually cross the threshold, you swap the outbox relay target to Kafka without rewriting your business logic.</li>
  <li><strong>"What if my company ALREADY runs a managed or shared Kafka cluster?"</strong> That changes the math completely! If an SRE/platform team already operates Kafka (monitoring, upgrades, ACLs, Schema Registry all in place), the marginal operational cost for your team to add one new topic is tiny — whereas spinning up a brand-new standalone broker for one small team is expensive.</li>
</ul>

<h3>3. When Kafka earns its operational cost — and why student projects usually do NOT need it</h3>
<p>Why do senior engineers pause before saying "yes" to Kafka? Because installing a single Kafka container in Docker on your laptop takes two minutes, while <strong>operating Kafka reliably in production</strong> is a five-layer iceberg. To avoid a single point of failure, production Kafka needs at least <strong>3 KRaft brokers</strong> with recommended durability settings: <code>replication.factor=3</code> (3 copies of each partition across brokers), <code>min.insync.replicas=2</code> (at least 2 caught-up replicas — called <strong>ISR</strong>, In-Sync Replicas — must confirm a write; learn in <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>), and producer <code>acks=all</code> (the producer waits until every in-sync replica confirms; default in Kafka 4.x Java client since KIP-679, learn in <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Lesson 2.3</a>), plus continuous governance:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Cluster &amp; Storage</span><span class="lz-v">Minimum 3 independent KRaft brokers (Kafka 4.0+ dropped ZooKeeper), NVMe/SSD capacity planning for <code>RF=3</code> × retention days, OS <strong>page cache</strong> RAM sizing (OS disk buffer keeping sequential reads/writes fast; learn in <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>), and disk-full alerts.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Topic &amp; Schema Governance</span><span class="lz-v">Disabling <code>auto.create.topics.enable</code>, choosing <strong>partition</strong> counts up front (ordered sub-logs that cannot be shrunk; learn in <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">5.2</a>), and checking Avro/Protobuf/JSON formats in <strong>Schema Registry</strong> (central format validator preventing breaking payload changes; learn in <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Consumer Health &amp; Lag</span><span class="lz-v">Tracking consumer lag, <strong>under-replicated partitions</strong> (partitions whose follower copies fell behind the leader; learn in <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>), rebalance storms, dead-letter topics (DLT), and offset-progression health checks (Cloudflare's 2023 lesson).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Security &amp; Multi-Tenancy</span><span class="lz-v">TLS encryption in transit, SASL authentication, and least-privilege ACLs per service so one compromised worker cannot read billing topics or poison other teams' streams.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Lifecycle &amp; Upgrades</span><span class="lz-v">Rolling upgrades across brokers without downtime, partition reassignments when adding nodes, disaster-recovery drills, or paying monthly managed bills (Confluent Cloud, Amazon MSK, Redpanda).</span></div>
</div>

<p>Now walk through this five-step Go/No-Go decision tree before adding Kafka to any real project:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Do you only need background jobs (emails, image resize, 24h reminders, retries)?</div><div class="lz-nsub"><strong>Stop here — NO Kafka.</strong> Use PostgreSQL <code>FOR UPDATE SKIP LOCKED</code> (if you want zero extra infra) or BullMQ on Redis / AWS SQS / RabbitMQ (<a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Are you running on 1 small VPS (4–8 GB RAM) with 1–3 developers (e.g., team project or <code>cuongthai.com</code>)?</div><div class="lz-nsub"><strong>NO Kafka in production.</strong> A 3-broker cluster does not fit a 6 GB VPS and gives you no fault tolerance on a single machine anyway. Use PostgreSQL + Redis/BullMQ (or Redis Streams for lightweight fan-out).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Do 3+ independent services/teams need the same event stream at different speeds?</div><div class="lz-nsub"><strong>Strong Kafka signal (+1).</strong> Example: Order events consumed independently by Inventory, Fraud Detection, Search Index, Data Warehouse, and Audit without coupling teams.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Do you need multi-day replay on cheap disk, strict per-key ordering at high throughput, or CDC?</div><div class="lz-nsub"><strong>Strong Kafka signal (+1).</strong> Retaining days or weeks of events — or streaming PostgreSQL's <strong>WAL</strong> (Write-Ahead Log) via <strong>Debezium CDC</strong> (Change Data Capture turning DB row changes into Kafka events; learn in <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>) — is where disk-backed sequential logs beat RAM-bound queues.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Only if you already triggered step 3 and/or step 4: do you have ops capacity OR Managed Kafka budget (or an existing company cluster)?</div><div class="lz-nsub"><strong>YES (given steps 3–4 are met) → Adopt Kafka (KRaft 3+ brokers or Managed).</strong> Having ops capacity alone without the fan-out/replay/ordering/CDC needs in steps 3–4 is NOT a reason to add Kafka. If you pass steps 3–4 but lack ops capacity, start with Managed Kafka or lighter alternatives (Redis Streams / SNS+SQS) until the business justifies the ops investment.</div></div></div>
</div>

<h4>Demo 3 — Back-of-the-envelope Go/No-Go Scorecard (lesson heuristic, illustrative assumptions)</h4>
<p>Instead of arguing by gut feeling, run our transparent estimation script. Every assumption is printed explicitly (<code>1 KiB</code> average record, <code>RF=3</code> replication factor, <code>86,400</code> seconds/day, binary <code>GiB = 1024^3</code> bytes). <strong>Important:</strong> the throughput and group counts in rows 1–5 (including LabFlow and <code>cuongthai.com</code>) are <em>illustrative assumptions, not real telemetry</em>, and the 5-signal scorecard is a <em>lesson heuristic</em> (not a hard industry standard) where replay (<code>MY_REPLAY=1</code>) is entered separately from retention days and signal (3) checks sustained throughput (<code>&gt;= 1000</code> events/sec) rather than disk footprint:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-0-9-bat-dau-khi-nao-can/03-bo-tinh-quyet-dinh-co-can-kafka.mjs (core excerpt)</span>
<span class="tok-comment">// Run: node chay/kafka-0-9-bat-dau-khi-nao-can/03-bo-tinh-quyet-dinh-co-can-kafka.mjs</span>
<span class="tok-comment">// Test your own app: MY_EPS=1500 MY_GROUPS=4 MY_DAYS=7 MY_REPLAY=1 MY_OPS=1 node chay/kafka-0-9-bat-dau-khi-nao-can/03-bo-tinh-quyet-dinh-co-can-kafka.mjs</span>
const AVG_RECORD_BYTES = 1024; <span class="tok-comment">// 1 KiB average record (key + headers + compact payload)</span>
const REPLICATION_FACTOR = 3;  <span class="tok-comment">// production durability standard</span>
const SECONDS_PER_DAY = 86400;

function evaluate(s) {
  const rawBytesPerDay = s.eps * AVG_RECORD_BYTES * SECONDS_PER_DAY;
  const rf3GiB = (rawBytesPerDay * s.retentionDays * REPLICATION_FACTOR) / (1024 ** 3);

  <span class="tok-comment">// 5 lesson-heuristic signals (illustrative guide, not a rigid industry threshold):</span>
  let signals = 0;
  if (s.groups &gt;= 3) signals++;                        <span class="tok-comment">// (1) 3+ independent consumer groups</span>
  if (s.needsReplay &amp;&amp; s.retentionDays &gt;= 3) signals++; <span class="tok-comment">// (2) explicit replay flag + &gt;= 3 days retention</span>
  if (s.eps &gt;= 1000) signals++;                        <span class="tok-comment">// (3) sustained high throughput (&gt;= 1000 eps; not disk size)</span>
  if (s.needsStrictKeyOrder) signals++;                <span class="tok-comment">// (4) strict per-key ordering at parallel scale</span>
  if (s.hasDedicatedOpsOrManagedBudget) signals++;     <span class="tok-comment">// (5) ops capacity or managed budget</span>

  let verdict = 'PostgreSQL SKIP LOCKED / BullMQ';
  if (signals &gt;= 4) verdict = 'NÊN DÙNG Apache Kafka';
  else if (signals === 3) verdict = 'Cân nhắc Managed Kafka / Redis Streams';
  else if (s.eps &gt;= 100) verdict = 'BullMQ / SQS / Redis Streams';
  return { rf3GiB, signals, verdict };
}</code></pre>

<p>Real execution output (macOS arm64, Node v26.8.1 — pure back-of-the-envelope arithmetic under the illustrative assumptions printed on lines 1–2):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật] Bảng tính ước lượng (heuristic của bài, không phải ngưỡng chuẩn hay telemetry thật)
Giả định: bản ghi=1024B (1 KiB) · RF=3 · 1 ngày=86400s · số Tin/s &amp; Nhóm ở dòng 1-5 đều là giả định minh hoạ

Dự án                                  |   Tin/s | Nhóm | Lưu(ng) | Đĩa RF=3 (GiB) | Tín hiệu | Khuyến nghị
---------------------------------------+---------+------+---------+----------------+----------+-------------------------------
1. LabFlow (giả định minh hoạ)         |       5 |    1 |       1 |           1.24 |      0/5 | PostgreSQL SKIP LOCKED / BullMQ
2. cuongthai.com (giả định minh hoạ)   |      15 |    2 |       1 |           3.71 |      0/5 | PostgreSQL SKIP LOCKED / BullMQ
3. Startup TMĐT nhỏ (giả định)         |     150 |    2 |       1 |          37.08 |      0/5 | BullMQ / SQS / Redis Streams
4. Fintech / Ví nhiều đội (giả định)   |    3000 |    6 |      14 |       10382.08 |      5/5 | NÊN DÙNG Apache Kafka
5. Sàn TMĐT flash sale (giả định)      |   25000 |    8 |       7 |       43258.67 |      5/5 | NÊN DÙNG Apache Kafka

Lưu ý vận hành: cụm Kafka chịu lỗi tối thiểu cần 3 broker KRaft độc lập (kèm giám sát lag, sao lưu cấu hình, ACL).
Đồ án 1 VPS 6 GB RAM (tín hiệu 0/5): dùng PostgreSQL / BullMQ cho production; chỉ chạy Kafka 1 node Docker trên máy cá nhân để HỌC và dựng bài mẫu phỏng vấn.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Resume-Driven Development": bolting Kafka onto a 3-student CRUD project on one 6 GB VPS.</strong> Look at row 1 of Demo 3 (illustrative assumption: 5 events/second, 1 consumer group): it scores <code>0/5</code> Kafka signals. Putting Kafka on a single student VPS gives you zero high availability (1 machine dies = everything dies), eats RAM and disk space needed by PostgreSQL, and makes grading demos fragile. <strong>Crucial distinction:</strong> Do NOT force Kafka into a tiny production VPS — DO run a 1-node KRaft Kafka container locally in Docker (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>) to build this course's portfolio capstone (<a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Chapter 11</a>), and explain in interviews <em>both</em> how you built it AND why you would keep a small 1-VPS app on PostgreSQL/BullMQ!</p></div>

<h4>Seeing both sides in real application code (Node.js &amp; Spring Boot)</h4>
<p>When your project scores <code>0/5</code>–<code>2/5</code> (like team project or <code>cuongthai.com</code> under the illustrative assumptions above), a 10-line PostgreSQL <code>FOR UPDATE SKIP LOCKED</code> worker or BullMQ queue keeps your entire stack inside PostgreSQL/Redis. When your project scores <code>4/5</code>–<code>5/5</code> (multi-team fintech or flash-sale e-commerce), you publish events to Kafka with strict durability and <strong>idempotent</strong> producer settings (retrying after a network glitch does not create duplicate broker writes; learn in <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>). Compare both patterns side by side:</p>
<pre><code class="language-javascript"><span class="tok-comment">// (Reference only — not executed here; requires PostgreSQL or a Kafka broker from Lesson 0.2;</span>
<span class="tok-comment">//  equivalent decoupling and lag behavior ran in Demo 1 above.)</span>

<span class="tok-comment">// --- OPTION A (0/5 signals — e.g., team project / cuongthai.com): PostgreSQL SKIP LOCKED ---</span>
<span class="tok-comment">// Zero extra broker to deploy, monitor, or back up.</span>
const nextJobs = await pgClient.query(&#96;
  UPDATE background_jobs
  SET status = 'processing', locked_at = NOW()
  WHERE id = (
    SELECT id FROM background_jobs
    WHERE status = 'pending' AND run_at &lt;= NOW()
    ORDER BY id
    FOR UPDATE SKIP LOCKED
    LIMIT 1
  )
  RETURNING id, payload
&#96;);

<span class="tok-comment">// --- OPTION B (4/5+ signals — multi-team scale): Node.js KafkaJS producer ---</span>
<span class="tok-comment">// Note: check KafkaJS GitHub/npm maintenance status or consider @confluentinc/kafka-javascript for production.</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-booking-api', brokers: ['127.0.0.1:9092'] });
<span class="tok-comment">// KafkaJS docs require maxInFlightRequests: 1 for idempotent: true (unlike Java kafka-clients which allows up to 5).</span>
const producer = kafka.producer({ idempotent: true, maxInFlightRequests: 1 });

export async function publishBookingCreated(booking) {
  await producer.send({
    topic: 'labflow.bookings.v1',
    acks: -1, <span class="tok-comment">// -1 in KafkaJS means acks=all (wait for all in-sync replicas)</span>
    messages: [{ key: booking.roomId, value: JSON.stringify(booking) }],
  });
}</code></pre>

<p>On the Java / Spring Boot side (common in enterprise banking, telecom, and projects at outsourcing companies), here is how you decouple the producer via <code>KafkaTemplate</code> and <strong>reduce rebalance risk</strong> on the consumer: the key rule is keeping the <code>@KafkaListener</code> handler fast by durably persisting heavy jobs into a work queue (PostgreSQL/BullMQ) instead of running them inline, alongside lowering <code>max.poll.records</code> from its default 500 to 50 so each polled batch completes well within <code>max.poll.interval.ms</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// (Reference only — not executed here; requires Spring Boot + Kafka broker from Lesson 0.2;</span>
<span class="tok-comment">//  equivalent behavior ran in Demo 1 and Demo 2 above.)</span>
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class BookingEventService {
    private final KafkaTemplate&lt;String, String&gt; kafkaTemplate;

    public BookingEventService(KafkaTemplate&lt;String, String&gt; kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    <span class="tok-comment">// Producer: key = roomId preserves per-room order inside a single partition</span>
    public void emitBookingCreated(String roomId, String payloadJson) {
        kafkaTemplate.send("labflow.bookings.v1", roomId, payloadJson);
    }

    <span class="tok-comment">// Consumer: keep handler fast so poll() finishes well inside max.poll.interval.ms</span>
    @KafkaListener(topics = "labflow.bookings.v1", groupId = "analytics-group")
    public void onBookingCreated(String payloadJson) {
        <span class="tok-comment">// Fast DB upsert / metric increment; for multi-minute PDF/AI tasks,</span>
        <span class="tok-comment">// durably INSERT a job into PostgreSQL/BullMQ first, then return so offset commits safely!</span>
    }
}

<span class="tok-comment">// application.properties (Spring Boot 3 / Spring for Apache Kafka):</span>
<span class="tok-comment">// spring.kafka.producer.acks=all</span>
<span class="tok-comment">// spring.kafka.producer.properties.enable.idempotence=true</span>
<span class="tok-comment">// spring.kafka.consumer.properties.max.poll.records=50       (reduced from default 500 to shrink batch time)</span>
<span class="tok-comment">// spring.kafka.consumer.properties.max.poll.interval.ms=300000 (Kafka 4.x default = 5 min, shown explicitly)</span></code></pre>

<div class="note-ct"><p><strong>Illustrative estimate for <code>cuongthai.com</code>:</strong> Today, <code>cuongthai.com</code> runs on a single 6 GB VPS (Cloudflare → nginx → Docker Compose with Next.js, Express, PostgreSQL, Redis, and Cloudflare R2). Under the illustrative assumptions in Demo 3 (not real telemetry), it scores <code>0/5</code> on this lesson's heuristic scorecard. Keeping <code>cuongthai.com</code> on PostgreSQL + Redis is <em>good</em> architecture, not a shortcut. You are learning Kafka in this course so that when you join an internship team at an outsourcing company or build million-user backends, you can operate, debug, and defend real Kafka clusters with confidence.</p></div>

<h3>4. Your Kafka course roadmap — prerequisites, outcomes, LabFlow project &amp; weekly rhythm</h3>
<p>Before locking in your study schedule, here is a quick 3-point recap of the course onboarding (see <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Start here (1/2)</a> for the full milestone table and history):</p>
<ul>
  <li><strong>Prerequisites:</strong> Comfort with one backend language (<a href="/courses/nodejs">Node.js</a> or <a href="/courses/spring-boot">Spring Boot</a>), basic SQL/transactions (<a href="/courses/postgresql">PostgreSQL</a>), and basic Docker Compose (<a href="/courses/docker">Docker</a>); <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> and <a href="/courses/redis">Redis</a> Ch. 8 are helpful but optional.</li>
  <li><strong>Outcomes &amp; career roles:</strong> After Chapter 11 you will run KRaft clusters, build Node.js and Spring Boot producers/consumers, prevent data loss/duplicates, stream PostgreSQL changes via CDC, and monitor consumer lag — core skills for <strong>Backend Developer (Node.js/Java)</strong>, <strong>Data Engineer</strong>, and <strong>Platform / SRE</strong> interviews.</li>
  <li><strong>Course-long project &amp; topic registration:</strong> Every chapter adds a milestone to one capstone track — pick from 5 suggested tracks (<strong>LabFlow</strong>, <strong>FlashSaleShop</strong>, <strong>RidePulse</strong>, <strong>MiniBank Ledger</strong>, <strong>CampusPulse</strong>) or your own custom domain (≥ 3 consumer groups, 1 keyed ordering stream, 1 PostgreSQL CDC flow) and <strong>register your chosen project topic</strong> in your study notes before <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a>.</li>
</ul>

<p>Apache Kafka has a steep reputation only when learners try to memorize 80 configuration flags without seeing what happens underneath. This 12-chapter course is structured in four progressive phases so every concept builds on the previous one — and every chapter ends with a hands-on <strong>Lab + Project Milestone</strong> and an <strong>8-question scenario quiz</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1 · Ch. 0–1</span><span class="lz-t">Mental Model &amp; Broker Internals</span><span class="lz-d">Messaging models (<a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">0.1</a>), local KRaft Docker setup (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">0.2</a>), topics/partitions/offsets (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">1.1</a>), replication/ISR (in-sync copies, <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">1.3</a>), segments &amp; OS page cache (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">1.4</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2 · Ch. 2–4</span><span class="lz-t">Producers, Consumers &amp; Guarantees</span><span class="lz-d">Keys/partitioning, <code>acks</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">2.3</a>) &amp; idempotent producer (<a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">2.4</a>), consumer groups (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">3.2</a>), committed offsets (<a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">3.3</a>), rebalancing (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">3.4</a>), idempotent consumers (safe to re-run without duplicate effects, <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">4.2</a>), transactions &amp; DLQ.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3 · Ch. 5–8</span><span class="lz-t">Real Apps, CDC &amp; Stream Processing</span><span class="lz-d">Event design &amp; Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">5.3</a>), Spring Boot &amp; Node.js (KafkaJS) + Testcontainers, Kafka Connect + PostgreSQL WAL/Debezium CDC (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">7.2</a>) + Outbox, Kafka Streams.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 4 · Ch. 9–11</span><span class="lz-t">Production Ops, Tradeoffs &amp; Capstone</span><span class="lz-d">Lag &amp; under-replicated partitions monitoring (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">9.1</a>), TLS/SASL/ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">9.2</a>), Managed Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">9.4</a>), RabbitMQ/SQS/Pulsar comparison (<a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">10.1</a>), interviews, and the multi-service Capstone (<a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Ch. 11</a>).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Weeks</th>
      <th>Chapters</th>
      <th>Suggested pace</th>
      <th>LabFlow Milestone you build</th>
      <th>Checkpoint before moving on</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Week 1</td>
      <td>Section 0 + Chapter 1</td>
      <td>5–7 hours/week</td>
      <td>Event map + Go/No-Go ADR (<a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0</a>); custom mini-log with partitions &amp; offsets</td>
      <td>Explain topic, partition (Lesson 1.1), offset, ISR (caught-up replicas, Lesson 1.3), and page cache (OS disk RAM buffer, Lesson 1.4) in plain words</td>
    </tr>
    <tr>
      <td>Weeks 2–3</td>
      <td>Chapters 2 &amp; 3</td>
      <td>6–8 hours/week</td>
      <td>Booking producer with partition keys; notification consumer group + lag measurement</td>
      <td>Predict what happens when you add consumers past partition count (Lesson 3.2) or commit offset before processing (Lesson 3.3)</td>
    </tr>
    <tr>
      <td>Week 4</td>
      <td>Chapter 4 + Chapter 5</td>
      <td>6–8 hours/week</td>
      <td>Idempotent late-fee processor (safe to retry via PostgreSQL <code>UNIQUE</code>, Lesson 4.2); event catalog &amp; Schema Registry rules (Lesson 5.3)</td>
      <td>Explain why Kafka EOS alone does not protect external DB writes or email sends</td>
    </tr>
    <tr>
      <td>Weeks 5–6</td>
      <td>Chapters 6, 7 &amp; 8</td>
      <td>6–8 hours/week</td>
      <td>One Spring Boot + one Node.js service; PostgreSQL WAL/Outbox Debezium CDC (stream DB changes without polling, Lesson 7.2–7.3); windowed room-usage stats</td>
      <td>Trace an event end-to-end from a PostgreSQL <code>INSERT</code> through WAL/Outbox into a downstream consumer</td>
    </tr>
    <tr>
      <td>Weeks 7–8</td>
      <td>Chapters 9, 10 &amp; 11</td>
      <td>7–10 hours/week</td>
      <td>Monitoring dashboard (lag + under-replicated partitions, Lesson 9.1) + incident runbook; full multi-service Docker Compose Order Capstone</td>
      <td>Kill a broker or trigger lag during a demo, recover cleanly, and tell the story in an interview</td>
    </tr>
  </tbody>
</table>

<p><strong>Four study habits that double retention:</strong> (1) Never just read — run every Node.js simulation in <code>chay/</code> and change at least one parameter to see the numbers shift. (2) Keep your prerequisites handy without getting stuck: if Docker Compose, PostgreSQL WAL, or observability metrics feel fuzzy, dip into <a href="/courses/docker">Docker</a>, <a href="/courses/postgresql">PostgreSQL</a>, or <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>, and view the bigger career path in <a href="/roadmap/backend">Backend Roadmap</a>, <a href="/roadmap/nodejs">Node.js Roadmap</a>, <a href="/roadmap/java">Java Roadmap</a>, <a href="/roadmap/data-engineer">Data Engineer Roadmap</a>, or <a href="/roadmap/system-design">System Design Roadmap</a> (and later <a href="/courses/distributed-systems">Distributed Systems</a> when that course is ready). (3) Read both the Node.js and Spring Boot examples even if Node.js is your main stack — enterprise Java interviews test the exact same concepts. (4) Next up: <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Lesson 0.1</a> sharpens queue vs pub/sub vs log from Kafka's point of view, and <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> gets a real Kafka 4.4.0 KRaft broker running on your laptop.</p>

<h3>How teams decide and run Kafka in production companies</h3>
<ul>
  <li><strong>ADR / RFC before adopting Kafka:</strong> Mature engineering teams never spin up Kafka on a whim. They write a short Architecture Decision Record (ADR) listing expected throughput, number of consumer groups, retention days, replay needs, and whether the team can afford self-hosting 3+ KRaft brokers versus buying Managed Kafka (Confluent Cloud, Amazon MSK, Redpanda).</li>
  <li><strong>Topics and schemas managed as code (GitOps / Terraform):</strong> In production, <code>auto.create.topics.enable</code> is set to <code>false</code>. Creating a topic, increasing partitions, or updating a schema goes through a pull request with naming convention checks (e.g., <code>&lt;domain&gt;.&lt;entity&gt;.&lt;event&gt;.v1</code>), compatibility checks in Schema Registry, and an explicit <strong>topic owner</strong> recorded in an event catalog.</li>
  <li><strong>Monitoring consumer lag + runbooks before launch:</strong> No consumer goes live without dashboards and alerts on consumer lag, under-replicated partitions, broker disk utilization, and offset progression (Cloudflare's 2023 lesson), paired with written runbooks for lag spikes, continuous rebalancing, and full disks.</li>
  <li><strong>Testcontainers in CI &amp; rolling upgrades:</strong> Integration tests spin up real ephemeral Kafka containers via Testcontainers instead of mocking brokers; cluster upgrades happen one broker at a time (rolling upgrade) while monitoring under-replicated partitions; every microservice authenticates with its own SASL principal and least-privilege ACLs.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>[internship / Intern] "Your team is building a school room-booking web app (LabFlow) for 500 students on one VPS. Should we use Kafka?"</strong>
    <br><em>Sample answer:</em> No for production deployment. With low traffic, one or two services, and a single VPS, a 3-broker Kafka cluster adds heavy RAM, disk, and operational overhead without delivering fault tolerance. PostgreSQL (with <code>SKIP LOCKED</code>) or BullMQ on Redis handles confirmation emails, image resizing, and 24-hour reminders cleanly and cheaply.
    <br><em>Follow-up "why":</em> "Then why did you put a Kafka project on your CV?" → Because I built a local multi-service capstone on Docker to learn partitioning, consumer groups, idempotency, and CDC — skills needed when joining large enterprise backends.
    <br><em>Common mistake:</em> Saying "Yes, Kafka is modern and scalable so every app should use it" — interviewers immediately flag this as over-engineering.</li>
  <li><strong>[Junior 1–2 years] "Why do direct synchronous REST calls between 5 microservices break down at scale, and how does Kafka fix that?"</strong>
    <br><em>Sample answer:</em> Synchronous chains multiply latency and couple availability: if one non-critical downstream service (like Analytics) slows past the caller timeout, retries amplify load and fail the user-facing checkout (cascading failure). Decoupling auxiliary consumers through Kafka keeps the HTTP critical path short and isolates slowdowns as consumer lag without dropping events.
    <br><em>Follow-up "why":</em> "Should you move inventory deduction or payment authorization into Kafka too?" → Only if the business explicitly accepts asynchronous confirmation (e.g., "order received, verifying payment"); if the user needs an immediate yes/no, keep that check on the synchronous path.
    <br><em>Common mistake:</em> Claiming Kafka makes everything "instantaneous" or forgetting that asynchronous decoupling introduces eventual consistency.</li>
  <li><strong>[Mid 2–3 years] "A colleague wants to put 10-minute video transcoding jobs and 24-hour scheduled email reminders into a Kafka topic. What goes wrong?"</strong>
    <br><em>Sample answer:</em> Two things break. First, a 10-minute handler exceeds <code>max.poll.interval.ms</code> (default 5 minutes in Kafka 4.x), causing the broker to evict the consumer, trigger rebalance storms, and re-deliver the same heavy job repeatedly while blocking every healthy event behind it in that partition. Second, Kafka logs are sequential — arbitrary per-item 24-hour delays and cancellations are awkward. Use a Work Queue (BullMQ, AWS SQS, RabbitMQ) for slow or delayed per-item tasks.
    <br><em>Follow-up "why":</em> "Why not just raise <code>max.poll.interval.ms</code> to 30 minutes?" → Raising it delays detection of a <em>wedged</em> consumer (still alive and sending heartbeats, but stuck processing instead of calling <code>poll()</code>) by up to 30 minutes — whereas a truly crashed consumer still leaves the group after <code>session.timeout.ms</code> (~45 seconds by default) when heartbeats stop — and it still leaves fast messages head-of-line blocked behind a 10-minute job in the same partition.
    <br><em>Common mistake:</em> Answering "just increase <code>max.poll.interval.ms</code>" without addressing head-of-line blocking and tool mismatch.</li>
  <li><strong>[Senior 3+ years] "We currently run PostgreSQL + BullMQ at 80 events/sec. What concrete triggers would convince you to migrate to Kafka, and how would you migrate safely?"</strong>
    <br><em>Sample answer:</em> Concrete triggers include: 3+ independent teams needing the exact same event stream (fan-out without modifying producers), multi-day/week event replay for analytics/ML/audit on disk rather than expensive RAM, sustained high throughput exceeding a single queue instance, or needing CDC from PostgreSQL WAL. To migrate safely, introduce a Transactional Outbox first so domain events are already clean, run a dual-publish or Debezium CDC shadow pipeline to verify consumer parity, monitor lag and offset progression, and cut over one consumer group at a time.
    <br><em>Follow-up "why":</em> "Would you self-host 3 KRaft brokers or buy Managed Kafka first?" → Unless we already have an SRE team experienced in JVM/broker operations, start with Managed Kafka (Confluent Cloud or Amazon MSK) to avoid burning product-engineering time on broker upgrades and disk emergencies.
    <br><em>Common mistake:</em> Answering with vague buzzwords ("when we have big data") instead of concrete fan-out, retention, replay, and team-ops thresholds.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/kafka-0-9-bat-dau-khi-nao-can/01-mo-phong-goi-api-truc-tiep-vo-day-chuyen.mjs</code>, then rerun with stricter retries and slower Analytics: <code>TOTAL_BOOKINGS=100 ANALYTICS_MS=700 TIMEOUT_MS=500 MAX_RETRIES=3 node chay/kafka-0-9-bat-dau-khi-nao-can/01-mo-phong-goi-api-truc-tiep-vo-day-chuyen.mjs</code>. Compare how many extra retries hit Analytics in the sync chain vs the Kafka path.</li>
    <li>Run <code>node chay/kafka-0-9-bat-dau-khi-nao-can/02-mo-phong-dung-sai-kafka-cho-viec-cham.mjs</code>. Next, simulate what happens when the job is fast enough to fit inside the poll window: <code>HEAVY_JOB_MS=3000 MAX_POLL_INTERVAL_MS=5000 node chay/kafka-0-9-bat-dau-khi-nao-can/02-mo-phong-dung-sai-kafka-cho-viec-cham.mjs</code>, and note why head-of-line delay still hurts fast events behind offset <code>2</code>.</li>
    <li>Run <code>node chay/kafka-0-9-bat-dau-khi-nao-can/03-bo-tinh-quyet-dinh-co-can-kafka.mjs</code>, then evaluate your own Capstone / team project by passing explicit estimates: try <code>MY_EPS=200 MY_GROUPS=4 MY_DAYS=7 MY_REPLAY=1 MY_OPS=1 node chay/kafka-0-9-bat-dau-khi-nao-can/03-bo-tinh-quyet-dinh-co-can-kafka.mjs</code> (note it lands at <code>3/5</code> — borderline, not automatic Kafka!), then raise throughput to <code>MY_EPS=1500 MY_GROUPS=4 MY_DAYS=7 MY_REPLAY=1 MY_OPS=1</code> (<code>4/5</code>), and compare with a small team project estimate like <code>MY_EPS=10 MY_GROUPS=1 MY_DAYS=1 MY_REPLAY=0 MY_OPS=0</code> (<code>0/5</code>).</li>
    <li>Write a 6-line Go/No-Go note in your LabFlow project README answering: (a) why LabFlow for 1 school does NOT need Kafka on a 6 GB VPS, and (b) which exact 2 changes (e.g., 50 schools IoT telemetry + 4 independent consumer teams) would trigger adopting Kafka.</li>
  </ol>
  <p><strong>Done when:</strong> all three scripts exit cleanly with code 0, you observe row 2 of Demo 1 hit <code>75</code> extra retries when <code>MAX_RETRIES=3</code> (with 25 degraded bookings) while Kafka stays at <code>0</code> retries and <code>100/100</code> bookings, you verify row 6 in Demo 3 moves from <code>0/5</code> (10 eps) to <code>3/5</code> (200 eps) to <code>4/5</code> (1500 eps with <code>MY_REPLAY=1</code>), and your 6-line Go/No-Go ADR note is saved.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cascading failure</span><span class="v">A chain reaction where one slow or failing downstream service exhausts caller threads/timeouts and retries, bringing down healthy upstream services.</span></div>
  <div class="kv"><span class="k">Retry amplification</span><span class="v">When automatic retries multiply request volume against an already overloaded dependency, accelerating its collapse.</span></div>
  <div class="kv"><span class="k">Critical path</span><span class="v">The minimum set of synchronous operations (e.g., DB write, inventory lock, payment) that must succeed before replying to the user.</span></div>
  <div class="kv"><span class="k">Consumer lag</span><span class="v">The gap between the latest record in a partition (<code>log-end-offset</code>) and the group's last committed offset — your #1 health indicator.</span></div>
  <div class="kv"><span class="k">Rebalance storm</span><span class="v">Repeated partition reassignments triggered when a consumer fails to call <code>poll()</code> within <code>max.poll.interval.ms</code>, stalling the group.</span></div>
  <div class="kv"><span class="k">Head-of-line blocking</span><span class="v">When one slow or broken record at the front of a sequential partition stalls every fast, healthy record queued behind it.</span></div>
  <div class="kv"><span class="k">Resume-Driven Development</span><span class="v">Choosing heavy distributed infrastructure like Kafka for CV appeal rather than actual traffic, fan-out, replay, and ops needs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Direct synchronous HTTP chains break at scale because one slow non-critical service stalls callers, triggers retry amplification, and turns a localized glitch into a site-wide outage.</li>
  <li>Simple fault isolation can already be achieved with short timeouts, circuit breakers, or a Work Queue; Kafka's unique advantage is letting multiple independent consumer groups read and replay the exact same durable event ledger without modifying producer code.</li>
  <li>Real-world evidence (Cloudflare's 2022–2023 Kafka engineering blogs and <code>cuongthai.com</code>'s 6 GB VPS incidents) illustrates Kafka's five-layer operational cost: 3+ KRaft brokers, schema/topic governance, offset-progression monitoring, TLS/SASL/ACL security, and upgrades.</li>
  <li>Do not stuff multi-minute jobs or per-item 24-hour reminders into Kafka — they breach <code>max.poll.interval.ms</code>, trigger rebalance storms, and belong in a Work Queue (PostgreSQL <code>SKIP LOCKED</code>, BullMQ, SQS, RabbitMQ); if offloading from a consumer, persist the job durably first before committing offset.</li>
  <li>Student projects (like LabFlow) and small 1-VPS apps (like <code>cuongthai.com</code>) almost never need Kafka in production — keep production simple while running Kafka 1-node Docker locally to master the architecture for internships and large-scale backend roles.</li>
  <li>Follow the 4-phase, 6–8 week roadmap of this course: run every simulation, complete each LabFlow milestone, and head next to <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Lesson 0.1</a>.</li>
</ul>

<h3>📚 Official references &amp; further reading</h3>
<p><strong>Recommended books:</strong> <em>Kafka: The Definitive Guide</em> (2nd ed., Gwen Shapira, Todd Palino, Rajini Sivaram, Krit Petty — O'Reilly) · <em>Designing Data-Intensive Applications</em> (Martin Kleppmann — O'Reilly, especially Chapter 11 on Stream Processing).</p>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Addressing Cascading Failures</span><span class="lc-sub">Authoritative engineering breakdown of how synchronous call chains, timeouts, and retries turn one slow service into a full outage.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) — Automatic Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Real production story showing why connected consumers can still be wedged and why offset/lag progression beats naive liveness checks.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (19/07/2022) — Processing 1 Trillion Inter-Service Messages</span><span class="lc-sub">Real-world example of large-scale self-operated Kafka (14 clusters, ~330 nodes, strict Protobuf-per-topic governance, Go client wrapper, and Kafka Connect).</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative reference for Kafka 4.x KRaft architecture, broker/producer/consumer defaults (<code>max.poll.interval.ms</code>, <code>session.timeout.ms</code>, <code>acks</code>, retention), and operations.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer</span><span class="lc-sub">Hands-on tutorials, event-driven architecture patterns, and courses maintained by Kafka's creators.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Confluent — Introduction to Apache Kafka</span><span class="lc-sub">Clear overview of event streaming use cases, when Kafka fits best, and how brokers, Connect, and Streams fit together.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation (Node.js)</span><span class="lc-sub">Reference for the pure-JavaScript Kafka client for Node.js, including idempotent producer settings (<code>maxInFlightRequests: 1</code>) and consumer groups.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Official guide for <code>KafkaTemplate</code>, <code>@KafkaListener</code>, consumer polling configuration, and error handling in Spring Boot.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2) · Khi nào cần Kafka</span>
<h2>Khi nào cần Kafka, khi nào không, và lộ trình học khoá này mà không bị ngộp</h2>
<p class="lead">Ở bài <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, bạn đã biết Apache Kafka là gì và nó ra đời từ đâu. Trước khi gõ dòng lệnh dựng broker đầu tiên, có một bản năng kỹ thuật còn quan trọng hơn cả cú pháp: biết <strong>khi nào Kafka cứu một hệ thống lớn khỏi sụp đổ dây chuyền</strong> — và <strong>khi nào nhét Kafka vào dự án nhỏ chỉ tự rước thêm khổ</strong>. Học xong bài này, bạn sẽ tự tay chứng minh cả hai mặt bằng 3 mô phỏng Node.js chạy thật, đọc các sự cố production có nguồn chính thống, và chốt nhịp học từng tuần cho trọn 12 chương.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Queues &amp; Background Jobs — Bắt đầu tại đây (1/2)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis — 8.5 Chọn công cụ</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design — 3.3 Hàng đợi, nhật ký và pub/sub</a>: vì sao không nên nhét việc chậm vào HTTP request, khác biệt cấu trúc giữa Work Queue (hàng đợi việc), Pub/Sub (phát–nghe) và Append-Only Log (nhật ký chỉ ghi thêm), cùng nguyên lý áp suất ngược (backpressure). Bài này không giảng lại phần nền đó — mà đi thẳng vào <strong>gọi API đồng bộ vỡ dây chuyền ra sao</strong>, <strong>cái giá vận hành thật của Kafka</strong>, <strong>bộ tiêu chí quyết định Có/Không cho cả đồ án sinh viên lẫn <code>cuongthai.com</code></strong>, và <strong>lộ trình học</strong> cho khoá này.</p></div>

<h3>1. Gọi API trực tiếp vỡ ra sao khi hệ thống lớn — sụp đổ dây chuyền</h3>
<p>Khi dự án chỉ có một backend Express hoặc Spring Boot nói chuyện với một cơ sở dữ liệu PostgreSQL, gọi API đồng bộ (synchronous HTTP — gửi yêu cầu rồi đứng chờ trả lời xong mới đi tiếp) rất gọn và dễ hiểu. Rắc rối chỉ bắt đầu khi hệ thống phình ra thành nhiều dịch vụ do các đội khác nhau phụ trách: một thao tác đặt phòng lab hay đặt đơn hàng bỗng phải đồng thời trừ kho, trừ tiền thanh toán, gửi thông báo, ghi số liệu phân tích (analytics), ghi nhật ký kiểm toán (audit) và cập nhật chỉ mục tìm kiếm.</p>
<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng bạn đi làm lại thẻ sinh viên tại một phòng hành chính bắt buộc bạn phải xếp hàng đi qua 6 bàn liên tiếp — đào tạo, tài chính, thư viện, ký túc xá, chụp ảnh và bàn thống kê — thiếu một con dấu là không được ra về. Dù bàn thống kê hoàn toàn không ảnh hưởng tới việc cấp thẻ, chỉ cần nhân viên bàn đó đi ăn trưa hơi lâu, cả hàng người đứng đóng băng tràn ra hành lang. Người đứng sau sốt ruột cứ gõ cửa hỏi lại liên tục (retry — thử lại), làm cả hành lang càng tắc cứng. Đặt một <strong>cuốn sổ giao ca chỉ ghi thêm (Kafka)</strong> ở giữa nghĩa là bạn chỉ làm xong hai bàn bắt buộc (đào tạo + tài chính), ghi một dòng xác nhận vào sổ rồi cầm thẻ đi về ngay. Bàn thống kê, bàn gửi thông báo và bàn lưu trữ tự mở sổ ra đọc theo tốc độ riêng của mình.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gọi HTTP đồng bộ</span><span class="lz-t">1 chặng chậm kéo cả chuỗi đứng hình</span><span class="lz-d"><code>BookingAPI</code> gọi nối tiếp Kho → Thanh toán → Thông báo → Kiểm toán → Tìm kiếm → Analytics. Khi Analytics chậm quá mốc timeout 500 ms, mỗi lượt đặt phòng phải chờ 500 ms × 3 lần thử.</span></div>
  <div class="lz-step"><span class="lz-k">Khuếch đại thử lại</span><span class="lz-t">Retry dội thêm tải vào đúng chỗ đang yếu</span><span class="lz-d">Mỗi lượt đặt lỗi tự thử lại 2 lần, nhân lưu lượng lên 3× dội thẳng vào dịch vụ Analytics đang nghẽn — đúng sách giáo khoa về sụp đổ dây chuyền (cascading failure — Google SRE).</span></div>
  <div class="lz-step"><span class="lz-k">Tách bằng cuốn sổ</span><span class="lz-t">Đường quan trọng ngắn và nhanh</span><span class="lz-d"><code>BookingAPI</code> chỉ chạy DB + Kho + Thanh toán, ghi nối 1 bản ghi <code>BookingCreated</code> vào Kafka rồi trả <code>201 Created</code> ngay lập tức.</span></div>
  <div class="lz-step"><span class="lz-k">Nhóm đọc độc lập</span><span class="lz-t">Lỗi bị cô lập thành consumer lag</span><span class="lz-d"><code>analytics-group</code> (một <strong>consumer group</strong> — tổ consumer chia nhau partition và giữ vị trí đọc riêng; học ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>) chỉ tụt lại lúc hỏng rồi tự đọc bù khi sống lại.</span></div>
</div>

<p>Trước khi chạy Demo 1, hãy nhớ sơ đồ 4 bước cốt lõi của đường đi dữ liệu trong Kafka (ta sẽ mổ xẻ từng mảnh ở Chương 1–3):</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Producer</span><span class="lz-t">Ghi nối một sự kiện</span><span class="lz-d"><code>BookingAPI</code> ghi bản ghi <code>BookingCreated</code> vào Kafka rồi trả lời người dùng ngay.</span></div>
  <div class="lz-step"><span class="lz-k">2. Topic / Partition</span><span class="lz-t">Các quyển sổ con có thứ tự trên đĩa</span><span class="lz-d">Một <strong>topic</strong> tách thành nhiều <strong>partition</strong> (quyển sổ con có thứ tự để đọc/ghi song song; học ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a>); vị trí cuối sổ sắp ghi tiếp gọi là <strong>log-end-offset</strong> (Bài 1.1).</span></div>
  <div class="lz-step"><span class="lz-k">3. Consumer Group</span><span class="lz-t">Mỗi tổ giữ dấu kẹp đọc riêng</span><span class="lz-d">Mỗi <strong>consumer group</strong> (Bài 3.2) đọc các partition theo tốc độ riêng và lưu dấu kẹp vị trí dòng kế tiếp sẽ đọc gọi là <strong>committed offset</strong> (học ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a>).</span></div>
  <div class="lz-step"><span class="lz-k">4. Consumer Lag</span><span class="lz-t">Tồn đọng = cuối sổ − dấu kẹp</span><span class="lz-d"><code>Lag = log-end-offset − committed offset</code>. Một nhóm chậm thì chỉ lag của riêng nhóm đó tăng, các nhóm khác không bị ảnh hưởng.</span></div>
</div>

<p>Chương <a href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">Addressing Cascading Failures</a> trong sách Google SRE mô tả chính xác hiệu ứng domino này: chỉ một dịch vụ hạ lưu chậm đi là đủ ghim chặt luồng/kết nối của dịch vụ gọi nó, đẩy độ trễ vượt timeout, kích hoạt bão retry và biến một lỗi nhỏ ở tính năng phụ thành sập toàn trang. Ngay trên <code>cuongthai.com</code>, bạn cũng đã gặp trần cứng ngoài đời thật của chuỗi gọi đồng bộ: <strong>Cloudflare cắt ngang mọi request HTTP chạy quá khoảng 100–125 giây bằng lỗi <code>524</code></strong> — nên bất kỳ tác vụ chậm nào cũng không bao giờ được cột chặt vào request chờ của người dùng.</p>

<h4>Demo 1 — Nhìn tận mắt 1 dịch vụ phụ bị chậm kéo sập 25/60 lượt đặt phòng (và cách Kafka cô lập nó)</h4>
<p>Chạy script Node.js thuần dưới đây ngay trên máy bạn (Node 22+, không cần cài gói ngoài). Kịch bản mô phỏng 60 lượt đặt phòng LabFlow với timeout HTTP <code>500 ms</code> và tối đa <code>2</code> lần thử lại; riêng dịch vụ phụ <code>Analytics</code> bị chậm lên <code>650 ms</code> trong khoảng lượt #21–#45:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-0-9-bat-dau-khi-nao-can/01-mo-phong-goi-api-truc-tiep-vo-day-chuyen.mjs (trích phần lõi)</span>
<span class="tok-comment">// Chạy: node chay/kafka-0-9-bat-dau-khi-nao-can/01-mo-phong-goi-api-truc-tiep-vo-day-chuyen.mjs</span>
<span class="tok-comment">// Thử biến đổi: TOTAL_BOOKINGS=100 ANALYTICS_MS=700 TIMEOUT_MS=500 node chay/kafka-0-9-bat-dau-khi-nao-can/01-mo-phong-goi-api-truc-tiep-vo-day-chuyen.mjs</span>
const TOTAL_BOOKINGS = Number(process.env.TOTAL_BOOKINGS ?? 60);
const TIMEOUT_MS = Number(process.env.TIMEOUT_MS ?? 500);
const MAX_RETRIES = Number(process.env.MAX_RETRIES ?? 2);
const ANALYTICS_SLOW_MS = Number(process.env.ANALYTICS_MS ?? 650);

<span class="tok-comment">// Mô hình 1 (gọi HTTP đồng bộ): mỗi lượt đặt gọi thẳng Analytics có timeout + retry</span>
for (let attempt = 0; attempt &lt;= MAX_RETRIES; attempt++) {
  downstreamCalls++;
  if (attempt &gt; 0) analyticsRetries++;
  if (stepMs &lt;= TIMEOUT_MS) {
    totalMs += stepMs;
    analyticsOk = true;
    break;
  } else {
    totalMs += TIMEOUT_MS; <span class="tok-comment">// phải chờ hết giờ mới biết lỗi</span>
  }
}

<span class="tok-comment">// Mô hình 2 (tách bằng nhật ký Kafka): chỉ giữ đường quan trọng + ghi nối 1 bản ghi</span>
topicLog.push({ offset: topicLog.length, bookingId: &#96;BK-&#36;{String(i).padStart(3, '0')}&#96; });
const leo = topicLog.length; <span class="tok-comment">// log-end-offset (vị trí cuối sổ)</span>
for (const [name, g] of Object.entries(groups)) {
  const online = !(name === 'analytics-group' &amp;&amp; analyticsDown);
  if (online) {
    while (g.committedOffset &lt; leo) { g.processed++; g.committedOffset++; }
  }
  const lag = leo - g.committedOffset;
  if (lag &gt; g.peakLag) g.peakLag = lag;
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — các số đếm và phép tính độ trễ mô phỏng là tất định, chạy máy bạn sẽ ra cùng bảng số này):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Kịch bản: 60 lượt đặt phòng LabFlow · timeout HTTP=500ms · retry=2
Sự cố: dịch vụ Analytics chậm lên 650ms từ lượt #21 đến #45 (25 lượt)

Kiến trúc                              | Đặt thành công | Thất bại | p95 phản hồi | Lượt gọi phụ | Retry thừa
---------------------------------------+----------------+----------+--------------+--------------+-----------
1. API đồng bộ (bình thường)           |          60/60 |        0 |       235 ms |          360 |          0
2. API đồng bộ (Analytics chậm 650ms)  |          35/60 |       25 |      1695 ms |          410 |         50
3. Tách bằng nhật ký Kafka (Analytics) |          60/60 |        0 |        89 ms |          180 |          0

Trạng thái 4 consumer group ở Kiến trúc 3 (log-end-offset=60):
  - notification-group   đã xử lý=60/60 | committedOffset=60 | lag đỉnh=0
  - analytics-group      đã xử lý=60/60 | committedOffset=60 | lag đỉnh=25
  - audit-group          đã xử lý=60/60 | committedOffset=60 | lag đỉnh=0
  - search-group         đã xử lý=60/60 | committedOffset=60 | lag đỉnh=0

Kết luận đo từ mô phỏng:
  =&gt; Gọi API đồng bộ: 1 dịch vụ phụ (Analytics) chậm đã kéo sập 25/60 lượt đặt phòng, đẩy p95 lên 1695 ms và bắn thêm 50 lượt retry dội ngược.
  =&gt; Tách qua nhật ký Kafka: đặt phòng đạt 60/60 ở p95=89 ms; 3 nhóm khác lag đỉnh=0 (do mô phỏng xử lý tức thời); analytics-group chỉ lag đỉnh=25 rồi tự bù đủ 60/60.
  =&gt; Lưu ý đối chứng: cô lập lỗi đơn thuần cũng làm được bằng timeout ngắn/circuit breaker hoặc hàng đợi việc (BullMQ); lợi thế riêng của Kafka là nhiều nhóm đọc độc lập cùng sự kiện và phát lại.</div>

<p>Đọc kỹ ba dòng kết quả — kèm hai điểm lưu ý để phép đối chiếu thật công bằng. Ngay cả khi mọi thứ bình thường (dòng 1), nối tiếp 6 chặng đồng bộ đã khiến p95 (độ trễ phân vị 95%) lên tới <code>235 ms</code> với <code>360</code> lượt gọi hạ lưu. Khi một dịch vụ phụ (<code>Analytics</code>) chậm lên 650 ms trong chuỗi gọi đồng bộ ngây thơ (dòng 2), <strong>25/60 lượt đặt phòng thất bại</strong>, p95 vọt hơn 7 lần lên <code>1695 ms</code>, và <code>50</code> lượt retry thừa dội thẳng vào đúng dịch vụ đang nghẽn. Khi tách bằng cuốn sổ Kafka (dòng 3), đường HTTP đặt phòng chỉ còn 3 bước cốt lõi (Kho + Thanh toán + ghi nối 1 bản ghi = <code>180</code> lượt gọi), p95 tụt xuống <code>89 ms</code>, đặt phòng đạt trọn <code>60/60</code>, còn <code>analytics-group</code> tích tồn đọng đỉnh <code>25</code> rồi tự đọc bù đủ <code>60/60</code> (lưu ý: 3 nhóm kia hiện <code>lag=0</code> là hiển nhiên vì script mô phỏng consumer xử lý tức thời; trên cụm thật, bất kỳ consumer nào xử lý chậm hơn tốc độ ghi đều sẽ có lag).</p>
<p><strong>Đối chứng công bằng — KHÔNG cần tới Kafka chỉ để cô lập một dịch vụ phụ bị chậm:</strong> Nếu mục tiêu duy nhất của bạn là không để <code>Analytics</code> làm hỏng lượt đặt phòng, bạn hoàn toàn có thể không chờ <code>Analytics</code> (fire-and-forget), đặt timeout ngắn kèm <strong>circuit breaker / bulkhead</strong> (cầu dao ngắt sớm + vách ngăn luồng), hoặc đẩy việc vào một <strong>hàng đợi việc (Work Queue — BullMQ / SQS / PostgreSQL <code>SKIP LOCKED</code>)</strong>. <strong>Lợi thế riêng của Kafka</strong> chỉ thực sự nổi bật khi bạn cần <em>nhiều nhóm đọc (consumer group) độc lập</em> đọc cùng một dòng sự kiện bền trên đĩa theo tốc độ riêng <em>và</em> có thể tua lại để phát lại (replay) lịch sử mà không đụng tới producer hay CSDL gốc:</p>

<table>
  <thead>
    <tr>
      <th>Tình huống hỏng hoặc mở rộng</th>
      <th>Gọi HTTP đồng bộ nối tiếp</th>
      <th>Tách bằng hàng đợi việc / Circuit breaker (BullMQ/SQS, timeout ngắn + bulkhead)</th>
      <th>Tách bằng nhật ký sự kiện (Kafka)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Một dịch vụ phụ hạ lưu bị chậm</td>
      <td>Ghim luồng gọi, p95 vọt cao, làm hỏng luôn chức năng đặt phòng chính</td>
      <td><strong>Cũng cô lập đường chính rất gọn:</strong> timeout ngắn/circuit breaker bỏ qua hoặc hạ cấp Analytics êm; BullMQ/SQS xếp hàng chờ thử lại</td>
      <td>Đường chính bình an vô sự; dịch vụ chậm chỉ tăng consumer lag đo được rõ trên offset riêng</td>
    </tr>
    <tr>
      <td>Một đội mới muốn nhận cùng sự kiện đặt phòng</td>
      <td>Đội chủ API phải sửa code, thêm client HTTP, timeout và logic retry mới</td>
      <td>Producer vẫn phải tự đẩy thêm một job/hàng đợi riêng cho từng dịch vụ mới (hoặc viết lớp phân phối phụ)</td>
      <td><strong>Lợi thế riêng của Kafka:</strong> đội mới tự tạo consumer group mới đọc topic cũ, không cần đụng 1 dòng code producer</td>
    </tr>
    <tr>
      <td>Dịch vụ nhận bị tắt 15 phút khi deploy</td>
      <td>Mất sự kiện hoặc bên gọi phải tự lưu trữ và thử lại thủ công</td>
      <td>Fire-and-forget / circuit breaker đang mở sẽ mất sự kiện; hàng đợi việc (SQS/BullMQ) đệm được tới khi worker bật lại — sau khi xử lý xong, SQS xoá message bằng <code>DeleteMessage</code>, còn BullMQ mặc định giữ job đã xong dưới dạng bản ghi trạng thái job (không phải nhật ký sự kiện để nhiều nhóm đọc độc lập) và thường bị cấu hình xoá bớt bằng <code>removeOnComplete</code></td>
      <td>Broker giữ sự kiện trên đĩa (mặc định 7 ngày = <code>log.retention.hours=168</code>); bật lại là đọc tiếp từ committed offset mà không xoá dữ liệu của nhóm khác</td>
    </tr>
    <tr>
      <td>Analytics dính bug tính sai số liệu 2 ngày qua</td>
      <td>Rất khó tính lại trừ khi xuất thủ công từ bản sao lưu CSDL gốc</td>
      <td>SQS xoá message sau khi xử lý xong (<code>DeleteMessage</code>); BullMQ mặc định giữ job đã xong nhưng đó là bản ghi trạng thái job, không phải nhật ký sự kiện để mỗi nhóm đọc độc lập và tua offset, và thường bị cấu hình xoá bớt bằng <code>removeOnComplete</code></td>
      <td><strong>Lợi thế riêng của Kafka:</strong> tua ngược offset của riêng <code>analytics-group</code> về 2 ngày trước rồi phát lại — các nhóm khác không bị ảnh hưởng</td>
    </tr>
    <tr>
      <td>Thứ gì VẪN bắt buộc giữ đồng bộ?</td>
      <td>Mọi bước người dùng cần biết kết quả ngay để xác nhận sự thật (đăng nhập, giữ chỗ kho, trừ tiền)</td>
      <td>Y hệt: kiểm tra cốt lõi vẫn phải giữ trên đường HTTP đồng bộ</td>
      <td>Y hệt: Kafka không thay thế bước kiểm tra đồng bộ trên đường quan trọng (critical path)</td>
    </tr>
  </tbody>
</table>

<h3>2. Sự cố thật có nguồn — và những cú vỡ khi dùng Kafka sai chỗ</h3>
<p>Trước khi thấy Demo 1 quá đẹp rồi muốn cài Kafka vào mọi dự án, hãy đọc bằng chứng thật từ các đội vận hành ngoài đời. Kafka giải quyết bài toán ghép nối đồng bộ cực xuất sắc ở quy mô lớn — nhưng đồng thời mang theo một lớp sự cố vận hành hoàn toàn mới mà chính bạn phải gánh.</p>

<ul>
  <li><strong>Cloudflare (24/01/2023) — Consumer "kẹt cứng mà vẫn báo khoẻ":</strong> Trên blog kỹ thuật chính thức (<a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">Intelligent, automatic restarts for unhealthy Kafka consumers</a>), Cloudflare kể lại một sự cố rất tinh vi khi chạy Kafka consumer trên Kubernetes. Cách kiểm tra sống (liveness check) kiểu cũ chỉ xem tiến trình còn sống và còn giữ kết nối tới broker hay không. Kết quả: một consumer có thể bị kẹt bên trong, không xử lý thêm bản ghi nào nữa, nhưng kết nối TCP vẫn xanh nên Kubernetes cứ tưởng nó vẫn "khoẻ"! Cloudflare phải viết lại cơ chế kiểm tra dựa trên <strong>tiến triển offset và lag</strong> (xem committed offset có thực sự nhích lên không) để Kubernetes tự động khởi động lại consumer bị kẹt.</li>
  <li><strong>Cloudflare (19/07/2022) — Ví dụ thực tế về quy mô và đội ngũ để tự vận hành Kafka lớn:</strong> Ở bài blog chính thức trước đó (<a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">Using Apache Kafka to process 1 trillion inter-service messages</a>), Cloudflare cho biết họ vận hành Kafka trên production từ năm 2014 với <strong>14 cụm riêng và khoảng 330 node</strong> trải khắp nhiều trung tâm dữ liệu, xử lý hơn <strong>một nghìn tỉ tin nhắn giữa các dịch vụ</strong> trong tám năm — đi kèm thư viện client Go riêng bọc Sarama, quy ước chặt "một kiểu thông điệp Protobuf cho mỗi topic" trên cụm Messagebus, và khung connector dựng trên Kafka Connect. Đây là một ví dụ cụ thể cho thấy quy mô, kỷ luật quản trị và đội ngũ nền tảng cần có khi tự vận hành cụm Kafka lớn (các công ty nhỏ hơn có nhiều đội đọc và cần phát lại vẫn có thể thuê Managed Kafka như phân tích ở mục 3).</li>
  <li><strong>Sự cố thật trên chính <code>cuongthai.com</code> — vì sao thuốc chữa KHÔNG phải Kafka:</strong> Nhìn thẳng vào nhật ký sự cố thật của <code>cuongthai.com</code> (chạy Next.js + Express/TypeScript + PostgreSQL + Redis bằng Docker Compose trên một VPS 6 GB RAM):
    <ul>
      <li>Ngày <strong>18/08/2026</strong>, một lượt deploy chết giữa chừng với lỗi <code>no space left on device</code> vì đĩa VPS tụt xuống chỉ còn <strong>1,8 GB</strong> khi build Next.js (trước đó cache build Docker từng phình 7,6 GB trên chính đĩa chứa PostgreSQL, và build song song trên VPS 6 GB từng bị hệ điều hành giết với mã thoát <code>137</code> vì hết RAM). Riêng việc build ảnh Docker đã được chuyển sang một máy build riêng để VPS chỉ kéo ảnh về và tráo container, kèm thêm một job dọn đĩa VPS hằng tuần (GitHub Actions cron). Nếu nhồi thêm cụm Kafka 3 broker kèm các tệp segment đĩa lên đúng con VPS 6 GB đó, áp lực RAM và đĩa chỉ càng tệ hơn.</li>
      <li>Ngày <strong>03/07/2026</strong> và <strong>06/07/2026</strong>, hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau (gây lỗi 500 vì schema CSDL đi sau ảnh mới, container chết <code>Exited (137)</code> và container mồ côi) — được sửa bằng cách bỏ deploy-khi-push và chỉ deploy bằng một script chạy tay theo trình tự cố định.</li>
      <li>Ngày <strong>19–20/08/2026</strong>, nhiều phiên làm việc cùng bấm phát hành app desktop gây 11 lần tăng phiên bản trong 4,5 giờ và dựng đè một bản phát hành 2 lượt — được sửa bằng một script phát hành duy nhất có chốt kiểm ("không có lượt dựng nào đang chạy", "số phiên bản chưa từng công bố", kiểm lại tệp sau dựng) cộng thêm chốt chặn thứ hai trong workflow GitHub Actions để không dựng đè bản đã công bố. Không một sự cố thật nào trong số đó cần Kafka; mỗi lỗi đều có cách trị gọn hơn rất nhiều.</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng "còn kết nối tới broker Kafka" nghĩa là "consumer vẫn đang chạy tốt".</strong> Đúng như bài học ngày 24/01/2023 của Cloudflare, tiến trình consumer có thể đứng im một chỗ với CPU xanh và socket mở bình thường trong khi partition bị tắc hoàn toàn. Khi vận hành Kafka thật, tín hiệu sức khoẻ số một luôn là <strong>consumer lag và độ tiến triển của committed offset</strong> (học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>), tuyệt đối không chỉ trông vào một endpoint <code>/healthz</code> trả mã 200.</p></div>

<h4>Demo 2 (Kịch bản giả định) — Làm vỡ Kafka khi nhét việc chậm vào thẳng vòng poll()</h4>
<p>Dưới đây là một <em>kịch bản giả định kinh điển</em> (tái hiện bằng mô phỏng, không gán cho công ty cụ thể nào) mà người mới rất hay vấp khi ép Kafka làm vai trò của hàng đợi việc. Giả sử một đội nhét tác vụ chạy nặng theo từng mục — xuất báo cáo PDF/AI chạy lâu — chung vào topic Kafka với các thông báo đặt phòng nhẹ. Trên Kafka 4.x thật, mỗi consumer bắt buộc quay lại gọi <code>poll()</code> trong ngưỡng <code>max.poll.interval.ms</code> (mặc định <code>300000</code> ms = 5 phút); vượt quá ngưỡng này, broker coi consumer đã treo/chết, đá nó khỏi consumer group và kích hoạt <strong>rebalance</strong> (tổ chia lại các quyển partition cho những người còn sống). Vì bản ghi nặng chưa kịp commit offset, consumer kế tiếp rút lại đúng bản ghi đó rồi lại bị đá — lặp vô tận!</p>
<p>Trong mô phỏng dưới đây, ta co tỷ lệ thời gian của <code>max.poll.interval.ms</code> xuống <code>5000 ms</code> (và job nặng là <code>6500 ms</code>) và dừng vòng lặp ở <code>MAX_REBALANCE_ROUNDS = 4</code> để in gọn (trên thực tế vòng lặp này tiếp diễn tới khi kỹ sư can thiệp sửa lỗi):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-0-9-bat-dau-khi-nao-can/02-mo-phong-dung-sai-kafka-cho-viec-cham.mjs (trích phần lõi)</span>
<span class="tok-comment">// Chạy: node chay/kafka-0-9-bat-dau-khi-nao-can/02-mo-phong-dung-sai-kafka-cho-viec-cham.mjs</span>
<span class="tok-comment">// Kafka 4.x thật mặc định max.poll.interval.ms = 300000 ms (5 phút); co xuống 5000 ms để quan sát nhanh.</span>
const MAX_POLL_INTERVAL_MS = Number(process.env.MAX_POLL_INTERVAL_MS ?? 5000);
const HEAVY_JOB_MS = Number(process.env.HEAVY_JOB_MS ?? 6500);

<span class="tok-comment">// Cách làm sai: chạy thẳng job nặng 6500ms trong vòng poll() của Kafka</span>
<span class="tok-comment">// (Mô phỏng chặn ở MAX_REBALANCE_ROUNDS=4 để in gọn; thực tế lặp mãi tới khi sửa)</span>
for (let round = 1; round &lt;= MAX_REBALANCE_ROUNDS; round++) {
  const owner = consumers[ownerIdx];
  const rec = partition0[committedOffset];
  heavyDuplicateStarts++;
  if (rec.durationMs &gt; MAX_POLL_INTERVAL_MS) {
    rebalances++;
    <span class="tok-comment">// Broker loại owner; committedOffset vẫn kẹt ở 2; partition chuyển sang consumer kế tiếp</span>
    ownerIdx = (ownerIdx + 1) % consumers.length;
  }
}

<span class="tok-comment">// Cách làm đúng: INSERT job bền vào PostgreSQL/BullMQ và chờ xác nhận thành công (~5ms), RỒI MỚI commit offset</span>
<span class="tok-comment">// (Tuyệt đối không giao cho worker pool trong RAM rồi commit — worker sập sẽ mất job, thành at-most-once!)</span>
for (const rec of partition0) {
  const handlerMs = rec.type === 'HEAVY_AI_PDF_REPORT' ? 5 : rec.durationMs;
  committedOffset = rec.offset + 1;
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — các số đếm tất định):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tỉ lệ thời gian co gọn: max.poll.interval.ms=5000ms (thật trên Kafka 4.x mặc định: 300000ms = 5 phút)
Partition 0 có 12 bản ghi: offset 2 là job nặng (6500ms), phía sau có 9 sự kiện nhẹ (20ms).

=== A) Dùng sai Kafka: chạy job nặng trực tiếp trong vòng poll() ===
  [consumer-A] xử lý xong offset 0..1 (nhẹ) -&gt; committedOffset=2
  [Vòng 1] consumer-A rút offset=2 (HEAVY_AI_PDF_REPORT, mất 6500ms &gt; max.poll.interval.ms=5000ms) -&gt; BỊ LOẠI khỏi nhóm! Rebalance #1; chưa commit offset=2
  [Vòng 2] consumer-B rút offset=2 (HEAVY_AI_PDF_REPORT, mất 6500ms &gt; max.poll.interval.ms=5000ms) -&gt; BỊ LOẠI khỏi nhóm! Rebalance #2; chưa commit offset=2
  [Vòng 3] consumer-A rút offset=2 (HEAVY_AI_PDF_REPORT, mất 6500ms &gt; max.poll.interval.ms=5000ms) -&gt; BỊ LOẠI khỏi nhóm! Rebalance #3; chưa commit offset=2
  [Vòng 4] consumer-B rút offset=2 (HEAVY_AI_PDF_REPORT, mất 6500ms &gt; max.poll.interval.ms=5000ms) -&gt; BỊ LOẠI khỏi nhóm! Rebalance #4; chưa commit offset=2
Kết quả A (mô phỏng dừng ở 4 vòng để in gọn; thực tế lặp tới khi sửa): rebalance=4 lần | job nặng bị chạy trùng=4 lần | committedOffset kẹt ở=2 | sự kiện nhẹ bị chặn phía sau=9/9

=== B) Dùng đúng công cụ: INSERT job bền sang Work Queue (BullMQ / PG SKIP LOCKED) rồi mới commit ===
Kết quả B: rebalance=0 lần | job nặng lưu bền vào Work Queue=1 lần (xác nhận xong mới commit) | thời gian xử lý lâu nhất trong poll()=20ms | committedOffset=12/12 | sự kiện nhẹ bị chặn=0/9</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng Kafka làm hàng đợi cho việc chạy nặng nhiều phút hoặc việc hẹn giờ theo từng mục (nhắc lịch 24 giờ, chuyển mã video, chạy AI dài).</strong> Như Demo 2 minh hoạ, chỉ một bản ghi chạy lâu hơn <code>max.poll.interval.ms</code> đã kéo cả partition vào bão rebalance (mô phỏng dừng ở 4 vòng — <code>4</code> lần rebalance và <code>4</code> lần chạy trùng — để in gọn; trên thực tế vòng này lặp mãi tới khi sửa, khiến <code>9/9</code> sự kiện nhẹ hợp lệ phía sau offset <code>2</code> bị chặn cứng). Và khi tách việc nặng từ consumer Kafka, bắt buộc phải <strong><code>INSERT</code> job bền vào PostgreSQL hoặc BullMQ và chờ xác nhận thành công rồi mới commit offset</strong> — nếu chỉ giao vào worker pool trong bộ nhớ RAM rồi commit ngay, worker sập sẽ làm mất job (at-most-once). Việc chạy nhiều phút, hẹn giờ trễ, ưu tiên hay huỷ từng việc thuộc về Work Queue như BullMQ (<a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Queues &amp; Background Jobs</a>), AWS SQS (<a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">AWS 9.1</a>) hoặc PostgreSQL <code>SKIP LOCKED</code>. Ta sẽ đào sâu cơ chế rebalance ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>.</p></div>

<h4>Tình huống "Nếu… thì sao?" và góc nhìn kẻ xấu</h4>
<ul>
  <li><strong>Góc kẻ xấu 1 — Tấn công khuếch đại qua chuỗi API đồng bộ (Fan-out Amplification DoS):</strong> Trên một hệ thống gọi HTTP đồng bộ nối 4–6 chặng kèm retry dày đặc (như Demo 1 Dòng 2), kẻ xấu không cần cả mạng botnet lớn. Chỉ cần gửi một lượng request vừa phải vào đúng endpoint đặt hàng/tìm kiếm kích hoạt chuỗi gọi sâu là đủ làm cạn sạch luồng xử lý và gây bão retry khắp toàn bộ backend. <em>Cách phòng:</em> giữ đường HTTP chính ngắn gọn nhất có thể, đặt timeout chặt và retry có giới hạn kèm jitter (<a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2</a>), bóp tần suất (rate limit) ngay cửa vào, và tách các tác vụ phụ sang hàng đợi hoặc nhật ký sự kiện.</li>
  <li><strong>Góc kẻ xấu 2 (Kịch bản giả định) — Cài "Kafka cho vui" trên VPS sinh viên rồi để hở cổng:</strong> Hãy xét <em>kịch bản giả định</em> sau: một người mới cài Kafka lên VPS công khai để thử nghiệm, để hở cổng <code>9092</code> ra ngoài <code>0.0.0.0</code> không có TLS/SASL/ACL, lại giữ nguyên mặc định <code>auto.create.topics.enable=true</code> của Kafka. Kẻ xấu hoặc bot quét mạng chỉ việc bắn dữ liệu rác vào hàng trăm tên topic ngẫu nhiên cho tới khi đĩa VPS nổ <code>no space left on device</code> — kéo sập luôn cả PostgreSQL lẫn nginx nằm chung đĩa. <em>Cách phòng:</em> không bao giờ mở cổng broker ra internet công cộng (chỉ chạy trong mạng nội bộ Docker/VPC), tắt <code>auto.create.topics.enable</code> trên production, và bật TLS + SASL + ACL theo từng dịch vụ (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</li>
  <li><strong>"Nếu hôm nay dự án chỉ có 1 dịch vụ đọc, nhưng sang năm có thể lên 4 đội thì sao?"</strong> Đừng cài Kafka sớm hơn một năm! Hãy thiết kế sẵn sự kiện gọn gàng trong bảng Outbox ngay cùng transaction PostgreSQL (<a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) hoặc chạy tạm qua BullMQ/Redis Streams. Tới đúng ngày lưu lượng và số đội vượt ngưỡng, bạn chỉ cần đổi đích đẩy của relay sang Kafka mà không phải đập đi viết lại nghiệp vụ.</li>
  <li><strong>"Nếu vào công ty thực tập thấy công ty ĐÃ vận hành sẵn cụm Kafka rồi thì sao?"</strong> Lúc đó bài toán chi phí đổi hẳn! Khi đội nền tảng/SRE của công ty đã gánh sẵn cụm Kafka (đã có sẵn giám sát, nâng cấp, ACL, Schema Registry), chi phí cận biên để đội bạn tạo thêm một topic mới rất nhỏ — khác hoàn toàn với việc một nhóm 3 người tự đi nuôi một cụm broker từ con số 0.</li>
</ul>

<h3>3. Khi nào Kafka đáng cái giá vận hành — và vì sao đồ án sinh viên thường KHÔNG cần</h3>
<p>Vì sao các kỹ sư có kinh nghiệm luôn suy nghĩ kỹ trước khi gật đầu dùng Kafka? Bởi vì chạy một container Kafka trong Docker trên laptop chỉ tốn hai phút, nhưng <strong>vận hành Kafka ổn định trên production</strong> là một tảng băng chìm gồm năm tầng. Để chịu được lỗi khi một máy chết, cụm Kafka production cần tối thiểu <strong>3 broker KRaft độc lập</strong> với bộ thông số độ bền phổ biến: <code>replication.factor=3</code> (giữ 3 bản sao mỗi partition trên 3 broker), <code>min.insync.replicas=2</code> (tối thiểu 2 bản sao đã chép kịp — gọi là <strong>ISR</strong>, In-Sync Replicas — phải ghi xong mới nhận lệnh ghi; học ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>) và producer <code>acks=all</code> (producer chờ toàn bộ bản sao trong ISR xác nhận mới báo thành công; mặc định ở Java client Kafka 4.x từ KIP-679, học ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Bài 2.3</a>), cộng thêm cả bộ máy vận hành phía sau:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cụm &amp; Đĩa</span><span class="lz-v">Tối thiểu 3 broker KRaft riêng (Kafka 4.0+ đã bỏ ZooKeeper), tính dung lượng đĩa NVMe/SSD cho <code>RF=3</code> × số ngày lưu, căn RAM cho <strong>page cache</strong> (bộ nhớ đệm đĩa của hệ điều hành giúp đọc/ghi tuần tự rất nhanh; học ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>) và cảnh báo đầy đĩa.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Quản trị Topic &amp; Schema</span><span class="lz-v">Tắt <code>auto.create.topics.enable</code>, chọn số <strong>partition</strong> từ đầu (quyển sổ con có thứ tự, không giảm được; học ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">5.2</a>), duyệt định dạng Avro/Protobuf/JSON qua <strong>Schema Registry</strong> (kho kiểm duyệt cấu trúc tin nhắn để producer đổi trường không làm vỡ consumer; học ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Sức khoẻ Consumer &amp; Lag</span><span class="lz-v">Theo dõi consumer lag, <strong>under-replicated partitions</strong> (partition có bản sao phụ chép không kịp bản chính; học ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>), bão rebalance, dead-letter topic (DLT) và kiểm tra tiến triển offset (bài học 2023 của Cloudflare).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Bảo mật &amp; Phân quyền</span><span class="lz-v">Mã hoá đường truyền TLS, xác thực SASL và phân quyền ACL tối thiểu theo từng dịch vụ để một worker bị lộ không đọc trộm topic thanh toán hay bơm rác sang đội khác.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Vòng đời &amp; Nâng cấp</span><span class="lz-v">Nâng cấp cuốn chiếu từng broker không downtime, chia lại partition khi thêm máy, diễn tập sự cố, hoặc trả chi phí hàng tháng cho dịch vụ Kafka thuê sẵn (Confluent Cloud, Amazon MSK, Redpanda).</span></div>
</div>

<p>Hãy đi qua cây quyết định 5 bước sau trước khi quyết định kéo Kafka vào bất kỳ dự án thật nào:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bạn chỉ cần việc chạy nền (gửi email, nén ảnh, nhắc lịch 24h, thử lại khi lỗi)?</div><div class="lz-nsub"><strong>Dừng tại đây — KHÔNG cần Kafka.</strong> Dùng PostgreSQL <code>FOR UPDATE SKIP LOCKED</code> (không thêm hạ tầng) hoặc BullMQ trên Redis / AWS SQS / RabbitMQ (<a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dự án chạy trên 1 VPS nhỏ (4–8 GB RAM) với 1–3 lập trình viên (như đồ án nhóm hoặc <code>cuongthai.com</code>)?</div><div class="lz-nsub"><strong>KHÔNG dùng Kafka trên production.</strong> Cụm 3 broker không nhét vừa VPS 6 GB mà chạy 1 máy thì hỏng là chết cả cụm. Dùng PostgreSQL + Redis/BullMQ (hoặc Redis Streams nếu cần phát vài nhóm nhẹ).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Có từ 3 dịch vụ / đội độc lập trở lên cần đọc cùng một dòng sự kiện theo tốc độ riêng?</div><div class="lz-nsub"><strong>Tín hiệu mạnh cho Kafka (+1).</strong> Ví dụ: sự kiện đơn hàng được Kho, Chống gian lận, Tìm kiếm, Kho dữ liệu và Kiểm toán đọc độc lập mà không ràng buộc nhau.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cần phát lại lịch sử nhiều ngày trên đĩa rẻ, giữ thứ tự chặt theo khoá ở tải cao, hoặc CDC từ CSDL?</div><div class="lz-nsub"><strong>Tín hiệu mạnh cho Kafka (+1).</strong> Giữ sự kiện nhiều ngày/tuần trên đĩa — hoặc kéo <strong>WAL</strong> (Write-Ahead Log — nhật ký ghi trước của PostgreSQL) qua <strong>Debezium CDC</strong> (Change Data Capture — bắt thay đổi dòng CSDL thành sự kiện Kafka; học ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>) — là sân nhà mà hàng đợi nằm trong RAM không đấu lại được.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ xét khi đã đạt bước 3 và/hoặc bước 4: bạn có đội vận hành / ngân sách thuê Managed Kafka (hoặc công ty đã có sẵn cụm)?</div><div class="lz-nsub"><strong>CÓ (kèm điều kiện đã đạt bước 3–4) → Chọn Apache Kafka (KRaft 3+ broker hoặc dịch vụ thuê).</strong> Chỉ riêng việc có đội vận hành mà không có nhu cầu fan-out/phát lại/thứ tự/CDC ở bước 3–4 thì KHÔNG phải lý do để cài Kafka. Nếu đạt bước 3–4 nhưng chưa có người gánh vận hành, hãy bắt đầu với Managed Kafka hoặc giải pháp gọn hơn (Redis Streams / SNS+SQS) tới khi bài toán đủ lớn.</div></div></div>
</div>

<h4>Demo 3 — Bộ tính ước lượng &amp; bảng chấm 5 tín hiệu (heuristic của bài, giả định minh hoạ)</h4>
<p>Thay vì tranh cãi theo cảm tính, hãy chạy bộ tính ước lượng (back-of-the-envelope) dưới đây. Mọi giả định đều in tường minh (<code>1 KiB</code> mỗi bản ghi trung bình, hệ số nhân bản <code>RF=3</code>, <code>86.400</code> giây/ngày, đơn vị nhị phân <code>1 GiB = 1024^3</code> byte). <strong>Lưu ý quan trọng:</strong> số tin/s và số nhóm ở các dòng 1–5 (bao gồm LabFlow và <code>cuongthai.com</code>) đều là <em>giả định minh hoạ, không phải telemetry thật</em>; còn thang 5 tín hiệu là <em>heuristic minh hoạ của bài học</em> (không phải ngưỡng chuẩn cứng của ngành), trong đó cờ phát lại (<code>MY_REPLAY=1</code>) được nhập tách riêng khỏi số ngày lưu và tín hiệu (3) chỉ tính theo thông lượng bền vững (<code>&gt;= 1000</code> tin/s) chứ không cộng điểm vì đĩa to:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-0-9-bat-dau-khi-nao-can/03-bo-tinh-quyet-dinh-co-can-kafka.mjs (trích phần lõi)</span>
<span class="tok-comment">// Chạy: node chay/kafka-0-9-bat-dau-khi-nao-can/03-bo-tinh-quyet-dinh-co-can-kafka.mjs</span>
<span class="tok-comment">// Tự tính cho dự án bạn: MY_EPS=1500 MY_GROUPS=4 MY_DAYS=7 MY_REPLAY=1 MY_OPS=1 node chay/kafka-0-9-bat-dau-khi-nao-can/03-bo-tinh-quyet-dinh-co-can-kafka.mjs</span>
const AVG_RECORD_BYTES = 1024; <span class="tok-comment">// 1 KiB mỗi bản ghi (key + header + payload gọn)</span>
const REPLICATION_FACTOR = 3;  <span class="tok-comment">// Chuẩn độ bền production</span>
const SECONDS_PER_DAY = 86400;

function evaluate(s) {
  const rawBytesPerDay = s.eps * AVG_RECORD_BYTES * SECONDS_PER_DAY;
  const rf3GiB = (rawBytesPerDay * s.retentionDays * REPLICATION_FACTOR) / (1024 ** 3);

  <span class="tok-comment">// 5 tín hiệu heuristic minh hoạ của bài học (không phải ngưỡng chuẩn cứng của ngành):</span>
  let signals = 0;
  if (s.groups &gt;= 3) signals++;                        <span class="tok-comment">// (1) Nhiều đội / consumer group độc lập (&gt;= 3)</span>
  if (s.needsReplay &amp;&amp; s.retentionDays &gt;= 3) signals++; <span class="tok-comment">// (2) Cờ cần phát lại nhập riêng + lưu &gt;= 3 ngày</span>
  if (s.eps &gt;= 1000) signals++;                        <span class="tok-comment">// (3) Thông lượng bền vững cao (&gt;= 1000 tin/s; không tính theo đĩa to)</span>
  if (s.needsStrictKeyOrder) signals++;                <span class="tok-comment">// (4) Thứ tự chặt theo khoá ở tải song song</span>
  if (s.hasDedicatedOpsOrManagedBudget) signals++;     <span class="tok-comment">// (5) Có người vận hành hoặc ngân sách thuê</span>

  let verdict = 'PostgreSQL SKIP LOCKED / BullMQ';
  if (signals &gt;= 4) verdict = 'NÊN DÙNG Apache Kafka';
  else if (signals === 3) verdict = 'Cân nhắc Managed Kafka / Redis Streams';
  else if (s.eps &gt;= 100) verdict = 'BullMQ / SQS / Redis Streams';
  return { rf3GiB, signals, verdict };
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — phép tính ước lượng thuần dựa trên các giả định minh hoạ in rõ ở dòng 1–2):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật] Bảng tính ước lượng (heuristic của bài, không phải ngưỡng chuẩn hay telemetry thật)
Giả định: bản ghi=1024B (1 KiB) · RF=3 · 1 ngày=86400s · số Tin/s &amp; Nhóm ở dòng 1-5 đều là giả định minh hoạ

Dự án                                  |   Tin/s | Nhóm | Lưu(ng) | Đĩa RF=3 (GiB) | Tín hiệu | Khuyến nghị
---------------------------------------+---------+------+---------+----------------+----------+-------------------------------
1. LabFlow (giả định minh hoạ)         |       5 |    1 |       1 |           1.24 |      0/5 | PostgreSQL SKIP LOCKED / BullMQ
2. cuongthai.com (giả định minh hoạ)   |      15 |    2 |       1 |           3.71 |      0/5 | PostgreSQL SKIP LOCKED / BullMQ
3. Startup TMĐT nhỏ (giả định)         |     150 |    2 |       1 |          37.08 |      0/5 | BullMQ / SQS / Redis Streams
4. Fintech / Ví nhiều đội (giả định)   |    3000 |    6 |      14 |       10382.08 |      5/5 | NÊN DÙNG Apache Kafka
5. Sàn TMĐT flash sale (giả định)      |   25000 |    8 |       7 |       43258.67 |      5/5 | NÊN DÙNG Apache Kafka

Lưu ý vận hành: cụm Kafka chịu lỗi tối thiểu cần 3 broker KRaft độc lập (kèm giám sát lag, sao lưu cấu hình, ACL).
Đồ án 1 VPS 6 GB RAM (tín hiệu 0/5): dùng PostgreSQL / BullMQ cho production; chỉ chạy Kafka 1 node Docker trên máy cá nhân để HỌC và dựng bài mẫu phỏng vấn.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Lập trình theo CV" (Resume-Driven Development): ép cài cụm Kafka lên đồ án CRUD 3 sinh viên trên một VPS 6 GB.</strong> Nhìn dòng 1 của Demo 3 (giả định minh hoạ: 5 tin/giây và 1 nhóm đọc): chỉ đạt <code>0/5</code> tín hiệu Kafka. Cài Kafka lên một VPS sinh viên không đem lại khả năng chịu lỗi (1 máy chết là chết sạch), lại ngốn RAM và đĩa của PostgreSQL và rất dễ gãy giữa buổi chấm đồ án. <strong>Phân biệt rất rõ:</strong> ĐỪNG ép Kafka vào production một VPS nhỏ — NHƯNG HÃY chạy Kafka KRaft 1 node bằng Docker trên máy cá nhân (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>) để tự tay xây dự án mẫu cuối khoá (<a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Chương 11</a>), rồi vào phỏng vấn giải thích được <em>cả</em> cách dựng Kafka lẫn lý do vì sao ứng dụng 1 VPS lại chọn PostgreSQL/BullMQ!</p></div>

<h4>Nhìn hai lựa chọn bằng mã thật (Node.js &amp; Spring Boot)</h4>
<p>Khi dự án chỉ đạt <code>0/5</code>–<code>2/5</code> tín hiệu (như đồ án nhóm hay <code>cuongthai.com</code> theo các giả định minh hoạ ở trên), một câu SQL <code>FOR UPDATE SKIP LOCKED</code> trên PostgreSQL hoặc BullMQ trên Redis giải quyết gọn mà không thêm máy chủ nào. Khi dự án đạt <code>4/5</code>–<code>5/5</code> tín hiệu (fintech nhiều đội, thương mại điện tử lớn), bạn phát sự kiện vào Kafka với cấu hình độ bền chặt và producer <strong>idempotent</strong> (lũy đẳng — gửi lại khi rớt mạng vẫn không ghi trùng bản ghi trên broker; học ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>). Đặt cả hai cạnh nhau để thấy rõ độ gọn và khác biệt:</p>
<pre><code class="language-javascript"><span class="tok-comment">// (Đoạn này không chạy trong bài — cần PostgreSQL hoặc broker Kafka ở máy bạn, dựng ở Bài 0.2;</span>
<span class="tok-comment">//  hành vi tách ghép và đo lag tương đương đã chạy thật ở Demo 1 phía trên.)</span>

<span class="tok-comment">// --- CÁCH A (0/5 tín hiệu — vd đồ án nhóm / cuongthai.com): PostgreSQL SKIP LOCKED ---</span>
<span class="tok-comment">// Không thêm broker nào để dựng, giám sát hay sao lưu.</span>
const nextJobs = await pgClient.query(&#96;
  UPDATE background_jobs
  SET status = 'processing', locked_at = NOW()
  WHERE id = (
    SELECT id FROM background_jobs
    WHERE status = 'pending' AND run_at &lt;= NOW()
    ORDER BY id
    FOR UPDATE SKIP LOCKED
    LIMIT 1
  )
  RETURNING id, payload
&#96;);

<span class="tok-comment">// --- CÁCH B (4/5+ tín hiệu — quy mô nhiều đội): Producer Node.js với KafkaJS ---</span>
<span class="tok-comment">// Lưu ý: kiểm tra hoạt động dự án KafkaJS trên GitHub/npm hoặc xem @confluentinc/kafka-javascript cho production.</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-booking-api', brokers: ['127.0.0.1:9092'] });
<span class="tok-comment">// Tài liệu KafkaJS yêu cầu maxInFlightRequests: 1 khi bật idempotent: true (khác Java kafka-clients cho phép tới 5).</span>
const producer = kafka.producer({ idempotent: true, maxInFlightRequests: 1 });

export async function publishBookingCreated(booking) {
  await producer.send({
    topic: 'labflow.bookings.v1',
    acks: -1, <span class="tok-comment">// -1 trong KafkaJS tương ứng acks=all (chờ đủ các bản sao đồng bộ ISR)</span>
    messages: [{ key: booking.roomId, value: JSON.stringify(booking) }],
  });
}</code></pre>

<p>Còn bên hệ sinh thái Java / Spring Boot (rất phổ biến trong các dự án ngân hàng, viễn thông và outsourcing), đây là cách tách producer qua <code>KafkaTemplate</code> và <strong>giảm rủi ro bão rebalance</strong> ở consumer: nguyên tắc cốt lõi là giữ hàm <code>@KafkaListener</code> nhẹ — chuyển việc nặng bằng cách lưu bền sang hàng đợi việc (PostgreSQL/BullMQ) thay vì chạy trực tiếp — đồng thời hạ <code>max.poll.records</code> từ mặc định 500 xuống 50 để mỗi lô đọc xong gọn trong ngưỡng <code>max.poll.interval.ms</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// (Đoạn này không chạy trong bài — cần Spring Boot + broker Kafka dựng ở Bài 0.2;</span>
<span class="tok-comment">//  hành vi tách ghép và tránh bão rebalance tương đương đã chạy ở Demo 1 và Demo 2 phía trên.)</span>
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class BookingEventService {
    private final KafkaTemplate&lt;String, String&gt; kafkaTemplate;

    public BookingEventService(KafkaTemplate&lt;String, String&gt; kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    <span class="tok-comment">// Producer: dùng key = roomId để giữ đúng thứ tự theo từng phòng trong một partition</span>
    public void emitBookingCreated(String roomId, String payloadJson) {
        kafkaTemplate.send("labflow.bookings.v1", roomId, payloadJson);
    }

    <span class="tok-comment">// Consumer: giữ hàm xử lý gọn nhanh để poll() xong sớm hơn max.poll.interval.ms</span>
    @KafkaListener(topics = "labflow.bookings.v1", groupId = "analytics-group")
    public void onBookingCreated(String payloadJson) {
        <span class="tok-comment">// Ghi nhanh vào CSDL / tăng bộ đếm; với việc nặng nhiều phút (PDF/AI),</span>
        <span class="tok-comment">// INSERT job bền vào PostgreSQL/BullMQ trước rồi mới trả về để commit offset an toàn!</span>
    }
}

<span class="tok-comment">// application.properties (Spring Boot 3 / Spring for Apache Kafka):</span>
<span class="tok-comment">// spring.kafka.producer.acks=all</span>
<span class="tok-comment">// spring.kafka.producer.properties.enable.idempotence=true</span>
<span class="tok-comment">// spring.kafka.consumer.properties.max.poll.records=50       (hạ từ mặc định 500 để mỗi lô xử lý gọn hơn)</span>
<span class="tok-comment">// spring.kafka.consumer.properties.max.poll.interval.ms=300000 (mặc định Kafka 4.x = 5 phút, ghi tường minh)</span></code></pre>

<div class="note-ct"><p><strong>Ước tính minh hoạ cho <code>cuongthai.com</code>:</strong> Hiện tại <code>cuongthai.com</code> chạy gọn trên 1 VPS 6 GB RAM (Cloudflare → nginx → Docker Compose gồm Next.js, Express, PostgreSQL, Redis và ảnh/video trên Cloudflare R2). Theo bộ giả định minh hoạ ở Demo 3 (không phải số đo telemetry thật), dự án chấm ra <code>0/5</code> trên thang heuristic của bài. Giữ <code>cuongthai.com</code> ở PostgreSQL + Redis chính là quyết định kiến trúc <em>đúng đắn</em>, không phải làm ẩu. Bạn học Kafka trong khoá này để khi bước vào kỳ thực tập ở một công ty outsourcing hoặc vận hành hệ thống triệu người dùng, bạn hiểu tận gốc broker, gỡ lỗi lag/rebalance và tự tin bảo vệ thiết kế của mình.</p></div>

<h3>4. Lộ trình học cả khoá Kafka — nền tảng cần biết, đầu ra nghề nghiệp, dự án &amp; nhịp tuần</h3>
<p>Trước khi chốt lịch học hằng tuần, đây là 3 điểm nhắc nhanh của phần mở đầu khoá (xem trọn bảng 12 mốc và lịch sử chi tiết ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>):</p>
<ul>
  <li><strong>Cần biết trước:</strong> Quen một ngôn ngữ backend (<a href="/courses/nodejs">Node.js</a> hoặc <a href="/courses/spring-boot">Spring Boot</a>), SQL và giao dịch cơ bản (<a href="/courses/postgresql">PostgreSQL</a>), cùng Docker Compose cơ bản (<a href="/courses/docker">Docker</a>); biết thêm <a href="/courses/background-jobs">Queues &amp; Background Jobs</a> và <a href="/courses/redis">Redis</a> Ch. 8 là lợi thế nhưng không bắt buộc.</li>
  <li><strong>Học xong làm được gì &amp; vị trí việc làm:</strong> Hết Chương 11, bạn tự dựng cụm KRaft, viết producer/consumer bằng Node.js và Spring Boot, chống mất/trùng tin, kéo dữ liệu CDC từ PostgreSQL và giám sát lag — bộ kỹ năng cốt lõi cho vị trí <strong>Backend Developer (Node.js/Java)</strong>, <strong>Data Engineer</strong> và <strong>Platform / SRE</strong>.</li>
  <li><strong>Dự án xuyên suốt &amp; đăng ký đề tài:</strong> Mỗi chương có một mốc gắn vào cùng một dự án cuối khoá — chọn 1 trong 5 đề tài gợi ý (<strong>LabFlow</strong>, <strong>FlashSaleShop</strong>, <strong>RidePulse</strong>, <strong>MiniBank Ledger</strong>, <strong>CampusPulse</strong>) hoặc <strong>ô đề tài tự chọn</strong> (≥ 3 consumer group độc lập, 1 luồng giữ thứ tự theo key, 1 luồng CDC PostgreSQL) và <strong>đăng ký đề tài của bạn</strong> trong sổ học tập trước khi vào <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a>.</li>
</ul>

<p>Kafka mang tiếng "khó" chủ yếu vì nhiều người cố học thuộc 80 tham số cấu hình mà không thấy bên trong broker đang làm gì. Khoá học 12 chương này chia thành bốn chặng nối tiếp nhau — mỗi chương đều kết bằng một bài <strong>🧪 Lab chương + 🛠 Mốc dự án</strong> và <strong>Kiểm tra 8 câu tình huống</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1 · Ch. 0–1</span><span class="lz-t">Mô hình tư duy &amp; bên trong Broker</span><span class="lz-d">Ba mô hình nhắn tin (<a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">0.1</a>), dựng Kafka KRaft bằng Docker (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">0.2</a>), topic/partition/offset (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">1.1</a>), nhân bản/ISR (bản sao chép kịp, <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">1.3</a>), segment &amp; page cache (đệm đĩa của HĐH, <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">1.4</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · Ch. 2–4</span><span class="lz-t">Producer, Consumer &amp; Đảm bảo giao nhận</span><span class="lz-d">Key/partition, <code>acks</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">2.3</a>) &amp; producer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">2.4</a>), consumer group (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">3.2</a>), commit offset (<a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">3.3</a>), rebalance (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">3.4</a>), consumer idempotent (xử lý lặp vẫn không tác dụng kép, <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">4.2</a>), transaction &amp; DLQ.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · Ch. 5–8</span><span class="lz-t">Ứng dụng thật, CDC &amp; Xử lý luồng</span><span class="lz-d">Thiết kế sự kiện &amp; Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">5.3</a>), Spring Boot &amp; Node.js (KafkaJS) + Testcontainers, Kafka Connect + WAL/Debezium CDC từ PostgreSQL (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">7.2</a>) + Outbox, Kafka Streams.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4 · Ch. 9–11</span><span class="lz-t">Vận hành, So sánh &amp; Dự án cuối khoá</span><span class="lz-d">Giám sát lag &amp; under-replicated partitions (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">9.1</a>), bảo mật TLS/SASL/ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">9.2</a>), Managed Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-9-4-managed">9.4</a>), so sánh RabbitMQ/SQS/Pulsar (<a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">10.1</a>), phỏng vấn và Dự án đặt hàng nhiều dịch vụ (<a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Ch. 11</a>).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Nhịp tuần</th>
      <th>Chương học</th>
      <th>Thời lượng gợi ý</th>
      <th>Mốc LabFlow bạn tự làm</th>
      <th>Tiêu chí qua chặng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Tuần 1</td>
      <td>Mục 0 + Chương 1</td>
      <td>5–7 giờ/tuần</td>
      <td>Bản đồ sự kiện + ghi chú Có/Không (<a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0</a>); tự viết mini-log có partition &amp; offset</td>
      <td>Vẽ bảng trắng giải thích được topic, partition (Bài 1.1), offset, ISR (bản sao đồng bộ, Bài 1.3) và page cache (đệm đĩa HĐH, Bài 1.4) bằng lời đời thường</td>
    </tr>
    <tr>
      <td>Tuần 2–3</td>
      <td>Chương 2 &amp; Chương 3</td>
      <td>6–8 giờ/tuần</td>
      <td>Producer đặt phòng chọn key; consumer group gửi thông báo + đo lag</td>
      <td>Đoán đúng chuyện gì xảy ra khi thêm consumer vượt số partition (Bài 3.2) hoặc commit offset trước khi xử lý (Bài 3.3)</td>
    </tr>
    <tr>
      <td>Tuần 4</td>
      <td>Chương 4 + Chương 5</td>
      <td>6–8 giờ/tuần</td>
      <td>Xử lý phí phạt trả muộn idempotent (chống trừ kép bằng <code>UNIQUE</code> PostgreSQL, Bài 4.2); danh mục sự kiện &amp; quy ước Schema Registry (Bài 5.3)</td>
      <td>Giải thích được vì sao exactly-once của Kafka không tự bảo vệ được lệnh ghi CSDL ngoài hay gửi email</td>
    </tr>
    <tr>
      <td>Tuần 5–6</td>
      <td>Chương 6, 7 &amp; 8</td>
      <td>6–8 giờ/tuần</td>
      <td>1 dịch vụ Spring Boot + 1 dịch vụ Node.js; CDC từ WAL/Outbox PostgreSQL bằng Debezium (bắt thay đổi CSDL thành sự kiện, Bài 7.2–7.3); thống kê dùng phòng theo cửa sổ thời gian</td>
      <td>Lần được đường đi trọn vẹn một sự kiện từ lệnh <code>INSERT</code> PostgreSQL qua WAL/Outbox tới consumer hạ lưu</td>
    </tr>
    <tr>
      <td>Tuần 7–8</td>
      <td>Chương 9, 10 &amp; 11</td>
      <td>7–10 giờ/tuần</td>
      <td>Bảng giám sát (lag + under-replicated partitions, Bài 9.1) + runbook xử lý sự cố; Dự án cuối khoá hệ đặt hàng nhiều dịch vụ chạy Docker Compose</td>
      <td>Tắt thử 1 broker hoặc tạo lag giữa buổi demo, khôi phục sạch và kể lại mạch lạc khi phỏng vấn</td>
    </tr>
  </tbody>
</table>

<p><strong>Bốn thói quen học để nhớ lâu:</strong> (1) Đừng chỉ đọc — chạy từng mô phỏng trong thư mục <code>chay/</code> và tự đổi ít nhất một tham số để thấy con số dịch chuyển. (2) Chỗ nào hổng kiến thức nền thì tra đúng bài thay vì học lan man: <a href="/courses/docker">Docker</a>, <a href="/courses/postgresql">PostgreSQL</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>, xem toàn cảnh nghề nghiệp tại <a href="/roadmap/backend">Lộ trình Backend</a>, <a href="/roadmap/nodejs">Lộ trình Node.js</a>, <a href="/roadmap/java">Lộ trình Java</a>, <a href="/roadmap/data-engineer">Lộ trình Data Engineer</a>, <a href="/roadmap/system-design">Lộ trình System Design</a> (và sau này sẽ học kỹ thêm lý thuyết hệ phân tán ở <a href="/courses/distributed-systems">Distributed Systems</a>). (3) Đọc cả đoạn mã Node.js lẫn Spring Boot dù bạn chủ yếu dùng Node.js — phỏng vấn backend doanh nghiệp kiểm tra đúng cùng một bản chất. (4) Bước tiếp theo: <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Bài 0.1</a> mổ xẻ ba mô hình nhắn tin từ góc nhìn Kafka, rồi <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> dựng cụm Kafka 4.4.0 KRaft chạy thật trên máy bạn.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Viết ADR / RFC trước khi đưa Kafka vào hệ thống:</strong> Đội kỹ thuật bài bản không bao giờ cài Kafka theo phong trào. Họ viết một bản ghi quyết định kiến trúc (ADR — Architecture Decision Record) chốt rõ lưu lượng dự kiến, số nhóm consumer, số ngày lưu trữ, nhu cầu phát lại và so chi phí tự vận hành 3+ broker KRaft với thuê dịch vụ Managed Kafka (Confluent Cloud, Amazon MSK, Redpanda).</li>
  <li><strong>Quản lý topic và schema bằng mã (GitOps / Terraform):</strong> Trên production luôn tắt <code>auto.create.topics.enable=false</code>. Mọi thao tác tạo topic, tăng partition hay nâng cấp schema đều đi qua Pull Request có review quy ước đặt tên (vd <code>&lt;miền&gt;.&lt;thực-thể&gt;.&lt;sự-kiện&gt;.v1</code>), kiểm tra tương thích Schema Registry và ghi rõ <strong>chủ sở hữu (owner)</strong> trong tài liệu hợp đồng sự kiện cho đội khác tra cứu.</li>
  <li><strong>Giám sát lag + runbook trước ngày golive:</strong> Không consumer nào được lên production nếu chưa có bảng giám sát và cảnh báo consumer lag, partition thiếu bản sao, dung lượng đĩa broker và tiến triển committed offset (bài học 2023 của Cloudflare), đi kèm runbook (sổ tay ứng cứu) cho tình huống lag tăng, rebalance liên tục và đầy đĩa.</li>
  <li><strong>Test tích hợp bằng Testcontainers trong CI &amp; nâng cấp cuốn chiếu:</strong> Bộ test tự động bật container Kafka thật qua Testcontainers thay vì mock giả; khi nâng cấp phiên bản broker luôn làm cuốn chiếu từng máy một (rolling upgrade) kết hợp theo dõi under-replicated partitions; mỗi dịch vụ dùng tài khoản SASL và quyền ACL riêng ở mức tối thiểu.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>[Thực tập / Fresher] "Nhóm bạn làm web đặt phòng lab (LabFlow) cho 500 sinh viên trên 1 VPS. Có nên dùng Kafka không?"</strong>
    <br><em>Câu trả lời mẫu:</em> Không nên cho môi trường production. Ở lưu lượng nhỏ, 1–2 dịch vụ và chỉ có 1 VPS, cụm 3 broker Kafka tốn nặng RAM, đĩa và công vận hành mà cũng chẳng chịu lỗi được trên 1 máy. PostgreSQL (với <code>SKIP LOCKED</code>) hoặc BullMQ trên Redis đã xử lý gọn gửi email xác nhận, nén ảnh và nhắc lịch 24 giờ.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vậy sao trong CV bạn vẫn có dự án dùng Kafka?" → Vì em dựng bài mẫu nhiều dịch vụ bằng Kafka Docker trên máy cá nhân để nắm chắc partition, consumer group, idempotency và CDC — nền tảng cho hệ thống lớn khi vào công ty.
    <br><em>Lỗi trả lời hay gặp:</em> Đáp "Có ạ, vì Kafka hiện đại và chịu tải cao" — phỏng vấn viên lập tức chấm điểm trừ vì thiết kế quá tay (over-engineering).</li>
  <li><strong>[Junior 1–2 năm] "Vì sao chuỗi gọi REST đồng bộ qua 5 microservices dễ vỡ ở quy mô lớn, và Kafka giải quyết chỗ nào?"</strong>
    <br><em>Câu trả lời mẫu:</em> Gọi đồng bộ nối tiếp làm cộng dồn độ trễ và trói chặt độ sẵn sàng: chỉ một dịch vụ phụ (như Analytics) chậm quá timeout là bão retry dội ngược làm sập cả luồng đặt hàng chính (sụp đổ dây chuyền). Tách các dịch vụ phụ qua Kafka giúp giữ đường HTTP chính ngắn gọn và cô lập sự cố thành consumer lag mà không mất dữ liệu.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Có đẩy luôn bước trừ tồn kho và thanh toán vào Kafka không?" → Chỉ khi nghiệp vụ chấp nhận xác nhận bất đồng bộ (vd "đã tiếp nhận đơn, đang kiểm tra thanh toán"); nếu người dùng cần câu trả lời chắc chắn ngay lập tức thì bước đó phải nằm trên đường đồng bộ.
    <br><em>Lỗi trả lời hay gặp:</em> Nói Kafka làm mọi thứ "chạy tức thì" mà quên rằng tách bất đồng bộ đi kèm tính nhất quán cuối cùng (eventual consistency).</li>
  <li><strong>[Mid 2–3 năm] "Đồng nghiệp muốn đẩy tác vụ chuyển mã video chạy 10 phút và nhắc lịch email sau 24 giờ vào topic Kafka. Chuyện gì sẽ hỏng?"</strong>
    <br><em>Câu trả lời mẫu:</em> Hỏng ở hai chỗ. Thứ nhất, xử lý 10 phút vượt ngưỡng <code>max.poll.interval.ms</code> (mặc định 5 phút ở Kafka 4.x), khiến broker đá consumer khỏi nhóm, sinh bão rebalance và giao lại đúng job nặng đó nhiều lần trong khi chặn cứng toàn bộ tin nhanh đứng sau trên cùng partition. Thứ hai, nhật ký Kafka đọc tuần tự nên hẹn giờ tuỳ ý 24 giờ và huỷ từng việc rất gượng ép. Việc chạy lâu/hẹn giờ phải dùng Work Queue (BullMQ, AWS SQS, RabbitMQ).
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Sao không tăng <code>max.poll.interval.ms</code> lên 30 phút cho xong?" → Tăng lên 30 phút chỉ làm chậm tới 30 phút việc phát hiện consumer bị <em>kẹt</em> (tiến trình còn sống, vẫn gửi heartbeat nhưng không xử lý tiếp hay gọi <code>poll()</code>) — còn consumer chết/sập thật vẫn rời nhóm sau khoảng <code>session.timeout.ms</code> (mặc định 45 giây) khi mất heartbeat; đồng thời các tin nhanh phía sau vẫn bị nghẽn đầu hàng (head-of-line blocking) suốt 10 phút trong cùng partition.
    <br><em>Lỗi trả lời hay gặp:</em> Chỉ trả lời "tăng <code>max.poll.interval.ms</code> lên là được" mà bỏ qua nghẽn đầu hàng và chọn sai công cụ.</li>
  <li><strong>[Senior 3+ năm] "Hệ thống hiện tại chạy PostgreSQL + BullMQ ở mức 80 sự kiện/giây. Những dấu hiệu cụ thể nào khiến bạn quyết định chuyển sang Kafka, và chuyển thế nào cho an toàn?"</strong>
    <br><em>Câu trả lời mẫu:</em> Các tín hiệu cụ thể gồm: có từ 3 đội/dịch vụ độc lập trở lên cần đọc cùng dòng sự kiện (fan-out không sửa producer), cần giữ và phát lại lịch sử nhiều ngày/tuần trên đĩa rẻ thay vì RAM đắt, lưu lượng tăng bền vững vượt một hàng đợi đơn, hoặc cần kéo CDC từ WAL PostgreSQL. Chuyển an toàn bằng cách chuẩn hoá bảng Transactional Outbox trước, chạy song song (shadow) nhánh đẩy sang Kafka/Debezium để đối soát số liệu, dựng sẵn cảnh báo lag và tiến triển offset, rồi mới chuyển từng consumer group một.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Lúc mới chuyển bạn tự dựng 3 broker KRaft hay thuê Managed Kafka?" → Nếu công ty chưa có đội SRE quen vận hành JVM/broker Kafka, nên bắt đầu bằng Managed Kafka (Confluent Cloud hoặc Amazon MSK) để đội sản phẩm không bị hút sạch thời gian vào việc vá sự cố đĩa và nâng cấp cụm.
    <br><em>Lỗi trả lời hay gặp:</em> Trả lời chung chung kiểu "khi có big data" mà không nêu được ngưỡng cụ thể về số nhóm đọc, thời gian phát lại và năng lực vận hành.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/kafka-0-9-bat-dau-khi-nao-can/01-mo-phong-goi-api-truc-tiep-vo-day-chuyen.mjs</code>, sau đó chạy lại với tải lớn hơn và số lần thử lại cao hơn: <code>TOTAL_BOOKINGS=100 ANALYTICS_MS=700 TIMEOUT_MS=500 MAX_RETRIES=3 node chay/kafka-0-9-bat-dau-khi-nao-can/01-mo-phong-goi-api-truc-tiep-vo-day-chuyen.mjs</code>. So sánh số lượt retry thừa dội vào Analytics ở chuỗi đồng bộ với nhánh Kafka.</li>
    <li>Chạy <code>node chay/kafka-0-9-bat-dau-khi-nao-can/02-mo-phong-dung-sai-kafka-cho-viec-cham.mjs</code>. Tiếp theo, thử đổi thời gian job nặng nhỏ hơn ngưỡng poll: <code>HEAVY_JOB_MS=3000 MAX_POLL_INTERVAL_MS=5000 node chay/kafka-0-9-bat-dau-khi-nao-can/02-mo-phong-dung-sai-kafka-cho-viec-cham.mjs</code> rồi giải thích vì sao ngay cả khi không còn rebalance, 9 sự kiện nhẹ sau offset <code>2</code> vẫn bị trễ do nghẽn đầu hàng.</li>
    <li>Chạy <code>node chay/kafka-0-9-bat-dau-khi-nao-can/03-bo-tinh-quyet-dinh-co-can-kafka.mjs</code>, rồi nhập thử thông số dự án của chính bạn: chạy <code>MY_EPS=200 MY_GROUPS=4 MY_DAYS=7 MY_REPLAY=1 MY_OPS=1 node chay/kafka-0-9-bat-dau-khi-nao-can/03-bo-tinh-quyet-dinh-co-can-kafka.mjs</code> (để thấy mức <code>3/5</code> — ranh giới cân nhắc, chưa tự động chọn Kafka!), rồi tăng lưu lượng lên <code>MY_EPS=1500 MY_GROUPS=4 MY_DAYS=7 MY_REPLAY=1 MY_OPS=1</code> (<code>4/5</code>), và so với ước lượng nhỏ của đồ án nhóm như <code>MY_EPS=10 MY_GROUPS=1 MY_DAYS=1 MY_REPLAY=0 MY_OPS=0</code> (<code>0/5</code>).</li>
    <li>Viết một ghi chú 6 dòng vào README dự án LabFlow của bạn trả lời rõ: (a) vì sao LabFlow cho 1 trường KHÔNG cần Kafka trên VPS 6 GB, và (b) đúng 2 thay đổi cụ thể nào (vd cảm biến IoT 50 trường + 4 đội consumer độc lập) sẽ kích hoạt quyết định chuyển sang Kafka.</li>
  </ol>
  <p><strong>Đạt khi:</strong> cả ba script thoát sạch với mã 0, bạn thấy Dòng 2 của Demo 1 vọt lên <code>75</code> lượt retry thừa khi đặt <code>MAX_RETRIES=3</code> (trên 25 lượt Analytics chậm) trong khi nhánh Kafka giữ <code>0</code> retry và <code>100/100</code> đặt phòng thành công, thấy dòng 6 của Demo 3 đổi từ <code>0/5</code> (10 tin/s) lên <code>3/5</code> (200 tin/s) rồi <code>4/5</code> (1500 tin/s kèm <code>MY_REPLAY=1</code>), và hoàn thành ghi chú ADR 6 dòng trong README.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cascading failure (sụp đổ dây chuyền)</span><span class="v">Hiệu ứng domino khi một dịch vụ hạ lưu chậm hoặc lỗi làm nghẽn luồng, hết timeout và sinh bão retry, kéo sập các dịch vụ phía trước vốn đang khoẻ.</span></div>
  <div class="kv"><span class="k">Retry amplification (khuếch đại thử lại)</span><span class="v">Hiện tượng thử lại tự động nhân gấp nhiều lần lưu lượng đổ vào đúng dịch vụ đang quá tải, khiến nó chết nhanh hơn.</span></div>
  <div class="kv"><span class="k">Critical path (đường quan trọng)</span><span class="v">Tập tối thiểu các bước đồng bộ (vd ghi CSDL, giữ chỗ kho, thanh toán) bắt buộc xong trước khi trả lời người dùng.</span></div>
  <div class="kv"><span class="k">Consumer lag (độ trễ tồn đọng)</span><span class="v">Khoảng cách giữa bản ghi mới nhất trên partition (<code>log-end-offset</code>) và offset nhóm đã commit — chỉ số sức khoẻ quan trọng nhất.</span></div>
  <div class="kv"><span class="k">Rebalance storm (bão tái cân bằng)</span><span class="v">Chuỗi chia lại partition lặp liên hồi khi consumer không kịp gọi <code>poll()</code> trong ngưỡng <code>max.poll.interval.ms</code>, làm tắc toàn nhóm.</span></div>
  <div class="kv"><span class="k">Head-of-line blocking (nghẽn đầu hàng)</span><span class="v">Tình trạng một bản ghi chậm hoặc lỗi đứng đầu hàng tuần tự làm tắc toàn bộ các bản ghi nhẹ hợp lệ xếp phía sau nó.</span></div>
  <div class="kv"><span class="k">Resume-Driven Development (lập trình theo CV)</span><span class="v">Cài hạ tầng phân tán nặng như Kafka chỉ để làm đẹp CV thay vì xuất phát từ nhu cầu lưu lượng, fan-out, phát lại và năng lực vận hành thật.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Gọi API đồng bộ nối tiếp vỡ ở quy mô lớn vì chỉ một dịch vụ phụ bị chậm đã đủ ghim luồng, gây khuếch đại thử lại và biến lỗi cục bộ thành sập dây chuyền.</li>
  <li>Cô lập một dịch vụ phụ bị chậm có thể làm gọn bằng timeout ngắn, circuit breaker hoặc hàng đợi việc; lợi thế riêng của Kafka là cho nhiều consumer group độc lập cùng đọc và phát lại chung một cuốn sổ sự kiện bền trên đĩa mà không sửa code producer.</li>
  <li>Bằng chứng thật ngoài đời (hai bài blog kỹ thuật 2022–2023 của Cloudflare và nhật ký sự cố trên VPS 6 GB của <code>cuongthai.com</code>) cho thấy cái giá vận hành năm tầng của Kafka: cụm ≥ 3 broker KRaft, quản trị topic/schema, giám sát tiến triển offset/lag, bảo mật TLS/SASL/ACL và nâng cấp cụm.</li>
  <li>Tuyệt đối không nhét tác vụ nặng nhiều phút hay nhắc lịch hẹn giờ 24 giờ vào Kafka — chúng phá vỡ ngưỡng <code>max.poll.interval.ms</code>, gây bão rebalance và thuộc về Work Queue (PostgreSQL <code>SKIP LOCKED</code>, BullMQ, SQS, RabbitMQ); nếu bàn giao từ consumer, phải lưu bền job trước khi commit offset.</li>
  <li>Đồ án sinh viên (như LabFlow) và web nhỏ trên một VPS (như <code>cuongthai.com</code>) hầu như không cần Kafka trên production — hãy giữ production gọn nhẹ và chạy Kafka 1 node Docker trên máy cá nhân để học sâu cho kỳ thực tập và hệ thống lớn.</li>
  <li>Bám sát lộ trình 4 chặng trong 6–8 tuần: tự chạy mọi mô phỏng, hoàn thành từng mốc LabFlow, và bước tiếp sang <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Bài 0.1</a>.</li>
</ul>

<h3>📚 Tài liệu tham khảo</h3>
<p><strong>Sách nền tảng gợi ý:</strong> <em>Kafka: The Definitive Guide</em> (Bản 2 — Gwen Shapira, Todd Palino, Rajini Sivaram, Krit Petty, O'Reilly) · <em>Designing Data-Intensive Applications</em> (Martin Kleppmann, O'Reilly — đặc biệt Chương 11 về Stream Processing).</p>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Addressing Cascading Failures</span><span class="lc-sub">Tài liệu kinh điển giải thích cách chuỗi gọi đồng bộ, timeout và retry biến một dịch vụ chậm thành sụp đổ toàn hệ thống.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare (24/01/2023) — Tự khởi động lại Kafka consumer kẹt</span><span class="lc-sub">Câu chuyện production thật về consumer kẹt cứng mà vẫn báo khoẻ, và vì sao phải giám sát tiến triển offset/lag thay vì chỉ kiểm kết nối.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare (19/07/2022) — Xử lý 1 nghìn tỉ tin nhắn bằng Kafka</span><span class="lc-sub">Ví dụ thực tế về quy mô và đội ngũ tự vận hành Kafka lớn (14 cụm, ~330 node, chuẩn 1 Protobuf mỗi topic, client Go và Kafka Connect).</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Nguồn tra cứu chuẩn về kiến trúc KRaft 4.x, bảng cấu hình mặc định (<code>max.poll.interval.ms</code>, <code>session.timeout.ms</code>, <code>acks</code>, retention) và vận hành cụm.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer</span><span class="lc-sub">Thư viện hướng dẫn thực hành, mẫu kiến trúc hướng sự kiện và bài giảng từ công ty của các tác giả Kafka.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Confluent — Giới thiệu Apache Kafka</span><span class="lc-sub">Tổng quan rõ ràng các bài toán luồng sự kiện hợp với Kafka và cách broker, Connect cùng Streams ghép nối với nhau.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức KafkaJS (Node.js)</span><span class="lc-sub">Tài liệu client Kafka thuần JavaScript cho Node.js, gồm cấu hình producer idempotent (<code>maxInFlightRequests: 1</code>) và consumer group.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Spring for Apache Kafka</span><span class="lc-sub">Hướng dẫn chuẩn về <code>KafkaTemplate</code>, <code>@KafkaListener</code>, cấu hình vòng poll và xử lý lỗi trong ứng dụng Spring Boot.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.1 — Messaging models: queue, pub/sub, log|||0.1 — Các mô hình nhắn tin: hàng đợi, pub/sub, nhật ký",
      slug: "kafka-0-1-mo-hinh",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu cách một nhật ký chỉ ghi thêm của Kafka thống nhất cả hàng đợi việc lẫn pub/sub nhờ consumer group và offset, so sánh với BullMQ/RabbitMQ/Redis Streams, và thực hành phát lại sự kiện an toàn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · Messaging models</span>
<h2>One append-only log, two delivery models, plus time travel: how Kafka differs from queues and classic pub/sub</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Start here (1/2)</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Start here (2/2)</a>, you saw why Apache Kafka exists and when a project truly needs it. Before you spin up a local KRaft broker in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>, you need one rock-solid mental model: <strong>how Kafka's partitioned append-only log unifies Work Queue and Pub/Sub through consumer groups, how it differs architecturally from BullMQ, RabbitMQ, and Redis Streams, and why replayability changes how teams recover from bugs</strong>. By the end of this lesson, you will verify every claim with two Node.js Kafka-model simulations and one live Redis 8.2.2 Pub/Sub vs Streams experiment.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Queues &amp; Background Jobs 0.1 — Producer, queue, consumer</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 — Pub/Sub</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 — Stream</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3 — Queues, logs, and pub/sub</a>: temporal decoupling, load leveling, fire-and-forget Pub/Sub loss, and high-level sizing between queues and logs. This lesson will not repeat those foundations — instead, it examines all three messaging models strictly <strong>from inside Apache Kafka's perspective</strong>: how <code>group.id</code> switches a single topic between Queue mode and Pub/Sub mode, push vs pull delivery against BullMQ/RabbitMQ, and safe offset replay.</p></div>

<h3>1. How Kafka unifies Work Queue and Pub/Sub using one log and Consumer Groups</h3>
<p>Traditional messaging tools forced you to pick one of two worlds up front. A <strong>Work Queue</strong> (such as BullMQ or classic RabbitMQ queues) is like a bank ticket machine: once a teller calls ticket #42 and tears it up (acknowledgment — <code>ACK</code>), no second teller can process #42, and another department cannot walk in an hour later to inspect ticket #42. Classic <strong>Pub/Sub</strong> (such as Redis <code>PUBLISH/SUBSCRIBE</code>) is like a live voice broadcast: every listener connected at that exact millisecond hears the announcement, while any service restarting for three seconds misses it forever.</p>
<p>Apache Kafka takes a different root structure: a <strong>shift handover logbook</strong> where entries are only appended at the bottom and never erased when someone reads them. Each topic (named logbook, e.g., <code>labflow.equipment.events</code>) is split into numbered sub-books called <strong>partitions</strong>, and every line inside a partition receives a permanent line number called an <strong>offset</strong> starting at <code>0</code> (detailed inside the broker in <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a>). The magic that lets this single log behave like <em>either</em> a Work Queue <em>or</em> durable Pub/Sub — or both at the exact same moment — is the <strong>Consumer Group</strong> (a team of readers identified by one <code>group.id</code>, explored in depth in <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>):</p>
<ul>
  <li><strong>Queue mode (scaling one service horizontally):</strong> Put three worker instances into the <em>same</em> consumer group (for example, <code>inventory-group</code>). Kafka assigns each partition to at most <strong>one</strong> consumer inside that group at a time (when the group is stable), so each record is delivered to one consumer in the group — behaving like competing consumers in a work queue. However, Kafka's default delivery guarantee is still <em>at-least-once</em>: after a rebalance or a consumer crash before committing offsets, records can be redelivered, so group consumers still need idempotence (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>). Two core rules to memorize right now (interviewers almost always ask them right after "queue vs pub/sub"): (a) <strong>message ordering is guaranteed only inside a single partition, never across the whole topic</strong>, and (b) <strong>if the number of consumers in a group exceeds the number of partitions, the extra consumers sit idle</strong> (↪ <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>).</li>
  <li><strong>Durable Pub/Sub mode (broadcasting to independent services):</strong> Give each downstream service its <em>own</em> distinct <code>group.id</code> (for example, <code>email-group</code>, <code>warehouse-sync-group</code>, and <code>ml-anomaly-group</code>). Every group keeps its own bookmark (<strong>committed offset</strong> — the next offset to read, stored in Kafka's internal <code>__consumer_offsets</code> topic, introduced in Kafka 0.9), so every service independently receives 100% of the stream at its own pace.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">LOG</span><div class="lz-nbody"><div class="lz-ntitle">One topic: labflow.equipment.events (P0, P1, P2)</div><div class="lz-nsub">Producer appends records once. Reading NEVER deletes records — they stay on disk until closed segments expire under retention (broker default: <code>log.retention.hours=168</code>, 7 days; overridable per topic via <code>retention.ms</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">Q</span><div class="lz-nbody"><div class="lz-ntitle">Inside ONE group (inventory-group: 3 workers) ⇒ Work Queue behavior</div><div class="lz-nsub">Worker 1 owns P0, Worker 2 owns P1, Worker 3 owns P2. When stable, each record goes to one consumer at a time (redelivery on rebalance/crash still requires idempotence); adding a 4th worker leaves it idle, and ordering holds only within each partition.</div></div></div>
  <div class="lz-node"><span class="lz-badge">PS</span><div class="lz-nbody"><div class="lz-ntitle">Across MULTIPLE groups (email-group, warehouse-sync-group) ⇒ Durable Pub/Sub</div><div class="lz-nsub">Each group tracks its own committed offset per partition. A slow warehouse sync builds lag on its own bookmark without slowing down email alerts.</div></div></div>
  <div class="lz-node"><span class="lz-badge">↺</span><div class="lz-nbody"><div class="lz-ntitle">Late-joining group (ml-anomaly-group with auto.offset.reset=earliest) ⇒ Time travel</div><div class="lz-nsub">A brand-new service plugged in hours later starts at offset 0 and reads all retained history without changing a single line of producer code.</div></div></div>
</div>

<h4>Demo 1 — Watching one simulated Kafka log act as a Work Queue AND three independent Pub/Sub groups</h4>
<p>Run the pure Node.js simulation below (Node 22+, zero external packages). It models 18 equipment checkout/return events in our course project <strong>LabFlow</strong> across 3 partitions. Watch four things happen on the exact same topic simultaneously: <code>inventory-group</code> splits partitions across 3 workers (Work Queue), <code>email-group</code> reads immediately, <code>warehouse-sync-group</code> reads slowly (at most 2 records per partition per cycle), and <code>ml-anomaly-group</code> joins <em>only after event #12 has already been written</em> yet still recovers all 18/18 events.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-0-1-mo-hinh/01-mo-phong-mot-log-hai-vai-tro.mjs</span>
<span class="tok-comment">// Illustrative hash only — real Java/KafkaJS 2.x clients use murmur2 (Lesson 2.2)</span>
function demoPartition(key, count) {
  let h = 0;
  for (let i = 0; i &lt; key.length; i++) h = (h * 31 + key.charCodeAt(i)) &gt;&gt;&gt; 0;
  return h % count;
}

class MiniKafkaTopic {
  constructor(name, numPartitions) {
    this.name = name;
    this.partitions = Array.from({ length: numPartitions }, () =&gt; []);
    this.committedOffsets = new Map(); <span class="tok-comment">// key: "groupId:partition" -&gt; next offset to read</span>
  }
  poll(groupId, assignedPartitions, maxPerPartition = Infinity) {
    const batch = [];
    for (const p of assignedPartitions) {
      let cur = this.committedOffsets.get(&#96;&#36;{groupId}:&#36;{p}&#96;) ?? 0;
      let taken = 0;
      while (cur &lt; this.partitions[p].length &amp;&amp; taken &lt; maxPerPartition) {
        batch.push(this.partitions[p][cur]);
        cur++;
        taken++;
      }
      this.committedOffsets.set(&#96;&#36;{groupId}:&#36;{p}&#96;, cur);
    }
    return batch;
  }
}</code></pre>
<p>Run it from the workspace root:</p>
<pre><code class="language-bash">node chay/kafka-0-1-mo-hinh/01-mo-phong-mot-log-hai-vai-tro.mjs</code></pre>
<p>Real execution output (measured on the authoring machine — macOS arm64, Node v26.8.1; counts are deterministic across machines):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Một log Kafka làm cả Work Queue lẫn Pub/Sub (18 sự kiện, 3 partition) ===
Phân bố trên topic "labflow.equipment.events": P0=9, P1=6, P2=3 (tổng=18)

[A] Chế độ Work Queue — 1 nhóm "inventory-group" (3 consumer chia nhau 3 partition):
  - inv-worker-1 (giữ P0) -&gt; đã xử lý=9
  - inv-worker-2 (giữ P1) -&gt; đã xử lý=6
  - inv-worker-3 (giữ P2) -&gt; đã xử lý=3
  =&gt; Tổng xử lý nhóm=18/18 | trùng lặp=0 (mô phỏng ổn định, không rebalance/crash) | lag còn lại=0

[B] Chế độ Pub/Sub bền — 3 nhóm độc lập cùng đọc trọn topic theo tốc độ riêng:
  - email-group            (nhanh)               -&gt; đã xử lý=18/18 | lag đỉnh=0 | lag cuối=0
  - warehouse-sync-group   (chậm, 2/part/nhịp) -&gt; đã xử lý=18/18 | lag đỉnh=3 | bù thêm 2 nhịp | lag cuối=0
  - ml-anomaly-group       (cắm sau #12, earliest) -&gt; đã xử lý=18/18 | lag lúc mới vào=12 | lag cuối=0

Kiểm chứng log không bị xoá sau khi 4 nhóm đọc xong: tổng bản ghi còn nguyên trên topic = 18/18</div>
<p>Look at the final line first: after <strong>four</strong> different consumer groups read the stream (72 total deliveries across groups), all <code>18/18</code> records are still sitting intact in the topic. Also notice three realistic nuances visible right in the numbers: (1) <code>trùng lặp=0</code> (zero duplicates) in <code>inventory-group</code> holds only because this simulation runs in steady state with no rebalance or crash before commit — real Kafka defaults to at-least-once delivery (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>); (2) our toy hash function spread the 6 device keys unevenly (<code>P0=9, P1=6, P2=3</code>) — never infer which specific partition a key will land on in real Kafka from a toy hash, because Java clients and KafkaJS 2.x use <code>murmur2</code> (we cover key distribution and hot partitions in <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>); (3) when <code>warehouse-sync-group</code> fell behind by a peak lag of <code>3</code> and needed 2 extra catch-up rounds, <code>email-group</code> stayed at <code>lag=0</code> the entire time.</p>

<h3>2. Compared with BullMQ, RabbitMQ, and Redis Streams — push vs pull, delete vs retain</h3>
<p>Beginners often ask: "If Kafka can do both Queue and Pub/Sub, why do companies still pay for RabbitMQ, BullMQ, and Redis Streams?" The answer sits in a classic design trade-off: <strong>Smart Broker / Dumb Consumer</strong> versus <strong>Dumb Broker / Smart Consumer</strong>.</p>
<ul>
  <li><strong>RabbitMQ (AMQP 0-9-1 — Smart Broker, Push):</strong> Producers send messages to an <strong>exchange</strong> (direct, topic, fanout, headers), and the broker evaluates routing rules (bindings) to copy messages into one or more <strong>queues</strong>. The broker <strong>pushes</strong> messages to consumers (bounded by <code>prefetch</code>) and tracks individual message acknowledgments, deleting each message once acknowledged (see <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 — RabbitMQ</a>). Need complex per-message routing, priority queues, or selective per-message ack/nack? RabbitMQ shines. Need a fourth service next week to read yesterday's messages? Classic queues already deleted them. <em>(Note: RabbitMQ 3.9+ also includes <strong>RabbitMQ Streams</strong>, an append-only replayable log mode, which is outside the scope of this lesson.)</em></li>
  <li><strong>BullMQ (Work Queue on Redis — Job Lifecycle Specialist):</strong> BullMQ stores every job as structured Redis keys (hashes, lists, sorted sets). It excels at job-level features that Kafka deliberately avoids: arbitrary per-job delays (e.g., "remind student 24 hours before lab"), priority ordering, cancelling a job by ID, rate limiters, and parent–child job flows. By default BullMQ keeps completed job records unless configured with <code>removeOnComplete</code>, but those are individual job-status records — not an ordered multi-group replayable event log.</li>
  <li><strong>Redis Streams (since Redis 5.0, 2018 — In-Memory Append-Only Log):</strong> Redis Streams brings consumer groups (<code>XREADGROUP</code>), pending entry tracking, and crash recovery (<code>XAUTOCLAIM</code> — see <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3</a> and <a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Redis 8.4</a>) inside RAM. You can raise <code>MAXLEN</code>, trim by ID/time via <code>XTRIM MINID</code>, and persist to disk with <code>AOF</code>/<code>RDB</code>; however, because active stream entries live in RAM, keeping long multi-day history is much more expensive than Kafka's disk-backed retention, and tight <code>MAXLEN</code> caps trim old entries regardless of whether a slow or late-joining group has read them yet.</li>
  <li><strong>Apache Kafka (Dumb Broker, Pull, Sequential Disk Log):</strong> Kafka brokers do not route messages by payload rules and do not track per-message ACK state. They simply append batches sequentially to disk segments and store a single 64-bit committed offset per <code>(group, topic, partition)</code>. Consumers actively <strong>pull</strong> batches at their own speed — giving natural per-group backpressure, cheap multi-day/multi-week retention on disk, and effortless scaling to dozens of independent consumer groups. (A full 5-tool comparison including Apache Pulsar and AWS SQS comes in <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Lesson 10.1</a>.)</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">RabbitMQ (Push)</span><span class="lz-v">Producer → Exchange (routing rules) → Separate Queue per service → Broker pushes messages (capped by <code>prefetch</code>) → Message deleted after per-message ACK.</span></div>
  <div class="lz-layer"><span class="lz-k">BullMQ (Redis)</span><span class="lz-v">Producer → Job Hash + Wait/Delayed Sorted Sets in RAM → Worker pulls job with lock → Rich job features (delay, priority, cancel by ID) — 1 queue = 1 competing team.</span></div>
  <div class="lz-layer"><span class="lz-k">Redis Streams</span><span class="lz-v">Producer → In-memory Stream capped by <code>MAXLEN</code> → Multiple consumer groups via <code>XREADGROUP</code> — fast, but RAM limits retention window and trimming ignores lagging groups.</span></div>
  <div class="lz-layer"><span class="lz-k">Kafka (Pull Log)</span><span class="lz-v">Producer → Partitioned sequential log on disk (default 7-day retention) → Each group pulls batches at its own speed and commits one offset integer in <code>__consumer_offsets</code>.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Architectural dimension</th>
      <th>BullMQ (Redis)</th>
      <th>RabbitMQ (AMQP classic)</th>
      <th>Redis Streams</th>
      <th>Apache Kafka</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Delivery direction</td>
      <td>Worker pulls jobs with lock</td>
      <td>Broker pushes (<code>prefetch</code>)</td>
      <td>Consumer pulls (<code>XREADGROUP</code>)</td>
      <td>Consumer pulls batches (<code>poll()</code>)</td>
    </tr>
    <tr>
      <td>State kept by broker</td>
      <td>Per-job hash + state sets in RAM</td>
      <td>Per-message ACK/unacked state per queue</td>
      <td>Entries in RAM + PEL per group</td>
      <td>Sequential log on disk + 1 offset per <code>(group, partition)</code></td>
    </tr>
    <tr>
      <td>Add a new reader 2 days later</td>
      <td>No — job queue is for one worker pool</td>
      <td>Only gets future messages after binding a new queue</td>
      <td>Only if still inside RAM <code>MAXLEN</code> window</td>
      <td>Yes — new <code>group.id</code> with <code>earliest</code> reads full retained log</td>
    </tr>
    <tr>
      <td>Replay from past offset / time</td>
      <td>Not a replayable event log</td>
      <td>No for classic queues (delete after ACK; RabbitMQ 3.9+ Streams is a separate log mode, outside this lesson)</td>
      <td>Limited to RAM window</td>
      <td>Core feature (<code>--reset-offsets</code> by offset or timestamp)</td>
    </tr>
    <tr>
      <td>Per-item delay, priority, cancel</td>
      <td>Built-in, first-class</td>
      <td>Supported (plugins/priority/DLX)</td>
      <td>Manual / awkward</td>
      <td>Anti-pattern (breaks sequential partition reads)</td>
    </tr>
    <tr>
      <td>Minimum ops footprint</td>
      <td>1 dedicated Redis instance</td>
      <td>RabbitMQ node/quorum cluster</td>
      <td>Existing Redis instance</td>
      <td>Kafka KRaft cluster (3+ nodes in production)</td>
    </tr>
  </tbody>
</table>
<p><em>Scope note on RabbitMQ:</em> The column above covers RabbitMQ's classic AMQP queues. Starting with <strong>RabbitMQ 3.9+</strong>, RabbitMQ also provides <strong>RabbitMQ Streams</strong> (an append-only, replayable log mode), which is outside the scope of this lesson.</p>

<h4>Demo 2 — Live experiment on real Redis 8.2.2: Pub/Sub loss vs Redis Streams <code>MAXLEN</code> trimming</h4>
<p>Instead of taking claims about RAM limits on faith, let us run a real script against <strong>Redis 8.2.2</strong> using <code>ioredis</code>. Part 1 sends 10 alerts over Redis Pub/Sub while a second subscriber (<code>subLate</code>) starts after alert #6. Part 2 writes 30 LabFlow late-fee events into a real Redis Stream capped at <code>MAXLEN 10</code> (representing a tight RAM budget): <code>notify-group</code> reads continuously, while <code>audit-group</code> connects afterward from position <code>'0'</code>.</p>
<p><em>Running on your own machine:</em> The script supports the <code>REDIS_URL</code> and <code>STREAM_MAXLEN</code> environment variables out of the box (no code edits needed). If you have Docker, start a disposable Redis 8.2 container in one terminal and point <code>REDIS_URL</code> at it in another:</p>
<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: start disposable Redis 8.2 via Docker</span>
docker run --rm -p 127.0.0.1:6379:6379 redis:8.2

<span class="tok-comment"># Terminal 2: run Demo 2 against that container</span>
REDIS_URL=redis://127.0.0.1:6379 node chay/kafka-0-1-mo-hinh/02-so-sanh-redis-streams-that.mjs</code></pre>
<p><em>Don't have Docker or Redis installed yet?</em> Skip running this script for now — read the measured output below carefully and revisit it in <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a>. (Inside the course repository itself, running without <code>REDIS_URL</code> automatically starts a temporary local Redis via the internal helper <code>cong-cu/redis-tam.mjs</code>.)</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-0-1-mo-hinh/02-so-sanh-redis-streams-that.mjs (real Redis 8.2.2 + ioredis)</span>
<span class="tok-comment">// Part 2: write 30 events into a Redis Stream capped at MAXLEN 10 to protect RAM</span>
await pub.xgroup('CREATE', STREAM_KEY, 'notify-group', '0', 'MKSTREAM');
for (let i = 1; i &lt;= TOTAL_STREAM; i++) {
  await pub.xadd(STREAM_KEY, 'MAXLEN', String(STREAM_MAXLEN), '*', 'eventId', &#96;FEE-&#36;{i}&#96;, 'amount', '20000');
  const res = await pub.xreadgroup('GROUP', 'notify-group', 'n-1', 'COUNT', '10', 'STREAMS', STREAM_KEY, '&gt;');
  <span class="tok-comment">// notify-group reads and ACKs immediately on every tick...</span>
}
<span class="tok-comment">// audit-group joins afterward and asks to read from the very beginning ('0')</span>
await pub.xgroup('CREATE', STREAM_KEY, 'audit-group', '0');
const auditRes = await pub.xreadgroup('GROUP', 'audit-group', 'a-1', 'COUNT', '100', 'STREAMS', STREAM_KEY, '&gt;');</code></pre>
<p>Real execution output (measured on the authoring machine — macOS arm64, Node v26.8.1, Redis 8.2.2; exact counts are deterministic):</p>
<div class="out">=== Demo 2: Chạy THẬT trên Redis 8.2.2 — Pub/Sub vs Streams (MAXLEN) ===
[1] Redis Pub/Sub (10 tin; subLate bật sau tin #6):
  - subOnline nhận được = 10/10 (ALERT-1 .. ALERT-10)
  - subLate   nhận được = 4/10 (ALERT-7, ALERT-8, ALERT-9, ALERT-10) | mất vĩnh viễn = 6

[2] Redis Streams (30 sự kiện, MAXLEN=10 để giữ trần RAM):
  - Độ dài stream còn trên RAM (XLEN)         = 10/30
  - notify-group (đọc kịp thời từng nhịp)     = 30/30
  - audit-group  (cắm muộn, đọc từ mốc '0')   = 10/30 (FEE-21 .. FEE-30)
  =&gt; Số sự kiện đầu bị cắt trước khi audit-group kịp đọc = 20</div>
<p>Those two numbers capture the core architectural motivation for Kafka: in Redis Pub/Sub, restarting for 6 messages lost <code>6/10</code> permanently; in Redis Streams under a strict fixed cap (<code>MAXLEN=10</code>), <code>notify-group</code> saw all <code>30/30</code>, yet <code>audit-group</code> — even when asking from <code>'0'</code> — silently lost the first <code>20</code> events because trimming had already evicted <code>FEE-1..FEE-20</code>. To be fair to Redis Streams, this experiment illustrates a tight fixed RAM cap rather than every Redis Streams configuration — in practice you can raise <code>MAXLEN</code>, trim by ID/time with <code>XTRIM MINID</code>, and enable <code>AOF</code>/<code>RDB</code> persistence. Kafka likewise drops old data once retention expires; the key difference is that Kafka's retention ceiling is based on time or cheap sequential disk space (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>), making 7-day or 30-day history routine rather than a RAM emergency.</p>

<h3>3. Replayability and independent consumer groups — and how misconfiguration breaks them</h3>
<p>Because reading never mutates the log, <strong>replayability</strong> (rewinding a single group's committed offset back in time) unlocks three real-world workflows that are painful or impossible with work queues:</p>
<ol>
  <li><strong>Recovering from a consumer bug:</strong> Suppose LabFlow's late-fee billing service shipped a formula bug for 6 hours. You fix the code, stop <em>only</em> <code>billing-group</code>, rewind its offsets back 6 hours, and restart it. Meanwhile, <code>email-group</code> and <code>analytics-group</code> never stop and never notice.</li>
  <li><strong>Backfilling a brand-new service:</strong> Six months after launch, your team adds a fraud monitor or search indexer. You deploy it with a new <code>group.id</code> and <code>auto.offset.reset=earliest</code>; it automatically backfills the entire retention window while the producer team does zero work.</li>
  <li><strong>Rebuilding derived state or testing against real traffic shapes:</strong> You can stand up a staging consumer group against a mirrored topic to verify a new aggregation logic before switching production over.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Stop target group only</span><span class="lz-d">Shut down all consumers belonging to <code>billing-group</code> (Kafka refuses offset resets on an active group). Other groups keep running untouched.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Verify idempotence &amp; side effects</span><span class="lz-d">Confirm the consumer uses a unique key (e.g., <code>eventId</code> upsert) and will NOT re-send real emails, SMS, or external payment charges.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Dry-run then reset offsets</span><span class="lz-d">Run <code>kafka-consumer-groups.sh --reset-offsets</code> with <code>--dry-run</code> first to inspect target offsets per partition, then switch to <code>--execute</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Restart &amp; watch lag drain</span><span class="lz-d">Bring the patched consumers back up and monitor <code>LAG</code> dropping cleanly back to zero.</span></div>
</div>

<h4>Demo 3 — Replaying after a bug (idempotent vs non-idempotent) AND the silent duplicate <code>group.id</code> failure</h4>
<p>Replay is powerful, and it bites hard if configured carelessly. Run Demo 3 (pure Node.js simulation) to watch two real failure modes with concrete counts: in <strong>Part A</strong>, 15 late-fee events (20,000 VND each, expected total = 300,000 VND) were processed while events #6–#15 hit a bug charging 10,000 VND; we rewind <em>only</em> billing to offset 0 while leaving <code>email-group</code> untouched, comparing a naive append-only consumer against an idempotent key-based consumer. In <strong>Part B</strong>, two completely separate services (<code>email</code> and <code>audit</code>) accidentally share the same <code>group.id</code> because a developer copy-pasted the config.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-0-1-mo-hinh/03-mo-phong-phat-lai-va-hong-cau-hinh.mjs</span>
<span class="tok-comment">// Part A: rewind ONLY billing groups to offset 0; leave email-group at [5,5,5]</span>
for (let p = 0; p &lt; NUM_PARTITIONS; p++) {
  setOff('billing-naive-group', p, 0);
  setOff('billing-idemp-group', p, 0);
}
<span class="tok-comment">// Non-idempotent consumer blindly appends again -&gt; double-charges!</span>
consumeGroup('billing-naive-group', [0, 1, 2], (rec) =&gt; {
  if (seenNaive.has(rec.eventId)) naiveDupOnReplay++;
  naiveLedger.push({ eventId: rec.eventId, charged: TRUE_FEE });
});
<span class="tok-comment">// Idempotent consumer upserts by unique eventId -&gt; exact corrected total</span>
consumeGroup('billing-idemp-group', [0, 1, 2], (rec) =&gt; {
  idempotentLedger.set(rec.eventId, TRUE_FEE);
});

<span class="tok-comment">// Part B: two independent services mistakenly share group.id="labflow-shared-group"</span>
const wrongEmail = consumeGroup('labflow-shared-group', [0, 1], () =&gt; {});
const wrongAudit = consumeGroup('labflow-shared-group', [2], () =&gt; {});</code></pre>
<p>Run it from the workspace root:</p>
<pre><code class="language-bash">node chay/kafka-0-1-mo-hinh/03-mo-phong-phat-lai-va-hong-cau-hinh.mjs</code></pre>
<p>Real execution output (measured on the authoring machine — macOS arm64, Node v26.8.1; counts are deterministic):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3A: Phát lại (Replay) 15 sự kiện phí phạt (đúng chuẩn = 300000đ) ===
Trước khi vá bug (sự kiện #6..#15 tính nhầm 10000đ):
  - email-group: đã gửi=15 email | committed offsets=[5,5,5]
  - billing (không idempotent): tổng=200000đ (thiếu 100000đ)
  - billing (có idempotent):    tổng=200000đ (thiếu 100000đ)

Sau khi tua offset nhóm billing về [0,0,0] và phát lại với công thức đúng (20000đ):
  - email-group: gửi thêm=0 (tổng vẫn=15 — hoàn toàn không bị ảnh hưởng!)
  - billing (KHÔNG idempotent): tổng=500000đ | lệch=+200000đ | bản ghi bị cộng trùng=15
  - billing (CÓ idempotent):    tổng=300000đ | lệch=0đ | số bản ghi duy nhất=15/15

=== Demo 3B: Hỏng cấu hình — Hai dịch vụ đặt TRÙNG group.id ===
  - Đúng (2 group.id riêng):  svc-email-prod=15/15 | svc-audit-prod=15/15 | mất=0
  - Sai  (chung group.id):    email nhận P0,P1=10/15 (mất 5) | audit nhận P2=5/15 (mất 10) — 0 dòng lỗi!</div>
<p>Stare at both results: in Demo 3A, <code>email-group</code> sent <code>0</code> extra emails when billing replayed, yet the non-idempotent billing consumer re-charged all <code>15</code> records and ended up <code>+200000</code> VND overcharged (<code>500000</code> instead of <code>300000</code>), while the idempotent consumer converged to the exact <code>300000</code> VND (we build PostgreSQL-backed idempotent consumers in <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>). In Demo 3B, sharing one <code>group.id</code> silently split the 3 partitions between two unrelated services — <code>email</code> missed <code>5/15</code> events and <code>audit</code> missed <code>10/15</code> events with <strong>zero error logs</strong>.</p>

<h4>Real Kafka CLI and Node.js / Spring Boot client code</h4>
<p>On a real Kafka 4.4.0 cluster (which you will stand up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>), rewinding a stopped consumer group's offset uses <code>kafka-consumer-groups.sh --reset-offsets</code>. For <code>--to-datetime</code>, Kafka expects format <code>YYYY-MM-DDTHH:mm:SS.sss</code> (you can also specify an explicit timezone offset such as <code>+07:00</code> or <code>Z</code> depending on your CLI environment, and you should <strong>always verify the resolved timezone and target offsets with <code>--dry-run</code> first</strong> before executing). When you do not need a wall-clock timestamp, two simpler alternatives are <code>--to-earliest</code> (rewind to the earliest retained offset) and <code>--shift-by -N</code> (step backward by <code>N</code> records per partition). <em>(Not executed in this lesson — requires a running Kafka broker from Lesson 0.2; equivalent behavior ran in Demo 3 above.)</em></p>
<pre><code class="language-bash"><span class="tok-comment"># Step 1: preview resetting billing-group offsets to a timestamp (format YYYY-MM-DDTHH:mm:SS.sss; verify timezone via --dry-run)</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 &#92;
  --group billing-group &#92;
  --topic labflow.equipment.events &#92;
  --reset-offsets --to-datetime 2026-12-07T01:00:00.000 &#92;
  --dry-run

<span class="tok-comment"># Step 2: once verified (and billing-group consumers are stopped), apply it</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 &#92;
  --group billing-group &#92;
  --topic labflow.equipment.events &#92;
  --reset-offsets --to-datetime 2026-12-07T01:00:00.000 &#92;
  --execute

<span class="tok-comment"># Alternatives: rewind to earliest retained offset, or step back 50 records per partition</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 --group billing-group --topic labflow.equipment.events --reset-offsets --to-earliest --dry-run
kafka-consumer-groups.sh --bootstrap-server localhost:9092 --group billing-group --topic labflow.equipment.events --reset-offsets --shift-by -50 --dry-run</code></pre>
<p>Illustrative format of the preview table printed by <code>--dry-run</code> on a real broker (illustrative example showing the 4 columns to inspect before <code>--execute</code>; not live output from a broker):</p>
<pre><code class="language-text">GROUP                          TOPIC                          PARTITION  NEW-OFFSET
billing-group                  labflow.equipment.events       0          120
billing-group                  labflow.equipment.events       1          115
billing-group                  labflow.equipment.events       2          118</code></pre>
<p>And here is how two completely independent services subscribe to the exact same topic in <strong>Node.js (KafkaJS)</strong> and <strong>Java (Spring for Apache Kafka)</strong> simply by choosing distinct <code>groupId</code> values (note: always check KafkaJS maintenance activity on GitHub/npm before picking it for new production workloads, or consider Confluent's <code>@confluentinc/kafka-javascript</code> wrapper around <code>librdkafka</code>; we build full Node.js and Spring Boot apps in <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>). <em>(Not executed in this lesson — requires a running Kafka broker from Lesson 0.2; equivalent behavior ran in Demo 1 and Demo 3 above.)</em></p>
<pre><code class="language-javascript"><span class="tok-comment">// Node.js (KafkaJS) — two distinct groupId values =&gt; durable Pub/Sub on the same topic</span>
import { Kafka } from 'kafkajs';
const kafka = new Kafka({ clientId: 'labflow-services', brokers: ['localhost:9092'] });

const emailConsumer = kafka.consumer({ groupId: 'labflow-prod-email-group' });
const auditConsumer = kafka.consumer({ groupId: 'labflow-prod-audit-group' });

await emailConsumer.connect();
await auditConsumer.connect();
await emailConsumer.subscribe({ topic: 'labflow.equipment.events', fromBeginning: false });
await auditConsumer.subscribe({ topic: 'labflow.equipment.events', fromBeginning: true }); <span class="tok-comment">// backfill</span>

await emailConsumer.run({
  eachMessage: async ({ partition, message }) =&gt; {
    console.log('email', partition, message.offset, message.value?.toString());
  },
});</code></pre>
<pre><code class="language-java"><span class="tok-comment">// Java (Spring for Apache Kafka) — two independent @KafkaListener methods with separate groupId</span>
@Service
public class EquipmentListeners {

  @KafkaListener(topics = "labflow.equipment.events", groupId = "labflow-prod-email-group")
  public void sendEmail(String payload) {
    <span class="tok-comment">// Receives 100% of events independently of audit-group</span>
  }

  @KafkaListener(topics = "labflow.equipment.events", groupId = "labflow-prod-audit-group")
  public void writeAuditLog(String payload) {
    <span class="tok-comment">// Tracks its own offsets; rewinding audit-group never touches email-group</span>
  }
}</code></pre>

<h3>4. Pitfalls, "what if" questions, verified incidents, and the attacker's angle</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Copy-pasting a consumer service and forgetting to change <code>group.id</code>.</strong> Unlike a Work Queue where two services accidentally sharing one queue is usually noticed quickly in code review, two Kafka services sharing <code>group.id</code> connect cleanly, log zero errors, and quietly steal partitions from each other (as Demo 3B measured: 10/15 vs 5/15). Always name groups <code>&lt;domain&gt;-&lt;env&gt;-&lt;service&gt;</code> and enforce group-prefix ACLs in production.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Replaying a topic into a consumer with external side effects (emails, webhooks, payment gateways).</strong> Rewinding offsets only rolls back Kafka's bookmark; it cannot un-send an email or un-charge a card. Always verify idempotency keys (Lesson 4.2) and sandbox external side effects before replaying.</p></div>

<h4>What if…? Three practical edge cases</h4>
<ul>
  <li><strong>What if a new service joins on day 10, while the topic relies on the 7-day retention default (broker <code>log.retention.hours=168</code>, unless overridden at the topic level by <code>retention.ms</code>)?</strong> Kafka deletes expired data <em>by closed log segment</em>, not record-by-record, and never deletes the active segment currently being written — so records older than 7 days can still remain on disk. Expect to read roughly days 4–10, with the exact cutoff depending on segment boundaries (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>); never rely on hour-exact retention cutoffs. If you need longer history, override topic-level <code>retention.ms</code>, use log compaction for latest-state snapshots, or bootstrap initial state from the source database.</li>
  <li><strong>What if 1 of 5 consumer groups freezes for hours — do the other 4 groups slow down?</strong> Logically, no: each group has an independent offset. Physically on the broker, however, when a badly lagging group wakes up and reads hours-old data that has already fallen out of the OS page cache, those cold disk reads can compete for disk I/O with live traffic (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
  <li><strong>What if LabFlow needs to send a reminder exactly 24 hours after booking?</strong> Kafka reads partitions sequentially; it has no per-message delay index. Keep scheduled/delayed tasks in a Work Queue (BullMQ / PostgreSQL) and use Kafka for the event stream itself.</li>
</ul>

<h4>Verified production incidents &amp; a real lesson from <code>cuongthai.com</code></h4>
<ul>
  <li><strong>Cloudflare (July 19, 2022) — <em>Using Apache Kafka to process 1 trillion inter-service messages</em>:</strong> Running Kafka in production since 2014 across 14 clusters and ~330 nodes, Cloudflare's internal "Messagebus" lets many independent consumer services read the same streams — and they enforce one strict Protobuf message type per topic so one team's schema change never breaks ten other consumer groups.</li>
  <li><strong>Cloudflare (January 24, 2023) — <em>Intelligent, automatic restarts for unhealthy Kafka consumers</em>:</strong> For Kafka consumer applications running on Kubernetes, Cloudflare found that traditional liveness probes checking only whether the process was still connected to the broker falsely reported stuck consumers as "healthy". They switched to offset/lag-based checks (verifying whether the committed offset is actually advancing) so Kubernetes automatically restarts stalled consumers.</li>
  <li><strong>A common real-world incident:</strong> Running local tests with production credentials pushed test files onto the production R2 bucket and triggered real automated report emails that bounced against fake addresses — fixed by mandatory storage and email sandboxes outside production. The direct lesson for Kafka replay: before replaying production events into any dev/staging consumer (or rewinding a production group), wrap email, payment, and storage integrations in a strict sandbox or idempotency guard so replay can never fire real external side effects twice.</li>
</ul>

<div class="callout danger">
  <p><strong>Attacker's angle — Silent bulk data exfiltration via a rogue <code>group.id</code>:</strong> In a classic Work Queue, acknowledged messages vanish from the broker. In Kafka, <strong>7+ days of business events stay sitting on disk</strong>. On a cluster without authentication and authorization (<strong>SASL + ACL</strong> — <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), any compromised pod or insider who can reach port <code>9092</code> only needs to connect with a brand-new <code>group.id</code> (e.g., <code>shadow-copy-01</code>) and <code>auto.offset.reset=earliest</code> to silently copy an entire week of orders or personal data — <em>without moving any legitimate service's offset or triggering a single application error</em>. In a second hypothetical scenario, an attacker who gains admin CLI access could run <code>--reset-offsets --to-earliest</code> on a promotion or email group to trigger a replay flood.</p>
  <p><strong>How to defend:</strong> Enable <strong>TLS</strong> encryption in transit, authenticate every client with <strong>SASL</strong>, enforce least-privilege <strong>ACLs</strong> restricting each service to only its own topics and <code>group.id</code> prefix, avoid putting unnecessary raw PII in event payloads, and audit/lock administrative offset-reset permissions.</p>
</div>

<h3>How companies do this in practice</h3>
<ul>
  <li><strong>Strict <code>group.id</code> naming &amp; ownership:</strong> Every consumer group follows a convention like <code>&lt;product&gt;-&lt;env&gt;-&lt;service&gt;</code> and has a documented owner in the service catalog — eliminating accidental group collisions like Demo 3B.</li>
  <li><strong>Polyglot messaging (right tool per job):</strong> Production backends routinely run <strong>both</strong> Kafka (multi-service event backbone and analytics/CDC) <strong>and</strong> BullMQ / RabbitMQ / AWS SQS (delayed reminders, PDF/video jobs, per-job cancellation) side by side instead of forcing one model onto everything.</li>
  <li><strong>Runbook + <code>--dry-run</code> for every replay:</strong> Production offset resets require a peer-reviewed runbook: stop consumers, verify idempotency and external side-effect flags, inspect <code>--dry-run</code> output per partition, then execute and watch lag return to zero.</li>
  <li><strong>GitOps topic config &amp; <code>auto.create.topics.enable=false</code>:</strong> Topics, partition counts, and <code>retention.ms</code> are declared in Terraform/GitOps — never auto-created by a typo in application code with the broker's 1-partition default.</li>
  <li><strong>Event contracts &amp; per-group lag alerts:</strong> Teams publishing a topic document its schema (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>) so new consumer groups can onboard independently, and each group owns its own consumer-lag alert (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "What is the core difference between Apache Kafka and RabbitMQ or BullMQ?"</strong><br>
  <em>Model answer:</em> BullMQ and classic RabbitMQ are work queues where the broker tracks per-message ACK state and removes/completes jobs once processed; Kafka is a partitioned append-only log on disk where reading never deletes records, allowing multiple independent consumer groups to read at different speeds and replay past offsets.<br>
  <em>Follow-up "why":</em> "If two services both need an order event, how does RabbitMQ handle that differently from Kafka?" (RabbitMQ routes via a fanout/topic exchange into two separate queues created beforehand; Kafka keeps one topic and lets any number of groups read independently, even groups added later.)<br>
  <em>Common mistake:</em> Saying "Kafka is just a faster queue" without mentioning log retention, offsets, or replayability.</li>
  <li><strong>Fresher / Junior — "How can one Kafka topic act as both a Work Queue and Pub/Sub at the same time?"</strong><br>
  <em>Model answer:</em> Through consumer groups: consumers sharing the same <code>group.id</code> split the topic's partitions so when the group is stable each record is delivered to one consumer in the group at a time (Work Queue — though redelivery on rebalance/crash still requires idempotence), while consumers with different <code>group.id</code> values each receive the full stream via independent committed offsets (durable Pub/Sub). Ordering is guaranteed only within a partition, and consumers exceeding the partition count sit idle.<br>
  <em>Follow-up "why":</em> "What happens if two unrelated microservices accidentally use the same <code>group.id</code>?" (They form one group, split partitions, and each service silently misses part of the events with no error.)<br>
  <em>Common mistake:</em> Thinking two consumers inside the same group receive duplicate copies of every record, or claiming a consumer group gives automatic exactly-once processing.</li>
  <li><strong>1–2 years experience — "A billing consumer had a bug for 4 hours. How do you safely replay those events in Kafka without affecting other services?"</strong><br>
  <em>Model answer:</em> Stop only the billing consumer group, confirm the handler is idempotent (e.g., keyed upsert by <code>eventId</code>) and will not re-fire external side effects, preview with <code>kafka-consumer-groups.sh --reset-offsets --to-datetime ... --dry-run</code> (checking the timezone and <code>NEW-OFFSET</code> per partition), apply with <code>--execute</code>, restart the patched billing consumers, and watch lag drain — other groups keep their own offsets untouched.<br>
  <em>Follow-up "why":</em> "What if the bug went unnoticed for 9 days while topic retention is 7 days?" (Days 1–2 are likely already cleaned up once their closed segments expire — exact cutoff depends on segment boundaries; recover missing history from an archive/warehouse/source DB rather than relying on Kafka alone.)<br>
  <em>Common mistake:</em> Rewinding offsets on a non-idempotent consumer or forgetting to stop the group first.</li>
  <li><strong>3+ years experience — "Why did Kafka choose a consumer-pull model instead of broker-push like RabbitMQ, and what is the trade-off?"</strong><br>
  <em>Model answer:</em> Pull lets every consumer group control its own pace (natural backpressure without the broker tracking slow receivers), makes large batch fetching easy for high throughput, and keeps the broker stateless regarding consumer speed. The trade-off is potential empty polling when no new records exist (mitigated by long polling on fetch requests) and heavier client-side responsibility for poll loops, heartbeats, and offset commits. Separately, production operations must monitor whether committed offsets actually advance — for example, Cloudflare's 2023 post showed that a stuck consumer still connected to the broker passes a naive liveness probe until you check committed offset progress.<br>
  <em>Follow-up "why":</em> "How does RabbitMQ prevent a fast push broker from overwhelming a slow consumer?" (By bounding unacknowledged in-flight messages via channel <code>prefetch</code>.)<br>
  <em>Common mistake:</em> Claiming pull is universally superior to push without mentioning latency/empty-poll trade-offs or per-message routing strengths of push brokers.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run Demo 1 with a slower warehouse group and a later ML join: <code>TOTAL_EVENTS=24 SLOW_RATE=1 LATE_JOIN_AT=18 node chay/kafka-0-1-mo-hinh/01-mo-phong-mot-log-hai-vai-tro.mjs</code>. Record the new peak lag of <code>warehouse-sync-group</code> and the initial lag of <code>ml-anomaly-group</code>.</li>
    <li><strong>If you have Docker (or a local Redis on port 6379):</strong> start Redis with <code>docker run --rm -p 127.0.0.1:6379:6379 redis:8.2</code>, run Demo 2 with <code>REDIS_URL=redis://127.0.0.1:6379 node chay/kafka-0-1-mo-hinh/02-so-sanh-redis-streams-that.mjs</code>, and then re-run with <code>REDIS_URL=redis://127.0.0.1:6379 STREAM_MAXLEN=30 node chay/kafka-0-1-mo-hinh/02-so-sanh-redis-streams-that.mjs</code> to see <code>audit-group</code> read <code>30/30</code>. <em>(If you do not have Redis/Docker yet, read the measured output in Demo 2 and come back to run this in <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a>.)</em></li>
    <li>Run Demo 3 (<code>node chay/kafka-0-1-mo-hinh/03-mo-phong-phat-lai-va-hong-cau-hinh.mjs</code>) and explain in 2 sentences why <code>billing-naive-group</code> overcharged by <code>+200000</code> instead of <code>+100000</code>.</li>
    <li><strong>LabFlow Milestone 0 prep:</strong> List 4 real features in your LabFlow project (e.g., lab booking events, sending a 24-hour pre-lab reminder email, live "typing…" indicator in AI chat, syncing bookings to analytics + audit) and assign each one to <strong>Work Queue</strong>, <strong>Pub/Sub</strong>, or <strong>Kafka Log</strong> with a one-line justification — you will reuse this table in <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a>.</li>
  </ol>
  <p><strong>Done when:</strong> You have observed <code>ml-anomaly-group</code> recover <code>24/24</code> with initial lag <code>18</code> in step 1, verified <code>30/30</code> with <code>STREAM_MAXLEN=30</code> in step 2 (or reviewed the Demo 2 output if Redis/Docker is not installed yet), explained the <code>500000</code> vs <code>300000</code> math in step 3, and written your 4-row LabFlow model mapping.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Work Queue (Competing Consumers)</span><span class="v">A queue where workers compete for tasks and each acknowledged task is processed once and removed from active work.</span></div>
  <div class="kv"><span class="k">Pub/Sub (Fire-and-Forget)</span><span class="v">A live broadcast channel where only currently connected subscribers receive a message; offline listeners lose it permanently.</span></div>
  <div class="kv"><span class="k">Append-Only Log</span><span class="v">An immutable ordered sequence where new records are only added at the end and reading never deletes them.</span></div>
  <div class="kv"><span class="k">Consumer Group (<code>group.id</code>)</span><span class="v">A named team of consumers sharing a topic's partitions (Queue inside the group; durable Pub/Sub across distinct groups).</span></div>
  <div class="kv"><span class="k">Committed Offset</span><span class="v">The bookmark saved per <code>(group.id, topic, partition)</code> indicating the <em>next</em> offset that group will read.</span></div>
  <div class="kv"><span class="k">Replayability</span><span class="v">Rewinding a consumer group's committed offset to an earlier offset or timestamp to reprocess retained events.</span></div>
  <div class="kv"><span class="k">Push vs Pull Delivery</span><span class="v">Broker pushes messages to consumers (RabbitMQ with <code>prefetch</code>) vs consumers pull batches at their own pace (Kafka <code>poll()</code>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Kafka is an append-only partitioned log on disk — reading never deletes records; retention (broker default <code>log.retention.hours=168</code>, overridable per topic with <code>retention.ms</code>) deletes expired data by closed segment rather than record-by-record.</li>
  <li>One topic simultaneously acts as a <strong>Work Queue</strong> (multiple workers inside the same <code>group.id</code> splitting partitions — ordering holds per partition, extra consumers beyond partition count sit idle, and at-least-once redelivery still needs idempotence; Kafka 4.2+ also offers <em>share groups</em>, where several consumers can share one partition and acknowledge record by record, at the cost of ordering) and <strong>durable Pub/Sub</strong> (multiple distinct <code>group.id</code> values reading 100% independently).</li>
  <li>BullMQ and classic RabbitMQ queues excel at job-level lifecycle (delays, priorities, cancellation, AMQP routing; RabbitMQ 3.9+ Streams is a separate log mode outside this lesson); Kafka excels at high-throughput multi-team fan-out and replayable history.</li>
  <li>Redis Streams supports consumer groups in RAM (with configurable <code>MAXLEN</code>, <code>XTRIM MINID</code>, and <code>AOF</code>/<code>RDB</code>), so tight RAM caps evict older events before a slow or late-joining group reads them — whereas Kafka bounds retention by time or cheaper disk storage.</li>
  <li>Replaying events only touches the target group's offset, but consumers <strong>must</strong> be idempotent and guard external side effects (emails, charges) before rewinding.</li>
  <li>Two silent production hazards to prevent from day one: two distinct services accidentally sharing a <code>group.id</code>, and unauthenticated clusters letting a rogue <code>group.id</code> copy days of retained data.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Core architecture, consumer groups, offset management, and full Kafka 4.x broker/client configuration reference.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Confluent — Introduction to Apache Kafka</span><span class="lc-sub">Clear architectural walkthrough of event streaming, topics, partitions, and how Kafka unifies queuing and publish–subscribe.</span></span>
</a>
<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">RabbitMQ Official Documentation</span><span class="lc-sub">Reference for AMQP exchanges, bindings, queues, prefetch, and acknowledgments to contrast directly with Kafka's pull log.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">🔴</span>
  <span class="lc-body"><span class="lc-title">Redis Streams Documentation</span><span class="lc-sub">Official guide to <code>XADD</code>, <code>MAXLEN</code> trimming, and consumer groups (<code>XREADGROUP</code>) demonstrated in Demo 2.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, automatic restarts for unhealthy Kafka consumers (2023)</span><span class="lc-sub">Real-world production lesson on detecting stuck Kafka consumers on Kubernetes by checking committed offset/lag progress rather than only broker connectivity.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · Các mô hình nhắn tin</span>
<h2>Một cuốn sổ chỉ ghi thêm, hai vai trò giao tin, cộng thêm tua ngược thời gian: Kafka khác hàng đợi và pub/sub cổ điển ở đâu</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Bắt đầu tại đây (2/2)</a>, bạn đã thấy vì sao Apache Kafka ra đời và khi nào một dự án thật sự cần nó. Trước khi dựng cụm KRaft chạy thật trên máy ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>, bạn cần nắm chắc một bức tranh lõi duy nhất: <strong>cách nhật ký chỉ ghi thêm của Kafka thống nhất cả Hàng đợi (Queue) lẫn Phát–Nghe (Pub/Sub) nhờ Consumer Group, nó khác BullMQ, RabbitMQ và Redis Streams ở cấu trúc bên trong ra sao, và vì sao khả năng đọc lại (replay) thay đổi cách đội kỹ thuật cứu lỗi</strong>. Học xong bài này, bạn sẽ tự tay kiểm chứng mọi điều bằng hai mô phỏng mô hình Kafka thuần Node.js và một thí nghiệm chạy thật trên Redis 8.2.2.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Queues &amp; Background Jobs 0.1 — Producer, hàng đợi, consumer: mô hình</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 — Pub/Sub: bắn rồi quên</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 — Stream: cuốn nhật ký biết nhớ</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3 — Hàng đợi, nhật ký và pub/sub</a>: bạn đã biết nguyên lý tách thời gian, đệm tải của hàng đợi việc, cái giá mất tin của Pub/Sub và cách định cỡ ở mức thiết kế. Bài này KHÔNG giảng lại phần nền hay các ví dụ đó — mà soi thẳng ba mô hình <strong>từ góc bên trong Apache Kafka</strong>: cách <code>group.id</code> biến cùng một topic thành Queue hoặc Pub/Sub, cơ chế đẩy (push) vs kéo (pull) so với BullMQ/RabbitMQ, và cách phát lại từ offset cũ an toàn.</p></div>

<h3>1. Cách Kafka thống nhất Hàng đợi (Work Queue) và Pub/Sub chỉ bằng một cuốn sổ và Consumer Group</h3>
<p>Các công cụ nhắn tin truyền thống thường buộc bạn chọn trước một trong hai thế giới. <strong>Work Queue</strong> (hàng đợi công việc, như BullMQ hay hàng đợi kinh điển của RabbitMQ) giống máy bấm số thứ tự ở quầy giao dịch: giao dịch viên gọi tới phiếu số 42, xử lý xong rồi xé bỏ (xác nhận hoàn tất — <code>ACK</code>); không ai thứ hai xử lý trùng phiếu 42, và một phòng ban khác bước vào sau đó một tiếng cũng không còn tờ giấy số 42 để đọc lại. <strong>Pub/Sub</strong> cổ điển (phát–nghe trực tiếp, như <code>PUBLISH/SUBSCRIBE</code> của Redis) giống buổi phát trực tiếp (livestream): ai đang mở máy đúng mili-giây đó thì nghe được, còn dịch vụ nào vừa khởi động lại mất ba giây thì lỡ hẳn đoạn đó mãi mãi.</p>
<p>Apache Kafka chọn một cấu trúc dữ liệu gốc khác: <strong>cuốn sổ giao ca chỉ được viết thêm</strong>, không bao giờ tẩy xoá dòng cũ khi có người đọc. Mỗi <strong>topic</strong> (cuốn sổ theo chủ đề, ví dụ <code>labflow.equipment.events</code>) được tách thành nhiều quyển nhỏ đánh số gọi là <strong>partition</strong> (phân mảnh để nhiều người ghi/đọc song song), và mỗi dòng trong một partition nhận một số thứ tự dòng vĩnh viễn gọi là <strong>offset</strong> (vị trí dòng) bắt đầu từ <code>0</code> (sẽ mổ xẻ bên trong broker ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a>). Chiếc chìa khoá giúp <em>cùng một cuốn sổ</em> vừa đóng vai Work Queue vừa đóng vai Pub/Sub bền bỉ — thậm chí làm cả hai <strong>cùng một lúc</strong> — là <strong>Consumer Group</strong> (nhóm tiêu thụ — một tổ đọc sổ nhận diện bằng tên <code>group.id</code>, học sâu ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>):</p>
<ul>
  <li><strong>Chế độ Hàng đợi (mở rộng ngang một dịch vụ):</strong> Xếp 3 tiến trình worker vào <em>cùng một</em> nhóm (ví dụ <code>inventory-group</code>). Khi nhóm ổn định, Kafka giao mỗi partition cho tối đa <strong>một</strong> consumer trong nhóm tại một thời điểm, nên mỗi bản ghi chỉ giao cho một consumer — hành xử giống mô hình tranh việc (Competing Consumers) của Work Queue. Tuy nhiên mặc định của Kafka vẫn là <em>at-least-once</em> (ít nhất một lần): sau rebalance (chia lại partition) hoặc consumer crash trước khi commit offset, bản ghi có thể bị giao lại ⇒ consumer trong nhóm vẫn cần idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>). Hai luật lõi cần nhớ ngay (phỏng vấn viên rất hay hỏi nối tiếp sau câu "queue vs pub/sub"): (a) <strong>thứ tự chỉ được đảm bảo TRONG một partition, không đảm bảo trên toàn topic</strong>, và (b) <strong>nếu số consumer trong nhóm vượt quá số partition thì các consumer thừa sẽ ngồi chơi</strong> (↪ <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>).</li>
  <li><strong>Chế độ Pub/Sub bền bỉ (phát cho nhiều dịch vụ độc lập):</strong> Cấp cho mỗi dịch vụ đích một <code>group.id</code> <em>riêng</em> (ví dụ <code>email-group</code>, <code>warehouse-sync-group</code> và <code>ml-anomaly-group</code>). Mỗi nhóm có chiếc kẹp đánh dấu dòng riêng gọi là <strong>committed offset</strong> (mốc offset kế tiếp sẽ đọc, lưu trong topic nội bộ <code>__consumer_offsets</code> từ Kafka 0.9), nên mọi dịch vụ đều tự đọc trọn 100% luồng sự kiện theo đúng tốc độ riêng của mình.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">LOG</span><div class="lz-nbody"><div class="lz-ntitle">Một topic duy nhất: labflow.equipment.events (P0, P1, P2)</div><div class="lz-nsub">Producer ghi sự kiện đúng một lần. Đọc KHÔNG bao giờ xoá dữ liệu — bản ghi nằm trên đĩa cho tới khi các segment đã đóng hết hạn lưu trữ (mặc định broker: <code>log.retention.hours=168</code>, tức 7 ngày; có thể ghi đè theo từng topic bằng <code>retention.ms</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">Q</span><div class="lz-nbody"><div class="lz-ntitle">Trong CÙNG một nhóm (inventory-group: 3 worker) ⇒ Hành xử như Work Queue</div><div class="lz-nsub">Worker 1 giữ P0, Worker 2 giữ P1, Worker 3 giữ P2. Khi nhóm ổn định, mỗi bản ghi giao cho 1 consumer tại một thời điểm (rebalance/crash vẫn có thể giao lại ⇒ cần idempotent); thêm worker thứ 4 sẽ ngồi chơi, và thứ tự chỉ đảm bảo trong từng partition.</div></div></div>
  <div class="lz-node"><span class="lz-badge">PS</span><div class="lz-nbody"><div class="lz-ntitle">Giữa NHIỀU nhóm riêng (email-group, warehouse-sync-group) ⇒ Hành xử như Pub/Sub bền</div><div class="lz-nsub">Mỗi nhóm giữ một kẹp đánh dấu committed offset riêng theo từng partition. Nhóm đồng bộ kho chậm chỉ tăng độ trễ tồn đọng (lag) của riêng nó, không làm chậm nhóm gửi email.</div></div></div>
  <div class="lz-node"><span class="lz-badge">↺</span><div class="lz-nbody"><div class="lz-ntitle">Nhóm mới cắm muộn (ml-anomaly-group đặt auto.offset.reset=earliest) ⇒ Tua ngược lịch sử</div><div class="lz-nsub">Một dịch vụ mới toanh cắm vào sau nhiều giờ vẫn bắt đầu từ offset 0 và đọc lại toàn bộ lịch sử còn lưu mà không cần sửa một dòng code nào ở bên Producer.</div></div></div>
</div>

<h4>Demo 1 — Xem tận mắt một cuốn sổ mô phỏng Kafka làm đồng thời Work Queue và 3 nhóm Pub/Sub độc lập</h4>
<p>Chạy script mô phỏng thuần Node.js bên dưới (Node 22+, không cần cài gói ngoài). Script đẩy 18 sự kiện mượn/trả thiết bị của dự án xuyên suốt <strong>LabFlow</strong> lên 3 partition. Quan sát bốn diễn biến xảy ra đồng thời trên cùng một topic: <code>inventory-group</code> chia 3 partition cho 3 worker (vai Work Queue), <code>email-group</code> đọc tức thì, <code>warehouse-sync-group</code> đọc chậm (tối đa 2 bản ghi/partition mỗi nhịp), còn <code>ml-anomaly-group</code> <em>chỉ mới bật lên sau khi sự kiện #12 đã phát xong</em> nhưng vẫn đọc đủ cả 18/18 sự kiện.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-0-1-mo-hinh/01-mo-phong-mot-log-hai-vai-tro.mjs</span>
<span class="tok-comment">// Hàm băm minh hoạ đơn giản — client Java và KafkaJS 2.x thật dùng murmur2 (Bài 2.2)</span>
function demoPartition(key, count) {
  let h = 0;
  for (let i = 0; i &lt; key.length; i++) h = (h * 31 + key.charCodeAt(i)) &gt;&gt;&gt; 0;
  return h % count;
}

class MiniKafkaTopic {
  constructor(name, numPartitions) {
    this.name = name;
    this.partitions = Array.from({ length: numPartitions }, () =&gt; []);
    this.committedOffsets = new Map(); <span class="tok-comment">// khoá: "groupId:partition" -&gt; offset KẾ TIẾP sẽ đọc</span>
  }
  poll(groupId, assignedPartitions, maxPerPartition = Infinity) {
    const batch = [];
    for (const p of assignedPartitions) {
      let cur = this.committedOffsets.get(&#96;&#36;{groupId}:&#36;{p}&#96;) ?? 0;
      let taken = 0;
      while (cur &lt; this.partitions[p].length &amp;&amp; taken &lt; maxPerPartition) {
        batch.push(this.partitions[p][cur]);
        cur++;
        taken++;
      }
      this.committedOffsets.set(&#96;&#36;{groupId}:&#36;{p}&#96;, cur);
    }
    return batch;
  }
}</code></pre>
<p>Chạy từ thư mục làm việc:</p>
<pre><code class="language-bash">node chay/kafka-0-1-mo-hinh/01-mo-phong-mot-log-hai-vai-tro.mjs</code></pre>
<p>Output chạy thật (đo trên máy soạn — macOS arm64, Node v26.8.1; số đếm là tất định trên mọi máy):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Một log Kafka làm cả Work Queue lẫn Pub/Sub (18 sự kiện, 3 partition) ===
Phân bố trên topic "labflow.equipment.events": P0=9, P1=6, P2=3 (tổng=18)

[A] Chế độ Work Queue — 1 nhóm "inventory-group" (3 consumer chia nhau 3 partition):
  - inv-worker-1 (giữ P0) -&gt; đã xử lý=9
  - inv-worker-2 (giữ P1) -&gt; đã xử lý=6
  - inv-worker-3 (giữ P2) -&gt; đã xử lý=3
  =&gt; Tổng xử lý nhóm=18/18 | trùng lặp=0 (mô phỏng ổn định, không rebalance/crash) | lag còn lại=0

[B] Chế độ Pub/Sub bền — 3 nhóm độc lập cùng đọc trọn topic theo tốc độ riêng:
  - email-group            (nhanh)               -&gt; đã xử lý=18/18 | lag đỉnh=0 | lag cuối=0
  - warehouse-sync-group   (chậm, 2/part/nhịp) -&gt; đã xử lý=18/18 | lag đỉnh=3 | bù thêm 2 nhịp | lag cuối=0
  - ml-anomaly-group       (cắm sau #12, earliest) -&gt; đã xử lý=18/18 | lag lúc mới vào=12 | lag cuối=0

Kiểm chứng log không bị xoá sau khi 4 nhóm đọc xong: tổng bản ghi còn nguyên trên topic = 18/18</div>
<p>Hãy nhìn dòng kết luận cuối cùng trước: sau khi <strong>bốn</strong> consumer group khác nhau đọc xong (tổng cộng 72 lượt giao bản ghi trên khắp các nhóm), toàn bộ <code>18/18</code> bản ghi vẫn nằm nguyên vẹn trên topic. Đồng thời chú ý ba chi tiết rất thực tế hiện ngay trong con số: (1) dòng <code>trùng lặp=0</code> ở <code>inventory-group</code> chỉ đúng trong kịch bản mô phỏng ổn định không có rebalance hay crash trước khi commit — còn trên Kafka thật mặc định là at-least-once nên consumer vẫn cần idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>); (2) hàm băm minh hoạ đã phân 6 mã thiết bị hơi lệch giữa các partition (<code>P0=9, P1=6, P2=3</code>) — bạn tuyệt đối không suy từ hàm băm mô phỏng rằng khoá X sẽ rơi vào partition Y trên Kafka thật vì client Java và KafkaJS 2.x dùng thuật toán <code>murmur2</code> (sẽ học kỹ về chia khoá và partition nóng ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>); (3) khi <code>warehouse-sync-group</code> đọc chậm tạo <code>lag đỉnh=3</code> và cần thêm 2 nhịp đọc bù, <code>email-group</code> vẫn giữ <code>lag=0</code> xuyên suốt không bị kéo chậm một chút nào.</p>

<h3>2. So với BullMQ, RabbitMQ và Redis Streams — đẩy (push) hay kéo (pull), xoá hay giữ</h3>
<p>Người mới học rất hay hỏi: "Nếu Kafka làm được cả Queue lẫn Pub/Sub, sao công ty vẫn dùng RabbitMQ, BullMQ và Redis Streams làm gì?" Câu trả lời nằm ở triết lý đánh đổi kinh điển: <strong>Broker thông minh / Consumer đơn giản</strong> (Smart Broker, Dumb Consumer) đối đầu <strong>Broker đơn giản / Consumer thông minh</strong> (Dumb Broker, Smart Consumer).</p>
<ul>
  <li><strong>RabbitMQ (AMQP 0-9-1 — Broker thông minh, cơ chế Đẩy / Push):</strong> Bên gửi phát tin tới một <strong>exchange</strong> (bộ định tuyến kiểu <code>direct</code>, <code>topic</code>, <code>fanout</code>, <code>headers</code>), broker tự đánh giá luật <strong>binding</strong> để chia bản sao vào từng <strong>queue</strong>. Broker chủ động <strong>đẩy (push)</strong> tin xuống consumer (khống chế bằng <code>prefetch</code> — số tin chưa ACK tối đa mỗi consumer giữ), theo dõi trạng thái xác nhận của <em>từng tin một</em> rồi xoá tin khỏi hàng sau khi ACK (xem chi tiết ở <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 — Hàng đợi tin nhắn với RabbitMQ</a>). Cần định tuyến phức tạp theo tiêu đề, hàng đợi ưu tiên hay trả lời từng tin? RabbitMQ làm rất gọn. Cần tuần sau cắm thêm dịch vụ thứ 4 đọc lại tin hôm qua? Hàng đợi kinh điển đã xoá sạch tin sau ACK rồi. <em>(Lưu ý: từ RabbitMQ 3.9+ có thêm <strong>RabbitMQ Streams</strong> là chế độ nhật ký chỉ ghi thêm, đọc lại được, nằm ngoài phạm vi bài này.)</em></li>
  <li><strong>BullMQ (Hàng đợi việc trên Redis — Chuyên gia vòng đời từng job):</strong> BullMQ lưu từng job thành các cấu trúc khoá Redis (hash, list, sorted set). Thế mạnh của nó là những việc mà nhật ký tuần tự của Kafka cố tình không làm: hẹn giờ trễ tuỳ ý cho từng việc (vd "nhắc sinh viên trước giờ lab 24 tiếng"), xếp độ ưu tiên, huỷ một job đang chờ theo ID, giới hạn tần suất (<code>limiter</code>) và luồng việc cha–con. Mặc định BullMQ giữ bản ghi trạng thái job đã hoàn thành (trừ khi cấu hình <code>removeOnComplete</code>), nhưng đó là bảng theo dõi trạng thái từng việc, không phải nhật ký sự kiện để nhiều nhóm tự do kéo và tua offset.</li>
  <li><strong>Redis Streams (từ Redis 5.0 năm 2018 — Nhật ký chỉ ghi thêm trong RAM):</strong> Redis Streams có sẵn nhóm tiêu thụ (<code>XREADGROUP</code>), danh sách chờ xử lý và cơ chế đòi việc từ worker chết (<code>XAUTOCLAIM</code> — xem <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3</a> và <a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Redis 8.4</a>). Bạn có thể nâng <code>MAXLEN</code> lớn hơn, cắt theo mốc thời gian/ID bằng <code>XTRIM MINID</code> và bật lưu đĩa <code>AOF</code>/<code>RDB</code>; tuy nhiên vì dữ liệu stream đang hoạt động nằm trên RAM đắt đỏ, việc giữ lịch sử dài nhiều ngày tốn kém hơn nhiều so với lưu đĩa của Kafka, và các cấu hình đặt trần <code>MAXLEN</code> chặt sẽ cắt bản ghi cũ mà <em>không kiểm xem nhóm chậm hay nhóm đến muộn đã kịp đọc hay chưa</em>.</li>
  <li><strong>Apache Kafka (Broker đơn giản, cơ chế Kéo / Pull, nhật ký tuần tự trên đĩa):</strong> Broker Kafka không định tuyến theo luật nội dung tin và không quản trạng thái ACK của từng tin lẻ. Nó chỉ ghi nối từng lô (batch) tuần tự xuống phân đoạn trên đĩa và lưu đúng một số nguyên 64-bit <code>committed offset</code> cho mỗi cặp <code>(group.id, topic, partition)</code>. Consumer chủ động <strong>kéo (pull)</strong> từng lô đúng với tốc độ nó xử lý nổi — tự nhiên chống quá tải (backpressure) cho từng nhóm, lưu lịch sử nhiều ngày/nhiều tuần giá rẻ trên đĩa và phục vụ hàng chục nhóm độc lập cùng lúc. (Bảng so sánh đầy đủ 5 công cụ gồm cả Apache Pulsar và AWS SQS ở <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Bài 10.1</a>.)</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">RabbitMQ (Đẩy)</span><span class="lz-v">Producer → Exchange (luật định tuyến) → Queue riêng cho từng dịch vụ → Broker đẩy tin (chặn bằng <code>prefetch</code>) → Xoá tin sau khi nhận ACK từng tin.</span></div>
  <div class="lz-layer"><span class="lz-k">BullMQ (Redis)</span><span class="lz-v">Producer → Hash công việc + Sorted Set chờ/hẹn giờ trên RAM → Worker giữ khoá xử lý → Rất mạnh về hẹn giờ, ưu tiên, huỷ theo ID — 1 queue = 1 nhóm tranh việc.</span></div>
  <div class="lz-layer"><span class="lz-k">Redis Streams</span><span class="lz-v">Producer → Stream trong RAM cắt trần bằng <code>MAXLEN</code> → Nhiều nhóm đọc bằng <code>XREADGROUP</code> — nhanh, nhưng RAM giới hạn cửa sổ lưu và cắt cũ bất kể nhóm chậm.</span></div>
  <div class="lz-layer"><span class="lz-k">Kafka (Kéo Log)</span><span class="lz-v">Producer → Nhật ký phân mảnh ghi tuần tự trên đĩa (mặc định lưu 7 ngày) → Mỗi nhóm tự kéo theo lô đúng sức mình và lưu 1 số offset vào <code>__consumer_offsets</code>.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Chiều kiến trúc</th>
      <th>BullMQ (Redis)</th>
      <th>RabbitMQ (AMQP classic)</th>
      <th>Redis Streams</th>
      <th>Apache Kafka</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Chiều giao tin</td>
      <td>Worker kéo job kèm khoá</td>
      <td>Broker đẩy xuống (<code>prefetch</code>)</td>
      <td>Consumer kéo (<code>XREADGROUP</code>)</td>
      <td>Consumer kéo theo lô (<code>poll()</code>)</td>
    </tr>
    <tr>
      <td>Trạng thái broker phải giữ</td>
      <td>Hash từng job + tập trạng thái trên RAM</td>
      <td>Trạng thái ACK/chưa ACK từng tin ở mỗi queue</td>
      <td>Bản ghi trên RAM + danh sách tin đang chờ xử lý (PEL — Pending Entries List) từng nhóm</td>
      <td>Log tuần tự trên đĩa + 1 số offset mỗi <code>(group, partition)</code></td>
    </tr>
    <tr>
      <td>Cắm dịch vụ mới sau 2 ngày</td>
      <td>Không — hàng đợi chỉ phục vụ 1 tổ worker</td>
      <td>Chỉ nhận tin từ lúc gắn queue mới trở đi</td>
      <td>Chỉ được nếu còn nằm trong cửa sổ <code>MAXLEN</code> RAM</td>
      <td>Được ngay — <code>group.id</code> mới đặt <code>earliest</code> đọc toàn bộ lịch sử còn lưu</td>
    </tr>
    <tr>
      <td>Đọc lại từ offset / thời điểm cũ</td>
      <td>Không phải nhật ký sự kiện để tua lại</td>
      <td>Không với classic queue (xoá sau ACK; RabbitMQ 3.9+ Streams là chế độ log, ngoài phạm vi bài)</td>
      <td>Bị chặn trong cửa sổ RAM ngắn</td>
      <td>Tính năng lõi (<code>--reset-offsets</code> theo offset hoặc giờ)</td>
    </tr>
    <tr>
      <td>Hẹn giờ, ưu tiên, huỷ từng việc</td>
      <td>Có sẵn, rất mạnh</td>
      <td>Hỗ trợ tốt (plugin/priority/DLX)</td>
      <td>Tự chế / gượng ép</td>
      <td>Phản mẫu (phá vỡ mạch đọc tuần tự partition)</td>
    </tr>
    <tr>
      <td>Chi phí vận hành tối thiểu</td>
      <td>1 tiến trình Redis riêng</td>
      <td>1 node hoặc cụm quorum RabbitMQ</td>
      <td>Tận dụng Redis có sẵn</td>
      <td>Cụm Kafka KRaft (production tối thiểu 3 node)</td>
    </tr>
  </tbody>
</table>
<p><em>Ghi chú phạm vi về RabbitMQ:</em> Cột trên so sánh với hàng đợi AMQP kinh điển (classic queue). Từ <strong>RabbitMQ 3.9+</strong>, RabbitMQ có thêm chế độ <strong>RabbitMQ Streams</strong> (nhật ký chỉ ghi thêm, đọc lại được), nằm ngoài phạm vi bài này.</p>

<h4>Demo 2 — Thí nghiệm chạy THẬT trên Redis 8.2.2: mất tin ở Pub/Sub và cái giá cắt RAM (<code>MAXLEN</code>) ở Redis Streams</h4>
<p>Thay vì chỉ tin bằng lời về giới hạn RAM, ta chạy thẳng một script trên <strong>Redis 8.2.2 thật</strong> bằng thư viện <code>ioredis</code>. Phần 1 bắn 10 cảnh báo qua Redis Pub/Sub khi người nghe thứ hai (<code>subLate</code>) chỉ bật lên sau tin #6. Phần 2 ghi 30 sự kiện phí phạt LabFlow vào một Redis Stream đặt trần <code>MAXLEN 10</code> (mô phỏng ngân sách RAM chật): <code>notify-group</code> đọc kịp thời từng nhịp, còn <code>audit-group</code> cắm vào sau và yêu cầu đọc từ đầu (<code>'0'</code>).</p>
<p><em>Chạy trên máy cá nhân:</em> Script đã hỗ trợ sẵn hai biến môi trường <code>REDIS_URL</code> và <code>STREAM_MAXLEN</code> (không cần sửa một dòng code nào). Nếu máy đã cài Docker, mở một cửa sổ terminal bật container Redis 8.2 tạm rồi chạy script ở cửa sổ thứ hai:</p>
<pre><code class="language-bash"><span class="tok-comment"># Cửa sổ 1: bật Redis 8.2 tạm bằng Docker</span>
docker run --rm -p 127.0.0.1:6379:6379 redis:8.2

<span class="tok-comment"># Cửa sổ 2: chạy Demo 2 nối vào container đó</span>
REDIS_URL=redis://127.0.0.1:6379 node chay/kafka-0-1-mo-hinh/02-so-sanh-redis-streams-that.mjs</code></pre>
<p><em>Chưa cài Docker hoặc Redis trên máy?</em> Cứ đọc kỹ output đo thật bên dưới để hiểu cơ chế, rồi quay lại tự tay chạy bước này ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a>. (Khi chạy ngay trong kho bài giảng mà không truyền <code>REDIS_URL</code>, script tự bật Redis tạm bằng tiện ích nội bộ <code>cong-cu/redis-tam.mjs</code>.)</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-0-1-mo-hinh/02-so-sanh-redis-streams-that.mjs (chạy thật trên Redis 8.2.2 + ioredis)</span>
<span class="tok-comment">// Phần 2: ghi 30 sự kiện vào Redis Stream có trần MAXLEN 10 để giữ RAM không tràn</span>
await pub.xgroup('CREATE', STREAM_KEY, 'notify-group', '0', 'MKSTREAM');
for (let i = 1; i &lt;= TOTAL_STREAM; i++) {
  await pub.xadd(STREAM_KEY, 'MAXLEN', String(STREAM_MAXLEN), '*', 'eventId', &#96;FEE-&#36;{i}&#96;, 'amount', '20000');
  const res = await pub.xreadgroup('GROUP', 'notify-group', 'n-1', 'COUNT', '10', 'STREAMS', STREAM_KEY, '&gt;');
  <span class="tok-comment">// notify-group đọc và XACK kịp thời ngay ở từng nhịp...</span>
}
<span class="tok-comment">// audit-group cắm vào sau và xin đọc từ mốc đầu tiên ('0')</span>
await pub.xgroup('CREATE', STREAM_KEY, 'audit-group', '0');
const auditRes = await pub.xreadgroup('GROUP', 'audit-group', 'a-1', 'COUNT', '100', 'STREAMS', STREAM_KEY, '&gt;');</code></pre>
<p>Output chạy thật (đo trên máy soạn — macOS arm64, Node v26.8.1, Redis 8.2.2; số đếm là tất định):</p>
<div class="out">=== Demo 2: Chạy THẬT trên Redis 8.2.2 — Pub/Sub vs Streams (MAXLEN) ===
[1] Redis Pub/Sub (10 tin; subLate bật sau tin #6):
  - subOnline nhận được = 10/10 (ALERT-1 .. ALERT-10)
  - subLate   nhận được = 4/10 (ALERT-7, ALERT-8, ALERT-9, ALERT-10) | mất vĩnh viễn = 6

[2] Redis Streams (30 sự kiện, MAXLEN=10 để giữ trần RAM):
  - Độ dài stream còn trên RAM (XLEN)         = 10/30
  - notify-group (đọc kịp thời từng nhịp)     = 30/30
  - audit-group  (cắm muộn, đọc từ mốc '0')   = 10/30 (FEE-21 .. FEE-30)
  =&gt; Số sự kiện đầu bị cắt trước khi audit-group kịp đọc = 20</div>
<p>Hai con số vừa đo giải thích rõ lý do tồn tại của Kafka: ở Redis Pub/Sub, chỉ khởi động lại lỡ 6 tin là mất trắng <code>6/10</code> vĩnh viễn; ở Redis Streams dưới trần cố định chặt (<code>MAXLEN=10</code>), <code>notify-group</code> đọc đủ <code>30/30</code> nhưng <code>audit-group</code> — dù xin đọc từ mốc <code>'0'</code> — vẫn lặng lẽ mất <code>20</code> sự kiện đầu vì lệnh cắt đã đẩy <code>FEE-1..FEE-20</code> ra khỏi bộ nhớ. Nói cho công bằng với Redis Streams, thí nghiệm này chỉ minh hoạ giới hạn RAM theo trần cố định rất chật chứ không phải mọi cấu hình Redis Streams — thực tế bạn hoàn toàn có thể đặt <code>MAXLEN</code> lớn hơn, cắt theo mốc thời gian/ID bằng <code>XTRIM MINID</code>, hoặc bật lưu đĩa <code>AOF</code>/<code>RDB</code>. Kafka cũng sẽ dọn mất dữ liệu cũ khi hết hạn retention; khác biệt cốt lõi là trần của Kafka tính theo thời gian hoặc dung lượng đĩa tuần tự giá rẻ (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>), giúp việc giữ lịch sử 7 hay 30 ngày trở thành chuyện bình thường thay vì nỗi lo tràn RAM.</p>

<h3>3. Đọc lại được (Replayability) và nhiều nhóm đọc độc lập — và chuyện gì hỏng khi cấu hình sai</h3>
<p>Chính vì đọc không làm thay đổi cuốn sổ, khả năng <strong>đọc lại (replayability</strong> — tua ngược <code>committed offset</code> của riêng một nhóm về quá khứ) mở ra ba kịch bản vận hành mà hàng đợi công việc gần như bó tay:</p>
<ol>
  <li><strong>Cứu dữ liệu sau khi vá bug ở consumer:</strong> Giả sử dịch vụ tính phí phạt trả muộn thiết bị của LabFlow bị lỗi công thức suốt 6 tiếng. Bạn vá code, dừng <em>duy nhất</em> <code>billing-group</code>, tua offset của nó lùi lại 6 tiếng rồi bật lên chạy lại. Trong suốt quá trình đó, <code>email-group</code> và <code>analytics-group</code> vẫn chạy bình thường, không hề bị ảnh hưởng.</li>
  <li><strong>Nạp dữ liệu lịch sử cho dịch vụ mới toanh (Backfill):</strong> Sáu tháng sau ngày ra mắt, nhóm thêm dịch vụ chống gian lận hoặc chỉ mục tìm kiếm. Bạn chỉ việc triển khai nó với một <code>group.id</code> mới kèm <code>auto.offset.reset=earliest</code>; dịch vụ tự đọc toàn bộ cửa sổ retention (thời hạn lưu trữ) đang lưu mà đội Producer không phải sửa một dòng code nào.</li>
  <li><strong>Dựng lại trạng thái phái sinh hoặc kiểm thử trên luồng sự kiện thật:</strong> Bạn có thể cắm một nhóm thử nghiệm vào bản sao của topic để kiểm công thức thống kê mới trước khi thay thế bản production.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chỉ dừng đúng nhóm cần tua</span><span class="lz-d">Tắt toàn bộ consumer thuộc <code>billing-group</code> (Kafka từ chối sửa offset khi nhóm còn thành viên đang chạy). Các nhóm khác giữ nguyên, không dừng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm idempotence &amp; tác dụng phụ</span><span class="lz-d">Chắc chắn consumer chống trùng theo khoá (vd <code>eventId</code>) và KHÔNG vô tình gửi lại email, SMS hay trừ tiền cổng thanh toán lần hai.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy thử dry-run rồi mới sửa</span><span class="lz-d">Chạy <code>kafka-consumer-groups.sh --reset-offsets</code> với <code>--dry-run</code> để soi offset mới của từng partition trước khi đổi sang <code>--execute</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Bật lại &amp; canh lag tụt về 0</span><span class="lz-d">Khởi động lại consumer bản đã vá lỗi và theo dõi chỉ số <code>LAG</code> giảm dần về 0.</span></div>
</div>

<h4>Demo 3 — Phát lại sau khi vá bug (có vs không idempotent) VÀ cú mất dữ liệu ngầm khi đặt trùng <code>group.id</code></h4>
<p>Phát lại là vũ khí mạnh, nhưng sẽ phản tác dụng ngay nếu cấu hình sai. Chạy Demo 3 (mô phỏng thuần Node.js) để nhìn tận mắt hai lỗi hỏng thực tế bằng số đếm: ở <strong>Phần A</strong>, 15 sự kiện phí phạt (20.000đ/lần, tổng đúng = 300.000đ) đã chạy qua lúc sự kiện #6..#15 dính bug tính nhầm 10.000đ; ta tua riêng nhóm billing về offset 0 (giữ nguyên <code>email-group</code>) rồi so một consumer cộng dồn ngây thơ với một consumer idempotent (luỹ đẳng — xử lý lại nhiều lần vẫn cho đúng một kết quả, chống trùng theo <code>eventId</code>). Ở <strong>Phần B</strong>, hai dịch vụ độc lập (<code>email</code> và <code>audit</code>) lỡ dùng chung một <code>group.id</code> vì copy-paste tệp cấu hình.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-0-1-mo-hinh/03-mo-phong-phat-lai-va-hong-cau-hinh.mjs</span>
<span class="tok-comment">// Phần A: CHỈ tua offset nhóm billing về 0; giữ nguyên email-group ở [5,5,5]</span>
for (let p = 0; p &lt; NUM_PARTITIONS; p++) {
  setOff('billing-naive-group', p, 0);
  setOff('billing-idemp-group', p, 0);
}
<span class="tok-comment">// Consumer KHÔNG idempotent cộng dồn thẳng vào sổ -&gt; thu trùng 2 lần!</span>
consumeGroup('billing-naive-group', [0, 1, 2], (rec) =&gt; {
  if (seenNaive.has(rec.eventId)) naiveDupOnReplay++;
  naiveLedger.push({ eventId: rec.eventId, charged: TRUE_FEE });
});
<span class="tok-comment">// Consumer IDEMPOTENT cập nhật theo eventId duy nhất -&gt; tổng tiền đúng chuẩn</span>
consumeGroup('billing-idemp-group', [0, 1, 2], (rec) =&gt; {
  idempotentLedger.set(rec.eventId, TRUE_FEE);
});

<span class="tok-comment">// Phần B: 2 dịch vụ độc lập lỡ đặt chung group.id="labflow-shared-group"</span>
const wrongEmail = consumeGroup('labflow-shared-group', [0, 1], () =&gt; {});
const wrongAudit = consumeGroup('labflow-shared-group', [2], () =&gt; {});</code></pre>
<p>Chạy từ thư mục làm việc:</p>
<pre><code class="language-bash">node chay/kafka-0-1-mo-hinh/03-mo-phong-phat-lai-va-hong-cau-hinh.mjs</code></pre>
<p>Output chạy thật (đo trên máy soạn — macOS arm64, Node v26.8.1; số đếm là tất định):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3A: Phát lại (Replay) 15 sự kiện phí phạt (đúng chuẩn = 300000đ) ===
Trước khi vá bug (sự kiện #6..#15 tính nhầm 10000đ):
  - email-group: đã gửi=15 email | committed offsets=[5,5,5]
  - billing (không idempotent): tổng=200000đ (thiếu 100000đ)
  - billing (có idempotent):    tổng=200000đ (thiếu 100000đ)

Sau khi tua offset nhóm billing về [0,0,0] và phát lại với công thức đúng (20000đ):
  - email-group: gửi thêm=0 (tổng vẫn=15 — hoàn toàn không bị ảnh hưởng!)
  - billing (KHÔNG idempotent): tổng=500000đ | lệch=+200000đ | bản ghi bị cộng trùng=15
  - billing (CÓ idempotent):    tổng=300000đ | lệch=0đ | số bản ghi duy nhất=15/15

=== Demo 3B: Hỏng cấu hình — Hai dịch vụ đặt TRÙNG group.id ===
  - Đúng (2 group.id riêng):  svc-email-prod=15/15 | svc-audit-prod=15/15 | mất=0
  - Sai  (chung group.id):    email nhận P0,P1=10/15 (mất 5) | audit nhận P2=5/15 (mất 10) — 0 dòng lỗi!</div>
<p>Đọc kỹ cả hai phần output: ở Demo 3A, khi tua nhóm billing, <code>email-group</code> gửi thêm đúng <code>0</code> email; nhưng bản billing không idempotent cộng đè cả <code>15</code> sự kiện nên tổng vọt lên <code>500000đ</code> (lệch dương <code>+200000đ</code> so với <code>300000đ</code> chuẩn), trong khi bản idempotent hội tụ về đúng <code>300000đ</code> với <code>15/15</code> bản ghi duy nhất (ta sẽ viết consumer idempotent bằng bảng PostgreSQL có <code>UNIQUE</code> ở <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>). Ở Demo 3B, dùng trùng một <code>group.id</code> khiến Kafka âm thầm xé 3 partition chia cho hai dịch vụ khác nhau — <code>email</code> mất <code>5/15</code> sự kiện còn <code>audit</code> mất <code>10/15</code> sự kiện mà <strong>không hề có một dòng lỗi nào trong log</strong>.</p>

<h4>Lệnh CLI và mã client Kafka thật (Node.js &amp; Spring Boot)</h4>
<p>Trên cụm Kafka 4.4.0 thật (dựng bằng Docker Compose ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>), lệnh tua offset của một consumer group đã dừng dùng <code>kafka-consumer-groups.sh --reset-offsets</code>. Với <code>--to-datetime</code>, định dạng chuẩn là <code>YYYY-MM-DDTHH:mm:SS.sss</code> (bạn có thể gắn thêm phần bù múi giờ như <code>+07:00</code> hoặc <code>Z</code> tuỳ môi trường CLI, và <strong>bắt buộc kiểm lại múi giờ cùng mốc <code>NEW-OFFSET</code> từng partition bằng <code>--dry-run</code> trước</strong> để không tua nhầm giờ). Nếu không cần mốc giờ cụ thể, hai phương án thay thế gọn hơn là <code>--to-earliest</code> (tua về mốc sớm nhất còn lưu) và <code>--shift-by -N</code> (lùi lại đúng <code>N</code> bản ghi trên mỗi partition). <em>(Đoạn này không chạy trong bài — cần broker Kafka ở máy bạn, dựng ở Bài 0.2; hành vi tương đương đã chạy ở Demo 3 phía trên.)</em></p>
<pre><code class="language-bash"><span class="tok-comment"># Bước 1: xem trước kết quả tua offset về mốc giờ (định dạng YYYY-MM-DDTHH:mm:SS.sss; luôn kiểm múi giờ bằng --dry-run)</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 &#92;
  --group billing-group &#92;
  --topic labflow.equipment.events &#92;
  --reset-offsets --to-datetime 2026-12-07T01:00:00.000 &#92;
  --dry-run

<span class="tok-comment"># Bước 2: sau khi rà đúng (và đã tắt mọi consumer của billing-group), thực thi thật</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 &#92;
  --group billing-group &#92;
  --topic labflow.equipment.events &#92;
  --reset-offsets --to-datetime 2026-12-07T01:00:00.000 &#92;
  --execute

<span class="tok-comment"># Phương án thay thế: tua về mốc sớm nhất còn lưu, hoặc lùi 50 bản ghi mỗi partition</span>
kafka-consumer-groups.sh --bootstrap-server localhost:9092 --group billing-group --topic labflow.equipment.events --reset-offsets --to-earliest --dry-run
kafka-consumer-groups.sh --bootstrap-server localhost:9092 --group billing-group --topic labflow.equipment.events --reset-offsets --shift-by -50 --dry-run</code></pre>
<p>Minh hoạ định dạng bảng xem trước mà <code>--dry-run</code> sẽ in trên broker thật (ví dụ minh hoạ 4 cột cần rà trước khi chạy <code>--execute</code>; không phải output chạy thật từ broker):</p>
<pre><code class="language-text">GROUP                          TOPIC                          PARTITION  NEW-OFFSET
billing-group                  labflow.equipment.events       0          120
billing-group                  labflow.equipment.events       1          115
billing-group                  labflow.equipment.events       2          118</code></pre>
<p>Còn đây là cách hai dịch vụ độc lập đăng ký đọc cùng một topic trên <strong>Node.js (KafkaJS)</strong> và <strong>Java (Spring for Apache Kafka)</strong> chỉ bằng việc đặt hai <code>groupId</code> khác nhau (lưu ý: trước khi chọn KafkaJS cho dự án production mới, hãy kiểm tra tình trạng bảo trì trên GitHub/npm hoặc cân nhắc <code>@confluentinc/kafka-javascript</code> bọc <code>librdkafka</code>; ta sẽ code trọn bộ ứng dụng ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>). <em>(Đoạn này không chạy trong bài — cần broker Kafka ở máy bạn, dựng ở Bài 0.2; hành vi tương đương đã chạy ở Demo 1 và Demo 3 phía trên.)</em></p>
<pre><code class="language-javascript"><span class="tok-comment">// Node.js (KafkaJS) — đặt 2 groupId khác nhau =&gt; Pub/Sub bền trên cùng một topic</span>
import { Kafka } from 'kafkajs';
const kafka = new Kafka({ clientId: 'labflow-services', brokers: ['localhost:9092'] });

const emailConsumer = kafka.consumer({ groupId: 'labflow-prod-email-group' });
const auditConsumer = kafka.consumer({ groupId: 'labflow-prod-audit-group' });

await emailConsumer.connect();
await auditConsumer.connect();
await emailConsumer.subscribe({ topic: 'labflow.equipment.events', fromBeginning: false });
await auditConsumer.subscribe({ topic: 'labflow.equipment.events', fromBeginning: true }); <span class="tok-comment">// đọc bù lịch sử</span>

await emailConsumer.run({
  eachMessage: async ({ partition, message }) =&gt; {
    console.log('email', partition, message.offset, message.value?.toString());
  },
});</code></pre>
<pre><code class="language-java"><span class="tok-comment">// Java (Spring for Apache Kafka) — hai @KafkaListener độc lập nhờ groupId khác nhau</span>
@Service
public class EquipmentListeners {

  @KafkaListener(topics = "labflow.equipment.events", groupId = "labflow-prod-email-group")
  public void sendEmail(String payload) {
    <span class="tok-comment">// Nhận đủ 100% sự kiện độc lập với audit-group</span>
  }

  @KafkaListener(topics = "labflow.equipment.events", groupId = "labflow-prod-audit-group")
  public void writeAuditLog(String payload) {
    <span class="tok-comment">// Giữ offset riêng; tua audit-group không bao giờ đụng tới email-group</span>
  }
}</code></pre>

<h3>4. Bẫy hay gặp, câu hỏi "nếu… thì sao", sự cố thật và góc nhìn kẻ xấu</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Copy-paste cấu hình dịch vụ consumer mà quên đổi <code>group.id</code>.</strong> Khi hai dịch vụ độc lập đặt trùng <code>group.id</code>, Kafka không hề báo lỗi kết nối mà coi cả hai là một tổ duy nhất rồi xé partition chia đôi (đúng như Demo 3B vừa đo: 10/15 vs 5/15). Luôn đặt tên nhóm theo quy ước <code>&lt;miền&gt;-&lt;môi-trường&gt;-&lt;tên-dịch-vụ&gt;</code> và khoá bằng ACL tiền tố nhóm trên production.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tua offset phát lại cho nhóm có tác dụng phụ ra ngoài (gửi email, bắn webhook, trừ tiền).</strong> Tua offset chỉ kéo chiếc kẹp đánh dấu trên Kafka về sau, không thể "thu hồi" email đã gửi hay tiền đã trừ. Luôn kiểm tra khoá chống trùng (Bài 4.2) và bọc hộp cát cho tác dụng phụ trước khi bấm phát lại.</p></div>

<h4>Nếu… thì sao? Ba tình huống biên rất dễ gặp</h4>
<ul>
  <li><strong>Nếu dịch vụ mới cắm vào ở ngày thứ 10, trong khi topic dùng mặc định 7 ngày (mặc định broker <code>log.retention.hours=168</code>, có thể bị ghi đè ở cấp topic bằng <code>retention.ms</code>) thì sao?</strong> Kafka xoá dữ liệu hết hạn <em>theo từng tệp segment đã đóng</em> chứ không xoá từng bản ghi lẻ, và không xoá segment đang ghi (active) — nên dữ liệu cũ hơn 7 ngày vẫn có thể còn sót lại. Nhóm mới sẽ đọc được gần như ngày 4–10, ranh giới chính xác phụ thuộc segment (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>); đừng tính đúng đến từng giờ. Nếu cần lịch sử sâu hơn, hãy cấu hình <code>retention.ms</code> ở cấp topic, dùng log compaction để giữ trạng thái mới nhất theo khoá, hoặc nạp ảnh chụp ban đầu từ CSDL gốc.</li>
  <li><strong>Nếu 1 trong 5 consumer group bị treo nhiều giờ, 4 nhóm còn lại có bị chậm theo không?</strong> Về mặt logic offset thì hoàn toàn không. Tuy nhiên về vật lý trên đĩa broker, khi nhóm bị treo tỉnh dậy và đọc dữ liệu cũ từ nhiều giờ trước vốn đã trôi khỏi bộ nhớ đệm trang của hệ điều hành (OS page cache), lượt đọc đĩa lạnh (cold read) có thể tranh băng thông đĩa với luồng đọc nóng (học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
  <li><strong>Nếu LabFlow cần gửi email nhắc lịch đúng 24 giờ sau khi sinh viên đặt phòng thì sao?</strong> Nhật ký Kafka đọc tuần tự theo offset, không có chỉ mục hẹn giờ cho từng tin lẻ. Hãy giữ tác vụ hẹn giờ trễ ở Work Queue (BullMQ / PostgreSQL) và dùng Kafka cho luồng sự kiện nghiệp vụ.</li>
</ul>

<h4>Sự cố thật có nguồn &amp; bài học từ chính <code>cuongthai.com</code></h4>
<ul>
  <li><strong>Cloudflare (19/07/2022) — <em>Using Apache Kafka to process 1 trillion inter-service messages</em>:</strong> Dùng Kafka trên production từ 2014 qua 14 cụm và khoảng 330 node, cụm "Messagebus" của Cloudflare cho nhiều dịch vụ độc lập cùng đọc chung luồng sự kiện — và họ bắt buộc quy chuẩn một kiểu thông điệp Protobuf mỗi topic để một đội thay đổi dữ liệu không làm vỡ hàng chục nhóm đọc khác.</li>
  <li><strong>Cloudflare (24/01/2023) — <em>Intelligent, automatic restarts for unhealthy Kafka consumers</em>:</strong> Với các ứng dụng Kafka consumer chạy trên Kubernetes, Cloudflare phát hiện kiểm tra sống (liveness probe) kiểu cũ chỉ kiểm xem ứng dụng còn kết nối tới broker nên consumer bị kẹt vẫn báo "khoẻ". Họ đổi sang kiểm dựa trên offset/lag (kiểm xem committed offset có thật sự tiến lên không) để Kubernetes tự động khởi động lại consumer kẹt.</li>
  <li><strong>Sự cố hay gặp ngoài đời:</strong> Chạy test ở máy cá nhân với khoá thật từng đẩy tệp rác lên bucket R2 production và bắn email báo cáo THẬT ra ngoài gây hàng chục thư bị trả về tới địa chỉ giả — cách sửa là bắt buộc "hộp cát" lưu trữ và email ngoài production. Bài học sống còn cho tính năng phát lại của Kafka: trước khi phát lại sự kiện production trên môi trường dev/staging hoặc tua offset trên production, mọi đầu ra gửi mail/thanh toán/lưu trữ đều phải có hộp cát hoặc lớp chống trùng để phát lại không bao giờ kích hoạt tác dụng phụ thật hai lần.</li>
</ul>

<div class="callout danger">
  <p><strong>Góc kẻ xấu — Đánh cắp hàng loạt lịch sử sự kiện trong im lặng bằng một <code>group.id</code> lạ:</strong> Ở Work Queue truyền thống, tin xử lý xong là biến mất khỏi hàng đợi. Ở Kafka, <strong>toàn bộ lịch sử 7 ngày (hoặc hơn) vẫn nằm nguyên trên đĩa broker</strong>. Nếu cụm Kafka không bật xác thực và phân quyền (<strong>SASL + ACL</strong> — <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), bất kỳ container bị chiếm quyền hay kẻ nội bộ nào chạm được cổng <code>9092</code> chỉ cần tạo một <code>group.id</code> mới (vd <code>shadow-copy-01</code>) với <code>auto.offset.reset=earliest</code> là âm thầm sao chép trọn vẹn cả tuần dữ liệu đơn hàng hay thông tin cá nhân — <em>mà không hề làm nhích offset của bất kỳ dịch vụ chính nào và không để lại một lỗi ứng dụng nào</em>. Ở kịch bản giả định thứ hai, kẻ chiếm quyền lệnh quản trị có thể chạy <code>--reset-offsets --to-earliest</code> lên nhóm gửi email/khuyến mãi để tạo bão spam và thất thoát tiền.</p>
  <p><strong>Cách phòng:</strong> Bật <strong>TLS</strong> (mã hoá đường truyền), bắt buộc <strong>SASL</strong> (xác thực danh tính client), siết phân quyền tối thiểu bằng <strong>ACL</strong> (Access Control List — danh sách phân quyền chi tiết: mỗi dịch vụ chỉ được <code>READ</code> đúng topic của mình và đúng tiền tố <code>group.id</code> được cấp), hạn chế đưa dữ liệu định danh cá nhân (PII) thô không cần thiết vào sự kiện, và khoá chặt quyền quản trị tua offset.</p>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Quy ước đặt tên <code>group.id</code> và chủ sở hữu rõ ràng:</strong> Mọi nhóm đều đặt tên chuẩn dạng <code>&lt;sản-phẩm&gt;-&lt;môi-trường&gt;-&lt;dịch-vụ&gt;</code> và gắn tên đội phụ trách trong danh mục dịch vụ — chặn đứng lỗi đặt trùng như Demo 3B.</li>
  <li><strong>Kết hợp nhiều mô hình đúng việc (Polyglot Messaging):</strong> Hệ thống lớn rất thường chạy song song <strong>Kafka</strong> (xương sống sự kiện nhiều dịch vụ, CDC, phân tích) <strong>cùng với</strong> BullMQ / RabbitMQ / AWS SQS (nhắc lịch hẹn giờ, xử lý file chậm, huỷ việc theo ID) thay vì cố ép một công cụ làm mọi việc.</li>
  <li><strong>Quy trình (runbook) phát lại luôn có <code>--dry-run</code> và rà soát hai người:</strong> Trước khi tua offset trên production phải kiểm 3 chốt: đã tắt consumer nhóm đó chưa, consumer có idempotent không, có vô tình bắn email/webhook thật không; luôn kiểm bảng <code>--dry-run</code> rồi mới <code>--execute</code>.</li>
  <li><strong>Quản lý topic bằng mã (Terraform/GitOps) và tắt <code>auto.create.topics.enable=false</code>:</strong> Topic, số partition và <code>retention.ms</code> được duyệt qua PR — tránh việc gõ sai tên topic trong code tự sinh ra topic 1 partition mặc định.</li>
  <li><strong>Tài liệu hợp đồng sự kiện &amp; cảnh báo lag riêng theo nhóm:</strong> Đội phát sự kiện công bố schema rõ ràng (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) để đội khác tự cắm consumer group mới, và mỗi nhóm tự giữ cảnh báo consumer lag riêng (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Kafka khác RabbitMQ và BullMQ ở điểm cốt lõi nào?"</strong><br>
  <em>Trả lời mẫu:</em> BullMQ và RabbitMQ kinh điển là hàng đợi việc (Work Queue) nơi broker giữ trạng thái ACK của từng tin và gỡ bỏ/đánh dấu xong sau khi xử lý; Kafka là nhật ký phân mảnh chỉ ghi thêm trên đĩa, đọc không xoá dữ liệu, cho phép nhiều nhóm đọc độc lập ở tốc độ khác nhau và tua ngược offset để đọc lại.<br>
  <em>Đào sâu "vì sao":</em> "Nếu hai dịch vụ cùng cần nhận một sự kiện đơn hàng thì RabbitMQ làm khác Kafka ở chỗ nào?" (RabbitMQ định tuyến qua exchange fanout/topic vào 2 queue riêng tạo sẵn từ trước; Kafka giữ đúng 1 topic, dịch vụ mới xuất hiện sau vẫn tự tạo <code>group.id</code> để đọc cả dữ liệu cũ còn lưu.)<br>
  <em>Lỗi hay gặp:</em> Chỉ trả lời "Kafka nhanh hơn nên xịn hơn" mà quên nhắc giữ lại nhật ký, offset và khả năng phát lại.</li>
  <li><strong>Fresher / Junior — "Làm sao MỘT topic Kafka vừa làm Work Queue vừa làm Pub/Sub cùng lúc?"</strong><br>
  <em>Trả lời mẫu:</em> Nhờ cơ chế Consumer Group: nhiều consumer dùng chung một <code>group.id</code> sẽ chia nhau các partition nên khi nhóm ổn định mỗi bản ghi chỉ giao cho một consumer trong nhóm tại một thời điểm (giống Work Queue — nhưng khi rebalance/crash vẫn có thể giao lại nên vẫn cần idempotent); nhiều consumer dùng các <code>group.id</code> khác nhau sẽ giữ committed offset riêng và mỗi nhóm nhận trọn 100% luồng (giống Pub/Sub bền). Ngoài ra thứ tự chỉ đảm bảo trong một partition, và số consumer vượt số partition sẽ ngồi chơi.<br>
  <em>Đào sâu "vì sao":</em> "Chuyện gì xảy ra nếu hai microservice khác nhau vô tình dùng chung một <code>group.id</code>?" (Kafka gộp chúng thành một nhóm, chia partition ra làm đôi nên mỗi dịch vụ lặng lẽ mất một phần sự kiện mà không có lỗi.)<br>
  <em>Lỗi hay gặp:</em> Nhầm tưởng hai consumer trong cùng một nhóm sẽ nhận hai bản sao giống hệt nhau, hoặc tưởng dùng consumer group là tự động được exactly-once.</li>
  <li><strong>1–2 năm kinh nghiệm — "Dịch vụ tính tiền dính bug suốt 4 tiếng. Bạn phát lại dữ liệu trên Kafka ra sao để không ảnh hưởng dịch vụ khác và không thu tiền trùng?"</strong><br>
  <em>Trả lời mẫu:</em> Chỉ dừng các consumer thuộc nhóm tính tiền, xác nhận mã xử lý đã idempotent (vd upsert theo <code>eventId</code> duy nhất) và không kích hoạt tác dụng phụ ngoài lặp lại, chạy thử <code>kafka-consumer-groups.sh --reset-offsets --to-datetime ... --dry-run</code> (kiểm kỹ múi giờ và cột <code>NEW-OFFSET</code> từng partition) rồi mới <code>--execute</code>, khởi động lại consumer đã vá và theo dõi lag về 0 — các nhóm khác giữ nguyên offset.<br>
  <em>Đào sâu "vì sao":</em> "Nếu bug nằm ẩn 9 ngày mà retention của topic chỉ 7 ngày thì sao?" (Dữ liệu ngày 1–2 nhiều khả năng đã bị dọn khi các segment đóng hết hạn — ranh giới chính xác phụ thuộc segment; phải khôi phục phần thiếu từ kho lưu trữ/CSDL gốc chứ không dựa mỗi Kafka.)<br>
  <em>Lỗi hay gặp:</em> Tua offset trên consumer chưa idempotent hoặc quên tắt nhóm consumer trước khi reset.</li>
  <li><strong>3+ năm kinh nghiệm — "Vì sao Kafka chọn mô hình consumer kéo (pull) thay vì broker đẩy (push) như RabbitMQ, và đánh đổi của nó là gì?"</strong><br>
  <em>Trả lời mẫu:</em> Kéo giúp từng consumer group tự kiểm soát tốc độ theo sức mình (backpressure tự nhiên mà broker không cần theo dõi ai nhanh/chậm), dễ gom lô lớn để tăng thông lượng và giữ broker đơn giản. Đánh đổi là khi chưa có tin mới consumer có thể gọi poll trống (Kafka giảm bằng cơ chế chờ dài — long polling trên yêu cầu fetch) và phía client gánh nhiều trách nhiệm hơn về vòng lặp poll, heartbeat và commit offset. Ngoài ra, trên production vẫn cần giám sát xem committed offset có thật sự tiến lên không — chẳng hạn bài Cloudflare 2023 là ví dụ điển hình về consumer bị kẹt nhưng vẫn giữ kết nối tới broker nên vượt qua liveness probe kiểu cũ cho tới khi đổi sang kiểm tiến triển offset.<br>
  <em>Đào sâu "vì sao":</em> "Vậy RabbitMQ dùng push thì tránh làm ngợp consumer chậm bằng cách nào?" (Giới hạn số tin chưa ACK tối đa trên mỗi kênh bằng <code>prefetch</code>.)<br>
  <em>Lỗi hay gặp:</em> Khẳng định pull lúc nào cũng hơn push mà không phân tích đánh đổi độ trễ hay sức mạnh định tuyến từng tin của broker push.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy lại Demo 1 với nhóm kho chậm hơn và nhóm ML cắm muộn hơn: <code>TOTAL_EVENTS=24 SLOW_RATE=1 LATE_JOIN_AT=18 node chay/kafka-0-1-mo-hinh/01-mo-phong-mot-log-hai-vai-tro.mjs</code>. Ghi lại <code>lag đỉnh</code> mới của <code>warehouse-sync-group</code> và <code>lag lúc mới vào</code> của <code>ml-anomaly-group</code>.</li>
    <li><strong>Nếu máy có Docker (hoặc Redis sẵn trên cổng 6379):</strong> bật Redis bằng <code>docker run --rm -p 127.0.0.1:6379:6379 redis:8.2</code>, chạy Demo 2 với <code>REDIS_URL=redis://127.0.0.1:6379 node chay/kafka-0-1-mo-hinh/02-so-sanh-redis-streams-that.mjs</code>, rồi chạy lại với <code>REDIS_URL=redis://127.0.0.1:6379 STREAM_MAXLEN=30 node chay/kafka-0-1-mo-hinh/02-so-sanh-redis-streams-that.mjs</code> để thấy <code>audit-group</code> đọc đủ <code>30/30</code>. <em>(Nếu máy chưa có Docker/Redis, chỉ cần đọc kỹ output đo thật ở Demo 2 và quay lại làm bước này ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a>.)</em></li>
    <li>Chạy Demo 3 (<code>node chay/kafka-0-1-mo-hinh/03-mo-phong-phat-lai-va-hong-cau-hinh.mjs</code>) và tự giải thích trong 2 câu vì sao <code>billing-naive-group</code> bị lệch <code>+200000đ</code> chứ không phải <code>+100000đ</code>.</li>
    <li><strong>Chuẩn bị Mốc dự án 0 (LabFlow):</strong> Liệt kê 4 tính năng thật trong LabFlow (vd sự kiện đặt phòng lab, email nhắc trước giờ lab 24 tiếng, trạng thái "đang gõ…" trong chat AI, đồng bộ lượt đặt phòng sang thống kê + kiểm toán) và gán từng việc vào <strong>Work Queue</strong>, <strong>Pub/Sub</strong> hay <strong>Nhật ký Kafka</strong> kèm 1 câu lý do — bạn sẽ dùng lại bảng này ngay ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0.3</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bước 1 thấy <code>ml-anomaly-group</code> đọc đủ <code>24/24</code> với <code>lag lúc mới vào=18</code>, bước 2 thấy <code>audit-group</code> đọc đủ <code>30/30</code> khi truyền <code>STREAM_MAXLEN=30</code> (hoặc đã đọc hiểu output Demo 2 nếu máy chưa cài Docker/Redis), bước 3 giải thích rõ phép cộng <code>200000đ + 300000đ = 500000đ</code>, và hoàn thành bảng 4 dòng chọn mô hình cho LabFlow.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Work Queue (hàng đợi công việc)</span><span class="v">Hàng đợi nơi nhiều worker tranh nhau nhận việc; mỗi việc xác nhận xong sẽ được xử lý một lần và rời khỏi hàng chờ.</span></div>
  <div class="kv"><span class="k">Pub/Sub (phát–nghe trực tiếp)</span><span class="v">Kênh phát sóng tức thời chỉ giao tin cho những người nghe đang nối mạng ngay lúc đó; mất mạng là mất tin.</span></div>
  <div class="kv"><span class="k">Append-Only Log (nhật ký chỉ ghi thêm)</span><span class="v">Dãy bản ghi bất biến chỉ viết nối vào cuối, đọc không bao giờ xoá dữ liệu.</span></div>
  <div class="kv"><span class="k">Consumer Group (nhóm tiêu thụ — <code>group.id</code>)</span><span class="v">Một tổ consumer chia nhau các partition của topic (làm Queue trong nội bộ nhóm; làm Pub/Sub bền giữa các nhóm khác nhau).</span></div>
  <div class="kv"><span class="k">Committed Offset (mốc offset đã lưu)</span><span class="v">Chiếc kẹp đánh dấu lưu riêng cho từng <code>(group.id, topic, partition)</code> chỉ ra vị trí bản ghi <em>kế tiếp</em> nhóm đó sẽ đọc.</span></div>
  <div class="kv"><span class="k">Replayability (khả năng phát lại)</span><span class="v">Khả năng tua ngược committed offset của một nhóm về offset hoặc mốc giờ cũ để xử lý lại các sự kiện còn lưu.</span></div>
  <div class="kv"><span class="k">Push vs Pull (đẩy vs kéo)</span><span class="v">Broker chủ động đẩy tin (RabbitMQ kèm <code>prefetch</code>) đối lập với consumer tự kéo từng lô theo sức mình (Kafka <code>poll()</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kafka là nhật ký phân mảnh chỉ ghi thêm trên đĩa — đọc không xoá bản ghi; chính sách retention (mặc định broker <code>log.retention.hours=168</code>, ghi đè theo từng topic bằng <code>retention.ms</code>) dọn dữ liệu hết hạn theo từng segment đã đóng chứ không xoá từng bản ghi lẻ.</li>
  <li>Một topic đồng thời làm <strong>Work Queue</strong> (nhiều worker chung <code>group.id</code> chia partition — thứ tự chỉ đảm bảo trong một partition, consumer thừa vượt số partition sẽ ngồi chơi, và mặc định at-least-once vẫn cần idempotent; từ Kafka 4.2 còn có <em>share group</em>: nhiều consumer đọc chung một partition, xác nhận từng bản ghi, đổi lại là mất thứ tự) và <strong>Pub/Sub bền</strong> (nhiều <code>group.id</code> khác nhau đọc độc lập 100%).</li>
  <li>BullMQ và hàng đợi kinh điển của RabbitMQ rất mạnh ở vòng đời từng việc (hẹn giờ, ưu tiên, huỷ theo ID, định tuyến AMQP; còn RabbitMQ 3.9+ Streams là chế độ log ngoài phạm vi bài); Kafka mạnh ở thông lượng lớn, nhiều đội đọc độc lập và lịch sử phát lại được.</li>
  <li>Redis Streams hỗ trợ consumer group trên RAM (có thể đặt <code>MAXLEN</code> lớn hơn, dùng <code>XTRIM MINID</code> và bật <code>AOF</code>/<code>RDB</code>), nên trần RAM chật sẽ cắt sự kiện cũ trước khi nhóm chậm/muộn kịp đọc — trong khi Kafka giới hạn theo thời gian hoặc dung lượng đĩa giá rẻ.</li>
  <li>Phát lại chỉ tác động lên offset của đúng nhóm được tua, nhưng consumer <strong>bắt buộc</strong> phải idempotent và chắn tác dụng phụ ngoài (email, thu tiền) trước khi chạy lại.</li>
  <li>Hai rủi ro âm thầm cần chặn từ đầu: hai dịch vụ khác nhau đặt trùng <code>group.id</code>, và cụm không bật TLS/SASL/ACL để lộ toàn bộ lịch sử nhiều ngày cho một <code>group.id</code> lạ.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Kiến trúc lõi, consumer group, quản lý offset và toàn bộ bảng cấu hình broker/client cho Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Confluent — Introduction to Apache Kafka</span><span class="lc-sub">Giải thích mạch lạc về event streaming, topic, partition và cách Kafka hợp nhất hàng đợi với pub/sub.</span></span>
</a>
<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức RabbitMQ</span><span class="lc-sub">Tham khảo exchange AMQP, binding, queue, prefetch và ack để đối chiếu trực tiếp với mô hình kéo của Kafka.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">🔴</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Redis Streams</span><span class="lc-sub">Hướng dẫn chính thức về <code>XADD</code>, cắt trần <code>MAXLEN</code> và nhóm tiêu thụ <code>XREADGROUP</code> vừa chạy ở Demo 2.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, automatic restarts for unhealthy Kafka consumers (2023)</span><span class="lc-sub">Bài học vận hành thật về cách phát hiện consumer Kafka bị kẹt trên Kubernetes bằng tiến triển committed offset/lag thay vì chỉ kiểm kết nối tới broker.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — Running Kafka locally with Docker Compose|||0.2 — Chạy Kafka trên máy bằng Docker Compose",
      slug: "kafka-0-2-cai-dat",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng cụm Apache Kafka 4.4.0 chế độ KRaft một node kèm Kafka UI bằng Docker Compose, làm chủ cấu hình hai listener, 4 lệnh CLI cốt lõi và bộ công cụ lab PostgreSQL/Redis dùng suốt khoá.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2 · Local Kafka lab setup</span>
<h2>One Docker Compose file, zero ZooKeeper, and the dual-listener map that makes local Kafka actually work</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Lesson 0.1</a>, you saw how Apache Kafka's append-only log unifies Work Queue and Pub/Sub through consumer groups. Now it is time to build your personal lab: a real single-node <strong>Apache Kafka 4.4.0</strong> cluster running in <strong>KRaft</strong> mode with <strong>Kafka UI</strong> via Docker Compose, plus the local <code>cong-cu/</code> helpers for PostgreSQL and Redis used in later chapters. By the end of this lesson, you will understand every environment variable in the Compose file, diagnose the classic <code>advertised.listeners</code> trap, run the four core Kafka CLI tools, and verify your local lab environment.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1 — Your first compose file</a> and <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3 — depends_on, healthcheck, startup order</a>: Compose YAML structure (<code>services</code>, <code>ports</code>, <code>volumes</code>, <code>networks</code>), waiting for containers with <code>condition: service_healthy</code>, and why port open does not always mean ready. This lesson does not re-teach Docker Compose syntax — instead, it focuses entirely on <strong>what is unique to Apache Kafka inside Docker</strong>: single-node KRaft configuration (<code>apache/kafka:4.4.0</code>), internal vs external listeners, bundled CLI commands, Kafka UI, and bootstrapping the <code>cong-cu/</code> lab utilities for the rest of the course.</p></div>

<h3>1. What single-node KRaft is — and a production-clean docker-compose.yml for Kafka 4.4.0</h3>
<p>If you search online for "Kafka Docker Compose", many older tutorials still tell you to spin up <em>two</em> separate systems: a <strong>ZooKeeper</strong> container plus a <strong>Kafka</strong> container. That architecture is gone in modern Kafka. Starting with early access in Kafka 2.8 (KIP-500), production readiness for new clusters in Kafka 3.3, and the complete removal of ZooKeeper in <strong>Apache Kafka 4.0.0</strong> (released March 18, 2025), Kafka runs exclusively in <strong>KRaft</strong> (Kafka Raft) mode. The current release used throughout this course is <strong>Apache Kafka 4.4.0</strong> (released October 22, 2026), published under the official Docker image <code>apache/kafka:4.4.0</code> (alongside a fast-starting native-image variant <code>apache/kafka-native:4.4.0</code>).</p>
<p>Think of the old ZooKeeper setup like a warehouse (the <strong>broker</strong> storing boxes of events) that had to hire a separate administrative office next door (ZooKeeper) solely to keep the staff roster and elect the shift leader. With <strong>KRaft</strong>, the Kafka cluster manages its own metadata and elects its own <strong>controller</strong> using the Raft consensus protocol. On a developer laptop, you can assign <em>both</em> roles (<code>broker,controller</code>) to a single container — saving RAM and startup time. (In production you separate multiple brokers and an odd-numbered quorum of controllers across machines so losing one host never takes down the cluster — covered in <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>.)</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Host machine</span><span class="lz-v">Your terminal CLI, Node.js (KafkaJS), or Spring Boot app connects to <code>localhost:9092</code> (<code>PLAINTEXT_HOST</code>). Your browser opens Kafka UI at <code>http://localhost:8080</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Docker network</span><span class="lz-v">Private Compose bridge network. Container <code>kafka-ui</code> (and any containerized backend) talks to Kafka via <code>kafka:29092</code> (<code>PLAINTEXT_INTERNAL</code>), never <code>localhost</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Kafka 4.4.0</span><span class="lz-v">Single container <code>apache/kafka:4.4.0</code> running KRaft with <code>process.roles=broker,controller</code>, controller quorum port <code>9093</code>, and explicit <code>healthcheck</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Named volume</span><span class="lz-v"><code>kafka_data</code> mounted at <code>/var/lib/kafka/data</code> (<code>KAFKA_LOG_DIRS</code>) so topics, offsets, and event segments survive <code>docker compose down</code> and restarts.</span></div>
</div>

<p>Create a folder for your local Kafka lab (for example <code>kafka-lab/</code>) and save the following <code>docker-compose.yml</code>. Notice two deliberate choices: (1) ports are bound to <code>127.0.0.1</code> rather than <code>0.0.0.0</code> so your unauthenticated dev broker is never exposed to campus or cafe Wi-Fi; (2) Kafka UI temporarily uses <code>ghcr.io/kafbat/kafka-ui:latest</code> for quick personal experiments (when committing to a team repo, pin a specific release tag verified from the project repository, as noted in "How companies do this in practice" below). Note that this Kafka UI image was not live-tested during lesson authoring; if port <code>8080</code> does not come up, check <code>docker compose logs kafka-ui</code> before suspecting your Kafka broker configuration. <em>(This YAML snippet is not executed inside the authoring sandbox — it requires Docker on your machine; the exact listener handshake and CLI lifecycle are reproduced in Demo 1 and Demo 2 below.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Single-node Apache Kafka 4.4.0 (KRaft) + Kafka UI for local development</span>
services:
  kafka:
    image: apache/kafka:4.4.0
    container_name: kafka
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      <span class="tok-comment"># 1. KRaft identity &amp; combined dev roles (broker + controller on 1 node)</span>
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka:9093
      CLUSTER_ID: "MkU3OEVBNTcwNTJENDM2Qk"

      <span class="tok-comment"># 2. Dual listeners: internal Docker network (29092) vs host machine (9092) + controller (9093)</span>
      KAFKA_LISTENERS: PLAINTEXT_INTERNAL://0.0.0.0:29092,PLAINTEXT_HOST://0.0.0.0:9092,CONTROLLER://0.0.0.0:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT_INTERNAL://kafka:29092,PLAINTEXT_HOST://localhost:9092
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT_INTERNAL:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT_INTERNAL

      <span class="tok-comment"># 3. Required single-node overrides for internal Kafka topics</span>
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: 0

      <span class="tok-comment"># 4. Fail fast on typo topic names &amp; pin data directory to the named volume</span>
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"
      KAFKA_LOG_DIRS: /var/lib/kafka/data
    volumes:
      - kafka_data:/var/lib/kafka/data
    healthcheck:
      test: ["CMD-SHELL", "/opt/kafka/bin/kafka-cluster.sh api-versions --bootstrap-server localhost:9092 &gt; /dev/null 2&gt;&amp;1"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 15s

  kafka-ui:
    image: ghcr.io/kafbat/kafka-ui:latest
    container_name: kafka-ui
    depends_on:
      kafka:
        condition: service_healthy
    ports:
      - "127.0.0.1:8080:8080"
    environment:
      KAFKA_CLUSTERS_0_NAME: labflow-local
      KAFKA_CLUSTERS_0_BOOTSTRAPSERVERS: kafka:29092
      DYNAMIC_CONFIG_ENABLED: "true"

volumes:
  kafka_data:</code></pre>

<p>Never paste a Compose file blindly. Read what every key Kafka variable actually controls so you can debug it when something goes wrong:</p>
<table>
  <thead>
    <tr>
      <th>Environment variable</th>
      <th>Role in Kafka 4.4.0</th>
      <th>What breaks if misconfigured on 1 node</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>KAFKA_NODE_ID</code> &amp; <code>KAFKA_PROCESS_ROLES</code></td>
      <td>Assigns numeric ID <code>1</code> and enables both <code>broker</code> (serves clients) and <code>controller</code> (manages cluster metadata).</td>
      <td>Omitting <code>controller</code> leaves nothing listening on controller port <code>9093</code> — container logs repeatedly print quorum/controller connection errors, <code>kafka</code> never transitions to <code>(healthy)</code>, and client requests hang until timeout.</td>
    </tr>
    <tr>
      <td><code>KAFKA_CONTROLLER_QUORUM_VOTERS</code></td>
      <td>Lists every controller voter in <code>id@host:port</code> format (<code>1@kafka:9093</code>).</td>
      <td>Wrong port or node ID stops KRaft metadata Raft election on startup.</td>
    </tr>
    <tr>
      <td><code>CLUSTER_ID</code></td>
      <td>Base64-encoded UUID identifying the KRaft cluster (generate your own with <code>kafka-storage.sh random-uuid</code>). Before first boot, KRaft must format the log directory (<code>kafka-storage.sh format</code>) with this cluster ID and write it into <code>meta.properties</code>; the official <code>apache/kafka</code> image formats an empty volume automatically on the very first run, and on later restarts only verifies that the ID matches.</td>
      <td>Changing <code>CLUSTER_ID</code> while keeping an old <code>kafka_data</code> volume causes a cluster-ID mismatch crash on boot because the new value disagrees with <code>meta.properties</code>.</td>
    </tr>
    <tr>
      <td><code>KAFKA_LISTENERS</code></td>
      <td>Which network interfaces and ports the broker binds inside the container (<code>0.0.0.0</code> accepts traffic from Docker bridge and mapped host ports).</td>
      <td>Binding to <code>localhost</code> inside the container blocks traffic arriving from your host machine or other containers.</td>
    </tr>
    <tr>
      <td><code>KAFKA_ADVERTISED_LISTENERS</code></td>
      <td>The exact <code>host:port</code> "business card" the broker hands back to clients in Metadata responses.</td>
      <td>Returning <code>kafka:29092</code> to host apps causes DNS failure; returning <code>localhost:9092</code> to containers causes connection refused (proven in Demo 1).</td>
    </tr>
    <tr>
      <td><code>KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1</code></td>
      <td>Replication factor for Kafka's internal <code>__consumer_offsets</code> topic (plus <code>TRANSACTION_STATE_LOG_*</code> set to <code>1</code>).</td>
      <td>Kafka's multi-broker default expects 3 brokers; leaving it at <code>3</code> on a 1-broker lab prevents <code>__consumer_offsets</code> from being created (broker logs report replication factor exceeding available brokers), causing clients to hit <code>GROUP_COORDINATOR_NOT_AVAILABLE</code> (or <code>COORDINATOR_NOT_AVAILABLE</code>) and retry endlessly — symptom: your consumer hangs receiving nothing without crashing visibly.</td>
    </tr>
    <tr>
      <td><code>KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: 0</code></td>
      <td>Removes the default 3-second startup wait before the first consumer group rebalance.</td>
      <td>Not fatal, just makes local tests and CLI demos feel sluggish by 3 seconds every time a new group starts.</td>
    </tr>
    <tr>
      <td><code>KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code></td>
      <td>Overrides Kafka 4.x broker default (<code>true</code>) so producers cannot silently spawn 1-partition ghost topics on typos.</td>
      <td>Leaving it <code>true</code> hides misspelled topic names (reproduced in Demo 2).</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><strong>Real-world reminder from cuongthai.com:</strong> cuongthai.com runs Next.js, Express, PostgreSQL, and Redis on a single 6 GB RAM VPS, while Docker images are built on a separate build machine (after earlier builds on the VPS triggered OOM <code>exit 137</code> and dropped free disk to 1.8 GB on 18/08/2026). That same hardware discipline applies here: run this Kafka KRaft + Kafka UI Compose stack on your <strong>development machine</strong> for learning and the capstone project, never squeezed onto a small production VPS alongside PostgreSQL. On tighter laptops, also cap container memory using Compose resource limits (see <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5 — Limits, restart policies, and healthcheck</a>).</div>

<h3>2. The two-address problem: why KAFKA_ADVERTISED_LISTENERS stalls beginners for hours</h3>
<p>Suppose you start Kafka in Docker, run a TCP port check against <code>localhost:9092</code>, and it succeeds. Yet the moment your Node.js app or Kafka UI tries to produce or inspect messages, it hangs and fails with <code>ENOTFOUND kafka</code> or <code>ECONNREFUSED 127.0.0.1:9092</code>. Why?</p>
<p>Because connecting to Kafka is a <strong>two-step handshake</strong>, just like calling a company's front desk (<strong>bootstrap server</strong>) to ask for the direct phone extension of the department holding your folder (the partition leader). In Step 1, your client dials <code>bootstrap.servers</code> solely to ask: <em>"Who leads which partitions, and what address should I call them on?"</em> The broker answers with a <strong>Metadata</strong> response containing the exact address printed on its business card — <code>KAFKA_ADVERTISED_LISTENERS</code> for the listener you arrived on. In Step 2, the client <strong>discards</strong> the bootstrap address and opens a brand-new TCP connection directly to the advertised address.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Bootstrap request</span><span class="lz-d">Host app dials <code>localhost:9092</code> (lands on <code>PLAINTEXT_HOST</code>). Kafka UI container dials <code>kafka:29092</code> (lands on <code>PLAINTEXT_INTERNAL</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Metadata business card</span><span class="lz-d">Broker looks up <code>KAFKA_ADVERTISED_LISTENERS</code> for the incoming listener: replies <code>localhost:9092</code> to Host, and <code>kafka:29092</code> to Kafka UI.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Client resolves &amp; reconnects</span><span class="lz-d">Each client opens its data connection to the advertised address. Both succeed only because each received an address reachable from its own network namespace.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Produce &amp; fetch records</span><span class="lz-d">Records flow to the partition leader; offsets commit to <code>__consumer_offsets</code>; segments persist inside volume <code>kafka_data</code>.</span></div>
</div>

<h4>Demo 1 — Simulating the 2-step bootstrap + advertised.listeners handshake (and 3 broken configs)</h4>
<p>Run this pure Node.js simulation (Node 22+, zero dependencies) to watch Step 1 succeed while Step 2 explodes when listeners are misconfigured — and see what happens when you forget the named volume on container recreation:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-0-2-cai-dat/01-mo-phong-advertised-listeners.mjs</span>
<span class="tok-comment">// Step 1: client hits bootstrap.servers -&gt; broker returns Metadata (advertisedHostPort)</span>
const meta = broker.hoiMetadata(c.congContainer);
<span class="tok-comment">// Step 2: client MUST connect directly to the advertised host:port from its own network</span>
const b2 = mang.giaiDuoc(meta.advertisedHostPort);
if (!b2.ok) {
  loiBuoc2++;
  mauLoi = &#96;Metadata trả "&#36;{meta.advertisedHostPort}" -&gt; &#36;{b2.maLoi}&#96;;
}</code></pre>
<pre><code class="language-bash">node chay/kafka-0-2-cai-dat/01-mo-phong-advertised-listeners.mjs</code></pre>
<p>Real execution output (measured on the authoring machine — macOS arm64, Node v26.8.1; deterministic across machines):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Bắt tay 2 bước bootstrap + advertised.listeners trong Docker Compose ===

--- Kịch bản 1 (ĐÚNG): 2 listener tách biệt (9092 -&gt; localhost:9092, 29092 -&gt; kafka:29092) ---
  [OK] App Node.js/Spring trên máy Host (bootstrap=localhost:9092): thành công=5/5 | lỗi bước 1=0 | lỗi bước 2=0
  [OK] Container Kafka UI trong mạng Docker (bootstrap=kafka:29092): thành công=5/5 | lỗi bước 1=0 | lỗi bước 2=0

--- Kịch bản 2 (HỎNG): Chỉ 1 listener quảng bá "kafka:9092" ---
  [HỎNG] App Node.js/Spring trên máy Host (bootstrap=localhost:9092): thành công=0/5 | lỗi bước 1=0 | lỗi bước 2=5
         Nguyên nhân: Metadata trả "kafka:9092" -&gt; ENOTFOUND kafka (DNS nội bộ Docker không tồn tại ở máy Host)
  [OK] Container Kafka UI trong mạng Docker (bootstrap=kafka:9092): thành công=5/5 | lỗi bước 1=0 | lỗi bước 2=0

--- Kịch bản 3 (HỎNG): Chỉ 1 listener quảng bá "localhost:9092" ---
  [OK] App Node.js/Spring trên máy Host (bootstrap=localhost:9092): thành công=5/5 | lỗi bước 1=0 | lỗi bước 2=0
  [HỎNG] Container Kafka UI trong mạng Docker (bootstrap=kafka:9092): thành công=0/5 | lỗi bước 1=0 | lỗi bước 2=5
         Nguyên nhân: Metadata trả "localhost:9092" -&gt; ECONNREFUSED localhost:9092 (localhost trỏ về CHÍNH container Kafka UI)

--- Kịch bản 4: Tái tạo container (docker compose down &amp;&amp; up) ---
  Có named volume (kafka_data):   trước=5 bản ghi -&gt; sau=5 bản ghi (mất=0)
  Quên gắn volume (tầng tạm):     trước=5 bản ghi -&gt; sau=0 bản ghi (mất=5)</div>

<p>Read Scenario 2 and Scenario 3 carefully: in <strong>both</strong> failures, <code>lỗi bước 1=0</code> (Step 1 succeeded 100%!), while <code>lỗi bước 2=5</code> (every single data call crashed after receiving the Metadata response). That is why simple TCP checks fool beginners — the port really is open, yet the business card points to an unreachable address from the caller's network.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Declaring only one listener <code>localhost:9092</code> and wondering why Kafka UI or another container cannot connect.</strong> Inside the <code>kafka-ui</code> container, <code>localhost</code> means <em>the <code>kafka-ui</code> container itself</em>, not your laptop and not the <code>kafka</code> container. Even if you point Kafka UI's bootstrap config to <code>kafka:9092</code>, Step 2 immediately redirects it to <code>localhost:9092</code> and crashes with <code>ECONNREFUSED</code>. Always keep two separate listeners in Docker Compose: one for internal container-to-container traffic (<code>PLAINTEXT_INTERNAL://kafka:29092</code>) and one for host-side tools and IDEs (<code>PLAINTEXT_HOST://localhost:9092</code>).</p></div>

<h3>3. Mastering the 4 core CLI commands and inspecting live state in Kafka UI</h3>
<p>Once your <code>docker-compose.yml</code> is saved, start the stack on your machine and wait until Kafka shows <code>(healthy)</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Start Kafka 4.4.0 (KRaft) and Kafka UI in the background</span>
docker compose up -d

<span class="tok-comment"># 2. Wait until STATUS says "Up ... (healthy)" for kafka, and kafka-ui is running</span>
docker compose ps

<span class="tok-comment"># 3. Inspect startup logs (press Ctrl+C to exit logs)</span>
docker compose logs -f kafka</code></pre>
<p><em>(The Docker and Kafka CLI blocks in this section are not executed inside the authoring sandbox — they require Docker running on your machine; equivalent broker behavior and exact counts run in Demo 2 right below.)</em></p>

<p>In the official <code>apache/kafka:4.4.0</code> image, Apache Kafka's bundled shell tools live inside <code>/opt/kafka/bin/</code> (if you install Kafka from a tarball following the official quickstart, they are under <code>bin/</code>). You do not need to install Java or Kafka on your host to use them — just execute them inside the running container via <code>docker exec</code> (see <a href="/courses/docker/learn?lessonSlug=dk-2-3-vao-ben-trong">Docker 2.3 — Getting inside a container</a>). Here are the <strong>four CLI commands</strong> you will reach for every single week:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kafka-topics.sh (Create &amp; inspect logbooks)</div><div class="lz-nsub">Create a topic with explicit <code>--partitions</code> and <code>--replication-factor</code>, list all topics, and inspect PartitionCount, Leader, Replicas, and ISR with <code>--describe</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kafka-console-producer.sh (Write keyed events)</div><div class="lz-nsub">Send lines interactively from stdin; add <code>parse.key=true</code> and <code>key.separator=:</code> so records for the same entity (like <code>room-A101</code>) stay ordered in one partition.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kafka-console-consumer.sh (Read &amp; see offsets)</div><div class="lz-nsub">Pass <code>--from-beginning</code> to read retained history (effective only when the group has no committed offset yet), <code>--group</code> to commit offsets, and print <code>key</code>, <code>partition</code>, and <code>offset</code> so you see exact placement.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kafka-consumer-groups.sh + Kafka UI (Watch lag)</div><div class="lz-nsub">Describe a group to inspect <code>CURRENT-OFFSET</code>, <code>LOG-END-OFFSET</code>, and <code>LAG</code> per partition — then cross-check the exact same numbers visually at <code>http://localhost:8080</code>.</div></div></div>
</div>

<p>Run Commands 1 through 3 in order on your machine for our course project <strong>LabFlow</strong> (booking lab rooms):</p>
<pre><code class="language-bash"><span class="tok-comment"># Command 1: Create topic "labflow.bookings" with 3 partitions and RF=1, then verify metadata</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka:29092 &#92;
  --create --topic labflow.bookings &#92;
  --partitions 3 --replication-factor 1

docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka:29092 --list

docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka:29092 --describe --topic labflow.bookings

<span class="tok-comment"># Command 2: Produce 6 initial keyed JSON events (format: key:value, press Ctrl+D when done)</span>
docker exec -it kafka /opt/kafka/bin/kafka-console-producer.sh &#92;
  --bootstrap-server kafka:29092 &#92;
  --topic labflow.bookings &#92;
  --reader-property parse.key=true &#92;
  --reader-property key.separator=:
<span class="tok-comment"># Paste 6 lines (one per line, then press Ctrl+D to exit producer):</span>
<span class="tok-comment"># room-A101:{"bookingId":"BK-01","user":"khanh"}</span>
<span class="tok-comment"># room-B204:{"bookingId":"BK-02","user":"lan"}</span>
<span class="tok-comment"># room-A101:{"bookingId":"BK-03","user":"minh"}</span>
<span class="tok-comment"># room-C307:{"bookingId":"BK-04","user":"hoa"}</span>
<span class="tok-comment"># room-B204:{"bookingId":"BK-05","user":"nam"}</span>
<span class="tok-comment"># room-A101:{"bookingId":"BK-06","user":"an"}</span>

<span class="tok-comment"># Command 3: Consume from offset 0 inside a named consumer group, printing partition/offset/key</span>
docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh &#92;
  --bootstrap-server kafka:29092 &#92;
  --topic labflow.bookings &#92;
  --group labflow-ui-check &#92;
  --from-beginning &#92;
  --formatter-property print.partition=true &#92;
  --formatter-property print.offset=true &#92;
  --formatter-property print.key=true &#92;
  --formatter-property key.separator=" | "</code></pre>

<p>Once Command 3 finishes printing all 6 records, <strong>press <code>Ctrl+C</code> in the consumer terminal</strong> so <code>labflow-ui-check</code> shuts down cleanly and commits its current offsets (remember: a committed offset stores the <em>next</em> record to read). Now run the producer a <strong>second time</strong> to send 3 more records while the consumer is stopped, and then run Command 4 to inspect the resulting lag:</p>
<pre><code class="language-bash"><span class="tok-comment"># Producer run 2 (ONLY after pressing Ctrl+C on Command 3): send 3 more lines, then press Ctrl+D</span>
docker exec -it kafka /opt/kafka/bin/kafka-console-producer.sh &#92;
  --bootstrap-server kafka:29092 &#92;
  --topic labflow.bookings &#92;
  --reader-property parse.key=true &#92;
  --reader-property key.separator=:
<span class="tok-comment"># Paste 3 more lines:</span>
<span class="tok-comment"># room-A101:{"bookingId":"BK-07","user":"khanh"}</span>
<span class="tok-comment"># room-C307:{"bookingId":"BK-08","user":"hoa"}</span>
<span class="tok-comment"># room-B204:{"bookingId":"BK-09","user":"lan"}</span>

<span class="tok-comment"># Command 4: Inspect consumer group offsets and lag</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server kafka:29092 &#92;
  --describe --group labflow-ui-check</code></pre>

<p><strong>What you will see on your own terminal (run it locally to observe):</strong></p>
<ul>
  <li><code>kafka-topics.sh --describe</code> prints one summary header line (<code>Topic</code>, <code>TopicId</code>, <code>PartitionCount: 3</code>, <code>ReplicationFactor: 1</code>) followed by three rows — one per partition <code>0</code>, <code>1</code>, <code>2</code> — each showing <code>Leader: 1</code>, <code>Replicas: 1</code>, and <code>Isr: 1</code> (because node 1 is our single KRaft broker).</li>
  <li><code>kafka-console-consumer.sh</code> prints every record with its <code>Partition</code>, <code>Offset</code>, <code>Key</code>, and JSON payload. Notice that every record sharing key <code>room-A101</code> lands on the exact same partition with strictly increasing offsets — and remember that real Java CLI clients use <code>murmur2</code> hashing (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>), so the specific partition number on your machine may differ from our toy hash in Demo 2. <strong>Crucial detail about <code>--from-beginning</code>:</strong> this flag only works when the consumer group has <strong>no committed offset yet</strong>. Once <code>labflow-ui-check</code> has committed offsets (each committed offset marks the <em>next</em> record to read — shown as <code>CURRENT-OFFSET</code> below), re-running the same command with <code>--group labflow-ui-check --from-beginning</code> ignores <code>--from-beginning</code> and prints nothing until new records arrive. To replay from offset 0 again, either pass a different <code>--group</code> name or stop the consumer and reset offsets with <code>kafka-consumer-groups.sh --bootstrap-server kafka:29092 --group labflow-ui-check --topic labflow.bookings --reset-offsets --to-earliest --execute</code>.</li>
  <li><code>kafka-consumer-groups.sh --describe</code> prints a table with columns <code>GROUP</code>, <code>TOPIC</code>, <code>PARTITION</code>, <code>CURRENT-OFFSET</code> (the <em>next</em> offset the group will read), <code>LOG-END-OFFSET</code> (the next offset to be written), <code>LAG</code> (<code>LOG-END-OFFSET - CURRENT-OFFSET</code>), <code>CONSUMER-ID</code>, <code>HOST</code>, and <code>CLIENT-ID</code>.</li>
  <li><strong>Inspecting in Kafka UI (<code>http://localhost:8080</code>):</strong> Open your browser and click cluster <code>labflow-local</code>. Check four views: (1) <strong>Brokers</strong> — confirms 1 active broker and KRaft controller status; (2) <strong>Topics → <code>labflow.bookings</code></strong> — shows 3 partitions, segment sizes, and per-partition offsets; (3) <strong>Messages</strong> — lets you search by key/offset and even produce a test JSON message from the browser (handy for debugging, never for production mutations); (4) <strong>Consumers → <code>labflow-ui-check</code></strong> — shows live <code>LAG</code> rising when the consumer stops and dropping back to <code>0</code> when you restart it.</li>
</ul>

<h4>Demo 2 — Simulating the single-node KRaft CLI lifecycle + 2 default-config traps</h4>
<p>This pure Node.js simulation writes real append-only partition log files under <code>tmp/kafka-0-2-cai-dat/</code> (cleaned up automatically in <code>finally</code>) to reproduce all four CLI operations plus two classic first-week mistakes: forgetting <code>--from-beginning</code> (Kafka's default is <code>auto.offset.reset=latest</code>) and keeping <code>auto.create.topics.enable=true</code> when a developer misspells a topic name:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-0-2-cai-dat/02-mo-phong-cli-kraft-vong-doi.mjs</span>
<span class="tok-comment">// Illustrative hash only — real Java/KafkaJS 2.x clients use murmur2 (Lesson 2.2)</span>
produce(topic, key, value) {
  if (!this.topics.has(topic)) {
    if (!this.autoCreateTopics) {
      return { ok: false, error: &#96;UNKNOWN_TOPIC_OR_PARTITION (&#36;{topic})&#96; };
    }
    <span class="tok-comment">// Mirrors Kafka 4.x default num.partitions=1 when auto.create.topics.enable=true</span>
    this.createTopic(topic, this.numPartitionsDefault, 1);
  }
  const meta = this.topics.get(topic);
  const p = chiaPartitionMinhHoa(key, meta.partitions);
  const offset = this._docPartition(topic, p).length;
  fs.appendFileSync(this._logPath(topic, p), JSON.stringify({ offset, partition: p, key, value }) + '&#92;n', 'utf8');
  return { ok: true, partition: p, offset };
}</code></pre>
<pre><code class="language-bash">node chay/kafka-0-2-cai-dat/02-mo-phong-cli-kraft-vong-doi.mjs</code></pre>
<p>Real execution output (measured on the authoring machine — macOS arm64, Node v26.8.1; deterministic across machines):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Vòng đời lệnh CLI trên KRaft 1 node + 2 lỗi cấu hình mặc định ===
[1] kafka-topics --create: topic=labflow.bookings | partitions=3 | rf=1 | node.id=1 (broker,controller)
[2] kafka-console-producer (6 sự kiện đầu có key):
    key=room-A101 -&gt; partition=0 offset=0
    key=room-B204 -&gt; partition=2 offset=0
    key=room-A101 -&gt; partition=0 offset=1
    key=room-C307 -&gt; partition=1 offset=0
    key=room-B204 -&gt; partition=2 offset=1
    key=room-A101 -&gt; partition=0 offset=2
[3] kafka-console-consumer (--from-beginning, group=labflow-ui-check): đọc=6/6 | tổng LAG=0
[4] Producer ghi thêm 3 sự kiện lúc consumer dừng -&gt; kafka-consumer-groups --describe (tổng LAG=3):
    P0: CURRENT-OFFSET=3 | LOG-END-OFFSET=4 | LAG=1
    P1: CURRENT-OFFSET=1 | LOG-END-OFFSET=2 | LAG=1
    P2: CURRENT-OFFSET=2 | LOG-END-OFFSET=3 | LAG=1
[5] HỎNG cấu hình 1 (quên --from-beginning, mặc định auto.offset.reset=latest):
    Nhóm "audit-late" vào sau khi đã có 9 bản ghi -&gt; đọc cũ=0/9 | gửi thêm 1 bản ghi -&gt; đọc mới=1/1 (bỏ sót=9)
[6] HỎNG cấu hình 2 (auto.create.topics.enable=true + gõ nhầm "labflow.booking" thiếu chữ s):
    Topic rác "labflow.booking" tự mọc ra với partitions=1 (nhận 3 bản ghi); consumer nghe "labflow.bookings" nhận 0/3 bản ghi typo (chỉ nhận 4 bản ghi hợp lệ BK-07..BK-10)
    Tổng số topic hiện có trên broker: 2 (labflow.bookings, labflow.booking)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Leaving <code>auto.create.topics.enable=true</code> (broker default) and shipping a typo in a topic name.</strong> Look at Step 6 of Demo 2: the producer accidentally wrote to <code>labflow.booking</code> (missing the trailing <code>s</code>). Instead of throwing an error, the broker politely created a brand-new 1-partition ghost topic and returned success for all 3 writes! Meanwhile, the consumer subscribed to <code>labflow.bookings</code> saw <code>0/3</code> of those events and logged zero errors. Set <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code> in your Compose file right now so typos fail loudly in seconds.</p></div>

<h3>4. Setting up the course lab helpers (cong-cu/) for PostgreSQL and Redis</h3>
<p>Every pure Node.js Kafka simulation in this course runs out of the box with Node 22+ and zero extra services. However, several later lessons run <strong>live experiments</strong> against real databases: <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a> tests idempotent consumers using PostgreSQL <code>UNIQUE</code> constraints, <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a> streams real WAL changes with PostgreSQL logical decoding (<code>wal_level=logical</code> and <code>test_decoding</code> — see <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2</a>), and <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Lesson 0.1</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Lesson 10.1</a> compare Kafka against live Redis Streams (<a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2</a>).</p>
<p>To keep those labs safe and spotless — never touching your real personal databases — the course uses two tiny helper modules in a <code>cong-cu/</code> folder at your workspace root. Each helper starts a disposable local instance bound strictly to <code>127.0.0.1</code> on an isolated port, then stops the process and deletes its temporary directory inside <code>finally</code>. Create <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> verbatim as shown below:</p>

<h4>Helper 1 — <code>cong-cu/pg-tam.mjs</code> (disposable local PostgreSQL cluster)</h4>
<pre><code class="language-javascript">// cong-cu/pg-tam.mjs — bật một cụm PostgreSQL TẠM (chỉ TCP 127.0.0.1, không unix socket) cho demo, tắt + xoá khi xong. Dựng 06/12/2026.
//   import { batPgTam, taoReplica } from '../../cong-cu/pg-tam.mjs';
//   const pg = await batPgTam(20010);                                  // cổng TRONG dải của khoá; mặc định PostgreSQL 14 (bản trên PATH)
//   const pg18 = await batPgTam(20011, { phienBan: 18 });              // PostgreSQL 18 (bản ở /opt/homebrew/opt/postgresql@18/bin)
//   const pg2 = await batPgTam(20012, { conf: ['wal_level=replica', 'archive_mode=on', "archive_command='cp %p /duong/dan/%f'"] });
//   console.log(pg.psql('SELECT version();'));                         // chạy psql đồng bộ, trả stdout (đã trim); lỗi SQL ⇒ ném lỗi kèm stderr
//   pg.psql('…', { db: 'labflow' }) ; pg.chay('pgbench', ['-i', '-s', '5', 'postgres'])   // chạy công cụ cùng phiên bản (tự thêm -h/-p/-U)
//   const rep = await taoReplica(pg, 20013);                           // pg_basebackup -R ⇒ bản sao streaming chạy ở cổng 20013
//   … demo …
//   await rep.tat(); await pg.tat();                                   // LUÔN tắt (đặt trong finally) — tắt nhanh (SIGINT) rồi xoá thư mục dữ liệu
// Thư mục dữ liệu: &lt;thư mục làn&gt;/tmp/pg-&lt;cổng&gt;-&lt;ngẫu nhiên&gt;/ (giữ lại sau khi tắt nếu batPgTam(…, { giu: true })).
// pg.thuMuc = thư mục dữ liệu; pg.bin(ten) = đường dẫn tuyệt đối tới công cụ cùng phiên bản (pg_ctl, pg_basebackup, pg_upgrade, pgbench…).
// Người dùng siêu cấp: postgres, xác thực trust (CHỈ cho lab trên máy — production KHÔNG BAO GIỜ trust).
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const LAN = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// Thư mục chứa postgres/initdb/psql: biến môi trường PG_BIN (hoặc PG_BIN_14 / PG_BIN_18) thắng; không có thì thử thư mục Homebrew,
// cuối cùng hỏi &#96;pg_config --bindir&#96; của bản PostgreSQL trên PATH (Linux: /usr/lib/postgresql/&lt;bản&gt;/bin; Windows: …&#92;&#92;PostgreSQL&#92;&#92;&lt;bản&gt;&#92;&#92;bin).
function timBin(phienBan) {
  const env = process.env[&#96;PG_BIN_&#36;{phienBan}&#96;] || (phienBan === 14 || !phienBan ? process.env.PG_BIN : undefined);
  if (env) return env;
  const brew = &#96;/opt/homebrew/opt/postgresql@&#36;{phienBan}/bin&#96;;
  if (phienBan &amp;&amp; fs.existsSync(&#96;&#36;{brew}/postgres&#96;)) return brew;
  try { return execFileSync('pg_config', ['--bindir'], { encoding: 'utf8' }).trim(); } catch {}
  throw new Error(&#96;không tìm thấy PostgreSQL &#36;{phienBan ?? ''} — đặt PG_BIN=&lt;thư mục chứa postgres, initdb, psql&gt;&#96;);
}
const ngu = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function khoiDong(bin, thuMuc, port, conf) {
  const args = ['-D', thuMuc, '-p', String(port), '-c', 'listen_addresses=127.0.0.1', '-c', 'unix_socket_directories=', ...conf.flatMap((c) =&gt; ['-c', c])];
  const p = spawn(&#96;&#36;{bin}/postgres&#96;, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  return { p, log: () =&gt; log };
}
async function choSan(bin, port, tt) {
  const han = Date.now() + 20000;
  for (;;) {
    try { execFileSync(&#96;&#36;{bin}/pg_isready&#96;, ['-h', '127.0.0.1', '-p', String(port), '-q']); return; } catch {}
    if (/E&#80;ERM|Operation not permitted/.test(tt.log())) { tt.p.kill('SIGINT'); throw new Error('Kết nối/khởi động PostgreSQL bị SANDBOX chặn (E&#80;ERM) — không phải lỗi demo; chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (tt.p.exitCode !== null || Date.now() &gt; han) { tt.p.kill('SIGINT'); throw new Error('postgres không lên: ' + tt.log().slice(-600)); }
    await ngu(100);
  }
}
function vo(bin, thuMuc, port, tt, giu) {
  const coBan = ['-h', '127.0.0.1', '-p', String(port), '-U', 'postgres'];
  return {
    port, thuMuc, url: &#96;postgresql://postgres@127.0.0.1:&#36;{port}/postgres&#96;,
    bin: (ten) =&gt; &#96;&#36;{bin}/&#36;{ten}&#96;,
    log: () =&gt; tt.log(),
    psql(sql, { db = 'postgres', them = [] } = {}) {
      try { return execFileSync(&#96;&#36;{bin}/psql&#96;, [...coBan, '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', ...them, '-d', db, '-c', sql], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
      catch (e) { throw new Error(&#96;psql lỗi: &#36;{String(e.stderr || e.message).trim()}&#96;); }
    },
    chay(ten, args = [], { coBanTruoc = true } = {}) {
      return execFileSync(&#96;&#36;{bin}/&#36;{ten}&#96;, coBanTruoc ? [...coBan, ...args] : args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    },
    tat: () =&gt; new Promise((r) =&gt; {
      const xong = () =&gt; { if (!giu) fs.rmSync(thuMuc, { recursive: true, force: true }); r(); };
      if (tt.p.exitCode !== null) return xong();
      tt.p.once('exit', xong); tt.p.kill('SIGINT');   // SIGINT = fast shutdown
    }),
  };
}
export async function batPgTam(port, { phienBan = 14, conf = [], giu = false } = {}) {
  const bin = timBin(phienBan);
  fs.mkdirSync(&#96;&#36;{LAN}/tmp&#96;, { recursive: true });
  const thuMuc = &#96;&#36;{LAN}/tmp/pg-&#36;{port}-&#36;{crypto.randomBytes(3).toString('hex')}&#96;;
  execFileSync(&#96;&#36;{bin}/initdb&#96;, ['-D', thuMuc, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C', '--no-sync'], { stdio: 'ignore' });
  const tt = khoiDong(bin, thuMuc, port, conf);
  await choSan(bin, port, tt);
  return vo(bin, thuMuc, port, tt, giu);
}
// taoReplica(chinh, cổng) — bản sao streaming của cụm &#96;chinh&#96; (cùng phiên bản), dựng bằng pg_basebackup -R (tự ghi primary_conninfo + standby.signal).
export async function taoReplica(chinh, port, { conf = [], giu = false } = {}) {
  const bin = path.dirname(chinh.bin('postgres'));
  const thuMuc = &#96;&#36;{LAN}/tmp/pg-&#36;{port}-&#36;{crypto.randomBytes(3).toString('hex')}&#96;;
  execFileSync(&#96;&#36;{bin}/pg_basebackup&#96;, ['-h', '127.0.0.1', '-p', String(chinh.port), '-U', 'postgres', '-D', thuMuc, '-R', '-X', 'stream', '--no-sync'], { stdio: 'ignore' });
  fs.chmodSync(thuMuc, 0o700);
  const tt = khoiDong(bin, thuMuc, port, conf);
  await choSan(bin, port, tt);
  return vo(bin, thuMuc, port, tt, giu);
}</code></pre>

<p><strong>Pointing <code>pg-tam.mjs</code> to your local PostgreSQL (or using Docker instead):</strong> <code>timBin()</code> checks <code>PG_BIN</code> first, then Homebrew paths, then <code>pg_config --bindir</code>. On macOS with Homebrew PostgreSQL 16 you can run <code>PG_BIN=/opt/homebrew/opt/postgresql@16/bin node your-demo.mjs</code>; on Ubuntu/Debian use <code>PG_BIN=/usr/lib/postgresql/16/bin</code>; on Windows PowerShell set <code>&#36;env:PG_BIN="C:&#92;Program Files&#92;PostgreSQL&#92;16&#92;bin"</code>. Prefer not to install PostgreSQL natively? Run a disposable Docker container with logical WAL enabled instead: <code>docker run --rm -p 127.0.0.1:20012:5432 -e POSTGRES_HOST_AUTH_METHOD=trust postgres:16 -c wal_level=logical</code> (dev-only — never use <code>trust</code> authentication in staging or production).</p>

<h4>Helper 2 — <code>cong-cu/redis-tam.mjs</code> (disposable local Redis server)</h4>
<pre><code class="language-javascript">// cong-cu/redis-tam.mjs — bật một redis-server TẠM (chỉ 127.0.0.1, không lưu đĩa) cho demo, tắt khi xong.
//   import { batRedisTam } from '../../cong-cu/redis-tam.mjs';
//   const r = await batRedisTam(20020);            // cổng trong dải của khoá
//   const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };   // BullMQ Worker BẮT BUỘC maxRetriesPerRequest: null
//   … demo …
//   await r.tat();                                  // LUÔN tắt (đặt trong finally)
// Tham số thêm: batRedisTam(cong, ['--maxmemory', '2mb', '--maxmemory-policy', 'noeviction']) để demo bộ nhớ/chính sách đẩy khoá.
import { spawn } from 'node:child_process';
import net from 'node:net';
export async function batRedisTam(port, them = []) {
  const p = spawn('redis-server', ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes', ...them], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  const han = Date.now() + 5000;
  for (;;) {
    const ok = await new Promise((r) =&gt; { const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); }); c.on('error', (e) =&gt; r(e.code)); });
    if (ok === true) break;
    if (ok === 'E&#80;ERM') { p.kill(); throw new Error('Kết nối 127.0.0.1 bị SANDBOX chặn (E&#80;ERM) — đây không phải lỗi của demo; phải chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server không lên: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}</code></pre>
<p>Notice the flags in <code>redis-tam.mjs</code>: <code>--bind 127.0.0.1</code> keeps Redis strictly local, while <code>--save "" --appendonly no</code> disables RDB/AOF disk writes so your temp folder stays clean. If you do not have <code>redis-server</code> installed locally, you can run <code>docker run --rm -p 127.0.0.1:20022:6379 redis:8.2</code> (matching Redis 8.2.2 used in Demo 3 and later Streams lessons) and pass <code>REDIS_URL=redis://127.0.0.1:20022</code> to demos that support it (such as Demo 2 in Lesson 0.1). Note also that scripts importing <code>ioredis</code> need <code>npm install ioredis</code> once in your local lab workspace.</p>

<h4>Demo 3 — Live smoke-test of your local lab environment (Node.js + real Redis 8.2.2 + PostgreSQL binary check)</h4>
<p>Run this verification script to confirm your Node.js runtime, PostgreSQL binary path for <code>pg-tam.mjs</code>, and a live temporary Redis instance booted through <code>cong-cu/redis-tam.mjs</code> (port <code>20022</code>) all work and clean up cleanly:</p>
<pre><code class="language-bash">node chay/kafka-0-2-cai-dat/03-kiem-tra-cong-cu-pg-redis.mjs</code></pre>
<p>Real execution output (measured on the authoring machine — macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, <code>ioredis</code> 5.11.1; version strings and paths on your machine will reflect your local installation):</p>
<div class="out">=== Demo 3: Kiểm tra môi trường lab (Node.js + cong-cu/redis-tam.mjs + đường dẫn PG_BIN) ===
[Node.js]    version=v26.8.1 | platform=darwin (arm64)
[PostgreSQL] PG_BIN=/opt/homebrew/opt/postgresql@14/bin
[PostgreSQL] postgres (PostgreSQL) 14.19 (Homebrew) | psql (PostgreSQL) 14.19 (Homebrew) -&gt; sẵn sàng cho cong-cu/pg-tam.mjs
[Redis]      127.0.0.1:20022 -&gt; PING=PONG | XADD=2 | XLEN(labflow:smoke)=2
[Redis]      Bản ghi đọc lại được từ stream: 2/2 (booking.created -&gt; booking.confirmed)
=&gt; Bộ công cụ lab đã sẵn sàng; tiến trình Redis tạm sẽ tự tắt trong khối finally.</div>

<p>On your own machine, you can also run a quick 6-line check of <code>batPgTam</code> with logical WAL enabled (this snippet is not executed here in this run because shared-memory slots on the shared authoring host were saturated; run it directly on your laptop after saving <code>cong-cu/pg-tam.mjs</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Run locally after saving cong-cu/pg-tam.mjs (verifies wal_level=logical for Chapter 7 CDC)</span>
import { batPgTam } from './cong-cu/pg-tam.mjs';
const pg = await batPgTam(20012, { conf: ['wal_level=logical'] });
try {
  console.log(pg.psql('SHOW server_version;'), '|', pg.psql('SHOW wal_level;'));
} finally {
  await pg.tat();
}</code></pre>

<h3>5. "What if" scenarios, real incidents, and the attacker's angle</h3>
<ul>
  <li><strong>What if I run <code>docker compose down -v</code> instead of <code>docker compose down</code>?</strong> Plain <code>down</code> stops and removes containers while preserving the named volume <code>kafka_data</code> — your topics and offsets are still there next time you run <code>up -d</code>. Adding <code>-v</code> wipes <code>kafka_data</code> completely. Use <code>down -v</code> only when you deliberately want a clean-slate reset.</li>
  <li><strong>What if I edit <code>CLUSTER_ID</code> after Kafka has already started once?</strong> On first boot, Kafka formats <code>/var/lib/kafka/data</code> and writes <code>CLUSTER_ID</code> into <code>meta.properties</code>. If you later change <code>CLUSTER_ID</code> while reusing the same volume, Kafka refuses to boot with a cluster-ID mismatch error to protect you from accidentally mixing data from two clusters. Keep <code>CLUSTER_ID</code> fixed in your Compose file (or wipe the dev volume with <code>docker compose down -v</code> when changing it).</li>
  <li><strong>What if port <code>9092</code> or <code>8080</code> is already taken on my laptop?</strong> Change the <em>host</em> side of the port mapping — for example <code>"127.0.0.1:19092:9092"</code> — <strong>and</strong> update <code>KAFKA_ADVERTISED_LISTENERS</code> to <code>PLAINTEXT_HOST://localhost:19092</code>. Changing only <code>ports:</code> without updating <code>KAFKA_ADVERTISED_LISTENERS</code> breaks Step 2 of the handshake!</li>
</ul>

<div class="callout danger"><p><strong>Attacker's angle (hypothetical scenario) — copying a dev Compose file onto a public staging VPS.</strong> Suppose a developer copies a local <code>docker-compose.yml</code> (<code>PLAINTEXT</code> without authentication, port <code>9092</code> and Kafka UI port <code>8080</code> bound to <code>0.0.0.0</code>) onto a cloud VPS with a public IP "just for a quick weekend demo." Automated port scanners find exposed Kafka and Kafka UI ports quickly. With zero auth, an attacker can list every topic, read customer PII sitting in retained logs, inject fake <code>payment.completed</code> events, or delete entire topics with two clicks in Kafka UI. <strong>How to defend:</strong> (1) bind local Docker ports strictly to <code>127.0.0.1:9092:9092</code> and <code>127.0.0.1:8080:8080</code> so an unauthenticated dev broker never listens on a public network interface; (2) never share brokers, keys, or credentials between local dev and staging/production — a separate operational failure class shown by a common real-world incident, where running dev/test locally with real production R2 keys left test files on the production bucket and triggered real report emails to fake addresses, leading them to enforce a storage + email sandbox outside production; (3) enable TLS encryption, SASL authentication, and per-service ACLs on every shared cluster (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), and place Kafka UI behind VPN + SSO.</p></div>

<p><strong>Real-world engineering reference:</strong> In Cloudflare's engineering blog post <a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">"Using Apache Kafka to process 1 trillion inter-service messages"</a> (July 19, 2022), Cloudflare notes that they have operated Kafka in production since 2014 across 14 separate Kafka clusters (~330 nodes across multiple data centers), and that their Messagebus cluster enforces a single Protobuf message type per topic. In their follow-up post <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">"Intelligent, automatic restarts for unhealthy Kafka consumers"</a> (January 24, 2023), Cloudflare shares a separate lesson for Kubernetes-hosted consumers: a liveness check that only verifies whether the consumer is still connected to the broker misses stuck consumers, so Cloudflare switched to checking consumer offset/lag progress (whether committed offsets keep advancing) so Kubernetes can automatically restart stuck consumers. (Note that this is a consumer-side liveness problem — distinct from the broker <code>healthcheck</code> in our Compose file, where <code>kafka-broker-api-versions.sh</code> simply verifies that the broker itself is answering the Kafka protocol before starting <code>kafka-ui</code>.)</p>

<h3>How companies do this in practice</h3>
<ul>
  <li><strong>No clicking "Create Topic" in Kafka UI on staging or production:</strong> Teams define topics declaratively in Git (using Terraform, Helm/Strimzi CRDs, or GitOps pipelines) so every topic goes through code review for naming conventions, partition count, <code>retention.ms</code>, and a clear owning team.</li>
  <li><strong><code>auto.create.topics.enable=false</code> everywhere past personal playgrounds:</strong> Disabling auto-creation guarantees that a misspelled topic name in a microservice config fails immediately in staging/CI instead of silently spawning a 1-partition ghost topic.</li>
  <li><strong>Pinned image tags + idempotent <code>kafka-init</code> container in team Compose files:</strong> Repositories pin exact tags like <code>apache/kafka:4.4.0</code> (never floating <code>:latest</code> for the broker) and often include a one-shot init service that runs <code>kafka-topics.sh --create --if-not-exists</code> after <code>condition: service_healthy</code>, so a new intern runs one command and gets every topic ready.</li>
  <li><strong>Clear separation of dev, CI, and production topologies:</strong> Laptops run 1-node KRaft (<code>RF=1</code>); automated integration tests spin up throwaway Kafka containers via <strong>Testcontainers</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a> and <a href="/courses/docker/learn?lessonSlug=dk-13-3-db-that-cho-test">Docker 13.3</a>); production clusters run at least 3 brokers with an odd-numbered KRaft controller quorum, <code>replication.factor=3</code>, <code>min.insync.replicas=2</code>, and <code>acks=all</code>.</li>
  <li><strong>Read-only Kafka UI (or RBAC-gated) in higher environments:</strong> Developers get read-only UI access to inspect consumer lag and sample payloads (with sensitive fields masked), while destructive actions (delete topic, reset offsets) require audited runbooks and elevated permissions.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why does a Kafka 4.x Docker Compose file no longer include a ZooKeeper container?"</strong>
    <br><em>Model answer:</em> Since Apache Kafka 4.0 (2025), ZooKeeper was removed completely and replaced by <strong>KRaft</strong> (Kafka Raft), where Kafka manages its own cluster metadata and controller election natively. That cuts operational complexity in half and simplifies local setup to a single container with <code>process.roles=broker,controller</code>.
    <br><em>Follow-up "why":</em> "Why do we combine <code>broker,controller</code> on a laptop but separate them in large production clusters?" (Resource isolation: metadata Raft heartbeats and elections should not be starved by heavy broker disk/network traffic or JVM pauses.)
    <br><em>Common mistake:</em> Saying "Kafka 4 still uses ZooKeeper internally inside the same container" — wrong, KRaft is a separate Raft-based metadata architecture with no ZooKeeper process at all.</li>
  <li><strong>[Intern / Fresher → 1 year] "When running Kafka in Docker, port 9092 is open on localhost, yet my app or Kafka UI fails to connect. What is happening?"</strong>
    <br><em>Model answer:</em> Kafka uses a two-step handshake. Step 1 connects to <code>bootstrap.servers</code> to fetch cluster Metadata, which contains the broker's <code>KAFKA_ADVERTISED_LISTENERS</code>. Step 2 reconnects directly to that advertised address. If a single listener advertises <code>kafka:9092</code>, host apps fail DNS resolution; if it advertises <code>localhost:9092</code>, other containers dial themselves and hit <code>ECONNREFUSED</code>. The fix is two listeners: one internal (<code>kafka:29092</code>) and one host-facing (<code>localhost:9092</code>).
    <br><em>Follow-up "why":</em> "What happens if you remap the host port to <code>19092:9092</code> in Compose?" (You must also advertise <code>localhost:19092</code> on the host listener, or Step 2 still sends clients to 9092.)
    <br><em>Common mistake:</em> Blaming Docker firewall rules or adding random <code>network_mode: host</code> hacks without explaining the Metadata response step.</li>
  <li><strong>[1–2 years] "Why do you have to set <code>KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1</code> on a single-node lab, and why disable <code>auto.create.topics.enable</code>?"</strong>
    <br><em>Model answer:</em> Kafka stores consumer group offsets in the internal topic <code>__consumer_offsets</code>. Its multi-broker default expects 3 replicas, which cannot be created on a 1-broker lab, causing consumers to hit <code>GROUP_COORDINATOR_NOT_AVAILABLE</code> and retry endlessly without committing offsets. Disabling <code>auto.create.topics.enable</code> prevents typos in producer/consumer topic names from silently creating 1-partition ghost topics with wrong retention and replication defaults.
    <br><em>Follow-up "why":</em> "What other internal topic needs replication factor 1 if you test Kafka transactions locally?" (<code>__transaction_state</code>, controlled by <code>KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR</code> and <code>KAFKA_TRANSACTION_STATE_LOG_MIN_ISR</code>.)
    <br><em>Common mistake:</em> Confusing <code>default.replication.factor</code> (user topics) with <code>offsets.topic.replication.factor</code> (the internal <code>__consumer_offsets</code> topic).</li>
  <li><strong>[3+ years / Platform] "In production KRaft mode, why do teams deploy 3 or 5 controllers instead of 2?"</strong>
    <br><em>Model answer:</em> Raft consensus requires a strict majority (<code>⌊N/2⌋ + 1</code>) to elect a leader and commit metadata changes. A 2-controller quorum needs 2 votes — losing even 1 node halts metadata writes, making availability <em>worse</em> than a single node. Three controllers tolerate 1 failure; five tolerate 2 failures.
    <br><em>Follow-up "why":</em> "What happens to existing data plane traffic if the active KRaft controller briefly fails over?" (Existing partition leaders continue serving produces/fetches while the remaining quorum elects a new active controller; only metadata changes like topic creation or leader election pause briefly.)
    <br><em>Common mistake:</em> Thinking 2 controllers double fault tolerance like an active-passive web pair.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three local verification demos:</strong> Execute <code>node chay/kafka-0-2-cai-dat/01-mo-phong-advertised-listeners.mjs</code>, <code>node chay/kafka-0-2-cai-dat/02-mo-phong-cli-kraft-vong-doi.mjs</code>, and <code>node chay/kafka-0-2-cai-dat/03-kiem-tra-cong-cu-pg-redis.mjs</code>. In <code>02-mo-phong-cli-kraft-vong-doi.mjs</code>, switch <code>autoCreateTopics</code> from <code>true</code> to <code>false</code> and verify that the typo write to <code>labflow.booking</code> is rejected with <code>UNKNOWN_TOPIC_OR_PARTITION</code> while total topics stays at <code>1</code>.</li>
    <li><strong>Boot your real Kafka 4.4.0 KRaft + Kafka UI stack:</strong> Save the <code>docker-compose.yml</code> from Section 1 in a local folder, run <code>docker compose up -d</code>, and confirm <code>docker compose ps</code> shows <code>kafka</code> as <code>(healthy)</code>.</li>
    <li><strong>Run the 4-command CLI cycle:</strong> Create topic <code>labflow.bookings</code> (3 partitions, RF 1), run <code>kafka-console-producer.sh</code> to send the 6 initial keyed JSON records (<code>BK-01</code>..<code>BK-06</code>), consume them with <code>--group labflow-ui-check --from-beginning</code>, press <code>Ctrl+C</code> to stop the consumer cleanly (so it commits offsets), run <code>kafka-console-producer.sh</code> a second time to send 3 more records (<code>BK-07</code>..<code>BK-09</code>), and then run <code>kafka-consumer-groups.sh --describe --group labflow-ui-check</code>.</li>
    <li><strong>Cross-check in Kafka UI and verify persistence:</strong> Open <code>http://localhost:8080</code>, verify total <code>LAG = 3</code> under <strong>Consumers</strong>, then run <code>docker compose down &amp;&amp; docker compose up -d</code> (without <code>-v</code>) and confirm all 9 messages and the group's committed offsets remain intact in Kafka UI.</li>
    <li><strong>Save <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code></strong> into your workspace so you are ready for Chapters 4, 7, and 10 (plus next up: <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lesson 0.3 — Chapter 0 Lab &amp; Project Milestone 0</a>).</li>
  </ol>
  <p><strong>Done when:</strong> <code>kafka-consumer-groups.sh --describe --group labflow-ui-check</code> shows total <code>LAG = 3</code> (per-partition distribution depends on <code>murmur2</code>), Kafka UI at <code>http://localhost:8080</code> displays cluster <code>labflow-local</code> with all 9 records of <code>labflow.bookings</code> intact after a <code>docker compose down &amp;&amp; up -d</code> restart, and all 3 scripts in <code>chay/kafka-0-2-cai-dat/</code> exit cleanly with code 0.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">KRaft (Kafka Raft)</span><span class="v">Kafka's built-in Raft consensus mode for managing cluster metadata without ZooKeeper (the only mode from Kafka 4.0 onward).</span></div>
  <div class="kv"><span class="k">Broker</span><span class="v">A Kafka server process that stores partition log segments on disk and serves produce/fetch requests from clients.</span></div>
  <div class="kv"><span class="k">Controller</span><span class="v">The KRaft role responsible for cluster metadata, topic/partition creation, and electing partition leaders.</span></div>
  <div class="kv"><span class="k">Bootstrap servers</span><span class="v">Initial broker address(es) a client dials in Step 1 solely to discover cluster Metadata and partition leaders.</span></div>
  <div class="kv"><span class="k">Advertised listeners</span><span class="v">The <code>host:port</code> addresses a broker sends back inside Metadata so clients know where to open Step 2 data connections.</span></div>
  <div class="kv"><span class="k">Topic auto-creation</span><span class="v">Broker setting (<code>auto.create.topics.enable</code>, default <code>true</code>) that silently creates 1-partition topics on write/read; disable to catch typos early.</span></div>
  <div class="kv"><span class="k">Kafka UI</span><span class="v">Web dashboard connected to Kafka over the internal Docker listener to inspect brokers, topics, messages, and consumer group lag.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Apache Kafka 4.4.0 runs purely in KRaft mode</strong> (ZooKeeper was removed in 4.0.0); one container with <code>KAFKA_PROCESS_ROLES=broker,controller</code> is enough for local development.</li>
  <li><strong>Always split Docker listeners into two:</strong> <code>PLAINTEXT_HOST://localhost:9092</code> for apps/CLI on your laptop and <code>PLAINTEXT_INTERNAL://kafka:29092</code> for containers like Kafka UI — because Step 2 of Kafka's handshake reconnects to whatever <code>KAFKA_ADVERTISED_LISTENERS</code> returns.</li>
  <li><strong>Override single-node safety settings:</strong> set <code>KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1</code> (and transaction log RF/min ISR to <code>1</code>) so consumer groups work on 1 broker, and set <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE="false"</code> so misspelled topic names fail loudly.</li>
  <li><strong>Master the 4 bundled CLI tools</strong> (<code>kafka-topics.sh</code>, <code>kafka-console-producer.sh</code>, <code>kafka-console-consumer.sh</code>, <code>kafka-consumer-groups.sh</code>) alongside Kafka UI (<code>http://localhost:8080</code>) to verify partitions, offsets, and lag directly.</li>
  <li><strong>Keep local dev isolated and persistent:</strong> bind Compose ports to <code>127.0.0.1</code> so unauthenticated brokers never leak onto shared Wi-Fi, and mount a named volume at <code>/var/lib/kafka/data</code> so data survives restarts.</li>
  <li><strong>Your full course lab toolkit is now ready:</strong> Docker Compose for Kafka 4.4.0 + Kafka UI, plus verbatim <code>cong-cu/pg-tam.mjs</code> and <code>cong-cu/redis-tam.mjs</code> for upcoming PostgreSQL/CDC and Redis comparisons — next, put all of Section 0 together in <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lesson 0.3 (Chapter 0 Lab &amp; Milestone 0)</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Reference guide for KRaft configuration, broker/producer/consumer defaults, and listener security protocol maps.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/quickstart" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Quickstart (Docker &amp; CLI)</span><span class="lc-sub">Official step-by-step commands for running the apache/kafka Docker image and testing topics, console producer, and console consumer.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/community/downloads/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Downloads &amp; Official Docker Images</span><span class="lc-sub">Current Apache Kafka 4.4.0 release notes, checksums, and official apache/kafka &amp; apache/kafka-native container tags.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent — Introduction to Apache Kafka</span><span class="lc-sub">Clear architecture walkthrough of KRaft controllers, brokers, listeners, and core client workflows.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for initdb, pg_config, psql, and wal_level=logical used by cong-cu/pg-tam.mjs in Chapters 4 and 7.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2 · Dựng cụm Kafka trên máy</span>
<h2>Một tệp Docker Compose, không còn ZooKeeper, và bản đồ hai listener giúp Kafka chạy mượt ngay trên máy</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Bài 0.1</a>, bạn đã hiểu cách cuốn nhật ký chỉ ghi thêm của Apache Kafka thống nhất cả hàng đợi việc lẫn pub/sub nhờ consumer group. Giờ là lúc dựng phòng thí nghiệm ngay trên máy của bạn: một cụm <strong>Apache Kafka 4.4.0</strong> thật chạy chế độ <strong>KRaft</strong> một node kèm <strong>Kafka UI</strong> bằng Docker Compose, cùng bộ công cụ <code>cong-cu/</code> bật PostgreSQL/Redis tạm dùng cho các chương sau. Học xong bài này, bạn sẽ hiểu từng biến môi trường trong tệp Compose, giải mã dứt điểm cái bẫy kinh điển <code>advertised.listeners</code>, dùng thành thạo 4 lệnh CLI cốt lõi và kiểm tra xong toàn bộ môi trường lab.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1 — File compose đầu tiên của bạn</a> và <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3 — depends_on, healthcheck, thứ tự khởi động</a>: cấu trúc YAML của Compose (<code>services</code>, <code>ports</code>, <code>volumes</code>, <code>networks</code>), chờ dịch vụ lên bằng <code>condition: service_healthy</code>, và vì sao mở cổng chưa chắc ứng dụng đã sẵn sàng. Bài này KHÔNG giảng lại cú pháp Docker Compose — mà dành trọn dung lượng cho <strong>những thứ đặc thù của Apache Kafka trong Docker</strong>: cấu hình KRaft một node (<code>apache/kafka:4.4.0</code>), tách listener trong/ngoài container, bộ lệnh CLI đi kèm, Kafka UI và dựng sẵn bộ trợ giúp <code>cong-cu/</code> cho cả khoá.</p></div>

<h3>1. KRaft một node là gì — và tệp docker-compose.yml chuẩn cho Kafka 4.4.0</h3>
<p>Nếu bạn tìm "Kafka Docker Compose" trên mạng, rất nhiều bài viết cũ vẫn bảo bạn phải dựng <em>hai</em> hệ thống riêng: một container <strong>ZooKeeper</strong> cộng một container <strong>Kafka</strong>. Kiến trúc đó đã chính thức khép lại ở Kafka hiện đại. Bắt đầu thử nghiệm từ Kafka 2.8 (KIP-500), sẵn sàng cho production từ Kafka 3.3, và <strong>bỏ hẳn ZooKeeper từ Apache Kafka 4.0.0</strong> (phát hành 18/03/2025), Kafka nay chạy thuần chế độ <strong>KRaft</strong> (Kafka Raft — cơ chế đồng thuận tự quản metadata tích hợp sẵn). Phiên bản hiện hành dùng xuyên suốt khoá học là <strong>Apache Kafka 4.4.0</strong> (phát hành 22/10/2026) với ảnh Docker chính chủ <code>apache/kafka:4.4.0</code> (bên cạnh bản khởi động nhanh <code>apache/kafka-native:4.4.0</code>).</p>
<p>Hãy liên tưởng đời thường: hồi còn ZooKeeper, Kafka giống một nhà kho chứa sổ sách (<strong>broker</strong> — máy chủ lưu nhật ký và phục vụ ghi/đọc) nhưng phải thuê thêm một phòng hành chính riêng kế bên (ZooKeeper) chỉ để giữ danh sách nhân sự và bầu tổ trưởng. Với <strong>KRaft</strong>, chính cụm Kafka tự họp bầu tổ trưởng (<strong>controller</strong> — nút quản lý metadata và bầu leader cho partition) bằng giao thức Raft. Trên máy cá nhân để học và lập trình, ta cho một container duy nhất kiêm cả hai vai <code>broker,controller</code> — nhẹ RAM và lên rất nhanh. (Trên production thì KHÔNG gộp vào một máy vì hỏng 1 máy là chết cả cụm — bạn sẽ học cụm nhiều broker ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a> và nhân bản ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>.)</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Máy Host (máy bạn)</span><span class="lz-v">Terminal, ứng dụng Node.js (KafkaJS) hay Spring Boot gọi vào <code>localhost:9092</code> (<code>PLAINTEXT_HOST</code>). Trình duyệt mở Kafka UI tại <code>http://localhost:8080</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Mạng Docker nội bộ</span><span class="lz-v">Mạng bridge riêng của Compose. Container <code>kafka-ui</code> (và các backend chạy trong container) gọi Kafka qua <code>kafka:29092</code> (<code>PLAINTEXT_INTERNAL</code>), tuyệt đối không dùng <code>localhost</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Kafka 4.4.0 (KRaft)</span><span class="lz-v">Một container <code>apache/kafka:4.4.0</code> kiêm <code>broker,controller</code>, cổng bầu chọn controller <code>9093</code>, có <code>healthcheck</code> hỏi thật giao thức Kafka.</span></div>
  <div class="lz-layer"><span class="lz-k">Named volume</span><span class="lz-v"><code>kafka_data</code> gắn vào <code>/var/lib/kafka/data</code> (<code>KAFKA_LOG_DIRS</code>) để topic, offset và tệp segment trên đĩa không bốc hơi khi <code>docker compose down</code>.</span></div>
</div>

<p>Tạo một thư mục cho lab Kafka trên máy bạn (ví dụ <code>kafka-lab/</code>) rồi lưu tệp <code>docker-compose.yml</code> dưới đây. Chú ý hai chi tiết chủ ý: (1) cổng được gắn vào <code>127.0.0.1</code> thay vì mở trần ra <code>0.0.0.0</code> để broker dev không mật khẩu của bạn không bao giờ bị lộ ra mạng Wi-Fi trường hay quán cà phê; (2) Kafka UI tạm dùng tag <code>ghcr.io/kafbat/kafka-ui:latest</code> để thử nhanh trên máy cá nhân (khi đưa vào repo nhóm thì nhớ ghim một tag phiên bản cụ thể kiểm trên kho chính thức, như mục "Ở công ty làm thế nào" bên dưới). Lưu ý ảnh Kafka UI này chưa được kiểm chạy khi soạn bài; nếu cổng <code>8080</code> không lên, hãy xem <code>docker compose logs kafka-ui</code> trước khi nghi cấu hình Kafka. <em>(Đoạn YAML này không chạy trong bài — cần Docker ở máy bạn; hành vi bắt tay listener và vòng đời CLI tương đương được chạy thật ở Demo 1 và Demo 2 phía dưới.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Apache Kafka 4.4.0 (KRaft 1 node) + Kafka UI cho máy dev</span>
services:
  kafka:
    image: apache/kafka:4.4.0
    container_name: kafka
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      <span class="tok-comment"># 1. Định danh KRaft &amp; gộp 2 vai (broker + controller trên cùng 1 node dev)</span>
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka:9093
      CLUSTER_ID: "MkU3OEVBNTcwNTJENDM2Qk"

      <span class="tok-comment"># 2. Hai listener tách biệt: nội bộ mạng Docker (29092) vs máy Host (9092) + controller (9093)</span>
      KAFKA_LISTENERS: PLAINTEXT_INTERNAL://0.0.0.0:29092,PLAINTEXT_HOST://0.0.0.0:9092,CONTROLLER://0.0.0.0:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT_INTERNAL://kafka:29092,PLAINTEXT_HOST://localhost:9092
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT_INTERNAL:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT_INTERNAL

      <span class="tok-comment"># 3. Bắt buộc hạ hệ số nhân bản topic nội bộ về 1 khi chỉ có 1 broker</span>
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: 0

      <span class="tok-comment"># 4. Chặn tạo topic tự động khi gõ nhầm &amp; neo thư mục dữ liệu vào named volume</span>
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"
      KAFKA_LOG_DIRS: /var/lib/kafka/data
    volumes:
      - kafka_data:/var/lib/kafka/data
    healthcheck:
      test: ["CMD-SHELL", "/opt/kafka/bin/kafka-cluster.sh api-versions --bootstrap-server localhost:9092 &gt; /dev/null 2&gt;&amp;1"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 15s

  kafka-ui:
    image: ghcr.io/kafbat/kafka-ui:latest
    container_name: kafka-ui
    depends_on:
      kafka:
        condition: service_healthy
    ports:
      - "127.0.0.1:8080:8080"
    environment:
      KAFKA_CLUSTERS_0_NAME: labflow-local
      KAFKA_CLUSTERS_0_BOOTSTRAPSERVERS: kafka:29092
      DYNAMIC_CONFIG_ENABLED: "true"

volumes:
  kafka_data:</code></pre>

<p>Đừng bao giờ dán tệp Compose mà không hiểu từng dòng. Bảng dưới giải mã từng biến môi trường cốt lõi để khi có lỗi bạn biết ngay phải sửa dòng nào:</p>
<table>
  <thead>
    <tr>
      <th>Biến môi trường</th>
      <th>Vai trò trong Kafka 4.4.0</th>
      <th>Hỏng ra sao nếu đặt sai trên 1 node</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>KAFKA_NODE_ID</code> &amp; <code>KAFKA_PROCESS_ROLES</code></td>
      <td>Gán số định danh <code>1</code> và bật cả hai vai <code>broker</code> (phục vụ client) lẫn <code>controller</code> (quản lý metadata cụm).</td>
      <td>Quên vai <code>controller</code> thì không có nút controller nào lắng nghe trên cổng <code>9093</code> — log container liên tục báo lỗi kết nối controller quorum, <code>kafka</code> không bao giờ sang trạng thái <code>(healthy)</code> và client chờ tới hết hạn (timeout).</td>
    </tr>
    <tr>
      <td><code>KAFKA_CONTROLLER_QUORUM_VOTERS</code></td>
      <td>Danh sách các nút có quyền bỏ phiếu controller dạng <code>id@host:port</code> (<code>1@kafka:9093</code>).</td>
      <td>Sai cổng hoặc sai ID làm Raft không bầu được controller lúc khởi động.</td>
    </tr>
    <tr>
      <td><code>CLUSTER_ID</code></td>
      <td>Chuỗi UUID mã hoá Base64 định danh cụm KRaft trên đĩa (có thể tự sinh bằng <code>kafka-storage.sh random-uuid</code>). Trước khi chạy lần đầu, KRaft bắt buộc phải định dạng thư mục log (<code>kafka-storage.sh format</code>) bằng mã cụm này và ghi vào tệp <code>meta.properties</code>; ảnh chính thức <code>apache/kafka</code> tự chạy bước format này ở lần khởi động đầu tiên khi volume trống, còn các lần sau chỉ kiểm tra khớp.</td>
      <td>Đổi <code>CLUSTER_ID</code> trong khi vẫn giữ volume <code>kafka_data</code> cũ khiến broker từ chối khởi động vì lệch mã cụm so với <code>meta.properties</code>.</td>
    </tr>
    <tr>
      <td><code>KAFKA_LISTENERS</code></td>
      <td>Giao diện mạng và cổng thực tế mà broker mở bên trong container (<code>0.0.0.0</code> để nhận kết nối từ mạng Docker và từ cổng map ra Host).</td>
      <td>Gắn <code>localhost</code> bên trong container sẽ chặn sạch kết nối từ máy Host và từ container khác.</td>
    </tr>
    <tr>
      <td><code>KAFKA_ADVERTISED_LISTENERS</code></td>
      <td>Địa chỉ <code>host:port</code> in trên "tấm danh thiếp" mà broker gửi ngược cho client trong gói phản hồi Metadata.</td>
      <td>Quảng bá <code>kafka:29092</code> cho app trên Host gây lỗi DNS; quảng bá <code>localhost:9092</code> cho container gây từ chối kết nối (chứng minh ở Demo 1).</td>
    </tr>
    <tr>
      <td><code>KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1</code></td>
      <td>Hệ số nhân bản cho topic nội bộ <code>__consumer_offsets</code> (cùng hai biến <code>TRANSACTION_STATE_LOG_*</code> đặt về <code>1</code>).</td>
      <td>Mặc định cho cụm nhiều máy đòi 3 broker; để nguyên <code>3</code> trên lab 1 broker làm Kafka không tạo được topic <code>__consumer_offsets</code> (log broker báo hệ số nhân bản vượt quá số broker hiện có), khiến client gặp <code>GROUP_COORDINATOR_NOT_AVAILABLE</code> (hoặc <code>COORDINATOR_NOT_AVAILABLE</code>) rồi retry mãi — triệu chứng: consumer treo im không nhận được bản ghi nào và cũng không báo lỗi rõ ra màn hình.</td>
    </tr>
    <tr>
      <td><code>KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: 0</code></td>
      <td>Bỏ 3 giây chờ mặc định trước lượt rebalance đầu tiên khi một consumer group mới khởi chạy.</td>
      <td>Không chết, nhưng mỗi lần chạy thử CLI hoặc test cục bộ đều phải ngồi đợi thêm 3 giây thừa.</td>
    </tr>
    <tr>
      <td><code>KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code></td>
      <td>Tắt hành vi mặc định của Kafka 4.x (<code>true</code>) để broker không tự đẻ topic 1 partition khi ai đó gõ sai tên.</td>
      <td>Để <code>true</code> sẽ che giấu lỗi gõ nhầm tên topic, làm tin rơi vào "topic ma" (tái hiện ở Demo 2).</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><strong>Nhắc thực tế từ cuongthai.com:</strong> Hệ thống cuongthai.com chạy Next.js, Express, PostgreSQL và Redis trên một VPS 6 GB RAM duy nhất, còn việc build ảnh Docker phải đẩy về một máy build riêng vì build trực tiếp trên VPS từng bị hệ điều hành giết hết RAM (<code>exit 137</code>) và đĩa tụt còn 1,8 GB ngày 18/08/2026. Nguyên tắc kỷ luật tài nguyên y hệt ở đây: hãy chạy cụm Kafka KRaft + Kafka UI này trên <strong>máy cá nhân để học và làm dự án cuối khoá</strong>, tuyệt đối không nhét thêm Kafka vào cùng một VPS 6 GB đang chạy PostgreSQL production. Nếu máy học hơi ít RAM, nhớ gắn giới hạn bộ nhớ trong Compose (xem lại <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5 — Giới hạn, chính sách khởi động lại và healthcheck</a>).</div>

<h3>2. Bài toán hai địa chỉ: vì sao KAFKA_ADVERTISED_LISTENERS làm người mới kẹt hàng giờ</h3>
<p>Đây là cảnh mà gần như ai dựng Kafka bằng Docker lần đầu cũng gặp: bạn gõ lệnh kiểm tra cổng <code>localhost:9092</code> thấy mở rõ ràng, vậy mà vừa chạy app Node.js hay mở Kafka UI là báo lỗi <code>ENOTFOUND kafka</code> hoặc <code>ECONNREFUSED 127.0.0.1:9092</code>. Vì sao cổng mở mà vẫn không gọi được?</p>
<p>Bởi vì kết nối tới Kafka là một cuộc <strong>bắt tay hai bước</strong>, hệt như bạn gọi tới <strong>tổng đài tiếp tân</strong> (<code>bootstrap.servers</code> — máy chủ khởi điểm) để hỏi số máy lẻ của phòng đang giữ cuốn sổ bạn cần (leader của partition). Ở Bước 1, client chỉ gọi tới <code>bootstrap.servers</code> để hỏi: <em>"Ai đang giữ các partition, và tôi gọi tới địa chỉ nào?"</em>. Broker mở sổ ra và trao cho bạn một <strong>tấm danh thiếp</strong> — chính là giá trị trong <code>KAFKA_ADVERTISED_LISTENERS</code> tương ứng với cổng bạn vừa đi vào. Ở Bước 2, client <strong>bỏ qua</strong> địa chỉ gọi ban đầu và mở kết nối TCP mới thẳng tới địa chỉ in trên tấm danh thiếp đó!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gọi tổng đài (Bootstrap)</span><span class="lz-d">App trên Host gọi <code>localhost:9092</code> (vào cửa <code>PLAINTEXT_HOST</code>). Container Kafka UI gọi <code>kafka:29092</code> (vào cửa <code>PLAINTEXT_INTERNAL</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nhận danh thiếp (Metadata)</span><span class="lz-d">Broker tra <code>KAFKA_ADVERTISED_LISTENERS</code> theo đúng cửa vừa nhận: trả <code>localhost:9092</code> cho máy Host, trả <code>kafka:29092</code> cho Kafka UI.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Client tự phân giải &amp; nối lại</span><span class="lz-d">Mỗi client tự mở kết nối dữ liệu tới địa chỉ ghi trên danh thiếp. Cả hai chỉ thông khi mỗi bên nhận đúng địa chỉ đi được từ mạng của chính nó.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghi &amp; đọc bản ghi</span><span class="lz-d">Dữ liệu đi thẳng tới leader partition; offset ghi vào <code>__consumer_offsets</code>; tệp segment nằm bền trong volume <code>kafka_data</code>.</span></div>
</div>

<h4>Demo 1 — Mô phỏng cuộc bắt tay 2 bước bootstrap + advertised.listeners (và 3 kiểu cấu hình hỏng)</h4>
<p>Chạy mô phỏng thuần Node.js dưới đây (Node 22+, không cần cài gói) để nhìn tận mắt cảnh Bước 1 thành công 100% nhưng Bước 2 nổ sạch khi cấu hình sai listener — kèm kiểm chứng mất dữ liệu nếu quên gắn named volume lúc tái tạo container:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-0-2-cai-dat/01-mo-phong-advertised-listeners.mjs</span>
<span class="tok-comment">// Bước 1: client gọi bootstrap.servers -&gt; broker trả Metadata chứa advertisedHostPort</span>
const meta = broker.hoiMetadata(c.congContainer);
<span class="tok-comment">// Bước 2: client BẮT BUỘC mở kết nối dữ liệu tới địa chỉ quảng bá từ chính ngữ cảnh mạng của nó</span>
const b2 = mang.giaiDuoc(meta.advertisedHostPort);
if (!b2.ok) {
  loiBuoc2++;
  mauLoi = &#96;Metadata trả "&#36;{meta.advertisedHostPort}" -&gt; &#36;{b2.maLoi}&#96;;
}</code></pre>
<pre><code class="language-bash">node chay/kafka-0-2-cai-dat/01-mo-phong-advertised-listeners.mjs</code></pre>
<p>Output chạy thật (đo trên máy soạn — macOS arm64, Node v26.8.1; kết quả xác định giống nhau trên mọi máy):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Bắt tay 2 bước bootstrap + advertised.listeners trong Docker Compose ===

--- Kịch bản 1 (ĐÚNG): 2 listener tách biệt (9092 -&gt; localhost:9092, 29092 -&gt; kafka:29092) ---
  [OK] App Node.js/Spring trên máy Host (bootstrap=localhost:9092): thành công=5/5 | lỗi bước 1=0 | lỗi bước 2=0
  [OK] Container Kafka UI trong mạng Docker (bootstrap=kafka:29092): thành công=5/5 | lỗi bước 1=0 | lỗi bước 2=0

--- Kịch bản 2 (HỎNG): Chỉ 1 listener quảng bá "kafka:9092" ---
  [HỎNG] App Node.js/Spring trên máy Host (bootstrap=localhost:9092): thành công=0/5 | lỗi bước 1=0 | lỗi bước 2=5
         Nguyên nhân: Metadata trả "kafka:9092" -&gt; ENOTFOUND kafka (DNS nội bộ Docker không tồn tại ở máy Host)
  [OK] Container Kafka UI trong mạng Docker (bootstrap=kafka:9092): thành công=5/5 | lỗi bước 1=0 | lỗi bước 2=0

--- Kịch bản 3 (HỎNG): Chỉ 1 listener quảng bá "localhost:9092" ---
  [OK] App Node.js/Spring trên máy Host (bootstrap=localhost:9092): thành công=5/5 | lỗi bước 1=0 | lỗi bước 2=0
  [HỎNG] Container Kafka UI trong mạng Docker (bootstrap=kafka:9092): thành công=0/5 | lỗi bước 1=0 | lỗi bước 2=5
         Nguyên nhân: Metadata trả "localhost:9092" -&gt; ECONNREFUSED localhost:9092 (localhost trỏ về CHÍNH container Kafka UI)

--- Kịch bản 4: Tái tạo container (docker compose down &amp;&amp; up) ---
  Có named volume (kafka_data):   trước=5 bản ghi -&gt; sau=5 bản ghi (mất=0)
  Quên gắn volume (tầng tạm):     trước=5 bản ghi -&gt; sau=0 bản ghi (mất=5)</div>

<p>Nhìn kỹ Kịch bản 2 và Kịch bản 3: ở <strong>cả hai</strong> ca hỏng, <code>lỗi bước 1=0</code> (kết nối bootstrap ban đầu thành công trọn vẹn!), nhưng <code>lỗi bước 2=5</code> (mọi lượt gửi/đọc thật đều gãy sau khi nhận gói Metadata). Đó là lý do các lệnh thử cổng TCP đơn giản đánh lừa người mới — cổng thật sự đang mở, nhưng tấm danh thiếp lại chỉ về địa chỉ mà phía gọi không tới được.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ khai báo một listener <code>localhost:9092</code> rồi thắc mắc vì sao Kafka UI hay container backend không nối được.</strong> Bên trong container <code>kafka-ui</code>, chữ <code>localhost</code> chỉ về <em>chính container <code>kafka-ui</code> đó</em>, KHÔNG phải máy laptop của bạn và cũng KHÔNG phải container <code>kafka</code>. Dù bạn điền bootstrap của Kafka UI là <code>kafka:9092</code>, sang Bước 2 nó vẫn bị đẩy về <code>localhost:9092</code> và nổ <code>ECONNREFUSED</code>. Luôn giữ hai listener tách bạch trong Docker Compose: một cửa nội bộ cho container-tới-container (<code>PLAINTEXT_INTERNAL://kafka:29092</code>) và một cửa cho máy Host (<code>PLAINTEXT_HOST://localhost:9092</code>).</p></div>

<h3>3. Làm chủ 4 lệnh CLI cốt lõi và quan sát trực tiếp trên Kafka UI</h3>
<p>Sau khi lưu xong <code>docker-compose.yml</code>, bạn bật cụm trên máy mình và đợi cho tới khi Kafka báo <code>(healthy)</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Bật Kafka 4.4.0 (KRaft) và Kafka UI chạy nền</span>
docker compose up -d

<span class="tok-comment"># 2. Kiểm tra cho tới khi STATUS của kafka hiện "Up ... (healthy)" và kafka-ui đang chạy</span>
docker compose ps

<span class="tok-comment"># 3. Xem nhật ký khởi động (nhấn Ctrl+C để thoát khỏi log)</span>
docker compose logs -f kafka</code></pre>
<p><em>(Các khối lệnh Docker và CLI Kafka trong mục này không chạy trong bài — cần Docker chạy trên máy bạn; hành vi tương đương của broker và các con số đếm cụ thể được chạy thật ở Demo 2 ngay phía dưới.)</em></p>

<p>Trong ảnh chính thức <code>apache/kafka:4.4.0</code>, bộ công cụ dòng lệnh của Apache Kafka nằm sẵn ở thư mục <code>/opt/kafka/bin/</code> (nếu bạn tải gói nén tarball theo Quickstart chính thức thì nằm ở <code>bin/</code>). Bạn không cần cài Java hay Kafka lên máy Host để dùng chúng — chỉ cần gọi thẳng vào trong container đang chạy bằng <code>docker exec</code> (xem lại <a href="/courses/docker/learn?lessonSlug=dk-2-3-vao-ben-trong">Docker 2.3 — Vào bên trong container</a>). Đây là <strong>4 lệnh CLI cốt lõi</strong> bạn sẽ gõ đi gõ lại suốt khoá học và khi đi làm:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kafka-topics.sh (Tạo &amp; soi sổ topic)</div><div class="lz-nsub">Tạo topic với <code>--partitions</code> và <code>--replication-factor</code> rõ ràng, liệt kê danh sách topic, và soi PartitionCount, Leader, Replicas, ISR bằng <code>--describe</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kafka-console-producer.sh (Ghi sự kiện có key)</div><div class="lz-nsub">Gửi từng dòng từ bàn phím; bật <code>parse.key=true</code> và <code>key.separator=:</code> để sự kiện cùng một đối tượng (như <code>room-A101</code>) đi đúng một partition giữ thứ tự.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kafka-console-consumer.sh (Đọc &amp; nhìn offset)</div><div class="lz-nsub">Thêm <code>--from-beginning</code> để đọc từ đầu lịch sử (chỉ có tác dụng khi group chưa có offset đã commit), gắn <code>--group</code> để lưu offset, và bật in <code>key</code>, <code>partition</code>, <code>offset</code> để thấy tận mắt vị trí từng dòng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kafka-consumer-groups.sh + Kafka UI (Đo lag)</div><div class="lz-nsub">Dùng <code>--describe</code> để xem <code>CURRENT-OFFSET</code>, <code>LOG-END-OFFSET</code> và <code>LAG</code> từng partition — rồi đối chiếu đúng con số đó bằng mắt trên <code>http://localhost:8080</code>.</div></div></div>
</div>

<p>Chạy lần lượt Lệnh 1 đến Lệnh 3 trên máy bạn cho dự án xuyên suốt <strong>LabFlow</strong> (nghiệp vụ đặt phòng lab):</p>
<pre><code class="language-bash"><span class="tok-comment"># Lệnh 1: Tạo topic "labflow.bookings" gồm 3 partition, RF=1 rồi kiểm tra metadata</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka:29092 &#92;
  --create --topic labflow.bookings &#92;
  --partitions 3 --replication-factor 1

docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka:29092 --list

docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka:29092 --describe --topic labflow.bookings

<span class="tok-comment"># Lệnh 2: Gửi 6 sự kiện JSON đầu tiên kèm khoá (dạng key:value, xong nhấn Ctrl+D)</span>
docker exec -it kafka /opt/kafka/bin/kafka-console-producer.sh &#92;
  --bootstrap-server kafka:29092 &#92;
  --topic labflow.bookings &#92;
  --reader-property parse.key=true &#92;
  --reader-property key.separator=:
<span class="tok-comment"># Dán lần lượt 6 dòng sau rồi nhấn Ctrl+D để thoát producer:</span>
<span class="tok-comment"># room-A101:{"bookingId":"BK-01","user":"khanh"}</span>
<span class="tok-comment"># room-B204:{"bookingId":"BK-02","user":"lan"}</span>
<span class="tok-comment"># room-A101:{"bookingId":"BK-03","user":"minh"}</span>
<span class="tok-comment"># room-C307:{"bookingId":"BK-04","user":"hoa"}</span>
<span class="tok-comment"># room-B204:{"bookingId":"BK-05","user":"nam"}</span>
<span class="tok-comment"># room-A101:{"bookingId":"BK-06","user":"an"}</span>

<span class="tok-comment"># Lệnh 3: Đọc từ offset 0 trong một consumer group, in kèm partition/offset/key</span>
docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh &#92;
  --bootstrap-server kafka:29092 &#92;
  --topic labflow.bookings &#92;
  --group labflow-ui-check &#92;
  --from-beginning &#92;
  --formatter-property print.partition=true &#92;
  --formatter-property print.offset=true &#92;
  --formatter-property print.key=true &#92;
  --formatter-property key.separator=" | "</code></pre>

<p>Sau khi Lệnh 3 in đủ 6 bản ghi, bạn <strong>nhấn <code>Ctrl+C</code> ở cửa sổ consumer</strong> để dừng <code>labflow-ui-check</code> gọn gàng và commit các offset vừa đọc (nhớ rằng offset đã commit là vị trí <em>bản ghi kế tiếp sẽ đọc</em>). Tiếp theo, chạy lại producer <strong>lần thứ hai</strong> để gửi thêm 3 bản ghi trong lúc consumer đang dừng, rồi mới chạy Lệnh 4 để soi độ trễ (lag):</p>
<pre><code class="language-bash"><span class="tok-comment"># Chạy lại producer lần 2 (CHỈ sau khi đã nhấn Ctrl+C dừng Lệnh 3): gửi thêm 3 dòng rồi nhấn Ctrl+D</span>
docker exec -it kafka /opt/kafka/bin/kafka-console-producer.sh &#92;
  --bootstrap-server kafka:29092 &#92;
  --topic labflow.bookings &#92;
  --reader-property parse.key=true &#92;
  --reader-property key.separator=:
<span class="tok-comment"># Dán thêm 3 dòng mới:</span>
<span class="tok-comment"># room-A101:{"bookingId":"BK-07","user":"khanh"}</span>
<span class="tok-comment"># room-C307:{"bookingId":"BK-08","user":"hoa"}</span>
<span class="tok-comment"># room-B204:{"bookingId":"BK-09","user":"lan"}</span>

<span class="tok-comment"># Lệnh 4: Soi offset và độ trễ (lag) của consumer group</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server kafka:29092 &#92;
  --describe --group labflow-ui-check</code></pre>

<p><strong>Những gì bạn sẽ nhìn thấy trên terminal máy mình (tự chạy trên máy để quan sát):</strong></p>
<ul>
  <li><code>kafka-topics.sh --describe</code> in một dòng tiêu đề tổng quan (<code>Topic</code>, <code>TopicId</code>, <code>PartitionCount: 3</code>, <code>ReplicationFactor: 1</code>) và bên dưới là 3 dòng ứng với partition <code>0</code>, <code>1</code>, <code>2</code> — mỗi dòng đều ghi <code>Leader: 1</code>, <code>Replicas: 1</code> và <code>Isr: 1</code> (vì cụm dev của ta chỉ có 1 node KRaft số 1).</li>
  <li><code>kafka-console-consumer.sh</code> in từng bản ghi kèm <code>Partition</code>, <code>Offset</code>, <code>Key</code> và nội dung JSON. Bạn sẽ thấy mọi dòng có cùng key <code>room-A101</code> luôn rơi vào cùng một partition với offset tăng dần — lưu ý client Java thật dùng hàm băm <code>murmur2</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>), nên số thứ tự partition cụ thể trên Kafka thật có thể khác với hàm băm minh hoạ trong Demo 2. <strong>Điểm cực quan trọng về <code>--from-beginning</code>:</strong> cờ này chỉ có tác dụng khi consumer group <strong>chưa có offset đã commit</strong>. Một khi <code>labflow-ui-check</code> đã commit offset (mỗi offset đã commit ghi nhận <em>bản ghi kế tiếp sẽ đọc</em>, khớp cột <code>CURRENT-OFFSET</code> ở gạch đầu dòng kế tiếp), nếu bạn chạy lại cùng <code>--group labflow-ui-check --from-beginning</code> thì <code>--from-beginning</code> sẽ bị bỏ qua và màn hình im lặng chờ bản ghi mới — lệnh không hề hỏng! Muốn đọc lại từ đầu, hãy đổi sang một <code>--group</code> khác hoặc dừng consumer rồi tua offset bằng <code>kafka-consumer-groups.sh --bootstrap-server kafka:29092 --group labflow-ui-check --topic labflow.bookings --reset-offsets --to-earliest --execute</code>.</li>
  <li><code>kafka-consumer-groups.sh --describe</code> in bảng gồm các cột <code>GROUP</code>, <code>TOPIC</code>, <code>PARTITION</code>, <code>CURRENT-OFFSET</code> (vị trí bản ghi <em>kế tiếp</em> nhóm sẽ đọc), <code>LOG-END-OFFSET</code> (vị trí bản ghi kế tiếp sẽ được ghi), <code>LAG</code> (bằng <code>LOG-END-OFFSET - CURRENT-OFFSET</code>), <code>CONSUMER-ID</code>, <code>HOST</code> và <code>CLIENT-ID</code>.</li>
  <li><strong>Soi trực quan trên Kafka UI (<code>http://localhost:8080</code>):</strong> Mở trình duyệt và bấm vào cụm <code>labflow-local</code>. Kiểm tra 4 màn hình: (1) <strong>Brokers</strong> — xác nhận 1 broker đang sống cùng trạng thái KRaft controller; (2) <strong>Topics → <code>labflow.bookings</code></strong> — thấy 3 partition, dung lượng segment và offset từng partition; (3) <strong>Messages</strong> — tìm theo key/offset, thấy rõ tin nhắn đọc xong vẫn nằm nguyên trên đĩa, thậm chí bấm gửi thử một tin JSON ngay trên giao diện (tiện khi debug dev, không làm thế trên production); (4) <strong>Consumers → <code>labflow-ui-check</code></strong> — nhìn con số <code>LAG</code> tăng lên khi tắt consumer rồi tụt về <code>0</code> ngay khi bật lại.</li>
</ul>

<h4>Demo 2 — Mô phỏng vòng đời CLI trên KRaft 1 node + 2 lỗi cấu hình mặc định hay gặp</h4>
<p>Chương trình mô phỏng thuần Node.js dưới đây tự ghi tệp log chỉ ghi nối thật trong thư mục <code>tmp/kafka-0-2-cai-dat/</code> (và tự xoá sạch trong khối <code>finally</code>) để tái hiện đủ 4 thao tác CLI cùng hai lỗi rất hay dính tuần đầu: quên <code>--from-beginning</code> (vì mặc định Kafka là <code>auto.offset.reset=latest</code> — chỉ đọc tin mới) và để <code>auto.create.topics.enable=true</code> khi gõ nhầm tên topic:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-0-2-cai-dat/02-mo-phong-cli-kraft-vong-doi.mjs</span>
<span class="tok-comment">// Hàm băm minh hoạ tính chất "cùng key -&gt; cùng partition" (client thật dùng murmur2 — Bài 2.2)</span>
produce(topic, key, value) {
  if (!this.topics.has(topic)) {
    if (!this.autoCreateTopics) {
      return { ok: false, error: &#96;UNKNOWN_TOPIC_OR_PARTITION (&#36;{topic})&#96; };
    }
    <span class="tok-comment">// Tái hiện mặc định Kafka 4.x (num.partitions=1) khi auto.create.topics.enable=true</span>
    this.createTopic(topic, this.numPartitionsDefault, 1);
  }
  const meta = this.topics.get(topic);
  const p = chiaPartitionMinhHoa(key, meta.partitions);
  const offset = this._docPartition(topic, p).length;
  fs.appendFileSync(this._logPath(topic, p), JSON.stringify({ offset, partition: p, key, value }) + '&#92;n', 'utf8');
  return { ok: true, partition: p, offset };
}</code></pre>
<pre><code class="language-bash">node chay/kafka-0-2-cai-dat/02-mo-phong-cli-kraft-vong-doi.mjs</code></pre>
<p>Output chạy thật (đo trên máy soạn — macOS arm64, Node v26.8.1; số đếm xác định giống nhau trên mọi máy):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Vòng đời lệnh CLI trên KRaft 1 node + 2 lỗi cấu hình mặc định ===
[1] kafka-topics --create: topic=labflow.bookings | partitions=3 | rf=1 | node.id=1 (broker,controller)
[2] kafka-console-producer (6 sự kiện đầu có key):
    key=room-A101 -&gt; partition=0 offset=0
    key=room-B204 -&gt; partition=2 offset=0
    key=room-A101 -&gt; partition=0 offset=1
    key=room-C307 -&gt; partition=1 offset=0
    key=room-B204 -&gt; partition=2 offset=1
    key=room-A101 -&gt; partition=0 offset=2
[3] kafka-console-consumer (--from-beginning, group=labflow-ui-check): đọc=6/6 | tổng LAG=0
[4] Producer ghi thêm 3 sự kiện lúc consumer dừng -&gt; kafka-consumer-groups --describe (tổng LAG=3):
    P0: CURRENT-OFFSET=3 | LOG-END-OFFSET=4 | LAG=1
    P1: CURRENT-OFFSET=1 | LOG-END-OFFSET=2 | LAG=1
    P2: CURRENT-OFFSET=2 | LOG-END-OFFSET=3 | LAG=1
[5] HỎNG cấu hình 1 (quên --from-beginning, mặc định auto.offset.reset=latest):
    Nhóm "audit-late" vào sau khi đã có 9 bản ghi -&gt; đọc cũ=0/9 | gửi thêm 1 bản ghi -&gt; đọc mới=1/1 (bỏ sót=9)
[6] HỎNG cấu hình 2 (auto.create.topics.enable=true + gõ nhầm "labflow.booking" thiếu chữ s):
    Topic rác "labflow.booking" tự mọc ra với partitions=1 (nhận 3 bản ghi); consumer nghe "labflow.bookings" nhận 0/3 bản ghi typo (chỉ nhận 4 bản ghi hợp lệ BK-07..BK-10)
    Tổng số topic hiện có trên broker: 2 (labflow.bookings, labflow.booking)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Để nguyên <code>auto.create.topics.enable=true</code> (mặc định của broker) rồi gõ nhầm một chữ cái trong tên topic.</strong> Nhìn Bước 6 của Demo 2: producer lỡ ghi vào <code>labflow.booking</code> (thiếu chữ <code>s</code>). Thay vì báo lỗi ngay lập tức, broker lại "tử tế" tự đẻ ra một topic ma đúng 1 partition và trả thành công cho cả 3 lượt ghi! Trong khi đó, consumer đang lắng nghe <code>labflow.bookings</code> nhận đúng <code>0/3</code> bản ghi đó mà log không hề có một dòng lỗi nào. Hãy đặt <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code> ngay trong tệp Compose để mọi lỗi gõ sai nổ ra rõ ràng trong tích tắc.</p></div>

<h3>4. Dựng bộ công cụ phòng lab (cong-cu/) cho các bài PostgreSQL và Redis phía sau</h3>
<p>Mọi mô phỏng cơ chế Kafka thuần Node.js trong khoá đều chạy thẳng chỉ cần Node 22+, không cần cài thêm gì. Tuy nhiên, nhiều bài phía sau sẽ chạy <strong>thí nghiệm thật</strong> trên cơ sở dữ liệu thật: <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a> làm consumer idempotent bằng ràng buộc <code>UNIQUE</code> trong PostgreSQL, <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a> đọc thật luồng thay đổi WAL bằng logical decoding (<code>wal_level=logical</code> và plugin <code>test_decoding</code> — xem lại <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2</a>), và <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Bài 0.1</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Bài 10.1</a> đối chiếu trực tiếp với Redis Streams thật (<a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2</a>).</p>
<p>Để các bài thí nghiệm đó luôn sạch sẽ và an toàn — không bao giờ đụng vào dữ liệu thật trên máy bạn — khoá học dùng hai tệp trợ giúp siêu gọn đặt trong thư mục <code>cong-cu/</code> ở gốc thư mục học. Mỗi tệp tự bật một máy chủ PostgreSQL hoặc Redis tạm chỉ lắng nghe trên <code>127.0.0.1</code> ở cổng riêng, chạy xong thì tự tắt và xoá sạch thư mục tạm trong khối <code>finally</code>. Hãy tạo hai tệp <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> theo đúng nguyên văn dưới đây:</p>

<h4>Tệp 1 — <code>cong-cu/pg-tam.mjs</code> (bật cụm PostgreSQL tạm trên máy)</h4>
<pre><code class="language-javascript">// cong-cu/pg-tam.mjs — bật một cụm PostgreSQL TẠM (chỉ TCP 127.0.0.1, không unix socket) cho demo, tắt + xoá khi xong. Dựng 06/12/2026.
//   import { batPgTam, taoReplica } from '../../cong-cu/pg-tam.mjs';
//   const pg = await batPgTam(20010);                                  // cổng TRONG dải của khoá; mặc định PostgreSQL 14 (bản trên PATH)
//   const pg18 = await batPgTam(20011, { phienBan: 18 });              // PostgreSQL 18 (bản ở /opt/homebrew/opt/postgresql@18/bin)
//   const pg2 = await batPgTam(20012, { conf: ['wal_level=replica', 'archive_mode=on', "archive_command='cp %p /duong/dan/%f'"] });
//   console.log(pg.psql('SELECT version();'));                         // chạy psql đồng bộ, trả stdout (đã trim); lỗi SQL ⇒ ném lỗi kèm stderr
//   pg.psql('…', { db: 'labflow' }) ; pg.chay('pgbench', ['-i', '-s', '5', 'postgres'])   // chạy công cụ cùng phiên bản (tự thêm -h/-p/-U)
//   const rep = await taoReplica(pg, 20013);                           // pg_basebackup -R ⇒ bản sao streaming chạy ở cổng 20013
//   … demo …
//   await rep.tat(); await pg.tat();                                   // LUÔN tắt (đặt trong finally) — tắt nhanh (SIGINT) rồi xoá thư mục dữ liệu
// Thư mục dữ liệu: &lt;thư mục làn&gt;/tmp/pg-&lt;cổng&gt;-&lt;ngẫu nhiên&gt;/ (giữ lại sau khi tắt nếu batPgTam(…, { giu: true })).
// pg.thuMuc = thư mục dữ liệu; pg.bin(ten) = đường dẫn tuyệt đối tới công cụ cùng phiên bản (pg_ctl, pg_basebackup, pg_upgrade, pgbench…).
// Người dùng siêu cấp: postgres, xác thực trust (CHỈ cho lab trên máy — production KHÔNG BAO GIỜ trust).
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const LAN = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// Thư mục chứa postgres/initdb/psql: biến môi trường PG_BIN (hoặc PG_BIN_14 / PG_BIN_18) thắng; không có thì thử thư mục Homebrew,
// cuối cùng hỏi &#96;pg_config --bindir&#96; của bản PostgreSQL trên PATH (Linux: /usr/lib/postgresql/&lt;bản&gt;/bin; Windows: …&#92;&#92;PostgreSQL&#92;&#92;&lt;bản&gt;&#92;&#92;bin).
function timBin(phienBan) {
  const env = process.env[&#96;PG_BIN_&#36;{phienBan}&#96;] || (phienBan === 14 || !phienBan ? process.env.PG_BIN : undefined);
  if (env) return env;
  const brew = &#96;/opt/homebrew/opt/postgresql@&#36;{phienBan}/bin&#96;;
  if (phienBan &amp;&amp; fs.existsSync(&#96;&#36;{brew}/postgres&#96;)) return brew;
  try { return execFileSync('pg_config', ['--bindir'], { encoding: 'utf8' }).trim(); } catch {}
  throw new Error(&#96;không tìm thấy PostgreSQL &#36;{phienBan ?? ''} — đặt PG_BIN=&lt;thư mục chứa postgres, initdb, psql&gt;&#96;);
}
const ngu = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function khoiDong(bin, thuMuc, port, conf) {
  const args = ['-D', thuMuc, '-p', String(port), '-c', 'listen_addresses=127.0.0.1', '-c', 'unix_socket_directories=', ...conf.flatMap((c) =&gt; ['-c', c])];
  const p = spawn(&#96;&#36;{bin}/postgres&#96;, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  return { p, log: () =&gt; log };
}
async function choSan(bin, port, tt) {
  const han = Date.now() + 20000;
  for (;;) {
    try { execFileSync(&#96;&#36;{bin}/pg_isready&#96;, ['-h', '127.0.0.1', '-p', String(port), '-q']); return; } catch {}
    if (/E&#80;ERM|Operation not permitted/.test(tt.log())) { tt.p.kill('SIGINT'); throw new Error('Kết nối/khởi động PostgreSQL bị SANDBOX chặn (E&#80;ERM) — không phải lỗi demo; chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (tt.p.exitCode !== null || Date.now() &gt; han) { tt.p.kill('SIGINT'); throw new Error('postgres không lên: ' + tt.log().slice(-600)); }
    await ngu(100);
  }
}
function vo(bin, thuMuc, port, tt, giu) {
  const coBan = ['-h', '127.0.0.1', '-p', String(port), '-U', 'postgres'];
  return {
    port, thuMuc, url: &#96;postgresql://postgres@127.0.0.1:&#36;{port}/postgres&#96;,
    bin: (ten) =&gt; &#96;&#36;{bin}/&#36;{ten}&#96;,
    log: () =&gt; tt.log(),
    psql(sql, { db = 'postgres', them = [] } = {}) {
      try { return execFileSync(&#96;&#36;{bin}/psql&#96;, [...coBan, '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', ...them, '-d', db, '-c', sql], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
      catch (e) { throw new Error(&#96;psql lỗi: &#36;{String(e.stderr || e.message).trim()}&#96;); }
    },
    chay(ten, args = [], { coBanTruoc = true } = {}) {
      return execFileSync(&#96;&#36;{bin}/&#36;{ten}&#96;, coBanTruoc ? [...coBan, ...args] : args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    },
    tat: () =&gt; new Promise((r) =&gt; {
      const xong = () =&gt; { if (!giu) fs.rmSync(thuMuc, { recursive: true, force: true }); r(); };
      if (tt.p.exitCode !== null) return xong();
      tt.p.once('exit', xong); tt.p.kill('SIGINT');   // SIGINT = fast shutdown
    }),
  };
}
export async function batPgTam(port, { phienBan = 14, conf = [], giu = false } = {}) {
  const bin = timBin(phienBan);
  fs.mkdirSync(&#96;&#36;{LAN}/tmp&#96;, { recursive: true });
  const thuMuc = &#96;&#36;{LAN}/tmp/pg-&#36;{port}-&#36;{crypto.randomBytes(3).toString('hex')}&#96;;
  execFileSync(&#96;&#36;{bin}/initdb&#96;, ['-D', thuMuc, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C', '--no-sync'], { stdio: 'ignore' });
  const tt = khoiDong(bin, thuMuc, port, conf);
  await choSan(bin, port, tt);
  return vo(bin, thuMuc, port, tt, giu);
}
// taoReplica(chinh, cổng) — bản sao streaming của cụm &#96;chinh&#96; (cùng phiên bản), dựng bằng pg_basebackup -R (tự ghi primary_conninfo + standby.signal).
export async function taoReplica(chinh, port, { conf = [], giu = false } = {}) {
  const bin = path.dirname(chinh.bin('postgres'));
  const thuMuc = &#96;&#36;{LAN}/tmp/pg-&#36;{port}-&#36;{crypto.randomBytes(3).toString('hex')}&#96;;
  execFileSync(&#96;&#36;{bin}/pg_basebackup&#96;, ['-h', '127.0.0.1', '-p', String(chinh.port), '-U', 'postgres', '-D', thuMuc, '-R', '-X', 'stream', '--no-sync'], { stdio: 'ignore' });
  fs.chmodSync(thuMuc, 0o700);
  const tt = khoiDong(bin, thuMuc, port, conf);
  await choSan(bin, port, tt);
  return vo(bin, thuMuc, port, tt, giu);
}</code></pre>

<p><strong>Cách trỏ <code>pg-tam.mjs</code> tới PostgreSQL trên máy bạn (hoặc thay bằng Docker):</strong> Hàm <code>timBin()</code> ưu tiên biến môi trường <code>PG_BIN</code> trước, rồi tới đường dẫn Homebrew, cuối cùng mới hỏi <code>pg_config --bindir</code>. Trên macOS cài PostgreSQL 16 qua Homebrew bạn chạy <code>PG_BIN=/opt/homebrew/opt/postgresql@16/bin node file-demo.mjs</code>; trên Ubuntu/Debian dùng <code>PG_BIN=/usr/lib/postgresql/16/bin</code>; trên Windows PowerShell đặt <code>&#36;env:PG_BIN="C:&#92;Program Files&#92;PostgreSQL&#92;16&#92;bin"</code>. Nếu không muốn cài PostgreSQL bản địa lên máy, bạn hoàn toàn có thể thay bằng một container Docker dùng một lần có bật WAL logical: <code>docker run --rm -p 127.0.0.1:20012:5432 -e POSTGRES_HOST_AUTH_METHOD=trust postgres:16 -c wal_level=logical</code> (chỉ dành cho lab trên máy — tuyệt đối không dùng xác thực <code>trust</code> ở staging hay production).</p>

<h4>Tệp 2 — <code>cong-cu/redis-tam.mjs</code> (bật máy chủ Redis tạm trên máy)</h4>
<pre><code class="language-javascript">// cong-cu/redis-tam.mjs — bật một redis-server TẠM (chỉ 127.0.0.1, không lưu đĩa) cho demo, tắt khi xong.
//   import { batRedisTam } from '../../cong-cu/redis-tam.mjs';
//   const r = await batRedisTam(20020);            // cổng trong dải của khoá
//   const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };   // BullMQ Worker BẮT BUỘC maxRetriesPerRequest: null
//   … demo …
//   await r.tat();                                  // LUÔN tắt (đặt trong finally)
// Tham số thêm: batRedisTam(cong, ['--maxmemory', '2mb', '--maxmemory-policy', 'noeviction']) để demo bộ nhớ/chính sách đẩy khoá.
import { spawn } from 'node:child_process';
import net from 'node:net';
export async function batRedisTam(port, them = []) {
  const p = spawn('redis-server', ['--port', String(port), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes', ...them], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) =&gt; (log += d)); p.stderr.on('data', (d) =&gt; (log += d));
  const han = Date.now() + 5000;
  for (;;) {
    const ok = await new Promise((r) =&gt; { const c = net.connect(port, '127.0.0.1', () =&gt; { c.destroy(); r(true); }); c.on('error', (e) =&gt; r(e.code)); });
    if (ok === true) break;
    if (ok === 'E&#80;ERM') { p.kill(); throw new Error('Kết nối 127.0.0.1 bị SANDBOX chặn (E&#80;ERM) — đây không phải lỗi của demo; phải chạy lệnh này ngoài sandbox rồi mới chép output'); }
    if (p.exitCode !== null || Date.now() &gt; han) { p.kill(); throw new Error('redis-server không lên: ' + log.slice(-400)); }
    await new Promise((r) =&gt; setTimeout(r, 50));
  }
  return { port, tat: () =&gt; new Promise((r) =&gt; { if (p.exitCode !== null) return r(); p.once('exit', () =&gt; r()); p.kill('SIGTERM'); }) };
}</code></pre>
<p>Chú ý các cờ trong <code>redis-tam.mjs</code>: <code>--bind 127.0.0.1</code> giữ Redis hoàn toàn cục bộ, còn <code>--save "" --appendonly no</code> tắt ghi tệp RDB/AOF để thư mục làm việc không sinh rác. Nếu máy bạn chưa cài sẵn <code>redis-server</code>, bạn có thể chạy <code>docker run --rm -p 127.0.0.1:20022:6379 redis:8.2</code> (khớp bản Redis 8.2.2 trong Demo 3 và các bài Streams phía sau) rồi truyền <code>REDIS_URL=redis://127.0.0.1:20022</code> cho các bài demo có hỗ trợ (như Demo 2 ở Bài 0.1). Lưu ý các script có <code>import Redis from 'ioredis'</code> cần chạy <code>npm install ioredis</code> một lần trong thư mục học của bạn.</p>

<h4>Demo 3 — Kiểm tra thật môi trường phòng lab (Node.js + Redis 8.2.2 thật + đường dẫn PostgreSQL)</h4>
<p>Chạy script kiểm tra nhanh dưới đây để xác nhận phiên bản Node.js, đường dẫn binary PostgreSQL cho <code>pg-tam.mjs</code>, và bật thật một máy chủ Redis tạm qua <code>cong-cu/redis-tam.mjs</code> (cổng <code>20022</code>), ghi thử 2 sự kiện Redis Streams rồi tự dọn sạch:</p>
<pre><code class="language-bash">node chay/kafka-0-2-cai-dat/03-kiem-tra-cong-cu-pg-redis.mjs</code></pre>
<p>Output chạy thật (đo trên máy soạn — macOS arm64, Node v26.8.1, PostgreSQL 14.19, Redis 8.2.2, <code>ioredis</code> 5.11.1; phiên bản và đường dẫn trên máy bạn sẽ ứng với máy bạn):</p>
<div class="out">=== Demo 3: Kiểm tra môi trường lab (Node.js + cong-cu/redis-tam.mjs + đường dẫn PG_BIN) ===
[Node.js]    version=v26.8.1 | platform=darwin (arm64)
[PostgreSQL] PG_BIN=/opt/homebrew/opt/postgresql@14/bin
[PostgreSQL] postgres (PostgreSQL) 14.19 (Homebrew) | psql (PostgreSQL) 14.19 (Homebrew) -&gt; sẵn sàng cho cong-cu/pg-tam.mjs
[Redis]      127.0.0.1:20022 -&gt; PING=PONG | XADD=2 | XLEN(labflow:smoke)=2
[Redis]      Bản ghi đọc lại được từ stream: 2/2 (booking.created -&gt; booking.confirmed)
=&gt; Bộ công cụ lab đã sẵn sàng; tiến trình Redis tạm sẽ tự tắt trong khối finally.</div>

<p>Trên máy cá nhân của bạn, bạn cũng có thể thử nhanh 6 dòng dưới đây để xác nhận <code>batPgTam</code> bật được <code>wal_level=logical</code> (đoạn này không chạy trong lượt soạn này vì bảng bộ nhớ dùng chung trên máy chủ soạn đang đầy phiên song song — hãy chạy trực tiếp trên máy bạn sau khi lưu <code>cong-cu/pg-tam.mjs</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Chạy trên máy bạn sau khi lưu cong-cu/pg-tam.mjs (kiểm tra wal_level=logical cho CDC Chương 7)</span>
import { batPgTam } from './cong-cu/pg-tam.mjs';
const pg = await batPgTam(20012, { conf: ['wal_level=logical'] });
try {
  console.log(pg.psql('SHOW server_version;'), '|', pg.psql('SHOW wal_level;'));
} finally {
  await pg.tat();
}</code></pre>

<h3>5. Câu hỏi "nếu… thì sao", sự cố thật và góc nhìn kẻ xấu</h3>
<ul>
  <li><strong>Nếu tôi chạy <code>docker compose down -v</code> thay vì <code>docker compose down</code> thì sao?</strong> Lệnh <code>down</code> thường chỉ dừng và xoá container, còn named volume <code>kafka_data</code> vẫn nguyên vẹn — lần <code>up -d</code> sau mọi topic và offset còn đủ. Thêm cờ <code>-v</code> sẽ xoá sạch volume <code>kafka_data</code>. Chỉ dùng <code>down -v</code> khi bạn cố tình muốn làm trắng phòng lab.</li>
  <li><strong>Nếu tôi sửa <code>CLUSTER_ID</code> sau khi volume cũ đã tồn tại thì sao?</strong> Lần chạy đầu tiên, Kafka định dạng <code>/var/lib/kafka/data</code> và ghi <code>CLUSTER_ID</code> vào tệp <code>meta.properties</code>. Nếu bạn đổi <code>CLUSTER_ID</code> nhưng vẫn giữ volume cũ, Kafka từ chối khởi động vì lệch mã cụm để tránh trộn dữ liệu hai cụm khác nhau. Giữ nguyên <code>CLUSTER_ID</code> trong tệp Compose (hoặc xoá volume dev bằng <code>docker compose down -v</code> nếu cố ý đổi).</li>
  <li><strong>Nếu máy tôi đã có chương trình khác chiếm cổng <code>9092</code> hoặc <code>8080</code> thì sao?</strong> Đổi cổng phía Host — ví dụ <code>"127.0.0.1:19092:9092"</code> — <strong>đồng thời</strong> nhớ sửa luôn <code>KAFKA_ADVERTISED_LISTENERS</code> thành <code>PLAINTEXT_HOST://localhost:19092</code>. Nếu chỉ đổi mục <code>ports:</code> mà quên sửa <code>KAFKA_ADVERTISED_LISTENERS</code>, Bước 2 vẫn trả về cổng <code>9092</code> và lỗi kết nối lại xuất hiện!</li>
</ul>

<div class="callout danger"><p><strong>Góc nhìn kẻ xấu (kịch bản giả định) — mang nguyên tệp Compose dev lên một VPS staging có IP công khai.</strong> Giả sử một lập trình viên chép thẳng tệp <code>docker-compose.yml</code> của máy dev (<code>PLAINTEXT</code> không mật khẩu, mở <code>0.0.0.0:9092</code> và Kafka UI <code>0.0.0.0:8080</code>) lên một VPS có IP công khai "để test nhanh cuối tuần". Các bot quét cổng tự động chỉ mất một lúc để dò ra cổng Kafka và Kafka UI hở. Không có xác thực, kẻ xấu liệt kê sạch mọi topic, đọc trộm dữ liệu cá nhân khách hàng (PII) còn lưu trên nhật ký nhiều ngày, tự bơm sự kiện giả <code>payment.completed</code>, hoặc bấm xoá topic ngay trên Kafka UI. <strong>Cách phòng bắt buộc:</strong> (1) trên máy dev luôn bind cổng vào <code>127.0.0.1:9092:9092</code> và <code>127.0.0.1:8080:8080</code> để broker dev không mật khẩu không bao giờ lắng nghe trên giao diện mạng công khai; (2) tuyệt đối không dùng chung broker, khoá hay thông tin đăng nhập giữa dev và staging/production — một dạng lỗi vận hành tách biệt được minh hoạ qua sự cố hay gặp ngoài đời, khi chạy dev/test trên máy cá nhân bằng khoá R2 thật đã để lại tệp rác trên bucket production và bắn email báo cáo thật tới địa chỉ giả, buộc họ phải dựng cơ chế hộp cát cho lưu trữ và email mỗi khi không phải production; (3) trên mọi cụm dùng chung phải bật mã hoá TLS, xác thực SASL và phân quyền ACL theo dịch vụ (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), còn Kafka UI phải khoá sau VPN + SSO.</p></div>

<p><strong>Tham chiếu kỹ thuật thật có nguồn:</strong> Trong bài blog kỹ thuật <a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">"Using Apache Kafka to process 1 trillion inter-service messages"</a> (19/07/2022), Cloudflare chia sẻ họ vận hành Kafka trên production từ năm 2014 với 14 cụm Kafka riêng (~330 node trải nhiều trung tâm dữ liệu), trong đó cụm Messagebus quy định một kiểu thông điệp Protobuf duy nhất cho mỗi topic. Còn trong bài <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">"Intelligent, automatic restarts for unhealthy Kafka consumers"</a> (24/01/2023), Cloudflare rút ra bài học riêng cho consumer chạy trên Kubernetes: liveness phải kiểm tiến độ offset/lag của consumer (xem offset đã commit có tiếp tục tiến lên không) để Kubernetes tự khởi động lại consumer kẹt, chứ không chỉ kiểm xem consumer còn kết nối tới broker hay không. (Lưu ý đây là bài toán liveness ở phía consumer — việc khác với <code>healthcheck</code> của broker trong tệp Compose phía trên, nơi <code>kafka-broker-api-versions.sh</code> chỉ kiểm xem bản thân broker đã trả lời được giao thức Kafka hay chưa trước khi bật <code>kafka-ui</code>.)</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Không bấm nút "Create Topic" bằng tay trên Kafka UI ở staging/production:</strong> Mọi topic được khai báo bằng mã trong Git (Terraform, Helm/Strimzi CRD hoặc GitOps) để qua vòng code review kiểm quy ước đặt tên, số partition, <code>retention.ms</code> và ghi rõ đội chủ sở hữu.</li>
  <li><strong>Tắt <code>auto.create.topics.enable=false</code> trên mọi môi trường dùng chung:</strong> Để bất kỳ lỗi gõ nhầm tên topic nào trong cấu hình microservice đều báo lỗi ngay ở CI/staging thay vì âm thầm tạo topic rác 1 partition.</li>
  <li><strong>Ghim tag ảnh rõ ràng + dịch vụ <code>kafka-init</code> chạy tự động trong Compose nhóm:</strong> Repo đội luôn ghim phiên bản cụ thể như <code>apache/kafka:4.4.0</code> (không thả <code>:latest</code> cho broker) và thường thêm một container chạy một lần gọi <code>kafka-topics.sh --create --if-not-exists</code> sau khi <code>condition: service_healthy</code>, để thực tập sinh mới vào chỉ cần chạy một lệnh là có đủ topic của dự án.</li>
  <li><strong>Phân ranh giới rõ ràng giữa dev, CI và production:</strong> Máy cá nhân chạy KRaft 1 node (<code>RF=1</code>); test tích hợp tự động trong CI dùng <strong>Testcontainers</strong> tự dựng Kafka dùng một lần (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a> và <a href="/courses/docker/learn?lessonSlug=dk-13-3-db-that-cho-test">Docker 13.3</a>); production chạy tối thiểu 3 broker kèm quorum controller số lẻ, <code>replication.factor=3</code>, <code>min.insync.replicas=2</code> và <code>acks=all</code>.</li>
  <li><strong>Kafka UI ở môi trường cao chỉ cấp quyền đọc (read-only) hoặc phân quyền RBAC:</strong> Lập trình viên được xem lag và soi mẫu bản ghi (che trường nhạy cảm) để debug, còn thao tác nguy hiểm (xoá topic, tua offset) phải đi qua runbook có kiểm duyệt và ghi log kiểm toán.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Vì sao tệp Docker Compose của Kafka 4.x không còn container ZooKeeper nữa?"</strong>
    <br><em>Câu trả lời mẫu:</em> Từ Apache Kafka 4.0 (2025), ZooKeeper đã bị loại bỏ hoàn toàn và thay bằng chế độ <strong>KRaft</strong> (Kafka Raft), giúp Kafka tự quản lý metadata cụm và bầu controller ngay bên trong. Việc này giảm một nửa độ phức tạp vận hành và giúp máy dev chạy gọn trong một container với <code>process.roles=broker,controller</code>.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao máy cá nhân gộp <code>broker,controller</code> nhưng cụm production lớn lại tách riêng?" (Cách ly tài nguyên: nhịp tim và bầu chọn Raft của controller không được để bị nghẽn bởi tải đĩa/mạng nặng hoặc dừng JVM của broker.)
    <br><em>Lỗi hay gặp:</em> Nói "Kafka 4 vẫn giấu ZooKeeper bên trong cùng container" — sai hoàn toàn, KRaft là kiến trúc đồng thuận Raft riêng, không còn tiến trình ZooKeeper nào.</li>
  <li><strong>[Intern / Fresher → 1 năm] "Chạy Kafka trong Docker, kiểm cổng 9092 trên localhost thấy mở, nhưng app hoặc Kafka UI vẫn lỗi không kết nối được. Giải thích nguyên nhân?"</strong>
    <br><em>Câu trả lời mẫu:</em> Kafka bắt tay 2 bước. Bước 1 client gọi <code>bootstrap.servers</code> để lấy Metadata chứa địa chỉ <code>KAFKA_ADVERTISED_LISTENERS</code>. Bước 2 client mở kết nối trực tiếp tới địa chỉ quảng bá đó. Nếu chỉ có một listener quảng bá <code>kafka:9092</code> thì app trên máy Host không phân giải được tên miền nội bộ Docker; ngược lại nếu quảng bá <code>localhost:9092</code> thì các container khác tự gọi vào chính mình và lỗi <code>ECONNREFUSED</code>. Cách sửa là tách 2 listener: một cửa nội bộ (<code>kafka:29092</code>) và một cửa cho Host (<code>localhost:9092</code>).
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Nếu bạn đổi map cổng phía Host thành <code>19092:9092</code> thì phải sửa gì thêm?" (Phải đổi luôn <code>KAFKA_ADVERTISED_LISTENERS</code> phía Host thành <code>localhost:19092</code>, nếu không Bước 2 vẫn đẩy client về cổng 9092.)
    <br><em>Lỗi hay gặp:</em> Đổ lỗi chung chung cho tường lửa Docker hoặc bật bừa <code>network_mode: host</code> mà không giải thích được bước trả Metadata.</li>
  <li><strong>[1–2 năm] "Tại sao dựng Kafka 1 node phải đặt <code>KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1</code> và tắt <code>auto.create.topics.enable</code>?"</strong>
    <br><em>Câu trả lời mẫu:</em> Kafka lưu vị trí đọc của consumer group trong topic nội bộ <code>__consumer_offsets</code>. Mặc định cho cụm nhiều máy yêu cầu 3 bản sao; trên lab 1 broker không tạo được topic này nên consumer sẽ gặp <code>GROUP_COORDINATOR_NOT_AVAILABLE</code> và retry mãi không commit được offset. Tắt <code>auto.create.topics.enable</code> chặn lỗi gõ nhầm tên topic tự đẻ ra topic ma 1 partition với thông số mặc định sai lệch.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Nếu bạn thử Kafka transaction trên 1 node thì topic nội bộ nào khác cũng cần hạ RF về 1?" (Topic <code>__transaction_state</code>, qua hai biến <code>KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR</code> và <code>KAFKA_TRANSACTION_STATE_LOG_MIN_ISR</code>.)
    <br><em>Lỗi hay gặp:</em> Nhầm giữa <code>default.replication.factor</code> (cho topic người dùng) với <code>offsets.topic.replication.factor</code> (cho topic nội bộ <code>__consumer_offsets</code>).</li>
  <li><strong>[3+ năm / Platform] "Khi lên production với KRaft, vì sao người ta triển khai 3 hoặc 5 controller mà không dùng 2?"</strong>
    <br><em>Câu trả lời mẫu:</em> Giao thức đồng thuận Raft đòi quá bán nghiêm ngặt (<code>⌊N/2⌋ + 1</code>) để bầu leader và ghi nhận thay đổi metadata. Cụm 2 controller cần đủ 2 phiếu — mất chỉ 1 nút là ngừng ghi metadata, độ sẵn sàng còn <em>tệ hơn</em> chạy 1 nút. Cụm 3 nút chịu hỏng 1 nút; cụm 5 nút chịu hỏng 2 nút.
    <br><em>Câu hỏi đào sâu "vì sao":</em> "Nếu active controller chuyển quyền trong chốc lát thì luồng ghi/đọc dữ liệu hiện tại có chết ngay không?" (Các leader partition hiện hữu vẫn tiếp tục phục vụ ghi/đọc bình thường trong lúc quorum bầu controller mới; chỉ các thay đổi metadata như tạo topic hay bầu lại leader tạm dừng ngắn.)
    <br><em>Lỗi hay gặp:</em> Tưởng nhầm 2 controller chịu lỗi giống cặp web server active-passive.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy đủ 3 chương trình kiểm chứng trong bài:</strong> Chạy lần lượt <code>node chay/kafka-0-2-cai-dat/01-mo-phong-advertised-listeners.mjs</code>, <code>node chay/kafka-0-2-cai-dat/02-mo-phong-cli-kraft-vong-doi.mjs</code> và <code>node chay/kafka-0-2-cai-dat/03-kiem-tra-cong-cu-pg-redis.mjs</code>. Sau đó mở <code>02-mo-phong-cli-kraft-vong-doi.mjs</code>, đổi <code>autoCreateTopics</code> từ <code>true</code> thành <code>false</code> rồi chạy lại để thấy lượt ghi nhầm vào <code>labflow.booking</code> bị chặn với lỗi <code>UNKNOWN_TOPIC_OR_PARTITION</code> và tổng số topic giữ nguyên bằng <code>1</code>.</li>
    <li><strong>Dựng cụm Kafka 4.4.0 KRaft + Kafka UI thật trên máy bạn:</strong> Lưu tệp <code>docker-compose.yml</code> ở Mục 1 vào một thư mục trên máy, chạy <code>docker compose up -d</code> và xác nhận <code>docker compose ps</code> hiện <code>kafka</code> ở trạng thái <code>(healthy)</code>.</li>
    <li><strong>Thực hiện trọn vòng 4 lệnh CLI:</strong> Tạo topic <code>labflow.bookings</code> (3 partition, RF 1), chạy <code>kafka-console-producer.sh</code> gửi 6 bản ghi JSON đầu tiên có khoá (<code>BK-01</code>..<code>BK-06</code>), đọc lại bằng <code>--group labflow-ui-check --from-beginning</code>, nhấn <code>Ctrl+C</code> dừng consumer (để commit offset), chạy lại <code>kafka-console-producer.sh</code> lần hai gửi thêm 3 bản ghi (<code>BK-07</code>..<code>BK-09</code>) rồi chạy <code>kafka-consumer-groups.sh --describe --group labflow-ui-check</code>.</li>
    <li><strong>Đối chiếu trên Kafka UI và thử độ bền volume:</strong> Mở <code>http://localhost:8080</code>, kiểm tra mục <strong>Consumers</strong> thấy tổng <code>LAG = 3</code>, sau đó chạy <code>docker compose down &amp;&amp; docker compose up -d</code> (không có <code>-v</code>) và xác nhận cả 9 bản ghi lẫn offset đã commit của nhóm vẫn còn nguyên vẹn trên Kafka UI.</li>
    <li><strong>Lưu sẵn <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code></strong> vào thư mục học của bạn để sẵn sàng cho Chương 4, 7 và 10 (kế tiếp: <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Bài 0.3 — Lab chương 0 &amp; Mốc dự án 0</a>).</li>
  </ol>
  <p><strong>Đạt khi:</strong> Lệnh <code>kafka-consumer-groups.sh --describe --group labflow-ui-check</code> hiện tổng <code>LAG = 3</code> (phân bố theo partition tuỳ <code>murmur2</code>), giao diện Kafka UI ở <code>http://localhost:8080</code> hiển thị cụm <code>labflow-local</code> còn đủ 9 bản ghi trong <code>labflow.bookings</code> sau khi <code>docker compose down &amp;&amp; up -d</code>, và cả 3 script trong <code>chay/kafka-0-2-cai-dat/</code> thoát gọn với mã 0.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">KRaft (Kafka Raft — đồng thuận tự trị không ZooKeeper)</span><span class="v">Chế độ tích hợp sẵn giúp cụm Kafka tự quản lý metadata và bầu controller bằng giao thức Raft (chế độ duy nhất từ Kafka 4.0).</span></div>
  <div class="kv"><span class="k">Broker (máy chủ môi giới nhật ký)</span><span class="v">Tiến trình Kafka lưu các tệp segment partition trên đĩa và phục vụ yêu cầu ghi/đọc của producer và consumer.</span></div>
  <div class="kv"><span class="k">Controller (nút điều phối cụm)</span><span class="v">Vai trò KRaft chịu trách nhiệm quản lý metadata cụm, tạo/xoá topic và bầu leader cho từng partition.</span></div>
  <div class="kv"><span class="k">Bootstrap servers (máy chủ khởi điểm)</span><span class="v">Địa chỉ ban đầu client gọi tới ở Bước 1 chỉ để hỏi danh sách Metadata và địa chỉ các leader partition.</span></div>
  <div class="kv"><span class="k">Advertised listeners (địa chỉ quảng bá)</span><span class="v">Cặp <code>host:port</code> broker trả về trong gói Metadata để client biết phải mở kết nối dữ liệu Bước 2 tới đâu.</span></div>
  <div class="kv"><span class="k">Topic auto-creation (tự tạo topic)</span><span class="v">Cấu hình <code>auto.create.topics.enable</code> (mặc định <code>true</code>) tự tạo topic 1 partition khi gọi tên chưa tồn tại; nên tắt để bắt lỗi gõ nhầm.</span></div>
  <div class="kv"><span class="k">Kafka UI (giao diện web quản trị Kafka)</span><span class="v">Bảng điều khiển kết nối qua listener nội bộ Docker để soi broker, topic, nội dung bản ghi và độ trễ consumer group.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Apache Kafka 4.4.0 chạy thuần chế độ KRaft</strong> (đã bỏ hẳn ZooKeeper từ bản 4.0.0); trên máy dev chỉ cần một container gộp vai <code>KAFKA_PROCESS_ROLES=broker,controller</code>.</li>
  <li><strong>Luôn tách 2 listener khi chạy trong Docker:</strong> <code>PLAINTEXT_HOST://localhost:9092</code> cho máy Host và <code>PLAINTEXT_INTERNAL://kafka:29092</code> cho container nội bộ như Kafka UI — vì Bước 2 của quá trình bắt tay luôn kết nối thẳng tới địa chỉ trong <code>KAFKA_ADVERTISED_LISTENERS</code>.</li>
  <li><strong>Chỉnh đủ cấu hình an toàn cho lab 1 node:</strong> hạ <code>KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1</code> (và các biến transaction log về <code>1</code>) để consumer group hoạt động, đồng thời đặt <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE="false"</code> để chặn topic ma khi gõ sai tên.</li>
  <li><strong>Thành thạo bộ 4 lệnh CLI đi kèm</strong> (<code>kafka-topics.sh</code>, <code>kafka-console-producer.sh</code>, <code>kafka-console-consumer.sh</code>, <code>kafka-consumer-groups.sh</code>) kết hợp Kafka UI (<code>http://localhost:8080</code>) để kiểm tra partition, offset và lag tận mắt.</li>
  <li><strong>Giữ môi trường dev kín và bền dữ liệu:</strong> gắn cổng ra <code>127.0.0.1</code> để không lộ broker không mật khẩu ra mạng Wi-Fi chung, và gắn named volume vào <code>/var/lib/kafka/data</code> để dữ liệu sống qua các lần khởi động lại.</li>
  <li><strong>Trọn bộ đồ nghề cả khoá đã sẵn sàng:</strong> Docker Compose cho Kafka 4.4.0 + Kafka UI cùng nguyên văn <code>cong-cu/pg-tam.mjs</code> và <code>cong-cu/redis-tam.mjs</code> cho các bài PostgreSQL/CDC và Redis sau — bước tiếp theo là tổng hợp cả Mục 0 ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Bài 0.3 (Lab chương 0 &amp; Mốc dự án 0)</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Tra cứu đầy đủ cấu hình KRaft, giá trị mặc định của broker/producer/consumer và bảng ánh xạ listener.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/quickstart" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Quickstart (Docker &amp; CLI)</span><span class="lc-sub">Hướng dẫn chính chủ từng bước chạy ảnh Docker apache/kafka và thử tạo topic, console producer, console consumer.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/community/downloads/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Downloads &amp; Ảnh Docker chính thức</span><span class="lc-sub">Bản phát hành hiện hành Apache Kafka 4.4.0, mã kiểm toàn vẹn và tag ảnh apache/kafka, apache/kafka-native.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent — Giới thiệu Apache Kafka</span><span class="lc-sub">Giải thích mạch lạc kiến trúc KRaft controller, broker, listener và luồng làm việc của client.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tra cứu initdb, pg_config, psql và tham số wal_level=logical dùng bởi cong-cu/pg-tam.mjs ở Chương 4 và Chương 7.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — 🧪 Lab 0: Rescue LabFlow's Event Pipeline & Project Milestone 0|||0.3 — 🧪 Lab 0: Giải cứu luồng sự kiện LabFlow & Mốc dự án 0",
      slug: "kafka-0-3-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 0 (chọn mô hình nhắn tin, vá Docker Compose Kafka 4.4.0 KRaft, cô lập consumer group, phát lại an toàn và thứ tự theo key) kèm hướng dẫn hoàn thành Mốc dự án 0 cho đề tài cuối khoá.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.3 · Lab &amp; Project Milestone 0</span>
<h2>Lab 0: Rescue LabFlow's event pipeline before demo week — and ship Project Milestone 0</h2>
<p class="lead">Reading about Kafka feels easy until a real system breaks right before launch. In this hands-on lab, you take over an urgent pre-launch ticket for <strong>LabFlow</strong> that combines every concept from Section 0: choosing the right messaging model, fixing a broken single-node <strong>Apache Kafka 4.4.0 (KRaft)</strong> Docker Compose stack, isolating consumer groups, making event replay safe, and keeping per-entity order — then apply the exact same architecture checklist to ship <strong>Project Milestone 0</strong> on your chosen capstone domain.</p>

<div class="callout ok"><p>↪ Recap of foundations already covered: <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Background Jobs 0.1</a> (work queues), <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a> (Pub/Sub vs Streams), <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3</a> (queue vs log vs pub/sub), and <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1</a> / <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">9.3</a> (Compose &amp; healthchecks).</p></div>
<p>Within this course, Lab 0 synthesizes <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">0.9</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">0.1</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">0.2</a> into one practical debugging exercise and your first portfolio milestone.</p>

<h3>1. Scenario &amp; real-world ticket (Ticket LF-001)</h3>
<p>Imagine it is Monday morning, one week before your team's <strong>LabFlow</strong> demo (university lab room booking, equipment checkout/return, late fees, IoT alerts, and AI assistant). Over the weekend, a teammate heard "big companies use Kafka everywhere" and rushed to wire Kafka into the project. Now four things are broken at once:</p>
<ul>
  <li><strong>Wrong tool for the job:</strong> They pushed 24-hour cancellable reminders, ephemeral "typing…" chat signals, and single-worker image thumbnails into Kafka — while leaving room booking lifecycle events on synchronous HTTP calls that drop updates whenever a downstream service restarts.</li>
  <li><strong>Broken local Kafka 4.4.0 Docker Compose:</strong> The single-node KRaft container fails to elect a controller, host apps cannot connect after the Metadata handshake, Kafka UI gets <code>ECONNREFUSED</code>, consumer groups hang on <code>GROUP_COORDINATOR_NOT_AVAILABLE</code>, typos silently spawn ghost 1-partition topics, and every restart wipes all events.</li>
  <li><strong>Silent event loss &amp; double-charged fees:</strong> The notification service and analytics service accidentally share the same <code>group.id</code>, a late-joining audit service starts with <code>auto.offset.reset=latest</code> and misses all history, and replaying the billing group after a bug fix charges students twice.</li>
  <li><strong>Scrambled equipment history:</strong> Equipment checkout, late-return, and fee-assessment events are sent with <code>key=null</code>, scattering one piece of equipment across all 3 partitions so parallel workers see step 3 before step 1.</li>
</ul>

<p>Think of this ticket like auditing a hospital shift desk before inspection: you would not rent a freight truck to hand a sticky note to the nurse next to you (choosing Kafka vs queue/pub-sub), you would not print the wrong room extension on the front-desk business card (<code>KAFKA_ADVERTISED_LISTENERS</code>), you would not let two separate departments share one clipboard bookmark (<code>group.id</code>), and you would not file three pages of the same patient's chart into three random folders (<code>key=null</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Classify 5 flows</span><span class="lz-d">Assign each LabFlow flow to Kafka Log, Work Queue, or Pub/Sub based on multi-consumer &amp; replay needs.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Fix KRaft 4.4.0</span><span class="lz-d">Repair all 6 single-node Docker Compose settings: KRaft role, dual listeners, internal RF=1, auto-create off, volume.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Isolate &amp; replay</span><span class="lz-d">Separate <code>group.id</code>, start late <code>audit-group</code> at <code>earliest</code>, and make billing replay idempotent.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4 + M0</span><span class="lz-t">Key order &amp; Milestone 0</span><span class="lz-d">Pin <code>equipmentId</code> as partition key, verify lag catch-up, then write Milestone 0 for your own capstone topic.</span></div>
</div>

<p><strong>Your numbered requirements:</strong></p>
<ol>
  <li><strong>Requirement 1 (Architecture triage — 2.0 pts):</strong> Fix <code>FLOW_DECISIONS</code> in the starter harness so all 5 LabFlow flows use the right primitive (<code>kafka</code>, <code>work-queue</code>, or <code>pubsub</code>), and be able to justify each choice in one sentence.</li>
  <li><strong>Requirement 2 (KRaft single-node Compose — 2.0 pts):</strong> Fix all 6 misconfigurations in <code>COMPOSE_CONFIG</code> so both Host clients (<code>localhost:9092</code>) and Docker-network clients like Kafka UI (<code>kafka:29092</code>) pass the 2-step Metadata handshake, internal <code>__consumer_offsets</code> works on 1 broker, typos fail fast, and events survive container recreation.</li>
  <li><strong>Requirement 3 (Consumer group isolation &amp; safe replay — 2.5 pts):</strong> Fix <code>CONSUMER_CONFIG</code> so <code>notification</code> and <code>analytics</code> each receive all <code>12/12</code> events, late-joining <code>audit-group</code> catches all <code>12/12</code> historical events, and replaying <code>billing-group</code> from offset <code>0</code> after a 50%-undercharge bug reaches the exact <code>300000</code> VND total with <code>0</code> duplicates and <code>0</code> extra emails sent.</li>
  <li><strong>Requirement 4 (Per-key ordering &amp; lag recovery — 1.5 pts):</strong> Fix <code>PRODUCER_CONFIG</code> so all 3 lifecycle events of every equipment (<code>EQ-01..EQ-04</code>) stay in one partition with <code>0</code> out-of-order transitions even when partitions are read in reverse/parallel order, and verify <code>analytics</code> catches up from <code>lag=5</code> to <code>lag=0</code> after a simulated deploy pause.</li>
  <li><strong>Requirement 5 (Local Kafka verification &amp; Project Milestone 0 — 2.0 pts):</strong> Verify the real CLI flow on your local Docker Compose stack from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> and commit <code>docs/milestone-0-event-map.md</code> for the capstone domain you registered in <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a>.</li>
</ol>

<h3>2. Starter code — run now to see all 4 FAIL checks</h3>
<p>First, run the starter verification script <code>chay/kafka-0-3-lab/01-khoi-dau-lab-0.mjs</code> in pure Node.js (Node 22+, zero npm packages required). This is a <strong>simulation</strong> of Kafka's model (append-only partitions, committed offset = next offset to read, consumer group partition splitting, and replay) built specifically so you can test and iterate in milliseconds before running the real Docker Compose commands on your laptop.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt of the 4 TODO blocks in chay/kafka-0-3-lab/01-khoi-dau-lab-0.mjs</span>
<span class="tok-comment">// TODO 1: Fix classification of the 5 flows ('kafka' | 'work-queue' | 'pubsub')</span>
const FLOW_DECISIONS = {
  'booking.lifecycle': 'sync-http',   <span class="tok-comment">// 3 independent reader groups + replay after bug fix</span>
  'reminder.24h': 'kafka',            <span class="tok-comment">// Delayed 24h email, cancellable by bookingId</span>
  'ai-chat.typing': 'kafka',          <span class="tok-comment">// Ephemeral "typing..." indicator in AI chat</span>
  'equipment.late-fee': 'work-queue', <span class="tok-comment">// 3 independent groups (Billing, Audit, Notify) + replay</span>
  'image.thumbnail': 'kafka',         <span class="tok-comment">// Resize handover photo on 6 GB VPS, 1 worker done</span>
};

<span class="tok-comment">// TODO 2: Fix 6 single-node Apache Kafka 4.4.0 (KRaft) Docker Compose mistakes</span>
const COMPOSE_CONFIG = {
  processRoles: 'broker',
  advertisedHost: 'kafka:29092',
  advertisedInternal: 'localhost:9092',
  offsetsTopicReplicationFactor: 3,
  autoCreateTopicsEnable: true,
  hasNamedVolume: false,
};

<span class="tok-comment">// TODO 3: Split group.id, fix audit auto.offset.reset, enable idempotent replay</span>
const CONSUMER_CONFIG = {
  notificationGroupId: 'labflow-shared-group',
  analyticsGroupId: 'labflow-shared-group',
  auditAutoOffsetReset: 'latest',
  billingIdempotent: false,
};

<span class="tok-comment">// TODO 4: Set equipmentId as partition key instead of null</span>
const PRODUCER_CONFIG = {
  useEquipmentIdAsKey: false,
};</code></pre>

<pre><code class="language-bash">node chay/kafka-0-3-lab/01-khoi-dau-lab-0.mjs</code></pre>

<p>Real execution output (measured on the authoring machine — macOS arm64, Node v26.8.1; deterministic across machines):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 0 (Khởi đầu): Kiểm toán sự cố tiền ra mắt LabFlow (Ticket LF-001) ===

[Kiểm tra 1 — Chọn mô hình &amp; công cụ] FAIL (0/5 đúng)
  Sai ở: booking.lifecycle (đang chọn=sync-http), reminder.24h (đang chọn=kafka), ai-chat.typing (đang chọn=kafka), equipment.late-fee (đang chọn=work-queue), image.thumbnail (đang chọn=kafka)
[Kiểm tra 2 — Docker Compose KRaft 1 node] FAIL (0/6 cấu hình đạt)
  - thiếu controller -&gt; KRaft không khởi động được
  - Host nhận "kafka:29092" -&gt; ENOTFOUND ở Bước 2
  - Kafka UI nhận "localhost:9092" -&gt; ECONNREFUSED ở Bước 2
  - __consumer_offsets RF=3 &gt; 1 broker -&gt; GROUP_COORDINATOR_NOT_AVAILABLE
  - auto.create.topics.enable=true -&gt; gõ nhầm đẻ topic ma 1 partition
  - thiếu named volume -&gt; tái tạo container mất 12/12 bản ghi
[Kiểm tra 3 — Cô lập nhóm &amp; Phát lại an toàn] FAIL (0/3 tiêu chí đạt)
  notification=8/12 | analytics=4/12 | audit(vào muộn)=0/12
  billing sau phát lại=450000đ (chuẩn=300000đ, lệch=150000đ, trùng=8) | email gửi thêm khi billing phát lại=0 (trước phát lại=8)
[Kiểm tra 4 — Thứ tự theo key &amp; Hồi phục lag] FAIL
  thiết bị bị tách nhiều partition=4/4 | sai thứ tự khi đọc song song=6 | lag lúc dừng=5 -&gt; lag sau bắt kịp=0

TỔNG KẾT LAB 0: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 0 = 10.0)</div>

<p>Look closely at two sneaky details in that failing output:</p>
<ul>
  <li>In <strong>Check 3</strong>, notice <code>billing</code> ended up at <code>450000</code> VND instead of <code>300000</code> VND (<code>+150000</code> VND overcharge, <code>8</code> duplicate charges). Why? There are 4 equipment items × (<code>25000</code> + <code>50000</code>) = <code>300000</code> VND total across 8 fee-bearing events. Pass 1 had a 50%-undercharge bug (charging <code>150000</code> VND). When the team fixed the formula and replayed from offset <code>0</code> without deduplicating by <code>eventId</code>, the naive consumer added the full <code>300000</code> VND right on top of the old <code>150000</code> VND!</li>
  <li>In <strong>Check 3 &amp; 4</strong>, notice <code>lag sau bắt kịp=0</code> (lag reached zero!) even though <code>analytics</code> only saw <code>4/12</code> events and <code>notification</code> only saw <code>8/12</code>. Because both services shared <code>labflow-shared-group</code>, Kafka split the 3 partitions between them (partitions <code>0, 1</code> went to notification; partition <code>2</code> went to analytics). Together they drained all 12 events so the group's lag dashboard looked completely green — while both services silently lost data with zero exceptions!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Trusting "LAG = 0 and zero error logs" when two services accidentally share a <code>group.id</code>, or expecting <code>--from-beginning</code> to replay an existing group.</strong> Sharing a <code>group.id</code> turns two independent subscribers into competing workers inside one group: each service silently drops the partitions assigned to the other while group lag reads <code>0</code>. Equally dangerous: <code>auto.offset.reset=earliest</code> (or CLI <code>--from-beginning</code>) ONLY applies when a consumer group has <em>no committed offset yet</em>. Once a group has committed offsets, restarting it with <code>--from-beginning</code> reads zero old records — you must explicitly stop the consumer and run <code>kafka-consumer-groups.sh --reset-offsets --to-earliest --execute</code> (and your handler MUST be idempotent first).</p></div>

<h3>3. Progressive hints in 3 tiers (try first before reading on)</h3>
<p>Copy <code>chay/kafka-0-3-lab/01-khoi-dau-lab-0.mjs</code> (or edit your own working copy) and try fixing all 4 TODO blocks yourself first. Only move to the next tier when you are genuinely stuck.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Check 1 → Revisit Lesson 0.9 &amp; 0.1</div><div class="lz-nsub">Ask two questions per flow: "How many independent groups need this fact?" and "Do we ever need to replay history, or do we need per-job delay/cancel?"</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Check 2 → Revisit Lesson 0.2</div><div class="lz-nsub">Single-node KRaft must be both broker and controller; advertised addresses must match the caller's network; internal replication factors cannot exceed broker count (1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Check 3 → Revisit Lesson 0.1 &amp; 0.8</div><div class="lz-nsub">One independent business purpose = one unique <code>group.id</code>. Late-joining readers need <code>earliest</code>. Replaying financial writes requires upsert/dedup by deterministic <code>eventId</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Check 4 → Revisit Lesson 0.8 &amp; 0.2</div><div class="lz-nsub">Kafka guarantees strict offset order ONLY within a single partition, never across partitions. Same entity key ⇒ same partition (when partition count stays fixed).</div></div></div>
</div>

<h4>Tier 1 — Direction (concept check)</h4>
<div class="callout warn">
  <ul>
    <li><strong>Task 1:</strong> A Kafka partition is read sequentially — you cannot efficiently delay one record for 24 hours or delete it by ID if cancelled. Ephemeral "typing…" indicators do not need disk retention or replay. Single-worker image resizing does not have multiple independent consumers.</li>
    <li><strong>Task 2:</strong> In Kafka 4.x (ZooKeeper removed in 4.0.0), a single-node dev container must serve clients <em>and</em> run the KRaft metadata quorum. And remember the 2-step handshake: Host talks to <code>localhost</code>, containers inside Docker bridge talk to service name <code>kafka</code>.</li>
    <li><strong>Task 3:</strong> Think about the rule "each partition is assigned to at most one consumer inside the same consumer group." Also check what Kafka's default <code>auto.offset.reset</code> (<code>latest</code>) does when a brand-new group joins after events were already written.</li>
    <li><strong>Task 4:</strong> Without a key, events for <code>EQ-01</code> are spread across partitions <code>0</code>, <code>1</code>, and <code>2</code>. If worker 2 finishes before worker 0, step 3 is processed before step 1.</li>
  </ul>
</div>

<h4>Tier 2 — Concrete mechanisms &amp; Kafka config names</h4>
<div class="callout warn">
  <ul>
    <li><strong>Task 1:</strong> Only <code>booking.lifecycle</code> and <code>equipment.late-fee</code> need <code>'kafka'</code> (3 independent reader groups + replay). Both <code>reminder.24h</code> and <code>image.thumbnail</code> belong on <code>'work-queue'</code> (BullMQ or PostgreSQL queue). <code>ai-chat.typing</code> belongs on <code>'pubsub'</code>.</li>
    <li><strong>Task 2:</strong> Check all 6 fields: <code>processRoles</code> needs both roles separated by a comma; <code>advertisedHost</code> must be reachable from your laptop (<code>localhost:9092</code>); <code>advertisedInternal</code> must be reachable from <code>kafka-ui</code> (<code>kafka:29092</code>); <code>offsetsTopicReplicationFactor</code> must be <code>1</code>; turn <code>autoCreateTopicsEnable</code> off (<code>false</code>); turn <code>hasNamedVolume</code> on (<code>true</code>).</li>
    <li><strong>Task 3:</strong> Give <code>notificationGroupId</code> and <code>analyticsGroupId</code> two distinct names (e.g., <code>'notification-group'</code> and <code>'analytics-group'</code>); set <code>auditAutoOffsetReset: 'earliest'</code>; set <code>billingIdempotent: true</code> so replay adjusts only the delta per <code>eventId</code> instead of double-charging.</li>
    <li><strong>Task 4:</strong> Enable <code>useEquipmentIdAsKey: true</code> so every record for the same <code>equipmentId</code> hashes to the same partition.</li>
  </ul>
</div>

<p><strong>Mapping Task 2 simulation fields → real <code>apache/kafka:4.4.0</code> Docker Compose variables (from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>):</strong></p>
<table>
  <thead>
    <tr>
      <th>Field in <code>COMPOSE_CONFIG</code></th>
      <th>Real variable in Lesson 0.2 Compose</th>
      <th>Why a 1-node KRaft lab needs it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>processRoles: 'broker,controller'</code></td>
      <td><code>KAFKA_PROCESS_ROLES: broker,controller</code><br />(with <code>KAFKA_NODE_ID: 1</code> &amp; <code>KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka:9093</code>)</td>
      <td>Runs both data broker and KRaft metadata controller inside the single container.</td>
    </tr>
    <tr>
      <td><code>advertisedHost: 'localhost:9092'</code></td>
      <td><code>KAFKA_LISTENERS</code> (<code>PLAINTEXT_HOST://0.0.0.0:9092</code>)<br /><code>KAFKA_ADVERTISED_LISTENERS</code> (<code>PLAINTEXT_HOST://localhost:9092</code>)</td>
      <td>Binds port <code>9092</code> and returns <code>localhost:9092</code> in Step 2 Metadata to Host apps/CLI.</td>
    </tr>
    <tr>
      <td><code>advertisedInternal: 'kafka:29092'</code></td>
      <td><code>KAFKA_LISTENERS</code> (<code>PLAINTEXT_INTERNAL://0.0.0.0:29092</code>)<br /><code>KAFKA_ADVERTISED_LISTENERS</code> (<code>PLAINTEXT_INTERNAL://kafka:29092</code>)</td>
      <td>Binds internal port <code>29092</code> and returns <code>kafka:29092</code> in Step 2 Metadata to sibling containers like <code>kafka-ui</code>.</td>
    </tr>
    <tr>
      <td><code>offsetsTopicReplicationFactor: 1</code></td>
      <td><code>KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1</code></td>
      <td>Allows internal <code>__consumer_offsets</code> to be created on 1 broker instead of stalling with <code>GROUP_COORDINATOR_NOT_AVAILABLE</code>.</td>
    </tr>
    <tr>
      <td><code>autoCreateTopicsEnable: false</code></td>
      <td><code>KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code></td>
      <td>Fails fast when a producer/consumer misspells a topic name instead of silently creating a 1-partition ghost topic.</td>
    </tr>
    <tr>
      <td><code>hasNamedVolume: true</code></td>
      <td><code>volumes: kafka_data:/var/lib/kafka/data</code><br />(paired with <code>KAFKA_LOG_DIRS: /var/lib/kafka/data</code>)</td>
      <td>Persists KRaft metadata, topic segments, and offsets across container recreation.</td>
    </tr>
    <tr>
      <td><em>Extra 1-node pair in Lesson 0.2 (for transactions)</em></td>
      <td><code>KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1</code><br /><code>KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1</code></td>
      <td>Required on a 1-node cluster whenever you run transactional producers or exactly-once semantics so internal <code>__transaction_state</code> does not block waiting for 3 replicas / 2 ISR.</td>
    </tr>
  </tbody>
</table>

<h4>Tier 3 — Exact verification target before checking the solution</h4>
<div class="callout warn">
  <p>Before peeking at the Reference solution below, verify that your modified script prints <strong>all four</strong> of these lines: <code>PASS (5/5 đúng)</code>, <code>PASS (6/6 cấu hình đạt)</code>, <code>billing sau phát lại=300000đ (chuẩn=300000đ, lệch=0đ, trùng=0)</code>, and <code>thiết bị bị tách nhiều partition=0/4 | sai thứ tự khi đọc song song=0</code> — ending with <code>4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 0 = 10.0)</code>.</p>
</div>

<h3>4. Scoring rubric for Lab 0 (10 points total)</h3>
<p>Grade your own submission honestly using this 10-point rubric: the automated Node harness grades the 4 code checks directly on the rubric's 8-point code scale (<code>2.0 + 2.0 + 2.5 + 1.5 = 8.0</code> points, reported as <code>4/4 PASS</code>), while the remaining <code>2.0</code> points are reserved specifically for your local Docker/CLI proof and Project Milestone 0 deliverable (<code>8.0 + 2.0 = 10.0</code> total):</p>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>What earns full credit</th>
      <th>Max points</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Flow classification (Check 1)</strong></td>
      <td>All 5 LabFlow flows classified correctly (<code>5/5 PASS</code>) AND you can explain why <code>reminder.24h</code> and <code>ai-chat.typing</code> must NOT go to Kafka.</td>
      <td>2.0</td>
    </tr>
    <tr>
      <td><strong>2. KRaft 4.4.0 Compose fixes (Check 2)</strong></td>
      <td>All 6 single-node settings fixed (<code>6/6 PASS</code>), including both advertised listeners and <code>offsetsTopicReplicationFactor=1</code>.</td>
      <td>2.0</td>
    </tr>
    <tr>
      <td><strong>3. Group isolation &amp; safe replay (Check 3)</strong></td>
      <td><code>notification=12/12</code>, <code>analytics=12/12</code>, late <code>audit=12/12</code>, and replayed <code>billing=300000</code> VND with <code>0</code> duplicates and <code>0</code> extra emails (<code>3/3 PASS</code>).</td>
      <td>2.5</td>
    </tr>
    <tr>
      <td><strong>4. Per-key order &amp; lag catch-up (Check 4)</strong></td>
      <td><code>0/4</code> split equipment keys, <code>0</code> out-of-order events under parallel partition reads, and lag drops cleanly from <code>5</code> to <code>0</code>.</td>
      <td>1.5</td>
    </tr>
    <tr>
      <td><strong>5. Milestone 0 deliverable &amp; local proof</strong></td>
      <td><code>docs/milestone-0-event-map.md</code> committed for your registered capstone topic (≥ 2 Kafka flows with ≥ 3 independent groups, ≥ 2 non-Kafka flows with rationale) + verified local KRaft Compose / CLI run from Lesson 0.2.</td>
      <td>2.0</td>
    </tr>
    <tr>
      <td><strong>Total</strong></td>
      <td><strong>Ready to advance to Section 0 Quiz (0.4) and Chapter 1</strong></td>
      <td><strong>10.0</strong></td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Project Milestone 0 — Event map &amp; tool decision for your capstone topic</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a>, you chose one course-long capstone domain (Event-Driven LabFlow by default, one of the 4 variants, or your custom domain). <strong>Milestone 0</strong> lays the architectural foundation before you write a single producer or consumer in Chapters 1–6: you map your domain's events, draw the boundary between Kafka and simpler tools, and confirm your local Kafka 4.4.0 lab runs cleanly.</p>

<p><strong>What Milestone 0 means for each registered theme:</strong></p>
<table>
  <thead>
    <tr>
      <th>Capstone theme (from Lesson 0.8)</th>
      <th>Flows that BELONG on Kafka (≥ 3 independent groups + replay)</th>
      <th>Flows that should STAY OFF Kafka (Work Queue / Pub/Sub)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Event-Driven LabFlow (default)</strong></td>
      <td><code>labflow.bookings</code> (key: <code>roomId</code> or <code>bookingId</code> — Email, Search, Analytics) · <code>labflow.equipment.events</code> (key: <code>equipmentId</code> — Billing, Audit, Notify)</td>
      <td>24h pre-lab reminder email (Work Queue) · Handover photo resize (Work Queue) · AI chat "typing…" indicator (Pub/Sub)</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (E-commerce)</strong></td>
      <td><code>shop.orders.events</code> (key: <code>orderId</code> — Inventory, Payment, Shipping, Revenue Analytics) · <code>shop.payments.events</code> (key: <code>orderId</code> — Settlement, Audit, Receipt)</td>
      <td>15-minute unpaid order expiry timer (Work Queue / DB cron) · Live flash-sale banner toast (Pub/Sub)</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Ride-hailing / delivery)</strong></td>
      <td><code>ride.trips.events</code> (key: <code>tripId</code> — Matching, Fare Billing, Safety Audit, Surge Analytics) · <code>ride.driver.locations</code> (key: <code>driverId</code>)</td>
      <td>Receipt PDF generation (Work Queue) · Ephemeral "driver is typing" chat status (Pub/Sub)</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Fintech &amp; audit)</strong></td>
      <td><code>bank.transfers.events</code> (key: <code>accountId</code> — Ledger Settlement, Fraud Window, Immutable Audit, Push Alert)</td>
      <td>Monthly PDF statement export (Work Queue) · OTP SMS with 60s expiry (Work Queue / direct API)</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Social feed like expanded <code>cuongthai.com</code>)</strong></td>
      <td><code>campus.posts.events</code> (key: <code>postId</code> — Feed Fan-out, Search Index Sync, Moderation Audit, View Counter)</td>
      <td>Avatar/video transcoding (Work Queue) · Live online-presence dots (Pub/Sub)</td>
    </tr>
    <tr>
      <td><strong>6. Custom domain (self-chosen)</strong></td>
      <td>At least <strong>2 event topics</strong> with explicit partition keys, each read by ≥ <strong>3 independent consumer groups</strong>, plus 1 flow planned for PostgreSQL CDC in Chapter 7.</td>
      <td>At least <strong>2 non-Kafka flows</strong> explicitly assigned to Work Queue or Pub/Sub with a one-sentence reason why Kafka would be overkill or awkward.</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Event Map</span><span class="lz-v"><code>docs/milestone-0-event-map.md</code> — Table of ≥ 5 domain flows, chosen primitive (Kafka / Work Queue / Pub/Sub), partition key, and ≥ 3 independent consumer groups.</span></div>
  <div class="lz-layer"><span class="lz-k">2. ADR-0001</span><span class="lz-v">A short 10-line Architecture Decision Record inside the same file explaining <em>why</em> Kafka is justified for your chosen flows — and why you kept delayed/ephemeral flows off Kafka.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Local KRaft</span><span class="lz-v"><code>infra/docker-compose.yml</code> (Apache Kafka 4.4.0 KRaft + Kafka UI from Lesson 0.2, ports bound to <code>127.0.0.1</code>, <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Live Proof</span><span class="lz-v">Terminal output (or Kafka UI screenshot) showing one topic created with 3 partitions, ≥ 6 keyed records produced, and 2 distinct consumer groups reading independently with <code>LAG=0</code>.</span></div>
</div>

<p><strong>Minimal working blueprint — <code>docs/milestone-0-event-map.md</code> (sample for LabFlow):</strong></p>
<pre><code class="language-text"># Milestone 0 — Event-Driven LabFlow (Event Map &amp; ADR-0001)

## 1. Flow Classification
| Flow | Tool | Partition Key | Independent Consumer Groups | Why |
|---|---|---|---|---|
| labflow.bookings | Kafka | bookingId | email-group, search-group, analytics-group | 3 teams read same facts + replay |
| labflow.equipment.events | Kafka | equipmentId | billing-group, audit-group, notify-group | Strict per-item order + safe replay |
| reminder.24h | Work Queue | - | reminder-worker (1 queue) | Delayed 24h + cancellable by ID |
| image.thumbnail | Work Queue | - | media-worker (1 queue) | Heavy CPU job, done once |
| ai-chat.typing | Pub/Sub | - | socket-gateway | Ephemeral, loss acceptable |

## 2. ADR-0001 — Why Kafka here, and where NOT
- Decision: Use Kafka ONLY for multi-consumer business facts needing history/replay.
- Trade-off: Running KRaft costs RAM &amp; operational discipline (lag alerts, schemas),
  so dev Compose runs on our laptop (never squeezed onto a 6 GB VPS beside PostgreSQL).</code></pre>

<div class="note-ct"><strong>Real-world discipline from cuongthai.com:</strong> cuongthai.com runs Next.js, Express, PostgreSQL, and Redis on a single 6 GB RAM VPS, while Docker builds run on a separate build machine (after VPS builds hit OOM <code>exit 137</code> and disk dropped to 1.8 GB on 18/08/2026). That is why ADR-0001 matters in real life: you never deploy a Kafka cluster onto a tight single-VPS production box without measuring RAM, disk retention, and team need first. Run your local Kafka lab on your dev machine for Milestone 0 through Chapter 11!</div>

<div class="callout ok">
  <p><strong>🎯 Done when (Milestone 0 acceptance checklist):</strong></p>
  <ul>
    <li>Your modified <code>01-khoi-dau-lab-0.mjs</code> prints <code>4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 0 = 10.0)</code>.</li>
    <li>Your repository has <code>docs/milestone-0-event-map.md</code> naming your registered capstone theme, classifying ≥ 5 flows (at least 2 Kafka flows with ≥ 3 independent consumer groups and explicit partition keys, plus at least 2 non-Kafka flows with rationale).</li>
    <li>Your local <code>infra/docker-compose.yml</code> (Apache Kafka 4.4.0 KRaft) starts <code>(healthy)</code> on your machine, you created one 3-partition topic, produced ≥ 6 keyed records, and verified 2 independent groups via <code>kafka-consumer-groups.sh --describe</code> (or Kafka UI at <code>http://localhost:8080</code>).</li>
  </ul>
  <p><strong>How to submit / archive:</strong> Commit your files with tag <code>milestone-0</code> in your capstone Git repository and save your terminal verification output in <code>docs/milestone-0-proof.txt</code> so Chapters 1–11 can build directly on top of it.</p>
</div>

<h3>6. Production traps, real incidents, and the attacker's perspective</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forcing delayed jobs (like <code>reminder.24h</code>) or heavy batch jobs into Kafka partitions just to "use one broker for everything."</strong> A Kafka partition is an ordered log read sequentially by offset. If a consumer tries to sleep or hold a record until 24 hours later, it either blocks every subsequent event in that partition or exceeds <code>max.poll.interval.ms</code> (default <code>300000</code> ms = 5 minutes in Kafka 4.x), causing the broker to kick the consumer out and trigger repeated rebalances (as you saw in <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Lesson 0.9</a>). Keep delayed, cancellable, and heavy-CPU single-worker tasks in a Work Queue (BullMQ / PostgreSQL).</p></div>

<p><strong>Three "What if…?" questions to test your instinct before going to production:</strong></p>
<ul>
  <li><strong>What if a student cancels Room A101 two hours before the 24-hour reminder fires?</strong> On a Work Queue (BullMQ/PostgreSQL), you delete or mark the scheduled job cancelled by <code>bookingId</code> in O(1). On Kafka, records are append-only — you cannot delete one record in the middle of a partition segment, so you would have to maintain a separate cancellation state check anyway.</li>
  <li><strong>What if you edit <code>CLUSTER_ID</code> in <code>docker-compose.yml</code> while keeping the old <code>kafka_data</code> named volume?</strong> The container refuses to start. <code>CLUSTER_ID</code> is written into the volume the first time it is formatted; on every later start the image compares the two values, and a mismatch stops the container instead of reformatting your data. Put the old value back and it starts again. If you genuinely want a fresh cluster ID on your local dev machine, remove the volume explicitly with <code>docker compose down -v</code> — and NEVER run <code>-v</code> on a shared staging/production server!</li>
  <li><strong>What if you reset offsets on <code>billing-group</code> when it triggers an external bank transfer or email API?</strong> Kafka can replay its own log cleanly, but it cannot "un-send" an email or "un-charge" a bank card. That is why every consumer with external side effects must record a deterministic idempotency key (like <code>eventId</code>) in PostgreSQL inside the same database transaction — a technique you will build in depth in <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>.</li>
</ul>

<p><strong>Real-world engineering lessons (verified public sources):</strong></p>
<ul>
  <li><strong>Cloudflare — 1 trillion inter-service messages (blog 19/07/2022) &amp; stuck consumer liveness (blog 24/01/2023):</strong> Cloudflare has operated Kafka in production since 2014 (14 separate clusters, roughly 330 nodes across data centers), enforcing strict event discipline such as one Protobuf schema per topic on its "Messagebus" cluster. In January 2023, they documented a classic operational trap on Kubernetes: traditional liveness probes only checked whether a consumer still held an open broker connection, so a <em>wedged</em> consumer reported "healthy" while processing nothing. Cloudflare switched liveness checks to monitor actual <strong>committed offset / lag progress</strong> — proving why Milestone 0's habit of inspecting <code>CURRENT-OFFSET</code> and <code>LAG</code> directly is a core production skill.</li>
  <li><strong><code>Dev-vs-prod leak:</code></strong> Running local tests with real production Cloudflare R2 keys left junk test files on the production bucket and sent real automated report emails to fake addresses. The fix was mandatory sandboxing for storage and email outside production — the exact same rule applies to Kafka: your local dev Compose must never share bootstrap addresses or credentials with staging or production.</li>
</ul>

<div class="callout danger">
  <p><strong>Attacker's perspective (hypothetical scenario) — Leaving dev Compose exposed on <code>0.0.0.0:9092</code> without authentication:</strong> Imagine a student copies a tutorial <code>docker-compose.yml</code> onto a public VPS or runs it on open campus Wi-Fi with <code>ports: ["9092:9092"]</code> (which binds to <code>0.0.0.0</code>, every network interface) and <code>PLAINTEXT</code> (zero TLS, zero SASL, zero ACL). Any attacker on the same network can run <code>kafka-console-producer.sh</code> to inject forged <code>FEE_ASSESSED</code> or <code>BOOKING_CREATED</code> events — or run <code>kafka-consumer-groups.sh --reset-offsets --to-earliest --execute</code> to force a non-idempotent billing consumer to double-charge every student, or read sensitive student data from retained topics.</p>
  <p><strong>How to defend:</strong> (1) On your laptop, ALWAYS bind dev ports strictly to <code>127.0.0.1:9092:9092</code> and <code>127.0.0.1:8080:8080</code>; (2) turn <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code> so no client can spawn arbitrary topics; (3) in shared/production clusters, enforce TLS encryption, SASL authentication, and per-service least-privilege ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>); (4) keep dev credentials 100% isolated from production (a common lesson).</p>
</div>

<h3>How companies do this in practice</h3>
<p>Before a production engineering team spins up a single Kafka topic, they follow a lightweight version of the exact Milestone 0 workflow you just practiced:</p>
<ul>
  <li><strong>Write a 1-page ADR before provisioning infrastructure:</strong> Every new topic proposal answers: who are the independent consumer groups, what is the partition key, what is the retention period, and why isn't a PostgreSQL table or Work Queue enough?</li>
  <li><strong>Declarative topics as code + strict naming:</strong> Production disables <code>auto.create.topics.enable</code> and manages topics, partition counts, and ACLs via Terraform or GitOps PRs — never clicked manually in Kafka UI. Consumer groups follow an ownership prefix like <code>&lt;service&gt;.&lt;purpose&gt;.v1</code> so two teams can never collide on a shared <code>group.id</code>.</li>
  <li><strong>Event contracts &amp; runbooks from day one:</strong> Every topic has a documented owner and payload contract reviewed in Git, paired with lag dashboards (watching both lag spikes and flatlined offsets per Cloudflare's 2023 lesson) and a written replay runbook requiring an idempotency check before any <code>--reset-offsets</code> command is approved.</li>
</ul>

<h3>What interviewers will ask</h3>
<p>Defending your Lab 0 fixes and Milestone 0 design prepares you directly for these three backend interview questions:</p>
<ol>
  <li><strong>[Intern / Fresher] "In your project, why did you put booking events on Kafka but put 24-hour reminder emails on BullMQ/PostgreSQL?"</strong>
    <br /><em>Model answer:</em> Booking events are domain facts consumed by three independent groups (email, search, analytics) that need independent offsets and historical replay after bug fixes — Kafka's append-only log fits naturally. A 24-hour reminder is a scheduled, cancellable task for one worker; Kafka partitions are read sequentially and do not support efficient per-message arbitrary delays or mid-log deletion.
    <br /><em>Follow-up "why":</em> "What breaks if you try to wait inside a Kafka consumer for a delayed event?" (You block the partition and risk exceeding <code>max.poll.interval.ms</code>, triggering repeated rebalances.)
    <br /><em>Common mistake:</em> Saying "I put everything on Kafka so the architecture looks cleaner" without weighing operational cost or per-job cancellation.</li>
  <li><strong>[1–2 years] "A consumer group's lag dashboard shows <code>LAG = 0</code> and zero errors, yet Analytics is missing half the events. What would you check first?"</strong>
    <br /><em>Model answer:</em> First check <code>kafka-consumer-groups.sh --describe</code> to see which <code>CLIENT-ID</code> and <code>HOST</code> instances belong to that group — two different services often accidentally copy-paste the same <code>group.id</code> and steal partitions from each other. Second, check whether the topic name had a typo with <code>auto.create.topics.enable=true</code> or whether the group joined late with default <code>auto.offset.reset=latest</code>.
    <br /><em>Follow-up "why":</em> "Why doesn't restarting the consumer with <code>auto.offset.reset=earliest</code> recover the missed events?" (Because <code>auto.offset.reset</code> only takes effect when the group has no committed offset yet; you must stop the group and reset offsets explicitly.)
    <br /><em>Common mistake:</em> Immediately blaming Kafka broker data loss before inspecting <code>group.id</code> membership and committed offsets.</li>
  <li><strong>[3+ years] "Billing had a calculation bug for 6 hours. Walk me through how you replay the topic without sending duplicate emails or double-charging customers."</strong>
    <br /><em>Model answer:</em> Because each service owns an isolated consumer group, we touch ONLY <code>billing-group</code> — <code>notification-group</code> keeps its own committed offsets and sends zero extra emails. Before running <code>--reset-offsets</code> (by timestamp or offset), we verify that the billing write path is idempotent (e.g., PostgreSQL upsert/unique key on <code>eventId</code> adjusting only the delta or recording processed IDs in the same transaction) and test the replay in staging first.
    <br /><em>Follow-up "why":</em> "Does turning on Kafka's <code>enable.idempotence=true</code> on the producer prevent that double-charge during consumer replay?" (No — producer idempotence only deduplicates network retries between producer and broker; consumer replay reads valid retained offsets again, so the consumer itself must be idempotent.)
    <br /><em>Common mistake:</em> Confusing producer idempotence with consumer idempotency, or resetting offsets while the billing consumer is still running.</li>
</ol>

<h3>✅ Reference solution (read only after trying)</h3>
<p>Below are the exact fixes in <code>chay/kafka-0-3-lab/02-loi-giai-lab-0.mjs</code>, followed by its real execution output and the corresponding real Kafka 4.4.0 CLI / Node.js / Spring Kafka commands to run against your local Docker stack.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Key fixed blocks in chay/kafka-0-3-lab/02-loi-giai-lab-0.mjs</span>
const FLOW_DECISIONS = {
  'booking.lifecycle': 'kafka',
  'reminder.24h': 'work-queue',
  'ai-chat.typing': 'pubsub',
  'equipment.late-fee': 'kafka',
  'image.thumbnail': 'work-queue',
};

const COMPOSE_CONFIG = {
  processRoles: 'broker,controller',
  advertisedHost: 'localhost:9092',
  advertisedInternal: 'kafka:29092',
  offsetsTopicReplicationFactor: 1,
  autoCreateTopicsEnable: false,
  hasNamedVolume: true,
};

const CONSUMER_CONFIG = {
  notificationGroupId: 'notification-group',
  analyticsGroupId: 'analytics-group',
  auditAutoOffsetReset: 'earliest',
  billingIdempotent: true,
};

const PRODUCER_CONFIG = {
  useEquipmentIdAsKey: true,
};</code></pre>

<pre><code class="language-bash">node chay/kafka-0-3-lab/02-loi-giai-lab-0.mjs</code></pre>

<p>Real execution output (measured on the authoring machine — macOS arm64, Node v26.8.1; deterministic across machines):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 0 (Lời giải): Kiểm toán sau khi vá đủ 4 hạng mục LabFlow ===

[Kiểm tra 1 — Chọn mô hình &amp; công cụ] PASS (5/5 đúng)
[Kiểm tra 2 — Docker Compose KRaft 1 node] PASS (6/6 cấu hình đạt)
[Kiểm tra 3 — Cô lập nhóm &amp; Phát lại an toàn] PASS (3/3 tiêu chí đạt)
  notification=12/12 | analytics=12/12 | audit(vào muộn)=12/12
  billing sau phát lại=300000đ (chuẩn=300000đ, lệch=0đ, trùng=0) | email gửi thêm khi billing phát lại=0 (trước phát lại=12)
[Kiểm tra 4 — Thứ tự theo key &amp; Hồi phục lag] PASS
  thiết bị bị tách nhiều partition=0/4 | sai thứ tự khi đọc song song=0 | lag lúc dừng=5 -&gt; lag sau bắt kịp=0

TỔNG KẾT LAB 0: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 0 = 10.0)</div>

<p><strong>Real Apache Kafka 4.4.0 CLI verification on your laptop:</strong> Once your single-node KRaft Compose stack from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> is <code>(healthy)</code>, run these real CLI commands to reproduce Tasks 3 &amp; 4 against a genuine broker. <em>(Not executed inside the authoring sandbox — requires your local Docker Compose stack from Lesson 0.2; equivalent behavior ran in the simulation above. Remember: real Kafka CLI/Java clients hash keys with <code>murmur2</code>, so the specific partition number for <code>EQ-01</code> on your laptop may differ from the toy hash in our Node simulation, but every <code>EQ-01</code> record will stay together in one partition.)</em></p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Create the LabFlow equipment topic with 3 partitions (RF=1 on 1-node lab)</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka:29092 --create &#92;
  --topic labflow.equipment.events --partitions 3 --replication-factor 1

<span class="tok-comment"># 2. Produce keyed events (key = equipmentId) so each item stays strictly ordered</span>
docker exec -it kafka /opt/kafka/bin/kafka-console-producer.sh &#92;
  --bootstrap-server kafka:29092 --topic labflow.equipment.events &#92;
  --reader-property parse.key=true --reader-property key.separator=:
<span class="tok-comment"># Paste 6 lines then press Ctrl+D:</span>
<span class="tok-comment"># EQ-01:{"eventId":"EV-01","step":1,"type":"CHECKOUT","fee":0}</span>
<span class="tok-comment"># EQ-02:{"eventId":"EV-02","step":1,"type":"CHECKOUT","fee":0}</span>
<span class="tok-comment"># EQ-01:{"eventId":"EV-05","step":2,"type":"RETURNED_LATE","fee":25000}</span>
<span class="tok-comment"># EQ-02:{"eventId":"EV-06","step":2,"type":"RETURNED_LATE","fee":25000}</span>
<span class="tok-comment"># EQ-01:{"eventId":"EV-09","step":3,"type":"FEE_ASSESSED","fee":50000}</span>
<span class="tok-comment"># EQ-02:{"eventId":"EV-10","step":3,"type":"FEE_ASSESSED","fee":50000}</span>

<span class="tok-comment"># 3. Read with TWO distinct groups (--group notification-group vs --group audit-group)</span>
docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh &#92;
  --bootstrap-server kafka:29092 --topic labflow.equipment.events &#92;
  --group notification-group --from-beginning &#92;
  --formatter-property print.partition=true --formatter-property print.offset=true --formatter-property print.key=true
<span class="tok-comment"># Press Ctrl+C after seeing all 6 records, then run again with --group audit-group</span>

<span class="tok-comment"># 4. Inspect both groups (check columns CURRENT-OFFSET, LOG-END-OFFSET, LAG)</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server kafka:29092 --describe --group notification-group

<span class="tok-comment"># 5. Safe replay of billing-group ONLY (must stop billing-group consumers first!)</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server kafka:29092 --group billing-group &#92;
  --topic labflow.equipment.events --reset-offsets --to-earliest --execute</code></pre>

<p><strong>What you will observe on your terminal (run locally to see):</strong> <code>kafka-console-consumer.sh</code> prints every <code>EQ-01</code> line in the exact same <code>Partition</code> with offsets increasing monotonically; both <code>notification-group</code> and <code>audit-group</code> read all 6 records independently; and <code>kafka-consumer-groups.sh --describe</code> prints columns <code>GROUP</code>, <code>TOPIC</code>, <code>PARTITION</code>, <code>CURRENT-OFFSET</code> (the next offset to read), <code>LOG-END-OFFSET</code>, and <code>LAG</code>.</p>

<p><strong>Real application client preview (Node.js &amp; Spring Boot):</strong> Here is an illustrative preview excerpt (not a standalone script — error handling and graceful shutdown are omitted) showing how the same two rules — keying by <code>equipmentId</code> and separating <code>groupId</code> — look in Node.js (KafkaJS; note: check recent maintenance activity on GitHub/npm before choosing KafkaJS for production, or consider <code>@confluentinc/kafka-javascript</code>) and Java (Spring for Apache Kafka). Notice why KafkaJS pairs <code>idempotent: true</code> with <code>maxInFlightRequests: 1</code>: KafkaJS requires at most <code>1</code> in-flight request per connection for idempotent mode, whereas the official Java Kafka client preserves idempotent ordering with <code>max.in.flight.requests.per.connection</code> up to <code>5</code>. <em>(Not executed inside the authoring sandbox — requires your local Kafka broker and installed client packages; full producer/consumer wiring is taught in Chapters 2, 3, and 6.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js (KafkaJS) — illustrative excerpt (not standalone; requires local broker + kafkajs)</span>
import { Kafka } from 'kafkajs';
const kafka = new Kafka({ clientId: 'labflow-app', brokers: ['localhost:9092'] });

<span class="tok-comment">// KafkaJS enforces maxInFlightRequests: 1 with idempotent: true (Java client allows &lt;= 5)</span>
const producer = kafka.producer({ idempotent: true, maxInFlightRequests: 1 });
await producer.connect();
await producer.send({
  topic: 'labflow.equipment.events',
  acks: -1, <span class="tok-comment">// acks=all</span>
  messages: [{ key: 'EQ-01', value: JSON.stringify({ eventId: 'EV-01', step: 1, type: 'CHECKOUT' }) }],
});

<span class="tok-comment">// Separate groupId per service; each consumer must connect -&gt; subscribe -&gt; run</span>
const notifyConsumer = kafka.consumer({ groupId: 'notification-group' });
await notifyConsumer.connect();
await notifyConsumer.subscribe({ topic: 'labflow.equipment.events' });
await notifyConsumer.run({
  eachMessage: async ({ message }) =&gt; { <span class="tok-comment">/* send notification independently */</span> },
});

const auditConsumer = kafka.consumer({ groupId: 'audit-group' });
await auditConsumer.connect();
await auditConsumer.subscribe({ topic: 'labflow.equipment.events', fromBeginning: true });
await auditConsumer.run({
  eachMessage: async ({ message }) =&gt; { <span class="tok-comment">/* write audit trail from offset 0 when group is new */</span> },
});</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java (Spring for Apache Kafka) — keyed send + two independent @KafkaListener groups</span>
kafkaTemplate.send("labflow.equipment.events", "EQ-01",
    "{&#92;"eventId&#92;":&#92;"EV-01&#92;",&#92;"step&#92;":1,&#92;"type&#92;":&#92;"CHECKOUT&#92;"}");

@KafkaListener(topics = "labflow.equipment.events", groupId = "notification-group")
public void onNotify(String payload) {
    <span class="tok-comment">// Send notification independently</span>
}

@KafkaListener(topics = "labflow.equipment.events", groupId = "audit-group")
public void onAudit(String payload) {
    <span class="tok-comment">// Write audit trail independently (set spring.kafka.consumer.auto-offset-reset=earliest)</span>
}</code></pre>

<h3>🚀 Stretch challenges</h3>
<ol>
  <li><strong>Run the real Redis 8.2.2 Streams RAM-ceiling test (fulfilling Lesson 0.1's follow-up):</strong> Now that you have Docker or local Redis (and <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>), run <code>chay/kafka-0-3-lab/03-kiem-thu-redis-streams-that.mjs</code> to see on <strong>real Redis 8.2.2</strong> what happens to a late-joining group when tight RAM forces a low <code>MAXLEN</code> cap on a Redis Stream. On your laptop with Docker Redis (<code>docker run --rm -p 127.0.0.1:6379:6379 redis:8.2</code>), pass <code>REDIS_URL=redis://127.0.0.1:6379</code>:</li>
</ol>

<pre><code class="language-bash"><span class="tok-comment"># Inside the course workspace (uses cong-cu/redis-tam.mjs automatically)</span>
node chay/kafka-0-3-lab/03-kiem-thu-redis-streams-that.mjs

<span class="tok-comment"># Or on your own laptop against Docker Redis:</span>
<span class="tok-comment"># REDIS_URL=redis://127.0.0.1:6379 node chay/kafka-0-3-lab/03-kiem-thu-redis-streams-that.mjs</span></code></pre>

<p>Real execution output (measured on the authoring machine — macOS arm64, Node v26.8.1, Redis 8.2.2, <code>ioredis</code> 5.11.1; deterministic counts):</p>
<div class="out">=== Thử thách Lab 0 (Redis 8.2.2 thật): Giới hạn RAM của Redis Streams vs nhu cầu phát lại ===
[1] MAXLEN=8 (RAM chật): XLEN còn=8/24 | billing-group=24/24 | audit-group (vào muộn)=8/24 (FEE-17..FEE-24, mất=16)
[2] MAXLEN=24 (đủ RAM):  XLEN còn=24/24 | billing-group=24/24 | audit-group (vào muộn)=24/24 (FEE-01..FEE-24, mất=0)
Kết luận: Demo cho thấy khi RAM buộc đặt MAXLEN=8, nhóm vào muộn mất 16/24 bản ghi. Redis vẫn đặt được MAXLEN lớn (hoặc không cắt) nếu đủ RAM; Kafka giữ lịch sử trên đĩa theo retention.ms (mặc định 7 ngày) và retention.bytes nên đỡ lệ thuộc RAM hơn, nhưng nhóm vào muộn vẫn mất dữ liệu nếu đã quá retention nên phải đặt retention đủ cho nhu cầu phát lại.</div>

<p><strong>Keep the comparison fair:</strong> This demo only proves that setting a tight <code>MAXLEN=8</code> cap trims <code>16/24</code> records. Redis can also keep a much larger <code>MAXLEN</code> (or skip trimming) if you budget enough RAM, and Kafka does <em>not</em> keep data forever either — Kafka brokers delete older segments according to <code>retention.ms</code> (default <code>7</code> days / <code>604800000</code> ms) and <code>retention.bytes</code>. Kafka's advantage is keeping history on disk under the retention policy you choose, so replay windows depend far less on RAM; however, a late-joining group still loses data once it passes retention, so you must size retention to match your replay requirements.</p>

<ol start="2">
  <li><strong>Watch a real rebalance on your local Kafka 4.4.0 stack:</strong> Open two terminal windows and start <code>kafka-console-consumer.sh</code> with the <em>same</em> <code>--group labflow-rebalance-test</code> on your 3-partition topic <code>labflow.equipment.events</code>. Produce 6 keyed events and notice each terminal gets only a subset of partitions — then press <code>Ctrl+C</code> in one terminal and produce 3 more events to watch the surviving consumer take over all 3 partitions (previewing Chapter 3).</li>
  <li><strong>Extend the audit script with your own capstone domain:</strong> Add a 6th flow from your Milestone 0 domain into <code>FLOW_DECISIONS</code> and <code>EXPECTED_FLOWS</code> in your copy of <code>01-khoi-dau-lab-0.mjs</code>, re-run, and link the result inside <code>docs/milestone-0-event-map.md</code>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/kafka-0-3-lab/01-khoi-dau-lab-0.mjs</code> and read all 4 <code>FAIL</code> outputs carefully — pay special attention to why <code>billing</code> hit <code>450000</code> VND and why <code>analytics</code> got <code>4/12</code> while lag read <code>0</code>.</li>
    <li>Duplicate <code>01-khoi-dau-lab-0.mjs</code> to a working file and fix <code>FLOW_DECISIONS</code>, <code>COMPOSE_CONFIG</code>, <code>CONSUMER_CONFIG</code>, and <code>PRODUCER_CONFIG</code> yourself until all 4 checks print <code>PASS</code> (compare with <code>chay/kafka-0-3-lab/02-loi-giai-lab-0.mjs</code> only afterward).</li>
    <li>Run the real Redis stretch test with custom caps — e.g., <code>BOUNDED_MAXLEN=12 FULL_MAXLEN=24 node chay/kafka-0-3-lab/03-kiem-thu-redis-streams-that.mjs</code> (passing <code>REDIS_URL=redis://127.0.0.1:6379</code> if using Docker Redis) — and verify that <code>audit-group</code> drops from losing <code>16</code> events to losing <code>12</code>.</li>
    <li>Write and commit <code>docs/milestone-0-event-map.md</code> for your registered capstone theme (at least 5 flows, ≥ 2 Kafka topics with partition keys and ≥ 3 independent consumer groups, ≥ 2 non-Kafka flows with ADR-0001 rationale), and verify one 3-partition topic on your local Kafka 4.4.0 Docker stack.</li>
  </ol>
  <p><strong>Done when:</strong> Your fixed script outputs <code>TỔNG KẾT LAB 0: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 0 = 10.0)</code>, your Redis run confirms <code>mất=12</code> at <code>BOUNDED_MAXLEN=12</code> vs <code>mất=0</code> at <code>FULL_MAXLEN=24</code>, and <code>docs/milestone-0-event-map.md</code> is committed with your local CLI verification proof.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Append-only log</span><span class="v">A sequential ledger where records are only appended with monotonically increasing offsets and reading never deletes them.</span></div>
  <div class="kv"><span class="k">Consumer group (<code>group.id</code>)</span><span class="v">A logical team of consumers that shares partitions (at most one consumer per partition) and tracks its own committed offsets independently of other groups.</span></div>
  <div class="kv"><span class="k">Committed offset</span><span class="v">The offset of the <em>next</em> record a consumer group will read; lag equals <code>LOG-END-OFFSET - CURRENT-OFFSET</code>.</span></div>
  <div class="kv"><span class="k"><code>auto.offset.reset</code></span><span class="v">Fallback position (<code>latest</code> by default, or <code>earliest</code>) used ONLY when a consumer group has no committed offset yet.</span></div>
  <div class="kv"><span class="k">KRaft (Kafka Raft)</span><span class="v">Kafka's built-in Raft metadata quorum (sole mode since Kafka 4.0.0) that removes ZooKeeper completely.</span></div>
  <div class="kv"><span class="k"><code>KAFKA_ADVERTISED_LISTENERS</code></span><span class="v">The host:port address returned in Step 2 Metadata responses that clients actually connect to for producing and fetching data.</span></div>
  <div class="kv"><span class="k">Idempotent replay</span><span class="v">Designing consumers (e.g., upsert/dedup by <code>eventId</code>) so re-reading historical offsets never causes duplicate charges or duplicate side effects.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Do not put every asynchronous flow into Kafka: reserve Kafka for multi-consumer business facts needing independent offsets and replay, and keep delayed/cancellable or single-worker jobs on a Work Queue and ephemeral signals on Pub/Sub.</li>
  <li>A working single-node Kafka 4.4.0 KRaft Docker Compose needs 6 essentials: <code>broker,controller</code> roles, dual advertised listeners (<code>localhost:9092</code> vs <code>kafka:29092</code>), internal replication factor <code>1</code>, <code>auto.create.topics.enable=false</code>, and a named volume.</li>
  <li>Every independent business capability must own a unique <code>group.id</code>; sharing one silently splits partitions across services while reporting <code>LAG = 0</code>.</li>
  <li>Kafka guarantees strict order only within a single partition — always attach the entity ID (such as <code>equipmentId</code> or <code>bookingId</code>) as the partition key when per-entity order matters.</li>
  <li>Replaying a topic is safe only when the target consumer group is isolated and its write path is idempotent (deduplicated by deterministic <code>eventId</code>).</li>
  <li>With Milestone 0 complete (<code>docs/milestone-0-event-map.md</code> + verified local KRaft stack), you are ready for <a href="/courses/kafka/learn?lessonSlug=kafka-0-4-quiz">Section 0 Quiz (0.4)</a> and then Chapter 1 (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Topics, partitions and offsets</a>).</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Reference for Kafka 4.x broker/producer/consumer defaults, KRaft configuration, and consumer group semantics.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/quickstart" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Quickstart (KRaft &amp; CLI)</span><span class="lc-sub">Official walkthrough of <code>kafka-topics.sh</code>, console producer, and console consumer on KRaft.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Kafka Tutorials &amp; Patterns</span><span class="lc-sub">Practical guides on event-driven design, consumer groups, and Java/Node.js client patterns.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Streams Documentation</span><span class="lc-sub">Official guide to <code>XADD MAXLEN</code>, consumer groups, and memory trade-offs compared in our stretch test.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering: Intelligent Automatic Restarts for Unhealthy Kafka Consumers (2023)</span><span class="lc-sub">Real production lesson on why offset/lag progress beats connection-only health checks for Kafka consumers.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.3 · Lab chương 0 &amp; Mốc dự án 0</span>
<h2>Lab 0: Giải cứu luồng sự kiện LabFlow trước tuần bảo vệ — và hoàn thành Mốc dự án 0</h2>
<p class="lead">Đọc về Kafka thấy khá xuôi tay cho tới khi một hệ thống thật đồng loạt vỡ ngay trước tuần bảo vệ. Trong bài lab thực chiến này, bạn nhận một ticket khẩn cấp của dự án xuyên suốt <strong>LabFlow</strong> gom toàn bộ kiến thức Chương 0: chọn đúng mô hình nhắn tin, vá tệp Docker Compose <strong>Apache Kafka 4.4.0 (KRaft)</strong> một node đang hỏng, cô lập consumer group (nhóm tiêu thụ), làm phép phát lại sự kiện an toàn và giữ đúng thứ tự theo thực thể — rồi áp đúng bộ tiêu chí đó để hoàn thành <strong>Mốc dự án 0</strong> cho đề tài cuối khoá bạn đã chọn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Background Jobs 0.1</a> (hàng đợi việc), <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a> (chọn Pub/Sub, Streams hay broker thật), <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design 3.3</a> (hàng đợi vs nhật ký vs pub/sub) và <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1</a> / <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">9.3</a> (Compose &amp; healthcheck).</p></div>
<p>Trong khoá này, Lab 0 tổng hợp trọn vẹn bốn bài <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">0.8</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">0.9</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">0.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">0.2</a> thành một ca xử lý sự cố chạy thật và mốc đầu tiên của dự án xuyên suốt.</p>

<h3>1. Bối cảnh sự cố &amp; Đề bài thực tế (Ticket LF-001)</h3>
<p>Hình dung sáng thứ Hai, còn đúng một tuần nữa nhóm bạn bảo vệ đồ án nhóm<strong> LabFlow</strong> (đặt phòng lab, mượn/trả thiết bị, thu phí trả muộn, cảm biến IoT và trợ lý AI). Cuối tuần qua, một thành viên nghe nói "công ty lớn đâu cũng dùng Kafka" nên vội vàng gắn Kafka vào khắp nơi. Kết quả là bốn lỗi nổ cùng lúc:</p>
<ul>
  <li><strong>Dùng sai công cụ cho từng việc:</strong> Bạn đó nhét cả việc nhắc lịch trễ 24 giờ (cần huỷ được khi sinh viên huỷ phòng), tín hiệu "đang gõ…" trong khung chat AI và việc nén ảnh biên bản vào Kafka — trong khi luồng đặt/huỷ phòng lab lại để gọi HTTP đồng bộ nên hễ dịch vụ phía sau khởi động lại là rơi mất sự kiện.</li>
  <li><strong>Docker Compose Kafka 4.4.0 hỏng toàn tập:</strong> Container KRaft một node không tự bầu được controller (bộ điều phối siêu dữ liệu), ứng dụng trên máy Host không kết nối được sau bước bắt tay Metadata, Kafka UI dính <code>ECONNREFUSED</code>, consumer group treo ở <code>GROUP_COORDINATOR_NOT_AVAILABLE</code>, gõ nhầm tên topic thì âm thầm đẻ ra topic ma 1 partition, và hễ dựng lại container là bay sạch dữ liệu.</li>
  <li><strong>Mất sự kiện âm thầm &amp; thu phí phạt gấp đôi:</strong> Dịch vụ gửi thông báo và dịch vụ thống kê lỡ đặt trùng <code>group.id</code>, dịch vụ kiểm toán (audit) cắm vào sau lại để mặc định <code>auto.offset.reset=latest</code> nên bỏ sót toàn bộ lịch sử, còn dịch vụ tính phí phạt (billing) sau khi vá lỗi và phát lại từ đầu đã cộng chồng phí lên khoản cũ.</li>
  <li><strong>Lịch sử thiết bị bị đảo lộn:</strong> Các sự kiện mượn thiết bị → trả muộn → tính phí được gửi với <code>key=null</code>, làm một thiết bị bị rải sang cả 3 partition khiến các worker chạy song song xử lý bước 3 trước cả bước 1.</li>
</ul>

<p>Hãy liên tưởng ticket này như việc kiểm tra quầy trực bệnh viện trước ngày thanh tra: bạn không thuê xe tải container chỉ để chuyền một tờ giấy nhớ sang bàn bên cạnh (chọn Kafka hay hàng đợi việc / pub/sub), không in nhầm số điện thoại nội bộ lên danh thiếp giao cho khách ngoài (<code>KAFKA_ADVERTISED_LISTENERS</code>), không để hai phòng ban độc lập dùng chung một chiếc kẹp đánh dấu trang (<code>group.id</code>), và không kẹp ba trang bệnh án của cùng một bệnh nhân vào ba bìa hồ sơ ngẫu nhiên (<code>key=null</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Yêu cầu 1</span><span class="lz-t">Phân loại 5 luồng</span><span class="lz-d">Gán từng luồng LabFlow vào Kafka Log, Work Queue hay Pub/Sub dựa trên số nhóm đọc độc lập và nhu cầu phát lại.</span></div>
  <div class="lz-step"><span class="lz-k">Yêu cầu 2</span><span class="lz-t">Vá KRaft 4.4.0</span><span class="lz-d">Sửa đủ 6 cấu hình Docker Compose 1 node: vai trò KRaft, hai listener, RF nội bộ = 1, tắt auto-create, gắn volume.</span></div>
  <div class="lz-step"><span class="lz-k">Yêu cầu 3</span><span class="lz-t">Cô lập &amp; phát lại</span><span class="lz-d">Tách <code>group.id</code>, cho <code>audit-group</code> vào muộn đọc từ <code>earliest</code>, và bật chống trùng cho <code>billing-group</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Yêu cầu 4 + M0</span><span class="lz-t">Thứ tự key &amp; Mốc 0</span><span class="lz-d">Gắn <code>equipmentId</code> làm partition key, kiểm tra hồi phục lag, rồi chốt Mốc dự án 0 cho đề tài của bạn.</span></div>
</div>

<p><strong>Năm yêu cầu đánh số bạn cần hoàn thành:</strong></p>
<ol>
  <li><strong>Yêu cầu 1 (Phân loại mô hình — 2,0 điểm):</strong> Sửa <code>FLOW_DECISIONS</code> trong mã khởi đầu để cả 5 luồng LabFlow đi đúng công cụ (<code>kafka</code>, <code>work-queue</code> hoặc <code>pubsub</code>), và giải thích được mỗi lựa chọn trong một câu.</li>
  <li><strong>Yêu cầu 2 (Cấu hình KRaft một node — 2,0 điểm):</strong> Sửa đủ 6 lỗi trong <code>COMPOSE_CONFIG</code> để cả app máy Host (<code>localhost:9092</code>) lẫn container Kafka UI (<code>kafka:29092</code>) qua được bước bắt tay 2 chặng Metadata, topic nội bộ <code>__consumer_offsets</code> tạo được trên 1 broker, lỗi gõ nhầm bị chặn ngay, và dữ liệu sống sót qua lần tái tạo container.</li>
  <li><strong>Yêu cầu 3 (Cô lập consumer group &amp; phát lại an toàn — 2,5 điểm):</strong> Sửa <code>CONSUMER_CONFIG</code> để <code>notification</code> và <code>analytics</code> mỗi bên đọc đủ <code>12/12</code> sự kiện, <code>audit-group</code> cắm vào muộn vẫn đọc đủ <code>12/12</code> sự kiện lịch sử, và phát lại <code>billing-group</code> từ offset <code>0</code> sau khi vá lỗi tính thiếu 50% ra đúng <code>300000đ</code> với <code>0</code> khoản trùng và <code>0</code> email gửi thêm.</li>
  <li><strong>Yêu cầu 4 (Giữ thứ tự theo key &amp; hồi phục lag — 1,5 điểm):</strong> Sửa <code>PRODUCER_CONFIG</code> để cả 3 bước vòng đời của từng thiết bị (<code>EQ-01..EQ-04</code>) nằm gọn trong một partition, không còn bản ghi sai thứ tự (<code>0</code>) ngay cả khi các partition được đọc song song/ngược thứ tự, đồng thời xác nhận <code>analytics</code> kéo lag từ <code>5</code> về <code>0</code> sau khi dừng deploy.</li>
  <li><strong>Yêu cầu 5 (Kiểm chứng Kafka thật trên máy &amp; Mốc dự án 0 — 2,0 điểm):</strong> Chạy kiểm chứng các lệnh CLI thật trên cụm Docker Compose từ <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> và hoàn thiện tệp <code>docs/milestone-0-event-map.md</code> cho đề tài dự án xuyên suốt bạn đã chọn ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bài 0.8</a>.</li>
</ol>

<h3>2. Mã khởi đầu — chạy ngay để thấy 4 lỗi FAIL</h3>
<p>Trước tiên, chạy tệp kiểm toán khởi đầu <code>chay/kafka-0-3-lab/01-khoi-dau-lab-0.mjs</code> bằng Node.js thuần (Node 22+, không cần cài bất kỳ gói npm nào). Đây là chương trình <strong>mô phỏng</strong> đúng mô hình của Kafka (partition chỉ ghi nối, committed offset = offset kế tiếp sẽ đọc, chia partition trong consumer group và phát lại từ offset 0) để bạn thử nghiệm và nhìn thấy số đếm vỡ/sửa trong tích tắc trước khi chạy trên Docker Compose thật ở máy mình.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích 4 khu vực TODO trong chay/kafka-0-3-lab/01-khoi-dau-lab-0.mjs</span>
<span class="tok-comment">// TODO 1: Sửa phân loại 5 luồng sự kiện ('kafka' | 'work-queue' | 'pubsub')</span>
const FLOW_DECISIONS = {
  'booking.lifecycle': 'sync-http',   <span class="tok-comment">// 3 nhóm đọc độc lập (Email, Search, Analytics), cần phát lại</span>
  'reminder.24h': 'kafka',            <span class="tok-comment">// Nhắc lịch sau đúng 24 giờ, cho phép huỷ theo bookingId</span>
  'ai-chat.typing': 'kafka',          <span class="tok-comment">// Tín hiệu "đang gõ…" trong khung chat AI, mất không sao</span>
  'equipment.late-fee': 'work-queue', <span class="tok-comment">// 3 nhóm độc lập (Billing, Audit, Notify) + cần phát lại</span>
  'image.thumbnail': 'kafka',         <span class="tok-comment">// Nén ảnh biên bản trên VPS 6 GB, 1 worker làm xong là hết</span>
};

<span class="tok-comment">// TODO 2: Sửa 6 lỗi cấu hình Docker Compose Kafka 4.4.0 KRaft 1 node</span>
const COMPOSE_CONFIG = {
  processRoles: 'broker',
  advertisedHost: 'kafka:29092',
  advertisedInternal: 'localhost:9092',
  offsetsTopicReplicationFactor: 3,
  autoCreateTopicsEnable: true,
  hasNamedVolume: false,
};

<span class="tok-comment">// TODO 3: Tách group.id, sửa auto.offset.reset của audit và bật chống trùng khi phát lại</span>
const CONSUMER_CONFIG = {
  notificationGroupId: 'labflow-shared-group',
  analyticsGroupId: 'labflow-shared-group',
  auditAutoOffsetReset: 'latest',
  billingIdempotent: false,
};

<span class="tok-comment">// TODO 4: Gắn equipmentId làm partition key thay vì gửi null</span>
const PRODUCER_CONFIG = {
  useEquipmentIdAsKey: false,
};</code></pre>

<pre><code class="language-bash">node chay/kafka-0-3-lab/01-khoi-dau-lab-0.mjs</code></pre>

<p>Output chạy thật (đo trên máy soạn — macOS arm64, Node v26.8.1; kết quả tất định trên mọi máy):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 0 (Khởi đầu): Kiểm toán sự cố tiền ra mắt LabFlow (Ticket LF-001) ===

[Kiểm tra 1 — Chọn mô hình &amp; công cụ] FAIL (0/5 đúng)
  Sai ở: booking.lifecycle (đang chọn=sync-http), reminder.24h (đang chọn=kafka), ai-chat.typing (đang chọn=kafka), equipment.late-fee (đang chọn=work-queue), image.thumbnail (đang chọn=kafka)
[Kiểm tra 2 — Docker Compose KRaft 1 node] FAIL (0/6 cấu hình đạt)
  - thiếu controller -&gt; KRaft không khởi động được
  - Host nhận "kafka:29092" -&gt; ENOTFOUND ở Bước 2
  - Kafka UI nhận "localhost:9092" -&gt; ECONNREFUSED ở Bước 2
  - __consumer_offsets RF=3 &gt; 1 broker -&gt; GROUP_COORDINATOR_NOT_AVAILABLE
  - auto.create.topics.enable=true -&gt; gõ nhầm đẻ topic ma 1 partition
  - thiếu named volume -&gt; tái tạo container mất 12/12 bản ghi
[Kiểm tra 3 — Cô lập nhóm &amp; Phát lại an toàn] FAIL (0/3 tiêu chí đạt)
  notification=8/12 | analytics=4/12 | audit(vào muộn)=0/12
  billing sau phát lại=450000đ (chuẩn=300000đ, lệch=150000đ, trùng=8) | email gửi thêm khi billing phát lại=0 (trước phát lại=8)
[Kiểm tra 4 — Thứ tự theo key &amp; Hồi phục lag] FAIL
  thiết bị bị tách nhiều partition=4/4 | sai thứ tự khi đọc song song=6 | lag lúc dừng=5 -&gt; lag sau bắt kịp=0

TỔNG KẾT LAB 0: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 0 = 10.0)</div>

<p>Hãy đọc kỹ hai chi tiết rất "độc" trong output FAIL ở trên:</p>
<ul>
  <li>Ở <strong>Kiểm tra 3</strong>, <code>billing</code> thu tới <code>450000đ</code> thay vì <code>300000đ</code> (lệch dương <code>150000đ</code>, trùng <code>8</code> khoản). Vì sao? Ta có 4 thiết bị × (<code>25000đ</code> + <code>50000đ</code>) = <code>300000đ</code> trên 8 sự kiện có phí. Lượt 1 bị bug tính thiếu một nửa nên chỉ thu <code>150000đ</code>. Khi vá công thức rồi tua offset về <code>0</code> mà không khử trùng theo <code>eventId</code>, consumer ngây thơ cộng nguyên <code>300000đ</code> mới chồng lên <code>150000đ</code> cũ!</li>
  <li>Ở <strong>Kiểm tra 3 &amp; 4</strong>, nhìn dòng <code>lag sau bắt kịp=0</code> (lag về không!) trong khi <code>analytics</code> chỉ nhận <code>4/12</code> sự kiện còn <code>notification</code> chỉ nhận <code>8/12</code>. Do hai dịch vụ lỡ dùng chung <code>labflow-shared-group</code>, Kafka chia 3 partition cho hai bên (partition <code>0, 1</code> về thông báo; partition <code>2</code> về thống kê). Cộng gộp hai bên thì đọc hết 12 sự kiện nên biểu đồ lag xanh mướt — còn cả hai dịch vụ đều mất dữ liệu âm thầm mà không bắn ra một dòng lỗi nào!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin vào "LAG = 0 và không có log lỗi" khi hai dịch vụ đặt trùng <code>group.id</code>, hoặc tưởng bật <code>--from-beginning</code> là phát lại được cho nhóm đã chạy.</strong> Dùng trùng <code>group.id</code> biến hai dịch vụ độc lập thành hai worker tranh nhau partition trong cùng một nhóm: mỗi bên âm thầm mất sạch các partition rơi sang bên kia trong khi lag cả nhóm vẫn bằng <code>0</code>. Nguy hiểm không kém: <code>auto.offset.reset=earliest</code> (hoặc cờ CLI <code>--from-beginning</code>) CHỈ có tác dụng khi consumer group <em>chưa có committed offset nào</em>. Khi nhóm đã commit offset rồi, khởi động lại kèm <code>--from-beginning</code> sẽ không đọc lại bản ghi cũ nào cả — bạn buộc phải dừng consumer và chạy tường minh <code>kafka-consumer-groups.sh --reset-offsets --to-earliest --execute</code> (và nhớ kiểm tra consumer đã idempotent trước khi chạy).</p></div>

<h3>3. Gợi ý theo 3 bậc (tự làm trước, kẹt mới đọc tiếp)</h3>
<p>Hãy sao chép <code>chay/kafka-0-3-lab/01-khoi-dau-lab-0.mjs</code> sang một tệp làm việc riêng và tự tay sửa 4 khối TODO trước. Kẹt ở đâu hãy mở lần lượt từng bậc gợi ý — đừng nhảy thẳng xuống lời giải.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm tra 1 → Ôn Bài 0.9 &amp; 0.1</div><div class="lz-nsub">Hỏi đúng hai câu cho từng luồng: "Có bao nhiêu nhóm độc lập cần sự thật này?" và "Cần phát lại lịch sử, hay cần hẹn giờ/huỷ từng job lẻ?"</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm tra 2 → Ôn Bài 0.2</div><div class="lz-nsub">KRaft 1 node phải kiêm cả broker lẫn controller; địa chỉ quảng bá phải khớp mạng người gọi; replication factor nội bộ không được lớn hơn số broker (1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm tra 3 → Ôn Bài 0.1 &amp; 0.8</div><div class="lz-nsub">Mỗi chức năng nghiệp vụ độc lập = một <code>group.id</code> riêng. Nhóm vào muộn cần <code>earliest</code>. Phát lại tác vụ tiền bạc phải upsert/khử trùng theo <code>eventId</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm tra 4 → Ôn Bài 0.8 &amp; 0.2</div><div class="lz-nsub">Kafka CHỈ giữ thứ tự nghiêm ngặt trong cùng một partition, không bao giờ giữa nhiều partition. Cùng khoá thực thể ⇒ cùng partition (khi số partition không đổi).</div></div></div>
</div>

<h4>Bậc 1 — Hướng nghĩ (kiểm tra lại nguyên lý)</h4>
<div class="callout warn">
  <ul>
    <li><strong>Yêu cầu 1:</strong> Partition của Kafka đọc tuần tự — không thể hẹn giờ trễ 24 tiếng cho một bản ghi lẻ hay xoá giữa chừng nếu sinh viên huỷ phòng. Tín hiệu "đang gõ…" mang tính tức thời, không cần giữ trên đĩa. Nén ảnh chỉ cần đúng 1 worker làm xong là hết.</li>
    <li><strong>Yêu cầu 2:</strong> Từ Kafka 4.0.0 trở đi (bỏ ZooKeeper), container dev một node vừa phải phục vụ client vừa phải làm controller KRaft. Nhớ quy tắc bắt tay 2 chặng: app trên máy Host đi qua <code>localhost</code>, container trong mạng Docker đi qua tên dịch vụ <code>kafka</code>.</li>
    <li><strong>Yêu cầu 3:</strong> Nhớ luật vàng "mỗi partition chỉ giao cho tối đa một consumer trong cùng một nhóm". Đồng thời xem mặc định <code>auto.offset.reset=latest</code> của Kafka 4.x làm gì khi nhóm mới cắm vào sau lúc sự kiện đã được ghi.</li>
    <li><strong>Yêu cầu 4:</strong> Gửi <code>key=null</code> sẽ rải 3 bước của <code>EQ-01</code> ra cả 3 partition <code>0</code>, <code>1</code>, <code>2</code>. Khi worker đọc P2 chạy nhanh hơn worker đọc P0, bước 3 sẽ tới trước bước 1.</li>
  </ul>
</div>

<h4>Bậc 2 — Cơ chế cụ thể &amp; tên tham số cấu hình</h4>
<div class="callout warn">
  <ul>
    <li><strong>Yêu cầu 1:</strong> Chỉ <code>booking.lifecycle</code> và <code>equipment.late-fee</code> chọn <code>'kafka'</code> (có 3 nhóm độc lập + cần phát lại). Cả <code>reminder.24h</code> lẫn <code>image.thumbnail</code> chọn <code>'work-queue'</code> (BullMQ / PostgreSQL). <code>ai-chat.typing</code> chọn <code>'pubsub'</code>.</li>
    <li><strong>Yêu cầu 2:</strong> Kiểm đủ 6 khoá: <code>processRoles</code> gồm cả hai vai trò ngăn cách bởi dấu phẩy; <code>advertisedHost</code> phải gọi được từ laptop (<code>localhost:9092</code>); <code>advertisedInternal</code> phải gọi được từ <code>kafka-ui</code> (<code>kafka:29092</code>); <code>offsetsTopicReplicationFactor</code> hạ xuống <code>1</code>; tắt <code>autoCreateTopicsEnable</code> (<code>false</code>); bật <code>hasNamedVolume</code> (<code>true</code>).</li>
    <li><strong>Yêu cầu 3:</strong> Tách <code>notificationGroupId</code> và <code>analyticsGroupId</code> thành hai tên khác nhau (ví dụ <code>'notification-group'</code> và <code>'analytics-group'</code>); đổi <code>auditAutoOffsetReset</code> sang <code>'earliest'</code>; bật <code>billingIdempotent: true</code> để lần phát lại chỉ bù đúng phần chênh lệch theo từng <code>eventId</code>.</li>
    <li><strong>Yêu cầu 4:</strong> Đổi <code>useEquipmentIdAsKey: true</code> để mọi bản ghi cùng <code>equipmentId</code> rơi vào đúng một partition duy nhất.</li>
  </ul>
</div>

<p><strong>Bảng đối chiếu Yêu cầu 2: tên trong mô phỏng → biến môi trường <code>apache/kafka:4.4.0</code> trong Docker Compose ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>:</strong></p>
<table>
  <thead>
    <tr>
      <th>Tên trong mô phỏng (<code>COMPOSE_CONFIG</code>)</th>
      <th>Biến thật trong Compose Bài 0.2</th>
      <th>Vai trò trên cụm KRaft 1 node</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>processRoles: 'broker,controller'</code></td>
      <td><code>KAFKA_PROCESS_ROLES: broker,controller</code><br />(đi kèm <code>KAFKA_NODE_ID: 1</code> &amp; <code>KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka:9093</code>)</td>
      <td>Để một container duy nhất kiêm cả broker xử lý dữ liệu lẫn controller điều phối siêu dữ liệu KRaft.</td>
    </tr>
    <tr>
      <td><code>advertisedHost: 'localhost:9092'</code></td>
      <td><code>KAFKA_LISTENERS</code> (<code>PLAINTEXT_HOST://0.0.0.0:9092</code>)<br /><code>KAFKA_ADVERTISED_LISTENERS</code> (<code>PLAINTEXT_HOST://localhost:9092</code>)</td>
      <td>Mở cổng <code>9092</code> và trả danh thiếp <code>localhost:9092</code> ở Bước 2 Metadata cho app/CLI trên máy Host.</td>
    </tr>
    <tr>
      <td><code>advertisedInternal: 'kafka:29092'</code></td>
      <td><code>KAFKA_LISTENERS</code> (<code>PLAINTEXT_INTERNAL://0.0.0.0:29092</code>)<br /><code>KAFKA_ADVERTISED_LISTENERS</code> (<code>PLAINTEXT_INTERNAL://kafka:29092</code>)</td>
      <td>Mở cổng nội bộ <code>29092</code> và trả danh thiếp <code>kafka:29092</code> ở Bước 2 Metadata cho các container cùng mạng Docker như <code>kafka-ui</code>.</td>
    </tr>
    <tr>
      <td><code>offsetsTopicReplicationFactor: 1</code></td>
      <td><code>KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1</code></td>
      <td>Cho phép tạo topic nội bộ <code>__consumer_offsets</code> trên 1 broker, tránh lỗi <code>GROUP_COORDINATOR_NOT_AVAILABLE</code>.</td>
    </tr>
    <tr>
      <td><code>autoCreateTopicsEnable: false</code></td>
      <td><code>KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code></td>
      <td>Báo lỗi ngay khi gõ nhầm tên topic thay vì âm thầm tạo topic ma 1 partition.</td>
    </tr>
    <tr>
      <td><code>hasNamedVolume: true</code></td>
      <td><code>volumes: kafka_data:/var/lib/kafka/data</code><br />(khớp với <code>KAFKA_LOG_DIRS: /var/lib/kafka/data</code>)</td>
      <td>Giữ lại siêu dữ liệu KRaft, segment dữ liệu và offset khi dừng/tạo lại container.</td>
    </tr>
    <tr>
      <td><em>Cặp biến bổ sung trong Compose Bài 0.2 (cho transaction)</em></td>
      <td><code>KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1</code><br /><code>KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1</code></td>
      <td>Bắt buộc trên cụm 1 node khi bạn thử producer giao dịch (transaction) hoặc exactly-once ở Chương 4–5 để topic nội bộ <code>__transaction_state</code> không bị kẹt chờ 3 bản sao / 2 ISR.</td>
    </tr>
  </tbody>
</table>

<h4>Bậc 3 — Đích kiểm chứng trước khi mở lời giải</h4>
<div class="callout warn">
  <p>Trước khi đọc phần Lời giải tham khảo bên dưới, hãy kiểm tra tệp bạn sửa in ra đủ cả bốn dấu hiệu: <code>PASS (5/5 đúng)</code>, <code>PASS (6/6 cấu hình đạt)</code>, <code>billing sau phát lại=300000đ (chuẩn=300000đ, lệch=0đ, trùng=0)</code> và <code>thiết bị bị tách nhiều partition=0/4 | sai thứ tự khi đọc song song=0</code> — kết thúc bằng <code>4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 0 = 10.0)</code>.</p>
</div>

<h3>4. Rubric chấm điểm Lab 0 (tổng 10 điểm)</h3>
<p>Tự chấm bài trung thực theo bảng rubric 10 điểm dưới đây: bộ script tự kiểm Node chấm thẳng 4 bài kiểm tra mã theo đúng thang 8 điểm của rubric (<code>2,0 + 2,0 + 2,5 + 1,5 = 8,0</code> điểm, tức <code>4/4 PASS</code>), còn <code>2,0</code> điểm cuối dành riêng cho sản phẩm Mốc dự án 0 và bằng chứng chạy Kafka thật trên máy bạn (tổng <code>8,0 + 2,0 = 10,0</code>):</p>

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
      <td><strong>1. Phân loại mô hình (Kiểm tra 1)</strong></td>
      <td>Phân loại đúng cả 5 luồng LabFlow (<code>5/5 PASS</code>) VÀ giải thích được vì sao <code>reminder.24h</code> và <code>ai-chat.typing</code> KHÔNG nên đẩy vào Kafka.</td>
      <td>2,0</td>
    </tr>
    <tr>
      <td><strong>2. Sửa Docker Compose KRaft 4.4.0 (Kiểm tra 2)</strong></td>
      <td>Vá đủ cả 6 cấu hình 1 node (<code>6/6 PASS</code>), gồm hai listener quảng bá và <code>offsetsTopicReplicationFactor=1</code>.</td>
      <td>2,0</td>
    </tr>
    <tr>
      <td><strong>3. Cô lập nhóm &amp; phát lại an toàn (Kiểm tra 3)</strong></td>
      <td><code>notification=12/12</code>, <code>analytics=12/12</code>, <code>audit</code> vào muộn đạt <code>12/12</code>, và <code>billing</code> phát lại đúng <code>300000đ</code> với <code>0</code> trùng lặp và <code>0</code> email gửi thêm (<code>3/3 PASS</code>).</td>
      <td>2,5</td>
    </tr>
    <tr>
      <td><strong>4. Thứ tự theo key &amp; hồi phục lag (Kiểm tra 4)</strong></td>
      <td><code>0/4</code> thiết bị bị tách partition, <code>0</code> sai thứ tự khi đọc song song và lag giảm sạch từ <code>5</code> về <code>0</code>.</td>
      <td>1,5</td>
    </tr>
    <tr>
      <td><strong>5. Sản phẩm Mốc dự án 0 &amp; bằng chứng máy thật</strong></td>
      <td>Hoàn thiện <code>docs/milestone-0-event-map.md</code> cho đề tài bạn đã đăng ký (≥ 2 luồng Kafka có ≥ 3 nhóm độc lập, ≥ 2 luồng ngoài Kafka có lý do) + kiểm chứng CLI/UI thật trên Docker Compose Bài 0.2.</td>
      <td>2,0</td>
    </tr>
    <tr>
      <td><strong>Tổng cộng</strong></td>
      <td><strong>Sẵn sàng làm Kiểm tra Chương 0 (0.4) và sang Chương 1</strong></td>
      <td><strong>10,0</strong></td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Mốc dự án 0 — Bản đồ sự kiện &amp; quyết định công cụ cho đề tài của bạn</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bài 0.8</a>, bạn đã chọn một đề tài xuyên suốt cả khoá (mặc định là LabFlow hướng sự kiện, một trong 4 biến thể gợi ý, hoặc đề tài tự chọn). <strong>Mốc dự án 0</strong> đặt viên gạch kiến trúc đầu tiên trước khi viết dòng code producer/consumer nào ở Chương 1–6: bạn lập bản đồ sự kiện cho đúng đề tài mình chọn, kẻ rõ ranh giới giữa Kafka và các công cụ gọn nhẹ hơn, rồi xác nhận cụm Kafka 4.4.0 KRaft trên máy chạy ngon lành.</p>

<p><strong>Mốc dự án 0 nghĩa là gì với từng đề tài bạn đã đăng ký:</strong></p>
<table>
  <thead>
    <tr>
      <th>Đề tài dự án xuyên suốt (từ Bài 0.8)</th>
      <th>Luồng ĐÁNG dùng Kafka (≥ 3 nhóm độc lập + phát lại)</th>
      <th>Luồng NÊN GIỮ NGOÀI Kafka (Work Queue / Pub/Sub)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. LabFlow hướng sự kiện (mặc định)</strong></td>
      <td><code>labflow.bookings</code> (key: <code>roomId</code> hoặc <code>bookingId</code> — Email, Tìm kiếm, Thống kê) · <code>labflow.equipment.events</code> (key: <code>equipmentId</code> — Phí phạt, Kiểm toán, Thông báo)</td>
      <td>Email nhắc lịch trước 24h (Work Queue) · Nén ảnh biên bản (Work Queue) · Tín hiệu "đang gõ…" chat AI (Pub/Sub)</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (Thương mại điện tử)</strong></td>
      <td><code>shop.orders.events</code> (key: <code>orderId</code> — Giữ kho, Thanh toán, Vận chuyển, Thống kê doanh thu) · <code>shop.payments.events</code> (key: <code>orderId</code> — Đối soát, Kiểm toán, Hoá đơn)</td>
      <td>Hẹn giờ huỷ đơn chưa thanh toán sau 15 phút (Work Queue / DB cron) · Thông báo nổi flash sale tức thời (Pub/Sub)</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Đặt xe / giao đồ ăn mini)</strong></td>
      <td><code>ride.trips.events</code> (key: <code>tripId</code> — Ghép chuyến, Tính cước, Kiểm toán an toàn, Đếm vùng cao điểm) · <code>ride.driver.locations</code> (key: <code>driverId</code>)</td>
      <td>Xuất biên lai PDF (Work Queue) · Trạng thái "tài xế đang nhắn…" (Pub/Sub)</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Ví điện tử &amp; đối soát)</strong></td>
      <td><code>bank.transfers.events</code> (key: <code>accountId</code> — Quyết toán sổ cái, Cảnh báo gian lận cửa sổ trượt, Kiểm toán bất biến, Đẩy thông báo)</td>
      <td>Xuất sao kê PDF cuối tháng (Work Queue) · Gửi OTP SMS hết hạn sau 60 giây (Work Queue / gọi API trực tiếp)</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Bảng tin kiểu <code>cuongthai.com</code> mở rộng)</strong></td>
      <td><code>campus.posts.events</code> (key: <code>postId</code> — Đẩy bảng tin, Đồng bộ chỉ mục tìm kiếm, Kiểm duyệt, Đếm lượt xem)</td>
      <td>Chuyển mã ảnh/video đại diện (Work Queue) · Chấm xanh trạng thái đang online (Pub/Sub)</td>
    </tr>
    <tr>
      <td><strong>6. Đề tài tự chọn</strong></td>
      <td>Ít nhất <strong>2 topic sự kiện</strong> có partition key rõ ràng, mỗi topic phục vụ ≥ <strong>3 consumer group độc lập</strong>, cộng thêm 1 luồng dự kiến làm CDC từ PostgreSQL ở Chương 7.</td>
      <td>Ít nhất <strong>2 luồng ngoài Kafka</strong> được gán rõ sang Work Queue hoặc Pub/Sub kèm một câu giải thích vì sao dùng Kafka là thừa hoặc gượng ép.</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Bản đồ sự kiện</span><span class="lz-v"><code>docs/milestone-0-event-map.md</code> — Bảng phân loại ≥ 5 luồng nghiệp vụ, công cụ chọn (Kafka / Work Queue / Pub/Sub), partition key và ≥ 3 consumer group độc lập.</span></div>
  <div class="lz-layer"><span class="lz-k">2. ADR-0001</span><span class="lz-v">Một đoạn Ghi chú Quyết định Kiến trúc (Architecture Decision Record) ~10 dòng ngay trong tệp đó giải thích <em>vì sao</em> chọn Kafka cho các luồng A &amp; B — và vì sao giữ luồng C &amp; D ngoài Kafka.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Cụm KRaft</span><span class="lz-v"><code>infra/docker-compose.yml</code> (Apache Kafka 4.4.0 KRaft + Kafka UI từ Bài 0.2, khoá cổng vào <code>127.0.0.1</code>, đặt <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Bằng chứng</span><span class="lz-v">Output terminal (hoặc ảnh Kafka UI) chứng minh đã tạo 1 topic 3 partition, ghi ≥ 6 bản ghi có key, và 2 consumer group độc lập đọc hết với <code>LAG=0</code>.</span></div>
</div>

<p><strong>Khung mẫu tối thiểu — <code>docs/milestone-0-event-map.md</code> (ví dụ cho LabFlow):</strong></p>
<pre><code class="language-text"># Mốc 0 — LabFlow hướng sự kiện (Bản đồ sự kiện &amp; ADR-0001)

## 1. Bảng phân loại luồng
| Luồng | Công cụ | Partition Key | Các Consumer Group độc lập | Lý do |
|---|---|---|---|---|
| labflow.bookings | Kafka | bookingId | email-group, search-group, analytics-group | 3 nhóm đọc cùng sự thật + phát lại |
| labflow.equipment.events | Kafka | equipmentId | billing-group, audit-group, notify-group | Giữ thứ tự theo máy + phát lại an toàn |
| reminder.24h | Work Queue | - | reminder-worker (1 hàng đợi) | Hẹn giờ trễ 24h + huỷ được theo ID |
| image.thumbnail | Work Queue | - | media-worker (1 hàng đợi) | Tác vụ CPU nặng, làm xong 1 lần là hết |
| ai-chat.typing | Pub/Sub | - | socket-gateway | Tức thời, rơi vài gói không sao |

## 2. ADR-0001 — Vì sao dùng Kafka ở đây, và chỗ nào KHÔNG dùng
- Quyết định: Chỉ đưa lên Kafka các sự thật nghiệp vụ nhiều đội cùng đọc và cần phát lại.
- Đánh đổi: Vận hành KRaft tốn RAM và kỷ luật giám sát (lag, schema), nên Compose dev
  chỉ chạy trên máy cá nhân (không nhồi lên VPS 6 GB chạy chung PostgreSQL).</code></pre>

<div class="note-ct"><strong>Nhắc lại kỷ luật phần cứng từ <code>cuongthai.com</code>:</strong> <code>cuongthai.com</code> đang chạy Next.js, Express, PostgreSQL và Redis trên một VPS duy nhất 6 GB RAM, còn việc build ảnh Docker phải đẩy về một máy build riêng (sau những lần build trên VPS bị OOM <code>exit 137</code> và đĩa tụt còn 1,8 GB ngày 18/08/2026). Đó chính là lý do bản ghi ADR-0001 quan trọng ngoài đời thật: không bao giờ nhét cụm Kafka lên một VPS nhỏ đang gánh PostgreSQL khi chưa cân đo RAM, thời hạn lưu trên đĩa và nhu cầu đội ngũ. Hãy chạy cụm Kafka lab ngay trên máy học của bạn xuyên suốt từ Mốc 0 tới Chương 11!</div>

<div class="callout ok">
  <p><strong>🎯 Đạt khi (tiêu chí hoàn thành Mốc dự án 0):</strong></p>
  <ul>
    <li>Tệp <code>01-khoi-dau-lab-0.mjs</code> bạn sửa in ra <code>4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 0 = 10.0)</code>.</li>
    <li>Repo dự án của bạn có tệp <code>docs/milestone-0-event-map.md</code> ghi rõ đề tài đã đăng ký, phân loại ≥ 5 luồng (tối thiểu 2 luồng Kafka kèm partition key và ≥ 3 consumer group độc lập, cùng tối thiểu 2 luồng ngoài Kafka kèm lý do trong ADR-0001).</li>
    <li>Tệp <code>infra/docker-compose.yml</code> (Apache Kafka 4.4.0 KRaft) lên trạng thái <code>(healthy)</code> trên máy bạn, bạn tạo được 1 topic 3 partition, gửi ≥ 6 bản ghi có key và kiểm chứng 2 consumer group độc lập bằng <code>kafka-consumer-groups.sh --describe</code> (hoặc nhìn trên Kafka UI tại <code>http://localhost:8080</code>).</li>
  </ul>
  <p><strong>Cách lưu mốc nộp bài:</strong> Commit tệp vào repo Git dự án của bạn với tag <code>milestone-0</code> và lưu bản sao output terminal vào <code>docs/milestone-0-proof.txt</code> để các Chương 1–11 xây tiếp lên đúng kho đó.</p>
</div>

<h3>6. Bẫy thực chiến, sự cố thật và góc nhìn kẻ xấu</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ép việc hẹn giờ trễ (như <code>reminder.24h</code>) hoặc tác vụ chạy nặng vào partition Kafka chỉ để "dùng một broker cho gọn".</strong> Partition của Kafka là cuốn nhật ký đọc tuần tự theo offset. Nếu consumer cố đứng chờ 24 tiếng hoặc ôm một tác vụ nén video nặng trong vòng <code>poll()</code>, nó sẽ chặn toàn bộ bản ghi phía sau trên cùng partition hoặc vượt quá <code>max.poll.interval.ms</code> (mặc định <code>300000</code> ms = 5 phút ở Kafka 4.x), khiến broker đá consumer ra khỏi nhóm và gây bão rebalance liên tục (như đã thấy ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Bài 0.9</a>). Hãy giữ việc hẹn giờ, việc huỷ được và job nặng 1 worker ở Work Queue (BullMQ / PostgreSQL).</p></div>

<p><strong>Ba câu hỏi "nếu… thì sao" để rèn phản xạ trước khi lên production:</strong></p>
<ul>
  <li><strong>Nếu sinh viên huỷ phòng A101 hai tiếng trước khi email nhắc lịch 24h bắn ra thì sao?</strong> Với Work Queue (BullMQ / PostgreSQL), bạn huỷ hoặc xoá job hẹn giờ theo <code>bookingId</code> ngay lập tức. Với Kafka, log là chỉ-ghi-thêm nên bạn không xoá được một dòng nằm giữa segment — kiểu gì cũng phải xây thêm bước tra trạng thái huỷ bên ngoài.</li>
  <li><strong>Nếu bạn sửa <code>CLUSTER_ID</code> trong <code>docker-compose.yml</code> mà vẫn giữ volume cũ <code>kafka_data</code> thì sao?</strong> Container từ chối khởi động. <code>CLUSTER_ID</code> được ghi vào volume ở lần format đầu tiên; những lần bật sau, ảnh Docker so hai giá trị với nhau, lệch thì dừng chứ không format lại dữ liệu của bạn. Trả về giá trị cũ là chạy lại bình thường. Ở môi trường dev cá nhân nếu thực sự muốn đổi sang mã cụm mới, hãy xoá volume bằng <code>docker compose down -v</code> — và TUYỆT ĐỐI không bao giờ gõ <code>-v</code> trên máy chủ staging/production!</li>
  <li><strong>Nếu bạn tua offset của <code>billing-group</code> khi dịch vụ đó gọi cổng thanh toán hoặc gửi email thật thì sao?</strong> Kafka chỉ tua lại được sổ sự kiện của chính nó, không thể "rút lại" email đã gửi hay tiền đã trừ ở ngân hàng. Vì thế mọi consumer gây tác dụng phụ ra ngoài bắt buộc phải lưu khoá chống trùng tất định (như <code>eventId</code>) trong PostgreSQL cùng một transaction — kỹ thuật sẽ học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>.</li>
</ul>

<p><strong>Bài học từ sự cố thật (có nguồn kiểm chứng):</strong></p>
<ul>
  <li><strong>Cloudflare — hơn 1 nghìn tỉ tin nhắn liên dịch vụ (blog 19/07/2022) &amp; phát hiện consumer kẹt (blog 24/01/2023):</strong> Cloudflare vận hành Kafka production từ năm 2014 (14 cụm riêng, khoảng 330 node qua nhiều trung tâm dữ liệu) và áp kỷ luật chặt như quy tắc một kiểu Protobuf mỗi topic trên cụm "Messagebus". Tháng 01/2023, họ công bố một cái bẫy kinh điển trên Kubernetes: kiểm tra sống (liveness probe) kiểu cũ chỉ kiểm xem consumer còn nối tới broker không, nên một consumer bị <em>kẹt cứng</em> vẫn báo "khoẻ". Họ đổi sang giám sát trực tiếp <strong>tiến độ committed offset / consumer lag</strong> để tự khởi động lại — chứng minh thói quen đọc <code>CURRENT-OFFSET</code> và <code>LAG</code> ngay từ Mốc 0 là kỹ năng sống còn khi đi làm.</li>
  <li><strong>Sự cố lộ khoá dev–prod:</strong> Chạy test trên máy cá nhân với khoá Cloudflare R2 thật làm tệp rác rơi thẳng lên bucket production và bắn email báo cáo thật tới địa chỉ giả. Cách sửa là bật hộp cát (sandbox) bắt buộc cho lưu trữ và email ngoài production — cùng nguyên tắc đó áp dụng cho Kafka: tệp Compose dev không bao giờ được dùng chung địa chỉ broker hay tài khoản với staging/production.</li>
</ul>

<div class="callout danger">
  <p><strong>Góc kẻ xấu (kịch bản giả định) — Để nguyên Compose dev mở cổng <code>0.0.0.0:9092</code> không xác thực:</strong> Giả sử một bạn chép tệp <code>docker-compose.yml</code> mẫu lên VPS công khai hoặc chạy trên Wi-Fi quán cà phê với <code>ports: ["9092:9092"]</code> (mặc định mở trên <code>0.0.0.0</code>, mọi card mạng) và giao thức <code>PLAINTEXT</code> (không TLS, không SASL, không ACL). Kẻ xấu trong cùng mạng chỉ cần chạy <code>kafka-console-producer.sh</code> là bơm được hàng loạt sự kiện giả mạo <code>FEE_ASSESSED</code> hay <code>BOOKING_CREATED</code> — hoặc chạy <code>kafka-consumer-groups.sh --reset-offsets --to-earliest --execute</code> để ép dịch vụ billing không idempotent thu tiền trùng hàng loạt, hay đọc trộm dữ liệu sinh viên còn lưu trên topic.</p>
  <p><strong>Cách phòng thủ:</strong> (1) Trên máy học, LUÔN khoá cổng chặt vào <code>127.0.0.1:9092:9092</code> và <code>127.0.0.1:8080:8080</code>; (2) tắt <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code> để không ai tự tạo topic rác; (3) trên môi trường dùng chung/production, bật mã hoá TLS, xác thực SASL và phân quyền tối thiểu theo dịch vụ bằng ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>); (4) tách biệt hoàn toàn khoá/địa chỉ dev với production (bài học hay gặp).</p>
</div>

<h3>Ở công ty làm thế nào</h3>
<p>Trước khi một đội kỹ sư production cấp phát bất kỳ topic Kafka mới nào, họ đều đi qua phiên bản thu gọn của đúng quy trình Mốc 0 bạn vừa thực hành:</p>
<ul>
  <li><strong>Viết ADR 1 trang trước khi dựng hạ tầng:</strong> Mỗi đề xuất tạo topic phải trả lời rõ: có những consumer group độc lập nào, chọn partition key gì, lưu bao nhiêu ngày (retention), và vì sao bảng PostgreSQL hay hàng đợi việc là chưa đủ?</li>
  <li><strong>Khai báo topic bằng mã + quy ước đặt tên chặt:</strong> Cụm production tắt <code>auto.create.topics.enable</code>; mọi topic, số partition và quyền ACL được tạo qua Terraform hoặc GitOps Pull Request thay vì bấm tay trên Kafka UI. Tên consumer group gắn tiền tố chủ sở hữu kiểu <code>&lt;tên-dịch-vụ&gt;.&lt;mục-đích&gt;.v1</code> để hai đội không bao giờ đặt trùng <code>group.id</code>.</li>
  <li><strong>Hợp đồng sự kiện &amp; runbook ngay từ ngày đầu:</strong> Mỗi topic có một đội chủ sở hữu cùng tài liệu hợp đồng payload duyệt trên Git, đi kèm bảng giám sát lag (bắt cả lag tăng lẫn offset đứng yên theo bài học Cloudflare 2023) và sổ tay runbook bắt buộc kiểm tra tính idempotent trước khi phê duyệt mọi lệnh <code>--reset-offsets</code>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Làm chủ bài sửa Lab 0 và bản thiết kế Mốc 0 giúp bạn trả lời chắc chắn ba câu hỏi phỏng vấn backend kinh điển sau:</p>
<ol>
  <li><strong>[Intern / Fresher] "Trong dự án của em, sao em đưa sự kiện đặt phòng lên Kafka nhưng lại giữ email nhắc lịch 24h ở BullMQ/PostgreSQL?"</strong>
    <br /><em>Trả lời mẫu:</em> Sự kiện đặt phòng là sự thật nghiệp vụ cần 3 nhóm độc lập cùng đọc (email, tìm kiếm, thống kê), giữ offset riêng và phát lại được khi vá lỗi — cuốn nhật ký chỉ ghi thêm của Kafka rất hợp. Còn email nhắc lịch 24h là tác vụ hẹn giờ có thể bị huỷ chỉ dành cho 1 worker; partition Kafka đọc tuần tự nên không tối ưu cho việc hẹn giờ trễ tuỳ ý hay xoá một bản ghi ở giữa.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu cứ cố đứng chờ trong consumer Kafka cho tới đúng giờ hẹn thì chuyện gì xảy ra?" (Sẽ chặn toàn bộ bản ghi phía sau trong partition đó và vượt quá <code>max.poll.interval.ms</code>, khiến broker đá consumer ra khỏi nhóm và gây bão rebalance.)
    <br /><em>Lỗi hay gặp:</em> Trả lời "em đưa hết vào Kafka cho đồng bộ" mà không phân tích chi phí vận hành hay nhu cầu huỷ job lẻ.</li>
  <li><strong>[1–2 năm] "Dashboard consumer lag báo <code>LAG = 0</code>, log không có dòng lỗi nào, nhưng bên Analytics báo mất một nửa số sự kiện. Bạn kiểm tra gì đầu tiên?"</strong>
    <br /><em>Trả lời mẫu:</em> Đầu tiên chạy <code>kafka-consumer-groups.sh --describe</code> để xem các <code>CLIENT-ID</code> và <code>HOST</code> đang tham gia nhóm đó — rất hay gặp lỗi hai dịch vụ khác nhau copy-paste nhầm cùng một <code>group.id</code> nên chia nhau partition. Tiếp theo kiểm tra tên topic có bị gõ nhầm kèm <code>auto.create.topics.enable=true</code> không, và nhóm đó có cắm vào muộn khi mặc định là <code>auto.offset.reset=latest</code> không.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao sửa <code>auto.offset.reset=earliest</code> rồi khởi động lại consumer vẫn không đọc lại được các bản ghi đã mất?" (Vì tham số đó chỉ áp dụng khi nhóm chưa có committed offset; muốn đọc lại phải dừng nhóm rồi chạy lệnh <code>--reset-offsets</code> tường minh.)
    <br /><em>Lỗi hay gặp:</em> Vội kết luận broker Kafka làm mất dữ liệu trước khi kiểm danh sách thành viên <code>group.id</code> và committed offset.</li>
  <li><strong>[3+ năm] "Dịch vụ Billing bị lỗi công thức tính phí suốt 6 tiếng. Hãy trình bày từng bước phát lại sự kiện mà không gửi trùng email hay trừ tiền khách hai lần."</strong>
    <br /><em>Trả lời mẫu:</em> Nhờ mỗi dịch vụ có một consumer group độc lập, ta chỉ tác động đúng <code>billing-group</code> — <code>notification-group</code> giữ nguyên offset đã commit nên gửi thêm đúng 0 email. Trước khi chạy <code>--reset-offsets</code> (theo mốc thời gian hoặc offset), ta kiểm tra chắc chắn nhánh ghi của Billing đã idempotent (ví dụ upsert/khoá <code>UNIQUE(event_id)</code> trong PostgreSQL cùng transaction để chỉ bù phần chênh lệch) và chạy diễn tập trên staging trước.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Bật <code>enable.idempotence=true</code> ở producer có giúp chặn trừ tiền hai lần khi phát lại consumer không?" (Không — producer idempotent chỉ khử trùng lúc mạng lỗi làm producer gửi lại tới broker; còn khi phát lại, consumer chủ động đọc lại các bản ghi hợp lệ đã lưu trong log, nên chính consumer phải idempotent.)
    <br /><em>Lỗi hay gặp:</em> Nhầm lẫn giữa producer idempotent và consumer idempotent, hoặc chạy lệnh reset offset trong lúc consumer vẫn đang chạy.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Dưới đây là phần cấu hình đã vá trong <code>chay/kafka-0-3-lab/02-loi-giai-lab-0.mjs</code>, output chạy thật xác nhận đạt <code>4/4 PASS</code>, kèm bộ lệnh CLI Kafka 4.4.0 thật và đoạn mã đối chiếu Node.js / Spring Kafka để bạn thực hành tiếp trên cụm Docker ở máy mình.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Các khối đã sửa trong chay/kafka-0-3-lab/02-loi-giai-lab-0.mjs</span>
const FLOW_DECISIONS = {
  'booking.lifecycle': 'kafka',
  'reminder.24h': 'work-queue',
  'ai-chat.typing': 'pubsub',
  'equipment.late-fee': 'kafka',
  'image.thumbnail': 'work-queue',
};

const COMPOSE_CONFIG = {
  processRoles: 'broker,controller',
  advertisedHost: 'localhost:9092',
  advertisedInternal: 'kafka:29092',
  offsetsTopicReplicationFactor: 1,
  autoCreateTopicsEnable: false,
  hasNamedVolume: true,
};

const CONSUMER_CONFIG = {
  notificationGroupId: 'notification-group',
  analyticsGroupId: 'analytics-group',
  auditAutoOffsetReset: 'earliest',
  billingIdempotent: true,
};

const PRODUCER_CONFIG = {
  useEquipmentIdAsKey: true,
};</code></pre>

<pre><code class="language-bash">node chay/kafka-0-3-lab/02-loi-giai-lab-0.mjs</code></pre>

<p>Output chạy thật (đo trên máy soạn — macOS arm64, Node v26.8.1; kết quả tất định trên mọi máy):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 0 (Lời giải): Kiểm toán sau khi vá đủ 4 hạng mục LabFlow ===

[Kiểm tra 1 — Chọn mô hình &amp; công cụ] PASS (5/5 đúng)
[Kiểm tra 2 — Docker Compose KRaft 1 node] PASS (6/6 cấu hình đạt)
[Kiểm tra 3 — Cô lập nhóm &amp; Phát lại an toàn] PASS (3/3 tiêu chí đạt)
  notification=12/12 | analytics=12/12 | audit(vào muộn)=12/12
  billing sau phát lại=300000đ (chuẩn=300000đ, lệch=0đ, trùng=0) | email gửi thêm khi billing phát lại=0 (trước phát lại=12)
[Kiểm tra 4 — Thứ tự theo key &amp; Hồi phục lag] PASS
  thiết bị bị tách nhiều partition=0/4 | sai thứ tự khi đọc song song=0 | lag lúc dừng=5 -&gt; lag sau bắt kịp=0

TỔNG KẾT LAB 0: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 0 = 10.0)</div>

<p><strong>Kiểm chứng bằng CLI Apache Kafka 4.4.0 thật trên máy bạn:</strong> Khi cụm Docker Compose KRaft một node dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> đã báo <code>(healthy)</code>, chạy chuỗi lệnh sau để tự tay kiểm chứng Yêu cầu 3 và 4 trên broker thật. <em>(Đoạn này không chạy trong bài — cần cụm Docker Compose Kafka 4.4.0 ở máy bạn từ Bài 0.2; hành vi tương đương đã chạy ở mô phỏng phía trên. Lưu ý: client Java/CLI thật dùng hàm băm <code>murmur2</code>, nên số hiệu partition cụ thể của <code>EQ-01</code> trên máy bạn có thể khác hàm băm minh hoạ trong script Node, nhưng mọi bản ghi có key <code>EQ-01</code> chắc chắn rơi vào cùng một partition.)</em></p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tạo topic sự kiện thiết bị LabFlow gồm 3 partition (RF=1 trên lab 1 node)</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka:29092 --create &#92;
  --topic labflow.equipment.events --partitions 3 --replication-factor 1

<span class="tok-comment"># 2. Gửi bản ghi có key = equipmentId để từng thiết bị giữ đúng thứ tự</span>
docker exec -it kafka /opt/kafka/bin/kafka-console-producer.sh &#92;
  --bootstrap-server kafka:29092 --topic labflow.equipment.events &#92;
  --reader-property parse.key=true --reader-property key.separator=:
<span class="tok-comment"># Dán 6 dòng sau rồi bấm Ctrl+D để thoát producer:</span>
<span class="tok-comment"># EQ-01:{"eventId":"EV-01","step":1,"type":"CHECKOUT","fee":0}</span>
<span class="tok-comment"># EQ-02:{"eventId":"EV-02","step":1,"type":"CHECKOUT","fee":0}</span>
<span class="tok-comment"># EQ-01:{"eventId":"EV-05","step":2,"type":"RETURNED_LATE","fee":25000}</span>
<span class="tok-comment"># EQ-02:{"eventId":"EV-06","step":2,"type":"RETURNED_LATE","fee":25000}</span>
<span class="tok-comment"># EQ-01:{"eventId":"EV-09","step":3,"type":"FEE_ASSESSED","fee":50000}</span>
<span class="tok-comment"># EQ-02:{"eventId":"EV-10","step":3,"type":"FEE_ASSESSED","fee":50000}</span>

<span class="tok-comment"># 3. Đọc bằng HAI consumer group riêng biệt (--group notification-group và --group audit-group)</span>
docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh &#92;
  --bootstrap-server kafka:29092 --topic labflow.equipment.events &#92;
  --group notification-group --from-beginning &#92;
  --formatter-property print.partition=true --formatter-property print.offset=true --formatter-property print.key=true
<span class="tok-comment"># Sau khi thấy đủ 6 dòng thì bấm Ctrl+C, rồi chạy lại lệnh trên với --group audit-group</span>

<span class="tok-comment"># 4. Soi offset và lag của từng nhóm (cột CURRENT-OFFSET, LOG-END-OFFSET, LAG)</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server kafka:29092 --describe --group notification-group

<span class="tok-comment"># 5. Phát lại RIÊNG billing-group về đầu (bắt buộc dừng consumer của nhóm này trước!)</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server kafka:29092 --group billing-group &#92;
  --topic labflow.equipment.events --reset-offsets --to-earliest --execute</code></pre>

<p><strong>Chạy trên máy bạn để thấy:</strong> <code>kafka-console-consumer.sh</code> in mọi dòng của <code>EQ-01</code> nằm chung đúng một <code>Partition</code> với <code>Offset</code> tăng đều; cả <code>notification-group</code> lẫn <code>audit-group</code> đều đọc đủ 6/6 bản ghi độc lập nhau; còn <code>kafka-consumer-groups.sh --describe</code> hiển thị bảng gồm các cột <code>GROUP</code>, <code>TOPIC</code>, <code>PARTITION</code>, <code>CURRENT-OFFSET</code> (offset kế tiếp sẽ đọc), <code>LOG-END-OFFSET</code> và <code>LAG</code>.</p>

<p><strong>Nhìn trước mã ứng dụng thật (Node.js &amp; Spring Boot):</strong> Đây là mảnh trích minh hoạ (không chạy độc lập vì đã lược xử lý lỗi và đóng kết nối sạch) cho thấy hai quy tắc bạn vừa sửa — gắn <code>key = equipmentId</code> và tách riêng <code>groupId</code> — khi viết bằng Node.js (KafkaJS; lưu ý kiểm tra hoạt động bảo trì trên GitHub/npm trước khi chọn cho production, hoặc cân nhắc <code>@confluentinc/kafka-javascript</code>) và Java (Spring for Apache Kafka). Để ý vì sao KafkaJS đặt <code>idempotent: true</code> đi kèm <code>maxInFlightRequests: 1</code>: KafkaJS bắt buộc giới hạn tối đa <code>1</code> yêu cầu đang bay mỗi kết nối ở chế độ idempotent, trong khi client Java chính thức của Kafka vẫn giữ thứ tự idempotent với <code>max.in.flight.requests.per.connection</code> lên tới <code>5</code>. <em>(Đoạn này không chạy trong bài — cần broker Kafka ở máy bạn và gói thư viện tương ứng; ta sẽ viết đầy đủ ở Chương 2, 3 và 6.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js (KafkaJS) — mảnh trích minh hoạ (không chạy riêng; cần broker thật + kafkajs)</span>
import { Kafka } from 'kafkajs';
const kafka = new Kafka({ clientId: 'labflow-app', brokers: ['localhost:9092'] });

<span class="tok-comment">// KafkaJS buộc maxInFlightRequests: 1 khi idempotent: true (client Java cho phép &lt;= 5)</span>
const producer = kafka.producer({ idempotent: true, maxInFlightRequests: 1 });
await producer.connect();
await producer.send({
  topic: 'labflow.equipment.events',
  acks: -1, <span class="tok-comment">// acks=all</span>
  messages: [{ key: 'EQ-01', value: JSON.stringify({ eventId: 'EV-01', step: 1, type: 'CHECKOUT' }) }],
});

<span class="tok-comment">// Mỗi dịch vụ một groupId riêng; mỗi consumer phải connect -&gt; subscribe -&gt; run</span>
const notifyConsumer = kafka.consumer({ groupId: 'notification-group' });
await notifyConsumer.connect();
await notifyConsumer.subscribe({ topic: 'labflow.equipment.events' });
await notifyConsumer.run({
  eachMessage: async ({ message }) =&gt; { <span class="tok-comment">/* gửi thông báo độc lập */</span> },
});

const auditConsumer = kafka.consumer({ groupId: 'audit-group' });
await auditConsumer.connect();
await auditConsumer.subscribe({ topic: 'labflow.equipment.events', fromBeginning: true });
await auditConsumer.run({
  eachMessage: async ({ message }) =&gt; { <span class="tok-comment">/* ghi sổ kiểm toán từ offset 0 khi nhóm còn mới */</span> },
});</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java (Spring for Apache Kafka) — gửi có key + hai @KafkaListener tách groupId</span>
kafkaTemplate.send("labflow.equipment.events", "EQ-01",
    "{&#92;"eventId&#92;":&#92;"EV-01&#92;",&#92;"step&#92;":1,&#92;"type&#92;":&#92;"CHECKOUT&#92;"}");

@KafkaListener(topics = "labflow.equipment.events", groupId = "notification-group")
public void onNotify(String payload) {
    <span class="tok-comment">// Gửi thông báo độc lập</span>
}

@KafkaListener(topics = "labflow.equipment.events", groupId = "audit-group")
public void onAudit(String payload) {
    <span class="tok-comment">// Ghi sổ kiểm toán độc lập (cấu hình spring.kafka.consumer.auto-offset-reset=earliest)</span>
}</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Chạy kiểm chứng thật trên Redis 8.2.2 về trần RAM của Redis Streams (nối tiếp hẹn ở Bài 0.1):</strong> Giờ bạn đã có Docker/Redis và bộ <code>cong-cu/redis-tam.mjs</code> dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>, hãy chạy <code>chay/kafka-0-3-lab/03-kiem-thu-redis-streams-that.mjs</code> để nhìn trực tiếp trên <strong>Redis 8.2.2 thật</strong> điều gì xảy ra với nhóm vào muộn khi áp lực RAM buộc bạn phải đặt ngưỡng <code>MAXLEN</code> chật cho Redis Stream. Trên máy cá nhân dùng Redis Docker (<code>docker run --rm -p 127.0.0.1:6379:6379 redis:8.2</code>), chỉ cần truyền thêm <code>REDIS_URL=redis://127.0.0.1:6379</code>:</li>
</ol>

<pre><code class="language-bash"><span class="tok-comment"># Chạy trong kho bài giảng (tự dùng cong-cu/redis-tam.mjs dựng ở Bài 0.2)</span>
node chay/kafka-0-3-lab/03-kiem-thu-redis-streams-that.mjs

<span class="tok-comment"># Hoặc trên máy cá nhân trỏ vào Redis Docker:</span>
<span class="tok-comment"># REDIS_URL=redis://127.0.0.1:6379 node chay/kafka-0-3-lab/03-kiem-thu-redis-streams-that.mjs</span></code></pre>

<p>Output chạy thật (đo trên máy soạn — macOS arm64, Node v26.8.1, Redis 8.2.2, <code>ioredis</code> 5.11.1; số đếm tất định):</p>
<div class="out">=== Thử thách Lab 0 (Redis 8.2.2 thật): Giới hạn RAM của Redis Streams vs nhu cầu phát lại ===
[1] MAXLEN=8 (RAM chật): XLEN còn=8/24 | billing-group=24/24 | audit-group (vào muộn)=8/24 (FEE-17..FEE-24, mất=16)
[2] MAXLEN=24 (đủ RAM):  XLEN còn=24/24 | billing-group=24/24 | audit-group (vào muộn)=24/24 (FEE-01..FEE-24, mất=0)
Kết luận: Demo cho thấy khi RAM buộc đặt MAXLEN=8, nhóm vào muộn mất 16/24 bản ghi. Redis vẫn đặt được MAXLEN lớn (hoặc không cắt) nếu đủ RAM; Kafka giữ lịch sử trên đĩa theo retention.ms (mặc định 7 ngày) và retention.bytes nên đỡ lệ thuộc RAM hơn, nhưng nhóm vào muộn vẫn mất dữ liệu nếu đã quá retention nên phải đặt retention đủ cho nhu cầu phát lại.</div>

<p><strong>Nhìn công bằng cả hai phía:</strong> Demo này chỉ chứng minh rằng đặt ngưỡng <code>MAXLEN=8</code> sẽ cắt mất <code>16/24</code> bản ghi. Redis hoàn toàn đặt được <code>MAXLEN</code> lớn (hoặc không cắt) nếu bạn đủ RAM, còn Kafka cũng <em>không</em> giữ lịch sử vô hạn — broker Kafka vẫn xoá segment cũ theo <code>retention.ms</code> (mặc định <code>7</code> ngày / <code>604800000</code> ms) và <code>retention.bytes</code>. Lợi thế thực sự của Kafka là giữ lịch sử trên đĩa theo mức retention bạn chọn nên đỡ lệ thuộc RAM hơn; nhưng nhóm vào muộn vẫn mất dữ liệu nếu sự kiện đã quá retention, vì vậy bạn luôn phải đặt retention đủ cho nhu cầu phát lại.</p>

<ol start="2">
  <li><strong>Tận mắt xem rebalance thật trên cụm Kafka 4.4.0 của bạn:</strong> Mở hai cửa sổ terminal và chạy <code>kafka-console-consumer.sh</code> với <em>cùng một</em> <code>--group labflow-rebalance-test</code> trên topic 3 partition <code>labflow.equipment.events</code>. Gửi 6 bản ghi có key để thấy mỗi cửa sổ chỉ nhận một phần partition — rồi bấm <code>Ctrl+C</code> ở một cửa sổ và gửi tiếp 3 bản ghi để xem consumer còn lại tự tiếp quản đủ cả 3 partition (mở đường cho Chương 3).</li>
  <li><strong>Mở rộng bộ kiểm toán bằng chính đề tài của bạn:</strong> Thêm luồng thứ 6 lấy từ Mốc 0 đề tài của bạn vào <code>FLOW_DECISIONS</code> và <code>EXPECTED_FLOWS</code> trong bản sao <code>01-khoi-dau-lab-0.mjs</code>, chạy lại ra <code>PASS</code> và ghi kết quả vào <code>docs/milestone-0-event-map.md</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/kafka-0-3-lab/01-khoi-dau-lab-0.mjs</code> và đọc kỹ cả 4 dòng <code>FAIL</code> — chú ý lý do <code>billing</code> đội lên <code>450000đ</code> và lý do <code>analytics</code> chỉ nhận <code>4/12</code> dù lag bằng <code>0</code>.</li>
    <li>Sao chép <code>01-khoi-dau-lab-0.mjs</code> ra tệp làm việc của riêng bạn rồi tự sửa bốn khối <code>FLOW_DECISIONS</code>, <code>COMPOSE_CONFIG</code>, <code>CONSUMER_CONFIG</code>, <code>PRODUCER_CONFIG</code> cho tới khi cả 4 mục đều <code>PASS</code> (làm xong mới đối chiếu với <code>chay/kafka-0-3-lab/02-loi-giai-lab-0.mjs</code>).</li>
    <li>Chạy thử thách Redis thật với ngưỡng mới — ví dụ <code>BOUNDED_MAXLEN=12 FULL_MAXLEN=24 node chay/kafka-0-3-lab/03-kiem-thu-redis-streams-that.mjs</code> (thêm <code>REDIS_URL=redis://127.0.0.1:6379</code> nếu dùng Redis Docker) — để thấy <code>audit-group</code> giảm số bản ghi mất từ <code>16</code> xuống <code>12</code>.</li>
    <li>Viết và commit <code>docs/milestone-0-event-map.md</code> cho đề tài dự án cuối khoá bạn đã đăng ký (tối thiểu 5 luồng, ≥ 2 topic Kafka có partition key và ≥ 3 consumer group độc lập, ≥ 2 luồng ngoài Kafka có giải thích trong ADR-0001), đồng thời kiểm chứng một topic 3 partition trên cụm Docker Kafka 4.4.0 ở máy bạn.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Tệp bạn sửa in ra <code>TỔNG KẾT LAB 0: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 0 = 10.0)</code>, lần chạy Redis xác nhận <code>mất=12</code> ở <code>BOUNDED_MAXLEN=12</code> so với <code>mất=0</code> ở <code>FULL_MAXLEN=24</code>, và tệp <code>docs/milestone-0-event-map.md</code> đã được commit kèm bằng chứng chạy CLI trên máy bạn.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Append-only log (nhật ký chỉ ghi thêm)</span><span class="v">Cuốn sổ ghi tuần tự các sự kiện theo offset tăng dần, đọc không làm xoá bản ghi.</span></div>
  <div class="kv"><span class="k">Consumer group / <code>group.id</code> (nhóm tiêu thụ)</span><span class="v">Một tổ consumer chia nhau các partition (tối đa 1 consumer mỗi partition) và giữ bộ offset đã commit tách biệt hoàn toàn với nhóm khác.</span></div>
  <div class="kv"><span class="k">Committed offset (offset đã chốt)</span><span class="v">Số hiệu của bản ghi <em>kế tiếp</em> mà nhóm sẽ đọc; độ trễ <code>LAG = LOG-END-OFFSET - CURRENT-OFFSET</code>.</span></div>
  <div class="kv"><span class="k"><code>auto.offset.reset</code> (vị trí khởi đầu mặc định)</span><span class="v">Chính sách chọn đầu (<code>earliest</code>) hay cuối (<code>latest</code> — mặc định) CHỈ áp dụng khi nhóm chưa có committed offset nào.</span></div>
  <div class="kv"><span class="k">KRaft (Kafka Raft)</span><span class="v">Cơ chế đồng thuận siêu dữ liệu tích hợp sẵn trong Kafka (chế độ duy nhất từ Kafka 4.0.0), thay thế hoàn toàn ZooKeeper.</span></div>
  <div class="kv"><span class="k"><code>KAFKA_ADVERTISED_LISTENERS</code> (địa chỉ quảng bá)</span><span class="v">Địa chỉ <code>host:port</code> broker trả về ở Bước 2 Metadata để client mở kết nối ghi/đọc dữ liệu thật.</span></div>
  <div class="kv"><span class="k">Idempotent replay (phát lại chống trùng)</span><span class="v">Thiết kế consumer (ví dụ upsert/khử trùng theo <code>eventId</code>) để khi tua lại offset cũ không bao giờ thu tiền trùng hay gây tác dụng phụ lặp lại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Không nhồi mọi tác vụ bất đồng bộ vào Kafka: chỉ dùng Kafka cho sự thật nghiệp vụ có nhiều nhóm đọc độc lập và cần phát lại; giữ việc hẹn giờ/huỷ được hay job 1 worker ở Work Queue và tín hiệu tức thời ở Pub/Sub.</li>
  <li>Tệp Docker Compose Kafka 4.4.0 KRaft một node chạy sạch cần đủ 6 điểm: vai trò <code>broker,controller</code>, hai listener quảng bá tách biệt (<code>localhost:9092</code> vs <code>kafka:29092</code>), replication factor nội bộ bằng <code>1</code>, tắt <code>auto.create.topics.enable</code> và gắn named volume.</li>
  <li>Mỗi dịch vụ nghiệp vụ độc lập phải mang một <code>group.id</code> riêng; dùng chung sẽ khiến hai bên âm thầm ăn bớt partition của nhau trong khi <code>LAG = 0</code>.</li>
  <li>Kafka chỉ giữ thứ tự nghiêm ngặt trong phạm vi một partition — luôn đặt mã thực thể (như <code>equipmentId</code>, <code>bookingId</code>) làm partition key khi cần giữ thứ tự theo thực thể.</li>
  <li>Phát lại sự kiện chỉ an toàn khi tách riêng consumer group cần tua và nhánh ghi của consumer đó đã được thiết kế idempotent theo <code>eventId</code>.</li>
  <li>Hoàn thành Mốc dự án 0 (<code>docs/milestone-0-event-map.md</code> + cụm KRaft chạy thật), bạn đã sẵn sàng làm <a href="/courses/kafka/learn?lessonSlug=kafka-0-4-quiz">Kiểm tra Chương 0 (0.4)</a> rồi bước sang Chương 1 (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Topic, partition và offset</a>).</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Tài liệu chính thức tra cứu cấu hình mặc định Kafka 4.x, KRaft và cơ chế consumer group.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/quickstart" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Quickstart (KRaft &amp; CLI)</span><span class="lc-sub">Hướng dẫn chính thức chạy <code>kafka-topics.sh</code>, console producer và console consumer ở chế độ KRaft.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Kafka Tutorials &amp; Patterns</span><span class="lc-sub">Thư viện hướng dẫn thực hành về thiết kế hướng sự kiện, consumer group và mẫu client Java/Node.js.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/develop/data-types/streams/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Streams Documentation</span><span class="lc-sub">Tài liệu chính thức về <code>XADD MAXLEN</code>, consumer group và đánh đổi bộ nhớ RAM trong thử thách mở rộng.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering: Intelligent Automatic Restarts for Unhealthy Kafka Consumers (2023)</span><span class="lc-sub">Bài học production thực tế vì sao phải giám sát tiến độ offset/lag thay vì chỉ kiểm kết nối tới broker.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.4 — Chapter 0 quiz|||0.4 — Kiểm tra Chương 0",
      slug: "kafka-0-4-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 0 về bản chất cuốn sổ Kafka, tiêu chí chọn công cụ, mô hình nhắn tin, phát lại an toàn và cấu hình Docker Compose Kafka 4.4.0 KRaft.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.4 · Quiz</span>
<h2>Check what actually stuck from Chapter 0 before opening the broker internals</h2>
<p class="lead">Eight real-world scenarios following the exact order of Chapter 0 (Lessons 0.8, 0.9, 0.1, 0.2, and 0.3). Answer from memory in 12 minutes without peeking at your notes — every wrong choice points directly to the gap you should close before Chapter 1.</p>

<div class="callout ok">
  <p><strong>Target: 7/8.</strong> The two instincts that save you most often in real backend work and internship interviews: (1) spotting when two independent services accidentally share one <code>group.id</code> (splitting partitions silently while <code>LAG = 0</code>), and (2) refusing to put multi-minute jobs or cancellable delayed reminders inside a Kafka consumer's <code>poll()</code> loop.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>I can explain what Kafka really is:</strong> an append-only distributed event log (reading does not delete records, retained on disk by default for 7 days via <code>log.retention.hours=168</code>), born at LinkedIn (~2010, open-sourced 2011) and running ZooKeeper-free in KRaft mode since Kafka 4.0.0 (current 4.4.0).</li>
  <li><strong>I can trace default safety boundaries:</strong> why <code>auto.offset.reset=latest</code> makes a brand-new group skip existing history, and why Java <code>kafka-clients</code> defaults (<code>acks=all</code> + <code>enable.idempotence=true</code>) protect only the producer-to-broker hop — not external database writes or emails inside a consumer.</li>
  <li><strong>I can decide when NOT to use Kafka:</strong> why a student capstone (LabFlow) or a single 6 GB VPS (<code>cuongthai.com</code>) usually should not run a 3-node Kafka cluster in production, why 6-minute tasks break <code>max.poll.interval.ms</code> (default 5 minutes), and why Cloudflare (24/01/2023) moved consumer liveness checks from broker connectivity to committed-offset progress.</li>
  <li><strong>I can separate Work Queue mode from Pub/Sub mode on one topic:</strong> consumers with the same <code>group.id</code> divide partitions (at most one consumer per partition in a group), whereas separate <code>group.id</code>s read 100% independently — and safe replay via <code>--reset-offsets</code> requires stopping only the target group and verifying idempotency first.</li>
  <li><strong>I can run and verify Kafka 4.4.0 KRaft locally:</strong> separate <code>PLAINTEXT_HOST://localhost:9092</code> and <code>PLAINTEXT_INTERNAL://kafka:29092</code> in <code>KAFKA_ADVERTISED_LISTENERS</code>, set <code>KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1</code> for a single node, disable <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE</code> to block typo ghost topics, attach a named volume, and compute <code>LAG = LOG-END-OFFSET - CURRENT-OFFSET</code>.</li>
  <li><strong>I can preserve per-entity ordering without giving up parallelism:</strong> Kafka guarantees strict order only within a single partition, so events for the same entity (such as <code>equipmentId</code> or <code>bookingId</code>) must share that entity ID as the message key while the partition count stays fixed.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — The two mental-model mistakes that trip people up most in Chapter 0.</strong> First, many confuse <em>producer idempotence</em> (<code>enable.idempotence=true</code>) with end-to-end exactly-once processing: if a consumer writes to PostgreSQL and crashes before committing its offset (always the <em>next</em> offset to read), Kafka redelivers that record and only an idempotent consumer prevents double-charging. Second, in Docker Compose, advertising only an internal container address breaks host apps at Step 2 of the handshake, while advertising only <code>localhost</code> breaks internal containers like Kafka UI — host and container traffic need separate listeners.</p>
</div>

<h3>Chapter 0 recap map</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 0.8</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Shift log &amp; defaults</a></span>
    <span class="lz-d">Append-only log, LinkedIn to Kafka 4.4.0 KRaft, <code>auto.offset.reset=latest</code>, and <code>acks=all</code> + producer idempotence boundaries (Q1–Q2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 0.9</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">When to use &amp; not use</a></span>
    <span class="lz-d">Cascading failures, 5-layer ops cost, <code>max.poll.interval.ms</code> rebalance traps, Work Queue vs Kafka, and Cloudflare's 2023 offset-based liveness check (Q3–Q4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 0.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Queue, Pub/Sub, Log</a></span>
    <span class="lz-d">One topic serving both roles via <code>group.id</code>, silent partition stealing when two services share a group, and safe <code>--reset-offsets</code> replay (Q5–Q6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 0.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Docker Compose KRaft</a></span>
    <span class="lz-d">Two-step <code>KAFKA_ADVERTISED_LISTENERS</code> handshake, single-node <code>__consumer_offsets</code> RF=1, blocking typo topics, named volumes, and the 4 core CLI tools (Q7).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 0.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0 &amp; Milestone 0</a></span>
    <span class="lz-d">Entity partition keys for per-device ordering across 3 partitions, reading <code>LAG</code>, and locking in your event map before <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a> (Q8).</span>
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
      <td>Your Chapter 0 mental model is solid — you can distinguish log vs queue, spot group/replay bugs, and configure KRaft cleanly.</td>
      <td>Move straight to <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1 — Topics, partitions and offsets</a>.</td>
    </tr>
    <tr>
      <td><strong>5–6 / 8</strong></td>
      <td>You grasp the big picture, but one or two operational traps (defaults, replay, or listeners) are still fuzzy.</td>
      <td>Read the explanation for each missed question, revisit the matching lesson above, and retake once.</td>
    </tr>
    <tr>
      <td><strong>0–4 / 8</strong></td>
      <td>Key distinctions between a work queue and an append-only log are still mixing together.</td>
      <td>Re-run the hands-on scripts in <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0</a> and review Lessons 0.1 and 0.2 before continuing to Chapter 1.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative reference for Kafka 4.x KRaft architecture, broker/producer/consumer configuration defaults, and CLI tools.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/quickstart" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Quickstart (KRaft &amp; CLI)</span><span class="lc-sub">Official walkthrough for starting a KRaft broker and running topic, console producer, and console consumer commands.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Intelligent, automatic restarts for unhealthy Kafka consumers (2023)</span><span class="lc-sub">Real production case study showing why connection-only liveness probes miss stuck consumers and how offset/lag progress fixes it.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.4 · Kiểm tra</span>
<h2>Kiểm tra xem Chương 0 đọng lại được gì trước khi mở nắp bên trong broker</h2>
<p class="lead">Tám câu hỏi tình huống thực tế bám sát đúng thứ tự các bài Chương 0 (Bài 0.8, 0.9, 0.1, 0.2 và 0.3). Hãy tự làm bằng trí nhớ trong 12 phút mà không mở lại ghi chú — mỗi câu trả lời sai sẽ chỉ thẳng lỗ hổng cần vá ngay trước khi sang Chương 1.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: 7/8 câu.</strong> Hai phản xạ cứu bạn nhiều nhất khi đi làm thực tế và phỏng vấn thực tập: (1) nhận ra ngay khi hai dịch vụ độc lập lỡ dùng chung một <code>group.id</code> (âm thầm chia nhau partition — phân vùng — trong khi <code>LAG = 0</code>), và (2) dứt khoát không nhét tác vụ nặng chạy nhiều phút hay việc hẹn giờ huỷ được vào vòng <code>poll()</code> của Kafka consumer (bên đọc).</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>Tôi giải thích được bản chất của Kafka:</strong> một nhật ký sự kiện chỉ ghi thêm (append-only distributed event log) — đọc không xoá bản ghi, lưu trên đĩa mặc định 7 ngày qua <code>log.retention.hours=168</code> (retention: thời gian lưu giữ) — ra đời ở LinkedIn (~2010, mở mã nguồn 2011) và chạy thuần chế độ KRaft không còn ZooKeeper từ bản 4.0.0 (hiện hành 4.4.0).</li>
  <li><strong>Tôi phân định được ranh giới mặc định an toàn:</strong> vì sao <code>auto.offset.reset=latest</code> khiến nhóm mới bỏ qua toàn bộ lịch sử đang có, và vì sao mặc định của client Java <code>kafka-clients</code> (<code>acks=all</code> + <code>enable.idempotence=true</code>) chỉ bảo vệ chặng producer (bên gửi) → broker (máy chủ nhận/lưu tin) — không thay được consumer idempotent (chạy lặp lại vẫn cho một kết quả) khi ghi CSDL hay gửi email.</li>
  <li><strong>Tôi quyết định được khi nào KHÔNG nên dùng Kafka:</strong> vì sao đồ án sinh viên (như LabFlow) hay web nhỏ trên một VPS 6 GB (<code>cuongthai.com</code>) thường không nên dựng cụm Kafka 3 node lên production, vì sao việc nặng 6 phút phá ngưỡng <code>max.poll.interval.ms</code> (mặc định 5 phút), và vì sao Cloudflare (24/01/2023) đổi liveness probe (kiểm tra trạng thái sống) của consumer từ kiểm kết nối broker sang theo dõi tiến độ committed offset (vị trí đã đánh dấu đọc xong).</li>
  <li><strong>Tôi tách rạch ròi chế độ Work Queue (hàng đợi việc) và Pub/Sub (phát–đăng ký) trên cùng một topic:</strong> nhiều consumer cùng <code>group.id</code> sẽ chia nhau partition (tối đa một consumer cho mỗi partition trong nhóm), còn các <code>group.id</code> khác nhau đọc độc lập 100% — và muốn phát lại an toàn bằng <code>--reset-offsets</code> phải dừng riêng nhóm mục tiêu rồi kiểm tra tính idempotent trước.</li>
  <li><strong>Tôi dựng và kiểm được Kafka 4.4.0 KRaft trên máy mình:</strong> tách riêng <code>PLAINTEXT_HOST://localhost:9092</code> và <code>PLAINTEXT_INTERNAL://kafka:29092</code> trong <code>KAFKA_ADVERTISED_LISTENERS</code> (địa chỉ cổng lắng nghe quảng bá), hạ <code>KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1</code> cho 1 node, tắt <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE</code> để chặn topic ma khi gõ nhầm, gắn named volume (ổ đĩa lưu bền của Docker), và tính đúng <code>LAG = LOG-END-OFFSET - CURRENT-OFFSET</code>.</li>
  <li><strong>Tôi giữ được thứ tự theo thực thể mà không mất xử lý song song:</strong> Kafka chỉ đảm bảo thứ tự nghiêm ngặt bên trong từng partition, nên các sự kiện của cùng một thực thể (như <code>equipmentId</code> hay <code>bookingId</code>) phải lấy đúng mã thực thể đó làm message key (khoá bản ghi) khi số partition không đổi.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Hai nhầm lẫn tư duy dễ khiến bạn mất điểm nhất ở Chương 0.</strong> Thứ nhất, nhiều bạn nhầm <em>producer idempotent</em> (<code>enable.idempotence=true</code>) là "đảm bảo đầu-cuối chỉ xử lý đúng một lần": nếu consumer ghi xong vào PostgreSQL rồi sập trước khi kịp commit offset (luôn là offset của bản ghi <em>kế tiếp</em> sẽ đọc), Kafka sẽ giao lại bản ghi đó và chỉ consumer idempotent mới chặn được việc trừ tiền hai lần. Thứ hai, trong Docker Compose, chỉ quảng bá địa chỉ nội bộ của container sẽ làm app trên máy tính gãy ngay Bước 2 bắt tay, còn chỉ quảng bá <code>localhost</code> lại làm container nội bộ như Kafka UI gãy kết nối — lưu lượng máy Host và container phải có hai listener (cổng lắng nghe) riêng.</p>
</div>

<h3>Ôn nhanh mạch Chương 0</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 0.8</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Cuốn sổ &amp; mặc định</a></span>
    <span class="lz-d">Nhật ký chỉ ghi thêm, lịch sử LinkedIn tới Kafka 4.4.0 KRaft, <code>auto.offset.reset=latest</code> và ranh giới của <code>acks=all</code> + producer idempotent (Câu 1–2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 0.9</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-0-9-bat-dau-khi-nao-can">Khi nào cần &amp; không</a></span>
    <span class="lz-d">Sụp đổ dây chuyền, 5 tầng chi phí vận hành, bẫy rebalance (chia lại partition) vì <code>max.poll.interval.ms</code>, Work Queue vs Kafka và bài học Cloudflare 2023 (Câu 3–4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 0.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Hàng đợi, Pub/Sub, Log</a></span>
    <span class="lz-d">Một topic đóng hai vai nhờ <code>group.id</code>, lỗi mất ngầm khi đặt trùng nhóm, và quy trình phát lại an toàn bằng <code>--reset-offsets</code> (Câu 5–6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 0.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Docker Compose KRaft</a></span>
    <span class="lz-d">Bắt tay hai bước với <code>KAFKA_ADVERTISED_LISTENERS</code>, RF=1 cho <code>__consumer_offsets</code> ở 1 node, chặn topic ma, named volume và 4 lệnh CLI cốt lõi (Câu 7).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 0.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0 &amp; Mốc dự án 0</a></span>
    <span class="lz-d">Chọn khoá phân vùng theo thực thể để giữ thứ tự trên 3 partition, đọc <code>LAG</code> và chốt bản đồ sự kiện trước khi sang <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a> (Câu 8).</span>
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
      <td>Nền tư duy Chương 0 đã vững — bạn phân biệt rạch ròi log vs hàng đợi, bắt được lỗi nhóm/phát lại và dựng được KRaft chuẩn.</td>
      <td>Chuyển thẳng sang <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1 — Topic, partition và offset</a>.</td>
    </tr>
    <tr>
      <td><strong>5–6 / 8</strong></td>
      <td>Nắm được bức tranh chung, nhưng còn lấn cấn một vài bẫy vận hành (mặc định cấu hình, phát lại hoặc listener).</td>
      <td>Đọc kỹ phần giải thích ở câu làm sai, xem lại đúng bài tương ứng phía trên rồi làm lại một lượt.</td>
    </tr>
    <tr>
      <td><strong>0–4 / 8</strong></td>
      <td>Ranh giới giữa hàng đợi việc và nhật ký sự kiện chỉ ghi thêm vẫn đang bị lẫn vào nhau.</td>
      <td>Chạy lại các script mô phỏng trong <a href="/courses/kafka/learn?lessonSlug=kafka-0-3-lab">Lab 0</a> và ôn lại Bài 0.1, Bài 0.2 trước khi bước sang Chương 1.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Nguồn chuẩn về kiến trúc KRaft trên Kafka 4.x, bảng giá trị mặc định của broker/producer/consumer và các lệnh CLI.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/quickstart" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Quickstart (KRaft &amp; CLI)</span><span class="lc-sub">Hướng dẫn chính thức chạy broker KRaft và thực hành tạo topic, console producer, console consumer.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Tự khởi động lại consumer Kafka kẹt (2023)</span><span class="lc-sub">Bài viết kỹ thuật thật giải thích vì sao liveness probe chỉ kiểm kết nối bỏ sót consumer kẹt và cách đổi sang giám sát offset/lag.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A brand-new service (group.id=fraud-detector) subscribes to topic labflow.bookings, which already holds 10,000 events from the past 2 days (topic retention is the default 7 days). The developer leaves auto.offset.reset at its default and starts the consumer. No errors appear, yet 0 historical events are processed — only brand-new bookings arrive. What happened, and how should a new group read the existing 10,000 events?|||Một dịch vụ hoàn toàn mới (group.id=fraud-detector) đăng ký đọc topic labflow.bookings đang có sẵn 10.000 sự kiện từ 2 ngày qua (retention — thời gian lưu — mặc định 7 ngày). Lập trình viên để nguyên auto.offset.reset mặc định rồi chạy consumer. Không có lỗi nào, nhưng 0 sự kiện cũ được xử lý — chỉ các lượt đặt phòng mới tinh mới chạy vào. Chuyện gì đã xảy ra, và làm sao để nhóm mới đọc được 10.000 sự kiện có sẵn?",
            "options": [
              "Earlier groups such as email-group already consumed and deleted those 10,000 events from disk, so Kafka can only deliver bookings published after fraud-detector connects|||Các nhóm chạy trước như email-group đã đọc và xoá sạch 10.000 sự kiện khỏi đĩa, nên Kafka chỉ còn giao được các lượt đặt phòng phát sinh sau khi fraud-detector kết nối",
              "The 10,000 events remain on disk, but auto.offset.reset=latest starts a new group at the log end; set earliest before first commit (or reset offsets while stopped)|||10.000 sự kiện vẫn còn nguyên trên đĩa, nhưng auto.offset.reset=latest bắt nhóm mới đọc từ cuối log; đặt earliest trước lần commit đầu (hoặc dừng nhóm rồi tua offset)",
              "The producer published with acks=0 by default on Kafka 4.x, so the broker discarded all 10,000 historical events before any second consumer group could subscribe to them|||Producer mặc định gửi bằng acks=0 trên Kafka 4.x, nên broker đã bỏ hết 10.000 sự kiện cũ trước khi bất kỳ consumer group thứ hai nào kịp đăng ký theo dõi topic",
              "Kafka delivers retained history only to the first consumer group created on a topic; every later group must read from a separate mirrored copy of labflow.bookings|||Kafka chỉ giao dữ liệu lịch sử còn lưu cho consumer group đầu tiên tạo trên topic; mọi nhóm thêm sau bắt buộc phải đọc từ một bản sao topic tách riêng của labflow.bookings"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Kafka is an append-only log that keeps records on disk until retention expires (default log.retention.hours=168, i.e., 7 days), so other groups reading does not delete them. Because auto.offset.reset defaults to latest, a brand-new group with no committed offset starts at the log end; setting earliest before first commit (or resetting offsets while stopped) lets it read from the beginning. A is the most tempting mistake from classic work queues like RabbitMQ/SQS where consuming removes messages.|||B đúng: Kafka là nhật ký chỉ ghi thêm giữ dữ liệu trên đĩa tới khi hết hạn retention (mặc định log.retention.hours=168, tức 7 ngày), nên các nhóm khác đọc xong không hề xoá bản ghi. Do auto.offset.reset mặc định là latest, nhóm mới chưa có committed offset sẽ nhảy tới cuối log; đặt earliest trước lần commit đầu (hoặc dừng nhóm rồi reset offset) mới đọc lại từ đầu. A là nhầm lẫn dễ dính nhất khi mang tư duy hàng đợi cổ điển (RabbitMQ/SQS) sang Kafka."
          },
          {
            "question": "A Spring Boot service on Kafka 4.x uses default Java KafkaProducer settings (acks=all and enable.idempotence=true) to publish equipment.late-fee events. A teammate argues: \"Because producer idempotence is enabled by default, our billing consumer can never charge a student twice, so we do not need deduplication in PostgreSQL.\" Is the teammate right?|||Một dịch vụ Spring Boot trên Kafka 4.x dùng cấu hình mặc định của Java KafkaProducer (acks=all và enable.idempotence=true) để phát sự kiện equipment.late-fee. Một bạn cùng nhóm khẳng định: \"Vì producer idempotent đã bật mặc định rồi nên billing consumer không bao giờ trừ tiền sinh viên hai lần, ta không cần chống trùng trong PostgreSQL nữa.\" Bạn đó nói đúng hay sai?",
            "options": [
              "Right — enable.idempotence=true guarantees end-to-end exactly-once processing across Kafka, PostgreSQL updates, and external payment calls without extra consumer code|||Đúng — enable.idempotence=true đảm bảo xử lý đúng một lần đầu-cuối xuyên suốt từ Kafka sang lệnh cập nhật PostgreSQL lẫn gọi API thanh toán mà không cần thêm mã consumer",
              "Right — when paired with acks=all, Kafka automatically wraps the consumer's offset commit and the PostgreSQL UPDATE inside a single atomic distributed transaction|||Đúng — khi đi cùng acks=all, Kafka tự động gộp thao tác commit offset của consumer và câu lệnh UPDATE PostgreSQL vào chung một giao dịch phân tán nguyên tử duy nhất",
              "Wrong — it only blocks duplicate appends from producer to broker on retry; if a consumer crashes after updating PostgreSQL and before committing, it still needs idempotency|||Sai — nó chỉ chặn ghi trùng chặng producer tới broker khi thử lại; nếu consumer sập sau khi ghi PostgreSQL nhưng trước khi commit offset, vẫn cần consumer idempotent",
              "Wrong — Kafka 4.x changed the default Java producer back to acks=0 and enable.idempotence=false for higher throughput, so duplicate records still appear on the broker|||Sai — Kafka 4.x đã đổi mặc định Java producer về lại acks=0 và enable.idempotence=false để tăng thông lượng, nên bản ghi trùng lặp vẫn tiếp tục lọt lên broker"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Java kafka-clients defaults to acks=all and enable.idempotence=true (since Kafka 3.0), which guarantees safe, duplicate-free writes from producer to broker. However, Kafka does not control external side effects in PostgreSQL or email APIs — if a consumer crashes after updating the DB and before committing the next offset, at-least-once redelivery occurs and an idempotent consumer (such as a UNIQUE key on eventId) is still mandatory. A is the most tempting trap because people stretch the word \"idempotent\" on the producer to cover the entire system.|||C đúng: Java kafka-clients mặc định bật acks=all và enable.idempotence=true (từ Kafka 3.0), bảo vệ đường ghi từ producer lên broker không mất và không trùng khi thử lại. Tuy nhiên Kafka không kiểm soát được tác dụng phụ bên ngoài như ghi PostgreSQL hay gửi email — nếu consumer sập sau khi ghi DB nhưng trước khi commit offset kế tiếp, sự kiện sẽ được giao lại (at-least-once) nên vẫn cần consumer idempotent (như khoá UNIQUE theo eventId). A là cái bẫy hấp dẫn nhất vì nhiều người tưởng chữ \"idempotent\" ở phía producer là đủ cho toàn hệ thống."
          },
          {
            "question": "For a student capstone (LabFlow) deployed on a single 6 GB RAM VPS, a teammate proposes running a 3-node Kafka cluster to handle two features directly inside a consumer's poll() loop: (1) transcoding 6-minute lab videos, and (2) sending a reminder 24 hours before a booking that must be cancelled if the student cancels. Which assessment is right?|||Với đồ án sinh viên (như LabFlow) chạy trên một VPS 6 GB RAM, một bạn trong nhóm đề xuất dựng cụm Kafka 3 node để xử lý trực tiếp hai việc ngay trong vòng poll() của consumer: (1) chuyển mã video bài lab tốn 6 phút/video, và (2) gửi email nhắc lịch đúng 24 giờ trước giờ đặt phòng (phải huỷ được nếu sinh viên huỷ lịch). Nhận định nào đúng?",
            "options": [
              "Wrong tool for both — a 6-minute task in poll() breaches max.poll.interval.ms (default 5 min) causing rebalance loops, and 24h cancellable jobs fit a Work Queue (BullMQ/SKIP LOCKED)|||Sai công cụ cho cả hai — việc 6 phút trong poll() vượt max.poll.interval.ms (mặc định 5 phút) gây bão rebalance, còn việc hẹn 24 giờ huỷ được hợp Work Queue (BullMQ/SKIP LOCKED)",
              "Kafka fits both well if you create 24 partitions — one per hour — so the broker automatically delays each reminder by 24 hours and deletes it whenever a student cancels|||Kafka rất hợp cho cả hai nếu tạo 24 partition — mỗi giờ một partition — để broker tự động giữ thư nhắc lịch đúng 24 giờ và xoá bỏ ngay mỗi khi sinh viên huỷ lịch đặt",
              "Kafka handles cancellable 24-hour reminders natively, and for the 6-minute video job you simply raise heartbeat.interval.ms to 600000 so the broker waits 10 minutes before rebalancing|||Kafka hỗ trợ sẵn việc nhắc lịch 24 giờ huỷ được, còn với việc video 6 phút bạn chỉ cần tăng heartbeat.interval.ms lên 600000 để broker chờ 10 phút trước khi rebalance",
              "A 3-node KRaft cluster fits easily on a 6 GB VPS alongside PostgreSQL and Next.js, and Kafka automatically pauses a partition whenever a consumer job takes over 5 minutes|||Cụm KRaft 3 node chạy dư sức trên VPS 6 GB cùng PostgreSQL và Next.js, đồng thời Kafka tự động tạm dừng partition mỗi khi một tác vụ của consumer chạy quá 5 phút"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Kafka is an append-only event log, not a per-job scheduler with cancel-by-ID, and a 6-minute synchronous task inside poll() exceeds the default max.poll.interval.ms (300,000 ms = 5 minutes), causing the broker to treat the consumer as stuck, kick it out, and redeliver the same heavy job in a rebalance storm. On a single 6 GB VPS, BullMQ or PostgreSQL SKIP LOCKED is far simpler and fits both requirements without a 3-node cluster's overhead. C is a classic distractor: heartbeat.interval.ms (default 3s) and session.timeout.ms (default 45s) detect dead processes, NOT slow processing inside poll() — that is max.poll.interval.ms.|||A đúng: Kafka là nhật ký sự kiện chỉ ghi thêm chứ không phải bộ hẹn giờ từng việc có thể huỷ theo ID, và chạy đồng bộ tác vụ 6 phút ngay trong vòng poll() sẽ vượt ngưỡng max.poll.interval.ms mặc định (300.000 ms = 5 phút), khiến broker coi consumer bị kẹt, đá khỏi nhóm và giao lại đúng việc nặng đó gây bão rebalance. Trên một VPS 6 GB, BullMQ hoặc PostgreSQL SKIP LOCKED gọn hơn nhiều và khớp cả hai yêu cầu mà không phải gánh vận hành cụm 3 node. C là bẫy kinh điển: heartbeat.interval.ms (mặc định 3 giây) và session.timeout.ms (mặc định 45 giây) dùng để phát hiện tiến trình sập, KHÔNG kiểm soát thời gian xử lý giữa hai lần poll() — đó là vai trò của max.poll.interval.ms."
          },
          {
            "question": "In Cloudflare's real production postmortem (24/01/2023) on Kafka consumers running on Kubernetes, a consumer pod froze internally and stopped processing records, yet Kubernetes never restarted it because its old liveness probe stayed green. Why did the old probe miss the failure, and what did Cloudflare switch to?|||Trong bài phân tích sự cố thật của Cloudflare (24/01/2023) về Kafka consumer chạy trên Kubernetes, một pod consumer bị kẹt bên trong và ngừng xử lý bản ghi, nhưng Kubernetes không bao giờ tự khởi động lại vì liveness probe (kiểm tra trạng thái sống) kiểu cũ vẫn báo xanh. Vì sao cách kiểm tra cũ bỏ sót lỗi này, và Cloudflare đã đổi sang tín hiệu nào?",
            "options": [
              "The old probe only checked container CPU spikes; Cloudflare switched to restarting every consumer pod whenever auto.offset.reset changed from latest to earliest|||Cách kiểm cũ chỉ đo đỉnh CPU của container; Cloudflare đổi sang khởi động lại mọi pod consumer mỗi khi auto.offset.reset đổi từ latest sang earliest",
              "The old probe only pinged ZooKeeper; Cloudflare migrated to KRaft so Kubernetes could inspect consumer threads and restart stuck pods via kafka-topics.sh|||Cách kiểm cũ chỉ ping ZooKeeper; Cloudflare chuyển sang KRaft để Kubernetes tự soi luồng consumer và khởi động lại pod kẹt thông qua kafka-topics.sh",
              "The old probe only checked broker disk usage; Cloudflare lowered log.retention.hours to 1 hour so stalled messages expired on disk before blocking any consumer|||Cách kiểm cũ chỉ đo dung lượng đĩa trên broker; Cloudflare hạ log.retention.hours xuống 1 giờ để tin kẹt tự hết hạn trên đĩa trước khi chặn bất kỳ consumer nào",
              "The old probe only checked if the consumer still held a broker connection, so a stuck consumer stayed green; Cloudflare switched to monitoring committed offset/lag progress|||Cách kiểm cũ chỉ xem consumer còn giữ kết nối tới broker hay không nên consumer kẹt vẫn báo xanh; Cloudflare đổi sang theo dõi tiến độ committed offset/lag"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: as Cloudflare documented on 24/01/2023 (\"Intelligent, automatic restarts for unhealthy Kafka consumers\"), a consumer can keep an open connection to the broker while its processing loop is stuck, fooling a connection-only liveness probe. Tracking whether committed offsets actually advance relative to lag exposes real stalls so Kubernetes restarts the pod automatically. B is tempting if you vaguely recall Kafka 4.0 removing ZooKeeper, but KRaft replaces broker metadata coordination — it does not monitor whether your application's consumer loop is frozen.|||D đúng: theo bài blog kỹ thuật ngày 24/01/2023 của Cloudflare (\"Intelligent, automatic restarts for unhealthy Kafka consumers\"), một consumer vẫn có thể giữ nguyên kết nối tới broker trong khi luồng xử lý bị treo, đánh lừa liveness probe kiểu cũ. Chỉ khi theo dõi xem committed offset có thực sự tiến lên so với lag hay không thì Kubernetes mới nhận ra consumer kẹt để tự khởi động lại. B dễ đánh lừa nếu bạn chỉ nhớ mang máng việc Kafka 4.0 bỏ ZooKeeper, nhưng KRaft là cơ chế điều phối metadata của cụm broker chứ không theo dõi vòng lặp ứng dụng consumer có bị treo hay không."
          },
          {
            "question": "Topic labflow.bookings has 3 partitions and 15 events. Two independent services — notification-service (sends emails) and analytics-service (counts lab usage) — are both deployed with group.id=labflow-consumers. Monitoring reports LAG = 0 and zero errors, yet notification-service emails only 10/15 bookings and analytics-service counts only the remaining 5/15. What caused this silent data split, and how do you fix it?|||Topic labflow.bookings có 3 partition và 15 sự kiện. Hai dịch vụ nghiệp vụ hoàn toàn khác nhau — notification-service (gửi email) và analytics-service (thống kê lượt dùng phòng) — đều cấu hình group.id=labflow-consumers. Bảng giám sát báo LAG = 0 và 0 dòng lỗi, nhưng notification-service chỉ gửi 10/15 email còn analytics-service chỉ đếm đúng 5/15 lượt còn lại. Nguyên nhân nào gây ra lỗi mất ngầm này, và sửa thế nào?",
            "options": [
              "Three partitions are too few for 15 events; you must recreate labflow.bookings with 15 partitions so both services can share group.id=labflow-consumers without losing events|||Ba partition là quá ít cho 15 sự kiện; bạn phải tạo lại labflow.bookings với 15 partition để hai dịch vụ dùng chung group.id=labflow-consumers mà không bị sót tin",
              "Kafka deletes each record immediately after the first service reads it; the only fix is to make the producer publish every booking twice into two separate topics|||Kafka xoá ngay từng bản ghi sau khi dịch vụ đầu tiên đọc xong; cách sửa duy nhất là bắt producer ghi mỗi lượt đặt phòng hai lần vào hai topic riêng biệt",
              "Sharing one group.id puts both services in Work Queue mode so they silently split the 3 partitions while LAG = 0; give each service its own group.id to read 100% independently|||Dùng chung một group.id đẩy cả hai sang chế độ Work Queue nên hai bên tự chia nhau 3 partition trong khi LAG = 0; cấp group.id riêng để mỗi dịch vụ đọc đủ 100% độc lập",
              "analytics-service started later with auto.offset.reset=latest; keeping group.id=labflow-consumers and switching both services to earliest guarantees each service gets all 15 events|||analytics-service bật sau với auto.offset.reset=latest; cứ giữ nguyên group.id=labflow-consumers và đổi cả hai sang earliest là đảm bảo mỗi bên nhận đủ cả 15 sự kiện"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: in Kafka, consumers sharing one group.id form a Work Queue where each partition is owned by at most one consumer in that group (for example, 2 partitions to notification-service = 10 events, 1 partition to analytics-service = 5 events). Because every event was read by someone in the group, LAG = 0 with zero errors! Giving each service its own group.id (notification-group and analytics-group) switches them to independent Pub/Sub readers so both get 15/15. D is the most tempting trap: even with earliest, two consumers in the SAME group.id will still divide the partitions rather than both receiving every message.|||C đúng: trong Kafka, các consumer cùng một group.id hoạt động như Work Queue, mỗi partition chỉ giao cho tối đa một consumer trong nhóm (ví dụ 2 partition về notification-service = 10 sự kiện, 1 partition về analytics-service = 5 sự kiện). Vì mọi bản ghi đều đã có một bên đọc nên tổng LAG = 0 và không báo lỗi nào! Cấp group.id riêng (notification-group và analytics-group) sẽ tách thành hai nhóm đọc độc lập để cả hai nhận đủ 15/15. D là bẫy hấp dẫn nhất: kể cả đổi sang earliest, hai consumer chung một group.id vẫn cứ chia nhau partition chứ không cùng nhận đủ mọi bản ghi."
          },
          {
            "question": "A bug in billing-service (group.id=billing-group) miscalculated late fees over the past 2 days on topic equipment.late-fee (7-day retention), while email-group already sent all emails accurately. After patching billing-service, you plan to replay the last 2 days with kafka-consumer-groups.sh --reset-offsets. Which procedure is safe and correct?|||Một lỗi trong billing-service (group.id=billing-group) đã tính sai phí trả muộn trong 2 ngày qua trên topic equipment.late-fee (retention 7 ngày), trong khi email-group đã gửi đủ mọi email thông báo chính xác. Sau khi vá code billing-service, bạn định tua lại 2 ngày qua bằng kafka-consumer-groups.sh --reset-offsets. Quy trình nào an toàn và đúng?",
            "options": [
              "Stop both billing-group and email-group and pause the producer, because --reset-offsets rewinds the physical log on disk for every consumer group reading that topic|||Dừng cả billing-group lẫn email-group và tạm dừng producer, vì --reset-offsets tua ngược trực tiếp log vật lý trên đĩa của mọi consumer group đang đọc topic đó",
              "Stop only billing-group (email-group stays untouched), ensure the patched handler is idempotent by eventId so fees are not double-charged, preview with --dry-run, then --execute|||Chỉ dừng riêng billing-group (email-group giữ nguyên), chắc chắn hàm xử lý đã vá là idempotent theo eventId để không tính tiền hai lần, xem trước --dry-run rồi mới --execute",
              "Keep all billing-group consumers running while executing --reset-offsets --execute so the broker hot-swaps their committed offsets mid-poll without any brief downtime|||Giữ nguyên mọi consumer của billing-group đang chạy lúc thực thi --reset-offsets --execute để broker đổi nóng committed offset ngay giữa vòng poll mà không bị gián đoạn",
              "Replay is impossible once email-group has committed past those offsets; you must move the topic to Redis Streams with a tight MAXLEN so older late-fee events stay readable|||Không thể phát lại một khi email-group đã commit vượt qua các offset đó; bạn phải chuyển topic sang Redis Streams có MAXLEN nhỏ để các khoản phí cũ vẫn còn đọc được"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Kafka stores committed offsets separately per consumer group in __consumer_offsets, so rewinding billing-group never affects email-group (and within the 7-day retention window, the 2-day history is still intact). You must stop billing-group first because Kafka refuses offset resets on an active group, verify idempotency/side-effect guards before replaying, inspect NEW-OFFSET with --dry-run, and then --execute. A is the most tempting wrong answer because beginners assume rewinding offsets touches the shared log and forces every other service to re-process.|||B đúng: Kafka lưu committed offset tách biệt cho từng consumer group trong __consumer_offsets, nên tua offset của billing-group hoàn toàn không đụng tới email-group (và trong cửa sổ retention 7 ngày, lịch sử 2 ngày vẫn còn nguyên). Bạn bắt buộc phải dừng billing-group trước vì Kafka từ chối reset offset khi nhóm còn consumer đang hoạt động, kiểm tra tính idempotent/chặn tác dụng phụ trước khi chạy lại, xem trước cột NEW-OFFSET bằng --dry-run rồi mới --execute. A là phương án sai dễ chọn nhất vì người mới hay tưởng tua offset là tua cả cuốn sổ chung khiến mọi dịch vụ khác cũng bị chạy lại."
          },
          {
            "question": "You start single-node Apache Kafka 4.4.0 (KRaft) in Docker Compose with ports: [\"127.0.0.1:9092:9092\"] and set KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:9092. The kafka-ui container inside Docker connects fine, but your Node.js app on your laptop targeting localhost:9092 connects briefly and immediately fails with ENOTFOUND kafka. Why did it fail, and how do you fix it?|||Bạn dựng Apache Kafka 4.4.0 (KRaft) một node trong Docker Compose với ports: [\"127.0.0.1:9092:9092\"] và đặt KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:9092. Container kafka-ui bên trong Docker kết nối ngon lành, nhưng app Node.js chạy trên laptop trỏ tới localhost:9092 chỉ chạm được một nhịp rồi báo lỗi ENOTFOUND kafka. Vì sao lỗi xảy ra, và sửa thế nào?",
            "options": [
              "Step 1 fetches metadata from localhost:9092, then Step 2 reconnects to KAFKA_ADVERTISED_LISTENERS (kafka:9092), failing on the host; split PLAINTEXT_HOST://localhost:9092 and PLAINTEXT_INTERNAL://kafka:29092|||Bước 1 lấy metadata ở localhost:9092, Bước 2 nối lại vào KAFKA_ADVERTISED_LISTENERS (kafka:9092) nên gãy trên Host; tách PLAINTEXT_HOST://localhost:9092 và PLAINTEXT_INTERNAL://kafka:29092",
              "Kafka 4.4.0 still relies on a ZooKeeper container to translate the Docker hostname kafka into 127.0.0.1; adding a ZooKeeper service to docker-compose.yml resolves ENOTFOUND kafka|||Kafka 4.4.0 vẫn phụ thuộc một container ZooKeeper để dịch tên máy chủ Docker kafka sang 127.0.0.1; thêm dịch vụ ZooKeeper vào docker-compose.yml sẽ xử lý triệt để ENOTFOUND kafka",
              "Replace KAFKA_ADVERTISED_LISTENERS with only PLAINTEXT://localhost:9092 so both your laptop Node.js app and the kafka-ui container inside Docker connect smoothly through localhost:9092|||Đổi KAFKA_ADVERTISED_LISTENERS thành duy nhất PLAINTEXT://localhost:9092 để cả app Node.js trên laptop lẫn container kafka-ui bên trong Docker đều nối mượt qua localhost:9092",
              "Change the port mapping from 127.0.0.1:9092:9092 to 0.0.0.0:9092:9092 so the broker automatically advertises localhost to external clients and bypasses hostname lookup errors|||Đổi ánh xạ cổng từ 127.0.0.1:9092:9092 thành 0.0.0.0:9092:9092 để broker tự động quảng bá localhost cho client bên ngoài và bỏ qua lỗi phân giải tên máy chủ"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: every Kafka client performs a 2-step handshake — bootstrap to fetch metadata, then reconnect to the broker's advertised listener address. When only kafka:9092 is advertised, host apps pass Step 1 and fail Step 2 with ENOTFOUND kafka. Separating PLAINTEXT_HOST://localhost:9092 and PLAINTEXT_INTERNAL://kafka:29092 lets both host and container clients succeed. C is the most tempting trap: advertising ONLY localhost:9092 fixes the laptop app but immediately breaks kafka-ui inside Docker with ECONNREFUSED, because localhost inside kafka-ui points to kafka-ui itself, not the Kafka container.|||A đúng: mọi Kafka client đều bắt tay 2 bước — nối tới bootstrap để lấy metadata, rồi kết nối lại tới đúng địa chỉ mà broker quảng bá trong KAFKA_ADVERTISED_LISTENERS. Khi chỉ quảng bá kafka:9092, app trên laptop vượt qua Bước 1 nhưng gãy ngay Bước 2 vì ENOTFOUND kafka. Tách riêng PLAINTEXT_HOST://localhost:9092 và PLAINTEXT_INTERNAL://kafka:29092 giúp cả máy Host lẫn container chạy đúng. C là cái bẫy hấp dẫn nhất: nếu đổi sang chỉ quảng bá localhost:9092 thì laptop chạy được nhưng kafka-ui bên trong Docker lập tức gãy ECONNREFUSED vì localhost trong container kafka-ui trỏ về chính nó chứ không phải container Kafka."
          },
          {
            "question": "Topic labflow.equipment.events has 3 partitions and 3 workers in inventory-group. The producer sends CHECKED_OUT followed by RETURNED for device SCOPE-07, using a random UUID (eventId) as the message key. Under load, workers sometimes process RETURNED before CHECKED_OUT, corrupting the device state. How do you guarantee strict ordering per device while keeping 3-partition parallelism?|||Topic labflow.equipment.events có 3 partition và 3 worker thuộc inventory-group. Producer gửi sự kiện CHECKED_OUT rồi RETURNED cho thiết bị SCOPE-07, nhưng lại dùng một UUID ngẫu nhiên (eventId) làm message key. Khi có tải, các worker đôi lúc xử lý RETURNED trước cả CHECKED_OUT làm sai trạng thái thiết bị. Làm sao đảm bảo đúng thứ tự theo từng thiết bị mà vẫn giữ được xử lý song song trên cả 3 partition?",
            "options": [
              "Scale inventory-group down to 1 worker while keeping the random eventId key, because a single Kafka consumer automatically sorts records across all 3 partitions by event timestamp|||Giảm inventory-group xuống còn 1 worker nhưng giữ nguyên key là eventId ngẫu nhiên, vì một Kafka consumer duy nhất sẽ tự sắp xếp bản ghi trên cả 3 partition theo mốc thời gian",
              "Keep the random eventId key and increase num.partitions from 3 to 9 so CHECKED_OUT and RETURNED have extra partition slots and avoid racing against each other|||Giữ nguyên key là eventId ngẫu nhiên và tăng num.partitions từ 3 lên 9 để CHECKED_OUT và RETURNED có thêm partition trống và tránh chạy đua sai thứ tự với nhau",
              "Keep the random eventId key and turn on enable.idempotence=true on the producer, because producer idempotence enforces strict global ordering across every partition of a topic|||Giữ nguyên key là eventId ngẫu nhiên và bật enable.idempotence=true trên producer, vì producer idempotent đảm bảo thứ tự toàn cục nghiêm ngặt xuyên qua mọi partition của topic",
              "Use equipmentId (SCOPE-07) as the message key and keep partition count fixed — Kafka keeps strict order only within one partition, so same-device events share a partition while devices stay parallel|||Đặt equipmentId (SCOPE-07) làm message key và giữ cố định số partition — Kafka chỉ giữ thứ tự nghiêm ngặt trong một partition, nên cùng thiết bị vào chung một partition mà vẫn song song"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Kafka guarantees strict append and read order only within a single partition, never globally across partitions. Using a random eventId spreads SCOPE-07's CHECKED_OUT and RETURNED onto different partitions processed concurrently by different workers. Switching the key to equipmentId (while partition count stays unchanged) hashes all events for SCOPE-07 into the same partition, preserving strict order per device while other devices still spread across the 3 partitions. A is a tempting misconception: even one consumer reading 3 partitions pulls batches per partition and does NOT globally time-sort across partitions.|||D đúng: Kafka chỉ đảm bảo thứ tự ghi và đọc nghiêm ngặt bên trong một partition, không có thứ tự toàn cục giữa các partition. Dùng eventId ngẫu nhiên làm CHECKED_OUT và RETURNED của cùng thiết bị SCOPE-07 văng sang hai partition khác nhau do hai worker xử lý song song. Đổi key sang equipmentId (với số partition không đổi) khiến mọi sự kiện của SCOPE-07 luôn băm vào cùng một partition nên giữ đúng thứ tự, trong khi các thiết bị khác vẫn chia đều sang 3 partition để chạy song song. A là hiểu nhầm hay gặp: kể cả chỉ có 1 consumer đọc 3 partition, nó vẫn kéo từng lô theo từng partition chứ KHÔNG tự sắp xếp toàn cục theo timestamp."
          }
        ]
      },
    },
  ],
};
