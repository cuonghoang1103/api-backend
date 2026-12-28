/**
 * kafka — Chapter 3 — Consumers and consumer groups / Chương 3 — Consumer và consumer group
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kafka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-27T17:16. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 3 — Consumers and consumer groups|||Chương 3 — Consumer và consumer group",
  description: "Đọc sự kiện, chia việc và không mất/không trùng.",
  lessons: [
    {
      title: "3.1 — Your first consumer|||3.1 — Consumer đầu tiên",
      slug: "kafka-3-1-consumer-co-ban",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu cơ chế kéo (pull) và vòng lặp poll(), giải tuần tự hoá Deserializer cùng bẫy poison pill, quy tắc kích hoạt auto.offset.reset và viết Consumer đầu tiên bằng Java và Node.js.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1 · Consumers and consumer groups</span>
<h2>A Kafka consumer pulls records on its own schedule through a single-threaded poll loop</h2>
<p class="lead">In Chapter 2, your LabFlow booking service became a disciplined Producer: it turned booking events into UTF-8 bytes, chose partition keys, survived broker blips with <code>acks=all</code>, and batched compressed payloads. None of that creates user value until another service actually reads those bytes and turns them into emails, push alerts, or analytics rows. In this lesson you will open the hood of a Kafka Consumer: why Kafka uses a <strong>pull</strong> model instead of broker push, what the <code>poll()</code> loop really does besides fetching records, how a misconfigured <strong>Deserializer</strong> traps a consumer in an infinite poison-pill loop, when <code>auto.offset.reset</code> actually triggers (and when it silently does nothing), and how to write your first clean Consumer in both Java and Node.js.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Queues &amp; Background Jobs — Lesson 0.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis — Lesson 8.2 (Streams)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-2-buffer">Node.js — Lesson 3.2 (Buffer)</a>, and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Java Core — Lesson 5.2 (Serialization)</a>: the general Producer–Broker–Consumer separation, the difference between reading a stream from <code>0</code> vs. <code>$</code>, Node.js binary <code>Buffer</code> basics, and why Java native object serialization is dangerous. This lesson does NOT repeat those fundamentals — we go straight into Kafka-specific mechanics: the <code>poll()</code> loop, High Watermark visibility, Deserializer poison-pill traps, <code>auto.offset.reset</code> rules, and graceful shutdown with <code>wakeup()</code> and <code>close()</code>.</p></div>

<h3>1. Pull vs. Push — and what the <code>poll()</code> loop really does</h3>
<p>Picture two ways to receive work at a busy university lab desk. In a <strong>push</strong> broker (like RabbitMQ by default, see <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot — Lesson 14.5</a>), the dispatcher walks over and drops folders onto your desk as fast as they arrive; if you slow down, your desk collapses unless you configure prefetch limits. Apache Kafka chooses the opposite: a <strong>pull</strong> model. Think of Kafka as an append-only shift logbook sitting at the counter (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a>). Your Consumer walks up to the counter when it is ready, asks for "at most <code>max.poll.records</code> lines starting from my bookmark (offset)", carries that batch back to its desk, processes it at its own pace, and walks back for the next batch.</p>
<p>That single design decision gives Kafka consumers built-in <strong>backpressure</strong>: a slow notification service calling an external SMTP server will never be flooded with ten thousand messages per second in RAM. Better still, a consumer never blocks other consumers — the analytics service can read the exact same topic at 50,000 records/sec while the email service reads at 200 records/sec.</p>
<p>Here is the catch beginners miss on day one: calling <code>consumer.poll(timeout)</code> is <strong>NOT just a network read</strong>. In the official Java <code>KafkaConsumer</code>, the <code>poll()</code> loop is the central engine of the entire client lifecycle. Every call to <code>poll()</code> coordinates group membership, reacts to partition reassignments, resets the liveness timer checked against <code>max.poll.interval.ms</code> (default <code>300000</code> ms = 5 minutes in Kafka 4.x), triggers periodic auto-commits if <code>enable.auto.commit=true</code> (default, every <code>auto.commit.interval.ms=5000</code> ms), fetches raw byte batches up to the partition's <strong>High Watermark</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>), and runs your Deserializers.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Subscribe or Assign</span><span class="lz-d">You call <code>subscribe(["labflow.bookings"])</code> with a <code>group.id</code> (or manual <code>assign()</code> for debugging). Nothing is fetched over the network yet until the first <code>poll()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Join &amp; Resolve Start Offset</span><span class="lz-d">The first <code>poll()</code> contacts the Group Coordinator, receives assigned partitions, looks up each partition's committed offset in <code>__consumer_offsets</code>, or applies <code>auto.offset.reset</code> if none is valid.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fetch Up to High Watermark</span><span class="lz-d">The consumer pulls raw bytes from each partition leader starting at its in-memory fetch <em>position</em>, strictly capped at the <strong>High Watermark</strong> (records replicated to all ISR) and <code>max.poll.records</code> (default <code>500</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Deserialize Bytes</span><span class="lz-d"><code>key.deserializer</code> and <code>value.deserializer</code> convert raw byte arrays into Java objects (or Node.js gives you raw <code>Buffer</code>s to decode). A bad byte sequence here explodes before your business code even runs.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Process &amp; Commit</span><span class="lz-d">Your loop processes the batch, keeping total work well below <code>max.poll.interval.ms</code> (default <code>300000</code> ms). Meanwhile, in Java <code>KafkaConsumer</code>, a background thread sends heartbeats every <code>heartbeat.interval.ms</code> (<code>3000</code> ms) within <code>session.timeout.ms</code> (<code>45000</code> ms).</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Graceful Shutdown</span><span class="lz-d">On deploy or <code>SIGTERM</code>, another thread calls <code>consumer.wakeup()</code> (Java) or <code>consumer.disconnect()</code> (Node.js) so the loop exits cleanly, commits final offsets, and sends <code>LeaveGroup</code>.</span></div>
</div>

<p>Notice the subtle distinction between two timeouts that confuse almost every backend developer preparing for interviews:</p>
<ul>
  <li><strong><code>heartbeat.interval.ms</code> (default <code>3000</code> ms) and <code>session.timeout.ms</code> (default <code>45000</code> ms)</strong>: in Java <code>KafkaConsumer</code>, these are handled by a dedicated background heartbeat thread to prove "the process and TCP connection are still alive". <strong>Important distinction for Node.js <code>KafkaJS</code>:</strong> KafkaJS has <em>no</em> background heartbeat thread or timer — heartbeats are sent only <em>between</em> records or batches, so a single handler running longer than <code>sessionTimeout</code> causes the consumer to be removed from the group unless you call <code>heartbeat()</code> explicitly.</li>
  <li><strong><code>max.poll.interval.ms</code> (default <code>300000</code> ms = 5 minutes)</strong>: checked by the Java client between consecutive calls to <code>poll()</code>. It proves "the application thread is actually making progress, not stuck forever on a slow database query or deadlocked HTTP call". Under the classic consumer group protocol (default), the broker does <em>not</em> measure the time between your <code>poll()</code> calls; instead, the Java client's heartbeat thread detects that <code>max.poll.interval.ms</code> was exceeded and voluntarily leaves the group (sends <code>LeaveGroup</code>). The Group Coordinator then triggers a <strong>rebalance</strong> to reassign its partitions, and any late offset commit from that consumer will fail (we dissect rebalance storms in <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>).</li>
</ul>
<p>Kafka also lets you tune how much data each network fetch waits for using parameters like <code>fetch.min.bytes</code>, <code>fetch.max.wait.ms</code>, and <code>max.partition.fetch.bytes</code> (see the official Consumer Configs table at <code>kafka.apache.org/documentation</code> for exact version defaults): raising minimum fetch bytes trades a few milliseconds of latency for fewer network round-trips, just like <code>linger.ms</code> and <code>batch.size</code> on the Producer side.</p>

<div class="note-ct"><strong>Real connection to cuongthai.com (CT Work):</strong> In CT Work, AI agents take tasks using a time-limited <em>lease</em> and must send heartbeats; a scanner runs every 60 seconds and marks any agent with an expired lease as <code>Blocked</code>. Kafka's consumer liveness model solves the exact same distributed-systems problem: if a worker silently freezes or gets OOM-killed without saying goodbye, the coordinator cannot wait forever — it expires the member after <code>session.timeout.ms</code> (or the Java client voluntarily leaves the group once processing exceeds <code>max.poll.interval.ms</code>) and reassigns its partitions to healthy consumers.</div>

<h3>2. Deserializers and the infinite Poison Pill loop</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Lesson 2.1</a> you proved that Kafka brokers are completely <strong>byte-blind</strong>: a broker never checks whether a value is valid UTF-8, JSON, Avro, or random binary garbage. The Producer ran a <code>Serializer&lt;T&gt;</code> to turn objects into <code>byte[]</code>. Now the Consumer must run the exact mirror image: a <code>Deserializer&lt;T&gt;</code> turning <code>byte[]</code> back into <code>T</code>.</p>
<p>What happens when another team deploys a bug — or writes raw binary/Int32BE bytes or malformed JSON — into <code>labflow.bookings</code> at offset <code>2</code>? That corrupted record is called a <strong>poison pill</strong> (a single bad message that kills or freezes whoever tries to swallow it).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Broker Log</span><span class="lz-v">Stores raw bytes at P0@offset=2 (<code>00 01 41 42 ff</code>) right next to valid JSON at offsets 0, 1, 3, 4. Brokers do not reject mismatched payloads unless you enforce schemas (Lesson 5.3).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Fetcher Buffer</span><span class="lz-v">Consumer pulls raw bytes up to the High Watermark (<code>HWM=4</code>, so unreplicated offset 4 is invisible) and holds an in-memory fetch <em>position</em> per partition.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Deserializer</span><span class="lz-v">Converts <code>byte[]</code> → typed object inside <code>poll()</code>. If it throws <code>RecordDeserializationException</code> on offset 2, <strong>the consumer's position does NOT advance past offset 2</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · App Code &amp; DLT</span><span class="lz-v">Safe consumers decode bytes with a defensive wrapper (e.g., receive <code>byte[]</code>/<code>Buffer</code> or Spring's <code>ErrorHandlingDeserializer</code>), quarantine poison pills to a Dead-Letter Topic, and advance the offset.</span></div>
</div>

<p>Let's see BOTH the High Watermark boundary and the infamous poison-pill infinite loop with our own eyes. Run Demo 1 on your machine (pure Node.js, zero dependencies):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-1-consumer-co-ban/01-mo-phong-poll-loop-va-deserializer.mjs</span>
<span class="tok-comment">// Run: node chay/kafka-3-1-consumer-co-ban/01-mo-phong-poll-loop-va-deserializer.mjs</span>
<span class="tok-comment">// Try changing: MAX_POLL_RECORDS=4 node chay/kafka-3-1-consumer-co-ban/01-mo-phong-poll-loop-va-deserializer.mjs</span>

const MAX_POLL_RECORDS = Number(process.env.MAX_POLL_RECORDS ?? 2);

class RecordDeserializationException extends Error {
  constructor(topic, partition, offset, causeMsg) {
    super(&#96;Deserialization failed at &#36;{topic}-P&#36;{partition}@offset=&#36;{offset}: &#36;{causeMsg}&#96;);
    this.name = 'RecordDeserializationException';
    this.topic = topic;
    this.partition = partition;
    this.offset = offset;
  }
}

function createBroker() {
  const mkJson = (obj) =&gt; Buffer.from(JSON.stringify(obj), 'utf8');
  return {
    topic: 'labflow.bookings',
    partitions: [
      {
        id: 0,
        <span class="tok-comment">// Offset 4 &gt;= highWatermark=4 (not yet replicated to all ISR), so consumers only read offset &lt; 4</span>
        highWatermark: 4,
        records: [
          { offset: 0, key: Buffer.from('BK-301'), value: mkJson({ bookingId: 'BK-301', room: 'LAB-A1', action: 'CREATED' }) },
          { offset: 1, key: Buffer.from('BK-302'), value: mkJson({ bookingId: 'BK-302', room: 'LAB-A1', action: 'CONFIRMED' }) },
          <span class="tok-comment">// Poison pill: another service accidentally wrote 5 raw binary bytes (invalid UTF-8 JSON)</span>
          { offset: 2, key: Buffer.from('BK-BAD'), value: Buffer.from([0x00, 0x01, 0x41, 0x42, 0xff]) },
          { offset: 3, key: Buffer.from('BK-304'), value: mkJson({ bookingId: 'BK-304', room: 'LAB-A2', action: 'CREATED' }) },
          { offset: 4, key: Buffer.from('BK-305'), value: mkJson({ bookingId: 'BK-305', room: 'LAB-A2', action: 'CANCELLED' }) },
        ],
      },
      {
        id: 1,
        highWatermark: 3,
        records: [
          { offset: 0, key: Buffer.from('BK-303'), value: mkJson({ bookingId: 'BK-303', room: 'LAB-B1', action: 'CREATED' }) },
          { offset: 1, key: Buffer.from('BK-306'), value: mkJson({ bookingId: 'BK-306', room: 'LAB-B2', action: 'CREATED' }) },
          { offset: 2, key: Buffer.from('BK-307'), value: mkJson({ bookingId: 'BK-307', room: 'LAB-B2', action: 'CONFIRMED' }) },
        ],
      },
    ],
  };
}

function strictJsonDeserializer(topic, partition, offset, rawBuf) {
  try {
    const text = rawBuf.toString('utf8');
    if (text.includes('&#92;uFFFD')) throw new Error('invalid UTF-8 byte sequence');
    const obj = JSON.parse(text);
    if (!obj || typeof obj.bookingId !== 'string') throw new Error('missing bookingId');
    return obj;
  } catch (err) {
    throw new RecordDeserializationException(topic, partition, offset, err.message);
  }
}

<span class="tok-comment">// Scenario A: Deserializer throws inside poll(), naive catch does NOT seek past bad offset</span>
function runNaiveConsumer(broker) {
  const positions = [0, 0];
  let processed = 0;
  let stuckRetries = 0;

  console.log('&#92;n--- KỊCH BẢN A: Consumer ngây thơ (catch lỗi Deserializer nhưng KHÔNG seek qua offset hỏng) ---');
  for (let loop = 1; loop &lt;= 6; loop++) {
    try {
      const batch = [];
      let remaining = MAX_POLL_RECORDS;
      let hitPoison = false;
      for (const p of broker.partitions) {
        while (remaining &gt; 0 &amp;&amp; positions[p.id] &lt; p.highWatermark) {
          const rec = p.records[positions[p.id]];
          try {
            const decoded = strictJsonDeserializer(broker.topic, p.id, rec.offset, rec.value);
            batch.push({ partition: p.id, offset: rec.offset, key: rec.key.toString('utf8'), value: decoded });
            positions[p.id]++;
            remaining--;
          } catch (err) {
            <span class="tok-comment">// Like Kafka Java Fetcher: return valid records before poison pill, leave position at bad offset</span>
            if (batch.length &gt; 0) {
              hitPoison = true;
              break;
            }
            throw err;
          }
        }
        if (hitPoison) break;
      }
      for (const item of batch) {
        processed++;
        console.log(&#96;  [Poll #&#36;{loop}] OK  P&#36;{item.partition}@&#36;{item.offset} key=&#36;{item.key} booking=&#36;{item.value.bookingId} (&#36;{item.value.action})&#96;);
      }
    } catch (err) {
      stuckRetries++;
      console.log(&#96;  [Poll #&#36;{loop}] ERR &#36;{err.message} -&gt; position P0 vẫn đứng yên tại offset=&#36;{positions[0]}!&#96;);
    }
  }
  const p0LagVisible = broker.partitions[0].highWatermark - positions[0];
  console.log(
    &#96;Tổng kết A: xử lý hợp lệ=&#36;{processed} | số vòng kẹt tại P0@2=&#36;{stuckRetries} | &#96; +
    &#96;bản ghi sau poison (P0@3) chưa đọc=&#36;{broker.partitions[0].highWatermark - 3} | lag hiển thị P0=&#36;{p0LagVisible}&#96;
  );
}

<span class="tok-comment">// Scenario B: Defensive Deserializer wrapper (raw bytes -&gt; safe parse) + quarantine Poison Pill + advance position</span>
function runSafeConsumer(broker) {
  const positions = [0, 0];
  let processed = 0;
  const quarantine = [];
  let pollCount = 0;
  let hwmRaised = false;

  console.log('&#92;n--- KỊCH BẢN B: Consumer an toàn (bọc Deserializer, cách ly Poison Pill, tiến offset) ---');
  for (let loop = 1; loop &lt;= 8; loop++) {
    const batch = [];
    let remaining = MAX_POLL_RECORDS;
    for (const p of broker.partitions) {
      while (remaining &gt; 0 &amp;&amp; positions[p.id] &lt; p.highWatermark) {
        const rec = p.records[positions[p.id]];
        positions[p.id]++;
        remaining--;
        try {
          const decoded = strictJsonDeserializer(broker.topic, p.id, rec.offset, rec.value);
          batch.push({ ok: true, partition: p.id, offset: rec.offset, key: rec.key.toString('utf8'), value: decoded });
        } catch (err) {
          batch.push({ ok: false, partition: p.id, offset: rec.offset, hex: rec.value.toString('hex'), error: err.message });
        }
      }
    }
    if (batch.length === 0) {
      if (!hwmRaised) {
        hwmRaised = true;
        broker.partitions[0].highWatermark = 5;
        console.log('  [Broker] ISR của P0 đã bắt kịp -&gt; High Watermark P0 tăng 4 -&gt; 5 (mở khoá P0@4)');
        continue;
      }
      break;
    }
    pollCount++;
    for (const item of batch) {
      if (item.ok) {
        processed++;
        console.log(&#96;  [Poll #&#36;{pollCount}] OK  P&#36;{item.partition}@&#36;{item.offset} key=&#36;{item.key} booking=&#36;{item.value.bookingId} (&#36;{item.value.action})&#96;);
      } else {
        quarantine.push(item);
        console.log(&#96;  [Poll #&#36;{pollCount}] DLT Cách ly poison pill P&#36;{item.partition}@&#36;{item.offset} hex=&#36;{item.hex}&#96;);
      }
    }
  }
  const totalLag = broker.partitions.reduce((sum, p) =&gt; sum + (p.records.length - positions[p.id]), 0);
  console.log(
    &#96;Tổng kết B: số lượt poll có dữ liệu=&#36;{pollCount} | xử lý hợp lệ=&#36;{processed} | &#96; +
    &#96;cách ly poison=&#36;{quarantine.length} | vòng kẹt=0 | tổng lag cuối=&#36;{totalLag}&#96;
  );
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Cấu hình: topic=labflow.bookings | partitions=2 | max.poll.records=&#36;{MAX_POLL_RECORDS}&#96;);
console.log('Trạng thái log ban đầu: P0 có 5 bản ghi (0..4, HWM=4 -&gt; offset 4 tạm ẩn; offset 2 là poison pill), P1 có 3 bản ghi (0..2, HWM=3).');

runNaiveConsumer(createBroker());
runSafeConsumer(createBroker());</code></pre>
<p>Real output on the authoring machine (macOS arm64, Node v26.8.1 — this simulation is deterministic, so your counts will match):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình: topic=labflow.bookings | partitions=2 | max.poll.records=2
Trạng thái log ban đầu: P0 có 5 bản ghi (0..4, HWM=4 -&gt; offset 4 tạm ẩn; offset 2 là poison pill), P1 có 3 bản ghi (0..2, HWM=3).

--- KỊCH BẢN A: Consumer ngây thơ (catch lỗi Deserializer nhưng KHÔNG seek qua offset hỏng) ---
  [Poll #1] OK  P0@0 key=BK-301 booking=BK-301 (CREATED)
  [Poll #1] OK  P0@1 key=BK-302 booking=BK-302 (CONFIRMED)
  [Poll #2] ERR Deserialization failed at labflow.bookings-P0@offset=2: invalid UTF-8 byte sequence -&gt; position P0 vẫn đứng yên tại offset=2!
  [Poll #3] ERR Deserialization failed at labflow.bookings-P0@offset=2: invalid UTF-8 byte sequence -&gt; position P0 vẫn đứng yên tại offset=2!
  [Poll #4] ERR Deserialization failed at labflow.bookings-P0@offset=2: invalid UTF-8 byte sequence -&gt; position P0 vẫn đứng yên tại offset=2!
  [Poll #5] ERR Deserialization failed at labflow.bookings-P0@offset=2: invalid UTF-8 byte sequence -&gt; position P0 vẫn đứng yên tại offset=2!
  [Poll #6] ERR Deserialization failed at labflow.bookings-P0@offset=2: invalid UTF-8 byte sequence -&gt; position P0 vẫn đứng yên tại offset=2!
Tổng kết A: xử lý hợp lệ=2 | số vòng kẹt tại P0@2=5 | bản ghi sau poison (P0@3) chưa đọc=1 | lag hiển thị P0=2

--- KỊCH BẢN B: Consumer an toàn (bọc Deserializer, cách ly Poison Pill, tiến offset) ---
  [Poll #1] OK  P0@0 key=BK-301 booking=BK-301 (CREATED)
  [Poll #1] OK  P0@1 key=BK-302 booking=BK-302 (CONFIRMED)
  [Poll #2] DLT Cách ly poison pill P0@2 hex=00014142ff
  [Poll #2] OK  P0@3 key=BK-304 booking=BK-304 (CREATED)
  [Poll #3] OK  P1@0 key=BK-303 booking=BK-303 (CREATED)
  [Poll #3] OK  P1@1 key=BK-306 booking=BK-306 (CREATED)
  [Poll #4] OK  P1@2 key=BK-307 booking=BK-307 (CONFIRMED)
  [Broker] ISR của P0 đã bắt kịp -&gt; High Watermark P0 tăng 4 -&gt; 5 (mở khoá P0@4)
  [Poll #5] OK  P0@4 key=BK-305 booking=BK-305 (CANCELLED)
Tổng kết B: số lượt poll có dữ liệu=5 | xử lý hợp lệ=7 | cách ly poison=1 | vòng kẹt=0 | tổng lag cuối=0</div>

<p>Read Scenario A and Scenario B side by side — two critical lessons jump off the screen:</p>
<ol>
  <li><strong>In Scenario A</strong>, after reading <code>P0@0</code> and <code>P0@1</code>, the consumer hits the 5-byte poison pill at <code>P0@2</code> and spins <strong>5 consecutive polls at the exact same offset 2</strong> (in production, that becomes an infinite tight loop burning CPU and filling your disk with gigabytes of stack traces!). Valid records behind it — <code>P0@3</code> and the entire <code>P1</code> partition in this single-consumer loop — are completely stalled.</li>
  <li><strong>In Scenario B</strong>, notice two things: (a) quarantining <code>P0@2</code> and advancing the fetch position allows all <strong>7 valid records</strong> across both partitions to finish with <strong>0 stuck loops</strong> and <strong>0 final lag</strong>; and (b) <code>P0@4</code> (<code>BK-305</code>) stayed invisible during Polls #1–#4 because <code>highWatermark</code> was <code>4</code>, and immediately appeared in Poll #5 as soon as ISR followers caught up and moved <code>highWatermark</code> to <code>5</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Catching <code>RecordDeserializationException</code> without calling <code>seek()</code> creates an infinite poison-pill loop.</strong> In real Java <code>KafkaConsumer</code>, if <code>poll()</code> throws <code>RecordDeserializationException</code> at <code>(topicPartition, offset)</code> and your <code>catch</code> block merely logs the error and continues the <code>while</code> loop, the next <code>poll()</code> reads the exact same offset forever. You must either (1) read raw <code>ByteArrayDeserializer</code> / <code>StringDeserializer</code> and parse safely in your handler, (2) extract <code>ex.topicPartition()</code> and <code>ex.offset()</code> and call <code>consumer.seek(tp, ex.offset() + 1)</code> after quarantining the failed metadata, or (3) in Spring Kafka wrap your deserializer with <code>ErrorHandlingDeserializer</code> + Dead-Letter Topic (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>).</p></div>

<h3>3. <code>auto.offset.reset</code>: the three policies and the #1 beginner misconception</h3>
<p>Suppose your LabFlow booking producer has already written 8 booking events (offsets <code>0..7</code>) into <code>labflow.bookings</code> before your new notification consumer ever starts. Where should that consumer start reading? From offset <code>0</code> (every past event) or from offset <code>8</code> (only new events arriving from now on)?</p>
<p>That is what <strong><code>auto.offset.reset</code></strong> decides — and you MUST memorize the exact trigger rule, because misunderstanding it causes real production outages:</p>
<div class="callout warn"><p><strong>The Golden Rule of <code>auto.offset.reset</code>:</strong> It ONLY fires when (1) the <code>group.id</code> has <strong>NO committed offset</strong> in <code>__consumer_offsets</code> (a brand-new group, or an empty group whose committed offsets expired after the default <code>offsets.retention.minutes=10080</code> = 7 days), OR (2) a committed offset is <strong>still retained</strong> in <code>__consumer_offsets</code> yet has fallen <strong>out of range</strong> because broker retention deleted older log segments (for example, when <code>offsets.retention.minutes</code> is longer than the topic's <code>retention.ms</code>/<code>log.retention.hours</code>, or when the group stays active while its lag falls past topic retention). If a valid committed offset ALREADY exists, <strong><code>auto.offset.reset</code> is completely ignored!</strong></p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>latest</code> (default in Kafka 4.x)</div><div class="lz-nsub">Jump to <code>log-end-offset</code>: ignore all historical records already in the topic and read only new records written after the consumer joins. Dangerous for billing/audit pipelines if a new service deploys after events started flowing — you silently miss history.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>earliest</code></div><div class="lz-nsub">Jump to <code>log-start-offset</code>: read every surviving record from the beginning of the partition log. Ideal for analytics, search index builders, and state rebuilds — but dangerous for an email/SMS consumer if replaying 7 days of old bookings blasts users with stale alerts!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>none</code></div><div class="lz-nsub">Refuse to guess: throw <code>NoOffsetForPartitionException</code> (new group or expired committed offset) or <code>OffsetOutOfRangeException</code> (retained committed offset fell behind retention). Best when silent data skips are unacceptable and an operator must decide explicitly.</div></div></div>
</div>

<p>Let's prove all five situations — including the classic trap where a developer changes <code>auto.offset.reset=earliest</code> on an existing group expecting a replay and gets zero replayed records — by running Demo 2:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-1-consumer-co-ban/02-mo-phong-auto-offset-reset.mjs</span>
<span class="tok-comment">// Run: node chay/kafka-3-1-consumer-co-ban/02-mo-phong-auto-offset-reset.mjs</span>

class NoOffsetForPartitionException extends Error {
  constructor(groupId, partition) {
    super(&#96;NoOffsetForPartitionException: group=&#36;{groupId} chưa có committed offset cho P&#36;{partition} và auto.offset.reset=none&#96;);
    this.name = 'NoOffsetForPartitionException';
  }
}

class OffsetOutOfRangeException extends Error {
  constructor(groupId, partition, committed, logStart, logEnd) {
    super(&#96;OffsetOutOfRangeException: group=&#36;{groupId} P&#36;{partition} committed=&#36;{committed} nằm ngoài vùng hợp lệ [&#36;{logStart}..&#36;{logEnd}]&#96;);
    this.name = 'OffsetOutOfRangeException';
  }
}

class MiniPartitionLog {
  constructor(topic) {
    this.topic = topic;
    this.logStartOffset = 0;
    this.records = [];
    this.committedOffsets = new Map(); <span class="tok-comment">// groupId -&gt; nextOffsetToRead (simulates __consumer_offsets)</span>
  }
  append(bookingId) {
    const offset = this.logStartOffset + this.records.length;
    this.records.push({ offset, bookingId });
    return offset;
  }
  get logEndOffset() {
    return this.logStartOffset + this.records.length;
  }
  applyRetentionUpTo(newLogStartOffset) {
    const dropCount = Math.max(0, newLogStartOffset - this.logStartOffset);
    this.records.splice(0, dropCount);
    this.logStartOffset += dropCount;
  }
  resolveStartOffset(groupId, autoOffsetReset) {
    const committed = this.committedOffsets.get(groupId);
    <span class="tok-comment">// Case A: valid committed offset already exists within [logStartOffset..logEndOffset]</span>
    if (committed !== undefined &amp;&amp; committed &gt;= this.logStartOffset &amp;&amp; committed &lt;= this.logEndOffset) {
      return { startOffset: committed, reason: &#96;dùng committed offset hợp lệ (&#36;{committed}) — auto.offset.reset KHÔNG kích hoạt&#96; };
    }
    <span class="tok-comment">// Case B: no committed offset OR committed offset was deleted by retention</span>
    const isOutOfRange = committed !== undefined;
    if (autoOffsetReset === 'earliest') {
      return {
        startOffset: this.logStartOffset,
        reason: isOutOfRange
          ? &#96;committed=&#36;{committed} &lt; logStart=&#36;{this.logStartOffset} -&gt; reset về earliest (&#36;{this.logStartOffset})&#96;
          : &#96;chưa có committed offset -&gt; reset về earliest (&#36;{this.logStartOffset})&#96;,
      };
    }
    if (autoOffsetReset === 'latest') {
      return {
        startOffset: this.logEndOffset,
        reason: isOutOfRange
          ? &#96;committed=&#36;{committed} &lt; logStart=&#36;{this.logStartOffset} -&gt; reset về latest (&#36;{this.logEndOffset})&#96;
          : &#96;chưa có committed offset -&gt; reset về latest (&#36;{this.logEndOffset})&#96;,
      };
    }
    if (autoOffsetReset === 'none') {
      if (isOutOfRange) throw new OffsetOutOfRangeException(groupId, 0, committed, this.logStartOffset, this.logEndOffset);
      throw new NoOffsetForPartitionException(groupId, 0);
    }
    throw new Error(&#96;Giá trị auto.offset.reset không hợp lệ: &#36;{autoOffsetReset}&#96;);
  }
  readFrom(offset) {
    const idx = offset - this.logStartOffset;
    return idx &gt;= 0 ? this.records.slice(idx) : [];
  }
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
const log = new MiniPartitionLog('labflow.bookings');
for (let i = 0; i &lt; 8; i++) log.append(&#96;BK-40&#36;{i}&#96;);
console.log(&#96;Giai đoạn 1: Đã ghi sẵn 8 sự kiện lịch sử (offset 0..7). logStart=&#36;{log.logStartOffset}, logEnd=&#36;{log.logEndOffset}.&#96;);

const s1 = log.resolveStartOffset('labflow-notify-latest', 'latest');
const s2 = log.resolveStartOffset('labflow-analytics-earliest', 'earliest');
let s3Err = '';
try {
  log.resolveStartOffset('labflow-strict-none', 'none');
} catch (err) {
  s3Err = err.message;
}

log.append('BK-408');
log.append('BK-409');
console.log(&#96;Giai đoạn 2: Ghi thêm 2 sự kiện mới (offset 8..9). logStart=&#36;{log.logStartOffset}, logEnd=&#36;{log.logEndOffset}.&#92;n&#96;);

const read1 = log.readFrom(s1.startOffset);
log.committedOffsets.set('labflow-notify-latest', log.logEndOffset);
console.log('[1] Nhóm MỚI auto.offset.reset=latest (mặc định Kafka 4.x):');
console.log(&#96;    Quyết định: &#36;{s1.reason}&#96;);
console.log(&#96;    Đọc được=&#36;{read1.length}/10 (&#36;{read1.map((r) =&gt; r.offset).join(', ')}) | Bỏ qua lịch sử=&#36;{s1.startOffset}&#96;);

const read2 = log.readFrom(s2.startOffset);
log.committedOffsets.set('labflow-analytics-earliest', log.logEndOffset);
console.log('[2] Nhóm MỚI auto.offset.reset=earliest:');
console.log(&#96;    Quyết định: &#36;{s2.reason}&#96;);
console.log(&#96;    Đọc được=&#36;{read2.length}/10 (&#36;{read2[0].offset}..&#36;{read2[read2.length - 1].offset}) | Bỏ qua lịch sử=0&#96;);

console.log('[3] Nhóm MỚI auto.offset.reset=none:');
console.log(&#96;    Lỗi ném ra ngay: &#36;{s3Err}&#96;);

<span class="tok-comment">// Scenario 4: CLASSIC TRAP — existing group already committed offset 8, dev sets earliest hoping to replay 0..7</span>
log.committedOffsets.set('labflow-notify-replay-try', 8);
const s4 = log.resolveStartOffset('labflow-notify-replay-try', 'earliest');
const read4 = log.readFrom(s4.startOffset);
console.log('&#92;n[4] BẪY — Nhóm CŨ đã có committed=8, dev đổi auto.offset.reset=earliest để mong đọc lại từ 0:');
console.log(&#96;    Quyết định: &#36;{s4.reason}&#96;);
console.log(&#96;    Đọc được=&#36;{read4.length} (&#36;{read4.map((r) =&gt; r.offset).join(', ')}) | Số bản ghi lịch sử (0..7) phát lại được=0/8&#96;);

<span class="tok-comment">// Scenario 5: Retention deleted offsets 0..4 (logStartOffset -&gt; 5);</span>
<span class="tok-comment">// group still retains committed=2 (offsets retention &gt; log retention, or active group whose lag passed retention)</span>
log.applyRetentionUpTo(5);
log.committedOffsets.set('labflow-offline-report', 2);
console.log(&#96;&#92;n[5] Retention xoá offset 0..4 -&gt; vùng hợp lệ còn [&#36;{log.logStartOffset}..&#36;{log.logEndOffset}], nhóm còn giữ committed=2 (out of range):&#96;);
for (const policy of ['earliest', 'latest', 'none']) {
  try {
    const res = log.resolveStartOffset('labflow-offline-report', policy);
    const items = log.readFrom(res.startOffset);
    const skippedFromCommitted = res.startOffset - 2;
    console.log(&#96;    - policy=&#36;{policy.padEnd(8)} -&gt; start=&#36;{res.startOffset} | đọc=&#36;{items.length} | mất khoảng trống từ offset 2=&#36;{skippedFromCommitted} bản ghi&#96;);
  } catch (err) {
    console.log(&#96;    - policy=&#36;{policy.padEnd(8)} -&gt; NÉM LỖI: &#36;{err.message}&#96;);
  }
}</code></pre>
<p>Real output on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Giai đoạn 1: Đã ghi sẵn 8 sự kiện lịch sử (offset 0..7). logStart=0, logEnd=8.
Giai đoạn 2: Ghi thêm 2 sự kiện mới (offset 8..9). logStart=0, logEnd=10.

[1] Nhóm MỚI auto.offset.reset=latest (mặc định Kafka 4.x):
    Quyết định: chưa có committed offset -&gt; reset về latest (8)
    Đọc được=2/10 (8, 9) | Bỏ qua lịch sử=8
[2] Nhóm MỚI auto.offset.reset=earliest:
    Quyết định: chưa có committed offset -&gt; reset về earliest (0)
    Đọc được=10/10 (0..9) | Bỏ qua lịch sử=0
[3] Nhóm MỚI auto.offset.reset=none:
    Lỗi ném ra ngay: NoOffsetForPartitionException: group=labflow-strict-none chưa có committed offset cho P0 và auto.offset.reset=none

[4] BẪY — Nhóm CŨ đã có committed=8, dev đổi auto.offset.reset=earliest để mong đọc lại từ 0:
    Quyết định: dùng committed offset hợp lệ (8) — auto.offset.reset KHÔNG kích hoạt
    Đọc được=2 (8, 9) | Số bản ghi lịch sử (0..7) phát lại được=0/8

[5] Retention xoá offset 0..4 -&gt; vùng hợp lệ còn [5..10], nhóm còn giữ committed=2 (out of range):
    - policy=earliest -&gt; start=5 | đọc=5 | mất khoảng trống từ offset 2=3 bản ghi
    - policy=latest   -&gt; start=10 | đọc=0 | mất khoảng trống từ offset 2=8 bản ghi
    - policy=none     -&gt; NÉM LỖI: OffsetOutOfRangeException: group=labflow-offline-report P0 committed=2 nằm ngoài vùng hợp lệ [5..10]</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Changing <code>auto.offset.reset=earliest</code> (or <code>fromBeginning: true</code> in KafkaJS) does NOT rewind an existing consumer group!</strong> Look at Scenario 4 above: <strong>0/8 historical records were replayed</strong> because committed offset <code>8</code> was still valid in <code>__consumer_offsets</code>. To genuinely replay history on Kafka, you must either (a) stop all consumers in the group and run <code>kafka-consumer-groups.sh --reset-offsets --to-earliest --execute</code> (or <code>--to-offset</code> / <code>--to-datetime</code>), (b) call <code>seekToBeginning()</code> in code, or (c) start with a brand-new <code>group.id</code>. And look at Scenario 5: out-of-range resets (<code>OffsetOutOfRangeException</code> under <code>none</code>) occur only while the group's committed offset is <strong>still retained</strong> in <code>__consumer_offsets</code> (for instance, when <code>offsets.retention.minutes</code> is longer than topic log retention, or when the group stays active while its lag outstrips retention) — in that situation, <code>latest</code> silently skips even the 5 surviving records (<code>5..9</code>), losing <strong>8 records</strong> instead of 3! (If an empty group stays down longer than the default <code>offsets.retention.minutes=10080</code> = 7 days, its committed offset is deleted first, so <code>none</code> throws <code>NoOffsetForPartitionException</code> instead.)</p></div>

<h3>4. Your first Java Consumer — single-threaded rule, live JDK 21 <code>wakeup()</code> simulation, and real <code>KafkaConsumer</code> code</h3>
<p>Before writing a single line of Java consumer code, memorize a rule that surprises every developer coming from <code>KafkaProducer</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Lesson 2.1</a>): <strong><code>KafkaProducer</code> is thread-safe, whereas <code>KafkaConsumer</code> is strictly NOT thread-safe!</strong> Sharing one <code>KafkaConsumer</code> instance across two Java threads triggers <code>ConcurrentModificationException</code> immediately via an internal lightweight lock check (<code>acquire()</code>).</p>
<p>There is <strong>exactly ONE method</strong> on <code>KafkaConsumer</code> that is safe to call from another thread: <strong><code>consumer.wakeup()</code></strong>. Why? Because your consumer loop spends its life blocked inside <code>poll(Duration.ofMillis(500))</code>. When Kubernetes or Docker sends <code>SIGTERM</code> during a deployment, a JVM <code>ShutdownHook</code> thread calls <code>consumer.wakeup()</code>, forcing <code>poll()</code> on the main thread to throw <code>WakeupException</code>, drop straight into <code>finally { consumer.close(); }</code>, commit final offsets, and send a <code>LeaveGroup</code> request to the broker.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Signal</span><span class="lz-t">SIGTERM / Ctrl+C</span><span class="lz-d">Docker, Kubernetes, or your terminal asks the JVM to shut down during a rolling deploy.</span></div>
  <div class="lz-step"><span class="lz-k">Hook Thread</span><span class="lz-t"><code>consumer.wakeup()</code></span><span class="lz-d">The JVM shutdown hook thread calls the one thread-safe method on <code>KafkaConsumer</code> and waits for the main loop thread to finish (<code>mainThread.join()</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Main Thread</span><span class="lz-t"><code>WakeupException</code></span><span class="lz-d"><code>poll()</code> aborts immediately with <code>WakeupException</code>. Your <code>catch</code> block treats it as an expected exit signal, not an error.</span></div>
  <div class="lz-step"><span class="lz-k">Cleanup</span><span class="lz-t"><code>finally { close(); }</code></span><span class="lz-d">Flushes final offset commits, sends <code>LeaveGroup</code> so the group starts rebalancing immediately instead of waiting for <code>session.timeout.ms=45000</code> to expire, and closes sockets cleanly.</span></div>
</div>

<p>Let's run Demo 3 right now on OpenJDK 21 (pure Java, zero external jars) to watch both <code>ConcurrentModificationException</code> and the cross-thread <code>wakeup()</code> + <code>close()</code> handshake happen live:</p>
<pre><code class="language-java"><span class="tok-comment">// chay/kafka-3-1-consumer-co-ban/03-mo-phong-java-consumer-wakeup.java</span>
<span class="tok-comment">// Run: java chay/kafka-3-1-consumer-co-ban/03-mo-phong-java-consumer-wakeup.java</span>

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;

public class MoPhongJavaConsumerWakeup {
    static class WakeupException extends RuntimeException {
        WakeupException() { super("Consumer woken up for graceful shutdown"); }
    }

    static class ConsumerRecord {
        final int partition;
        final long offset;
        final String key;
        final String value;
        ConsumerRecord(int p, long o, String k, String v) {
            this.partition = p; this.offset = o; this.key = k; this.value = v;
        }
    }

    static class MiniKafkaConsumer {
        private final String groupId;
        private final List&lt;ConsumerRecord&gt; log;
        private final AtomicLong ownerThreadId = new AtomicLong(-1);
        private final AtomicBoolean wakeupRequested = new AtomicBoolean(false);
        private int position = 0;
        private int committedOffset = 0;
        private boolean closed = false;
        private boolean leftGroupCleanly = false;

        MiniKafkaConsumer(String groupId, List&lt;ConsumerRecord&gt; log) {
            this.groupId = groupId;
            this.log = log;
        }

        private void acquire() {
            long currentId = Thread.currentThread().threadId();
            if (!ownerThreadId.compareAndSet(-1, currentId) &amp;&amp; ownerThreadId.get() != currentId) {
                throw new java.util.ConcurrentModificationException(
                    "KafkaConsumer is not safe for multi-threaded access (owner=" + ownerThreadId.get()
                    + ", caller=" + Thread.currentThread().getName() + ")"
                );
            }
        }

        private void release() { ownerThreadId.set(-1); }

        <span class="tok-comment">// The ONLY method safe to invoke from another thread (e.g., ShutdownHook)</span>
        void wakeup() {
            wakeupRequested.set(true);
            System.out.printf("  [%s] Gọi consumer.wakeup() -&gt; đánh dấu thoát vòng lặp poll()%n",
                Thread.currentThread().getName());
        }

        List&lt;ConsumerRecord&gt; poll(Duration timeout) {
            acquire();
            try {
                if (wakeupRequested.getAndSet(false)) throw new WakeupException();
                List&lt;ConsumerRecord&gt; batch = new ArrayList&lt;&gt;();
                int maxPollRecords = 2;
                while (batch.size() &lt; maxPollRecords &amp;&amp; position &lt; log.size()) {
                    batch.add(log.get(position++));
                }
                if (batch.isEmpty()) {
                    long deadline = System.currentTimeMillis() + timeout.toMillis();
                    while (System.currentTimeMillis() &lt; deadline) {
                        if (wakeupRequested.getAndSet(false)) throw new WakeupException();
                        try { Thread.sleep(10); } catch (InterruptedException ignored) {}
                    }
                }
                return batch;
            } finally {
                release();
            }
        }

        void commitSync() {
            acquire();
            try { committedOffset = position; } finally { release(); }
        }

        void close() {
            if (closed) return;
            committedOffset = position;
            leftGroupCleanly = true;
            closed = true;
            System.out.printf(
                "  [%s] finally -&gt; consumer.close(): commit offset cuối=%d, gửi LeaveGroup cho nhóm '%s' (đóng socket sạch)%n",
                Thread.currentThread().getName(), committedOffset, groupId
            );
        }

        int getCommittedOffset() { return committedOffset; }
        boolean hasLeftGroupCleanly() { return leftGroupCleanly; }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("[MÔ PHỎNG — không phải Kafka thật]");
        List&lt;ConsumerRecord&gt; sampleLog = List.of(
            new ConsumerRecord(0, 0, "BK-501", "{&#92;"room&#92;":&#92;"LAB-A1&#92;",&#92;"action&#92;":&#92;"CREATED&#92;"}"),
            new ConsumerRecord(0, 1, "BK-502", "{&#92;"room&#92;":&#92;"LAB-A1&#92;",&#92;"action&#92;":&#92;"CONFIRMED&#92;"}"),
            new ConsumerRecord(0, 2, "BK-503", "{&#92;"room&#92;":&#92;"LAB-B2&#92;",&#92;"action&#92;":&#92;"CREATED&#92;"}"),
            new ConsumerRecord(0, 3, "BK-504", "{&#92;"room&#92;":&#92;"LAB-B2&#92;",&#92;"action&#92;":&#92;"CANCELLED&#92;"}")
        );

        MiniKafkaConsumer consumer = new MiniKafkaConsumer("labflow-notify-java", sampleLog);

        <span class="tok-comment">// Part 1: Prove single-threaded guard</span>
        System.out.println("&#92;n--- PHẦN 1: Kiểm tra quy tắc đơn luồng của KafkaConsumer ---");
        consumer.acquire();
        Thread rogueThread = new Thread(() -&gt; {
            try {
                consumer.poll(Duration.ofMillis(50));
            } catch (java.util.ConcurrentModificationException ex) {
                System.out.println("  [worker-2] BỊ CHẶN NGAY: " + ex.getClass().getSimpleName() + ": " + ex.getMessage());
            }
        }, "worker-2");
        rogueThread.start();
        rogueThread.join();
        consumer.release();

        <span class="tok-comment">// Part 2: poll() loop + simulated ShutdownHook calling wakeup()</span>
        System.out.println("&#92;n--- PHẦN 2: Vòng lặp poll() và tắt êm bằng wakeup() + finally close() ---");
        Thread shutdownHookSim = new Thread(() -&gt; {
            try { Thread.sleep(120); } catch (InterruptedException ignored) {}
            consumer.wakeup();
        }, "shutdown-hook-thread");
        shutdownHookSim.start();

        int processed = 0;
        try {
            while (true) {
                List&lt;ConsumerRecord&gt; records = consumer.poll(Duration.ofMillis(100));
                for (ConsumerRecord rec : records) {
                    processed++;
                    System.out.printf("  [%s] Xử lý P%d@%d key=%s value=%s%n",
                        Thread.currentThread().getName(), rec.partition, rec.offset, rec.key, rec.value);
                }
                if (!records.isEmpty()) {
                    consumer.commitSync();
                }
            }
        } catch (WakeupException expected) {
            System.out.printf("  [%s] Đã bắt WakeupException dự kiến -&gt; thoát vòng lặp an toàn%n",
                Thread.currentThread().getName());
        } finally {
            consumer.close();
        }
        shutdownHookSim.join();

        System.out.printf(
            "Tổng kết Java: đã xử lý=%d/4 | committedOffset=%d | LeaveGroup gửi thành công=%s%n",
            processed, consumer.getCommittedOffset(), consumer.hasLeftGroupCleanly()
        );
    }
}</code></pre>
<p>Real output on the authoring machine (macOS arm64, OpenJDK 21.0.9):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]

--- PHẦN 1: Kiểm tra quy tắc đơn luồng của KafkaConsumer ---
  [worker-2] BỊ CHẶN NGAY: ConcurrentModificationException: KafkaConsumer is not safe for multi-threaded access (owner=1, caller=worker-2)

--- PHẦN 2: Vòng lặp poll() và tắt êm bằng wakeup() + finally close() ---
  [main] Xử lý P0@0 key=BK-501 value={"room":"LAB-A1","action":"CREATED"}
  [main] Xử lý P0@1 key=BK-502 value={"room":"LAB-A1","action":"CONFIRMED"}
  [main] Xử lý P0@2 key=BK-503 value={"room":"LAB-B2","action":"CREATED"}
  [main] Xử lý P0@3 key=BK-504 value={"room":"LAB-B2","action":"CANCELLED"}
  [shutdown-hook-thread] Gọi consumer.wakeup() -&gt; đánh dấu thoát vòng lặp poll()
  [main] Đã bắt WakeupException dự kiến -&gt; thoát vòng lặp an toàn
  [main] finally -&gt; consumer.close(): commit offset cuối=4, gửi LeaveGroup cho nhóm 'labflow-notify-java' (đóng socket sạch)
Tổng kết Java: đã xử lý=4/4 | committedOffset=4 | LeaveGroup gửi thành công=true</div>

<p>Now here is the <strong>real Apache Kafka Java <code>KafkaConsumer</code></strong> (<code>org.apache.kafka:kafka-clients</code> + Jackson <code>jackson-databind</code>) that mirrors Demo 3 line for line — notice how we deserialize as raw UTF-8 strings using <code>StringDeserializer</code>, parse JSON with <code>ObjectMapper.readTree()</code> and validate <code>bookingId</code> inside the loop so a poison pill never traps <code>poll()</code>, and wire the JVM shutdown hook with <code>wakeup()</code> + <code>mainThread.join()</code>. Note that this minimal example only <strong>skips + logs</strong> bad records (auto-commit still advances the offset without saving a copy); in production, you must produce the bad record to <code>labflow.bookings.dlt</code> and wait for broker acknowledgement before letting the offset advance (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>). <em>(This snippet is not executed here — it requires the local Kafka broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> and the <code>kafka-clients</code> + <code>jackson-databind</code> Maven/Gradle dependencies; equivalent behavior was verified in Demo 1 and Demo 3 above.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// LabFlowJavaConsumer.java — real org.apache.kafka:kafka-clients + Jackson API (does not run without a broker)</span>
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.clients.consumer.ConsumerRecords;
import org.apache.kafka.clients.consumer.KafkaConsumer;
import org.apache.kafka.common.errors.WakeupException;
import org.apache.kafka.common.serialization.StringDeserializer;

import java.time.Duration;
import java.util.List;
import java.util.Properties;

public class LabFlowJavaConsumer {
    public static void main(String[] args) {
        Properties props = new Properties();
        props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
        props.put(ConsumerConfig.GROUP_ID_CONFIG, "labflow-notify-v1");
        props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
        props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
        props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        props.put(ConsumerConfig.MAX_POLL_RECORDS_CONFIG, "100");
        <span class="tok-comment">// Kafka 4.x default: enable.auto.commit=true (auto.commit.interval.ms=5000); manual commit in Lesson 3.3</span>

        ObjectMapper mapper = new ObjectMapper();
        KafkaConsumer&lt;String, String&gt; consumer = new KafkaConsumer&lt;&gt;(props);
        Thread mainThread = Thread.currentThread();

        Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
            consumer.wakeup(); <span class="tok-comment">// Safe to call from another thread</span>
            try { mainThread.join(); } catch (InterruptedException ignored) {}
        }));

        try {
            consumer.subscribe(List.of("labflow.bookings"));
            while (true) {
                ConsumerRecords&lt;String, String&gt; records = consumer.poll(Duration.ofMillis(500));
                for (ConsumerRecord&lt;String, String&gt; rec : records) {
                    if (rec.value() == null) continue; <span class="tok-comment">// Ignore tombstone (Lesson 5.4)</span>
                    try {
                        <span class="tok-comment">// Parse and validate JSON here so malformed payloads never block poll()</span>
                        JsonNode event = mapper.readTree(rec.value());
                        if (event == null || !event.isObject() || !event.hasNonNull("bookingId") || !event.get("bookingId").isTextual()) {
                            throw new IllegalArgumentException("missing string bookingId");
                        }
                        System.out.printf("[OK] P%d@%d key=%s booking=%s (%s)%n",
                            rec.partition(), rec.offset(), rec.key(),
                            event.get("bookingId").asText(), event.path("action").asText("UNKNOWN"));
                    } catch (Exception parseErr) {
                        <span class="tok-comment">// Minimal demo: skip + log (auto-commit advances offset; no copy is saved in DLT).</span>
                        <span class="tok-comment">// Production: produce to 'labflow.bookings.dlt' and await ack before advancing offset (Lesson 4.4).</span>
                        System.err.printf("[SKIP+LOG] Poison pill P%d@%d: %s%n",
                            rec.partition(), rec.offset(), parseErr.getMessage());
                    }
                }
            }
        } catch (WakeupException expected) {
            System.out.println("Shutdown signal received, exiting poll loop...");
        } finally {
            consumer.close(); <span class="tok-comment">// Commits pending offsets + sends LeaveGroup</span>
        }
    }
}</code></pre>
<p>In Spring Boot applications, you rarely write this <code>while (true)</code> loop by hand — Spring for Apache Kafka wraps the consumer lifecycle behind <code>@KafkaListener</code> and <code>ErrorHandlingDeserializer</code> (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>). Still, knowing the raw <code>poll()</code> loop underneath is what lets you debug why a <code>@KafkaListener</code> stops advancing or rebalances endlessly.</p>

<h3>5. Your first Node.js Consumer — real <code>KafkaJS</code> code, CLI checks, and Java vs. Node.js differences</h3>
<p>Since Node.js is your primary stack, pay close attention to how Node.js Kafka clients expose the exact same broker protocol differently from Java:</p>
<ul>
  <li><strong>No manual <code>while (true)</code> poll loop — and NO background heartbeat thread or timer</strong>: In <code>KafkaJS</code>, you register an async callback — either <code>eachMessage</code> (simpler, processes one record at a time per partition; KafkaJS only sends heartbeats and commits <em>between</em> messages, not on a background timer) or <code>eachBatch</code> (gives you the whole fetched batch plus explicit <code>heartbeat()</code> and <code>resolveOffset()</code> control). Because there is no background heartbeat timer, a single handler running longer than <code>sessionTimeout</code> gets the consumer evicted from the group: for long-running tasks, either call the <code>heartbeat()</code> callback passed into <code>eachMessage</code> or switch to <code>eachBatch</code> and call <code>await heartbeat()</code> periodically.</li>
  <li><strong>Raw <code>Buffer</code> instead of pluggable Deserializer classes</strong>: <code>KafkaJS</code> always hands you <code>message.key</code> and <code>message.value</code> as <code>Buffer | null</code>. You decode UTF-8 and <code>JSON.parse()</code> inside your handler — which actually makes defensive poison-pill handling very natural, as long as you wrap <code>JSON.parse</code> in <code>try/catch</code>! (If an uncaught error escapes <code>eachMessage</code>, KafkaJS restarts the consumer loop and retries the exact same message repeatedly.)</li>
  <li><strong><code>fromBeginning</code> maps to <code>auto.offset.reset</code></strong>: Passing <code>subscribe({ topic: 'labflow.bookings', fromBeginning: true })</code> acts like <code>auto.offset.reset=earliest</code> (and <code>false</code> acts like <code>latest</code>) — and obeys the <strong>exact same Golden Rule</strong>: if the <code>groupId</code> already has a committed offset, <code>fromBeginning: true</code> does nothing!</li>
</ul>
<p>Here is your first clean Node.js consumer in <code>KafkaJS</code> with defensive JSON decoding + field validation and <code>SIGINT</code>/<code>SIGTERM</code> graceful shutdown (see <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a> for full TypeScript production patterns). Just like the Java example above, this starter code only <strong>skips + logs</strong> malformed records (auto-commit moves the offset past them with no copy saved); in production, produce the failed record to <code>labflow.bookings.dlt</code> and wait for broker confirmation before letting the offset advance (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>). <em>(This snippet is not executed here — it requires the local Kafka broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> and the <code>kafkajs</code> package on your machine; equivalent behavior was verified in Demo 1 and Demo 2 above. Remember to check KafkaJS project maintenance activity on GitHub/npm before adopting it for new production services, or evaluate <code>@confluentinc/kafka-javascript</code>.)</em></p>
<pre><code class="language-javascript"><span class="tok-comment">// labflow-notify-consumer.mjs — real KafkaJS API (does not run without a local broker + npm install kafkajs)</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-notify-service',
  brokers: ['localhost:9092'],
});

const consumer = kafka.consumer({
  groupId: 'labflow-notify-v1',
  sessionTimeout: 45000,
  heartbeatInterval: 3000,
});

async function start() {
  await consumer.connect();
  <span class="tok-comment">// fromBeginning: true only applies if 'labflow-notify-v1' has NO valid committed offset yet!</span>
  await consumer.subscribe({ topic: 'labflow.bookings', fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ topic, partition, message, heartbeat }) =&gt; {
      const key = message.key ? message.key.toString('utf8') : null;
      const raw = message.value;
      if (!raw) return; <span class="tok-comment">// Ignore tombstone (null value) — explained in Lesson 5.4</span>

      let event;
      try {
        event = JSON.parse(raw.toString('utf8'));
        <span class="tok-comment">// Also guard against JSON "null" / primitives / missing bookingId so event.bookingId never throws outside try</span>
        if (!event || typeof event.bookingId !== 'string') {
          throw new Error('invalid event');
        }
      } catch (err) {
        <span class="tok-comment">// Minimal demo: skip + log (auto-commit advances offset; no copy is saved in DLT).</span>
        <span class="tok-comment">// Production: produce to 'labflow.bookings.dlt' and await ack before advancing offset (Lesson 4.4).</span>
        console.error(&#96;[SKIP+LOG] Poison pill at &#36;{topic}-P&#36;{partition}@&#36;{message.offset}:&#96;, err.message, raw.toString('hex'));
        return;
      }

      console.log(&#96;[OK] P&#36;{partition}@&#36;{message.offset} key=&#36;{key} booking=&#36;{event.bookingId} (&#36;{event.action})&#96;);
      await heartbeat(); <span class="tok-comment">// Call heartbeat() during slow work (KafkaJS has no background heartbeat timer)</span>
    },
  });
}

const shutdown = async (signal) =&gt; {
  console.log(&#96;Received &#36;{signal}, disconnecting consumer gracefully...&#96;);
  await consumer.disconnect(); <span class="tok-comment">// Commits pending offsets + sends LeaveGroup</span>
  process.exit(0);
};
process.on('SIGINT', () =&gt; shutdown('SIGINT'));
process.on('SIGTERM', () =&gt; shutdown('SIGTERM'));

start().catch((err) =&gt; {
  console.error('Fatal consumer startup error:', err);
  process.exit(1);
});</code></pre>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Java <code>KafkaConsumer</code> (<code>kafka-clients</code>)</th>
      <th>Node.js <code>KafkaJS</code> (pure JS)</th>
      <th>Node.js <code>@confluentinc/kafka-javascript</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Read API model</td>
      <td>Explicit <code>while (true) { poll(timeout) }</code> loop on one thread</td>
      <td>Callback-driven <code>eachMessage</code> / <code>eachBatch</code> on the JS event loop</td>
      <td>Wraps C/C++ <code>librdkafka</code>; provides both native API and KafkaJS-compatible API</td>
    </tr>
    <tr>
      <td>Deserialization</td>
      <td>Pluggable <code>Deserializer&lt;T&gt;</code> runs inside <code>poll()</code> (throws <code>RecordDeserializationException</code>)</td>
      <td>Always delivers raw <code>Buffer | null</code>; you parse UTF-8/JSON in handler</td>
      <td>Delivers raw <code>Buffer</code> (or custom deserializers / Schema Registry integration)</td>
    </tr>
    <tr>
      <td>Start offset option</td>
      <td><code>auto.offset.reset</code>: <code>latest</code> (default) / <code>earliest</code> / <code>none</code></td>
      <td><code>fromBeginning: false</code> (default) / <code>true</code> on <code>subscribe()</code></td>
      <td><code>auto.offset.reset</code> (<code>librdkafka</code> config) or KafkaJS-compatible option</td>
    </tr>
    <tr>
      <td>Graceful shutdown</td>
      <td><code>ShutdownHook</code> → <code>consumer.wakeup()</code> → catch <code>WakeupException</code> → <code>finally { close(); }</code></td>
      <td><code>SIGINT</code>/<code>SIGTERM</code> → <code>await consumer.disconnect()</code></td>
      <td><code>SIGINT</code>/<code>SIGTERM</code> → clean disconnect / close handle</td>
    </tr>
  </tbody>
</table>

<p>When you run the local Kafka 4.4.0 Docker Compose broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> on your own machine, you can inspect the exact same consumer behavior directly from the CLI. <em>(Commands below are not executed here — run them against your local Docker container from Lesson 0.2.)</em></p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Read from the beginning with a named group (shows partition, offset, key, value)</span>
docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh &#92;
  --bootstrap-server localhost:9092 &#92;
  --topic labflow.bookings &#92;
  --group labflow-cli-check &#92;
  --from-beginning &#92;
  --property print.partition=true --property print.offset=true --property print.key=true

<span class="tok-comment"># 2. Inspect committed offset vs. log-end-offset and lag for that group</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 &#92;
  --describe --group labflow-cli-check

<span class="tok-comment"># 3. Rewind an EXISTING stopped group back to offset 0 (remember: auto.offset.reset will NOT do this!)</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 &#92;
  --group labflow-cli-check --topic labflow.bookings &#92;
  --reset-offsets --to-earliest --execute</code></pre>
<p>When you run <code>kafka-consumer-groups.sh --describe</code> on your machine, look at three columns side by side for each partition: <code>CURRENT-OFFSET</code> (the next offset this group has committed to read), <code>LOG-END-OFFSET</code> (the latest offset written to the partition), and <code>LAG</code> (literally <code>LOG-END-OFFSET - CURRENT-OFFSET</code> — the pile of unread work sitting on your consumer's desk).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Doing slow blocking work inside the Java <code>poll()</code> loop past <code>max.poll.interval.ms</code> (or inside KafkaJS <code>eachMessage</code> past <code>sessionTimeout</code>).</strong> In the <strong>Java client</strong>, suppose <code>max.poll.records=500</code> and each LabFlow booking triggers a slow 1-second external email API call: one batch takes <code>500 seconds</code> (&gt; <code>max.poll.interval.ms=300000</code> ms = 300 seconds)! Under the classic protocol, the Java consumer's own heartbeat thread detects the expired poll interval and leaves the group, the coordinator reassigns its partitions (rebalance), and any late commit from that consumer fails — handing the same uncommitted batch to another consumer that hits the exact same stall! <em>Java fix:</em> lower <code>max.poll.records</code> (for example to <code>20</code>–<code>50</code>) so worst-case batch time stays well below <code>max.poll.interval.ms</code>, put strict timeouts on downstream calls, and never share one <code>KafkaConsumer</code> across threads. <em>Node.js <code>KafkaJS</code> note:</em> KafkaJS has <strong>neither <code>max.poll.interval.ms</code> nor <code>max.poll.records</code></strong> — do not try to configure them. Instead, because KafkaJS has no background heartbeat timer, a slow handler exceeding <code>sessionTimeout</code> causes the consumer to be evicted. <em>KafkaJS fix:</em> configure an appropriate <code>sessionTimeout</code>, call <code>await heartbeat()</code> during long work (via <code>eachMessage</code>'s <code>heartbeat</code> argument or inside <code>eachBatch</code>), and set strict timeouts on every network call.</p></div>

<h3>6. "What if…", real-world production lessons, and the attacker's angle</h3>
<p>Let's stress-test your mental model with four "what if" questions you will genuinely hit at work:</p>
<ol>
  <li><strong>What if a Java consumer freezes on a hung downstream TCP call while its background heartbeat thread is still running?</strong> The broker still receives heartbeats every <code>3000</code> ms, and a naive Kubernetes liveness probe that only checks "is the socket connected to Kafka?" still reports <em>Healthy</em>! Once <code>max.poll.interval.ms</code> expires, the Java consumer voluntarily leaves the group and loses its partitions — or worse, if it gets stuck inside a library bug without exiting, lag grows quietly to millions.</li>
  <li><strong>What if you run your local laptop consumer against staging/production with <code>fromBeginning: true</code>?</strong> Just like the common incident (where local dev/test ran with real R2 keys and sent real automated report emails to fake addresses, causing bounced emails and stray objects), pointing a local consumer at a real broker with a fresh <code>group.id</code> and <code>earliest</code> will replay days of real user events and can blast duplicate real emails or webhooks! Always isolate dev/prod credentials and put a sandbox switch on outbound email/webhooks.</li>
  <li><strong>What if your consumer compiles cleanly in CI ("green build") after changing a JSON field name?</strong> Remember the real <strong>18/08/2026</strong> outage on <code>cuongthai.com</code> (building with Alpine/musl instead of glibc passed the build and deploy green, then crashed the API with 502 for ~7 minutes). Similarly, a Kafka consumer with <code>StringDeserializer</code> + <code>JSON.parse</code> compiles green even if the Producer renamed <code>bookingId</code> to <code>booking_id</code> — you only discover the mismatch at runtime unless you test against real serialized bytes and enforce schemas (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>).</li>
  <li><strong>What if you only want to peek at partition 0 offset 42 without joining a consumer group?</strong> Use manual <code>assign([TopicPartition("labflow.bookings", 0)])</code> + <code>seek(tp, 42)</code> instead of <code>subscribe()</code>. That skips group coordination and rebalance completely — great for quick incident forensics tools (never mix <code>subscribe()</code> and <code>assign()</code> on the same consumer instance).</li>
</ol>

<p><strong>Real-world engineering evidence (verified sources):</strong></p>
<ul>
  <li><strong>Cloudflare (24/01/2023)</strong> — in their engineering post <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare documented running Kafka consumers on Kubernetes where legacy liveness probes only checked whether the consumer stayed connected to brokers — so a stuck consumer still looked "healthy". Cloudflare switched to health checks tracking committed offset / consumer lag progression so Kubernetes automatically restarts consumers whose offset stops advancing.</li>
  <li><strong>Cloudflare (19/07/2022)</strong> — in <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (running Kafka in production since 2014 across 14 clusters and ~330 nodes), Cloudflare enforced a strict rule on their "Messagebus" cluster: <strong>one Protobuf message type per topic</strong>, paired with an internal Go client wrapper around Sarama. <em>Lesson takeaway:</em> a discipline like this helps reduce the risk of cross-service serialization/deserialization type mismatches.</li>
</ul>

<div class="callout danger"><p><strong>Attacker's angle (hypothetical scenarios — not attributed to any named company):</strong> How could an attacker or compromised upstream service abuse a naive Kafka Consumer?</p>
<ul>
  <li><strong>Poison-Pill Denial of Service (DoS):</strong> If a topic lacks ACL write restrictions or schema validation, injecting a single malformed byte sequence into each partition freezes every naive consumer that lacks a safe Deserializer wrapper + DLT, causing lag to skyrocket across the entire service.</li>
  <li><strong>Deserialization Remote Code Execution (RCE):</strong> Using unsafe native binary deserializers (such as Java's <code>ObjectInputStream</code>) inside a custom Kafka <code>Deserializer</code> lets anyone who can publish bytes to the topic execute arbitrary code inside your consumer JVM. <em>Defense:</em> never use Java native serialization; use strict schemas (JSON Schema, Avro, Protobuf) and safe parsers.</li>
  <li><strong>Deeply Nested / Oversized JSON CPU Exhaustion:</strong> Publishing megabyte-sized deeply nested JSON payloads causes <code>JSON.parse()</code> to spike CPU and push processing time past <code>max.poll.interval.ms</code> (Java) or <code>sessionTimeout</code> (KafkaJS), triggering cascading rebalance storms. <em>Defense:</em> enforce broker/topic <code>max.message.bytes</code>, validate payload size/schema before parsing, and restrict topic write permissions with Kafka ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</li>
</ul></div>

<h3>How teams do this in production</h3>
<p>In a real backend team (banking/telecom/e-commerce projects or high-scale product teams), nobody deploys a bare <code>while (true)</code> script and crosses their fingers. Production consumer services follow a disciplined playbook:</p>
<ul>
  <li><strong>Standardized internal client wrapper + schema contract:</strong> Every topic has a documented owner, naming convention, and schema reviewed in PRs before deployment; consumers never guess field names or use raw untyped deserializers without validation.</li>
  <li><strong>Safe deserialization + Dead-Letter Topic by default:</strong> Java/Spring teams wrap deserializers in <code>ErrorHandlingDeserializer</code> (Lesson 6.2), and Node.js teams decode <code>Buffer</code> inside a helper that validates with Zod/Ajv and routes bad records to a <code>&lt;topic&gt;.dlt</code> topic with partition/offset metadata instead of crashing the loop.</li>
  <li><strong>Deliberate <code>auto.offset.reset</code> and GitOps topic provisioning:</strong> Topics are provisioned via Terraform/GitOps (never <code>auto.create.topics.enable=true</code>); <code>auto.offset.reset</code> is chosen explicitly per workload (<code>earliest</code> for state/analytics, <code>latest</code> or <code>none</code> for real-time alerts/strict ledgers), and offset resets follow a documented runbook requiring the consumer group to be stopped first.</li>
  <li><strong>Lag-based health checks and alerts:</strong> Monitoring dashboards track consumer lag per group/partition (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>) alongside Cloudflare-style progress liveness checks — alerting if lag climbs continuously or committed offsets stall.</li>
  <li><strong>Graceful shutdown and Testcontainers CI:</strong> Every container handles <code>SIGTERM</code> with <code>wakeup()</code> + <code>close()</code> (Java) or <code>disconnect()</code> (Node.js) within Kubernetes <code>terminationGracePeriodSeconds</code>, and CI runs real integration tests (including a poison-pill test!) against Testcontainers Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] Why do Kafka consumers pull messages instead of the broker pushing them?</strong><br>
  <em>Model answer:</em> Pulling gives each consumer natural backpressure — it fetches only as many records (<code>max.poll.records</code>) as it can handle at its own speed, and lets fast and slow consumer groups read the same topic independently without overwhelming slow services.<br>
  <em>Follow-up "why":</em> "If a consumer pulls when no new messages exist, won't it burn 100% CPU in a tight loop?" → No, <code>poll(timeout)</code> uses long-polling parameters (<code>fetch.min.bytes</code> and <code>fetch.max.wait.ms</code>) so the broker holds the request briefly until data arrives or timeout expires.<br>
  <em>Common mistake:</em> Saying "Kafka pushes messages to consumers as soon as a producer sends them."</li>

  <li><strong>[Junior] We changed <code>auto.offset.reset</code> from <code>latest</code> to <code>earliest</code> and restarted our consumer, but it did NOT re-read yesterday's events. Why?</strong><br>
  <em>Model answer:</em> <code>auto.offset.reset</code> only activates when a consumer group has no committed offset yet or when its committed offset is out of range (deleted by retention). Because the group already had a valid committed offset in <code>__consumer_offsets</code>, Kafka ignored <code>auto.offset.reset</code> and resumed from the committed offset. To replay, stop the group and run <code>kafka-consumer-groups.sh --reset-offsets</code> (or use <code>seek()</code> / a new <code>group.id</code>).<br>
  <em>Follow-up "why":</em> "What happens if an empty consumer group was offline for 10 days while topic retention is 7 days (default settings)?" → Because the default <code>offsets.retention.minutes=10080</code> is also 7 days, the broker deletes the empty group's committed offset after 7 days! When it restarts on day 10, it has <strong>no committed offset</strong>, so <code>auto.offset.reset</code> triggers under the missing-offset case: <code>earliest</code> reads the surviving 7 days (missing the 3 deleted days), <code>latest</code> skips even the surviving 7 days, and <code>none</code> throws <code>NoOffsetForPartitionException</code> (NOT <code>OffsetOutOfRangeException</code>). <code>OffsetOutOfRangeException</code> (as in Demo 2 [5]) only happens when the committed offset is <strong>still retained</strong> while the older log segments are deleted — for example, when <code>offsets.retention.minutes</code> is longer than the topic's log retention, or when the group stays active while its lag falls past retention.<br>
  <em>Common mistake:</em> Claiming "you must delete and recreate the topic to replay messages."</li>

  <li><strong>[1–2 years] A single malformed JSON record entered your topic and your consumer lag is growing rapidly while CPU sits near 100%. What is happening and how do you fix it?</strong><br>
  <em>Model answer:</em> That is a poison-pill deserialization loop. When the <code>Deserializer</code> throws inside <code>poll()</code>, the consumer's fetch position does not advance past the bad offset, so a naive <code>try/catch</code> re-polls the exact same offset endlessly. Fix: catch/wrap deserialization safely (raw <code>ByteArrayDeserializer</code>/<code>Buffer</code> validation or Spring's <code>ErrorHandlingDeserializer</code>), publish the corrupted record with partition/offset headers to a Dead-Letter Topic, and advance/commit past that offset (or <code>seek(tp, badOffset + 1)</code>).<br>
  <em>Follow-up "why":</em> "Why not just drop the malformed message silently?" → Silent drops hide upstream contract bugs and cause unexplainable missing business data; a DLT + alert lets teams inspect and fix the producer.<br>
  <em>Common mistake:</em> Suggesting "increase retries" — retrying a deterministic JSON syntax error 1,000 times still fails 1,000 times.</li>

  <li><strong>[3+ years] Explain the difference between <code>session.timeout.ms</code> and <code>max.poll.interval.ms</code>, and why Java's <code>KafkaConsumer</code> needs <code>wakeup()</code> for shutdown.</strong><br>
  <em>Model answer:</em> In Java's <code>KafkaConsumer</code>, a background heartbeat thread sends heartbeats every <code>heartbeat.interval.ms</code> (<code>3000</code> ms) to satisfy <code>session.timeout.ms</code> (<code>45000</code> ms) — proving the process/network is alive. <code>max.poll.interval.ms</code> (<code>300000</code> ms) tracks the time between application <code>poll()</code> calls — proving processing is not stuck (when exceeded in the classic protocol, the client leaves the group and any late commit fails). Because <code>KafkaConsumer</code> is strictly single-threaded, a shutdown hook cannot call <code>close()</code> directly from another thread (that throws <code>ConcurrentModificationException</code>); it must call the sole thread-safe method <code>wakeup()</code> so the main thread catches <code>WakeupException</code> and runs <code>close()</code> in <code>finally</code>, sending <code>LeaveGroup</code> immediately.<br>
  <em>Follow-up "why":</em> "If the process is killed with <code>SIGKILL</code> instead of <code>SIGTERM</code>, what happens to the consumer group?" → <code>close()</code> never runs and <code>LeaveGroup</code> is never sent, so the coordinator waits up to <code>session.timeout.ms</code> (45 seconds by default) before declaring the member dead and reassigning its partitions.<br>
  <em>Common mistake:</em> Confusing <code>session.timeout.ms</code> with message processing time in Java (in Java <code>KafkaConsumer</code>, heartbeats run on a separate thread, so slow processing trips <code>max.poll.interval.ms</code> — whereas in Node.js <code>KafkaJS</code>, which has no background heartbeat timer, slow processing without calling <code>heartbeat()</code> does trip <code>sessionTimeout</code>!).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Observe batch size and poison pills (Demo 1):</strong> Run <code>node chay/kafka-3-1-consumer-co-ban/01-mo-phong-poll-loop-va-deserializer.mjs</code> with default <code>MAX_POLL_RECORDS=2</code>, then run again with <code>MAX_POLL_RECORDS=4 node chay/kafka-3-1-consumer-co-ban/01-mo-phong-poll-loop-va-deserializer.mjs</code>. Compare the number of polls with data in Scenario B (drops from <code>5</code> to <code>3</code> while valid records stay <code>7</code> and lag stays <code>0</code>) and confirm why Scenario A still stalls at <code>P0@2</code> even with a larger batch size.</li>
    <li><strong>Break and fix <code>auto.offset.reset</code> (Demo 2):</strong> Run <code>node chay/kafka-3-1-consumer-co-ban/02-mo-phong-auto-offset-reset.mjs</code>. Read Scenario 4 and Scenario 5 carefully, then make a scratch copy where you change <code>applyRetentionUpTo(5)</code> to <code>applyRetentionUpTo(7)</code> and predict BEFORE running how many records <code>earliest</code> vs. <code>latest</code> loses from committed offset <code>2</code>.</li>
    <li><strong>Verify Java single-threaded guard &amp; graceful <code>wakeup()</code> (Demo 3):</strong> Run <code>java chay/kafka-3-1-consumer-co-ban/03-mo-phong-java-consumer-wakeup.java</code> (requires JDK 21+). Verify that <code>worker-2</code> is blocked with <code>ConcurrentModificationException</code>, while <code>shutdown-hook-thread</code> cleanly wakes up <code>main</code> so <code>finally</code> commits offset <code>4</code> and sends <code>LeaveGroup</code>.</li>
    <li><strong>(Optional on your local Docker broker from Lesson 0.2):</strong> Start your local Kafka 4.4.0 container and produce 3 valid JSON lines plus 1 broken string (<code>not-json</code>) into <code>labflow.bookings</code> using <code>docker exec -it kafka /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic labflow.bookings</code> (paste e.g. <code>{"bookingId":"BK-1","action":"CREATED"}</code>, <code>{"bookingId":"BK-2","action":"CONFIRMED"}</code>, <code>{"bookingId":"BK-3","action":"CANCELLED"}</code>, then <code>not-json</code>, and press <code>Ctrl+D</code> to exit). Next, read them with <code>docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic labflow.bookings --group labflow-cli-check --from-beginning</code>, and in a second terminal inspect <code>LAG=0</code> with <code>docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group labflow-cli-check</code>. Press <strong><code>Ctrl+C</code></strong> in the first terminal to stop the console consumer first (Kafka refuses to reset offsets for an active group!), then run <code>docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --group labflow-cli-check --topic labflow.bookings --reset-offsets --to-earliest --execute</code> and start the consumer again to watch the replay happen. <em>Note:</em> <code>kafka-console-consumer.sh</code> prints raw text so <code>not-json</code> displays normally without failing — to actually test poison-pill parsing and skip+log isolation on your broker, run the Node.js (<code>labflow-notify-consumer.mjs</code>) or Java (<code>LabFlowJavaConsumer.java</code>) consumer from Sections 4–5 against <code>labflow.bookings</code>.</li>
  </ol>
  <p><strong>Done when:</strong> All three scripts run cleanly on your machine; Demo 1 with <code>MAX_POLL_RECORDS=4</code> prints <code>số lượt poll có dữ liệu=3 | xử lý hợp lệ=7 | cách ly poison=1 | vòng kẹt=0 | tổng lag cuối=0</code>; Demo 2 prints <code>phát lại được=0/8</code> in Scenario 4; and Demo 3 prints <code>LeaveGroup gửi thành công=true</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Pull model</span><span class="v">The consumer fetches batches from brokers at its own pace, providing built-in backpressure instead of letting brokers flood slow workers.</span></div>
  <div class="kv"><span class="k">poll() loop</span><span class="v">The core single-threaded loop of a Kafka Consumer that fetches records, maintains group liveness (<code>max.poll.interval.ms</code>), drives rebalances, and triggers periodic auto-commits.</span></div>
  <div class="kv"><span class="k">Deserializer</span><span class="v">Client-side component converting raw <code>byte[]</code> from Kafka back into application types (<code>String</code>, JSON, Avro, Protobuf); must match the Producer's <code>Serializer</code>.</span></div>
  <div class="kv"><span class="k">Poison pill</span><span class="v">A corrupted or schema-mismatched record that repeatedly fails deserialization or processing and stalls a partition if not quarantined to a Dead-Letter Topic.</span></div>
  <div class="kv"><span class="k">auto.offset.reset</span><span class="v">Fallback policy (<code>latest</code> default, <code>earliest</code>, or <code>none</code>) used ONLY when a group has no valid committed offset or its committed offset is out of retention range.</span></div>
  <div class="kv"><span class="k">High Watermark (HWM)</span><span class="v">The offset immediately after the last record replicated across all In-Sync Replicas (ISR); consumers can only read records with <code>offset &lt; HWM</code>.</span></div>
  <div class="kv"><span class="k">Consumer Lag</span><span class="v">The difference <code>log-end-offset - committed-offset</code>, measuring how many unread records are queued behind a consumer group on a partition.</span></div>
  <div class="kv"><span class="k">wakeup() / WakeupException</span><span class="v">The sole thread-safe method on Java <code>KafkaConsumer</code>, used by shutdown hooks to interrupt a blocked <code>poll()</code> cleanly so <code>finally { close(); }</code> can commit and send <code>LeaveGroup</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Kafka consumers use a <strong>pull model</strong> bounded by <code>max.poll.records</code> (default <code>500</code>) and the partition's <strong>High Watermark</strong>, giving every service natural backpressure and independent reading speeds.</li>
  <li>In Java <code>KafkaConsumer</code>, the <code>poll()</code> loop is not just a fetch call — it keeps the consumer alive against <code>max.poll.interval.ms</code> (default <code>300000</code> ms) while a background thread sends heartbeats every <code>3000</code> ms within <code>session.timeout.ms</code> (<code>45000</code> ms); by contrast, Node.js <code>KafkaJS</code> has no background heartbeat timer and heartbeats only between records/batches (or when you call <code>heartbeat()</code>).</li>
  <li>Brokers are byte-blind: an unhandled <code>Deserializer</code> error inside <code>poll()</code> leaves the fetch position stuck on the poison pill forever; always decode defensively (raw bytes/strings or <code>ErrorHandlingDeserializer</code>) and quarantine bad records.</li>
  <li><code>auto.offset.reset</code> (<code>latest</code> by default in Kafka 4.x) triggers <strong>only</strong> when no valid committed offset exists or retention deleted the old offset — changing it never rewinds an existing group with a valid committed offset.</li>
  <li>Java's <code>KafkaConsumer</code> is strictly single-threaded (shut down cleanly with <code>wakeup()</code> → <code>WakeupException</code> → <code>finally { close(); }</code>), while Node.js <code>KafkaJS</code> uses async callbacks (<code>eachMessage</code>/<code>eachBatch</code>) delivering raw <code>Buffer</code>s and shuts down with <code>consumer.disconnect()</code>.</li>
  <li>Next up: in <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a> we scale from one consumer to a full <strong>Consumer Group</strong> sharing partitions in parallel, and in <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a> we master manual offset commits so crashes neither lose nor silently corrupt work.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Consumer Configs</span><span class="lc-sub">Authoritative reference for <code>auto.offset.reset</code>, <code>max.poll.records</code>, <code>max.poll.interval.ms</code>, <code>session.timeout.ms</code>, and fetch tuning in Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, automatic restarts for unhealthy Kafka consumers (24/01/2023)</span><span class="lc-sub">Real production lesson on why socket-only liveness probes miss stuck Kafka consumers and how tracking committed offset progress solves it.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Using Apache Kafka to process 1 trillion inter-service messages (19/07/2022)</span><span class="lc-sub">How Cloudflare runs 14 Kafka clusters (~330 nodes) and enforces one Protobuf message type per topic with a Go client wrapper on its Messagebus cluster.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation — Consuming Messages</span><span class="lc-sub">Reference for <code>eachMessage</code>, <code>eachBatch</code>, <code>fromBeginning</code>, heartbeats, and graceful disconnect in Node.js.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka JavaScript Client (<code>@confluentinc/kafka-javascript</code>)</span><span class="lc-sub">Official Confluent Node.js client wrapping <code>librdkafka</code> with a KafkaJS-compatible API for high-throughput Node.js consumers.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1 · Consumer và consumer group</span>
<h2>Kafka Consumer tự kéo bản ghi theo nhịp riêng qua một vòng lặp poll() đơn luồng</h2>
<p class="lead">Ở Chương 2, dịch vụ đặt phòng LabFlow của bạn đã trở thành một Producer kỷ luật: biết chuyển sự kiện đặt phòng thành mảng byte UTF-8, chọn key chia partition, chịu lỗi broker nhờ <code>acks=all</code> và gom lô nén gọn. Nhưng mọi bản ghi đó vẫn nằm yên trên đĩa cho tới khi một dịch vụ khác đọc chúng ra và biến thành email xác nhận, thông báo đẩy hay dòng thống kê. Trong bài này bạn sẽ mở nắp ca-pô của một <strong>Kafka Consumer</strong> (bên tiêu thụ sự kiện): vì sao Kafka chọn mô hình <strong>pull</strong> (kéo) thay vì broker <strong>push</strong> (đẩy), vòng lặp <strong><code>poll()</code></strong> (vòng lặp hỏi lấy tin) thật sự làm những việc gì ngoài chuyện kéo dữ liệu, làm sao một <strong>Deserializer</strong> (bộ giải tuần tự hoá) cấu hình lệch nhốt consumer vào vòng lặp <strong>poison pill</strong> (bản ghi độc) vô tận, khi nào <strong><code>auto.offset.reset</code></strong> (chính sách đặt lại vị trí đọc) thật sự kích hoạt (và khi nào nó âm thầm không làm gì cả), rồi tự tay chạy và viết Consumer đầu tiên bằng cả Java lẫn Node.js.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Queues &amp; Background Jobs — Bài 0.1</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis — Bài 8.2 (Streams)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-2-buffer">Node.js — Bài 3.2 (Buffer)</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Java Core — Bài 5.2 (Serialization)</a>: vai trò tách rời Producer–Broker–Consumer nói chung, khác biệt khi đọc stream từ <code>0</code> so với <code>$</code>, thao tác cơ bản với <code>Buffer</code> nhị phân trong Node.js và hiểm hoạ của Java native serialization. Bài này KHÔNG giảng lại các phần nền đó — ta đi thẳng vào cơ chế riêng của Apache Kafka: vòng lặp <code>poll()</code>, ranh giới High Watermark, bẫy poison pill của Deserializer, quy tắc <code>auto.offset.reset</code> và tắt êm bằng <code>wakeup()</code> + <code>close()</code>.</p></div>

<h3>1. Pull (kéo) vs Push (đẩy) — và vòng lặp <code>poll()</code> thật sự làm gì bên trong</h3>
<p>Hãy hình dung hai cách nhận việc ở bàn trực phòng lab trường đại học. Ở broker kiểu <strong>push</strong> (đẩy — như mặc định của RabbitMQ, xem <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot — Bài 14.5</a>), người điều phối cứ thấy đơn mới là ném thẳng xấp hồ sơ lên bàn bạn bất kể bạn có kịp làm không; nếu bạn chậm lại, bàn làm việc tràn ngập hồ sơ trừ khi bạn phải cấu hình giới hạn nhận trước (prefetch). Apache Kafka chọn chiều ngược lại: mô hình <strong>pull</strong> (kéo). Hãy nhớ lại liên tưởng cuốn sổ giao ca chỉ ghi thêm nằm ở quầy trực (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a>): Consumer của bạn rảnh lúc nào mới bước tới quầy, xin đọc "tối đa <code>max.poll.records</code> dòng tính từ chỗ kẹp giấy (offset) hiện tại của tôi", mang lô đó về bàn xử lý xong theo tốc độ của riêng mình rồi mới quay lại xin lô kế tiếp.</p>
<p>Chỉ một quyết định thiết kế đó mang lại cho Kafka Consumer cơ chế <strong>backpressure</strong> (áp suất ngược — bên nhận tự điều tiết nhịp đọc theo sức mình) hoàn toàn tự nhiên: dịch vụ gửi thông báo gọi máy chủ email chậm sẽ không bao giờ bị broker nhồi 10.000 bản ghi/giây làm nổ RAM. Hơn nữa, consumer chậm không hề làm chậm consumer nhanh: dịch vụ thống kê có thể kéo 50.000 bản ghi/giây trên cùng topic trong khi dịch vụ gửi mail thong thả kéo 200 bản ghi/giây.</p>
<p>Nhưng đây là điểm người mới hay hiểu nhầm ngay ngày đầu: gọi <code>consumer.poll(timeout)</code> <strong>KHÔNG CHỈ là một lệnh đọc mạng</strong>. Trong client chuẩn Java <code>KafkaConsumer</code>, vòng lặp <code>poll()</code> là trái tim điều phối toàn bộ vòng đời của consumer. Mỗi lượt gọi <code>poll()</code> vừa kết nối Group Coordinator (bộ điều phối nhóm), nhận phân công partition, đặt lại đồng hồ sống được kiểm theo <code>max.poll.interval.ms</code> (mặc định <code>300000</code> ms = 5 phút ở Kafka 4.x), kích hoạt tự động lưu vị trí đọc nếu <code>enable.auto.commit=true</code> (mặc định, chu kỳ <code>auto.commit.interval.ms=5000</code> ms), kéo mảng byte tới đúng ranh giới <strong>High Watermark</strong> (mực nước cao — chỉ đọc bản ghi đã chép đủ toàn bộ ISR, xem <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>), và chạy bộ Deserializer của bạn.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đăng ký (Subscribe / Assign)</span><span class="lz-d">Bạn gọi <code>subscribe(["labflow.bookings"])</code> kèm <code>group.id</code> (hoặc <code>assign()</code> gán tay khi debug). Lúc này CHƯA có dữ liệu nào chạy qua mạng cho tới lượt <code>poll()</code> đầu tiên.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Vào nhóm &amp; chốt vị trí bắt đầu</span><span class="lz-d">Lượt <code>poll()</code> đầu tiên hỏi Group Coordinator, nhận các partition được chia, tra vị trí đã lưu trong <code>__consumer_offsets</code>, hoặc chạy <code>auto.offset.reset</code> nếu chưa có vị trí hợp lệ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kéo tới High Watermark</span><span class="lz-d">Consumer kéo mảng byte từ leader của từng partition tính từ con trỏ đọc trong RAM (<em>position</em>), bị chặn chặt ở <strong>High Watermark</strong> (bản ghi đã chép đủ ISR) và tối đa <code>max.poll.records</code> (mặc định <code>500</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Giải tuần tự hoá (Deserialize)</span><span class="lz-d"><code>key.deserializer</code> và <code>value.deserializer</code> đổi mảng byte thành đối tượng Java (còn Node.js đưa bạn <code>Buffer</code> thô để tự giải mã). Dãy byte hỏng sẽ nổ ngay tại tầng này trước khi chạm vào code nghiệp vụ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Xử lý &amp; Lưu offset</span><span class="lz-d">Vòng lặp xử lý lô bản ghi, giữ tổng thời gian xử lý nhỏ hơn hẳn <code>max.poll.interval.ms</code> (mặc định <code>300000</code> ms). Song song đó, ở Java <code>KafkaConsumer</code>, một luồng nền gửi <strong>heartbeat</strong> (nhịp tim) mỗi <code>heartbeat.interval.ms</code> (<code>3000</code> ms) trong hạn <code>session.timeout.ms</code> (<code>45000</code> ms).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Tắt êm (Graceful Shutdown)</span><span class="lz-d">Khi deploy hoặc nhận <code>SIGTERM</code>, một luồng khác gọi <code>consumer.wakeup()</code> (Java) hoặc <code>consumer.disconnect()</code> (Node.js) để thoát vòng lặp gọn, lưu offset cuối và gửi <code>LeaveGroup</code> (báo rời nhóm).</span></div>
</div>

<p>Hãy phân biệt rạch ròi hai ngưỡng thời gian mà rất nhiều lập trình viên hay nhầm khi đi phỏng vấn:</p>
<ul>
  <li><strong><code>heartbeat.interval.ms</code> (mặc định <code>3000</code> ms) và <code>session.timeout.ms</code> (mặc định <code>45000</code> ms)</strong>: trong Java <code>KafkaConsumer</code>, cặp này do một luồng nền (background heartbeat thread) đảm nhiệm để chứng minh <em>"tiến trình và kết nối TCP vẫn còn sống"</em>. <strong>Lưu ý quan trọng với Node.js <code>KafkaJS</code>:</strong> KafkaJS <em>không</em> có luồng hay bộ hẹn giờ heartbeat nền — heartbeat chỉ được gửi xen giữa các bản ghi hoặc lô, nên một handler chạy lâu hơn <code>sessionTimeout</code> sẽ làm consumer bị loại khỏi nhóm nếu bạn không tự gọi <code>heartbeat()</code>.</li>
  <li><strong><code>max.poll.interval.ms</code> (mặc định <code>300000</code> ms = 5 phút)</strong>: được client Java kiểm tra giữa hai lần gọi <code>poll()</code> liên tiếp trên luồng ứng dụng. Nó trả lời câu hỏi: <em>"code xử lý của bạn có đang tiến triển thật không, hay đang treo cứng ở một câu SQL chậm / API ngoài không phản hồi?"</em> Với giao thức consumer group classic (mặc định), broker <em>không</em> đo khoảng cách giữa hai lần gọi <code>poll()</code>; thay vào đó, chính luồng heartbeat của client Java phát hiện đã vượt <code>max.poll.interval.ms</code> rồi tự rời nhóm (gửi <code>LeaveGroup</code>). Group Coordinator sau đó kích hoạt <strong>rebalance</strong> để chia lại partition, và mọi lệnh commit offset muộn từ consumer đó sẽ thất bại (ta sẽ mổ xẻ kỹ bão rebalance ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>).</li>
</ul>
<p>Ngoài ra, Kafka cho phép bạn tinh chỉnh kích thước và thời gian chờ gom dữ liệu của mỗi lượt kéo qua các tham số như <code>fetch.min.bytes</code> (số byte tối thiểu broker gom trước khi trả lời), <code>fetch.max.wait.ms</code> (thời gian tối đa broker đợi gom đủ byte) và <code>max.partition.fetch.bytes</code> (xem bảng Consumer Configs chính thức tại <code>kafka.apache.org/documentation</code> để tra mặc định từng phiên bản): tăng mức byte gom tối thiểu giúp giảm số lượt hỏi qua mạng đổi lấy vài mili-giây độ trễ, tương tự cặp <code>linger.ms</code> và <code>batch.size</code> phía Producer.</p>

<div class="note-ct"><strong>Liên hệ thật với cuongthai.com (CT Work):</strong> Trong CT Work, các agent AI nhận việc bằng cơ chế <em>lease</em> (thuê việc có hạn) và phải gửi nhịp tim (heartbeat) đều đặn; một bộ quét chạy mỗi 60 giây — agent nào hết hạn lease sẽ bị gắn cờ <code>Blocked</code> và báo cho người phụ trách. Cơ chế kiểm sống của Kafka Consumer giải đúng bài toán hệ phân tán đó: nếu một container bị treo cứng hoặc chết OOM không kịp báo trước, coordinator không thể chờ vô hạn — nó huỷ tư cách thành viên sau <code>session.timeout.ms</code> (hoặc client Java tự rời nhóm khi thời gian xử lý vượt <code>max.poll.interval.ms</code>) rồi giao lại partition cho consumer khác còn khoẻ.</div>

<h3>2. Deserializer (bộ giải tuần tự hoá) và bẫy vòng lặp Poison Pill vô tận</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Bài 2.1</a> bạn đã chứng minh broker Kafka hoàn toàn <strong>mù kiểu dữ liệu</strong> (byte-blind): broker không quan tâm bạn ghi chuỗi UTF-8, JSON, Avro hay 5 byte nhị phân vô nghĩa. Phía gửi dùng <code>Serializer&lt;T&gt;</code> biến đối tượng thành mảng <code>byte[]</code>. Phía nhận buộc phải dùng ảnh gương đối xứng: <strong><code>Deserializer&lt;T&gt;</code></strong> biến mảng <code>byte[]</code> trở lại thành <code>T</code>.</p>
<p>Chuyện gì xảy ra nếu một dịch vụ khác đẩy nhầm một bản ghi hỏng — ví dụ 5 byte nhị phân lỗi UTF-8 hoặc chuỗi JSON cắt cụt — vào topic <code>labflow.bookings</code> tại offset <code>2</code>? Bản ghi hỏng đó trong nghề gọi là <strong>poison pill</strong> (viên thuốc độc / bản ghi độc: chỉ một viên thuốc hỏng nằm chắn trên băng chuyền cũng đủ làm consumer nuốt phải rồi lăn ra chết đi sống lại mãi không qua nổi).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Nhật ký Broker</span><span class="lz-v">Lưu mảng byte thô tại P0@offset=2 (<code>00 01 41 42 ff</code>) nằm xen giữa các bản ghi JSON hợp lệ ở offset 0, 1, 3, 4. Broker không từ chối bản ghi lệch kiểu trừ khi có quy ước/schema (Bài 5.3).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Đệm kéo (Fetcher)</span><span class="lz-v">Consumer kéo byte thô tới đúng <strong>High Watermark</strong> (<code>HWM=4</code>, nên offset 4 chưa chép đủ ISR tạm thời vô hình) và giữ con trỏ đọc <em>position</em> trong RAM cho từng partition.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Deserializer</span><span class="lz-v">Đổi <code>byte[]</code> → đối tượng ngay bên trong <code>poll()</code>. Nếu nó ném <code>RecordDeserializationException</code> tại offset 2, <strong>con trỏ đọc của consumer KHÔNG tự tiến qua offset 2</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Code ứng dụng &amp; DLT</span><span class="lz-v">Consumer an toàn bọc bước giải mã (nhận <code>byte[]</code>/<code>Buffer</code> thô rồi tự kiểm tra, hoặc dùng <code>ErrorHandlingDeserializer</code> của Spring), đẩy bản ghi độc sang <strong>Dead-Letter Topic</strong> (khay thư chết) và cho offset tiến tiếp.</span></div>
</div>

<p>Hãy chạy thật <strong>Demo 1</strong> trên máy của bạn (thuần Node.js, không cần cài gói) để nhìn tận mắt cả ranh giới High Watermark lẫn vòng lặp kẹt poison pill ở offset <code>2</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-1-consumer-co-ban/01-mo-phong-poll-loop-va-deserializer.mjs</span>
<span class="tok-comment">// Chạy: node chay/kafka-3-1-consumer-co-ban/01-mo-phong-poll-loop-va-deserializer.mjs</span>
<span class="tok-comment">// Thử chỉnh: MAX_POLL_RECORDS=4 node chay/kafka-3-1-consumer-co-ban/01-mo-phong-poll-loop-va-deserializer.mjs</span>

const MAX_POLL_RECORDS = Number(process.env.MAX_POLL_RECORDS ?? 2);

class RecordDeserializationException extends Error {
  constructor(topic, partition, offset, causeMsg) {
    super(&#96;Deserialization failed at &#36;{topic}-P&#36;{partition}@offset=&#36;{offset}: &#36;{causeMsg}&#96;);
    this.name = 'RecordDeserializationException';
    this.topic = topic;
    this.partition = partition;
    this.offset = offset;
  }
}

function createBroker() {
  const mkJson = (obj) =&gt; Buffer.from(JSON.stringify(obj), 'utf8');
  return {
    topic: 'labflow.bookings',
    partitions: [
      {
        id: 0,
        <span class="tok-comment">// Offset 4 &gt;= highWatermark=4 (chưa chép đủ ISR) nên consumer chỉ đọc được offset &lt; 4</span>
        highWatermark: 4,
        records: [
          { offset: 0, key: Buffer.from('BK-301'), value: mkJson({ bookingId: 'BK-301', room: 'LAB-A1', action: 'CREATED' }) },
          { offset: 1, key: Buffer.from('BK-302'), value: mkJson({ bookingId: 'BK-302', room: 'LAB-A1', action: 'CONFIRMED' }) },
          <span class="tok-comment">// Poison pill: dịch vụ khác ghi nhầm 5 byte nhị phân (không phải JSON UTF-8 hợp lệ)</span>
          { offset: 2, key: Buffer.from('BK-BAD'), value: Buffer.from([0x00, 0x01, 0x41, 0x42, 0xff]) },
          { offset: 3, key: Buffer.from('BK-304'), value: mkJson({ bookingId: 'BK-304', room: 'LAB-A2', action: 'CREATED' }) },
          { offset: 4, key: Buffer.from('BK-305'), value: mkJson({ bookingId: 'BK-305', room: 'LAB-A2', action: 'CANCELLED' }) },
        ],
      },
      {
        id: 1,
        highWatermark: 3,
        records: [
          { offset: 0, key: Buffer.from('BK-303'), value: mkJson({ bookingId: 'BK-303', room: 'LAB-B1', action: 'CREATED' }) },
          { offset: 1, key: Buffer.from('BK-306'), value: mkJson({ bookingId: 'BK-306', room: 'LAB-B2', action: 'CREATED' }) },
          { offset: 2, key: Buffer.from('BK-307'), value: mkJson({ bookingId: 'BK-307', room: 'LAB-B2', action: 'CONFIRMED' }) },
        ],
      },
    ],
  };
}

function strictJsonDeserializer(topic, partition, offset, rawBuf) {
  try {
    const text = rawBuf.toString('utf8');
    if (text.includes('&#92;uFFFD')) throw new Error('invalid UTF-8 byte sequence');
    const obj = JSON.parse(text);
    if (!obj || typeof obj.bookingId !== 'string') throw new Error('missing bookingId');
    return obj;
  } catch (err) {
    throw new RecordDeserializationException(topic, partition, offset, err.message);
  }
}

<span class="tok-comment">// Kịch bản A: Deserializer ném lỗi ngay bên trong poll(), catch ngây thơ không seek()</span>
function runNaiveConsumer(broker) {
  const positions = [0, 0];
  let processed = 0;
  let stuckRetries = 0;

  console.log('&#92;n--- KỊCH BẢN A: Consumer ngây thơ (catch lỗi Deserializer nhưng KHÔNG seek qua offset hỏng) ---');
  for (let loop = 1; loop &lt;= 6; loop++) {
    try {
      const batch = [];
      let remaining = MAX_POLL_RECORDS;
      let hitPoison = false;
      for (const p of broker.partitions) {
        while (remaining &gt; 0 &amp;&amp; positions[p.id] &lt; p.highWatermark) {
          const rec = p.records[positions[p.id]];
          try {
            const decoded = strictJsonDeserializer(broker.topic, p.id, rec.offset, rec.value);
            batch.push({ partition: p.id, offset: rec.offset, key: rec.key.toString('utf8'), value: decoded });
            positions[p.id]++;
            remaining--;
          } catch (err) {
            <span class="tok-comment">// Giống Fetcher thật của Kafka Java: trả lô hợp lệ đứng trước poison pill, giữ position tại offset hỏng</span>
            if (batch.length &gt; 0) {
              hitPoison = true;
              break;
            }
            throw err;
          }
        }
        if (hitPoison) break;
      }
      for (const item of batch) {
        processed++;
        console.log(&#96;  [Poll #&#36;{loop}] OK  P&#36;{item.partition}@&#36;{item.offset} key=&#36;{item.key} booking=&#36;{item.value.bookingId} (&#36;{item.value.action})&#96;);
      }
    } catch (err) {
      stuckRetries++;
      console.log(&#96;  [Poll #&#36;{loop}] ERR &#36;{err.message} -&gt; position P0 vẫn đứng yên tại offset=&#36;{positions[0]}!&#96;);
    }
  }
  const p0LagVisible = broker.partitions[0].highWatermark - positions[0];
  console.log(
    &#96;Tổng kết A: xử lý hợp lệ=&#36;{processed} | số vòng kẹt tại P0@2=&#36;{stuckRetries} | &#96; +
    &#96;bản ghi sau poison (P0@3) chưa đọc=&#36;{broker.partitions[0].highWatermark - 3} | lag hiển thị P0=&#36;{p0LagVisible}&#96;
  );
}

<span class="tok-comment">// Kịch bản B: Bọc Deserializer an toàn (nhận byte[] rồi parse) + cách ly Poison Pill + tiến position</span>
function runSafeConsumer(broker) {
  const positions = [0, 0];
  let processed = 0;
  const quarantine = [];
  let pollCount = 0;
  let hwmRaised = false;

  console.log('&#92;n--- KỊCH BẢN B: Consumer an toàn (bọc Deserializer, cách ly Poison Pill, tiến offset) ---');
  for (let loop = 1; loop &lt;= 8; loop++) {
    const batch = [];
    let remaining = MAX_POLL_RECORDS;
    for (const p of broker.partitions) {
      while (remaining &gt; 0 &amp;&amp; positions[p.id] &lt; p.highWatermark) {
        const rec = p.records[positions[p.id]];
        positions[p.id]++;
        remaining--;
        try {
          const decoded = strictJsonDeserializer(broker.topic, p.id, rec.offset, rec.value);
          batch.push({ ok: true, partition: p.id, offset: rec.offset, key: rec.key.toString('utf8'), value: decoded });
        } catch (err) {
          batch.push({ ok: false, partition: p.id, offset: rec.offset, hex: rec.value.toString('hex'), error: err.message });
        }
      }
    }
    if (batch.length === 0) {
      if (!hwmRaised) {
        hwmRaised = true;
        broker.partitions[0].highWatermark = 5;
        console.log('  [Broker] ISR của P0 đã bắt kịp -&gt; High Watermark P0 tăng 4 -&gt; 5 (mở khoá P0@4)');
        continue;
      }
      break;
    }
    pollCount++;
    for (const item of batch) {
      if (item.ok) {
        processed++;
        console.log(&#96;  [Poll #&#36;{pollCount}] OK  P&#36;{item.partition}@&#36;{item.offset} key=&#36;{item.key} booking=&#36;{item.value.bookingId} (&#36;{item.value.action})&#96;);
      } else {
        quarantine.push(item);
        console.log(&#96;  [Poll #&#36;{pollCount}] DLT Cách ly poison pill P&#36;{item.partition}@&#36;{item.offset} hex=&#36;{item.hex}&#96;);
      }
    }
  }
  const totalLag = broker.partitions.reduce((sum, p) =&gt; sum + (p.records.length - positions[p.id]), 0);
  console.log(
    &#96;Tổng kết B: số lượt poll có dữ liệu=&#36;{pollCount} | xử lý hợp lệ=&#36;{processed} | &#96; +
    &#96;cách ly poison=&#36;{quarantine.length} | vòng kẹt=0 | tổng lag cuối=&#36;{totalLag}&#96;
  );
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Cấu hình: topic=labflow.bookings | partitions=2 | max.poll.records=&#36;{MAX_POLL_RECORDS}&#96;);
console.log('Trạng thái log ban đầu: P0 có 5 bản ghi (0..4, HWM=4 -&gt; offset 4 tạm ẩn; offset 2 là poison pill), P1 có 3 bản ghi (0..2, HWM=3).');

runNaiveConsumer(createBroker());
runSafeConsumer(createBroker());</code></pre>
<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — mô phỏng tất định nên số đếm trên máy bạn sẽ giống hệt):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình: topic=labflow.bookings | partitions=2 | max.poll.records=2
Trạng thái log ban đầu: P0 có 5 bản ghi (0..4, HWM=4 -&gt; offset 4 tạm ẩn; offset 2 là poison pill), P1 có 3 bản ghi (0..2, HWM=3).

--- KỊCH BẢN A: Consumer ngây thơ (catch lỗi Deserializer nhưng KHÔNG seek qua offset hỏng) ---
  [Poll #1] OK  P0@0 key=BK-301 booking=BK-301 (CREATED)
  [Poll #1] OK  P0@1 key=BK-302 booking=BK-302 (CONFIRMED)
  [Poll #2] ERR Deserialization failed at labflow.bookings-P0@offset=2: invalid UTF-8 byte sequence -&gt; position P0 vẫn đứng yên tại offset=2!
  [Poll #3] ERR Deserialization failed at labflow.bookings-P0@offset=2: invalid UTF-8 byte sequence -&gt; position P0 vẫn đứng yên tại offset=2!
  [Poll #4] ERR Deserialization failed at labflow.bookings-P0@offset=2: invalid UTF-8 byte sequence -&gt; position P0 vẫn đứng yên tại offset=2!
  [Poll #5] ERR Deserialization failed at labflow.bookings-P0@offset=2: invalid UTF-8 byte sequence -&gt; position P0 vẫn đứng yên tại offset=2!
  [Poll #6] ERR Deserialization failed at labflow.bookings-P0@offset=2: invalid UTF-8 byte sequence -&gt; position P0 vẫn đứng yên tại offset=2!
Tổng kết A: xử lý hợp lệ=2 | số vòng kẹt tại P0@2=5 | bản ghi sau poison (P0@3) chưa đọc=1 | lag hiển thị P0=2

--- KỊCH BẢN B: Consumer an toàn (bọc Deserializer, cách ly Poison Pill, tiến offset) ---
  [Poll #1] OK  P0@0 key=BK-301 booking=BK-301 (CREATED)
  [Poll #1] OK  P0@1 key=BK-302 booking=BK-302 (CONFIRMED)
  [Poll #2] DLT Cách ly poison pill P0@2 hex=00014142ff
  [Poll #2] OK  P0@3 key=BK-304 booking=BK-304 (CREATED)
  [Poll #3] OK  P1@0 key=BK-303 booking=BK-303 (CREATED)
  [Poll #3] OK  P1@1 key=BK-306 booking=BK-306 (CREATED)
  [Poll #4] OK  P1@2 key=BK-307 booking=BK-307 (CONFIRMED)
  [Broker] ISR của P0 đã bắt kịp -&gt; High Watermark P0 tăng 4 -&gt; 5 (mở khoá P0@4)
  [Poll #5] OK  P0@4 key=BK-305 booking=BK-305 (CANCELLED)
Tổng kết B: số lượt poll có dữ liệu=5 | xử lý hợp lệ=7 | cách ly poison=1 | vòng kẹt=0 | tổng lag cuối=0</div>

<p>Đặt Kịch bản A và Kịch bản B cạnh nhau, bạn thấy ngay hai bài học thực chiến cực đắt giá:</p>
<ol>
  <li><strong>Ở Kịch bản A</strong>, sau khi xử lý xong <code>P0@0</code> và <code>P0@1</code>, consumer đụng 5 byte hỏng tại <code>P0@2</code> và quay vòng <strong>5 lượt liên tiếp tại đúng offset 2</strong> (trên production đó là vòng lặp vô hạn đốt CPU và bơm đầy ổ đĩa log stack trace!). Mọi bản ghi hợp lệ xếp phía sau như <code>P0@3</code> và cả partition <code>P1</code> trong consumer đơn này đều bị đóng băng.</li>
  <li><strong>Ở Kịch bản B</strong>, chú ý hai chi tiết: (a) cách ly <code>P0@2</code> và cho con trỏ đọc tiến tiếp giúp xử lý trọn <strong>7 bản ghi hợp lệ</strong> trên cả hai partition với <strong>0 vòng kẹt</strong> và <strong>tổng lag cuối = 0</strong>; và (b) <code>P0@4</code> (<code>BK-305</code>) hoàn toàn tàng hình suốt Poll #1–#4 vì <code>highWatermark=4</code>, chỉ xuất hiện ở Poll #5 ngay khi follower ISR bắt kịp và nâng <code>highWatermark</code> lên <code>5</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bắt <code>RecordDeserializationException</code> trong <code>catch</code> mà không gọi <code>seek()</code> sẽ tạo vòng lặp poison pill vô tận.</strong> Ở <code>KafkaConsumer</code> Java thật, khi <code>poll()</code> ném <code>RecordDeserializationException</code> tại <code>(topicPartition, offset)</code> mà khối <code>catch</code> chỉ in log rồi để vòng <code>while</code> chạy tiếp, lượt <code>poll()</code> sau sẽ đụng lại đúng offset đó mãi mãi. Bạn phải chọn một trong ba cách phòng: (1) nhận <code>ByteArrayDeserializer</code> / <code>StringDeserializer</code> rồi tự parse an toàn trong thân vòng lặp, (2) lấy <code>ex.topicPartition()</code> và <code>ex.offset()</code> rồi gọi <code>consumer.seek(tp, ex.offset() + 1)</code> sau khi lưu dấu vết lỗi, hoặc (3) trong Spring Kafka bọc bằng <code>ErrorHandlingDeserializer</code> kết hợp Dead-Letter Topic (sẽ học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>).</p></div>

<h3>3. <code>auto.offset.reset</code>: ba chính sách và hiểu nhầm số 1 của người mới</h3>
<p>Giả sử dịch vụ đặt phòng LabFlow đã ghi sẵn 8 sự kiện lịch sử (offset <code>0..7</code>) vào <code>labflow.bookings</code> trước khi dịch vụ gửi thông báo mới của bạn bật lên lần đầu. Consumer mới đó phải bắt đầu đọc từ dòng <code>0</code> (toàn bộ lịch sử) hay từ dòng <code>8</code> (chỉ đọc sự kiện mới từ giây phút này trở đi)?</p>
<p>Đó là việc của <strong><code>auto.offset.reset</code></strong> (chính sách đặt lại vị trí đọc mặc định) — và bạn BẮT BUỘC phải thuộc lòng điều kiện kích hoạt chính xác của nó, vì hiểu nhầm câu này gây ra cực nhiều sự cố thực tế:</p>
<div class="callout warn"><p><strong>Luật vàng của <code>auto.offset.reset</code>:</strong> Tham số này CHỈ kích hoạt trong đúng HAI tình huống: (1) <code>group.id</code> đó <strong>CHƯA CÓ committed offset</strong> (vị trí đã xác nhận lưu) nào trong topic nội bộ <code>__consumer_offsets</code> (nhóm hoàn toàn mới, hoặc nhóm rỗng tắt lâu quá hạn <code>offsets.retention.minutes=10080</code> = 7 ngày mặc định nên offset đã bị xoá), HOẶC (2) committed offset <strong>vẫn còn được giữ</strong> trong <code>__consumer_offsets</code> nhưng đã <strong>nằm ngoài vùng tồn tại của log</strong> (out of range) do broker đã xoá các đoạn log cũ hơn (ví dụ khi <code>offsets.retention.minutes</code> dài hơn <code>retention.ms</code>/<code>log.retention.hours</code> của topic, hoặc nhóm vẫn đang hoạt động nhưng lag tụt vượt quá thời gian giữ log). Nếu đã có một committed offset hợp lệ, <strong><code>auto.offset.reset</code> bị bỏ qua hoàn toàn!</strong></p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>latest</code> (mặc định của Kafka 4.x)</div><div class="lz-nsub">Nhảy thẳng tới <code>log-end-offset</code>: bỏ qua toàn bộ lịch sử đang có trên topic và chỉ đọc bản ghi mới tới sau khi consumer gia nhập. Nguy hiểm cho dịch vụ đối soát/hoá đơn mới deploy sau khi sự kiện đã bắt đầu chảy — âm thầm bỏ sót lịch sử.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>earliest</code></div><div class="lz-nsub">Nhảy về <code>log-start-offset</code>: đọc lại toàn bộ bản ghi còn lưu từ đầu partition. Rất hợp cho dịch vụ phân tích dữ liệu, dựng chỉ mục tìm kiếm hay dựng lại trạng thái — nhưng nguy hiểm cho dịch vụ gửi email/SMS nếu phát lại 7 ngày lịch sử bắn hàng loạt thông báo cũ cho người dùng!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>none</code></div><div class="lz-nsub">Từ chối đoán mò: lập tức ném <code>NoOffsetForPartitionException</code> (nhóm mới hoặc offset đã hết hạn lưu) hoặc <code>OffsetOutOfRangeException</code> (offset vẫn còn giữ nhưng log cũ đã bị retention xoá). Tốt nhất khi nghiệp vụ không chấp nhận bỏ sót âm thầm và bắt buộc kỹ sư vận hành phải quyết định rõ ràng.</div></div></div>
</div>

<p>Hãy chạy <strong>Demo 2</strong> để chứng minh cả 5 tình huống — đặc biệt là tình huống số 4 (cái bẫy dev đổi <code>auto.offset.reset=earliest</code> cho nhóm cũ rồi ngỡ ngàng vì không đọc lại được dòng nào) và tình huống số 5 (retention xoá log cũ):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-1-consumer-co-ban/02-mo-phong-auto-offset-reset.mjs</span>
<span class="tok-comment">// Chạy: node chay/kafka-3-1-consumer-co-ban/02-mo-phong-auto-offset-reset.mjs</span>

class NoOffsetForPartitionException extends Error {
  constructor(groupId, partition) {
    super(&#96;NoOffsetForPartitionException: group=&#36;{groupId} chưa có committed offset cho P&#36;{partition} và auto.offset.reset=none&#96;);
    this.name = 'NoOffsetForPartitionException';
  }
}

class OffsetOutOfRangeException extends Error {
  constructor(groupId, partition, committed, logStart, logEnd) {
    super(&#96;OffsetOutOfRangeException: group=&#36;{groupId} P&#36;{partition} committed=&#36;{committed} nằm ngoài vùng hợp lệ [&#36;{logStart}..&#36;{logEnd}]&#96;);
    this.name = 'OffsetOutOfRangeException';
  }
}

class MiniPartitionLog {
  constructor(topic) {
    this.topic = topic;
    this.logStartOffset = 0;
    this.records = [];
    this.committedOffsets = new Map(); <span class="tok-comment">// groupId -&gt; offset KẾ TIẾP sẽ đọc (mô phỏng __consumer_offsets)</span>
  }
  append(bookingId) {
    const offset = this.logStartOffset + this.records.length;
    this.records.push({ offset, bookingId });
    return offset;
  }
  get logEndOffset() {
    return this.logStartOffset + this.records.length;
  }
  applyRetentionUpTo(newLogStartOffset) {
    const dropCount = Math.max(0, newLogStartOffset - this.logStartOffset);
    this.records.splice(0, dropCount);
    this.logStartOffset += dropCount;
  }
  resolveStartOffset(groupId, autoOffsetReset) {
    const committed = this.committedOffsets.get(groupId);
    <span class="tok-comment">// Trường hợp A: đã có committed offset VÀ vẫn nằm trong [logStartOffset..logEndOffset]</span>
    if (committed !== undefined &amp;&amp; committed &gt;= this.logStartOffset &amp;&amp; committed &lt;= this.logEndOffset) {
      return { startOffset: committed, reason: &#96;dùng committed offset hợp lệ (&#36;{committed}) — auto.offset.reset KHÔNG kích hoạt&#96; };
    }
    <span class="tok-comment">// Trường hợp B: chưa từng commit hoặc offset cũ đã bị retention xoá</span>
    const isOutOfRange = committed !== undefined;
    if (autoOffsetReset === 'earliest') {
      return {
        startOffset: this.logStartOffset,
        reason: isOutOfRange
          ? &#96;committed=&#36;{committed} &lt; logStart=&#36;{this.logStartOffset} -&gt; reset về earliest (&#36;{this.logStartOffset})&#96;
          : &#96;chưa có committed offset -&gt; reset về earliest (&#36;{this.logStartOffset})&#96;,
      };
    }
    if (autoOffsetReset === 'latest') {
      return {
        startOffset: this.logEndOffset,
        reason: isOutOfRange
          ? &#96;committed=&#36;{committed} &lt; logStart=&#36;{this.logStartOffset} -&gt; reset về latest (&#36;{this.logEndOffset})&#96;
          : &#96;chưa có committed offset -&gt; reset về latest (&#36;{this.logEndOffset})&#96;,
      };
    }
    if (autoOffsetReset === 'none') {
      if (isOutOfRange) throw new OffsetOutOfRangeException(groupId, 0, committed, this.logStartOffset, this.logEndOffset);
      throw new NoOffsetForPartitionException(groupId, 0);
    }
    throw new Error(&#96;Giá trị auto.offset.reset không hợp lệ: &#36;{autoOffsetReset}&#96;);
  }
  readFrom(offset) {
    const idx = offset - this.logStartOffset;
    return idx &gt;= 0 ? this.records.slice(idx) : [];
  }
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
const log = new MiniPartitionLog('labflow.bookings');
for (let i = 0; i &lt; 8; i++) log.append(&#96;BK-40&#36;{i}&#96;);
console.log(&#96;Giai đoạn 1: Đã ghi sẵn 8 sự kiện lịch sử (offset 0..7). logStart=&#36;{log.logStartOffset}, logEnd=&#36;{log.logEndOffset}.&#96;);

const s1 = log.resolveStartOffset('labflow-notify-latest', 'latest');
const s2 = log.resolveStartOffset('labflow-analytics-earliest', 'earliest');
let s3Err = '';
try {
  log.resolveStartOffset('labflow-strict-none', 'none');
} catch (err) {
  s3Err = err.message;
}

log.append('BK-408');
log.append('BK-409');
console.log(&#96;Giai đoạn 2: Ghi thêm 2 sự kiện mới (offset 8..9). logStart=&#36;{log.logStartOffset}, logEnd=&#36;{log.logEndOffset}.&#92;n&#96;);

const read1 = log.readFrom(s1.startOffset);
log.committedOffsets.set('labflow-notify-latest', log.logEndOffset);
console.log('[1] Nhóm MỚI auto.offset.reset=latest (mặc định Kafka 4.x):');
console.log(&#96;    Quyết định: &#36;{s1.reason}&#96;);
console.log(&#96;    Đọc được=&#36;{read1.length}/10 (&#36;{read1.map((r) =&gt; r.offset).join(', ')}) | Bỏ qua lịch sử=&#36;{s1.startOffset}&#96;);

const read2 = log.readFrom(s2.startOffset);
log.committedOffsets.set('labflow-analytics-earliest', log.logEndOffset);
console.log('[2] Nhóm MỚI auto.offset.reset=earliest:');
console.log(&#96;    Quyết định: &#36;{s2.reason}&#96;);
console.log(&#96;    Đọc được=&#36;{read2.length}/10 (&#36;{read2[0].offset}..&#36;{read2[read2.length - 1].offset}) | Bỏ qua lịch sử=0&#96;);

console.log('[3] Nhóm MỚI auto.offset.reset=none:');
console.log(&#96;    Lỗi ném ra ngay: &#36;{s3Err}&#96;);

<span class="tok-comment">// Kịch bản 4: BẪY KINH ĐIỂN — nhóm đã có committed offset = 8, dev đổi sang earliest mong đọc lại 0..7</span>
log.committedOffsets.set('labflow-notify-replay-try', 8);
const s4 = log.resolveStartOffset('labflow-notify-replay-try', 'earliest');
const read4 = log.readFrom(s4.startOffset);
console.log('&#92;n[4] BẪY — Nhóm CŨ đã có committed=8, dev đổi auto.offset.reset=earliest để mong đọc lại từ 0:');
console.log(&#96;    Quyết định: &#36;{s4.reason}&#96;);
console.log(&#96;    Đọc được=&#36;{read4.length} (&#36;{read4.map((r) =&gt; r.offset).join(', ')}) | Số bản ghi lịch sử (0..7) phát lại được=0/8&#96;);

<span class="tok-comment">// Kịch bản 5: Retention xoá các đoạn log 0..4 (logStartOffset -&gt; 5);</span>
<span class="tok-comment">// nhóm vẫn còn giữ committed=2 (offsets retention dài hơn log retention, hoặc nhóm vẫn chạy nhưng lag vượt retention)</span>
log.applyRetentionUpTo(5);
log.committedOffsets.set('labflow-offline-report', 2);
console.log(&#96;&#92;n[5] Retention xoá offset 0..4 -&gt; vùng hợp lệ còn [&#36;{log.logStartOffset}..&#36;{log.logEndOffset}], nhóm còn giữ committed=2 (out of range):&#96;);
for (const policy of ['earliest', 'latest', 'none']) {
  try {
    const res = log.resolveStartOffset('labflow-offline-report', policy);
    const items = log.readFrom(res.startOffset);
    const skippedFromCommitted = res.startOffset - 2;
    console.log(&#96;    - policy=&#36;{policy.padEnd(8)} -&gt; start=&#36;{res.startOffset} | đọc=&#36;{items.length} | mất khoảng trống từ offset 2=&#36;{skippedFromCommitted} bản ghi&#96;);
  } catch (err) {
    console.log(&#96;    - policy=&#36;{policy.padEnd(8)} -&gt; NÉM LỖI: &#36;{err.message}&#96;);
  }
}</code></pre>
<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Giai đoạn 1: Đã ghi sẵn 8 sự kiện lịch sử (offset 0..7). logStart=0, logEnd=8.
Giai đoạn 2: Ghi thêm 2 sự kiện mới (offset 8..9). logStart=0, logEnd=10.

[1] Nhóm MỚI auto.offset.reset=latest (mặc định Kafka 4.x):
    Quyết định: chưa có committed offset -&gt; reset về latest (8)
    Đọc được=2/10 (8, 9) | Bỏ qua lịch sử=8
[2] Nhóm MỚI auto.offset.reset=earliest:
    Quyết định: chưa có committed offset -&gt; reset về earliest (0)
    Đọc được=10/10 (0..9) | Bỏ qua lịch sử=0
[3] Nhóm MỚI auto.offset.reset=none:
    Lỗi ném ra ngay: NoOffsetForPartitionException: group=labflow-strict-none chưa có committed offset cho P0 và auto.offset.reset=none

[4] BẪY — Nhóm CŨ đã có committed=8, dev đổi auto.offset.reset=earliest để mong đọc lại từ 0:
    Quyết định: dùng committed offset hợp lệ (8) — auto.offset.reset KHÔNG kích hoạt
    Đọc được=2 (8, 9) | Số bản ghi lịch sử (0..7) phát lại được=0/8

[5] Retention xoá offset 0..4 -&gt; vùng hợp lệ còn [5..10], nhóm còn giữ committed=2 (out of range):
    - policy=earliest -&gt; start=5 | đọc=5 | mất khoảng trống từ offset 2=3 bản ghi
    - policy=latest   -&gt; start=10 | đọc=0 | mất khoảng trống từ offset 2=8 bản ghi
    - policy=none     -&gt; NÉM LỖI: OffsetOutOfRangeException: group=labflow-offline-report P0 committed=2 nằm ngoài vùng hợp lệ [5..10]</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đổi <code>auto.offset.reset=earliest</code> (hoặc <code>fromBeginning: true</code> ở KafkaJS) KHÔNG hề tua ngược một consumer group cũ!</strong> Nhìn vào Kịch bản [4] phía trên: <strong>0/8 bản ghi lịch sử được phát lại</strong> vì committed offset <code>8</code> vẫn đang hợp lệ trong <code>__consumer_offsets</code>. Muốn thật sự tua lại lịch sử trên Kafka, bạn phải: (a) dừng toàn bộ consumer trong nhóm rồi chạy <code>kafka-consumer-groups.sh --reset-offsets --to-earliest --execute</code> (hoặc <code>--to-offset</code> / <code>--to-datetime</code>), (b) gọi <code>seekToBeginning()</code> trong code, hoặc (c) chạy dưới một <code>group.id</code> hoàn toàn mới. Và nhìn sang Kịch bản [5]: tình huống out-of-range (<code>none</code> ném <code>OffsetOutOfRangeException</code>) chỉ xảy ra khi committed offset của nhóm <strong>vẫn còn được giữ</strong> trong <code>__consumer_offsets</code> (ví dụ <code>offsets.retention.minutes</code> dài hơn thời gian giữ log của topic, hoặc nhóm vẫn đang hoạt động nhưng lag tụt vượt quá retention) — khi đó chính sách <code>latest</code> nhảy tuột qua luôn cả 5 bản ghi còn sống (<code>5..9</code>), làm mất <strong>8 bản ghi</strong> thay vì chỉ 3! (Còn nếu một nhóm rỗng tắt lâu hơn mặc định <code>offsets.retention.minutes=10080</code> = 7 ngày, committed offset đã bị xoá trước nên <code>none</code> sẽ ném <code>NoOffsetForPartitionException</code> thay vì <code>OffsetOutOfRangeException</code>.)</p></div>

<h3>4. Consumer đầu tiên bằng Java — quy tắc đơn luồng, mô phỏng <code>wakeup()</code> bằng JDK 21 và mã <code>KafkaConsumer</code> thật</h3>
<p>Trước khi gõ dòng code Java consumer đầu tiên, hãy đóng đinh một quy tắc trái ngược hoàn toàn với <code>KafkaProducer</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Bài 2.1</a>): <strong><code>KafkaProducer</code> an toàn đa luồng (thread-safe), còn <code>KafkaConsumer</code> tuyệt đối KHÔNG an toàn đa luồng!</strong> Nếu bạn dùng chung một đối tượng <code>KafkaConsumer</code> trên hai luồng Java cùng lúc, cơ chế kiểm tra nội bộ (<code>acquire()</code>) sẽ lập tức ném <code>ConcurrentModificationException</code>.</p>
<p>Chỉ có <strong>DUY NHẤT MỘT phương thức</strong> trên <code>KafkaConsumer</code> được phép gọi từ luồng khác: <strong><code>consumer.wakeup()</code></strong> (đánh thức consumer). Vì sao? Vì vòng lặp consumer dành phần lớn thời gian ngủ chờ dữ liệu bên trong <code>poll(Duration.ofMillis(500))</code>. Khi Docker hoặc Kubernetes gửi tín hiệu <code>SIGTERM</code> lúc deploy bản mới, luồng <code>ShutdownHook</code> của JVM sẽ gọi <code>consumer.wakeup()</code> để ép lệnh <code>poll()</code> trên luồng chính ném <code>WakeupException</code>, rơi ngay vào khối <code>finally { consumer.close(); }</code>, lưu nốt offset cuối và gửi gói tin <code>LeaveGroup</code> (báo rời nhóm) cho broker.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tín hiệu</span><span class="lz-t">SIGTERM / Ctrl+C</span><span class="lz-d">Docker, Kubernetes hoặc terminal yêu cầu tiến trình JVM dừng khi đang deploy cuốn chiếu.</span></div>
  <div class="lz-step"><span class="lz-k">Luồng Hook</span><span class="lz-t"><code>consumer.wakeup()</code></span><span class="lz-d">Luồng JVM shutdown hook gọi phương thức an toàn đa luồng duy nhất trên <code>KafkaConsumer</code> rồi chờ luồng chính dọn xong (<code>mainThread.join()</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Luồng chính</span><span class="lz-t"><code>WakeupException</code></span><span class="lz-d">Lệnh <code>poll()</code> dừng ngay và ném <code>WakeupException</code>. Khối <code>catch</code> coi đây là tín hiệu thoát dự kiến chứ không phải lỗi.</span></div>
  <div class="lz-step"><span class="lz-k">Dọn dẹp</span><span class="lz-t"><code>finally { close(); }</code></span><span class="lz-d">Lưu nốt offset đã xử lý, gửi <code>LeaveGroup</code> để nhóm bắt đầu rebalance ngay thay vì phải chờ hết <code>session.timeout.ms=45000</code>, rồi đóng socket sạch.</span></div>
</div>

<p>Chạy thật <strong>Demo 3</strong> bằng OpenJDK 21 (Java thuần, không cần jar ngoài) để thấy cả hai hiện tượng: <code>ConcurrentModificationException</code> khi luồng lạ chen ngang và màn bắt tay tắt êm xuyên luồng giữa <code>shutdown-hook-thread</code> với <code>main</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// chay/kafka-3-1-consumer-co-ban/03-mo-phong-java-consumer-wakeup.java</span>
<span class="tok-comment">// Chạy: java chay/kafka-3-1-consumer-co-ban/03-mo-phong-java-consumer-wakeup.java</span>

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;

public class MoPhongJavaConsumerWakeup {
    static class WakeupException extends RuntimeException {
        WakeupException() { super("Consumer woken up for graceful shutdown"); }
    }

    static class ConsumerRecord {
        final int partition;
        final long offset;
        final String key;
        final String value;
        ConsumerRecord(int p, long o, String k, String v) {
            this.partition = p; this.offset = o; this.key = k; this.value = v;
        }
    }

    static class MiniKafkaConsumer {
        private final String groupId;
        private final List&lt;ConsumerRecord&gt; log;
        private final AtomicLong ownerThreadId = new AtomicLong(-1);
        private final AtomicBoolean wakeupRequested = new AtomicBoolean(false);
        private int position = 0;
        private int committedOffset = 0;
        private boolean closed = false;
        private boolean leftGroupCleanly = false;

        MiniKafkaConsumer(String groupId, List&lt;ConsumerRecord&gt; log) {
            this.groupId = groupId;
            this.log = log;
        }

        private void acquire() {
            long currentId = Thread.currentThread().threadId();
            if (!ownerThreadId.compareAndSet(-1, currentId) &amp;&amp; ownerThreadId.get() != currentId) {
                throw new java.util.ConcurrentModificationException(
                    "KafkaConsumer is not safe for multi-threaded access (owner=" + ownerThreadId.get()
                    + ", caller=" + Thread.currentThread().getName() + ")"
                );
            }
        }

        private void release() { ownerThreadId.set(-1); }

        <span class="tok-comment">// Phương thức DUY NHẤT an toàn để gọi từ luồng khác (ví dụ ShutdownHook)</span>
        void wakeup() {
            wakeupRequested.set(true);
            System.out.printf("  [%s] Gọi consumer.wakeup() -&gt; đánh dấu thoát vòng lặp poll()%n",
                Thread.currentThread().getName());
        }

        List&lt;ConsumerRecord&gt; poll(Duration timeout) {
            acquire();
            try {
                if (wakeupRequested.getAndSet(false)) throw new WakeupException();
                List&lt;ConsumerRecord&gt; batch = new ArrayList&lt;&gt;();
                int maxPollRecords = 2;
                while (batch.size() &lt; maxPollRecords &amp;&amp; position &lt; log.size()) {
                    batch.add(log.get(position++));
                }
                if (batch.isEmpty()) {
                    long deadline = System.currentTimeMillis() + timeout.toMillis();
                    while (System.currentTimeMillis() &lt; deadline) {
                        if (wakeupRequested.getAndSet(false)) throw new WakeupException();
                        try { Thread.sleep(10); } catch (InterruptedException ignored) {}
                    }
                }
                return batch;
            } finally {
                release();
            }
        }

        void commitSync() {
            acquire();
            try { committedOffset = position; } finally { release(); }
        }

        void close() {
            if (closed) return;
            committedOffset = position;
            leftGroupCleanly = true;
            closed = true;
            System.out.printf(
                "  [%s] finally -&gt; consumer.close(): commit offset cuối=%d, gửi LeaveGroup cho nhóm '%s' (đóng socket sạch)%n",
                Thread.currentThread().getName(), committedOffset, groupId
            );
        }

        int getCommittedOffset() { return committedOffset; }
        boolean hasLeftGroupCleanly() { return leftGroupCleanly; }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("[MÔ PHỎNG — không phải Kafka thật]");
        List&lt;ConsumerRecord&gt; sampleLog = List.of(
            new ConsumerRecord(0, 0, "BK-501", "{&#92;"room&#92;":&#92;"LAB-A1&#92;",&#92;"action&#92;":&#92;"CREATED&#92;"}"),
            new ConsumerRecord(0, 1, "BK-502", "{&#92;"room&#92;":&#92;"LAB-A1&#92;",&#92;"action&#92;":&#92;"CONFIRMED&#92;"}"),
            new ConsumerRecord(0, 2, "BK-503", "{&#92;"room&#92;":&#92;"LAB-B2&#92;",&#92;"action&#92;":&#92;"CREATED&#92;"}"),
            new ConsumerRecord(0, 3, "BK-504", "{&#92;"room&#92;":&#92;"LAB-B2&#92;",&#92;"action&#92;":&#92;"CANCELLED&#92;"}")
        );

        MiniKafkaConsumer consumer = new MiniKafkaConsumer("labflow-notify-java", sampleLog);

        <span class="tok-comment">// Phần 1: Chứng minh bẫy dùng chung 1 KafkaConsumer ở 2 luồng</span>
        System.out.println("&#92;n--- PHẦN 1: Kiểm tra quy tắc đơn luồng của KafkaConsumer ---");
        consumer.acquire();
        Thread rogueThread = new Thread(() -&gt; {
            try {
                consumer.poll(Duration.ofMillis(50));
            } catch (java.util.ConcurrentModificationException ex) {
                System.out.println("  [worker-2] BỊ CHẶN NGAY: " + ex.getClass().getSimpleName() + ": " + ex.getMessage());
            }
        }, "worker-2");
        rogueThread.start();
        rogueThread.join();
        consumer.release();

        <span class="tok-comment">// Phần 2: Vòng lặp poll() + luồng tắt (giả lập ShutdownHook SIGTERM) gọi wakeup()</span>
        System.out.println("&#92;n--- PHẦN 2: Vòng lặp poll() và tắt êm bằng wakeup() + finally close() ---");
        Thread shutdownHookSim = new Thread(() -&gt; {
            try { Thread.sleep(120); } catch (InterruptedException ignored) {}
            consumer.wakeup();
        }, "shutdown-hook-thread");
        shutdownHookSim.start();

        int processed = 0;
        try {
            while (true) {
                List&lt;ConsumerRecord&gt; records = consumer.poll(Duration.ofMillis(100));
                for (ConsumerRecord rec : records) {
                    processed++;
                    System.out.printf("  [%s] Xử lý P%d@%d key=%s value=%s%n",
                        Thread.currentThread().getName(), rec.partition, rec.offset, rec.key, rec.value);
                }
                if (!records.isEmpty()) {
                    consumer.commitSync();
                }
            }
        } catch (WakeupException expected) {
            System.out.printf("  [%s] Đã bắt WakeupException dự kiến -&gt; thoát vòng lặp an toàn%n",
                Thread.currentThread().getName());
        } finally {
            consumer.close();
        }
        shutdownHookSim.join();

        System.out.printf(
            "Tổng kết Java: đã xử lý=%d/4 | committedOffset=%d | LeaveGroup gửi thành công=%s%n",
            processed, consumer.getCommittedOffset(), consumer.hasLeftGroupCleanly()
        );
    }
}</code></pre>
<p>Output chạy thật trên máy soạn (macOS arm64, OpenJDK 21.0.9):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]

--- PHẦN 1: Kiểm tra quy tắc đơn luồng của KafkaConsumer ---
  [worker-2] BỊ CHẶN NGAY: ConcurrentModificationException: KafkaConsumer is not safe for multi-threaded access (owner=1, caller=worker-2)

--- PHẦN 2: Vòng lặp poll() và tắt êm bằng wakeup() + finally close() ---
  [main] Xử lý P0@0 key=BK-501 value={"room":"LAB-A1","action":"CREATED"}
  [main] Xử lý P0@1 key=BK-502 value={"room":"LAB-A1","action":"CONFIRMED"}
  [main] Xử lý P0@2 key=BK-503 value={"room":"LAB-B2","action":"CREATED"}
  [main] Xử lý P0@3 key=BK-504 value={"room":"LAB-B2","action":"CANCELLED"}
  [shutdown-hook-thread] Gọi consumer.wakeup() -&gt; đánh dấu thoát vòng lặp poll()
  [main] Đã bắt WakeupException dự kiến -&gt; thoát vòng lặp an toàn
  [main] finally -&gt; consumer.close(): commit offset cuối=4, gửi LeaveGroup cho nhóm 'labflow-notify-java' (đóng socket sạch)
Tổng kết Java: đã xử lý=4/4 | committedOffset=4 | LeaveGroup gửi thành công=true</div>

<p>Bây giờ là mã <strong>Apache Kafka Java <code>KafkaConsumer</code> thật</strong> (<code>org.apache.kafka:kafka-clients</code> + Jackson <code>jackson-databind</code>) phản ánh từng dòng của Demo 3 — để ý cách ta đọc chuỗi UTF-8 qua <code>StringDeserializer</code>, tự parse JSON bằng <code>ObjectMapper.readTree()</code> và kiểm tra trường <code>bookingId</code> bên trong vòng lặp để poison pill không bao giờ khoá chết <code>poll()</code>, đồng thời gắn JVM shutdown hook gọi <code>wakeup()</code> + <code>mainThread.join()</code>. Lưu ý ví dụ tối giản này chỉ <strong>bỏ qua + log</strong> bản ghi hỏng (auto-commit vẫn đẩy offset qua mà không lưu bản sao nào vào DLT); ở môi trường production, bạn phải produce bản ghi lỗi sang <code>labflow.bookings.dlt</code> và chờ broker xác nhận trước khi cho offset tiến (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>). <em>(Đoạn này không chạy trong bài — cần broker Kafka ở máy bạn dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> và thư viện <code>kafka-clients</code> + <code>jackson-databind</code> trong Maven/Gradle; hành vi tương đương đã chạy ở Demo 1 và Demo 3 phía trên.)</em></p>
<pre><code class="language-java"><span class="tok-comment">// LabFlowJavaConsumer.java — API thật org.apache.kafka:kafka-clients + Jackson (không chạy trong bài, cần broker)</span>
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.clients.consumer.ConsumerRecords;
import org.apache.kafka.clients.consumer.KafkaConsumer;
import org.apache.kafka.common.errors.WakeupException;
import org.apache.kafka.common.serialization.StringDeserializer;

import java.time.Duration;
import java.util.List;
import java.util.Properties;

public class LabFlowJavaConsumer {
    public static void main(String[] args) {
        Properties props = new Properties();
        props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
        props.put(ConsumerConfig.GROUP_ID_CONFIG, "labflow-notify-v1");
        props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
        props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
        props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        props.put(ConsumerConfig.MAX_POLL_RECORDS_CONFIG, "100");
        <span class="tok-comment">// Mặc định Kafka 4.x: enable.auto.commit=true (auto.commit.interval.ms=5000); commit tay sẽ học ở Bài 3.3</span>

        ObjectMapper mapper = new ObjectMapper();
        KafkaConsumer&lt;String, String&gt; consumer = new KafkaConsumer&lt;&gt;(props);
        Thread mainThread = Thread.currentThread();

        Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
            consumer.wakeup(); <span class="tok-comment">// Phương thức duy nhất an toàn khi gọi từ luồng khác</span>
            try { mainThread.join(); } catch (InterruptedException ignored) {}
        }));

        try {
            consumer.subscribe(List.of("labflow.bookings"));
            while (true) {
                ConsumerRecords&lt;String, String&gt; records = consumer.poll(Duration.ofMillis(500));
                for (ConsumerRecord&lt;String, String&gt; rec : records) {
                    if (rec.value() == null) continue; <span class="tok-comment">// Bỏ qua bản ghi tombstone (Bài 5.4)</span>
                    try {
                        <span class="tok-comment">// Tự parse &amp; kiểm tra JSON ở đây để bản ghi hỏng không chặn poll()</span>
                        JsonNode event = mapper.readTree(rec.value());
                        if (event == null || !event.isObject() || !event.hasNonNull("bookingId") || !event.get("bookingId").isTextual()) {
                            throw new IllegalArgumentException("missing string bookingId");
                        }
                        System.out.printf("[OK] P%d@%d key=%s booking=%s (%s)%n",
                            rec.partition(), rec.offset(), rec.key(),
                            event.get("bookingId").asText(), event.path("action").asText("UNKNOWN"));
                    } catch (Exception parseErr) {
                        <span class="tok-comment">// Mẫu tối giản: chỉ bỏ qua + log (auto-commit vẫn đẩy offset qua, không có bản sao nào trong DLT).</span>
                        <span class="tok-comment">// Production: phải produce sang 'labflow.bookings.dlt' và chờ xác nhận trước khi cho offset tiến (Bài 4.4).</span>
                        System.err.printf("[SKIP+LOG] Poison pill P%d@%d: %s%n",
                            rec.partition(), rec.offset(), parseErr.getMessage());
                    }
                }
            }
        } catch (WakeupException expected) {
            System.out.println("Đã nhận tín hiệu dừng, thoát vòng lặp poll...");
        } finally {
            consumer.close(); <span class="tok-comment">// Lưu nốt offset + gửi LeaveGroup</span>
        }
    }
}</code></pre>
<p>Trong dự án Spring Boot đi làm, bạn hiếm khi tự viết vòng <code>while (true)</code> bằng tay — Spring for Apache Kafka bọc vòng đời consumer phía sau annotation <code>@KafkaListener</code> và <code>ErrorHandlingDeserializer</code> (sẽ học ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>). Nhưng hiểu rõ vòng lặp <code>poll()</code> lõi bên dưới mới giúp bạn chẩn đoán được vì sao một <code>@KafkaListener</code> bỗng đứng im không tiến offset hay bị rebalance liên hồi.</p>

<h3>5. Consumer đầu tiên bằng Node.js — mã <code>KafkaJS</code> thật, lệnh CLI kiểm chứng và khác biệt với Java</h3>
<p>Nếu bạn theo hướng Node.js, hãy nắm chắc ba điểm khác biệt cốt lõi khi client Node.js nói chuyện cùng một giao thức broker Kafka so với Java:</p>
<ul>
  <li><strong>Không tự viết vòng lặp <code>while (true)</code> — và KHÔNG có luồng hay bộ hẹn giờ heartbeat nền</strong>: Trong <code>KafkaJS</code>, bạn đăng ký một hàm callback bất đồng bộ — hoặc <code>eachMessage</code> (đơn giản, xử lý từng bản ghi một trên mỗi partition; KafkaJS chỉ gửi heartbeat và commit <em>xen giữa</em> các bản ghi chứ không có bộ hẹn giờ nền) hoặc <code>eachBatch</code> (nhận nguyên lô bản ghi kèm kiểm soát rõ <code>heartbeat()</code> và <code>resolveOffset()</code>). Vì không có bộ hẹn giờ heartbeat nền, một handler chạy lâu hơn <code>sessionTimeout</code> sẽ làm consumer bị loại khỏi nhóm: với tác vụ chạy lâu, hãy gọi hàm <code>heartbeat()</code> mà <code>eachMessage</code> nhận vào, hoặc chuyển sang <code>eachBatch</code> và chủ động gọi <code>await heartbeat()</code> định kỳ.</li>
  <li><strong>Nhận <code>Buffer</code> thô thay vì cấu hình lớp Deserializer</strong>: <code>KafkaJS</code> luôn giao <code>message.key</code> và <code>message.value</code> dưới dạng <code>Buffer | null</code>. Bạn tự chuyển UTF-8 và <code>JSON.parse()</code> trong handler — rất thuận tiện để bọc <code>try/catch</code> chống poison pill ngay tại chỗ! (Ngược lại, nếu để lỗi thoát ra ngoài <code>eachMessage</code> mà không bắt, KafkaJS sẽ khởi động lại vòng lặp consumer và thử lại chính bản ghi hỏng đó nhiều lần.)</li>
  <li><strong><code>fromBeginning</code> tương ứng với <code>auto.offset.reset</code></strong>: Gọi <code>subscribe({ topic: 'labflow.bookings', fromBeginning: true })</code> đóng vai trò như <code>auto.offset.reset=earliest</code> (còn <code>false</code> là <code>latest</code>) — và tuân thủ <strong>đúng Luật vàng ở mục 3</strong>: nếu <code>groupId</code> đó đã có committed offset hợp lệ, <code>fromBeginning: true</code> sẽ không tua lại lịch sử!</li>
</ul>
<p>Dưới đây là Consumer Node.js đầu tiên gọn sạch bằng <code>KafkaJS</code> có giải mã + kiểm tra JSON an toàn và tắt êm theo <code>SIGINT</code>/<code>SIGTERM</code> (xem thêm mẫu TypeScript production ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>). Giống ví dụ Java phía trên, đoạn mã khởi đầu này chỉ <strong>bỏ qua + log</strong> bản ghi hỏng (auto-commit vẫn đẩy offset qua mà không lưu bản sao nào); ở production, phải produce bản ghi lỗi sang <code>labflow.bookings.dlt</code> và chờ broker xác nhận trước khi cho offset tiến (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>). <em>(Đoạn này không chạy trong bài — cần broker Kafka dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> và cài gói <code>kafkajs</code> trên máy bạn; hành vi tương đương đã chạy ở Demo 1 và Demo 2 phía trên. Lưu ý kiểm tra hoạt động bảo trì dự án <code>KafkaJS</code> trên GitHub/npm trước khi chọn cho dịch vụ production mới, hoặc cân nhắc <code>@confluentinc/kafka-javascript</code>.)</em></p>
<pre><code class="language-javascript"><span class="tok-comment">// labflow-notify-consumer.mjs — API thật KafkaJS (không chạy trong bài, cần broker + npm install kafkajs)</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-notify-service',
  brokers: ['localhost:9092'],
});

const consumer = kafka.consumer({
  groupId: 'labflow-notify-v1',
  sessionTimeout: 45000,
  heartbeatInterval: 3000,
});

async function start() {
  await consumer.connect();
  <span class="tok-comment">// fromBeginning: true chỉ có tác dụng khi 'labflow-notify-v1' CHƯA có committed offset hợp lệ!</span>
  await consumer.subscribe({ topic: 'labflow.bookings', fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ topic, partition, message, heartbeat }) =&gt; {
      const key = message.key ? message.key.toString('utf8') : null;
      const raw = message.value;
      if (!raw) return; <span class="tok-comment">// Bỏ qua bản ghi tombstone (value=null) — sẽ học ở Bài 5.4</span>

      let event;
      try {
        event = JSON.parse(raw.toString('utf8'));
        <span class="tok-comment">// Chặn cả chuỗi JSON "null" / kiểu nguyên thuỷ / thiếu bookingId để event.bookingId không ném TypeError ngoài try</span>
        if (!event || typeof event.bookingId !== 'string') {
          throw new Error('invalid event');
        }
      } catch (err) {
        <span class="tok-comment">// Mẫu tối giản: chỉ bỏ qua + log (auto-commit vẫn đẩy offset qua, không có bản sao nào trong DLT).</span>
        <span class="tok-comment">// Production: phải produce sang 'labflow.bookings.dlt' và chờ xác nhận trước khi cho offset tiến (Bài 4.4).</span>
        console.error(&#96;[SKIP+LOG] Poison pill tại &#36;{topic}-P&#36;{partition}@&#36;{message.offset}:&#96;, err.message, raw.toString('hex'));
        return;
      }

      console.log(&#96;[OK] P&#36;{partition}@&#36;{message.offset} key=&#36;{key} booking=&#36;{event.bookingId} (&#36;{event.action})&#96;);
      await heartbeat(); <span class="tok-comment">// Gọi heartbeat() khi xử lý lâu (KafkaJS không có bộ hẹn giờ heartbeat nền)</span>
    },
  });
}

const shutdown = async (signal) =&gt; {
  console.log(&#96;Nhận tín hiệu &#36;{signal}, đang ngắt kết nối consumer êm...&#96;);
  await consumer.disconnect(); <span class="tok-comment">// Lưu nốt offset + gửi LeaveGroup</span>
  process.exit(0);
};
process.on('SIGINT', () =&gt; shutdown('SIGINT'));
process.on('SIGTERM', () =&gt; shutdown('SIGTERM'));

start().catch((err) =&gt; {
  console.error('Lỗi khởi động consumer:', err);
  process.exit(1);
});</code></pre>

<table>
  <thead>
    <tr>
      <th>Khía cạnh</th>
      <th>Java <code>KafkaConsumer</code> (<code>kafka-clients</code>)</th>
      <th>Node.js <code>KafkaJS</code> (thuần JS)</th>
      <th>Node.js <code>@confluentinc/kafka-javascript</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Kiểu vòng lặp đọc</td>
      <td>Tự viết <code>while (true) { poll(timeout) }</code> trên đúng 1 luồng</td>
      <td>Callback <code>eachMessage</code> / <code>eachBatch</code> chạy trên event loop JS</td>
      <td>Bọc thư viện C/C++ <code>librdkafka</code>; có cả API gốc lẫn API tương thích KafkaJS</td>
    </tr>
    <tr>
      <td>Giải tuần tự hoá</td>
      <td>Gắn lớp <code>Deserializer&lt;T&gt;</code> chạy ngay trong <code>poll()</code> (ném <code>RecordDeserializationException</code>)</td>
      <td>Luôn trả <code>Buffer | null</code> thô; bạn tự decode UTF-8/JSON trong handler</td>
      <td>Trả <code>Buffer</code> thô (hoặc tích hợp custom deserializer / Schema Registry)</td>
    </tr>
    <tr>
      <td>Chọn vị trí ban đầu</td>
      <td><code>auto.offset.reset</code>: <code>latest</code> (mặc định) / <code>earliest</code> / <code>none</code></td>
      <td><code>fromBeginning: false</code> (mặc định) / <code>true</code> trong <code>subscribe()</code></td>
      <td><code>auto.offset.reset</code> (cấu hình <code>librdkafka</code>) hoặc tuỳ chọn kiểu KafkaJS</td>
    </tr>
    <tr>
      <td>Tắt êm (Shutdown)</td>
      <td><code>ShutdownHook</code> → <code>consumer.wakeup()</code> → bắt <code>WakeupException</code> → <code>finally { close(); }</code></td>
      <td><code>SIGINT</code>/<code>SIGTERM</code> → <code>await consumer.disconnect()</code></td>
      <td><code>SIGINT</code>/<code>SIGTERM</code> → đóng handle / ngắt kết nối gọn</td>
    </tr>
  </tbody>
</table>

<p>Khi bật broker Kafka 4.4.0 bằng Docker Compose từ <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> trên máy bạn, bạn có thể kiểm chứng trực tiếp hành vi consumer bằng bộ lệnh CLI đi kèm ảnh Docker. <em>(Các lệnh dưới đây không chạy trong bài — chạy trên container Docker Kafka ở máy bạn.)</em></p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Đọc từ đầu với một tên group cụ thể (in rõ partition, offset, key, value)</span>
docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh &#92;
  --bootstrap-server localhost:9092 &#92;
  --topic labflow.bookings &#92;
  --group labflow-cli-check &#92;
  --from-beginning &#92;
  --property print.partition=true --property print.offset=true --property print.key=true

<span class="tok-comment"># 2. Xem vị trí đã lưu (committed offset), cuối log và độ trễ (lag) của nhóm đó</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 &#92;
  --describe --group labflow-cli-check

<span class="tok-comment"># 3. Tua ngược một nhóm CŨ (đã dừng hết consumer) về offset 0 — nhớ: auto.offset.reset KHÔNG làm được việc này!</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 &#92;
  --group labflow-cli-check --topic labflow.bookings &#92;
  --reset-offsets --to-earliest --execute</code></pre>
<p>Khi chạy lệnh <code>kafka-consumer-groups.sh --describe</code> trên máy bạn, hãy tập trung đọc ba cột cạnh nhau cho từng partition: <code>CURRENT-OFFSET</code> (offset kế tiếp mà nhóm đã lưu), <code>LOG-END-OFFSET</code> (vị trí cuối cùng broker đang có) và <code>LAG</code> (đúng bằng <code>LOG-END-OFFSET - CURRENT-OFFSET</code> — chính là chồng việc chưa kịp làm trên bàn của consumer).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Làm việc nặng/chặn quá lâu bên trong vòng <code>poll()</code> của Java vượt <code>max.poll.interval.ms</code> (hoặc trong <code>eachMessage</code> của KafkaJS vượt <code>sessionTimeout</code>).</strong> Ở <strong>client Java</strong>, giả sử bạn để mặc định <code>max.poll.records=500</code> và mỗi sự kiện đặt phòng LabFlow gọi một API gửi email mất 1 giây: một lô kéo về tốn tới <code>500 giây</code> (&gt; <code>max.poll.interval.ms=300000</code> ms = 300 giây)! Với giao thức classic, chính luồng heartbeat của consumer Java phát hiện quá hạn poll interval rồi tự rời nhóm, coordinator chia lại partition (rebalance) và mọi lệnh commit muộn của nó sẽ thất bại — lô chưa commit đó bị giao cho consumer khác và consumer kia lại lặp đúng tình trạng treo tương tự! <em>Cách phòng phía Java:</em> hạ <code>max.poll.records</code> xuống mức vừa sức (ví dụ <code>20</code>–<code>50</code>) để thời gian xử lý xấu nhất luôn thấp hơn hẳn <code>max.poll.interval.ms</code>, đặt timeout chặt cho mọi lời gọi mạng bên trong handler, và tuyệt đối không dùng chung một <code>KafkaConsumer</code> Java trên nhiều luồng. <em>Lưu ý riêng cho Node.js <code>KafkaJS</code>:</em> KafkaJS <strong>không có <code>max.poll.interval.ms</code> lẫn <code>max.poll.records</code></strong> — đừng tìm cách cấu hình hai tham số không tồn tại này. Thay vào đó, vì KafkaJS không có bộ hẹn giờ heartbeat nền, handler chạy chậm vượt <code>sessionTimeout</code> sẽ làm consumer bị loại khỏi nhóm. <em>Cách phòng phía KafkaJS:</em> đặt <code>sessionTimeout</code> phù hợp, gọi <code>await heartbeat()</code> khi xử lý lâu (qua tham số <code>heartbeat</code> của <code>eachMessage</code> hoặc bên trong <code>eachBatch</code>), và đặt timeout chặt cho mọi lời gọi mạng.</p></div>

<h3>6. Câu hỏi "nếu… thì sao", bài học sự cố thật và góc nhìn kẻ xấu</h3>
<p>Hãy thử sức mô hình tư duy của bạn qua 4 tình huống "nếu… thì sao" chắc chắn gặp khi làm dự án hoặc thực tập:</p>
<ol>
  <li><strong>Nếu một consumer Java bị treo ở một lệnh gọi API bên ngoài trong khi luồng heartbeat nền vẫn chạy thì sao?</strong> Broker vẫn nhận heartbeat đều đặn mỗi <code>3000</code> ms, còn một bộ kiểm tra sống (liveness probe) ngây thơ chỉ kiểm "socket tới Kafka còn mở không?" vẫn báo <em>Khoẻ</em>! Quá <code>max.poll.interval.ms</code>, consumer Java tự rời nhóm và mất partition — hoặc tệ hơn nếu kẹt trong lỗi thư viện mà không tự thoát, consumer lag cứ phình lên hàng triệu bản ghi trong im lặng.</li>
  <li><strong>Nếu bạn chạy consumer trên máy laptop cá nhân trỏ vào cụm staging/production kèm <code>fromBeginning: true</code> thì sao?</strong> Hãy nhớ sự cố hay gặp (chạy test/dev bằng khoá R2 thật để lại tệp rác và gửi email báo cáo thật tới địa chỉ giả gây hàng chục thư bị trả về): chỉ cần một consumer cục bộ dùng <code>group.id</code> mới + <code>earliest</code> trỏ nhầm vào broker thật, nó sẽ đọc lại toàn bộ nhiều ngày sự kiện thật và xả hàng loạt email/webhook trùng tới người dùng thật! Luôn tách biệt thông tin đăng nhập dev/prod và bật "hộp cát" cho email/webhook ngoài production.</li>
  <li><strong>Nếu code consumer biên dịch xanh rờn trong CI sau khi bên Producer đổi tên một trường JSON thì sao?</strong> Nhớ bài học sự cố thật ngày <strong>18/08/2026</strong> trên <code>cuongthai.com</code> (build ảnh nhầm Dockerfile Alpine/musl cho engine Prisma glibc khiến build xanh, đẩy xanh, tráo xanh rồi API chết 502 khoảng 7 phút): với <code>StringDeserializer</code> + <code>JSON.parse</code>, code consumer vẫn biên dịch xanh bình thường dù Producer đã đổi <code>bookingId</code> thành <code>booking_id</code> — bạn chỉ phát hiện lỗi lúc chạy thật trừ khi có test tích hợp chạy trên byte thật và chốt hợp đồng schema (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>).</li>
  <li><strong>Nếu bạn chỉ muốn ngó nhanh đúng bản ghi tại partition 0 offset 42 để điều tra sự cố mà không muốn gia nhập consumer group thì sao?</strong> Hãy dùng <code>assign([TopicPartition("labflow.bookings", 0)])</code> kết hợp <code>seek(tp, 42)</code> thay cho <code>subscribe()</code>. Cách này bỏ qua hoàn toàn Group Coordinator và rebalance — rất tiện cho công cụ kiểm tra nhanh (nhưng không bao giờ trộn <code>subscribe()</code> và <code>assign()</code> trên cùng một đối tượng consumer).</li>
</ol>

<p><strong>Bằng chứng thực chiến từ các hệ thống lớn (có nguồn chính thống):</strong></p>
<ul>
  <li><strong>Cloudflare (24/01/2023)</strong> — trong bài blog kỹ thuật <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare chia sẻ bài học chạy consumer Kafka trên Kubernetes: kiểu kiểm tra sống (liveness) cũ chỉ kiểm xem consumer còn giữ kết nối tới broker hay không, nên một consumer bị kẹt vẫn báo "khoẻ". Họ đổi sang cơ chế kiểm dựa trên tiến độ offset đã commit / consumer lag để Kubernetes tự động khởi động lại những consumer bị kẹt không chịu tiến offset.</li>
  <li><strong>Cloudflare (19/07/2022)</strong> — trong bài <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (vận hành Kafka production từ 2014 với 14 cụm, khoảng 330 node ở nhiều trung tâm dữ liệu), họ áp dụng quy tắc chặt chẽ trên cụm "Messagebus": <strong>mỗi topic chỉ mang đúng MỘT kiểu thông điệp Protobuf</strong>, đi kèm thư viện client Go bọc Sarama. <em>Bài học rút ra:</em> quy tắc kiểu này giúp giảm nguy cơ lệch kiểu khi tuần tự hoá/giải tuần tự hoá xuyên dịch vụ.</li>
</ul>

<div class="callout danger"><p><strong>Góc nhìn kẻ xấu (kịch bản giả định — không gán cho công ty có tên):</strong> Một kẻ tấn công hoặc một dịch vụ nội bộ bị chiếm quyền có thể khai thác điểm yếu của Kafka Consumer ngây thơ ra sao?</p>
<ul>
  <li><strong>Tấn công Poison-Pill gây từ chối dịch vụ (DoS):</strong> Nếu topic mở quyền ghi lỏng lẻo (thiếu ACL) hoặc thiếu kiểm định schema, kẻ xấu chỉ cần bơm đúng một bản ghi byte rác vào từng partition là đủ đóng băng toàn bộ consumer ngây thơ chưa bọc Deserializer + DLT, làm consumer lag phình vô hạn.</li>
  <li><strong>Thực thi mã từ xa qua giải tuần tự hoá (Deserialization RCE):</strong> Nếu lập trình viên tự viết Kafka <code>Deserializer</code> dùng <code>ObjectInputStream</code> (Java native serialization), bất kỳ ai ghi được byte vào topic đều có thể nhét chuỗi gadget thực thi mã độc ngay trong JVM của consumer. <em>Cách phòng:</em> tuyệt đối không dùng Java native serialization; chỉ dùng định dạng dữ liệu thuần có schema (JSON Schema, Avro, Protobuf) và bộ phân tích an toàn.</li>
  <li><strong>Bơm JSON lồng sâu / quá cỡ đốt CPU làm sập nhóm:</strong> Bơm bản ghi JSON cỡ megabyte lồng hàng nghìn cấp làm <code>JSON.parse()</code> nghẽn CPU, kéo thời gian xử lý lô vượt <code>max.poll.interval.ms</code> (Java) hoặc <code>sessionTimeout</code> (KafkaJS) và châm ngòi bão rebalance dây chuyền. <em>Cách phòng:</em> giới hạn kích thước bản ghi trên broker/topic (<code>max.message.bytes</code>), kiểm tra dung lượng/schema trước khi parse và siết quyền ghi từng topic bằng Kafka ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Trong một đội backend đi làm thật (dự án ngân hàng/viễn thông/thương mại điện tử ở một công ty outsourcing hay các công ty sản phẩm triệu người dùng), không ai đẩy một đoạn <code>while (true)</code> trần lên production rồi cầu may. Quy trình chuẩn gồm 5 kỷ luật:</p>
<ul>
  <li><strong>Thư viện bọc chuẩn &amp; hợp đồng sự kiện có review:</strong> Mỗi topic đều có chủ sở hữu rõ ràng, đặt tên theo quy ước miền và đăng ký schema được review trong PR; consumer không đoán tên trường JSON bằng miệng.</li>
  <li><strong>Bọc Deserializer an toàn + Dead-Letter Topic mặc định:</strong> Đội Java/Spring mặc định bọc bằng <code>ErrorHandlingDeserializer</code> (Bài 6.2), đội Node.js luôn giải mã <code>Buffer</code> qua hàm chung có kiểm định bằng Zod/Ajv và chuyển bản ghi hỏng kèm metadata <code>(topic, partition, offset)</code> sang topic <code>&lt;topic&gt;.dlt</code> thay vì làm kẹt partition.</li>
  <li><strong>Tạo topic bằng GitOps &amp; chọn <code>auto.offset.reset</code> có chủ đích:</strong> Tạo/sửa topic bằng mã (Terraform/GitOps) và tắt <code>auto.create.topics.enable</code>; chọn rõ <code>earliest</code> (phân tích, dựng dữ liệu) hay <code>latest</code>/<code>none</code> (thông báo tức thời, sổ cái chặt), đồng thời có runbook tua offset bắt buộc dừng consumer group trước khi chạy <code>--reset-offsets</code>.</li>
  <li><strong>Giám sát consumer lag và liveness theo tiến độ offset:</strong> Gắn biểu đồ consumer lag theo từng group/partition (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>) kết hợp cơ chế kiểm sống kiểu Cloudflare — báo động ngay khi lag tăng liên tục hoặc offset ngừng tiến dù tiến trình vẫn chạy.</li>
  <li><strong>Tắt êm &amp; test tích hợp bằng Testcontainers trong CI:</strong> Mọi container bắt <code>SIGTERM</code> gọi <code>wakeup()</code> + <code>close()</code> (Java) hoặc <code>disconnect()</code> (Node.js) gọn trong thời hạn <code>terminationGracePeriodSeconds</code> của Kubernetes, và bộ test CI chạy Kafka thật bằng Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) có hẳn ca test bơm poison pill để chắc chắn consumer không treo.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Vì sao Kafka Consumer dùng mô hình kéo (pull) thay vì broker chủ động đẩy (push) tin tới consumer?</strong><br>
  <em>Trả lời mẫu:</em> Mô hình kéo cho phép mỗi consumer tự điều tiết tốc độ nhận theo sức xử lý của mình (áp suất ngược tự nhiên) thông qua <code>max.poll.records</code>, tránh bị broker đẩy ngập RAM; đồng thời giúp nhiều consumer group tốc độ khác nhau đọc cùng một topic độc lập mà không kéo chậm lẫn nhau.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Nếu topic đang trống mà consumer cứ gọi <code>poll()</code> liên tục thì có đốt 100% CPU không?" → Không, vì <code>poll(timeout)</code> dùng cơ chế chờ dài (long polling qua <code>fetch.min.bytes</code> và <code>fetch.max.wait.ms</code>) để broker giữ yêu cầu lại một khoảng ngắn chờ có dữ liệu mới rồi mới trả về.<br>
  <em>Lỗi hay gặp:</em> Nói nhầm "Producer gửi tới đâu thì broker lập tức đẩy sang Consumer tới đó".</li>

  <li><strong>[Junior] Đội mình vừa đổi <code>auto.offset.reset</code> từ <code>latest</code> sang <code>earliest</code> rồi khởi động lại consumer, nhưng nó KHÔNG đọc lại dữ liệu hôm qua. Vì sao?</strong><br>
  <em>Trả lời mẫu:</em> <code>auto.offset.reset</code> chỉ kích hoạt khi consumer group chưa có committed offset hoặc offset đã lưu bị xoá ngoài vùng retention. Vì nhóm cũ đã có committed offset hợp lệ trong <code>__consumer_offsets</code>, Kafka bỏ qua <code>auto.offset.reset</code> và đọc tiếp từ vị trí đã lưu. Muốn đọc lại, phải dừng nhóm rồi chạy <code>kafka-consumer-groups.sh --reset-offsets</code> (hoặc gọi <code>seek()</code> / đổi sang <code>group.id</code> mới).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Nếu một consumer group rỗng bị sập 10 ngày còn retention của topic chỉ giữ 7 ngày (cấu hình mặc định) thì điều gì xảy ra khi bật lại?" → Vì <code>offsets.retention.minutes=10080</code> mặc định cũng là 7 ngày, broker đã xoá mất committed offset của nhóm rỗng đó sau 7 ngày! Khi bật lại ở ngày thứ 10, nhóm ở trạng thái <strong>chưa có committed offset</strong> nên <code>auto.offset.reset</code> kích hoạt theo nhánh thiếu offset: <code>earliest</code> đọc 7 ngày còn lại (mất 3 ngày đã bị xoá), <code>latest</code> bỏ qua luôn cả 7 ngày còn sống, còn <code>none</code> ném <code>NoOffsetForPartitionException</code> (KHÔNG phải <code>OffsetOutOfRangeException</code>). Lỗi <code>OffsetOutOfRangeException</code> (như Demo 2 [5]) chỉ xảy ra khi committed offset <strong>vẫn còn được giữ</strong> trong lúc các đoạn log cũ đã bị xoá — ví dụ khi <code>offsets.retention.minutes</code> dài hơn thời gian giữ log của topic, hoặc nhóm vẫn đang hoạt động nhưng lag tụt vượt quá retention.<br>
  <em>Lỗi hay gặp:</em> Trả lời "muốn đọc lại thì phải xoá topic đi tạo lại".</li>

  <li><strong>[1–2 năm] Một bản ghi JSON bị lỗi cú pháp rơi vào topic, ngay sau đó consumer lag tăng vọt còn CPU sát 100%. Chuyện gì đang xảy ra và bạn xử lý thế nào?</strong><br>
  <em>Trả lời mẫu:</em> Consumer đang dính vòng lặp poison pill ở tầng Deserializer. Khi <code>Deserializer</code> ném lỗi trong <code>poll()</code>, con trỏ đọc không tiến qua offset hỏng, nên một khối <code>try/catch</code> sơ sài sẽ kéo lại đúng bản ghi đó vô hạn. Cách xử lý: bọc giải mã an toàn (nhận byte/chuỗi thô tự validate hoặc dùng <code>ErrorHandlingDeserializer</code> trong Spring), đẩy bản ghi hỏng kèm thông tin partition/offset sang Dead-Letter Topic, rồi cho offset tiến qua (hoặc gọi <code>seek(tp, offset + 1)</code>).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Sao không bỏ qua im lặng luôn cho đỡ tốn công dựng DLT?" → Bỏ qua im lặng làm che giấu lỗi hợp đồng từ Producer và mất dữ liệu nghiệp vụ không rõ nguyên nhân; DLT kèm cảnh báo giúp đội phát hiện và phát lại sau khi sửa.<br>
  <em>Lỗi hay gặp:</em> Đề xuất "tăng số lần retry lên" — lỗi sai cú pháp JSON là lỗi tất định, thử lại 1.000 lần vẫn hỏng cả 1.000 lần.</li>

  <li><strong>[3+ năm] Phân biệt <code>session.timeout.ms</code> với <code>max.poll.interval.ms</code>, và giải thích vì sao Java <code>KafkaConsumer</code> cần <code>wakeup()</code> khi tắt ứng dụng.</strong><br>
  <em>Trả lời mẫu:</em> Ở Java <code>KafkaConsumer</code>, luồng heartbeat nền gửi nhịp tim mỗi <code>heartbeat.interval.ms</code> (<code>3000</code> ms) để giữ sống phiên trong hạn <code>session.timeout.ms</code> (<code>45000</code> ms) — chứng minh tiến trình/mạng còn sống. Còn <code>max.poll.interval.ms</code> (<code>300000</code> ms) đo khoảng cách giữa hai lần gọi <code>poll()</code> của luồng ứng dụng — chứng minh consumer không bị kẹt khi xử lý (khi vượt quá ở giao thức classic, chính consumer tự rời nhóm, coordinator chia lại partition và mọi lệnh commit muộn của nó sẽ thất bại). Vì <code>KafkaConsumer</code> không an toàn đa luồng, shutdown hook không thể gọi thẳng <code>close()</code> từ luồng khác (sẽ nổ <code>ConcurrentModificationException</code>) mà phải gọi phương thức an toàn duy nhất là <code>wakeup()</code> để luồng chính bắt <code>WakeupException</code> rồi chạy <code>close()</code> trong <code>finally</code>, gửi <code>LeaveGroup</code> ngay lập tức.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Nếu container bị giết đột ngột bằng <code>SIGKILL</code> thay vì <code>SIGTERM</code> thì nhóm consumer bị ảnh hưởng gì?" → <code>close()</code> không chạy và <code>LeaveGroup</code> không được gửi, nên coordinator phải chờ hết <code>session.timeout.ms</code> (mặc định 45 giây) mới biết consumer đó đã chết để chia lại partition.<br>
  <em>Lỗi hay gặp:</em> Đánh đồng <code>session.timeout.ms</code> là thời gian xử lý một lô bản ghi ở Java (trong Java <code>KafkaConsumer</code>, heartbeat chạy trên luồng riêng nên xử lý chậm sẽ chạm trần <code>max.poll.interval.ms</code> — ngược lại, ở Node.js <code>KafkaJS</code> không có bộ hẹn giờ heartbeat nền nên xử lý chậm mà không gọi <code>heartbeat()</code> lại chạm trần <code>sessionTimeout</code>!).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Quan sát kích thước lô kéo và bẫy poison pill (Demo 1):</strong> Chạy <code>node chay/kafka-3-1-consumer-co-ban/01-mo-phong-poll-loop-va-deserializer.mjs</code> với mặc định <code>MAX_POLL_RECORDS=2</code>, sau đó chạy lại với <code>MAX_POLL_RECORDS=4 node chay/kafka-3-1-consumer-co-ban/01-mo-phong-poll-loop-va-deserializer.mjs</code>. So sánh số lượt poll có dữ liệu ở Kịch bản B (giảm từ <code>5</code> xuống <code>3</code> trong khi bản ghi hợp lệ vẫn là <code>7</code> và lag cuối là <code>0</code>) và tự giải thích vì sao Kịch bản A vẫn kẹt đúng ở <code>P0@2</code> dù tăng kích thước lô.</li>
    <li><strong>Kiểm chứng quy tắc <code>auto.offset.reset</code> (Demo 2):</strong> Chạy <code>node chay/kafka-3-1-consumer-co-ban/02-mo-phong-auto-offset-reset.mjs</code>. Đọc kỹ Kịch bản [4] và [5], sau đó tạo một bản nháp sửa <code>applyRetentionUpTo(5)</code> thành <code>applyRetentionUpTo(7)</code> rồi tự tính nhẩm TRƯỚC khi chạy xem <code>earliest</code> và <code>latest</code> sẽ mất bao nhiêu bản ghi tính từ committed offset <code>2</code>.</li>
    <li><strong>Kiểm tra quy tắc đơn luồng &amp; tắt êm Java <code>wakeup()</code> (Demo 3):</strong> Chạy <code>java chay/kafka-3-1-consumer-co-ban/03-mo-phong-java-consumer-wakeup.java</code> (cần JDK 21+). Xác nhận luồng <code>worker-2</code> bị chặn ngay bằng <code>ConcurrentModificationException</code>, còn <code>shutdown-hook-thread</code> đánh thức luồng <code>main</code> gọn gàng để khối <code>finally</code> commit offset <code>4</code> và gửi <code>LeaveGroup</code>.</li>
    <li><strong>(Tuỳ chọn trên cụm Docker Kafka Bài 0.2 ở máy bạn):</strong> Bật container Kafka 4.4.0 và ghi 3 dòng JSON hợp lệ cùng 1 chuỗi rác (<code>not-json</code>) vào <code>labflow.bookings</code> bằng lệnh <code>docker exec -it kafka /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic labflow.bookings</code> (gõ lần lượt ví dụ <code>{"bookingId":"BK-1","action":"CREATED"}</code>, <code>{"bookingId":"BK-2","action":"CONFIRMED"}</code>, <code>{"bookingId":"BK-3","action":"CANCELLED"}</code>, rồi <code>not-json</code>, sau đó bấm <code>Ctrl+D</code> để thoát). Tiếp theo, đọc chúng bằng <code>docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic labflow.bookings --group labflow-cli-check --from-beginning</code>, và mở terminal thứ hai kiểm tra <code>LAG=0</code> bằng <code>docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group labflow-cli-check</code>. Bấm <strong><code>Ctrl+C</code></strong> ở terminal thứ nhất để dừng hẳn console consumer trước (Kafka từ chối reset offset khi nhóm vẫn đang hoạt động!), rồi chạy <code>docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --group labflow-cli-check --topic labflow.bookings --reset-offsets --to-earliest --execute</code> và bật lại consumer để tận mắt thấy thao tác tua lại offset thật. <em>Lưu ý:</em> <code>kafka-console-consumer.sh</code> chỉ in văn bản thô nên <code>not-json</code> vẫn hiển thị bình thường không hề báo lỗi — muốn thật sự thấy cơ chế bắt lỗi parse và cách ly (bỏ qua + log) poison pill trên broker của bạn, hãy chạy consumer Node.js (<code>labflow-notify-consumer.mjs</code>) hoặc Java (<code>LabFlowJavaConsumer.java</code>) ở Mục 4–5 trỏ vào <code>labflow.bookings</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba tệp mô phỏng đều chạy ra kết quả sạch trên máy bạn; Demo 1 với <code>MAX_POLL_RECORDS=4</code> in đúng <code>số lượt poll có dữ liệu=3 | xử lý hợp lệ=7 | cách ly poison=1 | vòng kẹt=0 | tổng lag cuối=0</code>; Demo 2 in <code>phát lại được=0/8</code> ở Kịch bản [4]; và Demo 3 in <code>LeaveGroup gửi thành công=true</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Pull model (Mô hình kéo)</span><span class="v">Consumer chủ động kéo từng lô bản ghi theo nhịp xử lý của mình, tạo áp suất ngược tự nhiên thay vì để broker đẩy tràn bộ nhớ.</span></div>
  <div class="kv"><span class="k">poll() loop (Vòng lặp hỏi lấy tin)</span><span class="v">Vòng lặp đơn luồng cốt lõi của Kafka Consumer dùng để kéo bản ghi, giữ sống theo <code>max.poll.interval.ms</code>, nhận rebalance và kích hoạt auto-commit.</span></div>
  <div class="kv"><span class="k">Deserializer (Bộ giải tuần tự hoá)</span><span class="v">Thành phần phía client chuyển mảng <code>byte[]</code> từ Kafka thành đối tượng ứng dụng (<code>String</code>, JSON, Avro, Protobuf); bắt buộc khớp với <code>Serializer</code> của Producer.</span></div>
  <div class="kv"><span class="k">Poison pill (Bản ghi độc)</span><span class="v">Bản ghi lỗi định dạng hoặc lệch schema khiến Deserializer/handler liên tục ném lỗi và làm kẹt cả partition nếu không được cách ly sang Dead-Letter Topic.</span></div>
  <div class="kv"><span class="k">auto.offset.reset (Đặt lại offset tự động)</span><span class="v">Chính sách dự phòng (<code>latest</code> mặc định, <code>earliest</code> hoặc <code>none</code>) CHỈ kích hoạt khi nhóm chưa có committed offset hợp lệ hoặc offset cũ đã bị retention xoá.</span></div>
  <div class="kv"><span class="k">High Watermark (Mực nước cao — HWM)</span><span class="v">Offset ngay sau bản ghi cuối cùng đã chép đủ toàn bộ ISR; consumer chỉ đọc các bản ghi có <code>offset &lt; HWM</code>.</span></div>
  <div class="kv"><span class="k">Consumer Lag (Độ trễ tiêu thụ)</span><span class="v">Hiệu số <code>log-end-offset - committed-offset</code>, đo chính xác số bản ghi đang nằm chờ chưa được consumer group xử lý trên một partition.</span></div>
  <div class="kv"><span class="k">wakeup() / WakeupException (Đánh thức tắt êm)</span><span class="v">Phương thức an toàn đa luồng duy nhất trên Java <code>KafkaConsumer</code>, giúp shutdown hook ngắt <code>poll()</code> gọn để khối <code>finally { close(); }</code> commit cuối và gửi <code>LeaveGroup</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kafka Consumer hoạt động theo mô hình <strong>kéo (pull)</strong> có trần <code>max.poll.records</code> (mặc định <code>500</code>) và chỉ đọc tới <strong>High Watermark</strong>, giúp từng dịch vụ tự chủ tốc độ đọc mà không ảnh hưởng nhau.</li>
  <li>Ở Java <code>KafkaConsumer</code>, vòng lặp <code>poll()</code> không chỉ để lấy dữ liệu — nó giữ chứng nhận tiến triển trong hạn <code>max.poll.interval.ms</code> (mặc định <code>300000</code> ms), song song với luồng heartbeat nền gửi nhịp tim mỗi <code>3000</code> ms trong hạn <code>session.timeout.ms</code> (<code>45000</code> ms); ngược lại, Node.js <code>KafkaJS</code> không có bộ hẹn giờ heartbeat nền và chỉ gửi heartbeat xen giữa các bản ghi/lô (hoặc khi bạn chủ động gọi <code>heartbeat()</code>).</li>
  <li>Broker mù kiểu dữ liệu: lỗi <code>Deserializer</code> không được xử lý trong <code>poll()</code> sẽ làm con trỏ đọc kẹt vĩnh viễn tại bản ghi poison pill; luôn bọc giải mã an toàn (đọc byte/chuỗi thô hoặc <code>ErrorHandlingDeserializer</code>) và cách ly bản ghi hỏng.</li>
  <li><code>auto.offset.reset</code> (mặc định <code>latest</code> ở Kafka 4.x) <strong>chỉ</strong> chạy khi chưa có committed offset hoặc offset cũ rơi ra ngoài retention — đổi cấu hình này không bao giờ tua ngược được một nhóm cũ đang có offset hợp lệ.</li>
  <li><code>KafkaConsumer</code> Java tuyệt đối đơn luồng (tắt êm qua <code>wakeup()</code> → <code>WakeupException</code> → <code>finally { close(); }</code>), còn <code>KafkaJS</code> Node.js dùng callback bất đồng bộ (<code>eachMessage</code>/<code>eachBatch</code>) nhận <code>Buffer</code> thô và tắt êm bằng <code>consumer.disconnect()</code>.</li>
  <li>Bước tiếp theo: sang <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a> để mở rộng từ 1 consumer thành <strong>Consumer Group</strong> chia partition chạy song song, và <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a> để làm chủ commit offset thủ công khi ứng dụng sập giữa chừng.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Consumer Configs</span><span class="lc-sub">Bảng cấu hình chuẩn cho <code>auto.offset.reset</code>, <code>max.poll.records</code>, <code>max.poll.interval.ms</code>, <code>session.timeout.ms</code> và các tham số fetch trên Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Tự động khởi động lại Kafka consumer bị kẹt (24/01/2023)</span><span class="lc-sub">Bài học production thực tế vì sao liveness chỉ kiểm kết nối broker bỏ sót consumer kẹt và cách đổi sang theo dõi tiến độ committed offset.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Xử lý 1 nghìn tỉ tin nhắn liên dịch vụ bằng Apache Kafka (19/07/2022)</span><span class="lc-sub">Cách Cloudflare vận hành 14 cụm Kafka (~330 node) và áp dụng quy tắc một kiểu thông điệp Protobuf mỗi topic cùng thư viện client Go bọc Sarama trên cụm Messagebus.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức KafkaJS — Consuming Messages</span><span class="lc-sub">Hướng dẫn chi tiết <code>eachMessage</code>, <code>eachBatch</code>, <code>fromBeginning</code>, heartbeat và ngắt kết nối êm trong Node.js.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka JavaScript Client (<code>@confluentinc/kafka-javascript</code>)</span><span class="lc-sub">Thư viện Node.js chính thức của Confluent bọc <code>librdkafka</code> với API tương thích KafkaJS cho các consumer thông lượng cao.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.2 — Consumer groups and partition assignment|||3.2 — Consumer group và phân chia partition",
      slug: "kafka-3-2-consumer-group",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu quy tắc mỗi partition tối đa một consumer trong nhóm, cách thêm consumer để mở rộng sức đọc (và trần song song), bốn bộ phân chia partition (Range, RoundRobin, Sticky, CooperativeSticky) và mô hình nhiều nhóm đọc độc lập.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2 · Consumers and consumer groups</span>
<h2>A Consumer Group scales throughput by dividing partitions — never records — up to one consumer per partition</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Lesson 3.1</a>, you built a single Consumer pulling LabFlow booking events from <code>labflow.bookings</code>. Now imagine lab registration rush hour at the university: bookings spike across 4 partitions, one Node.js notification worker falls behind, and at the exact same moment two other LabFlow services (analytics and audit replay) need every single booking event without stepping on each other. In this lesson you will master Kafka's <strong>Consumer Group</strong> model: why each partition belongs to at most ONE consumer inside a group, how adding consumers scales throughput up to the partition ceiling (and why extra pods sit idle), how <code>RangeAssignor</code>, <code>RoundRobinAssignor</code>, <code>StickyAssignor</code>, and <code>CooperativeStickyAssignor</code> divide partitions, and how multiple groups read the same topic completely independently.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis — Lesson 8.3 (Consumer groups)</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design — Lesson 3.3 (Queues, logs and pub/sub)</a>: the core "divide work inside a group, fan out across groups" pattern and how Redis Streams distributes individual entries to workers using a Pending Entries List (PEL). This lesson does NOT repeat those basics — we go deep into what makes <strong>Apache Kafka</strong> structurally different: partition-level exclusive ownership, the <code>consumers &lt;= partitions</code> scaling ceiling, Group Coordinator &amp; Partition Assignor algorithms, and independent offset tracking in <code>__consumer_offsets</code>.</p></div>

<h3>1. The iron rule: at most ONE consumer per partition within a group</h3>
<p>Return to our everyday analogy from <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a>. A Kafka topic is a shift logbook split into several separate volumes (<strong>partitions</strong>) so multiple clerks can read and write in parallel. A <strong>Consumer Group</strong> is a team of clerks sharing the same <code>group.id</code> who split those volumes to finish the shift faster.</p>
<p>Here is Kafka's single most important scaling rule: <strong>inside one Consumer Group, the broker assigns each partition to at most ONE active consumer at any given time.</strong> One consumer can read 1, 2, or all 4 volumes by itself — Kafka will not assign the same partition to two consumers in the <em>same</em> group simultaneously. (Note that exclusive ownership applies to <em>partition assignment</em>: if a consumer gets evicted from the group due to a freeze, a long GC pause, or exceeding <code>max.poll.interval.ms</code>, it can still finish processing its old in-flight batch while the new owner re-reads from the last committed offset — which is why production consumers still need to be <strong>idempotent</strong>, covered in <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>.)</p>
<p>Why is Kafka so strict about this, unlike BullMQ (<a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Queues &amp; Background Jobs — Lesson 0.1</a>) or Redis Streams (<a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis — Lesson 8.3</a>) where 20 workers can freely pull individual records from a single queue or stream? Two deliberate architectural reasons:</p>
<ul>
  <li><strong>Per-partition ordering stays intact:</strong> In <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a> you used <code>key = LAB-A1</code> so that <code>CREATED → CONFIRMED → CANCELLED</code> for room <code>LAB-A1</code> all land in the exact same partition in order. If two consumers in the same group pulled records from that same partition concurrently, consumer B could finish <code>CANCELLED</code> before consumer A finished <code>CREATED</code> — destroying the very ordering guarantee you worked hard to preserve!</li>
  <li><strong>Broker bookkeeping stays O(1) instead of per-message:</strong> Because only one consumer reads partition <code>P0</code> for group <code>labflow-notify</code>, Kafka does not need to track millions of individual "in-flight" message IDs in RAM like a Redis PEL or RabbitMQ unacked list. The broker only stores <strong>one single integer</strong> per <code>(group.id, topic, partition)</code> in the internal topic <code>__consumer_offsets</code>: the <em>next offset</em> to read.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">1 Consumer on 4 Partitions (<code>C &lt; P</code>)</div><div class="lz-nsub"><code>c1</code> owns <code>P0, P1, P2, P3</code>. Full coverage, zero idle workers, but throughput is capped by a single process.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">2 Consumers on 4 Partitions (<code>C &lt; P</code>)</div><div class="lz-nsub"><code>c1</code> owns <code>P0, P2</code> and <code>c2</code> owns <code>P1, P3</code>. Throughput roughly doubles when keys are evenly distributed.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">4 Consumers on 4 Partitions (<code>C = P</code>)</div><div class="lz-nsub"><code>c1→P0</code>, <code>c2→P1</code>, <code>c3→P2</code>, <code>c4→P3</code>. Maximum parallelism for this topic — every consumer has 1 dedicated partition.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">6 Consumers on 4 Partitions (<code>C &gt; P</code>)</div><div class="lz-nsub"><code>c1..c4</code> hold <code>P0..P3</code>; <strong><code>c5</code> and <code>c6</code> sit completely <code>IDLE</code></strong> with zero partitions (only acting as hot standbys if another member crashes).</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Kafka Consumer Group</th>
      <th>Redis Streams Consumer Group</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Unit of work distribution</td>
      <td><strong>Partition</strong> (coarse-grained, exclusive ownership)</td>
      <td><strong>Individual entry</strong> (fine-grained, pulled per call)</td>
    </tr>
    <tr>
      <td>Max active consumers</td>
      <td>Strictly capped at <strong>number of partitions</strong> (<code>C &lt;= P</code>)</td>
      <td>Arbitrarily many workers on a single stream</td>
    </tr>
    <tr>
      <td>Order preservation</td>
      <td>Strictly preserved within each partition (per key)</td>
      <td>No strict processing order once multiple workers pull concurrently</td>
    </tr>
    <tr>
      <td>Broker state per group</td>
      <td>1 committed offset per <code>(group, topic, partition)</code> in <code>__consumer_offsets</code></td>
      <td>Per-message Pending Entries List (PEL) tracking every unacked ID</td>
    </tr>
    <tr>
      <td>When a worker dies</td>
      <td>Group Coordinator detects timeout and triggers a <strong>rebalance</strong> to reassign its partitions</td>
      <td>Stuck entries sit in PEL until reclaimed via <code>XCLAIM</code> / <code>XAUTOCLAIM</code></td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Autoscaling Kubernetes pods to 12 replicas on a 4-partition topic and wondering why consumer lag refuses to drop.</strong> Beginners often wire up a Horizontal Pod Autoscaler (covered later in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">Kubernetes — Lesson 6.3</a>) to scale a consumer deployment from 4 to 12 pods whenever Kafka lag climbs. Because Kafka can assign 4 partitions to at most 4 consumers in the same group, pods 5 through 12 receive <em>zero</em> partitions — they burn RAM, hold open TCP sockets, and send empty heartbeats while lag keeps growing. <em>How to avoid:</em> always set HPA so that <code>maxReplicas × consumers per pod &lt;= partition count</code> (for example, with Spring's <code>@KafkaListener(concurrency = "4")</code>, just 4 pods already spawn 16 consumer members — only round up intentionally if you want hot-standby replicas), design partition headroom upfront (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>), and measure whether slow downstream I/O or a hot partition is the real bottleneck before adding pods.</p></div>

<h3>2. Scaling horizontally by adding consumers — and seeing the parallelism ceiling firsthand</h3>
<p>Before running code, let's do a quick back-of-the-envelope capacity check so you can reason with numbers in interviews and on call. <em>Assumptions (recalculate with your own numbers):</em> topic <code>labflow.bookings</code> has <code>P = 4</code> partitions, rush-hour traffic writes <code>400 events/sec</code> evenly across partitions (<code>100/sec</code> each), and one Node.js consumer instance can process <code>120 events/sec</code>.</p>
<ul>
  <li><strong>1 consumer:</strong> capacity = <code>120/sec</code> &lt; <code>400/sec</code> → consumer lag grows by <code>+280 events/sec</code> every single second.</li>
  <li><strong>2 consumers:</strong> capacity = <code>240/sec</code> &lt; <code>400/sec</code> → lag still grows by <code>+160 events/sec</code>.</li>
  <li><strong>4 consumers:</strong> capacity = <code>480/sec</code> &gt; <code>400/sec</code> → lag drains and stays near zero!</li>
  <li><strong>6 consumers:</strong> active consumers = still <code>4</code> (2 idle) → capacity stays frozen at <code>480/sec</code>.</li>
  <li><strong>Now inject a hot partition (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>):</strong> suppose 60% of events (<code>240/sec</code>) share one key and land on <code>P0</code>. Even with 4 or 6 consumers, the single consumer owning <code>P0</code> can only do <code>120/sec</code> — so <code>P0</code> accumulates <code>+120 lag/sec</code> while the other 3 consumers sit mostly underutilized!</li>
</ul>

<p>Let's run <strong>Demo 1</strong> (pure Node.js simulation, zero external dependencies) to watch both balanced scaling and the hot-partition ceiling in concrete numbers:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-2-consumer-group/01-mo-phong-scale-va-consumer-thua.mjs</span>
<span class="tok-comment">// Run: node chay/kafka-3-2-consumer-group/01-mo-phong-scale-va-consumer-thua.mjs</span>
<span class="tok-comment">// Try changing partitions: PARTITIONS=6 node chay/kafka-3-2-consumer-group/01-mo-phong-scale-va-consumer-thua.mjs</span>

const NUM_PARTITIONS = Math.max(1, Number(process.env.PARTITIONS ?? 4));
const TOTAL_EVENTS = 120;
const CAPACITY_PER_TICK = 5; <span class="tok-comment">// each consumer processes at most 5 records per tick</span>

function makePartitionCounts(numPartitions, skewed) {
  const counts = new Array(numPartitions).fill(0);
  if (!skewed || numPartitions === 1) {
    for (let i = 0; i &lt; TOTAL_EVENTS; i++) counts[i % numPartitions]++;
    return counts;
  }
  <span class="tok-comment">// Skewed key (hot partition): dump 60% of records onto P0, split the rest evenly</span>
  const hot = Math.floor(TOTAL_EVENTS * 0.6);
  counts[0] = hot;
  for (let i = 0; i &lt; TOTAL_EVENTS - hot; i++) {
    counts[1 + (i % (numPartitions - 1))]++;
  }
  return counts;
}

<span class="tok-comment">// Round-Robin partition assignment: each partition belongs to at most ONE consumer</span>
function assignPartitions(numPartitions, numConsumers) {
  const owners = Array.from({ length: numConsumers }, (_, i) =&gt; ({
    id: &#96;c&#36;{i + 1}&#96;,
    partitions: [],
  }));
  for (let p = 0; p &lt; numPartitions; p++) {
    owners[p % numConsumers].partitions.push(p);
  }
  return owners;
}

function simulateScale(numPartitions, numConsumers, initialCounts) {
  const remaining = [...initialCounts];
  const members = assignPartitions(numPartitions, numConsumers);
  const processedBy = Object.fromEntries(members.map((m) =&gt; [m.id, 0]));

  let ticks = 0;
  while (remaining.some((n) =&gt; n &gt; 0)) {
    ticks++;
    for (const m of members) {
      let budget = CAPACITY_PER_TICK;
      <span class="tok-comment">// Consumer cycles through its owned partitions within its per-tick budget</span>
      let progress = true;
      while (budget &gt; 0 &amp;&amp; progress) {
        progress = false;
        for (const p of m.partitions) {
          if (budget &gt; 0 &amp;&amp; remaining[p] &gt; 0) {
            remaining[p]--;
            processedBy[m.id]++;
            budget--;
            progress = true;
          }
        }
      }
    }
  }

  const active = members.filter((m) =&gt; m.partitions.length &gt; 0).length;
  const idle = numConsumers - active;
  const throughput = (TOTAL_EVENTS / ticks).toFixed(2);
  const detail = members
    .map((m) =&gt; &#96;&#36;{m.id}:&#36;{m.partitions.length ? m.partitions.map((p) =&gt; &#96;P&#36;{p}&#96;).join(',') : 'IDLE'}(&#36;{processedBy[m.id]})&#96;)
    .join(' | ');
  return { numConsumers, active, idle, ticks, throughput, detail };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Topic: labflow.bookings | partitions=&#36;{NUM_PARTITIONS} | tổng bản ghi=&#36;{TOTAL_EVENTS} | sức mỗi consumer=&#36;{CAPACITY_PER_TICK} bản ghi/tick&#96;);

const balanced = makePartitionCounts(NUM_PARTITIONS, false);
console.log(&#96;&#92;n--- PHẦN 1: Phân bố key ĐỀU (&#36;{balanced.map((n, i) =&gt; &#96;P&#36;{i}=&#36;{n}&#96;).join(', ')}) ---&#96;);
for (const n of [1, 2, 4, 6]) {
  const r = simulateScale(NUM_PARTITIONS, n, balanced);
  console.log(
    &#96;consumers=&#36;{r.numConsumers} | hoạt động=&#36;{r.active} | ngồi chơi=&#36;{r.idle} | số tick xong=&#36;{r.ticks} | thông lượng=&#36;{r.throughput}/tick&#96;
  );
  console.log(&#96;  phân chia: &#36;{r.detail}&#96;);
}

const skewed = makePartitionCounts(NUM_PARTITIONS, true);
console.log(&#96;&#92;n--- PHẦN 2: Phân bố key LỆCH / Hot Partition (&#36;{skewed.map((n, i) =&gt; &#96;P&#36;{i}=&#36;{n}&#96;).join(', ')}) ---&#96;);
for (const n of [1, 2, 4, 6]) {
  const r = simulateScale(NUM_PARTITIONS, n, skewed);
  console.log(
    &#96;consumers=&#36;{r.numConsumers} | hoạt động=&#36;{r.active} | ngồi chơi=&#36;{r.idle} | số tick xong=&#36;{r.ticks} | thông lượng=&#36;{r.throughput}/tick&#96;
  );
  console.log(&#96;  phân chia: &#36;{r.detail}&#96;);
}</code></pre>
<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic counts on your machine too):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Topic: labflow.bookings | partitions=4 | tổng bản ghi=120 | sức mỗi consumer=5 bản ghi/tick

--- PHẦN 1: Phân bố key ĐỀU (P0=30, P1=30, P2=30, P3=30) ---
consumers=1 | hoạt động=1 | ngồi chơi=0 | số tick xong=24 | thông lượng=5.00/tick
  phân chia: c1:P0,P1,P2,P3(120)
consumers=2 | hoạt động=2 | ngồi chơi=0 | số tick xong=12 | thông lượng=10.00/tick
  phân chia: c1:P0,P2(60) | c2:P1,P3(60)
consumers=4 | hoạt động=4 | ngồi chơi=0 | số tick xong=6 | thông lượng=20.00/tick
  phân chia: c1:P0(30) | c2:P1(30) | c3:P2(30) | c4:P3(30)
consumers=6 | hoạt động=4 | ngồi chơi=2 | số tick xong=6 | thông lượng=20.00/tick
  phân chia: c1:P0(30) | c2:P1(30) | c3:P2(30) | c4:P3(30) | c5:IDLE(0) | c6:IDLE(0)

--- PHẦN 2: Phân bố key LỆCH / Hot Partition (P0=72, P1=16, P2=16, P3=16) ---
consumers=1 | hoạt động=1 | ngồi chơi=0 | số tick xong=24 | thông lượng=5.00/tick
  phân chia: c1:P0,P1,P2,P3(120)
consumers=2 | hoạt động=2 | ngồi chơi=0 | số tick xong=18 | thông lượng=6.67/tick
  phân chia: c1:P0,P2(88) | c2:P1,P3(32)
consumers=4 | hoạt động=4 | ngồi chơi=0 | số tick xong=15 | thông lượng=8.00/tick
  phân chia: c1:P0(72) | c2:P1(16) | c3:P2(16) | c4:P3(16)
consumers=6 | hoạt động=4 | ngồi chơi=2 | số tick xong=15 | thông lượng=8.00/tick
  phân chia: c1:P0(72) | c2:P1(16) | c3:P2(16) | c4:P3(16) | c5:IDLE(0) | c6:IDLE(0)</div>
<p>Read those two halves side by side — three hard truths jump off the screen:</p>
<ol>
  <li><strong>Clean linear scaling up to <code>C = P</code>:</strong> in Part 1, going from 1 → 2 → 4 consumers drops total ticks cleanly from <code>24 → 12 → 6</code> (<code>5.00 → 10.00 → 20.00/tick</code>, a full 4× speedup).</li>
  <li><strong>Hard ceiling past <code>C = P</code>:</strong> jumping from 4 to 6 consumers produces <em>zero</em> gain (still <code>6 ticks</code>, <code>20.00/tick</code>) because <code>c5:IDLE(0)</code> and <code>c6:IDLE(0)</code> receive nothing.</li>
  <li><strong>A hot partition breaks horizontal scaling:</strong> in Part 2, even at <code>consumers=4</code> (full 1-to-1 ratio), <code>c1</code> alone has to chew through all <code>72</code> records in <code>P0</code> (<code>ceil(72 / 5) = 15 ticks</code>), while <code>c2, c3, c4</code> finish their <code>16</code> records in just 4 ticks and wait. Effective throughput collapses from <code>20.00/tick</code> down to <code>8.00/tick</code>!</li>
</ol>

<h3>3. Inside Partition Assignors: Range, RoundRobin, Sticky, and CooperativeSticky</h3>
<p>Who actually decides that <code>c1</code> gets <code>P0, P2</code> while <code>c2</code> gets <code>P1, P3</code>? In Kafka's <strong>classic consumer group protocol</strong>, every consumer group is managed by one designated broker called the <strong>Group Coordinator</strong> (chosen deterministically from the partition leader of <code>__consumer_offsets</code> matching <code>hash(group.id)</code>). Surprisingly, in the classic protocol, the <em>broker</em> does not even run the assignment algorithm — the first consumer to join becomes the <strong>Group Leader</strong>, runs the configured <code>PartitionAssignor</code> locally, and sends the final plan back through the Coordinator.</p>
<p><em>Note on Apache Kafka 4.0+ and defaults:</em> starting with Kafka 4.0.0 (released March 18, 2025), Kafka's next-generation consumer group protocol (KIP-848, enabled via <code>group.protocol=consumer</code>) reached General Availability (GA). It moves partition assignment <strong>server-side onto the Group Coordinator broker</strong> so each consumer can rebalance incrementally without waiting for a client-side Group Leader or global stop-the-world barrier. However, in the Java client <code>group.protocol</code> still defaults to <code>classic</code>, so you must understand the classic protocol and its four assignors deeply — existing Java/Spring/Node.js fleets and interviewers rely on them every day (we dissect rebalance lifecycles and storms in <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">FindCoordinator</span><span class="lz-d">Each consumer asks any broker: "Which broker is the Group Coordinator for <code>group.id=labflow-notify</code>?"</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">JoinGroup</span><span class="lz-d">All members send <code>JoinGroup</code> with their subscribed topics and supported assignors. The Coordinator elects one consumer as <strong>Group Leader</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Assign Plan</span><span class="lz-d">The Group Leader runs the chosen <code>PartitionAssignor</code> (e.g., Range, RoundRobin, Sticky) to compute <code>member → [partitions]</code> (in KIP-848 <code>group.protocol=consumer</code>, the Coordinator computes this server-side).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">SyncGroup</span><span class="lz-d">The Leader sends the plan to the Coordinator in <code>SyncGroup</code>; the Coordinator replies to every member with its own assigned partition list only.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Steady Polling</span><span class="lz-d">Each consumer starts pulling its assigned partitions in <code>poll()</code> and sending heartbeats every <code>heartbeat.interval.ms</code> (<code>3000</code> ms).</span></div>
</div>

<p>Now let's compare the four built-in classic <strong>Partition Assignors</strong>:</p>
<table>
  <thead>
    <tr>
      <th>Assignor</th>
      <th>How it splits partitions</th>
      <th>Multi-topic balance</th>
      <th>Movement when a member joins/leaves</th>
      <th>Revocation style</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>RangeAssignor</code></td>
      <td>Splits <em>each topic separately</em> into contiguous slices; extra remainder goes to the first consumer(s)</td>
      <td><strong>Poor</strong> — consumer #1 absorbs the remainder from EVERY topic</td>
      <td>Moderate within each topic, but stays skewed</td>
      <td>Eager (stop-the-world)</td>
    </tr>
    <tr>
      <td><code>RoundRobinAssignor</code></td>
      <td>Pools all <code>(topic, partition)</code> pairs into one list and deals them round-robin</td>
      <td><strong>Balanced</strong> (max difference &lt;= 1 when subscriptions match)</td>
      <td><strong>High churn</strong> — almost every partition changes owner!</td>
      <td>Eager (stop-the-world)</td>
    </tr>
    <tr>
      <td><code>StickyAssignor</code></td>
      <td>Balances totals across all topics while keeping existing owners wherever possible</td>
      <td><strong>Balanced</strong> (max difference &lt;= 1)</td>
      <td><strong>Minimal</strong> — only moves what is strictly needed</td>
      <td>Eager (stop-the-world)</td>
    </tr>
    <tr>
      <td><code>CooperativeStickyAssignor</code> (Kafka 2.4+, KIP-429)</td>
      <td>Same sticky balanced math as <code>StickyAssignor</code></td>
      <td><strong>Balanced</strong> (max difference &lt;= 1)</td>
      <td><strong>Minimal</strong></td>
      <td><strong>Incremental cooperative</strong> — unaffected partitions keep processing</td>
    </tr>
  </tbody>
</table>

<p><strong>Important Java client defaults (frequently asked in interviews):</strong> in Java <code>kafka-clients</code>, <code>group.protocol</code> defaults to <code>classic</code>, and <code>partition.assignment.strategy</code> defaults to <code>[RangeAssignor, CooperativeStickyAssignor]</code>. Because <code>RangeAssignor</code> comes <strong>first</strong> in that default list, a group running with default settings actually uses <strong><code>RangeAssignor</code></strong> in practice (while keeping <code>CooperativeStickyAssignor</code> advertised as a secondary protocol to simplify upgrading).</p>

<p>Why do teams get burned by <code>RangeAssignor</code> and <code>RoundRobinAssignor</code>? Run <strong>Demo 2</strong> (pure Node.js simulation) on 3 LabFlow topics (<code>labflow.bookings</code>, <code>labflow.equipment</code>, <code>labflow.alerts</code>, 4 partitions each = 12 partitions total) and watch both <strong>skew</strong> and <strong>partition churn</strong> when <code>c3</code> crashes and <code>c4</code> joins:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-2-consumer-group/02-mo-phong-bo-phan-chia-assignor.mjs</span>
<span class="tok-comment">// Run: node chay/kafka-3-2-consumer-group/02-mo-phong-bo-phan-chia-assignor.mjs</span>
<span class="tok-comment">// Try changing: PARTITIONS_PER_TOPIC=5 node chay/kafka-3-2-consumer-group/02-mo-phong-bo-phan-chia-assignor.mjs</span>

const PARTITIONS_PER_TOPIC = Math.max(1, Number(process.env.PARTITIONS_PER_TOPIC ?? 4));
const TOPICS = ['labflow.bookings', 'labflow.equipment', 'labflow.alerts'];

function allTopicPartitions(topics, perTopic) {
  const list = [];
  for (const t of topics) {
    for (let p = 0; p &lt; perTopic; p++) list.push(&#96;&#36;{t}#P&#36;{p}&#96;);
  }
  return list;
}

<span class="tok-comment">// 1. RangeAssignor: divides each topic independently into contiguous slices</span>
function rangeAssign(topics, perTopic, members) {
  const sorted = [...members].sort();
  const plan = Object.fromEntries(sorted.map((m) =&gt; [m, []]));
  for (const t of topics) {
    const base = Math.floor(perTopic / sorted.length);
    const extra = perTopic % sorted.length;
    let cursor = 0;
    for (let i = 0; i &lt; sorted.length; i++) {
      const take = base + (i &lt; extra ? 1 : 0);
      for (let k = 0; k &lt; take; k++) plan[sorted[i]].push(&#96;&#36;{t}#P&#36;{cursor++}&#96;);
    }
  }
  return plan;
}

<span class="tok-comment">// 2. RoundRobinAssignor: pools all (topic, partition) pairs and deals round-robin</span>
function roundRobinAssign(topics, perTopic, members) {
  const sorted = [...members].sort();
  const plan = Object.fromEntries(sorted.map((m) =&gt; [m, []]));
  const all = allTopicPartitions(topics, perTopic);
  all.forEach((tp, idx) =&gt; plan[sorted[idx % sorted.length]].push(tp));
  return plan;
}

<span class="tok-comment">// 3. StickyAssignor (simplified: maximizes balance + minimizes owner changes)</span>
function stickyAssign(topics, perTopic, members, prevPlan = {}) {
  const sorted = [...members].sort();
  const plan = Object.fromEntries(sorted.map((m) =&gt; [m, []]));
  const all = allTopicPartitions(topics, perTopic);
  const allSet = new Set(all);
  const maxPerMember = Math.ceil(all.length / sorted.length);
  const kept = new Set();

  <span class="tok-comment">// Step 1: retain previous partitions for surviving members up to ceiling</span>
  for (const m of sorted) {
    const oldList = (prevPlan[m] ?? []).filter((tp) =&gt; allSet.has(tp));
    for (const tp of oldList) {
      if (plan[m].length &lt; maxPerMember) {
        plan[m].push(tp);
        kept.add(tp);
      }
    }
  }
  <span class="tok-comment">// Step 2: assign orphaned/unassigned partitions to the least-loaded member</span>
  const unassigned = all.filter((tp) =&gt; !kept.has(tp));
  for (const tp of unassigned) {
    sorted.sort((a, b) =&gt; plan[a].length - plan[b].length || a.localeCompare(b));
    plan[sorted[0]].push(tp);
  }
  <span class="tok-comment">// Step 3: rebalance if difference &gt; 1 (e.g., when a new member joins)</span>
  while (true) {
    sorted.sort((a, b) =&gt; plan[a].length - plan[b].length || a.localeCompare(b));
    const low = sorted[0];
    const high = sorted[sorted.length - 1];
    if (plan[high].length - plan[low].length &lt;= 1) break;
    plan[low].push(plan[high].pop());
  }
  for (const m of Object.keys(plan)) plan[m].sort();
  return plan;
}

function ownerMap(plan) {
  const map = new Map();
  for (const [m, tps] of Object.entries(plan)) {
    for (const tp of tps) map.set(tp, m);
  }
  return map;
}

function countMoved(prevPlan, nextPlan) {
  const prev = ownerMap(prevPlan);
  const next = ownerMap(nextPlan);
  let moved = 0;
  let stayed = 0;
  for (const [tp, newOwner] of next.entries()) {
    if (prev.get(tp) === newOwner) stayed++;
    else moved++;
  }
  return { moved, stayed };
}

function formatPlan(plan) {
  const entries = Object.entries(plan).sort(([a], [b]) =&gt; a.localeCompare(b));
  const counts = entries.map(([, list]) =&gt; list.length);
  const imbalance = Math.max(...counts) - Math.min(...counts);
  const summary = entries.map(([m, list]) =&gt; &#96;&#36;{m}=&#36;{list.length}&#96;).join(', ');
  return { summary, imbalance };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Đăng ký &#36;{TOPICS.length} topic (&#36;{TOPICS.join(', ')}), mỗi topic &#36;{PARTITIONS_PER_TOPIC} partition =&gt; tổng &#36;{TOPICS.length * PARTITIONS_PER_TOPIC} partition&#96;);

const membersInitial = ['c1', 'c2', 'c3'];
const membersAfterLeave = ['c1', 'c2'];
const membersAfterJoin = ['c1', 'c2', 'c4'];

console.log('&#92;n--- PHẦN A: Khởi tạo với 3 consumer (c1, c2, c3) ---');
const r1 = rangeAssign(TOPICS, PARTITIONS_PER_TOPIC, membersInitial);
const rr1 = roundRobinAssign(TOPICS, PARTITIONS_PER_TOPIC, membersInitial);
const st1 = stickyAssign(TOPICS, PARTITIONS_PER_TOPIC, membersInitial, {});

for (const [name, p] of [['RangeAssignor', r1], ['RoundRobinAssignor', rr1], ['StickyAssignor', st1]]) {
  const f = formatPlan(p);
  console.log(&#96;&#36;{name.padEnd(20)} | &#36;{f.summary} | độ lệch max-min=&#36;{f.imbalance}&#96;);
}

console.log('&#92;n--- PHẦN B: c3 sập/rời nhóm -&gt; còn (c1, c2) ---');
const r2 = rangeAssign(TOPICS, PARTITIONS_PER_TOPIC, membersAfterLeave);
const rr2 = roundRobinAssign(TOPICS, PARTITIONS_PER_TOPIC, membersAfterLeave);
const st2 = stickyAssign(TOPICS, PARTITIONS_PER_TOPIC, membersAfterLeave, st1);

for (const [name, prev, next] of [
  ['RangeAssignor', r1, r2],
  ['RoundRobinAssignor', rr1, rr2],
  ['StickyAssignor', st1, st2],
]) {
  const f = formatPlan(next);
  const diff = countMoved(prev, next);
  console.log(&#96;&#36;{name.padEnd(20)} | &#36;{f.summary} | giữ nguyên=&#36;{diff.stayed} | phải chuyển chủ=&#36;{diff.moved}&#96;);
}

console.log('&#92;n--- PHẦN C: c4 mới gia nhập -&gt; thành (c1, c2, c4) ---');
const r3 = rangeAssign(TOPICS, PARTITIONS_PER_TOPIC, membersAfterJoin);
const rr3 = roundRobinAssign(TOPICS, PARTITIONS_PER_TOPIC, membersAfterJoin);
const st3 = stickyAssign(TOPICS, PARTITIONS_PER_TOPIC, membersAfterJoin, st2);

for (const [name, prev, next] of [
  ['RangeAssignor', r2, r3],
  ['RoundRobinAssignor', rr2, rr3],
  ['StickyAssignor', st2, st3],
]) {
  const f = formatPlan(next);
  const diff = countMoved(prev, next);
  console.log(&#96;&#36;{name.padEnd(20)} | &#36;{f.summary} | giữ nguyên=&#36;{diff.stayed} | phải chuyển chủ=&#36;{diff.moved}&#96;);
}</code></pre>
<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đăng ký 3 topic (labflow.bookings, labflow.equipment, labflow.alerts), mỗi topic 4 partition =&gt; tổng 12 partition

--- PHẦN A: Khởi tạo với 3 consumer (c1, c2, c3) ---
RangeAssignor        | c1=6, c2=3, c3=3 | độ lệch max-min=3
RoundRobinAssignor   | c1=4, c2=4, c3=4 | độ lệch max-min=0
StickyAssignor       | c1=4, c2=4, c3=4 | độ lệch max-min=0

--- PHẦN B: c3 sập/rời nhóm -&gt; còn (c1, c2) ---
RangeAssignor        | c1=6, c2=6 | giữ nguyên=9 | phải chuyển chủ=3
RoundRobinAssignor   | c1=6, c2=6 | giữ nguyên=4 | phải chuyển chủ=8
StickyAssignor       | c1=6, c2=6 | giữ nguyên=8 | phải chuyển chủ=4

--- PHẦN C: c4 mới gia nhập -&gt; thành (c1, c2, c4) ---
RangeAssignor        | c1=6, c2=3, c4=3 | giữ nguyên=9 | phải chuyển chủ=3
RoundRobinAssignor   | c1=4, c2=4, c4=4 | giữ nguyên=4 | phải chuyển chủ=8
StickyAssignor       | c1=4, c2=4, c4=4 | giữ nguyên=8 | phải chuyển chủ=4</div>
<p>Look closely at Part A and Part B:</p>
<ul>
  <li>In <strong>Part A</strong>, <code>RangeAssignor</code> gave <code>c1</code> <strong>6 partitions</strong> while <code>c2</code> and <code>c3</code> got only <strong>3 each</strong> — <code>c1</code> carries <strong>2× the load</strong> purely because <code>4 % 3 = 1</code> remainder landed on index 0 on all three topics! (The only time <code>RangeAssignor</code> shines is when you intentionally want co-partitioning — e.g., consumer <code>c1</code> holding <code>P0</code> of <em>both</em> <code>bookings</code> and <code>rooms</code> to perform a local join.)</li>
  <li>In <strong>Part B</strong>, when <code>c3</code> leaves, only <code>c3</code>'s <strong>4</strong> partitions actually need new homes. <code>RoundRobinAssignor</code> reshuffles <strong>8 of 12 partitions</strong> (forcing healthy consumers <code>c1</code> and <code>c2</code> to drop caches, flush state, and reopen connections on partitions they already owned!). <code>StickyAssignor</code> moves <strong>exactly 4</strong> — keeping all 8 partitions of <code>c1</code> and <code>c2</code> untouched!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Subscribing one consumer group to multiple small topics with <code>RangeAssignor</code> silently overloads the first member.</strong> If a service reads 10 topics of 4 partitions each with 3 pods using <code>RangeAssignor</code>, "pod #1" — specifically whichever member sorts first by <code>member.id</code> (or <code>group.instance.id</code> with static membership), <em>not</em> by Kubernetes pod number — ends up owning <code>2 × 10 = 20</code> partitions while the other two own <code>10</code> each. When that overloaded member OOM-crashes, the 2 surviving pods split 4 partitions per topic evenly (<code>2 × 10 = 20</code> partitions <strong>each</strong>), risking a <strong>cascading OOM</strong>; and as soon as the crashed pod restarts and rejoins, the group snaps right back to the exact same <code>20/10/10</code> skew! <em>How to avoid:</em> migrate to <code>CooperativeStickyAssignor</code> in Java/Spring (or adopt Kafka 4.x's <code>group.protocol=consumer</code>), <strong>but never hard-switch a live eager-only group straight to <code>[CooperativeStickyAssignor]</code> in one rolling deploy</strong> — old and new pods will share no common assignor and fail with <code>InconsistentGroupProtocolException</code>. Instead, roll out in <strong>two waves</strong>: Wave 1 configures <em>both</em> <code>CooperativeStickyAssignor</code> and the old eager assignor; Wave 2 removes the old assignor. (If your group is already on Java's default list <code>[RangeAssignor, CooperativeStickyAssignor]</code>, every pod already supports cooperative sticky, so a single wave removing <code>RangeAssignor</code> is safe.) Always verify partition balance with <code>kafka-consumer-groups.sh --describe --members --verbose</code>.</p></div>

<h3>4. Multiple Consumer Groups reading independently: one topic feeds an entire ecosystem</h3>
<p>Now we reach the architectural reason many backend teams — including Cloudflare, which processes over a trillion inter-service messages on Kafka — put Kafka at the heart of their event architecture. In a classic job queue (like BullMQ or a single RabbitMQ queue), once a worker pops and acknowledges a job, <strong>the job is gone</strong> — if a second service also needs that event, the producer has to know about it and duplicate messages or wire extra queues/exchanges.</p>
<p>In Kafka, reading a record does <strong>NOT</strong> delete it; records stay on disk until retention expires (<code>log.retention.hours=168</code> = 7 days by default, <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>). Every distinct <code>group.id</code> gets its own independent set of bookmarks inside <code>__consumer_offsets</code>:</p>
<ul>
  <li><strong>Group 1 (<code>labflow-notify</code>, 2 consumers):</strong> sends real-time push/email alerts to students, reads fast, stays at <code>lag = 0</code>.</li>
  <li><strong>Group 2 (<code>labflow-analytics</code>, 1 slow consumer):</strong> aggregates room utilization into a reporting database, pauses briefly during DB maintenance, accumulates lag, and catches up later without affecting <code>labflow-notify</code> by even one millisecond.</li>
  <li><strong>Group 3 (<code>labflow-audit-replay</code>, 1 consumer deployed days later with <code>auto.offset.reset=earliest</code>):</strong> reads the exact same topic from the <strong>earliest offset still retained on disk</strong> (default about 7 days, purged by segment — records older than retention are already deleted, so it backfills only the retained window rather than all history since day one) — zero code change on the Producer, zero interference with Group 1 or Group 2!</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Topic Log</span><span class="lz-v"><code>labflow.bookings</code> (4 partitions, 16 records, retained on disk for 7 days). Written <strong>once</strong> by the Booking Producer.</span></div>
  <div class="lz-layer"><span class="lz-k">Group A · notify</span><span class="lz-v"><code>group.id="labflow-notify"</code> (2 consumers: <code>P0,P2</code> &amp; <code>P1,P3</code>) → committed at <code>4, 4, 4, 4</code> → <code>total lag = 0</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Group B · analytics</span><span class="lz-v"><code>group.id="labflow-analytics"</code> (1 slow consumer: <code>P0..P3</code>) → committed at <code>2, 2, 1, 1</code> → <code>total lag = 10</code> (isolated!).</span></div>
  <div class="lz-layer"><span class="lz-k">Group C · audit</span><span class="lz-v"><code>group.id="labflow-audit-replay"</code> (joined late with <code>earliest</code>) → replays all <code>16/16</code> retained records from the earliest offset still on disk (<code>0</code> in this 7-day window) independently.</span></div>
</div>

<p>Now ask the opposite question: <strong>what breaks if a developer copy-pastes consumer config from Notification into Analytics and forgets to change <code>group.id</code>?</strong> Run <strong>Demo 3</strong> (pure Node.js simulation) to see both clean multi-group isolation (Scenario A) and the silent partition-theft catastrophe (Scenario B):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-2-consumer-group/03-mo-phong-nhieu-nhom-doc-doc-lap.mjs</span>
<span class="tok-comment">// Run: node chay/kafka-3-2-consumer-group/03-mo-phong-nhieu-nhom-doc-doc-lap.mjs</span>

const NUM_PARTITIONS = 4;
const EVENTS_PER_PARTITION = 4; <span class="tok-comment">// 16 total records on topic labflow.bookings</span>

function createTopicLog() {
  const partitions = Array.from({ length: NUM_PARTITIONS }, () =&gt; []);
  let seq = 1;
  for (let round = 0; round &lt; EVENTS_PER_PARTITION; round++) {
    for (let p = 0; p &lt; NUM_PARTITIONS; p++) {
      partitions[p].push({
        offset: round,
        bookingId: &#96;BK-&#36;{String(seq++).padStart(3, '0')}&#96;,
        room: &#96;LAB-A&#36;{p + 1}&#96;,
      });
    }
  }
  return partitions;
}

class MiniBroker {
  constructor(partitions) {
    this.partitions = partitions;
    <span class="tok-comment">// __consumer_offsets: Map&lt;groupId, number[]&gt; storing the NEXT offset to read per partition</span>
    this.committedOffsets = new Map();
  }

  ensureGroup(groupId, autoOffsetReset = 'latest') {
    if (!this.committedOffsets.has(groupId)) {
      const start = this.partitions.map((p) =&gt; (autoOffsetReset === 'earliest' ? 0 : p.length));
      this.committedOffsets.set(groupId, start);
    }
  }

  pollGroup(groupId, members, maxPerMember) {
    const offsets = this.committedOffsets.get(groupId);
    const receivedByMember = Object.fromEntries(members.map((m) =&gt; [m, []]));
    <span class="tok-comment">// Split partitions round-robin among members sharing the same groupId</span>
    members.forEach((member, idx) =&gt; {
      const myPartitions = [];
      for (let p = 0; p &lt; this.partitions.length; p++) {
        if (p % members.length === idx) myPartitions.push(p);
      }
      let budget = maxPerMember;
      let progress = true;
      while (budget &gt; 0 &amp;&amp; progress) {
        progress = false;
        for (const p of myPartitions) {
          const cur = offsets[p];
          if (budget &gt; 0 &amp;&amp; cur &lt; this.partitions[p].length) {
            receivedByMember[member].push({ p, ...this.partitions[p][cur] });
            offsets[p] = cur + 1; <span class="tok-comment">// commit NEXT offset</span>
            budget--;
            progress = true;
          }
        }
      }
    });
    return receivedByMember;
  }

  describeGroup(groupId) {
    const offsets = this.committedOffsets.get(groupId);
    let totalLag = 0;
    const cols = offsets.map((cur, p) =&gt; {
      const leo = this.partitions[p].length;
      const lag = leo - cur;
      totalLag += lag;
      return &#96;P&#36;{p}:&#36;{cur}/&#36;{leo}(lag=&#36;{lag})&#96;;
    });
    return { cols: cols.join(' '), totalLag };
  }
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
const log = createTopicLog();
const totalEvents = NUM_PARTITIONS * EVENTS_PER_PARTITION;
console.log(&#96;Topic labflow.bookings có &#36;{NUM_PARTITIONS} partition, tổng &#36;{totalEvents} bản ghi (mỗi partition &#36;{EVENTS_PER_PARTITION} bản ghi).&#96;);

<span class="tok-comment">// SCENARIO A: 3 services with 3 SEPARATE group.id values (correct)</span>
console.log('&#92;n--- KỊCH BẢN A: Ba nhóm độc lập trên cùng một topic (đúng) ---');
const brokerA = new MiniBroker(log);
brokerA.ensureGroup('labflow-notify', 'earliest');
brokerA.ensureGroup('labflow-analytics', 'earliest');

<span class="tok-comment">// labflow-notify (2 fast consumers) reads all 16 records</span>
const notifyRes = brokerA.pollGroup('labflow-notify', ['notify-1', 'notify-2'], 10);
const notifyTotal = notifyRes['notify-1'].length + notifyRes['notify-2'].length;

<span class="tok-comment">// labflow-analytics (1 slow consumer) has only read 6 records so far</span>
const analyticsRes = brokerA.pollGroup('labflow-analytics', ['analytics-1'], 6);
const analyticsTotal = analyticsRes['analytics-1'].length;

<span class="tok-comment">// A brand-new service joins later with a new group.id + earliest to build an audit table</span>
brokerA.ensureGroup('labflow-audit-replay', 'earliest');
const auditRes = brokerA.pollGroup('labflow-audit-replay', ['audit-1'], 20);
const auditTotal = auditRes['audit-1'].length;

console.log(&#96;labflow-notify       | nhận=&#36;{notifyTotal}/&#36;{totalEvents} (notify-1=&#36;{notifyRes['notify-1'].length}, notify-2=&#36;{notifyRes['notify-2'].length}) | &#36;{brokerA.describeGroup('labflow-notify').cols} | tổng lag=&#36;{brokerA.describeGroup('labflow-notify').totalLag}&#96;);
console.log(&#96;labflow-analytics    | nhận=&#36;{analyticsTotal}/&#36;{totalEvents} (analytics-1=&#36;{analyticsRes['analytics-1'].length}) | &#36;{brokerA.describeGroup('labflow-analytics').cols} | tổng lag=&#36;{brokerA.describeGroup('labflow-analytics').totalLag}&#96;);
console.log(&#96;labflow-audit-replay | nhận=&#36;{auditTotal}/&#36;{totalEvents} (audit-1=&#36;{auditRes['audit-1'].length}) | &#36;{brokerA.describeGroup('labflow-audit-replay').cols} | tổng lag=&#36;{brokerA.describeGroup('labflow-audit-replay').totalLag}&#96;);

<span class="tok-comment">// SCENARIO B: Copy-pasted config forgot to change group.id -&gt; two services steal partitions from each other!</span>
console.log('&#92;n--- KỊCH BẢN B (HỎNG): Analytics dùng TRÙNG group.id="labflow-notify" ---');
const brokerB = new MiniBroker(log);
brokerB.ensureGroup('labflow-notify', 'earliest');
const stolen = brokerB.pollGroup('labflow-notify', ['notify-1', 'analytics-1'], 10);
const notifyGot = stolen['notify-1'].length;
const analyticsGot = stolen['analytics-1'].length;
console.log(&#96;notify-1    chỉ nhận=&#36;{notifyGot}/&#36;{totalEvents} (bỏ sót=&#36;{totalEvents - notifyGot} sự kiện gửi thông báo!)&#96;);
console.log(&#96;analytics-1 chỉ nhận=&#36;{analyticsGot}/&#36;{totalEvents} (bỏ sót=&#36;{totalEvents - analyticsGot} sự kiện báo cáo!)&#96;);
console.log(&#96;Trạng thái __consumer_offsets[labflow-notify]: &#36;{brokerB.describeGroup('labflow-notify').cols} | tổng lag=&#36;{brokerB.describeGroup('labflow-notify').totalLag}&#96;);</code></pre>
<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Topic labflow.bookings có 4 partition, tổng 16 bản ghi (mỗi partition 4 bản ghi).

--- KỊCH BẢN A: Ba nhóm độc lập trên cùng một topic (đúng) ---
labflow-notify       | nhận=16/16 (notify-1=8, notify-2=8) | P0:4/4(lag=0) P1:4/4(lag=0) P2:4/4(lag=0) P3:4/4(lag=0) | tổng lag=0
labflow-analytics    | nhận=6/16 (analytics-1=6) | P0:2/4(lag=2) P1:2/4(lag=2) P2:1/4(lag=3) P3:1/4(lag=3) | tổng lag=10
labflow-audit-replay | nhận=16/16 (audit-1=16) | P0:4/4(lag=0) P1:4/4(lag=0) P2:4/4(lag=0) P3:4/4(lag=0) | tổng lag=0

--- KỊCH BẢN B (HỎNG): Analytics dùng TRÙNG group.id="labflow-notify" ---
notify-1    chỉ nhận=8/16 (bỏ sót=8 sự kiện gửi thông báo!)
analytics-1 chỉ nhận=8/16 (bỏ sót=8 sự kiện báo cáo!)
Trạng thái __consumer_offsets[labflow-notify]: P0:4/4(lag=0) P1:4/4(lag=0) P2:4/4(lag=0) P3:4/4(lag=0) | tổng lag=0</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Copy-pasting consumer config across two microservices and forgetting to change <code>group.id</code>.</strong> Look at Scenario B's last line: <code>tổng lag=0</code>! Both services silently lost <strong>50%</strong> of their events (<code>8/16</code> dropped on each side), zero exceptions were thrown, and the Grafana consumer-lag dashboard stayed completely green! Because Kafka identifies logical applications strictly by <code>group.id</code>, two different services with the same <code>group.id</code> are treated as two workers of the <em>same</em> team splitting the work. <em>How to avoid:</em> derive <code>group.id</code> from a mandatory service-scoped naming convention (e.g., <code>&lt;domain&gt;.&lt;service&gt;.&lt;purpose&gt;</code>), never copy default config files without linting <code>group.id</code> uniqueness, and enforce per-service Group ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</p></div>

<h3>5. Real Consumer Group code (Java, Node.js KafkaJS) and CLI inspection</h3>
<p>Now let's translate the exact mechanics you just ran in Demos 1–3 into real production client code for both Java and Node.js, plus the CLI commands you will use during debugging and on-call. <em>(The code blocks and CLI commands below are not executed in this lesson — they require the local Kafka 4.4.0 Docker broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>; equivalent behavior ran in Demos 1–3 above.)</em></p>

<h4>Java (<code>kafka-clients</code>) — configuring <code>group.id</code>, <code>CooperativeStickyAssignor</code>, and a rebalance listener</h4>
<pre><code class="language-java"><span class="tok-comment">// LabFlowGroupWorker.java (requires org.apache.kafka:kafka-clients + local Kafka 4.4.0 broker)</span>
<span class="tok-comment">// Launch 2–5 terminals with different CLIENT_ID env vars to watch partitions split live!</span>
import org.apache.kafka.clients.consumer.*;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.errors.WakeupException;
import org.apache.kafka.common.serialization.StringDeserializer;
import java.time.Duration;
import java.util.*;

public class LabFlowGroupWorker {
  public static void main(String[] args) {
    String clientId = System.getenv().getOrDefault("CLIENT_ID", "notify-worker-1");
    Properties props = new Properties();
    props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
    props.put(ConsumerConfig.GROUP_ID_CONFIG, "labflow.notify.v1");
    props.put(ConsumerConfig.CLIENT_ID_CONFIG, clientId);
    props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
    props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
    props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
    <span class="tok-comment">// Classic protocol (new group): avoid RangeAssignor skew on multi-topic groups.</span>
    <span class="tok-comment">// For a live eager-only group, migrate in 2 rolling waves to avoid InconsistentGroupProtocolException (see Section 3).</span>
    props.put(ConsumerConfig.PARTITION_ASSIGNMENT_STRATEGY_CONFIG, CooperativeStickyAssignor.class.getName());
    <span class="tok-comment">// On Kafka 4.0+, you can alternatively opt into the server-side protocol (KIP-848):</span>
    <span class="tok-comment">// props.put(ConsumerConfig.GROUP_PROTOCOL_CONFIG, "consumer"); // omit partition.assignment.strategy</span>

    KafkaConsumer&lt;String, String&gt; consumer = new KafkaConsumer&lt;&gt;(props);
    Thread mainThread = Thread.currentThread();
    Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
      consumer.wakeup();
      try { mainThread.join(); } catch (InterruptedException ignored) {}
    }));

    try {
      consumer.subscribe(List.of("labflow.bookings"), new ConsumerRebalanceListener() {
        @Override
        public void onPartitionsRevoked(Collection&lt;TopicPartition&gt; partitions) {
          System.out.printf("[%s] Revoked: %s%n", clientId, partitions);
        }
        @Override
        public void onPartitionsAssigned(Collection&lt;TopicPartition&gt; partitions) {
          System.out.printf("[%s] Assigned: %s%n", clientId, partitions);
        }
      });

      while (true) {
        ConsumerRecords&lt;String, String&gt; records = consumer.poll(Duration.ofMillis(500));
        for (ConsumerRecord&lt;String, String&gt; r : records) {
          System.out.printf("[%s] P%d@%d key=%s val=%s%n",
              clientId, r.partition(), r.offset(), r.key(), r.value());
        }
      }
    } catch (WakeupException ignored) {
      <span class="tok-comment">// Expected on graceful shutdown</span>
    } finally {
      consumer.close(); <span class="tok-comment">// commits final offsets + sends LeaveGroup immediately</span>
    }
  }
}</code></pre>
<p><em>Spring Boot note:</em> in Spring for Apache Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>), you do not write that loop by hand — you annotate a method with <code>@KafkaListener(topics = "labflow.bookings", groupId = "labflow.notify.v1", concurrency = "4")</code>, and Spring spawns 4 separate consumer threads inside one JVM, each joining the group as its own member.</p>

<h4>Node.js (<code>KafkaJS</code>) — scaling across processes and logging partition assignments</h4>
<pre><code class="language-javascript"><span class="tok-comment">// labflow-group-worker.mjs (requires npm kafkajs + local Kafka 4.4.0 broker)</span>
<span class="tok-comment">// Run 2–5 copies with CLIENT_ID=node-1, node-2, ... and the SAME GROUP_ID to scale!</span>
import { Kafka, PartitionAssigners } from 'kafkajs';

const clientId = process.env.CLIENT_ID ?? 'notify-node-1';
const groupId = process.env.GROUP_ID ?? 'labflow.notify.v1';

const kafka = new Kafka({ clientId, brokers: ['localhost:9092'] });
const consumer = kafka.consumer({
  groupId,
  <span class="tok-comment">// KafkaJS ships with PartitionAssigners.roundRobin; for librdkafka cooperative-sticky in Node.js,</span>
  <span class="tok-comment">// check @confluentinc/kafka-javascript (and verify kafkajs maintenance status on GitHub/npm first)</span>
  partitionAssigners: [PartitionAssigners.roundRobin],
});

<span class="tok-comment">// Observe exactly which partitions this instance received after joining the group</span>
consumer.on(consumer.events.GROUP_JOIN, ({ payload }) =&gt; {
  console.log(&#96;[&#36;{clientId}] joined group=&#36;{groupId} memberId=&#36;{payload.memberId} assignment=&#96;, payload.memberAssignment);
});

async function start() {
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.bookings', fromBeginning: true });

  await consumer.run({
    <span class="tok-comment">// Default is 1 (partitions processed sequentially); raise it to process multiple owned partitions concurrently</span>
    <span class="tok-comment">// while still preserving per-partition ordering (capped by assigned partition count)</span>
    partitionsConsumedConcurrently: 4,
    eachMessage: async ({ topic, partition, message }) =&gt; {
      const key = message.key ? message.key.toString('utf8') : null;
      const raw = message.value ? message.value.toString('utf8') : null;
      console.log(&#96;[&#36;{clientId}] &#36;{topic}-P&#36;{partition}@&#36;{message.offset} key=&#36;{key} val=&#36;{raw}&#96;);
    },
  });
}

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, async () =&gt; {
    await consumer.disconnect();
    process.exit(0);
  });
}

start().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><em>Important Node.js architecture note:</em> in Node.js, scaling a KafkaJS consumer group usually means running <strong>multiple processes or containers</strong> (one consumer per process, or separate worker containers in Docker/Kubernetes) rather than creating 4 consumers in one event loop, so CPU work or GC pauses do not stall all partitions at once (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>). Inside a single process that owns multiple partitions, pay attention to <code>partitionsConsumedConcurrently</code> in <code>consumer.run(...)</code>: its default is <code>1</code> (one partition processed at a time); raising it lets async I/O handlers run across multiple owned partitions concurrently while still preserving strict order within each partition, with total parallelism still capped by the topic's partition count. Also note a key client limitation: <strong>KafkaJS only ships with <code>PartitionAssigners.roundRobin</code> (eager / stop-the-world)</strong> and has no built-in cooperative assignor, so the Java advice "avoid <code>RoundRobinAssignor</code> and switch to <code>CooperativeStickyAssignor</code>" does not apply directly to KafkaJS (if you need cooperative sticky in Node.js, evaluate <code>@confluentinc/kafka-javascript</code>).</p>

<h4>CLI inspection with <code>kafka-consumer-groups.sh</code></h4>
<pre><code class="language-bash"><span class="tok-comment"># 1. Create a 4-partition topic so you can test scaling 1 -&gt; 2 -&gt; 4 -&gt; 5 consumers</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.bookings --partitions 4 --replication-factor 1

<span class="tok-comment"># 2. List all active and inactive consumer groups on the cluster</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --list

<span class="tok-comment"># 3. Inspect per-partition offset, lag, and which CONSUMER-ID owns each partition</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --describe --group labflow.notify.v1

<span class="tok-comment"># 4. Inspect EVERY member (including IDLE members holding 0 partitions!)</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --describe --group labflow.notify.v1 --members --verbose</code></pre>
<p>When you run command #3 on your local Docker broker, check the columns <code>GROUP</code>, <code>TOPIC</code>, <code>PARTITION</code>, <code>CURRENT-OFFSET</code>, <code>LOG-END-OFFSET</code>, <code>LAG</code>, <code>CONSUMER-ID</code>, <code>HOST</code>, and <code>CLIENT-ID</code> — you will see every partition mapped to exactly one <code>CONSUMER-ID</code>. Now start a 5th consumer on that 4-partition topic and run command #4 (<code>--members --verbose</code>): look at the <code>#PARTITIONS</code> and <code>ASSIGNMENT</code> columns — the 5th consumer shows <code>0</code> and <code>-</code> (completely idle!). Run command #3 again if two different services accidentally share <code>group.id</code>: the <code>CLIENT-ID</code> and <code>HOST</code> columns immediately expose the intruder.</p>

<h3>6. "What if…", real-world incidents, cuongthai.com lessons, and the attacker's angle</h3>
<p>Test your mental model against 4 "what if…" questions you will face on projects and internships:</p>
<ol>
  <li><strong>What if a brand-new analytics service needs to backfill the last 5 days of <code>labflow.bookings</code> without touching production notifications?</strong> Give it a brand-new <code>group.id</code> (e.g., <code>labflow.analytics-backfill.v1</code>) with <code>auto.offset.reset=earliest</code>. Because retention defaults to 7 days (<code>log.retention.hours=168</code>), it reads all 5 days cleanly while <code>labflow.notify.v1</code> keeps running undisturbed.</li>
  <li><strong>What if 1 of your 4 notification containers crashes suddenly (OOM kill / <code>SIGKILL</code>)?</strong> No other consumer touches that dead container's partition until the Group Coordinator expires its session after <code>session.timeout.ms</code> (default <code>45000</code> ms) and triggers a rebalance, handing the orphaned partition to one of the 3 surviving containers. (By contrast, if a Java consumer stays alive without calling <code>poll()</code>, its background heartbeat keeps the session alive until <code>max.poll.interval.ms</code> = <code>300000</code> ms expires — see <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>.)</li>
  <li><strong>What if 4 partitions are no longer enough next semester — can you bump <code>labflow.bookings</code> from 4 to 12 partitions?</strong> Kafka lets you <em>increase</em> partition count (never decrease — <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>), <strong>but</strong> doing so carries <em>two</em> serious risks: (1) Remember <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>: changing <code>P</code> changes <code>murmur2(key) % P</code>, so new events for an existing key like <code>LAB-A1</code> land on a new partition while older events for <code>LAB-A1</code> are still being processed on the old partition — breaking per-key ordering across the transition (and any corrupted state applied out of order does <em>not</em> heal itself afterward); (2) <strong>Risk of silent message loss</strong>: with the default <code>auto.offset.reset=latest</code>, any record produced into the newly added partitions <em>before</em> the consumer group refreshes metadata and gets assigned them will be skipped! <em>How to prevent message loss:</em> use <code>auto.offset.reset=earliest</code> on the group, or ensure consumers detect and receive the new partitions before producers start writing to them.</li>
  <li><strong>What if you have 6 partitions and 4 consumers — do all 4 consumers finish at the same time?</strong> No! Two consumers hold 2 partitions each while the other two hold 1 partition each. The 2-partition consumers carry double the load and set the pace (try <code>PARTITIONS=6</code> in Demo 1 during Practice to see <code>4 consumers = 8 ticks</code> vs. <code>6 consumers = 4 ticks</code>).</li>
</ol>

<p><strong>Real-world incident from an official engineering postmortem:</strong></p>
<ul>
  <li><strong>Cloudflare (24/01/2023)</strong> — in <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare documented a painful consequence of Kafka's "one consumer per partition" rule on Kubernetes. When a single consumer pod gets wedged internally while keeping its broker socket open, a naive liveness probe still reports it "healthy". Because Kafka enforces exclusive partition ownership within a group, <strong>no other healthy pod in that group is allowed to read the wedged pod's partitions</strong> — so lag on those specific partitions climbs indefinitely even though the rest of the group looks healthy. Cloudflare switched to tracking whether committed offsets/lag actually make progress so Kubernetes restarts stuck pods and lets the group reassign their partitions.</li>
</ul>

<div class="note-ct"><strong>Real connection to cuongthai.com (03/07/2026, 06/07/2026 &amp; 19–20/08/2026):</strong> On <code>cuongthai.com</code>, two deploy workflows triggered on push raced against each other (causing 500 errors on the feed and <code>Exited (137)</code> + orphan containers), and on 19–20/08/2026 concurrent desktop release sessions bumped versions 11 times in 4.5 hours and built the same version twice because nothing enforced single-owner exclusivity. Kafka's partition-ownership model prevents normal-path races by <strong>assigning each partition to at most ONE consumer in a group at a time</strong> — but remember that exclusivity is only at the <em>assignment</em> layer: if a consumer gets evicted from the group (stalled, long GC pause, or exceeding <code>max.poll.interval.ms</code>), it may still finish processing its old in-flight batch while the new owner re-reads from the last committed offset, causing duplicate and concurrent processing. That is why production consumers still must be <strong>idempotent</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>). Also note how timeout-based eviction differs from CT Work's 60-second lease scanner: if a consumer process crashes or loses heartbeats, the broker expires its session after <code>session.timeout.ms</code> (default <code>45</code> seconds). Because the Java client sends heartbeats on a <strong>background thread</strong>, a consumer that is still alive but stuck in processing will <em>not</em> trip <code>session.timeout.ms</code> — instead, it is evicted only when it goes longer than <code>max.poll.interval.ms</code> (default <code>300000</code> ms = 5 minutes) without calling <code>poll()</code> (covered in detail in <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>; note that <strong>KafkaJS does not have <code>max.poll.interval.ms</code></strong>).</div>

<div class="callout danger"><p><strong>The attacker's angle (hypothetical scenarios — not attributed to any named company):</strong> How can an attacker or misconfigured internal workload abuse Kafka Consumer Groups when cluster security is missing?</p>
<ul>
  <li><strong>Rogue Group Hijacking (Partition Theft):</strong> Without Kafka ACLs restricting <code>READ</code> on the <code>Group</code> resource, a rogue process joining with the production <code>group.id</code> (<code>labflow.notify.v1</code>) triggers a rebalance, steals a fraction of partitions, drops or exfiltrates those events, and commits offsets — leaving production dashboards at <code>LAG = 0</code> while real customers silently miss notifications or invoices!</li>
  <li><strong>Silent Data Exfiltration via Shadow Group:</strong> Because any new <code>group.id</code> can read from the earliest offset still retained on disk (by default about 7 days, purged by segment) completely independently without slowing down existing consumers or leaving a trace in production lag alerts, an attacker with network access to an unprotected broker can spin up a fresh <code>group.id</code> with <code>auto.offset.reset=earliest</code> and silently copy all PII and order history remaining in the retention window.</li>
  <li><strong>Defense:</strong> Enable TLS encryption, SASL authentication, and least-privilege <strong>Kafka ACLs</strong> scoping every service account to its exact allowed <code>Topic</code> and <code>Group</code> prefixes (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), isolate broker subnets, and alert whenever an unknown <code>group.id</code> appears or member count changes unexpectedly.</li>
</ul></div>

<h3>How companies do this in production</h3>
<p>In production environments, many backend teams (across banking, telecom, and e-commerce systems) govern consumer groups with 5 operational disciplines:</p>
<ul>
  <li><strong>Service-owned <code>group.id</code> naming conventions:</strong> Standardize names like <code>&lt;domain&gt;.&lt;service&gt;.&lt;purpose&gt;.v1</code> in code templates and CI checks so two microservices can never accidentally collide on the same <code>group.id</code>.</li>
  <li><strong>Tying autoscaling caps to partition counts:</strong> Set Kubernetes HPA so that <code>maxReplicas × consumers per pod &lt;= topic partition count</code> (accounting for Spring <code>concurrency</code>, or deliberately adding 1–2 standby pods if desired) and manage topic partition counts via Terraform/GitOps (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>) instead of clicking in a UI, often choosing partition counts with clean divisors (e.g., 6, 12, 24) so scaling from 2 → 3 → 4 → 6 pods stays evenly balanced.</li>
  <li><strong>Standardizing the assignor in shared libraries (with safe rolling upgrades):</strong> Avoid <code>RangeAssignor</code> for multi-topic Java/Spring groups; standardize on <code>CooperativeStickyAssignor</code> (classic protocol) or evaluate Kafka 4.x's <code>group.protocol=consumer</code>. When migrating a live eager-only group, do a <strong>two-wave rolling deploy</strong> (Wave 1: list both <code>CooperativeStickyAssignor</code> and the old assignor; Wave 2: remove the old assignor) — or a single wave removing <code>RangeAssignor</code> if already using Java's default <code>[RangeAssignor, CooperativeStickyAssignor]</code> — to avoid <code>InconsistentGroupProtocolException</code>.</li>
  <li><strong>Monitoring per-partition lag and unassigned members:</strong> Alert on <em>max single-partition lag</em> (not just group sum) to catch hot partitions or a single wedged consumer early, plus alert when member count exceeds partition count (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
  <li><strong>Group-scoped ACLs &amp; multi-consumer Testcontainers CI:</strong> Restrict every service principal to its own <code>group.id</code> prefix (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), and write Testcontainers integration tests (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) that verify two groups receive independent copies while two consumers in the same group split partitions without duplicating records.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] A topic has 6 partitions and one consumer group has 8 consumer instances. How are the partitions assigned, and what do the remaining 2 consumers do?</strong><br>
  <em>Sample answer:</em> Each partition is assigned to at most one consumer in the group, so 6 consumers receive 1 partition each and the remaining 2 consumers receive 0 partitions — they sit completely idle as hot standbys until one of the 6 active consumers leaves or crashes.<br>
  <em>Follow-up "why":</em> "What if we deploy a <em>second</em> consumer group with 4 consumers reading the exact same 6-partition topic?" → The second group is completely independent with its own offsets in <code>__consumer_offsets</code>; its 4 consumers split all 6 partitions among themselves (two hold 2 partitions, two hold 1) without taking anything away from the first group.<br>
  <em>Common mistake:</em> Saying "Kafka splits each partition in half so all 8 consumers stay busy."</li>

  <li><strong>[Junior] Why does Kafka enforce at most one consumer per partition within a group, instead of letting 10 consumers pull individual messages from one partition like BullMQ or Redis Streams?</strong><br>
  <em>Sample answer:</em> First, exclusive partition ownership guarantees strict processing order for all events sharing the same key inside that partition; concurrent workers on one partition would complete messages out of order. Second, it keeps broker-side offset tracking O(1) — just one committed offset per <code>(group, topic, partition)</code> instead of per-message pending lists.<br>
  <em>Follow-up "why":</em> "If 6 consumers on 6 partitions still cannot keep up with traffic, what are your real options?" → (1) Optimize/batch slow downstream I/O inside the consumer; (2) Increase the topic's partition count (understanding the key-routing ordering impact during migration); or (3) Only if per-key ordering is not required, offload heavy I/O carefully (with careful offset tracking, Lesson 3.3).<br>
  <em>Common mistake:</em> Answering "just increase Kubernetes replicas to 20."</li>

  <li><strong>[1–2 years] One service subscribes to 4 topics (4 partitions each) with 3 consumer pods using <code>RangeAssignor</code>, and one pod runs at nearly 2× the CPU of the other two. Why, and how do you fix it safely without downtime?</strong><br>
  <em>Sample answer:</em> <code>RangeAssignor</code> divides each topic independently: for 4 partitions across 3 consumers, the member sorted first by <code>member.id</code> (or <code>group.instance.id</code>) gets 2 partitions while the other two get 1 each. Stacked across 4 topics, that first member owns <code>2 × 4 = 8</code> partitions while the other two own only <code>4</code> each — literally 2× the load. To fix it safely on a live group without triggering <code>InconsistentGroupProtocolException</code> (no common assignor during a rolling deploy), migrate to <code>CooperativeStickyAssignor</code> in <strong>two rolling waves</strong>: Wave 1 lists both <code>CooperativeStickyAssignor</code> and the old eager assignor; Wave 2 removes the old assignor (if already on Java's default <code>[RangeAssignor, CooperativeStickyAssignor]</code>, a single wave removing <code>RangeAssignor</code> is enough) — or adopt Kafka 4.x <code>group.protocol=consumer</code>.<br>
  <em>Follow-up "why":</em> "Why prefer <code>CooperativeStickyAssignor</code> over <code>RoundRobinAssignor</code> if both balance partition counts?" → When one pod restarts, <code>RoundRobinAssignor</code> reshuffles most partitions across healthy pods and uses stop-the-world revocation, whereas <code>CooperativeStickyAssignor</code> moves only the minimum partitions needed and lets unaffected partitions keep running.<br>
  <em>Common mistake:</em> Blaming key skew before checking partition assignment counts via <code>kafka-consumer-groups.sh --describe --members --verbose</code>.</li>

  <li><strong>[3+ years] Two separate microservices were accidentally deployed with the same <code>group.id</code> on <code>labflow.bookings</code>. What exact production symptoms appear, how do you diagnose it in 2 minutes, and how do you prevent it system-wide?</strong><br>
  <em>Sample answer:</em> Both services silently miss a large fraction of events because Kafka splits the topic's partitions between them as one team — yet total consumer lag stays <code>0</code> and no errors are thrown! Diagnose in 2 minutes with <code>kafka-consumer-groups.sh --describe --group &lt;id&gt;</code> and inspect the <code>CLIENT-ID</code> and <code>HOST</code> columns to spot two different services inside one group. Prevent system-wide with strict <code>group.id</code> naming conventions and per-service Kafka <code>Group</code> ACLs so service B is denied permission to join service A's group.<br>
  <em>Follow-up "why":</em> "How does Kafka 4.0's new consumer group protocol (<code>group.protocol=consumer</code>, KIP-848) change how partition assignment happens?" → Instead of electing a client-side Group Leader to compute assignments behind a global <code>JoinGroup</code>/<code>SyncGroup</code> barrier, the Group Coordinator broker computes assignments server-side and rolls them out incrementally per member.<br>
  <em>Common mistake:</em> Assuming consumer lag graphs will alert you when two services share a <code>group.id</code> — lag looks completely healthy because every partition IS being consumed and committed!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Hit and lift the parallelism ceiling (Demo 1):</strong> Run <code>node chay/kafka-3-2-consumer-group/01-mo-phong-scale-va-consumer-thua.mjs</code> (default <code>PARTITIONS=4</code>), then run <code>PARTITIONS=6 node chay/kafka-3-2-consumer-group/01-mo-phong-scale-va-consumer-thua.mjs</code>. Compare Part 1 at <code>consumers=6</code> (ticks drop from <code>6</code> to <code>4</code>, idle consumers drop from <code>2</code> to <code>0</code>, throughput jumps to <code>30.00/tick</code>) — and explain why Part 1 at <code>consumers=4</code> on 6 partitions actually gets <em>slower</em> (<code>8 ticks</code>, <code>15.00/tick</code>) than on 4 partitions, and why Part 2 (Hot Partition) stays stuck at <code>15 ticks</code> even with <code>PARTITIONS=6</code>!</li>
    <li><strong>Compare Assignor skew &amp; churn (Demo 2):</strong> Run <code>node chay/kafka-3-2-consumer-group/02-mo-phong-bo-phan-chia-assignor.mjs</code> (default <code>PARTITIONS_PER_TOPIC=4</code>), then run <code>PARTITIONS_PER_TOPIC=5 node chay/kafka-3-2-consumer-group/02-mo-phong-bo-phan-chia-assignor.mjs</code>. Verify that in Part A, <code>RangeAssignor</code> yields <code>c1=6, c2=6, c3=3</code> (<code>độ lệch max-min=3</code>), and in Part B (after <code>c3</code> leaves), <code>RangeAssignor</code> is STILL unbalanced (<code>c1=9, c2=6</code>) while <code>StickyAssignor</code> balances cleanly (<code>c1=8, c2=7</code>) and moves only <code>5</code> partitions versus <code>9</code> for <code>RoundRobinAssignor</code>.</li>
    <li><strong>Reproduce the silent shared-<code>group.id</code> bug (Demo 3):</strong> Run <code>node chay/kafka-3-2-consumer-group/03-mo-phong-nhieu-nhom-doc-doc-lap.mjs</code>. Inspect Scenario A vs. Scenario B and notice why <code>tổng lag=0</code> in Scenario B even though both <code>notify-1</code> and <code>analytics-1</code> lost <code>8/16</code> events.</li>
    <li><strong>(Optional on your local Docker Kafka 4.4.0 from Lesson 0.2):</strong> Create <code>labflow.bookings</code> with 4 partitions using the <code>kafka-topics.sh</code> command in Section 5, open 5 terminals running <code>docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic labflow.bookings --group labflow.notify.v1</code> (or your Node.js/Java worker), then run <code>docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group labflow.notify.v1 --members --verbose</code> in a 6th terminal and observe one consumer sitting with <code>0</code> partitions (<code>-</code>). Stop one active consumer with <code>Ctrl+C</code> and re-run <code>--members --verbose</code> to watch the idle standby take over its partition!</li>
  </ol>
  <p><strong>Done when:</strong> All three simulation scripts run cleanly on your machine; Demo 1 with <code>PARTITIONS=6</code> prints <code>consumers=6 | hoạt động=6 | ngồi chơi=0 | số tick xong=4 | thông lượng=30.00/tick</code> in Part 1 and <code>số tick xong=15 | thông lượng=8.00/tick</code> in Part 2; Demo 2 with <code>PARTITIONS_PER_TOPIC=5</code> prints <code>StickyAssignor | c1=8, c2=7 | giữ nguyên=10 | phải chuyển chủ=5</code> in Part B; and Demo 3 prints <code>bỏ sót=8</code> for both services alongside <code>tổng lag=0</code> in Scenario B.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Consumer Group</span><span class="v">A logical team of consumer instances sharing the same <code>group.id</code> that split a topic's partitions to process records in parallel.</span></div>
  <div class="kv"><span class="k">Exclusive Partition Ownership</span><span class="v">Kafka's rule that each partition is assigned to at most ONE consumer inside a given consumer group at any time, preserving per-partition order.</span></div>
  <div class="kv"><span class="k">Idle Consumer (Standby)</span><span class="v">Any consumer instance beyond a topic's partition count (<code>C &gt; P</code>) in the same group; it receives zero partitions until another member leaves.</span></div>
  <div class="kv"><span class="k">Group Coordinator</span><span class="v">The broker responsible for managing membership, heartbeats, offset commits, and rebalances for a specific <code>group.id</code>.</span></div>
  <div class="kv"><span class="k">PartitionAssignor</span><span class="v">The strategy that maps topic-partitions to group members (classic: <code>Range</code>, <code>RoundRobin</code>, <code>Sticky</code>, <code>CooperativeSticky</code>; Kafka 4.0+ server-side: <code>group.protocol=consumer</code>).</span></div>
  <div class="kv"><span class="k">RangeAssignor vs. StickyAssignor</span><span class="v"><code>Range</code> slices each topic separately (skewing multi-topic groups onto member #1); <code>Sticky</code> balances totals while minimizing partition moves on rebalance.</span></div>
  <div class="kv"><span class="k">__consumer_offsets</span><span class="v">Kafka's internal compacted topic storing each group's independent committed offset per <code>(group.id, topic, partition)</code>.</span></div>
  <div class="kv"><span class="k">Independent Fan-Out</span><span class="v">Multiple consumer groups with different <code>group.id</code>s reading the exact same topic at their own pace without deleting or blocking one another.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Inside a single Consumer Group, <strong>each partition is assigned to at most ONE active consumer</strong> — preserving per-key ordering and keeping broker offset tracking O(1), unlike per-message queues or Redis Streams PEL (though consumers still need to be <strong>idempotent</strong> in case an evicted consumer finishes an old batch while the new owner re-reads).</li>
  <li>Adding consumers scales throughput linearly only up to <strong><code>consumers = partitions</code></strong> (cap HPA at <code>maxReplicas × consumers per pod &lt;= partitions</code>); beyond that ceiling, extra consumers sit <code>IDLE</code>, and a hot partition still bottlenecks the entire group regardless of replica count.</li>
  <li>Partition assignment in the classic protocol (still Java's default <code>group.protocol=classic</code>) is coordinated by the <strong>Group Coordinator</strong> and computed by the Group Leader using a <code>PartitionAssignor</code> (while Kafka 4.0+ adds the GA server-side protocol <code>group.protocol=consumer</code>, KIP-848).</li>
  <li>In Java, the default <code>[RangeAssignor, CooperativeStickyAssignor]</code> actually runs <code>RangeAssignor</code> first — avoid it for multi-topic groups and migrate safely to <code>CooperativeStickyAssignor</code> (2 rolling waves from eager-only, or 1 wave removing <code>RangeAssignor</code> from the default list; note KafkaJS only ships eager <code>roundRobin</code>).</li>
  <li>Multiple independent Consumer Groups (different <code>group.id</code>s) read the same topic at completely different speeds and offsets without interfering; accidentally sharing a <code>group.id</code> between two different services silently splits events in half while lag still reports <code>0</code>!</li>
  <li>Next up: move to <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a> to control <strong>offset commits</strong> (auto vs. manual, lost vs. duplicate records on crash), and <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a> to master <strong>rebalancing</strong> and stop rebalance storms.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Consumer Groups &amp; Configs</span><span class="lc-sub">Authoritative reference for <code>group.id</code>, <code>partition.assignment.strategy</code>, <code>group.protocol</code>, and consumer group internals in Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, automatic restarts for unhealthy Kafka consumers (2023)</span><span class="lc-sub">Real production story of how one wedged consumer stalls its exclusively owned partitions on Kubernetes and how offset-progress health checks fix it.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka Documentation — Core Concepts &amp; Consumer Groups</span><span class="lc-sub">Clear visual walkthrough of consumer group scaling, multi-group fan-out, and offset tracking.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation — Consumer Groups &amp; Partition Assigners</span><span class="lc-sub">Official API guide for <code>groupId</code>, <code>partitionAssigners</code>, and <code>GROUP_JOIN</code> instrumentation in Node.js.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Official reference for <code>@KafkaListener</code>, <code>concurrency</code>, and Spring Boot consumer group configuration.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2 · Consumer và consumer group</span>
<h2>Consumer Group mở rộng sức đọc bằng cách chia partition — không chia lẻ từng bản ghi — tối đa một consumer mỗi partition</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1</a>, bạn đã viết được một Consumer đầu tiên kéo sự kiện đặt phòng LabFlow từ topic <code>labflow.bookings</code>. Giờ hãy tưởng tượng giờ cao điểm đăng ký phòng lab ở trường: sự kiện đổ vào 4 partition dồn dập khiến một tiến trình Node.js gửi thông báo chạy không kịp, và cùng lúc đó hai dịch vụ khác của LabFlow (thống kê dùng phòng và kiểm toán) cũng cần đọc trọn vẹn mọi sự kiện đặt phòng mà không giẫm chân lên nhau. Trong bài này, bạn sẽ nắm trọn mô hình <strong>Consumer Group (nhóm tiêu thụ)</strong> của Kafka: vì sao mỗi partition chỉ giao cho tối đa MỘT consumer trong nhóm, thêm consumer giúp tăng sức đọc tới đâu thì đụng trần (và consumer thừa ngồi chơi ra sao), bốn bộ phân chia partition (<code>RangeAssignor</code>, <code>RoundRobinAssignor</code>, <code>StickyAssignor</code>, <code>CooperativeStickyAssignor</code>) hoạt động thế nào, và cách nhiều nhóm đọc cùng một topic hoàn toàn độc lập.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis — Bài 8.3 (Nhóm tiêu thụ)</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-3-3-hang-doi">System Design — Bài 3.3 (Hàng đợi, nhật ký và pub/sub)</a>: tư duy chung "chia việc bên trong một nhóm, toả ra giữa các nhóm khác nhau" và cách Redis Streams chia lẻ từng mục vào danh sách chờ PEL (Pending Entries List). Bài này KHÔNG giảng lại phần nền đó — chúng ta đi sâu vào điều làm <strong>Apache Kafka</strong> khác hẳn về cấu trúc: sở hữu độc quyền theo <strong>partition</strong>, trần mở rộng <code>số consumer &lt;= số partition</code>, cơ chế Group Coordinator (bộ điều phối nhóm) cùng các bộ phân chia (Partition Assignor), và theo dõi offset độc lập trong <code>__consumer_offsets</code>.</p></div>

<h3>1. Quy tắc sắt: mỗi partition tối đa MỘT consumer trong cùng một nhóm</h3>
<p>Hãy quay lại liên tưởng đời thường từ <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a>. Một topic Kafka là cuốn sổ giao ca được tách thành nhiều quyển riêng (<strong>partition</strong>) để nhiều người ghi và đọc song song. Một <strong>Consumer Group (nhóm tiêu thụ)</strong> là một tổ nhân viên mang cùng mã nhóm <code>group.id</code>, chia nhau các quyển sổ đó để làm hết việc nhanh hơn.</p>
<p>Đây là quy tắc mở rộng quan trọng nhất của Kafka: <strong>bên trong một Consumer Group, broker chỉ giao mỗi partition cho tối đa MỘT consumer đang hoạt động tại một thời điểm.</strong> Một consumer có thể ôm 1, 2 hay cả 4 quyển sổ một mình — nhưng Kafka không giao cùng một partition cho hai consumer trong <em>cùng một nhóm</em> tại cùng một lúc. (Lưu ý quyền độc quyền này chỉ nằm ở khâu <em>giao partition</em>: nếu một consumer bị đá khỏi nhóm vì treo, dừng GC dài hay quá <code>max.poll.interval.ms</code>, nó vẫn có thể xử lý nốt lô cũ trong khi chủ mới đọc lại từ offset đã commit — nên consumer vẫn phải thiết kế <strong>idempotent (luỹ đẳng)</strong>, xem kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>.)</p>
<p>Vì sao Kafka đặt ra quy tắc cứng nhắc này, khác hẳn BullMQ (<a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Queues &amp; Background Jobs — Bài 0.1</a>) hay Redis Streams (<a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis — Bài 8.3</a>) nơi 20 worker có thể tự do tranh nhau từng mục lẻ trên một hàng đợi/stream? Có hai lý do kiến trúc đầy chủ đích:</p>
<ul>
  <li><strong>Giữ nguyên thứ tự trong từng partition:</strong> Ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>, bạn đã chọn <code>key = LAB-A1</code> để chuỗi sự kiện <code>CREATED → CONFIRMED → CANCELLED</code> của phòng <code>LAB-A1</code> rơi vào đúng một partition theo đúng thứ tự. Nếu hai consumer cùng nhóm được kéo lẻ bản ghi từ chính partition đó song song, consumer B có thể xử lý xong <code>CANCELLED</code> trước khi consumer A xử lý xong <code>CREATED</code> — phá nát cam kết thứ tự mà bạn dày công thiết kế!</li>
  <li><strong>Giữ sổ sách phía broker ở độ phức tạp O(1) thay vì theo từng bản ghi:</strong> Vì chỉ có đúng một consumer đọc partition <code>P0</code> đại diện cho nhóm <code>labflow-notify</code>, Kafka không cần theo dõi hàng triệu mã tin "đang bay" (in-flight) trong RAM như danh sách PEL của Redis hay danh sách chưa ack của RabbitMQ. Broker chỉ cần lưu đúng <strong>một con số nguyên duy nhất</strong> cho mỗi bộ ba <code>(group.id, topic, partition)</code> trong topic nội bộ <code>__consumer_offsets</code>: <em>offset kế tiếp</em> sẽ đọc.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">1 Consumer trên 4 Partition (<code>C &lt; P</code>)</div><div class="lz-nsub"><code>c1</code> ôm trọn <code>P0, P1, P2, P3</code>. Phủ đủ mọi partition, không thừa người, nhưng tốc độ bị chặn bởi sức của một tiến trình duy nhất.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">2 Consumer trên 4 Partition (<code>C &lt; P</code>)</div><div class="lz-nsub"><code>c1</code> đọc <code>P0, P2</code> và <code>c2</code> đọc <code>P1, P3</code>. Sức đọc tăng gần gấp đôi nếu key được phân bố đều.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">4 Consumer trên 4 Partition (<code>C = P</code>)</div><div class="lz-nsub"><code>c1→P0</code>, <code>c2→P1</code>, <code>c3→P2</code>, <code>c4→P3</code>. Đạt độ song song tối đa cho topic này — mỗi consumer chuyên trách đúng 1 partition.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">6 Consumer trên 4 Partition (<code>C &gt; P</code>)</div><div class="lz-nsub"><code>c1..c4</code> giữ <code>P0..P3</code>; <strong><code>c5</code> và <code>c6</code> ngồi chơi hoàn toàn (<code>IDLE</code>)</strong> với 0 partition (chỉ đóng vai trò dự phòng nóng nếu có thành viên khác sập).</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Kafka Consumer Group</th>
      <th>Redis Streams Consumer Group</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Đơn vị chia việc</td>
      <td><strong>Partition</strong> (mức thô, sở hữu độc quyền)</td>
      <td><strong>Từng mục lẻ (entry)</strong> (mức mịn, kéo từng lượt)</td>
    </tr>
    <tr>
      <td>Số consumer hoạt động tối đa</td>
      <td>Chặn cứng ở <strong>số partition</strong> (<code>C &lt;= P</code>)</td>
      <td>Không giới hạn số worker trên một stream</td>
    </tr>
    <tr>
      <td>Đảm bảo thứ tự xử lý</td>
      <td>Giữ chặt trong từng partition (theo key)</td>
      <td>Không giữ thứ tự chặt khi nhiều worker cùng kéo</td>
    </tr>
    <tr>
      <td>Trạng thái broker lưu cho mỗi nhóm</td>
      <td>1 committed offset cho mỗi <code>(group, topic, partition)</code> trong <code>__consumer_offsets</code></td>
      <td>Danh sách PEL (Pending Entries List) lưu từng mã mục chưa <code>XACK</code></td>
    </tr>
    <tr>
      <td>Khi một worker chết</td>
      <td>Group Coordinator phát hiện hết hạn và chạy <strong>rebalance (chia lại)</strong> partition</td>
      <td>Mục kẹt nằm trong PEL cho tới khi worker khác đòi lại bằng <code>XCLAIM</code> / <code>XAUTOCLAIM</code></td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cấu hình Kubernetes HPA mở rộng lên 12 pod cho một topic chỉ có 4 partition rồi tự hỏi vì sao consumer lag không hề giảm.</strong> Rất nhiều lập trình viên mới gắn Horizontal Pod Autoscaler (bộ tự động tăng/giảm số pod — sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">Kubernetes — Bài 6.3</a>) tự động nâng deployment consumer từ 4 lên 12 pod khi thấy lag Kafka tăng cao. Vì Kafka chỉ có thể giao 4 partition cho tối đa 4 consumer trong cùng một nhóm, 8 pod từ số 5 đến số 12 nhận đúng <em>0 partition</em> — chúng đốt RAM, giữ kết nối TCP và gửi heartbeat rỗng trong khi lag vẫn tăng đều. <em>Cách tránh:</em> luôn đặt trần HPA sao cho <code>maxReplicas × số consumer mỗi pod &lt;= số partition</code> (ví dụ với <code>@KafkaListener(concurrency = "4")</code> của Spring Boot, chỉ 4 pod đã tạo ra 16 consumer — chỉ làm tròn lên có chủ ý nếu bạn muốn giữ thêm pod dự phòng nóng), tính trước dư địa số partition khi thiết kế topic (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>), và kiểm tra xem nghẽn I/O bên dưới hay hot partition mới là thủ phạm thật trước khi bấm tăng pod.</p></div>

<h3>2. Mở rộng ngang (scale) bằng cách thêm consumer — và nhìn tận mắt trần song song</h3>
<p>Trước khi chạy mã, hãy tập một phép tính ước lượng nhanh (back-of-the-envelope) để đi làm hay phỏng vấn bạn nói ra được con số có cơ sở. <em>Giả định (bạn tự thay số của dự án mình để tính lại):</em> topic <code>labflow.bookings</code> có <code>P = 4</code> partition, giờ cao điểm có <code>400 sự kiện/giây</code> chia đều (<code>100/giây</code> mỗi partition), và mỗi tiến trình consumer Node.js xử lý được <code>120 sự kiện/giây</code>.</p>
<ul>
  <li><strong>1 consumer:</strong> sức đọc = <code>120/giây</code> &lt; <code>400/giây</code> → consumer lag phình thêm <code>+280 sự kiện/giây</code> mỗi giây trôi qua.</li>
  <li><strong>2 consumer:</strong> sức đọc = <code>240/giây</code> &lt; <code>400/giây</code> → vẫn tụt lại <code>+160 sự kiện/giây</code>.</li>
  <li><strong>4 consumer:</strong> sức đọc = <code>480/giây</code> &gt; <code>400/giây</code> → bắt kịp tải, lag tụt dần về 0!</li>
  <li><strong>6 consumer:</strong> số consumer hoạt động vẫn là <code>4</code> (2 ngồi chơi) → sức đọc đứng im ở <code>480/giây</code>.</li>
  <li><strong>Giờ thử thêm bẫy hot partition (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>):</strong> giả sử 60% sự kiện (<code>240/giây</code>) dùng chung một key và đổ dồn vào <code>P0</code>. Dù bạn chạy đủ 4 hay 6 consumer, một mình consumer giữ <code>P0</code> chỉ xử lý nổi <code>120/giây</code> — thế là <code>P0</code> phình lag <code>+120/giây</code> trong khi 3 consumer còn lại nhàn rỗi!</li>
</ul>

<p>Hãy chạy <strong>Demo 1</strong> (mô phỏng thuần Node.js, không cần cài gói ngoài) để thấy tận mắt cả hai hiện tượng: tăng tốc tuyến tính tới trần <code>C = P</code> và sập tốc độ khi gặp hot partition:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-2-consumer-group/01-mo-phong-scale-va-consumer-thua.mjs</span>
<span class="tok-comment">// Chạy: node chay/kafka-3-2-consumer-group/01-mo-phong-scale-va-consumer-thua.mjs</span>
<span class="tok-comment">// Thử đổi số partition: PARTITIONS=6 node chay/kafka-3-2-consumer-group/01-mo-phong-scale-va-consumer-thua.mjs</span>

const NUM_PARTITIONS = Math.max(1, Number(process.env.PARTITIONS ?? 4));
const TOTAL_EVENTS = 120;
const CAPACITY_PER_TICK = 5; <span class="tok-comment">// mỗi consumer xử lý tối đa 5 bản ghi mỗi nhịp (tick)</span>

function makePartitionCounts(numPartitions, skewed) {
  const counts = new Array(numPartitions).fill(0);
  if (!skewed || numPartitions === 1) {
    for (let i = 0; i &lt; TOTAL_EVENTS; i++) counts[i % numPartitions]++;
    return counts;
  }
  <span class="tok-comment">// Key lệch (hot partition): dồn 60% bản ghi vào P0, phần còn lại chia đều</span>
  const hot = Math.floor(TOTAL_EVENTS * 0.6);
  counts[0] = hot;
  for (let i = 0; i &lt; TOTAL_EVENTS - hot; i++) {
    counts[1 + (i % (numPartitions - 1))]++;
  }
  return counts;
}

<span class="tok-comment">// Chia partition kiểu Round-Robin: mỗi partition chỉ giao cho tối đa MỘT consumer</span>
function assignPartitions(numPartitions, numConsumers) {
  const owners = Array.from({ length: numConsumers }, (_, i) =&gt; ({
    id: &#96;c&#36;{i + 1}&#96;,
    partitions: [],
  }));
  for (let p = 0; p &lt; numPartitions; p++) {
    owners[p % numConsumers].partitions.push(p);
  }
  return owners;
}

function simulateScale(numPartitions, numConsumers, initialCounts) {
  const remaining = [...initialCounts];
  const members = assignPartitions(numPartitions, numConsumers);
  const processedBy = Object.fromEntries(members.map((m) =&gt; [m.id, 0]));

  let ticks = 0;
  while (remaining.some((n) =&gt; n &gt; 0)) {
    ticks++;
    for (const m of members) {
      let budget = CAPACITY_PER_TICK;
      <span class="tok-comment">// Consumer đọc vòng quanh các partition nó sở hữu trong giới hạn sức xử lý mỗi tick</span>
      let progress = true;
      while (budget &gt; 0 &amp;&amp; progress) {
        progress = false;
        for (const p of m.partitions) {
          if (budget &gt; 0 &amp;&amp; remaining[p] &gt; 0) {
            remaining[p]--;
            processedBy[m.id]++;
            budget--;
            progress = true;
          }
        }
      }
    }
  }

  const active = members.filter((m) =&gt; m.partitions.length &gt; 0).length;
  const idle = numConsumers - active;
  const throughput = (TOTAL_EVENTS / ticks).toFixed(2);
  const detail = members
    .map((m) =&gt; &#96;&#36;{m.id}:&#36;{m.partitions.length ? m.partitions.map((p) =&gt; &#96;P&#36;{p}&#96;).join(',') : 'IDLE'}(&#36;{processedBy[m.id]})&#96;)
    .join(' | ');
  return { numConsumers, active, idle, ticks, throughput, detail };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Topic: labflow.bookings | partitions=&#36;{NUM_PARTITIONS} | tổng bản ghi=&#36;{TOTAL_EVENTS} | sức mỗi consumer=&#36;{CAPACITY_PER_TICK} bản ghi/tick&#96;);

const balanced = makePartitionCounts(NUM_PARTITIONS, false);
console.log(&#96;&#92;n--- PHẦN 1: Phân bố key ĐỀU (&#36;{balanced.map((n, i) =&gt; &#96;P&#36;{i}=&#36;{n}&#96;).join(', ')}) ---&#96;);
for (const n of [1, 2, 4, 6]) {
  const r = simulateScale(NUM_PARTITIONS, n, balanced);
  console.log(
    &#96;consumers=&#36;{r.numConsumers} | hoạt động=&#36;{r.active} | ngồi chơi=&#36;{r.idle} | số tick xong=&#36;{r.ticks} | thông lượng=&#36;{r.throughput}/tick&#96;
  );
  console.log(&#96;  phân chia: &#36;{r.detail}&#96;);
}

const skewed = makePartitionCounts(NUM_PARTITIONS, true);
console.log(&#96;&#92;n--- PHẦN 2: Phân bố key LỆCH / Hot Partition (&#36;{skewed.map((n, i) =&gt; &#96;P&#36;{i}=&#36;{n}&#96;).join(', ')}) ---&#96;);
for (const n of [1, 2, 4, 6]) {
  const r = simulateScale(NUM_PARTITIONS, n, skewed);
  console.log(
    &#96;consumers=&#36;{r.numConsumers} | hoạt động=&#36;{r.active} | ngồi chơi=&#36;{r.idle} | số tick xong=&#36;{r.ticks} | thông lượng=&#36;{r.throughput}/tick&#96;
  );
  console.log(&#96;  phân chia: &#36;{r.detail}&#96;);
}</code></pre>
<p>Output chạy thật (đo trên máy soạn macOS arm64, Node v26.8.1 — máy bạn sẽ cho cùng số đếm vì kịch bản tất định):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Topic: labflow.bookings | partitions=4 | tổng bản ghi=120 | sức mỗi consumer=5 bản ghi/tick

--- PHẦN 1: Phân bố key ĐỀU (P0=30, P1=30, P2=30, P3=30) ---
consumers=1 | hoạt động=1 | ngồi chơi=0 | số tick xong=24 | thông lượng=5.00/tick
  phân chia: c1:P0,P1,P2,P3(120)
consumers=2 | hoạt động=2 | ngồi chơi=0 | số tick xong=12 | thông lượng=10.00/tick
  phân chia: c1:P0,P2(60) | c2:P1,P3(60)
consumers=4 | hoạt động=4 | ngồi chơi=0 | số tick xong=6 | thông lượng=20.00/tick
  phân chia: c1:P0(30) | c2:P1(30) | c3:P2(30) | c4:P3(30)
consumers=6 | hoạt động=4 | ngồi chơi=2 | số tick xong=6 | thông lượng=20.00/tick
  phân chia: c1:P0(30) | c2:P1(30) | c3:P2(30) | c4:P3(30) | c5:IDLE(0) | c6:IDLE(0)

--- PHẦN 2: Phân bố key LỆCH / Hot Partition (P0=72, P1=16, P2=16, P3=16) ---
consumers=1 | hoạt động=1 | ngồi chơi=0 | số tick xong=24 | thông lượng=5.00/tick
  phân chia: c1:P0,P1,P2,P3(120)
consumers=2 | hoạt động=2 | ngồi chơi=0 | số tick xong=18 | thông lượng=6.67/tick
  phân chia: c1:P0,P2(88) | c2:P1,P3(32)
consumers=4 | hoạt động=4 | ngồi chơi=0 | số tick xong=15 | thông lượng=8.00/tick
  phân chia: c1:P0(72) | c2:P1(16) | c3:P2(16) | c4:P3(16)
consumers=6 | hoạt động=4 | ngồi chơi=2 | số tick xong=15 | thông lượng=8.00/tick
  phân chia: c1:P0(72) | c2:P1(16) | c3:P2(16) | c4:P3(16) | c5:IDLE(0) | c6:IDLE(0)</div>
<p>Đặt hai phần cạnh nhau, ba sự thật đập ngay vào mắt:</p>
<ol>
  <li><strong>Tăng tốc tuyến tính gọn gàng tới <code>C = P</code>:</strong> ở Phần 1, nâng từ 1 → 2 → 4 consumer kéo số tick từ <code>24 → 12 → 6</code> (<code>5.00 → 10.00 → 20.00/tick</code>, nhanh gấp đúng 4 lần).</li>
  <li><strong>Đụng trần cứng khi vượt <code>C = P</code>:</strong> nhảy từ 4 lên 6 consumer không rút nổi một tick nào (vẫn <code>6 tick</code>, <code>20.00/tick</code>) vì <code>c5:IDLE(0)</code> và <code>c6:IDLE(0)</code> hoàn toàn ngồi chơi.</li>
  <li><strong>Hot partition phá vỡ mở rộng ngang:</strong> ở Phần 2, dù đã mở đủ 4 consumer (tỉ lệ 1-1 với 4 partition), một mình <code>c1</code> phải gặm hết <code>72</code> bản ghi ở <code>P0</code> (<code>ceil(72 / 5) = 15 tick</code>), trong khi <code>c2, c3, c4</code> đọc xong <code>16</code> bản ghi chỉ trong 4 tick rồi ngồi chờ. Thông lượng tụt thê thảm từ <code>20.00/tick</code> xuống còn <code>8.00/tick</code>!</li>
</ol>

<h3>3. Bên trong bộ phân chia (Partition Assignor): Range, RoundRobin, Sticky và CooperativeSticky</h3>
<p>Ai là người quyết định <code>c1</code> nhận <code>P0, P2</code> còn <code>c2</code> nhận <code>P1, P3</code>? Trong <strong>giao thức consumer group cổ điển (classic protocol)</strong> của Kafka, mỗi consumer group được điều phối bởi một broker chuyên trách gọi là <strong>Group Coordinator (bộ điều phối nhóm)</strong> (chọn tất định theo leader của partition trong <code>__consumer_offsets</code> ứng với <code>hash(group.id)</code>). Điều bất ngờ là ở giao thức classic, <em>broker</em> không tự chạy thuật toán chia partition — consumer vào đầu tiên được bầu làm <strong>Group Leader (trưởng nhóm phía client)</strong>, tự chạy bộ <code>PartitionAssignor (bộ phân chia partition)</code> rồi gửi bản kế hoạch về cho Coordinator phát lại cho cả tổ.</p>
<p><em>Lưu ý quan trọng về Apache Kafka 4.0+ và cấu hình mặc định:</em> từ bản Kafka 4.0.0 (phát hành 18/03/2025), giao thức consumer group thế hệ mới (KIP-848, bật bằng cấu hình <code>group.protocol=consumer</code>) đã chính thức lên bản ổn định (GA). Giao thức mới chuyển toàn bộ khâu tính toán phân chia <strong>lên phía broker (Group Coordinator)</strong> để từng consumer cập nhật dần mà không cần Group Leader phía client hay dừng cả nhóm chờ nhau. Tuy nhiên, trong client Java, <code>group.protocol</code> mặc định vẫn là <code>classic</code>, nên bạn vẫn bắt buộc phải hiểu sâu giao thức classic và bốn bộ phân chia vì phần lớn hệ thống Java/Spring/Node.js hiện tại — cũng như đề phỏng vấn — đều xoay quanh chúng (chi tiết vòng đời rebalance và bão rebalance sẽ mổ xẻ ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">FindCoordinator</span><span class="lz-d">Mỗi consumer hỏi một broker bất kỳ: "Broker nào là Group Coordinator của <code>group.id=labflow-notify</code>?"</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">JoinGroup</span><span class="lz-d">Các thành viên gửi <code>JoinGroup</code> kèm danh sách topic muốn đọc và các assignor hỗ trợ. Coordinator bầu một consumer làm <strong>Group Leader</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tính bảng chia</span><span class="lz-d">Group Leader chạy <code>PartitionAssignor</code> đã chọn (Range, RoundRobin, Sticky…) để tính ánh xạ <code>thành viên → [partition]</code> (ở KIP-848 <code>group.protocol=consumer</code>, bước này chuyển lên Coordinator phía server).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">SyncGroup</span><span class="lz-d">Leader gửi bản chia lên Coordinator qua <code>SyncGroup</code>; Coordinator trả về cho từng consumer đúng danh sách partition của riêng nó.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đọc ổn định</span><span class="lz-d">Mỗi consumer bắt đầu kéo dữ liệu trên các partition được giao trong vòng <code>poll()</code> và gửi nhịp tim mỗi <code>heartbeat.interval.ms</code> (<code>3000</code> ms).</span></div>
</div>

<p>Giờ hãy đặt bốn bộ phân chia (<strong>Partition Assignor</strong>) kinh điển lên bàn cân:</p>
<table>
  <thead>
    <tr>
      <th>Bộ phân chia (Assignor)</th>
      <th>Cách chia partition</th>
      <th>Độ cân bằng khi đọc nhiều topic</th>
      <th>Số partition phải chuyển chủ khi vào/ra</th>
      <th>Kiểu thu hồi (Revocation)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>RangeAssignor</code></td>
      <td>Chia <em>riêng từng topic</em> thành các dải liên tiếp; phần dư luôn dồn cho consumer đầu danh sách</td>
      <td><strong>Kém</strong> — consumer số 1 gánh toàn bộ phần dư của MỌI topic</td>
      <td>Trung bình trong từng topic, nhưng vẫn bị lệch tải</td>
      <td>Thu hồi toàn bộ (Eager / stop-the-world — dừng cả nhóm)</td>
    </tr>
    <tr>
      <td><code>RoundRobinAssignor</code></td>
      <td>Gom mọi cặp <code>(topic, partition)</code> vào chung một danh sách rồi chia vòng tròn như chia bài</td>
      <td><strong>Cân bằng</strong> (lệch tối đa &lt;= 1 khi đăng ký cùng topic)</td>
      <td><strong>Xáo trộn rất mạnh</strong> — hầu hết partition bị đổi chủ!</td>
      <td>Thu hồi toàn bộ (Eager / stop-the-world — dừng cả nhóm)</td>
    </tr>
    <tr>
      <td><code>StickyAssignor</code></td>
      <td>Vừa giữ tổng số partition cân bằng giữa các thành viên, vừa cố giữ chủ cũ nhiều nhất có thể</td>
      <td><strong>Cân bằng</strong> (lệch tối đa &lt;= 1)</td>
      <td><strong>Tối thiểu</strong> — chỉ di chuyển đúng phần bắt buộc</td>
      <td>Thu hồi toàn bộ (Eager / stop-the-world — dừng cả nhóm)</td>
    </tr>
    <tr>
      <td><code>CooperativeStickyAssignor</code> (Kafka 2.4+, KIP-429)</td>
      <td>Cùng toán học cân bằng &amp; bám chủ cũ như <code>StickyAssignor</code></td>
      <td><strong>Cân bằng</strong> (lệch tối đa &lt;= 1)</td>
      <td><strong>Tối thiểu</strong></td>
      <td><strong>Hợp tác tăng dần (Cooperative)</strong> — partition không đổi chủ vẫn đọc bình thường</td>
    </tr>
  </tbody>
</table>

<p><strong>Mặc định quan trọng ở client Java (rất hay hỏi khi phỏng vấn):</strong> trong <code>kafka-clients</code> Java, <code>group.protocol</code> mặc định là <code>classic</code>, và <code>partition.assignment.strategy</code> mặc định là <code>[RangeAssignor, CooperativeStickyAssignor]</code>. Vì <code>RangeAssignor</code> đứng <strong>đầu danh sách</strong>, một nhóm chạy cấu hình mặc định trên thực tế sẽ dùng <strong><code>RangeAssignor</code></strong> (trong khi vẫn khai báo kèm <code>CooperativeStickyAssignor</code> phía sau để thuận tiện nâng cấp).</p>

<p>Vì sao các đội backend hay bị cắn bởi <code>RangeAssignor</code> và <code>RoundRobinAssignor</code>? Chạy <strong>Demo 2</strong> (mô phỏng thuần Node.js) với 3 topic của LabFlow (<code>labflow.bookings</code>, <code>labflow.equipment</code>, <code>labflow.alerts</code>, mỗi topic 4 partition = 12 partition) để đo cả <strong>độ lệch tải</strong> lẫn <strong>số partition bị đổi chủ</strong> khi <code>c3</code> sập rồi <code>c4</code> mới gia nhập:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-2-consumer-group/02-mo-phong-bo-phan-chia-assignor.mjs</span>
<span class="tok-comment">// Chạy: node chay/kafka-3-2-consumer-group/02-mo-phong-bo-phan-chia-assignor.mjs</span>
<span class="tok-comment">// Thử đổi số partition mỗi topic: PARTITIONS_PER_TOPIC=5 node chay/kafka-3-2-consumer-group/02-mo-phong-bo-phan-chia-assignor.mjs</span>

const PARTITIONS_PER_TOPIC = Math.max(1, Number(process.env.PARTITIONS_PER_TOPIC ?? 4));
const TOPICS = ['labflow.bookings', 'labflow.equipment', 'labflow.alerts'];

function allTopicPartitions(topics, perTopic) {
  const list = [];
  for (const t of topics) {
    for (let p = 0; p &lt; perTopic; p++) list.push(&#96;&#36;{t}#P&#36;{p}&#96;);
  }
  return list;
}

<span class="tok-comment">// 1. RangeAssignor: chia từng topic độc lập thành từng dải liên tiếp</span>
function rangeAssign(topics, perTopic, members) {
  const sorted = [...members].sort();
  const plan = Object.fromEntries(sorted.map((m) =&gt; [m, []]));
  for (const t of topics) {
    const base = Math.floor(perTopic / sorted.length);
    const extra = perTopic % sorted.length;
    let cursor = 0;
    for (let i = 0; i &lt; sorted.length; i++) {
      const take = base + (i &lt; extra ? 1 : 0);
      for (let k = 0; k &lt; take; k++) plan[sorted[i]].push(&#96;&#36;{t}#P&#36;{cursor++}&#96;);
    }
  }
  return plan;
}

<span class="tok-comment">// 2. RoundRobinAssignor: gom tất cả (topic, partition) rồi chia vòng tròn</span>
function roundRobinAssign(topics, perTopic, members) {
  const sorted = [...members].sort();
  const plan = Object.fromEntries(sorted.map((m) =&gt; [m, []]));
  const all = allTopicPartitions(topics, perTopic);
  all.forEach((tp, idx) =&gt; plan[sorted[idx % sorted.length]].push(tp));
  return plan;
}

<span class="tok-comment">// 3. StickyAssignor (giản lược giữ cân bằng tối đa + ít dịch chuyển nhất)</span>
function stickyAssign(topics, perTopic, members, prevPlan = {}) {
  const sorted = [...members].sort();
  const plan = Object.fromEntries(sorted.map((m) =&gt; [m, []]));
  const all = allTopicPartitions(topics, perTopic);
  const allSet = new Set(all);
  const maxPerMember = Math.ceil(all.length / sorted.length);
  const kept = new Set();

  <span class="tok-comment">// Bước 1: giữ nguyên partition cũ cho thành viên còn ở lại (không vượt trần)</span>
  for (const m of sorted) {
    const oldList = (prevPlan[m] ?? []).filter((tp) =&gt; allSet.has(tp));
    for (const tp of oldList) {
      if (plan[m].length &lt; maxPerMember) {
        plan[m].push(tp);
        kept.add(tp);
      }
    }
  }
  <span class="tok-comment">// Bước 2: gán phần chưa có chủ (từ thành viên rời đi hoặc dư trần) cho người ít nhất</span>
  const unassigned = all.filter((tp) =&gt; !kept.has(tp));
  for (const tp of unassigned) {
    sorted.sort((a, b) =&gt; plan[a].length - plan[b].length || a.localeCompare(b));
    plan[sorted[0]].push(tp);
  }
  <span class="tok-comment">// Bước 3: cân bằng nếu lệch &gt; 1 (khi có thành viên mới vào)</span>
  while (true) {
    sorted.sort((a, b) =&gt; plan[a].length - plan[b].length || a.localeCompare(b));
    const low = sorted[0];
    const high = sorted[sorted.length - 1];
    if (plan[high].length - plan[low].length &lt;= 1) break;
    plan[low].push(plan[high].pop());
  }
  for (const m of Object.keys(plan)) plan[m].sort();
  return plan;
}

function ownerMap(plan) {
  const map = new Map();
  for (const [m, tps] of Object.entries(plan)) {
    for (const tp of tps) map.set(tp, m);
  }
  return map;
}

function countMoved(prevPlan, nextPlan) {
  const prev = ownerMap(prevPlan);
  const next = ownerMap(nextPlan);
  let moved = 0;
  let stayed = 0;
  for (const [tp, newOwner] of next.entries()) {
    if (prev.get(tp) === newOwner) stayed++;
    else moved++;
  }
  return { moved, stayed };
}

function formatPlan(plan) {
  const entries = Object.entries(plan).sort(([a], [b]) =&gt; a.localeCompare(b));
  const counts = entries.map(([, list]) =&gt; list.length);
  const imbalance = Math.max(...counts) - Math.min(...counts);
  const summary = entries.map(([m, list]) =&gt; &#96;&#36;{m}=&#36;{list.length}&#96;).join(', ');
  return { summary, imbalance };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Đăng ký &#36;{TOPICS.length} topic (&#36;{TOPICS.join(', ')}), mỗi topic &#36;{PARTITIONS_PER_TOPIC} partition =&gt; tổng &#36;{TOPICS.length * PARTITIONS_PER_TOPIC} partition&#96;);

const membersInitial = ['c1', 'c2', 'c3'];
const membersAfterLeave = ['c1', 'c2'];
const membersAfterJoin = ['c1', 'c2', 'c4'];

console.log('&#92;n--- PHẦN A: Khởi tạo với 3 consumer (c1, c2, c3) ---');
const r1 = rangeAssign(TOPICS, PARTITIONS_PER_TOPIC, membersInitial);
const rr1 = roundRobinAssign(TOPICS, PARTITIONS_PER_TOPIC, membersInitial);
const st1 = stickyAssign(TOPICS, PARTITIONS_PER_TOPIC, membersInitial, {});

for (const [name, p] of [['RangeAssignor', r1], ['RoundRobinAssignor', rr1], ['StickyAssignor', st1]]) {
  const f = formatPlan(p);
  console.log(&#96;&#36;{name.padEnd(20)} | &#36;{f.summary} | độ lệch max-min=&#36;{f.imbalance}&#96;);
}

console.log('&#92;n--- PHẦN B: c3 sập/rời nhóm -&gt; còn (c1, c2) ---');
const r2 = rangeAssign(TOPICS, PARTITIONS_PER_TOPIC, membersAfterLeave);
const rr2 = roundRobinAssign(TOPICS, PARTITIONS_PER_TOPIC, membersAfterLeave);
const st2 = stickyAssign(TOPICS, PARTITIONS_PER_TOPIC, membersAfterLeave, st1);

for (const [name, prev, next] of [
  ['RangeAssignor', r1, r2],
  ['RoundRobinAssignor', rr1, rr2],
  ['StickyAssignor', st1, st2],
]) {
  const f = formatPlan(next);
  const diff = countMoved(prev, next);
  console.log(&#96;&#36;{name.padEnd(20)} | &#36;{f.summary} | giữ nguyên=&#36;{diff.stayed} | phải chuyển chủ=&#36;{diff.moved}&#96;);
}

console.log('&#92;n--- PHẦN C: c4 mới gia nhập -&gt; thành (c1, c2, c4) ---');
const r3 = rangeAssign(TOPICS, PARTITIONS_PER_TOPIC, membersAfterJoin);
const rr3 = roundRobinAssign(TOPICS, PARTITIONS_PER_TOPIC, membersAfterJoin);
const st3 = stickyAssign(TOPICS, PARTITIONS_PER_TOPIC, membersAfterJoin, st2);

for (const [name, prev, next] of [
  ['RangeAssignor', r2, r3],
  ['RoundRobinAssignor', rr2, rr3],
  ['StickyAssignor', st2, st3],
]) {
  const f = formatPlan(next);
  const diff = countMoved(prev, next);
  console.log(&#96;&#36;{name.padEnd(20)} | &#36;{f.summary} | giữ nguyên=&#36;{diff.stayed} | phải chuyển chủ=&#36;{diff.moved}&#96;);
}</code></pre>
<p>Output chạy thật (đo trên máy soạn macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đăng ký 3 topic (labflow.bookings, labflow.equipment, labflow.alerts), mỗi topic 4 partition =&gt; tổng 12 partition

--- PHẦN A: Khởi tạo với 3 consumer (c1, c2, c3) ---
RangeAssignor        | c1=6, c2=3, c3=3 | độ lệch max-min=3
RoundRobinAssignor   | c1=4, c2=4, c3=4 | độ lệch max-min=0
StickyAssignor       | c1=4, c2=4, c3=4 | độ lệch max-min=0

--- PHẦN B: c3 sập/rời nhóm -&gt; còn (c1, c2) ---
RangeAssignor        | c1=6, c2=6 | giữ nguyên=9 | phải chuyển chủ=3
RoundRobinAssignor   | c1=6, c2=6 | giữ nguyên=4 | phải chuyển chủ=8
StickyAssignor       | c1=6, c2=6 | giữ nguyên=8 | phải chuyển chủ=4

--- PHẦN C: c4 mới gia nhập -&gt; thành (c1, c2, c4) ---
RangeAssignor        | c1=6, c2=3, c4=3 | giữ nguyên=9 | phải chuyển chủ=3
RoundRobinAssignor   | c1=4, c2=4, c4=4 | giữ nguyên=4 | phải chuyển chủ=8
StickyAssignor       | c1=4, c2=4, c4=4 | giữ nguyên=8 | phải chuyển chủ=4</div>
<p>Hãy soi kỹ Phần A và Phần B:</p>
<ul>
  <li>Ở <strong>Phần A</strong>, <code>RangeAssignor</code> giao cho <code>c1</code> tới <strong>6 partition</strong> trong khi <code>c2</code> và <code>c3</code> chỉ giữ <strong>3 partition mỗi người</strong> — <code>c1</code> phải gánh tải <strong>gấp đôi</strong> chỉ vì phép chia dư <code>4 % 3 = 1</code> dồn phần dư vào chỉ số 0 ở cả ba topic! (Trường hợp duy nhất <code>RangeAssignor</code> có ích là khi bạn cố tình cần đồng-partition (co-partitioning) — ví dụ muốn <code>c1</code> giữ <code>P0</code> của <em>cả hai</em> topic <code>bookings</code> và <code>rooms</code> để ghép cục bộ.)</li>
  <li>Ở <strong>Phần B</strong>, khi <code>c3</code> rời nhóm, thực chất chỉ có <strong>4</strong> partition của <code>c3</code> cần tìm chủ mới. Thế nhưng <code>RoundRobinAssignor</code> đảo chủ tới <strong>8 trên 12 partition</strong> (ép hai consumer khoẻ mạnh <code>c1</code> và <code>c2</code> phải bỏ cache cục bộ, xả trạng thái và nối lại các partition vốn đang yên ổn!). Trong khi đó <code>StickyAssignor</code> chỉ chuyển đúng <strong>4</strong> — giữ nguyên cả 8 partition của <code>c1</code> và <code>c2</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng <code>RangeAssignor</code> cho một consumer group đăng ký nhiều topic nhỏ khiến thành viên đầu danh sách gánh gấp đôi tải.</strong> Nếu một dịch vụ đọc 10 topic (mỗi topic 4 partition) bằng 3 pod với <code>RangeAssignor</code>, "pod số 1" — thực chất là thành viên đứng đầu khi sắp xếp theo <code>member.id</code> (hoặc <code>group.instance.id</code> nếu dùng static membership), <em>không phải</em> số thứ tự pod Kubernetes — phải ôm <code>2 × 10 = 20</code> partition còn hai pod kia mỗi pod chỉ ôm <code>10</code>. Khi pod quá tải đó chết OOM, 2 pod còn lại chia đều 4 partition mỗi topic thành <code>2 × 10 = 20</code> partition <strong>mỗi pod</strong> và có nguy cơ <strong>OOM dây chuyền</strong>; còn khi pod chết khởi động lại vào nhóm (đủ 3 pod), cả nhóm lại lặp đúng độ lệch <code>20/10/10</code> như cũ! <em>Cách tránh:</em> chuyển sang <code>CooperativeStickyAssignor</code> ở Java/Spring (hoặc sang <code>group.protocol=consumer</code> trên Kafka 4.x), <strong>nhưng tuyệt đối không đổi thẳng một nhóm đang chạy chỉ có assignor eager sang bản chỉ khai <code>[CooperativeStickyAssignor]</code> trong một đợt rolling deploy</strong> — pod cũ và pod mới sẽ không còn giao thức chung và lỗi <code>InconsistentGroupProtocolException</code>. Cách chuyển an toàn là chạy <strong>2 đợt</strong>: đợt 1 khai <em>cả</em> <code>CooperativeStickyAssignor</code> lẫn assignor eager cũ; đợt 2 mới gỡ assignor cũ. (Nếu nhóm đang dùng sẵn danh sách mặc định Java <code>[RangeAssignor, CooperativeStickyAssignor]</code> thì mọi pod đã hỗ trợ cooperative, chỉ cần một đợt gỡ <code>RangeAssignor</code>.) Luôn kiểm tra độ cân bằng từng thành viên bằng <code>kafka-consumer-groups.sh --describe --members --verbose</code>.</p></div>

<h3>4. Nhiều Consumer Group đọc độc lập: một topic nuôi cả hệ sinh thái dịch vụ</h3>
<p>Đây chính là siêu năng lực kiến trúc khiến nhiều đội backend — trong đó có Cloudflare với quy mô hơn một nghìn tỉ tin nhắn liên dịch vụ trên Kafka — đặt Kafka làm xương sống sự kiện. Ở một hàng đợi việc truyền thống (như BullMQ hay một hàng đợi RabbitMQ đơn lẻ), một khi worker lấy việc và xác nhận xong thì <strong>việc đó bị xoá khỏi hàng đợi</strong> — nếu dịch vụ thứ hai cũng cần sự kiện đó, bên gửi phải biết mặt nó để gửi nhân đôi hoặc dựng thêm exchange/queue phụ.</p>
<p>Ở Kafka, đọc một bản ghi <strong>KHÔNG</strong> xoá nó khỏi đĩa; bản ghi nằm lại cho tới hết thời hạn lưu (mặc định <code>log.retention.hours=168</code> = 7 ngày, <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>). Mỗi <code>group.id</code> riêng biệt sở hữu một bộ kẹp đánh dấu dòng (bookmark) hoàn toàn độc lập trong <code>__consumer_offsets</code>:</p>
<ul>
  <li><strong>Nhóm 1 (<code>labflow-notify</code>, 2 consumer):</strong> gửi thông báo/email tức thời cho sinh viên, đọc nhanh, luôn giữ <code>lag = 0</code>.</li>
  <li><strong>Nhóm 2 (<code>labflow-analytics</code>, 1 consumer chậm):</strong> tổng hợp dữ liệu dùng phòng đổ vào CSDL báo cáo, có thể tạm dừng lúc bảo trì CSDL, để lag tăng lên rồi tự đuổi kịp sau mà không làm chậm <code>labflow-notify</code> lấy một mili-giây.</li>
  <li><strong>Nhóm 3 (<code>labflow-audit-replay</code>, 1 consumer mới triển khai vài ngày sau kèm <code>auto.offset.reset=earliest</code>):</strong> đọc lại đúng topic đó từ <strong>offset cũ nhất còn trên đĩa</strong> (mặc định khoảng 7 ngày, xoá theo segment — dữ liệu quá thời hạn lưu đã bị xoá nên chỉ bổ sung được trong cửa sổ còn giữ chứ không dựng lại được toàn bộ lịch sử từ đầu mọi thời đại) — không cần sửa một dòng code nào bên Producer, và không hề ảnh hưởng Nhóm 1 hay Nhóm 2!</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Log của Topic</span><span class="lz-v"><code>labflow.bookings</code> (4 partition, 16 bản ghi, lưu đĩa mặc định 7 ngày). Producer đặt phòng chỉ cần ghi <strong>đúng một lần</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Nhóm A · notify</span><span class="lz-v"><code>group.id="labflow-notify"</code> (2 consumer: <code>P0,P2</code> &amp; <code>P1,P3</code>) → committed ở <code>4, 4, 4, 4</code> → <code>tổng lag = 0</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Nhóm B · analytics</span><span class="lz-v"><code>group.id="labflow-analytics"</code> (1 consumer chậm: <code>P0..P3</code>) → committed ở <code>2, 2, 1, 1</code> → <code>tổng lag = 10</code> (cô lập hoàn toàn!).</span></div>
  <div class="lz-layer"><span class="lz-k">Nhóm C · audit</span><span class="lz-v"><code>group.id="labflow-audit-replay"</code> (vào muộn với <code>earliest</code>) → đọc lại trọn <code>16/16</code> bản ghi còn lưu từ offset cũ nhất trên đĩa (<code>0</code> trong cửa sổ 7 ngày này) độc lập.</span></div>
</div>

<p>Giờ hãy hỏi ngược lại: <strong>chuyện gì hỏng nếu lập trình viên copy-paste tệp cấu hình consumer từ dịch vụ Thông báo sang dịch vụ Thống kê mà quên đổi <code>group.id</code>?</strong> Chạy <strong>Demo 3</strong> (mô phỏng thuần Node.js) để xem cả hai kịch bản: tách nhóm đúng chuẩn (Kịch bản A) và thảm hoạ cướp partition trong im lặng (Kịch bản B):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-2-consumer-group/03-mo-phong-nhieu-nhom-doc-doc-lap.mjs</span>
<span class="tok-comment">// Chạy: node chay/kafka-3-2-consumer-group/03-mo-phong-nhieu-nhom-doc-doc-lap.mjs</span>

const NUM_PARTITIONS = 4;
const EVENTS_PER_PARTITION = 4; <span class="tok-comment">// tổng 16 bản ghi trên topic labflow.bookings</span>

function createTopicLog() {
  const partitions = Array.from({ length: NUM_PARTITIONS }, () =&gt; []);
  let seq = 1;
  for (let round = 0; round &lt; EVENTS_PER_PARTITION; round++) {
    for (let p = 0; p &lt; NUM_PARTITIONS; p++) {
      partitions[p].push({
        offset: round,
        bookingId: &#96;BK-&#36;{String(seq++).padStart(3, '0')}&#96;,
        room: &#96;LAB-A&#36;{p + 1}&#96;,
      });
    }
  }
  return partitions;
}

class MiniBroker {
  constructor(partitions) {
    this.partitions = partitions;
    <span class="tok-comment">// __consumer_offsets: Map&lt;groupId, number[]&gt; lưu offset KẾ TIẾP sẽ đọc cho mỗi partition</span>
    this.committedOffsets = new Map();
  }

  ensureGroup(groupId, autoOffsetReset = 'latest') {
    if (!this.committedOffsets.has(groupId)) {
      const start = this.partitions.map((p) =&gt; (autoOffsetReset === 'earliest' ? 0 : p.length));
      this.committedOffsets.set(groupId, start);
    }
  }

  pollGroup(groupId, members, maxPerMember) {
    const offsets = this.committedOffsets.get(groupId);
    const receivedByMember = Object.fromEntries(members.map((m) =&gt; [m, []]));
    <span class="tok-comment">// Chia partition vòng tròn cho các thành viên trong cùng groupId</span>
    members.forEach((member, idx) =&gt; {
      const myPartitions = [];
      for (let p = 0; p &lt; this.partitions.length; p++) {
        if (p % members.length === idx) myPartitions.push(p);
      }
      let budget = maxPerMember;
      let progress = true;
      while (budget &gt; 0 &amp;&amp; progress) {
        progress = false;
        for (const p of myPartitions) {
          const cur = offsets[p];
          if (budget &gt; 0 &amp;&amp; cur &lt; this.partitions[p].length) {
            receivedByMember[member].push({ p, ...this.partitions[p][cur] });
            offsets[p] = cur + 1; <span class="tok-comment">// commit offset KẾ TIẾP</span>
            budget--;
            progress = true;
          }
        }
      }
    });
    return receivedByMember;
  }

  describeGroup(groupId) {
    const offsets = this.committedOffsets.get(groupId);
    let totalLag = 0;
    const cols = offsets.map((cur, p) =&gt; {
      const leo = this.partitions[p].length;
      const lag = leo - cur;
      totalLag += lag;
      return &#96;P&#36;{p}:&#36;{cur}/&#36;{leo}(lag=&#36;{lag})&#96;;
    });
    return { cols: cols.join(' '), totalLag };
  }
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
const log = createTopicLog();
const totalEvents = NUM_PARTITIONS * EVENTS_PER_PARTITION;
console.log(&#96;Topic labflow.bookings có &#36;{NUM_PARTITIONS} partition, tổng &#36;{totalEvents} bản ghi (mỗi partition &#36;{EVENTS_PER_PARTITION} bản ghi).&#96;);

<span class="tok-comment">// KỊCH BẢN A: 3 dịch vụ dùng 3 group.id RIÊNG BIỆT (đúng chuẩn)</span>
console.log('&#92;n--- KỊCH BẢN A: Ba nhóm độc lập trên cùng một topic (đúng) ---');
const brokerA = new MiniBroker(log);
brokerA.ensureGroup('labflow-notify', 'earliest');
brokerA.ensureGroup('labflow-analytics', 'earliest');

<span class="tok-comment">// labflow-notify (2 consumer nhanh) đọc trọn 16 bản ghi</span>
const notifyRes = brokerA.pollGroup('labflow-notify', ['notify-1', 'notify-2'], 10);
const notifyTotal = notifyRes['notify-1'].length + notifyRes['notify-2'].length;

<span class="tok-comment">// labflow-analytics (1 consumer chậm) mới đọc được 6 bản ghi</span>
const analyticsRes = brokerA.pollGroup('labflow-analytics', ['analytics-1'], 6);
const analyticsTotal = analyticsRes['analytics-1'].length;

<span class="tok-comment">// Một dịch vụ mới tinh gia nhập sau với group.id mới + earliest để dựng bảng kiểm toán</span>
brokerA.ensureGroup('labflow-audit-replay', 'earliest');
const auditRes = brokerA.pollGroup('labflow-audit-replay', ['audit-1'], 20);
const auditTotal = auditRes['audit-1'].length;

console.log(&#96;labflow-notify       | nhận=&#36;{notifyTotal}/&#36;{totalEvents} (notify-1=&#36;{notifyRes['notify-1'].length}, notify-2=&#36;{notifyRes['notify-2'].length}) | &#36;{brokerA.describeGroup('labflow-notify').cols} | tổng lag=&#36;{brokerA.describeGroup('labflow-notify').totalLag}&#96;);
console.log(&#96;labflow-analytics    | nhận=&#36;{analyticsTotal}/&#36;{totalEvents} (analytics-1=&#36;{analyticsRes['analytics-1'].length}) | &#36;{brokerA.describeGroup('labflow-analytics').cols} | tổng lag=&#36;{brokerA.describeGroup('labflow-analytics').totalLag}&#96;);
console.log(&#96;labflow-audit-replay | nhận=&#36;{auditTotal}/&#36;{totalEvents} (audit-1=&#36;{auditRes['audit-1'].length}) | &#36;{brokerA.describeGroup('labflow-audit-replay').cols} | tổng lag=&#36;{brokerA.describeGroup('labflow-audit-replay').totalLag}&#96;);

<span class="tok-comment">// KỊCH BẢN B: Copy-paste cấu hình quên đổi group.id -&gt; hai dịch vụ cướp partition của nhau!</span>
console.log('&#92;n--- KỊCH BẢN B (HỎNG): Analytics dùng TRÙNG group.id="labflow-notify" ---');
const brokerB = new MiniBroker(log);
brokerB.ensureGroup('labflow-notify', 'earliest');
const stolen = brokerB.pollGroup('labflow-notify', ['notify-1', 'analytics-1'], 10);
const notifyGot = stolen['notify-1'].length;
const analyticsGot = stolen['analytics-1'].length;
console.log(&#96;notify-1    chỉ nhận=&#36;{notifyGot}/&#36;{totalEvents} (bỏ sót=&#36;{totalEvents - notifyGot} sự kiện gửi thông báo!)&#96;);
console.log(&#96;analytics-1 chỉ nhận=&#36;{analyticsGot}/&#36;{totalEvents} (bỏ sót=&#36;{totalEvents - analyticsGot} sự kiện báo cáo!)&#96;);
console.log(&#96;Trạng thái __consumer_offsets[labflow-notify]: &#36;{brokerB.describeGroup('labflow-notify').cols} | tổng lag=&#36;{brokerB.describeGroup('labflow-notify').totalLag}&#96;);</code></pre>
<p>Output chạy thật (đo trên máy soạn macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Topic labflow.bookings có 4 partition, tổng 16 bản ghi (mỗi partition 4 bản ghi).

--- KỊCH BẢN A: Ba nhóm độc lập trên cùng một topic (đúng) ---
labflow-notify       | nhận=16/16 (notify-1=8, notify-2=8) | P0:4/4(lag=0) P1:4/4(lag=0) P2:4/4(lag=0) P3:4/4(lag=0) | tổng lag=0
labflow-analytics    | nhận=6/16 (analytics-1=6) | P0:2/4(lag=2) P1:2/4(lag=2) P2:1/4(lag=3) P3:1/4(lag=3) | tổng lag=10
labflow-audit-replay | nhận=16/16 (audit-1=16) | P0:4/4(lag=0) P1:4/4(lag=0) P2:4/4(lag=0) P3:4/4(lag=0) | tổng lag=0

--- KỊCH BẢN B (HỎNG): Analytics dùng TRÙNG group.id="labflow-notify" ---
notify-1    chỉ nhận=8/16 (bỏ sót=8 sự kiện gửi thông báo!)
analytics-1 chỉ nhận=8/16 (bỏ sót=8 sự kiện báo cáo!)
Trạng thái __consumer_offsets[labflow-notify]: P0:4/4(lag=0) P1:4/4(lag=0) P2:4/4(lag=0) P3:4/4(lag=0) | tổng lag=0</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Copy-paste cấu hình consumer giữa hai microservice mà quên đổi <code>group.id</code> (tự cướp partition của nhau).</strong> Nhìn dòng cuối của Kịch bản B: <code>tổng lag=0</code>! Cả hai dịch vụ đều âm thầm mất sạch <strong>50%</strong> sự kiện (<code>8/16</code> bị bỏ sót ở mỗi bên), không có nổi một dòng exception trong log, còn bảng điều khiển Grafana consumer lag thì xanh rờn tuyệt đẹp! Vì Kafka nhận diện một ứng dụng logic hoàn toàn dựa trên <code>group.id</code>, hai dịch vụ khác nhau mang chung <code>group.id</code> bị coi như hai nhân viên của <em>cùng một tổ</em> chia đôi việc. <em>Cách tránh:</em> ép quy ước đặt tên <code>group.id</code> gắn chặt với tên dịch vụ (ví dụ <code>&lt;miền&gt;.&lt;tên-dịch-vụ&gt;.&lt;mục-đích&gt;</code>), rà trùng trong PR/CI, và khoá quyền theo từng <code>group.id</code> bằng Kafka ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</p></div>

<h3>5. Mã Consumer Group thật (Java, Node.js KafkaJS) và lệnh CLI kiểm tra phân chia</h3>
<p>Giờ hãy ánh xạ đúng cơ chế bạn vừa chạy ở Demo 1–3 sang mã client thật bằng cả Java và Node.js, kèm các lệnh CLI dùng hằng ngày lúc trực sự cố. <em>(Các đoạn mã và lệnh CLI dưới đây không chạy trong bài — cần broker Kafka 4.4.0 ở máy bạn, dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>; hành vi tương đương đã chạy ở Demo 1–3 phía trên.)</em></p>

<h4>Java (<code>kafka-clients</code>) — cấu hình <code>group.id</code>, <code>CooperativeStickyAssignor</code> và listener theo dõi phân chia</h4>
<pre><code class="language-java"><span class="tok-comment">// LabFlowGroupWorker.java (cần org.apache.kafka:kafka-clients + broker Kafka 4.4.0 cục bộ)</span>
<span class="tok-comment">// Mở 2–5 cửa sổ terminal với biến CLIENT_ID khác nhau để thấy partition tự chia trực tiếp!</span>
import org.apache.kafka.clients.consumer.*;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.errors.WakeupException;
import org.apache.kafka.common.serialization.StringDeserializer;
import java.time.Duration;
import java.util.*;

public class LabFlowGroupWorker {
  public static void main(String[] args) {
    String clientId = System.getenv().getOrDefault("CLIENT_ID", "notify-worker-1");
    Properties props = new Properties();
    props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
    props.put(ConsumerConfig.GROUP_ID_CONFIG, "labflow.notify.v1");
    props.put(ConsumerConfig.CLIENT_ID_CONFIG, clientId);
    props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
    props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
    props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
    <span class="tok-comment">// Giao thức classic (nhóm mới): tránh lệch tải của RangeAssignor khi đọc nhiều topic.</span>
    <span class="tok-comment">// Nếu chuyển một nhóm đang chạy chỉ dùng eager, cần rolling deploy 2 đợt để tránh InconsistentGroupProtocolException (xem Mục 3).</span>
    props.put(ConsumerConfig.PARTITION_ASSIGNMENT_STRATEGY_CONFIG, CooperativeStickyAssignor.class.getName());
    <span class="tok-comment">// Trên Kafka 4.0+, bạn có thể chọn giao thức phân chia phía server (KIP-848):</span>
    <span class="tok-comment">// props.put(ConsumerConfig.GROUP_PROTOCOL_CONFIG, "consumer"); // khi đó bỏ partition.assignment.strategy</span>

    KafkaConsumer&lt;String, String&gt; consumer = new KafkaConsumer&lt;&gt;(props);
    Thread mainThread = Thread.currentThread();
    Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
      consumer.wakeup();
      try { mainThread.join(); } catch (InterruptedException ignored) {}
    }));

    try {
      consumer.subscribe(List.of("labflow.bookings"), new ConsumerRebalanceListener() {
        @Override
        public void onPartitionsRevoked(Collection&lt;TopicPartition&gt; partitions) {
          System.out.printf("[%s] Revoked: %s%n", clientId, partitions);
        }
        @Override
        public void onPartitionsAssigned(Collection&lt;TopicPartition&gt; partitions) {
          System.out.printf("[%s] Assigned: %s%n", clientId, partitions);
        }
      });

      while (true) {
        ConsumerRecords&lt;String, String&gt; records = consumer.poll(Duration.ofMillis(500));
        for (ConsumerRecord&lt;String, String&gt; r : records) {
          System.out.printf("[%s] P%d@%d key=%s val=%s%n",
              clientId, r.partition(), r.offset(), r.key(), r.value());
        }
      }
    } catch (WakeupException ignored) {
      <span class="tok-comment">// Bình thường khi tắt êm</span>
    } finally {
      consumer.close(); <span class="tok-comment">// commit lần cuối + gửi LeaveGroup ngay lập tức</span>
    }
  }
}</code></pre>
<p><em>Ghi chú Spring Boot:</em> khi dùng Spring for Apache Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>), bạn không tự viết vòng lặp này — chỉ cần gắn chú thích <code>@KafkaListener(topics = "labflow.bookings", groupId = "labflow.notify.v1", concurrency = "4")</code>, Spring sẽ tự dựng 4 luồng consumer độc lập trong cùng JVM, mỗi luồng gia nhập nhóm như một thành viên riêng.</p>

<h4>Node.js (<code>KafkaJS</code>) — mở rộng nhiều tiến trình và in bảng phân chia partition</h4>
<pre><code class="language-javascript"><span class="tok-comment">// labflow-group-worker.mjs (cần gói kafkajs + broker Kafka 4.4.0 cục bộ)</span>
<span class="tok-comment">// Chạy 2–5 bản sao với CLIENT_ID=node-1, node-2, ... và CÙNG GROUP_ID để scale!</span>
import { Kafka, PartitionAssigners } from 'kafkajs';

const clientId = process.env.CLIENT_ID ?? 'notify-node-1';
const groupId = process.env.GROUP_ID ?? 'labflow.notify.v1';

const kafka = new Kafka({ clientId, brokers: ['localhost:9092'] });
const consumer = kafka.consumer({
  groupId,
  <span class="tok-comment">// KafkaJS cung cấp sẵn PartitionAssigners.roundRobin; muốn cooperative-sticky bọc librdkafka trong Node.js,</span>
  <span class="tok-comment">// xem @confluentinc/kafka-javascript (và kiểm hoạt động bảo trì của kafkajs trên GitHub/npm trước khi chọn)</span>
  partitionAssigners: [PartitionAssigners.roundRobin],
});

<span class="tok-comment">// Quan sát chính xác những partition mà tiến trình này vừa được giao sau khi vào nhóm</span>
consumer.on(consumer.events.GROUP_JOIN, ({ payload }) =&gt; {
  console.log(&#96;[&#36;{clientId}] joined group=&#36;{groupId} memberId=&#36;{payload.memberId} assignment=&#96;, payload.memberAssignment);
});

async function start() {
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.bookings', fromBeginning: true });

  await consumer.run({
    <span class="tok-comment">// Mặc định là 1 (xử lý tuần tự từng partition); tăng lên để xử lý song song nhiều partition trong 1 process</span>
    <span class="tok-comment">// mà vẫn giữ chặt thứ tự bên trong từng partition (trần vẫn là số partition được giao)</span>
    partitionsConsumedConcurrently: 4,
    eachMessage: async ({ topic, partition, message }) =&gt; {
      const key = message.key ? message.key.toString('utf8') : null;
      const raw = message.value ? message.value.toString('utf8') : null;
      console.log(&#96;[&#36;{clientId}] &#36;{topic}-P&#36;{partition}@&#36;{message.offset} key=&#36;{key} val=&#36;{raw}&#96;);
    },
  });
}

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, async () =&gt; {
    await consumer.disconnect();
    process.exit(0);
  });
}

start().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>
<p><em>Lưu ý kiến trúc riêng cho Node.js:</em> vì Node.js chạy đơn luồng trên event loop (vòng lặp sự kiện), mở rộng một consumer group Node.js thường làm bằng cách chạy <strong>nhiều tiến trình hoặc nhiều container riêng</strong> (mỗi container 1 consumer) thay vì tạo 4 consumer trong cùng một tiến trình, để tác vụ CPU nặng hay dừng thu gom rác (GC) không kéo chậm tất cả partition cùng lúc (xem thêm ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>). Bên trong một tiến trình đang giữ nhiều partition, hãy để ý tuỳ chọn <code>partitionsConsumedConcurrently</code> của <code>consumer.run(...)</code>: mặc định là <code>1</code> (xử lý tuần tự từng partition); tăng con số này lên cho phép chạy song song các hàm I/O bất đồng bộ trên nhiều partition cùng lúc trong một process mà thứ tự bên trong từng partition vẫn giữ nguyên, còn trần song song tổng vẫn không vượt quá số partition. Đồng thời cần nói thẳng giới hạn assignor: <strong>KafkaJS chỉ có sẵn <code>PartitionAssigners.roundRobin</code> (kiểu eager — dừng cả nhóm)</strong> và không có sẵn bộ chia cooperative, nên lời khuyên "tránh <code>RoundRobinAssignor</code>, đổi sang <code>CooperativeStickyAssignor</code>" của Java không áp dụng trực tiếp được cho KafkaJS (nếu cần cooperative sticky trên Node.js, hãy xem <code>@confluentinc/kafka-javascript</code>).</p>

<h4>Lệnh CLI <code>kafka-consumer-groups.sh</code> kiểm tra phân chia trực tiếp</h4>
<pre><code class="language-bash"><span class="tok-comment"># 1. Tạo topic 4 partition để thử mở rộng 1 -&gt; 2 -&gt; 4 -&gt; 5 consumer</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.bookings --partitions 4 --replication-factor 1

<span class="tok-comment"># 2. Liệt kê tất cả consumer group đang có trên cụm</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --list

<span class="tok-comment"># 3. Xem offset, lag và chính xác CONSUMER-ID nào đang giữ từng partition</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --describe --group labflow.notify.v1

<span class="tok-comment"># 4. Xem MỌI thành viên (bao gồm cả thành viên đang NGỒI CHƠI với 0 partition!)</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --describe --group labflow.notify.v1 --members --verbose</code></pre>
<p>Khi chạy lệnh số 3 trên Docker Kafka ở máy bạn, hãy đọc các cột <code>GROUP</code>, <code>TOPIC</code>, <code>PARTITION</code>, <code>CURRENT-OFFSET</code>, <code>LOG-END-OFFSET</code>, <code>LAG</code>, <code>CONSUMER-ID</code>, <code>HOST</code> và <code>CLIENT-ID</code> — bạn sẽ thấy mỗi partition ứng với đúng một <code>CONSUMER-ID</code>. Giờ mở thêm consumer thứ 5 cho topic 4 partition đó rồi chạy lệnh số 4 (<code>--members --verbose</code>): soi hai cột <code>#PARTITIONS</code> và <code>ASSIGNMENT</code> — consumer thứ 5 sẽ hiện <code>0</code> và <code>-</code> (ngồi chơi hoàn toàn!). Nếu nghi ngờ hai dịch vụ lỡ dùng trùng <code>group.id</code>, chỉ cần chạy lệnh số 3 và soi cột <code>CLIENT-ID</code> cùng <code>HOST</code> là tóm gọn ngay "kẻ lạ mặt" đang chui vào nhóm.</p>

<h3>6. "Nếu… thì sao", sự cố thật, tình huống cuongthai.com và góc kẻ xấu</h3>
<p>Kiểm lại độ chắc của mô hình tư duy qua 4 tình huống "nếu… thì sao" rất hay gặp khi làm đồ án nhóm hay đi thực tập:</p>
<ol>
  <li><strong>Nếu một dịch vụ phân tích mới tinh cần đọc bù 5 ngày sự kiện <code>labflow.bookings</code> mà không ảnh hưởng luồng thông báo production thì sao?</strong> Cấp cho nó một <code>group.id</code> hoàn toàn mới (ví dụ <code>labflow.analytics-backfill.v1</code>) kèm <code>auto.offset.reset=earliest</code>. Vì retention mặc định giữ 7 ngày (<code>log.retention.hours=168</code>), nó đọc trọn 5 ngày gọn gàng trong khi <code>labflow.notify.v1</code> vẫn chạy bình thường.</li>
  <li><strong>Nếu 1 trong 4 container gửi thông báo bất ngờ chết đứng (OOM kill / <code>SIGKILL</code>) thì sao?</strong> Không consumer nào khác được phép đụng vào partition của container chết đó cho tới khi Group Coordinator chờ hết <code>session.timeout.ms</code> (mặc định <code>45000</code> ms) rồi kích hoạt rebalance, giao partition mồ côi sang cho 1 trong 3 container còn sống. (Ngược lại, nếu process Java còn sống nhưng bị kẹt không gọi <code>poll()</code>, luồng nền vẫn gửi heartbeat nên phiên không hết hạn — nó chỉ bị loại khi quá <code>max.poll.interval.ms</code> = <code>300000</code> ms, xem kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>.)</li>
  <li><strong>Nếu học kỳ sau 4 partition không còn đủ tải — có tăng <code>labflow.bookings</code> từ 4 lên 12 partition được không?</strong> Kafka cho phép <em>tăng</em> số partition (nhưng không bao giờ giảm được — <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>), <strong>tuy nhiên</strong> có <em>hai</em> rủi ro lớn: (1) Hãy nhớ <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>: đổi <code>P</code> làm đổi kết quả <code>murmur2(key) % P</code>, nên sự kiện mới của key cũ như <code>LAB-A1</code> sẽ rơi sang partition mới trong khi sự kiện cũ của nó vẫn đang xử lý ở partition cũ — làm gãy thứ tự theo key trong giai đoạn chuyển tiếp (và mọi trạng thái bị ghi sai thứ tự trong lúc đó sẽ <em>không</em> tự khỏi sau này); (2) <strong>Nguy cơ mất tin âm thầm</strong>: với mặc định <code>auto.offset.reset=latest</code>, bất kỳ bản ghi nào producer ghi vào các partition mới <em>trước khi</em> consumer kịp phát hiện và nhận phân chia partition mới đó sẽ bị bỏ qua hoàn toàn! <em>Cách phòng mất tin:</em> để nhóm dùng <code>auto.offset.reset=earliest</code>, hoặc đảm bảo consumer đã nhận phân chia các partition mới trước khi producer ghi dữ liệu vào đó.</li>
  <li><strong>Nếu topic có 6 partition còn nhóm có 4 consumer — cả 4 consumer có xong việc cùng lúc không?</strong> Không! Hai consumer phải ôm 2 partition mỗi người còn hai consumer kia chỉ ôm 1 partition. Hai người ôm 2 partition gánh tải gấp đôi và quyết định thời gian hoàn thành cả nhóm (chạy thử <code>PARTITIONS=6</code> ở Demo 1 trong phần Thực hành bạn sẽ thấy <code>4 consumer = 8 tick</code> còn <code>6 consumer = 4 tick</code>!).</li>
</ol>

<p><strong>Sự cố thực tế từ bài viết kỹ thuật chính thống:</strong></p>
<ul>
  <li><strong>Cloudflare (24/01/2023)</strong> — trong bài <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare mô tả hệ quả nhức nhối của chính quy tắc "mỗi partition một consumer" trên Kubernetes. Khi một pod consumer bị kẹt bên trong nhưng vẫn giữ kết nối TCP tới broker, bộ kiểm tra sống (liveness probe) kiểu cũ vẫn báo nó "khoẻ". Do cơ chế sở hữu độc quyền partition trong nhóm, <strong>không một pod khoẻ mạnh nào khác được phép đụng vào các partition mà pod kẹt đang ôm</strong> — kết quả là lag của riêng những partition đó leo thang vô hạn dù các pod khác vẫn chạy bình thường. Cloudflare đã đổi sang theo dõi xem offset đã commit / lag có thật sự tiến lên hay không để Kubernetes tự khởi động lại pod bị kẹt và trả partition về cho nhóm chia lại.</li>
</ul>

<div class="note-ct"><strong>Liên hệ thật với <code>cuongthai.com</code> (03/07/2026, 06/07/2026 &amp; 19–20/08/2026):</strong> Trên <code>cuongthai.com</code>, hai quy trình deploy tự chạy khi push đã đua nhau làm feed trả lỗi 500 và container chết <code>Exited (137)</code> + container mồ côi; còn ngày 19–20/08/2026, nhiều phiên phát hành app desktop chạy chồng lên nhau đã tăng số phiên bản 11 lần trong 4,5 giờ và dựng đè cùng một bản phát hành hai lượt chỉ vì không có cơ chế chốt "duy nhất một chủ sở hữu". Mô hình sở hữu độc quyền partition của Kafka ngăn tranh chấp ở luồng chạy bình thường bằng cách <strong>giao mỗi partition cho tối đa MỘT consumer trong nhóm tại một thời điểm</strong> — nhưng lưu ý quyền độc quyền này chỉ nằm ở khâu <em>giao partition</em>: nếu một consumer bị đá khỏi nhóm (treo, dừng GC dài hay quá <code>max.poll.interval.ms</code>), nó vẫn có thể xử lý nốt lô cũ trong khi chủ mới đọc lại từ offset đã commit, gây trùng và chạy song song. Vì vậy consumer ngoài đời vẫn bắt buộc phải thiết kế <strong>idempotent (luỹ đẳng)</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>). Cơ chế thu hồi quyền khi hết hạn cũng tinh vi hơn bộ quét lease 60 giây của CT Work: nếu process chết hoặc mất kết nối khiến mất heartbeat thì broker cho hết hạn theo <code>session.timeout.ms</code> (mặc định <code>45</code> giây). Vì client Java gửi heartbeat trên <strong>luồng nền</strong>, một consumer còn sống nhưng xử lý bị kẹt sẽ <em>không</em> làm hết session — nó chỉ bị loại khỏi nhóm khi không gọi <code>poll()</code> quá <code>max.poll.interval.ms</code> (mặc định <code>300000</code> ms = 5 phút, xem chi tiết ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>; lưu ý <strong>KafkaJS không có tuỳ chọn <code>max.poll.interval.ms</code> này</strong>).</div>

<div class="callout danger"><p><strong>Góc nhìn kẻ xấu (kịch bản giả định — không gán cho công ty có tên):</strong> Kẻ tấn công hoặc một dịch vụ nội bộ cấu hình ẩu có thể lợi dụng cơ chế Consumer Group ra sao nếu cụm Kafka mở toang không bảo mật?</p>
<ul>
  <li><strong>Chiếm đoạt nhóm / cướp partition (Rogue Group Hijacking):</strong> Nếu broker thiếu Kafka ACL chặn quyền <code>READ</code> trên tài nguyên <code>Group</code>, một tiến trình lạ chỉ cần gia nhập bằng đúng <code>group.id</code> production (<code>labflow.notify.v1</code>) là lập tức kích hoạt rebalance, cướp một phần partition, vứt bỏ hoặc đánh cắp dữ liệu rồi commit offset — bảng giám sát production vẫn báo <code>LAG = 0</code> trong khi khách hàng thật âm thầm mất sạch thông báo hay hoá đơn!</li>
  <li><strong>Đọc lén toàn bộ dữ liệu qua nhóm bóng ma (Shadow Group Exfiltration):</strong> Vì bất kỳ <code>group.id</code> mới nào cũng đọc được từ offset cũ nhất còn trên đĩa (mặc định khoảng 7 ngày, xoá theo segment) độc lập hoàn toàn mà không làm chậm nhóm production hay tạo bất kỳ gai nhọn nào trên biểu đồ lag, kẻ xấu lọt vào mạng nội bộ có thể tạo một <code>group.id</code> mới kèm <code>auto.offset.reset=earliest</code> để sao chép âm thầm toàn bộ dữ liệu cá nhân và đơn hàng còn trong cửa sổ lưu trữ.</li>
  <li><strong>Cách phòng:</strong> Bật mã hoá TLS (mã hoá đường truyền), xác thực SASL (xác thực danh tính) và phân quyền tối thiểu bằng <strong>Kafka ACL (danh sách kiểm soát quyền truy cập)</strong> khoá chặt từng dịch vụ chỉ được phép dùng đúng tiền tố <code>Topic</code> và <code>Group</code> của mình (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), cô lập mạng broker, và gắn cảnh báo khi xuất hiện <code>group.id</code> lạ hoặc số thành viên biến động bất thường.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Trong môi trường sản xuất thật, nhiều đội backend (ở các hệ thống ngân hàng, viễn thông, thương mại điện tử quy mô lớn) thường vận hành Consumer Group theo 5 kỷ luật rõ ràng:</p>
<ul>
  <li><strong>Quy ước đặt tên <code>group.id</code> gắn chủ sở hữu:</strong> Chuẩn hoá dạng <code>&lt;miền&gt;.&lt;tên-dịch-vụ&gt;.&lt;mục-đích&gt;.v1</code> trong template dự án và kiểm tra tự động trong CI để hai microservice không bao giờ vô tình dùng trùng <code>group.id</code>.</li>
  <li><strong>Khoá trần autoscale theo đúng số partition:</strong> Đặt trần Kubernetes HPA sao cho <code>maxReplicas × số consumer mỗi pod &lt;= số partition</code> (nhớ nhân hệ số <code>concurrency</code> nếu dùng Spring Boot, hoặc chỉ làm tròn lên có chủ ý nếu muốn giữ thêm pod dự phòng nóng) và quản lý số partition bằng Terraform/GitOps (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>) thay vì bấm tay trên UI; nhiều đội chọn số partition giàu ước số (như 6, 12, 24) để khi mở rộng 2 → 3 → 4 → 6 pod luôn chia chẵn không lệch tải.</li>
  <li><strong>Chuẩn hoá bộ phân chia trong thư viện chung (kèm quy trình chuyển đổi an toàn):</strong> Tránh dùng <code>RangeAssignor</code> trên các nhóm Java/Spring đọc nhiều topic; chuẩn hoá <code>CooperativeStickyAssignor</code> (giao thức classic) hoặc triển khai <code>group.protocol=consumer</code> trên Kafka 4.x. Khi chuyển một nhóm đang chạy chỉ có assignor eager, bắt buộc rolling deploy <strong>2 đợt</strong> (đợt 1 khai cả <code>CooperativeStickyAssignor</code> lẫn assignor cũ; đợt 2 gỡ assignor cũ) — hoặc 1 đợt gỡ <code>RangeAssignor</code> nếu đang dùng danh sách mặc định <code>[RangeAssignor, CooperativeStickyAssignor]</code> — để tránh lỗi <code>InconsistentGroupProtocolException</code>.</li>
  <li><strong>Giám sát lag theo từng partition và cảnh báo thành viên ngồi chơi:</strong> Đặt cảnh báo trên <em>lag lớn nhất của một partition đơn lẻ</em> (không chỉ cộng tổng cả nhóm) để bắt sớm hot partition hoặc một pod bị kẹt, kèm cảnh báo khi số consumer vượt quá số partition (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
  <li><strong>Khoá ACL theo nhóm và test nhiều consumer bằng Testcontainers trong CI:</strong> Gắn ACL giới hạn tiền tố <code>group.id</code> cho từng dịch vụ (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), và viết test tích hợp bằng Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) kiểm chứng hai nhóm nhận đủ bản sao độc lập còn hai consumer cùng nhóm chia partition không trùng bản ghi.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Một topic có 6 partition và một consumer group có 8 consumer instance. Các partition được chia thế nào và 2 consumer còn lại làm gì?</strong><br>
  <em>Trả lời mẫu:</em> Vì mỗi partition chỉ giao cho tối đa một consumer trong nhóm, 6 consumer sẽ mỗi người giữ 1 partition, còn 2 consumer dư ra nhận 0 partition — chúng ngồi chơi hoàn toàn (<code>IDLE</code>) ở trạng thái dự phòng nóng cho tới khi một trong 6 consumer đang chạy rời nhóm hoặc sập.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Thế nếu ta bật thêm một consumer group <em>thứ hai</em> gồm 4 consumer cùng đọc topic 6 partition đó thì sao?" → Nhóm thứ hai hoàn toàn độc lập với bộ offset riêng trong <code>__consumer_offsets</code>; 4 consumer của nó tự chia nhau cả 6 partition (2 người giữ 2 partition, 2 người giữ 1) mà không lấy bớt thứ gì của nhóm thứ nhất.<br>
  <em>Lỗi hay gặp:</em> Nói nhầm "Kafka tự chia đôi từng partition để cả 8 consumer đều có việc làm."</li>

  <li><strong>[Junior] Vì sao Kafka chỉ cho tối đa một consumer đọc một partition trong cùng nhóm, thay vì cho 10 consumer cùng kéo lẻ từng tin như BullMQ hay Redis Streams?</strong><br>
  <em>Trả lời mẫu:</em> Thứ nhất, quyền sở hữu độc quyền theo partition giúp bảo toàn thứ tự xử lý chặt chẽ cho mọi bản ghi cùng key rơi vào partition đó; nếu hai worker đọc song song cùng một partition thì tin sau có thể xử lý xong trước tin trước. Thứ hai, phía broker chỉ cần lưu đúng một con số committed offset cho mỗi <code>(group, topic, partition)</code> (độ phức tạp O(1)) thay vì quản lý danh sách tin đang chờ theo từng ID.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Nếu 6 consumer chạy hết công suất trên 6 partition mà vẫn không đuổi kịp tải thì bạn có những hướng xử lý thật nào?" → (1) Tối ưu hoặc gom lô các lệnh gọi DB/API chậm trong handler; (2) Tăng số partition của topic (có kế hoạch xử lý ảnh hưởng thứ tự theo key lúc chuyển đổi); hoặc (3) Chỉ khi nghiệp vụ không cần thứ tự theo key mới tách việc I/O cẩn thận đi kèm cơ chế quản lý offset chặt chẽ (Bài 3.3).<br>
  <em>Lỗi hay gặp:</em> Trả lời ngay "tăng số pod Kubernetes lên 20 là xong."</li>

  <li><strong>[1–2 năm] Một dịch vụ đăng ký đọc 4 topic (mỗi topic 4 partition) bằng 3 pod consumer dùng <code>RangeAssignor</code>, và một pod ăn CPU gần gấp đôi hai pod còn lại. Vì sao và chuyển đổi thế nào cho an toàn khi dịch vụ đang chạy?</strong><br>
  <em>Trả lời mẫu:</em> <code>RangeAssignor</code> chia riêng từng topic một: với 4 partition chia cho 3 consumer, thành viên đứng đầu khi sắp theo <code>member.id</code> (hoặc <code>group.instance.id</code>) nhận 2 partition còn hai người sau chỉ nhận 1. Cộng dồn qua 4 topic, thành viên đầu đó phải gánh tới <code>2 × 4 = 8</code> partition trong khi hai pod kia mỗi pod chỉ giữ <code>4</code> — nặng đúng gấp đôi. Để chuyển sang <code>CooperativeStickyAssignor</code> mà không gây lỗi <code>InconsistentGroupProtocolException</code> (mất giao thức chung lúc rolling deploy), phải triển khai <strong>2 đợt</strong>: đợt 1 khai cả <code>CooperativeStickyAssignor</code> lẫn assignor eager cũ, đợt 2 mới gỡ assignor cũ (nếu nhóm đang chạy danh sách mặc định Java <code>[RangeAssignor, CooperativeStickyAssignor]</code> thì chỉ cần 1 đợt gỡ <code>RangeAssignor</code>) — hoặc dùng <code>group.protocol=consumer</code> trên Kafka 4.x.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Nếu cả <code>RoundRobinAssignor</code> lẫn <code>CooperativeStickyAssignor</code> đều chia đều tổng số partition, vì sao vẫn ưu tiên <code>CooperativeStickyAssignor</code>?" → Khi một pod khởi động lại, <code>RoundRobinAssignor</code> đảo chủ phần lớn partition đang yên ổn và dùng kiểu thu hồi dừng cả nhóm (eager), trong khi <code>CooperativeStickyAssignor</code> chỉ chuyển đúng số partition tối thiểu và giữ cho các partition không đổi chủ tiếp tục đọc bình thường.<br>
  <em>Lỗi hay gặp:</em> Vội đổ lỗi cho hot key trước khi chạy <code>kafka-consumer-groups.sh --describe --members --verbose</code> để kiểm số partition thực tế của từng pod.</li>

  <li><strong>[3+ năm] Hai microservice độc lập bị deploy nhầm dùng chung một <code>group.id</code> trên topic <code>labflow.bookings</code>. Triệu chứng production trông ra sao, bạn khoanh vùng trong 2 phút bằng cách nào, và làm sao chặn triệt để ở tầm công ty?</strong><br>
  <em>Trả lời mẫu:</em> Cả hai dịch vụ đều âm thầm bị mất một nửa (hoặc một phần lớn) dữ liệu vì Kafka gộp chung chúng thành một nhóm rồi chia partition cho nhau — trong khi <code>LAG</code> trên bảng giám sát vẫn bằng <code>0</code> và không có lỗi nào trong log! Khoanh vùng trong 2 phút bằng lệnh <code>kafka-consumer-groups.sh --describe --group &lt;id&gt;</code>, soi cột <code>CLIENT-ID</code> và <code>HOST</code> sẽ thấy hai tên dịch vụ khác nhau đang đứng chung một nhóm. Chặn triệt để bằng quy ước đặt tên <code>group.id</code> theo dịch vụ kết hợp Kafka ACL trên tài nguyên <code>Group</code> để dịch vụ B không bao giờ có quyền gia nhập nhóm của dịch vụ A.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Giao thức consumer group mới ở Kafka 4.0 (<code>group.protocol=consumer</code>, KIP-848) thay đổi khâu phân chia partition thế nào so với giao thức classic?" → Thay vì bầu một Group Leader phía client tự tính bảng chia sau rào chắn <code>JoinGroup</code>/<code>SyncGroup</code> toàn nhóm, Group Coordinator phía broker tự tính toán phân chia và gửi cập nhật tăng dần tới từng thành viên.<br>
  <em>Lỗi hay gặp:</em> Tưởng rằng biểu đồ consumer lag sẽ báo đỏ ngay khi hai dịch vụ dùng trùng <code>group.id</code> — thực tế lag vẫn bằng 0 vì mọi partition đều đang có người đọc và commit!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Đụng trần và nhấc trần song song (Demo 1):</strong> Chạy <code>node chay/kafka-3-2-consumer-group/01-mo-phong-scale-va-consumer-thua.mjs</code> (mặc định <code>PARTITIONS=4</code>), sau đó chạy lại với <code>PARTITIONS=6 node chay/kafka-3-2-consumer-group/01-mo-phong-scale-va-consumer-thua.mjs</code>. So sánh Phần 1 ở mức <code>consumers=6</code> (số tick tụt từ <code>6</code> xuống <code>4</code>, số consumer ngồi chơi giảm từ <code>2</code> xuống <code>0</code>, thông lượng vọt lên <code>30.00/tick</code>) — đồng thời tự giải thích vì sao với <code>PARTITIONS=6</code>, mức <code>consumers=4</code> lại <em>chậm hơn</em> (<code>8 tick</code>, <code>15.00/tick</code>) so với khi chỉ có 4 partition, và vì sao Phần 2 (Hot Partition) vẫn kẹt cứng ở <code>15 tick</code> dù đã nâng lên <code>PARTITIONS=6</code>!</li>
    <li><strong>So độ lệch và độ xáo trộn giữa các Assignor (Demo 2):</strong> Chạy <code>node chay/kafka-3-2-consumer-group/02-mo-phong-bo-phan-chia-assignor.mjs</code> (mặc định <code>PARTITIONS_PER_TOPIC=4</code>), rồi chạy lại với <code>PARTITIONS_PER_TOPIC=5 node chay/kafka-3-2-consumer-group/02-mo-phong-bo-phan-chia-assignor.mjs</code>. Kiểm tra xem ở Phần A, <code>RangeAssignor</code> lệch thành <code>c1=6, c2=6, c3=3</code> (<code>độ lệch max-min=3</code>); còn ở Phần B (sau khi <code>c3</code> rời đi), <code>RangeAssignor</code> VẪN lệch (<code>c1=9, c2=6</code>) trong khi <code>StickyAssignor</code> cân bằng gọn (<code>c1=8, c2=7</code>) và chỉ phải chuyển chủ đúng <code>5</code> partition so với <code>9</code> của <code>RoundRobinAssignor</code>.</li>
    <li><strong>Tái hiện lỗi dùng trùng <code>group.id</code> trong im lặng (Demo 3):</strong> Chạy <code>node chay/kafka-3-2-consumer-group/03-mo-phong-nhieu-nhom-doc-doc-lap.mjs</code>. So sánh Kịch bản A với Kịch bản B và ghi nhớ vì sao Kịch bản B in <code>tổng lag=0</code> dù cả <code>notify-1</code> lẫn <code>analytics-1</code> đều bị bỏ sót tới <code>8/16</code> sự kiện.</li>
    <li><strong>(Tuỳ chọn trên Docker Kafka 4.4.0 Bài 0.2 ở máy bạn):</strong> Tạo topic <code>labflow.bookings</code> với 4 partition bằng lệnh <code>kafka-topics.sh</code> ở Mục 5, mở 5 cửa sổ terminal cùng chạy <code>docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic labflow.bookings --group labflow.notify.v1</code> (hoặc chạy mã Node.js/Java), rồi ở cửa sổ thứ 6 chạy <code>docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group labflow.notify.v1 --members --verbose</code> để tận mắt thấy 1 consumer mang <code>0</code> partition (<code>-</code>). Nhấn <code>Ctrl+C</code> tắt một consumer đang hoạt động rồi chạy lại <code>--members --verbose</code> để thấy consumer dự phòng lập tức tiếp quản partition vừa trống!</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba tệp mô phỏng chạy sạch trên máy bạn; Demo 1 với <code>PARTITIONS=6</code> in đúng <code>consumers=6 | hoạt động=6 | ngồi chơi=0 | số tick xong=4 | thông lượng=30.00/tick</code> ở Phần 1 và <code>số tick xong=15 | thông lượng=8.00/tick</code> ở Phần 2; Demo 2 với <code>PARTITIONS_PER_TOPIC=5</code> in đúng <code>StickyAssignor       | c1=8, c2=7 | giữ nguyên=10 | phải chuyển chủ=5</code> ở Phần B; và Demo 3 in <code>bỏ sót=8</code> cho cả hai dịch vụ kèm <code>tổng lag=0</code> ở Kịch bản B.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Consumer Group (Nhóm tiêu thụ)</span><span class="v">Một tổ các tiến trình consumer mang chung <code>group.id</code>, chia nhau các partition của topic để xử lý song song.</span></div>
  <div class="kv"><span class="k">Exclusive Partition Ownership (Sở hữu độc quyền partition)</span><span class="v">Quy tắc mỗi partition chỉ giao cho tối đa MỘT consumer trong cùng một nhóm tại một thời điểm, giúp bảo toàn thứ tự trong partition.</span></div>
  <div class="kv"><span class="k">Idle Consumer (Consumer ngồi chơi / dự phòng nóng)</span><span class="v">Consumer dư ra khi số thành viên lớn hơn số partition (<code>C &gt; P</code>); không nhận partition nào cho tới khi thành viên khác rời nhóm.</span></div>
  <div class="kv"><span class="k">Group Coordinator (Bộ điều phối nhóm)</span><span class="v">Broker phụ trách quản lý danh sách thành viên, nhịp tim heartbeat, lưu offset và điều phối rebalance cho một <code>group.id</code>.</span></div>
  <div class="kv"><span class="k">PartitionAssignor (Bộ phân chia partition)</span><span class="v">Thuật toán gán partition cho từng thành viên (classic: <code>Range</code>, <code>RoundRobin</code>, <code>Sticky</code>, <code>CooperativeSticky</code>; Kafka 4.0+ phía server: <code>group.protocol=consumer</code>).</span></div>
  <div class="kv"><span class="k">RangeAssignor vs. StickyAssignor (Chia theo dải vs. Chia bám chủ cũ)</span><span class="v"><code>Range</code> chia rời từng topic (làm consumer đầu gánh dư tải nhiều topic); <code>Sticky</code> chia đều tổng số đồng thời giảm tối đa số partition đổi chủ.</span></div>
  <div class="kv"><span class="k">__consumer_offsets (Topic lưu vị trí đọc nội bộ)</span><span class="v">Topic nội bộ dạng compacted của Kafka lưu offset đã commit độc lập cho từng bộ ba <code>(group.id, topic, partition)</code>.</span></div>
  <div class="kv"><span class="k">Independent Fan-Out (Toả ra nhiều nhóm độc lập)</span><span class="v">Nhiều nhóm mang <code>group.id</code> khác nhau cùng đọc một topic ở tốc độ và vị trí riêng mà không xoá dữ liệu hay chặn lẫn nhau.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Trong cùng một Consumer Group, <strong>mỗi partition được giao cho tối đa MỘT consumer đang hoạt động</strong> — nhờ đó giữ chặt thứ tự theo key trong partition và giữ sổ sách offset phía broker gọn ở mức O(1), khác hẳn hàng đợi chia từng việc lẻ hay Redis Streams PEL (nhưng consumer vẫn cần thiết kế <strong>idempotent</strong> phòng khi consumer bị đá khỏi nhóm xử lý nốt lô cũ song song với chủ mới).</li>
  <li>Thêm consumer giúp tăng thông lượng tuyến tính chỉ tới trần <strong><code>số consumer = số partition</code></strong> (khoá HPA theo <code>maxReplicas × số consumer mỗi pod &lt;= số partition</code>); vượt quá trần đó consumer thừa sẽ ngồi chơi (<code>IDLE</code>), còn nếu dính hot partition thì cả nhóm vẫn bị nghẽn theo một consumer duy nhất.</li>
  <li>Ở giao thức classic (vẫn là mặc định <code>group.protocol=classic</code> trên Java), việc chia partition do <strong>Group Coordinator</strong> điều phối và Group Leader phía client tính toán qua <code>PartitionAssignor</code> (từ Kafka 4.0 có thêm giao thức phía server <code>group.protocol=consumer</code> theo KIP-848 lên GA).</li>
  <li>Trên client Java, danh sách mặc định <code>[RangeAssignor, CooperativeStickyAssignor]</code> thực tế chạy <code>RangeAssignor</code> trước — tránh dùng cho nhóm nhiều topic và chuyển an toàn sang <code>CooperativeStickyAssignor</code> (rolling deploy 2 đợt từ nhóm eager, hoặc 1 đợt gỡ <code>RangeAssignor</code> nếu đang dùng mặc định; lưu ý KafkaJS chỉ có sẵn <code>roundRobin</code> kiểu eager).</li>
  <li>Nhiều Consumer Group khác <code>group.id</code> đọc cùng một topic hoàn toàn độc lập ở tốc độ và offset riêng; ngược lại, hai dịch vụ dùng nhầm cùng một <code>group.id</code> sẽ âm thầm cướp partition của nhau trong khi biểu đồ lag vẫn báo <code>0</code>!</li>
  <li>Bước tiếp theo: sang <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a> để làm chủ <strong>commit offset</strong> (tự động vs thủ công, mất tin vs trùng tin khi sập giữa chừng), và <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a> để mổ xẻ <strong>rebalance</strong> cùng cách dập bão rebalance.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Consumer Groups &amp; Configs</span><span class="lc-sub">Tài liệu chuẩn về <code>group.id</code>, <code>partition.assignment.strategy</code>, <code>group.protocol</code> và cơ chế hoạt động của Consumer Group trên Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Tự động khởi động lại Kafka consumer bị kẹt (24/01/2023)</span><span class="lc-sub">Câu chuyện production thật về việc một pod bị kẹt làm đóng băng các partition nó sở hữu độc quyền trên Kubernetes và cách kiểm tiến độ offset để tự phục hồi.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Confluent — Khái niệm cốt lõi &amp; Consumer Group</span><span class="lc-sub">Giải thích trực quan cách mở rộng Consumer Group, nhiều nhóm đọc độc lập và cơ chế lưu offset.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức KafkaJS — Consumer Groups &amp; Partition Assigners</span><span class="lc-sub">Hướng dẫn API Node.js cho <code>groupId</code>, <code>partitionAssigners</code> và sự kiện <code>GROUP_JOIN</code>.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Spring for Apache Kafka</span><span class="lc-sub">Tham khảo chuẩn về <code>@KafkaListener</code>, tham số <code>concurrency</code> và cấu hình Consumer Group trong Spring Boot.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.3 — Committing offsets|||3.3 — Commit offset",
      slug: "kafka-3-3-commit-offset",
      type: "LESSON",
      isFreePreview: true,
      description: "Làm chủ cơ chế commit offset trong Kafka: vì sao committed offset là vị trí KẾ TIẾP sẽ đọc, bẫy của auto-commit (mất tin và trùng tin), so sánh commit trước hay sau khi xử lý, commitSync/commitAsync/mẫu Hybrid, mã Java/Spring/KafkaJS và lệnh CLI kiểm tra/đặt lại offset.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3 · Consumers and consumer groups</span>
<h2>Committing an offset moves your bookmark to the NEXT record — commit too early and you lose data, commit too late and you process duplicates</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>, you scaled LabFlow's notification and billing consumers horizontally by dividing partitions across a Consumer Group. Now imagine a real deployment night on your VPS or Kubernetes cluster: halfway through processing a batch of <code>labflow.penalties</code> events (50,000 VND late-return fines), one consumer pod gets killed by OOM (<code>SIGKILL</code>) or swapped out during a deploy. When another consumer takes over that partition seconds later, how does it know which line of the logbook to resume from — without skipping unpaid fines or charging students twice? The answer is <strong>offset committing</strong>. In this lesson you will master what a committed offset actually points to (always the <em>next</em> record), why Kafka's default auto-commit can cause <em>both</em> duplicates and silent data loss, the fundamental tradeoff between committing before vs. after processing, how <code>commitSync()</code>, <code>commitAsync()</code>, and the production Hybrid pattern work, and how to write safe manual-commit consumers in Java, Spring Kafka, and Node.js (KafkaJS).</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Redis — Lesson 8.4 (When a worker dies: reclaiming work, retries and dead-letter)</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Queues &amp; Background Jobs — Lesson 3.1 (At-least-once delivery explained)</a>: how per-message brokers track every individual unacknowledged ID in a Pending Entries List (PEL) requiring explicit per-entry <code>XACK</code> plus a background sweeper (<code>XAUTOCLAIM</code>) to rescue abandoned jobs. This lesson does NOT repeat those mechanics — we focus entirely on <strong>Apache Kafka's</strong> single-cursor model: storing ONE integer offset per <code>(group.id, topic, partition)</code> in <code>__consumer_offsets</code>, auto-commit vs. manual commit, commit-before vs. commit-after processing, and safe shutdown commits.</p></div>

<h3>1. What a committed offset really is — the "NEXT offset" rule and the 5 positions on a partition</h3>
<p>Return to our shift-logbook analogy from <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a>. Imagine you are a lab clerk reading through notebook volume <code>P0</code> line by line: you finish handling lines <code>0</code>, <code>1</code>, <code>2</code>, <code>3</code>, and <code>4</code>. Before going home, you clip a <strong>bookmark</strong> into the notebook so the next clerk knows where to start. That bookmark is a <strong>committed offset</strong>.</p>
<p>Here is the rule that trips up thousands of engineers in their first Kafka project: <strong>a committed offset is NOT the last record you processed — it is the offset of the NEXT record the group should read.</strong></p>
<ul>
  <li>If you just finished processing offsets <code>0, 1, 2, 3, 4</code>, you must commit <strong><code>5</code></strong> (<code>lastProcessedOffset + 1</code>).</li>
  <li>When a replacement consumer starts up and fetches the group's committed offset from the broker, Kafka hands it <code>5</code> and begins delivering from offset <code>5</code> onward.</li>
  <li><strong>No selective (per-message) ACK:</strong> Unlike Redis Streams (<code>XACK</code>) or RabbitMQ, Kafka's broker does NOT track individual message IDs. For each <code>(group.id, topic, partition)</code>, the Group Coordinator stores just <strong>one integer</strong> inside the internal compacted topic <code>__consumer_offsets</code> (introduced in Kafka 0.9). Committing <code>5</code> tells Kafka: <em>"everything from 0 through 4 is done — move the bookmark straight to 5."</em> You cannot acknowledge record <code>5</code> while leaving record <code>3</code> unacknowledged!</li>
</ul>

<p>To read dashboards and debug consumer incidents without confusion, always distinguish the <strong>5 distinct positions</strong> on a single partition's offset axis:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Log-Start Offset (oldest available on disk)</div><div class="lz-nsub">Starts at <code>0</code>, then moves forward whenever retention deletes expired segments (default <code>log.retention.hours=168</code> = 7 days).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Committed Offset (durable bookmark in <code>__consumer_offsets</code>)</div><div class="lz-nsub">Saved on the broker per <code>(group.id, topic, partition)</code>. Survives consumer crashes and restarts (kept for <code>offsets.retention.minutes=10080</code> = 7 days after a group goes empty).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Current Position (in-memory cursor inside the consumer)</div><div class="lz-nsub">Advances immediately every time <code>poll()</code> fetches a batch into RAM — even before your code finishes processing it. <strong>Lost immediately if the process crashes.</strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">High Watermark (replicated ceiling for consumers)</div><div class="lz-nsub">Offset immediately AFTER the last record safely replicated across all In-Sync Replicas (<a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>). Consumers can only read records with <code>offset &lt; HW</code> (for example, if offsets <code>0..4</code> are replicated to all ISR, <code>HW = 5</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Log-End Offset / LEO (next offset the leader will write)</div><div class="lz-nsub">The tip of the leader partition. <strong>Consumer Lag = <code>Log-End Offset − Committed Offset</code></strong> — notice lag measures how far behind the <em>committed</em> bookmark is, not the in-memory position!</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Two classic manual-commit bugs: forgetting <code>+ 1</code> (off-by-one) and committing out-of-order from concurrent workers.</strong> First, when you call Java's no-arg <code>consumer.commitSync()</code>, Kafka automatically commits <code>lastFetchedOffset + 1</code>. However, the moment you switch to committing a specific offset map — <code>commitSync(Map&lt;TopicPartition, OffsetAndMetadata&gt;)</code> in Java or <code>consumer.commitOffsets([...])</code> in KafkaJS — <strong>you</strong> must pass <code>record.offset() + 1</code> (in Node.js, prefer <code>(BigInt(message.offset) + 1n).toString()</code> so huge offsets never lose precision). Passing <code>record.offset()</code> causes the last record to be re-processed on every restart! Second, never fan out records <code>0..9</code> into <code>Promise.all()</code> or a thread pool and let whichever record finishes first commit <code>offset + 1</code>: if record <code>9</code> finishes first and commits <code>10</code>, then the pod crashes while record <code>3</code> is still running, records <code>3..8</code> are <strong>silently lost forever</strong> because Kafka's single cursor already jumped to <code>10</code>.</p></div>

<h3>2. Auto-commit (<code>enable.auto.commit=true</code>): how it really works — and why it causes BOTH duplicates and data loss</h3>
<p>In Apache Kafka 4.x, <strong><code>enable.auto.commit</code> defaults to <code>true</code></strong> and <strong><code>auto.commit.interval.ms</code> defaults to <code>5000</code> ms (5 seconds)</strong>. Because it works out of the box with zero extra code, almost every tutorial leaves it on. Yet understanding <em>exactly when</em> auto-commit fires is essential — because a widespread misconception leads straight to production outages.</p>
<p><strong>Misconception:</strong> "Kafka runs a background timer thread that commits offsets every 5 seconds while my code is running." <strong>Reality (Java <code>KafkaConsumer</code>):</strong> remember from <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Lesson 3.1</a> that <code>KafkaConsumer</code> is single-threaded for polling and committing. Auto-commit actually runs <strong>inside your calls to <code>poll()</code></strong> (and inside <code>close()</code>)! Each time you invoke <code>poll()</code>, the client checks whether at least <code>auto.commit.interval.ms</code> (5,000 ms) has elapsed since the previous commit. If yes, it commits the <strong>highest offset returned by the PREVIOUS <code>poll()</code></strong> (<code>previousLastOffset + 1</code>) before fetching the next batch.</p>
<p><em>Important note for Node.js (KafkaJS):</em> KafkaJS also defaults to <code>autoCommit: true</code> with <code>autoCommitInterval: null</code> and <code>autoCommitThreshold: null</code>, yet its commit point is still NOT per-message. Under the hood, after each <code>eachMessage</code> returns, KafkaJS only <strong>resolves</strong> that offset in RAM; the actual offset commit to the broker happens <strong>at the end of the fetched batch</strong> (or if the handler throws an error, committing the offsets resolved prior to the failure). Consequently, a <code>SIGKILL</code> mid-batch still replays the entire already-processed portion of that batch! Setting <code>autoCommitInterval</code> or <code>autoCommitThreshold</code> only allows <strong>additional</strong> commits mid-batch (with <code>eachMessage</code>) once enough time or enough resolved records have elapsed, so the duplicate window can actually narrow; the end-of-batch commit still runs as usual. And if your <code>eachMessage</code> handler fires off an async task without <code>await</code>, the offset is resolved prematurely in RAM and committed at the end of the batch — still causing silent data loss if the process crashes before that background task finishes!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0.0 s</span><span class="lz-t">poll() #1 fetches 0..4</span><span class="lz-d">In-memory <code>position</code> moves to <code>5</code>; broker <code>committed</code> is still <code>0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Path A (t = 3.0 s)</span><span class="lz-t">Crash before 5 s interval</span><span class="lz-d">Code finished processing <code>0..4</code>, then pod gets <code>SIGKILL</code> before the 5 s timer expires → broker still holds <code>0</code> → replacement consumer re-reads <code>0..4</code> (<strong>5 duplicates</strong>).</span></div>
  <div class="lz-step"><span class="lz-k">Path B (t = 5.0 s)</span><span class="lz-t">Async handoff + poll() #2</span><span class="lz-d">Code pushed <code>0..4</code> to an internal background queue and called <code>poll()</code> again at 5 s. Only <code>0, 1</code> finished, yet <code>poll()</code> auto-commits <code>5</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Path B (t = 5.2 s)</span><span class="lz-t">Crash loses RAM queue</span><span class="lz-d">Pod crashes; <code>2, 3, 4</code> evaporate from RAM while broker already moved bookmark to <code>5</code> → replacement skips straight to <code>5</code> (<strong>3 records lost forever</strong>).</span></div>
</div>

<p>Let's see both failures happen in real numbers with <strong>Demo 1</strong> (pure Node.js simulation, zero external packages):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-3-commit-offset/01-mo-phong-auto-commit-mat-va-trung.mjs</span>
<span class="tok-comment">// Run: node chay/kafka-3-3-commit-offset/01-mo-phong-auto-commit-mat-va-trung.mjs</span>
<span class="tok-comment">// Try changing interval: AUTO_COMMIT_MS=2000 node chay/kafka-3-3-commit-offset/01-mo-phong-auto-commit-mat-va-trung.mjs</span>

const AUTO_COMMIT_INTERVAL_MS = Math.max(500, Number(process.env.AUTO_COMMIT_MS ?? 5000));
const MAX_POLL_RECORDS = 5;
const TOTAL_RECORDS = 10;

<span class="tok-comment">// 1-partition log: labflow.bookings-P0 (offsets 0..9)</span>
const LOG = Array.from({ length: TOTAL_RECORDS }, (_, offset) =&gt; ({
  offset,
  eventId: &#96;BK-&#36;{String(offset + 1).padStart(3, '0')}&#96;,
  room: &#96;LAB-A&#36;{(offset % 3) + 1}&#96;,
}));

function makeBroker() {
  return {
    logEndOffset: LOG.length,
    committedOffset: 0, <span class="tok-comment">// NEXT offset to read in __consumer_offsets</span>
    commit(nextOffset) {
      this.committedOffset = nextOffset;
    },
    fetch(fromOffset, maxRecords) {
      return LOG.slice(fromOffset, fromOffset + maxRecords);
    },
  };
}

<span class="tok-comment">// Scenario A: Sync processing, consumer crashes BEFORE auto.commit.interval.ms elapses</span>
function runScenarioA() {
  const broker = makeBroker();
  const processedCounts = new Map();
  let nowMs = 0;
  let lastAutoCommitMs = 0;
  let position = broker.committedOffset; <span class="tok-comment">// in-memory cursor of consumer-1</span>

  <span class="tok-comment">// poll() #1 at t=0ms: fetches 0..4</span>
  const batch1 = broker.fetch(position, MAX_POLL_RECORDS);
  position += batch1.length; <span class="tok-comment">// RAM position = 5, broker committed still = 0</span>
  for (const r of batch1) {
    nowMs += 600; <span class="tok-comment">// 600ms per record -&gt; 5 records finish at t=3000ms</span>
    processedCounts.set(r.offset, (processedCounts.get(r.offset) ?? 0) + 1);
  }

  <span class="tok-comment">// Consumer-1 reaches next poll() at t=3000ms -&gt; checks auto-commit timer</span>
  const autoCommitTriggeredBeforeCrash = nowMs - lastAutoCommitMs &gt;= AUTO_COMMIT_INTERVAL_MS;
  if (autoCommitTriggeredBeforeCrash) {
    broker.commit(position);
    lastAutoCommitMs = nowMs;
  }
  const committedAtCrash = broker.committedOffset;

  <span class="tok-comment">// &gt;&gt;&gt; CRASH: Consumer-1 OOM-killed (SIGKILL) at t=3000ms! &lt;&lt;&lt;</span>
  <span class="tok-comment">// Consumer-2 takes over from broker's committedOffset</span>
  let pos2 = broker.committedOffset;
  while (pos2 &lt; broker.logEndOffset) {
    const batch = broker.fetch(pos2, MAX_POLL_RECORDS);
    pos2 += batch.length;
    for (const r of batch) {
      processedCounts.set(r.offset, (processedCounts.get(r.offset) ?? 0) + 1);
    }
    broker.commit(pos2);
  }

  const lost = LOG.filter((r) =&gt; !processedCounts.has(r.offset)).map((r) =&gt; r.offset);
  const dup = LOG.filter((r) =&gt; (processedCounts.get(r.offset) ?? 0) &gt; 1).map((r) =&gt; r.offset);
  const lag = broker.logEndOffset - broker.committedOffset;
  return { nowMs, committedAtCrash, autoCommitTriggeredBeforeCrash, lost, dup, lag };
}

<span class="tok-comment">// Scenario B: Async handoff to background queue + next poll() auto-commits BEFORE queue finishes</span>
function runScenarioB() {
  const broker = makeBroker();
  const processedCounts = new Map();
  let nowMs = 0;
  let lastAutoCommitMs = 0;
  let position = broker.committedOffset;

  <span class="tok-comment">// t=0ms: poll() #1 fetches 0..4 and hands all 5 off to an in-memory background queue</span>
  const batch1 = broker.fetch(position, MAX_POLL_RECORDS);
  position += batch1.length; <span class="tok-comment">// position = 5</span>
  const bgQueue = [...batch1];

  <span class="tok-comment">// 5000ms pass: slow background worker has only completed the first 2 records (0, 1)</span>
  nowMs = AUTO_COMMIT_INTERVAL_MS;
  for (let i = 0; i &lt; 2; i++) {
    const done = bgQueue.shift();
    processedCounts.set(done.offset, (processedCounts.get(done.offset) ?? 0) + 1);
  }

  <span class="tok-comment">// t=AUTO_COMMIT_INTERVAL_MS: poll() #2 fires!</span>
  <span class="tok-comment">// Java KafkaConsumer auto-commit sees interval elapsed -&gt; commits position=5 from previous poll!</span>
  if (nowMs - lastAutoCommitMs &gt;= AUTO_COMMIT_INTERVAL_MS) {
    broker.commit(position); <span class="tok-comment">// committedOffset jumps to 5 while 2, 3, 4 are still in RAM!</span>
    lastAutoCommitMs = nowMs;
  }
  const committedAtCrash = broker.committedOffset;
  const stillInRam = bgQueue.map((r) =&gt; r.offset);

  <span class="tok-comment">// &gt;&gt;&gt; CRASH: 200ms later, Consumer-1 dies! bgQueue (2, 3, 4) vanishes from RAM! &lt;&lt;&lt;</span>
  <span class="tok-comment">// Consumer-2 takes over and starts at broker.committedOffset (= 5)</span>
  let pos2 = broker.committedOffset;
  while (pos2 &lt; broker.logEndOffset) {
    const batch = broker.fetch(pos2, MAX_POLL_RECORDS);
    pos2 += batch.length;
    for (const r of batch) {
      processedCounts.set(r.offset, (processedCounts.get(r.offset) ?? 0) + 1);
    }
    broker.commit(pos2);
  }

  const lost = LOG.filter((r) =&gt; !processedCounts.has(r.offset)).map((r) =&gt; r.offset);
  const dup = LOG.filter((r) =&gt; (processedCounts.get(r.offset) ?? 0) &gt; 1).map((r) =&gt; r.offset);
  const lag = broker.logEndOffset - broker.committedOffset;
  return { nowMs, committedAtCrash, stillInRam, lost, dup, lag };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(
  &#96;Topic: labflow.bookings-P0 | tổng bản ghi=&#36;{TOTAL_RECORDS} (0..9) | max.poll.records=&#36;{MAX_POLL_RECORDS} | enable.auto.commit=true | auto.commit.interval.ms=&#36;{AUTO_COMMIT_INTERVAL_MS}&#96;
);

const a = runScenarioA();
console.log('&#92;n--- KỊCH BẢN A: Sập lúc t=3000ms sau khi xử lý xong lô 0..4 ---');
console.log(
  &#96;t=&#36;{a.nowMs}ms | đã kịp auto-commit=&#36;{a.autoCommitTriggeredBeforeCrash} | committed tại lúc sập=&#36;{a.committedAtCrash}&#96;
);
console.log(
  &#96;Kết quả sau khi consumer-2 chạy xong: mất=&#36;{a.lost.length} [&#36;{a.lost.join(',')}] | trùng=&#36;{a.dup.length} [&#36;{a.dup.join(',')}] | lag cuối=&#36;{a.lag}&#96;
);

const b = runScenarioB();
console.log(&#96;&#92;n--- KỊCH BẢN B: Giao nền + poll() lúc t=&#36;{b.nowMs}ms auto-commit trước khi xong ---&#96;);
console.log(
  &#96;t=&#36;{b.nowMs}ms | committed nhảy lên=&#36;{b.committedAtCrash} | vẫn kẹt trong RAM lúc sập=[&#36;{b.stillInRam.join(',')}]&#96;
);
console.log(
  &#96;Kết quả sau khi consumer-2 chạy xong: mất=&#36;{b.lost.length} [&#36;{b.lost.join(',')}] | trùng=&#36;{b.dup.length} [&#36;{b.dup.join(',')}] | lag cuối=&#36;{b.lag}&#96;
);</code></pre>
<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic counts on your machine too):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Topic: labflow.bookings-P0 | tổng bản ghi=10 (0..9) | max.poll.records=5 | enable.auto.commit=true | auto.commit.interval.ms=5000

--- KỊCH BẢN A: Sập lúc t=3000ms sau khi xử lý xong lô 0..4 ---
t=3000ms | đã kịp auto-commit=false | committed tại lúc sập=0
Kết quả sau khi consumer-2 chạy xong: mất=0 [] | trùng=5 [0,1,2,3,4] | lag cuối=0

--- KỊCH BẢN B: Giao nền + poll() lúc t=5000ms auto-commit trước khi xong ---
t=5000ms | committed nhảy lên=5 | vẫn kẹt trong RAM lúc sập=[2,3,4]
Kết quả sau khi consumer-2 chạy xong: mất=3 [2,3,4] | trùng=0 [] | lag cuối=0</div>
<p>Notice the most terrifying detail at the end of Scenario B: <strong><code>lag cuối=0</code>!</strong> Your Grafana dashboard stays bright green while 3 real LabFlow bookings (<code>2, 3, 4</code>) vanished silently with zero errors in any Kafka log. Even if you lower <code>auto.commit.interval.ms</code> from <code>5000</code> to <code>2000</code> (you will test this in Practice!), Scenario A's duplicate window shrinks — yet Scenario B <em>still</em> loses the exact same 3 records. That is why critical business consumers set <strong><code>enable.auto.commit=false</code></strong> and take explicit control of commit timing.</p>

<h3>3. Commit BEFORE vs. Commit AFTER processing: Lost vs. Duplicate</h3>
<p>Once you turn off auto-commit (<code>enable.auto.commit=false</code>), you face the most fundamental design choice in stream processing: <strong>should you commit the offset BEFORE executing your business logic, or AFTER?</strong> Because your database / email API and Kafka's <code>__consumer_offsets</code> are <em>two independent systems</em>, a crash can always strike in the millisecond between them — creating two opposite failure modes:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Choice 1</span><span class="lz-t">Commit BEFORE processing (At-Most-Once)</span><span class="lz-d"><code>poll()</code> → <code>commitSync(next)</code> → <strong>[CRASH HERE]</strong> → <code>process()</code> never finishes. Broker already moved bookmark forward ⇒ <strong>records LOST, 0 duplicates</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Choice 2</span><span class="lz-t">Commit AFTER processing (At-Least-Once)</span><span class="lz-d"><code>poll()</code> → <code>process()</code> writes DB/charges fine → <strong>[CRASH HERE]</strong> → <code>commitSync(next)</code> never sent. Broker bookmark stays behind ⇒ <strong>0 lost, records DUPLICATED</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Production Fix</span><span class="lz-t">Commit AFTER + Idempotent Consumer</span><span class="lz-d">Accept that Kafka will replay uncommitted records after a crash, and guard DB state changes with a deduplication key / <code>UNIQUE</code> constraint inside the <strong>same DB transaction</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>) ⇒ <strong>0 lost, 0 duplicate DB side effects</strong>. (External calls such as email/SMS or third-party payment gateways cannot share a DB transaction — they need a receiver-side idempotency key or the Outbox pattern, and still carry a duplicate window if the receiver does not support idempotency keys.)</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Strategy</th>
      <th>Delivery semantic</th>
      <th>On mid-batch crash</th>
      <th>Commit RPC cost</th>
      <th>When to use</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Commit <strong>BEFORE</strong> processing</td>
      <td><strong>At-most-once</strong> (0 or 1 time)</td>
      <td><strong>Data LOST</strong>, 0 duplicates</td>
      <td>Low (1 per batch)</td>
      <td>Loss-tolerant metrics, high-rate IoT sensor ticks, non-critical click analytics</td>
    </tr>
    <tr>
      <td>Commit <strong>AFTER batch</strong></td>
      <td><strong>At-least-once</strong> (1+ times)</td>
      <td>0 lost, up to <strong>1 full batch duplicated</strong></td>
      <td><strong>Low</strong> (1 per batch)</td>
      <td><strong>Industry default</strong> when paired with an idempotent consumer</td>
    </tr>
    <tr>
      <td>Commit <strong>AFTER each record</strong></td>
      <td><strong>At-least-once</strong> (tighter window)</td>
      <td>0 lost, at most <strong>1 record duplicated</strong></td>
      <td><strong>Very high</strong> (N RPCs per batch!)</td>
      <td>Only slow, low-throughput jobs (e.g., expensive PDF/video or external API calls)</td>
    </tr>
    <tr>
      <td>Commit <strong>AFTER batch + Idempotent</strong></td>
      <td>Effectively-once (within the same DB tx)</td>
      <td><strong>0 lost, 0 duplicate DB effects</strong></td>
      <td><strong>Low</strong> (1 per batch)</td>
      <td>DB-transactional state: billing ledger, lab fines, orders, inventory (<a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Ch. 4</a>). <em>External side effects (email/SMS, payment gateways)</em> need a receiver idempotency key or Outbox, and can still duplicate if the receiver lacks idempotency support</td>
    </tr>
  </tbody>
</table>

<p>Run <strong>Demo 2</strong> to compare all four strategies on LabFlow's late-return penalty topic (<code>labflow.penalties-P0</code>: 12 fines × 50,000 VND = <code>600,000 VND</code> expected revenue) when Consumer-1 crashes deterministically during Batch #2:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-3-commit-offset/02-mo-phong-commit-truoc-vs-sau-xu-ly.mjs</span>
<span class="tok-comment">// Run: node chay/kafka-3-3-commit-offset/02-mo-phong-commit-truoc-vs-sau-xu-ly.mjs</span>
<span class="tok-comment">// Try changing batch size: BATCH_SIZE=6 node chay/kafka-3-3-commit-offset/02-mo-phong-commit-truoc-vs-sau-xu-ly.mjs</span>

const TOTAL_RECORDS = 12;
const BATCH_SIZE = Math.max(2, Math.min(TOTAL_RECORDS, Number(process.env.BATCH_SIZE ?? 4)));
const PENALTY_VND = 50000; <span class="tok-comment">// each late equipment return penalty = 50,000 VND</span>

const LOG = Array.from({ length: TOTAL_RECORDS }, (_, offset) =&gt; ({
  offset,
  eventId: &#96;PEN-&#36;{String(offset + 1).padStart(3, '0')}&#96;,
  amountVnd: PENALTY_VND,
}));

function runMode(mode) {
  let committedOffset = 0; <span class="tok-comment">// stored on broker (__consumer_offsets)</span>
  let commitRpcs = 0;
  let crashedOnce = false;
  let totalChargedVnd = 0;
  const dbProcessedIds = new Set(); <span class="tok-comment">// used only by idempotent mode (Chapter 4 preview)</span>
  const effectCounts = new Map(); <span class="tok-comment">// actual side-effect count per offset</span>

  function applySideEffect(rec, idempotent) {
    if (idempotent &amp;&amp; dbProcessedIds.has(rec.eventId)) {
      return; <span class="tok-comment">// already applied -&gt; skip duplicate side effect</span>
    }
    if (idempotent) dbProcessedIds.add(rec.eventId);
    totalChargedVnd += rec.amountVnd;
    effectCounts.set(rec.offset, (effectCounts.get(rec.offset) ?? 0) + 1);
  }

  function commit(nextOffset) {
    committedOffset = nextOffset;
    commitRpcs++;
  }

  <span class="tok-comment">// Lifecycle: Consumer-1 runs -&gt; crashes in Batch #2 -&gt; Consumer-2 takes over</span>
  for (let worker = 1; worker &lt;= 2; worker++) {
    let pos = committedOffset;
    let batchNo = 0;
    while (pos &lt; LOG.length) {
      batchNo++;
      const batch = LOG.slice(pos, pos + BATCH_SIZE);
      pos += batch.length;
      const isSecondBatchOfWorker1 = worker === 1 &amp;&amp; batchNo === 2 &amp;&amp; !crashedOnce;

      if (mode === 'COMMIT_BEFORE') {
        <span class="tok-comment">// 1. Commit BEFORE processing (At-most-once)</span>
        commit(batch[batch.length - 1].offset + 1);
        for (let i = 0; i &lt; batch.length; i++) {
          applySideEffect(batch[i], false);
          if (isSecondBatchOfWorker1 &amp;&amp; i === 1) {
            crashedOnce = true; <span class="tok-comment">// crashes mid-batch after only 2 records!</span>
            break;
          }
        }
        if (crashedOnce &amp;&amp; worker === 1) break;
      } else if (mode === 'COMMIT_AFTER_BATCH' || mode === 'COMMIT_AFTER_BATCH_IDEMPOTENT') {
        <span class="tok-comment">// 2 &amp; 4. Process full batch FIRST, commit AFTER (At-least-once)</span>
        const idempotent = mode === 'COMMIT_AFTER_BATCH_IDEMPOTENT';
        for (const rec of batch) {
          applySideEffect(rec, idempotent);
        }
        if (isSecondBatchOfWorker1) {
          <span class="tok-comment">// Crashes RIGHT AFTER writing batch to DB, BEFORE commitSync() reaches broker!</span>
          crashedOnce = true;
          break;
        }
        commit(batch[batch.length - 1].offset + 1);
      } else if (mode === 'COMMIT_PER_RECORD') {
        <span class="tok-comment">// 3. Commit AFTER EACH record (fine-grained At-least-once)</span>
        for (let i = 0; i &lt; batch.length; i++) {
          applySideEffect(batch[i], false);
          if (isSecondBatchOfWorker1 &amp;&amp; i === 1) {
            <span class="tok-comment">// Crashes right after record #2 of batch 2, BEFORE committing it!</span>
            crashedOnce = true;
            break;
          }
          commit(batch[i].offset + 1);
        }
        if (crashedOnce &amp;&amp; worker === 1) break;
      }
    }
  }

  const lost = LOG.filter((r) =&gt; !effectCounts.has(r.offset)).map((r) =&gt; r.offset);
  const dup = LOG.filter((r) =&gt; (effectCounts.get(r.offset) ?? 0) &gt; 1).map((r) =&gt; r.offset);
  const expectedVnd = TOTAL_RECORDS * PENALTY_VND;
  return {
    mode,
    lost,
    dup,
    commitRpcs,
    totalChargedVnd,
    diffVnd: totalChargedVnd - expectedVnd,
    finalCommitted: committedOffset,
  };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(
  &#96;Topic: labflow.penalties-P0 | tổng phiếu phạt=&#36;{TOTAL_RECORDS} × &#36;{PENALTY_VND}đ = &#36;{TOTAL_RECORDS * PENALTY_VND}đ | cỡ lô=&#36;{BATCH_SIZE}&#96;
);

const modes = [
  ['COMMIT_BEFORE', '1. Commit TRƯỚC xử lý (At-most-once)'],
  ['COMMIT_AFTER_BATCH', '2. Commit SAU cả lô (At-least-once)'],
  ['COMMIT_PER_RECORD', '3. Commit SAU từng bản ghi (At-least-once mịn)'],
  ['COMMIT_AFTER_BATCH_IDEMPOTENT', '4. Commit SAU cả lô + Consumer Idempotent (mở đường Ch.4)'],
];

for (const [key, label] of modes) {
  const r = runMode(key);
  console.log(&#96;&#92;n&#36;{label}&#96;);
  console.log(
    &#96;  mất=&#36;{r.lost.length} [&#36;{r.lost.join(',')}] | trùng tác dụng=&#36;{r.dup.length} [&#36;{r.dup.join(',')}] | số lần commit RPC=&#36;{r.commitRpcs} | committed cuối=&#36;{r.finalCommitted}&#96;
  );
  console.log(
    &#96;  tổng tiền thu=&#36;{r.totalChargedVnd}đ (lệch chuẩn=&#36;{r.diffVnd &gt;= 0 ? '+' : ''}&#36;{r.diffVnd}đ)&#96;
  );
}</code></pre>
<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic counts on your machine too):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Topic: labflow.penalties-P0 | tổng phiếu phạt=12 × 50000đ = 600000đ | cỡ lô=4

1. Commit TRƯỚC xử lý (At-most-once)
  mất=2 [6,7] | trùng tác dụng=0 [] | số lần commit RPC=3 | committed cuối=12
  tổng tiền thu=500000đ (lệch chuẩn=-100000đ)

2. Commit SAU cả lô (At-least-once)
  mất=0 [] | trùng tác dụng=4 [4,5,6,7] | số lần commit RPC=3 | committed cuối=12
  tổng tiền thu=800000đ (lệch chuẩn=+200000đ)

3. Commit SAU từng bản ghi (At-least-once mịn)
  mất=0 [] | trùng tác dụng=1 [5] | số lần commit RPC=12 | committed cuối=12
  tổng tiền thu=650000đ (lệch chuẩn=+50000đ)

4. Commit SAU cả lô + Consumer Idempotent (mở đường Ch.4)
  mất=0 [] | trùng tác dụng=0 [] | số lần commit RPC=3 | committed cuối=12
  tổng tiền thu=600000đ (lệch chuẩn=+0đ)</div>
<p>Look closely at those four blocks — they tell the entire story of Kafka consumer reliability:</p>
<ul>
  <li><strong>Mode 1 (Commit BEFORE):</strong> LabFlow loses <code>100,000 VND</code> permanently (offsets <code>6, 7</code> skipped) and <code>committed cuối=12</code> looks totally normal.</li>
  <li><strong>Mode 2 (Commit AFTER batch):</strong> Zero lost, but 4 students get double-charged (<code>+200,000 VND</code> overcharge) if the handler is not idempotent.</li>
  <li><strong>Mode 3 (Commit PER record):</strong> Shrinks the duplicate window from 4 down to <strong>1</strong> — NOT zero! You can <em>still</em> crash between charging record <code>5</code> and committing <code>6</code>, AND you paid <strong>4× more commit RPCs</strong> (<code>12</code> vs. <code>3</code>).</li>
  <li><strong>Mode 4 (Commit AFTER batch + Idempotent):</strong> Only <code>3</code> commit RPCs, <strong>0 lost</strong>, <strong>0 duplicate charges</strong>, exact <code>600,000 VND</code> revenue! We will build real PostgreSQL-backed idempotent consumers (<code>UNIQUE</code> constraint / UPSERT) in <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a> and explore Kafka's own transactions (limited to Kafka-to-Kafka pipelines) in <a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>commitSync()</code> after every single record on a high-throughput topic thinking it guarantees "exactly-once".</strong> First, as Mode 3 proved above, per-record commit does <em>not</em> eliminate duplicates (a crash right before the commit still duplicates 1 record). Second, every <code>commitSync()</code> sends a synchronous network request to the Group Coordinator, appends a record to <code>__consumer_offsets</code>, and waits for ISR replication before your consumer can move to the next record! <em>Quick back-of-the-envelope estimate (assumptions: 2 ms RTT per <code>commitSync()</code> on a single partition):</em> committing per record caps one consumer at roughly <code>1000 ms / 2 ms = 500 records/sec</code> — even if your CPU could handle 20,000/sec! <em>How to avoid:</em> commit once per batch (or every N records / T milliseconds) and pair it with idempotency; reserve per-record commits strictly for low-volume, slow external workflows.</p></div>

<h3>4. Manual commit APIs: <code>commitSync()</code>, <code>commitAsync()</code>, why async never retries, and the Hybrid pattern</h3>
<p>In Java's <code>KafkaConsumer</code> (with <code>enable.auto.commit=false</code>), you have two core commit methods — and understanding why they behave differently is one of the highest-signal Kafka topics in backend interviews:</p>

<table>
  <thead>
    <tr>
      <th>Method</th>
      <th>Blocking?</th>
      <th>Automatic retry on transient error?</th>
      <th>Throughput impact</th>
      <th>Best role</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>commitSync()</code></td>
      <td><strong>Yes</strong> — blocks thread until broker replies (or times out)</td>
      <td><strong>Yes</strong> — retries retriable errors (e.g., Coordinator moving) until success or timeout</td>
      <td>Lower (adds 1 network RTT per batch)</td>
      <td>Final commit on shutdown (<code>finally</code>), inside <code>onPartitionsRevoked()</code>, or modest-throughput loops where simplicity wins</td>
    </tr>
    <tr>
      <td><code>commitAsync()</code></td>
      <td><strong>No</strong> — sends request asynchronously and returns immediately</td>
      <td><strong>NO!</strong> Fires once; invokes optional <code>OffsetCommitCallback</code> on completion/failure</td>
      <td><strong>High</strong> — consumer immediately starts next <code>poll()</code></td>
      <td>Inside the hot <code>poll()</code> loop of high-throughput consumers</td>
    </tr>
    <tr>
      <td><strong>Hybrid Pattern</strong></td>
      <td>Non-blocking in loop; blocking only on revoke/shutdown</td>
      <td>Next batch supersedes transient loop errors; final <code>commitSync()</code> retries cleanly</td>
      <td><strong>High</strong></td>
      <td><strong>Gold standard</strong> in production Java consumers</td>
    </tr>
  </tbody>
</table>

<p><strong>Why does <code>commitAsync()</code> intentionally NOT retry?</strong> Suppose Batch 1 (offsets <code>0..4</code>) calls <code>commitAsync(5)</code> and hits a brief network blip. Without blocking, your loop immediately processes Batch 2 (offsets <code>5..9</code>) and calls <code>commitAsync(10)</code> — which <strong>succeeds</strong>, moving the broker's bookmark to <code>10</code>. If <code>commitAsync(5)</code> automatically retried 100 ms later and succeeded, it would <strong>overwrite the broker's offset BACKWARDS from <code>10</code> to <code>5</code>!</strong> Then, if a crash or rebalance occurs, your consumer needlessly re-processes 5 already-committed records. Because Kafka skips retries on <code>commitAsync()</code>, a single dropped async commit during steady-state traffic is harmless — Batch 2's <code>commitAsync(10)</code> overwrites it cleanly! The ONLY time a dropped async commit hurts is right before a <strong>rebalance</strong> or <strong>graceful shutdown</strong>, when there is no "Batch N+1" coming behind it.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Hot poll() loop</span><span class="lz-v">Process batch → record <code>record.offset() + 1</code> in <code>currentOffsets</code> map → call <code>commitAsync(currentOffsets, callback)</code> (non-blocking, log failures to metrics).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Rebalance hook</span><span class="lz-v">Inside <code>ConsumerRebalanceListener.onPartitionsRevoked(partitions)</code> → call <code>commitSync(revokedOffsets)</code> BEFORE handing partitions away (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Graceful shutdown</span><span class="lz-v">Catch <code>WakeupException</code> from <code>SIGTERM</code> hook → inside <code>finally</code> run <code>try { consumer.commitSync(currentOffsets); } finally { consumer.close(); }</code> so the last commit retries and persists cleanly!</span></div>
</div>

<p>Run <strong>Demo 3</strong> to watch both (1) the backward-overwrite bug if an async commit retried blindly, and (2) how the Hybrid pattern saves you from post-deploy duplicates when a transient error hits the final batch right as <code>SIGTERM</code> arrives:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-3-commit-offset/03-mo-phong-commit-async-nguoc-va-hybrid.mjs</span>
<span class="tok-comment">// Run: node chay/kafka-3-3-commit-offset/03-mo-phong-commit-async-nguoc-va-hybrid.mjs</span>
<span class="tok-comment">// Try changing transient failures: TRANSIENT_FAILS=2 node chay/kafka-3-3-commit-offset/03-mo-phong-commit-async-nguoc-va-hybrid.mjs</span>

const TRANSIENT_FAILS = Math.max(1, Number(process.env.TRANSIENT_FAILS ?? 1));

<span class="tok-comment">// PART 1: Why does commitAsync() NOT automatically retry transient network failures?</span>
function simulateAsyncRollbackBug() {
  <span class="tok-comment">// Broker starts at offset 0. Consumer finishes Batch 1 (0..4 -&gt; 5) and Batch 2 (5..9 -&gt; 10).</span>
  function run(naiveRetryOldCommit) {
    let brokerCommitted = 0;
    const events = [];

    <span class="tok-comment">// Step 1: Batch 1 calls commitAsync(5) -&gt; transient network timeout</span>
    events.push('Lô 1 (0..4) gọi commitAsync(5) -&gt; lỗi mạng tạm thời');

    <span class="tok-comment">// Step 2: Batch 2 finishes and calls commitAsync(10) -&gt; SUCCEEDS!</span>
    brokerCommitted = 10;
    events.push(&#96;Lô 2 (5..9) gọi commitAsync(10) -&gt; THÀNH CÔNG (broker=&#36;{brokerCommitted})&#96;);

    <span class="tok-comment">// Step 3: If Batch 1 blindly retried after Batch 2 already committed:</span>
    if (naiveRetryOldCommit) {
      brokerCommitted = 5; <span class="tok-comment">// BACKWARD OVERWRITE 10 -&gt; 5!</span>
      events.push(&#96;Lô 1 retry mù quáng commit(5) -&gt; GHI ĐÈ NGƯỢC! (broker=&#36;{brokerCommitted})&#96;);
    } else {
      events.push(&#96;Kafka commitAsync KHÔNG retry lô cũ -&gt; giữ nguyên (broker=&#36;{brokerCommitted})&#96;);
    }

    const replayedIfCrashNow = 10 - brokerCommitted;
    return { brokerCommitted, replayedIfCrashNow, events };
  }

  return {
    buggy: run(true),
    kafkaReal: run(false),
  };
}

<span class="tok-comment">// PART 2: Graceful shutdown (SIGTERM on deploy) — commitAsync-only vs Hybrid (commitAsync + finally commitSync)</span>
function simulateGracefulShutdown() {
  const BATCHES = [
    { name: 'Lô 1 (0..4)', nextOffset: 5, transientFails: 0 },
    { name: 'Lô 2 (5..9)', nextOffset: 10, transientFails: 0 },
    { name: 'Lô 3 (10..14)', nextOffset: 15, transientFails: TRANSIENT_FAILS },
  ];

  function run(strategy) {
    let brokerCommitted = 0;
    let remainingFailsOnLast = TRANSIENT_FAILS;
    let syncRetries = 0;

    function tryCommit(nextOffset) {
      if (nextOffset === 15 &amp;&amp; remainingFailsOnLast &gt; 0) {
        remainingFailsOnLast--;
        return false; <span class="tok-comment">// transient failure (e.g., __consumer_offsets leader election)</span>
      }
      brokerCommitted = nextOffset;
      return true;
    }

    <span class="tok-comment">// Main poll() loop: uses non-blocking commitAsync() for throughput</span>
    let lastProcessedNext = 0;
    for (const b of BATCHES) {
      lastProcessedNext = b.nextOffset;
      tryCommit(b.nextOffset); <span class="tok-comment">// commitAsync: single shot, no retry</span>
    }

    <span class="tok-comment">// &gt;&gt;&gt; SIGTERM arrives (deploy swap) right after Batch 3! &lt;&lt;&lt;</span>
    if (strategy === 'HYBRID_ASYNC_PLUS_FINAL_SYNC') {
      <span class="tok-comment">// finally block: commitSync() retries until success (or timeout)</span>
      while (brokerCommitted &lt; lastProcessedNext &amp;&amp; syncRetries &lt; 5) {
        syncRetries++;
        if (tryCommit(lastProcessedNext)) break;
      }
    }

    const dupAfterDeploy = lastProcessedNext - brokerCommitted;
    return { strategy, brokerCommitted, syncRetries, dupAfterDeploy };
  }

  return {
    asyncOnly: run('ASYNC_ONLY'),
    hybrid: run('HYBRID_ASYNC_PLUS_FINAL_SYNC'),
  };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Cấu hình: lỗi thoáng qua ở lô cuối lúc SIGTERM = &#36;{TRANSIENT_FAILS} lần&#96;);

const p1 = simulateAsyncRollbackBug();
console.log('&#92;n--- PHẦN 1: Vì sao commitAsync() KHÔNG tự retry? ---');
console.log('[Nếu tự retry mù quáng]');
for (const e of p1.buggy.events) console.log(&#96;  - &#36;{e}&#96;);
console.log(&#96;  =&gt; committed=&#36;{p1.buggy.brokerCommitted} | tụt lùi nếu sập=&#36;{p1.buggy.replayedIfCrashNow} bản ghi&#96;);

console.log('[Hành vi thật của Kafka commitAsync()]');
for (const e of p1.kafkaReal.events) console.log(&#96;  - &#36;{e}&#96;);
console.log(&#96;  =&gt; committed=&#36;{p1.kafkaReal.brokerCommitted} | tụt lùi nếu sập=&#36;{p1.kafkaReal.replayedIfCrashNow} bản ghi&#96;);

const p2 = simulateGracefulShutdown();
console.log('&#92;n--- PHẦN 2: Tắt êm (SIGTERM) — commitAsync đơn thuần vs Mẫu Hybrid ---');
console.log(
  &#96;Chỉ commitAsync()                  | committed=&#36;{p2.asyncOnly.brokerCommitted}/15 | retry cuối=&#36;{p2.asyncOnly.syncRetries} | trùng sau deploy=&#36;{p2.asyncOnly.dupAfterDeploy}&#96;
);
console.log(
  &#96;Hybrid (Async + finally commitSync)| committed=&#36;{p2.hybrid.brokerCommitted}/15 | retry cuối=&#36;{p2.hybrid.syncRetries} | trùng sau deploy=&#36;{p2.hybrid.dupAfterDeploy}&#96;
);</code></pre>
<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic counts on your machine too):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình: lỗi thoáng qua ở lô cuối lúc SIGTERM = 1 lần

--- PHẦN 1: Vì sao commitAsync() KHÔNG tự retry? ---
[Nếu tự retry mù quáng]
  - Lô 1 (0..4) gọi commitAsync(5) -&gt; lỗi mạng tạm thời
  - Lô 2 (5..9) gọi commitAsync(10) -&gt; THÀNH CÔNG (broker=10)
  - Lô 1 retry mù quáng commit(5) -&gt; GHI ĐÈ NGƯỢC! (broker=5)
  =&gt; committed=5 | tụt lùi nếu sập=5 bản ghi
[Hành vi thật của Kafka commitAsync()]
  - Lô 1 (0..4) gọi commitAsync(5) -&gt; lỗi mạng tạm thời
  - Lô 2 (5..9) gọi commitAsync(10) -&gt; THÀNH CÔNG (broker=10)
  - Kafka commitAsync KHÔNG retry lô cũ -&gt; giữ nguyên (broker=10)
  =&gt; committed=10 | tụt lùi nếu sập=0 bản ghi

--- PHẦN 2: Tắt êm (SIGTERM) — commitAsync đơn thuần vs Mẫu Hybrid ---
Chỉ commitAsync()                  | committed=10/15 | retry cuối=0 | trùng sau deploy=5
Hybrid (Async + finally commitSync)| committed=15/15 | retry cuối=1 | trùng sau deploy=0</div>

<div class="callout warn"><p><strong>What if a TRANSIENT error happens mid-batch (e.g., PostgreSQL is temporarily down)? Simply NOT committing is not enough — use <code>seek()</code>!</strong> Remember from Section 1 that <code>poll()</code> already moved your consumer's in-memory <code>position</code> past the batch. If record <code>42</code> fails because your database is briefly unreachable and you merely catch the exception and skip committing, the next record (<code>43</code>) still gets processed — and once you commit <code>44</code>, Kafka's single cursor jumps right over <code>42</code> forever! To handle transient failures safely without losing records or dumping healthy events into a Dead-Letter Topic (DLT is for <em>permanent</em> errors that cannot self-heal):</p>
<ul>
  <li><strong>1. Rewind the in-memory cursor with <code>seek()</code>:</strong> In Java call <code>consumer.seek(new TopicPartition(rec.topic(), rec.partition()), rec.offset())</code>; in KafkaJS call <code>consumer.seek({ topic, partition, offset: message.offset })</code> (and with <code>eachBatchAutoResolve: false</code>, do not call <code>resolveOffset</code> for the failed record).</li>
  <li><strong>2. Stop processing the remaining records of that partition</strong> in the current batch (<code>break</code>) so you neither process offsets <code>43, 44</code> out of order nor commit past <code>42</code>.</li>
  <li><strong>3. Back off or <code>pause()</code>:</strong> Apply backoff before retrying — or better yet, call <code>consumer.pause(Collections.singleton(tp))</code> (KafkaJS: <code>consumer.pause([{ topic, partitions: [partition] }])</code>) while continuing periodic empty <code>poll()</code> / heartbeats so you stay under <code>max.poll.interval.ms</code> and avoid a rebalance storm, then call <code>resume()</code> once the database recovers.</li>
</ul></div>

<h3>5. Real client code (Java, Spring Kafka, Node.js KafkaJS) and CLI offset inspection/reset</h3>
<p>Now let's translate everything you just proved into real production client code across Java, Spring Boot, and Node.js, plus the CLI commands you will run during incidents. <em>(The code blocks and CLI commands below are not executed inside this lesson — they require the local Docker Kafka 4.4.0 broker set up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>; the exact commit/crash behaviors were verified by Demos 1–3 above.)</em></p>

<h4>5.1 Java (<code>kafka-clients</code>) — Hybrid manual commit + <code>onPartitionsRevoked</code> + graceful shutdown</h4>
<pre><code class="language-java"><span class="tok-comment">// LabFlowManualCommitConsumer.java (org.apache.kafka:kafka-clients)</span>
import org.apache.kafka.clients.consumer.*;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.errors.WakeupException;
import org.apache.kafka.common.serialization.StringDeserializer;

import java.time.Duration;
import java.util.*;

public class LabFlowManualCommitConsumer {
  public static void main(String[] args) {
    Properties props = new Properties();
    props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
    props.put(ConsumerConfig.GROUP_ID_CONFIG, "labflow.billing.v1");
    props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
    props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
    <span class="tok-comment">// CRITICAL: turn off auto-commit so we commit strictly AFTER processing</span>
    props.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, "false");
    props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");

    KafkaConsumer&lt;String, String&gt; consumer = new KafkaConsumer&lt;&gt;(props);
    Map&lt;TopicPartition, OffsetAndMetadata&gt; currentOffsets = new HashMap&lt;&gt;();

    Thread mainThread = Thread.currentThread();
    Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
      consumer.wakeup(); <span class="tok-comment">// interrupt poll() cleanly on SIGTERM</span>
      try { mainThread.join(); } catch (InterruptedException ignored) {}
    }));

    ConsumerRebalanceListener listener = new ConsumerRebalanceListener() {
      @Override
      public void onPartitionsRevoked(Collection&lt;TopicPartition&gt; partitions) {
        <span class="tok-comment">// Commit ONLY the partitions being handed away (blocking with retry!)</span>
        Map&lt;TopicPartition, OffsetAndMetadata&gt; toCommit = new HashMap&lt;&gt;();
        for (TopicPartition tp : partitions) {
          OffsetAndMetadata meta = currentOffsets.remove(tp);
          if (meta != null) toCommit.put(tp, meta);
        }
        if (!toCommit.isEmpty()) {
          consumer.commitSync(toCommit);
        }
      }
      @Override
      public void onPartitionsAssigned(Collection&lt;TopicPartition&gt; partitions) {}
    };

    try {
      consumer.subscribe(List.of("labflow.penalties"), listener);
      while (true) {
        ConsumerRecords&lt;String, String&gt; records = consumer.poll(Duration.ofMillis(500));
        for (ConsumerRecord&lt;String, String&gt; rec : records) {
          <span class="tok-comment">// 1. Execute idempotent business logic FIRST (e.g., DB write)</span>
          processPenalty(rec);
          <span class="tok-comment">// 2. Track NEXT offset (+ 1!) for this exact partition</span>
          currentOffsets.put(
            new TopicPartition(rec.topic(), rec.partition()),
            new OffsetAndMetadata(rec.offset() + 1)
          );
        }
        if (!records.isEmpty()) {
          <span class="tok-comment">// 3. Fast non-blocking commit at end of batch; snapshot map to avoid mutation</span>
          Map&lt;TopicPartition, OffsetAndMetadata&gt; snapshot = new HashMap&lt;&gt;(currentOffsets);
          consumer.commitAsync(snapshot, (offsets, ex) -&gt; {
            if (ex != null) {
              System.err.println("Async commit failed for " + offsets + ": " + ex.getMessage());
            }
          });
        }
      }
    } catch (WakeupException expected) {
      <span class="tok-comment">// Normal graceful shutdown path</span>
    } finally {
      try {
        if (!currentOffsets.isEmpty()) {
          consumer.commitSync(currentOffsets); <span class="tok-comment">// Final blocking commit WITH retry</span>
        }
      } finally {
        consumer.close(); <span class="tok-comment">// Sends LeaveGroup so coordinator reassigns immediately</span>
      }
    }
  }

  private static void processPenalty(ConsumerRecord&lt;String, String&gt; rec) {
    System.out.printf("Charged penalty %s-%d@%d: %s%n",
      rec.topic(), rec.partition(), rec.offset(), rec.value());
  }
}</code></pre>

<h4>5.2 Spring for Apache Kafka — <code>AckMode.MANUAL_IMMEDIATE</code></h4>
<p>In Spring Boot (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>), the listener container actually disables Kafka's <code>enable.auto.commit</code> by default (in modern Spring Kafka versions) and defaults to <code>AckMode.BATCH</code> — meaning Spring itself commits after your <code>@KafkaListener</code> finishes all records from the <code>poll()</code>. When you want full line-by-line control over the exact commit point, set <code>ack-mode: manual_immediate</code> and inject <code>Acknowledgment</code>:</p>
<pre><code class="language-yaml"><span class="tok-comment"># application.yml</span>
spring:
  kafka:
    bootstrap-servers: localhost:9092
    consumer:
      group-id: labflow.billing.v1
      enable-auto-commit: false
      auto-offset-reset: earliest
    listener:
      ack-mode: manual_immediate</code></pre>
<pre><code class="language-java"><span class="tok-comment">// PenaltyListener.java (Spring for Apache Kafka)</span>
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Component;

@Component
public class PenaltyListener {
  @KafkaListener(topics = "labflow.penalties", groupId = "labflow.billing.v1")
  public void onPenalty(ConsumerRecord&lt;String, String&gt; record, Acknowledgment ack) {
    <span class="tok-comment">// IMPORTANT: Deduplicate by unique eventId from payload (or topic-partition-offset),</span>
    <span class="tok-comment">// NEVER by record.key() (e.g., studentId — reusing it would drop future valid fines!)</span>
    String eventId = extractEventId(record);
    <span class="tok-comment">// 1. Run idempotent DB write FIRST (same DB transaction as UNIQUE(event_id))</span>
    savePenaltyInvoiceIdempotently(eventId, record.value());
    <span class="tok-comment">// 2. Only commit AFTER business logic succeeds</span>
    ack.acknowledge();
  }

  private String extractEventId(ConsumerRecord&lt;String, String&gt; record) {
    <span class="tok-comment">// In production: parse unique eventId from JSON record.value() (e.g., Jackson ObjectMapper);</span>
    <span class="tok-comment">// fallback to (topic, partition, offset) when payload carries no unique event ID</span>
    return record.topic() + "-" + record.partition() + "-" + record.offset();
  }

  private void savePenaltyInvoiceIdempotently(String eventId, String payload) {
    <span class="tok-comment">// PostgreSQL INSERT ... ON CONFLICT (event_id) DO NOTHING (Lesson 4.2)</span>
  }
}</code></pre>
<p><strong>Why NOT pass <code>record.key()</code> as the deduplication key?</strong> In Kafka, <code>record.key()</code> is typically an entity routing key — such as <code>studentId</code> (<code>"SV2024001"</code>) so every event for the same student stays ordered on one partition. If a beginner passes <code>record.key()</code> into <code>INSERT ... ON CONFLICT DO NOTHING</code>, the student's <em>first</em> late-return fine succeeds, and every legitimate fine that student incurs for the rest of the semester is <strong>silently swallowed</strong>! Always deduplicate on a unique per-event identifier (<code>eventId</code> inside the payload, or <code>(topic, partition, offset)</code> if no event ID exists).</p>

<div class="callout danger"><p><strong>Critical Spring Kafka data-loss trap — Default <code>DefaultErrorHandler</code> logs and SKIPS failing records!</strong> Even with <code>ack-mode: manual_immediate</code>, if <code>@KafkaListener</code> throws an unhandled exception, Spring's default <code>DefaultErrorHandler</code> retries a fixed number of times (9 retries / 10 attempts by default) and, once retries are exhausted, <strong>only logs the exception and SKIPS the record</strong> — allowing subsequent commits to advance past it! Always configure <code>DefaultErrorHandler</code> with a <code>DeadLetterPublishingRecoverer</code> so exhausted records are durably routed to a Dead-Letter Topic instead of silently dropped (full DLT &amp; retry-topic setup in <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>):</p></div>
<pre><code class="language-java"><span class="tok-comment">// KafkaErrorHandlingConfig.java (Spring for Apache Kafka)</span>
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.backoff.FixedBackOff;

@Configuration
public class KafkaErrorHandlingConfig {
  @Bean
  public DefaultErrorHandler errorHandler(KafkaTemplate&lt;Object, Object&gt; template) {
    <span class="tok-comment">// Route exhausted records to &lt;topic&gt;-dlt instead of logging and skipping them!</span>
    DeadLetterPublishingRecoverer recoverer = new DeadLetterPublishingRecoverer(template);
    <span class="tok-comment">// Retry 3 times with 2s backoff before sending to DLT (see Lessons 4.4 &amp; 6.1)</span>
    return new DefaultErrorHandler(recoverer, new FixedBackOff(2000L, 3L));
  }
}</code></pre>

<h4>5.3 Node.js (<code>KafkaJS</code>) — Manual commit with <code>autoCommit: false</code>, <code>resolveOffset()</code>, and <code>BigInt + 1n</code></h4>
<p>In Node.js with KafkaJS (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>), setting <code>autoCommit: false</code> inside <code>consumer.run(...)</code> hands commit control to your code. Notice three crucial KafkaJS details: (1) <strong><code>resolveOffset(message.offset)</code> and <code>consumer.commitOffsets(...)</code> do two different jobs!</strong> When you set <code>eachBatchAutoResolve: false</code>, calling <code>consumer.commitOffsets(...)</code> saves the durable bookmark in Kafka's <code>__consumer_offsets</code> on the broker, <em>but it does NOT advance KafkaJS's internal in-memory fetch cursor</em> for the running consumer — if you omit <code>resolveOffset(message.offset)</code>, the live consumer can keep fetching and re-processing the exact same batch in an infinite loop! Call <code>resolveOffset(message.offset)</code> after each handled message (including empty-value records — note it takes the <em>processed</em> offset and KafkaJS adds <code>+ 1</code> internally), and call <code>consumer.commitOffsets(...)</code> at the end of the batch to persist the bookmark to the broker; (2) <code>consumer.commitOffsets(...)</code> expects the <strong>NEXT offset</strong> (<code>(BigInt(lastProcessedOffset) + 1n).toString()</code> — always use <code>BigInt</code> because Kafka offsets are 64-bit signed integers that can exceed JavaScript's <code>Number.MAX_SAFE_INTEGER</code>); (3) call <code>heartbeat()</code> periodically while processing slow batches:</p>
<pre><code class="language-javascript"><span class="tok-comment">// labflow-penalty-consumer.mjs (requires npm i kafkajs &amp; local Docker Kafka from Lesson 0.2)</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-billing-node', brokers: ['localhost:9092'] });
const consumer = kafka.consumer({ groupId: 'labflow.billing.v1' });

async function applyPenaltyIdempotently(event) {
  <span class="tok-comment">// Execute PostgreSQL write with UNIQUE(event_id) guard (Lesson 4.2)</span>
  console.log(&#96;Applied penalty event=&#36;{event.eventId} amount=&#36;{event.amountVnd}&#96;);
}

async function start() {
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.penalties', fromBeginning: true });

  await consumer.run({
    autoCommit: false, <span class="tok-comment">// Disable automatic commits; we decide when to commit to broker</span>
    eachBatchAutoResolve: false, <span class="tok-comment">// We explicitly call resolveOffset() per processed record</span>
    eachBatch: async ({ batch, resolveOffset, isRunning, isStale, heartbeat }) =&gt; {
      let lastProcessedOffset = null;

      for (const message of batch.messages) {
        if (!isRunning() || isStale()) break;
        const raw = message.value ? message.value.toString('utf8') : null;
        if (!raw) {
          <span class="tok-comment">// Advance KafkaJS internal fetch cursor even on empty/tombstone records</span>
          resolveOffset(message.offset);
          lastProcessedOffset = message.offset;
          continue;
        }
        const event = JSON.parse(raw);
        await applyPenaltyIdempotently(event);
        <span class="tok-comment">// 1. Advance KafkaJS internal fetch cursor in RAM (takes processed offset)</span>
        resolveOffset(message.offset);
        lastProcessedOffset = message.offset;
        await heartbeat(); <span class="tok-comment">// Keep session alive while processing slow batches</span>
      }

      if (lastProcessedOffset !== null) {
        <span class="tok-comment">// 2. Persist durable NEXT offset (+ 1n with BigInt!) to broker __consumer_offsets</span>
        const nextOffset = (BigInt(lastProcessedOffset) + 1n).toString();
        await consumer.commitOffsets([
          { topic: batch.topic, partition: batch.partition, offset: nextOffset },
        ]);
      }
    },
  });
}

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, async () =&gt; {
    await consumer.disconnect();
    process.exit(0);
  });
}

start().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<h4>5.4 CLI (<code>kafka-consumer-groups.sh</code>) — Inspecting committed offsets and resetting safely</h4>
<pre><code class="language-bash"><span class="tok-comment"># 1. Inspect CURRENT-OFFSET (committed), LOG-END-OFFSET, and LAG per partition</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --describe --group labflow.billing.v1

<span class="tok-comment"># 2. Preview rewinding 10 offsets PER PARTITION (use labflow.penalties:0 for partition 0 only; ALWAYS --dry-run first!)</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --group labflow.billing.v1 &#92;
  --topic labflow.penalties --reset-offsets --shift-by -10 --dry-run

<span class="tok-comment"># 3. Execute reset (ONLY works when all consumers in the group are STOPPED / state=Empty!)</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --group labflow.billing.v1 &#92;
  --topic labflow.penalties --reset-offsets --to-earliest --execute

<span class="tok-comment"># 4. Jump to a specific timestamp (ISO-8601 UTC) for incident replay</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --group labflow.billing.v1 &#92;
  --topic labflow.penalties --reset-offsets --to-datetime 2026-12-07T00:00:00.000 --execute</code></pre>
<p>When you run command #1 on your local Docker Kafka, read the columns <code>TOPIC</code>, <code>PARTITION</code>, <code>CURRENT-OFFSET</code>, <code>LOG-END-OFFSET</code>, and <code>LAG</code>. Notice that <code>CURRENT-OFFSET</code> is the committed <em>next</em> offset stored in <code>__consumer_offsets</code>, and <code>LAG = LOG-END-OFFSET − CURRENT-OFFSET</code>. In command #2, remember that <code>--shift-by -N</code> rewinds <code>N</code> offsets <strong>on EVERY partition</strong> of that topic (so specify <code>--topic labflow.penalties:0</code> if you only want to rewind partition 0). Notice also commands #2–#4: Kafka refuses to run <code>--reset-offsets --execute</code> while any consumer is still connected to that group (the group must be in <code>Empty</code> state) — because otherwise a live consumer's next commit would immediately overwrite your manual reset!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running <code>--reset-offsets --execute</code> without <code>--dry-run</code> (or forgetting <code>offsets.retention.minutes=10080</code> after a long downtime).</strong> First, a typo like <code>--to-latest</code> instead of <code>--to-earliest</code> on a production billing group permanently skips every unprocessed event until someone notices days later — always run <code>--dry-run</code> first, save the current <code>--describe</code> output as a rollback record, and get a teammate's eyes on the command. Second, if a consumer group stays empty with no commits longer than <code>offsets.retention.minutes</code> (default <code>10080</code> minutes = 7 days in Kafka 4.x), the broker automatically deletes its committed offset from <code>__consumer_offsets</code>! When the service wakes up on Day 8, Kafka treats it as a brand-new group and applies <code>auto.offset.reset</code> (default <code>latest</code> ⇒ silently skips everything that arrived during downtime!).</p></div>

<h3>6. "What if…", real-world incidents, cuongthai.com lessons, and the attacker's angle</h3>
<p>Test your mental model against 4 tricky "what if…" questions you will encounter in real projects and internships:</p>
<ol>
  <li><strong>What if processing fails at offset 42 with <code>enable.auto.commit=false</code>, you catch the exception, skip committing, and continue the loop?</strong> Watch out! Your consumer's <em>in-memory position</em> already moved to <code>43</code>. When offset <code>43</code> succeeds and you commit <code>44</code>, Kafka's single cursor jumps straight past <code>42</code> — so <code>42</code> is <strong>silently lost</strong> anyway! The right action depends on the failure type:
    <ul>
      <li><strong>Permanent / Poison Pill error</strong> (corrupted JSON, invalid schema — retrying will never fix it): route <code>42</code> to a <strong>Dead-Letter Topic (DLT)</strong> first, <em>then</em> commit <code>43</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>).</li>
      <li><strong>Transient error</strong> (PostgreSQL temporarily down, HTTP 503): do <em>not</em> dump it to DLT; rewind the in-memory cursor with <code>consumer.seek(tp, 42)</code> (KafkaJS: <code>consumer.seek({ topic, partition, offset: '42' })</code>), stop processing the remaining records of that partition in the current batch, and apply backoff or <code>consumer.pause(...)</code> until the dependency recovers!</li>
    </ul>
  </li>
  <li><strong>What if <code>commitSync()</code> throws <code>CommitFailedException</code>?</strong> That exception means your consumer took longer than <code>max.poll.interval.ms</code> (default <code>300000</code> ms = 5 minutes) to process a batch, so the Group Coordinator evicted you and already reassigned your partitions to another consumer. Kafka rejects your stale commit to protect the new owner's progress (we dissect this fully in <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>).</li>
  <li><strong>What if you process records in parallel across 10 worker threads inside one consumer process to speed up slow HTTP calls?</strong> You cannot simply commit <code>record.offset() + 1</code> when each thread finishes! You must maintain a contiguous completion tracker (only commit <code>k + 1</code> once <em>every</em> offset <code>&lt;= k</code> has completed) — or accept that Kafka's simpler, safer scaling model is adding more partitions and more consumer instances instead.</li>
  <li><strong>What if a consumer commits offsets to <code>__consumer_offsets</code> and the broker leader for that <code>__consumer_offsets</code> partition crashes immediately?</strong> Just like normal topics, <code>__consumer_offsets</code> is replicated across brokers in production (commonly replication factor 3). Only committed offsets replicated to ISR survive a broker failure, which is why production clusters never run single-broker configurations.</li>
</ol>

<p><strong>Real-world production lesson from an official engineering blog:</strong></p>
<ul>
  <li><strong>Cloudflare (24/01/2023)</strong> — in <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare showed why <strong>committed offset progress</strong> is the truest vital sign of a Kafka consumer. Their Kubernetes pods could stay connected to Kafka brokers (so standard liveness probes reported "healthy") while stuck internally and failing to advance their committed offsets. Cloudflare switched health automation to watch whether committed offsets / consumer lag actually move forward — automatically restarting wedged consumers so partitions can resume committing progress.</li>
</ul>

<div class="note-ct"><strong>Real connection to cuongthai.com (19–20/08/2026):</strong> Three real-world incidents mirror offset-commit bugs almost 1-to-1: (1) A deploy script once pushed whatever <code>HEAD</code> existed <em>at push time</em> instead of the exact commit SHA that had actually been deployed, leaking undeployed commits — the exact same bug as auto-committing the latest fetched position instead of pinning and committing the exact <em>processed</em> offset (<code>offset + 1</code>)! (2) On <strong>19–20/08/2026</strong>, concurrent desktop release sessions bumped version numbers (advancing the bookmark) for releases that were <em>never actually published</em> ("everyone thought it was done") — identical to <strong>commit-before-process (at-most-once)</strong> causing silent loss — while another version was built twice on top of the same release (duplicate side effects without idempotency). (3) In a very common mishap, running dev/test against real credentials blasted real report emails to fake addresses — a reminder that when an at-least-once consumer replays uncommitted records after a crash, any non-idempotent external side effect (email, payment, R2 upload) fires twice unless guarded!</div>

<div class="callout danger"><p><strong>The attacker's angle (hypothetical scenarios — not attributed to any named company):</strong> How could an attacker or compromised internal script abuse Kafka offset commits if cluster access controls are weak?</p>
<ul>
  <li><strong>Offset Sabotage (Silent Blindness):</strong> Without Kafka <code>Group</code> ACLs blocking unauthorized <code>READ</code>/<code>WRITE</code> on a security or fraud-detection <code>group.id</code>, an attacker who reaches the broker can run <code>--reset-offsets --to-latest</code> or send a forged <code>OffsetCommit</code> jumping the bookmark past thousands of fraudulent events — blinding the security pipeline while monitoring stays green at <code>LAG = 0</code>!</li>
  <li><strong>Commit Starvation / Replay Amplification:</strong> Against a non-idempotent consumer that commits after processing, an attacker who triggers repeated downstream timeouts or OOM crashes right before commit forces Kafka to replay the entire uncommitted batch again and again — amplifying duplicate refunds, promo-code credits, or SMS/email floods.</li>
  <li><strong>Defense:</strong> Enforce TLS + SASL + strict per-service <strong>Kafka ACLs</strong> on both <code>Topic</code> and <code>Group</code> resources (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>); audit-log and peer-review every CLI <code>--reset-offsets</code>; alert on abnormal committed-offset jumps (sudden forward skips or backward replays); and make every consumer with financial/external side effects <strong>idempotent</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</li>
</ul></div>

<h3>How companies do this in production</h3>
<p>Across banking, telecom, and e-commerce backend teams, offset committing is governed by 5 operational standards rather than left to each developer's defaults:</p>
<ul>
  <li><strong>Ban <code>enable.auto.commit=true</code> for business-critical topics:</strong> Shared Spring Boot / Node.js starter templates default to manual commit-after-process paired with idempotent DB writes; auto-commit or commit-before-process is allowed only for explicitly documented loss-tolerant metrics/telemetry pipelines.</li>
  <li><strong>Mandatory graceful shutdown + rebalance commit hooks:</strong> Every consumer service wires <code>SIGTERM</code> (matching Kubernetes <code>terminationGracePeriodSeconds</code>) to stop polling, finish the current in-flight batch, execute a final blocking <code>commitSync()</code>, and call <code>close()</code> / <code>disconnect()</code> cleanly — plus commits revoked partitions inside <code>onPartitionsRevoked()</code>.</li>
  <li><strong>Two-person runbook for <code>--reset-offsets</code>:</strong> Production runbooks forbid running <code>--reset-offsets --execute</code> blind: operators must (1) stop the consumer group and confirm <code>State: Empty</code>, (2) archive current offsets via <code>--describe</code>, (3) run <code>--dry-run</code> and get peer review, and (4) verify downstream idempotency before replaying.</li>
  <li><strong>Monitor committed-offset velocity and tune <code>offsets.retention.minutes</code>:</strong> Alert when <code>LAG &gt; 0</code> AND committed offset has not moved for N minutes (the Cloudflare 2023 pattern — <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>), and verify <code>offsets.retention.minutes</code> (default <code>10080</code> = 7 days) is long enough when a service/consumer group is completely <strong>shut down (<code>Empty</code> state)</strong> for more than 7 days — for example, periodic batch jobs or environments turned off over holidays (note: as long as an active consumer stays subscribed in the group, its committed offsets do NOT expire no matter how quiet the topic is).</li>
  <li><strong>Crash-recovery integration tests in CI:</strong> Use Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) to simulate killing a consumer mid-batch before commit, booting a second consumer in the same group, and asserting zero lost records and zero duplicate DB rows.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] A consumer finishes processing offsets <code>0, 1, 2</code> on partition <code>P0</code>. What number does Kafka store as the committed offset in <code>__consumer_offsets</code> — <code>2</code> or <code>3</code> — and why?</strong><br>
  <em>Sample answer:</em> Kafka stores <strong><code>3</code></strong> — the offset of the <em>next</em> record to read (<code>lastProcessedOffset + 1</code>). That way, when a consumer restarts or takes over the partition, it can immediately fetch starting at the exact committed value without adding 1 or re-reading offset <code>2</code>.<br>
  <em>Follow-up "why":</em> "What happens if you pass <code>record.offset()</code> instead of <code>record.offset() + 1</code> to manual <code>commitSync(map)</code> or KafkaJS <code>commitOffsets()</code>?" → Classic off-by-one bug: on every restart or rebalance, the last processed record gets processed a second time.<br>
  <em>Common mistake:</em> Answering <code>2</code> ("the last record I finished") and forgetting the <code>+ 1</code> rule in manual offset maps.</li>

  <li><strong>[Junior] Why can Kafka's default <code>enable.auto.commit=true</code> (<code>auto.commit.interval.ms=5000</code>) cause BOTH duplicate processing AND silent data loss?</strong><br>
  <em>Sample answer:</em> In Java <code>KafkaConsumer</code>, auto-commit executes inside <code>poll()</code> whenever 5 seconds have elapsed since the last commit, committing the highest offset returned by the <em>previous</em> <code>poll()</code>. (1) <strong>Duplicates:</strong> if the consumer processes records at t=3s and crashes before the 5s commit fires, the replacement consumer re-reads the whole batch. (2) <strong>Data loss:</strong> if the consumer hands records off to an asynchronous background queue and calls <code>poll()</code> again at t=5s, Kafka auto-commits those offsets even though the background queue hasn't finished — if the process crashes, the unfinished RAM queue is permanently lost.<br>
  <em>Follow-up "why":</em> "Does shrinking <code>auto.commit.interval.ms</code> from 5,000 ms to 500 ms fix data loss?" → No! It only narrows the duplicate window (at higher broker RPC cost); with async handoff it can still commit unfinished work even faster.<br>
  <em>Common mistake:</em> Believing auto-commit only causes duplicates, or believing it runs on a separate background timer thread in Java.</li>

  <li><strong>[1–2 years] Compare <code>commitSync()</code> and <code>commitAsync()</code>. Why does <code>commitAsync()</code> NOT retry on transient failures, and what pattern do you use in production?</strong><br>
  <em>Sample answer:</em> <code>commitSync()</code> blocks until the broker confirms and automatically retries retriable errors, trading throughput for certainty. <code>commitAsync()</code> is non-blocking for high throughput, and intentionally does <strong>not</strong> retry: if Batch 1's <code>commitAsync(100)</code> failed temporarily while Batch 2's <code>commitAsync(200)</code> succeeded, retrying Batch 1 later would overwrite the broker's offset <em>backwards</em> from <code>200</code> to <code>100</code>! In production Java consumers, we use the <strong>Hybrid pattern</strong>: <code>commitAsync()</code> inside the hot <code>poll()</code> loop, plus blocking <code>commitSync()</code> inside <code>onPartitionsRevoked()</code> and inside the shutdown <code>finally</code> block.<br>
  <em>Follow-up "why":</em> "When is using plain <code>commitSync()</code> per batch inside the loop completely fine?" → When your batch rate is modest (e.g., a few dozen batches/sec) and the extra ~1–2 ms RTT per batch is negligible compared to your DB/API processing time — simplicity beats premature optimization.<br>
  <em>Common mistake:</em> Saying "just write a <code>while</code> retry loop inside <code>commitAsync</code>'s callback" — without a sequence/monotonic check, that causes the exact backward-overwrite bug!</li>

  <li><strong>[3+ years] Your billing consumer sets <code>enable.auto.commit=false</code>, inserts an invoice into PostgreSQL, and immediately calls <code>commitSync()</code>. Under what exact failure scenario can a customer still be billed twice — and how do you solve it without committing per record?</strong><br>
  <em>Sample answer:</em> PostgreSQL and Kafka's <code>__consumer_offsets</code> are two separate systems with no shared atomic transaction. If the pod is OOM-killed (or loses network connectivity to the Group Coordinator and hits <code>CommitFailedException</code> after a GC pause) <em>after</em> the PostgreSQL <code>COMMIT</code> succeeds but <em>before</em> Kafka's <code>commitSync()</code> completes, the replacement consumer will re-read from the old committed offset and re-run the handler! Committing per record does not close this gap (it still duplicates up to 1 record while destroying throughput). The real fix is committing per batch (at-least-once) combined with an <strong>idempotent consumer</strong>: store a unique deduplication key (e.g., <code>event_id</code> or <code>(topic, partition, offset)</code>) in PostgreSQL with a <code>UNIQUE</code> constraint inside the <em>same</em> DB transaction as the invoice insert (<code>INSERT ... ON CONFLICT DO NOTHING</code> — <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).<br>
  <em>Follow-up "why":</em> "What about Kafka Transactions (<code>exactly_once</code>) — why don't they solve the PostgreSQL + Kafka dual-write gap?" → Kafka transactions only coordinate atomic read-process-write <em>strictly inside Kafka</em> (consuming from topic A, producing to topic B, and committing offsets together); they cannot enlist an external PostgreSQL database or email API in the same atomic transaction (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>).<br>
  <em>Common mistake:</em> Claiming "manual <code>commitSync()</code> after DB write gives us exactly-once delivery."</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Test why shrinking <code>auto.commit.interval.ms</code> is NOT a cure-all (Demo 1):</strong> Run <code>node chay/kafka-3-3-commit-offset/01-mo-phong-auto-commit-mat-va-trung.mjs</code> (default <code>AUTO_COMMIT_MS=5000</code>), then re-run with <code>AUTO_COMMIT_MS=2000 node chay/kafka-3-3-commit-offset/01-mo-phong-auto-commit-mat-va-trung.mjs</code>. Verify that Scenario A drops from <code>trùng=5</code> to <code>trùng=0</code> (because t=3000ms passed the 2000ms threshold), while Scenario B <em>still</em> prints <code>mất=3 [2,3,4]</code> and <code>lag cuối=0</code>!</li>
    <li><strong>Measure the batch-size vs. blast-radius tradeoff (Demo 2):</strong> Run <code>node chay/kafka-3-3-commit-offset/02-mo-phong-commit-truoc-vs-sau-xu-ly.mjs</code> (default <code>BATCH_SIZE=4</code>), then re-run with <code>BATCH_SIZE=6 node chay/kafka-3-3-commit-offset/02-mo-phong-commit-truoc-vs-sau-xu-ly.mjs</code>. Compare how commit RPCs drop from <code>3</code> to <code>2</code> across batch modes, yet Mode 1's data loss doubles from <code>mất=2</code> to <code>mất=4 [8,9,10,11]</code> (<code>-200000đ</code>), Mode 2's duplicates grow from <code>4</code> to <code>6 [6,7,8,9,10,11]</code> (<code>+300000đ</code>), Mode 3 stays at <code>trùng tác dụng=1 [7]</code> while burning <code>12</code> RPCs, and Mode 4 stays at <code>mất=0 | trùng tác dụng=0 | lệch chuẩn=+0đ</code> with only <code>2</code> RPCs!</li>
    <li><strong>Verify Hybrid shutdown resilience under repeated transient errors (Demo 3):</strong> Run <code>node chay/kafka-3-3-commit-offset/03-mo-phong-commit-async-nguoc-va-hybrid.mjs</code> (default <code>TRANSIENT_FAILS=1</code>), then re-run with <code>TRANSIENT_FAILS=2 node chay/kafka-3-3-commit-offset/03-mo-phong-commit-async-nguoc-va-hybrid.mjs</code>. Confirm that in Part 2, <code>Chỉ commitAsync()</code> remains stuck at <code>committed=10/15 | trùng sau deploy=5</code>, whereas <code>Hybrid (Async + finally commitSync)</code> performs <code>retry cuối=2</code> and finishes cleanly at <code>committed=15/15 | trùng sau deploy=0</code>.</li>
    <li><strong>(Optional on your local Docker Kafka 4.4.0 from Lesson 0.2):</strong> Create a <strong>1-partition</strong> topic <code>labflow.penalties</code> (<code>--partitions 1</code> — or target partition 0 explicitly with <code>--topic labflow.penalties:0</code>, because <code>--shift-by -3</code> rewinds 3 offsets <em>per partition</em>!), produce 10 lines into it, read them with consumer group <code>labflow.billing.v1</code>, stop the consumer, inspect <code>CURRENT-OFFSET</code> and <code>LAG</code> with <code>kafka-consumer-groups.sh --describe</code>, then preview rewinding 3 offsets per partition with <code>--reset-offsets --shift-by -3 --dry-run</code> before running <code>--execute</code> and watching the consumer re-read exactly those 3 records!</li>
  </ol>
  <p><strong>Done when:</strong> All three scripts run cleanly on your machine; Demo 1 with <code>AUTO_COMMIT_MS=2000</code> prints <code>đã kịp auto-commit=true | committed tại lúc sập=5</code> in Scenario A and still prints <code>mất=3 [2,3,4] | trùng=0 [] | lag cuối=0</code> in Scenario B; Demo 2 with <code>BATCH_SIZE=6</code> prints <code>mất=4 [8,9,10,11]</code> for Mode 1, <code>trùng tác dụng=6 [6,7,8,9,10,11]</code> for Mode 2, and <code>số lần commit RPC=2</code> with <code>lệch chuẩn=+0đ</code> for Mode 4; and Demo 3 with <code>TRANSIENT_FAILS=2</code> prints <code>Hybrid (Async + finally commitSync)| committed=15/15 | retry cuối=2 | trùng sau deploy=0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Committed Offset</span><span class="v">The durable bookmark stored in <code>__consumer_offsets</code> per <code>(group.id, topic, partition)</code> — always equal to the <strong>NEXT</strong> offset to read (<code>lastProcessed + 1</code>).</span></div>
  <div class="kv"><span class="k">Current Position</span><span class="v">The consumer's in-memory read cursor that advances immediately on <code>poll()</code>; lost if the consumer crashes before committing.</span></div>
  <div class="kv"><span class="k">Auto-Commit (<code>enable.auto.commit</code>)</span><span class="v">Kafka's default (<code>true</code>, every <code>5000</code> ms inside <code>poll()</code> in Java); convenient for demos but vulnerable to both crash duplicates and async-handoff data loss.</span></div>
  <div class="kv"><span class="k">At-Most-Once (Commit Before Process)</span><span class="v">Committing before business logic runs: guarantees 0 duplicates, but any mid-batch crash permanently loses unfinished records.</span></div>
  <div class="kv"><span class="k">At-Least-Once (Commit After Process)</span><span class="v">Committing only after business logic finishes: guarantees 0 lost records, but crashes before commit replay uncommitted records (requiring idempotency).</span></div>
  <div class="kv"><span class="k"><code>commitSync()</code> vs. <code>commitAsync()</code></span><span class="v"><code>commitSync()</code> blocks and retries retriable errors; <code>commitAsync()</code> is non-blocking and never retries (preventing backward offset overwrites).</span></div>
  <div class="kv"><span class="k"><code>CommitFailedException</code></span><span class="v">Exception thrown when a consumer's commit is rejected because it exceeded <code>max.poll.interval.ms</code> and lost partition ownership in a rebalance.</span></div>
  <div class="kv"><span class="k"><code>offsets.retention.minutes</code></span><span class="v">How long Kafka keeps a group's committed offsets after the group becomes empty (default <code>10080</code> minutes = 7 days); past this, <code>auto.offset.reset</code> triggers on restart.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A <strong>committed offset</strong> in <code>__consumer_offsets</code> always points to the <strong>NEXT record to read</strong> (<code>lastProcessedOffset + 1</code>) — forgetting <code>+ 1</code> in manual offset maps or KafkaJS <code>commitOffsets()</code> causes off-by-one duplicate replays, and Kafka supports no per-message selective ACK.</li>
  <li>Kafka's default <strong><code>enable.auto.commit=true</code></strong> (<code>5000</code> ms, executed inside <code>poll()</code> in Java) can cause <strong>both</strong> duplicates (crash before the 5s commit) and silent data loss (async handoff + next <code>poll()</code> committing unfinished RAM work while lag still reads <code>0</code>).</li>
  <li><strong>Commit before processing</strong> = At-most-once (loses data on crash, ok only for loss-tolerant metrics); <strong>commit after processing</strong> = At-least-once (0 data lost, duplicates possible on crash) — pair commit-after-batch with an <strong>idempotent consumer</strong> (<code>UNIQUE</code> key in the same DB transaction) for zero lost and zero duplicate DB side effects at low RPC cost, and use provider idempotency keys or the Outbox pattern for external actions.</li>
  <li>Do <strong>not</strong> call <code>commitSync()</code> on every single record in high-throughput services: it still allows 1 duplicate on crash while multiplying network round-trips to the Group Coordinator.</li>
  <li><code>commitAsync()</code> intentionally does <strong>not</strong> retry to prevent stale commits from overwriting newer offsets backwards — combine it in the <strong>Hybrid pattern</strong> (<code>commitAsync()</code> in the hot loop + blocking <code>commitSync()</code> in <code>onPartitionsRevoked()</code> and shutdown <code>finally</code>), and on transient mid-batch failures use <code>seek()</code> + stop processing that partition + backoff/<code>pause()</code> instead of merely skipping commit (reserve DLT for permanent Poison Pills).</li>
  <li>Next up: move to <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a> to master <strong>rebalancing</strong>, <code>max.poll.interval.ms</code>, and avoiding rebalance storms, then <a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Chapter 4</a> to build full PostgreSQL-backed idempotent consumers and Kafka transactions.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Consumer Configs &amp; Offset Management</span><span class="lc-sub">Authoritative reference for <code>enable.auto.commit</code>, <code>auto.commit.interval.ms</code>, <code>offsets.retention.minutes</code>, and <code>KafkaConsumer</code> commit APIs in Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, automatic restarts for unhealthy Kafka consumers (2023)</span><span class="lc-sub">Real production story showing why committed-offset progress (not just TCP broker connectivity) is the real health signal for Kafka consumers.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka Documentation — Core Concepts &amp; Offset Tracking</span><span class="lc-sub">Clear visual walkthrough of consumer offset positions, committed offsets, and consumer lag calculation.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation — Consuming &amp; Committing Offsets</span><span class="lc-sub">API reference for <code>autoCommit</code>, <code>eachBatch</code>, <code>commitOffsets</code>, and <code>heartbeat()</code> in Node.js.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference — Committing Offsets &amp; AckMode</span><span class="lc-sub">Official guide to <code>AckMode.BATCH</code>, <code>AckMode.MANUAL_IMMEDIATE</code>, and <code>Acknowledgment</code> in Spring Boot.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3 · Consumer và consumer group</span>
<h2>Commit offset là kẹp dấu trang vào bản ghi KẾ TIẾP — commit quá sớm thì mất dữ liệu, commit quá muộn thì xử lý trùng</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>, bạn đã biết cách mở rộng consumer cho LabFlow bằng cách chia partition trong một Consumer Group. Giờ hãy tưởng tượng một đêm deploy trên VPS hay cụm Kubernetes: đang xử lý dở một lô sự kiện phạt trả thiết bị muộn trên topic <code>labflow.penalties</code> (mỗi phiếu 50.000đ), một pod consumer bất ngờ bị hệ điều hành giết vì hết RAM (OOM / <code>SIGKILL</code>) hoặc bị tráo container lúc deploy. Vài giây sau consumer khác tiếp quản partition đó — làm sao nó biết phải đọc tiếp từ dòng nào trong cuốn sổ mà không bỏ sót phiếu phạt nào, cũng không trừ tiền sinh viên hai lần? Câu trả lời nằm ở <strong>commit offset (chốt vị trí đã đọc)</strong>. Trong bài này, bạn sẽ nắm trọn quy tắc "offset KẾ TIẾP", vì sao <code>auto-commit</code> mặc định có thể gây ra <em>cả</em> trùng tin lẫn mất tin âm thầm, đánh đổi cốt lõi giữa commit trước hay sau khi xử lý, cơ chế <code>commitSync()</code> / <code>commitAsync()</code> / mẫu Hybrid ngoài production, và cách viết consumer commit thủ công chuẩn bằng Java, Spring Kafka lẫn Node.js (KafkaJS).</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Redis — Bài 8.4 (Khi một worker chết: đòi việc, thử lại và thư chết)</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Queues &amp; Background Jobs — Bài 3.1 (Giao ít nhất một lần, giải thích)</a>: cách các broker theo dõi từng mục lẻ lưu danh sách chờ PEL (Pending Entries List), yêu cầu gọi <code>XACK</code> cho từng ID và chạy tiến trình quét <code>XAUTOCLAIM</code> để đòi lại việc của worker chết. Bài này KHÔNG giảng lại phần đó — chúng ta đi sâu hoàn toàn vào mô hình một con trỏ duy nhất của <strong>Apache Kafka</strong>: lưu đúng MỘT số nguyên cho mỗi bộ ba <code>(group.id, topic, partition)</code> trong <code>__consumer_offsets</code>, tự động vs thủ công, commit trước vs sau khi xử lý, và tắt êm không mất việc.</p></div>

<h3>1. Committed offset thật sự là gì — quy tắc "offset KẾ TIẾP" và 5 mốc vị trí trên một partition</h3>
<p>Hãy quay lại liên tưởng cuốn sổ giao ca từ <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a>. Bạn là trực ban phòng lab đọc quyển sổ <code>P0</code> từng dòng một: bạn vừa xử lý xong các dòng <code>0</code>, <code>1</code>, <code>2</code>, <code>3</code> và <code>4</code>. Trước khi giao ca về nhà, bạn kẹp một chiếc <strong>kẹp đánh dấu dòng (bookmark)</strong> vào sổ để người ca sau biết bắt đầu từ đâu. Chiếc kẹp đánh dấu đó chính là <strong>committed offset (vị trí đọc đã chốt)</strong>.</p>
<p>Đây là quy tắc làm hàng nghìn lập trình viên dính lỗi ngay dự án Kafka đầu tiên: <strong>committed offset KHÔNG phải là số dòng bạn vừa đọc xong — mà là số dòng KẾ TIẾP nhóm sẽ đọc.</strong></p>
<ul>
  <li>Nếu bạn vừa xử lý xong các offset <code>0, 1, 2, 3, 4</code>, con số bạn phải commit là <strong><code>5</code></strong> (<code>offsetCuốiVừaXửLý + 1</code>).</li>
  <li>Khi một consumer mới vào tiếp quản và hỏi broker vị trí đã chốt của nhóm, Kafka trả về <code>5</code> và giao dữ liệu bắt đầu từ đúng offset <code>5</code> trở đi.</li>
  <li><strong>Không có ACK chọn lọc từng tin (no selective ACK):</strong> Khác với Redis Streams (<code>XACK</code>) hay RabbitMQ, broker Kafka KHÔNG lưu danh sách từng mã tin đã/chưa xong. Với mỗi bộ ba <code>(group.id, topic, partition)</code>, Group Coordinator (bộ điều phối nhóm) chỉ lưu đúng <strong>một con số nguyên duy nhất</strong> trong topic nội bộ dạng compacted <code>__consumer_offsets</code> (có từ Kafka 0.9). Commit <code>5</code> có nghĩa là: <em>"mọi dòng từ 0 tới 4 đều đã xong — dời kẹp đánh dấu thẳng sang dòng 5."</em> Bạn không thể xác nhận đã xong dòng <code>5</code> trong khi vẫn chừa dòng <code>3</code> lại để xử lý sau!</li>
</ul>

<p>Để đọc biểu đồ giám sát và điều tra sự cố mà không bao giờ nhầm lẫn, hãy luôn phân biệt <strong>5 mốc vị trí khác nhau</strong> trên trục offset của một partition:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Log-Start Offset (Mốc đầu nhật ký còn trên đĩa)</div><div class="lz-nsub">Bắt đầu từ <code>0</code>, rồi nhích dần về trước mỗi khi chính sách lưu trữ (retention) xoá các segment quá hạn (mặc định <code>log.retention.hours=168</code> = 7 ngày).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Committed Offset (Vị trí đã chốt bền vững trong <code>__consumer_offsets</code>)</div><div class="lz-nsub">Lưu trên broker theo từng <code>(group.id, topic, partition)</code>. Sống sót qua mọi lần consumer sập hay khởi động lại (được giữ theo <code>offsets.retention.minutes=10080</code> = 7 ngày sau khi nhóm trống thành viên).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Current Position (Con trỏ đọc tạm trong RAM của consumer)</div><div class="lz-nsub">Nhảy tới ngay lập tức mỗi khi <code>poll()</code> kéo một lô bản ghi về RAM — kể cả trước khi mã của bạn xử lý xong. <strong>Mất sạch ngay khi tiến trình sập.</strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">High Watermark (Mức nước cao — trần đọc an toàn)</div><div class="lz-nsub">Offset ngay SAU bản ghi cuối cùng đã chép đủ sang mọi bản sao đồng bộ ISR (<a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>). Consumer chỉ đọc được các bản ghi có <code>offset &lt; HW</code> (ví dụ nếu các offset <code>0..4</code> đã chép đủ ISR thì <code>HW = 5</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Log-End Offset / LEO (Đầu mút ghi tiếp theo của leader)</div><div class="lz-nsub">Vị trí bản ghi tiếp theo producer sẽ ghi vào partition leader. <strong>Consumer Lag = <code>Log-End Offset − Committed Offset</code></strong> — chú ý lag đo khoảng cách từ mốc <em>đã commit</em>, không phải con trỏ trong RAM!</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Hai lỗi kinh điển khi commit tay: quên cộng <code>+ 1</code> (lệch một đơn vị) và commit lộn xộn từ worker song song.</strong> Thứ nhất, khi gọi <code>consumer.commitSync()</code> không tham số trong Java, thư viện tự tính <code>offsetCuốiLô + 1</code> hộ bạn. Nhưng ngay khi bạn chuyển sang commit theo bản đồ offset chỉ định — <code>commitSync(Map&lt;TopicPartition, OffsetAndMetadata&gt;)</code> ở Java hay <code>consumer.commitOffsets([...])</code> ở KafkaJS — chính <strong>bạn</strong> phải truyền <code>record.offset() + 1</code> (trong Node.js hãy dùng <code>(BigInt(message.offset) + 1n).toString()</code> để offset lớn không bị mất chính xác). Truyền nhầm <code>record.offset()</code> khiến bản ghi cuối cùng luôn bị xử lý lại hai lần mỗi khi khởi động lại! Thứ hai, tuyệt đối không tung các bản ghi <code>0..9</code> vào <code>Promise.all()</code> hay thread pool rồi ai xong trước thì tự commit <code>offset + 1</code>: nếu bản ghi <code>9</code> xong trước và commit <code>10</code>, rồi pod sập khi bản ghi <code>3</code> đang chạy dở, toàn bộ bản ghi <code>3..8</code> sẽ <strong>mất vĩnh viễn</strong> vì con trỏ duy nhất của Kafka đã nhảy thẳng tới <code>10</code>.</p></div>

<h3>2. Auto-commit (<code>enable.auto.commit=true</code>): nó thật sự chạy lúc nào — và vì sao gây ra CẢ trùng tin lẫn mất tin</h3>
<p>Trên Apache Kafka 4.x, <strong><code>enable.auto.commit</code> mặc định là <code>true</code></strong> và <strong><code>auto.commit.interval.ms</code> mặc định là <code>5000</code> ms (5 giây)</strong>. Vì bật sẵn không cần viết thêm dòng code nào, hầu hết bài hướng dẫn nhập môn đều để nguyên mặc định này. Nhưng hiểu <em>chính xác thời điểm</em> auto-commit chạy là kiến thức sống còn — bởi một hiểu nhầm phổ biến dẫn thẳng tới sự cố production.</p>
<p><strong>Hiểu nhầm phổ biến:</strong> "Kafka có một luồng hẹn giờ chạy ngầm cứ đúng 5 giây lại tự commit offset trong khi code của mình đang xử lý." <strong>Sự thật (Java <code>KafkaConsumer</code>):</strong> nhớ lại <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1</a>, <code>KafkaConsumer</code> chạy đơn luồng ở khâu đọc và commit. Auto-commit thực chất chạy <strong>ngay bên trong lời gọi <code>poll()</code></strong> (và trong <code>close()</code>)! Mỗi lần bạn gọi <code>poll()</code>, client kiểm tra xem đã trôi qua ít nhất <code>auto.commit.interval.ms</code> (5.000 ms) kể từ lần commit trước chưa. Nếu rồi, nó commit <strong>offset cao nhất của lượt <code>poll()</code> TRƯỚC ĐÓ</strong> (<code>offsetCuốiLôTrước + 1</code>) rồi mới kéo lô mới.</p>
<p><em>Lưu ý quan trọng cho Node.js (KafkaJS):</em> KafkaJS cũng đặt mặc định <code>autoCommit: true</code> cùng <code>autoCommitInterval: null</code> và <code>autoCommitThreshold: null</code>, nhưng nó KHÔNG commit ngay sau từng bản ghi. Thực tế, sau khi mỗi hàm <code>eachMessage</code> chạy xong, KafkaJS mới chỉ <strong>resolve</strong> (đánh dấu xong) offset đó trong RAM; còn lệnh commit thật sự lên broker chỉ diễn ra ở <strong>cuối lô đã fetch</strong> (hoặc khi handler ném lỗi, để commit phần offset đã resolve trước bản ghi lỗi). Vì vậy, nếu tiến trình dính <code>SIGKILL</code> ngay giữa lô, toàn bộ phần đã xử lý của lô đó vẫn bị phát lại! Đặt <code>autoCommitInterval</code> hoặc <code>autoCommitThreshold</code> chỉ cho phép commit <strong>thêm</strong> ngay giữa lô (với <code>eachMessage</code>) khi đủ thời gian hoặc đủ số bản ghi, nên cửa sổ trùng có thể hẹp lại; commit cuối lô vẫn giữ nguyên. Và nếu handler <code>eachMessage</code> gọi tác vụ bất đồng bộ mà quên <code>await</code>, offset sẽ bị resolve sớm trong RAM rồi commit ở cuối lô — nên tiến trình sập trước khi tác vụ nền chạy xong vẫn gây mất dữ liệu âm thầm!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0,0 giây</span><span class="lz-t">poll() #1 kéo về 0..4</span><span class="lz-d">Con trỏ trong RAM (<code>position</code>) nhảy lên <code>5</code>; mốc <code>committed</code> trên broker vẫn là <code>0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhánh A (t = 3,0 giây)</span><span class="lz-t">Sập trước mốc 5 giây</span><span class="lz-d">Code xử lý xong cả <code>0..4</code>, rồi pod bị <code>SIGKILL</code> trước khi đủ chu kỳ 5 giây → broker vẫn giữ <code>0</code> → consumer thay thế đọc lại <code>0..4</code> (<strong>trùng 5 bản ghi</strong>).</span></div>
  <div class="lz-step"><span class="lz-k">Nhánh B (t = 5,0 giây)</span><span class="lz-t">Giao nền + poll() #2</span><span class="lz-d">Code đẩy <code>0..4</code> sang hàng đợi nền trong RAM rồi gọi <code>poll()</code> tiếp lúc 5 giây. Hàng đợi mới xong <code>0, 1</code>, nhưng <code>poll()</code> đã tự động commit <code>5</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Nhánh B (t = 5,2 giây)</span><span class="lz-t">Sập mất hàng đợi RAM</span><span class="lz-d">Pod sập; <code>2, 3, 4</code> trong RAM bay màu trong khi broker đã dời kẹp đánh dấu sang <code>5</code> → consumer thay thế nhảy thẳng sang <code>5</code> (<strong>mất vĩnh viễn 3 bản ghi</strong>).</span></div>
</div>

<p>Hãy chạy <strong>Demo 1</strong> (mô phỏng thuần Node.js, không cần cài thêm gói) để tận mắt thấy cả hai kịch bản hỏng bằng số đếm cụ thể:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-3-commit-offset/01-mo-phong-auto-commit-mat-va-trung.mjs</span>
<span class="tok-comment">// Chạy: node chay/kafka-3-3-commit-offset/01-mo-phong-auto-commit-mat-va-trung.mjs</span>
<span class="tok-comment">// Thử đổi chu kỳ auto-commit: AUTO_COMMIT_MS=2000 node chay/kafka-3-3-commit-offset/01-mo-phong-auto-commit-mat-va-trung.mjs</span>

const AUTO_COMMIT_INTERVAL_MS = Math.max(500, Number(process.env.AUTO_COMMIT_MS ?? 5000));
const MAX_POLL_RECORDS = 5;
const TOTAL_RECORDS = 10;

<span class="tok-comment">// Nhật ký 1 partition: labflow.bookings-P0 (offset 0..9)</span>
const LOG = Array.from({ length: TOTAL_RECORDS }, (_, offset) =&gt; ({
  offset,
  eventId: &#96;BK-&#36;{String(offset + 1).padStart(3, '0')}&#96;,
  room: &#96;LAB-A&#36;{(offset % 3) + 1}&#96;,
}));

function makeBroker() {
  return {
    logEndOffset: LOG.length,
    committedOffset: 0, <span class="tok-comment">// offset KẾ TIẾP sẽ đọc trong __consumer_offsets</span>
    commit(nextOffset) {
      this.committedOffset = nextOffset;
    },
    fetch(fromOffset, maxRecords) {
      return LOG.slice(fromOffset, fromOffset + maxRecords);
    },
  };
}

<span class="tok-comment">// Kịch bản A: Xử lý đồng bộ, consumer sập TRƯỚC khi chạm ngưỡng auto.commit.interval.ms</span>
function runScenarioA() {
  const broker = makeBroker();
  const processedCounts = new Map();
  let nowMs = 0;
  let lastAutoCommitMs = 0;
  let position = broker.committedOffset; <span class="tok-comment">// vị trí đọc trong RAM của consumer-1</span>

  <span class="tok-comment">// Lượt poll() #1 lúc t=0ms: kéo 0..4</span>
  const batch1 = broker.fetch(position, MAX_POLL_RECORDS);
  position += batch1.length; <span class="tok-comment">// position trong RAM = 5, nhưng broker committed vẫn = 0</span>
  for (const r of batch1) {
    nowMs += 600; <span class="tok-comment">// mỗi bản ghi xử lý mất 600ms -&gt; hết 5 bản ghi là t=3000ms</span>
    processedCounts.set(r.offset, (processedCounts.get(r.offset) ?? 0) + 1);
  }

  <span class="tok-comment">// Consumer-1 gọi poll() tiếp ở t=3000ms -&gt; kiểm tra đã đủ chu kỳ auto-commit chưa</span>
  const autoCommitTriggeredBeforeCrash = nowMs - lastAutoCommitMs &gt;= AUTO_COMMIT_INTERVAL_MS;
  if (autoCommitTriggeredBeforeCrash) {
    broker.commit(position);
    lastAutoCommitMs = nowMs;
  }
  const committedAtCrash = broker.committedOffset;

  <span class="tok-comment">// &gt;&gt;&gt; SỰ CỐ: Consumer-1 bị OOM kill (SIGKILL) lúc t=3000ms! &lt;&lt;&lt;</span>
  <span class="tok-comment">// Consumer-2 tiếp quản partition từ đúng committedOffset của broker</span>
  let pos2 = broker.committedOffset;
  while (pos2 &lt; broker.logEndOffset) {
    const batch = broker.fetch(pos2, MAX_POLL_RECORDS);
    pos2 += batch.length;
    for (const r of batch) {
      processedCounts.set(r.offset, (processedCounts.get(r.offset) ?? 0) + 1);
    }
    broker.commit(pos2); <span class="tok-comment">// tắt êm hoặc poll() sau commit phần còn lại</span>
  }

  const lost = LOG.filter((r) =&gt; !processedCounts.has(r.offset)).map((r) =&gt; r.offset);
  const dup = LOG.filter((r) =&gt; (processedCounts.get(r.offset) ?? 0) &gt; 1).map((r) =&gt; r.offset);
  const lag = broker.logEndOffset - broker.committedOffset;
  return { nowMs, committedAtCrash, autoCommitTriggeredBeforeCrash, lost, dup, lag };
}

<span class="tok-comment">// Kịch bản B: Consumer giao lô vào hàng đợi nền rồi gọi poll() tiếp -&gt; auto-commit CHẠY TRƯỚC khi xử lý xong</span>
function runScenarioB() {
  const broker = makeBroker();
  const processedCounts = new Map();
  let nowMs = 0;
  let lastAutoCommitMs = 0;
  let position = broker.committedOffset;

  <span class="tok-comment">// t=0ms: poll() #1 lấy 0..4 và ném cả 5 vào hàng đợi nền (worker queue trong RAM)</span>
  const batch1 = broker.fetch(position, MAX_POLL_RECORDS);
  position += batch1.length; <span class="tok-comment">// position = 5</span>
  const bgQueue = [...batch1];

  <span class="tok-comment">// Thời gian trôi qua 5000ms: worker nền chậm, mới xử lý xong đúng 2 bản ghi đầu (0, 1)</span>
  nowMs = AUTO_COMMIT_INTERVAL_MS;
  for (let i = 0; i &lt; 2; i++) {
    const done = bgQueue.shift();
    processedCounts.set(done.offset, (processedCounts.get(done.offset) ?? 0) + 1);
  }

  <span class="tok-comment">// t=AUTO_COMMIT_INTERVAL_MS: vòng poll() #2 chạy!</span>
  <span class="tok-comment">// Cơ chế auto-commit của Java KafkaConsumer: thấy đã đủ chu kỳ -&gt; commit position=5 của lượt poll TRƯỚC!</span>
  if (nowMs - lastAutoCommitMs &gt;= AUTO_COMMIT_INTERVAL_MS) {
    broker.commit(position); <span class="tok-comment">// committedOffset nhảy lên 5 dù 2, 3, 4 vẫn nằm trong RAM!</span>
    lastAutoCommitMs = nowMs;
  }
  const committedAtCrash = broker.committedOffset;
  const stillInRam = bgQueue.map((r) =&gt; r.offset);

  <span class="tok-comment">// &gt;&gt;&gt; SỰ CỐ: 200ms sau, Consumer-1 sập! Toàn bộ bgQueue (2, 3, 4) trong RAM bay màu! &lt;&lt;&lt;</span>
  <span class="tok-comment">// Consumer-2 vào tiếp quản và đọc từ broker.committedOffset (= 5)</span>
  let pos2 = broker.committedOffset;
  while (pos2 &lt; broker.logEndOffset) {
    const batch = broker.fetch(pos2, MAX_POLL_RECORDS);
    pos2 += batch.length;
    for (const r of batch) {
      processedCounts.set(r.offset, (processedCounts.get(r.offset) ?? 0) + 1);
    }
    broker.commit(pos2);
  }

  const lost = LOG.filter((r) =&gt; !processedCounts.has(r.offset)).map((r) =&gt; r.offset);
  const dup = LOG.filter((r) =&gt; (processedCounts.get(r.offset) ?? 0) &gt; 1).map((r) =&gt; r.offset);
  const lag = broker.logEndOffset - broker.committedOffset;
  return { nowMs, committedAtCrash, stillInRam, lost, dup, lag };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(
  &#96;Topic: labflow.bookings-P0 | tổng bản ghi=&#36;{TOTAL_RECORDS} (0..9) | max.poll.records=&#36;{MAX_POLL_RECORDS} | enable.auto.commit=true | auto.commit.interval.ms=&#36;{AUTO_COMMIT_INTERVAL_MS}&#96;
);

const a = runScenarioA();
console.log('&#92;n--- KỊCH BẢN A: Sập lúc t=3000ms sau khi xử lý xong lô 0..4 ---');
console.log(
  &#96;t=&#36;{a.nowMs}ms | đã kịp auto-commit=&#36;{a.autoCommitTriggeredBeforeCrash} | committed tại lúc sập=&#36;{a.committedAtCrash}&#96;
);
console.log(
  &#96;Kết quả sau khi consumer-2 chạy xong: mất=&#36;{a.lost.length} [&#36;{a.lost.join(',')}] | trùng=&#36;{a.dup.length} [&#36;{a.dup.join(',')}] | lag cuối=&#36;{a.lag}&#96;
);

const b = runScenarioB();
console.log(&#96;&#92;n--- KỊCH BẢN B: Giao nền + poll() lúc t=&#36;{b.nowMs}ms auto-commit trước khi xong ---&#96;);
console.log(
  &#96;t=&#36;{b.nowMs}ms | committed nhảy lên=&#36;{b.committedAtCrash} | vẫn kẹt trong RAM lúc sập=[&#36;{b.stillInRam.join(',')}]&#96;
);
console.log(
  &#96;Kết quả sau khi consumer-2 chạy xong: mất=&#36;{b.lost.length} [&#36;{b.lost.join(',')}] | trùng=&#36;{b.dup.length} [&#36;{b.dup.join(',')}] | lag cuối=&#36;{b.lag}&#96;
);</code></pre>
<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — máy bạn sẽ ra đúng các con số đếm này):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Topic: labflow.bookings-P0 | tổng bản ghi=10 (0..9) | max.poll.records=5 | enable.auto.commit=true | auto.commit.interval.ms=5000

--- KỊCH BẢN A: Sập lúc t=3000ms sau khi xử lý xong lô 0..4 ---
t=3000ms | đã kịp auto-commit=false | committed tại lúc sập=0
Kết quả sau khi consumer-2 chạy xong: mất=0 [] | trùng=5 [0,1,2,3,4] | lag cuối=0

--- KỊCH BẢN B: Giao nền + poll() lúc t=5000ms auto-commit trước khi xong ---
t=5000ms | committed nhảy lên=5 | vẫn kẹt trong RAM lúc sập=[2,3,4]
Kết quả sau khi consumer-2 chạy xong: mất=3 [2,3,4] | trùng=0 [] | lag cuối=0</div>
<p>Hãy để ý chi tiết đáng sợ nhất ở cuối Kịch bản B: <strong><code>lag cuối=0</code>!</strong> Bảng giám sát Grafana vẫn xanh mướt trong khi 3 lượt đặt phòng LabFlow thật (<code>2, 3, 4</code>) biến mất không dấu vết và không có bất kỳ dòng lỗi nào trong log Kafka. Kể cả khi bạn hạ <code>auto.commit.interval.ms</code> từ <code>5000</code> xuống <code>2000</code> (bạn sẽ tự kiểm chứng ở phần Thực hành!), cửa sổ trùng ở Kịch bản A thu hẹp lại — nhưng Kịch bản B <em>vẫn</em> mất nguyên 3 bản ghi đó. Đó là lý do các dịch vụ nghiệp vụ quan trọng luôn tắt <strong><code>enable.auto.commit=false</code></strong> để tự làm chủ thời điểm commit.</p>

<h3>3. Commit TRƯỚC hay SAU khi xử lý: đánh đổi giữa Mất dữ liệu và Trùng lặp</h3>
<p>Khi đã tắt auto-commit (<code>enable.auto.commit=false</code>), bạn đứng trước lựa chọn thiết kế cốt lõi nhất của mọi hệ xử lý sự kiện: <strong>nên commit offset TRƯỚC khi chạy nghiệp vụ, hay SAU khi chạy nghiệp vụ?</strong> Bởi vì CSDL / cổng gửi email của bạn và topic <code>__consumer_offsets</code> của Kafka là <em>hai hệ thống tách biệt</em>, sự cố sập máy luôn có thể rơi đúng vào mili-giây nằm giữa hai bước — sinh ra hai hệ quả trái ngược hoàn toàn:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lựa chọn 1</span><span class="lz-t">Commit TRƯỚC khi xử lý (At-Most-Once — Tối đa một lần)</span><span class="lz-d"><code>poll()</code> → <code>commitSync(next)</code> → <strong>[SẬP TẠI ĐÂY]</strong> → <code>process()</code> chưa chạy xong. Broker đã dời kẹp đánh dấu lên trước ⇒ <strong>MẤT dữ liệu, 0 trùng</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Lựa chọn 2</span><span class="lz-t">Commit SAU khi xử lý (At-Least-Once — Ít nhất một lần)</span><span class="lz-d"><code>poll()</code> → <code>process()</code> đã ghi DB/trừ tiền → <strong>[SẬP TẠI ĐÂY]</strong> → chưa kịp gửi <code>commitSync(next)</code>. Kẹp đánh dấu đứng nguyên chỗ cũ ⇒ <strong>0 mất, TRÙNG dữ liệu</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Chuẩn production</span><span class="lz-t">Commit SAU + Consumer Idempotent (Luỹ đẳng)</span><span class="lz-d">Chấp nhận Kafka sẽ phát lại lô chưa commit sau khi sập, đồng thời bọc thay đổi CSDL bằng khoá chống trùng / <code>UNIQUE</code> trong <strong>cùng một transaction CSDL</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>) ⇒ <strong>0 mất, 0 trùng tác dụng trong CSDL</strong>. (Lưu ý: tác dụng ra ngoài như email/SMS hay cổng thanh toán không nằm chung transaction CSDL — cần idempotency key phía bên nhận hoặc mẫu Outbox, và vẫn có thể còn cửa sổ trùng nếu bên nhận không hỗ trợ.)</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Chiến lược</th>
      <th>Ngữ nghĩa giao nhận</th>
      <th>Khi sập giữa lô</th>
      <th>Chi phí gọi mạng commit RPC</th>
      <th>Khi nào nên dùng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Commit <strong>TRƯỚC</strong> khi xử lý</td>
      <td><strong>At-most-once</strong> (0 hoặc 1 lần)</td>
      <td><strong>MẤT dữ liệu</strong>, 0 trùng</td>
      <td>Thấp (1 lần mỗi lô)</td>
      <td>Dữ liệu đo đạc chấp nhận rơi rớt (nhiệt độ phòng lab mỗi giây, thống kê click không trọng yếu)</td>
    </tr>
    <tr>
      <td>Commit <strong>SAU cả lô</strong></td>
      <td><strong>At-least-once</strong> (≥ 1 lần)</td>
      <td>0 mất, trùng tối đa <strong>1 lô</strong></td>
      <td><strong>Thấp</strong> (1 lần mỗi lô)</td>
      <td><strong>Chuẩn công nghiệp</strong> khi ghép chung với consumer idempotent</td>
    </tr>
    <tr>
      <td>Commit <strong>SAU từng bản ghi</strong></td>
      <td><strong>At-least-once</strong> (cửa sổ hẹp hơn)</td>
      <td>0 mất, trùng tối đa <strong>1 bản ghi</strong></td>
      <td><strong>Rất cao</strong> (N lượt RPC mỗi lô!)</td>
      <td>Chỉ dùng cho việc lưu lượng nhỏ, xử lý nặng (tạo PDF/video, gọi API chậm)</td>
    </tr>
    <tr>
      <td>Commit <strong>SAU cả lô + Idempotent</strong></td>
      <td>Tác dụng đúng một lần (trong cùng transaction CSDL)</td>
      <td><strong>0 mất, 0 trùng tác dụng trong CSDL</strong></td>
      <td><strong>Thấp</strong> (1 lần mỗi lô)</td>
      <td>Trạng thái nằm trong CSDL: sổ cái thanh toán, phiếu phạt LabFlow, đơn hàng, tồn kho (<a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Chương 4</a>). <em>Tác dụng ra ngoài (email/SMS, cổng thanh toán)</em> cần idempotency key phía bên nhận hoặc Outbox, và vẫn có thể trùng nếu bên nhận không hỗ trợ</td>
    </tr>
  </tbody>
</table>

<p>Chạy <strong>Demo 2</strong> để đối chiếu trực tiếp cả 4 chiến lược trên topic phạt trả thiết bị muộn của LabFlow (<code>labflow.penalties-P0</code>: 12 phiếu × 50.000đ = tổng thu chuẩn <code>600.000đ</code>) khi Consumer-1 sập có chủ đích ngay ở Lô #2:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-3-commit-offset/02-mo-phong-commit-truoc-vs-sau-xu-ly.mjs</span>
<span class="tok-comment">// Chạy: node chay/kafka-3-3-commit-offset/02-mo-phong-commit-truoc-vs-sau-xu-ly.mjs</span>
<span class="tok-comment">// Thử đổi cỡ lô: BATCH_SIZE=6 node chay/kafka-3-3-commit-offset/02-mo-phong-commit-truoc-vs-sau-xu-ly.mjs</span>

const TOTAL_RECORDS = 12;
const BATCH_SIZE = Math.max(2, Math.min(TOTAL_RECORDS, Number(process.env.BATCH_SIZE ?? 4)));
const PENALTY_VND = 50000; <span class="tok-comment">// mỗi phiếu phạt trả thiết bị muộn = 50.000đ</span>

const LOG = Array.from({ length: TOTAL_RECORDS }, (_, offset) =&gt; ({
  offset,
  eventId: &#96;PEN-&#36;{String(offset + 1).padStart(3, '0')}&#96;,
  amountVnd: PENALTY_VND,
}));

function runMode(mode) {
  let committedOffset = 0; <span class="tok-comment">// lưu trên broker (__consumer_offsets)</span>
  let commitRpcs = 0;
  let crashedOnce = false;
  let totalChargedVnd = 0;
  const dbProcessedIds = new Set(); <span class="tok-comment">// dùng riêng cho chế độ idempotent (mở đường Chương 4)</span>
  const effectCounts = new Map(); <span class="tok-comment">// số lần tác dụng thật (trừ tiền/ghi hoá đơn) theo offset</span>

  function applySideEffect(rec, idempotent) {
    if (idempotent &amp;&amp; dbProcessedIds.has(rec.eventId)) {
      return; <span class="tok-comment">// đã xử lý -&gt; bỏ qua tác dụng phụ</span>
    }
    if (idempotent) dbProcessedIds.add(rec.eventId);
    totalChargedVnd += rec.amountVnd;
    effectCounts.set(rec.offset, (effectCounts.get(rec.offset) ?? 0) + 1);
  }

  function commit(nextOffset) {
    committedOffset = nextOffset;
    commitRpcs++;
  }

  <span class="tok-comment">// Giả lập vòng đời: Consumer-1 chạy -&gt; sập ĐÚNG ở giữa lô thứ 2 -&gt; Consumer-2 tiếp quản</span>
  for (let worker = 1; worker &lt;= 2; worker++) {
    let pos = committedOffset;
    let batchNo = 0;
    while (pos &lt; LOG.length) {
      batchNo++;
      const batch = LOG.slice(pos, pos + BATCH_SIZE);
      pos += batch.length;
      const isSecondBatchOfWorker1 = worker === 1 &amp;&amp; batchNo === 2 &amp;&amp; !crashedOnce;

      if (mode === 'COMMIT_BEFORE') {
        <span class="tok-comment">// 1. Commit TRƯỚC khi xử lý (At-most-once)</span>
        commit(batch[batch.length - 1].offset + 1);
        for (let i = 0; i &lt; batch.length; i++) {
          applySideEffect(batch[i], false);
          if (isSecondBatchOfWorker1 &amp;&amp; i === 1) {
            crashedOnce = true; <span class="tok-comment">// sập giữa lô khi mới xử lý 2 bản ghi đầu!</span>
            break;
          }
        }
        if (crashedOnce &amp;&amp; worker === 1) break;
      } else if (mode === 'COMMIT_AFTER_BATCH' || mode === 'COMMIT_AFTER_BATCH_IDEMPOTENT') {
        <span class="tok-comment">// 2 &amp; 4. Xử lý cả lô TRƯỚC, commit SAU (At-least-once)</span>
        const idempotent = mode === 'COMMIT_AFTER_BATCH_IDEMPOTENT';
        for (const rec of batch) {
          applySideEffect(rec, idempotent);
        }
        if (isSecondBatchOfWorker1) {
          <span class="tok-comment">// Sập NGAY SAU khi ghi DB cả lô, nhưng TRƯỚC khi commitSync() tới broker!</span>
          crashedOnce = true;
          break;
        }
        commit(batch[batch.length - 1].offset + 1);
      } else if (mode === 'COMMIT_PER_RECORD') {
        <span class="tok-comment">// 3. Commit SAU MỖI BẢN GHI (At-least-once mịn)</span>
        for (let i = 0; i &lt; batch.length; i++) {
          applySideEffect(batch[i], false);
          if (isSecondBatchOfWorker1 &amp;&amp; i === 1) {
            <span class="tok-comment">// Sập ngay sau bản ghi thứ 2 của lô 2, TRƯỚC khi kịp commit nó!</span>
            crashedOnce = true;
            break;
          }
          commit(batch[i].offset + 1);
        }
        if (crashedOnce &amp;&amp; worker === 1) break;
      }
    }
  }

  const lost = LOG.filter((r) =&gt; !effectCounts.has(r.offset)).map((r) =&gt; r.offset);
  const dup = LOG.filter((r) =&gt; (effectCounts.get(r.offset) ?? 0) &gt; 1).map((r) =&gt; r.offset);
  const expectedVnd = TOTAL_RECORDS * PENALTY_VND;
  return {
    mode,
    lost,
    dup,
    commitRpcs,
    totalChargedVnd,
    diffVnd: totalChargedVnd - expectedVnd,
    finalCommitted: committedOffset,
  };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(
  &#96;Topic: labflow.penalties-P0 | tổng phiếu phạt=&#36;{TOTAL_RECORDS} × &#36;{PENALTY_VND}đ = &#36;{TOTAL_RECORDS * PENALTY_VND}đ | cỡ lô=&#36;{BATCH_SIZE}&#96;
);

const modes = [
  ['COMMIT_BEFORE', '1. Commit TRƯỚC xử lý (At-most-once)'],
  ['COMMIT_AFTER_BATCH', '2. Commit SAU cả lô (At-least-once)'],
  ['COMMIT_PER_RECORD', '3. Commit SAU từng bản ghi (At-least-once mịn)'],
  ['COMMIT_AFTER_BATCH_IDEMPOTENT', '4. Commit SAU cả lô + Consumer Idempotent (mở đường Ch.4)'],
];

for (const [key, label] of modes) {
  const r = runMode(key);
  console.log(&#96;&#92;n&#36;{label}&#96;);
  console.log(
    &#96;  mất=&#36;{r.lost.length} [&#36;{r.lost.join(',')}] | trùng tác dụng=&#36;{r.dup.length} [&#36;{r.dup.join(',')}] | số lần commit RPC=&#36;{r.commitRpcs} | committed cuối=&#36;{r.finalCommitted}&#96;
  );
  console.log(
    &#96;  tổng tiền thu=&#36;{r.totalChargedVnd}đ (lệch chuẩn=&#36;{r.diffVnd &gt;= 0 ? '+' : ''}&#36;{r.diffVnd}đ)&#96;
  );
}</code></pre>
<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — máy bạn sẽ ra đúng các con số đếm này):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Topic: labflow.penalties-P0 | tổng phiếu phạt=12 × 50000đ = 600000đ | cỡ lô=4

1. Commit TRƯỚC xử lý (At-most-once)
  mất=2 [6,7] | trùng tác dụng=0 [] | số lần commit RPC=3 | committed cuối=12
  tổng tiền thu=500000đ (lệch chuẩn=-100000đ)

2. Commit SAU cả lô (At-least-once)
  mất=0 [] | trùng tác dụng=4 [4,5,6,7] | số lần commit RPC=3 | committed cuối=12
  tổng tiền thu=800000đ (lệch chuẩn=+200000đ)

3. Commit SAU từng bản ghi (At-least-once mịn)
  mất=0 [] | trùng tác dụng=1 [5] | số lần commit RPC=12 | committed cuối=12
  tổng tiền thu=650000đ (lệch chuẩn=+50000đ)

4. Commit SAU cả lô + Consumer Idempotent (mở đường Ch.4)
  mất=0 [] | trùng tác dụng=0 [] | số lần commit RPC=3 | committed cuối=12
  tổng tiền thu=600000đ (lệch chuẩn=+0đ)</div>
<p>Đọc bốn khối kết quả trên cạnh nhau — toàn bộ bức tranh độ tin cậy của Kafka consumer hiện ra rõ mồn một:</p>
<ul>
  <li><strong>Chế độ 1 (Commit TRƯỚC):</strong> LabFlow thất thu vĩnh viễn <code>100.000đ</code> (offset <code>6, 7</code> bị nhảy qua) trong khi <code>committed cuối=12</code> trông hoàn toàn bình thường.</li>
  <li><strong>Chế độ 2 (Commit SAU cả lô):</strong> Không mất phiếu nào, nhưng 4 sinh viên bị thu phạt hai lần (lệch <code>+200.000đ</code>) nếu hàm xử lý chưa chống trùng.</li>
  <li><strong>Chế độ 3 (Commit SAU từng bản ghi):</strong> Thu hẹp số phiếu trùng từ 4 xuống <strong>1</strong> — KHÔNG về 0! Bạn <em>vẫn</em> có thể sập ngay sau khi thu tiền bản ghi <code>5</code> mà chưa kịp commit <code>6</code>, lại còn phải trả giá <strong>gấp 4 lần số lượt commit RPC</strong> (<code>12</code> so với <code>3</code>).</li>
  <li><strong>Chế độ 4 (Commit SAU cả lô + Idempotent):</strong> Chỉ tốn <code>3</code> lượt commit RPC, <strong>0 mất</strong>, <strong>0 trùng tác dụng</strong>, thu khớp đúng <code>600.000đ</code>! Chúng ta sẽ tự tay xây consumer idempotent trên PostgreSQL thật (ràng buộc <code>UNIQUE</code> / UPSERT) ở <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a> và tìm hiểu giới hạn của Kafka Transaction (chỉ chạy trong phạm vi Kafka-tới-Kafka) ở <a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi <code>commitSync()</code> sau mỗi bản ghi đơn lẻ trên topic tải cao vì tưởng thế sẽ đạt "exactly-once".</strong> Thứ nhất, như Chế độ 3 vừa chứng minh, commit từng bản ghi <em>không</em> xoá sạch được trùng lặp (sập ngay trước lệnh commit vẫn trùng 1 bản ghi). Thứ hai, mỗi lời gọi <code>commitSync()</code> đều gửi một gói tin mạng đồng bộ tới Group Coordinator, ghi thêm bản ghi vào <code>__consumer_offsets</code> và chờ nhân bản đủ ISR rồi mới cho consumer đi tiếp! <em>Ước lượng nhanh (giả định độ trễ khứ hồi mạng 2 ms cho mỗi <code>commitSync()</code> trên một partition):</em> commit từng bản ghi chặn cứng tốc độ một consumer ở khoảng <code>1000 ms / 2 ms = 500 bản ghi/giây</code> — dù CPU thừa sức chạy 20.000/giây! <em>Cách tránh:</em> commit theo lô (hoặc sau mỗi N bản ghi / T mili-giây) kết hợp idempotent; chỉ dùng commit từng bản ghi cho tác vụ lưu lượng thấp nhưng chạy nặng.</p></div>

<h3>4. Chiến lược commit thủ công: <code>commitSync()</code>, <code>commitAsync()</code>, vì sao async không tự retry, và mẫu Hybrid</h3>
<p>Trên <code>KafkaConsumer</code> của Java (khi <code>enable.auto.commit=false</code>), bạn có hai phương thức commit chính — và hiểu lý do chúng được thiết kế khác nhau là một trong những điểm cộng lớn nhất khi phỏng vấn backend:</p>

<table>
  <thead>
    <tr>
      <th>Phương thức</th>
      <th>Có chặn luồng không?</th>
      <th>Tự thử lại khi lỗi tạm thời?</th>
      <th>Ảnh hưởng thông lượng</th>
      <th>Vai trò tốt nhất</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>commitSync()</code></td>
      <td><strong>Có</strong> — chờ broker xác nhận xong (hoặc hết timeout) mới đi tiếp</td>
      <td><strong>Có</strong> — tự retry các lỗi tạm thời (vd Coordinator đang chuyển leader) tới khi xong hoặc quá hạn</td>
      <td>Thấp hơn (tốn thêm 1 lượt mạng mỗi lô)</td>
      <td>Commit chốt cuối trong khối <code>finally</code> khi tắt máy, trong <code>onPartitionsRevoked()</code>, hoặc vòng lặp tải vừa phải ưu tiên đơn giản</td>
    </tr>
    <tr>
      <td><code>commitAsync()</code></td>
      <td><strong>Không</strong> — gửi yêu cầu bất đồng bộ rồi trả về ngay</td>
      <td><strong>KHÔNG!</strong> Gửi 1 lần duy nhất; báo kết quả qua <code>OffsetCommitCallback</code></td>
      <td><strong>Cao</strong> — consumer lập tức vào vòng <code>poll()</code> tiếp theo</td>
      <td>Bên trong vòng lặp <code>poll()</code> nóng của consumer tải cao</td>
    </tr>
    <tr>
      <td><strong>Mẫu Hybrid (Kết hợp)</strong></td>
      <td>Không chặn trong vòng lặp; chỉ chặn lúc rebalance / tắt máy</td>
      <td>Lô sau tự phủ lên lỗi thoáng qua của lô trước; <code>commitSync()</code> cuối tự retry an toàn</td>
      <td><strong>Cao</strong></td>
      <td><strong>Chuẩn vàng production</strong> cho consumer Java</td>
    </tr>
  </tbody>
</table>

<p><strong>Vì sao <code>commitAsync()</code> cố tình KHÔNG tự retry?</strong> Giả sử Lô 1 (offset <code>0..4</code>) gọi <code>commitAsync(5)</code> và dính lỗi mạng thoáng qua. Không chờ đợi, vòng lặp lập tức xử lý xong Lô 2 (offset <code>5..9</code>) và gọi <code>commitAsync(10)</code> — lần này <strong>thành công</strong>, đẩy kẹp đánh dấu trên broker lên <code>10</code>. Nếu <code>commitAsync(5)</code> tự động retry 100 ms sau đó rồi thành công, nó sẽ <strong>ghi đè NGƯỢC offset trên broker từ <code>10</code> tụt lùi về <code>5</code>!</strong> Nếu máy sập hoặc rebalance ngay sau đó, consumer sẽ phải đọc lặp lại vô ích 5 bản ghi đã xong. Nhờ Kafka không retry ở <code>commitAsync()</code>, một lần hụt commit thoáng qua lúc đang chạy đều hoàn toàn vô hại — <code>commitAsync(10)</code> của Lô 2 lập tức phủ lên sạch sẽ! Thời điểm DUY NHẤT mà hụt commit async gây phiền là ngay trước khi <strong>rebalance</strong> hoặc <strong>tắt êm (graceful shutdown)</strong>, vì lúc đó không còn "Lô N+1" nào chạy sau để phủ lên nữa.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Vòng poll() chính</span><span class="lz-v">Xử lý lô → cập nhật <code>record.offset() + 1</code> vào bảng <code>currentOffsets</code> → gọi <code>commitAsync(currentOffsets, callback)</code> (không chặn, ghi log/metric nếu lỗi).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Móc rebalance</span><span class="lz-v">Trong <code>ConsumerRebalanceListener.onPartitionsRevoked(partitions)</code> → gọi <code>commitSync(revokedOffsets)</code> TRƯỚC khi bàn giao partition cho thành viên khác (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Tắt êm (Shutdown)</span><span class="lz-v">Bắt <code>WakeupException</code> từ tín hiệu <code>SIGTERM</code> → trong <code>finally</code> chạy <code>try { consumer.commitSync(currentOffsets); } finally { consumer.close(); }</code> để lượt commit cuối cùng được retry và lưu chắc chắn!</span></div>
</div>

<p>Chạy <strong>Demo 3</strong> để tận mắt kiểm chứng cả (1) lỗi ghi đè ngược offset nếu retry mù quáng và (2) cách mẫu Hybrid cứu hệ thống khỏi trùng lặp sau deploy khi lỗi mạng thoáng qua rơi đúng vào lô cuối lúc nhận <code>SIGTERM</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-3-commit-offset/03-mo-phong-commit-async-nguoc-va-hybrid.mjs</span>
<span class="tok-comment">// Chạy: node chay/kafka-3-3-commit-offset/03-mo-phong-commit-async-nguoc-va-hybrid.mjs</span>
<span class="tok-comment">// Thử đổi số lần lỗi thoáng qua lúc tắt máy: TRANSIENT_FAILS=2 node chay/kafka-3-3-commit-offset/03-mo-phong-commit-async-nguoc-va-hybrid.mjs</span>

const TRANSIENT_FAILS = Math.max(1, Number(process.env.TRANSIENT_FAILS ?? 1));

<span class="tok-comment">// PHẦN 1: Vì sao commitAsync() KHÔNG tự retry khi lỗi mạng thoáng qua?</span>
function simulateAsyncRollbackBug() {
  <span class="tok-comment">// Broker đang giữ offset 0. Consumer xử lý xong Lô 1 (0..4 -&gt; commit 5) và Lô 2 (5..9 -&gt; commit 10).</span>
  function run(naiveRetryOldCommit) {
    let brokerCommitted = 0;
    const events = [];

    <span class="tok-comment">// Bước 1: Lô 1 gọi commitAsync(5) -&gt; timeout tạm thời (chưa tới broker)</span>
    events.push('Lô 1 (0..4) gọi commitAsync(5) -&gt; lỗi mạng tạm thời');

    <span class="tok-comment">// Bước 2: Lô 2 xử lý xong, gọi commitAsync(10) -&gt; THÀNH CÔNG!</span>
    brokerCommitted = 10;
    events.push(&#96;Lô 2 (5..9) gọi commitAsync(10) -&gt; THÀNH CÔNG (broker=&#36;{brokerCommitted})&#96;);

    <span class="tok-comment">// Bước 3: Nếu Lô 1 tự retry mù quáng sau khi Lô 2 đã xong:</span>
    if (naiveRetryOldCommit) {
      brokerCommitted = 5; <span class="tok-comment">// GHI ĐÈ NGƯỢC 10 -&gt; 5!</span>
      events.push(&#96;Lô 1 retry mù quáng commit(5) -&gt; GHI ĐÈ NGƯỢC! (broker=&#36;{brokerCommitted})&#96;);
    } else {
      events.push(&#96;Kafka commitAsync KHÔNG retry lô cũ -&gt; giữ nguyên (broker=&#36;{brokerCommitted})&#96;);
    }

    const replayedIfCrashNow = 10 - brokerCommitted;
    return { brokerCommitted, replayedIfCrashNow, events };
  }

  return {
    buggy: run(true),
    kafkaReal: run(false),
  };
}

<span class="tok-comment">// PHẦN 2: Tắt êm (SIGTERM lúc deploy) — chỉ commitAsync vs mẫu Hybrid (commitAsync + finally commitSync)</span>
function simulateGracefulShutdown() {
  const BATCHES = [
    { name: 'Lô 1 (0..4)', nextOffset: 5, transientFails: 0 },
    { name: 'Lô 2 (5..9)', nextOffset: 10, transientFails: 0 },
    { name: 'Lô 3 (10..14)', nextOffset: 15, transientFails: TRANSIENT_FAILS },
  ];

  function run(strategy) {
    let brokerCommitted = 0;
    let remainingFailsOnLast = TRANSIENT_FAILS;
    let syncRetries = 0;

    function tryCommit(nextOffset) {
      if (nextOffset === 15 &amp;&amp; remainingFailsOnLast &gt; 0) {
        remainingFailsOnLast--;
        return false; <span class="tok-comment">// lỗi tạm thời (vd broker đang chuyển leader __consumer_offsets)</span>
      }
      brokerCommitted = nextOffset;
      return true;
    }

    <span class="tok-comment">// Vòng poll() chính: dùng commitAsync() không chặn để giữ thông lượng cao</span>
    let lastProcessedNext = 0;
    for (const b of BATCHES) {
      lastProcessedNext = b.nextOffset;
      tryCommit(b.nextOffset); <span class="tok-comment">// commitAsync: gửi 1 lần, không retry</span>
    }

    <span class="tok-comment">// &gt;&gt;&gt; Nhận tín hiệu SIGTERM (deploy phiên bản mới) ngay sau Lô 3! &lt;&lt;&lt;</span>
    if (strategy === 'HYBRID_ASYNC_PLUS_FINAL_SYNC') {
      <span class="tok-comment">// Khối finally: commitSync() tự retry cho tới khi thành công (hoặc hết timeout)</span>
      while (brokerCommitted &lt; lastProcessedNext &amp;&amp; syncRetries &lt; 5) {
        syncRetries++;
        if (tryCommit(lastProcessedNext)) break;
      }
    }

    const dupAfterDeploy = lastProcessedNext - brokerCommitted;
    return { strategy, brokerCommitted, syncRetries, dupAfterDeploy };
  }

  return {
    asyncOnly: run('ASYNC_ONLY'),
    hybrid: run('HYBRID_ASYNC_PLUS_FINAL_SYNC'),
  };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Cấu hình: lỗi thoáng qua ở lô cuối lúc SIGTERM = &#36;{TRANSIENT_FAILS} lần&#96;);

const p1 = simulateAsyncRollbackBug();
console.log('&#92;n--- PHẦN 1: Vì sao commitAsync() KHÔNG tự retry? ---');
console.log('[Nếu tự retry mù quáng]');
for (const e of p1.buggy.events) console.log(&#96;  - &#36;{e}&#96;);
console.log(&#96;  =&gt; committed=&#36;{p1.buggy.brokerCommitted} | tụt lùi nếu sập=&#36;{p1.buggy.replayedIfCrashNow} bản ghi&#96;);

console.log('[Hành vi thật của Kafka commitAsync()]');
for (const e of p1.kafkaReal.events) console.log(&#96;  - &#36;{e}&#96;);
console.log(&#96;  =&gt; committed=&#36;{p1.kafkaReal.brokerCommitted} | tụt lùi nếu sập=&#36;{p1.kafkaReal.replayedIfCrashNow} bản ghi&#96;);

const p2 = simulateGracefulShutdown();
console.log('&#92;n--- PHẦN 2: Tắt êm (SIGTERM) — commitAsync đơn thuần vs Mẫu Hybrid ---');
console.log(
  &#96;Chỉ commitAsync()                  | committed=&#36;{p2.asyncOnly.brokerCommitted}/15 | retry cuối=&#36;{p2.asyncOnly.syncRetries} | trùng sau deploy=&#36;{p2.asyncOnly.dupAfterDeploy}&#96;
);
console.log(
  &#96;Hybrid (Async + finally commitSync)| committed=&#36;{p2.hybrid.brokerCommitted}/15 | retry cuối=&#36;{p2.hybrid.syncRetries} | trùng sau deploy=&#36;{p2.hybrid.dupAfterDeploy}&#96;
);</code></pre>
<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — máy bạn sẽ ra đúng các con số đếm này):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Cấu hình: lỗi thoáng qua ở lô cuối lúc SIGTERM = 1 lần

--- PHẦN 1: Vì sao commitAsync() KHÔNG tự retry? ---
[Nếu tự retry mù quáng]
  - Lô 1 (0..4) gọi commitAsync(5) -&gt; lỗi mạng tạm thời
  - Lô 2 (5..9) gọi commitAsync(10) -&gt; THÀNH CÔNG (broker=10)
  - Lô 1 retry mù quáng commit(5) -&gt; GHI ĐÈ NGƯỢC! (broker=5)
  =&gt; committed=5 | tụt lùi nếu sập=5 bản ghi
[Hành vi thật của Kafka commitAsync()]
  - Lô 1 (0..4) gọi commitAsync(5) -&gt; lỗi mạng tạm thời
  - Lô 2 (5..9) gọi commitAsync(10) -&gt; THÀNH CÔNG (broker=10)
  - Kafka commitAsync KHÔNG retry lô cũ -&gt; giữ nguyên (broker=10)
  =&gt; committed=10 | tụt lùi nếu sập=0 bản ghi

--- PHẦN 2: Tắt êm (SIGTERM) — commitAsync đơn thuần vs Mẫu Hybrid ---
Chỉ commitAsync()                  | committed=10/15 | retry cuối=0 | trùng sau deploy=5
Hybrid (Async + finally commitSync)| committed=15/15 | retry cuối=1 | trùng sau deploy=0</div>

<div class="callout warn"><p><strong>Còn khi gặp lỗi TẠM THỜI giữa lô (vd PostgreSQL sập tạm thời)? Chỉ không commit thôi là chưa đủ — phải dùng <code>seek()</code>!</strong> Nhớ lại Mục 1: <code>poll()</code> đã đẩy con trỏ trong RAM (<code>position</code>) vượt qua lô vừa kéo. Nếu bản ghi <code>42</code> lỗi vì CSDL mất kết nối tạm thời mà bạn chỉ bắt lỗi rồi bỏ qua không commit, bản ghi kế tiếp (<code>43</code>) vẫn tiếp tục chạy — và đến khi bạn commit <code>44</code>, con trỏ duy nhất của Kafka sẽ nhảy thẳng qua mặt <code>42</code> vĩnh viễn! Để xử lý lỗi tạm thời an toàn mà không làm mất bản ghi hay tống nhầm dữ liệu hợp lệ sang Dead-Letter Topic (DLT chỉ dành cho lỗi <em>không thể tự khỏi</em>):</p>
<ul>
  <li><strong>1. Tua ngược con trỏ trong RAM bằng <code>seek()</code>:</strong> Trong Java gọi <code>consumer.seek(new TopicPartition(rec.topic(), rec.partition()), rec.offset())</code>; trong KafkaJS gọi <code>consumer.seek({ topic, partition, offset: message.offset })</code> (và khi đặt <code>eachBatchAutoResolve: false</code>, không gọi <code>resolveOffset</code> cho bản ghi lỗi).</li>
  <li><strong>2. Dừng xử lý phần còn lại của partition đó</strong> trong lô hiện tại (<code>break</code>) để không xử lý sai thứ tự <code>43, 44</code> và không commit vượt quá <code>42</code>.</li>
  <li><strong>3. Chờ giảm tải (backoff) hoặc <code>pause()</code>:</strong> Chờ trước khi thử lại — hoặc tốt hơn nữa là gọi <code>consumer.pause(Collections.singleton(tp))</code> (KafkaJS: <code>consumer.pause([{ topic, partitions: [partition] }])</code>) trong khi vẫn duy trì vòng <code>poll()</code> rỗng / heartbeat để không vượt quá <code>max.poll.interval.ms</code> gây bão rebalance, rồi gọi <code>resume()</code> khi CSDL phục hồi.</li>
</ul></div>

<h3>5. Mã client thật (Java, Spring Kafka, Node.js KafkaJS) và lệnh CLI kiểm tra / đặt lại offset</h3>
<p>Giờ hãy chuyển toàn bộ nguyên lý vừa chứng minh thành mã nguồn thật dùng được trên Java, Spring Boot và Node.js, kèm bộ lệnh CLI xử lý sự cố. <em>(Các đoạn mã client và lệnh CLI dưới đây không chạy trong bài — cần broker Kafka 4.4.0 chạy Docker ở máy bạn, dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>; hành vi commit/sập tương đương đã chạy thật ở các Demo 1–3 phía trên.)</em></p>

<h4>5.1 Java (<code>kafka-clients</code>) — Commit tay mẫu Hybrid + <code>onPartitionsRevoked</code> + tắt êm</h4>
<pre><code class="language-java"><span class="tok-comment">// LabFlowManualCommitConsumer.java (org.apache.kafka:kafka-clients)</span>
import org.apache.kafka.clients.consumer.*;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.errors.WakeupException;
import org.apache.kafka.common.serialization.StringDeserializer;

import java.time.Duration;
import java.util.*;

public class LabFlowManualCommitConsumer {
  public static void main(String[] args) {
    Properties props = new Properties();
    props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
    props.put(ConsumerConfig.GROUP_ID_CONFIG, "labflow.billing.v1");
    props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
    props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
    <span class="tok-comment">// QUAN TRỌNG: tắt auto-commit để tự commit chặt chẽ SAU khi xử lý</span>
    props.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, "false");
    props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");

    KafkaConsumer&lt;String, String&gt; consumer = new KafkaConsumer&lt;&gt;(props);
    Map&lt;TopicPartition, OffsetAndMetadata&gt; currentOffsets = new HashMap&lt;&gt;();

    Thread mainThread = Thread.currentThread();
    Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
      consumer.wakeup(); <span class="tok-comment">// đánh thức poll() sạch sẽ khi nhận SIGTERM</span>
      try { mainThread.join(); } catch (InterruptedException ignored) {}
    }));

    ConsumerRebalanceListener listener = new ConsumerRebalanceListener() {
      @Override
      public void onPartitionsRevoked(Collection&lt;TopicPartition&gt; partitions) {
        <span class="tok-comment">// Chỉ commit những partition sắp bị thu hồi (đồng bộ, có retry!)</span>
        Map&lt;TopicPartition, OffsetAndMetadata&gt; toCommit = new HashMap&lt;&gt;();
        for (TopicPartition tp : partitions) {
          OffsetAndMetadata meta = currentOffsets.remove(tp);
          if (meta != null) toCommit.put(tp, meta);
        }
        if (!toCommit.isEmpty()) {
          consumer.commitSync(toCommit);
        }
      }
      @Override
      public void onPartitionsAssigned(Collection&lt;TopicPartition&gt; partitions) {}
    };

    try {
      consumer.subscribe(List.of("labflow.penalties"), listener);
      while (true) {
        ConsumerRecords&lt;String, String&gt; records = consumer.poll(Duration.ofMillis(500));
        for (ConsumerRecord&lt;String, String&gt; rec : records) {
          <span class="tok-comment">// 1. Chạy nghiệp vụ idempotent TRƯỚC (vd ghi DB)</span>
          processPenalty(rec);
          <span class="tok-comment">// 2. Lưu offset KẾ TIẾP (+ 1!) cho đúng partition vừa xử lý</span>
          currentOffsets.put(
            new TopicPartition(rec.topic(), rec.partition()),
            new OffsetAndMetadata(rec.offset() + 1)
          );
        }
        if (!records.isEmpty()) {
          <span class="tok-comment">// 3. Commit bất đồng bộ nhanh cuối mỗi lô; copy map để tránh sửa đổi đè</span>
          Map&lt;TopicPartition, OffsetAndMetadata&gt; snapshot = new HashMap&lt;&gt;(currentOffsets);
          consumer.commitAsync(snapshot, (offsets, ex) -&gt; {
            if (ex != null) {
              System.err.println("Async commit failed for " + offsets + ": " + ex.getMessage());
            }
          });
        }
      }
    } catch (WakeupException expected) {
      <span class="tok-comment">// Đường thoát tắt êm bình thường</span>
    } finally {
      try {
        if (!currentOffsets.isEmpty()) {
          consumer.commitSync(currentOffsets); <span class="tok-comment">// Chốt đồng bộ CÓ retry lần cuối</span>
        }
      } finally {
        consumer.close(); <span class="tok-comment">// Gửi LeaveGroup để nhóm chia lại partition ngay lập tức</span>
      }
    }
  }

  private static void processPenalty(ConsumerRecord&lt;String, String&gt; rec) {
    System.out.printf("Charged penalty %s-%d@%d: %s%n",
      rec.topic(), rec.partition(), rec.offset(), rec.value());
  }
}</code></pre>

<h4>5.2 Spring for Apache Kafka — <code>AckMode.MANUAL_IMMEDIATE</code></h4>
<p>Trong Spring Boot (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>), listener container của các bản Spring Kafka hiện đại thực tế tự tắt <code>enable.auto.commit</code> của Kafka và dùng mặc định <code>AckMode.BATCH</code> — tức Spring tự gọi commit sau khi hàm <code>@KafkaListener</code> xử lý hết toàn bộ lô từ <code>poll()</code>. Khi bạn muốn tự quyết định chính xác dòng nào mới được commit, đặt <code>ack-mode: manual_immediate</code> và nhận tham số <code>Acknowledgment</code>:</p>
<pre><code class="language-yaml"><span class="tok-comment"># application.yml</span>
spring:
  kafka:
    bootstrap-servers: localhost:9092
    consumer:
      group-id: labflow.billing.v1
      enable-auto-commit: false
      auto-offset-reset: earliest
    listener:
      ack-mode: manual_immediate</code></pre>
<pre><code class="language-java"><span class="tok-comment">// PenaltyListener.java (Spring for Apache Kafka)</span>
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Component;

@Component
public class PenaltyListener {
  @KafkaListener(topics = "labflow.penalties", groupId = "labflow.billing.v1")
  public void onPenalty(ConsumerRecord&lt;String, String&gt; record, Acknowledgment ack) {
    <span class="tok-comment">// QUAN TRỌNG: Khoá chống trùng phải là eventId duy nhất trong payload (hoặc topic-partition-offset),</span>
    <span class="tok-comment">// TUYỆT ĐỐI KHÔNG dùng record.key() (vd studentId — sẽ nuốt mất các phiếu phạt hợp lệ sau đó!)</span>
    String eventId = extractEventId(record);
    <span class="tok-comment">// 1. Ghi CSDL chống trùng TRƯỚC (chung transaction CSDL với ràng buộc UNIQUE(event_id))</span>
    savePenaltyInvoiceIdempotently(eventId, record.value());
    <span class="tok-comment">// 2. Chỉ commit SAU khi nghiệp vụ đã thành công</span>
    ack.acknowledge();
  }

  private String extractEventId(ConsumerRecord&lt;String, String&gt; record) {
    <span class="tok-comment">// Ngoài production: đọc eventId duy nhất từ JSON record.value() (vd Jackson ObjectMapper);</span>
    <span class="tok-comment">// dự phòng ghép (topic, partition, offset) nếu payload chưa có mã sự kiện riêng</span>
    return record.topic() + "-" + record.partition() + "-" + record.offset();
  }

  private void savePenaltyInvoiceIdempotently(String eventId, String payload) {
    <span class="tok-comment">// PostgreSQL INSERT ... ON CONFLICT (event_id) DO NOTHING (Bài 4.2)</span>
  }
}</code></pre>
<p><strong>Vì sao KHÔNG được truyền <code>record.key()</code> làm khoá chống trùng?</strong> Trong Kafka, <code>record.key()</code> thường là khoá định tuyến thực thể — ví dụ mã sinh viên <code>studentId</code> (<code>"SV2024001"</code>) để mọi sự kiện của cùng một sinh viên rơi vào chung một partition giữ đúng thứ tự. Nếu người mới lấy <code>record.key()</code> đưa vào <code>INSERT ... ON CONFLICT DO NOTHING</code>, phiếu phạt <em>đầu tiên</em> của sinh viên đó được ghi, còn mọi phiếu phạt hợp lệ tiếp theo trong suốt học kỳ sẽ bị <strong>nuốt mất âm thầm</strong>! Luôn dùng khoá chống trùng là mã sự kiện duy nhất (<code>eventId</code> trong payload, hoặc bộ ba <code>(topic, partition, offset)</code> nếu payload chưa có mã riêng).</p>

<div class="callout danger"><p><strong>Bẫy mất dữ liệu nghiêm trọng trên Spring Kafka — <code>DefaultErrorHandler</code> mặc định chỉ ghi log rồi BỎ QUA bản ghi lỗi!</strong> Kể cả khi bạn đặt <code>ack-mode: manual_immediate</code>, nếu hàm <code>@KafkaListener</code> ném ngoại lệ chưa xử lý, <code>DefaultErrorHandler</code> mặc định của Spring chỉ thử lại vài lần (mặc định 9 lần thử lại / tổng 10 lượt với độ trễ 0 ms), hết lượt là <strong>chỉ ghi log rồi BỎ QUA bản ghi đó</strong> — để các lần commit kế tiếp vượt qua nó luôn (mất dữ liệu âm thầm)! Luôn cấu hình <code>DefaultErrorHandler</code> kèm <code>DeadLetterPublishingRecoverer</code> để đẩy các bản ghi hết lượt thử sang Dead-Letter Topic thay vì bỏ rơi (chi tiết thiết kế DLT &amp; retry topic ở <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>):</p></div>
<pre><code class="language-java"><span class="tok-comment">// KafkaErrorHandlingConfig.java (Spring for Apache Kafka)</span>
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.backoff.FixedBackOff;

@Configuration
public class KafkaErrorHandlingConfig {
  @Bean
  public DefaultErrorHandler errorHandler(KafkaTemplate&lt;Object, Object&gt; template) {
    <span class="tok-comment">// Đẩy bản ghi hết lượt retry sang &lt;topic&gt;-dlt thay vì chỉ ghi log rồi bỏ qua!</span>
    DeadLetterPublishingRecoverer recoverer = new DeadLetterPublishingRecoverer(template);
    <span class="tok-comment">// Thử lại 3 lần, mỗi lần cách nhau 2 giây trước khi đưa vào DLT (xem Bài 4.4 &amp; 6.1)</span>
    return new DefaultErrorHandler(recoverer, new FixedBackOff(2000L, 3L));
  }
}</code></pre>

<h4>5.3 Node.js (<code>KafkaJS</code>) — Commit tay với <code>autoCommit: false</code>, <code>resolveOffset()</code> và <code>BigInt + 1n</code></h4>
<p>Trong Node.js dùng KafkaJS (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>), đặt <code>autoCommit: false</code> trong <code>consumer.run(...)</code> trao quyền commit cho mã của bạn. Hãy nắm chắc ba chi tiết cực quan trọng của KafkaJS: (1) <strong><code>resolveOffset(message.offset)</code> và <code>consumer.commitOffsets(...)</code> là hai việc KHÁC NHAU!</strong> Khi bạn tắt <code>eachBatchAutoResolve: false</code>, lời gọi <code>consumer.commitOffsets(...)</code> chỉ lưu mốc bền vững vào <code>__consumer_offsets</code> trên broker, <em>nhưng KHÔNG dời con trỏ fetch nội bộ trong RAM</em> của consumer đang chạy — nếu quên gọi <code>resolveOffset(message.offset)</code>, consumer đang chạy có thể kéo và xử lý lặp đi lặp lại đúng một lô mãi không dứt! Hãy gọi <code>resolveOffset(message.offset)</code> sau mỗi bản ghi đã xử lý xong (kể cả nhánh value rỗng — lưu ý hàm này nhận offset <em>vừa xử lý</em>, KafkaJS tự cộng <code>+ 1</code> bên trong), rồi cuối lô gọi <code>consumer.commitOffsets(...)</code> để chốt bền vững lên broker; (2) <code>consumer.commitOffsets(...)</code> yêu cầu truyền <strong>offset KẾ TIẾP</strong> (<code>(BigInt(lastProcessedOffset) + 1n).toString()</code> — luôn dùng <code>BigInt</code> vì offset Kafka là số nguyên 64-bit, có thể vượt ngưỡng an toàn <code>Number.MAX_SAFE_INTEGER</code> của JavaScript); (3) gọi <code>heartbeat()</code> định kỳ khi lô xử lý chậm:</p>
<pre><code class="language-javascript"><span class="tok-comment">// labflow-penalty-consumer.mjs (cần npm i kafkajs và Docker Kafka Bài 0.2 trên máy bạn)</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-billing-node', brokers: ['localhost:9092'] });
const consumer = kafka.consumer({ groupId: 'labflow.billing.v1' });

async function applyPenaltyIdempotently(event) {
  <span class="tok-comment">// Ghi PostgreSQL có ràng buộc UNIQUE(event_id) chống trùng (Bài 4.2)</span>
  console.log(&#96;Applied penalty event=&#36;{event.eventId} amount=&#36;{event.amountVnd}&#96;);
}

async function start() {
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.penalties', fromBeginning: true });

  await consumer.run({
    autoCommit: false, <span class="tok-comment">// Tắt commit tự động; tự quyết định lúc commit lên broker</span>
    eachBatchAutoResolve: false, <span class="tok-comment">// Tự gọi resolveOffset() sau từng bản ghi xong</span>
    eachBatch: async ({ batch, resolveOffset, isRunning, isStale, heartbeat }) =&gt; {
      let lastProcessedOffset = null;

      for (const message of batch.messages) {
        if (!isRunning() || isStale()) break;
        const raw = message.value ? message.value.toString('utf8') : null;
        if (!raw) {
          <span class="tok-comment">// Vẫn phải dời con trỏ fetch nội bộ của KafkaJS cho bản ghi value rỗng / tombstone</span>
          resolveOffset(message.offset);
          lastProcessedOffset = message.offset;
          continue;
        }
        const event = JSON.parse(raw);
        await applyPenaltyIdempotently(event);
        <span class="tok-comment">// 1. Dời con trỏ fetch nội bộ trong RAM của KafkaJS (truyền offset vừa xử lý)</span>
        resolveOffset(message.offset);
        lastProcessedOffset = message.offset;
        await heartbeat(); <span class="tok-comment">// Giữ phiên sống khi lô xử lý chậm</span>
      }

      if (lastProcessedOffset !== null) {
        <span class="tok-comment">// 2. Chốt bền vững offset KẾ TIẾP (+ 1n bằng BigInt!) lên __consumer_offsets của broker</span>
        const nextOffset = (BigInt(lastProcessedOffset) + 1n).toString();
        await consumer.commitOffsets([
          { topic: batch.topic, partition: batch.partition, offset: nextOffset },
        ]);
      }
    },
  });
}

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, async () =&gt; {
    await consumer.disconnect();
    process.exit(0);
  });
}

start().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<h4>5.4 Lệnh CLI <code>kafka-consumer-groups.sh</code> — Soi offset đã commit và tua lại an toàn</h4>
<pre><code class="language-bash"><span class="tok-comment"># 1. Xem CURRENT-OFFSET (đã commit), LOG-END-OFFSET và LAG theo từng partition</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --describe --group labflow.billing.v1

<span class="tok-comment"># 2. Xem trước việc tua lùi 10 offset trên MỖI partition (dùng labflow.penalties:0 nếu chỉ tua partition 0; LUÔN chạy --dry-run trước!)</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --group labflow.billing.v1 &#92;
  --topic labflow.penalties --reset-offsets --shift-by -10 --dry-run

<span class="tok-comment"># 3. Thực thi tua về đầu (CHỈ chạy được khi toàn bộ consumer trong nhóm đã TẮT / trạng thái Empty!)</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --group labflow.billing.v1 &#92;
  --topic labflow.penalties --reset-offsets --to-earliest --execute

<span class="tok-comment"># 4. Tua về đúng mốc thời gian (ISO-8601 UTC) để chạy lại sau sự cố</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --group labflow.billing.v1 &#92;
  --topic labflow.penalties --reset-offsets --to-datetime 2026-12-07T00:00:00.000 --execute</code></pre>
<p>Khi chạy lệnh số 1 trên Docker Kafka ở máy bạn, hãy đọc các cột <code>TOPIC</code>, <code>PARTITION</code>, <code>CURRENT-OFFSET</code>, <code>LOG-END-OFFSET</code> và <code>LAG</code>. Nhớ rằng <code>CURRENT-OFFSET</code> chính là offset <em>kế tiếp</em> đang lưu trong <code>__consumer_offsets</code>, và <code>LAG = LOG-END-OFFSET − CURRENT-OFFSET</code>. Ở lệnh số 2, nhớ rằng <code>--shift-by -N</code> sẽ lùi <code>N</code> offset <strong>trên TỪNG partition</strong> của topic đó (nên chỉ định <code>--topic labflow.penalties:0</code> nếu bạn chỉ muốn lùi riêng partition 0). Chú ý ở các lệnh 2–4: Kafka từ chối chạy <code>--reset-offsets --execute</code> khi vẫn còn bất kỳ consumer nào đang kết nối vào nhóm đó (nhóm bắt buộc ở trạng thái <code>Empty</code>) — vì nếu không, lượt commit tiếp theo của consumer đang chạy sẽ lập tức ghi đè mất lệnh tua tay của bạn!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy thẳng <code>--reset-offsets --execute</code> mà bỏ qua <code>--dry-run</code> (hoặc quên <code>offsets.retention.minutes=10080</code> khi dừng dịch vụ lâu).</strong> Thứ nhất, gõ nhầm <code>--to-latest</code> thay vì <code>--to-earliest</code> trên nhóm thu phí production sẽ nhảy cóc bỏ qua sạch mọi phiếu chưa xử lý cho tới khi khách hàng khiếu nại vài ngày sau — luôn chạy <code>--dry-run</code> trước, lưu lại output <code>--describe</code> cũ làm mốc hoàn tác, và nhờ đồng đội soát lệnh trước khi bấm Enter. Thứ hai, nếu một consumer group tắt máy không commit quá <code>offsets.retention.minutes</code> (mặc định <code>10080</code> phút = 7 ngày trên Kafka 4.x), broker sẽ tự xoá committed offset của nhóm khỏi <code>__consumer_offsets</code>! Sang ngày thứ 8 khi bạn bật lại dịch vụ, Kafka coi đó là nhóm mới tinh và chạy <code>auto.offset.reset</code> (mặc định <code>latest</code> ⇒ âm thầm bỏ qua toàn bộ dữ liệu phát sinh trong 7 ngày tắt máy!).</p></div>

<h3>6. "Nếu… thì sao", sự cố thật, bài học từ cuongthai.com và góc kẻ xấu</h3>
<p>Kiểm lại độ vững của mô hình tư duy bằng 4 tình huống "nếu… thì sao" rất hay gặp lúc làm đồ án nhóm hay đi thực tập:</p>
<ol>
  <li><strong>Nếu xử lý lỗi ở offset 42 khi <code>enable.auto.commit=false</code>, bạn bắt exception, không commit rồi cho vòng lặp chạy tiếp thì sao?</strong> Coi chừng sập bẫy! <em>Con trỏ trong RAM</em> của consumer đã nhảy sang <code>43</code> rồi. Đến khi offset <code>43</code> xử lý thành công và bạn commit <code>44</code>, con trỏ duy nhất của Kafka nhảy thẳng qua mặt <code>42</code> — thế là bản ghi <code>42</code> bị <strong>bỏ rơi âm thầm</strong>! Cách làm đúng tuỳ theo loại lỗi:
    <ul>
      <li><strong>Lỗi vĩnh viễn / Poison Pill</strong> (JSON hỏng, sai schema — thử lại bao nhiêu lần cũng không tự khỏi): đẩy <code>42</code> sang <strong>Dead-Letter Topic (DLT — khay thư chết)</strong> trước, <em>rồi</em> mới commit <code>43</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>).</li>
      <li><strong>Lỗi tạm thời</strong> (PostgreSQL sập tạm thời, HTTP 503): <em>không</em> đẩy sang DLT; hãy tua ngược con trỏ trong RAM bằng <code>consumer.seek(tp, 42)</code> (KafkaJS: <code>consumer.seek({ topic, partition, offset: '42' })</code>), dừng xử lý phần còn lại của partition đó trong lô hiện tại, rồi backoff hoặc gọi <code>consumer.pause(...)</code> cho tới khi hệ thống phụ thuộc phục hồi!</li>
    </ul>
  </li>
  <li><strong>Nếu <code>commitSync()</code> bất ngờ ném lỗi <code>CommitFailedException</code> thì sao?</strong> Nghĩa là consumer của bạn xử lý một lô lâu vượt quá <code>max.poll.interval.ms</code> (mặc định <code>300000</code> ms = 5 phút), nên Group Coordinator đã loại bạn khỏi nhóm và giao partition sang cho thành viên khác. Kafka chủ động từ chối lượt commit trễ đó để không phá tiến độ của chủ mới (xem kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>).</li>
  <li><strong>Nếu bạn chia bản ghi ra 10 luồng song song trong cùng một consumer để gọi API ngoài nhanh hơn thì commit thế nào?</strong> Bạn không được phép gọi commit <code>record.offset() + 1</code> mỗi khi một luồng xong! Bạn phải tự viết bộ theo dõi liên tục (chỉ được commit <code>k + 1</code> khi <em>mọi</em> offset <code>&lt;= k</code> đều đã xong) — hoặc chọn cách mở rộng đơn giản và an toàn hơn của Kafka: tăng số partition và thêm tiến trình consumer.</li>
  <li><strong>Nếu consumer vừa commit xong vào <code>__consumer_offsets</code> mà broker giữ leader của partition <code>__consumer_offsets</code> đó sập ngay lập tức thì sao?</strong> Cũng giống topic thường, trên production <code>__consumer_offsets</code> được nhân bản trên nhiều broker (thường replication factor 3). Chỉ các offset đã chép đủ sang ISR mới sống sót qua sự cố chết broker, nên production không bao giờ chạy cụm 1 broker.</li>
</ol>

<p><strong>Bài học sự cố thực tế từ blog kỹ thuật chính thống:</strong></p>
<ul>
  <li><strong>Cloudflare (24/01/2023)</strong> — trong bài <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare chứng minh vì sao <strong>tốc độ tiến lên của committed offset</strong> mới là nhịp tim thật của consumer. Các pod Kubernetes của họ có thể vẫn giữ kết nối TCP tới broker (khiến liveness probe cũ báo "khoẻ") nhưng bên trong đã kẹt cứng và không commit thêm offset nào nữa. Cloudflare đã đổi cơ chế tự phục hồi sang theo dõi xem committed offset / consumer lag có thật sự nhích lên không — tự động khởi động lại pod bị kẹt để nhóm tiếp tục tiến độ.</li>
</ul>

<div class="note-ct"><strong>Liên hệ thật với cuongthai.com (19–20/08/2026):</strong> Ba sự cố có thật phản chiếu y hệt các lỗi commit offset: (1) Có lần script deploy đẩy <code>HEAD</code> <em>tại thời điểm đẩy</em> thay vì đúng mã commit (SHA) đã thực sự deploy, làm các commit chưa deploy lọt ra ngoài — hệt như auto-commit chốt vị trí mới kéo về thay vì chốt chính xác offset <em>vừa xử lý xong</em> (<code>offset + 1</code>)! (2) Ngày <strong>19–20/08/2026</strong>, nhiều phiên phát hành app desktop chạy chồng lên nhau đã tăng số phiên bản (dời kẹp đánh dấu lên trước) nhưng nhiều phiên bản <em>không bao giờ được phát hành</em> ("ai cũng tưởng đã xong") — y hệt <strong>commit trước khi xử lý (at-most-once)</strong> gây mất việc âm thầm — trong khi một phiên bản khác bị dựng đè hai lượt (tác dụng trùng khi thiếu chốt idempotent). (3) Một lỗi rất hay gặp là chạy dev/test bằng khoá thật làm gửi hàng loạt email báo cáo thật ra ngoài — lời nhắc đắt giá rằng với consumer at-least-once, mỗi lần sập máy trước commit sẽ phát lại lô cũ, nên mọi tác dụng ra ngoài (gửi email, thanh toán, tải tệp lên R2) đều phải có chốt chống trùng!</div>

<div class="callout danger"><p><strong>Góc nhìn kẻ xấu (kịch bản giả định — không gán cho công ty có tên):</strong> Kẻ tấn công hoặc một script nội bộ bị chiếm quyền có thể lợi dụng cơ chế commit offset ra sao nếu cụm Kafka phân quyền lỏng lẻo?</p>
<ul>
  <li><strong>Phá hoại offset để "bịt mắt" hệ thống (Offset Sabotage):</strong> Nếu thiếu Kafka ACL chặn quyền <code>READ</code>/<code>WRITE</code> trên <code>group.id</code> của dịch vụ phát hiện gian lận hay kiểm toán, kẻ xấu lọt vào mạng broker chỉ cần chạy <code>--reset-offsets --to-latest</code> hoặc gửi gói <code>OffsetCommit</code> giả đẩy kẹp đánh dấu nhảy qua hàng nghìn giao dịch bất thường — hệ thống giám sát an ninh bị mù hoàn toàn trong khi biểu đồ vẫn báo xanh <code>LAG = 0</code>!</li>
  <li><strong>Khai thác lặp lại giao dịch bằng cách chặn commit (Replay Amplification):</strong> Với một consumer chưa idempotent dùng commit-sau-xử-lý, kẻ xấu cố tình gây nghẽn hoặc kích crash/OOM liên tục ngay trước bước commit khiến Kafka phát lại cả lô chưa commit nhiều lần — khuếch đại hoàn tiền trùng, cấp voucher trùng hoặc xả bão SMS/email.</li>
  <li><strong>Cách phòng:</strong> Bật TLS + SASL + phân quyền <strong>Kafka ACL</strong> chặt theo từng dịch vụ trên cả <code>Topic</code> lẫn <code>Group</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>); ghi nhật ký kiểm toán và bắt buộc soát chéo cho mọi lệnh CLI <code>--reset-offsets</code>; đặt cảnh báo khi committed offset nhảy bất thường (nhảy cóc về trước hoặc tua lùi đột ngột); và thiết kế mọi consumer có tác dụng tiền bạc/bên ngoài phải <strong>idempotent</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội backend vận hành hệ thống lớn (ngân hàng, viễn thông, thương mại điện tử), việc commit offset được chuẩn hoá thành 5 kỷ luật thay vì để mỗi lập trình viên tự cấu hình tuỳ hứng:</p>
<ul>
  <li><strong>Cấm <code>enable.auto.commit=true</code> trên các topic nghiệp vụ cốt lõi:</strong> Bộ khung (starter template) Spring Boot / Node.js của công ty đặt mặc định commit thủ công sau khi xử lý kèm ghi CSDL idempotent; auto-commit hoặc commit-trước-xử-lý chỉ được duyệt riêng cho luồng đo đạc/telemetry chấp nhận rơi rớt.</li>
  <li><strong>Bắt buộc có tắt êm (graceful shutdown) + móc <code>onPartitionsRevoked</code> trong template:</strong> Mọi dịch vụ consumer đều bắt <code>SIGTERM</code> (khớp <code>terminationGracePeriodSeconds</code> của Kubernetes) để dừng kéo lô mới, xử lý nốt lô đang dở, chạy <code>commitSync()</code> chốt cuối rồi gọi <code>close()</code> / <code>disconnect()</code> — cộng thêm commit những partition sắp trả trong <code>onPartitionsRevoked()</code>.</li>
  <li><strong>Runbook 2 người soát cho lệnh <code>--reset-offsets</code>:</strong> Quy trình vận hành cấm chạy thẳng <code>--reset-offsets --execute</code>: kỹ sư phải (1) tắt toàn bộ consumer và xác nhận <code>State: Empty</code>, (2) chụp lưu offset hiện tại qua <code>--describe</code>, (3) chạy <code>--dry-run</code> nhờ đồng đội soát, và (4) kiểm tra tính idempotent của dịch vụ trước khi cho đọc lại.</li>
  <li><strong>Giám sát vận tốc tiến lên của committed offset và chỉnh <code>offsets.retention.minutes</code>:</strong> Cảnh báo ngay khi <code>LAG &gt; 0</code> MÀ committed offset đứng im quá N phút (bài học Cloudflare 2023 — <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>), và kiểm tra <code>offsets.retention.minutes</code> (mặc định <code>10080</code> = 7 ngày) đủ dài khi dịch vụ/nhóm consumer bị <strong>TẮT hẳn (trạng thái <code>Empty</code>)</strong> lâu hơn 7 ngày — ví dụ job chạy theo đợt định kỳ hoặc môi trường tắt qua kỳ nghỉ (lưu ý: miễn nhóm vẫn còn consumer đang hoạt động và subscribe topic thì offset KHÔNG hết hạn, dù topic im ắng bao lâu).</li>
  <li><strong>Viết test tích hợp giả lập sập máy trong CI:</strong> Dùng Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) để cố tình ngắt consumer giữa lô trước khi commit, bật consumer thứ hai cùng nhóm và kiểm chứng 0 bản ghi bị mất và 0 dòng dữ liệu bị nhân đôi trong CSDL.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Một consumer vừa xử lý xong các offset <code>0, 1, 2</code> trên partition <code>P0</code>. Kafka lưu con số nào vào <code>__consumer_offsets</code> — <code>2</code> hay <code>3</code> — và vì sao?</strong><br>
  <em>Trả lời mẫu:</em> Kafka lưu <strong><code>3</code></strong> — là offset của bản ghi <em>kế tiếp</em> sẽ đọc (<code>offsetVừaXửLý + 1</code>). Nhờ vậy, khi một consumer khởi động lại hoặc tiếp quản partition, nó lấy thẳng con số đó để bắt đầu kéo dữ liệu mà không cần cộng thêm hay đọc lặp lại offset <code>2</code>.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Điều gì xảy ra nếu bạn truyền nhầm <code>record.offset()</code> thay vì <code>record.offset() + 1</code> vào hàm <code>commitSync(map)</code> của Java hoặc <code>commitOffsets()</code> của KafkaJS?" → Dính lỗi lệch 1 (off-by-one): mỗi lần khởi động lại hay rebalance, bản ghi cuối cùng luôn bị xử lý lại thêm một lần nữa.<br>
  <em>Lỗi hay gặp:</em> Trả lời <code>2</code> ("offset cuối vừa làm xong") và quên quy tắc <code>+ 1</code> khi viết commit thủ công theo map.</li>

  <li><strong>[Junior] Vì sao mặc định <code>enable.auto.commit=true</code> (<code>auto.commit.interval.ms=5000</code>) của Kafka có thể gây ra CẢ xử lý trùng lẫn mất dữ liệu âm thầm?</strong><br>
  <em>Trả lời mẫu:</em> Trong <code>KafkaConsumer</code> của Java, auto-commit chạy bên trong <code>poll()</code> mỗi khi đủ 5 giây kể từ lần trước, và commit offset cao nhất của lượt <code>poll()</code> <em>trước đó</em>. (1) <strong>Trùng lặp:</strong> nếu consumer xử lý xong ở giây thứ 3 rồi sập trước mốc 5 giây, consumer thay thế đọc lại toàn bộ lô đó. (2) <strong>Mất dữ liệu:</strong> nếu consumer ném bản ghi sang hàng đợi nền bất đồng bộ rồi gọi <code>poll()</code> tiếp lúc giây thứ 5, Kafka tự commit offset đó dù hàng đợi nền chưa xử lý xong — nếu tiến trình sập, phần việc chưa xong trong RAM mất vĩnh viễn.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Hạ <code>auto.commit.interval.ms</code> từ 5.000 ms xuống 500 ms có chữa được lỗi mất dữ liệu không?" → Không! Nó chỉ thu hẹp cửa sổ trùng lặp (đổi lại tốn nhiều RPC hơn); với kiểu giao việc nền thì nó còn commit sớm hơn và vẫn mất dữ liệu.<br>
  <em>Lỗi hay gặp:</em> Tưởng auto-commit chỉ gây trùng lặp, hoặc tưởng nó chạy trên một luồng hẹn giờ riêng trong Java.</li>

  <li><strong>[1–2 năm] So sánh <code>commitSync()</code> và <code>commitAsync()</code>. Vì sao <code>commitAsync()</code> KHÔNG tự retry khi lỗi mạng thoáng qua, và ngoài production bạn dùng mẫu nào?</strong><br>
  <em>Trả lời mẫu:</em> <code>commitSync()</code> chặn luồng cho tới khi broker xác nhận và tự retry lỗi tạm thời, đánh đổi thông lượng lấy sự chắc chắn. <code>commitAsync()</code> không chặn để giữ thông lượng cao, và cố tình <strong>không</strong> retry: nếu <code>commitAsync(100)</code> của Lô 1 lỗi tạm thời trong khi <code>commitAsync(200)</code> của Lô 2 đã thành công, việc Lô 1 tự retry sau đó sẽ ghi đè <em>tụt lùi</em> offset trên broker từ <code>200</code> về <code>100</code>! Ngoài production Java, ta dùng <strong>mẫu Hybrid</strong>: <code>commitAsync()</code> trong vòng lặp <code>poll()</code> chính, kết hợp <code>commitSync()</code> đồng bộ trong <code>onPartitionsRevoked()</code> và khối <code>finally</code> khi tắt máy.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Khi nào dùng thẳng <code>commitSync()</code> cuối mỗi lô ngay trong vòng lặp là hoàn toàn ổn?" → Khi tốc độ lô vừa phải (vài chục lô/giây) và 1–2 ms chờ mạng mỗi lô không đáng kể so với thời gian ghi DB/gọi API — mã đơn giản hơn nhiều mà vẫn an toàn.<br>
  <em>Lỗi hay gặp:</em> Trả lời "chỉ cần viết vòng <code>while</code> retry ngay trong callback của <code>commitAsync</code>" — nếu không kiểm soát thứ tự đơn điệu, làm thế sẽ tự tạo ra chính lỗi ghi đè ngược offset!</li>

  <li><strong>[3+ năm] Consumer tính phí của bạn đặt <code>enable.auto.commit=false</code>, ghi hoá đơn vào PostgreSQL rồi lập tức gọi <code>commitSync()</code>. Trong tình huống cụ thể nào khách hàng VẪN bị trừ tiền hai lần — và bạn xử lý thế nào mà không phải commit sau từng bản ghi?</strong><br>
  <em>Trả lời mẫu:</em> PostgreSQL và <code>__consumer_offsets</code> của Kafka là hai hệ thống độc lập không có giao dịch nguyên tử chung. Nếu pod bị OOM-kill (hoặc mất kết nối tới Group Coordinator / dừng GC dài quá <code>max.poll.interval.ms</code> gây <code>CommitFailedException</code>) <em>ngay sau</em> khi PostgreSQL đã <code>COMMIT</code> nhưng <em>trước</em> khi <code>commitSync()</code> lên Kafka kịp xong, consumer thay thế sẽ đọc lại từ offset cũ và chạy lại hàm trừ tiền! Commit từng bản ghi cũng không bịt được khe hở này (vẫn trùng tối đa 1 bản ghi mà làm tụt thê thảm thông lượng). Cách giải đúng là commit theo lô (at-least-once) ghép với <strong>consumer idempotent</strong>: lưu mã chống trùng duy nhất (như <code>event_id</code> hoặc <code>(topic, partition, offset)</code>) có ràng buộc <code>UNIQUE</code> trong PostgreSQL ngay trong <em>cùng</em> transaction ghi hoá đơn (<code>INSERT ... ON CONFLICT DO NOTHING</code> — <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Thế còn Kafka Transaction (<code>exactly_once</code>) — vì sao nó không giải được bài toán ghi PostgreSQL + commit Kafka?" → Transaction của Kafka chỉ bọc nguyên tử chu trình đọc–xử lý–ghi <em>nội bộ trong Kafka</em> (đọc topic A, ghi topic B và commit offset cùng lúc); nó không thể gộp một CSDL PostgreSQL hay cổng gửi email bên ngoài vào chung một transaction (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>).<br>
  <em>Lỗi hay gặp:</em> Khẳng định "dùng <code>commitSync()</code> thủ công sau khi ghi DB là đã đạt exactly-once."</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Kiểm chứng vì sao hạ <code>auto.commit.interval.ms</code> KHÔNG chữa được lỗi mất tin (Demo 1):</strong> Chạy <code>node chay/kafka-3-3-commit-offset/01-mo-phong-auto-commit-mat-va-trung.mjs</code> (mặc định <code>AUTO_COMMIT_MS=5000</code>), rồi chạy lại với <code>AUTO_COMMIT_MS=2000 node chay/kafka-3-3-commit-offset/01-mo-phong-auto-commit-mat-va-trung.mjs</code>. Quan sát Kịch bản A giảm từ <code>trùng=5</code> xuống <code>trùng=0</code> (vì t=3000ms đã vượt ngưỡng 2000ms), nhưng Kịch bản B <em>vẫn</em> in <code>mất=3 [2,3,4]</code> kèm <code>lag cuối=0</code>!</li>
    <li><strong>Đo đánh đổi giữa cỡ lô và vùng ảnh hưởng khi sập (Demo 2):</strong> Chạy <code>node chay/kafka-3-3-commit-offset/02-mo-phong-commit-truoc-vs-sau-xu-ly.mjs</code> (mặc định <code>BATCH_SIZE=4</code>), sau đó chạy lại với <code>BATCH_SIZE=6 node chay/kafka-3-3-commit-offset/02-mo-phong-commit-truoc-vs-sau-xu-ly.mjs</code>. So sánh số lượt commit RPC của các chế độ theo lô giảm từ <code>3</code> xuống <code>2</code>, nhưng Chế độ 1 mất dữ liệu tăng gấp đôi từ <code>mất=2</code> lên <code>mất=4 [8,9,10,11]</code> (<code>-200000đ</code>), Chế độ 2 trùng tăng từ <code>4</code> lên <code>6 [6,7,8,9,10,11]</code> (<code>+300000đ</code>), Chế độ 3 vẫn <code>trùng tác dụng=1 [7]</code> mà tốn tới <code>12</code> RPC, còn Chế độ 4 giữ vững <code>mất=0 | trùng tác dụng=0 | lệch chuẩn=+0đ</code> chỉ với <code>2</code> RPC!</li>
    <li><strong>Kiểm chứng độ bền của mẫu Hybrid khi gặp nhiều lỗi thoáng qua lúc deploy (Demo 3):</strong> Chạy <code>node chay/kafka-3-3-commit-offset/03-mo-phong-commit-async-nguoc-va-hybrid.mjs</code> (mặc định <code>TRANSIENT_FAILS=1</code>), rồi chạy lại với <code>TRANSIENT_FAILS=2 node chay/kafka-3-3-commit-offset/03-mo-phong-commit-async-nguoc-va-hybrid.mjs</code>. Xác nhận ở Phần 2, <code>Chỉ commitAsync()</code> vẫn kẹt ở <code>committed=10/15 | trùng sau deploy=5</code>, còn <code>Hybrid (Async + finally commitSync)</code> tự thực hiện <code>retry cuối=2</code> và chốt sạch <code>committed=15/15 | trùng sau deploy=0</code>.</li>
    <li><strong>(Tuỳ chọn trên Docker Kafka 4.4.0 Bài 0.2 ở máy bạn):</strong> Tạo topic <code>labflow.penalties</code> với <strong>1 partition</strong> (<code>--partitions 1</code> — hoặc chỉ định riêng partition 0 bằng <code>--topic labflow.penalties:0</code>, vì <code>--shift-by -3</code> lùi 3 offset trên <em>từng partition</em>!), bắn 10 dòng vào topic đó, đọc bằng nhóm <code>labflow.billing.v1</code>, tắt consumer, soi <code>CURRENT-OFFSET</code> và <code>LAG</code> bằng <code>kafka-consumer-groups.sh --describe</code>, rồi xem trước lệnh tua lùi 3 offset mỗi partition bằng <code>--reset-offsets --shift-by -3 --dry-run</code> trước khi chạy <code>--execute</code> và bật lại consumer để tận mắt thấy nó đọc lại đúng 3 bản ghi đó!</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba tệp mô phỏng chạy sạch trên máy bạn; Demo 1 với <code>AUTO_COMMIT_MS=2000</code> in <code>đã kịp auto-commit=true | committed tại lúc sập=5</code> ở Kịch bản A và vẫn in <code>mất=3 [2,3,4] | trùng=0 [] | lag cuối=0</code> ở Kịch bản B; Demo 2 với <code>BATCH_SIZE=6</code> in <code>mất=4 [8,9,10,11]</code> ở Chế độ 1, <code>trùng tác dụng=6 [6,7,8,9,10,11]</code> ở Chế độ 2, và <code>số lần commit RPC=2</code> cùng <code>lệch chuẩn=+0đ</code> ở Chế độ 4; và Demo 3 với <code>TRANSIENT_FAILS=2</code> in <code>Hybrid (Async + finally commitSync)| committed=15/15 | retry cuối=2 | trùng sau deploy=0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Committed Offset (Vị trí đọc đã chốt)</span><span class="v">Kẹp đánh dấu bền vững lưu trong <code>__consumer_offsets</code> theo từng <code>(group.id, topic, partition)</code> — luôn là offset của bản ghi <strong>KẾ TIẾP</strong> sẽ đọc (<code>offsetCuối + 1</code>).</span></div>
  <div class="kv"><span class="k">Current Position (Con trỏ đọc trong RAM)</span><span class="v">Vị trí tạm bên trong bộ nhớ consumer, nhảy tới ngay sau mỗi <code>poll()</code> và mất sạch nếu consumer sập trước khi commit.</span></div>
  <div class="kv"><span class="k">Auto-Commit (<code>enable.auto.commit</code> — Tự động chốt vị trí)</span><span class="v">Mặc định của Kafka (<code>true</code>, chu kỳ <code>5000</code> ms chạy trong <code>poll()</code> ở Java); tiện lúc học nhưng dễ gây cả trùng tin lẫn mất tin khi giao nền.</span></div>
  <div class="kv"><span class="k">At-Most-Once (Tối đa một lần — Commit trước)</span><span class="v">Commit trước khi chạy nghiệp vụ: đảm bảo 0 trùng lặp, nhưng sập giữa lô sẽ làm mất vĩnh viễn các bản ghi chưa xử lý xong.</span></div>
  <div class="kv"><span class="k">At-Least-Once (Ít nhất một lần — Commit sau)</span><span class="v">Chỉ commit sau khi xử lý xong: đảm bảo 0 mất dữ liệu, nhưng sập trước lúc commit sẽ phát lại lô cũ (cần consumer idempotent).</span></div>
  <div class="kv"><span class="k"><code>commitSync()</code> vs. <code>commitAsync()</code> (Commit đồng bộ vs. bất đồng bộ)</span><span class="v"><code>commitSync()</code> chờ broker và tự retry lỗi tạm; <code>commitAsync()</code> không chặn và không retry (tránh ghi đè tụt lùi offset).</span></div>
  <div class="kv"><span class="k"><code>CommitFailedException</code> (Lỗi từ chối commit)</span><span class="v">Ngoại lệ xảy ra khi consumer vượt quá <code>max.poll.interval.ms</code>, bị đá khỏi nhóm và mất quyền sở hữu partition trước khi kịp commit.</span></div>
  <div class="kv"><span class="k"><code>offsets.retention.minutes</code> (Thời hạn giữ offset của nhóm trống)</span><span class="v">Thời gian Kafka giữ committed offset sau khi nhóm không còn thành viên hoạt động (mặc định <code>10080</code> phút = 7 ngày); quá hạn sẽ kích hoạt <code>auto.offset.reset</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Committed offset</strong> trong <code>__consumer_offsets</code> luôn chỉ tới bản ghi <strong>KẾ TIẾP sẽ đọc</strong> (<code>offsetVừaXửLý + 1</code>) — quên <code>+ 1</code> trong map commit thủ công hoặc <code>commitOffsets()</code> của KafkaJS sẽ gây lỗi lặp lại bản ghi cuối, và Kafka không hỗ trợ ACK chọn lọc từng tin lẻ.</li>
  <li>Mặc định <strong><code>enable.auto.commit=true</code></strong> (<code>5000</code> ms, chạy trong <code>poll()</code> ở Java) có thể gây ra <strong>cả</strong> trùng lặp (sập trước mốc 5 giây) lẫn mất dữ liệu âm thầm (giao việc sang hàng đợi nền rồi <code>poll()</code> sau tự commit trong khi biểu đồ lag vẫn bằng <code>0</code>).</li>
  <li><strong>Commit trước khi xử lý</strong> = At-most-once (mất tin khi sập, chỉ hợp dữ liệu đo đạc chấp nhận rơi rớt); <strong>commit sau khi xử lý</strong> = At-least-once (không mất tin, có thể trùng khi sập) — ghép commit sau cả lô với <strong>consumer idempotent</strong> (khoá <code>UNIQUE</code> trong cùng transaction CSDL) để đạt 0 mất, 0 trùng tác dụng trong CSDL mà vẫn giữ ít lượt commit RPC; còn tác dụng ra ngoài cần idempotency key phía bên nhận hoặc mẫu Outbox.</li>
  <li>Tránh gọi <code>commitSync()</code> sau mỗi bản ghi đơn lẻ ở hệ thống tải cao: cách này vẫn còn cửa sổ trùng 1 bản ghi khi sập trong khi nhân nhiều lần chi phí mạng tới Group Coordinator.</li>
  <li><code>commitAsync()</code> cố tình <strong>không</strong> tự retry để chặn lỗi ghi đè ngược offset từ lô cũ — hãy dùng <strong>mẫu Hybrid</strong> ngoài production (<code>commitAsync()</code> trong vòng lặp chính, kèm <code>commitSync()</code> trong <code>onPartitionsRevoked()</code> và khối <code>finally</code> khi tắt êm), và khi gặp lỗi tạm thời giữa lô hãy dùng <code>seek()</code> + dừng xử lý phần còn lại của partition + backoff/<code>pause()</code> thay vì chỉ bỏ qua commit (DLT chỉ dành cho lỗi vĩnh viễn / Poison Pill).</li>
  <li>Bước tiếp theo: sang <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a> để mổ xẻ <strong>rebalance</strong>, <code>max.poll.interval.ms</code> và cách dập bão rebalance, rồi tới <a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Chương 4</a> để tự xây consumer idempotent trên PostgreSQL và tìm hiểu Kafka Transaction.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Cấu hình Consumer &amp; Quản lý Offset</span><span class="lc-sub">Tài liệu chuẩn về <code>enable.auto.commit</code>, <code>auto.commit.interval.ms</code>, <code>offsets.retention.minutes</code> và các API commit của <code>KafkaConsumer</code> trên Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Tự động khởi động lại Kafka consumer bị kẹt (24/01/2023)</span><span class="lc-sub">Câu chuyện production thật chứng minh tiến độ committed offset (chứ không chỉ kết nối TCP tới broker) mới là tín hiệu sống thật của consumer.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Confluent — Khái niệm cốt lõi &amp; Theo dõi Offset</span><span class="lc-sub">Minh hoạ trực quan các mốc vị trí offset của consumer, committed offset và cách tính consumer lag.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức KafkaJS — Đọc tin &amp; Commit Offset</span><span class="lc-sub">Hướng dẫn API Node.js cho <code>autoCommit</code>, <code>eachBatch</code>, <code>commitOffsets</code> và <code>heartbeat()</code>.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Spring for Apache Kafka — Commit Offset &amp; AckMode</span><span class="lc-sub">Tham khảo chuẩn về <code>AckMode.BATCH</code>, <code>AckMode.MANUAL_IMMEDIATE</code> và <code>Acknowledgment</code> trong Spring Boot.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — Rebalancing and its pitfalls|||3.4 — Rebalance và những cái bẫy",
      slug: "kafka-3-4-rebalance",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc cơ chế rebalance trong Kafka: Eager (Stop-the-World) vs Cooperative Sticky (KIP-429) và giao thức mới KIP-848 (Kafka 4.0+), hai đồng hồ sống session.timeout.ms và max.poll.interval.ms, vì sao consumer bị đá khỏi nhóm gây bão rebalance, Static Membership (group.instance.id), ConsumerRebalanceListener và mã Java/Spring/KafkaJS.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4 · Consumers and consumer groups</span>
<h2>Rebalancing keeps a group alive when pods come and go — until a slow batch or bad config turns it into a rebalance storm</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a>, you divided LabFlow partitions across a Consumer Group and learned how to commit offsets safely. Now imagine what happens on a busy night when one pod crashes, Kubernetes rolls out a new release, or a slow PDF invoice batch stalls a worker for 6 minutes. Kafka redistributes partition ownership across the surviving members — a process called <strong>rebalancing</strong>. When configured well, rebalancing makes your service self-healing; when configured poorly, a single slow batch can trigger a <strong>Rebalance Storm</strong> that freezes throughput at zero while re-processing the same records over and over. In this lesson you will master the three generations of Kafka rebalancing (Eager, Cooperative Sticky, and Kafka 4.0's KIP-848), the two liveness clocks (<code>session.timeout.ms</code> vs. <code>max.poll.interval.ms</code>), why healthy-looking consumers get kicked out with <code>CommitFailedException</code>, Static Group Membership (<code>group.instance.id</code>), and how to write rebalance-safe consumers in Java, Spring Kafka, and Node.js (KafkaJS).</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Queues &amp; Background Jobs — Lesson 2.3 (Stalled jobs and crashing workers)</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability &amp; Monitoring — Lesson 8.2 (When a liveness probe restarts a healthy service)</a>: how a job queue detects stuck workers via per-job lock timeouts and how misconfigured health probes kill healthy pods. This lesson does NOT repeat those topics — we dive straight into <strong>Apache Kafka's group rebalancing protocol</strong>, where every partition has a single exclusive owner and one slow or flapping consumer can disrupt the entire group.</p></div>

<h3>1. What rebalancing is, when it triggers — and the 3 generations of protocols</h3>
<p>Return to our shift-logbook analogy. A Consumer Group is a team of clerks dividing 8 numbered logbook volumes (<code>P0..P7</code>) among themselves. Whenever a new clerk walks onto the shift, a clerk clocks out, someone faints at their desk, or the manager adds new volumes to the shelf, the team must pause and <strong>re-divide the volumes</strong> so no volume goes unread and no two clerks read the same volume at once. That re-division is a <strong>rebalance</strong>.</p>
<p>Specifically, Kafka triggers a rebalance whenever any of these three events happens:</p>
<ol>
  <li><strong>A consumer joins or leaves cleanly:</strong> You scale up from 3 to 4 pods, deploy a new container image, or a consumer calls <code>close()</code> (<code>LeaveGroup</code>).</li>
  <li><strong>A consumer is declared dead or stuck:</strong> The Group Coordinator stops receiving heartbeats for longer than <code>session.timeout.ms</code>, OR the consumer fails to call <code>poll()</code> again within <code>max.poll.interval.ms</code>.</li>
  <li><strong>Topic metadata changes:</strong> Someone increases the partition count of a subscribed topic, or a new topic appears matching a regex subscription.</li>
</ol>
<p><em>Note on Group Coordinator failover:</em> If the broker hosting the group's <code>__consumer_offsets</code> leader partition restarts or moves, that failover by itself <strong>normally does not trigger a rebalance</strong> — the new coordinator loads the group metadata from <code>__consumer_offsets</code>, and active members simply rediscover the new coordinator and keep reading (a rebalance only occurs if failover takes so long that member sessions time out).</p>

<p><strong>How a classic rebalance works behind the scenes:</strong> When a rebalance starts, every active member sends a <code>JoinGroup</code> request to the Group Coordinator asking to enter the new round. The Coordinator holds everyone at a <strong>global sync barrier</strong> (waiting until all members check in, so one slow member stalls the whole group) and elects one consumer as the <strong>Group Leader</strong>. The Group Leader computes the new partition assignment table and sends it back via <code>SyncGroup</code>, after which the Coordinator distributes each member's assigned partitions. Every completed round increments a group counter called the <strong>generation</strong> (e.g., gen 1 → gen 2): any late offset commit carrying an older generation is rejected by the broker with <code>CommitFailedException</code>, preventing an evicted consumer from overwriting the new owner's progress.</p>

<p>Because rebalancing touches live traffic, Apache Kafka evolved through <strong>three generations</strong> of rebalance protocols to shrink downtime from "freeze everything" down to near-zero:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Eager Rebalance ("Stop-the-World" — classic protocol)</div><div class="lz-nsub">Used by <code>RangeAssignor</code>, <code>RoundRobinAssignor</code>, and <code>StickyAssignor</code>. Every member MUST revoke <strong>100% of its partitions</strong> first, wait for all members to rejoin (<code>JoinGroup</code> → <code>SyncGroup</code>), then resume. Even consumers whose partitions do not change stop reading completely!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Incremental Cooperative Rebalance (<code>CooperativeStickyAssignor</code> — KIP-429, Kafka 2.4+)</div><div class="lz-nsub">Still on the classic protocol, but split into <strong>2 lightweight rounds</strong>. Round 1: everyone keeps reading existing partitions; only the few partitions that <em>must move</em> are revoked at the end of round 1. Round 2: only those revoked partitions are assigned to the new owner. Unchanged partitions <strong>never stop reading</strong>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Next-Gen Consumer Rebalance Protocol (<code>group.protocol=consumer</code> — KIP-848, GA in Kafka 4.0)</div><div class="lz-nsub">Promoted to GA in Apache Kafka 4.0.0 (18/03/2025). Moves partition assignment logic <strong>from the client Group Leader onto the broker's Group Coordinator</strong>. No global generation sync barrier: the broker incrementally reconciles only affected members via a new heartbeat RPC. Default in 4.x stays <code>classic</code> for backwards compatibility unless you opt into <code>group.protocol=consumer</code>.</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Eager (<code>RangeAssignor</code> / <code>RoundRobinAssignor</code>)</th>
      <th>Cooperative Sticky (<code>CooperativeStickyAssignor</code>, KIP-429)</th>
      <th>Next-Gen Consumer Protocol (<code>group.protocol=consumer</code>, KIP-848)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Who computes assignment?</strong></td>
      <td>Client (elected Group Leader)</td>
      <td>Client (elected Group Leader)</td>
      <td>Broker (Group Coordinator — server-side)</td>
    </tr>
    <tr>
      <td><strong>Partitions stopped during rebalance</strong></td>
      <td><strong>100%</strong> of partitions (Stop-the-World)</td>
      <td><strong>Only</strong> the partitions changing owners</td>
      <td><strong>Only</strong> the partitions changing owners</td>
    </tr>
    <tr>
      <td><strong>Global group sync barrier</strong></td>
      <td>Yes — slowest member stalls everyone</td>
      <td>Yes (2 short rounds), though non-moving partitions keep reading</td>
      <td><strong>Eliminated</strong> — broker updates affected members independently</td>
    </tr>
    <tr>
      <td><strong>Availability &amp; default (Kafka 4.x)</strong></td>
      <td>Classic default list starts with <code>RangeAssignor</code></td>
      <td>Built in since Kafka 2.4; recommended on <code>classic</code></td>
      <td>GA since Kafka 4.0 (18/03/2025); opt-in via <code>group.protocol=consumer</code></td>
    </tr>
  </tbody>
</table>

<p>Let's watch the exact throughput impact of Eager vs. Cooperative Sticky with <strong>Demo 1</strong> (pure Node.js simulation — zero external packages). We start with 3 consumers (<code>c1, c2, c3</code>) reading 8 partitions of <code>labflow.bookings</code> (10 records/partition/tick), then add <code>c4</code> at tick 3:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-4-rebalance/01-mo-phong-eager-vs-cooperative-rebalance.mjs</span>
<span class="tok-comment">// Run: node chay/kafka-3-4-rebalance/01-mo-phong-eager-vs-cooperative-rebalance.mjs</span>
<span class="tok-comment">// Try changing partition count: PARTITIONS=12 node chay/kafka-3-4-rebalance/01-mo-phong-eager-vs-cooperative-rebalance.mjs</span>

const PARTITIONS = Math.max(4, Number(process.env.PARTITIONS ?? 8));
const RECORDS_PER_PARTITION_PER_TICK = 10;
const REVOKE_TICKS = Math.max(1, Number(process.env.REVOKE_TICKS ?? 2));
const TOTAL_TICKS = 6;

function rangeAssign(members, numPartitions) {
  const sorted = [...members].sort();
  const map = new Map(sorted.map((m) =&gt; [m, []]));
  const base = Math.floor(numPartitions / sorted.length);
  const rem = numPartitions % sorted.length;
  let p = 0;
  for (let i = 0; i &lt; sorted.length; i++) {
    const count = base + (i &lt; rem ? 1 : 0);
    for (let k = 0; k &lt; count; k++) map.get(sorted[i]).push(p++);
  }
  return map;
}

<span class="tok-comment">// Compute CooperativeSticky plan: revoke only the minimal surplus partitions for the new member</span>
function cooperativeStickyPlan(currentMap, newMember, numPartitions) {
  const members = [...currentMap.keys(), newMember].sort();
  const nextMap = new Map();
  for (const m of members) nextMap.set(m, [...(currentMap.get(m) ?? [])]);
  const targetMin = Math.floor(numPartitions / members.length);
  const targetMax = Math.ceil(numPartitions / members.length);

  const toRevoke = [];
  const need = targetMin;

  for (const threshold of [targetMax, targetMin]) {
    for (const m of members) {
      if (m === newMember) continue;
      const list = nextMap.get(m);
      while (list.length &gt; threshold &amp;&amp; toRevoke.length &lt; need) {
        const moved = list.pop();
        toRevoke.push({ from: m, partition: moved });
      }
    }
  }
  for (const item of toRevoke) nextMap.get(newMember).push(item.partition);
  for (const list of nextMap.values()) list.sort((a, b) =&gt; a - b);
  return { nextMap, toRevoke };
}

function ownerOf(map) {
  const owner = new Map();
  for (const [m, parts] of map.entries()) for (const p of parts) owner.set(p, m);
  return owner;
}

function countMoved(beforeMap, afterMap) {
  const a = ownerOf(beforeMap);
  const b = ownerOf(afterMap);
  let moved = 0;
  for (let p = 0; p &lt; PARTITIONS; p++) if (a.get(p) !== b.get(p)) moved++;
  return moved;
}

function fmt(map) {
  return [...map.entries()]
    .map(([m, ps]) =&gt; &#96;&#36;{m}:[&#36;{ps.map((p) =&gt; &#96;P&#36;{p}&#96;).join(',')}]&#96;)
    .join(' | ');
}

function simulateEager(initialMap) {
  const afterMap = rangeAssign([...initialMap.keys(), 'c4'], PARTITIONS);
  const moved = countMoved(initialMap, afterMap);
  let totalProcessed = 0;
  let minThroughputDuringRebalance = Infinity;
  const rows = [];

  for (let tick = 1; tick &lt;= TOTAL_TICKS; tick++) {
    let activePartitions = PARTITIONS;
    let state = 'Ổn định (3 consumer)';
    if (tick &gt;= 3 &amp;&amp; tick &lt; 3 + REVOKE_TICKS) {
      <span class="tok-comment">// Eager (Stop-the-World): revoke 100% of partitions across the whole group</span>
      activePartitions = 0;
      state = 'EAGER REBALANCE — DỪNG CẢ NHÓM (thu hồi toàn bộ)';
    } else if (tick &gt;= 3 + REVOKE_TICKS) {
      state = 'Ổn định (4 consumer)';
    }
    const processed = activePartitions * RECORDS_PER_PARTITION_PER_TICK;
    totalProcessed += processed;
    if (tick &gt;= 3 &amp;&amp; tick &lt; 3 + REVOKE_TICKS) {
      minThroughputDuringRebalance = Math.min(minThroughputDuringRebalance, processed);
    }
    rows.push({ tick, activePartitions, processed, state });
  }
  return { afterMap, revokedAtOnce: PARTITIONS, moved, totalProcessed, minThroughputDuringRebalance, rows };
}

function simulateCooperative(initialMap) {
  const { nextMap, toRevoke } = cooperativeStickyPlan(initialMap, 'c4', PARTITIONS);
  const revokedCount = toRevoke.length;
  const moved = countMoved(initialMap, nextMap);
  let totalProcessed = 0;
  let minThroughputDuringRebalance = Infinity;
  const rows = [];

  for (let tick = 1; tick &lt;= TOTAL_TICKS; tick++) {
    let activePartitions = PARTITIONS;
    let state = 'Ổn định (3 consumer)';
    if (tick &gt;= 3 &amp;&amp; tick &lt; 3 + REVOKE_TICKS) {
      <span class="tok-comment">// Cooperative Sticky (KIP-429): pause ONLY moving partitions; the rest keep reading!</span>
      activePartitions = PARTITIONS - revokedCount;
      const list = toRevoke.map((x) =&gt; &#96;P&#36;{x.partition}(từ &#36;{x.from})&#96;).join(', ');
      state = &#96;COOPERATIVE vòng &#36;{tick - 2}/&#36;{REVOKE_TICKS} — chỉ chuyển &#36;{list}&#96;;
    } else if (tick &gt;= 3 + REVOKE_TICKS) {
      state = 'Ổn định (4 consumer)';
    }
    const processed = activePartitions * RECORDS_PER_PARTITION_PER_TICK;
    totalProcessed += processed;
    if (tick &gt;= 3 &amp;&amp; tick &lt; 3 + REVOKE_TICKS) {
      minThroughputDuringRebalance = Math.min(minThroughputDuringRebalance, processed);
    }
    rows.push({ tick, activePartitions, processed, state });
  }
  return { afterMap: nextMap, revokedAtOnce: revokedCount, moved, totalProcessed, minThroughputDuringRebalance, rows };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Topic labflow.bookings: PARTITIONS=&#36;{PARTITIONS} | &#36;{RECORDS_PER_PARTITION_PER_TICK} bản ghi/partition/tick | cửa sổ rebalance=&#36;{REVOKE_TICKS} tick&#96;);
const initial = rangeAssign(['c1', 'c2', 'c3'], PARTITIONS);
console.log(&#96;Phân chia ban đầu (3 consumer): &#36;{fmt(initial)}&#96;);
console.log('Sự kiện tại tick 3: thêm consumer mới c4 vào nhóm&#92;n');

const eager = simulateEager(initial);
console.log('=== 1. EAGER REBALANCE (RangeAssignor — Stop-the-World) ===');
for (const r of eager.rows) {
  console.log(&#96;  tick &#36;{r.tick}: partition đang đọc=&#36;{r.activePartitions}/&#36;{PARTITIONS} | xử lý=&#36;{String(r.processed).padStart(3)} bản ghi | &#36;{r.state}&#96;);
}
console.log(&#96;  Phân chia sau rebalance: &#36;{fmt(eager.afterMap)}&#96;);
console.log(&#96;  Tổng kết Eager      : bị thu hồi lúc rebalance=&#36;{eager.revokedAtOnce}/&#36;{PARTITIONS} | đổi chủ=&#36;{eager.moved} | thông lượng thấp nhất=&#36;{eager.minThroughputDuringRebalance} bản ghi/tick | tổng xử lý=&#36;{eager.totalProcessed}&#96;);

const coop = simulateCooperative(initial);
console.log('&#92;n=== 2. INCREMENTAL COOPERATIVE REBALANCE (CooperativeStickyAssignor — KIP-429) ===');
for (const r of coop.rows) {
  console.log(&#96;  tick &#36;{r.tick}: partition đang đọc=&#36;{r.activePartitions}/&#36;{PARTITIONS} | xử lý=&#36;{String(r.processed).padStart(3)} bản ghi | &#36;{r.state}&#96;);
}
console.log(&#96;  Phân chia sau rebalance: &#36;{fmt(coop.afterMap)}&#96;);
console.log(&#96;  Tổng kết Cooperative: bị thu hồi lúc rebalance=&#36;{coop.revokedAtOnce}/&#36;{PARTITIONS} | đổi chủ=&#36;{coop.moved} | thông lượng thấp nhất=&#36;{coop.minThroughputDuringRebalance} bản ghi/tick | tổng xử lý=&#36;{coop.totalProcessed}&#96;);
console.log(&#96;&#92;nSo sánh: Cooperative giữ lại &#36;{PARTITIONS - coop.revokedAtOnce}/&#36;{PARTITIONS} partition đọc liên tục, xử lý hơn Eager +&#36;{coop.totalProcessed - eager.totalProcessed} bản ghi trong cùng &#36;{TOTAL_TICKS} tick.&#96;);</code></pre>
<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — timing does not depend on hardware here because this is a deterministic tick simulation):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Topic labflow.bookings: PARTITIONS=8 | 10 bản ghi/partition/tick | cửa sổ rebalance=2 tick
Phân chia ban đầu (3 consumer): c1:[P0,P1,P2] | c2:[P3,P4,P5] | c3:[P6,P7]
Sự kiện tại tick 3: thêm consumer mới c4 vào nhóm

=== 1. EAGER REBALANCE (RangeAssignor — Stop-the-World) ===
  tick 1: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (3 consumer)
  tick 2: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (3 consumer)
  tick 3: partition đang đọc=0/8 | xử lý=  0 bản ghi | EAGER REBALANCE — DỪNG CẢ NHÓM (thu hồi toàn bộ)
  tick 4: partition đang đọc=0/8 | xử lý=  0 bản ghi | EAGER REBALANCE — DỪNG CẢ NHÓM (thu hồi toàn bộ)
  tick 5: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (4 consumer)
  tick 6: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (4 consumer)
  Phân chia sau rebalance: c1:[P0,P1] | c2:[P2,P3] | c3:[P4,P5] | c4:[P6,P7]
  Tổng kết Eager      : bị thu hồi lúc rebalance=8/8 | đổi chủ=5 | thông lượng thấp nhất=0 bản ghi/tick | tổng xử lý=320

=== 2. INCREMENTAL COOPERATIVE REBALANCE (CooperativeStickyAssignor — KIP-429) ===
  tick 1: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (3 consumer)
  tick 2: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (3 consumer)
  tick 3: partition đang đọc=6/8 | xử lý= 60 bản ghi | COOPERATIVE vòng 1/2 — chỉ chuyển P2(từ c1), P5(từ c2)
  tick 4: partition đang đọc=6/8 | xử lý= 60 bản ghi | COOPERATIVE vòng 2/2 — chỉ chuyển P2(từ c1), P5(từ c2)
  tick 5: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (4 consumer)
  tick 6: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (4 consumer)
  Phân chia sau rebalance: c1:[P0,P1] | c2:[P3,P4] | c3:[P6,P7] | c4:[P2,P5]
  Tổng kết Cooperative: bị thu hồi lúc rebalance=2/8 | đổi chủ=2 | thông lượng thấp nhất=60 bản ghi/tick | tổng xử lý=440

So sánh: Cooperative giữ lại 6/8 partition đọc liên tục, xử lý hơn Eager +120 bản ghi trong cùng 6 tick.</div>

<p>Read those numbers side by side: with Eager <code>RangeAssignor</code>, adding one consumer halts <strong>8/8 partitions</strong> (dropping group throughput to <strong>0 records/tick</strong>) and shuffles <strong>5 partitions</strong> to new owners. With <code>CooperativeStickyAssignor</code>, only <strong>2 partitions</strong> (<code>P2</code> from <code>c1</code> and <code>P5</code> from <code>c2</code>) pause briefly; the remaining <strong>6/8 partitions never stop reading</strong> (keeping 60 records/tick throughout the handover) and process <strong>+120 more records</strong> over the same 6 ticks!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Switching a live Eager group straight to <code>CooperativeStickyAssignor</code> in one rolling deploy causes <code>InconsistentGroupProtocolException</code>.</strong> An eager assignor and a cooperative assignor cannot share the same group protocol simultaneously: as soon as your first upgraded pod joins with <em>only</em> <code>CooperativeStickyAssignor</code> while old pods advertise <em>only</em> <code>RangeAssignor</code>, the broker rejects the new pod because there is no common protocol! As introduced in <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>, always perform a <strong>2-roll upgrade</strong>: Roll 1 deploys <code>partition.assignment.strategy = RangeAssignor, CooperativeStickyAssignor</code> (now every pod speaks both, so the group keeps running on <code>RangeAssignor</code> without outage); once all pods are on Roll 1, Roll 2 removes <code>RangeAssignor</code> and leaves only <code>CooperativeStickyAssignor</code> (the group smoothly switches to cooperative mode). Note that in Kafka 4.x the default list is already <code>[RangeAssignor, CooperativeStickyAssignor]</code>, which puts you halfway there — you still want to explicitly configure <code>CooperativeStickyAssignor</code> (or opt into <code>group.protocol=consumer</code> on 4.0+) for new groups.</p></div>

<h3>2. A consumer's two liveness clocks: <code>session.timeout.ms</code> vs. <code>max.poll.interval.ms</code></h3>
<p>Before you can understand why a healthy-looking consumer gets kicked out of its group, you must know a crucial architectural detail of modern Kafka consumers: <strong>liveness is tracked by TWO completely separate clocks</strong>, checking two completely different things.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Clock 1 — Background Heartbeat Thread (Java)</span><span class="lz-v">Checks: <em>"Is the process alive and reachable over the network?"</em> Sends a lightweight heartbeat every <strong><code>heartbeat.interval.ms</code></strong> (default <code>3000</code> ms). If the Group Coordinator hears nothing for <strong><code>session.timeout.ms</code></strong> (default <code>45000</code> ms), it declares the consumer dead (crash, <code>SIGKILL</code>/OOM, network cut, or long Stop-the-World GC pause) and triggers a rebalance.</span></div>
  <div class="lz-layer"><span class="lz-k">Clock 2 — Main <code>poll()</code> Processing Loop</span><span class="lz-v">Checks: <em>"Is the business code actually making progress?"</em> Every time your code finishes a batch of up to <strong><code>max.poll.records</code></strong> (default <code>500</code>) and calls <code>poll()</code> again, this timer resets. In the classic protocol with Java's client, the <strong>client-side heartbeat thread</strong> tracks this timer: if the gap between two <code>poll()</code> calls exceeds <strong><code>max.poll.interval.ms</code></strong> (default <code>300000</code> ms = 5 min), the client stops sending heartbeats and — for a dynamic member — proactively sends <code>LeaveGroup</code> so a rebalance starts immediately (a static member does <em>not</em> send <code>LeaveGroup</code>, so its partitions only move after <code>session.timeout.ms</code> also expires) — <strong>even though Clock 1 heartbeats were 100% healthy right up to that deadline!</strong></span></div>
  <div class="lz-layer"><span class="lz-k">Group Coordinator (Broker)</span><span class="lz-v">In the classic protocol, enforces <code>session.timeout.ms</code> while the group is <code>Stable</code> (and uses <code>max.poll.interval.ms</code> as the join deadline during a rebalance), reacts to <code>LeaveGroup</code> or expired sessions, increments group generation IDs, rejects late commits from evicted members with <code>CommitFailedException</code>, and coordinates partition handover.</span></div>
</div>

<p><strong>Important runtime difference between Java and Node.js (KafkaJS):</strong></p>
<ul>
  <li>In <strong>Java (<code>KafkaConsumer</code>)</strong>, Clock 1 runs on a dedicated background OS thread while your business logic runs on the main thread. That means a slow HTTP call or database query breaches Clock 2 (<code>max.poll.interval.ms</code>) without stopping Clock 1 heartbeats beforehand — <em>unless</em> a massive JVM Stop-the-World Full GC freezes <strong>all</strong> threads longer than <code>session.timeout.ms</code> (see <a href="/courses/spring-boot/learn?lessonSlug=sb-2-6-jvm-gc">Spring Boot — Lesson 2.6: JVM memory and GC</a>).</li>
  <li>In <strong>Node.js (KafkaJS)</strong>, there is <strong>NO background heartbeat timer</strong>! KafkaJS only sends heartbeats from inside the processing loop (between messages in <code>eachMessage</code>, between batches in <code>eachBatch</code>, or when your code explicitly invokes <code>await heartbeat()</code>). That means <strong>both</strong> a slow async I/O call (e.g., an <code>await db.query(...)</code> or HTTP request taking longer than <code>sessionTimeout</code>) <strong>and</strong> synchronous CPU-heavy work blocking the event loop (parsing huge JSON, regex backtracking, heavy crypto) will prevent heartbeats from being sent and get your consumer evicted on <code>sessionTimeout</code>! For any long call, enforce an I/O timeout strictly shorter than <code>sessionTimeout</code> (or call <code>heartbeat()</code> periodically while awaiting an unavoidable long I/O operation), call <code>await heartbeat()</code> between records/sub-batches in <code>eachBatch</code>, and offload CPU-heavy work to worker threads (<a href="/courses/nodejs/learn?lessonSlug=nodejs-2-5-worker-threads">Node.js — Lesson 2.5</a>).</li>
</ul>

<div class="callout warn"><p><strong>Node.js check — KafkaJS does NOT support every Java Kafka client setting!</strong> Before copying Kafka 4.x Java configs into a Node.js service, compare what pure-JS <strong>KafkaJS</strong> actually provides:</p>
<ul>
  <li><strong>No <code>max.poll.interval.ms</code> and no <code>max.poll.records</code>:</strong> KafkaJS only tracks <code>sessionTimeout</code> (default <strong><code>30000</code> ms</strong> = 30 s, not 45 s) plus <code>heartbeatInterval</code> (default <code>3000</code> ms) and <code>rebalanceTimeout</code> (default <code>60000</code> ms), and bounds fetch batches by bytes (<code>maxBytes</code>/<code>maxBytesPerPartition</code>) rather than record count.</li>
  <li><strong>No <code>CooperativeStickyAssignor</code>:</strong> KafkaJS implements <strong>eager rebalancing only</strong> (its default assignor is <code>roundRobin</code>).</li>
  <li><strong>No Static Group Membership (<code>group.instance.id</code>) and no KIP-848 (<code>group.protocol=consumer</code>).</strong></li>
  <li><strong>What to use if you need those features on Node.js:</strong> Evaluate <strong><code>@confluentinc/kafka-javascript</code></strong> (Confluent's official client wrapping <code>librdkafka</code>, offering a KafkaJS-compatible API) and verify its official documentation for exact supported properties and defaults — and always check KafkaJS's maintenance activity on GitHub/npm before picking it for a new project.</li>
</ul></div>

<table>
  <thead>
    <tr>
      <th>Kafka 4.x Parameter (Java client)</th>
      <th>Default (Kafka 4.x)</th>
      <th>What it controls</th>
      <th>Classic tuning rule</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>heartbeat.interval.ms</code></td>
      <td><code>3000</code> (3 s)</td>
      <td>How often background thread sends heartbeat to Group Coordinator (<code>classic</code> only)</td>
      <td>Keep <code>&lt;= session.timeout.ms / 3</code>; <strong>must be removed</strong> if you enable <code>group.protocol=consumer</code></td>
    </tr>
    <tr>
      <td><code>session.timeout.ms</code></td>
      <td><code>45000</code> (45 s)</td>
      <td>Max silence before Coordinator declares a crashed/unresponsive consumer dead (<code>classic</code> only)</td>
      <td>Lower = faster crash failover; higher = tolerates brief blips / static restart window; <strong>must be removed</strong> under <code>group.protocol=consumer</code></td>
    </tr>
    <tr>
      <td><code>max.poll.interval.ms</code></td>
      <td><code>300000</code> (5 min)</td>
      <td>Max allowed time between two consecutive <code>poll()</code> calls</td>
      <td>Must comfortably exceed <code>max.poll.records × worst_record_time</code></td>
    </tr>
    <tr>
      <td><code>max.poll.records</code></td>
      <td><code>500</code></td>
      <td>Maximum records returned by a single <code>poll()</code> call</td>
      <td><strong>First lever to tune</strong> when processing is slow (e.g., cut from <code>500</code> to <code>20–50</code>)</td>
    </tr>
    <tr>
      <td><code>group.instance.id</code></td>
      <td><code>null</code> (dynamic)</td>
      <td>Fixed member ID enabling Static Group Membership (KIP-345, Kafka 2.3+)</td>
      <td>Unique per running instance (e.g., StatefulSet pod name); never hardcode the same value on 2 pods</td>
    </tr>
    <tr>
      <td><code>partition.assignment.strategy</code></td>
      <td><code>[RangeAssignor, CooperativeStickyAssignor]</code></td>
      <td>Assignor order for <code>classic</code> protocol only</td>
      <td>Set explicitly to <code>CooperativeStickyAssignor</code> (2-roll upgrade from Eager); <strong>must be removed</strong> under <code>group.protocol=consumer</code></td>
    </tr>
    <tr>
      <td><code>group.protocol</code></td>
      <td><code>classic</code></td>
      <td>Consumer group protocol (<code>classic</code> vs. KIP-848 <code>consumer</code>)</td>
      <td>Opt into <code>consumer</code> on Kafka 4.0+ — <strong>DELETE</strong> <code>partition.assignment.strategy</code>, <code>session.timeout.ms</code>, and <code>heartbeat.interval.ms</code> (otherwise Kafka 4.x throws <code>ConfigException</code> at startup!). Session/heartbeat become broker-managed (<code>group.consumer.session.timeout.ms</code>, <code>group.consumer.heartbeat.interval.ms</code>) and server-side assignment uses <code>group.remote.assignor</code>.</td>
    </tr>
  </tbody>
</table>

<h3>3. When a consumer gets kicked out: <code>CommitFailedException</code> and the Rebalance Storm</h3>
<p>Now let's watch how the single most notorious production outage in Kafka happens — purely from leaving default settings untouched! Imagine LabFlow's invoicing consumer reads <code>labflow.invoices</code> (1 partition, 1,000 invoices). For each invoice, it generates a PDF and emails the student, taking <code>800 ms</code> per record. Look at the back-of-the-envelope math (explicit assumptions: <code>800 ms/record</code>, Kafka 4.x defaults <code>max.poll.records = 500</code> and <code>max.poll.interval.ms = 300,000 ms</code>):</p>
<ul>
  <li>One default <code>poll()</code> pulls <strong>500 records</strong>.</li>
  <li>Processing that batch takes <code>500 × 800 ms = 400,000 ms</code> (<strong>6 minutes 40 seconds</strong>) — which exceeds <code>max.poll.interval.ms = 300,000 ms</code> (5 minutes)!</li>
  <li>The hard ceiling is <code>floor(300,000 / 800) = 375 records/batch</code>. Anything above 375 guarantees eviction!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 (t = 0 s)</span><span class="lz-t">c1 polls 500 records</span><span class="lz-d"><code>c1</code> pulls offsets <code>0..499</code> and starts generating PDFs at 800 ms each.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 (t = 300 s)</span><span class="lz-t">Clock 2 expires!</span><span class="lz-d">Even though Clock 1 sent 100 healthy heartbeats up to 300 s, <code>c1</code>'s client-side heartbeat thread detects <code>max.poll.interval.ms</code> expired, stops heartbeating, and sends <code>LeaveGroup</code> (dynamic member) → Coordinator immediately rebalances and hands <code>P0</code> to <code>c2</code>! (If <code>c1</code> were a static member, it wouldn't send <code>LeaveGroup</code>, so <code>P0</code> would move once <code>session.timeout.ms</code> expires.)</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 (t = 300 s)</span><span class="lz-t">c2 restarts at offset 0</span><span class="lz-d">Because <code>c1</code> never committed, <code>c2</code> reads the exact same <code>0..499</code> while <code>c1</code> is still finishing <code>375..499</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 (t = 400 s)</span><span class="lz-t">CommitFailedException</span><span class="lz-d"><code>c1</code> finishes all 500 records and calls <code>commitSync(500)</code> → rejected! All 500 records were processed for nothing (and sent duplicate emails!).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 (Loop!)</span><span class="lz-t">Rebalance Storm</span><span class="lz-d">At <code>t = 600 s</code>, <code>c2</code> also exceeds 300 s, gets kicked out, hands <code>P0</code> back to <code>c1</code> → <strong>infinite loop</strong> with <code>committed = 0</code> and 100% CPU burn!</span></div>
</div>

<p>Run <strong>Demo 2</strong> to see the Rebalance Storm explode in real numbers — and disappear the instant we cut <code>max.poll.records</code> from <code>500</code> to <code>50</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-4-rebalance/02-mo-phong-bi-da-max-poll-interval.mjs</span>
<span class="tok-comment">// Run: node chay/kafka-3-4-rebalance/02-mo-phong-bi-da-max-poll-interval.mjs</span>
<span class="tok-comment">// Try changing Mode B batch size: FIXED_MAX_POLL_RECORDS=400 node chay/kafka-3-4-rebalance/02-mo-phong-bi-da-max-poll-interval.mjs</span>

const TOTAL_RECORDS = 1000;
const PROC_MS_PER_RECORD = 800; <span class="tok-comment">// e.g., PDF invoice generation + email takes 800ms/record</span>
const MAX_POLL_INTERVAL_MS = 300000; <span class="tok-comment">// Kafka 4.x default: 300,000 ms (5 min)</span>
const HEARTBEAT_INTERVAL_MS = 3000;  <span class="tok-comment">// Kafka 4.x default: 3,000 ms (background thread in Java)</span>
const FIXED_MAX_POLL_RECORDS = Math.max(10, Number(process.env.FIXED_MAX_POLL_RECORDS ?? 50));

function runMode(label, maxPollRecords, maxAttempts) {
  let committedOffset = 0;
  let nowMs = 0;
  let ownerIdx = 0;
  const members = ['c1', 'c2'];
  let rebalances = 0;
  let commitFailedCount = 0;
  let totalProcessedOps = 0;
  let wastedDuplicateOps = 0;
  let heartbeatsSent = 0;
  const events = [];

  for (let attempt = 1; attempt &lt;= maxAttempts &amp;&amp; committedOffset &lt; TOTAL_RECORDS; attempt++) {
    const owner = members[ownerIdx];
    const batchSize = Math.min(maxPollRecords, TOTAL_RECORDS - committedOffset);
    const startOffset = committedOffset;
    const endOffset = startOffset + batchSize - 1;
    const batchDurationMs = batchSize * PROC_MS_PER_RECORD;

    <span class="tok-comment">// Background thread keeps sending heartbeats every 3,000ms while main thread is busy</span>
    const hbCount = Math.floor(Math.min(batchDurationMs, MAX_POLL_INTERVAL_MS) / HEARTBEAT_INTERVAL_MS);
    heartbeatsSent += hbCount;

    if (batchDurationMs &gt; MAX_POLL_INTERVAL_MS) {
      <span class="tok-comment">// Exceeded max.poll.interval.ms! In classic protocol (Java), the CLIENT heartbeat thread detects it,</span>
      <span class="tok-comment">// stops heartbeating, and sends LeaveGroup (dynamic member) -&gt; Coordinator rebalances immediately (static waits for session.timeout.ms)</span>
      const kickedAt = nowMs + MAX_POLL_INTERVAL_MS;
      const finishedAt = nowMs + batchDurationMs;
      rebalances++;
      commitFailedCount++;
      totalProcessedOps += batchSize;
      wastedDuplicateOps += batchSize;
      const nextOwner = members[(ownerIdx + 1) % members.length];

      events.push(
        &#96;  [Lượt &#36;{attempt}] &#36;{owner} poll(&#36;{startOffset}..&#36;{endOffset}) cần &#36;{batchDurationMs}ms &gt; &#36;{MAX_POLL_INTERVAL_MS}ms&#96; +
        &#96; | heartbeat nền vẫn OK (&#36;{hbCount} nhịp)&#96; +
        &#96; -&gt; t=&#36;{kickedAt}ms BỊ ĐÁ (Rebalance #&#36;{rebalances}, giao P0 -&gt; &#36;{nextOwner})&#96; +
        &#96; -&gt; t=&#36;{finishedAt}ms &#36;{owner} gọi commitSync(&#36;{endOffset + 1}) nổ CommitFailedException! (committed vẫn=&#36;{committedOffset})&#96;
      );
      nowMs = kickedAt;
      ownerIdx = (ownerIdx + 1) % members.length;
      if (rebalances &gt;= 3) break; <span class="tok-comment">// Stop after 3 storm rounds to show the infinite loop clearly</span>
    } else {
      nowMs += batchDurationMs;
      totalProcessedOps += batchSize;
      committedOffset = endOffset + 1;
      if (attempt &lt;= 2 || committedOffset === TOTAL_RECORDS) {
        events.push(
          &#96;  [Lượt &#36;{attempt}] &#36;{owner} poll(&#36;{startOffset}..&#36;{endOffset}) tốn &#36;{batchDurationMs}ms &lt;= &#36;{MAX_POLL_INTERVAL_MS}ms&#96; +
          &#96; -&gt; commitSync(&#36;{committedOffset}) THÀNH CÔNG | lag=&#36;{TOTAL_RECORDS - committedOffset}&#96;
        );
      } else if (attempt === 3) {
        events.push('  ... (các lô giữa chạy êm tương tự) ...');
      }
    }
  }

  const lag = TOTAL_RECORDS - committedOffset;
  return {
    label,
    maxPollRecords,
    batchTimeMs: maxPollRecords * PROC_MS_PER_RECORD,
    committedOffset,
    lag,
    rebalances,
    commitFailedCount,
    totalProcessedOps,
    wastedDuplicateOps,
    heartbeatsSent,
    events,
  };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Topic labflow.invoices-P0: &#36;{TOTAL_RECORDS} bản ghi | tốc độ xử lý=&#36;{PROC_MS_PER_RECORD}ms/bản ghi | max.poll.interval.ms=&#36;{MAX_POLL_INTERVAL_MS}ms | heartbeat.interval.ms=&#36;{HEARTBEAT_INTERVAL_MS}ms&#96;);
console.log(&#96;Ngưỡng an toàn tối đa: floor(&#36;{MAX_POLL_INTERVAL_MS} / &#36;{PROC_MS_PER_RECORD}) = &#36;{Math.floor(MAX_POLL_INTERVAL_MS / PROC_MS_PER_RECORD)} bản ghi/lô&#92;n&#96;);

const modeA = runMode('Chế độ A — Mặc định max.poll.records=500 (BÃO REBALANCE)', 500, 3);
console.log(&#96;=== &#36;{modeA.label} ===&#96;);
for (const e of modeA.events) console.log(e);
console.log(
  &#96;  TỔNG KẾT A: thời gian/lô=&#36;{modeA.batchTimeMs}ms | committed=&#36;{modeA.committedOffset}/&#36;{TOTAL_RECORDS} | lag=&#36;{modeA.lag}&#96; +
  &#96; | bị đá/rebalance=&#36;{modeA.rebalances} | CommitFailedException=&#36;{modeA.commitFailedCount} | xử lý trùng vô ích=&#36;{modeA.wastedDuplicateOps}&#92;n&#96;
);

const modeB = runMode(&#96;Chế độ B — Chỉnh max.poll.records=&#36;{FIXED_MAX_POLL_RECORDS}&#96;, FIXED_MAX_POLL_RECORDS, 100);
console.log(&#96;=== &#36;{modeB.label} ===&#96;);
for (const e of modeB.events) console.log(e);
console.log(
  &#96;  TỔNG KẾT B: thời gian/lô=&#36;{modeB.batchTimeMs}ms | committed=&#36;{modeB.committedOffset}/&#36;{TOTAL_RECORDS} | lag=&#36;{modeB.lag}&#96; +
  &#96; | bị đá/rebalance=&#36;{modeB.rebalances} | CommitFailedException=&#36;{modeB.commitFailedCount} | xử lý trùng vô ích=&#36;{modeB.wastedDuplicateOps}&#96;
);</code></pre>
<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Topic labflow.invoices-P0: 1000 bản ghi | tốc độ xử lý=800ms/bản ghi | max.poll.interval.ms=300000ms | heartbeat.interval.ms=3000ms
Ngưỡng an toàn tối đa: floor(300000 / 800) = 375 bản ghi/lô

=== Chế độ A — Mặc định max.poll.records=500 (BÃO REBALANCE) ===
  [Lượt 1] c1 poll(0..499) cần 400000ms &gt; 300000ms | heartbeat nền vẫn OK (100 nhịp) -&gt; t=300000ms BỊ ĐÁ (Rebalance #1, giao P0 -&gt; c2) -&gt; t=400000ms c1 gọi commitSync(500) nổ CommitFailedException! (committed vẫn=0)
  [Lượt 2] c2 poll(0..499) cần 400000ms &gt; 300000ms | heartbeat nền vẫn OK (100 nhịp) -&gt; t=600000ms BỊ ĐÁ (Rebalance #2, giao P0 -&gt; c1) -&gt; t=700000ms c2 gọi commitSync(500) nổ CommitFailedException! (committed vẫn=0)
  [Lượt 3] c1 poll(0..499) cần 400000ms &gt; 300000ms | heartbeat nền vẫn OK (100 nhịp) -&gt; t=900000ms BỊ ĐÁ (Rebalance #3, giao P0 -&gt; c2) -&gt; t=1000000ms c1 gọi commitSync(500) nổ CommitFailedException! (committed vẫn=0)
  TỔNG KẾT A: thời gian/lô=400000ms | committed=0/1000 | lag=1000 | bị đá/rebalance=3 | CommitFailedException=3 | xử lý trùng vô ích=1500

=== Chế độ B — Chỉnh max.poll.records=50 ===
  [Lượt 1] c1 poll(0..49) tốn 40000ms &lt;= 300000ms -&gt; commitSync(50) THÀNH CÔNG | lag=950
  [Lượt 2] c1 poll(50..99) tốn 40000ms &lt;= 300000ms -&gt; commitSync(100) THÀNH CÔNG | lag=900
  ... (các lô giữa chạy êm tương tự) ...
  [Lượt 20] c1 poll(950..999) tốn 40000ms &lt;= 300000ms -&gt; commitSync(1000) THÀNH CÔNG | lag=0
  TỔNG KẾT B: thời gian/lô=40000ms | committed=1000/1000 | lag=0 | bị đá/rebalance=0 | CommitFailedException=0 | xử lý trùng vô ích=0</div>

<p>Look at the stark contrast: Mode A burned through <strong>1,500 wasted duplicate operations</strong>, suffered <strong>3 rebalances and 3 <code>CommitFailedException</code> crashes</strong>, and left <strong><code>committed = 0/1000</code> (<code>lag = 1000</code>)</strong> — even though the background heartbeat thread reported 100/100 healthy beats every round! Simply cutting <code>max.poll.records</code> to <code>50</code> drops each batch to <code>40,000 ms</code> (a 7.5× safety margin below <code>300,000 ms</code>), draining all 1,000 records with <strong>0 evictions, 0 duplicates, and <code>lag = 0</code></strong>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Blindly raising <code>max.poll.interval.ms</code> to 30 minutes (or dumping records into an unbounded async pool) to "silence" <code>CommitFailedException</code>.</strong> First, cranking <code>max.poll.interval.ms</code> up to 1,800,000 ms (30 min) hides the symptom while creating a worse disaster: if a consumer genuinely deadlocks, Kafka will leave its partitions <strong>completely stuck for 30 minutes</strong> before kicking it out! Always shrink <code>max.poll.records</code> first, set strict HTTP/DB timeouts on every external call inside the handler, and only increase <code>max.poll.interval.ms</code> modestly when a single record legitimately takes minutes. Second, never solve slow processing by firing records into <code>Promise.all()</code> or an unbounded worker queue without backpressure — as you saw in <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a>, that breaks ordering and loses uncommitted in-RAM work on crash.</p></div>

<p><strong>How the <code>pause()</code>/<code>resume()</code> pattern actually works for multi-minute single records:</strong> Beginners often ask: <em>"How can my consumer keep calling <code>poll()</code> if a single record takes 6 minutes?"</em> You <strong>cannot</strong> do it on one thread! You split responsibilities across two threads (with <code>max.poll.records=1</code> and <code>enable.auto.commit=false</code>): a <strong>worker thread</strong> runs the slow record while the <strong>consumer thread</strong> calls <code>consumer.pause(consumer.assignment())</code> to pause <strong>all</strong> currently assigned partitions — <em>not just <code>activeTp</code></em> — and keeps looping on <code>poll()</code> (because every assigned partition is paused, <code>poll()</code> returns 0 records yet still resets <code>max.poll.interval.ms</code> and drives rebalances). Why pause every partition (and also call <code>consumer.pause(partitions)</code> inside <code>onPartitionsAssigned()</code> whenever a job is still in flight)? Because if you only paused <code>activeTp</code>, <code>poll()</code> would still fetch records from other partitions while the worker is busy; the idle branch would skip them even though the consumer's fetch position advanced, causing silent data loss on a later commit. Once the worker finishes, the <strong>consumer thread</strong> (never the worker thread — <code>KafkaConsumer</code> is not thread-safe) commits <code>offset + 1</code> and calls <code>consumer.resume(consumer.paused())</code>. If <code>activeTp</code> is revoked or lost mid-job (<code>onPartitionsRevoked()</code> / <code>onPartitionsLost()</code>), cancel the worker task, do <em>not</em> commit its offset, and also call <code>consumer.resume(consumer.paused())</code> so any remaining assigned partitions resume reading:</p>
<pre><code class="language-java"><span class="tok-comment">// Pseudocode: pause()/resume() with a worker thread (1 active job per consumer; requires max.poll.records=1 &amp; enable.auto.commit=false — not executed here)</span>
<span class="tok-comment">// Instance fields on the consumer class (updated only on the consumer thread):</span>
private Future&lt;?&gt; activeJob = null;
private TopicPartition activeTp = null;
private long activeNextOffset = -1;

ConsumerRebalanceListener rebalanceListener = new ConsumerRebalanceListener() {
  @Override public void onPartitionsRevoked(Collection&lt;TopicPartition&gt; partitions) {
    if (activeTp != null &amp;&amp; partitions.contains(activeTp)) {
      activeJob.cancel(true);
      activeJob = null; activeTp = null;
      consumer.resume(consumer.paused()); <span class="tok-comment">// Resume remaining owned partitions after cancelling job</span>
    }
  }
  @Override public void onPartitionsLost(Collection&lt;TopicPartition&gt; partitions) {
    onPartitionsRevoked(partitions); <span class="tok-comment">// Same cleanup: cancel job, do NOT commit, resume remaining paused partitions</span>
  }
  @Override public void onPartitionsAssigned(Collection&lt;TopicPartition&gt; partitions) {
    if (activeJob != null) {
      consumer.pause(partitions); <span class="tok-comment">// Pause newly assigned partitions immediately while worker is still busy</span>
    }
  }
};

consumer.subscribe(List.of("labflow.heavy-jobs"), rebalanceListener);

while (running) {
  ConsumerRecords&lt;String, String&gt; records = consumer.poll(Duration.ofMillis(200)); <span class="tok-comment">// Keeps max.poll.interval.ms alive!</span>
  if (activeJob == null &amp;&amp; !records.isEmpty()) {
    ConsumerRecord&lt;String, String&gt; rec = records.iterator().next(); <span class="tok-comment">// max.poll.records=1 ensures at most 1 record</span>
    activeTp = new TopicPartition(rec.topic(), rec.partition());
    activeNextOffset = rec.offset() + 1;
    consumer.pause(consumer.assignment()); <span class="tok-comment">// Pause ALL assigned partitions so poll() will not fetch/drop records from other partitions</span>
    activeJob = workerPool.submit(() -&gt; runMultiMinuteJob(rec.value()));
  }
  if (activeJob != null &amp;&amp; activeJob.isDone()) {
    if (!activeJob.isCancelled()) {
      activeJob.get(); <span class="tok-comment">// Propagate/handle worker exception before committing</span>
      consumer.commitSync(Map.of(activeTp, new OffsetAndMetadata(activeNextOffset))); <span class="tok-comment">// Commit on consumer thread!</span>
    }
    activeJob = null; activeTp = null;
    consumer.resume(consumer.paused()); <span class="tok-comment">// Resume all paused partitions</span>
  }
}</code></pre>

<h3>4. Rolling deploys and Static Group Membership (<code>group.instance.id</code> — KIP-345)</h3>
<p>Even when every batch finishes in 10 milliseconds, there is another routine event that triggers waves of rebalances every single day: <strong>rolling deployments</strong> (swapping containers one by one on Docker or Kubernetes — which you will explore more in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Operating Systems at Millions-of-Users Scale — Lesson 4.2</a>, currently in progress). Suppose LabFlow runs 4 notification pods across 8 partitions (2 partitions per pod), and each pod restarts in 15 seconds:</p>
<ul>
  <li>With default <strong>Dynamic Membership</strong> (<code>group.instance.id = null</code>): pod 1 shuts down cleanly and sends <code>LeaveGroup</code> → <strong>Rebalance #1</strong> moves its 2 partitions to pods 2–4; 15 seconds later, the new pod 1 starts up and sends <code>JoinGroup</code> → <strong>Rebalance #2</strong> moves 2 partitions back! Repeat across 4 pods = <strong>8 rebalances</strong> for a completely healthy deploy!</li>
  <li>With <strong>Static Group Membership</strong> (introduced in Kafka 2.3 via KIP-345): you assign each pod a stable, unique <strong><code>group.instance.id</code></strong> (for example, the fixed pod hostname of a Kubernetes StatefulSet or named VPS worker: <code>labflow-notify-1</code> through <code>labflow-notify-4</code>). When a static member shuts down for a quick restart, it does <strong>not</strong> send <code>LeaveGroup</code>; the Group Coordinator holds its partition assignment warm for up to <code>session.timeout.ms</code> (default <code>45,000 ms</code> = 45 s). Because the new pod returns within 15 seconds presenting the exact same <code>group.instance.id</code>, Kafka hands back its original partitions with <strong>ZERO rebalances</strong>! <strong>Important tradeoff:</strong> "0 rebalances" does <em>not</em> mean zero interruption — while <code>labflow-notify-1</code> is down restarting for 15 seconds, <strong>nobody reads its partitions (<code>P0, P1</code>)</strong>, so <code>P0</code> and <code>P1</code> sit idle and their lag climbs until the pod comes back online (the other 3 pods keep reading <code>P2..P7</code> undisturbed). <em>(Node.js note: pure-JS KafkaJS does not support <code>group.instance.id</code>; if you need Static Group Membership in Node.js, use <code>@confluentinc/kafka-javascript</code> and check its docs.)</em></li>
</ul>

<p>See both modes — plus the hidden tradeoff when a pod permanently dies — in <strong>Demo 3</strong>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-4-rebalance/03-mo-phong-static-membership-rolling-deploy.mjs</span>
<span class="tok-comment">// Run: node chay/kafka-3-4-rebalance/03-mo-phong-static-membership-rolling-deploy.mjs</span>
<span class="tok-comment">// Try exceeding session.timeout.ms (45s): RESTART_SEC=60 node chay/kafka-3-4-rebalance/03-mo-phong-static-membership-rolling-deploy.mjs</span>

const PODS = ['labflow-notify-1', 'labflow-notify-2', 'labflow-notify-3', 'labflow-notify-4'];
const PARTITIONS = 8; <span class="tok-comment">// 2 partitions per pod</span>
const SESSION_TIMEOUT_SEC = 45; <span class="tok-comment">// Kafka 4.x default: session.timeout.ms = 45,000 ms</span>
const RESTART_SEC = Math.max(1, Number(process.env.RESTART_SEC ?? 15));

function simulateRollingDeploy({ mode, useStaticId, sessionTimeoutSec, restartSec }) {
  let rebalances = 0;
  let partitionTransfers = 0;
  const log = [];

  for (const pod of PODS) {
    if (!useStaticId) {
      <span class="tok-comment">// Dynamic membership: graceful stop sends LeaveGroup -&gt; Rebalance #1; restart sends JoinGroup -&gt; Rebalance #2</span>
      rebalances += 2;
      partitionTransfers += 4;
      log.push(&#96;  &#36;{pod} tắt êm (LeaveGroup) -&gt; Rebalance! | sau &#36;{restartSec}s bật lại (JoinGroup) -&gt; Rebalance lần 2!&#96;);
    } else if (restartSec &lt;= sessionTimeoutSec) {
      <span class="tok-comment">// Static membership (KIP-345): brief restart stays under session.timeout.ms -&gt; 0 rebalances!</span>
      log.push(&#96;  &#36;{pod} restart mất &#36;{restartSec}s &lt;= &#36;{sessionTimeoutSec}s -&gt; giữ nguyên group.instance.id, 0 rebalance, 0 chuyển partition&#96;);
    } else {
      <span class="tok-comment">// Static membership, but restart exceeded session.timeout.ms -&gt; eviction + rejoin</span>
      rebalances += 2;
      partitionTransfers += 4;
      log.push(&#96;  &#36;{pod} restart mất &#36;{restartSec}s &gt; &#36;{sessionTimeoutSec}s -&gt; HẾT SESSION (Rebalance!), lúc quay lại Rebalance lần 2!&#96;);
    }
  }

  return { mode, rebalances, partitionTransfers, log };
}

function simulatePermanentCrash(sessionTimeoutSec) {
  return {
    deadPod: 'labflow-notify-2',
    affectedPartitions: ['P2', 'P3'],
    detectionDelaySec: sessionTimeoutSec,
  };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Rolling deploy &#36;{PODS.length} pod (&#36;{PARTITIONS} partition, 2 partition/pod) | thời gian restart mỗi pod=&#36;{RESTART_SEC}s | session.timeout.ms=&#36;{SESSION_TIMEOUT_SEC * 1000}ms&#92;n&#96;);

const dyn = simulateRollingDeploy({
  mode: '1. Dynamic Membership (mặc định — không đặt group.instance.id)',
  useStaticId: false,
  sessionTimeoutSec: SESSION_TIMEOUT_SEC,
  restartSec: RESTART_SEC,
});
console.log(&#96;=== &#36;{dyn.mode} ===&#96;);
for (const l of dyn.log) console.log(l);
console.log(&#96;  TỔNG KẾT Dynamic: số lần rebalance=&#36;{dyn.rebalances} | lượt đổi chủ partition=&#36;{dyn.partitionTransfers}&#92;n&#96;);

const stat = simulateRollingDeploy({
  mode: '2. Static Group Membership (đặt group.instance.id, KIP-345)',
  useStaticId: true,
  sessionTimeoutSec: SESSION_TIMEOUT_SEC,
  restartSec: RESTART_SEC,
});
console.log(&#96;=== &#36;{stat.mode} ===&#96;);
for (const l of stat.log) console.log(l);
console.log(&#96;  TỔNG KẾT Static : số lần rebalance=&#36;{stat.rebalances} | lượt đổi chủ partition=&#36;{stat.partitionTransfers}&#92;n&#96;);

console.log('=== 3. Đánh đổi khi tăng session.timeout.ms quá lớn (sự cố pod chết hẳn) ===');
for (const timeout of [45, 300]) {
  const c = simulatePermanentCrash(timeout);
  console.log(&#96;  session.timeout.ms=&#36;{timeout * 1000}ms (&#36;{timeout}s): &#36;{c.deadPod} chết hẳn -&gt; partition &#36;{c.affectedPartitions.join(',')} bị treo không ai đọc suốt &#36;{c.detectionDelaySec}s trước khi rebalance cứu!&#96;);
}</code></pre>
<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Rolling deploy 4 pod (8 partition, 2 partition/pod) | thời gian restart mỗi pod=15s | session.timeout.ms=45000ms

=== 1. Dynamic Membership (mặc định — không đặt group.instance.id) ===
  labflow-notify-1 tắt êm (LeaveGroup) -&gt; Rebalance! | sau 15s bật lại (JoinGroup) -&gt; Rebalance lần 2!
  labflow-notify-2 tắt êm (LeaveGroup) -&gt; Rebalance! | sau 15s bật lại (JoinGroup) -&gt; Rebalance lần 2!
  labflow-notify-3 tắt êm (LeaveGroup) -&gt; Rebalance! | sau 15s bật lại (JoinGroup) -&gt; Rebalance lần 2!
  labflow-notify-4 tắt êm (LeaveGroup) -&gt; Rebalance! | sau 15s bật lại (JoinGroup) -&gt; Rebalance lần 2!
  TỔNG KẾT Dynamic: số lần rebalance=8 | lượt đổi chủ partition=16

=== 2. Static Group Membership (đặt group.instance.id, KIP-345) ===
  labflow-notify-1 restart mất 15s &lt;= 45s -&gt; giữ nguyên group.instance.id, 0 rebalance, 0 chuyển partition
  labflow-notify-2 restart mất 15s &lt;= 45s -&gt; giữ nguyên group.instance.id, 0 rebalance, 0 chuyển partition
  labflow-notify-3 restart mất 15s &lt;= 45s -&gt; giữ nguyên group.instance.id, 0 rebalance, 0 chuyển partition
  labflow-notify-4 restart mất 15s &lt;= 45s -&gt; giữ nguyên group.instance.id, 0 rebalance, 0 chuyển partition
  TỔNG KẾT Static : số lần rebalance=0 | lượt đổi chủ partition=0

=== 3. Đánh đổi khi tăng session.timeout.ms quá lớn (sự cố pod chết hẳn) ===
  session.timeout.ms=45000ms (45s): labflow-notify-2 chết hẳn -&gt; partition P2,P3 bị treo không ai đọc suốt 45s trước khi rebalance cứu!
  session.timeout.ms=300000ms (300s): labflow-notify-2 chết hẳn -&gt; partition P2,P3 bị treo không ai đọc suốt 300s trước khi rebalance cứu!</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Two sharp edges of Static Group Membership: duplicate <code>group.instance.id</code> and oversized <code>session.timeout.ms</code>.</strong> First, if you accidentally hardcode <code>group.instance.id=labflow-worker</code> in a shared config file across 2 running pods (or deploy a Kubernetes <code>Deployment</code> that starts the new pod with the same ID <em>before</em> killing the old pod), the Coordinator fences the older instance with <strong><code>FencedInstanceIdException</code></strong>, killing it immediately! Static membership fits Kubernetes <code>StatefulSet</code> (stable pod names, one-by-one replace) or fixed-host workers — for ordinary stateless <code>Deployment</code> rolling updates where new and old pods overlap briefly, <code>CooperativeStickyAssignor</code> (or <code>group.protocol=consumer</code> on Kafka 4.0+) with graceful shutdown is often cleaner. Second, look at Part 3 of Demo 3: if you crank <code>session.timeout.ms</code> up to 5 minutes (<code>300,000 ms</code>) just to cover slow deploys, then whenever a pod genuinely crashes and never comes back, its partitions sit <strong>unconsumed for 5 full minutes</strong> before Kafka rescues them!</p></div>

<h3>5. Real client code (Java, Spring Kafka, Node.js KafkaJS) &amp; <code>ConsumerRebalanceListener</code></h3>
<p>When Kafka hands partitions away or assigns new ones, your code needs hooks to flush state and commit cleanly. In Java <code>kafka-clients</code>, <code>ConsumerRebalanceListener</code> gives you <strong>three callbacks</strong> — and confusing the first two is a classic bug:</p>
<ul>
  <li><strong><code>onPartitionsRevoked(Collection&lt;TopicPartition&gt; partitions)</code>:</strong> Called during a <strong>normal, orderly</strong> handover (cooperative revoke or graceful shutdown). Your consumer is <em>still</em> a valid group member → flush any local buffers and call <code>commitSync(currentOffsetsForRevokedPartitions)</code>!</li>
  <li><strong><code>onPartitionsLost(Collection&lt;TopicPartition&gt; partitions)</code>:</strong> Called during an <strong>abnormal</strong> loss (you exceeded <code>max.poll.interval.ms</code> or your session expired — another consumer may already own these partitions!). <strong>Do NOT</strong> attempt <code>commitSync()</code> here (it will fail with <code>CommitFailedException</code>); simply discard local in-memory state for those partitions and emit an alert/metric!</li>
  <li><strong><code>onPartitionsAssigned(Collection&lt;TopicPartition&gt; partitions)</code>:</strong> Called after new partitions are granted → initialize per-partition caches or seek to external checkpoints if you manage offsets outside Kafka.</li>
</ul>

<p><em>(The Java, Spring Kafka, Node.js KafkaJS snippets and CLI commands below are NOT executed in this lesson — they require the local Apache Kafka 4.4.0 broker set up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>; the equivalent mechanics ran live in Demos 1–3 above.)</em></p>

<h4>5.1 Java (<code>kafka-clients</code>) — CooperativeSticky + Static ID + <code>ConsumerRebalanceListener</code></h4>
<pre><code class="language-java"><span class="tok-comment">// LabFlowRebalanceSafeConsumer.java (not executed here — run against your Lesson 0.2 Kafka 4.4.0 broker)</span>
import org.apache.kafka.clients.consumer.*;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.errors.RebalanceInProgressException;
import org.apache.kafka.common.errors.WakeupException;
import org.apache.kafka.common.serialization.StringDeserializer;

import java.time.Duration;
import java.util.*;

public class LabFlowRebalanceSafeConsumer {
  public static void main(String[] args) {
    Properties props = new Properties();
    props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
    props.put(ConsumerConfig.GROUP_ID_CONFIG, "labflow.invoices.v1");
    props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
    props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());

    <span class="tok-comment">// 1. Manual commit + Cooperative Sticky (classic protocol).</span>
    <span class="tok-comment">// NOTE for Kafka 4.0+ KIP-848: if you set group.protocol=consumer, you MUST DELETE</span>
    <span class="tok-comment">// partition.assignment.strategy, session.timeout.ms, and heartbeat.interval.ms below</span>
    <span class="tok-comment">// (else Kafka 4.x throws ConfigException on startup!). Session/heartbeat are broker-managed</span>
    <span class="tok-comment">// (group.consumer.session.timeout.ms / group.consumer.heartbeat.interval.ms) and server assignor uses group.remote.assignor.</span>
    props.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, "false");
    props.put(ConsumerConfig.PARTITION_ASSIGNMENT_STRATEGY_CONFIG,
        CooperativeStickyAssignor.class.getName());

    <span class="tok-comment">// 2. Tune batch size &amp; liveness clocks so 50 * 800ms = 40s &lt;&lt; 300s</span>
    props.put(ConsumerConfig.MAX_POLL_RECORDS_CONFIG, "50");
    props.put(ConsumerConfig.MAX_POLL_INTERVAL_MS_CONFIG, "300000");
    props.put(ConsumerConfig.SESSION_TIMEOUT_MS_CONFIG, "45000");
    props.put(ConsumerConfig.HEARTBEAT_INTERVAL_MS_CONFIG, "3000");

    <span class="tok-comment">// 3. Optional Static Membership (KIP-345): only set when each instance has a unique stable ID!</span>
    String instanceId = System.getenv("KAFKA_GROUP_INSTANCE_ID");
    if (instanceId != null &amp;&amp; !instanceId.isBlank()) {
      props.put(ConsumerConfig.GROUP_INSTANCE_ID_CONFIG, instanceId);
    }

    Map&lt;TopicPartition, OffsetAndMetadata&gt; processedOffsets = new HashMap&lt;&gt;();

    try (KafkaConsumer&lt;String, String&gt; consumer = new KafkaConsumer&lt;&gt;(props)) {
      Thread mainThread = Thread.currentThread();
      Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
        consumer.wakeup();
        try { mainThread.join(); } catch (InterruptedException ignored) {}
      }));

      ConsumerRebalanceListener listener = new ConsumerRebalanceListener() {
        @Override
        public void onPartitionsRevoked(Collection&lt;TopicPartition&gt; partitions) {
          <span class="tok-comment">// Orderly handover: commit ONLY offsets of partitions being revoked right now</span>
          Map&lt;TopicPartition, OffsetAndMetadata&gt; toCommit = new HashMap&lt;&gt;();
          for (TopicPartition tp : partitions) {
            OffsetAndMetadata meta = processedOffsets.remove(tp);
            if (meta != null) toCommit.put(tp, meta);
          }
          if (!toCommit.isEmpty()) {
            try {
              consumer.commitSync(toCommit);
            } catch (CommitFailedException ex) {
              System.err.println("Commit skipped during revoke (already evicted): " + ex.getMessage());
            }
          }
        }

        @Override
        public void onPartitionsLost(Collection&lt;TopicPartition&gt; partitions) {
          <span class="tok-comment">// Abnormal loss (exceeded max.poll.interval.ms): DO NOT commitSync — just clean RAM state!</span>
          for (TopicPartition tp : partitions) {
            processedOffsets.remove(tp);
          }
          System.err.println("ALERT: partitions lost unexpectedly: " + partitions);
        }

        @Override
        public void onPartitionsAssigned(Collection&lt;TopicPartition&gt; partitions) {
          System.out.println("Assigned partitions: " + partitions);
        }
      };

      consumer.subscribe(List.of("labflow.invoices"), listener);

      while (true) {
        ConsumerRecords&lt;String, String&gt; records = consumer.poll(Duration.ofMillis(500));
        for (ConsumerRecord&lt;String, String&gt; rec : records) {
          generateInvoiceIdempotently(rec.value());
          TopicPartition tp = new TopicPartition(rec.topic(), rec.partition());
          <span class="tok-comment">// Always store NEXT offset (offset + 1)</span>
          processedOffsets.put(tp, new OffsetAndMetadata(rec.offset() + 1));
        }
        if (!processedOffsets.isEmpty()) {
          try {
            <span class="tok-comment">// With 40s batches, commitSync() adds negligible latency and surfaces rebalance/commit errors directly</span>
            consumer.commitSync(new HashMap&lt;&gt;(processedOffsets));
            processedOffsets.clear();
          } catch (RebalanceInProgressException ex) {
            <span class="tok-comment">// Cooperative rebalance started mid-batch: KEEP processedOffsets!</span>
            <span class="tok-comment">// Next poll() drives the rebalance (onPartitionsRevoked commits revoked partitions; retained ones commit next loop)</span>
            System.out.println("Rebalance in progress; keeping offsets to commit after next poll(): " + ex.getMessage());
          } catch (CommitFailedException ex) {
            <span class="tok-comment">// Already evicted from group: clear stale offsets and let next poll() rejoin cleanly</span>
            processedOffsets.clear();
            System.err.println("Kicked from group before commit: " + ex.getMessage());
          }
        }
      }
    } catch (WakeupException expectedOnShutdown) {
      System.out.println("Shutdown signal received; closing consumer cleanly.");
    }
  }

  private static void generateInvoiceIdempotently(String payload) {
    <span class="tok-comment">// Business logic with strict HTTP/DB timeout + idempotency key (Chapter 4)</span>
  }
}</code></pre>

<h4>5.2 Spring for Apache Kafka — YAML config, manual <code>Acknowledgment</code> &amp; <code>ConsumerAwareRebalanceListener</code></h4>
<p>In Spring Boot (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>), you tune the exact same Kafka client properties under <code>spring.kafka.consumer</code> and hook into rebalance lifecycle events via <code>ConsumerAwareRebalanceListener</code>. Watch carefully when using <code>ack-mode: MANUAL_IMMEDIATE</code>: <strong>only offsets explicitly acknowledged by calling <code>ack.acknowledge()</code> inside your <code>@KafkaListener</code> are ever committed</strong> — if you copy this YAML and forget to call <code>ack.acknowledge()</code>, your offsets will stay uncommitted forever!</p>
<pre><code class="language-yaml"><span class="tok-comment"># application.yml (Spring Boot + Spring for Apache Kafka — not executed here)</span>
spring:
  kafka:
    bootstrap-servers: localhost:9092
    consumer:
      group-id: labflow.invoices.v1
      enable-auto-commit: false
      max-poll-records: 50
      properties:
        partition.assignment.strategy: org.apache.kafka.clients.consumer.CooperativeStickyAssignor
        max.poll.interval.ms: 300000
        session.timeout.ms: 45000
        heartbeat.interval.ms: 3000
        <span class="tok-comment"># To opt into KIP-848 on Kafka 4.0+, uncomment group.protocol: consumer AND DELETE the 3 classic-only</span>
        <span class="tok-comment"># lines above (partition.assignment.strategy, session.timeout.ms, heartbeat.interval.ms) — else ConfigException!</span>
        <span class="tok-comment"># Session/heartbeat are then broker-managed (group.consumer.session.timeout.ms / group.consumer.heartbeat.interval.ms);</span>
        <span class="tok-comment"># server-side assignor is configured via group.remote.assignor.</span>
        <span class="tok-comment"># group.protocol: consumer</span>
    listener:
      ack-mode: MANUAL_IMMEDIATE</code></pre>

<pre><code class="language-java"><span class="tok-comment">// LabFlowInvoiceListener.java (Spring Kafka — not executed here)</span>
<span class="tok-comment">// REQUIRED with ack-mode: MANUAL_IMMEDIATE — only acknowledged offsets are committed!</span>
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Component;

@Component
public class LabFlowInvoiceListener {
  @KafkaListener(topics = "labflow.invoices", groupId = "labflow.invoices.v1")
  public void onInvoice(ConsumerRecord&lt;String, String&gt; record, Acknowledgment ack) {
    generateInvoiceIdempotently(record.value());
    ack.acknowledge(); <span class="tok-comment">// Without this call, MANUAL_IMMEDIATE NEVER commits this offset!</span>
  }

  private void generateInvoiceIdempotently(String payload) {
    <span class="tok-comment">// Business logic with strict HTTP/DB timeout + idempotency key (Chapter 4)</span>
  }
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// LabFlowRebalanceListener.java (Spring Kafka — not executed here)</span>
<span class="tok-comment">// Wire into ConcurrentKafkaListenerContainerFactory via factory.getContainerProperties().setConsumerRebalanceListener(listener)</span>
import org.apache.kafka.clients.consumer.Consumer;
import org.apache.kafka.common.TopicPartition;
import org.springframework.kafka.listener.ConsumerAwareRebalanceListener;
import org.springframework.stereotype.Component;
import java.util.Collection;

@Component
public class LabFlowRebalanceListener implements ConsumerAwareRebalanceListener {
  @Override
  public void onPartitionsRevokedBeforeCommit(Consumer&lt;?, ?&gt; consumer, Collection&lt;TopicPartition&gt; partitions) {
    <span class="tok-comment">// Spring calls this BEFORE committing offsets already acknowledged via ack.acknowledge() on orderly revoke</span>
    System.out.println("Flushing local cache before revoke: " + partitions);
  }

  @Override
  public void onPartitionsLost(Consumer&lt;?, ?&gt; consumer, Collection&lt;TopicPartition&gt; partitions) {
    <span class="tok-comment">// Abnormal loss — clear local state, do NOT commit</span>
    System.err.println("ALERT: Spring consumer lost partitions abnormally: " + partitions);
  }
}</code></pre>

<h4>5.3 Node.js (KafkaJS) — Heartbeating inside <code>eachBatch</code> &amp; observing rebalance events</h4>
<p>In Node.js (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>), keep two crucial KafkaJS facts in mind: (1) KafkaJS has <strong>no background heartbeat timer</strong> — heartbeats only go out from the processing loop (between messages/batches) or when your code calls <code>await heartbeat()</code>, so <em>both</em> a slow <code>await</code> exceeding <code>sessionTimeout</code> and CPU-bound blocking will expire your session (keep every I/O timeout strictly shorter than <code>sessionTimeout</code>, or call <code>heartbeat()</code> periodically while awaiting a long operation); (2) KafkaJS lacks <code>max.poll.interval.ms</code>/<code>max.poll.records</code>, cooperative-sticky (eager <code>roundRobin</code> by default), <code>group.instance.id</code>, and KIP-848 (default <code>sessionTimeout</code> is <code>30000</code> ms) — if you need those features in Node.js, use <code>@confluentinc/kafka-javascript</code> and check its docs:</p>
<pre><code class="language-javascript"><span class="tok-comment">// labflow-rebalance-safe-consumer.mjs (Node.js + KafkaJS — not executed here; requires Kafka broker from Lesson 0.2)</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-invoices-node', brokers: ['localhost:9092'] });

const consumer = kafka.consumer({
  groupId: 'labflow.invoices.v1',
  sessionTimeout: 45000,      <span class="tok-comment">// KafkaJS default is 30000 ms; keep &gt;= 3x heartbeatInterval</span>
  heartbeatInterval: 3000,    <span class="tok-comment">// Min gap between heartbeats; NO background timer — only sent from loop or heartbeat()</span>
  rebalanceTimeout: 60000,    <span class="tok-comment">// Max time allowed for members to rejoin during a rebalance</span>
});

<span class="tok-comment">// Emit structured logs / metrics whenever the group rebalances</span>
consumer.on(consumer.events.REBALANCING, ({ payload }) =&gt; {
  console.warn('KafkaJS group REBALANCING:', payload.groupId);
});
consumer.on(consumer.events.GROUP_JOIN, ({ payload }) =&gt; {
  console.info('KafkaJS GROUP_JOIN:', payload.memberId, payload.memberAssignment);
});

async function start() {
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.invoices', fromBeginning: false });

  await consumer.run({
    autoCommit: false,
    eachBatchAutoResolve: false,
    eachBatch: async ({ batch, resolveOffset, heartbeat, isRunning, isStale }) =&gt; {
      let lastOffset = null;
      for (const message of batch.messages) {
        <span class="tok-comment">// Stop immediately if shutdown started OR a rebalance invalidated this batch</span>
        if (!isRunning() || isStale()) break;

        if (message.value) {
          const event = JSON.parse(message.value.toString('utf8'));
          <span class="tok-comment">// Timeout MUST be &lt;&lt; sessionTimeout (no background heartbeat runs during await;</span>
          <span class="tok-comment">// for an unavoidable long await, call heartbeat() on an interval while waiting)</span>
          await generateInvoiceWithTimeout(event, 5000);
        }
        resolveOffset(message.offset);
        lastOffset = message.offset;
        await heartbeat(); <span class="tok-comment">// Sends a heartbeat if &gt;= heartbeatInterval ms elapsed since the last one</span>
      }

      if (lastOffset !== null &amp;&amp; !isStale()) {
        const nextOffset = (BigInt(lastOffset) + 1n).toString();
        await consumer.commitOffsets([
          { topic: batch.topic, partition: batch.partition, offset: nextOffset },
        ]);
      }
    },
  });
}

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, async () =&gt; {
    await consumer.disconnect(); <span class="tok-comment">// Sends LeaveGroup cleanly instead of waiting 45s sessionTimeout!</span>
    process.exit(0);
  });
}

start().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<h4>5.4 CLI <code>kafka-consumer-groups.sh</code> — Spotting a group stuck in rebalance</h4>
<pre><code class="language-bash"><span class="tok-comment"># 1. Inspect group state: watch STATE (Stable vs PreparingRebalance / CompletingRebalance) &amp; ASSIGNMENT-STRATEGY</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --describe --group labflow.invoices.v1 --state

<span class="tok-comment"># 2. Inspect active members, GROUP-INSTANCE-ID (static membership), and partition assignment</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --describe --group labflow.invoices.v1 --members --verbose</code></pre>
<p>When you run command #1 on your local Docker Kafka 4.4.0 cluster, check the <code>STATE</code> and <code>ASSIGNMENT-STRATEGY</code> columns: a healthy group sits in <code>Stable</code> with <code>cooperative-sticky</code> (or server-side assignment under <code>group.protocol=consumer</code>). If you repeatedly run <code>--state</code> and see it bouncing between <code>PreparingRebalance</code> and <code>CompletingRebalance</code> every few seconds, you have caught a live Rebalance Storm! Command #2 prints <code>CONSUMER-ID</code>, <code>GROUP-INSTANCE-ID</code> (confirming whether Static Membership is active), and <code>ASSIGNMENT</code>.</p>

<h3>6. "What if…", real incident, lessons from cuongthai.com, and the attacker's angle</h3>
<p>Test your mental model against four "what if" questions that show up constantly in internships and production incidents:</p>
<ol>
  <li><strong>What if <code>c1</code> gets kicked out at <code>t = 300 s</code> while it is STILL executing record #400 (already writing to PostgreSQL or charging a card), and <code>c2</code> takes over <code>P0</code> and also reads record #400?</strong> You get a brief <strong>zombie consumer overlap</strong>: both <code>c1</code> and <code>c2</code> execute record #400! Kafka prevents <code>c1</code> from committing its offset back to <code>__consumer_offsets</code> (throwing <code>CommitFailedException</code>), but Kafka cannot roll back an external HTTP call or PostgreSQL commit that <code>c1</code> already made. That is why tuning rebalance parameters reduces overlap, while <strong>idempotent consumers</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>) remain mandatory for correctness!</li>
  <li><strong>What if 99 records in a batch finish in 5 ms, but 1 single record calls an external API with NO timeout and hangs forever?</strong> Your main <code>poll()</code> thread freezes on that 1 record. After <code>max.poll.interval.ms</code>, Kafka kicks the pod out and hands the partition to another pod — which immediately fetches the exact same record and hangs too! That single record turns into a <strong>Poison Pill driving a Rebalance Storm</strong>. Always wrap every external call in a strict timeout (e.g., 5–10 s), retry bounded times, and route persistently failing records to a Dead-Letter Topic (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>).</li>
  <li><strong>What if we upgrade to Kafka 4.0+ and turn on <code>group.protocol=consumer</code> (KIP-848) — can we forget about <code>max.poll.interval.ms</code>?</strong> No! KIP-848 removes the global sync barrier and moves assignment onto the broker so normal scaling/rebalances are vastly smoother, but a consumer that hangs inside its processing loop past <code>max.poll.interval.ms</code> still gets evicted so the partition is not abandoned forever.</li>
  <li><strong>What if a consumer container gets OOM-killed (<code>SIGKILL</code>) instead of shutting down gracefully (<code>SIGTERM</code>)?</strong> Because <code>SIGKILL</code> kills the process instantly without letting it send <code>LeaveGroup</code>, the Group Coordinator has to wait for the full <code>session.timeout.ms</code> (45 s default) before noticing the pod is gone and reassigning its partitions. Catching <code>SIGTERM</code> and calling <code>close()</code> / <code>disconnect()</code> cuts that 45-second blind spot down to a fraction of a second (see also <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js — Lesson 13.5: When workers die and deploy</a>).</li>
</ol>

<p><strong>Real production engineering case (official engineering blog) &amp; general Kubernetes probe caution:</strong></p>
<ul>
  <li><strong>Cloudflare (24/01/2023)</strong> — <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>: running Kafka consumers on Kubernetes, Cloudflare found that a legacy liveness probe checking only whether the broker connection was still alive reported wedged consumers as "healthy" even though they had stopped making progress. They replaced it with offset/lag-based health checks (verifying whether committed offsets actually advance) so Kubernetes automatically restarts truly stuck consumers.</li>
  <li><strong>General rule for Kubernetes liveness probes:</strong> On the flip side, avoid configuring liveness probes too aggressively (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability — Lesson 8.2</a>; Kubernetes probes covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Kubernetes — Lesson 6.1</a>, currently in progress) — restarting healthy pods during a legitimate traffic spike or slow batch can itself trigger cascading consumer group rebalances.</li>
</ul>

<div class="note-ct"><strong>Real connection to <code>cuongthai.com</code> (CT Work agent leases, 18/08/2026 crash loop &amp; Cloudflare 524):</strong> Three real systems and incidents on <code>cuongthai.com</code> mirror Kafka's rebalance mechanics directly: (1) In <strong>CT Work</strong>, AI agents claim tasks using a time-limited <strong>lease</strong> and must send periodic heartbeats; a sweeper running every 60 seconds marks expired leases as <code>Blocked</code> and alerts the owner — the exact same distributed-systems lease + heartbeat principle behind Kafka's <code>session.timeout.ms</code> and <code>heartbeat.interval.ms</code> (you will study general lease theory in <a href="/courses/distributed-systems/learn?lessonSlug=dist-7-3-lease-leader">Distributed Systems — Lesson 7.3</a>, currently in progress). (2) On <strong>18/08/2026</strong>, building the backend with the wrong Dockerfile (Alpine/musl against a glibc Prisma engine) caused an endless container restart loop (API down with 502 for ~7 minutes) — if a bad build like that joins a Kafka Consumer Group without pre-deploy smoke checks, every crash-restart cycle fires <code>JoinGroup</code> → crash → timeout → rebalance, dragging down healthy pods in a Rebalance Storm! (3) <strong>Cloudflare cuts HTTP requests past ~100–125 seconds (524 timeout)</strong> — the same rule as <code>max.poll.interval.ms</code>: never hold a synchronous processing loop open indefinitely without bounding work per iteration.</div>

<div class="callout danger"><p><strong>Attacker's angle (hypothetical scenarios — not attributed to any named company):</strong> How could an attacker abuse Kafka's rebalancing mechanics to cause a Denial of Service?</p>
<ul>
  <li><strong>Rebalance Storm via "Slow-Record" Poisoning (Algorithmic DoS):</strong> An attacker submits syntactically valid payloads crafted to trigger pathological processing time (e.g., catastrophic regex backtracking, huge nested JSON, or oversized media conversion). One such record stalls a consumer past <code>max.poll.interval.ms</code> → eviction → reassignment → the next pod hits the same record and stalls → a tiny stream of hostile events freezes the entire consumer group!</li>
  <li><strong>Group Disruption &amp; Static Member Fencing:</strong> On a cluster missing TLS + SASL + per-group ACLs, a rogue client on the internal network can repeatedly join and disconnect from a critical <code>group.id</code> to force continuous rebalances — or join using a victim pod's <code>group.instance.id</code> to fence and kill legitimate workers via <code>FencedInstanceIdException</code>!</li>
  <li><strong>Defenses:</strong> Validate payload size and complexity at the API/producer boundary; enforce strict per-record processing timeouts and isolate poison pills into a DLT (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>); lock down every <code>group.id</code> with TLS + SASL + strict Kafka ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>); and run <code>CooperativeStickyAssignor</code> (or KIP-848 <code>group.protocol=consumer</code> on Kafka 4.0+) so localized disruptions cannot halt unrelated partitions.</li>
</ul></div>

<h3>How teams do this at work</h3>
<p>In production engineering teams operating high-volume Kafka workloads (banking, telecom, e-commerce), rebalance stability is treated as a first-class SLO with five standard practices:</p>
<ul>
  <li><strong>Standardize on <code>CooperativeStickyAssignor</code> (or <code>group.protocol=consumer</code> on Kafka 4.0+):</strong> Eager Stop-the-World assignors are phased out on production Java/<code>librdkafka</code> consumer templates using the 2-roll upgrade protocol so scaling and deploys never drop group throughput to zero. For Node.js services that need cooperative-sticky, static membership, <code>max.poll.interval.ms</code>, or KIP-848, teams cannot get them from pure-JS KafkaJS and instead evaluate <code>@confluentinc/kafka-javascript</code> (checking its official docs and checking KafkaJS's GitHub/npm maintenance activity before selecting a client).</li>
  <li><strong>Enforce the batch-budget formula in code review:</strong> Every consumer config must justify <code>max.poll.records × p99_record_time &lt;&lt; max.poll.interval.ms</code> (leaving a generous safety margin) AND enforce hard timeouts on every downstream HTTP/DB call.</li>
  <li><strong>Use Static Membership deliberately — never blindly:</strong> Teams enable <code>group.instance.id</code> on StatefulSets or stateful Kafka Streams apps where rebuilding local state is expensive, while carefully matching <code>session.timeout.ms</code> to pod restart time; stateless Kubernetes Deployments often prefer Cooperative rebalance + fast graceful shutdown (<code>SIGTERM</code> → <code>close()</code>).</li>
  <li><strong>Alert on rebalance rate and poll-gap metrics:</strong> Dashboards track consumer group rebalance count/minute, time spent in rebalance, consumer lag, and max time between <code>poll()</code> calls (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>) — catching a creeping slow batch days before it crosses <code>max.poll.interval.ms</code>.</li>
  <li><strong>Maintain a Rebalance Storm runbook &amp; CI tests:</strong> On-call runbooks list exact steps to triage a storm (inspect <code>--describe --state</code>, check recent deploys/OOMs/GC pauses/downstream latency, cut <code>max.poll.records</code> or pause offending topic — see <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Lesson 10.2</a>), and CI suites use Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) to verify clean partition handovers.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] What is a Kafka rebalance, and what are the most common triggers?</strong><br>
  <em>Sample answer:</em> A rebalance is the process where a Consumer Group redistributes partition ownership among its active members so every partition is read by at most one member in the group. It triggers when a consumer joins or leaves (scaling, rolling deploy), crashes or stops heartbeating past <code>session.timeout.ms</code>, stalls processing past <code>max.poll.interval.ms</code>, or when a subscribed topic gains new partitions.<br>
  <em>Follow-up "why" question:</em> "Why is frequent rebalancing bad for your system?" → Under classic eager rebalancing it pauses consumption across the entire group (Stop-the-World); even with cooperative rebalancing, every partition handover risks re-processing uncommitted offsets and forces stateful apps to rebuild caches/state stores.<br>
  <em>Common mistake:</em> Thinking rebalance only happens when a pod crashes, forgetting rolling deploys and slow <code>poll()</code> loops.</li>

  <li><strong>[Junior] Explain the difference between <code>session.timeout.ms</code> and <code>max.poll.interval.ms</code>. Why can a consumer get kicked out even when its network and heartbeats are 100% healthy?</strong><br>
  <em>Sample answer:</em> <code>session.timeout.ms</code> (default 45 s) governs the background <strong>heartbeat thread</strong> (sending beats every <code>heartbeat.interval.ms</code> = 3 s) to detect crashed processes or dead network links. <code>max.poll.interval.ms</code> (default 5 min) governs the <strong>main processing loop</strong> — the maximum allowed gap between two <code>poll()</code> calls. In the classic protocol with Java's client, if your handler takes 6 minutes to process a batch of 500 records, the background heartbeat thread keeps sending beats right up to the 5-minute mark, then detects that <code>max.poll.interval.ms</code> expired, stops heartbeating, and sends <code>LeaveGroup</code> (dynamic member; a static member stops heartbeating and is evicted once <code>session.timeout.ms</code> expires). The Coordinator rebalances the partition to another member and rejects the evicted consumer's late commit with <code>CommitFailedException</code>.<br>
  <em>Follow-up "why" question:</em> "When you hit <code>CommitFailedException</code> from slow processing, should you first double <code>max.poll.interval.ms</code> or reduce <code>max.poll.records</code>?" → Reduce <code>max.poll.records</code> first (plus add strict downstream I/O timeouts), because raising <code>max.poll.interval.ms</code> too high delays detecting genuinely deadlocked consumers.<br>
  <em>Common mistake:</em> Confusing the two timeouts or believing <code>heartbeat.interval.ms</code> only runs inside <code>poll()</code> (that was only true in ancient pre-KIP-62 Kafka!).</li>

  <li><strong>[1–2 years] How does <code>CooperativeStickyAssignor</code> eliminate Stop-the-World pauses compared to Eager rebalancing, and how do you upgrade a running production group safely?</strong><br>
  <em>Sample answer:</em> Eager assignors revoke 100% of partitions from every member before reassigning anything, dropping throughput to zero. <code>CooperativeStickyAssignor</code> (KIP-429) uses two lightweight rounds: in round 1, all members keep reading unchanged partitions and only revoke the minimal subset of partitions that must move; in round 2, those revoked partitions are handed to the new member. To upgrade a live Eager group without triggering <code>InconsistentGroupProtocolException</code>, you perform a <strong>2-roll deployment</strong>: Roll 1 configures both <code>[RangeAssignor, CooperativeStickyAssignor]</code>; once all instances are updated, Roll 2 removes <code>RangeAssignor</code>.<br>
  <em>Follow-up "why" question:</em> "What changes further in Kafka 4.0's new KIP-848 protocol (<code>group.protocol=consumer</code>)?" → KIP-848 moves assignment computation from the client Group Leader onto the broker's Group Coordinator and removes the global generation sync barrier, reconciling only affected members incrementally via heartbeat RPCs.<br>
  <em>Common mistake:</em> Deploying <code>CooperativeStickyAssignor</code> alone in one step onto a live Eager group and breaking the group during rolling rollout.</li>

  <li><strong>[3+ years] Your team runs a 12-pod Kafka consumer on Kubernetes. Every deployment triggers 24 rebalances and causes lag spikes. How would you design a clean fix, and what tradeoffs must you watch out for?</strong><br>
  <em>Sample answer:</em> Combine three complementary layers: (1) ensure <code>CooperativeStickyAssignor</code> (or <code>group.protocol=consumer</code> on Kafka 4.0+) so unchanged partitions never pause; (2) wire graceful <code>SIGTERM</code> shutdown calling <code>close()</code> + <code>onPartitionsRevoked()</code> commits (matching Kubernetes <code>terminationGracePeriodSeconds</code>) so pods hand over cleanly instead of waiting 45 s; and (3) if the workload uses a <code>StatefulSet</code> (or holds heavy local state), enable <strong>Static Group Membership</strong> (<code>group.instance.id</code> = unique pod name) with <code>session.timeout.ms</code> slightly above pod restart time so short rolling restarts cause <strong>0 rebalances</strong> (remembering that under <code>group.protocol=consumer</code>, client-side <code>partition.assignment.strategy</code>, <code>session.timeout.ms</code>, and <code>heartbeat.interval.ms</code> must be <em>removed</em> — otherwise Kafka 4.x throws <code>ConfigException</code> — and session timeout is instead managed broker-side via <code>group.consumer.session.timeout.ms</code>, with server assignor set via <code>group.remote.assignor</code>). Tradeoffs: static membership still pauses reading on the restarting pod's own partitions until it returns, never reuse a <code>group.instance.id</code> across two overlapping pods (causes <code>FencedInstanceIdException</code>), and do not set session timeout too high or a genuine pod crash will stall its partitions until the timeout expires.<br>
  <em>Follow-up "why" question:</em> "Why does a Node.js KafkaJS consumer get evicted on <code>sessionTimeout</code> during slow processing, and can you just turn on cooperative-sticky + static membership in KafkaJS?" → KafkaJS has <strong>no background heartbeat timer</strong>: heartbeats are only sent from the processing loop (between messages/batches) or when your code explicitly calls <code>heartbeat()</code>, so <em>both</em> a slow <code>await</code> I/O call exceeding <code>sessionTimeout</code> (default 30 s) and synchronous CPU blocking can expire the session! Moreover, KafkaJS does not support <code>max.poll.interval.ms</code>, cooperative-sticky (eager <code>roundRobin</code> only), static membership (<code>group.instance.id</code>), or KIP-848 — Node.js teams needing those switch to <code>@confluentinc/kafka-javascript</code> and check its docs.<br>
  <em>Common mistake:</em> Recommending Static Membership on a standard Kubernetes <code>Deployment</code> with a shared hardcoded <code>group.instance.id</code>, cranking <code>session.timeout.ms</code> up to 10 minutes without accounting for permanent-crash detection latency, or leaving <code>session.timeout.ms</code> in client config after turning on <code>group.protocol=consumer</code>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Compare Eager vs. Cooperative Sticky at 12 partitions (Demo 1):</strong> Run <code>node chay/kafka-3-4-rebalance/01-mo-phong-eager-vs-cooperative-rebalance.mjs</code> (default <code>PARTITIONS=8</code>), then re-run with <code>PARTITIONS=12 node chay/kafka-3-4-rebalance/01-mo-phong-eager-vs-cooperative-rebalance.mjs</code>. Observe that Eager drops to <code>0 bản ghi/tick</code> by revoking <code>12/12</code> partitions (<code>đổi chủ=6</code>), whereas Cooperative revokes only <code>3/12</code> partitions (<code>P3, P7, P11</code>), keeps <code>9/12</code> partitions reading at <code>90 bản ghi/tick</code>, and processes <code>+180</code> more records over the same 6 ticks!</li>
    <li><strong>Find the exact breaking point of <code>max.poll.records</code> (Demo 2):</strong> Run <code>node chay/kafka-3-4-rebalance/02-mo-phong-bi-da-max-poll-interval.mjs</code> (default <code>50</code>), then test just above the 375 ceiling with <code>FIXED_MAX_POLL_RECORDS=400 node chay/kafka-3-4-rebalance/02-mo-phong-bi-da-max-poll-interval.mjs</code> and well below it with <code>FIXED_MAX_POLL_RECORDS=100 node chay/kafka-3-4-rebalance/02-mo-phong-bi-da-max-poll-interval.mjs</code>. Verify that <code>400</code> explodes into a Rebalance Storm (<code>thời gian/lô=320000ms</code>, <code>committed=0/1000</code>, <code>bị đá/rebalance=3</code>, <code>CommitFailedException=3</code>, <code>xử lý trùng vô ích=1200</code>), whereas <code>100</code> finishes cleanly (<code>thời gian/lô=80000ms</code>, <code>committed=1000/1000</code>, <code>lag=0</code>, <code>bị đá/rebalance=0</code>)!</li>
    <li><strong>Break Static Membership by exceeding <code>session.timeout.ms</code> (Demo 3):</strong> Run <code>node chay/kafka-3-4-rebalance/03-mo-phong-static-membership-rolling-deploy.mjs</code> (default <code>RESTART_SEC=15</code>), then re-run with <code>RESTART_SEC=60 node chay/kafka-3-4-rebalance/03-mo-phong-static-membership-rolling-deploy.mjs</code>. Watch Static Membership jump from <code>số lần rebalance=0</code> back to <code>số lần rebalance=8 | lượt đổi chủ partition=16</code> as soon as pod restart time exceeds <code>45s</code>!</li>
    <li><strong>(Optional on your local Lesson 0.2 Docker Kafka 4.4.0 broker):</strong> Create a 4-partition topic <code>labflow.invoices</code>, start two console consumers in the same group <code>labflow.invoices.v1</code>, inspect <code>STATE</code> and <code>ASSIGNMENT-STRATEGY</code> with <code>kafka-consumer-groups.sh --describe --group labflow.invoices.v1 --state</code> and <code>--members --verbose</code>, then stop one consumer with <code>Ctrl+C</code> and watch how quickly the remaining consumer absorbs all 4 partitions.</li>
  </ol>
  <p><strong>Done when:</strong> All three simulation scripts run cleanly on your machine; Demo 1 with <code>PARTITIONS=12</code> prints <code>bị thu hồi lúc rebalance=3/12 | đổi chủ=3 | thông lượng thấp nhất=90 bản ghi/tick | tổng xử lý=660</code> for Cooperative and <code>+180 bản ghi</code> vs. Eager; Demo 2 with <code>FIXED_MAX_POLL_RECORDS=400</code> prints <code>committed=0/1000 | lag=1000 | bị đá/rebalance=3 | CommitFailedException=3 | xử lý trùng vô ích=1200</code> while <code>100</code> prints <code>committed=1000/1000 | lag=0 | bị đá/rebalance=0</code>; and Demo 3 with <code>RESTART_SEC=60</code> prints <code>TỔNG KẾT Static : số lần rebalance=8 | lượt đổi chủ partition=16</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Rebalance</span><span class="v">The process of redistributing partition ownership across members of a Consumer Group when membership or topic partitions change.</span></div>
  <div class="kv"><span class="k">Eager Rebalance (Stop-the-World)</span><span class="v">Legacy protocol where every member revokes 100% of its partitions and pauses all reading until reassignment completes.</span></div>
  <div class="kv"><span class="k"><code>CooperativeStickyAssignor</code> (KIP-429)</span><span class="v">Incremental rebalance protocol (Kafka 2.4+) that only revokes partitions changing owners while unchanged partitions keep reading uninterrupted.</span></div>
  <div class="kv"><span class="k"><code>group.protocol=consumer</code> (KIP-848)</span><span class="v">Next-gen rebalance protocol (GA in Kafka 4.0) moving assignment logic onto the broker's Group Coordinator and eliminating global sync barriers.</span></div>
  <div class="kv"><span class="k"><code>session.timeout.ms</code> &amp; <code>heartbeat.interval.ms</code></span><span class="v">Liveness Clock 1 (defaults <code>45000</code> ms / <code>3000</code> ms): background heartbeat thread detecting crashed processes or lost network links.</span></div>
  <div class="kv"><span class="k"><code>max.poll.interval.ms</code> &amp; <code>max.poll.records</code></span><span class="v">Liveness Clock 2 (defaults <code>300000</code> ms / <code>500</code>): max allowed time between <code>poll()</code> calls; exceeding it evicts the consumer and triggers <code>CommitFailedException</code>.</span></div>
  <div class="kv"><span class="k">Static Group Membership (<code>group.instance.id</code>)</span><span class="v">Fixed member identity (KIP-345, Kafka 2.3+) letting short restarts rejoin within <code>session.timeout.ms</code> with zero rebalances.</span></div>
  <div class="kv"><span class="k"><code>onPartitionsRevoked</code> vs. <code>onPartitionsLost</code></span><span class="v"><code>Revoked</code> = orderly handover (safe to <code>commitSync()</code>); <code>Lost</code> = abnormal eviction (do NOT commit, only clean local RAM state).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Eager rebalancing</strong> halts 100% of partitions in the group (Stop-the-World); switch to <strong><code>CooperativeStickyAssignor</code></strong> (KIP-429 — via a 2-roll upgrade on live groups) or opt into <strong><code>group.protocol=consumer</code></strong> (KIP-848, GA in Kafka 4.0) so unchanged partitions keep reading uninterrupted.</li>
  <li>Every Java Kafka consumer has <strong>two separate liveness clocks</strong>: <code>session.timeout.ms</code> / <code>heartbeat.interval.ms</code> (45 s / 3 s, detecting dead processes) and <code>max.poll.interval.ms</code> (5 min, checked by the client heartbeat thread in classic mode to catch stuck <code>poll()</code> loops). In Node.js (KafkaJS), there is <strong>no background heartbeat timer</strong> — heartbeats only go out from the processing loop or explicit <code>heartbeat()</code> calls, so both slow <code>await</code> I/O (&gt; <code>sessionTimeout</code>, default 30 s) and CPU blocking can expire your session (and KafkaJS lacks <code>max.poll.interval.ms</code>, cooperative-sticky, static membership, and KIP-848).</li>
  <li>Processing a batch of <code>max.poll.records</code> (default <code>500</code>) slower than <code>max.poll.interval.ms</code> kicks the consumer out, triggers <strong><code>CommitFailedException</code></strong>, and creates a self-feeding <strong>Rebalance Storm</strong> — fix it by shrinking <code>max.poll.records</code> and enforcing strict I/O timeouts, not by blindly inflating <code>max.poll.interval.ms</code>.</li>
  <li><strong>Static Group Membership</strong> (<code>group.instance.id</code>, KIP-345) eliminates rolling-deploy rebalance waves when restarts stay under <code>session.timeout.ms</code> — though the restarting pod's own partitions pause and accumulate lag until it returns; never duplicate an ID across concurrent pods (<code>FencedInstanceIdException</code>) and avoid setting <code>session.timeout.ms</code> so high that permanent crashes sit undetected for minutes.</li>
  <li>In <code>ConsumerRebalanceListener</code>, commit pending offsets inside <strong><code>onPartitionsRevoked()</code></strong> during orderly handovers, and only discard local state inside <strong><code>onPartitionsLost()</code></strong> on abnormal eviction — plus catch <code>SIGTERM</code> to call <code>close()</code> / <code>disconnect()</code> cleanly.</li>
  <li>Next step: put all of Chapter 3 together in <a href="/courses/kafka/learn?lessonSlug=kafka-3-5-lab">Lesson 3.5 — Chapter 3 Lab &amp; Project Milestone 3</a>, then head into <a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Chapter 4</a> to build idempotent consumers and handle retries/DLQs cleanly.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Consumer Configs &amp; Rebalance Protocol</span><span class="lc-sub">Authoritative reference for <code>max.poll.interval.ms</code>, <code>session.timeout.ms</code>, <code>group.instance.id</code>, <code>CooperativeStickyAssignor</code>, and KIP-848 <code>group.protocol=consumer</code> on Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering Blog — Intelligent, automatic restarts for unhealthy Kafka consumers (24/01/2023)</span><span class="lc-sub">Real production story showing why Kubernetes consumer liveness should track committed offset/lag progress rather than naive broker-connection checks that miss wedged consumers.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation — Consumer Configuration &amp; Events</span><span class="lc-sub">Node.js API reference for <code>sessionTimeout</code>, <code>heartbeatInterval</code>, <code>rebalanceTimeout</code>, calling <code>heartbeat()</code> in <code>eachBatch</code>, and rebalance lifecycle events.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka Client for JavaScript (<code>@confluentinc/kafka-javascript</code>)</span><span class="lc-sub">Official GitHub repository and README for Confluent's <code>librdkafka</code>-backed Node.js client (with a KafkaJS-compatible API) when you need features KafkaJS lacks such as cooperative-sticky or static membership.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference — Rebalance Listeners &amp; Container Properties</span><span class="lc-sub">Official guide to <code>ConsumerAwareRebalanceListener</code> and configuring consumer group properties in Spring Boot.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4 · Consumer và consumer group</span>
<h2>Rebalance giữ nhóm sống khi pod vào/ra — cho tới khi một lô chậm hay cấu hình sai biến nó thành cơn bão rebalance</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a>, bạn đã chia các partition của LabFlow cho một Consumer Group và biết cách commit offset an toàn. Giờ hãy hình dung một đêm cao điểm: một pod bất ngờ sập nguồn, Kubernetes chạy deploy bản mới, hoặc một lô xuất hoá đơn PDF chạy chậm làm worker đứng im suốt 6 phút. Lúc đó Kafka sẽ tự động phân bổ lại quyền sở hữu partition giữa các thành viên còn sống — quá trình gọi là <strong>rebalance (chia lại partition trong nhóm)</strong>. Khi cấu hình đúng, rebalance giúp hệ thống tự phục hồi không cần con người can thiệp; nhưng khi cấu hình sai, chỉ MỘT lô chậm cũng đủ kích hoạt <strong>Rebalance Storm (cơn bão rebalance)</strong> đóng băng toàn bộ thông lượng về 0 trong khi xử lý lặp lại cùng một lô hết lần này đến lần khác. Trong bài này bạn sẽ làm chủ 3 thế hệ giao thức rebalance của Kafka (Eager, Cooperative Sticky và KIP-848 của Kafka 4.0), hai đồng hồ sống (<code>session.timeout.ms</code> vs. <code>max.poll.interval.ms</code>), vì sao consumer trông vẫn "khoẻ" mà vẫn bị đá khỏi nhóm kèm lỗi <code>CommitFailedException</code>, Static Group Membership (<code>group.instance.id</code> — thành viên tĩnh), và cách viết consumer chịu được rebalance trên Java, Spring Kafka và Node.js (KafkaJS).</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Queues &amp; Background Jobs — Bài 2.3 (Job treo và worker sập)</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability &amp; Monitoring — Bài 8.2 (Lượt thăm dò liveness khởi động lại một dịch vụ khoẻ mạnh)</a>: cách hàng đợi việc phát hiện worker treo bằng hết hạn khoá theo từng job và cách đầu dò sống (liveness probe) cấu hình sai tự tay giết nhầm dịch vụ khoẻ. Bài này KHÔNG giảng lại các phần đó — chúng ta đi trọn vào <strong>giao thức rebalance của Apache Kafka</strong>, nơi mỗi partition chỉ thuộc về một chủ duy nhất và một consumer chậm hay chập chờn có thể làm rung chuyển cả nhóm.</p></div>

<h3>1. Rebalance là gì, khi nào nó xảy ra — và 3 thế hệ giao thức</h3>
<p>Quay lại hình ảnh cuốn sổ giao ca quen thuộc. Một Consumer Group giống như một tổ nhân viên chia nhau đọc 8 quyển sổ đánh số (<code>P0..P7</code>). Hễ có người mới vào ca, có người tan ca về sớm, có người ngất xỉu ngay tại bàn, hoặc quản lý đặt thêm quyển sổ mới lên kệ, cả tổ phải dừng lại để <strong>chia lại quyển</strong> sao cho không quyển nào bị bỏ không và không có hai người cùng đọc trùng một quyển. Việc chia lại quyển đó chính là <strong>rebalance</strong>.</p>
<p>Cụ thể, Kafka kích hoạt rebalance mỗi khi xảy ra một trong ba sự kiện sau:</p>
<ol>
  <li><strong>Có consumer mới vào hoặc rời đi êm ái:</strong> Bạn tăng số lượng từ 3 lên 4 pod, deploy ảnh Docker mới, hoặc một consumer gọi <code>close()</code> (gửi gói <code>LeaveGroup</code>).</li>
  <li><strong>Có consumer bị coi là đã chết hoặc bị treo:</strong> Group Coordinator (bộ điều phối nhóm) không nhận được tín hiệu nhịp tim (heartbeat) quá <code>session.timeout.ms</code>, HOẶC consumer không gọi lại <code>poll()</code> trong vòng <code>max.poll.interval.ms</code>.</li>
  <li><strong>Metadata của topic thay đổi:</strong> Ai đó tăng số partition của topic đang đọc, hoặc xuất hiện topic mới khớp với biểu thức regex mà consumer đang đăng ký.</li>
</ol>
<p><em>Lưu ý về việc Group Coordinator chuyển đổi chủ:</em> Nếu broker đang giữ leader partition <code>__consumer_offsets</code> của nhóm khởi động lại hoặc đổi sang broker khác, sự kiện đổi chủ đó tự nó <strong>bình thường không gây rebalance</strong> — coordinator mới nạp lại metadata của nhóm từ <code>__consumer_offsets</code>, còn các thành viên tự tìm lại coordinator mới và đọc tiếp (chỉ rebalance nếu quá trình chuyển chủ kéo dài quá lâu làm hết phiên).</p>

<p><strong>Chuyện gì diễn ra bên dưới một đợt rebalance kiểu classic:</strong> Khi rebalance bắt đầu, mọi thành viên gửi gói <code>JoinGroup</code> tới Group Coordinator để xin vào vòng mới. Coordinator chờ đủ các thành viên đang sống báo danh (điểm chờ chung này gọi là <strong>hàng rào đồng bộ toàn nhóm / global sync barrier</strong> — một thành viên chậm sẽ giữ chân cả nhóm) rồi chọn một thành viên làm <strong>Group Leader</strong>. Group Leader tính bảng chia partition mới và gửi lại qua gói <code>SyncGroup</code>, sau đó Coordinator phát bảng chia cho từng thành viên. Mỗi lần chia xong sẽ tăng bộ đếm gọi là <strong>thế hệ (generation)</strong> (vd thế hệ 1 → thế hệ 2): mọi lượt commit offset mang số thế hệ cũ đều bị broker từ chối bằng lỗi <code>CommitFailedException</code>, chặn consumer đã bị đá ghi đè lên tiến độ của chủ mới.</p>

<p>Vì rebalance tác động thẳng lên lưu lượng đang chạy thật, Apache Kafka đã tiến hoá qua <strong>ba thế hệ</strong> giao thức rebalance để thu nhỏ thời gian gián đoạn từ "đóng băng toàn bộ" xuống gần như bằng không:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Eager Rebalance ("Dừng cả thế giới" / Stop-the-World — giao thức classic cũ)</div><div class="lz-nsub">Dùng bởi <code>RangeAssignor</code>, <code>RoundRobinAssignor</code> và <code>StickyAssignor</code>. MỌI thành viên buộc phải trả lại <strong>100% partition</strong> trước, chờ cả nhóm cùng <code>JoinGroup</code> → <code>SyncGroup</code> rồi mới được đọc tiếp. Kể cả những consumer KHÔNG hề đổi partition cũng bị bắt ngừng đọc hoàn toàn!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Incremental Cooperative Rebalance (<code>CooperativeStickyAssignor</code> — hợp tác tăng dần, KIP-429 từ Kafka 2.4)</div><div class="lz-nsub">Vẫn trên giao thức classic nhưng tách làm <strong>2 vòng nhẹ</strong>. Vòng 1: ai giữ partition nào vẫn đọc bình thường; chỉ vài partition <em>bắt buộc đổi chủ</em> mới bị thu hồi ở cuối vòng 1. Vòng 2: chỉ các partition vừa thu hồi đó được giao sang chủ mới. Các partition không đổi chủ <strong>không bao giờ dừng đọc</strong>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Giao thức Rebalance thế hệ mới (<code>group.protocol=consumer</code> — KIP-848, lên GA ở Kafka 4.0)</div><div class="lz-nsub">Chính thức ổn định (GA) từ Apache Kafka 4.0.0 (18/03/2025). Chuyển hẳn bộ não tính phân chia partition <strong>từ client Group Leader lên Group Coordinator trên broker</strong> (phía máy chủ). Bỏ luôn hàng rào đồng bộ toàn nhóm (global sync barrier): broker chỉ trao đổi tăng dần với đúng các thành viên bị ảnh hưởng qua giao thức heartbeat mới. Mặc định trên 4.x vẫn giữ <code>classic</code> để tương thích ngược trừ khi bạn bật <code>group.protocol=consumer</code>.</div></div></div>
</div>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Eager (<code>RangeAssignor</code> / <code>RoundRobinAssignor</code>)</th>
      <th>Cooperative Sticky (<code>CooperativeStickyAssignor</code>, KIP-429)</th>
      <th>Giao thức thế hệ mới (<code>group.protocol=consumer</code>, KIP-848)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ai tính bảng phân chia?</strong></td>
      <td>Client (Group Leader được bầu)</td>
      <td>Client (Group Leader được bầu)</td>
      <td>Broker (Group Coordinator — phía server)</td>
    </tr>
    <tr>
      <td><strong>Số partition bị dừng lúc rebalance</strong></td>
      <td><strong>100%</strong> partition (Stop-the-World)</td>
      <td><strong>Chỉ</strong> những partition phải đổi chủ</td>
      <td><strong>Chỉ</strong> những partition phải đổi chủ</td>
    </tr>
    <tr>
      <td><strong>Hàng rào đồng bộ cả nhóm</strong></td>
      <td>Có — thành viên chậm nhất kéo tụt cả nhóm</td>
      <td>Có (2 vòng ngắn), nhưng partition giữ nguyên vẫn đọc liên tục</td>
      <td><strong>Xoá bỏ</strong> — broker cập nhật độc lập từng thành viên liên quan</td>
    </tr>
    <tr>
      <td><strong>Phiên bản &amp; mặc định (Kafka 4.x)</strong></td>
      <td>Danh sách classic mặc định đứng đầu là <code>RangeAssignor</code></td>
      <td>Có sẵn từ Kafka 2.4; chuẩn khuyên dùng trên <code>classic</code></td>
      <td>GA từ Kafka 4.0 (18/03/2025); bật bằng <code>group.protocol=consumer</code></td>
    </tr>
  </tbody>
</table>

<p>Hãy nhìn tận mắt sự chênh lệch thông lượng giữa Eager và Cooperative Sticky bằng <strong>Demo 1</strong> (mô phỏng Node.js thuần — không cần cài gói ngoài). Ta bắt đầu với 3 consumer (<code>c1, c2, c3</code>) đọc 8 partition của <code>labflow.bookings</code> (10 bản ghi/partition/tick), rồi thêm <code>c4</code> tại tick 3:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-4-rebalance/01-mo-phong-eager-vs-cooperative-rebalance.mjs</span>
<span class="tok-comment">// Chạy: node chay/kafka-3-4-rebalance/01-mo-phong-eager-vs-cooperative-rebalance.mjs</span>
<span class="tok-comment">// Thử đổi số partition: PARTITIONS=12 node chay/kafka-3-4-rebalance/01-mo-phong-eager-vs-cooperative-rebalance.mjs</span>

const PARTITIONS = Math.max(4, Number(process.env.PARTITIONS ?? 8));
const RECORDS_PER_PARTITION_PER_TICK = 10;
const REVOKE_TICKS = Math.max(1, Number(process.env.REVOKE_TICKS ?? 2));
const TOTAL_TICKS = 6;

function rangeAssign(members, numPartitions) {
  const sorted = [...members].sort();
  const map = new Map(sorted.map((m) =&gt; [m, []]));
  const base = Math.floor(numPartitions / sorted.length);
  const rem = numPartitions % sorted.length;
  let p = 0;
  for (let i = 0; i &lt; sorted.length; i++) {
    const count = base + (i &lt; rem ? 1 : 0);
    for (let k = 0; k &lt; count; k++) map.get(sorted[i]).push(p++);
  }
  return map;
}

<span class="tok-comment">// Tính phân chia mới theo tinh thần CooperativeSticky: chỉ lấy bớt phần dư từ thành viên giữ nhiều hơn trần</span>
function cooperativeStickyPlan(currentMap, newMember, numPartitions) {
  const members = [...currentMap.keys(), newMember].sort();
  const nextMap = new Map();
  for (const m of members) nextMap.set(m, [...(currentMap.get(m) ?? [])]);
  const targetMin = Math.floor(numPartitions / members.length);
  const targetMax = Math.ceil(numPartitions / members.length);

  const toRevoke = [];
  const need = targetMin;

  for (const threshold of [targetMax, targetMin]) {
    for (const m of members) {
      if (m === newMember) continue;
      const list = nextMap.get(m);
      while (list.length &gt; threshold &amp;&amp; toRevoke.length &lt; need) {
        const moved = list.pop();
        toRevoke.push({ from: m, partition: moved });
      }
    }
  }
  for (const item of toRevoke) nextMap.get(newMember).push(item.partition);
  for (const list of nextMap.values()) list.sort((a, b) =&gt; a - b);
  return { nextMap, toRevoke };
}

function ownerOf(map) {
  const owner = new Map();
  for (const [m, parts] of map.entries()) for (const p of parts) owner.set(p, m);
  return owner;
}

function countMoved(beforeMap, afterMap) {
  const a = ownerOf(beforeMap);
  const b = ownerOf(afterMap);
  let moved = 0;
  for (let p = 0; p &lt; PARTITIONS; p++) if (a.get(p) !== b.get(p)) moved++;
  return moved;
}

function fmt(map) {
  return [...map.entries()]
    .map(([m, ps]) =&gt; &#96;&#36;{m}:[&#36;{ps.map((p) =&gt; &#96;P&#36;{p}&#96;).join(',')}]&#96;)
    .join(' | ');
}

function simulateEager(initialMap) {
  const afterMap = rangeAssign([...initialMap.keys(), 'c4'], PARTITIONS);
  const moved = countMoved(initialMap, afterMap);
  let totalProcessed = 0;
  let minThroughputDuringRebalance = Infinity;
  const rows = [];

  for (let tick = 1; tick &lt;= TOTAL_TICKS; tick++) {
    let activePartitions = PARTITIONS;
    let state = 'Ổn định (3 consumer)';
    if (tick &gt;= 3 &amp;&amp; tick &lt; 3 + REVOKE_TICKS) {
      <span class="tok-comment">// Eager (Stop-the-World): THU HỒI 100% partition của cả nhóm trước khi gán lại</span>
      activePartitions = 0;
      state = 'EAGER REBALANCE — DỪNG CẢ NHÓM (thu hồi toàn bộ)';
    } else if (tick &gt;= 3 + REVOKE_TICKS) {
      state = 'Ổn định (4 consumer)';
    }
    const processed = activePartitions * RECORDS_PER_PARTITION_PER_TICK;
    totalProcessed += processed;
    if (tick &gt;= 3 &amp;&amp; tick &lt; 3 + REVOKE_TICKS) {
      minThroughputDuringRebalance = Math.min(minThroughputDuringRebalance, processed);
    }
    rows.push({ tick, activePartitions, processed, state });
  }
  return { afterMap, revokedAtOnce: PARTITIONS, moved, totalProcessed, minThroughputDuringRebalance, rows };
}

function simulateCooperative(initialMap) {
  const { nextMap, toRevoke } = cooperativeStickyPlan(initialMap, 'c4', PARTITIONS);
  const revokedCount = toRevoke.length;
  const moved = countMoved(initialMap, nextMap);
  let totalProcessed = 0;
  let minThroughputDuringRebalance = Infinity;
  const rows = [];

  for (let tick = 1; tick &lt;= TOTAL_TICKS; tick++) {
    let activePartitions = PARTITIONS;
    let state = 'Ổn định (3 consumer)';
    if (tick &gt;= 3 &amp;&amp; tick &lt; 3 + REVOKE_TICKS) {
      <span class="tok-comment">// Cooperative Sticky (KIP-429): CHỈ dừng các partition đổi chủ; phần còn lại vẫn đọc bình thường!</span>
      activePartitions = PARTITIONS - revokedCount;
      const list = toRevoke.map((x) =&gt; &#96;P&#36;{x.partition}(từ &#36;{x.from})&#96;).join(', ');
      state = &#96;COOPERATIVE vòng &#36;{tick - 2}/&#36;{REVOKE_TICKS} — chỉ chuyển &#36;{list}&#96;;
    } else if (tick &gt;= 3 + REVOKE_TICKS) {
      state = 'Ổn định (4 consumer)';
    }
    const processed = activePartitions * RECORDS_PER_PARTITION_PER_TICK;
    totalProcessed += processed;
    if (tick &gt;= 3 &amp;&amp; tick &lt; 3 + REVOKE_TICKS) {
      minThroughputDuringRebalance = Math.min(minThroughputDuringRebalance, processed);
    }
    rows.push({ tick, activePartitions, processed, state });
  }
  return { afterMap: nextMap, revokedAtOnce: revokedCount, moved, totalProcessed, minThroughputDuringRebalance, rows };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Topic labflow.bookings: PARTITIONS=&#36;{PARTITIONS} | &#36;{RECORDS_PER_PARTITION_PER_TICK} bản ghi/partition/tick | cửa sổ rebalance=&#36;{REVOKE_TICKS} tick&#96;);
const initial = rangeAssign(['c1', 'c2', 'c3'], PARTITIONS);
console.log(&#96;Phân chia ban đầu (3 consumer): &#36;{fmt(initial)}&#96;);
console.log('Sự kiện tại tick 3: thêm consumer mới c4 vào nhóm&#92;n');

const eager = simulateEager(initial);
console.log('=== 1. EAGER REBALANCE (RangeAssignor — Stop-the-World) ===');
for (const r of eager.rows) {
  console.log(&#96;  tick &#36;{r.tick}: partition đang đọc=&#36;{r.activePartitions}/&#36;{PARTITIONS} | xử lý=&#36;{String(r.processed).padStart(3)} bản ghi | &#36;{r.state}&#96;);
}
console.log(&#96;  Phân chia sau rebalance: &#36;{fmt(eager.afterMap)}&#96;);
console.log(&#96;  Tổng kết Eager      : bị thu hồi lúc rebalance=&#36;{eager.revokedAtOnce}/&#36;{PARTITIONS} | đổi chủ=&#36;{eager.moved} | thông lượng thấp nhất=&#36;{eager.minThroughputDuringRebalance} bản ghi/tick | tổng xử lý=&#36;{eager.totalProcessed}&#96;);

const coop = simulateCooperative(initial);
console.log('&#92;n=== 2. INCREMENTAL COOPERATIVE REBALANCE (CooperativeStickyAssignor — KIP-429) ===');
for (const r of coop.rows) {
  console.log(&#96;  tick &#36;{r.tick}: partition đang đọc=&#36;{r.activePartitions}/&#36;{PARTITIONS} | xử lý=&#36;{String(r.processed).padStart(3)} bản ghi | &#36;{r.state}&#96;);
}
console.log(&#96;  Phân chia sau rebalance: &#36;{fmt(coop.afterMap)}&#96;);
console.log(&#96;  Tổng kết Cooperative: bị thu hồi lúc rebalance=&#36;{coop.revokedAtOnce}/&#36;{PARTITIONS} | đổi chủ=&#36;{coop.moved} | thông lượng thấp nhất=&#36;{coop.minThroughputDuringRebalance} bản ghi/tick | tổng xử lý=&#36;{coop.totalProcessed}&#96;);
console.log(&#96;&#92;nSo sánh: Cooperative giữ lại &#36;{PARTITIONS - coop.revokedAtOnce}/&#36;{PARTITIONS} partition đọc liên tục, xử lý hơn Eager +&#36;{coop.totalProcessed - eager.totalProcessed} bản ghi trong cùng &#36;{TOTAL_TICKS} tick.&#96;);</code></pre>
<p>Output chạy thật (đo trên máy soạn macOS arm64, Node v26.8.1 — kết quả hoàn toàn tất định theo tick):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Topic labflow.bookings: PARTITIONS=8 | 10 bản ghi/partition/tick | cửa sổ rebalance=2 tick
Phân chia ban đầu (3 consumer): c1:[P0,P1,P2] | c2:[P3,P4,P5] | c3:[P6,P7]
Sự kiện tại tick 3: thêm consumer mới c4 vào nhóm

=== 1. EAGER REBALANCE (RangeAssignor — Stop-the-World) ===
  tick 1: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (3 consumer)
  tick 2: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (3 consumer)
  tick 3: partition đang đọc=0/8 | xử lý=  0 bản ghi | EAGER REBALANCE — DỪNG CẢ NHÓM (thu hồi toàn bộ)
  tick 4: partition đang đọc=0/8 | xử lý=  0 bản ghi | EAGER REBALANCE — DỪNG CẢ NHÓM (thu hồi toàn bộ)
  tick 5: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (4 consumer)
  tick 6: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (4 consumer)
  Phân chia sau rebalance: c1:[P0,P1] | c2:[P2,P3] | c3:[P4,P5] | c4:[P6,P7]
  Tổng kết Eager      : bị thu hồi lúc rebalance=8/8 | đổi chủ=5 | thông lượng thấp nhất=0 bản ghi/tick | tổng xử lý=320

=== 2. INCREMENTAL COOPERATIVE REBALANCE (CooperativeStickyAssignor — KIP-429) ===
  tick 1: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (3 consumer)
  tick 2: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (3 consumer)
  tick 3: partition đang đọc=6/8 | xử lý= 60 bản ghi | COOPERATIVE vòng 1/2 — chỉ chuyển P2(từ c1), P5(từ c2)
  tick 4: partition đang đọc=6/8 | xử lý= 60 bản ghi | COOPERATIVE vòng 2/2 — chỉ chuyển P2(từ c1), P5(từ c2)
  tick 5: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (4 consumer)
  tick 6: partition đang đọc=8/8 | xử lý= 80 bản ghi | Ổn định (4 consumer)
  Phân chia sau rebalance: c1:[P0,P1] | c2:[P3,P4] | c3:[P6,P7] | c4:[P2,P5]
  Tổng kết Cooperative: bị thu hồi lúc rebalance=2/8 | đổi chủ=2 | thông lượng thấp nhất=60 bản ghi/tick | tổng xử lý=440

So sánh: Cooperative giữ lại 6/8 partition đọc liên tục, xử lý hơn Eager +120 bản ghi trong cùng 6 tick.</div>

<p>Đặt hai bảng số cạnh nhau là thấy ngay: với Eager <code>RangeAssignor</code>, chỉ thêm một consumer mà <strong>8/8 partition bị dừng sạch</strong> (thông lượng cả nhóm tụt xuống <strong>0 bản ghi/tick</strong>) và <strong>5 partition phải đổi chủ</strong>. Còn với <code>CooperativeStickyAssignor</code>, chỉ đúng <strong>2 partition</strong> (<code>P2</code> từ <code>c1</code> và <code>P5</code> từ <code>c2</code>) tạm dừng ngắn để bàn giao; <strong>6/8 partition còn lại đọc xuyên suốt không gián đoạn</strong> (giữ 60 bản ghi/tick ngay lúc rebalance) và xử lý hơn Eager tới <strong>+120 bản ghi</strong> trong cùng 6 tick!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đổi thẳng một nhóm Eager đang chạy sang <code>CooperativeStickyAssignor</code> chỉ trong 1 lần rolling deploy sẽ nổ lỗi <code>InconsistentGroupProtocolException</code>.</strong> Hai giao thức eager và cooperative không nói chung một ngôn ngữ: hễ pod bản mới đầu tiên lên chỉ khai báo <code>CooperativeStickyAssignor</code> trong khi các pod cũ chỉ khai báo <code>RangeAssignor</code>, broker không tìm thấy bộ phân chia chung nên từ chối cho pod mới vào nhóm! Như đã nhắc ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>, luôn nâng cấp theo quy trình <strong>2 đợt deploy cuốn chiếu</strong>: Đợt 1 cấu hình <code>partition.assignment.strategy = RangeAssignor, CooperativeStickyAssignor</code> (cả nhóm có chung <code>RangeAssignor</code> nên chạy êm không gián đoạn); sau khi 100% pod đã lên Đợt 1, Đợt 2 gỡ bỏ <code>RangeAssignor</code> chỉ giữ lại <code>CooperativeStickyAssignor</code> (lúc này mọi pod đều hiểu cooperative nên nhóm tự chuyển mượt sang chế độ hợp tác). Trên Kafka 4.x, danh sách mặc định sẵn là <code>[RangeAssignor, CooperativeStickyAssignor]</code> nên bạn đã có sẵn bước 1 — nhưng với nhóm mới hãy cấu hình thẳng <code>CooperativeStickyAssignor</code> (hoặc bật <code>group.protocol=consumer</code> trên 4.0+).</p></div>

<h3>2. Hai đồng hồ sống của Consumer: <code>session.timeout.ms</code> vs. <code>max.poll.interval.ms</code></h3>
<p>Muốn hiểu vì sao một consumer trông vẫn hoàn toàn "khoẻ mạnh" mà đột nhiên bị Kafka đá văng khỏi nhóm, bạn phải nắm một thiết kế cực kỳ quan trọng của Kafka consumer hiện đại: <strong>sự sống của consumer được đo bằng HAI đồng hồ hoàn toàn tách biệt</strong>, kiểm tra hai việc khác hẳn nhau.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Đồng hồ 1 — Luồng nền Heartbeat (Java)</span><span class="lz-v">Kiểm tra: <em>"Tiến trình còn sống và còn thông mạng tới broker không?"</em> Gửi gói nhịp tim rất nhẹ mỗi <strong><code>heartbeat.interval.ms</code></strong> (mặc định <code>3000</code> ms = 3 giây). Nếu Group Coordinator không thấy nhịp tim quá <strong><code>session.timeout.ms</code></strong> (mặc định <code>45000</code> ms = 45 giây), nó kết luận consumer đã chết (crash, <code>SIGKILL</code>/OOM, đứt mạng hoặc dừng Full GC dài) và kích rebalance.</span></div>
  <div class="lz-layer"><span class="lz-k">Đồng hồ 2 — Vòng lặp chính <code>poll()</code> (Tiến độ xử lý)</span><span class="lz-v">Kiểm tra: <em>"Mã nghiệp vụ có đang thật sự xử lý và đi tiếp không?"</em> Mỗi khi bạn xử lý xong một lô tối đa <strong><code>max.poll.records</code></strong> (mặc định <code>500</code>) bản ghi và gọi lại <code>poll()</code>, đồng hồ này được đặt lại về 0. Ở giao thức classic với client Java, chính <strong>luồng heartbeat phía client</strong> canh đồng hồ này: nếu khoảng cách giữa hai lần <code>poll()</code> vượt quá <strong><code>max.poll.interval.ms</code></strong> (mặc định <code>300000</code> ms = 5 phút), client ngừng gửi heartbeat và — nếu là thành viên động — chủ động gửi <code>LeaveGroup</code> để broker rebalance ngay lập tức (thành viên tĩnh <em>không</em> gửi <code>LeaveGroup</code>, nên partition chỉ được chuyển sau khi hết thêm <code>session.timeout.ms</code>) — <strong>dù Đồng hồ 1 heartbeat vẫn báo sống 100% cho tới đúng sát hạn chót đó!</strong></span></div>
  <div class="lz-layer"><span class="lz-k">Group Coordinator (trên Broker)</span><span class="lz-v">Ở giao thức classic, broker canh <code>session.timeout.ms</code> khi nhóm đang <code>Stable</code> (và dùng <code>max.poll.interval.ms</code> làm hạn chờ vào nhóm trong lúc rebalance), xử lý gói <code>LeaveGroup</code> hoặc hết phiên, tăng số thế hệ (generation ID) của nhóm, từ chối mọi lượt commit muộn từ thành viên đã bị đá bằng lỗi <code>CommitFailedException</code> và điều phối việc bàn giao partition.</span></div>
</div>

<p><strong>Khác biệt cốt lõi giữa Java và Node.js (KafkaJS) mà dân Node hay vấp:</strong></p>
<ul>
  <li>Ở <strong>Java (<code>KafkaConsumer</code>)</strong>, Đồng hồ 1 chạy trên một luồng nền (OS thread) tách riêng khỏi luồng chính chạy nghiệp vụ. Vì vậy một lời gọi HTTP hay truy vấn CSDL chậm sẽ chạm Đồng hồ 2 (<code>max.poll.interval.ms</code>) mà không làm tắt Đồng hồ 1 trước hạn đó — <em>trừ phi</em> một đợt JVM Stop-the-World Full GC đóng băng <strong>mọi</strong> luồng lâu hơn <code>session.timeout.ms</code> (xem <a href="/courses/spring-boot/learn?lessonSlug=sb-2-6-jvm-gc">Spring Boot — Bài 2.6: Bộ nhớ JVM và thu gom rác</a>).</li>
  <li>Ở <strong>Node.js (KafkaJS)</strong>, <strong>KHÔNG có timer heartbeat chạy nền</strong>! KafkaJS chỉ gửi nhịp tim từ ngay bên trong vòng xử lý (giữa các message ở <code>eachMessage</code>, giữa các lô ở <code>eachBatch</code>, hoặc khi mã của bạn chủ động gọi <code>await heartbeat()</code>). Vì vậy, <strong>cả hai tình huống</strong> — một lời gọi I/O bất đồng bộ chậm (như <code>await db.query(...)</code> hay gọi HTTP kéo dài hơn <code>sessionTimeout</code>) <strong>lẫn</strong> đoạn mã nặng CPU chặn event loop (parse JSON hàng chục MB, regex backtracking, mã hoá nặng) — đều làm nhịp tim không được gửi và khiến consumer bị đá vì hết phiên (<code>sessionTimeout</code>)! Với mọi lời gọi lâu, bạn phải đặt timeout I/O ngắn hơn hẳn <code>sessionTimeout</code> (hoặc gọi <code>heartbeat()</code> định kỳ trong lúc chờ), gọi <code>await heartbeat()</code> giữa các bản ghi/nhóm nhỏ trong <code>eachBatch</code>, và đẩy việc nặng CPU sang worker threads (<a href="/courses/nodejs/learn?lessonSlug=nodejs-2-5-worker-threads">Node.js — Bài 2.5</a>).</li>
</ul>

<div class="callout warn"><p><strong>Lưu ý cho người dùng Node.js — KafkaJS KHÔNG có đầy đủ cấu hình như client Java!</strong> Trước khi áp bảng tham số Kafka 4.x bên dưới sang dự án Node.js, hãy nắm rõ sự khác biệt của <strong>KafkaJS</strong> (thuần JavaScript):</p>
<ul>
  <li><strong>Không có <code>max.poll.interval.ms</code> và không có <code>max.poll.records</code>:</strong> KafkaJS dùng <code>sessionTimeout</code> (mặc định <strong><code>30000</code> ms</strong> = 30 giây, không phải 45 giây), <code>heartbeatInterval</code> (mặc định <code>3000</code> ms) và <code>rebalanceTimeout</code> (mặc định <code>60000</code> ms), đồng thời giới hạn lô kéo về theo số byte (<code>maxBytes</code>/<code>maxBytesPerPartition</code>) thay vì số bản ghi.</li>
  <li><strong>Không có <code>CooperativeStickyAssignor</code>:</strong> KafkaJS chỉ hỗ trợ <strong>eager rebalance</strong> (bộ chia mặc định là <code>roundRobin</code>).</li>
  <li><strong>Không có Static Group Membership (<code>group.instance.id</code>) và không có KIP-848 (<code>group.protocol=consumer</code>).</strong></li>
  <li><strong>Cần các tính năng đó trên Node.js thì dùng gì?</strong> Hãy chọn <strong><code>@confluentinc/kafka-javascript</code></strong> (client của Confluent bọc <code>librdkafka</code>, có API tương thích KafkaJS) và kiểm trực tiếp tài liệu chính thức của nó cho đúng tên tham số hỗ trợ — đồng thời kiểm hoạt động bảo trì của KafkaJS trên GitHub/npm trước khi chọn cho dự án mới.</li>
</ul></div>

<table>
  <thead>
    <tr>
      <th>Tham số Kafka 4.x (client Java)</th>
      <th>Mặc định (Kafka 4.x)</th>
      <th>Điều khiển việc gì</th>
      <th>Nguyên tắc tinh chỉnh thực chiến</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>heartbeat.interval.ms</code></td>
      <td><code>3000</code> (3 giây)</td>
      <td>Chu kỳ luồng nền gửi nhịp tim tới Group Coordinator (chỉ <code>classic</code>)</td>
      <td>Giữ <code>&lt;= session.timeout.ms / 3</code>; <strong>phải xoá</strong> nếu bật <code>group.protocol=consumer</code></td>
    </tr>
    <tr>
      <td><code>session.timeout.ms</code></td>
      <td><code>45000</code> (45 giây)</td>
      <td>Thời gian im lặng tối đa trước khi Coordinator coi consumer đã chết (chỉ <code>classic</code>)</td>
      <td>Thấp = phát hiện chết nhanh; cao = chịu được mạng chập chờn / cửa sổ restart tĩnh; <strong>phải xoá</strong> dưới <code>group.protocol=consumer</code></td>
    </tr>
    <tr>
      <td><code>max.poll.interval.ms</code></td>
      <td><code>300000</code> (5 phút)</td>
      <td>Khoảng cách tối đa cho phép giữa hai lần gọi <code>poll()</code> liên tiếp</td>
      <td>Phải lớn hơn thoải mái so với <code>max.poll.records × thời_gian_bản_ghi_chậm_nhất</code></td>
    </tr>
    <tr>
      <td><code>max.poll.records</code></td>
      <td><code>500</code></td>
      <td>Số bản ghi tối đa trả về trong một lần <code>poll()</code></td>
      <td><strong>Đòn bẩy chỉnh đầu tiên</strong> khi xử lý chậm (vd hạ từ <code>500</code> xuống <code>20–50</code>)</td>
    </tr>
    <tr>
      <td><code>group.instance.id</code></td>
      <td><code>null</code> (động)</td>
      <td>Mã định danh cố định bật Static Group Membership (KIP-345, Kafka 2.3+)</td>
      <td>Duy nhất cho mỗi thực thể chạy (vd tên pod StatefulSet); cấm đặt trùng trên 2 pod</td>
    </tr>
    <tr>
      <td><code>partition.assignment.strategy</code></td>
      <td><code>[RangeAssignor, CooperativeStickyAssignor]</code></td>
      <td>Thứ tự ưu tiên bộ phân chia (chỉ giao thức <code>classic</code>)</td>
      <td>Chỉ định rõ <code>CooperativeStickyAssignor</code> (nâng cấp 2 đợt nếu từ Eager); <strong>phải xoá</strong> dưới <code>group.protocol=consumer</code></td>
    </tr>
    <tr>
      <td><code>group.protocol</code></td>
      <td><code>classic</code></td>
      <td>Giao thức nhóm (<code>classic</code> vs. KIP-848 <code>consumer</code>)</td>
      <td>Bật <code>consumer</code> trên Kafka 4.0+ — <strong>PHẢI XOÁ</strong> cả 3 dòng <code>partition.assignment.strategy</code>, <code>session.timeout.ms</code> và <code>heartbeat.interval.ms</code> (nếu còn để, client Kafka 4.x ném <code>ConfigException</code> ngay lúc khởi động!). Khi đó session/heartbeat do broker quản (<code>group.consumer.session.timeout.ms</code>, <code>group.consumer.heartbeat.interval.ms</code>) và assignor phía server chọn bằng <code>group.remote.assignor</code>.</td>
    </tr>
  </tbody>
</table>

<h3>3. Khi consumer bị đá khỏi nhóm: <code>CommitFailedException</code> và Cơn bão Rebalance (Rebalance Storm)</h3>
<p>Bây giờ hãy xem sự cố production khét tiếng bậc nhất của Kafka tự xảy ra như thế nào — chỉ vì để nguyên cấu hình mặc định! Giả sử dịch vụ xuất hoá đơn của LabFlow đọc topic <code>labflow.invoices</code> (1 partition, 1.000 hoá đơn). Mỗi hoá đơn cần sinh tệp PDF rồi gửi email sinh viên, tốn <code>800 ms</code>/bản ghi. Hãy tính nhẩm nhanh (nêu rõ giả định: <code>800 ms/bản ghi</code>, mặc định Kafka 4.x <code>max.poll.records = 500</code> và <code>max.poll.interval.ms = 300.000 ms</code>):</p>
<ul>
  <li>Một lần <code>poll()</code> mặc định kéo về <strong>500 bản ghi</strong>.</li>
  <li>Thời gian xử lý cả lô = <code>500 × 800 ms = 400.000 ms</code> (<strong>6 phút 40 giây</strong>) — vượt quá trần <code>max.poll.interval.ms = 300.000 ms</code> (5 phút)!</li>
  <li>Ngưỡng gãy cứng là <code>floor(300.000 / 800) = 375 bản ghi/lô</code>. Hễ kéo quá 375 bản ghi là chắc chắn 100% bị đá!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 (t = 0 s)</span><span class="lz-t">c1 kéo 500 bản ghi</span><span class="lz-d"><code>c1</code> kéo offset <code>0..499</code> rồi cặm cụi xuất PDF tốn 800 ms mỗi bản ghi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 (t = 300 s)</span><span class="lz-t">Đồng hồ 2 nổ!</span><span class="lz-d">Dù Đồng hồ 1 đã gửi đủ 100 nhịp heartbeat xanh rì tới tận giây 300, chính luồng heartbeat phía client của <code>c1</code> phát hiện đã quá <code>max.poll.interval.ms</code> (300 s), lập tức ngừng heartbeat và gửi <code>LeaveGroup</code> (thành viên động) → Coordinator rebalance ngay và giao <code>P0</code> sang <code>c2</code>! (Nếu <code>c1</code> là thành viên tĩnh, nó không gửi <code>LeaveGroup</code> nên <code>P0</code> chỉ được chuyển sau khi hết thêm <code>session.timeout.ms</code>.)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 (t = 300 s)</span><span class="lz-t">c2 đọc lại từ offset 0</span><span class="lz-d">Vì <code>c1</code> chưa kịp commit, <code>c2</code> đọc lại y nguyên <code>0..499</code> trong lúc <code>c1</code> vẫn đang chạy dở <code>375..499</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 (t = 400 s)</span><span class="lz-t">CommitFailedException</span><span class="lz-d"><code>c1</code> làm xong 500 bản ghi, gọi <code>commitSync(500)</code> → bị từ chối thẳng tay! Toàn bộ 500 bản ghi đổ sông đổ bể (và lỡ gửi email trùng!).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 (Vòng lặp!)</span><span class="lz-t">Bão Rebalance</span><span class="lz-d">Tới <code>t = 600 s</code>, đến lượt <code>c2</code> cũng vượt 300 s, bị đá và trả <code>P0</code> về lại <code>c1</code> → <strong>vòng lặp vô tận</strong>: <code>committed = 0</code> trong khi CPU/DB vẫn bị cày nát 100%!</span></div>
</div>

<p>Chạy <strong>Demo 2</strong> để tận mắt thấy Cơn bão Rebalance bùng lên bằng số đếm thật — và tắt ngấm ngay lập tức khi hạ <code>max.poll.records</code> từ <code>500</code> xuống <code>50</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-4-rebalance/02-mo-phong-bi-da-max-poll-interval.mjs</span>
<span class="tok-comment">// Chạy: node chay/kafka-3-4-rebalance/02-mo-phong-bi-da-max-poll-interval.mjs</span>
<span class="tok-comment">// Thử chỉnh cỡ lô ở Chế độ B: FIXED_MAX_POLL_RECORDS=400 node chay/kafka-3-4-rebalance/02-mo-phong-bi-da-max-poll-interval.mjs</span>

const TOTAL_RECORDS = 1000;
const PROC_MS_PER_RECORD = 800; <span class="tok-comment">// Ví dụ gọi dịch vụ tạo hoá đơn PDF + gửi mail mất 800ms/bản ghi</span>
const MAX_POLL_INTERVAL_MS = 300000; <span class="tok-comment">// Mặc định Kafka 4.x: 300.000 ms (5 phút)</span>
const HEARTBEAT_INTERVAL_MS = 3000;  <span class="tok-comment">// Mặc định Kafka 4.x: 3.000 ms (chạy trên luồng nền riêng ở Java)</span>
const FIXED_MAX_POLL_RECORDS = Math.max(10, Number(process.env.FIXED_MAX_POLL_RECORDS ?? 50));

function runMode(label, maxPollRecords, maxAttempts) {
  let committedOffset = 0;
  let nowMs = 0;
  let ownerIdx = 0;
  const members = ['c1', 'c2'];
  let rebalances = 0;
  let commitFailedCount = 0;
  let totalProcessedOps = 0;
  let wastedDuplicateOps = 0;
  let heartbeatsSent = 0;
  const events = [];

  for (let attempt = 1; attempt &lt;= maxAttempts &amp;&amp; committedOffset &lt; TOTAL_RECORDS; attempt++) {
    const owner = members[ownerIdx];
    const batchSize = Math.min(maxPollRecords, TOTAL_RECORDS - committedOffset);
    const startOffset = committedOffset;
    const endOffset = startOffset + batchSize - 1;
    const batchDurationMs = batchSize * PROC_MS_PER_RECORD;

    <span class="tok-comment">// Trong Java KafkaConsumer, luồng nền vẫn gửi heartbeat đều mỗi 3.000ms trong lúc luồng chính bận xử lý</span>
    const hbCount = Math.floor(Math.min(batchDurationMs, MAX_POLL_INTERVAL_MS) / HEARTBEAT_INTERVAL_MS);
    heartbeatsSent += hbCount;

    if (batchDurationMs &gt; MAX_POLL_INTERVAL_MS) {
      <span class="tok-comment">// Quá max.poll.interval.ms! Trong classic protocol (Java), luồng heartbeat phía CLIENT phát hiện,</span>
      <span class="tok-comment">// ngừng heartbeat và gửi LeaveGroup (member động) -&gt; Coordinator rebalance ngay (member tĩnh chờ hết session.timeout.ms)</span>
      const kickedAt = nowMs + MAX_POLL_INTERVAL_MS;
      const finishedAt = nowMs + batchDurationMs;
      rebalances++;
      commitFailedCount++;
      totalProcessedOps += batchSize;
      wastedDuplicateOps += batchSize;
      const nextOwner = members[(ownerIdx + 1) % members.length];

      events.push(
        &#96;  [Lượt &#36;{attempt}] &#36;{owner} poll(&#36;{startOffset}..&#36;{endOffset}) cần &#36;{batchDurationMs}ms &gt; &#36;{MAX_POLL_INTERVAL_MS}ms&#96; +
        &#96; | heartbeat nền vẫn OK (&#36;{hbCount} nhịp)&#96; +
        &#96; -&gt; t=&#36;{kickedAt}ms BỊ ĐÁ (Rebalance #&#36;{rebalances}, giao P0 -&gt; &#36;{nextOwner})&#96; +
        &#96; -&gt; t=&#36;{finishedAt}ms &#36;{owner} gọi commitSync(&#36;{endOffset + 1}) nổ CommitFailedException! (committed vẫn=&#36;{committedOffset})&#96;
      );
      nowMs = kickedAt;
      ownerIdx = (ownerIdx + 1) % members.length;
      if (rebalances &gt;= 3) break; <span class="tok-comment">// Dừng sớm sau 3 vòng bão rebalance để nhìn rõ vòng lặp vô tận</span>
    } else {
      nowMs += batchDurationMs;
      totalProcessedOps += batchSize;
      committedOffset = endOffset + 1;
      if (attempt &lt;= 2 || committedOffset === TOTAL_RECORDS) {
        events.push(
          &#96;  [Lượt &#36;{attempt}] &#36;{owner} poll(&#36;{startOffset}..&#36;{endOffset}) tốn &#36;{batchDurationMs}ms &lt;= &#36;{MAX_POLL_INTERVAL_MS}ms&#96; +
          &#96; -&gt; commitSync(&#36;{committedOffset}) THÀNH CÔNG | lag=&#36;{TOTAL_RECORDS - committedOffset}&#96;
        );
      } else if (attempt === 3) {
        events.push('  ... (các lô giữa chạy êm tương tự) ...');
      }
    }
  }

  const lag = TOTAL_RECORDS - committedOffset;
  return {
    label,
    maxPollRecords,
    batchTimeMs: maxPollRecords * PROC_MS_PER_RECORD,
    committedOffset,
    lag,
    rebalances,
    commitFailedCount,
    totalProcessedOps,
    wastedDuplicateOps,
    heartbeatsSent,
    events,
  };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Topic labflow.invoices-P0: &#36;{TOTAL_RECORDS} bản ghi | tốc độ xử lý=&#36;{PROC_MS_PER_RECORD}ms/bản ghi | max.poll.interval.ms=&#36;{MAX_POLL_INTERVAL_MS}ms | heartbeat.interval.ms=&#36;{HEARTBEAT_INTERVAL_MS}ms&#96;);
console.log(&#96;Ngưỡng an toàn tối đa: floor(&#36;{MAX_POLL_INTERVAL_MS} / &#36;{PROC_MS_PER_RECORD}) = &#36;{Math.floor(MAX_POLL_INTERVAL_MS / PROC_MS_PER_RECORD)} bản ghi/lô&#92;n&#96;);

const modeA = runMode('Chế độ A — Mặc định max.poll.records=500 (BÃO REBALANCE)', 500, 3);
console.log(&#96;=== &#36;{modeA.label} ===&#96;);
for (const e of modeA.events) console.log(e);
console.log(
  &#96;  TỔNG KẾT A: thời gian/lô=&#36;{modeA.batchTimeMs}ms | committed=&#36;{modeA.committedOffset}/&#36;{TOTAL_RECORDS} | lag=&#36;{modeA.lag}&#96; +
  &#96; | bị đá/rebalance=&#36;{modeA.rebalances} | CommitFailedException=&#36;{modeA.commitFailedCount} | xử lý trùng vô ích=&#36;{modeA.wastedDuplicateOps}&#92;n&#96;
);

const modeB = runMode(&#96;Chế độ B — Chỉnh max.poll.records=&#36;{FIXED_MAX_POLL_RECORDS}&#96;, FIXED_MAX_POLL_RECORDS, 100);
console.log(&#96;=== &#36;{modeB.label} ===&#96;);
for (const e of modeB.events) console.log(e);
console.log(
  &#96;  TỔNG KẾT B: thời gian/lô=&#36;{modeB.batchTimeMs}ms | committed=&#36;{modeB.committedOffset}/&#36;{TOTAL_RECORDS} | lag=&#36;{modeB.lag}&#96; +
  &#96; | bị đá/rebalance=&#36;{modeB.rebalances} | CommitFailedException=&#36;{modeB.commitFailedCount} | xử lý trùng vô ích=&#36;{modeB.wastedDuplicateOps}&#96;
);</code></pre>
<p>Output chạy thật (đo trên máy soạn macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Topic labflow.invoices-P0: 1000 bản ghi | tốc độ xử lý=800ms/bản ghi | max.poll.interval.ms=300000ms | heartbeat.interval.ms=3000ms
Ngưỡng an toàn tối đa: floor(300000 / 800) = 375 bản ghi/lô

=== Chế độ A — Mặc định max.poll.records=500 (BÃO REBALANCE) ===
  [Lượt 1] c1 poll(0..499) cần 400000ms &gt; 300000ms | heartbeat nền vẫn OK (100 nhịp) -&gt; t=300000ms BỊ ĐÁ (Rebalance #1, giao P0 -&gt; c2) -&gt; t=400000ms c1 gọi commitSync(500) nổ CommitFailedException! (committed vẫn=0)
  [Lượt 2] c2 poll(0..499) cần 400000ms &gt; 300000ms | heartbeat nền vẫn OK (100 nhịp) -&gt; t=600000ms BỊ ĐÁ (Rebalance #2, giao P0 -&gt; c1) -&gt; t=700000ms c2 gọi commitSync(500) nổ CommitFailedException! (committed vẫn=0)
  [Lượt 3] c1 poll(0..499) cần 400000ms &gt; 300000ms | heartbeat nền vẫn OK (100 nhịp) -&gt; t=900000ms BỊ ĐÁ (Rebalance #3, giao P0 -&gt; c2) -&gt; t=1000000ms c1 gọi commitSync(500) nổ CommitFailedException! (committed vẫn=0)
  TỔNG KẾT A: thời gian/lô=400000ms | committed=0/1000 | lag=1000 | bị đá/rebalance=3 | CommitFailedException=3 | xử lý trùng vô ích=1500

=== Chế độ B — Chỉnh max.poll.records=50 ===
  [Lượt 1] c1 poll(0..49) tốn 40000ms &lt;= 300000ms -&gt; commitSync(50) THÀNH CÔNG | lag=950
  [Lượt 2] c1 poll(50..99) tốn 40000ms &lt;= 300000ms -&gt; commitSync(100) THÀNH CÔNG | lag=900
  ... (các lô giữa chạy êm tương tự) ...
  [Lượt 20] c1 poll(950..999) tốn 40000ms &lt;= 300000ms -&gt; commitSync(1000) THÀNH CÔNG | lag=0
  TỔNG KẾT B: thời gian/lô=40000ms | committed=1000/1000 | lag=0 | bị đá/rebalance=0 | CommitFailedException=0 | xử lý trùng vô ích=0</div>

<p>Nhìn sự tương phản đến giật mình: Chế độ A đốt sạch <strong>1.500 lượt xử lý trùng vô ích</strong>, ăn <strong>3 lần rebalance và 3 lỗi <code>CommitFailedException</code></strong>, vậy mà kết quả vẫn là <strong><code>committed = 0/1000</code> (<code>lag = 1000</code>)</strong> — bất chấp luồng heartbeat nền báo đủ 100/100 nhịp khoẻ mỗi lượt! Chỉ cần hạ <code>max.poll.records</code> xuống <code>50</code>, thời gian mỗi lô tụt còn <code>40.000 ms</code> (biên an toàn gấp 7,5 lần dưới ngưỡng <code>300.000 ms</code>), chạy sạch 1.000 bản ghi với <strong>0 lần bị đá, 0 trùng lặp và <code>lag = 0</code></strong>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tăng mù quáng <code>max.poll.interval.ms</code> lên 30 phút (hoặc ném bản ghi sang pool bất đồng bộ vô tội vạ) để "tắt" lỗi <code>CommitFailedException</code>.</strong> Thứ nhất, kéo <code>max.poll.interval.ms</code> lên 1.800.000 ms (30 phút) chỉ che giấu triệu chứng rồi đẻ ra thảm hoạ lớn hơn: khi consumer thật sự bị kẹt chết (deadlock), Kafka sẽ để nguyên partition của nó <strong>tê liệt suốt 30 phút</strong> mới chịu đá ra cứu! Luôn ưu tiên giảm <code>max.poll.records</code> trước, đặt timeout cứng cho mọi lời gọi HTTP/DB bên trong consumer, và chỉ tăng nhẹ <code>max.poll.interval.ms</code> khi bản thân <em>một bản ghi đơn lẻ</em> thực sự tốn vài phút. Thứ hai, tuyệt đối không "chữa" xử lý chậm bằng cách quăng bản ghi vào <code>Promise.all()</code> hay hàng đợi RAM vô hạn không kiểm soát áp lực ngược — như bạn đã chứng minh ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a>, cách đó vừa phá thứ tự vừa làm mất dữ liệu trong RAM khi sập máy.</p></div>

<p><strong>Cách triển khai mẫu <code>pause()</code>/<code>resume()</code> khi một bản ghi đơn lẻ thật sự chạy nhiều phút:</strong> Người mới rất hay thắc mắc: <em>"Đang kẹt xử lý bản ghi mất 6 phút thì làm sao vẫn tiếp tục gọi <code>poll()</code> được?"</em> Câu trả lời là <strong>không thể làm trên một luồng duy nhất</strong>! Bạn phải tách việc làm 2 luồng (với cấu hình <code>max.poll.records=1</code> và <code>enable.auto.commit=false</code>): đưa công việc nặng sang một <strong>luồng worker</strong> riêng, còn <strong>luồng consumer</strong> gọi <code>consumer.pause(consumer.assignment())</code> để tạm dừng <strong>tất cả</strong> partition đang giữ — <em>không chỉ riêng <code>activeTp</code></em> — rồi vẫn lặp gọi <code>poll()</code> đều đặn (vì mọi partition đang giữ đều tạm dừng nên <code>poll()</code> trả về 0 bản ghi nhưng vẫn đặt lại đồng hồ <code>max.poll.interval.ms</code> và xử lý sự kiện rebalance). Vì sao phải tạm dừng tất cả partition (và trong <code>onPartitionsAssigned()</code> cũng phải gọi <code>consumer.pause(partitions)</code> ngay khi đang có job chạy)? Bởi nếu chỉ tạm dừng <code>activeTp</code>, <code>poll()</code> vẫn sẽ kéo bản ghi từ các partition khác trong lúc worker bận; nhánh rảnh bị bỏ qua khiến các bản ghi đó bị bỏ rơi trong khi vị trí đọc đã tiến tới, gây mất dữ liệu âm thầm ở lần commit sau. Khi worker chạy xong, chính <strong>luồng consumer</strong> (tuyệt đối không gọi từ luồng worker vì <code>KafkaConsumer</code> không an toàn đa luồng) mới commit <code>offset + 1</code> và gọi <code>consumer.resume(consumer.paused())</code>. Nếu giữa chừng <code>activeTp</code> bị thu hồi hoặc mất (<code>onPartitionsRevoked()</code> / <code>onPartitionsLost()</code>), hãy huỷ tác vụ worker, <em>không</em> commit offset đó, và cũng gọi <code>consumer.resume(consumer.paused())</code> để các partition còn lại tiếp tục đọc:</p>
<pre><code class="language-java"><span class="tok-comment">// Mã giả: mẫu pause()/resume() kết hợp luồng worker (1 job chạy cùng lúc mỗi consumer; cần max.poll.records=1 &amp; enable.auto.commit=false — không chạy trong bài)</span>
<span class="tok-comment">// Biến thành viên của lớp consumer (chỉ cập nhật trên luồng consumer):</span>
private Future&lt;?&gt; activeJob = null;
private TopicPartition activeTp = null;
private long activeNextOffset = -1;

ConsumerRebalanceListener rebalanceListener = new ConsumerRebalanceListener() {
  @Override public void onPartitionsRevoked(Collection&lt;TopicPartition&gt; partitions) {
    if (activeTp != null &amp;&amp; partitions.contains(activeTp)) {
      activeJob.cancel(true);
      activeJob = null; activeTp = null;
      consumer.resume(consumer.paused()); <span class="tok-comment">// Mở lại các partition còn giữ sau khi huỷ job</span>
    }
  }
  @Override public void onPartitionsLost(Collection&lt;TopicPartition&gt; partitions) {
    onPartitionsRevoked(partitions); <span class="tok-comment">// Dọn dẹp tương tự: huỷ job, KHÔNG commit, mở lại các partition đang tạm dừng còn giữ</span>
  }
  @Override public void onPartitionsAssigned(Collection&lt;TopicPartition&gt; partitions) {
    if (activeJob != null) {
      consumer.pause(partitions); <span class="tok-comment">// Tạm dừng ngay các partition mới được giao trong lúc worker vẫn đang bận</span>
    }
  }
};

consumer.subscribe(List.of("labflow.heavy-jobs"), rebalanceListener);

while (running) {
  ConsumerRecords&lt;String, String&gt; records = consumer.poll(Duration.ofMillis(200)); <span class="tok-comment">// Giữ sống max.poll.interval.ms!</span>
  if (activeJob == null &amp;&amp; !records.isEmpty()) {
    ConsumerRecord&lt;String, String&gt; rec = records.iterator().next(); <span class="tok-comment">// max.poll.records=1 đảm bảo tối đa 1 bản ghi</span>
    activeTp = new TopicPartition(rec.topic(), rec.partition());
    activeNextOffset = rec.offset() + 1;
    consumer.pause(consumer.assignment()); <span class="tok-comment">// Tạm dừng TẤT CẢ partition đang giữ để poll() không kéo/bỏ rơi bản ghi từ partition khác</span>
    activeJob = workerPool.submit(() -&gt; runMultiMinuteJob(rec.value()));
  }
  if (activeJob != null &amp;&amp; activeJob.isDone()) {
    if (!activeJob.isCancelled()) {
      activeJob.get(); <span class="tok-comment">// Bắt/xử lý lỗi từ worker trước khi commit</span>
      consumer.commitSync(Map.of(activeTp, new OffsetAndMetadata(activeNextOffset))); <span class="tok-comment">// Commit trên luồng consumer!</span>
    }
    activeJob = null; activeTp = null;
    consumer.resume(consumer.paused()); <span class="tok-comment">// Mở lại toàn bộ partition đang tạm dừng</span>
  }
}</code></pre>

<h3>4. Rolling deploy và Static Group Membership (<code>group.instance.id</code> — KIP-345)</h3>
<p>Ngay cả khi mỗi lô của bạn chạy siêu nhanh chỉ 10 mili-giây, vẫn có một sự kiện diễn ra hằng ngày tạo ra cả loạt sóng rebalance: <strong>deploy cuốn chiếu (rolling deploy)</strong> — tráo từng container/pod một trên Docker hay Kubernetes (bạn sẽ học kỹ hơn ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Vận hành hệ thống lớn — Bài 4.2</a>, hiện đang soạn). Giả sử LabFlow chạy 4 pod gửi thông báo trên 8 partition (2 partition mỗi pod), và mỗi pod khởi động lại mất 15 giây:</p>
<ul>
  <li>Với <strong>Dynamic Membership (thành viên động — mặc định, <code>group.instance.id = null</code>)</strong>: pod 1 tắt êm gửi <code>LeaveGroup</code> → <strong>Rebalance #1</strong> chia 2 partition của nó sang pod 2–4; 15 giây sau pod 1 bản mới bật lên gửi <code>JoinGroup</code> → <strong>Rebalance #2</strong> đòi lại 2 partition! Lặp qua 4 pod = <strong>8 lần rebalance liên hoàn</strong> chỉ cho một lần deploy hoàn toàn bình thường!</li>
  <li>Với <strong>Static Group Membership (thành viên tĩnh — KIP-345 từ Kafka 2.3)</strong>: bạn gán cho mỗi pod một mã định danh cố định, duy nhất là <strong><code>group.instance.id</code></strong> (ví dụ tên pod cố định của Kubernetes StatefulSet hoặc tên worker cố định trên VPS: <code>labflow-notify-1</code> tới <code>labflow-notify-4</code>). Khi thành viên tĩnh tắt để restart ngắn, nó <strong>không</strong> gửi <code>LeaveGroup</code>; Group Coordinator giữ nguyên phần partition cũ cho nó trong suốt <code>session.timeout.ms</code> (mặc định <code>45.000 ms</code> = 45 giây). Pod mới lên sau 15 giây mang đúng <code>group.instance.id</code> đó sẽ nhận nguyên các partition cũ với <strong>0 lần rebalance</strong>! <strong>Đánh đổi quan trọng:</strong> "0 lần rebalance" <em>không</em> đồng nghĩa với không gián đoạn — trong suốt 15 giây <code>labflow-notify-1</code> đang tắt để restart, <strong>không ai đọc các partition của nó (<code>P0, P1</code>)</strong>, nên <code>P0</code> và <code>P1</code> đứng yên 15 giây và lag của chúng tăng lên cho tới khi pod quay lại (còn 3 pod kia vẫn đọc <code>P2..P7</code> bình thường). <em>(Lưu ý Node.js: KafkaJS không hỗ trợ <code>group.instance.id</code>; nếu cần Static Group Membership trên Node.js hãy dùng <code>@confluentinc/kafka-javascript</code> và kiểm tài liệu của nó.)</em></li>
</ul>

<p>Xem tận mắt cả hai chế độ — cộng thêm cái giá phải trả khi pod chết hẳn — trong <strong>Demo 3</strong>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-4-rebalance/03-mo-phong-static-membership-rolling-deploy.mjs</span>
<span class="tok-comment">// Chạy: node chay/kafka-3-4-rebalance/03-mo-phong-static-membership-rolling-deploy.mjs</span>
<span class="tok-comment">// Thử tăng thời gian restart vượt session.timeout.ms (45s): RESTART_SEC=60 node chay/kafka-3-4-rebalance/03-mo-phong-static-membership-rolling-deploy.mjs</span>

const PODS = ['labflow-notify-1', 'labflow-notify-2', 'labflow-notify-3', 'labflow-notify-4'];
const PARTITIONS = 8; <span class="tok-comment">// Mỗi pod giữ 2 partition</span>
const SESSION_TIMEOUT_SEC = 45; <span class="tok-comment">// Mặc định Kafka 4.x: session.timeout.ms = 45.000 ms</span>
const RESTART_SEC = Math.max(1, Number(process.env.RESTART_SEC ?? 15));

function simulateRollingDeploy({ mode, useStaticId, sessionTimeoutSec, restartSec }) {
  let rebalances = 0;
  let partitionTransfers = 0;
  const log = [];

  for (const pod of PODS) {
    if (!useStaticId) {
      <span class="tok-comment">// Dynamic membership: pod tắt êm gửi LeaveGroup -&gt; Rebalance #1; pod mới lên JoinGroup -&gt; Rebalance #2</span>
      rebalances += 2;
      partitionTransfers += 4;
      log.push(&#96;  &#36;{pod} tắt êm (LeaveGroup) -&gt; Rebalance! | sau &#36;{restartSec}s bật lại (JoinGroup) -&gt; Rebalance lần 2!&#96;);
    } else if (restartSec &lt;= sessionTimeoutSec) {
      <span class="tok-comment">// Static membership (KIP-345): không gửi LeaveGroup khi restart ngắn; quay lại đúng group.instance.id trong hạn session.timeout.ms</span>
      log.push(&#96;  &#36;{pod} restart mất &#36;{restartSec}s &lt;= &#36;{sessionTimeoutSec}s -&gt; giữ nguyên group.instance.id, 0 rebalance, 0 chuyển partition&#96;);
    } else {
      <span class="tok-comment">// Static membership nhưng restart quá lâu &gt; session.timeout.ms -&gt; hết phiên -&gt; Rebalance #1, quay lại -&gt; Rebalance #2</span>
      rebalances += 2;
      partitionTransfers += 4;
      log.push(&#96;  &#36;{pod} restart mất &#36;{restartSec}s &gt; &#36;{sessionTimeoutSec}s -&gt; HẾT SESSION (Rebalance!), lúc quay lại Rebalance lần 2!&#96;);
    }
  }

  return { mode, rebalances, partitionTransfers, log };
}

function simulatePermanentCrash(sessionTimeoutSec) {
  return {
    deadPod: 'labflow-notify-2',
    affectedPartitions: ['P2', 'P3'],
    detectionDelaySec: sessionTimeoutSec,
  };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Rolling deploy &#36;{PODS.length} pod (&#36;{PARTITIONS} partition, 2 partition/pod) | thời gian restart mỗi pod=&#36;{RESTART_SEC}s | session.timeout.ms=&#36;{SESSION_TIMEOUT_SEC * 1000}ms&#92;n&#96;);

const dyn = simulateRollingDeploy({
  mode: '1. Dynamic Membership (mặc định — không đặt group.instance.id)',
  useStaticId: false,
  sessionTimeoutSec: SESSION_TIMEOUT_SEC,
  restartSec: RESTART_SEC,
});
console.log(&#96;=== &#36;{dyn.mode} ===&#96;);
for (const l of dyn.log) console.log(l);
console.log(&#96;  TỔNG KẾT Dynamic: số lần rebalance=&#36;{dyn.rebalances} | lượt đổi chủ partition=&#36;{dyn.partitionTransfers}&#92;n&#96;);

const stat = simulateRollingDeploy({
  mode: '2. Static Group Membership (đặt group.instance.id, KIP-345)',
  useStaticId: true,
  sessionTimeoutSec: SESSION_TIMEOUT_SEC,
  restartSec: RESTART_SEC,
});
console.log(&#96;=== &#36;{stat.mode} ===&#96;);
for (const l of stat.log) console.log(l);
console.log(&#96;  TỔNG KẾT Static : số lần rebalance=&#36;{stat.rebalances} | lượt đổi chủ partition=&#36;{stat.partitionTransfers}&#92;n&#96;);

console.log('=== 3. Đánh đổi khi tăng session.timeout.ms quá lớn (sự cố pod chết hẳn) ===');
for (const timeout of [45, 300]) {
  const c = simulatePermanentCrash(timeout);
  console.log(&#96;  session.timeout.ms=&#36;{timeout * 1000}ms (&#36;{timeout}s): &#36;{c.deadPod} chết hẳn -&gt; partition &#36;{c.affectedPartitions.join(',')} bị treo không ai đọc suốt &#36;{c.detectionDelaySec}s trước khi rebalance cứu!&#96;);
}</code></pre>
<p>Output chạy thật (đo trên máy soạn macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Rolling deploy 4 pod (8 partition, 2 partition/pod) | thời gian restart mỗi pod=15s | session.timeout.ms=45000ms

=== 1. Dynamic Membership (mặc định — không đặt group.instance.id) ===
  labflow-notify-1 tắt êm (LeaveGroup) -&gt; Rebalance! | sau 15s bật lại (JoinGroup) -&gt; Rebalance lần 2!
  labflow-notify-2 tắt êm (LeaveGroup) -&gt; Rebalance! | sau 15s bật lại (JoinGroup) -&gt; Rebalance lần 2!
  labflow-notify-3 tắt êm (LeaveGroup) -&gt; Rebalance! | sau 15s bật lại (JoinGroup) -&gt; Rebalance lần 2!
  labflow-notify-4 tắt êm (LeaveGroup) -&gt; Rebalance! | sau 15s bật lại (JoinGroup) -&gt; Rebalance lần 2!
  TỔNG KẾT Dynamic: số lần rebalance=8 | lượt đổi chủ partition=16

=== 2. Static Group Membership (đặt group.instance.id, KIP-345) ===
  labflow-notify-1 restart mất 15s &lt;= 45s -&gt; giữ nguyên group.instance.id, 0 rebalance, 0 chuyển partition
  labflow-notify-2 restart mất 15s &lt;= 45s -&gt; giữ nguyên group.instance.id, 0 rebalance, 0 chuyển partition
  labflow-notify-3 restart mất 15s &lt;= 45s -&gt; giữ nguyên group.instance.id, 0 rebalance, 0 chuyển partition
  labflow-notify-4 restart mất 15s &lt;= 45s -&gt; giữ nguyên group.instance.id, 0 rebalance, 0 chuyển partition
  TỔNG KẾT Static : số lần rebalance=0 | lượt đổi chủ partition=0

=== 3. Đánh đổi khi tăng session.timeout.ms quá lớn (sự cố pod chết hẳn) ===
  session.timeout.ms=45000ms (45s): labflow-notify-2 chết hẳn -&gt; partition P2,P3 bị treo không ai đọc suốt 45s trước khi rebalance cứu!
  session.timeout.ms=300000ms (300s): labflow-notify-2 chết hẳn -&gt; partition P2,P3 bị treo không ai đọc suốt 300s trước khi rebalance cứu!</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Hai con dao hai lưỡi của Static Group Membership: đặt trùng <code>group.instance.id</code> và kéo <code>session.timeout.ms</code> quá dài.</strong> Thứ nhất, nếu bạn lỡ gán cứng <code>group.instance.id=labflow-worker</code> trong file cấu hình dùng chung cho 2 pod đang chạy song song (hoặc dùng Kubernetes <code>Deployment</code> bật pod mới cùng ID <em>trước khi</em> tắt pod cũ), Group Coordinator sẽ lập tức đuổi thành viên cũ bằng lỗi <strong><code>FencedInstanceIdException</code></strong>, làm hai pod đá nhau liên hồi! Static Membership hợp nhất với Kubernetes <code>StatefulSet</code> (tên pod cố định, thay thế từng pod một) hoặc worker định danh cố định trên VPS — còn với <code>Deployment</code> vô trạng có giai đoạn pod cũ/mới chạy chồng nhau, <code>CooperativeStickyAssignor</code> (hoặc <code>group.protocol=consumer</code> trên Kafka 4.0+) kết hợp tắt êm thường gọn sạch hơn. Thứ hai, nhìn Phần 3 của Demo 3: nếu bạn kéo <code>session.timeout.ms</code> lên tận 5 phút (<code>300.000 ms</code>) chỉ để chiều deploy chậm, thì khi một pod chết thật không quay lại, các partition của nó sẽ <strong>đứng im suốt 5 phút</strong> trước khi Kafka kịp chuyển sang pod khác cứu!</p></div>

<h3>5. Mã client thật (Java, Spring Kafka, Node.js KafkaJS) &amp; <code>ConsumerRebalanceListener</code></h3>
<p>Khi Kafka thu hồi hoặc giao thêm partition, ứng dụng của bạn cần các móc sự kiện (callback) để xả đệm và commit sạch sẽ. Trong Java <code>kafka-clients</code>, giao diện <code>ConsumerRebalanceListener</code> cung cấp <strong>ba hàm móc</strong> — và nhầm lẫn hai hàm đầu là lỗi rất hay gặp:</p>
<ul>
  <li><strong><code>onPartitionsRevoked(Collection&lt;TopicPartition&gt; partitions)</code>:</strong> Được gọi khi bàn giao <strong>êm ái, có trật tự</strong> (thu hồi trong cooperative rebalance hoặc lúc tắt êm). Lúc này consumer <em>vẫn là thành viên hợp lệ</em> của nhóm → hãy xả bộ đệm cục bộ và gọi <code>commitSync(currentOffsetsCủaCácPartitionSắpTrả)</code>!</li>
  <li><strong><code>onPartitionsLost(Collection&lt;TopicPartition&gt; partitions)</code>:</strong> Được gọi khi mất partition <strong>bất thường</strong> (vượt <code>max.poll.interval.ms</code> hoặc hết phiên — người khác có thể đã tiếp quản rồi!). <strong>KHÔNG</strong> cố gọi <code>commitSync()</code> ở đây (sẽ nổ <code>CommitFailedException</code>); chỉ dọn sạch state tạm trong RAM cho các partition đó và bắn log/metric cảnh báo!</li>
  <li><strong><code>onPartitionsAssigned(Collection&lt;TopicPartition&gt; partitions)</code>:</strong> Được gọi sau khi nhận partition mới → khởi tạo bộ đệm theo partition hoặc <code>seek()</code> về mốc tự lưu ngoài Kafka nếu cần.</li>
</ul>

<p><em>(Các đoạn mã Java, Spring Kafka, Node.js KafkaJS và lệnh CLI dưới đây không chạy trong bài — cần broker Apache Kafka 4.4.0 dựng ở máy bạn tại <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>; hành vi tương đương đã chạy thật ở các Demo 1–3 phía trên.)</em></p>

<h4>5.1 Java (<code>kafka-clients</code>) — CooperativeSticky + Static ID + <code>ConsumerRebalanceListener</code></h4>
<pre><code class="language-java"><span class="tok-comment">// LabFlowRebalanceSafeConsumer.java (không chạy trong bài — chạy với broker Kafka 4.4.0 dựng ở Bài 0.2)</span>
import org.apache.kafka.clients.consumer.*;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.errors.RebalanceInProgressException;
import org.apache.kafka.common.errors.WakeupException;
import org.apache.kafka.common.serialization.StringDeserializer;

import java.time.Duration;
import java.util.*;

public class LabFlowRebalanceSafeConsumer {
  public static void main(String[] args) {
    Properties props = new Properties();
    props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
    props.put(ConsumerConfig.GROUP_ID_CONFIG, "labflow.invoices.v1");
    props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
    props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());

    <span class="tok-comment">// 1. Commit thủ công + Cooperative Sticky (giao thức classic).</span>
    <span class="tok-comment">// LƯU Ý cho Kafka 4.0+ KIP-848: nếu bật group.protocol=consumer, PHẢI XOÁ cả 3 dòng</span>
    <span class="tok-comment">// partition.assignment.strategy, session.timeout.ms và heartbeat.interval.ms bên dưới</span>
    <span class="tok-comment">// (còn để sẽ ném ConfigException ngay lúc khởi động!). Khi đó session/heartbeat do broker quản</span>
    <span class="tok-comment">// (group.consumer.session.timeout.ms / group.consumer.heartbeat.interval.ms), assignor chọn bằng group.remote.assignor.</span>
    props.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, "false");
    props.put(ConsumerConfig.PARTITION_ASSIGNMENT_STRATEGY_CONFIG,
        CooperativeStickyAssignor.class.getName());

    <span class="tok-comment">// 2. Tinh chỉnh cỡ lô và 2 đồng hồ sống sao cho 50 * 800ms = 40s &lt;&lt; 300s</span>
    props.put(ConsumerConfig.MAX_POLL_RECORDS_CONFIG, "50");
    props.put(ConsumerConfig.MAX_POLL_INTERVAL_MS_CONFIG, "300000");
    props.put(ConsumerConfig.SESSION_TIMEOUT_MS_CONFIG, "45000");
    props.put(ConsumerConfig.HEARTBEAT_INTERVAL_MS_CONFIG, "3000");

    <span class="tok-comment">// 3. Tuỳ chọn Static Membership (KIP-345): chỉ đặt khi mỗi thực thể có ID cố định duy nhất!</span>
    String instanceId = System.getenv("KAFKA_GROUP_INSTANCE_ID");
    if (instanceId != null &amp;&amp; !instanceId.isBlank()) {
      props.put(ConsumerConfig.GROUP_INSTANCE_ID_CONFIG, instanceId);
    }

    Map&lt;TopicPartition, OffsetAndMetadata&gt; processedOffsets = new HashMap&lt;&gt;();

    try (KafkaConsumer&lt;String, String&gt; consumer = new KafkaConsumer&lt;&gt;(props)) {
      Thread mainThread = Thread.currentThread();
      Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
        consumer.wakeup();
        try { mainThread.join(); } catch (InterruptedException ignored) {}
      }));

      ConsumerRebalanceListener listener = new ConsumerRebalanceListener() {
        @Override
        public void onPartitionsRevoked(Collection&lt;TopicPartition&gt; partitions) {
          <span class="tok-comment">// Bàn giao êm ái: chỉ commit offset của ĐÚNG các partition sắp bị thu hồi</span>
          Map&lt;TopicPartition, OffsetAndMetadata&gt; toCommit = new HashMap&lt;&gt;();
          for (TopicPartition tp : partitions) {
            OffsetAndMetadata meta = processedOffsets.remove(tp);
            if (meta != null) toCommit.put(tp, meta);
          }
          if (!toCommit.isEmpty()) {
            try {
              consumer.commitSync(toCommit);
            } catch (CommitFailedException ex) {
              System.err.println("Commit skipped during revoke (already evicted): " + ex.getMessage());
            }
          }
        }

        @Override
        public void onPartitionsLost(Collection&lt;TopicPartition&gt; partitions) {
          <span class="tok-comment">// Mất bất thường (vượt max.poll.interval.ms): KHÔNG gọi commitSync — chỉ dọn RAM!</span>
          for (TopicPartition tp : partitions) {
            processedOffsets.remove(tp);
          }
          System.err.println("ALERT: partitions lost unexpectedly: " + partitions);
        }

        @Override
        public void onPartitionsAssigned(Collection&lt;TopicPartition&gt; partitions) {
          System.out.println("Assigned partitions: " + partitions);
        }
      };

      consumer.subscribe(List.of("labflow.invoices"), listener);

      while (true) {
        ConsumerRecords&lt;String, String&gt; records = consumer.poll(Duration.ofMillis(500));
        for (ConsumerRecord&lt;String, String&gt; rec : records) {
          generateInvoiceIdempotently(rec.value());
          TopicPartition tp = new TopicPartition(rec.topic(), rec.partition());
          <span class="tok-comment">// Luôn lưu offset KẾ TIẾP (offset + 1)</span>
          processedOffsets.put(tp, new OffsetAndMetadata(rec.offset() + 1));
        }
        if (!processedOffsets.isEmpty()) {
          try {
            <span class="tok-comment">// Với lô chạy 40s, commitSync() tốn thêm rất ít độ trễ và bắt thẳng lỗi rebalance/commit</span>
            consumer.commitSync(new HashMap&lt;&gt;(processedOffsets));
            processedOffsets.clear();
          } catch (RebalanceInProgressException ex) {
            <span class="tok-comment">// Nhóm vừa bắt đầu cooperative rebalance giữa lô: GIỮ NGUYÊN processedOffsets!</span>
            <span class="tok-comment">// Lần poll() tiếp theo sẽ hoàn tất rebalance (onPartitionsRevoked commit phần bị thu hồi, phần giữ lại commit vòng sau)</span>
            System.out.println("Rebalance in progress; keeping offsets to commit after next poll(): " + ex.getMessage());
          } catch (CommitFailedException ex) {
            <span class="tok-comment">// Đã bị đá khỏi nhóm trước lúc commit: xoá map cũ để lần poll() sau vào lại nhóm sạch sẽ</span>
            processedOffsets.clear();
            System.err.println("Kicked from group before commit: " + ex.getMessage());
          }
        }
      }
    } catch (WakeupException expectedOnShutdown) {
      System.out.println("Shutdown signal received; closing consumer cleanly.");
    }
  }

  private static void generateInvoiceIdempotently(String payload) {
    <span class="tok-comment">// Nghiệp vụ kèm timeout cứng HTTP/DB + khoá idempotent (Chương 4)</span>
  }
}</code></pre>

<h4>5.2 Spring for Apache Kafka — Cấu hình YAML, <code>Acknowledgment</code> thủ công &amp; <code>ConsumerAwareRebalanceListener</code></h4>
<p>Trong Spring Boot (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>), bạn tinh chỉnh đúng các tham số Kafka đó dưới mục <code>spring.kafka.consumer</code> và bắt vòng đời rebalance qua <code>ConsumerAwareRebalanceListener</code>. Cẩn thận khi bật <code>ack-mode: MANUAL_IMMEDIATE</code>: <strong>chỉ những offset đã được listener chủ động xác nhận bằng <code>ack.acknowledge()</code> mới được commit</strong> — nếu chép YAML này mà quên gọi <code>ack.acknowledge()</code> trong <code>@KafkaListener</code>, offset sẽ không bao giờ được commit!</p>
<pre><code class="language-yaml"><span class="tok-comment"># application.yml (Spring Boot + Spring for Apache Kafka — không chạy trong bài)</span>
spring:
  kafka:
    bootstrap-servers: localhost:9092
    consumer:
      group-id: labflow.invoices.v1
      enable-auto-commit: false
      max-poll-records: 50
      properties:
        partition.assignment.strategy: org.apache.kafka.clients.consumer.CooperativeStickyAssignor
        max.poll.interval.ms: 300000
        session.timeout.ms: 45000
        heartbeat.interval.ms: 3000
        <span class="tok-comment"># Muốn bật KIP-848 trên Kafka 4.0+, bỏ comment group.protocol: consumer VÀ PHẢI XOÁ cả 3 dòng classic ở trên</span>
        <span class="tok-comment"># (partition.assignment.strategy, session.timeout.ms, heartbeat.interval.ms) — còn để sẽ ném ConfigException!</span>
        <span class="tok-comment"># Khi ấy session/heartbeat do broker quản (group.consumer.session.timeout.ms / group.consumer.heartbeat.interval.ms),</span>
        <span class="tok-comment"># assignor phía server chọn qua group.remote.assignor.</span>
        <span class="tok-comment"># group.protocol: consumer</span>
    listener:
      ack-mode: MANUAL_IMMEDIATE</code></pre>

<pre><code class="language-java"><span class="tok-comment">// LabFlowInvoiceListener.java (Spring Kafka — không chạy trong bài)</span>
<span class="tok-comment">// BẮT BUỘC khi dùng ack-mode: MANUAL_IMMEDIATE — chỉ offset đã gọi ack.acknowledge() mới được commit!</span>
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.stereotype.Component;

@Component
public class LabFlowInvoiceListener {
  @KafkaListener(topics = "labflow.invoices", groupId = "labflow.invoices.v1")
  public void onInvoice(ConsumerRecord&lt;String, String&gt; record, Acknowledgment ack) {
    generateInvoiceIdempotently(record.value());
    ack.acknowledge(); <span class="tok-comment">// Quên dòng này thì MANUAL_IMMEDIATE KHÔNG BAO GIỜ commit offset!</span>
  }

  private void generateInvoiceIdempotently(String payload) {
    <span class="tok-comment">// Nghiệp vụ kèm timeout cứng HTTP/DB + khoá idempotent (Chương 4)</span>
  }
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// LabFlowRebalanceListener.java (Spring Kafka — không chạy trong bài)</span>
<span class="tok-comment">// Gắn vào ConcurrentKafkaListenerContainerFactory qua factory.getContainerProperties().setConsumerRebalanceListener(listener)</span>
import org.apache.kafka.clients.consumer.Consumer;
import org.apache.kafka.common.TopicPartition;
import org.springframework.kafka.listener.ConsumerAwareRebalanceListener;
import org.springframework.stereotype.Component;
import java.util.Collection;

@Component
public class LabFlowRebalanceListener implements ConsumerAwareRebalanceListener {
  @Override
  public void onPartitionsRevokedBeforeCommit(Consumer&lt;?, ?&gt; consumer, Collection&lt;TopicPartition&gt; partitions) {
    <span class="tok-comment">// Spring gọi hàm này TRƯỚC khi commit các offset đã được ack qua ack.acknowledge() lúc thu hồi êm</span>
    System.out.println("Flushing local cache before revoke: " + partitions);
  }

  @Override
  public void onPartitionsLost(Consumer&lt;?, ?&gt; consumer, Collection&lt;TopicPartition&gt; partitions) {
    <span class="tok-comment">// Mất bất thường — chỉ dọn state cục bộ, KHÔNG commit</span>
    System.err.println("ALERT: Spring consumer lost partitions abnormally: " + partitions);
  }
}</code></pre>

<h4>5.3 Node.js (KafkaJS) — Gọi <code>heartbeat()</code> trong <code>eachBatch</code> &amp; theo dõi sự kiện rebalance</h4>
<p>Ở Node.js (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>), luôn nhớ hai sự thật về KafkaJS: (1) KafkaJS <strong>không có timer heartbeat chạy nền</strong> — nhịp tim chỉ được gửi từ vòng xử lý (giữa các message/lô) hoặc khi bạn chủ động gọi <code>await heartbeat()</code>, nên <em>cả</em> lời gọi <code>await</code> chậm quá <code>sessionTimeout</code> lẫn tác vụ CPU chặn event loop đều làm hết phiên (luôn đặt timeout I/O ngắn hơn hẳn <code>sessionTimeout</code>, hoặc gọi <code>heartbeat()</code> định kỳ trong lúc chờ); (2) KafkaJS không có <code>max.poll.interval.ms</code>/<code>max.poll.records</code>, không có cooperative-sticky (chỉ eager, mặc định <code>roundRobin</code>), không có <code>group.instance.id</code> hay KIP-848 (<code>sessionTimeout</code> mặc định <code>30000</code> ms) — cần các tính năng đó thì dùng <code>@confluentinc/kafka-javascript</code> và kiểm tài liệu của nó:</p>
<pre><code class="language-javascript"><span class="tok-comment">// labflow-rebalance-safe-consumer.mjs (Node.js + KafkaJS — không chạy trong bài; cần broker Kafka ở Bài 0.2)</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-invoices-node', brokers: ['localhost:9092'] });

const consumer = kafka.consumer({
  groupId: 'labflow.invoices.v1',
  sessionTimeout: 45000,      <span class="tok-comment">// Mặc định KafkaJS là 30000 ms; luôn giữ &gt;= 3 lần heartbeatInterval</span>
  heartbeatInterval: 3000,    <span class="tok-comment">// Khoảng cách tối thiểu giữa 2 nhịp; KHÔNG có timer nền — chỉ gửi từ vòng xử lý hoặc heartbeat()</span>
  rebalanceTimeout: 60000,    <span class="tok-comment">// Thời gian tối đa chờ các thành viên rejoin trong một đợt rebalance</span>
});

<span class="tok-comment">// Ghi log có cấu trúc / đẩy metric mỗi khi nhóm bị rebalance</span>
consumer.on(consumer.events.REBALANCING, ({ payload }) =&gt; {
  console.warn('KafkaJS group REBALANCING:', payload.groupId);
});
consumer.on(consumer.events.GROUP_JOIN, ({ payload }) =&gt; {
  console.info('KafkaJS GROUP_JOIN:', payload.memberId, payload.memberAssignment);
});

async function start() {
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.invoices', fromBeginning: false });

  await consumer.run({
    autoCommit: false,
    eachBatchAutoResolve: false,
    eachBatch: async ({ batch, resolveOffset, heartbeat, isRunning, isStale }) =&gt; {
      let lastOffset = null;
      for (const message of batch.messages) {
        <span class="tok-comment">// Dừng ngay lập tức nếu đang tắt máy HOẶC rebalance vừa làm lô này hết hiệu lực</span>
        if (!isRunning() || isStale()) break;

        if (message.value) {
          const event = JSON.parse(message.value.toString('utf8'));
          <span class="tok-comment">// Timeout PHẢI &lt;&lt; sessionTimeout (không có heartbeat chạy nền trong lúc await;</span>
          <span class="tok-comment">// với lời gọi dài bất khả kháng, phải gọi heartbeat() định kỳ trong lúc chờ)</span>
          await generateInvoiceWithTimeout(event, 5000);
        }
        resolveOffset(message.offset);
        lastOffset = message.offset;
        await heartbeat(); <span class="tok-comment">// Gửi heartbeat nếu đã qua &gt;= heartbeatInterval ms kể từ nhịp trước</span>
      }

      if (lastOffset !== null &amp;&amp; !isStale()) {
        const nextOffset = (BigInt(lastOffset) + 1n).toString();
        await consumer.commitOffsets([
          { topic: batch.topic, partition: batch.partition, offset: nextOffset },
        ]);
      }
    },
  });
}

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, async () =&gt; {
    await consumer.disconnect(); <span class="tok-comment">// Gửi LeaveGroup êm ái thay vì để nhóm chờ 45s sessionTimeout!</span>
    process.exit(0);
  });
}

start().catch((err) =&gt; {
  console.error(err);
  process.exit(1);
});</code></pre>

<h4>5.4 Lệnh CLI <code>kafka-consumer-groups.sh</code> — Bắt quả tang nhóm đang kẹt rebalance</h4>
<pre><code class="language-bash"><span class="tok-comment"># 1. Soi trạng thái nhóm: xem cột STATE (Stable vs PreparingRebalance / CompletingRebalance) và ASSIGNMENT-STRATEGY</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --describe --group labflow.invoices.v1 --state

<span class="tok-comment"># 2. Soi từng thành viên, GROUP-INSTANCE-ID (Static Membership) và danh sách partition đang giữ</span>
docker exec -it kafka /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server localhost:9092 --describe --group labflow.invoices.v1 --members --verbose</code></pre>
<p>Khi chạy lệnh số 1 trên Docker Kafka 4.4.0 ở máy bạn, hãy nhìn vào hai cột <code>STATE</code> và <code>ASSIGNMENT-STRATEGY</code>: nhóm khoẻ mạnh sẽ đứng yên ở trạng thái <code>Stable</code> với chiến lược <code>cooperative-sticky</code> (hoặc phân chia phía server dưới <code>group.protocol=consumer</code>). Nếu bạn chạy <code>--state</code> vài lần liên tiếp mà thấy <code>STATE</code> nhảy qua lại liên tục giữa <code>PreparingRebalance</code> và <code>CompletingRebalance</code>, bạn vừa bắt tại trận một Cơn bão Rebalance! Lệnh số 2 in ra các cột <code>CONSUMER-ID</code>, <code>GROUP-INSTANCE-ID</code> (xác nhận Static Membership đã bật hay chưa) và <code>ASSIGNMENT</code>.</p>

<h3>6. "Nếu… thì sao", sự cố thật, bài học từ cuongthai.com và góc kẻ xấu</h3>
<p>Kiểm lại độ chắc của tư duy bằng bốn tình huống "nếu… thì sao" cực hay gặp khi đi thực tập hoặc trực production:</p>
<ol>
  <li><strong>Nếu <code>c1</code> bị đá khỏi nhóm ở <code>t = 300 s</code> trong khi nó VẪN đang chạy dở bản ghi số 400 (đã ghi PostgreSQL hoặc gọi API trừ tiền), và <code>c2</code> tiếp quản <code>P0</code> rồi cũng đọc đúng bản ghi 400 thì sao?</strong> Khi đó xảy ra <strong>trùng lấn kiểu zombie consumer (consumer bóng ma)</strong>: cả <code>c1</code> lẫn <code>c2</code> cùng chạy bản ghi 400! Kafka chỉ chặn được <code>c1</code> không commit đè lên <code>__consumer_offsets</code> (bằng <code>CommitFailedException</code>), chứ không thể thu hồi một lời gọi HTTP hay lệnh <code>COMMIT</code> PostgreSQL mà <code>c1</code> vừa gửi ra ngoài. Vì vậy tinh chỉnh rebalance giúp giảm tối đa việc bị đá, còn <strong>consumer idempotent</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>) vẫn là tuyến phòng thủ bắt buộc để không bao giờ hỏng dữ liệu!</li>
  <li><strong>Nếu 99 bản ghi trong lô chạy chỉ 5 ms, nhưng đúng 1 bản ghi gọi API ngoài quên đặt timeout nên treo mãi mãi thì sao?</strong> Toàn bộ luồng <code>poll()</code> bị đóng băng ở đúng bản ghi đó. Quá <code>max.poll.interval.ms</code>, Kafka đá pod ra và giao partition cho pod khác — pod kia lại đọc trúng đúng bản ghi đó và treo tiếp! Một bản ghi duy nhất biến thành <strong>Poison Pill (thuốc độc) gây bão rebalance</strong>. Cách phòng: đặt timeout cứng cho mọi lời gọi ngoài (vd 5–10 giây), giới hạn số lần retry rồi đẩy bản ghi lỗi kéo dài sang Dead-Letter Topic (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>).</li>
  <li><strong>Nếu ta nâng lên Kafka 4.0+ và bật <code>group.protocol=consumer</code> (KIP-848), có thể quên luôn <code>max.poll.interval.ms</code> được không?</strong> Không! KIP-848 xoá bỏ hàng rào đồng bộ toàn nhóm và chuyển việc phân chia lên broker giúp scale/rebalance mượt hơn rất nhiều, nhưng một consumer bị treo trong vòng lặp xử lý quá <code>max.poll.interval.ms</code> vẫn phải bị loại để partition không bị bỏ hoang mãi mãi.</li>
  <li><strong>Nếu container consumer bị hệ điều hành giết bằng <code>SIGKILL</code> (OOM) thay vì tắt êm <code>SIGTERM</code>, mất bao lâu nhóm mới đọc lại các partition của nó?</strong> Vì <code>SIGKILL</code> cắt nguồn ngay lập tức không kịp gọi <code>close()</code> / gửi <code>LeaveGroup</code>, Group Coordinator buộc phải chờ trọn <code>session.timeout.ms</code> (mặc định 45 giây) không thấy heartbeat rồi mới kích rebalance. Bắt <code>SIGTERM</code> để gọi <code>close()</code> / <code>disconnect()</code> rút khoảng mù 45 giây đó xuống chỉ còn tích tắc (xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-5-worker-chet-va-van-hanh">Node.js — Bài 13.5: Khi worker chết và deploy</a>).</li>
</ol>

<p><strong>Bài học sự cố thực tế từ blog kỹ thuật chính thống &amp; lưu ý chung về probe trên Kubernetes:</strong></p>
<ul>
  <li><strong>Cloudflare (24/01/2023)</strong> — <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>: khi vận hành Kafka consumer trên Kubernetes, Cloudflare nhận thấy liveness probe kiểu cũ chỉ kiểm xem còn kết nối tới broker hay không đã bỏ sót các consumer bị kẹt (vẫn báo "khoẻ" dù offset không tiến lên). Họ chuyển sang kiểm tra dựa trên tiến độ offset/lag (offset đã commit có tiến lên hay không) để Kubernetes tự động khởi động lại đúng các consumer bị kẹt.</li>
  <li><strong>Lưu ý chung khi cấu hình liveness probe trên Kubernetes:</strong> Ở chiều ngược lại, đừng chỉnh liveness probe quá gắt (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability — Bài 8.2</a>; phần Kubernetes probe sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Kubernetes — Bài 6.1</a>) — nếu probe tự tay khởi động lại các pod đang bận xử lý bình thường trong đợt tải cao, chính việc đó có thể kích hoạt sóng rebalance dây chuyền trong nhóm consumer.</li>
</ul>

<div class="note-ct"><strong>Liên hệ thật với <code>cuongthai.com</code> (CT Work lease của AI agent, sự cố crash loop 18/08/2026 &amp; Cloudflare 524):</strong> Ba chi tiết có thật trên <code>cuongthai.com</code> phản chiếu đúng cơ chế rebalance của Kafka: (1) Trong <strong>CT Work</strong>, mỗi AI agent nhận việc bằng một <strong>lease (thuê việc có thời hạn)</strong> và phải gửi heartbeat giữ việc; một bộ quét chạy mỗi 60 giây — nếu lease hết hạn (agent treo hoặc sập không gửi heartbeat), hệ thống gắn cờ <code>Blocked</code> và báo người phụ trách. Đó chính là anh em sinh đôi của cơ chế <code>session.timeout.ms</code> + <code>heartbeat.interval.ms</code> trong Kafka Group Coordinator (lý thuyết tổng quát về lease bạn sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-7-3-lease-leader">Distributed Systems — Bài 7.3</a>, hiện đang soạn). (2) Ngày <strong>18/08/2026</strong>, backend bị dựng nhầm Dockerfile (Alpine/musl với engine Prisma glibc) làm container khởi động lại vô tận (API chết 502 khoảng 7 phút) — nếu một bản build hỏng như vậy tham gia vào Kafka Consumer Group mà không có chốt kiểm trước khi deploy, mỗi vòng lên <code>JoinGroup</code> rồi sập ngay sẽ tạo ra một cơn bão rebalance kéo tụt cả các pod khoẻ mạnh còn lại! (3) <strong>Cloudflare cắt request quá ~100–125 giây (lỗi 524)</strong> — cùng một quy luật với <code>max.poll.interval.ms</code>: không bao giờ giữ một vòng xử lý đồng bộ chạy vô hạn mà không giới hạn khối lượng việc mỗi lượt.</div>

<div class="callout danger"><p><strong>Góc nhìn kẻ xấu (kịch bản giả định — không gán cho công ty có tên):</strong> Kẻ xấu có thể lợi dụng cơ chế rebalance của Kafka để đánh sập dịch vụ (DoS) như thế nào?</p>
<ul>
  <li><strong>Gây Bão Rebalance bằng bản ghi "câu giờ" (Algorithmic / Rebalance DoS):</strong> Kẻ tấn công gửi payload hoàn toàn hợp lệ về định dạng nhưng cố tình kích hoạt nhánh xử lý siêu chậm (như regex backtracking, JSON lồng nhau khổng lồ, hoặc ảnh/PDF kích thước bất thường). Chỉ một bản ghi làm consumer treo quá <code>max.poll.interval.ms</code> → bị đá → chuyển partition sang pod khác → pod kia lại dính đúng bản ghi đó rồi treo tiếp → một dòng tin độc hại rất nhỏ đủ làm tê liệt cả nhóm consumer!</li>
  <li><strong>Phá rối nhóm &amp; giả mạo <code>group.instance.id</code> (Static Member Fencing):</strong> Nếu cụm Kafka thiếu TLS + SASL + Kafka ACL theo từng <code>group.id</code>, một client trái phép trong mạng nội bộ chỉ cần liên tục join rồi ngắt kết nối vào một <code>group.id</code> quan trọng để ép rebalance không ngừng — hoặc join bằng đúng <code>group.instance.id</code> của pod thật để "đá" pod thật bằng lỗi <code>FencedInstanceIdException</code>!</li>
  <li><strong>Cách phòng:</strong> Kiểm soát kích thước và độ phức tạp payload ngay từ cổng API/Producer; đặt timeout cứng cho từng bản ghi và cô lập Poison Pill sang DLT (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>); khoá chặt từng <code>group.id</code> bằng TLS + SASL + Kafka ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>); và dùng <code>CooperativeStickyAssignor</code> (hoặc <code>group.protocol=consumer</code> trên Kafka 4.0+) để sự cố cục bộ không kéo dừng các partition vô can.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội backend vận hành hệ thống Kafka tải cao (ngân hàng, viễn thông, thương mại điện tử), độ ổn định của rebalance được quản trị bằng năm kỷ luật cố định:</p>
<ul>
  <li><strong>Chuẩn hoá sang <code>CooperativeStickyAssignor</code> (hoặc <code>group.protocol=consumer</code> trên Kafka 4.0+):</strong> Mọi bộ khung (starter template) consumer Java/<code>librdkafka</code> mới đều loại bỏ bộ phân chia Eager Stop-the-World; các nhóm cũ được chuyển đổi theo đúng quy trình 2 đợt deploy cuốn chiếu để thông lượng không bao giờ rơi về 0 lúc mở rộng hay deploy. Với dịch vụ Node.js cần cooperative-sticky, static membership, <code>max.poll.interval.ms</code> hay KIP-848, KafkaJS thuần JS không đáp ứng được nên các đội chuyển sang đánh giá <code>@confluentinc/kafka-javascript</code> (kiểm kỹ tài liệu của nó, đồng thời kiểm hoạt động bảo trì KafkaJS trên GitHub/npm trước khi chọn).</li>
  <li><strong>Kiểm công thức ngân sách lô ngay từ lúc review code:</strong> Mọi cấu hình consumer đều phải giải trình được công thức <code>max.poll.records × T_p99 &lt;&lt; max.poll.interval.ms</code> (chừa biên an toàn rộng) VÀ có timeout cứng cho mọi lời gọi HTTP/DB bên trong handler.</li>
  <li><strong>Dùng Static Membership có chọn lọc — không bật bừa:</strong> Bật <code>group.instance.id</code> cho các ứng dụng chạy trên Kubernetes StatefulSet hoặc Kafka Streams có state cục bộ nặng, khớp cẩn thận <code>session.timeout.ms</code> với thời gian restart pod; còn với Deployment vô trạng, nhiều đội chọn Cooperative rebalance + tắt êm (<code>SIGTERM</code> → <code>close()</code>) để tránh rủi ro trùng ID.</li>
  <li><strong>Đặt cảnh báo theo tần suất rebalance và khoảng cách giữa hai lần <code>poll()</code>:</strong> Bảng giám sát (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>) theo dõi số lần rebalance/phút, thời lượng rebalance, consumer lag và khoảng cách tối đa giữa hai lượt <code>poll()</code> — phát hiện sớm một dịch vụ đang chậm dần nhiều ngày trước khi nó chạm ngưỡng <code>max.poll.interval.ms</code>.</li>
  <li><strong>Có sẵn runbook xử lý Rebalance Storm &amp; bài test trong CI:</strong> Sổ tay trực sự cố ghi sẵn các bước khoanh vùng (soi <code>--describe --state</code>, kiểm deploy mới/OOM/GC pause/độ trễ DB, hạ nhanh <code>max.poll.records</code> hoặc cô lập topic lỗi — xem <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Bài 10.2</a>), và bộ test tích hợp với Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) kiểm chứng consumer bàn giao partition sạch sẽ khi tắt máy.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Rebalance trong Kafka là gì, và những nguyên nhân phổ biến nhất kích hoạt nó là gì?</strong><br>
  <em>Trả lời mẫu:</em> Rebalance là quá trình Consumer Group phân bổ lại quyền sở hữu partition giữa các thành viên đang hoạt động để đảm bảo mỗi partition chỉ do tối đa một thành viên trong nhóm đọc. Nó xảy ra khi có consumer mới vào hoặc rời đi (scale, rolling deploy), một consumer chết/mất nhịp tim quá <code>session.timeout.ms</code>, xử lý quá chậm vượt <code>max.poll.interval.ms</code>, hoặc topic đang đăng ký được tăng thêm partition.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao rebalance liên tục lại nguy hại cho hệ thống?" → Với eager rebalance cũ nó làm đóng băng toàn bộ nhóm về 0 bản ghi/giây (Stop-the-World); ngay cả với cooperative rebalance, mỗi lần chuyển chủ đều tăng nguy cơ đọc trùng các offset chưa kịp commit và buộc ứng dụng có state cục bộ phải nạp lại state.<br>
  <em>Lỗi hay gặp:</em> Tưởng rebalance chỉ xảy ra khi pod sập, quên mất rolling deploy hằng ngày và vòng lặp <code>poll()</code> chạy chậm.</li>

  <li><strong>[Junior] Phân biệt <code>session.timeout.ms</code> và <code>max.poll.interval.ms</code>. Vì sao một consumer có mạng và heartbeat hoàn toàn bình thường vẫn bị đá khỏi nhóm?</strong><br>
  <em>Trả lời mẫu:</em> <code>session.timeout.ms</code> (mặc định 45 giây) kiểm soát <strong>luồng nền heartbeat</strong> (gửi nhịp mỗi <code>heartbeat.interval.ms</code> = 3 giây) để phát hiện tiến trình chết hoặc đứt mạng. <code>max.poll.interval.ms</code> (mặc định 5 phút) kiểm soát <strong>vòng lặp xử lý chính</strong> — thời gian tối đa giữa hai lần gọi <code>poll()</code>. Ở giao thức classic với client Java, nếu mã nghiệp vụ mất 6 phút để xử lý một lô 500 bản ghi, luồng heartbeat nền vẫn gửi nhịp đều tới sát mốc 5 phút rồi chính nó phát hiện quá hạn <code>max.poll.interval.ms</code>, ngừng heartbeat và gửi <code>LeaveGroup</code> (thành viên động; còn thành viên tĩnh ngừng heartbeat và bị loại sau khi hết thêm <code>session.timeout.ms</code>). Coordinator giao partition sang thành viên khác và từ chối lượt commit muộn bằng <code>CommitFailedException</code>.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Khi gặp <code>CommitFailedException</code> vì xử lý chậm, bạn nên tăng gấp đôi <code>max.poll.interval.ms</code> hay hạ <code>max.poll.records</code> trước?" → Hạ <code>max.poll.records</code> trước (kèm đặt timeout cứng cho mọi I/O bên ngoài), vì kéo <code>max.poll.interval.ms</code> quá cao sẽ làm chậm việc phát hiện consumer bị kẹt thật.<br>
  <em>Lỗi hay gặp:</em> Nhầm lẫn hai đồng hồ này với nhau hoặc tưởng heartbeat chỉ gửi khi gọi <code>poll()</code> (đó là chuyện từ Kafka rất cũ trước KIP-62).</li>

  <li><strong>[1–2 năm] <code>CooperativeStickyAssignor</code> loại bỏ Stop-the-World so với Eager rebalance bằng cách nào, và làm sao nâng cấp một nhóm đang chạy production cho an toàn?</strong><br>
  <em>Trả lời mẫu:</em> Các bộ phân chia Eager thu hồi 100% partition của mọi thành viên trước rồi mới chia lại, khiến cả nhóm dừng đọc về 0. <code>CooperativeStickyAssignor</code> (KIP-429) tách thành 2 vòng hợp tác: vòng 1 giữ nguyên các partition không đổi chủ đọc bình thường và chỉ thu hồi đúng số ít partition cần nhường; vòng 2 mới giao các partition vừa thu hồi cho thành viên mới. Để nâng cấp một nhóm Eager đang chạy mà không dính lỗi <code>InconsistentGroupProtocolException</code>, phải deploy <strong>2 đợt cuốn chiếu</strong>: Đợt 1 cấu hình danh sách cả hai <code>[RangeAssignor, CooperativeStickyAssignor]</code>; khi tất cả pod đã lên Đợt 1, Đợt 2 mới bỏ <code>RangeAssignor</code>.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Giao thức mới KIP-848 (<code>group.protocol=consumer</code>) trên Kafka 4.0 cải tiến thêm điều gì?" → Chuyển việc tính bảng phân chia từ client Group Leader lên Group Coordinator phía server và xoá bỏ hàng rào đồng bộ toàn nhóm (global sync barrier), chỉ trao đổi tăng dần với các thành viên bị ảnh hưởng qua giao thức heartbeat mới.<br>
  <em>Lỗi hay gặp:</em> Đổi thẳng sang chỉ còn <code>CooperativeStickyAssignor</code> trong một đợt deploy duy nhất khiến pod mới bị từ chối join nhóm.</li>

  <li><strong>[3+ năm] Đội bạn vận hành một dịch vụ consumer 12 pod trên Kubernetes. Mỗi lần deploy lại nổ 24 lần rebalance làm lag dựng đứng. Bạn thiết kế phương án xử lý ra sao và cần canh chừng đánh đổi nào?</strong><br>
  <em>Trả lời mẫu:</em> Kết hợp ba lớp bổ trợ nhau: (1) dùng <code>CooperativeStickyAssignor</code> (hoặc <code>group.protocol=consumer</code> trên Kafka 4.0+) để các partition không đổi chủ không bị dừng đọc; (2) cài tắt êm theo <code>SIGTERM</code> gọi <code>close()</code> + commit trong <code>onPartitionsRevoked()</code> (khớp <code>terminationGracePeriodSeconds</code> của Kubernetes) để bàn giao sạch thay vì chờ 45 giây; và (3) nếu workload chạy <code>StatefulSet</code> (hoặc giữ state cục bộ lớn), bật <strong>Static Group Membership</strong> (<code>group.instance.id</code> = tên pod duy nhất) với <code>session.timeout.ms</code> nhỉnh hơn thời gian restart pod để rolling deploy tạo ra <strong>0 rebalance</strong> (lưu ý nếu đã bật <code>group.protocol=consumer</code> thì <em>phải xoá</em> <code>partition.assignment.strategy</code>, <code>session.timeout.ms</code> và <code>heartbeat.interval.ms</code> phía client — kẻo Kafka 4.x ném <code>ConfigException</code> — mà chỉnh hạn phiên phía broker bằng <code>group.consumer.session.timeout.ms</code> và assignor bằng <code>group.remote.assignor</code>). Đánh đổi cần canh chừng: trong lúc pod đang restart thì các partition của chính pod đó vẫn tạm đứng và tăng lag tới khi pod lên lại; không bao giờ đặt trùng <code>group.instance.id</code> trên hai pod chạy chồng nhau (sẽ nổ <code>FencedInstanceIdException</code>); và không kéo hạn phiên quá dài kẻo pod chết thật bị treo partition quá lâu.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao consumer Node.js (KafkaJS) hay bị đá vì hết <code>sessionTimeout</code> lúc xử lý chậm, và có bật thẳng cooperative-sticky + static membership trên KafkaJS được không?" → KafkaJS <strong>không có timer heartbeat chạy nền</strong>: nhịp tim chỉ gửi từ vòng xử lý (giữa các message/lô) hoặc khi bạn chủ động gọi <code>heartbeat()</code>, nên <em>cả</em> lời gọi <code>await</code> I/O lâu hơn <code>sessionTimeout</code> (mặc định 30 s) lẫn CPU chặn event loop đều làm hết phiên! Hơn nữa KafkaJS không hỗ trợ <code>max.poll.interval.ms</code>, cooperative-sticky (chỉ eager, mặc định <code>roundRobin</code>), static membership (<code>group.instance.id</code>) hay KIP-848 — cần các tính năng đó trên Node.js thì dùng <code>@confluentinc/kafka-javascript</code> và kiểm tài liệu của nó.<br>
  <em>Lỗi hay gặp:</em> Khuyên bật Static Membership cứng với cùng một chuỗi trên Kubernetes <code>Deployment</code> thông thường, tăng <code>session.timeout.ms</code> lên 10 phút mà quên tác động khi pod chết thật, hoặc bật <code>group.protocol=consumer</code> mà quên xoá <code>session.timeout.ms</code> phía client.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>So sánh Eager vs. Cooperative Sticky ở 12 partition (Demo 1):</strong> Chạy <code>node chay/kafka-3-4-rebalance/01-mo-phong-eager-vs-cooperative-rebalance.mjs</code> (mặc định <code>PARTITIONS=8</code>), sau đó chạy lại với <code>PARTITIONS=12 node chay/kafka-3-4-rebalance/01-mo-phong-eager-vs-cooperative-rebalance.mjs</code>. Quan sát Eager tụt về <code>0 bản ghi/tick</code> vì thu hồi cả <code>12/12</code> partition (<code>đổi chủ=6</code>), trong khi Cooperative chỉ thu hồi <code>3/12</code> partition (<code>P3, P7, P11</code>), giữ nguyên <code>9/12</code> partition chạy ở <code>90 bản ghi/tick</code> và xử lý nhiều hơn <code>+180 bản ghi</code> trong cùng 6 tick!</li>
    <li><strong>Tự tìm đúng điểm gãy của <code>max.poll.records</code> (Demo 2):</strong> Chạy <code>node chay/kafka-3-4-rebalance/02-mo-phong-bi-da-max-poll-interval.mjs</code> (mặc định <code>50</code>), rồi thử ngay trên ngưỡng 375 bằng <code>FIXED_MAX_POLL_RECORDS=400 node chay/kafka-3-4-rebalance/02-mo-phong-bi-da-max-poll-interval.mjs</code> và dưới ngưỡng bằng <code>FIXED_MAX_POLL_RECORDS=100 node chay/kafka-3-4-rebalance/02-mo-phong-bi-da-max-poll-interval.mjs</code>. Kiểm chứng mốc <code>400</code> bùng thành Bão Rebalance (<code>thời gian/lô=320000ms</code>, <code>committed=0/1000</code>, <code>bị đá/rebalance=3</code>, <code>CommitFailedException=3</code>, <code>xử lý trùng vô ích=1200</code>), còn mốc <code>100</code> chạy sạch (<code>thời gian/lô=80000ms</code>, <code>committed=1000/1000</code>, <code>lag=0</code>, <code>bị đá/rebalance=0</code>)!</li>
    <li><strong>Làm vỡ Static Membership khi restart vượt <code>session.timeout.ms</code> (Demo 3):</strong> Chạy <code>node chay/kafka-3-4-rebalance/03-mo-phong-static-membership-rolling-deploy.mjs</code> (mặc định <code>RESTART_SEC=15</code>), rồi chạy lại với <code>RESTART_SEC=60 node chay/kafka-3-4-rebalance/03-mo-phong-static-membership-rolling-deploy.mjs</code>. Tận mắt thấy Static Membership nhảy vọt từ <code>số lần rebalance=0</code> lên lại <code>số lần rebalance=8 | lượt đổi chủ partition=16</code> ngay khi thời gian restart vượt mốc <code>45s</code>!</li>
    <li><strong>(Tuỳ chọn trên Docker Kafka 4.4.0 Bài 0.2 ở máy bạn):</strong> Tạo topic <code>labflow.invoices</code> có 4 partition, bật hai console consumer chung nhóm <code>labflow.invoices.v1</code>, soi cột <code>STATE</code> và <code>ASSIGNMENT-STRATEGY</code> bằng <code>kafka-consumer-groups.sh --describe --group labflow.invoices.v1 --state</code> và <code>--members --verbose</code>, rồi bấm <code>Ctrl+C</code> tắt một consumer để quan sát consumer còn lại tiếp quản trọn cả 4 partition.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba tệp mô phỏng chạy sạch trên máy bạn; Demo 1 với <code>PARTITIONS=12</code> in <code>bị thu hồi lúc rebalance=3/12 | đổi chủ=3 | thông lượng thấp nhất=90 bản ghi/tick | tổng xử lý=660</code> cho Cooperative và hơn Eager <code>+180 bản ghi</code>; Demo 2 với <code>FIXED_MAX_POLL_RECORDS=400</code> in <code>committed=0/1000 | lag=1000 | bị đá/rebalance=3 | CommitFailedException=3 | xử lý trùng vô ích=1200</code> còn với <code>100</code> in <code>committed=1000/1000 | lag=0 | bị đá/rebalance=0</code>; và Demo 3 với <code>RESTART_SEC=60</code> in <code>TỔNG KẾT Static : số lần rebalance=8 | lượt đổi chủ partition=16</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Rebalance (Chia lại partition trong nhóm)</span><span class="v">Quá trình phân bổ lại quyền sở hữu partition giữa các thành viên Consumer Group khi có người vào/ra, sập/treo hoặc đổi số partition.</span></div>
  <div class="kv"><span class="k">Eager Rebalance (Rebalance háo hức / Stop-the-World)</span><span class="v">Giao thức cũ buộc mọi thành viên thu hồi 100% partition và dừng đọc hoàn toàn cho tới khi chia xong.</span></div>
  <div class="kv"><span class="k"><code>CooperativeStickyAssignor</code> (Hợp tác bám dính — KIP-429)</span><span class="v">Giao thức rebalance tăng dần (Kafka 2.4+) chỉ thu hồi số ít partition đổi chủ; các partition còn lại vẫn đọc liên tục.</span></div>
  <div class="kv"><span class="k"><code>group.protocol=consumer</code> (Giao thức KIP-848)</span><span class="v">Giao thức rebalance thế hệ mới (GA từ Kafka 4.0) đưa việc phân chia lên Group Coordinator trên broker và bỏ hàng rào đồng bộ toàn nhóm.</span></div>
  <div class="kv"><span class="k"><code>session.timeout.ms</code> &amp; <code>heartbeat.interval.ms</code> (Hạn phiên &amp; nhịp tim)</span><span class="v">Đồng hồ sống 1 (mặc định <code>45000</code> ms / <code>3000</code> ms): luồng heartbeat nền phát hiện consumer sập hẳn hoặc đứt mạng.</span></div>
  <div class="kv"><span class="k"><code>max.poll.interval.ms</code> &amp; <code>max.poll.records</code> (Hạn vòng poll &amp; cỡ lô)</span><span class="v">Đồng hồ sống 2 (mặc định <code>300000</code> ms / <code>500</code>): thời gian tối đa giữa hai lần <code>poll()</code>; vượt quá sẽ bị đá và nổ <code>CommitFailedException</code>.</span></div>
  <div class="kv"><span class="k">Static Group Membership (<code>group.instance.id</code> — Thành viên tĩnh)</span><span class="v">Định danh cố định (KIP-345, Kafka 2.3+) cho phép pod restart ngắn quay lại trong hạn <code>session.timeout.ms</code> với 0 lần rebalance.</span></div>
  <div class="kv"><span class="k"><code>onPartitionsRevoked</code> vs. <code>onPartitionsLost</code> (Thu hồi êm vs. Mất bất thường)</span><span class="v"><code>Revoked</code> = bàn giao bình thường (nên <code>commitSync()</code>); <code>Lost</code> = đã bị đá bất thường (không commit, chỉ dọn state RAM).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Eager rebalance</strong> đóng băng 100% partition của cả nhóm (Stop-the-World); hãy dùng <strong><code>CooperativeStickyAssignor</code></strong> (KIP-429 — nâng cấp 2 đợt với nhóm đang chạy) hoặc bật <strong><code>group.protocol=consumer</code></strong> (KIP-848, GA từ Kafka 4.0) để các partition không đổi chủ đọc xuyên suốt.</li>
  <li>Mỗi Java Kafka consumer có <strong>hai đồng hồ sống riêng biệt</strong>: <code>session.timeout.ms</code> / <code>heartbeat.interval.ms</code> (45 s / 3 s, bắt tiến trình chết) và <code>max.poll.interval.ms</code> (5 phút, do luồng heartbeat phía client canh ở chế độ classic để bắt vòng lặp <code>poll()</code> bị treo/chậm). Trên Node.js (KafkaJS), <strong>không có timer heartbeat chạy nền</strong> — nhịp tim chỉ gửi từ vòng xử lý hoặc lời gọi <code>heartbeat()</code>, nên cả I/O <code>await</code> chậm (&gt; <code>sessionTimeout</code>, mặc định 30 s) lẫn CPU chặn đều làm hết phiên (và KafkaJS không có <code>max.poll.interval.ms</code>, cooperative-sticky, static membership hay KIP-848).</li>
  <li>Xử lý một lô <code>max.poll.records</code> (mặc định <code>500</code>) lâu quá <code>max.poll.interval.ms</code> sẽ làm consumer bị đá, nổ <strong><code>CommitFailedException</code></strong> và tạo vòng lặp <strong>Bão Rebalance</strong> — cách chữa đúng là hạ <code>max.poll.records</code> và đặt timeout I/O chặt, không kéo mù quáng <code>max.poll.interval.ms</code>.</li>
  <li><strong>Static Group Membership</strong> (<code>group.instance.id</code>, KIP-345) triệt tiêu sóng rebalance khi rolling deploy nếu thời gian restart nhỏ hơn <code>session.timeout.ms</code> — dù các partition của riêng pod đang restart vẫn tạm đứng và tăng lag tới khi pod quay lại; tuyệt đối không đặt trùng ID trên hai pod chạy song song (<code>FencedInstanceIdException</code>) và không kéo <code>session.timeout.ms</code> quá dài kẻo chậm phát hiện pod chết thật.</li>
  <li>Trong <code>ConsumerRebalanceListener</code>, commit các offset đã xong ở <strong><code>onPartitionsRevoked()</code></strong> lúc bàn giao êm, chỉ dọn RAM ở <strong><code>onPartitionsLost()</code></strong> khi mất bất thường — và luôn bắt <code>SIGTERM</code> để gọi <code>close()</code> / <code>disconnect()</code> sạch sẽ.</li>
  <li>Bước tiếp theo: ghép trọn toàn bộ Chương 3 trong <a href="/courses/kafka/learn?lessonSlug=kafka-3-5-lab">Bài 3.5 — 🧪 Lab chương 3 + 🛠 Mốc dự án 3</a>, rồi sang <a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Chương 4</a> để xây consumer idempotent và xử lý retry/DLQ bài bản.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Cấu hình Consumer &amp; Giao thức Rebalance</span><span class="lc-sub">Tài liệu gốc về <code>max.poll.interval.ms</code>, <code>session.timeout.ms</code>, <code>group.instance.id</code>, <code>CooperativeStickyAssignor</code> và giao thức KIP-848 <code>group.protocol=consumer</code> trên Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Tự động khởi động lại Kafka consumer bị kẹt (24/01/2023)</span><span class="lc-sub">Câu chuyện production thật về lý do kiểm tra sống trên Kubernetes cần theo dõi tiến độ committed offset/lag thay vì chỉ kiểm kết nối tới broker dễ bỏ sót consumer bị kẹt.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức KafkaJS — Cấu hình Consumer &amp; Sự kiện Rebalance</span><span class="lc-sub">Hướng dẫn API Node.js cho <code>sessionTimeout</code>, <code>heartbeatInterval</code>, <code>rebalanceTimeout</code>, gọi <code>heartbeat()</code> trong <code>eachBatch</code> và lắng nghe sự kiện rebalance.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka Client cho JavaScript (<code>@confluentinc/kafka-javascript</code>)</span><span class="lc-sub">Kho GitHub và tài liệu chính thức của client Node.js bọc <code>librdkafka</code> (API tương thích KafkaJS) khi bạn cần tính năng KafkaJS chưa hỗ trợ như cooperative-sticky hoặc static membership.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Spring for Apache Kafka — Rebalance Listener &amp; Cấu hình Container</span><span class="lc-sub">Tham khảo chuẩn về <code>ConsumerAwareRebalanceListener</code> và cấu hình các tham số Consumer Group trong Spring Boot.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — 🧪 Lab 3: Audit LabFlow's Event Consumers & Project Milestone 3|||3.5 — 🧪 Lab 3: Kiểm toán Consumer LabFlow & Mốc dự án 3",
      slug: "kafka-3-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 3 (poll loop, Deserializer và auto.offset.reset, Consumer Group và Assignor, commit offset thủ công theo quy tắc +1 và mẫu Hybrid, Cooperative Rebalance và Static Membership) kèm hướng dẫn hoàn thành Mốc dự án 3.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.5 · Lab &amp; Project Milestone 3</span>
<h2>Lab 3: Audit LabFlow's Event Consumers — and Build Your Notification Consumer Group with Lag Monitoring (Milestone 3)</h2>
<p class="lead">Understanding <code>poll()</code>, Consumer Groups, manual commits, and cooperative rebalancing one lesson at a time is only half the battle — real production incidents explode where all four consumer layers intersect. In this Chapter 3 capstone lab, you take a production-style rescue ticket (<strong>Ticket LF-301</strong>) on <strong>LabFlow</strong>, repair all four broken Consumer layers inside a runnable pure-Node.js simulation, and ship a resilient Notification Consumer Group with per-partition lag measurement to complete <strong>Project Milestone 3</strong> for your registered capstone theme.</p>

<div class="callout ok">
  <p>↪ Covered previously in <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3</a> (Redis Streams consumer groups), <a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Redis 8.4</a> (claiming stuck entries &amp; dead letters), <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Background Jobs 2.3</a> (stalled workers), <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Background Jobs 3.1</a> (at-least-once delivery), and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a> (misconfigured liveness probes restarting healthy pods): we do not re-teach Redis PEL/<code>XAUTOCLAIM</code> or BullMQ lock timeouts here. This lab integrates the four Apache Kafka Consumer pillars from <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">3.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">3.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">3.3</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">3.4</a> into one end-to-end engineering rescue and Project Milestone 3 deliverable.</p>
</div>

<h3>1. Scenario &amp; real-world ticket (Ticket LF-301)</h3>
<p>Semester lab registration has just opened on <strong>LabFlow</strong>. Your Milestone 2 Producer (<a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2.5</a>) is cleanly publishing key-ordered booking lifecycle events to <code>labflow.bookings</code> (<code>6</code> partitions, <code>RF=3</code>, <code>min.insync.replicas=2</code>). Now two downstream services must consume that log: a <strong>Notification Service</strong> (<code>labflow-notify-cg</code>) that sends students booking confirmations, and an <strong>Analytics Service</strong> (<code>labflow-analytics-cg</code>) that computes room utilization. Think of a Kafka Consumer Group as a <strong>university mailroom delivery team reading a 6-volume shift logbook</strong>: each clerk opens sealed envelopes (<em>Deserializer</em>) from a starting bookmark (<em>auto.offset.reset</em>), owns exclusive volumes without fighting over the same book (<em>Consumer Group &amp; Assignor</em>), moves the paperclip to the <em>next</em> line only after delivering the letter (<em>Manual Commit &amp; Hybrid Shutdown</em>), and hands off volumes smoothly during shift changes without freezing the entire floor (<em>Cooperative Rebalance &amp; Static Membership</em>). During load testing, a rushed consumer configuration broke all four stations at once:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Station 1 · 3.1</span>
    <span class="lz-t">Poll, Reset &amp; Poison Pill</span>
    <span class="lz-d">Sharing one consumer across threads throws <code>ConcurrentModificationException</code>, <code>latest</code> skips 12 pre-existing bookings, an unguarded corrupt JSON traps the loop, and abrupt exit waits 45 s.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 2 · 3.2</span>
    <span class="lz-t">Group, Scale &amp; Assignor</span>
    <span class="lz-d"><code>9</code> consumers on <code>6</code> partitions leave <code>3</code> pods idle, <code>RangeAssignor</code> skews multi-topic loads, and Analytics accidentally copied Notify's <code>group.id</code> — silently dropping half of every service's events while <code>lag=0</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 3 · 3.3</span>
    <span class="lz-t">Offset Commit &amp; Hybrid</span>
    <span class="lz-d">Auto-commit loses queued records on crash, committing before processing loses <code>2</code> more, off-by-one replays the last record, and async-only shutdown drops the final commit on a transient blip.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 4 · 3.4</span>
    <span class="lz-t">Rebalance &amp; Static ID</span>
    <span class="lz-d">Eager rebalance freezes <code>8/8</code> partitions, <code>500 × 800 ms</code> blows past <code>max.poll.interval.ms</code> causing <code>CommitFailedException</code>, and dynamic rolling deploys trigger <code>8</code> unnecessary rebalances.</span>
  </div>
</div>

<p><strong>Your Ticket LF-301 requirements (numbered):</strong></p>
<ol>
  <li><strong>Requirement 1 (Lesson 3.1 — Single-Threaded Poll Loop, <code>auto.offset.reset</code>, Poison Pill &amp; <code>wakeup()</code> — 2.0 pts):</strong> Enforce one poll thread per consumer (no <code>ConcurrentModificationException</code>), start the brand-new consumer group from offset <code>0</code> so <code>0</code> historical records are missed (while confirming an existing committed group stays at offset <code>8</code>), isolate the corrupt Poison Pill at <code>P0@4</code> to a Dead-Letter Topic (<code>DLT</code>) and advance past it so all <code>11/11</code> valid records behind High Watermark (<code>HW=12</code>) process with <code>0</code> stuck rounds and <code>0</code> lag, and shut down cleanly with <code>wakeup()</code> + <code>close()</code> so <code>LeaveGroup</code> wait drops from <code>45000 ms</code> to <code>0 ms</code>.</li>
  <li><strong>Requirement 2 (Lesson 3.2 — Consumer Group Ceiling, Assignor &amp; Independent Groups — 2.0 pts):</strong> Size <code>labflow-notify-cg</code> for <code>6</code> partitions so <code>0</code> consumers sit <code>IDLE</code> while meeting the <code>&lt;= 4</code> tick drain SLA (remember: the slowest consumer sets group drain time), pick an assignor that balances <code>3</code> topics × <code>4</code> partitions with <code>0</code> skew and moves <code>&lt;= 4</code> partitions when one consumer leaves, and give Analytics its own distinct <code>group.id</code> so both Notify and Analytics receive <code>24/24</code> events independently.</li>
  <li><strong>Requirement 3 (Lesson 3.3 — Manual After-Batch Commit, <code>+1</code> Rule &amp; Hybrid Revoke/Close — 2.0 pts):</strong> Turn <code>enable.auto.commit</code> off (<code>0</code> auto-commit losses), commit <strong>after</strong> processing each batch (<code>0</code> lost records on mid-batch crash while keeping commit RPCs <code>&lt;= 4</code> — accepting at-least-once replay of <code>2</code> records that Chapter 4 deduplicates), commit <code>lastOffset + 1</code> (<code>0</code> off-by-one replays), and enforce synchronous <code>commitSync()</code> on partition revoke/shutdown so transient blips cause <code>0</code> shutdown replays.</li>
  <li><strong>Requirement 4 (Lesson 3.4 — Cooperative Rebalance, <code>max.poll.interval.ms</code> &amp; Static Membership — 2.0 pts):</strong> Switch off Eager Stop-the-World to <code>cooperative-sticky</code> (or Kafka 4.0+ <code>consumer</code> / KIP-848) so scaling revokes only <code>2/8</code> partitions and keeps minimum throughput at <code>60</code> records/tick, lower <code>max.poll.records</code> so batch processing stays under <code>max.poll.interval.ms</code> (<code>0</code> kicks, <code>0</code> <code>CommitFailedException</code>), and enable KIP-345 Static Group Membership with <strong>unique</strong> <code>group.instance.id</code> per pod and a bounded <code>session.timeout.ms</code> so rolling deploys trigger <code>0</code> rebalances and <code>0</code> fencing errors. <em>LabFlow engineering guardrails:</em> Kafka allows inflating <code>max.poll.interval.ms</code> and <code>session.timeout.ms</code> much higher, but Check 4 enforces <code>maxPollIntervalMs &lt;= 300000</code> and <code>30000 &lt;= sessionTimeoutMs &lt;= 60000</code> so you fix batch size instead of hiding a dead consumer for 10 minutes.</li>
  <li><strong>Requirement 5 (Project Milestone 3 — Notification Consumer Group &amp; Lag Dashboard — 2.0 pts):</strong> Build (or adapt) the Milestone 3 Notification Consumer Group + independent Analytics group for your registered capstone theme with DLT poison-pill isolation, per-partition lag reporting (distinguishing High Watermark from unreplicated Leader LEO), Cloudflare-style offset-progress health status, <code>docs/milestone-3-consumer-spec.md</code>, real CLI verification proof against your local Kafka 4.4.0 stack, and Git tag <code>milestone-3</code>.</li>
</ol>

<h3>2. Starter code — run now to see all 4 FAIL checks</h3>
<p>Open (or copy) <code>chay/kafka-3-5-lab/01-khoi-dau-lab-3.mjs</code> and run it with pure Node.js (Node 22+, zero npm packages). This is a <strong>simulation</strong> of Apache Kafka Consumer internals (not a real Kafka broker). Edit <strong>only the 4 <code>TODO</code> configuration blocks</strong> at the top — do not alter the grading harness below them:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-5-lab/01-khoi-dau-lab-3.mjs</span>
<span class="tok-comment">// Pure Node.js SIMULATION (zero npm packages, not a real Kafka broker).</span>
<span class="tok-comment">// Context: Ticket LF-301 — Audit &amp; rescue LabFlow's Chapter 3 Consumer layer (3.1 -&gt; 3.4).</span>
<span class="tok-comment">// Edit ONLY the 4 TODO blocks until all 4 checks print PASS (8.0/8.0 code pts).</span>

<span class="tok-comment">// TODO 1 (Lesson 3.1 — Poll loop, Deserializer, auto.offset.reset &amp; Graceful wakeup):</span>
const BASIC_CONSUMER_CONFIG = {
  autoOffsetReset: 'latest',          <span class="tok-comment">// Options: 'latest' | 'earliest' | 'none'</span>
  poisonPillPolicy: 'rethrow-stuck',  <span class="tok-comment">// Options: 'rethrow-stuck' | 'dlt-and-seek'</span>
  multiThreadPoll: true,              <span class="tok-comment">// true = calling poll() from 2 threads on one KafkaConsumer</span>
  gracefulWakeupClose: false,         <span class="tok-comment">// false = abrupt exit without wakeup() + close() / LeaveGroup</span>
};

<span class="tok-comment">// TODO 2 (Lesson 3.2 — Consumer Group, Assignor &amp; Independent Groups):</span>
const GROUP_CONFIG = {
  partitions: 6,                      <span class="tok-comment">// Keep 6 partitions for labflow.bookings</span>
  notifyConsumers: 9,                 <span class="tok-comment">// Number of consumers in labflow-notify-cg</span>
  assignmentStrategy: 'range',        <span class="tok-comment">// Options: 'range' | 'round-robin' | 'cooperative-sticky'</span>
  analyticsGroupId: 'labflow-notify-cg', <span class="tok-comment">// group.id of the Analytics service</span>
};

<span class="tok-comment">// TODO 3 (Lesson 3.3 — Manual Commit, +1 Rule &amp; Hybrid Pattern):</span>
const COMMIT_CONFIG = {
  enableAutoCommit: true,             <span class="tok-comment">// true = timer auto-commits every 5000ms inside poll()</span>
  commitTiming: 'before-process',     <span class="tok-comment">// Options: 'before-process' | 'after-batch' | 'after-each-record'</span>
  commitNextOffsetPlusOne: false,     <span class="tok-comment">// false = commits lastOffset instead of lastOffset + 1</span>
  syncCommitOnRevokeAndClose: false,  <span class="tok-comment">// false = commitAsync() only (no retry) on revoke/close</span>
};

<span class="tok-comment">// TODO 4 (Lesson 3.4 — Rebalance, max.poll.interval.ms &amp; Static Membership):</span>
const REBALANCE_CONFIG = {
  rebalanceProtocol: 'eager',         <span class="tok-comment">// Options: 'eager' | 'cooperative-sticky' | 'consumer'</span>
  maxPollRecords: 500,                <span class="tok-comment">// Kafka 4.x default = 500 (but each record takes 800ms!)</span>
  maxPollIntervalMs: 300000,          <span class="tok-comment">// Kafka 4.x default = 300000ms (LabFlow guardrail &lt;= 300000)</span>
  staticGroupInstanceId: false,       <span class="tok-comment">// false = dynamic membership (sends LeaveGroup on restart)</span>
  uniqueInstanceIds: false,           <span class="tok-comment">// false = 2 pods reuse the same group.instance.id</span>
  sessionTimeoutMs: 45000,            <span class="tok-comment">// Kafka 4.x default = 45000ms (LabFlow guardrail 30000..60000)</span>
};

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// SIMULATION &amp; AUTO-GRADER HARNESS (do not modify below)</span>
<span class="tok-comment">// ============================================================================</span>
function runCheck1() {
  <span class="tok-comment">// Partition P0 has 14 records (0..13), High Watermark = 12 (records 12..13 not yet in full ISR).</span>
  <span class="tok-comment">// Offset 4 is a Poison Pill (corrupt JSON that fails deserialization).</span>
  const highWatermark = 12;
  const poisonOffset = 4;
  const log = Array.from({ length: 14 }, (_, offset) =&gt; ({
    offset,
    raw: offset === poisonOffset
      ? '{corrupt-json'
      : JSON.stringify({ bookingId: &#96;BK-&#36;{String(100 + offset)}&#96;, step: 'BOOKING_CONFIRMED' }),
  }));

  const threadError = BASIC_CONSUMER_CONFIG.multiThreadPoll
    ? 'ConcurrentModificationException'
    : 'none';

  <span class="tok-comment">// Brand-new group has no committed offset -&gt; auto.offset.reset activates</span>
  let pos = BASIC_CONSUMER_CONFIG.autoOffsetReset === 'earliest'
    ? 0
    : BASIC_CONSUMER_CONFIG.autoOffsetReset === 'latest'
      ? highWatermark
      : -1;

  let validProcessed = 0;
  let dltRouted = 0;
  let stuckPolls = 0;
  let missingHistory = 0;

  if (pos === -1) {
    missingHistory = highWatermark;
  } else {
    missingHistory = pos;
    let pollRounds = 0;
    while (pos &lt; highWatermark &amp;&amp; pollRounds &lt; 5) {
      pollRounds++;
      const batch = log.slice(pos, Math.min(pos + 4, highWatermark));
      for (const rec of batch) {
        try {
          JSON.parse(rec.raw);
          validProcessed++;
          pos = rec.offset + 1;
        } catch {
          if (BASIC_CONSUMER_CONFIG.poisonPillPolicy === 'dlt-and-seek') {
            dltRouted++;
            pos = rec.offset + 1;
          } else {
            stuckPolls++;
            break;
          }
        }
      }
    }
  }

  <span class="tok-comment">// Golden Rule: an existing group with committed=8 is NOT rewound even when auto.offset.reset='earliest'</span>
  const existingGroupCommitted = 8;
  const existingGroupStart = existingGroupCommitted;
  const shutdownWaitMs = BASIC_CONSUMER_CONFIG.gracefulWakeupClose ? 0 : 45000;
  const finalLag = pos === -1 ? highWatermark : highWatermark - pos;

  const pass =
    threadError === 'none' &amp;&amp;
    missingHistory === 0 &amp;&amp;
    validProcessed === 11 &amp;&amp;
    dltRouted === 1 &amp;&amp;
    stuckPolls === 0 &amp;&amp;
    finalLag === 0 &amp;&amp;
    existingGroupStart === 8 &amp;&amp;
    shutdownWaitMs === 0;

  return {
    pass,
    detail: &#96;lỗi đa luồng=&#36;{threadError} | bỏ sót lịch sử=&#36;{missingHistory} | hợp lệ=&#36;{validProcessed}/11 | DLT=&#36;{dltRouted} | vòng kẹt=&#36;{stuckPolls} | lag cuối=&#36;{finalLag} | chờ LeaveGroup=&#36;{shutdownWaitMs}ms&#96;,
  };
}

function assignRange(topics, partitionsPerTopic, members) {
  const out = Object.fromEntries(members.map((m) =&gt; [m, []]));
  for (const t of topics) {
    const base = Math.floor(partitionsPerTopic / members.length);
    const rem = partitionsPerTopic % members.length;
    let cursor = 0;
    members.forEach((m, idx) =&gt; {
      const take = base + (idx &lt; rem ? 1 : 0);
      for (let k = 0; k &lt; take; k++) out[m].push(&#96;&#36;{t}:&#36;{cursor++}&#96;);
    });
  }
  return out;
}

function assignRoundRobin(topics, partitionsPerTopic, members) {
  const out = Object.fromEntries(members.map((m) =&gt; [m, []]));
  const all = [];
  for (const t of topics) for (let p = 0; p &lt; partitionsPerTopic; p++) all.push(&#96;&#36;{t}:&#36;{p}&#96;);
  all.forEach((tp, i) =&gt; out[members[i % members.length]].push(tp));
  return out;
}

function assignSticky(topics, partitionsPerTopic, members, prevOwner) {
  const out = Object.fromEntries(members.map((m) =&gt; [m, []]));
  const all = [];
  for (const t of topics) for (let p = 0; p &lt; partitionsPerTopic; p++) all.push(&#96;&#36;{t}:&#36;{p}&#96;);
  const maxPer = Math.ceil(all.length / members.length);
  const unassigned = [];
  for (const tp of all) {
    const owner = prevOwner.get(tp);
    if (owner &amp;&amp; out[owner] &amp;&amp; out[owner].length &lt; maxPer) out[owner].push(tp);
    else unassigned.push(tp);
  }
  for (const tp of unassigned) {
    members.sort((a, b) =&gt; out[a].length - out[b].length);
    out[members[0]].push(tp);
  }
  return out;
}

function runCheck2() {
  const P = GROUP_CONFIG.partitions;
  const C = Math.max(1, GROUP_CONFIG.notifyConsumers);
  const active = Math.min(P, C);
  const idleConsumers = Math.max(0, C - P);

  <span class="tok-comment">// 120 events evenly across 6 partitions (20/partition), each consumer handles 5 events/tick</span>
  const maxPartitionsPerConsumer = Math.ceil(P / active);
  const drainTicks = Math.ceil((maxPartitionsPerConsumer * 20) / 5);

  <span class="tok-comment">// Assignor audit on 3 topics x 4 partitions = 12 partitions across 3 consumers (c1, c2, c3 -&gt; c3 leaves)</span>
  const topics = ['labflow.bookings', 'labflow.devices', 'labflow.alerts'];
  const members3 = ['c1', 'c2', 'c3'];
  const members2 = ['c1', 'c2'];
  const strat = GROUP_CONFIG.assignmentStrategy;

  const plan3 = strat === 'range'
    ? assignRange(topics, 4, members3)
    : strat === 'round-robin'
      ? assignRoundRobin(topics, 4, members3)
      : assignSticky(topics, 4, members3, new Map());

  const counts3 = members3.map((m) =&gt; plan3[m].length);
  const skew3 = Math.max(...counts3) - Math.min(...counts3);

  const owner3 = new Map();
  for (const m of members3) for (const tp of plan3[m]) owner3.set(tp, m);

  const plan2 = strat === 'range'
    ? assignRange(topics, 4, members2)
    : strat === 'round-robin'
      ? assignRoundRobin(topics, 4, members2)
      : assignSticky(topics, 4, members2, owner3);

  let movedOnLeave = 0;
  for (const m of members2) {
    for (const tp of plan2[m]) if (owner3.get(tp) !== m) movedOnLeave++;
  }

  <span class="tok-comment">// Independent groups check on 24 events (6 partitions x 4 records)</span>
  const sameGroupBug = GROUP_CONFIG.analyticsGroupId === 'labflow-notify-cg' || !GROUP_CONFIG.analyticsGroupId;
  const notifyGot = sameGroupBug ? 12 : 24;
  const analyticsGot = sameGroupBug ? 12 : 24;

  const pass =
    P === 6 &amp;&amp;
    idleConsumers === 0 &amp;&amp;
    drainTicks &lt;= 4 &amp;&amp;
    skew3 === 0 &amp;&amp;
    movedOnLeave &lt;= 4 &amp;&amp;
    notifyGot === 24 &amp;&amp;
    analyticsGot === 24;

  return {
    pass,
    detail: &#96;consumer thừa(IDLE)=&#36;{idleConsumers} | drain=&#36;{drainTicks} tick (chuẩn &lt;=4) | lệch Assignor=&#36;{skew3} (đổi chủ khi rời=&#36;{movedOnLeave}) | Notify=&#36;{notifyGot}/24, Analytics=&#36;{analyticsGot}/24&#96;,
  };
}

function runCheck3() {
  <span class="tok-comment">// 1) Auto-commit with async worker queue: poll 0..5 -&gt; offload -&gt; next poll commits 6 while 3..5 are still in RAM -&gt; crash</span>
  const autoCommitLost = COMMIT_CONFIG.enableAutoCommit ? 3 : 0;

  <span class="tok-comment">// 2) Manual commit on 12 records (3 batches x 4), pod crashes after finishing offsets 4 and 5 of batch [4,5,6,7]</span>
  let manualLost = 0;
  let crashReplays = 0;
  let commitRpc = 0;
  if (COMMIT_CONFIG.commitTiming === 'before-process') {
    manualLost = 2;
    crashReplays = 0;
    commitRpc = 3;
  } else if (COMMIT_CONFIG.commitTiming === 'after-batch') {
    manualLost = 0;
    crashReplays = 2;
    commitRpc = 3;
  } else {
    manualLost = 0;
    crashReplays = 1;
    commitRpc = 12;
  }

  <span class="tok-comment">// 3) Next-offset (+1) rule: after processing offset 11, committed offset must be 12</span>
  const committedAfter11 = COMMIT_CONFIG.commitNextOffsetPlusOne ? 12 : 11;
  const offByOneReplay = committedAfter11 === 12 ? 0 : 1;

  <span class="tok-comment">// 4) Revoke / graceful shutdown hits 1 transient broker blip on final batch (4 records)</span>
  const shutdownReplays = COMMIT_CONFIG.syncCommitOnRevokeAndClose ? 0 : 4;

  const pass =
    autoCommitLost === 0 &amp;&amp;
    manualLost === 0 &amp;&amp;
    commitRpc &lt;= 4 &amp;&amp;
    offByOneReplay === 0 &amp;&amp;
    shutdownReplays === 0;

  return {
    pass,
    detail: &#96;mất do auto-commit=&#36;{autoCommitLost} | mất khi sập=&#36;{manualLost} | RPC commit=&#36;{commitRpc} (trùng at-least-once khi sập=&#36;{crashReplays}) | lệch off-by-one=&#36;{offByOneReplay} | trùng khi revoke/tắt=&#36;{shutdownReplays}&#96;,
  };
}

function runCheck4() {
  const proto = REBALANCE_CONFIG.rebalanceProtocol;
  const isCooperativeOrNextGen = proto === 'cooperative-sticky' || proto === 'consumer';
  <span class="tok-comment">// 8 partitions, adding a 4th consumer (only 2/8 partitions need to move)</span>
  const revokedOnScale = isCooperativeOrNextGen ? 2 : 8;
  const minThroughput = isCooperativeOrNextGen ? 60 : 0;

  <span class="tok-comment">// Each record takes 800ms to process, 400 total records</span>
  const msPerRecord = 800;
  const batchMs = REBALANCE_CONFIG.maxPollRecords * msPerRecord;
  const pollPolicyValid =
    REBALANCE_CONFIG.maxPollRecords &gt;= 1 &amp;&amp;
    REBALANCE_CONFIG.maxPollIntervalMs &lt;= 300000;

  const kickedOut = !pollPolicyValid || batchMs &gt; REBALANCE_CONFIG.maxPollIntervalMs ? 3 : 0;
  const commitFailed = kickedOut;
  const committedRecords = kickedOut === 0 ? 400 : 0;

  <span class="tok-comment">// Rolling deploy of 4 pods, each pod restarts in 15s (15000ms)</span>
  const restartMs = 15000;
  const sessionValid =
    REBALANCE_CONFIG.sessionTimeoutMs &gt;= 30000 &amp;&amp;
    REBALANCE_CONFIG.sessionTimeoutMs &lt;= 60000;

  let deployRebalances = 8;
  let fencedErrors = 0;
  if (REBALANCE_CONFIG.staticGroupInstanceId) {
    if (!REBALANCE_CONFIG.uniqueInstanceIds) {
      fencedErrors = 2;
      deployRebalances = 4;
    } else if (restartMs &lt; REBALANCE_CONFIG.sessionTimeoutMs) {
      deployRebalances = 0;
    }
  }

  const pass =
    isCooperativeOrNextGen &amp;&amp;
    minThroughput &gt;= 60 &amp;&amp;
    pollPolicyValid &amp;&amp;
    kickedOut === 0 &amp;&amp;
    commitFailed === 0 &amp;&amp;
    committedRecords === 400 &amp;&amp;
    sessionValid &amp;&amp;
    fencedErrors === 0 &amp;&amp;
    deployRebalances === 0;

  return {
    pass,
    detail: &#96;thu hồi lúc scale=&#36;{revokedOnScale}/8 (min thông lượng=&#36;{minThroughput}/tick) | lô=&#36;{batchMs}ms/&#36;{REBALANCE_CONFIG.maxPollIntervalMs}ms (bị đá=&#36;{kickedOut}, CommitFailed=&#36;{commitFailed}) | rolling deploy rebalance=&#36;{deployRebalances} (fenced=&#36;{fencedErrors})&#96;,
  };
}

function main() {
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log('=== Lab 3 (Khởi đầu): Kiểm toán tầng Consumer LabFlow Chương 3 (Ticket LF-301) ===&#92;n');
  const checks = [
    ['Kiểm tra 1 (Bài 3.1 — Poll loop, Deserializer, Reset &amp; Tắt êm)', runCheck1()],
    ['Kiểm tra 2 (Bài 3.2 — Consumer Group, Assignor &amp; Nhóm độc lập)', runCheck2()],
    ['Kiểm tra 3 (Bài 3.3 — Commit thủ công, +1 &amp; Mẫu Hybrid)', runCheck3()],
    ['Kiểm tra 4 (Bài 3.4 — Rebalance, max.poll.interval &amp; Static ID)', runCheck4()],
  ];
  let passed = 0;
  for (const [label, res] of checks) {
    if (res.pass) passed++;
    console.log(&#96;[&#36;{res.pass ? 'PASS' : 'FAIL'}] &#36;{label}&#96;);
    console.log(&#96;       &#36;{res.detail}&#96;);
  }
  console.log(&#96;&#92;nTỔNG KẾT LAB 3: &#36;{passed}/4 kiểm tra ĐẠT (&#36;{(passed * 2.0).toFixed(1)}/8.0 điểm phần mã; cộng 2.0 điểm Mốc 3 = 10.0)&#96;);
}
main();</code></pre>

<p>Real output on the authoring machine (<code>macOS arm64, Node v26.8.1</code>; all numbers are deterministic and will match on your machine):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 3 (Khởi đầu): Kiểm toán tầng Consumer LabFlow Chương 3 (Ticket LF-301) ===

[FAIL] Kiểm tra 1 (Bài 3.1 — Poll loop, Deserializer, Reset &amp; Tắt êm)
       lỗi đa luồng=ConcurrentModificationException | bỏ sót lịch sử=12 | hợp lệ=0/11 | DLT=0 | vòng kẹt=0 | lag cuối=0 | chờ LeaveGroup=45000ms
[FAIL] Kiểm tra 2 (Bài 3.2 — Consumer Group, Assignor &amp; Nhóm độc lập)
       consumer thừa(IDLE)=3 | drain=4 tick (chuẩn &lt;=4) | lệch Assignor=3 (đổi chủ khi rời=3) | Notify=12/24, Analytics=12/24
[FAIL] Kiểm tra 3 (Bài 3.3 — Commit thủ công, +1 &amp; Mẫu Hybrid)
       mất do auto-commit=3 | mất khi sập=2 | RPC commit=3 (trùng at-least-once khi sập=0) | lệch off-by-one=1 | trùng khi revoke/tắt=4
[FAIL] Kiểm tra 4 (Bài 3.4 — Rebalance, max.poll.interval &amp; Static ID)
       thu hồi lúc scale=8/8 (min thông lượng=0/tick) | lô=400000ms/300000ms (bị đá=3, CommitFailed=3) | rolling deploy rebalance=8 (fenced=0)

TỔNG KẾT LAB 3: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 3 = 10.0)</div>

<p>Inspect every failing metric like an on-call SRE before touching a single line:</p>
<ul>
  <li><strong>Check 1:</strong> Sharing one consumer instance across two threads triggers <code>ConcurrentModificationException</code>, <code>autoOffsetReset='latest'</code> skips all <code>12</code> pre-existing records behind High Watermark (<code>HW=12</code>), and skipping <code>wakeup()</code> + <code>close()</code> leaves the broker waiting <code>45000 ms</code> (<code>session.timeout.ms</code>) to detect the dead member. <em>Watch the hidden trap:</em> in the starter run <code>vòng kẹt=0</code> only because <code>latest</code> jumped right past offset <code>4</code>! The moment you fix <code>autoOffsetReset='earliest'</code> without fixing <code>poisonPillPolicy</code>, the consumer reads offsets <code>0..3</code> and immediately traps on offset <code>4</code> (<code>hợp lệ=4/11 | vòng kẹt=4 | lag cuối=8</code>).</li>
  <li><strong>Check 2:</strong> Running <code>9</code> consumers on <code>6</code> partitions wastes <code>3</code> idle pods, <code>RangeAssignor</code> assigns <code>6/3/3</code> across 3 topics (<code>lệch Assignor=3</code>), and sharing <code>labflow-notify-cg</code> between Notification and Analytics splits the stream <code>12/24</code> vs <code>12/24</code> silently. <em>Watch the second trap:</em> switching to <code>round-robin</code> removes the skew (<code>0</code>) but still fails because leaving triggers <code>8</code> partition moves (<code>&gt; 4</code>)!</li>
  <li><strong>Check 3:</strong> Leaving <code>enableAutoCommit=true</code> loses <code>3</code> records still sitting in an async worker queue on crash, <code>commitTiming='before-process'</code> loses <code>2</code> more mid-batch, omitting <code>+1</code> causes an off-by-one duplicate on every clean restart, and relying solely on <code>commitAsync()</code> during shutdown replays <code>4</code> records after a single transient broker blip.</li>
  <li><strong>Check 4:</strong> <code>eager</code> freezes all <code>8/8</code> partitions (<code>0</code> records/tick), <code>500 × 800 ms = 400000 ms &gt; 300000 ms</code> kicks the consumer out with <code>CommitFailedException</code>, and dynamic rolling deployment triggers <code>8</code> rebalances across <code>4</code> pods. <em>Watch the third trap:</em> turning on <code>staticGroupInstanceId=true</code> while leaving <code>uniqueInstanceIds=false</code> triggers <code>fenced=2</code> (<code>FencedInstanceIdException</code>)!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming Node.js <code>KafkaJS</code> behaves identically to Apache Kafka's official Java <code>KafkaConsumer</code> for heartbeats, commits, and static membership.</strong> Before applying Java rules verbatim in Node.js, remember three crucial client differences from <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">3.3</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">3.4</a>: (1) Java's <code>KafkaConsumer</code> runs heartbeats on a <em>dedicated background thread</em> (decoupled from <code>poll()</code> until <code>max.poll.interval.ms</code> expires), whereas <code>KafkaJS</code> has <strong>no background heartbeat timer</strong> — both slow <code>await</code> I/O inside <code>eachMessage</code> and CPU blocking on the event loop longer than <code>sessionTimeout</code> will drop the consumer from the group (use <code>eachBatch</code> + periodic <code>await heartbeat()</code> + <code>isStale()</code>); (2) Java defaults to timer-based <code>enable.auto.commit=true</code> (5 s) inside <code>poll()</code>, whereas <code>KafkaJS</code> resolves each <code>eachMessage</code> offset in RAM and commits at the end of the fetched batch (or mid-batch if you configure <code>autoCommitInterval</code> / <code>autoCommitThreshold</code>); and (3) <code>KafkaJS</code> does <strong>not</strong> support KIP-345 Static Group Membership (<code>group.instance.id</code>) — if your Node.js team needs static membership, <code>librdkafka</code>-grade heartbeats, or modern protocol features, evaluate <code>@confluentinc/kafka-javascript</code> and check library maintenance status on GitHub/npm before production.</p></div>

<h3>3. Progressive hints in 3 tiers (try first before reading on)</h3>
<p>Edit a copy of the starter file and fix the TODO blocks yourself first. Open one hint at a time, and only when you are stuck.</p>

<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li><strong>TODO 1:</strong> Never share a single <code>KafkaConsumer</code> across threads. Give a brand-new notification group a reset policy that reads existing records from offset 0 (remembering the Golden Rule: already-committed groups are unaffected), catch permanent deserialization errors into a DLT and advance the offset, and always wake/close cleanly on <code>SIGTERM</code>.</li>
  <li><strong>TODO 2:</strong> On <code>6</code> partitions with <code>20</code> events each at <code>5</code> events/tick, even <code>5</code> consumers leaves one consumer owning <code>2</code> partitions (<code>8</code> ticks) — only matching consumers to partitions hits <code>4</code> ticks with <code>0</code> idle pods. Choose the assignor that achieves zero multi-topic skew <em>and</em> preserves existing partition owners when a member leaves, and never reuse another service's <code>group.id</code>.</li>
  <li><strong>TODO 3:</strong> Turn off background auto-commit, pick the at-least-once batch strategy (zero data loss, low broker commit RPCs — leaving deduplication to Chapter 4), remember Kafka stores the <em>next</em> offset to read (<code>+ 1</code>), and always finish revoke/shutdown with a synchronous retrying commit.</li>
  <li><strong>TODO 4:</strong> Replace Eager rebalance with incremental cooperative (or Kafka 4.0+ server-driven <code>consumer</code>) protocol, cap <code>max.poll.records</code> so one batch finishes comfortably inside <code>max.poll.interval.ms</code> (leaving headroom for network spikes — do not inflate <code>max.poll.interval.ms</code>), and assign every pod a <em>unique</em> static <code>group.instance.id</code> so a 15-second restart stays inside the 45-second <code>session.timeout.ms</code>.</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — settings to use and lessons to reread</strong></summary>
<p>Check 1 comes from <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Lesson 3.1</a>, Check 2 from <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>, Check 3 from <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a> and Check 4 from <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>. The fields map to real Kafka 4.x settings like this:</p>
<table>
  <thead>
    <tr>
      <th>Simulation field (Lab 3)</th>
      <th>Real Kafka 4.x Consumer config / API</th>
      <th>Kafka 4.x default &amp; safe LabFlow rule</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><code>autoOffsetReset</code></td><td><code>auto.offset.reset</code></td><td>Default <code>latest</code>; use <code>earliest</code> when a brand-new group must not miss pre-existing events (only triggers when no committed offset exists or offset is out of range).</td></tr>
    <tr><td><code>poisonPillPolicy</code></td><td><code>ErrorHandlingDeserializer</code> / <code>try/catch</code> + DLT + <code>seek(offset + 1)</code></td><td>Isolate <em>permanent</em> bad bytes to DLT so the partition does not wedge; for <em>temporary</em> DB/API outages, <code>seek()</code> back + backoff/<code>pause()</code> instead of dumping valid records into DLT.</td></tr>
    <tr><td><code>gracefulWakeupClose</code></td><td><code>consumer.wakeup()</code> + <code>finally { consumer.close(); }</code></td><td>Sends <code>LeaveGroup</code> immediately (for dynamic members) instead of stalling partition reassignment for <code>session.timeout.ms</code> (<code>45000</code> ms).</td></tr>
    <tr><td><code>notifyConsumers</code></td><td>Pod replicas × consumer threads</td><td>Keep total active consumers <code>&lt;=</code> partition count; extras sit <code>IDLE</code>.</td></tr>
    <tr><td><code>assignmentStrategy</code> &amp; <code>rebalanceProtocol</code></td><td><code>partition.assignment.strategy</code> (classic) / <code>group.protocol=consumer</code> (Kafka 4.0+, KIP-848)</td><td>Classic default <code>[RangeAssignor, CooperativeStickyAssignor]</code> runs Range first; explicitly choose <code>CooperativeStickyAssignor</code> (2-phase rolling upgrade from Eager) or KIP-848 <code>group.protocol=consumer</code> (removing classic-only keys).</td></tr>
    <tr><td><code>analyticsGroupId</code></td><td><code>group.id</code></td><td>Must be globally unique per independent business consumer (convention: <code>&lt;env&gt;.&lt;service&gt;.&lt;purpose&gt;</code>).</td></tr>
    <tr><td><code>enableAutoCommit</code> &amp; <code>syncCommitOnRevokeAndClose</code></td><td><code>enable.auto.commit</code> + <code>commitAsync()</code> / <code>commitSync()</code></td><td>Default <code>true</code> (<code>5000</code> ms); set <code>false</code> for critical pipelines and use Hybrid (<code>commitAsync</code> in loop, <code>commitSync</code> in <code>onPartitionsRevoked</code> &amp; <code>finally</code>).</td></tr>
    <tr><td><code>maxPollRecords</code> &amp; <code>maxPollIntervalMs</code></td><td><code>max.poll.records</code> / <code>max.poll.interval.ms</code></td><td>Defaults <code>500</code> and <code>300000</code> ms (5 min); tune <code>max.poll.records</code> down so worst-case batch time stays well under <code>max.poll.interval.ms</code>.</td></tr>
    <tr><td><code>staticGroupInstanceId</code> &amp; <code>sessionTimeoutMs</code></td><td><code>group.instance.id</code> (KIP-345) / <code>session.timeout.ms</code> / <code>heartbeat.interval.ms</code></td><td>Defaults: unset, <code>45000</code> ms, <code>3000</code> ms; set a unique deterministic ID per pod (e.g., StatefulSet ordinal) so short rolling restarts cause <code>0</code> rebalances.</td></tr>
  </tbody>
</table>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>This frame has the right shape but no decisions. Replace each <code>undefined</code> with your value and be ready to explain it in one sentence. As it stands, the checks do not pass.</p>
<pre><code class="language-javascript">const BASIC_CONSUMER_CONFIG = {
  autoOffsetReset: undefined, <span class="tok-comment">// TODO: a brand-new group must also see older events: 'latest' | 'earliest' | 'none'</span>
  poisonPillPolicy: undefined, <span class="tok-comment">// TODO: one corrupt record must not block the partition: 'rethrow-stuck' | 'dlt-and-seek'</span>
  multiThreadPoll: undefined, <span class="tok-comment">// TODO: may two threads share one KafkaConsumer?</span>
  gracefulWakeupClose: undefined, <span class="tok-comment">// TODO: what should happen on SIGTERM?</span>
};
const GROUP_CONFIG = {
  partitions: 6,                      <span class="tok-comment">// Keep 6 partitions for labflow.bookings</span>
  notifyConsumers: undefined, <span class="tok-comment">// TODO: no idle pod, and all partitions drained in time</span>
  assignmentStrategy: undefined, <span class="tok-comment">// TODO: balanced AND keeps current owners: 'range' | 'round-robin' | 'cooperative-sticky'</span>
  analyticsGroupId: undefined, <span class="tok-comment">// TODO: may two services share one group.id?</span>
};
const COMMIT_CONFIG = {
  enableAutoCommit: undefined, <span class="tok-comment">// TODO: who decides when a record counts as done?</span>
  commitTiming: undefined, <span class="tok-comment">// TODO: 'before-process' | 'after-batch' | 'after-each-record'</span>
  commitNextOffsetPlusOne: undefined, <span class="tok-comment">// TODO: which offset does Kafka store: the last read or the next to read?</span>
  syncCommitOnRevokeAndClose: undefined, <span class="tok-comment">// TODO: which commit call retries?</span>
};
const REBALANCE_CONFIG = {
  rebalanceProtocol: undefined, <span class="tok-comment">// TODO: must scaling out stop every consumer? 'eager' | 'cooperative-sticky' | 'consumer'</span>
  maxPollRecords: undefined, <span class="tok-comment">// TODO: records x 800 ms must fit well inside maxPollIntervalMs</span>
  maxPollIntervalMs: 300000,          <span class="tok-comment">// Kafka 4.x default = 300000ms (LabFlow guardrail &lt;= 300000)</span>
  staticGroupInstanceId: undefined, <span class="tok-comment">// TODO: should a 15-second restart trigger a rebalance?</span>
  uniqueInstanceIds: undefined, <span class="tok-comment">// TODO: may two pods use the same ID?</span>
  sessionTimeoutMs: 45000,            <span class="tok-comment">// Kafka 4.x default = 45000ms (LabFlow guardrail 30000..60000)</span>
};</code></pre>
</details>

<h3>4. Scoring rubric for Lab 3 (10 points total)</h3>
<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Points</th>
      <th>Full-credit verification standard</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Check 1 — Poll Loop, Deserializer, Reset &amp; Shutdown (3.1)</strong></td>
      <td><code>2.0</code></td>
      <td><code>lỗi đa luồng=none</code>, <code>bỏ sót lịch sử=0</code>, <code>hợp lệ=11/11</code>, <code>DLT=1</code>, <code>vòng kẹt=0</code>, <code>lag cuối=0</code>, <code>chờ LeaveGroup=0ms</code>.</td>
    </tr>
    <tr>
      <td><strong>Check 2 — Consumer Group, Assignor &amp; Independent Groups (3.2)</strong></td>
      <td><code>2.0</code></td>
      <td><code>consumer thừa(IDLE)=0</code>, <code>drain &lt;= 4 tick</code>, <code>lệch Assignor=0</code>, <code>đổi chủ khi rời &lt;= 4</code>, and <code>Notify=24/24, Analytics=24/24</code>.</td>
    </tr>
    <tr>
      <td><strong>Check 3 — Manual Commit, +1 Rule &amp; Hybrid Shutdown (3.3)</strong></td>
      <td><code>2.0</code></td>
      <td><code>mất do auto-commit=0</code>, <code>mất khi sập=0</code>, <code>RPC commit &lt;= 4</code>, <code>lệch off-by-one=0</code>, <code>trùng khi revoke/tắt=0</code>.</td>
    </tr>
    <tr>
      <td><strong>Check 4 — Cooperative Rebalance, Poll Budget &amp; Static ID (3.4)</strong></td>
      <td><code>2.0</code></td>
      <td><code>thu hồi lúc scale=2/8</code> (<code>min thông lượng &gt;= 60/tick</code>), <code>bị đá=0</code>, <code>CommitFailed=0</code>, <code>rolling deploy rebalance=0</code>, <code>fenced=0</code> within LabFlow's bounded timeout guardrails.</td>
    </tr>
    <tr>
      <td><strong>Project Milestone 3 — Notification Consumer Group &amp; Lag Report</strong></td>
      <td><code>2.0</code></td>
      <td>Working Notification Consumer Group + independent Analytics group for your capstone theme (DLT guard, per-partition lag table, offset-progress health check) + <code>docs/milestone-3-consumer-spec.md</code> + real CLI proof + tag <code>milestone-3</code>.</td>
    </tr>
    <tr>
      <td><strong>Total</strong></td>
      <td><code>10.0</code></td>
      <td><code>4/4 PASS</code> in simulation + complete Milestone 3 deliverables committed to your Git repository.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Project Milestone 3 — Build your Notification Consumer Group &amp; measure Consumer Lag</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a>, we committed that <strong>Milestone 3</strong> would have you <em>build a notification consumer group and measure consumer lag across partitions</em> — building directly on the repository you tagged <code>milestone-2</code> in <a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2.5</a>. Your Milestone 3 deliverable proves that two independent consumer groups can read the exact same Milestone 2 topic without interfering with each other, isolate poison pills without wedging a partition, report per-partition lag cleanly (separating readable High Watermark from unreplicated leader writes), and expose an offset-progress health check.</p>

<p><strong>What Milestone 3 means for every registered capstone theme (from Lesson 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Course-long capstone theme (Lesson 0.8)</th>
      <th>Primary Notification Group &amp; Second Independent Group</th>
      <th>Lag, Poison-Pill &amp; Rebalance policy to lock in</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. LabFlow Event-Driven (default)</strong></td>
      <td><code>labflow-notify-cg</code> (student booking alerts) + <code>labflow-analytics-cg</code> (room usage stats) reading <code>labflow.bookings</code> (6P)</td>
      <td><code>max.poll.records=50</code>, manual batch commit (+1), DLT <code>labflow.bookings.dlt</code>, <code>CooperativeStickyAssignor</code> + static pod IDs</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (E-Commerce)</strong></td>
      <td><code>shop-notify-cg</code> (order/shipping emails) + <code>shop-analytics-cg</code> (flash-sale GMV dashboard) reading <code>shop.orders.events</code> (6P)</td>
      <td>Strict cap <code>replicas &lt;= 6</code> (prevent idle autoscaled pods), manual commit after SMTP/push call + lag alert when lag rises for 3 straight polls</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Mini Ride-Hailing)</strong></td>
      <td><code>ride-notify-cg</code> (rider/driver push alerts) + <code>ride-eta-analytics-cg</code> (zone demand metrics) reading <code>ride.trips.events</code> (6P)</td>
      <td>Low <code>max.poll.records</code> so push-gateway latency never trips <code>max.poll.interval.ms</code>; zero Eager freezes during peak-hour deploys</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Wallet &amp; Audit)</strong></td>
      <td><code>bank-alert-cg</code> (instant balance SMS/push) + <code>bank-audit-cg</code> (compliance archive) reading <code>bank.transfers.events</code> (6P)</td>
      <td><code>auto.offset.reset=earliest</code> for audit backfill, <code>enable.auto.commit=false</code>, Hybrid <code>commitSync</code> on revoke/shutdown, zero silent drops</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Extended <code>cuongthai.com</code> Feed)</strong></td>
      <td><code>campus-notify-cg</code> (mention/comment alerts) + <code>campus-search-cg</code> (feed indexing) reading <code>campus.posts.events</code> (6P)</td>
      <td>Route malformed markdown/JSON events to <code>campus.posts.dlt</code> so one broken post never blocks feed notifications for the whole partition</td>
    </tr>
    <tr>
      <td><strong>6. Self-chosen theme</strong></td>
      <td>Two independent consumer groups (<code>&lt;app&gt;-notify-cg</code> + <code>&lt;app&gt;-analytics-cg</code>) subscribed to your Milestone 2 topic</td>
      <td>Documented partition-to-pod ceiling, manual commit + DLT rule, <code>max.poll.records</code> budget, and per-partition lag table</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Consumer Engine</span><span class="lz-v"><code>consumer/notify-consumer-group.mjs</code> (or Java/Spring equivalent) — Cooperative assignment, DLT poison-pill isolation, manual batch commit (<code>offset + 1</code>), and per-partition lag + offset-progress health check.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Consumer Spec</span><span class="lz-v"><code>docs/milestone-3-consumer-spec.md</code> — Group ID registry, HPA pod ceiling (<code>maxReplicas × threads &lt;= partitions</code>), timeout math (<code>max.poll.records × worstCaseMs &lt; max.poll.interval.ms</code>), and temporary-error vs poison-pill runbook.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Real Client Wiring</span><span class="lz-v"><code>consumer/real-kafka-consumer.mjs</code> (or Java <code>LabFlowNotifyConsumer.java</code> / Spring YAML) — Configured against your local 3-broker Kafka 4.4.0 stack from <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">Lab 1.5</a>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Lag Proof Log</span><span class="lz-v"><code>docs/milestone-3-proof.txt</code> — Captures <code>4/4 PASS</code> from Lab 3, Milestone 3 simulator runs (healthy vs <code>POISON_POLICY=stuck</code> vs <code>WORKERS=8</code>), and real <code>kafka-consumer-groups.sh --describe</code> output from your Docker cluster.</span></div>
</div>

<p><strong>Minimal template — <code>docs/milestone-3-consumer-spec.md</code> (LabFlow example):</strong></p>
<pre><code class="language-text"># Milestone 3 — LabFlow Consumer Group &amp; Lag Spec (Kafka 4.4.0)

## 1. Consumer Group Registry &amp; Parallelism Ceiling (Lesson 3.2)
- Source topic: labflow.bookings (6 partitions, RF=3, min.insync.replicas=2)
- Group 1: labflow-notify-cg (3 pods in staging, max 6 pods in prod; 0 idle consumers)
- Group 2: labflow-analytics-cg (independent group.id; own offsets in __consumer_offsets)
- Assignor: CooperativeStickyAssignor (or group.protocol=consumer KIP-848 without classic keys)

## 2. Commit &amp; Error Handling Contract (Lessons 3.1 &amp; 3.3)
- enable.auto.commit = false | auto.offset.reset = earliest (new groups)
- Commit after batch finishes using next offset (lastOffset + 1); Hybrid commitSync() on revoke &amp; SIGTERM
- Permanent Poison Pill (corrupt JSON) -&gt; publish raw bytes + metadata to labflow.bookings.dlt &amp; advance offset
- Temporary outage (SMTP/DB down) -&gt; seek() back to failed offset + pause()/backoff (NEVER dump valid records to DLT)

## 3. Rebalance, Timeouts &amp; Health Check (Lesson 3.4)
- max.poll.records = 50 | max.poll.interval.ms = 300000 (50 x 800ms = 40s &lt;&lt; 300s)
- session.timeout.ms = 45000 | heartbeat.interval.ms = 3000 | group.instance.id = notify-pod-&lt;ordinal&gt; (Java / librdkafka)
- Health probe: track committed offset progress vs High Watermark; alert if lag &gt; 0 with zero offset movement</code></pre>

<div class="note-ct"><strong>Real engineering lessons from <code>cuongthai.com</code>:</strong> Three concrete operational experiences from <code>cuongthai.com</code> explain why Milestone 3 is built this way: (1) <strong>CT Work's AI agent lease &amp; heartbeat scanner</strong> gives every agent a time-bounded lease that requires periodic heartbeats, while a 60-second sweeper marks expired leases <code>Blocked</code> and alerts an owner — the exact same principle behind Kafka's <code>heartbeat.interval.ms</code> / <code>session.timeout.ms</code> plus an offset-progress monitor; (2) on <strong>18/08/2026</strong>, an accidental Alpine/musl Dockerfile build for a glibc Prisma engine caused the backend container to crash-loop endlessly (API <code>502</code> for ~7 minutes) — in a Kafka Consumer Group, a crash-looping pod repeatedly joining and dying unleashes a nonstop rebalance storm unless stopped and isolated; and (3) in a very common mishap, running local dev/test against real credentials fired real report emails to fake addresses — reminding you to isolate your Notification Consumer's staging SMTP/push sandbox before replaying old offsets with <code>auto.offset.reset=earliest</code>!</div>

<div class="callout ok">
  <p><strong>🎯 Done when (Milestone 3 completion criteria):</strong></p>
  <ul>
    <li>Your edited <code>01-khoi-dau-lab-3.mjs</code> prints <code>TỔNG KẾT LAB 3: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 3 = 10.0)</code>.</li>
    <li>Your Milestone 3 consumer group (<code>labflow/notify-cg.mjs</code>, adapted to your theme) drains all <code>48/48</code> valid events with <code>lag=0</code>, isolates the Poison Pill to DLT, proves Analytics reads independently, and visibly catches <code>[STALLED]</code> + <code>UNHEALTHY</code> when run with <code>POISON_POLICY=stuck</code>.</li>
    <li><code>docs/milestone-3-consumer-spec.md</code> and <code>docs/milestone-3-proof.txt</code> are committed to your Git repository under tag <code>milestone-3</code>, alongside your real client code and local <code>kafka-consumer-groups.sh --describe</code> verification.</li>
  </ul>
</div>

<h3>6. Production traps, real incidents, and the attacker's perspective</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Solving <code>CommitFailedException</code> by inflating <code>max.poll.interval.ms</code> to 30 minutes (or dumping batches into unbounded <code>Promise.all()</code>), OR thinking "manual commit after batch = zero duplicates".</strong> Both shortcuts backfire in production. First, stretching <code>max.poll.interval.ms</code> to 30 minutes does not fix a slow loop — it merely blinds the broker for 30 minutes when a consumer truly deadlocks; and handing records to an unbounded background worker queue lets the next <code>poll()</code> commit offsets for records that are still sitting in RAM (silent data loss on crash!). The right fix is lowering <code>max.poll.records</code> or using the <code>pause()</code>/<code>resume()</code> pattern from <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>. Second, manual commit after processing gives you <strong>at-least-once</strong> delivery, <em>not</em> exactly-once: if the pod dies right after sending a notification or updating PostgreSQL and one millisecond before <code>commitSync()</code> reaches the broker, the next consumer will reprocess that record. That is why Chapter 4 (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>) adds idempotency keys and database <code>UNIQUE</code> constraints (and end-to-end delivery semantics will be studied in depth in <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-1-giao-nhan">Distributed Systems 9.1</a>).</p></div>

<p><strong>Three "what if…?" scenarios to sharpen consumer judgment:</strong></p>
<ul>
  <li><strong>What if your SMTP email gateway goes down for 2 minutes — should your Notification Consumer send those booking events to the Dead-Letter Topic (DLT) so lag stays 0?</strong> <strong>No!</strong> A DLT is for <em>permanent</em> poison pills (corrupt JSON, unrecoverable schema errors). Dumping healthy booking events into a DLT during a 2-minute downstream outage breaks ordering and creates a painful manual replay mess. For temporary downstream outages, <code>seek()</code> back to the failed offset, stop processing the rest of that partition, and back off (or <code>pause()</code> the partition while still calling <code>poll()</code> to keep heartbeats alive) until the gateway recovers — or route through structured retry topics (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>).</li>
  <li><strong>What if you scale a Kubernetes Deployment to <code>10</code> pods (each running 1 consumer thread) on a <code>6</code>-partition topic because lag spiked?</strong> Four pods will sit completely <code>IDLE</code> with zero assigned partitions, burning RAM and CPU for nothing. Remember the iron law from <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>: in Kubernetes autoscaling (which will be studied in depth in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">Kubernetes 6.3</a>), always cap <code>maxReplicas × consumerThreadsPerPod &lt;= partitionCount</code>.</li>
  <li><strong>What if a batch consumer group stays stopped (<code>Empty</code> state) over a 10-day semester break while Kafka keeps its default <code>offsets.retention.minutes=10080</code> (7 days)?</strong> Kafka expires the group's stored offsets in <code>__consumer_offsets</code> after 7 days in <code>Empty</code> state (note: an <em>active</em> subscribed group does not expire even if a topic is quiet). When the batch job boots on Day 11, Kafka treats it like a brand-new group and triggers <code>auto.offset.reset</code> — silently skipping days of events if set to <code>latest</code>, or replaying everything still within retention if set to <code>earliest</code>!</li>
</ul>

<p><strong>Real-world evidence (sourced) &amp; hypothetical scenarios:</strong></p>
<ul>
  <li><strong>Cloudflare (24/01/2023):</strong> In <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener"><em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em></a>, Cloudflare documented running Kafka consumers on Kubernetes where traditional liveness probes only checked whether the client was still connected to a broker — leaving wedged/stalled consumers marked "healthy" while lag grew indefinitely. Cloudflare moved to health checks based on <strong>committed offset / lag progress</strong> (verifying that offsets actually advance) so Kubernetes automatically restarts stuck consumers. (Separately, as covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a>, an overly aggressive liveness probe that kills slow-but-healthy pods can itself provoke unnecessary restarts and rebalances — Kubernetes probe tuning will be studied in depth in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Kubernetes 6.1</a>.)</li>
  <li><strong>Cloudflare (19/07/2022):</strong> In <a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener"><em>"Using Apache Kafka to process 1 trillion inter-service messages"</em></a>, Cloudflare reported running 14 Kafka clusters (~330 nodes) processing over one trillion inter-service messages across eight years, enforcing a single Protobuf message type per topic on their Messagebus cluster (as a design takeaway of this lesson, keeping one message type per topic gives consumers a clearer schema boundary).</li>
  <li><strong>Apache Kafka milestones:</strong> Kafka <code>0.9</code> moved consumer offsets into <code>__consumer_offsets</code>; Kafka <code>2.3</code> added Static Group Membership (<code>group.instance.id</code>, KIP-345); Kafka <code>2.4</code> added incremental cooperative rebalancing (<code>CooperativeStickyAssignor</code>, KIP-429); Kafka <code>4.0.0</code> (<code>18/03/2025</code>) removed ZooKeeper and promoted the next-generation server-driven consumer protocol (<code>group.protocol=consumer</code>, KIP-848) to GA; Kafka <code>4.4.0</code> released <code>22/10/2026</code>.</li>
  <li><strong>Classic consumer failures (hypothetical scenarios reproduced in Lab 3):</strong> Infinite poison-pill partition stall, silent 50% event split from colliding <code>group.id</code>, auto-commit data loss on async offload, and rebalance storms from <code>max.poll.interval.ms</code> timeouts are presented here as <em>hypothetical scenarios</em> reproduced by simulation, not attributed to any named company.</li>
</ul>

<div class="callout danger">
  <p><strong>Attacker's perspective (hypothetical scenario) — Poison-Pill Partition DoS, Slow-Record Rebalance Storm &amp; Rogue Group Hijacking:</strong> Suppose an external caller can sneak crafted payloads into an upstream topic or an internal network lacks Kafka ACLs. An attacker can: (1) inject one malformed byte sequence or deeply nested JSON payload into a partition so an unguarded consumer loops infinitely (<code>POISON_POLICY=stuck</code>) and stalls every legitimate booking sharing that partition; (2) craft valid-looking records that trigger slow worst-case regex/downstream calls exceeding <code>max.poll.interval.ms</code>, kicking consumers out in a nonstop rebalance storm; or (3) on a cluster without SASL/ACL, spin up a rogue script using <code>group.id=labflow-notify-cg</code> to steal half of the production partitions — or attach a shadow group with <code>auto.offset.reset=earliest</code> to exfiltrate 7 days of student booking data silently.</p>
  <p><strong>Defenses:</strong> (1) Enforce strict schema validation at the API/producer edge and wrap consumer deserialization with DLT isolation so one bad record never stalls a partition; (2) enforce strict per-record processing timeouts and cap <code>max.poll.records</code> so slow records cannot trip <code>max.poll.interval.ms</code>; (3) enable TLS + SASL authentication and per-service Kafka ACLs restricting both <code>READ</code> on topics and <code>READ</code> on specific <code>group.id</code> prefixes (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), and alert on unexpected group member joins or committed-offset stalls (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</p>
</div>

<h3>How teams do this in production</h3>
<ul>
  <li><strong>Git-managed <code>group.id</code> naming &amp; ACL ownership:</strong> Every consumer group follows a strict naming convention (e.g., <code>&lt;env&gt;.&lt;service&gt;.&lt;purpose&gt;</code>) owned in Terraform/GitOps with per-service ACLs so two microservices can never accidentally share a <code>group.id</code> or hijack another team's partitions.</li>
  <li><strong>Consumer lag + offset-progress alerting &amp; runbooks:</strong> Teams scrape consumer lag per <code>(group, topic, partition)</code> into Prometheus/Grafana (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>) and alert on <em>both</em> rising lag and Cloudflare-style "lag &gt; 0 with zero committed-offset progress", backed by an on-call runbook covering poison-pill DLT inspection, rebalance storms, and safe offset resets.</li>
  <li><strong>Automated Testcontainers integration tests in CI:</strong> Before deploying a consumer change, CI spins up a real ephemeral Kafka container (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) to assert poison-pill DLT routing, manual commit progress, and graceful shutdown.</li>
  <li><strong>Two-phase rolling upgrades &amp; client standardization:</strong> Migrating a live group from Eager to <code>CooperativeStickyAssignor</code> always runs in two rolling waves (add cooperative to the list first, then drop eager) to prevent <code>InconsistentGroupProtocolException</code>. Node.js teams standardize on a maintained wrapper (evaluating <code>@confluentinc/kafka-javascript</code> when static membership or <code>librdkafka</code> background heartbeats are required).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Our topic <code>labflow.bookings</code> has 6 partitions and consumer lag is growing, so a teammate scaled the Notification Service from 6 pods to 12 pods — yet throughput did not improve at all. Why?"</strong>
    <br /><em>Sample answer:</em> Inside one Kafka Consumer Group, each partition can be assigned to <strong>at most one consumer</strong> at a time. With 6 partitions, 6 pods are already at the parallelism ceiling — the extra 6 pods sit completely <code>IDLE</code>. To scale further, you either optimize per-record processing speed or carefully increase partitions (noting that increasing partitions changes key-to-partition hashing for future records).
    <br /><em>"Why" follow-up:</em> "If we add a second service (Analytics) with its own <code>group.id</code>, does it steal partitions from Notification?" (No — each distinct <code>group.id</code> gets its own full assignment of all 6 partitions and tracks its own offsets in <code>__consumer_offsets</code>.)
    <br /><em>Common mistake:</em> Thinking Kafka distributes individual messages round-robin across any number of workers like RabbitMQ or BullMQ.</li>
  <li><strong>[Junior / 0–1 yr] "We changed <code>auto.offset.reset=earliest</code> on our existing Notification Consumer Group to re-read yesterday's missed events, restarted all pods, and nothing was replayed. What happened?"</strong>
    <br /><em>Sample answer:</em> <code>auto.offset.reset</code> <strong>only</strong> takes effect when Kafka finds <em>no committed offset</em> for that <code>(group.id, topic, partition)</code> (a brand-new group or expired offsets) or when the committed offset is out of range (deleted by retention). Because the existing group already had valid committed offsets in <code>__consumer_offsets</code>, Kafka resumed right from there. To replay, you stop the group and run <code>kafka-consumer-groups.sh --reset-offsets</code> (with <code>--dry-run</code> first) or use a new <code>group.id</code>.
    <br /><em>"Why" follow-up:</em> "Why should you always check whether downstream side effects are idempotent before resetting offsets?" (Because replaying sends duplicate notifications or double-charges unless guarded by idempotency.)
    <br /><em>Common mistake:</em> Assuming <code>auto.offset.reset=earliest</code> rewinds offsets on every restart.</li>
  <li><strong>[1–2 yrs] "Our consumer logs show healthy heartbeats, yet every 5 minutes it gets kicked out of the group with <code>CommitFailedException</code> and lag never drops. Walk through the exact root cause and fix."</strong>
    <br /><em>Sample answer:</em> Heartbeats (governed by <code>heartbeat.interval.ms</code> / <code>session.timeout.ms</code>) run on a separate background thread in Java, while <code>max.poll.interval.ms</code> (default 5 min) measures the gap between two <code>poll()</code> calls on the main loop. A batch of <code>max.poll.records</code> (default 500) is taking longer than 5 minutes to process — so the client's heartbeat thread detects the deadline breach, leaves the group, triggers a rebalance, and when the main thread finally finishes and calls <code>commitSync()</code>, the broker rejects it with <code>CommitFailedException</code>. The proper fix is lowering <code>max.poll.records</code> (and fixing slow downstream calls or using <code>pause()</code>/<code>resume()</code>), not blindly inflating <code>max.poll.interval.ms</code>.
    <br /><em>"Why" follow-up:</em> "How does Node.js <code>KafkaJS</code> differ here?" (<code>KafkaJS</code> has no background heartbeat thread, so a slow <code>await</code> in <code>eachMessage</code> hits <code>sessionTimeout</code> directly unless you use <code>eachBatch</code> and call <code>await heartbeat()</code> periodically.)
    <br /><em>Common mistake:</em> Confusing <code>session.timeout.ms</code> with <code>max.poll.interval.ms</code> or just bumping <code>max.poll.interval.ms</code> to 1 hour.</li>
  <li><strong>[3+ yrs] "Compare Eager Rebalance, <code>CooperativeStickyAssignor</code> (KIP-429), Static Membership (KIP-345), and Kafka 4.0's <code>group.protocol=consumer</code> (KIP-848) during a 20-pod rolling deploy."</strong>
    <br /><em>Sample answer:</em> Eager rebalance revokes 100% of partitions across all 20 pods on every pod stop and start (40 stop-the-world freezes). <code>CooperativeStickyAssignor</code> revokes only the partitions actually moving, keeping unaffected partitions streaming continuously in two quick protocol rounds. Adding Static Group Membership (unique <code>group.instance.id</code> per pod) eliminates rebalances altogether when each pod restarts faster than <code>session.timeout.ms</code> — at the trade-off that the restarting pod's own partitions pause briefly during restart (and if a pod truly crashes, failover waits until <code>session.timeout.ms</code> expires). Kafka 4.0's <code>group.protocol=consumer</code> (KIP-848) moves assignment computation from a client Group Leader onto the broker's Group Coordinator so individual partitions reconcile asynchronously without a global group barrier.
    <br /><em>"Why" follow-up:</em> "What happens if two pods accidentally start with the same <code>group.instance.id</code>?" (The newer pod fences the older member, throwing <code>FencedInstanceIdException</code> on the older consumer.)
    <br /><em>Common mistake:</em> Enabling Static Membership with a hardcoded shared <code>group.instance.id</code> or forgetting that <code>max.poll.interval.ms</code> still applies under KIP-848.</li>
</ol>

<h3>✅ Self-check: requirements, pass criteria and common mistakes</h3>
<p>LabFlow is your own project, so this lesson gives you requirements, reference numbers and hints, not a finished solution. Your proof is a run on your machine that meets the criteria below.</p>

<h4>Requirements and pass criteria</h4>
<table>
  <thead><tr><th>Check</th><th>Requirement</th><th>Pass when the report shows</th></tr></thead>
  <tbody>
    <tr><td>Check 1</td><td>No history is skipped, one corrupt record does not block the partition, shutdown is clean</td><td><code>0</code> skipped, <code>11/11</code> valid, <code>DLT=1</code>, final lag <code>0</code>, LeaveGroup wait <code>0ms</code></td></tr>
    <tr><td>Check 2</td><td>No idle consumer, backlog drained in time, few ownership changes, two independent groups</td><td><code>IDLE=0</code>, at most <code>4</code> ticks, skew <code>0</code>, <code>24/24</code> for both groups</td></tr>
    <tr><td>Check 3</td><td>No loss after a crash, few commit calls, correct offset, clean revoke</td><td><code>0</code> lost, few RPCs, off-by-one <code>0</code>, no duplicates on revoke</td></tr>
    <tr><td>Check 4</td><td>Scaling out does not stop the group, a batch fits in the poll interval, a short restart causes no rebalance</td><td>throughput above <code>0</code>, batch time below <code>300000ms</code>, <code>rebalance=0</code></td></tr>
  </tbody>
</table>

<p>Run your edited copy. The grader is already inside the starter file:</p>
<pre><code class="language-bash">node chay/kafka-3-5-lab/01-khoi-dau-lab-3.mjs</code></pre>

<p><strong>Reference result</strong> (from an earlier real run, Node.js, macOS arm64; use it to compare, your numbers may differ where the note says so):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 3 (Khởi đầu): Kiểm toán tầng Consumer LabFlow Chương 3 (Ticket LF-301) ===

[PASS] Kiểm tra 1 (Bài 3.1 — Poll loop, Deserializer, Reset &amp; Tắt êm)
       lỗi đa luồng=none | bỏ sót lịch sử=0 | hợp lệ=11/11 | DLT=1 | vòng kẹt=0 | lag cuối=0 | chờ LeaveGroup=0ms
[PASS] Kiểm tra 2 (Bài 3.2 — Consumer Group, Assignor &amp; Nhóm độc lập)
       consumer thừa(IDLE)=0 | drain=4 tick (chuẩn &lt;=4) | lệch Assignor=0 (đổi chủ khi rời=4) | Notify=24/24, Analytics=24/24
[PASS] Kiểm tra 3 (Bài 3.3 — Commit thủ công, +1 &amp; Mẫu Hybrid)
       mất do auto-commit=0 | mất khi sập=0 | RPC commit=3 (trùng at-least-once khi sập=2) | lệch off-by-one=0 | trùng khi revoke/tắt=0
[PASS] Kiểm tra 4 (Bài 3.4 — Rebalance, max.poll.interval &amp; Static ID)
       thu hồi lúc scale=2/8 (min thông lượng=60/tick) | lô=40000ms/300000ms (bị đá=0, CommitFailed=0) | rolling deploy rebalance=0 (fenced=0)

TỔNG KẾT LAB 3: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 3 = 10.0)</div>
<p>The batch time in Check 4 depends on your <code>maxPollRecords</code>. The two duplicates after a crash in Check 3 are expected: at-least-once delivery accepts them, and Chapter 4 removes them.</p>

<p><strong>Create the 6-partition topic + DLT and inspect live Consumer Lag with official CLI tools</strong> on your local 3-broker Lab 1.5 cluster (<code>kafka-1:29092</code> — not executed inside this lesson; run on your own machine to inspect the real output columns):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Create labflow.bookings (6 partitions, RF=3, min.insync.replicas=2) and its DLT</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:29092 --create &#92;
  --topic labflow.bookings --partitions 6 --replication-factor 3 &#92;
  --config min.insync.replicas=2 --config compression.type=producer

docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:29092 --create &#92;
  --topic labflow.bookings.dlt --partitions 3 --replication-factor 3

<span class="tok-comment"># 2. Measure per-partition consumer lag (prints GROUP, TOPIC, PARTITION, CURRENT-OFFSET, LOG-END-OFFSET, LAG, CONSUMER-ID, HOST, CLIENT-ID)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server kafka-1:29092 --describe --group labflow-notify-cg

<span class="tok-comment"># 3. Inspect group state (Stable / PreparingRebalance / Empty) and per-member partition assignment</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server kafka-1:29092 --describe --group labflow-notify-cg --state
docker exec -it kafka-1 /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server kafka-1:29092 --describe --group labflow-notify-cg --members --verbose</code></pre>
<p>When you run those CLI commands on your own machine, command 2 prints one row per partition with <code>CURRENT-OFFSET</code> (your committed next offset), <code>LOG-END-OFFSET</code> (the consumer-readable High Watermark), <code>LAG</code> (<code>LOG-END-OFFSET - CURRENT-OFFSET</code>), and <code>CONSUMER-ID</code>, while command 3 reveals whether the group is <code>Stable</code> or stuck in <code>PreparingRebalance</code> and which partitions each member currently owns (letting you spot idle members with <code>0</code> partitions immediately).</p>

<details><summary><strong>Client frames: Java and Node.js (KafkaJS), with TODOs</strong></summary>
<p>These frames need your own Kafka cluster and installed client packages, so they were not run while writing this lesson. Each <code>TODO</code> is one decision you already made in the simulation.</p>
<p>KafkaJS has no static membership and no background heartbeat thread, so <code>heartbeat()</code> inside the batch matters there. If you choose <code>group.protocol=consumer</code> in Java, remove the assignment strategy, session timeout and heartbeat settings, because the broker manages them.</p>
<pre><code class="language-java"><span class="tok-comment">// Java kafka-clients — LabFlow Notification Consumer (Hybrid commit + CooperativeSticky + Static ID + wakeup)</span>
Properties props = new Properties();
props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, "127.0.0.1:9092,127.0.0.1:9094,127.0.0.1:9096");
props.put(ConsumerConfig.GROUP_ID_CONFIG, "labflow-notify-cg");
props.put(ConsumerConfig.GROUP_INSTANCE_ID_CONFIG, null); <span class="tok-comment">// TODO: a stable, unique ID per pod</span>
props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, null); <span class="tok-comment">// TODO: a brand-new group must see older events</span>
props.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, null); <span class="tok-comment">// TODO: who decides when a record is done?</span>
props.put(ConsumerConfig.MAX_POLL_RECORDS_CONFIG, null); <span class="tok-comment">// TODO: records x worst processing time must fit in the poll interval</span>
props.put(ConsumerConfig.MAX_POLL_INTERVAL_MS_CONFIG, 300_000);
props.put(ConsumerConfig.SESSION_TIMEOUT_MS_CONFIG, null); <span class="tok-comment">// TODO: longer than a short restart</span>
props.put(ConsumerConfig.HEARTBEAT_INTERVAL_MS_CONFIG, 3_000);
props.put(ConsumerConfig.PARTITION_ASSIGNMENT_STRATEGY_CONFIG, null); <span class="tok-comment">// TODO: an assignor that does not stop everyone</span>
<span class="tok-comment">// Note: if you opt into Kafka 4.0+ group.protocol=consumer (KIP-848), REMOVE partition.assignment.strategy,</span>
<span class="tok-comment">// session.timeout.ms, and heartbeat.interval.ms (managed server-side by the broker).</span>

KafkaConsumer&lt;String, String&gt; consumer = new KafkaConsumer&lt;&gt;(props);
Map&lt;TopicPartition, OffsetAndMetadata&gt; processedOffsets = new HashMap&lt;&gt;();
Thread mainThread = Thread.currentThread();

Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
  <span class="tok-comment">// TODO: make poll() return early, then wait for the main thread to finish</span>
  throw new UnsupportedOperationException("TODO");
}));

ConsumerRebalanceListener listener = new ConsumerRebalanceListener() {
  @Override
  public void onPartitionsRevoked(Collection&lt;TopicPartition&gt; revoked) {
    <span class="tok-comment">// TODO: before giving partitions away, commit synchronously what was processed on THOSE partitions only</span>
    throw new UnsupportedOperationException("TODO");
  }
  @Override
  public void onPartitionsLost(Collection&lt;TopicPartition&gt; lost) {
    <span class="tok-comment">// TODO: these partitions already belong to someone else. May you still commit them?</span>
    throw new UnsupportedOperationException("TODO");
  }
  @Override
  public void onPartitionsAssigned(Collection&lt;TopicPartition&gt; assigned) {}
};

try {
  consumer.subscribe(List.of("labflow.bookings"), listener);
  while (true) {
    ConsumerRecords&lt;String, String&gt; records = consumer.poll(Duration.ofMillis(500));
    <span class="tok-comment">// TODO 1: permanent bad data goes to the DLT; a temporary outage must not</span>
    <span class="tok-comment">// TODO 2: record the NEXT offset to read for each partition</span>
    <span class="tok-comment">// TODO 3: commit once per batch without blocking the loop</span>
    throw new UnsupportedOperationException("TODO");
  }
} catch (WakeupException expectedOnShutdown) {
  <span class="tok-comment">// Expected signal from shutdown hook</span>
} finally {
  <span class="tok-comment">// TODO: last commit (which kind?), then always close the consumer</span>
}</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js KafkaJS — LabFlow Notification Consumer (manual batch commit + DLT + heartbeat + SIGTERM)</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-notify-worker',
  brokers: ['127.0.0.1:9092', '127.0.0.1:9094', '127.0.0.1:9096'],
});

const producer = kafka.producer(); <span class="tok-comment">// Used to forward permanent poison pills to labflow.bookings.dlt</span>
const consumer = kafka.consumer({
  groupId: 'labflow-notify-cg',
  sessionTimeout: 45000,
  heartbeatInterval: 3000,
});

await producer.connect();
await consumer.connect();
await consumer.subscribe({ topic: 'labflow.bookings', fromBeginning: undefined /* TODO */ });

await consumer.run({
  autoCommit: false,
  eachBatchAutoResolve: false,
  eachBatch: async ({ batch, resolveOffset, heartbeat, isRunning, isStale }) =&gt; {
    <span class="tok-comment">// TODO 1: stop early when the consumer is no longer running or the batch is stale</span>
    <span class="tok-comment">// TODO 2: parse and handle each message; send only permanently bad data to labflow.bookings.dlt</span>
    <span class="tok-comment">// TODO 3: after each message call resolveOffset and heartbeat</span>
    <span class="tok-comment">// TODO 4: at the end commit the next offset to read (BigInt)</span>
    throw new Error('TODO eachBatch');
  },
});

async function shutdown(signal) {
  <span class="tok-comment">// TODO: leave the group cleanly, disconnect the producer, then exit</span>
  throw new Error('TODO shutdown');
}
process.on('SIGTERM', () =&gt; shutdown('SIGTERM'));
process.on('SIGINT', () =&gt; shutdown('SIGINT'));</code></pre>
</details>

<h4>Common mistakes</h4>
<ul>
  <li>Starting more consumers than partitions. The extra pods sit idle and cost money.</li>
  <li>Committing before processing. A crash in between loses the record without any error.</li>
  <li>Committing <code>lastOffset</code> instead of <code>lastOffset + 1</code>. The last record is read again after every restart.</li>
  <li>Raising <code>max.poll.interval.ms</code> to hide slow processing. Lower the batch size first.</li>
  <li>Sending records to the DLT when the database is only down for a moment. Good data ends up in the wrong place.</li>
  <li>Giving two pods the same <code>group.instance.id</code>. One of them is fenced out.</li>
</ul>

<h3>🚀 Stretch challenges</h3>
<p><strong>Write the Milestone 3 consumer group yourself.</strong> Create <code>labflow/notify-cg.mjs</code>, a simulation of <code>labflow-notify-cg</code> and an independent <code>labflow-analytics-cg</code> on 6 partitions.</p>
<ul>
  <li>Every valid event is delivered once (<code>48/48</code>) and notify ends with lag <code>0</code>.</li>
  <li>One corrupt record sits at the start of <code>P0</code>. With <code>POISON_POLICY=dlt</code> it goes to the DLT and reading continues. With <code>stuck</code> only that partition stops, and the health check says so.</li>
  <li>One record is not replicated yet. Nobody may read past the High Watermark.</li>
  <li>Offsets are committed once per batch, so <code>commit RPC</code> stays far below the number of records.</li>
  <li>The analytics group reads at its own pace without affecting notify.</li>
</ul>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Which number may a consumer read up to: the end of the leader log or the High Watermark?</li>
  <li>When a record cannot be parsed, what must happen to the offset so that the next record can be read?</li>
  <li>How can you tell a slow partition from a stuck one by looking only at offsets?</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — APIs and lessons to reread</strong></summary>
<p>Use a <code>Map</code> per group for offsets, <code>JSON.parse</code> inside <code>try/catch</code>, and <code>slice</code> to take one batch. Reread <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Lesson 3.1</a> for corrupt records, <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a> for assignment, <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a> for commits and <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a> for static membership.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>The event generator, the lag table and the final report are ready. The parts with TODOs are yours, so running it now stops with a <code>TODO</code> error. The hash is a demonstration, not the <code>murmur2</code> of the Java client.</p>
<pre><code class="language-javascript"><span class="tok-comment">// labflow/notify-cg.mjs</span>
<span class="tok-comment">// Pure Node.js SIMULATION — not a real Kafka broker.</span>
<span class="tok-comment">// Milestone 3: LabFlow Notification Consumer Group + independent Analytics + Lag &amp; Offset-Progress Health Check.</span>

const PARTITIONS = 6;
const WORKERS = Math.max(1, Number(process.env.WORKERS || 3));
const POISON_POLICY = process.env.POISON_POLICY || 'dlt'; <span class="tok-comment">// 'dlt' | 'stuck'</span>
const MAX_POLL_RECORDS = Math.max(1, Number(process.env.MAX_POLL_RECORDS || 4));
const STATIC_MEMBERSHIP = (process.env.STATIC_MEMBERSHIP || 'true') === 'true';

function toyHash(str) {
  const buf = Buffer.from(str, 'utf8');
  let h = 2166136261;
  for (let i = 0; i &lt; buf.length; i++) {
    h ^= buf[i];
    h = Math.imul(h, 16777619);
  }
  return (h &amp; 0x7fffffff) &gt;&gt;&gt; 0;
}

class MiniTopicBroker {
  constructor(partitions) {
    this.logs = Array.from({ length: partitions }, () =&gt; []);
    this.hw = Array(partitions).fill(0); <span class="tok-comment">// High Watermark (offset right AFTER last ISR-replicated record)</span>
    this.offsets = new Map();
    this.dlt = [];
  }

  append(key, rawJson, replicatedToIsr = true) {
    <span class="tok-comment">// TODO 1: choose the partition from the key and append with the next offset</span>
    <span class="tok-comment">// TODO 2: move the High Watermark only when the record is replicated; return { partition, offset }</span>
    throw new Error('TODO 1-2: append');
  }

  getCommitted(groupId, p) {
    <span class="tok-comment">// TODO 3: each group has its own offsets. What does a brand-new group start from?</span>
    throw new Error('TODO 3: getCommitted');
  }

  commit(groupId, p, nextOffset) {
    <span class="tok-comment">// TODO 4: store the NEXT offset to read for this group and partition</span>
    throw new Error('TODO 4: commit');
  }

  describeGroup(groupId, assignment) {
    const owner = new Map();
    for (const [cid, parts] of Object.entries(assignment)) {
      for (const p of parts) owner.set(p, cid);
    }
    const rows = [];
    let totalLag = 0;
    let totalUnreplicated = 0;
    for (let p = 0; p &lt; this.logs.length; p++) {
      const committed = this.getCommitted(groupId, p);
      const hw = this.hw[p];
      const leaderLeo = this.logs[p].length;
      const lag = Math.max(0, hw - committed);
      const unreplicated = Math.max(0, leaderLeo - hw);
      totalLag += lag;
      totalUnreplicated += unreplicated;
      rows.push({ p, committed, hw, leaderLeo, lag, unreplicated, owner: owner.get(p) || '-' });
    }
    return { rows, totalLag, totalUnreplicated };
  }
}

function cooperativeAssign(partitions, workerIds) {
  <span class="tok-comment">// TODO 5: spread partitions evenly; with more workers than partitions the extra ones get an empty list</span>
  <span class="tok-comment">// TODO 6: return { workerId: [partitions] }</span>
  throw new Error('TODO 5-6: cooperativeAssign');
}

function main() {
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log(&#96;=== Mốc dự án 3 — LabFlow Notification Consumer Group (6P, workers=&#36;{WORKERS}, poison=&#36;{POISON_POLICY}, maxPoll=&#36;{MAX_POLL_RECORDS}, static=&#36;{STATIC_MEMBERSHIP}) ===&#92;n&#96;);

  const broker = new MiniTopicBroker(PARTITIONS);
  const steps = ['BOOKING_CREATED', 'ROOM_LOCKED', 'PAYMENT_OK', 'BOOKING_CONFIRMED'];

  let poisonPos = null;
  for (let i = 1; i &lt;= 12; i++) {
    const bookingId = &#96;BK-&#36;{String(i).padStart(3, '0')}&#96;;
    for (const step of steps) {
      broker.append(bookingId, JSON.stringify({ bookingId, step, student: &#96;SE180&#36;{100 + i}&#96; }), true);
    }
    if (i === 6) poisonPos = broker.append('BK-009', '{invalid-json-payload', true);
  }
  const unreplicatedPos = broker.append('BK-001', JSON.stringify({ bookingId: 'BK-001', step: 'REMINDER_PENDING' }), false);

  const workerIds = Array.from({ length: WORKERS }, (_, i) =&gt; &#96;notify-pod-&#36;{i + 1}&#96;);
  const assignment = cooperativeAssign(PARTITIONS, workerIds);
  const idleWorkers = workerIds.filter((w) =&gt; assignment[w].length === 0);

  console.log('Phân chia partition (labflow-notify-cg):');
  for (const w of workerIds) {
    const parts = assignment[w];
    console.log(&#96;  &#36;{w}: &#36;{parts.length ? parts.map((p) =&gt; &#96;P&#36;{p}&#96;).join(', ') : 'IDLE (ngồi chơi — thừa consumer)'}&#96;);
  }

  let notifySent = 0;
  let commitRpc = 0;
  const stalledPartitions = new Set();

  for (let round = 1; round &lt;= 5; round++) {
    for (const w of workerIds) {
      for (const p of assignment[w]) {
        const beforeCommitted = broker.getCommitted('labflow-notify-cg', p);
        const hw = broker.hw[p];
        const batch = broker.logs[p].slice(beforeCommitted, Math.min(beforeCommitted + MAX_POLL_RECORDS, hw));
        if (batch.length === 0) continue;

        <span class="tok-comment">// TODO 7: handle the batch record by record: count a valid event in notifySent</span>
        <span class="tok-comment">// TODO 8: a record that cannot be parsed goes to broker.dlt when POISON_POLICY is 'dlt', otherwise it blocks</span>
        <span class="tok-comment">// TODO 9: commit once per batch, only if there was progress, and count it in commitRpc</span>
        <span class="tok-comment">// TODO 10: a partition that is blocked without progress belongs in stalledPartitions</span>
        throw new Error('TODO 7-10: poll loop');
      }
    }
  }

  const rollingRebalances = STATIC_MEMBERSHIP ? 0 : 2;
  <span class="tok-comment">// Second independent group (labflow-analytics-cg) runs only 1 short poll round (max 3 records/partition)</span>
  let analyticsRead = 0;
  for (let p = 0; p &lt; PARTITIONS; p++) {
    const hw = broker.hw[p];
    const take = Math.min(3, hw);
    let nextOffset = 0;
    for (let i = 0; i &lt; take; i++) {
      try { JSON.parse(broker.logs[p][i].raw); analyticsRead++; } catch {}
      nextOffset = i + 1;
    }
    broker.commit('labflow-analytics-cg', p, nextOffset);
  }

  const notifyDesc = broker.describeGroup('labflow-notify-cg', assignment);
  const analyticsDesc = broker.describeGroup('labflow-analytics-cg', { 'analytics-pod-1': [0, 1, 2, 3, 4, 5] });

  console.log('&#92;nBảng đo Lag (tương đương kafka-consumer-groups.sh --describe) — labflow-notify-cg:');
  console.log('PARTITION | CURRENT-OFFSET | HW (READABLE-LEO) | LEADER-LEO | LAG | CONSUMER-ID');
  for (const r of notifyDesc.rows) {
    const flag = stalledPartitions.has(r.p) ? ' [STALLED]' : '';
    console.log(&#96;P&#36;{r.p}        | &#36;{String(r.committed).padEnd(14)} | &#36;{String(r.hw).padEnd(17)} | &#36;{String(r.leaderLeo).padEnd(10)} | &#36;{String(r.lag).padEnd(3)} | &#36;{r.owner}&#36;{flag}&#96;);
  }

  const healthStatus = stalledPartitions.size &gt; 0
    ? &#96;UNHEALTHY (kẹt offset tại &#36;{[...stalledPartitions].map((p) =&gt; &#96;P&#36;{p}&#96;).join(', ')} — cần cảnh báo / restart)&#96;
    : 'HEALTHY (mọi partition đều tiến offset tới High Watermark)';

  console.log('&#92;nTổng kết Mốc 3:');
  console.log(&#96;  labflow-notify-cg   : đã gửi=&#36;{notifySent}/48 | DLT=&#36;{broker.dlt.length} (poison tại P&#36;{poisonPos.partition}@&#36;{poisonPos.offset}) | commit RPC=&#36;{commitRpc} | consumer thừa=&#36;{idleWorkers.length}&#96;);
  console.log(&#96;  Lag &amp; High Watermark: tổng lag notify=&#36;{notifyDesc.totalLag} | bản ghi chờ ISR sau HW=&#36;{notifyDesc.totalUnreplicated} (P&#36;{unreplicatedPos.partition}@&#36;{unreplicatedPos.offset})&#96;);
  console.log(&#96;  labflow-analytics-cg: đọc độc lập=&#36;{analyticsRead} sự kiện | tổng lag analytics=&#36;{analyticsDesc.totalLag} (không ảnh hưởng notify)&#96;);
  console.log(&#96;  Rolling restart 15s : rebalance=&#36;{rollingRebalances} (static=&#36;{STATIC_MEMBERSHIP}) | Health check=&#36;{healthStatus}&#96;);
}
main();</code></pre>
</details>

<p>Run it when your parts are ready:</p>
<pre><code class="language-bash">node labflow/notify-cg.mjs</code></pre>

<p><strong>Reference result</strong> (from an earlier real run, Node.js, macOS arm64; use it to compare, your numbers may differ where the note says so):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 3 — LabFlow Notification Consumer Group (6P, workers=3, poison=dlt, maxPoll=4, static=true) ===

Phân chia partition (labflow-notify-cg):
  notify-pod-1: P0, P3
  notify-pod-2: P1, P4
  notify-pod-3: P2, P5

Bảng đo Lag (tương đương kafka-consumer-groups.sh --describe) — labflow-notify-cg:
PARTITION | CURRENT-OFFSET | HW (READABLE-LEO) | LEADER-LEO | LAG | CONSUMER-ID
P0        | 13             | 13                | 13         | 0   | notify-pod-1
P1        | 8              | 8                 | 8          | 0   | notify-pod-2
P2        | 8              | 8                 | 8          | 0   | notify-pod-3
P3        | 4              | 4                 | 4          | 0   | notify-pod-1
P4        | 8              | 8                 | 9          | 0   | notify-pod-2
P5        | 8              | 8                 | 8          | 0   | notify-pod-3

Tổng kết Mốc 3:
  labflow-notify-cg   : đã gửi=48/48 | DLT=1 (poison tại P0@0) | commit RPC=13 | consumer thừa=0
  Lag &amp; High Watermark: tổng lag notify=0 | bản ghi chờ ISR sau HW=1 (P4@8)
  labflow-analytics-cg: đọc độc lập=17 sự kiện | tổng lag analytics=31 (không ảnh hưởng notify)
  Rolling restart 15s : rebalance=0 (static=true) | Health check=HEALTHY (mọi partition đều tiến offset tới High Watermark)</div>
<p>The run is deterministic, so every number should match.</p>

<h4>Common mistakes</h4>
<ul>
  <li>Committing after every record. It works, but the commit count jumps to one per record.</li>
  <li>Reading up to the leader log end. The record at <code>P4@8</code> is then delivered although it could still be lost.</li>
  <li>Marking a partition as stalled when it is only empty.</li>
</ul>

<p><strong>Why did Notify deliver <code>48/48</code> (<code>lag=0</code>) while Analytics read only <code>17</code> events with <code>lag=31</code>?</strong> In the simulation above, <code>labflow-notify-cg</code> runs 5 <code>poll()</code> rounds and drains all 49 readable records up to the High Watermark (48 valid events + 1 poison pill routed to the DLT), whereas <code>labflow-analytics-cg</code> intentionally runs only <strong>1 short poll round</strong> (taking at most 3 records per partition: <code>6 × 3 = 18</code> offsets, skipping the 1 poison pill at <code>P0@0</code> so <code>17</code> valid events are counted and <code>49 - 18 = 31</code> records remain unread). This <code>lag=31</code> is completely <strong>unrelated to and has zero impact on Notify</strong>, because the two consumer groups track their own independent offsets in <code>__consumer_offsets</code> and consume the same topic at their own pace.</p>

<p><strong>Three optional stretch challenges for strong learners:</strong></p>
<ul>
  <li><strong>Stretch 1 — Trigger a live Partition Stall and watch the Cloudflare-style Health Check catch it:</strong> Run <code>POISON_POLICY=stuck node labflow/notify-cg.mjs</code>. Watch <code>P0</code> freeze at <code>CURRENT-OFFSET=0</code> (<code>LAG=13</code>, <code>notify-pod-1 [STALLED]</code>), dropping delivered notifications from <code>48/48</code> down to <code>36/48</code> while <code>Health check</code> flips to <code>UNHEALTHY</code> — even though <code>P1..P5</code> stay at <code>LAG=0</code>!</li>
  <li><strong>Stretch 2 — Prove the idle-consumer ceiling &amp; dynamic rolling rebalance cost:</strong> Run <code>WORKERS=8 node labflow/notify-cg.mjs</code> to see <code>notify-pod-7</code> and <code>notify-pod-8</code> sit <code>IDLE</code> (<code>consumer thừa=2</code>), then run <code>STATIC_MEMBERSHIP=false node labflow/notify-cg.mjs</code> to compare <code>rebalance=2</code> vs <code>0</code> during a 15-second rolling restart.</li>
  <li><strong>Stretch 3 — Live 2-group &amp; lag drill on your local Docker Kafka 4.4.0 cluster:</strong> Create <code>labflow.bookings</code> with <code>6</code> partitions, produce 30 keyed events using your Milestone 2 producer, start two terminal windows running your consumer under <code>labflow-notify-cg</code>, watch <code>kafka-consumer-groups.sh --describe --group labflow-notify-cg --members --verbose</code> show <code>3</code> partitions each, then launch a 7th consumer to confirm it gets <code>0</code> partitions, and launch a separate terminal with <code>labflow-analytics-cg</code> to verify both groups track independent <code>CURRENT-OFFSET</code> and <code>LAG</code> columns.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run the starter file unchanged: <code>node chay/kafka-3-5-lab/01-khoi-dau-lab-3.mjs</code>. Confirm it starts with <code>[MÔ PHỎNG — không phải Kafka thật]</code> and fails all 4 checks (<code>0/4</code>).</li>
    <li>Edit only the 4 <code>TODO</code> blocks in <code>01-khoi-dau-lab-3.mjs</code>. Deliberately test two intermediate traps: (a) flip only <code>autoOffsetReset: 'earliest'</code> to watch Check 1 stall at offset <code>4</code> (<code>vòng kẹt=4 | lag cuối=8</code>), and (b) set <code>assignmentStrategy: 'round-robin'</code> to watch Check 2 fail on <code>đổi chủ khi rời=8</code> — then fix all 4 blocks to reach <code>4/4 kiểm tra ĐẠT</code>.</li>
    <li>Finish your consumer group, then run <code>labflow/notify-cg.mjs</code> four ways and compare the numbers: default (<code>đã gửi=48/48</code>, <code>tổng lag notify=0</code>, <code>HEALTHY</code>), <code>POISON_POLICY=stuck</code> (<code>đã gửi=36/48</code>, <code>P0 LAG=13 [STALLED]</code>, <code>UNHEALTHY</code>), <code>WORKERS=8</code> (<code>consumer thừa=2</code>: <code>notify-pod-7</code> &amp; <code>notify-pod-8 IDLE</code>), and <code>STATIC_MEMBERSHIP=false</code> (<code>rebalance=2</code> vs <code>0</code>).</li>
    <li>Adapt <code>labflow/notify-cg.mjs</code> to your registered capstone theme, write <code>docs/milestone-3-consumer-spec.md</code> and <code>docs/milestone-3-proof.txt</code>, commit them to your project repository, and create Git tag <code>milestone-3</code>.</li>
  </ol>
  <p><strong>Done when:</strong> your modified <code>01-khoi-dau-lab-3.mjs</code> prints <code>TỔNG KẾT LAB 3: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 3 = 10.0)</code>, you observed both the <code>POISON_POLICY=stuck</code> stall (<code>LAG=13</code>, <code>UNHEALTHY</code>) and <code>WORKERS=8</code> idle pods on <code>labflow/notify-cg.mjs</code>, and your capstone repo has tag <code>milestone-3</code> with spec and proof files.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Poison Pill</span><span class="v">A permanently unparseable/corrupt record that traps an unguarded consumer loop at the same offset until isolated to a Dead-Letter Topic (DLT) and skipped via <code>seek(offset + 1)</code>.</span></div>
  <div class="kv"><span class="k">auto.offset.reset</span><span class="v">Fallback policy (<code>latest</code> default, <code>earliest</code>, <code>none</code>) used <em>only</em> when a group has no committed offset or its offset fell outside retention.</span></div>
  <div class="kv"><span class="k">Consumer Group &amp; Idle Member</span><span class="v">A team sharing a <code>group.id</code> where each partition belongs to at most one consumer; consumers beyond the partition count sit <code>IDLE</code>.</span></div>
  <div class="kv"><span class="k">Next-Offset (+1) Commit Rule</span><span class="v">Kafka stores the offset of the <em>next</em> record to read (<code>lastProcessedOffset + 1</code>) in <code>__consumer_offsets</code>; forgetting <code>+ 1</code> creates an off-by-one duplicate on every restart.</span></div>
  <div class="kv"><span class="k">Hybrid Commit Pattern</span><span class="v">Calling non-blocking <code>commitAsync()</code> during steady-state polling and retrying <code>commitSync()</code> inside <code>onPartitionsRevoked()</code> and <code>finally { close(); }</code>.</span></div>
  <div class="kv"><span class="k">Cooperative Sticky Rebalance</span><span class="v">Incremental reassignment (KIP-429) that revokes only partitions changing owners, keeping unaffected partitions streaming continuously.</span></div>
  <div class="kv"><span class="k">max.poll.interval.ms</span><span class="v">Maximum allowed time (default <code>300000</code> ms) between two <code>poll()</code> calls before the consumer is removed from the group and subsequent commits throw <code>CommitFailedException</code>.</span></div>
  <div class="kv"><span class="k">Static Group Membership</span><span class="v">Assigning a unique persistent <code>group.instance.id</code> (KIP-345) per pod so short rolling restarts within <code>session.timeout.ms</code> trigger zero rebalances.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A production-ready Kafka Consumer layer coordinates all four Chapter 3 pillars: single-threaded <code>poll()</code> + DLT poison-pill isolation + <code>wakeup()</code> shutdown (3.1), partition-matched scaling + sticky assignor + unique <code>group.id</code> per service (3.2), manual after-batch commits obeying <code>+ 1</code> + Hybrid <code>commitSync()</code> on revoke/close (3.3), and cooperative rebalancing + bounded <code>max.poll.records</code> + static membership (3.4).</li>
  <li>Never confuse a <em>permanent</em> Poison Pill (isolate to DLT + advance offset) with a <em>temporary</em> downstream outage (<code>seek()</code> back + backoff/<code>pause()</code> without dumping valid records to DLT).</li>
  <li>Remember client boundaries across languages: Java's <code>KafkaConsumer</code> runs heartbeats on a background thread and supports <code>group.instance.id</code>, whereas Node.js <code>KafkaJS</code> requires explicit <code>heartbeat()</code> inside <code>eachBatch</code> and lacks static membership (evaluate <code>@confluentinc/kafka-javascript</code> when needed).</li>
  <li>Consumer Lag equals <code>High Watermark (readable LOG-END-OFFSET) - CURRENT-OFFSET</code>; pair lag alerts with Cloudflare-style offset-progress checks so wedged consumers never hide behind "connected" liveness probes.</li>
  <li>Manual after-batch commits deliver <strong>at-least-once</strong> safety (zero lost events, possible replays on crash) — never zero duplicates on their own.</li>
  <li>Next up: test your Chapter 3 mastery in <a href="/courses/kafka/learn?lessonSlug=kafka-3-6-quiz">Quiz 3.6</a>, then step into <a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Chapter 4 — Delivery Guarantees</a> to eliminate duplicates end-to-end with PostgreSQL idempotency and Kafka transactions.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Consumer Configs</span><span class="lc-sub">Authoritative reference for all Kafka 4.x consumer parameters (auto.offset.reset, enable.auto.commit, max.poll.records, max.poll.interval.ms, session.timeout.ms, group.instance.id, group.protocol).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Intelligent, Automatic Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Production case study explaining why broker-connection liveness probes miss stalled consumers and how offset/lag-progress checks fix it.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Official guide to @KafkaListener, AckMode.MANUAL_IMMEDIATE, ConsumerAwareRebalanceListener, and DefaultErrorHandler with DeadLetterPublishingRecoverer.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation — Consuming Messages</span><span class="lc-sub">Reference for Node.js KafkaJS eachBatch, resolveOffset, commitOffsets, heartbeat, and graceful disconnect patterns.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka JavaScript Client (librdkafka)</span><span class="lc-sub">Official Node.js client backed by librdkafka offering a KafkaJS-compatible API, native background heartbeats, and static membership support.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Using Apache Kafka to Process 1 Trillion Messages</span><span class="lc-sub">Architecture lessons from 8 years of production Kafka (14 clusters, ~330 nodes), including enforcing a single Protobuf message type per topic on their Messagebus cluster.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.5 · Lab &amp; Mốc dự án 3</span>
<h2>Lab 3: Kiểm toán tầng Consumer LabFlow — và xây dựng Consumer Group gửi thông báo có đo Lag (Mốc dự án 3)</h2>
<p class="lead">Hiểu từng cơ chế riêng lẻ như vòng lặp <code>poll()</code> (kéo bản ghi), Consumer Group (nhóm tiêu thụ), commit offset (lưu vị trí đọc) thủ công hay rebalance (chia lại partition) hợp tác mới chỉ là nửa chặng đường — sự cố production (môi trường thật) luôn nổ ngay tại giao điểm của cả bốn tầng. Trong bài lab tổng hợp Chương 3 này, bạn sẽ tiếp nhận một phiếu cứu hộ thực chiến (<strong>Ticket LF-301</strong>) trên <strong>LabFlow</strong>, sửa cả bốn tầng Consumer đang hỏng trong mô phỏng thuần Node.js chạy thật, và hoàn thiện một Consumer Group gửi thông báo kèm bảng đo consumer lag (độ trễ đọc) theo từng partition để chốt <strong>Mốc dự án 3</strong> cho đề tài xuyên suốt của bạn.</p>

<div class="callout ok">
  <p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3</a> (nhóm tiêu thụ Redis Streams), <a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Redis 8.4</a> (đòi lại việc treo &amp; thư chết), <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Background Jobs 2.3</a> (worker bị treo), <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Background Jobs 3.1</a> (giao ít nhất một lần) và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a> (liveness probe cấu hình sai tự khởi động lại pod khoẻ mạnh): bài này không giảng lại danh sách việc chờ PEL / <code>XAUTOCLAIM</code> của Redis hay khoá timeout của BullMQ. Lab 3 ghép trọn bốn trụ cột Consumer của Apache Kafka từ <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a> thành một ca kiểm toán đầu-cuối và sản phẩm Mốc dự án 3.</p>
</div>

<h3>1. Bối cảnh sự cố &amp; Đề bài thực tế (Ticket LF-301)</h3>
<p>Cổng đăng ký phòng lab đầu học kỳ vừa mở trên <strong>LabFlow</strong>. Producer (bên ghi sự kiện) bạn dựng ở Mốc dự án 2 (<a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2.5</a>) đang ghi mượt các sự kiện vòng đời đơn đặt phòng đúng thứ tự theo key vào topic (kênh nhật ký) <code>labflow.bookings</code> (<code>6</code> partition — 6 quyển sổ tách song song, <code>RF=3</code> — 3 bản sao, <code>min.insync.replicas=2</code> — tối thiểu 2 bản sao đồng bộ). Lúc này hai dịch vụ phía sau cần đọc cùng dòng sự kiện đó: <strong>Dịch vụ Thông báo — Notification Service</strong> (<code>labflow-notify-cg</code>) gửi xác nhận đặt phòng cho sinh viên, và <strong>Dịch vụ Phân tích — Analytics Service</strong> (<code>labflow-analytics-cg</code>) tính tần suất dùng phòng. Hãy hình dung một Consumer Group như <strong>tổ nhân viên văn thư trường đại học cùng đọc bộ sổ giao ca 6 quyển</strong>: mỗi người tự bóc phong bì đọc chữ (<em>Deserializer</em> — bộ giải tuần tự hoá) từ một mốc mở đầu (<em>auto.offset.reset</em> — chính sách chọn mốc đọc đầu), mỗi quyển sổ chỉ giao độc quyền cho một người trong tổ để khỏi giẫm chân nhau (<em>Consumer Group &amp; Assignor</em> — bộ phân chia partition), chỉ kẹp dấu sang dòng <em>kế tiếp</em> sau khi đã giao thư xong (<em>Manual Commit &amp; Hybrid Shutdown</em> — lưu mốc thủ công &amp; tắt êm kết hợp), và bàn giao từng quyển sổ mượt mà lúc đổi ca mà không bắt cả phòng đứng im (<em>Cooperative Rebalance &amp; Static Membership</em> — chia lại hợp tác &amp; thành viên tĩnh). Trong buổi thử tải, cấu hình Consumer viết vội đã làm vỡ cả bốn trạm cùng lúc:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Trạm 1 · 3.1</span>
    <span class="lz-t">Poll, Reset &amp; Poison Pill</span>
    <span class="lz-d">Dùng chung một consumer trên nhiều luồng nổ <code>ConcurrentModificationException</code>, <code>latest</code> bỏ sót 12 đơn đã ghi trước đó, một JSON lỗi (poison pill — bản ghi độc) làm kẹt vòng lặp, và tắt ngang bắt broker chờ 45 giây.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 2 · 3.2</span>
    <span class="lz-t">Nhóm, Scale &amp; Assignor</span>
    <span class="lz-d">Chạy <code>9</code> consumer trên <code>6</code> partition bỏ thừa <code>3</code> pod ngồi chơi, <code>RangeAssignor</code> chia lệch khi đọc nhiều topic, và Analytics lỡ chép trùng <code>group.id</code> của Notify — âm thầm cưa đôi 50% tin của cả hai dịch vụ mà <code>lag=0</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 3 · 3.3</span>
    <span class="lz-t">Commit Offset &amp; Hybrid</span>
    <span class="lz-d">Auto-commit làm mất bản ghi đang nằm trong hàng đợi nền khi sập, commit trước xử lý mất thêm <code>2</code> bản ghi, lỗi lệch 1 đơn vị (off-by-one) đọc lại bản ghi cuối, và chỉ dùng <code>commitAsync()</code> lúc tắt làm mất commit cuối khi mạng chớp nhẹ.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 4 · 3.4</span>
    <span class="lz-t">Rebalance &amp; Static ID</span>
    <span class="lz-d">Rebalance kiểu Eager đóng băng cả <code>8/8</code> partition, lô <code>500 × 800 ms</code> vượt trần <code>max.poll.interval.ms</code> nổ <code>CommitFailedException</code>, và rolling deploy (triển khai cuốn chiếu) kiểu động gây <code>8</code> đợt rebalance thừa thãi.</span>
  </div>
</div>

<p><strong>Các yêu cầu của Ticket LF-301 (đánh số):</strong></p>
<ol>
  <li><strong>Yêu cầu 1 (Bài 3.1 — Vòng <code>poll()</code> đơn luồng, <code>auto.offset.reset</code>, Poison Pill &amp; <code>wakeup()</code> — 2,0 điểm):</strong> Giữ nguyên tắc một luồng <code>poll()</code> cho mỗi consumer (không lỗi <code>ConcurrentModificationException</code>), cho nhóm mới tinh bắt đầu từ offset <code>0</code> để không bỏ sót <code>12</code> bản ghi lịch sử (đồng thời xác nhận nhóm cũ đã có committed offset vẫn đứng yên ở <code>8</code>), cách ly bản ghi hỏng (Poison Pill) tại <code>P0@4</code> sang Dead-Letter Topic (<code>DLT</code> — khay thư chết) và bước qua nó để toàn bộ <code>11/11</code> bản ghi hợp lệ trước High Watermark (<code>HW=12</code> — mốc cao nhất đã chép đủ ISR) được xử lý với <code>0</code> vòng kẹt và <code>lag=0</code>, cùng tắt êm bằng <code>wakeup()</code> + <code>close()</code> để thời gian chờ <code>LeaveGroup</code> (rời nhóm) giảm từ <code>45000 ms</code> xuống <code>0 ms</code>.</li>
  <li><strong>Yêu cầu 2 (Bài 3.2 — Trần Consumer Group, Assignor &amp; Nhóm độc lập — 2,0 điểm):</strong> Cân chỉnh số consumer của <code>labflow-notify-cg</code> khớp <code>6</code> partition sao cho <code>0</code> consumer ngồi chơi (<code>IDLE</code>) mà vẫn đạt SLA (cam kết tốc độ) xả sạch trong <code>&lt;= 4</code> tick (nhớ: consumer chậm nhất quyết định thời gian xả của cả nhóm), chọn bộ phân chia cân đều <code>3</code> topic × <code>4</code> partition với độ lệch <code>0</code> và chỉ chuyển chủ <code>&lt;= 4</code> partition khi một thành viên rời đi, đồng thời cấp cho Analytics một <code>group.id</code> riêng biệt để cả Notify lẫn Analytics đều nhận đủ <code>24/24</code> sự kiện độc lập.</li>
  <li><strong>Yêu cầu 3 (Bài 3.3 — Commit thủ công sau lô, quy tắc <code>+1</code> &amp; Mẫu Hybrid — 2,0 điểm):</strong> Tắt <code>enable.auto.commit</code> (<code>0</code> bản ghi mất do auto-commit), commit <strong>sau khi</strong> xử lý xong từng lô (<code>0</code> bản ghi mất khi pod sập giữa lô trong khi giữ số lượt RPC commit <code>&lt;= 4</code> — chấp nhận đọc lại <code>2</code> bản ghi theo chuẩn at-least-once (ít nhất một lần) để Chương 4 khử trùng), commit đúng <code>lastOffset + 1</code> (<code>0</code> lỗi lệch 1 đơn vị), và dùng <code>commitSync()</code> đồng bộ khi thu hồi partition (revoke) hoặc tắt máy để một cú chớp mạng ngắn không gây lặp <code>4</code> bản ghi lúc tắt.</li>
  <li><strong>Yêu cầu 4 (Bài 3.4 — Cooperative Rebalance, <code>max.poll.interval.ms</code> &amp; Static Membership — 2,0 điểm):</strong> Bỏ Eager Stop-the-World (dừng toàn hệ thống) sang <code>cooperative-sticky</code> (hoặc giao thức <code>consumer</code> của Kafka 4.0+ / KIP-848) để lúc mở rộng chỉ thu hồi <code>2/8</code> partition và giữ thông lượng tối thiểu ở <code>60</code> bản ghi/tick, hạ <code>max.poll.records</code> để thời gian xử lý một lô nằm gọn dưới <code>max.poll.interval.ms</code> (<code>0</code> lần bị đá, <code>0</code> lỗi <code>CommitFailedException</code>), và bật Static Group Membership (thành viên tĩnh KIP-345) với <code>group.instance.id</code> <strong>duy nhất</strong> cho từng pod trong ngưỡng <code>session.timeout.ms</code> có giới hạn để rolling deploy gây <code>0</code> rebalance và <code>0</code> lỗi bị chặn (fenced). <em>Rào kỹ thuật của LabFlow:</em> Kafka thật cho phép nới <code>max.poll.interval.ms</code> và <code>session.timeout.ms</code> rất lớn, nhưng Kiểm tra 4 chặn <code>maxPollIntervalMs &lt;= 300000</code> và <code>30000 &lt;= sessionTimeoutMs &lt;= 60000</code> để bạn sửa đúng cỡ lô thay vì che giấu consumer treo suốt 10 phút.</li>
  <li><strong>Yêu cầu 5 (Mốc dự án 3 — Notification Consumer Group &amp; Bảng đo Lag — 2,0 điểm):</strong> Xây dựng (hoặc điều chỉnh) Consumer Group gửi thông báo + nhóm Analytics độc lập cho đề tài cuối khoá bạn đã đăng ký, có cách ly poison pill sang DLT, bảng đo lag theo từng partition (tách bạch High Watermark với Leader LEO chưa kịp nhân bản), kiểm tra sức khoẻ theo tiến độ offset kiểu Cloudflare, tài liệu <code>docs/milestone-3-consumer-spec.md</code>, bằng chứng chạy CLI thật trên cụm Kafka 4.4.0 cục bộ và nhãn Git <code>milestone-3</code>.</li>
</ol>

<h3>2. Mã khởi đầu — chạy ngay để thấy cả 4 kiểm tra đều FAIL</h3>
<p>Mở (hoặc sao chép) tệp <code>chay/kafka-3-5-lab/01-khoi-dau-lab-3.mjs</code> và chạy bằng Node.js thuần (Node 22+, không cần cài gói npm). Đây là <strong>mô phỏng</strong> cơ chế bên trong của Apache Kafka Consumer (không phải broker Kafka thật). Bạn <strong>chỉ sửa 4 khối cấu hình <code>TODO</code></strong> ở đầu tệp — không sửa phần khung chấm điểm tự động bên dưới:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-3-5-lab/01-khoi-dau-lab-3.mjs</span>
<span class="tok-comment">// MÔ PHỎNG thuần Node.js (không cần cài gói npm, không phải Kafka broker thật).</span>
<span class="tok-comment">// Bối cảnh: Ticket LF-301 — Kiểm toán &amp; sửa lỗi tầng Consumer Chương 3 của LabFlow (Bài 3.1 -&gt; 3.4).</span>
<span class="tok-comment">// Chỉ sửa 4 khối TODO ở đầu tệp cho đến khi cả 4 kiểm tra in PASS (8.0/8.0 điểm phần mã).</span>

<span class="tok-comment">// TODO 1 (Bài 3.1 — Poll loop, Deserializer, auto.offset.reset &amp; Tắt êm wakeup):</span>
const BASIC_CONSUMER_CONFIG = {
  autoOffsetReset: 'latest',          <span class="tok-comment">// Gợi ý: 'latest' | 'earliest' | 'none'</span>
  poisonPillPolicy: 'rethrow-stuck',  <span class="tok-comment">// Gợi ý: 'rethrow-stuck' | 'dlt-and-seek'</span>
  multiThreadPoll: true,              <span class="tok-comment">// true = gọi poll() từ 2 luồng cùng một KafkaConsumer</span>
  gracefulWakeupClose: false,         <span class="tok-comment">// false = thoát ngang, không wakeup() + close() / LeaveGroup</span>
};

<span class="tok-comment">// TODO 2 (Bài 3.2 — Consumer Group, Assignor &amp; Nhóm đọc độc lập):</span>
const GROUP_CONFIG = {
  partitions: 6,                      <span class="tok-comment">// Giữ nguyên 6 partition của topic labflow.bookings</span>
  notifyConsumers: 9,                 <span class="tok-comment">// Số consumer trong nhóm labflow-notify-cg</span>
  assignmentStrategy: 'range',        <span class="tok-comment">// Gợi ý: 'range' | 'round-robin' | 'cooperative-sticky'</span>
  analyticsGroupId: 'labflow-notify-cg', <span class="tok-comment">// group.id của dịch vụ Analytics</span>
};

<span class="tok-comment">// TODO 3 (Bài 3.3 — Commit offset thủ công, quy tắc +1 &amp; Mẫu Hybrid):</span>
const COMMIT_CONFIG = {
  enableAutoCommit: true,             <span class="tok-comment">// true = auto-commit hẹn giờ mỗi 5000ms khi poll()</span>
  commitTiming: 'before-process',     <span class="tok-comment">// Gợi ý: 'before-process' | 'after-batch' | 'after-each-record'</span>
  commitNextOffsetPlusOne: false,     <span class="tok-comment">// false = commit nhầm đúng offset cuối thay vì offset + 1</span>
  syncCommitOnRevokeAndClose: false,  <span class="tok-comment">// false = chỉ commitAsync() không retry khi revoke/close</span>
};

<span class="tok-comment">// TODO 4 (Bài 3.4 — Rebalance, max.poll.interval.ms &amp; Static Membership):</span>
const REBALANCE_CONFIG = {
  rebalanceProtocol: 'eager',         <span class="tok-comment">// Gợi ý: 'eager' | 'cooperative-sticky' | 'consumer'</span>
  maxPollRecords: 500,                <span class="tok-comment">// Mặc định Kafka 4.x = 500 (nhưng mỗi bản ghi tốn 800ms!)</span>
  maxPollIntervalMs: 300000,          <span class="tok-comment">// Mặc định Kafka 4.x = 300000ms (chính sách LabFlow &lt;= 300000)</span>
  staticGroupInstanceId: false,       <span class="tok-comment">// false = dynamic membership (gửi LeaveGroup khi restart)</span>
  uniqueInstanceIds: false,           <span class="tok-comment">// false = 2 pod dùng trùng group.instance.id</span>
  sessionTimeoutMs: 45000,            <span class="tok-comment">// Mặc định Kafka 4.x = 45000ms (chính sách LabFlow 30000..60000)</span>
};

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// KHUNG MÔ PHỎNG &amp; CHẤM ĐIỂM TỰ ĐỘNG (không sửa phần bên dưới)</span>
<span class="tok-comment">// ============================================================================</span>
function runCheck1() {
  <span class="tok-comment">// Topic P0 có 14 bản ghi (0..13), nhưng High Watermark = 12 (bản ghi 12..13 chưa chép đủ ISR).</span>
  <span class="tok-comment">// Bản ghi offset 4 là Poison Pill (JSON lỗi không thể giải tuần tự hoá).</span>
  const highWatermark = 12;
  const poisonOffset = 4;
  const log = Array.from({ length: 14 }, (_, offset) =&gt; ({
    offset,
    raw: offset === poisonOffset
      ? '{corrupt-json'
      : JSON.stringify({ bookingId: &#96;BK-&#36;{String(100 + offset)}&#96;, step: 'BOOKING_CONFIRMED' }),
  }));

  const threadError = BASIC_CONSUMER_CONFIG.multiThreadPoll
    ? 'ConcurrentModificationException'
    : 'none';

  <span class="tok-comment">// Nhóm mới chưa có committed offset -&gt; auto.offset.reset kích hoạt</span>
  let pos = BASIC_CONSUMER_CONFIG.autoOffsetReset === 'earliest'
    ? 0
    : BASIC_CONSUMER_CONFIG.autoOffsetReset === 'latest'
      ? highWatermark
      : -1;

  let validProcessed = 0;
  let dltRouted = 0;
  let stuckPolls = 0;
  let missingHistory = 0;

  if (pos === -1) {
    missingHistory = highWatermark;
  } else {
    missingHistory = pos;
    let pollRounds = 0;
    while (pos &lt; highWatermark &amp;&amp; pollRounds &lt; 5) {
      pollRounds++;
      const batch = log.slice(pos, Math.min(pos + 4, highWatermark));
      for (const rec of batch) {
        try {
          JSON.parse(rec.raw);
          validProcessed++;
          pos = rec.offset + 1;
        } catch {
          if (BASIC_CONSUMER_CONFIG.poisonPillPolicy === 'dlt-and-seek') {
            dltRouted++;
            pos = rec.offset + 1;
          } else {
            stuckPolls++;
            break;
          }
        }
      }
    }
  }

  <span class="tok-comment">// Luật vàng: nhóm cũ đã có committed=8 KHÔNG bị tua ngược dù auto.offset.reset='earliest'</span>
  const existingGroupCommitted = 8;
  const existingGroupStart = existingGroupCommitted;
  const shutdownWaitMs = BASIC_CONSUMER_CONFIG.gracefulWakeupClose ? 0 : 45000;
  const finalLag = pos === -1 ? highWatermark : highWatermark - pos;

  const pass =
    threadError === 'none' &amp;&amp;
    missingHistory === 0 &amp;&amp;
    validProcessed === 11 &amp;&amp;
    dltRouted === 1 &amp;&amp;
    stuckPolls === 0 &amp;&amp;
    finalLag === 0 &amp;&amp;
    existingGroupStart === 8 &amp;&amp;
    shutdownWaitMs === 0;

  return {
    pass,
    detail: &#96;lỗi đa luồng=&#36;{threadError} | bỏ sót lịch sử=&#36;{missingHistory} | hợp lệ=&#36;{validProcessed}/11 | DLT=&#36;{dltRouted} | vòng kẹt=&#36;{stuckPolls} | lag cuối=&#36;{finalLag} | chờ LeaveGroup=&#36;{shutdownWaitMs}ms&#96;,
  };
}

function assignRange(topics, partitionsPerTopic, members) {
  const out = Object.fromEntries(members.map((m) =&gt; [m, []]));
  for (const t of topics) {
    const base = Math.floor(partitionsPerTopic / members.length);
    const rem = partitionsPerTopic % members.length;
    let cursor = 0;
    members.forEach((m, idx) =&gt; {
      const take = base + (idx &lt; rem ? 1 : 0);
      for (let k = 0; k &lt; take; k++) out[m].push(&#96;&#36;{t}:&#36;{cursor++}&#96;);
    });
  }
  return out;
}

function assignRoundRobin(topics, partitionsPerTopic, members) {
  const out = Object.fromEntries(members.map((m) =&gt; [m, []]));
  const all = [];
  for (const t of topics) for (let p = 0; p &lt; partitionsPerTopic; p++) all.push(&#96;&#36;{t}:&#36;{p}&#96;);
  all.forEach((tp, i) =&gt; out[members[i % members.length]].push(tp));
  return out;
}

function assignSticky(topics, partitionsPerTopic, members, prevOwner) {
  const out = Object.fromEntries(members.map((m) =&gt; [m, []]));
  const all = [];
  for (const t of topics) for (let p = 0; p &lt; partitionsPerTopic; p++) all.push(&#96;&#36;{t}:&#36;{p}&#96;);
  const maxPer = Math.ceil(all.length / members.length);
  const unassigned = [];
  for (const tp of all) {
    const owner = prevOwner.get(tp);
    if (owner &amp;&amp; out[owner] &amp;&amp; out[owner].length &lt; maxPer) out[owner].push(tp);
    else unassigned.push(tp);
  }
  for (const tp of unassigned) {
    members.sort((a, b) =&gt; out[a].length - out[b].length);
    out[members[0]].push(tp);
  }
  return out;
}

function runCheck2() {
  const P = GROUP_CONFIG.partitions;
  const C = Math.max(1, GROUP_CONFIG.notifyConsumers);
  const active = Math.min(P, C);
  const idleConsumers = Math.max(0, C - P);

  <span class="tok-comment">// 120 sự kiện rải đều 6 partition (20/partition), mỗi consumer xử lý 5 sự kiện/tick</span>
  const maxPartitionsPerConsumer = Math.ceil(P / active);
  const drainTicks = Math.ceil((maxPartitionsPerConsumer * 20) / 5);

  <span class="tok-comment">// Kiểm tra bộ phân chia trên 3 topic x 4 partition = 12 partition cho 3 consumer (c1, c2, c3 -&gt; c3 rời đi)</span>
  const topics = ['labflow.bookings', 'labflow.devices', 'labflow.alerts'];
  const members3 = ['c1', 'c2', 'c3'];
  const members2 = ['c1', 'c2'];
  const strat = GROUP_CONFIG.assignmentStrategy;

  const plan3 = strat === 'range'
    ? assignRange(topics, 4, members3)
    : strat === 'round-robin'
      ? assignRoundRobin(topics, 4, members3)
      : assignSticky(topics, 4, members3, new Map());

  const counts3 = members3.map((m) =&gt; plan3[m].length);
  const skew3 = Math.max(...counts3) - Math.min(...counts3);

  const owner3 = new Map();
  for (const m of members3) for (const tp of plan3[m]) owner3.set(tp, m);

  const plan2 = strat === 'range'
    ? assignRange(topics, 4, members2)
    : strat === 'round-robin'
      ? assignRoundRobin(topics, 4, members2)
      : assignSticky(topics, 4, members2, owner3);

  let movedOnLeave = 0;
  for (const m of members2) {
    for (const tp of plan2[m]) if (owner3.get(tp) !== m) movedOnLeave++;
  }

  <span class="tok-comment">// Kiểm tra nhóm đọc độc lập trên 24 sự kiện (6 partition x 4 bản ghi)</span>
  const sameGroupBug = GROUP_CONFIG.analyticsGroupId === 'labflow-notify-cg' || !GROUP_CONFIG.analyticsGroupId;
  const notifyGot = sameGroupBug ? 12 : 24;
  const analyticsGot = sameGroupBug ? 12 : 24;

  const pass =
    P === 6 &amp;&amp;
    idleConsumers === 0 &amp;&amp;
    drainTicks &lt;= 4 &amp;&amp;
    skew3 === 0 &amp;&amp;
    movedOnLeave &lt;= 4 &amp;&amp;
    notifyGot === 24 &amp;&amp;
    analyticsGot === 24;

  return {
    pass,
    detail: &#96;consumer thừa(IDLE)=&#36;{idleConsumers} | drain=&#36;{drainTicks} tick (chuẩn &lt;=4) | lệch Assignor=&#36;{skew3} (đổi chủ khi rời=&#36;{movedOnLeave}) | Notify=&#36;{notifyGot}/24, Analytics=&#36;{analyticsGot}/24&#96;,
  };
}

function runCheck3() {
  <span class="tok-comment">// 1) Auto-commit khi giao việc nền: poll 0..5 -&gt; đẩy sang queue nền -&gt; poll tiếp commit 6 khi 3..5 còn trong RAM -&gt; sập</span>
  const autoCommitLost = COMMIT_CONFIG.enableAutoCommit ? 3 : 0;

  <span class="tok-comment">// 2) Commit thủ công trên 12 bản ghi (3 lô x 4), pod sập sau khi xong offset 4 và 5 của lô [4,5,6,7]</span>
  let manualLost = 0;
  let crashReplays = 0;
  let commitRpc = 0;
  if (COMMIT_CONFIG.commitTiming === 'before-process') {
    manualLost = 2;
    crashReplays = 0;
    commitRpc = 3;
  } else if (COMMIT_CONFIG.commitTiming === 'after-batch') {
    manualLost = 0;
    crashReplays = 2;
    commitRpc = 3;
  } else {
    manualLost = 0;
    crashReplays = 1;
    commitRpc = 12;
  }

  <span class="tok-comment">// 3) Quy tắc offset KẾ TIẾP (+1): xử lý xong offset 11 phải commit 12</span>
  const committedAfter11 = COMMIT_CONFIG.commitNextOffsetPlusOne ? 12 : 11;
  const offByOneReplay = committedAfter11 === 12 ? 0 : 1;

  <span class="tok-comment">// 4) Revoke / tắt êm gặp 1 lỗi mạng tạm thời trên lô cuối (4 bản ghi)</span>
  const shutdownReplays = COMMIT_CONFIG.syncCommitOnRevokeAndClose ? 0 : 4;

  const pass =
    autoCommitLost === 0 &amp;&amp;
    manualLost === 0 &amp;&amp;
    commitRpc &lt;= 4 &amp;&amp;
    offByOneReplay === 0 &amp;&amp;
    shutdownReplays === 0;

  return {
    pass,
    detail: &#96;mất do auto-commit=&#36;{autoCommitLost} | mất khi sập=&#36;{manualLost} | RPC commit=&#36;{commitRpc} (trùng at-least-once khi sập=&#36;{crashReplays}) | lệch off-by-one=&#36;{offByOneReplay} | trùng khi revoke/tắt=&#36;{shutdownReplays}&#96;,
  };
}

function runCheck4() {
  const proto = REBALANCE_CONFIG.rebalanceProtocol;
  const isCooperativeOrNextGen = proto === 'cooperative-sticky' || proto === 'consumer';
  <span class="tok-comment">// 8 partition, thêm consumer thứ 4 (chỉ 2/8 partition cần đổi chủ)</span>
  const revokedOnScale = isCooperativeOrNextGen ? 2 : 8;
  const minThroughput = isCooperativeOrNextGen ? 60 : 0;

  <span class="tok-comment">// Mỗi bản ghi tốn 800ms xử lý, tổng 400 bản ghi</span>
  const msPerRecord = 800;
  const batchMs = REBALANCE_CONFIG.maxPollRecords * msPerRecord;
  const pollPolicyValid =
    REBALANCE_CONFIG.maxPollRecords &gt;= 1 &amp;&amp;
    REBALANCE_CONFIG.maxPollIntervalMs &lt;= 300000;

  const kickedOut = !pollPolicyValid || batchMs &gt; REBALANCE_CONFIG.maxPollIntervalMs ? 3 : 0;
  const commitFailed = kickedOut;
  const committedRecords = kickedOut === 0 ? 400 : 0;

  <span class="tok-comment">// Rolling deploy 4 pod, mỗi pod khởi động lại mất 15 giây (15000ms)</span>
  const restartMs = 15000;
  const sessionValid =
    REBALANCE_CONFIG.sessionTimeoutMs &gt;= 30000 &amp;&amp;
    REBALANCE_CONFIG.sessionTimeoutMs &lt;= 60000;

  let deployRebalances = 8;
  let fencedErrors = 0;
  if (REBALANCE_CONFIG.staticGroupInstanceId) {
    if (!REBALANCE_CONFIG.uniqueInstanceIds) {
      fencedErrors = 2;
      deployRebalances = 4;
    } else if (restartMs &lt; REBALANCE_CONFIG.sessionTimeoutMs) {
      deployRebalances = 0;
    }
  }

  const pass =
    isCooperativeOrNextGen &amp;&amp;
    minThroughput &gt;= 60 &amp;&amp;
    pollPolicyValid &amp;&amp;
    kickedOut === 0 &amp;&amp;
    commitFailed === 0 &amp;&amp;
    committedRecords === 400 &amp;&amp;
    sessionValid &amp;&amp;
    fencedErrors === 0 &amp;&amp;
    deployRebalances === 0;

  return {
    pass,
    detail: &#96;thu hồi lúc scale=&#36;{revokedOnScale}/8 (min thông lượng=&#36;{minThroughput}/tick) | lô=&#36;{batchMs}ms/&#36;{REBALANCE_CONFIG.maxPollIntervalMs}ms (bị đá=&#36;{kickedOut}, CommitFailed=&#36;{commitFailed}) | rolling deploy rebalance=&#36;{deployRebalances} (fenced=&#36;{fencedErrors})&#96;,
  };
}

function main() {
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log('=== Lab 3 (Khởi đầu): Kiểm toán tầng Consumer LabFlow Chương 3 (Ticket LF-301) ===&#92;n');
  const checks = [
    ['Kiểm tra 1 (Bài 3.1 — Poll loop, Deserializer, Reset &amp; Tắt êm)', runCheck1()],
    ['Kiểm tra 2 (Bài 3.2 — Consumer Group, Assignor &amp; Nhóm độc lập)', runCheck2()],
    ['Kiểm tra 3 (Bài 3.3 — Commit thủ công, +1 &amp; Mẫu Hybrid)', runCheck3()],
    ['Kiểm tra 4 (Bài 3.4 — Rebalance, max.poll.interval &amp; Static ID)', runCheck4()],
  ];
  let passed = 0;
  for (const [label, res] of checks) {
    if (res.pass) passed++;
    console.log(&#96;[&#36;{res.pass ? 'PASS' : 'FAIL'}] &#36;{label}&#96;);
    console.log(&#96;       &#36;{res.detail}&#96;);
  }
  console.log(&#96;&#92;nTỔNG KẾT LAB 3: &#36;{passed}/4 kiểm tra ĐẠT (&#36;{(passed * 2.0).toFixed(1)}/8.0 điểm phần mã; cộng 2.0 điểm Mốc 3 = 10.0)&#96;);
}
main();</code></pre>

<p>Output chạy thật trên máy soạn (<code>macOS arm64, Node v26.8.1</code>; mọi con số đều tất định và sẽ khớp y hệt trên máy bạn):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 3 (Khởi đầu): Kiểm toán tầng Consumer LabFlow Chương 3 (Ticket LF-301) ===

[FAIL] Kiểm tra 1 (Bài 3.1 — Poll loop, Deserializer, Reset &amp; Tắt êm)
       lỗi đa luồng=ConcurrentModificationException | bỏ sót lịch sử=12 | hợp lệ=0/11 | DLT=0 | vòng kẹt=0 | lag cuối=0 | chờ LeaveGroup=45000ms
[FAIL] Kiểm tra 2 (Bài 3.2 — Consumer Group, Assignor &amp; Nhóm độc lập)
       consumer thừa(IDLE)=3 | drain=4 tick (chuẩn &lt;=4) | lệch Assignor=3 (đổi chủ khi rời=3) | Notify=12/24, Analytics=12/24
[FAIL] Kiểm tra 3 (Bài 3.3 — Commit thủ công, +1 &amp; Mẫu Hybrid)
       mất do auto-commit=3 | mất khi sập=2 | RPC commit=3 (trùng at-least-once khi sập=0) | lệch off-by-one=1 | trùng khi revoke/tắt=4
[FAIL] Kiểm tra 4 (Bài 3.4 — Rebalance, max.poll.interval &amp; Static ID)
       thu hồi lúc scale=8/8 (min thông lượng=0/tick) | lô=400000ms/300000ms (bị đá=3, CommitFailed=3) | rolling deploy rebalance=8 (fenced=0)

TỔNG KẾT LAB 3: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 3 = 10.0)</div>

<p>Hãy đọc kỹ từng chỉ số hỏng như một kỹ sư trực sự cố (on-call SRE) trước khi sửa dòng mã nào:</p>
<ul>
  <li><strong>Kiểm tra 1:</strong> Dùng chung một consumer ở hai luồng nổ <code>ConcurrentModificationException</code>, <code>autoOffsetReset='latest'</code> nhảy qua trọn <code>12</code> bản ghi đang nằm trước High Watermark (<code>HW=12</code>), và không gọi <code>wakeup()</code> + <code>close()</code> khiến broker phải đợi đủ <code>45000 ms</code> (<code>session.timeout.ms</code> — hạn hết phiên) mới phát hiện thành viên đã chết. <em>Chú ý cái bẫy ẩn:</em> ở lần chạy khởi đầu, <code>vòng kẹt=0</code> chỉ vì <code>latest</code> đã nhảy vọt qua offset <code>4</code>! Ngay giây phút bạn sửa <code>autoOffsetReset='earliest'</code> mà quên sửa <code>poisonPillPolicy</code>, consumer sẽ đọc tới offset <code>0..3</code> rồi kẹt cứng tại offset <code>4</code> (<code>hợp lệ=4/11 | vòng kẹt=4 | lag cuối=8</code>).</li>
  <li><strong>Kiểm tra 2:</strong> Chạy <code>9</code> consumer trên <code>6</code> partition bỏ lãng phí <code>3</code> pod ngồi chơi, <code>RangeAssignor</code> chia lệch <code>6/3/3</code> trên 3 topic (<code>lệch Assignor=3</code>), còn việc Analytics dùng trùng <code>labflow-notify-cg</code> âm thầm cưa đôi luồng dữ liệu thành <code>12/24</code> và <code>12/24</code>. <em>Chú ý cái bẫy thứ hai:</em> đổi sang <code>round-robin</code> sẽ xoá lệch tải (<code>0</code>) nhưng vẫn FAIL vì lúc một thành viên rời đi nó làm đổi chủ tới <code>8</code> partition (<code>&gt; 4</code>)!</li>
  <li><strong>Kiểm tra 3:</strong> Bật <code>enableAutoCommit=true</code> làm mất <code>3</code> bản ghi đang nằm trong hàng đợi xử lý nền khi pod sập, <code>commitTiming='before-process'</code> mất thêm <code>2</code> bản ghi giữa lô, quên <code>+1</code> sinh trùng lệch 1 đơn vị mỗi lần khởi động lại êm, và chỉ dùng <code>commitAsync()</code> lúc tắt làm lặp <code>4</code> bản ghi khi gặp một cú chớp mạng ngắn.</li>
  <li><strong>Kiểm tra 4:</strong> Giao thức <code>eager</code> đóng băng cả <code>8/8</code> partition (<code>0</code> bản ghi/tick), lô <code>500 × 800 ms = 400000 ms &gt; 300000 ms</code> khiến consumer bị đá khỏi nhóm và nổ <code>CommitFailedException</code>, còn triển khai cuốn chiếu kiểu động gây <code>8</code> đợt rebalance trên <code>4</code> pod. <em>Chú ý cái bẫy thứ ba:</em> bật <code>staticGroupInstanceId=true</code> mà để <code>uniqueInstanceIds=false</code> sẽ nổ ngay <code>fenced=2</code> (<code>FencedInstanceIdException</code> — lỗi trùng mã thành viên tĩnh)!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng <code>KafkaJS</code> trên Node.js hoạt động y hệt <code>KafkaConsumer</code> Java chính thức ở khoản heartbeat, commit và static membership.</strong> Trước khi chép nguyên cấu hình Java sang Node.js, hãy nhớ ba điểm khác biệt cốt tử đã học ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>: (1) <code>KafkaConsumer</code> Java có <em>luồng nền heartbeat riêng</em> (tách khỏi vòng <code>poll()</code> cho tới khi quá <code>max.poll.interval.ms</code>), còn <code>KafkaJS</code> <strong>không có bộ đếm giờ heartbeat chạy nền</strong> — cả lệnh <code>await</code> I/O chậm trong <code>eachMessage</code> lẫn tác vụ CPU nghẽn event loop quá <code>sessionTimeout</code> đều làm consumer bị đá khỏi nhóm (hãy dùng <code>eachBatch</code> + gọi định kỳ <code>await heartbeat()</code> + kiểm tra <code>isStale()</code>); (2) Java mặc định <code>enable.auto.commit=true</code> hẹn giờ mỗi 5 giây bên trong <code>poll()</code>, còn <code>KafkaJS</code> đánh dấu (<code>resolve</code>) offset trong RAM sau mỗi <code>eachMessage</code> và commit ở cuối lô đã fetch (hoặc commit thêm giữa lô nếu bạn đặt <code>autoCommitInterval</code> / <code>autoCommitThreshold</code>); và (3) <code>KafkaJS</code> <strong>không</strong> hỗ trợ Static Group Membership KIP-345 (<code>group.instance.id</code>) — nếu đội Node.js cần thành viên tĩnh, heartbeat chuẩn <code>librdkafka</code> hay tính năng giao thức mới, hãy đánh giá <code>@confluentinc/kafka-javascript</code> và luôn kiểm tra tình trạng bảo trì của thư viện trên GitHub/npm trước khi đưa lên production.</p></div>

<h3>3. Gợi ý theo 3 bậc (tự làm trước, kẹt mới đọc tiếp)</h3>
<p>Hãy sửa trên một bản sao của tệp khởi đầu và tự làm các khối TODO trước. Kẹt ở đâu thì mở từng nấc một, đừng mở cả ba cùng lúc.</p>

<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li><strong>TODO 1:</strong> Tuyệt đối không dùng chung một <code>KafkaConsumer</code> giữa nhiều luồng. Cấp cho nhóm thông báo mới tinh chính sách reset đọc từ offset 0 (nhớ Luật vàng: nhóm cũ đã có offset không hề bị ảnh hưởng), bắt lỗi giải tuần tự hoá vĩnh viễn để đẩy sang DLT và nhích offset tiếp, và luôn đánh thức/đóng êm khi nhận <code>SIGTERM</code>.</li>
  <li><strong>TODO 2:</strong> Trên <code>6</code> partition, mỗi partition <code>20</code> sự kiện với tốc độ <code>5</code> sự kiện/tick, kể cả chạy <code>5</code> consumer vẫn có một consumer ôm <code>2</code> partition (tốn <code>8</code> tick) — chỉ khi số consumer bằng đúng số partition mới xả xong trong <code>4</code> tick với <code>0</code> pod thừa. Chọn bộ phân chia có độ lệch đa-topic bằng 0 <em>và</em> giữ nguyên chủ cũ khi có thành viên rời đi, đồng thời không bao giờ dùng chung <code>group.id</code> giữa hai dịch vụ khác nghiệp vụ.</li>
  <li><strong>TODO 3:</strong> Tắt auto-commit chạy ngầm, chọn chiến lược commit thủ công sau lô (0 mất dữ liệu, ít lượt RPC commit tới broker — phần chống trùng để Chương 4 xử lý), nhớ Kafka lưu offset <em>kế tiếp</em> sẽ đọc (<code>+ 1</code>), và luôn chốt bước thu hồi/tắt máy bằng commit đồng bộ có tự thử lại.</li>
  <li><strong>TODO 4:</strong> Thay rebalance kiểu Eager bằng giao thức hợp tác tăng dần (hoặc giao thức <code>consumer</code> phía server từ Kafka 4.0+), hạ <code>max.poll.records</code> sao cho thời gian xử lý một lô nằm gọn dưới <code>max.poll.interval.ms</code> (chừa biên an toàn cho lúc mạng chậm — không nới <code>max.poll.interval.ms</code>), và cấp cho mỗi pod một <code>group.instance.id</code> tĩnh <em>duy nhất</em> để cú restart 15 giây lọt gọn trong <code>session.timeout.ms</code> 45 giây.</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — khoá cấu hình cần dùng và bài cần ôn</strong></summary>
<p>Kiểm tra 1 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1</a>, Kiểm tra 2 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>, Kiểm tra 3 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a>, Kiểm tra 4 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>. Các trường ứng với cấu hình Kafka 4.x thật như sau:</p>
<table>
  <thead>
    <tr>
      <th>Trường mô phỏng (Lab 3)</th>
      <th>Cấu hình / API Kafka 4.x Consumer thật</th>
      <th>Mặc định Kafka 4.x &amp; nguyên tắc an toàn LabFlow</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><code>autoOffsetReset</code></td><td><code>auto.offset.reset</code></td><td>Mặc định <code>latest</code>; dùng <code>earliest</code> khi nhóm mới không được bỏ sót lịch sử (chỉ kích hoạt khi chưa có committed offset hoặc offset đã bị retention xoá quá hạn).</td></tr>
    <tr><td><code>poisonPillPolicy</code></td><td><code>ErrorHandlingDeserializer</code> / <code>try/catch</code> + DLT + <code>seek(offset + 1)</code></td><td>Cách ly bản ghi hỏng <em>vĩnh viễn</em> sang DLT để không kẹt partition; với lỗi <em>tạm thời</em> (CSDL/API sập), <code>seek()</code> lùi lại + backoff/<code>pause()</code> chứ không ném bản ghi hợp lệ vào DLT.</td></tr>
    <tr><td><code>gracefulWakeupClose</code></td><td><code>consumer.wakeup()</code> + <code>finally { consumer.close(); }</code></td><td>Gửi ngay <code>LeaveGroup</code> (với thành viên động) thay vì bắt nhóm chờ trọn <code>session.timeout.ms</code> (<code>45000</code> ms) mới chia lại partition.</td></tr>
    <tr><td><code>notifyConsumers</code></td><td>Số replica pod × số luồng consumer</td><td>Luôn giữ tổng số consumer hoạt động <code>&lt;=</code> số partition; phần dư sẽ ngồi chơi <code>IDLE</code>.</td></tr>
    <tr><td><code>assignmentStrategy</code> &amp; <code>rebalanceProtocol</code></td><td><code>partition.assignment.strategy</code> (classic) / <code>group.protocol=consumer</code> (Kafka 4.0+, KIP-848)</td><td>Mặc định classic <code>[RangeAssignor, CooperativeStickyAssignor]</code> chạy Range trước; hãy chỉ định rõ <code>CooperativeStickyAssignor</code> (nâng cấp cuốn chiếu 2 đợt từ Eager) hoặc KIP-848 <code>group.protocol=consumer</code> (bỏ các khoá riêng classic).</td></tr>
    <tr><td><code>analyticsGroupId</code></td><td><code>group.id</code></td><td>Phải duy nhất cho từng dịch vụ nghiệp vụ đọc độc lập (quy ước: <code>&lt;env&gt;.&lt;service&gt;.&lt;purpose&gt;</code>).</td></tr>
    <tr><td><code>enableAutoCommit</code> &amp; <code>syncCommitOnRevokeAndClose</code></td><td><code>enable.auto.commit</code> + <code>commitAsync()</code> / <code>commitSync()</code></td><td>Mặc định <code>true</code> (<code>5000</code> ms); đặt <code>false</code> cho luồng quan trọng và dùng Mẫu Hybrid (<code>commitAsync</code> trong vòng lặp, <code>commitSync</code> trong <code>onPartitionsRevoked</code> &amp; <code>finally</code>).</td></tr>
    <tr><td><code>maxPollRecords</code> &amp; <code>maxPollIntervalMs</code></td><td><code>max.poll.records</code> / <code>max.poll.interval.ms</code></td><td>Mặc định <code>500</code> và <code>300000</code> ms (5 phút); giảm <code>max.poll.records</code> để thời gian xử lý lô trường hợp xấu nhất thấp hơn nhiều <code>max.poll.interval.ms</code>.</td></tr>
    <tr><td><code>staticGroupInstanceId</code> &amp; <code>sessionTimeoutMs</code></td><td><code>group.instance.id</code> (KIP-345) / <code>session.timeout.ms</code> / <code>heartbeat.interval.ms</code></td><td>Mặc định: không đặt, <code>45000</code> ms, <code>3000</code> ms; gán mã cố định duy nhất theo từng pod (vd số thứ tự StatefulSet) để rolling restart ngắn gây <code>0</code> rebalance.</td></tr>
  </tbody>
</table>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Khung dưới đây đúng hình dạng nhưng chưa có quyết định nào. Thay từng <code>undefined</code> bằng giá trị của bạn và giải thích được mỗi giá trị trong một câu. Để nguyên thì các kiểm tra không đạt.</p>
<pre><code class="language-javascript">const BASIC_CONSUMER_CONFIG = {
  autoOffsetReset: undefined, <span class="tok-comment">// TODO: nhóm mới tinh cũng phải thấy sự kiện cũ: 'latest' | 'earliest' | 'none'</span>
  poisonPillPolicy: undefined, <span class="tok-comment">// TODO: một bản ghi hỏng không được chặn cả partition: 'rethrow-stuck' | 'dlt-and-seek'</span>
  multiThreadPoll: undefined, <span class="tok-comment">// TODO: hai luồng có được dùng chung một KafkaConsumer không?</span>
  gracefulWakeupClose: undefined, <span class="tok-comment">// TODO: nhận SIGTERM thì phải làm gì?</span>
};
const GROUP_CONFIG = {
  partitions: 6,                      <span class="tok-comment">// Keep 6 partitions for labflow.bookings</span>
  notifyConsumers: undefined, <span class="tok-comment">// TODO: không pod nào ngồi chơi, và xả hết partition kịp giờ</span>
  assignmentStrategy: undefined, <span class="tok-comment">// TODO: vừa cân vừa giữ chủ cũ: 'range' | 'round-robin' | 'cooperative-sticky'</span>
  analyticsGroupId: undefined, <span class="tok-comment">// TODO: hai dịch vụ có được chung một group.id không?</span>
};
const COMMIT_CONFIG = {
  enableAutoCommit: undefined, <span class="tok-comment">// TODO: ai quyết định khi nào một bản ghi được coi là xong?</span>
  commitTiming: undefined, <span class="tok-comment">// TODO: 'before-process' | 'after-batch' | 'after-each-record'</span>
  commitNextOffsetPlusOne: undefined, <span class="tok-comment">// TODO: Kafka lưu offset nào: cái vừa đọc hay cái sẽ đọc kế tiếp?</span>
  syncCommitOnRevokeAndClose: undefined, <span class="tok-comment">// TODO: lời gọi commit nào có tự thử lại?</span>
};
const REBALANCE_CONFIG = {
  rebalanceProtocol: undefined, <span class="tok-comment">// TODO: thêm pod có phải dừng mọi consumer không? 'eager' | 'cooperative-sticky' | 'consumer'</span>
  maxPollRecords: undefined, <span class="tok-comment">// TODO: số bản ghi x 800 ms phải nằm gọn trong maxPollIntervalMs</span>
  maxPollIntervalMs: 300000,          <span class="tok-comment">// Kafka 4.x default = 300000ms (LabFlow guardrail &lt;= 300000)</span>
  staticGroupInstanceId: undefined, <span class="tok-comment">// TODO: restart 15 giây có nên gây rebalance không?</span>
  uniqueInstanceIds: undefined, <span class="tok-comment">// TODO: hai pod có được dùng cùng một ID không?</span>
  sessionTimeoutMs: 45000,            <span class="tok-comment">// Kafka 4.x default = 45000ms (LabFlow guardrail 30000..60000)</span>
};</code></pre>
</details>

<h3>4. Rubric chấm điểm Lab 3 (tổng 10 điểm)</h3>
<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Điểm</th>
      <th>Chuẩn kiểm chứng đạt điểm tối đa</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Kiểm tra 1 — Poll Loop, Deserializer, Reset &amp; Tắt êm (3.1)</strong></td>
      <td><code>2.0</code></td>
      <td><code>lỗi đa luồng=none</code>, <code>bỏ sót lịch sử=0</code>, <code>hợp lệ=11/11</code>, <code>DLT=1</code>, <code>vòng kẹt=0</code>, <code>lag cuối=0</code>, <code>chờ LeaveGroup=0ms</code>.</td>
    </tr>
    <tr>
      <td><strong>Kiểm tra 2 — Consumer Group, Assignor &amp; Nhóm độc lập (3.2)</strong></td>
      <td><code>2.0</code></td>
      <td><code>consumer thừa(IDLE)=0</code>, <code>drain &lt;= 4 tick</code>, <code>lệch Assignor=0</code>, <code>đổi chủ khi rời &lt;= 4</code>, và <code>Notify=24/24, Analytics=24/24</code>.</td>
    </tr>
    <tr>
      <td><strong>Kiểm tra 3 — Commit thủ công, quy tắc +1 &amp; Tắt êm Hybrid (3.3)</strong></td>
      <td><code>2.0</code></td>
      <td><code>mất do auto-commit=0</code>, <code>mất khi sập=0</code>, <code>RPC commit &lt;= 4</code>, <code>lệch off-by-one=0</code>, <code>trùng khi revoke/tắt=0</code>.</td>
    </tr>
    <tr>
      <td><strong>Kiểm tra 4 — Cooperative Rebalance, Ngân sách Poll &amp; Static ID (3.4)</strong></td>
      <td><code>2.0</code></td>
      <td><code>thu hồi lúc scale=2/8</code> (<code>min thông lượng &gt;= 60/tick</code>), <code>bị đá=0</code>, <code>CommitFailed=0</code>, <code>rolling deploy rebalance=0</code>, <code>fenced=0</code> trong rào giới hạn timeout của LabFlow.</td>
    </tr>
    <tr>
      <td><strong>Mốc dự án 3 — Consumer Group Thông báo &amp; Báo cáo Lag</strong></td>
      <td><code>2.0</code></td>
      <td>Consumer Group Thông báo + nhóm Analytics độc lập chạy được cho đề tài cuối khoá (cách ly DLT, bảng đo lag từng partition, health check tiến độ offset) + <code>docs/milestone-3-consumer-spec.md</code> + bằng chứng CLI thật + nhãn Git <code>milestone-3</code>.</td>
    </tr>
    <tr>
      <td><strong>Tổng cộng</strong></td>
      <td><code>10.0</code></td>
      <td><code>4/4 PASS</code> trong mô phỏng + đầy đủ đầu ra Mốc 3 đã commit lên kho Git của bạn.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Mốc dự án 3 — Xây dựng Consumer Group gửi thông báo &amp; đo Consumer Lag</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bài 0.8</a>, chúng ta đã hẹn rằng <strong>Mốc dự án 3</strong> sẽ giúp bạn <em>xây dựng consumer group gửi thông báo và đo consumer lag theo từng partition</em> — nối thẳng lên kho mã đã gắn nhãn <code>milestone-2</code> ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2.5</a>. Sản phẩm Mốc 3 chứng minh hai consumer group độc lập có thể cùng đọc trọn vẹn topic Mốc 2 mà không giẫm chân nhau, cách ly poison pill mà không làm tắc partition, báo cáo bảng lag từng partition rõ ràng (phân biệt High Watermark đọc được với bản ghi mới ở Leader LEO chưa kịp nhân bản), và cung cấp kiểm tra sức khoẻ (health check) dựa trên tiến độ offset.</p>

<p><strong>Mốc dự án 3 nghĩa là gì với từng đề tài xuyên suốt (từ Bài 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Đề tài xuyên suốt (Bài 0.8)</th>
      <th>Nhóm Thông báo chính &amp; Nhóm độc lập thứ hai</th>
      <th>Chính sách Lag, Poison Pill &amp; Rebalance cần chốt</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. LabFlow hướng sự kiện (mặc định)</strong></td>
      <td><code>labflow-notify-cg</code> (thông báo đặt phòng cho sinh viên) + <code>labflow-analytics-cg</code> (thống kê tần suất phòng) cùng đọc <code>labflow.bookings</code> (6P)</td>
      <td><code>max.poll.records=50</code>, commit thủ công sau lô (+1), DLT <code>labflow.bookings.dlt</code>, <code>CooperativeStickyAssignor</code> + mã pod tĩnh</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (Thương mại điện tử)</strong></td>
      <td><code>shop-notify-cg</code> (email xác nhận đơn/giao hàng) + <code>shop-analytics-cg</code> (bảng doanh thu flash sale) cùng đọc <code>shop.orders.events</code> (6P)</td>
      <td>Khoá trần <code>replicas &lt;= 6</code> (tránh autoscale dư pod ngồi chơi), commit sau khi gọi SMTP/push + cảnh báo khi lag tăng 3 vòng poll liên tiếp</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Gọi xe mini)</strong></td>
      <td><code>ride-notify-cg</code> (thông báo đẩy tài xế/hành khách) + <code>ride-eta-analytics-cg</code> (đo nhu cầu theo khu vực) cùng đọc <code>ride.trips.events</code> (6P)</td>
      <td>Hạ thấp <code>max.poll.records</code> để độ trễ cổng push không làm vượt <code>max.poll.interval.ms</code>; không đóng băng kiểu Eager lúc deploy giờ cao điểm</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Ví &amp; Kiểm toán)</strong></td>
      <td><code>bank-alert-cg</code> (SMS/push biến động số dư tức thời) + <code>bank-audit-cg</code> (lưu trữ đối soát) cùng đọc <code>bank.transfers.events</code> (6P)</td>
      <td><code>auto.offset.reset=earliest</code> cho luồng kiểm toán, <code>enable.auto.commit=false</code>, Hybrid <code>commitSync</code> lúc revoke/tắt máy, tuyệt đối không rớt tin âm thầm</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Bảng tin <code>cuongthai.com</code> mở rộng)</strong></td>
      <td><code>campus-notify-cg</code> (thông báo nhắc tên/bình luận) + <code>campus-search-cg</code> (lập chỉ mục tìm kiếm) cùng đọc <code>campus.posts.events</code> (6P)</td>
      <td>Đẩy bài viết hỏng JSON/markdown sang <code>campus.posts.dlt</code> để một bài lỗi không chặn thông báo bảng tin của cả partition</td>
    </tr>
    <tr>
      <td><strong>6. Đề tài tự chọn</strong></td>
      <td>Hai consumer group độc lập (<code>&lt;app&gt;-notify-cg</code> + <code>&lt;app&gt;-analytics-cg</code>) cùng đăng ký topic Mốc 2 của bạn</td>
      <td>Ghi rõ trần pod/partition, luật commit thủ công + DLT, ngân sách <code>max.poll.records</code> và bảng đo lag từng partition</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Bộ máy Consumer</span><span class="lz-v"><code>consumer/notify-consumer-group.mjs</code> (hoặc bản Java/Spring tương đương) — Chia partition hợp tác, cách ly poison pill sang DLT, commit thủ công sau lô (<code>offset + 1</code>), cùng bảng đo lag từng partition &amp; health check tiến độ offset.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Đặc tả Consumer</span><span class="lz-v"><code>docs/milestone-3-consumer-spec.md</code> — Danh bạ <code>group.id</code>, trần pod HPA (<code>maxReplicas × số luồng &lt;= số partition</code>), bài toán timeout (<code>max.poll.records × thời gian xấu nhất &lt; max.poll.interval.ms</code>) và runbook (sổ tay xử lý sự cố) phân biệt lỗi tạm thời vs poison pill.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Nối client thật</span><span class="lz-v"><code>consumer/real-kafka-consumer.mjs</code> (hoặc Java <code>LabFlowNotifyConsumer.java</code> / Spring YAML) — Cấu hình trỏ vào cụm 3 broker Kafka 4.4.0 cục bộ đã dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">Lab 1.5</a>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Nhật ký chứng minh</span><span class="lz-v"><code>docs/milestone-3-proof.txt</code> — Lưu bằng chứng <code>4/4 PASS</code> của Lab 3, các lượt chạy mô phỏng Mốc 3 (bình thường vs <code>POISON_POLICY=stuck</code> vs <code>WORKERS=8</code>) và kết quả thật từ <code>kafka-consumer-groups.sh --describe</code> trên cụm Docker của bạn.</span></div>
</div>

<p><strong>Khung mẫu tối thiểu — <code>docs/milestone-3-consumer-spec.md</code> (ví dụ LabFlow):</strong></p>
<pre><code class="language-text"># Mốc 3 — Đặc tả Consumer Group &amp; Lag cho LabFlow (Kafka 4.4.0)

## 1. Danh bạ Consumer Group &amp; Trần song song (Bài 3.2)
- Topic nguồn: labflow.bookings (6 partition, RF=3, min.insync.replicas=2)
- Nhóm 1: labflow-notify-cg (3 pod ở staging, tối đa 6 pod ở prod; 0 consumer thừa)
- Nhóm 2: labflow-analytics-cg (group.id độc lập; tự giữ offset riêng trong __consumer_offsets)
- Assignor: CooperativeStickyAssignor (hoặc group.protocol=consumer KIP-848, xoá các khoá classic)

## 2. Hợp đồng Commit &amp; Xử lý lỗi (Bài 3.1 &amp; 3.3)
- enable.auto.commit = false | auto.offset.reset = earliest (cho nhóm mới)
- Commit sau khi xử lý xong lô theo offset kế tiếp (lastOffset + 1); Hybrid commitSync() khi revoke &amp; SIGTERM
- Poison Pill vĩnh viễn (JSON hỏng) -&gt; ghi byte gốc + metadata sang labflow.bookings.dlt &amp; tiến offset
- Lỗi tạm thời (SMTP/CSDL sập) -&gt; seek() lùi về offset lỗi + pause()/backoff (KHÔNG đẩy tin hợp lệ sang DLT)

## 3. Rebalance, Timeout &amp; Health Check (Bài 3.4)
- max.poll.records = 50 | max.poll.interval.ms = 300000 (50 x 800ms = 40s &lt;&lt; 300s)
- session.timeout.ms = 45000 | heartbeat.interval.ms = 3000 | group.instance.id = notify-pod-&lt;ordinal&gt; (Java / librdkafka)
- Health probe: theo dõi tiến độ committed offset so với High Watermark; cảnh báo nếu lag &gt; 0 mà offset đứng yên</code></pre>

<div class="note-ct"><strong>Bài học vận hành thật từ <code>cuongthai.com</code>:</strong> Ba trải nghiệm thật trên <code>cuongthai.com</code> giải thích rõ vì sao Mốc 3 phải thiết kế chặt như vậy: (1) <strong>Cơ chế thuê việc (lease) &amp; bộ quét heartbeat của agent AI trên CT Work</strong> cấp cho mỗi agent một hợp đồng thuê có hạn bắt buộc gửi nhịp tim đều đặn, kèm bộ quét mỗi 60 giây đánh dấu <code>Blocked</code> và báo người phụ trách khi hết hạn — cùng một tư duy gốc với <code>heartbeat.interval.ms</code> / <code>session.timeout.ms</code> của Kafka cộng thêm bộ giám sát tiến độ offset; (2) ngày <strong>18/08/2026</strong>, việc dựng nhầm Dockerfile nền Alpine/musl cho engine Prisma bản glibc khiến container backend khởi động lại vô tận (API chết <code>502</code> khoảng 7 phút) — trong một Kafka Consumer Group, một pod crash-loop liên tục vào nhóm rồi chết sẽ kích hoạt cơn bão rebalance không dứt nếu không sớm chặn và cô lập; và (3) một lỗi rất hay gặp là chạy dev/test bằng khoá thật đã bắn hàng loạt email báo cáo thật tới địa chỉ giả — lời nhắc nhở bắt buộc phải cô lập hộp cát SMTP/push cho môi trường staging trước khi phát lại offset cũ bằng <code>auto.offset.reset=earliest</code>!</div>

<div class="callout ok">
  <p><strong>🎯 Đạt khi (tiêu chí hoàn thành Mốc dự án 3):</strong></p>
  <ul>
    <li>Tệp <code>01-khoi-dau-lab-3.mjs</code> bạn tự sửa in ra đúng <code>TỔNG KẾT LAB 3: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 3 = 10.0)</code>.</li>
    <li>Consumer Group Mốc 3 của bạn (<code>labflow/notify-cg.mjs</code>, chỉnh theo đề tài riêng) xử lý trọn <code>48/48</code> sự kiện hợp lệ với <code>lag=0</code>, cách ly Poison Pill sang DLT, chứng minh Analytics đọc độc lập, và bắt được rõ trạng thái <code>[STALLED]</code> + <code>UNHEALTHY</code> khi chạy với <code>POISON_POLICY=stuck</code>.</li>
    <li>Hai tệp <code>docs/milestone-3-consumer-spec.md</code> và <code>docs/milestone-3-proof.txt</code> đã được commit vào kho Git dưới nhãn <code>milestone-3</code>, kèm mã client thật và nhật ký chạy <code>kafka-consumer-groups.sh --describe</code> trên máy bạn.</li>
  </ul>
</div>

<h3>6. Bẫy thực chiến, sự cố thật và góc nhìn kẻ xấu</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chữa <code>CommitFailedException</code> bằng cách nới <code>max.poll.interval.ms</code> lên 30 phút (hoặc đẩy cả lô sang <code>Promise.all()</code> không kiểm soát), HOẶC nghĩ "commit thủ công sau lô = không bao giờ trùng tin".</strong> Cả hai lối tắt này đều phản tác dụng trên production. Thứ nhất, kéo giãn <code>max.poll.interval.ms</code> lên 30 phút không hề chữa vòng lặp chậm — nó chỉ làm broker "mù" suốt 30 phút khi một consumer bị treo thật sự; còn ném bản ghi sang hàng đợi worker nền không giới hạn lại để lần <code>poll()</code> tiếp theo commit cả những bản ghi vẫn đang nằm trong RAM (mất dữ liệu âm thầm khi sập!). Cách sửa đúng là giảm <code>max.poll.records</code> hoặc dùng mẫu <code>pause()</code>/<code>resume()</code> ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>. Thứ hai, commit thủ công sau xử lý mang lại đảm bảo <strong>at-least-once (ít nhất một lần)</strong> chứ <em>không</em> phải exactly-once (đúng một lần): nếu pod sập ngay sau khi gửi thông báo hoặc ghi PostgreSQL và sớm hơn 1 mili-giây trước lúc <code>commitSync()</code> tới broker, consumer tiếp theo sẽ xử lý lại đúng bản ghi đó. Vì vậy Chương 4 (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>) mới bổ sung khoá chống trùng và ràng buộc <code>UNIQUE</code> trong CSDL (và ngữ nghĩa giao nhận đầu-cuối sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-1-giao-nhan">Distributed Systems 9.1</a>).</p></div>

<p><strong>Ba tình huống "nếu… thì sao" để rèn phán đoán tầng Consumer:</strong></p>
<ul>
  <li><strong>Nếu cổng gửi email SMTP sập 2 phút — Notification Consumer có nên đẩy các sự kiện đặt phòng đó sang Dead-Letter Topic (DLT) cho lag về 0 không?</strong> <strong>Tuyệt đối không!</strong> DLT chỉ dành cho poison pill <em>vĩnh viễn</em> (JSON hỏng, sai schema không thể cứu). Ném sự kiện đặt phòng hợp lệ vào DLT chỉ vì dịch vụ phía sau sập 2 phút sẽ phá vỡ thứ tự và biến việc phát lại thành cơn ác mộng. Với lỗi tạm thời, hãy <code>seek()</code> lùi về offset lỗi, dừng xử lý phần còn lại của partition đó, và chờ lùi dần (hoặc <code>pause()</code> partition trong khi vẫn gọi <code>poll()</code> để giữ heartbeat sống) cho tới khi cổng hồi phục — hoặc chuyển qua retry topic có cấu trúc (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>).</li>
  <li><strong>Nếu lag tăng vọt và bạn kéo Kubernetes Deployment lên <code>10</code> pod (mỗi pod 1 luồng consumer) cho một topic <code>6</code> partition thì sao?</strong> Có đúng 4 pod sẽ ngồi <code>IDLE</code> không nhận nổi một partition nào, đốt RAM và CPU vô ích. Hãy nhớ quy tắc sắt ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>: khi cấu hình tự động co giãn trên Kubernetes (sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">Kubernetes 6.3</a>), luôn chặn trần <code>maxReplicas × số luồng mỗi pod &lt;= số partition</code>.</li>
  <li><strong>Nếu một consumer group chạy theo đợt (batch job) bị tắt hẳn (trạng thái <code>Empty</code>) suốt 10 ngày nghỉ giữa kỳ trong khi Kafka giữ mặc định <code>offsets.retention.minutes=10080</code> (7 ngày) thì sao?</strong> Kafka sẽ xoá offset đã lưu của nhóm đó trong <code>__consumer_offsets</code> sau 7 ngày ở trạng thái <code>Empty</code> (lưu ý: nhóm còn đang chạy và subscribe topic thì offset không bị xoá dù topic không có tin mới). Sang ngày thứ 11 khi job khởi động lại, Kafka coi nó như nhóm mới tinh và kích hoạt <code>auto.offset.reset</code> — âm thầm bỏ qua nhiều ngày dữ liệu nếu đặt <code>latest</code>, hoặc đọc lại toàn bộ dữ liệu còn trong thời hạn lưu nếu đặt <code>earliest</code>!</li>
</ul>

<p><strong>Bằng chứng thực tế (có nguồn) &amp; kịch bản giả định:</strong></p>
<ul>
  <li><strong>Cloudflare (24/01/2023):</strong> Trong bài <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener"><em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em></a>, Cloudflare kể lại trải nghiệm chạy Kafka consumer trên Kubernetes: liveness probe (đầu dò sống) kiểu cũ chỉ kiểm tra xem client còn kết nối tới broker hay không — khiến những consumer bị kẹt vẫn báo "khoẻ" trong khi lag phình vô hạn. Cloudflare chuyển sang kiểm tra sức khoẻ dựa trên <strong>tiến độ committed offset / lag</strong> (xác nhận offset thật sự nhích lên) để Kubernetes tự động khởi động lại consumer kẹt. (Riêng về mặt đối lập, như đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a>, một liveness probe quá gắt tự giết pod chỉ đang xử lý chậm lại vô tình kích hoạt restart và bão rebalance — cách chỉnh probe trên Kubernetes sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Kubernetes 6.1</a>.)</li>
  <li><strong>Cloudflare (19/07/2022):</strong> Trong bài <a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener"><em>"Using Apache Kafka to process 1 trillion inter-service messages"</em></a>, Cloudflare cho biết họ vận hành 14 cụm Kafka (khoảng 330 node) xử lý hơn một nghìn tỉ tin nhắn giữa các dịch vụ trong tám năm, trong đó cụm Messagebus quy định đúng một kiểu thông điệp Protobuf cho mỗi topic (đây là suy luận rút ra của bài: giữ một kiểu thông điệp cho mỗi topic giúp ranh giới schema ở phía consumer rõ ràng hơn).</li>
  <li><strong>Các mốc lịch sử Apache Kafka:</strong> Kafka <code>0.9</code> chuyển lưu offset của consumer sang <code>__consumer_offsets</code>; Kafka <code>2.3</code> thêm Static Group Membership (<code>group.instance.id</code>, KIP-345); Kafka <code>2.4</code> thêm rebalance hợp tác tăng dần (<code>CooperativeStickyAssignor</code>, KIP-429); Kafka <code>4.0.0</code> (<code>18/03/2025</code>) bỏ hẳn ZooKeeper và đưa giao thức consumer thế hệ mới phía server (<code>group.protocol=consumer</code>, KIP-848) lên bản ổn định GA; Kafka <code>4.4.0</code> phát hành ngày <code>22/10/2026</code>.</li>
  <li><strong>Các sự cố consumer kinh điển (kịch bản giả định tái hiện trong Lab 3):</strong> Vòng lặp poison pill làm tắc cứng partition, cưa đôi âm thầm 50% tin do trùng <code>group.id</code>, mất dữ liệu khi auto-commit giao việc nền và cơn bão rebalance do vượt <code>max.poll.interval.ms</code> đều được trình bày dưới dạng <em>kịch bản giả định</em> tái hiện bằng mô phỏng, không gán cho công ty có tên.</li>
</ul>

<div class="callout danger">
  <p><strong>Góc nhìn kẻ xấu (kịch bản giả định) — Tấn công từ chối dịch vụ bằng Poison Pill, Bão Rebalance từ bản ghi chậm &amp; Chiếm quyền nhóm Rogue Group:</strong> Giả sử tác nhân bên ngoài lọt được dữ liệu chế tác vào một topic đầu nguồn hoặc mạng nội bộ chưa bật phân quyền ACL của Kafka. Kẻ xấu có thể: (1) chèn một chuỗi byte lỗi hoặc JSON lồng sâu vào một partition để consumer không phòng vệ lặp vô tận (<code>POISON_POLICY=stuck</code>) và chặn đứng mọi đơn đặt phòng hợp lệ chung partition đó; (2) gửi bản ghi trông hợp lệ nhưng kích hoạt regex/lời gọi downstream cực chậm vượt quá <code>max.poll.interval.ms</code>, khiến consumer bị đá liên hồi thành bão rebalance; hoặc (3) trên cụm thiếu SASL/ACL, chạy một script lạ dùng đúng <code>group.id=labflow-notify-cg</code> để cướp nửa số partition production — hoặc gắn một nhóm bóng ma với <code>auto.offset.reset=earliest</code> để âm thầm hút trọn 7 ngày dữ liệu đặt phòng của sinh viên.</p>
  <p><strong>Cách phòng:</strong> (1) Kiểm tra chặt schema ngay tại biên API/producer và bọc khâu giải tuần tự hoá của consumer với cơ chế đẩy DLT để một bản ghi hỏng không bao giờ làm kẹt cả partition; (2) đặt timeout nghiêm ngặt cho từng bản ghi và giới hạn <code>max.poll.records</code> để bản ghi chậm không kéo sập <code>max.poll.interval.ms</code>; (3) bật mã hoá TLS + xác thực SASL và phân quyền ACL theo từng dịch vụ, khoá chặt quyền <code>READ</code> trên cả topic lẫn tiền tố <code>group.id</code> cụ thể (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), đồng thời bật cảnh báo khi có thành viên lạ vào nhóm hoặc committed offset đứng yên (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</p>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Quản lý tên <code>group.id</code> và quyền ACL bằng GitOps:</strong> Mọi consumer group đều tuân theo quy ước đặt tên chặt (vd <code>&lt;env&gt;.&lt;service&gt;.&lt;purpose&gt;</code>), khai báo qua Terraform/GitOps kèm ACL theo từng dịch vụ để hai microservice không bao giờ vô tình dùng trùng <code>group.id</code> hay chiếm partition của đội khác.</li>
  <li><strong>Cảnh báo Consumer Lag kết hợp tiến độ offset + Runbook trực sự cố:</strong> Đội ngũ thu thập lag theo từng bộ <code>(group, topic, partition)</code> vào Prometheus/Grafana (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>) và đặt cảnh báo cho <em>cả hai</em> tín hiệu: lag tăng cao và trạng thái kiểu Cloudflare "lag &gt; 0 nhưng committed offset không nhích", đi kèm sổ tay runbook xử lý poison pill trong DLT, bão rebalance và đặt lại offset an toàn.</li>
  <li><strong>Kiểm thử tích hợp tự động bằng Testcontainers trong CI:</strong> Trước khi triển khai thay đổi ở consumer, pipeline CI tự dựng một container Kafka thật dùng một lần (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) để kiểm chứng luồng đẩy poison pill sang DLT, tiến độ commit thủ công và tắt êm.</li>
  <li><strong>Nâng cấp cuốn chiếu 2 đợt &amp; chuẩn hoá thư viện client:</strong> Khi chuyển một nhóm đang chạy từ Eager sang <code>CooperativeStickyAssignor</code>, luôn đi đúng 2 đợt cuốn chiếu (đợt 1 thêm cooperative vào danh sách, đợt 2 mới bỏ eager) để tránh <code>InconsistentGroupProtocolException</code>. Các đội Node.js chuẩn hoá trên một lớp bọc được bảo trì đều (đánh giá <code>@confluentinc/kafka-javascript</code> khi cần static membership hoặc heartbeat nền chuẩn <code>librdkafka</code>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Topic <code>labflow.bookings</code> có 6 partition và consumer lag đang tăng, đồng đội của bạn kéo Notification Service từ 6 pod lên 12 pod — nhưng tốc độ xử lý không tăng thêm chút nào. Vì sao?"</strong>
    <br /><em>Câu trả lời mẫu:</em> Trong cùng một Kafka Consumer Group, mỗi partition tại một thời điểm chỉ được giao cho <strong>tối đa một consumer</strong>. Với 6 partition, 6 pod đã chạm trần song song — 6 pod thêm vào sẽ ngồi <code>IDLE</code> hoàn toàn. Muốn tăng tốc tiếp, ta phải tối ưu thời gian xử lý mỗi bản ghi hoặc cân nhắc tăng số partition (lưu ý tăng partition sẽ làm đổi ánh xạ băm key cho các bản ghi mới về sau).
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu thêm dịch vụ thứ hai (Analytics) với <code>group.id</code> riêng thì nó có cướp partition của Notification không?" (Không — mỗi <code>group.id</code> độc lập được chia trọn cả 6 partition và tự giữ offset riêng trong <code>__consumer_offsets</code>.)
    <br /><em>Lỗi hay gặp:</em> Nhầm tưởng Kafka rải từng tin nhắn lẻ theo kiểu vòng tròn cho bao nhiêu worker cũng được như RabbitMQ hay BullMQ.</li>
  <li><strong>[Junior / 0–1 năm] "Nhóm mình đổi <code>auto.offset.reset=earliest</code> cho Notification Consumer Group cũ để đọc lại sự kiện bị sót hôm qua, khởi động lại toàn bộ pod nhưng chẳng có tin nào được đọc lại. Chuyện gì xảy ra?"</strong>
    <br /><em>Câu trả lời mẫu:</em> <code>auto.offset.reset</code> <strong>chỉ</strong> có tác dụng khi Kafka thấy <em>chưa có committed offset</em> cho bộ <code>(group.id, topic, partition)</code> đó (nhóm mới tinh hoặc offset đã hết hạn lưu) hoặc khi committed offset bị nằm ngoài vùng lưu trữ (đã bị retention xoá). Vì nhóm cũ vẫn còn offset hợp lệ trong <code>__consumer_offsets</code>, Kafka cứ thế đọc tiếp từ mốc đó. Muốn tua lại, phải tắt nhóm rồi chạy <code>kafka-consumer-groups.sh --reset-offsets</code> (luôn thử <code>--dry-run</code> trước) hoặc tạo <code>group.id</code> mới.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Tại sao trước khi tua lại offset luôn phải kiểm tra tác dụng phụ phía sau có idempotent không?" (Vì phát lại sẽ gửi trùng thông báo hoặc trừ tiền hai lần nếu không có chốt chống trùng.)
    <br /><em>Lỗi hay gặp:</em> Tưởng <code>auto.offset.reset=earliest</code> sẽ tự tua về 0 sau mỗi lần khởi động lại.</li>
  <li><strong>[1–2 năm] "Log consumer cho thấy heartbeat vẫn bình thường, nhưng cứ đúng 5 phút lại bị đá khỏi nhóm kèm <code>CommitFailedException</code> và lag không bao giờ giảm. Hãy phân tích đúng gốc rễ và cách sửa."</strong>
    <br /><em>Câu trả lời mẫu:</em> Heartbeat (điều khiển bởi <code>heartbeat.interval.ms</code> / <code>session.timeout.ms</code>) chạy trên luồng nền riêng ở Java, còn <code>max.poll.interval.ms</code> (mặc định 5 phút) đo khoảng cách giữa hai lần gọi <code>poll()</code> trên luồng chính. Một lô gồm <code>max.poll.records</code> (mặc định 500 bản ghi) đang xử lý lâu hơn 5 phút — luồng heartbeat phía client phát hiện vượt hạn, chủ động rời nhóm gây rebalance, nên lúc luồng chính xử lý xong và gọi <code>commitSync()</code> thì broker từ chối bằng <code>CommitFailedException</code>. Cách sửa đúng là hạ <code>max.poll.records</code> (và tối ưu lời gọi downstream chậm hoặc dùng mẫu <code>pause()</code>/<code>resume()</code>), tuyệt đối không nới mù quáng <code>max.poll.interval.ms</code>.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Trên Node.js <code>KafkaJS</code> thì khác điểm nào?" (<code>KafkaJS</code> không có luồng heartbeat nền, nên một lệnh <code>await</code> chậm trong <code>eachMessage</code> sẽ chạm thẳng <code>sessionTimeout</code> trừ khi dùng <code>eachBatch</code> và tự gọi định kỳ <code>await heartbeat()</code>.)
    <br /><em>Lỗi hay gặp:</em> Đánh đồng <code>session.timeout.ms</code> với <code>max.poll.interval.ms</code> hoặc chỉ tăng <code>max.poll.interval.ms</code> lên 1 tiếng cho qua chuyện.</li>
  <li><strong>[3+ năm] "Hãy so sánh Eager Rebalance, <code>CooperativeStickyAssignor</code> (KIP-429), Static Membership (KIP-345) và <code>group.protocol=consumer</code> của Kafka 4.0 (KIP-848) trong một đợt rolling deploy 20 pod."</strong>
    <br /><em>Câu trả lời mẫu:</em> Eager rebalance thu hồi 100% partition của cả 20 pod mỗi khi có pod tắt và bật lại (40 lần đứng hình toàn nhóm). <code>CooperativeStickyAssignor</code> chỉ thu hồi đúng những partition cần đổi chủ qua 2 vòng ngắn, giữ phần còn lại đọc liên tục. Bật thêm Static Group Membership (<code>group.instance.id</code> duy nhất cho từng pod) xoá sạch rebalance nếu mỗi pod khởi động lại nhanh hơn <code>session.timeout.ms</code> — đổi lại các partition của riêng pod đang restart tạm đứng ngắn trong lúc nó bật lại (và nếu pod chết thật thì phải đợi hết <code>session.timeout.ms</code> mới chuyển chủ). Giao thức <code>group.protocol=consumer</code> của Kafka 4.0 (KIP-848) đưa phép tính phân chia từ client Group Leader lên thẳng broker Group Coordinator để từng partition đồng bộ bất đồng bộ mà không cần hàng rào dừng chung cả nhóm.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Chuyện gì xảy ra nếu hai pod vô tình khởi động cùng một <code>group.instance.id</code>?" (Pod mới vào sẽ rào chắn đẩy pod cũ ra, ném <code>FencedInstanceIdException</code> ở consumer cũ.)
    <br /><em>Lỗi hay gặp:</em> Bật Static Membership nhưng gán cứng cùng một <code>group.instance.id</code> cho mọi pod, hoặc quên rằng <code>max.poll.interval.ms</code> vẫn còn hiệu lực dưới KIP-848.</li>
</ol>

<h3>✅ Tự kiểm: yêu cầu, tiêu chí đạt và lỗi hay gặp</h3>
<p>LabFlow là dự án của chính bạn, nên bài này chỉ đưa yêu cầu, con số tham khảo và gợi ý, không đưa lời giải hoàn chỉnh. Bằng chứng bạn làm được là một lần chạy trên máy bạn đạt đủ các tiêu chí bên dưới.</p>

<h4>Yêu cầu và tiêu chí đạt</h4>
<table>
  <thead><tr><th>Kiểm tra</th><th>Yêu cầu</th><th>Đạt khi báo cáo in</th></tr></thead>
  <tbody>
    <tr><td>Kiểm tra 1</td><td>Không bỏ sót lịch sử, một bản ghi hỏng không chặn partition, tắt êm</td><td>bỏ sót <code>0</code>, hợp lệ <code>11/11</code>, <code>DLT=1</code>, lag cuối <code>0</code>, chờ LeaveGroup <code>0ms</code></td></tr>
    <tr><td>Kiểm tra 2</td><td>Không consumer nào ngồi chơi, xả hết tồn đọng kịp giờ, ít đổi chủ, hai nhóm độc lập</td><td><code>IDLE=0</code>, tối đa <code>4</code> tick, lệch <code>0</code>, cả hai nhóm <code>24/24</code></td></tr>
    <tr><td>Kiểm tra 3</td><td>Sập không mất dữ liệu, ít lượt commit, đúng offset, thu hồi sạch</td><td>mất <code>0</code>, ít RPC, lệch off-by-one <code>0</code>, thu hồi không trùng</td></tr>
    <tr><td>Kiểm tra 4</td><td>Thêm pod không làm cả nhóm dừng, một lô nằm gọn trong hạn poll, restart ngắn không gây rebalance</td><td>thông lượng trên <code>0</code>, thời gian lô dưới <code>300000ms</code>, <code>rebalance=0</code></td></tr>
  </tbody>
</table>

<p>Chạy bản bạn đã sửa. Bộ chấm nằm sẵn trong tệp khởi đầu:</p>
<pre><code class="language-bash">node chay/kafka-3-5-lab/01-khoi-dau-lab-3.mjs</code></pre>

<p><strong>Kết quả tham khảo</strong> (lấy từ một lần chạy thật trước đó, Node.js, macOS arm64; dùng để so, số của bạn có thể khác ở chỗ có ghi chú):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 3 (Khởi đầu): Kiểm toán tầng Consumer LabFlow Chương 3 (Ticket LF-301) ===

[PASS] Kiểm tra 1 (Bài 3.1 — Poll loop, Deserializer, Reset &amp; Tắt êm)
       lỗi đa luồng=none | bỏ sót lịch sử=0 | hợp lệ=11/11 | DLT=1 | vòng kẹt=0 | lag cuối=0 | chờ LeaveGroup=0ms
[PASS] Kiểm tra 2 (Bài 3.2 — Consumer Group, Assignor &amp; Nhóm độc lập)
       consumer thừa(IDLE)=0 | drain=4 tick (chuẩn &lt;=4) | lệch Assignor=0 (đổi chủ khi rời=4) | Notify=24/24, Analytics=24/24
[PASS] Kiểm tra 3 (Bài 3.3 — Commit thủ công, +1 &amp; Mẫu Hybrid)
       mất do auto-commit=0 | mất khi sập=0 | RPC commit=3 (trùng at-least-once khi sập=2) | lệch off-by-one=0 | trùng khi revoke/tắt=0
[PASS] Kiểm tra 4 (Bài 3.4 — Rebalance, max.poll.interval &amp; Static ID)
       thu hồi lúc scale=2/8 (min thông lượng=60/tick) | lô=40000ms/300000ms (bị đá=0, CommitFailed=0) | rolling deploy rebalance=0 (fenced=0)

TỔNG KẾT LAB 3: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 3 = 10.0)</div>
<p>Thời gian lô ở Kiểm tra 4 phụ thuộc <code>maxPollRecords</code> của bạn. Hai lần trùng sau khi sập ở Kiểm tra 3 là bình thường: giao ít nhất một lần chấp nhận trùng, và Chương 4 sẽ khử nó.</p>

<p><strong>Tạo topic 6 partition + DLT và soi trực tiếp Consumer Lag bằng công cụ CLI chính thức</strong> trên cụm 3 broker Lab 1.5 ở máy bạn (<code>kafka-1:29092</code> — không chạy trong bài; hãy tự chạy trên máy để nhìn các cột thật):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tạo topic labflow.bookings (6 partition, RF=3, min.insync.replicas=2) và DLT đi kèm</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:29092 --create &#92;
  --topic labflow.bookings --partitions 6 --replication-factor 3 &#92;
  --config min.insync.replicas=2 --config compression.type=producer

docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:29092 --create &#92;
  --topic labflow.bookings.dlt --partitions 3 --replication-factor 3

<span class="tok-comment"># 2. Đo lag từng partition (in ra GROUP, TOPIC, PARTITION, CURRENT-OFFSET, LOG-END-OFFSET, LAG, CONSUMER-ID, HOST, CLIENT-ID)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server kafka-1:29092 --describe --group labflow-notify-cg

<span class="tok-comment"># 3. Xem trạng thái nhóm (Stable / PreparingRebalance / Empty) và danh sách partition từng thành viên</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server kafka-1:29092 --describe --group labflow-notify-cg --state
docker exec -it kafka-1 /opt/kafka/bin/kafka-consumer-groups.sh &#92;
  --bootstrap-server kafka-1:29092 --describe --group labflow-notify-cg --members --verbose</code></pre>
<p>Khi chạy bộ lệnh CLI trên ở máy mình, lệnh 2 sẽ in một dòng cho mỗi partition gồm <code>CURRENT-OFFSET</code> (offset kế tiếp bạn đã commit), <code>LOG-END-OFFSET</code> (mốc High Watermark mà consumer đọc được), <code>LAG</code> (<code>LOG-END-OFFSET - CURRENT-OFFSET</code>) và <code>CONSUMER-ID</code>, còn lệnh 3 cho biết nhóm đang <code>Stable</code> (ổn định) hay mắc kẹt ở <code>PreparingRebalance</code> và mỗi thành viên đang giữ những partition nào (phát hiện ngay thành viên thừa mang <code>0</code> partition).</p>

<details><summary><strong>Khung client: Java và Node.js (KafkaJS), có TODO</strong></summary>
<p>Các khung này cần cụm Kafka ở máy bạn và gói client đã cài, nên không chạy khi soạn bài. Mỗi <code>TODO</code> là một quyết định bạn đã đưa ra ở phần mô phỏng.</p>
<p>KafkaJS không có static membership và không có luồng heartbeat nền, nên phải gọi <code>heartbeat()</code> trong lô. Nếu chọn <code>group.protocol=consumer</code> ở Java, hãy bỏ cấu hình bộ phân chia, session timeout và heartbeat, vì broker tự quản các mục đó.</p>
<pre><code class="language-java"><span class="tok-comment">// Java kafka-clients — LabFlow Notification Consumer (Hybrid commit + CooperativeSticky + Static ID + wakeup)</span>
Properties props = new Properties();
props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, "127.0.0.1:9092,127.0.0.1:9094,127.0.0.1:9096");
props.put(ConsumerConfig.GROUP_ID_CONFIG, "labflow-notify-cg");
props.put(ConsumerConfig.GROUP_INSTANCE_ID_CONFIG, null); <span class="tok-comment">// TODO: mã ổn định và duy nhất cho mỗi pod</span>
props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, null); <span class="tok-comment">// TODO: nhóm mới tinh phải thấy sự kiện cũ</span>
props.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, null); <span class="tok-comment">// TODO: ai quyết định khi nào một bản ghi là xong?</span>
props.put(ConsumerConfig.MAX_POLL_RECORDS_CONFIG, null); <span class="tok-comment">// TODO: số bản ghi x thời gian xử lý xấu nhất phải nằm trong hạn poll</span>
props.put(ConsumerConfig.MAX_POLL_INTERVAL_MS_CONFIG, 300_000);
props.put(ConsumerConfig.SESSION_TIMEOUT_MS_CONFIG, null); <span class="tok-comment">// TODO: dài hơn một lần restart ngắn</span>
props.put(ConsumerConfig.HEARTBEAT_INTERVAL_MS_CONFIG, 3_000);
props.put(ConsumerConfig.PARTITION_ASSIGNMENT_STRATEGY_CONFIG, null); <span class="tok-comment">// TODO: bộ phân chia không bắt mọi người dừng lại</span>
<span class="tok-comment">// Lưu ý: nếu bật group.protocol=consumer của Kafka 4.0+ (KIP-848), hãy XOÁ 3 dòng partition.assignment.strategy,</span>
<span class="tok-comment">// session.timeout.ms và heartbeat.interval.ms (được broker quản lý phía server).</span>

KafkaConsumer&lt;String, String&gt; consumer = new KafkaConsumer&lt;&gt;(props);
Map&lt;TopicPartition, OffsetAndMetadata&gt; processedOffsets = new HashMap&lt;&gt;();
Thread mainThread = Thread.currentThread();

Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
  <span class="tok-comment">// TODO: làm cho poll() trả về sớm, rồi đợi luồng chính kết thúc</span>
  throw new UnsupportedOperationException("TODO");
}));

ConsumerRebalanceListener listener = new ConsumerRebalanceListener() {
  @Override
  public void onPartitionsRevoked(Collection&lt;TopicPartition&gt; revoked) {
    <span class="tok-comment">// TODO: trước khi trả partition, commit đồng bộ phần đã xử lý của RIÊNG các partition đó</span>
    throw new UnsupportedOperationException("TODO");
  }
  @Override
  public void onPartitionsLost(Collection&lt;TopicPartition&gt; lost) {
    <span class="tok-comment">// TODO: các partition này đã thuộc về người khác. Bạn còn được commit chúng không?</span>
    throw new UnsupportedOperationException("TODO");
  }
  @Override
  public void onPartitionsAssigned(Collection&lt;TopicPartition&gt; assigned) {}
};

try {
  consumer.subscribe(List.of("labflow.bookings"), listener);
  while (true) {
    ConsumerRecords&lt;String, String&gt; records = consumer.poll(Duration.ofMillis(500));
    <span class="tok-comment">// TODO 1: dữ liệu hỏng vĩnh viễn thì đưa sang DLT; sự cố tạm thời thì không</span>
    <span class="tok-comment">// TODO 2: ghi lại offset KẾ TIẾP sẽ đọc của từng partition</span>
    <span class="tok-comment">// TODO 3: commit một lần mỗi lô, không chặn vòng lặp</span>
    throw new UnsupportedOperationException("TODO");
  }
} catch (WakeupException expectedOnShutdown) {
  <span class="tok-comment">// Tín hiệu kỳ vọng từ shutdown hook khi tắt êm</span>
} finally {
  <span class="tok-comment">// TODO: lần commit cuối (loại nào?), rồi luôn đóng consumer</span>
}</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js KafkaJS — LabFlow Notification Consumer (commit thủ công theo lô + DLT + heartbeat + SIGTERM)</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-notify-worker',
  brokers: ['127.0.0.1:9092', '127.0.0.1:9094', '127.0.0.1:9096'],
});

const producer = kafka.producer(); <span class="tok-comment">// Dùng để đẩy poison pill vĩnh viễn sang labflow.bookings.dlt</span>
const consumer = kafka.consumer({
  groupId: 'labflow-notify-cg',
  sessionTimeout: 45000,
  heartbeatInterval: 3000,
});

await producer.connect();
await consumer.connect();
await consumer.subscribe({ topic: 'labflow.bookings', fromBeginning: undefined /* TODO */ });

await consumer.run({
  autoCommit: false,
  eachBatchAutoResolve: false,
  eachBatch: async ({ batch, resolveOffset, heartbeat, isRunning, isStale }) =&gt; {
    <span class="tok-comment">// TODO 1: dừng sớm khi consumer không còn chạy hoặc lô đã cũ</span>
    <span class="tok-comment">// TODO 2: đọc và xử lý từng tin; chỉ đưa dữ liệu hỏng vĩnh viễn sang labflow.bookings.dlt</span>
    <span class="tok-comment">// TODO 3: sau mỗi tin gọi resolveOffset và heartbeat</span>
    <span class="tok-comment">// TODO 4: cuối lô, commit offset kế tiếp sẽ đọc (BigInt)</span>
    throw new Error('TODO eachBatch');
  },
});

async function shutdown(signal) {
  <span class="tok-comment">// TODO: rời nhóm êm, ngắt producer rồi thoát</span>
  throw new Error('TODO shutdown');
}
process.on('SIGTERM', () =&gt; shutdown('SIGTERM'));
process.on('SIGINT', () =&gt; shutdown('SIGINT'));</code></pre>
</details>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Chạy nhiều consumer hơn số partition. Pod thừa ngồi chơi mà vẫn tốn tiền.</li>
  <li>Commit trước khi xử lý. Sập ở giữa là mất bản ghi mà không có lỗi nào.</li>
  <li>Commit <code>lastOffset</code> thay vì <code>lastOffset + 1</code>. Lần khởi động nào cũng đọc lại bản ghi cuối.</li>
  <li>Nới <code>max.poll.interval.ms</code> để che việc xử lý chậm. Hãy giảm cỡ lô trước.</li>
  <li>Đưa bản ghi sang DLT khi database chỉ tắt chốc lát. Dữ liệu tốt bị để nhầm chỗ.</li>
  <li>Cấp cùng một <code>group.instance.id</code> cho hai pod. Một trong hai sẽ bị loại.</li>
</ul>

<h3>🚀 Thử thách thêm</h3>
<p><strong>Tự viết consumer group của Mốc dự án 3.</strong> Tạo <code>labflow/notify-cg.mjs</code>, mô phỏng <code>labflow-notify-cg</code> và một nhóm độc lập <code>labflow-analytics-cg</code> trên 6 partition.</p>
<ul>
  <li>Mọi sự kiện hợp lệ được gửi đủ (<code>48/48</code>) và notify kết thúc với lag <code>0</code>.</li>
  <li>Một bản ghi hỏng nằm đầu <code>P0</code>. Với <code>POISON_POLICY=dlt</code> nó sang DLT và việc đọc tiếp tục. Với <code>stuck</code> chỉ partition đó dừng, và phần kiểm tra sức khoẻ phải báo ra.</li>
  <li>Có một bản ghi chưa kịp nhân bản. Không ai được đọc quá High Watermark.</li>
  <li>Commit một lần mỗi lô, nên <code>commit RPC</code> ít hơn hẳn số bản ghi.</li>
  <li>Nhóm analytics đọc theo tốc độ riêng, không ảnh hưởng notify.</li>
</ul>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Consumer được đọc tới đâu: cuối log của leader hay High Watermark?</li>
  <li>Khi một bản ghi không đọc được, offset phải thế nào để bản ghi sau được đọc?</li>
  <li>Chỉ nhìn offset, làm sao phân biệt partition chậm với partition bị kẹt?</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — API cần dùng và bài cần ôn</strong></summary>
<p>Dùng một <code>Map</code> cho mỗi nhóm để giữ offset, <code>JSON.parse</code> trong <code>try/catch</code>, và <code>slice</code> để lấy một lô. Ôn <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1</a> về bản ghi hỏng, <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a> về phân chia, <a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a> về commit và <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a> về static membership.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Phần sinh sự kiện, bảng lag và báo cáo cuối đã có sẵn. Các chỗ TODO là phần của bạn, nên chạy ngay bây giờ sẽ dừng ở lỗi <code>TODO</code>. Hàm băm chỉ để minh hoạ, không phải <code>murmur2</code> của client Java.</p>
<pre><code class="language-javascript"><span class="tok-comment">// labflow/notify-cg.mjs</span>
<span class="tok-comment">// MÔ PHỎNG thuần Node.js — không phải Kafka broker thật.</span>
<span class="tok-comment">// Mốc dự án 3: Consumer Group gửi thông báo (labflow-notify-cg) + nhóm Analytics độc lập + đo Consumer Lag &amp; Health Check tiến độ offset.</span>

const PARTITIONS = 6;
const WORKERS = Math.max(1, Number(process.env.WORKERS || 3));
const POISON_POLICY = process.env.POISON_POLICY || 'dlt'; <span class="tok-comment">// 'dlt' | 'stuck'</span>
const MAX_POLL_RECORDS = Math.max(1, Number(process.env.MAX_POLL_RECORDS || 4));
const STATIC_MEMBERSHIP = (process.env.STATIC_MEMBERSHIP || 'true') === 'true';

function toyHash(str) {
  const buf = Buffer.from(str, 'utf8');
  let h = 2166136261;
  for (let i = 0; i &lt; buf.length; i++) {
    h ^= buf[i];
    h = Math.imul(h, 16777619);
  }
  return (h &amp; 0x7fffffff) &gt;&gt;&gt; 0;
}

class MiniTopicBroker {
  constructor(partitions) {
    this.logs = Array.from({ length: partitions }, () =&gt; []);
    this.hw = Array(partitions).fill(0); <span class="tok-comment">// High Watermark (offset ngay SAU bản ghi cuối đủ ISR)</span>
    this.offsets = new Map();
    this.dlt = [];
  }

  append(key, rawJson, replicatedToIsr = true) {
    <span class="tok-comment">// TODO 1: chọn partition từ key và ghi với offset kế tiếp</span>
    <span class="tok-comment">// TODO 2: chỉ đẩy High Watermark khi bản ghi đã nhân bản; trả về { partition, offset }</span>
    throw new Error('TODO 1-2: append');
  }

  getCommitted(groupId, p) {
    <span class="tok-comment">// TODO 3: mỗi nhóm giữ offset riêng. Nhóm mới tinh bắt đầu từ đâu?</span>
    throw new Error('TODO 3: getCommitted');
  }

  commit(groupId, p, nextOffset) {
    <span class="tok-comment">// TODO 4: lưu offset KẾ TIẾP sẽ đọc của nhóm và partition này</span>
    throw new Error('TODO 4: commit');
  }

  describeGroup(groupId, assignment) {
    const owner = new Map();
    for (const [cid, parts] of Object.entries(assignment)) {
      for (const p of parts) owner.set(p, cid);
    }
    const rows = [];
    let totalLag = 0;
    let totalUnreplicated = 0;
    for (let p = 0; p &lt; this.logs.length; p++) {
      const committed = this.getCommitted(groupId, p);
      const hw = this.hw[p];
      const leaderLeo = this.logs[p].length;
      const lag = Math.max(0, hw - committed);
      const unreplicated = Math.max(0, leaderLeo - hw);
      totalLag += lag;
      totalUnreplicated += unreplicated;
      rows.push({ p, committed, hw, leaderLeo, lag, unreplicated, owner: owner.get(p) || '-' });
    }
    return { rows, totalLag, totalUnreplicated };
  }
}

function cooperativeAssign(partitions, workerIds) {
  <span class="tok-comment">// TODO 5: chia đều partition; worker nhiều hơn partition thì worker thừa nhận mảng rỗng</span>
  <span class="tok-comment">// TODO 6: trả về { workerId: [các partition] }</span>
  throw new Error('TODO 5-6: cooperativeAssign');
}

function main() {
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log(&#96;=== Mốc dự án 3 — LabFlow Notification Consumer Group (6P, workers=&#36;{WORKERS}, poison=&#36;{POISON_POLICY}, maxPoll=&#36;{MAX_POLL_RECORDS}, static=&#36;{STATIC_MEMBERSHIP}) ===&#92;n&#96;);

  const broker = new MiniTopicBroker(PARTITIONS);
  const steps = ['BOOKING_CREATED', 'ROOM_LOCKED', 'PAYMENT_OK', 'BOOKING_CONFIRMED'];

  let poisonPos = null;
  for (let i = 1; i &lt;= 12; i++) {
    const bookingId = &#96;BK-&#36;{String(i).padStart(3, '0')}&#96;;
    for (const step of steps) {
      broker.append(bookingId, JSON.stringify({ bookingId, step, student: &#96;SE180&#36;{100 + i}&#96; }), true);
    }
    if (i === 6) poisonPos = broker.append('BK-009', '{invalid-json-payload', true);
  }
  const unreplicatedPos = broker.append('BK-001', JSON.stringify({ bookingId: 'BK-001', step: 'REMINDER_PENDING' }), false);

  const workerIds = Array.from({ length: WORKERS }, (_, i) =&gt; &#96;notify-pod-&#36;{i + 1}&#96;);
  const assignment = cooperativeAssign(PARTITIONS, workerIds);
  const idleWorkers = workerIds.filter((w) =&gt; assignment[w].length === 0);

  console.log('Phân chia partition (labflow-notify-cg):');
  for (const w of workerIds) {
    const parts = assignment[w];
    console.log(&#96;  &#36;{w}: &#36;{parts.length ? parts.map((p) =&gt; &#96;P&#36;{p}&#96;).join(', ') : 'IDLE (ngồi chơi — thừa consumer)'}&#96;);
  }

  let notifySent = 0;
  let commitRpc = 0;
  const stalledPartitions = new Set();

  for (let round = 1; round &lt;= 5; round++) {
    for (const w of workerIds) {
      for (const p of assignment[w]) {
        const beforeCommitted = broker.getCommitted('labflow-notify-cg', p);
        const hw = broker.hw[p];
        const batch = broker.logs[p].slice(beforeCommitted, Math.min(beforeCommitted + MAX_POLL_RECORDS, hw));
        if (batch.length === 0) continue;

        <span class="tok-comment">// TODO 7: xử lý lô theo từng bản ghi: sự kiện hợp lệ thì cộng notifySent</span>
        <span class="tok-comment">// TODO 8: bản ghi không đọc được thì đưa vào broker.dlt nếu POISON_POLICY là 'dlt', ngược lại thì bị chặn</span>
        <span class="tok-comment">// TODO 9: commit một lần mỗi lô, chỉ khi có tiến triển, và đếm vào commitRpc</span>
        <span class="tok-comment">// TODO 10: partition bị chặn mà không nhích được thì đưa vào stalledPartitions</span>
        throw new Error('TODO 7-10: poll loop');
      }
    }
  }

  const rollingRebalances = STATIC_MEMBERSHIP ? 0 : 2;
  <span class="tok-comment">// Nhóm thứ 2 độc lập (labflow-analytics-cg) chỉ chạy 1 vòng poll ngắn (tối đa 3 bản ghi/partition)</span>
  let analyticsRead = 0;
  for (let p = 0; p &lt; PARTITIONS; p++) {
    const hw = broker.hw[p];
    const take = Math.min(3, hw);
    let nextOffset = 0;
    for (let i = 0; i &lt; take; i++) {
      try { JSON.parse(broker.logs[p][i].raw); analyticsRead++; } catch {}
      nextOffset = i + 1;
    }
    broker.commit('labflow-analytics-cg', p, nextOffset);
  }

  const notifyDesc = broker.describeGroup('labflow-notify-cg', assignment);
  const analyticsDesc = broker.describeGroup('labflow-analytics-cg', { 'analytics-pod-1': [0, 1, 2, 3, 4, 5] });

  console.log('&#92;nBảng đo Lag (tương đương kafka-consumer-groups.sh --describe) — labflow-notify-cg:');
  console.log('PARTITION | CURRENT-OFFSET | HW (READABLE-LEO) | LEADER-LEO | LAG | CONSUMER-ID');
  for (const r of notifyDesc.rows) {
    const flag = stalledPartitions.has(r.p) ? ' [STALLED]' : '';
    console.log(&#96;P&#36;{r.p}        | &#36;{String(r.committed).padEnd(14)} | &#36;{String(r.hw).padEnd(17)} | &#36;{String(r.leaderLeo).padEnd(10)} | &#36;{String(r.lag).padEnd(3)} | &#36;{r.owner}&#36;{flag}&#96;);
  }

  const healthStatus = stalledPartitions.size &gt; 0
    ? &#96;UNHEALTHY (kẹt offset tại &#36;{[...stalledPartitions].map((p) =&gt; &#96;P&#36;{p}&#96;).join(', ')} — cần cảnh báo / restart)&#96;
    : 'HEALTHY (mọi partition đều tiến offset tới High Watermark)';

  console.log('&#92;nTổng kết Mốc 3:');
  console.log(&#96;  labflow-notify-cg   : đã gửi=&#36;{notifySent}/48 | DLT=&#36;{broker.dlt.length} (poison tại P&#36;{poisonPos.partition}@&#36;{poisonPos.offset}) | commit RPC=&#36;{commitRpc} | consumer thừa=&#36;{idleWorkers.length}&#96;);
  console.log(&#96;  Lag &amp; High Watermark: tổng lag notify=&#36;{notifyDesc.totalLag} | bản ghi chờ ISR sau HW=&#36;{notifyDesc.totalUnreplicated} (P&#36;{unreplicatedPos.partition}@&#36;{unreplicatedPos.offset})&#96;);
  console.log(&#96;  labflow-analytics-cg: đọc độc lập=&#36;{analyticsRead} sự kiện | tổng lag analytics=&#36;{analyticsDesc.totalLag} (không ảnh hưởng notify)&#96;);
  console.log(&#96;  Rolling restart 15s : rebalance=&#36;{rollingRebalances} (static=&#36;{STATIC_MEMBERSHIP}) | Health check=&#36;{healthStatus}&#96;);
}
main();</code></pre>
</details>

<p>Viết xong thì chạy:</p>
<pre><code class="language-bash">node labflow/notify-cg.mjs</code></pre>

<p><strong>Kết quả tham khảo</strong> (lấy từ một lần chạy thật trước đó, Node.js, macOS arm64; dùng để so, số của bạn có thể khác ở chỗ có ghi chú):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 3 — LabFlow Notification Consumer Group (6P, workers=3, poison=dlt, maxPoll=4, static=true) ===

Phân chia partition (labflow-notify-cg):
  notify-pod-1: P0, P3
  notify-pod-2: P1, P4
  notify-pod-3: P2, P5

Bảng đo Lag (tương đương kafka-consumer-groups.sh --describe) — labflow-notify-cg:
PARTITION | CURRENT-OFFSET | HW (READABLE-LEO) | LEADER-LEO | LAG | CONSUMER-ID
P0        | 13             | 13                | 13         | 0   | notify-pod-1
P1        | 8              | 8                 | 8          | 0   | notify-pod-2
P2        | 8              | 8                 | 8          | 0   | notify-pod-3
P3        | 4              | 4                 | 4          | 0   | notify-pod-1
P4        | 8              | 8                 | 9          | 0   | notify-pod-2
P5        | 8              | 8                 | 8          | 0   | notify-pod-3

Tổng kết Mốc 3:
  labflow-notify-cg   : đã gửi=48/48 | DLT=1 (poison tại P0@0) | commit RPC=13 | consumer thừa=0
  Lag &amp; High Watermark: tổng lag notify=0 | bản ghi chờ ISR sau HW=1 (P4@8)
  labflow-analytics-cg: đọc độc lập=17 sự kiện | tổng lag analytics=31 (không ảnh hưởng notify)
  Rolling restart 15s : rebalance=0 (static=true) | Health check=HEALTHY (mọi partition đều tiến offset tới High Watermark)</div>
<p>Lần chạy này là tất định, nên mọi con số phải khớp.</p>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Commit sau từng bản ghi. Vẫn chạy đúng, nhưng số lượt commit tăng vọt thành mỗi bản ghi một lượt.</li>
  <li>Đọc tới tận cuối log của leader. Bản ghi <code>P4@8</code> bị gửi đi dù nó còn có thể mất.</li>
  <li>Đánh dấu partition bị kẹt trong khi nó chỉ đang trống.</li>
</ul>

<p><strong>Vì sao Notify gửi đủ <code>48/48</code> (<code>lag=0</code>) còn Analytics chỉ đọc <code>17</code> sự kiện và còn <code>lag=31</code>?</strong> Trong đoạn mô phỏng phía trên, <code>labflow-notify-cg</code> chạy đủ 5 vòng <code>poll()</code> nên đọc hết cả 49 bản ghi đọc được tới High Watermark (48 sự kiện hợp lệ + 1 poison pill đẩy sang DLT), còn <code>labflow-analytics-cg</code> cố tình chỉ chạy <strong>1 vòng poll ngắn</strong> (mỗi partition lấy tối đa 3 bản ghi: <code>6 × 3 = 18</code> offset, bỏ qua 1 poison pill tại <code>P0@0</code> nên đếm <code>17</code> sự kiện hợp lệ và còn <code>49 - 18 = 31</code> bản ghi chưa đọc). Khoản <code>lag=31</code> này hoàn toàn <strong>không liên quan và không ảnh hưởng tới Notify</strong>, vì hai consumer group giữ offset độc lập với nhau trong <code>__consumer_offsets</code> — mỗi nhóm tự đọc cùng một topic theo tốc độ riêng.</p>

<p><strong>Ba thử thách mở rộng cho người muốn đào sâu:</strong></p>
<ul>
  <li><strong>Thử thách 1 — Tự kích hoạt kẹt partition và xem Health Check kiểu Cloudflare bắt sống nó:</strong> Chạy <code>POISON_POLICY=stuck node labflow/notify-cg.mjs</code>. Quan sát <code>P0</code> đóng băng ở <code>CURRENT-OFFSET=0</code> (<code>LAG=13</code>, <code>notify-pod-1 [STALLED]</code>), số thông báo gửi được tụt từ <code>48/48</code> xuống <code>36/48</code> trong khi <code>Health check</code> bật đỏ sang <code>UNHEALTHY</code> — dù <code>P1..P5</code> vẫn đang <code>LAG=0</code>!</li>
  <li><strong>Thử thách 2 — Tự chứng minh trần consumer thừa &amp; cái giá của rebalance động khi rolling restart:</strong> Chạy <code>WORKERS=8 node labflow/notify-cg.mjs</code> để tận mắt thấy <code>notify-pod-7</code> và <code>notify-pod-8</code> ngồi <code>IDLE</code> (<code>consumer thừa=2</code>), sau đó chạy <code>STATIC_MEMBERSHIP=false node labflow/notify-cg.mjs</code> để so sánh <code>rebalance=2</code> với <code>0</code> trong cú restart 15 giây.</li>
  <li><strong>Thử thách 3 — Diễn tập 2 nhóm đọc &amp; đo lag trực tiếp trên cụm Docker Kafka 4.4.0 cục bộ:</strong> Tạo <code>labflow.bookings</code> với <code>6</code> partition, bắn 30 sự kiện có key bằng producer Mốc 2, mở hai cửa sổ terminal chạy consumer dưới nhóm <code>labflow-notify-cg</code>, chạy <code>kafka-consumer-groups.sh --describe --group labflow-notify-cg --members --verbose</code> để thấy mỗi cửa sổ cầm <code>3</code> partition, rồi bật tới consumer thứ 7 để kiểm chứng nó nhận <code>0</code> partition, cuối cùng mở một terminal riêng mang tên nhóm <code>labflow-analytics-cg</code> để xác nhận hai nhóm theo dõi cột <code>CURRENT-OFFSET</code> và <code>LAG</code> hoàn toàn độc lập.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy nguyên bản tệp khởi đầu: <code>node chay/kafka-3-5-lab/01-khoi-dau-lab-3.mjs</code>. Xác nhận dòng đầu in <code>[MÔ PHỎNG — không phải Kafka thật]</code> và cả 4 kiểm tra đều báo <code>FAIL</code> (<code>0/4</code>).</li>
    <li>Chỉ sửa 4 khối <code>TODO</code> trong <code>01-khoi-dau-lab-3.mjs</code>. Chủ động thử hai cái bẫy trung gian: (a) chỉ đổi <code>autoOffsetReset: 'earliest'</code> để tận mắt thấy Kiểm tra 1 kẹt cứng tại offset <code>4</code> (<code>vòng kẹt=4 | lag cuối=8</code>), và (b) đặt <code>assignmentStrategy: 'round-robin'</code> để thấy Kiểm tra 2 vẫn trượt ở <code>đổi chủ khi rời=8</code> — sau đó sửa hoàn chỉnh cả 4 khối đạt <code>4/4 kiểm tra ĐẠT</code>.</li>
    <li>Hoàn thành consumer group của bạn rồi chạy <code>labflow/notify-cg.mjs</code> theo 4 chế độ và đối chiếu con số: mặc định (<code>đã gửi=48/48</code>, <code>tổng lag notify=0</code>, <code>HEALTHY</code>), <code>POISON_POLICY=stuck</code> (<code>đã gửi=36/48</code>, <code>P0 LAG=13 [STALLED]</code>, <code>UNHEALTHY</code>), <code>WORKERS=8</code> (<code>consumer thừa=2</code>: <code>notify-pod-7</code> &amp; <code>notify-pod-8 IDLE</code>), và <code>STATIC_MEMBERSHIP=false</code> (<code>rebalance=2</code> so với <code>0</code>).</li>
    <li>Điều chỉnh <code>labflow/notify-cg.mjs</code> theo đề tài cuối khoá bạn đã đăng ký, viết <code>docs/milestone-3-consumer-spec.md</code> cùng <code>docs/milestone-3-proof.txt</code>, commit lên kho dự án của bạn và gắn nhãn Git <code>milestone-3</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> tệp <code>01-khoi-dau-lab-3.mjs</code> bạn sửa in đúng <code>TỔNG KẾT LAB 3: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 3 = 10.0)</code>, bạn đã tự quan sát cả tình huống kẹt <code>POISON_POLICY=stuck</code> (<code>LAG=13</code>, <code>UNHEALTHY</code>) lẫn pod ngồi chơi <code>WORKERS=8</code> trên <code>labflow/notify-cg.mjs</code>, và kho dự án cuối khoá đã có tag <code>milestone-3</code> kèm đầy đủ đặc tả và nhật ký chứng minh.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Poison Pill (bản ghi độc)</span><span class="v">Bản ghi lỗi vĩnh viễn không giải tuần tự hoá được, làm consumer thiếu phòng vệ kẹt lặp tại cùng một offset cho đến khi được tách sang Dead-Letter Topic (DLT) và bỏ qua bằng <code>seek(offset + 1)</code>.</span></div>
  <div class="kv"><span class="k">auto.offset.reset (chính sách chọn mốc đọc đầu)</span><span class="v">Chính sách dự phòng (mặc định <code>latest</code>, hoặc <code>earliest</code>, <code>none</code>) <em>chỉ</em> kích hoạt khi nhóm chưa có committed offset hoặc offset đã rơi ra ngoài thời hạn lưu trữ.</span></div>
  <div class="kv"><span class="k">Consumer Group &amp; Idle Member (nhóm tiêu thụ &amp; thành viên ngồi chơi)</span><span class="v">Tổ các consumer dùng chung <code>group.id</code>, mỗi partition chỉ thuộc tối đa một consumer; số consumer vượt quá số partition sẽ ngồi <code>IDLE</code>.</span></div>
  <div class="kv"><span class="k">Next-Offset (+1) Commit Rule (quy tắc lưu offset kế tiếp)</span><span class="v">Kafka lưu offset của bản ghi <em>kế tiếp</em> sẽ đọc (<code>lastProcessedOffset + 1</code>) trong <code>__consumer_offsets</code>; quên cộng <code>1</code> sẽ sinh trùng 1 bản ghi sau mỗi lần khởi động lại.</span></div>
  <div class="kv"><span class="k">Hybrid Commit Pattern (mẫu commit kết hợp)</span><span class="v">Dùng <code>commitAsync()</code> không chặn trong vòng lặp bình thường và gọi <code>commitSync()</code> đồng bộ có tự thử lại trong <code>onPartitionsRevoked()</code> và <code>finally { close(); }</code>.</span></div>
  <div class="kv"><span class="k">Cooperative Sticky Rebalance (chia lại hợp tác bám chủ cũ)</span><span class="v">Cơ chế chia lại tăng dần (KIP-429) chỉ thu hồi đúng các partition đổi chủ, giữ các partition không đổi tiếp tục đọc bình thường.</span></div>
  <div class="kv"><span class="k">max.poll.interval.ms (hạn giãn cách tối đa giữa hai lần poll)</span><span class="v">Khoảng thời gian tối đa cho phép (mặc định <code>300000</code> ms) giữa hai lượt gọi <code>poll()</code> trước khi consumer bị đá khỏi nhóm và lần commit sau ném <code>CommitFailedException</code>.</span></div>
  <div class="kv"><span class="k">Static Group Membership (thành viên nhóm tĩnh)</span><span class="v">Gán mã định danh bền vững duy nhất <code>group.instance.id</code> (KIP-345) cho mỗi pod để cú khởi động lại nhanh trong giới hạn <code>session.timeout.ms</code> không kích hoạt rebalance.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một tầng Kafka Consumer sẵn sàng cho production phải phối hợp đồng bộ cả bốn trụ cột Chương 3: vòng <code>poll()</code> đơn luồng + cách ly poison pill sang DLT + tắt êm <code>wakeup()</code> (3.1), mở rộng khớp số partition + sticky assignor + tách riêng <code>group.id</code> theo dịch vụ (3.2), commit thủ công sau lô theo quy tắc <code>+ 1</code> + mẫu Hybrid <code>commitSync()</code> khi revoke/close (3.3), và rebalance hợp tác + giới hạn <code>max.poll.records</code> + static membership (3.4).</li>
  <li>Không bao giờ nhầm giữa Poison Pill <em>vĩnh viễn</em> (đẩy sang DLT + nhích offset) với lỗi downstream <em>tạm thời</em> (<code>seek()</code> lùi lại + backoff/<code>pause()</code>, tuyệt đối không đẩy tin hợp lệ vào DLT).</li>
  <li>Nhớ ranh giới giữa các client theo ngôn ngữ: <code>KafkaConsumer</code> Java có luồng heartbeat chạy nền và hỗ trợ <code>group.instance.id</code>, trong khi <code>KafkaJS</code> trên Node.js đòi hỏi gọi tường minh <code>heartbeat()</code> trong <code>eachBatch</code> và không có static membership (cân nhắc <code>@confluentinc/kafka-javascript</code> khi cần).</li>
  <li>Consumer Lag bằng <code>High Watermark (LOG-END-OFFSET đọc được) - CURRENT-OFFSET</code>; hãy kết hợp cảnh báo lag với kiểm tra tiến độ offset kiểu Cloudflare để consumer kẹt không bao giờ trốn sau liveness probe "còn kết nối".</li>
  <li>Commit thủ công sau khi xử lý lô chỉ bảo đảm <strong>at-least-once</strong> (không mất tin, có thể lặp lại khi pod sập) — tự bản thân nó không khử trùng tuyệt đối.</li>
  <li>Bước tiếp theo: kiểm tra độ nắm vững Chương 3 qua <a href="/courses/kafka/learn?lessonSlug=kafka-3-6-quiz">Bài kiểm tra 3.6</a>, rồi bước sang <a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Chương 4 — Đảm bảo giao nhận</a> để xử lý trùng lặp triệt để bằng consumer idempotent trên PostgreSQL và giao dịch Kafka.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Consumer Configs</span><span class="lc-sub">Bảng tham chiếu chính thống mọi tham số Consumer Kafka 4.x (auto.offset.reset, enable.auto.commit, max.poll.records, max.poll.interval.ms, session.timeout.ms, group.instance.id, group.protocol).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Intelligent, Automatic Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Nghiên cứu thực chiến giải thích vì sao liveness probe chỉ kiểm kết nối broker bỏ sót consumer kẹt và cách kiểm tra tiến độ offset/lag khắc phục.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Tài liệu chính thức về @KafkaListener, AckMode.MANUAL_IMMEDIATE, ConsumerAwareRebalanceListener và DefaultErrorHandler kèm DeadLetterPublishingRecoverer.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu KafkaJS — Consuming Messages</span><span class="lc-sub">Hướng dẫn mẫu eachBatch, resolveOffset, commitOffsets, heartbeat và ngắt kết nối êm cho consumer Node.js với KafkaJS.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka JavaScript Client (librdkafka)</span><span class="lc-sub">Client Node.js chính thức bọc librdkafka với API tương thích KafkaJS, heartbeat chạy nền gốc và hỗ trợ static membership.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Using Apache Kafka to Process 1 Trillion Messages</span><span class="lc-sub">Bài học kiến trúc qua 8 năm vận hành Kafka production (14 cụm, khoảng 330 node), trong đó cụm Messagebus quy định đúng một kiểu thông điệp Protobuf cho mỗi topic.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.6 — Chapter 3 quiz|||3.6 — Kiểm tra Chương 3",
      slug: "kafka-3-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 3 về vòng lặp poll/Deserializer/auto.offset.reset/wakeup, Consumer Group và Assignor, commit offset tự động vs thủ công và mẫu Hybrid, hai đồng hồ sống/Cooperative Rebalance/Static Membership, và kiểm toán đa client Java/Spring/KafkaJS.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.6 · Quiz</span>
<h2>Check whether Kafka Consumer and Consumer Group mechanics from Chapter 3 truly clicked</h2>
<p class="lead">Eight real-world operational scenarios following the exact order of Chapter 3 (Lessons 3.1 through 3.5). Answer from memory in 12 minutes without opening your notes — every missed question pinpoints a Consumer mechanism you should lock down before tackling at-least-once, idempotent consumers, transactions, and Dead-Letter Topics in Chapter 4.</p>

<div class="callout ok">
  <p><strong>Target: 7/8.</strong> The two Consumer reflexes that stop the nastiest production outages and stand out in backend interviews: (1) understanding that Kafka stores <strong>one single committed offset cursor per <code>(group.id, topic, partition)</code></strong> pointing to the <em>next</em> record to read (<code>lastOffset + 1</code>) — so auto-commit can both duplicate and silently drop queued records, and manual commit after processing gives at-least-once rather than zero duplicates; and (2) separating the two liveness clocks (<code>session.timeout.ms</code> for heartbeats vs <code>max.poll.interval.ms</code> for processing) while knowing how Node.js <code>KafkaJS</code> differs from Java's background heartbeat thread and KIP-345 Static Membership.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>I can trace the pull-based <code>poll()</code> loop, Deserializer, High Watermark, and graceful shutdown (3.1):</strong> why Java <code>KafkaConsumer</code> is single-threaded (<code>ConcurrentModificationException</code> if shared), why consumers only read records with <code>offset &lt; High Watermark</code>, why catching <code>RecordDeserializationException</code> without <code>seek(tp, badOffset + 1)</code> locks a partition in an infinite Poison Pill loop, and why <code>consumer.wakeup()</code> + <code>finally { close(); }</code> (calling <code>commitSync()</code> before <code>close()</code> when using manual commit) avoids waiting <code>session.timeout.ms</code> (default 45 s) for <code>LeaveGroup</code>.</li>
  <li><strong>I can apply the Golden Rule of <code>auto.offset.reset</code> (3.1):</strong> why Kafka 4.x defaults to <code>latest</code>, why switching an <em>existing</em> committed group to <code>earliest</code> does <em>not</em> rewind it (you must stop the group and run <code>--reset-offsets</code> or call <code>seekToBeginning()</code>), and how <code>earliest</code> / <code>latest</code> / <code>none</code> behave when short <code>retention.ms</code> deletes closed segments (never the active segment) past a paused group's still-retained committed offset (<code>OffsetOutOfRangeException</code>, vs <code>NoOffsetForPartitionException</code> once <code>offsets.retention.minutes</code> expires the offset).</li>
  <li><strong>I can size Consumer Groups, diagnose shared-<code>group.id</code> bugs, and pick Partition Assignors (3.2):</strong> why scaling beyond partition count leaves excess consumers <code>IDLE</code> and cannot split a Hot Partition, why two services accidentally sharing one <code>group.id</code> each silently miss half the events while reporting <code>lag = 0</code>, why <code>RangeAssignor</code> skews multi-topic subscriptions onto early consumers, why <code>RoundRobinAssignor</code> churns unrelated partitions when a member leaves, and how <code>CooperativeStickyAssignor</code> (2-roll upgrade to avoid <code>InconsistentGroupProtocolException</code>) and Kafka 4.0+'s server-side KIP-848 (<code>group.protocol=consumer</code>) compare.</li>
  <li><strong>I can choose safe offset commit strategies and handle transient errors (3.3):</strong> why <code>enable.auto.commit=true</code> (5000 ms timer inside Java <code>poll()</code>) causes <em>both</em> duplicates on crash (when a prior committed offset exists) and silent data loss when work is pushed to async queues, why commit-before-process loses data (at-most-once) while commit-after-batch + idempotency is the production baseline, why <code>commitAsync()</code> intentionally never auto-retries (preventing backward offset overwrites), why the Hybrid pattern adds <code>commitSync()</code> in <code>onPartitionsRevoked()</code> and <code>finally</code>, and why transient DB outages use <code>seek()</code> + <code>pause()</code> instead of dumping valid records to a DLT.</li>
  <li><strong>I can prevent Rebalance Storms and unnecessary rolling-deploy rebalances (3.4):</strong> how to compute the <code>max.poll.interval.ms</code> break-even batch limit (<code>floor(300000 / msPerRecord)</code>) and fix <code>CommitFailedException</code> by lowering <code>max.poll.records</code> or using <code>pause()</code>/<code>resume()</code> instead of inflating timeouts to 30 minutes, how Eager Stop-the-World differs from Cooperative Rebalance, and how KIP-345 Static Group Membership (unique <code>group.instance.id</code> per pod; bounded client <code>session.timeout.ms</code> on <code>classic</code>, or broker-side <code>group.consumer.session.timeout.ms</code> under KIP-848) avoids rolling-deploy rebalances (and why duplicate IDs trigger <code>FencedInstanceIdException</code>).</li>
  <li><strong>I can audit cross-client traps in Node.js <code>KafkaJS</code>, Spring Kafka, and Kubernetes health probes (3.5):</strong> why <code>KafkaJS</code> has no background heartbeat timer (a single slow <code>await</code> I/O &gt; <code>sessionTimeout</code> inside <code>eachMessage</code> kicks the consumer unless you cap the HTTP timeout below <code>sessionTimeout</code>, raise <code>sessionTimeout</code>, call <code>heartbeat()</code> via <code>setInterval</code> while awaiting, or split the work — <code>eachBatch</code> only helps call <code>heartbeat()</code> between records and provides <code>isStale()</code>) and lacks <code>group.instance.id</code> (evaluate <code>@confluentinc/kafka-javascript</code>), why Spring Kafka deduplication must use <code>eventId</code> (never <code>record.key()</code> like <code>studentId</code>) and wire <code>DeadLetterPublishingRecoverer</code> into <code>DefaultErrorHandler</code>, and why Cloudflare (24/01/2023) replaced broker-connection liveness probes with offset/lag progress checks.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — The two Chapter 3 mistakes that cause silent data loss or endless outages in production.</strong> First, engineers change <code>auto.offset.reset=earliest</code> on an existing group expecting a replay (nothing rewinds because <code>__consumer_offsets</code> already has a valid offset), or leave <code>enable.auto.commit=true</code> while handing records to background workers (the next <code>poll()</code> commits offsets still sitting in RAM, silently losing data on crash). Second, when a slow consumer hits <code>CommitFailedException</code>, teams either blindly stretch <code>max.poll.interval.ms</code> to 30 minutes (hiding a pod whose <code>poll()</code>/processing loop is hung or deadlocked while heartbeats stay alive for up to 30 minutes — crashed pods are still caught by <code>session.timeout.ms</code>) or assume Node.js <code>KafkaJS</code> runs a background heartbeat thread like Java — ignoring that a single slow <code>await</code> exceeding <code>sessionTimeout</code> without periodic <code>heartbeat()</code> drops the consumer straight into a Rebalance Storm.</p>
</div>

<h3>Chapter 3 recap map</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 3.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Your First Consumer</a></span>
    <span class="lz-d">Pull <code>poll()</code> loop, High Watermark visibility (<code>offset &lt; HW</code>), single-threaded <code>KafkaConsumer</code>, Poison Pill <code>seek()</code> + DLT, <code>wakeup()</code> + <code>close()</code>, and the Golden Rule of <code>auto.offset.reset</code> (Q1–Q2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 3.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Consumer Groups &amp; Assignors</a></span>
    <span class="lz-d">Exclusive partition ownership (<code>C &lt;= P</code> ceiling, idle pods, Hot Partition limit), shared <code>group.id</code> silent 50% loss with <code>lag=0</code>, <code>RangeAssignor</code> multi-topic skew vs <code>RoundRobin</code> churn vs <code>CooperativeSticky</code> &amp; KIP-848 (Q3–Q4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 3.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Committing Offsets</a></span>
    <span class="lz-d">Single cursor per partition in <code>__consumer_offsets</code>, the <code>lastOffset + 1</code> rule, auto-commit duplicates AND silent loss, commit-before vs commit-after processing, why <code>commitAsync()</code> never auto-retries, Hybrid <code>commitSync()</code> on revoke/close, and <code>seek()</code>/<code>pause()</code> for transient outages (Q5–Q6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 3.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Rebalancing &amp; Its Pitfalls</a></span>
    <span class="lz-d"><code>session.timeout.ms</code> vs <code>max.poll.interval.ms</code>, <code>max.poll.records</code> break-even math, <code>CommitFailedException</code> &amp; Rebalance Storms, Eager vs Cooperative Sticky vs KIP-848, and KIP-345 Static Membership (<code>group.instance.id</code> &amp; <code>FencedInstanceIdException</code>) (Q7).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 3.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-3-5-lab">Lab 3 &amp; Milestone 3</a></span>
    <span class="lz-d">End-to-end Consumer audit: Node.js <code>KafkaJS</code> heartbeat/<code>isStale()</code>/<code>group.instance.id</code> limits vs Java/<code>@confluentinc/kafka-javascript</code>, Spring <code>DefaultErrorHandler</code> + <code>eventId</code> dedup, and Cloudflare 2023 offset-progress liveness before <a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Lesson 4.1</a> (Q8).</span>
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
      <td>Your Consumer and Consumer Group mental model is solid — you can diagnose lag, assignors, commit trade-offs, rebalance storms, and Java/Node.js client differences cleanly.</td>
      <td>Move straight to <a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Lesson 4.1 — The three delivery semantics</a>.</td>
    </tr>
    <tr>
      <td><strong>5–6 / 8</strong></td>
      <td>You understand the main Consumer flow, but one or two details (<code>auto.offset.reset</code> triggers, assignor skew, <code>commitAsync</code> ordering, or <code>KafkaJS</code> vs Java heartbeats) need tightening.</td>
      <td>Read the explanation for every missed question carefully, revisit the matching Chapter 3 lesson above, and retake once.</td>
    </tr>
    <tr>
      <td><strong>0–4 / 8</strong></td>
      <td>Key Consumer guarantees (<code>+1</code> committed cursor, auto-commit failure modes, exclusive partition ownership, or <code>max.poll.interval.ms</code>) have not clicked yet — Chapter 4 delivery semantics build directly on them.</td>
      <td>Re-run the 4-check starter and your own fixed copy in <a href="/courses/kafka/learn?lessonSlug=kafka-3-5-lab">Lab 3</a> and review Lessons 3.1–3.4 before starting Chapter 4.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Consumer Configs &amp; Group Protocol</span><span class="lc-sub">Authoritative reference for Kafka 4.x consumer defaults (auto.offset.reset, enable.auto.commit, max.poll.records, max.poll.interval.ms, session.timeout.ms, group.instance.id, group.protocol).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) — Intelligent, Automatic Restarts for Unhealthy Kafka Consumers</span><span class="lc-sub">Why broker-connection liveness probes miss stuck consumers on Kubernetes and how offset/lag progress checks detect wedged pods safely.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference Documentation</span><span class="lc-sub">Official guide to AckMode, DefaultErrorHandler, DeadLetterPublishingRecoverer, and ConsumerAwareRebalanceListener in Spring Boot.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation</span><span class="lc-sub">Node.js client reference covering eachMessage vs eachBatch, resolveOffset, manual heartbeat(), isStale(), and autoCommit behavior.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka JavaScript Client (librdkafka)</span><span class="lc-sub">Alternative Node.js client wrapping librdkafka with a KafkaJS-compatible API when production needs native heartbeats and KIP-345 static membership.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.6 · Kiểm tra</span>
<h2>Kiểm tra xem cơ chế Kafka Consumer và Consumer Group ở Chương 3 đã thực sự ngấm chưa</h2>
<p class="lead">Tám câu hỏi tình huống vận hành thực tế bám sát đúng thứ tự các bài Chương 3 (Bài 3.1 đến Bài 3.5). Hãy tự làm bằng trí nhớ trong 12 phút mà không mở lại ghi chú — mỗi câu trả lời sai sẽ chỉ đúng cơ chế bên trong Consumer (bên đọc sự kiện) cần chốt lại trước khi bước sang ngữ nghĩa giao nhận at-least-once, consumer idempotent, transaction và Dead-Letter Topic ở Chương 4.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: 7/8 câu.</strong> Hai phản xạ về Consumer giúp bạn chặn được các sự cố production (môi trường thật) đau đầu nhất và ghi điểm khi phỏng vấn backend: (1) luôn nhớ Kafka chỉ lưu <strong>duy nhất một con trỏ committed offset (vị trí đã đánh dấu) cho mỗi <code>(group.id, topic, partition)</code></strong> trỏ vào bản ghi <em>kế tiếp</em> sẽ đọc (<code>lastOffset + 1</code>) — nên auto-commit (tự động đánh dấu) gây ra cả trùng lẫn mất tin âm thầm khi giao việc nền, còn commit thủ công sau xử lý chỉ cho at-least-once (ít nhất một lần) chứ không cho 0 trùng; và (2) tách bạch hai đồng hồ sống (<code>session.timeout.ms</code> cho nhịp tim vs <code>max.poll.interval.ms</code> cho thời gian xử lý) đồng thời nắm rõ khác biệt giữa <code>KafkaJS</code> trên Node.js với luồng heartbeat nền và Static Membership (thành viên tĩnh) KIP-345 của Java.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>Tôi lần đúng vòng lặp kéo <code>poll()</code>, Deserializer, High Watermark và tắt êm (3.1):</strong> vì sao <code>KafkaConsumer</code> Java không an toàn đa luồng (ném <code>ConcurrentModificationException</code> nếu dùng chung), vì sao consumer chỉ đọc được bản ghi có <code>offset &lt; High Watermark</code> (mức nước cao — offset ngay sau bản ghi cuối đã chép đủ ISR), vì sao bắt <code>RecordDeserializationException</code> (lỗi giải tuần tự hoá) mà không gọi <code>seek(tp, badOffset + 1)</code> sẽ nhốt partition trong vòng lặp Poison Pill (bản ghi độc) vô tận, và vì sao <code>consumer.wakeup()</code> + <code>finally { close(); }</code> (nếu commit thủ công thì gọi <code>commitSync()</code> trước <code>close()</code>) tránh phải chờ hết <code>session.timeout.ms</code> (mặc định 45 giây) để gửi <code>LeaveGroup</code>.</li>
  <li><strong>Tôi áp dụng đúng Luật vàng của <code>auto.offset.reset</code> (3.1):</strong> vì sao Kafka 4.x mặc định <code>latest</code> (mới nhất), vì sao đổi cấu hình sang <code>earliest</code> (sớm nhất) trên một nhóm <em>cũ</em> đã có committed offset sẽ <em>không</em> tua ngược lịch sử (phải dừng nhóm rồi chạy <code>--reset-offsets</code> hoặc gọi <code>seekToBeginning()</code>), và cách <code>earliest</code> / <code>latest</code> / <code>none</code> phản ứng khi <code>retention.ms</code> ngắn xoá các segment đã đóng (không bao giờ xoá segment đang ghi — active) vượt qua offset còn lưu của nhóm tạm nghỉ (ném <code>OffsetOutOfRangeException</code>, khác với <code>NoOffsetForPartitionException</code> khi <code>offsets.retention.minutes</code> làm hết hạn offset).</li>
  <li><strong>Tôi tính được trần mở rộng Consumer Group, chẩn đoán lỗi trùng <code>group.id</code> và chọn Partition Assignor (3.2):</strong> vì sao tăng số consumer vượt số partition để lại pod ngồi chơi (<code>IDLE</code>) và không chia đôi được Hot Partition (partition nóng), vì sao hai dịch vụ lỡ dùng chung <code>group.id</code> làm mỗi bên âm thầm mất nửa số sự kiện trong khi <code>lag = 0</code> (độ trễ bằng 0), vì sao <code>RangeAssignor</code> dồn lệch tải khi đọc nhiều topic về các consumer đứng đầu, vì sao <code>RoundRobinAssignor</code> xáo trộn nhiều partition không liên quan khi một thành viên rời nhóm, và cách nâng cấp 2 đợt sang <code>CooperativeStickyAssignor</code> (tránh <code>InconsistentGroupProtocolException</code>) cũng như giao thức phía server KIP-848 (<code>group.protocol=consumer</code>) từ Kafka 4.0.</li>
  <li><strong>Tôi chọn đúng chiến lược commit offset và xử lý lỗi tạm thời (3.3):</strong> vì sao <code>enable.auto.commit=true</code> (hẹn giờ 5000 ms bên trong <code>poll()</code> của Java) gây ra <em>cả</em> trùng tin khi sập (khi nhóm đã có committed offset từ trước) lẫn mất tin âm thầm khi đẩy việc sang hàng đợi bất đồng bộ, vì sao commit trước xử lý làm mất dữ liệu (at-most-once — tối đa một lần) còn commit sau lô + chống trùng là chuẩn production, vì sao <code>commitAsync()</code> cố tình không tự thử lại (tránh ghi đè tụt lùi offset), vì sao mẫu Hybrid (lai) thêm <code>commitSync()</code> trong <code>onPartitionsRevoked()</code> và <code>finally</code>, và vì sao khi CSDL sập tạm thời phải dùng <code>seek()</code> + <code>pause()</code> chứ không ném bản ghi hợp lệ sang DLT (Dead-Letter Topic — topic thư chết).</li>
  <li><strong>Tôi chặn được Bão Rebalance và rebalance thừa khi rolling deploy (3.4):</strong> cách tính ngưỡng gãy <code>max.poll.interval.ms</code> (<code>floor(300000 / msMoiBanGhi)</code>) và chữa <code>CommitFailedException</code> bằng cách hạ <code>max.poll.records</code> hoặc dùng mẫu <code>pause()</code>/<code>resume()</code> thay vì nới timeout lên 30 phút, khác biệt giữa Eager Stop-the-World (thu hồi dừng toàn nhóm) với Cooperative Rebalance (chia lại hợp tác từng phần), và cách bật Static Group Membership KIP-345 (mỗi pod một <code>group.instance.id</code> duy nhất; với <code>classic</code> giữ <code>session.timeout.ms</code> có trần ở client, còn với KIP-848 chỉnh <code>group.consumer.session.timeout.ms</code> ở broker) để rolling deploy không gây rebalance (cùng lỗi <code>FencedInstanceIdException</code> nếu đặt trùng ID).</li>
  <li><strong>Tôi rà soát được bẫy đa client giữa Node.js <code>KafkaJS</code>, Spring Kafka và probe sức khoẻ trên Kubernetes (3.5):</strong> vì sao <code>KafkaJS</code> không có bộ đếm giờ heartbeat chạy nền (một lệnh <code>await</code> I/O chậm quá <code>sessionTimeout</code> trong <code>eachMessage</code> sẽ làm consumer bị đá nếu không đặt timeout HTTP ngắn hơn <code>sessionTimeout</code>, tăng <code>sessionTimeout</code>, chạy <code>setInterval</code> gọi <code>heartbeat()</code> trong lúc chờ hoặc chia nhỏ việc — <code>eachBatch</code> chỉ tiện gọi <code>heartbeat()</code> giữa các bản ghi và là nơi duy nhất có <code>isStale()</code>) và không hỗ trợ <code>group.instance.id</code> (cân nhắc <code>@confluentinc/kafka-javascript</code>), vì sao chống trùng bên Spring Kafka phải dùng <code>eventId</code> (tuyệt đối không dùng <code>record.key()</code> như <code>studentId</code>) và gắn <code>DeadLetterPublishingRecoverer</code> cho <code>DefaultErrorHandler</code>, cùng lý do Cloudflare (24/01/2023) thay liveness probe kiểm kết nối broker bằng kiểm tra tiến độ offset/lag.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Hai sai lầm Chương 3 hay gây mất dữ liệu âm thầm hoặc sự cố treo kéo dài trên production nhất.</strong> Thứ nhất, nhiều kỹ sư đổi <code>auto.offset.reset=earliest</code> cho nhóm cũ rồi tưởng nó sẽ đọc lại từ đầu (thực tế không hề tua ngược vì <code>__consumer_offsets</code> đã có offset hợp lệ), hoặc để <code>enable.auto.commit=true</code> trong khi ném bản ghi sang worker nền bất đồng bộ (lần <code>poll()</code> tiếp theo tự động commit luôn các bản ghi vẫn nằm trong RAM, sập pod là mất dữ liệu vĩnh viễn). Thứ hai, khi consumer chậm bị văng <code>CommitFailedException</code>, nhiều đội lại nới bừa <code>max.poll.interval.ms</code> lên 30 phút (che giấu tới 30 phút những pod bị treo/deadlock vòng <code>poll()</code>/xử lý trong khi heartbeat vẫn sống — còn pod chết hẳn vẫn bị <code>session.timeout.ms</code> phát hiện) hoặc tưởng <code>KafkaJS</code> trên Node.js có luồng heartbeat chạy nền như Java — quên rằng chỉ cần một lệnh <code>await</code> chậm vượt <code>sessionTimeout</code> mà không gọi <code>heartbeat()</code> định kỳ là consumer bị đá ngay khỏi nhóm và châm ngòi cho Bão Rebalance (Rebalance Storm).</p>
</div>

<h3>Ôn nhanh mạch Chương 3</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 3.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Consumer đầu tiên</a></span>
    <span class="lz-d">Vòng lặp kéo <code>poll()</code>, giới hạn High Watermark (<code>offset &lt; HW</code>), quy tắc đơn luồng <code>KafkaConsumer</code>, cách ly Poison Pill bằng <code>seek()</code> + DLT, tắt êm <code>wakeup()</code> + <code>close()</code> và Luật vàng <code>auto.offset.reset</code> (Câu 1–2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 3.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Consumer Group &amp; Assignor</a></span>
    <span class="lz-d">Sở hữu độc quyền từng partition (trần <code>C &lt;= P</code>, pod ngồi chơi, giới hạn Hot Partition), lỗi dùng trùng <code>group.id</code> mất 50% tin mà <code>lag=0</code>, <code>RangeAssignor</code> lệch đa topic vs <code>RoundRobin</code> xáo trộn vs <code>CooperativeSticky</code> &amp; KIP-848 (Câu 3–4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 3.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Commit Offset</a></span>
    <span class="lz-d">Con trỏ đơn mỗi partition trong <code>__consumer_offsets</code>, quy tắc <code>lastOffset + 1</code>, auto-commit gây cả trùng lẫn mất tin, commit trước vs sau xử lý, vì sao <code>commitAsync()</code> không tự retry, mẫu Hybrid <code>commitSync()</code> khi revoke/close và <code>seek()</code>/<code>pause()</code> khi CSDL sập tạm thời (Câu 5–6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 3.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Rebalance &amp; Những cái bẫy</a></span>
    <span class="lz-d">Hai đồng hồ <code>session.timeout.ms</code> vs <code>max.poll.interval.ms</code>, tính ngưỡng <code>max.poll.records</code>, <code>CommitFailedException</code> &amp; Bão Rebalance, Eager vs Cooperative Sticky vs KIP-848, và Static Membership KIP-345 (<code>group.instance.id</code> &amp; <code>FencedInstanceIdException</code>) (Câu 7).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 3.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-3-5-lab">Lab 3 &amp; Mốc dự án 3</a></span>
    <span class="lz-d">Kiểm toán Consumer tổng hợp: giới hạn heartbeat/<code>isStale()</code>/<code>group.instance.id</code> của Node.js <code>KafkaJS</code> so với Java/<code>@confluentinc/kafka-javascript</code>, Spring <code>DefaultErrorHandler</code> + chống trùng theo <code>eventId</code>, và kiểm tiến độ offset kiểu Cloudflare 2023 trước khi sang <a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Bài 4.1</a> (Câu 8).</span>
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
      <td>Bức tranh bên trong Consumer và Consumer Group của bạn đã vững — bạn chẩn đoán rạch ròi lag, assignor, đánh đổi commit offset, bão rebalance và khác biệt giữa client Java với Node.js.</td>
      <td>Chuyển thẳng sang <a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Bài 4.1 — Ba mức ngữ nghĩa giao nhận</a>.</td>
    </tr>
    <tr>
      <td><strong>5–6 / 8</strong></td>
      <td>Nắm được mạch chính của tầng Consumer, nhưng còn một hai điểm dễ trượt (điều kiện kích hoạt <code>auto.offset.reset</code>, lệch tải assignor, thứ tự <code>commitAsync</code> hoặc cơ chế heartbeat <code>KafkaJS</code> vs Java) cần chốt lại.</td>
      <td>Đọc kỹ giải thích của từng câu làm sai, xem lại đúng bài Chương 3 tương ứng phía trên rồi làm lại một lượt.</td>
    </tr>
    <tr>
      <td><strong>0–4 / 8</strong></td>
      <td>Một số nguyên lý cốt lõi của Consumer (con trỏ <code>+1</code>, mặt tối auto-commit, sở hữu độc quyền theo partition hoặc đồng hồ <code>max.poll.interval.ms</code>) chưa liền mạch — phần đảm bảo giao nhận ở Chương 4 dựa thẳng vào chúng.</td>
      <td>Chạy lại mã khởi đầu 4 kiểm tra và bản bạn đã sửa ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-5-lab">Lab 3</a>, ôn kỹ Bài 3.1–3.4 trước khi bước sang Chương 4.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Bảng cấu hình Consumer &amp; Group Protocol</span><span class="lc-sub">Nguồn chuẩn kiểm chứng mặc định Consumer trên Kafka 4.x (auto.offset.reset, enable.auto.commit, max.poll.records, max.poll.interval.ms, session.timeout.ms, group.instance.id, group.protocol).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (24/01/2023) — Tự động khởi động lại thông minh cho Kafka Consumer bị kẹt</span><span class="lc-sub">Lý do liveness probe chỉ kiểm kết nối broker bỏ sót consumer bị treo trên Kubernetes và cách theo dõi tiến độ offset/lag để tự phục hồi an toàn.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tham chiếu Spring for Apache Kafka</span><span class="lc-sub">Hướng dẫn chính thức về AckMode, DefaultErrorHandler, DeadLetterPublishingRecoverer và ConsumerAwareRebalanceListener trong Spring Boot.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức KafkaJS</span><span class="lc-sub">Tham chiếu client Node.js về eachMessage vs eachBatch, resolveOffset, gọi thủ công heartbeat(), isStale() và hành vi autoCommit.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka JavaScript Client (librdkafka)</span><span class="lc-sub">Client Node.js thay thế bọc librdkafka có API tương thích KafkaJS khi hệ thống production cần heartbeat gốc và thành viên tĩnh KIP-345.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Partition 0 of labflow.bookings holds offsets 0..13, with High Watermark HW = 12 (offsets 12..13 are not yet replicated to all ISR). A Java KafkaConsumer hits two issues: (1) offset 4 contains corrupt JSON throwing RecordDeserializationException, and the developer only logs it and continues the while-loop without seeking; (2) on SIGTERM, the process exits abruptly without calling consumer.wakeup() + consumer.close(). What happens in both cases, and which offsets are visible?|||Partition 0 của labflow.bookings chứa các offset 0..13, với High Watermark HW = 12 (offset 12..13 chưa chép kịp sang đủ ISR). Một KafkaConsumer Java gặp hai vấn đề: (1) offset 4 chứa JSON hỏng ném RecordDeserializationException, và lập trình viên chỉ ghi log rồi tiếp tục vòng while mà không seek; (2) khi nhận SIGTERM, tiến trình tắt ngang mà không gọi consumer.wakeup() + consumer.close(). Chuyện gì xảy ra ở cả hai trường hợp, và consumer đọc được tới offset nào?",
            "options": [
              "Catching RecordDeserializationException auto-advances past offset 4 so the consumer reads 5..11 (12..13 stay hidden behind HW=12); skipping wakeup() + close() makes the group wait up to session.timeout.ms (45 s)|||Bắt RecordDeserializationException sẽ tự nhảy qua offset 4 để consumer đọc 5..11 (12..13 ẩn sau HW=12); bỏ wakeup() + close() khiến nhóm phải chờ tới session.timeout.ms (45 giây)",
              "Offset 4 stalls in a Poison Pill loop (and once seek(tp, 5) skips it, the consumer reads all the way to offset 13 regardless of HW); skipping wakeup() + close() makes the group wait up to session.timeout.ms (45 s)|||Offset 4 kẹt trong vòng lặp Poison Pill (và khi seek(tp, 5) nhảy qua, consumer đọc được tới tận offset 13 bất kể HW); bỏ wakeup() + close() khiến nhóm phải chờ tới session.timeout.ms (45 giây)",
              "Offset 4 stalls in a Poison Pill loop (5..11 never move, and 12..13 stay hidden behind HW=12 until ISR catches up); skipping wakeup() + close() makes the group wait up to session.timeout.ms (45 s) for eviction|||Offset 4 kẹt trong vòng lặp Poison Pill (5..11 đứng hình, còn 12..13 ẩn sau HW=12 tới khi ISR chép kịp); bỏ wakeup() + close() khiến nhóm phải chờ tới session.timeout.ms (45 giây) mới loại pod khỏi nhóm",
              "Offset 4 stalls in a Poison Pill loop (5..11 never move, and 12..13 stay hidden behind HW=12); killing the process closes its TCP socket so the broker immediately treats it as LeaveGroup with zero wait|||Offset 4 kẹt trong vòng lặp Poison Pill (5..11 đứng hình, còn 12..13 ẩn sau HW=12); tắt ngang tiến trình đóng socket TCP nên broker lập tức coi là LeaveGroup mà không phải chờ"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) Because the Kafka broker is byte-blind, corrupt JSON at offset 4 fails during client deserialization inside poll(). Simply logging and continuing leaves the consumer position stuck at 4 forever (a Poison Pill loop blocking offsets 5..11); you must isolate the raw bad record to a Dead-Letter Topic and call consumer.seek(tp, 5) to move past it. Meanwhile, consumers can only read records with offset < High Watermark (0..11 when HW=12), keeping unreplicated offsets 12..13 hidden until ISR catches up (note: Log End Offset / LEO is the next offset the leader will append, here 14). (2) Calling consumer.wakeup() from the shutdown hook (the only thread-safe method on the single-threaded Java KafkaConsumer — sharing poll() across threads throws ConcurrentModificationException) interrupts poll() with WakeupException and enters finally { close(); } to send LeaveGroup immediately instead of waiting up to session.timeout.ms (default 45 s). Important: close() only auto-commits pending offsets when enable.auto.commit=true; if you use manual commit, call commitSync() inside finally before close(). Each wrong option fails on one clear rule: A falsely assumes catching auto-skips offset 4, B ignores the High Watermark ceiling (cannot read 12..13), and D assumes TCP close triggers an instant LeaveGroup.|||C đúng: (1) Vì broker Kafka mù kiểu dữ liệu, JSON hỏng tại offset 4 làm nổ lỗi giải tuần tự hoá ngay trong poll(). Chỉ ghi log rồi quay vòng while khiến vị trí đọc kẹt cứng tại 4 mãi mãi (vòng lặp Poison Pill chặn toàn bộ 5..11); cần cách ly bản ghi hỏng sang Dead-Letter Topic rồi gọi consumer.seek(tp, 5) để nhảy qua. Đồng thời, consumer chỉ đọc được bản ghi có offset < High Watermark (0..11 khi HW=12), còn 12..13 bị ẩn tới khi ISR chép kịp (lưu ý: LEO = Log End Offset là offset kế tiếp leader sẽ ghi, ở đây là 14). (2) Gọi consumer.wakeup() từ shutdown hook (phương thức duy nhất an toàn đa luồng trên KafkaConsumer Java vốn đơn luồng — dùng chung poll() giữa hai luồng sẽ ném ConcurrentModificationException) giúp ngắt poll() bằng WakeupException và đi vào finally { close(); } để gửi LeaveGroup ngay thay vì chờ tới session.timeout.ms (mặc định 45 giây). Lưu ý quan trọng: close() chỉ tự động commit khi enable.auto.commit=true; nếu commit thủ công, phải gọi commitSync() trong finally trước close(). Mỗi đáp án sai chỉ sai một ý rõ ràng: A tưởng bắt lỗi sẽ tự nhảy qua offset 4, B quên giới hạn High Watermark (không đọc được 12..13), còn D tưởng ngắt TCP sẽ thay thế LeaveGroup tức thì."
          },
          {
            "question": "Partition 0 of labflow.bookings holds offsets 0..9 (HW = 10) and uses a short topic retention of retention.ms=3600000 (1 hour). Consider three Kafka 4.x scenarios: (1) Brand-new group labflow-welcome-cg starts with default auto.offset.reset (latest). (2) Existing group labflow-notify-cg already has committed offset 8 in __consumer_offsets; an engineer switches it to auto.offset.reset=earliest and restarts expecting to replay 0..7. (3) Paused group labflow-batch-cg had committed offset 2, stayed offline for 12 hours (well under offsets.retention.minutes=10080 / 7 days, so committed offset 2 still exists) while retention deleted closed segments 0..4 (Log-Start Offset is now 5), and restarts with auto.offset.reset=none. What happens in all three cases?|||Partition 0 của labflow.bookings hiện chứa các offset 0..9 (HW = 10) và đặt thời gian lưu ngắn retention.ms=3600000 (1 giờ). Xét ba tình huống trên Kafka 4.x: (1) Nhóm mới tinh labflow-welcome-cg khởi chạy với mặc định auto.offset.reset (latest). (2) Nhóm cũ labflow-notify-cg đã có committed offset = 8 trong __consumer_offsets; một kỹ sư đổi cấu hình thành auto.offset.reset=earliest rồi khởi động lại với kỳ vọng đọc lại 0..7. (3) Nhóm tạm nghỉ labflow-batch-cg có committed offset = 2, nghỉ nửa ngày (12 giờ — ngắn hơn nhiều so với offsets.retention.minutes=10080 / 7 ngày nên committed offset 2 vẫn còn lưu) trong khi retention đã xoá các segment đã đóng chứa 0..4 (Log-Start Offset hiện là 5), rồi khởi động lại với auto.offset.reset=none. Chuyện gì xảy ra ở cả ba tình huống?",
            "options": [
              "(1) latest skips 0..9 and reads from offset 10; (2) labflow-notify-cg ignores earliest and resumes at offset 8; (3) none throws OffsetOutOfRangeException because committed offset 2 < Log-Start Offset 5|||(1) latest bỏ qua 0..9 và đọc từ offset 10; (2) labflow-notify-cg bỏ qua earliest và đọc tiếp từ offset 8; (3) none ném OffsetOutOfRangeException vì committed offset 2 < Log-Start Offset 5",
              "(1) Kafka 4.x defaults auto.offset.reset to earliest so labflow-welcome-cg reads 0..9; (2) labflow-notify-cg ignores earliest and resumes at offset 8; (3) none throws OffsetOutOfRangeException because committed offset 2 < Log-Start Offset 5|||(1) Kafka 4.x mặc định auto.offset.reset là earliest nên labflow-welcome-cg đọc 0..9; (2) labflow-notify-cg bỏ qua earliest và đọc tiếp từ offset 8; (3) none ném OffsetOutOfRangeException vì committed offset 2 < Log-Start Offset 5",
              "(1) latest skips 0..9 and reads from offset 10; (2) switching to earliest rewinds labflow-notify-cg from 8 back to 0 to replay 0..9; (3) none throws OffsetOutOfRangeException because committed offset 2 < Log-Start Offset 5|||(1) latest bỏ qua 0..9 và đọc từ offset 10; (2) đổi sang earliest tự động tua ngược labflow-notify-cg từ 8 về 0 để đọc lại 0..9; (3) none ném OffsetOutOfRangeException vì committed offset 2 < Log-Start Offset 5",
              "(1) latest skips 0..9 and reads from offset 10; (2) labflow-notify-cg ignores earliest and resumes at offset 8; (3) Kafka retention never deletes segments a consumer group still lags behind, so labflow-batch-cg still reads 2..9|||(1) latest bỏ qua 0..9 và đọc từ offset 10; (2) labflow-notify-cg bỏ qua earliest và đọc tiếp từ offset 8; (3) retention của Kafka không bao giờ xoá segment khi vẫn còn consumer group chưa đọc tới, nên labflow-batch-cg vẫn đọc 2..9"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: the Golden Rule of auto.offset.reset is that it ONLY activates when a group has NO committed offset yet in __consumer_offsets OR its committed offset is out of range on the broker. Thus: (1) Kafka 4.x default latest skips 0..9 and waits at offset 10 (so B is wrong); (2) labflow-notify-cg already has valid committed offset 8, so changing auto.offset.reset=earliest has ZERO effect — to replay history, stop the group and run kafka-consumer-groups.sh --reset-offsets or call seekToBeginning() / use a new group.id (C is the #1 beginner misconception); (3) Kafka retention deletes CLOSED (rolled) segments by time/size (retention.ms=1 hour) without waiting for slow consumers (so D is wrong) — note that the active segment currently being written to is NEVER deleted by retention. Because the group was offline for 12 hours (< offsets.retention.minutes=10080, i.e., 7 days), committed offset 2 still exists in __consumer_offsets and falls below Log-Start Offset 5, so none throws OffsetOutOfRangeException (by contrast, if an empty group stayed offline past offsets.retention.minutes and lost its committed offset completely, none would throw NoOffsetForPartitionException).|||A đúng: Luật vàng của auto.offset.reset là nó CHỈ kích hoạt khi nhóm chưa có committed offset nào trong __consumer_offsets HOẶC committed offset đã nằm ngoài phạm vi trên broker. Do đó: (1) mặc định latest của Kafka 4.x bỏ qua 0..9 và chờ từ offset 10 (nên B sai); (2) labflow-notify-cg đã có committed offset 8 hợp lệ nên đổi auto.offset.reset=earliest hoàn toàn KHÔNG có tác dụng — muốn phát lại phải dừng nhóm rồi chạy kafka-consumer-groups.sh --reset-offsets hoặc gọi seekToBeginning() / dùng group.id mới (C là hiểu nhầm số 1 của người mới); (3) retention của Kafka xoá các segment ĐÃ ĐÓNG theo thời gian/dung lượng (retention.ms=1 giờ) chứ KHÔNG chờ consumer chậm (nên D sai) — lưu ý segment đang ghi (active segment) không bao giờ bị retention xoá. Vì nhóm chỉ nghỉ 12 giờ (ngắn hơn offsets.retention.minutes=10080 tức 7 ngày), committed offset 2 vẫn còn trong __consumer_offsets và nhỏ hơn Log-Start Offset 5, nên none ném OffsetOutOfRangeException (ngược lại, nếu nhóm rỗng nghỉ quá 7 ngày khiến chính offset đã commit cũng hết hạn thì none sẽ ném NoOffsetForPartitionException)."
          },
          {
            "question": "Topic labflow.bookings has 6 partitions. During peak registration, two problems occur: (1) Operations scales labflow-notify-cg from 6 pods to 9 pods (1 consumer per pod) to drain a single Hot Partition P5 while P0..P4 have lag = 0. (2) A teammate copies Notify's config for the new Analytics service without changing group.id, leaving both in labflow-notify-cg; total lag stays 0, yet both services miss roughly half of all bookings. Why did both happen?|||Topic labflow.bookings có 6 partition. Giờ cao điểm đăng ký xuất hiện hai vấn đề: (1) Đội vận hành tăng labflow-notify-cg từ 6 lên 9 pod (mỗi pod 1 consumer) để xả lag trên duy nhất Hot Partition P5 trong khi P0..P4 đều có lag = 0. (2) Một đồng đội sao chép cấu hình của Notify cho dịch vụ Analytics mới mà quên đổi group.id, để cả hai trong labflow-notify-cg; tổng lag vẫn báo 0, nhưng mỗi dịch vụ âm thầm mất khoảng một nửa số lượt đặt phòng. Vì sao cả hai xảy ra?",
            "options": [
              "(1) Scaling to 9 pods lets 3 extra pods co-process Hot Partition P5 in parallel; (2) sharing group.id makes Notify and Analytics split the 6 partitions as one group, keeping lag = 0 while each misses ~half|||(1) Tăng lên 9 pod cho phép 3 pod thừa cùng chia đôi Hot Partition P5 để xử lý song song; (2) dùng chung group.id khiến Notify và Analytics chia nhau 6 partition như một nhóm nên lag = 0 nhưng mỗi bên mất khoảng một nửa",
              "(1) Each partition has at most 1 consumer per group so 3 pods sit IDLE and cannot split P5; (2) sharing group.id causes the broker to reject Analytics at startup with GroupIdConflictException|||(1) Mỗi partition tối đa 1 consumer trong một nhóm nên 3 pod ngồi chơi (IDLE) và không chia đôi được P5; (2) dùng chung group.id làm broker từ chối Analytics ngay lúc khởi động với lỗi GroupIdConflictException",
              "(1) Each partition has at most 1 consumer per group so 3 pods sit IDLE and cannot split P5; (2) sharing group.id turns Kafka into Pub/Sub broadcast so both Notify and Analytics receive every booking|||(1) Mỗi partition tối đa 1 consumer trong một nhóm nên 3 pod ngồi chơi (IDLE) và không chia đôi được P5; (2) dùng chung group.id biến Kafka thành Pub/Sub phát quảng bá nên cả Notify lẫn Analytics đều nhận đủ mọi sự kiện",
              "(1) Each partition has at most 1 consumer per group so 3 pods sit IDLE and cannot split P5; (2) sharing group.id makes Notify and Analytics split the 6 partitions as one group, keeping lag = 0 while each misses ~half|||(1) Mỗi partition tối đa 1 consumer trong một nhóm nên 3 pod ngồi chơi (IDLE) và không chia đôi được P5; (2) dùng chung group.id khiến Notify và Analytics chia nhau 6 partition như một nhóm nên lag = 0 nhưng mỗi bên mất khoảng một nửa"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Kafka enforces exclusive partition ownership within a Consumer Group (at most 1 consumer per partition per group) to preserve per-partition ordering and keep offset state O(1) in __consumer_offsets. Therefore: (1) scaling from 6 to 9 pods on 6 partitions leaves 3 pods IDLE and cannot split Hot Partition P5 (keep HPA maxReplicas x consumers-per-pod <= partitions); (2) because Notify and Analytics share group.id='labflow-notify-cg', the Group Coordinator treats them as workers in ONE group (~3 partitions each), so all 6 partitions keep advancing (total lag = 0) while each service silently misses ~50% of events until Analytics uses its own group.id (e.g., labflow-analytics-cg). Each distractor has one clear misconception: A thinks excess pods split a hot partition, B thinks Kafka rejects duplicate group.id across services (Kafka only sees the group.id string), and C confuses same-group load balancing with separate-group Pub/Sub fan-out.|||D đúng: Kafka áp quy tắc sở hữu độc quyền từng partition trong một Consumer Group (tối đa 1 consumer cho mỗi partition trong cùng nhóm) để giữ thứ tự theo key và lưu offset gọn O(1) trong __consumer_offsets. Hệ quả là: (1) tăng từ 6 lên 9 pod trên 6 partition để thừa 3 pod ngồi chơi (IDLE) và không thể chia đôi Hot Partition P5 (cần giữ giới hạn HPA: maxReplicas x số consumer mỗi pod <= số partition); (2) vì Notify và Analytics dùng chung group.id='labflow-notify-cg', Group Coordinator coi chúng là các worker trong CÙNG một nhóm (mỗi bên ~3 partition), cả 6 partition vẫn chạy nên tổng lag = 0 trong khi mỗi dịch vụ âm thầm khuyết ~50% dữ liệu cho tới khi tách group.id riêng (ví dụ labflow-analytics-cg). Mỗi đáp án sai chỉ sai một ý rõ ràng: A tưởng pod thừa chia nhỏ được partition nóng, B tưởng broker báo lỗi khi hai dịch vụ trùng group.id (Kafka chỉ nhìn chuỗi group.id), còn C nhầm chia tải trong cùng nhóm với phát quảng bá Pub/Sub giữa các nhóm riêng."
          },
          {
            "question": "In the Lesson 3.2 simulation (not measured on a live Kafka cluster), three consumers (c1, c2, c3) in one group subscribe to 3 LabFlow topics (labflow.bookings, labflow.equipment, labflow.alerts), each with 4 partitions (12 total). Under Kafka 4.x's default classic protocol (RangeAssignor first), c1 gets 6 partitions while c2 and c3 get 3 each. Switching to RoundRobinAssignor balances to 4/4/4, but when c3 leaves (crashes), 8 partitions change owners instead of just c3's 4. Which diagnosis and upgrade path is accurate?|||Trong mô phỏng ở Bài 3.2 (không phải đo trên Kafka thật), ba consumer (c1, c2, c3) trong cùng một nhóm đăng ký đọc 3 topic của LabFlow (labflow.bookings, labflow.equipment, labflow.alerts), mỗi topic 4 partition (tổng 12 partition). Dưới giao thức classic mặc định của Kafka 4.x (ưu tiên RangeAssignor trước), c1 nhận 6 partition còn c2 và c3 mỗi bên chỉ nhận 3. Đổi sang RoundRobinAssignor thì chia đều 4/4/4, nhưng khi c3 rời nhóm (sập), có tới 8 partition đổi chủ thay vì chỉ 4 partition của c3. Chẩn đoán và lộ trình nâng cấp nào chính xác?",
            "options": [
              "RangeAssignor skews 6/3/3 per topic and RoundRobin forgets prior owners (moving 8); you can upgrade a running Eager group directly to CooperativeStickyAssignor in ONE rolling deploy without errors|||RangeAssignor chia từng topic gây lệch 6/3/3 còn RoundRobin quên chủ cũ (chuyển 8); bạn có thể nâng cấp thẳng nhóm đang chạy Eager sang CooperativeStickyAssignor trong MỘT đợt rolling deploy mà không lỗi",
              "RangeAssignor divides each topic independently (giving c1 all 3 remainders: 6/3/3); RoundRobin ignores prior owners (moving 8); CooperativeSticky moves only 4 (needs a 2-roll upgrade from Eager), or use KIP-848 (group.protocol=consumer)|||RangeAssignor chia từng topic độc lập (dồn cả 3 phần dư cho c1: 6/3/3); RoundRobin quên chủ cũ (chuyển 8); CooperativeSticky chỉ chuyển 4 (nâng từ Eager cần 2 đợt deploy), hoặc dùng KIP-848 (group.protocol=consumer)",
              "RangeAssignor skews 6/3/3 per topic and RoundRobin forgets prior owners (moving 8); however, Kafka 4.0 already made KIP-848 (group.protocol=consumer) the client default and disabled classic assignors|||RangeAssignor chia từng topic gây lệch 6/3/3 còn RoundRobin quên chủ cũ (chuyển 8); tuy nhiên Kafka 4.0 đã đặt KIP-848 (group.protocol=consumer) làm mặc định phía client và tắt các bộ phân chia classic",
              "RoundRobinAssignor causes the 6/3/3 multi-topic skew while RangeAssignor preserves sticky ownership when c3 leaves; upgrading from Eager to CooperativeStickyAssignor requires two rolling deploys|||RoundRobinAssignor mới là bộ gây lệch 6/3/3 trên nhiều topic còn RangeAssignor giữ chủ cũ khi c3 rời nhóm; nâng cấp từ Eager sang CooperativeStickyAssignor cần hai đợt rolling deploy"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: in Lesson 3.2's assignor simulation (illustrative simulation, not a live cluster measurement), RangeAssignor splits each topic separately — with 4 partitions and 3 sorted consumers, every topic gives 2 to c1 and 1 each to c2 and c3, totaling 6/3/3 across 3 topics. RoundRobinAssignor balances globally (4/4/4), but recalculates from scratch when c3 leaves (crashes), moving 8 partitions instead of only c3's 4 orphaned partitions (note: a full leave-then-rejoin restart would trigger two rebalances, not a single leave). CooperativeStickyAssignor (KIP-429, Kafka 2.4+) balances 4/4/4 while moving only 4 partitions incrementally, and upgrading a live Eager group requires TWO rolling deploys (roll 1: advertise both old assignor and CooperativeStickyAssignor; roll 2: remove old assignor) to avoid InconsistentGroupProtocolException. On Kafka 4.0+, KIP-848 (group.protocol=consumer) reached GA for server-side assignment, while classic remains the Java client default. Each wrong option fails on one clear point: A claims a 1-roll Eager-to-Cooperative upgrade works, C claims Kafka 4.0 changed the default protocol from classic to consumer, and D swaps RangeAssignor and RoundRobinAssignor.|||B đúng: trong mô phỏng assignor ở Bài 3.2 (mô phỏng minh hoạ thuật toán, không phải đo trên cụm Kafka thật), RangeAssignor chia độc lập từng topic — với 4 partition và 3 consumer, mỗi topic giao 2 cho c1 và 1 cho c2, c3, cộng 3 topic thành 6/3/3. RoundRobinAssignor cân đều toàn cục (4/4/4) nhưng tính lại từ đầu khi c3 rời nhóm (sập), làm 8 partition đổi chủ thay vì chỉ 4 partition mồ côi của c3 (lưu ý: restart đầy đủ gồm cả rời rồi vào lại sẽ qua hai lần rebalance chứ không phải một lần rời). CooperativeStickyAssignor (KIP-429, Kafka 2.4+) vừa cân 4/4/4 vừa chỉ chuyển 4 partition theo kiểu hợp tác; khi nâng cấp một nhóm đang chạy thuần Eager bắt buộc phải deploy 2 đợt (đợt 1 khai báo cả assignor cũ lẫn CooperativeStickyAssignor; đợt 2 mới bỏ assignor cũ) để tránh InconsistentGroupProtocolException. Từ Kafka 4.0, KIP-848 (group.protocol=consumer) lên GA để phân chia phía server, còn mặc định client Java vẫn là classic. Mỗi đáp án sai chỉ sai một ý rõ ràng: A tưởng nâng cấp 1 đợt là đủ, C tưởng Kafka 4.0 đã đổi mặc định sang consumer và tắt classic, còn D đảo ngược vai trò của RangeAssignor và RoundRobinAssignor."
          },
          {
            "question": "A LabFlow Java consumer uses default enable.auto.commit=true (auto.commit.interval.ms=5000) in a group that already has committed offset = 0 from before. Two incidents occur: (1) At t=0 ms, poll() fetches offsets 0..4; the consumer writes all 5 to PostgreSQL by t=3000 ms, then crashes (SIGKILL) before the next poll() at t=5000 ms. (2) After a refactor, poll() hands offsets 0..4 to an async background worker queue and calls poll() again at t=5000 ms while offsets 2, 3, 4 are still unprocessed in RAM; the pod then crashes. What is the exact outcome of both incidents?|||Một Java consumer của LabFlow chạy mặc định enable.auto.commit=true (auto.commit.interval.ms=5000) thuộc một nhóm đã có committed offset = 0 từ trước. Hai sự cố xảy ra: (1) Lúc t=0 ms, poll() lấy về các offset 0..4; consumer ghi xong cả 5 bản ghi vào PostgreSQL lúc t=3000 ms rồi sập đột ngột (SIGKILL) trước lần poll() tiếp theo lúc t=5000 ms. (2) Sau khi sửa mã, poll() đẩy các offset 0..4 sang hàng đợi worker nền bất đồng bộ rồi gọi tiếp poll() lúc t=5000 ms trong khi offset 2, 3, 4 vẫn chưa xử lý xong trong RAM; pod sau đó sập. Kết quả chính xác của cả hai sự cố là gì?",
            "options": [
              "(1) 5 duplicates (auto-commit runs inside poll() only after 5000 ms, so committed stayed 0); (2) silent data loss of offsets 2, 3, 4 (the t=5000 ms poll() auto-committed offset 5 while 2..4 were still in RAM)|||(1) trùng 5 bản ghi (auto-commit chỉ chạy bên trong poll() sau 5000 ms nên committed vẫn bằng 0); (2) mất âm thầm các offset 2, 3, 4 (lần poll() lúc t=5000 ms đã tự commit offset 5 dù 2..4 vẫn nằm trong RAM)",
              "(1) 0 duplicates because auto-commit runs on an independent background thread and already committed offset 5 before t=3000 ms; (2) silent data loss of offsets 2, 3, 4 (the t=5000 ms poll() auto-committed offset 5 while 2..4 were still in RAM)|||(1) không trùng vì auto-commit chạy trên luồng nền độc lập và đã commit offset 5 trước t=3000 ms; (2) mất âm thầm các offset 2, 3, 4 (lần poll() lúc t=5000 ms đã tự commit offset 5 dù 2..4 vẫn nằm trong RAM)",
              "(1) 5 duplicates (auto-commit did not run before t=5000 ms, so committed stayed 0); (2) no data loss because Kafka tracks selective per-message ACKs like RabbitMQ or Redis Streams PEL before advancing the cursor|||(1) trùng 5 bản ghi (auto-commit chưa chạy trước mốc 5000 ms nên committed vẫn bằng 0); (2) không mất dữ liệu vì Kafka theo dõi ACK lẻ từng tin như RabbitMQ hay Redis Streams PEL trước khi dịch con trỏ",
              "(1) 5 duplicates (auto-commit did not run before t=5000 ms, so committed stayed 0); (2) only duplicates on restart because poll() waits for background worker queues to finish before auto-committing offset 5|||(1) trùng 5 bản ghi (auto-commit chưa chạy trước mốc 5000 ms nên committed vẫn bằng 0); (2) chỉ gây trùng khi khởi động lại vì poll() tự chờ hàng đợi worker nền xử lý xong mới auto-commit offset 5"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: in Java's KafkaConsumer, enable.auto.commit=true does NOT run on an independent timer thread — it checks the 5000 ms interval inside poll() and commits the next offset (lastOffset + 1, here 5) for the batch returned by the PREVIOUS poll(). Therefore: (1) crashing at t=3000 ms before the 5000 ms poll() leaves committed offset at 0, so on restart those 5 records are re-read (5 duplicates). Notice why the precondition 'already has committed offset = 0 from before' matters: for a brand-new group with no prior commit and default auto.offset.reset=latest, crashing before the first commit would instead make the restarted consumer jump to the tail and LOSE all 5 records! (2) Handing records to an async queue and calling poll() again at t=5000 ms auto-commits offset 5 while 2, 3, 4 are still unprocessed in RAM — crashing permanently loses 2, 3, 4 with lag = 0 because Kafka stores only ONE committed cursor per (group.id, topic, partition) (the NEXT offset to read, lastOffset + 1 — remember this when calling manual commitSync(offsets) too!). Each wrong option fails on one clear point: B imagines a separate auto-commit background thread, C imagines per-message selective ACKs, and D imagines poll() waits on your custom worker queue.|||A đúng: trong KafkaConsumer của Java, enable.auto.commit=true KHÔNG chạy trên luồng hẹn giờ độc lập — nó kiểm tra mốc 5000 ms ngay bên trong lần gọi poll() và commit offset kế tiếp (lastOffset + 1, ở đây là 5) của lô poll() TRƯỚC ĐÓ. Vì vậy: (1) sập lúc t=3000 ms trước mốc 5000 ms khiến committed offset vẫn là 0, nên khi khởi động lại consumer đọc trùng cả 5 bản ghi. Chú ý điều kiện 'nhóm đã có committed offset = 0 từ trước' rất quan trọng: nếu là nhóm mới tinh chưa từng commit và dùng mặc định auto.offset.reset=latest, sập trước lần commit đầu tiên sẽ làm consumer khởi động lại nhảy thẳng tới cuối log và MẤT cả 5 bản ghi thay vì đọc trùng! (2) Đẩy bản ghi sang hàng đợi nền rồi gọi tiếp poll() lúc t=5000 ms làm auto-commit nhảy lên 5 dù 2, 3, 4 vẫn chưa xử lý xong trong RAM — sập pod là mất vĩnh viễn 2, 3, 4 mà lag vẫn báo 0 vì Kafka chỉ giữ duy nhất một con trỏ mỗi (group.id, topic, partition) lưu offset KẾ TIẾP sẽ đọc (lastOffset + 1 — cũng phải nhớ quy tắc +1 này khi gọi commitSync(offsets) thủ công). Mỗi đáp án sai chỉ sai một ý rõ ràng: B tưởng auto-commit chạy luồng nền riêng, C tưởng Kafka có ACK lẻ từng tin, còn D tưởng poll() tự chờ hàng đợi worker của bạn."
          },
          {
            "question": "LabFlow's late-fee consumer (enable.auto.commit=false) updates PostgreSQL for each penalty event. Two design proposals are raised during code review: (1) Call commitAsync() in the poll loop with a custom retry loop inside its OffsetCommitCallback on transient commit errors (and skip commitSync() on shutdown). (2) When PostgreSQL goes down for 20 seconds (transient outage), immediately forward the failed record to a Dead-Letter Topic (DLT) and commit past it so lag stays 0. Which assessment of both proposals is right?|||Consumer thu phí phạt trả muộn của LabFlow (enable.auto.commit=false) cập nhật PostgreSQL cho từng sự kiện phạt. Hai đề xuất được nêu trong buổi duyệt mã: (1) Gọi commitAsync() trong vòng poll kèm vòng lặp tự thử lại bên trong OffsetCommitCallback khi gặp lỗi commit tạm thời (và bỏ commitSync() lúc tắt app). (2) Khi PostgreSQL sập tạm 20 giây (lỗi tạm thời), lập tức đẩy bản ghi lỗi sang Dead-Letter Topic (DLT) rồi commit bước qua để giữ lag = 0. Nhận định nào đúng về cả hai đề xuất?",
            "options": [
              "(1) Retrying commitAsync() in the callback is safe because the broker rejects any offset lower than the current committed offset; (2) transient DB outages should use seek() + pause()/backoff instead of DLT|||(1) Thử lại commitAsync() trong callback hoàn toàn an toàn vì broker tự từ chối mọi offset nhỏ hơn offset đã commit; (2) CSDL sập tạm phải dùng seek() + pause()/chờ lùi thay vì đẩy sang DLT",
              "(1) Retrying commitAsync(5) after commitAsync(10) rolls offsets backward (use Hybrid: commitAsync without blind retry + commitSync on revoke/finally); (2) forwarding transient DB timeouts to DLT is better because seek() breaks partition order|||(1) Thử lại commitAsync(5) sau commitAsync(10) làm tụt lùi offset (nên dùng Hybrid: commitAsync không retry mù + commitSync khi revoke/finally); (2) đẩy lỗi timeout CSDL tạm thời sang DLT tốt hơn vì seek() làm vỡ thứ tự partition",
              "Both proposals are flawed: (1) retrying commitAsync(5) after commitAsync(10) rolls offsets backward (use Hybrid: commitAsync without blind retry + commitSync in onPartitionsRevoked/finally); (2) transient DB outages need seek() + pause()/backoff, not DLT|||Cả hai đề xuất đều sai: (1) thử lại commitAsync(5) sau commitAsync(10) làm tụt lùi offset (nên dùng Hybrid: commitAsync không retry mù + commitSync trong onPartitionsRevoked/finally); (2) CSDL sập tạm phải dùng seek() + pause()/chờ lùi, không đẩy sang DLT",
              "(1) Replace commitAsync() and Hybrid with commitSync() BEFORE writing PostgreSQL to eliminate both data loss and duplicates without DB idempotency; (2) transient DB outages need seek() + pause()/backoff, not DLT|||(1) Thay cả commitAsync() lẫn Hybrid bằng commitSync() TRƯỚC khi ghi PostgreSQL để loại bỏ cả mất lẫn trùng mà không cần chống trùng ở CSDL; (2) CSDL sập tạm phải dùng seek() + pause()/chờ lùi, không đẩy sang DLT"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) Kafka intentionally never auto-retries commitAsync() because if commitAsync(offset=5) fails transiently, commitAsync(offset=10) succeeds, and a callback then retries commit(5), the broker faithfully writes 5 into __consumer_offsets — rolling the committed offset BACKWARD from 10 to 5! Skipping commitSync() on rebalance/shutdown also risks dropping the final batch's commit. The production baseline is the Hybrid pattern: commitAsync() (no blind retry) in the hot loop + commitSync() in onPartitionsRevoked() and finally before close(), committing AFTER processing alongside DB idempotency. (2) A DLT is ONLY for permanent errors (Poison Pills / invalid payloads). For a transient 20 s PostgreSQL outage, call seek() back to the failed offset, stop processing the rest of that partition, and back off / pause() until the DB recovers — preserving strict partition order without dumping valid records into the DLT. Each wrong option fails on one clear point: A falsely assumes the broker blocks backward offset overwrites, B misuses DLT for transient outages (seek() actually preserves order), and D forgets that committing BEFORE processing is at-most-once (loses records on crash).|||C đúng: (1) Kafka cố tình không tự retry commitAsync() vì nếu commitAsync(offset=5) lỗi tạm thời, commitAsync(offset=10) đi sau thành công, rồi callback tự thử lại commit(5) thì broker sẽ ghi thẳng số 5 vào __consumer_offsets — làm con trỏ TỤT LÙI từ 10 về 5! Bỏ commitSync() lúc rebalance/tắt app cũng dễ rơi commit của lô cuối. Chuẩn thực chiến là mẫu Hybrid: commitAsync() (không retry mù) trong vòng lặp nóng + commitSync() trong onPartitionsRevoked() và finally trước close(), commit SAU khi xử lý kèm chống trùng ở CSDL. (2) DLT CHỈ dành cho lỗi vĩnh viễn (bản ghi độc / dữ liệu sai hẳn). Khi PostgreSQL sập tạm 20 giây, phải gọi seek() lùi về đúng offset lỗi, dừng xử lý phần còn lại của partition đó và chờ lùi / pause() tới khi DB sống lại — giữ trọn thứ tự trong partition mà không biến DLT thành bãi rác. Mỗi đáp án sai chỉ sai một ý rõ ràng: A tưởng broker chặn ghi đè tụt lùi offset, B dùng sai DLT cho lỗi tạm thời (thực ra seek() mới giữ được thứ tự), còn D quên rằng commit TRƯỚC khi xử lý là at-most-once (mất dữ liệu khi sập)."
          },
          {
            "question": "A Java consumer group (4 pods, 8 partitions, classic protocol) processes LabFlow invoices at 800 ms/record with Kafka 4.x defaults (session.timeout.ms=45000, max.poll.interval.ms=300000, max.poll.records=500). Two problems occur: (1) Heartbeats succeed 100%, yet every ~5–7 minutes a pod gets kicked out, throws CommitFailedException, and triggers a Rebalance Storm. (2) A routine rolling deploy (15 s restart per pod) causes 8 Eager rebalances that freeze all 8/8 partitions. What is the right fix for both?|||Một consumer group Java (4 pod, 8 partition, giao thức classic) xử lý hoá đơn LabFlow tốn 800 ms/bản ghi với mặc định Kafka 4.x (session.timeout.ms=45000, max.poll.interval.ms=300000, max.poll.records=500). Hai vấn đề xảy ra: (1) Heartbeat vẫn thành công 100%, nhưng cứ khoảng 5–7 phút một pod lại bị đá khỏi nhóm, nổ CommitFailedException và gây Bão Rebalance. (2) Mỗi đợt rolling deploy bình thường (mỗi pod khởi động lại mất 15 giây) gây 8 lần rebalance Eager làm đóng băng cả 8/8 partition. Cách sửa đúng cho cả hai là gì?",
            "options": [
              "(1) 400 s exceeds session.timeout.ms (45 s), so raise session.timeout.ms to 600000 ms; (2) use CooperativeStickyAssignor + unique group.instance.id per pod (classic: bounded client session.timeout.ms; KIP-848: broker-side group.consumer.session.timeout.ms)|||(1) 400 giây vượt session.timeout.ms (45 giây), nên tăng session.timeout.ms lên 600000 ms; (2) dùng CooperativeStickyAssignor + group.instance.id duy nhất mỗi pod (với classic: đặt session.timeout.ms có trần ở client; với KIP-848: chỉnh group.consumer.session.timeout.ms ở broker)",
              "(1) 500 x 800 ms (400 s) exceeds max.poll.interval.ms (300 s), so lower max.poll.records (e.g. 50) or use pause()/resume(); (2) use CooperativeStickyAssignor + unique group.instance.id per pod (classic: bounded client session.timeout.ms; KIP-848: broker-side group.consumer.session.timeout.ms)|||(1) 500 x 800 ms (400 giây) vượt max.poll.interval.ms (300 giây), nên hạ max.poll.records (vd 50) hoặc dùng pause()/resume(); (2) dùng CooperativeStickyAssignor + group.instance.id duy nhất mỗi pod (với classic: đặt session.timeout.ms có trần ở client; với KIP-848: chỉnh group.consumer.session.timeout.ms ở broker)",
              "(1) Stretch max.poll.interval.ms to 30 minutes (or switch to KIP-848 so max.poll.interval.ms no longer applies); (2) use CooperativeStickyAssignor + unique group.instance.id per pod (classic: bounded client session.timeout.ms; KIP-848: broker-side group.consumer.session.timeout.ms)|||(1) Nới max.poll.interval.ms lên 30 phút (hoặc chuyển sang KIP-848 để bỏ hẳn giới hạn max.poll.interval.ms); (2) dùng CooperativeStickyAssignor + group.instance.id duy nhất mỗi pod (với classic: đặt session.timeout.ms có trần ở client; với KIP-848: chỉnh group.consumer.session.timeout.ms ở broker)",
              "(1) 500 x 800 ms (400 s) exceeds max.poll.interval.ms (300 s), so lower max.poll.records (e.g. 50) or use pause()/resume(); (2) assign all 4 pods the SAME group.instance.id so the coordinator treats them as one static deployment|||(1) 500 x 800 ms (400 giây) vượt max.poll.interval.ms (300 giây), nên hạ max.poll.records (vd 50) hoặc dùng pause()/resume(); (2) đặt CÙNG một group.instance.id cho cả 4 pod để coordinator coi chúng thuộc cùng một đợt deploy tĩnh"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) Java's KafkaConsumer has two separate liveness clocks — session.timeout.ms (45 s) checks the background heartbeat thread, while max.poll.interval.ms (300 s) bounds the gap between poll() calls. Here 500 x 800 ms = 400 s > 300 s (break-even floor(300000/800) = 375 records), so even with healthy heartbeats the consumer exceeds max.poll.interval.ms, leaves/is evicted, and hits CommitFailedException (so A confused the two clocks). Fix it by lowering max.poll.records (e.g. 50 -> 40 s/batch) or using pause()/resume() — NOT by stretching max.poll.interval.ms to 30 minutes (C), which hides a hung/deadlocked poll() or processing loop (while heartbeats remain alive) for up to 30 minutes (note: a fully crashed pod is still caught by session.timeout.ms in 45 s; and KIP-848 still enforces max.poll.interval.ms). (2) For rolling deploys, CooperativeStickyAssignor avoids freezing unaffected partitions, and KIP-345 Static Group Membership requires a UNIQUE group.instance.id per pod (duplicate IDs throw FencedInstanceIdException, so D is wrong) so a 15 s restart triggers 0 rebalances. Crucial protocol distinction: with classic, set a bounded session.timeout.ms on the client; with KIP-848 (group.protocol=consumer), the client no longer uses session.timeout.ms or heartbeat.interval.ms — the broker controls them via group.consumer.session.timeout.ms and group.consumer.heartbeat.interval.ms.|||B đúng: (1) KafkaConsumer Java có hai đồng hồ sống tách biệt — session.timeout.ms (45 giây) kiểm luồng heartbeat nền, còn max.poll.interval.ms (300 giây) giới hạn khoảng cách giữa hai lần gọi poll(). Ở đây 500 x 800 ms = 400 giây > 300 giây (ngưỡng gãy floor(300000/800) = 375 bản ghi), nên dù heartbeat vẫn 100% khoẻ thì consumer vẫn vượt hạn poll(), bị rời/đá khỏi nhóm và nổ CommitFailedException (nên A nhầm giữa hai đồng hồ). Cách sửa đúng là hạ max.poll.records (vd 50 -> 40 giây/lô) hoặc dùng pause()/resume() — KHÔNG nới max.poll.interval.ms lên 30 phút (C), vì làm vậy sẽ che giấu tới 30 phút các pod bị treo/deadlock vòng poll() hoặc luồng xử lý trong khi heartbeat vẫn sống (lưu ý: pod chết hẳn vẫn bị session.timeout.ms 45 giây phát hiện; và KIP-848 vẫn giữ nguyên max.poll.interval.ms). (2) Với rolling deploy, CooperativeStickyAssignor tránh đóng băng các partition không đổi chủ, còn Static Group Membership KIP-345 đòi hỏi mỗi pod một group.instance.id DUY NHẤT (đặt trùng sẽ nổ FencedInstanceIdException, nên D sai) để restart 15 giây gây 0 rebalance. Phân biệt quan trọng giữa hai giao thức: với classic, đặt session.timeout.ms có trần ở client; với KIP-848 (group.protocol=consumer), client không dùng session.timeout.ms và heartbeat.interval.ms nữa mà broker đặt qua group.consumer.session.timeout.ms và group.consumer.heartbeat.interval.ms."
          },
          {
            "question": "A Chapter 3 production audit on Kubernetes uncovers two issues: (1) In Node.js KafkaJS, an eachMessage handler awaits a single 50-second HTTP call (exceeding sessionTimeout=30000 ms) and gets kicked out of the group even though CPU is idle. (2) A consumer pod's processing thread deadlocks while its TCP socket to the broker stays open, yet the Kubernetes liveness probe only checks broker TCP connectivity — reporting Healthy while lag grows forever (the case Cloudflare documented on 24/01/2023). Which remediation fixes BOTH issues accurately?|||Đợt kiểm toán Chương 3 trên Kubernetes phát hiện hai lỗi: (1) Trong Node.js KafkaJS, hàm eachMessage gọi await một yêu cầu HTTP đơn lẻ tốn 50 giây (vượt sessionTimeout=30000 ms) và bị đá khỏi nhóm dù CPU đang rảnh. (2) Luồng xử lý của một pod consumer bị deadlock trong khi kết nối TCP tới broker vẫn mở, nhưng liveness probe Kubernetes chỉ kiểm kết nối TCP tới broker — nên vẫn báo Healthy trong khi lag tăng mãi (đúng bài toán Cloudflare công bố ngày 24/01/2023). Phương án khắc phục nào sửa ĐÚNG CẢ HAI vấn đề?",
            "options": [
              "(1) Simply switch from eachMessage to eachBatch + heartbeat() (which fixes a single 50 s await automatically); (2) replace the TCP-only liveness probe with a windowed committed-offset/lag progress check (Cloudflare 2023)|||(1) Chỉ cần đổi từ eachMessage sang eachBatch + heartbeat() (tự giải quyết được lệnh await 50 giây); (2) thay liveness probe chỉ kiểm TCP bằng kiểm tra tiến độ committed offset/lag theo cửa sổ thời gian (Cloudflare 2023)",
              "(1) KafkaJS runs a background heartbeat thread like Java so a 50 s await I/O cannot drop the session (only CPU loops can); (2) replace the TCP-only liveness probe with a windowed committed-offset/lag progress check (Cloudflare 2023)|||(1) KafkaJS có luồng heartbeat chạy nền như Java nên lệnh await I/O 50 giây không thể làm mất phiên (chỉ vòng lặp CPU mới bị); (2) thay liveness probe chỉ kiểm TCP bằng kiểm tra tiến độ committed offset/lag theo cửa sổ thời gian (Cloudflare 2023)",
              "(1) Cap HTTP timeout below sessionTimeout, raise sessionTimeout > 50 s, run setInterval(() => heartbeat()) while awaiting, or split the work; (2) fail Kubernetes liveness immediately whenever consumer lag > 0|||(1) Đặt timeout HTTP ngắn hơn sessionTimeout, tăng sessionTimeout > 50 giây, chạy setInterval(() => heartbeat()) lúc chờ hoặc chia nhỏ việc; (2) cho liveness Kubernetes báo hỏng ngay lập tức hễ consumer lag > 0",
              "(1) KafkaJS has no background heartbeat timer — cap HTTP timeout below sessionTimeout, raise sessionTimeout > 50 s, run setInterval(() => heartbeat()) while awaiting, or split the work; (2) check committed-offset/lag progress over a window (Cloudflare 2023)|||(1) KafkaJS không có timer heartbeat nền — đặt timeout HTTP ngắn hơn sessionTimeout, tăng sessionTimeout > 50 giây, chạy setInterval(() => heartbeat()) lúc chờ hoặc chia nhỏ việc; (2) kiểm tiến độ committed offset/lag qua cửa sổ thời gian (Cloudflare 2023)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) Unlike Java's dedicated background heartbeat thread, KafkaJS has NO background heartbeat timer — so a 50 s await I/O exceeding sessionTimeout (30 s) gets the consumer kicked even while CPU is idle (so B is wrong). Crucially, simply switching to eachBatch + heartbeat() (A) does NOT fix a single 50 s await: heartbeat is already passed in eachMessage's parameters too, and while suspended inside that single await, nobody calls it! Actual fixes are capping the HTTP timeout below sessionTimeout, raising sessionTimeout above 50 s, running setInterval(() => heartbeat()) while awaiting (works because the Node.js event loop is idle during I/O — remember to clearInterval in finally), or breaking the work into smaller steps. Note that eachBatch is only a convenient place to call heartbeat() between records in a batch, and isStale() only exists in eachBatch (also remember KafkaJS lacks group.instance.id — evaluate @confluentinc/kafka-javascript if you need KIP-345). (2) As Cloudflare documented on 24/01/2023, TCP-only liveness probes miss wedged/deadlocked consumers; track committed-offset/lag progress over a time window instead — never restart immediately on transient lag > 0 spikes (C), which triggers a Rebalance Storm. (From Lab 3.5, also remember in Spring Kafka: deduplicate on per-event eventId — never record.key()/studentId — and wire DeadLetterPublishingRecoverer into DefaultErrorHandler.)|||D đúng: (1) Khác với luồng heartbeat chạy nền riêng của Java, KafkaJS KHÔNG có bộ đếm giờ heartbeat nền — nên một lệnh await I/O 50 giây vượt sessionTimeout (30 giây) vẫn làm consumer bị đá dù CPU rảnh (nên B sai). Đặc biệt lưu ý: chỉ chuyển sang eachBatch + heartbeat() (A) KHÔNG chữa được một lệnh await 50 giây, vì heartbeat vốn cũng có sẵn trong tham số của eachMessage, và trong lúc đang treo ở lệnh await đó không có ai gọi nó cả! Cách chữa thật sự là đặt timeout HTTP ngắn hơn sessionTimeout, tăng sessionTimeout lên trên 50 giây, chạy setInterval(() => heartbeat()) trong lúc chờ (event loop vẫn rảnh khi chờ I/O — nhớ clearInterval trong finally), hoặc chia nhỏ việc. eachBatch chỉ là chỗ tiện để gọi heartbeat() giữa các bản ghi trong lô, và isStale() chỉ có trong eachBatch (đồng thời KafkaJS không hỗ trợ group.instance.id — hãy cân nhắc @confluentinc/kafka-javascript nếu cần KIP-345). (2) Đúng như bài blog Cloudflare ngày 24/01/2023, liveness probe chỉ kiểm TCP tới broker bỏ sót consumer bị deadlock; cần theo dõi tiến độ committed offset/lag qua một cửa sổ thời gian — tuyệt đối không restart ngay chỉ vì lag > 0 tạm thời (C) kẻo gây Bão Rebalance. (Từ Lab 3.5, nhớ thêm bên Spring Kafka: chống trùng bằng eventId riêng cho từng sự kiện — không dùng record.key()/studentId — và gắn DeadLetterPublishingRecoverer cho DefaultErrorHandler.)"
          }
        ]
      },
    },
  ],
};
