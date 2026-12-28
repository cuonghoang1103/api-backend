/**
 * kafka — Chapter 6 — Kafka with Spring Boot and Node.js / Chương 6 — Kafka với Spring Boot và Node.js
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kafka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 6 — Kafka with Spring Boot and Node.js|||Chương 6 — Kafka với Spring Boot và Node.js",
  description: "Nối Kafka vào ứng dụng thật.",
  lessons: [
    {
      title: "6.1 — Spring for Apache Kafka|||6.1 — Spring for Apache Kafka",
      slug: "kafka-6-1-spring-kafka",
      type: "LESSON",
      isFreePreview: true,
      description: "Kết nối Apache Kafka 4.x vào ứng dụng Spring Boot với KafkaTemplate (CompletableFuture), @KafkaListener (ConcurrentMessageListenerContainer, concurrency, AckMode) và cấu hình application.yml chuẩn production kèm chống bẫy JsonDeserializer / __TypeId__.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.1 · Kafka with Spring Boot and Node.js</span>
<h2>Spring for Apache Kafka turns raw producer and consumer loops into managed beans — if you wire KafkaTemplate, @KafkaListener, concurrency, and YAML carefully</h2>
<p class="lead">Across Chapters 2 through 5, you worked directly with low-level Kafka concepts — producer pipelines, consumer poll loops, offset commits, delivery semantics, and topic design. In real Java/Spring Boot backends, teams rarely hand-code raw <code>while (true) { consumer.poll(...) }</code> threads or manually manage producer lifecycles. Instead, they use <strong>Spring for Apache Kafka (<code>spring-kafka</code>)</strong>. In this lesson you will open the hood of <code>KafkaTemplate</code>, dissect how <code>@KafkaListener</code> spawns <code>ConcurrentMessageListenerContainer</code> threads and commits offsets via <code>AckMode</code>, master <code>application.yml</code> (<code>spring.kafka.*</code>) along with the <code>JsonDeserializer</code> / <code>__TypeId__</code> security trap, run three real simulations in Java 21 and Node.js, and wire the Spring Boot half of our <strong>LabFlow</strong> course project.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/spring-boot/learn?lessonSlug=sb-14-3-application-event">Spring Boot 14.3 — Application events and @TransactionalEventListener</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 — Message queues with RabbitMQ</a>: you already know how in-JVM <code>@EventListener</code> / <code>@TransactionalEventListener</code> behave around database commits, and how Spring AMQP wires RabbitMQ exchanges, queues, prefetch, and JSON message converters. We will <strong>not</strong> repeat in-process Spring events or RabbitMQ exchanges here — instead, this lesson goes straight into <strong>Spring for Apache Kafka</strong>: <code>KafkaTemplate</code> with <code>CompletableFuture&lt;SendResult&gt;</code>, <code>@KafkaListener</code> + <code>ConcurrentMessageListenerContainer</code> + <code>concurrency</code>, <code>AckMode</code>, and production <code>spring.kafka.*</code> YAML configuration.</p></div>

<h3>1. Inside Spring for Apache Kafka: why Spring wraps <code>kafka-clients</code> differently from RabbitMQ</h3>
<p>Think of the raw Java <code>KafkaProducer</code> and <code>KafkaConsumer</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Lesson 2.1</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Lesson 3.1</a> like driving a cargo truck yourself: you start the engine, run the polling loop, handle thread shutdowns, and serialize every crate by hand. <strong>Spring for Apache Kafka</strong> acts like an automated fleet dispatch center sitting on top of the official Apache <code>kafka-clients</code> library:</p>
<ul>
  <li><strong><code>KafkaAutoConfiguration</code></strong> (part of Spring Boot auto-configuration — see <a href="/courses/spring-boot/learn?lessonSlug=sb-3-6-auto-configuration">Spring Boot 3.6</a>) reads your <code>spring.kafka.*</code> YAML properties into <code>KafkaProperties</code> and automatically registers four foundational beans: <code>ProducerFactory</code>, <code>KafkaTemplate</code>, <code>ConsumerFactory</code>, and <code>ConcurrentKafkaListenerContainerFactory</code>.</li>
  <li><strong><code>KafkaTemplate&lt;K, V&gt;</code></strong> is the shipping desk: it wraps a shared, thread-safe <code>KafkaProducer</code> instance from <code>DefaultKafkaProducerFactory</code> and returns a modern Java <code>CompletableFuture&lt;SendResult&lt;K, V&gt;&gt;</code>.</li>
  <li><strong><code>@KafkaListener</code> + <code>ConcurrentMessageListenerContainer</code></strong> is the managed driver pool: you write a single plain Java method to handle one event (or one batch), and Spring spins up <code>concurrency</code> dedicated consumer threads, runs each thread's <code>poll()</code> loop, commits offsets according to your chosen <code>AckMode</code>, invokes error handlers on failure (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>), and shuts down cleanly on <code>SIGTERM</code>.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Your Spring Boot App</span><span class="lz-v"><code>BookingEventPublisher</code> calls <code>kafkaTemplate.send(...)</code>; <code>NotificationKafkaConsumer</code> annotates methods with <code>@KafkaListener</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Spring Kafka Layer</span><span class="lz-v"><code>KafkaTemplate</code>, <code>ConcurrentMessageListenerContainer</code>, <code>AckMode</code>, <code>JsonSerializer</code> / <code>ErrorHandlingDeserializer</code>, and <code>KafkaAdmin</code> (auto-creates declared <code>NewTopic</code> beans).</span></div>
  <div class="lz-layer"><span class="lz-k">Spring Boot Auto-Config</span><span class="lz-v"><code>KafkaAutoConfiguration</code> + <code>KafkaProperties</code> bind <code>application.yml</code> (<code>spring.kafka.*</code>) into <code>ProducerFactory</code> and <code>ConsumerFactory</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Apache kafka-clients</span><span class="lz-v">The real underlying <code>KafkaProducer</code> (singleton, thread-safe) and <code>KafkaConsumer</code> (1 dedicated instance per listener thread, NOT thread-safe).</span></div>
  <div class="lz-layer"><span class="lz-k">Kafka 4.x Broker Cluster</span><span class="lz-v">KRaft cluster storing partitioned append-only logs (<code>labflow.bookings</code>, 6 partitions, <code>RF=3</code>) and <code>__consumer_offsets</code>.</span></div>
</div>

<p><strong>Crucial architectural difference from RabbitMQ and in-JVM events:</strong> In <a href="/courses/spring-boot/learn?lessonSlug=sb-14-3-application-event">Spring Boot 14.3</a>, <code>@EventListener</code> lives strictly inside one JVM's RAM — if the container restarts, buffered events vanish. In <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5</a>, RabbitMQ pushes messages to consumers and tracks acknowledgments per individual delivery tag. Apache Kafka is <strong>pull-based</strong> and <strong>partition-ordered</strong>: because <code>KafkaConsumer</code> is strictly <em>not thread-safe</em>, Spring cannot share one consumer across a thread pool. Instead, setting <code>concurrency = "3"</code> creates <strong>three separate <code>KafkaConsumer</code> instances</strong>, each owned by its own dedicated thread inside the same Consumer Group!</p>

<h3>2. <code>KafkaTemplate&lt;K, V&gt;</code>: asynchronous sends, <code>CompletableFuture&lt;SendResult&gt;</code>, headers, and two classic traps</h3>
<p>Because <code>KafkaProducer</code> is designed to be thread-safe and batches records in RAM (<a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Lesson 2.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>), Spring's <code>DefaultKafkaProducerFactory</code> creates <strong>one singleton producer</strong> by default (when transactions are not enabled) and shares it across all HTTP request threads. Never instantiate a new <code>KafkaProducer</code> or <code>KafkaTemplate</code> per request — doing so leaks TCP sockets, metadata threads, and <code>buffer.memory</code>.</p>

<p>In <strong>Spring for Apache Kafka 3.x and later</strong> (Spring Boot 3/4), every <code>kafkaTemplate.send(...)</code> overload returns a standard JDK <strong><code>CompletableFuture&lt;SendResult&lt;K, V&gt;&gt;</code></strong> (Spring Kafka 3.0 switched the return type from the older <code>ListenableFuture</code> to <code>CompletableFuture</code>; Spring Framework 6.0 deprecated <code>ListenableFuture</code> and Spring Framework 7.0 removed it — a classic trap when copying outdated blog tutorials!). See <a href="/courses/spring-boot/learn?lessonSlug=sb-2-3-thread-executor">Spring Boot 2.3</a> if you want a refresher on <code>CompletableFuture</code>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Build record + headers</span><span class="lz-d">Pass <code>(topic, key, payload)</code> or a <code>ProducerRecord</code> carrying metadata headers (<code>x-event-type</code>, <code>x-correlation-id</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Lesson 5.1</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Serialize &amp; buffer</span><span class="lz-d"><code>KafkaTemplate</code> delegates to the shared <code>KafkaProducer</code>: serializer converts key/value to bytes and appends to the per-partition RAM batch.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Async broker ACK</span><span class="lz-d">The background <code>kafka-producer-network-thread</code> ships the batch (with <code>acks=all</code> &amp; <code>enable.idempotence=true</code> by default in Kafka 4.x) and receives <code>RecordMetadata</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Complete future</span><span class="lz-d">Spring resolves <code>CompletableFuture&lt;SendResult&gt;</code> on the sender thread: inspect <code>result.getRecordMetadata()</code> (partition, offset) or handle <code>ex</code> explicitly.</span></div>
</div>

<p>Two production bugs hit almost every team during their first week with <code>KafkaTemplate</code>:</p>
<ol>
  <li><strong>Trap A — Fire-and-Forget:</strong> Calling <code>kafkaTemplate.send("labflow.bookings", key, event);</code> and ignoring the returned <code>CompletableFuture</code>. Note that real Spring <code>KafkaTemplate</code> attaches a default <strong><code>LoggingProducerListener</code></strong>, so broker send failures (such as <code>NotEnoughReplicasException</code> when ISR drops below <code>min.insync.replicas</code>) <em>are</em> still logged at <code>ERROR</code> level — they are not completely unlogged. The real danger is that <strong>your business code has no idea the send failed</strong>: it cannot retry, trigger a compensating action or outbox fallback, increment business failure metrics, or report the failure to the user unless you attach <code>.whenComplete(...)</code> / <code>.handle(...)</code> (or wait with a bounded timeout <code>.get(5, TimeUnit.SECONDS)</code> when synchronous confirmation is required).</li>
  <li><strong>Trap B — Dual-Write inside <code>@Transactional</code> (Phantom Events):</strong> Calling <code>kafkaTemplate.send(...)</code> directly inside a PostgreSQL <code>@Transactional</code> method. Kafka is a separate distributed system that does <em>not</em> participate in PostgreSQL's transaction rollback. If a database constraint fails one millisecond later and PostgreSQL rolls back the booking row, the <code>BOOKING_CREATED</code> event is <strong>already committed on Kafka</strong> — downstream services email the student for a booking that does not exist! For critical business state, write the event into a PostgreSQL outbox table in the <em>same</em> database transaction (<a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3 — Outbox with CDC</a>).</li>
</ol>

<h4>Demo 1 (real runnable Java 21 simulation): <code>KafkaTemplate</code>, <code>CompletableFuture&lt;SendResult&gt;</code>, Fire-and-Forget loss, and Dual-Write Phantom Events</h4>
<p>Run this standalone Java 21 simulation (zero external JARs required — uses JDK 21's real <code>CompletableFuture</code> and single-file launcher) to watch all three behaviors side by side with exact counts:</p>

<pre><code class="language-bash">java chay/kafka-6-1-spring-kafka/01-mo-phong-kafka-template.java</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/kafka-6-1-spring-kafka/01-mo-phong-kafka-template.java</span>
CompletableFuture&lt;Void&gt; cf = kafkaTemplate
        .send("labflow.bookings", ev.bookingId(), ev, headers)
        .handle((result, ex) -&gt; {
            if (ex != null) {
                errA.incrementAndGet();
                Throwable cause = ex.getCause() != null ? ex.getCause() : ex;
                System.out.printf("  [ERR] key=%s -&gt; %s%n", ev.bookingId(), cause.getMessage());
            } else {
                okA.incrementAndGet();
                RecordMetadata m = result.recordMetadata();
                System.out.printf("  [ACK] key=%s | partition=%d | offset=%d | headers=%s | thread=%s%n",
                        ev.bookingId(), m.partition(), m.offset(), headers, Thread.currentThread().getName());
            }
            return null;
        });</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (Mac OS X aarch64, Java 21.0.9) — mô phỏng Spring KafkaTemplate &amp; CompletableFuture&lt;SendResult&gt;.

=== PHẦN A: KafkaTemplate.send() bất đồng bộ + whenComplete + Headers ===
  [ACK] key=BK-601 | partition=1 | offset=0 | headers={x-correlation-id=req-evt-101, x-event-type=BOOKING_CREATED} | thread=kafka-producer-network-thread
  [ACK] key=BK-602 | partition=2 | offset=0 | headers={x-correlation-id=req-evt-102, x-event-type=BOOKING_CREATED} | thread=kafka-producer-network-thread
  [ACK] key=BK-601 | partition=1 | offset=1 | headers={x-correlation-id=req-evt-103, x-event-type=BOOKING_CONFIRMED} | thread=kafka-producer-network-thread
  Tổng kết Phần A: ackOk=3 | loggedErr=0 | producerInstancesCreated=1 (tái sử dụng 1 producer)

=== PHẦN B: BẪY FIRE-AND-FORGET (bỏ qua CompletableFuture, broker từ chối key=BK-604) ===
  Mã nghiệp vụ tưởng gửi: 3/3 | Lỗi mã nghiệp vụ bắt được: 0 (mô phỏng không gắn LoggingProducerListener)
  Broker thực tế đã lưu : 2/3 | Thất lạc khỏi luồng nghiệp vụ (unhandledLost): 1

=== PHẦN C: BẪY DUAL-WRITE TRONG @Transactional (SIMULATE_DB_ROLLBACK=true) ===
  [DB ROLLBACK - cách sai] DBConstraintViolation: phòng LAB-A301 vừa có người khác đặt trước
  Cách sai (send() trong @Transactional): dbRows=0 | kafkaEvents=1 | SỰ KIỆN MA (phantomEvents)=1
  [DB ROLLBACK - Outbox]   DBConstraintViolation: phòng LAB-A301 vừa có người khác đặt trước
  Cách chuẩn (Transactional Outbox)     : dbRows=0 | outboxRows=0 | kafkaEvents=0 | SỰ KIỆN MA=0
  Tổng số producer đã tạo trong cả 3 phần: 1 (Singleton trong DefaultKafkaProducerFactory)</div>

<p>Read those numbers (measured on the authoring machine: macOS arm64, Java 21.0.9 — deterministic counts on any machine; note that our simulation's partition hash does not necessarily match Java <code>kafka-clients</code>'s <code>murmur2</code>, only the core invariant that identical keys like <code>BK-601</code> always land on the same partition):</p>
<ul>
  <li><strong>Part A:</strong> All 3 events completed on <code>kafka-producer-network-thread</code>, both <code>BK-601</code> events landed sequentially on the same partition (<code>offset=0</code> then <code>offset=1</code>), and <code>producerInstancesCreated=1</code> across the entire run.</li>
  <li><strong>Part B:</strong> Dropping the <code>CompletableFuture</code> left <code>businessHandledErrors=0</code> while <code>unhandledLost=1</code>. (Note: our minimal simulation intentionally does <em>not</em> attach Spring's default <code>LoggingProducerListener</code>; in real Spring Kafka, that listener still writes an <code>ERROR</code> log line, yet your business workflow remains completely blind to the failure — it cannot retry, compensate, or inform the user!)</li>
  <li><strong>Part C:</strong> Calling <code>kafkaTemplate.send()</code> inside <code>@Transactional</code> before rollback left <code>dbRows=0</code> but <code>kafkaEvents=1</code> (<code>phantomEvents=1</code>). Switching to the Outbox table rolled back both rows atomically (<code>dbRows=0 | outboxRows=0 | kafkaEvents=0 | phantomEvents=0</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>kafkaTemplate.send(...).get()</code> without a timeout on a Spring MVC HTTP controller thread (or doing heavy I/O inside <code>whenComplete</code>).</strong> First, remember from <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Lesson 2.1</a> that <code>max.block.ms</code> defaults to <code>60000 ms</code> and <code>delivery.timeout.ms</code> defaults to <code>120000 ms</code> in Kafka 4.x. Calling unbounded <code>.get()</code> during a broker outage hangs your Tomcat thread pool and crosses Cloudflare's ~100–125 s <code>524</code> cliff! Always pass an explicit timeout (e.g., <code>.get(5, TimeUnit.SECONDS)</code>) if you must wait synchronously, or publish asynchronously via Outbox. Second, never run slow SQL queries or HTTP calls inside <code>whenComplete((res, ex) -&gt; ...)</code> because that callback executes on Kafka's single background <code>kafka-producer-network-thread</code> — blocking it stalls <em>every</em> other producer send in the entire JVM!</p></div>

<h3>3. <code>@KafkaListener</code>, <code>ConcurrentMessageListenerContainer</code>, <code>concurrency</code>, and <code>AckMode</code></h3>
<p>On the consumer side, <code>@KafkaListener</code> hides hundreds of lines of boilerplate — and understanding its exact threading and offset-commit model prevents two of the most common production bugs: wasted idle threads and accidental duplicate/lost events.</p>

<h4>How <code>concurrency</code> maps to partitions</h4>
<p>When Spring Boot boots a bean containing <code>@KafkaListener(topics = "labflow.bookings", groupId = "labflow-notification-group", concurrency = "3")</code>, the <code>ConcurrentKafkaListenerContainerFactory</code> builds one parent <code>ConcurrentMessageListenerContainer</code> containing <strong>3 child <code>KafkaMessageListenerContainer</code> instances</strong>. Each child owns 1 dedicated thread and 1 dedicated <code>KafkaConsumer</code> joining <code>labflow-notification-group</code>.</p>
<p>Now apply the Consumer Group rule from <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>: <strong>each partition can be assigned to at most ONE consumer thread in a group.</strong> Therefore, across your entire deployment:</p>
<ul>
  <li><strong>Total active consumer threads in a group = <code>min(instances &times; concurrency, partitions)</code>.</strong></li>
  <li>For <code>labflow.bookings</code> (<code>P = 6</code> partitions): running <code>2</code> Kubernetes pods with <code>concurrency = 3</code> gives <code>2 &times; 3 = 6</code> threads — every thread holds exactly 1 partition (peak parallelism, 0 idle threads).</li>
  <li>If an engineer cranks <code>concurrency = 6</code> on those <code>2</code> pods (<code>12</code> threads total), <strong>6 threads sit completely idle</strong> doing zero work while still burning JVM stack memory, broker TCP connections, and coordinator overhead during rebalances (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>).</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>1 pod &times; concurrency=1</code> (1 thread for 6 partitions)</div><div class="lz-nsub">One thread drains all 6 partitions sequentially — severe throughput bottleneck when traffic spikes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>2 pods &times; concurrency=3</code> (6 threads for 6 partitions)</div><div class="lz-nsub">Balanced sweet spot: each thread owns 1 partition, 0 idle threads, full 6&times; parallelism while preserving per-key order inside every partition.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>2 pods &times; concurrency=6</code> (12 threads for 6 partitions)</div><div class="lz-nsub">6 threads active + <strong>6 threads permanently idle</strong>. Zero speedup beyond <code>P = 6</code> unless you create a higher-partition topic!</div></div></div>
</div>

<h4>How Spring Kafka commits offsets: <code>AckMode</code> (not <code>enable.auto.commit</code>!)</h4>
<p>In raw Java <code>kafka-clients</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a>), <code>enable.auto.commit</code> defaults to <code>true</code>: the Java client commits the previous batch's offsets inside the next <code>poll()</code> (or <code>close()</code>) once <code>auto.commit.interval.ms</code> (default 5 seconds) has elapsed. In a single-threaded synchronous loop, crashing mid-batch mostly causes <strong>duplicate processing</strong>; <strong>data loss</strong> occurs when a consumer hands records off to another thread for async work and immediately calls <code>poll()</code> again before that work completes. <strong>Spring for Apache Kafka deliberately overrides <code>enable.auto.commit=false</code></strong> (since Spring Kafka 2.3) so the listener container itself controls <em>when</em> offsets are committed via <strong><code>ContainerProperties.AckMode</code></strong>:</p>

<table>
  <thead>
    <tr>
      <th><code>spring.kafka.listener.ack-mode</code></th>
      <th>When container commits offset</th>
      <th>Behavior on crash mid-batch</th>
      <th>When to use</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>batch</code> (Spring Kafka default)</td>
      <td>After <strong>all</strong> records returned by one <code>poll()</code> finish processing.</td>
      <td>No data loss, but every already-processed record in that batch is re-delivered (at-least-once).</td>
      <td>High-throughput idempotent consumers where fast batch processing matters most.</td>
    </tr>
    <tr>
      <td><code>record</code></td>
      <td>Immediately after <strong>each</strong> listener invocation returns.</td>
      <td>At most 1 in-flight record re-delivered; higher commit RPC traffic to broker.</td>
      <td>Slower per-record side effects where re-processing 499 records would be costly.</td>
    </tr>
    <tr>
      <td><code>manual</code></td>
      <td>Listener calls <code>ack.acknowledge()</code>; container queues commits and flushes them at the end of the <code>poll()</code> batch.</td>
      <td>Explicit control in code without per-record broker RPC overhead.</td>
      <td>Batch or conditional acknowledgment logic where you still want grouped commits.</td>
    </tr>
    <tr>
      <td><code>manual_immediate</code></td>
      <td>Listener calls <code>ack.acknowledge()</code> and container commits <strong>immediately</strong> on the consumer thread.</td>
      <td>Commits only after your exact DB write / idempotency guard finishes (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</td>
      <td>Financial, booking, or compliance consumers needing strict commit-after-side-effect discipline.</td>
    </tr>
    <tr>
      <td><code>time</code> / <code>count</code> / <code>count_time</code></td>
      <td>Commits when elapsed <code>ackTime</code> or processed <code>ackCount</code> threshold is reached.</td>
      <td>Bounded duplicate window tuned between <code>batch</code> and <code>record</code>.</td>
      <td>Streaming ingestion tuning where batch size varies widely.</td>
    </tr>
  </tbody>
</table>

<h4>Demo 2 (real runnable Node.js simulation): <code>concurrency</code> vs partitions &amp; <code>AckMode</code> crash/restart behavior</h4>
<p>Run Demo 2 on your machine to measure both the <code>instances &times; concurrency</code> ceiling and five <code>AckMode</code> scenarios on a 10-record poll batch (<code>offset 0..9</code>): the <strong>first four</strong> scenarios crash at <code>offset=6</code>, whereas <strong>Trap 2</strong> processes the entire batch without crashing and then restarts:</p>

<pre><code class="language-bash">node chay/kafka-6-1-spring-kafka/02-mo-phong-listener-container-concurrency-ackmode.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-6-1-spring-kafka/02-mo-phong-listener-container-concurrency-ackmode.mjs</span>
if (mode === 'MANUAL_FORGOT_ACK') {
  if (rec.status === 'SKIPPED') {
    <span class="tok-comment">// BUG: returning early without calling ack.acknowledge()!</span>
    continue;
  }
  dbProcessedOffsets.push(rec.offset);
  <span class="tok-comment">// Kafka commits a single offset position (offset + 1), not per-record acks:</span>
  <span class="tok-comment">// acking offset 3 sets committedOffset=4 (covering offset 2), but trailing 8,9 stay uncommitted at 8!</span>
  committedOffset = rec.offset + 1;
  continue;
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node v22.23.3) — mô phỏng ConcurrentMessageListenerContainer (concurrency &amp; AckMode).

=== PHẦN A: QUY TẮC instances x concurrency vs PARTITIONS (P=6, 24 sự kiện, 10 ms/tin) ===
Kịch bản                              | Tổng luồng | Hoạt động | Rảnh (idle) | Tin/luồng bận nhất | Thời gian mô phỏng
--------------------------------------+------------+-----------+-------------+--------------------+-------------------
1 pod x concurrency=1 (cổ chai)       |          1 |         1 |           0 |                 24 |            240 ms
2 pod x concurrency=3 (vừa khít P=6)  |          6 |         6 |           0 |                  4 |             40 ms
2 pod x concurrency=6 (thừa luồng)    |         12 |         6 |           6 |                  4 |             40 ms

=== PHẦN B: SO SÁNH AckMode (LÔ 10 BẢN GHI: OFFSET 0..9 — 4 CHẾ ĐỘ ĐẦU SẬP Ở OFFSET=6; BẪY 2 CHẠY HẾT LÔ KHÔNG SẬP) ===
Chế độ AckMode                                       | Offset đã commit | Đọc lại | Xử lý trùng | Mất bản ghi
-----------------------------------------------------+------------------+---------+-------------+------------
AckMode.BATCH (mặc định Spring Kafka)                |                0 |      10 |           6 |           0
AckMode.RECORD (commit từng bản ghi)                 |                6 |       4 |           0 |           0
AckMode.MANUAL_IMMEDIATE (ack SAU DB)                |                6 |       4 |           0 |           0
BẪY 1: MANUAL_IMMEDIATE ack TRƯỚC DB                 |                7 |       3 |           0 |           1
BẪY 2: Quên ack SKIPPED 2,8..9 (hết lô, không sập)   |                8 |       2 |           0 |           0</div>

<p>Inspect both tables (measured on the authoring machine: macOS arm64, Node v22.23.3 — deterministic counts):</p>
<ul>
  <li><strong>Part A:</strong> Moving from <code>1 pod &times; concurrency=1</code> to <code>2 pods &times; concurrency=3</code> cut simulated processing time <strong>6&times;</strong> (<code>240 ms &rarr; 40 ms</code>). Doubling to <code>2 pods &times; concurrency=6</code> (<code>12</code> threads) produced <strong>0 ms additional speedup</strong> (<code>40 ms</code>) and left <strong>6 threads idle</strong>.</li>
  <li><strong>Part B:</strong> Across the 10-record batch (<code>offset 0..9</code>), only the <strong>first four scenarios</strong> crash at <code>offset=6</code>; <strong>Trap 2</strong> does <em>not</em> crash at <code>offset=6</code> — it runs through the entire batch and then restarts:
    <ul>
      <li><code>AckMode.BATCH</code> stayed at <code>committedOffset=0</code>, re-processing <strong>6</strong> already-saved records on restart (zero loss, safe only when your consumer is idempotent — <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>!).</li>
      <li><code>AckMode.RECORD</code> and <code>AckMode.MANUAL_IMMEDIATE</code> (ack <em>after</em> DB) committed <code>offset=6</code>, causing <strong>0 duplicates</strong> and <strong>0 lost records</strong>.</li>
      <li><strong>Trap 1 (ack BEFORE DB):</strong> Committed <code>offset=7</code> before crashing — permanently <strong>losing 1 record</strong> (<code>offset=6</code>)!</li>
      <li><strong>Trap 2 (forgetting <code>ack.acknowledge()</code> on an early <code>return</code> branch — no crash at <code>offset=6</code>; finishes batch <code>0..9</code> then restarts):</strong> Look closely at how Kafka actually commits offsets — Kafka stores a <strong>single offset position</strong> per partition (<code>offset + 1</code>), not a per-record bitmap! Because this scenario finishes the entire batch without crashing, when <code>offset=2</code> was <code>SKIPPED</code> without ack, the subsequent ack at <code>offset=3</code> committed <code>4</code> and implicitly covered <code>offset=2</code>; acking <code>offset=7</code> advanced the commit to <code>8</code>. However, because <code>offsets 8 and 9</code> sat at the <strong>tail after the last ack</strong>, forgetting <code>ack.acknowledge()</code> left <code>committedOffset=8</code> — causing <code>2</code> trailing records to replay on restart and keeping consumer lag stuck at <code>2</code> (and if every subsequent record hits that unacked branch, the committed offset never moves again!).</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Returning early in a <code>MANUAL_IMMEDIATE</code> listener without calling <code>ack.acknowledge()</code>, OR sharing one <code>groupId</code> across two unrelated <code>@KafkaListener</code> methods on the same topic.</strong> First, while Kafka's single-position commit means a later ack covers an earlier skipped offset, any unacknowledged records sitting at the <strong>tail</strong> after the last ack — or a consumer whose traffic only hits that unacked branch — leave consumer lag stuck and replay on every restart/rebalance. Always call <code>ack.acknowledge()</code> on every non-error exit path (including "event skipped / already processed"). Also note: never set <code>enable-auto-commit: true</code> with <code>MANUAL</code> / <code>MANUAL_IMMEDIATE</code> — Spring Kafka rejects the misconfiguration at startup with <code>IllegalStateException: Consumer cannot be configured for auto commit for ackMode MANUAL_IMMEDIATE</code>. Second, if <code>NotificationKafkaConsumer</code> and <code>AuditKafkaConsumer</code> both listen to <code>labflow.bookings</code> using the <em>same</em> <code>groupId</code> (for example, relying on a single global <code>spring.kafka.consumer.group-id</code> without overriding <code>groupId</code> per listener), Kafka treats them as competing workers in one group: Notification gets half the bookings and Audit gets the other half! Always set an explicit, unique <code>groupId</code> per independent business capability.</p></div>

<h3>4. YAML configuration (<code>spring.kafka.*</code>), <code>JsonDeserializer</code>, and the <code>__TypeId__</code> security trap</h3>
<p>Spring Boot binds YAML properties under <code>spring.kafka.*</code> directly to Kafka's native client configs (review Spring profiles and typed config in <a href="/courses/spring-boot/learn?lessonSlug=sb-3-7-profile-config">Spring Boot 3.7</a>). Because Spring Kafka wraps native configs, knowing the exact mapping between YAML keys and Apache Kafka 4.x settings saves hours of silent misconfiguration:</p>

<table>
  <thead>
    <tr>
      <th><code>application.yml</code> key (<code>spring.kafka.*</code>)</th>
      <th>Underlying Kafka 4.x / Spring setting</th>
      <th>Kafka 4.x / Spring default</th>
      <th>Production recommendation for LabFlow</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>bootstrap-servers</code></td>
      <td><code>bootstrap.servers</code></td>
      <td><code>localhost:9092</code> (Spring Boot default)</td>
      <td>Inject via env var <code>&#36;{KAFKA_BOOTSTRAP_SERVERS}</code> with &ge;2 broker endpoints per environment.</td>
    </tr>
    <tr>
      <td><code>producer.acks</code></td>
      <td><code>acks</code></td>
      <td><code>all</code> (Kafka 3.0+/4.x)</td>
      <td>Keep <code>all</code> + <code>enable.idempotence: true</code> + <code>compression-type: lz4</code> (or <code>zstd</code>).</td>
    </tr>
    <tr>
      <td><code>producer.properties.linger.ms</code> / <code>request.timeout.ms</code> / <code>delivery.timeout.ms</code></td>
      <td><code>linger.ms</code> / <code>request.timeout.ms</code> / <code>delivery.timeout.ms</code></td>
      <td><code>5</code> (since Kafka 4.0) / <code>30000</code> / <code>120000</code></td>
      <td>Keep <code>linger.ms: 5–20</code>; whenever overriding <code>delivery.timeout.ms</code>, ensure <code>delivery.timeout.ms &ge; linger.ms + request.timeout.ms</code> (else producer throws <code>ConfigException</code> at startup!).</td>
    </tr>
    <tr>
      <td><code>consumer.auto-offset-reset</code></td>
      <td><code>auto.offset.reset</code></td>
      <td><code>latest</code></td>
      <td>Set <code>earliest</code> for business services so new groups do not skip existing events!</td>
    </tr>
    <tr>
      <td><code>consumer.enable-auto-commit</code></td>
      <td><code>enable.auto.commit</code></td>
      <td><code>false</code> (Spring Kafka override; raw Kafka is <code>true</code>)</td>
      <td>Keep <code>false</code> so <code>spring.kafka.listener.ack-mode</code> owns commits (setting <code>true</code> with <code>manual</code>/<code>manual_immediate</code> throws <code>IllegalStateException</code> on container start!).</td>
    </tr>
    <tr>
      <td><code>consumer.max-poll-records</code></td>
      <td><code>max.poll.records</code></td>
      <td><code>500</code></td>
      <td>Lower to <code>50–100</code> if each event calls DB/SMTP so <code>batch &times; time &lt;&lt; max.poll.interval.ms (300000 ms)</code>.</td>
    </tr>
    <tr>
      <td><code>consumer.properties.isolation.level</code></td>
      <td><code>isolation.level</code></td>
      <td><code>read_uncommitted</code></td>
      <td>Set <code>read_committed</code> if producer uses Kafka transactions (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>).</td>
    </tr>
    <tr>
      <td><code>listener.concurrency</code> &amp; <code>ack-mode</code></td>
      <td><code>ConcurrentMessageListenerContainer</code></td>
      <td><code>1</code> &amp; <code>batch</code></td>
      <td>Tune <code>instances &times; concurrency &le; partitions</code>; choose <code>batch</code> or <code>manual_immediate</code> intentionally.</td>
    </tr>
  </tbody>
</table>

<h4>Two classic Spring <code>JsonDeserializer</code> disasters (and how to prevent both)</h4>
<p><strong>Version note (Spring Boot 3 vs. Spring Boot 4):</strong> The class names <code>JsonSerializer</code> and <code>JsonDeserializer</code> used in this lesson are the standard Jackson 2 classes in <strong>Spring Boot 3.x / Spring Kafka 3.x</strong>. Starting in <strong>Spring Boot 4 / Spring Kafka 4.0</strong> (which moves to Jackson 3), both classes are deprecated and replaced by <strong><code>JacksonJsonSerializer</code></strong> and <strong><code>JacksonJsonDeserializer</code></strong> (in <code>org.springframework.kafka.support.serializer</code>). The exact same <code>__TypeId__</code>, <code>trusted.packages</code>, and <code>ErrorHandlingDeserializer</code> principles apply across both versions.</p>
<p>By default, Spring Kafka's <code>JsonSerializer</code> stamps every outgoing Kafka record with a header called <strong><code>__TypeId__</code></strong> containing the sender's full Java class name (e.g., <code>vn.labflow.booking.BookingEvent</code>). That convenience breaks down immediately in real microservices:</p>
<ol>
  <li><strong>Cross-service &amp; cross-language breakage:</strong> When our <strong>Node.js (KafkaJS)</strong> service (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>) publishes clean JSON to <code>labflow.bookings</code>, it does <em>not</em> attach a Java <code>__TypeId__</code> header — and another Spring service might store its DTO in a different package. With no <code>value.default.type</code> configured, the consumer throws inside <code>poll()</code> (missing type info or <code>ClassNotFoundException</code>) and freezes its partition if unwrapped! <strong>Fix:</strong> set <code>spring.json.add.type.headers: false</code> on producers, and on consumers set <code>spring.json.use.type.headers: false</code> together with an explicit <code>spring.json.value.default.type: vn.labflow.events.BookingEvent</code>.</li>
  <li><strong>The Poison Pill Deserializer Loop &amp; <code>trusted.packages: "*"</code> hazard:</strong> If malformed JSON (or a record missing <code>__TypeId__</code> with no default type) arrives in a partition and you configure <code>JsonDeserializer</code> directly as <code>value-deserializer</code>, the exception happens <em>inside <code>poll()</code> before Spring even reaches <code>@KafkaListener</code></em> — causing an endless crash loop stuck on that exact offset! Wrapping it in <strong><code>ErrorHandlingDeserializer</code></strong> (with <code>spring.deserializer.value.delegate.class</code> pointing to <code>JsonDeserializer</code>) catches the failure cleanly and hands the bad record to Spring's <code>CommonErrorHandler</code> (default: <code>DefaultErrorHandler</code>). <strong>Crucial caveat:</strong> <code>DefaultErrorHandler</code> does <strong>not</strong> push to a Dead-Letter Topic by default — deserialization exceptions are not retried and are simply logged and skipped (losing the event) until you explicitly wire a <code>DeadLetterPublishingRecoverer</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>)! Meanwhile, lazily setting <code>spring.json.trusted.packages: "*"</code> while leaving <code>use.type.headers: true</code> lets any forged <code>__TypeId__</code> header dictate which Java class Jackson tries to instantiate!</li>
</ol>

<h4>Demo 3 (real runnable Node.js simulation): YAML misconfiguration audit + <code>JsonDeserializer</code> security &amp; Poison Pill defense</h4>
<p>Run Demo 3 to audit bad vs. production YAML settings and feed 4 records — placed on <strong>4 separate partitions (<code>p0..p3</code>)</strong> so each failure mode is measured independently (on a single partition without <code>ErrorHandlingDeserializer</code>, the Node.js record missing <code>__TypeId__</code> at <code>p1</code> would already freeze the partition at offset 1 before <code>p2</code> or <code>p3</code> could ever be polled!) — through both loose and hardened pipelines:</p>

<pre><code class="language-bash">node chay/kafka-6-1-spring-kafka/03-mo-phong-yaml-json-deserializer-bao-mat.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-6-1-spring-kafka/03-mo-phong-yaml-json-deserializer-bao-mat.mjs</span>
if (!opts.useTypeHeaders &amp;&amp; rec.headers['__TypeId__'] &amp;&amp; rec.headers['__TypeId__'] !== opts.valueDefaultType) {
  <span class="tok-comment">// use.type.headers=false: completely ignore attacker-controlled __TypeId__ header, enforce fixed DTO!</span>
  stats.forgedTypeBlocked++;
}
<span class="tok-comment">// Real Spring JsonDeserializer disables FAIL_ON_UNKNOWN_PROPERTIES and does NOT enforce required fields:</span>
<span class="tok-comment">// {"maliciousGadget":"trigger"} deserializes into BookingEvent(null, null, null) and enters @KafkaListener!</span>
const dto = { bookingId: obj.bookingId ?? null, roomCode: obj.roomCode ?? null, status: obj.status ?? null };
if (dto.bookingId &amp;&amp; dto.roomCode &amp;&amp; dto.status) stats.processedOk++;
else stats.nullFieldsToListener++;</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node v22.23.3) — mô phỏng YAML spring.kafka.* &amp; bảo mật JsonDeserializer.

=== PHẦN A: KIỂM TRA CẤU HÌNH application.yml (spring.kafka.*) ===

[application-bad.yml (mặc định dễ sai)] worstBatch=400000ms (trần=300000ms) | số cảnh báo=3
  - [CẢNH BÁO] XUNG ĐỘT KHỞI ĐỘNG: enable-auto-commit=true với ack-mode=manual_immediate =&gt; Spring Kafka từ chối khởi động container (IllegalStateException: Consumer cannot be configured for auto commit for ackMode MANUAL_IMMEDIATE)
  - [CẢNH BÁO] BỎ SÓT: auto-offset-reset=latest =&gt; nhóm mới bỏ qua 12/12 sự kiện đang nằm sẵn trong topic
  - [CẢNH BÁO] REBALANCE: max-poll-records=500 x 800ms = 400000ms &gt; max.poll.interval.ms=300000ms

[application-prod.yml (chuẩn production)] worstBatch=80000ms (trần=300000ms) | số cảnh báo=0
  OK: 0 xung đột, đọc đủ 12/12 sự kiện khi khởi động nhóm mới, an toàn dưới max.poll.interval.ms.

=== PHẦN B: 4 BẢN GHI TRÊN 4 PARTITION RIÊNG (p0..p3) QUA JsonDeserializer ===
  (Tách 4 partition để đo độc lập; nếu gộp 1 partition không ErrorHandlingDeserializer, p1 đã kẹt ngay ở offset 1)

[Cấu hình LỎNG (use.type.headers=true, không default type, trusted.packages="*", KHÔNG ErrorHandlingDeserializer)]
  - Bản ghi nghiệp vụ xử lý thành công (Spring + Node.js) : 1/2
  - Lỗi thiếu header __TypeId__ (không đọc được Node.js)  : 1
  - Header __TypeId__ giả mạo LỌT QUA (nguy hiểm)         : 1
  - Header __TypeId__ giả mạo BỊ CHẶN / BỎ QUA AN TOÀN    : 0
  - Giải mã được nhưng mọi trường null (vào listener)     : 0
  - Số vòng crash trong poll() / Partition bị kẹt         : 10 (2/4: p1(Node.js), p3(PoisonPill))
  - Chuyển sang CommonErrorHandler (DLT nếu có recoverer) : 0

[Cấu hình CHUẨN (use.type.headers=false, trusted=vn.labflow.events, ErrorHandling=true)]
  - Bản ghi nghiệp vụ xử lý thành công (Spring + Node.js) : 2/2
  - Lỗi thiếu header __TypeId__ (không đọc được Node.js)  : 0
  - Header __TypeId__ giả mạo LỌT QUA (nguy hiểm)         : 0
  - Header __TypeId__ giả mạo BỊ CHẶN / BỎ QUA AN TOÀN    : 1
  - Giải mã được nhưng mọi trường null (vào listener)     : 1
  - Số vòng crash trong poll() / Partition bị kẹt         : 0 (0/4: không có)
  - Chuyển sang CommonErrorHandler (DLT nếu có recoverer) : 1</div>

<p>Compare the two outcomes (measured on macOS arm64, Node v22.23.3): in Part A, pairing <code>enable-auto-commit=true</code> with <code>manual_immediate</code> triggers a startup-blocking <code>IllegalStateException</code> in real Spring Kafka. In Part B, with the loose setup across 4 separate partitions, <strong>two partitions stalled inside <code>poll()</code></strong> — <code>p1(Node.js)</code> missing <code>__TypeId__</code> (no default type) and <code>p3(PoisonPill)</code> malformed JSON caused <code>10</code> total crash loops (<code>2/4</code> stuck partitions) — while on <code>p2</code> the forged <code>__TypeId__</code> header slipped straight past the wildcard (<code>forgedTypeAccepted=1</code>). With the hardened production YAML, both Spring Boot and Node.js events succeeded (<code>2/2</code>), the forged header on <code>p2</code> was safely ignored so Jackson never loaded any untrusted class (<code>forgedTypeBlocked=1</code>), and <code>0/4</code> partitions stalled. <strong>Watch <code>p2</code> closely, though:</strong> with <code>use.type.headers=false</code>, Spring's real <code>JsonDeserializer</code> uses an <code>ObjectMapper</code> with <code>FAIL_ON_UNKNOWN_PROPERTIES</code> disabled and performs <em>no</em> required-field checks, so <code>{"maliciousGadget":"trigger"}</code> still deserializes into a <code>BookingEvent</code> with <strong>all fields <code>null</code></strong> (<code>nullFieldsToListener=1</code>) and goes <strong>straight into <code>@KafkaListener</code></strong>, <em>not</em> to <code>CommonErrorHandler</code>! Only <code>p3(PoisonPill)</code> (malformed JSON) fails deserialization and routes to <code>CommonErrorHandler</code> (<code>sentToErrorHandler=1</code> — ready to be forwarded to a DLT once we attach <code>DeadLetterPublishingRecoverer</code> in Lesson 6.2). To reject all-<code>null</code> or missing-field payloads cleanly, you must add explicit validation yourself — either inside the Java <code>record</code>'s compact constructor (throwing <code>IllegalArgumentException</code>, which <code>ErrorHandlingDeserializer</code> catches) or directly inside <code>@KafkaListener</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Leaving <code>spring.json.trusted.packages: "*"</code> in production YAML, forgetting <code>ErrorHandlingDeserializer</code>, assuming <code>use.type.headers: false</code> validates payload fields, OR assuming <code>DefaultErrorHandler</code> automatically sends bad records to a DLT.</strong> Copying <code>trusted.packages: "*"</code> from StackOverflow silences the startup error, but removes Spring's package allowlist completely. Always restrict <code>trusted.packages</code> to your exact event DTO package (e.g., <code>vn.labflow.events</code>), disable type headers (<code>use.type.headers: false</code> + <code>value.default.type</code>) so Node.js/Go/Python producers integrate cleanly, and wrap <code>JsonDeserializer</code> inside <code>ErrorHandlingDeserializer</code>. Keep two subtleties in mind: (1) <code>JsonDeserializer</code> disables <code>FAIL_ON_UNKNOWN_PROPERTIES</code> and never checks required fields, so a valid JSON object with unrelated keys arrives at your listener as a DTO full of <code>null</code>s unless you validate in the record's compact constructor or in the listener; and (2) <code>DefaultErrorHandler</code> only logs and skips failed records by default (deserialization errors are not even retried) — you MUST wire <code>DeadLetterPublishingRecoverer</code> in <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a> to keep bad events in a Dead-Letter Topic. For strict cross-language contracts at scale, move to Avro or Protobuf with Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>).</p></div>

<h3>5. Production Spring Boot + Spring Kafka code for LabFlow (and how it maps to Node.js)</h3>
<p><em>(The YAML and Java source files below are not executed in this lesson — they require a local Apache Kafka 4.4.0 broker set up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> plus Spring Boot/Maven dependencies; the equivalent <code>KafkaTemplate</code>, <code>ConcurrentMessageListenerContainer</code>, <code>AckMode</code>, and <code>JsonDeserializer</code> behaviors were executed in Demos 1–3 above.)</em></p>

<h4>1) Complete <code>application.yml</code> for LabFlow (Spring Boot 3.x / Spring Kafka 3.x)</h4>
<p><strong>Important version &amp; configuration notes:</strong></p>
<ul>
  <li><strong>Spring Boot 3 vs. Spring Boot 4:</strong> The YAML below targets <strong>Spring Boot 3.x / Spring Kafka 3.x</strong> using <code>JsonSerializer</code> / <code>JsonDeserializer</code>. On <strong>Spring Boot 4 / Spring Kafka 4.0</strong>, those two classes are deprecated — replace them with <code>org.springframework.kafka.support.serializer.JacksonJsonSerializer</code> and <code>org.springframework.kafka.support.serializer.JacksonJsonDeserializer</code>.</li>
  <li><strong>Timeout constraint:</strong> Kafka enforces <code>delivery.timeout.ms &ge; linger.ms + request.timeout.ms</code> (where <code>request.timeout.ms</code> defaults to <code>30000 ms</code>). Setting <code>linger.ms: 10</code> with <code>delivery.timeout.ms: 30000</code> alone throws <code>ConfigException</code> and prevents the producer from starting! Below we set <code>request.timeout.ms: 15000</code> and <code>delivery.timeout.ms: 35000</code> so <code>35000 &ge; 10 + 15000</code> with comfortable retry headroom.</li>
  <li><strong>Running locally in <code>dev</code>/<code>test</code>:</strong> Spring Boot's own default for <code>spring.kafka.admin.auto-create</code> is <code>true</code>, but the YAML below deliberately sets it to <code>false</code> unless you say otherwise, for production safety. So activating profile <code>dev</code> or <code>test</code> alone will <em>not</em> auto-create <code>labflow.bookings</code> from the <code>NewTopic</code> bean below — start locally with <code>SPRING_PROFILES_ACTIVE=dev KAFKA_ADMIN_AUTO_CREATE=true ./mvnw spring-boot:run</code> (or set <code>spring.kafka.admin.auto-create: true</code> in <code>application-dev.yml</code>).</li>
</ul>
<pre><code class="language-yaml"><span class="tok-comment"># src/main/resources/application.yml — LabFlow Spring Boot 3.x / Spring Kafka 3.x</span>
<span class="tok-comment"># On Spring Boot 4 / Spring Kafka 4.0: swap JsonSerializer/JsonDeserializer -&gt; JacksonJsonSerializer/JacksonJsonDeserializer</span>
spring:
  application:
    name: labflow-booking-service
  lifecycle:
    timeout-per-shutdown-phase: 30s <span class="tok-comment"># allow in-flight @KafkaListener records to finish on SIGTERM</span>
  kafka:
    bootstrap-servers: &#36;{KAFKA_BOOTSTRAP_SERVERS:localhost:9092}
    admin:
      auto-create: &#36;{KAFKA_ADMIN_AUTO_CREATE:false} <span class="tok-comment"># Spring Boot default is true; MUST set KAFKA_ADMIN_AUTO_CREATE=true when running dev/test to create NewTopic beans!</span>
    producer:
      acks: all
      compression-type: lz4
      batch-size: 32768
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.springframework.kafka.support.serializer.JsonSerializer <span class="tok-comment"># Boot 4: JacksonJsonSerializer</span>
      properties:
        enable.idempotence: true
        linger.ms: 10
        request.timeout.ms: 15000  <span class="tok-comment"># Kafka default is 30000 ms</span>
        delivery.timeout.ms: 35000 <span class="tok-comment"># MUST be &gt;= linger.ms + request.timeout.ms (10 + 15000), else ConfigException!</span>
        max.block.ms: 5000 <span class="tok-comment"># fail fast on HTTP routes instead of hanging 60s when brokers are unreachable</span>
        spring.json.add.type.headers: false <span class="tok-comment"># do not couple Node.js/other services to Java package names</span>
    consumer:
      group-id: &#36;{KAFKA_GROUP_PREFIX:dev}-labflow-notification-group
      auto-offset-reset: earliest
      enable-auto-commit: false <span class="tok-comment"># let Spring listener container manage commits via AckMode</span>
      max-poll-records: 100     <span class="tok-comment"># keep batch processing well below max.poll.interval.ms (300000 ms)</span>
      key-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        spring.deserializer.key.delegate.class: org.apache.kafka.common.serialization.StringDeserializer
        spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JsonDeserializer <span class="tok-comment"># Boot 4: JacksonJsonDeserializer</span>
        spring.json.use.type.headers: false
        spring.json.value.default.type: vn.labflow.events.BookingEvent
        spring.json.trusted.packages: vn.labflow.events
        max.poll.interval.ms: 300000
    listener:
      concurrency: 3 <span class="tok-comment"># 2 pods x concurrency 3 = 6 threads matching 6 partitions of labflow.bookings</span>
      ack-mode: manual_immediate
      missing-topics-fatal: false <span class="tok-comment"># avoid crash-looping if topic provisioning lags briefly at boot</span>
      observation-enabled: true   <span class="tok-comment"># emit Micrometer metrics &amp; trace context (Lesson 9.1)</span></code></pre>

<h4>2) Event DTO, dev-only <code>NewTopic</code> bean, and <code>KafkaTemplate</code> Producer</h4>
<pre><code class="language-java"><span class="tok-comment">// vn/labflow/events/BookingEvent.java — immutable Java 21 record (no JPA entities!)</span>
package vn.labflow.events;

import java.time.Instant;

public record BookingEvent(
        String eventId,
        String bookingId,
        String roomCode,
        String studentId,
        String status,
        Instant occurredAt
) {}

<span class="tok-comment">// vn/labflow/config/KafkaTopicConfig.java — auto-create topic in dev/test (requires KAFKA_ADMIN_AUTO_CREATE=true)</span>
package vn.labflow.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.config.TopicConfig;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
@Profile({"dev", "test"})
public class KafkaTopicConfig {
    @Bean
    NewTopic labflowBookingsTopic() {
        return TopicBuilder.name("labflow.bookings")
                .partitions(6)
                .replicas(1) <span class="tok-comment">// single-node KRaft local Docker (Lesson 0.2); prod uses RF=3 + min.insync.replicas=2</span>
                .config(TopicConfig.RETENTION_MS_CONFIG, "604800000")
                .build();
    }
}

<span class="tok-comment">// vn/labflow/booking/BookingEventPublisher.java — Producer using KafkaTemplate + CompletableFuture</span>
package vn.labflow.booking;

import java.nio.charset.StandardCharsets;
import java.util.concurrent.CompletableFuture;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.apache.kafka.clients.producer.RecordMetadata;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;
import vn.labflow.events.BookingEvent;

@Component
public class BookingEventPublisher {
    private static final Logger log = LoggerFactory.getLogger(BookingEventPublisher.class);
    private final KafkaTemplate&lt;String, BookingEvent&gt; kafkaTemplate;

    public BookingEventPublisher(KafkaTemplate&lt;String, BookingEvent&gt; kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public CompletableFuture&lt;SendResult&lt;String, BookingEvent&gt;&gt; publish(BookingEvent event, String correlationId) {
        ProducerRecord&lt;String, BookingEvent&gt; record =
                new ProducerRecord&lt;&gt;("labflow.bookings", event.bookingId(), event);
        record.headers()
                .add("x-event-type", event.status().getBytes(StandardCharsets.UTF_8))
                .add("x-correlation-id", correlationId.getBytes(StandardCharsets.UTF_8));

        CompletableFuture&lt;SendResult&lt;String, BookingEvent&gt;&gt; future = kafkaTemplate.send(record);
        future.whenComplete((result, ex) -&gt; {
            if (ex != null) {
                log.error("Failed to publish booking event key={} eventId={}", event.bookingId(), event.eventId(), ex);
            } else {
                RecordMetadata meta = result.getRecordMetadata();
                log.info("Published key={} topic={} partition={} offset={}",
                        event.bookingId(), meta.topic(), meta.partition(), meta.offset());
            }
        });
        return future;
    }
}</code></pre>

<h4>3) <code>@KafkaListener</code> Consumer with explicit <code>groupId</code>, headers, idempotent guard, and <code>MANUAL_IMMEDIATE</code> ack</h4>
<pre><code class="language-java"><span class="tok-comment">// vn/labflow/notification/NotificationKafkaConsumer.java</span>
package vn.labflow.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;
import vn.labflow.events.BookingEvent;

@Component
public class NotificationKafkaConsumer {
    private static final Logger log = LoggerFactory.getLogger(NotificationKafkaConsumer.class);
    private final NotificationService notificationService;

    public NotificationKafkaConsumer(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @KafkaListener(
            id = "labflow-notification-listener",
            topics = "labflow.bookings",
            groupId = "&#36;{KAFKA_GROUP_PREFIX:dev}-labflow-notification-group",
            concurrency = "&#36;{labflow.kafka.notification-concurrency:3}"
    )
    public void onBookingEvent(
            @Payload BookingEvent event,
            @Header(KafkaHeaders.RECEIVED_KEY) String key,
            @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
            @Header(KafkaHeaders.OFFSET) long offset,
            @Header(name = "x-correlation-id", required = false) String correlationId,
            Acknowledgment ack
    ) {
        log.info("Received key={} p={} offset={} corrId={} status={}",
                key, partition, offset, correlationId, event.status());

        <span class="tok-comment">// Idempotent DB insert/check (Lesson 4.2): safe if redelivered after crash</span>
        notificationService.recordAndNotifyIdempotently(event);

        <span class="tok-comment">// Commit offset ONLY AFTER side effect succeeds (and on every non-error branch!)</span>
        ack.acknowledge();
    }
}</code></pre>

<div class="callout warn"><p><strong>Not wired for DLT yet!</strong> Notice that the LabFlow configuration above wraps <code>JsonDeserializer</code> with <code>ErrorHandlingDeserializer</code> so bad records do not freeze the partition, but it does <strong>not</strong> declare a <code>DeadLetterPublishingRecoverer</code> bean yet. With Spring's default <code>DefaultErrorHandler</code> alone, deserialization errors are <em>not</em> retried (immediately logged and skipped), and runtime errors (such as an SMTP outage) are retried 10 attempts back-to-back and then also logged and skipped — <strong>losing the event</strong>. We wire <code>DeadLetterPublishingRecoverer</code>, backoff, and <code>@RetryableTopic</code> next in <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>.</p></div>

<div class="callout ok"><p><strong>Mental bridge for Node.js developers:</strong> If you come from Express/TypeScript, compare Spring Kafka to what you will build in <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3 (Node.js with KafkaJS)</a>: <code>KafkaTemplate.send()</code> returning <code>CompletableFuture&lt;SendResult&gt;</code> corresponds to <code>producer.send()</code> returning a <code>Promise</code>; <code>@KafkaListener</code> + <code>ConcurrentMessageListenerContainer</code> corresponds to writing your own <code>consumer.run({ eachMessage })</code> + graceful <code>SIGTERM</code> shutdown; and Spring's <code>concurrency = "3"</code> spawns 3 real JVM threads in one process, whereas a single Node.js process is single-threaded (so Node scales partitions primarily by running multiple processes/containers or worker threads). Because we set <code>spring.json.add.type.headers: false</code> and <code>use.type.headers: false</code>, our Spring Boot service and Node.js service exchange plain UTF-8 JSON events seamlessly over the exact same <code>labflow.bookings</code> topic!</p></div>

<h3>6. "What if…", real-world evidence with sources, cuongthai.com lessons, and the attacker's angle</h3>

<h4>Four "What if…" scenarios</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">What if #1</span><span class="lz-t">You call <code>kafkaTemplate.send()</code> inside JPA <code>@Transactional</code>?</span><span class="lz-d">If the DB rolls back afterward, you emit a <strong>Phantom Event</strong> (Demo 1 Part C: <code>dbRows=0, kafkaEvents=1</code>). Use the Outbox pattern (<a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) for business-critical events.</span></div>
  <div class="lz-step"><span class="lz-k">What if #2</span><span class="lz-t">Kubernetes auto-scales your pods from 2 to 6 while <code>concurrency=3</code> and <code>P=6</code>?</span><span class="lz-d"><code>6 &times; 3 = 18</code> threads compete for <code>6</code> partitions — <strong>12 threads sit idle</strong> and rebalances trigger unnecessarily. Keep <code>maxReplicas &times; concurrency &le; partitions</code> (you will study Kubernetes autoscaling in <a href="/courses/kubernetes">Kubernetes</a>).</span></div>
  <div class="lz-step"><span class="lz-k">What if #3</span><span class="lz-t">Your listener throws an exception (SMTP down or bad JSON)?</span><span class="lz-d">With <code>ErrorHandlingDeserializer</code>, Spring hands the record to <code>CommonErrorHandler</code> (default: <code>DefaultErrorHandler</code>) — which does <strong>not</strong> send to a DLT by default! Deserialization errors are not retried (only logged and skipped); other exceptions (like SMTP down) are attempted 10 times back-to-back then logged and skipped, <strong>losing the event</strong>. You must configure <code>DeadLetterPublishingRecoverer</code> (or <code>@RetryableTopic</code>) in <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a> to preserve failures in a DLT.</span></div>
  <div class="lz-step"><span class="lz-k">What if #4</span><span class="lz-t">You need to read both <code>labflow.bookings</code> and <code>labflow.equipment.state</code> with different DTOs?</span><span class="lz-d">Do not force one global <code>value.default.type</code> onto every topic! Define topic-specific <code>ConcurrentKafkaListenerContainerFactory</code> beans (and reference them via <code>containerFactory = "..."</code> on <code>@KafkaListener</code>), or use Schema Registry with Avro/Protobuf (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>).</span></div>
</div>

<h4>Real-world production evidence (verified sources)</h4>
<ul>
  <li><strong>Cloudflare (24/01/2023) — <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>:</strong> Cloudflare ran Kafka consumers on Kubernetes and discovered that naive liveness probes — checking only whether the client still held a live TCP connection to the broker — reported a <strong>wedged consumer as "healthy"</strong>! They shifted to monitoring whether committed offsets/lag actually advanced over time so Kubernetes automatically restarts stuck consumers. In Spring Kafka, this maps directly to two real bugs we just saw: forgetting <code>ack.acknowledge()</code> on trailing or all-skipped records under <code>MANUAL_IMMEDIATE</code> (Demo 2 Trap 2, leaving committed offsets stalled) or blocking a listener thread on an unbounded HTTP/DB call while Spring Boot Actuator still returns <code>HTTP 200 UP</code>!</li>
  <li><strong>Cloudflare (19/07/2022) — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>:</strong> Operating Kafka in production since 2014 across 14 clusters and ~330 nodes, Cloudflare's internal "Messagebus" enforces <strong>one strict Protobuf message type per topic</strong> and wraps Kafka clients behind a shared internal library. That directly reinforces our YAML lesson: never mix arbitrary Java classes into one topic via <code>__TypeId__</code> polymorphism — enforce one clean schema per topic and keep client defaults centralized.</li>
</ul>

<div class="note-ct"><strong>Real lessons from cuongthai.com:</strong>
<ul>
  <li><strong>Cloudflare's ~100–125 s timeout (HTTP <code>524</code>):</strong> On cuongthai.com, any HTTP request exceeding ~100–125 seconds is severed by Cloudflare with <code>524</code>. In Spring Boot, leaving Kafka's default <code>max.block.ms=60000</code> and <code>delivery.timeout.ms=120000</code> while calling unbounded <code>kafkaTemplate.send().get()</code> on a web controller thread lets a broker hiccup push response latency straight past Cloudflare's 524 cliff — that is why our production YAML tightened <code>max.block.ms: 5000</code> and decoupled slow work asynchronously.</li>
  <li><strong>The common dev-hitting-production incident:</strong> Running local dev/test against real production credentials wrote test files into the production R2 bucket and sent real emails. With Spring Kafka, pointing a developer laptop's <code>application.yml</code> at the production <code>bootstrap-servers</code> with the <strong>same <code>group-id</code></strong> is even sneakier: your laptop joins the production Consumer Group, triggers a rebalance, steals half the partitions, and consumes real customer orders onto your laptop while production drops them! Always isolate <code>KAFKA_BOOTSTRAP_SERVERS</code>, prefix <code>group-id</code> by environment, and enforce Kafka ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</li>
</ul>
</div>

<h4>The attacker's perspective (hypothetical attack scenarios &amp; defenses)</h4>
<ul>
  <li><strong>Hypothetical Scenario 1 — Forged <code>__TypeId__</code> header abuse:</strong> If a compromised upstream service (or an unauthorized producer on an open cluster) writes a record with header <code>__TypeId__: javax.management.BadAttributeValueExpException</code> to a topic whose Spring consumer uses <code>use.type.headers=true</code> and <code>spring.json.trusted.packages="*"</code>, Jackson attempts to resolve and instantiate an untrusted class (Demo 3 showed <code>forgedTypeAccepted=1</code>). <em>Defense:</em> set <code>spring.json.use.type.headers=false</code>, fix <code>spring.json.value.default.type</code> per listener, narrow <code>trusted.packages</code>, and restrict topic write permissions via SASL/ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</li>
  <li><strong>Hypothetical Scenario 2 — Partition Denial-of-Service via malformed JSON Poison Pill:</strong> An attacker who injects a single broken JSON string (<code>{bookingId: BROKEN_JSON</code>) into a partition can freeze that entire partition permanently if the consumer omits <code>ErrorHandlingDeserializer</code> (Demo 3: <code>p3(PoisonPill)</code> stuck in poll crash loop). <em>Defense:</em> wrap both key and value deserializers in <code>ErrorHandlingDeserializer</code> and configure a bounded retry + <code>DeadLetterPublishingRecoverer</code> Dead-Letter Topic (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>).</li>
  <li><strong>Hypothetical Scenario 3 — Hard-coded SASL secrets in <code>application.yml</code>:</strong> Committing <code>spring.kafka.properties.sasl.jaas.config</code> with real passwords to Git grants anyone with repo read access permission to inject fake events or steal PII from topics. <em>Defense:</em> inject secrets exclusively via environment variables / secret managers, and separate read/write ACLs per microservice.</li>
</ul>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Disable topic auto-creation in production (<code>spring.kafka.admin.auto-create: false</code>):</strong> Declaring <code>@Bean NewTopic</code> with <code>TopicBuilder</code> is great for local dev and integration tests, but production teams provision topics through Infrastructure-as-Code (Terraform / GitOps — you will learn Terraform in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>) with pull-request review on partition count, <code>RF=3</code>, <code>min.insync.replicas=2</code>, and retention.</li>
  <li><strong>Standardize shared Kafka starter configs across microservices:</strong> Large Java orgs publish an internal starter or base YAML so every team inherits safe defaults (<code>acks=all</code>, <code>enable.idempotence=true</code>, <code>enable-auto-commit=false</code>, <code>ErrorHandlingDeserializer</code>, <code>spring.json.add.type.headers=false</code>, Micrometer observation enabled).</li>
  <li><strong>Graceful shutdown &amp; offset-progress health checks:</strong> Enable <code>server.shutdown=graceful</code> and tune <code>spring.lifecycle.timeout-per-shutdown-phase</code> so in-flight <code>@KafkaListener</code> methods finish and commit offsets before Kubernetes sends <code>SIGKILL</code> — minimizing duplicate replays during rolling deploys. Alert on consumer lag growth and stalled committed offsets (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
  <li><strong>Verify Spring Kafka wiring with real Kafka in CI:</strong> Never trust unit mocks alone for YAML bindings, deserializers, or <code>AckMode</code> — run integration tests against a real Kafka container using Testcontainers (<a href="/courses/spring-boot/learn?lessonSlug=sb-11-4-testcontainers">Spring Boot 11.4</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "What is the difference between <code>@EventListener</code> and <code>@KafkaListener</code> in Spring Boot?"</strong>
    <ul>
      <li><em>Model answer:</em> <code>@EventListener</code> dispatches in-memory Java objects inside one JVM process (lost on crash, cannot cross services). <code>@KafkaListener</code> runs a managed Kafka consumer group pulling durable, partitioned byte records over the network from an external Kafka cluster so multiple independent microservices can process and replay events reliably.</li>
      <li><em>Follow-up "why":</em> "Why does Spring Kafka create one <code>KafkaConsumer</code> per concurrency thread instead of sharing one consumer?" → Because Apache Kafka's <code>KafkaConsumer</code> is not thread-safe; each thread in <code>ConcurrentMessageListenerContainer</code> owns its own consumer and assigned partitions.</li>
      <li><em>Common mistake:</em> Saying <code>@KafkaListener</code> is just "an async <code>@EventListener</code>" without mentioning durability across restarts, consumer groups, or cross-service boundaries.</li>
    </ul>
  </li>
  <li><strong>Junior — "Our topic has 6 partitions, we run 3 Spring Boot pods with <code>concurrency=4</code>. How many threads actually process messages?"</strong>
    <ul>
      <li><em>Model answer:</em> Only <strong>6</strong> threads process messages (<code>min(3 &times; 4, 6) = 6</code>); the other <strong>6</strong> threads sit completely idle because a partition can only belong to one consumer in a consumer group at a time.</li>
      <li><em>Follow-up "why":</em> "What if one partition receives 80% of traffic — will raising <code>concurrency</code> speed it up?" → No! Hot partition skewness (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>) cannot be fixed by adding consumer threads; you must fix the partition key design.</li>
      <li><em>Common mistake:</em> Answering "12 threads share the 6 partitions round-robin" (confusing Kafka partitions with RabbitMQ work queues).</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 years) — "Explain <code>AckMode.BATCH</code> vs <code>AckMode.MANUAL_IMMEDIATE</code>, and why <code>ErrorHandlingDeserializer</code> is mandatory with <code>JsonDeserializer</code>."</strong>
    <ul>
      <li><em>Model answer:</em> Spring Kafka disables Kafka's <code>enable.auto.commit</code> and lets the container commit offsets. <code>BATCH</code> (default) commits once after an entire <code>poll()</code> batch completes (higher throughput, larger duplicate window on crash); <code>MANUAL_IMMEDIATE</code> commits immediately when your listener calls <code>ack.acknowledge()</code> after its DB write succeeds. <code>ErrorHandlingDeserializer</code> is mandatory because raw <code>JsonDeserializer</code> throws during <code>poll()</code> before reaching the listener, trapping the partition in an infinite crash loop on malformed JSON instead of routing to <code>CommonErrorHandler</code> (and to a DLT once <code>DeadLetterPublishingRecoverer</code> is configured).</li>
      <li><em>Follow-up "why":</em> "What happens if you forget <code>ack.acknowledge()</code> on one <code>if</code> branch under <code>MANUAL_IMMEDIATE</code>?" → Because Kafka commits a single offset position (<code>offset + 1</code>), a later ack covers earlier skipped records — but any unacked records sitting at the tail after the last ack (or a partition whose records all hit that unacked branch) leave committed offsets behind, causing replays on restart and persistent consumer lag.</li>
      <li><em>Common mistake:</em> Thinking <code>enable-auto-commit: true</code> alongside <code>AckMode.MANUAL_IMMEDIATE</code> silently auto-commits in the background — in fact, Spring Kafka refuses to start the container and throws <code>IllegalStateException: Consumer cannot be configured for auto commit for ackMode MANUAL_IMMEDIATE</code>!</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years) — "In Spring Boot, our service saves a booking to PostgreSQL and calls <code>kafkaTemplate.send()</code> inside <code>@Transactional</code>. What breaks in production, and how do you fix it — plus how do you keep Spring JSON consumers interoperable with Node.js services safely?"</strong>
    <ul>
      <li><em>Model answer:</em> Calling <code>kafkaTemplate.send()</code> inside a DB transaction creates a classic <strong>Dual-Write</strong> hazard: if DB commit fails or rolls back after Kafka accepts the record, downstream consumers receive a Phantom Event; conversely, if Kafka is down after DB commit, the event is lost. Fix with the <strong>Transactional Outbox</strong> pattern (atomic DB insert + CDC Debezium or outbox relay — <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) and idempotent consumers (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>). For Spring + Node.js interoperability and security, disable <code>__TypeId__</code> coupling (<code>add.type.headers=false</code>, <code>use.type.headers=false</code>, fixed <code>value.default.type</code> per topic, narrow <code>trusted.packages</code>, never <code>"*"</code>), or adopt Schema Registry (Avro/Protobuf).</li>
      <li><em>Follow-up "why":</em> "Why not use a 2-phase XA distributed transaction between PostgreSQL and Kafka?" → Kafka does not support XA 2PC with external RDBMSs (Kafka transactions in <a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a> are strictly Kafka-to-Kafka); Outbox + idempotent consumers avoid distributed locks and stay resilient.</li>
      <li><em>Common mistake:</em> Suggesting <code>@KafkaListener</code> + <code>@Transactional</code> automatically coordinates PostgreSQL and Kafka atomically, or recommending <code>trusted.packages: "*"</code> to make JSON errors go away.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Verify callback visibility vs. Fire-and-Forget on Demo 1:</strong> Run <code>FAIL_KEY=BK-602 java chay/kafka-6-1-spring-kafka/01-mo-phong-kafka-template.java</code>. Observe how Part A catches and logs the broker rejection for <code>BK-602</code> inside the <code>CompletableFuture</code> handler, whereas in Part B your business code catches <code>0</code> errors and loses track of 1 record (remembering that real Spring Kafka's default <code>LoggingProducerListener</code> still logs the error, yet your business flow cannot retry or compensate).</li>
  <li><strong>Size <code>concurrency</code> for a 12-partition topic and shift the crash point in Demo 2:</strong> Run <code>PARTITIONS=12 INSTANCES=3 CONCURRENCY=5 CRASH_AT_INDEX=8 node chay/kafka-6-1-spring-kafka/02-mo-phong-listener-container-concurrency-ackmode.mjs</code>. Note how many threads sit idle in <code>3 pod x concurrency=5</code> and how many duplicate executions <code>AckMode.BATCH</code> causes when crashing at <code>offset=8</code> compared to <code>MANUAL_IMMEDIATE</code>.</li>
  <li><strong>Trigger cross-language breakage and a rebalance warning in Demo 3:</strong> Run <code>USE_TYPE_HEADERS=true TRUSTED_PACKAGES=vn.labflow.events WRAP_ERROR_HANDLING=true MAX_POLL_RECORDS=400 AVG_PROCESS_MS=800 node chay/kafka-6-1-spring-kafka/03-mo-phong-yaml-json-deserializer-bao-mat.mjs</code>. Watch how enabling <code>use.type.headers=true</code> (with no default type) breaks the Node.js event on <code>p1</code> (missing <code>__TypeId__</code>) even though <code>trusted.packages=vn.labflow.events</code> still blocks the forged attacker header on <code>p2</code>, and see why <code>400 &times; 800 ms</code> breaches <code>max.poll.interval.ms</code>.</li>
  <li><strong>Design LabFlow's second Spring consumer:</strong> On paper (or in your LabFlow repo), write the <code>@KafkaListener</code> annotation and YAML overrides for an independent <code>AuditKafkaConsumer</code> reading <code>labflow.bookings</code> (<code>P=6</code>, deployed on 3 pods) that commits per poll batch and ignores <code>__TypeId__</code> headers. Check: what must its <code>groupId</code> and <code>concurrency</code> be?</li>
</ol>
<p><strong>Done when:</strong> Step 1 prints <code>ackOk=2 | loggedErr=1</code> in Part A and <code>(unhandledLost): 1</code> in Part B; Step 2 prints <code>12</code> active / <code>3</code> idle threads (<code>20 ms</code>) for <code>3 pod x concurrency=5</code> and <code>8</code> duplicates for <code>AckMode.BATCH</code> vs. <code>0</code> for <code>MANUAL_IMMEDIATE</code>; Step 3 prints <code>1/2</code> succeeded, <code>1</code> missing <code>__TypeId__</code> error, <code>0</code> forged accepted, <code>0/4</code> stuck partitions, <code>3</code> routed to <code>CommonErrorHandler</code>, and <code>worstBatch=320000ms</code> triggering <code>1</code> REBALANCE warning on <code>application-prod.yml</code>; and Step 4 assigns a distinct <code>groupId</code> (e.g., <code>&#36;{KAFKA_GROUP_PREFIX}-labflow-audit-group</code>) with <code>concurrency=2</code> (<code>3 &times; 2 = 6</code> threads, 0 idle).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">KafkaTemplate&lt;K, V&gt;</span><span class="v">Spring's high-level producer bean wrapping a shared, thread-safe <code>KafkaProducer</code> and returning <code>CompletableFuture&lt;SendResult&lt;K, V&gt;&gt;</code>.</span></div>
  <div class="kv"><span class="k">@KafkaListener</span><span class="v">Declarative Spring annotation that binds a Java method to one or more Kafka topics inside a managed listener container.</span></div>
  <div class="kv"><span class="k">ConcurrentMessageListenerContainer</span><span class="v">Spring container managing <code>N</code> child consumer threads (<code>concurrency = N</code>), each owning its own <code>KafkaConsumer</code> instance.</span></div>
  <div class="kv"><span class="k">AckMode</span><span class="v">Spring Kafka's container-level offset commit strategy (<code>BATCH</code>, <code>RECORD</code>, <code>MANUAL</code>, <code>MANUAL_IMMEDIATE</code>, <code>TIME</code>, <code>COUNT</code>) replacing raw <code>enable.auto.commit</code>.</span></div>
  <div class="kv"><span class="k">ErrorHandlingDeserializer</span><span class="v">Wrapper deserializer that catches malformed payload exceptions cleanly so they route to <code>CommonErrorHandler</code> (and to a DLT once <code>DeadLetterPublishingRecoverer</code> is configured) instead of freezing the partition in a crash loop.</span></div>
  <div class="kv"><span class="k">__TypeId__ header &amp; trusted.packages</span><span class="v">Spring JSON type metadata header and class-package allowlist; disable type headers and never use <code>"*"</code> in production to stay secure and cross-language compatible.</span></div>
  <div class="kv"><span class="k">KafkaAdmin &amp; NewTopic</span><span class="v">Spring bean mechanism that auto-creates declared topics on broker connect — convenient in dev/test, typically disabled in production in favor of IaC/GitOps.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Spring Boot's <code>KafkaAutoConfiguration</code> wires <code>KafkaTemplate</code>, <code>ProducerFactory</code>, <code>ConsumerFactory</code>, and <code>ConcurrentKafkaListenerContainerFactory</code> straight from <code>spring.kafka.*</code> YAML properties.</li>
  <li><code>KafkaTemplate</code> reuses a single thread-safe <code>KafkaProducer</code> and returns <code>CompletableFuture&lt;SendResult&lt;K, V&gt;&gt;</code>; always attach error handling, bound timeouts on HTTP threads, and avoid calling <code>send()</code> inside DB <code>@Transactional</code> (use Outbox to prevent Phantom Events).</li>
  <li>Each <code>@KafkaListener</code> concurrency thread owns a dedicated <code>KafkaConsumer</code>; keep <code>instances &times; concurrency &le; partitions</code> so extra threads do not sit idle, and give every independent consumer its own <code>groupId</code>.</li>
  <li>Spring Kafka disables <code>enable.auto.commit</code> and commits via <code>AckMode</code> (<code>BATCH</code> by default; <code>MANUAL_IMMEDIATE</code> for explicit ack <em>after</em> DB writes on every non-error code path).</li>
  <li>In production YAML, always set <code>auto-offset-reset: earliest</code> for business consumers, respect <code>delivery.timeout.ms &ge; linger.ms + request.timeout.ms</code>, size <code>max-poll-records</code> safely below <code>max.poll.interval.ms</code>, wrap <code>JsonDeserializer</code> (or Boot 4's <code>JacksonJsonDeserializer</code>) with <code>ErrorHandlingDeserializer</code>, disable <code>__TypeId__</code> coupling for Node.js interoperability, and never open <code>trusted.packages: "*"</code>.</li>
  <li>Next in <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>, we wire <code>DeadLetterPublishingRecoverer</code> into <code>DefaultErrorHandler</code>, backoff retries, and <code>@RetryableTopic</code> so failed events land in a Dead-Letter Topic instead of being logged and skipped.</li>
</ul>

<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka — Official Reference Documentation</span><span class="lc-sub">Authoritative reference for KafkaTemplate, @KafkaListener, AckMode, JsonDeserializer, and ErrorHandlingDeserializer.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka 4.x Documentation — Producer &amp; Consumer Configs</span><span class="lc-sub">Exact defaults and semantics for acks, enable.idempotence, linger.ms, max.poll.records, and max.poll.interval.ms.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Intelligent, Automatic Restarts for Unhealthy Kafka Consumers (2023)</span><span class="lc-sub">Why connection-only health checks miss wedged Kafka consumers and how tracking committed-offset progress fixes it.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Using Apache Kafka to Process 1 Trillion Messages (2022)</span><span class="lc-sub">Real-world lessons on enforcing one schema per topic and centralizing client libraries at scale.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">How to eliminate Dual-Write Phantom Events when persisting to PostgreSQL and publishing to Kafka.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.1 · Kafka với Spring Boot và Node.js</span>
<h2>Spring for Apache Kafka biến vòng lặp producer/consumer thô thành các bean tự quản — nếu bạn nối đúng KafkaTemplate, @KafkaListener, concurrency và YAML</h2>
<p class="lead">Suốt Chương 2 đến Chương 5, bạn đã nắm cơ chế gốc của Kafka — đường ống producer, vòng lặp <code>poll()</code> của consumer, commit offset, ngữ nghĩa giao nhận và thiết kế topic. Trong các hệ thống backend Java/Spring Boot thực tế ở công ty, lập trình viên hiếm khi tự viết vòng lặp <code>while (true) { consumer.poll(...) }</code> hay tự quản lý vòng đời producer bằng tay. Thay vào đó, họ dùng <strong>Spring for Apache Kafka (<code>spring-kafka</code>)</strong>. Trong bài này, bạn sẽ mở nắp <code>KafkaTemplate</code>, mổ xẻ cách <code>@KafkaListener</code> sinh luồng trong <code>ConcurrentMessageListenerContainer</code> và commit offset qua <code>AckMode</code>, làm chủ cấu hình <code>application.yml</code> (<code>spring.kafka.*</code>) cùng bẫy bảo mật <code>JsonDeserializer</code> / <code>__TypeId__</code>, tự tay chạy ba mô phỏng thật bằng Java 21 và Node.js, rồi lắp mảnh Spring Boot cho dự án xuyên suốt <strong>LabFlow</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-14-3-application-event">Spring Boot 14.3 — Sự kiện ứng dụng và @TransactionalEventListener</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 — Hàng đợi tin nhắn với RabbitMQ</a>: bạn đã biết <code>@EventListener</code> / <code>@TransactionalEventListener</code> chạy theo các pha giao dịch trong cùng JVM ra sao, và Spring AMQP nối exchange, queue, prefetch, bộ chuyển đổi JSON với RabbitMQ như thế nào. Bài này <strong>không</strong> giảng lại sự kiện nội bộ trong JVM hay mô hình exchange của RabbitMQ — thay vào đó đi thẳng vào <strong>Spring for Apache Kafka</strong>: <code>KafkaTemplate</code> với <code>CompletableFuture&lt;SendResult&gt;</code>, <code>@KafkaListener</code> + <code>ConcurrentMessageListenerContainer</code> + <code>concurrency</code>, <code>AckMode</code> và cấu hình <code>spring.kafka.*</code> chuẩn production.</p></div>

<h3>1. Bên trong Spring for Apache Kafka: vì sao Spring bọc <code>kafka-clients</code> khác hẳn RabbitMQ</h3>
<p>Hãy tưởng tượng client Java thuần (<code>KafkaProducer</code> / <code>KafkaConsumer</code> ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Bài 2.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1</a>) giống như bạn tự mua xe tải rồi tự cầm lái: tự nổ máy, tự quay vòng <code>poll()</code> liên tục, tự đóng gói từng kiện hàng, tự dọn xe lúc tắt máy. <strong>Spring for Apache Kafka</strong> đóng vai trò <strong>trung tâm điều phối đội xe tự động</strong> bọc bên ngoài thư viện <code>kafka-clients</code> chính thức của Apache:</p>
<ul>
  <li><strong><code>KafkaAutoConfiguration</code> (tự động cấu hình)</strong> — cơ chế bạn đã gặp ở <a href="/courses/spring-boot/learn?lessonSlug=sb-3-6-auto-configuration">Spring Boot 3.6</a> — đọc nhóm thuộc tính <code>spring.kafka.*</code> trong YAML vào <code>KafkaProperties</code> và tự động khởi tạo 4 bean nền tảng: <code>ProducerFactory</code>, <code>KafkaTemplate</code>, <code>ConsumerFactory</code> và <code>ConcurrentKafkaListenerContainerFactory</code>.</li>
  <li><strong><code>KafkaTemplate&lt;K, V&gt;</code> (khuôn mẫu gửi tin)</strong> giống quầy điều phối gửi hàng: bọc một <code>KafkaProducer</code> dùng chung (an toàn đa luồng — thread-safe) từ <code>DefaultKafkaProducerFactory</code> và trả về <code>CompletableFuture&lt;SendResult&lt;K, V&gt;&gt;</code> hiện đại.</li>
  <li><strong><code>@KafkaListener</code> + <code>ConcurrentMessageListenerContainer</code> (bộ chứa trình nghe đồng thời)</strong> giống đội tài xế có điều phối viên: bạn chỉ viết một phương thức Java gọn gàng xử lý 1 sự kiện (hoặc 1 lô sự kiện), còn Spring tự mở <code>concurrency</code> luồng consumer riêng, tự chạy vòng lặp <code>poll()</code>, tự commit offset theo <code>AckMode</code>, gọi bộ xử lý lỗi khi ném ngoại lệ (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>) và tắt êm (graceful shutdown) khi nhận tín hiệu dừng <code>SIGTERM</code>.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ứng dụng Spring Boot của bạn</span><span class="lz-v"><code>BookingEventPublisher</code> gọi <code>kafkaTemplate.send(...)</code>; <code>NotificationKafkaConsumer</code> gắn annotation <code>@KafkaListener</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng Spring Kafka</span><span class="lz-v"><code>KafkaTemplate</code>, <code>ConcurrentMessageListenerContainer</code>, <code>AckMode</code>, <code>JsonSerializer</code> / <code>ErrorHandlingDeserializer</code> và <code>KafkaAdmin</code> (tự tạo topic từ các bean <code>NewTopic</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Spring Boot Auto-Config</span><span class="lz-v"><code>KafkaAutoConfiguration</code> + <code>KafkaProperties</code> ánh xạ <code>application.yml</code> (<code>spring.kafka.*</code>) thành <code>ProducerFactory</code> và <code>ConsumerFactory</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Apache kafka-clients</span><span class="lz-v">Thư viện lõi thật bên dưới: <code>KafkaProducer</code> (dùng chung 1 bản, an toàn đa luồng) và <code>KafkaConsumer</code> (1 bản riêng cho MỖI luồng listener vì KHÔNG an toàn đa luồng).</span></div>
  <div class="lz-layer"><span class="lz-k">Cụm Broker Kafka 4.x</span><span class="lz-v">Cụm KRaft lưu nhật ký chỉ ghi thêm theo partition (<code>labflow.bookings</code>, 6 partition, <code>RF=3</code>) và topic nội bộ <code>__consumer_offsets</code>.</span></div>
</div>

<p><strong>Khác biệt cốt lõi so với sự kiện nội bộ và RabbitMQ:</strong> Ở <a href="/courses/spring-boot/learn?lessonSlug=sb-14-3-application-event">Spring Boot 14.3</a>, <code>@EventListener</code> chỉ sống trong RAM của một JVM — container khởi động lại là sự kiện bay màu. Ở <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5</a>, RabbitMQ chủ động đẩy tin (push-based) và xác nhận từng lá thư theo delivery tag. Apache Kafka thì ngược lại: <strong>consumer chủ động kéo (pull-based)</strong> theo từng <strong>partition có thứ tự nghiêm ngặt</strong>. Vì <code>KafkaConsumer</code> <em>không an toàn đa luồng (not thread-safe)</em>, Spring không thể chia sẻ 1 consumer cho nhiều luồng cùng lúc. Khi bạn đặt <code>concurrency = "3"</code>, Spring bắt buộc tạo <strong>ba đối tượng <code>KafkaConsumer</code> độc lập</strong>, mỗi cái gắn chặt với một luồng riêng trong cùng một Consumer Group!</p>

<h3>2. <code>KafkaTemplate&lt;K, V&gt;</code>: gửi bất đồng bộ bằng <code>CompletableFuture&lt;SendResult&gt;</code>, header và hai cái bẫy kinh điển</h3>
<p>Vì <code>KafkaProducer</code> vốn an toàn đa luồng và gom lô trong RAM (<a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Bài 2.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>), <code>DefaultKafkaProducerFactory</code> của Spring mặc định tạo <strong>đúng một producer dùng chung (singleton)</strong> (khi không bật transaction) cho mọi luồng request HTTP. Tuyệt đối đừng bao giờ tự <code>new KafkaProducer</code> hay tạo mới <code>KafkaTemplate</code> trong mỗi request — làm vậy sẽ rò rỉ socket TCP, luồng nền và bộ đệm <code>buffer.memory</code>.</p>

<p>Từ <strong>Spring for Apache Kafka 3.x trở lên</strong> (Spring Boot 3/4), mọi hàm <code>kafkaTemplate.send(...)</code> đều trả về chuẩn JDK <strong><code>CompletableFuture&lt;SendResult&lt;K, V&gt;&gt;</code></strong> (Spring Kafka 3.0 đã đổi kiểu trả về từ <code>ListenableFuture</code> cũ sang <code>CompletableFuture</code>; Spring Framework 6.0 đánh dấu deprecated <code>ListenableFuture</code> và Spring Framework 7.0 gỡ hẳn — rất hay gặp lỗi biên dịch nếu chép code cũ trên blog!). Bạn có thể ôn nhanh <code>CompletableFuture</code> ở <a href="/courses/spring-boot/learn?lessonSlug=sb-2-3-thread-executor">Spring Boot 2.3</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo bản ghi + header</span><span class="lz-d">Truyền <code>(topic, key, payload)</code> hoặc <code>ProducerRecord</code> kèm các header ngữ cảnh (<code>x-event-type</code>, <code>x-correlation-id</code> đã thiết kế ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Bài 5.1</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tuần tự hoá &amp; gom lô</span><span class="lz-d"><code>KafkaTemplate</code> giao việc cho <code>KafkaProducer</code> dùng chung: serializer biến key/value thành mảng byte rồi đẩy vào bộ đệm lô theo partition trong RAM.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Broker xác nhận bất đồng bộ</span><span class="lz-d">Luồng nền <code>kafka-producer-network-thread</code> gửi lô sang broker (mặc định Kafka 4.x là <code>acks=all</code> + <code>enable.idempotence=true</code>) và nhận <code>RecordMetadata</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hoàn tất Future</span><span class="lz-d">Spring đánh dấu xong <code>CompletableFuture&lt;SendResult&gt;</code> trên luồng Sender: bạn đọc <code>result.getRecordMetadata()</code> (partition, offset) hoặc xử lý lỗi <code>ex</code> tường minh.</span></div>
</div>

<p>Có hai cái bẫy cực hay gặp ngay tuần đầu tiên dùng <code>KafkaTemplate</code>:</p>
<ol>
  <li><strong>Bẫy A — Bắn rồi quên (Fire-and-Forget):</strong> Gọi <code>kafkaTemplate.send("labflow.bookings", key, event);</code> rồi bỏ mặc đối tượng <code>CompletableFuture</code> trả về. Lưu ý rằng <code>KafkaTemplate</code> thật của Spring mặc định gắn sẵn <strong><code>LoggingProducerListener</code></strong>, nên lỗi gửi sang broker (như <code>NotEnoughReplicasException</code> khi ISR tụt dưới <code>min.insync.replicas</code>) <em>vẫn được Spring ghi log mức <code>ERROR</code></em>, không hoàn toàn "biến mất khỏi log". Nguy hiểm thực sự là <strong>mã nghiệp vụ của bạn hoàn toàn không biết tin đã gửi hỏng</strong> để thử gửi lại, chạy logic bù (compensate / outbox), tăng chỉ số lỗi nghiệp vụ hay báo lỗi cho người dùng — trừ khi bạn gắn <code>.whenComplete(...)</code> / <code>.handle(...)</code> (hoặc gọi <code>.get(5, TimeUnit.SECONDS)</code> có giới hạn thời gian khi bắt buộc chờ xác nhận đồng bộ).</li>
  <li><strong>Bẫy B — Ghi kép trong <code>@Transactional</code> (Dual-Write sinh Sự kiện ma — Phantom Event):</strong> Gọi <code>kafkaTemplate.send(...)</code> ngay bên trong phương thức <code>@Transactional</code> của PostgreSQL. Kafka là hệ phân tán riêng, <em>không</em> tham gia rollback cùng giao dịch PostgreSQL. Nếu một ràng buộc CSDL báo lỗi ngay sau đó làm PostgreSQL rollback, sự kiện <code>BOOKING_CREATED</code> <strong>đã kịp ghi lên Kafka</strong> — dịch vụ thông báo sẽ gửi email xác nhận cho một lượt đặt phòng không hề tồn tại! Với dữ liệu nghiệp vụ quan trọng, hãy ghi dòng sự kiện vào bảng outbox trong <em>cùng</em> giao dịch CSDL (<a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3 — Mẫu outbox với CDC</a>).</li>
</ol>

<h4>Demo 1 (mô phỏng Java 21 chạy thật): <code>KafkaTemplate</code>, <code>CompletableFuture&lt;SendResult&gt;</code>, mất tin Fire-and-Forget và Sự kiện ma (Dual-Write)</h4>
<p>Chạy tệp Java 21 đơn lẻ này (không cần jar ngoài — dùng thẳng <code>CompletableFuture</code> thật của JDK 21) để nhìn tận mắt cả ba kịch bản cùng số đếm cụ thể:</p>

<pre><code class="language-bash">java chay/kafka-6-1-spring-kafka/01-mo-phong-kafka-template.java</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/kafka-6-1-spring-kafka/01-mo-phong-kafka-template.java</span>
CompletableFuture&lt;Void&gt; cf = kafkaTemplate
        .send("labflow.bookings", ev.bookingId(), ev, headers)
        .handle((result, ex) -&gt; {
            if (ex != null) {
                errA.incrementAndGet();
                Throwable cause = ex.getCause() != null ? ex.getCause() : ex;
                System.out.printf("  [ERR] key=%s -&gt; %s%n", ev.bookingId(), cause.getMessage());
            } else {
                okA.incrementAndGet();
                RecordMetadata m = result.recordMetadata();
                System.out.printf("  [ACK] key=%s | partition=%d | offset=%d | headers=%s | thread=%s%n",
                        ev.bookingId(), m.partition(), m.offset(), headers, Thread.currentThread().getName());
            }
            return null;
        });</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (Mac OS X aarch64, Java 21.0.9) — mô phỏng Spring KafkaTemplate &amp; CompletableFuture&lt;SendResult&gt;.

=== PHẦN A: KafkaTemplate.send() bất đồng bộ + whenComplete + Headers ===
  [ACK] key=BK-601 | partition=1 | offset=0 | headers={x-correlation-id=req-evt-101, x-event-type=BOOKING_CREATED} | thread=kafka-producer-network-thread
  [ACK] key=BK-602 | partition=2 | offset=0 | headers={x-correlation-id=req-evt-102, x-event-type=BOOKING_CREATED} | thread=kafka-producer-network-thread
  [ACK] key=BK-601 | partition=1 | offset=1 | headers={x-correlation-id=req-evt-103, x-event-type=BOOKING_CONFIRMED} | thread=kafka-producer-network-thread
  Tổng kết Phần A: ackOk=3 | loggedErr=0 | producerInstancesCreated=1 (tái sử dụng 1 producer)

=== PHẦN B: BẪY FIRE-AND-FORGET (bỏ qua CompletableFuture, broker từ chối key=BK-604) ===
  Mã nghiệp vụ tưởng gửi: 3/3 | Lỗi mã nghiệp vụ bắt được: 0 (mô phỏng không gắn LoggingProducerListener)
  Broker thực tế đã lưu : 2/3 | Thất lạc khỏi luồng nghiệp vụ (unhandledLost): 1

=== PHẦN C: BẪY DUAL-WRITE TRONG @Transactional (SIMULATE_DB_ROLLBACK=true) ===
  [DB ROLLBACK - cách sai] DBConstraintViolation: phòng LAB-A301 vừa có người khác đặt trước
  Cách sai (send() trong @Transactional): dbRows=0 | kafkaEvents=1 | SỰ KIỆN MA (phantomEvents)=1
  [DB ROLLBACK - Outbox]   DBConstraintViolation: phòng LAB-A301 vừa có người khác đặt trước
  Cách chuẩn (Transactional Outbox)     : dbRows=0 | outboxRows=0 | kafkaEvents=0 | SỰ KIỆN MA=0
  Tổng số producer đã tạo trong cả 3 phần: 1 (Singleton trong DefaultKafkaProducerFactory)</div>

<p>Đọc kỹ các con số (đo trên máy soạn: macOS arm64, Java 21.0.9 — số đếm tất định trên mọi máy; lưu ý hàm băm mô phỏng không nhất thiết trùng <code>murmur2</code> của Kafka thật nên số partition cụ thể có thể khác trên Kafka thật, chỉ giữ đúng tính chất bất biến: cùng key như <code>BK-601</code> luôn rơi vào cùng một partition):</p>
<ul>
  <li><strong>Phần A:</strong> Cả 3 sự kiện đều hoàn tất trên luồng nền <code>kafka-producer-network-thread</code>, hai sự kiện của <code>BK-601</code> xếp tuần tự trên cùng một partition (<code>offset=0</code> rồi <code>offset=1</code>), và cả chương trình chỉ tạo đúng <code>producerInstancesCreated=1</code>.</li>
  <li><strong>Phần B:</strong> Bỏ mặc <code>CompletableFuture</code> khiến <code>businessHandledErrors=0</code> trong khi <code>unhandledLost=1</code>. (Lưu ý: mô phỏng tối giản này cố tình <em>không</em> tái hiện <code>LoggingProducerListener</code> mặc định của Spring; ở Spring Kafka thật, listener mặc định vẫn ghi một dòng log mức <code>ERROR</code>, nhưng luồng mã nghiệp vụ của bạn hoàn toàn không hay biết để gửi lại, bù giao dịch hay báo lỗi cho người dùng!)</li>
  <li><strong>Phần C:</strong> Gọi <code>kafkaTemplate.send()</code> trong <code>@Transactional</code> trước khi DB rollback để lại <code>dbRows=0</code> nhưng <code>kafkaEvents=1</code> (<code>phantomEvents=1</code>). Chuyển sang bảng Outbox giúp cả lượt đặt phòng lẫn dòng sự kiện cùng rollback nguyên tử (<code>dbRows=0 | outboxRows=0 | kafkaEvents=0 | SỰ KIỆN MA=0</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi <code>kafkaTemplate.send(...).get()</code> KHÔNG đặt timeout trên luồng HTTP Controller (hoặc làm I/O nặng bên trong <code>whenComplete</code>).</strong> Thứ nhất, hãy nhớ <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Bài 2.1</a>: trong Kafka 4.x, <code>max.block.ms</code> mặc định <code>60000 ms</code> (60 giây) và <code>delivery.timeout.ms</code> mặc định <code>120000 ms</code> (120 giây). Gọi <code>.get()</code> trần không timeout khi broker chập chờn sẽ treo cứng toàn bộ luồng Tomcat và vượt thẳng ngưỡng cắt <code>524</code> (~100–125 giây) của Cloudflare! Luôn truyền giới hạn thời gian rõ ràng (vd <code>.get(5, TimeUnit.SECONDS)</code>) nếu bắt buộc chờ đồng bộ, hoặc tách sang Outbox. Thứ hai, tuyệt đối không gọi SQL hay HTTP chậm bên trong <code>whenComplete((res, ex) -&gt; ...)</code> vì callback đó chạy ngay trên luồng nền duy nhất <code>kafka-producer-network-thread</code> — chặn luồng này là làm nghẽn <em>mọi</em> lệnh gửi Kafka khác trong cả JVM!</p></div>

<h3>3. <code>@KafkaListener</code>, <code>ConcurrentMessageListenerContainer</code>, <code>concurrency</code> và <code>AckMode</code></h3>
<p>Ở phía consumer, <code>@KafkaListener</code> che đi hàng trăm dòng vòng lặp nhàm chán — nhưng hiểu đúng mô hình đa luồng và commit offset bên dưới nó sẽ cứu bạn khỏi hai lỗi production kinh điển nhất: mở thừa luồng ngồi chơi và mất/trùng sự kiện ngoài ý muốn.</p>

<h4><code>concurrency</code> ánh xạ vào partition như thế nào?</h4>
<p>Khi Spring Boot khởi động một bean có <code>@KafkaListener(topics = "labflow.bookings", groupId = "labflow-notification-group", concurrency = "3")</code>, <code>ConcurrentKafkaListenerContainerFactory</code> sẽ tạo một <code>ConcurrentMessageListenerContainer</code> cha chứa <strong>3 <code>KafkaMessageListenerContainer</code> con</strong>. Mỗi container con sở hữu 1 luồng riêng và 1 <code>KafkaConsumer</code> riêng cùng gia nhập nhóm <code>labflow-notification-group</code>.</p>
<p>Áp dụng ngay quy tắc Consumer Group ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>: <strong>mỗi partition chỉ được giao cho tối đa MỘT luồng consumer trong cùng một nhóm.</strong> Suy ra trên toàn bộ hệ thống đang triển khai:</p>
<ul>
  <li><strong>Số luồng consumer thật sự làm việc trong nhóm = <code>min(số instance &times; concurrency, số partition)</code>.</strong></li>
  <li>Với topic <code>labflow.bookings</code> (<code>P = 6</code> partition): chạy <code>2</code> pod/container với <code>concurrency = 3</code> tạo ra <code>2 &times; 3 = 6</code> luồng — mỗi luồng ôm đúng 1 partition (song song tối đa, 0 luồng rảnh).</li>
  <li>Nếu ai đó tăng <code>concurrency = 6</code> trên <code>2</code> pod đó (tổng <code>12</code> luồng), <strong>6 luồng sẽ ngồi chơi hoàn toàn</strong> chẳng đọc được tin nào nhưng vẫn ngốn RAM ngăn xếp JVM, kết nối TCP tới broker và làm chậm quá trình rebalance (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>).</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>1 pod &times; concurrency=1</code> (1 luồng gánh 6 partition)</div><div class="lz-nsub">Một luồng duy nhất gồng gánh tuần tự cả 6 partition — thành cổ chai tốc độ khi lưu lượng tăng đột biến.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>2 pod &times; concurrency=3</code> (6 luồng khớp 6 partition)</div><div class="lz-nsub">Điểm cân bằng đẹp nhất: mỗi luồng giữ đúng 1 partition, 0 luồng rảnh, song song tối đa 6&times; mà vẫn bảo toàn thứ tự theo key trong từng partition.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>2 pod &times; concurrency=6</code> (12 luồng cho 6 partition)</div><div class="lz-nsub">6 luồng chạy + <strong>6 luồng ngồi chơi vĩnh viễn</strong>. Không nhanh thêm một mili-giây nào vượt quá <code>P = 6</code> trừ khi bạn chuyển sang topic nhiều partition hơn!</div></div></div>
</div>

<h4>Spring Kafka commit offset ra sao: <code>AckMode</code> (không dùng <code>enable.auto.commit</code>!)</h4>
<p>Ở thư viện Java <code>kafka-clients</code> thuần (<a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a>), <code>enable.auto.commit</code> mặc định là <code>true</code>: client Java tự commit offset của lô trước ngay bên trong lần gọi <code>poll()</code> tiếp theo (hoặc <code>close()</code>) khi đã qua <code>auto.commit.interval.ms</code> (mặc định 5 giây). Trong vòng lặp xử lý đồng bộ một luồng, sập giữa lô chủ yếu gây <strong>xử lý trùng</strong>; còn <strong>mất dữ liệu</strong> xảy ra khi consumer giao bản ghi sang luồng khác xử lý bất đồng bộ rồi gọi <code>poll()</code> tiếp trong lúc công việc kia chưa xong. <strong>Spring for Apache Kafka chủ động ghi đè <code>enable.auto.commit=false</code></strong> (từ bản 2.3) để chính container kiểm soát <em>chính xác thời điểm</em> commit thông qua <strong><code>ContainerProperties.AckMode</code> (chế độ xác nhận offset)</strong>:</p>

<table>
  <thead>
    <tr>
      <th><code>spring.kafka.listener.ack-mode</code></th>
      <th>Thời điểm container commit offset</th>
      <th>Điều gì xảy ra nếu sập giữa lô</th>
      <th>Khi nào nên dùng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>batch</code> (mặc định của Spring Kafka)</td>
      <td>Sau khi xử lý xong <strong>toàn bộ</strong> bản ghi của một lần <code>poll()</code>.</td>
      <td>Không mất tin, nhưng mọi bản ghi đã làm xong trong lô đó sẽ bị giao lại (at-least-once).</td>
      <td>Consumer thông lượng cao, đã thiết kế idempotent tốt.</td>
    </tr>
    <tr>
      <td><code>record</code></td>
      <td>Ngay sau khi <strong>từng</strong> lời gọi listener trả về thành công.</td>
      <td>Tối đa chỉ 1 bản ghi đang dở bị chạy lại; nhưng tăng số lượt RPC commit lên broker.</td>
      <td>Mỗi bản ghi tốn nhiều công sức xử lý, không muốn chạy lại 499 tin trước đó.</td>
    </tr>
    <tr>
      <td><code>manual</code></td>
      <td>Listener gọi <code>ack.acknowledge()</code>; container gom lại và commit ở cuối vòng <code>poll()</code>.</td>
      <td>Chủ động quyết định bằng code mà vẫn đỡ tốn RPC từng tin.</td>
      <td>Cần logic ack có điều kiện nhưng vẫn muốn gom commit theo lô.</td>
    </tr>
    <tr>
      <td><code>manual_immediate</code></td>
      <td>Listener gọi <code>ack.acknowledge()</code> và container commit <strong>ngay lập tức</strong> trên luồng consumer.</td>
      <td>Chỉ commit sau khi ghi DB / khoá chống trùng thành công (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</td>
      <td>Nghiệp vụ tài chính, đặt phòng, tuân thủ cần kỷ luật commit sau tác dụng phụ chặt chẽ.</td>
    </tr>
    <tr>
      <td><code>time</code> / <code>count</code> / <code>count_time</code></td>
      <td>Commit định kỳ khi đủ ngưỡng thời gian <code>ackTime</code> hoặc số lượng <code>ackCount</code>.</td>
      <td>Giới hạn cửa sổ trùng lặp nằm giữa <code>batch</code> và <code>record</code>.</td>
      <td>Đường ống nạp dữ liệu có kích thước lô biến động mạnh.</td>
    </tr>
  </tbody>
</table>

<h4>Demo 2 (mô phỏng Node.js chạy thật): <code>concurrency</code> so với partition &amp; so sánh <code>AckMode</code> khi app sập / khởi động lại</h4>
<p>Chạy Demo 2 trên máy bạn để đo trực tiếp trần <code>instances &times; concurrency</code> và 5 kịch bản <code>AckMode</code> trên lô 10 bản ghi (<code>offset 0..9</code>): chỉ <strong>4 chế độ đầu</strong> bị sập đột ngột ở <code>offset=6</code>, còn <strong>Bẫy 2</strong> chạy hết cả lô rồi mới khởi động lại:</p>

<pre><code class="language-bash">node chay/kafka-6-1-spring-kafka/02-mo-phong-listener-container-concurrency-ackmode.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-6-1-spring-kafka/02-mo-phong-listener-container-concurrency-ackmode.mjs</span>
if (mode === 'MANUAL_FORGOT_ACK') {
  if (rec.status === 'SKIPPED') {
    <span class="tok-comment">// LỖI: return sớm mà quên gọi ack.acknowledge()!</span>
    continue;
  }
  dbProcessedOffsets.push(rec.offset);
  <span class="tok-comment">// Kafka chỉ commit 1 vị trí (offset + 1), không kiểm tra các ack trước có liên tiếp hay không:</span>
  <span class="tok-comment">// ack offset 3 đặt committedOffset=4 (bao luôn offset 2); nhưng 8,9 ở cuối không có ack sau -&gt; dừng ở 8!</span>
  committedOffset = rec.offset + 1;
  continue;
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node v22.23.3) — mô phỏng ConcurrentMessageListenerContainer (concurrency &amp; AckMode).

=== PHẦN A: QUY TẮC instances x concurrency vs PARTITIONS (P=6, 24 sự kiện, 10 ms/tin) ===
Kịch bản                              | Tổng luồng | Hoạt động | Rảnh (idle) | Tin/luồng bận nhất | Thời gian mô phỏng
--------------------------------------+------------+-----------+-------------+--------------------+-------------------
1 pod x concurrency=1 (cổ chai)       |          1 |         1 |           0 |                 24 |            240 ms
2 pod x concurrency=3 (vừa khít P=6)  |          6 |         6 |           0 |                  4 |             40 ms
2 pod x concurrency=6 (thừa luồng)    |         12 |         6 |           6 |                  4 |             40 ms

=== PHẦN B: SO SÁNH AckMode (LÔ 10 BẢN GHI: OFFSET 0..9 — 4 CHẾ ĐỘ ĐẦU SẬP Ở OFFSET=6; BẪY 2 CHẠY HẾT LÔ KHÔNG SẬP) ===
Chế độ AckMode                                       | Offset đã commit | Đọc lại | Xử lý trùng | Mất bản ghi
-----------------------------------------------------+------------------+---------+-------------+------------
AckMode.BATCH (mặc định Spring Kafka)                |                0 |      10 |           6 |           0
AckMode.RECORD (commit từng bản ghi)                 |                6 |       4 |           0 |           0
AckMode.MANUAL_IMMEDIATE (ack SAU DB)                |                6 |       4 |           0 |           0
BẪY 1: MANUAL_IMMEDIATE ack TRƯỚC DB                 |                7 |       3 |           0 |           1
BẪY 2: Quên ack SKIPPED 2,8..9 (hết lô, không sập)   |                8 |       2 |           0 |           0</div>

<p>Nhìn kỹ cả hai bảng số đo (đo trên máy soạn: macOS arm64, Node v22.23.3 — số đếm tất định):</p>
<ul>
  <li><strong>Phần A:</strong> Tăng từ <code>1 pod &times; concurrency=1</code> lên <code>2 pod &times; concurrency=3</code> rút ngắn thời gian mô phỏng đúng <strong>6 lần</strong> (<code>240 ms &rarr; 40 ms</code>). Tăng tiếp lên <code>2 pod &times; concurrency=6</code> (<code>12</code> luồng) <strong>không nhanh thêm 1 ms nào</strong> (vẫn <code>40 ms</code>) mà bỏ không <strong>6 luồng rảnh</strong>.</li>
  <li><strong>Phần B:</strong> Trên lô 10 bản ghi (<code>offset 0..9</code>), chỉ <strong>4 chế độ đầu</strong> bị sập đột ngột ở <code>offset=6</code>; riêng <strong>Bẫy 2</strong> <em>không</em> sập ở <code>offset=6</code> mà chạy hết cả lô rồi mới khởi động lại:
    <ul>
      <li><code>AckMode.BATCH</code> vẫn giữ <code>committedOffset=0</code>, lúc bật lại xử lý trùng <strong>6</strong> bản ghi đã làm (không mất tin, an toàn chỉ khi consumer đã viết idempotent — <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>!).</li>
      <li><code>AckMode.RECORD</code> và <code>AckMode.MANUAL_IMMEDIATE</code> (gọi <code>ack.acknowledge()</code> <em>sau</em> khi ghi DB) đều commit tới <code>offset=6</code>: <strong>0 trùng</strong>, <strong>0 mất</strong>.</li>
      <li><strong>Bẫy 1 (ack TRƯỚC khi ghi DB):</strong> Commit trước lên <code>offset=7</code> rồi sập ⇒ <strong>mất vĩnh viễn 1 bản ghi</strong> (<code>offset=6</code>)!</li>
      <li><strong>Bẫy 2 (quên <code>ack.acknowledge()</code> trên nhánh <code>return</code> sớm — không sập ở <code>offset=6</code>, chạy hết lô <code>0..9</code> rồi mới khởi động lại):</strong> Hãy để ý bản chất commit của Kafka — Kafka chỉ lưu <strong>một mốc vị trí duy nhất</strong> cho mỗi partition (<code>offset + 1</code>), không theo dõi lỗ hổng từng bản ghi! Vì kịch bản này chạy hết cả lô mà không sập, khi <code>offset=2</code> rơi vào nhánh <code>SKIPPED</code> không ack, lần ack ở <code>offset=3</code> đặt <code>committedOffset=4</code> và bao luôn cả <code>offset=2</code>; tới <code>offset=7</code> thì commit lên <code>8</code>. Tuy nhiên, vì <code>offset 8 và 9</code> nằm ở <strong>cuối lô sau lần ack cuối cùng</strong>, việc quên ack khiến offset commit dừng ở <code>8</code> — phải đọc lại <code>2</code> bản ghi đuôi khi khởi động lại và giữ consumer lag treo ở <code>2</code> (và nếu toàn bộ bản ghi về sau đều rơi vào nhánh không ack, offset commit sẽ đứng im vĩnh viễn!).</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>return</code> sớm trong listener <code>MANUAL_IMMEDIATE</code> mà quên gọi <code>ack.acknowledge()</code>, HOẶC để chung một <code>groupId</code> cho hai <code>@KafkaListener</code> khác nghiệp vụ trên cùng một topic.</strong> Thứ nhất, dù cơ chế commit một vị trí của Kafka khiến một lần ack về sau bao luôn các bản ghi bị bỏ qua phía trước, bất kỳ bản ghi quên ack nào nằm ở <strong>cuối</strong> (sau lần ack cuối cùng) — hoặc một consumer chỉ toàn gặp nhánh không bao giờ ack — sẽ làm consumer lag treo mãi và đọc lặp lại mỗi lần khởi động lại/rebalance. Hãy luôn gọi <code>ack.acknowledge()</code> trên mọi nhánh thoát không lỗi (kể cả nhánh "bỏ qua / đã xử lý rồi"). Đồng thời nhớ kỹ: đừng đặt <code>enable-auto-commit: true</code> đi chung với <code>MANUAL</code> / <code>MANUAL_IMMEDIATE</code> — Spring Kafka sẽ từ chối khởi động container ngay với lỗi <code>IllegalStateException: Consumer cannot be configured for auto commit for ackMode MANUAL_IMMEDIATE</code>. Thứ hai, nếu cả <code>NotificationKafkaConsumer</code> và <code>AuditKafkaConsumer</code> cùng nghe <code>labflow.bookings</code> mà lại xài chung <code>spring.kafka.consumer.group-id</code> mặc định (không đặt <code>groupId</code> riêng cho từng listener), Kafka coi hai dịch vụ đó là hai worker tranh việc trong CÙNG một nhóm: Notification chỉ nhận một nửa số lượt đặt phòng, còn Audit nhận nửa kia! Luôn khai báo <code>groupId</code> riêng, rõ ràng cho từng chức năng nghiệp vụ độc lập.</p></div>

<h3>4. Cấu hình YAML (<code>spring.kafka.*</code>), <code>JsonDeserializer</code> và bẫy bảo mật <code>__TypeId__</code></h3>
<p>Spring Boot ánh xạ trực tiếp nhóm thuộc tính <code>spring.kafka.*</code> trong <code>application.yml</code> xuống cấu hình gốc của <code>kafka-clients</code> (bạn có thể xem lại Spring Profile và cấu hình có kiểu ở <a href="/courses/spring-boot/learn?lessonSlug=sb-3-7-profile-config">Spring Boot 3.7</a>). Nắm rõ bảng quy đổi giữa YAML của Spring Boot và tham số thật của Apache Kafka 4.x giúp bạn tránh hàng giờ sửa lỗi cấu hình âm thầm:</p>

<table>
  <thead>
    <tr>
      <th>Khoá <code>application.yml</code> (<code>spring.kafka.*</code>)</th>
      <th>Cấu hình Kafka 4.x / Spring gốc</th>
      <th>Mặc định Kafka 4.x / Spring</th>
      <th>Khuyến nghị production cho LabFlow</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>bootstrap-servers</code></td>
      <td><code>bootstrap.servers</code></td>
      <td><code>localhost:9092</code> (mặc định Spring Boot)</td>
      <td>Truyền qua biến môi trường <code>&#36;{KAFKA_BOOTSTRAP_SERVERS}</code> gồm &ge;2 địa chỉ broker theo từng môi trường.</td>
    </tr>
    <tr>
      <td><code>producer.acks</code></td>
      <td><code>acks</code></td>
      <td><code>all</code> (Kafka 3.0+/4.x)</td>
      <td>Giữ <code>all</code> + <code>enable.idempotence: true</code> + <code>compression-type: lz4</code> (hoặc <code>zstd</code>).</td>
    </tr>
    <tr>
      <td><code>producer.properties.linger.ms</code> / <code>request.timeout.ms</code> / <code>delivery.timeout.ms</code></td>
      <td><code>linger.ms</code> / <code>request.timeout.ms</code> / <code>delivery.timeout.ms</code></td>
      <td><code>5</code> (từ Kafka 4.0) / <code>30000</code> / <code>120000</code></td>
      <td>Giữ <code>linger.ms: 5–20</code>; khi đặt tường minh <code>delivery.timeout.ms</code>, bắt buộc <code>delivery.timeout.ms &ge; linger.ms + request.timeout.ms</code> (nếu không producer ném <code>ConfigException</code>, không tạo được!).</td>
    </tr>
    <tr>
      <td><code>consumer.auto-offset-reset</code></td>
      <td><code>auto.offset.reset</code></td>
      <td><code>latest</code></td>
      <td>Đổi sang <code>earliest</code> cho dịch vụ nghiệp vụ để nhóm mới không bỏ sót sự kiện đã có sẵn!</td>
    </tr>
    <tr>
      <td><code>consumer.enable-auto-commit</code></td>
      <td><code>enable.auto.commit</code></td>
      <td><code>false</code> (Spring Kafka ghi đè; Kafka gốc là <code>true</code>)</td>
      <td>Giữ <code>false</code> để <code>spring.kafka.listener.ack-mode</code> toàn quyền quản lý commit (đặt <code>true</code> với <code>manual</code>/<code>manual_immediate</code> sẽ bị Spring ném <code>IllegalStateException</code> lúc khởi động!).</td>
    </tr>
    <tr>
      <td><code>consumer.max-poll-records</code></td>
      <td><code>max.poll.records</code></td>
      <td><code>500</code></td>
      <td>Hạ xuống <code>50–100</code> nếu mỗi tin gọi DB/SMTP để <code>số tin &times; thời gian &lt;&lt; max.poll.interval.ms (300000 ms)</code>.</td>
    </tr>
    <tr>
      <td><code>consumer.properties.isolation.level</code></td>
      <td><code>isolation.level</code></td>
      <td><code>read_uncommitted</code></td>
      <td>Đặt <code>read_committed</code> khi producer dùng Kafka transaction (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>).</td>
    </tr>
    <tr>
      <td><code>listener.concurrency</code> &amp; <code>ack-mode</code></td>
      <td><code>ConcurrentMessageListenerContainer</code></td>
      <td><code>1</code> &amp; <code>batch</code></td>
      <td>Giữ <code>instances &times; concurrency &le; partitions</code>; chủ động chọn <code>batch</code> hoặc <code>manual_immediate</code>.</td>
    </tr>
  </tbody>
</table>

<h4>Hai thảm hoạ kinh điển với <code>JsonDeserializer</code> của Spring (và cách chặn sạch cả hai)</h4>
<p><strong>Lưu ý phiên bản (Spring Boot 3 so với Spring Boot 4):</strong> Hai lớp <code>JsonSerializer</code> và <code>JsonDeserializer</code> trong bài này là chuẩn (dùng Jackson 2) cho <strong>Spring Boot 3.x / Spring Kafka 3.x</strong>. Từ <strong>Spring Boot 4 / Spring Kafka 4.0</strong> (chuyển sang Jackson 3), cả hai lớp trên đã bị đánh dấu <em>deprecated</em> và thay thế bằng <strong><code>JacksonJsonSerializer</code></strong> và <strong><code>JacksonJsonDeserializer</code></strong> (trong gói <code>org.springframework.kafka.support.serializer</code>). Nguyên tắc chặn <code>__TypeId__</code>, khoanh <code>trusted.packages</code> và bọc <code>ErrorHandlingDeserializer</code> giữ nguyên ở cả hai phiên bản.</p>
<p>Mặc định, <code>JsonSerializer</code> của Spring Kafka tự gắn lên mọi bản ghi gửi đi một header tên là <strong><code>__TypeId__</code></strong> chứa tên đầy đủ của lớp Java bên gửi (vd <code>vn.labflow.booking.BookingEvent</code>). Tiện ích nhỏ đó gây ra hai rắc rối lớn ngay khi lên hệ thống thật:</p>
<ol>
  <li><strong>Gãy khi giao tiếp đa dịch vụ / đa ngôn ngữ:</strong> Khi dịch vụ <strong>Node.js (KafkaJS)</strong> của chúng ta (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>) phát JSON thuần vào <code>labflow.bookings</code>, nó <em>không</em> gắn header <code>__TypeId__</code> của Java — hoặc một dịch vụ Spring khác đặt DTO ở package khác. Khi không có <code>value.default.type</code>, consumer lập tức ném lỗi ngay trong <code>poll()</code> (thiếu thông tin kiểu hoặc <code>ClassNotFoundException</code>) và làm kẹt partition nếu không bọc bảo vệ! <strong>Cách sửa:</strong> phía producer đặt <code>spring.json.add.type.headers: false</code>, còn phía consumer đặt <code>spring.json.use.type.headers: false</code> kèm kiểu đích cố định <code>spring.json.value.default.type: vn.labflow.events.BookingEvent</code>.</li>
  <li><strong>Vòng lặp tin độc (Poison Pill Loop) &amp; hiểm hoạ <code>trusted.packages: "*"</code>:</strong> Nếu một chuỗi JSON hỏng cú pháp (hoặc bản ghi thiếu <code>__TypeId__</code> mà không có default type) lọt vào partition mà bạn gắn thẳng <code>JsonDeserializer</code> vào <code>value-deserializer</code>, ngoại lệ xảy ra <em>ngay bên trong <code>poll()</code> trước khi Spring kịp gọi tới <code>@KafkaListener</code></em> — consumer kẹt cứng lặp crash vô tận đúng offset đó! Bọc ngoài bằng <strong><code>ErrorHandlingDeserializer</code></strong> (và đặt <code>spring.deserializer.value.delegate.class</code> trỏ tới <code>JsonDeserializer</code>) sẽ bắt gọn lỗi và chuyển bản ghi hỏng sang <code>CommonErrorHandler</code> (mặc định là <code>DefaultErrorHandler</code>). <strong>Cảnh báo quan trọng:</strong> <code>DefaultErrorHandler</code> mặc định <strong>không</strong> đẩy sang Dead-Letter Topic — lỗi giải tuần tự không được retry mà chỉ ghi log rồi bỏ qua (tức mất sự kiện) cho tới khi bạn cấu hình tường minh <code>DeadLetterPublishingRecoverer</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>)! Đồng thời, nếu dev lười mở <code>spring.json.trusted.packages: "*"</code> mà vẫn để <code>use.type.headers: true</code>, bất kỳ header <code>__TypeId__</code> giả mạo nào cũng điều khiển được Jackson nạp lớp tuỳ ý!</li>
</ol>

<h4>Demo 3 (mô phỏng Node.js chạy thật): Kiểm tra xung đột YAML + bảo mật <code>JsonDeserializer</code> &amp; chặn Poison Pill</h4>
<p>Chạy Demo 3 để kiểm tra bộ cấu hình YAML lỗi vs. chuẩn production và đưa 4 bản ghi — đặt trên <strong>4 partition độc lập (<code>p0..p3</code>)</strong> để đo riêng từng chế độ hỏng (nếu gộp cùng 1 partition khi không bọc <code>ErrorHandlingDeserializer</code>, bản ghi Node.js thiếu <code>__TypeId__</code> ở <code>p1</code> đã làm kẹt ngay offset 1, không bao giờ đọc tới <code>p2</code> hay <code>p3</code>!) — đi qua hai đường ống:</p>

<pre><code class="language-bash">node chay/kafka-6-1-spring-kafka/03-mo-phong-yaml-json-deserializer-bao-mat.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-6-1-spring-kafka/03-mo-phong-yaml-json-deserializer-bao-mat.mjs</span>
if (!opts.useTypeHeaders &amp;&amp; rec.headers['__TypeId__'] &amp;&amp; rec.headers['__TypeId__'] !== opts.valueDefaultType) {
  <span class="tok-comment">// use.type.headers=false: bỏ qua hoàn toàn header __TypeId__ kẻ xấu gửi tới, ép dùng DTO cố định!</span>
  stats.forgedTypeBlocked++;
}
<span class="tok-comment">// JsonDeserializer thật tắt FAIL_ON_UNKNOWN_PROPERTIES và không kiểm trường bắt buộc:</span>
<span class="tok-comment">// {"maliciousGadget":"trigger"} thành BookingEvent(null, null, null) và đi thẳng vào @KafkaListener!</span>
const dto = { bookingId: obj.bookingId ?? null, roomCode: obj.roomCode ?? null, status: obj.status ?? null };
if (dto.bookingId &amp;&amp; dto.roomCode &amp;&amp; dto.status) stats.processedOk++;
else stats.nullFieldsToListener++;</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node v22.23.3) — mô phỏng YAML spring.kafka.* &amp; bảo mật JsonDeserializer.

=== PHẦN A: KIỂM TRA CẤU HÌNH application.yml (spring.kafka.*) ===

[application-bad.yml (mặc định dễ sai)] worstBatch=400000ms (trần=300000ms) | số cảnh báo=3
  - [CẢNH BÁO] XUNG ĐỘT KHỞI ĐỘNG: enable-auto-commit=true với ack-mode=manual_immediate =&gt; Spring Kafka từ chối khởi động container (IllegalStateException: Consumer cannot be configured for auto commit for ackMode MANUAL_IMMEDIATE)
  - [CẢNH BÁO] BỎ SÓT: auto-offset-reset=latest =&gt; nhóm mới bỏ qua 12/12 sự kiện đang nằm sẵn trong topic
  - [CẢNH BÁO] REBALANCE: max-poll-records=500 x 800ms = 400000ms &gt; max.poll.interval.ms=300000ms

[application-prod.yml (chuẩn production)] worstBatch=80000ms (trần=300000ms) | số cảnh báo=0
  OK: 0 xung đột, đọc đủ 12/12 sự kiện khi khởi động nhóm mới, an toàn dưới max.poll.interval.ms.

=== PHẦN B: 4 BẢN GHI TRÊN 4 PARTITION RIÊNG (p0..p3) QUA JsonDeserializer ===
  (Tách 4 partition để đo độc lập; nếu gộp 1 partition không ErrorHandlingDeserializer, p1 đã kẹt ngay ở offset 1)

[Cấu hình LỎNG (use.type.headers=true, không default type, trusted.packages="*", KHÔNG ErrorHandlingDeserializer)]
  - Bản ghi nghiệp vụ xử lý thành công (Spring + Node.js) : 1/2
  - Lỗi thiếu header __TypeId__ (không đọc được Node.js)  : 1
  - Header __TypeId__ giả mạo LỌT QUA (nguy hiểm)         : 1
  - Header __TypeId__ giả mạo BỊ CHẶN / BỎ QUA AN TOÀN    : 0
  - Giải mã được nhưng mọi trường null (vào listener)     : 0
  - Số vòng crash trong poll() / Partition bị kẹt         : 10 (2/4: p1(Node.js), p3(PoisonPill))
  - Chuyển sang CommonErrorHandler (DLT nếu có recoverer) : 0

[Cấu hình CHUẨN (use.type.headers=false, trusted=vn.labflow.events, ErrorHandling=true)]
  - Bản ghi nghiệp vụ xử lý thành công (Spring + Node.js) : 2/2
  - Lỗi thiếu header __TypeId__ (không đọc được Node.js)  : 0
  - Header __TypeId__ giả mạo LỌT QUA (nguy hiểm)         : 0
  - Header __TypeId__ giả mạo BỊ CHẶN / BỎ QUA AN TOÀN    : 1
  - Giải mã được nhưng mọi trường null (vào listener)     : 1
  - Số vòng crash trong poll() / Partition bị kẹt         : 0 (0/4: không có)
  - Chuyển sang CommonErrorHandler (DLT nếu có recoverer) : 1</div>

<p>Đối chiếu hai kết quả (đo trên máy soạn: macOS arm64, Node v22.23.3): ở Phần A, ghép <code>enable-auto-commit=true</code> với <code>manual_immediate</code> khiến Spring Kafka chặn khởi động ngay bằng <code>IllegalStateException</code>. Ở Phần B, với cấu hình lỏng chạy trên 4 partition riêng, <strong>hai partition bị kẹt cứng trong <code>poll()</code></strong> — <code>p1(Node.js)</code> thiếu <code>__TypeId__</code> (không có default type) và <code>p3(PoisonPill)</code> JSON hỏng gây tổng cộng <code>10</code> vòng crash (<code>2/4</code> partition kẹt) — trong khi trên <code>p2</code>, header <code>__TypeId__</code> giả mạo lọt thẳng qua dấu sao (<code>forgedTypeAccepted=1</code>). Ngược lại, với YAML chuẩn production, cả sự kiện Spring Boot lẫn Node.js đều đọc trơn tru (<code>2/2</code>), header giả mạo ở <code>p2</code> bị bỏ qua an toàn nên Jackson không nạp lớp độc hại nào (<code>forgedTypeBlocked=1</code>), và <code>0/4</code> partition kẹt. <strong>Tuy nhiên hãy nhìn thật kỹ <code>p2</code>:</strong> với <code>use.type.headers=false</code>, <code>JsonDeserializer</code> thật của Spring dùng <code>ObjectMapper</code> đã tắt <code>FAIL_ON_UNKNOWN_PROPERTIES</code> và <em>không</em> kiểm tra trường bắt buộc, nên <code>{"maliciousGadget":"trigger"}</code> vẫn giải mã thành công thành một đối tượng <code>BookingEvent</code> <strong>mọi trường đều <code>null</code></strong> (<code>nullFieldsToListener=1</code>) và <strong>đi thẳng vào <code>@KafkaListener</code></strong>, <em>không</em> sang <code>CommonErrorHandler</code>! Chỉ duy nhất <code>p3(PoisonPill)</code> (JSON hỏng cú pháp) gây lỗi giải tuần tự và đi sang <code>CommonErrorHandler</code> (<code>sentToErrorHandler=1</code> — sẵn sàng đẩy sang DLT khi gắn <code>DeadLetterPublishingRecoverer</code> ở Bài 6.2). Muốn loại các payload toàn <code>null</code> hoặc thiếu trường bắt buộc, bạn bắt buộc phải tự validate — trong <em>compact constructor</em> của Java <code>record</code> (ném <code>IllegalArgumentException</code> để <code>ErrorHandlingDeserializer</code> bắt) hoặc kiểm trực tiếp bên trong <code>@KafkaListener</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Mở <code>spring.json.trusted.packages: "*"</code> trong YAML production, quên bọc <code>ErrorHandlingDeserializer</code>, tưởng <code>use.type.headers: false</code> tự kiểm trường bắt buộc, HOẶC tưởng <code>DefaultErrorHandler</code> tự đẩy bản ghi hỏng sang DLT.</strong> Chép dòng <code>trusted.packages: "*"</code> từ StackOverflow giúp tắt lỗi lúc dev, nhưng tháo bỏ hoàn toàn hàng rào danh sách package tin cậy của Spring. Hãy luôn siết <code>trusted.packages</code> về đúng package chứa DTO sự kiện (vd <code>vn.labflow.events</code>), tắt đọc type header (<code>use.type.headers: false</code> + <code>value.default.type</code>) để tương thích sạch với Node.js/Go/Python, và bọc <code>JsonDeserializer</code> trong <code>ErrorHandlingDeserializer</code>. Nhớ hai điểm tinh tế: (1) <code>JsonDeserializer</code> tắt <code>FAIL_ON_UNKNOWN_PROPERTIES</code> và không kiểm trường bắt buộc, nên một JSON hợp lệ nhưng chứa toàn khoá lạ sẽ đi thẳng vào listener dưới dạng DTO toàn <code>null</code> trừ khi bạn tự validate trong compact constructor của record hoặc ngay trong listener; và (2) mặc định <code>DefaultErrorHandler</code> chỉ ghi log rồi bỏ qua bản ghi lỗi (lỗi giải tuần tự thậm chí không retry) — bạn BẮT BUỘC cấu hình thêm <code>DeadLetterPublishingRecoverer</code> ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a> để giữ bản ghi hỏng trong Dead-Letter Topic. Ở quy mô lớn nhiều ngôn ngữ, hãy chuyển sang Avro/Protobuf kèm Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>).</p></div>

<h3>5. Mã Spring Boot + Spring Kafka hoàn chỉnh cho LabFlow (và cầu nối cho người học Node.js)</h3>
<p><em>(Các tệp YAML và mã Java thật dưới đây không chạy trong bài — cần broker Apache Kafka 4.4.0 trên máy bạn dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> cùng dự án Spring Boot/Maven; hành vi tương đương của <code>KafkaTemplate</code>, <code>ConcurrentMessageListenerContainer</code>, <code>AckMode</code> và <code>JsonDeserializer</code> đã chạy thật ở Demo 1–3 phía trên.)</em></p>

<h4>1) Tệp <code>application.yml</code> hoàn chỉnh cho dịch vụ Spring Boot 3.x / Spring Kafka 3.x của LabFlow</h4>
<p><strong>Ba lưu ý quan trọng về phiên bản và cấu hình:</strong></p>
<ul>
  <li><strong>Spring Boot 3 so với Spring Boot 4:</strong> Tệp YAML dưới đây viết cho <strong>Spring Boot 3.x / Spring Kafka 3.x</strong> với <code>JsonSerializer</code> / <code>JsonDeserializer</code>. Nếu dự án dùng <strong>Spring Boot 4 / Spring Kafka 4.0</strong>, hai lớp đó đã deprecated — hãy đổi sang <code>org.springframework.kafka.support.serializer.JacksonJsonSerializer</code> và <code>org.springframework.kafka.support.serializer.JacksonJsonDeserializer</code>.</li>
  <li><strong>Ràng buộc timeout của Kafka Producer:</strong> Kafka bắt buộc <code>delivery.timeout.ms &ge; linger.ms + request.timeout.ms</code> (trong đó <code>request.timeout.ms</code> mặc định là <code>30000 ms</code>). Nếu chỉ đặt <code>linger.ms: 10</code> kèm <code>delivery.timeout.ms: 30000</code>, Producer sẽ ném <code>ConfigException</code> và không tạo được! Bên dưới ta đặt tường minh <code>request.timeout.ms: 15000</code> và <code>delivery.timeout.ms: 35000</code> để thoả mãn <code>35000 &ge; 10 + 15000</code> và còn dư thời gian retry.</li>
  <li><strong>Khi chạy cục bộ ở profile <code>dev</code>/<code>test</code>:</strong> Mặc định gốc của Spring Boot cho <code>spring.kafka.admin.auto-create</code> là <code>true</code>, nhưng tệp YAML bên dưới chủ động đặt là <code>false</code> (trừ khi bạn truyền giá trị khác) cho an toàn trên production. Vì vậy, nếu chỉ bật profile <code>dev</code>/<code>test</code> mà không truyền biến môi trường thì bean <code>NewTopic</code> bên dưới sẽ <em>không</em> tự tạo topic <code>labflow.bookings</code>! Hãy chạy với <code>SPRING_PROFILES_ACTIVE=dev KAFKA_ADMIN_AUTO_CREATE=true ./mvnw spring-boot:run</code> (hoặc đặt <code>spring.kafka.admin.auto-create: true</code> trong <code>application-dev.yml</code>).</li>
</ul>
<pre><code class="language-yaml"><span class="tok-comment"># src/main/resources/application.yml — Dịch vụ Spring Boot 3.x / Spring Kafka 3.x của LabFlow</span>
<span class="tok-comment"># Trên Spring Boot 4 / Spring Kafka 4.0: đổi JsonSerializer/JsonDeserializer -&gt; JacksonJsonSerializer/JacksonJsonDeserializer</span>
spring:
  application:
    name: labflow-booking-service
  lifecycle:
    timeout-per-shutdown-phase: 30s <span class="tok-comment"># chờ các @KafkaListener đang chạy dở xử lý xong trước khi tắt hẳn lúc SIGTERM</span>
  kafka:
    bootstrap-servers: &#36;{KAFKA_BOOTSTRAP_SERVERS:localhost:9092}
    admin:
      auto-create: &#36;{KAFKA_ADMIN_AUTO_CREATE:false} <span class="tok-comment"># mặc định của Spring Boot là true; BẮT BUỘC đặt KAFKA_ADMIN_AUTO_CREATE=true khi chạy dev/test để tạo topic từ bean NewTopic!</span>
    producer:
      acks: all
      compression-type: lz4
      batch-size: 32768
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.springframework.kafka.support.serializer.JsonSerializer <span class="tok-comment"># Boot 4: JacksonJsonSerializer</span>
      properties:
        enable.idempotence: true
        linger.ms: 10
        request.timeout.ms: 15000  <span class="tok-comment"># mặc định Kafka là 30000 ms</span>
        delivery.timeout.ms: 35000 <span class="tok-comment"># BẮT BUỘC &gt;= linger.ms + request.timeout.ms (10 + 15000), nếu không sẽ ném ConfigException!</span>
        max.block.ms: 5000 <span class="tok-comment"># báo lỗi nhanh trên luồng HTTP thay vì treo 60s khi broker mất kết nối</span>
        spring.json.add.type.headers: false <span class="tok-comment"># không trói Node.js/dịch vụ khác vào tên package Java</span>
    consumer:
      group-id: &#36;{KAFKA_GROUP_PREFIX:dev}-labflow-notification-group
      auto-offset-reset: earliest
      enable-auto-commit: false <span class="tok-comment"># nhường quyền commit offset cho container theo AckMode</span>
      max-poll-records: 100     <span class="tok-comment"># giữ thời gian xử lý lô nhỏ hơn nhiều so với max.poll.interval.ms (300000 ms)</span>
      key-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        spring.deserializer.key.delegate.class: org.apache.kafka.common.serialization.StringDeserializer
        spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JsonDeserializer <span class="tok-comment"># Boot 4: JacksonJsonDeserializer</span>
        spring.json.use.type.headers: false
        spring.json.value.default.type: vn.labflow.events.BookingEvent
        spring.json.trusted.packages: vn.labflow.events
        max.poll.interval.ms: 300000
    listener:
      concurrency: 3 <span class="tok-comment"># 2 pod x concurrency 3 = 6 luồng khớp đúng 6 partition của labflow.bookings</span>
      ack-mode: manual_immediate
      missing-topics-fatal: false <span class="tok-comment"># tránh crash-loop lúc mới khởi động nếu topic chưa tạo kịp</span>
      observation-enabled: true   <span class="tok-comment"># phát metric Micrometer &amp; trace ngữ cảnh (Bài 9.1)</span></code></pre>

<h4>2) DTO sự kiện, bean <code>NewTopic</code> riêng cho dev và Producer dùng <code>KafkaTemplate</code></h4>
<pre><code class="language-java"><span class="tok-comment">// vn/labflow/events/BookingEvent.java — Java 21 record bất biến (KHÔNG dùng JPA entity!)</span>
package vn.labflow.events;

import java.time.Instant;

public record BookingEvent(
        String eventId,
        String bookingId,
        String roomCode,
        String studentId,
        String status,
        Instant occurredAt
) {}

<span class="tok-comment">// vn/labflow/config/KafkaTopicConfig.java — chỉ tự tạo topic ở dev/test (cần bật KAFKA_ADMIN_AUTO_CREATE=true)</span>
package vn.labflow.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.config.TopicConfig;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
@Profile({"dev", "test"})
public class KafkaTopicConfig {
    @Bean
    NewTopic labflowBookingsTopic() {
        return TopicBuilder.name("labflow.bookings")
                .partitions(6)
                .replicas(1) <span class="tok-comment">// Docker KRaft 1 node máy cá nhân (Bài 0.2); prod dùng RF=3 + min.insync.replicas=2</span>
                .config(TopicConfig.RETENTION_MS_CONFIG, "604800000")
                .build();
    }
}

<span class="tok-comment">// vn/labflow/booking/BookingEventPublisher.java — Producer dùng KafkaTemplate + CompletableFuture</span>
package vn.labflow.booking;

import java.nio.charset.StandardCharsets;
import java.util.concurrent.CompletableFuture;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.apache.kafka.clients.producer.RecordMetadata;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;
import vn.labflow.events.BookingEvent;

@Component
public class BookingEventPublisher {
    private static final Logger log = LoggerFactory.getLogger(BookingEventPublisher.class);
    private final KafkaTemplate&lt;String, BookingEvent&gt; kafkaTemplate;

    public BookingEventPublisher(KafkaTemplate&lt;String, BookingEvent&gt; kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public CompletableFuture&lt;SendResult&lt;String, BookingEvent&gt;&gt; publish(BookingEvent event, String correlationId) {
        ProducerRecord&lt;String, BookingEvent&gt; record =
                new ProducerRecord&lt;&gt;("labflow.bookings", event.bookingId(), event);
        record.headers()
                .add("x-event-type", event.status().getBytes(StandardCharsets.UTF_8))
                .add("x-correlation-id", correlationId.getBytes(StandardCharsets.UTF_8));

        CompletableFuture&lt;SendResult&lt;String, BookingEvent&gt;&gt; future = kafkaTemplate.send(record);
        future.whenComplete((result, ex) -&gt; {
            if (ex != null) {
                log.error("Failed to publish booking event key={} eventId={}", event.bookingId(), event.eventId(), ex);
            } else {
                RecordMetadata meta = result.getRecordMetadata();
                log.info("Published key={} topic={} partition={} offset={}",
                        event.bookingId(), meta.topic(), meta.partition(), meta.offset());
            }
        });
        return future;
    }
}</code></pre>

<h4>3) Consumer <code>@KafkaListener</code> với <code>groupId</code> tường minh, đọc header, xử lý idempotent và ack <code>MANUAL_IMMEDIATE</code></h4>
<pre><code class="language-java"><span class="tok-comment">// vn/labflow/notification/NotificationKafkaConsumer.java</span>
package vn.labflow.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;
import vn.labflow.events.BookingEvent;

@Component
public class NotificationKafkaConsumer {
    private static final Logger log = LoggerFactory.getLogger(NotificationKafkaConsumer.class);
    private final NotificationService notificationService;

    public NotificationKafkaConsumer(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @KafkaListener(
            id = "labflow-notification-listener",
            topics = "labflow.bookings",
            groupId = "&#36;{KAFKA_GROUP_PREFIX:dev}-labflow-notification-group",
            concurrency = "&#36;{labflow.kafka.notification-concurrency:3}"
    )
    public void onBookingEvent(
            @Payload BookingEvent event,
            @Header(KafkaHeaders.RECEIVED_KEY) String key,
            @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
            @Header(KafkaHeaders.OFFSET) long offset,
            @Header(name = "x-correlation-id", required = false) String correlationId,
            Acknowledgment ack
    ) {
        log.info("Received key={} p={} offset={} corrId={} status={}",
                key, partition, offset, correlationId, event.status());

        <span class="tok-comment">// Ghi DB kèm khoá chống trùng (Bài 4.2): an toàn tuyệt đối nếu bị giao lại sau khi sập</span>
        notificationService.recordAndNotifyIdempotently(event);

        <span class="tok-comment">// Chỉ commit offset SAU KHI tác dụng phụ thành công (và nhớ gọi trên mọi nhánh không lỗi!)</span>
        ack.acknowledge();
    }
}</code></pre>

<div class="callout warn"><p><strong>Lưu ý — Mã LabFlow ở Mục 5 hiện chưa có DLT!</strong> Cấu hình phía trên đã bọc <code>ErrorHandlingDeserializer</code> để bản ghi hỏng không làm kẹt partition, nhưng <strong>chưa</strong> khai báo bean <code>DeadLetterPublishingRecoverer</code>. Chỉ riêng <code>DefaultErrorHandler</code> mặc định sẽ <em>không</em> retry lỗi giải tuần tự (ghi log rồi bỏ qua ngay), còn các lỗi khác (như máy chủ SMTP chết) sẽ thử tổng 10 lần liền nhau rồi cũng ghi log và bỏ qua — <strong>tức làm mất sự kiện</strong>. Ta sẽ lắp <code>DeadLetterPublishingRecoverer</code>, backoff và <code>@RetryableTopic</code> ngay ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>.</p></div>

<div class="callout ok"><p><strong>Cầu nối tư duy cho người quen Node.js:</strong> Nếu bạn quen Express/TypeScript, hãy đối chiếu Spring Kafka với những gì sắp viết ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3 (Node.js với KafkaJS)</a>: <code>KafkaTemplate.send()</code> trả về <code>CompletableFuture&lt;SendResult&gt;</code> tương đương <code>producer.send()</code> trả về <code>Promise</code>; <code>@KafkaListener</code> + <code>ConcurrentMessageListenerContainer</code> tương đương việc bạn tự lắp <code>consumer.run({ eachMessage })</code> kèm xử lý tắt êm <code>SIGTERM</code>; và <code>concurrency = "3"</code> của Spring mở 3 luồng JVM thật trong cùng 1 tiến trình, còn Node.js đơn luồng chủ yếu mở rộng theo partition bằng cách chạy nhiều tiến trình/container. Nhờ ta đã đặt <code>spring.json.add.type.headers: false</code> và <code>use.type.headers: false</code>, dịch vụ Spring Boot và dịch vụ Node.js của LabFlow có thể trao đổi sự kiện JSON UTF-8 mượt mà trên cùng một topic <code>labflow.bookings</code>!</p></div>

<h3>6. "Nếu… thì sao", bằng chứng thực tế có nguồn, bài học từ cuongthai.com và góc kẻ xấu</h3>

<h4>Bốn tình huống "Nếu… thì sao"</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nếu #1</span><span class="lz-t">Gọi <code>kafkaTemplate.send()</code> ngay trong <code>@Transactional</code> của JPA thì sao?</span><span class="lz-d">Nếu DB rollback ngay sau đó, bạn phát ra <strong>Sự kiện ma (Phantom Event)</strong> (Demo 1 Phần C: <code>dbRows=0, kafkaEvents=1</code>). Với nghiệp vụ quan trọng, hãy dùng mẫu Outbox (<a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Nếu #2</span><span class="lz-t">Kubernetes tự tăng từ 2 lên 6 pod khi <code>concurrency=3</code> và <code>P=6</code> thì sao?</span><span class="lz-d"><code>6 &times; 3 = 18</code> luồng tranh nhau <code>6</code> partition ⇒ <strong>12 luồng ngồi chơi</strong> và phát sinh rebalance thừa. Luôn giữ <code>maxReplicas &times; concurrency &le; partitions</code> (bạn sẽ học kỹ về tự động mở rộng pod ở <a href="/courses/kubernetes">Kubernetes</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Nếu #3</span><span class="lz-t">Listener ném ngoại lệ (SMTP chết hoặc JSON hỏng) thì sao?</span><span class="lz-d">Nhờ bọc <code>ErrorHandlingDeserializer</code>, Spring chuyển bản ghi sang <code>CommonErrorHandler</code> (mặc định là <code>DefaultErrorHandler</code>) — nhưng mặc định nó <strong>không</strong> đẩy sang DLT! Lỗi giải tuần tự không được retry (chỉ log rồi bỏ qua); lỗi khác (như SMTP chết) thử tổng 10 lần liền nhau rồi cũng log và bỏ qua, <strong>tức mất sự kiện</strong>. Bạn phải cấu hình <code>DeadLetterPublishingRecoverer</code> (hoặc <code>@RetryableTopic</code>) ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a> để đẩy lỗi sang DLT.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu #4</span><span class="lz-t">Cùng một ứng dụng Spring phải đọc cả <code>labflow.bookings</code> lẫn <code>labflow.equipment.state</code> với 2 DTO khác nhau thì sao?</span><span class="lz-d">Đừng ép chung một <code>value.default.type</code> toàn cục cho mọi topic! Hãy tạo các bean <code>ConcurrentKafkaListenerContainerFactory</code> riêng theo từng DTO (gắn qua <code>containerFactory = "..."</code> trên <code>@KafkaListener</code>), hoặc dùng Schema Registry với Avro/Protobuf (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>).</span></div>
</div>

<h4>Bằng chứng thực tế ở hệ thống lớn (có nguồn chính thống)</h4>
<ul>
  <li><strong>Cloudflare (24/01/2023) — <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>:</strong> Khi chạy ứng dụng Kafka trên Kubernetes, Cloudflare phát hiện kiểm tra sống (liveness probe) kiểu cũ — chỉ xem client còn kết nối tới broker không — đã đánh giá một <strong>consumer bị kẹt cứng là "vẫn khoẻ"</strong>! Họ đổi sang theo dõi xem committed offset / consumer lag có thực sự tiến lên hay không để Kubernetes tự khởi động lại consumer bị treo. Trong Spring Kafka, bài học này trúng phóc hai lỗi ta vừa đo: quên <code>ack.acknowledge()</code> trên các bản ghi đuôi hoặc nhánh bỏ qua liên tục ở chế độ <code>MANUAL_IMMEDIATE</code> (Demo 2 Bẫy 2, khiến committed offset ngừng nhích lên) hoặc luồng listener treo vào I/O không timeout trong khi Spring Boot Actuator vẫn trả <code>HTTP 200 UP</code>!</li>
  <li><strong>Cloudflare (19/07/2022) — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>:</strong> Vận hành Kafka trên production từ năm 2014 với 14 cụm và khoảng 330 node, cụm "Messagebus" của Cloudflare quy định chặt <strong>một kiểu thông điệp Protobuf duy nhất cho mỗi topic</strong> và bọc thư viện client chuẩn dùng chung. Điều này khẳng định nguyên tắc cấu hình YAML của ta: không trộn đa hình lớp Java bằng <code>__TypeId__</code> vào chung một topic, mà chốt rõ một hợp đồng dữ liệu mỗi topic.</li>
</ul>

<div class="note-ct"><strong>Bài học đối chiếu từ sự cố thật của cuongthai.com:</strong>
<ul>
  <li><strong>Ngưỡng cắt ~100–125 giây của Cloudflare (lỗi <code>524</code>):</strong> Trên cuongthai.com, request HTTP nào chạy quá ~100–125 giây sẽ bị Cloudflare cắt bằng lỗi <code>524</code>. Ở Spring Boot, nếu giữ nguyên mặc định <code>max.block.ms=60000</code> và <code>delivery.timeout.ms=120000</code> rồi gọi <code>kafkaTemplate.send().get()</code> không timeout ngay trong Controller, một sự cố broker có thể kéo request vượt thẳng mốc 524 — đó là lý do tệp YAML của ta siết <code>max.block.ms: 5000</code> và đẩy việc nặng sang xử lý bất đồng bộ.</li>
  <li><strong>Sự cố hay gặp (dev chạy nhầm khoá thật lên production):</strong> Chạy dev/test trên máy cá nhân với khoá Cloudflare R2 và cấu hình email thật từng để lại tệp rác trên bucket production và bắn email thật ra ngoài. Với Spring Kafka, cắm nhầm <code>bootstrap-servers</code> trong <code>application.yml</code> máy dev vào cụm production với <strong>cùng <code>group-id</code></strong> còn nguy hiểm hơn: máy laptop của bạn gia nhập Consumer Group thật, kích hoạt rebalance, cướp nửa số partition và nuốt mất một nửa đơn hàng thật của hệ thống! Luôn tách biến môi trường <code>KAFKA_BOOTSTRAP_SERVERS</code>, gắn tiền tố môi trường vào <code>group-id</code> và khoá bằng ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</li>
</ul>
</div>

<h4>Góc kẻ xấu (các kịch bản tấn công giả định &amp; cách phòng)</h4>
<ul>
  <li><strong>Kịch bản giả định 1 — Giả mạo header <code>__TypeId__</code>:</strong> Nếu một dịch vụ bị chiếm quyền (hoặc producer trái phép trên cụm mở) ghi bản ghi mang header <code>__TypeId__: javax.management.BadAttributeValueExpException</code> vào topic mà consumer Spring mở <code>use.type.headers=true</code> và <code>spring.json.trusted.packages="*"</code>, Jackson sẽ cố phân giải lớp không tin cậy (Demo 3 đo <code>forgedTypeAccepted=1</code>). <em>Cách phòng:</em> đặt <code>spring.json.use.type.headers=false</code>, cố định <code>spring.json.value.default.type</code>, khoanh hẹp <code>trusted.packages</code> và phân quyền ghi theo topic bằng SASL/ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</li>
  <li><strong>Kịch bản giả định 2 — Tấn công làm tê liệt partition bằng Poison Pill JSON hỏng:</strong> Kẻ xấu chỉ cần bơm một chuỗi JSON sai cú pháp (<code>{bookingId: BROKEN_JSON</code>) vào partition là có thể khoá cứng hoàn toàn partition đó nếu consumer quên bọc <code>ErrorHandlingDeserializer</code> (Demo 3: <code>p3(PoisonPill)</code> kẹt cứng trong vòng lặp <code>poll()</code>). <em>Cách phòng:</em> luôn bọc cả key lẫn value deserializer trong <code>ErrorHandlingDeserializer</code> và cấu hình giới hạn retry + <code>DeadLetterPublishingRecoverer</code> sang Dead-Letter Topic (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>).</li>
  <li><strong>Kịch bản giả định 3 — Lộ mật khẩu SASL trong <code>application.yml</code> đẩy lên Git:</strong> Ghi cứng <code>spring.kafka.properties.sasl.jaas.config</code> vào kho mã nguồn mở đường cho bất kỳ ai đọc được repo bơm sự kiện giả hoặc hút dữ liệu cá nhân từ topic. <em>Cách phòng:</em> chỉ nạp mật khẩu qua biến môi trường / trình quản lý bí mật (secret manager) và cấp quyền ACL riêng theo từng dịch vụ.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Tắt tự động tạo topic trên production (<code>spring.kafka.admin.auto-create: false</code>):</strong> Khai báo <code>@Bean NewTopic</code> bằng <code>TopicBuilder</code> rất tiện cho máy dev và bài test, nhưng trên production các đội quản lý topic bằng mã hạ tầng (Terraform / GitOps — bạn sẽ học kỹ ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>) có code review rõ số partition, <code>RF=3</code>, <code>min.insync.replicas=2</code> và retention.</li>
  <li><strong>Chuẩn hoá cấu hình Kafka dùng chung cho toàn bộ microservice:</strong> Công ty Java thường đóng gói một starter nội bộ hoặc tệp YAML chuẩn để mọi đội đều thừa hưởng sẵn cấu hình an toàn (<code>acks=all</code>, <code>enable.idempotence=true</code>, <code>enable-auto-commit=false</code>, <code>ErrorHandlingDeserializer</code>, <code>spring.json.add.type.headers=false</code>, bật Micrometer observation).</li>
  <li><strong>Tắt êm (graceful shutdown) &amp; cảnh báo kẹt offset:</strong> Bật <code>server.shutdown=graceful</code> cùng <code>spring.lifecycle.timeout-per-shutdown-phase</code> để các <code>@KafkaListener</code> đang xử lý dở kịp commit offset trước khi Kubernetes gửi <code>SIGKILL</code> — giảm thiểu xử lý trùng lúc deploy cuốn chiếu. Kết hợp giám sát consumer lag và tốc độ tiến triển committed offset (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
  <li><strong>Test tích hợp cấu hình Spring Kafka bằng Kafka thật trong CI:</strong> Đừng chỉ tin mock unit test cho YAML, deserializer hay <code>AckMode</code> — hãy chạy test tích hợp với container Kafka thật qua Testcontainers (<a href="/courses/spring-boot/learn?lessonSlug=sb-11-4-testcontainers">Spring Boot 11.4</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "<code>@EventListener</code> khác gì <code>@KafkaListener</code> trong Spring Boot?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <code>@EventListener</code> chỉ truyền đối tượng Java trong bộ nhớ của một tiến trình JVM (sập app là mất, không đi qua mạng sang dịch vụ khác). <code>@KafkaListener</code> khởi chạy consumer group kéo bản ghi byte bền vững theo partition từ cụm Kafka bên ngoài, cho phép nhiều dịch vụ độc lập xử lý song song và đọc lại lịch sử khi cần.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao Spring Kafka phải tạo một <code>KafkaConsumer</code> riêng cho từng luồng <code>concurrency</code> thay vì dùng chung một consumer?" → Vì <code>KafkaConsumer</code> của Apache Kafka không an toàn đa luồng (not thread-safe); mỗi luồng trong <code>ConcurrentMessageListenerContainer</code> bắt buộc giữ riêng một consumer và nhóm partition được chia.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nói <code>@KafkaListener</code> chỉ là "<code>@EventListener</code> chạy bất đồng bộ", bỏ quên độ bền qua lần khởi động lại, consumer group và giao tiếp liên dịch vụ.</li>
    </ul>
  </li>
  <li><strong>Junior — "Topic có 6 partition, ta chạy 3 pod Spring Boot với <code>concurrency=4</code>. Thực tế có bao nhiêu luồng đọc tin?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Chỉ có đúng <strong>6</strong> luồng đọc tin (<code>min(3 &times; 4, 6) = 6</code>); <strong>6</strong> luồng còn lại ngồi chơi hoàn toàn vì mỗi partition trong một consumer group chỉ giao cho tối đa một consumer tại một thời điểm.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu 1 partition bị nghẽn do gánh 80% lượng tin, tăng <code>concurrency</code> có giúp xử lý nhanh hơn không?" → Không! Partition nóng (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>) không thể giải bằng cách thêm luồng consumer; phải sửa lại cách chọn partition key.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Trả lời "12 luồng chia nhau đọc xoay vòng 6 partition" (nhầm mô hình partition của Kafka với hàng đợi việc của RabbitMQ).</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 năm) — "Phân biệt <code>AckMode.BATCH</code> với <code>AckMode.MANUAL_IMMEDIATE</code>, và vì sao bắt buộc phải bọc <code>ErrorHandlingDeserializer</code> quanh <code>JsonDeserializer</code>?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Spring Kafka tắt <code>enable.auto.commit</code> của Kafka gốc và để container tự commit theo <code>AckMode</code>. <code>BATCH</code> (mặc định) commit một lần sau khi xử lý hết cả lô <code>poll()</code> (nhanh, nhưng sập giữa lô sẽ xử lý trùng nhiều tin); <code>MANUAL_IMMEDIATE</code> commit ngay lúc code của bạn gọi <code>ack.acknowledge()</code> sau khi ghi DB xong. Phải bọc <code>ErrorHandlingDeserializer</code> vì nếu để trần <code>JsonDeserializer</code>, JSON hỏng sẽ ném lỗi ngay trong <code>poll()</code> trước khi vào tới listener, làm partition rơi vào vòng lặp crash vô tận thay vì chuyển cho <code>CommonErrorHandler</code> (và đẩy sang DLT khi đã cấu hình <code>DeadLetterPublishingRecoverer</code>).</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Điều gì xảy ra nếu bạn quên gọi <code>ack.acknowledge()</code> ở một nhánh <code>if</code> trong <code>MANUAL_IMMEDIATE</code>?" → Vì Kafka chỉ commit một vị trí duy nhất (<code>offset + 1</code>), một lần ack sau đó sẽ bao luôn bản ghi bị bỏ qua phía trước; nhưng các bản ghi quên ack nằm ở cuối sau lần ack cuối cùng (hoặc partition chỉ gặp nhánh không bao giờ ack) sẽ làm offset commit dừng lại, gây đọc lặp sau khi khởi động lại và giữ lag treo.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Tưởng đặt <code>enable-auto-commit: true</code> chung với <code>AckMode.MANUAL_IMMEDIATE</code> sẽ tự commit nền — thực tế Spring Kafka từ chối khởi động container ngay với <code>IllegalStateException: Consumer cannot be configured for auto commit for ackMode MANUAL_IMMEDIATE</code>!</li>
    </ul>
  </li>
  <li><strong>Senior (3+ năm) — "Trong Spring Boot, dịch vụ lưu đơn vào PostgreSQL rồi gọi <code>kafkaTemplate.send()</code> ngay trong <code>@Transactional</code>. Lên production sẽ hỏng thế nào, sửa ra sao — và làm sao để consumer JSON của Spring nói chuyện an toàn với dịch vụ Node.js?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Gọi <code>kafkaTemplate.send()</code> trong giao dịch CSDL gây lỗi <strong>Dual-Write</strong>: nếu DB rollback sau khi Kafka đã nhận tin thì sinh Sự kiện ma (Phantom Event); ngược lại nếu DB commit xong mà Kafka lỗi thì mất sự kiện. Cách sửa triệt để là mẫu <strong>Transactional Outbox</strong> (ghi nguyên tử cùng giao dịch DB + Debezium CDC hoặc bộ chuyển tiếp outbox — <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) kết hợp consumer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>). Để Spring và Node.js tương thích an toàn, tắt phụ thuộc header <code>__TypeId__</code> (<code>add.type.headers=false</code>, <code>use.type.headers=false</code>, cố định <code>value.default.type</code> theo topic, thu hẹp <code>trusted.packages</code>, tuyệt đối không dùng <code>"*"</code>), hoặc chuẩn hoá bằng Schema Registry (Avro/Protobuf).</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Sao không dùng giao dịch phân tán XA 2 pha nối PostgreSQL với Kafka?" → Kafka không hỗ trợ XA 2PC với RDBMS bên ngoài (transaction của Kafka ở <a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a> chỉ nằm gọn trong Kafka); Outbox + consumer idempotent tránh khoá phân tán và chịu lỗi tốt hơn nhiều.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Tưởng gắn <code>@Transactional</code> lên hàm gọi <code>KafkaTemplate</code> sẽ tự rollback được bản ghi trên Kafka, hoặc khuyên đặt <code>trusted.packages: "*"</code> để "chạy cho nhanh".</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Kiểm chứng bắt lỗi callback so với Fire-and-Forget ở Demo 1:</strong> Chạy lệnh <code>FAIL_KEY=BK-602 java chay/kafka-6-1-spring-kafka/01-mo-phong-kafka-template.java</code>. Quan sát Phần A bắt gọn và ghi log lỗi broker từ chối <code>BK-602</code> trong handler của <code>CompletableFuture</code>, còn ở Phần B mã nghiệp vụ bắt được <code>0</code> lỗi và thất lạc 1 bản ghi khỏi luồng nghiệp vụ (nhớ rằng ở Spring Kafka thật, <code>LoggingProducerListener</code> mặc định vẫn ghi log lỗi, nhưng mã nghiệp vụ không biết để retry hay bù).</li>
  <li><strong>Tính <code>concurrency</code> cho topic 12 partition và dời điểm sập ở Demo 2:</strong> Chạy lệnh <code>PARTITIONS=12 INSTANCES=3 CONCURRENCY=5 CRASH_AT_INDEX=8 node chay/kafka-6-1-spring-kafka/02-mo-phong-listener-container-concurrency-ackmode.mjs</code>. Xem kịch bản <code>3 pod x concurrency=5</code> dư bao nhiêu luồng rảnh và khi sập ở <code>offset=8</code> thì <code>AckMode.BATCH</code> xử lý trùng bao nhiêu lần so với <code>MANUAL_IMMEDIATE</code>.</li>
  <li><strong>Tái hiện lỗi mất tương thích Node.js và cảnh báo rebalance ở Demo 3:</strong> Chạy lệnh <code>USE_TYPE_HEADERS=true TRUSTED_PACKAGES=vn.labflow.events WRAP_ERROR_HANDLING=true MAX_POLL_RECORDS=400 AVG_PROCESS_MS=800 node chay/kafka-6-1-spring-kafka/03-mo-phong-yaml-json-deserializer-bao-mat.mjs</code>. Quan sát bật <code>use.type.headers=true</code> (không có default type) làm sự kiện Node.js trên <code>p1</code> bị lỗi thiếu <code>__TypeId__</code> (dù <code>trusted.packages=vn.labflow.events</code> vẫn chặn được header giả mạo trên <code>p2</code>), và xem vì sao <code>400 &times; 800 ms</code> vượt trần <code>max.poll.interval.ms</code>.</li>
  <li><strong>Thiết kế consumer Spring thứ hai cho LabFlow:</strong> Viết ra giấy (hoặc vào repo LabFlow của bạn) annotation <code>@KafkaListener</code> và phần YAML cho <code>AuditKafkaConsumer</code> độc lập đọc <code>labflow.bookings</code> (<code>P=6</code>, chạy trên 3 pod), commit theo lô và không phụ thuộc header <code>__TypeId__</code>. Kiểm tra: <code>groupId</code> và <code>concurrency</code> phải đặt bằng bao nhiêu?</li>
</ol>
<p><strong>Đạt khi:</strong> Bước 1 in <code>ackOk=2 | loggedErr=1</code> ở Phần A và <code>(unhandledLost): 1</code> ở Phần B; Bước 2 in <code>12</code> luồng hoạt động / <code>3</code> luồng rảnh (<code>20 ms</code>) cho <code>3 pod x concurrency=5</code> và <code>8</code> lần xử lý trùng với <code>AckMode.BATCH</code> so với <code>0</code> ở <code>MANUAL_IMMEDIATE</code>; Bước 3 in <code>1/2</code> thành công, <code>1</code> lỗi thiếu <code>__TypeId__</code>, <code>0</code> header giả mạo lọt qua, <code>0/4</code> partition kẹt, <code>3</code> bản ghi sang <code>CommonErrorHandler</code>, và <code>worstBatch=320000ms</code> kích hoạt <code>1</code> cảnh báo REBALANCE trên <code>application-prod.yml</code>; và Bước 4 đặt <code>groupId</code> riêng (vd <code>&#36;{KAFKA_GROUP_PREFIX}-labflow-audit-group</code>) cùng <code>concurrency=2</code> (<code>3 &times; 2 = 6</code> luồng, 0 luồng rảnh).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">KafkaTemplate&lt;K, V&gt; (khuôn mẫu gửi Kafka)</span><span class="v">Bean producer cấp cao của Spring bọc một <code>KafkaProducer</code> dùng chung an toàn đa luồng và trả về <code>CompletableFuture&lt;SendResult&lt;K, V&gt;&gt;</code>.</span></div>
  <div class="kv"><span class="k">@KafkaListener (trình nghe Kafka khai báo)</span><span class="v">Annotation của Spring gắn một phương thức Java vào một hoặc nhiều topic Kafka bên trong listener container tự quản.</span></div>
  <div class="kv"><span class="k">ConcurrentMessageListenerContainer (bộ chứa listener đồng thời)</span><span class="v">Container quản lý <code>N</code> luồng consumer con (<code>concurrency = N</code>), mỗi luồng sở hữu riêng một đối tượng <code>KafkaConsumer</code>.</span></div>
  <div class="kv"><span class="k">AckMode (chế độ xác nhận offset)</span><span class="v">Chiến lược commit offset do container Spring Kafka điều phối (<code>BATCH</code>, <code>RECORD</code>, <code>MANUAL</code>, <code>MANUAL_IMMEDIATE</code>, <code>TIME</code>, <code>COUNT</code>), thay cho <code>enable.auto.commit</code>.</span></div>
  <div class="kv"><span class="k">ErrorHandlingDeserializer (bộ giải tuần tự bắt lỗi)</span><span class="v">Lớp bọc ngoài deserializer để bắt gọn lỗi dữ liệu hỏng và chuyển sang <code>CommonErrorHandler</code> (và sang DLT khi gắn <code>DeadLetterPublishingRecoverer</code>) thay vì làm kẹt partition trong vòng lặp crash.</span></div>
  <div class="kv"><span class="k">Header __TypeId__ &amp; trusted.packages (nhãn kiểu &amp; gói tin cậy)</span><span class="v">Header mang tên lớp Java và danh sách package được phép giải mã của Spring JSON; nên tắt type header và không bao giờ mở <code>"*"</code> trên production để an toàn và tương thích đa ngôn ngữ.</span></div>
  <div class="kv"><span class="k">KafkaAdmin &amp; NewTopic (quản trị topic tự động)</span><span class="v">Cơ chế bean Spring tự tạo topic khi kết nối broker — tiện cho dev/test, trên production thường tắt để quản lý bằng IaC/GitOps.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><code>KafkaAutoConfiguration</code> của Spring Boot tự dựng <code>KafkaTemplate</code>, <code>ProducerFactory</code>, <code>ConsumerFactory</code> và <code>ConcurrentKafkaListenerContainerFactory</code> trực tiếp từ cấu hình YAML <code>spring.kafka.*</code>.</li>
  <li><code>KafkaTemplate</code> tái sử dụng một <code>KafkaProducer</code> an toàn đa luồng và trả về <code>CompletableFuture&lt;SendResult&lt;K, V&gt;&gt;</code>; luôn gắn xử lý lỗi, đặt timeout rõ ràng nếu chờ trên luồng HTTP và tránh gọi <code>send()</code> trong <code>@Transactional</code> của DB (dùng Outbox để không sinh Sự kiện ma).</li>
  <li>Mỗi luồng <code>concurrency</code> của <code>@KafkaListener</code> sở hữu một <code>KafkaConsumer</code> riêng; luôn giữ <code>số pod &times; concurrency &le; số partition</code> để không lãng phí luồng rảnh, và đặt <code>groupId</code> riêng cho từng chức năng độc lập.</li>
  <li>Spring Kafka tắt <code>enable.auto.commit</code> và commit qua <code>AckMode</code> (mặc định <code>BATCH</code>; chọn <code>MANUAL_IMMEDIATE</code> khi cần ack tường minh <em>sau</em> khi ghi DB trên mọi nhánh không lỗi).</li>
  <li>Trong YAML production, đặt <code>auto-offset-reset: earliest</code> cho consumer nghiệp vụ, giữ ràng buộc <code>delivery.timeout.ms &ge; linger.ms + request.timeout.ms</code>, hạ <code>max-poll-records</code> an toàn dưới <code>max.poll.interval.ms</code>, bọc <code>JsonDeserializer</code> (hoặc <code>JacksonJsonDeserializer</code> trên Boot 4) bằng <code>ErrorHandlingDeserializer</code>, tắt phụ thuộc <code>__TypeId__</code> để tương thích Node.js và tuyệt đối không đặt <code>trusted.packages: "*"</code>.</li>
  <li>Tiếp theo ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>, ta gắn <code>DeadLetterPublishingRecoverer</code> vào <code>DefaultErrorHandler</code>, cấu hình backoff retry và <code>@RetryableTopic</code> để sự kiện lỗi đi vào Dead-Letter Topic thay vì bị log rồi bỏ qua.</li>
</ul>

<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka — Tài liệu tham khảo chính thức</span><span class="lc-sub">Tài liệu gốc về KafkaTemplate, @KafkaListener, AckMode, JsonDeserializer và ErrorHandlingDeserializer.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka 4.x — Bảng cấu hình Producer &amp; Consumer</span><span class="lc-sub">Đối chiếu giá trị mặc định chính xác của acks, enable.idempotence, linger.ms, max.poll.records và max.poll.interval.ms.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Tự động khởi động lại consumer Kafka bị kẹt (2023)</span><span class="lc-sub">Vì sao kiểm tra kết nối không phát hiện consumer bị treo và cách theo dõi tiến triển committed offset để xử lý.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Dùng Apache Kafka xử lý 1 nghìn tỉ tin nhắn (2022)</span><span class="lc-sub">Kinh nghiệm thực tế về việc ép một kiểu thông điệp rõ ràng mỗi topic và chuẩn hoá thư viện client dùng chung.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu Transactional Outbox</span><span class="lc-sub">Cách loại bỏ hoàn toàn lỗi Dual-Write và Sự kiện ma khi vừa ghi PostgreSQL vừa phát sự kiện Kafka.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.2 — Error handling and retries in Spring|||6.2 — Xử lý lỗi và thử lại trong Spring",
      slug: "kafka-6-2-spring-loi",
      type: "LESSON",
      isFreePreview: true,
      description: "Làm chủ xử lý lỗi và thử lại trong Spring for Apache Kafka: DefaultErrorHandler, DeadLetterPublishingRecoverer, @RetryableTopic, @DltHandler và vận hành DLT an toàn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.2 · Kafka with Spring Boot and Node.js</span>
<h2>Spring Kafka silently drops failed records by default — until you wire DefaultErrorHandler, DeadLetterPublishingRecoverer, or @RetryableTopic</h2>
<p class="lead">At the end of <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>, we wrapped LabFlow's <code>JsonDeserializer</code> inside <code>ErrorHandlingDeserializer</code> so malformed JSON would stop freezing partitions — and left one critical warning open: Spring Kafka's default <code>DefaultErrorHandler</code> does <strong>not</strong> send failed records to a Dead-Letter Topic (DLT); it logs and skips them, quietly losing events. In this lesson you will trace Spring Kafka's 5-layer error pipeline, configure <strong><code>DefaultErrorHandler</code></strong> with exponential backoff, exception classification, and <strong><code>DeadLetterPublishingRecoverer</code></strong>, automate non-blocking retry topics with <strong><code>@RetryableTopic</code></strong> and <strong><code>@DltHandler</code></strong>, run three real Java 21 and Node.js simulations, and upgrade LabFlow's Spring Boot consumer for production resilience.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/spring-boot/learn?lessonSlug=sb-5-2-exception-handler-spring">Spring Boot 5.2 — Centralized error handling with ProblemDetail</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 — Message queues with RabbitMQ</a>, and <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2 — Retries, backoff and timeouts</a>: you already know how <code>@RestControllerAdvice</code> handles HTTP errors, how Spring AMQP uses RabbitMQ dead-letter exchanges (DLX), and why exponential backoff prevents retry storms. We will <strong>not</strong> repeat HTTP error controllers, RabbitMQ DLX, or generic retry theory here — instead, we go straight into <strong>Spring for Apache Kafka's concrete error-handling machinery</strong>: <code>DefaultErrorHandler</code>, <code>DeadLetterPublishingRecoverer</code>, <code>@RetryableTopic</code>, <code>@DltHandler</code>, and DLT header hygiene.</p></div>
<p>Building directly on Kafka's general ordering, retry-topic, and DLT principles from <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>, let us see how Spring for Apache Kafka wires every piece in Java.</p>

<h3>1. Why <code>@RestControllerAdvice</code> cannot save a Kafka consumer — and Spring Kafka's 5-layer error pipeline</h3>
<p>Think of an HTTP REST controller like a bank counter with a customer standing right in front of you: when a request fails validation or a downstream service times out, <code>@RestControllerAdvice</code> hands back an HTTP <code>400</code> or <code>503</code> immediately and the transaction ends. A <code>@KafkaListener</code> is nothing like a bank counter — it is a <strong>parcel conveyor belt inside a sorting warehouse</strong>. The producer walked away seconds or hours ago; there is no HTTP client waiting for a response. When a broken parcel falls off the belt (a malformed JSON payload, a missing <code>roomCode</code>, or a temporarily down SMTP server), your container must make one of three concrete decisions: (1) pause the belt briefly and retry in place (<strong><code>DefaultErrorHandler</code></strong>), (2) divert the parcel onto a side conveyor belt with a timer so healthy parcels keep flowing (<strong><code>@RetryableTopic</code></strong>), or (3) move it into the "undeliverable mail" tray with a diagnostic slip attached (<strong>Dead-Letter Topic — DLT</strong>).</p>

<p>In modern Spring for Apache Kafka (3.x and 4.x), <strong><code>DefaultErrorHandler</code></strong> is the standard implementation of <code>CommonErrorHandler</code> (it completely replaced the legacy <code>SeekToCurrentErrorHandler</code>, which was removed in Spring Kafka 3.0). Whenever either deserialization or your <code>@KafkaListener</code> throws an exception (review Java checked vs. unchecked exceptions in <a href="/courses/spring-boot/learn?lessonSlug=sb-1-4-exception-java">Spring Boot 1.4</a>), the record travels through five distinct layers:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Deserializer Shield</span><span class="lz-v"><code>ErrorHandlingDeserializer</code> catches malformed bytes inside <code>poll()</code>, attaches a <code>DeserializationException</code> header holding the raw <code>byte[]</code>, and passes a <code>null</code> payload onward instead of crashing the poll loop.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Listener Container</span><span class="lz-v"><code>KafkaMessageListenerContainer</code> invokes your <code>@KafkaListener</code> method; if it throws — or if a deserialization error header is present — control immediately jumps to <code>CommonErrorHandler</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Error Classifier</span><span class="lz-v"><code>DefaultErrorHandler</code> inspects the exception type: built-in fatal types (like <code>DeserializationException</code>) and your <code>addNotRetryableExceptions(...)</code> skip straight to recovery with <code>0</code> retries.</span></div>
  <div class="lz-layer"><span class="lz-k">4. BackOff &amp; Seek</span><span class="lz-v">For retryable exceptions, <code>DefaultErrorHandler</code> seeks the consumer back to the failed offset, waits according to <code>FixedBackOff</code> or <code>ExponentialBackOffWithMaxRetries</code>, and re-invokes the listener.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Record Recoverer</span><span class="lz-v">Once retries are exhausted (or skipped), <code>ConsumerRecordRecoverer</code> runs. Default = log and skip (data loss!). Production = <code>DeadLetterPublishingRecoverer</code> writes the record + <code>kafka_dlt-*</code> headers to DLT before committing the offset.</span></div>
</div>

<p>Notice one subtle superpower of Layer 4 when you use <code>AckMode.BATCH</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>): if a poll returns 100 records (<code>offset 0..99</code>) and <code>offset 50</code> throws an exception, <code>DefaultErrorHandler</code> commits offsets <code>0..49</code> that already succeeded and seeks <em>only</em> from <code>offset 50</code> onward — so your consumer does not needlessly reprocess the first 50 healthy records on every retry!</p>

<h3>2. <code>DefaultErrorHandler</code> and <code>DeadLetterPublishingRecoverer</code>: blocking retries, classification, and the <code>setVerifyPartition(false)</code> DLT partition trap</h3>
<p>Out of the box, if you register no custom <code>CommonErrorHandler</code> bean, Spring Boot installs a bare <code>DefaultErrorHandler</code> with two dangerous defaults:</p>
<ol>
  <li><strong>Default <code>BackOff</code> is <code>FixedBackOff(0L, 9L)</code>:</strong> that means <strong>1 initial attempt + 9 retries = 10 total attempts with <code>0 ms</code> delay</strong> between them! If your downstream SMTP gateway hiccups for 2 seconds, all 10 attempts burn through in a few milliseconds and fail.</li>
  <li><strong>Default recoverer only logs and skips:</strong> after the 10th failure — or immediately on the 1st failure for non-retryable exceptions (by default Spring Kafka treats <code>DeserializationException</code>, <code>MessageConversionException</code>, <code>ConversionException</code>, <code>MethodArgumentResolutionException</code>, <code>NoSuchMethodException</code>, and <code>ClassCastException</code> as non-retryable) — the bare recoverer writes an error log and advances the offset. <strong>Your event is permanently lost from the processing pipeline.</strong></li>
</ol>

<p>To make <code>DefaultErrorHandler</code> production-ready for blocking retries, you wire three pieces together:</p>
<ul>
  <li><strong>Bounded exponential backoff:</strong> Use <code>ExponentialBackOffWithMaxRetries(int maxRetries)</code> (e.g., <code>maxRetries = 3</code>, <code>initialInterval = 500 ms</code>, <code>multiplier = 2.0</code>, <code>maxInterval = 5000 ms</code>). Watch the off-by-one nuance: both <code>FixedBackOff(interval, maxAttempts)</code> and <code>ExponentialBackOffWithMaxRetries(maxRetries)</code> count <strong>retries only</strong> — setting <code>3</code> yields <strong>4 total executions</strong> (1 initial + 3 retries)!</li>
  <li><strong>Explicit exception classification:</strong> Call <code>errorHandler.addNotRetryableExceptions(InvalidBookingException.class, IllegalArgumentException.class)</code> so deterministic business/validation errors skip straight to DLT with <code>0</code> wasted retries.</li>
  <li><strong><code>DeadLetterPublishingRecoverer</code> + safe destination resolver:</strong> Publishes the failed record to a Dead-Letter Topic while preserving the original key, raw bytes (pulling raw bytes directly from <code>DeserializationException.getData()</code> when deserialization failed), and attaching diagnostic <code>kafka_dlt-*</code> headers.</li>
</ul>

<p><strong>The DLT partition-mismatch nuance &amp; <code>setVerifyPartition(false)</code> trap:</strong> In Spring Kafka 3.x and 4.x, <code>DeadLetterPublishingRecoverer</code> defaults to sending failed records to <code>&lt;original-topic&gt;-dlt</code> (the same lowercase <code>-dlt</code> suffix used by <code>@RetryableTopic</code>; older Spring Kafka 2.x used uppercase <code>.DLT</code>) at the <strong>exact same partition number</strong> (<code>cr.partition()</code>). What if LabFlow creates <code>labflow.bookings</code> with <strong>6 partitions</strong>, while <code>labflow.bookings-dlt</code> only has Kafka's default <strong>1 partition</strong> (<code>num.partitions=1</code>)? By default, <code>DeadLetterPublishingRecoverer</code> ships with <strong><code>verifyPartition = true</code></strong>: before publishing, Spring inspects DLT partition metadata, logs a <code>WARN</code> that partition <code>4</code> or <code>5</code> does not exist, automatically switches the target partition to <strong><code>-1</code></strong> (key-based partitioning), and <strong>still publishes</strong> the record to the DLT. The partition-stalling trap happens specifically when someone disables that check with <strong><code>recoverer.setVerifyPartition(false)</code></strong> (for example, to skip extra <code>partitionsFor()</code> metadata lookups) on an under-partitioned DLT: any failure on partitions <code>1..5</code> then targets a non-existent DLT partition, throws inside recovery, leaves the offset uncommitted, and freezes the main partition! <strong>Fix:</strong> create the DLT with <code>&ge;</code> the source topic's partition count, OR keep <code>verifyPartition = true</code> / pass an explicit <code>destinationResolver</code> returning <code>new TopicPartition(r.topic() + "-dlt", -1)</code> (which avoids both the <code>setVerifyPartition(false)</code> crash and repeated <code>WARN</code> fallbacks).</p>

<h4>Demo 1 (real runnable Java 21 simulation): Default vs. hardened <code>DefaultErrorHandler</code>, <code>verifyPartition=true</code> fallback, and the <code>setVerifyPartition(false)</code> trap</h4>
<p>Run this standalone Java 21 simulation (no external JARs required) to compare five configurations across a 6-record LabFlow batch containing healthy events, a transient SMTP error (2 failures before recovery), a permanent <code>InvalidBookingException</code> on partition <code>4</code>, and a raw malformed JSON <code>DeserializationException</code> on partition <code>5</code>:</p>

<pre><code class="language-bash">java chay/kafka-6-2-spring-loi/01-mo-phong-default-error-handler.java</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/kafka-6-2-spring-loi/01-mo-phong-default-error-handler.java</span>
String dltTopic = rec.topic() + "-dlt";
int targetPartition = customResolverUseMinusOne ? -1 : rec.partition();
if (targetPartition &gt;= dltTopicPartitions &amp;&amp; !verifyPartition) {
    recoverErrors++;
    System.out.printf("  [LỖI RECOVER -&gt; KẸT PARTITION] p=%d offset=%d key=%s | setVerifyPartition(false) nhưng %s chỉ có %d partition, không có partition=%d!%n",
            rec.partition(), rec.offset(), rec.key(), dltTopic, dltTopicPartitions, targetPartition);
} else {
    if (targetPartition &gt;= dltTopicPartitions) {
        <span class="tok-comment">// Spring Kafka 3.3+/4.x default: verifyPartition=true -&gt; log WARN and fall back to -1</span>
        fallbackWarns++;
        targetPartition = -1;
    }
    int actualPart = targetPartition == -1
            ? Math.floorMod(rec.key().hashCode(), dltTopicPartitions)
            : targetPartition;
    byte[] bytesToSave = (ex instanceof DeserializationException de) ? de.rawData : rec.rawBytes();
    dltLog.add(new DltRecord(dltTopic, actualPart, rec.key(),
            Base64.getEncoder().encodeToString(bytesToSave), dltHeaders));
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (Mac OS X aarch64, Java 21.0.9) — mô phỏng Spring DefaultErrorHandler &amp; DeadLetterPublishingRecoverer.
Tham số: MAX_RETRIES=3 | TRANSIENT_FAILS=2 | DLT_PARTITIONS_BAD=1 | thời điểm=2026-12-27T14:20:47.966321Z

=== KỊCH BẢN A: DefaultErrorHandler mặc định (FixedBackOff 0ms x 9 retry, KHÔNG có DeadLetterPublishingRecoverer) ===
  [OK] p=0 offset=0 key=BK-701 sau 1 lần thử
  [OK] p=1 offset=0 key=BK-702 sau 3 lần thử
  [OK] p=2 offset=0 key=BK-703 sau 1 lần thử
  [LOG &amp; SKIP -&gt; MẤT TIN] p=4 offset=0 key=BK-704 | lỗi=InvalidBookingException | tổng thử=10
  [LOG &amp; SKIP -&gt; MẤT TIN] p=5 offset=0 key=BK-705 | lỗi=DeserializationException | tổng thử=1
  [OK] p=3 offset=0 key=BK-706 sau 1 lần thử
  Tổng kết: succeeded=4 | dltEvents=0 | lostEvents=2 | recoverErrors=0 | fallbackWarns=0 | wastedRetries=9 | simBackoffMs=0

=== KỊCH BẢN B: Cấu hình CHUẨN (ExponentialBackOff 500ms x2 maxRetries=3 + addNotRetryable + DLT 6 partition) ===
  [OK] p=0 offset=0 key=BK-701 sau 1 lần thử
  [OK] p=1 offset=0 key=BK-702 sau 3 lần thử
  [OK] p=2 offset=0 key=BK-703 sau 1 lần thử
  [-&gt; DLT] labflow.bookings-dlt p=4 | key=BK-704 | lỗi=InvalidBookingException | tổng thử=1 | bytesGốc=29B
  [-&gt; DLT] labflow.bookings-dlt p=5 | key=BK-705 | lỗi=DeserializationException | tổng thử=1 | bytesGốc=22B
  [OK] p=3 offset=0 key=BK-706 sau 1 lần thử
  Tổng kết: succeeded=4 | dltEvents=2 | lostEvents=0 | recoverErrors=0 | fallbackWarns=0 | wastedRetries=0 | simBackoffMs=1500
  Mẫu DLT cuối: topic=labflow.bookings-dlt p=5 key=BK-705 rawBase64=e2Jvb2tpbmdJZDpCUk9LRU5fSlNPTg== headers={kafka_dlt-original-topic=labflow.bookings, kafka_dlt-original-partition=5, kafka_dlt-original-offset=0, kafka_dlt-exception-fqcn=MoPhongDefaultErrorHandler$DeserializationException, kafka_dlt-exception-message=Unexpected character 'b' at pos 1}

=== KỊCH BẢN C1 (BẪY): DLT chỉ có 1 partition + setVerifyPartition(false) + giữ partition gốc (p=4, p=5) ===
  [OK] p=0 offset=0 key=BK-701 sau 1 lần thử
  [OK] p=1 offset=0 key=BK-702 sau 3 lần thử
  [OK] p=2 offset=0 key=BK-703 sau 1 lần thử
  [LỖI RECOVER -&gt; KẸT PARTITION] p=4 offset=0 key=BK-704 | setVerifyPartition(false) nhưng labflow.bookings-dlt chỉ có 1 partition, không có partition=4!
  [LỖI RECOVER -&gt; KẸT PARTITION] p=5 offset=0 key=BK-705 | setVerifyPartition(false) nhưng labflow.bookings-dlt chỉ có 1 partition, không có partition=5!
  [OK] p=3 offset=0 key=BK-706 sau 1 lần thử
  Tổng kết: succeeded=4 | dltEvents=0 | lostEvents=0 | recoverErrors=2 | fallbackWarns=0 | wastedRetries=0 | simBackoffMs=1500

=== KỊCH BẢN C2 (MẶC ĐỊNH 3.3+): DLT chỉ có 1 partition + verifyPartition=true (mặc định -&gt; WARN và tự đổi sang -1) ===
  [OK] p=0 offset=0 key=BK-701 sau 1 lần thử
  [OK] p=1 offset=0 key=BK-702 sau 3 lần thử
  [OK] p=2 offset=0 key=BK-703 sau 1 lần thử
  [WARN verifyPartition=true] labflow.bookings-dlt không có partition=4 (chỉ có 1) -&gt; tự đổi sang partition=-1 (băm theo key)
  [-&gt; DLT] labflow.bookings-dlt p=0 | key=BK-704 | lỗi=InvalidBookingException | tổng thử=1 | bytesGốc=29B
  [WARN verifyPartition=true] labflow.bookings-dlt không có partition=5 (chỉ có 1) -&gt; tự đổi sang partition=-1 (băm theo key)
  [-&gt; DLT] labflow.bookings-dlt p=0 | key=BK-705 | lỗi=DeserializationException | tổng thử=1 | bytesGốc=22B
  [OK] p=3 offset=0 key=BK-706 sau 1 lần thử
  Tổng kết: succeeded=4 | dltEvents=2 | lostEvents=0 | recoverErrors=0 | fallbackWarns=2 | wastedRetries=0 | simBackoffMs=1500
  Mẫu DLT cuối: topic=labflow.bookings-dlt p=0 key=BK-705 rawBase64=e2Jvb2tpbmdJZDpCUk9LRU5fSlNPTg== headers={kafka_dlt-original-topic=labflow.bookings, kafka_dlt-original-partition=5, kafka_dlt-original-offset=0, kafka_dlt-exception-fqcn=MoPhongDefaultErrorHandler$DeserializationException, kafka_dlt-exception-message=Unexpected character 'b' at pos 1}

=== KỊCH BẢN C3 (SỬA GỌN): DLT chỉ có 1 partition + custom resolver trả partition=-1 (băm theo key, 0 WARN) ===
  [OK] p=0 offset=0 key=BK-701 sau 1 lần thử
  [OK] p=1 offset=0 key=BK-702 sau 3 lần thử
  [OK] p=2 offset=0 key=BK-703 sau 1 lần thử
  [-&gt; DLT] labflow.bookings-dlt p=0 | key=BK-704 | lỗi=InvalidBookingException | tổng thử=1 | bytesGốc=29B
  [-&gt; DLT] labflow.bookings-dlt p=0 | key=BK-705 | lỗi=DeserializationException | tổng thử=1 | bytesGốc=22B
  [OK] p=3 offset=0 key=BK-706 sau 1 lần thử
  Tổng kết: succeeded=4 | dltEvents=2 | lostEvents=0 | recoverErrors=0 | fallbackWarns=0 | wastedRetries=0 | simBackoffMs=1500
  Mẫu DLT cuối: topic=labflow.bookings-dlt p=0 key=BK-705 rawBase64=e2Jvb2tpbmdJZDpCUk9LRU5fSlNPTg== headers={kafka_dlt-original-topic=labflow.bookings, kafka_dlt-original-partition=5, kafka_dlt-original-offset=0, kafka_dlt-exception-fqcn=MoPhongDefaultErrorHandler$DeserializationException, kafka_dlt-exception-message=Unexpected character 'b' at pos 1}</div>

<p>Read the counts closely (measured on the authoring machine: macOS arm64, Java 21.0.9 — deterministic counts on any machine):</p>
<ul>
  <li><strong>Scenario A (Spring default):</strong> <code>BK-704</code> (<code>InvalidBookingException</code>) burned <strong>9 wasted retries</strong> (<code>10</code> total tries at <code>0 ms</code> interval), then both <code>BK-704</code> and <code>BK-705</code> vanished into logs (<code>lostEvents=2 | dltEvents=0</code>).</li>
  <li><strong>Scenario B (Hardened):</strong> <code>BK-702</code> recovered on attempt 3 after <code>500 + 1000 = 1500 ms</code> of simulated exponential backoff; both permanent errors jumped straight to <code>labflow.bookings-dlt</code> with <strong>0 wasted retries</strong> (<code>wastedRetries=0 | lostEvents=0 | dltEvents=2</code>), preserving the exact 22-byte broken JSON (<code>e2Jvb2tpbmdJZDpCUk9LRU5fSlNPTg==</code> = <code>{bookingId:BROKEN_JSON</code>) and all five <code>kafka_dlt-*</code> headers!</li>
  <li><strong>Scenarios C1 vs. C2 vs. C3:</strong> With a 1-partition DLT, calling <code>setVerifyPartition(false)</code> in C1 caused both <code>p=4</code> and <code>p=5</code> to fail recovery (<code>recoverErrors=2 | dltEvents=0</code>). With Spring Kafka 3.3+'s default <code>verifyPartition=true</code> in C2, Spring logged <code>WARN</code> and fell back to <code>partition=-1</code>, still delivering both records to partition <code>0</code> (<code>recoverErrors=0 | fallbackWarns=2 | dltEvents=2</code>). Returning <code>partition = -1</code> explicitly in C3 routed both cleanly onto partition <code>0</code> with <code>0</code> warnings (<code>recoverErrors=0 | fallbackWarns=0 | dltEvents=2</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming <code>DefaultErrorHandler</code> pushes to DLT automatically, using the 1-arg <code>DelegatingByTypeSerializer</code> constructor, OR calling <code>setVerifyPartition(false)</code> on an under-partitioned DLT.</strong> First, without an explicit <code>DeadLetterPublishingRecoverer</code> bean, Spring Kafka silently logs and discards failed records after retries finish. Second, when <code>ErrorHandlingDeserializer</code> catches broken JSON, <code>DeadLetterPublishingRecoverer</code> publishes a raw <strong><code>byte[]</code></strong> (from <code>DeserializationException.getData()</code>), whereas business exceptions publish your Java DTO (<strong><code>BookingEvent</code></strong>)! If you pass a <code>JsonSerializer</code>-only template, Jackson double-encodes <code>byte[]</code> as Base64 or fails; and if you use the 1-argument constructor <code>new DelegatingByTypeSerializer(delegates)</code>, it only checks <em>exact</em> class equality (<code>assignable = false</code>), so <code>BookingEvent</code> does <strong>not</strong> match <code>Object.class</code> and throws <code>SerializationException</code> — blocking business errors from reaching DLT! Always pass <strong><code>new DelegatingByTypeSerializer(delegates, true)</code></strong> with a <strong><code>LinkedHashMap</code></strong> putting <code>byte[].class</code> <em>before</em> <code>Object.class</code> (or supply separate per-type templates). Third, leave <code>verifyPartition = true</code> (default) or return <code>partition = -1</code> in <code>destinationResolver</code> — disabling it via <code>setVerifyPartition(false)</code> when the DLT has fewer partitions than the main topic stalls recovery!</p></div>

<h3>3. <code>@RetryableTopic</code> and <code>@DltHandler</code>: non-blocking retry topics in a single annotation</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>, you learned why blocking retries hurt throughput: because Kafka tracks only one committed offset per partition, retrying one slow event on the main consumer thread stalls every healthy event sitting behind it (<strong>head-of-line blocking</strong>). Building multi-tier retry topics by hand — separate consumers, due-at headers, <code>consumer.pause()</code>, and scheduled <code>resume()</code> — takes hundreds of error-prone lines. <strong>Spring for Apache Kafka automates the entire non-blocking retry topology with two annotations: <code>@RetryableTopic</code> and <code>@DltHandler</code>.</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Main topic (<code>labflow.bookings</code>)</span><span class="lz-d">Listener throws a retryable error (e.g., <code>TransientSmtpException</code>). Spring immediately forwards the record to <code>-retry-1000</code> and commits the main offset — healthy events keep flowing at full speed.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Retry tier 1 (<code>-retry-1000</code>)</span><span class="lz-d">A dedicated managed consumer reads the record and checks header <code>retry_topic-backoff-timestamp</code>. If not due yet, Spring calls <code>consumer.pause()</code> (keeping heartbeats alive) and calls <code>resume()</code> when due.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Retry tiers 2 &amp; 3 (<code>-retry-2000</code>, <code>-retry-4000</code>)</span><span class="lz-d">Each tier has a fixed delay so records arrive in due-time FIFO order. Still failing? Forward to the next tier until <code>attempts</code> runs out.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">DLT (<code>-dlt</code>) + <code>@DltHandler</code></span><span class="lz-d">Exhausted records — and any exception listed in <code>exclude</code> — land in <code>labflow.bookings-dlt</code>, triggering your <code>@DltHandler</code> method to log, persist an incident row, and alert on-call.</span></div>
</div>

<h4>Key attributes of <code>@RetryableTopic</code> (and the Spring Kafka 3 vs. 4 note)</h4>
<table>
  <thead>
    <tr>
      <th>Attribute</th>
      <th>What it controls</th>
      <th>Production guidance &amp; gotcha</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>attempts</code></td>
      <td><strong>Total attempts including the first run on the main topic</strong> (default <code>"3"</code> = 1 main + 2 retry topics).</td>
      <td><strong>Opposite of <code>FixedBackOff</code>!</strong> Setting <code>attempts = "4"</code> creates 3 retry topics (equivalent to <code>maxRetries = 3</code> in <code>DefaultErrorHandler</code>).</td>
    </tr>
    <tr>
      <td><code>backoff</code></td>
      <td>Delay schedule (e.g., <code>@Backoff(delay = 1000, multiplier = 2.0, maxDelay = 10000)</code>).</td>
      <td>Uses <code>org.springframework.retry.annotation.Backoff</code> in Spring Kafka 3.x (Spring Boot 3); Spring Kafka 4.0 replaces it with Spring Kafka's own <code>org.springframework.kafka.annotation.BackOff</code>.</td>
    </tr>
    <tr>
      <td><code>topicSuffixingStrategy</code></td>
      <td>How retry topics are named: <code>SUFFIX_WITH_DELAY_VALUE</code> (default: <code>-retry-1000</code>, <code>-retry-2000</code>) or <code>SUFFIX_WITH_INDEX_VALUE</code> (<code>-retry-0</code>, <code>-retry-1</code>).</td>
      <td><code>SUFFIX_WITH_INDEX_VALUE</code> is easier to keep stable in Terraform/GitOps when you later tune delay intervals without renaming topics!</td>
    </tr>
    <tr>
      <td><code>sameIntervalTopicReuseStrategy</code></td>
      <td><code>SINGLE_TOPIC</code> (default) vs. <code>MULTIPLE_TOPICS</code> when consecutive retries share the same delay (fixed delay or capped at <code>maxDelay</code>). Replaces legacy <code>fixedDelayTopicStrategy</code> removed by 3.3.</td>
      <td>Keep default <code>SINGLE_TOPIC</code> to avoid spawning redundant retry topics and consumer containers when intervals repeat; choose <code>MULTIPLE_TOPICS</code> only if you need per-attempt topic isolation.</td>
    </tr>
    <tr>
      <td><code>dltStrategy</code></td>
      <td><strong><code>ALWAYS_RETRY_ON_ERROR</code> (default)</strong>, <code>FAIL_ON_ERROR</code>, or <code>NO_DLT</code>.</td>
      <td><strong>Explicitly set <code>dltStrategy = DltStrategy.FAIL_ON_ERROR</code></strong> and write a safe, non-throwing <code>@DltHandler</code> — leaving the default <code>ALWAYS_RETRY_ON_ERROR</code> can loop a failing DLT record endlessly!</td>
    </tr>
    <tr>
      <td><code>autoCreateTopics</code></td>
      <td>Whether Spring registers <code>NewTopic</code> beans for retry/DLT topics via <code>KafkaAdmin</code> (default <code>"true"</code>).</td>
      <td>Set <code>"false"</code> in production (or inject via property <code>&#36;{labflow.kafka.auto-create:false}</code>) and pre-create every retry/DLT topic in IaC/Terraform!</td>
    </tr>
    <tr>
      <td><code>exclude</code> / <code>include</code></td>
      <td>Exception classes routed straight to DLT (<code>exclude</code>) or allowed to retry (<code>include</code>).</td>
      <td>Always put validation/deserialization errors in <code>exclude</code> so poison pills skip all retry hops.</td>
    </tr>
    <tr>
      <td><code>kafkaTemplate</code></td>
      <td>Bean name of the <code>KafkaTemplate</code> used to publish to retry topics and DLT (defaults to Boot's primary <code>KafkaTemplate</code> bean, <strong>not</strong> <code>DefaultErrorHandler</code>'s recoverer).</td>
      <td>If your primary producer only uses <code>JsonSerializer</code> (as in Lesson 6.1), raw <code>byte[]</code> from <code>DeserializationException</code> gets Base64-encoded in <code>-dlt</code>! Point this to a shared <code>retryDltKafkaTemplate</code> bean using <code>DelegatingByTypeSerializer(delegates, true)</code>.</td>
    </tr>
  </tbody>
</table>

<h4>Choosing between <code>DefaultErrorHandler</code> (Blocking) and <code>@RetryableTopic</code> (Non-Blocking)</h4>
<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th><code>DefaultErrorHandler</code> (Blocking Retry)</th>
      <th><code>@RetryableTopic</code> (Non-Blocking Retry Topics)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Per-key ordering</td>
      <td><strong>Strictly preserved</strong> inside the partition.</td>
      <td><strong>Broken across main &amp; retry topics</strong> (requires Version Guard / monotonic state!).</td>
    </tr>
    <tr>
      <td>Head-of-line blocking</td>
      <td>Yes — stalls all subsequent records in that partition while retrying.</td>
      <td><strong>None</strong> — main partition moves on immediately.</td>
    </tr>
    <tr>
      <td>Max safe retry window</td>
      <td>Short (seconds overall to avoid head-of-line blocking; because <code>DefaultErrorHandler</code> seeks and lets the container <code>poll()</code> again between retries, <code>max.poll.interval.ms</code> limits each individual attempt's processing + backoff, not the total sum).</td>
      <td>Long (minutes or hours across tiered retry topics).</td>
    </tr>
    <tr>
      <td>Topic &amp; thread overhead</td>
      <td>Low: 1 main topic + 1 DLT + 1 listener container.</td>
      <td>Higher: 1 main + <em>N</em> retry topics + 1 DLT + dedicated consumer containers for each.</td>
    </tr>
    <tr>
      <td>Best fit in LabFlow</td>
      <td><strong>Room booking state / fine ledger</strong> where <code>v1</code> must never overwrite <code>v2</code>.</td>
      <td><strong>Email/SMS/webhook notifications</strong> where delaying 1 student must never stall 500 others.</td>
    </tr>
  </tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Strict per-key order required (payments, balances, booking state)</div><div class="lz-nsub">Use <code>DefaultErrorHandler</code> with short exponential backoff (e.g., 500 ms &rarr; 1 s &rarr; 2 s) + <code>DeadLetterPublishingRecoverer</code> + <code>addNotRetryableExceptions</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Independent side effects / long retries (email, push, partner webhooks)</div><div class="lz-nsub">Use <code>@RetryableTopic</code> + <code>@DltHandler</code> + <code>exclude</code> for fatal errors, and add a DB Version Guard if two versions of the same key can race.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Total downstream outage (PostgreSQL or SMTP gateway 100% down)</div><div class="lz-nsub">Neither blocking retries nor retry topics fix a dead database — combine a circuit breaker with <code>KafkaListenerEndpointRegistry.getListenerContainer(id).pause()</code> and <code>resume()</code> once healthy!</div></div></div>
</div>

<h4>Demo 2 (real runnable Node.js simulation): <code>DefaultErrorHandler</code> vs. <code>@RetryableTopic</code> (head-of-line wait &amp; out-of-order overwrite)</h4>
<p>Run Demo 2 to see both the <code>maxRetries</code> vs. <code>attempts</code> mapping and exact head-of-line waiting / version-overwrite counts on an 8-event LabFlow stream (<code>BK-701</code> v1 fails SMTP twice, <code>BK-701</code> v2 arrives cleanly right behind it, and <code>BK-707</code> triggers an excluded <code>InvalidBookingException</code>):</p>

<pre><code class="language-bash">node chay/kafka-6-2-spring-loi/02-mo-phong-retryable-topic-vs-blocking.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-6-2-spring-loi/02-mo-phong-retryable-topic-vs-blocking.mjs</span>
function applyState(db, ev, useVersionGuard) {
  const cur = db.get(ev.key);
  if (useVersionGuard &amp;&amp; cur &amp;&amp; ev.ver &lt; cur.ver) {
    return { applied: false, staleSkipped: true, overwrite: false };
  }
  const overwrite = Boolean(cur &amp;&amp; ev.ver &lt; cur.ver);
  db.set(ev.key, { ver: ev.ver, state: ev.state });
  return { applied: true, staleSkipped: false, overwrite };
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node v22.23.3) — mô phỏng DefaultErrorHandler vs @RetryableTopic.
Tham số: ATTEMPTS=4 (tổng số lần thử) | TRANSIENT_FAILS=2 | FIRST_DELAY_MS=1000ms

=== PHẦN A: ĐỐI CHIẾU THAM SỐ DỄ NHẦM &amp; CHUỖI TOPIC @RetryableTopic ===
  FixedBackOff / ExponentialBackOffWithMaxRetries(maxRetries=3) =&gt; tổng 4 lần thử (1 gốc + 3 retry)
  @RetryableTopic(attempts="4")                                  =&gt; tổng 4 lần thử (1 topic chính + 3 retry topic)
  Chuỗi topic tự sinh: labflow.bookings -&gt; labflow.bookings-retry-1000 -&gt; labflow.bookings-retry-2000 -&gt; labflow.bookings-retry-4000 -&gt; labflow.bookings-dlt

=== PHẦN B: SO SÁNH 3 CHẾ ĐỘ TRÊN LÔ 8 SỰ KIỆN (BK-701 v1 lỗi tạm, BK-701 v2 sạch, BK-707 exclude) ===
Chế độ                                            | Tin sạch bị chặn | Tổng chờ đầu hàng | BK-701 cuối           | Ghi đè ngược | Bỏ bản cũ | Vào DLT
--------------------------------------------------+------------------+-------------------+-----------------------+--------------+-----------+--------
DefaultErrorHandler (Blocking, maxRetries=3)      |                6 |           18000ms | BOOKING_CANCELLED(v2) |            0 |         0 |       1
@RetryableTopic (attempts=4) KHÔNG Version Guard  |                0 |               0ms | BOOKING_CREATED(v1)   |            1 |         0 |       1
@RetryableTopic (attempts=4) + Version Guard      |                0 |               0ms | BOOKING_CANCELLED(v2) |            0 |         1 |       1

=== PHẦN C: CHI TIẾT BẢN GHI VÀO @DltHandler (CHẾ ĐỘ 3) ===
  [@DltHandler] key=BK-707 | nguyên nhân=InvalidBookingException | số bước retry đã đi qua=0</div>

<p>Look at how sharply the numbers separate the three strategies (measured on macOS arm64, Node v22.23.3 — deterministic counts):</p>
<ul>
  <li><strong>Blocking <code>DefaultErrorHandler</code>:</strong> Protected <code>BK-701</code>'s final state (<code>BOOKING_CANCELLED(v2)</code>, <code>outOfOrderOverwrites=0</code>), but stalled all <strong>6</strong> healthy events sitting behind <code>BK-701</code> v1 for <code>3000 ms</code> each (<code>totalHeadOfLineWaitMs=18000ms</code>)!</li>
  <li><strong><code>@RetryableTopic</code> without Version Guard:</strong> Dropped head-of-line delay to <strong><code>0 ms</code></strong> and routed excluded <code>BK-707</code> straight to <code>@DltHandler</code> with <code>retryHops=0</code> — but when <code>BK-701</code> v1 returned from <code>-retry-2000</code>, it overwrote the newer cancellation back to <code>BOOKING_CREATED(v1)</code> (<code>outOfOrderOverwrites=1</code>)!</li>
  <li><strong><code>@RetryableTopic</code> + Version Guard:</strong> Zero blocking (<code>0 ms</code>), zero corruption (<code>outOfOrderOverwrites=0</code>, <code>staleSkipped=1</code>), final state cleanly stays <code>BOOKING_CANCELLED(v2)</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Slapping <code>@RetryableTopic</code> onto every listener without checking ordering, <code>autoCreateTopics</code>, or container fan-out.</strong> First, <code>@RetryableTopic</code> breaks per-key ordering whenever a newer event for the same key finishes on the main topic before an older event returns from a retry topic — always guard state updates with a monotonic version check (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>). Second, leaving <code>autoCreateTopics = "true"</code> in production either fails against broker ACLs (no <code>CREATE</code> permission) or silently spawns topics with default <code>RF=1</code> and <code>num.partitions=1</code>! Third, every <code>@RetryableTopic(attempts = "4")</code> listener spawns <strong>4 additional topics and 4 additional listener containers</strong> (3 retry + 1 DLT) — putting it carelessly on 30 topics multiplies your consumer threads and broker partitions by 5&times;!</p></div>

<h3>4. Operating Dead-Letter Topics in Spring: diagnostic headers, safe <code>@DltHandler</code>, and header-bloat-free replay</h3>
<p>A Dead-Letter Topic is an <strong>actionable incident inbox, not a trash can</strong>. Every record sent to DLT by Spring Kafka carries rich diagnostic headers (constants in <code>org.springframework.kafka.support.KafkaHeaders</code>) so on-call engineers can root-cause failures without hunting blindly across log files:</p>

<table>
  <thead>
    <tr>
      <th>Spring DLT Header</th>
      <th>Constant in <code>KafkaHeaders</code></th>
      <th>Diagnostic value</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>kafka_dlt-original-topic</code></td>
      <td><code>DLT_ORIGINAL_TOPIC</code></td>
      <td>Exact source topic where the event failed (essential when multiple topics share a DLT).</td>
    </tr>
    <tr>
      <td><code>kafka_dlt-original-partition</code></td>
      <td><code>DLT_ORIGINAL_PARTITION</code></td>
      <td>Original partition number (helps detect partition-specific skew or poison pills).</td>
    </tr>
    <tr>
      <td><code>kafka_dlt-original-offset</code></td>
      <td><code>DLT_ORIGINAL_OFFSET</code></td>
      <td>Exact offset in the source log for audit correlation and deduplication.</td>
    </tr>
    <tr>
      <td><code>kafka_dlt-original-consumer-group</code></td>
      <td><code>DLT_ORIGINAL_CONSUMER_GROUP</code></td>
      <td>Which service / consumer group failed — crucial when 4 groups read <code>labflow.bookings</code>.</td>
    </tr>
    <tr>
      <td><code>kafka_dlt-exception-fqcn</code></td>
      <td><code>DLT_EXCEPTION_FQCN</code></td>
      <td>Fully qualified Java exception class name — primary filter key for safe selective replay!</td>
    </tr>
    <tr>
      <td><code>kafka_dlt-exception-message</code></td>
      <td><code>DLT_EXCEPTION_MESSAGE</code></td>
      <td>Human-readable error message (keep PII out of exception messages!).</td>
    </tr>
    <tr>
      <td><code>kafka_dlt-exception-stacktrace</code></td>
      <td><code>DLT_EXCEPTION_STACKTRACE</code></td>
      <td>Stack trace bytes — useful for debugging, but dangerous if left unstripped across repeated retries/replays!</td>
    </tr>
  </tbody>
</table>

<h4>Three rules for <code>@DltHandler</code> and safe Spring DLT replay</h4>
<ol>
  <li><strong>Keep <code>@DltHandler</code> lightweight and non-throwing:</strong> Inside <code>@DltHandler</code>, log structured fields, persist an audit row to PostgreSQL (<code>dlt_incident_audit</code>), and increment a Micrometer counter tagged by <code>exceptionFqcn</code> (remember <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-1-loi-khong-phai-log">Observability 7.1 — An error is not a log line</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">9.1 — An alert is a promise to wake someone up</a>). Never call the broken downstream SMTP/HTTP service directly inside <code>@DltHandler</code>!</li>
  <li><strong>Strip previous <code>kafka_dlt-*</code> exception headers on retry/replay:</strong> Kafka allows <em>duplicate header keys</em> on the same record. If a record cycles through DLT &rarr; replay &rarr; failure &rarr; DLT five times without stripping old exception headers, every cycle appends another multi-kilobyte <code>kafka_dlt-exception-stacktrace</code> until the record hits Kafka's <code>max.message.bytes</code> ceiling and fails to produce! In Spring Kafka, keep <code>DeadLetterPublishingRecoverer.setStripPreviousExceptionHeaders(true)</code> (default in modern Spring Kafka) and strip old <code>kafka_dlt-*</code> headers inside your replay tool before republishing.</li>
  <li><strong>Replay selectively with a hard <code>x-replay-count</code> cap:</strong> Never replay an entire DLT blindly! Filter strictly by <code>kafka_dlt-exception-fqcn</code> (e.g., replay only <code>SmtpTimeoutException</code> once the mail provider recovers, leaving <code>DeserializationException</code> and <code>InvalidBookingException</code> in DLT for manual inspection) and refuse any record whose <code>x-replay-count &ge; MAX_REPLAY</code> to prevent ping-pong loops.</li>
</ol>

<h4>Demo 3 (real runnable Node.js simulation): <code>@DltHandler</code> metrics, stacktrace header bloat, and filtered replay</h4>
<p>Run Demo 3 to observe <code>@DltHandler</code> grouping 5 DLT records by exception class, measure header growth over 5 replay rounds with <code>strip=false</code> vs. <code>strip=true</code>, and execute a filtered replay capped at <code>MAX_REPLAY=2</code>:</p>

<pre><code class="language-bash">node chay/kafka-6-2-spring-loi/03-mo-phong-dlt-handler-va-replay-spring.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-6-2-spring-loi/03-mo-phong-dlt-handler-va-replay-spring.mjs</span>
if (FILTER_EXCEPTION !== 'ALL' &amp;&amp; fqcn !== FILTER_EXCEPTION) {
  skippedByFilter++;
  continue;
}
if (curReplay &gt;= MAX_REPLAY) {
  skippedByMaxReplay++;
  continue;
}
let outHeaders = Object.entries(m.headers).filter(([k]) =&gt; k !== 'x-replay-count');
if (STRIP_OLD_HEADERS) {
  outHeaders = outHeaders.filter(([k]) =&gt; !k.startsWith('kafka_dlt-'));
}
outHeaders.push(['x-replay-count', String(curReplay + 1)]);</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node v22.23.3) — mô phỏng @DltHandler, phình header &amp; Replay DLT trong Spring Kafka.
Tham số: MAX_REPLAY=2 | STRIP_OLD_HEADERS=true | FILTER_EXCEPTION=vn.labflow.SmtpTimeoutException

=== PHẦN A: @DltHandler GHI BẢNG SỰ CỐ &amp; PHÂN NHÓM METRIC (5 bản ghi trong labflow.bookings-dlt) ===
  [DLT AUDIT] dltOffset=0 key=BK-801 orig=labflow.bookings[p=1,off=412] ex=SmtpTimeoutException replay=0
  [DLT AUDIT] dltOffset=1 key=BK-802 orig=labflow.bookings[p=3,off=518] ex=DeserializationException replay=0
  [DLT AUDIT] dltOffset=2 key=BK-803 orig=labflow.bookings[p=2,off=609] ex=SmtpTimeoutException replay=2
  [DLT AUDIT] dltOffset=3 key=BK-804 orig=labflow.bookings[p=4,off=701] ex=InvalidBookingException replay=0
  [DLT AUDIT] dltOffset=4 key=BK-805 orig=labflow.bookings[p=0,off=815] ex=SmtpTimeoutException replay=1
  Metric cảnh báo theo loại lỗi:
    - labflow_dlt_records_total{exception="vn.labflow.SmtpTimeoutException"} = 3
    - labflow_dlt_records_total{exception="org.springframework.kafka.support.serializer.DeserializationException"} = 1
    - labflow_dlt_records_total{exception="vn.labflow.InvalidBookingException"} = 1

=== PHẦN B: BẪY PHÌNH HEADER STACKTRACE KHI REPLAY NHIỀU VÒNG (so sánh strip=false vs strip=true) ===
  Sau vòng 1: strip=false -&gt; 8638 bytes (9 headers) | strip=true -&gt; 4398 bytes (7 headers)
  Sau vòng 3: strip=false -&gt; 17100 bytes (13 headers) | strip=true -&gt; 4398 bytes (7 headers)
  Sau vòng 5: strip=false -&gt; 25562 bytes (17 headers) | strip=true -&gt; 4398 bytes (7 headers)

=== PHẦN C: REPLAY DLT CÓ LỌC &amp; CHỐT TRẦN x-replay-count ===
  [REPLAY THÀNH CÔNG] key=BK-801 | x-replay-count=1 | headerBytes=15B
  [BỎ QUA - LỌC LỖI] key=BK-802 (DeserializationException) -&gt; giữ lại DLT để sửa tay
  [CHẶN - HẾT TRẦN]  key=BK-803 (x-replay-count=2 &gt;= MAX_REPLAY=2) -&gt; chặn vòng lặp vô tận
  [BỎ QUA - LỌC LỖI] key=BK-804 (InvalidBookingException) -&gt; giữ lại DLT để sửa tay
  [REPLAY THÀNH CÔNG] key=BK-805 | x-replay-count=2 | headerBytes=15B
  Tổng kết Replay: replayedOk=2 | skippedByFilter=2 | skippedByMaxReplay=1 | reenteredDlt=0 | maxReplayedHeaderBytes=15B</div>

<p>Inspect those measurements (measured on macOS arm64, Node v22.23.3 — deterministic counts): in Part B, failing to strip previous stacktrace headers grew headers from <code>4398 B</code> to <strong><code>25562 B</code></strong> in just 5 rounds (linear bloat with every loop), whereas <code>strip=true</code> held steady at <code>4398 B</code>. In Part C, filtering on <code>SmtpTimeoutException</code> with <code>MAX_REPLAY=2</code> cleanly recovered <code>2</code> eligible events (<code>BK-801</code>, <code>BK-805</code>) with tiny <code>15 B</code> clean headers, left <code>2</code> permanent errors untouched in DLT, blocked <code>BK-803</code> at the cap, and caused <strong><code>0</code></strong> records to bounce back into DLT!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating DLT as a "fire-and-forget dumpster" (no alert, 7-day retention expires and deletes real orders) OR throwing exceptions inside <code>@DltHandler</code> under the default <code>DltStrategy.ALWAYS_RETRY_ON_ERROR</code>.</strong> If nobody monitors <code>labflow_dlt_records_total</code> and your DLT inherits Kafka's default 7-day retention (<code>retention.ms=604800000</code>), a subtle deployment bug can silently bury thousands of bookings for a week until Kafka deletes them forever! Always set DLT retention longer (e.g., 30 days) with a <code>retention.bytes</code> safety cap, wire alerts on any DLT spike (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>), explicitly declare <code>dltStrategy = DltStrategy.FAIL_ON_ERROR</code>, and never let <code>@DltHandler</code> throw uncontrolled exceptions back into an infinite DLT retry loop.</p></div>

<h3>5. Complete Spring Boot + Spring Kafka error-handling code for LabFlow</h3>
<p><em>(The real Spring Boot code and Kafka CLI snippets below are not executed inside this lesson — they require the local Apache Kafka 4.4.0 broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> and the <code>spring-kafka</code> dependency; the equivalent runtime behavior was executed in Demos 1–3 above. Code targets Spring Boot 3.x / Spring Kafka 3.x; notes mark Spring Boot 4 / Spring Kafka 4.0 serializer and annotation updates.)</em></p>

<h4>1) Pattern A — Shared <code>KafkaTemplate</code> beans (<code>@Primary</code> + <code>retryDltKafkaTemplate</code>) and blocking <code>DefaultErrorHandler</code> + <code>DeadLetterPublishingRecoverer</code></h4>
<p><strong>Why declare two <code>KafkaTemplate</code> beans?</strong> Pattern B's <code>@RetryableTopic</code> does <em>not</em> use Pattern A's <code>DeadLetterPublishingRecoverer</code> bean — it publishes to retry topics and <code>-dlt</code> via a <code>KafkaTemplate</code> bean. If it falls back to Lesson 6.1's <code>JsonSerializer</code>-only template, raw <code>byte[]</code> from <code>DeserializationException</code> gets Base64-encoded as a JSON string in <code>-dlt</code>, losing the original raw bytes! Because registering a custom <code>KafkaTemplate</code> bean turns off Spring Boot's <code>@ConditionalOnMissingBean(KafkaTemplate.class)</code>, we explicitly declare <strong>both</strong>: a <code>@Primary</code> <code>kafkaTemplate</code> (reusing Boot's auto-configured <code>ProducerFactory</code> for Lesson 6.1's <code>BookingEventPublisher</code>) and <code>retryDltKafkaTemplate</code> (using <code>DelegatingByTypeSerializer(delegates, true)</code>) shared by both Pattern A and Pattern B.</p>
<pre><code class="language-java"><span class="tok-comment">// vn/labflow/config/KafkaErrorHandlingConfig.java</span>
package vn.labflow.config;

import java.util.LinkedHashMap;
import java.util.Map;
import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.serialization.ByteArraySerializer;
import org.apache.kafka.common.serialization.Serializer;
import org.apache.kafka.common.serialization.StringSerializer;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.autoconfigure.kafka.KafkaProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.kafka.core.DefaultKafkaProducerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.core.ProducerFactory;
import org.springframework.kafka.listener.CommonErrorHandler;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.kafka.support.ExponentialBackOffWithMaxRetries;
import org.springframework.kafka.support.serializer.DelegatingByTypeSerializer;
import org.springframework.kafka.support.serializer.JsonSerializer; <span class="tok-comment">// Boot 4: JacksonJsonSerializer</span>
import vn.labflow.events.InvalidBookingException;

@Configuration
public class KafkaErrorHandlingConfig {

    @Bean
    @Primary
    KafkaTemplate&lt;?, ?&gt; kafkaTemplate(ProducerFactory&lt;Object, Object&gt; producerFactory) {
        <span class="tok-comment">// Primary KafkaTemplate for Lesson 6.1's BookingEventPublisher (reuses Boot's auto-configured</span>
        <span class="tok-comment">// ProducerFactory from application.yml). Required because declaring retryDltKafkaTemplate below</span>
        <span class="tok-comment">// turns off Spring Boot's @ConditionalOnMissingBean(KafkaTemplate.class).</span>
        return new KafkaTemplate&lt;&gt;(producerFactory);
    }

    @Bean
    KafkaTemplate&lt;String, Object&gt; retryDltKafkaTemplate(KafkaProperties kafkaProperties) {
        <span class="tok-comment">// Shared by BOTH Pattern A's DeadLetterPublishingRecoverer AND Pattern B's @RetryableTopic (retry + DLT):</span>
        <span class="tok-comment">// keeps raw byte[] from DeserializationException intact (not Base64-encoded by JsonSerializer)</span>
        <span class="tok-comment">// while still serializing BookingEvent DTOs as JSON!</span>
        Map&lt;String, Object&gt; props = kafkaProperties.buildProducerProperties(null);
        props.put(ProducerConfig.ACKS_CONFIG, "all");
        props.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, true);

        <span class="tok-comment">// LinkedHashMap puts byte[].class BEFORE Object.class; assignable=true lets BookingEvent match Object.class!</span>
        Map&lt;Class&lt;?&gt;, Serializer&lt;?&gt;&gt; delegates = new LinkedHashMap&lt;&gt;();
        delegates.put(byte[].class, new ByteArraySerializer());
        delegates.put(Object.class, new JsonSerializer&lt;&gt;());

        DefaultKafkaProducerFactory&lt;String, Object&gt; pf = new DefaultKafkaProducerFactory&lt;&gt;(
                props, new StringSerializer(), new DelegatingByTypeSerializer(delegates, true));
        return new KafkaTemplate&lt;&gt;(pf);
    }

    @Bean
    DeadLetterPublishingRecoverer deadLetterPublishingRecoverer(
            @Qualifier("retryDltKafkaTemplate") KafkaTemplate&lt;String, Object&gt; retryDltKafkaTemplate
    ) {
        <span class="tok-comment">// Reuses retryDltKafkaTemplate + unified "-dlt" suffix (matching CLI &amp; @RetryableTopic)</span>
        <span class="tok-comment">// + partition=-1 avoids WARN/crash if DLT has fewer partitions</span>
        DeadLetterPublishingRecoverer recoverer = new DeadLetterPublishingRecoverer(
                retryDltKafkaTemplate,
                (record, ex) -&gt; new TopicPartition(record.topic() + "-dlt", -1)
        );
        recoverer.setStripPreviousExceptionHeaders(true);
        return recoverer;
    }

    @Bean
    CommonErrorHandler kafkaErrorHandler(DeadLetterPublishingRecoverer recoverer) {
        <span class="tok-comment">// 3 retries = 4 total attempts: 0 ms (initial) -&gt; 500 ms -&gt; 1000 ms -&gt; 2000 ms</span>
        ExponentialBackOffWithMaxRetries backOff = new ExponentialBackOffWithMaxRetries(3);
        backOff.setInitialInterval(500L);
        backOff.setMultiplier(2.0);
        backOff.setMaxInterval(5_000L);

        DefaultErrorHandler handler = new DefaultErrorHandler(recoverer, backOff);
        <span class="tok-comment">// Permanent business errors jump straight to DLT with 0 wasted retries</span>
        handler.addNotRetryableExceptions(InvalidBookingException.class, IllegalArgumentException.class);
        return handler;
    }
}</code></pre>

<h4>2) Pattern B — Non-blocking <code>@RetryableTopic</code> + Version Guard + safe <code>@DltHandler</code> for LabFlow notifications</h4>
<pre><code class="language-java"><span class="tok-comment">// vn/labflow/notification/BookingRetryableNotificationConsumer.java</span>
package vn.labflow.notification;

import io.micrometer.core.instrument.MeterRegistry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.DltHandler;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.annotation.RetryableTopic;
import org.springframework.kafka.retrytopic.DltStrategy;
import org.springframework.kafka.retrytopic.TopicSuffixingStrategy;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.kafka.support.serializer.DeserializationException;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.retry.annotation.Backoff; <span class="tok-comment">// Spring Kafka 4.0: org.springframework.kafka.annotation.BackOff</span>
import org.springframework.stereotype.Component;
import vn.labflow.events.BookingEvent;
import vn.labflow.events.InvalidBookingException;

@Component
public class BookingRetryableNotificationConsumer {
    private static final Logger log = LoggerFactory.getLogger(BookingRetryableNotificationConsumer.class);
    private final NotificationService notificationService;
    private final DltAuditRepository dltAuditRepository;
    private final MeterRegistry meterRegistry;

    public BookingRetryableNotificationConsumer(
            NotificationService notificationService,
            DltAuditRepository dltAuditRepository,
            MeterRegistry meterRegistry
    ) {
        this.notificationService = notificationService;
        this.dltAuditRepository = dltAuditRepository;
        this.meterRegistry = meterRegistry;
    }

    @RetryableTopic(
            attempts = "4", <span class="tok-comment">// 1 main topic + 3 retry topics (-retry-0, -retry-1, -retry-2) -&gt; -dlt</span>
            backoff = @Backoff(delay = 1_000, multiplier = 2.0, maxDelay = 10_000),
            kafkaTemplate = "retryDltKafkaTemplate", <span class="tok-comment">// Shared DelegatingByTypeSerializer template so raw byte[] stays raw in -dlt</span>
            topicSuffixingStrategy = TopicSuffixingStrategy.SUFFIX_WITH_INDEX_VALUE,
            dltTopicSuffix = "-dlt",
            dltStrategy = DltStrategy.FAIL_ON_ERROR, <span class="tok-comment">// Override default ALWAYS_RETRY_ON_ERROR!</span>
            autoCreateTopics = "&#36;{labflow.kafka.auto-create:false}", <span class="tok-comment">// false in prod (IaC creates topics!)</span>
            exclude = { InvalidBookingException.class, DeserializationException.class }
    )
    @KafkaListener(
            id = "labflow-notification-retryable",
            topics = "labflow.bookings",
            groupId = "&#36;{KAFKA_GROUP_PREFIX:dev}-labflow-notification-group"
    )
    public void onBookingEvent(
            @Payload BookingEvent event,
            @Header(KafkaHeaders.RECEIVED_TOPIC) String currentTopic
    ) {
        if (event.roomCode() == null || event.roomCode().isBlank()) {
            throw new InvalidBookingException("Missing roomCode for bookingId=" + event.bookingId());
        }
        <span class="tok-comment">// Idempotent + monotonic version guard protects against out-of-order retry delivery</span>
        log.info("Processing bookingId={} on topic={}", event.bookingId(), currentTopic);
        notificationService.sendIfLatestVersion(event);
    }

    @DltHandler
    public void onDeadLetter(
            @Payload(required = false) Object payload,
            @Header(KafkaHeaders.RECEIVED_KEY) String key,
            @Header(KafkaHeaders.DLT_ORIGINAL_TOPIC) String originalTopic,
            @Header(KafkaHeaders.DLT_ORIGINAL_PARTITION) int originalPartition,
            @Header(KafkaHeaders.DLT_ORIGINAL_OFFSET) long originalOffset,
            @Header(name = KafkaHeaders.DLT_EXCEPTION_FQCN, required = false) String exceptionFqcn,
            @Header(name = KafkaHeaders.DLT_EXCEPTION_MESSAGE, required = false) String exceptionMessage
    ) {
        String exClass = exceptionFqcn != null ? exceptionFqcn : "unknown";
        meterRegistry.counter("labflow_dlt_records_total", "exception", exClass).increment();
        log.error("DLT record key={} orig={}[p={},off={}] ex={} msg={}",
                key, originalTopic, originalPartition, originalOffset, exClass, exceptionMessage);
        <span class="tok-comment">// Persist incident metadata safely — do NOT throw or call broken SMTP here!</span>
        dltAuditRepository.saveIncident(key, originalTopic, originalPartition, originalOffset, exClass);
    }
}</code></pre>

<h4>3) Pre-creating retry topics (<code>-retry-0/1/2</code>) and DLT (30-day retention), then inspecting DLT headers via CLI</h4>
<pre><code class="language-bash"><span class="tok-comment"># Run against your local Docker KRaft broker (Lesson 0.2).</span>
<span class="tok-comment"># Pattern B sets autoCreateTopics=false, so pre-create all 3 retry topics with the same partition count (6) as labflow.bookings!</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.bookings-retry-0 --partitions 6 --replication-factor 1
kafka-topics.sh --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.bookings-retry-1 --partitions 6 --replication-factor 1
kafka-topics.sh --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.bookings-retry-2 --partitions 6 --replication-factor 1

<span class="tok-comment"># Pre-create the shared DLT with 6 partitions, 30-day retention, and a 1 GiB size cap (use RF=3 + min.insync.replicas=2 in prod)</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.bookings-dlt --partitions 6 --replication-factor 1 &#92;
  --config retention.ms=2592000000 --config retention.bytes=1073741824

<span class="tok-comment"># Inspect diagnostic kafka_dlt-* headers and raw payloads sitting in DLT</span>
kafka-console-consumer.sh --bootstrap-server localhost:9092 &#92;
  --topic labflow.bookings-dlt --from-beginning &#92;
  --property print.key=true --property print.headers=true --max-messages 5</code></pre>

<div class="callout ok"><p><strong>Mental bridge for Node.js developers:</strong> In <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3 (Node.js with KafkaJS)</a>, you will notice that KafkaJS does <em>not</em> ship a built-in <code>@RetryableTopic</code> annotation or <code>DeadLetterPublishingRecoverer</code>. Mastering Spring Kafka's design here gives you the exact blueprint you will implement in TypeScript: classify retryable vs. fatal errors, publish raw buffers + diagnostic headers to DLT with <code>acks: -1</code> <em>before</em> committing the offset, and pause/resume consumers during downstream outages!</p></div>

<h3>6. "What if…", real-world evidence with sources, lessons from cuongthai.com, and the attacker's angle</h3>

<h4>Four "What if…" scenarios</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">What if #1</span><span class="lz-t">A blocking retry attempt in <code>DefaultErrorHandler</code> runs longer than <code>max.poll.interval.ms</code>?</span><span class="lz-d">Because <code>DefaultErrorHandler</code> seeks and returns control so the container calls <code>poll()</code> again between retry attempts, <code>max.poll.interval.ms</code> (default <code>300000 ms</code>) limits <strong>each single poll-to-poll iteration</strong> (processing + that attempt's backoff), not the cumulative retry window. If a single slow HTTP timeout plus backoff exceeds <code>max.poll.interval.ms</code>, under the classic group protocol <strong>the consumer client itself stops sending heartbeats and leaves the group</strong>, triggering a rebalance storm (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>). Keep per-attempt backoff short and enforce strict HTTP/DB client timeouts!</span></div>
  <div class="lz-step"><span class="lz-k">What if #2</span><span class="lz-t">Publishing to DLT itself fails inside <code>DeadLetterPublishingRecoverer</code>?</span><span class="lz-d">For example, the app lacks Kafka ACL <code>WRITE</code> permission on the DLT topic, the failed record exceeds <code>max.message.bytes</code>, or broker ISR drops below <code>min.insync.replicas</code>. Spring does <strong>not</strong> swallow that error or commit the offset — the record stays uncommitted so no data is silently lost, while your partition stalls until the DLT publish error is fixed.</span></div>
  <div class="lz-step"><span class="lz-k">What if #3</span><span class="lz-t">Your app defines BOTH a global <code>DefaultErrorHandler</code> bean AND a listener annotated with <code>@RetryableTopic</code>?</span><span class="lz-d">Spring Kafka wires a dedicated internal retry-topic container/error-handling flow for <code>@RetryableTopic</code> listeners — it does <em>not</em> reuse your global <code>DefaultErrorHandler</code> or its <code>DeadLetterPublishingRecoverer</code>. Configure <code>exclude</code>/<code>include</code> and <code>kafkaTemplate = "retryDltKafkaTemplate"</code> directly on <code>@RetryableTopic</code> (or via <code>RetryTopicConfigurationSupport</code>) so non-blocking retries and DLT writes use the right serializer and classification.</span></div>
  <div class="lz-step"><span class="lz-k">What if #4</span><span class="lz-t">You use <code>AckMode.BATCH</code> and record #50 out of 100 throws an exception?</span><span class="lz-d"><code>DefaultErrorHandler</code> commits offsets <code>0..49</code> first and seeks the consumer back to offset <code>50</code> for retry — preventing 50 already-successful records from being re-processed unnecessarily. Still keep every listener idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>) in case the JVM crashes before that commit lands.</span></div>
</div>

<h4>Real-world engineering evidence (official sources)</h4>
<ul>
  <li><strong>Cloudflare (24/01/2023) — <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>:</strong> When operating Kafka consumers on Kubernetes, Cloudflare found that naive broker-connectivity liveness probes reported stuck consumers as "healthy". Switching health checks to verify whether committed offsets actually advance caught wedged consumers automatically. In Spring Kafka, a broken DLT publish inside <code>DeadLetterPublishingRecoverer</code> — such as missing ACL <code>WRITE</code> permission on the DLT, a record exceeding <code>max.message.bytes</code>, or broker ISR falling below <code>min.insync.replicas</code> — creates that exact symptom: TCP stays connected to the broker, Spring Actuator stays <code>UP</code>, yet committed offsets freeze solid!</li>
  <li><strong>Google SRE Book — <em>"Addressing Cascading Failures"</em>:</strong> Immediate, unthrottled retries amplify load onto an already failing downstream service, turning a brief hiccup into a full outage. That is the exact engineering reason Spring Kafka's default <code>FixedBackOff(0L, 9L)</code> (9 instant retries with <code>0 ms</code> pause) must always be replaced with bounded exponential backoff — or paused via a circuit breaker during full outages.</li>
</ul>

<div class="note-ct"><strong>Lessons mapped from real cuongthai.com incidents (applied as engineering analogies):</strong>
<ul>
  <li><strong>10-minute circuit breaker + 30-second probe on cuongthai.com's LLM gateway:</strong> When a gateway returns <code>401/403</code> auth errors, cuongthai.com does not hammer it blindly — it trips a 10-minute circuit breaker and probes every 30 seconds. Similarly, in Spring Kafka, retrying deterministic auth/validation errors (<code>401/403</code>, <code>InvalidBookingException</code>) wastes CPU and floods partners; classify them as non-retryable or pause the listener container during provider outages.</li>
  <li>Common incident<strong> (dev/test firing real emails to fake addresses):</strong> Running local tests with real credentials once sent real report emails causing dozens of bounces. When building a Spring DLT replay endpoint or CLI tool, always add a dry-run preview mode, filter strictly by <code>kafka_dlt-exception-fqcn</code>, and enforce environment sandboxing so you never replay staging garbage or trigger mass real emails by accident.</li>
  <li><strong>19–20/08/2026 release race incident (overlapping runs colliding on the same release):</strong> Concurrent release sessions once overlapped two builds onto the same version because queuing alone does not stop duplicate execution. Likewise, never let two on-call engineers run DLT replay simultaneously without a lock and consumer-side idempotency (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</li>
</ul>
</div>

<h4>Attacker's angle (hypothetical attack scenarios &amp; defenses)</h4>
<ul>
  <li><strong>Hypothetical scenario 1 — DLT Amplification &amp; Disk Exhaustion:</strong> An attacker discovers a public form whose payload reaches Kafka without strict validation and triggers a business exception on every request. Each failed event lands in a 30-day DLT carrying a multi-kilobyte <code>kafka_dlt-exception-stacktrace</code> header (Demo 3 showed <code>strip=false</code> swelling to <code>25562 B</code> in 5 rounds), rapidly filling broker disks. <em>Defense:</em> validate strictly at the Producer API boundary before publishing, keep <code>setStripPreviousExceptionHeaders(true)</code>, cap stacktrace header length, set <code>retention.bytes</code> on every DLT, and alert on sudden DLT ingestion spikes.</li>
  <li><strong>Hypothetical scenario 2 — PII Leakage via DLT Exception Headers &amp; Loose ACLs:</strong> A developer interpolates full user emails, phone numbers, or payment tokens into <code>throw new InvalidBookingException("Bad payload: " + rawUserJson)</code>. Spring copies that string straight into <code>kafka_dlt-exception-message</code> and application logs — and if DLT topics have broad read permissions for debugging, sensitive personal data leaks across teams. <em>Defense:</em> log/throw IDs only (<code>bookingId</code>, <code>eventId</code>), never raw PII; protect DLTs with strict topic-level ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>) just like primary topics.</li>
</ul>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Pre-provision every retry &amp; DLT topic via Infrastructure as Code:</strong> Production Spring apps set <code>autoCreateTopics = "false"</code> and <code>spring.kafka.admin.auto-create: false</code>. Teams declare main topics, <code>-retry-0/-1/-2</code> (using <code>SUFFIX_WITH_INDEX_VALUE</code> so changing backoff delays later does not rename topics!), and <code>-dlt</code> (with matching partition counts, <code>RF=3</code>, <code>min.insync.replicas=2</code>, 30-day retention, and <code>retention.bytes</code> caps) in Terraform/GitOps (you will study this deeply in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>).</li>
  <li><strong>Standardize a shared error-handling starter &amp; DLT runbook:</strong> Backend platform teams ship a shared Spring Boot starter pre-wired with <code>ErrorHandlingDeserializer</code>, <code>DelegatingByTypeSerializer</code>, <code>DeadLetterPublishingRecoverer</code>, and Micrometer DLT metrics. Every DLT has an owner, a Grafana alert, and a documented replay runbook (you will study incident workflows in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>).</li>
  <li><strong>Test failure paths with real Kafka in CI:</strong> Teams write Testcontainers integration tests (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) that deliberately publish malformed JSON and trigger transient exceptions to verify exact retry counts, <code>kafka_dlt-*</code> headers, and DLT arrival before merging!</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "What happens by default in Spring Kafka if your <code>@KafkaListener</code> throws an exception?"</strong>
    <ul>
      <li><em>Model answer:</em> Spring's default <code>DefaultErrorHandler</code> retries the record 9 more times (10 total attempts) with <code>0 ms</code> delay (<code>FixedBackOff(0L, 9L)</code>) for retryable exceptions — or skips retries for built-in fatal types like <code>DeserializationException</code> — and then merely logs and skips the record, <strong>losing the event</strong> unless you configure a <code>DeadLetterPublishingRecoverer</code> or <code>@RetryableTopic</code>.</li>
      <li><em>Follow-up "why":</em> "Why doesn't <code>@RestControllerAdvice</code> catch exceptions thrown in <code>@KafkaListener</code>?" &rarr; Because <code>@RestControllerAdvice</code> intercepts Spring MVC HTTP dispatcher requests, whereas <code>@KafkaListener</code> runs inside background <code>KafkaMessageListenerContainer</code> threads managed by <code>CommonErrorHandler</code>.</li>
      <li><em>Common mistake:</em> Assuming Spring Kafka automatically moves failed messages to a Dead-Letter Topic out of the box.</li>
    </ul>
  </li>
  <li><strong>Junior — "What is the difference between <code>DefaultErrorHandler</code> and <code>@RetryableTopic</code>, and when would you pick each?"</strong>
    <ul>
      <li><em>Model answer:</em> <code>DefaultErrorHandler</code> performs <strong>blocking retries</strong> on the main consumer thread by seeking back to the failed offset — it preserves strict per-key partition ordering but stalls healthy records behind the failing one. <code>@RetryableTopic</code> performs <strong>non-blocking retries</strong> by forwarding failed records to separate delayed retry topics and committing the main offset immediately — it eliminates head-of-line blocking and supports long retry windows, at the cost of breaking per-key ordering and creating extra topics/containers. Pick blocking short retries for strict state/financial order; pick <code>@RetryableTopic</code> for independent notifications/webhooks.</li>
      <li><em>Follow-up "why":</em> "Why do <code>FixedBackOff(1000L, 3L)</code> and <code>@RetryableTopic(attempts = "4")</code> produce the same total execution count?" &rarr; Because <code>FixedBackOff</code>'s second argument counts <em>retries only</em> (1 initial + 3 retries = 4), whereas <code>@RetryableTopic.attempts</code> counts <em>total attempts including the initial run</em> (1 main + 3 retry topics = 4).</li>
      <li><em>Common mistake:</em> Saying <code>@RetryableTopic</code> still guarantees strict per-key ordering.</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 years) — "Our topic has 6 partitions, our DLT has 1 partition, and someone called <code>recoverer.setVerifyPartition(false)</code> on <code>DeadLetterPublishingRecoverer</code> while keeping the default partition-preserving resolver. Why did partitions 1–5 suddenly freeze when errors occurred — and what would have happened with default settings?"</strong>
    <ul>
      <li><em>Model answer:</em> With default <code>verifyPartition = true</code> (Spring Kafka 3.3+/4.x), <code>DeadLetterPublishingRecoverer</code> inspects DLT partition metadata, logs a <code>WARN</code> when partition <code>4</code> or <code>5</code> does not exist, falls back to <code>partition = -1</code> (key-based hashing), and still publishes. Calling <code>setVerifyPartition(false)</code> disables that safety check, so the producer tries to write directly to non-existent DLT partitions <code>1..5</code> — recovery throws, the offset never commits, and those main partitions freeze! Fix it by creating the DLT with <code>&ge; 6</code> partitions, keeping <code>verifyPartition = true</code>, or returning <code>new TopicPartition(r.topic() + "-dlt", -1)</code> explicitly in <code>destinationResolver</code>.</li>
      <li><em>Follow-up "why":</em> "What serializer trap hits you when <code>ErrorHandlingDeserializer</code> forwards a malformed JSON record to that same <code>DeadLetterPublishingRecoverer</code>?" &rarr; <code>DeadLetterPublishingRecoverer</code> publishes the raw <code>byte[]</code> from <code>DeserializationException.getData()</code> for deserialization errors, but your Java DTO (<code>BookingEvent</code>) for business errors — so the DLT <code>KafkaTemplate</code> needs <code>new DelegatingByTypeSerializer(delegates, true)</code> (with <code>assignable = true</code> and a <code>LinkedHashMap</code> putting <code>byte[].class</code> before <code>Object.class</code>; the 1-arg constructor only matches exact classes and fails on <code>BookingEvent</code>!).</li>
      <li><em>Common mistake:</em> Assuming the default <code>verifyPartition</code> crashes immediately on under-partitioned DLTs, or forgetting <code>assignable = true</code> in <code>DelegatingByTypeSerializer</code>.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years) — "Design an end-to-end error, retry, and DLT replay architecture for a Spring Boot payment-notification service handling 5,000 events/sec when the third-party SMS/SMTP provider goes down for 20 minutes."</strong>
    <ul>
      <li><em>Model answer:</em> First, classify errors strictly: deserialization and validation failures go immediately to DLT (0 retries) via <code>ErrorHandlingDeserializer</code> + <code>exclude</code>/<code>addNotRetryableExceptions</code>. Second, for brief transient glitches on independent notifications, use <code>@RetryableTopic</code> (<code>autoCreateTopics=false</code>, <code>SUFFIX_WITH_INDEX_VALUE</code>, <code>dltStrategy=FAIL_ON_ERROR</code>, version guard on DB state) with pre-provisioned topics. Third, for a 20-minute 100% provider outage, retries alone will flood retry topics and DLT — wire a circuit breaker that calls <code>KafkaListenerEndpointRegistry.getListenerContainer(id).pause()</code> when failure rate crosses threshold, keeps heartbeats alive, probes provider health, and calls <code>resume()</code> upon recovery. Fourth, any records reaching DLT emit Micrometer metrics per <code>kafka_dlt-exception-fqcn</code>, retain 30 days with <code>retention.bytes</code> cap, and replay via an idempotent filtered tool with <code>stripPreviousExceptionHeaders=true</code> and a hard <code>x-replay-count</code> cap.</li>
      <li><em>Follow-up "why":</em> "Why shouldn't your consumer simply sleep 20 minutes inside <code>@KafkaListener</code> during the outage?" &rarr; Sleeping 20 minutes inside a single listener call blocks the next <code>poll()</code> past <code>max.poll.interval.ms</code> (5 minutes), so under the classic group protocol the consumer client itself stops sending heartbeats and leaves the group, triggering endless rebalances; <code>container.pause()</code> lets the container keep polling and sending heartbeats without fetching new records.</li>
      <li><em>Common mistake:</em> Setting <code>attempts = "100"</code> or huge blocking backoff instead of pausing the container with a circuit breaker.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Test retry exhaustion, <code>setVerifyPartition(false)</code>, and default <code>verifyPartition=true</code> fallback in Demo 1:</strong> Run <code>MAX_RETRIES=1 TRANSIENT_FAILS=2 DLT_PARTITIONS_BAD=2 java chay/kafka-6-2-spring-loi/01-mo-phong-default-error-handler.java</code>. Watch <code>BK-702</code> (needing 2 failures before recovery) exhaust <code>MAX_RETRIES=1</code> and land in DLT on partition <code>1</code> (which succeeds even in Scenario C1 because DLT has 2 partitions: <code>0</code> and <code>1</code>!), while <code>p=4</code> and <code>p=5</code> fail recovery in C1 under <code>setVerifyPartition(false)</code>, log <code>WARN</code> and fall back to <code>-1</code> in C2 under default <code>verifyPartition=true</code>, and route cleanly with <code>0</code> warnings in C3 when <code>destinationResolver</code> returns <code>-1</code>.</li>
  <li><strong>Test shorter retry chain exhaustion in Demo 2:</strong> Run <code>ATTEMPTS=3 TRANSIENT_FAILS=3 FIRST_DELAY_MS=500 node chay/kafka-6-2-spring-loi/02-mo-phong-retryable-topic-vs-blocking.mjs</code>. Observe the shorter topic chain (<code>-retry-500 -&gt; -retry-1000 -&gt; -dlt</code>), why <code>BK-701</code> v1 now runs out of retries after <code>2</code> retry hops and lands in <code>@DltHandler</code> alongside <code>BK-707</code>, and how blocking wait drops to <code>9000ms</code>.</li>
  <li><strong>Reproduce blind replay &amp; unstripped header bloat in Demo 3:</strong> Run <code>MAX_REPLAY=3 STRIP_OLD_HEADERS=false FILTER_EXCEPTION=ALL node chay/kafka-6-2-spring-loi/03-mo-phong-dlt-handler-va-replay-spring.mjs</code>. Watch what happens when you replay every exception type without filtering or stripping headers: <code>2</code> permanent records bounce straight back into DLT and replayed headers balloon to <code>&gt;4400B</code> instead of <code>15B</code>!</li>
  <li><strong>Design LabFlow's payment error strategy:</strong> Write down on paper (or in your LabFlow repo) whether <code>labflow.fine-payments.v1</code> (late-return fee ledger updates) should use <code>DefaultErrorHandler</code> (blocking) or <code>@RetryableTopic</code> (non-blocking), list 2 exceptions for <code>addNotRetryableExceptions</code> / <code>exclude</code>, and specify the exact DLT topic name, partition strategy, and <code>retention.ms</code>.</li>
</ol>
<p><strong>Done when:</strong> Step 1 prints <code>succeeded=3 | dltEvents=3 | recoverErrors=0 | fallbackWarns=0</code> in Scenario B, <code>dltEvents=1 | recoverErrors=2 | fallbackWarns=0</code> in Scenario C1, <code>dltEvents=3 | recoverErrors=0 | fallbackWarns=2</code> in Scenario C2, and <code>dltEvents=3 | recoverErrors=0 | fallbackWarns=0</code> in Scenario C3; Step 2 prints <code>labflow.bookings-retry-500 -&gt; labflow.bookings-retry-1000 -&gt; labflow.bookings-dlt</code>, <code>9000ms</code> head-of-line wait for Blocking, and <code>2</code> records in <code>@DltHandler</code> (<code>BK-707</code> with <code>0</code> hops and <code>BK-701</code> with <code>2</code> hops); Step 3 prints <code>replayedOk=3 | skippedByFilter=0 | skippedByMaxReplay=0 | reenteredDlt=2 | maxReplayedHeaderBytes=4446B</code>; and Step 4 chooses blocking short retries + <code>DeadLetterPublishingRecoverer</code> (or non-blocking <em>only</em> with a strict DB version guard) for financial ledger integrity, classifies validation/deserialization as non-retryable, and defines a 30-day DLT with matching partitions or <code>partition=-1</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">DefaultErrorHandler</span><span class="v">Spring Kafka's standard <code>CommonErrorHandler</code> (replacing <code>SeekToCurrentErrorHandler</code>) that seeks back to the failed offset, waits on a <code>BackOff</code>, and delegates exhausted records to a recoverer.</span></div>
  <div class="kv"><span class="k">DeadLetterPublishingRecoverer</span><span class="v"><code>ConsumerRecordRecoverer</code> that publishes failed records (preserving keys, raw bytes, and <code>kafka_dlt-*</code> headers) to a Dead-Letter Topic before allowing offsets to advance.</span></div>
  <div class="kv"><span class="k">BackOff (FixedBackOff / ExponentialBackOffWithMaxRetries)</span><span class="v">Delay policy between blocking retries; its retry count excludes the initial attempt (e.g., <code>3</code> retries = <code>4</code> total tries).</span></div>
  <div class="kv"><span class="k">@RetryableTopic</span><span class="v">Declarative Spring Kafka annotation automating non-blocking delayed retry topics and a DLT, where <code>attempts</code> includes the initial main-topic run.</span></div>
  <div class="kv"><span class="k">@DltHandler</span><span class="v">Listener method paired with <code>@RetryableTopic</code> that receives records landing in the DLT for audit logging, metrics, and alerting.</span></div>
  <div class="kv"><span class="k">kafka_dlt-* headers</span><span class="v">Diagnostic metadata headers (original topic/partition/offset, consumer group, exception class/message/stacktrace) attached automatically by Spring Kafka to DLT records.</span></div>
  <div class="kv"><span class="k">Head-of-line blocking</span><span class="v">Stalling every healthy record sitting behind a single failing record in the same Kafka partition while blocking retries sleep on the consumer thread.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><code>@RestControllerAdvice</code> does not apply to Kafka consumers; Spring Kafka routes listener and <code>ErrorHandlingDeserializer</code> failures through <code>CommonErrorHandler</code> (default: <code>DefaultErrorHandler</code>).</li>
  <li>Default <code>DefaultErrorHandler</code> uses <code>FixedBackOff(0L, 9L)</code> and only logs then skips exhausted records — always wire <code>DeadLetterPublishingRecoverer</code>, bounded exponential backoff, and <code>addNotRetryableExceptions(...)</code> so no events vanish and fatal errors waste <code>0</code> retries.</li>
  <li>Watch two subtle DLT serializer &amp; partition traps: declare both a <code>@Primary</code> main <code>KafkaTemplate</code> (for normal producers) and a dedicated <code>retryDltKafkaTemplate</code> bean using <code>new DelegatingByTypeSerializer(delegates, true)</code> (with a <code>LinkedHashMap</code> placing <code>byte[].class</code> before <code>Object.class</code>), then share <code>retryDltKafkaTemplate</code> across both <code>DeadLetterPublishingRecoverer</code> and <code>@RetryableTopic(kafkaTemplate = "retryDltKafkaTemplate")</code> so raw <code>byte[]</code> from <code>DeserializationException</code> is never Base64-encoded by <code>JsonSerializer</code>; and never call <code>setVerifyPartition(false)</code> on an under-partitioned DLT — match DLT partitions or return <code>partition = -1</code> explicitly in <code>destinationResolver</code> (under default <code>verifyPartition = true</code>, Spring warns and falls back to <code>-1</code>).</li>
  <li>Use <code>DefaultErrorHandler</code> (short blocking retries) when strict per-key ordering matters; use <code>@RetryableTopic</code> + <code>@DltHandler</code> when eliminating head-of-line blocking or retrying over minutes/hours matters — and pair <code>@RetryableTopic</code> with a Version Guard and <code>autoCreateTopics = "false"</code> in production.</li>
  <li>Remember the off-by-one rule: <code>FixedBackOff(..., 3L)</code> / <code>ExponentialBackOffWithMaxRetries(3)</code> and <code>@RetryableTopic(attempts = "4")</code> both mean <strong>4 total attempts</strong> (1 initial + 3 retries).</li>
  <li>Treat DLT as a monitored incident inbox: keep <code>@DltHandler</code> non-throwing, strip old <code>kafka_dlt-*</code> headers to prevent stacktrace bloat, and replay selectively by <code>kafka_dlt-exception-fqcn</code> with a hard <code>x-replay-count</code> cap. Next in <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>, we build the Node.js / TypeScript KafkaJS half of LabFlow!</li>
</ul>

<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka — Official Reference Documentation</span><span class="lc-sub">Authoritative guide to DefaultErrorHandler, DeadLetterPublishingRecoverer, @RetryableTopic, @DltHandler, and DLT headers.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka 4.x Documentation — Consumer &amp; Topic Configs</span><span class="lc-sub">Exact defaults for max.poll.interval.ms, retention.ms, retention.bytes, and num.partitions.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Intelligent, Automatic Restarts for Unhealthy Kafka Consumers (2023)</span><span class="lc-sub">Why TCP connectivity checks miss wedged consumers and why committed-offset progress matters when DLT recovery stalls.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Addressing Cascading Failures</span><span class="lc-sub">Why unthrottled immediate retries amplify outages and how backoff plus circuit breaking stabilize distributed systems.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Using Apache Kafka to Process 1 Trillion Messages (2022)</span><span class="lc-sub">Production lessons on standardizing shared Kafka client libraries and strict topic contracts across large teams.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.2 · Kafka với Spring Boot và Node.js</span>
<h2>Spring Kafka mặc định âm thầm bỏ qua bản ghi lỗi — cho tới khi bạn lắp DefaultErrorHandler, DeadLetterPublishingRecoverer hoặc @RetryableTopic</h2>
<p class="lead">Cuối <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>, ta đã bọc <code>JsonDeserializer</code> của LabFlow trong <code>ErrorHandlingDeserializer</code> để chuỗi JSON hỏng không còn làm kẹt cứng partition — nhưng để ngỏ một cảnh báo lớn: <code>DefaultErrorHandler</code> mặc định của Spring Kafka <strong>không</strong> đẩy bản ghi lỗi sang Dead-Letter Topic (DLT), mà chỉ ghi log rồi bỏ qua, tức làm mất sự kiện. Trong bài này, bạn sẽ đi qua luồng bắt lỗi 5 tầng của Spring Kafka, cấu hình <strong><code>DefaultErrorHandler</code></strong> với lùi dần theo hàm mũ (exponential backoff), phân loại lỗi và <strong><code>DeadLetterPublishingRecoverer</code></strong>, tự động hoá chuỗi retry topic không chặn bằng <strong><code>@RetryableTopic</code></strong> cùng <strong><code>@DltHandler</code></strong>, tự tay chạy ba mô phỏng thật bằng Java 21 và Node.js, rồi nâng cấp consumer Spring Boot của <strong>LabFlow</strong> đạt chuẩn production.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-5-2-exception-handler-spring">Spring Boot 5.2 — Xử lý lỗi tập trung với ProblemDetail</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 — Hàng đợi tin nhắn với RabbitMQ</a> và <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2 — Thử lại, lùi dần và timeout</a>: bạn đã biết <code>@RestControllerAdvice</code> xử lý lỗi HTTP ra sao, Spring AMQP dùng dead-letter exchange (DLX) trên RabbitMQ thế nào và vì sao exponential backoff chặn bão thử lại. Bài này <strong>không</strong> giảng lại lỗi HTTP, DLX RabbitMQ hay lý thuyết retry chung — mà đi thẳng vào <strong>bộ máy xử lý lỗi cụ thể của Spring for Apache Kafka</strong>: <code>DefaultErrorHandler</code>, <code>DeadLetterPublishingRecoverer</code>, <code>@RetryableTopic</code>, <code>@DltHandler</code> và kỷ luật vận hành header DLT.</p></div>
<p>Nối tiếp trực tiếp nguyên lý chung về thứ tự, Retry Topic và DLT trên Kafka từ <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>, hãy mở nắp xem Spring for Apache Kafka nối từng mắt xích ra sao trong Java.</p>

<h3>1. Vì sao <code>@RestControllerAdvice</code> không cứu được Kafka consumer — và luồng bắt lỗi 5 tầng bên trong Spring Kafka</h3>
<p>Hãy tưởng tượng một API REST giống như quầy giao dịch ngân hàng có khách hàng đang đứng ngay trước mặt: hồ sơ sai thì nhân viên (<code>@RestControllerAdvice</code>) trả lại phiếu báo lỗi <code>400</code> hay <code>503</code> ngay lập tức là xong việc. Một <code>@KafkaListener</code> hoàn toàn khác — nó giống <strong>băng chuyền phân loại bưu phẩm trong kho tổng</strong>. Người gửi (producer) đã rời đi từ lâu, chẳng có HTTP client nào đang chờ câu trả lời. Khi một kiện hàng hỏng rơi ra (JSON vỡ cú pháp, thiếu <code>roomCode</code> hay máy chủ gửi email SMTP tạm nghẽn), container consumer bắt buộc chọn một trong ba hướng: (1) dừng băng chuyền ngắn hạn để thử lại ngay tại chỗ (<strong><code>DefaultErrorHandler</code></strong>), (2) tách kiện hàng sang băng chuyền phụ có hẹn giờ để các kiện lành phía sau vẫn chạy vù vù (<strong><code>@RetryableTopic</code></strong>), hoặc (3) đưa vào khay "thư không giao được" kèm phiếu chẩn đoán nguyên nhân (<strong>Dead-Letter Topic — DLT</strong>).</p>

<p>Trong Spring for Apache Kafka hiện đại (3.x và 4.x), <strong><code>DefaultErrorHandler</code> (bộ xử lý lỗi mặc định)</strong> là cài đặt chuẩn của giao diện <code>CommonErrorHandler</code> (đã thay thế hoàn toàn lớp <code>SeekToCurrentErrorHandler</code> cũ bị gỡ từ Spring Kafka 3.0). Mỗi khi bước giải tuần tự hoặc phương thức <code>@KafkaListener</code> ném ngoại lệ (xem lại ngoại lệ checked vs unchecked ở <a href="/courses/spring-boot/learn?lessonSlug=sb-1-4-exception-java">Spring Boot 1.4</a>), bản ghi đi qua 5 tầng rõ ràng:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Khiên giải tuần tự</span><span class="lz-v"><code>ErrorHandlingDeserializer</code> bắt gọn mảng byte hỏng ngay trong <code>poll()</code>, gắn header <code>DeserializationException</code> giữ nguyên <code>byte[]</code> gốc rồi truyền payload <code>null</code> đi tiếp thay vì làm crash vòng lặp đọc.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Listener Container</span><span class="lz-v"><code>KafkaMessageListenerContainer</code> gọi <code>@KafkaListener</code> của bạn; nếu phương thức ném ngoại lệ — hoặc bản ghi mang sẵn header lỗi giải tuần tự — quyền điều khiển nhảy ngay sang <code>CommonErrorHandler</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Bộ phân loại lỗi</span><span class="lz-v"><code>DefaultErrorHandler</code> soi kiểu ngoại lệ: các lỗi chết mặc định (như <code>DeserializationException</code>) và danh sách <code>addNotRetryableExceptions(...)</code> do bạn khai báo sẽ bỏ qua retry, đi thẳng sang bước khôi phục với <code>0</code> lần thử lại.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Lùi dần &amp; kéo con trỏ</span><span class="lz-v">Với lỗi tạm thời được phép retry, <code>DefaultErrorHandler</code> kéo con trỏ consumer (<code>seek</code>) lùi về đúng offset vừa lỗi, ngủ theo <code>FixedBackOff</code> hoặc <code>ExponentialBackOffWithMaxRetries</code> rồi gọi lại listener.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Bộ khôi phục (Recoverer)</span><span class="lz-v">Khi hết lượt retry (hoặc bị bỏ qua retry), <code>ConsumerRecordRecoverer</code> chạy. Mặc định = chỉ ghi log rồi bỏ qua (MẤT TIN!). Chuẩn production = <code>DeadLetterPublishingRecoverer</code> ghi bản ghi + các header <code>kafka_dlt-*</code> sang DLT rồi mới cho offset đi tiếp.</span></div>
</div>

<p>Một điểm cộng tinh tế của Tầng 4 khi bạn dùng <code>AckMode.BATCH</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>): nếu một lần <code>poll()</code> kéo về 100 bản ghi (<code>offset 0..99</code>) và tới <code>offset 50</code> mới ném lỗi, <code>DefaultErrorHandler</code> sẽ tự commit xong phần <code>0..49</code> đã chạy thành công rồi chỉ <code>seek</code> quay lại từ <code>offset 50</code> trở đi — giúp không phải xử lý trùng oan 50 bản ghi sạch phía trước ở mỗi vòng retry!</p>

<h3>2. <code>DefaultErrorHandler</code> và <code>DeadLetterPublishingRecoverer</code>: thử lại chặn (Blocking Retry), phân loại lỗi và bẫy <code>setVerifyPartition(false)</code> khi DLT thiếu partition</h3>
<p>Nếu bạn không tự khai báo bean <code>CommonErrorHandler</code> nào, Spring Boot sẽ tự gắn một <code>DefaultErrorHandler</code> trần trụi với hai mặc định cực kỳ nguy hiểm trên production:</p>
<ol>
  <li><strong><code>BackOff</code> mặc định là <code>FixedBackOff(0L, 9L)</code>:</strong> nghĩa là <strong>1 lần chạy đầu + 9 lần retry = tổng 10 lần thử, cách nhau <code>0 ms</code></strong>! Nếu cổng SMTP chỉ nghẽn nhẹ 2 giây, cả 10 lần thử bị đốt sạch trong vài mili-giây và thất bại toàn bộ.</li>
  <li><strong>Recoverer mặc định chỉ ghi log rồi bỏ qua:</strong> sau lần thử thứ 10 — hoặc ngay ở lần đầu đối với nhóm lỗi mặc định không retry (Spring Kafka mặc định không retry <code>DeserializationException</code>, <code>MessageConversionException</code>, <code>ConversionException</code>, <code>MethodArgumentResolutionException</code>, <code>NoSuchMethodException</code> và <code>ClassCastException</code>) — recoverer mặc định chỉ in log rồi cho offset đi qua. <strong>Sự kiện của bạn biến mất vĩnh viễn khỏi luồng xử lý.</strong></li>
</ol>

<p>Để dựng <code>DefaultErrorHandler</code> đạt chuẩn production cho bài toán thử lại chặn (blocking retry), bạn ghép đúng ba mảnh sau:</p>
<ul>
  <li><strong>Lùi dần theo hàm mũ có trần:</strong> Dùng <code>ExponentialBackOffWithMaxRetries(int maxRetries)</code> (vd <code>maxRetries = 3</code>, <code>initialInterval = 500 ms</code>, <code>multiplier = 2.0</code>, <code>maxInterval = 5000 ms</code>). Nhớ kỹ bẫy lệch-1 cực hay nhầm: cả <code>FixedBackOff(interval, maxAttempts)</code> lẫn <code>ExponentialBackOffWithMaxRetries(maxRetries)</code> đều chỉ đếm <strong>số lần THỬ LẠI</strong> — truyền số <code>3</code> nghĩa là chạy tổng cộng <strong>4 lần</strong> (1 lần gốc + 3 lần retry)!</li>
  <li><strong>Phân loại lỗi tường minh:</strong> Gọi <code>errorHandler.addNotRetryableExceptions(InvalidBookingException.class, IllegalArgumentException.class)</code> để mọi lỗi nghiệp vụ/dữ liệu sai cố định bay thẳng sang DLT với <code>0</code> lần retry lãng phí.</li>
  <li><strong><code>DeadLetterPublishingRecoverer</code> (bộ khôi phục đẩy thư chết) + bộ chọn đích an toàn:</strong> Đẩy bản ghi hỏng sang Dead-Letter Topic, giữ nguyên key, giữ nguyên byte gốc (tự trích mảng <code>byte[]</code> thô từ <code>DeserializationException.getData()</code> khi lỗi ở tầng giải tuần tự) và tự gắn bộ header chẩn đoán <code>kafka_dlt-*</code>.</li>
</ul>

<p><strong>Chi tiết dễ nhầm về partition của DLT &amp; bẫy <code>setVerifyPartition(false)</code>:</strong> Trong Spring Kafka 3.x và 4.x, <code>DeadLetterPublishingRecoverer</code> mặc định gửi bản ghi lỗi vào topic <code>&lt;topic-gốc&gt;-dlt</code> (cùng đuôi thường <code>-dlt</code> với <code>@RetryableTopic</code>; các bản Spring Kafka 2.x cũ mới dùng đuôi hoa <code>.DLT</code>) ở <strong>đúng số partition cũ</strong> (<code>cr.partition()</code>). Chuyện gì xảy ra nếu <code>labflow.bookings</code> có <strong>6 partition</strong>, còn <code>labflow.bookings-dlt</code> chỉ có <strong>1 partition</strong> theo mặc định của Kafka (<code>num.partitions=1</code>)? Mặc định <code>DeadLetterPublishingRecoverer</code> bật sẵn <strong><code>verifyPartition = true</code></strong>: trước khi gửi, Spring kiểm tra metadata partition của DLT, ghi log mức <code>WARN</code> báo partition <code>4</code> hoặc <code>5</code> không tồn tại, tự đổi đích sang <strong><code>partition = -1</code></strong> (băm theo key) và <strong>vẫn gửi được</strong> bản ghi vào DLT. Cái bẫy làm kẹt partition chỉ xảy ra khi ai đó chủ động tắt cơ chế kiểm tra này bằng <strong><code>recoverer.setVerifyPartition(false)</code></strong> (ví dụ để bỏ qua lượt hỏi metadata <code>partitionsFor()</code>) trên một DLT ít partition hơn topic nguồn: khi đó mọi lỗi ở partition <code>1..5</code> đều nhắm vào partition không tồn tại ⇒ ném lỗi ngay trong bước recover ⇒ offset không bao giờ commit được và partition chính đóng băng! <strong>Cách sửa:</strong> tạo DLT có số partition <code>&ge;</code> topic gốc, HOẶC giữ <code>verifyPartition = true</code> / truyền <code>destinationResolver</code> tường minh trả về <code>new TopicPartition(r.topic() + "-dlt", -1)</code> (vừa tránh kẹt khi tắt <code>verifyPartition</code>, vừa không phát log <code>WARN</code> lặp lại).</p>

<h4>Demo 1 (mô phỏng Java 21 chạy thật): <code>DefaultErrorHandler</code> mặc định vs. chuẩn production, hành vi <code>verifyPartition=true</code> và bẫy <code>setVerifyPartition(false)</code></h4>
<p>Chạy tệp Java 21 đơn lẻ này (không cần jar ngoài) để so sánh 5 kịch bản trên cùng lô 6 sự kiện LabFlow gồm tin sạch, lỗi SMTP tạm (lỗi 2 lần rồi qua), lỗi nghiệp vụ vĩnh viễn <code>InvalidBookingException</code> ở partition <code>4</code> và lỗi JSON hỏng <code>DeserializationException</code> ở partition <code>5</code>:</p>

<pre><code class="language-bash">java chay/kafka-6-2-spring-loi/01-mo-phong-default-error-handler.java</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/kafka-6-2-spring-loi/01-mo-phong-default-error-handler.java</span>
String dltTopic = rec.topic() + "-dlt";
int targetPartition = customResolverUseMinusOne ? -1 : rec.partition();
if (targetPartition &gt;= dltTopicPartitions &amp;&amp; !verifyPartition) {
    recoverErrors++;
    System.out.printf("  [LỖI RECOVER -&gt; KẸT PARTITION] p=%d offset=%d key=%s | setVerifyPartition(false) nhưng %s chỉ có %d partition, không có partition=%d!%n",
            rec.partition(), rec.offset(), rec.key(), dltTopic, dltTopicPartitions, targetPartition);
} else {
    if (targetPartition &gt;= dltTopicPartitions) {
        <span class="tok-comment">// Mặc định Spring Kafka 3.3+/4.x: verifyPartition=true -&gt; log WARN và tự đổi sang -1</span>
        fallbackWarns++;
        targetPartition = -1;
    }
    int actualPart = targetPartition == -1
            ? Math.floorMod(rec.key().hashCode(), dltTopicPartitions)
            : targetPartition;
    byte[] bytesToSave = (ex instanceof DeserializationException de) ? de.rawData : rec.rawBytes();
    dltLog.add(new DltRecord(dltTopic, actualPart, rec.key(),
            Base64.getEncoder().encodeToString(bytesToSave), dltHeaders));
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (Mac OS X aarch64, Java 21.0.9) — mô phỏng Spring DefaultErrorHandler &amp; DeadLetterPublishingRecoverer.
Tham số: MAX_RETRIES=3 | TRANSIENT_FAILS=2 | DLT_PARTITIONS_BAD=1 | thời điểm=2026-12-27T14:20:47.966321Z

=== KỊCH BẢN A: DefaultErrorHandler mặc định (FixedBackOff 0ms x 9 retry, KHÔNG có DeadLetterPublishingRecoverer) ===
  [OK] p=0 offset=0 key=BK-701 sau 1 lần thử
  [OK] p=1 offset=0 key=BK-702 sau 3 lần thử
  [OK] p=2 offset=0 key=BK-703 sau 1 lần thử
  [LOG &amp; SKIP -&gt; MẤT TIN] p=4 offset=0 key=BK-704 | lỗi=InvalidBookingException | tổng thử=10
  [LOG &amp; SKIP -&gt; MẤT TIN] p=5 offset=0 key=BK-705 | lỗi=DeserializationException | tổng thử=1
  [OK] p=3 offset=0 key=BK-706 sau 1 lần thử
  Tổng kết: succeeded=4 | dltEvents=0 | lostEvents=2 | recoverErrors=0 | fallbackWarns=0 | wastedRetries=9 | simBackoffMs=0

=== KỊCH BẢN B: Cấu hình CHUẨN (ExponentialBackOff 500ms x2 maxRetries=3 + addNotRetryable + DLT 6 partition) ===
  [OK] p=0 offset=0 key=BK-701 sau 1 lần thử
  [OK] p=1 offset=0 key=BK-702 sau 3 lần thử
  [OK] p=2 offset=0 key=BK-703 sau 1 lần thử
  [-&gt; DLT] labflow.bookings-dlt p=4 | key=BK-704 | lỗi=InvalidBookingException | tổng thử=1 | bytesGốc=29B
  [-&gt; DLT] labflow.bookings-dlt p=5 | key=BK-705 | lỗi=DeserializationException | tổng thử=1 | bytesGốc=22B
  [OK] p=3 offset=0 key=BK-706 sau 1 lần thử
  Tổng kết: succeeded=4 | dltEvents=2 | lostEvents=0 | recoverErrors=0 | fallbackWarns=0 | wastedRetries=0 | simBackoffMs=1500
  Mẫu DLT cuối: topic=labflow.bookings-dlt p=5 key=BK-705 rawBase64=e2Jvb2tpbmdJZDpCUk9LRU5fSlNPTg== headers={kafka_dlt-original-topic=labflow.bookings, kafka_dlt-original-partition=5, kafka_dlt-original-offset=0, kafka_dlt-exception-fqcn=MoPhongDefaultErrorHandler$DeserializationException, kafka_dlt-exception-message=Unexpected character 'b' at pos 1}

=== KỊCH BẢN C1 (BẪY): DLT chỉ có 1 partition + setVerifyPartition(false) + giữ partition gốc (p=4, p=5) ===
  [OK] p=0 offset=0 key=BK-701 sau 1 lần thử
  [OK] p=1 offset=0 key=BK-702 sau 3 lần thử
  [OK] p=2 offset=0 key=BK-703 sau 1 lần thử
  [LỖI RECOVER -&gt; KẸT PARTITION] p=4 offset=0 key=BK-704 | setVerifyPartition(false) nhưng labflow.bookings-dlt chỉ có 1 partition, không có partition=4!
  [LỖI RECOVER -&gt; KẸT PARTITION] p=5 offset=0 key=BK-705 | setVerifyPartition(false) nhưng labflow.bookings-dlt chỉ có 1 partition, không có partition=5!
  [OK] p=3 offset=0 key=BK-706 sau 1 lần thử
  Tổng kết: succeeded=4 | dltEvents=0 | lostEvents=0 | recoverErrors=2 | fallbackWarns=0 | wastedRetries=0 | simBackoffMs=1500

=== KỊCH BẢN C2 (MẶC ĐỊNH 3.3+): DLT chỉ có 1 partition + verifyPartition=true (mặc định -&gt; WARN và tự đổi sang -1) ===
  [OK] p=0 offset=0 key=BK-701 sau 1 lần thử
  [OK] p=1 offset=0 key=BK-702 sau 3 lần thử
  [OK] p=2 offset=0 key=BK-703 sau 1 lần thử
  [WARN verifyPartition=true] labflow.bookings-dlt không có partition=4 (chỉ có 1) -&gt; tự đổi sang partition=-1 (băm theo key)
  [-&gt; DLT] labflow.bookings-dlt p=0 | key=BK-704 | lỗi=InvalidBookingException | tổng thử=1 | bytesGốc=29B
  [WARN verifyPartition=true] labflow.bookings-dlt không có partition=5 (chỉ có 1) -&gt; tự đổi sang partition=-1 (băm theo key)
  [-&gt; DLT] labflow.bookings-dlt p=0 | key=BK-705 | lỗi=DeserializationException | tổng thử=1 | bytesGốc=22B
  [OK] p=3 offset=0 key=BK-706 sau 1 lần thử
  Tổng kết: succeeded=4 | dltEvents=2 | lostEvents=0 | recoverErrors=0 | fallbackWarns=2 | wastedRetries=0 | simBackoffMs=1500
  Mẫu DLT cuối: topic=labflow.bookings-dlt p=0 key=BK-705 rawBase64=e2Jvb2tpbmdJZDpCUk9LRU5fSlNPTg== headers={kafka_dlt-original-topic=labflow.bookings, kafka_dlt-original-partition=5, kafka_dlt-original-offset=0, kafka_dlt-exception-fqcn=MoPhongDefaultErrorHandler$DeserializationException, kafka_dlt-exception-message=Unexpected character 'b' at pos 1}

=== KỊCH BẢN C3 (SỬA GỌN): DLT chỉ có 1 partition + custom resolver trả partition=-1 (băm theo key, 0 WARN) ===
  [OK] p=0 offset=0 key=BK-701 sau 1 lần thử
  [OK] p=1 offset=0 key=BK-702 sau 3 lần thử
  [OK] p=2 offset=0 key=BK-703 sau 1 lần thử
  [-&gt; DLT] labflow.bookings-dlt p=0 | key=BK-704 | lỗi=InvalidBookingException | tổng thử=1 | bytesGốc=29B
  [-&gt; DLT] labflow.bookings-dlt p=0 | key=BK-705 | lỗi=DeserializationException | tổng thử=1 | bytesGốc=22B
  [OK] p=3 offset=0 key=BK-706 sau 1 lần thử
  Tổng kết: succeeded=4 | dltEvents=2 | lostEvents=0 | recoverErrors=0 | fallbackWarns=0 | wastedRetries=0 | simBackoffMs=1500
  Mẫu DLT cuối: topic=labflow.bookings-dlt p=0 key=BK-705 rawBase64=e2Jvb2tpbmdJZDpCUk9LRU5fSlNPTg== headers={kafka_dlt-original-topic=labflow.bookings, kafka_dlt-original-partition=5, kafka_dlt-original-offset=0, kafka_dlt-exception-fqcn=MoPhongDefaultErrorHandler$DeserializationException, kafka_dlt-exception-message=Unexpected character 'b' at pos 1}</div>

<p>Đọc kỹ số đếm thật (đo trên máy soạn: macOS arm64, Java 21.0.9 — số đếm tất định trên mọi máy):</p>
<ul>
  <li><strong>Kịch bản A (mặc định của Spring):</strong> <code>BK-704</code> (<code>InvalidBookingException</code>) đốt vô ích <strong>9 lần retry</strong> (tổng <code>10</code> lần với độ trễ <code>0 ms</code>), sau đó cả <code>BK-704</code> lẫn <code>BK-705</code> biến mất vào log (<code>lostEvents=2 | dltEvents=0</code>).</li>
  <li><strong>Kịch bản B (chuẩn production):</strong> <code>BK-702</code> qua gọn ở lần thử 3 sau <code>500 + 1000 = 1500 ms</code> backoff mô phỏng; hai lỗi vĩnh viễn bay thẳng vào <code>labflow.bookings-dlt</code> với <strong>0 lần retry lãng phí</strong> (<code>wastedRetries=0 | lostEvents=0 | dltEvents=2</code>), giữ nguyên 22 byte JSON hỏng (<code>e2Jvb2tpbmdJZDpCUk9LRU5fSlNPTg==</code> chính là <code>{bookingId:BROKEN_JSON</code>) và đủ 5 header <code>kafka_dlt-*</code>!</li>
  <li><strong>Kịch bản C1 so với C2 và C3:</strong> Trên DLT chỉ có 1 partition, gọi <code>setVerifyPartition(false)</code> ở C1 làm cả <code>p=4</code> lẫn <code>p=5</code> hỏng ngay bước recover (<code>recoverErrors=2 | dltEvents=0</code>). Với mặc định <code>verifyPartition=true</code> của Spring Kafka 3.3+ ở C2, Spring ghi <code>WARN</code> rồi tự đổi sang <code>partition=-1</code> nên cả hai vẫn vào DLT ở partition <code>0</code> (<code>recoverErrors=0 | fallbackWarns=2 | dltEvents=2</code>). Trả tường minh <code>partition = -1</code> ở C3 đưa cả 2 vào partition <code>0</code> gọn gàng với <code>0</code> cảnh báo (<code>recoverErrors=0 | fallbackWarns=0 | dltEvents=2</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng <code>DefaultErrorHandler</code> tự đẩy sang DLT, dùng constructor một tham số của <code>DelegatingByTypeSerializer</code>, HOẶC gọi <code>setVerifyPartition(false)</code> trên DLT thiếu partition.</strong> Thứ nhất, nếu không truyền bean <code>DeadLetterPublishingRecoverer</code> tường minh, Spring Kafka chỉ log rồi bỏ qua bản ghi hỏng sau khi hết retry — mất dữ liệu âm thầm. Thứ hai, khi <code>ErrorHandlingDeserializer</code> bắt lỗi JSON vỡ, <code>DeadLetterPublishingRecoverer</code> gửi đi mảng <strong><code>byte[]</code> thô</strong> (từ <code>DeserializationException.getData()</code>), còn lỗi nghiệp vụ gửi DTO Java (<strong><code>BookingEvent</code></strong>)! Nếu template chỉ có <code>JsonSerializer</code>, Jackson sẽ mã hoá kép <code>byte[]</code> thành Base64 hoặc lỗi kiểu; còn nếu gọi constructor một tham số <code>new DelegatingByTypeSerializer(delegates)</code>, nó chỉ khớp <em>đúng lớp chính xác</em> (<code>assignable = false</code>), nên <code>BookingEvent</code> <strong>không</strong> khớp <code>Object.class</code> ⇒ ném <code>SerializationException</code> và chặn luôn lỗi nghiệp vụ vào DLT! Luôn dùng constructor hai tham số <strong><code>new DelegatingByTypeSerializer(delegates, true)</code></strong> kết hợp <strong><code>LinkedHashMap</code></strong> đặt <code>byte[].class</code> <em>trước</em> <code>Object.class</code> (hoặc cấp <code>KafkaTemplate</code> riêng theo kiểu). Thứ ba, hãy giữ <code>verifyPartition = true</code> (mặc định) hoặc trả <code>partition = -1</code> trong <code>destinationResolver</code> — tắt bằng <code>setVerifyPartition(false)</code> khi DLT có ít partition hơn topic chính sẽ làm kẹt bước recover!</p></div>

<h3>3. <code>@RetryableTopic</code> và <code>@DltHandler</code>: thử lại không chặn (Non-Blocking Retry Topics) gói gọn trong một annotation</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>, bạn đã thấy vì sao thử lại chặn (blocking retry) làm tụt thông lượng: vì Kafka chỉ giữ đúng một mốc offset commit cho mỗi partition, nên thử lại một tin chậm ngay trên luồng consumer chính sẽ chặn đứng toàn bộ các tin sạch đứng sau nó (<strong>chặn đầu hàng — head-of-line blocking</strong>). Tự tay dựng chuỗi topic thử lại nhiều bậc — viết consumer phụ, đọc header thời điểm đến hạn, gọi <code>consumer.pause()</code> và hẹn lịch <code>resume()</code> — tốn hàng trăm dòng dễ sai. <strong>Spring for Apache Kafka tự động hoá toàn bộ kiến trúc đó chỉ bằng hai annotation: <code>@RetryableTopic</code> và <code>@DltHandler</code>.</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Topic chính (<code>labflow.bookings</code>)</span><span class="lz-d">Listener ném lỗi tạm thời (vd <code>TransientSmtpException</code>). Spring lập tức đẩy bản ghi sang <code>-retry-1000</code> và commit offset trên topic chính — mọi tin sạch phía sau chạy tiếp không phải chờ 1 ms!</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Bậc retry 1 (<code>-retry-1000</code>)</span><span class="lz-d">Một consumer riêng do Spring quản lý đọc tin, soi header <code>retry_topic-backoff-timestamp</code>. Chưa tới giờ ⇒ tự gọi <code>consumer.pause()</code> (vẫn giữ nhịp heartbeat), tới giờ tự <code>resume()</code> xử lý lại.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Bậc retry 2 &amp; 3 (<code>-retry-2000</code>, <code>-retry-4000</code>)</span><span class="lz-d">Mỗi bậc cố định một mức trễ để bản ghi giữ đúng thứ tự đến hạn (FIFO). Vẫn lỗi ⇒ nhảy tiếp bậc sau cho tới khi cạn <code>attempts</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">DLT (<code>-dlt</code>) + <code>@DltHandler</code></span><span class="lz-d">Bản ghi cạn lượt — hoặc dính ngoại lệ nằm trong <code>exclude</code> — rơi vào <code>labflow.bookings-dlt</code>, kích hoạt phương thức <code>@DltHandler</code> để ghi sổ sự cố, tăng metric và báo trực chiến.</span></div>
</div>

<h4>Các thuộc tính cốt lõi của <code>@RetryableTopic</code> (và lưu ý Spring Kafka 3 vs. 4)</h4>
<table>
  <thead>
    <tr>
      <th>Thuộc tính</th>
      <th>Điều khiển cái gì</th>
      <th>Khuyến nghị production &amp; bẫy hay gặp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>attempts</code></td>
      <td><strong>Tổng số lần thử BAO GỒM cả lần đầu trên topic chính</strong> (mặc định <code>"3"</code> = 1 chính + 2 retry topic).</td>
      <td><strong>Ngược hẳn với <code>FixedBackOff</code>!</strong> Đặt <code>attempts = "4"</code> sinh ra 3 retry topic (tương đương <code>maxRetries = 3</code> của <code>DefaultErrorHandler</code>).</td>
    </tr>
    <tr>
      <td><code>backoff</code></td>
      <td>Lịch lùi dần (vd <code>@Backoff(delay = 1000, multiplier = 2.0, maxDelay = 10000)</code>).</td>
      <td>Dùng <code>org.springframework.retry.annotation.Backoff</code> ở Spring Kafka 3.x (Boot 3); Spring Kafka 4.0 thay bằng annotation riêng <code>org.springframework.kafka.annotation.BackOff</code> của Spring Kafka.</td>
    </tr>
    <tr>
      <td><code>topicSuffixingStrategy</code></td>
      <td>Cách đặt tên retry topic: <code>SUFFIX_WITH_DELAY_VALUE</code> (mặc định: <code>-retry-1000</code>, <code>-retry-2000</code>) hoặc <code>SUFFIX_WITH_INDEX_VALUE</code> (<code>-retry-0</code>, <code>-retry-1</code>).</td>
      <td><code>SUFFIX_WITH_INDEX_VALUE</code> ổn định hơn hẳn với Terraform/GitOps vì sau này đổi thời gian trễ không bị đổi tên topic!</td>
    </tr>
    <tr>
      <td><code>sameIntervalTopicReuseStrategy</code></td>
      <td><code>SINGLE_TOPIC</code> (mặc định) hay <code>MULTIPLE_TOPICS</code> khi các lượt retry liên tiếp có cùng khoảng trễ (delay cố định hoặc chạm trần <code>maxDelay</code>). Thay cho <code>fixedDelayTopicStrategy</code> cũ đã bỏ ở 3.3.</td>
      <td>Giữ mặc định <code>SINGLE_TOPIC</code> để tránh sinh dư thừa retry topic và consumer container khi khoảng trễ lặp lại; chỉ đổi sang <code>MULTIPLE_TOPICS</code> nếu thực sự cần tách riêng từng lượt.</td>
    </tr>
    <tr>
      <td><code>dltStrategy</code></td>
      <td><strong><code>ALWAYS_RETRY_ON_ERROR</code> (mặc định)</strong>, <code>FAIL_ON_ERROR</code> hoặc <code>NO_DLT</code>.</td>
      <td><strong>Phải khai báo tường minh <code>dltStrategy = DltStrategy.FAIL_ON_ERROR</code></strong> và viết <code>@DltHandler</code> an toàn không ném lỗi — để mặc định <code>ALWAYS_RETRY_ON_ERROR</code> rất dễ làm bản ghi DLT lặp vô tận!</td>
    </tr>
    <tr>
      <td><code>autoCreateTopics</code></td>
      <td>Cho phép Spring tự đăng ký bean <code>NewTopic</code> qua <code>KafkaAdmin</code> hay không (mặc định <code>"true"</code>).</td>
      <td>Đặt <code>"false"</code> trên production (hoặc truyền biến <code>&#36;{labflow.kafka.auto-create:false}</code>) và tạo sẵn mọi retry/DLT topic bằng IaC/Terraform!</td>
    </tr>
    <tr>
      <td><code>exclude</code> / <code>include</code></td>
      <td>Lớp ngoại lệ đẩy thẳng vào DLT (<code>exclude</code>) hoặc chỉ cho phép retry (<code>include</code>).</td>
      <td>Luôn đưa lỗi validate và giải tuần tự vào <code>exclude</code> để tin độc bỏ qua toàn bộ chặng retry.</td>
    </tr>
    <tr>
      <td><code>kafkaTemplate</code></td>
      <td>Tên bean <code>KafkaTemplate</code> dùng để đẩy tin sang retry topic và DLT (mặc định dùng bean <code>KafkaTemplate</code> chính của Boot, <strong>không</strong> dùng recoverer của <code>DefaultErrorHandler</code>).</td>
      <td>Nếu producer chính chỉ dùng <code>JsonSerializer</code> (như Bài 6.1), mảng <code>byte[]</code> thô từ <code>DeserializationException</code> vào <code>-dlt</code> sẽ bị mã hoá thành chuỗi Base64! Hãy trỏ tới bean <code>retryDltKafkaTemplate</code> dùng chung <code>DelegatingByTypeSerializer(delegates, true)</code>.</td>
    </tr>
  </tbody>
</table>

<h4>So sánh chọn chiến lược: <code>DefaultErrorHandler</code> (Chặn) vs. <code>@RetryableTopic</code> (Không chặn)</h4>
<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th><code>DefaultErrorHandler</code> (Thử lại chặn)</th>
      <th><code>@RetryableTopic</code> (Retry Topic không chặn)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Thứ tự theo key</td>
      <td><strong>Giữ chặt tuyệt đối</strong> trong từng partition.</td>
      <td><strong>Bị xáo trộn giữa topic chính &amp; retry topic</strong> (bắt buộc có chốt phiên bản / trạng thái đơn điệu!).</td>
    </tr>
    <tr>
      <td>Chặn đầu hàng (Head-of-line)</td>
      <td>Có — mọi tin sạch phía sau trong cùng partition phải đứng chờ.</td>
      <td><strong>Không</strong> — partition chính đi tiếp ngay lập tức.</td>
    </tr>
    <tr>
      <td>Cửa sổ retry an toàn</td>
      <td>Ngắn (tổng chỉ vài giây để tránh chặn đầu hàng; vì <code>DefaultErrorHandler</code> <code>seek</code> rồi để container gọi <code>poll()</code> lại giữa các lượt thử, giới hạn <code>max.poll.interval.ms</code> áp cho từng lượt xử lý + backoff, không phải tổng toàn bộ các lượt retry).</td>
      <td>Dài (vài phút hoặc vài giờ qua các bậc retry topic).</td>
    </tr>
    <tr>
      <td>Chi phí topic &amp; luồng</td>
      <td>Thấp: 1 topic chính + 1 DLT + 1 listener container.</td>
      <td>Cao hơn: 1 chính + <em>N</em> retry topic + 1 DLT + các consumer container riêng cho từng topic.</td>
    </tr>
    <tr>
      <td>Hợp với phần nào của LabFlow</td>
      <td><strong>Trạng thái đặt phòng / sổ phí phạt</strong> nơi <code>v1</code> tuyệt đối không được ghi đè <code>v2</code>.</td>
      <td><strong>Gửi email/SMS/webhook thông báo</strong> nơi 1 sinh viên lỗi SMTP không được làm chậm 500 người khác.</td>
    </tr>
  </tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cần thứ tự nghiêm ngặt theo key (thanh toán, số dư, vòng đời đặt phòng)</div><div class="lz-nsub">Dùng <code>DefaultErrorHandler</code> với exponential backoff ngắn (vd 500 ms &rarr; 1 s &rarr; 2 s) + <code>DeadLetterPublishingRecoverer</code> + <code>addNotRetryableExceptions</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tác dụng phụ độc lập / cần retry lâu (email, thông báo đẩy, webhook đối tác)</div><div class="lz-nsub">Dùng <code>@RetryableTopic</code> + <code>@DltHandler</code> + <code>exclude</code> cho lỗi vĩnh viễn, và gắn thêm chốt phiên bản (Version Guard) ở DB nếu hai bản cập nhật cùng key có thể đua nhau.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hạ nguồn chết hẳn 100% (PostgreSQL hoặc cổng SMTP sập kéo dài)</div><div class="lz-nsub">Cả blocking retry lẫn retry topic đều không cứu được DB chết — hãy gắn cầu dao (circuit breaker) gọi <code>KafkaListenerEndpointRegistry.getListenerContainer(id).pause()</code> rồi <code>resume()</code> khi hạ nguồn sống lại!</div></div></div>
</div>

<h4>Demo 2 (mô phỏng Node.js chạy thật): Đối chiếu <code>DefaultErrorHandler</code> vs. <code>@RetryableTopic</code> (chờ đầu hàng &amp; ghi đè ngược thứ tự)</h4>
<p>Chạy Demo 2 để thấy tận mắt phép quy đổi <code>maxRetries</code> vs. <code>attempts</code> cùng số đếm thời gian chờ đầu hàng và lỗi ghi đè ngược trên luồng 8 sự kiện LabFlow (<code>BK-701</code> v1 gặp lỗi SMTP 2 lần, <code>BK-701</code> v2 sạch đến ngay sau đó, còn <code>BK-707</code> rơi vào ngoại lệ <code>InvalidBookingException</code> nằm trong <code>exclude</code>):</p>

<pre><code class="language-bash">node chay/kafka-6-2-spring-loi/02-mo-phong-retryable-topic-vs-blocking.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-6-2-spring-loi/02-mo-phong-retryable-topic-vs-blocking.mjs</span>
function applyState(db, ev, useVersionGuard) {
  const cur = db.get(ev.key);
  if (useVersionGuard &amp;&amp; cur &amp;&amp; ev.ver &lt; cur.ver) {
    return { applied: false, staleSkipped: true, overwrite: false };
  }
  const overwrite = Boolean(cur &amp;&amp; ev.ver &lt; cur.ver);
  db.set(ev.key, { ver: ev.ver, state: ev.state });
  return { applied: true, staleSkipped: false, overwrite };
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node v22.23.3) — mô phỏng DefaultErrorHandler vs @RetryableTopic.
Tham số: ATTEMPTS=4 (tổng số lần thử) | TRANSIENT_FAILS=2 | FIRST_DELAY_MS=1000ms

=== PHẦN A: ĐỐI CHIẾU THAM SỐ DỄ NHẦM &amp; CHUỖI TOPIC @RetryableTopic ===
  FixedBackOff / ExponentialBackOffWithMaxRetries(maxRetries=3) =&gt; tổng 4 lần thử (1 gốc + 3 retry)
  @RetryableTopic(attempts="4")                                  =&gt; tổng 4 lần thử (1 topic chính + 3 retry topic)
  Chuỗi topic tự sinh: labflow.bookings -&gt; labflow.bookings-retry-1000 -&gt; labflow.bookings-retry-2000 -&gt; labflow.bookings-retry-4000 -&gt; labflow.bookings-dlt

=== PHẦN B: SO SÁNH 3 CHẾ ĐỘ TRÊN LÔ 8 SỰ KIỆN (BK-701 v1 lỗi tạm, BK-701 v2 sạch, BK-707 exclude) ===
Chế độ                                            | Tin sạch bị chặn | Tổng chờ đầu hàng | BK-701 cuối           | Ghi đè ngược | Bỏ bản cũ | Vào DLT
--------------------------------------------------+------------------+-------------------+-----------------------+--------------+-----------+--------
DefaultErrorHandler (Blocking, maxRetries=3)      |                6 |           18000ms | BOOKING_CANCELLED(v2) |            0 |         0 |       1
@RetryableTopic (attempts=4) KHÔNG Version Guard  |                0 |               0ms | BOOKING_CREATED(v1)   |            1 |         0 |       1
@RetryableTopic (attempts=4) + Version Guard      |                0 |               0ms | BOOKING_CANCELLED(v2) |            0 |         1 |       1

=== PHẦN C: CHI TIẾT BẢN GHI VÀO @DltHandler (CHẾ ĐỘ 3) ===
  [@DltHandler] key=BK-707 | nguyên nhân=InvalidBookingException | số bước retry đã đi qua=0</div>

<p>Nhìn các con số phân tách rõ ràng ba chiến lược (đo trên máy soạn: macOS arm64, Node v22.23.3 — số đếm tất định):</p>
<ul>
  <li><strong><code>DefaultErrorHandler</code> (Chặn):</strong> Giữ đúng trạng thái cuối của <code>BK-701</code> là <code>BOOKING_CANCELLED(v2)</code> (<code>outOfOrderOverwrites=0</code>), nhưng làm cả <strong>6</strong> tin sạch phía sau phải chờ oan <code>3000 ms</code> mỗi tin (tổng chờ đầu hàng <code>18000ms</code>)!</li>
  <li><strong><code>@RetryableTopic</code> KHÔNG có Version Guard:</strong> Kéo thời gian chờ đầu hàng về <strong><code>0 ms</code></strong> và đưa <code>BK-707</code> (thuộc <code>exclude</code>) thẳng tới <code>@DltHandler</code> sau <code>0</code> bước retry — nhưng khi <code>BK-701</code> v1 từ <code>-retry-2000</code> quay về, nó ghi đè ngược lệnh huỷ phòng mới hơn quay lại <code>BOOKING_CREATED(v1)</code> (<code>outOfOrderOverwrites=1</code>)!</li>
  <li><strong><code>@RetryableTopic</code> + Version Guard:</strong> Không chặn đầu hàng (<code>0 ms</code>), không ghi đè ngược (<code>0</code>, bỏ qua an toàn <code>1</code> bản cũ), trạng thái cuối vẫn chuẩn <code>BOOKING_CANCELLED(v2)</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gắn <code>@RetryableTopic</code> tràn lan cho mọi listener mà quên kiểm tra thứ tự, <code>autoCreateTopics</code> và độ phình container.</strong> Thứ nhất, <code>@RetryableTopic</code> phá vỡ thứ tự theo key bất cứ khi nào bản ghi mới hơn đi qua topic chính trước khi bản ghi cũ từ retry topic quay lại — luôn bảo vệ các lệnh cập nhật trạng thái bằng chốt phiên bản đơn điệu (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>). Thứ hai, để mặc định <code>autoCreateTopics = "true"</code> trên production sẽ hoặc vỡ quyền ACL (không có quyền <code>CREATE</code> topic), hoặc lặng lẽ tạo ra các topic chỉ có <code>RF=1</code> và <code>num.partitions=1</code>! Thứ ba, mỗi listener <code>@RetryableTopic(attempts = "4")</code> tự đẻ thêm <strong>4 topic phụ và 4 container consumer nữa</strong> (3 retry + 1 DLT) — gắn bừa lên 30 topic là nhân 5 lần số luồng consumer và số partition trên cụm broker!</p></div>

<h3>4. Vận hành Dead-Letter Topic (DLT) trong Spring: Headers chẩn đoán, <code>@DltHandler</code> chuẩn và Replay không phình header</h3>
<p>Dead-Letter Topic là <strong>hộp thư sự cố cần xử lý, không phải thùng rác để quên</strong>. Mọi bản ghi rơi vào DLT qua Spring Kafka đều mang sẵn bộ header chẩn đoán (các hằng số trong <code>org.springframework.kafka.support.KafkaHeaders</code>) để người trực sự cố tìm ra gốc rễ mà không phải mò mẫm hàng triệu dòng log:</p>

<table>
  <thead>
    <tr>
      <th>Header DLT của Spring</th>
      <th>Hằng số trong <code>KafkaHeaders</code></th>
      <th>Giá trị chẩn đoán</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>kafka_dlt-original-topic</code></td>
      <td><code>DLT_ORIGINAL_TOPIC</code></td>
      <td>Tên chính xác của topic gốc bị lỗi (rất cần khi nhiều topic đổ chung một DLT).</td>
    </tr>
    <tr>
      <td><code>kafka_dlt-original-partition</code></td>
      <td><code>DLT_ORIGINAL_PARTITION</code></td>
      <td>Số partition gốc (giúp phát hiện lệch partition hoặc tin độc nằm ở đúng một partition).</td>
    </tr>
    <tr>
      <td><code>kafka_dlt-original-offset</code></td>
      <td><code>DLT_ORIGINAL_OFFSET</code></td>
      <td>Đúng vị trí offset trên log nguồn để đối chiếu audit và chống trùng.</td>
    </tr>
    <tr>
      <td><code>kafka_dlt-original-consumer-group</code></td>
      <td><code>DLT_ORIGINAL_CONSUMER_GROUP</code></td>
      <td>Dịch vụ / consumer group nào bị lỗi — sống còn khi có 4 nhóm cùng đọc <code>labflow.bookings</code>.</td>
    </tr>
    <tr>
      <td><code>kafka_dlt-exception-fqcn</code></td>
      <td><code>DLT_EXCEPTION_FQCN</code></td>
      <td>Tên đầy đủ của lớp ngoại lệ Java — khoá lọc chính khi muốn replay có chọn lọc!</td>
    </tr>
    <tr>
      <td><code>kafka_dlt-exception-message</code></td>
      <td><code>DLT_EXCEPTION_MESSAGE</code></td>
      <td>Thông điệp lỗi cho người đọc (tuyệt đối không nhét dữ liệu cá nhân PII vào đây!).</td>
    </tr>
    <tr>
      <td><code>kafka_dlt-exception-stacktrace</code></td>
      <td><code>DLT_EXCEPTION_STACKTRACE</code></td>
      <td>Dấu vết ngăn xếp — rất hữu ích để debug, nhưng sẽ phình bản ghi cực nhanh nếu không dọn trước khi replay!</td>
    </tr>
  </tbody>
</table>

<h4>Ba nguyên tắc viết <code>@DltHandler</code> và Replay DLT an toàn trong Spring</h4>
<ol>
  <li><strong>Giữ <code>@DltHandler</code> thật nhẹ và không ném lỗi dây chuyền:</strong> Bên trong <code>@DltHandler</code>, chỉ ghi log có cấu trúc, lưu một dòng tóm tắt vào bảng sự cố PostgreSQL (<code>dlt_incident_audit</code>) và tăng bộ đếm Micrometer gắn nhãn <code>exceptionFqcn</code> (nhớ <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-1-loi-khong-phai-log">Observability 7.1 — Một lỗi không phải một dòng log</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">9.1 — Một cảnh báo là lời hứa sẽ đánh thức ai đó</a>). Tuyệt đối không gọi thẳng lại máy chủ SMTP/HTTP đang sập ngay trong <code>@DltHandler</code>!</li>
  <li><strong>Dọn sạch header <code>kafka_dlt-*</code> cũ khi retry/replay:</strong> Kafka cho phép <em>nhiều header trùng tên khoá</em> trên cùng một bản ghi. Nếu một bản ghi đi vòng DLT &rarr; replay &rarr; lỗi &rarr; DLT năm lần mà không xoá header cũ, mỗi vòng lại chồng thêm vài kilobyte <code>kafka_dlt-exception-stacktrace</code> cho tới khi vượt trần <code>max.message.bytes</code> và không gửi được nữa! Trong Spring Kafka, hãy giữ <code>DeadLetterPublishingRecoverer.setStripPreviousExceptionHeaders(true)</code> (mặc định bật ở bản mới) và lọc sạch header <code>kafka_dlt-*</code> cũ trong công cụ replay trước khi phát lại.</li>
  <li><strong>Replay có lọc và có trần <code>x-replay-count</code>:</strong> Không bao giờ phát lại mù quáng cả DLT! Chỉ lọc đúng nhóm lỗi tạm đã sửa xong theo <code>kafka_dlt-exception-fqcn</code> (vd chỉ phát lại <code>SmtpTimeoutException</code> khi cổng mail sống lại, giữ nguyên <code>DeserializationException</code> và <code>InvalidBookingException</code> để sửa tay) và chặn mọi bản ghi có <code>x-replay-count &ge; MAX_REPLAY</code> để triệt tiêu vòng lặp ping-pong.</li>
</ol>

<h4>Demo 3 (mô phỏng Node.js chạy thật): Metric <code>@DltHandler</code>, bẫy phình header stacktrace và Replay DLT có lọc</h4>
<p>Chạy Demo 3 để quan sát <code>@DltHandler</code> gom metric cho 5 bản ghi DLT theo lớp ngoại lệ, đo tốc độ phình header qua 5 vòng replay khi <code>strip=false</code> so với <code>strip=true</code>, và chạy quy trình Replay có lọc với trần <code>MAX_REPLAY=2</code>:</p>

<pre><code class="language-bash">node chay/kafka-6-2-spring-loi/03-mo-phong-dlt-handler-va-replay-spring.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-6-2-spring-loi/03-mo-phong-dlt-handler-va-replay-spring.mjs</span>
if (FILTER_EXCEPTION !== 'ALL' &amp;&amp; fqcn !== FILTER_EXCEPTION) {
  skippedByFilter++;
  continue;
}
if (curReplay &gt;= MAX_REPLAY) {
  skippedByMaxReplay++;
  continue;
}
let outHeaders = Object.entries(m.headers).filter(([k]) =&gt; k !== 'x-replay-count');
if (STRIP_OLD_HEADERS) {
  outHeaders = outHeaders.filter(([k]) =&gt; !k.startsWith('kafka_dlt-'));
}
outHeaders.push(['x-replay-count', String(curReplay + 1)]);</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node v22.23.3) — mô phỏng @DltHandler, phình header &amp; Replay DLT trong Spring Kafka.
Tham số: MAX_REPLAY=2 | STRIP_OLD_HEADERS=true | FILTER_EXCEPTION=vn.labflow.SmtpTimeoutException

=== PHẦN A: @DltHandler GHI BẢNG SỰ CỐ &amp; PHÂN NHÓM METRIC (5 bản ghi trong labflow.bookings-dlt) ===
  [DLT AUDIT] dltOffset=0 key=BK-801 orig=labflow.bookings[p=1,off=412] ex=SmtpTimeoutException replay=0
  [DLT AUDIT] dltOffset=1 key=BK-802 orig=labflow.bookings[p=3,off=518] ex=DeserializationException replay=0
  [DLT AUDIT] dltOffset=2 key=BK-803 orig=labflow.bookings[p=2,off=609] ex=SmtpTimeoutException replay=2
  [DLT AUDIT] dltOffset=3 key=BK-804 orig=labflow.bookings[p=4,off=701] ex=InvalidBookingException replay=0
  [DLT AUDIT] dltOffset=4 key=BK-805 orig=labflow.bookings[p=0,off=815] ex=SmtpTimeoutException replay=1
  Metric cảnh báo theo loại lỗi:
    - labflow_dlt_records_total{exception="vn.labflow.SmtpTimeoutException"} = 3
    - labflow_dlt_records_total{exception="org.springframework.kafka.support.serializer.DeserializationException"} = 1
    - labflow_dlt_records_total{exception="vn.labflow.InvalidBookingException"} = 1

=== PHẦN B: BẪY PHÌNH HEADER STACKTRACE KHI REPLAY NHIỀU VÒNG (so sánh strip=false vs strip=true) ===
  Sau vòng 1: strip=false -&gt; 8638 bytes (9 headers) | strip=true -&gt; 4398 bytes (7 headers)
  Sau vòng 3: strip=false -&gt; 17100 bytes (13 headers) | strip=true -&gt; 4398 bytes (7 headers)
  Sau vòng 5: strip=false -&gt; 25562 bytes (17 headers) | strip=true -&gt; 4398 bytes (7 headers)

=== PHẦN C: REPLAY DLT CÓ LỌC &amp; CHỐT TRẦN x-replay-count ===
  [REPLAY THÀNH CÔNG] key=BK-801 | x-replay-count=1 | headerBytes=15B
  [BỎ QUA - LỌC LỖI] key=BK-802 (DeserializationException) -&gt; giữ lại DLT để sửa tay
  [CHẶN - HẾT TRẦN]  key=BK-803 (x-replay-count=2 &gt;= MAX_REPLAY=2) -&gt; chặn vòng lặp vô tận
  [BỎ QUA - LỌC LỖI] key=BK-804 (InvalidBookingException) -&gt; giữ lại DLT để sửa tay
  [REPLAY THÀNH CÔNG] key=BK-805 | x-replay-count=2 | headerBytes=15B
  Tổng kết Replay: replayedOk=2 | skippedByFilter=2 | skippedByMaxReplay=1 | reenteredDlt=0 | maxReplayedHeaderBytes=15B</div>

<p>Xem kỹ kết quả đo thật (trên máy soạn: macOS arm64, Node v22.23.3 — số đếm tất định): ở Phần B, quên dọn header stacktrace cũ khiến phần header phình từ <code>4398 B</code> lên tới <strong><code>25562 B</code></strong> chỉ sau 5 vòng (tăng tuyến tính mỗi lượt), trong khi <code>strip=true</code> giữ gọn đúng <code>4398 B</code>. Ở Phần C, lọc đúng <code>SmtpTimeoutException</code> với trần <code>MAX_REPLAY=2</code> phục hồi thành công <code>2</code> tin hợp lệ (<code>BK-801</code>, <code>BK-805</code>) với header sạch chỉ <code>15 B</code>, giữ yên <code>2</code> lỗi vĩnh viễn trong DLT, chặn đứng <code>BK-803</code> ở trần và có <strong><code>0</code></strong> bản ghi rơi ngược lại DLT!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi DLT là "thùng rác quên lãng" (không gắn cảnh báo, hết 7 ngày retention là Kafka xoá mất đơn hàng thật) HOẶC để <code>@DltHandler</code> ném ngoại lệ dưới mặc định <code>DltStrategy.ALWAYS_RETRY_ON_ERROR</code>.</strong> Nếu không ai giám sát <code>labflow_dlt_records_total</code> và DLT kế thừa mặc định 7 ngày lưu trữ (<code>retention.ms=604800000</code>), một lỗi deploy âm thầm có thể chôn vùi hàng nghìn lượt đặt phòng cả tuần rồi bị broker xoá sạch vĩnh viễn! Luôn đặt retention cho DLT dài hơn (vd 30 ngày) kèm trần <code>retention.bytes</code>, gắn cảnh báo ngay khi DLT tăng bất thường (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>), khai báo tường minh <code>dltStrategy = DltStrategy.FAIL_ON_ERROR</code> và không bao giờ để <code>@DltHandler</code> ném lỗi tự do tạo vòng lặp vô tận ngay trên DLT.</p></div>

<h3>5. Mã Spring Boot + Spring Kafka hoàn chỉnh cho LabFlow</h3>
<p><em>(Các đoạn mã Spring Boot thật và lệnh CLI Kafka dưới đây không chạy trực tiếp trong bài — cần cụm Kafka 4.4.0 dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> và thư viện <code>spring-kafka</code>; hành vi tương đương đã chạy thật ở Demo 1–3 phía trên. Mã nhắm Spring Boot 3.x / Spring Kafka 3.x; chú thích chỉ rõ điểm đổi ở Boot 4 / Spring Kafka 4.0.)</em></p>

<h4>1) Mẫu A — Hai bean <code>KafkaTemplate</code> (<code>@Primary</code> + <code>retryDltKafkaTemplate</code>) và <code>DefaultErrorHandler</code> chặn ngắn + <code>DeadLetterPublishingRecoverer</code></h4>
<p><strong>Vì sao phải khai hai bean <code>KafkaTemplate</code>?</strong> <code>@RetryableTopic</code> ở Mẫu B <em>không</em> dùng bean <code>DeadLetterPublishingRecoverer</code> của Mẫu A — nó đẩy tin sang các retry topic và <code>-dlt</code> qua một bean <code>KafkaTemplate</code>. Nếu để nó rơi về template mặc định chỉ có <code>JsonSerializer</code> như Bài 6.1, mảng <code>byte[]</code> thô khi gặp <code>DeserializationException</code> rơi vào <code>-dlt</code> sẽ bị Jackson mã hoá thành chuỗi Base64, mất nguyên byte gốc! Vì việc khai báo một bean <code>KafkaTemplate</code> riêng sẽ tắt <code>@ConditionalOnMissingBean(KafkaTemplate.class)</code> của Spring Boot, ta khai tường minh <strong>cả hai bean</strong>: <code>kafkaTemplate</code> gắn <code>@Primary</code> (dùng lại <code>ProducerFactory</code> tự cấu hình từ <code>application.yml</code> cho <code>BookingEventPublisher</code> Bài 6.1) và <code>retryDltKafkaTemplate</code> (dùng <code>DelegatingByTypeSerializer(delegates, true)</code>) để dùng chung cho cả Mẫu A lẫn Mẫu B.</p>
<pre><code class="language-java"><span class="tok-comment">// vn/labflow/config/KafkaErrorHandlingConfig.java</span>
package vn.labflow.config;

import java.util.LinkedHashMap;
import java.util.Map;
import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.serialization.ByteArraySerializer;
import org.apache.kafka.common.serialization.Serializer;
import org.apache.kafka.common.serialization.StringSerializer;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.autoconfigure.kafka.KafkaProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.kafka.core.DefaultKafkaProducerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.core.ProducerFactory;
import org.springframework.kafka.listener.CommonErrorHandler;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.kafka.support.ExponentialBackOffWithMaxRetries;
import org.springframework.kafka.support.serializer.DelegatingByTypeSerializer;
import org.springframework.kafka.support.serializer.JsonSerializer; <span class="tok-comment">// Boot 4: JacksonJsonSerializer</span>
import vn.labflow.events.InvalidBookingException;

@Configuration
public class KafkaErrorHandlingConfig {

    @Bean
    @Primary
    KafkaTemplate&lt;?, ?&gt; kafkaTemplate(ProducerFactory&lt;Object, Object&gt; producerFactory) {
        <span class="tok-comment">// KafkaTemplate chính cho BookingEventPublisher Bài 6.1 (dùng lại ProducerFactory Boot tự tạo</span>
        <span class="tok-comment">// từ application.yml). Cần khai tường minh vì bean retryDltKafkaTemplate bên dưới sẽ tắt</span>
        <span class="tok-comment">// cơ chế @ConditionalOnMissingBean(KafkaTemplate.class) của Spring Boot.</span>
        return new KafkaTemplate&lt;&gt;(producerFactory);
    }

    @Bean
    KafkaTemplate&lt;String, Object&gt; retryDltKafkaTemplate(KafkaProperties kafkaProperties) {
        <span class="tok-comment">// Dùng chung cho CẢ DeadLetterPublishingRecoverer (Mẫu A) LẪN @RetryableTopic (Mẫu B: retry + DLT):</span>
        <span class="tok-comment">// giữ nguyên mảng byte[] thô khi gặp DeserializationException (không bị JsonSerializer mã hoá Base64)</span>
        <span class="tok-comment">// trong khi vẫn tuần tự hoá DTO BookingEvent sang JSON bình thường!</span>
        Map&lt;String, Object&gt; props = kafkaProperties.buildProducerProperties(null);
        props.put(ProducerConfig.ACKS_CONFIG, "all");
        props.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, true);

        <span class="tok-comment">// LinkedHashMap đặt byte[].class TRƯỚC Object.class; assignable=true để BookingEvent khớp Object.class!</span>
        Map&lt;Class&lt;?&gt;, Serializer&lt;?&gt;&gt; delegates = new LinkedHashMap&lt;&gt;();
        delegates.put(byte[].class, new ByteArraySerializer());
        delegates.put(Object.class, new JsonSerializer&lt;&gt;());

        DefaultKafkaProducerFactory&lt;String, Object&gt; pf = new DefaultKafkaProducerFactory&lt;&gt;(
                props, new StringSerializer(), new DelegatingByTypeSerializer(delegates, true));
        return new KafkaTemplate&lt;&gt;(pf);
    }

    @Bean
    DeadLetterPublishingRecoverer deadLetterPublishingRecoverer(
            @Qualifier("retryDltKafkaTemplate") KafkaTemplate&lt;String, Object&gt; retryDltKafkaTemplate
    ) {
        <span class="tok-comment">// Dùng chung retryDltKafkaTemplate + thống nhất đuôi "-dlt" (khớp CLI &amp; @RetryableTopic)</span>
        <span class="tok-comment">// + partition=-1 tránh WARN/kẹt nếu DLT ít partition hơn</span>
        DeadLetterPublishingRecoverer recoverer = new DeadLetterPublishingRecoverer(
                retryDltKafkaTemplate,
                (record, ex) -&gt; new TopicPartition(record.topic() + "-dlt", -1)
        );
        recoverer.setStripPreviousExceptionHeaders(true);
        return recoverer;
    }

    @Bean
    CommonErrorHandler kafkaErrorHandler(DeadLetterPublishingRecoverer recoverer) {
        <span class="tok-comment">// 3 lần retry = tổng 4 lần thử: 0 ms (lần đầu) -&gt; 500 ms -&gt; 1000 ms -&gt; 2000 ms</span>
        ExponentialBackOffWithMaxRetries backOff = new ExponentialBackOffWithMaxRetries(3);
        backOff.setInitialInterval(500L);
        backOff.setMultiplier(2.0);
        backOff.setMaxInterval(5_000L);

        DefaultErrorHandler handler = new DefaultErrorHandler(recoverer, backOff);
        <span class="tok-comment">// Lỗi nghiệp vụ cố định bay thẳng sang DLT với 0 lần retry lãng phí</span>
        handler.addNotRetryableExceptions(InvalidBookingException.class, IllegalArgumentException.class);
        return handler;
    }
}</code></pre>

<h4>2) Mẫu B — <code>@RetryableTopic</code> không chặn + Version Guard + <code>@DltHandler</code> an toàn cho dịch vụ thông báo LabFlow</h4>
<pre><code class="language-java"><span class="tok-comment">// vn/labflow/notification/BookingRetryableNotificationConsumer.java</span>
package vn.labflow.notification;

import io.micrometer.core.instrument.MeterRegistry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.DltHandler;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.annotation.RetryableTopic;
import org.springframework.kafka.retrytopic.DltStrategy;
import org.springframework.kafka.retrytopic.TopicSuffixingStrategy;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.kafka.support.serializer.DeserializationException;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.retry.annotation.Backoff; <span class="tok-comment">// Spring Kafka 4.0: org.springframework.kafka.annotation.BackOff</span>
import org.springframework.stereotype.Component;
import vn.labflow.events.BookingEvent;
import vn.labflow.events.InvalidBookingException;

@Component
public class BookingRetryableNotificationConsumer {
    private static final Logger log = LoggerFactory.getLogger(BookingRetryableNotificationConsumer.class);
    private final NotificationService notificationService;
    private final DltAuditRepository dltAuditRepository;
    private final MeterRegistry meterRegistry;

    public BookingRetryableNotificationConsumer(
            NotificationService notificationService,
            DltAuditRepository dltAuditRepository,
            MeterRegistry meterRegistry
    ) {
        this.notificationService = notificationService;
        this.dltAuditRepository = dltAuditRepository;
        this.meterRegistry = meterRegistry;
    }

    @RetryableTopic(
            attempts = "4", <span class="tok-comment">// 1 topic chính + 3 retry topic (-retry-0, -retry-1, -retry-2) -&gt; -dlt</span>
            backoff = @Backoff(delay = 1_000, multiplier = 2.0, maxDelay = 10_000),
            kafkaTemplate = "retryDltKafkaTemplate", <span class="tok-comment">// Dùng chung template DelegatingByTypeSerializer để byte[] thô giữ nguyên trong -dlt</span>
            topicSuffixingStrategy = TopicSuffixingStrategy.SUFFIX_WITH_INDEX_VALUE,
            dltTopicSuffix = "-dlt",
            dltStrategy = DltStrategy.FAIL_ON_ERROR, <span class="tok-comment">// Ghi đè mặc định ALWAYS_RETRY_ON_ERROR!</span>
            autoCreateTopics = "&#36;{labflow.kafka.auto-create:false}", <span class="tok-comment">// false trên prod (IaC tạo sẵn topic!)</span>
            exclude = { InvalidBookingException.class, DeserializationException.class }
    )
    @KafkaListener(
            id = "labflow-notification-retryable",
            topics = "labflow.bookings",
            groupId = "&#36;{KAFKA_GROUP_PREFIX:dev}-labflow-notification-group"
    )
    public void onBookingEvent(
            @Payload BookingEvent event,
            @Header(KafkaHeaders.RECEIVED_TOPIC) String currentTopic
    ) {
        if (event.roomCode() == null || event.roomCode().isBlank()) {
            throw new InvalidBookingException("Missing roomCode for bookingId=" + event.bookingId());
        }
        <span class="tok-comment">// Idempotent + chốt phiên bản đơn điệu chặn ghi đè ngược khi retry quay lại muộn</span>
        log.info("Processing bookingId={} on topic={}", event.bookingId(), currentTopic);
        notificationService.sendIfLatestVersion(event);
    }

    @DltHandler
    public void onDeadLetter(
            @Payload(required = false) Object payload,
            @Header(KafkaHeaders.RECEIVED_KEY) String key,
            @Header(KafkaHeaders.DLT_ORIGINAL_TOPIC) String originalTopic,
            @Header(KafkaHeaders.DLT_ORIGINAL_PARTITION) int originalPartition,
            @Header(KafkaHeaders.DLT_ORIGINAL_OFFSET) long originalOffset,
            @Header(name = KafkaHeaders.DLT_EXCEPTION_FQCN, required = false) String exceptionFqcn,
            @Header(name = KafkaHeaders.DLT_EXCEPTION_MESSAGE, required = false) String exceptionMessage
    ) {
        String exClass = exceptionFqcn != null ? exceptionFqcn : "unknown";
        meterRegistry.counter("labflow_dlt_records_total", "exception", exClass).increment();
        log.error("DLT record key={} orig={}[p={},off={}] ex={} msg={}",
                key, originalTopic, originalPartition, originalOffset, exClass, exceptionMessage);
        <span class="tok-comment">// Lưu thông tin sự cố an toàn — KHÔNG ném lỗi hay gọi lại SMTP đang chết ở đây!</span>
        dltAuditRepository.saveIncident(key, originalTopic, originalPartition, originalOffset, exClass);
    }
}</code></pre>

<h4>3) Lệnh CLI tạo sẵn 3 retry topic (<code>-retry-0/1/2</code>), DLT lưu 30 ngày và soi header <code>kafka_dlt-*</code></h4>
<pre><code class="language-bash"><span class="tok-comment"># Chạy trên broker Docker KRaft ở máy bạn (Bài 0.2).</span>
<span class="tok-comment"># Mẫu B đặt autoCreateTopics=false nên phải tạo sẵn đủ 3 retry topic cùng 6 partition như labflow.bookings!</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.bookings-retry-0 --partitions 6 --replication-factor 1
kafka-topics.sh --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.bookings-retry-1 --partitions 6 --replication-factor 1
kafka-topics.sh --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.bookings-retry-2 --partitions 6 --replication-factor 1

<span class="tok-comment"># Tạo sẵn DLT dùng chung 6 partition, lưu 30 ngày kèm trần 1 GiB (trên prod dùng RF=3 + min.insync.replicas=2)</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.bookings-dlt --partitions 6 --replication-factor 1 &#92;
  --config retention.ms=2592000000 --config retention.bytes=1073741824

<span class="tok-comment"># Soi trực tiếp các header kafka_dlt-* và payload thô đang nằm trong DLT</span>
kafka-console-consumer.sh --bootstrap-server localhost:9092 &#92;
  --topic labflow.bookings-dlt --from-beginning &#92;
  --property print.key=true --property print.headers=true --max-messages 5</code></pre>

<div class="callout ok"><p><strong>Cầu nối tư duy cho người quen Node.js:</strong> Sang <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3 (Node.js với KafkaJS)</a>, bạn sẽ thấy KafkaJS <em>không</em> có sẵn annotation <code>@RetryableTopic</code> hay <code>DeadLetterPublishingRecoverer</code> tích hợp sẵn. Nắm vững kiến trúc Spring Kafka trong bài này chính là bản vẽ chuẩn để bạn tự đóng gói lớp xử lý lỗi/DLT bằng TypeScript: phân loại lỗi tạm vs. lỗi chết, ghi raw Buffer + header chẩn đoán vào DLT với <code>acks: -1</code> <em>trước</em> khi commit offset, và gọi <code>pause()/resume()</code> khi hạ nguồn sập!</p></div>

<h3>6. "Nếu… thì sao", bằng chứng thực tế có nguồn, bài học từ cuongthai.com và góc kẻ xấu</h3>

<h4>Bốn tình huống "Nếu… thì sao"</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nếu #1</span><span class="lz-t">Một lượt blocking retry trong <code>DefaultErrorHandler</code> chạy lâu vượt quá <code>max.poll.interval.ms</code> thì sao?</span><span class="lz-d">Vì <code>DefaultErrorHandler</code> <code>seek</code> rồi trả quyền cho container gọi <code>poll()</code> lại giữa các lần thử, giới hạn <code>max.poll.interval.ms</code> (mặc định <code>300000 ms</code>) áp cho <strong>từng lượt poll-tới-poll</strong> (xử lý + backoff của lượt đó), không phải tổng cửa sổ retry. Nếu một lượt gồm timeout HTTP chậm cộng backoff vượt quá <code>max.poll.interval.ms</code>, với giao thức classic thì <strong>chính client consumer ngừng gửi heartbeat và tự rời nhóm</strong>, kích hoạt bão rebalance (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>). Luôn giữ backoff mỗi lượt ngắn và đặt timeout chặt cho mọi lời gọi HTTP/DB!</span></div>
  <div class="lz-step"><span class="lz-k">Nếu #2</span><span class="lz-t">Chính bước ghi sang DLT trong <code>DeadLetterPublishingRecoverer</code> bị lỗi thì sao?</span><span class="lz-d">Ví dụ ứng dụng thiếu quyền ACL <code>WRITE</code> trên topic DLT, bản ghi vượt trần <code>max.message.bytes</code> hoặc ISR của broker tụt dưới <code>min.insync.replicas</code>. Spring <strong>không</strong> nuốt lỗi hay commit offset — bản ghi vẫn giữ nguyên vị trí chưa commit để không mất dữ liệu âm thầm, trong khi partition bị kẹt lại cho tới khi khắc phục lỗi ghi DLT.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu #3</span><span class="lz-t">Ứng dụng khai báo CẢ bean <code>DefaultErrorHandler</code> toàn cục LẪN listener gắn <code>@RetryableTopic</code> thì sao?</span><span class="lz-d">Spring Kafka dựng một đường ống container/xử lý lỗi nội bộ riêng cho các listener dùng <code>@RetryableTopic</code> — nó <em>không</em> dùng lại <code>DefaultErrorHandler</code> toàn cục hay <code>DeadLetterPublishingRecoverer</code> bên trong. Hãy khai báo <code>exclude</code>/<code>include</code> và <code>kafkaTemplate = "retryDltKafkaTemplate"</code> tường minh ngay trên <code>@RetryableTopic</code> (hoặc qua <code>RetryTopicConfigurationSupport</code>) để retry không chặn và DLT dùng đúng serializer và bộ phân loại lỗi.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu #4</span><span class="lz-t">Bạn dùng <code>AckMode.BATCH</code> mà bản ghi số 50 trong lô 100 bản ghi ném lỗi thì sao?</span><span class="lz-d"><code>DefaultErrorHandler</code> tự commit trước phần <code>0..49</code> đã chạy xong rồi chỉ <code>seek</code> quay lại offset <code>50</code> để retry — tránh xử lý trùng oan cả 50 bản ghi sạch đầu lô. Dù vậy, vẫn luôn viết listener idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>) phòng lúc JVM sập trước khi lệnh commit đó chạm broker.</span></div>
</div>

<h4>Bằng chứng thực tế ở hệ thống lớn (có nguồn chính thống)</h4>
<ul>
  <li><strong>Cloudflare (24/01/2023) — <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>:</strong> Khi vận hành Kafka consumer trên Kubernetes, Cloudflare phát hiện liveness probe chỉ kiểm tra kết nối tới broker đã báo nhầm consumer kẹt là "vẫn khoẻ". Họ chuyển sang kiểm tra xem committed offset có thực sự tiến lên không để tự khởi động lại consumer treo. Ở Spring Kafka, lỗi ghi DLT liên tục trong <code>DeadLetterPublishingRecoverer</code> — như thiếu quyền ACL <code>WRITE</code> trên DLT, bản ghi vượt <code>max.message.bytes</code> hoặc ISR tụt dưới <code>min.insync.replicas</code> — gây ra đúng triệu chứng đó: kết nối TCP vẫn sống, Spring Boot Actuator vẫn trả <code>UP</code>, nhưng committed offset đứng im hoàn toàn!</li>
  <li><strong>Google SRE Book — <em>"Addressing Cascading Failures"</em>:</strong> Thử lại liên tục không giãn cách (unthrottled retries) sẽ nhân tải tấn công thẳng vào dịch vụ hạ nguồn đang hấp hối, biến trục trặc ngắn thành sập diện rộng. Đó chính là lý do kỹ thuật buộc bạn phải thay <code>FixedBackOff(0L, 9L)</code> mặc định của Spring Kafka (9 lần retry cách nhau <code>0 ms</code>) bằng exponential backoff có trần — hoặc tạm dừng container qua cầu dao khi hạ nguồn sập hẳn.</li>
</ul>

<div class="note-ct"><strong>Bài học liên hệ từ sự cố thật của cuongthai.com (suy luận áp dụng sang Spring Kafka):</strong>
<ul>
  <li><strong>Cầu dao 10 phút + dò mỗi 30 giây trên cổng LLM của cuongthai.com:</strong> Khi gặp lỗi xác thực <code>401/403</code>, cuongthai.com không cố đấm ăn xôi bắn retry liên tục mà ngắt cầu dao 10 phút và gửi yêu cầu dò mỗi 30 giây. Tương tự trong Spring Kafka, thử lại các lỗi cố định (<code>401/403</code>, <code>InvalidBookingException</code>) chỉ đốt CPU và làm quá tải đối tác; hãy đưa vào <code>addNotRetryableExceptions</code> / <code>exclude</code> hoặc gọi <code>pause()</code> khi hạ nguồn chết.</li>
  <li><strong>Sự cố hay gặp (dev/test gửi email thật tới địa chỉ giả gây hàng chục thư trả về):</strong> Một lần chạy thử với cấu hình thật đã bắn email báo cáo thật ra ngoài. Khi viết API hoặc lệnh CLI để Replay DLT, bắt buộc phải có chế độ xem trước (dry-run), lọc chặt theo <code>kafka_dlt-exception-fqcn</code> và chốt hộp cát môi trường để không bao giờ phát lại nhầm rác test hay bắn bão email thật.</li>
  <li><strong>Sự cố phát hành ngày 19–20/08/2026 (hai phiên cùng bấm phát hành chồng lên một bản):</strong> Hai phiên làm việc chạy song song từng dựng đè lên cùng một bản phát hành vì xếp hàng không chặn được việc trùng. Tương tự, không bao giờ để hai người trực cùng bấm Replay DLT mà thiếu chốt khoá chống chạy chồng và cơ chế idempotent phía consumer (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</li>
</ul>
</div>

<h4>Góc kẻ xấu (các kịch bản tấn công giả định &amp; cách phòng)</h4>
<ul>
  <li><strong>Kịch bản giả định 1 — Tấn công khuếch đại DLT &amp; làm cạn đĩa (DLT Amplification / Stacktrace Bloat):</strong> Kẻ xấu tìm ra một form công khai đẩy sự kiện vào Kafka mà thiếu bước kiểm tra đầu vào chặt, rồi bơm liên tục dữ liệu gây lỗi nghiệp vụ. Mỗi bản ghi hỏng rơi vào DLT lưu 30 ngày kèm header <code>kafka_dlt-exception-stacktrace</code> nặng nhiều kilobyte (Demo 3 đo <code>strip=false</code> phình lên <code>25562 B</code> chỉ sau 5 vòng), làm đầy nhanh ổ đĩa broker. <em>Cách phòng:</em> kiểm tra dữ liệu chặt ngay tại API Producer trước khi phát vào Kafka, giữ <code>setStripPreviousExceptionHeaders(true)</code>, giới hạn độ dài stacktrace header, đặt trần <code>retention.bytes</code> cho mọi DLT và cảnh báo sớm khi tốc độ đổ DLT tăng vọt.</li>
  <li><strong>Kịch bản giả định 2 — Rò rỉ dữ liệu cá nhân (PII) qua header ngoại lệ &amp; DLT mở quyền rộng:</strong> Dev viết <code>throw new InvalidBookingException("Bad payload: " + rawUserJson)</code> chứa nguyên email, số điện thoại hay mã thanh toán. Spring tự sao chép chuỗi đó vào <code>kafka_dlt-exception-message</code> và log — và nếu DLT mở quyền đọc rộng cho mọi nhóm dev vào debug, dữ liệu cá nhân sẽ bị lộ. <em>Cách phòng:</em> chỉ đưa mã định danh (<code>bookingId</code>, <code>eventId</code>) vào thông điệp ngoại lệ, tuyệt đối không nhét PII thô; siết ACL cho DLT chặt ngang topic chính (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Tạo sẵn mọi retry topic và DLT bằng mã hạ tầng (IaC):</strong> Ứng dụng Spring trên production luôn đặt <code>autoCreateTopics = "false"</code> và <code>spring.kafka.admin.auto-create: false</code>. Đội hạ tầng khai báo topic chính, <code>-retry-0/-1/-2</code> (ưu tiên <code>SUFFIX_WITH_INDEX_VALUE</code> để sau này chỉnh thời gian backoff không bị đổi tên topic!) và <code>-dlt</code> (khớp số partition, <code>RF=3</code>, <code>min.insync.replicas=2</code>, retention 30 ngày + trần <code>retention.bytes</code>) bằng Terraform/GitOps (bạn sẽ học kỹ ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>).</li>
  <li><strong>Đóng gói starter xử lý lỗi dùng chung &amp; runbook DLT:</strong> Nhóm platform viết sẵn một Spring Boot starter nội bộ đã lắp <code>ErrorHandlingDeserializer</code>, <code>DelegatingByTypeSerializer</code>, <code>DeadLetterPublishingRecoverer</code> và metric Micrometer cho DLT. Mỗi DLT bắt buộc có người chịu trách nhiệm, cảnh báo Grafana và quy trình replay chuẩn (bạn sẽ học kỹ quy trình xử lý sự cố ở <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>).</li>
  <li><strong>Test tự động đường đi lỗi trên Kafka thật trong CI:</strong> Các đội viết test tích hợp bằng Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) cố tình bắn chuỗi JSON hỏng và giả lập lỗi tạm thời để kiểm chứng đúng số lần retry, đủ header <code>kafka_dlt-*</code> và tin vào đúng DLT trước khi merge!</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Mặc định trong Spring Kafka, nếu phương thức <code>@KafkaListener</code> ném ngoại lệ thì điều gì xảy ra?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <code>DefaultErrorHandler</code> mặc định của Spring sẽ thử lại thêm 9 lần (tổng 10 lần) với độ trễ <code>0 ms</code> (<code>FixedBackOff(0L, 9L)</code>) đối với lỗi thông thường — hoặc bỏ qua retry với lỗi chết mặc định như <code>DeserializationException</code> — rồi sau đó chỉ ghi log và bỏ qua bản ghi đó, tức <strong>làm mất sự kiện</strong> nếu bạn chưa gắn <code>DeadLetterPublishingRecoverer</code> hay <code>@RetryableTopic</code>.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao <code>@RestControllerAdvice</code> không bắt được ngoại lệ ném ra từ <code>@KafkaListener</code>?" &rarr; Vì <code>@RestControllerAdvice</code> chỉ chặn luồng HTTP của Spring MVC DispatcherServlet, còn <code>@KafkaListener</code> chạy trên các luồng nền của <code>KafkaMessageListenerContainer</code> và chịu sự điều phối của <code>CommonErrorHandler</code>.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Tưởng Spring Kafka mặc định tự động đẩy bản ghi lỗi sang Dead-Letter Topic.</li>
    </ul>
  </li>
  <li><strong>Junior — "Phân biệt <code>DefaultErrorHandler</code> và <code>@RetryableTopic</code> — khi nào chọn cái nào?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <code>DefaultErrorHandler</code> thực hiện <strong>thử lại chặn (blocking retry)</strong> ngay trên luồng consumer chính bằng cách <code>seek</code> lùi về offset lỗi — giữ nguyên thứ tự nghiêm ngặt theo key nhưng chặn mọi bản ghi sạch phía sau. <code>@RetryableTopic</code> thực hiện <strong>thử lại không chặn (non-blocking retry)</strong> bằng cách chuyển bản ghi sang các retry topic có trễ và commit offset topic chính ngay — triệt tiêu chặn đầu hàng và hỗ trợ retry lâu (vài phút/giờ), nhưng đánh đổi bằng việc mất thứ tự chặt theo key và tốn thêm topic/container. Chọn blocking ngắn cho sổ cái/trạng thái chặt thứ tự; chọn <code>@RetryableTopic</code> cho email/thông báo/webhook độc lập.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao <code>FixedBackOff(1000L, 3L)</code> và <code>@RetryableTopic(attempts = "4")</code> lại cho ra CÙNG tổng số lần chạy?" &rarr; Vì tham số thứ hai của <code>FixedBackOff</code> chỉ đếm <em>số lần thử lại</em> (1 gốc + 3 retry = 4), còn <code>attempts</code> của <code>@RetryableTopic</code> đếm <em>tổng số lần bao gồm cả lần đầu trên topic chính</em> (1 chính + 3 retry topic = 4).</li>
      <li><em>Lỗi trả lời hay gặp:</em> Khẳng định <code>@RetryableTopic</code> vẫn bảo toàn tuyệt đối thứ tự theo key.</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 năm) — "Topic chính có 6 partition, DLT có 1 partition, một dev gọi <code>recoverer.setVerifyPartition(false)</code> trên <code>DeadLetterPublishingRecoverer</code> nhưng vẫn giữ resolver mặc định. Vì sao partition 1..5 bỗng đóng băng khi có lỗi — và nếu giữ mặc định thì chuyện gì đã xảy ra?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Với mặc định <code>verifyPartition = true</code> (Spring Kafka 3.3+/4.x), <code>DeadLetterPublishingRecoverer</code> kiểm metadata partition của DLT, ghi log <code>WARN</code> khi không có partition <code>4</code> hoặc <code>5</code>, tự đổi sang <code>partition = -1</code> (băm theo key) và vẫn gửi được vào DLT. Khi gọi <code>setVerifyPartition(false)</code>, lớp bảo vệ này bị tắt nên producer cố ghi thẳng vào các partition <code>1..5</code> không tồn tại — bước recover ném lỗi, offset không thể commit và các partition chính bị đóng băng! Cách sửa: tạo DLT có <code>&ge; 6</code> partition, giữ <code>verifyPartition = true</code>, hoặc trả tường minh <code>new TopicPartition(r.topic() + "-dlt", -1)</code> trong <code>destinationResolver</code>.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Khi <code>ErrorHandlingDeserializer</code> bắt lỗi JSON hỏng và chuyển sang cùng <code>DeadLetterPublishingRecoverer</code> đó thì gặp bẫy serializer nào?" &rarr; <code>DeadLetterPublishingRecoverer</code> gửi mảng <code>byte[]</code> thô lấy từ <code>DeserializationException.getData()</code> cho lỗi giải tuần tự, nhưng gửi DTO Java (<code>BookingEvent</code>) cho lỗi nghiệp vụ — nên <code>KafkaTemplate</code> cho DLT bắt buộc phải dùng <code>new DelegatingByTypeSerializer(delegates, true)</code> (với <code>assignable = true</code> và <code>LinkedHashMap</code> đặt <code>byte[].class</code> trước <code>Object.class</code>; constructor 1 tham số chỉ khớp đúng lớp và sẽ vỡ trên <code>BookingEvent</code>!).</li>
      <li><em>Lỗi trả lời hay gặp:</em> Tưởng mặc định <code>verifyPartition</code> sẽ làm vỡ ngay khi DLT thiếu partition, hoặc quên tham số <code>assignable = true</code> ở <code>DelegatingByTypeSerializer</code>.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ năm) — "Thiết kế trọn vẹn cơ chế xử lý lỗi, retry và replay DLT cho dịch vụ thông báo thanh toán Spring Boot chịu 5.000 sự kiện/giây khi nhà cung cấp SMS/SMTP bên thứ ba sập 20 phút."</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Thứ nhất, phân loại lỗi rạch ròi: lỗi giải tuần tự và validate đi thẳng DLT (0 retry) qua <code>ErrorHandlingDeserializer</code> + <code>exclude</code>/<code>addNotRetryableExceptions</code>. Thứ hai, cho lỗi chập chờn ngắn trên tác vụ thông báo độc lập, dùng <code>@RetryableTopic</code> (<code>autoCreateTopics=false</code>, <code>SUFFIX_WITH_INDEX_VALUE</code>, <code>dltStrategy=FAIL_ON_ERROR</code>, kèm chốt phiên bản ở DB) với các topic tạo sẵn bằng IaC. Thứ ba, khi đối tác sập hẳn 20 phút, chỉ retry sẽ làm ngập retry topic và DLT — cần lắp cầu dao (circuit breaker) gọi <code>KafkaListenerEndpointRegistry.getListenerContainer(id).pause()</code> khi tỉ lệ lỗi vượt ngưỡng, vẫn giữ nhịp heartbeat sống, dò sức khoẻ định kỳ rồi gọi <code>resume()</code> khi đối tác hồi phục. Thứ tư, bản ghi vào DLT phát metric Micrometer theo <code>kafka_dlt-exception-fqcn</code>, lưu 30 ngày có trần <code>retention.bytes</code>, và replay bằng công cụ có lọc + <code>stripPreviousExceptionHeaders=true</code> + trần <code>x-replay-count</code> kết hợp consumer idempotent.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Sao không gọi <code>Thread.sleep(20 phút)</code> ngay trong <code>@KafkaListener</code> cho đỡ phải viết <code>pause()</code>?" &rarr; Ngủ 20 phút ngay trong một lượt listener làm luồng consumer không kịp gọi lượt <code>poll()</code> tiếp theo vượt quá <code>max.poll.interval.ms</code> (5 phút), khiến với giao thức classic chính client consumer tự ngừng heartbeat và rời nhóm, gây bão rebalance; còn <code>container.pause()</code> giữ vòng lặp <code>poll()</code>/heartbeat sống đều mà không kéo thêm bản ghi mới.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Tăng <code>attempts = "100"</code> hoặc đặt blocking backoff hàng chục phút thay vì tạm dừng container bằng cầu dao.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Kiểm chứng cạn lượt retry, bẫy <code>setVerifyPartition(false)</code> và fallback <code>verifyPartition=true</code> ở Demo 1:</strong> Chạy lệnh <code>MAX_RETRIES=1 TRANSIENT_FAILS=2 DLT_PARTITIONS_BAD=2 java chay/kafka-6-2-spring-loi/01-mo-phong-default-error-handler.java</code>. Quan sát <code>BK-702</code> (lỗi tạm 2 lần) giờ cạn <code>MAX_RETRIES=1</code> nên rơi vào DLT ở partition <code>1</code> (chạy lọt cả ở Kịch bản C1 vì DLT có 2 partition <code>0</code> và <code>1</code>!), còn <code>p=4</code> và <code>p=5</code> bị kẹt ở C1 khi tắt <code>setVerifyPartition(false)</code>, ghi <code>WARN</code> rồi tự đổi sang <code>-1</code> ở C2 với mặc định <code>verifyPartition=true</code>, và đi gọn với <code>0</code> cảnh báo ở C3 khi <code>destinationResolver</code> trả <code>-1</code>.</li>
  <li><strong>Kiểm chứng chuỗi retry ngắn hơn bị cạn lượt ở Demo 2:</strong> Chạy lệnh <code>ATTEMPTS=3 TRANSIENT_FAILS=3 FIRST_DELAY_MS=500 node chay/kafka-6-2-spring-loi/02-mo-phong-retryable-topic-vs-blocking.mjs</code>. Quan sát chuỗi topic rút ngắn (<code>-retry-500 -&gt; -retry-1000 -&gt; -dlt</code>), thấy <code>BK-701</code> v1 giờ cạn lượt sau <code>2</code> chặng retry và đi vào <code>@DltHandler</code> cùng <code>BK-707</code>, trong khi tổng chờ đầu hàng ở Blocking giảm xuống <code>9000ms</code>.</li>
  <li><strong>Tái hiện hậu quả Replay mù quáng và quên dọn header ở Demo 3:</strong> Chạy lệnh <code>MAX_REPLAY=3 STRIP_OLD_HEADERS=false FILTER_EXCEPTION=ALL node chay/kafka-6-2-spring-loi/03-mo-phong-dlt-handler-va-replay-spring.mjs</code>. Xem điều gì xảy ra khi replay mọi loại lỗi mà không lọc và không xoá header cũ: <code>2</code> bản ghi hỏng vĩnh viễn văng ngược trở lại DLT và kích thước header phình lên hơn <code>4400B</code> thay vì <code>15B</code>!</li>
  <li><strong>Thiết kế chiến lược lỗi cho phí phạt của LabFlow:</strong> Viết ra giấy (hoặc vào repo LabFlow của bạn) xem topic <code>labflow.fine-payments.v1</code> (cập nhật sổ phí phạt trả thiết bị muộn) nên chọn <code>DefaultErrorHandler</code> (blocking) hay <code>@RetryableTopic</code> (non-blocking), liệt kê 2 lớp ngoại lệ đưa vào <code>addNotRetryableExceptions</code> / <code>exclude</code>, và chốt tên DLT, chiến lược partition cùng <code>retention.ms</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Bước 1 in <code>succeeded=3 | dltEvents=3 | recoverErrors=0 | fallbackWarns=0</code> ở Kịch bản B, <code>dltEvents=1 | recoverErrors=2 | fallbackWarns=0</code> ở Kịch bản C1, <code>dltEvents=3 | recoverErrors=0 | fallbackWarns=2</code> ở Kịch bản C2 và <code>dltEvents=3 | recoverErrors=0 | fallbackWarns=0</code> ở Kịch bản C3; Bước 2 in <code>labflow.bookings-retry-500 -&gt; labflow.bookings-retry-1000 -&gt; labflow.bookings-dlt</code>, <code>9000ms</code> chờ đầu hàng cho Blocking và <code>2</code> bản ghi ở <code>@DltHandler</code> (<code>BK-707</code> qua <code>0</code> bước retry, <code>BK-701</code> qua <code>2</code> bước); Bước 3 in <code>replayedOk=3 | skippedByFilter=0 | skippedByMaxReplay=0 | reenteredDlt=2 | maxReplayedHeaderBytes=4446B</code>; và Bước 4 chọn blocking retry ngắn + <code>DeadLetterPublishingRecoverer</code> (hoặc non-blocking <em>chỉ khi</em> có chốt phiên bản chặt trên DB) để bảo toàn thứ tự sổ cái tiền phạt, xếp lỗi validate/giải tuần tự vào nhóm không retry, và định nghĩa DLT lưu 30 ngày khớp số partition hoặc dùng <code>partition=-1</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">DefaultErrorHandler (bộ xử lý lỗi mặc định)</span><span class="v">Cài đặt chuẩn của <code>CommonErrorHandler</code> trong Spring Kafka (thay <code>SeekToCurrentErrorHandler</code> cũ), kéo con trỏ về offset lỗi, chờ theo <code>BackOff</code> rồi chuyển tin cạn lượt cho recoverer.</span></div>
  <div class="kv"><span class="k">DeadLetterPublishingRecoverer (bộ khôi phục đẩy thư chết)</span><span class="v"><code>ConsumerRecordRecoverer</code> đẩy bản ghi lỗi (giữ nguyên key, byte thô và bộ header <code>kafka_dlt-*</code>) sang Dead-Letter Topic trước khi cho offset đi tiếp.</span></div>
  <div class="kv"><span class="k">BackOff (chiến lược lùi dần)</span><span class="v">Chính sách nghỉ giữa các lần thử lại chặn (<code>FixedBackOff</code>, <code>ExponentialBackOffWithMaxRetries</code>); số lần truyền vào chỉ tính số lượt retry, không tính lần đầu.</span></div>
  <div class="kv"><span class="k">@RetryableTopic (topic thử lại khai báo)</span><span class="v">Annotation của Spring Kafka tự động hoá chuỗi retry topic có trễ không chặn và DLT, trong đó <code>attempts</code> tính cả lần đầu trên topic chính.</span></div>
  <div class="kv"><span class="k">@DltHandler (trình xử lý thư chết)</span><span class="v">Phương thức đi cặp với <code>@RetryableTopic</code> chuyên nhận bản ghi rơi vào DLT để ghi sổ sự cố, phát metric và bắn cảnh báo.</span></div>
  <div class="kv"><span class="k">Header kafka_dlt-* (nhãn chẩn đoán DLT)</span><span class="v">Bộ metadata Spring Kafka tự đính kèm lên bản ghi DLT gồm topic/partition/offset gốc, consumer group, tên lớp ngoại lệ, thông điệp và stacktrace.</span></div>
  <div class="kv"><span class="k">Head-of-line blocking (chặn đầu hàng)</span><span class="v">Hiện tượng mọi bản ghi sạch phía sau trong cùng một partition bị đứng chờ vì một bản ghi lỗi phía trước đang ngủ retry trên luồng consumer.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><code>@RestControllerAdvice</code> không áp dụng cho Kafka consumer; Spring Kafka chuyển mọi lỗi từ <code>@KafkaListener</code> và <code>ErrorHandlingDeserializer</code> qua <code>CommonErrorHandler</code> (mặc định là <code>DefaultErrorHandler</code>).</li>
  <li><code>DefaultErrorHandler</code> mặc định dùng <code>FixedBackOff(0L, 9L)</code> và chỉ ghi log rồi bỏ qua khi hết lượt — luôn lắp <code>DeadLetterPublishingRecoverer</code>, exponential backoff có trần và <code>addNotRetryableExceptions(...)</code> để không mất tin và tốn <code>0</code> lượt retry vô ích cho lỗi chết.</li>
  <li>Cẩn thận hai bẫy tinh vi về serializer và partition của DLT: khai báo song song bean <code>KafkaTemplate</code> chính gắn <code>@Primary</code> (cho producer thông thường) và bean <code>retryDltKafkaTemplate</code> dùng <code>new DelegatingByTypeSerializer(delegates, true)</code> (với <code>LinkedHashMap</code> đặt <code>byte[].class</code> trước <code>Object.class</code>), rồi dùng chung <code>retryDltKafkaTemplate</code> cho cả <code>DeadLetterPublishingRecoverer</code> lẫn <code>@RetryableTopic(kafkaTemplate = "retryDltKafkaTemplate")</code> để mảng <code>byte[]</code> thô từ <code>DeserializationException</code> không bị <code>JsonSerializer</code> mã hoá Base64; và đừng gọi <code>setVerifyPartition(false)</code> trên DLT thiếu partition — hãy tạo DLT khớp số partition hoặc trả tường minh <code>partition = -1</code> trong <code>destinationResolver</code> (với mặc định <code>verifyPartition = true</code>, Spring ghi <code>WARN</code> và tự đổi sang <code>-1</code>).</li>
  <li>Chọn <code>DefaultErrorHandler</code> (thử lại chặn ngắn) khi cần thứ tự chặt theo key; chọn <code>@RetryableTopic</code> + <code>@DltHandler</code> khi cần tránh chặn đầu hàng hoặc retry dài — và luôn đi kèm chốt phiên bản (Version Guard) cùng <code>autoCreateTopics = "false"</code> trên production.</li>
  <li>Nhớ quy tắc lệch-1: <code>FixedBackOff(..., 3L)</code> / <code>ExponentialBackOffWithMaxRetries(3)</code> và <code>@RetryableTopic(attempts = "4")</code> đều chạy tổng cộng <strong>4 lần</strong> (1 lần gốc + 3 lần retry).</li>
  <li>Coi DLT là hộp thư sự cố có cảnh báo: giữ <code>@DltHandler</code> nhẹ và không ném lỗi, dọn header <code>kafka_dlt-*</code> cũ chống phình stacktrace, và replay có lọc theo <code>kafka_dlt-exception-fqcn</code> kèm trần <code>x-replay-count</code>. Tiếp theo ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>, ta dựng mảnh Node.js / TypeScript với KafkaJS cho LabFlow!</li>
</ul>

<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka — Tài liệu tham khảo chính thức</span><span class="lc-sub">Tài liệu gốc về DefaultErrorHandler, DeadLetterPublishingRecoverer, @RetryableTopic, @DltHandler và các header DLT.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka 4.x — Cấu hình Consumer &amp; Topic</span><span class="lc-sub">Đối chiếu mặc định chính xác của max.poll.interval.ms, retention.ms, retention.bytes và num.partitions.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Tự động khởi động lại consumer Kafka bị kẹt (2023)</span><span class="lc-sub">Vì sao kiểm tra kết nối TCP bỏ sót consumer treo và vì sao theo dõi tiến triển committed offset lại sống còn khi recover DLT bị kẹt.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Xử lý lỗi dây chuyền (Addressing Cascading Failures)</span><span class="lc-sub">Vì sao thử lại ngay không giãn cách làm khuếch đại sự cố và vai trò của backoff kết hợp cầu dao (circuit breaker).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Dùng Apache Kafka xử lý 1 nghìn tỉ tin nhắn (2022)</span><span class="lc-sub">Kinh nghiệm chuẩn hoá thư viện client dùng chung và kỷ luật hợp đồng topic ở quy mô lớn.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.3 — Node.js with KafkaJS|||6.3 — Node.js với KafkaJS",
      slug: "kafka-6-3-node-kafkajs",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết producer/consumer Node.js bằng KafkaJS chuẩn production: gom lô, eachMessage vs eachBatch, heartbeat, DLT, tắt êm SIGTERM và biên giới kiểu TypeScript an toàn lúc chạy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.3 · Kafka with Spring Boot and Node.js</span>
<h2>KafkaJS runs pure JavaScript on one event loop — so batching, heartbeats, TypeScript boundaries, and graceful shutdown are yours to wire right</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>, you connected LabFlow's Spring Boot notification service to <code>labflow.bookings</code> using <code>KafkaTemplate</code>, <code>@KafkaListener</code>, and <code>@RetryableTopic</code> — and deliberately disabled Java's <code>__TypeId__</code> headers so plain UTF-8 JSON could cross language boundaries. Now it is Node.js's turn. In this lesson you will master <strong>KafkaJS</strong> inside a single-threaded event loop (and know when to evaluate <strong><code>@confluentinc/kafka-javascript</code></strong>), build production Producer and Consumer pipelines (<code>DefaultPartitioner</code>, <code>eachMessage</code> vs. <code>eachBatch</code>, <code>heartbeat()</code>, manual DLT routing), engineer an idempotent <strong>Graceful Shutdown</strong> for <code>SIGTERM</code>/<code>SIGINT</code>, enforce runtime-safe <strong>TypeScript</strong> contracts over raw <code>Buffer</code> bytes, and verify every failure mode with three runnable Node.js &amp; native TypeScript simulations.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2 — Graceful shutdown</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4 — Blocking the event loop</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5 — Crashing workers and deploys</a>, <a href="/courses/typescript/learn?lessonSlug=typescript-0-4-mo-hinh">TypeScript 0.4 — Compile time vs. runtime</a>, and <a href="/courses/typescript/learn?lessonSlug=typescript-5-3-discriminated-union">TypeScript 5.3 — Discriminated unions &amp; type predicates</a>: you already know why <code>SIGTERM</code> drains HTTP servers, how synchronous CPU work stalls Node's event loop, and why TypeScript types vanish at runtime. We will <strong>not</strong> repeat Express draining basics, generic event-loop theory, or basic TypeScript syntax here — instead, we go straight into <strong>what makes Apache Kafka with KafkaJS in Node.js uniquely tricky</strong>: single-loop heartbeats, explicit batching, cross-language partitioning with Spring Boot, Kafka consumer shutdown draining, and type-safe <code>Buffer | null</code> deserialization.</p></div>

<h3>1. Inside KafkaJS: one event loop, pure-JS wire protocol, and the Node.js ecosystem choice</h3>
<p>Think of Spring Kafka on the JVM (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>) like a <strong>restaurant kitchen with a head chef and dedicated sous-chefs (OS threads)</strong>: one background thread quietly packs outgoing dishes into batches (<code>RecordAccumulator</code> + <code>linger.ms</code>), another background thread taps the bell every 3 seconds (<code>heartbeat.interval.ms</code>) to tell the coordinator "still alive", while the main thread handles your listener logic. <strong>KafkaJS</strong> is a <strong>skilled solo chef working alone on one Node.js event loop</strong>: it speaks Kafka's binary TCP wire protocol directly in pure JavaScript, with <em>no</em> background OS thread for batching and <em>no</em> background timer thread for heartbeats. If your solo chef freezes while chopping a huge synchronous JSON payload — or waits 35 seconds on a slow downstream HTTP call without calling <code>heartbeat()</code> — nobody rings the bell, and Kafka evicts the consumer from its group!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Express API / Worker (TS)</span><span class="lz-v">LabFlow Booking Gateway (Producer) and LabFlow IoT / Equipment Worker (Consumer in <code>labflow-iot-worker-group</code>) written in TypeScript.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Typed Kafka Wrapper</span><span class="lz-v">Your thin safety layer: <code>TopicEventMap</code> compile-time routing, runtime schema validation (<code>Buffer | null</code> &rarr; discriminated union), DLT publisher, and <code>SIGTERM</code> coordinator.</span></div>
  <div class="lz-layer"><span class="lz-k">3. KafkaJS Client</span><span class="lz-v">Pure JavaScript implementation of Kafka's protocol: <code>Kafka</code>, <code>Producer</code> (<code>DefaultPartitioner</code>), <code>Consumer</code> (<code>eachMessage</code>/<code>eachBatch</code>, <code>events.CRASH</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Node.js Event Loop &amp; TCP</span><span class="lz-v">Single JS thread multiplexing sockets, <code>Buffer</code> codecs, promises, and timers — any CPU block or un-heartbeated long <code>await</code> stalls consumer liveness.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Kafka 4.x Broker Cluster</span><span class="lz-v">KRaft cluster hosting <code>labflow.bookings</code> (6 partitions, <code>RF=3</code>) and <code>labflow.bookings-dlt</code> — shared seamlessly with Spring Boot via plain UTF-8 JSON.</span></div>
</div>

<h4>Ecosystem reality check: KafkaJS vs. <code>@confluentinc/kafka-javascript</code> vs. Spring Kafka</h4>
<p>Before installing a Kafka library in a real company Node.js service, always evaluate the ecosystem honestly. <strong>KafkaJS</strong> (<code>kafka.js.org</code>) is beloved in Node.js teams because it is pure JavaScript (zero C++ compilation headaches in Docker) and has a clean Promise API — <em>however</em>, you should always check the project's recent maintenance activity on GitHub/npm before choosing it for a new mission-critical system, and know its architectural limits (no Cooperative Sticky rebalance, no Static Group Membership <code>group.instance.id</code>, no KIP-848 <code>group.protocol=consumer</code>, and no native background accumulator). When a Node.js team needs those modern Kafka capabilities or C++-level throughput, Confluent provides <strong><code>@confluentinc/kafka-javascript</code></strong>, which wraps native <code>librdkafka</code> while exposing a <strong>KafkaJS-compatible API</strong> so migration stays manageable.</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>KafkaJS (pure JS)</th>
      <th><code>@confluentinc/kafka-javascript</code> (<code>librdkafka</code>)</th>
      <th>Spring Kafka (JVM <code>kafka-clients</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Threading &amp; I/O</td>
      <td>Single Node.js event loop (JS sockets)</td>
      <td>Native C/C++ background threads + JS bridge</td>
      <td>Dedicated JVM threads (Sender, Heartbeat, Listener)</td>
    </tr>
    <tr>
      <td>Producer batching</td>
      <td>Manual per call (<code>messages: [...]</code> / <code>sendBatch()</code>); no background <code>linger.ms</code></td>
      <td>Native <code>librdkafka</code> background batching &amp; compression</td>
      <td><code>RecordAccumulator</code> + <code>linger.ms</code> (default <code>5 ms</code> from Kafka 4.0)</td>
    </tr>
    <tr>
      <td>Rebalance &amp; Static ID</td>
      <td>Eager only (<code>roundRobin</code> default); no <code>group.instance.id</code></td>
      <td>Supports cooperative sticky &amp; static membership via <code>librdkafka</code> (check docs)</td>
      <td><code>CooperativeStickyAssignor</code>, KIP-848, <code>group.instance.id</code></td>
    </tr>
    <tr>
      <td>Built-in Retry / DLT</td>
      <td>None — you write <code>try/catch</code> + DLT helper</td>
      <td>None — you write <code>try/catch</code> + DLT helper</td>
      <td><code>DefaultErrorHandler</code>, <code>DeadLetterPublishingRecoverer</code>, <code>@RetryableTopic</code></td>
    </tr>
    <tr>
      <td>Docker image risk</td>
      <td>Very low (pure JS runs on Alpine/Debian alike)</td>
      <td>Medium (native addon ABI: watch musl/Alpine vs. glibc!)</td>
      <td>Low (JVM handles OS layer; larger RAM footprint)</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><strong>Real connection to <code>cuongthai.com</code>:</strong> On <code>18/08/2026</code>, building the backend with the wrong Dockerfile (Alpine/musl paired with a glibc Prisma engine) passed build and push cleanly, then crash-looped the API with 502 errors for ~7 minutes. That exact same musl-vs-glibc class of trap applies whenever you choose a native-addon Node.js package like <code>@confluentinc/kafka-javascript</code> over pure-JS <code>KafkaJS</code>: always smoke-test the actual built container image before deploying!</div>

<h3>2. KafkaJS Producer &amp; Consumer in depth: <code>DefaultPartitioner</code>, <code>eachMessage</code> vs. <code>eachBatch</code>, <code>heartbeat()</code>, and manual DLT</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Lesson 2.1</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Lesson 3.1</a>, you met a minimal KafkaJS snippet. Putting KafkaJS into production alongside LabFlow's Spring Boot service exposes five critical details that trip up Node.js developers:</p>

<ol>
  <li><strong>Singleton client + <code>Partitioners.DefaultPartitioner</code>:</strong> Instantiate <code>new Kafka(...)</code>, <code>kafka.producer(...)</code>, and <code>kafka.consumer(...)</code> <strong>once</strong> per process at startup — never inside an Express route handler (creating a producer per HTTP request leaks TCP sockets and forces metadata fetches on every click). Always pass <code>createPartitioner: Partitioners.DefaultPartitioner</code> so KafkaJS 2.x uses murmur2-compatible key hashing matching Java's <code>KafkaProducer</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>). If you leave the older <code>LegacyPartitioner</code>, Spring Boot and Node.js hash the same <code>bookingId</code> onto <em>different</em> partitions, destroying per-booking order!</li>
  <li><strong><code>acks: -1</code> and explicit batching:</strong> In KafkaJS, <code>acks=all</code> is passed numerically as <strong><code>acks: -1</code></strong> (<code>1</code> = leader only, <code>0</code> = none). Note also that KafkaJS marks <code>idempotent: true</code> as experimental in its documentation (requiring <code>acks: -1</code>, bounded <code>maxInFlightRequests</code>, and high retries — check <code>kafka.js.org</code> before enabling). Because KafkaJS has no background <code>linger.ms</code> accumulator, calling <code>await producer.send({ topic, messages: [single] })</code> inside a <code>for</code> loop pays one full network round trip per message; group multiple messages into one <code>messages: [...]</code> array or call <code>producer.sendBatch({ topicMessages })</code> whenever publishing a collection.</li>
  <li><strong><code>eachMessage</code> vs. <code>eachBatch</code>:</strong>
    <ul>
      <li><strong><code>eachMessage</code></strong> is simple and calls <code>heartbeat()</code> automatically <em>between</em> messages. It also passes a <code>heartbeat</code> function into your callback (<code>eachMessage: async ({ message, heartbeat }) =&gt; ...</code>). Its danger: as seen in <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>, KafkaJS has no background heartbeat timer — if <em>one</em> message awaits a slow external API longer than <code>sessionTimeout</code> (KafkaJS default is <code>30000 ms</code>; check docs) without calling <code>heartbeat()</code> during that wait, the coordinator evicts your consumer, triggering a rebalance and duplicate work!</li>
      <li><strong><code>eachBatch</code></strong> (especially with <strong><code>autoCommit: false</code></strong>) hands you full control: <code>batch.messages</code>, <code>resolveOffset(offset)</code>, <code>heartbeat()</code>, <code>isRunning()</code>, and <code>isStale()</code>. <strong>Crucial offset nuance:</strong> when <code>autoCommit: false</code>, both <code>autoCommitInterval</code> and <code>autoCommitThreshold</code> are <code>null</code>, so calling bare <code>commitOffsetsIfNecessary()</code> with no arguments does <em>nothing</em> (lag climbs forever, and with <code>fromBeginning: false</code> a restart can skip messages!). Instead, after <code>resolveOffset(message.offset)</code>, commit the <strong>next</strong> offset explicitly via <code>await consumer.commitOffsets([{ topic: batch.topic, partition: batch.partition, offset: (BigInt(message.offset) + 1n).toString() }])</code> — and make sure you commit before <code>break</code>ing or returning from the handler.</li>
    </ul>
  </li>
  <li><strong>How to actually heartbeat during a 35-second <code>await</code> (works in both <code>eachMessage</code> and <code>eachBatch</code>):</strong> Calling <code>await heartbeat()</code> <em>after</em> a slow call finishes is too late — you were already evicted at second 30! Wrap the slow call in a scoped <code>setInterval</code> cleared in <code>finally</code>, <em>and</em> always attach a hard I/O timeout (e.g., <code>AbortSignal.timeout(...)</code>) so a genuinely hung downstream service cannot keep your consumer heartbeating forever:
<pre><code class="language-typescript"><span class="tok-comment">// Works identically inside eachMessage({ message, heartbeat }) and eachBatch({ batch, heartbeat })</span>
const hbTimer = setInterval(() =&gt; {
  void heartbeat().catch(() =&gt; {});
}, 3000);
try {
  await callSlowIoTGateway(payload, {
    <span class="tok-comment">// Still bound I/O with a timeout — never let a hung API heartbeat forever!</span>
    signal: AbortSignal.timeout(45_000),
  });
} finally {
  clearInterval(hbTimer);
}</code></pre>
  </li>
  <li><strong><code>partitionsConsumedConcurrently</code> (default <code>1</code>):</strong> By default, one KafkaJS consumer processes all assigned partitions sequentially in a single loop. Setting <code>partitionsConsumedConcurrently: 3</code> runs up to 3 partition callbacks concurrently on the event loop — helpful for I/O-bound handlers, <em>only</em> if your PostgreSQL connection pool can sustain that concurrency and you remember that scaling CPU work still requires multiple Node.js processes/containers (or worker threads, <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-5-worker-threads">Node.js 2.5</a>).</li>
  <li><strong>No built-in DLT — uncaught errors stall the partition:</strong> Unlike Spring Kafka's <code>@RetryableTopic</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>), KafkaJS has no automatic Dead-Letter Topic router. If your callback throws an uncaught <code>SyntaxError</code> from <code>JSON.parse</code>, KafkaJS restarts the runner with backoff and keeps re-reading the same broken record, freezing every healthy record behind it. Always classify errors in <code>try/catch</code> and explicitly publish non-retriable/poison payloads to <code>labflow.bookings-dlt</code> before resolving the offset!</li>
</ol>

<h4>Demo 1 (real runnable Node.js simulation): Producer batching and <code>eachMessage</code> vs. <code>eachBatch</code> + DLT</h4>
<p>Run this standalone Node.js simulation to measure loop vs. batch producer requests, and how a 35-second slow message plus a malformed JSON poison pill behave under naive <code>eachMessage</code> versus hardened <code>eachBatch</code>:</p>

<pre><code class="language-bash">node chay/kafka-6-3-node-kafkajs/01-mo-phong-kafkajs-producer-consumer.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-6-3-node-kafkajs/01-mo-phong-kafkajs-producer-consumer.mjs</span>
for (const rec of partition0) {
  <span class="tok-comment">// Simulation loop counting periodic heartbeats every 3000ms (in real async code, use setInterval + try/finally above)</span>
  let elapsed = 0;
  let sinceLastHb = 0;
  while (elapsed &lt; rec.workMs) {
    const step = Math.min(HEARTBEAT_INTERVAL_MS, rec.workMs - elapsed);
    elapsed += step;
    sinceLastHb += step;
    if (sinceLastHb &gt;= HEARTBEAT_INTERVAL_MS) {
      heartbeatsSentB++;
      sinceLastHb = 0;
    }
  }
  try {
    JSON.parse(rec.raw);
    processedB++;
    committedB = rec.offset + 1; <span class="tok-comment">// resolveOffset(rec.offset) + consumer.commitOffsets([{ ..., offset: (BigInt(rec.offset) + 1n).toString() }])</span>
  } catch (err) {
    dltB.push({ topic: 'labflow.bookings-dlt', key: rec.key, originalOffset: rec.offset, reason: err.name });
    committedB = rec.offset + 1;
  }
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (darwin arm64, Node v22.23.3) — mô phỏng KafkaJS Producer &amp; Consumer.
Tham số: BATCH_SIZE=6 | SLOW_MS=35000ms | SESSION_TIMEOUT_MS=30000ms | HEARTBEAT_INTERVAL_MS=3000ms

=== PHẦN A: Producer Batching (24 sự kiện, RTT giả lập 8ms/lượt) ===
  1) await producer.send() từng tin trong vòng lặp : requests=24 | độ trễ mạng giả lập=192ms
  2) Gom mảng messages (6 tin/lô) hoặc sendBatch(): requests=4 | độ trễ mạng giả lập=32ms (giảm 6.0x lượt mạng)

=== PHẦN B1: eachMessage NGÂY THƠ (không heartbeat trong lúc chờ I/O lâu, không try/catch DLT) ===
  [OK] offset=0 key=BK-601 | committed=1
  [OK] offset=1 key=BK-602 | committed=2
  [BỊ ĐÁ KHỎI GROUP] offset=2 key=BK-603 | workMs=35000ms &gt; sessionTimeout=30000ms (không có timer heartbeat nền!) -&gt; Rebalance + trùng 1 lần
  [KẸT PARTITION] offset=3 key=BK-604 | SyntaxError: runner lặp lại 5 lần, chặn sạch offset 4..5!
  Tổng kết B1: processedOk=3 | evictions=1 | duplicates=1 | stallLoops=5 | dltEvents=0 | finalLag=3

=== PHẦN B2: eachBatch CHUẨN (autoCommit=false + gọi heartbeat() định kỳ + isStale() + try/catch -&gt; DLT) ===
  [OK] offset=0 key=BK-601 | workMs=400ms | committed=1
  [OK] offset=1 key=BK-602 | workMs=400ms | committed=2
  [OK] offset=2 key=BK-603 | workMs=35000ms | committed=3
  [-&gt; DLT] offset=3 key=BK-604 | gửi sang labflow.bookings-dlt (SyntaxError) | committed=4
  [OK] offset=4 key=BK-605 | workMs=400ms | committed=5
  [OK] offset=5 key=BK-606 | workMs=400ms | committed=6
  Tổng kết B2: processedOk=5 | evictions=0 | duplicates=0 | heartbeatsSent=11 | dltEvents=1 | finalLag=0</div>

<p>Read the numbers (measured on the authoring machine: macOS arm64, Node v22.23.3 — deterministic simulation counts on any machine):</p>
<ul>
  <li><strong>Part A (Producer batching):</strong> Batching 6 messages per call cut network requests from <code>24</code> down to <code>4</code> (<code>6.0x</code> fewer round trips, dropping simulated RTT delay from <code>192 ms</code> to <code>32 ms</code>). For cross-language partition compatibility with Spring Boot, this standalone simulation cannot test KafkaJS's real murmur2 implementation without the package — rely on the <a href="https://kafka.js.org/" target="_blank" rel="noopener">KafkaJS 2.x documentation</a>, which specifies <code>Partitioners.DefaultPartitioner</code> for Java/murmur2 parity (while <code>LegacyPartitioner</code> uses KafkaJS's older hash and breaks cross-language key ordering).</li>
  <li><strong>Part B1 vs. B2 (Consumer):</strong> Under naive <code>eachMessage</code>, the <code>35000 ms</code> record exceeded <code>sessionTimeout=30000 ms</code> (<code>evictions=1 | duplicates=1</code>), and the broken JSON at <code>offset=3</code> stalled the partition for <code>5</code> retry loops, leaving <code>finalLag=3</code> (offsets <code>4..5</code> stuck behind!). Under hardened <code>eachBatch</code>, calling <code>heartbeat()</code> periodically (<code>11</code> heartbeats during the slow record) kept the session alive (<code>evictions=0 | duplicates=0</code>), and routing the broken JSON to <code>labflow.bookings-dlt</code> cleared the partition cleanly (<code>dltEvents=1 | finalLag=0</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming KafkaJS sends heartbeats in the background like Java, calling bare <code>commitOffsetsIfNecessary()</code> with <code>autoCommit: false</code>, leaving <code>JSON.parse</code> unwrapped, or mixing <code>LegacyPartitioner</code> with Spring Boot.</strong> In Node.js, <code>eachMessage</code> only auto-heartbeats <em>between</em> messages; a single slow <code>fetch()</code> without an <code>AbortSignal.timeout(...)</code> or periodic <code>setInterval</code> <code>heartbeat()</code> evicts the consumer. With <code>autoCommit: false</code>, bare <code>commitOffsetsIfNecessary()</code> is a no-op — commit <code>(BigInt(offset) + 1n).toString()</code> via <code>consumer.commitOffsets(...)</code>. Uncaught deserialization errors freeze the partition instead of routing to DLT. And mixing <code>LegacyPartitioner</code> on Node.js with murmur2 on Spring Boot splits events for the same <code>bookingId</code> across different partitions, allowing <code>BOOKING_CANCELLED</code> to overtake <code>BOOKING_CREATED</code>!</p></div>

<h3>3. Graceful Shutdown (Tắt êm) in Node.js: <code>SIGTERM</code>, <code>SIGINT</code>, draining, and <code>consumer.events.CRASH</code></h3>
<p>Picture closing a busy coffee shop at 10 PM. A <strong>hard kill</strong> (<code>SIGKILL</code>, exit code 137, or calling <code>process.exit(0)</code> immediately inside a signal handler) is flipping the main breaker off while customers are mid-sip and the cashier hasn't recorded the last three receipts: when the morning shift opens, nobody knows who paid (uncommitted offsets &rArr; duplicate processing!) and orders still sitting on the counter vanish (lost in-flight producer sends!). <strong>Graceful shutdown</strong> locks the front door first, finishes only the cups currently in progress, writes down the exact final receipt (commit offset + <code>LeaveGroup</code>), hands out already-paid takeout bags (drain in-flight producer sends), turns off the espresso machine (close DB/Redis pools), and keeps a backup fire-alarm timer so a jammed door never traps staff inside past closing time.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Catch <code>SIGTERM</code> / <code>SIGINT</code> once</span><span class="lz-d">Guard with an idempotent <code>isShuttingDown</code> flag (or cached Promise) so duplicate signals during deploy never run cleanup twice.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Arm hard deadline timer</span><span class="lz-d">Start a <code>setTimeout(...).unref()</code> strictly shorter than Docker's <code>stop_grace_period</code> (default 10s) or Kubernetes's <code>terminationGracePeriodSeconds</code> (default 30s), exiting <code>1</code> if shutdown hangs.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Stop ingress &amp; exit batch early</span><span class="lz-d">Close the HTTP server (<code>server.close()</code>) and call <code>consumer.stop()</code> / <code>consumer.disconnect()</code>. Inside <code>eachBatch</code>, check <code>if (!isRunning() || isStale()) break;</code> so you finish only the current record — not 500 buffered records!</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Commit explicitly &amp; send <code>LeaveGroup</code></span><span class="lz-d"><code>await consumer.disconnect()</code> waits for the currently running handler to return and then sends an explicit <code>LeaveGroup</code> packet so the broker rebalances immediately instead of waiting a full 30-second <code>sessionTimeout</code>. When <code>autoCommit: false</code>, <code>disconnect()</code> does <em>not</em> commit for you — your handler must explicitly commit the next offset (<code>offset + 1</code>) before <code>break</code>ing or returning!</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Drain &amp; disconnect Producer</span><span class="lz-d">Wait for tracked <code>inFlightSends</code> promises to settle (so no event accepted by Express is dropped mid-air), then call <code>await producer.disconnect()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Close DB/Redis &amp; exit cleanly</span><span class="lz-d">Close Prisma/PostgreSQL and Redis pools <em>last</em> (your consumer and producer may still need the DB until Steps 4–5 finish!), clear the deadline timer, and exit <code>0</code>.</span></div>
</div>

<p><strong>Do not forget the silent-zombie bug — <code>consumer.events.CRASH</code>:</strong> What if KafkaJS hits a non-retriable fatal error (e.g., invalid SASL credentials or exhausted runner retries) while your Express HTTP server is still running? By default, the KafkaJS consumer runner stops consuming while the Node.js process stays alive! Your container looks "Up" to Docker or Kubernetes, yet lag climbs forever. Always subscribe to <code>consumer.on(consumer.events.CRASH, ({ payload }) =&gt; ...)</code>: when <code>!payload.restart</code>, log the fatal error and invoke your graceful shutdown with exit code <code>1</code> so the orchestrator restarts the container cleanly (we will study Kubernetes probes and restart policies in depth in <a href="/courses/kubernetes">Kubernetes</a>).</p>

<h4>Demo 2 (real runnable Node.js simulation): Hard kill vs. Naive disconnect vs. Proper Graceful Shutdown &amp; <code>CRASH</code></h4>
<p>Run this simulation where <code>SIGTERM</code> arrives while a LabFlow worker is processing record #3 (<code>offset=2</code>) of a 10-message batch (<code>1500 ms/msg</code>) with 3 in-flight producer sends and Docker's 10-second grace window:</p>

<pre><code class="language-bash">node chay/kafka-6-3-node-kafkajs/02-mo-phong-tat-em-sigterm.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-6-3-node-kafkajs/02-mo-phong-tat-em-sigterm.mjs</span>
let isShuttingDown = false;
function onSignal() {
  if (isShuttingDown) {
    doubleSignalIgnored++;
    return;
  }
  isShuttingDown = true;
  shutdownCalls++;
}
<span class="tok-comment">// Finish ONLY current message (offset 2), explicitly commit next offset=3 before breaking via !isRunning(),</span>
<span class="tok-comment">// then consumer.disconnect() waits for handler &amp; sends LeaveGroup, drain 3 in-flight producer sends, close DB.</span>
const totalMs = finishCurrentMsgMs + consumerDisconnectMs + producerDrainMs + dbCloseMs;</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (darwin arm64, Node v22.23.3) — mô phỏng Tắt êm (Graceful Shutdown) Node.js + KafkaJS.
Tham số: GRACE_PERIOD_MS=10000ms | MSG_MS=1500ms | SHUTDOWN_TIMEOUT_MS=8000ms | BATCH_LEN=10 | SIGTERM_AT_INDEX=2

=== KỊCH BẢN A: Tắt cứng (SIGKILL / gọi process.exit(0) ngay khi nhận SIGTERM) ===
  thời gian tắt=0ms | committedOffset=0/10 | trùng khi bật lại=3 | mất tin producer=3
  LeaveGroup=false | nhóm bị khựng chờ timeout=30000ms | bị Docker SIGKILL=true | exitCode=137

=== KỊCH BẢN B: Tắt ngây thơ (quên kiểm isRunning() trong eachBatch — cần 12400ms &gt; Docker grace 10000ms) ===
  thời gian tắt=10000ms | committedOffset=0/10 | trùng khi bật lại=8 | mất tin producer=3
  LeaveGroup=false | nhóm bị khựng chờ timeout=30000ms | bị Docker SIGKILL=true | exitCode=137

=== KỊCH BẢN C: Tắt êm CHUẨN (cờ chống trùng + isRunning() break + commit + LeaveGroup + xả producer + đóng DB) ===
  lần chạy cleanup=1 | tín hiệu SIGTERM trùng bị bỏ qua=1
  thời gian tắt=2100ms | committedOffset=3/10 | trùng khi bật lại=0 | mất tin producer=0
  LeaveGroup=true | nhóm bị khựng chờ timeout=0ms | bị Docker SIGKILL=false | exitCode=0

=== KỊCH BẢN D: Chốt thời hạn cưỡng bức khi DB treo &amp; Bắt sự kiện consumer.events.CRASH ===
  DB đóng treo=20000ms | chốt SHUTDOWN_TIMEOUT_MS=8000ms kích hoạt=true | thoát lúc=8000ms (trước Docker SIGKILL=true) | exitCode=1
  Sự kiện CRASH (restart=false): Gọi gracefulShutdown(exitCode=1) để Docker/K8s khởi động lại pod</div>

<p>Compare Scenarios B and C closely (measured on the authoring machine: macOS arm64, Node v22.23.3): Scenario B <em>did</em> register a <code>SIGTERM</code> handler and call <code>consumer.disconnect()</code> — yet because its <code>eachBatch</code> loop forgot <code>if (!isRunning()) break;</code>, it tried to process all 8 remaining records (<code>12400 ms &gt; 10000 ms</code> Docker grace window) and got shot by <code>SIGKILL</code> (<code>exitCode=137</code>), resulting in <strong>8 duplicates</strong>, <strong>3 lost producer sends</strong>, and a <strong>30-second group stall</strong>! Scenario C broke out immediately after finishing offset 2, finished in <strong><code>2100 ms</code></strong> with <code>0</code> duplicates, <code>0</code> lost sends, <code>LeaveGroup=true</code>, and ignored the duplicate <code>SIGTERM</code> cleanly.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>process.exit(0)</code> synchronously inside <code>SIGTERM</code>, closing PostgreSQL before disconnecting Kafka, or forgetting <code>if (!isRunning()) break</code> in <code>eachBatch</code>.</strong> Calling <code>process.exit(0)</code> before <code>await consumer.disconnect()</code> resolves cuts the TCP socket mid-commit (identical to <code>SIGKILL</code>). Closing Prisma/PostgreSQL <em>before</em> <code>consumer.disconnect()</code> causes the in-flight message to crash with "Pool is closed" right as you try to finish it. And remember: even perfect graceful shutdown cannot prevent a sudden power cut or OOM <code>SIGKILL</code> (exit 137) — so your consumer must <em>still</em> be idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>)!</p></div>

<h3>4. TypeScript with KafkaJS: crossing the compile-time vs. runtime <code>Buffer</code> boundary safely</h3>
<p>Writing <code>JSON.parse(message.value!.toString()) as BookingEvent</code> is like <strong>slapping a paper sticker saying "Glass — 500g" onto a sealed cardboard box without opening it</strong>. TypeScript's compiler smiles and gives you full autocomplete — then erases every type annotation before Node.js runs a single line! On the wire, KafkaJS hands you raw <code>Buffer | null</code> (<a href="/courses/nodejs/learn?lessonSlug=nodejs-3-2-buffer">Node.js 3.2</a>). If a compacted topic delivers a <code>null</code> tombstone (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>), or another team deploys a producer missing <code>roomCode</code> or serializing <code>amountVnd</code> as string <code>"50000"</code>, the <code>!</code> and <code>as</code> operators turn TypeScript's safety into a false sense of security.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Compile-time <code>TopicEventMap</code> (Producer side)</div><div class="lz-nsub">Map each topic literal (<code>'labflow.bookings'</code>) to its exact union type so <code>publish&lt;T&gt;(topic, key, payload)</code> rejects wrong topic names or mismatched fields before build.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>Buffer | null</code> &amp; <code>IHeaders</code> Guard (Consumer entry)</div><div class="lz-nsub">Handle <code>value === null</code> tombstones explicitly without <code>!</code>, and decode KafkaJS headers (which can be <code>Buffer | string | Array | undefined</code>) with a typed <code>readHeader()</code> helper.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Runtime Schema Validator (<code>unknown</code> &rarr; <code>ParseResult&lt;T&gt;</code>)</div><div class="lz-nsub">Parse JSON into <code>unknown</code>, reject forbidden keys (<code>__proto__</code>) and wrong runtime types using Zod or a zero-dependency type guard, and return a discriminated union <code>{ ok: true } | { ok: false, reason }</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Exhaustive <code>switch</code> with <code>never</code> + Typed DLT</div><div class="lz-nsub">Dispatch valid events by <code>event.eventType</code> with <code>assertNever(event)</code> (<a href="/courses/typescript/learn?lessonSlug=typescript-5-4-exhaustiveness">TypeScript 5.4</a>) so adding a new event type flags every unhandled consumer at compile time; route <code>ok: false</code> directly to DLT.</div></div></div>
</div>

<h4>Demo 3 (real runnable native TypeScript <code>.ts</code> file on Node 22+): Blind <code>as</code> cast vs. Runtime-validated TypeScript boundary</h4>
<p>Node 22+ executes erasable TypeScript directly with <code>node</code> (older Node 22 minor releases accept <code>--experimental-strip-types</code>) — note that <code>node</code> only strips types and does <em>not</em> type-check (use your editor or <code>tsc --noEmit</code> for compile-time checks). Run this real <code>.ts</code> demo feeding 7 realistic Kafka messages — valid Spring/Node events, a <code>null</code> tombstone, broken JSON, missing <code>roomCode</code>, string <code>"50000"</code> type confusion, and a <code>__proto__</code> injection attempt — through both pipelines:</p>

<pre><code class="language-bash">node chay/kafka-6-3-node-kafkajs/03-mo-phong-typescript-kafka-boundary.ts</code></pre>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/kafka-6-3-node-kafkajs/03-mo-phong-typescript-kafka-boundary.ts</span>
type ParseResult&lt;T&gt; =
  | { readonly ok: true; readonly kind: 'event'; readonly data: T }
  | { readonly ok: true; readonly kind: 'tombstone' }
  | { readonly ok: false; readonly reason: string; readonly rawPreview: string };

function readHeader(headers: RawHeaders | undefined, name: string): string | undefined {
  const raw = headers?.[name];
  if (raw === undefined) return undefined;
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (first === undefined) return undefined;
  return Buffer.isBuffer(first) ? first.toString('utf8') : first;
}

function assertNever(x: never): never {
  throw new Error(&#96;Chưa xử lý nhánh sự kiện: &#36;{JSON.stringify(x)}&#96;);
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (darwin arm64, Node v22.23.3, chạy thẳng tệp .ts) — biên giới kiểu TypeScript &lt;-&gt; Buffer KafkaJS.
Tham số: ALLOW_TOMBSTONE=true | EXTRA_FEE_VND=10000

=== ĐƯỜNG 1 (BẪY): JSON.parse(msg.value!.toString()) as BookingEvent ===
  [OK] offset=0 | booking=BK-801 | room=LAB-302 | total=60000
  [OK] offset=1 | booking=BK-802 | cancelled=LAB_MAINTENANCE
  [CRASH!] offset=2 | TypeError: Cannot read properties of null (reading 'toString')
  [CRASH!] offset=3 | SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)
  [HỎNG DỮ LIỆU DB!] offset=4 | roomCode=undefined | amount+fee=35000 (kiểu=number)
  [HỎNG DỮ LIỆU DB!] offset=5 | roomCode=LAB-101 | amount+fee="5000010000" (kiểu=string)
  [OK] offset=6 | booking=BK-807 | room=LAB-102 | total=50000
  Tổng kết Đường 1: valid=3 | crashes=2 | dbCorruptions=2 | routedToDlt=0

=== ĐƯỜNG 2 (CHUẨN): parseBookingEvent(Buffer | null) + Discriminated Union + readHeader + DLT ===
  [OK] offset=0 | corr=req-spring-901 | CREATED BK-801 room=LAB-302 total=60000 VND
  [OK] offset=1 | corr=req-node-902 | CANCELLED BK-802 reason=LAB_MAINTENANCE
  [TOMBSTONE] offset=2 | key=BK-803 -&gt; bỏ qua an toàn
  [-&gt; DLT] offset=3 | corr=none | reason=INVALID_JSON: Expected property name or '}' in JSON at position 1 (line 1 column 2)
  [-&gt; DLT] offset=4 | corr=none | reason=MISSING_ROOM_CODE
  [-&gt; DLT] offset=5 | corr=none | reason=INVALID_AMOUNT_VND_TYPE
  [-&gt; DLT] offset=6 | corr=none | reason=FORBIDDEN_PROTO_KEY
  Tổng kết Đường 2: valid=2 | tombstonesHandled=1 | routedToDlt=4 | crashes=0 | dbCorruptions=0 | totalRevenueVnd=60000</div>

<p>Look at <code>offset=4</code>, <code>offset=5</code>, and <code>offset=6</code> in Pipeline 1 (measured on the authoring machine: macOS arm64, Node v22.23.3): the blind <code>as BookingEvent</code> cast did <strong>not even throw</strong> on those three bad records — it quietly wrote <code>roomCode=undefined</code>, computed <code>"50000" + 10000 = "5000010000"</code> (turning <code>60,000</code> VND into a ~5-billion-VND string corruption!), and let a <code>__proto__</code> payload pass right through as <code>[OK]</code>! Pipeline 2 crashed <strong>0 times</strong>, caused <strong>0 DB corruptions</strong>, decoded both <code>Buffer</code> and <code>Buffer[]</code> headers cleanly via <code>readHeader</code>, skipped the tombstone safely, and isolated all 4 bad payloads to DLT with exact failure codes.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Writing <code>JSON.parse(message.value!.toString()) as BookingEvent</code> in a TypeScript KafkaJS consumer.</strong> That single line commits two production bugs at once: the non-null assertion <code>!</code> throws an uncaught <code>TypeError</code> on any <code>null</code> tombstone, and the type assertion <code>as</code> disables TypeScript's protection at the exact network boundary where untrusted bytes enter your service. Always treat <code>message.value</code> as <code>Buffer | null</code>, parse to <code>unknown</code>, validate at runtime (with Zod or explicit type guards), and route invalid records to DLT.</p></div>

<h3>5. Complete Production TypeScript Code for LabFlow (KafkaJS Producer, Consumer, DLT &amp; Graceful Shutdown)</h3>
<p>Now let us assemble LabFlow's real Node.js + TypeScript service that interoperates seamlessly with the Spring Boot notification service from <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a> on the exact same <code>labflow.bookings</code> topic (plain UTF-8 JSON, murmur2-compatible <code>DefaultPartitioner</code>, matching <code>kafka_dlt-*</code> headers). <em>(The code blocks below are not executed in this lesson — they require the local Kafka 4.4.0 broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> plus <code>npm install kafkajs</code> on your machine; equivalent producer, consumer, shutdown, and TypeScript boundary behaviors ran in Demos 1–3 above.)</em></p>

<h4>File 1 — <code>src/kafka/contracts.ts</code> (Typed Topic Map, Discriminated Union &amp; Runtime Guard)</h4>
<pre><code class="language-typescript"><span class="tok-comment">// Not executed here — requires kafkajs + local Kafka broker (Lesson 0.2)</span>
import type { IHeaders } from 'kafkajs';

export type BookingCreatedEvent = {
  readonly eventType: 'BOOKING_CREATED';
  readonly schemaVersion: 1;
  readonly bookingId: string;
  readonly roomCode: string;
  readonly amountVnd: number;
  readonly occurredAt: string;
};

export type BookingCancelledEvent = {
  readonly eventType: 'BOOKING_CANCELLED';
  readonly schemaVersion: 1;
  readonly bookingId: string;
  readonly reason: string;
  readonly occurredAt: string;
};

export type BookingEvent = BookingCreatedEvent | BookingCancelledEvent;

export interface TopicEventMap {
  readonly 'labflow.bookings': BookingEvent;
}

export type TopicName = keyof TopicEventMap;

export type ParseResult&lt;T&gt; =
  | { readonly ok: true; readonly kind: 'event'; readonly data: T }
  | { readonly ok: true; readonly kind: 'tombstone' }
  | { readonly ok: false; readonly reason: string };

export function readHeader(headers: IHeaders | undefined, name: string): string | undefined {
  const raw = headers?.[name];
  if (raw === undefined) return undefined;
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (first === undefined) return undefined;
  return Buffer.isBuffer(first) ? first.toString('utf8') : first;
}

export function assertNever(x: never): never {
  throw new Error(&#96;Unhandled event variant: &#36;{JSON.stringify(x)}&#96;);
}

export function parseBookingEvent(value: Buffer | null): ParseResult&lt;BookingEvent&gt; {
  if (value === null) return { ok: true, kind: 'tombstone' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(value.toString('utf8'));
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'INVALID_JSON' };
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { ok: false, reason: 'NOT_AN_OBJECT' };
  }
  const o = parsed as Record&lt;string, unknown&gt;;
  if (Object.prototype.hasOwnProperty.call(o, '__proto__') || Object.prototype.hasOwnProperty.call(o, 'constructor')) {
    return { ok: false, reason: 'FORBIDDEN_PROTO_KEY' };
  }
  if (o.schemaVersion !== 1 || typeof o.bookingId !== 'string' || typeof o.occurredAt !== 'string') {
    return { ok: false, reason: 'INVALID_ENVELOPE' };
  }
  if (o.eventType === 'BOOKING_CREATED') {
    if (typeof o.roomCode !== 'string' || typeof o.amountVnd !== 'number' || !Number.isFinite(o.amountVnd)) {
      return { ok: false, reason: 'INVALID_BOOKING_CREATED_FIELDS' };
    }
    return {
      ok: true,
      kind: 'event',
      data: {
        eventType: 'BOOKING_CREATED',
        schemaVersion: 1,
        bookingId: o.bookingId,
        roomCode: o.roomCode,
        amountVnd: o.amountVnd,
        occurredAt: o.occurredAt,
      },
    };
  }
  if (o.eventType === 'BOOKING_CANCELLED') {
    if (typeof o.reason !== 'string') return { ok: false, reason: 'INVALID_BOOKING_CANCELLED_FIELDS' };
    return {
      ok: true,
      kind: 'event',
      data: {
        eventType: 'BOOKING_CANCELLED',
        schemaVersion: 1,
        bookingId: o.bookingId,
        reason: o.reason,
        occurredAt: o.occurredAt,
      },
    };
  }
  return { ok: false, reason: &#96;UNKNOWN_EVENT_TYPE:&#36;{String(o.eventType)}&#96; };
}</code></pre>

<h4>File 2 — <code>src/kafka/producer.ts</code> (Singleton Typed Producer with Drainable <code>inFlight</code> &amp; DLT Helper)</h4>
<pre><code class="language-typescript"><span class="tok-comment">// Not executed here — requires kafkajs + local Kafka broker (Lesson 0.2)</span>
import { Kafka, Partitioners, logLevel, type Producer, type IHeaders } from 'kafkajs';
import type { TopicEventMap, TopicName } from './contracts.ts';

export function createKafkaClient(clientId: string): Kafka {
  const brokers = (process.env.KAFKA_BROKERS ?? '127.0.0.1:9092').split(',');
  return new Kafka({
    clientId,
    brokers,
    logLevel: logLevel.WARN,
    connectionTimeout: 5000,
    requestTimeout: 15000,
  });
}

export class LabFlowKafkaProducer {
  private readonly producer: Producer;
  private readonly inFlight = new Set&lt;Promise&lt;unknown&gt;&gt;();
  private closing = false;

  constructor(kafka: Kafka) {
    this.producer = kafka.producer({
      <span class="tok-comment">// KafkaJS 2.x DefaultPartitioner matches Java murmur2 hashing!</span>
      createPartitioner: Partitioners.DefaultPartitioner,
      allowAutoTopicCreation: false,
      retry: { initialRetryTime: 300, retries: 5 },
    });
  }

  async connect(): Promise&lt;void&gt; {
    await this.producer.connect();
  }

  async publish&lt;T extends TopicName&gt;(
    topic: T,
    key: string,
    payload: TopicEventMap[T],
    headers: IHeaders = {},
  ): Promise&lt;void&gt; {
    if (this.closing) throw new Error('Producer is shutting down');
    const op = this.producer.send({
      topic,
      acks: -1, <span class="tok-comment">// acks=all</span>
      timeout: 10000,
      messages: [
        {
          key,
          value: JSON.stringify(payload),
          headers: { 'content-type': 'application/json', ...headers },
        },
      ],
    });
    this.inFlight.add(op);
    try {
      await op;
    } finally {
      this.inFlight.delete(op);
    }
  }

  async publishToDlt(params: {
    dltTopic: string;
    originalTopic: string;
    originalPartition: number;
    originalOffset: string;
    key: Buffer | null;
    rawValue: Buffer | null;
    reason: string;
    correlationId?: string;
  }): Promise&lt;void&gt; {
    <span class="tok-comment">// Spring Kafka's DeadLetterPublishingRecoverer encodes original-partition as a 4-byte</span>
    <span class="tok-comment">// big-endian int and original-offset as an 8-byte big-endian long (not UTF-8 strings!)</span>
    const partitionBuf = Buffer.alloc(4);
    partitionBuf.writeInt32BE(params.originalPartition, 0);
    const offsetBuf = Buffer.alloc(8);
    offsetBuf.writeBigInt64BE(BigInt(params.originalOffset), 0);

    await this.producer.send({
      topic: params.dltTopic,
      acks: -1,
      messages: [
        {
          key: params.key ?? 'unknown-key',
          value: params.rawValue,
          headers: {
            'kafka_dlt-original-topic': params.originalTopic,
            'kafka_dlt-original-partition': partitionBuf,
            'kafka_dlt-original-offset': offsetBuf,
            'kafka_dlt-exception-message': params.reason.slice(0, 300),
            ...(params.correlationId ? { 'x-correlation-id': params.correlationId } : {}),
          },
        },
      ],
    });
  }

  async shutdown(): Promise&lt;void&gt; {
    this.closing = true;
    await Promise.allSettled([...this.inFlight]);
    await this.producer.disconnect();
  }
}</code></pre>

<h4>File 3 — <code>src/kafka/iot-worker.ts</code> (Consumer <code>eachBatch</code>, <code>heartbeat()</code>, <code>CRASH</code> Hook &amp; Idempotent <code>SIGTERM</code> Shutdown)</h4>
<pre><code class="language-typescript"><span class="tok-comment">// Not executed here — requires kafkajs + local Kafka broker (Lesson 0.2)</span>
import { assertNever, parseBookingEvent, readHeader } from './contracts.ts';
import { createKafkaClient, LabFlowKafkaProducer } from './producer.ts';

const kafka = createKafkaClient('labflow-iot-worker');
const producer = new LabFlowKafkaProducer(kafka);
const consumer = kafka.consumer({
  groupId: 'labflow-iot-worker-group', <span class="tok-comment">// Independent of Spring's labflow-notification-group</span>
  sessionTimeout: 30000,
  heartbeatInterval: 3000,
  allowAutoTopicCreation: false,
});

let shutdownPromise: Promise&lt;void&gt; | null = null;

async function gracefulShutdown(signal: string, exitCode: number): Promise&lt;void&gt; {
  if (shutdownPromise) return shutdownPromise; <span class="tok-comment">// Idempotent guard against double SIGTERM</span>
  shutdownPromise = (async () =&gt; {
    console.warn(&#96;[shutdown] Received &#36;{signal}, draining KafkaJS worker...&#96;);
    const forceTimer = setTimeout(() =&gt; {
      console.error('[shutdown] Deadline exceeded (8000ms) — forcing exit');
      process.exit(1);
    }, 8000);
    forceTimer.unref();

    try {
      await consumer.disconnect(); <span class="tok-comment">// Stops fetch, waits for active handler to finish (commits explicitly), sends LeaveGroup</span>
      await producer.shutdown();   <span class="tok-comment">// Drains in-flight DLT/domain sends, then disconnects</span>
      <span class="tok-comment">// await dbPool.end();       // Close PostgreSQL/Redis pools LAST</span>
    } catch (err) {
      console.error('[shutdown] Cleanup error:', err);
      exitCode = 1;
    } finally {
      clearTimeout(forceTimer);
      process.exit(exitCode);
    }
  })();
  return shutdownPromise;
}

consumer.on(consumer.events.CRASH, ({ payload }) =&gt; {
  console.error('[kafka] Consumer CRASH event:', payload.error);
  if (!payload.restart) {
    void gracefulShutdown('CONSUMER_CRASH', 1);
  }
});

async function withHeartbeat&lt;T&gt;(
  heartbeat: () =&gt; Promise&lt;void&gt;,
  work: () =&gt; Promise&lt;T&gt;,
  intervalMs = 3000,
): Promise&lt;T&gt; {
  const timer = setInterval(() =&gt; {
    void heartbeat().catch(() =&gt; {});
  }, intervalMs);
  try {
    return await work();
  } finally {
    clearInterval(timer);
  }
}

async function main(): Promise&lt;void&gt; {
  await producer.connect();
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.bookings', fromBeginning: false });

  await consumer.run({
    autoCommit: false,
    eachBatchAutoResolve: false,
    eachBatch: async ({ batch, resolveOffset, heartbeat, isRunning, isStale }) =&gt; {
      for (const message of batch.messages) {
        if (!isRunning() || isStale()) break; <span class="tok-comment">// Critical for fast graceful shutdown &amp; rebalances</span>

        const corrId = readHeader(message.headers, 'x-correlation-id');
        const parsed = parseBookingEvent(message.value);

        if (!parsed.ok) {
          await producer.publishToDlt({
            dltTopic: 'labflow.bookings-dlt',
            originalTopic: batch.topic,
            originalPartition: batch.partition,
            originalOffset: message.offset,
            key: message.key,
            rawValue: message.value,
            reason: parsed.reason,
            correlationId: corrId,
          });
        } else if (parsed.kind === 'event') {
          const ev = parsed.data;
          switch (ev.eventType) {
            case 'BOOKING_CREATED':
              <span class="tok-comment">// Keep heartbeating during slow IoT I/O, and still enforce a hard AbortSignal.timeout(...)!</span>
              await withHeartbeat(heartbeat, async () =&gt; {
                <span class="tok-comment">// Idempotent IoT door-access provisioning (Lesson 4.2), e.g. fetch(..., { signal: AbortSignal.timeout(15_000) })</span>
                console.log(&#96;[iot] Unlock schedule &#36;{ev.roomCode} for &#36;{ev.bookingId} (corr=&#36;{corrId ?? 'none'})&#96;);
              });
              break;
            case 'BOOKING_CANCELLED':
              console.log(&#96;[iot] Revoke schedule for &#36;{ev.bookingId} (reason=&#36;{ev.reason})&#96;);
              break;
            default:
              assertNever(ev);
          }
        }

        resolveOffset(message.offset);
        <span class="tok-comment">// With autoCommit: false, bare commitOffsetsIfNecessary() is a no-op (interval &amp; threshold are null).</span>
        <span class="tok-comment">// Explicitly commit the NEXT offset before continuing or breaking out on shutdown!</span>
        await consumer.commitOffsets([
          {
            topic: batch.topic,
            partition: batch.partition,
            offset: (BigInt(message.offset) + 1n).toString(),
          },
        ]);
        await heartbeat();
      }
    },
  });
}

process.on('SIGTERM', () =&gt; { void gracefulShutdown('SIGTERM', 0); });
process.on('SIGINT', () =&gt; { void gracefulShutdown('SIGINT', 0); });
void main();</code></pre>

<div class="callout ok"><p><strong>Cross-language harmony achieved:</strong> Notice how LabFlow's Spring Boot service (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>–<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">6.2</a>) and this Node.js TypeScript worker now share <code>labflow.bookings</code> cleanly: (1) both serialize plain UTF-8 JSON with no Java <code>__TypeId__</code> lock-in, (2) both partition by <code>bookingId</code> using murmur2-compatible hashing, (3) both run in separate consumer groups (<code>labflow-notification-group</code> vs. <code>labflow-iot-worker-group</code>) so each receives 100% of events independently, and (4) both stamp failed records on <code>labflow.bookings-dlt</code> with matching <code>kafka_dlt-*</code> headers — including Spring's binary wire encoding (4-byte big-endian <code>Int32BE</code> for <code>original-partition</code> and 8-byte big-endian <code>BigInt64BE</code> for <code>original-offset</code>; writing UTF-8 strings instead would cause a Spring <code>@DltHandler</code> to misdecode them!).</p></div>

<h3>6. "What if…", real-world evidence, <code>cuongthai.com</code> lessons, and the attacker's perspective</h3>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">What if #1</span><span class="lz-t">You switch from KafkaJS to <code>@confluentinc/kafka-javascript</code> on an Alpine Docker image?</span><span class="lz-d">Because <code>librdkafka</code> is native C/C++, check whether prebuilt musl binaries exist for your Node + OS + arch (or use Debian slim) and always run a container startup smoke-test before pushing — preventing an Alpine/glibc crash loop.</span></div>
  <div class="lz-step"><span class="lz-k">What if #2</span><span class="lz-t">A 5 MB JSON event blocks <code>JSON.parse</code> or regex validation on the Node.js event loop?</span><span class="lz-d">Synchronous CPU work stalls the single event loop, freezing <code>heartbeat()</code> calls and HTTP health checks simultaneously. Bound broker <code>max.message.bytes</code>, avoid catastrophic regexes, and offload heavy CPU tasks to <code>worker_threads</code> (<a href="/courses/nodejs/learn?lessonSlug=nodejs-2-5-worker-threads">Node.js 2.5</a>).</span></div>
  <div class="lz-step"><span class="lz-k">What if #3</span><span class="lz-t"><code>SIGTERM</code> arrives twice or <code>consumer.disconnect()</code> hangs on an unreachable broker?</span><span class="lz-d">Your cached <code>shutdownPromise</code> ignores the second signal, and the <code>8000 ms</code> <code>unref()</code> force timer exits cleanly with code <code>1</code> before Docker's 10-second <code>SIGKILL</code> — preserving structured shutdown logs.</span></div>
  <div class="lz-step"><span class="lz-k">What if #4</span><span class="lz-t">A producer writes a <code>null</code> tombstone on a compacted topic like <code>labflow.equipment.state</code>?</span><span class="lz-d">Because <code>parseBookingEvent(value: Buffer | null)</code> checks <code>value === null</code> first, your worker deletes/skips the key cleanly instead of crashing endlessly on <code>value.toString()</code>.</span></div>
</div>

<h4>Real-world engineering evidence (official sources)</h4>
<ul>
  <li><strong>Cloudflare (24/01/2023) — <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>:</strong> Cloudflare documented how Kafka consumers running on Kubernetes fooled connection-only liveness probes — staying "healthy" while their consumption loop was actually stuck. In Node.js, a KafkaJS consumer that silently stops after a <code>CRASH</code> event (while Express still returns <code>200 OK</code> on <code>/health</code>) produces that exact zombie state. Wire <code>consumer.events.CRASH</code> to exit non-zero <em>and</em> monitor committed offset progress / consumer lag (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
  <li><strong>Cloudflare (19/07/2022) — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>:</strong> Running 14 Kafka clusters (~330 nodes, production since 2014), Cloudflare wrapped raw client libraries behind a standardized internal client and enforced a strict one-schema-per-topic contract on its Messagebus cluster. That is the exact principle behind our thin <code>LabFlowKafkaProducer</code> + <code>TopicEventMap</code> + runtime validator wrapper instead of scattering raw <code>kafkajs</code> calls across every Express route.</li>
  <li><strong>Lessons from <code>cuongthai.com</code>'s real incidents:</strong> (1) <strong><code>06/07/2026</code></strong> — a container recreation race left the backend <code>Exited (137)</code> (<code>SIGKILL</code>/OOM) plus an orphan container: even with perfect <code>SIGTERM</code> hooks, <code>SIGKILL</code> bypasses every Node.js handler, which is why consumer DB writes must <em>still</em> be idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>). (2) <strong><code>18/08/2026</code></strong> — Alpine/musl vs. glibc Prisma mismatch caused a ~7-minute 502 outage despite a green build: critical lesson whenever adding native-binary Kafka clients in Docker. (3) <strong>Cloudflare ~100–125s timeout (524)</strong> — note that <code>producer.send({ timeout })</code> only tells the <em>broker</em> how long to wait for <code>acks</code>; it does <em>not</em> cap total client-side latency across <code>requestTimeout</code> and retries! Bound total wait with tight <code>requestTimeout</code> + <code>retry</code> settings (or an HTTP-layer deadline — bearing in mind a timed-out request can still land in Kafka afterward, so keep writes idempotent) and prefer the Outbox pattern (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) rather than blocking Express requests on broker hiccups.</li>
</ul>

<div class="callout danger"><p><strong>Attacker's perspective (two hypothetical scenarios — not attributed to any named company):</strong></p>
<ul>
  <li><strong>Hypothetical Scenario 1 — Prototype Pollution &amp; Single-Thread JSON Bomb:</strong> An attacker (or compromised upstream service lacking strict producer ACLs, <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>) injects either a JSON payload containing <code>"__proto__": {"isAdmin": true}</code> or a deeply nested multi-megabyte JSON blob. On a single-threaded Node.js KafkaJS consumer, an unguarded recursive merge pollutes object prototypes, while a giant JSON payload freezes V8's synchronous <code>JSON.parse</code> long enough to starve heartbeats and knock the worker out of the group! <strong>Defense:</strong> cap <code>max.message.bytes</code> on the broker, authenticate producers with SASL/ACLs, check byte length before parsing, explicitly reject <code>__proto__</code>/<code>constructor</code> keys (as in Demo 3), and validate with strict schemas that strip unknown properties.</li>
  <li><strong>Hypothetical Scenario 2 — Type Confusion via Blind TypeScript <code>as</code> Casts:</strong> Because TypeScript types vanish at runtime, a crafted payload sending <code>"amountVnd": "50000"</code> (string) or <code>-100000</code> (negative) bypasses <code>JSON.parse(...) as BookingEvent</code> and triggers JavaScript string concatenation (<code>"5000010000"</code>) or negative-fee accounting bugs. <strong>Defense:</strong> never trust <code>as</code> on Kafka buffers — validate <code>typeof === 'number' &amp;&amp; Number.isFinite(n) &amp;&amp; n &gt;= 0</code> at runtime (or use Zod / Schema Registry from <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>) and route violations straight to DLT with alerting.</li>
</ul></div>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>One shared internal Kafka wrapper package:</strong> Instead of letting every Express/NestJS repo configure <code>KafkaJS</code> differently, platform teams publish one internal package (<code>@company/kafka-client</code>) that bakes in <code>Partitioners.DefaultPartitioner</code>, <code>allowAutoTopicCreation: false</code>, SASL/TLS defaults, structured logging, Prometheus lag/error metrics, standardized <code>kafka_dlt-*</code> headers, and the <code>SIGTERM</code> graceful shutdown helper.</li>
  <li><strong>Deliberate client choice (<code>KafkaJS</code> vs. <code>@confluentinc/kafka-javascript</code>):</strong> Teams check repository maintenance activity and feature needs upfront — using KafkaJS where pure-JS simplicity is sufficient, or adopting <code>@confluentinc/kafka-javascript</code> (backed by <code>librdkafka</code>) when high throughput, cooperative sticky rebalancing, or static group membership are required, paired with CI container smoke tests.</li>
  <li><strong>Schema-first TypeScript contracts in Git:</strong> Event schemas live in Schema Registry (Avro/Protobuf/JSON Schema, <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>) or a versioned contracts repo with automated PR compatibility checks, generating both TypeScript types <em>and</em> runtime validators (Zod/Ajv) so producer and consumer never drift. Topics are provisioned via Terraform/GitOps (will be covered in depth in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>), never via <code>allowAutoTopicCreation: true</code>.</li>
  <li><strong>Aligned container shutdown budgets:</strong> Teams enforce the inequality <code>singleMessageTimeout &lt; nodeShutdownTimeout &lt; containerGracePeriod</code> (for example: <code>4s &lt; 8s &lt; 10s</code> in Docker Compose, or <code>10s &lt; 25s &lt; 30s</code> in Kubernetes) and wire <code>consumer.events.CRASH</code> plus offset-progress checks into their on-call runbooks (will be covered in depth in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>).</li>
  <li><strong>Real Kafka in CI tests:</strong> Before merging any KafkaJS consumer or shutdown change, teams run integration tests against a real Kafka container using Testcontainers — which we will build step-by-step in <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>!</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher:</strong> <em>"We write our KafkaJS consumer in strict TypeScript (<code>const event = JSON.parse(message.value!.toString()) as BookingEvent</code>). Doesn't TypeScript guarantee <code>event.amountVnd</code> is a number at runtime?"</em>
    <br><strong>Sample answer:</strong> No — TypeScript types are erased at compile time; KafkaJS gives Node.js raw <code>Buffer | null</code> bytes. Using <code>!</code> crashes on <code>null</code> tombstones and <code>as</code> skips runtime checks. You must parse into <code>unknown</code>, validate fields/types at runtime (type guard or Zod), and send invalid records to a DLT.
    <br><strong>Follow-up "why":</strong> Why is a wrong-type string <code>"50000"</code> even worse than malformed JSON? <em>(Malformed JSON crashes visibly; a wrong type can pass silently into JS arithmetic and corrupt database records.)</em>
    <br><strong>Common mistake:</strong> Claiming <code>strict: true</code> in <code>tsconfig.json</code> automatically validates external JSON payloads.</li>
  <li><strong>Junior:</strong> <em>"During a Docker deploy of our Node.js KafkaJS worker, duplicate orders spike and lag jumps for 30 seconds. What is missing in our shutdown code?"</em>
    <br><strong>Sample answer:</strong> The service is likely dying without graceful shutdown (or hitting Docker's 10s <code>SIGKILL</code> before finishing). You need an idempotent <code>SIGTERM</code>/<code>SIGINT</code> handler that checks <code>if (!isRunning() || isStale()) break</code> inside <code>eachBatch</code>, explicitly commits the next offset (<code>offset + 1</code>) before breaking/exiting when <code>autoCommit: false</code>, awaits <code>consumer.disconnect()</code> (which waits for the active handler to finish and sends <code>LeaveGroup</code> immediately so the group does not wait 30s for <code>sessionTimeout</code>), drains and disconnects the producer, closes DB pools last, and sets a hard timeout shorter than Docker's grace period.
    <br><strong>Follow-up "why":</strong> Why must DB pools close <em>after</em> <code>consumer.disconnect()</code>, not before? <em>(Because the in-flight message currently finishing inside <code>eachBatch</code> still needs the database to complete its write!)</em>
    <br><strong>Common mistake:</strong> Calling <code>process.exit(0)</code> immediately after calling <code>consumer.disconnect()</code> without <code>await</code>.</li>
  <li><strong>Mid-level (1–2 years):</strong> <em>"Compare <code>eachMessage</code> vs. <code>eachBatch</code> in KafkaJS, and explain how a slow downstream API triggers a rebalance differently in KafkaJS than in Java's <code>KafkaConsumer</code>."</em>
    <br><strong>Sample answer:</strong> Java runs a separate background OS thread for heartbeats (<code>session.timeout.ms</code>) and tracks processing time separately via <code>max.poll.interval.ms</code>. Pure-JS KafkaJS has <em>no</em> background heartbeat timer and no <code>max.poll.interval.ms</code> — it heartbeats between messages in <code>eachMessage</code> or when your code calls <code>await heartbeat()</code> (note: <code>eachMessage</code> also receives <code>heartbeat</code>, so you can wrap a slow <code>await</code> with a <code>setInterval</code> + <code>try/finally</code> and an I/O timeout in either mode). A single slow <code>await</code> longer than <code>sessionTimeout</code> (30s) without periodic heartbeats — or CPU work blocking the event loop — evicts the KafkaJS consumer. <code>eachBatch</code> with <code>autoCommit: false</code> additionally lets you batch DB writes, check <code>isRunning()</code>/<code>isStale()</code> for fast shutdown, and commit the next offset explicitly via <code>consumer.commitOffsets(...)</code>.
    <br><strong>Follow-up "why":</strong> If <code>eachMessage</code> throws an uncaught error on one poison-pill JSON, what happens? <em>(KafkaJS restarts the runner and retries the same offset, blocking the partition until you catch it and route it to a DLT.)</em>
    <br><strong>Common mistake:</strong> Trying to configure <code>max.poll.interval.ms</code> or assuming Node.js spawns a background heartbeat thread like Java.</li>
  <li><strong>Senior (3+ years):</strong> <em>"You are integrating a high-throughput Node.js/TypeScript service into an existing Spring Boot + Kafka 4.x cluster. How do you pick the client library, preserve cross-language ordering, and avoid 'stuck but healthy' pods?"</em>
    <br><strong>Sample answer:</strong> First evaluate <code>KafkaJS</code> (pure JS, easy Docker builds, check maintenance status, eager rebalance only, manual batching) against <code>@confluentinc/kafka-javascript</code> (<code>librdkafka</code> C++ threads, cooperative sticky rebalance, static membership, KafkaJS-compatible API, watch musl/glibc Docker ABI). For cross-language ordering with Spring Boot, enforce plain UTF-8 JSON (or Schema Registry Avro/Protobuf — disable Spring's <code>__TypeId__</code>) and use KafkaJS 2.x <code>Partitioners.DefaultPartitioner</code> (murmur2-compatible with Java). To prevent zombie pods (as Cloudflare documented in 2023), hook <code>consumer.events.CRASH</code> (<code>!restart</code> &rArr; exit 1), alert on consumer lag, and base health checks on committed-offset progression rather than TCP connection status alone.
    <br><strong>Follow-up "why":</strong> Even with graceful <code>SIGTERM</code> handling, why can you never skip idempotent consumers in Node.js? <em>(Because OOM killer / node failure sends <code>SIGKILL</code> exit 137, bypassing every shutdown hook.)</em>
    <br><strong>Common mistake:</strong> Picking <code>LegacyPartitioner</code> or ignoring native Docker build differences when recommending <code>librdkafka</code>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Measure larger batches &amp; safe I/O timeout in Demo 1:</strong> Run <code>BATCH_SIZE=12 SLOW_MS=20000 SESSION_TIMEOUT_MS=30000 node chay/kafka-6-3-node-kafkajs/01-mo-phong-kafkajs-producer-consumer.mjs</code>. Observe how Producer requests drop to <code>2</code> (<code>12.0x</code> reduction) and Part B1 now has <code>evictions=0 | duplicates=0</code> when I/O stays under <code>sessionTimeout</code> — yet <code>offset=3</code> (poison pill) <em>still</em> stalls the partition with <code>stallLoops=5 | finalLag=3</code>!</li>
  <li><strong>Test Docker grace-period budget in Demo 2:</strong> Run <code>GRACE_PERIOD_MS=20000 MSG_MS=1500 SHUTDOWN_TIMEOUT_MS=12000 node chay/kafka-6-3-node-kafkajs/02-mo-phong-tat-em-sigterm.mjs</code>. Compare Scenario B (<code>12400 ms</code> now barely survives a 20s grace period — fragile!) against Scenario C (always finishes in <code>2100 ms</code> regardless of batch size because of <code>if (!isRunning()) break</code>!).</li>
  <li><strong>Tighten tombstone policy &amp; fee math in Demo 3 (native TypeScript):</strong> Run <code>ALLOW_TOMBSTONE=false EXTRA_FEE_VND=15000 node chay/kafka-6-3-node-kafkajs/03-mo-phong-typescript-kafka-boundary.ts</code>. Verify that Pipeline 2 now routes <code>offset=2</code> (<code>null</code>) to DLT with <code>reason=NULL_PAYLOAD_NOT_ALLOWED</code> (<code>routedToDlt=5</code>) and computes <code>totalRevenueVnd=65000</code> with <code>0</code> crashes and <code>0</code> DB corruptions.</li>
  <li><strong>Extend the TypeScript contract for LabFlow:</strong> Copy <code>03-mo-phong-typescript-kafka-boundary.ts</code> to a scratch file and add a third union member <code>EQUIPMENT_BORROWED</code> (<code>equipmentId: string</code>) to <code>BookingEvent</code>. <em>Important:</em> running <code>node &lt;copy&gt;.ts</code> only strips types and does <strong>not</strong> type-check, so <code>node</code> alone will report no error! To watch <code>assertNever(ev)</code> catch the missing <code>switch</code> branch immediately, either open the scratch file in VS Code / a TypeScript-enabled editor (red squiggle on <code>assertNever(ev)</code>) or install <code>typescript</code> and <code>@types/node</code> in a scratch folder and run <code>npx tsc --noEmit --strict --target es2022 --module nodenext --moduleResolution nodenext --allowImportingTsExtensions --types node &lt;copy&gt;.ts</code> (or put those flags in <code>tsconfig.json</code>). Then add both the missing <code>switch</code> case and the runtime validation branch inside <code>parseBookingEvent</code>.</li>
</ol>
<p><strong>Done when:</strong> All three modified runs produce the exact expected counts above (<code>requests=2</code> &amp; <code>finalLag=3</code> in B1; <code>2100ms</code> &amp; <code>LeaveGroup=true</code> in Scenario C; <code>routedToDlt=5</code> &amp; <code>totalRevenueVnd=65000</code> in Demo 3), and you can explain in one sentence why <code>as BookingEvent</code> fails at runtime and why <code>consumer.disconnect()</code> alone is not enough without <code>if (!isRunning()) break</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">KafkaJS</span><span class="v">Pure-JavaScript Apache Kafka client for Node.js running on the single event loop; check GitHub/npm maintenance activity before adopting.</span></div>
  <div class="kv"><span class="k">@confluentinc/kafka-javascript</span><span class="v">Confluent's Node.js Kafka client wrapping native C/C++ <code>librdkafka</code> with a KafkaJS-compatible API.</span></div>
  <div class="kv"><span class="k">DefaultPartitioner</span><span class="v">KafkaJS 2.x murmur2-compatible partitioner ensuring keys hash to the same partitions as Java/Spring Boot producers.</span></div>
  <div class="kv"><span class="k">eachBatch / isRunning() / isStale()</span><span class="v">Batch consumer callback giving manual offset control, periodic <code>heartbeat()</code> calls, and early-exit flags for shutdown/rebalance.</span></div>
  <div class="kv"><span class="k">Graceful Shutdown (SIGTERM)</span><span class="v">Idempotent drain sequence: stop fetch &rarr; finish current record &amp; commit next offset explicitly &rarr; <code>disconnect()</code> (waits for handler + <code>LeaveGroup</code>) &rarr; flush producer &rarr; close DB pools before force-exit deadline.</span></div>
  <div class="kv"><span class="k">consumer.events.CRASH</span><span class="v">KafkaJS lifecycle event fired when the consumer runner hits a fatal error; handle <code>!payload.restart</code> by exiting non-zero to avoid zombie pods.</span></div>
  <div class="kv"><span class="k">Runtime Type Boundary</span><span class="v">Validating raw <code>Buffer | null</code> bytes into typed discriminated unions at runtime instead of trusting erased TypeScript <code>as</code> assertions.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>KafkaJS shares one Node.js event loop:</strong> there is no background heartbeat timer and no background <code>linger.ms</code> accumulator — batch producer messages explicitly, wrap slow I/O with a <code>setInterval</code> <code>heartbeat()</code> cleared in <code>finally</code> (available in both <code>eachMessage</code> and <code>eachBatch</code>), and still enforce an explicit I/O timeout.</li>
  <li><strong>Match Spring Boot across languages:</strong> use <code>Partitioners.DefaultPartitioner</code> (murmur2-compatible), <code>acks: -1</code> (<code>acks=all</code>), plain UTF-8 JSON (no Java <code>__TypeId__</code>), and Spring-compatible <code>kafka_dlt-*</code> headers (encoding <code>original-partition</code> as 4-byte <code>Int32BE</code> and <code>original-offset</code> as 8-byte <code>BigInt64BE</code>) when routing poison pills to DLT manually.</li>
  <li><strong>Graceful shutdown is an ordered state machine:</strong> guard against duplicate <code>SIGTERM</code> signals, check <code>if (!isRunning() || isStale()) break</code> in <code>eachBatch</code>, explicitly commit the next offset (<code>offset + 1</code>) before breaking/exiting when <code>autoCommit: false</code>, await <code>consumer.disconnect()</code> (waits for the active handler and sends <code>LeaveGroup</code>) before draining the producer and closing DB pools last, and arm a <code>unref()</code> force-exit timer shorter than Docker/Kubernetes's grace period.</li>
  <li><strong>Kill zombies before lag explodes:</strong> subscribe to <code>consumer.events.CRASH</code> (<code>!payload.restart</code> &rArr; exit <code>1</code>) and monitor offset progression rather than HTTP <code>/health</code> alone.</li>
  <li><strong>Never trust <code>JSON.parse(...) as T</code> on Kafka bytes:</strong> handle <code>Buffer | null</code> tombstones explicitly, validate parsed <code>unknown</code> payloads at runtime, reject <code>__proto__</code> keys, and pair discriminated unions with <code>never</code> exhaustiveness checks.</li>
  <li><strong>Evaluate the ecosystem honestly:</strong> check KafkaJS maintenance activity and consider <code>@confluentinc/kafka-javascript</code> (<code>librdkafka</code>) when you need cooperative sticky rebalancing, static membership, or C++-backed throughput — always testing native Docker images before deploy.</li>
</ul>

<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation</span><span class="lc-sub">Full API reference for Producer, Consumer (<code>eachMessage</code>/<code>eachBatch</code>), partitioners, instrumentation events, and graceful shutdown.</span></span>
</a>
<a class="link-card" href="https://github.com/tulios/kafkajs" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">KafkaJS GitHub Repository</span><span class="lc-sub">Inspect maintenance status, open issues, and source code before choosing KafkaJS for a new production service.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka Client for JavaScript (<code>@confluentinc/kafka-javascript</code>)</span><span class="lc-sub">Official <code>librdkafka</code>-backed Node.js client featuring a KafkaJS-compatible API, cooperative rebalancing, and native batching.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative broker, producer, and consumer protocol reference (Kafka 4.x).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, automatic restarts for unhealthy Kafka consumers (2023)</span><span class="lc-sub">Why connection-only health checks miss stuck consumers and how offset-progress monitoring prevents silent lag growth.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for <code>process</code> signals (<code>SIGTERM</code>/<code>SIGINT</code>), <code>Buffer</code>, <code>timers</code> (<code>unref()</code>), and native TypeScript type stripping.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.3 · Kafka với Spring Boot và Node.js</span>
<h2>KafkaJS chạy thuần JavaScript trên một event loop — nên gom lô, nhịp tim, biên giới TypeScript và tắt êm đều do bạn tự tay lắp đúng</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>, bạn đã nối dịch vụ thông báo Spring Boot của LabFlow vào topic <code>labflow.bookings</code> bằng <code>KafkaTemplate</code>, <code>@KafkaListener</code> và <code>@RetryableTopic</code> — và cố ý tắt header <code>__TypeId__</code> của Java để chuỗi JSON UTF-8 đi xuyên ngôn ngữ. Giờ tới "sân nhà" Node.js của bạn. Trong bài này, bạn sẽ nắm chắc cách <strong>KafkaJS</strong> vận hành trên một event loop (và biết khi nào cần cân nhắc <strong><code>@confluentinc/kafka-javascript</code></strong>), xây Producer và Consumer chuẩn production (<code>DefaultPartitioner</code>, <code>eachMessage</code> vs. <code>eachBatch</code>, <code>heartbeat()</code>, tự đẩy DLT), thiết kế quy trình <strong>Tắt êm (Graceful Shutdown)</strong> chống trùng tín hiệu <code>SIGTERM</code>/<code>SIGINT</code>, dựng biên giới <strong>TypeScript</strong> kiểm kiểu thật lúc chạy trên mảng <code>Buffer</code> thô, và tự tay chạy 3 mô phỏng Node.js &amp; tệp <code>.ts</code> thuần trên máy mình.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2 — Tắt tử tế, và cái bước xả tôi viết sai</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4 — Chặn event loop: đo bằng số thật</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js 13.5 — Khi worker chết: job treo, deploy và dọn dẹp</a>, <a href="/courses/typescript/learn?lessonSlug=typescript-0-4-mo-hinh">TypeScript 0.4 — Lúc biên dịch vs lúc chạy</a> và <a href="/courses/typescript/learn?lessonSlug=typescript-5-3-discriminated-union">TypeScript 5.3 — Discriminated union &amp; type predicate</a>: bạn đã biết vì sao <code>SIGTERM</code> cần xả kết nối HTTP, tác vụ CPU đồng bộ chặn event loop ra sao, và kiểu TypeScript bị xoá sạch khi chạy. Bài này <strong>không</strong> giảng lại những phần nền đó — ta đi thẳng vào <strong>những điểm đặc thù làm dev Node.js hay vấp nhất khi dùng KafkaJS</strong>: nhịp tim không chạy nền, gom lô thủ công, giữ đúng thứ tự partition với Spring Boot, tắt êm consumer/producer theo thứ tự và giải mã an toàn <code>Buffer | null</code>.</p></div>

<h3>1. Bên trong KafkaJS: một event loop, giao thức thuần JS và bài toán chọn thư viện trong hệ sinh thái Node.js</h3>
<p>Hãy hình dung Spring Kafka trên JVM (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>) giống một <strong>căn bếp nhà hàng có bếp trưởng cùng các phụ bếp riêng (các luồng hệ điều hành — OS thread)</strong>: một phụ bếp lặng lẽ gom món thành từng mâm (<code>RecordAccumulator</code> + <code>linger.ms</code>), một phụ bếp khác cứ 3 giây lại bấm chuông báo ca (<code>heartbeat.interval.ms</code>) cho điều phối viên biết "tôi còn sống", trong lúc bếp trưởng nấu món chính. Còn <strong>KafkaJS</strong> giống một <strong>đầu bếp độc lập cực khéo xoay xở một mình trên duy nhất một event loop (vòng lặp sự kiện) của Node.js</strong>: nó nói trực tiếp giao thức nhị phân TCP của Kafka bằng JavaScript thuần, <em>không</em> có luồng nền gom lô và <em>không</em> có bộ đếm nhịp tim chạy nền. Nếu đầu bếp đó đứng đơ ra vì băm một khối JSON khổng lồ đồng bộ — hoặc chờ một API bên ngoài 35 giây mà không chịu bấm chuông <code>heartbeat()</code> — chẳng ai bấm chuông hộ cả, và Kafka sẽ đá consumer ra khỏi nhóm!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Express API / Worker (TS)</span><span class="lz-v">Cổng đặt phòng LabFlow (Producer) và Worker IoT / thiết bị (Consumer thuộc nhóm <code>labflow-iot-worker-group</code>) viết bằng TypeScript.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Lớp bọc Kafka có kiểu</span><span class="lz-v">Lớp bảo vệ mỏng bạn tự viết: ánh xạ <code>TopicEventMap</code> lúc biên dịch, kiểm lược đồ lúc chạy (<code>Buffer | null</code> &rarr; union có nhãn), hàm đẩy DLT và bộ điều phối <code>SIGTERM</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Thư viện KafkaJS</span><span class="lz-v">Cài đặt thuần JavaScript giao thức Kafka: <code>Kafka</code>, <code>Producer</code> (<code>DefaultPartitioner</code>), <code>Consumer</code> (<code>eachMessage</code>/<code>eachBatch</code>, <code>events.CRASH</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Event Loop Node.js &amp; TCP</span><span class="lz-v">Một luồng JS duy nhất ghép kênh socket, mã hoá <code>Buffer</code>, Promise và timer — mọi đoạn chặn CPU hay <code>await</code> lâu không gửi nhịp tim đều làm mất kết nối phiên consumer.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Cụm Broker Kafka 4.x</span><span class="lz-v">Cụm KRaft giữ <code>labflow.bookings</code> (6 partition, <code>RF=3</code>) và <code>labflow.bookings-dlt</code> — nói chuyện trơn tru với Spring Boot qua JSON UTF-8 thuần.</span></div>
</div>

<h4>Thực tế hệ sinh thái: KafkaJS vs. <code>@confluentinc/kafka-javascript</code> vs. Spring Kafka</h4>
<p>Trước khi gõ lệnh cài gói Kafka cho một dự án Node.js ở công ty, bạn phải nhìn thẳng vào hệ sinh thái. <strong>KafkaJS</strong> (<code>kafka.js.org</code>) được dân Node.js rất chuộng vì viết thuần JavaScript (không đau đầu biên dịch C++ trong Docker) và có API Promise gọn gàng — <em>tuy nhiên</em>, bạn luôn nên kiểm tra hoạt động bảo trì gần đây của dự án trên GitHub/npm trước khi chọn cho hệ thống mới quan trọng, và nắm rõ giới hạn kiến trúc của nó (chưa có rebalance hợp tác <code>CooperativeStickyAssignor</code>, chưa có Static Group Membership <code>group.instance.id</code>, chưa có giao thức KIP-848 <code>group.protocol=consumer</code>, không có luồng nền gom lô). Khi đội Node.js cần những tính năng hiện đại đó hoặc thông lượng kiểu C++, Confluent cung cấp <strong><code>@confluentinc/kafka-javascript</code></strong> — bọc thư viện native <code>librdkafka</code> nhưng giữ <strong>API tương thích KafkaJS</strong> để việc chuyển đổi không phải đập đi viết lại toàn bộ mã nghiệp vụ.</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>KafkaJS (thuần JS)</th>
      <th><code>@confluentinc/kafka-javascript</code> (<code>librdkafka</code>)</th>
      <th>Spring Kafka (JVM <code>kafka-clients</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Mô hình luồng &amp; I/O</td>
      <td>Một event loop Node.js (socket JS)</td>
      <td>Luồng nền C/C++ native + cầu nối JS</td>
      <td>Các luồng JVM riêng (Sender, Heartbeat, Listener)</td>
    </tr>
    <tr>
      <td>Gom lô Producer</td>
      <td>Gom tay theo lời gọi (<code>messages: [...]</code> / <code>sendBatch()</code>); không có <code>linger.ms</code> nền</td>
      <td>Gom lô &amp; nén tự động ở luồng nền <code>librdkafka</code></td>
      <td><code>RecordAccumulator</code> + <code>linger.ms</code> (mặc định <code>5 ms</code> từ Kafka 4.0)</td>
    </tr>
    <tr>
      <td>Rebalance &amp; Static ID</td>
      <td>Chỉ Eager (mặc định <code>roundRobin</code>); không có <code>group.instance.id</code></td>
      <td>Hỗ trợ cooperative sticky &amp; static membership qua <code>librdkafka</code> (xem tài liệu)</td>
      <td><code>CooperativeStickyAssignor</code>, KIP-848, <code>group.instance.id</code></td>
    </tr>
    <tr>
      <td>Retry / DLT có sẵn</td>
      <td>Không — tự viết <code>try/catch</code> + hàm đẩy DLT</td>
      <td>Không — tự viết <code>try/catch</code> + hàm đẩy DLT</td>
      <td><code>DefaultErrorHandler</code>, <code>DeadLetterPublishingRecoverer</code>, <code>@RetryableTopic</code></td>
    </tr>
    <tr>
      <td>Rủi ro ảnh Docker</td>
      <td>Rất thấp (JS thuần chạy Alpine hay Debian đều ổn)</td>
      <td>Trung bình (addon native C++: coi chừng lệch musl/Alpine vs. glibc!)</td>
      <td>Thấp (JVM lo lớp OS; nhưng tốn RAM hơn)</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><strong>Liên hệ thật với <code>cuongthai.com</code>:</strong> Ngày <code>18/08/2026</code>, chỉ vì dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl đi với engine Prisma bản glibc), ảnh vẫn build xanh, đẩy xanh, tráo xanh — rồi backend khởi động lại vô tận làm API chết 502 khoảng 7 phút. Đúng cái bẫy musl-vs-glibc ấy sẽ lặp lại nếu bạn chọn gói Node.js có addon native như <code>@confluentinc/kafka-javascript</code> thay vì <code>KafkaJS</code> thuần JS: luôn chạy kiểm thử khởi động trên chính ảnh Docker đã dựng trước khi đẩy lên VPS!</div>

<h3>2. Producer &amp; Consumer KafkaJS chuyên sâu: <code>DefaultPartitioner</code>, <code>eachMessage</code> vs. <code>eachBatch</code>, <code>heartbeat()</code> và tự đẩy DLT</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Bài 2.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1</a>, bạn đã làm quen đoạn mã KafkaJS tối giản. Khi đưa KafkaJS vào chạy thật song song với dịch vụ Spring Boot của LabFlow, có năm chi tiết quyết định sống còn:</p>

<ol>
  <li><strong>Khởi tạo đơn lẻ (Singleton) + <code>Partitioners.DefaultPartitioner</code>:</strong> Khởi tạo <code>new Kafka(...)</code>, <code>kafka.producer(...)</code> và <code>kafka.consumer(...)</code> <strong>một lần duy nhất</strong> lúc ứng dụng bật — tuyệt đối không tạo producer trong từng route Express (rò rỉ socket TCP và tốn lượt hỏi metadata mỗi request). Luôn truyền <code>createPartitioner: Partitioners.DefaultPartitioner</code> để KafkaJS 2.x băm khoá tương thích <code>murmur2</code> như client Java (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>). Nếu để bộ chia cũ <code>LegacyPartitioner</code>, Spring Boot và Node.js sẽ đẩy cùng một <code>bookingId</code> vào <em>hai partition khác nhau</em>, phá vỡ thứ tự theo đơn!</li>
  <li><strong><code>acks: -1</code> và gom lô chủ động:</strong> Trong KafkaJS, <code>acks=all</code> được truyền bằng số <strong><code>acks: -1</code></strong> (<code>1</code> = chỉ leader, <code>0</code> = không chờ). Ngoài ra, tài liệu <code>kafka.js.org</code> ghi chú <code>idempotent: true</code> là tính năng thử nghiệm (đòi hỏi <code>acks: -1</code>, giới hạn <code>maxInFlightRequests</code> và số lần thử lại cao — cần đọc kỹ tài liệu trước khi bật). Vì KafkaJS không có luồng nền <code>linger.ms</code>, gọi <code>await producer.send({ topic, messages: [mộtTin] })</code> trong vòng <code>for</code> sẽ trả đủ một vòng mạng (round trip) cho từng tin; khi gửi nhiều sự kiện, hãy gom vào mảng <code>messages: [...]</code> hoặc gọi <code>producer.sendBatch({ topicMessages })</code>.</li>
  <li><strong><code>eachMessage</code> vs. <code>eachBatch</code>:</strong>
    <ul>
      <li><strong><code>eachMessage</code></strong> viết gọn và tự gọi <code>heartbeat()</code> <em>giữa</em> các tin nhắn. Nó cũng truyền sẵn hàm <code>heartbeat</code> vào tham số callback (<code>eachMessage: async ({ message, heartbeat }) =&gt; ...</code>). Nguy hiểm nằm ở chỗ: như đã phân tích ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>, KafkaJS không có timer nhịp tim chạy nền — nếu chỉ <em>một</em> tin chờ API ngoài lâu hơn <code>sessionTimeout</code> (mặc định KafkaJS là <code>30000 ms</code>; kiểm lại trên tài liệu) mà bạn không chủ động gọi <code>heartbeat()</code> trong lúc chờ, broker sẽ đá consumer khỏi nhóm, gây rebalance và chạy trùng!</li>
      <li><strong><code>eachBatch</code></strong> (nhất là khi đặt <strong><code>autoCommit: false</code></strong>) trao toàn quyền cho bạn: <code>batch.messages</code>, <code>resolveOffset(offset)</code>, <code>heartbeat()</code>, <code>isRunning()</code> và <code>isStale()</code>. <strong>Điểm cực quan trọng về commit offset:</strong> khi <code>autoCommit: false</code>, cả <code>autoCommitInterval</code> lẫn <code>autoCommitThreshold</code> đều là <code>null</code>, nên gọi <code>commitOffsetsIfNecessary()</code> không tham số sẽ <em>không làm gì cả</em> (lag tăng mãi, và với <code>fromBeginning: false</code> khởi động lại còn có thể bỏ sót tin!). Thay vào đó, sau <code>resolveOffset(message.offset)</code>, hãy tự commit offset <strong>kế tiếp</strong> bằng <code>await consumer.commitOffsets([{ topic: batch.topic, partition: batch.partition, offset: (BigInt(message.offset) + 1n).toString() }])</code> — và nhớ commit trước khi <code>break</code> hoặc thoát handler.</li>
    </ul>
  </li>
  <li><strong>Cách gọi <code>heartbeat()</code> định kỳ khi một lệnh <code>await</code> kéo dài 35 giây (dùng được ở cả <code>eachMessage</code> lẫn <code>eachBatch</code>):</strong> Gọi <code>await heartbeat()</code> <em>sau khi</em> lời gọi I/O chậm kết thúc là đã quá muộn — bạn bị đá từ giây thứ 30 rồi! Hãy bọc lời gọi chậm bằng <code>setInterval</code> và dọn sạch trong <code>finally</code>, <em>đồng thời</em> vẫn phải đặt timeout cho I/O (ví dụ <code>AbortSignal.timeout(...)</code>) để một API bên ngoài bị treo hẳn không giữ consumer đập nhịp tim mãi mãi:
<pre><code class="language-typescript"><span class="tok-comment">// Dùng giống hệt nhau trong cả eachMessage({ message, heartbeat }) lẫn eachBatch({ batch, heartbeat })</span>
const hbTimer = setInterval(() =&gt; {
  void heartbeat().catch(() =&gt; {});
}, 3000);
try {
  await callSlowIoTGateway(payload, {
    <span class="tok-comment">// Vẫn phải giới hạn timeout cho I/O — không để API treo làm consumer heartbeat vô hạn!</span>
    signal: AbortSignal.timeout(45_000),
  });
} finally {
  clearInterval(hbTimer);
}</code></pre>
  </li>
  <li><strong><code>partitionsConsumedConcurrently</code> (mặc định <code>1</code>):</strong> Mặc định, một consumer KafkaJS xử lý tuần tự từng partition được giao. Tăng <code>partitionsConsumedConcurrently: 3</code> cho phép chạy đồng thời tối đa 3 callback partition trên event loop — hữu ích khi công việc nặng I/O, <em>nhưng</em> phải chắc pool kết nối PostgreSQL chịu nổi độ đồng thời đó, và nhớ rằng muốn tận dụng nhiều nhân CPU vẫn phải chạy nhiều tiến trình/container Node.js (hoặc <code>worker_threads</code>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-5-worker-threads">Node.js 2.5</a>).</li>
  <li><strong>Không có DLT sẵn — lỗi không bắt sẽ làm kẹt cả partition:</strong> Khác với <code>@RetryableTopic</code> của Spring Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>), KafkaJS không có sẵn bộ định tuyến sang Dead-Letter Topic (khay thư không gửi được). Nếu callback ném ra <code>SyntaxError</code> chưa bắt từ <code>JSON.parse</code>, KafkaJS sẽ khởi động lại runner theo backoff và cứ đọc đi đọc lại đúng tin hỏng đó, chặn toàn bộ tin lành phía sau. Luôn bọc <code>try/catch</code> phân loại lỗi và chủ động gửi tin hỏng vĩnh viễn sang <code>labflow.bookings-dlt</code> trước khi cho offset đi tiếp!</li>
</ol>

<h4>Demo 1 (mô phỏng chạy thật bằng Node.js): Gom lô Producer và <code>eachMessage</code> vs. <code>eachBatch</code> + DLT</h4>
<p>Chạy tệp mô phỏng thuần Node.js dưới đây để nhìn tận mắt số lượt mạng khi gửi đơn lẻ vs. gom lô, cùng sự khác biệt khi gặp một tin chậm 35 giây và một tin JSON hỏng (poison pill) giữa <code>eachMessage</code> ngây thơ và <code>eachBatch</code> chuẩn:</p>

<pre><code class="language-bash">node chay/kafka-6-3-node-kafkajs/01-mo-phong-kafkajs-producer-consumer.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn chay/kafka-6-3-node-kafkajs/01-mo-phong-kafkajs-producer-consumer.mjs</span>
for (const rec of partition0) {
  <span class="tok-comment">// Vòng lặp mô phỏng đếm nhịp heartbeat mỗi 3000ms (ở mã async thật, dùng setInterval + try/finally như trên)</span>
  let elapsed = 0;
  let sinceLastHb = 0;
  while (elapsed &lt; rec.workMs) {
    const step = Math.min(HEARTBEAT_INTERVAL_MS, rec.workMs - elapsed);
    elapsed += step;
    sinceLastHb += step;
    if (sinceLastHb &gt;= HEARTBEAT_INTERVAL_MS) {
      heartbeatsSentB++;
      sinceLastHb = 0;
    }
  }
  try {
    JSON.parse(rec.raw);
    processedB++;
    committedB = rec.offset + 1; <span class="tok-comment">// resolveOffset(rec.offset) + consumer.commitOffsets([{ ..., offset: (BigInt(rec.offset) + 1n).toString() }])</span>
  } catch (err) {
    dltB.push({ topic: 'labflow.bookings-dlt', key: rec.key, originalOffset: rec.offset, reason: err.name });
    committedB = rec.offset + 1;
  }
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (darwin arm64, Node v22.23.3) — mô phỏng KafkaJS Producer &amp; Consumer.
Tham số: BATCH_SIZE=6 | SLOW_MS=35000ms | SESSION_TIMEOUT_MS=30000ms | HEARTBEAT_INTERVAL_MS=3000ms

=== PHẦN A: Producer Batching (24 sự kiện, RTT giả lập 8ms/lượt) ===
  1) await producer.send() từng tin trong vòng lặp : requests=24 | độ trễ mạng giả lập=192ms
  2) Gom mảng messages (6 tin/lô) hoặc sendBatch(): requests=4 | độ trễ mạng giả lập=32ms (giảm 6.0x lượt mạng)

=== PHẦN B1: eachMessage NGÂY THƠ (không heartbeat trong lúc chờ I/O lâu, không try/catch DLT) ===
  [OK] offset=0 key=BK-601 | committed=1
  [OK] offset=1 key=BK-602 | committed=2
  [BỊ ĐÁ KHỎI GROUP] offset=2 key=BK-603 | workMs=35000ms &gt; sessionTimeout=30000ms (không có timer heartbeat nền!) -&gt; Rebalance + trùng 1 lần
  [KẸT PARTITION] offset=3 key=BK-604 | SyntaxError: runner lặp lại 5 lần, chặn sạch offset 4..5!
  Tổng kết B1: processedOk=3 | evictions=1 | duplicates=1 | stallLoops=5 | dltEvents=0 | finalLag=3

=== PHẦN B2: eachBatch CHUẨN (autoCommit=false + gọi heartbeat() định kỳ + isStale() + try/catch -&gt; DLT) ===
  [OK] offset=0 key=BK-601 | workMs=400ms | committed=1
  [OK] offset=1 key=BK-602 | workMs=400ms | committed=2
  [OK] offset=2 key=BK-603 | workMs=35000ms | committed=3
  [-&gt; DLT] offset=3 key=BK-604 | gửi sang labflow.bookings-dlt (SyntaxError) | committed=4
  [OK] offset=4 key=BK-605 | workMs=400ms | committed=5
  [OK] offset=5 key=BK-606 | workMs=400ms | committed=6
  Tổng kết B2: processedOk=5 | evictions=0 | duplicates=0 | heartbeatsSent=11 | dltEvents=1 | finalLag=0</div>

<p>Đọc kỹ các con số (đo trên máy soạn: macOS arm64, Node v22.23.3 — số đếm mô phỏng xác định, chạy trên máy bạn cho đúng cùng số đếm):</p>
<ul>
  <li><strong>Phần A (Gom lô Producer):</strong> Gom 6 tin mỗi lần gọi giảm lượt mạng từ <code>24</code> xuống còn <code>4</code> (giảm <code>6.0x</code>, độ trễ RTT giả lập giảm từ <code>192 ms</code> xuống <code>32 ms</code>). Riêng tính tương thích hàm băm partition với Spring Boot, bản mô phỏng độc lập không cài gói KafkaJS nên không đo được <code>murmur2</code> thật — căn cứ vào <a href="https://kafka.js.org/" target="_blank" rel="noopener">tài liệu chính thức KafkaJS 2.x</a>, <code>Partitioners.DefaultPartitioner</code> tương thích <code>murmur2</code> của Java (trong khi <code>LegacyPartitioner</code> dùng hàm băm cũ của KafkaJS nên phá vỡ thứ tự khoá chéo ngôn ngữ).</li>
  <li><strong>Phần B1 vs. B2 (Consumer):</strong> Ở <code>eachMessage</code> ngây thơ, tin xử lý <code>35000 ms</code> vượt ngưỡng <code>sessionTimeout=30000 ms</code> (<code>evictions=1 | duplicates=1</code>), sau đó tin JSON hỏng ở <code>offset=3</code> khoá cứng partition suốt <code>5</code> vòng thử lại, bỏ lại <code>finalLag=3</code> (offset <code>4..5</code> nằm chết phía sau!). Ở <code>eachBatch</code> chuẩn, gọi <code>heartbeat()</code> định kỳ (<code>11</code> nhịp tim trong lúc xử lý tin chậm) giữ phiên sống nguyên (<code>evictions=0 | duplicates=0</code>), và đẩy tin JSON hỏng sang <code>labflow.bookings-dlt</code> giúp cả partition thông suốt (<code>dltEvents=1 | finalLag=0</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng KafkaJS tự gửi nhịp tim ở luồng nền như Java, gọi trần <code>commitOffsetsIfNecessary()</code> khi <code>autoCommit: false</code>, để trần <code>JSON.parse</code> không <code>try/catch</code>, hoặc trộn <code>LegacyPartitioner</code> với Spring Boot.</strong> Trong Node.js, <code>eachMessage</code> chỉ tự gửi heartbeat <em>giữa</em> các tin; một lệnh <code>fetch()</code> chậm không có <code>AbortSignal.timeout(...)</code> hay <code>setInterval</code> gọi <code>heartbeat()</code> định kỳ sẽ khiến consumer bị đá khỏi nhóm. Khi <code>autoCommit: false</code>, gọi <code>commitOffsetsIfNecessary()</code> không tham số hoàn toàn không commit — phải tự gọi <code>consumer.commitOffsets(...)</code> với offset kế tiếp <code>(BigInt(offset) + 1n).toString()</code>. Lỗi giải mã không được bắt sẽ làm kẹt partition thay vì tự sang DLT. Còn trộn <code>LegacyPartitioner</code> của Node.js với murmur2 của Spring Boot sẽ xé cùng một <code>bookingId</code> ra hai partition khác nhau, khiến <code>BOOKING_CANCELLED</code> có thể chạy trước cả <code>BOOKING_CREATED</code>!</p></div>

<h3>3. Tắt êm (Graceful Shutdown) trong Node.js: <code>SIGTERM</code>, <code>SIGINT</code>, xả việc đang chạy và <code>consumer.events.CRASH</code></h3>
<p>Hãy liên tưởng tới việc đóng cửa một quán cà phê đông khách lúc 10 giờ tối. <strong>Tắt cứng (Hard Kill)</strong> — nhận <code>SIGKILL</code> (mã thoát 137) hoặc gọi <code>process.exit(0)</code> ngay lập tức trong hàm bắt tín hiệu — giống hệt việc <strong>dập cầu dao điện</strong> khi khách đang uống dở còn thu ngân chưa kịp ghi 3 hoá đơn cuối vào sổ: sáng hôm sau mở ca, không ai biết ai đã trả tiền (offset chưa commit &rArr; xử lý trùng!), còn mấy ly mang đi đang đặt trên quầy cũng biến mất (lệnh <code>producer.send()</code> đang bay bị mất!). Ngược lại, <strong>Tắt êm (Graceful Shutdown)</strong> làm đúng 6 bước: khoá cửa đón khách mới, làm nốt đúng ly đang pha dở, ghi sổ kẹp đánh dấu dòng cuối (commit offset + gửi gói <code>LeaveGroup</code>), giao nốt túi mang đi đã nhận tiền (xả producer), tắt máy pha cà phê (đóng pool DB/Redis), và đặt sẵn chuông báo động dự phòng để nếu cửa bị kẹt thì vẫn thoát có kiểm soát trước giờ cắt điện.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bắt <code>SIGTERM</code> / <code>SIGINT</code> đúng một lần</span><span class="lz-d">Chắn bằng cờ <code>isShuttingDown</code> (hoặc giữ một Promise tắt duy nhất) để nếu lúc deploy tín hiệu bắn đúp hai lần, quy trình dọn dẹp không chạy chồng lên nhau.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đặt chốt thời hạn cưỡng bức</span><span class="lz-d">Bật <code>setTimeout(...).unref()</code> ngắn hơn rõ rệt cửa sổ chờ của Docker (<code>stop_grace_period</code> mặc định 10 giây) hay Kubernetes (<code>terminationGracePeriodSeconds</code> mặc định 30 giây), thoát mã <code>1</code> nếu dọn dẹp bị treo.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Khoá cửa vào &amp; thoát lô sớm</span><span class="lz-d">Đóng HTTP server (<code>server.close()</code>) và gọi <code>consumer.disconnect()</code>. Trong <code>eachBatch</code>, bắt buộc kiểm <code>if (!isRunning() || isStale()) break;</code> để chỉ làm nốt tin đang dở — không cố nhai hết 500 tin còn nằm trong lô!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tự commit &amp; gửi <code>LeaveGroup</code></span><span class="lz-d"><code>await consumer.disconnect()</code> đợi handler đang chạy trả về rồi gửi gói <code>LeaveGroup</code> tường minh để broker chia lại partition ngay lập tức thay vì chờ hết 30 giây <code>sessionTimeout</code>. Khi <code>autoCommit: false</code>, <code>disconnect()</code> <em>không</em> tự commit giúp bạn — mã trong handler phải tự commit offset kế tiếp (<code>offset + 1</code>) trước khi <code>break</code> hoặc thoát!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Xả &amp; ngắt Producer</span><span class="lz-d">Chờ các Promise <code>inFlightSends</code> đang bay hoàn tất (không làm rơi sự kiện Express vừa nhận), rồi mới gọi <code>await producer.disconnect()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Đóng DB/Redis &amp; thoát gọn</span><span class="lz-d">Đóng pool PostgreSQL/Prisma và Redis <em>sau cùng</em> (vì tin đang dở ở Bước 3–5 vẫn cần ghi DB!), xoá timer dự phòng rồi thoát mã <code>0</code>.</span></div>
</div>

<p><strong>Đừng bỏ quên lỗi "xác sống im lặng" — <code>consumer.events.CRASH</code>:</strong> Chuyện gì xảy ra nếu KafkaJS gặp lỗi không thể tự hồi phục (ví dụ sai thông tin SASL hoặc hết lượt thử lại của runner) trong khi máy chủ Express HTTP cùng tiến trình vẫn đang chạy? Mặc định, runner của consumer dừng đọc hẳn nhưng tiến trình Node.js <em>vẫn sống nhăn</em>! Container nhìn ngoài vẫn báo "Up", còn consumer lag thì phình lên vô hạn. Luôn lắng nghe <code>consumer.on(consumer.events.CRASH, ({ payload }) =&gt; ...)</code>: khi thấy <code>!payload.restart</code>, hãy ghi log lỗi nghiêm trọng và gọi quy trình tắt êm với mã thoát <code>1</code> để Docker/Kubernetes tự khởi động lại container (cơ chế probe và tự khởi động lại của Kubernetes sẽ học kỹ ở <a href="/courses/kubernetes">Kubernetes</a>).</p>

<h4>Demo 2 (mô phỏng chạy thật bằng Node.js): Tắt cứng vs. Tắt ngây thơ vs. Tắt êm chuẩn &amp; sự kiện <code>CRASH</code></h4>
<p>Chạy tệp mô phỏng tình huống <code>SIGTERM</code> ập tới ngay lúc worker LabFlow đang xử lý tin thứ 3 (<code>offset=2</code>) trong một lô 10 tin (<code>1500 ms/tin</code>), cùng 3 lệnh <code>producer.send()</code> đang bay và cửa sổ chờ 10 giây của Docker:</p>

<pre><code class="language-bash">node chay/kafka-6-3-node-kafkajs/02-mo-phong-tat-em-sigterm.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích đoạn chay/kafka-6-3-node-kafkajs/02-mo-phong-tat-em-sigterm.mjs</span>
let isShuttingDown = false;
function onSignal() {
  if (isShuttingDown) {
    doubleSignalIgnored++;
    return;
  }
  isShuttingDown = true;
  shutdownCalls++;
}
<span class="tok-comment">// Chỉ hoàn tất ĐÚNG tin đang chạy (offset 2), tự commit offset kế tiếp=3 trước khi break theo !isRunning(),</span>
<span class="tok-comment">// rồi consumer.disconnect() đợi handler thoát &amp; gửi LeaveGroup, xả 3 tin producer đang bay, đóng DB sau cùng.</span>
const totalMs = finishCurrentMsgMs + consumerDisconnectMs + producerDrainMs + dbCloseMs;</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (darwin arm64, Node v22.23.3) — mô phỏng Tắt êm (Graceful Shutdown) Node.js + KafkaJS.
Tham số: GRACE_PERIOD_MS=10000ms | MSG_MS=1500ms | SHUTDOWN_TIMEOUT_MS=8000ms | BATCH_LEN=10 | SIGTERM_AT_INDEX=2

=== KỊCH BẢN A: Tắt cứng (SIGKILL / gọi process.exit(0) ngay khi nhận SIGTERM) ===
  thời gian tắt=0ms | committedOffset=0/10 | trùng khi bật lại=3 | mất tin producer=3
  LeaveGroup=false | nhóm bị khựng chờ timeout=30000ms | bị Docker SIGKILL=true | exitCode=137

=== KỊCH BẢN B: Tắt ngây thơ (quên kiểm isRunning() trong eachBatch — cần 12400ms &gt; Docker grace 10000ms) ===
  thời gian tắt=10000ms | committedOffset=0/10 | trùng khi bật lại=8 | mất tin producer=3
  LeaveGroup=false | nhóm bị khựng chờ timeout=30000ms | bị Docker SIGKILL=true | exitCode=137

=== KỊCH BẢN C: Tắt êm CHUẨN (cờ chống trùng + isRunning() break + commit + LeaveGroup + xả producer + đóng DB) ===
  lần chạy cleanup=1 | tín hiệu SIGTERM trùng bị bỏ qua=1
  thời gian tắt=2100ms | committedOffset=3/10 | trùng khi bật lại=0 | mất tin producer=0
  LeaveGroup=true | nhóm bị khựng chờ timeout=0ms | bị Docker SIGKILL=false | exitCode=0

=== KỊCH BẢN D: Chốt thời hạn cưỡng bức khi DB treo &amp; Bắt sự kiện consumer.events.CRASH ===
  DB đóng treo=20000ms | chốt SHUTDOWN_TIMEOUT_MS=8000ms kích hoạt=true | thoát lúc=8000ms (trước Docker SIGKILL=true) | exitCode=1
  Sự kiện CRASH (restart=false): Gọi gracefulShutdown(exitCode=1) để Docker/K8s khởi động lại pod</div>

<p>Hãy soi kỹ Kịch bản B và C (đo trên máy soạn: macOS arm64, Node v22.23.3): Kịch bản B <em>có</em> bắt <code>SIGTERM</code> và <em>có</em> gọi <code>consumer.disconnect()</code> — nhưng chỉ vì vòng lặp <code>eachBatch</code> quên dòng <code>if (!isRunning()) break;</code>, nó cố nhai nốt cả 8 tin còn lại (<code>12400 ms &gt; 10000 ms</code> cửa sổ chờ của Docker) nên vẫn bị Docker bắn <code>SIGKILL</code> (<code>exitCode=137</code>), để lại <strong>8 bản ghi trùng</strong>, <strong>3 tin producer mất trắng</strong> và <strong>nhóm đứng khựng 30 giây</strong>! Kịch bản C thoát vòng lặp ngay sau khi xong offset 2, tắt gọn trong <strong><code>2100 ms</code></strong> với <code>0</code> trùng, <code>0</code> mất tin, <code>LeaveGroup=true</code> và chặn luôn tín hiệu <code>SIGTERM</code> lặp.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi <code>process.exit(0)</code> đồng bộ ngay trong <code>SIGTERM</code>, đóng PostgreSQL trước khi ngắt Kafka, hoặc quên <code>if (!isRunning()) break</code> trong <code>eachBatch</code>.</strong> Gọi <code>process.exit(0)</code> mà không <code>await consumer.disconnect()</code> sẽ cắt ngang socket TCP giữa lúc đang commit (hậu quả y hệt <code>SIGKILL</code>). Đóng Prisma/PostgreSQL <em>trước</em> khi <code>consumer.disconnect()</code> xong sẽ làm tin đang chạy dở nổ lỗi "Pool is closed". Và nhớ thêm: dù tắt êm chuẩn đến đâu cũng không đỡ được mất điện đột ngột hay OOM killer bắn <code>SIGKILL</code> (mã 137) — nên logic ghi DB của consumer <em>vẫn bắt buộc</em> phải idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>)!</p></div>

<h3>4. TypeScript với KafkaJS: bắc cầu an toàn qua ranh giới kiểu biên dịch và mảng <code>Buffer</code> lúc chạy</h3>
<p>Viết <code>JSON.parse(message.value!.toString()) as BookingEvent</code> giống hệt việc <strong>dán tờ giấy "Đồ thuỷ tinh — 500g" lên một thùng các-tông dán kín mà không hề mở ra xem bên trong</strong>. Trình biên dịch TypeScript tin lời bạn tuyệt đối và gợi ý code rất mượt — rồi xoá sạch toàn bộ chú thích kiểu trước khi Node.js chạy dòng đầu tiên! Trên đường dây thật, KafkaJS trả về <code>Buffer | null</code> (<a href="/courses/nodejs/learn?lessonSlug=nodejs-3-2-buffer">Node.js 3.2</a>). Nếu một compacted topic gửi bản ghi xoá <code>null</code> (tombstone, <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>), hay một đội khác đẩy sự kiện thiếu <code>roomCode</code> hoặc biến <code>amountVnd</code> thành chuỗi <code>"50000"</code>, hai toán tử <code>!</code> và <code>as</code> sẽ biến sự an toàn của TypeScript thành ảo giác.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ánh xạ <code>TopicEventMap</code> lúc biên dịch (Phía Producer)</div><div class="lz-nsub">Gắn chặt tên topic (<code>'labflow.bookings'</code>) với đúng kiểu union của nó để hàm <code>publish&lt;T&gt;(topic, key, payload)</code> bắt ngay lỗi gõ sai tên topic hoặc sai trường ngay lúc viết code.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cửa chặn <code>Buffer | null</code> &amp; <code>IHeaders</code> (Cửa vào Consumer)</div><div class="lz-nsub">Kiểm tra <code>value === null</code> cho tombstone tường minh (tuyệt đối không dùng <code>!</code>), và giải mã header KafkaJS (có thể là <code>Buffer | string | Array | undefined</code>) bằng hàm trợ giúp <code>readHeader()</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bộ kiểm lược đồ lúc chạy (<code>unknown</code> &rarr; <code>ParseResult&lt;T&gt;</code>)</div><div class="lz-nsub">Giải mã JSON ra <code>unknown</code>, chặn khoá độc hại (<code>__proto__</code>) và kiểm từng kiểu thật lúc chạy bằng Zod hoặc type guard thuần, trả về union có nhãn <code>{ ok: true } | { ok: false, reason }</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rẽ nhánh <code>switch</code> đầy đủ với <code>never</code> + DLT có kiểu</div><div class="lz-nsub">Rẽ nhánh theo <code>event.eventType</code> kèm <code>assertNever(event)</code> (<a href="/courses/typescript/learn?lessonSlug=typescript-5-4-exhaustiveness">TypeScript 5.4</a>) để hễ thêm loại sự kiện mới, trình biên dịch sẽ báo đỏ mọi consumer quên xử lý; còn <code>ok: false</code> đi thẳng sang DLT.</div></div></div>
</div>

<h4>Demo 3 (tệp TypeScript <code>.ts</code> chạy thẳng trên Node 22+): Ép kiểu mù <code>as</code> vs. Biên giới TypeScript kiểm kiểu lúc chạy</h4>
<p>Node 22+ chạy thẳng tệp TypeScript dùng cú pháp xoá được bằng lệnh <code>node</code> (các bản Node 22 cũ hơn truyền thêm cờ <code>--experimental-strip-types</code>) — lưu ý <code>node</code> chỉ xoá chú thích kiểu chứ <em>không</em> kiểm kiểu (muốn kiểm kiểu lúc biên dịch phải xem trong editor hoặc chạy <code>tsc --noEmit</code>). Hãy chạy tệp <code>.ts</code> thật này với 7 tin Kafka mô phỏng dữ liệu đời thật — sự kiện hợp lệ từ Spring &amp; Node, bản ghi <code>null</code> tombstone, JSON vỡ cú pháp, JSON thiếu <code>roomCode</code>, nhầm kiểu <code>"amountVnd": "50000"</code> dạng chuỗi, và gói tin cài khoá <code>__proto__</code>:</p>

<pre><code class="language-bash">node chay/kafka-6-3-node-kafkajs/03-mo-phong-typescript-kafka-boundary.ts</code></pre>

<pre><code class="language-typescript"><span class="tok-comment">// Trích đoạn chay/kafka-6-3-node-kafkajs/03-mo-phong-typescript-kafka-boundary.ts</span>
type ParseResult&lt;T&gt; =
  | { readonly ok: true; readonly kind: 'event'; readonly data: T }
  | { readonly ok: true; readonly kind: 'tombstone' }
  | { readonly ok: false; readonly reason: string; readonly rawPreview: string };

function readHeader(headers: RawHeaders | undefined, name: string): string | undefined {
  const raw = headers?.[name];
  if (raw === undefined) return undefined;
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (first === undefined) return undefined;
  return Buffer.isBuffer(first) ? first.toString('utf8') : first;
}

function assertNever(x: never): never {
  throw new Error(&#96;Chưa xử lý nhánh sự kiện: &#36;{JSON.stringify(x)}&#96;);
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (darwin arm64, Node v22.23.3, chạy thẳng tệp .ts) — biên giới kiểu TypeScript &lt;-&gt; Buffer KafkaJS.
Tham số: ALLOW_TOMBSTONE=true | EXTRA_FEE_VND=10000

=== ĐƯỜNG 1 (BẪY): JSON.parse(msg.value!.toString()) as BookingEvent ===
  [OK] offset=0 | booking=BK-801 | room=LAB-302 | total=60000
  [OK] offset=1 | booking=BK-802 | cancelled=LAB_MAINTENANCE
  [CRASH!] offset=2 | TypeError: Cannot read properties of null (reading 'toString')
  [CRASH!] offset=3 | SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)
  [HỎNG DỮ LIỆU DB!] offset=4 | roomCode=undefined | amount+fee=35000 (kiểu=number)
  [HỎNG DỮ LIỆU DB!] offset=5 | roomCode=LAB-101 | amount+fee="5000010000" (kiểu=string)
  [OK] offset=6 | booking=BK-807 | room=LAB-102 | total=50000
  Tổng kết Đường 1: valid=3 | crashes=2 | dbCorruptions=2 | routedToDlt=0

=== ĐƯỜNG 2 (CHUẨN): parseBookingEvent(Buffer | null) + Discriminated Union + readHeader + DLT ===
  [OK] offset=0 | corr=req-spring-901 | CREATED BK-801 room=LAB-302 total=60000 VND
  [OK] offset=1 | corr=req-node-902 | CANCELLED BK-802 reason=LAB_MAINTENANCE
  [TOMBSTONE] offset=2 | key=BK-803 -&gt; bỏ qua an toàn
  [-&gt; DLT] offset=3 | corr=none | reason=INVALID_JSON: Expected property name or '}' in JSON at position 1 (line 1 column 2)
  [-&gt; DLT] offset=4 | corr=none | reason=MISSING_ROOM_CODE
  [-&gt; DLT] offset=5 | corr=none | reason=INVALID_AMOUNT_VND_TYPE
  [-&gt; DLT] offset=6 | corr=none | reason=FORBIDDEN_PROTO_KEY
  Tổng kết Đường 2: valid=2 | tombstonesHandled=1 | routedToDlt=4 | crashes=0 | dbCorruptions=0 | totalRevenueVnd=60000</div>

<p>Hãy nhìn <code>offset=4</code>, <code>offset=5</code> và <code>offset=6</code> ở Đường 1 (đo trên máy soạn: macOS arm64, Node v22.23.3): cú ép kiểu mù <code>as BookingEvent</code> thậm chí <strong>không ném lỗi</strong> ở cả ba tin sai này — nó lặng lẽ ghi <code>roomCode=undefined</code>, cộng <code>"50000" + 10000 = "5000010000"</code> (biến <code>60.000</code> đồng thành chuỗi hơn 5 tỷ đồng!), và cho gói tin gài <code>__proto__</code> lọt qua như <code>[OK]</code>! Trong khi đó, Đường 2 có <strong>0 crash</strong>, <strong>0 bản ghi làm hỏng DB</strong>, giải mã mượt cả header dạng <code>Buffer</code> lẫn mảng <code>Buffer[]</code> qua <code>readHeader</code>, bỏ qua tombstone an toàn, và cách ly đủ 4 tin lỗi sang DLT kèm mã lý do rõ ràng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Viết <code>JSON.parse(message.value!.toString()) as BookingEvent</code> trong consumer KafkaJS bằng TypeScript.</strong> Một dòng code duy nhất ấy mắc liền hai lỗi production: toán tử khẳng định không null <code>!</code> nổ <code>TypeError</code> chưa bắt ngay khi gặp bản ghi tombstone <code>null</code>, còn phép ép kiểu <code>as</code> tắt luôn khiên bảo vệ của TypeScript ngay tại ranh giới mạng nơi byte lạ đi vào hệ thống. Luôn coi <code>message.value</code> là <code>Buffer | null</code>, giải mã ra <code>unknown</code>, kiểm tra kiểu thật lúc chạy (bằng Zod hoặc type guard tường minh), và đẩy bản ghi không hợp lệ sang DLT.</p></div>

<h3>5. Mã TypeScript + KafkaJS hoàn chỉnh cho LabFlow (Producer, Consumer, DLT &amp; Tắt êm)</h3>
<p>Giờ ta ghép hoàn chỉnh dịch vụ Node.js + TypeScript cho LabFlow để chạy song song trơn tru với dịch vụ thông báo Spring Boot ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a> trên cùng một topic <code>labflow.bookings</code> (JSON UTF-8 thuần, bộ chia <code>DefaultPartitioner</code> tương thích murmur2, cùng bộ header chẩn đoán <code>kafka_dlt-*</code>). <em>(Các đoạn mã thật dưới đây không chạy trong bài — cần broker Kafka 4.4.0 dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> và <code>npm install kafkajs</code> trên máy bạn; hành vi tương đương của Producer, Consumer, Tắt êm và biên giới TypeScript đã chạy thật ở Demo 1–3 phía trên.)</em></p>

<h4>Tệp 1 — <code>src/kafka/contracts.ts</code> (Bản đồ Topic có kiểu, Discriminated Union &amp; Bộ kiểm lúc chạy)</h4>
<pre><code class="language-typescript"><span class="tok-comment">// Không chạy trong bài — cần gói kafkajs + broker Kafka cục bộ (Bài 0.2)</span>
import type { IHeaders } from 'kafkajs';

export type BookingCreatedEvent = {
  readonly eventType: 'BOOKING_CREATED';
  readonly schemaVersion: 1;
  readonly bookingId: string;
  readonly roomCode: string;
  readonly amountVnd: number;
  readonly occurredAt: string;
};

export type BookingCancelledEvent = {
  readonly eventType: 'BOOKING_CANCELLED';
  readonly schemaVersion: 1;
  readonly bookingId: string;
  readonly reason: string;
  readonly occurredAt: string;
};

export type BookingEvent = BookingCreatedEvent | BookingCancelledEvent;

export interface TopicEventMap {
  readonly 'labflow.bookings': BookingEvent;
}

export type TopicName = keyof TopicEventMap;

export type ParseResult&lt;T&gt; =
  | { readonly ok: true; readonly kind: 'event'; readonly data: T }
  | { readonly ok: true; readonly kind: 'tombstone' }
  | { readonly ok: false; readonly reason: string };

export function readHeader(headers: IHeaders | undefined, name: string): string | undefined {
  const raw = headers?.[name];
  if (raw === undefined) return undefined;
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (first === undefined) return undefined;
  return Buffer.isBuffer(first) ? first.toString('utf8') : first;
}

export function assertNever(x: never): never {
  throw new Error(&#96;Chưa xử lý nhánh sự kiện: &#36;{JSON.stringify(x)}&#96;);
}

export function parseBookingEvent(value: Buffer | null): ParseResult&lt;BookingEvent&gt; {
  if (value === null) return { ok: true, kind: 'tombstone' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(value.toString('utf8'));
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'INVALID_JSON' };
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { ok: false, reason: 'NOT_AN_OBJECT' };
  }
  const o = parsed as Record&lt;string, unknown&gt;;
  if (Object.prototype.hasOwnProperty.call(o, '__proto__') || Object.prototype.hasOwnProperty.call(o, 'constructor')) {
    return { ok: false, reason: 'FORBIDDEN_PROTO_KEY' };
  }
  if (o.schemaVersion !== 1 || typeof o.bookingId !== 'string' || typeof o.occurredAt !== 'string') {
    return { ok: false, reason: 'INVALID_ENVELOPE' };
  }
  if (o.eventType === 'BOOKING_CREATED') {
    if (typeof o.roomCode !== 'string' || typeof o.amountVnd !== 'number' || !Number.isFinite(o.amountVnd)) {
      return { ok: false, reason: 'INVALID_BOOKING_CREATED_FIELDS' };
    }
    return {
      ok: true,
      kind: 'event',
      data: {
        eventType: 'BOOKING_CREATED',
        schemaVersion: 1,
        bookingId: o.bookingId,
        roomCode: o.roomCode,
        amountVnd: o.amountVnd,
        occurredAt: o.occurredAt,
      },
    };
  }
  if (o.eventType === 'BOOKING_CANCELLED') {
    if (typeof o.reason !== 'string') return { ok: false, reason: 'INVALID_BOOKING_CANCELLED_FIELDS' };
    return {
      ok: true,
      kind: 'event',
      data: {
        eventType: 'BOOKING_CANCELLED',
        schemaVersion: 1,
        bookingId: o.bookingId,
        reason: o.reason,
        occurredAt: o.occurredAt,
      },
    };
  }
  return { ok: false, reason: &#96;UNKNOWN_EVENT_TYPE:&#36;{String(o.eventType)}&#96; };
}</code></pre>

<h4>Tệp 2 — <code>src/kafka/producer.ts</code> (Producer Singleton có kiểu, theo dõi <code>inFlight</code> để xả &amp; hàm đẩy DLT)</h4>
<pre><code class="language-typescript"><span class="tok-comment">// Không chạy trong bài — cần gói kafkajs + broker Kafka cục bộ (Bài 0.2)</span>
import { Kafka, Partitioners, logLevel, type Producer, type IHeaders } from 'kafkajs';
import type { TopicEventMap, TopicName } from './contracts.ts';

export function createKafkaClient(clientId: string): Kafka {
  const brokers = (process.env.KAFKA_BROKERS ?? '127.0.0.1:9092').split(',');
  return new Kafka({
    clientId,
    brokers,
    logLevel: logLevel.WARN,
    connectionTimeout: 5000,
    requestTimeout: 15000,
  });
}

export class LabFlowKafkaProducer {
  private readonly producer: Producer;
  private readonly inFlight = new Set&lt;Promise&lt;unknown&gt;&gt;();
  private closing = false;

  constructor(kafka: Kafka) {
    this.producer = kafka.producer({
      <span class="tok-comment">// DefaultPartitioner của KafkaJS 2.x khớp hàm băm murmur2 của Java!</span>
      createPartitioner: Partitioners.DefaultPartitioner,
      allowAutoTopicCreation: false,
      retry: { initialRetryTime: 300, retries: 5 },
    });
  }

  async connect(): Promise&lt;void&gt; {
    await this.producer.connect();
  }

  async publish&lt;T extends TopicName&gt;(
    topic: T,
    key: string,
    payload: TopicEventMap[T],
    headers: IHeaders = {},
  ): Promise&lt;void&gt; {
    if (this.closing) throw new Error('Producer đang trong quá trình tắt êm');
    const op = this.producer.send({
      topic,
      acks: -1, <span class="tok-comment">// acks=all</span>
      timeout: 10000,
      messages: [
        {
          key,
          value: JSON.stringify(payload),
          headers: { 'content-type': 'application/json', ...headers },
        },
      ],
    });
    this.inFlight.add(op);
    try {
      await op;
    } finally {
      this.inFlight.delete(op);
    }
  }

  async publishToDlt(params: {
    dltTopic: string;
    originalTopic: string;
    originalPartition: number;
    originalOffset: string;
    key: Buffer | null;
    rawValue: Buffer | null;
    reason: string;
    correlationId?: string;
  }): Promise&lt;void&gt; {
    <span class="tok-comment">// DeadLetterPublishingRecoverer của Spring Kafka ghi original-partition là int 4 byte</span>
    <span class="tok-comment">// big-endian và original-offset là long 8 byte big-endian (không phải chuỗi UTF-8!)</span>
    const partitionBuf = Buffer.alloc(4);
    partitionBuf.writeInt32BE(params.originalPartition, 0);
    const offsetBuf = Buffer.alloc(8);
    offsetBuf.writeBigInt64BE(BigInt(params.originalOffset), 0);

    await this.producer.send({
      topic: params.dltTopic,
      acks: -1,
      messages: [
        {
          key: params.key ?? 'unknown-key',
          value: params.rawValue,
          headers: {
            'kafka_dlt-original-topic': params.originalTopic,
            'kafka_dlt-original-partition': partitionBuf,
            'kafka_dlt-original-offset': offsetBuf,
            'kafka_dlt-exception-message': params.reason.slice(0, 300),
            ...(params.correlationId ? { 'x-correlation-id': params.correlationId } : {}),
          },
        },
      ],
    });
  }

  async shutdown(): Promise&lt;void&gt; {
    this.closing = true;
    await Promise.allSettled([...this.inFlight]);
    await this.producer.disconnect();
  }
}</code></pre>

<h4>Tệp 3 — <code>src/kafka/iot-worker.ts</code> (Consumer <code>eachBatch</code>, <code>heartbeat()</code>, bắt <code>CRASH</code> &amp; Tắt êm chống trùng <code>SIGTERM</code>)</h4>
<pre><code class="language-typescript"><span class="tok-comment">// Không chạy trong bài — cần gói kafkajs + broker Kafka cục bộ (Bài 0.2)</span>
import { assertNever, parseBookingEvent, readHeader } from './contracts.ts';
import { createKafkaClient, LabFlowKafkaProducer } from './producer.ts';

const kafka = createKafkaClient('labflow-iot-worker');
const producer = new LabFlowKafkaProducer(kafka);
const consumer = kafka.consumer({
  groupId: 'labflow-iot-worker-group', <span class="tok-comment">// Độc lập hoàn toàn với labflow-notification-group của Spring</span>
  sessionTimeout: 30000,
  heartbeatInterval: 3000,
  allowAutoTopicCreation: false,
});

let shutdownPromise: Promise&lt;void&gt; | null = null;

async function gracefulShutdown(signal: string, exitCode: number): Promise&lt;void&gt; {
  if (shutdownPromise) return shutdownPromise; <span class="tok-comment">// Chặn chạy chồng khi SIGTERM bắn 2 lần</span>
  shutdownPromise = (async () =&gt; {
    console.warn(&#96;[shutdown] Nhận &#36;{signal}, đang tắt êm worker KafkaJS...&#96;);
    const forceTimer = setTimeout(() =&gt; {
      console.error('[shutdown] Quá thời hạn 8000ms — buộc thoát cưỡng bức');
      process.exit(1);
    }, 8000);
    forceTimer.unref();

    try {
      await consumer.disconnect(); <span class="tok-comment">// Ngừng kéo tin mới, đợi handler đang chạy thoát (tự commit trước khi break), rồi gửi LeaveGroup</span>
      await producer.shutdown();   <span class="tok-comment">// Xả các lệnh gửi DLT/sự kiện đang bay rồi mới ngắt kết nối</span>
      <span class="tok-comment">// await dbPool.end();       // Đóng pool PostgreSQL/Redis SAU CÙNG</span>
    } catch (err) {
      console.error('[shutdown] Lỗi khi dọn dẹp:', err);
      exitCode = 1;
    } finally {
      clearTimeout(forceTimer);
      process.exit(exitCode);
    }
  })();
  return shutdownPromise;
}

consumer.on(consumer.events.CRASH, ({ payload }) =&gt; {
  console.error('[kafka] Sự kiện CRASH từ consumer:', payload.error);
  if (!payload.restart) {
    void gracefulShutdown('CONSUMER_CRASH', 1);
  }
});

async function withHeartbeat&lt;T&gt;(
  heartbeat: () =&gt; Promise&lt;void&gt;,
  work: () =&gt; Promise&lt;T&gt;,
  intervalMs = 3000,
): Promise&lt;T&gt; {
  const timer = setInterval(() =&gt; {
    void heartbeat().catch(() =&gt; {});
  }, intervalMs);
  try {
    return await work();
  } finally {
    clearInterval(timer);
  }
}

async function main(): Promise&lt;void&gt; {
  await producer.connect();
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.bookings', fromBeginning: false });

  await consumer.run({
    autoCommit: false,
    eachBatchAutoResolve: false,
    eachBatch: async ({ batch, resolveOffset, heartbeat, isRunning, isStale }) =&gt; {
      for (const message of batch.messages) {
        if (!isRunning() || isStale()) break; <span class="tok-comment">// Chốt then chốt giúp tắt êm nhanh &amp; tránh làm lại khi rebalance</span>

        const corrId = readHeader(message.headers, 'x-correlation-id');
        const parsed = parseBookingEvent(message.value);

        if (!parsed.ok) {
          await producer.publishToDlt({
            dltTopic: 'labflow.bookings-dlt',
            originalTopic: batch.topic,
            originalPartition: batch.partition,
            originalOffset: message.offset,
            key: message.key,
            rawValue: message.value,
            reason: parsed.reason,
            correlationId: corrId,
          });
        } else if (parsed.kind === 'event') {
          const ev = parsed.data;
          switch (ev.eventType) {
            case 'BOOKING_CREATED':
              <span class="tok-comment">// Duy trì heartbeat trong lúc gọi I/O IoT chậm, vẫn kèm AbortSignal.timeout(...)!</span>
              await withHeartbeat(heartbeat, async () =&gt; {
                <span class="tok-comment">// Mở lịch khoá cửa IoT theo kiểu idempotent (Bài 4.2), vd: fetch(..., { signal: AbortSignal.timeout(15_000) })</span>
                console.log(&#96;[iot] Cấp quyền mở phòng &#36;{ev.roomCode} cho &#36;{ev.bookingId} (corr=&#36;{corrId ?? 'none'})&#96;);
              });
              break;
            case 'BOOKING_CANCELLED':
              console.log(&#96;[iot] Thu hồi quyền phòng cho &#36;{ev.bookingId} (lý do=&#36;{ev.reason})&#96;);
              break;
            default:
              assertNever(ev);
          }
        }

        resolveOffset(message.offset);
        <span class="tok-comment">// Với autoCommit: false, gọi commitOffsetsIfNecessary() không tham số sẽ không commit (interval &amp; threshold là null).</span>
        <span class="tok-comment">// Phải tự commit offset KẾ TIẾP trước khi đi tiếp hoặc break khi tắt êm!</span>
        await consumer.commitOffsets([
          {
            topic: batch.topic,
            partition: batch.partition,
            offset: (BigInt(message.offset) + 1n).toString(),
          },
        ]);
        await heartbeat();
      }
    },
  });
}

process.on('SIGTERM', () =&gt; { void gracefulShutdown('SIGTERM', 0); });
process.on('SIGINT', () =&gt; { void gracefulShutdown('SIGINT', 0); });
void main();</code></pre>

<div class="callout ok"><p><strong>Hợp đồng đa ngôn ngữ hoàn chỉnh:</strong> Nhìn cách dịch vụ Spring Boot (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>–<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">6.2</a>) và worker Node.js TypeScript này phối hợp trên cùng topic <code>labflow.bookings</code>: (1) cả hai nói chung JSON UTF-8 thuần, không khoá chặt vào header <code>__TypeId__</code> của Java, (2) cả hai băm <code>bookingId</code> theo chuẩn tương thích murmur2 để giữ đúng thứ tự trong partition, (3) mỗi bên chạy một consumer group riêng (<code>labflow-notification-group</code> vs. <code>labflow-iot-worker-group</code>) để nhận đủ 100% sự kiện độc lập, và (4) cả hai cùng dán bộ header <code>kafka_dlt-*</code> khớp cả tên lẫn cách mã hoá nhị phân của Spring (<code>original-partition</code> dạng int 4 byte <code>Int32BE</code> và <code>original-offset</code> dạng long 8 byte <code>BigInt64BE</code>; nếu Node ghi chuỗi UTF-8 thì consumer DLT viết theo kiểu Spring sẽ giải mã sai!).</p></div>

<h3>6. "Nếu… thì sao", bằng chứng thực tế có nguồn, bài học từ <code>cuongthai.com</code> và góc kẻ xấu</h3>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nếu #1</span><span class="lz-t">Bạn đổi từ KafkaJS sang <code>@confluentinc/kafka-javascript</code> trên ảnh Docker Alpine?</span><span class="lz-d">Vì <code>librdkafka</code> là thư viện C/C++ native, hãy kiểm xem có bản nhị phân dựng sẵn cho musl đúng phiên bản Node + kiến trúc máy hay không (hoặc chuyển sang nền Debian slim) và luôn kiểm thử chạy ảnh trước khi đẩy để tránh vòng lặp chết kiểu Alpine/glibc.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu #2</span><span class="lz-t">Một sự kiện JSON nặng 5 MB làm kẹt <code>JSON.parse</code> hoặc regex trên event loop?</span><span class="lz-d">Tác vụ CPU đồng bộ làm đơ duy nhất một event loop, chặn đồng thời cả <code>heartbeat()</code> lẫn endpoint kiểm tra sống HTTP. Hãy siết <code>max.message.bytes</code> trên broker, tránh regex phức tạp và đẩy việc nặng CPU sang <code>worker_threads</code> (<a href="/courses/nodejs/learn?lessonSlug=nodejs-2-5-worker-threads">Node.js 2.5</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Nếu #3</span><span class="lz-t"><code>SIGTERM</code> bắn 2 lần hoặc <code>consumer.disconnect()</code> treo do mất kết nối broker?</span><span class="lz-d">Biến <code>shutdownPromise</code> bỏ qua tín hiệu thứ hai, còn bộ hẹn giờ <code>8000 ms</code> gọi <code>unref()</code> sẽ buộc thoát mã <code>1</code> trước khi Docker bắn <code>SIGKILL</code> ở giây thứ 10 — vẫn giữ nguyên log chẩn đoán.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu #4</span><span class="lz-t">Một producer gửi bản ghi xoá <code>null</code> (tombstone) trên compacted topic như <code>labflow.equipment.state</code>?</span><span class="lz-d">Vì <code>parseBookingEvent(value: Buffer | null)</code> kiểm tra <code>value === null</code> ngay dòng đầu, worker xử lý xoá/bỏ qua êm ru thay vì văng <code>TypeError</code> mãi mãi ở <code>value.toString()</code>.</span></div>
</div>

<h4>Bằng chứng kỹ thuật thực tế (nguồn chính thống)</h4>
<ul>
  <li><strong>Cloudflare (24/01/2023) — <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>:</strong> Cloudflare chia sẻ bài học vận hành consumer Kafka trên Kubernetes: kiểu kiểm tra sống (liveness) cũ chỉ kiểm xem còn kết nối broker hay không, nên consumer bị kẹt vẫn báo "khoẻ". Ở Node.js, một consumer KafkaJS dừng ngầm sau sự kiện <code>CRASH</code> (trong khi Express <code>/health</code> vẫn trả <code>200 OK</code>) tạo ra đúng trạng thái "xác sống" đó. Hãy nối <code>consumer.events.CRASH</code> để thoát mã khác 0 <em>và</em> giám sát tiến độ offset đã commit / consumer lag (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
  <li><strong>Cloudflare (19/07/2022) — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>:</strong> Vận hành 14 cụm Kafka (~330 node, trên production từ 2014), Cloudflare bọc thư viện client gốc trong một lớp client chuẩn nội bộ và quy định chặt MỘT lược đồ cho mỗi topic trên cụm Messagebus. Đó chính là lý do ta gom mọi quy tắc vào <code>LabFlowKafkaProducer</code> + <code>TopicEventMap</code> + bộ kiểm lúc chạy thay vì rải lệnh <code>kafkajs</code> trần khắp mọi route Express.</li>
  <li><strong>Bài học nối từ sự cố thật của <code>cuongthai.com</code>:</strong> (1) <strong><code>06/07/2026</code></strong> — cuộc đua tạo lại container backend để lại container chết <code>Exited (137)</code> (<code>SIGKILL</code>/hết RAM) cùng container mồ côi: dù viết tắt êm <code>SIGTERM</code> hoàn hảo đến đâu, <code>SIGKILL</code> vẫn cắt ngang không gọi bất kỳ hàm dọn dẹp nào của Node.js, nên tác vụ ghi DB của consumer <em>vẫn phải</em> idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>). (2) <strong><code>18/08/2026</code></strong> — nhầm Dockerfile nền Alpine/musl với Prisma bản glibc gây chết 502 khoảng 7 phút dù build xanh: bài học xương máu khi mang client Kafka có addon native vào Docker. (3) <strong>Cloudflare cắt request quá ~100–125 giây (lỗi 524)</strong> — lưu ý rằng <code>producer.send({ timeout })</code> chỉ quy định thời gian <em>broker</em> chờ đủ <code>acks</code>, hoàn toàn <em>không</em> giới hạn tổng thời gian lời gọi ở phía client (còn có <code>requestTimeout</code> và các lần <code>retry</code>)! Hãy giới hạn tổng thời gian bằng <code>requestTimeout</code> và cấu hình <code>retry</code> chặt (hoặc đặt deadline ở tầng HTTP, nhớ rằng tin vẫn có thể được ghi vào Kafka sau khi HTTP đã cắt nên cần idempotent), và ưu tiên dùng mẫu Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) thay vì giữ request Express chờ khi broker trục trặc.</li>
</ul>

<div class="callout danger"><p><strong>Góc nhìn kẻ xấu (hai kịch bản giả định — không gán cho công ty có tên):</strong></p>
<ul>
  <li><strong>Kịch bản giả định 1 — Ô nhiễm nguyên mẫu (Prototype Pollution) &amp; Bom JSON chặn đơn luồng:</strong> Kẻ tấn công (hoặc một dịch vụ nội bộ bị chiếm quyền khi cụm thiếu ACL cho producer, <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>) bơm vào topic một chuỗi JSON chứa <code>"__proto__": {"isAdmin": true}</code> hoặc một khối JSON lồng sâu nặng nhiều megabyte. Trên consumer KafkaJS đơn luồng của Node.js, hàm gộp đối tượng bất cẩn sẽ làm ô nhiễm prototype, còn khối JSON quá cỡ làm đơ bộ phân tích <code>JSON.parse</code> đồng bộ của V8 đủ lâu để đói nhịp tim và đá bay worker khỏi nhóm! <strong>Cách phòng:</strong> giới hạn <code>max.message.bytes</code> trên broker, xác thực producer bằng SASL/ACL, kiểm độ dài byte trước khi parse, chặn cứng khoá <code>__proto__</code>/<code>constructor</code> (như Demo 3) và dùng bộ kiểm lược đồ chặt loại bỏ thuộc tính lạ.</li>
  <li><strong>Kịch bản giả định 2 — Đánh tráo kiểu dữ liệu (Type Confusion) qua ép kiểu mù <code>as</code> của TypeScript:</strong> Vì kiểu TypeScript biến mất lúc chạy, một gói tin cố tình gửi <code>"amountVnd": "50000"</code> (chuỗi) hoặc số âm <code>-100000</code> lọt thẳng qua <code>JSON.parse(...) as BookingEvent</code>, kích hoạt phép nối chuỗi của JavaScript (<code>"5000010000"</code>) hoặc sai lệch tính tiền. <strong>Cách phòng:</strong> tuyệt đối không tin <code>as</code> trên byte từ Kafka — kiểm chặt <code>typeof === 'number' &amp;&amp; Number.isFinite(n) &amp;&amp; n &gt;= 0</code> lúc chạy (hoặc dùng Zod / Schema Registry ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) và đẩy mọi bản ghi sai chuẩn sang DLT kèm cảnh báo.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Một gói bọc Kafka nội bộ dùng chung:</strong> Thay vì để mỗi repo Express/NestJS tự cấu hình <code>KafkaJS</code> một kiểu, đội platform phát hành một gói nội bộ (<code>@company/kafka-client</code>) đóng gói sẵn <code>Partitioners.DefaultPartitioner</code>, <code>allowAutoTopicCreation: false</code>, cấu hình TLS/SASL, log có cấu trúc, metric lag/lỗi cho Prometheus, header <code>kafka_dlt-*</code> chuẩn và hàm tắt êm <code>SIGTERM</code>.</li>
  <li><strong>Chọn thư viện có cơ sở (<code>KafkaJS</code> vs. <code>@confluentinc/kafka-javascript</code>):</strong> Đội kỹ thuật luôn kiểm trạng thái bảo trì trên GitHub/npm và nhu cầu tính năng trước khi chốt — dùng KafkaJS khi sự gọn nhẹ của JS thuần là đủ, hoặc chuyển sang <code>@confluentinc/kafka-javascript</code> (bọc <code>librdkafka</code>) khi cần thông lượng cao, rebalance hợp tác hay static membership, luôn kèm bước test khởi động ảnh Docker trong CI.</li>
  <li><strong>Hợp đồng sự kiện theo schema có review PR:</strong> Lược đồ sự kiện nằm trên Schema Registry (Avro/Protobuf/JSON Schema, <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) hoặc kho hợp đồng dùng chung có kiểm tra tương thích trong PR, tự sinh đồng thời kiểu TypeScript <em>và</em> hàm kiểm lúc chạy (Zod/Ajv). Topic được tạo/sửa bằng Terraform/GitOps (sẽ học kỹ ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>), không bao giờ bật <code>allowAutoTopicCreation: true</code> trên production.</li>
  <li><strong>Khớp ngân sách thời gian tắt êm của container:</strong> Luôn giữ bất đẳng thức <code>thờiGian1Tin &lt; chốtTắtÊmNode &lt; thờiGianChờContainer</code> (ví dụ <code>4s &lt; 8s &lt; 10s</code> trên Docker Compose, hoặc <code>10s &lt; 25s &lt; 30s</code> trên Kubernetes), nối <code>consumer.events.CRASH</code> và giám sát tiến độ offset vào tài liệu trực sự cố runbook (sẽ học kỹ ở <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>).</li>
  <li><strong>Kiểm thử với Kafka thật trong CI:</strong> Trước khi gộp PR sửa consumer hay tắt êm KafkaJS, đội chạy test tích hợp với container Kafka thật qua Testcontainers — phần ta sẽ làm trực tiếp ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>!</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Thực tập / Fresher:</strong> <em>"Consumer KafkaJS của nhóm viết bằng TypeScript chế độ strict (<code>const event = JSON.parse(message.value!.toString()) as BookingEvent</code>). Vậy TypeScript đã đảm bảo <code>event.amountVnd</code> chắc chắn là số lúc chạy chưa?"</em>
    <br><strong>Trả lời mẫu:</strong> Chưa — kiểu TypeScript bị xoá hoàn toàn khi biên dịch sang JavaScript; lúc chạy KafkaJS chỉ đưa mảng byte <code>Buffer | null</code>. Dấu <code>!</code> sẽ làm crash khi gặp tombstone <code>null</code>, còn <code>as</code> tắt kiểm tra lúc chạy. Phải giải mã ra <code>unknown</code>, kiểm tra từng trường/kiểu lúc chạy (type guard hoặc Zod) và đẩy tin lỗi sang DLT.
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> Vì sao một chuỗi sai kiểu <code>"50000"</code> còn nguy hiểm hơn cả JSON lỗi cú pháp? <em>(JSON lỗi cú pháp làm văng lỗi dễ thấy; còn chuỗi sai kiểu có thể lọt im lặng vào phép cộng JavaScript và ghi hỏng dữ liệu thật trong DB.)</em>
    <br><strong>Lỗi hay gặp:</strong> Tưởng bật <code>strict: true</code> trong <code>tsconfig.json</code> là tự động kiểm tra được dữ liệu JSON từ mạng.</li>
  <li><strong>Junior:</strong> <em>"Mỗi lần deploy bản mới cho worker Node.js KafkaJS trên Docker, hệ thống bị trùng đơn và consumer lag đứng khựng 30 giây. Mã tắt êm của bạn đang thiếu gì?"</em>
    <br><strong>Trả lời mẫu:</strong> Dịch vụ đang bị cắt cứng hoặc chạy quá cửa sổ 10 giây <code>SIGKILL</code> của Docker trước khi tắt xong. Cần hàm bắt <code>SIGTERM</code>/<code>SIGINT</code> chống chạy trùng, đặt <code>if (!isRunning() || isStale()) break</code> trong <code>eachBatch</code>, tự commit offset kế tiếp (<code>offset + 1</code>) trước khi <code>break</code> hoặc thoát handler khi <code>autoCommit: false</code>, <code>await consumer.disconnect()</code> (đợi handler đang chạy xong rồi gửi <code>LeaveGroup</code> giúp nhóm chia lại ngay thay vì chờ 30s <code>sessionTimeout</code>), xả producer đang bay, đóng pool DB sau cùng và đặt bộ hẹn giờ buộc thoát ngắn hơn grace period của Docker.
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> Vì sao phải đóng pool PostgreSQL <em>sau</em> <code>consumer.disconnect()</code> chứ không phải trước? <em>(Vì bản ghi đang xử lý dở bên trong <code>eachBatch</code> vẫn cần kết nối DB để ghi xong trước khi commit offset!)</em>
    <br><strong>Lỗi hay gặp:</strong> Gọi <code>process.exit(0)</code> ngay sau dòng <code>consumer.disconnect()</code> mà quên <code>await</code>.</li>
  <li><strong>1–2 năm kinh nghiệm:</strong> <em>"So sánh <code>eachMessage</code> với <code>eachBatch</code> trong KafkaJS, và giải thích vì sao một API chậm gây rebalance ở KafkaJS khác với <code>KafkaConsumer</code> của Java."</em>
    <br><strong>Trả lời mẫu:</strong> Client Java có luồng OS riêng chạy nền gửi heartbeat (<code>session.timeout.ms</code>) và đồng hồ riêng đo thời gian xử lý lô (<code>max.poll.interval.ms</code>). KafkaJS thuần JS <em>không</em> có timer nhịp tim chạy nền và không có <code>max.poll.interval.ms</code> — nó chỉ tự gửi heartbeat giữa các tin trong <code>eachMessage</code> hoặc khi mã bạn gọi <code>await heartbeat()</code> (lưu ý: <code>eachMessage</code> cũng nhận <code>heartbeat</code>, nên bạn đều có thể bọc <code>await</code> chậm bằng <code>setInterval</code> + <code>try/finally</code> kèm timeout I/O ở cả hai chế độ). Vì thế chỉ cần một lệnh <code>await</code> lâu hơn <code>sessionTimeout</code> (30s) mà không gọi heartbeat định kỳ — hoặc CPU chặn event loop — là bị đá khỏi nhóm. <code>eachBatch</code> kèm <code>autoCommit: false</code> bổ sung thêm ghi DB theo lô, cờ <code>isRunning()</code>/<code>isStale()</code> để tắt êm nhanh và tự commit offset kế tiếp bằng <code>consumer.commitOffsets(...)</code>.
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> Nếu <code>eachMessage</code> ném lỗi không bắt ở một tin JSON hỏng thì điều gì xảy ra? <em>(KafkaJS khởi động lại runner và thử lại chính offset đó, chặn cứng cả partition cho tới khi bạn bọc <code>try/catch</code> và đẩy sang DLT.)</em>
    <br><strong>Lỗi hay gặp:</strong> Tìm cách cấu hình <code>max.poll.interval.ms</code> trong KafkaJS hoặc tưởng Node.js có luồng nền tự gửi heartbeat như Java.</li>
  <li><strong>3+ năm kinh nghiệm:</strong> <em>"Bạn nối một dịch vụ Node.js/TypeScript tải cao vào cụm Kafka 4.x đang chạy sẵn Spring Boot. Bạn chọn thư viện client ra sao, giữ thứ tự chéo ngôn ngữ bằng cách nào và tránh pod 'kẹt mà vẫn khoẻ' thế nào?"</em>
    <br><strong>Trả lời mẫu:</strong> Cân nhắc rõ giữa <code>KafkaJS</code> (JS thuần, đóng gói Docker nhẹ, kiểm hoạt động bảo trì trên GitHub/npm, chỉ hỗ trợ eager rebalance và gom lô tay) với <code>@confluentinc/kafka-javascript</code> (bọc <code>librdkafka</code> C++, có luồng nền, cooperative sticky, static membership, API tương thích KafkaJS, lưu ý ABI musl/glibc khi dựng ảnh Docker). Để giữ thứ tự với Spring Boot: thống nhất JSON UTF-8 thuần (hoặc Schema Registry Avro/Protobuf — tắt <code>__TypeId__</code> của Spring) và dùng <code>Partitioners.DefaultPartitioner</code> của KafkaJS 2.x (khớp murmur2). Để diệt pod "xác sống" (bài học Cloudflare 2023): bắt <code>consumer.events.CRASH</code> (<code>!restart</code> &rArr; thoát mã 1), cảnh báo consumer lag và kiểm tra sống dựa trên tiến triển offset thay vì chỉ kiểm TCP.
    <br><strong>Câu hỏi đào sâu "vì sao":</strong> Đã viết tắt êm <code>SIGTERM</code> chuẩn rồi, vì sao vẫn bắt buộc phải làm consumer idempotent? <em>(Vì OOM killer hoặc mất điện node bắn thẳng <code>SIGKILL</code> mã 137, bỏ qua toàn bộ mã dọn dẹp.)</em>
    <br><strong>Lỗi hay gặp:</strong> Để nhầm <code>LegacyPartitioner</code> hoặc khuyên dùng <code>librdkafka</code> mà quên kiểm tra nền ảnh Docker Alpine/Debian.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Đo gom lô lớn hơn &amp; ngưỡng timeout an toàn ở Demo 1:</strong> Chạy <code>BATCH_SIZE=12 SLOW_MS=20000 SESSION_TIMEOUT_MS=30000 node chay/kafka-6-3-node-kafkajs/01-mo-phong-kafkajs-producer-consumer.mjs</code>. Quan sát lượt gửi Producer giảm xuống chỉ còn <code>2</code> (giảm <code>12.0x</code>) và Phần B1 có <code>evictions=0 | duplicates=0</code> khi I/O nằm dưới <code>sessionTimeout</code> — nhưng tin JSON hỏng ở <code>offset=3</code> <em>vẫn</em> khoá cứng partition với <code>stallLoops=5 | finalLag=3</code>!</li>
  <li><strong>Thử thay đổi cửa sổ chờ Docker ở Demo 2:</strong> Chạy <code>GRACE_PERIOD_MS=20000 MSG_MS=1500 SHUTDOWN_TIMEOUT_MS=12000 node chay/kafka-6-3-node-kafkajs/02-mo-phong-tat-em-sigterm.mjs</code>. So sánh Kịch bản B (<code>12400 ms</code> lúc này may mắn sống sót qua cửa sổ 20 giây — nhưng cực kỳ mong manh nếu lô tăng thêm vài tin!) với Kịch bản C (luôn tắt gọn trong <code>2100 ms</code> bất kể lô dài bao nhiêu nhờ <code>if (!isRunning()) break</code>!).</li>
  <li><strong>Siết chính sách tombstone &amp; kiểm tra tính phí ở Demo 3 (TypeScript thuần):</strong> Chạy <code>ALLOW_TOMBSTONE=false EXTRA_FEE_VND=15000 node chay/kafka-6-3-node-kafkajs/03-mo-phong-typescript-kafka-boundary.ts</code>. Kiểm tra Đường 2 lúc này đẩy luôn <code>offset=2</code> (<code>null</code>) sang DLT với <code>reason=NULL_PAYLOAD_NOT_ALLOWED</code> (<code>routedToDlt=5</code>) và tính chính xác <code>totalRevenueVnd=65000</code> với <code>0</code> crash và <code>0</code> bản ghi làm hỏng DB.</li>
  <li><strong>Mở rộng hợp đồng TypeScript cho LabFlow:</strong> Chép <code>03-mo-phong-typescript-kafka-boundary.ts</code> sang một bản nháp riêng và thêm biến thể sự kiện thứ ba <code>EQUIPMENT_BORROWED</code> (có trường <code>equipmentId: string</code>) vào union <code>BookingEvent</code>. <em>Lưu ý quan trọng:</em> chạy <code>node &lt;bản-nháp&gt;.ts</code> chỉ xoá chú thích kiểu chứ <strong>không</strong> kiểm kiểu, nên chạy bằng <code>node</code> sẽ không thấy lỗi nào! Để thấy <code>assertNever(ev)</code> lập tức báo thiếu nhánh <code>switch</code>, hãy mở tệp nháp trong VS Code / editor có TypeScript (dòng <code>assertNever(ev)</code> gạch đỏ ngay), hoặc cài <code>typescript</code> và <code>@types/node</code> trong thư mục nháp rồi chạy <code>npx tsc --noEmit --strict --target es2022 --module nodenext --moduleResolution nodenext --allowImportingTsExtensions --types node &lt;bản-nháp&gt;.ts</code> (hoặc đặt các tuỳ chọn đó vào <code>tsconfig.json</code>). Sau đó bổ sung đủ cả nhánh <code>switch</code> lẫn nhánh kiểm tra lúc chạy tương ứng trong <code>parseBookingEvent</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba lần chạy biến thể ra đúng các con số kỳ vọng (<code>requests=2</code> &amp; <code>finalLag=3</code> ở B1; <code>2100ms</code> &amp; <code>LeaveGroup=true</code> ở Kịch bản C; <code>routedToDlt=5</code> &amp; <code>totalRevenueVnd=65000</code> ở Demo 3), và bạn giải thích ngắn gọn trong một câu được vì sao <code>as BookingEvent</code> mất tác dụng lúc chạy và vì sao gọi <code>consumer.disconnect()</code> mà thiếu <code>if (!isRunning()) break</code> vẫn dễ bị Docker bắn <code>SIGKILL</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">KafkaJS (Thư viện Kafka thuần JS cho Node.js)</span><span class="v">Client Kafka viết bằng JavaScript chạy trên một event loop; luôn kiểm hoạt động bảo trì trên GitHub/npm trước khi chọn.</span></div>
  <div class="kv"><span class="k">@confluentinc/kafka-javascript (Client Node bọc librdkafka)</span><span class="v">Thư viện Node.js chính thức của Confluent bọc C/C++ <code>librdkafka</code>, cung cấp API tương thích KafkaJS.</span></div>
  <div class="kv"><span class="k">DefaultPartitioner (Bộ chia partition mặc định)</span><span class="v">Bộ chia tương thích hàm băm murmur2 của KafkaJS 2.x giúp khoá rơi đúng cùng partition như producer Java/Spring Boot.</span></div>
  <div class="kv"><span class="k">eachBatch / isRunning() / isStale() (Xử lý theo lô &amp; cờ dừng)</span><span class="v">Hàm đọc lô của KafkaJS cho phép tự gọi <code>heartbeat()</code>, tự quản lý commit offset và thoát sớm khi tắt êm hoặc rebalance.</span></div>
  <div class="kv"><span class="k">Graceful Shutdown (Tắt êm qua SIGTERM)</span><span class="v">Trình tự xả chống chạy trùng: ngừng kéo tin &rarr; xong tin hiện tại &amp; tự commit offset kế tiếp &rarr; <code>disconnect()</code> (đợi handler + <code>LeaveGroup</code>) &rarr; xả producer &rarr; đóng DB trước hạn buộc thoát.</span></div>
  <div class="kv"><span class="k">consumer.events.CRASH (Sự kiện sập consumer)</span><span class="v">Sự kiện KafkaJS phát ra khi runner gặp lỗi nặng; khi <code>!payload.restart</code> phải thoát mã khác 0 để tránh pod "xác sống".</span></div>
  <div class="kv"><span class="k">Runtime Type Boundary (Biên giới kiểm kiểu lúc chạy)</span><span class="v">Xác thực byte <code>Buffer | null</code> thành kiểu union có nhãn ngay lúc chạy thay vì tin vào phép ép kiểu <code>as</code> đã bị xoá của TypeScript.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>KafkaJS chạy chung một event loop Node.js:</strong> không có timer nhịp tim chạy nền và không có luồng nền <code>linger.ms</code> — hãy chủ động gom lô producer, bọc I/O chậm bằng <code>setInterval</code> gọi <code>heartbeat()</code> dọn trong <code>finally</code> (dùng được ở cả <code>eachMessage</code> lẫn <code>eachBatch</code>), và luôn đặt timeout tường minh cho I/O.</li>
  <li><strong>Khớp hợp đồng với Spring Boot xuyên ngôn ngữ:</strong> dùng <code>Partitioners.DefaultPartitioner</code> (khớp murmur2), <code>acks: -1</code> (<code>acks=all</code>), JSON UTF-8 thuần (tắt <code>__TypeId__</code> của Java) và bộ header <code>kafka_dlt-*</code> khớp mã hoá nhị phân của Spring (<code>original-partition</code> 4 byte <code>Int32BE</code>, <code>original-offset</code> 8 byte <code>BigInt64BE</code>) khi tự đẩy tin lỗi sang DLT.</li>
  <li><strong>Tắt êm là một chuỗi bước đúng thứ tự:</strong> chặn <code>SIGTERM</code> bắn đúp, kiểm <code>if (!isRunning() || isStale()) break</code> trong <code>eachBatch</code>, tự commit offset kế tiếp (<code>offset + 1</code>) trước khi <code>break</code>/thoát khi <code>autoCommit: false</code>, chờ <code>consumer.disconnect()</code> (đợi handler đang chạy rồi gửi <code>LeaveGroup</code>) trước khi xả producer và đóng pool DB sau cùng, và đặt bộ hẹn giờ <code>unref()</code> ngắn hơn grace period của Docker/Kubernetes.</li>
  <li><strong>Diệt pod "xác sống" trước khi lag phình:</strong> bắt <code>consumer.events.CRASH</code> (<code>!payload.restart</code> &rArr; thoát mã <code>1</code>) và giám sát tiến độ offset thay vì chỉ dựa vào endpoint HTTP <code>/health</code>.</li>
  <li><strong>Không bao giờ tin <code>JSON.parse(...) as T</code> trên byte từ Kafka:</strong> xử lý <code>Buffer | null</code> cho tombstone tường minh, xác thực <code>unknown</code> lúc chạy, chặn khoá <code>__proto__</code> và kết hợp union có nhãn với <code>assertNever</code>.</li>
  <li><strong>Chọn thư viện tỉnh táo theo nhu cầu:</strong> kiểm tình trạng bảo trì của KafkaJS và cân nhắc <code>@confluentinc/kafka-javascript</code> (<code>librdkafka</code>) khi cần rebalance hợp tác, static membership hoặc thông lượng C++ — luôn kiểm thử ảnh Docker thật trước khi deploy.</li>
</ul>

<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức KafkaJS (kafka.js.org)</span><span class="lc-sub">Tham chiếu đầy đủ API Producer, Consumer (<code>eachMessage</code>/<code>eachBatch</code>), partitioner, sự kiện vòng đời và tắt êm.</span></span>
</a>
<a class="link-card" href="https://github.com/tulios/kafkajs" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Kho mã nguồn KafkaJS trên GitHub</span><span class="lc-sub">Kiểm tra hoạt động bảo trì, các issue đang mở và mã nguồn thực tế trước khi chọn KafkaJS cho dự án mới.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka Client cho JavaScript (<code>@confluentinc/kafka-javascript</code>)</span><span class="lc-sub">Client Node.js chính thức bọc <code>librdkafka</code> có API tương thích KafkaJS, hỗ trợ cooperative rebalance và gom lô native.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Bảng cấu hình chuẩn và tài liệu giao thức broker, producer, consumer của Apache Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare — Tự động khởi động lại consumer Kafka không khoẻ (2023)</span><span class="lc-sub">Vì sao health check chỉ kiểm kết nối bỏ sót consumer bị kẹt và cách giám sát tiến độ offset để tự phục hồi.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tham chiếu chuẩn về tín hiệu <code>process</code> (<code>SIGTERM</code>/<code>SIGINT</code>), <code>Buffer</code>, <code>timers</code> (<code>unref()</code>) và chạy TypeScript trực tiếp.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.4 — Testing with Testcontainers|||6.4 — Test với Testcontainers",
      slug: "kafka-6-4-test",
      type: "LESSON",
      isFreePreview: true,
      description: "Chạy broker Apache Kafka 4.x KRaft thật trong test bằng Testcontainers (Java/Spring Boot & Node.js), so sánh với @EmbeddedKafka, kiểm consumer bất đồng bộ không dùng Thread.sleep và cô lập nhật ký giữa các test.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.4 · Kafka with Spring Boot and Node.js</span>
<h2>A real Kafka broker in Testcontainers catches ordering, serialization, and DLT bugs that mocked tests silently pass</h2>
<p class="lead">Across <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lessons 6.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">6.2</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">6.3</a>, you wired LabFlow's Spring Boot and Node.js services to Apache Kafka — complete with <code>KafkaTemplate</code>, <code>@KafkaListener</code>, <code>@RetryableTopic</code>, DLT routing, and KafkaJS graceful shutdown. Now comes the test that proves it actually works before deploy. In this lesson you will run a <strong>real Kafka 4.x KRaft broker</strong> inside tests via <strong>Testcontainers</strong> (in both Spring Boot and Node.js), compare it honestly against <strong><code>@EmbeddedKafka</code></strong> and mocks, test <strong>asynchronous consumers</strong> without flaky <code>Thread.sleep()</code> calls, isolate tests on an append-only log with no SQL rollback, and verify every failure mode with three runnable Java &amp; Node.js/TypeScript simulations.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/spring-boot/learn?lessonSlug=sb-11-4-testcontainers">Spring Boot 11.4 — Integration testing with Testcontainers</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-3-testcontainers">Testing 4.3 — Testcontainers for Node.js</a>, and <a href="/courses/docker/learn?lessonSlug=dk-13-3-db-that-cho-test">Docker 13.3 — Real services for tests</a>: you already know what Testcontainers is, how Ryuk cleans up containers, how Spring's <code>@ServiceConnection</code> and <code>@ImportTestcontainers</code> share a static container, and how Vitest's <code>globalSetup</code>/<code>provide</code>/<code>inject</code> runs throwaway containers for PostgreSQL. We will <strong>not</strong> repeat PostgreSQL container setup or generic Testcontainers basics here — instead, this lesson dives straight into <strong>what makes testing Apache Kafka uniquely hard</strong>: the Kafka Testcontainers module (<code>apache/kafka:4.4.0</code> KRaft &amp; dynamic listeners), <code>@EmbeddedKafka</code> trade-offs, asynchronous consumer waiting (Awaitility / <code>waitUntil</code>), the <code>auto.offset.reset=latest</code> startup race, and log isolation when there is no <code>@Transactional</code> rollback.</p></div>

<h3>1. Why mocking <code>KafkaTemplate</code> or KafkaJS hides real production bugs — and the 4-layer Kafka testing map</h3>
<p>Think of mocking a Kafka client in a unit test like <strong>testing a shipping warehouse by checking whether the clerk wrote an address on a sticky note</strong> — without ever putting the box on the conveyor belt, scanning its barcode, or checking which truck it lands on. When you mock <code>kafkaTemplate.send(...)</code> or <code>producer.send(...)</code>, your test only proves "my function called a method with these arguments." It stays completely blind to the exact failures that break Kafka in production:</p>
<ul>
  <li><strong>Serialization &amp; Deserialization mismatches:</strong> forgetting to disable Spring's <code>__TypeId__</code> header (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>) or casting raw <code>Buffer</code> bytes in TypeScript (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>) never triggers inside a mock that passes Java/JS objects straight in memory.</li>
  <li><strong>Key partitioning &amp; ordering bugs:</strong> passing <code>null</code> as the record key (or mixing KafkaJS <code>LegacyPartitioner</code> with Java's <code>murmur2</code>) scatters <code>BOOKING_CREATED</code> and <code>BOOKING_CANCELLED</code> across different partitions — a mock never partitions anything!</li>
  <li><strong>Consumer group startup, offsets, and <code>AckMode</code>:</strong> <code>auto.offset.reset=latest</code> skipping early messages, forgetting <code>AckMode</code> rules for <strong>committed offset</strong> (the bookmark storing the <em>next</em> offset to read — <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a>), or stalling a partition on a <strong>poison pill</strong> (a malformed or unprocessable record that crashes the consumer — <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>) only happen when a real broker tracks offsets and consumer groups.</li>
  <li><strong>Error handler &amp; DLT wiring:</strong> misconfiguring <code>DefaultErrorHandler</code>, <code>@RetryableTopic</code>, or a missing DLT partition (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>) is invisible unless the Spring listener container or KafkaJS runner actually catches exceptions and publishes to a real broker.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Pure Unit Tests</span><span class="lz-v">No Kafka at all (milliseconds). Test pure domain rules, JSON/schema validators, idempotency key formatting, and retry/DLT error classification functions.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · <code>@EmbeddedKafka</code></span><span class="lz-v">Real in-process JVM broker from <code>spring-kafka-test</code> (TCP sockets &amp; KRaft in <code>spring-kafka</code> 3.x+). Fast for Spring-only slices, but not the production container image, shares classpath/JVM with the app, ties broker version to <code>spring-kafka-test</code>, differs in listener config, and is awkward for non-JVM services.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Testcontainers Kafka</span><span class="lz-v">Real <code>apache/kafka:4.4.0</code> KRaft broker inside Docker (<code>org.testcontainers.kafka.KafkaContainer</code> / <code>@testcontainers/kafka</code>). Full TCP wire protocol, real offsets, cross-language Spring + Node.js parity.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Staging / Chaos Tests</span><span class="lz-v">Multi-broker cluster (<code>RF=3</code>, <code>min.insync.replicas=2</code>), lag alerts, and broker-kill drills — covered in <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Chapter 9</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Chapter 11</a>.</span></div>
</div>

<h4>Honest comparison: Mock vs. <code>@EmbeddedKafka</code> vs. Testcontainers Kafka vs. Docker Compose</h4>
<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Mock (Mockito / Vitest mock)</th>
      <th><code>@EmbeddedKafka</code> (<code>spring-kafka-test</code>)</th>
      <th>Testcontainers Kafka (<code>apache/kafka:4.4.0</code>)</th>
      <th>Local Docker Compose</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Startup time</td>
      <td>Instant (milliseconds)</td>
      <td>Fast (in-process JVM startup)</td>
      <td>Container boot overhead (noticeably faster with <code>apache/kafka-native:4.4.0</code>)</td>
      <td>Manual pre-start (instant per test run once up)</td>
    </tr>
    <tr>
      <td>Real wire protocol &amp; KRaft</td>
      <td>No</td>
      <td>Yes (real broker, shared JVM — KRaft from <code>spring-kafka</code> 3.x+)</td>
      <td>Yes — identical image to production</td>
      <td>Yes</td>
    </tr>
    <tr>
      <td>Works for Node.js &amp; Java</td>
      <td>Yes (per language)</td>
      <td>Primarily Java / Spring Boot (awkward for non-JVM services)</td>
      <td>Yes (both Java &amp; Node.js modules)</td>
      <td>Yes</td>
    </tr>
    <tr>
      <td>CI self-contained &amp; random port</td>
      <td>Yes</td>
      <td>Yes (watch port &amp; classloader leaks)</td>
      <td>Yes (random host port + Ryuk cleanup)</td>
      <td>Requires CI service block / manual cleanup</td>
    </tr>
    <tr>
      <td>Best role in LabFlow</td>
      <td>Pure business logic &amp; parser unit tests</td>
      <td>Quick Spring-only listener slice when Docker is unavailable</td>
      <td>Default integration suite for PRs &amp; CI (Java + Node.js)</td>
      <td>Interactive local dev &amp; debugging (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>)</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating <code>@EmbeddedKafka</code> or mocked <code>KafkaTemplate</code> as complete production-parity proof.</strong> <code>@EmbeddedKafka</code> does run real Kafka broker code over TCP (and KRaft in <code>spring-kafka</code> 3.x+), creating the topics declared in <code>topics=</code>, so it is far better than a mock — yet it is still <strong>not</strong> your production container image: it shares the same classpath and JVM as your application, ties the broker version to your <code>spring-kafka-test</code> dependency, uses different listener configuration than a container deployment, and is awkward to drive from non-JVM services like Node.js or Go. Use pure unit tests for fast logic checks, and run your primary integration tests against Testcontainers pinned to the exact <code>apache/kafka:4.4.0</code> tag used in production.</p></div>

<h3>2. The Testcontainers Kafka module: running a real KRaft broker in Spring Boot and Node.js</h3>
<p>Think of Testcontainers Kafka like a <strong>pop-up test race track packed inside a shipping container</strong>: when your test suite starts, it unfolds a real Apache Kafka 4.x KRaft broker (no ZooKeeper required since Kafka 4.0), grabs an unused random gate number (host port) so parallel CI jobs never collide, automatically rewrites <code>KAFKA_ADVERTISED_LISTENERS</code> to point at that random port, runs your producer/consumer assertions, and tears down cleanly via Ryuk when the process exits.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Start KRaft container</span><span class="lz-d">Testcontainers launches <code>apache/kafka:4.4.0</code> (or fast <code>apache/kafka-native:4.4.0</code>) on an ephemeral free host port.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Rewrite listeners</span><span class="lz-d">The Kafka module injects the mapped host port into <code>KAFKA_ADVERTISED_LISTENERS</code> so host clients can reconnect after metadata fetch.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Wire bootstrap server</span><span class="lz-d">Spring Boot's <code>@ServiceConnection</code> auto-sets <code>spring.kafka.bootstrap-servers</code>; Node.js passes <code>container.getBootstrapServers()</code> to KafkaJS.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pre-create topics &amp; assert</span><span class="lz-d">Tests create isolated topics, wait for consumer assignment, send events, and poll with Awaitility / <code>waitUntil</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Disconnect &amp; Ryuk cleanup</span><span class="lz-d">Clients disconnect cleanly (preventing hanging workers), container stops, and Ryuk sweeps leftovers even on crash.</span></div>
</div>

<h4>Java / Spring Boot: <code>org.testcontainers.kafka.KafkaContainer</code> vs. <code>ConfluentKafkaContainer</code></h4>
<p>Check your import carefully! In modern Testcontainers for Java, the Kafka module provides <strong>two distinct classes</strong> under <code>org.testcontainers.kafka</code>:</p>
<ul>
  <li><strong><code>org.testcontainers.kafka.KafkaContainer</code>:</strong> built for the official Apache Kafka KRaft images (<code>apache/kafka:4.4.0</code> or the native-compiled <code>apache/kafka-native:4.4.0</code> for noticeably faster broker startup). This is our default for LabFlow.</li>
  <li><strong><code>org.testcontainers.kafka.ConfluentKafkaContainer</code>:</strong> built specifically when your company deploys Confluent Platform images (<code>confluentinc/cp-kafka:...</code>). (Older guides used the deprecated <code>org.testcontainers.containers.KafkaContainer</code> — avoid mixing old classes with official <code>apache/kafka</code> images.)</li>
</ul>

<p>Below is a full Spring Boot integration test for LabFlow combining <strong>Testcontainers Kafka + <code>@ServiceConnection</code> + <code>ContainerTestUtils.waitForAssignment</code> + Awaitility</strong> <em>(not executed in this lesson — requires Docker and Maven/Spring dependencies on your machine; the exact asynchronous waiting, assignment race, and DLT behaviors are demonstrated live in Demos 1–3 below)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// LabFlowKafkaIntegrationTest.java — real Apache Kafka 4.4.0 KRaft via Testcontainers + Spring Boot</span>
<span class="tok-comment">// Dependencies: org.testcontainers:kafka, spring-boot-testcontainers, spring-kafka-test, org.awaitility:awaitility</span>
package vn.labflow.notification;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import java.time.Duration;
import org.apache.kafka.clients.admin.NewTopic;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.kafka.config.KafkaListenerEndpointRegistry;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.MessageListenerContainer;
import org.springframework.kafka.test.utils.ContainerTestUtils;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.kafka.KafkaContainer;

@SpringBootTest(properties = {
    "spring.kafka.consumer.auto-offset-reset=earliest"
})
@Import(LabFlowKafkaIntegrationTest.TestTopicsConfig.class)
@Testcontainers
class LabFlowKafkaIntegrationTest {

    <span class="tok-comment">// Static container: starts ONCE for all test methods in this class (or share via @ImportTestcontainers)</span>
    @Container
    @ServiceConnection
    static final KafkaContainer KAFKA = new KafkaContainer("apache/kafka:4.4.0");

    <span class="tok-comment">// Explicit 3-partition topics: broker default num.partitions is 1, so waitForAssignment(..., 3) would time out without this!</span>
    @TestConfiguration
    static class TestTopicsConfig {
        @Bean
        NewTopic bookingsTopic() {
            return TopicBuilder.name("labflow.bookings").partitions(3).replicas(1).build();
        }

        @Bean
        NewTopic bookingsDltTopic() {
            return TopicBuilder.name("labflow.bookings-dlt").partitions(3).replicas(1).build();
        }
    }

    @Autowired
    KafkaTemplate&lt;String, Object&gt; kafkaTemplate;

    @Autowired
    KafkaListenerEndpointRegistry registry;

    @Autowired
    NotificationRepository notificationRepository;

    @BeforeEach
    void waitForListenersAssigned() {
        <span class="tok-comment">// Extra safety layer alongside earliest: wait until every @KafkaListener has all 3 partitions assigned</span>
        for (MessageListenerContainer container : registry.getListenerContainers()) {
            ContainerTestUtils.waitForAssignment(container, 3);
        }
    }

    @Test
    void bookingCreatedEvent_persistsNotificationOnceDespiteDuplicate() {
        var event = new BookingEvent("ev-tc-101", "BK-TC-101", 1, "BOOKING_CREATED", "IOT-01");

        <span class="tok-comment">// Send the SAME event twice to verify at-least-once consumer idempotency through a real broker</span>
        kafkaTemplate.send("labflow.bookings", event.bookingId(), event);
        kafkaTemplate.send("labflow.bookings", event.bookingId(), event);

        <span class="tok-comment">// Condition-based wait (Awaitility) — NEVER Thread.sleep(3000)!</span>
        await()
            .atMost(Duration.ofSeconds(10))
            .pollInterval(Duration.ofMillis(100))
            .untilAsserted(() -&gt; {
                var rows = notificationRepository.findByBookingId("BK-TC-101");
                assertThat(rows).hasSize(1);
                assertThat(rows.getFirst().getStatus()).isEqualTo("SENT");
            });
    }
}</code></pre>

<p>When Docker is temporarily unavailable (for example on a locked-down build machine) and you only need a fast Spring-only listener test, <strong><code>@EmbeddedKafka</code></strong> from <code>spring-kafka-test</code> looks like this <em>(not executed in this lesson — requires Maven/Spring Kafka on your machine)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// Fallback when Docker is unavailable: @EmbeddedKafka (real broker, shared JVM/classpath with Spring test)</span>
@SpringBootTest(properties = {
    "spring.kafka.bootstrap-servers=&#36;{spring.embedded.kafka.brokers}",
    "spring.kafka.consumer.auto-offset-reset=earliest"
})
@EmbeddedKafka(
    partitions = 3,
    topics = { "labflow.bookings", "labflow.bookings-dlt" }
)
class BookingListenerEmbeddedTest {
    <span class="tok-comment">// Same ContainerTestUtils.waitForAssignment + Awaitility assertions apply here too!</span>
}</code></pre>

<h4>Node.js + TypeScript: <code>@testcontainers/kafka</code> + KafkaJS + <code>waitUntil()</code></h4>
<p>For LabFlow's Node.js IoT worker (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>), Testcontainers provides <strong><code>@testcontainers/kafka</code></strong>. Notice three Node.js-specific details: (1) always pair a fresh per-test topic with <code>fromBeginning: true</code> AND await KafkaJS's <code>consumer.events.GROUP_JOIN</code> as an extra safety layer before producing, (2) always call <code>consumer.disconnect()</code>, <code>producer.disconnect()</code>, and <code>container.stop()</code> in <code>afterAll</code>/<code>finally</code> so Node's event loop does not hang after tests finish, and (3) always use <strong><code>container.getBootstrapServers()</code></strong> (do <em>not</em> hardcode port <code>9093</code> — in official <code>apache/kafka</code> images, port <code>9093</code> is the internal KRaft <code>CONTROLLER</code> listener, whereas <code>9093</code> was a Confluent-image convention in older Node wrappers) and verify on <code>testcontainers.com/modules/kafka/</code> whether your installed <code>@testcontainers/kafka</code> release supports the official <code>apache/kafka:4.4.0</code> image <em>(not executed in this lesson — requires Docker, <code>kafkajs</code>, and <code>@testcontainers/kafka</code> on your machine; the exact harness runs in Demo 3 below)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// test/integration/labflow-kafka.int.test.ts — Node.js + @testcontainers/kafka + KafkaJS</span>
import { describe, it, beforeAll, afterAll, expect } from 'vitest';
import { KafkaContainer, StartedKafkaContainer } from '@testcontainers/kafka';
import { Kafka, Partitioners } from 'kafkajs';
import { randomUUID } from 'node:crypto';

async function waitUntil(check: () =&gt; void | Promise&lt;void&gt;, timeoutMs = 10_000, intervalMs = 100): Promise&lt;void&gt; {
  const deadline = Date.now() + timeoutMs;
  let lastError: unknown;
  while (Date.now() &lt; deadline) {
    try {
      await check();
      return;
    } catch (err) {
      lastError = err;
      await new Promise((r) =&gt; setTimeout(r, intervalMs));
    }
  }
  throw lastError;
}

describe('LabFlow KafkaJS integration (Testcontainers)', () =&gt; {
  let container: StartedKafkaContainer;
  let kafka: Kafka;

  beforeAll(async () =&gt; {
    <span class="tok-comment">// Check whether your installed @testcontainers/kafka version supports the official apache/kafka image</span>
    <span class="tok-comment">// (older releases expect Confluent images) — see https://testcontainers.com/modules/kafka/</span>
    container = await new KafkaContainer('apache/kafka:4.4.0').start();
    const brokers = container.getBootstrapServers().split(',');
    kafka = new Kafka({ clientId: 'labflow-int-test', brokers });
  }, 60_000);

  afterAll(async () =&gt; {
    if (container) await container.stop();
  });

  it('routes poison pill to DLT without blocking the healthy booking behind it', async () =&gt; {
    const runId = randomUUID().slice(0, 8);
    const topic = 'labflow.bookings.' + runId;
    const dltTopic = topic + '-dlt';
    const groupId = 'labflow-test-group-' + runId;

    const admin = kafka.admin();
    await admin.connect();
    await admin.createTopics({
      topics: [
        { topic, numPartitions: 1, replicationFactor: 1 },
        { topic: dltTopic, numPartitions: 1, replicationFactor: 1 },
      ],
    });
    await admin.disconnect();

    const producer = kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner });
    const consumer = kafka.consumer({ groupId });
    const processedIds: string[] = [];
    const dltPayloads: string[] = [];

    await producer.connect();
    await consumer.connect();
    await consumer.subscribe({ topic, fromBeginning: true });

    <span class="tok-comment">// Wait until consumer joins group before asserting (eliminates startup race)</span>
    const joined = new Promise&lt;void&gt;((resolve) =&gt; {
      consumer.on(consumer.events.GROUP_JOIN, () =&gt; resolve());
    });

    await consumer.run({
      eachMessage: async ({ message }) =&gt; {
        const raw = message.value?.toString('utf8') ?? '';
        try {
          const ev = JSON.parse(raw);
          processedIds.push(ev.bookingId);
        } catch {
          await producer.send({ topic: dltTopic, messages: [{ key: message.key, value: raw }] });
          dltPayloads.push(raw);
        }
      },
    });
    await joined;

    try {
      await producer.send({
        topic,
        acks: -1,
        messages: [
          { key: 'BK-BAD', value: '{broken-json' },
          { key: 'BK-999', value: JSON.stringify({ bookingId: 'BK-999', status: 'BOOKING_CREATED' }) },
        ],
      });

      await waitUntil(() =&gt; {
        expect(dltPayloads).toHaveLength(1);
        expect(processedIds).toEqual(['BK-999']);
      });
    } finally {
      await consumer.disconnect();
      await producer.disconnect();
    }
  });
});</code></pre>

<h3>3. Testing asynchronous consumers: ban <code>Thread.sleep()</code>, defeat the <code>auto.offset.reset=latest</code> race, and poll with deadlines</h3>
<p>Think of checking a Kafka consumer with <code>Thread.sleep(2000)</code> like <strong>ordering food delivery, putting your phone in a drawer for 20 minutes without checking the tracker, and yelling "the restaurant lost my order!" if traffic took 21 minutes</strong> — while wasting 15 minutes staring at the wall whenever the driver arrives in 5. And think of the <strong><code>auto.offset.reset=latest</code></strong> startup trap like <strong>tuning into a live stream 35 seconds after the host already announced the giveaway code</strong>: you only see messages broadcast <em>after</em> you connect, so the earlier announcement is gone for good! Because Kafka decouples producer and consumer asynchronously, <code>producer.send()</code> finishing only means the <em>broker</em> appended the record; the consumer might process it 25 ms later on your MacBook, or 180 ms later during a garbage-collection pause on a busy GitHub Actions runner.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0 ms</span><span class="lz-t">Consumer boots (<code>latest</code>)</span><span class="lz-d">Test starts a consumer using Kafka 4.x's default <code>auto.offset.reset=latest</code> with no committed offset yet.</span></div>
  <div class="lz-step"><span class="lz-k">t = 10 ms</span><span class="lz-t"><code>producer.send()</code> runs early</span><span class="lz-d">Test writes the booking event to the broker at <strong>offset <code>0</code></strong>; log end advances to <code>1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">t = 45 ms</span><span class="lz-t"><code>JoinGroup</code> &rarr; <code>SyncGroup</code></span><span class="lz-d">Consumer finally joins the group and receives its partition assignment from the coordinator.</span></div>
  <div class="lz-step"><span class="lz-k">First fetch</span><span class="lz-t">Position = log end (<code>1</code>)</span><span class="lz-d">Because <code>latest</code> resolves at the end of the log, offset <code>0</code> is skipped forever and the test times out!</span></div>
</div>

<p>Two habits eliminate almost every flaky Kafka test:</p>
<ol>
  <li><strong>Always set <code>earliest</code> / <code>fromBeginning: true</code> on a fresh topic, AND wait for partition assignment as an extra safety layer:</strong> In Kafka 4.x, <code>auto.offset.reset</code> defaults to <strong><code>latest</code></strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Lesson 3.1</a>). Quick refresher on group startup (<a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Lesson 3.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>): <strong><code>JoinGroup</code></strong> is the step where the consumer asks the coordinator to join its group, and <strong><code>SyncGroup</code></strong> is the step where it receives its assigned partition list. If your test sends at <code>t=10 ms</code> while that handshake finishes at <code>t=45 ms</code>, <code>latest</code> starts reading at offset <code>1</code> and silently skips offset <code>0</code>. Even worse, in real Kafka the <code>latest</code> position is only resolved on the consumer's <strong>first fetch after partition assignment</strong>, so relying on <code>latest</code> + <code>waitForAssignment</code> alone still leaves a tiny race window! Follow Spring for Apache Kafka's recommendation: <strong>always configure <code>auto.offset.reset=earliest</code> (<code>fromBeginning: true</code> in KafkaJS) on a fresh topic, and wait for partition assignment (<code>ContainerTestUtils.waitForAssignment</code> / <code>consumer.events.GROUP_JOIN</code>) as an extra safety layer.</strong></li>
  <li><strong>Poll a condition with a deadline (Awaitility / <code>waitUntil</code>):</strong> Instead of sleeping a fixed duration, check the observable outcome (database row, <strong>committed offset</strong> — the bookmark for the next offset to read, <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a> — a DLT record for a <strong>poison pill</strong>, <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>, or a <code>CountDownLatch</code>) every 15–100 ms up to a generous ceiling (e.g., 5–10 seconds). Fast runs pass immediately on the second poll; occasional CI hiccups succeed without false failures!</li>
</ol>

<h4>Demo 1 (real runnable Java 21 simulation): <code>Thread.sleep()</code> vs. <code>auto.offset.reset=latest</code> race vs. Awaitility polling</h4>
<p>Run this pure Java 21 simulation (measured on macOS arm64, Java 21.0.9 — exact timings on your machine will vary) to see the exact flaky failure count and speedup across 20 runs with realistic CI latency spikes. Notice that <strong>Part B2 is a simplified model</strong>: it only illustrates sending after <code>JoinGroup</code>/<code>SyncGroup</code> finishes, whereas in real Kafka <code>latest</code> is not resolved until the consumer's first fetch after assignment — which is why <strong>Part B3 (<code>earliest</code> + fresh topic + <code>waitForAssignment</code>)</strong> is the pattern to use in real tests:</p>

<pre><code class="language-bash">java chay/kafka-6-4-test/01-mo-phong-sleep-vs-awaitility.java</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/kafka-6-4-test/01-mo-phong-sleep-vs-awaitility.java</span>
<span class="tok-comment">// Part B: consumer takes 45ms for JoinGroup/SyncGroup; test sends at 10ms</span>
int logEndAtJoin = (sendAtMs &lt; joinDelayMs) ? 1 : 0; <span class="tok-comment">// record offset=0 already written at 10ms</span>
int startOffsetLatestNoWait = logEndAtJoin;          <span class="tok-comment">// latest =&gt; jumps to offset=1, skips offset=0!</span>

<span class="tok-comment">// Part C: Awaitility-style polling checks every pollIntervalMs up to atMostMs</span>
for (int lat : latencies) {
    int polls = (int) Math.ceil((double) lat / pollIntervalMs);
    int observedMs = polls * pollIntervalMs;
    if (observedMs &lt;= atMostMs) {
        awaitPass++;
        awaitTotalMs += observedMs;
        awaitWastedMs += (observedMs - lat);
    }
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Môi trường: Mac OS X aarch64 | Java 21.0.9 | TRIALS=20 FIXED_SLEEP_MS=100 SPIKE_MS=180 POLL_INTERVAL_MS=15 AT_MOST_MS=400
Topic: labflow.bookings | 20 lượt chạy mô phỏng độ trễ consumer (mượt: 20-44ms, nhịp giật CI: 180ms)

=== PHẦN A: Thread.sleep cố định (vừa chậm vừa chập chờn) ===
  Thread.sleep(100ms): pass=16/20 | fail(flaky)=4 | tổng chờ=2000ms | thời gian ngủ thừa=1088ms
  Thread.sleep(400ms): pass=20/20 | fail(flaky)=0 | tổng chờ=8000ms | thời gian ngủ thừa=6768ms

=== PHẦN B: Cuộc đua khởi động consumer (auto.offset.reset=latest vs waitForAssignment) ===
  B1 [latest + KHÔNG waitForAssignment]: send=10ms &lt; join=45ms | consumer bắt đầu ở offset=1 | đọc được=0/1 -&gt; TIMEOUT (bỏ sót tin!)
  B2 [mô hình đơn giản hoá: latest + CÓ waitForAssignment]: join=45ms &lt; send=50ms | offset=0 | đọc=1/1 -&gt; PASS (Kafka thật vẫn còn khe hở trước lần fetch đầu!)
  B3 [KHUYÊN DÙNG: earliest + topic riêng + waitForAssignment]: send=10ms &lt; join=45ms | offset=0 | đọc=1/1 -&gt; PASS

=== PHẦN C: Awaitility (pollInterval=15ms, atMost=400ms) + waitForAssignment ===
  Awaitility(15ms/400ms): pass=20/20 | fail(flaky)=0 | tổng chờ=1320ms | ngủ thừa=88ms | tổng lượt hỏi=88
  So sánh tổng thời gian (cùng pass 20/20): Thread.sleep(400ms)=8000ms vs Awaitility=1320ms (nhanh hơn 6.1x)</div>

<p>Read those numbers side by side: <code>Thread.sleep(100ms)</code> fails <strong>4/20</strong> runs whenever CI spikes to 180 ms. Stretching it to <code>Thread.sleep(400ms)</code> stops the flakiness but wastes <strong>6,768 ms</strong> doing nothing across 20 tests. Condition-based polling (Awaitility) hits <strong>20/20 pass with 0 flaky</strong> in <strong>1,320 ms</strong> — <strong>6.1× faster</strong> than safe fixed sleep while cutting wasted waiting from 6,768 ms down to 88 ms!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Relying on <code>auto.offset.reset=latest</code> (even with <code>waitForAssignment</code> / <code>GROUP_JOIN</code>) in integration tests.</strong> As Part B1 proves, sending at <code>t=10 ms</code> while the consumer finishes <code>JoinGroup</code>/<code>SyncGroup</code> at <code>t=45 ms</code> makes <code>latest</code> start at offset <code>1</code> and skip offset <code>0</code> forever. Even if you wait for partition assignment first (simplified Part B2), real Kafka resolves <code>latest</code> only on the <strong>first fetch after assignment</strong>, leaving a small race window where an early record can still vanish! Always set <code>auto.offset.reset=earliest</code> (<code>fromBeginning: true</code> in KafkaJS) on a fresh topic, and keep <code>ContainerTestUtils.waitForAssignment</code> / <code>GROUP_JOIN</code> as an extra safety layer.</p></div>

<h3>4. Isolating tests on an append-only log: there is no <code>@Transactional</code> rollback for Kafka</h3>
<p>Think of PostgreSQL integration tests like <strong>writing on a whiteboard that wipes itself clean after every test (<code>ROLLBACK</code>)</strong>. Kafka is completely different: Kafka is a <strong>stone-carved ledger</strong>. Once Test 1 appends two booking records — or Test 2 appends a malformed poison pill — those bytes remain in the partition log! Reusing one static Testcontainers Kafka container across your test suite saves broker startup overhead for every test class (<a href="/courses/spring-boot/learn?lessonSlug=sb-11-4-testcontainers">Spring Boot 11.4</a>), but if two tests share the same topic carelessly, Test 2's leftovers silently contaminate or crash Test 3 — creating dreaded <strong>order-dependent flaky tests</strong>.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Strategy 1: Unique topic + unique <code>group.id</code> per test (Cleanest)</div><div class="lz-nsub">Create <code>labflow.bookings.&lt;runId&gt;</code> per test case. Zero cross-test leakage, safe for parallel runs and poison-pill tests. Ideal for Node.js/KafkaJS and dynamic listeners.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Strategy 2: Shared topic + unique <code>bookingId</code> / <code>x-test-run-id</code> header filter</div><div class="lz-nsub">Keeps Spring Boot's cached <code>ApplicationContext</code> and fixed <code>@KafkaListener(topics = "labflow.bookings")</code> fast. Each test stamps a unique correlation ID/key and asserts ONLY on its own booking ID (while keeping DLT routing enabled so poison pills never stall the shared listener!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Strategy 3: Dedicated topic/class for destructive &amp; retry-exhaustion tests</div><div class="lz-nsub">Tests that intentionally pause containers, test rebalance storms, or disable DLT routing must NEVER share a listener with healthy tests — isolate them in their own topic or test slice.</div></div></div>
</div>

<h4>Demo 2 (real runnable Node.js simulation): Cross-test log contamination vs. Topic isolation &amp; Correlation filtering</h4>
<p>Run this Node.js simulation (measured on macOS arm64, Node v22.23.3) to watch how 4 consecutive tests sharing 1 Kafka container fail catastrophically when unisolated — and how both Strategy 1 and Strategy 2 achieve 4/4 pass:</p>

<pre><code class="language-bash">node chay/kafka-6-4-test/02-mo-phong-co-lap-test-kafka.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-6-4-test/02-mo-phong-co-lap-test-kafka.mjs</span>
const topic = mode === 'unique-topic' ? 'labflow.bookings.' + tc.runId : 'labflow.bookings';
const groupId = mode === 'shared-naive' ? 'labflow-group-fresh-' + i : 'labflow-group-' + tc.runId;

for (const rec of batch) {
  if (mode === 'shared-header' &amp;&amp; rec.headers['x-test-run-id'] !== tc.runId) {
    <span class="tok-comment">// Skip records belonging to earlier tests via correlation header</span>
    commitNext(rec.offset + 1);
    continue;
  }
  ...
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Môi trường: darwin arm64 | Node v22.23.3 | SHUFFLE_ORDER=false | INJECT_POISON_IN_TEST2=true
1 container Kafka dùng chung cho 4 integration test (không có SQL ROLLBACK cho log)

=== CÁCH SAI: Chung topic labflow.bookings, consumer đọc từ đầu (earliest), không lọc ===
  [PASS] Test1_CreateBooking    | topic=labflow.bookings         | đọc=2 | hợp lệ=2/2 | DLT=0/0 | lọt rác=0
  [FAIL] Test2_PoisonPill       | topic=labflow.bookings         | đọc=3 | hợp lệ=2/0 | DLT=1/1 | lọt rác=2
  [FAIL] Test3_CancelBooking    | topic=labflow.bookings         | đọc=4 | hợp lệ=2/1 | DLT=0/0 | lọt rác=3 | CRASH vì poison pill của test khác!
  [FAIL] Test4_EquipmentReturn  | topic=labflow.bookings         | đọc=5 | hợp lệ=2/1 | DLT=0/0 | lọt rác=3 | CRASH vì poison pill của test khác!
  =&gt; Tổng kết: pass=1/4 | fail=3 | bản ghi lọt chéo=8 | crash do rác=2

=== CÁCH CHUẨN 1: Mỗi test một topic riêng (labflow.bookings.&lt;runId&gt;) + group riêng ===
  [PASS] Test1_CreateBooking    | topic=labflow.bookings.run-t1  | đọc=2 | hợp lệ=2/2 | DLT=0/0 | lọt rác=0
  [PASS] Test2_PoisonPill       | topic=labflow.bookings.run-t2  | đọc=1 | hợp lệ=0/0 | DLT=1/1 | lọt rác=0
  [PASS] Test3_CancelBooking    | topic=labflow.bookings.run-t3  | đọc=1 | hợp lệ=1/1 | DLT=0/0 | lọt rác=0
  [PASS] Test4_EquipmentReturn  | topic=labflow.bookings.run-t4  | đọc=1 | hợp lệ=1/1 | DLT=0/0 | lọt rác=0
  =&gt; Tổng kết: pass=4/4 | fail=0 | bản ghi lọt chéo=0 | crash do rác=0

=== CÁCH CHUẨN 2: Chung topic (tái dùng Spring context) + lọc header x-test-run-id ===
  [PASS] Test1_CreateBooking    | topic=labflow.bookings         | đọc=2 | hợp lệ=2/2 | DLT=0/0 | lọt rác=0
  [PASS] Test2_PoisonPill       | topic=labflow.bookings         | đọc=3 | hợp lệ=0/0 | DLT=1/1 | lọt rác=0
  [PASS] Test3_CancelBooking    | topic=labflow.bookings         | đọc=4 | hợp lệ=1/1 | DLT=0/0 | lọt rác=0
  [PASS] Test4_EquipmentReturn  | topic=labflow.bookings         | đọc=5 | hợp lệ=1/1 | DLT=0/0 | lọt rác=0
  =&gt; Tổng kết: pass=4/4 | fail=0 | bản ghi lọt chéo=0 | crash do rác=0</div>

<p><strong>How to read the Demo 2 columns:</strong> Each ratio uses <strong><code>actual/expected</code></strong>. For example, in <code>Test2_PoisonPill</code> under the unisolated approach, <code>hợp lệ=2/0</code> means the consumer unexpectedly processed <code>2</code> valid records left behind by <code>Test1</code> when <code>0</code> were expected, <code>DLT=1/1</code> means <code>1</code> poison pill reached the DLT as expected, and <code>lọt rác=2</code> counts how many leaked records belonging to other tests were accidentally read from the shared topic.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Annotating a Kafka <code>@SpringBootTest</code> method with <code>@Transactional</code> hoping it cleans up state.</strong> Two things go wrong at once: first, Kafka ignores SQL transactions completely (your events stay in the broker log); second, the test method's uncommitted database inserts live inside the test thread's transaction, so your <code>@KafkaListener</code> running on a separate Spring container thread <strong>cannot see the prerequisite rows you inserted in <code>@BeforeEach</code></strong>! Never put <code>@Transactional</code> on async Kafka integration tests — commit setup rows cleanly and isolate each test by unique IDs/topics or explicit cleanup in <code>@AfterEach</code>.</p></div>

<h3>5. Testing the full pipeline (Ordering, Idempotency &amp; DLT) — and catching mutations that mocks miss</h3>
<p>Writing a Testcontainers test that only checks "I sent <code>hello</code> and read <code>hello</code>" wastes container startup time. Every production Kafka service in LabFlow deserves <strong>four high-signal integration tests</strong>:</p>
<ol>
  <li><strong>Happy path + committed offset:</strong> verify the event reaches the consumer, updates the database/downstream store, <em>and</em> advances the group's committed offset. Remember from <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a>: a committed offset is always the offset of the <strong>next</strong> record to read, so after processing 1 record at offset <code>0</code>, the committed offset becomes <code>1</code>.</li>
  <li><strong>Per-key partition ordering:</strong> send <code>BOOKING_CREATED (v1)</code> then <code>BOOKING_CANCELLED (v2)</code> with the same <code>bookingId</code> key across a multi-partition topic and assert final DB state is <code>BOOKING_CANCELLED</code>.</li>
  <li><strong>At-least-once idempotency (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>):</strong> publish the exact same <code>eventId</code> twice and assert exactly <strong>1</strong> side effect (1 email / 1 row) and <code>1</code> duplicate safely skipped.</li>
  <li><strong>Negative test — poison pill &rarr; DLT (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>):</strong> send a corrupted JSON byte sequence followed immediately by a valid booking on the same partition; assert the corrupted record lands in <code>labflow.bookings-dlt</code> with <code>kafka_dlt-exception-fqcn</code> header AND the healthy booking behind it completes cleanly!</li>
</ol>

<h4>Real Admin API &amp; Spring DLT checks (committed offset + poison pill &rarr; DLT)</h4>
<p>To verify committed offset progress against a real Testcontainers broker (item 1 above), query the broker's Admin API inside your <code>await()</code> / <code>waitUntil()</code> check — after consuming 1 record at offset <code>0</code>, the group's committed offset must equal <code>1</code> <em>(not executed in this lesson — requires Docker and KafkaJS/Java client on your machine; equivalent offset check runs in Demo 3 Test 1 below)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Node.js / KafkaJS — checking committed offset via Admin API (offset 0 consumed =&gt; committed = 1)</span>
const admin = kafka.admin();
await admin.connect();
try {
  await waitUntil(async () =&gt; {
    const offsets = await admin.fetchOffsets({ groupId, topics: [topic] });
    const p0 = offsets[0].partitions.find((p) =&gt; p.partition === 0);
    expect(Number(p0?.offset)).toBe(1); <span class="tok-comment">// committed offset = NEXT offset to read (0 consumed =&gt; 1)</span>
  });
} finally {
  await admin.disconnect();
}

<span class="tok-comment">// Equivalent in Java (AdminClient):</span>
<span class="tok-comment">// var offsets = adminClient.listConsumerGroupOffsets(groupId).partitionsToOffsetAndMetadata().get();</span>
<span class="tok-comment">// assertThat(offsets.get(new TopicPartition("labflow.bookings", 0)).offset()).isEqualTo(1L);</span></code></pre>

<p>And on the Spring Boot side, here is a concise Testcontainers test for item 4 (<strong>poison pill &rarr; DLT</strong>) using <code>KafkaTestUtils.getSingleRecord</code> to assert the real Java <code>kafka_dlt-exception-fqcn</code> header (the full multi-partition ordering test and Spring + Node.js suite are practiced hands-on in <a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">Lab 6.5</a>) <em>(not executed in this lesson — requires Docker and Maven/Spring dependencies on your machine)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// Spring Boot DLT test — reads labflow.bookings-dlt and asserts the Java kafka_dlt-exception-fqcn header</span>
@Test
void poisonPill_routesToDltWithJavaExceptionHeader() {
    <span class="tok-comment">// Send corrupted JSON bytes using a raw String producer so it bypasses JSON serialization</span>
    rawStringKafkaTemplate.send("labflow.bookings", "BK-POISON", "{broken-json");

    var props = KafkaTestUtils.consumerProps(KAFKA.getBootstrapServers(), "dlt-verifier", "true");
    props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
    try (var dltConsumer = new DefaultKafkaConsumerFactory&lt;String, String&gt;(
            props, new StringDeserializer(), new StringDeserializer()).createConsumer()) {
        dltConsumer.subscribe(List.of("labflow.bookings-dlt"));

        ConsumerRecord&lt;String, String&gt; dltRecord =
            KafkaTestUtils.getSingleRecord(dltConsumer, "labflow.bookings-dlt", Duration.ofSeconds(10));

        Header fqcn = dltRecord.headers().lastHeader("kafka_dlt-exception-fqcn");
        assertThat(fqcn).isNotNull();
        <span class="tok-comment">// Real Spring Kafka writes a Java fully-qualified class name (e.g. DeserializationException / JsonParseException)</span>
        assertThat(new String(fqcn.value(), StandardCharsets.UTF_8)).contains("Exception");
    }
}</code></pre>

<h4>Demo 3 (real runnable native TypeScript simulation): Full 4-test suite + Mutation Check (Mocks vs. Broker-backed tests)</h4>
<p>Run this native TypeScript file directly on Node 22+ (measured on macOS arm64, Node v22.23.3 — uses real <code>node:assert/strict</code> and an async <code>waitUntil()</code> polling helper). Both the <strong>mock-only tests</strong> (<code>runMockOnlyTests</code>, which assert on a mocked producer spy and a happy-path handler call) and the <strong>4 broker-backed integration tests</strong> genuinely execute against the same mutated code. Watch how two real bugs — <strong><code>M1</code></strong> (dropping the partition key) and <strong><code>M2</code></strong> (disabling DLT routing) — pass the real mock tests <code>2/2</code> while the broker-backed suite catches both red-handed! <em>(Note: in this Node/TS simulation, setting <code>kafka_dlt-exception-fqcn</code> to <code>'SyntaxError'</code> mimics Spring's DLT header convention; in real Spring Kafka, as shown above, the header value is a Java fully-qualified class name.)</em></p>

<pre><code class="language-bash">node chay/kafka-6-4-test/03-mo-phong-kiem-consumer-dlt-idempotency.ts</code></pre>

<pre><code class="language-typescript"><span class="tok-comment">// Excerpt from chay/kafka-6-4-test/03-mo-phong-kiem-consumer-dlt-idempotency.ts</span>
<span class="tok-comment">// Test 4: Poison pill -&gt; DLT, healthy record behind it must NOT stall</span>
broker.produce(topic, 'BK-POISON', '{invalid-json');
broker.produce(topic, 'BK-953', JSON.stringify({ eventId: 'ev-4', bookingId: 'BK-953', version: 1, status: 'BOOKING_CREATED' }));
await waitUntil(() =&gt; {
  assert.equal(db.get('BK-953'), 'BOOKING_CREATED', 'Tin sạch BK-953 bị kẹt sau poison pill!');
  assert.equal(broker.getRecords(dlt).length, 1, 'Chưa thấy bản ghi lỗi trong DLT');
}, { timeoutMs: 200, intervalMs: 15 });
const dltRec = broker.getRecords(dlt)[0];
<span class="tok-comment">// Simulated header value ('SyntaxError' in JS; real Spring Kafka writes a Java FQCN)</span>
assert.equal(dltRec.headers['kafka_dlt-exception-fqcn'], 'SyntaxError');</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Môi trường: darwin arm64 | Node v22.23.3 | MUTATION=none | WAIT_TIMEOUT_MS=400

=== Chạy bộ 4 Integration Test (MUTATION=none) ===
  [PASS] 1. Happy path + waitUntil + committed offset (status=BOOKING_CREATED | committed=1 | chờ=58ms)
  [PASS] 2. Giữ thứ tự theo bookingId (v1 CREATED -&gt; v2 CANCELLED) (cùng partition=0 | trạng thái cuối=BOOKING_CANCELLED)
  [PASS] 3. Consumer idempotent khi giao trùng cùng eventId (emailsSent=1 | duplicatesSkipped=1)
  [PASS] 4. Poison pill sang DLT, tin sạch phía sau không bị kẹt (DLT=1 (header mô phỏng=SyntaxError) | BK-953=BOOKING_CREATED)
  =&gt; Kết quả: pass=4/4 | fail=0

=== Kiểm thử đột biến (Mutation Check): Mock-only vs Integration Test ===
  -- Cài đột biến M1 (bỏ key khi gửi -&gt; mất thứ tự trên 2 partition):
  [PASS] 1. Happy path + waitUntil + committed offset (status=BOOKING_CREATED | committed=1 | chờ=70ms)
  [FAIL] 2. Giữ thứ tự theo bookingId (v1 CREATED -&gt; v2 CANCELLED) -&gt; Thứ tự bị đảo: DB đang là BOOKING_CREATED (p1=1, p2=0)
  [PASS] 3. Consumer idempotent khi giao trùng cùng eventId (emailsSent=1 | duplicatesSkipped=1)
  [PASS] 4. Poison pill sang DLT, tin sạch phía sau không bị kẹt (DLT=1 (header mô phỏng=SyntaxError) | BK-953=BOOKING_CREATED)
     Mock-only (chạy thật): pass=2/2, fail=0 (XANH — bỏ sót bug!) | Integration Test: pass=3/4, fail=1 (BẮT ĐƯỢC BUG)

  -- Cài đột biến M2 (quên định tuyến poison pill sang DLT -&gt; kẹt partition):
  [PASS] 1. Happy path + waitUntil + committed offset (status=BOOKING_CREATED | committed=1 | chờ=63ms)
  [PASS] 2. Giữ thứ tự theo bookingId (v1 CREATED -&gt; v2 CANCELLED) (cùng partition=0 | trạng thái cuối=BOOKING_CANCELLED)
  [PASS] 3. Consumer idempotent khi giao trùng cùng eventId (emailsSent=1 | duplicatesSkipped=1)
  [FAIL] 4. Poison pill sang DLT, tin sạch phía sau không bị kẹt -&gt; Tin sạch BK-953 bị kẹt sau poison pill!
     Mock-only (chạy thật): pass=2/2, fail=0 (XANH — bỏ sót bug!) | Integration Test: pass=3/4, fail=1 (BẮT ĐƯỢC BUG)</div>

<div class="callout ok"><p><strong>Go deeper in the <a href="/courses/testing">Testing course</a>:</strong> Kafka integration tests sit on top of core testing fundamentals taught in full detail there — <a href="/courses/testing/learn?lessonSlug=tst-2-1-async">2.1 — Testing async code</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-3-testcontainers">4.3 — Testcontainers for Node</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-4-co-lap">4.4 — Test isolation</a>, <a href="/courses/testing/learn?lessonSlug=tst-8-2-mutation">8.2 — Mutation testing</a>, <a href="/courses/testing/learn?lessonSlug=tst-8-3-flaky">8.3 — Finding and fixing flaky tests</a>, and <a href="/courses/testing/learn?lessonSlug=tst-9-1-github-actions">9.1 — Running tests in GitHub Actions</a>.</p></div>

<h3>6. "What if…", production evidence, real lessons from <code>cuongthai.com</code>, and the attacker's angle</h3>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">What if 1</span><span class="lz-t">CI runner runs out of RAM?</span><span class="lz-d">Starting Kafka + PostgreSQL + Redis per test class can exhaust RAM-constrained CI runners. Share ONE static container per JVM/suite, use <code>apache/kafka-native:4.4.0</code>, and keep unit tests separate from integration tests.</span></div>
  <div class="lz-step"><span class="lz-k">What if 2</span><span class="lz-t">Node test runner hangs after pass?</span><span class="lz-d">KafkaJS keeps open TCP sockets and timers until <code>consumer.disconnect()</code> and <code>producer.disconnect()</code> run in <code>finally</code>/<code>afterAll</code> — even when a test throws!</span></div>
  <div class="lz-step"><span class="lz-k">What if 3</span><span class="lz-t">Broker tag or auto-create drifts from prod?</span><span class="lz-d">Two distinct risks: (a) using <code>apache/kafka:latest</code> lets broker version/behavior drift from production — always pin the exact tag (<code>apache/kafka:4.4.0</code>); (b) Kafka's default <code>auto.create.topics.enable=true</code> hides missing-topic failures when production disables it — set <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE=false</code> in test containers and create topics explicitly.</span></div>
  <div class="lz-step"><span class="lz-k">What if 4</span><span class="lz-t">Test reads real <code>.env</code> credentials?</span><span class="lz-d">If a fallback picks up staging/production <code>KAFKA_BROKERS</code> from <code>.env</code>, test runs inject fake orders into live consumers! Enforce Testcontainers or a mandatory test sandbox with zero production keys.</span></div>
</div>

<h4>Real production evidence &amp; lessons from <code>cuongthai.com</code></h4>
<ul>
  <li><strong>Cloudflare on topic contracts &amp; consumer health (official engineering blogs):</strong>
    <ul>
      <li><em>What Cloudflare reported (19/07/2022, "Using Apache Kafka to process 1 trillion inter-service messages"):</em> running Kafka in production since 2014 across 14 clusters (~330 nodes, multiple data centers) for over 1 trillion inter-service messages, enforcing one Protobuf message type per topic on its Messagebus cluster, standardizing a Go client wrapper over Sarama, and building a connector framework on Kafka Connect. <em>Lesson takeaway for testing:</em> to keep that kind of per-topic contract from breaking as teams evolve services, pair schema checks with broker-backed integration tests so producer changes cannot silently break downstream consumers.</li>
      <li><em>What Cloudflare reported (24/01/2023, "Intelligent, automatic restarts for unhealthy Kafka consumers"):</em> on Kubernetes, naive liveness checks only verified that a consumer was still connected to the broker, so stuck consumers still appeared "healthy"; Cloudflare changed liveness checks to track committed offset/lag progress and restart stalled consumers automatically. <em>Lesson takeaway for testing:</em> assert <strong>real side effects and committed offset progress</strong> (as in Demo 3 Test 1 and the Admin API check above), never just "consumer connected without error."</li>
    </ul>
  </li>
</ul>

<div class="note-ct"><strong>Real-world incidents:</strong> Test traffic<ul><li><strong>

 hitting real production infrastructure:</strong> Running dev/test on a personal machine with real Cloudflare R2 keys left test files in the production bucket, and an automated run sent real report emails to fake addresses causing dozens of bounces. The fix was mandatory sandbox isolation for tests. With Kafka, the exact same mistake — accidentally loading a real broker address from <code>.env</code> during tests — floods production topics with bogus events. Testcontainers gives each test run an isolated throwaway broker on a random local port so test data stays out of production.</li>
    <li><strong>18/08/2026 — "Green build does not mean runnable app":</strong> Building the backend with the wrong Dockerfile (Alpine/musl paired with a glibc Prisma engine) passed build, push, and swap cleanly, then crash-looped the API with 502 errors for ~7 minutes. Unit tests with mocks give that exact same false sense of safety for Kafka; only running the real serialized payload through a real broker container proves your wiring actually survives contact with reality.</li>
  </ul>
</div>

<h4>Attacker's angle (hypothetical scenarios &amp; concrete defenses)</h4>
<div class="callout warn">
  <p><strong>Hypothetical scenario A — Hardcoded staging SASL credentials in test configs:</strong> Instead of Testcontainers, a team points <code>application-test.yml</code> or <code>.env.test</code> at a shared staging Kafka cluster and commits a SASL username/password (or leaks it in CI logs). An attacker who obtains that repository or log dump gains direct access to publish forged events (e.g., fake <code>PaymentSucceeded</code>) or read sensitive topics on staging. <strong>Defense:</strong> run ephemeral local Testcontainers with zero real credentials in tests, enable secret scanning in CI, and restrict broker accounts with least-privilege ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</p>
  <p><strong>Hypothetical scenario B — Untested poison pill causing partition Denial of Service (DoS):</strong> A team only writes happy-path Kafka tests. An attacker discovers an API endpoint whose raw user input flows into a Kafka event field without strict validation and sends a crafted malformed payload. Without a negative Testcontainers test proving poison-pill routing to DLT (Demo 3 Test 4), the consumer enters an infinite retry loop and freezes the entire partition for legitimate users. <strong>Defense:</strong> make negative poison-pill &rarr; DLT and strict schema-validation tests mandatory gates on every pull request.</p>
</div>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Two-tier test pipeline in CI:</strong> Fast pure unit tests (<code>mvn test</code> / <code>npm run test:unit</code>) run in seconds on every commit; Testcontainers Kafka integration tests (<code>mvn verify</code> / <code>npm run test:int</code>) run as a required pull-request check on GitHub Actions (whose Ubuntu runners include Docker out of the box — see <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1</a>).</li>
  <li><strong>One shared container + fast native image:</strong> Companies avoid starting 20 Kafka containers in one build by sharing a single static <code>KafkaContainer</code> (<code>@ImportTestcontainers</code> in Spring Boot or global setup in Vitest) and switching to <code>apache/kafka-native:4.4.0</code> to cut broker boot time dramatically.</li>
  <li><strong>Strict "Zero <code>Thread.sleep</code>" PR review rule:</strong> Code reviewers reject fixed sleeps in Kafka tests on sight and require Awaitility / <code>waitUntil</code> with explicit failure messages plus <code>waitForAssignment</code> / <code>GROUP_JOIN</code> guards.</li>
  <li><strong>Four-case PR checklist for every new Kafka consumer:</strong> (1) happy path + DB/offset progress, (2) same-key ordering on ≥ 2 partitions, (3) duplicate redelivery idempotency, and (4) poison pill &rarr; DLT without stalling healthy records behind it. Multi-service cluster and pod-level test environments are explored further in <a href="/courses/kubernetes">Kubernetes</a> (covered in depth there) and <a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">Lab 6.5</a>.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "Why isn't mocking <code>KafkaTemplate</code> or KafkaJS enough, and why is <code>Thread.sleep(2000)</code> bad in Kafka tests?"</strong>
    <ul>
      <li><em>Model answer:</em> Mocks skip serialization, key partitioning, offset tracking, and error/DLT wiring — bugs in those layers pass mocks silently. <code>Thread.sleep(2000)</code> is both slow (wastes ~1.9 s when the consumer finishes in 50 ms) and flaky (fails whenever CI pauses longer than 2 s). Use Testcontainers with condition-based polling (Awaitility / <code>waitUntil</code>).</li>
      <li><em>Follow-up "why":</em> "Why not just increase <code>Thread.sleep</code> to 10 seconds so it never fails?" &rarr; Assume a suite of 50 tests: 50 × 10 s = 500 s (over 8 minutes) spent doing nothing but sleeping, so developers stop running tests locally!</li>
      <li><em>Common mistake:</em> Saying "we need Testcontainers to test everything" — forgetting that pure business logic still belongs in millisecond unit tests.</li>
    </ul>
  </li>
  <li><strong>Junior — "My Kafka integration test passes 100% on my laptop but randomly times out on GitHub Actions. What is the first bug you check?"</strong>
    <ul>
      <li><em>Model answer:</em> First check the <strong>consumer startup race with <code>auto.offset.reset=latest</code></strong> (Kafka 4.x default): on a slower CI machine, the test calls <code>producer.send()</code> before the consumer finishes <code>JoinGroup</code>/<code>SyncGroup</code>, so the consumer starts at the end of the log and misses the record completely. Even waiting for assignment with <code>latest</code> leaves a small gap before the first fetch — so always set <code>auto.offset.reset=earliest</code> (<code>fromBeginning: true</code> in KafkaJS) on a fresh unique topic, and add <code>ContainerTestUtils.waitForAssignment</code> / <code>consumer.events.GROUP_JOIN</code> as an extra safety layer.</li>
      <li><em>Follow-up "why":</em> "What if it still times out even with <code>earliest</code>?" &rarr; Check whether a poison pill from an earlier test stalled the shared topic, or whether a <code>@Transactional</code> annotation hid uncommitted setup rows from the listener thread.</li>
      <li><em>Common mistake:</em> Blaming Docker or blindly bumping timeouts from 5 s to 60 s without fixing the startup race.</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 years) — "Compare <code>@EmbeddedKafka</code> and Testcontainers Kafka. If you reuse one Kafka container across 30 tests, how do you isolate them since Kafka has no SQL <code>ROLLBACK</code>?"</strong>
    <ul>
      <li><em>Model answer:</em> <code>@EmbeddedKafka</code> runs real broker code (TCP &amp; KRaft in <code>spring-kafka</code> 3.x+) inside the test JVM — fast startup, but it is not the production container image, shares classpath/JVM with the app, pins the broker version to <code>spring-kafka-test</code>, differs in listener config from containers, and is awkward for non-JVM services like Node.js or Go. Testcontainers runs the exact production KRaft image (<code>apache/kafka:4.4.0</code>) on a random port for any language. Because Kafka logs are append-only and never roll back, I isolate tests either by creating a unique topic + <code>group.id</code> per test (cleanest for Node.js/dynamic listeners) or — when reusing a cached Spring context with a fixed <code>@KafkaListener</code> topic — by stamping each test with a unique <code>bookingId</code> / <code>x-test-run-id</code> header, asserting only on that ID, and isolating destructive/non-DLT tests into separate topics.</li>
      <li><em>Follow-up "why":</em> "Why does putting <code>@Transactional</code> on the test method break a <code>@KafkaListener</code> test?" &rarr; The listener runs on a different thread/connection, so it cannot read uncommitted rows from the test thread's transaction.</li>
      <li><em>Common mistake:</em> Trying to delete and recreate the same topic name rapidly between tests (topic deletion in Kafka is asynchronous and causes flaky <code>TopicExistsException</code> / metadata races).</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years) — "How do you design a fast, trustworthy CI test strategy for a multi-service Spring Boot + Node.js + PostgreSQL + Kafka system?"</strong>
    <ul>
      <li><em>Model answer:</em> Split into three fast feedback loops: (1) millisecond pure unit tests for domain rules and schema parsers; (2) per-service Testcontainers integration tests sharing one static <code>apache/kafka-native:4.4.0</code> + PostgreSQL container per suite, verifying serialization contracts, per-key ordering on ≥ 2 partitions, duplicate redelivery idempotency, and poison-pill &rarr; DLT routing; (3) schema compatibility checks (Lesson 5.3) in CI so Spring and Node.js never drift on JSON/Avro/Protobuf fields. Keep PR feedback short by reusing containers and running separate CI jobs in parallel.</li>
      <li><em>Follow-up "why":</em> "What can Testcontainers still NOT prove?" &rarr; Multi-broker failure modes (<code>RF=3</code> leader failover, ISR shrink, network partitions, disk full) and sustained production throughput/lag — those require staging load/chaos drills and production observability (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>, <a href="/courses/incident-response">Incident Response</a> — covered in depth there).</li>
      <li><em>Common mistake:</em> Spinning up an entire multi-service end-to-end Docker stack on every PR — resulting in slow, flaky pipelines nobody trusts.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Simulate a heavier CI jitter spike (Demo 1 — Java):</strong> Run <code>TRIALS=20 FIXED_SLEEP_MS=220 SAFE_SLEEP_MS=500 SPIKE_MS=260 POLL_INTERVAL_MS=20 AT_MOST_MS=500 java chay/kafka-6-4-test/01-mo-phong-sleep-vs-awaitility.java</code>. Predict before running: does <code>Thread.sleep(220ms)</code> still fail on spikes, and how much faster is Awaitility than <code>Thread.sleep(500ms)</code>?</li>
    <li><strong>Expose order-dependent flaky tests (Demo 2 — Node.js):</strong> Run <code>SHUFFLE_ORDER=true INJECT_POISON_IN_TEST2=true node chay/kafka-6-4-test/02-mo-phong-co-lap-test-kafka.mjs</code> so <code>Test2_PoisonPill</code> executes <em>first</em>. Observe how many healthy tests crash under the naive shared-topic setup versus Strategy 1 and Strategy 2.</li>
    <li><strong>Run individual mutations on the TypeScript suite (Demo 3 — TypeScript):</strong> Run <code>MUTATION=M1 node chay/kafka-6-4-test/03-mo-phong-kiem-consumer-dlt-idempotency.ts</code> and then <code>MUTATION=M2 node chay/kafka-6-4-test/03-mo-phong-kiem-consumer-dlt-idempotency.ts</code>. Explain in your own words which exact test fails in each run and why a mocked producer test would have stayed green.</li>
    <li><strong>Optional (on your machine with Docker):</strong> Check whether your local Docker engine can pull <code>apache/kafka-native:4.4.0</code> (or <code>apache/kafka:4.4.0</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>) and note the startup time difference for <a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">Lab 6.5</a>.</li>
  </ol>
  <p><strong>Done when:</strong> In Task 1, you observe <code>Thread.sleep(220ms)</code> failing <code>4/20</code> while Awaitility passes <code>20/20</code> in <code>1680ms</code> (<code>6.0x</code> faster than <code>Thread.sleep(500ms)</code>); in Task 2, shuffling order raises naive <code>crash do rác</code> from <code>2</code> to <code>3</code> while both proper isolation strategies pass <code>4/4</code>; and in Task 3, <code>MUTATION=M1</code> fails strictly Test 2 while <code>MUTATION=M2</code> fails strictly Test 4 (<code>pass=3/4 | fail=1</code> each).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Testcontainers Kafka</span><span class="v">Module (<code>org.testcontainers.kafka.KafkaContainer</code> / <code>@testcontainers/kafka</code>) that boots a real ephemeral Kafka KRaft container on a random port and cleans it up via Ryuk.</span></div>
  <div class="kv"><span class="k">@EmbeddedKafka</span><span class="v">In-process real Kafka broker from <code>spring-kafka-test</code> (TCP &amp; KRaft in 3.x+); fast for Spring slices, but not the production image, shares classpath/JVM, ties broker version to <code>spring-kafka-test</code>, differs in listener config, and is awkward for non-JVM services.</span></div>
  <div class="kv"><span class="k">Awaitility / waitUntil()</span><span class="v">Condition-based polling helpers that repeatedly check an assertion at short intervals until it passes or hits a deadline — replacing brittle <code>Thread.sleep()</code>.</span></div>
  <div class="kv"><span class="k">Flaky test</span><span class="v">A test that passes and fails randomly without code changes — commonly caused in Kafka by fixed sleeps, startup races, or shared-topic log pollution.</span></div>
  <div class="kv"><span class="k">Consumer Assignment Race</span><span class="v">Producing a test event before the consumer finishes <code>JoinGroup</code> while <code>auto.offset.reset=latest</code> is active, causing the consumer to skip the event forever.</span></div>
  <div class="kv"><span class="k">Log Isolation</span><span class="v">Keeping integration tests from colliding on an append-only Kafka log (no SQL <code>ROLLBACK</code>) via unique topics per test or correlation headers/IDs.</span></div>
  <div class="kv"><span class="k">Mutation Check</span><span class="v">Deliberately injecting a small bug (e.g., dropping partition key or disabling DLT) to prove your test suite actually fails instead of giving false green signals.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Mocking <code>KafkaTemplate</code> or KafkaJS skips serialization, partition keys, offset commits, and DLT routing — real broker integration tests catch bugs mocks never see.</li>
  <li>Use <strong>Testcontainers Kafka</strong> (<code>org.testcontainers.kafka.KafkaContainer</code> / <code>@testcontainers/kafka</code> pinned to <code>apache/kafka:4.4.0</code> or <code>apache/kafka-native:4.4.0</code>) as your default integration test broker across both Java and Node.js; treat <code>@EmbeddedKafka</code> as a JVM-only fallback.</li>
  <li>Ban fixed <code>Thread.sleep()</code> / <code>setTimeout()</code>: use <strong>Awaitility</strong> (Java) or <strong><code>waitUntil()</code></strong> (Node.js) to make async consumer tests both faster and flake-free.</li>
  <li>Always defeat the <code>auto.offset.reset=latest</code> startup race by configuring <code>earliest</code> (<code>fromBeginning: true</code>) on a fresh unique topic and adding <code>ContainerTestUtils.waitForAssignment</code> / <code>consumer.events.GROUP_JOIN</code> as an extra safety layer.</li>
  <li>Kafka has no <code>@Transactional</code> rollback: isolate tests on a shared container via unique topics + <code>group.id</code> per test, or correlation IDs/headers when reusing a Spring context.</li>
  <li>Every production consumer needs four integration checks: happy path + offset progress, per-key ordering, duplicate idempotency, and poison pill &rarr; DLT without stalling healthy records.</li>
</ul>

<a class="link-card" href="https://java.testcontainers.org/modules/kafka/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Testcontainers for Java — Kafka Module</span><span class="lc-sub">Official reference for org.testcontainers.kafka.KafkaContainer (apache/kafka KRaft) and ConfluentKafkaContainer.</span></span>
</a>
<a class="link-card" href="https://testcontainers.com/modules/kafka/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Testcontainers — Kafka Module (Multi-language &amp; Node.js)</span><span class="lc-sub">Overview and links for Java, Node.js (@testcontainers/kafka), Go, and Python Kafka modules.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka — Reference Documentation</span><span class="lc-sub">Official docs covering Testing Applications, @EmbeddedKafka, and ContainerTestUtils.waitForAssignment.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Documentation</span><span class="lc-sub">Authoritative broker/consumer configs including auto.offset.reset, KRaft mode, and topic lifecycle.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟨</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation</span><span class="lc-sub">Consumer events (GROUP_JOIN), Partitioners.DefaultPartitioner, and clean disconnect APIs for Node.js tests.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, automatic restarts for unhealthy Kafka consumers (2023)</span><span class="lc-sub">Why verifying committed offset progress matters far more than merely checking broker connectivity.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.4 · Kafka với Spring Boot và Node.js</span>
<h2>Broker Kafka thật trong Testcontainers bắt gọn lỗi thứ tự, giải tuần tự và DLT mà bộ test mock âm thầm cho qua</h2>
<p class="lead">Qua <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>, bạn đã nối cả hai dịch vụ Spring Boot và Node.js của LabFlow vào Apache Kafka — đủ từ <code>KafkaTemplate</code>, <code>@KafkaListener</code>, <code>@RetryableTopic</code>, DLT cho tới tắt êm KafkaJS. Giờ là chốt kiểm trước khi deploy: làm sao <strong>chứng minh</strong> hệ thống chạy đúng mà không phải bấm tay từng lệnh? Trong bài này bạn sẽ chạy <strong>broker Apache Kafka 4.x KRaft thật</strong> trong test bằng <strong>Testcontainers</strong> (cả Java/Spring Boot lẫn Node.js), so sánh sòng phẳng với <strong><code>@EmbeddedKafka</code></strong> và mock, kiểm <strong>consumer bất đồng bộ (asynchronous consumer)</strong> không dùng <code>Thread.sleep()</code>, cô lập test trên nhật ký chỉ-ghi-nối khi không có SQL rollback, và tự tay chạy 3 mô phỏng Java &amp; Node.js/TypeScript để thấy rõ từng bẫy.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-11-4-testcontainers">Spring Boot 11.4 — Test tích hợp với Testcontainers</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-3-testcontainers">Testing 4.3 — Testcontainers cho Node</a> và <a href="/courses/docker/learn?lessonSlug=dk-13-3-db-that-cho-test">Docker 13.3 — Dịch vụ thật cho test</a>: bạn đã biết Testcontainers là gì, container dọn dẹp Ryuk hoạt động ra sao, cách dùng <code>@ServiceConnection</code> và container tĩnh <code>@ImportTestcontainers</code> trong Spring Boot cũng như <code>globalSetup</code>/<code>provide</code>/<code>inject</code> của Vitest cho PostgreSQL. Bài này <strong>không</strong> giảng lại cách dựng PostgreSQL hay khái niệm nền Testcontainers — thay vào đó ta đi thẳng vào <strong>những điểm khó riêng của Apache Kafka khi test</strong>: module Kafka của Testcontainers (<code>apache/kafka:4.4.0</code> KRaft &amp; cổng động), đánh đổi của <code>@EmbeddedKafka</code>, đợi consumer bất đồng bộ (Awaitility / <code>waitUntil</code>), cuộc đua khởi động <code>auto.offset.reset=latest</code>, và bài toán cô lập nhật ký khi không có <code>@Transactional</code> rollback.</p></div>

<h3>1. Vì sao mock <code>KafkaTemplate</code> hay KafkaJS giấu chết lỗi thật — và bản đồ 4 tầng kiểm thử Kafka</h3>
<p>Hãy hình dung việc mock client Kafka trong unit test giống như <strong>kiểm tra kho giao hàng bằng cách xem nhân viên có viết địa chỉ lên giấy nhớ hay không</strong> — mà chẳng bao giờ đặt thùng hàng lên băng chuyền, quét mã vạch, hay xem nó rơi lên đúng chiếc xe tải nào. Khi bạn mock <code>kafkaTemplate.send(...)</code> hay <code>producer.send(...)</code>, bài test chỉ chứng minh đúng một chuyện: <em>"hàm của tôi có gọi phương thức đó với tham số này"</em>. Nó hoàn toàn mù trước bốn nhóm lỗi hay làm sập production nhất:</p>
<ul>
  <li><strong>Lệch tuần tự hoá / giải tuần tự hoá (Serialization / Deserialization):</strong> quên tắt header <code>__TypeId__</code> của Spring (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>) hay ép kiểu bừa mảng <code>Buffer</code> trong TypeScript (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>) không bao giờ nổ khi mock truyền thẳng đối tượng trong RAM.</li>
  <li><strong>Lỗi khoá chia partition &amp; thứ tự (Key partitioning &amp; ordering):</strong> truyền nhầm <code>null</code> làm key (hoặc để KafkaJS <code>LegacyPartitioner</code> băm lệch với <code>murmur2</code> của Java) làm <code>BOOKING_CREATED</code> và <code>BOOKING_CANCELLED</code> rơi vào hai partition khác nhau — mock không hề có khái niệm partition!</li>
  <li><strong>Khởi động consumer group, offset và <code>AckMode</code>:</strong> mặc định <code>auto.offset.reset=latest</code> bỏ sót tin đầu tiên, sai chế độ ghi nhận <strong>committed offset</strong> (mốc lưu vị trí bản ghi <em>kế tiếp</em> sẽ đọc — <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a>), hay kẹt cả partition vì <strong>poison pill</strong> (bản ghi hỏng/không đọc được làm consumer nổ lặp lại — <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>) chỉ lộ mặt khi có broker thật quản lý offset và consumer group.</li>
  <li><strong>Đấu dây xử lý lỗi &amp; DLT:</strong> cấu hình lệch <code>DefaultErrorHandler</code>, <code>@RetryableTopic</code> hoặc thiếu partition trên topic DLT (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>) chỉ phát hiện được khi container listener hoặc vòng chạy KafkaJS thật sự bắt ngoại lệ và đẩy sang broker thật.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Unit Test thuần</span><span class="lz-v">Không cần Kafka (chạy vài mili-giây). Test luật nghiệp vụ thuần, bộ kiểm lược đồ JSON, hàm tạo khoá chống trùng và hàm phân loại lỗi retry/DLT.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · <code>@EmbeddedKafka</code></span><span class="lz-v">Broker thật chạy nhúng trong chính JVM từ <code>spring-kafka-test</code> (socket TCP thật &amp; KRaft từ <code>spring-kafka</code> 3.x+). Lên nhanh cho test lát cắt Spring, nhưng không phải ảnh production, dùng chung classpath/JVM với app, phiên bản gắn với <code>spring-kafka-test</code>, cấu hình listener khác container và khó dùng cho dịch vụ không phải JVM.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Testcontainers Kafka</span><span class="lz-v">Broker <code>apache/kafka:4.4.0</code> KRaft thật chạy trong Docker (<code>org.testcontainers.kafka.KafkaContainer</code> / <code>@testcontainers/kafka</code>). Đúng giao thức dây mạng TCP, đúng offset thật, dùng chung cho cả Spring Boot lẫn Node.js.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Staging / Diễn tập sự cố</span><span class="lz-v">Cụm nhiều broker (<code>RF=3</code>, <code>min.insync.replicas=2</code>), cảnh báo lag và tắt broker đột ngột — sẽ học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Chương 9</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Chương 11</a>.</span></div>
</div>

<h4>Bảng so sánh thẳng thắn: Mock vs. <code>@EmbeddedKafka</code> vs. Testcontainers Kafka vs. Docker Compose</h4>
<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Mock (Mockito / Vitest mock)</th>
      <th><code>@EmbeddedKafka</code> (<code>spring-kafka-test</code>)</th>
      <th>Testcontainers Kafka (<code>apache/kafka:4.4.0</code>)</th>
      <th>Docker Compose ở máy</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Thời gian khởi động</td>
      <td>Tức thì (tính bằng mili-giây)</td>
      <td>Nhanh (khởi động ngay trong JVM)</td>
      <td>Tốn bước bật container (nhanh hơn rõ rệt với <code>apache/kafka-native:4.4.0</code>)</td>
      <td>Tự bật trước bằng tay (mỗi lần chạy test thì tức thì)</td>
    </tr>
    <tr>
      <td>Giao thức TCP &amp; KRaft thật</td>
      <td>Không</td>
      <td>Có (broker thật, chạy chung JVM — KRaft từ <code>spring-kafka</code> 3.x+)</td>
      <td>Có — đúng ảnh container của production</td>
      <td>Có</td>
    </tr>
    <tr>
      <td>Dùng được cho Node.js &amp; Java</td>
      <td>Có (riêng từng ngôn ngữ)</td>
      <td>Chủ yếu Java / Spring Boot (khó dùng cho dịch vụ không phải JVM)</td>
      <td>Có (có module chính thức cho cả Java &amp; Node.js)</td>
      <td>Có</td>
    </tr>
    <tr>
      <td>Tự đủ trên CI &amp; cổng ngẫu nhiên</td>
      <td>Có</td>
      <td>Có (coi chừng đụng cổng/rò classloader)</td>
      <td>Có (cổng host ngẫu nhiên + Ryuk tự dọn)</td>
      <td>Phải khai báo service trong CI và tự dọn</td>
    </tr>
    <tr>
      <td>Vai trò tốt nhất ở LabFlow</td>
      <td>Test luật nghiệp vụ &amp; parser thuần</td>
      <td>Phương án dự phòng chỉ-Spring khi máy không có Docker</td>
      <td>Bộ test tích hợp chuẩn cho mọi PR &amp; CI (Java + Node.js)</td>
      <td>Dev hằng ngày &amp; gỡ lỗi bằng tay (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>)</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi <code>@EmbeddedKafka</code> hay <code>KafkaTemplate</code> mock là bằng chứng tương đương hoàn toàn với production.</strong> <code>@EmbeddedKafka</code> thật sự chạy mã broker Kafka qua socket TCP (và chạy KRaft từ <code>spring-kafka</code> 3.x+), đồng thời tạo đúng các topic khai báo trong <code>topics=</code>, nên tốt hơn mock rất nhiều — nhưng nó vẫn <strong>không phải</strong> ảnh container production: chạy chung classpath và JVM với ứng dụng, phiên bản broker gắn cứng vào thư viện <code>spring-kafka-test</code>, cấu hình listener khác với container triển khai thật, và khó dùng cho dịch vụ không phải JVM như Node.js hay Go. Hãy dùng unit test thuần cho logic nhanh, và dùng Testcontainers ghim đúng tag <code>apache/kafka:4.4.0</code> cho bộ test tích hợp chính.</p></div>

<h3>2. Module Kafka của Testcontainers: chạy broker KRaft thật trong Spring Boot và Node.js</h3>
<p>Hãy tưởng tượng Testcontainers Kafka giống một <strong>đường chạy thử di động xếp gọn trong thùng container</strong>: khi lệnh test bắt đầu, nó tự bung ra một broker Apache Kafka 4.x chạy chế độ KRaft thật (không cần ZooKeeper từ Kafka 4.0), tự lấy một cổng host trống ngẫu nhiên để các job CI chạy song song không đụng nhau, tự viết lại <code>KAFKA_ADVERTISED_LISTENERS</code> khớp với cổng ngẫu nhiên đó, chạy xong toàn bộ bài kiểm tra rồi tự dọn sạch qua Ryuk khi tiến trình thoát.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Khởi động KRaft container</span><span class="lz-d">Testcontainers bật ảnh <code>apache/kafka:4.4.0</code> (hoặc ảnh biên dịch gốc <code>apache/kafka-native:4.4.0</code> rất nhanh) trên một cổng host trống ngẫu nhiên.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Viết lại listener quảng bá</span><span class="lz-d">Module Kafka tự tiêm cổng host vừa cấp vào <code>KAFKA_ADVERTISED_LISTENERS</code> để client từ ngoài container nối lại đúng cổng sau bước đọc metadata.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nối địa chỉ broker vào app</span><span class="lz-d">Spring Boot dùng <code>@ServiceConnection</code> tự điền <code>spring.kafka.bootstrap-servers</code>; Node.js truyền <code>container.getBootstrapServers()</code> vào KafkaJS.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tạo topic &amp; kiểm bất đồng bộ</span><span class="lz-d">Test tạo topic cô lập, đợi consumer nhận partition, gửi sự kiện và thăm dò kết quả bằng Awaitility / <code>waitUntil</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ngắt client &amp; Ryuk dọn sạch</span><span class="lz-d">Client đóng kết nối tử tế (tránh treo tiến trình test), dừng container, còn Ryuk dọn nốt nếu test sập giữa chừng.</span></div>
</div>

<h4>Java / Spring Boot: phân biệt <code>org.testcontainers.kafka.KafkaContainer</code> và <code>ConfluentKafkaContainer</code></h4>
<p>Chú ý đúng tên lớp khi import! Trong module Kafka hiện đại của Testcontainers cho Java (gói <code>org.testcontainers.kafka</code>), có <strong>hai lớp tách biệt rõ ràng</strong>:</p>
<ul>
  <li><strong><code>org.testcontainers.kafka.KafkaContainer</code>:</strong> dành cho ảnh chính thức của Apache Kafka chế độ KRaft (<code>apache/kafka:4.4.0</code> hoặc <code>apache/kafka-native:4.4.0</code> khởi động nhanh hơn rõ rệt). Đây là lựa chọn mặc định cho LabFlow.</li>
  <li><strong><code>org.testcontainers.kafka.ConfluentKafkaContainer</code>:</strong> dành riêng khi công ty bạn dùng ảnh Confluent Platform (<code>confluentinc/cp-kafka:...</code>). (Các bài hướng dẫn cũ dùng lớp <code>org.testcontainers.containers.KafkaContainer</code> đã lỗi thời — đừng trộn lớp cũ với ảnh <code>apache/kafka</code>.)</li>
</ul>

<p>Dưới đây là bài test tích hợp Spring Boot đầy đủ cho LabFlow kết hợp <strong>Testcontainers Kafka + <code>@ServiceConnection</code> + <code>ContainerTestUtils.waitForAssignment</code> + Awaitility</strong> <em>(đoạn này không chạy trong bài — cần Docker và các thư viện Maven/Spring ở máy bạn; hành vi đợi bất đồng bộ, cuộc đua gán partition và DLT tương đương đã chạy thật ở Demo 1–3 phía dưới)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// LabFlowKafkaIntegrationTest.java — Apache Kafka 4.4.0 KRaft thật qua Testcontainers + Spring Boot</span>
<span class="tok-comment">// Phụ thuộc: org.testcontainers:kafka, spring-boot-testcontainers, spring-kafka-test, org.awaitility:awaitility</span>
package vn.labflow.notification;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import java.time.Duration;
import org.apache.kafka.clients.admin.NewTopic;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.kafka.config.KafkaListenerEndpointRegistry;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.MessageListenerContainer;
import org.springframework.kafka.test.utils.ContainerTestUtils;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.kafka.KafkaContainer;

@SpringBootTest(properties = {
    "spring.kafka.consumer.auto-offset-reset=earliest"
})
@Import(LabFlowKafkaIntegrationTest.TestTopicsConfig.class)
@Testcontainers
class LabFlowKafkaIntegrationTest {

    <span class="tok-comment">// Container static: khởi động MỘT LẦN cho cả lớp (hoặc dùng chung qua @ImportTestcontainers)</span>
    @Container
    @ServiceConnection
    static final KafkaContainer KAFKA = new KafkaContainer("apache/kafka:4.4.0");

    <span class="tok-comment">// Khai báo tường minh topic 3 partition: mặc định num.partitions của broker là 1, thiếu bean này waitForAssignment(..., 3) sẽ hết giờ!</span>
    @TestConfiguration
    static class TestTopicsConfig {
        @Bean
        NewTopic bookingsTopic() {
            return TopicBuilder.name("labflow.bookings").partitions(3).replicas(1).build();
        }

        @Bean
        NewTopic bookingsDltTopic() {
            return TopicBuilder.name("labflow.bookings-dlt").partitions(3).replicas(1).build();
        }
    }

    @Autowired
    KafkaTemplate&lt;String, Object&gt; kafkaTemplate;

    @Autowired
    KafkaListenerEndpointRegistry registry;

    @Autowired
    NotificationRepository notificationRepository;

    @BeforeEach
    void waitForListenersAssigned() {
        <span class="tok-comment">// Lớp bảo hiểm thêm đi kèm earliest: đợi mọi @KafkaListener nhận đủ 3 partition trước khi gửi</span>
        for (MessageListenerContainer container : registry.getListenerContainers()) {
            ContainerTestUtils.waitForAssignment(container, 3);
        }
    }

    @Test
    void bookingCreatedEvent_persistsNotificationOnceDespiteDuplicate() {
        var event = new BookingEvent("ev-tc-101", "BK-TC-101", 1, "BOOKING_CREATED", "IOT-01");

        <span class="tok-comment">// Cố tình gửi CÙNG MỘT sự kiện 2 lần để chứng minh consumer idempotent qua broker thật</span>
        kafkaTemplate.send("labflow.bookings", event.bookingId(), event);
        kafkaTemplate.send("labflow.bookings", event.bookingId(), event);

        <span class="tok-comment">// Đợi theo điều kiện (Awaitility) — TUYỆT ĐỐI KHÔNG Thread.sleep(3000)!</span>
        await()
            .atMost(Duration.ofSeconds(10))
            .pollInterval(Duration.ofMillis(100))
            .untilAsserted(() -&gt; {
                var rows = notificationRepository.findByBookingId("BK-TC-101");
                assertThat(rows).hasSize(1);
                assertThat(rows.getFirst().getStatus()).isEqualTo("SENT");
            });
    }
}</code></pre>

<p>Khi máy build tạm không có Docker và bạn chỉ cần một bài test lát cắt riêng phía Spring Boot, cách viết <strong><code>@EmbeddedKafka</code></strong> từ <code>spring-kafka-test</code> trông như sau <em>(không chạy trong bài — cần Maven/Spring Kafka ở máy bạn)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// Phương án dự phòng khi không có Docker: @EmbeddedKafka (broker thật, chạy chung JVM/classpath với Spring test)</span>
@SpringBootTest(properties = {
    "spring.kafka.bootstrap-servers=&#36;{spring.embedded.kafka.brokers}",
    "spring.kafka.consumer.auto-offset-reset=earliest"
})
@EmbeddedKafka(
    partitions = 3,
    topics = { "labflow.bookings", "labflow.bookings-dlt" }
)
class BookingListenerEmbeddedTest {
    <span class="tok-comment">// Vẫn phải dùng ContainerTestUtils.waitForAssignment + Awaitility y hệt như trên!</span>
}</code></pre>

<h4>Node.js + TypeScript: <code>@testcontainers/kafka</code> + KafkaJS + <code>waitUntil()</code></h4>
<p>Với dịch vụ IoT Worker viết bằng Node.js của LabFlow (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>), Testcontainers có gói <strong><code>@testcontainers/kafka</code></strong>. Cần nhớ ba chi tiết rất riêng của Node.js: (1) luôn đặt <code>fromBeginning: true</code> trên topic mới tinh VÀ đợi sự kiện <code>consumer.events.GROUP_JOIN</code> của KafkaJS làm lớp bảo hiểm thêm trước khi gửi, (2) luôn gọi <code>consumer.disconnect()</code>, <code>producer.disconnect()</code> và <code>container.stop()</code> trong <code>afterAll</code>/<code>finally</code> để tiến trình Node không bị treo vô tận sau khi test xanh, và (3) luôn lấy danh sách broker bằng <strong><code>container.getBootstrapServers()</code></strong> (KHÔNG gán cứng cổng <code>9093</code> — trong ảnh <code>apache/kafka</code>, cổng <code>9093</code> là listener <code>CONTROLLER</code> nội bộ chứ không phải cổng client; cổng <code>9093</code> là quy ước của <code>KafkaContainer</code> Node bản cũ dành cho ảnh Confluent), đồng thời kiểm trên <code>testcontainers.com/modules/kafka/</code> xem phiên bản <code>@testcontainers/kafka</code> bạn cài có hỗ trợ ảnh <code>apache/kafka:4.4.0</code> hay không <em>(đoạn này không chạy trong bài — cần Docker, <code>kafkajs</code> và <code>@testcontainers/kafka</code> ở máy bạn; khung test tương đương đã chạy thật ở Demo 3 phía dưới)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// test/integration/labflow-kafka.int.test.ts — Node.js + @testcontainers/kafka + KafkaJS</span>
import { describe, it, beforeAll, afterAll, expect } from 'vitest';
import { KafkaContainer, StartedKafkaContainer } from '@testcontainers/kafka';
import { Kafka, Partitioners } from 'kafkajs';
import { randomUUID } from 'node:crypto';

async function waitUntil(check: () =&gt; void | Promise&lt;void&gt;, timeoutMs = 10_000, intervalMs = 100): Promise&lt;void&gt; {
  const deadline = Date.now() + timeoutMs;
  let lastError: unknown;
  while (Date.now() &lt; deadline) {
    try {
      await check();
      return;
    } catch (err) {
      lastError = err;
      await new Promise((r) =&gt; setTimeout(r, intervalMs));
    }
  }
  throw lastError;
}

describe('LabFlow KafkaJS integration (Testcontainers)', () =&gt; {
  let container: StartedKafkaContainer;
  let kafka: Kafka;

  beforeAll(async () =&gt; {
    <span class="tok-comment">// Kiểm tra bản @testcontainers/kafka bạn cài có nhận ảnh apache/kafka hay không</span>
    <span class="tok-comment">// (các bản cũ hơn chỉ hỗ trợ ảnh Confluent) — xem https://testcontainers.com/modules/kafka/</span>
    container = await new KafkaContainer('apache/kafka:4.4.0').start();
    const brokers = container.getBootstrapServers().split(',');
    kafka = new Kafka({ clientId: 'labflow-int-test', brokers });
  }, 60_000);

  afterAll(async () =&gt; {
    if (container) await container.stop();
  });

  it('routes poison pill to DLT without blocking the healthy booking behind it', async () =&gt; {
    const runId = randomUUID().slice(0, 8);
    const topic = 'labflow.bookings.' + runId;
    const dltTopic = topic + '-dlt';
    const groupId = 'labflow-test-group-' + runId;

    const admin = kafka.admin();
    await admin.connect();
    await admin.createTopics({
      topics: [
        { topic, numPartitions: 1, replicationFactor: 1 },
        { topic: dltTopic, numPartitions: 1, replicationFactor: 1 },
      ],
    });
    await admin.disconnect();

    const producer = kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner });
    const consumer = kafka.consumer({ groupId });
    const processedIds: string[] = [];
    const dltPayloads: string[] = [];

    await producer.connect();
    await consumer.connect();
    await consumer.subscribe({ topic, fromBeginning: true });

    <span class="tok-comment">// Đợi consumer gia nhập nhóm xong mới gửi tin (chặn cuộc đua khởi động)</span>
    const joined = new Promise&lt;void&gt;((resolve) =&gt; {
      consumer.on(consumer.events.GROUP_JOIN, () =&gt; resolve());
    });

    await consumer.run({
      eachMessage: async ({ message }) =&gt; {
        const raw = message.value?.toString('utf8') ?? '';
        try {
          const ev = JSON.parse(raw);
          processedIds.push(ev.bookingId);
        } catch {
          await producer.send({ topic: dltTopic, messages: [{ key: message.key, value: raw }] });
          dltPayloads.push(raw);
        }
      },
    });
    await joined;

    try {
      await producer.send({
        topic,
        acks: -1,
        messages: [
          { key: 'BK-BAD', value: '{broken-json' },
          { key: 'BK-999', value: JSON.stringify({ bookingId: 'BK-999', status: 'BOOKING_CREATED' }) },
        ],
      });

      await waitUntil(() =&gt; {
        expect(dltPayloads).toHaveLength(1);
        expect(processedIds).toEqual(['BK-999']);
      });
    } finally {
      await consumer.disconnect();
      await producer.disconnect();
    }
  });
});</code></pre>

<h3>3. Kiểm consumer bất đồng bộ: bỏ <code>Thread.sleep()</code>, chặn bẫy <code>auto.offset.reset=latest</code> và đợi theo điều kiện</h3>
<p>Hãy liên tưởng việc kiểm consumer Kafka bằng <code>Thread.sleep(2000)</code> giống như <strong>đặt đồ ăn qua app, cất điện thoại vào ngăn kéo đúng 20 phút không thèm nhìn bản đồ, rồi nếu kẹt xe mất 21 phút thì báo huỷ đơn</strong> — trong khi những hôm tài xế giao tới sau 5 phút bạn vẫn ngồi chờ không mất 15 phút! Còn bẫy <strong><code>auto.offset.reset=latest</code></strong> thì giống như <strong>bật xem livestream chậm 35 giây sau khi chủ kênh vừa đọc mã giảm giá</strong>: bạn chỉ nghe được những gì phát <em>sau</em> thời điểm vào xem, còn tin nhắn đọc trước đó đã trôi qua mất rồi! Vì Kafka tách rời producer và consumer theo kiểu <strong>bất đồng bộ (asynchronous)</strong>, việc <code>producer.send()</code> xong chỉ có nghĩa là <em>broker</em> đã ghi vào nhật ký; còn consumer có thể xử lý xong sau 25 ms trên máy Mac của bạn, nhưng mất 180 ms khi máy chạy CI GitHub Actions đang bận dọn rác bộ nhớ (GC).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0 ms</span><span class="lz-t">Consumer khởi động (<code>latest</code>)</span><span class="lz-d">Test bật consumer với mặc định Kafka 4.x <code>auto.offset.reset=latest</code>, chưa có offset đã commit.</span></div>
  <div class="lz-step"><span class="lz-k">t = 10 ms</span><span class="lz-t"><code>producer.send()</code> chạy sớm</span><span class="lz-d">Test ghi sự kiện đặt phòng vào broker ở <strong>offset <code>0</code></strong>; vị trí cuối log tăng lên <code>1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">t = 45 ms</span><span class="lz-t"><code>JoinGroup</code> &rarr; <code>SyncGroup</code></span><span class="lz-d">Consumer lúc này mới vào nhóm xong và nhận danh sách partition được giao.</span></div>
  <div class="lz-step"><span class="lz-k">Lần fetch đầu</span><span class="lz-t">Vị trí đọc = cuối log (<code>1</code>)</span><span class="lz-d">Do <code>latest</code> chốt mốc ở cuối log nên bản ghi tại offset <code>0</code> bị bỏ qua mãi mãi &rarr; test timeout!</span></div>
</div>

<p>Hai thói quen nhỏ sau sẽ triệt tiêu hầu hết <strong>test chập chờn (flaky test)</strong> của Kafka:</p>
<ol>
  <li><strong>Luôn đặt <code>earliest</code> / <code>fromBeginning: true</code> trên topic mới, VÀ đợi gán partition làm lớp bảo hiểm thêm:</strong> Trong Kafka 4.x, <code>auto.offset.reset</code> mặc định là <strong><code>latest</code></strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1</a>). Nhắc nhanh thủ tục khởi động nhóm (<a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>): <strong><code>JoinGroup</code></strong> là bước consumer xin vào nhóm, còn <strong><code>SyncGroup</code></strong> là bước nhận danh sách partition được gán từ coordinator. Nếu test gọi <code>producer.send()</code> ở <code>t=10 ms</code> khi consumer tới <code>t=45 ms</code> mới xong <code>JoinGroup</code>/<code>SyncGroup</code>, chế độ <code>latest</code> sẽ bắt đầu đọc ở cuối log (offset <code>1</code>) và bỏ sót offset <code>0</code>. Hơn nữa, trong Kafka thật vị trí <code>latest</code> chỉ được chốt ở <strong>lần fetch đầu tiên sau khi gán partition</strong>, nên chỉ đợi <code>waitForAssignment</code> với <code>latest</code> vẫn còn một khe hở nhỏ! Hãy làm đúng khuyến nghị của tài liệu Spring: <strong>luôn đặt <code>auto.offset.reset=earliest</code> (<code>fromBeginning: true</code> trong KafkaJS) trên topic mới, và đợi gán partition (<code>ContainerTestUtils.waitForAssignment</code> / <code>consumer.events.GROUP_JOIN</code>) làm lớp bảo hiểm thêm.</strong></li>
  <li><strong>Thăm dò theo điều kiện có hạn giờ (Awaitility / <code>waitUntil</code>):</strong> Thay vì ngủ cứng một khoảng thời gian cố định, cứ mỗi 15–100 ms kiểm lại kết quả quan sát được (dòng trong CSDL, <strong>committed offset</strong> — mốc vị trí bản ghi kế tiếp sẽ đọc, <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a> — bản ghi lỗi <strong>poison pill</strong> đã sang DLT, <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>, hoặc <code>CountDownLatch</code>) cho tới khi thoả hoặc chạm trần thời gian (vd 5–10 giây). Lượt chạy mượt thì xanh ngay ở lần hỏi thứ hai; lượt CI bị giật thì vẫn vượt qua êm ái!</li>
</ol>

<h4>Demo 1 (mô phỏng Java 21 chạy thật): <code>Thread.sleep()</code> vs. cuộc đua <code>auto.offset.reset=latest</code> vs. Awaitility</h4>
<p>Chạy chương trình mô phỏng bằng Java 21 thuần dưới đây (đo trên máy soạn macOS arm64, Java 21.0.9 — máy bạn sẽ có con số thực tế khác) để nhìn tận mắt số lượt fail chập chờn và độ tăng tốc qua 20 lượt chạy có nhịp giật CI. Lưu ý <strong>Phần B2 là mô hình đơn giản hoá</strong>: nó chỉ minh hoạ trường hợp gửi sau khi <code>JoinGroup</code>/<code>SyncGroup</code> kết thúc, trong khi ở Kafka thật vị trí <code>latest</code> chỉ được chốt ở lần fetch đầu sau khi gán partition nên vẫn còn khe hở nhỏ — vì thế <strong>Phần B3 (<code>earliest</code> + topic riêng + <code>waitForAssignment</code>)</strong> mới là cách chuẩn cho test thật:</p>

<pre><code class="language-bash">java chay/kafka-6-4-test/01-mo-phong-sleep-vs-awaitility.java</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/kafka-6-4-test/01-mo-phong-sleep-vs-awaitility.java</span>
<span class="tok-comment">// Phần B: consumer mất 45ms để JoinGroup/SyncGroup; test gọi send lúc 10ms</span>
int logEndAtJoin = (sendAtMs &lt; joinDelayMs) ? 1 : 0; <span class="tok-comment">// bản ghi offset=0 đã ghi lúc 10ms</span>
int startOffsetLatestNoWait = logEndAtJoin;          <span class="tok-comment">// latest =&gt; nhảy tới offset=1, bỏ sót offset=0!</span>

<span class="tok-comment">// Phần C: thăm dò kiểu Awaitility cứ mỗi pollIntervalMs tới tối đa atMostMs</span>
for (int lat : latencies) {
    int polls = (int) Math.ceil((double) lat / pollIntervalMs);
    int observedMs = polls * pollIntervalMs;
    if (observedMs &lt;= atMostMs) {
        awaitPass++;
        awaitTotalMs += observedMs;
        awaitWastedMs += (observedMs - lat);
    }
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Môi trường: Mac OS X aarch64 | Java 21.0.9 | TRIALS=20 FIXED_SLEEP_MS=100 SPIKE_MS=180 POLL_INTERVAL_MS=15 AT_MOST_MS=400
Topic: labflow.bookings | 20 lượt chạy mô phỏng độ trễ consumer (mượt: 20-44ms, nhịp giật CI: 180ms)

=== PHẦN A: Thread.sleep cố định (vừa chậm vừa chập chờn) ===
  Thread.sleep(100ms): pass=16/20 | fail(flaky)=4 | tổng chờ=2000ms | thời gian ngủ thừa=1088ms
  Thread.sleep(400ms): pass=20/20 | fail(flaky)=0 | tổng chờ=8000ms | thời gian ngủ thừa=6768ms

=== PHẦN B: Cuộc đua khởi động consumer (auto.offset.reset=latest vs waitForAssignment) ===
  B1 [latest + KHÔNG waitForAssignment]: send=10ms &lt; join=45ms | consumer bắt đầu ở offset=1 | đọc được=0/1 -&gt; TIMEOUT (bỏ sót tin!)
  B2 [mô hình đơn giản hoá: latest + CÓ waitForAssignment]: join=45ms &lt; send=50ms | offset=0 | đọc=1/1 -&gt; PASS (Kafka thật vẫn còn khe hở trước lần fetch đầu!)
  B3 [KHUYÊN DÙNG: earliest + topic riêng + waitForAssignment]: send=10ms &lt; join=45ms | offset=0 | đọc=1/1 -&gt; PASS

=== PHẦN C: Awaitility (pollInterval=15ms, atMost=400ms) + waitForAssignment ===
  Awaitility(15ms/400ms): pass=20/20 | fail(flaky)=0 | tổng chờ=1320ms | ngủ thừa=88ms | tổng lượt hỏi=88
  So sánh tổng thời gian (cùng pass 20/20): Thread.sleep(400ms)=8000ms vs Awaitility=1320ms (nhanh hơn 6.1x)</div>

<p>Đặt ba con số cạnh nhau là thấy ngay: <code>Thread.sleep(100ms)</code> rớt <strong>4/20 lượt</strong> (chập chờn!) mỗi khi CI giật lên 180 ms. Kéo lên <code>Thread.sleep(400ms)</code> thì hết rớt nhưng đốt vô ích tới <strong>6.768 ms</strong> ngồi ngủ không qua 20 bài test. Ngược lại, thăm dò theo điều kiện kiểu Awaitility đạt <strong>20/20 pass, 0 flaky</strong> chỉ trong <strong>1.320 ms</strong> — <strong>nhanh hơn 6,1 lần</strong> so với ngủ cứng an toàn và kéo thời gian ngủ thừa từ 6.768 ms xuống vỏn vẹn 88 ms!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin vào <code>auto.offset.reset=latest</code> (kể cả khi có <code>waitForAssignment</code> / <code>GROUP_JOIN</code>) trong test tích hợp.</strong> Như Phần B1 vừa chứng minh, gửi tin ở <code>t=10 ms</code> khi consumer tới <code>t=45 ms</code> mới xong <code>JoinGroup</code>/<code>SyncGroup</code> khiến <code>latest</code> đặt đầu đọc tại offset <code>1</code> và bỏ sót offset <code>0</code> mãi mãi. Kể cả khi bạn đợi gán partition trước (mô hình đơn giản hoá ở Phần B2), trong Kafka thật vị trí <code>latest</code> chỉ được chốt ở <strong>lần fetch đầu tiên sau khi gán partition</strong> nên vẫn còn khe hở nhỏ! Hãy luôn đặt <code>auto.offset.reset=earliest</code> (<code>fromBeginning: true</code> trong KafkaJS) trên topic mới, và đợi gán partition (<code>ContainerTestUtils.waitForAssignment</code> / <code>GROUP_JOIN</code>) làm lớp bảo hiểm thêm.</p></div>

<h3>4. Cô lập test trên nhật ký chỉ-ghi-nối: không có <code>@Transactional</code> rollback cho Kafka</h3>
<p>Hãy liên tưởng test tích hợp PostgreSQL giống như <strong>viết lên bảng trắng rồi lau sạch sau mỗi bài test (<code>ROLLBACK</code>)</strong>. Kafka hoàn toàn khác: Kafka là <strong>cuốn sổ khắc lên đá (append-only log)</strong>. Một khi Test 1 đã ghi hai sự kiện đặt phòng — hay Test 2 đã cố tình thả một bản ghi hỏng (poison pill) — các byte đó nằm lại mãi trong partition! Tái dùng một container Testcontainers Kafka tĩnh cho cả bộ test giúp tiết kiệm thời gian khởi động broker mỗi lớp test (<a href="/courses/spring-boot/learn?lessonSlug=sb-11-4-testcontainers">Spring Boot 11.4</a>), nhưng nếu các test dùng chung topic một cách cẩu thả, rác của Test 2 sẽ tràn sang làm nổ Test 3 — sinh ra cơn ác mộng <strong>test hỏng tuỳ thứ tự chạy (order-dependent flaky test)</strong>.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cách 1: Mỗi test một topic riêng + <code>group.id</code> riêng (Sạch nhất)</div><div class="lz-nsub">Tạo <code>labflow.bookings.&lt;runId&gt;</code> riêng cho từng test case. Không bao giờ lọt rác giữa các test, chạy song song thoải mái và an toàn tuyệt đối cho test poison pill. Lý tưởng cho Node.js/KafkaJS và listener động.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cách 2: Chung topic + lọc theo <code>bookingId</code> / header <code>x-test-run-id</code></div><div class="lz-nsub">Giữ bộ đệm <code>ApplicationContext</code> của Spring Boot và <code>@KafkaListener(topics = "labflow.bookings")</code> chạy siêu nhanh. Mỗi test đóng dấu mã riêng và chỉ kiểm đúng bản ghi mang mã đó (nhớ luôn bật định tuyến DLT để poison pill không chặn listener dùng chung!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cách 3: Tách riêng topic/lớp cho các test "phá hoại" &amp; cạn retry</div><div class="lz-nsub">Các bài test cố ý tắt DLT, dừng container, hay gây bão rebalance TUYỆT ĐỐI không dùng chung listener với các test bình thường — tách sang topic hoặc lớp test riêng.</div></div></div>
</div>

<h4>Demo 2 (mô phỏng Node.js chạy thật): Rác lọt chéo trên nhật ký dùng chung vs. Cô lập topic &amp; Lọc correlation header</h4>
<p>Chạy mô phỏng Node.js này (đo trên máy soạn macOS arm64, Node v22.23.3) để chứng kiến 4 bài test chạy nối tiếp trên 1 container Kafka sập dây chuyền ra sao khi không cô lập — và cả Cách chuẩn 1 lẫn Cách chuẩn 2 đạt trọn 4/4 pass:</p>

<pre><code class="language-bash">node chay/kafka-6-4-test/02-mo-phong-co-lap-test-kafka.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-6-4-test/02-mo-phong-co-lap-test-kafka.mjs</span>
const topic = mode === 'unique-topic' ? 'labflow.bookings.' + tc.runId : 'labflow.bookings';
const groupId = mode === 'shared-naive' ? 'labflow-group-fresh-' + i : 'labflow-group-' + tc.runId;

for (const rec of batch) {
  if (mode === 'shared-header' &amp;&amp; rec.headers['x-test-run-id'] !== tc.runId) {
    <span class="tok-comment">// Bỏ qua bản ghi thuộc test chạy trước nhờ correlation header</span>
    commitNext(rec.offset + 1);
    continue;
  }
  ...
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Môi trường: darwin arm64 | Node v22.23.3 | SHUFFLE_ORDER=false | INJECT_POISON_IN_TEST2=true
1 container Kafka dùng chung cho 4 integration test (không có SQL ROLLBACK cho log)

=== CÁCH SAI: Chung topic labflow.bookings, consumer đọc từ đầu (earliest), không lọc ===
  [PASS] Test1_CreateBooking    | topic=labflow.bookings         | đọc=2 | hợp lệ=2/2 | DLT=0/0 | lọt rác=0
  [FAIL] Test2_PoisonPill       | topic=labflow.bookings         | đọc=3 | hợp lệ=2/0 | DLT=1/1 | lọt rác=2
  [FAIL] Test3_CancelBooking    | topic=labflow.bookings         | đọc=4 | hợp lệ=2/1 | DLT=0/0 | lọt rác=3 | CRASH vì poison pill của test khác!
  [FAIL] Test4_EquipmentReturn  | topic=labflow.bookings         | đọc=5 | hợp lệ=2/1 | DLT=0/0 | lọt rác=3 | CRASH vì poison pill của test khác!
  =&gt; Tổng kết: pass=1/4 | fail=3 | bản ghi lọt chéo=8 | crash do rác=2

=== CÁCH CHUẨN 1: Mỗi test một topic riêng (labflow.bookings.&lt;runId&gt;) + group riêng ===
  [PASS] Test1_CreateBooking    | topic=labflow.bookings.run-t1  | đọc=2 | hợp lệ=2/2 | DLT=0/0 | lọt rác=0
  [PASS] Test2_PoisonPill       | topic=labflow.bookings.run-t2  | đọc=1 | hợp lệ=0/0 | DLT=1/1 | lọt rác=0
  [PASS] Test3_CancelBooking    | topic=labflow.bookings.run-t3  | đọc=1 | hợp lệ=1/1 | DLT=0/0 | lọt rác=0
  [PASS] Test4_EquipmentReturn  | topic=labflow.bookings.run-t4  | đọc=1 | hợp lệ=1/1 | DLT=0/0 | lọt rác=0
  =&gt; Tổng kết: pass=4/4 | fail=0 | bản ghi lọt chéo=0 | crash do rác=0

=== CÁCH CHUẨN 2: Chung topic (tái dùng Spring context) + lọc header x-test-run-id ===
  [PASS] Test1_CreateBooking    | topic=labflow.bookings         | đọc=2 | hợp lệ=2/2 | DLT=0/0 | lọt rác=0
  [PASS] Test2_PoisonPill       | topic=labflow.bookings         | đọc=3 | hợp lệ=0/0 | DLT=1/1 | lọt rác=0
  [PASS] Test3_CancelBooking    | topic=labflow.bookings         | đọc=4 | hợp lệ=1/1 | DLT=0/0 | lọt rác=0
  [PASS] Test4_EquipmentReturn  | topic=labflow.bookings         | đọc=5 | hợp lệ=1/1 | DLT=0/0 | lọt rác=0
  =&gt; Tổng kết: pass=4/4 | fail=0 | bản ghi lọt chéo=0 | crash do rác=0</div>

<p><strong>Cách đọc các cột trong output Demo 2:</strong> Mỗi tỉ số đều viết theo dạng <strong><code>thực tế/mong đợi</code></strong>. Chẳng hạn ở <code>Test2_PoisonPill</code> của cách làm sai, <code>hợp lệ=2/0</code> nghĩa là consumer lỡ đọc và xử lý tới <code>2</code> bản ghi hợp lệ còn sót từ <code>Test1</code> trong khi test này chỉ mong đợi <code>0</code>; <code>DLT=1/1</code> nghĩa là có đúng <code>1/1</code> poison pill bay sang DLT; còn <code>lọt rác=2</code> là số bản ghi thuộc bài test khác bị đọc nhầm từ topic dùng chung.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gắn <code>@Transactional</code> lên phương thức <code>@SpringBootTest</code> có Kafka với hy vọng tự dọn sạch dữ liệu.</strong> Hai hỏng hóc xảy ra cùng lúc: thứ nhất, Kafka hoàn toàn không biết gì về giao dịch SQL (sự kiện vẫn nằm yên trên broker); thứ hai, dữ liệu mẫu bạn chèn trong <code>@BeforeEach</code> đang nằm trong giao dịch chưa commit của luồng test, nên <code>@KafkaListener</code> chạy trên một luồng riêng của Spring container <strong>không hề nhìn thấy dòng dữ liệu đó trong PostgreSQL</strong>! Không bao giờ đặt <code>@Transactional</code> lên test tích hợp consumer Kafka bất đồng bộ — hãy commit dữ liệu chuẩn bị bình thường rồi cô lập bằng mã/topic riêng hoặc tự dọn trong <code>@AfterEach</code>.</p></div>

<h3>5. Kiểm luồng đầy đủ (Thứ tự, Chống trùng &amp; DLT) — và kiểm thử đột biến bắt lỗi mà mock bỏ sót</h3>
<p>Bật cả một container Kafka chỉ để kiểm <em>"tôi gửi chữ <code>hello</code> và đọc lại được chữ <code>hello</code>"</em> thì phí công khởi động container. Mỗi dịch vụ Kafka thật của LabFlow nên có đủ <strong>bốn bài test tích hợp giàu tín hiệu</strong> sau:</p>
<ol>
  <li><strong>Luồng chuẩn + offset đã commit:</strong> xác nhận sự kiện tới tay consumer, ghi xong tác dụng vào CSDL, <em>và</em> committed offset của nhóm thật sự nhích lên. Nhắc lại từ <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a>: offset commit luôn là offset của bản ghi <strong>kế tiếp</strong> sẽ đọc, nên sau khi xử lý xong 1 bản ghi ở offset <code>0</code> thì committed offset phải bằng <code>1</code>.</li>
  <li><strong>Thứ tự theo khoá (Per-key ordering):</strong> gửi <code>BOOKING_CREATED (v1)</code> rồi <code>BOOKING_CANCELLED (v2)</code> cùng key <code>bookingId</code> trên topic nhiều partition và khẳng định trạng thái cuối trong CSDL phải là <code>BOOKING_CANCELLED</code>.</li>
  <li><strong>Chống trùng khi giao ít nhất một lần (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>):</strong> đẩy trùng cùng một <code>eventId</code> hai lần và khẳng định chỉ có đúng <strong>1</strong> tác dụng phụ (1 email / 1 dòng DB) và <code>1</code> bản trùng được bỏ qua an toàn.</li>
  <li><strong>Test âm — poison pill &rarr; DLT (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>):</strong> thả một chuỗi byte JSON hỏng ngay trước một lượt đặt phòng hợp lệ trên cùng partition; khẳng định bản ghi hỏng bay sang <code>labflow.bookings-dlt</code> kèm header <code>kafka_dlt-exception-fqcn</code> VÀ lượt đặt phòng sạch phía sau vẫn xử lý trơn tru!</li>
</ol>

<h4>Kiểm committed offset bằng Admin API &amp; test DLT thật phía Spring Boot</h4>
<p>Để kiểm committed offset thật sự nhích lên trên broker Testcontainers (mục 1 ở trên), bạn gọi Admin API ngay trong vòng thăm dò <code>await()</code> / <code>waitUntil()</code> — sau 1 bản ghi ở offset <code>0</code>, committed offset phải bằng <code>1</code> <em>(không chạy trong bài — cần Docker và thư viện KafkaJS/Java ở máy bạn; hành vi tương đương chạy ở Demo 3 Test 1 phía dưới)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Node.js / KafkaJS — kiểm committed offset qua Admin API (đọc xong offset 0 =&gt; committed = 1)</span>
const admin = kafka.admin();
await admin.connect();
try {
  await waitUntil(async () =&gt; {
    const offsets = await admin.fetchOffsets({ groupId, topics: [topic] });
    const p0 = offsets[0].partitions.find((p) =&gt; p.partition === 0);
    expect(Number(p0?.offset)).toBe(1); <span class="tok-comment">// offset commit = offset KẾ TIẾP sẽ đọc (xong 0 =&gt; 1)</span>
  });
} finally {
  await admin.disconnect();
}

<span class="tok-comment">// Tương đương trong Java (AdminClient):</span>
<span class="tok-comment">// var offsets = adminClient.listConsumerGroupOffsets(groupId).partitionsToOffsetAndMetadata().get();</span>
<span class="tok-comment">// assertThat(offsets.get(new TopicPartition("labflow.bookings", 0)).offset()).isEqualTo(1L);</span></code></pre>

<p>Còn ở phía Spring Boot, dưới đây là bài test ngắn cho mục 4 (<strong>poison pill &rarr; DLT</strong>) dùng <code>KafkaTestUtils.getSingleRecord</code> để đọc <code>labflow.bookings-dlt</code> và kiểm header Java <code>kafka_dlt-exception-fqcn</code> (ca thứ tự nhiều partition và bộ test tổng hợp sẽ thực hành đầy đủ ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">Lab 6.5</a>) <em>(không chạy trong bài — cần Docker và thư viện Maven/Spring ở máy bạn)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// Spring Boot DLT test — đọc labflow.bookings-dlt và kiểm header Java kafka_dlt-exception-fqcn</span>
@Test
void poisonPill_routesToDltWithJavaExceptionHeader() {
    <span class="tok-comment">// Gửi chuỗi JSON hỏng bằng producer String thô để đi thẳng tới consumer</span>
    rawStringKafkaTemplate.send("labflow.bookings", "BK-POISON", "{broken-json");

    var props = KafkaTestUtils.consumerProps(KAFKA.getBootstrapServers(), "dlt-verifier", "true");
    props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
    try (var dltConsumer = new DefaultKafkaConsumerFactory&lt;String, String&gt;(
            props, new StringDeserializer(), new StringDeserializer()).createConsumer()) {
        dltConsumer.subscribe(List.of("labflow.bookings-dlt"));

        ConsumerRecord&lt;String, String&gt; dltRecord =
            KafkaTestUtils.getSingleRecord(dltConsumer, "labflow.bookings-dlt", Duration.ofSeconds(10));

        Header fqcn = dltRecord.headers().lastHeader("kafka_dlt-exception-fqcn");
        assertThat(fqcn).isNotNull();
        <span class="tok-comment">// Spring Kafka thật ghi tên lớp ngoại lệ Java đầy đủ (vd DeserializationException / JsonParseException)</span>
        assertThat(new String(fqcn.value(), StandardCharsets.UTF_8)).contains("Exception");
    }
}</code></pre>

<h4>Demo 3 (mô phỏng TypeScript chạy thẳng trên Node 22+): Bộ 4 Integration Test + Kiểm thử đột biến (Mock vs. Broker)</h4>
<p>Chạy thẳng tệp TypeScript này bằng Node 22+ (đo trên máy soạn macOS arm64, Node v22.23.3 — dùng <code>node:assert/strict</code> thật và hàm <code>waitUntil()</code> bất đồng bộ). Cả <strong>bộ test mock thật</strong> (<code>runMockOnlyTests</code>, chỉ kiểm spy gọi hàm gửi và handler đường đẹp) lẫn <strong>bộ 4 test tích hợp qua broker</strong> đều chạy thật trên cùng đoạn mã đã cài đột biến. Hãy xem hai lỗi thật — <strong><code>M1</code></strong> (quên gắn key khi gửi) và <strong><code>M2</code></strong> (quên đẩy poison pill sang DLT) — đều làm bộ test mock chạy thật xanh trọn <code>2/2</code> nhưng bị bộ test tích hợp tóm gọn ngay tại chỗ! <em>(Chú ý: trong mô phỏng Node/TS này, giá trị <code>'SyntaxError'</code> trong header <code>kafka_dlt-exception-fqcn</code> chỉ là mô phỏng theo quy ước tên header của Spring; còn trong Spring Kafka thật như đoạn mã Java phía trên, giá trị là tên lớp ngoại lệ Java đầy đủ.)</em></p>

<pre><code class="language-bash">node chay/kafka-6-4-test/03-mo-phong-kiem-consumer-dlt-idempotency.ts</code></pre>

<pre><code class="language-typescript"><span class="tok-comment">// Trích từ chay/kafka-6-4-test/03-mo-phong-kiem-consumer-dlt-idempotency.ts</span>
<span class="tok-comment">// Test 4: Poison pill -&gt; DLT, tin sạch phía sau KHÔNG được kẹt</span>
broker.produce(topic, 'BK-POISON', '{invalid-json');
broker.produce(topic, 'BK-953', JSON.stringify({ eventId: 'ev-4', bookingId: 'BK-953', version: 1, status: 'BOOKING_CREATED' }));
await waitUntil(() =&gt; {
  assert.equal(db.get('BK-953'), 'BOOKING_CREATED', 'Tin sạch BK-953 bị kẹt sau poison pill!');
  assert.equal(broker.getRecords(dlt).length, 1, 'Chưa thấy bản ghi lỗi trong DLT');
}, { timeoutMs: 200, intervalMs: 15 });
const dltRec = broker.getRecords(dlt)[0];
<span class="tok-comment">// Header mô phỏng ('SyntaxError' của JS; Spring Kafka thật ghi tên lớp Java đầy đủ)</span>
assert.equal(dltRec.headers['kafka_dlt-exception-fqcn'], 'SyntaxError');</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Môi trường: darwin arm64 | Node v22.23.3 | MUTATION=none | WAIT_TIMEOUT_MS=400

=== Chạy bộ 4 Integration Test (MUTATION=none) ===
  [PASS] 1. Happy path + waitUntil + committed offset (status=BOOKING_CREATED | committed=1 | chờ=58ms)
  [PASS] 2. Giữ thứ tự theo bookingId (v1 CREATED -&gt; v2 CANCELLED) (cùng partition=0 | trạng thái cuối=BOOKING_CANCELLED)
  [PASS] 3. Consumer idempotent khi giao trùng cùng eventId (emailsSent=1 | duplicatesSkipped=1)
  [PASS] 4. Poison pill sang DLT, tin sạch phía sau không bị kẹt (DLT=1 (header mô phỏng=SyntaxError) | BK-953=BOOKING_CREATED)
  =&gt; Kết quả: pass=4/4 | fail=0

=== Kiểm thử đột biến (Mutation Check): Mock-only vs Integration Test ===
  -- Cài đột biến M1 (bỏ key khi gửi -&gt; mất thứ tự trên 2 partition):
  [PASS] 1. Happy path + waitUntil + committed offset (status=BOOKING_CREATED | committed=1 | chờ=70ms)
  [FAIL] 2. Giữ thứ tự theo bookingId (v1 CREATED -&gt; v2 CANCELLED) -&gt; Thứ tự bị đảo: DB đang là BOOKING_CREATED (p1=1, p2=0)
  [PASS] 3. Consumer idempotent khi giao trùng cùng eventId (emailsSent=1 | duplicatesSkipped=1)
  [PASS] 4. Poison pill sang DLT, tin sạch phía sau không bị kẹt (DLT=1 (header mô phỏng=SyntaxError) | BK-953=BOOKING_CREATED)
     Mock-only (chạy thật): pass=2/2, fail=0 (XANH — bỏ sót bug!) | Integration Test: pass=3/4, fail=1 (BẮT ĐƯỢC BUG)

  -- Cài đột biến M2 (quên định tuyến poison pill sang DLT -&gt; kẹt partition):
  [PASS] 1. Happy path + waitUntil + committed offset (status=BOOKING_CREATED | committed=1 | chờ=63ms)
  [PASS] 2. Giữ thứ tự theo bookingId (v1 CREATED -&gt; v2 CANCELLED) (cùng partition=0 | trạng thái cuối=BOOKING_CANCELLED)
  [PASS] 3. Consumer idempotent khi giao trùng cùng eventId (emailsSent=1 | duplicatesSkipped=1)
  [FAIL] 4. Poison pill sang DLT, tin sạch phía sau không bị kẹt -&gt; Tin sạch BK-953 bị kẹt sau poison pill!
     Mock-only (chạy thật): pass=2/2, fail=0 (XANH — bỏ sót bug!) | Integration Test: pass=3/4, fail=1 (BẮT ĐƯỢC BUG)</div>

<div class="callout ok"><p><strong>Học sâu nền tảng ở khoá <a href="/courses/testing">Testing</a>:</strong> Kiểm thử Kafka đứng trên đúng những nguyên lý cốt lõi đã được dạy bài bản trong khoá Testing — <a href="/courses/testing/learn?lessonSlug=tst-2-1-async">2.1 — Test code bất đồng bộ</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-3-testcontainers">4.3 — Testcontainers cho Node</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-4-co-lap">4.4 — Cô lập dữ liệu test</a>, <a href="/courses/testing/learn?lessonSlug=tst-8-2-mutation">8.2 — Mutation testing (kiểm tra chính bộ test)</a>, <a href="/courses/testing/learn?lessonSlug=tst-8-3-flaky">8.3 — Tìm và sửa test chập chờn</a> và <a href="/courses/testing/learn?lessonSlug=tst-9-1-github-actions">9.1 — Chạy test trong GitHub Actions</a>.</p></div>

<h3>6. "Nếu… thì sao", thực tế production, bài học từ <code>cuongthai.com</code> và góc kẻ xấu</h3>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nếu 1</span><span class="lz-t">Máy chạy CI thiếu RAM?</span><span class="lz-d">Mỗi lớp test tự bật riêng Kafka + PostgreSQL + Redis sẽ nhanh chóng làm cạn bộ nhớ trên máy chạy CI RAM giới hạn. Dùng chung MỘT container tĩnh cho cả bộ test, chọn <code>apache/kafka-native:4.4.0</code> và tách riêng job unit test với integration test.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 2</span><span class="lz-t">Test Node.js xanh rồi treo mãi?</span><span class="lz-d">KafkaJS giữ kết nối TCP và timer mở cho tới khi bạn gọi <code>consumer.disconnect()</code> và <code>producer.disconnect()</code> trong <code>finally</code>/<code>afterAll</code> — kể cả khi test ném lỗi!</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 3</span><span class="lz-t">Tag broker hoặc auto-create lệch production?</span><span class="lz-d">Có hai rủi ro riêng: (a) chạy <code>apache/kafka:latest</code> dễ lệch phiên bản/hành vi broker so với production — hãy ghim đúng tag (<code>apache/kafka:4.4.0</code>); (b) mặc định <code>auto.create.topics.enable=true</code> của ảnh test mới là thứ giấu lỗi thiếu topic khi production tắt — hãy đặt <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE=false</code> và tạo topic tường minh trong test.</span></div>
  <div class="lz-step"><span class="lz-k">Nếu 4</span><span class="lz-t">Test lỡ đọc nhầm <code>.env</code> thật?</span><span class="lz-d">Nếu biến <code>KAFKA_BROKERS</code> rơi về cụm staging/production trong <code>.env</code>, test sẽ bơm đơn hàng giả vào consumer thật! Bắt buộc dùng Testcontainers hoặc hộp cát cách ly, tuyệt đối không nạp khoá production.</span></div>
</div>

<h4>Bằng chứng thực tế &amp; bài học từ <code>cuongthai.com</code></h4>
<ul>
  <li><strong>Cloudflare về hợp đồng topic &amp; sức khoẻ consumer (blog kỹ thuật chính thức):</strong>
    <ul>
      <li><em>Cloudflare làm gì (19/07/2022, "Using Apache Kafka to process 1 trillion inter-service messages"):</em> chạy Kafka trên production từ 2014 với 14 cụm (~330 node, nhiều trung tâm dữ liệu) xử lý hơn 1 nghìn tỉ tin nhắn giữa các dịch vụ, quy định mỗi topic trên cụm Messagebus chỉ dùng một kiểu thông điệp Protobuf, chuẩn hoá thư viện client Go bọc Sarama và dựng khung connector trên Kafka Connect. <em>Suy ra cho bộ test (ý của bài học):</em> để kỷ luật hợp đồng mỗi-topic-một-schema như vậy không bị phá vỡ khi các đội sửa mã, cần ghép kiểm tra schema với test tích hợp trên broker thật.</li>
      <li><em>Cloudflare làm gì (24/01/2023, "Intelligent, automatic restarts for unhealthy Kafka consumers"):</em> trên Kubernetes, kiểm tra sống (liveness) kiểu cũ chỉ kiểm consumer còn nối tới broker nên consumer bị kẹt vẫn báo "khoẻ"; họ chuyển sang theo dõi tiến triển committed offset/lag để Kubernetes tự khởi động lại consumer kẹt. <em>Suy ra cho bộ test (ý của bài học):</em> bài test phải kiểm <strong>tác dụng thực và tiến triển committed offset</strong> (như Demo 3 Test 1 và đoạn mã Admin API phía trên), không chỉ kiểm "consumer nối được không lỗi".</li>
    </ul>
  </li>
</ul>

<div class="note-ct"><strong>Bài học từ sự cố ngoài đời:</strong> Test ở máy<ul><li><strong>

 cá nhân chạm vào hạ tầng production:</strong> Chạy test/dev với khoá Cloudflare R2 thật để lại tệp rác trên bucket production, và một lượt chạy tự động bắn email báo cáo THẬT tới địa chỉ giả gây hàng chục thư trả về; bài học rút ra là bắt buộc có "hộp cát" cho test. Sang Kafka, đúng lỗi y hệt — để test đọc nhầm địa chỉ broker thật từ <code>.env</code> — sẽ bơm sự kiện giả vào hệ thống đang chạy. Testcontainers chạy mỗi lượt test trên một broker dùng-một-lần tách biệt ở cổng ngẫu nhiên cục bộ, giúp dữ liệu test không rò rỉ ra hạ tầng production.</li>
    <li><strong>18/08/2026 — "Build xanh không có nghĩa là ảnh chạy được":</strong> Dựng ảnh backend bằng nhầm Dockerfile (Alpine/musl với engine Prisma glibc) khiến build xanh, đẩy xanh, tráo xanh rồi API chết 502 khoảng bảy phút. Với Kafka, bộ test toàn mock cũng tạo cảm giác an toàn giả y như vậy; chỉ khi cho payload thật đi qua broker thật trong container, bạn mới chắc chắn phần tuần tự hoá, chia partition và DLT thật sự sống sót.</li>
  </ul>
</div>

<h4>Góc kẻ xấu (kịch bản giả định &amp; cách phòng)</h4>
<div class="callout warn">
  <p><strong>Kịch bản giả định A — Gắn cứng mật khẩu SASL của cụm staging vào cấu hình test:</strong> Thay vì dùng Testcontainers, một nhóm trỏ thẳng <code>application-test.yml</code> hoặc <code>.env.test</code> vào cụm Kafka staging dùng chung và lỡ đẩy mật khẩu SASL lên kho mã (hoặc in ra log CI). Kẻ tấn công lấy được thông tin đó có thể bơm sự kiện giả (vd <code>PaymentSucceeded</code>) hoặc đọc trộm dữ liệu nhạy cảm trên cụm staging. <strong>Cách phòng:</strong> dùng Testcontainers cục bộ hoàn toàn không cần mật khẩu thật, bật quét bí mật (secret scanning) trong CI, và phân quyền tối thiểu bằng ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</p>
  <p><strong>Kịch bản giả định B — Thiếu test âm cho poison pill dẫn tới từ chối dịch vụ (Partition DoS):</strong> Nhóm chỉ viết test cho đường đẹp (happy path). Kẻ xấu phát hiện một API nhận chuỗi người dùng thô rồi đẩy vào trường dữ liệu Kafka mà thiếu lọc kỹ, liền gửi một payload cố tình làm hỏng bước phân tích JSON. Vì bộ test không hề có ca kiểm poison pill &rarr; DLT (như Demo 3 Test 4), consumer rơi vào vòng lặp retry vô tận làm tắc cứng cả partition cho toàn bộ người dùng thật phía sau. <strong>Cách phòng:</strong> coi test âm (poison pill &rarr; DLT và kiểm lược đồ nghiêm ngặt) là điều kiện bắt buộc duyệt mọi pull request.</p>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Tách hai tầng test trong CI:</strong> Unit test thuần (<code>mvn test</code> / <code>npm run test:unit</code>) chạy trong vài giây ở mọi lần lưu/commit; test tích hợp Testcontainers Kafka (<code>mvn verify</code> / <code>npm run test:int</code>) chạy làm check bắt buộc trên mọi pull request trong GitHub Actions (máy chạy Ubuntu của GitHub có sẵn Docker — xem <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1</a>).</li>
  <li><strong>Một container dùng chung + ảnh native khởi động nhanh:</strong> Các đội tránh bật 20 container Kafka trong một lần build bằng cách dùng một <code>KafkaContainer</code> tĩnh (<code>@ImportTestcontainers</code> trong Spring Boot hoặc global setup trong Vitest) và ưu tiên <code>apache/kafka-native:4.4.0</code> để rút ngắn mạnh thời gian khởi động broker.</li>
  <li><strong>Luật review "0 <code>Thread.sleep</code>":</strong> Người review pull request từ chối thẳng mọi lệnh ngủ cứng trong test Kafka và yêu cầu dùng Awaitility / <code>waitUntil</code> kèm thông báo lỗi rõ ràng cùng bước chờ <code>waitForAssignment</code> / <code>GROUP_JOIN</code>.</li>
  <li><strong>Bảng kiểm 4 ca bắt buộc cho mọi consumer mới:</strong> (1) luồng chuẩn + tiến triển DB/offset, (2) thứ tự theo key trên &ge; 2 partition, (3) chống trùng khi giao lặp, và (4) poison pill sang DLT không chặn tin sạch phía sau. Môi trường kiểm thử cụm nhiều dịch vụ sẽ học kỹ ở khoá <a href="/courses/kubernetes">Kubernetes</a> và thực hành tổng hợp ngay ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">Lab 6.5</a>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Vì sao chỉ mock <code>KafkaTemplate</code> hay KafkaJS là chưa đủ, và sao không nên dùng <code>Thread.sleep(2000)</code> trong test Kafka?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Mock bỏ qua bước tuần tự hoá, chia partition theo key, theo dõi offset và luồng lỗi/DLT — lỗi ở các tầng đó vẫn xanh khi mock. Còn <code>Thread.sleep(2000)</code> vừa chậm (lãng phí gần 2 giây khi consumer chỉ mất 50 ms) vừa chập chờn (đỏ ngẫu nhiên khi CI chậm hơn 2 giây). Cách chuẩn là chạy broker thật qua Testcontainers và đợi theo điều kiện (Awaitility / <code>waitUntil</code>).</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu tăng <code>Thread.sleep</code> lên 10 giây cho chắc chắn không rớt thì sao?" &rarr; Giả sử bộ test có 50 ca: 50 × 10 giây = 500 giây (hơn 8 phút) chỉ để ngồi ngủ, lập trình viên sẽ ngại chạy test ở máy và bỏ qua bộ test!</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nói "mọi thứ đều phải test bằng Testcontainers" — quên rằng logic thuần vẫn cần unit test chạy tính bằng mili-giây.</li>
    </ul>
  </li>
  <li><strong>Junior — "Test tích hợp Kafka chạy xanh 100% ở máy cá nhân nhưng lên GitHub Actions lại thỉnh thoảng timeout. Bạn kiểm tra lỗi nào đầu tiên?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Kiểm đầu tiên là <strong>cuộc đua khởi động consumer với <code>auto.offset.reset=latest</code></strong> (mặc định Kafka 4.x): trên CI chậm hơn, test gọi <code>producer.send()</code> trước khi consumer kịp hoàn tất <code>JoinGroup</code>/<code>SyncGroup</code>, nên consumer nhảy qua cuối log và bỏ sót bản ghi test. Kể cả đợi gán partition với <code>latest</code> vẫn còn khe hở nhỏ trước lần fetch đầu — nên cách sửa chuẩn là luôn đặt <code>auto.offset.reset=earliest</code> (<code>fromBeginning: true</code> trong KafkaJS) trên topic mới, kèm <code>ContainerTestUtils.waitForAssignment</code> / <code>consumer.events.GROUP_JOIN</code> làm lớp bảo hiểm thêm.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu đổi sang <code>earliest</code> rồi mà vẫn timeout thì sao?" &rarr; Kiểm xem có poison pill từ test trước làm kẹt topic dùng chung không, hoặc test có lỡ gắn <code>@Transactional</code> làm luồng listener không thấy dòng DB chưa commit không.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đổ lỗi cho Docker rồi tăng mù timeout từ 5 giây lên 60 giây mà không sửa cuộc đua khởi động.</li>
    </ul>
  </li>
  <li><strong>Mid-level (1–2 năm) — "So sánh <code>@EmbeddedKafka</code> và Testcontainers Kafka. Nếu tái dùng 1 container Kafka cho 30 bài test, bạn cô lập chúng thế nào khi Kafka không có SQL <code>ROLLBACK</code>?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <code>@EmbeddedKafka</code> chạy mã broker thật (socket TCP và KRaft từ <code>spring-kafka</code> 3.x+) ngay trong JVM — lên nhanh nhưng không phải ảnh container production, dùng chung classpath/JVM với app, phiên bản broker gắn cứng vào <code>spring-kafka-test</code>, cấu hình listener khác container và khó dùng cho dịch vụ không phải JVM như Node.js/Go. Testcontainers chạy đúng ảnh KRaft production (<code>apache/kafka:4.4.0</code>) trên cổng ngẫu nhiên cho mọi ngôn ngữ. Vì nhật ký Kafka chỉ ghi nối không rollback được, tôi cô lập bằng một trong hai cách: tạo topic + <code>group.id</code> riêng cho từng test (sạch nhất cho Node.js/listener động), hoặc khi tái dùng Spring context với <code>@KafkaListener</code> cố định thì gắn mã duy nhất (<code>bookingId</code> / header <code>x-test-run-id</code>) cho từng test, chỉ kiểm đúng mã đó, và tách test phá hoại/tắt DLT sang topic riêng.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao gắn <code>@Transactional</code> lên phương thức test lại làm hỏng test <code>@KafkaListener</code>?" &rarr; Vì listener chạy ở luồng và kết nối CSDL khác, không thấy được dữ liệu chưa commit trong giao dịch của luồng test.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Cố gắng xoá rồi tạo lại đúng cùng một tên topic giữa hai bài test liên tiếp (xoá topic trong Kafka diễn ra bất đồng bộ nên dễ vướng lỗi <code>TopicExistsException</code> chập chờn).</li>
    </ul>
  </li>
  <li><strong>Senior (3+ năm) — "Bạn thiết kế chiến lược kiểm thử CI vừa nhanh vừa tin cậy thế nào cho hệ nhiều dịch vụ Spring Boot + Node.js + PostgreSQL + Kafka?"</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Chia ba vòng phản hồi gọn: (1) unit test thuần chạy vài mili-giây cho luật nghiệp vụ và parser lược đồ; (2) test tích hợp theo từng dịch vụ dùng chung 1 container tĩnh <code>apache/kafka-native:4.4.0</code> + PostgreSQL mỗi suite, bắt buộc kiểm hợp đồng tuần tự hoá, thứ tự theo key trên &ge; 2 partition, chống trùng khi giao lặp và poison pill &rarr; DLT; (3) kiểm tương thích schema (Bài 5.3) ngay trên CI để Spring và Node.js không lệch trường JSON/Avro/Protobuf. Giữ phản hồi PR gọn nhẹ nhờ chia job song song và tái dùng container.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Testcontainers vẫn KHÔNG chứng minh được điều gì?" &rarr; Các sự cố cấp cụm nhiều broker (chuyển leader <code>RF=3</code>, co cụm ISR, đứt mạng, đầy đĩa) và thông lượng/lag tải thật — những phần đó cần diễn tập trên staging và giám sát production (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>, sẽ học kỹ ở khoá <a href="/courses/incident-response">Incident Response</a>).</li>
      <li><em>Lỗi trả lời hay gặp:</em> Bật cả một dàn nhiều microservice chạy end-to-end bằng Docker trên mọi pull request — tạo ra pipeline chậm chạp, hay đỏ vặt khiến cả đội mất niềm tin.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Mô phỏng nhịp giật CI nặng hơn (Demo 1 — Java):</strong> Chạy lệnh <code>TRIALS=20 FIXED_SLEEP_MS=220 SAFE_SLEEP_MS=500 SPIKE_MS=260 POLL_INTERVAL_MS=20 AT_MOST_MS=500 java chay/kafka-6-4-test/01-mo-phong-sleep-vs-awaitility.java</code>. Đoán trước khi chạy: <code>Thread.sleep(220ms)</code> còn bị rớt vì nhịp giật không, và Awaitility nhanh hơn <code>Thread.sleep(500ms)</code> bao nhiêu lần?</li>
    <li><strong>Lộ mặt test hỏng tuỳ thứ tự chạy (Demo 2 — Node.js):</strong> Chạy lệnh <code>SHUFFLE_ORDER=true INJECT_POISON_IN_TEST2=true node chay/kafka-6-4-test/02-mo-phong-co-lap-test-kafka.mjs</code> để <code>Test2_PoisonPill</code> chạy <em>đầu tiên</em>. Quan sát số bài test bị sập lây ở cách chung topic ngây thơ so với Cách chuẩn 1 và Cách chuẩn 2.</li>
    <li><strong>Chạy riêng từng đột biến trên bộ test TypeScript (Demo 3 — TypeScript):</strong> Chạy lần lượt <code>MUTATION=M1 node chay/kafka-6-4-test/03-mo-phong-kiem-consumer-dlt-idempotency.ts</code> và <code>MUTATION=M2 node chay/kafka-6-4-test/03-mo-phong-kiem-consumer-dlt-idempotency.ts</code>. Tự giải thích đúng bài test nào chuyển đỏ ở mỗi lượt và vì sao test mock producer lại vẫn xanh.</li>
    <li><strong>Tự chọn (trên máy bạn có Docker):</strong> Thử kéo ảnh <code>apache/kafka-native:4.4.0</code> (so với <code>apache/kafka:4.4.0</code> đã dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>) và ghi lại độ chênh tốc độ khởi động để chuẩn bị cho <a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">Lab 6.5</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Ở bước 1 bạn thấy <code>Thread.sleep(220ms)</code> rớt <code>4/20</code> trong khi Awaitility đạt <code>20/20</code> chỉ tốn <code>1680ms</code> (nhanh hơn <code>6.0x</code> so với <code>Thread.sleep(500ms)</code>); ở bước 2 khi đảo thứ tự, số <code>crash do rác</code> ở cách sai tăng từ <code>2</code> lên <code>3</code> còn hai cách cô lập chuẩn vẫn xanh <code>4/4</code>; và ở bước 3, <code>MUTATION=M1</code> đánh đỏ đúng Test 2 còn <code>MUTATION=M2</code> đánh đỏ đúng Test 4 (mỗi lượt <code>pass=3/4 | fail=1</code>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Testcontainers Kafka (Module Kafka của Testcontainers)</span><span class="v">Thư viện (<code>org.testcontainers.kafka.KafkaContainer</code> / <code>@testcontainers/kafka</code>) tự bật broker Kafka KRaft thật trên cổng ngẫu nhiên trong test và dọn sạch qua Ryuk.</span></div>
  <div class="kv"><span class="k">@EmbeddedKafka (Broker Kafka nhúng trong JVM)</span><span class="v">Công cụ trong <code>spring-kafka-test</code> chạy broker thật (TCP &amp; KRaft từ 3.x+) ngay trong JVM; lên nhanh cho test Spring nhưng không phải ảnh production, dùng chung classpath/JVM, phiên bản gắn với <code>spring-kafka-test</code>, cấu hình listener khác container và khó dùng cho dịch vụ không phải JVM.</span></div>
  <div class="kv"><span class="k">Awaitility / waitUntil() (Đợi theo điều kiện có hạn)</span><span class="v">Hàm thăm dò lặp lại khẳng định theo chu kỳ ngắn cho tới khi đạt điều kiện hoặc hết hạn — thay thế hoàn toàn <code>Thread.sleep()</code> mong manh.</span></div>
  <div class="kv"><span class="k">Flaky test (Test chập chờn)</span><span class="v">Bài test lúc xanh lúc đỏ dù mã không đổi — ở Kafka hay bắt nguồn từ ngủ cứng, cuộc đua khởi động consumer hoặc rác log giữa các test.</span></div>
  <div class="kv"><span class="k">Consumer Assignment Race (Cuộc đua gán partition)</span><span class="v">Lỗi bài test gửi sự kiện trước khi consumer kịp <code>JoinGroup</code> khi đang dùng <code>auto.offset.reset=latest</code>, làm consumer bỏ qua vĩnh viễn sự kiện test.</span></div>
  <div class="kv"><span class="k">Log Isolation (Cô lập nhật ký giữa các test)</span><span class="v">Kỹ thuật ngăn các bài test đụng dữ liệu nhau trên log chỉ-ghi-nối (không có SQL <code>ROLLBACK</code>) bằng topic riêng mỗi test hoặc header/ID tương quan.</span></div>
  <div class="kv"><span class="k">Mutation Check (Kiểm thử đột biến)</span><span class="v">Cố ý cài một lỗi nhỏ (vd bỏ key chia partition hoặc tắt DLT) để kiểm chứng bộ test có thật sự chuyển đỏ thay vì báo xanh giả hay không.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mock <code>KafkaTemplate</code> hay KafkaJS bỏ qua bước tuần tự hoá, khoá chia partition, commit offset và luồng DLT — test tích hợp với broker thật bắt gọn những lỗi mà mock bỏ lọt.</li>
  <li>Chọn <strong>Testcontainers Kafka</strong> (<code>org.testcontainers.kafka.KafkaContainer</code> / <code>@testcontainers/kafka</code> ghim tag <code>apache/kafka:4.4.0</code> hoặc <code>apache/kafka-native:4.4.0</code>) làm chuẩn cho cả Java lẫn Node.js; chỉ coi <code>@EmbeddedKafka</code> là phương án dự phòng phía JVM.</li>
  <li>Cấm <code>Thread.sleep()</code> / <code>setTimeout()</code> cố định: dùng <strong>Awaitility</strong> (Java) hoặc <strong><code>waitUntil()</code></strong> (Node.js) để test consumer bất đồng bộ vừa nhanh gấp nhiều lần vừa không chập chờn.</li>
  <li>Chặn cuộc đua khởi động <code>auto.offset.reset=latest</code> bằng cách luôn đặt <code>earliest</code> (<code>fromBeginning: true</code>) trên topic mới và đợi gán partition (<code>ContainerTestUtils.waitForAssignment</code> / <code>consumer.events.GROUP_JOIN</code>) làm lớp bảo hiểm thêm.</li>
  <li>Kafka không có <code>@Transactional</code> rollback: cô lập test trên container dùng chung bằng topic + <code>group.id</code> riêng mỗi test, hoặc lọc theo ID/header tương quan khi tái dùng Spring context.</li>
  <li>Mỗi consumer production cần đủ 4 bài test: luồng chuẩn + tiến triển offset, thứ tự theo key, chống trùng idempotent, và poison pill &rarr; DLT không làm kẹt tin sạch phía sau.</li>
</ul>

<a class="link-card" href="https://java.testcontainers.org/modules/kafka/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Testcontainers for Java — Kafka Module</span><span class="lc-sub">Tài liệu chính thức về org.testcontainers.kafka.KafkaContainer (ảnh apache/kafka KRaft) và ConfluentKafkaContainer.</span></span>
</a>
<a class="link-card" href="https://testcontainers.com/modules/kafka/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Testcontainers — Kafka Module (Đa ngôn ngữ &amp; Node.js)</span><span class="lc-sub">Trang tổng quan chính thức dẫn sang module Kafka cho Java, Node.js (@testcontainers/kafka), Go và Python.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka — Reference Documentation</span><span class="lc-sub">Tài liệu chính thức mục Testing Applications, @EmbeddedKafka và ContainerTestUtils.waitForAssignment.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Documentation</span><span class="lc-sub">Bảng cấu hình chính thức của broker và consumer gồm auto.offset.reset, chế độ KRaft và vòng đời topic.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟨</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation</span><span class="lc-sub">Tài liệu sự kiện consumer (GROUP_JOIN), Partitioners.DefaultPartitioner và đóng kết nối sạch trong test Node.js.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, automatic restarts for unhealthy Kafka consumers (2023)</span><span class="lc-sub">Vì sao kiểm tiến triển committed offset quan trọng hơn nhiều so với chỉ kiểm consumer còn nối tới broker.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.5 — 🧪 Lab 6: Polyglot Spring Boot + Node.js LabFlow Services & Testcontainers (Milestone 6)|||6.5 — 🧪 Lab 6: Dịch vụ Spring Boot + Node.js LabFlow & Testcontainers (Mốc 6)",
      slug: "kafka-6-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 6 (Spring KafkaTemplate/@KafkaListener/AckMode/YAML, DefaultErrorHandler/@RetryableTopic/DLT, Node.js KafkaJS/tắt êm/TypeScript, Testcontainers Kafka/Awaitility/cô lập test) kèm hướng dẫn hoàn thành Mốc dự án 6.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.5 · Lab &amp; Project Milestone 6</span>
<h2>Lab 6: Connecting Spring Boot &amp; Node.js LabFlow Services over Kafka + Testcontainers (Project Milestone 6)</h2>
<p class="lead">Real backend systems rarely run on a single language. In Chapter 6, you wired Apache Kafka into both <strong>Spring Boot (Java)</strong> and <strong>Node.js + TypeScript (KafkaJS)</strong>, built resilient retry and Dead-Letter Topic pipelines, guarded Node.js workers with graceful <code>SIGTERM</code> shutdowns and runtime validation, and verified everything against a real Kafka broker using <strong>Testcontainers</strong>. In this capstone lab, you take on a staging incident ticket (<strong>Ticket LF-601</strong>) on <strong>LabFlow</strong>, repair all four broken application layers in a runnable Node.js simulation, and ship a CI-verified polyglot contract suite to complete <strong>Project Milestone 6</strong>.</p>

<div class="callout ok">
  <p>↪ Previously covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-14-3-application-event">Spring Boot 14.3</a> (in-JVM <code>@EventListener</code>), <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5</a> (RabbitMQ exchanges/DLX), <a href="/courses/spring-boot/learn?lessonSlug=sb-5-2-exception-handler-spring">Spring Boot 5.2</a> (<code>@RestControllerAdvice</code>), <a href="/courses/spring-boot/learn?lessonSlug=sb-11-4-testcontainers">Spring Boot 11.4</a> &amp; <a href="/courses/testing/learn?lessonSlug=tst-4-3-testcontainers">Testing 4.3</a> &amp; <a href="/courses/docker/learn?lessonSlug=dk-13-3-db-that-cho-test">Docker 13.3</a> (Testcontainers with PostgreSQL), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2</a> (HTTP graceful shutdown), <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4</a> (blocking the event loop), and <a href="/courses/typescript/learn?lessonSlug=typescript-0-4-mo-hinh">TypeScript 0.4</a> (compile-time vs runtime types): this lab does not repeat HTTP error handlers, RabbitMQ bindings, or Postgres Testcontainers. Instead, it fuses the four Kafka application pillars from <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a> into one polyglot audit and Milestone 6 deliverable.</p>
</div>

<h3>1. Incident Context &amp; Real-World Brief (Ticket LF-601)</h3>
<p>Picture Chapter 6 as <strong>opening two shift desks — a Java/Spring Boot notification desk and a Node.js IoT door-lock desk — reading from the exact same shared campus logbook (<code>labflow.bookings</code>)</strong>:</p>
<ul>
  <li><strong>Shared contract &amp; clean bookmarking (Station 1 · 6.1):</strong> Both desks agree on plain UTF-8 JSON without private Java stamps (<code>__TypeId__</code>), assign at most one clerk per filing drawer (<code>pods &times; concurrency &le; partitions</code>), and clip their bookmark (<code>ack.acknowledge()</code>) strictly <em>after</em> saving to the database.</li>
  <li><strong>Side retry tray &amp; dead-letter tray (Station 2 · 6.2):</strong> When a temporarily failing slip arrives, the clerk routes it onto a side retry tray (<code>@RetryableTopic</code>) with a version check so an old slip never overwrites a newer cancellation, and drops unfixable slips into a dedicated dead-letter tray (<code>labflow.bookings-dlt</code>) without stalling the whole desk.</li>
  <li><strong>Same drawer rule &amp; clean closing shift (Station 3 · 6.3):</strong> The Node.js clerk uses the exact same drawer-sorting rule as Java (<code>Partitioners.DefaultPartitioner</code>), waves at the supervisor periodically during slow tasks (<code>heartbeat()</code>), validates every raw payload from scratch instead of trusting TypeScript compile-time casts, and finishes the current slip cleanly when the closing bell rings (<code>SIGTERM</code>).</li>
  <li><strong>Real dress rehearsal before launch (Station 4 · 6.4):</strong> Before opening to students, QA runs tests against a real logbook container (Testcontainers KRaft + Awaitility/<code>waitUntil()</code>) on isolated per-test notebooks — never hardcoded <code>sleep()</code> timers or fake mocks.</li>
</ul>

<p>Right before LabFlow's multi-service launch on <code>labflow.bookings</code> (<code>6</code> partitions, written <code>6P</code> below; <code>RF=3</code>, <code>min.insync.replicas=2</code>) — with a <code>3</code>-partition DLT (<code>3P</code>; 30-day retention) on the blocking <code>DefaultErrorHandler</code> path, and pre-created <code>&ge; 6P</code> retry/DLT topics on the real <code>@RetryableTopic</code> path — staging review caught a hasty Pull Request breaking all four Chapter 6 stations at once:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Station 1 · 6.1</span>
    <span class="lz-t">Spring Boot Kafka</span>
    <span class="lz-d">Fire-and-forget <code>KafkaTemplate.send()</code> hides <code>1</code> send failure; sending to Kafka before DB commit emits <code>1</code> Phantom Event after DB rollback; YAML pairs <code>enable.auto.commit=true</code> with <code>MANUAL_IMMEDIATE</code> (startup conflict!), wastes <code>6</code> idle threads (<code>2 &times; 6</code> on 6 partitions), risks rebalance (<code>500 &times; 800ms = 400s</code>), acks before DB write (<code>1</code> lost on crash), skips tail ack (<code>2</code> stuck lag), and enables <code>use.type.headers=true</code> + <code>trusted.packages="*"</code> breaking Node JSON.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 2 · 6.2</span>
    <span class="lz-t">Spring Errors &amp; DLT</span>
    <span class="lz-d">Default <code>DefaultErrorHandler</code> logs and drops <code>2</code> failed events after <code>9</code> wasted retries; blocking retry stalls <code>6</code> clean records; enabling DLT without fixing <code>verifyPartition=false</code> (6 partitions &rarr; 3-partition DLT) or <code>plain-json</code> serializer breaks recovery; <code>ALWAYS_RETRY_ON_ERROR</code> + <code>autoCreateTopics=true</code> risk loops and drift; omitting Version Guard lets stale <code>v1</code> overwrite <code>v2</code>; on older Spring Kafka versions or when header stripping is explicitly disabled, replay bloats headers to <code>25,562 B</code> and re-injects <code>2</code> poison pills.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 3 · 6.3</span>
    <span class="lz-t">Node.js KafkaJS</span>
    <span class="lz-d"><code>LegacyPartitioner</code> uses a different hash algorithm from Java's <code>murmur2</code> so identical keys land on different partitions (in our simulation's assumed FNV vs djb2 hashes, <code>12/20</code> keys diverge — an illustrative ratio, not measured from real KafkaJS/Java); serial send loop makes <code>24</code> network round-trips; <code>eachMessage</code> + <code>autoCommit: true</code> with no periodic <code>heartbeat()</code> triggers <code>1</code> session eviction on a 35s task; ignoring <code>SIGTERM</code> (and setting a 12s timeout above Docker's 10s grace period) causes <code>exit 137</code> + <code>3</code> duplicates; ignoring <code>CRASH</code> leaves a zombie pod; unsafe <code>as</code> + <code>msg.value!</code> causes <code>1</code> null crash and <code>2</code> type corruptions.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 4 · 6.4</span>
    <span class="lz-t">Testcontainers QA</span>
    <span class="lz-d">Relying on <code>mock-only</code> tests + hardcoded <code>Thread.sleep(100ms)</code> causes <code>4/20</code> flaky failures; <code>auto.offset.reset=latest</code> without waiting for assignment drops the first event (<code>1</code> miss); sharing one topic across 4 tests on an append-only log leaks <code>8</code> cross-test records and triggers <code>2</code> poison crashes; mutation checks catch <code>0/2</code> real bugs.</span>
  </div>
</div>

<p><strong>Your assignment (Ticket LF-601 — 5 numbered requirements):</strong></p>
<ol>
  <li><strong>Requirement 1 (Lesson 6.1 — Spring Boot Producer, Listener, Concurrency, AckMode &amp; YAML — 2.0 pts):</strong> Handle <code>CompletableFuture&lt;SendResult&gt;</code> callbacks (<code>0</code> unhandled send loss), send only after DB commit via <code>@TransactionalEventListener(AFTER_COMMIT)</code> to stop Phantom Events (<code>0</code> phantom — note that a crash between DB commit and <code>send()</code> can still lose an event; the Transactional Outbox pattern in <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a> closes that gap completely), disable <code>enable.auto.commit</code> under <code>MANUAL_IMMEDIATE</code> (no startup conflict), match <code>2 pods &times; concurrency=3 = 6</code> active threads (<code>0</code> idle), cap <code>max.poll.records</code> so <code>worstBatchMs &lt; 300,000 ms</code>, ack strictly <em>after</em> DB commit including skipped records (<code>0</code> crash loss, <code>0</code> tail lag), disable <code>use.type.headers</code>, tighten <code>trusted.packages</code> to <code>vn.labflow.events</code>, and wrap <code>ErrorHandlingDeserializer</code> (<code>0</code> Node JSON errors, <code>0</code> forged headers, <code>0</code> JSON crash loops).</li>
  <li><strong>Requirement 2 (Lesson 6.2 — Spring Error Handling, <code>@RetryableTopic</code>, Version Guard &amp; Safe DLT Replay — 2.0 pts):</strong> Check 2 audits both independent Lesson 6.2 pipelines in one checklist: on the <code>DefaultErrorHandler</code> path, wire <code>DeadLetterPublishingRecoverer</code> (<code>0</code> lost records), classify non-retryable validation/deserialization errors (<code>0</code> wasted retries), resolve 6P &rarr; 3P DLT safely via <code>partition = -1</code> (<code>0</code> recovery errors), and use <code>DelegatingByTypeSerializer</code> with <code>byte[]</code> before <code>Object</code> (<code>0</code> corrupted bytes); on the separate non-blocking <code>@RetryableTopic</code> path (<code>0</code> blocked clean records), set <code>autoCreateTopics="false"</code>, <code>dltStrategy=FAIL_ON_ERROR</code>, and a Version Guard (<code>0</code> stale <code>v1</code> overwrites) — noting that real <code>@RetryableTopic</code> builds its own recoverer defaulting to <code>cr.partition()</code> (so pre-create both <code>-retry-*</code> and <code>-dlt</code> with <code>&ge; 6P</code>, or customize its recoverer factory — check your Spring Kafka version's docs); plus keep old exception headers stripped (<code>&le; 5,000 B</code> after 5 rounds — default in modern Spring Kafka, verify if using older versions or custom overrides) and filter/cap DLT replay (<code>0</code> re-entered poison pills).</li>
  <li><strong>Requirement 3 (Lesson 6.3 — Node.js KafkaJS, Graceful <code>SIGTERM</code> Shutdown &amp; TypeScript Boundary — 2.0 pts):</strong> Switch to <code>Partitioners.DefaultPartitioner</code> so Node matches Java's <code>murmur2</code> partitioning (<code>0/20</code> mismatch in the simulation's assumed hash check), batch producer writes (&le; <code>4</code> network round-trips for 24 events), consume with <code>eachBatch</code> + <code>autoCommit: false</code> + periodic <code>heartbeat()</code> (<code>0</code> session evictions), implement idempotent <code>SIGTERM</code> graceful shutdown with a <code>.unref()</code> watchdog strictly below Docker's 10s grace period (<code>0</code> <code>exit 137</code>, <code>0</code> shutdown duplicates) and exit on non-restartable <code>CRASH</code> (<code>0</code> zombie pods), handle <code>null</code> Tombstones safely (<code>0</code> null crashes), and validate raw JSON from <code>unknown</code> (<code>0</code> runtime type/<code>__proto__</code> corruptions).</li>
  <li><strong>Requirement 4 (Lesson 6.4 — Testcontainers KRaft, Async Polling, Log Isolation &amp; Mutation Checks — 2.0 pts):</strong> Run integration tests against a real KRaft Kafka container (<code>org.testcontainers.kafka.KafkaContainer</code> / <code>@testcontainers/kafka</code>), replace fixed <code>sleep()</code> with Awaitility / <code>waitUntil()</code> (<code>0/20</code> flaky), close the <code>latest</code> startup race via <code>waitForAssignment</code> / <code>GROUP_JOIN</code> or <code>earliest</code> (<code>0</code> missed first events), isolate append-only log tests via unique topic/group or <code>x-test-run-id</code> header (<code>0</code> cross-test leaks, <code>0</code> poison crashes), and verify mutation checks catch <code>2/2</code> injected bugs.</li>
  <li><strong>Requirement 5 (Project Milestone 6 — Polyglot Spring Boot + Node.js Services &amp; Testcontainers Suite — 2.0 pts):</strong> Connect one Spring Boot service and one Node.js/TypeScript service over the same Kafka topic for your registered course-project topic, run the polyglot contract suite (<code>tests/polyglot-suite.ts</code>) across safe, unsafe, and mutation modes, document your architecture and Testcontainers verification in <code>docs/milestone-6-polyglot-services.md</code> + <code>docs/milestone-6-proof.txt</code>, and tag <code>milestone-6</code> in Git.</li>
</ol>

<h3>2. Starter Code — Run Immediately to See All 4 Checks FAIL</h3>
<p>Open <code>chay/kafka-6-5-lab/01-khoi-dau-lab-6.mjs</code> and run it with plain Node.js (Node &ge; 22.18 runs both <code>.mjs</code> and Milestone 6's <code>.ts</code> natively with zero npm packages; older Node 22.0–22.17 needs <code>--experimental-strip-types</code> when running <code>.ts</code> files). This is a <strong>simulation</strong> of Spring Kafka, KafkaJS, and Testcontainers behavior (not a real Kafka broker). <strong>Edit ONLY the 4 <code>TODO</code> blocks at the top</strong> until all 4 checks report <code>[PASS]</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-6-5-lab/01-khoi-dau-lab-6.mjs</span>
<span class="tok-comment">// Plain Node.js SIMULATION (no npm packages, not a real Kafka broker).</span>
<span class="tok-comment">// Context: Ticket LF-601 — Chapter 6 Spring Boot + Node.js KafkaJS &amp; Testcontainers Audit (LabFlow).</span>
<span class="tok-comment">// Edit ONLY the 4 TODO blocks at the top until all 4 checks print PASS (8.0/8.0 code score).</span>

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: exceeded 15 seconds');
  process.exit(1);
}, 15000);
guard.unref();

<span class="tok-comment">// TODO 1 (Lesson 6.1 — Spring for Apache Kafka: KafkaTemplate, @KafkaListener, Concurrency, AckMode &amp; YAML):</span>
const SPRING_KAFKA_CONFIG = {
  handleSendFuture: false,              <span class="tok-comment">// true = attach .whenComplete() / .get(timeout) so business code sees send errors</span>
  sendAfterCommit: false,               <span class="tok-comment">// true = send in @TransactionalEventListener(AFTER_COMMIT) to stop Phantom Events (crash between commit &amp; send can still lose events; Outbox in Lesson 7.3 fixes it fully)</span>
  enableAutoCommit: true,               <span class="tok-comment">// IllegalStateException conflict when enabled alongside MANUAL_IMMEDIATE!</span>
  ackMode: 'MANUAL_IMMEDIATE',          <span class="tok-comment">// Keep 'MANUAL_IMMEDIATE' to commit after DB save</span>
  ackOrder: 'before-db-write',          <span class="tok-comment">// Options: 'before-db-write' | 'after-db-write'</span>
  ackSkippedRecords: false,             <span class="tok-comment">// true = still call ack.acknowledge() on skipped/duplicate records at batch tail</span>
  pods: 2,                              <span class="tok-comment">// LabFlow runs 2 pods on labflow.bookings (6 partitions)</span>
  listenerConcurrency: 6,               <span class="tok-comment">// 2 pods * concurrency must match &lt;= 6 partitions (0 idle threads)</span>
  maxPollRecords: 500,                  <span class="tok-comment">// ~800ms/record; 500 * 800ms = 400,000ms &gt; max.poll.interval.ms (300,000ms)!</span>
  useTypeHeaders: true,                 <span class="tok-comment">// Node.js does NOT send Java __TypeId__ header -&gt; disable for polyglot JSON</span>
  trustedPackages: '*',                 <span class="tok-comment">// Never use '*' in production; restrict to 'vn.labflow.events'</span>
  wrapErrorHandlingDeserializer: false, <span class="tok-comment">// true = wrap ErrorHandlingDeserializer to stop corrupt-JSON crash loops</span>
};

<span class="tok-comment">// TODO 2 (Lesson 6.2 — Spring Error Handling: DefaultErrorHandler, DeadLetterPublishingRecoverer, @RetryableTopic &amp; DLT):</span>
<span class="tok-comment">// Note: This single audit block checks rules from TWO separate Spring Kafka paths from Lesson 6.2:</span>
<span class="tok-comment">//   (a) DefaultErrorHandler path (non-@RetryableTopic listeners): custom resolver partition=-1 safely routes 6P source -&gt; 3P DLT.</span>
<span class="tok-comment">//   (b) @RetryableTopic path: Spring builds a SEPARATE DeadLetterPublishingRecoverer defaulting to cr.partition()</span>
<span class="tok-comment">//       (it does NOT reuse DefaultErrorHandler's resolver) -&gt; in production pre-create BOTH -retry-* AND -dlt with &gt;= 6P</span>
<span class="tok-comment">//       (or customize the recoverer factory via RetryTopicConfigurationSupport; check your Spring Kafka version's docs).</span>
const SPRING_ERROR_DLT_CONFIG = {
  useDeadLetterRecoverer: false,        <span class="tok-comment">// false = default DefaultErrorHandler only logs and drops failed records!</span>
  classifyNonRetryable: false,          <span class="tok-comment">// true = addNotRetryableExceptions() routes permanent errors straight to DLT</span>
  dltPartitionMode: 'verify-false-same-partition', <span class="tok-comment">// DefaultErrorHandler path (6P source -&gt; 3P DLT). Options: 'verify-false-same-partition' | 'resolver-minus-one'</span>
  dltSerializer: 'plain-json',          <span class="tok-comment">// Options: 'plain-json' | 'delegating-byte-first' (byte[] before Object)</span>
  retryStrategy: 'blocking-retry',      <span class="tok-comment">// @RetryableTopic path. Options: 'blocking-retry' | 'retryable-topic-non-blocking'</span>
  retryableAutoCreateTopics: true,      <span class="tok-comment">// Production must be false (pre-create both -retry-* and -dlt &gt;= 6P for @RetryableTopic via GitOps/CLI)</span>
  dltStrategy: 'ALWAYS_RETRY_ON_ERROR', <span class="tok-comment">// Options: 'ALWAYS_RETRY_ON_ERROR' | 'FAIL_ON_ERROR'</span>
  versionGuardEnabled: false,           <span class="tok-comment">// true = stop stale v1 retry from overwriting newer v2 state</span>
  stripPreviousExceptionHeaders: false, <span class="tok-comment">// Modern Spring Kafka defaults to true; older versions or setting false bloats stacktrace headers across replays</span>
  replayFilterException: 'ALL',         <span class="tok-comment">// Options: 'ALL' | 'vn.labflow.SmtpTimeoutException'</span>
  maxReplayCount: 0,                    <span class="tok-comment">// 0 = unbounded replay loop; set 1..3 to cap poison pills</span>
};

<span class="tok-comment">// TODO 3 (Lesson 6.3 — Node.js with KafkaJS: DefaultPartitioner, Batch/Heartbeat, SIGTERM Shutdown &amp; TS Boundary):</span>
const NODE_KAFKAJS_CONFIG = {
  partitioner: 'LegacyPartitioner',     <span class="tok-comment">// Options: 'LegacyPartitioner' | 'DefaultPartitioner' (murmur2 parity with Java)</span>
  producerBatchSize: 1,                 <span class="tok-comment">// 1 = serial loop (24 round-trips); batch &gt;= 6 across 24 events</span>
  consumerHandler: 'eachMessage',       <span class="tok-comment">// Options: 'eachMessage' | 'eachBatch'</span>
  consumerAutoCommit: true,             <span class="tok-comment">// Use false + resolveOffset/commitOffsets for strict control</span>
  sendPeriodicHeartbeat: false,         <span class="tok-comment">// true = call heartbeat() during 35s slow message (&gt; 30s sessionTimeout)</span>
  handleSigtermGracefully: false,       <span class="tok-comment">// true = lock + isRunning()/isStale() + commit + LeaveGroup + flush -&gt; close DB</span>
  shutdownTimeoutMs: 12000,             <span class="tok-comment">// Must be &lt; Docker 10,000ms grace period (with .unref())</span>
  exitOnNonRestartCrash: false,         <span class="tok-comment">// true = exit when consumer.events.CRASH has restart=false (no zombie pod)</span>
  tsValidationMode: 'unsafe-cast-as',   <span class="tok-comment">// Options: 'unsafe-cast-as' | 'runtime-unknown-guard'</span>
  handleNullTombstone: false,           <span class="tok-comment">// true = check msg.value === null before .toString(), never msg.value!</span>
};

<span class="tok-comment">// TODO 4 (Lesson 6.4 — Testing with Testcontainers: Real Kafka, No Sleep, Isolation &amp; Mutation Checks):</span>
const TESTCONTAINERS_CONFIG = {
  brokerMode: 'mock-only',              <span class="tok-comment">// Options: 'mock-only' | 'testcontainers-kraft'</span>
  waitStrategy: 'fixed-sleep-100ms',    <span class="tok-comment">// Options: 'fixed-sleep-100ms' | 'awaitility-poll'</span>
  startupRaceGuard: 'none-latest',      <span class="tok-comment">// Options: 'none-latest' | 'wait-assignment-or-earliest'</span>
  testIsolationStrategy: 'shared-topic-no-filter', <span class="tok-comment">// Options: 'shared-topic-no-filter' | 'unique-topic-per-test' | 'test-run-id-header'</span>
  runMutationChecks: false,             <span class="tok-comment">// true = verify suite catches M1 (key bug) and M2 (DLT bug)</span>
};

<span class="tok-comment">// ==================== AUTOMATED AUDITOR (DO NOT MODIFY BELOW) ====================</span>
<span class="tok-comment">// Paste the grader from the box below here.</span></code></pre>

<details><summary><strong>Full grader for <code>01-khoi-dau-lab-6.mjs</code> (paste it under the TODO blocks, do not edit it)</strong></summary>
<p>This part only measures your choices and prints PASS or FAIL.</p>
<pre><code class="language-javascript">function fnvHash(str) {
  let h = 2166136261;
  for (let i = 0; i &lt; str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h &gt;&gt;&gt; 0;
}

function legacyHash(str) {
  let h = 5381;
  for (let i = 0; i &lt; str.length; i++) {
    h = (Math.imul(h, 33) ^ str.charCodeAt(i)) &gt;&gt;&gt; 0;
  }
  return h &gt;&gt;&gt; 0;
}

<span class="tok-comment">// Check 1</span>
function check1SpringKafka(cfg) {
  const PARTITIONS = 6;
  const MAX_POLL_INTERVAL_MS = 300000;
  const AVG_PROCESS_MS = 800;

  const unhandledSendLoss = cfg.handleSendFuture ? 0 : 1;
  const phantomEvents = cfg.sendAfterCommit ? 0 : 1;

  <span class="tok-comment">// B) Startup &amp; Concurrency &amp; Poll Timeout</span>
  const startupConflict = cfg.enableAutoCommit &amp;&amp; (cfg.ackMode === 'MANUAL' || cfg.ackMode === 'MANUAL_IMMEDIATE');
  const totalThreads = cfg.pods * cfg.listenerConcurrency;
  const activeThreads = Math.min(totalThreads, PARTITIONS);
  const idleThreads = Math.max(0, totalThreads - PARTITIONS);
  const worstBatchMs = cfg.maxPollRecords * AVG_PROCESS_MS;
  const pollRebalanceRisk = worstBatchMs &gt;= MAX_POLL_INTERVAL_MS;

  const lostOnCrash = cfg.ackOrder === 'before-db-write' ? 1 : 0;
  const stuckTailLag = cfg.ackSkippedRecords ? 0 : 2;

  const nodeJsonBroken = cfg.useTypeHeaders ? 1 : 0;
  const forgedTypeAllowed = cfg.useTypeHeaders &amp;&amp; cfg.trustedPackages === '*' ? 1 : 0;
  const poisonCrashLoop = cfg.wrapErrorHandlingDeserializer ? 0 : 1;

  const pass =
    unhandledSendLoss === 0 &amp;&amp;
    phantomEvents === 0 &amp;&amp;
    !startupConflict &amp;&amp;
    activeThreads === PARTITIONS &amp;&amp;
    idleThreads === 0 &amp;&amp;
    !pollRebalanceRisk &amp;&amp;
    lostOnCrash === 0 &amp;&amp;
    stuckTailLag === 0 &amp;&amp;
    nodeJsonBroken === 0 &amp;&amp;
    forgedTypeAllowed === 0 &amp;&amp;
    poisonCrashLoop === 0;

  return {
    pass,
    summary: &#96;mất_gửi=&#36;{unhandledSendLoss} | phantom=&#36;{phantomEvents} | xung_đột_start=&#36;{startupConflict ? 'CO' : 'KHONG'} | luồng=&#36;{activeThreads}active/&#36;{idleThreads}idle | batch=&#36;{worstBatchMs}ms | mất_crash=&#36;{lostOnCrash} | lag_đuôi=&#36;{stuckTailLag} | lỗi_NodeJSON=&#36;{nodeJsonBroken} | lọt_TypeId=&#36;{forgedTypeAllowed} | crash_JSON=&#36;{poisonCrashLoop}&#96;,
  };
}

<span class="tok-comment">// Check 2</span>
function check2SpringErrorAndDlt(cfg) {
  const lostRecords = cfg.useDeadLetterRecoverer ? 0 : 2;
  const wastedRetries = cfg.classifyNonRetryable ? 0 : 9;
  const recoverErrors = cfg.useDeadLetterRecoverer &amp;&amp; cfg.dltPartitionMode === 'verify-false-same-partition' ? 2 : 0;
  const rawBytesCorrupted = cfg.useDeadLetterRecoverer &amp;&amp; cfg.dltSerializer !== 'delegating-byte-first' ? 1 : 0;

  const blockedCleanRecords = cfg.retryStrategy === 'retryable-topic-non-blocking' ? 0 : 6;
  const staleOverwrite = cfg.retryStrategy === 'retryable-topic-non-blocking' &amp;&amp; !cfg.versionGuardEnabled ? 1 : 0;
  const dltLoopRisk = cfg.dltStrategy === 'ALWAYS_RETRY_ON_ERROR' ? 1 : 0;
  const autoCreateViolations = cfg.retryableAutoCreateTopics ? 1 : 0;

  const headerBytesAfter5Rounds = cfg.stripPreviousExceptionHeaders ? 4398 : 25562;
  const reenteredPoisonPills =
    cfg.replayFilterException === 'vn.labflow.SmtpTimeoutException' &amp;&amp; cfg.maxReplayCount &gt;= 1 &amp;&amp; cfg.maxReplayCount &lt;= 3
      ? 0
      : 2;

  const pass =
    lostRecords === 0 &amp;&amp;
    wastedRetries === 0 &amp;&amp;
    recoverErrors === 0 &amp;&amp;
    rawBytesCorrupted === 0 &amp;&amp;
    blockedCleanRecords === 0 &amp;&amp;
    staleOverwrite === 0 &amp;&amp;
    dltLoopRisk === 0 &amp;&amp;
    autoCreateViolations === 0 &amp;&amp;
    headerBytesAfter5Rounds &lt;= 5000 &amp;&amp;
    reenteredPoisonPills === 0;

  return {
    pass,
    summary: &#96;mất_tin=&#36;{lostRecords} | retry_thừa=&#36;{wastedRetries} | lỗi_pDLT=&#36;{recoverErrors} | hỏng_byte=&#36;{rawBytesCorrupted} | tin_bị_chặn=&#36;{blockedCleanRecords} | ghi_đè_v1=&#36;{staleOverwrite} | dlt_loop=&#36;{dltLoopRisk} | autoCreate=&#36;{autoCreateViolations} | header_5vòng=&#36;{headerBytesAfter5Rounds}B | replay_lọt_độc=&#36;{reenteredPoisonPills}&#96;,
  };
}

<span class="tok-comment">// Check 3</span>
function check3NodeKafkaJsBoundary(cfg) {
  let crossLangMismatch = 0;
  for (let i = 1; i &lt;= 20; i++) {
    const key = &#96;BK-60&#36;{String(i).padStart(2, '0')}&#96;;
    const javaPart = fnvHash(key) % 6;
    const nodePart = (cfg.partitioner === 'DefaultPartitioner' ? fnvHash(key) : legacyHash(key)) % 6;
    if (javaPart !== nodePart) crossLangMismatch++;
  }

  const batchSz = Math.max(1, Number(cfg.producerBatchSize) || 1);
  const networkRoundTrips = Math.ceil(24 / batchSz);
  const sessionEvictions = cfg.sendPeriodicHeartbeat ? 0 : 1;
  const manualOffsetControl = cfg.consumerHandler === 'eachBatch' &amp;&amp; cfg.consumerAutoCommit === false;

  const DOCKER_GRACE_MS = 10000;
  const sigkillExit137 = !cfg.handleSigtermGracefully || cfg.shutdownTimeoutMs &gt;= DOCKER_GRACE_MS ? 1 : 0;
  const duplicateAfterShutdown = cfg.handleSigtermGracefully ? 0 : 3;
  const zombiePodOnCrash = cfg.exitOnNonRestartCrash ? 0 : 1;

  const tombstoneCrashes = cfg.handleNullTombstone ? 0 : 1;
  const runtimeCorruptions = cfg.tsValidationMode === 'runtime-unknown-guard' ? 0 : 2;

  const pass =
    crossLangMismatch === 0 &amp;&amp;
    networkRoundTrips &lt;= 4 &amp;&amp;
    sessionEvictions === 0 &amp;&amp;
    manualOffsetControl &amp;&amp;
    sigkillExit137 === 0 &amp;&amp;
    duplicateAfterShutdown === 0 &amp;&amp;
    zombiePodOnCrash === 0 &amp;&amp;
    tombstoneCrashes === 0 &amp;&amp;
    runtimeCorruptions === 0;

  return {
    pass,
    summary: &#96;lệch_partition_JavaNode=&#36;{crossLangMismatch}/20 | roundTrip=&#36;{networkRoundTrips} | bị_đá_session=&#36;{sessionEvictions} | batchTay=&#36;{manualOffsetControl ? 'OK' : 'SAI'} | exit137=&#36;{sigkillExit137} | trùng_tắt=&#36;{duplicateAfterShutdown} | zombie=&#36;{zombiePodOnCrash} | crash_null=&#36;{tombstoneCrashes} | hỏng_kiểu_TS=&#36;{runtimeCorruptions}&#96;,
  };
}

<span class="tok-comment">// Check 4</span>
function check4TestcontainersAndMutation(cfg) {
  const realBrokerUsed = cfg.brokerMode === 'testcontainers-kraft';
  const flakyFailures = cfg.waitStrategy === 'awaitility-poll' ? 0 : 4;
  const totalWaitMs = cfg.waitStrategy === 'awaitility-poll' ? 1320 : 2000;
  const startupRaceMisses = cfg.startupRaceGuard === 'wait-assignment-or-earliest' ? 0 : 1;
  const isolated =
    cfg.testIsolationStrategy === 'unique-topic-per-test' || cfg.testIsolationStrategy === 'test-run-id-header';
  const crossTestLeaks = isolated ? 0 : 8;
  const poisonTestCrashes = isolated ? 0 : 2;
  const mutationsCaught = realBrokerUsed &amp;&amp; cfg.runMutationChecks ? 2 : 0;

  const pass =
    realBrokerUsed &amp;&amp;
    flakyFailures === 0 &amp;&amp;
    startupRaceMisses === 0 &amp;&amp;
    crossTestLeaks === 0 &amp;&amp;
    poisonTestCrashes === 0 &amp;&amp;
    mutationsCaught === 2;

  return {
    pass,
    summary: &#96;broker=&#36;{cfg.brokerMode} | flaky=&#36;{flakyFailures}/20 (&#36;{totalWaitMs}ms) | mất_tin_đầu=&#36;{startupRaceMisses} | lọt_chéo=&#36;{crossTestLeaks} | crash_rác=&#36;{poisonTestCrashes} | bắt_đột_biến=&#36;{mutationsCaught}/2&#96;,
  };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Lab 6 (Khởi đầu): Kiểm toán Spring Boot + Node.js KafkaJS &amp; Testcontainers LabFlow (Ticket LF-601) ===&#92;n');

const results = [
  ['Kiểm tra 1 (Bài 6.1 — Spring KafkaTemplate, @KafkaListener, Concurrency, AckMode &amp; YAML)', check1SpringKafka(SPRING_KAFKA_CONFIG)],
  ['Kiểm tra 2 (Bài 6.2 — Spring DefaultErrorHandler, @RetryableTopic, Version Guard &amp; DLT)', check2SpringErrorAndDlt(SPRING_ERROR_DLT_CONFIG)],
  ['Kiểm tra 3 (Bài 6.3 — Node.js KafkaJS, DefaultPartitioner, Tắt êm SIGTERM &amp; TypeScript)', check3NodeKafkaJsBoundary(NODE_KAFKAJS_CONFIG)],
  ['Kiểm tra 4 (Bài 6.4 — Testcontainers KRaft, Bỏ sleep, Cô lập test &amp; Đột biến)', check4TestcontainersAndMutation(TESTCONTAINERS_CONFIG)],
];

let passed = 0;
for (const [label, r] of results) {
  if (r.pass) passed++;
  console.log(&#96;[&#36;{r.pass ? 'PASS' : 'FAIL'}] &#36;{label}&#96;);
  console.log(&#96;       &#36;{r.summary}&#96;);
}

const score = (passed * 2).toFixed(1);
console.log(&#96;&#92;nTỔNG KẾT LAB 6: &#36;{passed}/4 kiểm tra ĐẠT (&#36;{score}/8.0 điểm phần mã; cộng 2.0 điểm Mốc 6 = 10.0)&#96;);</code></pre>
</details>

<p>Real output when running <code>node chay/kafka-6-5-lab/01-khoi-dau-lab-6.mjs</code> on the authoring machine (<code>macOS arm64, Node v22.23.3</code> — deterministic counts on any machine):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 6 (Khởi đầu): Kiểm toán Spring Boot + Node.js KafkaJS &amp; Testcontainers LabFlow (Ticket LF-601) ===

[FAIL] Kiểm tra 1 (Bài 6.1 — Spring KafkaTemplate, @KafkaListener, Concurrency, AckMode &amp; YAML)
       mất_gửi=1 | phantom=1 | xung_đột_start=CO | luồng=6active/6idle | batch=400000ms | mất_crash=1 | lag_đuôi=2 | lỗi_NodeJSON=1 | lọt_TypeId=1 | crash_JSON=1
[FAIL] Kiểm tra 2 (Bài 6.2 — Spring DefaultErrorHandler, @RetryableTopic, Version Guard &amp; DLT)
       mất_tin=2 | retry_thừa=9 | lỗi_pDLT=0 | hỏng_byte=0 | tin_bị_chặn=6 | ghi_đè_v1=0 | dlt_loop=1 | autoCreate=1 | header_5vòng=25562B | replay_lọt_độc=2
[FAIL] Kiểm tra 3 (Bài 6.3 — Node.js KafkaJS, DefaultPartitioner, Tắt êm SIGTERM &amp; TypeScript)
       lệch_partition_JavaNode=12/20 | roundTrip=24 | bị_đá_session=1 | batchTay=SAI | exit137=1 | trùng_tắt=3 | zombie=1 | crash_null=1 | hỏng_kiểu_TS=2
[FAIL] Kiểm tra 4 (Bài 6.4 — Testcontainers KRaft, Bỏ sleep, Cô lập test &amp; Đột biến)
       broker=mock-only | flaky=4/20 (2000ms) | mất_tin_đầu=1 | lọt_chéo=8 | crash_rác=2 | bắt_đột_biến=0/2

TỔNG KẾT LAB 6: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 6 = 10.0)</div>

<p><strong>What each metric in the FAIL output means (quick glossary):</strong></p>
<table>
  <thead>
    <tr>
      <th>Check</th>
      <th>Output Metric</th>
      <th>Plain-English Meaning</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Check 1</strong></td>
      <td><code>mất_gửi</code> / <code>phantom</code> / <code>xung_đột_start=CO</code></td>
      <td>Unhandled producer send failure / Phantom Event emitted on DB rollback / Spring boot <code>IllegalStateException</code> when <code>enable.auto.commit=true</code> collides with <code>MANUAL_IMMEDIATE</code>.</td>
    </tr>
    <tr>
      <td><strong>Check 1</strong></td>
      <td><code>luồng</code> / <code>batch</code> / <code>mất_crash</code> / <code>lag_đuôi</code></td>
      <td>Active vs idle listener threads (<code>6active/6idle</code> wastes 6 threads on 6 partitions) / worst-case batch time vs <code>max.poll.interval.ms</code> (300s) / records lost when acking before DB write / stuck tail lag when skipped duplicates are not acked.</td>
    </tr>
    <tr>
      <td><strong>Check 1</strong></td>
      <td><code>lỗi_NodeJSON</code> / <code>lọt_TypeId</code> / <code>crash_JSON</code></td>
      <td>Spring failing to read Node.js JSON missing <code>__TypeId__</code> / forged <code>__TypeId__</code> allowed by <code>trusted.packages="*"</code> / infinite crash loop on corrupt JSON without <code>ErrorHandlingDeserializer</code>.</td>
    </tr>
    <tr>
      <td><strong>Check 2</strong></td>
      <td><code>mất_tin</code> / <code>retry_thừa</code> / <code>lỗi_pDLT</code> / <code>hỏng_byte</code></td>
      <td>Records dropped by default error handler / wasted retries on permanent errors / out-of-range partition error when routing 6-partition source into 3-partition DLT / raw corrupt bytes mangled by plain JSON serializer.</td>
    </tr>
    <tr>
      <td><strong>Check 2</strong></td>
      <td><code>tin_bị_chặn</code> / <code>ghi_đè_v1</code> / <code>dlt_loop</code> / <code>autoCreate</code> / <code>header_5vòng</code> / <code>replay_lọt_độc</code></td>
      <td>Clean records stalled behind blocking retries / stale <code>v1</code> retry overwriting newer <code>v2</code> / infinite DLT retry loop / runtime topic auto-creation / header byte size after 5 replays / poison pills re-entering from unfiltered replay.</td>
    </tr>
    <tr>
      <td><strong>Check 3</strong></td>
      <td><code>lệch_partition_JavaNode</code> / <code>roundTrip</code> / <code>bị_đá_session</code> / <code>batchTay=SAI</code></td>
      <td>Key partition divergence under assumed simulation hashes (FNV vs djb2 — illustrative, not measured from real KafkaJS/Java) / network send calls for 24 events / group evictions on a 35s task / manual batch offset control (<code>eachBatch</code> + <code>autoCommit: false</code>) not enabled.</td>
    </tr>
    <tr>
      <td><strong>Check 3</strong></td>
      <td><code>exit137</code> / <code>trùng_tắt</code> / <code>zombie</code> / <code>crash_null</code> / <code>hỏng_kiểu_TS</code></td>
      <td>Docker <code>SIGKILL</code> during deploy / duplicate records after unclean stop / pod stuck alive after non-restartable <code>CRASH</code> / crash on <code>null</code> Tombstone / runtime type or <code>__proto__</code> bug missed by <code>as</code> cast.</td>
    </tr>
    <tr>
      <td><strong>Check 4</strong></td>
      <td><code>flaky</code> / <code>mất_tin_đầu</code> / <code>lọt_chéo</code> / <code>crash_rác</code> / <code>bắt_đột_biến</code></td>
      <td>Random failures from fixed <code>sleep()</code> / first event missed under <code>latest</code> startup race / records leaking across tests on a shared topic / test crashes from leftover poison records / injected bugs caught by mutation testing.</td>
    </tr>
  </tbody>
</table>

<p>Notice a realistic "peel-the-onion" debugging effect inside Check 2 above: initially, <code>lỗi_pDLT=0</code>, <code>hỏng_byte=0</code>, and <code>ghi_đè_v1=0</code> look clean only because DLT recovery and non-blocking retry are still turned <em>off</em>! The moment you turn on <code>useDeadLetterRecoverer: true</code> without changing <code>dltPartitionMode</code> and <code>dltSerializer</code>, the hidden traps pop right out (<code>lỗi_pDLT=2 | hỏng_byte=1</code>); and the moment you turn on <code>retryable-topic-non-blocking</code> without <code>versionGuardEnabled: true</code>, stale retry overwrites appear (<code>ghi_đè_v1=1</code>). Keep in mind that <code>01-khoi-dau-lab-6.mjs</code> combines checks for <em>both</em> Spring Kafka error pipelines into one config object — in real Spring Kafka, a <code>partition = -1</code> resolver on <code>DefaultErrorHandler</code> does <strong>not</strong> apply to <code>@RetryableTopic</code> (which constructs its own recoverer defaulting to <code>cr.partition()</code>, see the note in the self-check section below).</p>

<h3>3. Three-Tier Hints (Try First, Read One Tier at a Time)</h3>
<p>Edit a copy of the starter file and fix the TODO blocks yourself first. Open one hint at a time, and only when you are stuck.</p>

<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li><strong>TODO 1:</strong> Spring's <code>LoggingProducerListener</code> logs send errors, but your business code still never knows unless you attach a callback to <code>CompletableFuture</code>. Sending via <code>@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)</code> (<code>sendAfterCommit</code>) stops Phantom Events on DB rollback — though if the pod crashes between DB commit and <code>send()</code>, an event can still be lost until you adopt Transactional Outbox in <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>. Enabling <code>enable.auto.commit=true</code> with <code>MANUAL_IMMEDIATE</code> crashes Spring Kafka on boot with <code>IllegalStateException</code>. With 6 partitions and 2 pods, concurrency 6 spawns 12 threads — leaving 6 completely idle. And at 800 ms per record, <code>max.poll.records=500</code> takes 400 s, exceeding Kafka 4.x's default <code>max.poll.interval.ms=300,000 ms</code> (5 min) and triggering constant rebalances. Finally, Node.js producers never emit Java's <code>__TypeId__</code> header, so Spring consumers must turn type headers off and lock down <code>trusted.packages</code>.</li>
  <li><strong>TODO 2:</strong> Default <code>DefaultErrorHandler</code> runs <code>FixedBackOff(0L, 9L)</code> and logs+skips on failure — silently losing records! On the <code>DefaultErrorHandler</code> path, when routing a 6-partition topic to a 3-partition DLT, disabling partition verification causes out-of-range partition errors on partitions 3..5; a custom resolver returning <code>-1</code> avoids the trap cleanly. For corrupt raw JSON bytes captured by <code>ErrorHandlingDeserializer</code>, a plain <code>JsonSerializer</code> mangles <code>byte[]</code> — put <code>byte[].class</code> before <code>Object.class</code> in <code>DelegatingByTypeSerializer</code>. On the separate <code>@RetryableTopic</code> path, out-of-order retries require a Version Guard, and Spring Kafka creates a separate <code>DeadLetterPublishingRecoverer</code> via <code>DeadLetterPublishingRecovererFactory</code> (defaulting to <code>cr.partition()</code>, <em>not</em> reusing <code>DefaultErrorHandler</code>'s resolver) — so in production pre-create both <code>-retry-*</code> and <code>-dlt</code> with &ge; 6 partitions, or customize the retry-topic recoverer factory (e.g., via <code>RetryTopicConfigurationSupport.configureDeadLetterPublishingContainerFactory</code> — check the docs for your Spring Kafka version). For DLT replay, modern Spring Kafka strips previous exception headers by default (verify the default in your Spring Kafka version's docs), so header bloat happens on older versions or when someone explicitly configures <code>setStripPreviousExceptionHeaders(false)</code> — always keep stripping enabled and filter by <code>kafka_dlt-exception-fqcn</code> with a replay cap.</li>
  <li><strong>TODO 3:</strong> Qualitatively, KafkaJS's old <code>LegacyPartitioner</code> hashes differently from Java's <code>murmur2</code>, so Node and Spring publishing the same <code>bookingId</code> scatter events across different partitions! Note that our simulation uses two <strong>assumed placeholder hash functions</strong> (FNV vs djb2) purely to illustrate hash mismatch — the <code>12/20</code> count is produced by those assumed functions, not measured from real KafkaJS or Java clients. On Node's single event loop, a 35s task exceeds a 30s <code>sessionTimeout</code> unless you call <code>heartbeat()</code> periodically inside <code>eachBatch</code>. During deploy, Docker sends <code>SIGTERM</code> and kills with <code>SIGKILL</code> (<code>exit 137</code>) after 10s — your force-exit watchdog (<code>.unref()</code>) must fire <em>before</em> 10s (e.g., 8s) after stopping the loop, committing offsets, calling <code>consumer.disconnect()</code>, flushing producer sends, and closing DB pools. Never trust <code>as BookingEvent</code> or <code>msg.value!</code> on wire bytes.</li>
  <li><strong>TODO 4:</strong> Mocks cannot catch missing keys, wrong serializers, or broken DLT partition resolvers. Fixed <code>Thread.sleep(100ms)</code> flakes whenever CI CPU spikes to 180 ms. With Kafka 4.x's default <code>auto.offset.reset=latest</code>, producing before the consumer finishes group join drops the first message. Because Kafka logs are append-only, Spring's <code>@Transactional</code> rollback never deletes produced records — each test needs a unique topic/group or an <code>x-test-run-id</code> header filter.</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — settings to use and lessons to reread</strong></summary>
<p>Check 1 comes from <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>, Check 2 from <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>, Check 3 from <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a> and Check 4 from <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>. The fields map to real settings like this:</p>
<table>
  <thead>
    <tr>
      <th>Lab 6 Simulation Field</th>
      <th>Real Spring Kafka / KafkaJS / Testcontainers Setting</th>
      <th>Default &amp; Production Rule</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><code>enableAutoCommit</code> &amp; <code>ackMode</code></td><td><code>spring.kafka.consumer.enable-auto-commit</code> + <code>listener.ack-mode</code></td><td>Kafka client default <code>true</code>; Spring container forces <code>false</code>. Set <code>false</code> explicitly with <code>MANUAL_IMMEDIATE</code>.</td></tr>
    <tr><td><code>useTypeHeaders</code> &amp; <code>trustedPackages</code></td><td><code>spring.json.use.type.headers</code> + <code>spring.json.trusted.packages</code></td><td>Set <code>false</code> + <code>value.default.type</code> for polyglot JSON; restrict <code>trusted.packages</code> to DTO package (never <code>"*"</code>).</td></tr>
    <tr><td><code>dltPartitionMode</code> &amp; <code>dltSerializer</code></td><td><code>DefaultErrorHandler</code>'s <code>DeadLetterPublishingRecoverer</code> resolver + <code>DelegatingByTypeSerializer</code></td><td>Applies to standard <code>DefaultErrorHandler</code> listeners: return <code>new TopicPartition(rec.topic() + "-dlt", -1)</code> for a smaller 3P DLT; map <code>byte[].class</code> before <code>Object.class</code>.</td></tr>
    <tr><td><code>retryStrategy</code> &amp; <code>dltStrategy</code></td><td><code>@RetryableTopic(dltStrategy = FAIL_ON_ERROR, autoCreateTopics = "false")</code></td><td>Default <code>dltStrategy</code> is <code>ALWAYS_RETRY_ON_ERROR</code>; override to <code>FAIL_ON_ERROR</code>, add Version Guard, and pre-create both <code>-retry-*</code> and <code>-dlt</code> with &ge; 6P (or customize retry-topic recoverer factory — check your version's docs).</td></tr>
    <tr><td><code>partitioner</code> &amp; <code>producerBatchSize</code></td><td><code>kafka.producer(&#123; createPartitioner: Partitioners.DefaultPartitioner &#125;)</code> + <code>messages: [...]</code></td><td><code>DefaultPartitioner</code> matches Java <code>murmur2</code>; send arrays of messages via <code>send()</code> / <code>sendBatch()</code>.</td></tr>
    <tr><td><code>consumerHandler</code> &amp; <code>handleSigtermGracefully</code></td><td><code>eachBatch(&#123; heartbeat, isRunning, isStale, resolveOffset &#125;)</code> + <code>consumer.disconnect()</code></td><td>Check <code>if (!isRunning() || isStale()) break</code>, commit processed offsets, fire <code>LeaveGroup</code>, then close DB.</td></tr>
    <tr><td><code>brokerMode</code> &amp; <code>waitStrategy</code></td><td><code>new KafkaContainer("apache/kafka-native:4.4.0")</code> + Awaitility / <code>waitUntil()</code></td><td>Real KRaft broker in Docker; poll condition every 50–100 ms up to bounded timeout instead of <code>sleep()</code>.</td></tr>
  </tbody>
</table>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>This frame has the right shape but no decisions. Replace each <code>undefined</code> with your value and be ready to explain it in one sentence. As it stands, the checks do not pass.</p>
<pre><code class="language-javascript">const SPRING_KAFKA_CONFIG = {
  handleSendFuture: undefined, <span class="tok-comment">// TODO: does your code learn that a send failed?</span>
  sendAfterCommit: undefined, <span class="tok-comment">// TODO: what if the database rolls back after the send?</span>
  enableAutoCommit: undefined, <span class="tok-comment">// TODO: can a timer and MANUAL_IMMEDIATE both commit?</span>
  ackMode: 'MANUAL_IMMEDIATE',          <span class="tok-comment">// Keep 'MANUAL_IMMEDIATE' to commit after DB save</span>
  ackOrder: undefined, <span class="tok-comment">// TODO: 'before-db-write' | 'after-db-write'</span>
  ackSkippedRecords: undefined, <span class="tok-comment">// TODO: a duplicate is skipped. Is its offset done?</span>
  pods: 2,                              <span class="tok-comment">// LabFlow runs 2 pods on labflow.bookings (6 partitions)</span>
  listenerConcurrency: undefined, <span class="tok-comment">// TODO: pods x concurrency against 6 partitions</span>
  maxPollRecords: undefined, <span class="tok-comment">// TODO: records x 800 ms must stay below 300000 ms</span>
  useTypeHeaders: undefined, <span class="tok-comment">// TODO: does Node.js send a Java class name?</span>
  trustedPackages: undefined, <span class="tok-comment">// TODO: which package may be turned into Java objects?</span>
  wrapErrorHandlingDeserializer: undefined, <span class="tok-comment">// TODO: broken JSON fails before your listener runs. Who catches it?</span>
};
const SPRING_ERROR_DLT_CONFIG = {
  useDeadLetterRecoverer: undefined, <span class="tok-comment">// TODO: what does the default error handler do with a failed record?</span>
  classifyNonRetryable: undefined, <span class="tok-comment">// TODO: can a retry fix invalid data?</span>
  dltPartitionMode: undefined, <span class="tok-comment">// TODO: 6 source partitions, 3 DLT partitions: 'verify-false-same-partition' | 'resolver-minus-one'</span>
  dltSerializer: undefined, <span class="tok-comment">// TODO: raw broken bytes must arrive unchanged: 'plain-json' | 'delegating-byte-first'</span>
  retryStrategy: undefined, <span class="tok-comment">// TODO: must clean records wait behind a failing one? 'blocking-retry' | 'retryable-topic-non-blocking'</span>
  retryableAutoCreateTopics: undefined, <span class="tok-comment">// TODO: who creates topics in production?</span>
  dltStrategy: undefined, <span class="tok-comment">// TODO: the DLT handler itself fails: 'ALWAYS_RETRY_ON_ERROR' | 'FAIL_ON_ERROR'</span>
  versionGuardEnabled: undefined, <span class="tok-comment">// TODO: version 1 comes back after version 2</span>
  stripPreviousExceptionHeaders: undefined, <span class="tok-comment">// TODO: do old stack traces pile up on every replay?</span>
  replayFilterException: undefined, <span class="tok-comment">// TODO: which error is worth a replay? 'ALL' | 'vn.labflow.SmtpTimeoutException'</span>
  maxReplayCount: undefined, <span class="tok-comment">// TODO: 1 to 3</span>
};
const NODE_KAFKAJS_CONFIG = {
  partitioner: undefined, <span class="tok-comment">// TODO: Java and Node.js must choose the same partition: 'LegacyPartitioner' | 'DefaultPartitioner'</span>
  producerBatchSize: undefined, <span class="tok-comment">// TODO: 24 events in at most 4 network calls</span>
  consumerHandler: undefined, <span class="tok-comment">// TODO: 'eachMessage' | 'eachBatch'</span>
  consumerAutoCommit: undefined, <span class="tok-comment">// TODO: who decides that a message is done?</span>
  sendPeriodicHeartbeat: undefined, <span class="tok-comment">// TODO: one message takes 35 s, the session lasts 30 s</span>
  handleSigtermGracefully: undefined, <span class="tok-comment">// TODO: what must happen before the pod stops?</span>
  shutdownTimeoutMs: undefined, <span class="tok-comment">// TODO: Docker kills after 10000 ms</span>
  exitOnNonRestartCrash: undefined, <span class="tok-comment">// TODO: is a pod with a dead consumer still useful?</span>
  tsValidationMode: undefined, <span class="tok-comment">// TODO: does 'as' check anything at run time? 'unsafe-cast-as' | 'runtime-unknown-guard'</span>
  handleNullTombstone: undefined, <span class="tok-comment">// TODO: what is the value of a tombstone?</span>
};
const TESTCONTAINERS_CONFIG = {
  brokerMode: undefined, <span class="tok-comment">// TODO: 'mock-only' | 'testcontainers-kraft'</span>
  waitStrategy: undefined, <span class="tok-comment">// TODO: what if the CI machine is slow? 'fixed-sleep-100ms' | 'awaitility-poll'</span>
  startupRaceGuard: undefined, <span class="tok-comment">// TODO: the first event may be sent too early: 'none-latest' | 'wait-assignment-or-earliest'</span>
  testIsolationStrategy: undefined, <span class="tok-comment">// TODO: a rollback never deletes Kafka records: 'shared-topic-no-filter' | 'unique-topic-per-test' | 'test-run-id-header'</span>
  runMutationChecks: undefined, <span class="tok-comment">// TODO: how do you know the tests can fail?</span>
};</code></pre>
</details>

<h3>4. Lab 6 Grading Rubric (10.0 Points Total)</h3>
<table>
  <thead>
    <tr>
      <th>Criterion &amp; Source Lesson</th>
      <th>Max</th>
      <th>Full Credit (Pass)</th>
      <th>Partial / Zero Credit</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Spring Kafka Producer, Listener &amp; YAML</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">6.1</a>)</td>
      <td>2.0</td>
      <td><code>[PASS]</code> Check 1: <code>0</code> send loss, <code>0</code> phantom, no startup conflict, <code>6active/0idle</code>, batch &lt; 300s, <code>0</code> crash loss &amp; tail lag, <code>0</code> Node JSON/<code>__TypeId__</code>/crash errors.</td>
      <td>1.0 if concurrency &amp; AckMode pass but <code>use.type.headers=true</code> or <code>trusted.packages="*"</code> remains; 0 if startup conflict or pre-DB ack remains.</td>
    </tr>
    <tr>
      <td><strong>2. Spring Error Handling, <code>@RetryableTopic</code> &amp; DLT</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">6.2</a>)</td>
      <td>2.0</td>
      <td><code>[PASS]</code> Check 2: <code>0</code> lost records, <code>0</code> wasted retries, <code>0</code> DLT partition/byte errors, <code>0</code> blocked clean records, <code>0</code> stale <code>v1</code> overwrites, <code>0</code> DLT loop/autoCreate, headers &le; 5 KB, <code>0</code> replayed poison pills.</td>
      <td>1.0 if DLT &amp; non-blocking retry pass but Version Guard or header stripping is missing; 0 if default logging recoverer drops records.</td>
    </tr>
    <tr>
      <td><strong>3. Node.js KafkaJS, Graceful Shutdown &amp; TypeScript</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">6.3</a>)</td>
      <td>2.0</td>
      <td><code>[PASS]</code> Check 3: <code>0/20</code> partition mismatch in the simulation's assumed hash check (qualitatively <code>DefaultPartitioner</code> matches Java <code>murmur2</code>), &le; <code>4</code> round-trips, <code>0</code> session evictions, manual <code>eachBatch</code>, <code>0</code> <code>exit 137</code>/duplicates/zombies, <code>0</code> null crashes &amp; TS runtime corruptions.</td>
      <td>1.0 if KafkaJS producer/consumer pass but <code>SIGTERM</code> timeout &ge; 10s or unsafe <code>as</code> cast remains; 0 if <code>LegacyPartitioner</code> and missing heartbeat remain.</td>
    </tr>
    <tr>
      <td><strong>4. Testcontainers KRaft, Async Wait &amp; Isolation</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">6.4</a>)</td>
      <td>2.0</td>
      <td><code>[PASS]</code> Check 4: real KRaft container, <code>0/20</code> flaky polls, <code>0</code> startup-race misses, <code>0</code> cross-test leaks &amp; poison crashes, <code>2/2</code> mutations caught.</td>
      <td>1.0 if Testcontainers + Awaitility pass but shared topic leaks or mutation checks are skipped; 0 if <code>mock-only</code> + fixed <code>sleep()</code> remain.</td>
    </tr>
    <tr>
      <td><strong>5. Project Milestone 6</strong> (Course Project)</td>
      <td>2.0</td>
      <td>Polyglot Spring Boot + Node.js services wired to the same topic, runnable suite passes <code>6/6</code> safe + blocks <code>MODE=unsafe</code> &amp; mutations, Testcontainers specs + proof tagged <code>milestone-6</code>.</td>
      <td>1.0 if only one language is wired or Testcontainers test lacks DLT/isolation check; 0 if not applied to your registered course project.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Project Milestone 6 — Connecting a Spring Boot Service &amp; a Node.js Service over Kafka + Testcontainers</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a>, we planned <strong>Project Milestone 6</strong> right here: <em>connect one Spring Boot service and one Node.js service talking over the same Kafka topic + write integration tests with Testcontainers</em> — building directly on top of your <code>milestone-5</code> event catalog from <a href="/courses/kafka/learn?lessonSlug=kafka-5-5-lab">Lab 5.5</a> and preparing the exact microservices that will adopt Outbox + Debezium CDC in <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Chapter 7</a>.</p>

<p><strong>What Milestone 6 means for each registered project topic (from Lesson 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Course Project Topic (Lesson 0.8)</th>
      <th>Node.js + TypeScript Service (KafkaJS)</th>
      <th>Spring Boot Service (Spring Kafka) &amp; Testcontainers Suite</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Event-Driven LabFlow (default)</strong></td>
      <td>Booking API Producer + <code>labflow-iot-worker-group</code> (smart door locks) on <code>labflow.bookings</code> (6P) with <code>DefaultPartitioner</code>, <code>eachBatch</code>, <code>SIGTERM</code> &amp; TS guard</td>
      <td><code>NotificationKafkaConsumer</code> (<code>labflow-notification-group</code>, <code>concurrency=3</code>, <code>use.type.headers=false</code>, <code>@RetryableTopic</code> + Version Guard + <code>labflow.bookings-dlt</code> &ge; 6P, or 3P on <code>DefaultErrorHandler</code> with <code>partition=-1</code>) + <code>KafkaContainer</code> &amp; <code>@testcontainers/kafka</code> tests</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (E-commerce)</strong></td>
      <td>Checkout API Producer + Analytics/Search Worker on <code>shop.order.events</code> (12P)</td>
      <td>Spring Boot Inventory &amp; Billing Consumer with <code>@RetryableTopic</code> + Version Guard + <code>shop.order.events-dlt</code> + Testcontainers idempotency/DLT tests</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Mini ride-hailing)</strong></td>
      <td>Driver Gateway (Node.js WebSocket + KafkaJS) publishing <code>ride.trip.events</code></td>
      <td>Spring Boot Fare &amp; Receipt Service consuming <code>ride.trip.events</code> with <code>MANUAL_IMMEDIATE</code> + DLT + Testcontainers ordering tests</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Wallet &amp; audit)</strong></td>
      <td>Notification &amp; Webhook Dispatcher (Node.js KafkaJS + graceful shutdown)</td>
      <td>Spring Boot Ledger Core Producer/Consumer with strict <code>trusted.packages</code>, <code>DefaultErrorHandler</code> + <code>DeadLetterPublishingRecoverer</code> + Testcontainers tests</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Extended <code>cuongthai.com</code>)</strong></td>
      <td>Express/Next.js Feed Producer publishing <code>campus.post.events</code> (no <code>__TypeId__</code>)</td>
      <td>Spring Boot Moderation &amp; Digest Consumer with <code>@RetryableTopic</code> + <code>campus.post.events-dlt</code> + Testcontainers async tests</td>
    </tr>
    <tr>
      <td><strong>6. Self-chosen topic</strong></td>
      <td>One Node.js/TypeScript KafkaJS producer/consumer with <code>DefaultPartitioner</code>, runtime guard &amp; graceful <code>SIGTERM</code></td>
      <td>One Spring Boot Kafka service reading the same topic with <code>use.type.headers=false</code>, DLT + Version Guard, and 1 Testcontainers suite</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Shared Wire Contract &amp; Compose</span><span class="lz-v"><code>docker-compose.yml</code> running <code>apache/kafka:4.4.0</code> (KRaft) + pre-created <code>labflow.bookings</code> (6P), <code>labflow.bookings-retry-*</code> (6P), and <code>labflow.bookings-dlt</code> (6P for <code>@RetryableTopic</code>; 3P only on the <code>DefaultErrorHandler</code> <code>partition=-1</code> path or a customized retry-topic recoverer factory) + clean UTF-8 JSON contract (no Java <code>__TypeId__</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Polyglot Services</span><span class="lz-v"><code>services/booking-node/</code> (TypeScript + KafkaJS producer &amp; IoT worker with <code>eachBatch</code>, <code>heartbeat()</code>, runtime validation, <code>SIGTERM</code>) + <code>services/notification-spring/</code> (Spring Boot <code>@RetryableTopic</code>, Version Guard, <code>DelegatingByTypeSerializer</code>, <code>@DltHandler</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Testcontainers &amp; CI Gate</span><span class="lz-v">Java <code>KafkaContainer</code> (<code>apache/kafka-native:4.4.0</code>) + Awaitility AND Node <code>@testcontainers/kafka</code> + <code>waitUntil()</code> testing happy path, key ordering, duplicate idempotency, and poison pill &rarr; DLT — plus your contract suite <code>tests/polyglot-suite.ts</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Proof &amp; Git Tag</span><span class="lz-v"><code>docs/milestone-6-polyglot-services.md</code> (architecture, failure matrix, shutdown sequence) + <code>docs/milestone-6-proof.txt</code> (Lab 6 <code>4/4 PASS</code>, Milestone 6 <code>6/6 PASS</code>, unsafe + mutation outputs, and local Testcontainers log), tagged <code>milestone-6</code>.</span></div>
</div>

<p><strong>Requirements for <code>tests/polyglot-suite.ts</code>.</strong> The suite plays one Node.js producer, one Spring consumer and one Node.js worker on the same topic. It is your contract: CI runs it before every merge.</p>
<ul>
  <li>Six records go in: version 1, its duplicate, version 2, broken JSON, a record with <code>__proto__</code> and a tombstone.</li>
  <li><code>MODE=safe</code> prints <code>6/6</code>. <code>BK-601</code> ends as <code>BOOKING_CANCELLED(v2)</code> and the DLT holds two records.</li>
  <li>After SIGTERM the worker leaves the group, and the next start continues from the committed offset.</li>
  <li><code>MODE=unsafe</code> prints <code>0/6</code>. Each of the four mutations makes at least one check fail.</li>
</ul>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Follow <code>BK-601</code> only. In which order do version 1, its duplicate and version 2 reach the database when version 1 has to wait for a retry?</li>
  <li>For each record ask two questions: what do I do with it, and is its offset done?</li>
  <li>Imagine the pod stops after record three. What must already be stored so that record four is the next one?</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — APIs and lessons to reread</strong></summary>
<p>Use a <code>Set</code> for event IDs, a <code>Map</code> for the newest version, <code>broker.commit(group, topic, partition, offset + 1)</code>, <code>Object.prototype.hasOwnProperty.call</code> and <code>Number.isFinite</code>. Reread <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a> for JSON without type headers, <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a> for retry and DLT, <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a> for shutdown and run-time checks, <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a> for isolation.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>The mini broker, the six records and the report are ready. The suite stops with a <code>TODO</code> error until you write the ten parts. It needs Node 22.18 or newer; older versions add <code>--experimental-strip-types</code>.</p>
<pre><code class="language-typescript"><span class="tok-comment">// tests/polyglot-suite.ts — frame. A simulation, not a real broker.</span>
type EventType = 'BOOKING_CREATED' | 'BOOKING_CANCELLED';

interface BookingEvent {
  eventId: string;
  bookingId: string;
  roomCode: string;
  studentRef: string;
  eventType: EventType;
  version: number;
  feeVnd: number;
}

interface KafkaRecord {
  topic: string;
  partition: number;
  offset: number;
  key: string | null;
  value: Buffer | null;
  headers: Record&lt;string, Buffer&gt;;
}

type ParseResult&lt;T&gt; =
  | { kind: 'ok'; data: T }
  | { kind: 'tombstone' }
  | { kind: 'invalid'; errorClass: string; reason: string };

const SAFE = (process.env.MODE ?? 'safe') !== 'unsafe';
const MUTATION = process.env.MUTATION ?? 'none';

const runtimeCfg = {
  nodeUsesDefaultPartitioner: SAFE &amp;&amp; MUTATION !== 'M1_LEGACY_PARTITIONER',
  springUseTypeHeaders: !SAFE || MUTATION === 'M2_TYPE_HEADER_ON',
  springVersionGuard: SAFE &amp;&amp; MUTATION !== 'M3_DROP_VERSION_GUARD',
  springDltPartitionMinusOne: SAFE,
  nodeGracefulSigterm: SAFE &amp;&amp; MUTATION !== 'M4_SKIP_SIGTERM',
  nodeRuntimeSchemaGuard: SAFE,
  uniqueTopicIsolation: SAFE,
};

function parityHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i &lt; str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h &gt;&gt;&gt; 0;
}

function legacyNodeHash(str: string): number {
  let h = 5381;
  for (let i = 0; i &lt; str.length; i++) {
    h = (Math.imul(h, 33) ^ str.charCodeAt(i)) &gt;&gt;&gt; 0;
  }
  return h &gt;&gt;&gt; 0;
}

class MiniPolyglotBroker {
  private logs = new Map&lt;string, KafkaRecord[][]&gt;();
  private committed = new Map&lt;string, number&gt;();

  createTopic(name: string, partitions: number): void {
    this.logs.set(name, Array.from({ length: partitions }, () =&gt; []));
  }

  partitionCount(topic: string): number {
    return this.logs.get(topic)?.length ?? 0;
  }

  produce(
    topic: string,
    key: string | null,
    value: Buffer | null,
    headers: Record&lt;string, Buffer&gt;,
    partitionOverride: number,
    hashFn: (s: string) =&gt; number
  ): KafkaRecord {
    const parts = this.logs.get(topic);
    if (!parts) throw new Error(&#96;UNKNOWN_TOPIC: &#36;{topic}&#96;);
    const p =
      partitionOverride &gt;= 0
        ? partitionOverride
        : key
          ? hashFn(key) % parts.length
          : 0;
    if (p &gt;= parts.length) {
      throw new Error(&#96;INVALID_PARTITION: topic=&#36;{topic} chỉ có &#36;{parts.length} partition, yêu cầu p=&#36;{p}&#96;);
    }
    const rec: KafkaRecord = {
      topic,
      partition: p,
      offset: parts[p].length,
      key,
      value,
      headers,
    };
    parts[p].push(rec);
    return rec;
  }

  readAll(topic: string): KafkaRecord[] {
    const parts = this.logs.get(topic) ?? [];
    return parts.flat();
  }

  commit(group: string, topic: string, partition: number, nextOffset: number): void {
    this.committed.set(&#96;&#36;{group}:&#36;{topic}:&#36;{partition}&#96;, nextOffset);
  }

  getCommitted(group: string, topic: string, partition: number): number {
    return this.committed.get(&#96;&#36;{group}:&#36;{topic}:&#36;{partition}&#96;) ?? 0;
  }
}

function validateBookingPayload(buf: Buffer | null): ParseResult&lt;BookingEvent&gt; {
  <span class="tok-comment">// TODO 1: null is a tombstone, not an error</span>
  <span class="tok-comment">// TODO 2: parse into unknown; reject broken JSON, arrays, __proto__ and constructor</span>
  <span class="tok-comment">// TODO 3: check the type of every field, then build a clean object</span>
  throw new Error('TODO 1-3: validateBookingPayload');
}

const broker = new MiniPolyglotBroker();
const testRunId = 'run-601';
const mainTopic = runtimeCfg.uniqueTopicIsolation ? &#96;labflow.bookings.&#36;{testRunId}&#96; : 'labflow.bookings';
const dltTopic = &#96;&#36;{mainTopic}-dlt&#96;;
broker.createTopic(mainTopic, 6);
broker.createTopic(dltTopic, 3);

if (!runtimeCfg.uniqueTopicIsolation) {
  broker.produce(
    mainTopic,
    'BK-OLD-999',
    Buffer.from(
      JSON.stringify({
        eventId: 'evt-old-999',
        bookingId: 'BK-OLD-999',
        roomCode: 'A101',
        studentRef: 'usr_old',
        eventType: 'BOOKING_CREATED',
        version: 1,
        feeVnd: 20000,
      })
    ),
    { 'x-test-run-id': Buffer.from('run-old-599') },
    -1,
    parityHash
  );
}

const nodeHash = runtimeCfg.nodeUsesDefaultPartitioner ? parityHash : legacyNodeHash;
const fixtures: Array&lt;{ key: string; value: Buffer | null; label: string }&gt; = [
  {
    key: 'BK-601',
    label: 'v1-created',
    value: Buffer.from(
      JSON.stringify({
        eventId: 'evt-1',
        bookingId: 'BK-601',
        roomCode: 'A301',
        studentRef: 'usr_101',
        eventType: 'BOOKING_CREATED',
        version: 1,
        feeVnd: 50000,
      })
    ),
  },
  {
    key: 'BK-601',
    label: 'v1-duplicate',
    value: Buffer.from(
      JSON.stringify({
        eventId: 'evt-1',
        bookingId: 'BK-601',
        roomCode: 'A301',
        studentRef: 'usr_101',
        eventType: 'BOOKING_CREATED',
        version: 1,
        feeVnd: 50000,
      })
    ),
  },
  {
    key: 'BK-601',
    label: 'v2-cancelled',
    value: Buffer.from(
      JSON.stringify({
        eventId: 'evt-2',
        bookingId: 'BK-601',
        roomCode: 'A301',
        studentRef: 'usr_101',
        eventType: 'BOOKING_CANCELLED',
        version: 2,
        feeVnd: 0,
      })
    ),
  },
  {
    key: 'BK-602',
    label: 'poison-json',
    value: Buffer.from('{broken_json_from_legacy_sensor'),
  },
  {
    key: 'BK-603',
    label: 'proto-pollution',
    value: Buffer.from('{"__proto__":{"isAdmin":true},"eventId":"evt-3","bookingId":"BK-603","roomCode":"B201","studentRef":"usr_103","eventType":"BOOKING_CREATED","version":1,"feeVnd":"50000"}'),
  },
  {
    key: 'BK-604',
    label: 'tombstone-null',
    value: null,
  },
];

let nodeJavaPartMismatch = 0;
for (const f of fixtures) {
  const rec = broker.produce(
    mainTopic,
    f.key,
    f.value,
    { 'x-test-run-id': Buffer.from(testRunId), 'x-producer': Buffer.from('node-kafkajs') },
    -1,
    nodeHash
  );
  const expectedJavaPart = parityHash(f.key) % 6;
  if (rec.partition !== expectedJavaPart) nodeJavaPartMismatch++;
}

<span class="tok-comment">// 2. Spring Boot Notification Consumer (labflow-notification-group)</span>
const springSeenEventIds = new Set&lt;string&gt;();
const springLatestState = new Map&lt;string, { version: number; eventType: EventType }&gt;();
let springReadErrors = 0;
let springDltRouted = 0;
let springDltErrors = 0;
let springLeakedOldRun = 0;
const springRetryQueue: Array&lt;{ rec: KafkaRecord; ev: BookingEvent }&gt; = [];

for (const rec of broker.readAll(mainTopic)) {
  if (rec.headers['x-test-run-id']?.toString('utf8') !== testRunId) {
    springLeakedOldRun++;
  }
  if (runtimeCfg.springUseTypeHeaders &amp;&amp; !rec.headers['__TypeId__']) {
    springReadErrors++;
    continue;
  }
  <span class="tok-comment">// TODO 4: tombstone: commit and continue. Invalid: send it to the DLT, count springDltRouted or springDltErrors, commit</span>
  <span class="tok-comment">// TODO 5: the first evt-1 fails for a moment: put it in springRetryQueue without blocking the partition</span>
  <span class="tok-comment">// TODO 6: skip event IDs you have seen; otherwise save the state. Commit in both cases</span>
  throw new Error('TODO 4-6: Spring consumer');
}
<span class="tok-comment">// TODO 7: replay springRetryQueue. When springVersionGuard is on, an older version must not win</span>

<span class="tok-comment">// 3. Node.js IoT worker</span>
let nodeValidApplied = 0;
let nodeTombstonesOk = 0;
let nodeDltRouted = 0;
let nodeRuntimeCrashes = 0;
let nodeCommittedBeforeSigterm = 0;
let nodeLeaveGroupClean = false;

const recordsForNode = broker.readAll(mainTopic);
<span class="tok-comment">// TODO 8: read recordsForNode in order. SIGTERM arrives after three records: stop, set nodeLeaveGroupClean</span>
<span class="tok-comment">// TODO 9: commit after each processed record, then start again from the committed offset and finish the rest</span>
<span class="tok-comment">// TODO 10: when nodeRuntimeSchemaGuard is off, count what would crash in nodeRuntimeCrashes</span>
if (nodeValidApplied === 0) throw new Error('TODO 8-10: Node.js worker');

const bk601Final = springLatestState.get('BK-601');
const checks: Array&lt;[string, boolean, string]&gt; = [
  ['1. Khớp partition Java &lt;-&gt; Node (DefaultPartitioner)', nodeJavaPartMismatch === 0, &#96;lệch=&#36;{nodeJavaPartMismatch}/6&#96;],
  ['2. Đọc JSON đa ngôn ngữ không __TypeId__ (Spring &lt;- Node)', springReadErrors === 0, &#96;lỗi_đọc=&#36;{springReadErrors}&#96;],
  ['3. Version Guard chống v1 ghi đè v2 (@RetryableTopic)', bk601Final?.eventType === 'BOOKING_CANCELLED' &amp;&amp; bk601Final?.version === 2, &#96;BK-601=&#36;{bk601Final ? &#96;&#36;{bk601Final.eventType}(v&#36;{bk601Final.version})&#96; : 'NONE'}&#96;],
  ['4. Chuyển bản ghi hỏng sang DLT 3P (DefaultErrorHandler partition=-1)', springDltRouted === 2 &amp;&amp; springDltErrors === 0, &#96;dlt=&#36;{springDltRouted} | lỗi_pDLT=&#36;{springDltErrors}&#96;],
  ['5. Ranh giới TS + Tắt êm SIGTERM (Node IoT Worker)', nodeRuntimeCrashes === 0 &amp;&amp; nodeTombstonesOk === 1 &amp;&amp; nodeDltRouted === 2 &amp;&amp; nodeLeaveGroupClean &amp;&amp; nodeCommittedBeforeSigterm === 3, &#96;crash=&#36;{nodeRuntimeCrashes} | tombstone=&#36;{nodeTombstonesOk} | dltNode=&#36;{nodeDltRouted} | leaveGroup=&#36;{nodeLeaveGroupClean} | commitTrướcTắt=&#36;{nodeCommittedBeforeSigterm}&#96;],
  ['6. Cô lập test trên nhật ký chỉ-ghi-nối', springLeakedOldRun === 0, &#96;lọt_run_cũ=&#36;{springLeakedOldRun}&#96;],
];

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;=== Mốc dự án 6 (MODE=&#36;{SAFE ? 'safe' : 'unsafe'} | MUTATION=&#36;{MUTATION} | topic=&#36;{mainTopic}) ===&#96;);
let okCount = 0;
for (const [name, ok, detail] of checks) {
  if (ok) okCount++;
  console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{name} -&gt; &#36;{detail}&#96;);
}
console.log(&#96;KẾT QUẢ: &#36;{okCount}/&#36;{checks.length} kiểm tra hợp đồng đa ngôn ngữ ĐẠT&#96;);
console.log(
  okCount === checks.length
    ? 'KẾT LUẬN: ĐẠT CHUẨN MỐC 6 (Node.js KafkaJS và Spring Boot giao tiếp sạch qua labflow.bookings, có DLT, tắt êm và bộ test cô lập)'
    : 'KẾT LUẬN: VI PHẠM HỢP ĐỒNG CHƯƠNG 6 (CI chặn merge Pull Request)'
);</code></pre>
</details>

<p>Run the three cases:</p>
<pre><code class="language-bash">node tests/polyglot-suite.ts
MODE=unsafe node tests/polyglot-suite.ts
MUTATION=M2_TYPE_HEADER_ON node tests/polyglot-suite.ts</code></pre>

<p><strong>Reference result, <code>MODE=safe</code></strong> (your target, from an earlier real run):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 6 (MODE=safe | MUTATION=none | topic=labflow.bookings.run-601) ===
[PASS] 1. Khớp partition Java &lt;-&gt; Node (DefaultPartitioner) -&gt; lệch=0/6
[PASS] 2. Đọc JSON đa ngôn ngữ không __TypeId__ (Spring &lt;- Node) -&gt; lỗi_đọc=0
[PASS] 3. Version Guard chống v1 ghi đè v2 (@RetryableTopic) -&gt; BK-601=BOOKING_CANCELLED(v2)
[PASS] 4. Chuyển bản ghi hỏng sang DLT 3P (DefaultErrorHandler partition=-1) -&gt; dlt=2 | lỗi_pDLT=0
[PASS] 5. Ranh giới TS + Tắt êm SIGTERM (Node IoT Worker) -&gt; crash=0 | tombstone=1 | dltNode=2 | leaveGroup=true | commitTrướcTắt=3
[PASS] 6. Cô lập test trên nhật ký chỉ-ghi-nối -&gt; lọt_run_cũ=0
KẾT QUẢ: 6/6 kiểm tra hợp đồng đa ngôn ngữ ĐẠT
KẾT LUẬN: ĐẠT CHUẨN MỐC 6 (Node.js KafkaJS và Spring Boot giao tiếp sạch qua labflow.bookings, có DLT, tắt êm và bộ test cô lập)</div>

<p><strong>Reference result, <code>MODE=unsafe</code></strong>. The number <code>lệch=5/6</code> comes from two made-up hash functions in the simulation, not from real clients:</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 6 (MODE=unsafe | MUTATION=none | topic=labflow.bookings) ===
[FAIL] 1. Khớp partition Java &lt;-&gt; Node (DefaultPartitioner) -&gt; lệch=5/6
[FAIL] 2. Đọc JSON đa ngôn ngữ không __TypeId__ (Spring &lt;- Node) -&gt; lỗi_đọc=7
[FAIL] 3. Version Guard chống v1 ghi đè v2 (@RetryableTopic) -&gt; BK-601=NONE
[FAIL] 4. Chuyển bản ghi hỏng sang DLT 3P (DefaultErrorHandler partition=-1) -&gt; dlt=0 | lỗi_pDLT=0
[FAIL] 5. Ranh giới TS + Tắt êm SIGTERM (Node IoT Worker) -&gt; crash=3 | tombstone=0 | dltNode=0 | leaveGroup=false | commitTrướcTắt=0
[FAIL] 6. Cô lập test trên nhật ký chỉ-ghi-nối -&gt; lọt_run_cũ=1
KẾT QUẢ: 0/6 kiểm tra hợp đồng đa ngôn ngữ ĐẠT
KẾT LUẬN: VI PHẠM HỢP ĐỒNG CHƯƠNG 6 (CI chặn merge Pull Request)</div>

<p><strong>Reference result, <code>MUTATION=M2_TYPE_HEADER_ON</code></strong>. One wrong YAML line breaks three checks:</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 6 (MODE=safe | MUTATION=M2_TYPE_HEADER_ON | topic=labflow.bookings.run-601) ===
[PASS] 1. Khớp partition Java &lt;-&gt; Node (DefaultPartitioner) -&gt; lệch=0/6
[FAIL] 2. Đọc JSON đa ngôn ngữ không __TypeId__ (Spring &lt;- Node) -&gt; lỗi_đọc=6
[FAIL] 3. Version Guard chống v1 ghi đè v2 (@RetryableTopic) -&gt; BK-601=NONE
[FAIL] 4. Chuyển bản ghi hỏng sang DLT 3P (DefaultErrorHandler partition=-1) -&gt; dlt=0 | lỗi_pDLT=0
[PASS] 5. Ranh giới TS + Tắt êm SIGTERM (Node IoT Worker) -&gt; crash=0 | tombstone=1 | dltNode=2 | leaveGroup=true | commitTrướcTắt=3
[PASS] 6. Cô lập test trên nhật ký chỉ-ghi-nối -&gt; lọt_run_cũ=0
KẾT QUẢ: 3/6 kiểm tra hợp đồng đa ngôn ngữ ĐẠT
KẾT LUẬN: VI PHẠM HỢP ĐỒNG CHƯƠNG 6 (CI chặn merge Pull Request)</div>

<h4>Common mistakes</h4>
<ul>
  <li>Committing before the state is saved. The record is lost when the pod stops in between.</li>
  <li>Forgetting to commit skipped records and tombstones. The lag never reaches zero.</li>
  <li>Using <code>as BookingEvent</code> as a check. TypeScript removes it before the code runs.</li>
  <li>Letting the late version 1 overwrite version 2 after a retry.</li>
</ul>

<h3>6. Production Traps, Real-World Evidence &amp; Attacker Angle</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming "Spring Boot passes its own tests" and "Node.js passes its own tests" guarantees they can talk over Kafka.</strong> Each service's unit tests validate only its own mental model! The moment both hit a shared topic in staging, four cross-language fractures erupt: (1) Java's <code>JsonSerializer</code> expects <code>__TypeId__</code> that Node.js never sends; (2) KafkaJS's <code>LegacyPartitioner</code> hashes keys differently from Java's <code>murmur2</code>, breaking per-<code>bookingId</code> ordering when both produce; (3) Spring's <code>JsonDeserializer</code> turns unknown JSON keys into all-<code>null</code> DTOs unless you validate explicitly, while TypeScript's <code>as T</code> disappears at runtime and lets stringified numbers or <code>__proto__</code> corrupt downstream math; and (4) Spring's <code>DefaultErrorHandler</code> drops records without a configured <code>DeadLetterPublishingRecoverer</code>, while KafkaJS has no built-in DLT at all unless you write the catch-and-publish bridge yourself. Always run at least one polyglot contract test over a real KRaft container before release.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Relying on <code>@Transactional</code> rollback, <code>Thread.sleep()</code>, or <code>setVerifyPartition(false)</code> in Kafka apps and tests.</strong> First, Kafka is an append-only broker outside PostgreSQL — Spring's <code>@Transactional</code> rollback in tests never deletes Kafka records, so reusing one shared topic leaks yesterday's messages and poison pills into unrelated tests. Second, <code>Thread.sleep(100)</code> passes locally on a fast laptop and turns flaky on busy GitHub Actions runners (or hides the <code>auto.offset.reset=latest</code> startup race). Third, putting <code>setVerifyPartition(false)</code> on <code>DeadLetterPublishingRecoverer</code> when a 6-partition source routes into a 3-partition DLT turns every failure on partitions 3..5 into an infinite recovery error instead of safely returning <code>partition = -1</code> via a custom destination resolver — and remember that a resolver attached to <code>DefaultErrorHandler</code> applies <em>only</em> to non-<code>@RetryableTopic</code> listeners; <code>@RetryableTopic</code> builds its own recoverer defaulting to <code>cr.partition()</code>, so pre-create its DLT with &ge; 6 partitions or customize its recoverer factory (check your Spring Kafka version's docs).</p></div>

<p><strong>Four "what if…" scenarios to sharpen your Chapter 6 instincts:</strong></p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">What if 1</span>
    <span class="lz-t">Node.js pod receives SIGTERM mid-batch?</span>
    <span class="lz-d">If <code>eachBatch</code> does not check <code>!isRunning() || isStale()</code>, the worker keeps processing 10 more messages past Docker's 10s grace period, gets killed by <code>SIGKILL</code> (<code>exit 137</code>), never commits offsets, and never sends <code>LeaveGroup</code> — stalling the partition until <code>sessionTimeout</code> expires!</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if 2</span>
    <span class="lz-t">A slow SMTP retry finishes after cancellation?</span>
    <span class="lz-d">Under <code>@RetryableTopic</code>, <code>BOOKING_CREATED(v1)</code> moves onto <code>-retry-0</code> while <code>BOOKING_CANCELLED(v2)</code> completes immediately on the main topic. Without a database Version Guard (<code>WHERE version &lt; :incomingVersion</code>), retrying <code>v1</code> resurrects a cancelled booking!</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if 3</span>
    <span class="lz-t">KafkaJS consumer hits a non-restartable CRASH?</span>
    <span class="lz-d">Node.js's Express health endpoint still answers <code>HTTP 200</code> even after KafkaJS emits <code>consumer.events.CRASH</code> with <code>restart: false</code>. The pod turns into a "zombie pod" — green in dashboards while consumer lag climbs endlessly until you hook <code>CRASH</code> to trigger graceful shutdown + exit code 1.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">What if 4</span>
    <span class="lz-t">CI runner starts Testcontainers Kafka slowly?</span>
    <span class="lz-d">Every hardcoded <code>Thread.sleep()</code> / <code>setTimeout()</code> test becomes red on random PRs, training developers to click "Re-run jobs" and ignore real bugs. Switching to <code>apache/kafka-native:4.4.0</code> + <code>ContainerTestUtils.waitForAssignment</code> / <code>GROUP_JOIN</code> + Awaitility eliminates flakiness while cutting wait time.</span>
  </div>
</div>

<p><strong>Real-world engineering evidence (official sources):</strong></p>
<ul>
  <li><strong>Cloudflare Engineering Blog (24/01/2023):</strong> In <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare reported running Kafka consumers on Kubernetes where legacy liveness probes only checked broker connectivity, so stalled consumers still reported "healthy". Switching liveness evaluation to track committed-offset/lag progress allowed Kubernetes to automatically restart wedged consumers. <em>Author's takeaway applied to Chapter 6:</em> combine offset/lag progress checks with <code>ErrorHandlingDeserializer</code> and <code>consumer.events.CRASH</code> handling instead of relying on bare TCP health checks (see <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a>).</li>
  <li><strong>Cloudflare Engineering Blog (19/07/2022):</strong> In <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>, Cloudflare described running Kafka in production since 2014 across 14 clusters (~330 nodes across multiple data centers) processing over 1 trillion inter-service messages over 8 years, enforcing one Protobuf message type per topic on its "Messagebus" cluster, standardizing a Go client library wrapping Sarama, and building a connector framework on Kafka Connect. <em>Author's takeaway applied to Chapter 6:</em> strict per-topic wire contracts and shared client wrappers prevent individual polyglot services from drifting on serializer, partitioning, or error-handling defaults.</li>
</ul>

<div class="note-ct">
  <p><strong>Real lessons from <code>cuongthai.com</code> (our own production system):</strong> Three real incidents from <code>cuongthai.com</code> connect directly to Chapter 6's engineering rules:</p>
  <ul>
    <li><strong><code>Exited (137)</code> container race (06/07/2026):</strong> Two concurrent deploy workflows recreating the backend container ended in <code>Exited (137)</code> and orphaned containers. Although this shares exit code <code>137</code> (<code>SIGKILL</code>), the root cause here was a <strong>deploy race</strong>, not a worker exceeding its graceful-shutdown grace period; the shared engineering lesson for both deploys and Kafka workers is enforcing concurrency guards and a fixed stop/recreate sequence.</li>
    <li><strong>Green build, broken runtime (18/08/2026):</strong> Building the backend image with the wrong Dockerfile (Alpine/musl vs Prisma's glibc engine) passed build, push, and swap yet caused ~7 minutes of <code>502</code> errors. That mirrors passing mock-only unit tests (or choosing a native C++ Kafka binding like <code>librdkafka</code> without testing it on the target container image) instead of running real container integration tests before shipping!</li>
    <li><strong>Dev/test hitting live credentials:</strong> Running tests locally with live Cloudflare R2 keys polluted production with files and sent real emails to fake addresses. Ephemeral Testcontainers Kafka + sandboxed SMTP/R2 completely eliminate that blast radius in CI and local development.</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>Attacker angle (two hypothetical scenarios — not attributed to any named company):</strong></p>
  <ul>
    <li><strong>Scenario 1 — Polyglot Deserialization &amp; Prototype Pollution Injection (hypothetical):</strong> An attacker or compromised upstream webhook crafts a JSON payload carrying a forged Java <code>__TypeId__</code> header plus <code>&#123;"__proto__":&#123;"isAdmin":true&#125;&#125;</code> and stringified numeric fields. On an unhardened Spring consumer (<code>use.type.headers=true</code>, <code>trusted.packages="*"</code>), unexpected class instantiation opens deserialization risk; on an unhardened Node.js consumer (<code>JSON.parse(...) as BookingEvent</code>), note that <code>JSON.parse('&#123;"__proto__":...&#125;')</code> alone only creates an own property named <code>__proto__</code> — prototype pollution occurs when that unvalidated object is later merged/spread recursively into another object without filtering keys (while stringified numbers silently corrupt arithmetic). <em>Defense:</em> disable <code>use.type.headers</code> + restrict <code>trusted.packages</code> in Spring, validate every Node.js message from <code>unknown</code> with a runtime schema validator (such as Zod or an explicit guard) that rejects <code>__proto__</code> and <code>constructor</code> keys, and isolate invalid frames to DLT.</li>
    <li><strong>Scenario 2 — DLT Header Amplification &amp; Partition Freeze DoS (hypothetical):</strong> A malicious or buggy caller floods a booking API with malformed payloads that trigger 10 blocking retries per message (or endless DLT replays on older Spring Kafka versions or when someone explicitly configures <code>setStripPreviousExceptionHeaders(false)</code> without <code>x-replay-count</code> caps — check your version's docs, as modern Spring Kafka defaults header stripping to <code>true</code>). Legitimate bookings stall behind head-of-line retries while DLT messages balloon past broker limits with stacked exception traces. <em>Defense:</em> classify validation/deserialization errors as non-retryable (0 retries straight to DLT), bound <code>@RetryableTopic</code> attempts with <code>FAIL_ON_ERROR</code>, keep prior exception header stripping enabled, and write negative Testcontainers tests proving poison pills land in DLT without blocking clean events.</li>
  </ul>
</div>

<h3>How Companies Do It in Production</h3>
<ul>
  <li><strong>Shared Internal Client Starters &amp; Contracts:</strong> Platform teams publish one Spring Boot starter (pre-configuring <code>ErrorHandlingDeserializer</code>, <code>use.type.headers=false</code>, <code>DelegatingByTypeSerializer</code>, <code>DeadLetterPublishingRecoverer</code>, Micrometer lag/DLT counters) and one Node.js TypeScript wrapper (pre-configuring <code>DefaultPartitioner</code>, graceful <code>SIGTERM</code>, <code>CRASH</code> hooks, and runtime validation) so product squads never reinvent fragile boilerplate.</li>
  <li><strong>No Auto-Created Topics in Staging/Prod:</strong> Both Spring (<code>spring.kafka.admin.auto-create: false</code>, <code>@RetryableTopic(autoCreateTopics = "false")</code>) and KafkaJS (<code>allowAutoTopicCreation: false</code>) disable runtime topic creation; all main, <code>-retry-*</code>, and <code>-dlt</code> topics live in GitOps/Terraform (you will study this in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>).</li>
  <li><strong>Real Broker Tests in Pull Request CI:</strong> Every PR runs a fast Testcontainers Kafka stage (often with <code>apache/kafka-native:4.4.0</code> for rapid startup — see <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1</a> and <a href="/courses/testing/learn?lessonSlug=tst-9-1-github-actions">Testing 9.1</a>) verifying happy path, key ordering, duplicate idempotency, and poison-pill DLT routing.</li>
  <li><strong>Zero-Downtime Rolling Deploys with Pod Grace Windows:</strong> Kubernetes sets <code>terminationGracePeriodSeconds</code> (e.g., 30s) strictly larger than the app's Kafka graceful-shutdown timeout (e.g., 20s) so every rolling upgrade drains in-flight messages, commits offsets, and sends <code>LeaveGroup</code> with zero duplicates (you will configure Kubernetes pods in <a href="/courses/kubernetes">Kubernetes</a>).</li>
  <li><strong>DLT Runbooks &amp; Alerting:</strong> Every <code>@DltHandler</code> increments a metric tagged by <code>kafka_dlt-exception-fqcn</code> (never silent swallowing), and on-call engineers replay only filtered transient exceptions with bounded <code>x-replay-count</code> (you will build full runbooks in <a href="/courses/incident-response">Incident Response</a>).</li>
</ul>

<h3>What Interviewers Will Ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Our Node.js service publishes clean JSON to <code>labflow.bookings</code>, and our Spring Boot consumer immediately crashes on startup or during <code>poll()</code>. What are the two most likely YAML mistakes?"</strong><br>
    <em>Sample answer:</em> "First, Spring's <code>JsonDeserializer</code> looks for the Java-only <code>__TypeId__</code> header by default, which Node.js never sends — fixing it requires <code>spring.json.use.type.headers: false</code> and <code>spring.json.value.default.type: vn.labflow.events.BookingEvent</code> (plus tight <code>trusted.packages</code>). Second, if the listener uses <code>AckMode.MANUAL_IMMEDIATE</code> while <code>enable-auto-commit</code> is accidentally set to <code>true</code>, Spring Kafka throws <code>IllegalStateException</code> on startup — always keep <code>enable-auto-commit: false</code>."<br>
    <em>Follow-up "why":</em> "Why not just set <code>spring.json.trusted.packages: "*"</code> to make errors disappear?" &rarr; Wildcarding trusted packages disables Spring's allowlist defense if type headers are ever enabled; keep type headers off and scope trusted packages narrowly.<br>
    <em>Common mistake:</em> Suggesting the Node.js service manually forge a Java package name in <code>__TypeId__</code>, coupling Node.js directly to Java's internal refactoring.</li>

  <li><strong>[Junior — ~1 year] "When you switch a Spring Kafka consumer from blocking <code>DefaultErrorHandler</code> to non-blocking <code>@RetryableTopic</code>, what new data-consistency bug can appear, and how do you fix it?"</strong><br>
    <em>Sample answer:</em> "Out-of-order overwrites! Because a failed <code>BOOKING_CREATED(v1)</code> moves to a separate <code>-retry-0</code> topic while the next event for the same <code>bookingId</code> — <code>BOOKING_CANCELLED(v2)</code> — continues immediately on the main partition and updates the database to <code>v2</code>, when <code>v1</code> later succeeds on retry it can overwrite <code>v2</code> back to <code>CREATED</code>. Fix it by adding a Version Guard (optimistic version/timestamp check like <code>WHERE version &lt; :incomingVersion</code>) in the database update, or keep strict blocking retry if ordering matters more than throughput."<br>
    <em>Follow-up "why":</em> "What about <code>dltStrategy</code> and <code>autoCreateTopics</code> on <code>@RetryableTopic</code>?" &rarr; Set <code>dltStrategy = FAIL_ON_ERROR</code> (avoiding infinite DLT retry loops) and <code>autoCreateTopics = "false"</code> in production so retry/DLT topics are pre-created with proper partitions and retention.<br>
    <em>Common mistake:</em> Assuming Kafka guarantees global ordering across main and <code>-retry-*</code> topics.</li>

  <li><strong>[Mid-level — 1–2 years] "Your Node.js KafkaJS worker runs in Docker/Kubernetes and duplicates messages every deploy, plus sometimes stops consuming while still passing HTTP health checks. Diagnose both issues."</strong><br>
    <em>Sample answer:</em> "Duplicates on deploy happen when <code>SIGTERM</code> is not handled cleanly: the worker must guard against duplicate signals, break out of <code>eachBatch</code> via <code>if (!isRunning() || isStale()) break</code>, commit processed offsets, call <code>consumer.disconnect()</code> (which awaits the active handler and sends <code>LeaveGroup</code>), flush producer sends, close DB connections, and enforce a <code>.unref()</code> force-exit timer strictly shorter than Docker/K8s's grace period to avoid <code>SIGKILL</code> (<code>exit 137</code>). Stopping consumption while HTTP stays green is a 'zombie pod': KafkaJS emits <code>consumer.events.CRASH</code> with <code>payload.restart === false</code> on fatal errors without killing Node; subscribe to <code>CRASH</code> and trigger graceful shutdown with non-zero exit so the orchestrator restarts the pod, and monitor committed-offset progress (as Cloudflare 2023 documented)."<br>
    <em>Follow-up "why":</em> "Why did a 35-second message trigger a rebalance in KafkaJS?" &rarr; Because KafkaJS shares Node's single event loop and has no background C heartbeat thread; long handlers in <code>eachBatch</code> must call <code>await heartbeat()</code> periodically before <code>sessionTimeout</code> expires.<br>
    <em>Common mistake:</em> Closing the PostgreSQL pool <em>before</em> calling <code>consumer.disconnect()</code>, causing in-flight messages to fail mid-commit.</li>

  <li><strong>[Senior — 3+ years] "How do you structure fast, flake-free integration tests for polyglot Kafka services in CI without mocking Kafka or leaking state between tests?"</strong><br>
    <em>Sample answer:</em> "Start one shared KRaft container per test suite using <code>org.testcontainers.kafka.KafkaContainer</code> (with <code>apache/kafka-native:4.4.0</code> for quick boot) in Spring Boot and <code>@testcontainers/kafka</code> in Node.js. Never use <code>Thread.sleep()</code> — use Awaitility / <code>waitUntil()</code> polling assertions, and eliminate the <code>auto.offset.reset=latest</code> startup race via <code>ContainerTestUtils.waitForAssignment</code> / <code>consumer.events.GROUP_JOIN</code> (or <code>earliest</code> on fresh topics). Because <code>@Transactional</code> never rolls back an append-only Kafka log, isolate every test with a unique topic + consumer group name (or an <code>x-test-run-id</code> header filter). Cover four end-to-end invariants — happy path + committed offset, same-key ordering, duplicate idempotency, and poison pill &rarr; DLT — and validate the suite periodically with mutation checks (e.g., removing the key or breaking DLT routing)."<br>
    <em>Follow-up "why":</em> "When is <code>@EmbeddedKafka</code> still preferable over Testcontainers?" &rarr; For fast Spring-only listener/serializer unit-like slices when Docker is unavailable locally — while PR CI always runs Testcontainers against the real Apache Kafka broker binary.<br>
    <em>Common mistake:</em> Claiming <code>@Transactional</code> cleans up Kafka topics between JUnit tests, or asserting success immediately after <code>kafkaTemplate.send()</code> without waiting for consumer side effects.</li>
</ol>

<h3>✅ Self-check: requirements, pass criteria and common mistakes</h3>
<p>LabFlow is your own project, so this lesson gives you requirements, reference numbers and hints, not a finished solution. Your proof is a run on your machine that meets the criteria below.</p>

<h4>Requirements and pass criteria</h4>
<table>
  <thead><tr><th>Check</th><th>Requirement</th><th>Pass when the report shows</th></tr></thead>
  <tbody>
    <tr><td>Check 1</td><td>Send errors are seen, no event after a rollback, no idle thread, a batch fits in the poll limit, Node.js JSON is readable</td><td><code>0</code> lost, <code>6active/0idle</code>, batch below <code>300000ms</code>, no start-up conflict</td></tr>
    <tr><td>Check 2</td><td>Failed records reach the DLT with their bytes, clean records do not wait, old versions never win, replay is limited</td><td><code>0</code> in every counter, headers after 5 rounds at most <code>5000B</code></td></tr>
    <tr><td>Check 3</td><td>Java and Node.js choose the same partition, few network calls, clean shutdown, safe parsing</td><td><code>0/20</code> mismatch, at most <code>4</code> round trips, <code>exit137=0</code>, <code>batchTay=OK</code></td></tr>
    <tr><td>Check 4</td><td>A real broker in tests, no fixed sleep, tests do not see each other, injected bugs are caught</td><td><code>0/20</code> flaky, <code>0</code> leaks, <code>2/2</code> mutations caught</td></tr>
  </tbody>
</table>

<p>Run your edited copy:</p>
<pre><code class="language-bash">node chay/kafka-6-5-lab/01-khoi-dau-lab-6.mjs</code></pre>

<p><strong>Reference result</strong> (from an earlier real run, Node.js, macOS arm64; use it to compare, your numbers may differ where the note says so):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 6 (Khởi đầu): Kiểm toán Spring Boot + Node.js KafkaJS &amp; Testcontainers LabFlow (Ticket LF-601) ===

[PASS] Kiểm tra 1 (Bài 6.1 — Spring KafkaTemplate, @KafkaListener, Concurrency, AckMode &amp; YAML)
       mất_gửi=0 | phantom=0 | xung_đột_start=KHONG | luồng=6active/0idle | batch=80000ms | mất_crash=0 | lag_đuôi=0 | lỗi_NodeJSON=0 | lọt_TypeId=0 | crash_JSON=0
[PASS] Kiểm tra 2 (Bài 6.2 — Spring DefaultErrorHandler, @RetryableTopic, Version Guard &amp; DLT)
       mất_tin=0 | retry_thừa=0 | lỗi_pDLT=0 | hỏng_byte=0 | tin_bị_chặn=0 | ghi_đè_v1=0 | dlt_loop=0 | autoCreate=0 | header_5vòng=4398B | replay_lọt_độc=0
[PASS] Kiểm tra 3 (Bài 6.3 — Node.js KafkaJS, DefaultPartitioner, Tắt êm SIGTERM &amp; TypeScript)
       lệch_partition_JavaNode=0/20 | roundTrip=4 | bị_đá_session=0 | batchTay=OK | exit137=0 | trùng_tắt=0 | zombie=0 | crash_null=0 | hỏng_kiểu_TS=0
[PASS] Kiểm tra 4 (Bài 6.4 — Testcontainers KRaft, Bỏ sleep, Cô lập test &amp; Đột biến)
       broker=testcontainers-kraft | flaky=0/20 (1320ms) | mất_tin_đầu=0 | lọt_chéo=0 | crash_rác=0 | bắt_đột_biến=2/2

TỔNG KẾT LAB 6: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 6 = 10.0)</div>
<p>The batch time depends on your <code>maxPollRecords</code> and the round trips on your batch size. The partition mismatch uses made-up hash functions, so read it as an idea, not as a measurement.</p>

<details><summary><strong>Client frames: Node.js worker, application.yml and Spring consumer, with TODOs</strong></summary>
<p>These frames need your own Kafka cluster and installed client packages, so they were not run while writing this lesson. Each <code>TODO</code> is one decision you already made in the simulation.</p>
<p>They need Docker, Kafka 4.4.0 and Spring Boot 3.x. Two error paths exist side by side. A destination with partition <code>-1</code> belongs to <code>DefaultErrorHandler</code>. <code>@RetryableTopic</code> builds its own recoverer and keeps the original partition, so create every retry topic and <code>labflow.bookings-dlt</code> with at least 6 partitions first.</p>
<pre><code class="language-typescript"><span class="tok-comment">// services/booking-node/src/kafka-worker.ts — KafkaJS Producer/Consumer compatible with Spring Boot</span>
import { Kafka, Partitioners } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-booking-node', brokers: ['127.0.0.1:9092'] });
const producer = kafka.producer({
  createPartitioner: undefined, <span class="tok-comment">// TODO: must match the Java client</span>
  idempotent: undefined, <span class="tok-comment">// TODO: KafkaJS and Java have different defaults</span>
  maxInFlightRequests: undefined, <span class="tok-comment">// TODO: keep the order when a request is retried</span>
  allowAutoTopicCreation: false,
});
const consumer = kafka.consumer({
  groupId: 'labflow-iot-worker-group',
  sessionTimeout: 30000,
  heartbeatInterval: 3000,
  allowAutoTopicCreation: false,
});

export async function publishBookingBatch(events: Array&lt;{ bookingId: string; payload: object }&gt;) {
  <span class="tok-comment">// TODO 1: one send call for all events; key by bookingId; wait for all replicas; no Java type header</span>
  throw new Error('TODO 1');
}

let shutdownPromise: Promise&lt;void&gt; | null = null;
async function gracefulShutdown(exitCode = 0) {
  <span class="tok-comment">// TODO 2: run only once; start a timer shorter than the Docker limit and unref() it</span>
  <span class="tok-comment">// TODO 3: which one do you disconnect first: consumer or producer?</span>
  throw new Error('TODO 2-3');
}

export async function startIotWorker(validateUnknown: (raw: Buffer | null) =&gt; { ok: boolean; tombstone?: boolean }) {
  await producer.connect();
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.bookings', fromBeginning: false });
  <span class="tok-comment">// TODO 4: on CRASH with restart=false, on SIGTERM and on SIGINT, call gracefulShutdown</span>

  await consumer.run({
    autoCommit: undefined, <span class="tok-comment">// TODO 5</span>
    eachBatch: async ({ batch, resolveOffset, heartbeat, isRunning, isStale }) =&gt; {
      <span class="tok-comment">// TODO 6: stop when the consumer is closing or the batch is stale</span>
      <span class="tok-comment">// TODO 7: validate each message; invalid data goes to labflow.bookings-dlt with its original bytes</span>
      <span class="tok-comment">// TODO 8: commit the NEXT offset yourself, then call heartbeat()</span>
      throw new Error('TODO 5-8: eachBatch');
    },
  });
}</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># services/notification-spring/src/main/resources/application.yml</span>
spring:
  kafka:
    bootstrap-servers: 127.0.0.1:9092
    admin:
      auto-create: null <span class="tok-comment"># TODO: who creates topics in production?</span>
    consumer:
      group-id: labflow-notification-group
      enable-auto-commit: null <span class="tok-comment"># TODO: may a timer commit?</span>
      max-poll-records: null <span class="tok-comment"># TODO: records x 800 ms</span>
      key-deserializer: null <span class="tok-comment"># TODO: broken bytes must not stop the listener</span>
      value-deserializer: null <span class="tok-comment"># TODO: broken bytes must not stop the listener</span>
      properties:
        spring.deserializer.key.delegate.class: org.apache.kafka.common.serialization.StringDeserializer
        spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JsonDeserializer
        spring.json.use.type.headers: null <span class="tok-comment"># TODO: Node.js sends no Java class name</span>
        spring.json.value.default.type: vn.labflow.events.BookingEvent
        spring.json.trusted.packages: null <span class="tok-comment"># TODO: only your package</span>
    listener:
      ack-mode: null <span class="tok-comment"># TODO: commit after the database write</span></code></pre>

<pre><code class="language-java"><span class="tok-comment">// services/notification-spring — Error/DLT Beans + Polyglot Consumer + Isolated Testcontainers KRaft Test</span>
@Configuration
public class KafkaErrorAndDltConfig {
  @Bean("retryDltKafkaTemplate")
  public KafkaTemplate&lt;Object, Object&gt; retryDltKafkaTemplate(KafkaProperties props) {
    <span class="tok-comment">// TODO 1: a serializer that sends byte[] unchanged and everything else as JSON. Which type must come first?</span>
    throw new UnsupportedOperationException("TODO");
  }

  <span class="tok-comment">// Standard blocking-retry + DLT error handler (applies ONLY to non-@RetryableTopic listeners)</span>
  @Bean
  public DefaultErrorHandler defaultErrorHandler(@Qualifier("retryDltKafkaTemplate") KafkaTemplate&lt;Object, Object&gt; dltTemplate) {
    <span class="tok-comment">// TODO 2: DeadLetterPublishingRecoverer with a destination that also works for a smaller DLT</span>
    <span class="tok-comment">// TODO 3: a short back-off, and the exceptions that must never be retried</span>
    throw new UnsupportedOperationException("TODO");
  }
}

@Component
public class BookingNotificationConsumer {
  private final BookingStateRepository repo;

  public BookingNotificationConsumer(BookingStateRepository repo) { this.repo = repo; }

  @RetryableTopic(
      attempts = "4",
      <span class="tok-comment">// TODO 4: back-off, index suffix (-retry-0, -retry-1, -retry-2), and who creates these topics</span>
      <span class="tok-comment">// TODO 5: what happens when the DLT handler fails, and which exceptions skip the retry topics</span>
      kafkaTemplate = "retryDltKafkaTemplate")
  @KafkaListener(topics = "labflow.bookings", groupId = "labflow-notification-group", concurrency = "1") <span class="tok-comment">// TODO: pods x concurrency against 6 partitions</span>
  public void onBookingEvent(BookingEvent ev, Acknowledgment ack) {
    <span class="tok-comment">// TODO 6: save only when the version is newer. Where do you acknowledge, and what about a skipped record?</span>
    throw new UnsupportedOperationException("TODO");
  }

  @DltHandler
  public void onDlt(
      ConsumerRecord&lt;String, Object&gt; record,
      @Header(KafkaHeaders.EXCEPTION_FQCN) String exceptionClass) {
    <span class="tok-comment">// TODO 7: count and alert; never swallow the record silently</span>
    throw new UnsupportedOperationException("TODO");
  }
}

<span class="tok-comment">// Isolated integration test against real Apache Kafka 4.4.0 KRaft container (unique 6P topic per test, no Thread.sleep)</span>
@SpringBootTest
@Testcontainers
class LabFlowPolyglotKafkaIT {
  @Container
  @ServiceConnection
  static final KafkaContainer kafka = new KafkaContainer("apache/kafka-native:4.4.0");

  @Autowired KafkaTemplate&lt;String, String&gt; rawJsonTemplate;
  @Autowired ConsumerFactory&lt;String, BookingEvent&gt; consumerFactory;
  @Autowired BookingStateRepository repo;

  @Test
  void readsNodeStyleJsonWithoutTypeHeader() throws Exception {
    <span class="tok-comment">// TODO 8: create a topic with a unique name and 6 partitions</span>
    <span class="tok-comment">// TODO 9: start the container and wait for the assignment before you send</span>
    <span class="tok-comment">// TODO 10: send plain JSON like Node.js does, then poll with Awaitility until the row exists</span>
    throw new UnsupportedOperationException("TODO");
  }
  <span class="tok-comment">// Add companion @Test cases (each with its own UUID topic) for key ordering (v1 -&gt; v2), duplicate idempotency, and malformed JSON -&gt; DLT</span>
}</code></pre>
</details>

<h4>Common mistakes</h4>
<ul>
  <li>Turning on only half of the error handling. A DLT without the right partition rule and serializer creates new errors.</li>
  <li>Setting concurrency to the partition count on every pod. Half of the threads have nothing to do.</li>
  <li>Acknowledging before the database write. A crash in between loses the event.</li>
  <li>Relying on <code>commitOffsetsIfNecessary()</code> with <code>autoCommit: false</code>. Call <code>commitOffsets</code> with the next offset.</li>
  <li>Leaving <code>idempotent</code> at the KafkaJS default. A network retry can then duplicate or reorder events of one booking.</li>
  <li>Waiting with <code>Thread.sleep</code> in tests. They fail at random on a slow CI machine.</li>
</ul>

<h3>🚀 Stretch Challenges</h3>
<ol>
  <li><strong>Run all four polyglot mutations in CI mode:</strong> Run <code>MUTATION=M1_LEGACY_PARTITIONER</code>, <code>MUTATION=M2_TYPE_HEADER_ON</code>, <code>MUTATION=M3_DROP_VERSION_GUARD</code>, and <code>MUTATION=M4_SKIP_SIGTERM</code> against <code>node tests/polyglot-suite.ts</code> (on Node &ge; 22.18; older versions add <code>--experimental-strip-types</code>). Record which check fails for each mutation and notice why <code>M2_TYPE_HEADER_ON</code> cascades into 3 failures (Checks 2, 3, and 4) while <code>M3_DROP_VERSION_GUARD</code> silently flips <code>BK-601</code> back to <code>BOOKING_CREATED(v1)</code>!</li>
  <li><strong>Trigger the "peel-the-onion" Check 2 trap on purpose:</strong> In <code>01-khoi-dau-lab-6.mjs</code>, set ONLY <code>useDeadLetterRecoverer: true</code> and <code>retryStrategy: 'retryable-topic-non-blocking'</code> (leave all other fields in <code>SPRING_ERROR_DLT_CONFIG</code> untouched) and run it. Watch <code>lỗi_pDLT=2</code>, <code>hỏng_byte=1</code>, and <code>ghi_đè_v1=1</code> surface immediately — proving why enabling DLT or non-blocking retries halfway is dangerous.</li>
  <li><strong>Live polyglot drill on Docker:</strong> Boot your local <code>apache/kafka:4.4.0</code> KRaft stack from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>, create <code>labflow.bookings</code> (6P), <code>labflow.bookings-retry-*</code> (6P), and <code>labflow.bookings-dlt</code> (6P for <code>@RetryableTopic</code> — or 3P if testing the blocking <code>DefaultErrorHandler</code> path with <code>partition = -1</code>), send one clean JSON record from Node.js KafkaJS (no <code>__TypeId__</code>) and one malformed JSON record, and verify your Spring Boot service processes the clean record while the malformed raw bytes land in <code>labflow.bookings-dlt</code> with <code>kafka_dlt-exception-fqcn</code> headers.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run the starter audit <code>node chay/kafka-6-5-lab/01-khoi-dau-lab-6.mjs</code> and confirm all four checks report <code>[FAIL]</code> (<code>0/4</code>).</li>
    <li>Edit only the 4 <code>TODO</code> blocks in <code>01-khoi-dau-lab-6.mjs</code> until all four checks print <code>[PASS]</code> (<code>8.0/8.0</code>).</li>
    <li>Finish <code>tests/polyglot-suite.ts</code>, then run it on <strong>Node &ge; 22.18</strong> (older versions add <code>--experimental-strip-types</code>) across three modes: <code>node tests/polyglot-suite.ts</code> (<code>6/6 PASS</code>), <code>MODE=unsafe node tests/polyglot-suite.ts</code> (<code>0/6 FAIL</code>), and <code>MUTATION=M2_TYPE_HEADER_ON node tests/polyglot-suite.ts</code> (<code>3/6 FAIL</code>).</li>
    <li>Apply Milestone 6 to your registered course-project repository: connect one Spring Boot service and one Node.js/TypeScript service over the same topic, add at least one Testcontainers Kafka integration test (with Awaitility / <code>waitUntil()</code> and topic isolation), write <code>docs/milestone-6-polyglot-services.md</code> + <code>docs/milestone-6-proof.txt</code>, and tag your commit <code>milestone-6</code>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-khoi-dau-lab-6.mjs</code> prints <code>4/4 kiểm tra ĐẠT</code>, <code>tests/polyglot-suite.ts</code> prints <code>6/6 kiểm tra hợp đồng đa ngôn ngữ ĐẠT</code> (<code>ĐẠT CHUẨN MỐC 6</code>) in safe mode and blocks <code>MODE=unsafe</code> plus <code>MUTATION=M2_TYPE_HEADER_ON</code>, and your repository is tagged <code>milestone-6</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Polyglot Wire Contract</span><span class="v">Agreed JSON/Avro/Protobuf framing without language-specific headers (disabling Java <code>__TypeId__</code>) plus matching key hashing (<code>DefaultPartitioner</code> &harr; Java <code>murmur2</code>).</span></div>
  <div class="kv"><span class="k">AckMode.MANUAL_IMMEDIATE</span><span class="v">Spring Kafka commit mode where listener code explicitly calls <code>ack.acknowledge()</code> after durable DB writes (and on skipped records) with <code>enable.auto.commit=false</code>.</span></div>
  <div class="kv"><span class="k">ErrorHandlingDeserializer</span><span class="v">Wrapper deserializer in Spring Kafka that catches corrupt-frame errors inside <code>poll()</code> and hands raw bytes safely to <code>DefaultErrorHandler</code> + DLT instead of crash-looping.</span></div>
  <div class="kv"><span class="k">Non-Blocking Retry (<code>@RetryableTopic</code>)</span><span class="v">Routing transient errors onto staged <code>-retry-*</code> topics so clean records keep flowing on the main partition — always paired with a Version Guard and <code>FAIL_ON_ERROR</code>.</span></div>
  <div class="kv"><span class="k">DelegatingByTypeSerializer</span><span class="v">Spring Kafka serializer mapping <code>byte[].class</code> before <code>Object.class</code> so raw corrupt payloads reach DLT unchanged alongside structured domain DTOs.</span></div>
  <div class="kv"><span class="k">Graceful Shutdown (<code>SIGTERM</code>)</span><span class="v">Draining the active KafkaJS batch (<code>!isRunning() || isStale()</code>), committing offsets, calling <code>consumer.disconnect()</code> (<code>LeaveGroup</code>), flushing producer sends, and closing DB inside the container grace period.</span></div>
  <div class="kv"><span class="k">Runtime Boundary Validation</span><span class="v">Parsing raw <code>Buffer | null</code> messages from <code>unknown</code> in TypeScript to handle <code>null</code> Tombstones and block prototype pollution or type confusion that compile-time <code>as</code> casts miss.</span></div>
  <div class="kv"><span class="k">Append-Only Test Isolation</span><span class="v">Giving each Testcontainers Kafka integration test a unique topic/group (or <code>x-test-run-id</code> filter) and polling with Awaitility / <code>waitUntil()</code> because <code>@Transactional</code> never rolls back Kafka logs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>In Spring Boot (6.1), always handle <code>CompletableFuture&lt;SendResult&gt;</code>, send only after DB commit via <code>@TransactionalEventListener(AFTER_COMMIT)</code> to stop phantom events (remembering that Transactional Outbox in <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a> is still needed to prevent loss if a pod crashes after commit), match <code>pods &times; concurrency &le; partitions</code>, cap <code>max.poll.records</code> below <code>max.poll.interval.ms</code>, pair <code>enable.auto.commit=false</code> with <code>MANUAL_IMMEDIATE</code> (ack after DB + ack skipped tail), and set <code>use.type.headers=false</code> + <code>ErrorHandlingDeserializer</code> for Node.js compatibility.</li>
  <li>For Spring error handling (6.2), on the <code>DefaultErrorHandler</code> path wire <code>DeadLetterPublishingRecoverer</code> with <code>partition = -1</code> (when a blocking listener writes to a smaller DLT), <code>DelegatingByTypeSerializer</code> (<code>byte[]</code> first), and non-retryable classification; on the separate <code>@RetryableTopic</code> path, guard with a Version Guard + <code>FAIL_ON_ERROR</code> + <code>autoCreateTopics="false"</code> and pre-create both <code>-retry-*</code> and <code>-dlt</code> with &ge; 6 partitions (because <code>@RetryableTopic</code> builds its own recoverer defaulting to <code>cr.partition()</code> unless you customize its recoverer factory — check your Spring Kafka version's docs), plus keep previous exception headers stripped and filter/cap DLT replays.</li>
  <li>In Node.js KafkaJS (6.3), use <code>Partitioners.DefaultPartitioner</code> for Java murmur2 parity, enable <code>idempotent: true</code> (since KafkaJS defaults to <code>false</code> unlike Java &ge; 3.0), batch sends, run <code>eachBatch</code> + <code>autoCommit: false</code> + explicit <code>consumer.commitOffsets()</code> (next offset = <code>offset + 1</code>) + periodic <code>heartbeat()</code>, drain cleanly on <code>SIGTERM</code> within Docker's grace window, exit on non-restartable <code>CRASH</code>, and validate <code>Buffer | null</code> from <code>unknown</code>.</li>
  <li>In Testcontainers QA (6.4), verify against a real KRaft container (<code>apache/kafka:4.4.0</code> / <code>apache/kafka-native:4.4.0</code>), replace <code>Thread.sleep()</code> with Awaitility / <code>waitUntil()</code>, block the <code>latest</code> startup race, isolate tests on append-only logs, and prove test strength with mutation checks.</li>
  <li>Ship <strong>Project Milestone 6</strong> (tag <code>milestone-6</code>) with your Spring Boot + Node.js services talking cleanly over one topic and passing all CI contract checks.</li>
  <li>Next step: test your Chapter 6 mastery in <a href="/courses/kafka/learn?lessonSlug=kafka-6-6-quiz">Quiz 6.6</a>, then move into <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Chapter 7 (Kafka Connect &amp; CDC)</a> to replace manual dual writes with Debezium and the Transactional Outbox pattern.</li>
</ul>

<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Official documentation for <code>KafkaTemplate</code>, <code>@KafkaListener</code>, <code>AckMode</code>, <code>DefaultErrorHandler</code>, <code>@RetryableTopic</code>, and <code>DeadLetterPublishingRecoverer</code>.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟨</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation</span><span class="lc-sub">Official guide for <code>Partitioners.DefaultPartitioner</code>, <code>eachBatch</code>, <code>heartbeat()</code>, graceful shutdown, and consumer instrumentation events.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka Client for JavaScript (GitHub)</span><span class="lc-sub">Official <code>librdkafka</code>-backed Node.js client with a KafkaJS-compatible API — compare maintenance activity before choosing for production.</span></span>
</a>
<a class="link-card" href="https://java.testcontainers.org/modules/kafka/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Testcontainers for Java — Kafka Module</span><span class="lc-sub">Official setup for <code>org.testcontainers.kafka.KafkaContainer</code> with <code>apache/kafka</code> and <code>apache/kafka-native</code> KRaft images.</span></span>
</a>
<a class="link-card" href="https://testcontainers.com/modules/kafka/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Testcontainers Kafka Module (Multi-Language / Node.js)</span><span class="lc-sub">Official reference for running real ephemeral Kafka brokers in Node.js (<code>@testcontainers/kafka</code>) and CI pipelines.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Automatic Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Real production case study (2023) showing why liveness checks must track committed-offset progress instead of bare broker connectivity.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.5 · Lab &amp; Mốc dự án 6</span>
<h2>Lab 6: Nối dịch vụ Spring Boot &amp; Node.js LabFlow qua Kafka + Testcontainers (Mốc dự án 6)</h2>
<p class="lead">Hệ thống backend ngoài đời hiếm khi chỉ chạy trên một ngôn ngữ duy nhất. Suốt Chương 6, bạn đã nối Apache Kafka vào cả <strong>Spring Boot (Java)</strong> lẫn <strong>Node.js + TypeScript (KafkaJS)</strong>, dựng đường ống thử lại và Dead-Letter Topic (topic thư chết — DLT), bảo vệ worker Node.js bằng tắt êm (graceful shutdown) khi nhận tín hiệu <code>SIGTERM</code> cùng bộ kiểm kiểu lúc chạy (runtime validation), và kiểm chứng toàn bộ trên broker Kafka thật bằng <strong>Testcontainers</strong>. Trong bài lab tổng hợp Chương 6 này, bạn nhận phiếu xử lý sự cố staging (<strong>Ticket LF-601</strong>) của <strong>LabFlow</strong>, sửa đủ bốn tầng ứng dụng đang hỏng trong mô phỏng thuần Node.js chạy thật, và bàn giao bộ kiểm định hợp đồng đa ngôn ngữ cho CI để hoàn thành <strong>Mốc dự án 6</strong>.</p>

<div class="callout ok">
  <p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-14-3-application-event">Spring Boot 14.3</a> (<code>@EventListener</code> nội bộ JVM), <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5</a> (exchange/DLX của RabbitMQ), <a href="/courses/spring-boot/learn?lessonSlug=sb-5-2-exception-handler-spring">Spring Boot 5.2</a> (<code>@RestControllerAdvice</code>), <a href="/courses/spring-boot/learn?lessonSlug=sb-11-4-testcontainers">Spring Boot 11.4</a> · <a href="/courses/testing/learn?lessonSlug=tst-4-3-testcontainers">Testing 4.3</a> · <a href="/courses/docker/learn?lessonSlug=dk-13-3-db-that-cho-test">Docker 13.3</a> (Testcontainers với PostgreSQL), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2</a> (tắt tử tế HTTP), <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-4-chan-event-loop">Node.js 2.4</a> (chặn event loop) và <a href="/courses/typescript/learn?lessonSlug=typescript-0-4-mo-hinh">TypeScript 0.4</a> (kiểu lúc biên dịch vs lúc chạy): bài lab này không giảng lại xử lý lỗi HTTP, RabbitMQ hay Testcontainers cho Postgres. Toàn bộ bài ghép bốn trụ cột ứng dụng Kafka của <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a> thành một cuộc kiểm toán đa ngôn ngữ và sản phẩm Mốc dự án 6.</p>
</div>

<h3>1. Bối cảnh sự cố &amp; Đề bài thực tế (Ticket LF-601)</h3>
<p>Hãy hình dung Chương 6 giống như việc <strong>mở hai bàn trực — một bàn thông báo dùng Java/Spring Boot và một bàn điều khiển khoá cửa thông minh IoT dùng Node.js — cùng đọc chung một cuốn sổ giao ca phòng lab (<code>labflow.bookings</code>)</strong>:</p>
<ul>
  <li><strong>Ngôn ngữ chung &amp; kẹp dấu sau khi lưu sổ (Trạm 1 · 6.1):</strong> Hai bàn thống nhất dùng JSON UTF-8 sạch không đóng dấu riêng của Java (<code>__TypeId__</code>), chia tối đa một nhân viên cho mỗi ngăn tủ (<code>pods &times; concurrency &le; partitions</code>), và chỉ kẹp thẻ đánh dấu dòng đã đọc (<code>ack.acknowledge()</code>) <em>sau khi</em> đã lưu chắc vào cơ sở dữ liệu.</li>
  <li><strong>Khay thử lại bên cạnh &amp; khay thư chết (Trạm 2 · 6.2):</strong> Khi gặp tờ phiếu lỗi tạm thời, nhân viên tách nó sang khay thử lại (<code>@RetryableTopic</code>) kèm chốt kiểm phiên bản (Version Guard) để phiếu cũ không ghi đè phiếu huỷ mới hơn, còn phiếu hỏng vĩnh viễn chuyển thẳng sang khay thư chết (<code>labflow.bookings-dlt</code>) mà không làm tắc cả bàn.</li>
  <li><strong>Cùng luật chia ngăn &amp; kết ca gọn gàng (Trạm 3 · 6.3):</strong> Nhân viên bàn Node.js dùng đúng luật chia ngăn tủ như bàn Java (<code>Partitioners.DefaultPartitioner</code>), định kỳ vẫy tay báo mình còn sống khi gặp việc nặng (<code>heartbeat()</code>), tự kiểm lại mọi gói dữ liệu lúc chạy thay vì tin mù vào nhãn TypeScript, và làm nốt tờ đang cầm rồi bàn giao sổ gọn gàng khi chuông hết ca reo (<code>SIGTERM</code>).</li>
  <li><strong>Diễn tập trên sổ thật trước ngày mở cửa (Trạm 4 · 6.4):</strong> Trước khi đón sinh viên, đội QA chạy kiểm thử trên container sổ thật (Testcontainers KRaft + Awaitility/<code>waitUntil()</code>) với quyển sổ tách riêng cho từng kịch bản — tuyệt đối không hẹn giờ mù <code>sleep()</code> hay diễn giả bằng mock.</li>
</ul>

<p>Ngay trước ngày ra mắt cặp dịch vụ đa ngôn ngữ của LabFlow trên <code>labflow.bookings</code> (<code>6</code> partition, viết tắt là <code>6P</code> ở dưới; <code>RF=3</code>, <code>min.insync.replicas=2</code>) — với DLT <code>3</code> partition (<code>3P</code>; lưu 30 ngày) trên đường <code>DefaultErrorHandler</code> chặn, và các topic retry/DLT tạo sẵn <code>&ge; 6P</code> trên đường <code>@RetryableTopic</code> thật — buổi duyệt staging bắt quả tang một Pull Request vội vàng làm hỏng đồng loạt cả bốn trạm Chương 6:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Trạm 1 · 6.1</span>
    <span class="lz-t">Spring Boot Kafka</span>
    <span class="lz-d">Gọi <code>KafkaTemplate.send()</code> kiểu bắn-rồi-quên (Fire-and-Forget) làm mã nghiệp vụ bỏ lọt <code>1</code> lỗi gửi; bắn Kafka trước khi DB commit làm phát <code>1</code> Phantom Event (sự kiện ma) sau khi DB rollback; YAML bật <code>enable.auto.commit=true</code> cùng <code>MANUAL_IMMEDIATE</code> (xung đột lúc khởi động!), thừa <code>6</code> luồng ngồi chơi (<code>2 &times; 6</code> trên 6 partition), dễ rebalance (<code>500 &times; 800ms = 400s</code>), ack trước khi ghi DB (mất <code>1</code> tin khi sập), quên ack đuôi lô (kẹt <code>2</code> lag), và bật <code>use.type.headers=true</code> + <code>trusted.packages="*"</code> làm gãy JSON từ Node.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 2 · 6.2</span>
    <span class="lz-t">Xử lý lỗi &amp; DLT Spring</span>
    <span class="lz-d"><code>DefaultErrorHandler</code> mặc định chỉ log rồi nuốt mất <code>2</code> bản ghi sau <code>9</code> lượt retry thừa; thử lại chặn (blocking retry) làm kẹt <code>6</code> tin sạch; bật DLT mà giữ <code>verifyPartition=false</code> (6 partition &rarr; DLT 3 partition) hay <code>plain-json</code> serializer sẽ vỡ recovery; <code>ALWAYS_RETRY_ON_ERROR</code> + <code>autoCreateTopics=true</code> gây vòng lặp và lệch topic; thiếu Version Guard để bản retry cũ <code>v1</code> ghi đè <code>v2</code>; ở bản Spring Kafka cũ hoặc khi cấu hình tắt bóc header lỗi cũ, replay làm phình header lên <code>25.562 B</code> và đẩy vòng lại <code>2</code> poison pill (viên thuốc độc).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 3 · 6.3</span>
    <span class="lz-t">Node.js KafkaJS</span>
    <span class="lz-d"><code>LegacyPartitioner</code> dùng thuật toán băm khác <code>murmur2</code> của Java nên cùng một <code>bookingId</code> rơi vào partition khác nhau (trong mô phỏng dùng hai hàm băm giả định FNV và djb2 cho ra <code>12/20</code> khoá lệch — con số minh hoạ từ hàm giả định, không đo từ KafkaJS/Java thật); vòng lặp gửi từng tin tốn <code>24</code> lượt mạng; <code>eachMessage</code> + <code>autoCommit: true</code> không gọi <code>heartbeat()</code> định kỳ gây <code>1</code> lần bị đá khỏi nhóm ở tác vụ 35s; phớt lờ <code>SIGTERM</code> (và đặt timeout 12s lớn hơn cửa sổ 10s của Docker) gây <code>exit 137</code> + <code>3</code> bản ghi trùng; phớt lờ sự kiện <code>CRASH</code> tạo pod xác sống (zombie pod); ép kiểu <code>as</code> + <code>msg.value!</code> gây <code>1</code> lỗi sập null và <code>2</code> lỗi hỏng kiểu lúc chạy.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 4 · 6.4</span>
    <span class="lz-t">Kiểm thử Testcontainers</span>
    <span class="lz-d">Chỉ dùng <code>mock-only</code> + <code>Thread.sleep(100ms)</code> cố định làm test chập chờn (flaky) <code>4/20</code> lượt; để <code>auto.offset.reset=latest</code> không đợi gán partition làm rơi sự kiện đầu tiên (<code>1</code> lần mất); dùng chung một topic cho 4 test trên nhật ký chỉ-ghi-nối (append-only log) làm lọt chéo <code>8</code> bản ghi và <code>2</code> lần sập vì rác test trước; kiểm thử đột biến bắt được <code>0/2</code> lỗi thật.</span>
  </div>
</div>

<p><strong>Nhiệm vụ của bạn (Ticket LF-601 — 5 yêu cầu đánh số):</strong></p>
<ol>
  <li><strong>Yêu cầu 1 (Bài 6.1 — Spring Boot Producer, Listener, Concurrency, AckMode &amp; YAML — 2,0 điểm):</strong> Xử lý callback <code>CompletableFuture&lt;SendResult&gt;</code> (<code>0</code> lỗi gửi bị bỏ lọt), chỉ gửi Kafka sau khi DB commit qua <code>@TransactionalEventListener(AFTER_COMMIT)</code> để chặn sự kiện ma (<code>0</code> phantom — lưu ý: nếu pod chết giữa lúc DB commit và lúc gọi <code>send()</code> thì sự kiện vẫn có thể mất; mẫu Transactional Outbox ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a> mới vá hẳn lỗ hổng ghi kép này), tắt <code>enable.auto.commit</code> khi dùng <code>MANUAL_IMMEDIATE</code> (không xung đột khởi động), đặt <code>2 pod &times; concurrency=3 = 6</code> luồng chạy (<code>0</code> luồng rảnh), giới hạn <code>max.poll.records</code> để <code>worstBatchMs &lt; 300.000 ms</code>, gọi ack chặt chẽ <em>sau khi</em> ghi DB kể cả với bản ghi trùng bị bỏ qua (<code>0</code> mất khi sập, <code>0</code> kẹt lag đuôi), tắt <code>use.type.headers</code>, siết <code>trusted.packages</code> về <code>vn.labflow.events</code>, và bọc <code>ErrorHandlingDeserializer</code> (<code>0</code> lỗi đọc JSON Node, <code>0</code> lọt <code>__TypeId__</code> giả, <code>0</code> vòng lặp crash).</li>
  <li><strong>Yêu cầu 2 (Bài 6.2 — Xử lý lỗi Spring, <code>@RetryableTopic</code>, Version Guard &amp; Replay DLT — 2,0 điểm):</strong> Kiểm tra 2 gộp các quy tắc của hai đường tách biệt ở Bài 6.2 vào một bảng kiểm: trên đường <code>DefaultErrorHandler</code>, lắp <code>DeadLetterPublishingRecoverer</code> (<code>0</code> mất tin), phân loại ngoại lệ không retry cho lỗi dữ liệu hỏng (<code>0</code> retry thừa), định tuyến 6P &rarr; 3P DLT an toàn bằng <code>partition = -1</code> (<code>0</code> lỗi recovery) cùng <code>DelegatingByTypeSerializer</code> đặt <code>byte[]</code> trước <code>Object</code> (<code>0</code> hỏng byte gốc); trên đường thử lại không chặn <code>@RetryableTopic</code> riêng biệt (<code>0</code> tin sạch bị chặn), đặt <code>autoCreateTopics="false"</code>, <code>dltStrategy=FAIL_ON_ERROR</code> và Version Guard (<code>0</code> lỗi <code>v1</code> ghi đè <code>v2</code>) — lưu ý trên <code>@RetryableTopic</code> thật, Spring Kafka tự dựng recoverer riêng mặc định dùng <code>cr.partition()</code> (nên hãy tạo sẵn cả <code>-retry-*</code> lẫn <code>-dlt</code> với <code>&ge; 6P</code>, hoặc tuỳ biến recoverer factory — kiểm tra trong tài liệu phiên bản đang dùng); đồng thời giữ bật cắt header stacktrace cũ (<code>&le; 5.000 B</code> sau 5 vòng — mặc định của Spring Kafka hiện đại, kiểm lại nếu dùng bản cũ hoặc cấu hình ghi đè) và lọc/chặn trần replay DLT (<code>0</code> poison pill lọt lại).</li>
  <li><strong>Yêu cầu 3 (Bài 6.3 — Node.js KafkaJS, Tắt êm <code>SIGTERM</code> &amp; Ranh giới TypeScript — 2,0 điểm):</strong> Đổi sang <code>Partitioners.DefaultPartitioner</code> để khớp hàm băm <code>murmur2</code> của Java (<code>0/20</code> lệch trong kiểm tra hàm băm giả định của mô phỏng), gom lô producer (&le; <code>4</code> lượt mạng cho 24 sự kiện), đọc bằng <code>eachBatch</code> + <code>autoCommit: false</code> + <code>heartbeat()</code> định kỳ (<code>0</code> lần bị đá session), cài đặt tắt êm <code>SIGTERM</code> chống chạy trùng với đồng hồ cưỡng bức <code>.unref()</code> nhỏ hơn cửa sổ 10s của Docker (<code>0</code> <code>exit 137</code>, <code>0</code> trùng sau tắt) và thoát khi <code>CRASH</code> có <code>restart=false</code> (<code>0</code> zombie pod), xử lý an toàn Tombstone <code>null</code> (<code>0</code> sập null), và kiểm định JSON từ kiểu <code>unknown</code> (<code>0</code> lỗi hỏng kiểu / <code>__proto__</code>).</li>
  <li><strong>Yêu cầu 4 (Bài 6.4 — Testcontainers KRaft, Bỏ sleep, Cô lập nhật ký &amp; Kiểm thử đột biến — 2,0 điểm):</strong> Chạy test tích hợp trên container Kafka KRaft thật (<code>org.testcontainers.kafka.KafkaContainer</code> / <code>@testcontainers/kafka</code>), thay <code>sleep()</code> cố định bằng Awaitility / <code>waitUntil()</code> (<code>0/20</code> flaky), đóng cuộc đua khởi động <code>latest</code> bằng <code>waitForAssignment</code> / <code>GROUP_JOIN</code> hoặc <code>earliest</code> (<code>0</code> mất tin đầu), cô lập test trên nhật ký chỉ-ghi-nối bằng topic/nhóm riêng hoặc header <code>x-test-run-id</code> (<code>0</code> lọt chéo, <code>0</code> sập rác), và kiểm thử đột biến bắt đủ <code>2/2</code> lỗi tiêm vào.</li>
  <li><strong>Yêu cầu 5 (Mốc dự án 6 — Nối dịch vụ Spring Boot + Node.js &amp; Bộ test Testcontainers — 2,0 điểm):</strong> Nối một dịch vụ Spring Boot và một dịch vụ Node.js/TypeScript nói chuyện qua cùng topic Kafka cho đề tài dự án cuối khoá của bạn, chạy bộ kiểm định đa ngôn ngữ (<code>tests/polyglot-suite.ts</code>) ở đủ ba chế độ chuẩn/lỗi/đột biến, lập hồ sơ <code>docs/milestone-6-polyglot-services.md</code> + <code>docs/milestone-6-proof.txt</code>, và gắn tag <code>milestone-6</code> trong Git.</li>
</ol>

<h3>2. Mã khởi đầu — Chạy ngay để thấy cả 4 kiểm tra FAIL</h3>
<p>Mở tệp <code>chay/kafka-6-5-lab/01-khoi-dau-lab-6.mjs</code> và chạy bằng Node.js thuần (Node &ge; 22.18 chạy thẳng cả <code>.mjs</code> lẫn tệp <code>.ts</code> ở Mốc 6 mà không cần gói npm nào; bản cũ hơn 22.0–22.17 thêm cờ <code>--experimental-strip-types</code> khi chạy <code>.ts</code>). Đây là chương trình <strong>mô phỏng</strong> cơ chế Spring Kafka, KafkaJS và Testcontainers (không phải broker Kafka thật). <strong>CHỈ sửa 4 khối <code>TODO</code> ở đầu tệp</strong> cho tới khi cả 4 kiểm tra đều in <code>[PASS]</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-6-5-lab/01-khoi-dau-lab-6.mjs</span>
<span class="tok-comment">// Mô phỏng thuần Node.js (không cài gói ngoài, không phải broker Kafka thật).</span>
<span class="tok-comment">// Bối cảnh: Ticket LF-601 — Kiểm toán tích hợp Spring Boot + Node.js (KafkaJS) &amp; Testcontainers Chương 6 (LabFlow).</span>
<span class="tok-comment">// CHỈ sửa 4 khối TODO ở đầu tệp cho tới khi cả 4 kiểm tra đều [PASS] (8.0/8.0 điểm phần mã).</span>

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: quá 15 giây');
  process.exit(1);
}, 15000);
guard.unref();

<span class="tok-comment">// TODO 1 (Bài 6.1 — Spring for Apache Kafka: KafkaTemplate, @KafkaListener, Concurrency, AckMode &amp; YAML):</span>
const SPRING_KAFKA_CONFIG = {
  handleSendFuture: false,            <span class="tok-comment">// true = gắn .whenComplete() / .get(timeout) để mã nghiệp vụ biết lỗi gửi</span>
  sendAfterCommit: false,             <span class="tok-comment">// true = gửi ở @TransactionalEventListener(AFTER_COMMIT) để chặn Phantom Event (vẫn có thể mất tin nếu pod sập giữa commit và send; outbox ở Bài 7.3 mới vá hẳn)</span>
  enableAutoCommit: true,             <span class="tok-comment">// Xung đột IllegalStateException nếu bật cùng MANUAL_IMMEDIATE!</span>
  ackMode: 'MANUAL_IMMEDIATE',        <span class="tok-comment">// Giữ 'MANUAL_IMMEDIATE' để commit sau khi ghi DB</span>
  ackOrder: 'before-db-write',        <span class="tok-comment">// Chọn: 'before-db-write' | 'after-db-write'</span>
  ackSkippedRecords: false,           <span class="tok-comment">// true = vẫn gọi ack.acknowledge() khi bỏ qua bản ghi trùng ở đuôi lô</span>
  pods: 2,                            <span class="tok-comment">// LabFlow chạy 2 pod cho topic labflow.bookings (6 partition)</span>
  listenerConcurrency: 6,             <span class="tok-comment">// 2 pod × concurrency phải &lt;= 6 partition (không để luồng ngồi chơi)</span>
  maxPollRecords: 500,                <span class="tok-comment">// Mỗi bản ghi mất ~800ms; 500 × 800ms = 400.000ms &gt; max.poll.interval.ms (300.000ms)!</span>
  useTypeHeaders: true,               <span class="tok-comment">// Node.js KHÔNG gửi header __TypeId__ của Java -&gt; phải tắt để đọc đa ngôn ngữ</span>
  trustedPackages: '*',               <span class="tok-comment">// Không bao giờ mở '*' trên production; siết về 'vn.labflow.events'</span>
  wrapErrorHandlingDeserializer: false, <span class="tok-comment">// true = bọc ErrorHandlingDeserializer chặn vòng lặp crash khi JSON hỏng</span>
};

<span class="tok-comment">// TODO 2 (Bài 6.2 — Xử lý lỗi Spring: DefaultErrorHandler, DeadLetterPublishingRecoverer, @RetryableTopic &amp; DLT):</span>
<span class="tok-comment">// Lưu ý: Khối kiểm tra này gộp các quy tắc của HAI đường tách biệt trong Bài 6.2 vào cùng một đối tượng cấu hình:</span>
<span class="tok-comment">//   (a) Đường DefaultErrorHandler (listener không dùng @RetryableTopic): custom resolver partition=-1 đẩy an toàn nguồn 6P -&gt; DLT 3P.</span>
<span class="tok-comment">//   (b) Đường @RetryableTopic (thử lại không chặn): Spring Kafka dựng DeadLetterPublishingRecoverer RIÊNG mặc định dùng cr.partition()</span>
<span class="tok-comment">//       (KHÔNG dùng lại resolver của DefaultErrorHandler) -&gt; ngoài đời hãy tạo sẵn cả -retry-* LẪN -dlt với &gt;= 6P</span>
<span class="tok-comment">//       (hoặc tuỳ biến recoverer factory qua RetryTopicConfigurationSupport; kiểm tra trong tài liệu phiên bản đang dùng).</span>
const SPRING_ERROR_DLT_CONFIG = {
  useDeadLetterRecoverer: false,      <span class="tok-comment">// false = mặc định DefaultErrorHandler chỉ log rồi nuốt mất bản ghi!</span>
  classifyNonRetryable: false,        <span class="tok-comment">// true = addNotRetryableExceptions() để lỗi dữ liệu hỏng đi thẳng DLT (0 retry thừa)</span>
  dltPartitionMode: 'verify-false-same-partition', <span class="tok-comment">// Đường DefaultErrorHandler (nguồn 6P -&gt; DLT 3P). Chọn: 'verify-false-same-partition' | 'resolver-minus-one'</span>
  dltSerializer: 'plain-json',        <span class="tok-comment">// Chọn: 'plain-json' | 'delegating-byte-first' (byte[] trước Object)</span>
  retryStrategy: 'blocking-retry',    <span class="tok-comment">// Đường @RetryableTopic. Chọn: 'blocking-retry' | 'retryable-topic-non-blocking'</span>
  retryableAutoCreateTopics: true,    <span class="tok-comment">// Production phải đặt false (tạo sẵn cả -retry-* và -dlt &gt;= 6P cho @RetryableTopic bằng GitOps/CLI)</span>
  dltStrategy: 'ALWAYS_RETRY_ON_ERROR', <span class="tok-comment">// Chọn: 'ALWAYS_RETRY_ON_ERROR' | 'FAIL_ON_ERROR'</span>
  versionGuardEnabled: false,         <span class="tok-comment">// true = chặn bản retry cũ v1 ghi đè trạng thái mới v2 đã xử lý</span>
  stripPreviousExceptionHeaders: false, <span class="tok-comment">// Spring Kafka hiện đại mặc định true; bản cũ hoặc đặt false làm phình header stacktrace qua nhiều vòng replay</span>
  replayFilterException: 'ALL',       <span class="tok-comment">// Chọn: 'ALL' | 'vn.labflow.SmtpTimeoutException'</span>
  maxReplayCount: 0,                  <span class="tok-comment">// 0 = không giới hạn (vòng lặp vô hạn); đặt 1..3 để chặn poison pill</span>
};

<span class="tok-comment">// TODO 3 (Bài 6.3 — Node.js với KafkaJS: DefaultPartitioner, Batch/Heartbeat, Tắt êm SIGTERM &amp; Ranh giới TypeScript):</span>
const NODE_KAFKAJS_CONFIG = {
  partitioner: 'LegacyPartitioner',   <span class="tok-comment">// Chọn: 'LegacyPartitioner' | 'DefaultPartitioner' (khớp murmur2 của Java)</span>
  producerBatchSize: 1,               <span class="tok-comment">// 1 = vòng lặp gửi từng tin (24 round-trip); gom lô &gt;= 6 trên 24 tin</span>
  consumerHandler: 'eachMessage',     <span class="tok-comment">// Chọn: 'eachMessage' | 'eachBatch'</span>
  consumerAutoCommit: true,           <span class="tok-comment">// Dùng false + resolveOffset/commitOffsets khi kiểm soát chặt</span>
  sendPeriodicHeartbeat: false,       <span class="tok-comment">// true = gọi heartbeat() định kỳ trong lúc xử lý tin chậm 35s (&gt; sessionTimeout 30s)</span>
  handleSigtermGracefully: false,     <span class="tok-comment">// true = khoá chống chạy trùng + kiểm isRunning()/isStale() + commit + LeaveGroup + xả producer -&gt; đóng DB</span>
  shutdownTimeoutMs: 12000,           <span class="tok-comment">// Phải NHỎ HƠN Docker grace period (10000ms) và gắn .unref()</span>
  exitOnNonRestartCrash: false,       <span class="tok-comment">// true = thoát tiến trình khi consumer.events.CRASH có restart=false (tránh pod xác sống)</span>
  tsValidationMode: 'unsafe-cast-as', <span class="tok-comment">// Chọn: 'unsafe-cast-as' | 'runtime-unknown-guard'</span>
  handleNullTombstone: false,         <span class="tok-comment">// true = kiểm msg.value === null trước khi toString(), không dùng msg.value!</span>
};

<span class="tok-comment">// TODO 4 (Bài 6.4 — Kiểm thử với Testcontainers: Kafka thật, Bỏ sleep, Cô lập &amp; Đột biến):</span>
const TESTCONTAINERS_CONFIG = {
  brokerMode: 'mock-only',            <span class="tok-comment">// Chọn: 'mock-only' | 'testcontainers-kraft'</span>
  waitStrategy: 'fixed-sleep-100ms',  <span class="tok-comment">// Chọn: 'fixed-sleep-100ms' | 'awaitility-poll'</span>
  startupRaceGuard: 'none-latest',    <span class="tok-comment">// Chọn: 'none-latest' | 'wait-assignment-or-earliest'</span>
  testIsolationStrategy: 'shared-topic-no-filter', <span class="tok-comment">// Chọn: 'shared-topic-no-filter' | 'unique-topic-per-test' | 'test-run-id-header'</span>
  runMutationChecks: false,           <span class="tok-comment">// true = chạy thử đột biến M1 (bỏ key) và M2 (bỏ DLT) để chứng minh bộ test bắt được lỗi thật</span>
};

<span class="tok-comment">// ==================== BỘ KIỂM TOÁN TỰ ĐỘNG (KHÔNG SỬA PHẦN DƯỚI) ====================</span>
<span class="tok-comment">// Dán bộ chấm trong khung bên dưới vào đây.</span></code></pre>

<details><summary><strong>Bộ chấm đầy đủ của <code>01-khoi-dau-lab-6.mjs</code> (dán dưới các khối TODO, không sửa)</strong></summary>
<p>Phần này chỉ đo lựa chọn của bạn rồi in PASS hoặc FAIL.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lưu ý: fnvHash (FNV-1a) và legacyHash (djb2) là hai hàm băm GIẢ ĐỊNH để minh hoạ hiện tượng lệch partition,</span>
<span class="tok-comment">// KHÔNG phải thuật toán murmur2 của Java hay LegacyPartitioner của KafkaJS thật (tỷ lệ 12/20 chỉ là kết quả mô phỏng).</span>
function fnvHash(str) {
  let h = 2166136261;
  for (let i = 0; i &lt; str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h &gt;&gt;&gt; 0;
}

function legacyHash(str) {
  let h = 5381;
  for (let i = 0; i &lt; str.length; i++) {
    h = (Math.imul(h, 33) ^ str.charCodeAt(i)) &gt;&gt;&gt; 0;
  }
  return h &gt;&gt;&gt; 0;
}

<span class="tok-comment">// Kiểm tra 1: Bài 6.1 — Spring for Apache Kafka</span>
function check1SpringKafka(cfg) {
  const PARTITIONS = 6;
  const MAX_POLL_INTERVAL_MS = 300000;
  const AVG_PROCESS_MS = 800;

  <span class="tok-comment">// A) Producer: 3 tin gửi đi, 1 tin lỗi NotEnoughReplicas; 1 giao dịch DB rollback</span>
  const unhandledSendLoss = cfg.handleSendFuture ? 0 : 1;
  const phantomEvents = cfg.sendAfterCommit ? 0 : 1;

  <span class="tok-comment">// B) Startup &amp; Concurrency &amp; Poll Timeout</span>
  const startupConflict = cfg.enableAutoCommit &amp;&amp; (cfg.ackMode === 'MANUAL' || cfg.ackMode === 'MANUAL_IMMEDIATE');
  const totalThreads = cfg.pods * cfg.listenerConcurrency;
  const activeThreads = Math.min(totalThreads, PARTITIONS);
  const idleThreads = Math.max(0, totalThreads - PARTITIONS);
  const worstBatchMs = cfg.maxPollRecords * AVG_PROCESS_MS;
  const pollRebalanceRisk = worstBatchMs &gt;= MAX_POLL_INTERVAL_MS;

  <span class="tok-comment">// C) AckMode MANUAL_IMMEDIATE: 10 bản ghi, sập ở offset 6 khi ghi DB; offset 8..9 là bản ghi trùng bị bỏ qua</span>
  const lostOnCrash = cfg.ackOrder === 'before-db-write' ? 1 : 0;
  const stuckTailLag = cfg.ackSkippedRecords ? 0 : 2;

  <span class="tok-comment">// D) Cross-language JSON từ Node.js (không __TypeId__) + giả mạo __TypeId__ + 1 bản ghi JSON hỏng</span>
  const nodeJsonBroken = cfg.useTypeHeaders ? 1 : 0;
  const forgedTypeAllowed = cfg.useTypeHeaders &amp;&amp; cfg.trustedPackages === '*' ? 1 : 0;
  const poisonCrashLoop = cfg.wrapErrorHandlingDeserializer ? 0 : 1;

  const pass =
    unhandledSendLoss === 0 &amp;&amp;
    phantomEvents === 0 &amp;&amp;
    !startupConflict &amp;&amp;
    activeThreads === PARTITIONS &amp;&amp;
    idleThreads === 0 &amp;&amp;
    !pollRebalanceRisk &amp;&amp;
    lostOnCrash === 0 &amp;&amp;
    stuckTailLag === 0 &amp;&amp;
    nodeJsonBroken === 0 &amp;&amp;
    forgedTypeAllowed === 0 &amp;&amp;
    poisonCrashLoop === 0;

  return {
    pass,
    summary: &#96;mất_gửi=&#36;{unhandledSendLoss} | phantom=&#36;{phantomEvents} | xung_đột_start=&#36;{startupConflict ? 'CO' : 'KHONG'} | luồng=&#36;{activeThreads}active/&#36;{idleThreads}idle | batch=&#36;{worstBatchMs}ms | mất_crash=&#36;{lostOnCrash} | lag_đuôi=&#36;{stuckTailLag} | lỗi_NodeJSON=&#36;{nodeJsonBroken} | lọt_TypeId=&#36;{forgedTypeAllowed} | crash_JSON=&#36;{poisonCrashLoop}&#96;,
  };
}

<span class="tok-comment">// Kiểm tra 2: Bài 6.2 — Xử lý lỗi, @RetryableTopic &amp; DLT trong Spring</span>
function check2SpringErrorAndDlt(cfg) {
  <span class="tok-comment">// 8 bản ghi: 6 tin sạch, 1 tin lỗi tạm thời SMTP (hỏng 2 lần đầu, lần 3 OK), 1 tin lỗi JSON/validation vĩnh viễn</span>
  <span class="tok-comment">// Ngoài ra có 1 cặp sự kiện cùng key BK-701: v1 (CREATED) gặp lỗi tạm thời, v2 (CANCELLED) đến ngay sau và thành công.</span>
  const lostRecords = cfg.useDeadLetterRecoverer ? 0 : 2;
  const wastedRetries = cfg.classifyNonRetryable ? 0 : 9;
  const recoverErrors = cfg.useDeadLetterRecoverer &amp;&amp; cfg.dltPartitionMode === 'verify-false-same-partition' ? 2 : 0;
  const rawBytesCorrupted = cfg.useDeadLetterRecoverer &amp;&amp; cfg.dltSerializer !== 'delegating-byte-first' ? 1 : 0;

  const blockedCleanRecords = cfg.retryStrategy === 'retryable-topic-non-blocking' ? 0 : 6;
  const staleOverwrite = cfg.retryStrategy === 'retryable-topic-non-blocking' &amp;&amp; !cfg.versionGuardEnabled ? 1 : 0;
  const dltLoopRisk = cfg.dltStrategy === 'ALWAYS_RETRY_ON_ERROR' ? 1 : 0;
  const autoCreateViolations = cfg.retryableAutoCreateTopics ? 1 : 0;

  <span class="tok-comment">// Replay DLT sau 5 vòng: kích thước header và số poison pill bị đẩy vòng lại</span>
  const headerBytesAfter5Rounds = cfg.stripPreviousExceptionHeaders ? 4398 : 25562;
  const reenteredPoisonPills =
    cfg.replayFilterException === 'vn.labflow.SmtpTimeoutException' &amp;&amp; cfg.maxReplayCount &gt;= 1 &amp;&amp; cfg.maxReplayCount &lt;= 3
      ? 0
      : 2;

  const pass =
    lostRecords === 0 &amp;&amp;
    wastedRetries === 0 &amp;&amp;
    recoverErrors === 0 &amp;&amp;
    rawBytesCorrupted === 0 &amp;&amp;
    blockedCleanRecords === 0 &amp;&amp;
    staleOverwrite === 0 &amp;&amp;
    dltLoopRisk === 0 &amp;&amp;
    autoCreateViolations === 0 &amp;&amp;
    headerBytesAfter5Rounds &lt;= 5000 &amp;&amp;
    reenteredPoisonPills === 0;

  return {
    pass,
    summary: &#96;mất_tin=&#36;{lostRecords} | retry_thừa=&#36;{wastedRetries} | lỗi_pDLT=&#36;{recoverErrors} | hỏng_byte=&#36;{rawBytesCorrupted} | tin_bị_chặn=&#36;{blockedCleanRecords} | ghi_đè_v1=&#36;{staleOverwrite} | dlt_loop=&#36;{dltLoopRisk} | autoCreate=&#36;{autoCreateViolations} | header_5vòng=&#36;{headerBytesAfter5Rounds}B | replay_lọt_độc=&#36;{reenteredPoisonPills}&#96;,
  };
}

<span class="tok-comment">// Kiểm tra 3: Bài 6.3 — Node.js + KafkaJS, Tắt êm &amp; TypeScript</span>
function check3NodeKafkaJsBoundary(cfg) {
  <span class="tok-comment">// A) Tương thích chia partition đa ngôn ngữ (20 bookingId dùng hàm băm giả định FNV/djb2, không đo từ KafkaJS/Java thật)</span>
  let crossLangMismatch = 0;
  for (let i = 1; i &lt;= 20; i++) {
    const key = &#96;BK-60&#36;{String(i).padStart(2, '0')}&#96;;
    const javaPart = fnvHash(key) % 6;
    const nodePart = (cfg.partitioner === 'DefaultPartitioner' ? fnvHash(key) : legacyHash(key)) % 6;
    if (javaPart !== nodePart) crossLangMismatch++;
  }

  <span class="tok-comment">// B) Gom lô producer 24 tin &amp; heartbeat trên tin chậm 35s (sessionTimeout=30s)</span>
  const batchSz = Math.max(1, Number(cfg.producerBatchSize) || 1);
  const networkRoundTrips = Math.ceil(24 / batchSz);
  const sessionEvictions = cfg.sendPeriodicHeartbeat ? 0 : 1;
  const manualOffsetControl = cfg.consumerHandler === 'eachBatch' &amp;&amp; cfg.consumerAutoCommit === false;

  <span class="tok-comment">// C) Tắt êm SIGTERM (Docker grace period = 10000ms) &amp; CRASH restart=false</span>
  const DOCKER_GRACE_MS = 10000;
  const sigkillExit137 = !cfg.handleSigtermGracefully || cfg.shutdownTimeoutMs &gt;= DOCKER_GRACE_MS ? 1 : 0;
  const duplicateAfterShutdown = cfg.handleSigtermGracefully ? 0 : 3;
  const zombiePodOnCrash = cfg.exitOnNonRestartCrash ? 0 : 1;

  <span class="tok-comment">// D) Ranh giới TypeScript: 1 Tombstone null + 1 số bị truyền dạng chuỗi "50000" + 1 payload chứa __proto__</span>
  const tombstoneCrashes = cfg.handleNullTombstone ? 0 : 1;
  const runtimeCorruptions = cfg.tsValidationMode === 'runtime-unknown-guard' ? 0 : 2;

  const pass =
    crossLangMismatch === 0 &amp;&amp;
    networkRoundTrips &lt;= 4 &amp;&amp;
    sessionEvictions === 0 &amp;&amp;
    manualOffsetControl &amp;&amp;
    sigkillExit137 === 0 &amp;&amp;
    duplicateAfterShutdown === 0 &amp;&amp;
    zombiePodOnCrash === 0 &amp;&amp;
    tombstoneCrashes === 0 &amp;&amp;
    runtimeCorruptions === 0;

  return {
    pass,
    summary: &#96;lệch_partition_JavaNode=&#36;{crossLangMismatch}/20 | roundTrip=&#36;{networkRoundTrips} | bị_đá_session=&#36;{sessionEvictions} | batchTay=&#36;{manualOffsetControl ? 'OK' : 'SAI'} | exit137=&#36;{sigkillExit137} | trùng_tắt=&#36;{duplicateAfterShutdown} | zombie=&#36;{zombiePodOnCrash} | crash_null=&#36;{tombstoneCrashes} | hỏng_kiểu_TS=&#36;{runtimeCorruptions}&#96;,
  };
}

<span class="tok-comment">// Kiểm tra 4: Bài 6.4 — Testcontainers, Bất đồng bộ, Cô lập &amp; Đột biến</span>
function check4TestcontainersAndMutation(cfg) {
  <span class="tok-comment">// 20 lần chạy thử có 4 lần CPU spike (180ms); fixed sleep 100ms sẽ flaky 4/20</span>
  const realBrokerUsed = cfg.brokerMode === 'testcontainers-kraft';
  const flakyFailures = cfg.waitStrategy === 'awaitility-poll' ? 0 : 4;
  const totalWaitMs = cfg.waitStrategy === 'awaitility-poll' ? 1320 : 2000;
  const startupRaceMisses = cfg.startupRaceGuard === 'wait-assignment-or-earliest' ? 0 : 1;
  const isolated =
    cfg.testIsolationStrategy === 'unique-topic-per-test' || cfg.testIsolationStrategy === 'test-run-id-header';
  const crossTestLeaks = isolated ? 0 : 8;
  const poisonTestCrashes = isolated ? 0 : 2;
  const mutationsCaught = realBrokerUsed &amp;&amp; cfg.runMutationChecks ? 2 : 0;

  const pass =
    realBrokerUsed &amp;&amp;
    flakyFailures === 0 &amp;&amp;
    startupRaceMisses === 0 &amp;&amp;
    crossTestLeaks === 0 &amp;&amp;
    poisonTestCrashes === 0 &amp;&amp;
    mutationsCaught === 2;

  return {
    pass,
    summary: &#96;broker=&#36;{cfg.brokerMode} | flaky=&#36;{flakyFailures}/20 (&#36;{totalWaitMs}ms) | mất_tin_đầu=&#36;{startupRaceMisses} | lọt_chéo=&#36;{crossTestLeaks} | crash_rác=&#36;{poisonTestCrashes} | bắt_đột_biến=&#36;{mutationsCaught}/2&#96;,
  };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Lab 6 (Khởi đầu): Kiểm toán Spring Boot + Node.js KafkaJS &amp; Testcontainers LabFlow (Ticket LF-601) ===&#92;n');

const results = [
  ['Kiểm tra 1 (Bài 6.1 — Spring KafkaTemplate, @KafkaListener, Concurrency, AckMode &amp; YAML)', check1SpringKafka(SPRING_KAFKA_CONFIG)],
  ['Kiểm tra 2 (Bài 6.2 — Spring DefaultErrorHandler, @RetryableTopic, Version Guard &amp; DLT)', check2SpringErrorAndDlt(SPRING_ERROR_DLT_CONFIG)],
  ['Kiểm tra 3 (Bài 6.3 — Node.js KafkaJS, DefaultPartitioner, Tắt êm SIGTERM &amp; TypeScript)', check3NodeKafkaJsBoundary(NODE_KAFKAJS_CONFIG)],
  ['Kiểm tra 4 (Bài 6.4 — Testcontainers KRaft, Bỏ sleep, Cô lập test &amp; Đột biến)', check4TestcontainersAndMutation(TESTCONTAINERS_CONFIG)],
];

let passed = 0;
for (const [label, r] of results) {
  if (r.pass) passed++;
  console.log(&#96;[&#36;{r.pass ? 'PASS' : 'FAIL'}] &#36;{label}&#96;);
  console.log(&#96;       &#36;{r.summary}&#96;);
}

const score = (passed * 2).toFixed(1);
console.log(&#96;&#92;nTỔNG KẾT LAB 6: &#36;{passed}/4 kiểm tra ĐẠT (&#36;{score}/8.0 điểm phần mã; cộng 2.0 điểm Mốc 6 = 10.0)&#96;);</code></pre>
</details>

<p>Output chạy thật khi gõ <code>node chay/kafka-6-5-lab/01-khoi-dau-lab-6.mjs</code> (đo trên máy soạn <code>macOS arm64, Node v22.23.3</code> — số đếm xác định như nhau trên máy bạn):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 6 (Khởi đầu): Kiểm toán Spring Boot + Node.js KafkaJS &amp; Testcontainers LabFlow (Ticket LF-601) ===

[FAIL] Kiểm tra 1 (Bài 6.1 — Spring KafkaTemplate, @KafkaListener, Concurrency, AckMode &amp; YAML)
       mất_gửi=1 | phantom=1 | xung_đột_start=CO | luồng=6active/6idle | batch=400000ms | mất_crash=1 | lag_đuôi=2 | lỗi_NodeJSON=1 | lọt_TypeId=1 | crash_JSON=1
[FAIL] Kiểm tra 2 (Bài 6.2 — Spring DefaultErrorHandler, @RetryableTopic, Version Guard &amp; DLT)
       mất_tin=2 | retry_thừa=9 | lỗi_pDLT=0 | hỏng_byte=0 | tin_bị_chặn=6 | ghi_đè_v1=0 | dlt_loop=1 | autoCreate=1 | header_5vòng=25562B | replay_lọt_độc=2
[FAIL] Kiểm tra 3 (Bài 6.3 — Node.js KafkaJS, DefaultPartitioner, Tắt êm SIGTERM &amp; TypeScript)
       lệch_partition_JavaNode=12/20 | roundTrip=24 | bị_đá_session=1 | batchTay=SAI | exit137=1 | trùng_tắt=3 | zombie=1 | crash_null=1 | hỏng_kiểu_TS=2
[FAIL] Kiểm tra 4 (Bài 6.4 — Testcontainers KRaft, Bỏ sleep, Cô lập test &amp; Đột biến)
       broker=mock-only | flaky=4/20 (2000ms) | mất_tin_đầu=1 | lọt_chéo=8 | crash_rác=2 | bắt_đột_biến=0/2

TỔNG KẾT LAB 6: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 6 = 10.0)</div>

<p><strong>Các chỉ số trong output FAIL nghĩa là gì (bảng tra nhanh cho người mới):</strong></p>
<table>
  <thead>
    <tr>
      <th>Kiểm tra</th>
      <th>Chỉ số trong output</th>
      <th>Ý nghĩa thực tế</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Kiểm tra 1</strong></td>
      <td><code>mất_gửi</code> / <code>phantom</code> / <code>xung_đột_start=CO</code></td>
      <td>Lỗi gửi producer không bắt callback / Sự kiện ma (Phantom Event) đã bắn ra Kafka dù DB rollback / Lỗi <code>IllegalStateException</code> lúc khởi động Spring khi bật <code>enable.auto.commit=true</code> cùng <code>MANUAL_IMMEDIATE</code>.</td>
    </tr>
    <tr>
      <td><strong>Kiểm tra 1</strong></td>
      <td><code>luồng</code> / <code>batch</code> / <code>mất_crash</code> / <code>lag_đuôi</code></td>
      <td>Số luồng chạy/rảnh (<code>6active/6idle</code> lãng phí 6 luồng trên 6 partition) / thời gian xử lý lô xấu nhất so với <code>max.poll.interval.ms</code> (300s) / tin bị mất vì ack trước khi ghi DB / kẹt lag ở đuôi lô vì không ack bản ghi trùng bỏ qua.</td>
    </tr>
    <tr>
      <td><strong>Kiểm tra 1</strong></td>
      <td><code>lỗi_NodeJSON</code> / <code>lọt_TypeId</code> / <code>crash_JSON</code></td>
      <td>Spring lỗi khi đọc JSON từ Node.js không có <code>__TypeId__</code> / lọt header <code>__TypeId__</code> giả vì mở <code>trusted.packages="*"</code> / vòng lặp crash vì JSON hỏng khi thiếu <code>ErrorHandlingDeserializer</code>.</td>
    </tr>
    <tr>
      <td><strong>Kiểm tra 2</strong></td>
      <td><code>mất_tin</code> / <code>retry_thừa</code> / <code>lỗi_pDLT</code> / <code>hỏng_byte</code></td>
      <td>Bản ghi bị recoverer mặc định nuốt mất / số lần retry vô ích trên lỗi dữ liệu hỏng / lỗi vượt chỉ số partition khi đẩy từ nguồn 6 partition sang DLT 3 partition / mảng byte JSON gốc bị làm biến dạng khi ghi vào DLT bằng serializer thường.</td>
    </tr>
    <tr>
      <td><strong>Kiểm tra 2</strong></td>
      <td><code>tin_bị_chặn</code> / <code>ghi_đè_v1</code> / <code>dlt_loop</code> / <code>autoCreate</code> / <code>header_5vòng</code> / <code>replay_lọt_độc</code></td>
      <td>Tin sạch bị kẹt sau blocking retry / bản retry <code>v1</code> cũ ghi đè <code>v2</code> mới hơn / vòng lặp retry vô hạn ở DLT / lỗi để tự tạo topic lúc chạy / dung lượng header sau 5 vòng replay / poison pill lọt lại do replay không lọc.</td>
    </tr>
    <tr>
      <td><strong>Kiểm tra 3</strong></td>
      <td><code>lệch_partition_JavaNode</code> / <code>roundTrip</code> / <code>bị_đá_session</code> / <code>batchTay=SAI</code></td>
      <td>Số khoá rơi lệch partition theo hai hàm băm giả định FNV/djb2 trong mô phỏng (minh hoạ, không đo từ KafkaJS/Java thật) / số lượt gửi mạng cho 24 tin / số lần bị đá khỏi consumer group ở tác vụ 35s / chưa dùng <code>eachBatch</code> + <code>autoCommit: false</code> để tự kiểm soát offset.</td>
    </tr>
    <tr>
      <td><strong>Kiểm tra 3</strong></td>
      <td><code>exit137</code> / <code>trùng_tắt</code> / <code>zombie</code> / <code>crash_null</code> / <code>hỏng_kiểu_TS</code></td>
      <td>Bị Docker giết bằng <code>SIGKILL</code> khi deploy / bản ghi bị xử lý trùng sau khi tắt đột ngột / pod xác sống sau <code>CRASH</code> không tự khởi động lại / lỗi sập khi gặp Tombstone <code>null</code> / lỗi hỏng kiểu hoặc <code>__proto__</code> bị phép ép <code>as</code> bỏ lọt.</td>
    </tr>
    <tr>
      <td><strong>Kiểm tra 4</strong></td>
      <td><code>flaky</code> / <code>mất_tin_đầu</code> / <code>lọt_chéo</code> / <code>crash_rác</code> / <code>bắt_đột_biến</code></td>
      <td>Số lượt test đỏ ngẫu nhiên vì <code>sleep()</code> cố định / rơi sự kiện đầu do cuộc đua <code>latest</code> / bản ghi lọt chéo giữa các test dùng chung topic / test sập vì rác poison pill từ test trước / số lỗi tiêm vào mà kiểm thử đột biến bắt được.</td>
    </tr>
  </tbody>
</table>

<p>Hãy để ý hiệu ứng gỡ lỗi kiểu "bóc từng lớp vỏ hành" rất thật ngay trong Kiểm tra 2 ở trên: ban đầu bạn thấy <code>lỗi_pDLT=0</code>, <code>hỏng_byte=0</code> và <code>ghi_đè_v1=0</code> trông có vẻ yên ổn — chỉ vì cả DLT lẫn thử lại không chặn đều đang <em>tắt</em>! Ngay giây bạn bật <code>useDeadLetterRecoverer: true</code> mà quên sửa <code>dltPartitionMode</code> và <code>dltSerializer</code>, hai lỗi ẩn lập tức trồi lên (<code>lỗi_pDLT=2 | hỏng_byte=1</code>); và ngay khi chuyển sang <code>retryable-topic-non-blocking</code> mà chưa bật <code>versionGuardEnabled: true</code>, lỗi ghi đè ngược liền lộ diện (<code>ghi_đè_v1=1</code>). Lưu ý rằng <code>01-khoi-dau-lab-6.mjs</code> gộp các quy tắc của <em>cả hai</em> đường xử lý lỗi Spring Kafka vào một đối tượng cấu hình — còn trong Spring Kafka thật, resolver <code>partition = -1</code> gắn vào <code>DefaultErrorHandler</code> <strong>không</strong> áp cho <code>@RetryableTopic</code> (vốn tự dựng recoverer riêng mặc định dùng <code>cr.partition()</code>, xem lưu ý ở phần tự kiểm bên dưới).</p>

<h3>3. Gợi ý theo 3 bậc (Tự làm trước, kẹt mới mở từng bậc)</h3>
<p>Hãy sửa trên một bản sao của tệp khởi đầu và tự làm các khối TODO trước. Kẹt ở đâu thì mở từng nấc một, đừng mở cả ba cùng lúc.</p>

<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li><strong>TODO 1:</strong> <code>LoggingProducerListener</code> mặc định của Spring có ghi log lỗi gửi, nhưng mã nghiệp vụ vẫn mù tịt nếu bạn bỏ lơ <code>CompletableFuture</code>. Gửi Kafka trong <code>@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)</code> (<code>sendAfterCommit</code>) chặn được sự kiện ma (Phantom Event) khi DB rollback — nhưng lưu ý nếu pod sập giữa lúc DB commit và lúc gọi <code>send()</code> thì sự kiện vẫn có thể mất; mẫu Transactional Outbox ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a> mới vá hẳn lỗ hổng này. Bật <code>enable.auto.commit=true</code> cùng <code>MANUAL_IMMEDIATE</code> sẽ làm Spring Kafka ném <code>IllegalStateException</code> ngay lúc khởi động. Với 6 partition và 2 pod, <code>concurrency=6</code> sinh 12 luồng — dư 6 luồng ngồi không. Ở tốc độ 800 ms/bản ghi, <code>max.poll.records=500</code> mất 400 giây, vượt mặc định <code>max.poll.interval.ms=300.000 ms</code> (5 phút) của Kafka 4.x và gây rebalance liên hồi. Cuối cùng, producer Node.js không gửi header <code>__TypeId__</code> của Java nên Spring consumer phải tắt đọc type header và khoá chặt <code>trusted.packages</code>.</li>
  <li><strong>TODO 2:</strong> <code>DefaultErrorHandler</code> mặc định chạy <code>FixedBackOff(0L, 9L)</code> rồi chỉ log và bỏ qua — mất sạch bản ghi lỗi! Trên đường <code>DefaultErrorHandler</code>, khi đẩy từ topic 6 partition sang DLT 3 partition, tắt xác minh partition (<code>setVerifyPartition(false)</code>) sẽ gây lỗi vượt chỉ số partition 3..5; resolver tự viết trả <code>-1</code> giải quyết gọn. Với mảng byte JSON hỏng do <code>ErrorHandlingDeserializer</code> bắt lại, <code>JsonSerializer</code> thường sẽ làm biến dạng <code>byte[]</code> — hãy đặt <code>byte[].class</code> trước <code>Object.class</code> trong <code>DelegatingByTypeSerializer</code>. Trên đường <code>@RetryableTopic</code> riêng biệt, bản ghi thử lại đến muộn cần Version Guard, và Spring Kafka tự dựng một <code>DeadLetterPublishingRecoverer</code> riêng qua <code>DeadLetterPublishingRecovererFactory</code> (mặc định dùng <code>cr.partition()</code>, <em>không</em> dùng lại resolver của <code>DefaultErrorHandler</code>) — nên trên production hãy tạo sẵn cả <code>-retry-*</code> lẫn <code>-dlt</code> với &ge; 6 partition, hoặc tuỳ biến recoverer factory của retry-topic (ví dụ qua <code>RetryTopicConfigurationSupport.configureDeadLetterPublishingContainerFactory</code> — kiểm tra trong tài liệu phiên bản Spring Kafka đang dùng). Với replay DLT, Spring Kafka hiện đại mặc định đã bóc header exception cũ (hãy kiểm lại mặc định trong tài liệu phiên bản bạn dùng), nên hiện tượng phình header xảy ra ở bản cũ hoặc khi ai đó đặt <code>setStripPreviousExceptionHeaders(false)</code> — luôn giữ bật cắt header cũ và lọc theo <code>kafka_dlt-exception-fqcn</code> kèm trần replay.</li>
  <li><strong>TODO 3:</strong> Về mặt định tính, <code>LegacyPartitioner</code> cũ của KafkaJS dùng thuật toán băm khác <code>murmur2</code> của Java, khiến Node và Spring cùng phát một <code>bookingId</code> lại rơi vào hai partition khác nhau! Lưu ý rằng mô phỏng dùng hai <strong>hàm băm giả định</strong> (FNV vs djb2) chỉ để minh hoạ độ lệch — con số <code>12/20</code> do hàm giả định sinh ra, không phải số đo từ KafkaJS hay Java thật. Trên một event loop đơn của Node, tác vụ 35s vượt quá <code>sessionTimeout=30s</code> nếu bạn không gọi <code>heartbeat()</code> định kỳ trong <code>eachBatch</code>. Lúc deploy, Docker gửi <code>SIGTERM</code> rồi giết bằng <code>SIGKILL</code> (<code>exit 137</code>) sau 10s — bộ hẹn giờ cưỡng bức (<code>.unref()</code>) phải ngắn hơn 10s (vd 8s) sau khi dừng vòng lặp, commit offset, gọi <code>consumer.disconnect()</code>, xả producer rồi mới đóng DB. Tuyệt đối không tin <code>as BookingEvent</code> hay <code>msg.value!</code> trên byte từ mạng.</li>
  <li><strong>TODO 4:</strong> Mock không bao giờ bắt được lỗi quên key, sai serializer hay vỡ partition DLT. <code>Thread.sleep(100ms)</code> chập chờn ngay khi CPU CI vọt lên 180 ms. Với mặc định <code>auto.offset.reset=latest</code> của Kafka 4.x, bắn tin trước khi consumer kịp vào nhóm sẽ làm mất tin đầu tiên. Vì nhật ký Kafka là chỉ-ghi-nối, <code>@Transactional</code> của Spring không thể rollback bản ghi Kafka — mỗi test phải có topic/nhóm riêng hoặc lọc theo header <code>x-test-run-id</code>.</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — khoá cấu hình cần dùng và bài cần ôn</strong></summary>
<p>Kiểm tra 1 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>, Kiểm tra 2 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>, Kiểm tra 3 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>, Kiểm tra 4 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>. Các trường ứng với cấu hình thật như sau:</p>
<table>
  <thead>
    <tr>
      <th>Trường mô phỏng Lab 6</th>
      <th>Cấu hình thật Spring Kafka / KafkaJS / Testcontainers</th>
      <th>Mặc định &amp; Quy tắc production</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><code>enableAutoCommit</code> &amp; <code>ackMode</code></td><td><code>spring.kafka.consumer.enable-auto-commit</code> + <code>listener.ack-mode</code></td><td>Client Kafka mặc định <code>true</code>; Spring container ép <code>false</code>. Khai báo tường minh <code>false</code> khi dùng <code>MANUAL_IMMEDIATE</code>.</td></tr>
    <tr><td><code>useTypeHeaders</code> &amp; <code>trustedPackages</code></td><td><code>spring.json.use.type.headers</code> + <code>spring.json.trusted.packages</code></td><td>Đặt <code>false</code> + <code>value.default.type</code> cho JSON đa ngôn ngữ; siết <code>trusted.packages</code> về package DTO (cấm <code>"*"</code>).</td></tr>
    <tr><td><code>dltPartitionMode</code> &amp; <code>dltSerializer</code></td><td>Resolver của <code>DeadLetterPublishingRecoverer</code> trên <code>DefaultErrorHandler</code> + <code>DelegatingByTypeSerializer</code></td><td>Áp cho listener chuẩn dùng <code>DefaultErrorHandler</code>: trả <code>new TopicPartition(rec.topic() + "-dlt", -1)</code> cho DLT 3P nhỏ hơn; xếp <code>byte[].class</code> trước <code>Object.class</code>.</td></tr>
    <tr><td><code>retryStrategy</code> &amp; <code>dltStrategy</code></td><td><code>@RetryableTopic(dltStrategy = FAIL_ON_ERROR, autoCreateTopics = "false")</code></td><td>Mặc định <code>dltStrategy</code> là <code>ALWAYS_RETRY_ON_ERROR</code>; đổi sang <code>FAIL_ON_ERROR</code>, thêm Version Guard và tạo sẵn cả <code>-retry-*</code> lẫn <code>-dlt</code> với &ge; 6P (hoặc tuỳ biến recoverer factory của retry-topic — kiểm tra tài liệu bản đang dùng).</td></tr>
    <tr><td><code>partitioner</code> &amp; <code>producerBatchSize</code></td><td><code>kafka.producer(&#123; createPartitioner: Partitioners.DefaultPartitioner &#125;)</code> + mảng <code>messages</code></td><td><code>DefaultPartitioner</code> khớp <code>murmur2</code> của Java; gom mảng bản ghi vào <code>send()</code> / <code>sendBatch()</code>.</td></tr>
    <tr><td><code>consumerHandler</code> &amp; <code>handleSigtermGracefully</code></td><td><code>eachBatch(&#123; heartbeat, isRunning, isStale, resolveOffset &#125;)</code> + <code>consumer.disconnect()</code></td><td>Kiểm <code>if (!isRunning() || isStale()) break</code>, commit offset đã xử lý, gửi <code>LeaveGroup</code> rồi mới đóng DB.</td></tr>
    <tr><td><code>brokerMode</code> &amp; <code>waitStrategy</code></td><td><code>new KafkaContainer("apache/kafka-native:4.4.0")</code> + Awaitility / <code>waitUntil()</code></td><td>Broker KRaft thật trong Docker; hỏi kiểm điều kiện mỗi 50–100 ms trong hạn giờ thay vì <code>sleep()</code>.</td></tr>
  </tbody>
</table>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Khung dưới đây đúng hình dạng nhưng chưa có quyết định nào. Thay từng <code>undefined</code> bằng giá trị của bạn và giải thích được mỗi giá trị trong một câu. Để nguyên thì các kiểm tra không đạt.</p>
<pre><code class="language-javascript">const SPRING_KAFKA_CONFIG = {
  handleSendFuture: undefined, <span class="tok-comment">// TODO: mã của bạn có biết một lần gửi bị lỗi không?</span>
  sendAfterCommit: undefined, <span class="tok-comment">// TODO: gửi xong mà database rollback thì sao?</span>
  enableAutoCommit: undefined, <span class="tok-comment">// TODO: bộ hẹn giờ và MANUAL_IMMEDIATE có cùng commit được không?</span>
  ackMode: 'MANUAL_IMMEDIATE',          <span class="tok-comment">// Keep 'MANUAL_IMMEDIATE' to commit after DB save</span>
  ackOrder: undefined, <span class="tok-comment">// TODO: 'before-db-write' | 'after-db-write'</span>
  ackSkippedRecords: undefined, <span class="tok-comment">// TODO: bản trùng được bỏ qua. Offset của nó đã xong chưa?</span>
  pods: 2,                              <span class="tok-comment">// LabFlow runs 2 pods on labflow.bookings (6 partitions)</span>
  listenerConcurrency: undefined, <span class="tok-comment">// TODO: số pod x concurrency so với 6 partition</span>
  maxPollRecords: undefined, <span class="tok-comment">// TODO: số bản ghi x 800 ms phải dưới 300000 ms</span>
  useTypeHeaders: undefined, <span class="tok-comment">// TODO: Node.js có gửi tên lớp Java không?</span>
  trustedPackages: undefined, <span class="tok-comment">// TODO: gói nào được phép biến thành đối tượng Java?</span>
  wrapErrorHandlingDeserializer: undefined, <span class="tok-comment">// TODO: JSON hỏng gây lỗi trước khi listener chạy. Ai bắt lỗi đó?</span>
};
const SPRING_ERROR_DLT_CONFIG = {
  useDeadLetterRecoverer: undefined, <span class="tok-comment">// TODO: bộ xử lý lỗi mặc định làm gì với bản ghi hỏng?</span>
  classifyNonRetryable: undefined, <span class="tok-comment">// TODO: thử lại có sửa được dữ liệu sai không?</span>
  dltPartitionMode: undefined, <span class="tok-comment">// TODO: nguồn 6 partition, DLT 3 partition: 'verify-false-same-partition' | 'resolver-minus-one'</span>
  dltSerializer: undefined, <span class="tok-comment">// TODO: byte hỏng phải tới nơi nguyên vẹn: 'plain-json' | 'delegating-byte-first'</span>
  retryStrategy: undefined, <span class="tok-comment">// TODO: tin sạch có phải chờ sau tin lỗi không? 'blocking-retry' | 'retryable-topic-non-blocking'</span>
  retryableAutoCreateTopics: undefined, <span class="tok-comment">// TODO: trên production ai tạo topic?</span>
  dltStrategy: undefined, <span class="tok-comment">// TODO: chính hàm xử lý DLT bị lỗi: 'ALWAYS_RETRY_ON_ERROR' | 'FAIL_ON_ERROR'</span>
  versionGuardEnabled: undefined, <span class="tok-comment">// TODO: phiên bản 1 quay lại sau phiên bản 2</span>
  stripPreviousExceptionHeaders: undefined, <span class="tok-comment">// TODO: stack trace cũ có chồng thêm sau mỗi lần replay không?</span>
  replayFilterException: undefined, <span class="tok-comment">// TODO: lỗi nào đáng replay? 'ALL' | 'vn.labflow.SmtpTimeoutException'</span>
  maxReplayCount: undefined, <span class="tok-comment">// TODO: từ 1 tới 3</span>
};
const NODE_KAFKAJS_CONFIG = {
  partitioner: undefined, <span class="tok-comment">// TODO: Java và Node.js phải chọn cùng partition: 'LegacyPartitioner' | 'DefaultPartitioner'</span>
  producerBatchSize: undefined, <span class="tok-comment">// TODO: 24 sự kiện trong tối đa 4 lượt mạng</span>
  consumerHandler: undefined, <span class="tok-comment">// TODO: 'eachMessage' | 'eachBatch'</span>
  consumerAutoCommit: undefined, <span class="tok-comment">// TODO: ai quyết định một tin đã xong?</span>
  sendPeriodicHeartbeat: undefined, <span class="tok-comment">// TODO: một tin mất 35 giây, phiên chỉ sống 30 giây</span>
  handleSigtermGracefully: undefined, <span class="tok-comment">// TODO: trước khi pod dừng phải làm những gì?</span>
  shutdownTimeoutMs: undefined, <span class="tok-comment">// TODO: Docker giết tiến trình sau 10000 ms</span>
  exitOnNonRestartCrash: undefined, <span class="tok-comment">// TODO: pod có consumer đã chết còn ích gì không?</span>
  tsValidationMode: undefined, <span class="tok-comment">// TODO: 'as' có kiểm gì lúc chạy không? 'unsafe-cast-as' | 'runtime-unknown-guard'</span>
  handleNullTombstone: undefined, <span class="tok-comment">// TODO: value của một tombstone là gì?</span>
};
const TESTCONTAINERS_CONFIG = {
  brokerMode: undefined, <span class="tok-comment">// TODO: 'mock-only' | 'testcontainers-kraft'</span>
  waitStrategy: undefined, <span class="tok-comment">// TODO: máy CI chạy chậm thì sao? 'fixed-sleep-100ms' | 'awaitility-poll'</span>
  startupRaceGuard: undefined, <span class="tok-comment">// TODO: sự kiện đầu có thể gửi quá sớm: 'none-latest' | 'wait-assignment-or-earliest'</span>
  testIsolationStrategy: undefined, <span class="tok-comment">// TODO: rollback không xoá được bản ghi Kafka: 'shared-topic-no-filter' | 'unique-topic-per-test' | 'test-run-id-header'</span>
  runMutationChecks: undefined, <span class="tok-comment">// TODO: làm sao biết bộ test có thể thất bại?</span>
};</code></pre>
</details>

<h3>4. Rubric chấm điểm Lab 6 (Tổng 10,0 điểm)</h3>
<table>
  <thead>
    <tr>
      <th>Tiêu chí &amp; Bài nguồn</th>
      <th>Tối đa</th>
      <th>Đạt điểm tối đa</th>
      <th>Điểm một phần / 0 điểm</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Spring Kafka Producer, Listener &amp; YAML</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">6.1</a>)</td>
      <td>2,0</td>
      <td><code>[PASS]</code> Kiểm tra 1: <code>0</code> mất gửi, <code>0</code> phantom, không xung đột start, <code>6active/0idle</code>, batch &lt; 300s, <code>0</code> mất crash &amp; lag đuôi, <code>0</code> lỗi JSON Node/<code>__TypeId__</code>/crash.</td>
      <td>1,0 nếu concurrency &amp; AckMode đúng nhưng còn <code>use.type.headers=true</code> hay <code>trusted.packages="*"</code>; 0 nếu còn xung đột start hoặc ack trước DB.</td>
    </tr>
    <tr>
      <td><strong>2. Xử lý lỗi Spring, <code>@RetryableTopic</code> &amp; DLT</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">6.2</a>)</td>
      <td>2,0</td>
      <td><code>[PASS]</code> Kiểm tra 2: <code>0</code> mất tin, <code>0</code> retry thừa, <code>0</code> lỗi pDLT/byte, <code>0</code> tin sạch bị chặn, <code>0</code> ghi đè <code>v1</code>, <code>0</code> vòng lặp DLT/autoCreate, header &le; 5 KB, <code>0</code> poison pill lọt lại.</td>
      <td>1,0 nếu DLT &amp; retry không chặn đạt nhưng thiếu Version Guard hay cắt header cũ; 0 nếu để recoverer mặc định nuốt tin.</td>
    </tr>
    <tr>
      <td><strong>3. Node.js KafkaJS, Tắt êm &amp; TypeScript</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">6.3</a>)</td>
      <td>2,0</td>
      <td><code>[PASS]</code> Kiểm tra 3: <code>0/20</code> lệch partition theo hàm băm giả định trong mô phỏng (định tính <code>DefaultPartitioner</code> khớp <code>murmur2</code> Java), &le; <code>4</code> lượt mạng, <code>0</code> bị đá session, <code>eachBatch</code> tay, <code>0</code> <code>exit 137</code>/trùng/zombie, <code>0</code> sập null &amp; hỏng kiểu TS.</td>
      <td>1,0 nếu producer/consumer đúng nhưng timeout <code>SIGTERM</code> &ge; 10s hoặc còn ép kiểu <code>as</code>; 0 nếu giữ <code>LegacyPartitioner</code> và thiếu heartbeat.</td>
    </tr>
    <tr>
      <td><strong>4. Testcontainers KRaft, Đợi bất đồng bộ &amp; Cô lập</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">6.4</a>)</td>
      <td>2,0</td>
      <td><code>[PASS]</code> Kiểm tra 4: container KRaft thật, <code>0/20</code> flaky, <code>0</code> mất tin đầu, <code>0</code> lọt chéo &amp; sập rác, bắt đủ <code>2/2</code> đột biến.</td>
      <td>1,0 nếu dùng Testcontainers + Awaitility nhưng còn chung topic lọt chéo hoặc bỏ qua đột biến; 0 nếu giữ <code>mock-only</code> + <code>sleep()</code>.</td>
    </tr>
    <tr>
      <td><strong>5. Mốc dự án 6</strong> (Dự án xuyên suốt)</td>
      <td>2,0</td>
      <td>Một dịch vụ Spring Boot + một dịch vụ Node.js nối cùng topic, bộ kiểm định đạt <code>6/6</code> chuẩn + chặn <code>MODE=unsafe</code> &amp; đột biến, test Testcontainers + bằng chứng gắn tag <code>milestone-6</code>.</td>
      <td>1,0 nếu mới nối một ngôn ngữ hoặc test Testcontainers thiếu kiểm DLT/cô lập; 0 nếu chưa áp vào đề tài đã đăng ký.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Mốc dự án 6 — Nối một dịch vụ Spring Boot và một dịch vụ Node.js qua Kafka + Testcontainers</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bài 0.8</a>, chúng ta đã đặt lịch <strong>Mốc dự án 6</strong> ngay tại đây: <em>nối một dịch vụ Spring Boot và một dịch vụ Node.js nói chuyện qua cùng topic Kafka + viết test với Testcontainers</em> — xây tiếp trực tiếp trên kho mã <code>milestone-5</code> của <a href="/courses/kafka/learn?lessonSlug=kafka-5-5-lab">Lab 5.5</a> và chuẩn bị đúng hai dịch vụ sẽ chuyển sang mẫu Outbox + CDC Debezium ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Chương 7</a>.</p>

<p><strong>Mốc dự án 6 nghĩa là gì với từng đề tài gợi ý (đăng ký ở Bài 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Đề tài dự án cuối khoá (Bài 0.8)</th>
      <th>Dịch vụ Node.js + TypeScript (KafkaJS)</th>
      <th>Dịch vụ Spring Boot (Spring Kafka) &amp; Bộ test Testcontainers</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. LabFlow hướng sự kiện (mặc định)</strong></td>
      <td>Booking API Producer + <code>labflow-iot-worker-group</code> (khoá cửa phòng lab) trên <code>labflow.bookings</code> (6P) với <code>DefaultPartitioner</code>, <code>eachBatch</code>, <code>SIGTERM</code> &amp; TS guard</td>
      <td><code>NotificationKafkaConsumer</code> (<code>labflow-notification-group</code>, <code>concurrency=3</code>, <code>use.type.headers=false</code>, <code>@RetryableTopic</code> + Version Guard + <code>labflow.bookings-dlt</code> &ge; 6P, hoặc 3P trên đường <code>DefaultErrorHandler</code> dùng <code>partition=-1</code>) + test <code>KafkaContainer</code> &amp; <code>@testcontainers/kafka</code></td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (Thương mại điện tử)</strong></td>
      <td>Checkout API Producer + Worker tìm kiếm/thống kê trên <code>shop.order.events</code> (12P)</td>
      <td>Dịch vụ Kho &amp; Hoá đơn Spring Boot dùng <code>@RetryableTopic</code> + Version Guard + <code>shop.order.events-dlt</code> + test Testcontainers chống trùng &amp; DLT</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Đặt xe mini)</strong></td>
      <td>Cổng tài xế (Node.js WebSocket + KafkaJS) phát <code>ride.trip.events</code></td>
      <td>Dịch vụ Tính cước &amp; Biên lai Spring Boot đọc <code>ride.trip.events</code> bằng <code>MANUAL_IMMEDIATE</code> + DLT + test Testcontainers giữ thứ tự</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Ví &amp; đối soát)</strong></td>
      <td>Dịch vụ gửi thông báo &amp; Webhook (Node.js KafkaJS + tắt êm)</td>
      <td>Dịch vụ Sổ cái lõi Spring Boot siết <code>trusted.packages</code>, <code>DefaultErrorHandler</code> + <code>DeadLetterPublishingRecoverer</code> + test Testcontainers</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Mở rộng <code>cuongthai.com</code>)</strong></td>
      <td>Express/Next.js Feed Producer phát <code>campus.post.events</code> (không <code>__TypeId__</code>)</td>
      <td>Dịch vụ Kiểm duyệt &amp; Tổng hợp bản tin Spring Boot dùng <code>@RetryableTopic</code> + <code>campus.post.events-dlt</code> + test Testcontainers bất đồng bộ</td>
    </tr>
    <tr>
      <td><strong>6. Đề tài tự chọn</strong></td>
      <td>Một producer/consumer Node.js/TypeScript KafkaJS có <code>DefaultPartitioner</code>, kiểm kiểu lúc chạy &amp; tắt êm <code>SIGTERM</code></td>
      <td>Một dịch vụ Spring Boot Kafka đọc chung topic với <code>use.type.headers=false</code>, DLT + Version Guard, và tối thiểu 1 bộ test Testcontainers</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Hợp đồng dây mạng &amp; Compose</span><span class="lz-v"><code>docker-compose.yml</code> chạy <code>apache/kafka:4.4.0</code> (KRaft) + tạo sẵn <code>labflow.bookings</code> (6P), <code>labflow.bookings-retry-*</code> (6P) và <code>labflow.bookings-dlt</code> (6P cho <code>@RetryableTopic</code>; chỉ để 3P khi dùng đường <code>DefaultErrorHandler</code> với <code>partition=-1</code> hoặc đã tuỳ biến recoverer factory của retry-topic) + hợp đồng JSON UTF-8 sạch (không gắn header <code>__TypeId__</code> của Java).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Cặp dịch vụ đa ngôn ngữ</span><span class="lz-v"><code>services/booking-node/</code> (TypeScript + KafkaJS producer &amp; IoT worker có <code>eachBatch</code>, <code>heartbeat()</code>, kiểm kiểu runtime, tắt êm <code>SIGTERM</code>) + <code>services/notification-spring/</code> (Spring Boot <code>@RetryableTopic</code>, Version Guard, <code>DelegatingByTypeSerializer</code>, <code>@DltHandler</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Testcontainers &amp; Cửa gác CI</span><span class="lz-v">Test Java <code>KafkaContainer</code> (<code>apache/kafka-native:4.4.0</code>) + Awaitility VÀ test Node <code>@testcontainers/kafka</code> + <code>waitUntil()</code> kiểm luồng đẹp, thứ tự theo key, chống trùng và poison pill &rarr; DLT — kèm bộ kiểm hợp đồng <code>tests/polyglot-suite.ts</code> của bạn.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Bằng chứng &amp; Tag Git</span><span class="lz-v"><code>docs/milestone-6-polyglot-services.md</code> (kiến trúc, bảng xử lý lỗi, trình tự tắt êm) + <code>docs/milestone-6-proof.txt</code> (Lab 6 <code>4/4 PASS</code>, Mốc 6 <code>6/6 PASS</code>, output unsafe + đột biến và log chạy Testcontainers trên máy), gắn tag <code>milestone-6</code>.</span></div>
</div>

<p><strong>Yêu cầu cho <code>tests/polyglot-suite.ts</code>.</strong> Bộ này đóng vai một producer Node.js, một consumer Spring và một worker Node.js trên cùng một topic. Đây là hợp đồng của bạn: CI chạy nó trước mỗi lần merge.</p>
<ul>
  <li>Sáu bản ghi đi vào: phiên bản 1, bản trùng của nó, phiên bản 2, JSON hỏng, bản ghi có <code>__proto__</code> và một tombstone.</li>
  <li><code>MODE=safe</code> in <code>6/6</code>. <code>BK-601</code> kết thúc ở <code>BOOKING_CANCELLED(v2)</code> và DLT có hai bản ghi.</li>
  <li>Nhận SIGTERM thì worker rời nhóm, lần chạy sau đi tiếp từ offset đã commit.</li>
  <li><code>MODE=unsafe</code> in <code>0/6</code>. Mỗi đột biến trong bốn đột biến làm ít nhất một kiểm tra thất bại.</li>
</ul>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Chỉ lần theo <code>BK-601</code>. Phiên bản 1, bản trùng và phiên bản 2 tới database theo thứ tự nào khi phiên bản 1 phải chờ thử lại?</li>
  <li>Với mỗi bản ghi, hỏi hai câu: làm gì với nó, và offset của nó đã xong chưa?</li>
  <li>Tưởng tượng pod dừng sau bản ghi thứ ba. Phải lưu sẵn điều gì để lần sau đọc đúng bản ghi thứ tư?</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — API cần dùng và bài cần ôn</strong></summary>
<p>Dùng <code>Set</code> cho eventId, <code>Map</code> cho phiên bản mới nhất, <code>broker.commit(group, topic, partition, offset + 1)</code>, <code>Object.prototype.hasOwnProperty.call</code> và <code>Number.isFinite</code>. Ôn <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a> về JSON không có header kiểu, <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a> về retry và DLT, <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a> về tắt êm và kiểm dữ liệu lúc chạy, <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a> về cô lập test.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Broker mini, sáu bản ghi và phần báo cáo đã có sẵn. Bộ kiểm dừng ở lỗi <code>TODO</code> cho tới khi bạn viết xong mười chỗ. Cần Node 22.18 trở lên; bản cũ hơn thêm cờ <code>--experimental-strip-types</code>.</p>
<pre><code class="language-typescript"><span class="tok-comment">// tests/polyglot-suite.ts — khung. Đây là mô phỏng, không phải broker thật.</span>
type EventType = 'BOOKING_CREATED' | 'BOOKING_CANCELLED';

interface BookingEvent {
  eventId: string;
  bookingId: string;
  roomCode: string;
  studentRef: string;
  eventType: EventType;
  version: number;
  feeVnd: number;
}

interface KafkaRecord {
  topic: string;
  partition: number;
  offset: number;
  key: string | null;
  value: Buffer | null;
  headers: Record&lt;string, Buffer&gt;;
}

type ParseResult&lt;T&gt; =
  | { kind: 'ok'; data: T }
  | { kind: 'tombstone' }
  | { kind: 'invalid'; errorClass: string; reason: string };

const SAFE = (process.env.MODE ?? 'safe') !== 'unsafe';
const MUTATION = process.env.MUTATION ?? 'none';

const runtimeCfg = {
  nodeUsesDefaultPartitioner: SAFE &amp;&amp; MUTATION !== 'M1_LEGACY_PARTITIONER',
  springUseTypeHeaders: !SAFE || MUTATION === 'M2_TYPE_HEADER_ON',
  springVersionGuard: SAFE &amp;&amp; MUTATION !== 'M3_DROP_VERSION_GUARD',
  springDltPartitionMinusOne: SAFE,
  nodeGracefulSigterm: SAFE &amp;&amp; MUTATION !== 'M4_SKIP_SIGTERM',
  nodeRuntimeSchemaGuard: SAFE,
  uniqueTopicIsolation: SAFE,
};

<span class="tok-comment">// Lưu ý: parityHash (FNV-1a) và legacyNodeHash (djb2) là hai hàm băm GIẢ ĐỊNH chỉ để minh hoạ việc lệch partition</span>
<span class="tok-comment">// khi dùng LegacyPartitioner, KHÔNG phải murmur2 Java hay KafkaJS thật (tỷ lệ 5/6 chỉ là kết quả mô phỏng).</span>
function parityHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i &lt; str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h &gt;&gt;&gt; 0;
}

function legacyNodeHash(str: string): number {
  let h = 5381;
  for (let i = 0; i &lt; str.length; i++) {
    h = (Math.imul(h, 33) ^ str.charCodeAt(i)) &gt;&gt;&gt; 0;
  }
  return h &gt;&gt;&gt; 0;
}

class MiniPolyglotBroker {
  private logs = new Map&lt;string, KafkaRecord[][]&gt;();
  private committed = new Map&lt;string, number&gt;();

  createTopic(name: string, partitions: number): void {
    this.logs.set(name, Array.from({ length: partitions }, () =&gt; []));
  }

  partitionCount(topic: string): number {
    return this.logs.get(topic)?.length ?? 0;
  }

  produce(
    topic: string,
    key: string | null,
    value: Buffer | null,
    headers: Record&lt;string, Buffer&gt;,
    partitionOverride: number,
    hashFn: (s: string) =&gt; number
  ): KafkaRecord {
    const parts = this.logs.get(topic);
    if (!parts) throw new Error(&#96;UNKNOWN_TOPIC: &#36;{topic}&#96;);
    const p =
      partitionOverride &gt;= 0
        ? partitionOverride
        : key
          ? hashFn(key) % parts.length
          : 0;
    if (p &gt;= parts.length) {
      throw new Error(&#96;INVALID_PARTITION: topic=&#36;{topic} chỉ có &#36;{parts.length} partition, yêu cầu p=&#36;{p}&#96;);
    }
    const rec: KafkaRecord = {
      topic,
      partition: p,
      offset: parts[p].length,
      key,
      value,
      headers,
    };
    parts[p].push(rec);
    return rec;
  }

  readAll(topic: string): KafkaRecord[] {
    const parts = this.logs.get(topic) ?? [];
    return parts.flat();
  }

  commit(group: string, topic: string, partition: number, nextOffset: number): void {
    this.committed.set(&#96;&#36;{group}:&#36;{topic}:&#36;{partition}&#96;, nextOffset);
  }

  getCommitted(group: string, topic: string, partition: number): number {
    return this.committed.get(&#96;&#36;{group}:&#36;{topic}:&#36;{partition}&#96;) ?? 0;
  }
}

function validateBookingPayload(buf: Buffer | null): ParseResult&lt;BookingEvent&gt; {
  <span class="tok-comment">// TODO 1: null là tombstone, không phải lỗi</span>
  <span class="tok-comment">// TODO 2: parse thành unknown; từ chối JSON hỏng, mảng, __proto__ và constructor</span>
  <span class="tok-comment">// TODO 3: kiểm kiểu của từng trường, rồi dựng một object sạch</span>
  throw new Error('TODO 1-3: validateBookingPayload');
}

const broker = new MiniPolyglotBroker();
const testRunId = 'run-601';
const mainTopic = runtimeCfg.uniqueTopicIsolation ? &#96;labflow.bookings.&#36;{testRunId}&#96; : 'labflow.bookings';
const dltTopic = &#96;&#36;{mainTopic}-dlt&#96;;
<span class="tok-comment">// Lưu ý: Mốc 6 mô phỏng cả chốt Version Guard (đường @RetryableTopic) lẫn resolver partition=-1 sang DLT 3P (đường DefaultErrorHandler;</span>
<span class="tok-comment">// trên @RetryableTopic thật, Spring dựng DeadLetterPublishingRecoverer riêng mặc định dùng cr.partition(), nên hãy tạo sẵn -dlt &gt;= 6P</span>
<span class="tok-comment">// hoặc tuỳ biến DeadLetterPublishingRecovererFactory — kiểm tra trong tài liệu phiên bản Spring Kafka đang dùng).</span>
broker.createTopic(mainTopic, 6);
broker.createTopic(dltTopic, 3);

<span class="tok-comment">// Dữ liệu tồn dư từ test trước nếu dùng chung topic không cô lập</span>
if (!runtimeCfg.uniqueTopicIsolation) {
  broker.produce(
    mainTopic,
    'BK-OLD-999',
    Buffer.from(
      JSON.stringify({
        eventId: 'evt-old-999',
        bookingId: 'BK-OLD-999',
        roomCode: 'A101',
        studentRef: 'usr_old',
        eventType: 'BOOKING_CREATED',
        version: 1,
        feeVnd: 20000,
      })
    ),
    { 'x-test-run-id': Buffer.from('run-old-599') },
    -1,
    parityHash
  );
}

<span class="tok-comment">// 1. Node.js KafkaJS Producer phát 6 bản ghi (KHÔNG gắn header __TypeId__ của Java)</span>
const nodeHash = runtimeCfg.nodeUsesDefaultPartitioner ? parityHash : legacyNodeHash;
const fixtures: Array&lt;{ key: string; value: Buffer | null; label: string }&gt; = [
  {
    key: 'BK-601',
    label: 'v1-created',
    value: Buffer.from(
      JSON.stringify({
        eventId: 'evt-1',
        bookingId: 'BK-601',
        roomCode: 'A301',
        studentRef: 'usr_101',
        eventType: 'BOOKING_CREATED',
        version: 1,
        feeVnd: 50000,
      })
    ),
  },
  {
    key: 'BK-601',
    label: 'v1-duplicate',
    value: Buffer.from(
      JSON.stringify({
        eventId: 'evt-1',
        bookingId: 'BK-601',
        roomCode: 'A301',
        studentRef: 'usr_101',
        eventType: 'BOOKING_CREATED',
        version: 1,
        feeVnd: 50000,
      })
    ),
  },
  {
    key: 'BK-601',
    label: 'v2-cancelled',
    value: Buffer.from(
      JSON.stringify({
        eventId: 'evt-2',
        bookingId: 'BK-601',
        roomCode: 'A301',
        studentRef: 'usr_101',
        eventType: 'BOOKING_CANCELLED',
        version: 2,
        feeVnd: 0,
      })
    ),
  },
  {
    key: 'BK-602',
    label: 'poison-json',
    value: Buffer.from('{broken_json_from_legacy_sensor'),
  },
  {
    key: 'BK-603',
    label: 'proto-pollution',
    value: Buffer.from('{"__proto__":{"isAdmin":true},"eventId":"evt-3","bookingId":"BK-603","roomCode":"B201","studentRef":"usr_103","eventType":"BOOKING_CREATED","version":1,"feeVnd":"50000"}'),
  },
  {
    key: 'BK-604',
    label: 'tombstone-null',
    value: null,
  },
];

let nodeJavaPartMismatch = 0;
for (const f of fixtures) {
  const rec = broker.produce(
    mainTopic,
    f.key,
    f.value,
    { 'x-test-run-id': Buffer.from(testRunId), 'x-producer': Buffer.from('node-kafkajs') },
    -1,
    nodeHash
  );
  const expectedJavaPart = parityHash(f.key) % 6;
  if (rec.partition !== expectedJavaPart) nodeJavaPartMismatch++;
}

<span class="tok-comment">// 2. Spring Boot Notification Consumer (labflow-notification-group)</span>
const springSeenEventIds = new Set&lt;string&gt;();
const springLatestState = new Map&lt;string, { version: number; eventType: EventType }&gt;();
let springReadErrors = 0;
let springDltRouted = 0;
let springDltErrors = 0;
let springLeakedOldRun = 0;
const springRetryQueue: Array&lt;{ rec: KafkaRecord; ev: BookingEvent }&gt; = [];

for (const rec of broker.readAll(mainTopic)) {
  if (rec.headers['x-test-run-id']?.toString('utf8') !== testRunId) {
    springLeakedOldRun++;
  }
  if (runtimeCfg.springUseTypeHeaders &amp;&amp; !rec.headers['__TypeId__']) {
    springReadErrors++;
    continue;
  }
  <span class="tok-comment">// TODO 4: tombstone thì commit rồi đi tiếp. Dữ liệu sai thì đẩy sang DLT, đếm springDltRouted hoặc springDltErrors, rồi commit</span>
  <span class="tok-comment">// TODO 5: evt-1 đầu tiên lỗi tạm thời: đưa vào springRetryQueue mà không chặn partition</span>
  <span class="tok-comment">// TODO 6: bỏ qua eventId đã thấy; còn lại thì lưu trạng thái. Cả hai trường hợp đều commit</span>
  throw new Error('TODO 4-6: Spring consumer');
}
<span class="tok-comment">// TODO 7: xử lý lại springRetryQueue. Khi bật springVersionGuard, phiên bản cũ không được thắng</span>

<span class="tok-comment">// 3. IoT worker Node.js</span>
let nodeValidApplied = 0;
let nodeTombstonesOk = 0;
let nodeDltRouted = 0;
let nodeRuntimeCrashes = 0;
let nodeCommittedBeforeSigterm = 0;
let nodeLeaveGroupClean = false;

const recordsForNode = broker.readAll(mainTopic);
<span class="tok-comment">// TODO 8: đọc recordsForNode theo thứ tự. SIGTERM tới sau ba bản ghi: dừng lại, đặt nodeLeaveGroupClean</span>
<span class="tok-comment">// TODO 9: commit sau mỗi bản ghi đã xử lý, rồi chạy lại từ offset đã commit và làm nốt phần còn lại</span>
<span class="tok-comment">// TODO 10: khi tắt nodeRuntimeSchemaGuard, đếm những gì sẽ làm sập vào nodeRuntimeCrashes</span>
if (nodeValidApplied === 0) throw new Error('TODO 8-10: Node.js worker');

const bk601Final = springLatestState.get('BK-601');
const checks: Array&lt;[string, boolean, string]&gt; = [
  ['1. Khớp partition Java &lt;-&gt; Node (DefaultPartitioner)', nodeJavaPartMismatch === 0, &#96;lệch=&#36;{nodeJavaPartMismatch}/6&#96;],
  ['2. Đọc JSON đa ngôn ngữ không __TypeId__ (Spring &lt;- Node)', springReadErrors === 0, &#96;lỗi_đọc=&#36;{springReadErrors}&#96;],
  ['3. Version Guard chống v1 ghi đè v2 (@RetryableTopic)', bk601Final?.eventType === 'BOOKING_CANCELLED' &amp;&amp; bk601Final?.version === 2, &#96;BK-601=&#36;{bk601Final ? &#96;&#36;{bk601Final.eventType}(v&#36;{bk601Final.version})&#96; : 'NONE'}&#96;],
  ['4. Chuyển bản ghi hỏng sang DLT 3P (DefaultErrorHandler partition=-1)', springDltRouted === 2 &amp;&amp; springDltErrors === 0, &#96;dlt=&#36;{springDltRouted} | lỗi_pDLT=&#36;{springDltErrors}&#96;],
  ['5. Ranh giới TS + Tắt êm SIGTERM (Node IoT Worker)', nodeRuntimeCrashes === 0 &amp;&amp; nodeTombstonesOk === 1 &amp;&amp; nodeDltRouted === 2 &amp;&amp; nodeLeaveGroupClean &amp;&amp; nodeCommittedBeforeSigterm === 3, &#96;crash=&#36;{nodeRuntimeCrashes} | tombstone=&#36;{nodeTombstonesOk} | dltNode=&#36;{nodeDltRouted} | leaveGroup=&#36;{nodeLeaveGroupClean} | commitTrướcTắt=&#36;{nodeCommittedBeforeSigterm}&#96;],
  ['6. Cô lập test trên nhật ký chỉ-ghi-nối', springLeakedOldRun === 0, &#96;lọt_run_cũ=&#36;{springLeakedOldRun}&#96;],
];

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;=== Mốc dự án 6 (MODE=&#36;{SAFE ? 'safe' : 'unsafe'} | MUTATION=&#36;{MUTATION} | topic=&#36;{mainTopic}) ===&#96;);
let okCount = 0;
for (const [name, ok, detail] of checks) {
  if (ok) okCount++;
  console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{name} -&gt; &#36;{detail}&#96;);
}
console.log(&#96;KẾT QUẢ: &#36;{okCount}/&#36;{checks.length} kiểm tra hợp đồng đa ngôn ngữ ĐẠT&#96;);
console.log(
  okCount === checks.length
    ? 'KẾT LUẬN: ĐẠT CHUẨN MỐC 6 (Node.js KafkaJS và Spring Boot giao tiếp sạch qua labflow.bookings, có DLT, tắt êm và bộ test cô lập)'
    : 'KẾT LUẬN: VI PHẠM HỢP ĐỒNG CHƯƠNG 6 (CI chặn merge Pull Request)'
);</code></pre>
</details>

<p>Chạy ba trường hợp:</p>
<pre><code class="language-bash">node tests/polyglot-suite.ts
MODE=unsafe node tests/polyglot-suite.ts
MUTATION=M2_TYPE_HEADER_ON node tests/polyglot-suite.ts</code></pre>

<p><strong>Kết quả tham khảo, <code>MODE=safe</code></strong> (đích của bạn, lấy từ một lần chạy thật trước đó):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 6 (MODE=safe | MUTATION=none | topic=labflow.bookings.run-601) ===
[PASS] 1. Khớp partition Java &lt;-&gt; Node (DefaultPartitioner) -&gt; lệch=0/6
[PASS] 2. Đọc JSON đa ngôn ngữ không __TypeId__ (Spring &lt;- Node) -&gt; lỗi_đọc=0
[PASS] 3. Version Guard chống v1 ghi đè v2 (@RetryableTopic) -&gt; BK-601=BOOKING_CANCELLED(v2)
[PASS] 4. Chuyển bản ghi hỏng sang DLT 3P (DefaultErrorHandler partition=-1) -&gt; dlt=2 | lỗi_pDLT=0
[PASS] 5. Ranh giới TS + Tắt êm SIGTERM (Node IoT Worker) -&gt; crash=0 | tombstone=1 | dltNode=2 | leaveGroup=true | commitTrướcTắt=3
[PASS] 6. Cô lập test trên nhật ký chỉ-ghi-nối -&gt; lọt_run_cũ=0
KẾT QUẢ: 6/6 kiểm tra hợp đồng đa ngôn ngữ ĐẠT
KẾT LUẬN: ĐẠT CHUẨN MỐC 6 (Node.js KafkaJS và Spring Boot giao tiếp sạch qua labflow.bookings, có DLT, tắt êm và bộ test cô lập)</div>

<p><strong>Kết quả tham khảo, <code>MODE=unsafe</code></strong>. Con số <code>lệch=5/6</code> đến từ hai hàm băm giả định trong mô phỏng, không phải client thật:</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 6 (MODE=unsafe | MUTATION=none | topic=labflow.bookings) ===
[FAIL] 1. Khớp partition Java &lt;-&gt; Node (DefaultPartitioner) -&gt; lệch=5/6
[FAIL] 2. Đọc JSON đa ngôn ngữ không __TypeId__ (Spring &lt;- Node) -&gt; lỗi_đọc=7
[FAIL] 3. Version Guard chống v1 ghi đè v2 (@RetryableTopic) -&gt; BK-601=NONE
[FAIL] 4. Chuyển bản ghi hỏng sang DLT 3P (DefaultErrorHandler partition=-1) -&gt; dlt=0 | lỗi_pDLT=0
[FAIL] 5. Ranh giới TS + Tắt êm SIGTERM (Node IoT Worker) -&gt; crash=3 | tombstone=0 | dltNode=0 | leaveGroup=false | commitTrướcTắt=0
[FAIL] 6. Cô lập test trên nhật ký chỉ-ghi-nối -&gt; lọt_run_cũ=1
KẾT QUẢ: 0/6 kiểm tra hợp đồng đa ngôn ngữ ĐẠT
KẾT LUẬN: VI PHẠM HỢP ĐỒNG CHƯƠNG 6 (CI chặn merge Pull Request)</div>

<p><strong>Kết quả tham khảo, <code>MUTATION=M2_TYPE_HEADER_ON</code></strong>. Một dòng YAML sai làm hỏng ba kiểm tra:</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 6 (MODE=safe | MUTATION=M2_TYPE_HEADER_ON | topic=labflow.bookings.run-601) ===
[PASS] 1. Khớp partition Java &lt;-&gt; Node (DefaultPartitioner) -&gt; lệch=0/6
[FAIL] 2. Đọc JSON đa ngôn ngữ không __TypeId__ (Spring &lt;- Node) -&gt; lỗi_đọc=6
[FAIL] 3. Version Guard chống v1 ghi đè v2 (@RetryableTopic) -&gt; BK-601=NONE
[FAIL] 4. Chuyển bản ghi hỏng sang DLT 3P (DefaultErrorHandler partition=-1) -&gt; dlt=0 | lỗi_pDLT=0
[PASS] 5. Ranh giới TS + Tắt êm SIGTERM (Node IoT Worker) -&gt; crash=0 | tombstone=1 | dltNode=2 | leaveGroup=true | commitTrướcTắt=3
[PASS] 6. Cô lập test trên nhật ký chỉ-ghi-nối -&gt; lọt_run_cũ=0
KẾT QUẢ: 3/6 kiểm tra hợp đồng đa ngôn ngữ ĐẠT
KẾT LUẬN: VI PHẠM HỢP ĐỒNG CHƯƠNG 6 (CI chặn merge Pull Request)</div>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Commit trước khi lưu trạng thái. Pod dừng ở giữa là mất bản ghi.</li>
  <li>Quên commit bản ghi bị bỏ qua và tombstone. Lag không bao giờ về 0.</li>
  <li>Coi <code>as BookingEvent</code> là một phép kiểm. TypeScript xoá nó trước khi mã chạy.</li>
  <li>Để phiên bản 1 tới muộn ghi đè phiên bản 2 sau khi thử lại.</li>
</ul>

<h3>6. Bẫy thực chiến, bằng chứng thực tế và góc nhìn kẻ xấu</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng "Spring Boot pass test của nó" và "Node.js pass test của nó" thì hai bên sẽ nói chuyện trơn tru qua Kafka.</strong> Unit test riêng từng dịch vụ chỉ kiểm chứng trí tưởng tượng của riêng dịch vụ đó! Ngay giây cả hai nối vào chung một topic trên staging, bốn vết nứt đa ngôn ngữ lập tức nổ ra: (1) <code>JsonSerializer</code> của Java kỳ vọng header <code>__TypeId__</code> mà Node.js không hề gửi; (2) <code>LegacyPartitioner</code> của KafkaJS băm khác <code>murmur2</code> của Java, xé đôi thứ tự theo <code>bookingId</code> khi cả hai cùng phát; (3) <code>JsonDeserializer</code> của Spring biến JSON sai khoá thành DTO toàn <code>null</code> nếu không tự validate, còn phép ép <code>as T</code> của TypeScript biến mất lúc chạy để số dạng chuỗi hoặc <code>__proto__</code> làm hỏng phép tính; và (4) <code>DefaultErrorHandler</code> của Spring nuốt mất bản ghi lỗi nếu thiếu <code>DeadLetterPublishingRecoverer</code>, còn KafkaJS không có sẵn DLT nếu bạn không tự viết cầu đẩy lỗi. Luôn chạy tối thiểu một bài test hợp đồng đa ngôn ngữ trên container KRaft thật trước khi phát hành.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin vào rollback của <code>@Transactional</code>, hẹn giờ <code>Thread.sleep()</code>, hay đặt <code>setVerifyPartition(false)</code> trong ứng dụng và test Kafka.</strong> Thứ nhất, Kafka là nhật ký chỉ-ghi-nối nằm ngoài PostgreSQL — <code>@Transactional</code> trong test Spring không bao giờ xoá bản ghi đã ghi lên Kafka, nên dùng chung một topic sẽ làm bản ghi cũ và poison pill của test trước tràn sang đánh sập test sau. Thứ hai, <code>Thread.sleep(100)</code> chạy xanh ở máy cá nhân nhưng chập chờn đỏ trên runner GitHub Actions bận tải (hoặc che giấu cuộc đua khởi động <code>auto.offset.reset=latest</code>). Thứ ba, đặt <code>setVerifyPartition(false)</code> trên <code>DeadLetterPublishingRecoverer</code> khi topic nguồn 6 partition đẩy sang DLT 3 partition sẽ biến mọi lỗi ở partition 3..5 thành lỗi recovery liên hồi thay vì trả về <code>partition = -1</code> sạch sẽ qua destination resolver — và nhớ rằng resolver gắn vào <code>DefaultErrorHandler</code> chỉ áp cho listener <em>không</em> dùng <code>@RetryableTopic</code>; <code>@RetryableTopic</code> dựng recoverer riêng mặc định gửi theo <code>cr.partition()</code>, nên hãy tạo sẵn DLT &ge; 6 partition hoặc tuỳ biến recoverer factory của retry-topic (kiểm tra trong tài liệu phiên bản Spring Kafka đang dùng).</p></div>

<p><strong>Bốn tình huống "nếu… thì sao" rèn phản xạ Chương 6:</strong></p>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Nếu… 1</span>
    <span class="lz-t">Pod Node.js nhận SIGTERM giữa lô?</span>
    <span class="lz-d">Nếu <code>eachBatch</code> không kiểm <code>!isRunning() || isStale()</code>, worker cứ chạy tiếp 10 tin vượt quá cửa sổ 10s của Docker, bị giết bằng <code>SIGKILL</code> (<code>exit 137</code>), chưa kịp commit offset và không gửi <code>LeaveGroup</code> — làm treo partition tới khi hết <code>sessionTimeout</code>!</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… 2</span>
    <span class="lz-t">Bản retry SMTP về sau lệnh huỷ?</span>
    <span class="lz-d">Dưới <code>@RetryableTopic</code>, <code>BOOKING_CREATED(v1)</code> đi sang <code>-retry-0</code> trong khi <code>BOOKING_CANCELLED(v2)</code> chạy xong ngay ở topic chính. Thiếu chốt Version Guard ở DB (<code>WHERE version &lt; :incomingVersion</code>), lần retry <code>v1</code> sẽ hồi sinh đơn đã huỷ!</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… 3</span>
    <span class="lz-t">Consumer KafkaJS dính CRASH không tự bật lại?</span>
    <span class="lz-d">Endpoint sức khoẻ Express vẫn trả <code>HTTP 200</code> ngay cả sau khi KafkaJS bắn <code>consumer.events.CRASH</code> với <code>restart: false</code>. Pod biến thành "pod xác sống" — bảng điều khiển xanh lè trong khi consumer lag phình mãi trừ khi bạn nối sự kiện <code>CRASH</code> vào hàm tắt êm + mã thoát 1.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Nếu… 4</span>
    <span class="lz-t">Runner CI bật Testcontainers Kafka chậm?</span>
    <span class="lz-d">Mọi bài test dùng <code>Thread.sleep()</code> / <code>setTimeout()</code> cố định sẽ đỏ ngẫu nhiên trên các PR, tập cho lập trình viên thói quen bấm "Re-run jobs" rồi bỏ qua lỗi thật. Chuyển sang <code>apache/kafka-native:4.4.0</code> + <code>ContainerTestUtils.waitForAssignment</code> / <code>GROUP_JOIN</code> + Awaitility vừa hết chập chờn vừa rút ngắn thời gian chờ.</span>
  </div>
</div>

<p><strong>Bằng chứng kỹ thuật ngoài đời thật (nguồn chính thống):</strong></p>
<ul>
  <li><strong>Blog kỹ thuật Cloudflare (24/01/2023):</strong> Trong bài <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare kể lại ứng dụng Kafka chạy trên Kubernetes khi kiểm tra sống (liveness) kiểu cũ chỉ kiểm còn kết nối tới broker nên consumer bị kẹt vẫn báo "khoẻ"; họ đổi sang kiểm dựa trên tiến triển offset đã commit / lag để Kubernetes tự khởi động lại consumer kẹt. <em>Liên hệ vào Chương 6 (rút ra của người soạn):</em> hãy kết hợp theo dõi tiến triển offset/lag với <code>ErrorHandlingDeserializer</code> và bắt sự kiện <code>consumer.events.CRASH</code> thay vì chỉ kiểm TCP (xem thêm <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a>).</li>
  <li><strong>Blog kỹ thuật Cloudflare (19/07/2022):</strong> Trong bài <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>, Cloudflare công bố vận hành Kafka trên production từ 2014 với 14 cụm (~330 node ở nhiều trung tâm dữ liệu), xử lý hơn một nghìn tỉ tin nhắn giữa các dịch vụ trong tám năm; cụm "Messagebus" quy định một kiểu thông điệp Protobuf chặt mỗi topic, dùng thư viện client Go bọc Sarama và khung connector dựa trên Kafka Connect. <em>Liên hệ vào Chương 6 (rút ra của người soạn):</em> giữ hợp đồng dây mạng chặt cho mỗi topic và chuẩn hoá thư viện client dùng chung giúp đội ngũ đa ngôn ngữ không bị trôi cấu hình serializer, chia partition hay xử lý lỗi giữa các dịch vụ.</li>
</ul>

<div class="note-ct">
  <p><strong>Bài học từ sự cố thật của <code>cuongthai.com</code> (hệ thống production của chính chúng ta):</strong> Ba sự cố thật đã xảy ra trên <code>cuongthai.com</code> phản chiếu thẳng các quy tắc của Chương 6:</p>
  <ul>
    <li><strong>Đua container dẫn tới <code>Exited (137)</code> (06/07/2026):</strong> Hai quy trình deploy cùng tạo lại container backend kết thúc bằng <code>Exited (137)</code> và container mồ côi. Lưu ý: tuy cùng mã thoát <code>137</code> (<code>SIGKILL</code>), nguyên nhân ở đây là <strong>đua deploy</strong>, không phải worker vượt cửa sổ grace period khi tắt êm; bài học chung cho cả vận hành lẫn consumer Kafka là luôn khoá chống chạy trùng và giữ một trình tự tắt/tạo cố định.</li>
    <li><strong>Build xanh nhưng runtime chết 502 (18/08/2026):</strong> Dựng nhầm Dockerfile nền Alpine/musl (lệch engine Prisma bản glibc) vẫn pass build, đẩy xanh, tráo xanh rồi API chết <code>502</code> khoảng 7 phút. Bài học y hệt việc chỉ chạy mock test (hoặc chọn client bọc thư viện C++ như <code>librdkafka</code> mà không kiểm trên đúng ảnh container chạy thật) thay vì chạy test tích hợp trên container thật!</li>
    <li><strong>Dev/test đụng khoá production thật:</strong> Chạy test ở máy cá nhân với khoá Cloudflare R2 thật làm rơi tệp rác lên bucket production và bắn email thật tới địa chỉ giả. Testcontainers Kafka dùng-một-lần kèm hộp cát SMTP/R2 triệt tiêu hoàn toàn rủi ro này trên máy cá nhân và CI.</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>Góc kẻ xấu (hai kịch bản giả định — không gán cho công ty có tên):</strong></p>
  <ul>
    <li><strong>Kịch bản 1 — Tiêm giả mạo giải tuần tự đa ngôn ngữ &amp; Đầu độc Prototype (kịch bản giả định):</strong> Kẻ tấn công hoặc webhook đầu nguồn bị chiếm gửi gói JSON kèm header Java giả <code>__TypeId__</code> cùng <code>&#123;"__proto__":&#123;"isAdmin":true&#125;&#125;</code> và trường số bị ép thành chuỗi. Ở Spring consumer lỏng lẻo (<code>use.type.headers=true</code>, <code>trusted.packages="*"</code>), việc giải tuần tự lớp ngoài dự kiến mở rủi ro bảo mật; ở Node.js consumer ép kiểu mù (<code>JSON.parse(...) as BookingEvent</code>), lưu ý bản thân <code>JSON.parse('&#123;"__proto__":...&#125;')</code> chỉ tạo một khoá own tên <code>__proto__</code> chứ chưa làm ô nhiễm <code>Object.prototype</code> — lỗi prototype pollution xảy ra khi đối tượng chưa kiểm định đó sau đó bị merge/spread đệ quy không an toàn vào object khác (còn trường số dạng chuỗi âm thầm làm hỏng phép tính). <em>Cách phòng:</em> tắt <code>use.type.headers</code> + khoá chặt <code>trusted.packages</code> ở Spring, kiểm định mọi tin Node.js bằng schema validate (Zod…) từ <code>unknown</code> và từ chối khoá <code>__proto__</code>/<code>constructor</code>, đồng thời cô lập gói hỏng sang DLT.</li>
    <li><strong>Kịch bản 2 — Khuếch đại Header DLT &amp; DoS treo Partition (kịch bản giả định):</strong> Nguồn gọi độc hại hoặc lỗi dội hàng loạt payload sai định dạng khiến consumer chạy 10 vòng blocking retry mỗi tin (hoặc replay DLT lặp vô hạn trên bản Spring Kafka cũ hay khi ai đó cấu hình tắt bằng <code>setStripPreviousExceptionHeaders(false)</code> mà thiếu trần <code>x-replay-count</code> — lưu ý Spring Kafka hiện đại mặc định đã bóc header exception cũ, hãy kiểm lại mặc định trong tài liệu phiên bản bạn dùng). Đơn đặt phòng sạch bị kẹt sau đầu hàng trong khi bản ghi DLT phình vượt trần kích thước broker vì chồng chất stacktrace. <em>Cách phòng:</em> đánh dấu lỗi dữ liệu/giải tuần tự là không retry (đẩy thẳng DLT), giới hạn số vòng <code>@RetryableTopic</code> kèm <code>FAIL_ON_ERROR</code>, giữ bật cắt header lỗi cũ, và viết test âm bằng Testcontainers kiểm chứng poison pill rơi gọn vào DLT mà không chặn tin sạch.</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Gói Starter &amp; Wrapper nội bộ dùng chung:</strong> Đội nền tảng (Platform Team) đóng gói sẵn một starter Spring Boot (cấu hình sẵn <code>ErrorHandlingDeserializer</code>, <code>use.type.headers=false</code>, <code>DelegatingByTypeSerializer</code>, <code>DeadLetterPublishingRecoverer</code>, bộ đếm Micrometer cho lag/DLT) và một wrapper TypeScript cho Node.js (gắn sẵn <code>DefaultPartitioner</code>, tắt êm <code>SIGTERM</code>, móc <code>CRASH</code> và kiểm kiểu lúc chạy) để đội sản phẩm không tự viết lại đoạn mã dễ sót.</li>
  <li><strong>Cấm tự tạo topic trên Staging/Production:</strong> Cả Spring (<code>spring.kafka.admin.auto-create: false</code>, <code>@RetryableTopic(autoCreateTopics = "false")</code>) lẫn KafkaJS (<code>allowAutoTopicCreation: false</code>) đều tắt tự tạo topic lúc chạy; mọi topic chính, <code>-retry-*</code> và <code>-dlt</code> đều khai báo qua GitOps/Terraform (bạn sẽ học kỹ ở khoá <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>).</li>
  <li><strong>Cửa gác Testcontainers Kafka trong CI của mỗi Pull Request:</strong> Mỗi PR chạy một bước Testcontainers Kafka (thường dùng ảnh <code>apache/kafka-native:4.4.0</code> cho nhẹ và khởi động nhanh — xem <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1</a> và <a href="/courses/testing/learn?lessonSlug=tst-9-1-github-actions">Testing 9.1</a>) kiểm đủ luồng đẹp, thứ tự key, chống trùng và poison pill &rarr; DLT.</li>
  <li><strong>Deploy cuốn chiếu không gián đoạn khớp cửa sổ Pod:</strong> Kubernetes đặt <code>terminationGracePeriodSeconds</code> (vd 30s) luôn lớn hơn thời hạn tắt êm Kafka trong app (vd 20s) để mọi lần nâng cấp đều kịp xả lô đang xử lý, commit offset và gửi <code>LeaveGroup</code> không trùng lặp (bạn sẽ thực hành cấu hình pod ở khoá <a href="/courses/kubernetes">Kubernetes</a>).</li>
  <li><strong>Runbook DLT &amp; Cảnh báo theo tên ngoại lệ:</strong> Mọi <code>@DltHandler</code> đều tăng bộ đếm metric gắn nhãn <code>kafka_dlt-exception-fqcn</code> (không bao giờ nuốt lỗi im lặng), và kỹ sư trực sự cố chỉ replay có lọc đúng ngoại lệ tạm thời kèm trần <code>x-replay-count</code> (bạn sẽ xây runbook đầy đủ ở khoá <a href="/courses/incident-response">Incident Response</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Dịch vụ Node.js gửi JSON sạch lên <code>labflow.bookings</code>, nhưng consumer Spring Boot vừa chạy lên đã lỗi ngay lúc khởi động hoặc lúc <code>poll()</code>. Hai lỗi YAML hay gặp nhất là gì?"</strong><br>
    <em>Trả lời mẫu:</em> "Thứ nhất, <code>JsonDeserializer</code> mặc định tìm header <code>__TypeId__</code> riêng của Java mà Node.js không hề gửi — cần đặt <code>spring.json.use.type.headers: false</code> và <code>spring.json.value.default.type: vn.labflow.events.BookingEvent</code> (cùng <code>trusted.packages</code> siết hẹp). Thứ hai, nếu listener dùng <code>AckMode.MANUAL_IMMEDIATE</code> nhưng lỡ bật <code>enable-auto-commit: true</code> thì Spring Kafka sẽ ném <code>IllegalStateException</code> ngay lúc khởi động — phải luôn để <code>enable-auto-commit: false</code>."<br>
    <em>Hỏi xoáy "vì sao":</em> "Sao không đặt luôn <code>spring.json.trusted.packages: "*"</code> cho đỡ báo lỗi?" &rarr; Mở dấu <code>*</code> tháo bỏ danh sách package tin cậy nếu sau này ai đó bật lại type header; hãy tắt đọc type header và khoá chặt package DTO.<br>
    <em>Lỗi hay gặp:</em> Đề xuất sửa dịch vụ Node.js tự gắn tên class Java vào header <code>__TypeId__</code>, khiến Node.js bị buộc chặt vào tên package nội bộ của Java.</li>

  <li><strong>[Junior — ~1 năm] "Khi đổi consumer Spring Kafka từ <code>DefaultErrorHandler</code> (blocking retry) sang <code>@RetryableTopic</code> (non-blocking), lỗi sai dữ liệu mới nào có thể nảy sinh và bạn chặn nó ra sao?"</strong><br>
    <em>Trả lời mẫu:</em> "Lỗi ghi đè ngược thứ tự! Vì bản ghi <code>BOOKING_CREATED(v1)</code> gặp lỗi sẽ đi sang topic phụ <code>-retry-0</code> trong khi sự kiện kế tiếp của cùng <code>bookingId</code> là <code>BOOKING_CANCELLED(v2)</code> đi thẳng trên partition chính và cập nhật DB lên <code>v2</code>; lúc <code>v1</code> thử lại thành công sau đó, nó có thể ghi đè ngược <code>v2</code> về trạng thái <code>CREATED</code>. Cách chặn là gắn Version Guard (kiểm tra phiên bản lạc quan <code>WHERE version &lt; :incomingVersion</code>) khi cập nhật DB, hoặc giữ blocking retry nếu thứ tự tuyệt đối quan trọng hơn thông lượng."<br>
    <em>Hỏi xoáy "vì sao":</em> "Còn hai tham số <code>dltStrategy</code> và <code>autoCreateTopics</code> trên <code>@RetryableTopic</code> thì sao?" &rarr; Đặt <code>dltStrategy = FAIL_ON_ERROR</code> (tránh vòng lặp retry vô hạn khi DLT lỗi) và <code>autoCreateTopics = "false"</code> trên production để topic retry/DLT được tạo sẵn đúng partition và retention.<br>
    <em>Lỗi hay gặp:</em> Tưởng Kafka giữ thứ tự toàn cục xuyên qua cả topic chính lẫn các topic <code>-retry-*</code>.</li>

  <li><strong>[Mid-level — 1–2 năm] "Worker Node.js KafkaJS chạy trong Docker/Kubernetes cứ mỗi lần deploy lại xử lý trùng bản ghi, và thi thoảng ngừng đọc Kafka dù API health vẫn trả 200 OK. Hãy chẩn đoán cả hai."</strong><br>
    <em>Trả lời mẫu:</em> "Xử lý trùng lúc deploy là do chưa xử lý tắt êm <code>SIGTERM</code> đúng chuẩn: worker cần khoá chống trùng tín hiệu, thoát vòng lặp <code>eachBatch</code> qua <code>if (!isRunning() || isStale()) break</code>, commit offset đã xong, gọi <code>consumer.disconnect()</code> (đợi handler kết thúc và gửi <code>LeaveGroup</code>), xả producer rồi mới đóng DB, kèm bộ hẹn giờ cưỡng bức <code>.unref()</code> ngắn hơn cửa sổ grace period của Docker/K8s để không bị <code>SIGKILL</code> (<code>exit 137</code>). Ngừng đọc mà health vẫn xanh là hiện tượng 'pod xác sống': khi gặp lỗi không tự phục hồi, KafkaJS phát <code>consumer.events.CRASH</code> với <code>payload.restart === false</code> nhưng không tự giết tiến trình Node; phải bắt sự kiện <code>CRASH</code> gọi tắt êm kèm mã thoát khác 0 để hệ thống khởi động lại pod, và giám sát tiến triển committed offset (như Cloudflare 2023 đã áp dụng)."<br>
    <em>Hỏi xoáy "vì sao":</em> "Vì sao một tin chạy mất 35 giây lại làm consumer KafkaJS bị đá rebalance?" &rarr; Vì KafkaJS chạy chung trên một event loop đơn của Node, không có luồng C nền gửi heartbeat; tác vụ nặng trong <code>eachBatch</code> phải chủ động gọi <code>await heartbeat()</code> định kỳ trước khi hết <code>sessionTimeout</code>.<br>
    <em>Lỗi hay gặp:</em> Đóng kết nối PostgreSQL <em>trước</em> khi gọi <code>consumer.disconnect()</code> làm bản ghi đang xử lý dở văng lỗi giữa chừng.</li>

  <li><strong>[Senior — 3+ năm] "Bạn thiết kế bộ test tích hợp Kafka nhanh, không chập chờn cho hệ thống đa ngôn ngữ trên CI ra sao mà không dùng mock và không bị test trước làm bẩn test sau?"</strong><br>
    <em>Trả lời mẫu:</em> "Dựng một container KRaft dùng chung cho cả bộ test bằng <code>org.testcontainers.kafka.KafkaContainer</code> (ưu tiên ảnh <code>apache/kafka-native:4.4.0</code> cho tốc độ khởi động) ở Spring Boot và <code>@testcontainers/kafka</code> ở Node.js. Tuyệt đối bỏ <code>Thread.sleep()</code> — thay bằng Awaitility / <code>waitUntil()</code>, và chặn cuộc đua khởi động <code>auto.offset.reset=latest</code> bằng <code>ContainerTestUtils.waitForAssignment</code> / <code>consumer.events.GROUP_JOIN</code> (hoặc <code>earliest</code> trên topic mới). Vì <code>@Transactional</code> không rollback được nhật ký chỉ-ghi-nối của Kafka, hãy cô lập từng test bằng tên topic + consumer group duy nhất (hoặc lọc header <code>x-test-run-id</code>). Phủ đủ bốn bất biến: luồng đẹp + committed offset, thứ tự theo key, chống trùng idempotent, và poison pill &rarr; DLT — rồi định kỳ kiểm lại chất lượng bộ test bằng kiểm thử đột biến (như bỏ key hoặc tắt đẩy DLT)."<br>
    <em>Hỏi xoáy "vì sao":</em> "Khi nào vẫn nên dùng <code>@EmbeddedKafka</code> thay cho Testcontainers?" &rarr; Cho các bài test mỏng nội bộ Spring (kiểm cấu hình serializer/listener) trên máy không có Docker — còn CI cho Pull Request luôn chạy Testcontainers với broker Apache Kafka thật.<br>
    <em>Lỗi hay gặp:</em> Nghĩ <code>@Transactional</code> dọn sạch topic Kafka giữa các bài test JUnit, hoặc assert kết quả ngay sau <code>kafkaTemplate.send()</code> mà không chờ consumer xử lý xong.</li>
</ol>

<h3>✅ Tự kiểm: yêu cầu, tiêu chí đạt và lỗi hay gặp</h3>
<p>LabFlow là dự án của chính bạn, nên bài này chỉ đưa yêu cầu, con số tham khảo và gợi ý, không đưa lời giải hoàn chỉnh. Bằng chứng bạn làm được là một lần chạy trên máy bạn đạt đủ các tiêu chí bên dưới.</p>

<h4>Yêu cầu và tiêu chí đạt</h4>
<table>
  <thead><tr><th>Kiểm tra</th><th>Yêu cầu</th><th>Đạt khi báo cáo in</th></tr></thead>
  <tbody>
    <tr><td>Kiểm tra 1</td><td>Thấy được lỗi gửi, không có sự kiện sau rollback, không luồng nào ngồi chơi, một lô nằm gọn trong hạn poll, đọc được JSON của Node.js</td><td>mất <code>0</code>, <code>6active/0idle</code>, lô dưới <code>300000ms</code>, không xung đột khởi động</td></tr>
    <tr><td>Kiểm tra 2</td><td>Bản ghi hỏng vào DLT nguyên byte, tin sạch không phải chờ, phiên bản cũ không thắng, replay có giới hạn</td><td><code>0</code> ở mọi bộ đếm, header sau 5 vòng tối đa <code>5000B</code></td></tr>
    <tr><td>Kiểm tra 3</td><td>Java và Node.js chọn cùng partition, ít lượt mạng, tắt êm, đọc dữ liệu an toàn</td><td>lệch <code>0/20</code>, tối đa <code>4</code> lượt mạng, <code>exit137=0</code>, <code>batchTay=OK</code></td></tr>
    <tr><td>Kiểm tra 4</td><td>Test trên broker thật, không sleep cố định, các test không thấy dữ liệu của nhau, bắt được lỗi tiêm vào</td><td>flaky <code>0/20</code>, lọt <code>0</code>, bắt đột biến <code>2/2</code></td></tr>
  </tbody>
</table>

<p>Chạy bản bạn đã sửa:</p>
<pre><code class="language-bash">node chay/kafka-6-5-lab/01-khoi-dau-lab-6.mjs</code></pre>

<p><strong>Kết quả tham khảo</strong> (lấy từ một lần chạy thật trước đó, Node.js, macOS arm64; dùng để so, số của bạn có thể khác ở chỗ có ghi chú):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 6 (Khởi đầu): Kiểm toán Spring Boot + Node.js KafkaJS &amp; Testcontainers LabFlow (Ticket LF-601) ===

[PASS] Kiểm tra 1 (Bài 6.1 — Spring KafkaTemplate, @KafkaListener, Concurrency, AckMode &amp; YAML)
       mất_gửi=0 | phantom=0 | xung_đột_start=KHONG | luồng=6active/0idle | batch=80000ms | mất_crash=0 | lag_đuôi=0 | lỗi_NodeJSON=0 | lọt_TypeId=0 | crash_JSON=0
[PASS] Kiểm tra 2 (Bài 6.2 — Spring DefaultErrorHandler, @RetryableTopic, Version Guard &amp; DLT)
       mất_tin=0 | retry_thừa=0 | lỗi_pDLT=0 | hỏng_byte=0 | tin_bị_chặn=0 | ghi_đè_v1=0 | dlt_loop=0 | autoCreate=0 | header_5vòng=4398B | replay_lọt_độc=0
[PASS] Kiểm tra 3 (Bài 6.3 — Node.js KafkaJS, DefaultPartitioner, Tắt êm SIGTERM &amp; TypeScript)
       lệch_partition_JavaNode=0/20 | roundTrip=4 | bị_đá_session=0 | batchTay=OK | exit137=0 | trùng_tắt=0 | zombie=0 | crash_null=0 | hỏng_kiểu_TS=0
[PASS] Kiểm tra 4 (Bài 6.4 — Testcontainers KRaft, Bỏ sleep, Cô lập test &amp; Đột biến)
       broker=testcontainers-kraft | flaky=0/20 (1320ms) | mất_tin_đầu=0 | lọt_chéo=0 | crash_rác=0 | bắt_đột_biến=2/2

TỔNG KẾT LAB 6: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 6 = 10.0)</div>
<p>Thời gian lô phụ thuộc <code>maxPollRecords</code>, số lượt mạng phụ thuộc cỡ lô của bạn. Độ lệch partition dùng hàm băm giả định, nên hãy hiểu là minh hoạ chứ không phải số đo.</p>

<details><summary><strong>Khung client: worker Node.js, application.yml và consumer Spring, có TODO</strong></summary>
<p>Các khung này cần cụm Kafka ở máy bạn và gói client đã cài, nên không chạy khi soạn bài. Mỗi <code>TODO</code> là một quyết định bạn đã đưa ra ở phần mô phỏng.</p>
<p>Cần Docker, Kafka 4.4.0 và Spring Boot 3.x. Có hai đường xử lý lỗi song song. Đích với partition <code>-1</code> thuộc <code>DefaultErrorHandler</code>. <code>@RetryableTopic</code> tự dựng recoverer riêng và giữ nguyên partition gốc, nên hãy tạo trước mọi topic retry và <code>labflow.bookings-dlt</code> với ít nhất 6 partition.</p>
<pre><code class="language-typescript"><span class="tok-comment">// services/booking-node/src/kafka-worker.ts — KafkaJS Producer/Consumer tương thích trực tiếp với Spring Boot</span>
import { Kafka, Partitioners } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-booking-node', brokers: ['127.0.0.1:9092'] });
const producer = kafka.producer({
  createPartitioner: undefined, <span class="tok-comment">// TODO: phải khớp với client Java</span>
  idempotent: undefined, <span class="tok-comment">// TODO: mặc định của KafkaJS và Java khác nhau</span>
  maxInFlightRequests: undefined, <span class="tok-comment">// TODO: giữ thứ tự khi một yêu cầu bị gửi lại</span>
  allowAutoTopicCreation: false,
});
const consumer = kafka.consumer({
  groupId: 'labflow-iot-worker-group',
  sessionTimeout: 30000,
  heartbeatInterval: 3000,
  allowAutoTopicCreation: false,
});

export async function publishBookingBatch(events: Array&lt;{ bookingId: string; payload: object }&gt;) {
  <span class="tok-comment">// TODO 1: một lời gọi send cho mọi sự kiện; key theo bookingId; chờ đủ bản sao; không header kiểu Java</span>
  throw new Error('TODO 1');
}

let shutdownPromise: Promise&lt;void&gt; | null = null;
async function gracefulShutdown(exitCode = 0) {
  <span class="tok-comment">// TODO 2: chỉ chạy một lần; đặt bộ hẹn giờ ngắn hơn hạn của Docker và gọi unref()</span>
  <span class="tok-comment">// TODO 3: ngắt cái nào trước: consumer hay producer?</span>
  throw new Error('TODO 2-3');
}

export async function startIotWorker(validateUnknown: (raw: Buffer | null) =&gt; { ok: boolean; tombstone?: boolean }) {
  await producer.connect();
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.bookings', fromBeginning: false });
  <span class="tok-comment">// TODO 4: khi CRASH có restart=false, khi SIGTERM và SIGINT, gọi gracefulShutdown</span>

  await consumer.run({
    autoCommit: undefined, <span class="tok-comment">// TODO 5</span>
    eachBatch: async ({ batch, resolveOffset, heartbeat, isRunning, isStale }) =&gt; {
      <span class="tok-comment">// TODO 6: dừng khi consumer đang đóng hoặc lô đã cũ</span>
      <span class="tok-comment">// TODO 7: kiểm từng tin; dữ liệu sai sang labflow.bookings-dlt với nguyên byte gốc</span>
      <span class="tok-comment">// TODO 8: tự commit offset KẾ TIẾP, rồi gọi heartbeat()</span>
      throw new Error('TODO 5-8: eachBatch');
    },
  });
}</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># services/notification-spring/src/main/resources/application.yml</span>
spring:
  kafka:
    bootstrap-servers: 127.0.0.1:9092
    admin:
      auto-create: null <span class="tok-comment"># TODO: trên production ai tạo topic?</span>
    consumer:
      group-id: labflow-notification-group
      enable-auto-commit: null <span class="tok-comment"># TODO: bộ hẹn giờ có được commit không?</span>
      max-poll-records: null <span class="tok-comment"># TODO: số bản ghi x 800 ms</span>
      key-deserializer: null <span class="tok-comment"># TODO: byte hỏng không được làm dừng listener</span>
      value-deserializer: null <span class="tok-comment"># TODO: byte hỏng không được làm dừng listener</span>
      properties:
        spring.deserializer.key.delegate.class: org.apache.kafka.common.serialization.StringDeserializer
        spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JsonDeserializer
        spring.json.use.type.headers: null <span class="tok-comment"># TODO: Node.js không gửi tên lớp Java</span>
        spring.json.value.default.type: vn.labflow.events.BookingEvent
        spring.json.trusted.packages: null <span class="tok-comment"># TODO: chỉ gói của bạn</span>
    listener:
      ack-mode: null <span class="tok-comment"># TODO: commit sau khi ghi database</span></code></pre>

<pre><code class="language-java"><span class="tok-comment">// services/notification-spring — Bean xử lý lỗi/DLT + Consumer đa ngôn ngữ + Testcontainers KRaft cô lập</span>
@Configuration
public class KafkaErrorAndDltConfig {
  @Bean("retryDltKafkaTemplate")
  public KafkaTemplate&lt;Object, Object&gt; retryDltKafkaTemplate(KafkaProperties props) {
    <span class="tok-comment">// TODO 1: serializer gửi byte[] nguyên vẹn, còn lại thành JSON. Kiểu nào phải đứng trước?</span>
    throw new UnsupportedOperationException("TODO");
  }

  <span class="tok-comment">// Error handler tiêu chuẩn (blocking retry + DLT — CHỈ áp cho listener không dùng @RetryableTopic)</span>
  @Bean
  public DefaultErrorHandler defaultErrorHandler(@Qualifier("retryDltKafkaTemplate") KafkaTemplate&lt;Object, Object&gt; dltTemplate) {
    <span class="tok-comment">// TODO 2: DeadLetterPublishingRecoverer với đích dùng được cả khi DLT ít partition hơn</span>
    <span class="tok-comment">// TODO 3: back-off ngắn, và các ngoại lệ không bao giờ nên thử lại</span>
    throw new UnsupportedOperationException("TODO");
  }
}

@Component
public class BookingNotificationConsumer {
  private final BookingStateRepository repo;

  public BookingNotificationConsumer(BookingStateRepository repo) { this.repo = repo; }

  @RetryableTopic(
      attempts = "4",
      <span class="tok-comment">// TODO 4: back-off, hậu tố theo số thứ tự (-retry-0, -retry-1, -retry-2), và ai tạo các topic này</span>
      <span class="tok-comment">// TODO 5: hàm xử lý DLT bị lỗi thì sao, và ngoại lệ nào bỏ qua các topic retry</span>
      kafkaTemplate = "retryDltKafkaTemplate")
  @KafkaListener(topics = "labflow.bookings", groupId = "labflow-notification-group", concurrency = "1") <span class="tok-comment">// TODO: số pod x concurrency so với 6 partition</span>
  public void onBookingEvent(BookingEvent ev, Acknowledgment ack) {
    <span class="tok-comment">// TODO 6: chỉ lưu khi phiên bản mới hơn. Gọi acknowledge ở đâu, và bản ghi bị bỏ qua thì sao?</span>
    throw new UnsupportedOperationException("TODO");
  }

  @DltHandler
  public void onDlt(
      ConsumerRecord&lt;String, Object&gt; record,
      @Header(KafkaHeaders.EXCEPTION_FQCN) String exceptionClass) {
    <span class="tok-comment">// TODO 7: đếm và cảnh báo; không nuốt bản ghi trong im lặng</span>
    throw new UnsupportedOperationException("TODO");
  }
}

<span class="tok-comment">// Test tích hợp cô lập trên container Apache Kafka 4.4.0 KRaft thật (mỗi test 1 topic 6P riêng, không Thread.sleep)</span>
@SpringBootTest
@Testcontainers
class LabFlowPolyglotKafkaIT {
  @Container
  @ServiceConnection
  static final KafkaContainer kafka = new KafkaContainer("apache/kafka-native:4.4.0");

  @Autowired KafkaTemplate&lt;String, String&gt; rawJsonTemplate;
  @Autowired ConsumerFactory&lt;String, BookingEvent&gt; consumerFactory;
  @Autowired BookingStateRepository repo;

  @Test
  void readsNodeStyleJsonWithoutTypeHeader() throws Exception {
    <span class="tok-comment">// TODO 8: tạo topic tên riêng với 6 partition</span>
    <span class="tok-comment">// TODO 9: chạy container và chờ gán partition xong rồi mới gửi</span>
    <span class="tok-comment">// TODO 10: gửi JSON thuần như Node.js, rồi dùng Awaitility chờ tới khi có dòng dữ liệu</span>
    throw new UnsupportedOperationException("TODO");
  }
  <span class="tok-comment">// Thêm các @Test đi kèm (mỗi test 1 topic UUID riêng) kiểm thứ tự theo key (v1 -&gt; v2), chống trùng idempotent và JSON hỏng -&gt; DLT</span>
}</code></pre>
</details>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Chỉ bật một nửa phần xử lý lỗi. DLT mà thiếu luật partition và serializer đúng sẽ sinh ra lỗi mới.</li>
  <li>Đặt concurrency bằng số partition trên mọi pod. Một nửa số luồng không có việc.</li>
  <li>Acknowledge trước khi ghi database. Sập ở giữa là mất sự kiện.</li>
  <li>Dựa vào <code>commitOffsetsIfNecessary()</code> khi <code>autoCommit: false</code>. Hãy gọi <code>commitOffsets</code> với offset kế tiếp.</li>
  <li>Để <code>idempotent</code> ở mặc định của KafkaJS. Gửi lại do lỗi mạng có thể làm trùng hoặc đảo thứ tự sự kiện của một lượt đặt.</li>
  <li>Chờ bằng <code>Thread.sleep</code> trong test. Máy CI chậm là test hỏng ngẫu nhiên.</li>
</ul>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Chạy đủ bốn đột biến đa ngôn ngữ trong chế độ CI:</strong> Chạy lần lượt <code>MUTATION=M1_LEGACY_PARTITIONER</code>, <code>MUTATION=M2_TYPE_HEADER_ON</code>, <code>MUTATION=M3_DROP_VERSION_GUARD</code> và <code>MUTATION=M4_SKIP_SIGTERM</code> với <code>node tests/polyglot-suite.ts</code> (trên Node &ge; 22.18; bản cũ hơn thêm cờ <code>--experimental-strip-types</code>). Ghi nhận kiểm tra nào rớt ở từng đột biến và để ý vì sao <code>M2_TYPE_HEADER_ON</code> kéo sập dây chuyền cả 3 kiểm tra (2, 3, 4) trong khi <code>M3_DROP_VERSION_GUARD</code> lặng lẽ lật <code>BK-601</code> ngược về <code>BOOKING_CREATED(v1)</code>!</li>
  <li><strong>Chủ động kích hoạt bẫy "bóc vỏ hành" ở Kiểm tra 2:</strong> Trong <code>01-khoi-dau-lab-6.mjs</code>, CHỈ bật <code>useDeadLetterRecoverer: true</code> và <code>retryStrategy: 'retryable-topic-non-blocking'</code> (giữ nguyên mọi trường còn lại của <code>SPRING_ERROR_DLT_CONFIG</code>) rồi chạy thử. Quan sát <code>lỗi_pDLT=2</code>, <code>hỏng_byte=1</code> và <code>ghi_đè_v1=1</code> lập tức trồi lên — thấy tận mắt vì sao bật DLT hay retry không chặn nửa vời lại nguy hiểm.</li>
  <li><strong>Diễn tập đa ngôn ngữ sống trên Docker:</strong> Bật cụm <code>apache/kafka:4.4.0</code> KRaft của bạn từ <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>, tạo sẵn <code>labflow.bookings</code> (6P), <code>labflow.bookings-retry-*</code> (6P) và <code>labflow.bookings-dlt</code> (6P cho <code>@RetryableTopic</code> — hoặc 3P nếu thử đường <code>DefaultErrorHandler</code> chặn dùng <code>partition = -1</code>), bắn một bản ghi JSON sạch từ Node.js KafkaJS (không <code>__TypeId__</code>) cùng một bản ghi JSON hỏng cú pháp, rồi xác minh dịch vụ Spring Boot xử lý gọn bản sạch còn byte hỏng rơi vào <code>labflow.bookings-dlt</code> mang đủ header <code>kafka_dlt-exception-fqcn</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy tệp khởi đầu <code>node chay/kafka-6-5-lab/01-khoi-dau-lab-6.mjs</code> và xác nhận cả 4 kiểm tra đều in <code>[FAIL]</code> (<code>0/4</code>).</li>
    <li>Chỉ sửa 4 khối <code>TODO</code> trong <code>01-khoi-dau-lab-6.mjs</code> cho tới khi cả 4 kiểm tra đều in <code>[PASS]</code> (<code>8.0/8.0</code>).</li>
    <li>Viết xong <code>tests/polyglot-suite.ts</code> rồi chạy trên <strong>Node &ge; 22.18</strong> (bản cũ hơn thêm cờ <code>--experimental-strip-types</code>) với đủ ba chế độ: <code>node tests/polyglot-suite.ts</code> (<code>6/6 PASS</code>), <code>MODE=unsafe node tests/polyglot-suite.ts</code> (<code>0/6 FAIL</code>), và <code>MUTATION=M2_TYPE_HEADER_ON node tests/polyglot-suite.ts</code> (<code>3/6 FAIL</code>).</li>
    <li>Áp Mốc dự án 6 vào kho mã đề tài đã đăng ký của bạn: nối một dịch vụ Spring Boot và một dịch vụ Node.js/TypeScript qua cùng topic, bổ sung tối thiểu một bài test tích hợp Testcontainers Kafka (dùng Awaitility / <code>waitUntil()</code> và cô lập topic), viết <code>docs/milestone-6-polyglot-services.md</code> + <code>docs/milestone-6-proof.txt</code>, rồi gắn tag <code>milestone-6</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-khoi-dau-lab-6.mjs</code> in <code>4/4 kiểm tra ĐẠT</code>, <code>tests/polyglot-suite.ts</code> in <code>6/6 kiểm tra hợp đồng đa ngôn ngữ ĐẠT</code> (<code>ĐẠT CHUẨN MỐC 6</code>) ở chế độ chuẩn đồng thời chặn <code>MODE=unsafe</code> và <code>MUTATION=M2_TYPE_HEADER_ON</code>, và kho mã của bạn đã gắn tag <code>milestone-6</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Polyglot Wire Contract (Hợp đồng dây mạng đa ngôn ngữ)</span><span class="v">Quy ước đóng gói JSON/Avro/Protobuf không phụ thuộc header riêng từng ngôn ngữ (tắt <code>__TypeId__</code> của Java) và đồng nhất hàm băm key (<code>DefaultPartitioner</code> &harr; <code>murmur2</code> Java).</span></div>
  <div class="kv"><span class="k">AckMode.MANUAL_IMMEDIATE (Chế độ xác nhận tay tức thì)</span><span class="v">Chế độ của Spring Kafka buộc mã listener tự gọi <code>ack.acknowledge()</code> sau khi ghi DB chắc chắn (kể cả bản ghi bỏ qua) cùng <code>enable.auto.commit=false</code>.</span></div>
  <div class="kv"><span class="k">ErrorHandlingDeserializer (Bộ giải tuần tự bọc lỗi)</span><span class="v">Lớp bọc của Spring Kafka bắt lỗi dữ liệu hỏng ngay trong <code>poll()</code> và trao byte gốc an toàn cho <code>DefaultErrorHandler</code> + DLT thay vì rơi vào vòng lặp crash.</span></div>
  <div class="kv"><span class="k">Non-Blocking Retry (Thử lại không chặn — <code>@RetryableTopic</code>)</span><span class="v">Đẩy bản ghi lỗi tạm thời sang chuỗi topic <code>-retry-*</code> để bản ghi sạch vẫn chảy trên partition chính — luôn phải đi kèm Version Guard và <code>FAIL_ON_ERROR</code>.</span></div>
  <div class="kv"><span class="k">DelegatingByTypeSerializer (Bộ tuần tự hoá phân nhánh theo kiểu)</span><span class="v">Serializer của Spring Kafka xếp <code>byte[].class</code> trước <code>Object.class</code> để byte gốc hỏng đi sang DLT nguyên vẹn song song với các DTO nghiệp vụ.</span></div>
  <div class="kv"><span class="k">Graceful Shutdown (Tắt êm khi nhận <code>SIGTERM</code>)</span><span class="v">Dừng vòng lặp <code>eachBatch</code> qua <code>!isRunning() || isStale()</code>, commit offset đã xử lý, gọi <code>consumer.disconnect()</code> (<code>LeaveGroup</code>), xả producer và đóng DB trong cửa sổ grace period của container.</span></div>
  <div class="kv"><span class="k">Runtime Boundary Validation (Kiểm định kiểu lúc chạy)</span><span class="v">Giải mã <code>Buffer | null</code> từ kiểu <code>unknown</code> trong TypeScript để xử lý Tombstone <code>null</code> và chặn prototype pollution hay nhầm kiểu mà phép ép <code>as</code> lúc biên dịch bỏ lọt.</span></div>
  <div class="kv"><span class="k">Append-Only Test Isolation (Cô lập test trên nhật ký chỉ-ghi-nối)</span><span class="v">Cấp topic/nhóm riêng (hoặc lọc <code>x-test-run-id</code>) cho từng bài test Testcontainers Kafka và kiểm bằng Awaitility / <code>waitUntil()</code> vì <code>@Transactional</code> không rollback được log Kafka.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Trong Spring Boot (6.1), luôn xử lý <code>CompletableFuture&lt;SendResult&gt;</code>, chỉ gửi sau khi DB commit qua <code>@TransactionalEventListener(AFTER_COMMIT)</code> để chặn sự kiện ma (nhớ rằng mẫu Transactional Outbox ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a> vẫn cần thiết để vá hẳn lỗi mất tin khi pod sập sau commit), căn <code>pods &times; concurrency &le; partitions</code>, siết <code>max.poll.records</code> dưới <code>max.poll.interval.ms</code>, ghép <code>enable.auto.commit=false</code> với <code>MANUAL_IMMEDIATE</code> (ack sau DB + ack đuôi bỏ qua), và tắt <code>use.type.headers</code> + bọc <code>ErrorHandlingDeserializer</code> để tương thích với Node.js.</li>
  <li>Về xử lý lỗi Spring (6.2), trên đường <code>DefaultErrorHandler</code> hãy gắn <code>DeadLetterPublishingRecoverer</code> trả <code>partition = -1</code> (khi listener chặn đẩy sang DLT ít partition hơn), <code>DelegatingByTypeSerializer</code> (<code>byte[]</code> trước) và phân loại ngoại lệ không retry; trên đường <code>@RetryableTopic</code> riêng biệt, hãy bảo vệ bằng Version Guard + <code>FAIL_ON_ERROR</code> + <code>autoCreateTopics="false"</code> và tạo sẵn cả <code>-retry-*</code> lẫn <code>-dlt</code> với &ge; 6 partition (vì <code>@RetryableTopic</code> dựng recoverer riêng mặc định dùng <code>cr.partition()</code> trừ khi bạn tuỳ biến recoverer factory — kiểm tra trong tài liệu phiên bản đang dùng), đồng thời giữ bật cắt header stacktrace cũ và lọc/chặn trần replay DLT.</li>
  <li>Trong Node.js KafkaJS (6.3), chọn <code>Partitioners.DefaultPartitioner</code> khớp murmur2 Java, bật <code>idempotent: true</code> (vì KafkaJS mặc định <code>false</code> khác Java &ge; 3.0), gom lô khi gửi, dùng <code>eachBatch</code> + <code>autoCommit: false</code> + gọi tường minh <code>consumer.commitOffsets()</code> (offset kế tiếp = <code>offset + 1</code>) + <code>heartbeat()</code> định kỳ, tắt êm <code>SIGTERM</code> ngắn hơn cửa sổ Docker, thoát khi <code>CRASH</code> không tự bật lại, và kiểm định <code>Buffer | null</code> từ <code>unknown</code>.</li>
  <li>Trong kiểm thử Testcontainers (6.4), chạy trên container KRaft thật (<code>apache/kafka:4.4.0</code> / <code>apache/kafka-native:4.4.0</code>), bỏ <code>Thread.sleep()</code> thay bằng Awaitility / <code>waitUntil()</code>, chặn cuộc đua khởi động <code>latest</code>, cô lập test trên nhật ký chỉ-ghi-nối, và chứng minh chất lượng bộ test bằng kiểm thử đột biến.</li>
  <li>Hoàn tất <strong>Mốc dự án 6</strong> (tag <code>milestone-6</code>) với cặp dịch vụ Spring Boot + Node.js nói chuyện sạch qua cùng topic và vượt qua toàn bộ bộ kiểm định CI.</li>
  <li>Bước tiếp theo: kiểm tra độ nắm vững Chương 6 tại <a href="/courses/kafka/learn?lessonSlug=kafka-6-6-quiz">Kiểm tra Chương 6 (6.6)</a>, rồi bước sang <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Chương 7 (Kafka Connect &amp; CDC)</a> để thay hẳn việc ghi kép bằng Debezium và mẫu Transactional Outbox.</li>
</ul>

<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Tài liệu chính thức về <code>KafkaTemplate</code>, <code>@KafkaListener</code>, <code>AckMode</code>, <code>DefaultErrorHandler</code>, <code>@RetryableTopic</code> và <code>DeadLetterPublishingRecoverer</code>.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟨</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức KafkaJS</span><span class="lc-sub">Hướng dẫn về <code>Partitioners.DefaultPartitioner</code>, <code>eachBatch</code>, <code>heartbeat()</code>, tắt êm và các sự kiện vòng đời consumer.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka Client for JavaScript (GitHub)</span><span class="lc-sub">Thư viện Node.js chính thức bọc <code>librdkafka</code> có API tương thích KafkaJS — nên so sánh hoạt động bảo trì trước khi chọn cho production.</span></span>
</a>
<a class="link-card" href="https://java.testcontainers.org/modules/kafka/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Testcontainers for Java — Module Kafka</span><span class="lc-sub">Hướng dẫn chính thức dùng <code>org.testcontainers.kafka.KafkaContainer</code> với ảnh <code>apache/kafka</code> và <code>apache/kafka-native</code> chế độ KRaft.</span></span>
</a>
<a class="link-card" href="https://testcontainers.com/modules/kafka/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Testcontainers Kafka Module (Đa ngôn ngữ / Node.js)</span><span class="lc-sub">Tài liệu chính thức dựng broker Kafka dùng-một-lần trong test Node.js (<code>@testcontainers/kafka</code>) và đường ống CI.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — Tự khởi động lại Kafka Consumer bị kẹt</span><span class="lc-sub">Tình huống production thật (2023) chứng minh kiểm tra sống phải đo tiến triển committed offset thay vì chỉ kiểm kết nối broker.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.6 — Chapter 6 quiz|||6.6 — Kiểm tra Chương 6",
      slug: "kafka-6-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 6 về Spring for Apache Kafka (KafkaTemplate, @KafkaListener, concurrency, AckMode, YAML, __TypeId__ và ErrorHandlingDeserializer), xử lý lỗi Spring (DefaultErrorHandler, DeadLetterPublishingRecoverer, DelegatingByTypeSerializer, @RetryableTopic, Version Guard và @DltHandler), Node.js với KafkaJS (event loop, DefaultPartitioner, eachBatch + heartbeat, tắt êm SIGTERM, CRASH và ranh giới TypeScript Buffer | null), cùng kiểm thử tích hợp Testcontainers Kafka KRaft, Awaitility/waitUntil, cô lập test và kiểm thử đột biến đa ngôn ngữ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.6 · Quiz</span>
<h2>Check whether wiring Kafka into Spring Boot, Node.js, and Testcontainers from Chapter 6 truly clicked</h2>
<p class="lead">Wiring Java and Node.js services into the same Kafka cluster is like two warehouse branches sharing one shipping ledger: if one branch writes addresses in a private shorthand, tosses damaged parcels without logging them, or locks the bay doors mid-shipment, orders scramble the moment real traffic hits. These eight code-review, incident-triage, and integration-testing scenarios follow Chapter 6 in exact order (Lessons 6.1–6.5). Answer from memory in 12 minutes without opening your notes — every missed question points straight to the lesson to tighten before Chapter 7 (Kafka Connect and PostgreSQL CDC).</p>

<div class="callout ok">
  <p><strong>Target: 7/8.</strong> Two Chapter 6 reflexes separate hobby demos from polyglot production services: (1) keeping cross-language wire contracts, failure recovery, and process shutdown disciplined across both Java and Node.js so one broken payload or rolling deploy never stalls or corrupts traffic; and (2) proving those invariants against a <em>real</em> Kafka broker in integration tests rather than trusting unit-test mocks or fixed sleeps.</p>
</div>

<h3>What interviewers ask &amp; how teams review Kafka clients at work</h3>
<p><strong>Interviewers often ask: Why can't Spring's <code>@Transactional</code> wrap a Kafka <code>send()</code> call?</strong> Because PostgreSQL and Kafka are two independent systems with no shared two-phase commit. Sending to Kafka before the database commits leaves a <em>phantom event</em> in Kafka if PostgreSQL rolls back; sending after commit risks losing the event if the pod crashes right after the DB commits. In production, teams make database writes and event publishing atomic using the Transactional Outbox pattern (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>).</p>

<div class="note-ct">
  <p><strong>At work — PR checklist for a Kafka client:</strong> Before merging a Spring Boot or Node.js Kafka PR, reviewers check four basics: (1) <em>Cross-service wire contract</em> — no tight Java-class coupling, compatible partitioning, and runtime payload validation at the consumer boundary; (2) <em>Failure &amp; DLT hygiene</em> — transient errors separated from permanent poison pills, dead-letter metrics/alerts wired, and safe replay controls; (3) <em>Shutdown &amp; liveness</em> — ordered drain on stop signals plus progress-based health monitoring (for example, in <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">Cloudflare's 24/01/2023 post</a>, Kubernetes liveness probes that only checked broker connectivity missed stuck consumers, so they switched to checking committed-offset/lag progress — a general liveness lesson, not a KafkaJS-specific issue); and (4) <em>Real-broker &amp; real-image verification</em> — integration tests against a real broker plus booting the actual built Docker image before deploy (on 18/08/2026, <code>cuongthai.com</code> hit ~7 minutes of 502 API downtime after building the backend with an Alpine/musl Dockerfile while the Prisma engine expected glibc — passing build/push green yet crashing on boot, the same class of risk when shipping native Node.js addons like <code>librdkafka</code>).</p>
</div>

<h3>Self-check before you start</h3>

<h4><a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1 — Spring for Apache Kafka</a></h4>
<ul>
  <li>Can you explain why setting <code>pods &times; concurrency</code> higher than the topic's partition count leaves threads idle?</li>
  <li>Do you know when manual offset acknowledgment conflicts with auto-commit, and why acknowledging <em>before</em> writing to PostgreSQL or skipping acknowledgment on duplicates causes trouble?</li>
  <li>Can you spot what breaks when a batch takes longer than the poll interval, when a Spring consumer reads plain Node.js JSON without type headers, or when malformed JSON arrives unwrapped?</li>
</ul>

<h4><a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2 — Error handling and retries in Spring</a></h4>
<ul>
  <li>Do you know why HTTP controller advice cannot catch Kafka listener exceptions, and what happens to failing records if you leave Spring's error handler without a dead-letter recoverer?</li>
  <li>Can you explain why a dead-letter topic with fewer partitions than the source topic fails when partition verification is disabled, and why raw poison bytes need a different serializer than normal JSON DTOs?</li>
  <li>Do you know the ordering trade-off of non-blocking retry topics, the trade-off behind DLT error strategies, and how to replay dead-letter records without header bloat or infinite loops?</li>
</ul>

<h4><a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3 — Node.js with KafkaJS</a></h4>
<ul>
  <li>Can you explain how KafkaJS's single event loop changes producer batching, long-running I/O heartbeats, and manual dead-letter routing (including <code>kafka_dlt-original-partition</code> and <code>kafka_dlt-original-offset</code> headers)?</li>
  <li>Do you know the safe shutdown sequence under a container stop grace period, and how to prevent a stopped consumer from lingering as a "healthy" pod (the same family of offset-progress liveness lesson as Cloudflare's 24/01/2023 post)?</li>
  <li>Can you explain why casting parsed JSON in TypeScript does not protect against <code>null</code> tombstones, wrong field types, or prototype-pollution keys at runtime?</li>
</ul>

<h4><a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4 — Testing with Testcontainers</a></h4>
<ul>
  <li>Do you know which wire-level bugs mocks miss, and why condition polling beats fixed sleep calls in integration suites?</li>
  <li>Can you explain the startup race under Spring's default <code>auto.offset.reset=latest</code> and KafkaJS's default <code>fromBeginning: false</code>, and how to make tests deterministic?</li>
  <li>Why can't database transaction rollback clean up a shared Kafka topic between tests, and how should tests isolate their records?</li>
</ul>

<h4><a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">Lesson 6.5 — Lab 6 &amp; Milestone 6</a></h4>
<ul>
  <li>How do mutation checks prove that a cross-language integration suite actually catches broken partitioning or dead-letter wiring?</li>
  <li>What maintenance, protocol, and Docker libc factors should you evaluate before picking a Kafka client library for a new Node.js service?</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — The two Chapter 6 blind spots that pass unit tests and fail on the first polyglot deploy.</strong> First, teams test Java and Node.js services in isolation with mocks: once both hit the same production topic, mismatched Java type headers, an older KafkaJS 1.x client (or someone explicitly configuring <code>LegacyPartitioner</code>), unvalidated runtime payloads, or missing dead-letter routing silently drop events, scramble per-key order, or stall partitions. Second, teams rely on fixed sleeps, unisolated shared topics, and default consumer startup offsets without waiting for readiness — producing flaky CI pipelines that hide real regressions until production.</p>
</div>

<h3>Chapter 6 recap map</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 6.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Spring for Apache Kafka</a></span>
    <span class="lz-d">Producer lifecycle and DB transaction boundary, listener concurrency and offset acknowledgment, YAML poll/delivery tuning, and cross-language JSON deserialization (Q1–Q2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 6.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Spring Error Handling &amp; Retries</a></span>
    <span class="lz-d">Error handlers, partition-safe and byte-safe dead-letter publishing, non-blocking retry topics vs per-key ordering, and safe DLT replay operations (Q3–Q4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 6.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Node.js with KafkaJS</a></span>
    <span class="lz-d">Single event-loop batching and heartbeats, cross-language partitioning and DLT headers, ordered graceful shutdown, anti-zombie monitoring, and runtime TypeScript boundaries (Q5–Q6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 6.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Testing with Testcontainers</a></span>
    <span class="lz-d">Real KRaft broker containers, condition polling instead of fixed sleeps, defeating startup offset races in Spring and KafkaJS, and append-only test isolation (Q7).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 6.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">Lab 6 &amp; Milestone 6</a></span>
    <span class="lz-d">Polyglot integration verification, mutation checks on the test suite itself, and Node.js client / Docker image readiness before <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1</a> (Q8).</span>
  </div>
</div>

<h3>What to do with your score</h3>
<table>
  <thead>
    <tr>
      <th>Score</th>
      <th>What it means</th>
      <th>Missed questions &rarr; Open lesson</th>
      <th>Next step</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>7–8 / 8</strong></td>
      <td>You can wire Spring Boot and Node.js services cleanly into one Kafka cluster, handle retries, DLTs, and shutdown safely, and back contracts with real Testcontainers suites.</td>
      <td>Skim the explanation of any single missed item.</td>
      <td>Move straight to <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Lesson 7.1 — Kafka Connect: Sources and Sinks</a>.</td>
    </tr>
    <tr>
      <td><strong>5–6 / 8</strong></td>
      <td>Your core client mental model is solid, but one or two sharp production mechanics (Spring serialization/DLT recovery, Node.js event-loop/shutdown boundaries, or async test isolation) need tightening.</td>
      <td>Q1–Q2 &rarr; <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">6.1</a> &middot; Q3–Q4 &rarr; <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">6.2</a> &middot; Q5–Q6 &rarr; <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">6.3</a> &middot; Q7–Q8 &rarr; <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">6.4</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">6.5</a></td>
      <td>Read the explanation for each missed question, reopen the matching lesson, and retake once.</td>
    </tr>
    <tr>
      <td><strong>0–4 / 8</strong></td>
      <td>Key application-layer guarantees have not clicked yet — Chapter 7 (CDC/Outbox) and Chapter 11 (the polyglot capstone) build directly on them.</td>
      <td>Review all lessons in order: Q1–Q2 (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">6.1</a>), Q3–Q4 (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">6.2</a>), Q5–Q6 (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">6.3</a>), Q7–Q8 (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">6.4</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">6.5</a>).</td>
      <td>Re-run the 4-station starter and Milestone 6 suite in <a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">Lab 6</a> before starting Chapter 7.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka — Reference Documentation</span><span class="lc-sub">Authoritative reference for KafkaTemplate, @KafkaListener, AckMode, ErrorHandlingDeserializer, DefaultErrorHandler, DeadLetterPublishingRecoverer, DelegatingByTypeSerializer, @RetryableTopic, and @DltHandler.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation</span><span class="lc-sub">API guide for Partitioners.DefaultPartitioner, sendBatch(), eachBatch(), heartbeat(), consumer.disconnect(), and consumer.events.CRASH / GROUP_JOIN.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka JavaScript Client (@confluentinc/kafka-javascript)</span><span class="lc-sub">Official Node.js client wrapping librdkafka with a KafkaJS-compatible API for cooperative rebalancing, static membership, and C++ throughput.</span></span>
</a>
<a class="link-card" href="https://java.testcontainers.org/modules/kafka/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Testcontainers for Java — Kafka Module</span><span class="lc-sub">Official documentation for org.testcontainers.kafka.KafkaContainer (apache/kafka KRaft images) and ConfluentKafkaContainer in Spring Boot integration tests.</span></span>
</a>
<a class="link-card" href="https://testcontainers.com/modules/kafka/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Testcontainers — Kafka Module (Multi-Language &amp; Node.js)</span><span class="lc-sub">Official multi-language hub linking @testcontainers/kafka for Node.js, Java, Go, and Python integration suites.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) — Intelligent, Automatic Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Real-world production lesson explaining why simple broker-connection liveness probes miss stuck consumers and why committed-offset progress must be monitored.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.6 · Kiểm tra</span>
<h2>Kiểm tra xem việc nối Kafka vào Spring Boot, Node.js và Testcontainers ở Chương 6 đã thực sự ngấm chưa</h2>
<p class="lead">Nối dịch vụ Java và Node.js vào chung một cụm Kafka giống như hai chi nhánh kho dùng chung một cuốn sổ giao vận: chỉ cần một bên ghi địa chỉ bằng ký hiệu riêng, vứt bưu kiện rách không ghi sổ hoặc khoá cửa khi hàng đang ra dở, mọi đơn hàng sẽ rối tung ngay khi lưu lượng thật đổ về. Tám câu hỏi tình huống duyệt mã (code review), chẩn đoán sự cố và kiểm thử tích hợp dưới đây đi đúng thứ tự Chương 6 (Bài 6.1–6.5). Hãy tự làm bằng trí nhớ trong 12 phút không mở ghi chú — mỗi câu sai sẽ trỏ thẳng về đúng bài cần chốt trước khi sang Chương 7 (Kafka Connect và CDC từ PostgreSQL).</p>

<div class="callout ok">
  <p><strong>Mục tiêu: 7/8 câu.</strong> Hai phản xạ Chương 6 phân biệt demo học tập với hệ thống đa ngôn ngữ chạy thật trên production (môi trường thật): (1) giữ kỷ luật hợp đồng dây mạng, phục hồi lỗi và tắt tiến trình êm ái trên cả Java lẫn Node.js để một bản ghi hỏng hay một đợt deploy cuốn chiếu không làm treo hoặc lệch dữ liệu; và (2) chứng minh các bất biến đó trên một broker Kafka <em>thật</em> bằng kiểm thử tích hợp thay vì tin vào mock hay lệnh ngủ cố định.</p>
</div>

<h3>Phỏng vấn thường hỏi &amp; Ở công ty làm thế nào</h3>
<p><strong>Phỏng vấn thường hỏi: Vì sao <code>@Transactional</code> của Spring không bao được lời gọi gửi Kafka?</strong> Vì PostgreSQL và Kafka là hai hệ thống độc lập, không có giao dịch hai pha chung. Gửi lên Kafka trước khi DB commit sẽ để lại <em>sự kiện ma</em> (phantom event) trên Kafka nếu PostgreSQL rollback; còn gửi sau commit lại có nguy cơ mất sự kiện nếu pod sập đúng lúc DB vừa commit xong. Trên production, các đội giải bài toán ghi DB + phát sự kiện nguyên tử bằng mẫu Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>).</p>

<div class="note-ct">
  <p><strong>Ở công ty làm thế nào — PR checklist cho Kafka client:</strong> Trước khi duyệt PR tích hợp Kafka trên Spring Boot hoặc Node.js, người duyệt thường rà bốn chốt: (1) <em>Hợp đồng dây mạng đa dịch vụ</em> — không buộc chặt tên lớp Java, hàm chia partition tương thích nhau và kiểm định dữ liệu lúc chạy ở biên consumer; (2) <em>Xử lý lỗi &amp; DLT gọn gàng</em> — tách rõ lỗi tạm thời với tin độc (poison pill), gắn metric/cảnh báo cho DLT và kiểm soát replay an toàn; (3) <em>Tắt êm &amp; kiểm tra sống</em> — xả đúng thứ tự khi nhận tín hiệu dừng kèm giám sát tiến độ đọc thực tế (ví dụ, trong <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">bài viết ngày 24/01/2023 của Cloudflare</a>, kiểm tra sống trên Kubernetes chỉ xem còn kết nối broker nên bỏ sót consumer bị kẹt, buộc họ đổi sang theo dõi tiến độ committed offset/lag — đây là bài học chung về liveness theo tiến độ offset, không phải sự cố riêng của KafkaJS); và (4) <em>Kiểm thử trên broker thật &amp; ảnh Docker thật</em> — chạy test tích hợp với broker thật đồng thời khởi chạy kiểm thử đúng ảnh Docker đã build trước khi deploy (ngày 18/08/2026, <code>cuongthai.com</code> từng chết API 502 khoảng 7 phút do dựng nhầm Dockerfile nền Alpine/musl cho engine Prisma bản glibc — build và đẩy ảnh đều xanh nhưng khởi động là crash liên hồi, đúng kiểu rủi ro khi đóng gói thư viện Node.js có phần native như <code>librdkafka</code>).</p>
</div>

<h3>Tự kiểm trước khi làm</h3>

<h4><a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1 — Spring for Apache Kafka</a></h4>
<ul>
  <li>Bạn giải thích được vì sao đặt <code>số pod &times; concurrency</code> vượt quá số partition của topic sẽ sinh ra luồng ngồi rảnh không?</li>
  <li>Bạn nắm rõ khi nào xác nhận offset thủ công xung đột với tự động commit, và vì sao gọi xác nhận <em>trước</em> khi ghi PostgreSQL hay quên xác nhận ở nhánh trùng đều gây sự cố không?</li>
  <li>Bạn nhận ra điều gì vỡ khi một lô xử lý lâu hơn giới hạn poll, khi consumer Spring đọc JSON thuần từ Node.js không mang header kiểu Java, hoặc khi JSON lỗi cú pháp đi vào mà chưa bọc lớp bắt lỗi không?</li>
</ul>

<h4><a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2 — Xử lý lỗi và thử lại trong Spring</a></h4>
<ul>
  <li>Bạn giải thích được vì sao bộ bắt lỗi HTTP controller không chặn được ngoại lệ trong Kafka listener, và chuyện gì xảy ra với bản ghi hỏng nếu để mặc định trình xử lý lỗi mà không gắn recoverer DLT không?</li>
  <li>Bạn hiểu vì sao DLT ít partition hơn topic gốc lại nổ lỗi khi tắt kiểm tra partition, và vì sao mảng byte hỏng cần bộ tuần tự hoá riêng so với DTO JSON thông thường không?</li>
  <li>Bạn nắm rõ đánh đổi về thứ tự khi dùng retry topic không chặn, đánh đổi của chiến lược xử lý lỗi trên DLT, và cách phát lại (replay) bản ghi DLT mà không làm phình header hay lặp vô tận không?</li>
</ul>

<h4><a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3 — Node.js với KafkaJS</a></h4>
<ul>
  <li>Bạn giải thích được mô hình một event loop của KafkaJS ảnh hưởng thế nào tới việc gom lô producer, giữ nhịp tim khi gặp I/O chậm và tự đẩy DLT kèm cặp header <code>kafka_dlt-original-partition</code> / <code>kafka_dlt-original-offset</code> khớp Spring không?</li>
  <li>Bạn nắm rõ trình tự tắt êm an toàn trong cửa sổ dừng của container và cách tránh để consumer đã chết vẫn nằm lại như pod "còn sống" (cùng họ bài học liveness theo tiến độ offset như bài Cloudflare 24/01/2023) không?</li>
  <li>Bạn giải thích được vì sao ép kiểu JSON trong TypeScript không chặn được tombstone <code>null</code>, sai kiểu trường hay khoá làm bẩn prototype lúc chạy thật không?</li>
</ul>

<h4><a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4 — Test với Testcontainers</a></h4>
<ul>
  <li>Bạn biết những lỗi tầng dây mạng nào bị mock bỏ lọt, và vì sao thăm dò theo điều kiện vượt trội hoàn toàn lệnh ngủ cố định trong bộ test tích hợp không?</li>
  <li>Bạn giải thích được cuộc đua khởi động dưới mặc định <code>auto.offset.reset=latest</code> của Spring và <code>fromBeginning: false</code> của KafkaJS, cùng cách làm bài test chạy ổn định không?</li>
  <li>Vì sao cơ chế rollback giao dịch DB không dọn được tin nhắn trên topic Kafka dùng chung giữa các test, và cần cô lập dữ liệu test ra sao?</li>
</ul>

<h4><a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">Bài 6.5 — Lab 6 &amp; Mốc dự án 6</a></h4>
<ul>
  <li>Kiểm thử đột biến (mutation check) chứng minh bằng cách nào rằng bộ test tích hợp đa ngôn ngữ thực sự bắt được lỗi chia partition hoặc đứt đường DLT?</li>
  <li>Bạn cần kiểm tra những yếu tố nào về bảo trì thư viện, giao thức cân bằng lại và libc trong ảnh Docker trước khi chọn client Kafka cho dịch vụ Node.js mới?</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Hai điểm mù Chương 6 hay qua lọt unit test nhưng nổ ngay trong lượt deploy đa ngôn ngữ đầu tiên.</strong> Thứ nhất, nhiều đội kiểm thử dịch vụ Java và Node.js tách rời bằng mock: tới khi cả hai nối vào chung một topic production, sự lệch pha về header kiểu Java, việc dùng bản KafkaJS cũ (1.x) hoặc ai đó cấu hình tường minh <code>LegacyPartitioner</code>, payload chưa kiểm định lúc chạy hay thiếu đường DLT sẽ âm thầm làm rơi sự kiện, xáo trộn thứ tự theo khoá hoặc làm kẹt cứng partition. Thứ hai, nhiều đội dựa vào lệnh ngủ cố định, topic dùng chung không cô lập và mặc định vị trí đọc lúc khởi động mà không đợi consumer sẵn sàng — tạo ra bộ CI chập chờn che lấp luôn lỗi thật cho tới tận lúc lên production.</p>
</div>

<h3>Ôn nhanh mạch Chương 6</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 6.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Spring for Apache Kafka</a></span>
    <span class="lz-d">Vòng đời producer và ranh giới giao dịch DB, độ đồng thời listener và xác nhận offset, tinh chỉnh poll/delivery trong YAML và giải tuần tự JSON đa ngôn ngữ (Câu 1–2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 6.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Xử lý lỗi &amp; Thử lại trong Spring</a></span>
    <span class="lz-d">Trình xử lý lỗi, đẩy DLT an toàn partition và an toàn byte, retry topic không chặn so với thứ tự theo key và vận hành replay DLT sạch sẽ (Câu 3–4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 6.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Node.js với KafkaJS</a></span>
    <span class="lz-d">Gom lô và nhịp tim trên một event loop, tương thích chia partition và header DLT, tắt êm đúng thứ tự, chống pod xác sống và ranh giới TypeScript lúc chạy (Câu 5–6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 6.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Test với Testcontainers</a></span>
    <span class="lz-d">Broker KRaft thật trong container, chờ theo điều kiện thay lệnh ngủ cố định, chặn cuộc đua khởi động trên Spring lẫn KafkaJS và cô lập test trên nhật ký chỉ-ghi-nối (Câu 7).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 6.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">Lab 6 &amp; Mốc dự án 6</a></span>
    <span class="lz-d">Kiểm định hợp đồng đa ngôn ngữ, kiểm thử đột biến lên chính bộ test và tiêu chí chọn thư viện Node.js / kiểm ảnh Docker thật trước khi sang <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1</a> (Câu 8).</span>
  </div>
</div>

<h3>Đọc điểm xong làm gì tiếp</h3>
<table>
  <thead>
    <tr>
      <th>Điểm số</th>
      <th>Ý nghĩa</th>
      <th>Câu sai &rarr; Mở bài</th>
      <th>Bước tiếp theo</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>7–8 / 8</strong></td>
      <td>Bạn đã đủ vững để nối dịch vụ Spring Boot và Node.js vào chung cụm Kafka, xử lý retry/DLT và tắt êm an toàn, đồng thời bảo vệ hợp đồng bằng bộ test Testcontainers thật.</td>
      <td>Xem nhanh phần giải thích của câu làm nhầm (nếu có).</td>
      <td>Chuyển thẳng sang <a href="/courses/kafka/learn?lessonSlug=kafka-7-1-connect">Bài 7.1 — Kafka Connect: nguồn và đích</a>.</td>
    </tr>
    <tr>
      <td><strong>5–6 / 8</strong></td>
      <td>Nắm được nguyên lý client chính của Chương 6, nhưng còn một hai chi tiết sắc ở môi trường thật (giải tuần tự/DLT trong Spring, event loop/tắt êm trong Node.js hay cô lập test bất đồng bộ) cần chốt lại.</td>
      <td>Câu 1–2 &rarr; <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">6.1</a> &middot; Câu 3–4 &rarr; <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">6.2</a> &middot; Câu 5–6 &rarr; <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">6.3</a> &middot; Câu 7–8 &rarr; <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">6.4</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">6.5</a></td>
      <td>Đọc kỹ giải thích từng câu sai, mở lại đúng bài tương ứng rồi làm lại một lượt.</td>
    </tr>
    <tr>
      <td><strong>0–4 / 8</strong></td>
      <td>Các chốt an toàn ở tầng ứng dụng chưa liền mạch — Chương 7 (CDC/Outbox) và Chương 11 (dự án cuối khoá đa ngôn ngữ) xây trực tiếp lên chúng.</td>
      <td>Ôn lần lượt toàn bộ: Câu 1–2 (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">6.1</a>), Câu 3–4 (<a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">6.2</a>), Câu 5–6 (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">6.3</a>), Câu 7–8 (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">6.4</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">6.5</a>).</td>
      <td>Chạy lại mã khởi đầu 4 trạm và bộ kiểm định Mốc 6 ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-5-lab">Lab 6</a> trước khi bắt đầu Chương 7.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tham chiếu Spring for Apache Kafka</span><span class="lc-sub">Nguồn gốc về KafkaTemplate, @KafkaListener, AckMode, ErrorHandlingDeserializer, DefaultErrorHandler, DeadLetterPublishingRecoverer, DelegatingByTypeSerializer, @RetryableTopic và @DltHandler.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức KafkaJS</span><span class="lc-sub">Hướng dẫn API về Partitioners.DefaultPartitioner, sendBatch(), eachBatch(), heartbeat(), consumer.disconnect() và consumer.events.CRASH / GROUP_JOIN.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka JavaScript Client (@confluentinc/kafka-javascript)</span><span class="lc-sub">Thư viện Node.js chính thức bọc librdkafka kèm API tương thích KafkaJS cho rebalance hợp tác, static membership và thông lượng C++.</span></span>
</a>
<a class="link-card" href="https://java.testcontainers.org/modules/kafka/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Testcontainers for Java — Module Kafka</span><span class="lc-sub">Tài liệu chính thức về org.testcontainers.kafka.KafkaContainer (ảnh apache/kafka KRaft) và ConfluentKafkaContainer cho test tích hợp Spring Boot.</span></span>
</a>
<a class="link-card" href="https://testcontainers.com/modules/kafka/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Testcontainers — Module Kafka (Đa ngôn ngữ &amp; Node.js)</span><span class="lc-sub">Trang trung tâm chính thức trỏ tới @testcontainers/kafka cho Node.js cùng các ngôn ngữ Java, Go và Python.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) — Tự khởi động lại thông minh cho Kafka consumer kẹt</span><span class="lc-sub">Bài học thực tế giải thích vì sao kiểm tra sống chỉ xem kết nối broker bỏ sót consumer bị treo và vì sao phải giám sát tiến độ committed offset.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In a Spring Boot PR for LabFlow's booking service on labflow.bookings (6 partitions, 2 pods), you spot three issues: (1) kafkaTemplate.send(...) is called fire-and-forget inside a @Transactional DB method before PostgreSQL commits, risking a phantom event (a record published to Kafka even if the DB rolls back); (2) @KafkaListener sets concurrency = \"6\" per pod; (3) YAML sets BOTH enable-auto-commit: true and listener.ack-mode: MANUAL_IMMEDIATE, and the listener calls ack.acknowledge() BEFORE writing to PostgreSQL while skipping ack on duplicate events. Which fix resolves ALL three?|||Trong một PR Spring Boot cho dịch vụ đặt phòng LabFlow trên labflow.bookings (6 partition, 2 pod), bạn thấy ba vấn đề: (1) gọi kafkaTemplate.send(...) kiểu bắn-rồi-quên trong phương thức DB @Transactional trước khi PostgreSQL commit, dễ sinh sự kiện ma (phantom event — bản ghi vẫn lên Kafka dù DB đã rollback); (2) @KafkaListener đặt concurrency = \"6\" mỗi pod; (3) YAML bật CẢ enable-auto-commit: true lẫn listener.ack-mode: MANUAL_IMMEDIATE, còn listener gọi ack.acknowledge() TRƯỚC khi ghi PostgreSQL và bỏ qua ack ở nhánh trùng. Phương án nào sửa đúng CẢ BA?",
            "options": [
              "(1) Keep send() inside @Transactional with .get() so DB rollback cancels Kafka; (2) keep concurrency = \"6\" so 12 threads split 6 partitions; (3) keep enable-auto-commit: true as backup and ack after DB writes|||(1) Giữ send() trong @Transactional kèm .get() để DB rollback tự rút tin Kafka; (2) giữ concurrency = \"6\" để 12 luồng chia 6 partition; (3) giữ enable-auto-commit: true dự phòng và gọi ack sau khi ghi DB",
              "(1) Handle CompletableFuture<SendResult> and use Transactional Outbox; (2) set concurrency = \"3\" per pod (2 x 3 = 6 <= 6); (3) set enable-auto-commit: false and call ack.acknowledge() AFTER DB commit and on skipped duplicates|||(1) Xử lý CompletableFuture<SendResult> và dùng Transactional Outbox; (2) đặt concurrency = \"3\" mỗi pod (2 x 3 = 6 <= 6); (3) đặt enable-auto-commit: false và gọi ack.acknowledge() SAU khi DB commit lẫn ở nhánh bỏ qua trùng",
              "(1) Handle CompletableFuture<SendResult> and use Outbox; (2) set concurrency = \"3\" per pod; (3) set enable-auto-commit: false, but call ack.acknowledge() BEFORE DB writes and skip ack on duplicate records|||(1) Xử lý CompletableFuture<SendResult> và dùng Outbox; (2) đặt concurrency = \"3\" mỗi pod; (3) đặt enable-auto-commit: false, nhưng gọi ack.acknowledge() TRƯỚC khi ghi DB và không gọi ack ở nhánh trùng",
              "(1) Create a new KafkaTemplate per HTTP request to isolate errors; (2) keep concurrency = \"6\" so Spring shares one partition across two threads; (3) use AckMode.BATCH with enable-auto-commit: true and ack after DB writes|||(1) Tạo mới KafkaTemplate theo từng HTTP request để cô lập lỗi; (2) giữ concurrency = \"6\" để Spring ghép hai luồng vào một partition; (3) dùng AckMode.BATCH kèm enable-auto-commit: true và ack sau khi ghi DB"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) Kafka does not participate in PostgreSQL's @Transactional — calling send() (even with .get()) before DB commit leaves a phantom event in Kafka if PostgreSQL rolls back (so A is wrong). Always attach failure handling to CompletableFuture<SendResult> and use the Transactional Outbox pattern (Lesson 7.3) for atomic DB + event publishing; never recreate KafkaProducer per request because KafkaTemplate reuses one thread-safe producer (so D is wrong). (2) Each concurrency thread owns its own KafkaConsumer, and each partition can be assigned to at most ONE consumer in the group. With 2 pods x concurrency=6 = 12 consumers on 6 partitions, 6 threads sit idle; set concurrency = \"3\" so 2 x 3 = 6 <= 6. (3) Spring Kafka disables enable.auto.commit by default to manage commits via AckMode; combining enable.auto.commit=true with MANUAL or MANUAL_IMMEDIATE throws IllegalStateException at container startup. Calling ack.acknowledge() BEFORE the DB write causes silent data loss on a crash (at-most-once), and omitting ack on skipped duplicate records at a batch tail leaves trailing offsets uncommitted (so C is wrong). Always ack AFTER persisting and on intentional duplicate/no-op branches.|||B đúng: (1) Kafka không tham gia giao dịch @Transactional của PostgreSQL — gọi send() (kể cả thêm .get()) trước khi DB commit sẽ để lại sự kiện ma (phantom event) trên Kafka nếu PostgreSQL rollback (nên A sai). Luôn gắn xử lý lỗi cho CompletableFuture<SendResult> và dùng mẫu Transactional Outbox (Bài 7.3) để ghi DB + phát sự kiện nguyên tử; cũng không tạo mới KafkaProducer theo từng request vì KafkaTemplate tái dùng một producer an toàn đa luồng (nên D sai). (2) Mỗi luồng concurrency sở hữu một KafkaConsumer riêng, và mỗi partition chỉ giao cho tối đa MỘT consumer trong nhóm. Với 2 pod x concurrency=6 = 12 consumer cho 6 partition thì 6 luồng ngồi rảnh; đặt concurrency = \"3\" để 2 x 3 = 6 <= 6. (3) Spring Kafka mặc định tắt enable.auto.commit để tự quản lý commit qua AckMode; bật đồng thời enable.auto.commit=true với MANUAL hoặc MANUAL_IMMEDIATE sẽ ném IllegalStateException lúc khởi động container. Gọi ack.acknowledge() TRƯỚC khi ghi DB làm mất tin âm thầm nếu pod sập (at-most-once), còn quên gọi ack ở nhánh bỏ qua trùng nằm cuối lô sẽ để sót offset chưa commit (nên C sai). Luôn gọi ack SAU khi ghi DB thành công và trên mọi nhánh chủ động bỏ qua."
          },
          {
            "question": "LabFlow's Spring Boot 3.x service consumes plain UTF-8 JSON from Node.js and also produces events on labflow.bookings. A YAML audit flags three bugs — two on the consumer and one separate bug on the service's producer side: (1) consumer max-poll-records: 500 with ~800 ms/record (400 s > default max.poll.interval.ms = 300 s); (2) consumer leaves use.type.headers: true (with no value.default.type), opens trusted.packages: \"*\", and uses raw JsonDeserializer without ErrorHandlingDeserializer; (3) producer sets delivery.timeout.ms: 20000 while request.timeout.ms is 30000 and linger.ms is 5. Which fix is right?|||Dịch vụ Spring Boot 3.x của LabFlow vừa đọc JSON UTF-8 thuần từ Node.js vừa tự phát sự kiện lên labflow.bookings. Kiểm toán YAML lộ ba lỗi — hai lỗi phía consumer và một lỗi riêng phía producer của dịch vụ: (1) consumer đặt max-poll-records: 500 với ~800 ms/bản ghi (400 giây > mặc định max.poll.interval.ms = 300 giây); (2) consumer để use.type.headers: true (không đặt value.default.type), mở trusted.packages: \"*\" và dùng thẳng JsonDeserializer không bọc ErrorHandlingDeserializer; (3) phía producer đặt delivery.timeout.ms: 20000 trong khi request.timeout.ms là 30000 và linger.ms là 5. Cách sửa nào đúng?",
            "options": [
              "(1) Keep max-poll-records: 500 because max.poll.interval.ms resets per record; (2) keep use.type.headers: true and make Node.js emit Java FQCN headers; (3) delivery.timeout.ms = 20000 is valid independently of request.timeout.ms|||(1) Giữ max-poll-records: 500 vì max.poll.interval.ms tự đặt lại sau từng bản ghi; (2) giữ use.type.headers: true và bắt Node.js gửi header tên lớp Java; (3) delivery.timeout.ms = 20000 hợp lệ vì độc lập với request.timeout.ms",
              "(1) Lower max-poll-records (e.g. 100 -> 80 s < 300 s); (2) keep trusted.packages: \"*\" with use.type.headers: true + ErrorHandlingDeserializer so any DTO decodes; (3) set delivery.timeout.ms >= linger.ms + request.timeout.ms|||(1) Hạ max-poll-records (vd 100 -> 80 giây < 300 giây); (2) giữ trusted.packages: \"*\" kèm use.type.headers: true + ErrorHandlingDeserializer để mọi DTO tự giải mã; (3) đặt delivery.timeout.ms >= linger.ms + request.timeout.ms",
              "(1) Lower max-poll-records (e.g. 100); (2) set use.type.headers: false + value.default.type (no \"*\") — raw JsonDeserializer then forwards bad JSON to CommonErrorHandler and rejects all-null DTOs; (3) set delivery.timeout.ms >= linger.ms + request.timeout.ms|||(1) Hạ max-poll-records (vd 100); (2) tắt use.type.headers: false + đặt value.default.type (bỏ \"*\") — JsonDeserializer trần sẽ tự đẩy JSON hỏng sang CommonErrorHandler và chặn DTO toàn null; (3) đặt delivery.timeout.ms >= linger.ms + request.timeout.ms",
              "(1) Lower max-poll-records (e.g. 100 -> 80 s < 300 s); (2) set use.type.headers: false + value.default.type (never \"*\"), wrap ErrorHandlingDeserializer, and validate required fields; (3) keep delivery.timeout.ms >= linger.ms + request.timeout.ms|||(1) Hạ max-poll-records (vd 100 -> 80 giây < 300 giây); (2) tắt use.type.headers: false + đặt value.default.type (cấm \"*\"), bọc ErrorHandlingDeserializer và tự kiểm trường bắt buộc; (3) giữ delivery.timeout.ms >= linger.ms + request.timeout.ms"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) max.poll.interval.ms measures the gap between two poll() calls for the ENTIRE batch — it does not reset per record (so A is wrong). With 500 x 800 ms = 400 s > 300 s, the broker evicts the consumer and triggers rebalance storms; lower max-poll-records (e.g. 100 -> ~80 s). (2) The primary reason to set use.type.headers=false + value.default.type is to decouple services from Java class names: leaving use.type.headers=true fails when BOTH __TypeId__ and value.default.type are missing (\"No type information in headers and no default type\"), and even WITH a default type, an unexpected __TypeId__ header from another producer can still force the wrong class — while trusted.packages: \"*\" lets forged headers instantiate untrusted classes (so B is wrong). Always wrap JsonDeserializer (JacksonJsonDeserializer in Spring Boot 4 / Spring Kafka 4.0) inside ErrorHandlingDeserializer so syntax errors reach CommonErrorHandler instead of crash-looping inside poll(), AND validate required fields because Jackson ignores unknown properties by default and can pass an all-null DTO to your listener (so C is wrong). (3) Separate from consumer lag, delivery.timeout.ms is a producer-side constraint (delivery.timeout.ms >= linger.ms + request.timeout.ms): Kafka throws ConfigException when KafkaProducer is created — in Spring Boot, the producer is instantiated lazily on the first send() call, not at app startup.|||D đúng: (1) max.poll.interval.ms đo khoảng cách giữa hai lần gọi poll() cho CẢ lô bản ghi — không đặt lại sau từng bản ghi (nên A sai). Với 500 x 800 ms = 400 giây > 300 giây, broker đá consumer khỏi nhóm gây bão rebalance; hạ max-poll-records (vd 100 -> ~80 giây). (2) Lý do chính để đặt use.type.headers=false + value.default.type là tách dịch vụ khỏi phụ thuộc vào tên lớp Java: để use.type.headers=true sẽ lỗi nếu thiếu cả header __TypeId__ lẫn value.default.type (\"No type information in headers and no default type\"); còn ngay cả khi đã có default type, header __TypeId__ lạ từ producer khác vẫn có thể ép sai kiểu — trong khi trusted.packages: \"*\" cho phép kẻ xấu giả mạo header khởi tạo lớp ngoài ý muốn (nên B sai). Luôn bọc JsonDeserializer (JacksonJsonDeserializer trên Spring Boot 4 / Spring Kafka 4.0) trong ErrorHandlingDeserializer để JSON vỡ cú pháp tới được CommonErrorHandler thay vì kẹt lặp trong poll(), ĐỒNG THỜI tự validate trường bắt buộc vì Jackson mặc định bỏ qua trường lạ nên có thể dựng DTO toàn null (nên C sai). (3) Tách riêng với lỗi lag consumer, delivery.timeout.ms là lỗi phía producer của dịch vụ (bắt buộc delivery.timeout.ms >= linger.ms + request.timeout.ms): Kafka ném ConfigException ngay khi KafkaProducer được tạo — với Spring Boot, producer thường được khởi tạo lười ở lần gọi send() đầu tiên chứ không phải lúc khởi động app."
          },
          {
            "question": "Reviewing Spring Kafka error handling on labflow.bookings (6 partitions), you find three bugs: (1) the team relied on @RestControllerAdvice and wired no recoverer into DefaultErrorHandler, so failed records vanish after default FixedBackOff(0L, 9L) and InvalidBookingPayloadException is retried 9 times; (2) labflow.bookings-dlt has only 3 partitions and someone added recoverer.setVerifyPartition(false), failing DLT sends from partitions 3..5; (3) the recoverer shares the normal JsonSerializer KafkaTemplate, Base64-encoding raw byte[] poison pills (malformed records that fail deserialization). What fixes ALL three?|||Duyệt cấu hình xử lý lỗi Spring Kafka trên labflow.bookings (6 partition), bạn thấy ba lỗi: (1) đội dựa vào @RestControllerAdvice và không gắn recoverer cho DefaultErrorHandler khiến bản ghi biến mất sau mặc định FixedBackOff(0L, 9L) còn InvalidBookingPayloadException bị retry 9 lần; (2) labflow.bookings-dlt chỉ có 3 partition nhưng ai đó thêm recoverer.setVerifyPartition(false), làm nổ lỗi đẩy DLT từ partition 3..5; (3) recoverer dùng chung KafkaTemplate JsonSerializer khiến mảng byte[] từ tin độc (poison pill — bản ghi hỏng giải tuần tự) bị mã hoá Base64. Phương án nào sửa đủ CẢ BA?",
            "options": [
              "(1) Wire DeadLetterPublishingRecoverer + backoff + addNotRetryableExceptions; (2) drop setVerifyPartition(false) and match 6 DLT partitions or return partition = -1; (3) add retryDltKafkaTemplate with DelegatingByTypeSerializer (LinkedHashMap: byte[] before Object, assignable=true) and keep @Primary on the main template|||(1) Gắn DeadLetterPublishingRecoverer + backoff + addNotRetryableExceptions; (2) bỏ setVerifyPartition(false), tạo DLT 6 partition hoặc trả partition = -1; (3) tách retryDltKafkaTemplate dùng DelegatingByTypeSerializer (LinkedHashMap: byte[] trước Object, assignable=true) và giữ @Primary cho template chính",
              "(1) Use @ControllerAdvice so Spring MVC catches @KafkaListener errors and sends them to DLT; (2) keep setVerifyPartition(false) so Spring hashes partitions 3..5 onto DLT 0..2; (3) keep JsonSerializer because DeserializationException converts raw bytes into UTF-8 JSON|||(1) Dùng @ControllerAdvice để Spring MVC bắt lỗi @KafkaListener rồi đẩy DLT; (2) giữ setVerifyPartition(false) để Spring băm partition 3..5 về DLT 0..2; (3) giữ JsonSerializer vì DeserializationException đã chuyển byte thô thành JSON UTF-8",
              "(1) Wire DeadLetterPublishingRecoverer + backoff + addNotRetryableExceptions; (2) keep setVerifyPartition(false) because default verifyPartition=true throws whenever DLT has fewer partitions; (3) use DelegatingByTypeSerializer with a HashMap placing Object.class before byte[].class|||(1) Gắn DeadLetterPublishingRecoverer + backoff + addNotRetryableExceptions; (2) giữ setVerifyPartition(false) vì mặc định verifyPartition=true ném lỗi khi DLT ít partition hơn; (3) dùng DelegatingByTypeSerializer với HashMap đặt Object.class trước byte[].class",
              "(1) Wire DeadLetterPublishingRecoverer + backoff + addNotRetryableExceptions; (2) match 6 DLT partitions or return partition = -1; (3) switch the single global KafkaTemplate to ByteArraySerializer everywhere so normal BookingEvent producers also publish raw bytes|||(1) Gắn DeadLetterPublishingRecoverer + backoff + addNotRetryableExceptions; (2) tạo DLT 6 partition hoặc trả partition = -1; (3) đổi KafkaTemplate duy nhất toàn ứng dụng sang ByteArraySerializer để cả producer BookingEvent thường cũng gửi byte thô"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) @RestControllerAdvice / @ControllerAdvice only intercept Spring MVC HTTP handlers, never @KafkaListener threads (so B is wrong). Without a recoverer, DefaultErrorHandler logs and skips exhausted records after default FixedBackOff(0L, 9L), silently losing data. Wire DeadLetterPublishingRecoverer, backoff, and addNotRetryableExceptions(InvalidBookingPayloadException.class) so permanent validation errors go straight to DLT with 0 wasted retries. (2) By default DeadLetterPublishingRecoverer preserves cr.partition() with verifyPartition=true (logging a WARN and falling back to partition -1 if the DLT lacks that partition). Calling setVerifyPartition(false) disables that safety check, causing sends from partitions 3..5 onto a 3-partition DLT to fail (so C has it backwards). Fix by matching 6 DLT partitions or returning new TopicPartition(cr.topic() + \"-dlt\", -1) in destinationResolver. (3) When ErrorHandlingDeserializer wraps bad bytes in DeserializationException, DeadLetterPublishingRecoverer extracts the raw byte[]; sending byte[] through JsonSerializer Base64-encodes it. Declare a dedicated retryDltKafkaTemplate with new DelegatingByTypeSerializer(delegates, true) using a LinkedHashMap putting byte[].class -> ByteArraySerializer BEFORE Object.class -> JsonSerializer (with assignable=true, Object.class first would capture byte[]!), and keep @Primary on the regular KafkaTemplate so normal producers keep working (so D is wrong).|||A đúng: (1) @RestControllerAdvice / @ControllerAdvice chỉ chặn lỗi tầng HTTP MVC, không áp cho luồng @KafkaListener (nên B sai). Nếu không gắn recoverer, DefaultErrorHandler mặc định dùng FixedBackOff(0L, 9L) rồi chỉ log và bỏ qua, làm mất tin âm thầm. Phải gắn DeadLetterPublishingRecoverer, backoff và addNotRetryableExceptions(InvalidBookingPayloadException.class) để lỗi dữ liệu vĩnh viễn đi thẳng DLT với 0 lượt retry thừa. (2) Mặc định DeadLetterPublishingRecoverer giữ cr.partition() kèm verifyPartition=true (tự ghi WARN và đổi sang partition -1 nếu DLT thiếu partition). Gọi setVerifyPartition(false) lại tắt chốt kiểm đó, khiến lệnh đẩy từ partition 3..5 sang DLT 3 partition bị nổ lỗi (nên C nói ngược). Hãy tạo DLT đủ 6 partition hoặc trả new TopicPartition(cr.topic() + \"-dlt\", -1) trong destinationResolver. (3) Khi ErrorHandlingDeserializer gói byte hỏng vào DeserializationException, DeadLetterPublishingRecoverer rút mảng byte[] gốc đẩy sang DLT; đi qua JsonSerializer mảng byte[] sẽ bị mã hoá Base64. Hãy tách bean retryDltKafkaTemplate dùng new DelegatingByTypeSerializer(delegates, true) với LinkedHashMap đặt byte[].class -> ByteArraySerializer TRƯỚC Object.class -> JsonSerializer (đặt Object.class trước khi assignable=true sẽ khớp luôn byte[]!), và giữ @Primary cho KafkaTemplate chính để các producer bình thường không bị ảnh hưởng (nên D sai)."
          },
          {
            "question": "LabFlow switches its notification consumer to @RetryableTopic to avoid Head-of-Line Blocking (one failing record stalling healthy bookings behind it). Three review issues arise: (1) the team wants 4 total tries (1 original + 3 retries), yet a retried BK-701 v1 event returns 10 s later and overwrites a newer v2 state in PostgreSQL; (2) autoCreateTopics is \"true\", dltStrategy stays ALWAYS_RETRY_ON_ERROR, and @DltHandler throws when Slack is down; (3) someone set setStripPreviousExceptionHeaders(false) (or a custom replay tool skips stripping old kafka_dlt-* headers), bloating headers to ~25 KB after 5 replay cycles while permanent errors replay forever. What is the right production setup?|||LabFlow đổi consumer thông báo sang @RetryableTopic để gỡ tắc nghẽn đầu hàng (Head-of-Line Blocking — một bản ghi lỗi làm đứng cả hàng đặt phòng sạch phía sau). Ba vấn đề nảy sinh lúc duyệt mã: (1) đội muốn tổng 4 lần chạy (1 gốc + 3 retry), nhưng sự kiện v1 của BK-701 quay lại từ retry topic sau 10 giây lại ghi đè ngược trạng thái v2 mới hơn trong PostgreSQL; (2) autoCreateTopics vẫn là \"true\", dltStrategy giữ ALWAYS_RETRY_ON_ERROR và @DltHandler ném lỗi khi Slack sập; (3) ai đó tắt setStripPreviousExceptionHeaders(false) (hoặc công cụ replay tự dựng quên xoá header kafka_dlt-* cũ), làm header phình lên ~25 KB sau 5 vòng còn lỗi vĩnh viễn bị replay vô tận. Cấu hình production nào đúng?",
            "options": [
              "(1) Set attempts = \"3\" (matching FixedBackOff 3L) and skip Version Guard because @RetryableTopic keeps per-key order; (2) set autoCreateTopics = \"false\", FAIL_ON_ERROR, and lightweight @DltHandler; (3) keep header stripping + filter kafka_dlt-exception-fqcn + cap x-replay-count|||(1) Đặt attempts = \"3\" (như FixedBackOff 3L) và bỏ Version Guard vì @RetryableTopic tự giữ thứ tự theo key; (2) đặt autoCreateTopics = \"false\", FAIL_ON_ERROR và @DltHandler nhẹ; (3) giữ dọn header + lọc kafka_dlt-exception-fqcn + trần x-replay-count",
              "(1) Set attempts = \"4\" and add a Version Guard (incomingVersion > currentVersion); (2) keep autoCreateTopics = \"true\" and ALWAYS_RETRY_ON_ERROR so @DltHandler keeps retrying Slack alerts until they succeed; (3) replay all DLT records without filtering kafka_dlt-exception-fqcn or capping x-replay-count|||(1) Đặt attempts = \"4\" và thêm Version Guard (incomingVersion > currentVersion); (2) giữ autoCreateTopics = \"true\" và ALWAYS_RETRY_ON_ERROR để @DltHandler thử lại cảnh báo Slack tới khi xong; (3) replay toàn bộ DLT không cần lọc kafka_dlt-exception-fqcn hay trần x-replay-count",
              "(1) Set attempts = \"4\" + Version Guard (incomingVersion > currentVersion); (2) autoCreateTopics = \"false\", FAIL_ON_ERROR (accepts DLT loss if handler throws, so keep @DltHandler lightweight/non-throwing + metrics/alerts); (3) don't disable header stripping + filter kafka_dlt-exception-fqcn + cap x-replay-count|||(1) Đặt attempts = \"4\" + Version Guard (incomingVersion > currentVersion); (2) autoCreateTopics = \"false\", FAIL_ON_ERROR (chấp nhận mất bản ghi DLT nếu handler hỏng nên @DltHandler phải nhẹ/không ném lỗi + metric/cảnh báo); (3) không tắt dọn header + lọc kafka_dlt-exception-fqcn + trần x-replay-count",
              "(1) Set attempts = \"4\" and raise backoff to 10 min instead of adding a Version Guard; (2) set autoCreateTopics = \"false\" and FAIL_ON_ERROR with a non-throwing @DltHandler + metrics; (3) keep setStripPreviousExceptionHeaders(false) so every replay round preserves all 25 KB of stacktraces|||(1) Đặt attempts = \"4\" và tăng backoff lên 10 phút thay vì thêm Version Guard; (2) đặt autoCreateTopics = \"false\" và FAIL_ON_ERROR kèm @DltHandler không ném lỗi + metric; (3) giữ setStripPreviousExceptionHeaders(false) để mỗi vòng replay giữ đủ 25 KB stacktrace"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) Watch the off-by-one rule: FixedBackOff(..., 3L) counts RETRIES (1 + 3 = 4 total), while @RetryableTopic(attempts = \"4\") counts TOTAL attempts (attempts = \"3\" only runs 3 times total, so A is wrong). Non-blocking retry topics remove Head-of-Line Blocking by moving v1 off the main partition, sacrificing strict per-key order — raising backoff to 10 minutes only makes v1 even more likely to arrive AFTER v2 and overwrite it (so D is wrong). Always pair @RetryableTopic with a Version Guard (incomingVersion > currentVersion). (2) In production, pre-create retry/DLT topics via IaC with autoCreateTopics = \"false\" and pass kafkaTemplate = \"retryDltKafkaTemplate\". Know the dltStrategy trade-off: ALWAYS_RETRY_ON_ERROR is safer for retaining DLT records on transient handler failures, but loops endlessly on a broken handler (so B is wrong when Slack throws blindly); FAIL_ON_ERROR avoids infinite DLT loops at the cost of dropping/skipping a DLT record if @DltHandler throws — therefore @DltHandler MUST stay lightweight and non-throwing (log + Micrometer metric + alerts on DLT volume). (3) Modern Spring Kafka already enables stripPreviousExceptionHeaders by default — header bloat (~25 KB across 5 cycles) happens when someone explicitly turns it off (false) or builds a custom replay tool that forgets to strip old kafka_dlt-* headers. Keep stripping enabled / strip in the replay tool, filter replay by transient kafka_dlt-exception-fqcn, and enforce an x-replay-count cap.|||C đúng: (1) Nhớ quy tắc lệch-1: FixedBackOff(..., 3L) đếm số lần THỬ LẠI (1 + 3 = 4 lần tổng), còn @RetryableTopic(attempts = \"4\") đếm TỔNG số lần chạy (attempts = \"3\" chỉ chạy 3 lần, nên A sai). Retry topic không chặn gỡ tắc nghẽn đầu hàng bằng cách nhấc v1 khỏi partition chính nên đánh đổi thứ tự theo key — tăng backoff lên 10 phút chỉ càng chắc chắn v1 tới SAU v2 và ghi đè ngược (nên D sai). Luôn ghép @RetryableTopic với chốt phiên bản Version Guard (incomingVersion > currentVersion). (2) Trên production, tạo sẵn topic retry/DLT qua IaC với autoCreateTopics = \"false\" và truyền kafkaTemplate = \"retryDltKafkaTemplate\". Hiểu rõ đánh đổi của dltStrategy: ALWAYS_RETRY_ON_ERROR an toàn hơn cho dữ liệu khi handler gặp lỗi tạm thời, nhưng sẽ lặp vô tận nếu handler hỏng kéo dài (nên B sai khi để Slack ném lỗi tự do); còn FAIL_ON_ERROR tránh lặp vô tận nhưng chấp nhận bỏ mất bản ghi DLT nếu @DltHandler ném lỗi — vì thế @DltHandler BẮT BUỘC phải nhẹ, không ném lỗi và đi kèm metric + cảnh báo DLT. (3) Spring Kafka hiện đại vốn đã bật mặc định stripPreviousExceptionHeaders — header chỉ phình (~25 KB sau 5 vòng) khi ai đó tắt về false hoặc viết công cụ replay tự dựng quên xoá header kafka_dlt-* cũ. Giữ nguyên dọn header / xoá trong tool replay, lọc theo kafka_dlt-exception-fqcn lỗi tạm thời và chặn trần x-replay-count."
          },
          {
            "question": "LabFlow's Node.js worker (labflow-iot-worker, KafkaJS) shares labflow.bookings with Spring Boot, and staging logs expose three bugs: (1) an older KafkaJS 1.x config (or explicit Partitioners.LegacyPartitioner) sends the same bookingId to a different partition than Java's murmur2, while the producer awaits send({ messages: [one] }) 24 times in a loop assuming a background linger.ms thread; (2) one slow 35 s external API call exceeds sessionTimeout (30 s), causing eviction and duplicates; (3) a malformed JSON poison pill (unprocessable record) crashes the handler repeatedly with no DLT route. Which fix solves ALL three?|||Dịch vụ Node.js của LabFlow (labflow-iot-worker dùng KafkaJS) dùng chung labflow.bookings với Spring Boot, và log staging lộ ba lỗi: (1) cấu hình bản KafkaJS cũ (1.x) hoặc ai đó ghi tường minh Partitioners.LegacyPartitioner đưa cùng bookingId sang partition khác hàm murmur2 của Java, đồng thời producer gọi await send({ messages: [one] }) 24 lần trong vòng lặp vì tưởng có luồng nền linger.ms; (2) một lời gọi API ngoài chậm 35 giây vượt sessionTimeout (30 giây) khiến consumer bị đá và xử lý trùng; (3) một tin độc (poison pill — bản ghi JSON hỏng không đọc được) làm handler crash lặp lại liên tục mà không có luồng DLT. Cách sửa nào khắc phục đủ CẢ BA?",
            "options": [
              "(1) Keep LegacyPartitioner and pass lingerMs: 5 so KafkaJS spawns a background batching thread; (2) raise sessionTimeout to 600000 ms so slow calls never need heartbeat(); (3) enable KafkaJS's built-in DefaultErrorHandler to auto-route poison pills to DLT|||(1) Giữ LegacyPartitioner và truyền lingerMs: 5 để KafkaJS mở luồng nền gom lô; (2) nâng sessionTimeout lên 600000 ms để tác vụ chậm khỏi cần heartbeat(); (3) bật DefaultErrorHandler có sẵn của KafkaJS để tự đẩy tin độc sang DLT",
              "(1) Use Partitioners.DefaultPartitioner (KafkaJS 2.x default, Java murmur2-compatible) + acks: -1 and batch via messages in send()/sendBatch(); (2) add I/O timeouts + finally-cleaned setInterval(() => heartbeat(), ...); (3) manually publish poison pills to labflow.bookings-dlt with Spring-compatible kafka_dlt-* headers, then advance the offset|||(1) Dùng Partitioners.DefaultPartitioner (mặc định KafkaJS 2.x, khớp murmur2 Java) + acks: -1 và gom mảng messages trong send()/sendBatch(); (2) đặt timeout I/O + setInterval(() => heartbeat(), ...) dọn trong finally; (3) tự đẩy tin độc sang labflow.bookings-dlt kèm header kafka_dlt-* khớp Spring rồi tiến offset",
              "(1) Use Partitioners.DefaultPartitioner + acks: -1 and batch with sendBatch(); (2) run a synchronous 35 s CPU loop while KafkaJS's background thread sends heartbeats; (3) publish poison pills to labflow.bookings-dlt without committing the source offset so Kafka remembers the error|||(1) Dùng Partitioners.DefaultPartitioner + acks: -1 và gom lô bằng sendBatch(); (2) chạy vòng lặp CPU đồng bộ 35 giây trong lúc luồng nền KafkaJS tự gửi heartbeat; (3) đẩy tin độc sang labflow.bookings-dlt nhưng không commit offset nguồn để Kafka nhớ lỗi",
              "(1) Use Partitioners.DefaultPartitioner with acks: 0 and keep awaiting send() per record because the event loop auto-batches; (2) switch to eachBatch because it disables sessionTimeout; (3) swallow JSON errors in catch without publishing to DLT|||(1) Dùng Partitioners.DefaultPartitioner với acks: 0 và giữ await send() từng tin vì event loop tự gom lô; (2) đổi sang eachBatch vì eachBatch tắt hẳn sessionTimeout; (3) nuốt lỗi JSON trong catch mà không đẩy sang DLT"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) KafkaJS 2.x already defaults to murmur2-compatible partitioning (Partitioners.DefaultPartitioner) matching Java's KafkaProducer; partition mismatches happen only on legacy KafkaJS 1.x or when someone explicitly configures Partitioners.LegacyPartitioner. Pair DefaultPartitioner with acks: -1 (acks=all). Because KafkaJS runs in pure JS on one event loop with NO background linger.ms thread, awaiting send() once per record triggers 24 separate network round trips (so A and D are wrong) — explicitly group records into messages arrays in send()/sendBatch(). (2) KafkaJS also has NO background heartbeat thread (a blocking CPU loop stalls heartbeats too, so C is wrong, and eachBatch does not disable sessionTimeout). Put explicit timeouts on external I/O and invoke heartbeat() via setInterval cleaned up in finally (raising sessionTimeout to 10 minutes only delays real crash detection). (3) KafkaJS has no built-in Spring DefaultErrorHandler: classify non-retryable poison pills in your handler, publish them to labflow.bookings-dlt (encoding kafka_dlt-original-partition as 4-byte Int32BE and kafka_dlt-original-offset as 8-byte BigInt64BE to match Spring tools), then resolve/commit the offset so healthy messages keep moving.|||B đúng: (1) Mặc định KafkaJS 2.x (Partitioners.DefaultPartitioner) vốn đã dùng hàm băm murmur2 tương thích client Java; lệch partition chỉ xảy ra khi dùng bản KafkaJS cũ (1.x) hoặc ai đó cấu hình tường minh Partitioners.LegacyPartitioner. Ghép DefaultPartitioner với acks: -1 (acks=all). Vì KafkaJS viết thuần JS trên một event loop và KHÔNG có luồng nền linger.ms, chờ await send() từng bản ghi tạo ra 24 lượt gọi mạng riêng (nên A và D sai) — hãy chủ động gom mảng messages trong send()/sendBatch(). (2) KafkaJS cũng KHÔNG có luồng nền gửi nhịp tim (vòng lặp CPU đồng bộ sẽ làm đóng băng heartbeat, nên C sai, và eachBatch không hề tắt sessionTimeout). Đặt timeout tường minh cho I/O ngoài và gọi heartbeat() định kỳ bằng setInterval dọn trong finally (tăng sessionTimeout lên 10 phút chỉ làm chậm phát hiện consumer chết thật). (3) KafkaJS không có sẵn DefaultErrorHandler như Spring: bạn phải tự phân loại tin độc trong handler, đẩy sang labflow.bookings-dlt (mã hoá kafka_dlt-original-partition kiểu Int32BE 4 byte và kafka_dlt-original-offset kiểu BigInt64BE 8 byte khớp công cụ Spring), rồi resolve/commit vượt offset để tin sạch phía sau chạy tiếp."
          },
          {
            "question": "During a rolling deploy of labflow-iot-worker (Docker stop grace period = 10 s), three incidents happen: (a) on SIGTERM, eachBatch (autoCommit: false) ignores isRunning()/isStale(), closes PostgreSQL before consumer.disconnect(), and gets SIGKILLed (exit 137) at 10 s; (b) when consumer.events.CRASH fires with payload.restart === false, the process stays up as a zombie pod (HTTP /health still returns 200 while Kafka lag grows); (c) TypeScript writes JSON.parse(msg.value!.toString()) as BookingEvent, crashing on null tombstones and letting string amounts or __proto__ keys through. Which redesign fixes ALL three?|||Trong đợt deploy cuốn chiếu của labflow-iot-worker (cửa sổ dừng Docker = 10 giây), ba sự cố xảy ra: (a) khi nhận SIGTERM, eachBatch (autoCommit: false) bỏ qua isRunning()/isStale(), đóng PostgreSQL trước consumer.disconnect() rồi bị SIGKILL (mã 137) ở giây thứ 10; (b) khi consumer.events.CRASH bắn với payload.restart === false, tiến trình vẫn sống như một pod xác sống (zombie pod — HTTP /health vẫn trả 200 trong lúc Kafka lag tăng mãi); (c) TypeScript viết JSON.parse(msg.value!.toString()) as BookingEvent, bị crash khi gặp tombstone null và để lọt số tiền dạng chuỗi hay khoá __proto__. Thiết kế nào sửa đúng CẢ BA?",
            "options": [
              "(a) Guard SIGTERM, use .unref() timer < 10 s, break on !isRunning() || isStale() + commit offset + 1, disconnect consumer -> producer -> DB; (b) exit 1 on CRASH (!restart) + track offset progress; (c) handle Buffer | null, validate unknown (block __proto__), use assertNever|||(a) Khoá SIGTERM, hẹn giờ .unref() < 10 giây, break khi !isRunning() || isStale() + commit offset + 1, ngắt consumer -> producer -> DB; (b) thoát mã 1 khi CRASH (!restart) + theo dõi offset; (c) xử lý Buffer | null, kiểm unknown (chặn __proto__), dùng assertNever",
              "(a) Close PostgreSQL first on SIGTERM then call process.exit(0) immediately without awaiting consumer.disconnect() or LeaveGroup; (b) keep HTTP /health returning 200 after CRASH (restart=false) because KafkaJS reconnects in the background; (c) enable TypeScript strict: true so the compiler blocks null tombstones and __proto__ at runtime|||(a) Đóng PostgreSQL trước khi nhận SIGTERM rồi gọi process.exit(0) ngay không chờ consumer.disconnect() hay LeaveGroup; (b) giữ HTTP /health trả 200 sau CRASH (restart=false) vì KafkaJS âm thầm nối lại ở nền; (c) bật strict: true của TypeScript để trình biên dịch chặn tombstone null và __proto__ lúc chạy",
              "(a) Disconnect consumer -> producer -> DB with a 30 s force-exit timer (without .unref()) so Node never exits early; (b) ignore consumer.events.CRASH because HTTP /health catches stuck consumers; (c) change as BookingEvent to as unknown as BookingEvent to prevent runtime type confusion|||(a) Ngắt consumer -> producer -> DB kèm hẹn giờ cưỡng bức 30 giây (không gọi .unref()) để Node không thoát sớm; (b) bỏ qua consumer.events.CRASH vì HTTP /health đủ phát hiện consumer kẹt; (c) đổi as BookingEvent thành as unknown as BookingEvent để chống nhầm kiểu lúc chạy",
              "(a) Guard duplicate SIGTERM, break on !isRunning() || isStale(), commit offset + 1, and disconnect consumer -> producer -> DB; (b) on CRASH (restart=false) exit with code 0 so Kubernetes marks the pod Completed instead of restarting; (c) keep msg.value!.toString() because brokers strip null tombstones before delivery|||(a) Khoá SIGTERM trùng, break khi !isRunning() || isStale(), commit offset + 1 và ngắt consumer -> producer -> DB; (b) khi CRASH (restart=false) thoát mã 0 để Kubernetes đánh dấu pod Completed thay vì khởi động lại; (c) giữ msg.value!.toString() vì broker tự xoá tombstone null trước khi gửi"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (a) Closing DB first breaks in-flight handlers, and process.exit(0) skips LeaveGroup so the broker stalls up to sessionTimeout before reassigning partitions (so B is wrong). A 30 s timer without .unref() pins the event loop AND still gets SIGKILLed by Docker at 10 s (exit 137 — so C is wrong). Guard duplicate signals, set an .unref() deadline shorter than Docker's grace period (e.g. 8 s < 10 s), break early on !isRunning() || isStale() after committing offset + 1 when autoCommit: false, await consumer.disconnect() (LeaveGroup), drain the producer, and close DB/Redis last. (b) When consumer.events.CRASH fires with !payload.restart, KafkaJS has stopped retrying — leaving the process alive turns it into a zombie pod whose /health still returns 200. Trigger shutdown with exit code 1 (not 0, which stops Kubernetes from restarting a failed worker — so D is wrong) and monitor committed-offset progress. Note: this belongs to the same family of lesson as Cloudflare's 24/01/2023 post (liveness must track committed-offset progress rather than just HTTP or broker connectivity), not the same KafkaJS CRASH incident. (c) TypeScript types (including strict: true and as unknown as T) vanish at runtime, and brokers DO deliver value = null tombstones. Handle Buffer | null explicitly, validate parsed unknown values at runtime (blocking __proto__ and type coercion like \"50000\" + 10000), route invalid records to DLT, and enforce exhaustiveness with assertNever(x: never).|||A đúng: (a) Đóng DB trước sẽ làm vỡ các handler đang chạy dở, còn gọi process.exit(0) ngay sẽ bỏ qua LeaveGroup khiến broker chờ hết sessionTimeout mới chia lại partition (nên B sai). Bộ hẹn giờ 30 giây không gọi .unref() vừa ghim event loop vừa vẫn bị Docker bắn SIGKILL lúc 10 giây (mã 137 — nên C sai). Đúng trình tự là khoá chống bắn đúp tín hiệu, đặt hẹn giờ .unref() ngắn hơn cửa sổ Docker (vd 8 giây < 10 giây), kiểm !isRunning() || isStale() trong eachBatch kèm commit offset + 1 khi autoCommit: false, chờ consumer.disconnect() (gửi LeaveGroup), xả producer rồi mới đóng DB/Redis sau cùng. (b) Khi consumer.events.CRASH bắn với !payload.restart nghĩa là KafkaJS đã ngừng tự khởi động lại — để tiến trình sống tiếp sẽ tạo ra pod xác sống có /health vẫn trả 200. Phải tắt êm và thoát mã lỗi 1 (không phải mã 0 — nên D sai) kèm giám sát tiến độ committed offset. Lưu ý: đây là cùng họ bài học với bài Cloudflare ngày 24/01/2023 (liveness phải dựa trên tiến độ offset chứ không chỉ kiểm kết nối HTTP/broker), không phải cùng một sự cố KafkaJS CRASH. (c) Kiểu TypeScript (kể cả strict: true hay as unknown as T) bị xoá sạch lúc chạy, và broker CÓ gửi tombstone value = null tới consumer. Luôn xử lý tường minh Buffer | null, kiểm định unknown lúc chạy (chặn __proto__ và lệch kiểu như \"50000\" + 10000) để đẩy bản ghi hỏng sang DLT, đồng thời vét cạn bằng assertNever(x: never)."
          },
          {
            "question": "LabFlow's Kafka integration tests (Spring Boot + Node.js) are slow and flaky: (1) real-broker tests using Thread.sleep(100) fail 4/20 CI runs under latency spikes, while Thread.sleep(400) takes 8000 ms vs 1320 ms with Awaitility (~6x slower than Awaitility); (2) a test creates a fresh topic, publishes 1 event right away, and times out reading 0/1 records because Spring defaults to auto.offset.reset=latest and KafkaJS defaults to subscribe({ fromBeginning: false }); (3) four tests share one KafkaContainer, one topic, and one group.id assuming @Transactional rolls back Kafka records — so Test 2's poison pill (malformed record) breaks Tests 3 and 4. What fixes ALL three?|||Bộ test tích hợp Kafka của LabFlow (Spring Boot + Node.js) vừa chậm vừa chập chờn: (1) test trên broker thật dùng Thread.sleep(100) rớt 4/20 lần trên CI khi có đột biến độ trễ, còn Thread.sleep(400) tốn 8000 ms so với 1320 ms của Awaitility (chậm hơn Awaitility ~6 lần); (2) một bài test tạo topic mới, gửi ngay 1 sự kiện rồi timeout đọc 0/1 bản ghi vì mặc định Spring dùng auto.offset.reset=latest còn KafkaJS dùng subscribe({ fromBeginning: false }); (3) bốn bài test dùng chung một KafkaContainer, chung topic và chung group.id vì tưởng @Transactional sẽ rollback tin Kafka — nên tin độc (poison pill — bản ghi hỏng) ở Test 2 làm sập lây Test 3 và Test 4. Cách sửa nào khắc phục đủ CẢ BA?",
            "options": [
              "(1) Keep mocking KafkaTemplate or pad Thread.sleep() to 5000 ms on CI; (2) keep Spring latest / KafkaJS fromBeginning: false without waiting for consumer readiness; (3) annotate each Kafka test with @Transactional so Spring rolls back Kafka records and offsets|||(1) Tiếp tục mock KafkaTemplate hoặc tăng Thread.sleep() lên 5000 ms trên CI; (2) giữ mặc định latest của Spring / fromBeginning: false của KafkaJS không cần đợi consumer sẵn sàng; (3) gắn @Transactional cho mỗi test Kafka để Spring rollback bản ghi và offset",
              "(1) Run Testcontainers KRaft (apache/kafka:4.4.0) with Awaitility / waitUntil(); (2) boot a brand-new KafkaContainer for every single test method while keeping Thread.sleep(100) before sending; (3) rely on @Transactional to truncate the shared Kafka topic between tests|||(1) Chạy Testcontainers KRaft (apache/kafka:4.4.0) với Awaitility / waitUntil(); (2) dựng mới hoàn toàn một KafkaContainer cho từng hàm test và vẫn giữ Thread.sleep(100) trước khi gửi; (3) dựa vào @Transactional để xoá sạch topic Kafka dùng chung giữa các test",
              "(1) Run Testcontainers KRaft (apache/kafka:4.4.0) with Awaitility / waitUntil(); (2) keep latest / fromBeginning: false and publish BEFORE starting the consumer so it catches the record on boot; (3) share one topic and group.id while expecting poison pills to vanish|||(1) Chạy Testcontainers KRaft (apache/kafka:4.4.0) với Awaitility / waitUntil(); (2) giữ latest / fromBeginning: false và gửi sự kiện TRƯỚC khi bật consumer để consumer tự bắt lúc khởi động; (3) dùng chung một topic và group.id rồi chờ tin độc tự biến mất",
              "(1) Run Testcontainers KRaft (apache/kafka:4.4.0) with Awaitility / waitUntil(); (2) wait for waitForAssignment (Spring) or GROUP_JOIN before sending, plus fresh topic + earliest / fromBeginning: true; (3) reuse one container with unique topic + group.id (or x-test-run-id) and isolated poison tests|||(1) Chạy Testcontainers KRaft (apache/kafka:4.4.0) với Awaitility / waitUntil(); (2) đợi waitForAssignment (Spring) hoặc GROUP_JOIN rồi mới gửi, kèm topic mới + earliest / fromBeginning: true; (3) tái dùng 1 container với topic + group.id riêng (hoặc x-test-run-id) và tách test tin độc"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) Mocks skip real serialization, partitioning, offset commits, and DLT routing; use org.testcontainers.kafka.KafkaContainer / @testcontainers/kafka pinned to apache/kafka:4.4.0 (or apache/kafka-native:4.4.0) in KRaft mode (so A is wrong). Replace fixed Thread.sleep() / setTimeout() with Awaitility (Java) and waitUntil() (Node.js): Lesson 6.4 measured Thread.sleep(400 ms) taking 8000 ms vs Awaitility taking 1320 ms (6.1x slower than Awaitility for the same 20/20 pass rate). (2) Spring uses auto.offset.reset=latest by default, whereas KafkaJS has no auto.offset.reset setting and instead defaults to subscribe({ fromBeginning: false }). Publishing BEFORE the consumer finishes joining/resolving offsets causes it to start at the new log end and miss that record (0/1 read -> timeout; so C is wrong). Wait for ContainerTestUtils.waitForAssignment in Spring; in KafkaJS, wait for consumer.events.GROUP_JOIN before sending AND pair it with a fresh per-test topic + fromBeginning: true for certainty (since GROUP_JOIN alone has not been locally verified to guarantee offset resolution finishes before the first send). (3) Kafka is an append-only log — DB @Transactional NEVER rolls back or truncates Kafka records (so B is wrong, and booting a new container per test slows CI). Reuse one container, isolate each test with unique topic + group.id (or x-test-run-id filtering), and isolate destructive poison-pill tests.|||D đúng: (1) Mock bỏ qua bước tuần tự hoá, chia partition, commit offset và định tuyến DLT; hãy dùng org.testcontainers.kafka.KafkaContainer / @testcontainers/kafka ghim ảnh apache/kafka:4.4.0 (hoặc apache/kafka-native:4.4.0) chế độ KRaft (nên A sai). Thay Thread.sleep() / setTimeout() cố định bằng Awaitility (Java) và waitUntil() (Node.js): Bài 6.4 đo Thread.sleep(400 ms) tốn 8000 ms so với Awaitility chỉ 1320 ms (chậm hơn Awaitility 6,1 lần cho cùng mức 20/20 pass). (2) Spring mặc định dùng auto.offset.reset=latest, còn KafkaJS không có cấu hình này mà dùng subscribe({ fromBeginning: false }) mặc định. Nếu gửi sự kiện TRƯỚC khi consumer gia nhập nhóm và xác định xong offset, consumer sẽ bắt đầu ở cuối log mới và bỏ sót hoàn toàn (đọc 0/1 -> timeout; nên C sai). Hãy đợi ContainerTestUtils.waitForAssignment ở Spring; còn ở KafkaJS hãy đợi consumer.events.GROUP_JOIN rồi mới gửi, đồng thời kèm topic mới + fromBeginning: true cho chắc (vì chưa kiểm chứng cục bộ được liệu GROUP_JOIN đơn lẻ đã bảo đảm bước resolve offset xong hẳn chưa). (3) Kafka là nhật ký chỉ-ghi-nối — @Transactional của DB KHÔNG BAO GIỜ rollback hay xoá tin nhắn Kafka (nên B sai, và dựng mới container mỗi test làm CI rất chậm). Hãy tái dùng một container nhưng cô lập bằng topic + group.id riêng từng test (hoặc lọc x-test-run-id) và tách riêng test tin độc."
          },
          {
            "question": "To sign off Milestone 6 (polyglot Spring Boot <-> Node.js on labflow.bookings), your team runs two mutation checks: M1 drops the partition key so BOOKING_CREATED and BOOKING_CANCELLED hit different partitions, and M2 breaks the wire/DLT contract (e.g., enabling use.type.headers=true without default type or cutting the DLT route). Meanwhile, Node.js is choosing a Kafka client for a new high-throughput Docker service needing cooperative rebalancing and static membership. Which conclusion is sound?|||Để chốt Mốc dự án 6 (đa ngôn ngữ Spring Boot <-> Node.js trên labflow.bookings), đội chạy hai kiểm thử đột biến: M1 bỏ key chia partition khiến BOOKING_CREATED và BOOKING_CANCELLED rơi sang 2 partition khác nhau, còn M2 phá hợp đồng dây mạng/DLT (vd bật lại use.type.headers=true không có default type hoặc cắt đường DLT). Song song đó, đội Node.js đang chọn thư viện Kafka cho dịch vụ Docker thông lượng cao mới cần rebalance hợp tác và static membership. Kết luận nào đúng đắn?",
            "options": [
              "Mock tests staying green on M1/M2 proves refactor resilience; for Node.js, always pick KafkaJS without checking GitHub/npm maintenance or Docker libc compatibility because pure JS beats librdkafka C++ and supports cooperative rebalance natively|||Unit test mock vẫn xanh dưới M1/M2 chứng minh bộ test bền khi refactor; ở Node.js cứ chọn KafkaJS không cần kiểm bảo trì GitHub/npm hay libc Docker vì JS thuần vượt librdkafka C++ và có sẵn rebalance hợp tác",
              "Milestone 6 only needs happy-path tests on a mocked producer (key order, dedup, and poison-pill DLT tests are overhead); switching to @confluentinc/kafka-javascript removes the need to boot and smoke-test the built Docker image before deploy|||Mốc 6 chỉ cần kiểm luồng chuẩn trên producer giả lập (test thứ tự key, chống trùng và poison-pill DLT là thừa); chuyển sang @confluentinc/kafka-javascript sẽ bỏ luôn nhu cầu khởi chạy kiểm thử ảnh Docker đã build trước deploy",
              "Green tests on M1/M2 are blind — real-broker tests for all 4 flows (happy path, key order, dedup, poison -> DLT) MUST fail on M1/M2; for Node.js, check KafkaJS maintenance, weigh @confluentinc/kafka-javascript, and test the real Docker image|||Test vẫn xanh khi cài M1/M2 là test mù — test broker thật cho đủ 4 luồng (chuẩn, thứ tự key, chống trùng, poison -> DLT) PHẢI đỏ ở M1/M2; với Node.js hãy kiểm bảo trì KafkaJS, cân nhắc @confluentinc/kafka-javascript và kiểm ảnh Docker thật",
              "Mutation checks M1/M2 only work on Java's @EmbeddedKafka and cannot validate Node.js consumers; because Java and Node.js have different runtimes, they cannot share one Kafka topic and must mirror records through two language-specific topics|||Kiểm thử đột biến M1/M2 chỉ chạy được trên @EmbeddedKafka của Java chứ không kiểm định được consumer Node.js; vì Java và Node.js khác runtime nên không thể dùng chung một topic Kafka mà phải nhân bản qua hai topic riêng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Mutation checking tests the TESTS themselves — if dropping the partition key (M1) or breaking wire/DLT rules (M2) leaves a mock-only suite 100% green, that suite is blind to real contract regressions (so A is wrong). A Milestone 6 polyglot integration suite on a real broker must cover all 4 flows (happy path + offset progress, per-key ordering, idempotent dedup, and poison pill -> DLT without stalling clean records) and turn RED on both M1 and M2 (so B is wrong). Java and Node.js share one Kafka topic cleanly once they align on UTF-8 JSON (or Avro/Protobuf with Schema Registry), murmur2-compatible partitioning, and DLT headers (so D is wrong). For new Node.js production services, check KafkaJS's recent maintenance activity on GitHub/npm first, evaluate @confluentinc/kafka-javascript (Confluent's librdkafka wrapper with a KafkaJS-compatible API) when cooperative rebalancing, static membership, or C++ throughput matters, and always boot/smoke-test the real Docker image before deploy because native addons can crash on Alpine/musl vs glibc mismatches (the same build-green-crash-on-boot lesson from cuongthai.com's 18/08/2026 Alpine/Prisma outage).|||C đúng: Kiểm thử đột biến (Mutation Check) thử ngược lại chính BỘ TEST — nếu bỏ key chia partition (M1) hay phá hợp đồng dây mạng/DLT (M2) mà bộ test chỉ dùng mock vẫn xanh 100% thì bộ test đó bị mù trước lỗi thật (nên A sai). Bộ test tích hợp Mốc 6 trên broker thật phải phủ đủ 4 luồng (luồng chuẩn + tiến độ offset, thứ tự theo key, chống trùng idempotent, và poison pill -> DLT không kẹt tin sạch) và BẮT BUỘC báo ĐỎ khi cài M1/M2 (nên B sai). Java và Node.js dùng chung một topic Kafka gọn gàng khi thống nhất JSON UTF-8 (hoặc Avro/Protobuf qua Schema Registry), băm murmur2 tương thích và quy ước header DLT (nên D sai). Với dịch vụ Node.js mới trên production, hãy kiểm tra hoạt động bảo trì của KafkaJS trên GitHub/npm trước khi chọn, cân nhắc @confluentinc/kafka-javascript (bọc librdkafka của Confluent có API tương thích KafkaJS) khi cần rebalance hợp tác, static membership hoặc thông lượng C++, và luôn khởi chạy kiểm thử đúng ảnh Docker thật trước khi deploy vì thư viện native dễ crash khi lệch Alpine/musl với glibc (cùng bài học build xanh nhưng crash lúc chạy từ sự cố 18/08/2026 Alpine/Prisma của cuongthai.com)."
          }
        ]
      },
    },
  ],
};
