/**
 * kafka — Chapter 2 — Producers / Chương 2 — Producer
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kafka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-27T15:26. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 2 — Producers|||Chương 2 — Producer",
  description: "Ghi sự kiện vào Kafka đúng cách.",
  lessons: [
    {
      title: "2.1 — Your first producer (Java and Node.js)|||2.1 — Producer đầu tiên (Java và Node.js)",
      slug: "kafka-2-1-producer-co-ban",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu đường đi nội bộ của Kafka Producer, hợp đồng Serializer ra byte, ba chế độ gửi (fire-and-forget, đồng bộ, bất đồng bộ kèm callback), vòng đời flush/close và cách viết producer chuẩn bằng Java và Node.js.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · Producers</span>
<h2>A Kafka producer is an asynchronous byte-shipping pipeline, not a blocking function call</h2>
<p class="lead">In Chapter 1 you looked inside Kafka brokers — topics, partitions, offsets, replication, and on-disk segments. Now it is time to write your own code that puts events into Kafka. Most beginners picture <code>producer.send()</code> like an HTTP <code>POST</code> that waits for one message at a time, and that mental model causes slow services, swallowed errors, and silently lost records on shutdown. In this lesson you will open the producer's internal pipeline from <strong>Serializer</strong> to <strong>RecordAccumulator</strong> and <strong>Sender thread</strong>, compare the three send modes (<strong>fire-and-forget</strong>, <strong>synchronous</strong>, and <strong>asynchronous with callback</strong>), run three real simulations in both <strong>Node.js</strong> and <strong>Java 21</strong>, and write production-ready producer code in both <strong>Java (<code>kafka-clients</code>)</strong> and <strong>Node.js (<code>KafkaJS</code>)</strong>.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Queues &amp; Background Jobs 0.1 — Producer, queue, consumer: the model</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-1-4-bat-dong-bo">Node.js 1.4 — Asynchronous JS: callbacks, Promises, async/await</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-2-buffer">Node.js 3.2 — Buffer: binary data</a>, and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Java Core 5.2 — Classic I/O, encodings, and serialization hazards</a>: you already know the general producer role in decoupling services, how JavaScript Promises/Buffers work, and why Java native serialization is dangerous. This lesson does not repeat BullMQ jobs, Promise syntax, or <code>ObjectInputStream</code> basics — instead, it goes straight into Apache Kafka's own producer architecture: the internal send pipeline, the <code>Serializer&lt;T&gt;</code> byte contract, fire-and-forget vs. synchronous vs. callback-driven sends, lifecycle management (<code>flush</code>/<code>close</code>), and side-by-side Java and Node.js Kafka clients.</p></div>

<h3>1. Inside a Kafka Producer: what really happens when you call <code>send()</code></h3>
<p>Think of sending parcels at a busy courier hub. You do <em>not</em> hand one envelope to a truck driver and force the truck to drive across town before accepting envelope number two. Instead, the counter runs an assembly line: a packing machine wraps your item into a standard rectangular box (<strong>Serializer</strong>), a sorting clerk reads the destination tag and assigns a loading bay (<strong>Partitioner</strong>), boxes stack into a departure bin per bay (<strong>RecordAccumulator</strong>), and a dedicated driver (<strong>Sender I/O thread</strong>) loads full bins onto the truck, delivers them to the warehouse (<strong>Broker</strong>), and phones back with signed receipts (<strong>RecordMetadata</strong> / <strong>Callback</strong>).</p>
<p>In Apache Kafka's official Java client (<code>KafkaProducer</code>), calling <code>producer.send(record)</code> does <strong>not</strong> immediately put bytes on a TCP socket. Every record travels through six distinct stages:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Build ProducerRecord</span><span class="lz-d">Your application creates a record carrying <code>topic</code> (required), <code>value</code> (payload), and optional <code>key</code>, <code>partition</code>, <code>timestamp</code>, and <code>headers</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Interceptors (optional)</span><span class="lz-d">Optional hooks (<code>ProducerInterceptor</code>) can inspect or enrich records — for instance, attaching tracing headers before serialization.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Serializer (object → byte[])</span><span class="lz-d">Runs <strong>synchronously on the caller thread</strong>. Converts both <code>key</code> and <code>value</code> into raw byte arrays (<code>byte[]</code> / <code>Buffer</code>). Any failure throws <code>SerializationException</code> immediately before touching the buffer.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Partitioner</span><span class="lz-d">Chooses the target partition using the explicit partition (if provided), <code>murmur2(key)</code> (when a key is present), or sticky batching (when key is null — covered in depth in <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">RecordAccumulator (RAM buffer)</span><span class="lz-d">Appends the serialized record into an in-memory per-partition batch queue bounded by <code>buffer.memory</code> (default 32 MiB). Once full (<code>batch.size</code>, default 16 KiB) or after <code>linger.ms</code> (default <code>5 ms</code> starting from Kafka 4.0), the batch is ready to ship. If topic metadata is unavailable or <code>buffer.memory</code> is full, <code>send()</code> blocks up to <code>max.block.ms</code> (default <code>60000 ms</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Sender thread → Broker → Callback</span><span class="lz-d">A single background network thread sends ready batches to each partition's leader broker, waits for acknowledgments (<code>acks=all</code> by default in Kafka 4.x), and invokes your <strong>Callback</strong> (or resolves the <strong>Future</strong>) with <code>RecordMetadata</code> or an <code>Exception</code>.</span></div>
</div>

<p>Holding this six-step map in your head immediately unlocks four practical truths that trip up almost every first-time Kafka developer:</p>
<ul>
  <li><strong><code>send()</code> returning does NOT mean the broker received your event:</strong> It only means your record survived serialization and entered the local RAM buffer. If the process crashes or exits without calling <code>flush()</code> / <code>close()</code>, buffered records vanish.</li>
  <li><strong>Kafka brokers are 100% blind to data types:</strong> Because serialization finishes at Step 3, brokers receive and store opaque bytes in their <code>.log</code> segments (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>). A broker never knows whether those bytes represent UTF-8 JSON, Avro, Protobuf, or a corrupted string.</li>
  <li><strong>Thread boundary matters (with an important nuance):</strong> In Java's <code>KafkaProducer</code>, Steps 1–5 run on your application thread (e.g., Tomcat/HTTP thread or <code>main</code>), while Step 6 — so <code>Callback.onCompletion()</code> <strong>usually</strong> runs on Kafka's single background <code>kafka-producer-network-thread</code>. However, errors caught <em>before</em> the record enters the buffer behave in two distinct ways: <code>SerializationException</code> is thrown <strong>synchronously</strong> out of <code>send()</code> on the caller thread (the callback is never called), whereas pre-buffer <code>ApiException</code>s like <code>RecordTooLargeException</code> (exceeding <code>max.request.size</code>) or <code>TimeoutException</code> (from <code>max.block.ms</code>) are <strong>not</strong> thrown synchronously — instead, <code>send()</code> returns a failed <code>Future</code> and invokes your <code>Callback</code> <strong>directly on the caller thread</strong>, meaning fire-and-forget silently swallows them!</li>
  <li><strong>Async <code>send()</code> can STILL block your caller thread — watch <code>max.block.ms</code>:</strong> Even when you call <code>producer.send(record, callback)</code> without <code>.get()</code>, Java's <code>send()</code> blocks the caller thread for up to <code>max.block.ms</code> (default <code>60000 ms</code> = 60 seconds; verify in the official config table at <code>kafka.apache.org/documentation</code>) if topic metadata has not been fetched yet (for example, all brokers are down or unreachable) or if <code>buffer.memory</code> is completely full. Crucially, time spent blocked inside <code>send()</code> (<code>max.block.ms</code>) is <strong>NOT counted</strong> inside <code>delivery.timeout.ms</code> (default <code>120000 ms</code>), which only starts ticking <em>after</em> <code>send()</code> returns and the record enters the accumulator.</li>
</ul>

<div class="note-ct"><strong>Real-world connection to cuongthai.com &amp; LabFlow:</strong> On cuongthai.com, Cloudflare cuts any HTTP request that takes longer than ~100–125 seconds with a <code>524</code> timeout. In our course project <strong>LabFlow</strong>, when a student books a lab room (<code>POST /api/bookings</code>), the backend writes the booking and produces a <code>BOOKING_CREATED</code> event to <code>labflow.bookings</code>. Understanding both <code>max.block.ms</code> (default 60 s blocking <em>inside</em> <code>send()</code> — even on async routes when brokers are unreachable!) and <code>delivery.timeout.ms</code> (default 120 s <em>after</em> <code>send()</code> returns, separate from <code>max.block.ms</code> — right across Cloudflare's 524 cliff) determines whether your HTTP route stays snappy or hangs under broker hiccups.</div>

<h3>2. Serializers: turning objects into raw bytes — and how misconfiguration breaks consumers</h3>
<p>Kafka is language-agnostic: a Java Spring Boot service can write events into <code>labflow.bookings</code> while a Node.js Express notification worker and a Python analytics job read the exact same partition. That cross-language freedom works only because Kafka enforces a minimal wire contract: <strong>every key is an optional byte array, and every value is an optional byte array.</strong></p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Producer App (Java / Node.js)</span><span class="lz-v">Rich in-memory object: Java <code>LabBookingEvent</code> record or JS object <code>{ bookingId, room, status }</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Serializer (Client-side)</span><span class="lz-v">Encodes key &amp; value into bytes using an agreed format (UTF-8 JSON, Avro, Protobuf, String, Long). Configured via <code>key.serializer</code> &amp; <code>value.serializer</code> in Java, or explicit <code>Buffer</code>/UTF-8 string in Node.js.</span></div>
  <div class="lz-layer"><span class="lz-k">Kafka Broker (Network + Disk)</span><span class="lz-v">Stores raw <code>byte[]</code> inside Record Batches in <code>.log</code> segments without inspecting fields. Only enforces size limits such as <code>max.request.size</code> (producer) and <code>message.max.bytes</code> (broker/topic).</span></div>
  <div class="lz-layer"><span class="lz-k">Deserializer (Consumer-side)</span><span class="lz-v">Reverses the exact same encoding back into an object. If Producer and Consumer disagree on format, the broker stays silent and the consumer reads garbage or throws a deserialization error (<a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Lesson 3.1</a>).</span></div>
</div>

<p>In Java's <code>org.apache.kafka.common.serialization</code> package, Kafka ships built-in serializers including <code>StringSerializer</code>, <code>ByteArraySerializer</code>, <code>IntegerSerializer</code>, <code>LongSerializer</code>, <code>DoubleSerializer</code>, and <code>UUIDSerializer</code>. For structured JSON objects, teams either serialize to a UTF-8 JSON string and use <code>StringSerializer</code> (simple, works everywhere) or implement a custom <code>Serializer&lt;T&gt;</code> (or use Spring Kafka's JSON serializer / Schema Registry serializers for Avro and Protobuf, which you will master in <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>). In Node.js (<code>KafkaJS</code>), there is no separate serializer class configuration — you pass a <code>string</code> (automatically UTF-8 encoded) or a raw <code>Buffer</code> directly inside <code>messages: [{ key, value }]</code>.</p>

<p><strong>What breaks when Serializer configuration goes wrong?</strong> Run Demo 1 (<code>chay/kafka-2-1-producer-co-ban/01-mo-phong-serializer-va-byte.mjs</code> — complete, self-contained runnable source below). This pure Node.js <strong>simulation</strong> sends LabFlow events through a UTF-8 JSON serializer to a byte-only broker and reproduces three classic real-world failures: client-side <code>SerializationException</code>, oversized payload rejection (<code>RecordTooLargeException</code>), and a silent Producer/Consumer encoding mismatch where the producer writes a 4-byte Big-Endian <code>Int32</code> key while the consumer decodes UTF-8:</p>

<pre><code class="language-javascript">// chay/kafka-2-1-producer-co-ban/01-mo-phong-serializer-va-byte.mjs
// Simulates the Serializer/Deserializer layer of a Kafka Producer:
// Brokers store only raw byte arrays (Buffer) and do not understand JS/Java objects.
// Run: node chay/kafka-2-1-producer-co-ban/01-mo-phong-serializer-va-byte.mjs

const MAX_REQUEST_SIZE = 512; // Scaled down for demonstration (real Kafka producer default: 1048576 B = 1 MiB)

class SerializationException extends Error {
  constructor(message) {
    super(message);
    this.name = 'SerializationException';
    this.retriable = false;
  }
}

class RecordTooLargeException extends Error {
  constructor(message) {
    super(message);
    this.name = 'RecordTooLargeException';
    this.retriable = false;
  }
}

// Standard UTF-8 JSON serializer (returns raw Buffer, analogous to byte[] in Java)
const utf8JsonSerializer = {
  serializeKey(key) {
    if (key === null || key === undefined) return null;
    if (typeof key !== 'string') {
      throw new SerializationException(&#96;Key phải là string, nhận kiểu "&#36;{typeof key}"&#96;);
    }
    return Buffer.from(key, 'utf8');
  },
  serializeValue(value) {
    if (value === null || value === undefined) return null;
    try {
      const json = JSON.stringify(value);
      if (typeof json !== 'string') {
        throw new SerializationException('Value không thể chuyển thành JSON hợp lệ');
      }
      return Buffer.from(json, 'utf8');
    } catch (err) {
      throw new SerializationException(&#96;Không tuần tự hoá được JSON: &#36;{err.message}&#96;);
    }
  },
};

// Consumer-side deserializer (matching UTF-8 JSON)
const utf8JsonDeserializer = {
  deserializeKey(buf) {
    return buf ? buf.toString('utf8') : null;
  },
  deserializeValue(buf) {
    return buf ? JSON.parse(buf.toString('utf8')) : null;
  },
};

// Simulated broker: accepts and stores raw Buffer only, completely blind to inner structure
class MiniByteBroker {
  constructor(maxRequestSize) {
    this.maxRequestSize = maxRequestSize;
    this.records = []; // { offset, keyBytes: Buffer, valueBytes: Buffer }
  }

  append(keyBytes, valueBytes) {
    const totalBytes = (keyBytes?.length ?? 0) + (valueBytes?.length ?? 0);
    if (totalBytes &gt; this.maxRequestSize) {
      throw new RecordTooLargeException(
        &#96;Kích thước bản ghi &#36;{totalBytes} B vượt max.request.size=&#36;{this.maxRequestSize} B&#96;
      );
    }
    const offset = this.records.length;
    this.records.push({ offset, keyBytes, valueBytes });
    return { partition: 0, offset, keySize: keyBytes?.length ?? 0, valueSize: valueBytes?.length ?? 0 };
  }
}

function main() {
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log('=== Demo 1: Serializer, mảng byte trên dây mạng &amp; 3 lỗi cấu hình sai ===&#92;n');

  const broker = new MiniByteBroker(MAX_REQUEST_SIZE);
  const stats = { sentOk: 0, serializationErr: 0, tooLargeErr: 0, decodeMismatch: 0 };

  // 1) Send 3 valid LabFlow events via UTF-8 JSON Serializer
  console.log('1) Gửi 3 sự kiện LabFlow hợp lệ (UTF-8 JSON Serializer):');
  const validEvents = [
    { key: 'BK-201', value: { bookingId: 'BK-201', room: 'LAB-A301', student: 'SE180101', action: 'BOOKING_CREATED' } },
    { key: 'BK-202', value: { bookingId: 'BK-202', room: 'LAB-B204', student: 'SE180205', action: 'BOOKING_APPROVED' } },
    { key: 'BK-201', value: { bookingId: 'BK-201', room: 'LAB-A301', student: 'SE180101', action: 'BOOKING_CHECKED_IN' } },
  ];

  for (const ev of validEvents) {
    const keyBytes = utf8JsonSerializer.serializeKey(ev.key);
    const valueBytes = utf8JsonSerializer.serializeValue(ev.value);
    const meta = broker.append(keyBytes, valueBytes);
    stats.sentOk++;
    const hexPreview = valueBytes.subarray(0, 12).toString('hex');
    console.log(
      &#96;   [OK] offset=&#36;{meta.offset} | key="&#36;{ev.key}" (&#36;{meta.keySize} B) | value=&#36;{meta.valueSize} B | 12 byte đầu (hex)=&#36;{hexPreview}&#96;
    );
  }

  // 2) Serializer errors (blocked immediately on the client, never touching network/broker)
  console.log('&#92;n2) Lỗi tại Serializer (Non-retriable — chặn ngay phía client, 0 byte lên broker):');
  const circular = { bookingId: 'BK-203' };
  circular.self = circular; // Circular reference causes JSON.stringify to throw
  const brokenInputs = [
    { label: 'Key sai kiểu (số thay vì string)', key: 203, value: { bookingId: 'BK-203' } },
    { label: 'Value có tham chiếu vòng (circular)', key: 'BK-203', value: circular },
  ];

  for (const item of brokenInputs) {
    try {
      const kb = utf8JsonSerializer.serializeKey(item.key);
      const vb = utf8JsonSerializer.serializeValue(item.value);
      broker.append(kb, vb);
    } catch (err) {
      stats.serializationErr++;
      console.log(&#96;   [CHẶN] &#36;{item.label} -&gt; &#36;{err.name} (retriable=&#36;{err.retriable}): &#36;{err.message}&#96;);
    }
  }

  // 3) Oversized payload error (embedding base64 photo exceeds max.request.size)
  console.log(&#96;&#92;n3) Lỗi nhét ảnh base64 vào sự kiện (vượt max.request.size=&#36;{MAX_REQUEST_SIZE} B mô phỏng):&#96;);
  try {
    const hugeEvent = {
      bookingId: 'BK-204',
      room: 'LAB-C105',
      roomPhotoBase64: 'A'.repeat(600), // Real multi-MB images exceed the 1 MiB default
    };
    const kb = utf8JsonSerializer.serializeKey('BK-204');
    const vb = utf8JsonSerializer.serializeValue(hugeEvent);
    broker.append(kb, vb);
  } catch (err) {
    stats.tooLargeErr++;
    console.log(&#96;   [CHẶN] BK-204 -&gt; &#36;{err.name} (retriable=&#36;{err.retriable}): &#36;{err.message}&#96;);
  }

  // 4) Serializer/Deserializer mismatch (Producer writes binary Int32BE, Consumer decodes UTF-8 String)
  console.log('&#92;n4) Lỗi lệch cặp Serializer/Deserializer (Producer ghi Int32BE=82242, Consumer đọc UTF-8):');
  const intKeyBuf = Buffer.alloc(4);
  intKeyBuf.writeInt32BE(82242, 0); // 0x00 0x01 0x41 0x42 -&gt; UTF-8 "&#92;u0000&#92;u0001AB"
  const valBuf = utf8JsonSerializer.serializeValue({ bookingId: 'BK-205', room: 'LAB-A301', action: 'BOOKING_CREATED' });
  const mismatchMeta = broker.append(intKeyBuf, valBuf);
  const wrongKeyStr = utf8JsonDeserializer.deserializeKey(broker.records[mismatchMeta.offset].keyBytes);
  const decodedVal = utf8JsonDeserializer.deserializeValue(broker.records[mismatchMeta.offset].valueBytes);
  if (wrongKeyStr !== '82242') {
    stats.decodeMismatch++;
  }
  console.log(&#96;   - Broker vẫn nhận bình thường (vì chỉ lưu byte): offset=&#36;{mismatchMeta.offset}, keyBytes(hex)=&#36;{intKeyBuf.toString('hex')}&#96;);
  console.log(&#96;   - Consumer đọc key bằng UTF-8 String ra       : &#36;{JSON.stringify(wrongKeyStr)} (kỳ vọng "82242" -&gt; SAI LỆCH)&#96;);
  console.log(&#96;   - Value JSON vẫn đọc được vì khớp UTF-8 JSON  : bookingId=&#36;{decodedVal.bookingId}, room=&#36;{decodedVal.room}&#96;);

  console.log('&#92;n5) Tổng kết số đếm:');
  console.log(&#96;   - Bản ghi hợp lệ tới broker                  : &#36;{stats.sentOk}&#96;);
  console.log(&#96;   - Bản ghi bị Serializer chặn tại client      : &#36;{stats.serializationErr} (0 byte gửi đi)&#96;);
  console.log(&#96;   - Bản ghi vượt max.request.size bị chặn      : &#36;{stats.tooLargeErr} (non-retriable)&#96;);
  console.log(&#96;   - Bản ghi lệch Serializer/Deserializer       : &#36;{stats.decodeMismatch} (broker KHÔNG báo lỗi, consumer đọc rác)&#96;);
  console.log(&#96;   - Tổng bản ghi đang nằm trên broker          : &#36;{broker.records.length}&#96;);
}

main();</code></pre>
<pre><code class="language-bash">node chay/kafka-2-1-producer-co-ban/01-mo-phong-serializer-va-byte.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Serializer, mảng byte trên dây mạng &amp; 3 lỗi cấu hình sai ===

1) Gửi 3 sự kiện LabFlow hợp lệ (UTF-8 JSON Serializer):
   [OK] offset=0 | key="BK-201" (6 B) | value=88 B | 12 byte đầu (hex)=7b22626f6f6b696e67496422
   [OK] offset=1 | key="BK-202" (6 B) | value=89 B | 12 byte đầu (hex)=7b22626f6f6b696e67496422
   [OK] offset=2 | key="BK-201" (6 B) | value=91 B | 12 byte đầu (hex)=7b22626f6f6b696e67496422

2) Lỗi tại Serializer (Non-retriable — chặn ngay phía client, 0 byte lên broker):
   [CHẶN] Key sai kiểu (số thay vì string) -&gt; SerializationException (retriable=false): Key phải là string, nhận kiểu "number"
   [CHẶN] Value có tham chiếu vòng (circular) -&gt; SerializationException (retriable=false): Không tuần tự hoá được JSON: Converting circular structure to JSON
    --&gt; starting at object with constructor 'Object'
    --- property 'self' closes the circle

3) Lỗi nhét ảnh base64 vào sự kiện (vượt max.request.size=512 B mô phỏng):
   [CHẶN] BK-204 -&gt; RecordTooLargeException (retriable=false): Kích thước bản ghi 667 B vượt max.request.size=512 B

4) Lỗi lệch cặp Serializer/Deserializer (Producer ghi Int32BE=82242, Consumer đọc UTF-8):
   - Broker vẫn nhận bình thường (vì chỉ lưu byte): offset=3, keyBytes(hex)=00014142
   - Consumer đọc key bằng UTF-8 String ra       : "&#92;u0000&#92;u0001AB" (kỳ vọng "82242" -&gt; SAI LỆCH)
   - Value JSON vẫn đọc được vì khớp UTF-8 JSON  : bookingId=BK-205, room=LAB-A301

5) Tổng kết số đếm:
   - Bản ghi hợp lệ tới broker                  : 3
   - Bản ghi bị Serializer chặn tại client      : 2 (0 byte gửi đi)
   - Bản ghi vượt max.request.size bị chặn      : 1 (non-retriable)
   - Bản ghi lệch Serializer/Deserializer       : 1 (broker KHÔNG báo lỗi, consumer đọc rác)
   - Tổng bản ghi đang nằm trên broker          : 4</div>

<p>Read those four outcomes carefully (deterministic counts run on the authoring machine: macOS arm64, Node v26.8.1):</p>
<ul>
  <li><strong>Hex proof of wire bytes:</strong> Notice <code>7b22626f6f6b696e67496422</code> — in ASCII/UTF-8, <code>0x7b</code> is <code>{</code> and <code>0x22</code> is <code>"</code>, spelling <code>{"bookingId"</code>. That is literally all the broker ever sees.</li>
  <li><strong>Client-side failures never touch the network:</strong> Both broken inputs (wrong key type and circular JSON object) raised <code>SerializationException</code> (<code>retriable=false</code>) inside the producer process — <code>0</code> bytes hit the broker.</li>
  <li><strong>Oversized records are non-retriable — and beware how Java reports them:</strong> Trying to stuff a base64 photo (<code>667 B</code> vs. our scaled-down <code>512 B</code> limit; real Kafka producer default <code>max.request.size</code> is <code>1048576</code> bytes = <strong>1 MiB</strong> — see the official config table at <code>kafka.apache.org/documentation</code>) fails with <code>RecordTooLargeException</code>. Retrying a 5 MB payload ten times will fail ten times. Note an important Java client detail: while our simplified simulation throws <code>RecordTooLargeException</code> directly, real Java <code>KafkaProducer.send()</code> does <strong>not</strong> throw <code>RecordTooLargeException</code> synchronously like <code>SerializationException</code> — it catches this <code>ApiException</code>, invokes your <code>Callback</code> immediately on the caller thread, and returns a failed <code>Future</code>, so fire-and-forget silently swallows oversized-record errors!</li>
  <li><strong>Silent Serializer/Deserializer mismatch is the nastiest bug:</strong> When the producer wrote <code>82242</code> as 4 raw Big-Endian bytes (<code>00014142</code>), the broker happily stored it at <code>offset=3</code>. The UTF-8 consumer then decoded it as <code>"&#92;u0000&#92;u0001AB"</code> — silently corrupting downstream joins or cache lookups!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — using Java native serialization (<code>ObjectOutputStream</code>) or embedding large files (images, PDFs) in Kafka records.</strong> First, NEVER implement a Kafka serializer using Java's built-in <code>Serializable</code> / <code>ObjectOutputStream</code>: it ties producers and consumers to identical Java class versions, locks out Node.js/Python/Go services completely, and exposes consumers to remote code execution (deserialization gadget attacks — already explored in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Java Core 5.2</a> and demonstrated in <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5</a>). Second, NEVER stuff binary blobs (images, videos, PDFs) into Kafka events: store the file in object storage (like Cloudflare R2 on cuongthai.com or AWS S3) and send only the <strong>small metadata + URL/object key</strong> through Kafka (the Claim-Check pattern).</p></div>

<h3>3. Three send modes: Fire-and-Forget, Synchronous, and Asynchronous with Callback</h3>
<p>Once your record is serialized, how should your application handle the result of <code>send()</code>? Every Kafka producer falls into one of three patterns. Compare them with mailing 30 official letters from a campus office:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Fire-and-Forget — drop the letter and walk away</div><div class="lz-nsub">Call <code>producer.send(record)</code> and ignore the returned <code>Future</code>/<code>Promise</code> with no callback. Fastest caller return, but if a broker rejects the batch or your process exits before flushing, <strong>records vanish silently with zero error logs</strong>. Almost never acceptable for business events (only tolerable for disposable metrics/telemetry where loss is harmless).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Synchronous Send — mail 1 letter, wait for signed receipt, repeat</div><div class="lz-nsub">Java: <code>RecordMetadata meta = producer.send(record).get();</code> · Node.js: <code>for (const ev of events) { await producer.send({ topic, messages: [ev] }); }</code>. Simple error handling via <code>try/catch</code>, <strong>zero silent loss</strong>, but each record pays a full network round-trip (RTT) and prevents batching — crippling throughput when sending bursts.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Asynchronous Send + Callback (or Batch Promise) — stack the tray, get receipts as trucks return</div><div class="lz-nsub">Java: <code>producer.send(record, (meta, ex) -&gt; { ... })</code> · Node.js: batch an array in <code>producer.send({ topic, messages: batch })</code> or pipeline Promises with explicit error handling. Achieves <strong>high throughput via batching AND full error visibility</strong>. Critical rule: keep callbacks ultra-fast and non-blocking so you never freeze the Sender thread!</div></div></div>
</div>

<p>Do not just take that on faith — measure all three modes (plus the blocking-callback trap) in Demo 2 (<code>chay/kafka-2-1-producer-co-ban/02-mo-phong-ba-che-do-send.mjs</code> — complete runnable source below). The simulation sends <strong>30 LabFlow booking events</strong> across a simulated <code>12 ms</code> network RTT with default <code>BATCH_SIZE = 10</code> (used by Modes 3 and 4) and injects a broker failure on <code>BK-207</code>. Notice one deliberate design detail in <code>runMode1FireAndForget</code>: <strong>Mode 1 intentionally overrides the batch size to <code>batchSize: 12, lingerMs: 20</code></strong> so that 30 events fill 2 full batches (<code>24</code> records → <code>2</code> requests) and leave <code>6</code> records stranded in the buffer waiting for <code>lingerMs</code> when the process exits without flushing (with <code>batchSize: 10</code>, <code>30 / 10 = 3</code> full batches would drain immediately during <code>send()</code> with <code>0</code> records left in the buffer):</p>

<pre><code class="language-javascript">// chay/kafka-2-1-producer-co-ban/02-mo-phong-ba-che-do-send.mjs
// Simulates the 3 send modes of a Kafka Producer:
//   (1) Fire-and-forget (no callback + exit without flush/close)
//   (2) Synchronous send (wait for ACK one record at a time)
//   (3) Asynchronous send with Callback + batching (RecordAccumulator + Sender)
//   (4) Trap: heavy/blocking work inside the Callback
// Run: node chay/kafka-2-1-producer-co-ban/02-mo-phong-ba-che-do-send.mjs

import { performance } from 'node:perf_hooks';

const TOTAL_EVENTS = 30;
const NETWORK_RTT_MS = 12; // Simulated network RTT to broker (ms)
const BATCH_SIZE = 10;     // Max records per batch (simulating batching)
const FAIL_KEY = 'BK-207'; // Simulate 1 record rejected by broker (e.g. transient/quota error)

const sleep = (ms) =&gt; new Promise((resolve) =&gt; setTimeout(resolve, ms));

// Simulates blocking CPU/I/O inside callback
function busyBlockMs(ms) {
  const end = performance.now() + ms;
  while (performance.now() &lt; end) {
    // intentionally block the current thread
  }
}

class MiniBroker {
  constructor() {
    this.nextOffset = 0;
    this.requestsReceived = 0;
    this.storedCount = 0;
  }

  async appendBatch(batch) {
    this.requestsReceived++;
    await sleep(NETWORK_RTT_MS);
    const results = [];
    for (const item of batch) {
      if (item.key === FAIL_KEY) {
        results.push({ ok: false, error: new Error(&#96;BrokerRejected(&#36;{FAIL_KEY}): mô phỏng lỗi ghi partition 0&#96;) });
      } else {
        const offset = this.nextOffset++;
        this.storedCount++;
        results.push({ ok: true, metadata: { topic: 'labflow.bookings', partition: 0, offset } });
      }
    }
    return results;
  }
}

class MiniAsyncProducer {
  constructor(broker, { batchSize = BATCH_SIZE, lingerMs = 5 } = {}) {
    this.broker = broker;
    this.batchSize = batchSize;
    this.lingerMs = lingerMs;
    this.accumulator = []; // RecordAccumulator buffer
    this.inFlight = [];
    this.timer = null;
  }

  send(record, callback) {
    this.accumulator.push({ record, callback });
    if (this.accumulator.length &gt;= this.batchSize) {
      this._drainBatch();
    } else if (!this.timer) {
      this.timer = setTimeout(() =&gt; this._drainBatch(), this.lingerMs);
    }
  }

  _drainBatch() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.accumulator.length === 0) return;
    const slice = this.accumulator.splice(0, this.batchSize);
    const p = this.broker.appendBatch(slice.map((x) =&gt; x.record)).then((results) =&gt; {
      for (let i = 0; i &lt; slice.length; i++) {
        const cb = slice[i].callback;
        if (!cb) continue;
        if (results[i].ok) cb(results[i].metadata, null);
        else cb(null, results[i].error);
      }
    });
    this.inFlight.push(p);
  }

  async flushAndClose() {
    while (this.accumulator.length &gt; 0) {
      this._drainBatch();
    }
    await Promise.all(this.inFlight);
    this.inFlight = [];
  }

  // Simulates abrupt process exit WITHOUT calling flush/close
  crashWithoutClose() {
    if (this.timer) clearTimeout(this.timer);
    const droppedInBuffer = this.accumulator.length;
    this.accumulator = [];
    return droppedInBuffer;
  }
}

function makeEvents(n) {
  return Array.from({ length: n }, (_, i) =&gt; ({
    key: &#96;BK-&#36;{201 + i}&#96;,
    value: JSON.stringify({ bookingId: &#96;BK-&#36;{201 + i}&#96;, room: &#96;LAB-&#36;{(i % 4) + 1}&#96;, action: 'BOOKING_CREATED' }),
  }));
}

async function runMode1FireAndForget(events) {
  const broker = new MiniBroker();
  // Intentionally uses batchSize: 12, lingerMs: 20 (different from Mode 3 BATCH_SIZE=10)
  // -&gt; 30 records dispatch 2 full batches (24 records) and leave 6 waiting in buffer
  const producer = new MiniAsyncProducer(broker, { batchSize: 12, lingerMs: 20 });
  const t0 = performance.now();
  for (const ev of events) {
    producer.send(ev, null); // NO callback, NO await
  }
  const callerDoneMs = performance.now() - t0;
  // Let the 2 in-flight batches finish, but exit before lingerMs flushes the last 6 records
  const droppedInBuffer = producer.crashWithoutClose();
  await Promise.all(producer.inFlight);
  const silentErrors = (events.length - droppedInBuffer) - broker.storedCount;
  console.log('1) Chế độ Fire-and-Forget (cố ý dùng batch=12, linger=20 ms + thoát quên flush/close):');
  console.log(&#96;   - Thời gian hàm gọi trả về    : &#36;{callerDoneMs.toFixed(2)} ms (rất nhanh nhưng đánh lừa)&#96;);
  console.log(&#96;   - Số lượt gửi mạng (requests) : &#36;{broker.requestsReceived}&#96;);
  console.log(&#96;   - Bản ghi tới được broker     : &#36;{broker.storedCount}/&#36;{events.length}&#96;);
  console.log(&#96;   - Mất kẹt trong buffer        : &#36;{droppedInBuffer} (do thoát trước khi flush/close)&#96;);
  console.log(&#96;   - Lỗi broker bị nuốt im lặng  : &#36;{silentErrors} (không ai biết &#36;{FAIL_KEY} đã thất bại)&#92;n&#96;);
}

async function runMode2Sync(events) {
  const broker = new MiniBroker();
  let okCount = 0;
  let errCount = 0;
  const t0 = performance.now();
  for (const ev of events) {
    // Synchronous one-by-one: 1 network request per record, wait before sending next
    const [res] = await broker.appendBatch([ev]);
    if (res.ok) okCount++;
    else errCount++;
  }
  const elapsedMs = performance.now() - t0;
  console.log('2) Chế độ Đồng bộ — Synchronous send().get() / await từng bản ghi:');
  console.log(&#96;   - Tổng thời gian              : &#36;{elapsedMs.toFixed(1)} ms (~&#36;{events.length} x &#36;{NETWORK_RTT_MS} ms RTT)&#96;);
  console.log(&#96;   - Số lượt gửi mạng (requests) : &#36;{broker.requestsReceived} (1 tin/request, không gom lô)&#96;);
  console.log(&#96;   - Thành công / Bắt lỗi rõ     : ok=&#36;{okCount}, lỗi bắt được=&#36;{errCount}, mất im lặng=0&#92;n&#96;);
  return elapsedMs;
}

async function runMode3AsyncCallback(events, syncMs) {
  const broker = new MiniBroker();
  const producer = new MiniAsyncProducer(broker, { batchSize: BATCH_SIZE, lingerMs: 5 });
  let okCount = 0;
  let errCount = 0;
  let sampleMeta = null;
  let caughtErrMsg = '';
  const t0 = performance.now();
  for (const ev of events) {
    producer.send(ev, (meta, err) =&gt; {
      if (err) {
        errCount++;
        caughtErrMsg = err.message;
      } else {
        okCount++;
        if (!sampleMeta) sampleMeta = meta;
      }
    });
  }
  await producer.flushAndClose();
  const elapsedMs = performance.now() - t0;
  console.log('3) Chế độ Bất đồng bộ kèm Callback — Async send(rec, cb) + flush/close:');
  console.log(&#96;   - Tổng thời gian              : &#36;{elapsedMs.toFixed(1)} ms (nhanh hơn đồng bộ &#36;{(syncMs / elapsedMs).toFixed(1)}x)&#96;);
  console.log(&#96;   - Số lượt gửi mạng (requests) : &#36;{broker.requestsReceived} (gom lô &#36;{BATCH_SIZE} tin/request)&#96;);
  console.log(&#96;   - Thành công / Bắt lỗi rõ     : ok=&#36;{okCount}, lỗi bắt được=&#36;{errCount}, mất im lặng=0&#96;);
  console.log(&#96;   - Mẫu RecordMetadata nhận về  : topic=&#36;{sampleMeta.topic}, partition=&#36;{sampleMeta.partition}, offset=&#36;{sampleMeta.offset}&#96;);
  console.log(&#96;   - Lỗi bắt qua Callback        : &#36;{caughtErrMsg}&#92;n&#96;);
  return elapsedMs;
}

async function runMode4BlockingCallback(events, asyncFastMs) {
  const broker = new MiniBroker();
  const producer = new MiniAsyncProducer(broker, { batchSize: BATCH_SIZE, lingerMs: 5 });
  let okCount = 0;
  let errCount = 0;
  const t0 = performance.now();
  for (const ev of events) {
    producer.send(ev, (meta, err) =&gt; {
      busyBlockMs(15); // Trap: run 15 ms blocking work serially on the single thread inside each callback
      if (err) errCount++;
      else okCount++;
    });
  }
  await producer.flushAndClose();
  const elapsedMs = performance.now() - t0;
  console.log('4) BẪY — Làm việc nặng/chặn (15 ms/tin) ngay bên trong Callback:');
  console.log(&#96;   - Tổng thời gian              : &#36;{elapsedMs.toFixed(1)} ms (chậm hơn Async sạch &#36;{(elapsedMs / asyncFastMs).toFixed(1)}x)&#96;);
  console.log(&#96;   - Thành công / Bắt lỗi        : ok=&#36;{okCount}, lỗi=&#36;{errCount} (cả 3 lô đã bay trước; 30 x 15 ms chặn nối tiếp trên 1 luồng)&#92;n&#96;);
}

async function main() {
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log(&#96;=== Demo 2: So sánh 3 chế độ send (&#36;{TOTAL_EVENTS} sự kiện LabFlow, RTT giả lập=&#36;{NETWORK_RTT_MS} ms, batch mặc định=&#36;{BATCH_SIZE}) ===&#92;n&#96;);
  const events = makeEvents(TOTAL_EVENTS);
  await runMode1FireAndForget(events);
  const syncMs = await runMode2Sync(events);
  const asyncFastMs = await runMode3AsyncCallback(events, syncMs);
  await runMode4BlockingCallback(events, asyncFastMs);
  console.log('Ghi chú: thời gian đo một lần chạy trên máy soạn (macOS arm64, Node v26.8.1) — máy bạn sẽ khác; số đếm bản ghi &amp; số request là tất định.');
}

main();</code></pre>
<pre><code class="language-bash">node chay/kafka-2-1-producer-co-ban/02-mo-phong-ba-che-do-send.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: So sánh 3 chế độ send (30 sự kiện LabFlow, RTT giả lập=12 ms, batch mặc định=10) ===

1) Chế độ Fire-and-Forget (cố ý dùng batch=12, linger=20 ms + thoát quên flush/close):
   - Thời gian hàm gọi trả về    : 0.15 ms (rất nhanh nhưng đánh lừa)
   - Số lượt gửi mạng (requests) : 2
   - Bản ghi tới được broker     : 23/30
   - Mất kẹt trong buffer        : 6 (do thoát trước khi flush/close)
   - Lỗi broker bị nuốt im lặng  : 1 (không ai biết BK-207 đã thất bại)

2) Chế độ Đồng bộ — Synchronous send().get() / await từng bản ghi:
   - Tổng thời gian              : 391.4 ms (~30 x 12 ms RTT)
   - Số lượt gửi mạng (requests) : 30 (1 tin/request, không gom lô)
   - Thành công / Bắt lỗi rõ     : ok=29, lỗi bắt được=1, mất im lặng=0

3) Chế độ Bất đồng bộ kèm Callback — Async send(rec, cb) + flush/close:
   - Tổng thời gian              : 12.7 ms (nhanh hơn đồng bộ 30.7x)
   - Số lượt gửi mạng (requests) : 3 (gom lô 10 tin/request)
   - Thành công / Bắt lỗi rõ     : ok=29, lỗi bắt được=1, mất im lặng=0
   - Mẫu RecordMetadata nhận về  : topic=labflow.bookings, partition=0, offset=0
   - Lỗi bắt qua Callback        : BrokerRejected(BK-207): mô phỏng lỗi ghi partition 0

4) BẪY — Làm việc nặng/chặn (15 ms/tin) ngay bên trong Callback:
   - Tổng thời gian              : 462.9 ms (chậm hơn Async sạch 36.4x)
   - Thành công / Bắt lỗi        : ok=29, lỗi=1 (cả 3 lô đã bay trước; 30 x 15 ms chặn nối tiếp trên 1 luồng)

Ghi chú: thời gian đo một lần chạy trên máy soạn (macOS arm64, Node v26.8.1) — máy bạn sẽ khác; số đếm bản ghi &amp; số request là tất định.</div>

<p>Look at the contrast in that single run (measured on the authoring machine: macOS arm64, Node v26.8.1 — elapsed timings vary slightly per machine, while record counts and request counts are 100% deterministic):</p>
<ul>
  <li><strong>Fire-and-Forget looks blazing fast (<code>0.15 ms</code>) and silently loses 7 out of 30 events:</strong> Because Mode 1 intentionally uses <code>batchSize: 12, lingerMs: 20</code>, 2 full batches (<code>24</code> records) shipped in <code>2</code> requests while <code>6</code> events died still sitting in the local buffer when the process exited without <code>flush()/close()</code>, plus <code>1</code> broker rejection (<code>BK-207</code>) vanished with zero trace. Only <code>23/30</code> reached the broker.</li>
  <li><strong>Synchronous send is safe (<code>ok=29, err=1, silent loss=0</code>) but slow (<code>391.4 ms</code>, <code>30</code> network requests):</strong> Because each record waited for the previous ACK, batching never got a chance to happen.</li>
  <li><strong>Async + Callback + <code>flush/close</code> wins on BOTH fronts:</strong> <code>12.7 ms</code> (<strong>30.7x faster</strong> than sync in this run), only <strong>3 network requests</strong> (10 records/batch sent in flight), <strong>0 silent losses</strong>, exact <code>RecordMetadata</code> (<code>topic=labflow.bookings, partition=0, offset=0</code>), and exact error notification for <code>BK-207</code>! (Remember from Section 1: "async" still does not guarantee zero caller blocking — if brokers are unreachable and metadata is missing, or if <code>buffer.memory</code> fills up, Java's <code>send(rec, cb)</code> blocks up to <code>max.block.ms</code> = 60 s before failing with <code>TimeoutException</code>.)</li>
  <li><strong>Blocking inside Callback ruins completion time — and understand what this demo does (and does not) prove:</strong> Putting <code>15 ms</code> of synchronous blocking work inside each callback stretched total time from <code>12.7 ms</code> to <code>462.9 ms</code> (<strong>36.4x slower</strong> than clean async). Look closely at the code: in this 30-event simulation, all 3 batches were <em>already dispatched</em> before any callback ran, so <code>462.9 ms</code> is simply <code>~12 ms RTT + 30 × 15 ms</code> of serial blocking work on one thread — it does not by itself prove the Sender failed to ship batches 2 and 3, and being slower than synchronous Mode 2 (<code>391.4 ms</code>) is purely because we picked <code>15 ms</code> per callback &gt; <code>12 ms</code> RTT. In the <strong>real Java <code>KafkaProducer</code></strong> (architecture under continuous traffic), the damage goes even further: because callbacks usually run on the single <code>Sender</code> thread, blocking inside <code>onCompletion()</code> also stops <code>Sender</code> from draining <em>subsequent</em> batches from <code>RecordAccumulator</code> across all partitions, filling <code>buffer.memory</code> until caller threads block on <code>max.block.ms</code> and time out.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — blocking inside Java's <code>Callback.onCompletion()</code> or awaiting single-record sends in a Node.js loop.</strong> In Java's <code>KafkaProducer</code>, broker-completion callbacks run on the <strong>single background Sender I/O thread</strong>. If you execute a slow database update, HTTP call, or heavy computation inside <code>onCompletion()</code>, that single thread stops draining subsequent batches for <em>every partition</em> of that producer — filling <code>buffer.memory</code> until callers block up to <code>max.block.ms</code> (default <code>60000 ms</code>) and fail with <code>TimeoutException</code> cascades across the whole app. Keep callbacks ultra-light (log, increment a metric, or hand off to an executor pool / fallback queue). Meanwhile, in Node.js with <code>KafkaJS</code>, calling <code>await producer.send({ topic, messages: [oneMsg] })</code> inside a <code>for</code> loop turns your producer into a slow synchronous sender (1 network round-trip per message); pass an array of messages in one <code>producer.send()</code> call or use <code>producer.sendBatch()</code> when sending multiple records.</p></div>

<h3>4. Retriable vs. Non-Retriable errors — what your Callback (and Node.js <code>try/catch</code>) must distinguish</h3>
<p>When a producer fails, Kafka classifies exceptions into retriable and non-retriable buckets (you will tune retries and <code>delivery.timeout.ms</code> deeply in <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Lesson 2.3</a>, and see how <code>acks=all</code> interacts with ISR). The table below details exact exception mechanics for the <strong>Java <code>KafkaProducer</code></strong> client (see the Node.js <code>KafkaJS</code> note right underneath for how Node differs):</p>

<table>
  <thead>
    <tr>
      <th>Error category (Java <code>KafkaProducer</code>)</th>
      <th>Examples in Kafka</th>
      <th>Where &amp; how it fires</th>
      <th>What Kafka / your code should do</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Client-side Synchronous Throw (Non-Retriable)</strong></td>
      <td><code>SerializationException</code> (e.g. broken serializer or invalid type), <code>InterruptException</code></td>
      <td><strong>Thrown synchronously by <code>send()</code> on the caller thread</strong> before entering the buffer (Callback is <strong>not</strong> invoked)</td>
      <td>Kafka will <strong>never</strong> retry (retrying bad bytes fails identically forever). Catch around <code>send()</code>, validate inputs, log with correlation ID, reject HTTP 400 or route to an error store.</td>
    </tr>
    <tr>
      <td><strong>Client-side Pre-buffer <code>ApiException</code> (Non-Retriable)</strong></td>
      <td><code>RecordTooLargeException</code> (exceeding <code>max.request.size</code>), <code>InvalidTopicException</code></td>
      <td><strong>NOT thrown synchronously by <code>send()</code></strong> — caught inside <code>send()</code>, which returns a failed <code>Future</code> and invokes <code>Callback.onCompletion(metadata, ex)</code> <strong>directly on the caller thread</strong> with <code>ex != null</code> and an empty <code>RecordMetadata</code> (<code>-1</code> values; always check <code>exception != null</code>, never <code>metadata == null</code>)</td>
      <td>Because <code>send()</code> does not throw it synchronously, <strong>fire-and-forget silently swallows it!</strong> Always attach a Callback or inspect the <code>Future</code>, validate payload size before sending, and store blobs in R2/S3.</td>
    </tr>
    <tr>
      <td><strong>Client-side Blocking Timeout (<code>max.block.ms</code>)</strong></td>
      <td><code>TimeoutException</code> when topic metadata is unavailable (brokers down) or <code>buffer.memory</code> is full</td>
      <td>Blocks the caller thread up to <code>max.block.ms</code> (default <code>60000 ms</code>, separate from <code>delivery.timeout.ms</code>), then returns a failed <code>Future</code> and invokes <code>Callback</code> <strong>on the caller thread</strong></td>
      <td>Tune <code>max.block.ms</code> to fit your API latency budget, check why brokers are unreachable or Sender is backed up, and decouple critical writes via Outbox.</td>
    </tr>
    <tr>
      <td><strong>Broker / Network Retriable</strong></td>
      <td><code>NotLeaderOrFollowerException</code> (leader re-election), <code>NetworkException</code>, temporary disconnect</td>
      <td><strong>Background Sender thread</strong> (reaches Callback only if retries exhaust <code>delivery.timeout.ms</code>)</td>
      <td>Kafka retries automatically (<code>retries</code> defaults to <code>2147483647</code> bounded by <code>delivery.timeout.ms=120000</code> in Kafka 4.x). If callback still gets an exception, retries gave up — alert, persist to outbox/fallback, or fail the request.</td>
    </tr>
    <tr>
      <td><strong>Broker Non-Retriable</strong></td>
      <td><code>TopicAuthorizationException</code> (ACL denied), <code>InvalidRequiredAcksException</code></td>
      <td><strong>Background Sender thread → Callback / Future</strong> right after broker rejects</td>
      <td>Retrying cannot fix missing ACL permissions or bad config. Alert on-call immediately and fix config/ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Node.js (<code>KafkaJS</code>) differs from the Java retry table above:</strong> <code>KafkaJS</code> does <strong>not</strong> have <code>delivery.timeout.ms</code> or Java's <code>retries=2147483647</code> infinite-style default. Instead, you configure retries via <code>retry: { retries, initialRetryTime, ... }</code> with a <strong>finite default</strong> (check the official KafkaJS documentation for the exact default values of your version), and final errors are caught directly using <code>try/catch</code> around <code>await producer.send(...)</code> (or <code>.catch()</code> on the returned <code>Promise</code>) rather than through a Java Sender-thread callback.</p></div>

<h3>5. Your first Java Producer — live JDK 21 simulation + real <code>KafkaProducer</code> code</h3>
<p>To <em>see</em> the exact thread boundary between the caller thread (<code>main</code>) and the background Sender thread (<code>kafka-producer-network-thread</code>) on your own machine without needing a running broker yet, run Demo 3 (<code>chay/kafka-2-1-producer-co-ban/03-mo-phong-java-producer.java</code> — complete runnable source below) using JDK 21 (single-file source execution, zero external JARs):</p>

<pre><code class="language-java">// chay/kafka-2-1-producer-co-ban/03-mo-phong-java-producer.java
// Pure Java 21 simulation (zero external JARs) mirroring the official KafkaProducer API model:
// Serializer&lt;T&gt;, ProducerRecord&lt;K,V&gt;, RecordMetadata, Callback, background Sender thread, and try-with-resources.
// Run with JDK 21+: java chay/kafka-2-1-producer-co-ban/03-mo-phong-java-producer.java

import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

public class MoPhongJavaProducer {

    // 1) Serializer&lt;T&gt; contract mirroring org.apache.kafka.common.serialization.Serializer
    interface MiniSerializer&lt;T&gt; {
        byte[] serialize(String topic, T data);
    }

    static class SerializationException extends RuntimeException {
        SerializationException(String msg) { super(msg); }
    }

    record LabBookingEvent(String bookingId, String room, String status) {}

    static class StringSerializer implements MiniSerializer&lt;String&gt; {
        @Override
        public byte[] serialize(String topic, String data) {
            return data == null ? null : data.getBytes(StandardCharsets.UTF_8);
        }
    }

    static class LabBookingJsonSerializer implements MiniSerializer&lt;LabBookingEvent&gt; {
        @Override
        public byte[] serialize(String topic, LabBookingEvent data) {
            if (data == null || data.bookingId() == null || data.bookingId().isBlank()) {
                throw new SerializationException("bookingId khong duoc rong khi tuan tu hoa");
            }
            String json = "{&#92;"bookingId&#92;":&#92;"" + data.bookingId()
                    + "&#92;",&#92;"room&#92;":&#92;"" + data.room()
                    + "&#92;",&#92;"status&#92;":&#92;"" + data.status() + "&#92;"}";
            return json.getBytes(StandardCharsets.UTF_8);
        }
    }

    // 2) ProducerRecord&lt;K,V&gt;, RecordMetadata, and Callback
    record MiniProducerRecord&lt;K, V&gt;(String topic, K key, V value) {}

    record MiniRecordMetadata(String topic, int partition, long offset, int keyBytes, int valueBytes) {}

    @FunctionalInterface
    interface MiniCallback {
        void onCompletion(MiniRecordMetadata metadata, Exception exception);
    }

    // 3) MiniKafkaProducer with a dedicated background Sender thread (implements AutoCloseable)
    static class MiniKafkaProducer&lt;K, V&gt; implements AutoCloseable {
        private final MiniSerializer&lt;K&gt; keySerializer;
        private final MiniSerializer&lt;V&gt; valueSerializer;
        private final ExecutorService senderThread;
        private final AtomicLong nextOffset = new AtomicLong(0);
        private final AtomicInteger ackedCount = new AtomicInteger(0);

        MiniKafkaProducer(MiniSerializer&lt;K&gt; keySer, MiniSerializer&lt;V&gt; valSer) {
            this.keySerializer = keySer;
            this.valueSerializer = valSer;
            this.senderThread = Executors.newSingleThreadExecutor(r -&gt; {
                Thread t = new Thread(r, "kafka-producer-network-thread");
                return t;
            });
        }

        public Future&lt;MiniRecordMetadata&gt; send(MiniProducerRecord&lt;K, V&gt; record) {
            return send(record, null);
        }

        public Future&lt;MiniRecordMetadata&gt; send(MiniProducerRecord&lt;K, V&gt; record, MiniCallback callback) {
            // Step 1: Run Serializer synchronously on the caller thread (main) before buffering
            byte[] kb = keySerializer.serialize(record.topic(), record.key());
            byte[] vb = valueSerializer.serialize(record.topic(), record.value());

            // Step 2: Hand raw bytes to background Sender thread (simulating RecordAccumulator -&gt; Sender)
            return senderThread.submit(() -&gt; {
                Thread.sleep(10); // Simulate 10 ms network latency
                if ("BK-ERR".equals(record.key())) {
                    Exception ex = new RuntimeException("BrokerNotAvailable: mo phong loi tu broker");
                    // Real Java client passes an empty RecordMetadata with -1 values (not null)
                    MiniRecordMetadata emptyMeta = new MiniRecordMetadata(record.topic(), -1, -1, -1, -1);
                    if (callback != null) callback.onCompletion(emptyMeta, ex);
                    throw ex;
                }
                long offset = nextOffset.getAndIncrement();
                ackedCount.incrementAndGet();
                MiniRecordMetadata meta = new MiniRecordMetadata(
                        record.topic(), 0, offset,
                        kb == null ? 0 : kb.length,
                        vb == null ? 0 : vb.length
                );
                if (callback != null) callback.onCompletion(meta, null);
                return meta;
            });
        }

        public int getAckedCount() {
            return ackedCount.get();
        }

        @Override
        public void close() {
            // close() drains all pending records before stopping the Sender thread
            senderThread.shutdown();
            try {
                senderThread.awaitTermination(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("[MÔ PHỎNG — không phải Kafka thật]");
        System.out.println("=== Demo 3: Mô phỏng Java KafkaProducer (Serializer, Future.get, Callback &amp; luồng Sender) ===&#92;n");
        System.out.println("Luồng ứng dụng gọi send(): " + Thread.currentThread().getName() + "&#92;n");

        AtomicInteger cbOk = new AtomicInteger(0);
        AtomicInteger cbErr = new AtomicInteger(0);

        // Use try-with-resources so close() flushes all pending records on exit
        try (var producer = new MiniKafkaProducer&lt;&gt;(new StringSerializer(), new LabBookingJsonSerializer())) {
            // A) Synchronous send via Future.get()
            System.out.println("1) Gửi đồng bộ — producer.send(record).get():");
            var syncRec = new MiniProducerRecord&lt;&gt;("labflow.bookings", "BK-301",
                    new LabBookingEvent("BK-301", "LAB-A301", "BOOKING_CREATED"));
            MiniRecordMetadata syncMeta = producer.send(syncRec).get();
            System.out.printf("   [SYNC OK] topic=%s | partition=%d | offset=%d | keyBytes=%d B | valueBytes=%d B%n%n",
                    syncMeta.topic(), syncMeta.partition(), syncMeta.offset(), syncMeta.keyBytes(), syncMeta.valueBytes());

            // B) Asynchronous send with Callback — observe which thread executes the Callback!
            System.out.println("2) Gửi bất đồng bộ kèm Callback — producer.send(record, callback):");
            List&lt;MiniProducerRecord&lt;String, LabBookingEvent&gt;&gt; asyncBatch = List.of(
                    new MiniProducerRecord&lt;&gt;("labflow.bookings", "BK-302", new LabBookingEvent("BK-302", "LAB-B204", "BOOKING_APPROVED")),
                    new MiniProducerRecord&lt;&gt;("labflow.bookings", "BK-ERR", new LabBookingEvent("BK-ERR", "LAB-C105", "BOOKING_CREATED")),
                    new MiniProducerRecord&lt;&gt;("labflow.bookings", "BK-303", new LabBookingEvent("BK-303", "LAB-A301", "BOOKING_CHECKED_IN"))
            );

            for (var rec : asyncBatch) {
                producer.send(rec, (meta, ex) -&gt; {
                    String threadName = Thread.currentThread().getName();
                    if (ex != null) { // Always check ex != null, never meta == null (real client passes -1 metadata)
                        cbErr.incrementAndGet();
                        System.out.printf("   [CALLBACK ERR] thread=%s | key=%s | meta.offset=%d | lỗi=%s%n",
                                threadName, rec.key(), meta.offset(), ex.getMessage());
                    } else {
                        cbOk.incrementAndGet();
                        System.out.printf("   [CALLBACK OK ] thread=%s | key=%s -&gt; offset=%d (%d B)%n",
                                threadName, rec.key(), meta.offset(), meta.valueBytes());
                    }
                });
            }
            System.out.println("   (Luồng " + Thread.currentThread().getName() + " đã nộp xong 3 bản ghi mà KHÔNG chờ broker!)");

            // C) SerializationException happens synchronously on the main thread
            System.out.println("&#92;n3) Lỗi Serializer xảy ra đồng bộ ngay trên luồng gọi (trước khi vào bộ đệm):");
            try {
                var badRec = new MiniProducerRecord&lt;&gt;("labflow.bookings", "BK-304",
                        new LabBookingEvent("", "LAB-A301", "BOOKING_CREATED"));
                producer.send(badRec, (m, ex) -&gt; {});
            } catch (SerializationException ex) {
                System.out.println("   [CAUGHT ON " + Thread.currentThread().getName() + "] " + ex.getClass().getSimpleName() + ": " + ex.getMessage());
            }
        } // &lt;--- Invokes producer.close() here, waiting for all 3 async records to complete

        System.out.println("&#92;n4) Tổng kết sau khi try-with-resources gọi close() (đã flush sạch):");
        System.out.printf("   - Callback thành công=%d | Callback bắt lỗi=%d | Tổng bản ghi đã ACK=%d (1 sync + %d async)%n",
                cbOk.get(), cbErr.get(), 1 + cbOk.get(), cbOk.get());
    }
}</code></pre>
<pre><code class="language-bash">java chay/kafka-2-1-producer-co-ban/03-mo-phong-java-producer.java</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: Mô phỏng Java KafkaProducer (Serializer, Future.get, Callback &amp; luồng Sender) ===

Luồng ứng dụng gọi send(): main

1) Gửi đồng bộ — producer.send(record).get():
   [SYNC OK] topic=labflow.bookings | partition=0 | offset=0 | keyBytes=6 B | valueBytes=67 B

2) Gửi bất đồng bộ kèm Callback — producer.send(record, callback):
   (Luồng main đã nộp xong 3 bản ghi mà KHÔNG chờ broker!)

3) Lỗi Serializer xảy ra đồng bộ ngay trên luồng gọi (trước khi vào bộ đệm):
   [CAUGHT ON main] SerializationException: bookingId khong duoc rong khi tuan tu hoa
   [CALLBACK OK ] thread=kafka-producer-network-thread | key=BK-302 -&gt; offset=1 (68 B)
   [CALLBACK ERR] thread=kafka-producer-network-thread | key=BK-ERR | meta.offset=-1 | lỗi=BrokerNotAvailable: mo phong loi tu broker
   [CALLBACK OK ] thread=kafka-producer-network-thread | key=BK-303 -&gt; offset=2 (70 B)

4) Tổng kết sau khi try-with-resources gọi close() (đã flush sạch):
   - Callback thành công=2 | Callback bắt lỗi=1 | Tổng bản ghi đã ACK=3 (1 sync + 2 async)</div>

<p>Look at Section 3 of that output — that interleaving is pure gold: <code>main</code> submitted all 3 async records and moved straight on to catch <code>SerializationException</code> on <strong><code>main</code></strong>, then exited the <code>try-with-resources</code> block and entered <code>close()</code> right away. Meanwhile, the three callbacks executed on <strong><code>kafka-producer-network-thread</code></strong> (after their simulated <code>10 ms</code> network delay each) <strong>while <code>close()</code> was waiting</strong> for every pending record to finish cleanly!</p>

<p>Now here is the <strong>real Apache Kafka 4.x Java client code</strong> (<code>org.apache.kafka:kafka-clients</code>) that you run against the Docker Compose Kafka 4.4.0 broker you built in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> <em>(not executed inside this article — requires your local Kafka broker and Maven/Gradle dependency <code>org.apache.kafka:kafka-clients</code>; equivalent internal behavior was executed in Demo 3 above)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// Real Apache Kafka Java client (org.apache.kafka:kafka-clients)</span>
<span class="tok-comment">// Not executed in this lesson — run against your local Kafka 4.4.0 broker from Lesson 0.2</span>
import org.apache.kafka.clients.producer.*;
import org.apache.kafka.common.serialization.StringSerializer;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Properties;

public class LabFlowJavaProducer {
    public static void main(String[] args) throws Exception {
        Properties props = new Properties();
        props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
        props.put(ProducerConfig.CLIENT_ID_CONFIG, "labflow-booking-service");
        props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
        props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
        <span class="tok-comment">// Note: In Kafka 4.x, acks=all and enable.idempotence=true are ALREADY defaults (since 3.0 / KIP-679),</span>
        <span class="tok-comment">// and linger.ms defaults to 5 ms (since 4.0 / KIP-1030).</span>

        <span class="tok-comment">// In a real service, keep ONE long-lived thread-safe KafkaProducer instance per app (singleton bean),</span>
        <span class="tok-comment">// and close(Duration.ofSeconds(10)) on application shutdown.</span>
        try (KafkaProducer&lt;String, String&gt; producer = new KafkaProducer&lt;&gt;(props)) {

            <span class="tok-comment">// A) Synchronous send (blocks until broker ACKs — useful only when caller MUST wait for offset)</span>
            String payload1 = "{&#92;"bookingId&#92;":&#92;"BK-301&#92;",&#92;"room&#92;":&#92;"LAB-A301&#92;",&#92;"action&#92;":&#92;"BOOKING_CREATED&#92;"}";
            ProducerRecord&lt;String, String&gt; syncRec =
                    new ProducerRecord&lt;&gt;("labflow.bookings", "BK-301", payload1);
            syncRec.headers().add("event-version", "1".getBytes(StandardCharsets.UTF_8));

            RecordMetadata meta = producer.send(syncRec).get();
            System.out.printf("Sync ACK -&gt; topic=%s partition=%d offset=%d%n",
                    meta.topic(), meta.partition(), meta.offset());

            <span class="tok-comment">// B) Asynchronous send with Callback (recommended default for high throughput + error visibility)</span>
            String payload2 = "{&#92;"bookingId&#92;":&#92;"BK-302&#92;",&#92;"room&#92;":&#92;"LAB-B204&#92;",&#92;"action&#92;":&#92;"BOOKING_APPROVED&#92;"}";
            ProducerRecord&lt;String, String&gt; asyncRec =
                    new ProducerRecord&lt;&gt;("labflow.bookings", "BK-302", payload2);

            producer.send(asyncRec, (recordMetadata, exception) -&gt; {
                if (exception != null) {
                    <span class="tok-comment">// Keep callback non-blocking! Log + increment failure metric / dispatch to fallback</span>
                    System.err.printf("Publish failed for key=%s: %s%n", asyncRec.key(), exception.getMessage());
                } else {
                    System.out.printf("Async ACK -&gt; partition=%d offset=%d timestamp=%d%n",
                            recordMetadata.partition(), recordMetadata.offset(), recordMetadata.timestamp());
                }
            });

            <span class="tok-comment">// flush() blocks until all buffered records complete; try-with-resources also calls close()</span>
            producer.flush();
        }
    }
}</code></pre>

<p>When you run this against your local Kafka 4.4.0 broker, <code>RecordMetadata</code> reports the exact <code>topic</code>, <code>partition</code>, assigned <code>offset</code>, and <code>timestamp</code>, and you can verify the records immediately using <code>kafka-console-consumer.sh</code> or Kafka UI from Lesson 0.2. (In Spring Boot applications, you will wrap this cleanly with <code>KafkaTemplate</code> and <code>CompletableFuture</code> in <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>; if you want a refresher on Java <code>CompletableFuture</code> pipelines, see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">Java Core 9.3</a>.)</p>

<h3>6. Your first Node.js Producer — real <code>KafkaJS</code> code and how it differs from Java</h3>
<p>Because your main stack is Node.js (Express + TypeScript), pay close attention to a subtle architectural difference between Java's <code>KafkaProducer</code> and Node.js's <code>KafkaJS</code> (<code>kafka.js.org</code>):</p>
<ul>
  <li><strong>Java <code>KafkaProducer</code></strong> has a dedicated background C/JVM <strong>Sender thread + RecordAccumulator</strong>. Even if you call <code>send(singleRecord, callback)</code> 100 times in a tight loop, Java batches them automatically across partitions behind the scenes.</li>
  <li><strong>Node.js <code>KafkaJS</code></strong> is pure JavaScript running on Node's single-threaded event loop — it does <strong>not</strong> run a background accumulator thread that auto-batches separate <code>send()</code> calls over <code>linger.ms</code>. Calling <code>await producer.send({ topic, messages: [one] })</code> 30 times in a <code>for</code> loop executes <strong>30 sequential network round-trips</strong>! To batch efficiently in KafkaJS, pass an <strong>array of messages</strong> into one <code>producer.send({ topic, messages: [...] })</code> call (or <code>producer.sendBatch(...)</code> for multiple topics).</li>
  <li><strong>Alternative for heavy Node.js workloads:</strong> Before choosing a Node.js Kafka client in a new production project, check KafkaJS's recent maintenance activity on GitHub/npm; Confluent also maintains <code>@confluentinc/kafka-javascript</code> (wrapping the native C/C++ <code>librdkafka</code> library with a KafkaJS-compatible API — see its official GitHub repository), which provides a true native background accumulator and Sender thread similar to Java.</li>
</ul>

<p>Here is the <strong>real Node.js <code>KafkaJS</code> producer</strong> you can run on your machine against the local Docker Compose Kafka 4.4.0 broker from Lesson 0.2 <em>(not executed in this article — requires <code>npm install kafkajs</code> and a running Kafka broker; equivalent serialization, batching, and error behavior was executed in Demos 1 &amp; 2 above)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Real Node.js KafkaJS producer (run on your machine against localhost:9092 from Lesson 0.2)</span>
<span class="tok-comment">// Not executed in this lesson — requires local broker + npm package "kafkajs"</span>
import { Kafka, Partitioners } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-booking-api',
  brokers: ['localhost:9092'],
});

<span class="tok-comment">// Reuse ONE connected producer across the entire Express/Node app (never create per HTTP request)</span>
const producer = kafka.producer({
  createPartitioner: Partitioners.DefaultPartitioner, <span class="tok-comment">// KafkaJS 2.x default (murmur2 compatible with Java)</span>
  <span class="tok-comment">// WARNING: KafkaJS documents idempotent: true as EXPERIMENTAL with constraints on acks (-1), retries,</span>
  <span class="tok-comment">// and maxInFlightRequests — read the official KafkaJS docs before enabling (unlike Java's GA default).</span>
  <span class="tok-comment">// idempotent: true,</span>
});

<span class="tok-comment">// Track in-flight send() Promises because KafkaJS disconnect() is NOT flush()</span>
const inFlightSends = new Set();
let isShuttingDown = false;

function sendTracked(payload) {
  if (isShuttingDown) {
    return Promise.reject(new Error('Producer is shutting down — rejecting new requests'));
  }
  const p = producer.send(payload);
  inFlightSends.add(p);
  <span class="tok-comment">// finally() returns a new derived Promise that also rejects when p rejects; attach an empty .catch()</span>
  <span class="tok-comment">// so Node.js does not crash with an unhandledRejection, while returning p so the caller still receives the error.</span>
  p.finally(() =&gt; inFlightSends.delete(p)).catch(() =&gt; {});
  return p;
}

async function main() {
  await producer.connect();

  <span class="tok-comment">// A) Single-record send (awaits broker ACK — returns RecordMetadata array)</span>
  const singleMeta = await sendTracked({
    topic: 'labflow.bookings',
    acks: -1, <span class="tok-comment">// -1 equals acks=all in KafkaJS</span>
    messages: [
      {
        key: 'BK-401', <span class="tok-comment">// String is automatically encoded to UTF-8 Buffer</span>
        value: JSON.stringify({ bookingId: 'BK-401', room: 'LAB-A301', action: 'BOOKING_CREATED' }),
        headers: { 'event-version': '1', 'source-service': 'booking-api' },
      },
    ],
  });
  console.log('Single ACK metadata:', singleMeta);

  <span class="tok-comment">// B) Batched send (recommended for bursts: 1 network request instead of N sequential awaits)</span>
  const batchMeta = await sendTracked({
    topic: 'labflow.bookings',
    acks: -1,
    messages: [
      { key: 'BK-402', value: JSON.stringify({ bookingId: 'BK-402', room: 'LAB-B204', action: 'BOOKING_CREATED' }) },
      { key: 'BK-403', value: JSON.stringify({ bookingId: 'BK-403', room: 'LAB-C105', action: 'BOOKING_CREATED' }) },
    ],
  });
  console.log('Batch ACK metadata:', batchMeta);
}

<span class="tok-comment">// Controlled shutdown: KafkaJS disconnect() is NOT flush() and does NOT wait for in-flight send() calls.</span>
<span class="tok-comment">// Stop accepting new requests, await every pending send() Promise, and ONLY THEN call disconnect().</span>
async function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(&#96;Received &#36;{signal}: stopping new requests, draining &#36;{inFlightSends.size} in-flight send(s)...&#96;);
  await Promise.allSettled([...inFlightSends]);
  await producer.disconnect();
  process.exit(0);
}
process.on('SIGINT', () =&gt; shutdown('SIGINT'));
process.on('SIGTERM', () =&gt; shutdown('SIGTERM'));

main()
  .catch((err) =&gt; {
    console.error('Producer failed:', err);
    process.exitCode = 1;
  })
  .finally(async () =&gt; {
    isShuttingDown = true;
    await Promise.allSettled([...inFlightSends]);
    await producer.disconnect();
  });</code></pre>

<div class="callout warn"><p><strong>Two crucial KafkaJS caveats before production:</strong> (1) Unlike Java's <code>KafkaProducer</code> where <code>enable.idempotence=true</code> is GA and enabled by default since Kafka 3.0, the official KafkaJS documentation marks <code>idempotent: true</code> as <strong>EXPERIMENTAL</strong> and enforces constraints on <code>acks</code> (<code>-1</code>), retries, and max in-flight requests — always read the KafkaJS documentation carefully before enabling it (or evaluate <code>@confluentinc/kafka-javascript</code> if you need mature native idempotence). (2) <code>producer.disconnect()</code> is <strong>not</strong> a <code>flush()</code>: it does not guarantee waiting for pending <code>send()</code> calls to finish, so on controlled shutdown you must stop accepting new HTTP requests, <code>await Promise.allSettled(...)</code> on all in-flight <code>send()</code> Promises, and only then call <code>disconnect()</code>.</p></div>

<p>When you run this against your local broker, <code>producer.send()</code> resolves to an array of metadata objects showing <code>topicName</code>, <code>partition</code>, <code>errorCode</code>, and <code>baseOffset</code> (you will build full TypeScript Express + graceful shutdown integration in <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>). Compare Java and Node.js clients side by side:</p>

<table>
  <thead>
    <tr>
      <th>Aspect</th>
      <th>Java <code>kafka-clients</code> (<code>KafkaProducer</code>)</th>
      <th>Node.js <code>KafkaJS</code></th>
      <th>Node.js <code>@confluentinc/kafka-javascript</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Threading &amp; batching</td>
      <td>Dedicated background <code>Sender</code> thread + <code>RecordAccumulator</code> (auto-batches via <code>batch.size</code> / <code>linger.ms</code>)</td>
      <td>Pure JS on Node Event Loop; batch by passing an array to <code>messages: [...]</code> or <code>sendBatch()</code></td>
      <td>Wraps native C++ <code>librdkafka</code> with native background accumulator/sender thread + KafkaJS-compatible API</td>
    </tr>
    <tr>
      <td>Serialization</td>
      <td>Pluggable <code>Serializer&lt;T&gt;</code> classes (<code>key.serializer</code>, <code>value.serializer</code>)</td>
      <td>Direct <code>string</code> (UTF-8) or <code>Buffer</code> (<code>JSON.stringify</code> / schema library before <code>send()</code>)</td>
      <td>Direct <code>string</code> or <code>Buffer</code> (plus Avro/Protobuf serializer packages)</td>
    </tr>
    <tr>
      <td>Async result API</td>
      <td><code>Future&lt;RecordMetadata&gt;</code> + <code>Callback(meta, ex)</code> on Sender thread</td>
      <td><code>Promise&lt;RecordMetadata[]&gt;</code> via <code>async/await</code> or <code>.then/.catch</code></td>
      <td>Callback / Promise API (supports KafkaJS-style Promises)</td>
    </tr>
    <tr>
      <td>Instance lifecycle</td>
      <td>One thread-safe singleton per app; call <code>flush()</code> + <code>close(Duration)</code> on shutdown</td>
      <td>One connected instance per app; on <code>SIGINT</code>/<code>SIGTERM</code>, stop accepting requests, <code>await</code> all pending <code>send()</code> Promises (e.g., <code>Promise.allSettled</code>), then call <code>disconnect()</code> (<code>disconnect()</code> is not <code>flush()</code>)</td>
      <td>One shared instance per app; call <code>flush()</code> + <code>disconnect()</code> on shutdown</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — creating a brand-new <code>KafkaProducer</code> (or calling <code>producer.connect()</code> + <code>disconnect()</code>) inside every HTTP route handler.</strong> Every new producer opens fresh TCP connections, fetches cluster metadata for all topics/partitions, allocates internal buffers (Java <code>buffer.memory</code> defaults to 32 MiB!), and spawns a background Sender thread. Under just 50 requests/second, creating a producer per request causes massive latency spikes, port/file-descriptor exhaustion, and memory leaks (OOM). Always initialize <strong>one shared producer at application startup</strong>, reuse it safely across requests, and close/disconnect it only during graceful shutdown.</p></div>

<h3>7. "What if…", real-world production lessons, and the attacker's angle</h3>
<p>Test your mental model against four everyday <strong>"what if…"</strong> scenarios:</p>
<ul>
  <li><strong>What if Kubernetes sends <code>SIGTERM</code> during a rolling deploy — versus your app dying abruptly from <code>SIGKILL</code>, OOM-kill, power loss, or an unhandled crash?</strong> Distinguish these two cases sharply! Shutdown hooks <strong>only</strong> help during a <em>controlled shutdown</em> while still within the orchestrator's grace period (e.g., Kubernetes <code>terminationGracePeriodSeconds</code>): Java can call <code>producer.close(Duration.ofSeconds(10))</code> to flush buffered batches, while Node.js <code>KafkaJS</code> must stop accepting new requests, <code>await</code> every in-flight <code>send()</code> Promise (e.g., <code>Promise.allSettled</code>), and <em>then</em> call <code>producer.disconnect()</code> (remember: <code>disconnect()</code> is not <code>flush()</code>). By contrast, shutdown hooks <strong>cannot</strong> save buffered records on <code>SIGKILL</code> (<code>kill -9</code>), OOM-kill, power loss, or machine failure — and an uncaught exception does <strong>not</strong> automatically run a <code>SIGTERM</code> hook. Sudden crashes still lose anything sitting only in RAM buffers (just like Demo 2 Mode 1); if you cannot afford to lose events on a sudden crash, you need the <strong>Transactional Outbox</strong> pattern (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>).</li>
  <li><strong>What if a Kafka broker stalls while your API calls <code>send().get()</code> synchronously?</strong> In Kafka 4.x, <code>delivery.timeout.ms</code> defaults to <code>120000 ms</code> (2 minutes) — and remember that waiting inside <code>send()</code> for metadata or buffer space (<code>max.block.ms</code>, default <code>60000 ms</code>) is <strong>not included</strong> inside <code>delivery.timeout.ms</code>. So a synchronous <code>send().get()</code> can hang for even longer than 120 seconds (up to <code>max.block.ms + delivery.timeout.ms</code>), blowing straight past Cloudflare's ~100–125 second <code>524</code> cutoff (as experienced on cuongthai.com)! In user-facing APIs, set tight timeouts or decouple via the Transactional Outbox pattern so database commits never hang on broker outages.</li>
  <li><strong>What if all Kafka brokers are down (or unreachable) and your HTTP route uses <em>asynchronous</em> <code>producer.send(record, callback)</code>?</strong> Many developers assume an async route returns in under 1 ms even when Kafka is completely dead. Wrong! If the producer has not fetched topic metadata yet — or if <code>buffer.memory</code> fills up while brokers are down — Java's <code>send(record, callback)</code> still blocks the calling HTTP thread for up to <code>max.block.ms</code> (default <strong>60 seconds</strong>) before failing with <code>TimeoutException</code>, quickly starving your HTTP thread pool. Set a bounded <code>max.block.ms</code> for interactive APIs or move publishing off the request path with Transactional Outbox.</li>
  <li><strong>What if a teammate changes a JSON field name (<code>room</code> → <code>roomCode</code>) in the producer without telling consumers?</strong> Because Kafka brokers store raw bytes and never validate JSON fields, the producer succeeds 100% — and downstream consumers silently receive <code>undefined</code> or crash! That is why real teams enforce strict serialization contracts.</li>
</ul>

<p><strong>Real-world production proof (with official source):</strong> On July 19, 2022, Cloudflare published <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (official Cloudflare blog), describing how they have operated Apache Kafka in production since 2014 across 14 clusters and roughly 330 nodes in multiple data centers. A key architectural rule on their "Messagebus" cluster is <strong>strictly one Protobuf message type per topic</strong>, paired with an internal wrapper client library — eliminating the exact Serializer/Deserializer mismatch and schema drift we simulated in Demo 1. (We will dive into Protobuf/Avro and Schema Registry in <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>.)</p>

<p><strong>A common real-world lesson:</strong> Running dev/test code on a laptop with production Cloudflare R2 keys left test files on the production bucket and sent real automated report emails to fake addresses. The exact same mistake happens with Kafka producers when a developer accidentally puts production <code>bootstrap.servers</code> in a local <code>.env</code>: one local test loop can flood production topics and trigger real downstream emails or charges! Always isolate dev/staging/prod broker addresses, use environment-prefixed topics or separate clusters, and enforce ACLs.</p>

<div class="callout danger"><p><strong>Attacker &amp; failure angle (hypothetical scenarios — not attributed to any named company):</strong> How can an attacker or careless client abuse a Kafka producer?</p>
<ol>
  <li><strong>Oversized payload / Event-flood DoS:</strong> An API endpoint that blindly serializes raw user input (e.g., an unchecked 10 MB JSON body or base64 upload) straight into <code>producer.send()</code> either hammers the producer with <code>RecordTooLargeException</code> or exhausts broker disk/network bandwidth. <em>Defense:</em> validate request payload size and schema at the API boundary before serialization, and store blobs in object storage (R2/S3) instead of Kafka.</li>
  <li><strong>Poison-pill injection into a shared topic:</strong> Without authentication/ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), a compromised or misconfigured service on the internal network can publish malformed bytes into <code>labflow.bookings</code>, crashing naive consumers in an endless loop (covered with Dead-Letter Topics in <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>). <em>Defense:</em> enforce TLS + SASL + per-service Write ACLs so only <code>booking-service</code> can produce to <code>labflow.bookings</code>.</li>
  <li><strong>Deserialization RCE via Java native serialization:</strong> If a legacy team uses Java <code>ObjectOutputStream</code>/<code>ObjectInputStream</code> as their Kafka serializer/deserializer, an attacker who can inject bytes into a topic can trigger arbitrary code execution inside consumers. <em>Defense:</em> strictly forbid Java native serialization; use UTF-8 JSON, Avro, or Protobuf only.</li>
</ol></div>

<h3>How teams do this in production</h3>
<ul>
  <li><strong>Shared producer wrapper &amp; naming conventions:</strong> Companies rarely scatter raw <code>new KafkaProducer(props)</code> calls across 30 controllers. They wrap the producer in a shared singleton service/library (like Cloudflare's Go wrapper) that enforces mandatory headers (<code>event-id</code>, <code>correlation-id</code>, <code>schema-version</code>), topic naming conventions, and standardized metrics.</li>
  <li><strong>Schema review &amp; topic ownership via GitOps:</strong> Production clusters disable <code>auto.create.topics.enable=false</code>. Every topic is declared in Terraform/GitOps with an explicit owner team and a reviewed schema contract (Avro/Protobuf/JSON Schema) so a producer cannot accidentally create typo topics or break downstream consumers.</li>
  <li><strong>Monitoring producer health:</strong> Teams track producer metrics (error rate, record-send-rate, request-latency-avg, bufferpool-wait-ratio) alongside consumer lag, with a runbook for broker timeouts or sudden <code>SerializationException</code> spikes after a deploy.</li>
  <li><strong>Automated integration tests &amp; strict ACLs:</strong> CI pipelines spin up a real Kafka container using Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) to verify serializer/deserializer round-trips, and production ACLs grant each microservice write permission ONLY to the topics it owns.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] What does a Kafka Serializer do, and why can't Kafka just store Java or JavaScript objects directly?</strong>
    <ul>
      <li><em>Model answer:</em> Kafka brokers are language-agnostic and store only raw byte arrays (<code>byte[]</code> / <code>Buffer</code>). The client-side Serializer converts your application's key and value objects into bytes (UTF-8 JSON, Avro, Protobuf) before sending, and the consumer's Deserializer reverses it.</li>
      <li><em>Follow-up "why":</em> What happens if the producer uses <code>IntegerSerializer</code> for keys while the consumer uses <code>StringDeserializer</code>? (Broker accepts the bytes silently; consumer decodes garbled bytes or fails.)</li>
      <li><em>Common mistake:</em> Saying "Kafka converts JSON automatically" or "brokers validate JSON schemas by default."</li>
    </ul>
  </li>
  <li><strong>[Junior] Compare fire-and-forget, synchronous send, and asynchronous send with callback. Which one would you pick for a booking/order service?</strong>
    <ul>
      <li><em>Model answer:</em> Fire-and-forget ignores errors and risks silent data loss; synchronous send (<code>send().get()</code>) catches errors clearly but waits one network RTT per message and prevents batching; asynchronous send with a callback (or batched Promise in Node.js) gives both high throughput via batching and full error visibility. For a booking service, use async + callback (with proper error handling/metrics/outbox), or sync only on ultra-low-volume critical paths where caller latency budget allows it.</li>
      <li><em>Follow-up "why":</em> What happens if you call <code>send(record, callback)</code> and your app exits right after without calling <code>flush()</code> or <code>close()</code>? (Buffered records in <code>RecordAccumulator</code> are lost.)</li>
      <li><em>Common mistake:</em> Saying "async send is unreliable because it doesn't wait for ACKs" — async send <em>still</em> waits for broker ACKs (<code>acks=all</code> by default) and delivers the result to the callback; it just doesn't block the caller thread while waiting!</li>
    </ul>
  </li>
  <li><strong>[1–2 years] Which thread executes <code>Callback.onCompletion()</code> in Java's <code>KafkaProducer</code>, and what breaks if you put a database call inside it?</strong>
    <ul>
      <li><em>Model answer:</em> It <strong>usually</strong> runs on Kafka's single background <code>Sender</code> I/O thread (<code>kafka-producer-network-thread</code>), <em>except</em> when a pre-buffer <code>ApiException</code> (such as <code>RecordTooLargeException</code> or a <code>max.block.ms</code> <code>TimeoutException</code>) is detected inside <code>send()</code>, in which case the callback runs directly on the caller thread. Putting a slow/blocking DB or HTTP call inside the callback stalls the Sender thread from draining subsequent batches across all partitions, filling <code>buffer.memory</code> until caller threads block on <code>max.block.ms</code> and time out.</li>
      <li><em>Follow-up "why":</em> Compare how <code>SerializationException</code> vs. <code>RecordTooLargeException</code> behaves when calling <code>send(rec, cb)</code>. (<code>SerializationException</code> is thrown synchronously out of <code>send()</code> on the caller thread and never calls the callback; <code>RecordTooLargeException</code> is NOT thrown synchronously — <code>send()</code> returns a failed <code>Future</code> and calls <code>cb</code> directly on the caller thread, so fire-and-forget silently swallows it!)</li>
      <li><em>Common mistake:</em> Thinking Kafka spawns a thread pool to run callbacks in parallel, assuming <code>RecordTooLargeException</code> is thrown synchronously like <code>SerializationException</code>, or forgetting that <code>KafkaProducer</code> is thread-safe and should be a singleton rather than created per request.</li>
    </ul>
  </li>
  <li><strong>[3+ years] How does KafkaJS's send/batching model in Node.js differ from Java's <code>KafkaProducer</code> (or <code>librdkafka</code>), and how does that affect high-throughput Express services?</strong>
    <ul>
      <li><em>Model answer:</em> Java's <code>KafkaProducer</code> (and C++ <code>librdkafka</code> behind <code>@confluentinc/kafka-javascript</code>) has a background accumulator + Sender thread that automatically batches independent <code>send()</code> calls via <code>batch.size</code> and <code>linger.ms</code>. Pure-JS <code>KafkaJS</code> sends each <code>producer.send()</code> call directly over the event loop, so awaiting single-message <code>send()</code> calls in a loop yields 1 RTT per message. In KafkaJS, you must explicitly group messages into <code>messages: [...]</code> arrays or <code>sendBatch()</code> (or evaluate a <code>librdkafka</code>-backed client) for high throughput, keep producer instances long-lived, and on <code>SIGTERM</code> stop accepting new requests and <code>await</code> all pending <code>send()</code> Promises (e.g., <code>Promise.allSettled</code>) before calling <code>disconnect()</code>.</li>
      <li><em>Follow-up "why":</em> If an HTTP handler must guarantee "DB row saved AND Kafka event eventually published" without risking Cloudflare 524 timeouts when brokers stall, what pattern replaces calling Kafka directly inside the request? (Transactional Outbox + CDC — Chapter 7.)</li>
      <li><em>Common mistake:</em> Assuming KafkaJS has identical background <code>linger.ms</code> batching to Java's <code>KafkaProducer</code>.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three simulations:</strong> From your workspace root (if you are reading on the web without the course repository, copy the complete source code from Sections 2, 3, and 5 into those three filenames first), run <code>node chay/kafka-2-1-producer-co-ban/01-mo-phong-serializer-va-byte.mjs</code>, <code>node chay/kafka-2-1-producer-co-ban/02-mo-phong-ba-che-do-send.mjs</code>, and <code>java chay/kafka-2-1-producer-co-ban/03-mo-phong-java-producer.java</code>. Verify the exact deterministic counts: Demo 1 blocks <code>2</code> serialization errors and <code>1</code> oversized record while letting <code>1</code> mismatched key reach the broker; Demo 2 drops <code>6</code> buffered records + swallows <code>1</code> error in Mode 1 (using hardcoded <code>batchSize: 12</code>) vs. <code>3</code> batched requests in Mode 3; Demo 3 shows <code>SerializationException</code> caught on <code>main</code> while callbacks run on <code>kafka-producer-network-thread</code> as <code>close()</code> waits.</li>
    <li><strong>Experiment with batch size &amp; shutdown in Demo 2:</strong> Open <code>chay/kafka-2-1-producer-co-ban/02-mo-phong-ba-che-do-send.mjs</code> and temporarily change <code>BATCH_SIZE = 10</code> to <code>BATCH_SIZE = 5</code>, and in <code>runMode1FireAndForget</code> replace the <strong>entire line</strong> <code>const droppedInBuffer = producer.crashWithoutClose();</code> with <code>await producer.flushAndClose(); const droppedInBuffer = 0;</code>. Re-run and observe: Mode 3's network requests double from <code>3</code> to <code>6</code>; Mode 1 hardcodes <code>batchSize: 12</code> (so it does not change with <code>BATCH_SIZE</code>) and now flushes its 3rd batch (<code>3</code> requests, <code>29/30</code> stored), dropping buffered loss from <code>6</code> to <code>0</code> — yet <code>Lỗi broker bị nuốt im lặng</code> <em>still</em> stays <code>1</code> because fire-and-forget has no callback! Revert the file afterward.</li>
    <li><strong>Experiment with payload limits in Demo 1:</strong> In <code>chay/kafka-2-1-producer-co-ban/01-mo-phong-serializer-va-byte.mjs</code>, raise <code>MAX_REQUEST_SIZE</code> from <code>512</code> to <code>1024</code> and re-run to watch <code>BK-204</code> (<code>667 B</code>) pass (<code>Tổng bản ghi đang nằm trên broker: 5</code>). Revert back to <code>512</code> and write down in 2 sentences why storing a photo URL in JSON is far safer than raising <code>max.request.size</code> on production brokers.</li>
    <li><strong>(Optional — on your own machine with Docker from Lesson 0.2):</strong> Start your local Kafka 4.4.0 container, create topic <code>labflow.bookings</code> with 3 partitions, and run the real Node.js <code>KafkaJS</code> producer (or Java <code>LabFlowJavaProducer</code>) above. Open Kafka UI at <code>http://localhost:8080</code> and inspect the serialized UTF-8 JSON value, key, and custom <code>headers</code>.</li>
  </ol>
  <p><strong>Done when:</strong> All three scripts execute cleanly with zero crashes, you observe Mode 3's exact request-count jump (<code>3 → 6</code>) when halving <code>BATCH_SIZE</code> while Mode 1 (hardcoded <code>batchSize: 12</code>) flushes to <code>0</code> buffered loss yet still keeps <code>1</code> silently swallowed error after replacing <code>const droppedInBuffer = producer.crashWithoutClose();</code> with <code>await producer.flushAndClose(); const droppedInBuffer = 0;</code>, and you can explain why Java callbacks must never block <code>kafka-producer-network-thread</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Producer</span><span class="v">Client application component that serializes events, chooses partitions, batches records, and sends them to Kafka partition leaders.</span></div>
  <div class="kv"><span class="k">ProducerRecord</span><span class="v">Immutable record envelope containing required <code>topic</code> and <code>value</code>, plus optional <code>key</code>, <code>partition</code>, <code>timestamp</code>, and <code>headers</code>.</span></div>
  <div class="kv"><span class="k">Serializer</span><span class="v">Client-side converter turning keys and values from language objects into raw byte arrays (<code>byte[]</code> / <code>Buffer</code>) before transmission.</span></div>
  <div class="kv"><span class="k">RecordAccumulator</span><span class="v">In-memory buffer inside Java's <code>KafkaProducer</code> (bounded by <code>buffer.memory</code>) that queues serialized records into per-partition batches waiting for the Sender thread.</span></div>
  <div class="kv"><span class="k">Sender thread</span><span class="v">Dedicated background I/O thread in <code>KafkaProducer</code> that ships batches to brokers, handles retries, and usually invokes user <code>Callback</code>s (pre-buffer <code>ApiException</code>s run callbacks on the caller thread).</span></div>
  <div class="kv"><span class="k">RecordMetadata</span><span class="v">Broker acknowledgment receipt returned via <code>Future</code> or <code>Callback</code> containing the assigned <code>topic</code>, <code>partition</code>, <code>offset</code>, and <code>timestamp</code>.</span></div>
  <div class="kv"><span class="k">Fire-and-Forget</span><span class="v">Calling <code>send()</code> without awaiting the result or attaching a callback — risks silent data loss on errors (including <code>RecordTooLargeException</code>) or ungraceful exits.</span></div>
  <div class="kv"><span class="k">Graceful flush / close</span><span class="v">On controlled shutdown within the grace period: calling <code>flush()</code>/<code>close(Duration)</code> in Java, or in KafkaJS stopping new requests and awaiting all pending <code>send()</code> Promises before <code>disconnect()</code> (does not survive <code>SIGKILL</code>/OOM crashes).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A Kafka producer is an <strong>asynchronous pipeline</strong> (<code>ProducerRecord</code> → Serializer → Partitioner → <code>RecordAccumulator</code> → background <code>Sender</code> thread → Broker ACK → <code>Callback</code>), yet Java's <code>send()</code> can still block the caller thread up to <code>max.block.ms</code> (default <code>60000 ms</code>, separate from <code>delivery.timeout.ms</code>) when metadata is missing or <code>buffer.memory</code> is full.</li>
  <li>Brokers store only <strong>opaque raw bytes</strong>: <code>SerializationException</code> is thrown synchronously on the caller thread, whereas <code>RecordTooLargeException</code> returns a failed <code>Future</code> and invokes the callback on the caller thread (so fire-and-forget swallows it), and Producer/Consumer serializer mismatches corrupt data silently.</li>
  <li>Avoid <strong>fire-and-forget</strong> for business data; avoid <strong>synchronous single-record sends</strong> in hot loops (destroys batching and multiplies latency by N); default to <strong>asynchronous send + non-blocking callback</strong> (Java) or <strong>batched <code>messages: [...]</code></strong> (KafkaJS, with finite <code>retry</code> config and <code>try/catch</code>).</li>
  <li>In Java, <code>Callback.onCompletion()</code> usually executes on the single background <code>kafka-producer-network-thread</code> (except pre-buffer <code>ApiException</code>s on the caller thread) — never perform slow DB/HTTP calls inside it.</li>
  <li>Create <strong>one long-lived shared producer instance</strong> per service. On controlled shutdown within the grace period, call <code>close(Duration)</code> (Java) or stop new requests, <code>await Promise.allSettled</code> on pending <code>send()</code> calls, then <code>disconnect()</code> (KafkaJS); for durability against sudden crashes (<code>SIGKILL</code>/OOM), use Transactional Outbox.</li>
  <li>Next up in <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>: how the <strong>Partitioner</strong> maps your keys to partitions, why ordering depends on key choice, and how skewed keys create hot partitions.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Producer API &amp; Configs</span><span class="lc-sub">Authoritative reference for KafkaProducer, Serializer&lt;T&gt;, Callback, and all Kafka 4.x producer defaults (acks, linger.ms, batch.size, max.block.ms, max.request.size).</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation (Node.js)</span><span class="lc-sub">Complete API reference for KafkaJS Producer: connect(), send(), sendBatch(), retry options, EXPERIMENTAL idempotent constraints, and disconnect() in Node.js.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka JavaScript Client (@confluentinc/kafka-javascript)</span><span class="lc-sub">Official librdkafka-backed Node.js client with a KafkaJS-compatible API for high-throughput native batching and background I/O.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">How Spring Boot wraps Java's KafkaProducer into KafkaTemplate and manages producer lifecycles (covered in Lesson 6.1).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Using Apache Kafka to process 1 trillion inter-service messages (2022)</span><span class="lc-sub">Real production architecture showing why Cloudflare enforces one Protobuf message type per topic and wraps client libraries consistently.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Producer</span>
<h2>Kafka Producer là một dây chuyền đóng gói và chuyển mảng byte bất đồng bộ, không phải một lệnh gọi chặn từng tin</h2>
<p class="lead">Ở Chương 1 bạn đã mở nắp xem bên trong broker (máy chủ Kafka) — topic, partition, offset, nhân bản và các tệp segment trên đĩa. Giờ tới lúc tự tay viết mã đưa sự kiện vào Kafka. Đa số người mới hình dung <code>producer.send()</code> giống như gọi một request HTTP <code>POST</code> chờ từng tin một — và cách nghĩ đó dẫn tới dịch vụ chậm rì, nuốt lỗi im lặng hoặc mất sạch bản ghi khi tắt ứng dụng. Trong bài này bạn sẽ mổ xẻ đường đi nội bộ của producer từ <strong>Serializer</strong> (bộ tuần tự hoá) tới <strong>RecordAccumulator</strong> (bộ đệm gom lô) và luồng nền <strong>Sender</strong> (luồng gửi mạng), so sánh ba chế độ gửi (<strong>bắn rồi quên</strong>, <strong>đồng bộ</strong>, và <strong>bất đồng bộ kèm callback</strong>), chạy ba mô phỏng thật bằng cả <strong>Node.js</strong> lẫn <strong>Java 21</strong>, rồi viết mã producer chuẩn production bằng cả <strong>Java (<code>kafka-clients</code>)</strong> và <strong>Node.js (<code>KafkaJS</code>)</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Queues &amp; Background Jobs 0.1 — Producer, hàng đợi, consumer: mô hình</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-1-4-bat-dong-bo">Node.js 1.4 — Bất đồng bộ: callback, Promise, async/await</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-2-buffer">Node.js 3.2 — Buffer: dữ liệu nhị phân</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Java Core 5.2 — I/O cổ điển, bảng mã và hiểm hoạ serialization</a>: bạn đã nắm vai trò chung của bên gửi (producer) trong việc tách rời dịch vụ, cách Promise/Buffer hoạt động trong JavaScript và vì sao tuần tự hoá gốc của Java gây nguy hiểm. Bài này KHÔNG lặp lại BullMQ, cú pháp Promise hay <code>ObjectInputStream</code> cơ bản — ta đi thẳng vào kiến trúc producer riêng của Apache Kafka: dây chuyền gửi 6 bước bên trong, hợp đồng byte của <code>Serializer&lt;T&gt;</code>, ba chế độ gửi kèm callback, vòng đời <code>flush</code>/<code>close</code> và đối chiếu trực tiếp hai client Java và Node.js.</p></div>

<h3>1. Bên trong một Kafka Producer: chuyện gì thật sự xảy ra khi bạn gọi <code>send()</code></h3>
<p>Hãy liên tưởng tới quầy gửi hàng ở một bưu cục lớn. Bạn <em>không</em> đưa từng phong bì lẻ cho tài xế xe tải rồi bắt xe chạy xuyên thành phố giao xong lá thứ nhất mới quay về nhận lá thứ hai. Thay vào đó, bưu cục chạy theo một dây chuyền: máy đóng gói ép món hàng vào thùng chữ nhật chuẩn kích cỡ băng chuyền (<strong>Serializer</strong> — bộ tuần tự hoá), nhân viên phân loại đọc mã vùng và chỉ định cửa xuất hàng (<strong>Partitioner</strong> — bộ chia partition), các thùng được xếp chồng vào khay chờ theo từng cửa (<strong>RecordAccumulator</strong> — bộ đệm gom lô trong RAM), rồi một tài xế chuyên trách (<strong>Sender I/O thread</strong> — luồng mạng gửi nền) chất nguyên khay đầy lên xe, chở sang kho (<strong>Broker</strong>) và gọi điện báo lại biên nhận đã ký (<strong>RecordMetadata</strong> — siêu dữ liệu bản ghi / <strong>Callback</strong> — hàm gọi lại).</p>
<p>Trong thư viện Java chính thức của Apache Kafka (<code>KafkaProducer</code>), khi bạn gọi <code>producer.send(record)</code>, dữ liệu <strong>KHÔNG</strong> lao ngay ra card mạng (TCP socket). Mỗi bản ghi đi qua đúng sáu chặng:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo ProducerRecord (phong bì bản ghi)</span><span class="lz-d">Ứng dụng dựng một bản ghi gồm <code>topic</code> (bắt buộc), <code>value</code> (nội dung sự kiện), cùng các trường tuỳ chọn <code>key</code> (khoá), <code>partition</code>, <code>timestamp</code> (dấu thời gian) và <code>headers</code> (nhãn phụ).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Interceptor (bộ chặn tuỳ chọn)</span><span class="lz-d">Các móc nối <code>ProducerInterceptor</code> (nếu có) xem hoặc gắn thêm thông tin vào bản ghi — ví dụ tự động đính mã lần vết (tracing ID) vào <code>headers</code> trước khi đóng gói.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Serializer (đối tượng → mảng byte)</span><span class="lz-d">Chạy <strong>đồng bộ ngay trên luồng gọi</strong>. Đổi cả <code>key</code> lẫn <code>value</code> thành mảng byte thuần (<code>byte[]</code> trong Java / <code>Buffer</code> trong Node.js). Nếu lỗi, ném <code>SerializationException</code> ngay lập tức trước khi chạm tới bộ đệm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Partitioner (bộ chia partition)</span><span class="lz-d">Chọn partition đích dựa vào partition chỉ định sẵn (nếu có), hàm băm <code>murmur2(key)</code> (khi có key), hoặc gom dính theo lô (sticky batching khi key rỗng — học sâu ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">RecordAccumulator (bộ đệm RAM)</span><span class="lz-d">Xếp mảng byte vào hàng đợi lô (batch) riêng theo từng partition trong RAM, giới hạn bởi <code>buffer.memory</code> (mặc định 32 MiB). Khi lô đầy <code>batch.size</code> (mặc định 16 KiB) hoặc hết thời gian chờ gom <code>linger.ms</code> (mặc định <code>5 ms</code> từ Kafka 4.0), lô sẵn sàng lên đường. Nếu chưa lấy được metadata của topic hoặc <code>buffer.memory</code> đầy, <code>send()</code> sẽ chặn luồng gọi tối đa <code>max.block.ms</code> (mặc định <code>60000 ms</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Luồng nền Sender → Broker → Callback</span><span class="lz-d">Một luồng mạng nền duy nhất gửi các lô đã sẵn sàng tới leader của từng partition, chờ xác nhận (<code>acks=all</code> mặc định ở Kafka 4.x), rồi kích hoạt <strong>Callback</strong> (hoặc hoàn tất <strong>Future</strong>) kèm <code>RecordMetadata</code> hoặc <code>Exception</code>.</span></div>
</div>

<p>Chỉ cần giữ vững sơ đồ sáu chặng này trong đầu, bạn giải thích được ngay bốn sự thật thực tế mà gần như mọi người mới học Kafka đều vấp:</p>
<ul>
  <li><strong>Hàm <code>send()</code> trả về CHƯA có nghĩa là broker đã nhận được sự kiện:</strong> Nó mới chỉ báo rằng bản ghi đã qua bước đóng gói byte và nằm trong bộ đệm RAM cục bộ. Nếu tiến trình sập hoặc thoát mà quên gọi <code>flush()</code> (xả đệm) / <code>close()</code> (đóng gọn), toàn bộ bản ghi đang nằm trong bộ đệm sẽ biến mất.</li>
  <li><strong>Broker Kafka hoàn toàn "mù" trước kiểu dữ liệu:</strong> Vì bước tuần tự hoá kết thúc ở Bước 3, broker chỉ nhận và ghi các chuỗi byte vô danh xuống tệp <code>.log</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>). Broker không hề biết đám byte đó là JSON UTF-8, Avro, Protobuf hay một chuỗi bị hỏng mã hoá.</li>
  <li><strong>Ranh giới luồng (thread boundary) và hai cách báo lỗi trước khi vào đệm:</strong> Trong <code>KafkaProducer</code> của Java, Bước 1–5 chạy trên luồng ứng dụng của bạn (ví dụ luồng HTTP Tomcat hoặc <code>main</code>), còn Bước 6 — nên hàm <code>Callback.onCompletion()</code> bạn viết <strong>thường</strong> chạy trên luồng nền duy nhất <code>kafka-producer-network-thread</code>. Tuy nhiên, lỗi phát hiện <em>trước khi</em> bản ghi vào bộ đệm có hai kiểu hành xử khác hẳn nhau: <code>SerializationException</code> bị ném <strong>đồng bộ</strong> ra khỏi <code>send()</code> trên luồng gọi (callback không bao giờ chạy), còn các <code>ApiException</code> trước bộ đệm như <code>RecordTooLargeException</code> (vượt <code>max.request.size</code>) hay <code>TimeoutException</code> (hết <code>max.block.ms</code>) thì <strong>không</strong> ném đồng bộ — <code>send()</code> trả về một <code>Future</code> lỗi và gọi <code>Callback</code> <strong>ngay trên luồng gọi</strong>, nên chế độ fire-and-forget sẽ nuốt mất các lỗi này!</li>
  <li><strong>Gọi <code>send()</code> bất đồng bộ VẪN có thể chặn luồng gọi — coi chừng <code>max.block.ms</code>:</strong> Kể cả khi bạn gọi <code>producer.send(record, callback)</code> mà không hề gọi <code>.get()</code>, hàm <code>send()</code> của Java vẫn chặn luồng gọi tối đa <code>max.block.ms</code> (mặc định <code>60000 ms</code> = 60 giây; kiểm chứng trong bảng cấu hình ở <code>kafka.apache.org/documentation</code>) ở hai tình huống: (1) chưa lấy được metadata của topic (ví dụ toàn bộ broker chết hoặc mất kết nối), hoặc (2) <code>buffer.memory</code> đã đầy cứng. Đặc biệt lưu ý: thời gian bị chặn bên trong <code>send()</code> (<code>max.block.ms</code>) <strong>KHÔNG nằm trong</strong> <code>delivery.timeout.ms</code> (mặc định <code>120000 ms</code>) — đồng hồ <code>delivery.timeout.ms</code> chỉ bắt đầu chạy <em>sau khi</em> <code>send()</code> trả về và bản ghi đã vào bộ đệm.</li>
</ul>

<div class="note-ct"><strong>Liên hệ thực tế với cuongthai.com &amp; LabFlow:</strong> Trên cuongthai.com, Cloudflare cắt mọi request HTTP chạy quá ~100–125 giây bằng lỗi <code>524</code>. Trong dự án xuyên suốt khoá <strong>LabFlow</strong>, khi sinh viên bấm đặt phòng lab (<code>POST /api/bookings</code>), backend lưu lượt đặt và phát sự kiện <code>BOOKING_CREATED</code> vào topic <code>labflow.bookings</code>. Nắm rõ cả <code>max.block.ms</code> (mặc định 60 giây chặn <em>ngay trong</em> <code>send()</code> — kể cả route async khi broker chết!) lẫn <code>delivery.timeout.ms</code> (mặc định 120 giây <em>sau khi</em> <code>send()</code> trả về, tách riêng khỏi <code>max.block.ms</code> — vượt ranh giới 524 của Cloudflare) sẽ quyết định route API của bạn phản hồi mượt hay treo cứng khi broker gặp sự cố.</div>

<h3>2. Serializer (bộ tuần tự hoá): biến đối tượng thành mảng byte — và chuyện gì xảy ra khi cấu hình lệch</h3>
<p>Kafka không trói bạn vào một ngôn ngữ lập trình: một dịch vụ Java Spring Boot có thể ghi sự kiện vào <code>labflow.bookings</code> trong khi một worker Node.js gửi thông báo và một tác vụ phân tích Python cùng đọc đúng partition đó. Sự tự do đa ngôn ngữ này tồn tại nhờ Kafka giữ một hợp đồng đường truyền (wire contract) tối giản nhất có thể: <strong>mỗi key là một mảng byte tuỳ chọn, và mỗi value cũng là một mảng byte tuỳ chọn.</strong></p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ứng dụng Producer (Java / Node.js)</span><span class="lz-v">Đối tượng giàu kiểu trong bộ nhớ: Java <code>record LabBookingEvent</code> hoặc object JS <code>{ bookingId, room, status }</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Serializer (tại máy khách Producer)</span><span class="lz-v">Chuyển key và value thành byte theo định dạng đã thống nhất (JSON UTF-8, Avro, Protobuf, String, Long). Trong Java cấu hình bằng <code>key.serializer</code> và <code>value.serializer</code>; trong Node.js truyền thẳng chuỗi UTF-8 hoặc <code>Buffer</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Kafka Broker (Mạng + Đĩa)</span><span class="lz-v">Lưu mảng <code>byte[]</code> nguyên vẹn trong Record Batch trên tệp <code>.log</code> mà không mở ra xem trường dữ liệu. Chỉ kiểm kích thước tối đa như <code>max.request.size</code> (phía producer) và <code>message.max.bytes</code> (phía broker/topic).</span></div>
  <div class="lz-layer"><span class="lz-k">Deserializer (tại máy khách Consumer)</span><span class="lz-v">Giải mã ngược đúng quy ước byte đó về lại đối tượng. Nếu Producer đóng gói kiểu A mà Consumer mở hộp kiểu B, broker hoàn toàn im lặng còn consumer đọc ra rác hoặc văng lỗi giải mã (<a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1</a>).</span></div>
</div>

<p>Trong gói <code>org.apache.kafka.common.serialization</code> của Java, Kafka dựng sẵn các bộ tuần tự hoá cơ bản như <code>StringSerializer</code>, <code>ByteArraySerializer</code>, <code>IntegerSerializer</code>, <code>LongSerializer</code>, <code>DoubleSerializer</code> và <code>UUIDSerializer</code>. Với dữ liệu JSON có cấu trúc, các đội thường chuyển đối tượng sang chuỗi JSON UTF-8 rồi dùng <code>StringSerializer</code> (đơn giản, ngôn ngữ nào cũng đọc được), hoặc tự cài giao diện <code>Serializer&lt;T&gt;</code> (hoặc dùng bộ tuần tự hoá JSON của Spring Kafka / bộ tuần tự hoá Avro, Protobuf gắn Schema Registry — sẽ học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>). Trong Node.js (<code>KafkaJS</code>), bạn không khai báo lớp serializer riêng mà truyền trực tiếp <code>string</code> (tự mã hoá UTF-8) hoặc <code>Buffer</code> nhị phân vào mảng <code>messages: [{ key, value }]</code>.</p>

<p><strong>Hỏng thế nào nếu cấu hình Serializer sai?</strong> Hãy chạy Demo 1 (<code>chay/kafka-2-1-producer-co-ban/01-mo-phong-serializer-va-byte.mjs</code> — in đủ mã chạy độc lập ngay bên dưới). Đây là <strong>mô phỏng</strong> thuần Node.js gửi các sự kiện LabFlow qua UTF-8 JSON Serializer tới một broker chỉ hiểu byte, tái hiện ba lỗi kinh điển ngoài đời thật: lỗi <code>SerializationException</code> tại client, lỗi gói tin quá cỡ <code>RecordTooLargeException</code>, và lỗi lệch cặp Serializer/Deserializer (Producer ghi key kiểu số nguyên 4 byte Big-Endian <code>Int32</code> nhưng Consumer giải mã thành chuỗi UTF-8):</p>

<pre><code class="language-javascript">// chay/kafka-2-1-producer-co-ban/01-mo-phong-serializer-va-byte.mjs
// Mô phỏng tầng Serializer/Deserializer của Kafka Producer:
// Broker chỉ lưu mảng byte (Buffer), không hiểu object JS/Java.
// Chạy: node chay/kafka-2-1-producer-co-ban/01-mo-phong-serializer-va-byte.mjs

const MAX_REQUEST_SIZE = 512; // Thu nhỏ để minh hoạ (mặc định thật của Kafka producer: 1048576 B = 1 MiB)

class SerializationException extends Error {
  constructor(message) {
    super(message);
    this.name = 'SerializationException';
    this.retriable = false;
  }
}

class RecordTooLargeException extends Error {
  constructor(message) {
    super(message);
    this.name = 'RecordTooLargeException';
    this.retriable = false;
  }
}

// Serializer chuẩn UTF-8 JSON (trả về Buffer thuần giống byte[] trong Java)
const utf8JsonSerializer = {
  serializeKey(key) {
    if (key === null || key === undefined) return null;
    if (typeof key !== 'string') {
      throw new SerializationException(&#96;Key phải là string, nhận kiểu "&#36;{typeof key}"&#96;);
    }
    return Buffer.from(key, 'utf8');
  },
  serializeValue(value) {
    if (value === null || value === undefined) return null;
    try {
      const json = JSON.stringify(value);
      if (typeof json !== 'string') {
        throw new SerializationException('Value không thể chuyển thành JSON hợp lệ');
      }
      return Buffer.from(json, 'utf8');
    } catch (err) {
      throw new SerializationException(&#96;Không tuần tự hoá được JSON: &#36;{err.message}&#96;);
    }
  },
};

// Deserializer phía consumer (khớp UTF-8 JSON)
const utf8JsonDeserializer = {
  deserializeKey(buf) {
    return buf ? buf.toString('utf8') : null;
  },
  deserializeValue(buf) {
    return buf ? JSON.parse(buf.toString('utf8')) : null;
  },
};

// Broker mô phỏng: chỉ nhận và giữ raw Buffer, hoàn toàn "mù" trước cấu trúc bên trong
class MiniByteBroker {
  constructor(maxRequestSize) {
    this.maxRequestSize = maxRequestSize;
    this.records = []; // { offset, keyBytes: Buffer, valueBytes: Buffer }
  }

  append(keyBytes, valueBytes) {
    const totalBytes = (keyBytes?.length ?? 0) + (valueBytes?.length ?? 0);
    if (totalBytes &gt; this.maxRequestSize) {
      throw new RecordTooLargeException(
        &#96;Kích thước bản ghi &#36;{totalBytes} B vượt max.request.size=&#36;{this.maxRequestSize} B&#96;
      );
    }
    const offset = this.records.length;
    this.records.push({ offset, keyBytes, valueBytes });
    return { partition: 0, offset, keySize: keyBytes?.length ?? 0, valueSize: valueBytes?.length ?? 0 };
  }
}

function main() {
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log('=== Demo 1: Serializer, mảng byte trên dây mạng &amp; 3 lỗi cấu hình sai ===&#92;n');

  const broker = new MiniByteBroker(MAX_REQUEST_SIZE);
  const stats = { sentOk: 0, serializationErr: 0, tooLargeErr: 0, decodeMismatch: 0 };

  // 1) Gửi 3 sự kiện LabFlow hợp lệ qua UTF-8 JSON Serializer
  console.log('1) Gửi 3 sự kiện LabFlow hợp lệ (UTF-8 JSON Serializer):');
  const validEvents = [
    { key: 'BK-201', value: { bookingId: 'BK-201', room: 'LAB-A301', student: 'SE180101', action: 'BOOKING_CREATED' } },
    { key: 'BK-202', value: { bookingId: 'BK-202', room: 'LAB-B204', student: 'SE180205', action: 'BOOKING_APPROVED' } },
    { key: 'BK-201', value: { bookingId: 'BK-201', room: 'LAB-A301', student: 'SE180101', action: 'BOOKING_CHECKED_IN' } },
  ];

  for (const ev of validEvents) {
    const keyBytes = utf8JsonSerializer.serializeKey(ev.key);
    const valueBytes = utf8JsonSerializer.serializeValue(ev.value);
    const meta = broker.append(keyBytes, valueBytes);
    stats.sentOk++;
    const hexPreview = valueBytes.subarray(0, 12).toString('hex');
    console.log(
      &#96;   [OK] offset=&#36;{meta.offset} | key="&#36;{ev.key}" (&#36;{meta.keySize} B) | value=&#36;{meta.valueSize} B | 12 byte đầu (hex)=&#36;{hexPreview}&#96;
    );
  }

  // 2) Lỗi ở tầng Serializer (chặn NGAY tại client, chưa hề chạm mạng/broker)
  console.log('&#92;n2) Lỗi tại Serializer (Non-retriable — chặn ngay phía client, 0 byte lên broker):');
  const circular = { bookingId: 'BK-203' };
  circular.self = circular; // Vòng lặp tham chiếu làm JSON.stringify ném lỗi
  const brokenInputs = [
    { label: 'Key sai kiểu (số thay vì string)', key: 203, value: { bookingId: 'BK-203' } },
    { label: 'Value có tham chiếu vòng (circular)', key: 'BK-203', value: circular },
  ];

  for (const item of brokenInputs) {
    try {
      const kb = utf8JsonSerializer.serializeKey(item.key);
      const vb = utf8JsonSerializer.serializeValue(item.value);
      broker.append(kb, vb);
    } catch (err) {
      stats.serializationErr++;
      console.log(&#96;   [CHẶN] &#36;{item.label} -&gt; &#36;{err.name} (retriable=&#36;{err.retriable}): &#36;{err.message}&#96;);
    }
  }

  // 3) Lỗi nhét dữ liệu quá lớn (nhúng ảnh base64 vào payload vượt max.request.size)
  console.log(&#96;&#92;n3) Lỗi nhét ảnh base64 vào sự kiện (vượt max.request.size=&#36;{MAX_REQUEST_SIZE} B mô phỏng):&#96;);
  try {
    const hugeEvent = {
      bookingId: 'BK-204',
      room: 'LAB-C105',
      roomPhotoBase64: 'A'.repeat(600), // Thực tế ảnh vài MB sẽ vượt 1 MiB mặc định
    };
    const kb = utf8JsonSerializer.serializeKey('BK-204');
    const vb = utf8JsonSerializer.serializeValue(hugeEvent);
    broker.append(kb, vb);
  } catch (err) {
    stats.tooLargeErr++;
    console.log(&#96;   [CHẶN] BK-204 -&gt; &#36;{err.name} (retriable=&#36;{err.retriable}): &#36;{err.message}&#96;);
  }

  // 4) Lỗi lệch cặp Serializer &lt;-&gt; Deserializer (Producer ghi Int32 nhị phân, Consumer đọc UTF-8 String)
  console.log('&#92;n4) Lỗi lệch cặp Serializer/Deserializer (Producer ghi Int32BE=82242, Consumer đọc UTF-8):');
  const intKeyBuf = Buffer.alloc(4);
  intKeyBuf.writeInt32BE(82242, 0); // 0x00 0x01 0x41 0x42 -&gt; UTF-8 "&#92;u0000&#92;u0001AB"
  const valBuf = utf8JsonSerializer.serializeValue({ bookingId: 'BK-205', room: 'LAB-A301', action: 'BOOKING_CREATED' });
  const mismatchMeta = broker.append(intKeyBuf, valBuf);
  const wrongKeyStr = utf8JsonDeserializer.deserializeKey(broker.records[mismatchMeta.offset].keyBytes);
  const decodedVal = utf8JsonDeserializer.deserializeValue(broker.records[mismatchMeta.offset].valueBytes);
  if (wrongKeyStr !== '82242') {
    stats.decodeMismatch++;
  }
  console.log(&#96;   - Broker vẫn nhận bình thường (vì chỉ lưu byte): offset=&#36;{mismatchMeta.offset}, keyBytes(hex)=&#36;{intKeyBuf.toString('hex')}&#96;);
  console.log(&#96;   - Consumer đọc key bằng UTF-8 String ra       : &#36;{JSON.stringify(wrongKeyStr)} (kỳ vọng "82242" -&gt; SAI LỆCH)&#96;);
  console.log(&#96;   - Value JSON vẫn đọc được vì khớp UTF-8 JSON  : bookingId=&#36;{decodedVal.bookingId}, room=&#36;{decodedVal.room}&#96;);

  console.log('&#92;n5) Tổng kết số đếm:');
  console.log(&#96;   - Bản ghi hợp lệ tới broker                  : &#36;{stats.sentOk}&#96;);
  console.log(&#96;   - Bản ghi bị Serializer chặn tại client      : &#36;{stats.serializationErr} (0 byte gửi đi)&#96;);
  console.log(&#96;   - Bản ghi vượt max.request.size bị chặn      : &#36;{stats.tooLargeErr} (non-retriable)&#96;);
  console.log(&#96;   - Bản ghi lệch Serializer/Deserializer       : &#36;{stats.decodeMismatch} (broker KHÔNG báo lỗi, consumer đọc rác)&#96;);
  console.log(&#96;   - Tổng bản ghi đang nằm trên broker          : &#36;{broker.records.length}&#96;);
}

main();</code></pre>
<pre><code class="language-bash">node chay/kafka-2-1-producer-co-ban/01-mo-phong-serializer-va-byte.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Serializer, mảng byte trên dây mạng &amp; 3 lỗi cấu hình sai ===

1) Gửi 3 sự kiện LabFlow hợp lệ (UTF-8 JSON Serializer):
   [OK] offset=0 | key="BK-201" (6 B) | value=88 B | 12 byte đầu (hex)=7b22626f6f6b696e67496422
   [OK] offset=1 | key="BK-202" (6 B) | value=89 B | 12 byte đầu (hex)=7b22626f6f6b696e67496422
   [OK] offset=2 | key="BK-201" (6 B) | value=91 B | 12 byte đầu (hex)=7b22626f6f6b696e67496422

2) Lỗi tại Serializer (Non-retriable — chặn ngay phía client, 0 byte lên broker):
   [CHẶN] Key sai kiểu (số thay vì string) -&gt; SerializationException (retriable=false): Key phải là string, nhận kiểu "number"
   [CHẶN] Value có tham chiếu vòng (circular) -&gt; SerializationException (retriable=false): Không tuần tự hoá được JSON: Converting circular structure to JSON
    --&gt; starting at object with constructor 'Object'
    --- property 'self' closes the circle

3) Lỗi nhét ảnh base64 vào sự kiện (vượt max.request.size=512 B mô phỏng):
   [CHẶN] BK-204 -&gt; RecordTooLargeException (retriable=false): Kích thước bản ghi 667 B vượt max.request.size=512 B

4) Lỗi lệch cặp Serializer/Deserializer (Producer ghi Int32BE=82242, Consumer đọc UTF-8):
   - Broker vẫn nhận bình thường (vì chỉ lưu byte): offset=3, keyBytes(hex)=00014142
   - Consumer đọc key bằng UTF-8 String ra       : "&#92;u0000&#92;u0001AB" (kỳ vọng "82242" -&gt; SAI LỆCH)
   - Value JSON vẫn đọc được vì khớp UTF-8 JSON  : bookingId=BK-205, room=LAB-A301

5) Tổng kết số đếm:
   - Bản ghi hợp lệ tới broker                  : 3
   - Bản ghi bị Serializer chặn tại client      : 2 (0 byte gửi đi)
   - Bản ghi vượt max.request.size bị chặn      : 1 (non-retriable)
   - Bản ghi lệch Serializer/Deserializer       : 1 (broker KHÔNG báo lỗi, consumer đọc rác)
   - Tổng bản ghi đang nằm trên broker          : 4</div>

<p>Đọc kỹ bốn kết quả trên (số đếm tất định chạy trên máy soạn: macOS arm64, Node v26.8.1):</p>
<ul>
  <li><strong>Bằng chứng hex của mảng byte:</strong> Nhìn chuỗi <code>7b22626f6f6b696e67496422</code> — trong bảng mã ASCII/UTF-8, <code>0x7b</code> là <code>{</code> còn <code>0x22</code> là <code>"</code>, ghép lại đúng chữ <code>{"bookingId"</code>. Thứ duy nhất broker thấy chính là chuỗi byte này.</li>
  <li><strong>Lỗi phía client không hề tốn một byte mạng nào:</strong> Cả hai đầu vào hỏng (key truyền số thay vì chuỗi, và object chứa tham chiếu vòng) đều bắn <code>SerializationException</code> (<code>retriable=false</code> — không thể thử lại) ngay trong tiến trình ứng dụng, <code>0</code> byte chạm tới broker.</li>
  <li><strong>Bản ghi quá cỡ là lỗi không thể thử lại — và coi chừng cách Java báo lỗi này:</strong> Khi ai đó nhét chuỗi ảnh base64 vào sự kiện (<code>667 B</code> vượt mức <code>512 B</code> thu nhỏ trong mô phỏng; mặc định thật của Kafka producer cho <code>max.request.size</code> là <code>1048576</code> byte = <strong>1 MiB</strong> — xem bảng cấu hình chính thức ở <code>kafka.apache.org/documentation</code>), producer chặn ngay bằng <code>RecordTooLargeException</code>. Có thử lại 10 lần thì gói tin 5 MB vẫn trượt cả 10. Lưu ý một chi tiết rất hay bị nhầm ở client Java thật: tuy mô phỏng tối giản của ta ném thẳng <code>RecordTooLargeException</code> trong <code>append()</code>, <code>KafkaProducer.send()</code> của Java thật <strong>không</strong> ném <code>RecordTooLargeException</code> đồng bộ như <code>SerializationException</code> — nó bắt <code>ApiException</code> này, gọi <code>Callback</code> ngay trên luồng gọi và trả về một <code>Future</code> lỗi, khiến chế độ fire-and-forget nuốt im lặng lỗi gói tin quá cỡ!</li>
  <li><strong>Lệch cặp Serializer/Deserializer là lỗi âm thầm nguy hiểm nhất:</strong> Khi Producer ghi số <code>82242</code> bằng 4 byte nhị phân Big-Endian (<code>00014142</code>), broker vẫn vui vẻ lưu ở <code>offset=3</code>. Sang tới Consumer đọc bằng UTF-8, nó biến thành chuỗi rác <code>"&#92;u0000&#92;u0001AB"</code> — làm hỏng ngầm mọi phép tra cứu khoá hay gom nhóm phía sau!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng tuần tự hoá gốc của Java (<code>ObjectOutputStream</code>) hoặc nhét tệp lớn (ảnh, PDF) vào bản ghi Kafka.</strong> Thứ nhất, TUYỆT ĐỐI không cài Serializer Kafka bằng cơ chế <code>Serializable</code> / <code>ObjectOutputStream</code> có sẵn của Java: nó trói chặt cả hai đầu vào đúng cùng phiên bản class Java, chặn hoàn toàn dịch vụ Node.js/Python/Go đọc chung topic, và mở toang lỗ hổng thực thi mã từ xa (deserialization gadget attack — đã mổ xẻ ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Java Core 5.2</a> và đo trực tiếp ở <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5</a>). Thứ hai, KHÔNG nhồi tệp nhị phân lớn (ảnh, video, PDF) vào sự kiện Kafka: hãy đẩy tệp lên kho lưu trữ đối tượng (như Cloudflare R2 trên cuongthai.com hoặc AWS S3) rồi chỉ gửi <strong>siêu dữ liệu gọn + đường dẫn/khoá tệp</strong> qua Kafka (mẫu Claim-Check — gửi phiếu giữ đồ thay vì nhét cả va-li vào thư).</p></div>

<h3>3. Ba chế độ gửi: Bắn rồi quên (Fire-and-Forget), Đồng bộ (Synchronous) và Bất đồng bộ kèm Callback</h3>
<p>Sau khi bản ghi đã được đóng gói thành mảng byte, ứng dụng của bạn xử lý kết quả của lệnh <code>send()</code> theo cách nào? Mọi Kafka Producer đều rơi vào một trong ba chế độ. Hãy hình dung bạn là văn thư trường học cần gửi 30 lá thư thông báo:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Fire-and-Forget (Bắn rồi quên) — bỏ thư xuống bàn rồi quay lưng đi mất</div><div class="lz-nsub">Gọi <code>producer.send(record)</code> rồi phớt lờ <code>Future</code>/<code>Promise</code> trả về và không gắn callback. Hàm gọi trả về nhanh nhất, nhưng nếu broker từ chối hoặc ứng dụng tắt trước khi kịp xả đệm, <strong>sự kiện biến mất không để lại một dòng log lỗi nào</strong>. Hầu như không bao giờ được dùng cho dữ liệu nghiệp vụ (chỉ chấp nhận ở log/chỉ số đo đạc không quan trọng nếu rơi rớt vài dòng).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Synchronous Send (Gửi đồng bộ) — gửi 1 lá, đứng chờ bưu tá giao xong ký nhận rồi mới gửi lá thứ 2</div><div class="lz-nsub">Java: <code>RecordMetadata meta = producer.send(record).get();</code> · Node.js: <code>for (const ev of events) { await producer.send({ topic, messages: [ev] }); }</code>. Bắt lỗi bằng <code>try/catch</code> rất dễ hiểu, <strong>không mất tin im lặng</strong>, nhưng mỗi bản ghi phải trả trọn một vòng trễ mạng (RTT — Round-Trip Time) và triệt tiêu cơ chế gom lô — làm thông lượng tụt thê thảm khi có nhiều tin liên tiếp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Asynchronous Send + Callback (Bất đồng bộ kèm hàm gọi lại / gom lô Promise) — chất đầy khay, nhận biên lai khi xe về</div><div class="lz-nsub">Java: <code>producer.send(record, (meta, ex) -&gt; { ... })</code> · Node.js: gom mảng sự kiện vào một lệnh <code>producer.send({ topic, messages: batch })</code> hoặc điều phối Promise có xử lý lỗi tường minh. Đạt đồng thời <strong>thông lượng cao nhờ gom lô VÀ nắm rõ từng lỗi từ broker</strong>. Luật sống còn: hàm callback phải thật nhẹ và không được chặn (non-blocking) để không làm đơ luồng Sender!</div></div></div>
</div>

<p>Đừng chỉ tin lý thuyết suông — hãy tự chạy và đo cả ba chế độ (cộng thêm cái bẫy chặn trong callback) bằng Demo 2 (<code>chay/kafka-2-1-producer-co-ban/02-mo-phong-ba-che-do-send.mjs</code> — in đủ mã chạy độc lập ngay bên dưới). Mô phỏng gửi <strong>30 sự kiện đặt phòng LabFlow</strong> qua độ trễ mạng giả lập <code>12 ms</code> mỗi vòng, cỡ lô mặc định <code>BATCH_SIZE = 10</code> (dùng cho Chế độ 3 và 4), và cố tình cài lỗi từ broker vào đúng bản ghi <code>BK-207</code>. Để ý một chi tiết thiết kế cố ý trong hàm <code>runMode1FireAndForget</code>: <strong>Chế độ 1 cố tình dùng cỡ lô <code>batchSize: 12, lingerMs: 20</code></strong> để 30 bản ghi đẩy vừa 2 lô đầy (<code>24</code> tin → <code>2</code> request) và còn <code>6</code> tin kẹt lại trong đệm chờ hết <code>lingerMs</code> lúc tiến trình thoát ngang (nếu dùng cỡ lô <code>10</code> thì <code>30 / 10 = 3</code> lô đầy sẽ được <code>send()</code> đẩy đi ngay lập tức, không còn tin nào kẹt trong đệm):</p>

<pre><code class="language-javascript">// chay/kafka-2-1-producer-co-ban/02-mo-phong-ba-che-do-send.mjs
// Mô phỏng 3 chế độ gửi của Kafka Producer:
//   (1) Fire-and-forget (bắn rồi quên + quên flush/close)
//   (2) Send đồng bộ (chờ ACK từng bản ghi một)
//   (3) Send bất đồng bộ kèm Callback + gom lô (RecordAccumulator + Sender)
//   (4) Bẫy: xử lý nặng/chặn ngay bên trong Callback trên luồng Sender
// Chạy: node chay/kafka-2-1-producer-co-ban/02-mo-phong-ba-che-do-send.mjs

import { performance } from 'node:perf_hooks';

const TOTAL_EVENTS = 30;
const NETWORK_RTT_MS = 12; // Độ trễ 1 vòng mạng giả lập tới broker (ms)
const BATCH_SIZE = 10;     // Số bản ghi gom tối đa mỗi lô (mô phỏng batching)
const FAIL_KEY = 'BK-207'; // Giả lập 1 bản ghi bị broker từ chối (vd lỗi tạm thời / hạn ngạch)

const sleep = (ms) =&gt; new Promise((resolve) =&gt; setTimeout(resolve, ms));

// Mô phỏng blocking CPU/I/O trong callback (làm nghẽn luồng Sender)
function busyBlockMs(ms) {
  const end = performance.now() + ms;
  while (performance.now() &lt; end) {
    // cố tình chặn luồng hiện tại
  }
}

class MiniBroker {
  constructor() {
    this.nextOffset = 0;
    this.requestsReceived = 0;
    this.storedCount = 0;
  }

  async appendBatch(batch) {
    this.requestsReceived++;
    await sleep(NETWORK_RTT_MS);
    const results = [];
    for (const item of batch) {
      if (item.key === FAIL_KEY) {
        results.push({ ok: false, error: new Error(&#96;BrokerRejected(&#36;{FAIL_KEY}): mô phỏng lỗi ghi partition 0&#96;) });
      } else {
        const offset = this.nextOffset++;
        this.storedCount++;
        results.push({ ok: true, metadata: { topic: 'labflow.bookings', partition: 0, offset } });
      }
    }
    return results;
  }
}

class MiniAsyncProducer {
  constructor(broker, { batchSize = BATCH_SIZE, lingerMs = 5 } = {}) {
    this.broker = broker;
    this.batchSize = batchSize;
    this.lingerMs = lingerMs;
    this.accumulator = []; // Bộ đệm RecordAccumulator
    this.inFlight = [];
    this.timer = null;
  }

  send(record, callback) {
    this.accumulator.push({ record, callback });
    if (this.accumulator.length &gt;= this.batchSize) {
      this._drainBatch();
    } else if (!this.timer) {
      this.timer = setTimeout(() =&gt; this._drainBatch(), this.lingerMs);
    }
  }

  _drainBatch() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.accumulator.length === 0) return;
    const slice = this.accumulator.splice(0, this.batchSize);
    const p = this.broker.appendBatch(slice.map((x) =&gt; x.record)).then((results) =&gt; {
      for (let i = 0; i &lt; slice.length; i++) {
        const cb = slice[i].callback;
        if (!cb) continue;
        if (results[i].ok) cb(results[i].metadata, null);
        else cb(null, results[i].error);
      }
    });
    this.inFlight.push(p);
  }

  async flushAndClose() {
    while (this.accumulator.length &gt; 0) {
      this._drainBatch();
    }
    await Promise.all(this.inFlight);
    this.inFlight = [];
  }

  // Mô phỏng tiến trình thoát đột ngột KHÔNG gọi flush/close
  crashWithoutClose() {
    if (this.timer) clearTimeout(this.timer);
    const droppedInBuffer = this.accumulator.length;
    this.accumulator = [];
    return droppedInBuffer;
  }
}

function makeEvents(n) {
  return Array.from({ length: n }, (_, i) =&gt; ({
    key: &#96;BK-&#36;{201 + i}&#96;,
    value: JSON.stringify({ bookingId: &#96;BK-&#36;{201 + i}&#96;, room: &#96;LAB-&#36;{(i % 4) + 1}&#96;, action: 'BOOKING_CREATED' }),
  }));
}

async function runMode1FireAndForget(events) {
  const broker = new MiniBroker();
  // Cố ý dùng batchSize: 12, lingerMs: 20 (khác BATCH_SIZE=10 của Chế độ 3)
  // -&gt; 30 bản ghi đẩy 2 lô đầy (24 tin) và còn 6 tin nằm chờ trong buffer
  const producer = new MiniAsyncProducer(broker, { batchSize: 12, lingerMs: 20 });
  const t0 = performance.now();
  for (const ev of events) {
    producer.send(ev, null); // KHÔNG callback, KHÔNG await
  }
  const callerDoneMs = performance.now() - t0;
  // Chờ 2 lô đang bay xong nhưng thoát đột ngột trước khi lingerMs kịp gửi 6 tin cuối
  const droppedInBuffer = producer.crashWithoutClose();
  await Promise.all(producer.inFlight);
  const silentErrors = (events.length - droppedInBuffer) - broker.storedCount;
  console.log('1) Chế độ Fire-and-Forget (cố ý dùng batch=12, linger=20 ms + thoát quên flush/close):');
  console.log(&#96;   - Thời gian hàm gọi trả về    : &#36;{callerDoneMs.toFixed(2)} ms (rất nhanh nhưng đánh lừa)&#96;);
  console.log(&#96;   - Số lượt gửi mạng (requests) : &#36;{broker.requestsReceived}&#96;);
  console.log(&#96;   - Bản ghi tới được broker     : &#36;{broker.storedCount}/&#36;{events.length}&#96;);
  console.log(&#96;   - Mất kẹt trong buffer        : &#36;{droppedInBuffer} (do thoát trước khi flush/close)&#96;);
  console.log(&#96;   - Lỗi broker bị nuốt im lặng  : &#36;{silentErrors} (không ai biết &#36;{FAIL_KEY} đã thất bại)&#92;n&#96;);
}

async function runMode2Sync(events) {
  const broker = new MiniBroker();
  let okCount = 0;
  let errCount = 0;
  const t0 = performance.now();
  for (const ev of events) {
    // Đồng bộ từng bản ghi một: mỗi lần 1 request mạng, chờ xong mới gửi tin kế tiếp
    const [res] = await broker.appendBatch([ev]);
    if (res.ok) okCount++;
    else errCount++;
  }
  const elapsedMs = performance.now() - t0;
  console.log('2) Chế độ Đồng bộ — Synchronous send().get() / await từng bản ghi:');
  console.log(&#96;   - Tổng thời gian              : &#36;{elapsedMs.toFixed(1)} ms (~&#36;{events.length} x &#36;{NETWORK_RTT_MS} ms RTT)&#96;);
  console.log(&#96;   - Số lượt gửi mạng (requests) : &#36;{broker.requestsReceived} (1 tin/request, không gom lô)&#96;);
  console.log(&#96;   - Thành công / Bắt lỗi rõ     : ok=&#36;{okCount}, lỗi bắt được=&#36;{errCount}, mất im lặng=0&#92;n&#96;);
  return elapsedMs;
}

async function runMode3AsyncCallback(events, syncMs) {
  const broker = new MiniBroker();
  const producer = new MiniAsyncProducer(broker, { batchSize: BATCH_SIZE, lingerMs: 5 });
  let okCount = 0;
  let errCount = 0;
  let sampleMeta = null;
  let caughtErrMsg = '';
  const t0 = performance.now();
  for (const ev of events) {
    producer.send(ev, (meta, err) =&gt; {
      if (err) {
        errCount++;
        caughtErrMsg = err.message;
      } else {
        okCount++;
        if (!sampleMeta) sampleMeta = meta;
      }
    });
  }
  await producer.flushAndClose();
  const elapsedMs = performance.now() - t0;
  console.log('3) Chế độ Bất đồng bộ kèm Callback — Async send(rec, cb) + flush/close:');
  console.log(&#96;   - Tổng thời gian              : &#36;{elapsedMs.toFixed(1)} ms (nhanh hơn đồng bộ &#36;{(syncMs / elapsedMs).toFixed(1)}x)&#96;);
  console.log(&#96;   - Số lượt gửi mạng (requests) : &#36;{broker.requestsReceived} (gom lô &#36;{BATCH_SIZE} tin/request)&#96;);
  console.log(&#96;   - Thành công / Bắt lỗi rõ     : ok=&#36;{okCount}, lỗi bắt được=&#36;{errCount}, mất im lặng=0&#96;);
  console.log(&#96;   - Mẫu RecordMetadata nhận về  : topic=&#36;{sampleMeta.topic}, partition=&#36;{sampleMeta.partition}, offset=&#36;{sampleMeta.offset}&#96;);
  console.log(&#96;   - Lỗi bắt qua Callback        : &#36;{caughtErrMsg}&#92;n&#96;);
  return elapsedMs;
}

async function runMode4BlockingCallback(events, asyncFastMs) {
  const broker = new MiniBroker();
  const producer = new MiniAsyncProducer(broker, { batchSize: BATCH_SIZE, lingerMs: 5 });
  let okCount = 0;
  let errCount = 0;
  const t0 = performance.now();
  for (const ev of events) {
    producer.send(ev, (meta, err) =&gt; {
      busyBlockMs(15); // Bẫy: chạy tác vụ chặn 15 ms nối tiếp trên cùng 1 luồng trong mỗi callback
      if (err) errCount++;
      else okCount++;
    });
  }
  await producer.flushAndClose();
  const elapsedMs = performance.now() - t0;
  console.log('4) BẪY — Làm việc nặng/chặn (15 ms/tin) ngay bên trong Callback:');
  console.log(&#96;   - Tổng thời gian              : &#36;{elapsedMs.toFixed(1)} ms (chậm hơn Async sạch &#36;{(elapsedMs / asyncFastMs).toFixed(1)}x)&#96;);
  console.log(&#96;   - Thành công / Bắt lỗi        : ok=&#36;{okCount}, lỗi=&#36;{errCount} (cả 3 lô đã bay trước; 30 x 15 ms chặn nối tiếp trên 1 luồng)&#92;n&#96;);
}

async function main() {
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log(&#96;=== Demo 2: So sánh 3 chế độ send (&#36;{TOTAL_EVENTS} sự kiện LabFlow, RTT giả lập=&#36;{NETWORK_RTT_MS} ms, batch mặc định=&#36;{BATCH_SIZE}) ===&#92;n&#96;);
  const events = makeEvents(TOTAL_EVENTS);
  await runMode1FireAndForget(events);
  const syncMs = await runMode2Sync(events);
  const asyncFastMs = await runMode3AsyncCallback(events, syncMs);
  await runMode4BlockingCallback(events, asyncFastMs);
  console.log('Ghi chú: thời gian đo một lần chạy trên máy soạn (macOS arm64, Node v26.8.1) — máy bạn sẽ khác; số đếm bản ghi &amp; số request là tất định.');
}

main();</code></pre>
<pre><code class="language-bash">node chay/kafka-2-1-producer-co-ban/02-mo-phong-ba-che-do-send.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: So sánh 3 chế độ send (30 sự kiện LabFlow, RTT giả lập=12 ms, batch mặc định=10) ===

1) Chế độ Fire-and-Forget (cố ý dùng batch=12, linger=20 ms + thoát quên flush/close):
   - Thời gian hàm gọi trả về    : 0.15 ms (rất nhanh nhưng đánh lừa)
   - Số lượt gửi mạng (requests) : 2
   - Bản ghi tới được broker     : 23/30
   - Mất kẹt trong buffer        : 6 (do thoát trước khi flush/close)
   - Lỗi broker bị nuốt im lặng  : 1 (không ai biết BK-207 đã thất bại)

2) Chế độ Đồng bộ — Synchronous send().get() / await từng bản ghi:
   - Tổng thời gian              : 391.4 ms (~30 x 12 ms RTT)
   - Số lượt gửi mạng (requests) : 30 (1 tin/request, không gom lô)
   - Thành công / Bắt lỗi rõ     : ok=29, lỗi bắt được=1, mất im lặng=0

3) Chế độ Bất đồng bộ kèm Callback — Async send(rec, cb) + flush/close:
   - Tổng thời gian              : 12.7 ms (nhanh hơn đồng bộ 30.7x)
   - Số lượt gửi mạng (requests) : 3 (gom lô 10 tin/request)
   - Thành công / Bắt lỗi rõ     : ok=29, lỗi bắt được=1, mất im lặng=0
   - Mẫu RecordMetadata nhận về  : topic=labflow.bookings, partition=0, offset=0
   - Lỗi bắt qua Callback        : BrokerRejected(BK-207): mô phỏng lỗi ghi partition 0

4) BẪY — Làm việc nặng/chặn (15 ms/tin) ngay bên trong Callback:
   - Tổng thời gian              : 462.9 ms (chậm hơn Async sạch 36.4x)
   - Thành công / Bắt lỗi        : ok=29, lỗi=1 (cả 3 lô đã bay trước; 30 x 15 ms chặn nối tiếp trên 1 luồng)

Ghi chú: thời gian đo một lần chạy trên máy soạn (macOS arm64, Node v26.8.1) — máy bạn sẽ khác; số đếm bản ghi &amp; số request là tất định.</div>

<p>Nhìn sự chênh lệch rõ mồn một từ một lần chạy thật (đo trên máy soạn: macOS arm64, Node v26.8.1 — thời gian mili-giây có thể dao động nhẹ trên máy bạn, còn toàn bộ số đếm bản ghi và số request là tất định 100%):</p>
<ul>
  <li><strong>Fire-and-Forget trông nhanh kinh khủng (<code>0.15 ms</code>) nhưng làm bốc hơi 7/30 sự kiện trong im lặng:</strong> Nhờ Chế độ 1 cố ý dùng <code>batchSize: 12, lingerMs: 20</code>, 2 lô đầy (<code>24</code> tin) kịp lên đường qua <code>2</code> request trong khi <code>6</code> sự kiện chết kẹt trong bộ đệm RAM lúc tiến trình thoát mà quên <code>flush()/close()</code>, cộng thêm <code>1</code> bản ghi bị broker từ chối (<code>BK-207</code>) bị nuốt sạch không một tiếng động. Chỉ <code>23/30</code> tới đích.</li>
  <li><strong>Gửi đồng bộ an toàn (<code>ok=29, lỗi=1, mất im lặng=0</code>) nhưng chậm (<code>391.4 ms</code>, <code>30</code> lượt mạng):</strong> Vì mỗi tin phải chờ biên nhận của tin trước rồi mới đi, cơ chế gom lô hoàn toàn tê liệt.</li>
  <li><strong>Bất đồng bộ kèm Callback + <code>flush/close</code> thắng cả hai mặt:</strong> Tổng thời gian chỉ <code>12.7 ms</code> (<strong>nhanh hơn đồng bộ 30,7 lần</strong> ở lần chạy này), chỉ tốn <strong>3 lượt mạng</strong> (gom 10 tin/lô và đẩy gối đầu), <strong>0 bản ghi mất im lặng</strong>, nhận đầy đủ <code>RecordMetadata</code> (<code>topic=labflow.bookings, partition=0, offset=0</code>) và bắt gọn lỗi <code>BK-207</code> qua callback! (Nhớ lại Mục 1: "bất đồng bộ" vẫn không có nghĩa là <code>send()</code> chẳng bao giờ chặn — nếu broker chết nên chưa lấy được metadata, hoặc <code>buffer.memory</code> đầy, <code>send(rec, cb)</code> của Java vẫn chặn tối đa <code>max.block.ms</code> = 60 giây rồi báo <code>TimeoutException</code>.)</li>
  <li><strong>Làm việc chặn bên trong Callback làm phình thời gian hoàn tất — và hiểu đúng mô phỏng này chứng minh điều gì:</strong> Đặt một tác vụ chặn <code>15 ms</code> vào mỗi callback kéo tổng thời gian từ <code>12.7 ms</code> lên <code>462.9 ms</code> (<strong>chậm hơn 36,4 lần</strong> so với Async sạch). Nhìn kỹ mã nguồn: trong mô phỏng 30 sự kiện này, cả 3 lô đều đã được đẩy lên đường <em>trước khi</em> callback đầu tiên chạy, nên con số <code>462.9 ms</code> đơn giản chỉ xấp xỉ <code>~12 ms RTT + 30 × 15 ms</code> chạy nối tiếp trên một luồng — tự nó không chứng minh Sender ngừng xả lô 2 và lô 3, và việc nó chậm hơn Chế độ 2 đồng bộ (<code>391.4 ms</code>) chỉ là do ta chọn <code>15 ms</code>/callback lớn hơn RTT <code>12 ms</code>. Còn trên <strong>client Java <code>KafkaProducer</code> thật</strong> (phân tích theo kiến trúc khi tải chạy liên tục), hậu quả còn nặng hơn: vì callback thường chạy trên luồng nền <code>Sender</code> duy nhất, việc chặn trong <code>onCompletion()</code> sẽ làm <code>Sender</code> ngừng xả <em>các lô kế tiếp</em> khỏi <code>RecordAccumulator</code> trên mọi partition, khiến <code>buffer.memory</code> đầy tràn và các luồng gọi <code>send(rec, cb)</code> bị treo tới <code>max.block.ms</code> rồi timeout.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy tác vụ chặn bên trong <code>Callback.onCompletion()</code> của Java, hoặc <code>await producer.send()</code> từng tin một trong vòng lặp Node.js.</strong> Trong <code>KafkaProducer</code> của Java, các hàm callback nhận kết quả từ broker chạy trên <strong>một luồng nền Sender I/O duy nhất</strong>. Nếu bạn gọi cập nhật PostgreSQL chậm, gọi HTTP ngoài hay tính toán nặng ngay trong <code>onCompletion()</code>, luồng duy nhất đó bị giữ chân và ngừng xả các lô tiếp theo cho <em>toàn bộ các partition</em> của producer đó — làm đầy <code>buffer.memory</code> khiến các luồng gọi bị chặn tối đa <code>max.block.ms</code> (mặc định <code>60000 ms</code>) và kéo sập dây chuyền <code>TimeoutException</code> trên cả ứng dụng. Hãy giữ callback thật gọn (ghi log, tăng chỉ số đếm lỗi, hoặc đẩy việc xử lý lỗi sang một thread pool / hàng đợi dự phòng riêng). Còn ở Node.js với <code>KafkaJS</code>, viết <code>await producer.send({ topic, messages: [oneMsg] })</code> trong vòng <code>for</code> biến producer thành chế độ đồng bộ chậm (1 vòng mạng mỗi tin); hãy gom nhiều bản ghi vào mảng <code>messages: [...]</code> trong một lần gọi <code>producer.send()</code> hoặc dùng <code>producer.sendBatch()</code> khi gửi nhiều sự kiện cùng lúc.</p></div>

<h3>4. Lỗi thử lại được (Retriable) và không thử lại được (Non-Retriable) — Callback (và <code>try/catch</code> ở Node.js) phải phân biệt rõ</h3>
<p>Khi việc gửi thất bại, Kafka chia ngoại lệ (exception) thành nhóm thử lại được và không thử lại được (bạn sẽ cấu hình sâu <code>acks=all</code>, cơ chế thử lại và <code>delivery.timeout.ms</code> ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Bài 2.3</a>). Bảng dưới đây mô tả chính xác cơ chế ngoại lệ của <strong>client Java <code>KafkaProducer</code></strong> (xem ngay hộp lưu ý cho <strong>Node.js <code>KafkaJS</code></strong> ở phía dưới):</p>

<table>
  <thead>
    <tr>
      <th>Nhóm lỗi (Java <code>KafkaProducer</code>)</th>
      <th>Ví dụ cụ thể trong Kafka</th>
      <th>Bắn ra ở đâu &amp; bằng cách nào</th>
      <th>Kafka và mã của bạn cần làm gì</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Lỗi phía client ném đồng bộ (Non-Retriable)</strong></td>
      <td><code>SerializationException</code> (lỗi serializer / sai kiểu), <code>InterruptException</code></td>
      <td><strong>Ném đồng bộ ra khỏi <code>send()</code> ngay trên luồng gọi</strong> trước khi vào bộ đệm (Callback <strong>không</strong> được gọi)</td>
      <td>Kafka <strong>không bao giờ</strong> thử lại (thử lại dữ liệu hỏng cũng hỏng hệt vậy). Bắt <code>try/catch</code> quanh <code>send()</code>, kiểm tra đầu vào (validate), ghi log kèm correlation ID, trả HTTP 400 hoặc lưu vào kho lỗi.</td>
    </tr>
    <tr>
      <td><strong><code>ApiException</code> trước bộ đệm (Non-Retriable)</strong></td>
      <td><code>RecordTooLargeException</code> (vượt <code>max.request.size</code>), <code>InvalidTopicException</code></td>
      <td><strong>KHÔNG ném đồng bộ ra khỏi <code>send()</code></strong> — <code>send()</code> bắt lại, trả về <code>Future</code> lỗi và gọi <code>Callback.onCompletion(metadata, ex)</code> <strong>ngay trên luồng gọi</strong> với <code>ex != null</code> và <code>RecordMetadata</code> rỗng chỉ chứa các giá trị <code>-1</code> (luôn kiểm <code>exception != null</code>, không kiểm <code>metadata == null</code>)</td>
      <td>Vì không ném đồng bộ nên <strong>fire-and-forget sẽ nuốt im lặng lỗi này!</strong> Luôn gắn Callback hoặc kiểm <code>Future</code>, kiểm kích thước payload trước khi gửi và đẩy tệp lớn lên R2/S3.</td>
    </tr>
    <tr>
      <td><strong>Lỗi hết hạn chờ trong <code>send()</code> (<code>max.block.ms</code>)</strong></td>
      <td><code>TimeoutException</code> khi chưa lấy được metadata (broker chết) hoặc <code>buffer.memory</code> đầy</td>
      <td>Chặn luồng gọi tối đa <code>max.block.ms</code> (mặc định <code>60000 ms</code>, tách riêng khỏi <code>delivery.timeout.ms</code>), rồi trả <code>Future</code> lỗi và gọi <code>Callback</code> <strong>ngay trên luồng gọi</strong></td>
      <td>Đặt <code>max.block.ms</code> vừa ngân sách độ trễ API, kiểm vì sao broker mất kết nối hoặc Sender bị ứ, và tách ghi quan trọng qua Outbox.</td>
    </tr>
    <tr>
      <td><strong>Lỗi mạng / Broker thử lại được (Retriable)</strong></td>
      <td><code>NotLeaderOrFollowerException</code> (đang bầu leader mới), <code>NetworkException</code>, rớt kết nối tạm thời</td>
      <td><strong>Luồng nền Sender</strong> (chỉ gọi tới Callback nếu đã thử lại hết hạn <code>delivery.timeout.ms</code> mà vẫn trượt)</td>
      <td>Kafka tự thử lại âm thầm (<code>retries</code> mặc định <code>2147483647</code> nhưng bị chặn trần bởi <code>delivery.timeout.ms=120000</code> ở Kafka 4.x). Nếu callback vẫn nhận lỗi nghĩa là hết thời gian cứu — cần bắn cảnh báo, ghi bảng dự phòng/outbox hoặc báo lỗi cho caller.</td>
    </tr>
    <tr>
      <td><strong>Lỗi cấu hình / Quyền từ Broker (Broker Non-Retriable)</strong></td>
      <td><code>TopicAuthorizationException</code> (bị chặn quyền ACL), <code>InvalidRequiredAcksException</code></td>
      <td><strong>Luồng nền Sender → Callback / Future</strong> ngay khi broker từ chối</td>
      <td>Thử lại không bao giờ tự cấp được quyền ACL hay sửa cấu hình sai. Bắn cảnh báo trực chiến ngay và rà soát quyền/cấu hình (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Lưu ý riêng cho Node.js (<code>KafkaJS</code>):</strong> Bảng retry phía trên (<code>retries=2147483647</code>, <code>delivery.timeout.ms=120000</code>, callback trên luồng Sender) chỉ áp dụng cho client Java. <code>KafkaJS</code> <strong>không có</strong> tham số <code>delivery.timeout.ms</code>; cơ chế thử lại được cấu hình qua <code>retry: { retries, initialRetryTime, ... }</code> với <strong>mặc định hữu hạn</strong> (xem tài liệu chính thức KafkaJS để kiểm giá trị mặc định của bản bạn dùng), và lỗi cuối cùng được nhận bằng <code>try/catch</code> quanh <code>await producer.send(...)</code> (hoặc <code>.catch()</code> trên <code>Promise</code> trả về).</p></div>

<h3>5. Producer đầu tiên bằng Java — mô phỏng chạy thật bằng JDK 21 + mã <code>KafkaProducer</code> chuẩn</h3>
<p>Để tự mắt <em>nhìn thấy</em> ranh giới giữa luồng gọi (<code>main</code>) và luồng nền Sender (<code>kafka-producer-network-thread</code>) ngay trên máy mình mà chưa cần bật cụm broker, hãy chạy Demo 3 (<code>chay/kafka-2-1-producer-co-ban/03-mo-phong-java-producer.java</code> — in đủ mã chạy độc lập ngay bên dưới) bằng JDK 21 (Java 21 cho phép chạy trực tiếp một tệp <code>.java</code> độc lập, không cần tệp jar ngoài):</p>

<pre><code class="language-java">// chay/kafka-2-1-producer-co-ban/03-mo-phong-java-producer.java
// Mô phỏng bằng Java 21 thuần (không cần jar ngoài) mô hình API chính thức của KafkaProducer:
// Serializer&lt;T&gt;, ProducerRecord&lt;K,V&gt;, RecordMetadata, Callback, luồng nền Sender và try-with-resources.
// Chạy bằng JDK 21+: java chay/kafka-2-1-producer-co-ban/03-mo-phong-java-producer.java

import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

public class MoPhongJavaProducer {

    // 1) Hợp đồng Serializer&lt;T&gt; giống org.apache.kafka.common.serialization.Serializer
    interface MiniSerializer&lt;T&gt; {
        byte[] serialize(String topic, T data);
    }

    static class SerializationException extends RuntimeException {
        SerializationException(String msg) { super(msg); }
    }

    record LabBookingEvent(String bookingId, String room, String status) {}

    static class StringSerializer implements MiniSerializer&lt;String&gt; {
        @Override
        public byte[] serialize(String topic, String data) {
            return data == null ? null : data.getBytes(StandardCharsets.UTF_8);
        }
    }

    static class LabBookingJsonSerializer implements MiniSerializer&lt;LabBookingEvent&gt; {
        @Override
        public byte[] serialize(String topic, LabBookingEvent data) {
            if (data == null || data.bookingId() == null || data.bookingId().isBlank()) {
                throw new SerializationException("bookingId khong duoc rong khi tuan tu hoa");
            }
            String json = "{&#92;"bookingId&#92;":&#92;"" + data.bookingId()
                    + "&#92;",&#92;"room&#92;":&#92;"" + data.room()
                    + "&#92;",&#92;"status&#92;":&#92;"" + data.status() + "&#92;"}";
            return json.getBytes(StandardCharsets.UTF_8);
        }
    }

    // 2) ProducerRecord&lt;K,V&gt;, RecordMetadata và Callback
    record MiniProducerRecord&lt;K, V&gt;(String topic, K key, V value) {}

    record MiniRecordMetadata(String topic, int partition, long offset, int keyBytes, int valueBytes) {}

    @FunctionalInterface
    interface MiniCallback {
        void onCompletion(MiniRecordMetadata metadata, Exception exception);
    }

    // 3) MiniKafkaProducer với luồng nền Sender riêng biệt (implements AutoCloseable)
    static class MiniKafkaProducer&lt;K, V&gt; implements AutoCloseable {
        private final MiniSerializer&lt;K&gt; keySerializer;
        private final MiniSerializer&lt;V&gt; valueSerializer;
        private final ExecutorService senderThread;
        private final AtomicLong nextOffset = new AtomicLong(0);
        private final AtomicInteger ackedCount = new AtomicInteger(0);

        MiniKafkaProducer(MiniSerializer&lt;K&gt; keySer, MiniSerializer&lt;V&gt; valSer) {
            this.keySerializer = keySer;
            this.valueSerializer = valSer;
            this.senderThread = Executors.newSingleThreadExecutor(r -&gt; {
                Thread t = new Thread(r, "kafka-producer-network-thread");
                return t;
            });
        }

        public Future&lt;MiniRecordMetadata&gt; send(MiniProducerRecord&lt;K, V&gt; record) {
            return send(record, null);
        }

        public Future&lt;MiniRecordMetadata&gt; send(MiniProducerRecord&lt;K, V&gt; record, MiniCallback callback) {
            // Bước 1: Chạy Serializer NGAY trên luồng gọi (main) trước khi vào bộ đệm
            byte[] kb = keySerializer.serialize(record.topic(), record.key());
            byte[] vb = valueSerializer.serialize(record.topic(), record.value());

            // Bước 2: Đẩy mảng byte sang luồng nền Sender (mô phỏng RecordAccumulator -&gt; Sender)
            return senderThread.submit(() -&gt; {
                Thread.sleep(10); // Mô phỏng độ trễ mạng 10 ms
                if ("BK-ERR".equals(record.key())) {
                    Exception ex = new RuntimeException("BrokerNotAvailable: mo phong loi tu broker");
                    // Client Java thật truyền RecordMetadata rỗng với các giá trị -1 (không truyền null)
                    MiniRecordMetadata emptyMeta = new MiniRecordMetadata(record.topic(), -1, -1, -1, -1);
                    if (callback != null) callback.onCompletion(emptyMeta, ex);
                    throw ex;
                }
                long offset = nextOffset.getAndIncrement();
                ackedCount.incrementAndGet();
                MiniRecordMetadata meta = new MiniRecordMetadata(
                        record.topic(), 0, offset,
                        kb == null ? 0 : kb.length,
                        vb == null ? 0 : vb.length
                );
                if (callback != null) callback.onCompletion(meta, null);
                return meta;
            });
        }

        public int getAckedCount() {
            return ackedCount.get();
        }

        @Override
        public void close() {
            // close() rút cạn toàn bộ bản ghi đang chờ trước khi dừng luồng Sender
            senderThread.shutdown();
            try {
                senderThread.awaitTermination(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("[MÔ PHỎNG — không phải Kafka thật]");
        System.out.println("=== Demo 3: Mô phỏng Java KafkaProducer (Serializer, Future.get, Callback &amp; luồng Sender) ===&#92;n");
        System.out.println("Luồng ứng dụng gọi send(): " + Thread.currentThread().getName() + "&#92;n");

        AtomicInteger cbOk = new AtomicInteger(0);
        AtomicInteger cbErr = new AtomicInteger(0);

        // Dùng try-with-resources để đảm bảo close() tự flush hết bộ đệm khi thoát
        try (var producer = new MiniKafkaProducer&lt;&gt;(new StringSerializer(), new LabBookingJsonSerializer())) {
            // A) Gửi đồng bộ bằng Future.get()
            System.out.println("1) Gửi đồng bộ — producer.send(record).get():");
            var syncRec = new MiniProducerRecord&lt;&gt;("labflow.bookings", "BK-301",
                    new LabBookingEvent("BK-301", "LAB-A301", "BOOKING_CREATED"));
            MiniRecordMetadata syncMeta = producer.send(syncRec).get();
            System.out.printf("   [SYNC OK] topic=%s | partition=%d | offset=%d | keyBytes=%d B | valueBytes=%d B%n%n",
                    syncMeta.topic(), syncMeta.partition(), syncMeta.offset(), syncMeta.keyBytes(), syncMeta.valueBytes());

            // B) Gửi bất đồng bộ kèm Callback — quan sát tên luồng chạy Callback!
            System.out.println("2) Gửi bất đồng bộ kèm Callback — producer.send(record, callback):");
            List&lt;MiniProducerRecord&lt;String, LabBookingEvent&gt;&gt; asyncBatch = List.of(
                    new MiniProducerRecord&lt;&gt;("labflow.bookings", "BK-302", new LabBookingEvent("BK-302", "LAB-B204", "BOOKING_APPROVED")),
                    new MiniProducerRecord&lt;&gt;("labflow.bookings", "BK-ERR", new LabBookingEvent("BK-ERR", "LAB-C105", "BOOKING_CREATED")),
                    new MiniProducerRecord&lt;&gt;("labflow.bookings", "BK-303", new LabBookingEvent("BK-303", "LAB-A301", "BOOKING_CHECKED_IN"))
            );

            for (var rec : asyncBatch) {
                producer.send(rec, (meta, ex) -&gt; {
                    String threadName = Thread.currentThread().getName();
                    if (ex != null) { // Luôn kiểm ex != null, không kiểm meta == null (client thật trả metadata -1)
                        cbErr.incrementAndGet();
                        System.out.printf("   [CALLBACK ERR] thread=%s | key=%s | meta.offset=%d | lỗi=%s%n",
                                threadName, rec.key(), meta.offset(), ex.getMessage());
                    } else {
                        cbOk.incrementAndGet();
                        System.out.printf("   [CALLBACK OK ] thread=%s | key=%s -&gt; offset=%d (%d B)%n",
                                threadName, rec.key(), meta.offset(), meta.valueBytes());
                    }
                });
            }
            System.out.println("   (Luồng " + Thread.currentThread().getName() + " đã nộp xong 3 bản ghi mà KHÔNG chờ broker!)");

            // C) Lỗi Serializer xảy ra NGAY trên luồng main
            System.out.println("&#92;n3) Lỗi Serializer xảy ra đồng bộ ngay trên luồng gọi (trước khi vào bộ đệm):");
            try {
                var badRec = new MiniProducerRecord&lt;&gt;("labflow.bookings", "BK-304",
                        new LabBookingEvent("", "LAB-A301", "BOOKING_CREATED"));
                producer.send(badRec, (m, ex) -&gt; {});
            } catch (SerializationException ex) {
                System.out.println("   [CAUGHT ON " + Thread.currentThread().getName() + "] " + ex.getClass().getSimpleName() + ": " + ex.getMessage());
            }
        } // &lt;--- Tự gọi producer.close() tại đây, chờ toàn bộ 3 bản ghi bất đồng bộ xong sạch

        System.out.println("&#92;n4) Tổng kết sau khi try-with-resources gọi close() (đã flush sạch):");
        System.out.printf("   - Callback thành công=%d | Callback bắt lỗi=%d | Tổng bản ghi đã ACK=%d (1 sync + %d async)%n",
                cbOk.get(), cbErr.get(), 1 + cbOk.get(), cbOk.get());
    }
}</code></pre>
<pre><code class="language-bash">java chay/kafka-2-1-producer-co-ban/03-mo-phong-java-producer.java</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: Mô phỏng Java KafkaProducer (Serializer, Future.get, Callback &amp; luồng Sender) ===

Luồng ứng dụng gọi send(): main

1) Gửi đồng bộ — producer.send(record).get():
   [SYNC OK] topic=labflow.bookings | partition=0 | offset=0 | keyBytes=6 B | valueBytes=67 B

2) Gửi bất đồng bộ kèm Callback — producer.send(record, callback):
   (Luồng main đã nộp xong 3 bản ghi mà KHÔNG chờ broker!)

3) Lỗi Serializer xảy ra đồng bộ ngay trên luồng gọi (trước khi vào bộ đệm):
   [CAUGHT ON main] SerializationException: bookingId khong duoc rong khi tuan tu hoa
   [CALLBACK OK ] thread=kafka-producer-network-thread | key=BK-302 -&gt; offset=1 (68 B)
   [CALLBACK ERR] thread=kafka-producer-network-thread | key=BK-ERR | meta.offset=-1 | lỗi=BrokerNotAvailable: mo phong loi tu broker
   [CALLBACK OK ] thread=kafka-producer-network-thread | key=BK-303 -&gt; offset=2 (70 B)

4) Tổng kết sau khi try-with-resources gọi close() (đã flush sạch):
   - Callback thành công=2 | Callback bắt lỗi=1 | Tổng bản ghi đã ACK=3 (1 sync + 2 async)</div>

<p>Hãy để ý kỹ dòng xen kẽ ở mục 3 của output: luồng <code>main</code> nộp vèo 3 bản ghi bất đồng bộ xong đi thẳng xuống dưới bắt lỗi <code>SerializationException</code> ngay trên <strong><code>main</code></strong>, rồi lập tức rời khối <code>try-with-resources</code> và bước vào <code>close()</code>. Trong lúc đó, ba hàm callback lần lượt chạy trên luồng nền <strong><code>kafka-producer-network-thread</code></strong> (sau độ trễ giả lập <code>10 ms</code> mỗi bản ghi) <strong>trong khi <code>close()</code> đang chờ</strong> toàn bộ các bản ghi hoàn tất sạch sẽ!</p>

<p>Giờ đây là <strong>mã client Java Apache Kafka 4.x thật</strong> (thư viện <code>org.apache.kafka:kafka-clients</code>) để bạn chạy thẳng vào broker Docker Compose Kafka 4.4.0 dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> <em>(đoạn này không chạy trong bài — cần broker Kafka ở máy bạn và thư viện Maven/Gradle <code>org.apache.kafka:kafka-clients</code>; hành vi nội bộ tương đương đã chạy ở Demo 3 phía trên)</em>:</p>

<pre><code class="language-java"><span class="tok-comment">// Mã client Java Apache Kafka thật (org.apache.kafka:kafka-clients)</span>
<span class="tok-comment">// Không chạy trong bài — chạy trên máy bạn với broker Kafka 4.4.0 dựng ở Bài 0.2</span>
import org.apache.kafka.clients.producer.*;
import org.apache.kafka.common.serialization.StringSerializer;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Properties;

public class LabFlowJavaProducer {
    public static void main(String[] args) throws Exception {
        Properties props = new Properties();
        props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
        props.put(ProducerConfig.CLIENT_ID_CONFIG, "labflow-booking-service");
        props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
        props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
        <span class="tok-comment">// Lưu ý: ở Kafka 4.x, acks=all và enable.idempotence=true ĐÃ LÀ mặc định (từ 3.0 / KIP-679),</span>
        <span class="tok-comment">// còn linger.ms mặc định là 5 ms (từ 4.0 / KIP-1030).</span>

        <span class="tok-comment">// Trong dịch vụ thật, chỉ giữ MỘT thực thể KafkaProducer dùng chung (an toàn đa luồng — singleton bean),</span>
        <span class="tok-comment">// và chỉ gọi close(Duration.ofSeconds(10)) khi ứng dụng tắt.</span>
        try (KafkaProducer&lt;String, String&gt; producer = new KafkaProducer&lt;&gt;(props)) {

            <span class="tok-comment">// A) Gửi đồng bộ (chặn cho tới khi broker ACK — chỉ dùng khi luồng gọi BẮT BUỘC phải chờ offset)</span>
            String payload1 = "{&#92;"bookingId&#92;":&#92;"BK-301&#92;",&#92;"room&#92;":&#92;"LAB-A301&#92;",&#92;"action&#92;":&#92;"BOOKING_CREATED&#92;"}";
            ProducerRecord&lt;String, String&gt; syncRec =
                    new ProducerRecord&lt;&gt;("labflow.bookings", "BK-301", payload1);
            syncRec.headers().add("event-version", "1".getBytes(StandardCharsets.UTF_8));

            RecordMetadata meta = producer.send(syncRec).get();
            System.out.printf("Sync ACK -&gt; topic=%s partition=%d offset=%d%n",
                    meta.topic(), meta.partition(), meta.offset());

            <span class="tok-comment">// B) Gửi bất đồng bộ kèm Callback (mặc định khuyến nghị: vừa thông lượng cao vừa bắt đủ lỗi)</span>
            String payload2 = "{&#92;"bookingId&#92;":&#92;"BK-302&#92;",&#92;"room&#92;":&#92;"LAB-B204&#92;",&#92;"action&#92;":&#92;"BOOKING_APPROVED&#92;"}";
            ProducerRecord&lt;String, String&gt; asyncRec =
                    new ProducerRecord&lt;&gt;("labflow.bookings", "BK-302", payload2);

            producer.send(asyncRec, (recordMetadata, exception) -&gt; {
                if (exception != null) {
                    <span class="tok-comment">// Giữ callback không chặn! Ghi log + tăng chỉ số lỗi / đẩy sang hàng đợi dự phòng</span>
                    System.err.printf("Gửi thất bại cho key=%s: %s%n", asyncRec.key(), exception.getMessage());
                } else {
                    System.out.printf("Async ACK -&gt; partition=%d offset=%d timestamp=%d%n",
                            recordMetadata.partition(), recordMetadata.offset(), recordMetadata.timestamp());
                }
            });

            <span class="tok-comment">// flush() chờ toàn bộ bản ghi trong đệm gửi xong; try-with-resources cũng tự gọi close()</span>
            producer.flush();
        }
    }
}</code></pre>

<p>Khi chạy đoạn mã này vào broker Kafka 4.4.0 trên máy bạn, đối tượng <code>RecordMetadata</code> sẽ trả về chính xác các trường <code>topic</code>, <code>partition</code>, <code>offset</code> được cấp phát và <code>timestamp</code>; bạn có thể kiểm tra ngay bằng <code>kafka-console-consumer.sh</code> hoặc Kafka UI ở Bài 0.2. (Trong ứng dụng Spring Boot, bạn sẽ bọc phần này gọn gàng bằng <code>KafkaTemplate</code> và <code>CompletableFuture</code> ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>; nếu muốn ôn lại cách ghép chuỗi <code>CompletableFuture</code>, đọc thêm <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">Java Core 9.3</a>.)</p>

<h3>6. Producer đầu tiên bằng Node.js — mã <code>KafkaJS</code> thật và điểm khác biệt cốt lõi so với Java</h3>
<p>Nếu bạn theo hướng Node.js (Express + TypeScript), hãy nắm thật chắc một khác biệt kiến trúc tinh tế giữa <code>KafkaProducer</code> của Java và <code>KafkaJS</code> (<code>kafka.js.org</code>) của Node.js:</p>
<ul>
  <li><strong>Java <code>KafkaProducer</code></strong> sở hữu một <strong>luồng nền Sender + bộ đệm RecordAccumulator</strong> chạy độc lập. Ngay cả khi bạn gọi <code>send(mộtBảnGhi, callback)</code> 100 lần trong vòng lặp, Java vẫn tự động gom lô theo từng partition ở phía sau.</li>
  <li><strong>Node.js <code>KafkaJS</code></strong> viết bằng JavaScript thuần chạy trên Event Loop đơn luồng của Node — nó <strong>không</strong> có luồng nền tự động gom nhiều lời gọi <code>send()</code> rời rạc theo <code>linger.ms</code>. Nếu bạn viết <code>await producer.send({ topic, messages: [mộtTin] })</code> 30 lần trong vòng <code>for</code>, chương trình sẽ bắn ra đúng <strong>30 lượt mạng nối tiếp nhau</strong>! Muốn gom lô hiệu quả trong KafkaJS, bạn phải truyền <strong>một mảng nhiều tin</strong> vào cùng một lệnh <code>producer.send({ topic, messages: [...] })</code> (hoặc <code>producer.sendBatch(...)</code> khi gửi nhiều topic).</li>
  <li><strong>Lựa chọn thay thế cho hệ Node.js tải nặng:</strong> Trước khi chọn thư viện Kafka cho dự án Node.js mới, bạn nên kiểm tra hoạt động bảo trì gần đây của KafkaJS trên GitHub/npm; Confluent cũng phát triển thư viện chính thức <code>@confluentinc/kafka-javascript</code> (bọc lõi C/C++ <code>librdkafka</code> nhưng giữ API tương thích kiểu KafkaJS — xem README chính thức trên GitHub), mang lại bộ đệm nền và luồng Sender gốc tương tự client Java.</li>
</ul>

<p>Dưới đây là <strong>mã producer Node.js <code>KafkaJS</code> thật</strong> để bạn chạy trực tiếp vào broker Docker Compose Kafka 4.4.0 dựng ở Bài 0.2 <em>(đoạn này không chạy trong bài — cần <code>npm install kafkajs</code> và broker Kafka đang chạy ở máy bạn; hành vi tuần tự hoá, gom lô và bắt lỗi tương đương đã chạy ở Demo 1 và Demo 2 phía trên)</em>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Mã producer Node.js KafkaJS thật (chạy trên máy bạn tới localhost:9092 dựng ở Bài 0.2)</span>
<span class="tok-comment">// Không chạy trong bài — cần broker cục bộ + gói npm "kafkajs"</span>
import { Kafka, Partitioners } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-booking-api',
  brokers: ['localhost:9092'],
});

<span class="tok-comment">// Dùng chung MỘT producer đã connect cho toàn bộ app Express/Node (tuyệt đối không tạo mới mỗi HTTP request)</span>
const producer = kafka.producer({
  createPartitioner: Partitioners.DefaultPartitioner, <span class="tok-comment">// Mặc định KafkaJS 2.x (murmur2 khớp client Java)</span>
  <span class="tok-comment">// CẢNH BÁO: tài liệu KafkaJS ghi idempotent: true là tính năng EXPERIMENTAL, kèm ràng buộc về acks (-1),</span>
  <span class="tok-comment">// số lần retry và maxInFlightRequests — hãy đọc kỹ tài liệu KafkaJS trước khi bật (khác mặc định GA của Java).</span>
  <span class="tok-comment">// idempotent: true,</span>
});

<span class="tok-comment">// Theo dõi mọi Promise send() đang bay vì disconnect() của KafkaJS KHÔNG phải là flush()</span>
const inFlightSends = new Set();
let isShuttingDown = false;

function sendTracked(payload) {
  if (isShuttingDown) {
    return Promise.reject(new Error('Producer is shutting down — rejecting new requests'));
  }
  const p = producer.send(payload);
  inFlightSends.add(p);
  <span class="tok-comment">// finally() trả về một Promise mới cũng reject khi p lỗi; gắn .catch() rỗng để tránh unhandledRejection</span>
  <span class="tok-comment">// làm sập tiến trình Node.js, đồng thời vẫn return p để nơi gọi bắt được lỗi bình thường.</span>
  p.finally(() =&gt; inFlightSends.delete(p)).catch(() =&gt; {});
  return p;
}

async function main() {
  await producer.connect();

  <span class="tok-comment">// A) Gửi đơn lẻ (chờ broker ACK — trả về mảng RecordMetadata)</span>
  const singleMeta = await sendTracked({
    topic: 'labflow.bookings',
    acks: -1, <span class="tok-comment">// -1 tương đương acks=all trong KafkaJS</span>
    messages: [
      {
        key: 'BK-401', <span class="tok-comment">// String tự động chuyển sang Buffer UTF-8</span>
        value: JSON.stringify({ bookingId: 'BK-401', room: 'LAB-A301', action: 'BOOKING_CREATED' }),
        headers: { 'event-version': '1', 'source-service': 'booking-api' },
      },
    ],
  });
  console.log('Single ACK metadata:', singleMeta);

  <span class="tok-comment">// B) Gửi gom lô (khuyến nghị khi gửi nhiều tin: 1 lượt mạng thay vì N vòng await nối tiếp)</span>
  const batchMeta = await sendTracked({
    topic: 'labflow.bookings',
    acks: -1,
    messages: [
      { key: 'BK-402', value: JSON.stringify({ bookingId: 'BK-402', room: 'LAB-B204', action: 'BOOKING_CREATED' }) },
      { key: 'BK-403', value: JSON.stringify({ bookingId: 'BK-403', room: 'LAB-C105', action: 'BOOKING_CREATED' }) },
    ],
  });
  console.log('Batch ACK metadata:', batchMeta);
}

<span class="tok-comment">// Tắt có kiểm soát: disconnect() của KafkaJS KHÔNG phải flush() và không tự chờ các send() đang bay xong.</span>
<span class="tok-comment">// Phải ngừng nhận request mới, await hết mọi Promise send() còn treo, rồi MỚI gọi disconnect().</span>
async function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(&#96;Nhận &#36;{signal}: ngừng nhận request mới, đang chờ &#36;{inFlightSends.size} lệnh send() hoàn tất...&#96;);
  await Promise.allSettled([...inFlightSends]);
  await producer.disconnect();
  process.exit(0);
}
process.on('SIGINT', () =&gt; shutdown('SIGINT'));
process.on('SIGTERM', () =&gt; shutdown('SIGTERM'));

main()
  .catch((err) =&gt; {
    console.error('Producer gặp lỗi:', err);
    process.exitCode = 1;
  })
  .finally(async () =&gt; {
    isShuttingDown = true;
    await Promise.allSettled([...inFlightSends]);
    await producer.disconnect();
  });</code></pre>

<div class="callout warn"><p><strong>Hai điểm sống còn với KafkaJS trước khi đưa lên production:</strong> (1) Khác với <code>KafkaProducer</code> của Java (nơi <code>enable.idempotence=true</code> đã ổn định và là mặc định từ Kafka 3.0), tài liệu chính thức của KafkaJS ghi rõ producer <code>idempotent: true</code> là tính năng <strong>EXPERIMENTAL</strong> (thử nghiệm), đi kèm ràng buộc chặt về <code>acks</code> (<code>-1</code>), retry và số request đang bay (<code>maxInFlightRequests</code>) — hãy đọc kỹ tài liệu KafkaJS trước khi bật thay vì mặc định coi nó ngang hàng với Java (hoặc cân nhắc <code>@confluentinc/kafka-javascript</code> nếu cần idempotent gốc ổn định). (2) <code>producer.disconnect()</code> <strong>không</strong> phải là <code>flush()</code>: nó không bảo đảm chờ các lệnh <code>send()</code> đang bay chạy xong, nên khi tắt có kiểm soát bạn phải ngừng nhận request mới, <code>await Promise.allSettled(...)</code> toàn bộ các Promise <code>send()</code> còn treo, rồi mới gọi <code>disconnect()</code>.</p></div>

<p>Khi chạy trên máy bạn với broker thật, hàm <code>producer.send()</code> trả về mảng các đối tượng siêu dữ liệu chứa các trường <code>topicName</code>, <code>partition</code>, <code>errorCode</code> và <code>baseOffset</code> (bạn sẽ tích hợp hoàn chỉnh với Express TypeScript và tắt êm ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>). Đặt ba client Java và Node.js cạnh nhau để thấy rõ khác biệt:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Java <code>kafka-clients</code> (<code>KafkaProducer</code>)</th>
      <th>Node.js <code>KafkaJS</code></th>
      <th>Node.js <code>@confluentinc/kafka-javascript</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Mô hình luồng &amp; gom lô</td>
      <td>Có luồng nền <code>Sender</code> riêng + <code>RecordAccumulator</code> (tự gom lô theo <code>batch.size</code> / <code>linger.ms</code>)</td>
      <td>JavaScript thuần trên Event Loop; gom lô bằng cách truyền mảng vào <code>messages: [...]</code> hoặc <code>sendBatch()</code></td>
      <td>Bọc lõi C++ <code>librdkafka</code> có bộ đệm và luồng Sender gốc + API tương thích KafkaJS</td>
    </tr>
    <tr>
      <td>Tuần tự hoá (Serializer)</td>
      <td>Cắm lớp <code>Serializer&lt;T&gt;</code> qua <code>key.serializer</code>, <code>value.serializer</code></td>
      <td>Truyền thẳng <code>string</code> (UTF-8) hoặc <code>Buffer</code> (tự gọi <code>JSON.stringify</code> / thư viện schema trước <code>send()</code>)</td>
      <td>Truyền thẳng <code>string</code> hoặc <code>Buffer</code> (kèm gói serializer Avro/Protobuf khi cần)</td>
    </tr>
    <tr>
      <td>API kết quả bất đồng bộ</td>
      <td><code>Future&lt;RecordMetadata&gt;</code> + <code>Callback(meta, ex)</code> chạy trên luồng Sender</td>
      <td><code>Promise&lt;RecordMetadata[]&gt;</code> qua <code>async/await</code> hoặc <code>.then/.catch</code></td>
      <td>Hỗ trợ cả Callback lẫn Promise kiểu KafkaJS</td>
    </tr>
    <tr>
      <td>Vòng đời thực thể</td>
      <td>MỘT thực thể singleton an toàn đa luồng cho cả app; gọi <code>flush()</code> + <code>close(Duration)</code> khi tắt</td>
      <td>MỘT thực thể đã <code>connect()</code> cho cả app; khi nhận <code>SIGINT</code>/<code>SIGTERM</code> phải ngừng nhận request mới, <code>await</code> mọi Promise <code>send()</code> còn treo (vd <code>Promise.allSettled</code>), rồi mới gọi <code>disconnect()</code> (<code>disconnect()</code> không phải <code>flush()</code>)</td>
      <td>MỘT thực thể dùng chung; gọi <code>flush()</code> + <code>disconnect()</code> khi tắt</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — khởi tạo mới <code>KafkaProducer</code> (hoặc gọi <code>producer.connect()</code> rồi <code>disconnect()</code>) bên trong từng route HTTP.</strong> Mỗi producer mới tạo sẽ mở kết nối TCP mới, tải siêu dữ liệu cụm cho toàn bộ topic/partition, cấp phát bộ đệm RAM nội bộ (trong Java, <code>buffer.memory</code> mặc định tới 32 MiB!) và dựng thêm một luồng nền Sender. Chỉ cần 50 request/giây, tạo producer theo từng request sẽ gây tăng vọt độ trễ, cạn cổng mạng / file descriptor và rò rỉ bộ nhớ dẫn tới OOM (hết RAM bị hệ điều hành giết). Hãy luôn khởi tạo <strong>đúng MỘT producer dùng chung lúc khởi động ứng dụng</strong>, tái sử dụng an toàn qua mọi request, và chỉ đóng/ngắt kết nối khi ứng dụng tắt êm.</p></div>

<h3>7. Câu hỏi "nếu… thì sao", bài học sự cố thật và góc nhìn kẻ xấu</h3>
<p>Hãy thử kiểm độ chắc kiến thức của bạn qua bốn tình huống <strong>"nếu… thì sao"</strong> gặp hằng ngày khi đi làm:</p>
<ul>
  <li><strong>Nếu Kubernetes gửi <code>SIGTERM</code> khi deploy bản mới — khác gì với việc ứng dụng chết đột ngột do <code>SIGKILL</code>, OOM-kill, mất điện hay lỗi không được bắt?</strong> Phải phân biệt rạch ròi hai kịch bản! Móc tắt êm (shutdown hook) <strong>chỉ</strong> xả đệm được khi tắt <em>có kiểm soát</em> và vẫn còn nằm trong thời gian ân hạn (ví dụ <code>terminationGracePeriodSeconds</code> của Kubernetes): bên Java gọi <code>producer.close(Duration.ofSeconds(10))</code> để xả các lô trong đệm, còn bên Node.js <code>KafkaJS</code> phải ngừng nhận request mới, <code>await</code> hết mọi Promise <code>send()</code> đang treo (vd <code>Promise.allSettled</code>), rồi mới gọi <code>producer.disconnect()</code> (nhớ rằng <code>disconnect()</code> không phải <code>flush()</code>). Ngược lại, shutdown hook <strong>không cứu được</strong> <code>SIGKILL</code> (<code>kill -9</code>), OOM-kill, mất điện hay chết máy — và một lỗi ném không được bắt (uncaught exception) cũng <strong>không</strong> tự chạy hook <code>SIGTERM</code>. Sập đột ngột vẫn làm mất toàn bộ bản ghi đang nằm trong đệm RAM (giống Demo 2 Chế độ 1); muốn không mất dữ liệu ngay cả khi sập bất ngờ thì phải dùng mẫu <strong>Transactional Outbox</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>).</li>
  <li><strong>Nếu broker Kafka bị khựng trong lúc route API gọi <code>send().get()</code> đồng bộ thì sao?</strong> Ở Kafka 4.x, <code>delivery.timeout.ms</code> mặc định là <code>120000 ms</code> (2 phút) — và cần nhớ thời gian chờ bên trong <code>send()</code> để lấy metadata hoặc chờ chỗ trống bộ đệm (<code>max.block.ms</code>, mặc định <code>60000 ms</code>) <strong>không nằm trong</strong> <code>delivery.timeout.ms</code>. Vì thế một lệnh <code>send().get()</code> đồng bộ có thể treo lâu hơn cả 120 giây (tối đa tới <code>max.block.ms + delivery.timeout.ms</code>), vượt thẳng ranh giới cắt lỗi <code>524</code> của Cloudflare (~100–125 giây, như chính cuongthai.com từng gặp)! Với API hướng người dùng cuối, phải đặt ngưỡng timeout chặt hoặc tách rời bằng mẫu Transactional Outbox để giao dịch lưu CSDL không bao giờ bị treo theo sự cố broker.</li>
  <li><strong>Nếu toàn bộ broker Kafka chết (hoặc mất kết nối) còn route HTTP lại dùng <code>producer.send(record, callback)</code> <em>bất đồng bộ</em> thì sao?</strong> Rất nhiều người tưởng route async sẽ trả về dưới 1 ms ngay cả khi Kafka sập hẳn. Sai! Nếu producer chưa lấy được metadata của topic — hoặc <code>buffer.memory</code> đầy trong lúc broker chết — hàm <code>send(record, callback)</code> của Java vẫn chặn luồng HTTP tối đa <code>max.block.ms</code> (mặc định <strong>60 giây</strong>) trước khi văng <code>TimeoutException</code>, làm cạn sạch thread pool của web server. Hãy hạ <code>max.block.ms</code> phù hợp cho route tương tác hoặc đẩy việc phát sự kiện ra khỏi luồng HTTP bằng Transactional Outbox.</li>
  <li><strong>Nếu một đồng đội đổi tên trường JSON (<code>room</code> → <code>roomCode</code>) ở phía Producer mà không báo Consumer thì sao?</strong> Vì broker Kafka chỉ lưu mảng byte thuần và không hề kiểm cấu trúc JSON, Producer gửi thành công 100% — còn Consumer phía sau âm thầm đọc ra <code>undefined</code> hoặc văng lỗi! Đó là lý do các hệ thống lớn luôn siết hợp đồng tuần tự hoá.</li>
</ul>

<p><strong>Bằng chứng vận hành thực tế (có nguồn chính thống):</strong> Ngày 19/07/2022, Cloudflare công bố bài viết kỹ thuật <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (blog chính thức của Cloudflare), chia sẻ quá trình vận hành Kafka trên production từ năm 2014 qua 14 cụm riêng và khoảng 330 node ở nhiều trung tâm dữ liệu. Một nguyên tắc sắt đá trên cụm "Messagebus" của họ là <strong>quy định chặt đúng MỘT kiểu thông điệp Protobuf cho mỗi topic</strong>, đi kèm một thư viện bọc client nội bộ — loại bỏ tận gốc lỗi lệch Serializer/Deserializer và trôi schema mà ta vừa mô phỏng ở Demo 1. (Ta sẽ học sâu Protobuf/Avro và Schema Registry ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>.)</p>

<p><strong>Bài học hay gặp ngoài đời:</strong> Chạy mã dev/test trên máy cá nhân nhưng lại gắn nhầm khoá Cloudflare R2 của production từng làm tệp rác lọt vào bucket thật và gửi hàng loạt email báo cáo thật ra ngoài. Đúng sai lầm đó xảy ra với Kafka Producer khi lập trình viên vô tình dán <code>bootstrap.servers</code> của production vào tệp <code>.env</code> máy cá nhân: chỉ một vòng lặp test ở một máy build riêng đủ bơm ngập sự kiện giả vào topic thật, kéo theo consumer thật gửi email hoặc tính tiền thật! Luôn tách biệt địa chỉ cụm dev/staging/prod, đặt tiền tố môi trường hoặc dùng cụm riêng, và siết quyền ACL.</p>

<div class="callout danger"><p><strong>Góc kẻ xấu &amp; sự cố an ninh (kịch bản giả định — không gán cho công ty có tên):</strong> Kẻ xấu hoặc một client cẩu thả có thể lợi dụng Kafka Producer như thế nào?</p>
<ol>
  <li><strong>Tấn công làm ngập bằng gói tin quá cỡ (Oversized Payload / Event-flood DoS):</strong> Nếu một API nhận thẳng dữ liệu người dùng (ví dụ body JSON 10 MB hoặc ảnh base64 không kiểm kích thước) rồi đẩy thẳng qua <code>producer.send()</code>, kẻ xấu có thể khiến producer liên tục văng <code>RecordTooLargeException</code> hoặc đốt sạch băng thông mạng và ổ đĩa broker. <em>Cách phòng:</em> luôn giới hạn kích thước và kiểm schema ngay ở tầng cửa API trước khi tuần tự hoá; tệp lớn đẩy lên kho đối tượng (R2/S3) thay vì nhét vào Kafka.</li>
  <li><strong>Bơm "thuốc độc" (Poison Pill) vào topic dùng chung:</strong> Nếu cụm Kafka không bật xác thực và phân quyền ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), một dịch vụ bị chiếm quyền hoặc cấu hình nhầm trong mạng nội bộ có thể bơm byte rác vào <code>labflow.bookings</code>, làm consumer thiếu phòng vệ rơi vào vòng lặp sập liên hồi (xử lý bằng Dead-Letter Topic ở <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>). <em>Cách phòng:</em> bật TLS + SASL + cấp quyền Ghi (Write ACL) riêng theo từng dịch vụ để chỉ <code>booking-service</code> được phép phát tin vào <code>labflow.bookings</code>.</li>
  <li><strong>Thực thi mã từ xa qua tuần tự hoá gốc Java (Deserialization RCE):</strong> Nếu một đội kế thừa mã cũ dùng <code>ObjectOutputStream</code>/<code>ObjectInputStream</code> làm serializer/deserializer cho Kafka, kẻ xấu chỉ cần chèn được chuỗi byte độc hại vào topic là có thể chiếm quyền chạy mã tuỳ ý bên trong consumer. <em>Cách phòng:</em> cấm tuyệt đối tuần tự hoá gốc Java; chỉ dùng JSON UTF-8, Avro hoặc Protobuf.</li>
</ol></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Bọc Producer thành thư viện dùng chung &amp; chuẩn hoá header:</strong> Ngoài thực tế, không ai rải <code>new KafkaProducer(props)</code> khắp 30 controller. Các công ty xây một lớp bọc singleton nội bộ (giống cách Cloudflare bọc thư viện client) để tự động gắn các header bắt buộc (<code>event-id</code>, <code>correlation-id</code>, <code>schema-version</code>), kiểm quy ước đặt tên topic và đẩy chỉ số giám sát đồng nhất.</li>
  <li><strong>Quản lý topic bằng mã (Terraform/GitOps) &amp; duyệt hợp đồng schema:</strong> Cụm production tắt <code>auto.create.topics.enable=false</code>. Mọi topic đều khai báo qua mã nguồn có review, gắn rõ đội sở hữu (topic owner) và tài liệu hợp đồng sự kiện (schema Avro/Protobuf/JSON Schema) để producer không thể gõ nhầm tạo topic ma hoặc lặng lẽ phá vỡ consumer của đội khác.</li>
  <li><strong>Giám sát chỉ số Producer song song với Consumer Lag:</strong> Ngoài việc đặt cảnh báo consumer lag, đội vận hành theo dõi sát tỉ lệ lỗi gửi (record-error-rate), độ trễ request trung bình (request-latency-avg) và tỉ lệ chờ bộ đệm RAM (bufferpool-wait-ratio), kèm tài liệu xử lý nhanh (runbook) khi bỗng tăng vọt <code>SerializationException</code> sau một đợt deploy.</li>
  <li><strong>Test tích hợp bằng Testcontainers trong CI &amp; phân quyền ACL chặt:</strong> Đường ống CI tự dựng container Kafka thật qua Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) để kiểm khép kín cặp Serializer ↔ Deserializer trước khi gộp mã; lên production, mỗi dịch vụ chỉ được cấp ACL ghi đúng những topic mình làm chủ.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Serializer trong Kafka làm nhiệm vụ gì, và vì sao Kafka không lưu thẳng đối tượng Java hay JavaScript?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Broker Kafka độc lập với ngôn ngữ lập trình và chỉ lưu các mảng byte thuần (<code>byte[]</code> / <code>Buffer</code>). Serializer phía client đổi key và value từ đối tượng ứng dụng sang mảng byte (JSON UTF-8, Avro, Protobuf) trước khi gửi qua mạng, còn Deserializer phía consumer chuyển ngược lại.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> Chuyện gì xảy ra nếu Producer dùng <code>IntegerSerializer</code> cho key còn Consumer lại cấu hình <code>StringDeserializer</code>? (Broker vẫn nhận và lưu bình thường vì không kiểm kiểu; Consumer giải mã ra chuỗi ký tự rác hoặc văng lỗi.)</li>
      <li><em>Lỗi hay gặp:</em> Nói "Kafka tự động chuyển JSON giúp mình" hoặc "broker mặc định kiểm tra đúng định dạng JSON trước khi lưu".</li>
    </ul>
  </li>
  <li><strong>[Junior] Hãy so sánh ba kiểu gửi: fire-and-forget, đồng bộ và bất đồng bộ kèm callback. Với dịch vụ đặt phòng / đặt đơn, bạn chọn kiểu nào?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Fire-and-forget bỏ qua lỗi nên dễ mất dữ liệu im lặng; gửi đồng bộ (<code>send().get()</code>) bắt lỗi rõ nhưng phải chờ một vòng mạng cho từng bản ghi và mất khả năng gom lô; gửi bất đồng bộ kèm callback (hoặc gom mảng Promise ở Node.js) đạt cả thông lượng cao nhờ gom lô lẫn kiểm soát lỗi đầy đủ. Với dịch vụ đặt phòng/đặt đơn, mặc định chọn bất đồng bộ kèm callback (kết hợp ghi log lỗi/chỉ số/outbox), chỉ dùng đồng bộ ở luồng lưu lượng cực thấp cần biết ngay offset.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> Nếu gọi <code>send(record, callback)</code> xong ứng dụng thoát ngay mà không gọi <code>flush()</code> hay <code>close()</code> thì sao? (Các bản ghi đang nằm trong bộ đệm <code>RecordAccumulator</code> bị mất sạch.)</li>
      <li><em>Lỗi hay gặp:</em> Hiểu nhầm rằng "gửi bất đồng bộ là không chờ ACK nên kém an toàn" — gửi bất đồng bộ <em>vẫn</em> chờ broker ACK (mặc định <code>acks=all</code>) rồi báo kết quả qua callback; nó chỉ không giữ chặt luồng gọi trong lúc chờ!</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] Hàm <code>Callback.onCompletion()</code> trong <code>KafkaProducer</code> của Java chạy trên luồng nào, và hậu quả gì xảy ra nếu bạn gọi truy vấn CSDL bên trong nó?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Nó <strong>thường</strong> chạy trên luồng nền mạng <code>Sender</code> duy nhất của producer (<code>kafka-producer-network-thread</code>), <em>ngoại trừ</em> khi có <code>ApiException</code> phát hiện trước khi vào bộ đệm (như <code>RecordTooLargeException</code> hay <code>TimeoutException</code> hết <code>max.block.ms</code>) thì callback chạy ngay trên luồng gọi. Nếu đặt lời gọi CSDL hay HTTP chậm vào trong callback, luồng Sender bị nghẽn và ngừng đẩy các lô kế tiếp cho tất cả các partition khác, khiến <code>buffer.memory</code> đầy tràn và các luồng gọi bị chặn theo <code>max.block.ms</code> rồi timeout hàng loạt.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> So sánh cách báo lỗi của <code>SerializationException</code> với <code>RecordTooLargeException</code> khi gọi <code>send(rec, cb)</code>. (<code>SerializationException</code> bị ném đồng bộ ra khỏi <code>send()</code> trên luồng gọi và không gọi callback; <code>RecordTooLargeException</code> KHÔNG ném đồng bộ — <code>send()</code> trả <code>Future</code> lỗi và gọi <code>cb</code> ngay trên luồng gọi, nên fire-and-forget nuốt mất lỗi này!)</li>
      <li><em>Lỗi hay gặp:</em> Nghĩ rằng Kafka tạo hẳn một thread pool để chạy song song các callback, tưởng <code>RecordTooLargeException</code> ném đồng bộ giống <code>SerializationException</code>, hoặc quên rằng <code>KafkaProducer</code> là thread-safe (an toàn đa luồng) nên phải dùng chung một thực thể thay vì tạo mới theo từng request.</li>
    </ul>
  </li>
  <li><strong>[3+ năm] Mô hình gửi và gom lô của <code>KafkaJS</code> trên Node.js khác gì so với <code>KafkaProducer</code> của Java (hay <code>librdkafka</code>), và điều đó ảnh hưởng thế nào khi thiết kế dịch vụ Express tải cao?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <code>KafkaProducer</code> của Java (và lõi C++ <code>librdkafka</code> sau <code>@confluentinc/kafka-javascript</code>) có bộ đệm nền + luồng Sender tự gom các lệnh <code>send()</code> độc lập theo <code>batch.size</code> và <code>linger.ms</code>. Còn <code>KafkaJS</code> thuần JavaScript chạy trên Event Loop và gửi trực tiếp theo từng lệnh <code>producer.send()</code>, nên <code>await</code> từng bản ghi trong vòng lặp sẽ tốn 1 vòng RTT mỗi bản ghi. Khi dùng KafkaJS cần gom nhiều tin vào mảng <code>messages: [...]</code> hoặc <code>sendBatch()</code> (hoặc cân nhắc client bọc <code>librdkafka</code>), giữ một thực thể producer sống suốt vòng đời app, và khi nhận <code>SIGTERM</code> phải ngừng nhận request mới, <code>await</code> hết các Promise <code>send()</code> đang treo (vd <code>Promise.allSettled</code>) rồi mới gọi <code>disconnect()</code>.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> Nếu route HTTP bắt buộc đảm bảo "đã lưu dòng CSDL THÌ chắc chắn sự kiện sẽ lên Kafka" mà không đánh cược lỗi 524 từ proxy khi broker chậm, ta dùng mẫu thiết kế nào thay cho gọi thẳng Kafka trong request? (Transactional Outbox + CDC — Chương 7.)</li>
      <li><em>Lỗi hay gặp:</em> Mặc định cho rằng KafkaJS tự động gom lô nền theo <code>linger.ms</code> hệt như client Java.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy đủ cả ba mô phỏng:</strong> Đứng ở thư mục dự án (nếu bạn học trên web mà không tải kèm thư mục khoá học, hãy chép đầy đủ mã nguồn ở các Mục 2, 3 và 5 lưu thành đúng ba tệp tương ứng trước khi chạy), chạy lần lượt <code>node chay/kafka-2-1-producer-co-ban/01-mo-phong-serializer-va-byte.mjs</code>, <code>node chay/kafka-2-1-producer-co-ban/02-mo-phong-ba-che-do-send.mjs</code> và <code>java chay/kafka-2-1-producer-co-ban/03-mo-phong-java-producer.java</code>. Đối chiếu các con số tất định: Demo 1 chặn <code>2</code> lỗi serializer và <code>1</code> bản ghi quá cỡ nhưng để lọt <code>1</code> bản ghi lệch key; Demo 2 làm mất <code>6</code> tin trong buffer + nuốt <code>1</code> lỗi ở Chế độ 1 (nhờ cố ý dùng cứng <code>batchSize: 12</code>) so với chỉ <code>3</code> request gom lô ở Chế độ 3; Demo 3 chứng minh <code>SerializationException</code> bị bắt trên <code>main</code> trong khi callback chạy trên <code>kafka-producer-network-thread</code> lúc <code>close()</code> đang chờ.</li>
    <li><strong>Thí nghiệm cỡ lô và đóng gọn ở Demo 2:</strong> Mở tệp <code>chay/kafka-2-1-producer-co-ban/02-mo-phong-ba-che-do-send.mjs</code>, tạm sửa <code>BATCH_SIZE = 10</code> thành <code>BATCH_SIZE = 5</code>, đồng thời trong hàm <code>runMode1FireAndForget</code> thay <strong>cả dòng</strong> <code>const droppedInBuffer = producer.crashWithoutClose();</code> bằng <code>await producer.flushAndClose(); const droppedInBuffer = 0;</code>. Chạy lại và quan sát: số lượt mạng ở Chế độ 3 tăng gấp đôi từ <code>3</code> lên <code>6</code>; Chế độ 1 dùng cứng <code>batchSize: 12</code> (nên không đổi theo <code>BATCH_SIZE</code>) và giờ xả nốt lô thứ 3 (<code>3</code> request, <code>29/30</code> tới broker), làm số tin mất kẹt trong buffer tụt từ <code>6</code> về <code>0</code> — nhưng <code>Lỗi broker bị nuốt im lặng</code> <em>vẫn</em> là <code>1</code> vì Fire-and-Forget không có callback! Khôi phục tệp về như cũ sau khi kiểm.</li>
    <li><strong>Thí nghiệm giới hạn kích thước ở Demo 1:</strong> Trong tệp <code>chay/kafka-2-1-producer-co-ban/01-mo-phong-serializer-va-byte.mjs</code>, nâng <code>MAX_REQUEST_SIZE</code> từ <code>512</code> lên <code>1024</code> rồi chạy lại để thấy <code>BK-204</code> (<code>667 B</code>) lọt qua (<code>Tổng bản ghi đang nằm trên broker: 5</code>). Đưa lại về <code>512</code> và tự viết ra giấy 2 câu giải thích vì sao lưu ảnh lên R2/S3 rồi gửi URL trong JSON an toàn hơn nhiều so với việc nới <code>max.request.size</code> trên broker thật.</li>
    <li><strong>(Tuỳ chọn — trên máy bạn có Docker dựng ở Bài 0.2):</strong> Khởi động container Kafka 4.4.0 cục bộ, tạo topic <code>labflow.bookings</code> với 3 partition, rồi chạy mã <code>KafkaJS</code> (hoặc <code>LabFlowJavaProducer</code>) ở mục 5–6. Mở Kafka UI tại <code>http://localhost:8080</code> để soi tận mắt nội dung JSON UTF-8, key và các trường <code>headers</code> vừa gửi.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba chương trình mô phỏng chạy gọn không lỗi, bạn nhìn thấy rõ số request của Chế độ 3 tăng đúng <code>3 → 6</code> khi giảm nửa <code>BATCH_SIZE</code> trong khi Chế độ 1 (dùng cứng <code>batchSize: 12</code>) sau khi thay <code>const droppedInBuffer = producer.crashWithoutClose();</code> bằng <code>await producer.flushAndClose(); const droppedInBuffer = 0;</code> xả sạch đệm (mất <code>0</code>) nhưng vẫn giữ <code>1</code> lỗi bị nuốt im lặng, đồng thời giải thích trôi chảy vì sao callback Java không bao giờ được chặn luồng <code>kafka-producer-network-thread</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Producer (bên phát sự kiện)</span><span class="v">Thành phần phía ứng dụng chịu trách nhiệm tuần tự hoá sự kiện, chọn partition, gom lô và gửi tới leader của các partition trên Kafka.</span></div>
  <div class="kv"><span class="k">ProducerRecord (bản ghi gửi)</span><span class="v">Phong bì bất biến chứa <code>topic</code> và <code>value</code> bắt buộc, cùng các trường tuỳ chọn <code>key</code>, <code>partition</code>, <code>timestamp</code> và <code>headers</code>.</span></div>
  <div class="kv"><span class="k">Serializer (bộ tuần tự hoá)</span><span class="v">Bộ chuyển đổi phía client biến key và value từ đối tượng ngôn ngữ lập trình sang mảng byte thuần (<code>byte[]</code> / <code>Buffer</code>) trước khi truyền mạng.</span></div>
  <div class="kv"><span class="k">RecordAccumulator (bộ đệm gom lô)</span><span class="v">Vùng đệm trong RAM của <code>KafkaProducer</code> (giới hạn bởi <code>buffer.memory</code>) gom các bản ghi đã tuần tự hoá thành từng lô theo mỗi partition chờ luồng Sender gửi đi.</span></div>
  <div class="kv"><span class="k">Sender thread (luồng gửi nền)</span><span class="v">Luồng I/O chạy nền duy nhất trong <code>KafkaProducer</code> lo đẩy các lô lên broker, xử lý thử lại và thường gọi hàm <code>Callback</code> của người dùng (lỗi <code>ApiException</code> trước bộ đệm chạy callback trên luồng gọi).</span></div>
  <div class="kv"><span class="k">RecordMetadata (siêu dữ liệu biên nhận)</span><span class="v">Biên nhận broker trả về qua <code>Future</code> hoặc <code>Callback</code> ghi rõ <code>topic</code>, <code>partition</code>, <code>offset</code> được cấp và <code>timestamp</code>.</span></div>
  <div class="kv"><span class="k">Fire-and-Forget (bắn rồi quên)</span><span class="v">Gọi <code>send()</code> mà không chờ kết quả lẫn không gắn callback — tiềm ẩn mất dữ liệu im lặng khi có lỗi (kể cả <code>RecordTooLargeException</code>) hoặc tắt app đột ngột.</span></div>
  <div class="kv"><span class="k">Graceful flush / close (xả đệm và đóng có kiểm soát)</span><span class="v">Khi tắt có kiểm soát trong thời gian ân hạn: gọi <code>flush()</code>/<code>close(Duration)</code> ở Java, còn ở KafkaJS phải ngừng nhận request và <code>await</code> hết các Promise <code>send()</code> đang treo trước khi <code>disconnect()</code> (không cứu được sập <code>SIGKILL</code>/OOM).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kafka Producer là một <strong>dây chuyền bất đồng bộ</strong> (<code>ProducerRecord</code> → Serializer → Partitioner → <code>RecordAccumulator</code> → luồng nền <code>Sender</code> → Broker ACK → <code>Callback</code>), nhưng <code>send()</code> của Java vẫn có thể chặn luồng gọi tối đa <code>max.block.ms</code> (mặc định <code>60000 ms</code>, không nằm trong <code>delivery.timeout.ms</code>) khi thiếu metadata hoặc đầy <code>buffer.memory</code>.</li>
  <li>Broker chỉ lưu <strong>mảng byte vô danh</strong>: <code>SerializationException</code> bị ném đồng bộ trên luồng gọi, còn <code>RecordTooLargeException</code> trả về <code>Future</code> lỗi và gọi callback trên luồng gọi (nên fire-and-forget nuốt mất nó), và lệch cặp Serializer/Deserializer làm hỏng dữ liệu trong im lặng.</li>
  <li>Tránh <strong>fire-and-forget</strong> với dữ liệu nghiệp vụ; tránh <strong>gửi đồng bộ từng bản ghi</strong> trong vòng lặp tải lớn (phá gom lô, nhân độ trễ lên N lần); mặc định chọn <strong>gửi bất đồng bộ kèm callback nhẹ</strong> (Java) hoặc <strong>gom mảng <code>messages: [...]</code></strong> (KafkaJS, với <code>retry</code> hữu hạn và bắt lỗi bằng <code>try/catch</code>).</li>
  <li>Trong Java, <code>Callback.onCompletion()</code> thường chạy trên luồng nền duy nhất <code>kafka-producer-network-thread</code> (ngoại trừ <code>ApiException</code> trước bộ đệm chạy trên luồng gọi) — tuyệt đối không đặt tác vụ DB/HTTP chặn bên trong nó.</li>
  <li>Chỉ khởi tạo <strong>một thực thể producer dùng chung</strong> cho cả dịch vụ. Khi tắt có kiểm soát trong thời gian ân hạn, gọi <code>close(Duration)</code> (Java) hoặc ngừng nhận request mới, <code>await Promise.allSettled</code> các <code>send()</code> đang treo rồi mới <code>disconnect()</code> (KafkaJS); để không mất dữ liệu khi sập đột ngột (<code>SIGKILL</code>/OOM), dùng Transactional Outbox.</li>
  <li>Bài kế tiếp ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>: <strong>Partitioner</strong> ánh xạ key vào partition ra sao, vì sao chọn key quyết định thứ tự sự kiện, và key lệch tạo ra partition nóng (hot partition) như thế nào.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Producer API &amp; Bảng cấu hình</span><span class="lc-sub">Nguồn gốc chuẩn xác cho KafkaProducer, Serializer&lt;T&gt;, Callback và mọi giá trị mặc định Kafka 4.x (acks, linger.ms, batch.size, max.block.ms, max.request.size).</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức KafkaJS (Node.js)</span><span class="lc-sub">Tham khảo đầy đủ API Producer của KafkaJS: connect(), send(), sendBatch(), tuỳ chọn retry, ràng buộc idempotent EXPERIMENTAL và disconnect() trong Node.js.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka JavaScript Client (@confluentinc/kafka-javascript)</span><span class="lc-sub">Thư viện Node.js bọc lõi C++ librdkafka với API tương thích KafkaJS dành cho hệ thống cần gom lô nền và thông lượng cao.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Cách Spring Boot bọc KafkaProducer của Java thành KafkaTemplate và quản lý vòng đời bean (học chi tiết ở Bài 6.1).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — Xử lý 1 nghìn tỉ tin nhắn bằng Apache Kafka (2022)</span><span class="lc-sub">Kiến trúc production thật lý giải vì sao Cloudflare siết chặt quy tắc một kiểu Protobuf mỗi topic và bọc thư viện client thống nhất.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — Keys and partitioning|||2.2 — Key và cách chia partition",
      slug: "kafka-2-2-key-partition",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu cơ chế Partitioner của Kafka (chỉ định partition, Custom Partitioner, băm murmur2 theo mảng byte, Sticky Partitioner KIP-794 của client Java khi key=null), cách chọn key và điều kiện giữ thứ tự đơn hàng xuyên Java và Node.js, và 4 cách xử lý hot partition (key lệch) qua 4 mô phỏng chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · Producers</span>
<h2>Your partition key decides both ordering and scalability — pick the wrong one and 5 out of 6 consumers sit idle while one drowns</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a> you saw why ordering exists only inside a single partition, and in <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Lesson 2.1</a> you traced the 6-step pipeline inside a Kafka Producer: right after the Serializer turns your key and value into raw bytes, the <strong>Partitioner</strong> chooses which partition receives the record. That single decision controls two opposing forces at once: <strong>strict ordering</strong> (all events for the same order must land in the same partition) and <strong>even load distribution</strong> (no single partition should absorb most of the traffic). By the end of this lesson, you will understand all four Partitioner branches including <code>murmur2</code> and the Java client's <strong>Sticky Partitioner</strong> (KIP-794 in Kafka 3.3+/4.x), know how to keep order keys consistent across Java and Node.js services, and diagnose and fix <strong>hot partitions (key skew)</strong> with real measured simulations.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">Queues &amp; Background Jobs — Lesson 3.4</a> (why job queues reorder under concurrency/retry, per-key grouping in BullMQ, and optimistic locking in workers), <a href="/courses/mongodb/learn?lessonSlug=mgo-7-5-shard-key">MongoDB — Lesson 7.5</a> (shard-key cardinality and frequency skew), and <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">System Design — Lesson 3.2</a> (hot keys in caches). This lesson does not repeat job queues, caches, or database sharding; instead, we go deep into Kafka's <strong>Producer Partitioner</strong>, byte-level hashing across polyglot clients, Sticky Partitioner batching for <code>key = null</code>, cross-service order-key contracts, and Kafka-specific hot-partition mitigations.</p></div>

<h3>1. The four decision branches of Kafka's Partitioner — how a record picks its lane</h3>
<p>Picture a large parcel sorting center with six numbered conveyor lanes (<code>P0</code> through <code>P5</code>). Every box arrives with an optional shipping label (the <strong>key</strong>). The worker standing at the entrance is the <strong>Partitioner</strong>: in the official Java client, before placing the box onto a lane, the producer follows a strict 4-step rulebook in exact priority order:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Branch 1</span><span class="lz-t">Explicit partition</span><span class="lz-d">If the record specifies a partition number (e.g., <code>new ProducerRecord(topic, 2, key, val)</code>), the Java producer sends it straight to <code>P2</code> and skips the Partitioner completely. (Watch out in KafkaJS: even when <code>message.partition</code> is set, KafkaJS still invokes your custom partitioner, so your function must check and return <code>message.partition</code> itself!)</span></div>
  <div class="lz-step"><span class="lz-k">Branch 2</span><span class="lz-t">Custom Partitioner (if set)</span><span class="lz-d">If you configure <code>partitioner.class</code> (Java) or <code>createPartitioner</code> (KafkaJS), your custom code runs <strong>before</strong> the built-in hash and sticky logic — overriding Branches 3–4 completely. Useful for tenant isolation, dangerous if services disagree.</span></div>
  <div class="lz-step"><span class="lz-k">Branch 3</span><span class="lz-t">Non-null key → hash</span><span class="lz-d">With no explicit partition and no custom partitioner, if <code>key != null</code>, the default Java client hashes the <em>serialized key bytes</em> with <code>toPositive(murmur2(keyBytes)) % numPartitions</code> across <strong>all</strong> partitions of the topic.</span></div>
  <div class="lz-step"><span class="lz-k">Branch 4</span><span class="lz-t">Null key → Sticky (Java)</span><span class="lz-d">When <code>key == null</code>, the official Java client in Kafka 3.3+/4.x (KIP-794) uses the built-in adaptive <strong>Sticky Partitioner</strong>: it sticks to one available partition until roughly <code>batch.size</code> bytes have been produced to it (<code>linger.ms</code> expiring alone does <em>not</em> force a switch) and by default favors faster brokers. By contrast, KafkaJS 2.x's <code>DefaultPartitioner</code> rotates per record across available partitions (still spreading load evenly, without sticking per batch).</span></div>
</div>

<p>Three details in Branches 3 and 4 catch almost every beginner off guard:</p>
<ul>
  <li><strong>The Partitioner hashes raw <code>byte[]</code>, not logical values:</strong> Remember from <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Lesson 2.1</a> that Serializer runs <em>before</em> Partitioner. That means UTF-8 string <code>"1001"</code> (4 bytes <code>31 30 30 31</code>), 32-bit integer <code>1001</code> (4 bytes <code>00 00 03 e9</code>), 64-bit <code>Long</code> <code>1001L</code> (8 bytes), and padded string <code>" 1001 "</code> (6 bytes) produce completely different hashes and land on different partitions!</li>
  <li><strong>Why the Java client's Sticky Partitioner replaced per-record Round-Robin for <code>key = null</code> (KIP-480 → KIP-794):</strong> In older Kafka Java clients (pre-2.4), records with <code>key = null</code> rotated <code>P0 → P1 → P2 → P3 → P4 → P5 → P0</code> one record at a time. When traffic came in small bursts, each partition received only 1–2 records before <code>linger.ms</code> expired — creating many tiny half-empty record batches, higher CPU overhead, and worse compression. Kafka 2.4 (<strong>KIP-480</strong>) introduced the Sticky Partitioner, switching partitions when a batch filled or <code>linger.ms</code> flushed it. From Kafka 3.3 onward — including <strong>Kafka 4.x</strong> (<strong>KIP-794</strong>) — the built-in partitioner refined this further: it stays on a partition until roughly <code>batch.size</code> bytes have accumulated for it (so expiring <code>linger.ms</code> alone no longer forces a switch) and by default weighs broker speed/load so faster brokers absorb more batches while spreading load smoothly over time. (We tune <code>batch.size</code> and <code>linger.ms</code> in <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>.)</li>
  <li><strong>Java and KafkaJS 2.x compatibility — keyed yes, null-key different:</strong> In the official Java client, keyed records use <code>murmur2(keyBytes)</code> (positivized via <code>&amp; 0x7fffffff</code>). In Node.js, KafkaJS 2.x's <code>Partitioners.DefaultPartitioner</code> matches Java's <code>murmur2</code> <strong>for non-null keys</strong> (whereas KafkaJS's older <code>LegacyPartitioner</code> used a different algorithm and must not be mixed with Java producers on the same topic). For <code>key = null</code>, however, Sticky (KIP-480/794) is <strong>Java client behavior</strong>: KafkaJS 2.x rotates per record across available partitions — it still spreads unkeyed traffic evenly, just without Java's sticky batching.</li>
</ul>

<p><strong>Run Demo 1 to see all three properties with real numbers</strong> (this is a Node.js simulation — not a real Kafka broker; Parts A–B use a 32-bit murmur2-style byte hash to demonstrate deterministic byte hashing, encoding mismatches, and <code>6 → 8</code> remapping, while Part C models a <strong>simplified older KIP-480-style sticky partitioner</strong> to contrast record-batch counts against per-record Round-Robin; never assume a simulation's exact partition number for a key will match a live cluster whose partition count or client partitioner may differ):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-2-key-partition/01-mo-phong-murmur2-va-sticky.mjs</span>
<span class="tok-comment">// Simulation: (A) deterministic byte hashing + key encoding mismatch trap,</span>
<span class="tok-comment">// (B) remapping impact when increasing partitions 6 -&gt; 8,</span>
<span class="tok-comment">// (C) per-record Round-Robin vs Sticky Partitioner when key = null.</span>
<span class="tok-comment">// Run: node chay/kafka-2-2-key-partition/01-mo-phong-murmur2-va-sticky.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 1: Băm byte theo key, đổi số partition và Sticky Partitioner ===&#92;n');

<span class="tok-comment">// 32-bit murmur2-style byte hash + clear sign bit (models Kafka's properties)</span>
function hashBytes32(buf) {
  const m = 0x5bd1e995;
  const r = 24;
  let h = (0x9747b28c ^ buf.length) &gt;&gt;&gt; 0;
  const len4 = buf.length &gt;&gt; 2;
  for (let i = 0; i &lt; len4; i++) {
    const i4 = i * 4;
    let k = (buf[i4] &amp; 0xff) | ((buf[i4 + 1] &amp; 0xff) &lt;&lt; 8) | ((buf[i4 + 2] &amp; 0xff) &lt;&lt; 16) | ((buf[i4 + 3] &amp; 0xff) &lt;&lt; 24);
    k = Math.imul(k, m);
    k ^= k &gt;&gt;&gt; r;
    k = Math.imul(k, m);
    h = Math.imul(h, m);
    h ^= k;
  }
  const rem = buf.length &amp; 3;
  const base = len4 * 4;
  if (rem === 3) h ^= (buf[base + 2] &amp; 0xff) &lt;&lt; 16;
  if (rem &gt;= 2) h ^= (buf[base + 1] &amp; 0xff) &lt;&lt; 8;
  if (rem &gt;= 1) {
    h ^= buf[base] &amp; 0xff;
    h = Math.imul(h, m);
  }
  h ^= h &gt;&gt;&gt; 13;
  h = Math.imul(h, m);
  h ^= h &gt;&gt;&gt; 15;
  return h &amp; 0x7fffffff; <span class="tok-comment">// clear sign bit</span>
}

function partitionForBytes(buf, numPartitions) {
  return hashBytes32(buf) % numPartitions;
}

<span class="tok-comment">// --- PART A: Same bytes -&gt; same partition; different encoding -&gt; different partition ---</span>
console.log('--- Phần A: Partitioner nhìn MẢNG BYTE, không nhìn "ý nghĩa" của key (N = 6) ---');
const N = 6;
const pNode = partitionForBytes(Buffer.from('1001', 'utf8'), N);
const pJavaUtf8 = partitionForBytes(Buffer.from('1001', 'utf8'), N);

const int32Buf = Buffer.alloc(4);
int32Buf.writeInt32BE(1001, 0);
const pJavaInt32 = partitionForBytes(int32Buf, N);

const int64Buf = Buffer.alloc(8);
int64Buf.writeBigInt64BE(1001n, 0);
const pJavaLong = partitionForBytes(int64Buf, N);

const pSpace = partitionForBytes(Buffer.from(' 1001 ', 'utf8'), N);

console.log(&#96;  Producer Node (UTF-8 "1001")   bytes=&#36;{Buffer.from('1001', 'utf8').toString('hex').padEnd(16)} -&gt; P&#36;{pNode}&#96;);
console.log(&#96;  Producer Java (UTF-8 "1001")   bytes=&#36;{Buffer.from('1001', 'utf8').toString('hex').padEnd(16)} -&gt; P&#36;{pJavaUtf8} (khớp: &#36;{pNode === pJavaUtf8})&#96;);
console.log(&#96;  Producer Java (Int32BE 1001)   bytes=&#36;{int32Buf.toString('hex').padEnd(16)} -&gt; P&#36;{pJavaInt32} (khớp UTF-8: &#36;{pNode === pJavaInt32})&#96;);
console.log(&#96;  Producer Java (Int64BE 1001L)  bytes=&#36;{int64Buf.toString('hex').padEnd(16)} -&gt; P&#36;{pJavaLong} (khớp UTF-8: &#36;{pNode === pJavaLong})&#96;);
console.log(&#96;  Producer lỗi  (UTF-8 " 1001 ") bytes=&#36;{Buffer.from(' 1001 ', 'utf8').toString('hex').padEnd(16)} -&gt; P&#36;{pSpace} (khớp UTF-8: &#36;{pNode === pSpace})&#96;);

<span class="tok-comment">// --- PART B: Changing partition count 6 -&gt; 8 on 100 order keys ---</span>
console.log('&#92;n--- Phần B: Tăng số partition từ 6 -&gt; 8 trên 100 mã đơn hàng (ORD-0001..ORD-0100) ---');
let stayed = 0;
let remapped = 0;
const dist6 = new Array(6).fill(0);
const dist8 = new Array(8).fill(0);

for (let i = 1; i &lt;= 100; i++) {
  const key = &#96;ORD-&#36;{String(i).padStart(4, '0')}&#96;;
  const b = Buffer.from(key, 'utf8');
  const oldP = partitionForBytes(b, 6);
  const newP = partitionForBytes(b, 8);
  dist6[oldP]++;
  dist8[newP]++;
  if (oldP === newP) stayed++;
  else remapped++;
}
console.log(&#96;  Phân bố khi N=6: &#36;{dist6.map((c, i) =&gt; &#96;P&#36;{i}=&#36;{c}&#96;).join(' ')}&#96;);
console.log(&#96;  Phân bố khi N=8: &#36;{dist8.map((c, i) =&gt; &#96;P&#36;{i}=&#36;{c}&#96;).join(' ')}&#96;);
console.log(&#96;  Giữ nguyên partition: &#36;{stayed}/100 | Nhảy sang partition khác: &#36;{remapped}/100&#96;);

<span class="tok-comment">// --- PART C: key = null — Round-Robin vs Sticky Partitioner (simplified KIP-480 model) ---</span>
console.log('&#92;n--- Phần C: key = null — 60 bản ghi (6 đợt x 10 tin, mỗi tin 500 B, batch.size = 2000 B = 4 tin/lô; mô phỏng sticky kiểu KIP-480) ---');
const BURSTS = 6;
const PER_BURST = 10;
const RECORD_BYTES = 500;
const BATCH_LIMIT = 2000;

function simulateNullKey(mode) {
  let batchesSent = 0;
  let fullBatches = 0;
  let totalRecords = 0;
  const dist = new Array(N).fill(0);

  let rrIndex = 0;
  let stickyPartition = 0;
  let stickyBytes = 0;

  for (let burst = 0; burst &lt; BURSTS; burst++) {
    const pendingBytes = new Array(N).fill(0);
    for (let j = 0; j &lt; PER_BURST; j++) {
      let target;
      if (mode === 'round-robin') {
        target = rrIndex % N;
        rrIndex++;
      } else {
        target = stickyPartition;
      }
      pendingBytes[target] += RECORD_BYTES;
      dist[target]++;
      totalRecords++;

      if (mode === 'sticky') {
        stickyBytes += RECORD_BYTES;
        if (stickyBytes &gt;= BATCH_LIMIT) {
          batchesSent++;
          fullBatches++;
          pendingBytes[target] = 0;
          stickyBytes = 0;
          stickyPartition = (stickyPartition + 1) % N;
        }
      } else if (pendingBytes[target] &gt;= BATCH_LIMIT) {
        batchesSent++;
        fullBatches++;
        pendingBytes[target] = 0;
      }
    }
    for (let p = 0; p &lt; N; p++) {
      if (pendingBytes[p] &gt; 0) {
        batchesSent++;
        pendingBytes[p] = 0;
        if (mode === 'sticky' &amp;&amp; p === stickyPartition) {
          stickyBytes = 0;
          stickyPartition = (stickyPartition + 1) % N;
        }
      }
    }
  }

  return {
    mode,
    totalRecords,
    batchesSent,
    fullBatches,
    avgRecordsPerBatch: (totalRecords / batchesSent).toFixed(2),
    dist,
  };
}

const rr = simulateNullKey('round-robin');
const st = simulateNullKey('sticky');

for (const res of [rr, st]) {
  console.log(
    &#96;  [&#36;{res.mode.padEnd(11)}] số lô gửi=&#36;{String(res.batchesSent).padStart(2)} | &#96; +
      &#96;lô đầy (4 tin)=&#36;{String(res.fullBatches).padStart(2)} | &#96; +
      &#96;TB tin/lô=&#36;{res.avgRecordsPerBatch} | phân bố: &#36;{res.dist.map((c, i) =&gt; &#96;P&#36;{i}=&#36;{c}&#96;).join(' ')}&#96;,
  );
}
console.log(
  &#96;  =&gt; Sticky giảm số lô gửi từ &#36;{rr.batchesSent} xuống &#36;{st.batchesSent} (giảm &#36;{rr.batchesSent - st.batchesSent} lô).&#96;,
);</code></pre>

<pre><code class="language-bash">node chay/kafka-2-2-key-partition/01-mo-phong-murmur2-va-sticky.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Băm byte theo key, đổi số partition và Sticky Partitioner ===

--- Phần A: Partitioner nhìn MẢNG BYTE, không nhìn "ý nghĩa" của key (N = 6) ---
  Producer Node (UTF-8 "1001")   bytes=31303031         -&gt; P0
  Producer Java (UTF-8 "1001")   bytes=31303031         -&gt; P0 (khớp: true)
  Producer Java (Int32BE 1001)   bytes=000003e9         -&gt; P1 (khớp UTF-8: false)
  Producer Java (Int64BE 1001L)  bytes=00000000000003e9 -&gt; P5 (khớp UTF-8: false)
  Producer lỗi  (UTF-8 " 1001 ") bytes=203130303120     -&gt; P5 (khớp UTF-8: false)

--- Phần B: Tăng số partition từ 6 -&gt; 8 trên 100 mã đơn hàng (ORD-0001..ORD-0100) ---
  Phân bố khi N=6: P0=22 P1=11 P2=15 P3=19 P4=19 P5=14
  Phân bố khi N=8: P0=11 P1=11 P2=19 P3=13 P4=16 P5=12 P6=10 P7=8
  Giữ nguyên partition: 28/100 | Nhảy sang partition khác: 72/100

--- Phần C: key = null — 60 bản ghi (6 đợt x 10 tin, mỗi tin 500 B, batch.size = 2000 B = 4 tin/lô; mô phỏng sticky kiểu KIP-480) ---
  [round-robin] số lô gửi=36 | lô đầy (4 tin)= 0 | TB tin/lô=1.67 | phân bố: P0=10 P1=10 P2=10 P3=10 P4=10 P5=10
  [sticky     ] số lô gửi=18 | lô đầy (4 tin)=12 | TB tin/lô=3.33 | phân bố: P0=12 P1=12 P2=6 P3=12 P4=12 P5=6
  =&gt; Sticky giảm số lô gửi từ 36 xuống 18 (giảm 18 lô).</div>

<p>Read those three blocks carefully (measured on the authoring machine: macOS arm64, Node v26.8.1 — your machine will match these deterministic counts):</p>
<ul>
  <li>In <strong>Part A</strong>, both Node.js and Java sending UTF-8 <code>"1001"</code> hit the exact same partition, while Java sending <code>IntegerSerializer</code> (<code>000003e9</code>), <code>LongSerializer</code> (<code>00000000000003e9</code>), or a string with accidental whitespace (<code>" 1001 "</code>) scatter to completely different partitions — even though humans read all four as "order 1001".</li>
  <li>In <strong>Part B</strong>, changing the modulo divisor from <code>6</code> to <code>8</code> remaps <strong>72/100</strong> order keys to different partitions! (Why doesn't Kafka use Consistent Hashing to reduce remapping? Because Kafka's partition count is meant to be stable and each consumer reads a contiguous log segment; consistent hashing will be covered in depth in <a href="/courses/distributed-systems/learn?lessonSlug=dist-4-2-consistent-hashing">Distributed Systems — Lesson 4.2</a>.)</li>
  <li>In <strong>Part C</strong> (a simplified KIP-480-style sticky model that switches when a batch fills or <code>linger.ms</code> flushes), Sticky Partitioner cuts the number of <strong>record batches</strong> in half — from <strong>36 down to 18</strong> — and jumps from <strong>0 full batches</strong> to <strong>12 full batches</strong> (doubling average batch size from <code>1.67</code> to <code>3.33</code> records/batch). Notice we count <em>record batches</em> rather than network requests: a single Kafka <code>ProduceRequest</code> to a broker can bundle batches for multiple partitions hosted on that broker, though cutting fragmented batches still lowers overhead and improves compression. Also note that because every 10-record burst always splits <code>4/4/2</code> while our toy partitioner rotates deterministically across 6 partitions, the distribution is <code>12/12/6/12/12/6</code> — <strong>this deterministic rotation keeps the 2:1 skew on <code>P2</code>/<code>P5</code> no matter how long it runs</strong>; by contrast, the real Java client selects the next partition with a randomized component (and in Kafka 3.3+/4.x KIP-794 also factors in broker load and does not switch on <code>linger.ms</code> expiry alone until ~<code>batch.size</code> bytes accumulate), so it does not get locked into this repeating pattern and packs batches even fuller.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Mixing key serializers or partitioner algorithms across Java and Node.js services.</strong> Suppose your Spring Boot Order Service uses <code>LongSerializer</code> for <code>orderId = 1001L</code>, while your Node.js Payment Service (KafkaJS) sends <code>key: "1001"</code> as a UTF-8 string — or your legacy Node.js service still configures KafkaJS <code>LegacyPartitioner</code> instead of <code>DefaultPartitioner</code>. Both services compile, pass unit tests, and write cleanly to the same topic, yet events for the exact same order land on different partitions and break ordering silently in production. Standardize on <strong>UTF-8 string keys</strong> (trimmed, canonical format like <code>"ORD-1001"</code>) and compatible <code>murmur2</code> partitioners across every language in your org.</p></div>

<h3>2. Preserving order per entity — choosing the right key granularity</h3>
<p>Think of hospital patient charts. You do <em>not</em> need every patient in the entire hospital to wait in a single line (global ordering), because Patient A's X-ray has nothing to do with Patient B's blood test. What you <em>do</em> need is that every note on <strong>Patient A's chart</strong> is read in strict chronological order: admitted → diagnosed → prescribed → discharged.</p>
<p>In Kafka, picking a partition key is choosing the <strong>granularity of ordering</strong> (the scope inside which events must stay strictly in order). Make the key too broad and you create a bottleneck; make it too narrow (or omit it) and you lose ordering where business logic needs it:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1 partition (Global)</span><span class="lz-v">Total order across the entire topic — but throughput is capped at 1 consumer per group. Almost never used except tiny control/config topics.</span></div>
  <div class="lz-layer"><span class="lz-k">Status / Country</span><span class="lz-v">Very low cardinality (e.g., 5 order statuses or 1 dominant country). Causes severe hot partitions AND splits one order's lifecycle across different partitions!</span></div>
  <div class="lz-layer"><span class="lz-k">Tenant / Shop / Room</span><span class="lz-v">Medium cardinality. Keeps order per tenant/room, but one mega-tenant or flash-sale shop can create a hot partition.</span></div>
  <div class="lz-layer"><span class="lz-k">Customer / Account</span><span class="lz-v">High cardinality. Use when ordering must hold across multiple actions of the same user (e.g., wallet debit/credit ledger, user profile updates).</span></div>
  <div class="lz-layer"><span class="lz-k">Order / Booking ID</span><span class="lz-v">Sweet spot for order/booking workflows: very high cardinality, balanced across partitions, strict lifecycle order per order.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>key = null</code></span><span class="lz-v">No ordering guarantee; spreads evenly across available partitions (Java client uses KIP-794 Sticky Partitioner for batch efficiency; KafkaJS 2.x rotates per record). Ideal for stateless logs, page views, and independent telemetry.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Domain / Event stream</th>
      <th>Recommended key</th>
      <th>Why this granularity works (and what breaks if wrong)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>E-commerce order lifecycle (<code>ORDER_PLACED → PAID → PACKED → SHIPPED → DELIVERED</code>)</td>
      <td><code>orderId</code> (e.g., <code>"ORD-0042"</code>)</td>
      <td>Every step of one order hits one partition; thousands of concurrent orders run in parallel. Using <code>status</code> breaks order; using <code>shopId</code> risks flash-sale skew.</td>
    </tr>
    <tr>
      <td>Wallet / Bank balance mutations (<code>DEPOSIT</code>, <code>WITHDRAW</code>, <code>REFUND</code>)</td>
      <td><code>accountId</code></td>
      <td>Two different orders by the same customer touch the same balance; keying by <code>orderId</code> would let a refund and a withdrawal race on different partitions.</td>
    </tr>
    <tr>
      <td>LabFlow room booking lifecycle</td>
      <td><code>bookingId</code> (or <code>roomId</code> if serializing room schedule)</td>
      <td>Keying by <code>bookingId</code> orders one booking's states; keying by <code>roomId</code> serializes all bookings of room B204 into one lane (watch out if one auditorium gets most events).</td>
    </tr>
    <tr>
      <td>LabFlow IoT sensor telemetry (<code>temperature</code>, <code>humidity</code>)</td>
      <td><code>deviceId</code> (or <code>null</code> if stateless alerts)</td>
      <td>Keeps time-series readings per sensor in order. If one faulty sensor floods 100x faster than others, isolate it (see Section 3 &amp; Demo 4).</td>
    </tr>
    <tr>
      <td>Clickstream / anonymous page views / access logs</td>
      <td><code>null</code> (or <code>sessionId</code> if sessionizing)</td>
      <td>Spreads traffic evenly across available partitions (with Sticky batching on the Java client or per-record rotation in KafkaJS 2.x) and prevents a single <code>"GUEST"</code> sentinel key from melting one partition.</td>
    </tr>
  </tbody>
</table>

<p><strong>What breaks when services disagree on key format, pick the wrong granularity, or resize partitions in place?</strong> Run Demo 2 on 40 e-commerce orders × 5 lifecycle steps = 200 events across 6 partitions (with slightly different consumer speeds per partition, just like real containers). Notice Scenario D2 also demonstrates the <strong>safe way to increase partition count</strong> on an ordered topic: drain existing orders on <code>orders.v1</code> (6 partitions) while routing new orders to <code>orders.v2</code> (9 partitions):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-2-key-partition/02-mo-phong-thu-tu-don-hang.mjs</span>
<span class="tok-comment">// Simulation: 40 e-commerce orders x 5 lifecycle steps = 200 events across 6 partitions:</span>
<span class="tok-comment">//   Scenario A: Consistent key=orderId across all services</span>
<span class="tok-comment">//   Scenario B: Cross-service key prefix mismatch (Payment Service sends "0001" instead of "ORD-0001")</span>
<span class="tok-comment">//   Scenario C: Wrong key granularity (key=status -&gt; low cardinality + broken order lifecycle)</span>
<span class="tok-comment">//   Scenario D1 vs D2: In-place resize 6-&gt;9 mid-flight vs safe topic migration orders.v1 -&gt; orders.v2</span>
<span class="tok-comment">// Run: node chay/kafka-2-2-key-partition/02-mo-phong-thu-tu-don-hang.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 2: Giữ thứ tự đơn hàng — lệch key giữa dịch vụ, sai hạt key và đổi số partition ===&#92;n');

const STEPS = ['ORDER_PLACED', 'PAID', 'PACKED', 'SHIPPED', 'DELIVERED'];
const NUM_ORDERS = 40;

function hashStr(str) {
  const buf = Buffer.from(str, 'utf8');
  let h = 2166136261;
  for (let i = 0; i &lt; buf.length; i++) {
    h ^= buf[i];
    h = Math.imul(h, 16777619);
  }
  return h &amp; 0x7fffffff;
}

<span class="tok-comment">// Simulate parallel consumer group where each partition has slightly different processing speed</span>
function consumeAndVerify(partitions) {
  const speeds = [2, 6, 1, 5, 3, 4, 2, 5, 3];
  const cursors = partitions.map(() =&gt; 0);
  const nextReady = partitions.map((_, i) =&gt; speeds[i % speeds.length]);

  const expectedStep = new Map();
  const brokenOrders = new Set();
  let outOfOrderEvents = 0;
  const sampleErrors = [];

  const total = partitions.reduce((s, p) =&gt; s + p.length, 0);
  let processed = 0;

  while (processed &lt; total) {
    let pick = -1;
    let bestTime = Infinity;
    for (let p = 0; p &lt; partitions.length; p++) {
      if (cursors[p] &lt; partitions[p].length &amp;&amp; nextReady[p] &lt; bestTime) {
        bestTime = nextReady[p];
        pick = p;
      }
    }
    const rec = partitions[pick][cursors[pick]++];
    nextReady[pick] += speeds[pick % speeds.length];
    processed++;

    const wantIdx = expectedStep.get(rec.orderId) ?? 0;
    const gotIdx = STEPS.indexOf(rec.step);
    if (gotIdx !== wantIdx) {
      outOfOrderEvents++;
      brokenOrders.add(rec.orderId);
      if (sampleErrors.length &lt; 3) {
        sampleErrors.push(&#96;&#36;{rec.orderId}: nhận &#36;{rec.step} (P&#36;{pick}, key="&#36;{rec.key}") khi đang chờ &#36;{STEPS[wantIdx] ?? 'DONE'}&#96;);
      }
    } else {
      expectedStep.set(rec.orderId, wantIdx + 1);
    }
  }

  return {
    dist: partitions.map((p) =&gt; p.length),
    outOfOrderEvents,
    brokenOrders: brokenOrders.size,
    sampleErrors,
  };
}

function runScenario(label, numPartitions, keyFn) {
  const partitions = Array.from({ length: numPartitions }, () =&gt; []);
  for (let stepIdx = 0; stepIdx &lt; STEPS.length; stepIdx++) {
    for (let i = 1; i &lt;= NUM_ORDERS; i++) {
      const orderId = &#96;ORD-&#36;{String(i).padStart(4, '0')}&#96;;
      const step = STEPS[stepIdx];
      const { partition, key } = keyFn({ orderId, num: i, step, stepIdx, numPartitions });
      partitions[partition].push({ orderId, step, key });
    }
  }
  const r = consumeAndVerify(partitions);
  console.log(&#96;&#36;{label}:&#96;);
  console.log(&#96;  Phân bố: &#36;{r.dist.map((c, idx) =&gt; &#96;P&#36;{idx}=&#36;{c}&#96;).join(' ')}&#96;);
  console.log(&#96;  Sự kiện sai thứ tự: &#36;{r.outOfOrderEvents}/&#36;{NUM_ORDERS * STEPS.length} | Đơn vỡ trạng thái: &#36;{r.brokenOrders}/&#36;{NUM_ORDERS}&#96;);
  for (const e of r.sampleErrors) console.log(&#96;  Ví dụ lỗi: &#36;{e}&#96;);
  console.log('');
}

runScenario('Kịch bản A (ĐÚNG) — Mọi dịch vụ thống nhất key = orderId ("ORD-0001", 6 partition)', 6, ({ orderId, numPartitions }) =&gt; ({
  key: orderId,
  partition: hashStr(orderId) % numPartitions,
}));

runScenario('Kịch bản B (SAI) — Payment Service quên tiền tố ("0001" thay vì "ORD-0001")', 6, ({ orderId, num, step, numPartitions }) =&gt; {
  const key = step === 'PAID' ? String(num).padStart(4, '0') : orderId;
  return { key, partition: hashStr(key) % numPartitions };
});

runScenario('Kịch bản C (SAI) — Dùng key = status (5 trạng thái -&gt; vừa lệch partition, vừa vỡ thứ tự)', 6, ({ step, numPartitions }) =&gt; ({
  key: step,
  partition: hashStr(step) % numPartitions,
}));

runScenario('Kịch bản D1 (BẪY) — Tăng trực tiếp 6 -&gt; 9 partition khi 40 đơn đang chạy dở', 9, ({ orderId, stepIdx }) =&gt; {
  const activeN = stepIdx &lt; 2 ? 6 : 9;
  return { key: orderId, partition: hashStr(orderId) % activeN };
});

<span class="tok-comment">// Scenario D2: Safe topic migration orders.v1 (6P) -&gt; orders.v2 (9P)</span>
const v1Parts = Array.from({ length: 6 }, () =&gt; []);
const v2Parts = Array.from({ length: 9 }, () =&gt; []);
for (let stepIdx = 0; stepIdx &lt; STEPS.length; stepIdx++) {
  for (let i = 1; i &lt;= NUM_ORDERS; i++) {
    const orderId = &#96;ORD-&#36;{String(i).padStart(4, '0')}&#96;;
    const step = STEPS[stepIdx];
    if (i &lt;= 20) {
      v1Parts[hashStr(orderId) % 6].push({ orderId, step, key: orderId });
    } else {
      v2Parts[hashStr(orderId) % 9].push({ orderId, step, key: orderId });
    }
  }
}
const rV1 = consumeAndVerify(v1Parts);
const rV2 = consumeAndVerify(v2Parts);
console.log('Kịch bản D2 (ĐÚNG) — Di trú an toàn: 20 đơn cũ xả hết trên orders.v1 (6P), 20 đơn mới vào orders.v2 (9P):');
console.log(&#96;  orders.v1 (6P): sai thứ tự=&#36;{rV1.outOfOrderEvents}/100, đơn vỡ=&#36;{rV1.brokenOrders}/20&#96;);
console.log(&#96;  orders.v2 (9P): sai thứ tự=&#36;{rV2.outOfOrderEvents}/100, đơn vỡ=&#36;{rV2.brokenOrders}/20&#96;);
console.log(&#96;  Tổng cộng: sai thứ tự=&#36;{rV1.outOfOrderEvents + rV2.outOfOrderEvents}/200, đơn vỡ=&#36;{rV1.brokenOrders + rV2.brokenOrders}/40&#96;);</code></pre>

<pre><code class="language-bash">node chay/kafka-2-2-key-partition/02-mo-phong-thu-tu-don-hang.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Giữ thứ tự đơn hàng — lệch key giữa dịch vụ, sai hạt key và đổi số partition ===

Kịch bản A (ĐÚNG) — Mọi dịch vụ thống nhất key = orderId ("ORD-0001", 6 partition):
  Phân bố: P0=25 P1=45 P2=40 P3=35 P4=35 P5=20
  Sự kiện sai thứ tự: 0/200 | Đơn vỡ trạng thái: 0/40

Kịch bản B (SAI) — Payment Service quên tiền tố ("0001" thay vì "ORD-0001"):
  Phân bố: P0=28 P1=43 P2=39 P3=34 P4=33 P5=23
  Sự kiện sai thứ tự: 22/200 | Đơn vỡ trạng thái: 7/40
  Ví dụ lỗi: ORD-0009: nhận PACKED (P2, key="ORD-0009") khi đang chờ PAID
  Ví dụ lỗi: ORD-0021: nhận PACKED (P2, key="ORD-0021") khi đang chờ PAID
  Ví dụ lỗi: ORD-0009: nhận SHIPPED (P2, key="ORD-0009") khi đang chờ PAID

Kịch bản C (SAI) — Dùng key = status (5 trạng thái -&gt; vừa lệch partition, vừa vỡ thứ tự):
  Phân bố: P0=0 P1=40 P2=40 P3=80 P4=0 P5=40
  Sự kiện sai thứ tự: 160/200 | Đơn vỡ trạng thái: 40/40
  Ví dụ lỗi: ORD-0001: nhận SHIPPED (P2, key="SHIPPED") khi đang chờ ORDER_PLACED
  Ví dụ lỗi: ORD-0002: nhận SHIPPED (P2, key="SHIPPED") khi đang chờ ORDER_PLACED
  Ví dụ lỗi: ORD-0003: nhận SHIPPED (P2, key="SHIPPED") khi đang chờ ORDER_PLACED

Kịch bản D1 (BẪY) — Tăng trực tiếp 6 -&gt; 9 partition khi 40 đơn đang chạy dở:
  Phân bố: P0=28 P1=36 P2=28 P3=23 P4=26 P5=17 P6=9 P7=18 P8=15
  Sự kiện sai thứ tự: 63/200 | Đơn vỡ trạng thái: 21/40
  Ví dụ lỗi: ORD-0004: nhận PACKED (P6, key="ORD-0004") khi đang chờ ORDER_PLACED
  Ví dụ lỗi: ORD-0011: nhận PACKED (P8, key="ORD-0011") khi đang chờ ORDER_PLACED
  Ví dụ lỗi: ORD-0017: nhận PACKED (P6, key="ORD-0017") khi đang chờ ORDER_PLACED

Kịch bản D2 (ĐÚNG) — Di trú an toàn: 20 đơn cũ xả hết trên orders.v1 (6P), 20 đơn mới vào orders.v2 (9P):
  orders.v1 (6P): sai thứ tự=0/100, đơn vỡ=0/20
  orders.v2 (9P): sai thứ tự=0/100, đơn vỡ=0/20
  Tổng cộng: sai thứ tự=0/200, đơn vỡ=0/40</div>

<p>Look at Scenario B in particular — this is one of the sneakiest bugs on real microservices teams: the partition distribution looks completely healthy (<code>P0=28 .. P5=23</code>), every message has a valid JSON payload, and 33/40 orders even succeed by luck (because <code>PAID</code> happened to be processed before <code>PACKED</code> — its partition kept up in time — or because <code>"0001"</code> and <code>"ORD-0001"</code> happened to hash onto the same partition). Yet <strong>7/40 orders silently break</strong> because Payment Service forgot the <code>"ORD-"</code> prefix! In Scenario C (<code>key = status</code>), two partitions get <strong>0 events</strong> (<code>P0=0, P4=0</code>) while <strong>40/40 orders break</strong>. And in Scenario D2, migrating via a versioned topic <code>orders.v2</code> drops breakage from <strong>21/40 down to 0/40</strong>.</p>

<div class="callout warn"><p><strong>"Same key = same partition" is necessary, NOT sufficient for end-to-end ordering!</strong> Kafka only preserves the order in which records are <em>appended to the partition log</em>. Even when every record carries the exact same <code>orderId</code>, ordering still breaks unless three extra conditions hold:</p>
<ol>
  <li><strong>Causal emit order across producers:</strong> If Order Service and Payment Service produce independently without coordination (e.g., Payment emits <code>PAID</code> before Order finishes publishing <code>ORDER_PLACED</code>, or a network hiccup delays one service), Kafka appends whichever record arrives first — same key cannot untangle a producer-side race.</li>
  <li><strong>Idempotent Producer retries (<code>enable.idempotence=true</code>):</strong> If you disable idempotence (<code>enable.idempotence=false</code>) while allowing multiple in-flight requests per connection (<code>max.in.flight.requests.per.connection &gt; 1</code>), a failed batch retry can be appended <em>after</em> a newer batch that already succeeded, reversing order inside the partition! Always keep <code>enable.idempotence=true</code> (default in Kafka 3.0+/4.x — see <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>).</li>
  <li><strong>Sequential processing on the Consumer:</strong> Reading in order from one partition still breaks business order if your consumer dispatches records for the same key into a parallel worker thread pool, or diverts a failed event to a separate retry topic while letting newer events for that order pass ahead (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>).</li>
</ol></div>

<div class="note-ct"><p><strong>Real-world parallel from <code>cuongthai.com</code> and LabFlow:</strong> On <code>cuongthai.com</code>, two real incidents came from letting concurrent writers mutate the same target without a single serialized lane: on <strong>03/07/2026 &amp; 06/07/2026</strong>, two deploy workflows triggered on push raced each other (causing HTTP 500 from schema drift and <code>Exited (137)</code> + orphan containers); and on <strong>19–20/08/2026</strong>, multiple sessions triggering desktop releases concurrently bumped versions 11 times in 4.5 hours and built overlapping uploads for the same release. In Kafka, a consistent entity key is how you force all mutations for one entity onto one ordered lane — and for your <strong>LabFlow Chapter 2 milestone</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2.5</a>), you will explicitly document the exact UTF-8 key format for every LabFlow topic (<code>bookingId</code> for <code>labflow.bookings</code>, <code>deviceId</code> for <code>labflow.iot.telemetry</code>) so Node.js and Spring Boot producers never disagree.</p></div>

<h3>3. Hot partition (key skew) — when one partition absorbs 80% of traffic and sinks the group</h3>
<p>Imagine a supermarket with 6 checkout counters, each able to scan 40 items per minute (total store capacity: 240 items/min). Today's total traffic is only 200 items/min — well below capacity! Yet one wholesale buyer wheels 120 items into Counter #2, and regular shoppers whose lane ticket also says "Counter #2" get trapped behind them. Five cashiers stand idle while Counter #2 backs up out the door.</p>
<p>In Kafka, a <strong>hot partition</strong> (data skew / key skew) hurts far worse than a normal bottleneck because of three compounding rules:</p>
<ol>
  <li><strong>1 partition = at most 1 consumer per group (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>):</strong> You cannot throw more consumer instances at a hot partition. Even if you spin up 20 consumers on a 6-partition topic, 14 sit completely idle, 5 finish their small partitions in milliseconds, and <strong>1 single consumer</strong> drowns in lag.</li>
  <li><strong>Broker disk, CPU, and network skew:</strong> The broker hosting the Leader of that hot partition (and its followers) fills up disk space and hits network I/O limits first, while the cluster's <em>average</em> CPU and disk look misleadingly calm.</li>
  <li><strong>Head-of-line blocking (collateral damage):</strong> Innocent small orders or normal users whose keys happen to hash to the same partition as the hot key get stuck waiting behind thousands of hot-key messages!</li>
</ol>

<p>Four root causes account for almost every hot partition in production:</p>
<ul>
  <li><strong>Sentinel / fallback key:</strong> Setting <code>key = "GUEST"</code>, <code>"ANONYMOUS"</code>, <code>"UNKNOWN"</code>, or <code>"0"</code> for unauthenticated traffic — dumping every guest event onto one single partition.</li>
  <li><strong>Low-cardinality key:</strong> Partitioning by <code>status</code>, <code>country</code> (e.g., 95% <code>"VN"</code>), <code>eventType</code>, or <code>boolean</code>.</li>
  <li><strong>Power-law / "Whale" entity:</strong> Flash sale on Shopee where one flagship store or viral SKU generates half of all orders, one huge B2B enterprise tenant in a SaaS app, or one broken IoT sensor spamming readings nonstop.</li>
  <li><strong>Flawed custom partitioner:</strong> E.g., hashing only even numeric IDs modulo an even partition count, leaving every odd partition empty!</li>
</ul>

<p>Here are the four proven patterns to eliminate a hot partition — and the trade-off of each:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Choose a finer-grained natural key</div><div class="lz-nsub">Switch from <code>shopId</code> to <code>orderId</code> (or from <code>buildingId</code> to <code>deviceId</code>) whenever ordering is only needed per order/device. Zero extra complexity, keeps ordering intact where needed.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Drop the key (<code>key = null</code>) when ordering isn't required</div><div class="lz-nsub">Replace <code>key = "GUEST"</code> with <code>key = null</code>. On the Java client, the Sticky Partitioner (KIP-794) spreads traffic across available partitions AND batches efficiently; in KafkaJS 2.x, <code>DefaultPartitioner</code> rotates per record across available partitions — in both clients, load spreads evenly instead of melting one partition.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Key Salting (<code>SHOP-FLASH#0..K-1</code>)</div><div class="lz-nsub">Append a bounded suffix <code>0..(K-1)</code> to known hot keys to split one whale across <code>K</code> partitions. <strong>Trade-off:</strong> strict ordering across the whole whale is lost (kept only per salted shard), so consumers must merge partial results in a second stage (works best for counting, metrics, analytics, or commutative updates).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dedicated topic / Bulkhead isolation</div><div class="lz-nsub">Route mega-tenants, flash-sale SKUs, or noisy IoT bursts into a separate topic (or dedicated partition pool) so normal customers never suffer head-of-line blocking.</div></div></div>
</div>

<p><strong>Measure the damage — and the fix — live in Demo 3.</strong> We simulate 6 partitions, each consumer handling 40 events/tick (<strong>240 events/tick total cluster capacity</strong>), fed by 1,200 events arriving over 6 ticks (<strong>200 events/tick — strictly below capacity</strong>). Note that Case 5 (<code>key = null</code>) uses a <strong>simplified older sticky model</strong> (rotating after every fixed 10-record batch, without Kafka 3.3+/4.x KIP-794's byte counter and broker-speed weighting). Watch what happens to peak lag, total drain time, and innocent normal-user delay when <code>"GUEST"</code> or <code>"SHOP-FLASH"</code> hits one partition, and how <code>Key Salting (K = 4)</code> and <code>key = null</code> cure it:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-2-key-partition/03-mo-phong-hot-partition-va-salting.mjs</span>
<span class="tok-comment">// Simulation: Hot Partition (key skew) vs Key Salting on a 6-partition cluster:</span>
<span class="tok-comment">//   Cluster capacity: 6 consumers x 40 events/tick = 240 events/tick.</span>
<span class="tok-comment">//   Incoming load: 1,200 events over 6 ticks (200 events/tick &lt; 240/tick capacity!).</span>
<span class="tok-comment">// Run: node chay/kafka-2-2-key-partition/03-mo-phong-hot-partition-va-salting.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 3: Hot Partition (key lệch) vs Key Salting — đo lag đỉnh và thời gian xả hàng ===&#92;n');

const NUM_PARTITIONS = 6;
const CAPACITY_PER_CONSUMER = 40;
const ARRIVAL_TICKS = 6;
const EVENTS_PER_TICK = 200;

function hashStr(str) {
  const buf = Buffer.from(str, 'utf8');
  let h = 2166136261;
  for (let i = 0; i &lt; buf.length; i++) {
    h ^= buf[i];
    h = Math.imul(h, 16777619);
  }
  return h &amp; 0x7fffffff;
}

function simulateCluster(name, generateKey) {
  const queues = Array.from({ length: NUM_PARTITIONS }, () =&gt; []);
  const totals = new Array(NUM_PARTITIONS).fill(0);
  const peakLag = new Array(NUM_PARTITIONS).fill(0);
  let normalMaxDelay = 0;
  let stickyCursor = 0;
  let tick = 0;

  while (tick &lt; ARRIVAL_TICKS || queues.some((q) =&gt; q.length &gt; 0)) {
    if (tick &lt; ARRIVAL_TICKS) {
      for (let i = 0; i &lt; EVENTS_PER_TICK; i++) {
        const globalSeq = tick * EVENTS_PER_TICK + i;
        const { key, isNormalUser } = generateKey(globalSeq);
        let p;
        if (key === null) {
          <span class="tok-comment">// Simplified older sticky model (switch partition every fixed 10-record batch)</span>
          p = Math.floor(stickyCursor / 10) % NUM_PARTITIONS;
          stickyCursor++;
        } else {
          p = hashStr(key) % NUM_PARTITIONS;
        }
        queues[p].push({ arrivedAt: tick, isNormalUser });
        totals[p]++;
      }
    }

    for (let p = 0; p &lt; NUM_PARTITIONS; p++) {
      if (queues[p].length &gt; peakLag[p]) peakLag[p] = queues[p].length;
    }

    for (let p = 0; p &lt; NUM_PARTITIONS; p++) {
      const batch = queues[p].splice(0, CAPACITY_PER_CONSUMER);
      for (const item of batch) {
        const delay = tick - item.arrivedAt;
        if (item.isNormalUser &amp;&amp; delay &gt; normalMaxDelay) {
          normalMaxDelay = delay;
        }
      }
    }

    tick++;
    if (tick &gt; 200) break;
  }

  const maxLoad = Math.max(...totals);
  const minLoad = Math.min(...totals);
  const hotP = totals.indexOf(maxLoad);
  const avgLoad = (ARRIVAL_TICKS * EVENTS_PER_TICK) / NUM_PARTITIONS;
  const skewRatio = (maxLoad / avgLoad).toFixed(2);
  const maxPeakLag = Math.max(...peakLag);
  const avgPeakLag = (peakLag.reduce((a, b) =&gt; a + b, 0) / NUM_PARTITIONS).toFixed(1);

  console.log(&#96;&#36;{name}:&#96;);
  console.log(&#96;  Phân bố (1.200 tin): &#36;{totals.map((c, i) =&gt; &#96;P&#36;{i}=&#36;{c}&#96;).join(' ')}&#96;);
  console.log(&#96;  Nóng nhất: P&#36;{hotP}=&#36;{maxLoad} tin (gấp &#36;{skewRatio}x trung bình &#36;{avgLoad}, ít nhất=&#36;{minLoad})&#96;);
  console.log(
    &#96;  Lag đỉnh nóng nhất=&#36;{maxPeakLag} tin (TB 6 partition=&#36;{avgPeakLag}) | Thời gian xả sạch=&#36;{tick} nhịp | Trễ tối đa của khách thường=&#36;{normalMaxDelay} nhịp&#92;n&#96;,
  );

  return { name, maxLoad, skewRatio, maxPeakLag, drainTicks: tick, normalMaxDelay };
}

const r1 = simulateCluster('Trường hợp 1 (CHUẨN) — key = orderId phân tán đều', (seq) =&gt; ({
  key: &#96;ORD-&#36;{seq}&#96;,
  isNormalUser: true,
}));

const r2 = simulateCluster('Trường hợp 2 (BẪY SENTINEL) — 60% sự kiện dùng key = "GUEST"', (seq) =&gt; {
  if (seq % 10 &lt; 6) return { key: 'GUEST', isNormalUser: false };
  return { key: &#96;USER-&#36;{seq % 200}&#96;, isNormalUser: true };
});

const r3 = simulateCluster('Trường hợp 3 (CÁ VOI FLASH SALE) — key = shopId ("SHOP-FLASH" chiếm 50%)', (seq) =&gt; {
  if (seq % 2 === 0) return { key: 'SHOP-FLASH', isNormalUser: false };
  return { key: &#96;SHOP-&#36;{(seq % 200) + 1}&#96;, isNormalUser: true };
});

const r4 = simulateCluster('Trường hợp 4 (KEY SALTING K=4) — "SHOP-FLASH#0..3" cho cá voi, shop thường giữ nguyên', (seq) =&gt; {
  if (seq % 2 === 0) {
    const salt = (seq / 2) % 4;
    return { key: &#96;SHOP-FLASH#&#36;{salt}&#96;, isNormalUser: false };
  }
  return { key: &#96;SHOP-&#36;{(seq % 200) + 1}&#96;, isNormalUser: true };
});

const r5 = simulateCluster('Trường hợp 5 (SỬA BẪY SENTINEL) — Khách vãng lai gửi key = null (Sticky)', (seq) =&gt; {
  if (seq % 10 &lt; 6) return { key: null, isNormalUser: false };
  return { key: &#96;USER-&#36;{seq % 200}&#96;, isNormalUser: true };
});

console.log('=== TỔNG HỢP SO SÁNH (tổng tải = 200 tin/nhịp &lt; năng lực cụm 240 tin/nhịp) ===');
console.log('Kịch bản                         | Max tin/P | Độ lệch | Lag đỉnh | Xả sạch | Trễ khách thường');
console.log('---------------------------------+-----------+---------+----------+---------+-----------------');
for (const [label, r] of [
  ['1. Chuẩn (key=orderId)          ', r1],
  ['2. Bẫy sentinel ("GUEST" 60%)   ', r2],
  ['3. Cá voi ("SHOP-FLASH" 50%)    ', r3],
  ['4. Salting K=4 ("SHOP-FLASH#i") ', r4],
  ['5. Sửa sentinel (key=null)      ', r5],
]) {
  console.log(
    &#96;&#36;{label} | &#36;{String(r.maxLoad).padStart(9)} | &#36;{String(r.skewRatio + 'x').padStart(7)} | &#96; +
      &#96;&#36;{String(r.maxPeakLag).padStart(8)} | &#36;{String(r.drainTicks + ' nhịp').padStart(7)} | &#36;{r.normalMaxDelay} nhịp&#96;,
  );
}</code></pre>

<pre><code class="language-bash">node chay/kafka-2-2-key-partition/03-mo-phong-hot-partition-va-salting.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: Hot Partition (key lệch) vs Key Salting — đo lag đỉnh và thời gian xả hàng ===

Trường hợp 1 (CHUẨN) — key = orderId phân tán đều:
  Phân bố (1.200 tin): P0=209 P1=194 P2=193 P3=195 P4=198 P5=211
  Nóng nhất: P5=211 tin (gấp 1.05x trung bình 200, ít nhất=193)
  Lag đỉnh nóng nhất=37 tin (TB 6 partition=36.2) | Thời gian xả sạch=6 nhịp | Trễ tối đa của khách thường=0 nhịp

Trường hợp 2 (BẪY SENTINEL) — 60% sự kiện dùng key = "GUEST":
  Phân bố (1.200 tin): P0=72 P1=102 P2=102 P3=66 P4=66 P5=792
  Nóng nhất: P5=792 tin (gấp 3.96x trung bình 200, ít nhất=66)
  Lag đỉnh nóng nhất=592 tin (TB 6 partition=110.0) | Thời gian xả sạch=20 nhịp | Trễ tối đa của khách thường=14 nhịp

Trường hợp 3 (CÁ VOI FLASH SALE) — key = shopId ("SHOP-FLASH" chiếm 50%):
  Phân bố (1.200 tin): P0=684 P1=96 P2=102 P3=120 P4=114 P5=84
  Nóng nhất: P0=684 tin (gấp 3.42x trung bình 200, ít nhất=84)
  Lag đỉnh nóng nhất=484 tin (TB 6 partition=95.0) | Thời gian xả sạch=18 nhịp | Trễ tối đa của khách thường=12 nhịp

Trường hợp 4 (KEY SALTING K=4) — "SHOP-FLASH#0..3" cho cá voi, shop thường giữ nguyên:
  Phân bố (1.200 tin): P0=84 P1=246 P2=252 P3=270 P4=264 P5=84
  Nóng nhất: P3=270 tin (gấp 1.35x trung bình 200, ít nhất=84)
  Lag đỉnh nóng nhất=70 tin (TB 6 partition=43.3) | Thời gian xả sạch=7 nhịp | Trễ tối đa của khách thường=1 nhịp

Trường hợp 5 (SỬA BẪY SENTINEL) — Khách vãng lai gửi key = null (Sticky):
  Phân bố (1.200 tin): P0=192 P1=222 P2=222 P3=186 P4=186 P5=192
  Nóng nhất: P1=222 tin (gấp 1.11x trung bình 200, ít nhất=186)
  Lag đỉnh nóng nhất=37 tin (TB 6 partition=33.3) | Thời gian xả sạch=6 nhịp | Trễ tối đa của khách thường=0 nhịp

=== TỔNG HỢP SO SÁNH (tổng tải = 200 tin/nhịp &lt; năng lực cụm 240 tin/nhịp) ===
Kịch bản                         | Max tin/P | Độ lệch | Lag đỉnh | Xả sạch | Trễ khách thường
---------------------------------+-----------+---------+----------+---------+-----------------
1. Chuẩn (key=orderId)           |       211 |   1.05x |       37 |  6 nhịp | 0 nhịp
2. Bẫy sentinel ("GUEST" 60%)    |       792 |   3.96x |      592 | 20 nhịp | 14 nhịp
3. Cá voi ("SHOP-FLASH" 50%)     |       684 |   3.42x |      484 | 18 nhịp | 12 nhịp
4. Salting K=4 ("SHOP-FLASH#i")  |       270 |   1.35x |       70 |  7 nhịp | 1 nhịp
5. Sửa sentinel (key=null)       |       222 |   1.11x |       37 |  6 nhịp | 0 nhịp</div>

<p>Look at that comparison table (measured on macOS arm64, Node v26.8.1). Even though total incoming traffic (<code>200/tick</code>) is <strong>strictly below</strong> cluster capacity (<code>240/tick</code>):</p>
<ul>
  <li>In Case 2 (<code>"GUEST"</code> sentinel key), Partition 5 absorbs <strong>792/1,200 events</strong> (<code>3.96x</code> average), peak lag explodes from <strong>37 → 592</strong>, drain time more than triples from <strong>6 → 20 ticks</strong>, and innocent logged-in users sharing P5 wait <strong>14 ticks</strong>! Simply changing <code>"GUEST"</code> to <code>null</code> (Case 5) drops peak lag right back to <strong>37</strong> and normal-user delay to <strong>0 ticks</strong>.</li>
  <li>In Case 3 (<code>"SHOP-FLASH"</code> whale), Partition 0 takes <strong>684 events</strong> and needs <strong>18 ticks</strong> to drain. Adding <code>Key Salting K = 4</code> for <code>SHOP-FLASH#0..3</code> (Case 4) slashes peak lag by almost 7x (<strong>484 → 70</strong>) and drain time from <strong>18 → 7 ticks</strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Watching only cluster-average metrics, or salting an ordered key blindly.</strong> Look at Case 2 above: the <em>average</em> peak lag across 6 partitions was only <code>110.0</code>, hiding a massive <code>592</code>-message pileup on Partition 5! Always alert on <strong>max partition lag</strong>, never average lag alone. And before applying Key Salting, ask: <em>"Do consumers need strict order across all events of this whale?"</em> If yes (for example, sequential balance debits on one account), salting breaks ordering across shards — use a dedicated topic/worker with higher single-partition throughput or redesign the state update instead.</p></div>

<h3>4. Real producer code in Java and Node.js — plus Custom Partitioner traps (live JDK 21 simulation)</h3>
<p>Sometimes you genuinely need a <strong>Custom Partitioner</strong> — for example, isolating a noisy IoT sensor (<code>SENSOR-BURST-*</code>) onto Partition 0 (a bulkhead lane) so regular LabFlow room bookings use Partitions <code>1..5</code> with zero interference. Before writing one in Java, watch out for one of the most famous bugs in Java backend interviews: <code>key.hashCode() % numPartitions</code> can return a <strong>negative number</strong>, AND even <code>Math.abs(key.hashCode()) % numPartitions</code> is <strong>still negative</strong> when <code>hashCode() == Integer.MIN_VALUE</code> (<code>-2147483648</code>) because two's-complement 32-bit integers cannot represent <code>+2147483648</code>! Apache Kafka's own <code>Utils.toPositive(int)</code> avoids this by masking off the sign bit: <code>number &amp; 0x7fffffff</code>.</p>

<p>Run Demo 4 with OpenJDK 21 to prove both the negative-hash trap (using the famous Java string <code>"polygenelubricants"</code> whose <code>hashCode()</code> equals <code>Integer.MIN_VALUE</code>) and the bulkhead Custom Partitioner:</p>

<pre><code class="language-java"><span class="tok-comment">// chay/kafka-2-2-key-partition/04-mo-phong-custom-partitioner.java</span>
<span class="tok-comment">// Pure Java simulation (JDK 21, no external dependencies):</span>
<span class="tok-comment">//   Part 1: Classic hashCode() % N and Math.abs(hashCode()) % N negative-partition trap</span>
<span class="tok-comment">//   Part 2: Bulkhead Custom Partitioner isolating noisy IoT sensor bursts onto P0</span>
<span class="tok-comment">// Run: java chay/kafka-2-2-key-partition/04-mo-phong-custom-partitioner.java</span>

public class MoPhongCustomPartitioner {

    interface Partitioner {
        int partition(String topic, String key, int numPartitions);
    }

    <span class="tok-comment">// Correct way (matches Apache Kafka Utils.toPositive): clear sign bit via &amp; 0x7fffffff</span>
    static int toPositive(int number) {
        return number &amp; 0x7fffffff;
    }

    static class LabFlowBulkheadPartitioner implements Partitioner {
        @Override
        public int partition(String topic, String key, int numPartitions) {
            if (numPartitions &lt;= 1) return 0;
            if (key != null &amp;&amp; key.startsWith("SENSOR-BURST-")) {
                return 0;
            }
            int regularCount = numPartitions - 1;
            int hash = (key == null) ? 0 : key.hashCode();
            return (toPositive(hash) % regularCount) + 1;
        }
    }

    public static void main(String[] args) {
        System.out.println("[MÔ PHỎNG — không phải Kafka thật]");
        System.out.println("=== Demo 4 (Java JDK 21): Bẫy hashCode() âm &amp; Custom Partitioner cô lập tải ===&#92;n");

        int numPartitions = 6;
        String[] testKeys = {
            "ORD-1001",
            "LAB-ROOM-B204-2026",
            "polygenelubricants" <span class="tok-comment">// famous Java string with hashCode() == Integer.MIN_VALUE</span>
        };

        System.out.println("--- Phần 1: Bẫy hashCode() % 6 và Math.abs(hashCode()) % 6 ---");
        for (String key : testKeys) {
            int h = key.hashCode();
            int brokenMod = h % numPartitions;
            int brokenAbs = Math.abs(h) % numPartitions;
            int safePositive = toPositive(h) % numPartitions;
            System.out.printf(
                "  key=%-22s hashCode=%12d | h%%6=%2d | Math.abs(h)%%6=%2d | toPositive(h)%%6=%d%n",
                "&#92;"" + key + "&#92;"", h, brokenMod, brokenAbs, safePositive
            );
        }

        System.out.println("&#92;n--- Phần 2: LabFlowBulkheadPartitioner trên 150 sự kiện (60 cảm biến ồn + 90 đặt phòng) ---");
        Partitioner partitioner = new LabFlowBulkheadPartitioner();
        int[] totalCount = new int[numPartitions];
        int[] burstCount = new int[numPartitions];
        int[] bookingCount = new int[numPartitions];

        for (int i = 1; i &lt;= 60; i++) {
            int p = partitioner.partition("labflow.events", "SENSOR-BURST-TEMP-01", numPartitions);
            totalCount[p]++;
            burstCount[p]++;
        }
        for (int i = 1; i &lt;= 90; i++) {
            String bookingKey = String.format("BK-%04d", i);
            int p = partitioner.partition("labflow.events", bookingKey, numPartitions);
            totalCount[p]++;
            bookingCount[p]++;
        }

        for (int p = 0; p &lt; numPartitions; p++) {
            String role = (p == 0) ? "CÔ LẬP IoT ồn" : "Đặt phòng thường";
            System.out.printf(
                "  P%d (%-16s): tổng=%2d | SENSOR-BURST=%2d | BOOKING=%2d%n",
                p, role, totalCount[p], burstCount[p], bookingCount[p]
            );
        }
        System.out.println("  =&gt; 0/90 đơn đặt phòng bị kẹt chung hàng với cảm biến IoT ồn ào!");
    }
}</code></pre>

<pre><code class="language-bash">java chay/kafka-2-2-key-partition/04-mo-phong-custom-partitioner.java</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 4 (Java JDK 21): Bẫy hashCode() âm &amp; Custom Partitioner cô lập tải ===

--- Phần 1: Bẫy hashCode() % 6 và Math.abs(hashCode()) % 6 ---
  key="ORD-1001"             hashCode=  1993768940 | h%6= 2 | Math.abs(h)%6= 2 | toPositive(h)%6=2
  key="LAB-ROOM-B204-2026"   hashCode= -1598833943 | h%6=-5 | Math.abs(h)%6= 5 | toPositive(h)%6=3
  key="polygenelubricants"   hashCode= -2147483648 | h%6=-2 | Math.abs(h)%6=-2 | toPositive(h)%6=0

--- Phần 2: LabFlowBulkheadPartitioner trên 150 sự kiện (60 cảm biến ồn + 90 đặt phòng) ---
  P0 (CÔ LẬP IoT ồn   ): tổng=60 | SENSOR-BURST=60 | BOOKING= 0
  P1 (Đặt phòng thường): tổng=18 | SENSOR-BURST= 0 | BOOKING=18
  P2 (Đặt phòng thường): tổng=18 | SENSOR-BURST= 0 | BOOKING=18
  P3 (Đặt phòng thường): tổng=18 | SENSOR-BURST= 0 | BOOKING=18
  P4 (Đặt phòng thường): tổng=19 | SENSOR-BURST= 0 | BOOKING=19
  P5 (Đặt phòng thường): tổng=17 | SENSOR-BURST= 0 | BOOKING=17
  =&gt; 0/90 đơn đặt phòng bị kẹt chung hàng với cảm biến IoT ồn ào!</div>

<p>Measured on the authoring machine (macOS arm64, OpenJDK 21.0.9): <code>"LAB-ROOM-B204-2026".hashCode() % 6</code> yields <strong><code>-5</code></strong>, and <code>Math.abs("polygenelubricants".hashCode()) % 6</code> still yields <strong><code>-2</code></strong> — which throws an invalid partition error at runtime! Only <code>toPositive(h) % 6</code> stays safely in <code>[0, 5]</code>. And in Part 2, <strong>0/90</strong> regular bookings share a lane with the noisy sensor bursts.</p>

<p>Now here is the <strong>real Java <code>kafka-clients</code></strong> Custom Partitioner and Producer configuration (not executed in this lesson — requires a Kafka broker and <code>org.apache.kafka:kafka-clients</code> on your machine; equivalent behavior ran in Demo 1 and Demo 4 above):</p>

<pre><code class="language-java"><span class="tok-comment">// Java (org.apache.kafka:kafka-clients) — real Custom Partitioner + Producer bootstrap</span>
import org.apache.kafka.clients.producer.*;
import org.apache.kafka.common.Cluster;
import org.apache.kafka.common.serialization.StringSerializer;
import org.apache.kafka.common.utils.Utils;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class LabFlowBulkheadKafkaPartitioner implements Partitioner {
    @Override
    public int partition(String topic, Object key, byte[] keyBytes,
                         Object value, byte[] valueBytes, Cluster cluster) {
        int numPartitions = cluster.partitionsForTopic(topic).size();
        if (numPartitions &lt;= 1) return 0;

        if (keyBytes == null) {
            <span class="tok-comment">// Fallback for null key: hash valueBytes and route to P1..P(N-1) (avoiding P0)</span>
            byte[] fallback = valueBytes != null ? valueBytes : new byte[0];
            return (Utils.toPositive(Utils.murmur2(fallback)) % (numPartitions - 1)) + 1;
        }
        String keyStr = new String(keyBytes, StandardCharsets.UTF_8);
        if (keyStr.startsWith("SENSOR-BURST-")) {
            return 0; <span class="tok-comment">// bulkhead partition</span>
        }
        <span class="tok-comment">// Use Kafka's built-in Utils.murmur2 + Utils.toPositive (never Math.abs!)</span>
        return (Utils.toPositive(Utils.murmur2(keyBytes)) % (numPartitions - 1)) + 1;
    }

    @Override public void close() {}
    @Override public void configure(Map&lt;String, ?&gt; configs) {}
}

<span class="tok-comment">// Registering it inside a separate producer bootstrap class (use only when ALL producers share the exact same logic!):</span>
class LabFlowProducerApp {
    public static void main(String[] args) {
        Properties props = new Properties();
        props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
        props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
        props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
        <span class="tok-comment">// Default (no partitioner.class): murmur2 for keyed records, KIP-794 adaptive Sticky for null-key records</span>
        <span class="tok-comment">// Optional custom bulkhead partitioner (overrides both default branches):</span>
        props.put(ProducerConfig.PARTITIONER_CLASS_CONFIG, LabFlowBulkheadKafkaPartitioner.class.getName());

        try (KafkaProducer&lt;String, String&gt; producer = new KafkaProducer&lt;&gt;(props)) {
            producer.send(new ProducerRecord&lt;&gt;("labflow.events", "BK-0001", "{&#92;"event&#92;":&#92;"CREATED&#92;"}"));
        }
    }
}</code></pre>

<p>And here is the matching <strong>real Node.js <code>KafkaJS</code></strong> code showing both <code>Partitioners.DefaultPartitioner</code> (which matches Java's <code>murmur2</code> for <em>non-null keys</em>, while rotating per record across available partitions for <code>key = null</code>) and a custom <code>bulkheadPartitioner</code> that implements the <strong>exact same murmur2 + null-key rules</strong> as the Java class above, honors explicit <code>message.partition</code>, and is wired into a producer (not executed in this lesson — requires a Kafka broker and <code>kafkajs</code> on your machine; check the project's maintenance activity on GitHub/npm, or if you adopt Confluent's <code>@confluentinc/kafka-javascript</code>, remember <code>librdkafka</code> defaults to <code>consistent_random</code> (CRC32) so you must configure <code>partitioner: 'murmur2_random'</code> and run a parity test against Java; equivalent behavior ran in Demo 1–4 above):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js (KafkaJS 2.x) — DefaultPartitioner vs Java-compatible custom bulkhead partitioner</span>
import { Kafka, Partitioners } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-order-api', brokers: ['localhost:9092'] });

<span class="tok-comment">// 1. Recommended default: matches Java murmur2 for UTF-8 keys; rotates per record on key=null</span>
const producer = kafka.producer({
  createPartitioner: Partitioners.DefaultPartitioner,
});

await producer.connect();

<span class="tok-comment">// Keyed record: strict ordering for ORD-1001 (always canonical trimmed UTF-8 string)</span>
await producer.send({
  topic: 'ecommerce.orders',
  messages: [
    { key: 'ORD-1001', value: JSON.stringify({ event: 'ORDER_PLACED', totalVnd: 450000 }) },
  ],
});

<span class="tok-comment">// Unkeyed record (anonymous click): pass null instead of "GUEST"!</span>
<span class="tok-comment">// Note: KafkaJS 2.x rotates per record across available partitions (not Java Sticky), yet still spreads evenly.</span>
await producer.send({
  topic: 'web.pageviews',
  messages: [
    { key: null, value: JSON.stringify({ path: '/courses/kafka', ts: Date.now() }) },
  ],
});

<span class="tok-comment">// 2. Custom bulkhead partitioner matching LabFlowBulkheadKafkaPartitioner bit-for-bit</span>
function toPositiveMurmur2(buf) {
  const m = 0x5bd1e995;
  const r = 24;
  let h = (0x9747b28c ^ buf.length) | 0;
  const len4 = buf.length &gt;&gt; 2;
  for (let i = 0; i &lt; len4; i++) {
    const i4 = i * 4;
    let k = (buf[i4] &amp; 0xff) | ((buf[i4 + 1] &amp; 0xff) &lt;&lt; 8) | ((buf[i4 + 2] &amp; 0xff) &lt;&lt; 16) | ((buf[i4 + 3] &amp; 0xff) &lt;&lt; 24);
    k = Math.imul(k, m);
    k ^= k &gt;&gt;&gt; r;
    k = Math.imul(k, m);
    h = Math.imul(h, m);
    h ^= k;
  }
  const rem = buf.length &amp; 3;
  const base = len4 * 4;
  if (rem === 3) h ^= (buf[base + 2] &amp; 0xff) &lt;&lt; 16;
  if (rem &gt;= 2) h ^= (buf[base + 1] &amp; 0xff) &lt;&lt; 8;
  if (rem &gt;= 1) {
    h ^= buf[base] &amp; 0xff;
    h = Math.imul(h, m);
  }
  h ^= h &gt;&gt;&gt; 13;
  h = Math.imul(h, m);
  h ^= h &gt;&gt;&gt; 15;
  return h &amp; 0x7fffffff; <span class="tok-comment">// exact match with Kafka Java Utils.toPositive(Utils.murmur2(bytes))</span>
}

const toBuf = (v) =&gt; (v == null ? Buffer.alloc(0) : Buffer.isBuffer(v) ? v : Buffer.from(String(v), 'utf8'));

const bulkheadPartitioner = () =&gt; ({ topic, partitionMetadata, message }) =&gt; {
  <span class="tok-comment">// KafkaJS calls custom partitioners even when message.partition is set — check it first!</span>
  if (message.partition !== null &amp;&amp; message.partition !== undefined) return message.partition;

  const numPartitions = partitionMetadata.length;
  if (numPartitions &lt;= 1) return 0;

  if (message.key == null) {
    <span class="tok-comment">// Same null-key rule as Java: hash valueBytes and route to P1..P(N-1)</span>
    return (toPositiveMurmur2(toBuf(message.value)) % (numPartitions - 1)) + 1;
  }
  const keyBytes = toBuf(message.key);
  if (keyBytes.toString('utf8').startsWith('SENSOR-BURST-')) return 0;
  return (toPositiveMurmur2(keyBytes) % (numPartitions - 1)) + 1;
};

<span class="tok-comment">// Attach bulkheadPartitioner to the dedicated LabFlow producer:</span>
const bulkheadProducer = kafka.producer({
  createPartitioner: bulkheadPartitioner,
});</code></pre>

<p>To verify keys and partitions directly on your local Docker Compose KRaft broker (set up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>), run these two CLI commands in two terminals (not executed in this lesson — run on your machine against <code>apache/kafka:4.4.0</code>; the console consumer prints columns <code>Partition:&lt;id&gt;  Offset:&lt;n&gt;  &lt;key&gt;  &lt;value&gt;</code> so you can watch every record with <code>ORD-1001</code> land on the exact same partition number):</p>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1 — Create 6-partition topic and produce keyed records (key:value)</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 &#92;
  --create --topic demo.orders --partitions 6 --replication-factor 1

docker exec -it kafka /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 &#92;
  --topic demo.orders --property parse.key=true --property key.separator=:
<span class="tok-comment"># Type lines like: ORD-1001:{"step":"ORDER_PLACED"} then ORD-1001:{"step":"PAID"}</span>

<span class="tok-comment"># Terminal 2 — Read from beginning and display Partition + Offset + Key + Value</span>
docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 &#92;
  --topic demo.orders --from-beginning &#92;
  --property print.partition=true --property print.offset=true --property print.key=true</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Deploying a Custom Partitioner in one service while other services keep the default.</strong> Custom Partitioners are a permanent cross-team contract: every Java service, Node.js service, Go worker, and Kafka Connect connector writing to that topic must run the exact same partitioning algorithm forever. If your team really needs bulkhead isolation for a whale tenant or noisy IoT device, creating a <strong>separate topic</strong> (<code>labflow.iot.burst</code> vs <code>labflow.bookings</code>) is almost always cleaner and safer than maintaining custom partitioner code across multiple languages.</p></div>

<h3>5. "What if…" edge cases, real-world evidence, and the attacker's angle</h3>
<p>Test your mental model against four tricky questions engineers hit in production:</p>
<ol>
  <li><strong>What if a partition's Leader temporarily goes offline — where do keyed records go?</strong> For <code>key != null</code>, Kafka hashes across <strong>ALL partitions</strong> of the topic (not just currently available ones). That is intentional: silently rerouting <code>ORD-1001</code> to another partition would break ordering! Instead, the producer buffers and retries until the Leader recovers (or fails after <code>delivery.timeout.ms</code> — covered in <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Lesson 2.3</a>). By contrast, unkeyed records (Java Sticky or KafkaJS per-record rotation) automatically pick among <em>available</em> partitions!</li>
  <li><strong>What if you set <code>key = random UUID</code> on every message?</strong> You get the worst of both worlds: zero ordering (every event has a different key), extra CPU spent hashing plus 36 wasted bytes per message on network and disk, AND you completely break Log Compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>) because no two keys ever match. If you don't need ordering or compaction, pass <code>key = null</code>!</li>
  <li><strong>What if you turn on Log Compaction (<code>cleanup.policy=compact</code>) and send <code>key = null</code>?</strong> The broker rejects the record! Compaction works by keeping the latest record <em>per key</em>, so a null key makes compaction impossible (see <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>).</li>
  <li><strong>What if you need to scale from 6 to 12 partitions on an ordered topic?</strong> First, remember two hard Kafka rules: Kafka <strong>never allows decreasing</strong> the partition count of an existing topic (increasing is one-way), and <strong>existing historical data is never redistributed</strong> when you add partitions — old records stay in <code>P0..P5</code> while only new writes hash modulo 12 across <code>P0..P11</code>. That is why running <code>kafka-topics.sh --alter --partitions 12</code> while live orders are in flight breaks ordering (Demo 2 Scenario D1 broke 21/40 orders!). Even on unordered topics, watch out for a subtle consumer race: producers often discover and write to the new partitions (<code>P6..P11</code>) <em>before</em> consumers finish rebalancing and get assigned them — if a consumer group uses <code>auto.offset.reset=latest</code>, it jumps to the end upon assignment and <strong>silently skips</strong> every record written during that window! Instead, create a new versioned topic (<code>orders.v2</code> with 12 partitions), route new orders to <code>v2</code> while old orders drain on <code>v1</code> (Scenario D2: 0/40 broken), or pick a generous partition count with headroom upfront (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>).</li>
</ol>

<p><strong>Real-world evidence (verified source):</strong> On <strong>24/01/2023</strong>, Cloudflare published <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em> on the official Cloudflare Blog: running Kafka consumers on Kubernetes, naive liveness probes only checked whether the client was still connected to a broker — so a stuck or lagging consumer still reported "healthy." Cloudflare switched liveness checks to monitor whether <strong>committed offsets and lag actually advance</strong>. A hot partition makes this exact failure mode far more visible: one specific partition's lag climbs relentlessly while the other partitions in the same consumer group look completely idle.</p>

<div class="callout danger"><p><strong>Attacker's angle (hypothetical scenario — Algorithmic / Hot-Partition DoS):</strong> Suppose a public API publishes every checkout or search event to Kafka using <code>key = userId</code> (or falls back to <code>key = "GUEST"</code> for unauthenticated requests). An attacker discovers this and floods requests from one account — or thousands of unauthenticated requests hitting <code>"GUEST"</code> — staying just under your global cluster rate limit. Every single attack event lands on <strong>one partition</strong>, saturating that single consumer and triggering head-of-line blocking for every honest customer whose key hashes to the same partition (just like Demo 3 Cases 2–3!).<br><strong>Defenses:</strong> (1) Enforce per-IP, per-user, and per-tenant rate limits at your edge/API gateway (Cloudflare / nginx) <em>before</em> producing to Kafka; (2) never map unauthenticated traffic to a shared sentinel key like <code>"GUEST"</code> — pass <code>key = null</code>; (3) never feed unbounded raw user input straight into a weak custom hash; (4) monitor and alert on <strong>max per-partition lag</strong> (see <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>) so one hot partition triggers an alarm immediately.</p></div>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Key format is part of the Event Contract:</strong> Every topic's documentation (and Schema PR review) explicitly specifies the partition key field, canonical UTF-8 format (e.g., uppercase trimmed <code>"ORD-{uuid}"</code>, never raw binary <code>Long</code> in one service and string in another), and whether ordering or compaction depends on it.</li>
  <li><strong>Polyglot client standardization via shared wrappers:</strong> Companies running both Spring Boot (Java) and Node.js standardize on UTF-8 string keys and compatible <code>murmur2</code> partitioners for keyed records: Java's default matches KafkaJS 2.x <code>Partitioners.DefaultPartitioner</code> on non-null keys (note that for <code>key = null</code>, only the Java client uses Sticky Partitioner while KafkaJS rotates per record). Watch out with <code>librdkafka</code>-based clients (such as Confluent's C/C++/Python/Go bindings or <code>@confluentinc/kafka-javascript</code>): <code>librdkafka</code>'s default partitioner is <code>consistent_random</code> (CRC32), which does <strong>not</strong> match Java! You must explicitly configure <code>partitioner=murmur2_random</code> — and with <code>@confluentinc/kafka-javascript</code>, always inspect the partitioner config and run a cross-language parity test against Java before mixing producers on the same topic — ideally wrapped in an internal SDK so developers cannot accidentally pick <code>LegacyPartitioner</code> or a mismatched setting.</li>
  <li><strong>Per-partition observability, not cluster averages:</strong> Dashboards in Prometheus/Grafana track <code>max_partition_lag</code>, <code>max/avg</code> message-in ratio per partition, and broker disk skew (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Lesson 10.2</a>).</li>
  <li><strong>GitOps guardrail against blind partition increases:</strong> Topic configs live in Terraform/GitOps repositories. Any PR attempting to increase partitions on a topic tagged <code>ordering=per-key</code> or <code>cleanup.policy=compact</code> is flagged by reviewers to use a versioned-topic migration (<code>v1 → v2</code>) instead.</li>
  <li><strong>Prefer separate topics over Custom Partitioners:</strong> Custom partitioners are avoided unless strictly necessary because every producer language and Kafka Connect task must re-implement the exact same logic forever.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher: "How do you guarantee that <code>ORDER_CREATED → ORDER_PAID → ORDER_CANCELLED</code> for the same order are processed in order in Kafka?"</strong><br>
  <em>Model answer:</em> Send all events for that order to the same topic with <code>key = orderId</code> (same canonical UTF-8 format across every producer). Because Kafka hashes the key bytes deterministically (<code>murmur2(keyBytes) % numPartitions</code>) and assigns each partition to at most one consumer within a consumer group, all events of that order land sequentially in one partition. However, same key alone is not enough — you also need three extra guarantees: (1) upstream services emit events in causal business order (Kafka only preserves log-append order, not races between independent Order and Payment services); (2) keep <code>enable.idempotence=true</code> so producer retries do not reorder in-flight batches (<a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>); and (3) consumers process records of that partition sequentially without fanning the same key into an unordered worker pool or diverting failures to a retry topic while newer events overtake them (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>).<br>
  <em>Follow-up "why":</em> "Why not just create the topic with 1 partition so everything is ordered?" → Because 1 partition limits your entire consumer group to 1 active consumer, capping throughput and preventing horizontal scaling.<br>
  <em>Common mistake:</em> Saying "Kafka guarantees global order across the whole topic", assuming same key alone solves cross-service races or async consumer pools, or forgetting that increasing partitions in place breaks ordering.</li>

  <li><strong>Junior: "What happens when you send messages with <code>key = null</code>? Why did Kafka switch from per-record Round-Robin to the Sticky Partitioner?"</strong><br>
  <em>Model answer:</em> In the official Java client, <code>key = null</code> uses the Sticky Partitioner instead of pre-2.4 per-record Round-Robin. In KIP-480 (Kafka 2.4), it stuck to one available partition until the batch filled or <code>linger.ms</code> flushed it. Since Kafka 3.3 / 4.x (<strong>KIP-794</strong>), the built-in partitioner stays on a partition until roughly <code>batch.size</code> bytes have accumulated for it — expiring <code>linger.ms</code> alone no longer forces a switch — and by default adapts to broker speed/load so faster brokers receive more batches. Per-record Round-Robin scattered small bursts into tiny half-empty batches, raising overhead and hurting compression; Sticky produces fuller batches while balancing over time. (Note: Sticky is Java client behavior — KafkaJS 2.x's <code>DefaultPartitioner</code> still rotates per record across available partitions for <code>key = null</code>.)<br>
  <em>Follow-up "why":</em> "Does Sticky preserve ordering?" → No, because consecutive events may land in different partitions once the partition switches.<br>
  <em>Common mistake:</em> Answering "Kafka always uses round-robin for null keys", citing only the older KIP-480 <code>linger.ms</code> switch rule for Kafka 4.x, or confusing <code>key = null</code> with <code>key = ""</code> (an empty string is a non-null 0-byte key that hashes to ONE single partition every time!).</li>

  <li><strong>1–2 years experience: "Your topic has 12 partitions and 12 consumers. Cluster CPU is only 20%, yet Partition 3's consumer lag keeps growing endlessly. How do you diagnose and fix it?"</strong><br>
  <em>Model answer:</em> That is the textbook signature of a <strong>hot partition (key skew)</strong> — adding more consumers won't help because 1 partition can only be read by 1 consumer in the group. First, inspect bytes-in / message count per partition and sample keys on Partition 3 to find the culprit (a sentinel key like <code>"GUEST"</code>, low-cardinality key like <code>country="VN"</code>, or a whale tenant/flash-sale SKU). Fix based on ordering needs: replace sentinel keys with <code>null</code>; pick a finer natural key (<code>orderId</code> instead of <code>shopId</code>); isolate the whale into a dedicated topic; or apply Key Salting (<code>whale#0..K-1</code>) if downstream can aggregate across shards.<br>
  <em>Follow-up "why":</em> "Why did normal customers complain about latency even though 11 other partitions had 0 lag?" → Head-of-line blocking: innocent keys that hashed to Partition 3 are stuck waiting behind the hot key's backlog.<br>
  <em>Common mistake:</em> Suggesting "scale consumers from 12 to 24" (the 12 extra consumers sit completely idle!) or "just add more partitions" (a single hot key still hashes to ONE partition even if you have 100 partitions!).</li>

  <li><strong>3+ years experience: "A Spring Boot service and a Node.js service both produce events for the same order into one topic, AND you need to scale the topic from 6 to 12 partitions without breaking ordering. How do you design both?"</strong><br>
  <em>Model answer:</em> For cross-language consistency: mandate canonical UTF-8 string keys (e.g., <code>"ORD-1001"</code>) in the Event Contract, use <code>StringSerializer</code> in Java, and in Node.js configure either KafkaJS 2.x <code>Partitioners.DefaultPartitioner</code> (which matches Java's <code>murmur2</code> for keyed records) or a <code>librdkafka</code>-based client explicitly set to <code>partitioner=murmur2_random</code> (because <code>librdkafka</code>'s default is <code>consistent_random</code>/CRC32, which does NOT match Java; with <code>@confluentinc/kafka-javascript</code>, verify the partitioner option and run a cross-language parity test asserting identical partition indices against Java on sample keys before mixing them). For scaling 6 → 12 partitions safely: never resize in place while stateful entities are active (Kafka cannot shrink partitions, does not redistribute old data, and consumers on <code>auto.offset.reset=latest</code> can even skip records written to new partitions before rebalance completes); create <code>orders.v2</code> (12 partitions), update consumers to read both <code>v1</code> and <code>v2</code> (or drain <code>v1</code>), route new orders to <code>v2</code> while in-flight orders finish on <code>v1</code>, and retire <code>v1</code> after retention expires.<br>
  <em>Follow-up "why":</em> "Why doesn't adding partitions fix a hot key?" → Because <code>murmur2("SHOP-FLASH") % 12</code> still produces a single integer — 100% of <code>SHOP-FLASH</code> events still pile into one partition.<br>
  <em>Common mistake:</em> Assuming Java <code>LongSerializer</code> and Node.js string keys — or default <code>librdkafka</code> (<code>consistent_random</code>) and Java — hash to the same partition, or suggesting <code>kafka-topics.sh --alter --partitions 12</code> directly on a stateful ordered topic.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run all four simulations on your machine (<code>node chay/kafka-2-2-key-partition/01-mo-phong-murmur2-va-sticky.mjs</code>, <code>02-mo-phong-thu-tu-don-hang.mjs</code>, <code>03-mo-phong-hot-partition-va-salting.mjs</code>, and <code>java chay/kafka-2-2-key-partition/04-mo-phong-custom-partitioner.java</code>) and verify you reproduce the exact counts shown above.</li>
  <li><strong>Experiment 1 (Empty-string trap):</strong> Copy <code>01-mo-phong-murmur2-va-sticky.mjs</code> and test what happens when a developer passes <code>key = ""</code> (empty string, 0 bytes) instead of <code>key = null</code> for 60 anonymous events — confirm whether all 60 events collapse into ONE single hot partition!</li>
  <li><strong>Experiment 2 (Tune Key Salting):</strong> In a copy of <code>03-mo-phong-hot-partition-va-salting.mjs</code>, change <code>SHOP-FLASH</code>'s salt factor from <code>K = 4</code> to <code>K = 2</code> and <code>K = 6</code>. Record how <code>Max tin/P</code>, <code>Lag đỉnh</code>, and <code>Xả sạch</code> change — and note why <code>K = 6</code> does not guarantee hitting 6 distinct partitions under hash modulo (hash collisions can put two salts onto the same partition!).</li>
  <li><strong>LabFlow Design Exercise:</strong> Write a 4-row key-contract table for your LabFlow project (topics: <code>labflow.bookings</code>, <code>labflow.equipment.loans</code>, <code>labflow.iot.telemetry</code>, <code>labflow.pageviews</code>) specifying for each: exact UTF-8 key format (or <code>null</code>), why that granularity is chosen, and what hot-partition risk could occur.</li>
</ol>
<p><strong>Done when:</strong> You have run all 4 scripts cleanly, observed 60/60 empty-string keys collapsing into 1 partition, compared <code>K = 2</code> vs <code>K = 4</code> vs <code>K = 6</code> in your copy of Demo 3, and written your 4-topic LabFlow key contract ready for <a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2.5</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Partitioner</span><span class="v">The producer component that decides which partition number receives each record after serialization and before batching.</span></div>
  <div class="kv"><span class="k">murmur2</span><span class="v">The fast non-cryptographic 32-bit hash algorithm used by Kafka's default Java client (and KafkaJS 2.x <code>DefaultPartitioner</code>) to map serialized key bytes deterministically to a partition.</span></div>
  <div class="kv"><span class="k">Sticky Partitioner</span><span class="v">The official Java client's default strategy for <code>key = null</code>: since KIP-794 (Kafka 3.3+/4.x), it stays on an available partition until roughly <code>batch.size</code> bytes are produced (<code>linger.ms</code> expiring alone does not force a switch, unlike KIP-480 in 2.4) and adapts to broker speed by default. (KafkaJS 2.x instead rotates per record.)</span></div>
  <div class="kv"><span class="k">Key Granularity</span><span class="v">The entity scope chosen as the partition key (e.g., <code>orderId</code> vs <code>customerId</code> vs <code>shopId</code>), trading off ordering breadth against load balance.</span></div>
  <div class="kv"><span class="k">Hot Partition (Key Skew)</span><span class="v">An uneven traffic distribution where one partition receives far more data than others, bottlenecking its single consumer and its leader broker.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking</span><span class="v">Collateral delay suffered by normal keys that happen to hash onto the same partition as a hot key and must wait behind its backlog.</span></div>
  <div class="kv"><span class="k">Key Salting</span><span class="v">Appending a bounded suffix (<code>#0..#(K-1)</code>) to a hot key to spread its traffic across multiple partitions at the cost of global ordering for that key.</span></div>
  <div class="kv"><span class="k">Utils.toPositive</span><span class="v">Bitwise sign-masking (<code>hash &amp; 0x7fffffff</code>) that guarantees a non-negative integer — avoiding the <code>Math.abs(Integer.MIN_VALUE) &lt; 0</code> bug in Java.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>The official Java Partitioner follows four branches in exact priority order: explicit partition → Custom Partitioner (if configured) → non-null key byte hash (<code>murmur2</code> over <em>all</em> partitions) → null-key KIP-794 adaptive Sticky Partitioner (over <em>available</em> partitions). In KafkaJS, custom partitioners are called even when <code>message.partition</code> is set, so they must return <code>message.partition</code> explicitly.</li>
  <li>Partitioning operates on <strong>serialized bytes</strong>, not logical IDs: standardize on canonical UTF-8 string keys and compatible <code>murmur2</code> partitioners across Java and Node.js services (remembering <code>librdkafka</code> defaults to <code>consistent_random</code>/CRC32 and requires <code>partitioner=murmur2_random</code>).</li>
  <li>Choose the finest key granularity that still preserves required business ordering (typically <code>orderId</code> for orders, <code>accountId</code> for wallet ledgers, <code>null</code> for unordered telemetry/guest events) — and remember same key also needs causal emit order, <code>enable.idempotence=true</code>, and sequential consumer processing.</li>
  <li>Never pass a sentinel fallback like <code>"GUEST"</code> or empty string <code>""</code> when you mean "no key" — pass <code>null</code> so traffic spreads evenly across available partitions (using KIP-794 Sticky batching on the Java client, or per-record rotation in KafkaJS 2.x).</li>
  <li>A hot partition cannot be cured by adding more consumers or more partitions alone; fix it with finer natural keys, <code>key = null</code>, dedicated whale topics (bulkhead), or Key Salting (when ordering across shards isn't required).</li>
  <li>Never increase partition count in place on a live key-ordered topic — migrate cleanly via a versioned topic (<code>v1 → v2</code>), and in Java custom partitioners always use <code>hash &amp; 0x7fffffff</code> instead of <code>Math.abs(hash)</code>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative producer configuration reference including <code>partitioner.class</code>, <code>batch.size</code>, <code>linger.ms</code>, and partitioning semantics.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Kafka Architecture &amp; Partitioning Guides</span><span class="lc-sub">Clear guides on choosing partition keys, Sticky Partitioner behavior, and mitigating skewed partitions.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation</span><span class="lc-sub">Node.js producer guide covering <code>Partitioners.DefaultPartitioner</code> (Java murmur2-compatible), <code>LegacyPartitioner</code>, and custom partitioners.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Official Spring Boot reference for configuring <code>KafkaTemplate</code>, key serializers, and producer partitioners.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, automatic restarts for unhealthy Kafka consumers (2023)</span><span class="lc-sub">Real production engineering postmortem on monitoring per-partition offset progress and lag instead of naive broker connectivity.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · Producer</span>
<h2>Key chia partition quyết định cả thứ tự lẫn khả năng mở rộng — chọn sai là 5/6 consumer ngồi chơi trong khi 1 consumer chết đuối</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a> bạn đã thấy vì sao thứ tự chỉ tồn tại bên trong từng partition, và ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Bài 2.1</a> bạn đã lần theo dây chuyền 6 bước bên trong một Kafka Producer: ngay sau khi Serializer (bộ tuần tự hoá) biến key và value thành mảng byte thô, bộ phận <strong>Partitioner (bộ chia partition)</strong> sẽ quyết định bản ghi này rơi vào partition nào. Đúng một quyết định ấy nắm giữ hai lực đối nghịch nhau: <strong>giữ thứ tự nghiêm ngặt</strong> (mọi sự kiện của cùng một đơn hàng phải vào chung một partition) và <strong>rải tải đều</strong> (không partition nào bị dồn phần lớn lưu lượng). Học xong bài này, bạn sẽ nắm chắc cả bốn nhánh quyết định của Partitioner gồm phép băm <code>murmur2</code> và <strong>Sticky Partitioner (bộ chia bám dính)</strong> của client Java (KIP-794 ở Kafka 3.3+/4.x), biết cách giữ key đơn hàng nhất quán giữa dịch vụ Java và Node.js, đồng thời chẩn đoán và xử lý <strong>hot partition (partition nóng / key lệch)</strong> bằng số đo chạy thật.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">Queues &amp; Background Jobs — Bài 3.4</a> (vì sao hàng đợi BullMQ đảo thứ tự khi chạy song song/retry, nhóm theo khoá và khoá lạc quan trong worker), <a href="/courses/mongodb/learn?lessonSlug=mgo-7-5-shard-key">MongoDB — Bài 7.5</a> (độ phân tán giá trị cardinality và độ lệch tần suất của shard key), và <a href="/courses/system-design/learn?lessonSlug=sysd-3-2-cache">System Design — Bài 3.2</a> (hot key trong cache). Bài này không giảng lại hàng đợi việc, cache hay sharding CSDL; toàn bộ dung lượng đi sâu vào <strong>Partitioner bên trong Kafka Producer</strong>, băm mảng byte giữa nhiều ngôn ngữ lập trình, cơ chế gom lô của Sticky Partitioner khi <code>key = null</code>, hợp đồng key cho đơn hàng xuyên microservice và cách trị hot partition đặc thù của Kafka.</p></div>

<h3>1. Bốn nhánh quyết định của Partitioner — một bản ghi chọn "làn đường" thế nào?</h3>
<p>Hãy liên tưởng một trung tâm phân loại kiện hàng có 6 băng chuyền đánh số từ <code>P0</code> đến <code>P5</code>. Mỗi thùng hàng đi vào có thể dán (hoặc không dán) một mã nhãn ở vỏ thùng — đó là <strong>key (khoá phân vùng)</strong>. Nhân viên đứng đầu băng chuyền chính là <strong>Partitioner (bộ chia partition)</strong>: ở client Java chính thức, trước khi đẩy thùng lên băng chuyền, producer tuân theo đúng 4 nhánh luật theo thứ tự ưu tiên cứng:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhánh 1</span><span class="lz-t">Chỉ định partition tường minh</span><span class="lz-d">Nếu bản ghi truyền rõ số hiệu partition (vd <code>new ProducerRecord(topic, 2, key, val)</code>), producer Java đẩy thẳng vào <code>P2</code> và bỏ qua hoàn toàn Partitioner. (Lưu ý ở KafkaJS: ngay cả khi bản ghi đã có <code>message.partition</code>, KafkaJS vẫn gọi custom partitioner — nên hàm tự viết phải tự kiểm tra và trả về <code>message.partition</code>!)</span></div>
  <div class="lz-step"><span class="lz-k">Nhánh 2</span><span class="lz-t">Custom Partitioner (nếu có)</span><span class="lz-d">Khi bạn cấu hình <code>partitioner.class</code> (Java) hoặc <code>createPartitioner</code> (KafkaJS), mã tự viết được gọi <strong>trước</strong> cả hai nhánh băm key và Sticky mặc định — ghi đè hoàn toàn Nhánh 3–4. Hữu ích khi cần cô lập tải, nhưng rất nguy hiểm nếu các dịch vụ cài khác nhau.</span></div>
  <div class="lz-step"><span class="lz-k">Nhánh 3</span><span class="lz-t">Có key (<code>key != null</code>) → băm</span><span class="lz-d">Khi không chỉ định partition và không đặt custom partitioner, nếu <code>key != null</code> thì client Java mặc định băm <em>mảng byte đã tuần tự hoá của key</em> bằng <code>toPositive(murmur2(keyBytes)) % numPartitions</code> trên <strong>MỌI</strong> partition của topic.</span></div>
  <div class="lz-step"><span class="lz-k">Nhánh 4</span><span class="lz-t">Không key → Sticky (client Java)</span><span class="lz-d">Khi <code>key == null</code>, client Java chính thức từ Kafka 3.3+/4.x (KIP-794) dùng bộ chia bám dính thích ứng có sẵn (<strong>Sticky Partitioner</strong>): bám vào một partition khả dụng cho tới khi đã dồn khoảng <code>batch.size</code> byte vào partition đó (hết <code>linger.ms</code> <em>không</em> tự làm đổi) và mặc định còn tính tới tốc độ/tải của broker để ưu tiên broker nhanh hơn. Ngược lại, <code>DefaultPartitioner</code> của KafkaJS 2.x xoay vòng từng bản ghi trên các partition khả dụng (vẫn rải tải đều nhưng không bám dính theo lô như Java).</span></div>
</div>

<p>Có ba chi tiết ở Nhánh 3 và Nhánh 4 mà hầu như người mới nào cũng dễ vấp:</p>
<ul>
  <li><strong>Partitioner băm mảng <code>byte[]</code> thô, KHÔNG nhìn "ý nghĩa" của key:</strong> Nhớ lại <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Bài 2.1</a>: Serializer chạy <em>trước</em> Partitioner. Nghĩa là chuỗi UTF-8 <code>"1001"</code> (4 byte <code>31 30 30 31</code>), số nguyên 32-bit <code>1001</code> (4 byte <code>00 00 03 e9</code>), số <code>Long</code> 64-bit <code>1001L</code> (8 byte) và chuỗi dính khoảng trắng thừa <code>" 1001 "</code> (6 byte) cho ra bốn giá trị băm khác hẳn nhau và rơi sang những partition khác nhau!</li>
  <li><strong>Vì sao Sticky Partitioner của client Java thay thế Round-Robin cho <code>key = null</code> (KIP-480 → KIP-794):</strong> Ở các bản client Java cũ (trước 2.4), bản ghi không key bị xoay vòng <code>P0 → P1 → P2 → P3 → P4 → P5 → P0</code> từng tin một. Khi tải tới theo đợt nhỏ, mỗi partition mới kịp nhận 1–2 tin thì đã hết <code>linger.ms</code> phải gửi đi — tạo ra hàng chục lô nhỏ xíu, tốn CPU broker và giảm hiệu quả nén. Kafka 2.4 (<strong>KIP-480</strong>) đưa vào Sticky Partitioner đổi partition khi đầy lô hoặc hết <code>linger.ms</code>. Từ Kafka 3.3 trở đi — gồm <strong>Kafka 4.x</strong> (<strong>KIP-794</strong>) — bộ chia có sẵn được tinh chỉnh sâu hơn: chỉ đổi sang partition khác sau khi đã dồn khoảng <code>batch.size</code> byte vào partition hiện tại (hết <code>linger.ms</code> không tự làm đổi), và mặc định còn tính tới tốc độ phản hồi của từng broker để đẩy nhiều lô hơn tới broker khoẻ hơn mà vẫn rải đều theo thời gian. (Cách tinh chỉnh <code>batch.size</code> và <code>linger.ms</code> học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>.)</li>
  <li><strong>Tương thích giữa Java và Node.js (KafkaJS 2.x) — khớp phần băm key, khác phần key null:</strong> Ở client Java chính thức, bản ghi có key dùng <code>murmur2(keyBytes)</code> (dương hoá bằng <code>&amp; 0x7fffffff</code>). Ở Node.js, <code>Partitioners.DefaultPartitioner</code> của KafkaJS 2.x chỉ tương thích <code>murmur2</code> với Java ở <strong>bản ghi có key</strong> (còn <code>LegacyPartitioner</code> đời cũ thì không tương thích và tuyệt đối không được trộn lẫn với Java trên cùng topic). Riêng khi <code>key = null</code>, Sticky (KIP-480/794) là hành vi của <strong>client Java</strong>: KafkaJS 2.x xoay vòng từng bản ghi trên các partition khả dụng — vẫn rải tải đều khi bỏ key nhưng không "bám dính" theo lô như client Java.</li>
</ul>

<p><strong>Chạy thử Demo 1 để thấy tận mắt cả ba tính chất bằng con số thật</strong> (đây là mô phỏng bằng Node.js — không phải broker Kafka thật; Phần A–B dùng phép băm byte 32-bit kiểu <code>murmur2</code> để chứng minh tính tất định theo byte, bẫy lệch mã hoá và xáo trộn khi đổi <code>6 → 8</code> partition, còn Phần C mô phỏng <strong>sticky đơn giản hoá kiểu cũ (KIP-480)</strong> để so số lô gửi với Round-Robin từng bản ghi; đừng suy luận ngược rằng key X trên mô phỏng sẽ rơi đúng số hiệu partition Y trên cụm Kafka thật vì số partition hoặc bộ chia thực tế có thể khác):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-2-key-partition/01-mo-phong-murmur2-va-sticky.mjs</span>
<span class="tok-comment">// Mô phỏng: (A) tính tất định của băm byte + bẫy lệch kiểu tuần tự hoá key,</span>
<span class="tok-comment">// (B) tác động khi tăng số partition 6 -&gt; 8,</span>
<span class="tok-comment">// (C) so sánh Round-Robin từng bản ghi vs Sticky Partitioner khi key = null.</span>
<span class="tok-comment">// Chạy: node chay/kafka-2-2-key-partition/01-mo-phong-murmur2-va-sticky.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 1: Băm byte theo key, đổi số partition và Sticky Partitioner ===&#92;n');

<span class="tok-comment">// Cài đặt phép băm 32-bit dạng murmur2 + dương hoá bit dấu (mô phỏng tính chất)</span>
function hashBytes32(buf) {
  const m = 0x5bd1e995;
  const r = 24;
  let h = (0x9747b28c ^ buf.length) &gt;&gt;&gt; 0;
  const len4 = buf.length &gt;&gt; 2;
  for (let i = 0; i &lt; len4; i++) {
    const i4 = i * 4;
    let k = (buf[i4] &amp; 0xff) | ((buf[i4 + 1] &amp; 0xff) &lt;&lt; 8) | ((buf[i4 + 2] &amp; 0xff) &lt;&lt; 16) | ((buf[i4 + 3] &amp; 0xff) &lt;&lt; 24);
    k = Math.imul(k, m);
    k ^= k &gt;&gt;&gt; r;
    k = Math.imul(k, m);
    h = Math.imul(h, m);
    h ^= k;
  }
  const rem = buf.length &amp; 3;
  const base = len4 * 4;
  if (rem === 3) h ^= (buf[base + 2] &amp; 0xff) &lt;&lt; 16;
  if (rem &gt;= 2) h ^= (buf[base + 1] &amp; 0xff) &lt;&lt; 8;
  if (rem &gt;= 1) {
    h ^= buf[base] &amp; 0xff;
    h = Math.imul(h, m);
  }
  h ^= h &gt;&gt;&gt; 13;
  h = Math.imul(h, m);
  h ^= h &gt;&gt;&gt; 15;
  return h &amp; 0x7fffffff; <span class="tok-comment">// dương hoá (bỏ bit dấu)</span>
}

function partitionForBytes(buf, numPartitions) {
  return hashBytes32(buf) % numPartitions;
}

<span class="tok-comment">// --- PHẦN A: Cùng byte -&gt; cùng partition; lệch mã hoá -&gt; lệch partition ---</span>
console.log('--- Phần A: Partitioner nhìn MẢNG BYTE, không nhìn "ý nghĩa" của key (N = 6) ---');
const N = 6;
const pNode = partitionForBytes(Buffer.from('1001', 'utf8'), N);
const pJavaUtf8 = partitionForBytes(Buffer.from('1001', 'utf8'), N);

const int32Buf = Buffer.alloc(4);
int32Buf.writeInt32BE(1001, 0);
const pJavaInt32 = partitionForBytes(int32Buf, N);

const int64Buf = Buffer.alloc(8);
int64Buf.writeBigInt64BE(1001n, 0);
const pJavaLong = partitionForBytes(int64Buf, N);

const pSpace = partitionForBytes(Buffer.from(' 1001 ', 'utf8'), N);

console.log(&#96;  Producer Node (UTF-8 "1001")   bytes=&#36;{Buffer.from('1001', 'utf8').toString('hex').padEnd(16)} -&gt; P&#36;{pNode}&#96;);
console.log(&#96;  Producer Java (UTF-8 "1001")   bytes=&#36;{Buffer.from('1001', 'utf8').toString('hex').padEnd(16)} -&gt; P&#36;{pJavaUtf8} (khớp: &#36;{pNode === pJavaUtf8})&#96;);
console.log(&#96;  Producer Java (Int32BE 1001)   bytes=&#36;{int32Buf.toString('hex').padEnd(16)} -&gt; P&#36;{pJavaInt32} (khớp UTF-8: &#36;{pNode === pJavaInt32})&#96;);
console.log(&#96;  Producer Java (Int64BE 1001L)  bytes=&#36;{int64Buf.toString('hex').padEnd(16)} -&gt; P&#36;{pJavaLong} (khớp UTF-8: &#36;{pNode === pJavaLong})&#96;);
console.log(&#96;  Producer lỗi  (UTF-8 " 1001 ") bytes=&#36;{Buffer.from(' 1001 ', 'utf8').toString('hex').padEnd(16)} -&gt; P&#36;{pSpace} (khớp UTF-8: &#36;{pNode === pSpace})&#96;);

<span class="tok-comment">// --- PHẦN B: Đổi số partition 6 -&gt; 8 làm bao nhiêu key đổi chỗ? ---</span>
console.log('&#92;n--- Phần B: Tăng số partition từ 6 -&gt; 8 trên 100 mã đơn hàng (ORD-0001..ORD-0100) ---');
let stayed = 0;
let remapped = 0;
const dist6 = new Array(6).fill(0);
const dist8 = new Array(8).fill(0);

for (let i = 1; i &lt;= 100; i++) {
  const key = &#96;ORD-&#36;{String(i).padStart(4, '0')}&#96;;
  const b = Buffer.from(key, 'utf8');
  const oldP = partitionForBytes(b, 6);
  const newP = partitionForBytes(b, 8);
  dist6[oldP]++;
  dist8[newP]++;
  if (oldP === newP) stayed++;
  else remapped++;
}
console.log(&#96;  Phân bố khi N=6: &#36;{dist6.map((c, i) =&gt; &#96;P&#36;{i}=&#36;{c}&#96;).join(' ')}&#96;);
console.log(&#96;  Phân bố khi N=8: &#36;{dist8.map((c, i) =&gt; &#96;P&#36;{i}=&#36;{c}&#96;).join(' ')}&#96;);
console.log(&#96;  Giữ nguyên partition: &#36;{stayed}/100 | Nhảy sang partition khác: &#36;{remapped}/100&#96;);

<span class="tok-comment">// --- PHẦN C: key = null — Round-Robin cũ vs Sticky Partitioner (mô phỏng đơn giản hoá kiểu KIP-480) ---</span>
console.log('&#92;n--- Phần C: key = null — 60 bản ghi (6 đợt x 10 tin, mỗi tin 500 B, batch.size = 2000 B = 4 tin/lô; mô phỏng sticky kiểu KIP-480) ---');
const BURSTS = 6;
const PER_BURST = 10;
const RECORD_BYTES = 500;
const BATCH_LIMIT = 2000; <span class="tok-comment">// 4 bản ghi là đầy 1 lô</span>

function simulateNullKey(mode) {
  let batchesSent = 0;
  let fullBatches = 0;
  let totalRecords = 0;
  const dist = new Array(N).fill(0);

  let rrIndex = 0;
  let stickyPartition = 0;
  let stickyBytes = 0;

  for (let burst = 0; burst &lt; BURSTS; burst++) {
    <span class="tok-comment">// Bộ đệm theo từng partition trong 1 cửa sổ linger.ms</span>
    const pendingBytes = new Array(N).fill(0);
    for (let j = 0; j &lt; PER_BURST; j++) {
      let target;
      if (mode === 'round-robin') {
        target = rrIndex % N;
        rrIndex++;
      } else {
        target = stickyPartition;
      }
      pendingBytes[target] += RECORD_BYTES;
      dist[target]++;
      totalRecords++;

      if (mode === 'sticky') {
        stickyBytes += RECORD_BYTES;
        if (stickyBytes &gt;= BATCH_LIMIT) {
          <span class="tok-comment">// Đủ lô: gửi ngay và xoay sang partition kế tiếp</span>
          batchesSent++;
          fullBatches++;
          pendingBytes[target] = 0;
          stickyBytes = 0;
          stickyPartition = (stickyPartition + 1) % N;
        }
      } else if (pendingBytes[target] &gt;= BATCH_LIMIT) {
        batchesSent++;
        fullBatches++;
        pendingBytes[target] = 0;
      }
    }
    <span class="tok-comment">// Cuối mỗi đợt (hết linger.ms): xả toàn bộ lô chưa đầy còn nằm trong bộ đệm</span>
    for (let p = 0; p &lt; N; p++) {
      if (pendingBytes[p] &gt; 0) {
        batchesSent++;
        pendingBytes[p] = 0;
        if (mode === 'sticky' &amp;&amp; p === stickyPartition) {
          stickyBytes = 0;
          stickyPartition = (stickyPartition + 1) % N;
        }
      }
    }
  }

  return {
    mode,
    totalRecords,
    batchesSent,
    fullBatches,
    avgRecordsPerBatch: (totalRecords / batchesSent).toFixed(2),
    dist,
  };
}

const rr = simulateNullKey('round-robin');
const st = simulateNullKey('sticky');

for (const res of [rr, st]) {
  console.log(
    &#96;  [&#36;{res.mode.padEnd(11)}] số lô gửi=&#36;{String(res.batchesSent).padStart(2)} | &#96; +
      &#96;lô đầy (4 tin)=&#36;{String(res.fullBatches).padStart(2)} | &#96; +
      &#96;TB tin/lô=&#36;{res.avgRecordsPerBatch} | phân bố: &#36;{res.dist.map((c, i) =&gt; &#96;P&#36;{i}=&#36;{c}&#96;).join(' ')}&#96;,
  );
}
console.log(
  &#96;  =&gt; Sticky giảm số lô gửi từ &#36;{rr.batchesSent} xuống &#36;{st.batchesSent} (giảm &#36;{rr.batchesSent - st.batchesSent} lô).&#96;,
);</code></pre>

<pre><code class="language-bash">node chay/kafka-2-2-key-partition/01-mo-phong-murmur2-va-sticky.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Băm byte theo key, đổi số partition và Sticky Partitioner ===

--- Phần A: Partitioner nhìn MẢNG BYTE, không nhìn "ý nghĩa" của key (N = 6) ---
  Producer Node (UTF-8 "1001")   bytes=31303031         -&gt; P0
  Producer Java (UTF-8 "1001")   bytes=31303031         -&gt; P0 (khớp: true)
  Producer Java (Int32BE 1001)   bytes=000003e9         -&gt; P1 (khớp UTF-8: false)
  Producer Java (Int64BE 1001L)  bytes=00000000000003e9 -&gt; P5 (khớp UTF-8: false)
  Producer lỗi  (UTF-8 " 1001 ") bytes=203130303120     -&gt; P5 (khớp UTF-8: false)

--- Phần B: Tăng số partition từ 6 -&gt; 8 trên 100 mã đơn hàng (ORD-0001..ORD-0100) ---
  Phân bố khi N=6: P0=22 P1=11 P2=15 P3=19 P4=19 P5=14
  Phân bố khi N=8: P0=11 P1=11 P2=19 P3=13 P4=16 P5=12 P6=10 P7=8
  Giữ nguyên partition: 28/100 | Nhảy sang partition khác: 72/100

--- Phần C: key = null — 60 bản ghi (6 đợt x 10 tin, mỗi tin 500 B, batch.size = 2000 B = 4 tin/lô; mô phỏng sticky kiểu KIP-480) ---
  [round-robin] số lô gửi=36 | lô đầy (4 tin)= 0 | TB tin/lô=1.67 | phân bố: P0=10 P1=10 P2=10 P3=10 P4=10 P5=10
  [sticky     ] số lô gửi=18 | lô đầy (4 tin)=12 | TB tin/lô=3.33 | phân bố: P0=12 P1=12 P2=6 P3=12 P4=12 P5=6
  =&gt; Sticky giảm số lô gửi từ 36 xuống 18 (giảm 18 lô).</div>

<p>Đọc kỹ ba khối kết quả vừa chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — thuật toán tất định nên máy bạn sẽ ra đúng con số này):</p>
<ul>
  <li>Ở <strong>Phần A</strong>, cả Node.js lẫn Java gửi chuỗi UTF-8 <code>"1001"</code> đều khớp nhau 100% về đúng một partition, trong khi Java dùng <code>IntegerSerializer</code> (<code>000003e9</code>), <code>LongSerializer</code> (<code>00000000000003e9</code>), hay chuỗi vô tình dính khoảng trắng (<code>" 1001 "</code>) lập tức bay sang những partition khác hẳn nhau — dù mắt người đọc cả bốn đều là "đơn 1001".</li>
  <li>Ở <strong>Phần B</strong>, chỉ đổi số chia modulo từ <code>6</code> lên <code>8</code> đã làm <strong>72/100</strong> mã đơn hàng đổi partition đích! (Vì sao Kafka không dùng Băm nhất quán — Consistent Hashing — để giảm tỉ lệ đổi chỗ? Vì số partition của Kafka được thiết kế cố định lâu dài và mỗi consumer đọc một dải log liên tục; kỹ thuật băm nhất quán bạn sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-4-2-consistent-hashing">Hệ thống phân tán — Bài 4.2</a>.)</li>
  <li>Ở <strong>Phần C</strong> (mô phỏng sticky đơn giản hoá kiểu cũ KIP-480 — đổi partition khi đầy lô hoặc xả cuối cửa sổ <code>linger.ms</code>), Sticky Partitioner giảm đúng một nửa <strong>số lô (record batch)</strong> từ <strong>36 xuống còn 18</strong>, tăng số lô đầy 4 tin từ <strong>0 lên 12 lô</strong> (tăng gấp đôi kích thước lô trung bình từ <code>1.67</code> lên <code>3.33</code> tin/lô). Lưu ý ta đếm <em>số lô</em> chứ không phải số produce request mạng: một produce request tới cùng một broker có thể chở nhiều lô của nhiều partition nằm trên broker đó, nhưng giảm phân mảnh lô vẫn giảm chi phí đóng gói/CPU và cải thiện tỉ lệ nén rõ rệt. Ngoài ra, vì mỗi đợt 10 tin luôn chia <code>4/4/2</code> và bộ chia xoay tất định qua 6 partition, phân bố của mô phỏng là <code>12/12/6/12/12/6</code> — <strong>mô phỏng xoay tất định này giữ nguyên độ lệch 2:1 ở <code>P2</code>/<code>P5</code> dù chạy bao lâu</strong>; còn client Java thật chọn partition kế tiếp có yếu tố ngẫu nhiên (KIP-794 còn tính theo tải broker và không tự đổi khi chỉ hết <code>linger.ms</code> cho tới khi dồn đủ khoảng <code>batch.size</code> byte) nên không bị khoá vào mẫu lặp này và còn gom lô dày hơn nữa.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Trộn kiểu tuần tự hoá key hoặc thuật toán Partitioner giữa dịch vụ Java và Node.js.</strong> Hãy tưởng tượng Dịch vụ Đơn hàng (Spring Boot) cấu hình <code>LongSerializer</code> cho <code>orderId = 1001L</code>, còn Dịch vụ Thanh toán (Node.js / KafkaJS) gửi <code>key: "1001"</code> dạng chuỗi UTF-8 — hoặc một dịch vụ Node.js cũ còn cấu hình <code>LegacyPartitioner</code> thay vì <code>DefaultPartitioner</code>. Cả hai dịch vụ đều biên dịch xanh, chạy unit test xanh và ghi vào cùng một topic, nhưng các sự kiện của CÙNG MỘT ĐƠN lại văng sang hai partition khác nhau và âm thầm làm vỡ thứ tự trên production. Hãy thống nhất toàn công ty: dùng <strong>chuỗi UTF-8 chuẩn hoá</strong> (cắt khoảng trắng, cố định tiền tố như <code>"ORD-1001"</code>) và bộ chia tương thích <code>murmur2</code> ở mọi ngôn ngữ.</p></div>

<h3>2. Giữ thứ tự theo đơn hàng — chọn key ở "đúng hạt" (granularity)</h3>
<p>Hãy liên tưởng hồ sơ bệnh án trong bệnh viện. Bạn <em>không</em> cần toàn bộ bệnh nhân trong bệnh viện phải xếp chung một hàng dọc duy nhất (thứ tự toàn cục — global ordering), vì ảnh chụp X-quang của Bệnh nhân A chẳng liên quan gì đến xét nghiệm máu của Bệnh nhân B. Thứ bạn <em>thực sự cần</em> là mọi tờ phiếu trong <strong>hồ sơ của Bệnh nhân A</strong> phải được đọc đúng trình tự thời gian: nhập viện → chẩn đoán → kê đơn → xuất viện.</p>
<p>Trong Kafka, chọn partition key chính là chọn <strong>độ mịn của phạm vi giữ thứ tự (key granularity)</strong>. Chọn quá thô thì tạo nút cổ chai; chọn quá mịn (hoặc bỏ trống) thì mất thứ tự ngay chỗ nghiệp vụ cần:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1 partition (Toàn cục)</span><span class="lz-v">Giữ thứ tự tuyệt đối cả topic — nhưng trần thông lượng bị khoá cứng ở đúng 1 consumer mỗi nhóm. Hầu như chỉ dùng cho topic cấu hình/điều khiển cực nhỏ.</span></div>
  <div class="lz-layer"><span class="lz-k">Trạng thái / Quốc gia</span><span class="lz-v">Số giá trị phân biệt (cardinality) cực thấp (vd 5 trạng thái đơn hoặc 1 nước chiếm 95%). Vừa gây hot partition nặng, vừa xé nát vòng đời một đơn sang nhiều partition!</span></div>
  <div class="lz-layer"><span class="lz-k">Tenant / Shop / Phòng</span><span class="lz-v">Cardinality trung bình. Giữ thứ tự trong từng shop/phòng, nhưng chỉ cần một shop flash sale hay một giảng đường đông là sinh hot partition ngay.</span></div>
  <div class="lz-layer"><span class="lz-k">Khách hàng / Tài khoản</span><span class="lz-v">Cardinality cao. Dùng khi cần giữ thứ tự xuyên nhiều giao dịch của cùng một người (vd sổ cái ví điện tử trừ/hoàn tiền, cập nhật hồ sơ cá nhân).</span></div>
  <div class="lz-layer"><span class="lz-k">Mã đơn hàng / Mã đặt phòng</span><span class="lz-v">Điểm ngọt lý tưởng cho vòng đời đơn hàng/đặt phòng: cardinality rất cao, rải đều khắp các partition, giữ thứ tự chặt chẽ cho từng đơn.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>key = null</code></span><span class="lz-v">Không giữ thứ tự; rải đều qua các partition khả dụng (client Java dùng Sticky Partitioner KIP-794 để gom lô tối ưu; KafkaJS 2.x xoay vòng từng bản ghi). Lý tưởng cho log truy cập, lượt xem trang, chỉ số đo đạc độc lập.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Miền nghiệp vụ / Dòng sự kiện</th>
      <th>Key khuyến nghị</th>
      <th>Vì sao hạt này đúng (và hỏng gì nếu chọn sai)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Vòng đời đơn thương mại điện tử (<code>ORDER_PLACED → PAID → PACKED → SHIPPED → DELIVERED</code>)</td>
      <td><code>orderId</code> (vd <code>"ORD-0042"</code>)</td>
      <td>Mọi bước của một đơn vào chung một partition; hàng nghìn đơn chạy song song. Dùng <code>status</code> làm vỡ thứ tự đơn; dùng <code>shopId</code> dễ dính lệch tải khi flash sale.</td>
    </tr>
    <tr>
      <td>Biến động số dư ví / ngân hàng (<code>DEPOSIT</code>, <code>WITHDRAW</code>, <code>REFUND</code>)</td>
      <td><code>accountId</code></td>
      <td>Hai đơn hàng khác nhau của cùng một khách đều chạm cùng một số dư; nếu key theo <code>orderId</code> thì lệnh hoàn tiền và lệnh rút tiền có thể đua nhau trên hai partition khác nhau.</td>
    </tr>
    <tr>
      <td>Đặt phòng lab trên LabFlow</td>
      <td><code>bookingId</code> (hoặc <code>roomId</code> nếu cần tuần tự hoá lịch phòng)</td>
      <td>Key theo <code>bookingId</code> giữ đúng vòng đời một lượt đặt; key theo <code>roomId</code> xếp mọi lượt đặt phòng B204 vào một làn (cẩn thận nếu một hội trường lớn chiếm quá nhiều sự kiện).</td>
    </tr>
    <tr>
      <td>Cảm biến IoT trên LabFlow (nhiệt độ, độ ẩm)</td>
      <td><code>deviceId</code> (hoặc <code>null</code> nếu cảnh báo không cần thứ tự)</td>
      <td>Giữ đúng chuỗi thời gian cho từng cảm biến. Nếu một cảm biến lỗi bắn dồn dập gấp trăm lần bình thường, hãy cô lập nó (xem Mục 3 và Demo 4).</td>
    </tr>
    <tr>
      <td>Lượt xem trang / nhật ký truy cập khách vãng lai</td>
      <td><code>null</code> (hoặc <code>sessionId</code> nếu cần gom theo phiên)</td>
      <td>Rải đều tải sang mọi partition khả dụng (gom lô bám dính ở client Java, xoay vòng từng tin ở KafkaJS 2.x) và tránh sai lầm gán cứng <code>key = "GUEST"</code> làm cháy một partition.</td>
    </tr>
  </tbody>
</table>

<p><strong>Chuyện gì hỏng khi hai dịch vụ lệch định dạng key, chọn sai hạt key, hay tăng số partition trực tiếp lúc đơn đang chạy?</strong> Chạy Demo 2 với 40 đơn hàng thương mại điện tử × 5 bước vòng đời = 200 sự kiện trên 6 partition (mỗi partition có tốc độ consumer lệch nhẹ như container thật). Chú ý Kịch bản D2 còn chứng minh <strong>cách tăng số partition an toàn</strong> cho topic cần thứ tự: để các đơn cũ đi hết vòng đời trên <code>orders.v1</code> (6 partition) trong khi đơn mới đi vào <code>orders.v2</code> (9 partition):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-2-key-partition/02-mo-phong-thu-tu-don-hang.mjs</span>
<span class="tok-comment">// Mô phỏng 40 đơn hàng thương mại điện tử x 5 bước vòng đời = 200 sự kiện trên 6 partition:</span>
<span class="tok-comment">//   Kịch bản A: Cùng key=orderId (đồng nhất UTF-8 giữa mọi dịch vụ)</span>
<span class="tok-comment">//   Kịch bản B: Lệch định dạng key giữa 2 dịch vụ (Order Service gửi "ORD-0001", Payment Service gửi "0001")</span>
<span class="tok-comment">//   Kịch bản C: Chọn sai hạt key (key=status — cardinality quá thấp, vỡ thứ tự đơn)</span>
<span class="tok-comment">//   Kịch bản D: Tăng partition an toàn bằng topic phiên bản mới (orders.v1 -&gt; orders.v2) vs tăng trực tiếp</span>
<span class="tok-comment">// Chạy: node chay/kafka-2-2-key-partition/02-mo-phong-thu-tu-don-hang.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 2: Giữ thứ tự đơn hàng — lệch key giữa dịch vụ, sai hạt key và đổi số partition ===&#92;n');

const STEPS = ['ORDER_PLACED', 'PAID', 'PACKED', 'SHIPPED', 'DELIVERED'];
const NUM_ORDERS = 40;

function hashStr(str) {
  const buf = Buffer.from(str, 'utf8');
  let h = 2166136261;
  for (let i = 0; i &lt; buf.length; i++) {
    h ^= buf[i];
    h = Math.imul(h, 16777619);
  }
  return h &amp; 0x7fffffff;
}

<span class="tok-comment">// Mô phỏng consumer group đọc song song: mỗi partition có tốc độ xử lý khác nhau đôi chút</span>
function consumeAndVerify(partitions) {
  const speeds = [2, 6, 1, 5, 3, 4, 2, 5, 3]; <span class="tok-comment">// thời gian xử lý mỗi tin theo từng partition</span>
  const cursors = partitions.map(() =&gt; 0);
  const nextReady = partitions.map((_, i) =&gt; speeds[i % speeds.length]);

  const expectedStep = new Map(); <span class="tok-comment">// orderId -&gt; chỉ số bước kỳ vọng (0..4)</span>
  const brokenOrders = new Set();
  let outOfOrderEvents = 0;
  const sampleErrors = [];

  const total = partitions.reduce((s, p) =&gt; s + p.length, 0);
  let processed = 0;

  while (processed &lt; total) {
    <span class="tok-comment">// Chọn partition có bản ghi hoàn thành sớm nhất ở nhịp hiện tại</span>
    let pick = -1;
    let bestTime = Infinity;
    for (let p = 0; p &lt; partitions.length; p++) {
      if (cursors[p] &lt; partitions[p].length &amp;&amp; nextReady[p] &lt; bestTime) {
        bestTime = nextReady[p];
        pick = p;
      }
    }
    const rec = partitions[pick][cursors[pick]++];
    nextReady[pick] += speeds[pick % speeds.length];
    processed++;

    const wantIdx = expectedStep.get(rec.orderId) ?? 0;
    const gotIdx = STEPS.indexOf(rec.step);
    if (gotIdx !== wantIdx) {
      outOfOrderEvents++;
      brokenOrders.add(rec.orderId);
      if (sampleErrors.length &lt; 3) {
        sampleErrors.push(&#96;&#36;{rec.orderId}: nhận &#36;{rec.step} (P&#36;{pick}, key="&#36;{rec.key}") khi đang chờ &#36;{STEPS[wantIdx] ?? 'DONE'}&#96;);
      }
    } else {
      expectedStep.set(rec.orderId, wantIdx + 1);
    }
  }

  return {
    dist: partitions.map((p) =&gt; p.length),
    outOfOrderEvents,
    brokenOrders: brokenOrders.size,
    sampleErrors,
  };
}

function runScenario(label, numPartitions, keyFn) {
  const partitions = Array.from({ length: numPartitions }, () =&gt; []);
  for (let stepIdx = 0; stepIdx &lt; STEPS.length; stepIdx++) {
    for (let i = 1; i &lt;= NUM_ORDERS; i++) {
      const orderId = &#96;ORD-&#36;{String(i).padStart(4, '0')}&#96;;
      const step = STEPS[stepIdx];
      const { partition, key } = keyFn({ orderId, num: i, step, stepIdx, numPartitions });
      partitions[partition].push({ orderId, step, key });
    }
  }
  const r = consumeAndVerify(partitions);
  console.log(&#96;&#36;{label}:&#96;);
  console.log(&#96;  Phân bố: &#36;{r.dist.map((c, idx) =&gt; &#96;P&#36;{idx}=&#36;{c}&#96;).join(' ')}&#96;);
  console.log(&#96;  Sự kiện sai thứ tự: &#36;{r.outOfOrderEvents}/&#36;{NUM_ORDERS * STEPS.length} | Đơn vỡ trạng thái: &#36;{r.brokenOrders}/&#36;{NUM_ORDERS}&#96;);
  for (const e of r.sampleErrors) console.log(&#96;  Ví dụ lỗi: &#36;{e}&#96;);
  console.log('');
}

<span class="tok-comment">// Kịch bản A: Chuẩn — mọi dịch vụ cùng dùng key = "ORD-0001"</span>
runScenario('Kịch bản A (ĐÚNG) — Mọi dịch vụ thống nhất key = orderId ("ORD-0001", 6 partition)', 6, ({ orderId, numPartitions }) =&gt; ({
  key: orderId,
  partition: hashStr(orderId) % numPartitions,
}));

<span class="tok-comment">// Kịch bản B: Lệch tiền tố key giữa 2 microservice (Payment Service gửi "0001" thay vì "ORD-0001")</span>
runScenario('Kịch bản B (SAI) — Payment Service quên tiền tố ("0001" thay vì "ORD-0001")', 6, ({ orderId, num, step, numPartitions }) =&gt; {
  const key = step === 'PAID' ? String(num).padStart(4, '0') : orderId;
  return { key, partition: hashStr(key) % numPartitions };
});

<span class="tok-comment">// Kịch bản C: Chọn sai hạt key (key = tên trạng thái -&gt; ít giá trị + xé đơn ra nhiều partition)</span>
runScenario('Kịch bản C (SAI) — Dùng key = status (5 trạng thái -&gt; vừa lệch partition, vừa vỡ thứ tự)', 6, ({ step, numPartitions }) =&gt; ({
  key: step,
  partition: hashStr(step) % numPartitions,
}));

<span class="tok-comment">// Kịch bản D1: Tăng partition trực tiếp 6 -&gt; 9 giữa chừng (sau bước PAID)</span>
runScenario('Kịch bản D1 (BẪY) — Tăng trực tiếp 6 -&gt; 9 partition khi 40 đơn đang chạy dở', 9, ({ orderId, stepIdx }) =&gt; {
  const activeN = stepIdx &lt; 2 ? 6 : 9;
  return { key: orderId, partition: hashStr(orderId) % activeN };
});

<span class="tok-comment">// Kịch bản D2: Di trú an toàn sang topic mới orders.v2 (9 partition):</span>
<span class="tok-comment">// 20 đơn mở trước mốc cắt vẫn đi hết vòng đời trên orders.v1 (6P), 20 đơn mới đi trọn trên orders.v2 (9P)</span>
const v1Parts = Array.from({ length: 6 }, () =&gt; []);
const v2Parts = Array.from({ length: 9 }, () =&gt; []);
for (let stepIdx = 0; stepIdx &lt; STEPS.length; stepIdx++) {
  for (let i = 1; i &lt;= NUM_ORDERS; i++) {
    const orderId = &#96;ORD-&#36;{String(i).padStart(4, '0')}&#96;;
    const step = STEPS[stepIdx];
    if (i &lt;= 20) {
      v1Parts[hashStr(orderId) % 6].push({ orderId, step, key: orderId });
    } else {
      v2Parts[hashStr(orderId) % 9].push({ orderId, step, key: orderId });
    }
  }
}
const rV1 = consumeAndVerify(v1Parts);
const rV2 = consumeAndVerify(v2Parts);
console.log('Kịch bản D2 (ĐÚNG) — Di trú an toàn: 20 đơn cũ xả hết trên orders.v1 (6P), 20 đơn mới vào orders.v2 (9P):');
console.log(&#96;  orders.v1 (6P): sai thứ tự=&#36;{rV1.outOfOrderEvents}/100, đơn vỡ=&#36;{rV1.brokenOrders}/20&#96;);
console.log(&#96;  orders.v2 (9P): sai thứ tự=&#36;{rV2.outOfOrderEvents}/100, đơn vỡ=&#36;{rV2.brokenOrders}/20&#96;);
console.log(&#96;  Tổng cộng: sai thứ tự=&#36;{rV1.outOfOrderEvents + rV2.outOfOrderEvents}/200, đơn vỡ=&#36;{rV1.brokenOrders + rV2.brokenOrders}/40&#96;);</code></pre>

<pre><code class="language-bash">node chay/kafka-2-2-key-partition/02-mo-phong-thu-tu-don-hang.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Giữ thứ tự đơn hàng — lệch key giữa dịch vụ, sai hạt key và đổi số partition ===

Kịch bản A (ĐÚNG) — Mọi dịch vụ thống nhất key = orderId ("ORD-0001", 6 partition):
  Phân bố: P0=25 P1=45 P2=40 P3=35 P4=35 P5=20
  Sự kiện sai thứ tự: 0/200 | Đơn vỡ trạng thái: 0/40

Kịch bản B (SAI) — Payment Service quên tiền tố ("0001" thay vì "ORD-0001"):
  Phân bố: P0=28 P1=43 P2=39 P3=34 P4=33 P5=23
  Sự kiện sai thứ tự: 22/200 | Đơn vỡ trạng thái: 7/40
  Ví dụ lỗi: ORD-0009: nhận PACKED (P2, key="ORD-0009") khi đang chờ PAID
  Ví dụ lỗi: ORD-0021: nhận PACKED (P2, key="ORD-0021") khi đang chờ PAID
  Ví dụ lỗi: ORD-0009: nhận SHIPPED (P2, key="ORD-0009") khi đang chờ PAID

Kịch bản C (SAI) — Dùng key = status (5 trạng thái -&gt; vừa lệch partition, vừa vỡ thứ tự):
  Phân bố: P0=0 P1=40 P2=40 P3=80 P4=0 P5=40
  Sự kiện sai thứ tự: 160/200 | Đơn vỡ trạng thái: 40/40
  Ví dụ lỗi: ORD-0001: nhận SHIPPED (P2, key="SHIPPED") khi đang chờ ORDER_PLACED
  Ví dụ lỗi: ORD-0002: nhận SHIPPED (P2, key="SHIPPED") khi đang chờ ORDER_PLACED
  Ví dụ lỗi: ORD-0003: nhận SHIPPED (P2, key="SHIPPED") khi đang chờ ORDER_PLACED

Kịch bản D1 (BẪY) — Tăng trực tiếp 6 -&gt; 9 partition khi 40 đơn đang chạy dở:
  Phân bố: P0=28 P1=36 P2=28 P3=23 P4=26 P5=17 P6=9 P7=18 P8=15
  Sự kiện sai thứ tự: 63/200 | Đơn vỡ trạng thái: 21/40
  Ví dụ lỗi: ORD-0004: nhận PACKED (P6, key="ORD-0004") khi đang chờ ORDER_PLACED
  Ví dụ lỗi: ORD-0011: nhận PACKED (P8, key="ORD-0011") khi đang chờ ORDER_PLACED
  Ví dụ lỗi: ORD-0017: nhận PACKED (P6, key="ORD-0017") khi đang chờ ORDER_PLACED

Kịch bản D2 (ĐÚNG) — Di trú an toàn: 20 đơn cũ xả hết trên orders.v1 (6P), 20 đơn mới vào orders.v2 (9P):
  orders.v1 (6P): sai thứ tự=0/100, đơn vỡ=0/20
  orders.v2 (9P): sai thứ tự=0/100, đơn vỡ=0/20
  Tổng cộng: sai thứ tự=0/200, đơn vỡ=0/40</div>

<p>Hãy soi kỹ <strong>Kịch bản B</strong> — đây là kiểu lỗi cực kỳ hiểm khi đi làm trong hệ microservice nhiều đội: nhìn bảng phân bố tải trông hoàn toàn đẹp (<code>P0=28 .. P5=23</code>), mọi JSON payload đều hợp lệ, thậm chí 33/40 đơn vẫn "may mắn" chạy đúng (vì <code>PAID</code> tình cờ vẫn được xử lý trước <code>PACKED</code> — partition chứa nó chạy kịp — hoặc <code>"0001"</code> và <code>"ORD-0001"</code> tình cờ băm vào cùng một partition). Vậy mà <strong>7/40 đơn âm thầm vỡ trạng thái</strong> chỉ vì Payment Service quên mất tiền tố <code>"ORD-"</code>! Ở Kịch bản C (<code>key = status</code>), hai partition ngồi chơi trắng tay (<code>P0=0, P4=0</code>) trong khi <strong>40/40 đơn vỡ sạch</strong>. Còn ở Kịch bản D2, di trú sang topic phiên bản mới <code>orders.v2</code> kéo số đơn vỡ từ <strong>21/40 về tròn 0/40</strong>.</p>

<div class="callout warn"><p><strong>"Cùng key = cùng partition" chỉ là điều kiện CẦN, chưa đủ để giữ đúng thứ tự đầu-cuối!</strong> Kafka chỉ bảo toàn thứ tự bản ghi được <em>ghi vào log của partition</em>. Ngay cả khi mọi tin đều dùng chung một <code>orderId</code>, thứ tự vẫn có thể vỡ nếu thiếu ba điều kiện sau:</p>
<ol>
  <li><strong>Thứ tự phát nghiệp vụ ở phía Producer:</strong> Nếu Order Service và Payment Service gửi độc lập không phối hợp (vd Payment bắn <code>PAID</code> xong trước khi Order kịp ghi <code>ORDER_PLACED</code>, hoặc một bên bị trễ mạng), Kafka cứ tin nào tới trước ghi trước — cùng key không thể tự sắp xếp lại cuộc đua giữa hai service.</li>
  <li><strong>Bật Idempotent Producer khi retry (<code>enable.idempotence=true</code>):</strong> Nếu bạn tắt idempotence (<code>enable.idempotence=false</code>) mà vẫn để nhiều request chạy song song trên một kết nối (<code>max.in.flight.requests.per.connection &gt; 1</code>), một lô lỗi được thử gửi lại có thể rơi <em>sau</em> lô mới hơn đã ghi thành công, làm đảo thứ tự ngay trong partition! Luôn giữ <code>enable.idempotence=true</code> (mặc định từ Kafka 3.0+/4.x — xem <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>).</li>
  <li><strong>Xử lý tuần tự ở phía Consumer:</strong> Đọc đúng thứ tự từ một partition rồi vẫn bị vỡ nếu consumer đẩy các bản ghi cùng key sang thread pool xử lý song song, hoặc đẩy bản ghi lỗi sang retry topic riêng trong khi cho các sự kiện mới hơn của cùng đơn hàng vượt lên chạy trước (học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>).</li>
</ol></div>

<div class="note-ct"><p><strong>Liên hệ thực tế từ <code>cuongthai.com</code> và dự án LabFlow:</strong> Trên chính <code>cuongthai.com</code>, hai sự cố thật từng xảy ra do để nhiều tiến trình cùng ghi đè lên một đích mà không ép qua một làn tuần tự duy nhất: ngày <strong>03/07/2026 &amp; 06/07/2026</strong>, hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau (làm feed trả 500 vì schema đi sau ảnh mới, container chết <code>Exited (137)</code> + sinh container mồ côi); và ngày <strong>19–20/08/2026</strong>, nhiều phiên làm việc cùng bấm phát hành app desktop làm số phiên bản tăng 11 lần trong 4,5 giờ và dựng hai lượt chồng lên cùng một bản phát hành. Trong Kafka, gắn đúng một entity key nhất quán chính là cách ép mọi thay đổi của cùng một thực thể đi vào đúng một làn có thứ tự — và ở <strong>Mốc dự án Chương 2 cho LabFlow</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2.5</a>), bạn sẽ chốt rõ định dạng key UTF-8 cho từng topic của LabFlow (<code>bookingId</code> cho <code>labflow.bookings</code>, <code>deviceId</code> cho <code>labflow.iot.telemetry</code>) để producer Node.js và Spring Boot không bao giờ lệch nhau.</p></div>

<h3>3. Key lệch (Hot Partition / Data Skew) — khi 1 partition gánh 80% tải và kéo sập cả nhóm consumer</h3>
<p>Hãy hình dung siêu thị có 6 quầy thu ngân, mỗi quầy quét được 40 món/phút (tổng năng lực cả siêu thị là 240 món/phút). Tổng khách hôm nay chỉ mua 200 món/phút — dư sức phục vụ! Thế nhưng có một khách buôn đẩy 120 món vào đúng Quầy #2, còn vài khách lẻ xui xẻo cầm phiếu xếp hàng Quầy #2 cũng bị kẹt cứng phía sau. Kết quả: 5 thu ngân kia ngồi bấm điện thoại, còn Quầy #2 ùn tắc dài ra tới tận cửa!</p>
<p>Trong Kafka, <strong>hot partition (partition nóng / lệch dữ liệu — data skew)</strong> nguy hiểm hơn nút cổ chai thông thường gấp nhiều lần vì ba cơ chế cộng hưởng:</p>
<ol>
  <li><strong>Mỗi partition chỉ có tối đa 1 consumer trong một nhóm (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>):</strong> Bạn KHÔNG thể giải cứu hot partition bằng cách bật thêm consumer! Kể cả khi bạn bật 20 container consumer cho topic 6 partition, 14 container sẽ ngồi không hoàn toàn, 5 container đọc xong phần nhỏ trong nháy mắt, còn <strong>đúng 1 container</strong> gánh trọn cơn sóng lag.</li>
  <li><strong>Lệch đĩa, CPU và băng thông ngay trên broker:</strong> Broker đang giữ Leader của partition nóng (và các Follower của nó) bị đầy đĩa và nghẽn I/O trước tiên, trong khi chỉ số CPU/đĩa <em>trung bình</em> của cả cụm nhìn vẫn xanh mướt.</li>
  <li><strong>Nghẽn đầu hàng (head-of-line blocking):</strong> Những đơn hàng nhỏ vô tội tình cờ băm rơi vào chung partition với key nóng bị kẹt hàng dài chờ phía sau, khiến khách thường cũng bị trễ oan!</li>
</ol>

<p>Bốn thủ phạm đứng sau gần như mọi vụ hot partition ngoài đời:</p>
<ul>
  <li><strong>Sentinel key (key mặc định/giữ chỗ):</strong> Gán <code>key = "GUEST"</code>, <code>"ANONYMOUS"</code>, <code>"UNKNOWN"</code> hoặc <code>"0"</code> cho khách chưa đăng nhập — gom toàn bộ lưu lượng vãng lai vào đúng một partition!</li>
  <li><strong>Key có độ phân tán (cardinality) quá thấp:</strong> Chia theo <code>status</code>, <code>country</code> (vd 95% <code>"VN"</code>), <code>eventType</code> hay giá trị <code>boolean</code>.</li>
  <li><strong>Thực thể "cá voi" (whale entity / phân phối lệch mạnh):</strong> Ngày flash sale Shopee một gian hàng lớn hoặc một sản phẩm hot chiếm nửa số đơn toàn sàn, một khách hàng doanh nghiệp siêu lớn trong phần mềm B2B SaaS, hoặc một cảm biến IoT bị lỗi bắn bản tin liên tục không ngừng nghỉ.</li>
  <li><strong>Custom Partitioner tự viết bị lỗi toán học:</strong> Ví dụ chỉ băm các ID số chẵn rồi chia lấy dư cho số partition chẵn, bỏ trống sạch các partition lẻ!</li>
</ul>

<p>Dưới đây là bốn cách xử lý hot partition thực chiến — cùng cái giá đánh đổi của từng cách:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chọn key tự nhiên ở hạt mịn hơn</div><div class="lz-nsub">Đổi từ <code>shopId</code> sang <code>orderId</code> (hoặc từ <code>buildingId</code> sang <code>deviceId</code>) khi nghiệp vụ chỉ cần giữ thứ tự theo từng đơn/thiết bị. Không tốn thêm độ phức tạp, vẫn giữ trọn thứ tự chỗ cần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bỏ key (<code>key = null</code>) nếu không cần thứ tự</div><div class="lz-nsub">Thay <code>key = "GUEST"</code> bằng <code>key = null</code>. Ở client Java, Sticky Partitioner (KIP-794) vừa rải tải sang các partition khả dụng vừa gom lô hiệu quả; ở KafkaJS 2.x, <code>DefaultPartitioner</code> xoay vòng từng bản ghi trên các partition khả dụng — ở cả hai client tải đều được rải đều thay vì đốt cháy một partition.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Key Salting — rắc muối vào key nóng (<code>SHOP-FLASH#0..K-1</code>)</div><div class="lz-nsub">Gắn thêm hậu tố giới hạn <code>0..(K-1)</code> cho riêng key cá voi để xé tải của nó ra <code>K</code> mảnh. <strong>Đánh đổi:</strong> không còn thứ tự tuyệt đối trên toàn bộ cá voi (chỉ giữ thứ tự trong từng mảnh muối), nên consumer phía sau phải gộp kết quả hai tầng (hợp nhất cho đếm lượt xem, thống kê, đo lường hoặc cập nhật có tính giao hoán).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tách topic riêng / vách ngăn cô lập (Bulkhead)</div><div class="lz-nsub">Đẩy riêng khách hàng cá voi, sự kiện flash sale hoặc cảm biến IoT ồn ào sang một topic riêng (hoặc vùng partition riêng) để khách hàng bình thường không bao giờ bị vạ lây nghẽn đầu hàng.</div></div></div>
</div>

<p><strong>Đo tận mắt mức độ tàn phá — và hiệu quả sửa lỗi — trong Demo 3.</strong> Ta mô phỏng cụm 6 partition, mỗi consumer xử lý được 40 tin/nhịp (<strong>tổng năng lực cụm = 240 tin/nhịp</strong>), đón 1.200 sự kiện rải trong 6 nhịp (<strong>200 tin/nhịp — nhỏ hơn năng lực cả cụm!</strong>). Lưu ý Trường hợp 5 (<code>key = null</code>) dùng <strong>mô phỏng sticky đơn giản hoá kiểu cũ</strong> (đổi partition sau mỗi lô cố định 10 tin, chưa tính bộ đếm byte và trọng số tốc độ broker kiểu KIP-794 ở Kafka 3.3+/4.x). Hãy nhìn xem lag đỉnh, thời gian xả sạch và độ trễ của khách thường bị kéo dài khủng khiếp ra sao khi có <code>"GUEST"</code> hay <code>"SHOP-FLASH"</code>, rồi xem <code>Key Salting (K = 4)</code> và <code>key = null</code> giải cứu hệ thống thế nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-2-key-partition/03-mo-phong-hot-partition-va-salting.mjs</span>
<span class="tok-comment">// Mô phỏng tác động của Hot Partition (key lệch) trên cụm 6 partition:</span>
<span class="tok-comment">//   Năng lực consumer group: 6 consumer x 40 tin/nhịp = 240 tin/nhịp.</span>
<span class="tok-comment">//   Tải vào: 1.200 sự kiện rải đều trong 6 nhịp (200 tin/nhịp &lt; 240 tin/nhịp năng lực toàn cụm!).</span>
<span class="tok-comment">//   So sánh 5 trường hợp: Chuẩn, Bẫy "GUEST" (60%), Cá voi "SHOP-FLASH" (50%), Salting K=4, Sửa bằng key=null.</span>
<span class="tok-comment">// Chạy: node chay/kafka-2-2-key-partition/03-mo-phong-hot-partition-va-salting.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 3: Hot Partition (key lệch) vs Key Salting — đo lag đỉnh và thời gian xả hàng ===&#92;n');

const NUM_PARTITIONS = 6;
const CAPACITY_PER_CONSUMER = 40; <span class="tok-comment">// 40 tin/nhịp mỗi partition -&gt; tổng cụm = 240 tin/nhịp</span>
const ARRIVAL_TICKS = 6;
const EVENTS_PER_TICK = 200; <span class="tok-comment">// tổng 1.200 tin (&lt; năng lực 240/nhịp của cụm!)</span>

function hashStr(str) {
  const buf = Buffer.from(str, 'utf8');
  let h = 2166136261;
  for (let i = 0; i &lt; buf.length; i++) {
    h ^= buf[i];
    h = Math.imul(h, 16777619);
  }
  return h &amp; 0x7fffffff;
}

function simulateCluster(name, generateKey) {
  const queues = Array.from({ length: NUM_PARTITIONS }, () =&gt; []);
  const totals = new Array(NUM_PARTITIONS).fill(0);
  const peakLag = new Array(NUM_PARTITIONS).fill(0);
  let normalMaxDelay = 0;
  let stickyCursor = 0;
  let tick = 0;

  while (tick &lt; ARRIVAL_TICKS || queues.some((q) =&gt; q.length &gt; 0)) {
    <span class="tok-comment">// 1. Nạp sự kiện mới của nhịp hiện tại (nếu còn trong 6 nhịp đến)</span>
    if (tick &lt; ARRIVAL_TICKS) {
      for (let i = 0; i &lt; EVENTS_PER_TICK; i++) {
        const globalSeq = tick * EVENTS_PER_TICK + i;
        const { key, isNormalUser } = generateKey(globalSeq);
        let p;
        if (key === null) {
          <span class="tok-comment">// Mô phỏng sticky đơn giản hoá kiểu cũ (đổi partition sau mỗi lô cố định 10 tin)</span>
          p = Math.floor(stickyCursor / 10) % NUM_PARTITIONS;
          stickyCursor++;
        } else {
          p = hashStr(key) % NUM_PARTITIONS;
        }
        queues[p].push({ arrivedAt: tick, isNormalUser });
        totals[p]++;
      }
    }

    <span class="tok-comment">// Ghi nhận lag trước khi tiêu thụ của nhịp này</span>
    for (let p = 0; p &lt; NUM_PARTITIONS; p++) {
      if (queues[p].length &gt; peakLag[p]) peakLag[p] = queues[p].length;
    }

    <span class="tok-comment">// 2. Mỗi consumer xử lý tối đa CAPACITY_PER_CONSUMER tin trên partition của nó</span>
    for (let p = 0; p &lt; NUM_PARTITIONS; p++) {
      const batch = queues[p].splice(0, CAPACITY_PER_CONSUMER);
      for (const item of batch) {
        const delay = tick - item.arrivedAt;
        if (item.isNormalUser &amp;&amp; delay &gt; normalMaxDelay) {
          normalMaxDelay = delay;
        }
      }
    }

    tick++;
    if (tick &gt; 200) break; <span class="tok-comment">// chốt an toàn</span>
  }

  const maxLoad = Math.max(...totals);
  const minLoad = Math.min(...totals);
  const hotP = totals.indexOf(maxLoad);
  const avgLoad = (ARRIVAL_TICKS * EVENTS_PER_TICK) / NUM_PARTITIONS;
  const skewRatio = (maxLoad / avgLoad).toFixed(2);
  const maxPeakLag = Math.max(...peakLag);
  const avgPeakLag = (peakLag.reduce((a, b) =&gt; a + b, 0) / NUM_PARTITIONS).toFixed(1);

  console.log(&#96;&#36;{name}:&#96;);
  console.log(&#96;  Phân bố (1.200 tin): &#36;{totals.map((c, i) =&gt; &#96;P&#36;{i}=&#36;{c}&#96;).join(' ')}&#96;);
  console.log(
    &#96;  Nóng nhất: P&#36;{hotP}=&#36;{maxLoad} tin (gấp &#36;{skewRatio}x trung bình &#36;{avgLoad}, ít nhất=&#36;{minLoad})&#96;,
  );
  console.log(
    &#96;  Lag đỉnh nóng nhất=&#36;{maxPeakLag} tin (TB 6 partition=&#36;{avgPeakLag}) | Thời gian xả sạch=&#36;{tick} nhịp | Trễ tối đa của khách thường=&#36;{normalMaxDelay} nhịp&#92;n&#96;,
  );

  return { name, maxLoad, skewRatio, maxPeakLag, drainTicks: tick, normalMaxDelay };
}

<span class="tok-comment">// 1. Cơ sở chuẩn: 1.200 mã đơn rải đều</span>
const r1 = simulateCluster('Trường hợp 1 (CHUẨN) — key = orderId phân tán đều', (seq) =&gt; ({
  key: &#96;ORD-&#36;{seq}&#96;,
  isNormalUser: true,
}));

<span class="tok-comment">// 2. Bẫy sentinel key: 60% khách chưa đăng nhập bị gán cứng key = "GUEST"</span>
const r2 = simulateCluster('Trường hợp 2 (BẪY SENTINEL) — 60% sự kiện dùng key = "GUEST"', (seq) =&gt; {
  if (seq % 10 &lt; 6) return { key: 'GUEST', isNormalUser: false };
  return { key: &#96;USER-&#36;{seq % 200}&#96;, isNormalUser: true };
});

<span class="tok-comment">// 3. Cá voi flash sale: 50% đơn dồn vào 1 shop "SHOP-FLASH", dùng key = shopId</span>
const r3 = simulateCluster('Trường hợp 3 (CÁ VOI FLASH SALE) — key = shopId ("SHOP-FLASH" chiếm 50%)', (seq) =&gt; {
  if (seq % 2 === 0) return { key: 'SHOP-FLASH', isNormalUser: false };
  return { key: &#96;SHOP-&#36;{(seq % 200) + 1}&#96;, isNormalUser: true };
});

<span class="tok-comment">// 4. Rắc muối (Key Salting K=4) cho riêng "SHOP-FLASH" -&gt; "SHOP-FLASH#0..3"</span>
const r4 = simulateCluster('Trường hợp 4 (KEY SALTING K=4) — "SHOP-FLASH#0..3" cho cá voi, shop thường giữ nguyên', (seq) =&gt; {
  if (seq % 2 === 0) {
    const salt = (seq / 2) % 4;
    return { key: &#96;SHOP-FLASH#&#36;{salt}&#96;, isNormalUser: false };
  }
  return { key: &#96;SHOP-&#36;{(seq % 200) + 1}&#96;, isNormalUser: true };
});

<span class="tok-comment">// 5. Khách vãng lai đổi từ "GUEST" sang key = null (Sticky)</span>
const r5 = simulateCluster('Trường hợp 5 (SỬA BẪY SENTINEL) — Khách vãng lai gửi key = null (Sticky)', (seq) =&gt; {
  if (seq % 10 &lt; 6) return { key: null, isNormalUser: false };
  return { key: &#96;USER-&#36;{seq % 200}&#96;, isNormalUser: true };
});

console.log('=== TỔNG HỢP SO SÁNH (tổng tải = 200 tin/nhịp &lt; năng lực cụm 240 tin/nhịp) ===');
console.log('Kịch bản                         | Max tin/P | Độ lệch | Lag đỉnh | Xả sạch | Trễ khách thường');
console.log('---------------------------------+-----------+---------+----------+---------+-----------------');
for (const [label, r] of [
  ['1. Chuẩn (key=orderId)          ', r1],
  ['2. Bẫy sentinel ("GUEST" 60%)   ', r2],
  ['3. Cá voi ("SHOP-FLASH" 50%)    ', r3],
  ['4. Salting K=4 ("SHOP-FLASH#i") ', r4],
  ['5. Sửa sentinel (key=null)      ', r5],
]) {
  console.log(
    &#96;&#36;{label} | &#36;{String(r.maxLoad).padStart(9)} | &#36;{String(r.skewRatio + 'x').padStart(7)} | &#96; +
      &#96;&#36;{String(r.maxPeakLag).padStart(8)} | &#36;{String(r.drainTicks + ' nhịp').padStart(7)} | &#36;{r.normalMaxDelay} nhịp&#96;,
  );
}</code></pre>

<pre><code class="language-bash">node chay/kafka-2-2-key-partition/03-mo-phong-hot-partition-va-salting.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: Hot Partition (key lệch) vs Key Salting — đo lag đỉnh và thời gian xả hàng ===

Trường hợp 1 (CHUẨN) — key = orderId phân tán đều:
  Phân bố (1.200 tin): P0=209 P1=194 P2=193 P3=195 P4=198 P5=211
  Nóng nhất: P5=211 tin (gấp 1.05x trung bình 200, ít nhất=193)
  Lag đỉnh nóng nhất=37 tin (TB 6 partition=36.2) | Thời gian xả sạch=6 nhịp | Trễ tối đa của khách thường=0 nhịp

Trường hợp 2 (BẪY SENTINEL) — 60% sự kiện dùng key = "GUEST":
  Phân bố (1.200 tin): P0=72 P1=102 P2=102 P3=66 P4=66 P5=792
  Nóng nhất: P5=792 tin (gấp 3.96x trung bình 200, ít nhất=66)
  Lag đỉnh nóng nhất=592 tin (TB 6 partition=110.0) | Thời gian xả sạch=20 nhịp | Trễ tối đa của khách thường=14 nhịp

Trường hợp 3 (CÁ VOI FLASH SALE) — key = shopId ("SHOP-FLASH" chiếm 50%):
  Phân bố (1.200 tin): P0=684 P1=96 P2=102 P3=120 P4=114 P5=84
  Nóng nhất: P0=684 tin (gấp 3.42x trung bình 200, ít nhất=84)
  Lag đỉnh nóng nhất=484 tin (TB 6 partition=95.0) | Thời gian xả sạch=18 nhịp | Trễ tối đa của khách thường=12 nhịp

Trường hợp 4 (KEY SALTING K=4) — "SHOP-FLASH#0..3" cho cá voi, shop thường giữ nguyên:
  Phân bố (1.200 tin): P0=84 P1=246 P2=252 P3=270 P4=264 P5=84
  Nóng nhất: P3=270 tin (gấp 1.35x trung bình 200, ít nhất=84)
  Lag đỉnh nóng nhất=70 tin (TB 6 partition=43.3) | Thời gian xả sạch=7 nhịp | Trễ tối đa của khách thường=1 nhịp

Trường hợp 5 (SỬA BẪY SENTINEL) — Khách vãng lai gửi key = null (Sticky):
  Phân bố (1.200 tin): P0=192 P1=222 P2=222 P3=186 P4=186 P5=192
  Nóng nhất: P1=222 tin (gấp 1.11x trung bình 200, ít nhất=186)
  Lag đỉnh nóng nhất=37 tin (TB 6 partition=33.3) | Thời gian xả sạch=6 nhịp | Trễ tối đa của khách thường=0 nhịp

=== TỔNG HỢP SO SÁNH (tổng tải = 200 tin/nhịp &lt; năng lực cụm 240 tin/nhịp) ===
Kịch bản                         | Max tin/P | Độ lệch | Lag đỉnh | Xả sạch | Trễ khách thường
---------------------------------+-----------+---------+----------+---------+-----------------
1. Chuẩn (key=orderId)           |       211 |   1.05x |       37 |  6 nhịp | 0 nhịp
2. Bẫy sentinel ("GUEST" 60%)    |       792 |   3.96x |      592 | 20 nhịp | 14 nhịp
3. Cá voi ("SHOP-FLASH" 50%)     |       684 |   3.42x |      484 | 18 nhịp | 12 nhịp
4. Salting K=4 ("SHOP-FLASH#i")  |       270 |   1.35x |       70 |  7 nhịp | 1 nhịp
5. Sửa sentinel (key=null)       |       222 |   1.11x |       37 |  6 nhịp | 0 nhịp</div>

<p>Nhìn bảng tổng hợp vừa đo thật trên máy soạn (macOS arm64, Node v26.8.1). Dù tổng lưu lượng vào (<code>200 tin/nhịp</code>) <strong>thấp hơn rõ rệt</strong> năng lực toàn cụm (<code>240 tin/nhịp</code>):</p>
<ul>
  <li>Ở Trường hợp 2 (bẫy sentinel <code>"GUEST"</code>), riêng Partition 5 hứng tới <strong>792/1.200 tin</strong> (gấp <code>3.96x</code> mức trung bình), lag đỉnh vọt từ <strong>37 lên 592 tin</strong>, thời gian xả sạch tăng hơn gấp ba từ <strong>6 lên 20 nhịp</strong>, và người dùng đã đăng nhập vô tình chung P5 phải chờ oan tới <strong>14 nhịp</strong>! Chỉ cần sửa <code>"GUEST"</code> thành <code>null</code> (Trường hợp 5), lag đỉnh tụt ngay về <strong>37 tin</strong> và độ trễ khách thường về <strong>0 nhịp</strong>.</li>
  <li>Ở Trường hợp 3 (cá voi <code>"SHOP-FLASH"</code>), Partition 0 gánh <strong>684 tin</strong> và mất tới <strong>18 nhịp</strong> mới xả xong. Áp dụng <code>Key Salting K = 4</code> cho riêng <code>SHOP-FLASH#0..3</code> (Trường hợp 4) cắt lag đỉnh gần 7 lần (<strong>484 → 70 tin</strong>) và kéo thời gian xả xuống còn <strong>7 nhịp</strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ nhìn chỉ số trung bình của cụm, hoặc rắc muối (salting) bừa bãi lên key đang cần giữ thứ tự.</strong> Nhìn lại Trường hợp 2 ở trên: lag đỉnh <em>trung bình</em> của 6 partition chỉ có <code>110.0</code>, che giấu sạch cục ùn <code>592</code> tin đang nghẹn trên Partition 5! Luôn đặt cảnh báo trên <strong>lag tối đa theo từng partition (max partition lag)</strong>, đừng chỉ nhìn trung bình. Và trước khi rắc muối (salting), hãy tự hỏi: <em>"Consumer có cần thứ tự tuyệt đối giữa mọi sự kiện của cá voi này không?"</em> Nếu CÓ (vd trừ tiền tuần tự trên cùng một ví), rắc muối sẽ phá thứ tự giữa các mảnh — lúc đó phải tách topic/worker riêng có năng lực xử lý đơn-partition cao hơn hoặc đổi thiết kế cập nhật trạng thái.</p></div>

<h3>4. Mã thật ở cả Java và Node.js — kèm bẫy Custom Partitioner (chạy thật bằng JDK 21)</h3>
<p>Đôi khi bạn thật sự cần tự viết một <strong>Custom Partitioner (bộ chia partition tuỳ chỉnh)</strong> — ví dụ cô lập một cảm biến IoT bắn dữ liệu dồn dập (<code>SENSOR-BURST-*</code>) vào riêng Partition 0 (vách ngăn bulkhead) để các đơn đặt phòng LabFlow thường yên ổn chạy trên Partition <code>1..5</code> mà không bị nghẽn đầu hàng. Trước khi viết Custom Partitioner bằng Java, hãy tránh một trong những cái bẫy nổi tiếng nhất trong phỏng vấn Java backend: phép tính <code>key.hashCode() % numPartitions</code> có thể trả về <strong>SỐ ÂM</strong>, VÀ ngay cả <code>Math.abs(key.hashCode()) % numPartitions</code> <strong>VẪN RA SỐ ÂM</strong> khi <code>hashCode() == Integer.MIN_VALUE</code> (<code>-2147483648</code>), vì số nguyên 32-bit bù 2 không biểu diễn được <code>+2147483648</code>! Hàm <code>Utils.toPositive(int)</code> trong chính mã nguồn Apache Kafka né bẫy này bằng phép xoá bit dấu: <code>number &amp; 0x7fffffff</code>.</p>

<p>Chạy Demo 4 bằng OpenJDK 21 để chứng minh tận mắt cả bẫy <code>hashCode()</code> âm (dùng chuỗi kinh điển trong Java <code>"polygenelubricants"</code> có <code>hashCode()</code> đúng bằng <code>Integer.MIN_VALUE</code>) lẫn bộ chia vách ngăn cô lập cảm biến IoT:</p>

<pre><code class="language-java"><span class="tok-comment">// chay/kafka-2-2-key-partition/04-mo-phong-custom-partitioner.java</span>
<span class="tok-comment">// Mô phỏng bằng Java thuần (JDK 21, không cần thư viện ngoài):</span>
<span class="tok-comment">//   Phần 1: Bẫy kinh điển khi tự viết Custom Partitioner bằng hashCode() % N hoặc Math.abs(hashCode()) % N</span>
<span class="tok-comment">//           (chuỗi "polygenelubricants" có hashCode() == Integer.MIN_VALUE = -2147483648 -&gt; Math.abs VẪN ÂM!).</span>
<span class="tok-comment">//   Phần 2: Custom Partitioner cô lập cảm biến IoT ồn ào (SENSOR-BURST-*) vào riêng Partition 0</span>
<span class="tok-comment">//           để bảo vệ đơn đặt phòng thường (P1..P5) khỏi nghẽn đầu hàng.</span>
<span class="tok-comment">// Chạy: java chay/kafka-2-2-key-partition/04-mo-phong-custom-partitioner.java</span>

public class MoPhongCustomPartitioner {

    interface Partitioner {
        int partition(String topic, String key, int numPartitions);
    }

    <span class="tok-comment">// Cách ĐÚNG (giống Utils.toPositive của Apache Kafka): xoá bit dấu bằng &amp; 0x7fffffff</span>
    static int toPositive(int number) {
        return number &amp; 0x7fffffff;
    }

    <span class="tok-comment">// Custom Partitioner cô lập nguồn ồn ào (bulkhead):</span>
    <span class="tok-comment">// - Mọi key bắt đầu bằng "SENSOR-BURST-" -&gt; ép vào P0</span>
    <span class="tok-comment">// - Mọi key đặt phòng thường -&gt; băm đều vào P1..P(N-1)</span>
    static class LabFlowBulkheadPartitioner implements Partitioner {
        @Override
        public int partition(String topic, String key, int numPartitions) {
            if (numPartitions &lt;= 1) return 0;
            if (key != null &amp;&amp; key.startsWith("SENSOR-BURST-")) {
                return 0;
            }
            int regularCount = numPartitions - 1;
            int hash = (key == null) ? 0 : key.hashCode();
            return (toPositive(hash) % regularCount) + 1;
        }
    }

    public static void main(String[] args) {
        System.out.println("[MÔ PHỎNG — không phải Kafka thật]");
        System.out.println("=== Demo 4 (Java JDK 21): Bẫy hashCode() âm &amp; Custom Partitioner cô lập tải ===&#92;n");

        int numPartitions = 6;
        String[] testKeys = {
            "ORD-1001",
            "LAB-ROOM-B204-2026",
            "polygenelubricants" <span class="tok-comment">// chuỗi nổi tiếng trong Java có hashCode() == Integer.MIN_VALUE</span>
        };

        System.out.println("--- Phần 1: Bẫy hashCode() % 6 và Math.abs(hashCode()) % 6 ---");
        for (String key : testKeys) {
            int h = key.hashCode();
            int brokenMod = h % numPartitions;
            int brokenAbs = Math.abs(h) % numPartitions;
            int safePositive = toPositive(h) % numPartitions;
            System.out.printf(
                "  key=%-22s hashCode=%12d | h%%6=%2d | Math.abs(h)%%6=%2d | toPositive(h)%%6=%d%n",
                "&#92;"" + key + "&#92;"", h, brokenMod, brokenAbs, safePositive
            );
        }

        System.out.println("&#92;n--- Phần 2: LabFlowBulkheadPartitioner trên 150 sự kiện (60 cảm biến ồn + 90 đặt phòng) ---");
        Partitioner partitioner = new LabFlowBulkheadPartitioner();
        int[] totalCount = new int[numPartitions];
        int[] burstCount = new int[numPartitions];
        int[] bookingCount = new int[numPartitions];

        for (int i = 1; i &lt;= 60; i++) {
            int p = partitioner.partition("labflow.events", "SENSOR-BURST-TEMP-01", numPartitions);
            totalCount[p]++;
            burstCount[p]++;
        }
        for (int i = 1; i &lt;= 90; i++) {
            String bookingKey = String.format("BK-%04d", i);
            int p = partitioner.partition("labflow.events", bookingKey, numPartitions);
            totalCount[p]++;
            bookingCount[p]++;
        }

        for (int p = 0; p &lt; numPartitions; p++) {
            String role = (p == 0) ? "CÔ LẬP IoT ồn" : "Đặt phòng thường";
            System.out.printf(
                "  P%d (%-16s): tổng=%2d | SENSOR-BURST=%2d | BOOKING=%2d%n",
                p, role, totalCount[p], burstCount[p], bookingCount[p]
            );
        }
        System.out.println("  =&gt; 0/90 đơn đặt phòng bị kẹt chung hàng với cảm biến IoT ồn ào!");
    }
}</code></pre>

<pre><code class="language-bash">java chay/kafka-2-2-key-partition/04-mo-phong-custom-partitioner.java</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 4 (Java JDK 21): Bẫy hashCode() âm &amp; Custom Partitioner cô lập tải ===

--- Phần 1: Bẫy hashCode() % 6 và Math.abs(hashCode()) % 6 ---
  key="ORD-1001"             hashCode=  1993768940 | h%6= 2 | Math.abs(h)%6= 2 | toPositive(h)%6=2
  key="LAB-ROOM-B204-2026"   hashCode= -1598833943 | h%6=-5 | Math.abs(h)%6= 5 | toPositive(h)%6=3
  key="polygenelubricants"   hashCode= -2147483648 | h%6=-2 | Math.abs(h)%6=-2 | toPositive(h)%6=0

--- Phần 2: LabFlowBulkheadPartitioner trên 150 sự kiện (60 cảm biến ồn + 90 đặt phòng) ---
  P0 (CÔ LẬP IoT ồn   ): tổng=60 | SENSOR-BURST=60 | BOOKING= 0
  P1 (Đặt phòng thường): tổng=18 | SENSOR-BURST= 0 | BOOKING=18
  P2 (Đặt phòng thường): tổng=18 | SENSOR-BURST= 0 | BOOKING=18
  P3 (Đặt phòng thường): tổng=18 | SENSOR-BURST= 0 | BOOKING=18
  P4 (Đặt phòng thường): tổng=19 | SENSOR-BURST= 0 | BOOKING=19
  P5 (Đặt phòng thường): tổng=17 | SENSOR-BURST= 0 | BOOKING=17
  =&gt; 0/90 đơn đặt phòng bị kẹt chung hàng với cảm biến IoT ồn ào!</div>

<p>Đo trên máy soạn (macOS arm64, OpenJDK 21.0.9): <code>"LAB-ROOM-B204-2026".hashCode() % 6</code> cho ra <strong><code>-5</code></strong>, còn <code>Math.abs("polygenelubricants".hashCode()) % 6</code> vẫn cho ra <strong><code>-2</code></strong> — ném lỗi partition không hợp lệ ngay trên production! Chỉ có <code>toPositive(h) % 6</code> mới luôn nằm an toàn trong đoạn <code>[0, 5]</code>. Và ở Phần 2, <strong>0/90</strong> đơn đặt phòng bị kẹt chung hàng với cảm biến IoT bắn dồn dập.</p>

<p>Dưới đây là mã <strong>Java <code>kafka-clients</code> thật</strong> cho Custom Partitioner và cấu hình Producer (không chạy trong bài — cần broker Kafka và thư viện <code>org.apache.kafka:kafka-clients</code> trên máy bạn; hành vi tương đương đã chạy ở Demo 1 và Demo 4 phía trên):</p>

<pre><code class="language-java"><span class="tok-comment">// Java (org.apache.kafka:kafka-clients) — Custom Partitioner thật + class khởi tạo Producer</span>
import org.apache.kafka.clients.producer.*;
import org.apache.kafka.common.Cluster;
import org.apache.kafka.common.serialization.StringSerializer;
import org.apache.kafka.common.utils.Utils;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class LabFlowBulkheadKafkaPartitioner implements Partitioner {
    @Override
    public int partition(String topic, Object key, byte[] keyBytes,
                         Object value, byte[] valueBytes, Cluster cluster) {
        int numPartitions = cluster.partitionsForTopic(topic).size();
        if (numPartitions &lt;= 1) return 0;

        if (keyBytes == null) {
            <span class="tok-comment">// Dự phòng khi key null: băm valueBytes và đẩy vào P1..P(N-1) (né P0 của cảm biến ồn)</span>
            byte[] fallback = valueBytes != null ? valueBytes : new byte[0];
            return (Utils.toPositive(Utils.murmur2(fallback)) % (numPartitions - 1)) + 1;
        }
        String keyStr = new String(keyBytes, StandardCharsets.UTF_8);
        if (keyStr.startsWith("SENSOR-BURST-")) {
            return 0; <span class="tok-comment">// vách ngăn cô lập cảm biến ồn</span>
        }
        <span class="tok-comment">// Dùng sẵn Utils.murmur2 + Utils.toPositive của Kafka (không bao giờ dùng Math.abs!)</span>
        return (Utils.toPositive(Utils.murmur2(keyBytes)) % (numPartitions - 1)) + 1;
    }

    @Override public void close() {}
    @Override public void configure(Map&lt;String, ?&gt; configs) {}
}

<span class="tok-comment">// Đăng ký trong class khởi tạo producer riêng (chỉ dùng khi MỌI producer cùng tuân thủ một quy tắc!):</span>
class LabFlowProducerApp {
    public static void main(String[] args) {
        Properties props = new Properties();
        props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
        props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
        props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
        <span class="tok-comment">// Mặc định (không đặt partitioner.class): murmur2 cho bản ghi có key, Sticky thích ứng KIP-794 cho key=null</span>
        <span class="tok-comment">// Tuỳ chọn bộ chia vách ngăn tự viết (ghi đè cả hai nhánh mặc định):</span>
        props.put(ProducerConfig.PARTITIONER_CLASS_CONFIG, LabFlowBulkheadKafkaPartitioner.class.getName());

        try (KafkaProducer&lt;String, String&gt; producer = new KafkaProducer&lt;&gt;(props)) {
            producer.send(new ProducerRecord&lt;&gt;("labflow.events", "BK-0001", "{&#92;"event&#92;":&#92;"CREATED&#92;"}"));
        }
    }
}</code></pre>

<p>Và đây là mã <strong>Node.js <code>KafkaJS</code> thật</strong> tương ứng — chỉ rõ <code>Partitioners.DefaultPartitioner</code> (tương thích <code>murmur2</code> với Java ở <em>bản ghi có key</em>, còn khi <code>key = null</code> thì xoay vòng từng bản ghi trên các partition khả dụng) cùng hàm <code>bulkheadPartitioner</code> tuân thủ <strong>đúng y hệt quy tắc murmur2 + xử lý key null</strong> của lớp Java phía trên, tôn trọng <code>message.partition</code> tường minh và được gắn hẳn vào một producer (không chạy trong bài — cần broker Kafka và gói <code>kafkajs</code> trên máy bạn; nhớ kiểm tra hoạt động bảo trì dự án trên GitHub/npm, hoặc nếu chọn <code>@confluentinc/kafka-javascript</code> của Confluent thì lưu ý <code>librdkafka</code> mặc định dùng <code>consistent_random</code> (CRC32) nên phải đặt <code>partitioner: 'murmur2_random'</code> và chạy test đối chiếu với Java; hành vi tương đương đã chạy ở Demo 1–4 phía trên):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js (KafkaJS 2.x) — DefaultPartitioner vs custom bulkhead partitioner khớp Java từng bit</span>
import { Kafka, Partitioners } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-order-api', brokers: ['localhost:9092'] });

<span class="tok-comment">// 1. Mặc định khuyến nghị: khớp murmur2 với Java cho key UTF-8; xoay vòng từng tin khi key=null</span>
const producer = kafka.producer({
  createPartitioner: Partitioners.DefaultPartitioner,
});

await producer.connect();

<span class="tok-comment">// Bản ghi có key: giữ thứ tự chặt cho đơn ORD-1001 (chuỗi UTF-8 chuẩn hoá, không khoảng trắng thừa)</span>
await producer.send({
  topic: 'ecommerce.orders',
  messages: [
    { key: 'ORD-1001', value: JSON.stringify({ event: 'ORDER_PLACED', totalVnd: 450000 }) },
  ],
});

<span class="tok-comment">// Bản ghi không cần thứ tự (lượt xem trang khách vãng lai): truyền key: null thay vì "GUEST"!</span>
<span class="tok-comment">// Lưu ý: KafkaJS 2.x xoay vòng từng tin trên các partition khả dụng (không bám dính như Java Sticky) nhưng vẫn rải đều.</span>
await producer.send({
  topic: 'web.pageviews',
  messages: [
    { key: null, value: JSON.stringify({ path: '/courses/kafka', ts: Date.now() }) },
  ],
});

<span class="tok-comment">// 2. Custom bulkhead partitioner khớp từng bit với LabFlowBulkheadKafkaPartitioner bên Java</span>
function toPositiveMurmur2(buf) {
  const m = 0x5bd1e995;
  const r = 24;
  let h = (0x9747b28c ^ buf.length) | 0;
  const len4 = buf.length &gt;&gt; 2;
  for (let i = 0; i &lt; len4; i++) {
    const i4 = i * 4;
    let k = (buf[i4] &amp; 0xff) | ((buf[i4 + 1] &amp; 0xff) &lt;&lt; 8) | ((buf[i4 + 2] &amp; 0xff) &lt;&lt; 16) | ((buf[i4 + 3] &amp; 0xff) &lt;&lt; 24);
    k = Math.imul(k, m);
    k ^= k &gt;&gt;&gt; r;
    k = Math.imul(k, m);
    h = Math.imul(h, m);
    h ^= k;
  }
  const rem = buf.length &amp; 3;
  const base = len4 * 4;
  if (rem === 3) h ^= (buf[base + 2] &amp; 0xff) &lt;&lt; 16;
  if (rem &gt;= 2) h ^= (buf[base + 1] &amp; 0xff) &lt;&lt; 8;
  if (rem &gt;= 1) {
    h ^= buf[base] &amp; 0xff;
    h = Math.imul(h, m);
  }
  h ^= h &gt;&gt;&gt; 13;
  h = Math.imul(h, m);
  h ^= h &gt;&gt;&gt; 15;
  return h &amp; 0x7fffffff; <span class="tok-comment">// khớp tuyệt đối với Utils.toPositive(Utils.murmur2(bytes)) của Java</span>
}

const toBuf = (v) =&gt; (v == null ? Buffer.alloc(0) : Buffer.isBuffer(v) ? v : Buffer.from(String(v), 'utf8'));

const bulkheadPartitioner = () =&gt; ({ topic, partitionMetadata, message }) =&gt; {
  <span class="tok-comment">// KafkaJS vẫn gọi custom partitioner kể cả khi message.partition đã chỉ định — phải kiểm tra trước!</span>
  if (message.partition !== null &amp;&amp; message.partition !== undefined) return message.partition;

  const numPartitions = partitionMetadata.length;
  if (numPartitions &lt;= 1) return 0;

  if (message.key == null) {
    <span class="tok-comment">// Cùng quy tắc key null như bản Java: băm valueBytes rồi đẩy vào P1..P(N-1)</span>
    return (toPositiveMurmur2(toBuf(message.value)) % (numPartitions - 1)) + 1;
  }
  const keyBytes = toBuf(message.key);
  if (keyBytes.toString('utf8').startsWith('SENSOR-BURST-')) return 0;
  return (toPositiveMurmur2(keyBytes) % (numPartitions - 1)) + 1;
};

<span class="tok-comment">// Gắn bulkheadPartitioner vào producer chuyên dùng cho topic LabFlow:</span>
const bulkheadProducer = kafka.producer({
  createPartitioner: bulkheadPartitioner,
});</code></pre>

<p>Để kiểm chứng trực tiếp key và partition trên cụm Kafka KRaft Docker Compose trên máy bạn (dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>), mở hai cửa sổ terminal và gõ hai lệnh CLI thật sau (không chạy trong bài — chạy trên máy bạn với ảnh <code>apache/kafka:4.4.0</code>; cửa sổ consumer sẽ in rõ các cột <code>Partition:&lt;số&gt;  Offset:&lt;số&gt;  &lt;key&gt;  &lt;value&gt;</code> để bạn thấy mọi dòng mang key <code>ORD-1001</code> đều rơi vào đúng một số hiệu partition duy nhất):</p>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1 — Tạo topic 6 partition và gửi bản ghi kèm key (định dạng key:value)</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 &#92;
  --create --topic demo.orders --partitions 6 --replication-factor 1

docker exec -it kafka /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 &#92;
  --topic demo.orders --property parse.key=true --property key.separator=:
<span class="tok-comment"># Gõ thử từng dòng: ORD-1001:{"step":"ORDER_PLACED"} rồi ORD-1001:{"step":"PAID"}</span>

<span class="tok-comment"># Terminal 2 — Đọc từ đầu và in đủ cột Partition + Offset + Key + Value</span>
docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 &#92;
  --topic demo.orders --from-beginning &#92;
  --property print.partition=true --property print.offset=true --property print.key=true</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gắn Custom Partitioner ở một dịch vụ trong khi dịch vụ khác vẫn dùng bộ chia mặc định.</strong> Custom Partitioner là một cam kết vĩnh viễn xuyên nhiều đội ngũ: mọi dịch vụ Java, Node.js, Go và cả connector Kafka Connect ghi vào topic đó đều phải cài đặt giống hệt nhau từng dòng logic. Nếu đội bạn thật sự cần cô lập tải cho một khách hàng cá voi hoặc cảm biến IoT ồn ào, tạo hẳn một <strong>topic riêng</strong> (<code>labflow.iot.burst</code> tách khỏi <code>labflow.bookings</code>) gần như luôn sạch hơn và an toàn hơn là tự viết rồi đồng bộ Custom Partitioner qua nhiều ngôn ngữ.</p></div>

<h3>5. Câu hỏi "nếu… thì sao", bằng chứng thực tế và góc nhìn kẻ xấu</h3>
<p>Tự kiểm tra lại mô hình tư duy của bạn với bốn tình huống oái oăm hay gặp trên production:</p>
<ol>
  <li><strong>Nếu Leader của một partition tạm thời chết (offline) thì bản ghi có key rơi đi đâu?</strong> Với <code>key != null</code>, Kafka vẫn băm trên <strong>TẤT CẢ các partition</strong> của topic (không bỏ qua partition đang mất Leader). Đó là chủ ý thiết kế: âm thầm đẩy <code>ORD-1001</code> sang partition khác sẽ phá vỡ cam kết thứ tự! Thay vào đó, Producer đệm lại và thử gửi lại cho tới khi Leader hồi phục (hoặc báo lỗi <code>TimeoutException</code> sau khi hết <code>delivery.timeout.ms</code> — học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Bài 2.3</a>). Ngược lại, bản ghi <code>key = null</code> (Sticky trên client Java hoặc xoay vòng ở KafkaJS) sẽ tự động né partition đang mất Leader để gửi sang các partition khả dụng!</li>
  <li><strong>Nếu đặt <code>key = UUID ngẫu nhiên</code> cho mỗi sự kiện thì sao?</strong> Bạn chịu thiệt cả đôi đường: không có thứ tự nào cả (mỗi tin một key mới), tốn thêm CPU băm và lãng phí 36 byte/bản ghi trên mạng lẫn đĩa, ĐỒNG THỜI vô hiệu hoá hoàn toàn Log Compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>) vì không bao giờ có hai key nào trùng nhau. Nếu không cần thứ tự hay compaction, hãy truyền <code>key = null</code>!</li>
  <li><strong>Nếu bật Log Compaction (<code>cleanup.policy=compact</code>) mà Producer lại gửi <code>key = null</code> thì sao?</strong> Broker từ chối thẳng bản ghi đó! Log Compaction hoạt động bằng cách giữ lại bản ghi mới nhất <em>theo từng key</em>, nên không có key thì broker không biết nén theo cái gì (xem <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>).</li>
  <li><strong>Nếu cần tăng từ 6 lên 12 partition trên topic đang giữ thứ tự đơn hàng?</strong> Trước hết nhớ hai luật cứng của Kafka: Kafka <strong>không bao giờ cho giảm</strong> số partition của topic đã tạo (chỉ tăng một chiều), và khi tăng thì <strong>dữ liệu cũ không được chia lại</strong> — toàn bộ bản ghi cũ nằm nguyên ở <code>P0..P5</code> còn bản ghi mới mới băm chia dư 12 sang <code>P0..P11</code>. Vì vậy tuyệt đối không chạy thẳng <code>kafka-topics.sh --alter --partitions 12</code> khi đang có đơn chạy dở (Demo 2 Kịch bản D1 làm vỡ 21/40 đơn!). Ngay cả trên topic không cần thứ tự theo key vẫn có một bẫy khó thấy: producer thường cập nhật metadata và đẩy bản ghi vào các partition mới (<code>P6..P11</code>) <em>trước khi</em> consumer rebalance xong và được giao các partition đó — nếu consumer group đang đặt <code>auto.offset.reset=latest</code>, lúc mới nhận <code>P6..P11</code> chưa có committed offset nó sẽ nhảy thẳng tới cuối và <strong>âm thầm bỏ sót</strong> toàn bộ bản ghi đã ghi vào trong khoảng trống đó! Hãy tạo topic phiên bản mới (<code>orders.v2</code> gồm 12 partition), đẩy đơn mới sang <code>v2</code> trong khi xả hết đơn đang mở trên <code>v1</code> (Kịch bản D2: 0/40 đơn vỡ), hoặc tính dư số partition ngay từ ngày đầu (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>).</li>
</ol>

<p><strong>Bằng chứng thực tế (có nguồn chính thống):</strong> Ngày <strong>24/01/2023</strong>, Cloudflare đăng bài kỹ thuật <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em> trên blog chính thức: khi chạy consumer Kafka trên Kubernetes, phép kiểm tra sống (liveness probe) kiểu cũ chỉ kiểm xem client còn giữ kết nối tới broker hay không — nên một consumer bị kẹt cứng vẫn báo "khoẻ mạnh". Cloudflare đã chuyển sang giám sát <strong>committed offset và lag theo từng partition có thật sự tiến lên hay không</strong> để Kubernetes tự khởi động lại consumer kẹt. Khi dính hot partition, triệu chứng này hiện lên càng rõ rệt: lag của đúng một partition leo thang không dừng trong khi các partition còn lại trong cùng consumer group vẫn bình yên.</p>

<div class="callout danger"><p><strong>Góc nhìn kẻ xấu (kịch bản giả định — Tấn công làm nóng một partition / Algorithmic Hot-Partition DoS):</strong> Giả sử một API công khai đẩy mọi sự kiện tìm kiếm hoặc đặt hàng vào Kafka với <code>key = userId</code> (hoặc rơi về <code>key = "GUEST"</code> với khách chưa đăng nhập). Kẻ xấu phát hiện quy tắc này rồi bơm bão request bằng đúng một tài khoản — hoặc hàng nghìn request không đăng nhập cùng mang key <code>"GUEST"</code> — giữ tổng lưu lượng ngay dưới ngưỡng chặn toàn cục của cụm. Toàn bộ luồng tấn công đổ dồn vào <strong>đúng một partition</strong>, làm nghẹt consumer đọc partition đó và kéo mọi khách hàng thật không may băm trùng partition bị nghẽn đầu hàng (y hệt Demo 3 Trường hợp 2–3!).<br><strong>Cách phòng:</strong> (1) Chặn giới hạn tốc độ (rate limit) theo từng IP, từng user và từng tenant ngay ở lớp cửa ngõ (Cloudflare / nginx) <em>trước khi</em> đẩy vào Kafka; (2) tuyệt đối không gán khách chưa đăng nhập vào chung một sentinel key như <code>"GUEST"</code> — hãy dùng <code>key = null</code>; (3) không đẩy chuỗi đầu vào tuỳ tiện của người dùng trực tiếp vào hàm băm tự viết yếu; (4) thiết lập cảnh báo trên <strong>lag tối đa theo từng partition</strong> (xem <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>) để phát hiện hot partition ngay lập tức.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Định dạng key nằm ngay trong Hợp đồng Sự kiện (Event Contract):</strong> Mọi tài liệu topic và quy trình duyệt PR Schema đều ghi rõ trường làm partition key, định dạng chuỗi UTF-8 chuẩn hoá (vd <code>"ORD-{uuid}"</code> đã trim, không để đội này gửi <code>Long</code> nhị phân đội kia gửi chuỗi), và ghi rõ topic có phụ thuộc thứ tự hay compaction không.</li>
  <li><strong>Chuẩn hoá Partitioner xuyên ngôn ngữ bằng SDK nội bộ:</strong> Các công ty chạy song song Spring Boot (Java) và Node.js chuẩn hoá dùng key chuỗi UTF-8 và bộ chia tương thích <code>murmur2</code> cho bản ghi có key: mặc định của Java khớp với <code>Partitioners.DefaultPartitioner</code> của KafkaJS 2.x ở phần băm key (lưu ý khi <code>key = null</code>, chỉ client Java dùng Sticky Partitioner còn KafkaJS xoay vòng từng bản ghi). Đặc biệt cẩn thận với các client dựa trên <code>librdkafka</code> (C/C++/Python/Go của Confluent hay <code>@confluentinc/kafka-javascript</code>): mặc định của <code>librdkafka</code> là <code>consistent_random</code> (CRC32), <strong>KHÔNG khớp Java</strong>! Bắt buộc phải đặt rõ <code>partitioner=murmur2_random</code>, và với <code>@confluentinc/kafka-javascript</code> phải kiểm tra kỹ cấu hình partitioner rồi chạy bài test đối chiếu kết quả trên bộ key mẫu trước khi trộn chung topic với dịch vụ Java — lý tưởng nhất là đóng gói sẵn trong thư viện bọc nội bộ để lập trình viên mới không chọn nhầm <code>LegacyPartitioner</code> hay sai cấu hình.</li>
  <li><strong>Giám sát độ lệch theo từng partition, không chỉ nhìn trung bình cụm:</strong> Dashboard Prometheus/Grafana luôn vẽ <code>max_partition_lag</code>, tỉ lệ <code>max/avg</code> lượng tin vào mỗi partition và dung lượng đĩa theo từng broker (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Bài 10.2</a>).</li>
  <li><strong>Chốt chặn GitOps khi tăng số partition:</strong> Cấu hình topic quản lý bằng Terraform/GitOps. Mọi PR đòi tăng partition trên topic gắn nhãn <code>ordering=per-key</code> hoặc <code>cleanup.policy=compact</code> đều bị reviewer chặn lại để chuyển sang quy trình di trú topic phiên bản mới (<code>v1 → v2</code>).</li>
  <li><strong>Ưu tiên tách topic riêng thay vì Custom Partitioner:</strong> Chỉ dùng Custom Partitioner khi không còn lựa chọn nào khác, vì mọi ngôn ngữ Producer và Kafka Connect đều phải nhân bản và duy trì chính xác cùng một logic băm.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher: "Làm sao đảm bảo các sự kiện <code>ORDER_CREATED → ORDER_PAID → ORDER_CANCELLED</code> của cùng một đơn hàng luôn được xử lý đúng thứ tự trong Kafka?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> Đẩy mọi sự kiện của đơn đó vào cùng một topic với cùng <code>key = orderId</code> (thống nhất định dạng chuỗi UTF-8 ở mọi producer). Vì Kafka băm mảng byte của key một cách tất định (<code>murmur2(keyBytes) % numPartitions</code>) và mỗi partition chỉ giao cho tối đa một consumer trong nhóm, mọi bước của đơn đó sẽ nằm nối tiếp trong một partition. Tuy nhiên cùng key chỉ là điều kiện cần — để giữ đúng thứ tự đầu-cuối còn cần thêm 3 điều kiện: (1) phía producer các dịch vụ (Order, Payment) phải phát theo đúng thứ tự nghiệp vụ chứ không đua nhau gửi độc lập (Kafka chỉ giữ thứ tự ghi vào log); (2) giữ <code>enable.idempotence=true</code> để retry khi mạng chập chờn không đảo thứ tự các lô đang bay (<a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>); và (3) phía consumer xử lý tuần tự theo partition, không đẩy cùng một key sang thread pool chạy song song hay đẩy bản ghi lỗi sang retry topic để sự kiện sau vượt mặt (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Sao không tạo luôn topic 1 partition cho cả hệ thống khỏi lo thứ tự?" → Vì 1 partition khoá cứng cả consumer group ở tối đa 1 consumer hoạt động, bóp nghẹt thông lượng và không mở rộng ngang được.<br>
  <em>Lỗi trả lời hay gặp:</em> Nói "Kafka tự đảm bảo thứ tự toàn topic", nghĩ chỉ cần gắn cùng key là đủ mà quên mất cuộc đua giữa các producer/retry không idempotent/consumer song song, hoặc quên rằng tăng số partition trực tiếp giữa chừng sẽ phá vỡ thứ tự.</li>

  <li><strong>Junior: "Khi gửi bản ghi với <code>key = null</code> thì Kafka chia partition thế nào? Vì sao từ bản 2.4 Kafka bỏ kiểu chia vòng tròn từng bản ghi (round-robin)?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> Ở client Java chính thức, khi <code>key = null</code> Kafka dùng Sticky Partitioner thay cho Round-Robin từng bản ghi trước bản 2.4. Ở KIP-480 (Kafka 2.4), bộ chia bám vào một partition khả dụng cho tới khi đầy lô hoặc hết <code>linger.ms</code> rồi mới đổi. Từ Kafka 3.3 / 4.x (<strong>KIP-794</strong>), bộ chia có sẵn chỉ đổi sau khi đã dồn khoảng <code>batch.size</code> byte vào partition đó — hết <code>linger.ms</code> <em>không</em> tự làm đổi — và mặc định còn tính tới tốc độ/tải của broker để đẩy nhiều lô hơn sang broker nhanh. Round-Robin từng bản ghi xé các đợt tin nhỏ ra nhiều lô rỗng dở, tăng chi phí xử lý và giảm hiệu quả nén; Sticky gom lô đầy hơn hẳn mà theo thời gian tải vẫn rải đều. (Lưu ý Sticky là hành vi của client Java — <code>DefaultPartitioner</code> của KafkaJS 2.x vẫn xoay vòng từng bản ghi trên các partition khả dụng khi <code>key = null</code>.)<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Sticky Partitioner có giữ thứ tự không?" → Không, vì ngay khi bộ chia chuyển sang partition khác, hai sự kiện liên tiếp có thể nằm ở hai partition khác nhau.<br>
  <em>Lỗi trả lời hay gặp:</em> Trả lời theo tài liệu cũ "key null thì luôn chia round-robin từng tin", nêu nguyên quy tắc đổi khi hết <code>linger.ms</code> của KIP-480 cho Kafka 4.x, hoặc nhầm <code>key = null</code> với chuỗi rỗng <code>key = ""</code> (chuỗi rỗng là mảng 0 byte KHÁC null, bị băm cố định vào đúng MỘT partition duy nhất!).</li>

  <li><strong>1–2 năm kinh nghiệm: "Topic có 12 partition và 12 consumer. CPU cả cụm chỉ 20%, nhưng consumer lag ở riêng Partition 3 cứ tăng mãi không hạ. Bạn chẩn đoán và xử lý thế nào?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> Đây là dấu hiệu kinh điển của <strong>hot partition (key lệch)</strong> — bật thêm consumer cũng vô ích vì 1 partition chỉ có tối đa 1 consumer đọc. Bước đầu kiểm tra lượng tin/byte vào từng partition và lấy mẫu key trên Partition 3 để tìm thủ phạm (key mặc định như <code>"GUEST"</code>, key ít giá trị như <code>country="VN"</code>, hoặc một thực thể cá voi như shop flash sale). Cách sửa tuỳ yêu cầu thứ tự: đổi sentinel key sang <code>null</code>; chọn key tự nhiên mịn hơn (<code>orderId</code> thay vì <code>shopId</code>); tách topic riêng cho cá voi; hoặc dùng Key Salting (<code>whale#0..K-1</code>) nếu phía consumer gộp được kết quả giữa các mảnh.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao khách hàng bình thường cũng kêu chậm dù 11 partition kia lag bằng 0?" → Do nghẽn đầu hàng (head-of-line blocking): các key bình thường tình cờ băm vào chung Partition 3 phải xếp hàng chờ sau núi tin của key nóng.<br>
  <em>Lỗi trả lời hay gặp:</em> Đề xuất "tăng từ 12 lên 24 consumer" (12 consumer mới ngồi chơi 100%!) hoặc "tăng thêm partition là hết" (một key cá voi dù chia cho 100 partition thì vẫn chỉ băm ra đúng 1 số hiệu partition duy nhất!).</li>

  <li><strong>3+ năm kinh nghiệm: "Một dịch vụ Spring Boot và một dịch vụ Node.js cùng ghi sự kiện của một đơn hàng vào cùng topic, VÀ bạn cần tăng topic đó từ 6 lên 12 partition mà không làm vỡ thứ tự. Bạn thiết kế cả hai việc ra sao?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> Để hai ngôn ngữ khớp partition: chốt trong Hợp đồng Sự kiện dùng chuỗi UTF-8 chuẩn hoá (vd <code>"ORD-1001"</code>), Java dùng <code>StringSerializer</code>, còn bên Node.js chọn KafkaJS 2.x <code>Partitioners.DefaultPartitioner</code> (khớp <code>murmur2</code> với Java ở bản ghi có key) hoặc client <code>librdkafka</code> phải cấu hình tường minh <code>partitioner=murmur2_random</code> (vì mặc định của <code>librdkafka</code> là <code>consistent_random</code> dùng CRC32, KHÔNG khớp Java; với <code>@confluentinc/kafka-javascript</code> cần kiểm tra kỹ cấu hình partitioner và chạy bài test hợp đồng xuyên ngôn ngữ đối chiếu kết quả partition trên bộ key mẫu với Java trước khi trộn chung). Để tăng 6 → 12 partition an toàn: tuyệt đối không tăng trực tiếp khi còn đơn đang chạy dở (Kafka không cho giảm lại số partition, không chia lại dữ liệu cũ, và consumer để <code>auto.offset.reset=latest</code> còn có thể bỏ sót bản ghi đã vào partition mới trước khi rebalance giao xong); hãy tạo <code>orders.v2</code> (12 partition), cập nhật consumer đọc song song <code>v1</code> và <code>v2</code> (hoặc xả hết <code>v1</code>), định tuyến đơn MỚI vào <code>v2</code> trong khi đơn cũ đi hết vòng đời trên <code>v1</code>, rồi đóng <code>v1</code> khi hết hạn lưu trữ.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao tăng số partition lại không giải quyết được một key cá voi?" → Vì <code>murmur2("SHOP-FLASH") % 12</code> vẫn chỉ cho ra một số nguyên duy nhất — toàn bộ lưu lượng của <code>SHOP-FLASH</code> vẫn chui vào một partition.<br>
  <em>Lỗi trả lời hay gặp:</em> Tưởng <code>LongSerializer</code> bên Java và chuỗi số bên Node.js — hoặc mặc định của <code>librdkafka</code> (<code>consistent_random</code>) và Java — băm ra cùng partition, hoặc đề xuất chạy thẳng <code>kafka-topics.sh --alter --partitions 12</code> trên topic đang giữ trạng thái đơn hàng.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy đủ cả bốn chương trình mô phỏng trên máy bạn (<code>node chay/kafka-2-2-key-partition/01-mo-phong-murmur2-va-sticky.mjs</code>, <code>02-mo-phong-thu-tu-don-hang.mjs</code>, <code>03-mo-phong-hot-partition-va-salting.mjs</code> và <code>java chay/kafka-2-2-key-partition/04-mo-phong-custom-partitioner.java</code>) và đối chiếu thấy đúng các con số đã phân tích ở trên.</li>
  <li><strong>Thí nghiệm 1 (Bẫy chuỗi rỗng <code>""</code>):</strong> Tạo bản sao của <code>01-mo-phong-murmur2-va-sticky.mjs</code> rồi thử truyền <code>key = ""</code> (chuỗi rỗng 0 byte) thay vì <code>key = null</code> cho 60 sự kiện khách vãng lai — quan sát xem cả 60 bản ghi có bị hút sạch vào ĐÚNG MỘT partition hay không!</li>
  <li><strong>Thí nghiệm 2 (Đo Key Salting với K khác nhau):</strong> Trên bản sao của <code>03-mo-phong-hot-partition-va-salting.mjs</code>, đổi hệ số muối của <code>SHOP-FLASH</code> từ <code>K = 4</code> sang <code>K = 2</code> và <code>K = 6</code>. Ghi lại bảng thay đổi của <code>Max tin/P</code>, <code>Lag đỉnh</code> và <code>Xả sạch</code> — và để ý vì sao <code>K = 6</code> chưa chắc đã rải đúng cả 6 partition khác nhau (xung đột băm có thể làm hai chuỗi muối rơi chung một partition!).</li>
  <li><strong>Thiết kế key cho dự án LabFlow:</strong> Viết bảng hợp đồng key gồm 4 dòng cho các topic của LabFlow (<code>labflow.bookings</code>, <code>labflow.equipment.loans</code>, <code>labflow.iot.telemetry</code>, <code>labflow.pageviews</code>), ghi rõ cho từng topic: định dạng chuỗi key UTF-8 (hoặc <code>null</code>), vì sao chọn độ mịn đó, và rủi ro hot partition nào có thể xảy ra.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn chạy sạch cả 4 tệp mô phỏng, tự tay thấy 60/60 key chuỗi rỗng <code>""</code> bị gom vào 1 partition duy nhất, so sánh được số đo <code>K = 2</code> vs <code>K = 4</code> vs <code>K = 6</code> trên bản sao Demo 3, và có sẵn bảng hợp đồng key 4 topic cho LabFlow để dùng ngay ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2.5</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Partitioner (Bộ chia partition)</span><span class="v">Thành phần trong Producer quyết định số hiệu partition nhận từng bản ghi ngay sau bước tuần tự hoá (Serializer) và trước bước gom lô.</span></div>
  <div class="kv"><span class="k">murmur2 (Hàm băm murmur2)</span><span class="v">Thuật toán băm 32-bit nhanh, không mật mã, được client Java mặc định của Kafka (và KafkaJS 2.x <code>DefaultPartitioner</code>) dùng để ánh xạ tất định mảng byte của key sang partition.</span></div>
  <div class="kv"><span class="k">Sticky Partitioner (Bộ chia bám dính)</span><span class="v">Chiến lược mặc định cho <code>key = null</code> của client Java chính thức: từ KIP-794 (Kafka 3.3+/4.x), bộ chia bám vào một partition khả dụng cho tới khi dồn khoảng <code>batch.size</code> byte (hết <code>linger.ms</code> không tự làm đổi như KIP-480 bản 2.4) và mặc định còn tính tới tốc độ broker. (KafkaJS 2.x xoay vòng từng bản ghi.)</span></div>
  <div class="kv"><span class="k">Key Granularity (Độ mịn của key)</span><span class="v">Phạm vi thực thể được chọn làm key (vd <code>orderId</code> vs <code>customerId</code> vs <code>shopId</code>), quyết định sự đánh đổi giữa phạm vi giữ thứ tự và độ đều của tải.</span></div>
  <div class="kv"><span class="k">Hot Partition / Key Skew (Partition nóng / Key lệch)</span><span class="v">Tình trạng tải dồn mất cân đối vào một hoặc vài partition, làm nghẽn consumer duy nhất đọc partition đó và làm quá tải broker giữ Leader.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking (Nghẽn đầu hàng)</span><span class="v">Hệ quả vạ lây khi các key bình thường tình cờ băm trùng partition với key nóng và phải xếp hàng chờ sau chồng tin tồn đọng.</span></div>
  <div class="kv"><span class="k">Key Salting (Rắc muối vào key)</span><span class="v">Gắn hậu tố có giới hạn (<code>#0..#(K-1)</code>) vào key nóng để tách tải của nó sang nhiều partition, đánh đổi bằng việc mất thứ tự toàn cục của riêng key đó.</span></div>
  <div class="kv"><span class="k">Utils.toPositive (Dương hoá bit dấu)</span><span class="v">Phép toán bit <code>hash &amp; 0x7fffffff</code> bảo đảm số nguyên luôn không âm — tránh bẫy kinh điển <code>Math.abs(Integer.MIN_VALUE) &lt; 0</code> trong Java.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Partitioner của client Java đi theo đúng 4 nhánh ưu tiên: partition chỉ định tường minh → Custom Partitioner (nếu có) → băm mảng byte key (<code>murmur2</code> trên <em>toàn bộ</em> partition) → Sticky Partitioner thích ứng KIP-794 khi <code>key = null</code> (trên các partition <em>khả dụng</em>). Ở KafkaJS, custom partitioner vẫn được gọi kể cả khi có <code>message.partition</code>, nên phải tự trả về <code>message.partition</code> trước tiên.</li>
  <li>Partitioner băm trên <strong>mảng byte đã tuần tự hoá</strong>, không nhìn ý nghĩa: luôn thống nhất chuỗi UTF-8 chuẩn hoá và bộ chia tương thích <code>murmur2</code> giữa các dịch vụ Java và Node.js (nhớ rằng <code>librdkafka</code> mặc định dùng <code>consistent_random</code>/CRC32 nên phải đặt <code>partitioner=murmur2_random</code>).</li>
  <li>Chọn hạt key mịn nhất mà vẫn giữ đủ thứ tự nghiệp vụ cần thiết (thường là <code>orderId</code> cho đơn hàng, <code>accountId</code> cho sổ dư ví, <code>null</code> cho log/lượt xem trang không cần thứ tự) — và nhớ cùng key vẫn cần phát đúng thứ tự nghiệp vụ, giữ <code>enable.idempotence=true</code>, và xử lý tuần tự phía consumer.</li>
  <li>Không bao giờ dùng key giữ chỗ như <code>"GUEST"</code> hay chuỗi rỗng <code>""</code> khi muốn nói "không có key" — hãy truyền <code>null</code> để tải rải đều qua các partition khả dụng (dùng Sticky KIP-794 ở client Java, hoặc xoay vòng từng bản ghi ở KafkaJS 2.x).</li>
  <li>Hot partition không tự biến mất khi bạn thêm consumer hay tăng số partition; hãy trị tận gốc bằng hạt key mịn hơn, <code>key = null</code>, tách topic riêng (bulkhead) hoặc Key Salting (khi nghiệp vụ không đòi thứ tự xuyên mảnh).</li>
  <li>Không tăng số partition trực tiếp trên topic đang cần giữ thứ tự đơn hàng — hãy di trú sạch qua topic phiên bản mới (<code>v1 → v2</code>), và khi viết Custom Partitioner bằng Java luôn dùng <code>hash &amp; 0x7fffffff</code> thay vì <code>Math.abs(hash)</code>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka (Producer Configs &amp; Partitioning)</span><span class="lc-sub">Nguồn tra cứu chuẩn cho <code>partitioner.class</code>, <code>batch.size</code>, <code>linger.ms</code> và cơ chế chia partition của Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Hướng dẫn kiến trúc &amp; chia partition Kafka</span><span class="lc-sub">Tài liệu trực quan về cách chọn partition key, cơ chế Sticky Partitioner và chiến lược xử lý dữ liệu lệch.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức KafkaJS (Node.js)</span><span class="lc-sub">Hướng dẫn Producer cho Node.js về <code>Partitioners.DefaultPartitioner</code> (tương thích murmur2 với Java), <code>LegacyPartitioner</code> và custom partitioner.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tham khảo Spring for Apache Kafka</span><span class="lc-sub">Tài liệu chính thức cấu hình <code>KafkaTemplate</code>, serializer cho key và partitioner trong Spring Boot.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Tự động khởi động lại consumer Kafka kẹt (24/01/2023)</span><span class="lc-sub">Bài viết kỹ thuật thực tế về giám sát tiến triển offset/lag theo từng partition thay vì chỉ kiểm tra kết nối tới broker.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — acks, retries and durability|||2.3 — acks, thử lại và độ bền",
      slug: "kafka-2-3-acks-retry",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu 3 mức acks (0, 1, all/-1) cùng tương tác với min.insync.replicas, cơ chế thử lại và ngân sách thời gian delivery.timeout.ms, vì sao retry sinh bản ghi trùng và đảo thứ tự khi tắt idempotence, kèm 4 mô phỏng chạy thật (Node.js & JDK 21) và cấu hình chuẩn Kafka 4.x ở Java và Node.js.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · Producers</span>
<h2>Durability is a contract between your Producer and Broker — misconfigure acks or retries and "sent" quietly becomes lost, duplicated, or reversed</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a> you saw how brokers replicate partitions across an <strong>ISR</strong> (In-Sync Replicas) and protect commits with <code>min.insync.replicas</code>. In <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Lesson 2.1</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a> you built producers that serialize bytes and route keys to the right partition. Now comes the moment of truth: <strong>when does your Producer declare a write "durable", how long does it keep retrying through a leader failover, and what goes wrong when retries fire without idempotence?</strong> By the end of this lesson, you will master <code>acks=0/1/all</code>, the <code>delivery.timeout.ms</code> time budget, the exact interaction with <code>min.insync.replicas</code>, and the hidden trap where retries create duplicates and reverse event order — all proven with four runnable simulations in Node.js and JDK 21.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API &amp; System Design — Lesson 5.2</a> (general HTTP client timeouts, exponential backoff with full jitter, <code>Retry-After</code>, and preventing thundering-herd retry storms across services). This lesson does not repeat generic HTTP retry loops or backoff math; instead, we go deep into <strong>Kafka-specific durability and retry mechanics</strong>: producer <code>acks=0/1/all</code> × broker <code>min.insync.replicas</code>, the Kafka <code>delivery.timeout.ms</code> budget (and what sits inside vs outside it), <code>NotEnoughReplicasException</code> vs <code>NotEnoughReplicasAfterAppendException</code>, and why Kafka retries without <code>enable.idempotence=true</code> cause duplicates and out-of-order writes inside a partition.</p></div>

<h3>1. The three levels of <code>acks</code> — when does a receipt actually mean "safe"?</h3>
<p>Picture sending an important signed contract to a bank with three vaults (a Leader vault and two backup Follower vaults):</p>
<ul>
  <li><strong><code>acks=0</code> (Fire-and-forget at the network level):</strong> You drop the envelope into the street mailbox and walk away without waiting for anyone to open it. Fastest latency, highest raw throughput — but if the mailbox catches fire, the Leader is dead, or the broker rejects the record, you never hear back. Worse: the Producer does not even know the real assigned <strong>offset</strong> (in Java client metadata it reports <code>-1</code>), and <strong>retries never happen</strong> because the client never waits for an error response from the broker!</li>
  <li><strong><code>acks=1</code> (Leader-only acknowledgment):</strong> You hand the envelope to the branch manager (the Partition Leader). The manager writes it into their desk ledger (remember <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>: usually the OS <strong>page cache</strong> in RAM, not forced <code>fsync</code> on every record!) and immediately stamps your receipt. Before the clerk copies that page into the two backup vaults, the branch loses power. Another vault becomes the new Leader — and your "stamped" contract has vanished permanently.</li>
  <li><strong><code>acks=all</code> (synonym: <code>acks=-1</code> — Full ISR acknowledgment):</strong> The branch manager writes to their ledger <em>and waits until every currently in-sync backup vault (the entire <strong>ISR</strong>) has copied it</em> before stamping your receipt. Only when every ISR replica holds the record does the Leader advance the <strong>High Watermark</strong> and return ACK. If the Leader crashes a millisecond later, any surviving ISR follower promoted to Leader still has your record.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle"><code>acks=0</code> — No broker wait</div><div class="lz-nsub">Lowest latency, zero durability guarantee, offset unknown (<code>-1</code>), broker-side errors invisible, retries inactive. Valid only for loss-tolerant streams like high-volume clickstream or noisy IoT heartbeats.</div></div></div>
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>acks=1</code> — Leader page cache only</div><div class="lz-nsub">Medium latency, receives real offset, <strong>completely ignores <code>min.insync.replicas</code></strong>. Silent data loss occurs whenever the Leader crashes after ACKing but before followers replicate the record.</div></div></div>
  <div class="lz-node"><span class="lz-badge">all</span><div class="lz-nbody"><div class="lz-ntitle"><code>acks=all</code> (<code>-1</code>) — Entire ISR</div><div class="lz-nsub">Highest latency (waits for ISR replication), <strong>default in Java client since Kafka 3.0 (KIP-679)</strong>. Paired with <code>RF=3</code> + <code>min.insync.replicas=2</code>, survives losing any single broker with zero loss of ACKed records.</div></div></div>
</div>

<p>Look carefully at the partnership between <code>acks=all</code> and <code>min.insync.replicas</code> (introduced from the broker side in <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>; Section 4 below shows the exact <code>kafka-topics.sh</code> command to create a topic with <code>RF=3</code> and <code>min.insync.replicas=2</code>):</p>
<ul>
  <li><strong><code>acks=all</code> alone is NOT enough if <code>min.insync.replicas=1</code> (the Kafka 4.x broker default!):</strong> If two followers fall out of the ISR, the ISR shrinks to just the Leader (<code>ISR=[B1]</code>). Now "all replicas in the ISR" means <strong>only 1 broker</strong> — so <code>acks=all</code> quietly degrades to the exact same risk as <code>acks=1</code>!</li>
  <li><strong><code>min.insync.replicas=2</code> alone is NOT enough if a Producer sets <code>acks=1</code>:</strong> The broker checks <code>min.insync.replicas</code> <strong>only for produce requests that ask for <code>acks=all</code> (<code>-1</code>)</strong>. A single misconfigured service sending with <code>acks=1</code> bypasses your topic's durability guard completely.</li>
  <li><strong>Two distinct broker errors to recognize in logs:</strong> When ISR &lt; <code>min.insync.replicas</code> <em>before</em> writing, the Leader rejects immediately with <code>NotEnoughReplicasException</code> (safe to retry — nothing was appended). If ISR was sufficient when the Leader appended locally, then shrank while waiting for followers to replicate, the broker returns <code>NotEnoughReplicasAfterAppendException</code> — meaning the record <em>was</em> written to the Leader log, so retrying without idempotence can create a duplicate!</li>
</ul>

<table>
  <thead>
    <tr><th>Setting</th><th>Latency</th><th>Checks <code>min.insync.replicas</code>?</th><th>Knows real offset?</th><th>Data loss if Leader dies right after ACK?</th><th>Typical use case</th></tr>
  </thead>
  <tbody>
    <tr><td><code>acks=0</code></td><td>Lowest</td><td>No</td><td>No (<code>-1</code>)</td><td>Yes (even network drops are invisible)</td><td>Dispensable metrics, high-rate raw telemetry</td></tr>
    <tr><td><code>acks=1</code></td><td>Medium</td><td><strong>No</strong></td><td>Yes</td><td><strong>Yes</strong> (unreplicated window on old Leader)</td><td>Legacy configs; rarely recommended in Kafka 4.x</td></tr>
    <tr><td><code>acks=all</code> (<code>-1</code>) + <code>min.isr=2</code> (<code>RF=3</code>)</td><td>Higher (waits for ISR)</td><td><strong>Yes</strong></td><td>Yes</td><td><strong>No</strong> (as long as <code>unclean.leader.election.enable=false</code>)</td><td>Orders, payments, LabFlow bookings/fees, audit logs</td></tr>
  </tbody>
</table>

<p><strong>Run Demo 1 to measure all three <code>acks</code> levels across three scenarios</strong> (normal cluster, sudden Leader crash in a 4-record danger window, and 2 brokers down so ISR drops below <code>min.insync.replicas=2</code>). This is a pure Node.js simulation — not a real Kafka broker — using fixed simulated write/replication delays (1 ms Leader write, 4 ms ISR replication) so you can compare counts cleanly:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-3-acks-retry/01-mo-phong-acks-0-1-all.mjs</span>
<span class="tok-comment">// Simulation: compare acks=0, acks=1, acks=all (-1) with min.insync.replicas on a 3-broker cluster (RF=3).</span>
<span class="tok-comment">// Run: node chay/kafka-2-3-acks-retry/01-mo-phong-acks-0-1-all.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 1: So sánh acks=0, acks=1, acks=all (-1) và min.insync.replicas ===&#92;n');

const TOTAL_EVENTS = 30;
const LEADER_WRITE_MS = 1;      <span class="tok-comment">// simulated local Leader page-cache append time</span>
const FOLLOWER_REPL_MS = 4;     <span class="tok-comment">// simulated time for ISR followers to catch up</span>
const CRASH_START = 12;         <span class="tok-comment">// events 12..15 fall in the danger window before followers replicate</span>
const CRASH_END = 15;

function createCluster(minIsr) {
  return {
    brokers: ['B1', 'B2', 'B3'],
    leader: 'B1',
    isr: ['B1', 'B2', 'B3'],
    minIsr,
    logs: { B1: [], B2: [], B3: [] },
  };
}

function produceNormal(acks, minIsr) {
  const c = createCluster(minIsr);
  let totalLatencyMs = 0;
  let offsetsKnown = 0;
  let storedOnLeader = 0;

  for (let i = 1; i &lt;= TOTAL_EVENTS; i++) {
    const rec = &#96;FEE-&#36;{String(i).padStart(2, '0')}&#96;;
    if (acks === '0') {
      totalLatencyMs += 0.2;
      c.logs[c.leader].push(rec);
      c.logs.B2.push(rec);
      c.logs.B3.push(rec);
      storedOnLeader++;
    } else if (acks === '1') {
      c.logs[c.leader].push(rec);
      totalLatencyMs += LEADER_WRITE_MS;
      offsetsKnown++;
      storedOnLeader++;
      c.logs.B2.push(rec);
      c.logs.B3.push(rec);
    } else {
      if (c.isr.length &lt; c.minIsr) throw new Error('NotEnoughReplicasException');
      c.logs[c.leader].push(rec);
      for (const b of c.isr) if (b !== c.leader) c.logs[b].push(rec);
      totalLatencyMs += LEADER_WRITE_MS + FOLLOWER_REPL_MS;
      offsetsKnown++;
      storedOnLeader++;
    }
  }
  return {
    acks,
    avgMs: (totalLatencyMs / TOTAL_EVENTS).toFixed(2),
    totalMs: totalLatencyMs.toFixed(1),
    offsetsKnown,
    storedOnLeader,
  };
}

function produceWithLeaderCrash(acks, minIsr) {
  const c = createCluster(minIsr);
  let ackedByProducer = 0;
  let retriesTriggered = 0;
  let leaderCrashed = false;

  for (let i = 1; i &lt;= TOTAL_EVENTS; i++) {
    const rec = &#96;FEE-&#36;{String(i).padStart(2, '0')}&#96;;
    const inDangerWindow = !leaderCrashed &amp;&amp; i &gt;= CRASH_START &amp;&amp; i &lt;= CRASH_END;

    if (acks === '0') {
      ackedByProducer++;
      c.logs[c.leader].push(rec);
      if (!inDangerWindow) {
        for (const b of c.isr) if (b !== c.leader) c.logs[b].push(rec);
      }
      if (i === CRASH_END) {
        leaderCrashed = true;
        c.leader = 'B2';
        c.isr = ['B2', 'B3'];
      }
    } else if (acks === '1') {
      c.logs[c.leader].push(rec);
      ackedByProducer++;
      if (!inDangerWindow) {
        for (const b of c.isr) if (b !== c.leader) c.logs[b].push(rec);
      }
      if (i === CRASH_END) {
        leaderCrashed = true;
        c.leader = 'B2';
        c.isr = ['B2', 'B3'];
      }
    } else {
      if (inDangerWindow) {
        <span class="tok-comment">// Written locally on B1, not yet replicated to B2/B3 -&gt; NOT ACKed yet</span>
        c.logs.B1.push(rec);
        if (i === CRASH_END) {
          leaderCrashed = true;
          c.leader = 'B2';
          c.isr = ['B2', 'B3'];
          <span class="tok-comment">// Producer never got ACK for records 12..15 -&gt; retries all 4 to new Leader B2</span>
          for (let j = CRASH_START; j &lt;= CRASH_END; j++) {
            const retryRec = &#96;FEE-&#36;{String(j).padStart(2, '0')}&#96;;
            retriesTriggered++;
            c.logs.B2.push(retryRec);
            c.logs.B3.push(retryRec);
            ackedByProducer++;
          }
        }
      } else {
        for (const b of c.isr) c.logs[b].push(rec);
        ackedByProducer++;
      }
    }
  }

  const survived = c.logs[c.leader].length;
  const lostAfterAck = ackedByProducer - survived;
  return { acks, ackedByProducer, survived, lostAfterAck, retriesTriggered, newLeader: c.leader };
}

function produceWhenOnlyOneReplicaAlive(acks, minIsr) {
  const c = createCluster(minIsr);
  c.isr = ['B1']; <span class="tok-comment">// B2 and B3 down -&gt; ISR size drops to 1</span>
  let accepted = 0;
  let rejectedNotEnoughReplicas = 0;

  for (let i = 1; i &lt;= 5; i++) {
    const rec = &#96;URGENT-&#36;{i}&#96;;
    if (acks === 'all' &amp;&amp; c.isr.length &lt; c.minIsr) {
      rejectedNotEnoughReplicas++;
    } else {
      c.logs.B1.push(rec);
      accepted++;
    }
  }
  return { acks, minIsr, isrSize: c.isr.length, accepted, rejectedNotEnoughReplicas };
}

console.log('--- Tình huống A: Cụm khoẻ mạnh (RF=3, ISR=3, min.insync.replicas=2, gửi 30 bản ghi) ---');
for (const a of ['0', '1', 'all']) {
  const r = produceNormal(a, 2);
  console.log(
    &#96;  acks=&#36;{r.acks.padEnd(3)} | TB/bản ghi=&#36;{r.avgMs.padStart(4)} ms | tổng=&#36;{r.totalMs.padStart(5)} ms | &#96; +
    &#96;biết offset thật=&#36;{String(r.offsetsKnown).padStart(2)}/30 | lưu trên Leader=&#36;{r.storedOnLeader}/30&#96;
  );
}

console.log('&#92;n--- Tình huống B: Leader B1 sập đột ngột ở cửa sổ bản ghi 12..15 trước khi Follower chép kịp ---');
for (const a of ['0', '1', 'all']) {
  const r = produceWithLeaderCrash(a, 2);
  console.log(
    &#96;  acks=&#36;{r.acks.padEnd(3)} | Producer tưởng đã xong=&#36;{r.ackedByProducer}/30 | &#96; +
    &#96;còn sống trên Leader mới (&#36;{r.newLeader})=&#36;{r.survived}/30 | MẤT SAU ACK=&#36;{r.lostAfterAck} | retry=&#36;{r.retriesTriggered}&#96;
  );
}

console.log('&#92;n--- Tình huống C: Mất 2 broker (ISR tụt còn 1) khi min.insync.replicas=2 (gửi 5 bản ghi) ---');
for (const a of ['0', '1', 'all']) {
  const r = produceWhenOnlyOneReplicaAlive(a, 2);
  console.log(
    &#96;  acks=&#36;{r.acks.padEnd(3)} | ISR=&#36;{r.isrSize} &lt; min.isr=&#36;{r.minIsr} | &#96; +
    &#96;bản ghi vẫn cho ghi vào B1=&#36;{r.accepted}/5 | từ chối (NotEnoughReplicasException)=&#36;{r.rejectedNotEnoughReplicas}/5&#96;
  );
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: So sánh acks=0, acks=1, acks=all (-1) và min.insync.replicas ===

--- Tình huống A: Cụm khoẻ mạnh (RF=3, ISR=3, min.insync.replicas=2, gửi 30 bản ghi) ---
  acks=0   | TB/bản ghi=0.20 ms | tổng=  6.0 ms | biết offset thật= 0/30 | lưu trên Leader=30/30
  acks=1   | TB/bản ghi=1.00 ms | tổng= 30.0 ms | biết offset thật=30/30 | lưu trên Leader=30/30
  acks=all | TB/bản ghi=5.00 ms | tổng=150.0 ms | biết offset thật=30/30 | lưu trên Leader=30/30

--- Tình huống B: Leader B1 sập đột ngột ở cửa sổ bản ghi 12..15 trước khi Follower chép kịp ---
  acks=0   | Producer tưởng đã xong=30/30 | còn sống trên Leader mới (B2)=26/30 | MẤT SAU ACK=4 | retry=0
  acks=1   | Producer tưởng đã xong=30/30 | còn sống trên Leader mới (B2)=26/30 | MẤT SAU ACK=4 | retry=0
  acks=all | Producer tưởng đã xong=30/30 | còn sống trên Leader mới (B2)=30/30 | MẤT SAU ACK=0 | retry=4

--- Tình huống C: Mất 2 broker (ISR tụt còn 1) khi min.insync.replicas=2 (gửi 5 bản ghi) ---
  acks=0   | ISR=1 &lt; min.isr=2 | bản ghi vẫn cho ghi vào B1=5/5 | từ chối (NotEnoughReplicasException)=0/5
  acks=1   | ISR=1 &lt; min.isr=2 | bản ghi vẫn cho ghi vào B1=5/5 | từ chối (NotEnoughReplicasException)=0/5
  acks=all | ISR=1 &lt; min.isr=2 | bản ghi vẫn cho ghi vào B1=0/5 | từ chối (NotEnoughReplicasException)=5/5</div>

<p>Read Scenario B and Scenario C again — they explain why Kafka 3.0 (<strong>KIP-679</strong>) flipped the Java Producer default from <code>acks=1</code> to <code>acks=all</code>:</p>
<ul>
  <li>In Scenario B, both <code>acks=0</code> and <code>acks=1</code> silently lost <code>4/30</code> late-fee events even though the Producer reported <code>30/30</code> succeeded! With <code>acks=all</code>, the 4 records written only to <code>B1</code> were never ACKed, so the Producer retried all <code>4</code> onto the newly elected Leader <code>B2</code> — resulting in <strong><code>0</code> lost records</strong>.</li>
  <li>In Scenario C, the operations team carefully set <code>min.insync.replicas=2</code> on the topic, yet any producer using <code>acks=1</code> kept writing <code>5/5</code> records into the lone surviving broker <code>B1</code> with zero errors. Only <code>acks=all</code> honored <code>min.insync.replicas=2</code> and refused all <code>5/5</code> writes with <code>NotEnoughReplicasException</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I set <code>acks=all</code> on my Producer, so Kafka cannot lose data!"</strong> False in three separate ways: (1) If the topic still has Kafka's broker defaults <code>default.replication.factor=1</code> or <code>min.insync.replicas=1</code>, then <code>acks=all</code> writes to a single broker when followers lag or die; (2) If the broker enables <code>unclean.leader.election.enable=true</code> (default in Kafka 4.x is <code>false</code>), an out-of-sync follower can become Leader and wipe ACKed records; (3) Remember <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>: Kafka writes to the OS page cache rather than calling <code>fsync</code> on every message, so durability relies on replicas living on <strong>independent machines/availability zones</strong>. If all 3 brokers run as Docker containers on the same VPS and that VPS loses power, <code>acks=all</code> still cannot save unflushed RAM.</p></div>

<h3>2. <code>retries</code> and <code>delivery.timeout.ms</code> — controlling time, not retry counts</h3>
<p>Think of shipping a package across town during a temporary bridge closure. You do <em>not</em> tell the courier: "Drive up to the bridge exactly 3 times and if it is still closed after 3 minutes, throw the package in the trash." Instead, you give the courier a <strong>deadline</strong>: "Keep checking until 10:00 AM; if the bridge opens before 10:00 AM, deliver it; if 10:00 AM passes and it is still closed, bring it back and report failure."</p>
<p>That is the exact mental model behind modern Kafka Producer retries:</p>
<ul>
  <li><strong>Leave <code>retries</code> at its Kafka 4.x default: <code>2147483647</code> (<code>Integer.MAX_VALUE</code>).</strong> In older tutorials from Kafka 0.x–1.x, engineers hand-tuned <code>retries=3</code> or <code>retries=5</code>. That is an anti-pattern today because a short leader election can take longer than 3 fast retries — causing your producer to give up early and drop data while plenty of time remains.</li>
  <li><strong>Tune <code>delivery.timeout.ms</code> instead (Kafka 4.x default: <code>120000</code> ms = 2 minutes).</strong> This is the <strong>upper bound on total wall-clock time</strong> from the moment <code>send()</code> hands a record to the batch buffer (<code>RecordAccumulator</code>) until the record either succeeds (ACK received) or permanently fails with <code>TimeoutException</code>.</li>
  <li><strong>What sits INSIDE <code>delivery.timeout.ms</code> — and what sits OUTSIDE it?</strong> Many production timeouts happen because developers confuse the two clocks:</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Clock 0 (OUTSIDE)</span><span class="lz-t"><code>max.block.ms</code></span><span class="lz-d">Time <code>send()</code> itself blocks waiting for initial topic metadata or free space in <code>buffer.memory</code>. <strong>Does NOT count</strong> toward <code>delivery.timeout.ms</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Inside #1</span><span class="lz-t"><code>linger.ms</code> (batch wait)</span><span class="lz-d">Record sits in <code>RecordAccumulator</code> waiting for batch to fill or <code>linger.ms</code> (default <code>5</code> ms since Kafka 4.0, KIP-1030) to expire. <code>delivery.timeout.ms</code> starts ticking right here.</span></div>
  <div class="lz-step"><span class="lz-k">Inside #2</span><span class="lz-t"><code>request.timeout.ms</code></span><span class="lz-d">Maximum time the Producer waits for a single broker produce response before treating that attempt as failed and retrying (see <code>kafka.apache.org/documentation</code> for the exact default in your Kafka 4.x build).</span></div>
  <div class="lz-step"><span class="lz-k">Inside #3</span><span class="lz-t"><code>retry.backoff.ms</code></span><span class="lz-d">Pause between failed attempts (with exponential backoff + jitter up to a backoff cap in modern Kafka clients) before re-sending the batch. Repeats until ACK succeeds, a non-retriable error occurs, or <code>delivery.timeout.ms</code> expires.</span></div>
</div>

<p>Because a batch must at minimum survive waiting for <code>linger.ms</code> plus one network attempt of <code>request.timeout.ms</code>, the Kafka Java client enforces a strict startup rule:</p>
<p><strong>Mandatory inequality:</strong> <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code>. When you <strong>explicitly set <code>delivery.timeout.ms</code></strong> below that sum, <code>new KafkaProducer(...)</code> throws <code>ConfigException</code> immediately before sending a single byte. (If you leave <code>delivery.timeout.ms</code> unset at its default while configuring <code>linger.ms + request.timeout.ms</code> above 120 s, the Java client automatically raises <code>delivery.timeout.ms</code> to match and logs a warning instead.)</p>
<p>And remember from <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Lesson 2.1</a>: <code>retries</code> applies <strong>ONLY to retriable errors</strong> (e.g., <code>NotLeaderOrFollowerException</code>, <code>NetworkException</code>, <code>TimeoutException</code> — mapped from the broker error code <code>REQUEST_TIMED_OUT</code> — and <code>NotEnoughReplicasException</code>). When a <strong>non-retriable error</strong> hits (<code>RecordTooLargeException</code>, <code>TopicAuthorizationException</code>, <code>InvalidTopicException</code>), the Producer aborts immediately on attempt #1 with <strong>0 retries</strong> — regardless of how large <code>retries</code> or <code>delivery.timeout.ms</code> is.</p>

<p><strong>Run Demo 2 to watch the <code>delivery.timeout.ms</code> clock tick through 5 scenarios</strong> (using a deterministic simulated clock <code>simMs</code> representing milliseconds so you see exact timestamps without waiting real seconds; measured on macOS arm64, Node v26.8.1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-3-acks-retry/02-mo-phong-delivery-timeout.mjs</span>
<span class="tok-comment">// Simulation: Producer time budget (linger.ms, request.timeout.ms, retry.backoff.ms, delivery.timeout.ms).</span>
<span class="tok-comment">// Uses a deterministic simulated clock (simMs) to trace each attempt cleanly.</span>
<span class="tok-comment">// Run: node chay/kafka-2-3-acks-retry/02-mo-phong-delivery-timeout.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 2: Đồng hồ delivery.timeout.ms, retries và bất đẳng thức cấu hình ===&#92;n');

function validateProducerTiming(cfg) {
  <span class="tok-comment">// When delivery.timeout.ms is explicitly set below linger.ms + request.timeout.ms, Java client throws ConfigException</span>
  if (cfg.deliveryTimeoutMs &lt; cfg.lingerMs + cfg.requestTimeoutMs) {
    return {
      ok: false,
      error: &#96;ConfigException: delivery.timeout.ms (&#36;{cfg.deliveryTimeoutMs}) phải &gt;= linger.ms (&#36;{cfg.lingerMs}) + request.timeout.ms (&#36;{cfg.requestTimeoutMs})&#96;,
    };
  }
  return { ok: true };
}

function simulateDelivery(name, cfg, scenario) {
  console.log(&#96;--- &#36;{name} ---&#96;);
  console.log(
    &#96;  Cấu hình: retries=&#36;{cfg.retries}, delivery.timeout.ms=&#36;{cfg.deliveryTimeoutMs}, &#96; +
    &#96;request.timeout.ms=&#36;{cfg.requestTimeoutMs}, linger.ms=&#36;{cfg.lingerMs}, retry.backoff.ms=&#36;{cfg.retryBackoffMs}&#96;
  );

  const check = validateProducerTiming(cfg);
  if (!check.ok) {
    console.log(&#96;  [KHỞI TẠO LỖI] &#36;{check.error}&#92;n&#96;);
    return { name, status: 'CONFIG_ERROR', attempts: 0, elapsedMs: 0 };
  }

  let simMs = 0;
  simMs += cfg.lingerMs; <span class="tok-comment">// linger.ms is INSIDE delivery.timeout.ms</span>

  let attempts = 0;
  while (true) {
    attempts++;
    const remainingBudget = cfg.deliveryTimeoutMs - simMs;
    if (remainingBudget &lt;= 0) {
      console.log(&#96;  t=&#36;{simMs}ms -&gt; [HẾT NGÂN SÁCH] TimeoutException: Expiring record (vượt delivery.timeout.ms=&#36;{cfg.deliveryTimeoutMs}ms)&#92;n&#96;);
      return { name, status: 'DELIVERY_TIMEOUT', attempts: attempts - 1, elapsedMs: simMs };
    }

    if (scenario.nonRetriableError) {
      simMs += 15;
      console.log(
        &#96;  t=&#36;{simMs}ms | lần #&#36;{attempts}: broker trả &#36;{scenario.nonRetriableError} (retriable=false) -&gt; DỪNG NGAY (0 retry)&#92;n&#96;
      );
      return { name, status: 'NON_RETRIABLE', attempts, elapsedMs: simMs };
    }

    if (simMs &gt;= scenario.brokerRecoverAtMs) {
      simMs += 20;
      if (simMs &gt; cfg.deliveryTimeoutMs) {
        console.log(&#96;  t=&#36;{simMs}ms -&gt; [HẾT NGÂN SÁCH] TimeoutException ngay sát vạch đích&#92;n&#96;);
        return { name, status: 'DELIVERY_TIMEOUT', attempts, elapsedMs: simMs };
      }
      console.log(&#96;  t=&#36;{simMs}ms | lần #&#36;{attempts}: ACK thành công từ Leader mới! (tổng &#36;{attempts} lần gửi, &#36;{attempts - 1} lần retry)&#92;n&#96;);
      return { name, status: 'OK', attempts, elapsedMs: simMs };
    }

    const waitThisAttempt = Math.min(cfg.requestTimeoutMs, remainingBudget);
    simMs += waitThisAttempt;
    console.log(&#96;  t=&#36;{simMs}ms | lần #&#36;{attempts}: lỗi tạm thời (&#36;{scenario.transientError}) sau &#36;{waitThisAttempt}ms&#96;);

    if (simMs &gt;= cfg.deliveryTimeoutMs) {
      console.log(&#96;  t=&#36;{simMs}ms -&gt; [HẾT NGÂN SÁCH] TimeoutException: vượt delivery.timeout.ms=&#36;{cfg.deliveryTimeoutMs}ms&#92;n&#96;);
      return { name, status: 'DELIVERY_TIMEOUT', attempts, elapsedMs: simMs };
    }

    const retriesUsed = attempts - 1;
    if (retriesUsed &gt;= cfg.retries) {
      console.log(&#96;  t=&#36;{simMs}ms -&gt; [CẠN RETRIES] Dừng sớm sau &#36;{retriesUsed} lần retry dù còn &#36;{cfg.deliveryTimeoutMs - simMs}ms ngân sách!&#92;n&#96;);
      return { name, status: 'RETRIES_EXHAUSTED', attempts, elapsedMs: simMs };
    }

    const backoff = Math.min(cfg.retryBackoffMaxMs, cfg.retryBackoffMs * (2 ** retriesUsed));
    if (simMs + backoff &gt;= cfg.deliveryTimeoutMs) {
      simMs = cfg.deliveryTimeoutMs;
      console.log(&#96;  t=&#36;{simMs}ms -&gt; [HẾT NGÂN SÁCH TRONG LÚC CHỜ BACKOFF] TimeoutException&#92;n&#96;);
      return { name, status: 'DELIVERY_TIMEOUT', attempts, elapsedMs: simMs };
    }
    console.log(&#96;  t=&#36;{simMs}ms | nghỉ backoff &#36;{backoff}ms trước lần thử #&#36;{attempts + 1}&#96;);
    simMs += backoff;
  }
}

const outageScenario = {
  brokerRecoverAtMs: 1600,
  transientError: 'NotLeaderOrFollowerException / TimeoutException',
  nonRetriableError: null,
};

const summary = [];

summary.push(simulateDelivery(
  'Kịch bản 1 (Bẫy đặt retries thấp = 2)',
  { retries: 2, deliveryTimeoutMs: 5000, requestTimeoutMs: 300, lingerMs: 5, retryBackoffMs: 100, retryBackoffMaxMs: 1000 },
  outageScenario
));

summary.push(simulateDelivery(
  'Kịch bản 2 (Chuẩn Kafka 4.x: retries=2147483647, điều khiển bằng delivery.timeout.ms)',
  { retries: 2147483647, deliveryTimeoutMs: 3000, requestTimeoutMs: 350, lingerMs: 5, retryBackoffMs: 150, retryBackoffMaxMs: 1000 },
  outageScenario
));

summary.push(simulateDelivery(
  'Kịch bản 3 (Bẫy delivery.timeout.ms quá ngắn = 900ms khi cụm bầu Leader mất 1600ms)',
  { retries: 2147483647, deliveryTimeoutMs: 900, requestTimeoutMs: 350, lingerMs: 5, retryBackoffMs: 150, retryBackoffMaxMs: 1000 },
  outageScenario
));

summary.push(simulateDelivery(
  'Kịch bản 4 (Lỗi Non-Retriable: RecordTooLargeException)',
  { retries: 2147483647, deliveryTimeoutMs: 120000, requestTimeoutMs: 350, lingerMs: 5, retryBackoffMs: 150, retryBackoffMaxMs: 1000 },
  { brokerRecoverAtMs: 0, transientError: null, nonRetriableError: 'RecordTooLargeException' }
));

summary.push(simulateDelivery(
  'Kịch bản 5 (Vi phạm bất đẳng thức delivery.timeout.ms &lt; linger.ms + request.timeout.ms)',
  { retries: 2147483647, deliveryTimeoutMs: 1200, requestTimeoutMs: 1000, lingerMs: 500, retryBackoffMs: 100, retryBackoffMaxMs: 1000 },
  outageScenario
));

console.log('=== Bảng tổng kết Demo 2 ===');
for (const s of summary) {
  console.log(&#96;  &#36;{s.status.padEnd(18)} | số lần gửi=&#36;{String(s.attempts).padStart(2)} | thời gian=&#36;{String(s.elapsedMs).padStart(4)}ms | &#36;{s.name}&#96;);
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Đồng hồ delivery.timeout.ms, retries và bất đẳng thức cấu hình ===

--- Kịch bản 1 (Bẫy đặt retries thấp = 2) ---
  Cấu hình: retries=2, delivery.timeout.ms=5000, request.timeout.ms=300, linger.ms=5, retry.backoff.ms=100
  t=305ms | lần #1: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 300ms
  t=305ms | nghỉ backoff 100ms trước lần thử #2
  t=705ms | lần #2: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 300ms
  t=705ms | nghỉ backoff 200ms trước lần thử #3
  t=1205ms | lần #3: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 300ms
  t=1205ms -&gt; [CẠN RETRIES] Dừng sớm sau 2 lần retry dù còn 3795ms ngân sách!

--- Kịch bản 2 (Chuẩn Kafka 4.x: retries=2147483647, điều khiển bằng delivery.timeout.ms) ---
  Cấu hình: retries=2147483647, delivery.timeout.ms=3000, request.timeout.ms=350, linger.ms=5, retry.backoff.ms=150
  t=355ms | lần #1: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 350ms
  t=355ms | nghỉ backoff 150ms trước lần thử #2
  t=855ms | lần #2: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 350ms
  t=855ms | nghỉ backoff 300ms trước lần thử #3
  t=1505ms | lần #3: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 350ms
  t=1505ms | nghỉ backoff 600ms trước lần thử #4
  t=2125ms | lần #4: ACK thành công từ Leader mới! (tổng 4 lần gửi, 3 lần retry)

--- Kịch bản 3 (Bẫy delivery.timeout.ms quá ngắn = 900ms khi cụm bầu Leader mất 1600ms) ---
  Cấu hình: retries=2147483647, delivery.timeout.ms=900, request.timeout.ms=350, linger.ms=5, retry.backoff.ms=150
  t=355ms | lần #1: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 350ms
  t=355ms | nghỉ backoff 150ms trước lần thử #2
  t=855ms | lần #2: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 350ms
  t=900ms -&gt; [HẾT NGÂN SÁCH TRONG LÚC CHỜ BACKOFF] TimeoutException

--- Kịch bản 4 (Lỗi Non-Retriable: RecordTooLargeException) ---
  Cấu hình: retries=2147483647, delivery.timeout.ms=120000, request.timeout.ms=350, linger.ms=5, retry.backoff.ms=150
  t=20ms | lần #1: broker trả RecordTooLargeException (retriable=false) -&gt; DỪNG NGAY (0 retry)

--- Kịch bản 5 (Vi phạm bất đẳng thức delivery.timeout.ms &lt; linger.ms + request.timeout.ms) ---
  Cấu hình: retries=2147483647, delivery.timeout.ms=1200, request.timeout.ms=1000, linger.ms=500, retry.backoff.ms=100
  [KHỞI TẠO LỖI] ConfigException: delivery.timeout.ms (1200) phải &gt;= linger.ms (500) + request.timeout.ms (1000)

=== Bảng tổng kết Demo 2 ===
  RETRIES_EXHAUSTED  | số lần gửi= 3 | thời gian=1205ms | Kịch bản 1 (Bẫy đặt retries thấp = 2)
  OK                 | số lần gửi= 4 | thời gian=2125ms | Kịch bản 2 (Chuẩn Kafka 4.x: retries=2147483647, điều khiển bằng delivery.timeout.ms)
  DELIVERY_TIMEOUT   | số lần gửi= 2 | thời gian= 900ms | Kịch bản 3 (Bẫy delivery.timeout.ms quá ngắn = 900ms khi cụm bầu Leader mất 1600ms)
  NON_RETRIABLE      | số lần gửi= 1 | thời gian=  20ms | Kịch bản 4 (Lỗi Non-Retriable: RecordTooLargeException)
  CONFIG_ERROR       | số lần gửi= 0 | thời gian=   0ms | Kịch bản 5 (Vi phạm bất đẳng thức delivery.timeout.ms &lt; linger.ms + request.timeout.ms)</div>

<div class="note-ct"><p><strong>Real-world connection to <code>cuongthai.com</code> and LabFlow:</strong> On <code>cuongthai.com</code>, Cloudflare sits in front of nginx and the backend, and <strong>Cloudflare cuts any HTTP request that takes longer than ~100–125 seconds (HTTP 524)</strong>. Notice how dangerously close that is to the Java Kafka client's default <code>delivery.timeout.ms=120000</code> (120 seconds)! If a Spring/Java service for LabFlow calls <code>producer.send(...).get()</code> synchronously during a Kafka outage and waits up to 120 seconds (plus <code>max.block.ms</code> outside it!), Cloudflare will drop the HTTP connection with 524 <em>before</em> the Producer even finishes retrying — and the user hits F5 to submit the booking a second time. (With an Express/Node.js service using <code>KafkaJS</code>, there is no <code>delivery.timeout.ms</code> or <code>max.block.ms</code> — instead, total wait time comes from the client's <code>retry</code> policy, <code>requestTimeout</code>, and per-send <code>timeout</code>, which must likewise stay well below the gateway limit.) For user-facing HTTP endpoints, either bound the producer wait time well below your HTTP gateway timeout (in Java, lowering <code>request.timeout.ms</code> alongside <code>delivery.timeout.ms</code> so the inequality still holds) OR persist to PostgreSQL first with the Outbox pattern (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) so the HTTP request returns in milliseconds.</p></div>

<h3>3. The dark side of retries: duplicates and reversed order when idempotence is off</h3>
<p>Retries save you from transient network glitches and leader failovers — <strong>but retrying blindly is NOT free</strong>. When <code>enable.idempotence=false</code> (the old pre-Kafka 3.0 default, or a Node.js client without idempotent producer enabled), retries introduce two classic bugs:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Side effect 1</span><span class="lz-t">Duplicate on Lost ACK</span><span class="lz-d">Leader appends <code>FEE-03</code> and replicates to ISR, then the network drops the ACK packet on the way back. Producer assumes it failed and retries → broker blindly appends a <strong>second copy</strong> of <code>FEE-03</code> at a new offset!</span></div>
  <div class="lz-step"><span class="lz-k">Side effect 2</span><span class="lz-t">Out-of-order on In-Flight &gt; 1</span><span class="lz-d">Producer pipelines Batch 1 (<code>BOOKING_CREATED</code>) and Batch 2 (<code>BOOKING_CANCELLED</code>) on the same connection (<code>max.in.flight.requests.per.connection=5</code>). Batch 1 hits a transient error and backs off; Batch 2 lands first at <code>offset 0</code>; Batch 1 retries and lands at <code>offset 1</code> → <strong>CANCELLED appears before CREATED!</strong></span></div>
  <div class="lz-step"><span class="lz-k">Old workaround</span><span class="lz-t"><code>max.in.flight = 1</code></span><span class="lz-d">Forces one batch on the wire at a time. Fixes reordering, but hurts throughput (no pipelining) and <strong>still allows duplicates</strong> on lost ACKs!</span></div>
  <div class="lz-step"><span class="lz-k">Kafka 3.0+/4.x fix</span><span class="lz-t"><code>enable.idempotence=true</code></span><span class="lz-d">Attaches a <code>ProducerId</code> + monotonically increasing <code>SequenceNumber</code> per partition. Broker deduplicates lost-ACK retries AND rejects out-of-sequence batches — giving 0 duplicates and 0 reordering with <code>max.in.flight &lt;= 5</code> (deep dive in <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>).</span></div>
</div>

<p><strong>Run Demo 3 to see exact counts of duplicated late-fee events and reversed booking states</strong> (pure Node.js simulation; measured on macOS arm64, Node v26.8.1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-3-acks-retry/03-mo-phong-retry-trung-va-dao-thu-tu.mjs</span>
<span class="tok-comment">// Simulation: two retry side effects when enable.idempotence=false:</span>
<span class="tok-comment">//   Part A: Lost ACK packet -&gt; duplicate records in the partition log.</span>
<span class="tok-comment">//   Part B: max.in.flight.requests.per.connection &gt; 1 -&gt; reversed event order.</span>
<span class="tok-comment">// Run: node chay/kafka-2-3-acks-retry/03-mo-phong-retry-trung-va-dao-thu-tu.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 3: Tác dụng phụ của retry — Bản ghi trùng và đảo thứ tự ===&#92;n');

<span class="tok-comment">// --- PART A: Lost ACK packet on the network ---</span>
console.log('--- Phần A: Gửi 10 lệnh thu phí phạt LabFlow (FEE-01..FEE-10); gói ACK bị rớt ở FEE-03, FEE-07, FEE-09 ---');
const LOST_ACK_KEYS = new Set(['FEE-03', 'FEE-07', 'FEE-09']);

function runLostAckSimulation(enableIdempotence) {
  const partitionLog = [];
  const lastSeqByPid = new Map();
  const producerId = 42;
  let nextSeq = 0;
  let retries = 0;
  let brokerDedupHits = 0;

  for (let i = 1; i &lt;= 10; i++) {
    const eventId = &#96;FEE-&#36;{String(i).padStart(2, '0')}&#96;;
    const seq = nextSeq++;
    let ackDroppedOnce = LOST_ACK_KEYS.has(eventId);

    while (true) {
      if (enableIdempotence) {
        const lastSeq = lastSeqByPid.get(producerId) ?? -1;
        if (seq &lt;= lastSeq) {
          brokerDedupHits++;
        } else {
          lastSeqByPid.set(producerId, seq);
          partitionLog.push({ offset: partitionLog.length, eventId, seq });
        }
      } else {
        partitionLog.push({ offset: partitionLog.length, eventId, seq });
      }

      if (ackDroppedOnce) {
        ackDroppedOnce = false;
        retries++;
        continue;
      }
      break;
    }
  }

  const uniqueCount = new Set(partitionLog.map((r) =&gt; r.eventId)).size;
  const duplicateCount = partitionLog.length - uniqueCount;
  const dupList = partitionLog
    .filter((r, idx, arr) =&gt; arr.findIndex((x) =&gt; x.eventId === r.eventId) !== idx)
    .map((r) =&gt; &#96;&#36;{r.eventId}@offset=&#36;{r.offset}&#96;);

  console.log(
    &#96;  enable.idempotence=&#36;{String(enableIdempotence).padEnd(5)} | gửi gốc=10 | retry=&#36;{retries} | &#96; +
    &#96;tổng dòng trong log=&#36;{partitionLog.length} | bản ghi TRÙNG=&#36;{duplicateCount} | broker chặn trùng=&#36;{brokerDedupHits}&#96;
  );
  if (dupList.length) console.log(&#96;    -&gt; Các bản ghi bị nhân đôi: &#36;{dupList.join(', ')}&#96;);
}

runLostAckSimulation(false);
runLostAckSimulation(true);

<span class="tok-comment">// --- PART B: Reordering when max.in.flight.requests.per.connection &gt; 1 ---</span>
console.log('&#92;n--- Phần B: 2 lô liên tiếp của cùng đơn đặt phòng BOOK-500 (Lô 1: CREATED, Lô 2: CANCELLED) ---');
console.log('    Giả lập: Lô 1 gặp lỗi tạm thời ở lần gửi đầu, Lô 2 bay tiếp ngay sau đó.&#92;n');

function runOrderingSimulation({ label, enableIdempotence, maxInFlight }) {
  const partitionLog = [];
  let expectedSeq = 0;
  let brokerOutOfOrderRejects = 0;
  let retries = 0;

  const batch1 = { seq: 0, event: 'BOOKING_CREATED', failFirst: true };
  const batch2 = { seq: 1, event: 'BOOKING_CANCELLED', failFirst: false };

  function tryAppend(batch) {
    if (batch.failFirst) {
      batch.failFirst = false;
      retries++;
      return { ok: false, err: 'NotLeaderOrFollowerException' };
    }
    if (enableIdempotence) {
      if (batch.seq !== expectedSeq) {
        brokerOutOfOrderRejects++;
        retries++;
        return { ok: false, err: 'OutOfOrderSequenceException (broker giữ đúng thứ tự)' };
      }
      expectedSeq++;
    }
    partitionLog.push({ offset: partitionLog.length, seq: batch.seq, event: batch.event });
    return { ok: true };
  }

  let roundTrips = 0;
  if (maxInFlight === 1) {
    for (const b of [batch1, batch2]) {
      while (true) {
        roundTrips++;
        if (tryAppend(b).ok) break;
      }
    }
  } else {
    const queue = [batch1, batch2];
    while (queue.length &gt; 0) {
      roundTrips++;
      const inFlightWave = queue.splice(0, maxInFlight);
      const retryNext = [];
      for (const b of inFlightWave) {
        const res = tryAppend(b);
        if (!res.ok) retryNext.push(b);
      }
      retryNext.sort((a, b) =&gt; a.seq - b.seq);
      queue.unshift(...retryNext);
    }
  }

  const orderStr = partitionLog.map((r) =&gt; &#96;offset &#36;{r.offset}: &#36;{r.event}&#96;).join('  -&gt;  ');
  const inverted = partitionLog[0].event !== 'BOOKING_CREATED';
  console.log(&#96;  [&#36;{label}]&#96;);
  console.log(&#96;    Log cuối trên P0 : &#36;{orderStr}&#96;);
  console.log(
    &#96;    Đảo thứ tự? &#36;{inverted ? 'CÓ (HỎNG NGHIỆP VỤ: huỷ trước khi tạo!)' : 'KHÔNG (đúng thứ tự)'} | &#96; +
    &#96;số đợt gửi=&#36;{roundTrips} | retry=&#36;{retries} | broker chặn lệch seq=&#36;{brokerOutOfOrderRejects}&#96;
  );
}

runOrderingSimulation({ label: '1) idempotence=false, max.in.flight=5 (Bẫy cấu hình cũ)', enableIdempotence: false, maxInFlight: 5 });
runOrderingSimulation({ label: '2) idempotence=false, max.in.flight=1 (Cách chữa cũ — mất pipeline)', enableIdempotence: false, maxInFlight: 1 });
runOrderingSimulation({ label: '3) idempotence=true,  max.in.flight=5 (Mặc định chuẩn Kafka 3.0+/4.x)', enableIdempotence: true, maxInFlight: 5 });</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: Tác dụng phụ của retry — Bản ghi trùng và đảo thứ tự ===

--- Phần A: Gửi 10 lệnh thu phí phạt LabFlow (FEE-01..FEE-10); gói ACK bị rớt ở FEE-03, FEE-07, FEE-09 ---
  enable.idempotence=false | gửi gốc=10 | retry=3 | tổng dòng trong log=13 | bản ghi TRÙNG=3 | broker chặn trùng=0
    -&gt; Các bản ghi bị nhân đôi: FEE-03@offset=3, FEE-07@offset=8, FEE-09@offset=11
  enable.idempotence=true  | gửi gốc=10 | retry=3 | tổng dòng trong log=10 | bản ghi TRÙNG=0 | broker chặn trùng=3

--- Phần B: 2 lô liên tiếp của cùng đơn đặt phòng BOOK-500 (Lô 1: CREATED, Lô 2: CANCELLED) ---
    Giả lập: Lô 1 gặp lỗi tạm thời ở lần gửi đầu, Lô 2 bay tiếp ngay sau đó.

  [1) idempotence=false, max.in.flight=5 (Bẫy cấu hình cũ)]
    Log cuối trên P0 : offset 0: BOOKING_CANCELLED  -&gt;  offset 1: BOOKING_CREATED
    Đảo thứ tự? CÓ (HỎNG NGHIỆP VỤ: huỷ trước khi tạo!) | số đợt gửi=2 | retry=1 | broker chặn lệch seq=0
  [2) idempotence=false, max.in.flight=1 (Cách chữa cũ — mất pipeline)]
    Log cuối trên P0 : offset 0: BOOKING_CREATED  -&gt;  offset 1: BOOKING_CANCELLED
    Đảo thứ tự? KHÔNG (đúng thứ tự) | số đợt gửi=3 | retry=1 | broker chặn lệch seq=0
  [3) idempotence=true,  max.in.flight=5 (Mặc định chuẩn Kafka 3.0+/4.x)]
    Log cuối trên P0 : offset 0: BOOKING_CREATED  -&gt;  offset 1: BOOKING_CANCELLED
    Đảo thứ tự? KHÔNG (đúng thứ tự) | số đợt gửi=2 | retry=2 | broker chặn lệch seq=1</div>

<p><strong>Look closely at Case 3 in Part B (<code>retry=2 | broker chặn lệch seq=1</code>):</strong> Because Batch 1 (<code>seq=0</code>) failed transiently on wave 1, when Batch 2 (<code>seq=1</code>) arrived in the same pipeline wave, the broker rejected Batch 2 internally (<code>OutOfOrderSequenceException</code>) because Batch 1 had not been appended yet. The idempotent Producer automatically re-sent both batches in strict sequence order on wave 2 (counting as the second retry), and <strong>the application's <code>send()</code> callback never sees an error</strong> — both records land in exact order without losing pipelining.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Retrying a second time in your OWN application loop on top of Kafka's retries.</strong> Even with <code>enable.idempotence=true</code>, Kafka only deduplicates retries of the <em>same</em> <code>send()</code> call within one Producer session. If your Spring service or Express route catches a send error (such as <code>TimeoutException</code> in Java) and calls <code>producer.send()</code> again in a manual <code>for</code> loop (or restarts the process and re-sends), the Producer assigns a <strong>new sequence number</strong> (or a new <code>ProducerId</code> after restart), so the broker treats it as a brand-new record! Never stack retry loops across layers; for true end-to-end duplicate safety across app restarts, you still need an <strong>Idempotent Consumer</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</p></div>

<h3>4. The 4-layer durability stack and real Java / Node.js Producer configurations</h3>
<p>Before writing production code, zoom out and verify all four layers that determine whether an event survives failures:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Application</span><span class="lz-v">Never swallow Callback / Promise rejections. Handle <code>TimeoutException</code> and non-retriable errors explicitly (persist to Outbox table, fallback queue, or fail the HTTP request cleanly).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Producer Client</span><span class="lz-v"><code>acks=all</code> + <code>enable.idempotence=true</code> + <code>retries=2147483647</code> + <code>max.in.flight.requests.per.connection=5</code> + tuned <code>delivery.timeout.ms</code> (Java Kafka 4.x defaults). Verify <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Broker &amp; Topic</span><span class="lz-v"><code>replication.factor=3</code> (across separate machines/AZs), <code>min.insync.replicas=2</code>, <code>unclean.leader.election.enable=false</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · End-to-End</span><span class="lz-v">Producer idempotence only protects a single producer session; crashes between DB commit and <code>send()</code> require Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) and an Idempotent Consumer (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</span></div>
</div>

<p><strong>Run Demo 4 (pure Java on JDK 21)</strong> to test Kafka 4.x's exact configuration rules across six producer profiles. Notice a subtle Kafka 3.0+/4.x trap highlighted in Profile 2: if you <em>explicitly</em> set <code>enable.idempotence=true</code> alongside <code>acks=1</code> (or <code>retries=0</code> or <code>max.in.flight &gt; 5</code>), <code>KafkaProducer</code> throws <code>ConfigException</code> at startup. Even sneakier: if you leave <code>enable.idempotence</code> unset (relying on the default) and explicitly override <code>acks=1</code>, the Java client logs a warning and <strong>silently turns idempotence OFF</strong> — so your app starts green while quietly losing both idempotence and <code>min.insync.replicas</code> enforcement!</p>

<pre><code class="language-java"><span class="tok-comment">// chay/kafka-2-3-acks-retry/04-mo-phong-java-retry-config.java</span>
<span class="tok-comment">// Pure Java (JDK 21) simulation: validates Producer durability &amp; retry constraints</span>
<span class="tok-comment">// matching Apache Kafka 4.x ProducerConfig rules (no external jars needed).</span>
<span class="tok-comment">// Run: java chay/kafka-2-3-acks-retry/04-mo-phong-java-retry-config.java</span>

import java.util.ArrayList;
import java.util.List;

public class ProducerDurabilityValidator {

  record ProducerProfile(
      String name,
      String acks,
      boolean enableIdempotence,
      int retries,
      int maxInFlight,
      int lingerMs,
      int requestTimeoutMs,
      int deliveryTimeoutMs,
      int topicMinInsyncReplicas,
      boolean criticalData
  ) {}

  static List&lt;String&gt; validate(ProducerProfile p) {
    List&lt;String&gt; issues = new ArrayList&lt;&gt;();

    <span class="tok-comment">// Rule 1 (enforced by Kafka client when delivery.timeout.ms is explicitly set): delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</span>
    if (p.deliveryTimeoutMs &lt; p.lingerMs + p.requestTimeoutMs) {
      issues.add("CONFIG_EXCEPTION: delivery.timeout.ms (" + p.deliveryTimeoutMs
          + ") &lt; linger.ms (" + p.lingerMs + ") + request.timeout.ms (" + p.requestTimeoutMs + ")");
    }

    <span class="tok-comment">// Rule 2 (enforced when idempotence is explicitly enabled): acks=all/-1, retries &gt; 0, max.in.flight &lt;= 5</span>
    if (p.enableIdempotence) {
      if (!"all".equals(p.acks) &amp;&amp; !"-1".equals(p.acks)) {
        issues.add("CONFIG_EXCEPTION: enable.idempotence=true bắt buộc acks=all (hoặc -1), đang đặt acks=" + p.acks);
      }
      if (p.retries &lt;= 0) {
        issues.add("CONFIG_EXCEPTION: enable.idempotence=true bắt buộc retries &gt; 0, đang đặt retries=" + p.retries);
      }
      if (p.maxInFlight &gt; 5) {
        issues.add("CONFIG_EXCEPTION: enable.idempotence=true bắt buộc max.in.flight.requests.per.connection &lt;= 5, đang đặt " + p.maxInFlight);
      }
    }

    <span class="tok-comment">// Operational warnings (client starts, but production durability/ordering is exposed)</span>
    if (!"all".equals(p.acks) &amp;&amp; !"-1".equals(p.acks) &amp;&amp; p.topicMinInsyncReplicas &gt;= 2) {
      issues.add("WARN: Topic đặt min.insync.replicas=" + p.topicMinInsyncReplicas
          + " nhưng producer đặt acks=" + p.acks + " -&gt; min.insync.replicas bị VÔ HIỆU HOÁ hoàn toàn!");
    }
    if (p.criticalData &amp;&amp; ("0".equals(p.acks) || "1".equals(p.acks))) {
      issues.add("WARN: Dữ liệu quan trọng dùng acks=" + p.acks + " -&gt; có cửa sổ mất bản ghi đã ACK khi Leader sập.");
    }
    if (!p.enableIdempotence &amp;&amp; p.retries &gt; 0 &amp;&amp; p.maxInFlight &gt; 1) {
      issues.add("WARN: Bật retries=" + p.retries + " với max.in.flight=" + p.maxInFlight
          + " mà TẮT idempotence -&gt; nguy cơ bản ghi TRÙNG và ĐẢO THỨ TỰ khi thử lại!");
    }
    if (p.retries &gt; 0 &amp;&amp; p.retries &lt; 10 &amp;&amp; p.deliveryTimeoutMs &gt;= 30_000) {
      issues.add("WARN: Đặt retries nhỏ (" + p.retries + ") khiến producer bỏ cuộc sớm trước khi hết delivery.timeout.ms.");
    }
    return issues;
  }

  public static void main(String[] args) {
    System.out.println("[MÔ PHỎNG — không phải Kafka thật]");
    System.out.println("=== Demo 4 (Java JDK 21): Kiểm định ràng buộc cấu hình độ bền Producer ===&#92;n");

    List&lt;ProducerProfile&gt; profiles = List.of(
        new ProducerProfile(
            "1) Mặc định chuẩn Kafka 4.x cho dữ liệu tài chính/đặt phòng",
            "all", true, Integer.MAX_VALUE, 5, 5, 30_000, 120_000, 2, true),
        new ProducerProfile(
            "2) Bẫy: ép tường minh enable.idempotence=true cùng acks=1",
            "1", true, Integer.MAX_VALUE, 5, 5, 30_000, 120_000, 2, true),
        new ProducerProfile(
            "3) Bẫy: nâng max.in.flight=8 khi đang bật enable.idempotence=true",
            "all", true, Integer.MAX_VALUE, 8, 5, 30_000, 120_000, 2, true),
        new ProducerProfile(
            "4) Bẫy: hạ delivery.timeout.ms=10000 nhưng giữ request.timeout.ms=30000",
            "all", true, Integer.MAX_VALUE, 5, 5, 30_000, 10_000, 2, true),
        new ProducerProfile(
            "5) Bẫy cấu hình cũ: tắt idempotence, acks=1, retries=3, max.in.flight=5",
            "1", false, 3, 5, 5, 30_000, 120_000, 2, true),
        new ProducerProfile(
            "6) Cảm biến IoT / clickstream chấp nhận mất mẫu lẻ (criticalData=false)",
            "0", false, 0, 5, 20, 10_000, 15_000, 1, false)
    );

    int passed = 0;
    int configErrors = 0;
    int warned = 0;

    for (ProducerProfile p : profiles) {
      List&lt;String&gt; issues = validate(p);
      boolean hasError = issues.stream().anyMatch(s -&gt; s.startsWith("CONFIG_EXCEPTION"));
      String verdict = hasError ? "LỖI KHỞI TẠO" : (issues.isEmpty() ? "ĐẠT CHUẨN" : "CẢNH BÁO");
      if (hasError) configErrors++;
      else if (issues.isEmpty()) passed++;
      else warned++;

      System.out.println("[" + verdict + "] " + p.name);
      System.out.println("  acks=" + p.acks + ", idempotence=" + p.enableIdempotence
          + ", retries=" + p.retries + ", max.in.flight=" + p.maxInFlight
          + ", delivery.timeout.ms=" + p.deliveryTimeoutMs);
      if (issues.isEmpty()) {
        System.out.println("  -&gt; Hợp lệ và an toàn với yêu cầu dữ liệu.");
      } else {
        for (String msg : issues) System.out.println("  -&gt; " + msg);
      }
      System.out.println();
    }

    System.out.println("Tổng kết: ĐẠT=" + passed + " | LỖI KHỞI TẠO=" + configErrors + " | CẢNH BÁO=" + warned);
  }
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 4 (Java JDK 21): Kiểm định ràng buộc cấu hình độ bền Producer ===

[ĐẠT CHUẨN] 1) Mặc định chuẩn Kafka 4.x cho dữ liệu tài chính/đặt phòng
  acks=all, idempotence=true, retries=2147483647, max.in.flight=5, delivery.timeout.ms=120000
  -&gt; Hợp lệ và an toàn với yêu cầu dữ liệu.

[LỖI KHỞI TẠO] 2) Bẫy: ép tường minh enable.idempotence=true cùng acks=1
  acks=1, idempotence=true, retries=2147483647, max.in.flight=5, delivery.timeout.ms=120000
  -&gt; CONFIG_EXCEPTION: enable.idempotence=true bắt buộc acks=all (hoặc -1), đang đặt acks=1
  -&gt; WARN: Topic đặt min.insync.replicas=2 nhưng producer đặt acks=1 -&gt; min.insync.replicas bị VÔ HIỆU HOÁ hoàn toàn!
  -&gt; WARN: Dữ liệu quan trọng dùng acks=1 -&gt; có cửa sổ mất bản ghi đã ACK khi Leader sập.

[LỖI KHỞI TẠO] 3) Bẫy: nâng max.in.flight=8 khi đang bật enable.idempotence=true
  acks=all, idempotence=true, retries=2147483647, max.in.flight=8, delivery.timeout.ms=120000
  -&gt; CONFIG_EXCEPTION: enable.idempotence=true bắt buộc max.in.flight.requests.per.connection &lt;= 5, đang đặt 8

[LỖI KHỞI TẠO] 4) Bẫy: hạ delivery.timeout.ms=10000 nhưng giữ request.timeout.ms=30000
  acks=all, idempotence=true, retries=2147483647, max.in.flight=5, delivery.timeout.ms=10000
  -&gt; CONFIG_EXCEPTION: delivery.timeout.ms (10000) &lt; linger.ms (5) + request.timeout.ms (30000)

[CẢNH BÁO] 5) Bẫy cấu hình cũ: tắt idempotence, acks=1, retries=3, max.in.flight=5
  acks=1, idempotence=false, retries=3, max.in.flight=5, delivery.timeout.ms=120000
  -&gt; WARN: Topic đặt min.insync.replicas=2 nhưng producer đặt acks=1 -&gt; min.insync.replicas bị VÔ HIỆU HOÁ hoàn toàn!
  -&gt; WARN: Dữ liệu quan trọng dùng acks=1 -&gt; có cửa sổ mất bản ghi đã ACK khi Leader sập.
  -&gt; WARN: Bật retries=3 với max.in.flight=5 mà TẮT idempotence -&gt; nguy cơ bản ghi TRÙNG và ĐẢO THỨ TỰ khi thử lại!
  -&gt; WARN: Đặt retries nhỏ (3) khiến producer bỏ cuộc sớm trước khi hết delivery.timeout.ms.

[ĐẠT CHUẨN] 6) Cảm biến IoT / clickstream chấp nhận mất mẫu lẻ (criticalData=false)
  acks=0, idempotence=false, retries=0, max.in.flight=5, delivery.timeout.ms=15000
  -&gt; Hợp lệ và an toàn với yêu cầu dữ liệu.

Tổng kết: ĐẠT=2 | LỖI KHỞI TẠO=3 | CẢNH BÁO=1</div>

<p>Now configure both halves of the durability contract in production: first the <strong>topic</strong> on the broker side, then the <strong>real Producer code</strong> in Java (<code>kafka-clients</code> &amp; Spring Boot) vs Node.js (<code>KafkaJS</code>). <em>(The CLI command and three real-client snippets below are not executed inside this lesson — they require a live Kafka cluster; the equivalent mechanics were executed in Demos 1–4 above.)</em></p>

<p><strong>Broker / Topic side — create <code>labflow.late-fees</code> with <code>RF=3</code> and <code>min.insync.replicas=2</code></strong> (printed only, not executed here — <strong>requires a cluster with at least 3 brokers</strong>; a single-broker local container from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> rejects <code>--replication-factor 3</code>):</p>
<pre><code class="language-bash"><span class="tok-comment"># Not executed here — requires a cluster with at least 3 brokers</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create --topic labflow.late-fees --partitions 3 --replication-factor 3 --config min.insync.replicas=2</code></pre>

<p><strong>Real Java <code>KafkaProducer</code> (explicit durability config for LabFlow late-fee billing):</strong></p>
<pre><code class="language-java"><span class="tok-comment">// Not executed here — requires a live Kafka broker (Lesson 0.2) and kafka-clients dependency</span>
import org.apache.kafka.clients.producer.*;
import org.apache.kafka.common.serialization.StringSerializer;
import java.util.Properties;

Properties props = new Properties();
props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());

<span class="tok-comment">// Durability &amp; retry contract (explicitly documented even though Kafka 4.x defaults match)</span>
props.put(ProducerConfig.ACKS_CONFIG, "all");
props.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, true);
props.put(ProducerConfig.RETRIES_CONFIG, Integer.MAX_VALUE);
props.put(ProducerConfig.MAX_IN_FLIGHT_REQUESTS_PER_CONNECTION, 5);

<span class="tok-comment">// Example HTTP-facing budget: tighter than Cloudflare's ~100-125s 524 limit</span>
<span class="tok-comment">// Satisfies delivery.timeout.ms (30000) &gt;= linger.ms (5) + request.timeout.ms (10000)</span>
props.put(ProducerConfig.LINGER_MS_CONFIG, 5);
props.put(ProducerConfig.REQUEST_TIMEOUT_MS_CONFIG, 10_000);
props.put(ProducerConfig.DELIVERY_TIMEOUT_MS_CONFIG, 30_000);

try (KafkaProducer&lt;String, String&gt; producer = new KafkaProducer&lt;&gt;(props)) {
  ProducerRecord&lt;String, String&gt; rec =
      new ProducerRecord&lt;&gt;("labflow.late-fees", "FEE-2026-001", "{&#92;"amountVnd&#92;":50000}");
  producer.send(rec, (metadata, err) -&gt; {
    if (err != null) {
      <span class="tok-comment">// Log error, increment metric, and route to fallback / fail request</span>
      System.err.println("Produce failed permanently: " + err.getMessage());
    } else {
      System.out.printf("Durable at %s-%d@%d%n",
          metadata.topic(), metadata.partition(), metadata.offset());
    }
  });
}</code></pre>

<p><strong>Real Spring Boot <code>application.yml</code> (Spring for Apache Kafka — covered in full in <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>):</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># Not executed here — Spring Boot configuration for Spring for Apache Kafka</span>
spring:
  kafka:
    bootstrap-servers: localhost:9092
    producer:
      acks: all
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.apache.kafka.common.serialization.StringSerializer
      properties:
        enable.idempotence: true
        delivery.timeout.ms: 30000
        request.timeout.ms: 10000
        linger.ms: 5
        max.in.flight.requests.per.connection: 5</code></pre>

<p><strong>Real Node.js <code>KafkaJS</code> — watch the critical differences from Java!</strong> Unlike Java <code>kafka-clients</code> 4.x, <code>KafkaJS</code> sets <code>acks</code> on each <code>producer.send()</code> call (using numeric <code>-1</code> for all ISR, <code>1</code> for leader, <code>0</code> for none), does <strong>NOT</strong> have a <code>delivery.timeout.ms</code> option (it relies on client-level <code>retry</code>, <code>requestTimeout</code>, and per-send <code>timeout</code>), and marks <code>idempotent: true</code> as <strong>experimental</strong> — when sending critical ordered data, you should set <code>maxInFlightRequests: 1</code> to preserve ordering (always verify the exact current behavior and retry settings at <code>kafka.js.org</code>, and check project maintenance on GitHub/npm before choosing it). For production Node.js teams needing <code>librdkafka</code> features such as <code>delivery.timeout.ms</code> and production-grade idempotence, also evaluate <code>@confluentinc/kafka-javascript</code> (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>) — note that because it wraps <code>librdkafka</code>, its defaults differ from the Java client (for example, <code>enable.idempotence</code> defaults to <code>false</code>, so you must enable <code>enable.idempotence</code> explicitly; always check <code>librdkafka</code>'s <code>CONFIGURATION.md</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Not executed here — requires a live Kafka broker (Lesson 0.2) and kafkajs installed</span>
import { Kafka, Partitioners } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-billing-api',
  brokers: ['localhost:9092'],
  requestTimeout: 10_000, <span class="tok-comment">// per-request network timeout (no Java delivery.timeout.ms)</span>
  <span class="tok-comment">// With idempotent: true below, check kafka.js.org for how KafkaJS manages retry limits</span>
  <span class="tok-comment">// (if idempotent is off, configure a finite retries count here, e.g. retries: 8)</span>
  retry: {
    initialRetryTime: 200,
  },
});

const producer = kafka.producer({
  createPartitioner: Partitioners.DefaultPartitioner,
  idempotent: true,        <span class="tok-comment">// experimental in KafkaJS — verify current docs at kafka.js.org</span>
  maxInFlightRequests: 1,  <span class="tok-comment">// recommended to preserve ordering during retries (check kafka.js.org)</span>
});

await producer.connect();
try {
  await producer.send({
    topic: 'labflow.late-fees',
    acks: -1,         <span class="tok-comment">// -1 == all ISR (honors topic min.insync.replicas=2)</span>
    timeout: 10_000,  <span class="tok-comment">// per-request broker acknowledgment timeout (ms)</span>
    messages: [
      { key: 'FEE-2026-001', value: JSON.stringify({ amountVnd: 50000 }) },
    ],
  });
} finally {
  await producer.disconnect();
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming Node.js clients inherit Java Kafka 4.x defaults.</strong> Many Node.js developers read a Java Kafka guide and assume <code>delivery.timeout.ms=120000</code> and <code>enable.idempotence=true</code> are active out of the box. In reality, <code>KafkaJS</code> has its own <code>retry</code> / <code>requestTimeout</code> / <code>timeout</code> settings, leaves <code>idempotent</code> off by default, and has no <code>delivery.timeout.ms</code> — and even <code>@confluentinc/kafka-javascript</code> wraps <code>librdkafka</code> where <code>enable.idempotence</code> defaults to <code>false</code>. Always verify your exact client library's defaults and pair retries with an idempotent consumer (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</p></div>

<h3>5. "What if…?" questions, real-world evidence, and the attacker's perspective</h3>
<ul>
  <li><strong>What if a topic has <code>RF=3</code> and <code>min.insync.replicas=3</code> while Producers use <code>acks=all</code>?</strong> As you saw in <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>, the moment even <em>one</em> broker restarts for a routine OS patch, ISR drops from 3 to 2 (&lt; 3), and <strong>every <code>acks=all</code> write fails with <code>NotEnoughReplicasException</code></strong> until that broker returns. That is why production almost universally uses <code>RF=3 + min.insync.replicas=2 + acks=all</code>: it tolerates 1 broker down while still guaranteeing every ACKed record lives on at least 2 independent brokers.</li>
  <li><strong>What if the network drops right after the Leader appends a record, causing <code>NotEnoughReplicasAfterAppendException</code>?</strong> The Producer retries. If <code>enable.idempotence=true</code>, the broker sees the same <code>(ProducerId, SequenceNumber)</code> and deduplicates cleanly once ISR recovers. If <code>enable.idempotence=false</code>, the retry creates a duplicate — which is why <code>acks=all</code> and <code>enable.idempotence=true</code> belong together.</li>
  <li><strong>What if your team runs a synchronous <code>producer.send().get()</code> inside an HTTP handler during a 3-minute Kafka outage?</strong> Every incoming HTTP worker thread blocks up to <code>max.block.ms + delivery.timeout.ms</code>! Thread pools fill up in seconds, health checks fail, and your entire web API collapses in a cascading failure — even for unrelated read endpoints. (Compare this with how <code>cuongthai.com</code>'s LLM gateway handles 401/403 non-retriable errors with a circuit breaker instead of blindly retrying and stalling requests.)</li>
  <li><strong>What if a Producer sets <code>acks=0</code> on a security audit topic to "boost speed"?</strong> Any transient broker hiccup or rejected write vanishes with zero alert — leaving blind spots in your audit trail.</li>
</ul>

<p><strong>Real-world evidence (with official sources):</strong></p>
<ul>
  <li><strong>Google SRE Book — <em>"Addressing Cascading Failures"</em>:</strong> Documents how unbounded or uncoordinated retries turn a brief downstream slowdown into a full outage: when every caller keeps retrying against an overloaded backend, retry traffic multiplies the load and prevents the cluster from ever recovering. The same principle applies directly to a Kafka Producer: bound total time with <code>delivery.timeout.ms</code>, use backoff between attempts, and never stack retry loops across layers.</li>
  <li><strong>Cloudflare Engineering Blog (19/07/2022) — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>:</strong> Operating 14 separate Kafka clusters (~330 nodes across multiple data centers) since 2014 and processing over 1 trillion inter-service messages in eight years, Cloudflare uses an internal Go client library wrapping Sarama. <em>(Lesson takeaway inferred here — not a Cloudflare statement: wrapping the Kafka client in an internal library is also a practical way for teams to standardize durability settings rather than leaving every service to hand-configure <code>acks</code> and retries.)</em></li>
  <li><strong><code>cuongthai.com</code> real incident (19–20/08/2026):</strong> When multiple release workflows triggered/retried concurrently without an idempotency guard, the system produced 11 version bumps in 4.5 hours and built one release twice. Retries without deduplication produce the exact same class of bug whether in CI/CD or in a Kafka Producer!</li>
</ul>

<div class="callout danger"><p><strong>Attacker's perspective (hypothetical scenarios — Retry Amplification &amp; Audit-Log Evasion):</strong><br>(1) <em>Retry-storm amplification:</em> Suppose a public Spring/Java API synchronously calls <code>producer.send().get()</code> on every failed login or checkout attempt with a long <code>delivery.timeout.ms</code> and ALSO has an upstream reverse-proxy/nginx retry layer on top. If an attacker triggers slow broker writes (or floods right during a rolling broker restart), each client request stays open, piles up in Producer <code>buffer.memory</code>, and triggers waves of retries across layers — exhausting backend threads and causing Denial of Service.<br>(2) <em>Silent audit evasion via <code>acks=0</code>:</em> If a team sets <code>acks=0</code> on a security audit topic for speed, an attacker who briefly saturates the network or broker can cause audit events of unauthorized actions to drop silently with zero error raised to the application.<br><strong>Defenses:</strong> Always enforce <code>acks=all</code> + <code>min.insync.replicas=2</code> on security/financial topics; never stack retries across multiple layers; set bounded <code>delivery.timeout.ms</code> and <code>max.block.ms</code> for online APIs; enforce Kafka ACLs + broker quotas (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>); and alert on Producer <code>record-error-rate</code> and <code>record-retry-rate</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</p></div>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>Tiered Producer profiles in a shared internal SDK:</strong> Companies rarely let every microservice hand-type <code>acks</code> and timeout numbers. Instead, the platform team publishes 2–3 named profiles — e.g., <code>CRITICAL_DURABLE</code> (<code>acks=all</code>, <code>enable.idempotence=true</code>, <code>retries=MAX</code>, topic <code>RF=3</code> + <code>min.insync.replicas=2</code>) for payments/orders/audit, and <code>BEST_EFFORT_TELEMETRY</code> (<code>acks=1</code> or <code>acks=0</code>) for dispensable clickstream — enforced via PR review and config linting (just like Demo 4!).</li>
  <li><strong>Topic durability managed as code (Terraform / GitOps):</strong> Every critical topic is provisioned via GitOps with explicit <code>replication.factor=3</code>, <code>min.insync.replicas=2</code>, and <code>unclean.leader.election.enable=false</code> — never relying on broker defaults (<code>default.replication.factor=1</code>, <code>min.insync.replicas=1</code>).</li>
  <li><strong>Monitoring Producer health metrics:</strong> Dashboards alert on spikes in <code>record-retry-rate</code> (early warning of broker instability or leader elections), <code>record-error-rate</code> (permanent drops after <code>delivery.timeout.ms</code>), and <code>UnderReplicatedPartitions &gt; 0</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Lesson 10.2</a>).</li>
  <li><strong>Chaos &amp; failover testing with Testcontainers / staging drills:</strong> Before launching a payment pipeline, engineers kill a broker mid-stream in staging and verify that <code>acks=all</code> produces 0 lost ACKed records and that rolling upgrades never trigger <code>NotEnoughReplicasException</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>).</li>
  <li><strong>Clear failure runbook when <code>NotEnoughReplicasException</code> fires:</strong> On-call engineers immediately check which brokers dropped out of ISR (disk full, GC pause, network partition) rather than lowering <code>min.insync.replicas=1</code> blindly without incident sign-off.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher: "Explain the difference between <code>acks=0</code>, <code>acks=1</code>, and <code>acks=all</code> in Kafka. Which one should you use for payment events?"</strong><br>
  <em>Concise model answer:</em> <code>acks=0</code> does not wait for any broker confirmation (fastest, can lose data silently, no real offset, no retries). <code>acks=1</code> waits only for the partition Leader to append locally (medium latency, but loses ACKed records if the Leader crashes before followers replicate). <code>acks=all</code> (<code>-1</code>) waits until every replica in the ISR has copied the record. For payments, always use <code>acks=all</code> paired with topic <code>replication.factor=3</code>, <code>min.insync.replicas=2</code>, and <code>unclean.leader.election.enable=false</code>.<br>
  <em>Follow-up "why" question:</em> "Does <code>acks=all</code> mean waiting for all 3 replicas when <code>RF=3</code>?" → No! It waits for all replicas currently in the <strong>ISR</strong>. If 1 follower fell behind and left the ISR (so ISR has 2 brokers), <code>acks=all</code> waits for those 2, not the dead/lagging 3rd.<br>
  <em>Common mistake:</em> Saying "<code>acks=all</code> guarantees zero data loss by itself" while forgetting <code>min.insync.replicas</code> (default <code>1</code>!) and <code>unclean.leader.election.enable</code>.</li>

  <li><strong>Junior: "Why does Kafka 4.x default <code>retries</code> to <code>2147483647</code> instead of <code>3</code> or <code>5</code>? Won't the Producer hang forever?"</strong><br>
  <em>Concise model answer:</em> No, because retries are bounded by <strong>time</strong> via <code>delivery.timeout.ms</code> (default <code>120000</code> ms = 2 minutes), not by retry count. A fixed low count like <code>retries=3</code> can burn through all attempts in under a second and drop messages during a brief 2-second leader election, whereas <code>retries=MAX</code> + <code>delivery.timeout.ms</code> keeps retrying cleanly until either the cluster recovers or the time budget expires. Also, non-retriable errors (like <code>RecordTooLargeException</code>) stop immediately on attempt 1 with 0 retries.<br>
  <em>Follow-up "why" question:</em> "Does <code>delivery.timeout.ms</code> include the time <code>send()</code> blocks when <code>buffer.memory</code> is full?" → No, that is controlled separately by <code>max.block.ms</code>; <code>delivery.timeout.ms</code> starts only after the record enters the batch accumulator.<br>
  <em>Common mistake:</em> Lowering <code>delivery.timeout.ms</code> to 10 seconds while forgetting to lower <code>request.timeout.ms</code> — causing <code>ConfigException</code> because <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code> is violated.</li>

  <li><strong>1–2 years experience: "Your Producer has <code>acks=1</code> and <code>retries=5</code> with <code>max.in.flight.requests.per.connection=5</code> and <code>enable.idempotence=false</code>. What three bugs can happen in production?"</strong><br>
  <em>Concise model answer:</em> (1) <strong>Silent data loss</strong> if the Leader crashes after ACKing before followers replicate, and <code>min.insync.replicas</code> is completely bypassed because <code>acks!=all</code>; (2) <strong>Duplicate records</strong> when a broker appends a batch but the ACK packet drops on the network and the Producer retries; (3) <strong>Out-of-order records inside the same partition</strong> if Batch 1 fails transiently and retries while Batch 2 (already in-flight) succeeds first. The fix in Kafka 3.0+/4.x is keeping defaults: <code>acks=all</code>, <code>enable.idempotence=true</code>, <code>retries=2147483647</code>, <code>max.in.flight.requests.per.connection &lt;= 5</code>.<br>
  <em>Follow-up "why" question:</em> "If I turn on <code>enable.idempotence=true</code>, do I still need an idempotent consumer?" → Yes! Producer idempotence only deduplicates network retries within one Producer session; if your app restarts or retries at the HTTP layer, or a consumer crashes after processing before committing offsets (<a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Lesson 3.3</a>), duplicates can still reach the consumer.<br>
  <em>Common mistake:</em> Answering "set <code>max.in.flight.requests.per.connection=1</code> to eliminate duplicates" — setting it to 1 only stops reordering, NOT lost-ACK duplicates!</li>

  <li><strong>3+ years experience: "A payment API sits behind Cloudflare (100–125s timeout) and writes to a Kafka cluster with <code>RF=3, min.insync.replicas=2</code>. Two brokers in one rack fail briefly, and suddenly all checkout requests hang and fail with HTTP 524. How do you diagnose and redesign this?"</strong><br>
  <em>Concise model answer:</em> With 2 brokers down, ISR dropped to 1 (&lt; <code>min.insync.replicas=2</code>), so every <code>acks=all</code> write receives retriable <code>NotEnoughReplicasException</code>. Because the Producer kept default <code>delivery.timeout.ms=120000</code> and the HTTP handler called <code>send().get()</code> synchronously, HTTP requests blocked until Cloudflare cut them with 524 — and users retried! Fixes: (1) Place the 3 replicas across <strong>3 separate racks/AZs</strong> so one rack failure leaves ISR=2; (2) Never couple user-facing HTTP latency to a 120s Kafka retry loop — either tighten Producer <code>delivery.timeout.ms</code> + <code>request.timeout.ms</code> + <code>max.block.ms</code> well below the API SLA and return 503 fast with a circuit breaker, or decouple via the <strong>Transactional Outbox pattern</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) so checkout commits locally to PostgreSQL in milliseconds while a background relay handles Kafka retries.<br>
  <em>Follow-up "why" question:</em> "Why not fix it by changing <code>min.insync.replicas</code> to 1 or <code>acks</code> to 1?" → Because for payment data, silently losing committed checkout events when the lone broker dies is far worse than failing fast or buffering in PostgreSQL Outbox.<br>
  <em>Common mistake:</em> Immediately recommending <code>acks=1</code> or <code>unclean.leader.election.enable=true</code> for a payment system just to hide the 524 error.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run all four simulations on your machine (<code>node chay/kafka-2-3-acks-retry/01-mo-phong-acks-0-1-all.mjs</code>, <code>02-mo-phong-delivery-timeout.mjs</code>, <code>03-mo-phong-retry-trung-va-dao-thu-tu.mjs</code>, and <code>java chay/kafka-2-3-acks-retry/04-mo-phong-java-retry-config.java</code>) and verify every number matches the analysis above.</li>
  <li><strong>Experiment 1 (Watch <code>min.insync.replicas=3</code> break rolling upgrades):</strong> Copy <code>01-mo-phong-acks-0-1-all.mjs</code> and change <code>minIsr</code> from <code>2</code> to <code>3</code> while simulating only <em>one</em> broker down (<code>c.isr = ['B1', 'B2']</code>) in Scenario C. Observe how <code>acks=all</code> immediately rejects <code>5/5</code> writes even though 2 healthy brokers remain.</li>
  <li><strong>Experiment 2 (Tune <code>delivery.timeout.ms</code> for an outage):</strong> Copy <code>02-mo-phong-delivery-timeout.mjs</code> and raise <code>brokerRecoverAtMs</code> from <code>1600</code> to <code>2800</code>. Find the smallest <code>delivery.timeout.ms</code> that still succeeds for Scenario 2 while satisfying <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code>.</li>
  <li><strong>Experiment 3 (Design LabFlow Producer profiles):</strong> Copy <code>04-mo-phong-java-retry-config.java</code> and add two custom <code>ProducerProfile</code> entries for LabFlow — one for <code>labflow.late-fees</code> (critical financial data, behind a 15-second API timeout) and one for <code>labflow.iot.temperature</code> (100 readings/sec, occasional single-sample loss acceptable) — and verify both return <code>[ĐẠT CHUẨN]</code>.</li>
</ol>
<p><strong>Done when:</strong> All four scripts run cleanly, you observe <code>5/5</code> rejected writes with <code>min.isr=3</code> when 1 broker is down, you compute the minimum passing <code>delivery.timeout.ms</code> for a <code>2800ms</code> failover, and your two LabFlow profiles pass Demo 4's Java validator with 0 errors and 0 warnings (ready for <a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2.5</a>).</p>
</div>
<div class="callout warn"><p><strong>Self-check answer for Experiment 2 (compute it first before checking):</strong> The exact minimum is <code>delivery.timeout.ms = 3475</code> ms. Trace: starts after <code>linger.ms = 5</code> → attempt #1 fails at <code>355</code> ms (+150 backoff = <code>505</code>) → attempt #2 fails at <code>855</code> ms (+300 = <code>1155</code>) → attempt #3 fails at <code>1505</code> ms (+600 = <code>2105</code>) → attempt #4 fails at <code>2455</code> ms → backoff hits the cap <code>1000</code> ms → attempt #5 starts at <code>3455</code> ms (&gt;= <code>2800</code> ms recovery) → +20 ms RTT gives ACK at <code>3475</code> ms. At <code>3474</code> ms, the record expires with <code>TimeoutException</code> right before the ACK.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">acks (Acknowledgment level)</span><span class="v">Producer setting (<code>0</code>, <code>1</code>, or <code>all</code>/<code>-1</code>) defining how many replicas must confirm a write before the broker replies with success.</span></div>
  <div class="kv"><span class="k">min.insync.replicas</span><span class="v">Topic/broker guard specifying the minimum number of ISR replicas required to accept a write — enforced <strong>only</strong> when the Producer uses <code>acks=all</code> (<code>-1</code>).</span></div>
  <div class="kv"><span class="k">delivery.timeout.ms</span><span class="v">Total wall-clock time budget (default <code>120000</code> ms in Kafka 4.x) from batch entry (<code>linger.ms</code>) through all retries until final ACK or <code>TimeoutException</code>.</span></div>
  <div class="kv"><span class="k">request.timeout.ms</span><span class="v">Maximum time a Producer waits for a single broker produce response before timing out that attempt; must satisfy <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code>.</span></div>
  <div class="kv"><span class="k">retries</span><span class="v">Maximum retry attempts for retriable errors (default <code>2147483647</code> in Kafka 4.x); leave at max and control failure bounds with <code>delivery.timeout.ms</code>.</span></div>
  <div class="kv"><span class="k">max.in.flight.requests.per.connection</span><span class="v">Maximum unacknowledged produce requests pipelined on one broker connection (default <code>5</code>); safe for ordering with retries only when <code>enable.idempotence=true</code> (and &lt;= 5).</span></div>
  <div class="kv"><span class="k">NotEnoughReplicasException</span><span class="v">Retriable broker error thrown when <code>acks=all</code> is requested but current ISR count is below <code>min.insync.replicas</code> (also see <code>NotEnoughReplicasAfterAppendException</code> when ISR shrinks after Leader append).</span></div>
  <div class="kv"><span class="k">Durability vs Availability</span><span class="v">Core distributed-systems trade-off: <code>RF=3 + min.isr=2 + acks=all</code> preserves writes across 1 broker failure, while intentionally rejecting writes if 2 brokers fail to prevent silent data loss.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><code>acks=0</code> never waits for the broker (no real offset, no retries, silent loss); <code>acks=1</code> waits only for the Leader's page cache and <strong>ignores <code>min.insync.replicas</code></strong>; <code>acks=all</code> (<code>-1</code>) waits for the entire ISR and is the Java Producer default since Kafka 3.0 (KIP-679).</li>
  <li>Durability requires both sides to agree: for critical data, pair Producer <code>acks=all</code> with topic <code>replication.factor=3</code>, <code>min.insync.replicas=2</code>, and <code>unclean.leader.election.enable=false</code> across separate failure domains.</li>
  <li>Do not hand-tune low <code>retries</code> counts (like <code>retries=3</code>): keep Kafka 4.x's default <code>retries=2147483647</code> and control failure bounds via <code>delivery.timeout.ms</code> while respecting <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code> (and remember <code>max.block.ms</code> sits outside <code>delivery.timeout.ms</code>).</li>
  <li>Retries fire <strong>only</strong> on retriable errors; non-retriable errors like <code>RecordTooLargeException</code> or <code>TopicAuthorizationException</code> fail immediately on attempt 1.</li>
  <li>Retrying with <code>enable.idempotence=false</code> causes <strong>duplicates</strong> on lost ACKs and <strong>out-of-order records</strong> when <code>max.in.flight.requests.per.connection &gt; 1</code>; keep <code>enable.idempotence=true</code> with <code>max.in.flight &lt;= 5</code> (deep dive in <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>).</li>
  <li>Never assume Node.js clients share Java Kafka 4.x defaults — verify <code>KafkaJS</code>'s <code>retry</code> / <code>requestTimeout</code> / per-send <code>acks: -1</code> (and experimental <code>idempotent: true</code>), remember <code>@confluentinc/kafka-javascript</code> wraps <code>librdkafka</code> where <code>enable.idempotence</code> defaults to <code>false</code>, and always protect critical business effects with an Idempotent Consumer (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>).</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Producer Configs</span><span class="lc-sub">Authoritative reference for <code>acks</code>, <code>retries</code>, <code>delivery.timeout.ms</code>, <code>request.timeout.ms</code>, <code>retry.backoff.ms</code>, and <code>min.insync.replicas</code> in Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Kafka Producer Durability &amp; Reliability</span><span class="lc-sub">Guides on balancing latency, throughput, and durability across <code>acks</code>, ISR, and idempotent producers.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Addressing Cascading Failures</span><span class="lc-sub">Why unbounded or multi-layer retries amplify outages into cascading failures, and how bounded deadlines and backoff prevent them.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation (Node.js)</span><span class="lc-sub">Reference for <code>producer.send({ acks, timeout })</code>, client-level <code>retry</code> policy, and idempotent producer constraints in Node.js.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Official documentation for configuring <code>spring.kafka.producer.*</code> durability and timeout properties in Spring Boot.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Using Apache Kafka to process 1 trillion inter-service messages (19/07/2022)</span><span class="lc-sub">Real-world production insights from operating 14 Kafka clusters (~330 nodes) since 2014, processing over 1 trillion inter-service messages with an internal Go client library wrapping Sarama.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Producer</span>
<h2>Độ bền là bản hợp đồng hai chiều giữa Producer và Broker — đặt sai acks hoặc retries thì "đã gửi" âm thầm thành mất, trùng hoặc đảo ngược thứ tự</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a> bạn đã thấy broker nhân bản partition qua tập <strong>ISR</strong> (In-Sync Replicas — các bản sao đang chép kịp) và bảo vệ ghi bằng <code>min.insync.replicas</code>. Ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Bài 2.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a> bạn đã viết Producer tuần tự hoá byte và chọn key đưa bản ghi vào đúng partition. Giờ là câu hỏi sống còn phía Producer: <strong>khi nào Producer mới được quyền tin rằng bản ghi "đã an toàn", nó kiên nhẫn thử lại (retry) trong bao lâu khi Leader chuyển ngôi, và chuyện gì hỏng nếu thử lại chạy mà không bật idempotence (tính luỹ đẳng — nộp lại không sinh trùng)?</strong> Học xong bài này, bạn sẽ nắm chắc <code>acks=0/1/all</code>, đồng hồ ngân sách <code>delivery.timeout.ms</code>, tương tác bắt buộc với <code>min.insync.replicas</code>, và hai tác dụng phụ kinh điển của retry — tất cả đều chứng minh bằng 4 mô phỏng chạy thật trên Node.js và Java JDK 21.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API &amp; System Design — Bài 5.2</a>: nguyên tắc chung về timeout, lùi dần theo cấp số nhân (exponential backoff) cộng jitter ngẫu nhiên, tôn trọng <code>Retry-After</code> và cách tránh hiệu ứng bầy đàn khi nhiều client gọi HTTP cùng thử lại sau sự cố. Bài này không lặp lại vòng lặp retry HTTP hay công thức backoff chung; thay vào đó, ta đi thẳng vào <strong>cơ chế độ bền (durability) và thử lại đặc thù của Apache Kafka</strong>: bộ <code>acks=0/1/all</code> × <code>min.insync.replicas</code>, ngân sách thời gian <code>delivery.timeout.ms</code> (thứ gì nằm trong và thứ gì nằm ngoài đồng hồ này), phân biệt <code>NotEnoughReplicasException</code> với <code>NotEnoughReplicasAfterAppendException</code>, và vì sao retry trong Kafka khi tắt <code>enable.idempotence</code> lại đẻ ra bản ghi trùng và đảo ngược thứ tự trong cùng một partition.</p></div>

<h3>1. Ba mức <code>acks</code> — khi nào biên nhận mới thật sự có nghĩa là "an toàn"?</h3>
<p>Hãy tưởng tượng bạn mang một bản hợp đồng quan trọng ra gửi ở ngân hàng có 3 két sắt (1 két chính Leader và 2 két phụ Follower giữ bản chép dự phòng):</p>
<ul>
  <li><strong><code>acks=0</code> (Bắn rồi quên ở tầng mạng — không chờ xác nhận):</strong> Bạn nhét phong bì vào thùng thư ngoài cổng rồi quay xe đi luôn, không thèm đợi nhân viên mở ra kiểm. Độ trễ (latency) thấp nhất, thông lượng (throughput) thô cao nhất — nhưng nếu thùng thư bị cháy, Leader đang chết hoặc broker từ chối gói tin, bạn chẳng bao giờ hay biết. Chưa hết: Producer <strong>không biết offset thật</strong> của bản ghi (client Java trả về <code>-1</code>), và <strong>cơ chế <code>retries</code> hoàn toàn không chạy</strong> vì client có đợi broker báo lỗi đâu mà thử lại!</li>
  <li><strong><code>acks=1</code> (Chỉ chờ Leader xác nhận):</strong> Bạn đưa tận tay trưởng chi nhánh (Leader của partition). Trưởng chi nhánh ghi vào sổ trên bàn làm việc (nhớ <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>: thường là <strong>page cache</strong> — bộ đệm trang trong RAM của hệ điều hành, không gọi <code>fsync</code> cưỡng ép lên đĩa ở từng bản ghi!) rồi đóng dấu "ĐÃ NHẬN" trả bạn ngay. Đúng một tích tắc sau, trước khi nhân viên kịp chép sang hai két phụ, chi nhánh cúp điện. Một két phụ được bầu lên làm Leader mới — và bản hợp đồng đã đóng dấu của bạn <strong>biến mất vĩnh viễn</strong>.</li>
  <li><strong><code>acks=all</code> (viết tắt tương đương <code>acks=-1</code> — Chờ toàn bộ tập ISR xác nhận):</strong> Trưởng chi nhánh ghi vào sổ <em>và chờ tới khi mọi két phụ đang bắt kịp (toàn bộ tập <strong>ISR</strong>) chép xong</em> rồi mới đóng dấu biên nhận. Chỉ khi đủ cả tập ISR đã giữ bản ghi, Leader mới đẩy <strong>High Watermark</strong> (mốc cao đã cam kết) lên và trả ACK về cho Producer. Dù Leader có sập ngay 1 mili-giây sau đó, bất kỳ Follower nào trong ISR lên thay làm Leader đều còn nguyên bản ghi của bạn.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle"><code>acks=0</code> — Không chờ broker trả lời</div><div class="lz-nsub">Độ trễ thấp nhất, 0 cam kết độ bền, không biết offset thật (<code>-1</code>), mù lỗi phía broker, không kích hoạt retry. Chỉ dùng cho dữ liệu mất vài mẫu lẻ không sao như clickstream hay nhịp tim cảm biến dày đặc.</div></div></div>
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>acks=1</code> — Chỉ chờ Leader ghi vào page cache</div><div class="lz-nsub">Độ trễ trung bình, nhận được offset thật, nhưng <strong>bỏ qua hoàn toàn <code>min.insync.replicas</code></strong>. Mất dữ liệu im lặng mỗi khi Leader sập sau lúc trả ACK mà Follower chưa kịp chép.</div></div></div>
  <div class="lz-node"><span class="lz-badge">all</span><div class="lz-nbody"><div class="lz-ntitle"><code>acks=all</code> (<code>-1</code>) — Chờ toàn bộ tập ISR</div><div class="lz-nsub">Độ trễ cao hơn (chờ nhân bản ISR), là <strong>mặc định của client Java từ Kafka 3.0 (KIP-679)</strong>. Đi cùng <code>RF=3</code> + <code>min.insync.replicas=2</code>, sống sót qua 1 broker sập với 0 bản ghi đã ACK bị mất.</div></div></div>
</div>

<p>Hãy nhìn kỹ mối quan hệ bắt buộc giữa <code>acks=all</code> phía Producer và <code>min.insync.replicas</code> phía Broker/Topic (đã giới thiệu từ phía broker ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>; Mục 4 bên dưới in lệnh <code>kafka-topics.sh</code> cụ thể để tạo topic với <code>RF=3</code> và <code>min.insync.replicas=2</code>):</p>
<ul>
  <li><strong>Đặt <code>acks=all</code> mà giữ <code>min.insync.replicas=1</code> (mặc định của broker Kafka 4.x!) thì vẫn vô nghĩa:</strong> Khi 2 Follower rớt khỏi ISR, tập ISR co lại chỉ còn đúng mình Leader (<code>ISR=[B1]</code>). Lúc đó "toàn bộ ISR" nghĩa là <strong>chỉ 1 broker</strong> — <code>acks=all</code> âm thầm tụt xuống rủi ro y hệt <code>acks=1</code>!</li>
  <li><strong>Đặt <code>min.insync.replicas=2</code> trên topic mà Producer đặt <code>acks=1</code> cũng vô nghĩa:</strong> Broker chỉ kiểm tra ngưỡng <code>min.insync.replicas</code> <strong>với các yêu cầu ghi có <code>acks=all</code> (<code>-1</code>)</strong>. Chỉ cần một dịch vụ đặt nhầm <code>acks=1</code> là nó đi xuyên qua hàng rào bảo vệ độ bền của topic mà không hề bị chặn.</li>
  <li><strong>Hai mã lỗi broker rất giống tên nhưng khác bản chất cần phân biệt khi đọc log:</strong> Nếu ISR &lt; <code>min.insync.replicas</code> <em>trước khi</em> ghi, Leader từ chối ngay với <code>NotEnoughReplicasException</code> (thử lại rất sạch vì chưa ghi gì vào log). Còn nếu lúc ghi vào Leader thì ISR vẫn đủ, nhưng đang chờ Follower chép thì ISR tụt xuống dưới ngưỡng, broker trả <code>NotEnoughReplicasAfterAppendException</code> — nghĩa là bản ghi <em>đã nằm trên Leader rồi</em>, nên thử lại khi tắt idempotence có thể sinh ra bản sao trùng!</li>
</ul>

<table>
  <thead>
    <tr><th>Cấu hình</th><th>Độ trễ</th><th>Có kiểm <code>min.insync.replicas</code>?</th><th>Biết offset thật?</th><th>Mất tin nếu Leader sập ngay sau ACK?</th><th>Tình huống nên dùng</th></tr>
  </thead>
  <tbody>
    <tr><td><code>acks=0</code></td><td>Thấp nhất</td><td>Không</td><td>Không (<code>-1</code>)</td><td>Có (thậm chí rớt gói mạng cũng không biết)</td><td>Chỉ số telemetry dày, log chấp nhận mất mẫu lẻ</td></tr>
    <tr><td><code>acks=1</code></td><td>Trung bình</td><td><strong>Không</strong></td><td>Có</td><td><strong>Có</strong> (cửa sổ chưa kịp chép sang Follower)</td><td>Cấu hình cũ; hiếm khi khuyên dùng ở Kafka 4.x</td></tr>
    <tr><td><code>acks=all</code> (<code>-1</code>) + <code>min.isr=2</code> (<code>RF=3</code>)</td><td>Cao hơn (chờ ISR)</td><td><strong>Có</strong></td><td>Có</td><td><strong>Không</strong> (khi <code>unclean.leader.election.enable=false</code>)</td><td>Đơn hàng, thanh toán, đặt phòng/phí phạt LabFlow, nhật ký kiểm toán</td></tr>
  </tbody>
</table>

<p><strong>Chạy Demo 1 để tự mắt thấy số đo của 3 mức <code>acks</code> qua 3 tình huống</strong> (cụm khoẻ mạnh, Leader sập đột ngột đúng cửa sổ 4 bản ghi chưa kịp chép, và mất 2 broker làm ISR tụt dưới <code>min.insync.replicas=2</code>). Đây là mô phỏng thuần Node.js — không phải Kafka thật — dùng độ trễ giả lập cố định (1 ms ghi Leader, 4 ms chép ISR) để bạn đối chiếu số đếm rõ ràng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-3-acks-retry/01-mo-phong-acks-0-1-all.mjs</span>
<span class="tok-comment">// Mô phỏng 3 mức acks (0, 1, all/-1) kết hợp min.insync.replicas trên cụm 3 broker (RF=3).</span>
<span class="tok-comment">// Chạy: node chay/kafka-2-3-acks-retry/01-mo-phong-acks-0-1-all.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 1: So sánh acks=0, acks=1, acks=all (-1) và min.insync.replicas ===&#92;n');

const TOTAL_EVENTS = 30;
const LEADER_WRITE_MS = 1;      <span class="tok-comment">// thời gian Leader ghi vào page cache cục bộ</span>
const FOLLOWER_REPL_MS = 4;     <span class="tok-comment">// thời gian để các Follower trong ISR chép kịp</span>
const CRASH_START = 12;         <span class="tok-comment">// sự kiện 12..15 nằm đúng cửa sổ Leader sập trước khi Follower chép kịp</span>
const CRASH_END = 15;

function createCluster(minIsr) {
  return {
    brokers: ['B1', 'B2', 'B3'],
    leader: 'B1',
    isr: ['B1', 'B2', 'B3'],
    minIsr,
    logs: { B1: [], B2: [], B3: [] },
  };
}

function produceNormal(acks, minIsr) {
  const c = createCluster(minIsr);
  let totalLatencyMs = 0;
  let offsetsKnown = 0;
  let storedOnLeader = 0;

  for (let i = 1; i &lt;= TOTAL_EVENTS; i++) {
    const rec = &#96;FEE-&#36;{String(i).padStart(2, '0')}&#96;;
    if (acks === '0') {
      <span class="tok-comment">// Producer bắn lên socket rồi quay về ngay, không chờ phản hồi từ broker</span>
      totalLatencyMs += 0.2;
      c.logs[c.leader].push(rec);
      c.logs.B2.push(rec);
      c.logs.B3.push(rec);
      storedOnLeader++;
    } else if (acks === '1') {
      <span class="tok-comment">// Chờ đúng Leader ghi xong cục bộ rồi nhận ACK + offset</span>
      c.logs[c.leader].push(rec);
      totalLatencyMs += LEADER_WRITE_MS;
      offsetsKnown++;
      storedOnLeader++;
      <span class="tok-comment">// Follower chép bất đồng bộ phía sau</span>
      c.logs.B2.push(rec);
      c.logs.B3.push(rec);
    } else {
      <span class="tok-comment">// acks=all (-1): kiểm min.insync.replicas, chờ mọi thành viên ISR chép xong</span>
      if (c.isr.length &lt; c.minIsr) throw new Error('NotEnoughReplicasException');
      c.logs[c.leader].push(rec);
      for (const b of c.isr) if (b !== c.leader) c.logs[b].push(rec);
      totalLatencyMs += LEADER_WRITE_MS + FOLLOWER_REPL_MS;
      offsetsKnown++;
      storedOnLeader++;
    }
  }
  return {
    acks,
    avgMs: (totalLatencyMs / TOTAL_EVENTS).toFixed(2),
    totalMs: totalLatencyMs.toFixed(1),
    offsetsKnown,
    storedOnLeader,
  };
}

function produceWithLeaderCrash(acks, minIsr) {
  const c = createCluster(minIsr);
  let ackedByProducer = 0;
  let retriesTriggered = 0;
  let leaderCrashed = false;

  for (let i = 1; i &lt;= TOTAL_EVENTS; i++) {
    const rec = &#96;FEE-&#36;{String(i).padStart(2, '0')}&#96;;
    const inDangerWindow = !leaderCrashed &amp;&amp; i &gt;= CRASH_START &amp;&amp; i &lt;= CRASH_END;

    if (acks === '0') {
      <span class="tok-comment">// Bắn rồi quên: Producer luôn coi là gửi xong</span>
      ackedByProducer++;
      c.logs[c.leader].push(rec);
      if (!inDangerWindow) {
        for (const b of c.isr) if (b !== c.leader) c.logs[b].push(rec);
      }
      if (i === CRASH_END) {
        <span class="tok-comment">// B1 sập đột ngột, B2 (trong ISR) lên làm Leader mới</span>
        leaderCrashed = true;
        c.leader = 'B2';
        c.isr = ['B2', 'B3'];
      }
    } else if (acks === '1') {
      <span class="tok-comment">// Leader ghi cục bộ và trả ACK ngay; nếu ở cửa sổ nguy hiểm, Follower chưa kịp chép</span>
      c.logs[c.leader].push(rec);
      ackedByProducer++;
      if (!inDangerWindow) {
        for (const b of c.isr) if (b !== c.leader) c.logs[b].push(rec);
      }
      if (i === CRASH_END) {
        leaderCrashed = true;
        c.leader = 'B2';
        c.isr = ['B2', 'B3'];
      }
    } else {
      <span class="tok-comment">// acks=all (-1): chỉ trả ACK khi toàn bộ ISR đã chép xong</span>
      if (inDangerWindow) {
        <span class="tok-comment">// B1 ghi cục bộ nhưng chưa kịp nhân bản sang B2/B3 -&gt; CHƯA trả ACK cho bản ghi này</span>
        c.logs.B1.push(rec);
        if (i === CRASH_END) {
          <span class="tok-comment">// B1 sập đột ngột cùng 4 bản ghi chưa được ACK (12..15); B2 lên làm Leader mới (ISR=[B2, B3])</span>
          leaderCrashed = true;
          c.leader = 'B2';
          c.isr = ['B2', 'B3'];
          <span class="tok-comment">// Producer không nhận được ACK cho cả 4 bản ghi 12..15 -&gt; tự động retry lên Leader mới B2</span>
          for (let j = CRASH_START; j &lt;= CRASH_END; j++) {
            const retryRec = &#96;FEE-&#36;{String(j).padStart(2, '0')}&#96;;
            retriesTriggered++;
            c.logs.B2.push(retryRec);
            c.logs.B3.push(retryRec);
            ackedByProducer++;
          }
        }
      } else {
        for (const b of c.isr) c.logs[b].push(rec);
        ackedByProducer++;
      }
    }
  }

  const survived = c.logs[c.leader].length;
  const lostAfterAck = ackedByProducer - survived;
  return { acks, ackedByProducer, survived, lostAfterAck, retriesTriggered, newLeader: c.leader };
}

function produceWhenOnlyOneReplicaAlive(acks, minIsr) {
  const c = createCluster(minIsr);
  <span class="tok-comment">// Mất 2 broker B2 và B3 -&gt; ISR chỉ còn [B1]</span>
  c.isr = ['B1'];
  let accepted = 0;
  let rejectedNotEnoughReplicas = 0;

  for (let i = 1; i &lt;= 5; i++) {
    const rec = &#96;URGENT-&#36;{i}&#96;;
    if (acks === 'all' &amp;&amp; c.isr.length &lt; c.minIsr) {
      rejectedNotEnoughReplicas++;
    } else {
      <span class="tok-comment">// Chú ý: với acks=0 hoặc acks=1, broker KHÔNG kiểm tra min.insync.replicas!</span>
      c.logs.B1.push(rec);
      accepted++;
    }
  }
  return { acks, minIsr, isrSize: c.isr.length, accepted, rejectedNotEnoughReplicas };
}

console.log('--- Tình huống A: Cụm khoẻ mạnh (RF=3, ISR=3, min.insync.replicas=2, gửi 30 bản ghi) ---');
for (const a of ['0', '1', 'all']) {
  const r = produceNormal(a, 2);
  console.log(
    &#96;  acks=&#36;{r.acks.padEnd(3)} | TB/bản ghi=&#36;{r.avgMs.padStart(4)} ms | tổng=&#36;{r.totalMs.padStart(5)} ms | &#96; +
    &#96;biết offset thật=&#36;{String(r.offsetsKnown).padStart(2)}/30 | lưu trên Leader=&#36;{r.storedOnLeader}/30&#96;
  );
}

console.log('&#92;n--- Tình huống B: Leader B1 sập đột ngột ở cửa sổ bản ghi 12..15 trước khi Follower chép kịp ---');
for (const a of ['0', '1', 'all']) {
  const r = produceWithLeaderCrash(a, 2);
  console.log(
    &#96;  acks=&#36;{r.acks.padEnd(3)} | Producer tưởng đã xong=&#36;{r.ackedByProducer}/30 | &#96; +
    &#96;còn sống trên Leader mới (&#36;{r.newLeader})=&#36;{r.survived}/30 | MẤT SAU ACK=&#36;{r.lostAfterAck} | retry=&#36;{r.retriesTriggered}&#96;
  );
}

console.log('&#92;n--- Tình huống C: Mất 2 broker (ISR tụt còn 1) khi min.insync.replicas=2 (gửi 5 bản ghi) ---');
for (const a of ['0', '1', 'all']) {
  const r = produceWhenOnlyOneReplicaAlive(a, 2);
  console.log(
    &#96;  acks=&#36;{r.acks.padEnd(3)} | ISR=&#36;{r.isrSize} &lt; min.isr=&#36;{r.minIsr} | &#96; +
    &#96;bản ghi vẫn cho ghi vào B1=&#36;{r.accepted}/5 | từ chối (NotEnoughReplicasException)=&#36;{r.rejectedNotEnoughReplicas}/5&#96;
  );
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: So sánh acks=0, acks=1, acks=all (-1) và min.insync.replicas ===

--- Tình huống A: Cụm khoẻ mạnh (RF=3, ISR=3, min.insync.replicas=2, gửi 30 bản ghi) ---
  acks=0   | TB/bản ghi=0.20 ms | tổng=  6.0 ms | biết offset thật= 0/30 | lưu trên Leader=30/30
  acks=1   | TB/bản ghi=1.00 ms | tổng= 30.0 ms | biết offset thật=30/30 | lưu trên Leader=30/30
  acks=all | TB/bản ghi=5.00 ms | tổng=150.0 ms | biết offset thật=30/30 | lưu trên Leader=30/30

--- Tình huống B: Leader B1 sập đột ngột ở cửa sổ bản ghi 12..15 trước khi Follower chép kịp ---
  acks=0   | Producer tưởng đã xong=30/30 | còn sống trên Leader mới (B2)=26/30 | MẤT SAU ACK=4 | retry=0
  acks=1   | Producer tưởng đã xong=30/30 | còn sống trên Leader mới (B2)=26/30 | MẤT SAU ACK=4 | retry=0
  acks=all | Producer tưởng đã xong=30/30 | còn sống trên Leader mới (B2)=30/30 | MẤT SAU ACK=0 | retry=4

--- Tình huống C: Mất 2 broker (ISR tụt còn 1) khi min.insync.replicas=2 (gửi 5 bản ghi) ---
  acks=0   | ISR=1 &lt; min.isr=2 | bản ghi vẫn cho ghi vào B1=5/5 | từ chối (NotEnoughReplicasException)=0/5
  acks=1   | ISR=1 &lt; min.isr=2 | bản ghi vẫn cho ghi vào B1=5/5 | từ chối (NotEnoughReplicasException)=0/5
  acks=all | ISR=1 &lt; min.isr=2 | bản ghi vẫn cho ghi vào B1=0/5 | từ chối (NotEnoughReplicasException)=5/5</div>

<p>Hãy đọc kỹ lại Tình huống B và Tình huống C — đây chính là lý do Kafka 3.0 (<strong>KIP-679</strong>) đổi mặc định Producer Java từ <code>acks=1</code> lên <code>acks=all</code>:</p>
<ul>
  <li>Ở Tình huống B, cả <code>acks=0</code> lẫn <code>acks=1</code> đều mất im lặng <code>4/30</code> lệnh phạt trả muộn dù phía Producer vẫn báo thành công <code>30/30</code>! Với <code>acks=all</code>, 4 bản ghi mới nằm trên <code>B1</code> chưa hề được ACK, nên Producer tự động thử lại đủ <code>4</code> lần sang Leader mới <code>B2</code> — kết quả là <strong><code>0</code> bản ghi bị mất</strong>.</li>
  <li>Ở Tình huống C, đội vận hành đã cẩn thận đặt <code>min.insync.replicas=2</code> trên topic, nhưng bất kỳ Producer nào để <code>acks=1</code> vẫn ghi trót lọt <code>5/5</code> bản ghi vào duy nhất broker <code>B1</code> còn sống mà không báo lỗi nào. Chỉ riêng <code>acks=all</code> mới tôn trọng <code>min.insync.replicas=2</code> và chặn cả <code>5/5</code> lượt ghi bằng <code>NotEnoughReplicasException</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình đặt <code>acks=all</code> trên Producer rồi, Kafka không thể mất dữ liệu nữa!"</strong> Sai ở tận 3 điểm: (1) Nếu topic vẫn mang mặc định broker Kafka 4.x là <code>default.replication.factor=1</code> hoặc <code>min.insync.replicas=1</code>, khi Follower tụt lại hoặc chết thì <code>acks=all</code> vẫn chỉ ghi trên đúng 1 broker; (2) Nếu broker bật <code>unclean.leader.election.enable=true</code> (mặc định Kafka 4.x là <code>false</code>), một Follower cũ chưa đuổi kịp vẫn có thể lên làm Leader và xoá sạch bản ghi đã ACK; (3) Nhớ <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>: Kafka ghi vào page cache chứ không gọi <code>fsync</code> từng tin, nên độ bền dựa vào việc các bản sao nằm trên <strong>nhiều máy vật lý / vùng khả dụng (AZ) độc lập</strong>. Nếu bạn chạy cả 3 container broker trên chung một VPS mà VPS cúp điện đột ngột, <code>acks=all</code> vẫn không cứu nổi RAM chưa đẩy xuống đĩa.</p></div>

<h3>2. <code>retries</code> và <code>delivery.timeout.ms</code> — điều khiển bằng THỜI GIAN, không đếm số lần</h3>
<p>Hãy hình dung bạn gửi một kiện hàng qua cầu đang tạm đóng để sửa chữa. Bạn <em>không</em> dặn shipper: "Lái lên đầu cầu đúng 3 lần, nếu vẫn đóng thì vứt gói hàng đi." Thay vào đó, bạn đưa một <strong>hạn chót (deadline)</strong>: "Cứ thử lại cho tới 10 giờ sáng; cầu mở trước 10 giờ thì giao, quá 10 giờ vẫn tắc thì quay về báo huỷ."</p>
<p>Đó chính xác là triết lý thiết kế cơ chế thử lại của Kafka Producer hiện đại:</p>
<ul>
  <li><strong>Giữ nguyên <code>retries</code> ở mặc định Kafka 4.x: <code>2147483647</code> (<code>Integer.MAX_VALUE</code>).</strong> Các bài blog cũ thời Kafka 0.x–1.x hay khuyên đặt tay <code>retries=3</code> hoặc <code>retries=5</code>. Ngày nay đó là một sai lầm phổ biến: một pha bầu Leader (leader election) ngắn đôi khi mất vài giây, dài hơn 3 lượt thử lại nhanh — khiến Producer bỏ cuộc quá sớm và đánh rơi dữ liệu dù ngân sách thời gian vẫn còn thừa.</li>
  <li><strong>Điều khiển bằng <code>delivery.timeout.ms</code> (mặc định Kafka 4.x: <code>120000</code> ms = 2 phút).</strong> Đây là <strong>trần tổng thời gian thực</strong> tính từ khoảnh khắc <code>send()</code> đặt bản ghi vào bộ đệm gom lô (<code>RecordAccumulator</code>) cho tới khi nhận được ACK hoặc thất bại vĩnh viễn với <code>TimeoutException</code>.</li>
  <li><strong>Thứ gì nằm TRONG đồng hồ <code>delivery.timeout.ms</code> — và thứ gì nằm NGOÀI?</strong> Rất nhiều sự cố treo API xảy ra vì lập trình viên gộp nhầm hai chiếc đồng hồ này:</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đồng hồ 0 (NGOÀI)</span><span class="lz-t"><code>max.block.ms</code></span><span class="lz-d">Thời gian bản thân hàm <code>send()</code> bị chặn chờ lấy metadata ban đầu của topic hoặc chờ bộ đệm <code>buffer.memory</code> trống chỗ. <strong>KHÔNG tính</strong> vào <code>delivery.timeout.ms</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Bên trong #1</span><span class="lz-t"><code>linger.ms</code> (chờ gom lô)</span><span class="lz-d">Bản ghi nằm trong <code>RecordAccumulator</code> đợi đủ lô hoặc hết <code>linger.ms</code> (mặc định <code>5</code> ms từ Kafka 4.0 theo KIP-1030). Đồng hồ <code>delivery.timeout.ms</code> bắt đầu chạy ngay từ đây.</span></div>
  <div class="lz-step"><span class="lz-k">Bên trong #2</span><span class="lz-t"><code>request.timeout.ms</code></span><span class="lz-d">Thời gian tối đa Producer chờ broker trả lời cho <strong>một lượt gửi</strong> trước khi coi lượt đó hết giờ và thử lại (xem bảng Producer Configs ở <code>kafka.apache.org/documentation</code> để tra mặc định cụ thể theo bản Kafka 4.x bạn dùng).</span></div>
  <div class="lz-step"><span class="lz-k">Bên trong #3</span><span class="lz-t"><code>retry.backoff.ms</code></span><span class="lz-d">Khoảng nghỉ giữa hai lần thử (lùi dần theo cấp số nhân kèm jitter tới mức trần trong client Kafka hiện đại) trước khi gửi lại lô. Lặp lại cho tới khi ACK thành công, gặp lỗi không thử lại được, hoặc cạn <code>delivery.timeout.ms</code>.</span></div>
</div>

<p>Vì một lô tối thiểu phải đủ thời gian chờ gom lô <code>linger.ms</code> cộng với ít nhất một lượt gửi mạng <code>request.timeout.ms</code>, client Java của Kafka kiểm tra chặt một bất đẳng thức ngay lúc khởi tạo:</p>
<p><strong>Bất đẳng thức bắt buộc:</strong> <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code>. <strong>Khi bạn đặt tường minh <code>delivery.timeout.ms</code></strong> nhỏ hơn tổng này, <code>new KafkaProducer(...)</code> ném <code>ConfigException</code> ngay lập tức trước khi gửi bất kỳ byte nào. (Còn nếu bạn để mặc định <code>delivery.timeout.ms</code> mà đặt <code>linger.ms + request.timeout.ms</code> vượt quá 120 giây, client Java sẽ tự nâng <code>delivery.timeout.ms</code> lên bằng tổng đó và ghi cảnh báo.)</p>
<p>Và nhớ lại <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Bài 2.1</a>: <code>retries</code> <strong>CHỈ chạy với lỗi thử lại được (retriable error)</strong> như <code>NotLeaderOrFollowerException</code>, <code>NetworkException</code>, <code>TimeoutException</code> (ánh xạ từ mã lỗi broker <code>REQUEST_TIMED_OUT</code>), <code>NotEnoughReplicasException</code>. Gặp <strong>lỗi không thử lại được (non-retriable error)</strong> như <code>RecordTooLargeException</code>, <code>TopicAuthorizationException</code>, <code>InvalidTopicException</code>, Producer dừng ngay ở lần thử đầu tiên (<strong>0 lần retry</strong>) dù <code>retries</code> hay <code>delivery.timeout.ms</code> lớn đến đâu.</p>

<p><strong>Chạy Demo 2 để xem đồng hồ <code>delivery.timeout.ms</code> đếm từng mốc qua 5 kịch bản</strong> (dùng đồng hồ mô phỏng tất định <code>simMs</code> đại diện cho mili-giây thực để quan sát chính xác mà không cần ngủ thật; chạy trên máy soạn macOS arm64, Node v26.8.1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-3-acks-retry/02-mo-phong-delivery-timeout.mjs</span>
<span class="tok-comment">// Mô phỏng ngân sách thời gian Producer: linger.ms, request.timeout.ms, retry.backoff.ms và delivery.timeout.ms.</span>
<span class="tok-comment">// Dùng đồng hồ mô phỏng (simMs) để tái hiện chính xác từng mili-giây mà không cần chờ thật.</span>
<span class="tok-comment">// Chạy: node chay/kafka-2-3-acks-retry/02-mo-phong-delivery-timeout.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 2: Đồng hồ delivery.timeout.ms, retries và bất đẳng thức cấu hình ===&#92;n');

function validateProducerTiming(cfg) {
  <span class="tok-comment">// Khi đặt tường minh delivery.timeout.ms nhỏ hơn linger.ms + request.timeout.ms, client Java ném ConfigException</span>
  if (cfg.deliveryTimeoutMs &lt; cfg.lingerMs + cfg.requestTimeoutMs) {
    return {
      ok: false,
      error: &#96;ConfigException: delivery.timeout.ms (&#36;{cfg.deliveryTimeoutMs}) phải &gt;= linger.ms (&#36;{cfg.lingerMs}) + request.timeout.ms (&#36;{cfg.requestTimeoutMs})&#96;,
    };
  }
  return { ok: true };
}

function simulateDelivery(name, cfg, scenario) {
  console.log(&#96;--- &#36;{name} ---&#96;);
  console.log(
    &#96;  Cấu hình: retries=&#36;{cfg.retries}, delivery.timeout.ms=&#36;{cfg.deliveryTimeoutMs}, &#96; +
    &#96;request.timeout.ms=&#36;{cfg.requestTimeoutMs}, linger.ms=&#36;{cfg.lingerMs}, retry.backoff.ms=&#36;{cfg.retryBackoffMs}&#96;
  );

  const check = validateProducerTiming(cfg);
  if (!check.ok) {
    console.log(&#96;  [KHỞI TẠO LỖI] &#36;{check.error}&#92;n&#96;);
    return { name, status: 'CONFIG_ERROR', attempts: 0, elapsedMs: 0 };
  }

  let simMs = 0;
  <span class="tok-comment">// Giai đoạn 1: Đợi gom lô (linger.ms) — ĐÃ bắt đầu tính vào delivery.timeout.ms</span>
  simMs += cfg.lingerMs;

  let attempts = 0;
  while (true) {
    attempts++;
    const remainingBudget = cfg.deliveryTimeoutMs - simMs;
    if (remainingBudget &lt;= 0) {
      console.log(&#96;  t=&#36;{simMs}ms -&gt; [HẾT NGÂN SÁCH] TimeoutException: Expiring record (vượt delivery.timeout.ms=&#36;{cfg.deliveryTimeoutMs}ms)&#92;n&#96;);
      return { name, status: 'DELIVERY_TIMEOUT', attempts: attempts - 1, elapsedMs: simMs };
    }

    <span class="tok-comment">// Lỗi không thử lại được (vd RecordTooLargeException / TopicAuthorizationException)</span>
    if (scenario.nonRetriableError) {
      simMs += 15; <span class="tok-comment">// RTT broker từ chối ngay</span>
      console.log(
        &#96;  t=&#36;{simMs}ms | lần #&#36;{attempts}: broker trả &#36;{scenario.nonRetriableError} (retriable=false) -&gt; DỪNG NGAY (0 retry)&#92;n&#96;
      );
      return { name, status: 'NON_RETRIABLE', attempts, elapsedMs: simMs };
    }

    <span class="tok-comment">// Kiểm tra broker đã hồi phục xong bầu Leader chưa</span>
    if (simMs &gt;= scenario.brokerRecoverAtMs) {
      simMs += 20; <span class="tok-comment">// RTT ghi thành công</span>
      if (simMs &gt; cfg.deliveryTimeoutMs) {
        console.log(&#96;  t=&#36;{simMs}ms -&gt; [HẾT NGÂN SÁCH] TimeoutException ngay sát vạch đích&#92;n&#96;);
        return { name, status: 'DELIVERY_TIMEOUT', attempts, elapsedMs: simMs };
      }
      console.log(&#96;  t=&#36;{simMs}ms | lần #&#36;{attempts}: ACK thành công từ Leader mới! (tổng &#36;{attempts} lần gửi, &#36;{attempts - 1} lần retry)&#92;n&#96;);
      return { name, status: 'OK', attempts, elapsedMs: simMs };
    }

    <span class="tok-comment">// Broker đang bầu Leader: nếu timeout request ngắn hơn thời gian còn lại thì request timeout</span>
    const waitThisAttempt = Math.min(cfg.requestTimeoutMs, remainingBudget);
    simMs += waitThisAttempt;
    console.log(&#96;  t=&#36;{simMs}ms | lần #&#36;{attempts}: lỗi tạm thời (&#36;{scenario.transientError}) sau &#36;{waitThisAttempt}ms&#96;);

    <span class="tok-comment">// Kiểm tra còn ngân sách delivery.timeout.ms không</span>
    if (simMs &gt;= cfg.deliveryTimeoutMs) {
      console.log(&#96;  t=&#36;{simMs}ms -&gt; [HẾT NGÂN SÁCH] TimeoutException: vượt delivery.timeout.ms=&#36;{cfg.deliveryTimeoutMs}ms&#92;n&#96;);
      return { name, status: 'DELIVERY_TIMEOUT', attempts, elapsedMs: simMs };
    }

    <span class="tok-comment">// Kiểm tra đã cạn giới hạn retries chưa (attempt đầu không tính là retry)</span>
    const retriesUsed = attempts - 1;
    if (retriesUsed &gt;= cfg.retries) {
      console.log(&#96;  t=&#36;{simMs}ms -&gt; [CẠN RETRIES] Dừng sớm sau &#36;{retriesUsed} lần retry dù còn &#36;{cfg.deliveryTimeoutMs - simMs}ms ngân sách!&#92;n&#96;);
      return { name, status: 'RETRIES_EXHAUSTED', attempts, elapsedMs: simMs };
    }

    <span class="tok-comment">// Chờ lùi dần (exponential backoff có trần minh hoạ) trước lần thử tiếp</span>
    const backoff = Math.min(cfg.retryBackoffMaxMs, cfg.retryBackoffMs * (2 ** retriesUsed));
    if (simMs + backoff &gt;= cfg.deliveryTimeoutMs) {
      simMs = cfg.deliveryTimeoutMs;
      console.log(&#96;  t=&#36;{simMs}ms -&gt; [HẾT NGÂN SÁCH TRONG LÚC CHỜ BACKOFF] TimeoutException&#92;n&#96;);
      return { name, status: 'DELIVERY_TIMEOUT', attempts, elapsedMs: simMs };
    }
    console.log(&#96;  t=&#36;{simMs}ms | nghỉ backoff &#36;{backoff}ms trước lần thử #&#36;{attempts + 1}&#96;);
    simMs += backoff;
  }
}

const outageScenario = {
  brokerRecoverAtMs: 1600,
  transientError: 'NotLeaderOrFollowerException / TimeoutException',
  nonRetriableError: null,
};

const summary = [];

summary.push(simulateDelivery(
  'Kịch bản 1 (Bẫy đặt retries thấp = 2)',
  { retries: 2, deliveryTimeoutMs: 5000, requestTimeoutMs: 300, lingerMs: 5, retryBackoffMs: 100, retryBackoffMaxMs: 1000 },
  outageScenario
));

summary.push(simulateDelivery(
  'Kịch bản 2 (Chuẩn Kafka 4.x: retries=2147483647, điều khiển bằng delivery.timeout.ms)',
  { retries: 2147483647, deliveryTimeoutMs: 3000, requestTimeoutMs: 350, lingerMs: 5, retryBackoffMs: 150, retryBackoffMaxMs: 1000 },
  outageScenario
));

summary.push(simulateDelivery(
  'Kịch bản 3 (Bẫy delivery.timeout.ms quá ngắn = 900ms khi cụm bầu Leader mất 1600ms)',
  { retries: 2147483647, deliveryTimeoutMs: 900, requestTimeoutMs: 350, lingerMs: 5, retryBackoffMs: 150, retryBackoffMaxMs: 1000 },
  outageScenario
));

summary.push(simulateDelivery(
  'Kịch bản 4 (Lỗi Non-Retriable: RecordTooLargeException)',
  { retries: 2147483647, deliveryTimeoutMs: 120000, requestTimeoutMs: 350, lingerMs: 5, retryBackoffMs: 150, retryBackoffMaxMs: 1000 },
  { brokerRecoverAtMs: 0, transientError: null, nonRetriableError: 'RecordTooLargeException' }
));

summary.push(simulateDelivery(
  'Kịch bản 5 (Vi phạm bất đẳng thức delivery.timeout.ms &lt; linger.ms + request.timeout.ms)',
  { retries: 2147483647, deliveryTimeoutMs: 1200, requestTimeoutMs: 1000, lingerMs: 500, retryBackoffMs: 100, retryBackoffMaxMs: 1000 },
  outageScenario
));

console.log('=== Bảng tổng kết Demo 2 ===');
for (const s of summary) {
  console.log(&#96;  &#36;{s.status.padEnd(18)} | số lần gửi=&#36;{String(s.attempts).padStart(2)} | thời gian=&#36;{String(s.elapsedMs).padStart(4)}ms | &#36;{s.name}&#96;);
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Đồng hồ delivery.timeout.ms, retries và bất đẳng thức cấu hình ===

--- Kịch bản 1 (Bẫy đặt retries thấp = 2) ---
  Cấu hình: retries=2, delivery.timeout.ms=5000, request.timeout.ms=300, linger.ms=5, retry.backoff.ms=100
  t=305ms | lần #1: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 300ms
  t=305ms | nghỉ backoff 100ms trước lần thử #2
  t=705ms | lần #2: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 300ms
  t=705ms | nghỉ backoff 200ms trước lần thử #3
  t=1205ms | lần #3: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 300ms
  t=1205ms -&gt; [CẠN RETRIES] Dừng sớm sau 2 lần retry dù còn 3795ms ngân sách!

--- Kịch bản 2 (Chuẩn Kafka 4.x: retries=2147483647, điều khiển bằng delivery.timeout.ms) ---
  Cấu hình: retries=2147483647, delivery.timeout.ms=3000, request.timeout.ms=350, linger.ms=5, retry.backoff.ms=150
  t=355ms | lần #1: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 350ms
  t=355ms | nghỉ backoff 150ms trước lần thử #2
  t=855ms | lần #2: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 350ms
  t=855ms | nghỉ backoff 300ms trước lần thử #3
  t=1505ms | lần #3: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 350ms
  t=1505ms | nghỉ backoff 600ms trước lần thử #4
  t=2125ms | lần #4: ACK thành công từ Leader mới! (tổng 4 lần gửi, 3 lần retry)

--- Kịch bản 3 (Bẫy delivery.timeout.ms quá ngắn = 900ms khi cụm bầu Leader mất 1600ms) ---
  Cấu hình: retries=2147483647, delivery.timeout.ms=900, request.timeout.ms=350, linger.ms=5, retry.backoff.ms=150
  t=355ms | lần #1: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 350ms
  t=355ms | nghỉ backoff 150ms trước lần thử #2
  t=855ms | lần #2: lỗi tạm thời (NotLeaderOrFollowerException / TimeoutException) sau 350ms
  t=900ms -&gt; [HẾT NGÂN SÁCH TRONG LÚC CHỜ BACKOFF] TimeoutException

--- Kịch bản 4 (Lỗi Non-Retriable: RecordTooLargeException) ---
  Cấu hình: retries=2147483647, delivery.timeout.ms=120000, request.timeout.ms=350, linger.ms=5, retry.backoff.ms=150
  t=20ms | lần #1: broker trả RecordTooLargeException (retriable=false) -&gt; DỪNG NGAY (0 retry)

--- Kịch bản 5 (Vi phạm bất đẳng thức delivery.timeout.ms &lt; linger.ms + request.timeout.ms) ---
  Cấu hình: retries=2147483647, delivery.timeout.ms=1200, request.timeout.ms=1000, linger.ms=500, retry.backoff.ms=100
  [KHỞI TẠO LỖI] ConfigException: delivery.timeout.ms (1200) phải &gt;= linger.ms (500) + request.timeout.ms (1000)

=== Bảng tổng kết Demo 2 ===
  RETRIES_EXHAUSTED  | số lần gửi= 3 | thời gian=1205ms | Kịch bản 1 (Bẫy đặt retries thấp = 2)
  OK                 | số lần gửi= 4 | thời gian=2125ms | Kịch bản 2 (Chuẩn Kafka 4.x: retries=2147483647, điều khiển bằng delivery.timeout.ms)
  DELIVERY_TIMEOUT   | số lần gửi= 2 | thời gian= 900ms | Kịch bản 3 (Bẫy delivery.timeout.ms quá ngắn = 900ms khi cụm bầu Leader mất 1600ms)
  NON_RETRIABLE      | số lần gửi= 1 | thời gian=  20ms | Kịch bản 4 (Lỗi Non-Retriable: RecordTooLargeException)
  CONFIG_ERROR       | số lần gửi= 0 | thời gian=   0ms | Kịch bản 5 (Vi phạm bất đẳng thức delivery.timeout.ms &lt; linger.ms + request.timeout.ms)</div>

<div class="note-ct"><p><strong>Liên hệ thật với <code>cuongthai.com</code> và dự án LabFlow:</strong> Trên <code>cuongthai.com</code>, Cloudflare đứng trước nginx và backend, và <strong>Cloudflare tự cắt mọi HTTP request kéo dài quá ~100–125 giây (lỗi 524)</strong>. Hãy để ý con số này sát nút đến mức nguy hiểm với mặc định <code>delivery.timeout.ms=120000</code> (120 giây) của client Java! Nếu một dịch vụ Spring/Java của LabFlow gọi đồng bộ <code>producer.send(...).get()</code> đúng lúc Kafka gặp sự cố và chờ trọn 120 giây (chưa kể <code>max.block.ms</code> bên ngoài!), Cloudflare sẽ cắt đứt kết nối HTTP bằng lỗi 524 <em>trước khi</em> Producer kịp bỏ cuộc — còn người dùng thì bấm F5 gửi lại lượt đặt phòng thêm lần nữa. (Còn với dịch vụ Express/Node.js dùng <code>KafkaJS</code>, thư viện không có <code>delivery.timeout.ms</code> hay <code>max.block.ms</code>; giới hạn thời gian chờ đến từ chính sách <code>retry</code>, <code>requestTimeout</code> và <code>timeout</code> của từng lần gửi — vẫn phải giữ thấp hơn hẳn ngưỡng gateway.) Với endpoint phục vụ trực tiếp người dùng, hãy siết thời gian chờ Producer thấp hơn hẳn ngưỡng gateway (ở Java nhớ hạ cả <code>request.timeout.ms</code> cùng <code>delivery.timeout.ms</code> để giữ bất đẳng thức) HOẶC lưu xuống PostgreSQL trước bằng mẫu Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) để HTTP trả về trong vài mili-giây.</p></div>

<h3>3. Mặt tối của việc thử lại: bản ghi trùng và đảo thứ tự khi tắt idempotence</h3>
<p>Thử lại cứu bạn khỏi mạng chập chờn và bầu Leader — <strong>nhưng thử lại mù quáng KHÔNG hề miễn phí</strong>. Khi <code>enable.idempotence=false</code> (mặc định cũ trước Kafka 3.0, hoặc client Node.js không bật producer idempotent), retry đẻ ra đúng hai lỗi kinh điển:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tác dụng phụ 1</span><span class="lz-t">Bản ghi trùng khi mất gói ACK</span><span class="lz-d">Leader đã ghi <code>FEE-03</code> và nhân bản đủ ISR, nhưng gói phản hồi ACK bị rớt trên mạng. Producer tưởng thất bại nên thử lại → broker mù quáng nối thêm <strong>bản sao thứ hai</strong> của <code>FEE-03</code> ở offset mới!</span></div>
  <div class="lz-step"><span class="lz-k">Tác dụng phụ 2</span><span class="lz-t">Đảo thứ tự khi In-Flight &gt; 1</span><span class="lz-d">Producer gửi gối đầu (pipelining) Lô 1 (<code>BOOKING_CREATED</code>) và Lô 2 (<code>BOOKING_CANCELLED</code>) trên cùng kết nối (<code>max.in.flight.requests.per.connection=5</code>). Lô 1 gặp lỗi tạm thời phải nghỉ backoff; Lô 2 tới trước ghi ở <code>offset 0</code>; Lô 1 thử lại ghi ở <code>offset 1</code> → <strong>HUỶ đứng trước TẠO!</strong></span></div>
  <div class="lz-step"><span class="lz-k">Cách chữa cũ</span><span class="lz-t">Hạ <code>max.in.flight = 1</code></span><span class="lz-d">Ép chỉ 1 lô được bay trên đường truyền một lúc. Hết đảo thứ tự, nhưng giảm mạnh thông lượng (mất pipelining) và <strong>VẪN bị trùng bản ghi</strong> khi rớt gói ACK!</span></div>
  <div class="lz-step"><span class="lz-k">Cách chuẩn 3.0+/4.x</span><span class="lz-t"><code>enable.idempotence=true</code></span><span class="lz-d">Gắn thêm <code>ProducerId</code> + số thứ tự tăng dần <code>SequenceNumber</code> theo từng partition. Broker vừa lọc trùng khi rớt ACK vừa từ chối lô đến lệch thứ tự — đạt 0 trùng, 0 đảo với <code>max.in.flight &lt;= 5</code> (mổ xẻ sâu ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>).</span></div>
</div>

<p><strong>Chạy Demo 3 để đếm tận mắt số lệnh thu phí phạt bị nhân đôi và đơn đặt phòng bị đảo ngược trạng thái</strong> (mô phỏng thuần Node.js; đo trên máy soạn macOS arm64, Node v26.8.1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-3-acks-retry/03-mo-phong-retry-trung-va-dao-thu-tu.mjs</span>
<span class="tok-comment">// Mô phỏng 2 tác dụng phụ của retry khi TẮT idempotence:</span>
<span class="tok-comment">//   Phần A: Mất gói ACK trên mạng -&gt; retry tạo bản ghi TRÙNG (duplicate).</span>
<span class="tok-comment">//   Phần B: max.in.flight.requests.per.connection &gt; 1 không có idempotence -&gt; ĐẢO THỨ TỰ bản ghi.</span>
<span class="tok-comment">// Chạy: node chay/kafka-2-3-acks-retry/03-mo-phong-retry-trung-va-dao-thu-tu.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 3: Tác dụng phụ của retry — Bản ghi trùng và đảo thứ tự ===&#92;n');

<span class="tok-comment">// --- PHẦN A: Mất gói phản hồi ACK trên mạng ---</span>
console.log('--- Phần A: Gửi 10 lệnh thu phí phạt LabFlow (FEE-01..FEE-10); gói ACK bị rớt ở FEE-03, FEE-07, FEE-09 ---');
const LOST_ACK_KEYS = new Set(['FEE-03', 'FEE-07', 'FEE-09']);

function runLostAckSimulation(enableIdempotence) {
  const partitionLog = [];
  const lastSeqByPid = new Map(); <span class="tok-comment">// broker chỉ theo dõi bảng này khi Producer bật idempotence</span>
  const producerId = 42;
  let nextSeq = 0;
  let retries = 0;
  let brokerDedupHits = 0;

  for (let i = 1; i &lt;= 10; i++) {
    const eventId = &#96;FEE-&#36;{String(i).padStart(2, '0')}&#96;;
    const seq = nextSeq++;
    let ackDroppedOnce = LOST_ACK_KEYS.has(eventId);

    while (true) {
      <span class="tok-comment">// Broker nhận yêu cầu ghi</span>
      if (enableIdempotence) {
        const lastSeq = lastSeqByPid.get(producerId) ?? -1;
        if (seq &lt;= lastSeq) {
          brokerDedupHits++;
        } else {
          lastSeqByPid.set(producerId, seq);
          partitionLog.push({ offset: partitionLog.length, eventId, seq });
        }
      } else {
        <span class="tok-comment">// Không có idempotence: broker mù hoàn toàn, cứ nhận là nối vào cuối log</span>
        partitionLog.push({ offset: partitionLog.length, eventId, seq });
      }

      <span class="tok-comment">// Mô phỏng rớt gói ACK trên đường quay về Producer ở lần gửi đầu</span>
      if (ackDroppedOnce) {
        ackDroppedOnce = false;
        retries++;
        continue; <span class="tok-comment">// Producer không nhận được ACK -&gt; tự động thử lại!</span>
      }
      break;
    }
  }

  const uniqueCount = new Set(partitionLog.map((r) =&gt; r.eventId)).size;
  const duplicateCount = partitionLog.length - uniqueCount;
  const dupList = partitionLog
    .filter((r, idx, arr) =&gt; arr.findIndex((x) =&gt; x.eventId === r.eventId) !== idx)
    .map((r) =&gt; &#96;&#36;{r.eventId}@offset=&#36;{r.offset}&#96;);

  console.log(
    &#96;  enable.idempotence=&#36;{String(enableIdempotence).padEnd(5)} | gửi gốc=10 | retry=&#36;{retries} | &#96; +
    &#96;tổng dòng trong log=&#36;{partitionLog.length} | bản ghi TRÙNG=&#36;{duplicateCount} | broker chặn trùng=&#36;{brokerDedupHits}&#96;
  );
  if (dupList.length) console.log(&#96;    -&gt; Các bản ghi bị nhân đôi: &#36;{dupList.join(', ')}&#96;);
}

runLostAckSimulation(false);
runLostAckSimulation(true);

<span class="tok-comment">// --- PHẦN B: Đảo thứ tự khi max.in.flight.requests.per.connection &gt; 1 ---</span>
console.log('&#92;n--- Phần B: 2 lô liên tiếp của cùng đơn đặt phòng BOOK-500 (Lô 1: CREATED, Lô 2: CANCELLED) ---');
console.log('    Giả lập: Lô 1 gặp lỗi tạm thời ở lần gửi đầu, Lô 2 bay tiếp ngay sau đó.&#92;n');

function runOrderingSimulation({ label, enableIdempotence, maxInFlight }) {
  const partitionLog = [];
  let expectedSeq = 0; <span class="tok-comment">// broker kiểm số thứ tự liên tiếp khi bật idempotence</span>
  let brokerOutOfOrderRejects = 0;
  let retries = 0;

  const batch1 = { seq: 0, event: 'BOOKING_CREATED', failFirst: true };
  const batch2 = { seq: 1, event: 'BOOKING_CANCELLED', failFirst: false };

  function tryAppend(batch) {
    if (batch.failFirst) {
      batch.failFirst = false;
      retries++;
      return { ok: false, err: 'NotLeaderOrFollowerException' };
    }
    if (enableIdempotence) {
      if (batch.seq !== expectedSeq) {
        brokerOutOfOrderRejects++;
        retries++;
        return { ok: false, err: 'OutOfOrderSequenceException (broker giữ đúng thứ tự)' };
      }
      expectedSeq++;
    }
    partitionLog.push({ offset: partitionLog.length, seq: batch.seq, event: batch.event });
    return { ok: true };
  }

  let roundTrips = 0;
  if (maxInFlight === 1) {
    <span class="tok-comment">// Chỉ cho 1 lô bay một lúc -&gt; Lô 2 phải đứng chờ cho tới khi Lô 1 xong hẳn</span>
    for (const b of [batch1, batch2]) {
      while (true) {
        roundTrips++;
        if (tryAppend(b).ok) break;
      }
    }
  } else {
    <span class="tok-comment">// maxInFlight = 5: Lô 1 và Lô 2 cùng bay trong một cửa sổ pipeline</span>
    const queue = [batch1, batch2];
    while (queue.length &gt; 0) {
      roundTrips++;
      const inFlightWave = queue.splice(0, maxInFlight);
      const retryNext = [];
      for (const b of inFlightWave) {
        const res = tryAppend(b);
        if (!res.ok) retryNext.push(b);
      }
      retryNext.sort((a, b) =&gt; a.seq - b.seq);
      queue.unshift(...retryNext);
    }
  }

  const orderStr = partitionLog.map((r) =&gt; &#96;offset &#36;{r.offset}: &#36;{r.event}&#96;).join('  -&gt;  ');
  const inverted = partitionLog[0].event !== 'BOOKING_CREATED';
  console.log(&#96;  [&#36;{label}]&#96;);
  console.log(&#96;    Log cuối trên P0 : &#36;{orderStr}&#96;);
  console.log(
    &#96;    Đảo thứ tự? &#36;{inverted ? 'CÓ (HỎNG NGHIỆP VỤ: huỷ trước khi tạo!)' : 'KHÔNG (đúng thứ tự)'} | &#96; +
    &#96;số đợt gửi=&#36;{roundTrips} | retry=&#36;{retries} | broker chặn lệch seq=&#36;{brokerOutOfOrderRejects}&#96;
  );
}

runOrderingSimulation({ label: '1) idempotence=false, max.in.flight=5 (Bẫy cấu hình cũ)', enableIdempotence: false, maxInFlight: 5 });
runOrderingSimulation({ label: '2) idempotence=false, max.in.flight=1 (Cách chữa cũ — mất pipeline)', enableIdempotence: false, maxInFlight: 1 });
runOrderingSimulation({ label: '3) idempotence=true,  max.in.flight=5 (Mặc định chuẩn Kafka 3.0+/4.x)', enableIdempotence: true, maxInFlight: 5 });</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: Tác dụng phụ của retry — Bản ghi trùng và đảo thứ tự ===

--- Phần A: Gửi 10 lệnh thu phí phạt LabFlow (FEE-01..FEE-10); gói ACK bị rớt ở FEE-03, FEE-07, FEE-09 ---
  enable.idempotence=false | gửi gốc=10 | retry=3 | tổng dòng trong log=13 | bản ghi TRÙNG=3 | broker chặn trùng=0
    -&gt; Các bản ghi bị nhân đôi: FEE-03@offset=3, FEE-07@offset=8, FEE-09@offset=11
  enable.idempotence=true  | gửi gốc=10 | retry=3 | tổng dòng trong log=10 | bản ghi TRÙNG=0 | broker chặn trùng=3

--- Phần B: 2 lô liên tiếp của cùng đơn đặt phòng BOOK-500 (Lô 1: CREATED, Lô 2: CANCELLED) ---
    Giả lập: Lô 1 gặp lỗi tạm thời ở lần gửi đầu, Lô 2 bay tiếp ngay sau đó.

  [1) idempotence=false, max.in.flight=5 (Bẫy cấu hình cũ)]
    Log cuối trên P0 : offset 0: BOOKING_CANCELLED  -&gt;  offset 1: BOOKING_CREATED
    Đảo thứ tự? CÓ (HỎNG NGHIỆP VỤ: huỷ trước khi tạo!) | số đợt gửi=2 | retry=1 | broker chặn lệch seq=0
  [2) idempotence=false, max.in.flight=1 (Cách chữa cũ — mất pipeline)]
    Log cuối trên P0 : offset 0: BOOKING_CREATED  -&gt;  offset 1: BOOKING_CANCELLED
    Đảo thứ tự? KHÔNG (đúng thứ tự) | số đợt gửi=3 | retry=1 | broker chặn lệch seq=0
  [3) idempotence=true,  max.in.flight=5 (Mặc định chuẩn Kafka 3.0+/4.x)]
    Log cuối trên P0 : offset 0: BOOKING_CREATED  -&gt;  offset 1: BOOKING_CANCELLED
    Đảo thứ tự? KHÔNG (đúng thứ tự) | số đợt gửi=2 | retry=2 | broker chặn lệch seq=1</div>

<p><strong>Đọc kỹ Trường hợp 3 ở Phần B (<code>retry=2 | broker chặn lệch seq=1</code>):</strong> Vì Lô 1 (<code>seq=0</code>) gặp lỗi tạm thời ở đợt đầu, khi Lô 2 (<code>seq=1</code>) bay cùng đợt tới broker, Lô 2 bị broker từ chối nội bộ (<code>OutOfOrderSequenceException</code>) do Lô 1 chưa được ghi vào log. Producer idempotent tự gửi lại cả hai lô theo đúng thứ tự ở đợt sau (chính là lần <code>retry</code> thứ hai), còn <strong>callback của ứng dụng không hề thấy lỗi</strong> — cả hai bản ghi vẫn ghi thành công đúng thứ tự mà không mất pipelining.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tự viết thêm vòng lặp <code>for</code> thử lại <code>producer.send()</code> chồng lên retry sẵn có của Kafka.</strong> Kể cả khi bạn bật <code>enable.idempotence=true</code>, Kafka chỉ chống trùng cho các lần thử lại bên trong <em>cùng một lời gọi <code>send()</code></em> thuộc cùng một phiên Producer. Nếu dịch vụ Spring hay route Express của bạn bắt lỗi gửi (như <code>TimeoutException</code> ở Java) rồi tự gọi <code>producer.send()</code> lần nữa trong vòng lặp (hoặc tiến trình khởi động lại rồi gửi lại), Producer sẽ cấp <strong>số thứ tự mới</strong> (hoặc <code>ProducerId</code> mới sau khi khởi động lại), nên broker coi đó là một bản ghi mới hoàn toàn! Đừng bao giờ chồng tầng thử lại; để chống trùng đầu-cuối kể cả khi app khởi động lại, bạn vẫn luôn cần <strong>Consumer idempotent</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</p></div>

<h3>4. Chồng 4 tầng độ bền và mã Producer thật ở Java / Node.js</h3>
<p>Trước khi viết cấu hình production, hãy nhìn tổng thể 4 tầng quyết định một sự kiện có thật sự sống sót qua sự cố hay không:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Ứng dụng</span><span class="lz-v">Không bao giờ nuốt lỗi trong Callback / Promise. Xử lý tường minh <code>TimeoutException</code> và lỗi non-retriable (lưu bảng Outbox, hàng đợi dự phòng, hoặc báo lỗi sạch về HTTP).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Producer Client</span><span class="lz-v"><code>acks=all</code> + <code>enable.idempotence=true</code> + <code>retries=2147483647</code> + <code>max.in.flight.requests.per.connection=5</code> + <code>delivery.timeout.ms</code> phù hợp (mặc định Java Kafka 4.x). Giữ đúng <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Broker &amp; Topic</span><span class="lz-v"><code>replication.factor=3</code> (nằm trên 3 máy/vùng tách biệt), <code>min.insync.replicas=2</code>, <code>unclean.leader.election.enable=false</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Đầu-cuối (End-to-End)</span><span class="lz-v">Producer idempotent chỉ bảo vệ trong một phiên Producer; nếu app chết giữa bước ghi CSDL và bước <code>send()</code> thì cần Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) và Consumer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</span></div>
</div>

<p><strong>Chạy Demo 4 (Java thuần trên JDK 21)</strong> để kiểm định 6 hồ sơ cấu hình Producer theo đúng các ràng buộc của Kafka 4.x. Hãy để ý một bẫy cực tinh vi ở Hồ sơ 2: nếu bạn <em>ép tường minh</em> <code>enable.idempotence=true</code> cùng với <code>acks=1</code> (hoặc <code>retries=0</code> hay <code>max.in.flight &gt; 5</code>), <code>KafkaProducer</code> sẽ ném <code>ConfigException</code> ngay lúc khởi động. Nhưng còn hiểm hơn nữa: nếu bạn <em>không đặt</em> <code>enable.idempotence</code> (ỷ vào mặc định của Kafka 3.0+/4.x) rồi ghi đè <code>acks=1</code>, client Java chỉ in một dòng cảnh báo rồi <strong>âm thầm TẮT idempotence</strong> — ứng dụng vẫn lên "xanh", còn bạn thì mất luôn cả chống trùng lẫn hàng rào <code>min.insync.replicas</code>!</p>

<pre><code class="language-java"><span class="tok-comment">// chay/kafka-2-3-acks-retry/04-mo-phong-java-retry-config.java</span>
<span class="tok-comment">// Mô phỏng bằng Java thuần (JDK 21): bộ kiểm định các ràng buộc cấu hình độ bền &amp; thử lại</span>
<span class="tok-comment">// tương đương ProducerConfig của Apache Kafka 4.x (không cần jar ngoài).</span>
<span class="tok-comment">// Chạy: java chay/kafka-2-3-acks-retry/04-mo-phong-java-retry-config.java</span>

import java.util.ArrayList;
import java.util.List;

public class ProducerDurabilityValidator {

  record ProducerProfile(
      String name,
      String acks,
      boolean enableIdempotence,
      int retries,
      int maxInFlight,
      int lingerMs,
      int requestTimeoutMs,
      int deliveryTimeoutMs,
      int topicMinInsyncReplicas,
      boolean criticalData
  ) {}

  static List&lt;String&gt; validate(ProducerProfile p) {
    List&lt;String&gt; issues = new ArrayList&lt;&gt;();

    <span class="tok-comment">// Luật 1 (ép buộc bởi Kafka client khi đặt tường minh delivery.timeout.ms): delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</span>
    if (p.deliveryTimeoutMs &lt; p.lingerMs + p.requestTimeoutMs) {
      issues.add("CONFIG_EXCEPTION: delivery.timeout.ms (" + p.deliveryTimeoutMs
          + ") &lt; linger.ms (" + p.lingerMs + ") + request.timeout.ms (" + p.requestTimeoutMs + ")");
    }

    <span class="tok-comment">// Luật 2 (ép buộc khi bật idempotence): acks phải là all/-1, retries &gt; 0, max.in.flight &lt;= 5</span>
    if (p.enableIdempotence) {
      if (!"all".equals(p.acks) &amp;&amp; !"-1".equals(p.acks)) {
        issues.add("CONFIG_EXCEPTION: enable.idempotence=true bắt buộc acks=all (hoặc -1), đang đặt acks=" + p.acks);
      }
      if (p.retries &lt;= 0) {
        issues.add("CONFIG_EXCEPTION: enable.idempotence=true bắt buộc retries &gt; 0, đang đặt retries=" + p.retries);
      }
      if (p.maxInFlight &gt; 5) {
        issues.add("CONFIG_EXCEPTION: enable.idempotence=true bắt buộc max.in.flight.requests.per.connection &lt;= 5, đang đặt " + p.maxInFlight);
      }
    }

    <span class="tok-comment">// Cảnh báo vận hành (client vẫn chạy, nhưng dễ mất dữ liệu / hỏng thứ tự trên production)</span>
    if (!"all".equals(p.acks) &amp;&amp; !"-1".equals(p.acks) &amp;&amp; p.topicMinInsyncReplicas &gt;= 2) {
      issues.add("WARN: Topic đặt min.insync.replicas=" + p.topicMinInsyncReplicas
          + " nhưng producer đặt acks=" + p.acks + " -&gt; min.insync.replicas bị VÔ HIỆU HOÁ hoàn toàn!");
    }
    if (p.criticalData &amp;&amp; ("0".equals(p.acks) || "1".equals(p.acks))) {
      issues.add("WARN: Dữ liệu quan trọng dùng acks=" + p.acks + " -&gt; có cửa sổ mất bản ghi đã ACK khi Leader sập.");
    }
    if (!p.enableIdempotence &amp;&amp; p.retries &gt; 0 &amp;&amp; p.maxInFlight &gt; 1) {
      issues.add("WARN: Bật retries=" + p.retries + " với max.in.flight=" + p.maxInFlight
          + " mà TẮT idempotence -&gt; nguy cơ bản ghi TRÙNG và ĐẢO THỨ TỰ khi thử lại!");
    }
    if (p.retries &gt; 0 &amp;&amp; p.retries &lt; 10 &amp;&amp; p.deliveryTimeoutMs &gt;= 30_000) {
      issues.add("WARN: Đặt retries nhỏ (" + p.retries + ") khiến producer bỏ cuộc sớm trước khi hết delivery.timeout.ms.");
    }
    return issues;
  }

  public static void main(String[] args) {
    System.out.println("[MÔ PHỎNG — không phải Kafka thật]");
    System.out.println("=== Demo 4 (Java JDK 21): Kiểm định ràng buộc cấu hình độ bền Producer ===&#92;n");

    List&lt;ProducerProfile&gt; profiles = List.of(
        new ProducerProfile(
            "1) Mặc định chuẩn Kafka 4.x cho dữ liệu tài chính/đặt phòng",
            "all", true, Integer.MAX_VALUE, 5, 5, 30_000, 120_000, 2, true),
        new ProducerProfile(
            "2) Bẫy: ép tường minh enable.idempotence=true cùng acks=1",
            "1", true, Integer.MAX_VALUE, 5, 5, 30_000, 120_000, 2, true),
        new ProducerProfile(
            "3) Bẫy: nâng max.in.flight=8 khi đang bật enable.idempotence=true",
            "all", true, Integer.MAX_VALUE, 8, 5, 30_000, 120_000, 2, true),
        new ProducerProfile(
            "4) Bẫy: hạ delivery.timeout.ms=10000 nhưng giữ request.timeout.ms=30000",
            "all", true, Integer.MAX_VALUE, 5, 5, 30_000, 10_000, 2, true),
        new ProducerProfile(
            "5) Bẫy cấu hình cũ: tắt idempotence, acks=1, retries=3, max.in.flight=5",
            "1", false, 3, 5, 5, 30_000, 120_000, 2, true),
        new ProducerProfile(
            "6) Cảm biến IoT / clickstream chấp nhận mất mẫu lẻ (criticalData=false)",
            "0", false, 0, 5, 20, 10_000, 15_000, 1, false)
    );

    int passed = 0;
    int configErrors = 0;
    int warned = 0;

    for (ProducerProfile p : profiles) {
      List&lt;String&gt; issues = validate(p);
      boolean hasError = issues.stream().anyMatch(s -&gt; s.startsWith("CONFIG_EXCEPTION"));
      String verdict = hasError ? "LỖI KHỞI TẠO" : (issues.isEmpty() ? "ĐẠT CHUẨN" : "CẢNH BÁO");
      if (hasError) configErrors++;
      else if (issues.isEmpty()) passed++;
      else warned++;

      System.out.println("[" + verdict + "] " + p.name);
      System.out.println("  acks=" + p.acks + ", idempotence=" + p.enableIdempotence
          + ", retries=" + p.retries + ", max.in.flight=" + p.maxInFlight
          + ", delivery.timeout.ms=" + p.deliveryTimeoutMs);
      if (issues.isEmpty()) {
        System.out.println("  -&gt; Hợp lệ và an toàn với yêu cầu dữ liệu.");
      } else {
        for (String msg : issues) System.out.println("  -&gt; " + msg);
      }
      System.out.println();
    }

    System.out.println("Tổng kết: ĐẠT=" + passed + " | LỖI KHỞI TẠO=" + configErrors + " | CẢNH BÁO=" + warned);
  }
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 4 (Java JDK 21): Kiểm định ràng buộc cấu hình độ bền Producer ===

[ĐẠT CHUẨN] 1) Mặc định chuẩn Kafka 4.x cho dữ liệu tài chính/đặt phòng
  acks=all, idempotence=true, retries=2147483647, max.in.flight=5, delivery.timeout.ms=120000
  -&gt; Hợp lệ và an toàn với yêu cầu dữ liệu.

[LỖI KHỞI TẠO] 2) Bẫy: ép tường minh enable.idempotence=true cùng acks=1
  acks=1, idempotence=true, retries=2147483647, max.in.flight=5, delivery.timeout.ms=120000
  -&gt; CONFIG_EXCEPTION: enable.idempotence=true bắt buộc acks=all (hoặc -1), đang đặt acks=1
  -&gt; WARN: Topic đặt min.insync.replicas=2 nhưng producer đặt acks=1 -&gt; min.insync.replicas bị VÔ HIỆU HOÁ hoàn toàn!
  -&gt; WARN: Dữ liệu quan trọng dùng acks=1 -&gt; có cửa sổ mất bản ghi đã ACK khi Leader sập.

[LỖI KHỞI TẠO] 3) Bẫy: nâng max.in.flight=8 khi đang bật enable.idempotence=true
  acks=all, idempotence=true, retries=2147483647, max.in.flight=8, delivery.timeout.ms=120000
  -&gt; CONFIG_EXCEPTION: enable.idempotence=true bắt buộc max.in.flight.requests.per.connection &lt;= 5, đang đặt 8

[LỖI KHỞI TẠO] 4) Bẫy: hạ delivery.timeout.ms=10000 nhưng giữ request.timeout.ms=30000
  acks=all, idempotence=true, retries=2147483647, max.in.flight=5, delivery.timeout.ms=10000
  -&gt; CONFIG_EXCEPTION: delivery.timeout.ms (10000) &lt; linger.ms (5) + request.timeout.ms (30000)

[CẢNH BÁO] 5) Bẫy cấu hình cũ: tắt idempotence, acks=1, retries=3, max.in.flight=5
  acks=1, idempotence=false, retries=3, max.in.flight=5, delivery.timeout.ms=120000
  -&gt; WARN: Topic đặt min.insync.replicas=2 nhưng producer đặt acks=1 -&gt; min.insync.replicas bị VÔ HIỆU HOÁ hoàn toàn!
  -&gt; WARN: Dữ liệu quan trọng dùng acks=1 -&gt; có cửa sổ mất bản ghi đã ACK khi Leader sập.
  -&gt; WARN: Bật retries=3 với max.in.flight=5 mà TẮT idempotence -&gt; nguy cơ bản ghi TRÙNG và ĐẢO THỨ TỰ khi thử lại!
  -&gt; WARN: Đặt retries nhỏ (3) khiến producer bỏ cuộc sớm trước khi hết delivery.timeout.ms.

[ĐẠT CHUẨN] 6) Cảm biến IoT / clickstream chấp nhận mất mẫu lẻ (criticalData=false)
  acks=0, idempotence=false, retries=0, max.in.flight=5, delivery.timeout.ms=15000
  -&gt; Hợp lệ và an toàn với yêu cầu dữ liệu.

Tổng kết: ĐẠT=2 | LỖI KHỞI TẠO=3 | CẢNH BÁO=1</div>

<p>Giờ hãy cấu hình đủ cả hai đầu hợp đồng độ bền trên thực tế: trước hết là phía <strong>topic trên broker</strong>, sau đó là <strong>mã Producer thật</strong> ở Java (<code>kafka-clients</code> và Spring Boot) lẫn Node.js (<code>KafkaJS</code>). <em>(Lệnh CLI và ba đoạn mã client thật dưới đây không chạy trong bài — cần cụm Kafka thật; hành vi tương đương đã chạy ở Demo 1–4 phía trên.)</em></p>

<p><strong>Phía Broker / Topic — tạo topic <code>labflow.late-fees</code> với <code>RF=3</code> và <code>min.insync.replicas=2</code></strong> (chỉ in, không có output — <strong>cần cụm ít nhất 3 broker</strong>; cụm 1 broker chạy cục bộ ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> sẽ từ chối <code>--replication-factor 3</code>):</p>
<pre><code class="language-bash"><span class="tok-comment"># Không chạy trong bài — cần cụm Kafka có ít nhất 3 broker</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create --topic labflow.late-fees --partitions 3 --replication-factor 3 --config min.insync.replicas=2</code></pre>

<p><strong>Mã Java <code>KafkaProducer</code> thật (cấu hình độ bền tường minh cho dịch vụ thu phí phạt LabFlow):</strong></p>
<pre><code class="language-java"><span class="tok-comment">// Không chạy trong bài — cần broker Kafka thật (Bài 0.2) và phụ thuộc kafka-clients</span>
import org.apache.kafka.clients.producer.*;
import org.apache.kafka.common.serialization.StringSerializer;
import java.util.Properties;

Properties props = new Properties();
props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());

<span class="tok-comment">// Hợp đồng độ bền &amp; thử lại (ghi tường minh dù khớp mặc định Kafka 4.x)</span>
props.put(ProducerConfig.ACKS_CONFIG, "all");
props.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, true);
props.put(ProducerConfig.RETRIES_CONFIG, Integer.MAX_VALUE);
props.put(ProducerConfig.MAX_IN_FLIGHT_REQUESTS_PER_CONNECTION, 5);

<span class="tok-comment">// Ví dụ ngân sách cho API đặt dưới ngưỡng 524 (~100-125s) của Cloudflare</span>
<span class="tok-comment">// Thoả bất đẳng thức delivery.timeout.ms (30000) &gt;= linger.ms (5) + request.timeout.ms (10000)</span>
props.put(ProducerConfig.LINGER_MS_CONFIG, 5);
props.put(ProducerConfig.REQUEST_TIMEOUT_MS_CONFIG, 10_000);
props.put(ProducerConfig.DELIVERY_TIMEOUT_MS_CONFIG, 30_000);

try (KafkaProducer&lt;String, String&gt; producer = new KafkaProducer&lt;&gt;(props)) {
  ProducerRecord&lt;String, String&gt; rec =
      new ProducerRecord&lt;&gt;("labflow.late-fees", "FEE-2026-001", "{&#92;"amountVnd&#92;":50000}");
  producer.send(rec, (metadata, err) -&gt; {
    if (err != null) {
      <span class="tok-comment">// Ghi log lỗi, tăng chỉ số giám sát, và chuyển hướng dự phòng / báo lỗi request</span>
      System.err.println("Produce failed permanently: " + err.getMessage());
    } else {
      System.out.printf("Durable at %s-%d@%d%n",
          metadata.topic(), metadata.partition(), metadata.offset());
    }
  });
}</code></pre>

<p><strong>Cấu hình Spring Boot <code>application.yml</code> thật (Spring for Apache Kafka — học trọn vẹn ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>):</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># Không chạy trong bài — cấu hình Spring Boot cho Spring for Apache Kafka</span>
spring:
  kafka:
    bootstrap-servers: localhost:9092
    producer:
      acks: all
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.apache.kafka.common.serialization.StringSerializer
      properties:
        enable.idempotence: true
        delivery.timeout.ms: 30000
        request.timeout.ms: 10000
        linger.ms: 5
        max.in.flight.requests.per.connection: 5</code></pre>

<p><strong>Mã Node.js <code>KafkaJS</code> thật — chú ý những khác biệt sống còn so với Java!</strong> Khác với <code>kafka-clients</code> 4.x của Java, <code>KafkaJS</code> đặt <code>acks</code> trong từng lời gọi <code>producer.send()</code> (dùng số <code>-1</code> cho toàn bộ ISR, <code>1</code> cho Leader, <code>0</code> cho không chờ), <strong>KHÔNG có tham số <code>delivery.timeout.ms</code></strong> (thời gian chờ phụ thuộc vào <code>retry</code>, <code>requestTimeout</code> và <code>timeout</code>), và đánh dấu cờ <code>idempotent: true</code> là <strong>tính năng thử nghiệm (experimental)</strong> — khi gửi dữ liệu quan trọng cần thứ tự, bạn nên đặt <code>maxInFlightRequests: 1</code> để giữ thứ tự (đối chiếu hành vi và cấu hình retry hiện hành tại <code>kafka.js.org</code>, đồng thời kiểm hoạt động bảo trì dự án trên GitHub/npm trước khi chọn). Với đội Node.js cần các tính năng của <code>librdkafka</code> như <code>delivery.timeout.ms</code> và idempotence cho production, hãy cân nhắc thêm <code>@confluentinc/kafka-javascript</code> (học kỹ hơn ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>) — lưu ý rằng vì gói này bọc <code>librdkafka</code> nên mặc định khác client Java: <code>enable.idempotence</code> mặc định là <code>false</code>, bạn phải tự bật <code>enable.idempotence</code> tường minh và luôn tra <code>CONFIGURATION.md</code> của <code>librdkafka</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Không chạy trong bài — cần broker Kafka thật (Bài 0.2) và đã cài gói kafkajs</span>
import { Kafka, Partitioners } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-billing-api',
  brokers: ['localhost:9092'],
  requestTimeout: 10_000, <span class="tok-comment">// giới hạn chờ từng request mạng (không có delivery.timeout.ms như Java)</span>
  <span class="tok-comment">// Khi bật idempotent: true bên dưới, tra kafka.js.org về cách quản lý số lần retry</span>
  <span class="tok-comment">// (nếu tắt idempotent thì đặt giới hạn retries hữu hạn tại đây, vd retries: 8)</span>
  retry: {
    initialRetryTime: 200,
  },
});

const producer = kafka.producer({
  createPartitioner: Partitioners.DefaultPartitioner,
  idempotent: true,        <span class="tok-comment">// tính năng experimental trong KafkaJS — đối chiếu kafka.js.org</span>
  maxInFlightRequests: 1,  <span class="tok-comment">// nên đặt = 1 để giữ thứ tự khi thử lại (đối chiếu kafka.js.org)</span>
});

await producer.connect();
try {
  await producer.send({
    topic: 'labflow.late-fees',
    acks: -1,         <span class="tok-comment">// -1 tương đương all ISR (kích hoạt min.insync.replicas=2 của topic)</span>
    timeout: 10_000,  <span class="tok-comment">// thời gian chờ broker xác nhận cho mỗi request (ms)</span>
    messages: [
      { key: 'FEE-2026-001', value: JSON.stringify({ amountVnd: 50000 }) },
    ],
  });
} finally {
  await producer.disconnect();
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đinh ninh client Node.js có sẵn mặc định y hệt Java Kafka 4.x.</strong> Rất nhiều lập trình viên Node.js đọc tài liệu viết cho Java rồi tưởng <code>delivery.timeout.ms=120000</code> và <code>enable.idempotence=true</code> tự bật sẵn. Thực tế <code>KafkaJS</code> dùng <code>retry</code> / <code>requestTimeout</code> / <code>timeout</code> riêng, không bật <code>idempotent</code> mặc định và không có <code>delivery.timeout.ms</code> — ngay cả <code>@confluentinc/kafka-javascript</code> cũng bọc <code>librdkafka</code> nơi <code>enable.idempotence</code> mặc định là <code>false</code>. Hãy luôn đối chiếu đúng tài liệu thư viện bạn dùng và chốt chặn chống trùng bằng Consumer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</p></div>

<h3>5. Câu hỏi "nếu… thì sao", bằng chứng thực tế và góc nhìn kẻ xấu</h3>
<ul>
  <li><strong>Nếu một topic đặt <code>RF=3</code> và <code>min.insync.replicas=3</code> trong khi Producer dùng <code>acks=all</code> thì sao?</strong> Như đã thấy ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>, chỉ cần <em>một</em> broker khởi động lại để vá bảo mật định kỳ là ISR tụt từ 3 xuống 2 (&lt; 3), và <strong>mọi lượt ghi <code>acks=all</code> lập tức chết với <code>NotEnoughReplicasException</code></strong> cho tới khi broker đó lên lại. Vì thế production gần như luôn dùng công thức <code>RF=3 + min.insync.replicas=2 + acks=all</code>: chịu được 1 broker tắt mà vẫn giữ tối thiểu 2 bản sao độc lập cho mỗi bản ghi đã ACK (đánh đổi giữa Độ bền và Tính sẵn sàng — sẽ học bài bản ở khoá <a href="/courses/distributed-systems">Distributed Systems</a>).</li>
  <li><strong>Nếu mạng rớt đúng lúc Leader vừa ghi cục bộ xong, gây ra <code>NotEnoughReplicasAfterAppendException</code> thì sao?</strong> Producer sẽ thử lại. Nếu bật <code>enable.idempotence=true</code>, broker thấy trùng cặp <code>(ProducerId, SequenceNumber)</code> và lọc trùng sạch khi ISR hồi phục. Nếu tắt <code>enable.idempotence</code>, lần thử lại đó tạo ngay bản ghi trùng — đó là lý do <code>acks=all</code> và <code>enable.idempotence=true</code> luôn đi thành cặp.</li>
  <li><strong>Nếu gọi đồng bộ <code>producer.send().get()</code> ngay trong HTTP handler đúng lúc cụm Kafka chết 3 phút thì sao?</strong> Mọi luồng xử lý HTTP sẽ đứng treo tối đa <code>max.block.ms + delivery.timeout.ms</code>! Kho luồng (thread pool) đầy nghẹt chỉ trong vài giây, kiểm tra sức khoẻ (health check) rớt, và cả API web sập dây chuyền kể cả các route đọc không dính tới Kafka. (Hãy so với cách cổng LLM của <code>cuongthai.com</code> gắn "cầu dao" nghỉ 10 phút khi gặp lỗi xác thực 401/403 thay vì thử lại mù quáng làm treo yêu cầu.)</li>
  <li><strong>Nếu một đội đặt <code>acks=0</code> cho topic nhật ký kiểm toán bảo mật (security audit log) "cho nhanh" thì sao?</strong> Bất kỳ cú giật mạng hay gói bị broker từ chối nào đều bốc hơi không một dòng báo lỗi — để lại lỗ hổng trắng trên vết kiểm toán.</li>
</ul>

<p><strong>Bằng chứng thực tế (có nguồn chính thống):</strong></p>
<ul>
  <li><strong>Sách Google SRE — <em>"Addressing Cascading Failures"</em>:</strong> Phân tích rõ cách cơ chế thử lại không giới hạn hoặc thiếu phối hợp biến một cú chậm nhẹ thành sập toàn hệ thống: khi mọi client đồng loạt thử lại vào backend đang quá tải, lượng request thử lại nhân bội tải và khiến cụm không bao giờ hồi phục nổi. Nguyên tắc này cũng áp dụng cho Kafka Producer: giới hạn thời gian bằng <code>delivery.timeout.ms</code>, lùi dần giữa các lần thử, và không chồng retry ở nhiều tầng.</li>
  <li><strong>Blog kỹ thuật Cloudflare (19/07/2022) — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>:</strong> Vận hành 14 cụm Kafka riêng (~330 node trải nhiều trung tâm dữ liệu) từ 2014 với hơn một nghìn tỉ tin nhắn giữa các dịch vụ trong tám năm, Cloudflare sử dụng một thư viện client Go nội bộ bọc Sarama. <em>(Suy luận rút ra của bài, không phải lời Cloudflare: mô hình bọc client qua thư viện nội bộ dùng chung cũng là cách thực tế để chuẩn hoá cấu hình độ bền như <code>acks</code> và chính sách thử lại thay vì để từng dịch vụ tự gõ tay.)</em></li>
  <li><strong>Sự cố thật của <code>cuongthai.com</code> (19–20/08/2026):</strong> Khi nhiều quy trình phát hành app desktop bị kích hoạt/chạy chồng mà thiếu chốt chống trùng, hệ thống đã tăng số phiên bản 11 lần trong 4,5 giờ và dựng đè hai lượt lên cùng một bản phát hành. Thử lại thiếu chốt idempotency luôn đẻ ra đúng cùng một lớp lỗi dù ở CI/CD hay ở Kafka Producer!</li>
</ul>

<div class="callout danger"><p><strong>Góc nhìn kẻ xấu (kịch bản giả định — Khuếch đại bão thử lại &amp; Xoá dấu vết kiểm toán):</strong><br>(1) <em>Khuếch đại bão thử lại (Retry Amplification DoS):</em> Giả sử một API Spring/Java công khai gọi đồng bộ <code>producer.send().get()</code> với <code>delivery.timeout.ms</code> dài, lại chồng thêm lớp retry ở tầng reverse proxy/nginx phía trước. Kẻ xấu cố tình bơm đợt request vào đúng thời điểm cụm đang nâng cấp cuốn chiếu hoặc làm chậm broker: từng kết nối HTTP treo dài, lấp đầy <code>buffer.memory</code> của Producer và kích hoạt nhiều tầng thử lại chồng lên nhau — làm kiệt luồng backend và đánh sập dịch vụ.<br>(2) <em>Lách vết kiểm toán trên topic <code>acks=0</code>:</em> Nếu một dịch vụ đặt <code>acks=0</code> cho topic audit log để lấy tốc độ, kẻ xấu chỉ cần làm nghẽn thoáng qua đường truyền hoặc broker là các sự kiện truy cập trái phép có thể rớt im lặng mà ứng dụng không hề hay biết.<br><strong>Cách phòng:</strong> Bắt buộc <code>acks=all</code> + <code>min.insync.replicas=2</code> cho topic tài chính/kiểm toán; tuyệt đối không chồng retry ở nhiều tầng; đặt trần <code>delivery.timeout.ms</code> và <code>max.block.ms</code> gọn cho API trực tuyến; áp ACL + hạn mức (broker quota) theo dịch vụ (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>); và đặt cảnh báo cho chỉ số <code>record-error-rate</code> lẫn <code>record-retry-rate</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Đóng gói hồ sơ (profile) Producer chuẩn trong SDK nội bộ:</strong> Công ty ít khi để từng microservice tự gõ tay <code>acks</code> và các con số timeout. Đội nền tảng (platform team) đóng gói sẵn 2–3 cấu hình mẫu có tên rõ — ví dụ <code>CRITICAL_DURABLE</code> (<code>acks=all</code>, <code>enable.idempotence=true</code>, <code>retries=MAX</code>, đi kèm topic <code>RF=3</code> + <code>min.insync.replicas=2</code>) cho đơn hàng/thanh toán/kiểm toán, và <code>BEST_EFFORT_TELEMETRY</code> (<code>acks=1</code> hoặc <code>acks=0</code>) cho clickstream chấp nhận mất mẫu lẻ — kiểm duyệt bằng PR review và bộ kiểm cấu hình tự động (y hệt Demo 4!).</li>
  <li><strong>Quản lý độ bền topic bằng mã (Terraform / GitOps):</strong> Mọi topic quan trọng đều khai báo tường minh <code>replication.factor=3</code>, <code>min.insync.replicas=2</code> và <code>unclean.leader.election.enable=false</code> qua GitOps — không bao giờ phó mặc cho mặc định broker (<code>default.replication.factor=1</code>, <code>min.insync.replicas=1</code>).</li>
  <li><strong>Giám sát chỉ số sức khoẻ Producer:</strong> Bảng điều khiển cảnh báo ngay khi <code>record-retry-rate</code> vọt lên (dấu hiệu sớm của broker chập chờn hoặc bầu Leader liên tục), <code>record-error-rate &gt; 0</code> (bản ghi rớt vĩnh viễn sau khi cạn <code>delivery.timeout.ms</code>), và <code>UnderReplicatedPartitions &gt; 0</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">Bài 10.2</a>).</li>
  <li><strong>Diễn tập sập broker bằng Testcontainers / môi trường staging:</strong> Trước khi lên production cho luồng thanh toán, đội kỹ thuật chủ động tắt 1 broker giữa luồng ghi trên staging để xác nhận <code>acks=all</code> mất đúng 0 bản ghi đã ACK và nâng cấp cuốn chiếu từng broker không làm nổ <code>NotEnoughReplicasException</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>).</li>
  <li><strong>Có runbook rõ khi nổ <code>NotEnoughReplicasException</code>:</strong> Kỹ sư trực sự cố (on-call) kiểm tra ngay broker nào vừa rớt khỏi ISR (đầy đĩa, dừng GC, đứt mạng) để kéo broker đó sống lại thay vì tự ý hạ <code>min.insync.replicas=1</code> khi chưa có phê duyệt sự cố.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher: "Phân biệt <code>acks=0</code>, <code>acks=1</code> và <code>acks=all</code> trong Kafka. Với sự kiện thanh toán bạn chọn mức nào?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> <code>acks=0</code> không đợi broker xác nhận (nhanh nhất, dễ mất tin im lặng, không biết offset thật, không chạy retry). <code>acks=1</code> chỉ đợi Leader ghi cục bộ (độ trễ vừa, nhưng mất bản ghi đã ACK nếu Leader sập trước khi Follower kịp chép). <code>acks=all</code> (<code>-1</code>) đợi toàn bộ bản sao trong tập ISR chép xong mới trả ACK. Với thanh toán, bắt buộc chọn <code>acks=all</code> kết hợp topic có <code>replication.factor=3</code>, <code>min.insync.replicas=2</code> và <code>unclean.leader.election.enable=false</code>.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "<code>acks=all</code> khi <code>RF=3</code> có nghĩa là luôn phải đợi đủ cả 3 bản sao không?" → Không! Nó đợi đủ mọi bản sao hiện đang nằm trong <strong>ISR</strong>. Nếu 1 Follower tụt lại và bị loại khỏi ISR (còn 2 broker), <code>acks=all</code> đợi 2 broker đó chứ không đứng chờ mãi broker thứ 3 đang chết.<br>
  <em>Lỗi trả lời hay gặp:</em> Khẳng định "chỉ cần đặt <code>acks=all</code> là không bao giờ mất dữ liệu" mà quên mất mặc định <code>min.insync.replicas=1</code> và <code>unclean.leader.election.enable</code> ở phía broker/topic.</li>

  <li><strong>Junior: "Tại sao mặc định của Kafka 4.x đặt <code>retries=2147483647</code> thay vì <code>3</code> hay <code>5</code>? Đặt lớn thế Producer có treo mãi không?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> Không treo mãi, vì Kafka kiểm soát thử lại bằng <strong>ngân sách thời gian</strong> qua <code>delivery.timeout.ms</code> (mặc định <code>120000</code> ms = 2 phút) thay vì đếm số lần. Đặt <code>retries=3</code> rất dễ đốt sạch 3 lượt trong chưa đầy 1 giây rồi bỏ cuộc sớm giữa pha bầu Leader ngắn, còn <code>retries=MAX</code> + <code>delivery.timeout.ms</code> giúp Producer kiên nhẫn thử tới khi cụm hồi phục hoặc hết hạn thời gian. Đồng thời, các lỗi không thử lại được (như <code>RecordTooLargeException</code>) dừng ngay ở lần thử đầu với 0 lần retry.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "<code>delivery.timeout.ms</code> có tính thời gian <code>send()</code> bị chặn khi đầy <code>buffer.memory</code> không?" → Không, phần chờ đó do <code>max.block.ms</code> kiểm soát riêng; đồng hồ <code>delivery.timeout.ms</code> chỉ bắt đầu chạy sau khi bản ghi đã vào bộ đệm gom lô.<br>
  <em>Lỗi trả lời hay gặp:</em> Hạ <code>delivery.timeout.ms</code> xuống 10 giây nhưng quên hạ <code>request.timeout.ms</code> — làm vỡ bất đẳng thức <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code> và văng <code>ConfigException</code> ngay lúc khởi động.</li>

  <li><strong>1–2 năm kinh nghiệm: "Một Producer đang chạy với <code>acks=1</code>, <code>retries=5</code>, <code>max.in.flight.requests.per.connection=5</code> và <code>enable.idempotence=false</code>. Ba lỗi nghiêm trọng nào có thể xảy ra trên production?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> (1) <strong>Mất dữ liệu im lặng</strong> nếu Leader sập ngay sau khi ACK trước lúc Follower chép kịp, đồng thời <code>min.insync.replicas</code> bị vô hiệu hoá hoàn toàn vì <code>acks!=all</code>; (2) <strong>Bản ghi trùng</strong> khi broker đã ghi xong nhưng gói ACK rớt trên mạng khiến Producer thử lại; (3) <strong>Đảo thứ tự ngay trong cùng partition</strong> nếu Lô 1 gặp lỗi tạm thời phải thử lại còn Lô 2 đang bay song song lại ghi thành công trước. Cách sửa chuẩn Kafka 3.0+/4.x: giữ mặc định <code>acks=all</code>, <code>enable.idempotence=true</code>, <code>retries=2147483647</code>, <code>max.in.flight.requests.per.connection &lt;= 5</code>.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Bật <code>enable.idempotence=true</code> rồi thì phía Consumer có cần làm idempotent nữa không?" → Vẫn BẮT BUỘC cần! Producer idempotent chỉ chống trùng khi thử lại mạng trong cùng một phiên Producer; nếu app khởi động lại, tầng HTTP gửi lại, hoặc Consumer xử lý xong rồi sập trước khi commit offset (<a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">Bài 3.3</a>) thì bản ghi trùng vẫn có thể tới Consumer.<br>
  <em>Lỗi trả lời hay gặp:</em> Đề xuất "hạ <code>max.in.flight.requests.per.connection=1</code> để hết bản ghi trùng" — đặt bằng 1 chỉ chữa được đảo thứ tự, KHÔNG chặn được trùng do rớt gói ACK!</li>

  <li><strong>3+ năm kinh nghiệm: "Một API thanh toán đứng sau Cloudflare (cắt request ở ~100–125 giây) ghi vào cụm Kafka có <code>RF=3, min.insync.replicas=2</code>. Hai broker đặt chung một tủ rack gặp sự cố ngắn, lập tức toàn bộ trang thanh toán bị treo và trả lỗi 524. Bạn chẩn đoán và thiết kế lại ra sao?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> Khi 2 broker chết cùng lúc, ISR tụt xuống còn 1 (&lt; <code>min.insync.replicas=2</code>), nên mọi lượt ghi <code>acks=all</code> nhận lỗi thử lại được <code>NotEnoughReplicasException</code>. Vì Producer giữ mặc định <code>delivery.timeout.ms=120000</code> và HTTP handler gọi đồng bộ <code>send().get()</code>, request bị treo cho tới khi Cloudflare cắt đứt bằng lỗi 524 — rồi người dùng bấm gửi lại! Cách sửa gốc rễ: (1) Rải 3 bản sao sang <strong>3 rack/vùng khả dụng (AZ) tách biệt</strong> để hỏng 1 rack vẫn còn ISR=2; (2) Không buộc độ trễ HTTP trực tuyến vào vòng thử lại 120 giây của Kafka — hoặc siết chặt <code>delivery.timeout.ms</code> + <code>request.timeout.ms</code> + <code>max.block.ms</code> thấp hơn hẳn SLA của API rồi trả 503 sớm kèm cầu dao, hoặc tách hẳn bằng <strong>mẫu Transactional Outbox</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) để thanh toán commit cục bộ vào PostgreSQL trong vài mili-giây còn tiến trình nền lo thử lại sang Kafka.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Sao không hạ nhanh <code>min.insync.replicas=1</code> hay <code>acks=1</code> cho khỏi lỗi 524?" → Vì với dữ liệu thanh toán, mất im lặng giao dịch đã xác nhận khi broker duy nhất sập còn tai hại gấp nhiều lần việc báo lỗi sớm hoặc đệm qua bảng Outbox.<br>
  <em>Lỗi trả lời hay gặp:</em> Vội vàng khuyên chuyển hệ thống thanh toán sang <code>acks=1</code> hoặc bật <code>unclean.leader.election.enable=true</code> chỉ để làm biến mất mã 524.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy đủ cả 4 chương trình mô phỏng trên máy bạn (<code>node chay/kafka-2-3-acks-retry/01-mo-phong-acks-0-1-all.mjs</code>, <code>02-mo-phong-delivery-timeout.mjs</code>, <code>03-mo-phong-retry-trung-va-dao-thu-tu.mjs</code> và <code>java chay/kafka-2-3-acks-retry/04-mo-phong-java-retry-config.java</code>) và đối chiếu từng con số với phần phân tích trong bài.</li>
  <li><strong>Thí nghiệm 1 (Xem <code>min.insync.replicas=3</code> làm hỏng nâng cấp cuốn chiếu):</strong> Tạo bản sao của <code>01-mo-phong-acks-0-1-all.mjs</code>, đổi <code>minIsr</code> từ <code>2</code> thành <code>3</code> và sửa Tình huống C thành chỉ tắt <em>đúng một</em> broker (<code>c.isr = ['B1', 'B2']</code>). Quan sát <code>acks=all</code> lập tức từ chối cả <code>5/5</code> bản ghi dù vẫn còn tới 2 broker khoẻ mạnh.</li>
  <li><strong>Thí nghiệm 2 (Tính <code>delivery.timeout.ms</code> cho pha mất Leader dài hơn):</strong> Tạo bản sao của <code>02-mo-phong-delivery-timeout.mjs</code>, tăng <code>brokerRecoverAtMs</code> từ <code>1600</code> lên <code>2800</code>. Tìm giá trị <code>delivery.timeout.ms</code> nhỏ nhất giúp Kịch bản 2 vẫn thành công mà vẫn thoả bất đẳng thức <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code>.</li>
  <li><strong>Thí nghiệm 3 (Thiết kế hồ sơ Producer cho LabFlow):</strong> Tạo bản sao của <code>04-mo-phong-java-retry-config.java</code> rồi bổ sung thêm 2 <code>ProducerProfile</code> cho dự án LabFlow — một cho <code>labflow.late-fees</code> (dữ liệu phí phạt quan trọng, nằm sau API có ngưỡng 15 giây) và một cho <code>labflow.iot.temperature</code> (cảm biến nhiệt độ 100 mẫu/giây, chấp nhận mất mẫu lẻ) — rồi chạy kiểm định đảm bảo cả hai đều trả <code>[ĐẠT CHUẨN]</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn chạy sạch cả 4 tệp mô phỏng, tự tay thấy <code>5/5</code> lượt ghi bị từ chối khi đặt <code>min.isr=3</code> và mất 1 broker, tìm ra đúng mốc <code>delivery.timeout.ms</code> tối thiểu cho pha failover <code>2800ms</code>, và hai hồ sơ LabFlow của bạn vượt qua bộ kiểm Java của Demo 4 với 0 lỗi khởi tạo, 0 cảnh báo (sẵn sàng cho <a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2.5</a>).</p>
</div>
<div class="callout warn"><p><strong>Đáp án tự kiểm cho Thí nghiệm 2 (tự tính xong mới đối chiếu):</strong> Mốc tối thiểu chính xác là <code>delivery.timeout.ms = 3475</code> ms. Diễn giải từng mốc: bắt đầu sau <code>linger.ms = 5</code> → lần #1 lỗi ở <code>355</code> ms (+150 backoff = <code>505</code>) → lần #2 lỗi ở <code>855</code> ms (+300 = <code>1155</code>) → lần #3 lỗi ở <code>1505</code> ms (+600 = <code>2105</code>) → lần #4 lỗi ở <code>2455</code> ms → nghỉ backoff chạm trần <code>1000</code> ms → lần #5 gửi ở <code>3455</code> ms (&gt;= mốc hồi phục <code>2800</code> ms) → +20 ms RTT nhận ACK ở <code>3475</code> ms. Đặt <code>3474</code> ms thì hết giờ (<code>TimeoutException</code>) ngay sát vạch đích.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">acks (Mức xác nhận ghi)</span><span class="v">Cấu hình Producer (<code>0</code>, <code>1</code>, hoặc <code>all</code>/<code>-1</code>) quy định cần bao nhiêu bản sao xác nhận ghi xong trước khi broker trả lời thành công.</span></div>
  <div class="kv"><span class="k">min.insync.replicas (Số bản sao đồng bộ tối thiểu)</span><span class="v">Ngưỡng phía topic/broker quy định số bản sao tối thiểu phải có trong ISR để được phép ghi — <strong>chỉ có hiệu lực</strong> khi Producer gửi với <code>acks=all</code> (<code>-1</code>).</span></div>
  <div class="kv"><span class="k">delivery.timeout.ms (Ngân sách thời gian giao nhận)</span><span class="v">Trần tổng thời gian thực (mặc định <code>120000</code> ms ở Kafka 4.x) tính từ lúc bản ghi vào bộ đệm (<code>linger.ms</code>) xuyên qua mọi lượt thử lại cho tới khi ACK hoặc ném <code>TimeoutException</code>.</span></div>
  <div class="kv"><span class="k">request.timeout.ms (Giới hạn chờ một request)</span><span class="v">Thời gian tối đa Producer đợi phản hồi cho một lượt gửi lên broker trước khi thử lại; bắt buộc thoả <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code>.</span></div>
  <div class="kv"><span class="k">retries (Số lần thử lại tối đa)</span><span class="v">Giới hạn số lần gửi lại khi gặp lỗi tạm thời (mặc định <code>2147483647</code> ở Kafka 4.x); nên giữ mặc định và giới hạn bằng <code>delivery.timeout.ms</code>.</span></div>
  <div class="kv"><span class="k">max.in.flight.requests.per.connection (Số request đang bay tối đa)</span><span class="v">Số yêu cầu ghi chưa nhận ACK tối đa được gửi gối đầu trên một kết nối tới broker (mặc định <code>5</code>); chỉ giữ đúng thứ tự khi retry nếu bật <code>enable.idempotence=true</code> (và &lt;= 5).</span></div>
  <div class="kv"><span class="k">NotEnoughReplicasException (Lỗi thiếu bản sao ISR)</span><span class="v">Lỗi thử lại được phía broker khi yêu cầu <code>acks=all</code> nhưng số lượng ISR hiện tại nhỏ hơn <code>min.insync.replicas</code> (phân biệt với <code>NotEnoughReplicasAfterAppendException</code> xảy ra sau khi Leader đã ghi cục bộ).</span></div>
  <div class="kv"><span class="k">Durability vs Availability (Độ bền vs Tính sẵn sàng)</span><span class="v">Sự đánh đổi cốt lõi của hệ phân tán: <code>RF=3 + min.isr=2 + acks=all</code> giữ an toàn dữ liệu khi mất 1 broker, và chủ động từ chối ghi nếu mất 2 broker để không bao giờ mất dữ liệu im lặng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><code>acks=0</code> không chờ broker (không biết offset thật, không chạy retry, dễ mất tin im lặng); <code>acks=1</code> chỉ chờ page cache của Leader và <strong>bỏ qua hoàn toàn <code>min.insync.replicas</code></strong>; <code>acks=all</code> (<code>-1</code>) chờ toàn bộ ISR và là mặc định của Producer Java từ Kafka 3.0 (KIP-679).</li>
  <li>Độ bền phải khớp cả hai đầu: với dữ liệu quan trọng, kết hợp Producer <code>acks=all</code> cùng topic <code>replication.factor=3</code>, <code>min.insync.replicas=2</code> và <code>unclean.leader.election.enable=false</code> trên các máy/vùng tách biệt.</li>
  <li>Đừng tự hạ <code>retries</code> xuống số nhỏ (như <code>retries=3</code>): giữ mặc định Kafka 4.x là <code>retries=2147483647</code> và điều khiển thời hạn bằng <code>delivery.timeout.ms</code> sao cho <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code> (nhớ rằng <code>max.block.ms</code> nằm ngoài <code>delivery.timeout.ms</code>).</li>
  <li>Cơ chế retry <strong>chỉ</strong> kích hoạt cho lỗi tạm thời (retriable); các lỗi không thử lại được như <code>RecordTooLargeException</code> hay <code>TopicAuthorizationException</code> dừng ngay ở lần thử đầu tiên.</li>
  <li>Thử lại khi <code>enable.idempotence=false</code> sẽ sinh <strong>bản ghi trùng</strong> khi rớt gói ACK và <strong>đảo thứ tự</strong> khi <code>max.in.flight.requests.per.connection &gt; 1</code>; hãy giữ <code>enable.idempotence=true</code> kèm <code>max.in.flight &lt;= 5</code> (đi sâu cơ chế ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>).</li>
  <li>Không bao giờ mặc định client Node.js có cấu hình giống Java Kafka 4.x — kiểm kỹ <code>retry</code> / <code>requestTimeout</code> / <code>acks: -1</code> (và cờ experimental <code>idempotent: true</code>) của <code>KafkaJS</code>, nhớ rằng <code>@confluentinc/kafka-javascript</code> bọc <code>librdkafka</code> nơi <code>enable.idempotence</code> mặc định là <code>false</code>, và luôn chốt chặn chống trùng bằng Consumer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>).</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Producer Configs</span><span class="lc-sub">Nguồn tra cứu chuẩn cho <code>acks</code>, <code>retries</code>, <code>delivery.timeout.ms</code>, <code>request.timeout.ms</code>, <code>retry.backoff.ms</code> và <code>min.insync.replicas</code> trên Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Độ bền &amp; độ tin cậy của Kafka Producer</span><span class="lc-sub">Tài liệu trực quan về cách cân bằng độ trễ, thông lượng và độ bền giữa <code>acks</code>, tập ISR và producer idempotent.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Xử lý lỗi dây chuyền (Addressing Cascading Failures)</span><span class="lc-sub">Phân tích vì sao thử lại vô hạn hoặc chồng nhiều tầng retry khuếch đại sự cố thành sập toàn cụm, và cách chặn bằng hạn thời gian + lùi dần.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức KafkaJS (Node.js)</span><span class="lc-sub">Tra cứu cấu hình <code>producer.send({ acks, timeout })</code>, chính sách <code>retry</code> hữu hạn và giới hạn của producer idempotent trên Node.js.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tham khảo Spring for Apache Kafka</span><span class="lc-sub">Hướng dẫn chính thức cấu hình các thuộc tính độ bền và timeout dưới <code>spring.kafka.producer.*</code> trong Spring Boot.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Xử lý 1 nghìn tỉ tin nhắn bằng Apache Kafka (19/07/2022)</span><span class="lc-sub">Kinh nghiệm vận hành thực tế 14 cụm Kafka (~330 node) từ 2014, xử lý hơn 1 nghìn tỉ tin nhắn với thư viện client Go nội bộ bọc Sarama.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — Idempotent producer, batching and compression|||2.4 — Producer idempotent, gom lô và nén",
      slug: "kafka-2-4-idempotent-batch",
      type: "LESSON",
      isFreePreview: true,
      description: "Cơ chế PID + sequence của enable.idempotence, giới hạn một phiên Producer, gom lô với batch.size và linger.ms, và nén theo lô lz4/zstd/gzip với số đo chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · Producers</span>
<h2>Idempotence stops retry duplicates inside one session; batching and compression turn tiny events into high-throughput streams</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Lesson 2.3</a> you saw retries go wrong when <code>enable.idempotence=false</code>: a dropped ACK created duplicate records, and pipelined retries reversed order inside the same partition. You also saw that sending one event at a time wastes network round-trips. In this final conceptual lesson of Chapter 2, we open the hood on the three Producer levers that make Kafka both <strong>safe</strong> and <strong>fast</strong>: <code>enable.idempotence</code> (Producer ID + Epoch + Sequence Number), <strong>batching</strong> (<code>RecordAccumulator</code>, <code>batch.size</code>, <code>linger.ms</code>, <code>buffer.memory</code>), and <strong>batch-level compression</strong> (<code>none</code>, <code>lz4</code>, <code>snappy</code>, <code>zstd</code>, <code>gzip</code>) — proven with four runnable programs in Node.js (including real <code>node:zlib</code> measurements) and JDK 21.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API &amp; System Design — Lesson 5.1</a> (HTTP <code>Idempotency-Key</code> headers for safe POST retries, request fingerprinting, and replaying cached responses when a response drops) and <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Queues &amp; Background Jobs — Lesson 5.4</a> (grouping jobs into batches in a job queue). This lesson does not repeat HTTP idempotency middleware or job-queue batching; instead, we focus exclusively on <strong>Kafka Producer internals</strong>: broker-side deduplication via <code>(PID, Epoch, SequenceNumber)</code> per partition, the strict single-session boundary of producer idempotence, Kafka's per-partition <code>RecordAccumulator</code> (<code>batch.size</code> vs <code>linger.ms</code>), and why compressing whole batches transforms network and disk efficiency.</p></div>

<h3>1. Inside <code>enable.idempotence=true</code> — Producer ID, Epoch, and Sequence Number</h3>
<p>Think of an idempotent Producer like a numbered checkbook issued by a bank for your current desk shift. When you open your shift, the bank assigns you a unique book number (<strong>Producer ID — PID</strong>) and a stamp version (<strong>Producer Epoch</strong>). Every <em>record</em> you write to a specific account (a specific <strong>topic-partition</strong>) receives a monotonically increasing serial number: <code>0, 1, 2, 3…</code> (the <strong>Sequence Number</strong>). Because Kafka sends records in batches, each batch header carries <code>baseSequence</code> (the sequence number of the first record in that batch), and the next batch starts at <code>baseSequence + number of records</code> (for a 1-record batch it advances by 1; for a 10-record batch starting at <code>0</code>, the next batch starts at <code>10</code>):</p>
<ul>
  <li><strong>Duplicate batch (lost ACK):</strong> You hand batch <code>(PID=1001, baseSequence=1)</code> to the teller. The teller posts it to the ledger (<code>offset=1</code>), but the receipt blows away in the wind. You submit the exact same batch <code>(PID=1001, baseSequence=1)</code> again. The teller checks the recent 5-batch window, sees it is already posted, does <strong>not</strong> double-post it, and simply hands you a copy of the original receipt (<code>offset=1</code>).</li>
  <li><strong>Batch out of order (pipelined retry):</strong> You mail batches <code>seq=1</code> and <code>seq=2</code> in parallel (<code>max.in.flight.requests.per.connection=5</code>). Batch <code>seq=1</code> hits traffic, so <code>seq=2</code> arrives first. Because the teller expects <code>seq=1</code> next, the teller rejects <code>seq=2</code> with <code>OutOfOrderSequenceException</code>. Your Producer retries <code>seq=1</code>, then retries <code>seq=2</code> — preserving exact log order <code>0 → 1 → 2</code> without ever dropping to <code>max.in.flight=1</code>!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t"><code>InitProducerId</code> handshake</span><span class="lz-d">When a Producer starts with <code>enable.idempotence=true</code> (default since Kafka 3.0, KIP-679), it asks a broker for a unique 64-bit <strong>PID</strong> and <strong>Epoch</strong>. No application code changes needed.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Per-record sequence counter per partition</span><span class="lz-d">Kafka numbers sequence values <strong>per record</strong> starting at <code>0</code> for <strong>each</strong> <code>(topic, partition)</code> pair. Each batch header carries <code>baseSequence</code> (its first record's sequence), and the next batch begins at <code>baseSequence + record count</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Broker 5-batch sliding window</span><span class="lz-d">Each partition leader caches metadata (including sequence range) for the last <strong>5</strong> batches per PID (which is why <code>max.in.flight.requests.per.connection</code> must be <code>&lt;= 5</code>). A retried batch matching a cached entry returns the original ACK without appending.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Strict sequence validation</span><span class="lz-d">If <code>baseSequence &gt; expectedSeq</code> (gap) or <code>baseSequence &lt; expectedSeq</code> (stale batch already evicted from the 5-batch window), the broker rejects it with <code>OutOfOrderSequenceException</code> without appending. If <code>baseSequence == expectedSeq</code>, it appends and advances <code>expectedSeq</code> to <code>baseSequence + records.length</code>.</span></div>
</div>

<p><strong>Crucial scope check — what <code>enable.idempotence=true</code> does and does NOT protect:</strong> Kafka's idempotent Producer was introduced in <strong>Kafka 0.11 (2017)</strong> (documented in Confluent's landmark blog post <em>"Exactly-once Semantics Are Possible: Here's How Apache Kafka Does It"</em>) and became the default in <strong>Kafka 3.0 (KIP-679)</strong> alongside <code>acks=all</code> and <code>retries=2147483647</code>. It guarantees <strong>no duplicate writes and preserved ordering during network retries inside ONE Producer session to ONE partition</strong>. It does <strong>NOT</strong> protect across a Producer crash/restart (a fresh process receives a brand-new PID and resets <code>seq=0</code>), nor across two separate <code>producer.send()</code> calls triggered by a user double-clicking your API!</p>

<table>
  <thead>
    <tr><th>Layer</th><th>Mechanism</th><th>Stops network-retry duplicates?</th><th>Stops app crash / restart duplicates?</th><th>Stops consumer crash after processing?</th></tr>
  </thead>
  <tbody>
    <tr><td>HTTP API (<a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API 5.1</a>)</td><td><code>Idempotency-Key</code> header + shared store</td><td>Yes (HTTP client → API)</td><td>Yes (if store is DB/Redis)</td><td>No (outside Kafka consumer)</td></tr>
    <tr><td><strong>Kafka Idempotent Producer (this lesson)</strong></td><td><code>PID + Epoch + Sequence</code> (broker 5-batch window)</td><td><strong>Yes</strong> (per partition, single session)</td><td><strong>No</strong> (restart allocates a new PID)</td><td><strong>No</strong></td></tr>
    <tr><td>Kafka Transactions (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>)</td><td><code>transactional.id</code> + <code>read_committed</code></td><td>Yes</td><td>Only in Kafka read–process–write when offsets are committed in the same transaction; does not filter an app re-sending an already-committed event (<code>transactional.id</code> only fences zombie writers and aborts in-flight transactions)</td><td>Only within Kafka read-process-write</td></tr>
    <tr><td>Idempotent Consumer (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>)</td><td>Processed-event table / <code>UNIQUE</code> key in DB</td><td>Yes</td><td>Yes (end-to-end business dedup)</td><td><strong>Yes</strong></td></tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Production gotcha — Silent disabling of idempotence in Java <code>KafkaProducer</code>:</strong> Idempotence requires <code>acks=all</code> (<code>-1</code>), <code>retries &gt; 0</code>, and <code>max.in.flight.requests.per.connection &lt;= 5</code>. If you do <strong>not</strong> set <code>enable.idempotence</code> explicitly (relying on the Kafka 3.0+ default) and override <code>acks</code> or <code>retries</code> to an incompatible value (<code>acks=1</code>, <code>acks=0</code>, or <code>retries=0</code>), the Java client <strong>silently turns idempotence OFF</strong> — logging only a single <code>INFO</code> line <code>Idempotence will be disabled because ...</code> without throwing an exception! It throws <code>ConfigException</code> for those overrides <strong>only</strong> when <code>enable.idempotence=true</code> is explicitly configured. By contrast, setting <code>max.in.flight.requests.per.connection &gt; 5</code> while idempotence is enabled (even just by default) <strong>always</strong> throws <code>ConfigException</code> at startup — if you intentionally need <code>&gt; 5</code>, you must explicitly set <code>enable.idempotence=false</code>.<br><strong>How to verify on startup:</strong> Always set <code>enable.idempotence=true</code> explicitly so incompatible <code>acks</code>/<code>retries</code> overrides fail fast; search your <code>INFO</code> startup logs (not just <code>WARN</code>!) for <code>Idempotence will be disabled because ...</code>, and inspect <code>enable.idempotence</code> inside the <code>ProducerConfig values:</code> block emitted when <code>KafkaProducer</code> initializes (confirming <code>enable.idempotence = true</code>, <code>acks = -1</code>, and <code>max.in.flight.requests.per.connection = 5</code>).</p></div>

<p><strong>Run Demo 1 to see all three behaviors with exact counts</strong> (in the simulation below, <code>seq</code> models <code>baseSequence</code> and <code>expectedSeq</code> advances by <code>records.length</code> — each sample batch has 1 record so <code>seq</code> steps <code>0 → 1 → 2</code>, and stale batches with <code>seq &lt; expectedSeq</code> outside the 5-batch window are rejected without appending): (A) lost ACK deduplicated silently, (B) out-of-order pipelined batch rejected and re-ordered cleanly, and (C) the session-boundary failure where a crashed-and-restarted Producer gets a new PID and writes <code>INV-401</code> twice:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-4-idempotent-batch/01-mo-phong-idempotent-pid-seq.mjs</span>
<span class="tok-comment">// Simulation: Idempotent Producer internals (PID + Epoch + Sequence Number per partition)</span>
<span class="tok-comment">// Run: node chay/kafka-2-4-idempotent-batch/01-mo-phong-idempotent-pid-seq.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 1: Bên trong enable.idempotence=true (PID + Epoch + Sequence Number) ===&#92;n');

const MAX_IN_FLIGHT_WINDOW = 5; <span class="tok-comment">// Broker caches up to 5 recent batches per (PID, partition)</span>

class BrokerPartition {
  constructor(name) {
    this.name = name;
    this.log = [];
    <span class="tok-comment">// State per PID: { epoch, expectedSeq, recent: Map&lt;baseSeq, offset&gt; }</span>
    this.producerState = new Map();
  }

  append(batch) {
    <span class="tok-comment">// seq represents baseSequence (first record's sequence in the batch); each record takes 1 sequence</span>
    const { pid, epoch, seq, records, idempotent } = batch;
    if (!idempotent) {
      const baseOffset = this.log.length;
      records.forEach((r, idx) =&gt; this.log.push({ offset: this.log.length, pid, seq: seq + idx, ...r }));
      return { status: 'OK', baseOffset };
    }

    let state = this.producerState.get(pid);
    if (!state) {
      state = { epoch, expectedSeq: 0, recent: new Map() };
      this.producerState.set(pid, state);
    }

    <span class="tok-comment">// 1. Duplicate baseSequence within the 5-batch window -&gt; do NOT append, return original offset</span>
    if (state.recent.has(seq)) {
      return { status: 'DUPLICATE_ACK', baseOffset: state.recent.get(seq) };
    }

    <span class="tok-comment">// 2. Sequence gap (arrived ahead of an earlier batch) -&gt; reject OutOfOrderSequenceException</span>
    if (seq &gt; state.expectedSeq) {
      return {
        status: 'OUT_OF_ORDER',
        error: &#96;OutOfOrderSequenceException(expected=&#36;{state.expectedSeq}, got=&#36;{seq})&#96;,
      };
    }

    <span class="tok-comment">// 3. Stale sequence (seq &lt; expectedSeq) already evicted from the 5-batch window -&gt; reject, do NOT append</span>
    if (seq &lt; state.expectedSeq) {
      return {
        status: 'OUT_OF_ORDER',
        error: &#96;OutOfOrderSequenceException(expected=&#36;{state.expectedSeq}, got=&#36;{seq}, evictedFromWindow)&#96;,
      };
    }

    <span class="tok-comment">// 4. Exact expectedSeq -&gt; append to log, slide the 5-batch window, advance expectedSeq by records.length</span>
    const baseOffset = this.log.length;
    records.forEach((r, idx) =&gt; this.log.push({ offset: this.log.length, pid, seq: seq + idx, ...r }));
    state.recent.set(seq, baseOffset);
    if (state.recent.size &gt; MAX_IN_FLIGHT_WINDOW) {
      const oldestSeq = state.recent.keys().next().value;
      state.recent.delete(oldestSeq);
    }
    state.expectedSeq = seq + records.length;
    return { status: 'OK', baseOffset };
  }
}

<span class="tok-comment">// --- Scenario A: Dropped ACK on seq=1, Producer retries same (PID, seq) ---</span>
console.log('--- Kịch bản A: Rớt gói ACK ở lô seq=1 (enable.idempotence=true) ---');
const partA = new BrokerPartition('labflow.bookings-p0');
const batchesA = [
  { pid: 1001, epoch: 0, seq: 0, records: [{ eventId: 'BK-101', room: 'LAB-A' }], idempotent: true },
  { pid: 1001, epoch: 0, seq: 1, records: [{ eventId: 'BK-102', room: 'LAB-B' }], idempotent: true },
  { pid: 1001, epoch: 0, seq: 2, records: [{ eventId: 'BK-103', room: 'LAB-C' }], idempotent: true },
];

let dupBlockedA = 0;
for (const b of batchesA) {
  const res1 = partA.append(b);
  if (b.seq === 1) {
    console.log(&#96;  Lần 1 gửi (PID=&#36;{b.pid}, seq=&#36;{b.seq}, &#36;{b.records[0].eventId}): Broker ĐÃ ghi offset=&#36;{res1.baseOffset}, nhưng gói ACK rớt trên mạng!&#96;);
    const resRetry = partA.append(b);
    if (resRetry.status === 'DUPLICATE_ACK') dupBlockedA++;
    console.log(&#96;  Lần 2 gửi lại (PID=&#36;{b.pid}, seq=&#36;{b.seq}, &#36;{b.records[0].eventId}): Broker trả &#36;{resRetry.status} (giữ nguyên offset=&#36;{resRetry.baseOffset}, KHÔNG ghi thêm)&#96;);
  } else {
    console.log(&#96;  Gửi (PID=&#36;{b.pid}, seq=&#36;{b.seq}, &#36;{b.records[0].eventId}): &#36;{res1.status} -&gt; offset=&#36;{res1.baseOffset}&#96;);
  }
}
console.log(&#96;  =&gt; Kết quả A: số dòng trong log=&#36;{partA.log.length}/3 | bản ghi trùng=0 | broker chặn trùng=&#36;{dupBlockedA}&#92;n&#96;);

<span class="tok-comment">// --- Scenario B: max.in.flight=5, seq=2 reaches Broker ahead of seq=1 ---</span>
console.log('--- Kịch bản B: Pipeline max.in.flight=5, lô seq=2 tới Broker trước lô seq=1 ---');
const partB = new BrokerPartition('labflow.bookings-p0');
let outOfOrderRejected = 0;

const b0 = { pid: 1001, epoch: 0, seq: 0, records: [{ eventId: 'BK-201-CREATED' }], idempotent: true };
const b1 = { pid: 1001, epoch: 0, seq: 1, records: [{ eventId: 'BK-201-PAID' }], idempotent: true };
const b2 = { pid: 1001, epoch: 0, seq: 2, records: [{ eventId: 'BK-201-CONFIRMED' }], idempotent: true };

console.log(&#96;  1) Lô seq=0 tới trước: &#36;{partB.append(b0).status}&#96;);
const r2Early = partB.append(b2);
if (r2Early.status === 'OUT_OF_ORDER') outOfOrderRejected++;
console.log(&#96;  2) Lô seq=1 rớt mạng; lô seq=2 tới trước -&gt; Broker từ chối: &#36;{r2Early.error}&#96;);
console.log(&#96;  3) Producer thử lại seq=1 -&gt; &#36;{partB.append(b1).status}&#96;);
console.log(&#96;  4) Producer thử lại seq=2 -&gt; &#36;{partB.append(b2).status}&#96;);
console.log(&#96;  =&gt; Thứ tự trong log: &#36;{partB.log.map((x) =&gt; &#96;&#36;{x.offset}:&#36;{x.eventId}&#96;).join(' -&gt; ')}&#96;);
console.log(&#96;  =&gt; Kết quả B: số dòng=&#36;{partB.log.length}/3 | sai thứ tự=0 | chặn nhảy cóc=&#36;{outOfOrderRejected}&#92;n&#96;);

<span class="tok-comment">// --- Scenario C (LIMITATION): Producer crashes &amp; restarts (new PID!) ---</span>
console.log('--- Kịch bản C (GIỚI HẠN): App gửi INV-401, Broker đã ghi, rồi Producer CRASH &amp; khởi động lại ---');
const partC = new BrokerPartition('labflow.late-fees-p0');
const beforeCrash = { pid: 1001, epoch: 0, seq: 0, records: [{ eventId: 'INV-401', feeVnd: 50000 }], idempotent: true };
const rC1 = partC.append(beforeCrash);
console.log(&#96;  Phiên 1 (PID=1001, seq=0): Broker ghi INV-401 tại offset=&#36;{rC1.baseOffset} -&gt; App sập trước khi lưu trạng thái!&#96;);

<span class="tok-comment">// App restarts -&gt; InitProducerId allocates new PID=1002, sequence resets to 0</span>
const afterRestart = { pid: 1002, epoch: 0, seq: 0, records: [{ eventId: 'INV-401', feeVnd: 50000 }], idempotent: true };
const rC2 = partC.append(afterRestart);
console.log(&#96;  Phiên 2 (PID=1002, seq=0): App chạy lại và gửi lại INV-401 -&gt; Broker thấy PID mới, ghi tại offset=&#36;{rC2.baseOffset}!&#96;);

const inv401Count = partC.log.filter((x) =&gt; x.eventId === 'INV-401').length;
console.log(&#96;  =&gt; Kết quả C: INV-401 xuất hiện &#36;{inv401Count} lần trong log (offset 0 và offset 1)!&#96;);
console.log('  =&gt; Bài học: enable.idempotence=true CHỈ chống trùng trong MỘT phiên Producer — vẫn cần Consumer idempotent (Bài 4.2) / Outbox (Bài 7.3).');</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Bên trong enable.idempotence=true (PID + Epoch + Sequence Number) ===

--- Kịch bản A: Rớt gói ACK ở lô seq=1 (enable.idempotence=true) ---
  Gửi (PID=1001, seq=0, BK-101): OK -&gt; offset=0
  Lần 1 gửi (PID=1001, seq=1, BK-102): Broker ĐÃ ghi offset=1, nhưng gói ACK rớt trên mạng!
  Lần 2 gửi lại (PID=1001, seq=1, BK-102): Broker trả DUPLICATE_ACK (giữ nguyên offset=1, KHÔNG ghi thêm)
  Gửi (PID=1001, seq=2, BK-103): OK -&gt; offset=2
  =&gt; Kết quả A: số dòng trong log=3/3 | bản ghi trùng=0 | broker chặn trùng=1

--- Kịch bản B: Pipeline max.in.flight=5, lô seq=2 tới Broker trước lô seq=1 ---
  1) Lô seq=0 tới trước: OK
  2) Lô seq=1 rớt mạng; lô seq=2 tới trước -&gt; Broker từ chối: OutOfOrderSequenceException(expected=1, got=2)
  3) Producer thử lại seq=1 -&gt; OK
  4) Producer thử lại seq=2 -&gt; OK
  =&gt; Thứ tự trong log: 0:BK-201-CREATED -&gt; 1:BK-201-PAID -&gt; 2:BK-201-CONFIRMED
  =&gt; Kết quả B: số dòng=3/3 | sai thứ tự=0 | chặn nhảy cóc=1

--- Kịch bản C (GIỚI HẠN): App gửi INV-401, Broker đã ghi, rồi Producer CRASH &amp; khởi động lại ---
  Phiên 1 (PID=1001, seq=0): Broker ghi INV-401 tại offset=0 -&gt; App sập trước khi lưu trạng thái!
  Phiên 2 (PID=1002, seq=0): App chạy lại và gửi lại INV-401 -&gt; Broker thấy PID mới, ghi tại offset=1!
  =&gt; Kết quả C: INV-401 xuất hiện 2 lần trong log (offset 0 và offset 1)!
  =&gt; Bài học: enable.idempotence=true CHỈ chống trùng trong MỘT phiên Producer — vẫn cần Consumer idempotent (Bài 4.2) / Outbox (Bài 7.3).</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I enabled <code>enable.idempotence=true</code>, so duplicates can never happen — my Consumer does not need deduplication!"</strong> Look straight at Scenario C above: <code>INV-401</code> landed in the log <strong>twice</strong> (at offset 0 and offset 1) even though <code>enable.idempotence=true</code> was active the entire time! Why? Because the broker's dedup table is keyed by <code>PID</code>, and a restarted Producer instance gets a brand-new <code>PID=1002</code>. The same happens if two HTTP requests or two microservice replicas emit the same business event. Keep <code>enable.idempotence=true</code> on every Producer (it is practically free and eliminates network-retry duplicates), <strong>and</strong> always pair it with an Idempotent Consumer (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>) or Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) for end-to-end safety.</p></div>

<h3>2. Batching — <code>RecordAccumulator</code>, <code>batch.size</code>, <code>linger.ms</code>, and <code>buffer.memory</code></h3>
<p>Imagine running a shuttle bus from campus to the train station. If the bus departs the instant <em>one</em> student steps on board, you end up running 600 nearly empty buses, clogging the road with 600 toll-booth stops (TCP requests, broker I/O threads, disk appends). Instead, a smart shuttle follows a simple <strong>OR rule</strong>: depart as soon as <strong>EITHER all seats are full (<code>batch.size</code>) OR the departure timer hits its limit (<code>linger.ms</code>) — whichever happens first</strong>.</p>
<p>Inside a Kafka Producer, records do <strong>not</strong> hit the network immediately when your code calls <code>send()</code>. They enter an in-memory staging area called the <strong><code>RecordAccumulator</code></strong>, organized as <strong>one queue of batches per <code>(topic, partition)</code></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. App calls <code>send()</code></span><span class="lz-v">Serializes key/value and picks the target partition (recall <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>: keyed records hash via <code>murmur2</code>; unkeyed records use the <strong>Sticky Partitioner</strong> — KIP-480 / KIP-794 — specifically so they stick to one partition until a batch fills up!).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Per-partition batch queue</span><span class="lz-v">Each <code>(topic, partition)</code> has its own <code>Deque&lt;ProducerBatch&gt;</code>. A batch is marked ready when its byte size reaches <strong><code>batch.size</code></strong> (Kafka 4.x default: <code>16384</code> bytes = 16 KiB) <strong>OR</strong> its age reaches <strong><code>linger.ms</code></strong> (default: <code>5</code> ms since Kafka 4.0 via KIP-1030; previously <code>0</code> ms).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Shared memory pool</span><span class="lz-v">All queued batches across all partitions share one RAM ceiling: <strong><code>buffer.memory</code></strong>. If the broker slows down and the pool fills up, <code>send()</code> blocks for up to <strong><code>max.block.ms</code></strong> before throwing <code>TimeoutException</code> (see <code>kafka.apache.org/documentation</code> for exact defaults in your build).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Background <code>Sender</code> thread</span><span class="lz-v">Drains ready batches grouped by target <strong>Broker Leader</strong> (one network produce request can carry ready batches for multiple partitions hosted on the same broker!), compresses each batch once, and ships it over TCP.</span></div>
</div>

<p>Three subtleties trip up almost every first-time learner:</p>
<ul>
  <li><strong>Why Kafka 4.0 changed <code>linger.ms</code> default from <code>0</code> to <code>5</code> ms (KIP-1030):</strong> With <code>linger.ms=0</code>, under moderate load the background <code>Sender</code> thread often grabbed a batch containing just 1 record before the next record arrived. Waiting up to <code>5</code> ms barely affects human-visible latency while dramatically cutting network request overhead and making compression actually effective.</li>
  <li><strong><code>batch.size</code> is an UPPER BOUND per partition, NOT a minimum wait:</strong> If <code>batch.size=65536</code> (64 KiB) and <code>linger.ms=5</code> ms, a quiet partition with 2 small events does <em>not</em> wait forever for 64 KiB — it flushes after 5 ms. Conversely, a single record larger than <code>batch.size</code> is still sent (in its own dedicated unbatched buffer) as long as it fits within <code>max.request.size</code> and broker <code>message.max.bytes</code>.</li>
  <li><strong>Beware partition count × <code>batch.size</code> vs <code>buffer.memory</code>:</strong> Because Kafka maintains a separate active batch per partition, multiplying <code>batch.size</code> to 256 KiB on a Producer writing to 200 partitions can quickly exhaust <code>buffer.memory</code>, causing <code>send()</code> calls to stall waiting for <code>max.block.ms</code>!</li>
</ul>

<p><strong>Run Demo 2 to watch the OR rule (<code>batch.size</code> OR <code>linger.ms</code>) and <code>buffer.memory</code> backpressure in action</strong> across 600 LabFlow events (512 bytes each, arriving every 0.5 ms across 3 partitions):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-4-idempotent-batch/02-mo-phong-batching-linger.mjs</span>
<span class="tok-comment">// Simulation: RecordAccumulator — batch.size, linger.ms (OR rule: full OR expired) and buffer.memory pressure</span>
<span class="tok-comment">// Run: node chay/kafka-2-4-idempotent-batch/02-mo-phong-batching-linger.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 2: Gom lô (RecordAccumulator) — batch.size, linger.ms và áp lực buffer.memory ===&#92;n');

const TOTAL_RECORDS = 600;
const PARTITIONS = 3;
const RECORD_BYTES = 512;    <span class="tok-comment">// ~512 bytes per LabFlow JSON event</span>
const ARRIVAL_STEP_MS = 0.5; <span class="tok-comment">// 1 event every 0.5 ms (2,000 events/sec; 1 event per 1.5 ms per partition)</span>

function simulateBatching({ label, batchSize, lingerMs, sequentialPerRecord = false }) {
  const queues = Array.from({ length: PARTITIONS }, () =&gt; ({
    records: 0,
    bytes: 0,
    createdAt: null,
  }));

  const sentBatches = [];

  function flushPartition(p, nowMs, reason) {
    const q = queues[p];
    if (q.records === 0) return;
    sentBatches.push({
      partition: p,
      records: q.records,
      bytes: q.bytes,
      ageMs: nowMs - q.createdAt,
      reason,
    });
    q.records = 0;
    q.bytes = 0;
    q.createdAt = null;
  }

  for (let i = 0; i &lt; TOTAL_RECORDS; i++) {
    const nowMs = i * ARRIVAL_STEP_MS;

    <span class="tok-comment">// 1. Flush batches that reached linger.ms</span>
    for (let p = 0; p &lt; PARTITIONS; p++) {
      const q = queues[p];
      if (q.records &gt; 0 &amp;&amp; nowMs - q.createdAt &gt;= lingerMs) {
        flushPartition(p, q.createdAt + lingerMs, 'linger');
      }
    }

    const p = i % PARTITIONS; <span class="tok-comment">// spread evenly across 3 partitions</span>
    const q = queues[p];

    <span class="tok-comment">// 2. If adding this record exceeds batch.size -&gt; seal current batch now</span>
    if (q.records &gt; 0 &amp;&amp; q.bytes + RECORD_BYTES &gt; batchSize) {
      flushPartition(p, nowMs, 'full');
    }

    if (q.records === 0) q.createdAt = nowMs;
    q.records++;
    q.bytes += RECORD_BYTES;

    <span class="tok-comment">// 3. Anti-pattern sequential await send() OR batch hit exact batch.size -&gt; flush now</span>
    if (sequentialPerRecord) {
      flushPartition(p, nowMs, 'seq');
    } else if (q.bytes &gt;= batchSize) {
      flushPartition(p, nowMs, 'full');
    }
  }

  <span class="tok-comment">// End of burst: flush remaining open batches when linger.ms expires</span>
  for (let p = 0; p &lt; PARTITIONS; p++) {
    const q = queues[p];
    if (q.records &gt; 0) flushPartition(p, q.createdAt + lingerMs, 'linger_end');
  }

  const totalBatches = sentBatches.length;
  const avgRecords = (TOTAL_RECORDS / totalBatches).toFixed(1);
  const avgBytes = Math.round(sentBatches.reduce((s, b) =&gt; s + b.bytes, 0) / totalBatches);
  const fullFlushes = sentBatches.filter((b) =&gt; b.reason === 'full').length;
  const lingerFlushes = sentBatches.filter((b) =&gt; b.reason.startsWith('linger')).length;
  const avgBatchAge = (sentBatches.reduce((s, b) =&gt; s + b.ageMs, 0) / totalBatches).toFixed(1);
  const maxBatchAge = Math.max(...sentBatches.map((b) =&gt; b.ageMs)).toFixed(1);

  return { label, totalBatches, avgRecords, avgBytes, fullFlushes, lingerFlushes, avgBatchAge, maxBatchAge };
}

console.log(&#96;Tải thử nghiệm: &#36;{TOTAL_RECORDS} bản ghi × &#36;{RECORD_BYTES} B chia đều &#36;{PARTITIONS} partition (nhịp 1 bản ghi / &#36;{ARRIVAL_STEP_MS} ms)&#92;n&#96;);

const profiles = [
  { label: '1) Chống mẫu: await send() từng bản ghi (không gom lô)', batchSize: 16384, lingerMs: 0, sequentialPerRecord: true },
  { label: '2) Mặc định Kafka 4.0+ (batch=16 KiB, linger=5 ms)', batchSize: 16384, lingerMs: 5 },
  { label: '3) Xả vì ĐẦY lô trước khi hết giờ (batch=8 KiB, linger=40 ms)', batchSize: 8192, lingerMs: 40 },
  { label: '4) Thông lượng cao (batch=32 KiB, linger=30 ms)', batchSize: 32768, lingerMs: 30 },
  { label: '5) Bẫy API trực tuyến: linger=250 ms &amp; batch=64 KiB', batchSize: 65536, lingerMs: 250 },
];

for (const cfg of profiles) {
  const r = simulateBatching(cfg);
  console.log(r.label);
  console.log(
    &#96;  Số lô gửi=&#36;{String(r.totalBatches).padStart(3)} | TB=&#36;{r.avgRecords.padStart(5)} bản ghi/lô (&#36;{String(r.avgBytes).padStart(5)} B) | &#96; +
    &#96;xả vì đầy=&#36;{String(r.fullFlushes).padStart(2)}, xả vì linger=&#36;{String(r.lingerFlushes).padStart(3)} | &#96; +
    &#96;tuổi lô TB=&#36;{r.avgBatchAge.padStart(5)} ms (max=&#36;{r.maxBatchAge} ms)&#96;
  );
}

<span class="tok-comment">// --- Part B: buffer.memory &amp; max.block.ms backpressure when Broker slows down ---</span>
console.log('&#92;n--- Phần B: Broker chậm (chỉ thoát được 10 KiB/giây) khi Producer bơm 40 KiB/giây trong 4 giây ---');
function simulateBackpressure({ bufferMemoryKb, maxBlockMs, produceRateKbPerSec, drainRateKbPerSec, durationSec }) {
  let usedKb = 0;
  let blockedCalls = 0;
  let timeoutErrors = 0;
  const stepMs = 100;
  const produceStepKb = (produceRateKbPerSec * stepMs) / 1000;
  const drainStepKb = (drainRateKbPerSec * stepMs) / 1000;

  for (let t = 0; t &lt; durationSec * 1000; t += stepMs) {
    usedKb = Math.max(0, usedKb - drainStepKb);
    if (usedKb + produceStepKb &lt;= bufferMemoryKb) {
      usedKb += produceStepKb;
    } else {
      blockedCalls++;
      const waitNeededMs = Math.ceil(((usedKb + produceStepKb - bufferMemoryKb) / drainRateKbPerSec) * 1000);
      if (waitNeededMs &gt; maxBlockMs) {
        timeoutErrors++;
      } else {
        usedKb = bufferMemoryKb;
      }
    }
  }
  return { blockedCalls, timeoutErrors };
}

for (const bp of [
  { name: 'Đệm nhỏ (32 KiB) + max.block.ms=200 ms', bufferMemoryKb: 32, maxBlockMs: 200 },
  { name: 'Đệm vừa (128 KiB) + max.block.ms=500 ms', bufferMemoryKb: 128, maxBlockMs: 500 },
]) {
  const res = simulateBackpressure({ ...bp, produceRateKbPerSec: 40, drainRateKbPerSec: 10, durationSec: 4 });
  console.log(
    &#96;  &#36;{bp.name}: lượt send() bị chặn=&#36;{res.blockedCalls} | văng TimeoutException (hết max.block.ms)=&#36;{res.timeoutErrors}&#96;
  );
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Gom lô (RecordAccumulator) — batch.size, linger.ms và áp lực buffer.memory ===

Tải thử nghiệm: 600 bản ghi × 512 B chia đều 3 partition (nhịp 1 bản ghi / 0.5 ms)

1) Chống mẫu: await send() từng bản ghi (không gom lô)
  Số lô gửi=600 | TB=  1.0 bản ghi/lô (  512 B) | xả vì đầy= 0, xả vì linger=  0 | tuổi lô TB=  0.0 ms (max=0.0 ms)
2) Mặc định Kafka 4.0+ (batch=16 KiB, linger=5 ms)
  Số lô gửi=150 | TB=  4.0 bản ghi/lô ( 2048 B) | xả vì đầy= 0, xả vì linger=150 | tuổi lô TB=  5.0 ms (max=5.0 ms)
3) Xả vì ĐẦY lô trước khi hết giờ (batch=8 KiB, linger=40 ms)
  Số lô gửi= 39 | TB= 15.4 bản ghi/lô ( 7877 B) | xả vì đầy=36, xả vì linger=  3 | tuổi lô TB= 23.8 ms (max=40.0 ms)
4) Thông lượng cao (batch=32 KiB, linger=30 ms)
  Số lô gửi= 30 | TB= 20.0 bản ghi/lô (10240 B) | xả vì đầy= 0, xả vì linger= 30 | tuổi lô TB= 30.0 ms (max=30.0 ms)
5) Bẫy API trực tuyến: linger=250 ms &amp; batch=64 KiB
  Số lô gửi=  6 | TB=100.0 bản ghi/lô (51200 B) | xả vì đầy= 3, xả vì linger=  3 | tuổi lô TB=220.3 ms (max=250.0 ms)

--- Phần B: Broker chậm (chỉ thoát được 10 KiB/giây) khi Producer bơm 40 KiB/giây trong 4 giây ---
  Đệm nhỏ (32 KiB) + max.block.ms=200 ms: lượt send() bị chặn=30 | văng TimeoutException (hết max.block.ms)=15
  Đệm vừa (128 KiB) + max.block.ms=500 ms: lượt send() bị chặn=0 | văng TimeoutException (hết max.block.ms)=0</div>

<p>Read those five profiles and Part B side by side:</p>
<ul>
  <li><strong>Profile 1 vs Profile 2:</strong> Simply letting Kafka 4.0's default <code>linger.ms=5</code> ms batch asynchronously instead of <code>await send()</code> per record cut <strong>batches sent</strong> by <strong>4×</strong> (from <code>600</code> down to <code>150</code>) at a cost of at most <code>5.0 ms</code>. (And on a real cluster, the <code>Sender</code> thread can pack multiple ready batches targeting the same broker into even fewer TCP produce requests!)</li>
  <li><strong>Profile 3 proves the OR rule:</strong> Even though <code>linger.ms=40</code> ms, <code>36</code> out of <code>39</code> batches flushed early because they hit <code>batch.size=8 KiB</code> first (average batch age only <code>23.8 ms</code>, not 40 ms). Only the final <code>3</code> tail batches waited out <code>linger.ms</code>.</li>
  <li><strong>Profile 4 vs Profile 5:</strong> Raising to <code>batch=32 KiB, linger=30 ms</code> dropped <strong>batches sent</strong> <strong>20×</strong> (<code>600 → 30</code>) — ideal for IoT telemetry or analytics pipelines. Pushing <code>linger.ms=250</code> ms on a user-facing checkout API, however, adds <code>220–250 ms</code> straight onto user response time!</li>
  <li><strong>Part B (<code>buffer.memory</code> backpressure — do NOT misread <code>128 KiB</code> as "fixing" congestion!):</strong> The Producer pumps <code>40 KiB/s</code> while the broker drains only <code>10 KiB/s</code>, leaving a net backlog of <strong><code>30 KiB/s</code></strong>. The <code>32 KiB</code> buffer fills in just over 1 second, triggering <code>30</code> blocked <code>send()</code> calls and <code>15</code> <code>TimeoutException</code> errors. With <code>128 KiB</code>, the 4-second burst accumulates roughly <code>120 KiB</code> (<code>30 KiB/s × 4 s</code>), so it happens not to overflow yet. If that sustained overload continues past ~4.3 seconds, the <code>128 KiB</code> buffer fills up and <code>send()</code> starts blocking. With <code>max.block.ms=500</code>, this model still does not time out because each blocked call only waits roughly <code>300–400 ms</code>, yet the send rate is throttled down to the broker's drain rate; <code>TimeoutException</code> is thrown only when waiting for free space exceeds <code>max.block.ms</code> — a larger buffer absorbs brief spikes and <strong>delays</strong> backpressure, it never cures a permanently slow broker.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>producer.send(rec).get()</code> (Java) or <code>await producer.send({ messages: [one] })</code> (Node.js) inside a loop!</strong> Even if you tune <code>batch.size=65536</code> and <code>linger.ms=20</code>, waiting for the broker ACK of record #1 before submitting record #2 forces every batch to hold <strong>exactly 1 record</strong> — completely defeating both batching and compression! In Java, call asynchronous <code>producer.send(rec, callback)</code> across the loop and flush at boundaries; in Node.js <code>KafkaJS</code>, group records into the <code>messages: [...]</code> array of <code>producer.send()</code> or use <code>producer.sendBatch()</code>.</p></div>

<h3>3. Batch-level compression — <code>none</code>, <code>lz4</code>, <code>snappy</code>, <code>zstd</code>, <code>gzip</code></h3>
<p>Think of packing clothes for a trip using vacuum bags. If you put <strong>one single sock</strong> into its own vacuum bag, the plastic bag and valve take almost as much space as the sock — and you waste time sealing 400 tiny bags. Put <strong>50 similar shirts</strong> into one big vacuum bag and you squeeze out almost all the air in a single pass.</p>
<p>Kafka compresses <strong>at the BATCH level, NEVER one individual record at a time</strong>. That single architectural choice creates a huge multiplier effect between batching and compression: when 50 JSON events sit in one batch, repeated field names (<code>"eventType"</code>, <code>"labflow.room.booking.updated"</code>, <code>"campus":"UNIV-MAIN"</code>, timestamps) collapse to a tiny shared dictionary! Even better, Kafka supports <strong>end-to-end compression</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Producer</span><span class="lz-t">Compresses the whole batch</span><span class="lz-d"><code>compression.type</code> (Kafka 4.x default: <code>none</code>) compresses the ready batch once before sending over TCP. Network bandwidth shrinks immediately.</span></div>
  <div class="lz-step"><span class="lz-k">Broker (ideal)</span><span class="lz-t">Validates, avoids recompression, stores compressed bytes as-is</span><span class="lz-d">When the topic keeps <code>compression.type=producer</code> (broker default), the broker still spends CPU decompressing the batch in memory to validate individual records (checksums, offsets, timestamps), but it does <strong>not</strong> have to <strong>recompress</strong> it — it writes the original compressed bytes straight to the OS page cache and segment file (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>), saving disk space, follower replication bandwidth, and zero-copy fetch bandwidth!</span></div>
  <div class="lz-step"><span class="lz-k">Broker (TRAP!)</span><span class="lz-t">Recompression CPU spike</span><span class="lz-d">If the topic forces a <em>different</em> codec (e.g. Producer sends <code>lz4</code>, Topic sets <code>gzip</code>), the broker must <strong>decompress and recompress every single batch</strong> on its own CPU — a classic production meltdown!</span></div>
  <div class="lz-step"><span class="lz-k">Consumer</span><span class="lz-t">Decompresses locally</span><span class="lz-d">The Consumer fetches the compressed batch over the network and decompresses it automatically inside the Kafka client library before handing records to your poll loop.</span></div>
</div>

<table>
  <thead>
    <tr><th><code>compression.type</code></th><th>Compression ratio (qualitative)</th><th>Producer &amp; Consumer CPU cost</th><th>Best-fit workload in production</th></tr>
  </thead>
  <tbody>
    <tr><td><code>none</code> (Kafka 4.x default)</td><td>None (1×)</td><td>Lowest</td><td>Already-compressed binary payloads (JPEG, MP4, pre-zipped blobs) or ultra-tiny 1-record latency-critical streams</td></tr>
    <tr><td><code>lz4</code></td><td>Good</td><td><strong>Very low (very fast compress &amp; decompress)</strong></td><td><strong>Default workhorse for most backend/API services</strong> — strong throughput boost with minimal CPU overhead</td></tr>
    <tr><td><code>snappy</code></td><td>Moderate</td><td>Low (fast)</td><td>Legacy clusters and balanced workloads; widely superseded by <code>lz4</code> or <code>zstd</code> on modern Kafka</td></tr>
    <tr><td><code>zstd</code></td><td><strong>Very high</strong></td><td>Low–Medium (excellent ratio per CPU cycle)</td><td><strong>High-volume JSON/Avro/IoT/log pipelines</strong>, cross-AZ or cloud traffic where network egress and disk storage cost real money</td></tr>
    <tr><td><code>gzip</code></td><td>High</td><td><strong>Highest (slowest)</strong></td><td>Rarely recommended for high-throughput Kafka today — <code>zstd</code> generally delivers better compression at significantly lower CPU cost</td></tr>
  </tbody>
</table>

<p><strong>Run Demo 3 to measure REAL compression ratios and CPU time on LabFlow JSON events using Node.js's built-in <code>node:zlib</code></strong> (comparing <code>none</code>, <code>gzip</code>, and <code>zstd</code> across batch sizes of <code>1</code>, <code>10</code>, <code>50</code>, and <code>200</code> records per batch). Note that Node's standard library includes <code>gzip</code> and <code>zstd</code> (added in Node 22.15+), while <code>lz4</code> and <code>snappy</code> require external codecs in Node (in Java <code>kafka-clients</code>, all four — <code>gzip</code>, <code>snappy</code>, <code>lz4</code>, <code>zstd</code> — are built in!). Timing figures below were measured in one run on the authoring machine (<code>macOS arm64, Node v26.8.1</code>) — your machine's timings will differ, while the byte reduction trend will match closely:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-4-idempotent-batch/03-mo-phong-nen-theo-lo.mjs</span>
<span class="tok-comment">// Real measurement of batch-level compression ratio &amp; CPU time via node:zlib (1 vs 10 vs 50 vs 200 records/batch)</span>
<span class="tok-comment">// Run: node chay/kafka-2-4-idempotent-batch/03-mo-phong-nen-theo-lo.mjs</span>

import zlib from 'node:zlib';
import { performance } from 'node:perf_hooks';

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 3: Đo thật nén theo LÔ (batch-level compression) với node:zlib ===&#92;n');

const hasZstd = typeof zlib.zstdCompressSync === 'function';
console.log(&#96;Môi trường chạy: Node &#36;{process.version} (&#36;{process.platform} &#36;{process.arch}) | zstd sẵn có: &#36;{hasZstd ? 'CÓ' : 'KHÔNG (cần Node 22.15+)'}&#92;n&#96;);

function buildEvents(count) {
  const rooms = ['LAB-IOT-01', 'LAB-NET-02', 'LAB-AI-03', 'LAB-EMB-04'];
  const statuses = ['CONFIRMED', 'CHECKED_IN', 'EXTENDED', 'COMPLETED'];
  const list = [];
  for (let i = 0; i &lt; count; i++) {
    list.push(
      JSON.stringify({
        eventId: &#96;evt-2026-12-07-&#36;{String(i + 1).padStart(6, '0')}&#96;,
        eventType: 'labflow.room.booking.updated',
        schemaVersion: 2,
        campus: 'UNIV-MAIN',
        roomId: rooms[i % rooms.length],
        studentCode: &#96;SE18&#36;{String(1000 + (i % 400))}&#96;,
        status: statuses[i % statuses.length],
        temperatureC: Number((22.5 + (i % 15) * 0.2).toFixed(1)),
        powerWatts: 420 + (i % 80),
        recordedAt: &#96;2026-12-07T08:&#36;{String(Math.floor(i / 60) % 60).padStart(2, '0')}:&#36;{String(i % 60).padStart(2, '0')}Z&#96;,
      }) + '&#92;n'
    );
  }
  return list;
}

const TOTAL = 400;
const lines = buildEvents(TOTAL);
const batchSizes = [1, 10, 50, 200];

function measureCodec(name, compressFn, decompressFn, recordsPerBatch) {
  let rawBytes = 0;
  let compBytes = 0;
  let compMs = 0;
  let decompMs = 0;

  for (let i = 0; i &lt; lines.length; i += recordsPerBatch) {
    const payload = Buffer.from(lines.slice(i, i + recordsPerBatch).join(''), 'utf8');
    rawBytes += payload.length;

    const t0 = performance.now();
    const compressed = compressFn(payload);
    const t1 = performance.now();
    const restored = decompressFn(compressed);
    const t2 = performance.now();

    if (restored.length !== payload.length) throw new Error('Giải nén lệch kích thước!');
    compBytes += compressed.length;
    compMs += t1 - t0;
    decompMs += t2 - t1;
  }

  const savedPct = ((1 - compBytes / rawBytes) * 100).toFixed(1);
  return { name, rawBytes, compBytes, savedPct, compMs: compMs.toFixed(2), decompMs: decompMs.toFixed(2) };
}

console.log(&#96;Bộ dữ liệu: &#36;{TOTAL} bản ghi JSON sự kiện LabFlow (mỗi bản ghi ~&#36;{Buffer.byteLength(lines[0])} byte, tổng thô cố định &#36;{Buffer.byteLength(lines.join(''))} B)&#92;n&#96;);

for (const n of batchSizes) {
  console.log(&#96;--- Kích thước lô: &#36;{n} bản ghi / lô (&#36;{TOTAL / n} lô tổng cộng) ---&#96;);
  const rows = [
    measureCodec('none', (b) =&gt; b, (b) =&gt; b, n),
    measureCodec('gzip', (b) =&gt; zlib.gzipSync(b), (b) =&gt; zlib.gunzipSync(b), n),
  ];
  if (hasZstd) {
    rows.push(measureCodec('zstd', (b) =&gt; zlib.zstdCompressSync(b), (b) =&gt; zlib.zstdDecompressSync(b), n));
  }
  for (const r of rows) {
    console.log(
      &#96;  &#36;{r.name.padEnd(4)} | thô=&#36;{String(r.rawBytes).padStart(6)} B -&gt; nén=&#36;{String(r.compBytes).padStart(6)} B &#96; +
      &#96;(giảm &#36;{r.savedPct.padStart(5)}%) | nén=&#36;{r.compMs.padStart(5)} ms | giải nén=&#36;{r.decompMs.padStart(5)} ms&#96;
    );
  }
  console.log('');
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: Đo thật nén theo LÔ (batch-level compression) với node:zlib ===

Môi trường chạy: Node v26.8.1 (darwin arm64) | zstd sẵn có: CÓ

Bộ dữ liệu: 400 bản ghi JSON sự kiện LabFlow (mỗi bản ghi ~259 byte, tổng thô cố định 103500 B)

--- Kích thước lô: 1 bản ghi / lô (400 lô tổng cộng) ---
  none | thô=103500 B -&gt; nén=103500 B (giảm   0.0%) | nén= 0.04 ms | giải nén= 0.06 ms
  gzip | thô=103500 B -&gt; nén= 89511 B (giảm  13.5%) | nén= 9.03 ms | giải nén= 2.91 ms
  zstd | thô=103500 B -&gt; nén= 87434 B (giảm  15.5%) | nén= 3.70 ms | giải nén= 3.00 ms

--- Kích thước lô: 10 bản ghi / lô (40 lô tổng cộng) ---
  none | thô=103500 B -&gt; nén=103500 B (giảm   0.0%) | nén= 1.66 ms | giải nén= 0.01 ms
  gzip | thô=103500 B -&gt; nén= 16763 B (giảm  83.8%) | nén= 1.02 ms | giải nén= 0.27 ms
  zstd | thô=103500 B -&gt; nén= 16051 B (giảm  84.5%) | nén= 0.44 ms | giải nén= 0.25 ms

--- Kích thước lô: 50 bản ghi / lô (8 lô tổng cộng) ---
  none | thô=103500 B -&gt; nén=103500 B (giảm   0.0%) | nén= 0.00 ms | giải nén= 0.00 ms
  gzip | thô=103500 B -&gt; nén=  8451 B (giảm  91.8%) | nén= 0.44 ms | giải nén= 0.07 ms
  zstd | thô=103500 B -&gt; nén=  7110 B (giảm  93.1%) | nén= 0.14 ms | giải nén= 0.07 ms

--- Kích thước lô: 200 bản ghi / lô (2 lô tổng cộng) ---
  none | thô=103500 B -&gt; nén=103500 B (giảm   0.0%) | nén= 0.00 ms | giải nén= 0.00 ms
  gzip | thô=103500 B -&gt; nén=  6359 B (giảm  93.9%) | nén= 0.34 ms | giải nén= 0.08 ms
  zstd | thô=103500 B -&gt; nén=  3913 B (giảm  96.2%) | nén= 0.09 ms | giải nén= 0.05 ms</div>

<p>Look at that real measurement on <code>103,500 B</code> of LabFlow JSON events — it tells the whole story in four numbers:</p>
<ul>
  <li>At <strong>1 record/batch</strong>, <code>gzip</code> saved only <code>13.5%</code> while burning <code>9.03 ms</code> of CPU; <code>zstd</code> saved <code>15.5%</code> in <code>3.70 ms</code>.</li>
  <li>Jump to just <strong>10 records/batch</strong> and compression jumps from ~<code>15%</code> to <strong><code>84.5%</code></strong> (<code>103,500 B → 16,051 B</code>), while CPU time actually <em>dropped</em> sharply (<code>3.70 ms → 0.44 ms</code>) because the compressor initialized its dictionary 40 times instead of 400!</li>
  <li>At <strong>200 records/batch</strong>, <code>zstd</code> shrank <code>103,500 B</code> down to <strong><code>3,913 B</code> (96.2% smaller)</strong> in <code>0.09 ms</code> — beating <code>gzip</code> (<code>6,359 B</code> in <code>0.34 ms</code>) on <em>both</em> size and speed! (Note: real-world events with high-entropy text or binary payloads will compress less than structured telemetry JSON, so always benchmark on your own payload — and once you switch from verbose JSON to Avro/Protobuf in <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>, the raw payload is already smaller before batch compression!)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Setting <code>compression.type=gzip</code> on the Topic while Producers send <code>lz4</code> (or leaving <code>linger.ms=0</code> with compression enabled).</strong> Two silent performance killers: (1) Whenever topic-level <code>compression.type</code> differs from the Producer's codec (anything other than the broker default <code>producer</code>), the broker must decompress every incoming batch and recompress it into the topic's codec — burning broker CPU across all partitions! Keep topics at <code>compression.type=producer</code> and choose the codec on the Producer side. (2) Turning on compression without batching (1 record per batch) wastes CPU for almost zero size savings, as Demo 3 just proved.</p></div>

<h3>4. Tuning profiles, Java profile auditor (JDK 21), and real Java / Node.js Producer code</h3>
<p>Before writing production configs, pick a clear profile based on your workload rather than guessing random numbers:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Latency-sensitive API (LabFlow bookings)</div><div class="lz-nsub"><code>enable.idempotence=true</code>, <code>acks=all</code>, <code>batch.size=16384</code> (16 KiB), <code>linger.ms=5</code> (Kafka 4.0 default), <code>compression.type=lz4</code>. Low tail latency with clean deduplication.</div></div></div>
  <div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">High-throughput telemetry (LabFlow IoT sensors)</div><div class="lz-nsub"><code>enable.idempotence=true</code>, <code>batch.size=65536</code> (64 KiB), <code>linger.ms=20</code>, <code>compression.type=zstd</code> (or <code>lz4</code> if Producer CPU is tight). Cuts network requests &amp; disk footprint sharply.</div></div></div>
  <div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Already-compressed blobs</div><div class="lz-nsub">Keep <code>compression.type=none</code> (do not waste CPU re-compressing JPEG/MP4/PDF bytes; better yet, store large files in object storage like Cloudflare R2 and publish only the metadata URL to Kafka!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Cross-restart / financial safety</div><div class="lz-nsub">Idempotent Producer alone stops at a single session — combine it with Idempotent Consumers (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>), Transactions (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>), or Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>).</div></div></div>
</div>

<p><strong>Run Demo 4 (pure Java on OpenJDK 21)</strong> to audit five Producer tuning profiles against idempotence constraints, partition-memory budgets (<code>partitions × batch.size × 2</code> vs <code>buffer.memory</code>), topic recompression mismatches, and latency traps:</p>

<pre><code class="language-java"><span class="tok-comment">// chay/kafka-2-4-idempotent-batch/04-mo-phong-java-batch-profile.java</span>
<span class="tok-comment">// Simulation: Producer profile auditor (idempotence + batching + compression + topic match)</span>
<span class="tok-comment">// Run: java chay/kafka-2-4-idempotent-batch/04-mo-phong-java-batch-profile.java</span>

import java.util.*;

public class BatchProfileAuditor {
  record Profile(
      String name,
      String acks,
      boolean enableIdempotence,
      int maxInFlight,
      int batchSizeBytes,
      int lingerMs,
      String producerCompression,
      String topicCompression, <span class="tok-comment">// "producer" is the recommended Kafka broker default</span>
      long bufferMemoryBytes,
      int partitions,
      int maxRequestSizeBytes,
      boolean latencySensitiveApi
  ) {}

  static List&lt;String&gt; audit(Profile p) {
    List&lt;String&gt; notes = new ArrayList&lt;&gt;();

    <span class="tok-comment">// 1. Hard constraints of enable.idempotence=true</span>
    if (p.enableIdempotence) {
      if (!"all".equals(p.acks) &amp;&amp; !"-1".equals(p.acks)) {
        notes.add("CONFIG_EXCEPTION: enable.idempotence=true bắt buộc acks=all (-1), đang đặt acks=" + p.acks);
      }
      if (p.maxInFlight &gt; 5 || p.maxInFlight &lt; 1) {
        notes.add("CONFIG_EXCEPTION: enable.idempotence=true bắt buộc max.in.flight.requests.per.connection trong 1..5, đang đặt " + p.maxInFlight);
      }
    }

    <span class="tok-comment">// 2. batch.size vs max.request.size and buffer.memory</span>
    if (p.batchSizeBytes &gt; p.maxRequestSizeBytes) {
      notes.add("WARN: batch.size (" + p.batchSizeBytes + " B) &gt; max.request.size (" + p.maxRequestSizeBytes + " B) -&gt; lô không bao giờ đạt trần cấu hình.");
    }
    long activeMemoryBytes = (long) p.batchSizeBytes * p.partitions * 2L;
    if (activeMemoryBytes &gt; p.bufferMemoryBytes) {
      notes.add("WARN: " + p.partitions + " partition × 2 lô × " + (p.batchSizeBytes / 1024)
          + " KiB = " + (activeMemoryBytes / 1024) + " KiB &gt; buffer.memory ("
          + (p.bufferMemoryBytes / 1024) + " KiB) -&gt; nguy cơ send() bị chặn chờ max.block.ms!");
    }

    <span class="tok-comment">// 3. Compression mismatch between Producer and Topic -&gt; Broker recompression!</span>
    if (!"producer".equals(p.topicCompression) &amp;&amp; !p.topicCompression.equals(p.producerCompression)) {
      notes.add("WARN: LỆCH NÉN — Producer gửi '" + p.producerCompression + "' nhưng Topic ép '"
          + p.topicCompression + "' -&gt; Broker phải giải nén + nén lại MỌI lô (tốn CPU broker)!");
    }

    <span class="tok-comment">// 4. Compression on with linger.ms=0 -&gt; tiny batches</span>
    if (!"none".equals(p.producerCompression) &amp;&amp; p.lingerMs == 0) {
      notes.add("WARN: Bật nén '" + p.producerCompression + "' nhưng linger.ms=0 -&gt; khi tải vừa/nhẹ lô chỉ 1-2 bản ghi, tỷ lệ nén thấp.");
    }

    <span class="tok-comment">// 5. Latency-sensitive API with huge linger.ms</span>
    if (p.latencySensitiveApi &amp;&amp; p.lingerMs &gt; 50) {
      notes.add("WARN: API trực tuyến nhạy độ trễ đặt linger.ms=" + p.lingerMs
          + " ms -&gt; cộng thẳng vào độ trễ phản hồi người dùng.");
    }

    return notes;
  }

  public static void main(String[] args) {
    System.out.println("[MÔ PHỎNG — không phải Kafka thật]");
    System.out.println("=== Demo 4 (Java JDK 21): Kiểm định 5 hồ sơ Idempotence + Batching + Compression ===&#92;n");

    List&lt;Profile&gt; list = List.of(
        new Profile(
            "1) LabFlow Booking API (nhạy độ trễ, mặc định Kafka 4.x + lz4)",
            "all", true, 5, 16 * 1024, 5, "lz4", "producer",
            32L * 1024 * 1024, 6, 1024 * 1024, true),
        new Profile(
            "2) LabFlow IoT Telemetry (thông lượng cao, gom lô 64 KiB + zstd)",
            "all", true, 5, 64 * 1024, 20, "zstd", "producer",
            64L * 1024 * 1024, 12, 1024 * 1024, false),
        new Profile(
            "3) Bẫy: Producer nén lz4 nhưng Topic ép compression.type=gzip",
            "all", true, 5, 32 * 1024, 10, "lz4", "gzip",
            32L * 1024 * 1024, 6, 1024 * 1024, false),
        new Profile(
            "4) Bẫy: 200 partition × batch.size=256 KiB nhưng buffer.memory=32 MiB",
            "all", true, 5, 256 * 1024, 15, "lz4", "producer",
            32L * 1024 * 1024, 200, 1024 * 1024, false),
        new Profile(
            "5) Bẫy: Bật idempotence=true nhưng nâng max.in.flight=8 &amp; API linger=200ms",
            "all", true, 8, 32 * 1024, 200, "zstd", "producer",
            32L * 1024 * 1024, 6, 1024 * 1024, true)
    );

    int ok = 0, err = 0, warn = 0;
    for (Profile p : list) {
      List&lt;String&gt; issues = audit(p);
      boolean hasErr = issues.stream().anyMatch(s -&gt; s.startsWith("CONFIG_EXCEPTION"));
      String status = hasErr ? "LỖI KHỞI TẠO" : (issues.isEmpty() ? "ĐẠT CHUẨN" : "CẢNH BÁO");
      if (hasErr) err++; else if (issues.isEmpty()) ok++; else warn++;

      System.out.println("[" + status + "] " + p.name);
      System.out.println("  idempotence=" + p.enableIdempotence + ", acks=" + p.acks
          + ", max.in.flight=" + p.maxInFlight + ", batch.size=" + (p.batchSizeBytes / 1024) + " KiB"
          + ", linger.ms=" + p.lingerMs + ", codec=" + p.producerCompression + " (topic=" + p.topicCompression + ")");
      if (issues.isEmpty()) {
        System.out.println("  -&gt; Hợp lệ, không recompression, cân bằng tốt độ trễ / băng thông / RAM.");
      } else {
        for (String msg : issues) System.out.println("  -&gt; " + msg);
      }
      System.out.println();
    }

    System.out.println("Tổng kết: ĐẠT=" + ok + " | LỖI KHỞI TẠO=" + err + " | CẢNH BÁO=" + warn);
  }
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 4 (Java JDK 21): Kiểm định 5 hồ sơ Idempotence + Batching + Compression ===

[ĐẠT CHUẨN] 1) LabFlow Booking API (nhạy độ trễ, mặc định Kafka 4.x + lz4)
  idempotence=true, acks=all, max.in.flight=5, batch.size=16 KiB, linger.ms=5, codec=lz4 (topic=producer)
  -&gt; Hợp lệ, không recompression, cân bằng tốt độ trễ / băng thông / RAM.

[ĐẠT CHUẨN] 2) LabFlow IoT Telemetry (thông lượng cao, gom lô 64 KiB + zstd)
  idempotence=true, acks=all, max.in.flight=5, batch.size=64 KiB, linger.ms=20, codec=zstd (topic=producer)
  -&gt; Hợp lệ, không recompression, cân bằng tốt độ trễ / băng thông / RAM.

[CẢNH BÁO] 3) Bẫy: Producer nén lz4 nhưng Topic ép compression.type=gzip
  idempotence=true, acks=all, max.in.flight=5, batch.size=32 KiB, linger.ms=10, codec=lz4 (topic=gzip)
  -&gt; WARN: LỆCH NÉN — Producer gửi 'lz4' nhưng Topic ép 'gzip' -&gt; Broker phải giải nén + nén lại MỌI lô (tốn CPU broker)!

[CẢNH BÁO] 4) Bẫy: 200 partition × batch.size=256 KiB nhưng buffer.memory=32 MiB
  idempotence=true, acks=all, max.in.flight=5, batch.size=256 KiB, linger.ms=15, codec=lz4 (topic=producer)
  -&gt; WARN: 200 partition × 2 lô × 256 KiB = 102400 KiB &gt; buffer.memory (32768 KiB) -&gt; nguy cơ send() bị chặn chờ max.block.ms!

[LỖI KHỞI TẠO] 5) Bẫy: Bật idempotence=true nhưng nâng max.in.flight=8 &amp; API linger=200ms
  idempotence=true, acks=all, max.in.flight=8, batch.size=32 KiB, linger.ms=200, codec=zstd (topic=producer)
  -&gt; CONFIG_EXCEPTION: enable.idempotence=true bắt buộc max.in.flight.requests.per.connection trong 1..5, đang đặt 8
  -&gt; WARN: API trực tuyến nhạy độ trễ đặt linger.ms=200 ms -&gt; cộng thẳng vào độ trễ phản hồi người dùng.

Tổng kết: ĐẠT=2 | LỖI KHỞI TẠO=1 | CẢNH BÁO=2</div>

<p>Now let's put those exact settings into real Broker CLI commands and real Java / Spring Boot / Node.js Producers. <em>(The CLI command and client snippets below are not executed inside this lesson — they require a running Kafka broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>; equivalent mechanics were verified in Demos 1–4 above.)</em></p>

<p><strong>Broker / Topic side — keep <code>compression.type=producer</code> so brokers never recompress:</strong></p>
<pre><code class="language-bash"><span class="tok-comment"># Not run in this lesson — requires a running Kafka broker (Lesson 0.2)</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create --topic labflow.iot.telemetry --partitions 6 --replication-factor 1 --config compression.type=producer</code></pre>

<p><strong>Real Java <code>KafkaProducer</code> (high-throughput LabFlow IoT telemetry profile with <code>zstd</code> + 64 KiB batch + 20 ms linger):</strong></p>
<pre><code class="language-java"><span class="tok-comment">// Not run in this lesson — requires a Kafka broker (Lesson 0.2) and kafka-clients dependency</span>
import org.apache.kafka.clients.producer.*;
import org.apache.kafka.common.serialization.StringSerializer;
import java.util.Properties;

Properties props = new Properties();
props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());

<span class="tok-comment">// Idempotence (explicit even though default since Kafka 3.0 / 4.x)</span>
props.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, true);
props.put(ProducerConfig.ACKS_CONFIG, "all");
props.put(ProducerConfig.MAX_IN_FLIGHT_REQUESTS_PER_CONNECTION, 5);

<span class="tok-comment">// Batching + Zstandard compression (tuned for high-throughput JSON telemetry)</span>
props.put(ProducerConfig.BATCH_SIZE_CONFIG, 65_536);       <span class="tok-comment">// 64 KiB upper bound per partition</span>
props.put(ProducerConfig.LINGER_MS_CONFIG, 20);            <span class="tok-comment">// wait up to 20 ms to fill a batch</span>
props.put(ProducerConfig.COMPRESSION_TYPE_CONFIG, "zstd"); <span class="tok-comment">// or "lz4" for lower Producer CPU</span>
props.put(ProducerConfig.BUFFER_MEMORY_CONFIG, 67_108_864L); <span class="tok-comment">// 64 MiB shared accumulator pool</span>

try (KafkaProducer&lt;String, String&gt; producer = new KafkaProducer&lt;&gt;(props)) {
  <span class="tok-comment">// Asynchronous send() inside loop so RecordAccumulator can actually form batches!</span>
  for (int i = 0; i &lt; 200; i++) {
    String key = "LAB-IOT-0" + (i % 4 + 1);
    String val = "{&#92;"sensorSeq&#92;":" + i + ",&#92;"tempC&#92;":24.3}";
    producer.send(new ProducerRecord&lt;&gt;("labflow.iot.telemetry", key, val), (meta, err) -&gt; {
      if (err != null) System.err.println("Send failed: " + err.getMessage());
    });
  }
  producer.flush(); <span class="tok-comment">// wait for all queued batches to complete before closing</span>
}</code></pre>

<p><strong>Real Spring Boot <code>application.yml</code> (Spring for Apache Kafka — covered in full in <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>):</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># Not run in this lesson — Spring Boot configuration for Spring for Apache Kafka</span>
spring:
  kafka:
    bootstrap-servers: localhost:9092
    producer:
      acks: all
      batch-size: 65536
      compression-type: lz4
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.apache.kafka.common.serialization.StringSerializer
      properties:
        enable.idempotence: true
        linger.ms: 10
        max.in.flight.requests.per.connection: 5</code></pre>

<p><strong>Real Node.js Producer — crucial difference between <code>KafkaJS</code> and Java / <code>librdkafka</code>!</strong> Unlike Java's <code>KafkaProducer</code>, <code>KafkaJS</code> does <strong>not</strong> run a background <code>RecordAccumulator</code> with <code>linger.ms</code> and <code>batch.size</code>: each call to <code>producer.send()</code> sends the array you pass in <code>messages</code> as one request! That means in <code>KafkaJS</code>, <strong>batching is explicit in your application code</strong> (pass many items in <code>messages</code> or call <code>producer.sendBatch()</code>). Moreover, <code>KafkaJS</code> ships <code>CompressionTypes.GZIP</code> built-in, while <code>LZ4</code>, <code>Snappy</code>, and <code>ZSTD</code> require registering external codec packages (verify current codec support and project maintenance activity on GitHub/npm before choosing). If your Node.js service needs native <code>RecordAccumulator</code> batching (<code>linger.ms</code>, <code>batch.size</code>), native <code>lz4</code>/<code>zstd</code>, and C-speed <code>librdkafka</code> idempotence, evaluate <code>@confluentinc/kafka-javascript</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a> — remembering to set <code>enable.idempotence: true</code> explicitly since <code>librdkafka</code> defaults it to <code>false</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Not run in this lesson — requires a Kafka broker (Lesson 0.2) and kafkajs installed</span>
import { Kafka, Partitioners, CompressionTypes } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-iot-ingestor', brokers: ['localhost:9092'] });
const producer = kafka.producer({
  createPartitioner: Partitioners.DefaultPartitioner,
  idempotent: true,        <span class="tok-comment">// experimental in KafkaJS — check kafka.js.org</span>
  maxInFlightRequests: 1,  <span class="tok-comment">// recommended with KafkaJS idempotent mode</span>
});

await producer.connect();
try {
  <span class="tok-comment">// Explicit batching in KafkaJS: send 50 events in ONE request + compress the whole batch</span>
  const batchMessages = Array.from({ length: 50 }, (_, i) =&gt; ({
    key: &#96;LAB-IOT-0&#36;{(i % 4) + 1}&#96;,
    value: JSON.stringify({ sensorSeq: i, tempC: 24.3, recordedAt: new Date().toISOString() }),
  }));

  await producer.send({
    topic: 'labflow.iot.telemetry',
    acks: -1,                         <span class="tok-comment">// -1 = all ISR</span>
    compression: CompressionTypes.GZIP, <span class="tok-comment">// built-in; LZ4/Snappy/ZSTD need external codecs in KafkaJS</span>
    messages: batchMessages,
  });
} finally {
  await producer.disconnect();
}</code></pre>

<div class="note-ct"><strong>Connecting to <code>cuongthai.com</code>:</strong> On a single 6 GB RAM VPS where disk space and bandwidth matter (and where media files live on Cloudflare R2 instead of bloating the database), two lessons apply directly: (1) never push raw megabyte images or PDFs into Kafka — put blobs on R2 and send compact metadata events compressed with <code>lz4</code>/<code>zstd</code>; (2) recall the real 19–20/08/2026 desktop release incident on <code>cuongthai.com</code>, where multiple concurrent release sessions caused 11 version bumps and double-built a release because each session had no shared dedup guard — the exact same class of cross-session duplication you just reproduced in Demo 1 Scenario C when a restarted Producer received a new PID!</div>

<h3>5. "What if…" scenarios, real-world evidence, and the attacker's angle</h3>
<ul>
  <li><strong>What if a single Producer record is larger than <code>batch.size</code> (e.g., a 30 KiB JSON event when <code>batch.size=16 KiB</code>)?</strong> Kafka does <em>not</em> drop or split that record. Instead, the <code>RecordAccumulator</code> allocates a dedicated one-off buffer for that oversized record and sends it immediately (unbatched), provided it stays under <code>max.request.size</code> and broker <code>message.max.bytes</code>. If most of your events are 25–30 KiB, raise <code>batch.size</code> (e.g., <code>131072</code> = 128 KiB) so multiple records can actually batch and compress together.</li>
  <li><strong>What if a Producer sets <code>linger.ms=100</code> ms on a low-traffic topic that receives 1 event per second?</strong> Every single event waits the full <code>100</code> ms before leaving the Producer, yet the batch still contains only 1 event! Tuning <code>linger.ms</code> only pays off when multiple records actually arrive for the same partition within that window.</li>
  <li><strong>What if you enable <code>enable.idempotence=true</code> and keep <code>max.in.flight.requests.per.connection=5</code> — is ordering STILL guaranteed during retries?</strong> Yes! As Demo 1 Scenario B proved, the broker tracks the 5-batch sliding window per <code>(PID, partition)</code> and rejects any out-of-order batch with <code>OutOfOrderSequenceException</code> until the missing lower sequence number succeeds. You get both high throughput (pipelining up to 5 requests) and strict per-partition ordering.</li>
  <li><strong>What if your team compresses batches with <code>zstd</code> on the Producer — do Consumers need any special configuration to read them?</strong> No! Each batch header records its compression codec. The Kafka Consumer client automatically detects the codec (<code>gzip</code>, <code>snappy</code>, <code>lz4</code>, <code>zstd</code>) and decompresses transparently — provided the consumer's client library supports that codec (built into Java <code>kafka-clients</code>; in Node.js <code>KafkaJS</code>, you must register the matching codec on the consumer side too!).</li>
</ul>

<p><strong>Real-world evidence (official sources):</strong></p>
<ul>
  <li><strong>Confluent Engineering Blog (2017) — <em>"Exactly-once Semantics Are Possible: Here's How Apache Kafka Does It"</em>:</strong> Details how Apache Kafka 0.11 introduced the Idempotent Producer (<code>PID + Sequence Number</code> per partition) as the foundational building block before layering transactions on top — explaining why broker-side sequence tracking adds minimal overhead while eliminating network-retry duplicates.</li>
  <li><strong>Apache Kafka Documentation (KIP-679, KIP-480/KIP-794, KIP-1030):</strong> Tracks the exact evolution of Producer defaults in modern Kafka: 3.0 enabled <code>acks=all</code> + <code>enable.idempotence=true</code> by default; 2.4 and 3.3 introduced the Sticky Partitioner so unkeyed records fill batches faster instead of scattering 1-record batches across every partition; and <strong>4.0 (2025)</strong> raised default <code>linger.ms</code> from <code>0</code> to <code>5</code> ms so real workloads benefit from batching out of the box.</li>
  <li><strong>Cloudflare Engineering Blog (19/07/2022) — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>:</strong> Describes operating 14 Kafka clusters (~330 nodes across multiple data centers) since 2014 processing over a trillion messages with one Protobuf schema per topic. <em>(Lesson takeaway, not a direct Cloudflare claim: at that scale across data centers, compact serialization combined with batching and compression is what keeps network links and broker disks affordable.)</em></li>
</ul>

<div class="callout danger"><p><strong>Attacker's angle (hypothetical scenarios — Compression Bomb &amp; Application-Layer Replay Bypass):</strong><br>(1) <em>Compression bomb / high-entropy flood:</em> Suppose an exposed ingestion API accepts HTTP requests with <code>Content-Encoding: gzip</code> and checks only the compressed request size (<code>Content-Length</code>) <strong>before</strong> decompressing, then forwards the payload into Kafka with a generous <code>max.request.size</code>. An attacker sends a tiny gzipped payload that slips past the wire-size check and balloons massively in RAM once decompressed (crashing the API or downstream Consumers); <em>or</em> floods random incompressible bytes to exhaust <code>buffer.memory</code> and stall legitimate writes via <code>max.block.ms</code>.<br>(2) <em>Misplaced trust in <code>enable.idempotence=true</code> against replay attacks:</em> A developer assumes Kafka's idempotent Producer prevents duplicate payment or voucher claims. An attacker simply replays the HTTP POST request twice: the API invokes <code>producer.send()</code> twice, assigning two valid, distinct sequence numbers (<code>seq=10</code> and <code>seq=11</code>) — so Kafka happily accepts both!<br><strong>How to defend:</strong> Enforce strict payload size limits <strong>after decompression</strong> (streaming gunzip with a hard byte cap) at the API boundary before calling <code>send()</code>; enforce sensible <code>max.request.size</code> and broker <code>message.max.bytes</code>; apply authentication, rate limits, and HTTP <code>Idempotency-Key</code> at the API edge (<a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API 5.1</a>); enforce business-key deduplication in Consumers (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>); and isolate noisy tenants with Kafka ACLs and client quotas (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</p></div>

<h3>How teams do this in production</h3>
<ul>
  <li><strong>Standardize on <code>compression.type=producer</code> on every topic via Terraform / GitOps:</strong> Platform teams lock topic-level compression to <code>producer</code> in Infrastructure-as-Code templates so brokers never waste CPU recompressing batches, while application teams pick <code>lz4</code> (default general-purpose) or <code>zstd</code> (bandwidth/storage-heavy streams).</li>
  <li><strong>Track batching health metrics on Producer dashboards:</strong> Teams alert and tune using four built-in JMX/Prometheus metrics (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>, <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>): <code>batch-size-avg</code> (if tiny, you are not batching!), <code>records-per-request-avg</code>, <code>compression-rate-avg</code> (values close to <code>1.0</code> mean compression is barely helping), and <code>bufferpool-wait-time-ns-total</code> (which replaced the legacy <code>bufferpool-wait-time-total</code> removed in Kafka 4.0 — nonzero spikes warn that <code>buffer.memory</code> is saturating and blocking <code>send()</code>!).</li>
  <li><strong>Benchmark codecs on real staging payloads before switching:</strong> Instead of copying blog defaults blindly, engineers replay 10 minutes of real production-like payloads in staging comparing <code>none</code> vs <code>lz4</code> vs <code>zstd</code> across Producer CPU, Broker disk growth, and Consumer p99 latency.</li>
  <li><strong>Run integration tests with Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) verifying end-to-end codec compatibility:</strong> Especially in polyglot teams (Java Producer + Node.js Consumer), CI verifies that every Consumer service actually decodes the Producer's chosen codec (e.g. catching missing <code>zstd</code>/<code>lz4</code> codecs in <code>KafkaJS</code> before deploy!).</li>
  <li><strong>Document event contracts &amp; size limits per topic:</strong> Every topic owner documents maximum message size, expected codec, and whether events carry business idempotency IDs so downstream teams know what guarantees exist.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher: "How does Kafka's idempotent Producer (<code>enable.idempotence=true</code>) prevent duplicate messages when retrying?"</strong><br>
  <em>Concise model answer:</em> When the Producer starts, the broker assigns it a unique <strong>Producer ID (PID)</strong> and <strong>Epoch</strong>. For each <code>(topic, partition)</code>, the Producer assigns monotonically increasing <strong>Sequence Numbers</strong> per record starting at <code>0</code> (stamping <code>baseSequence</code> on each batch header; the next batch starts at <code>baseSequence + record count</code>). The partition leader tracks the last 5 batches per PID: if a retried batch arrives matching a cached entry, the broker skips appending it and returns the original ACK/offset.<br>
  <em>Follow-up "why" question:</em> "Why must <code>max.in.flight.requests.per.connection</code> be <code>&lt;= 5</code> when idempotence is enabled?" → Because the broker maintains a bounded in-memory deduplication window of the 5 most recent batches per <code>(PID, partition)</code>; allowing more than 5 unacknowledged batches in flight would overflow that window.<br>
  <em>Common mistake:</em> Saying "Kafka deduplicates by comparing message payload/key" — Kafka never hashes your business payload; it checks strictly <code>(PID, Epoch, SequenceNumber)</code>.</li>

  <li><strong>Junior: "Explain the relationship between <code>batch.size</code> and <code>linger.ms</code>. If I set <code>batch.size=64 KiB</code> and <code>linger.ms=20 ms</code>, does a Producer always wait 20 ms?"</strong><br>
  <em>Concise model answer:</em> No — Kafka uses an <strong>OR</strong> rule per partition inside <code>RecordAccumulator</code>. A batch is flushed as soon as <strong>either</strong> it reaches <code>batch.size</code> (64 KiB) <strong>or</strong> it has waited <code>linger.ms</code> (20 ms), whichever happens first. Under heavy traffic batches fill up in a few milliseconds and leave early (as seen in Demo 2 Profile 3); under light traffic they wait up to 20 ms so records can still coalesce.<br>
  <em>Follow-up "why" question:</em> "Why did Kafka 4.0 change the default <code>linger.ms</code> from <code>0</code> to <code>5</code> ms?" → Because <code>linger.ms=0</code> often flushed 1-record batches under moderate load, wasting network requests and ruining compression ratios; waiting up to 5 ms dramatically improves batching with negligible latency impact.<br>
  <em>Common mistake:</em> Treating <code>batch.size</code> as a hard minimum ("wait until 64 KiB arrives") or forgetting that calling synchronous <code>send().get()</code> inside a loop completely disables batching.</li>

  <li><strong>1–2 years experience: "You enabled <code>compression.type=zstd</code> on a Kafka Producer, yet network traffic barely dropped and Producer CPU went up. What are the two most likely causes?"</strong><br>
  <em>Concise model answer:</em> First, <strong>batching isn't happening</strong> — either <code>linger.ms=0</code> on moderate traffic, or the application awaits each <code>send()</code> synchronously so every batch holds only 1 small record (Demo 3 showed <code>zstd</code> saves only ~15% at 1 record/batch vs &gt;93% at 50+ records/batch!). Second, the payload may already be compressed or high-entropy binary data (images, encrypted blobs). Bonus check on the broker side: verify the topic has <code>compression.type=producer</code> so brokers aren't burning CPU recompressing batches.<br>
  <em>Follow-up "why" question:</em> "When would you pick <code>lz4</code> over <code>zstd</code>?" → When Producer/Consumer CPU is the bottleneck or tail latency must stay minimal, because <code>lz4</code> is exceptionally fast at both compression and decompression while still delivering solid size reduction; <code>zstd</code> shines when network bandwidth (cross-AZ egress) or long-term broker disk retention dominates cost.<br>
  <em>Common mistake:</em> Enabling compression on the topic with a different codec than the Producer, accidentally triggering broker-side decompression + recompression on every batch.</li>

  <li><strong>3+ years experience: "Your payment service uses Kafka 4.x defaults (<code>acks=all</code>, <code>enable.idempotence=true</code>), yet finance reports duplicate charges after a Kubernetes pod OOM-killed mid-request. How did duplicates enter Kafka, and how do you fix the architecture?"</strong><br>
  <em>Concise model answer:</em> <code>enable.idempotence=true</code> only deduplicates retries <strong>within a single Producer session (one PID)</strong>. When the pod OOM-killed right after the broker appended the event (before the app recorded completion), the restarted pod received a brand-new <code>PID</code> (and <code>seq=0</code>) and re-emitted the payment event — which the broker accepted as a brand-new record (Demo 1 Scenario C). Fixing this requires end-to-end protection: (1) include a deterministic business <code>eventId</code> / <code>paymentId</code> in the event and enforce idempotent processing with a <code>UNIQUE</code> constraint in the Consumer's database (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>); (2) for atomic DB-write + event-publish on the Producer side, use the <strong>Transactional Outbox</strong> pattern (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>); and (3) for pure Kafka-to-Kafka pipelines, use Kafka Transactions with a stable <code>transactional.id</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>).<br>
  <em>Follow-up "why" question:</em> "Can Kafka Transactions alone prevent duplicate charges when calling an external payment gateway like Stripe or VNPay?" → No! Kafka transactions only atomically cover Kafka topics and consumer offsets; external side effects still require an idempotency key with the payment provider plus idempotent consumer state.<br>
  <em>Common mistake:</em> Claiming "just turn on <code>enable.idempotence=true</code> or set <code>max.in.flight=1</code>" — neither solves cross-restart Producer duplicates!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run all four simulations on your machine (<code>node chay/kafka-2-4-idempotent-batch/01-mo-phong-idempotent-pid-seq.mjs</code>, <code>02-mo-phong-batching-linger.mjs</code>, <code>03-mo-phong-nen-theo-lo.mjs</code>, and <code>java chay/kafka-2-4-idempotent-batch/04-mo-phong-java-batch-profile.java</code>) and verify every count against the explanation above.</li>
  <li><strong>Experiment 1 (Overflowing the 5-batch dedup window):</strong> Make a copy of <code>01-mo-phong-idempotent-pid-seq.mjs</code>. Scenario A already ends after <code>seq=2</code>, so append <code>5</code> more batches (<code>seq=3..7</code>), then replay <code>seq=1</code> again. Watch what happens once <code>seq=1</code> falls out of the <code>MAX_IN_FLIGHT_WINDOW = 5</code> cache: the broker <strong>rejects it with <code>OutOfOrderSequenceException</code> and does NOT append any new line to <code>partA.log</code></strong> (unlike an in-window retry which gets <code>DUPLICATE_ACK</code>) — proving why Kafka requires <code>max.in.flight.requests.per.connection &lt;= 5</code>.</li>
  <li><strong>Experiment 2 (Break <code>buffer.memory</code> under slow broker drain):</strong> Make a copy of <code>02-mo-phong-batching-linger.mjs</code>. In Part B, lower <code>drainRateKbPerSec</code> from <code>10</code> to <code>5</code> and find the smallest <code>bufferMemoryKb</code> (with <code>maxBlockMs = 500</code>) that still keeps <code>timeoutErrors === 0</code> across the 4-second burst.</li>
  <li><strong>Experiment 3 (When compression HURTS — incompressible random bytes):</strong> Make a copy of <code>03-mo-phong-nen-theo-lo.mjs</code> and add <code>import crypto from 'node:crypto';</code>. Update <code>buildEvents()</code> to push raw binary <code>Buffer</code> items with <code>crypto.randomBytes(256)</code> (do <strong>not</strong> convert to <code>base64</code> — base64 packs only 6 bits per character, so <code>zlib</code> still shrinks it by ~25%!), update <code>measureCodec()</code> to combine batches via <code>Buffer.concat(lines.slice(i, i + recordsPerBatch))</code> instead of <code>.join('')</code>, and update the dataset summary line to use <code>lines[0].length</code> and <code>Buffer.concat(lines).length</code> instead of <code>Buffer.byteLength(...)</code>. Run it and observe <code>savedPct</code> drop near <code>0%</code> or negative (e.g. negative at 1 record/batch due to codec headers) while CPU time is still spent — proving why already-compressed binary payloads should use <code>compression.type=none</code>.</li>
</ol>
<p><strong>Done when:</strong> All four scripts run cleanly, replaying evicted <code>seq=1</code> in Experiment 1 is rejected with a sequence error while <code>partA.log</code> adds no extra line, you measure the exact minimum buffer needed in Experiment 2, and you see near-zero/negative compression savings on raw random <code>Buffer</code> bytes in Experiment 3 (ready for <a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2.5</a>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">enable.idempotence</span><span class="v">Producer flag (default <code>true</code> since Kafka 3.0 / 4.x) that prevents duplicate writes and out-of-order batches during network retries within one Producer session via <code>(PID, Epoch, Sequence)</code>.</span></div>
  <div class="kv"><span class="k">Producer ID (PID) &amp; Epoch</span><span class="v">Unique session identity assigned by a broker via <code>InitProducerId</code>; a restarted Producer receives a new PID, which is why idempotence does not span restarts.</span></div>
  <div class="kv"><span class="k">Sequence Number</span><span class="v">Monotonically increasing <strong>per-record</strong> counter for each <code>(PID, topic, partition)</code> (each batch header carries <code>baseSequence</code>, and the next batch starts at <code>baseSequence + record count</code>), checked against the broker's 5-batch sliding window to drop retry duplicates and reject gaps or evicted stale batches (<code>OutOfOrderSequenceException</code>).</span></div>
  <div class="kv"><span class="k">RecordAccumulator</span><span class="v">In-memory Producer staging buffer holding per-partition queues of batches waiting to be drained by the background <code>Sender</code> thread.</span></div>
  <div class="kv"><span class="k">batch.size</span><span class="v">Upper bound in bytes per partition batch (Kafka 4.x default: <code>16384</code> = 16 KiB); once full, the batch is marked ready immediately without waiting out <code>linger.ms</code>.</span></div>
  <div class="kv"><span class="k">linger.ms</span><span class="v">Maximum artificial delay (ms) the Producer waits for more records to join a batch before flushing (default <code>5</code> ms since Kafka 4.0, KIP-1030; previously <code>0</code>).</span></div>
  <div class="kv"><span class="k">buffer.memory</span><span class="v">Total RAM cap shared by all queued batches in <code>RecordAccumulator</code>; when exhausted, <code>send()</code> blocks up to <code>max.block.ms</code> before failing.</span></div>
  <div class="kv"><span class="k">compression.type</span><span class="v">Batch-level compression codec on the Producer (<code>none</code> default in Kafka 4.x, <code>lz4</code>, <code>snappy</code>, <code>zstd</code>, <code>gzip</code>); keep topics at <code>producer</code> to avoid broker recompression.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><code>enable.idempotence=true</code> (default since Kafka 3.0, paired with <code>acks=all</code> and <code>max.in.flight &lt;= 5</code> — set it explicitly so conflicting <code>acks</code>/<code>retries</code> overrides throw <code>ConfigException</code> instead of silently disabling idempotence with an <code>INFO</code> log) assigns a <code>PID + Epoch</code> and per-record <code>Sequence Number</code> per partition (<code>baseSequence</code> per batch), letting the broker silently deduplicate lost-ACK retries and enforce order inside a 5-batch sliding window.</li>
  <li>Producer idempotence is strictly <strong>single-session</strong>: a restarted Producer gets a new PID and can still emit business duplicates (Demo 1 Scenario C) — always pair it with Idempotent Consumers (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>) or Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>).</li>
  <li><code>RecordAccumulator</code> flushes each per-partition batch on an <strong>OR</strong> condition — <strong>full <code>batch.size</code> (16 KiB default) OR expired <code>linger.ms</code> (5 ms default since Kafka 4.0)</strong> — whichever arrives first. Never await every single <code>send()</code> in a loop or you destroy batching.</li>
  <li>Kafka compresses <strong>whole batches</strong>, not individual records: Demo 3 proved <code>zstd</code> jumped from <code>15.5%</code> reduction (1 record/batch) to <strong><code>96.2%</code> reduction</strong> (200 records/batch) while also running much faster per byte.</li>
  <li>Prefer <code>lz4</code> for general-purpose low-CPU workloads and <code>zstd</code> for high-volume JSON/telemetry/cross-AZ streams; keep topic <code>compression.type=producer</code> so brokers never burn CPU recompressing batches.</li>
  <li>In Node.js, remember <code>KafkaJS</code> does not run an automatic <code>linger.ms</code> accumulator (batch explicitly via <code>messages: [...]</code> / <code>sendBatch()</code> and watch codec support), whereas Java <code>kafka-clients</code> and <code>@confluentinc/kafka-javascript</code> (<code>librdkafka</code>) batch asynchronously in the background.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Producer Configs</span><span class="lc-sub">Authoritative reference for <code>enable.idempotence</code>, <code>batch.size</code>, <code>linger.ms</code>, <code>buffer.memory</code>, and <code>compression.type</code> defaults in Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Confluent Blog — Exactly-once Semantics Are Possible (2017)</span><span class="lc-sub">Deep architectural explanation of how Kafka 0.11 introduced PID, Epoch, and per-partition Sequence Numbers for the Idempotent Producer.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Producer Performance &amp; Tuning</span><span class="lc-sub">Practical guides on balancing latency, throughput, batch sizing, and compression codecs across production Kafka clusters.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation (Node.js)</span><span class="lc-sub">Reference for <code>producer.send()</code>, <code>producer.sendBatch()</code>, <code>CompressionTypes</code>, and external codec registration in Node.js.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka Client for JavaScript (<code>librdkafka</code>)</span><span class="lc-sub">Official repository for <code>@confluentinc/kafka-javascript</code> supporting native background batching, <code>lz4</code>/<code>zstd</code>, and idempotent producers in Node.js.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Official guide to configuring <code>spring.kafka.producer.batch-size</code>, <code>compression-type</code>, and idempotence in Spring Boot applications.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Producer</span>
<h2>Producer idempotent chặn trùng khi thử lại trong một phiên; gom lô và nén biến sự kiện nhỏ thành luồng thông lượng cao</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Bài 2.3</a>, bạn đã tận mắt thấy việc thử lại gặp họa khi tắt <code>enable.idempotence=false</code>: gói xác nhận (ACK) rớt trên mạng sinh bản ghi trùng, còn gửi gối đầu (pipelining) khi thử lại làm đảo thứ tự ngay trong cùng partition. Bạn cũng thấy gửi lẻ từng sự kiện lãng phí rất nhiều lượt đi-về trên mạng. Ở bài lý thuyết cuối cùng của Chương 2 này, ta sẽ mở nắp ba cơ chế cốt lõi giúp Kafka Producer vừa <strong>an toàn</strong> vừa <strong>nhanh</strong>: <code>enable.idempotence</code> (mã định danh Producer + số phiên + số thứ tự), <strong>gom lô (batching)</strong> (<code>RecordAccumulator</code>, <code>batch.size</code>, <code>linger.ms</code>, <code>buffer.memory</code>), và <strong>nén theo lô (batch-level compression)</strong> (<code>none</code>, <code>lz4</code>, <code>snappy</code>, <code>zstd</code>, <code>gzip</code>) — chứng minh bằng bốn chương trình chạy thật trên Node.js (có đo nén thật bằng <code>node:zlib</code>) và JDK 21.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API &amp; System Design — Bài 5.1</a> (header HTTP <code>Idempotency-Key</code> cho POST gửi lại an toàn, dấu vân tay request và phát lại kết quả khi mất response) và <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Queues &amp; Background Jobs — Bài 5.4</a> (gom việc theo lô trong hàng đợi việc). Bài này không giảng lại middleware idempotency HTTP hay gom lô BullMQ; toàn bộ dung lượng đi sâu vào <strong>bên trong Kafka Producer</strong>: lọc trùng phía broker bằng bộ ba <code>(PID, Epoch, SequenceNumber)</code> theo từng partition, ranh giới chỉ trong một phiên của producer idempotent, bộ đệm gom lô <code>RecordAccumulator</code> (<code>batch.size</code> vs <code>linger.ms</code>), và vì sao nén theo cả lô thay đổi hoàn toàn băng thông mạng lẫn dung lượng đĩa.</p></div>

<h3>1. Bên trong <code>enable.idempotence=true</code> — Producer ID, Epoch và Sequence Number</h3>
<p>Hãy hình dung Producer idempotent (bộ gửi chống trùng lặp khi thử lại) giống như một <strong>cuốn tập séc / tập phiếu chuyển tiền đánh số thứ tự</strong> ngân hàng cấp riêng cho ca trực hôm nay của bạn. Lúc vào ca, ngân hàng cấp cho bạn một mã cuốn séc duy nhất (<strong>Producer ID — PID</strong>) và số phiên dấu mộc (<strong>Producer Epoch</strong>). Mỗi <em>bản ghi</em> bạn ghi vào một tài khoản cụ thể (một cặp <strong>topic-partition</strong>) đều mang một số thứ tự tăng dần: <code>0, 1, 2, 3…</code> (<strong>Sequence Number — số thứ tự bản ghi</strong>). Vì Kafka gửi dữ liệu theo lô, phần đầu (header) mỗi lô mang <code>baseSequence</code> (số thứ tự của bản ghi đầu tiên trong lô), và lô kế tiếp bắt đầu ở <code>baseSequence + số bản ghi</code> (lô 1 bản ghi thì tăng 1; lô 10 bản ghi bắt đầu từ <code>0</code> thì lô kế tiếp bắt đầu ở <code>10</code>):</p>
<ul>
  <li><strong>Nộp trùng lô (rớt gói ACK):</strong> Bạn nộp lô <code>(PID=1001, baseSequence=1)</code> cho giao dịch viên. Họ đã ghi sổ (<code>offset=1</code>), nhưng biên lai rơi mất dọc đường. Bạn lo lắng nộp lại đúng lô <code>(PID=1001, baseSequence=1)</code>. Giao dịch viên liếc bảng cửa sổ 5 lô gần nhất, thấy lô đó đã vào sổ rồi nên <strong>không ghi thêm lần hai</strong> — chỉ đưa lại đúng biên lai cũ (<code>offset=1</code>).</li>
  <li><strong>Lô tới sai thứ tự (gửi gối đầu khi thử lại):</strong> Bạn gửi cùng lúc lô <code>seq=1</code> và <code>seq=2</code> (do <code>max.in.flight.requests.per.connection=5</code> — tối đa 5 yêu cầu đang bay song song). Lô <code>seq=1</code> kẹt mạng nên lô <code>seq=2</code> tới quầy trước. Vì quầy đang chờ đúng <code>seq=1</code>, giao dịch viên từ chối lô <code>seq=2</code> bằng lỗi <code>OutOfOrderSequenceException</code> (lỗi nhảy cóc số thứ tự). Producer thử lại <code>seq=1</code> trước, rồi mới gửi lại <code>seq=2</code> — giữ nguyên thứ tự <code>0 → 1 → 2</code> mà không cần hạ <code>max.in.flight=1</code>!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bắt tay <code>InitProducerId</code></span><span class="lz-d">Khi Producer khởi động với <code>enable.idempotence=true</code> (mặc định từ Kafka 3.0 theo KIP-679), nó xin broker cấp một <strong>PID</strong> 64-bit và <strong>Epoch</strong> duy nhất. Không cần sửa một dòng code nghiệp vụ nào.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đánh số thứ tự theo từng bản ghi trên mỗi partition</span><span class="lz-d">Kafka đánh sequence theo <strong>từng bản ghi</strong> bắt đầu từ <code>0</code> riêng cho <strong>mỗi cặp</strong> <code>(topic, partition)</code>. Phần đầu (header) mỗi lô mang <code>baseSequence</code> (số thứ tự của bản ghi đầu tiên), và lô kế tiếp bắt đầu ở <code>baseSequence + số bản ghi</code> trong lô đó.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cửa sổ trượt 5 lô trên Broker</span><span class="lz-d">Mỗi Leader partition lưu siêu dữ liệu (gồm dải sequence) của tối đa <strong>5</strong> lô gần nhất theo từng PID (đó chính là lý do <code>max.in.flight.requests.per.connection</code> bắt buộc <code>&lt;= 5</code>). Gặp lô thử lại khớp mục đã lưu, broker trả lại ACK cũ mà không ghi thêm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chốt thứ tự nghiêm ngặt</span><span class="lz-d">Nếu <code>baseSequence &gt; expectedSeq</code> (nhảy cóc) hoặc <code>baseSequence &lt; expectedSeq</code> (lô cũ đã rơi khỏi cửa sổ 5 lô), broker từ chối bằng <code>OutOfOrderSequenceException</code> và không ghi thêm. Nếu <code>baseSequence == expectedSeq</code>, broker ghi vào log và cập nhật <code>expectedSeq = baseSequence + số bản ghi</code>.</span></div>
</div>

<p><strong>Kiểm ranh giới sống còn — <code>enable.idempotence=true</code> bảo vệ được gì và KHÔNG bảo vệ được gì?</strong> Producer idempotent ra mắt từ <strong>Kafka 0.11 (2017)</strong> (giải thích chi tiết trong bài blog kinh điển của Confluent <em>"Exactly-once Semantics Are Possible: Here's How Apache Kafka Does It"</em>) và trở thành mặc định từ <strong>Kafka 3.0 (KIP-679)</strong> cùng với <code>acks=all</code> và <code>retries=2147483647</code>. Nó đảm bảo <strong>không ghi trùng và giữ đúng thứ tự khi thử lại mạng trong CÙNG MỘT phiên Producer trên MỘT partition</strong>. Nó <strong>KHÔNG</strong> chặn trùng khi tiến trình Producer sập rồi khởi động lại (phiên mới được cấp PID mới tinh và reset <code>seq=0</code>), cũng không chặn được hai lời gọi <code>producer.send()</code> tách biệt do người dùng bấm gửi API hai lần!</p>

<table>
  <thead>
    <tr><th>Tầng bảo vệ</th><th>Cơ chế</th><th>Chặn trùng do retry mạng?</th><th>Chặn trùng khi app sập / khởi động lại?</th><th>Chặn trùng khi Consumer sập sau xử lý?</th></tr>
  </thead>
  <tbody>
    <tr><td>HTTP API (<a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API 5.1</a>)</td><td>Header <code>Idempotency-Key</code> + kho lưu dùng chung</td><td>Có (HTTP client → API)</td><td>Có (nếu lưu ở CSDL/Redis)</td><td>Không (nằm ngoài Consumer Kafka)</td></tr>
    <tr><td><strong>Kafka Producer idempotent (bài này)</strong></td><td><code>PID + Epoch + Sequence</code> (cửa sổ 5 lô trên broker)</td><td><strong>Có</strong> (theo partition, trong 1 phiên)</td><td><strong>Không</strong> (restart nhận PID mới)</td><td><strong>Không</strong></td></tr>
    <tr><td>Kafka Transactions (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>)</td><td><code>transactional.id</code> + <code>read_committed</code></td><td>Có</td><td>Chỉ trong đọc–xử lý–ghi Kafka khi offset được commit trong cùng transaction; không lọc việc app tự gửi lại (<code>transactional.id</code> chỉ chặn writer cũ và huỷ transaction dở)</td><td>Chỉ trong luồng đọc–xử lý–ghi qua Kafka</td></tr>
    <tr><td>Consumer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>)</td><td>Bảng sự kiện đã xử lý / ràng buộc <code>UNIQUE</code> trong CSDL</td><td>Có</td><td>Có (chống trùng đầu-cuối theo nghiệp vụ)</td><td><strong>Có</strong></td></tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Bẫy hay gặp khi đi làm — Client Java âm thầm TẮT idempotence mà không báo lỗi:</strong> Chế độ idempotent bắt buộc đi cùng <code>acks=all</code> (<code>-1</code>), <code>retries &gt; 0</code> và <code>max.in.flight.requests.per.connection &lt;= 5</code>. Nếu bạn <strong>không</strong> đặt tường minh <code>enable.idempotence</code> (trông cậy vào mặc định từ Kafka 3.0+) nhưng lại đặt <code>acks=1</code>, <code>acks=0</code> hoặc <code>retries=0</code>, client Java <code>KafkaProducer</code> sẽ <strong>âm thầm TẮT idempotence</strong> — chỉ ghi một dòng log <code>INFO</code> <code>Idempotence will be disabled because ...</code> mà <strong>không hề ném lỗi</strong>! Với các trường hợp này, chỉ khi bạn đặt tường minh <code>enable.idempotence=true</code> thì cấu hình xung đột mới ném <code>ConfigException</code> ngay lúc khởi động. Riêng <code>max.in.flight.requests.per.connection &gt; 5</code> khi idempotence đang bật (kể cả chỉ do mặc định) <strong>luôn</strong> ném <code>ConfigException</code> dù bạn có đặt <code>enable.idempotence</code> hay không (muốn dùng <code>&gt; 5</code> bắt buộc phải đặt tường minh <code>enable.idempotence=false</code>).<br><strong>Cách kiểm khi Producer khởi động:</strong> Luôn khai báo tường minh <code>enable.idempotence=true</code> để sai cấu hình <code>acks</code>/<code>retries</code> nổ lỗi sớm (fail-fast); tìm đúng dòng <code>Idempotence will be disabled because ...</code> trong log mức <code>INFO</code> (lọc theo <code>WARN</code> sẽ không thấy gì!), đồng thời xem <code>enable.idempotence</code> trong khối log <code>ProducerConfig values:</code> lúc <code>KafkaProducer</code> khởi tạo — xác nhận <code>enable.idempotence = true</code>, <code>acks = -1</code> và <code>max.in.flight.requests.per.connection = 5</code>.</p></div>

<p><strong>Chạy Demo 1 để thấy cả ba hành vi bằng con số cụ thể</strong> (trong mô phỏng dưới đây, <code>seq</code> đại diện cho <code>baseSequence</code> và <code>expectedSeq</code> tăng theo <code>records.length</code> — mỗi lô mẫu chỉ có 1 bản ghi nên <code>seq</code> tiến <code>0 → 1 → 2</code>, còn lô cũ có <code>seq &lt; expectedSeq</code> đã rơi khỏi cửa sổ 5 lô sẽ bị từ chối chứ không ghi thêm): (A) rớt gói ACK được broker lọc trùng im lặng, (B) lô gửi gối đầu tới sai thứ tự bị chặn và xếp lại sạch sẽ, và (C) giới hạn một phiên khi Producer sập và khởi động lại nhận PID mới rồi ghi <code>INV-401</code> tận 2 lần:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-4-idempotent-batch/01-mo-phong-idempotent-pid-seq.mjs</span>
<span class="tok-comment">// Mô phỏng cơ chế Producer Idempotent (PID + Epoch + Sequence Number theo từng partition)</span>
<span class="tok-comment">// Chạy: node chay/kafka-2-4-idempotent-batch/01-mo-phong-idempotent-pid-seq.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 1: Bên trong enable.idempotence=true (PID + Epoch + Sequence Number) ===&#92;n');

const MAX_IN_FLIGHT_WINDOW = 5; <span class="tok-comment">// Broker giữ tối đa 5 lô gần nhất cho mỗi (PID, partition)</span>

class BrokerPartition {
  constructor(name) {
    this.name = name;
    this.log = [];
    <span class="tok-comment">// Trạng thái theo PID: { epoch, expectedSeq, recent: Map&lt;baseSeq, offset&gt; }</span>
    this.producerState = new Map();
  }

  append(batch) {
    <span class="tok-comment">// seq là baseSequence (số thứ tự của bản ghi đầu tiên trong lô); mỗi bản ghi chiếm 1 sequence</span>
    const { pid, epoch, seq, records, idempotent } = batch;
    if (!idempotent) {
      const baseOffset = this.log.length;
      records.forEach((r, idx) =&gt; this.log.push({ offset: this.log.length, pid, seq: seq + idx, ...r }));
      return { status: 'OK', baseOffset };
    }

    let state = this.producerState.get(pid);
    if (!state) {
      state = { epoch, expectedSeq: 0, recent: new Map() };
      this.producerState.set(pid, state);
    }

    <span class="tok-comment">// 1. Trùng baseSequence đã lưu trong cửa sổ 5 lô gần nhất -&gt; KHÔNG ghi lại, trả ACK với offset cũ</span>
    if (state.recent.has(seq)) {
      return { status: 'DUPLICATE_ACK', baseOffset: state.recent.get(seq) };
    }

    <span class="tok-comment">// 2. Sequence nhảy cóc (tới trước lô nhỏ hơn) -&gt; từ chối OutOfOrderSequenceException</span>
    if (seq &gt; state.expectedSeq) {
      return {
        status: 'OUT_OF_ORDER',
        error: &#96;OutOfOrderSequenceException(expected=&#36;{state.expectedSeq}, got=&#36;{seq})&#96;,
      };
    }

    <span class="tok-comment">// 3. Sequence cũ (seq &lt; expectedSeq) đã rơi khỏi cửa sổ 5 lô -&gt; từ chối, KHÔNG ghi thêm</span>
    if (seq &lt; state.expectedSeq) {
      return {
        status: 'OUT_OF_ORDER',
        error: &#96;OutOfOrderSequenceException(expected=&#36;{state.expectedSeq}, got=&#36;{seq}, evictedFromWindow)&#96;,
      };
    }

    <span class="tok-comment">// 4. Sequence khớp expectedSeq -&gt; ghi vào log, cập nhật cửa sổ 5 lô, tăng expectedSeq theo số bản ghi</span>
    const baseOffset = this.log.length;
    records.forEach((r, idx) =&gt; this.log.push({ offset: this.log.length, pid, seq: seq + idx, ...r }));
    state.recent.set(seq, baseOffset);
    if (state.recent.size &gt; MAX_IN_FLIGHT_WINDOW) {
      const oldestSeq = state.recent.keys().next().value;
      state.recent.delete(oldestSeq);
    }
    state.expectedSeq = seq + records.length;
    return { status: 'OK', baseOffset };
  }
}

<span class="tok-comment">// --- Kịch bản A: Rớt gói ACK ở seq=1, Producer gửi lại đúng (PID, seq) ---</span>
console.log('--- Kịch bản A: Rớt gói ACK ở lô seq=1 (enable.idempotence=true) ---');
const partA = new BrokerPartition('labflow.bookings-p0');
const batchesA = [
  { pid: 1001, epoch: 0, seq: 0, records: [{ eventId: 'BK-101', room: 'LAB-A' }], idempotent: true },
  { pid: 1001, epoch: 0, seq: 1, records: [{ eventId: 'BK-102', room: 'LAB-B' }], idempotent: true },
  { pid: 1001, epoch: 0, seq: 2, records: [{ eventId: 'BK-103', room: 'LAB-C' }], idempotent: true },
];

let dupBlockedA = 0;
for (const b of batchesA) {
  const res1 = partA.append(b);
  if (b.seq === 1) {
    console.log(&#96;  Lần 1 gửi (PID=&#36;{b.pid}, seq=&#36;{b.seq}, &#36;{b.records[0].eventId}): Broker ĐÃ ghi offset=&#36;{res1.baseOffset}, nhưng gói ACK rớt trên mạng!&#96;);
    const resRetry = partA.append(b);
    if (resRetry.status === 'DUPLICATE_ACK') dupBlockedA++;
    console.log(&#96;  Lần 2 gửi lại (PID=&#36;{b.pid}, seq=&#36;{b.seq}, &#36;{b.records[0].eventId}): Broker trả &#36;{resRetry.status} (giữ nguyên offset=&#36;{resRetry.baseOffset}, KHÔNG ghi thêm)&#96;);
  } else {
    console.log(&#96;  Gửi (PID=&#36;{b.pid}, seq=&#36;{b.seq}, &#36;{b.records[0].eventId}): &#36;{res1.status} -&gt; offset=&#36;{res1.baseOffset}&#96;);
  }
}
console.log(&#96;  =&gt; Kết quả A: số dòng trong log=&#36;{partA.log.length}/3 | bản ghi trùng=0 | broker chặn trùng=&#36;{dupBlockedA}&#92;n&#96;);

<span class="tok-comment">// --- Kịch bản B: max.in.flight=5, seq=1 trễ khiến seq=2 bay tới Broker trước ---</span>
console.log('--- Kịch bản B: Pipeline max.in.flight=5, lô seq=2 tới Broker trước lô seq=1 ---');
const partB = new BrokerPartition('labflow.bookings-p0');
let outOfOrderRejected = 0;

const b0 = { pid: 1001, epoch: 0, seq: 0, records: [{ eventId: 'BK-201-CREATED' }], idempotent: true };
const b1 = { pid: 1001, epoch: 0, seq: 1, records: [{ eventId: 'BK-201-PAID' }], idempotent: true };
const b2 = { pid: 1001, epoch: 0, seq: 2, records: [{ eventId: 'BK-201-CONFIRMED' }], idempotent: true };

console.log(&#96;  1) Lô seq=0 tới trước: &#36;{partB.append(b0).status}&#96;);
const r2Early = partB.append(b2);
if (r2Early.status === 'OUT_OF_ORDER') outOfOrderRejected++;
console.log(&#96;  2) Lô seq=1 rớt mạng; lô seq=2 tới trước -&gt; Broker từ chối: &#36;{r2Early.error}&#96;);
console.log(&#96;  3) Producer thử lại seq=1 -&gt; &#36;{partB.append(b1).status}&#96;);
console.log(&#96;  4) Producer thử lại seq=2 -&gt; &#36;{partB.append(b2).status}&#96;);
console.log(&#96;  =&gt; Thứ tự trong log: &#36;{partB.log.map((x) =&gt; &#96;&#36;{x.offset}:&#36;{x.eventId}&#96;).join(' -&gt; ')}&#96;);
console.log(&#96;  =&gt; Kết quả B: số dòng=&#36;{partB.log.length}/3 | sai thứ tự=0 | chặn nhảy cóc=&#36;{outOfOrderRejected}&#92;n&#96;);

<span class="tok-comment">// --- Kịch bản C: Giới hạn cốt lõi — Producer crash &amp; khởi động lại (PID mới!) ---</span>
console.log('--- Kịch bản C (GIỚI HẠN): App gửi INV-401, Broker đã ghi, rồi Producer CRASH &amp; khởi động lại ---');
const partC = new BrokerPartition('labflow.late-fees-p0');
const beforeCrash = { pid: 1001, epoch: 0, seq: 0, records: [{ eventId: 'INV-401', feeVnd: 50000 }], idempotent: true };
const rC1 = partC.append(beforeCrash);
console.log(&#96;  Phiên 1 (PID=1001, seq=0): Broker ghi INV-401 tại offset=&#36;{rC1.baseOffset} -&gt; App sập trước khi lưu trạng thái!&#96;);

<span class="tok-comment">// App khởi động lại -&gt; InitProducerId cấp PID mới = 1002, sequence đặt lại về 0</span>
const afterRestart = { pid: 1002, epoch: 0, seq: 0, records: [{ eventId: 'INV-401', feeVnd: 50000 }], idempotent: true };
const rC2 = partC.append(afterRestart);
console.log(&#96;  Phiên 2 (PID=1002, seq=0): App chạy lại và gửi lại INV-401 -&gt; Broker thấy PID mới, ghi tại offset=&#36;{rC2.baseOffset}!&#96;);

const inv401Count = partC.log.filter((x) =&gt; x.eventId === 'INV-401').length;
console.log(&#96;  =&gt; Kết quả C: INV-401 xuất hiện &#36;{inv401Count} lần trong log (offset 0 và offset 1)!&#96;);
console.log('  =&gt; Bài học: enable.idempotence=true CHỈ chống trùng trong MỘT phiên Producer — vẫn cần Consumer idempotent (Bài 4.2) / Outbox (Bài 7.3).');</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 1: Bên trong enable.idempotence=true (PID + Epoch + Sequence Number) ===

--- Kịch bản A: Rớt gói ACK ở lô seq=1 (enable.idempotence=true) ---
  Gửi (PID=1001, seq=0, BK-101): OK -&gt; offset=0
  Lần 1 gửi (PID=1001, seq=1, BK-102): Broker ĐÃ ghi offset=1, nhưng gói ACK rớt trên mạng!
  Lần 2 gửi lại (PID=1001, seq=1, BK-102): Broker trả DUPLICATE_ACK (giữ nguyên offset=1, KHÔNG ghi thêm)
  Gửi (PID=1001, seq=2, BK-103): OK -&gt; offset=2
  =&gt; Kết quả A: số dòng trong log=3/3 | bản ghi trùng=0 | broker chặn trùng=1

--- Kịch bản B: Pipeline max.in.flight=5, lô seq=2 tới Broker trước lô seq=1 ---
  1) Lô seq=0 tới trước: OK
  2) Lô seq=1 rớt mạng; lô seq=2 tới trước -&gt; Broker từ chối: OutOfOrderSequenceException(expected=1, got=2)
  3) Producer thử lại seq=1 -&gt; OK
  4) Producer thử lại seq=2 -&gt; OK
  =&gt; Thứ tự trong log: 0:BK-201-CREATED -&gt; 1:BK-201-PAID -&gt; 2:BK-201-CONFIRMED
  =&gt; Kết quả B: số dòng=3/3 | sai thứ tự=0 | chặn nhảy cóc=1

--- Kịch bản C (GIỚI HẠN): App gửi INV-401, Broker đã ghi, rồi Producer CRASH &amp; khởi động lại ---
  Phiên 1 (PID=1001, seq=0): Broker ghi INV-401 tại offset=0 -&gt; App sập trước khi lưu trạng thái!
  Phiên 2 (PID=1002, seq=0): App chạy lại và gửi lại INV-401 -&gt; Broker thấy PID mới, ghi tại offset=1!
  =&gt; Kết quả C: INV-401 xuất hiện 2 lần trong log (offset 0 và offset 1)!
  =&gt; Bài học: enable.idempotence=true CHỈ chống trùng trong MỘT phiên Producer — vẫn cần Consumer idempotent (Bài 4.2) / Outbox (Bài 7.3).</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tôi bật <code>enable.idempotence=true</code> rồi nên dữ liệu hết trùng 100%, Consumer không cần chống trùng nữa!"</strong> Nhìn thẳng vào Kịch bản C ở trên: phiếu phí phạt <code>INV-401</code> vẫn rơi vào log tận <strong>2 lần</strong> (offset 0 và offset 1) dù <code>enable.idempotence=true</code> bật suốt quá trình! Lý do: bảng lọc trùng của broker gắn theo <code>PID</code>, mà Producer khởi động lại nhận một <code>PID=1002</code> hoàn toàn mới. Điều tương tự xảy ra nếu hai request HTTP hoặc hai bản sao dịch vụ cùng phát một sự kiện nghiệp vụ. Hãy luôn bật <code>enable.idempotence=true</code> trên mọi Producer (gần như miễn phí và triệt sạch trùng do retry mạng), <strong>đồng thời</strong> luôn chốt chặn đầu-cuối bằng Consumer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>) hoặc mẫu Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>).</p></div>

<h3>2. Gom lô (Batching) — <code>RecordAccumulator</code>, <code>batch.size</code>, <code>linger.ms</code> và <code>buffer.memory</code></h3>
<p>Hãy tưởng tượng bạn chạy tuyến xe buýt đưa sinh viên từ trường ra bến xe. Nếu cứ <em>một</em> sinh viên bước lên là xe nổ máy chạy ngay, bạn phải chạy 600 chuyến xe trống hoác, kẹt cứng ở 600 lượt qua trạm thu phí (gói TCP, luồng I/O của broker, lượt ghi đĩa). Thay vào đó, nhà xe thông minh áp dụng quy tắc <strong>HOẶC (OR)</strong>: xe xuất bến ngay khi <strong>HOẶC đầy ghế (<code>batch.size</code>) HOẶC tới giờ chạy (<code>linger.ms</code>) — điều kiện nào đến trước thì chạy trước</strong>.</p>
<p>Bên trong Kafka Producer, bản ghi <strong>không</strong> bay thẳng ra mạng ngay lúc bạn gọi <code>send()</code>. Nó đi vào một vùng đệm gom hàng trên RAM gọi là <strong><code>RecordAccumulator</code></strong> (bộ tích luỹ bản ghi), chia thành <strong>một hàng đợi lô riêng cho từng cặp <code>(topic, partition)</code></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. App gọi <code>send()</code></span><span class="lz-v">Tuần tự hoá (serialize) key/value và chọn partition đích (nhớ <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>: bản ghi có key băm bằng <code>murmur2</code>; bản ghi không key dùng <strong>Sticky Partitioner</strong> — KIP-480 / KIP-794 — bám dính một partition cho tới khi đầy lô rồi mới đổi, giúp gom lô nhanh hơn hẳn!).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Hàng đợi lô theo partition</span><span class="lz-v">Mỗi cặp <code>(topic, partition)</code> có một hàng đợi <code>Deque&lt;ProducerBatch&gt;</code> riêng. Một lô sẵn sàng gửi khi dung lượng chạm trần <strong><code>batch.size</code></strong> (mặc định Kafka 4.x: <code>16384</code> byte = 16 KiB) <strong>HOẶC</strong> tuổi lô chạm <strong><code>linger.ms</code></strong> (mặc định <code>5</code> ms từ Kafka 4.0 theo KIP-1030; trước 4.0 là <code>0</code> ms).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Vùng nhớ chung <code>buffer.memory</code></span><span class="lz-v">Mọi lô đang chờ trên tất cả các partition dùng chung một trần RAM là <strong><code>buffer.memory</code></strong>. Nếu broker xử lý chậm khiến đệm đầy, lời gọi <code>send()</code> bị chặn tối đa <strong><code>max.block.ms</code></strong> rồi mới ném <code>TimeoutException</code> (tra mặc định chi tiết ở bảng cấu hình <code>kafka.apache.org/documentation</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Luồng nền <code>Sender</code></span><span class="lz-v">Rút các lô đã sẵn sàng, gom tiếp các lô chung một <strong>Broker Leader</strong> vào cùng một gói produce request qua mạng TCP, nén từng lô một lần duy nhất rồi gửi đi.</span></div>
</div>

<p>Ba điểm tinh tế mà hầu hết người mới học đều hay hiểu nhầm:</p>
<ul>
  <li><strong>Vì sao Kafka 4.0 đổi mặc định <code>linger.ms</code> từ <code>0</code> lên <code>5</code> ms (KIP-1030)?</strong> Với <code>linger.ms=0</code>, ở mức tải trung bình, luồng nền <code>Sender</code> rảnh tay thường vồ ngay lấy lô vừa mới có 1 bản ghi để gửi đi trước khi bản ghi thứ 2 kịp tới. Chờ tối đa <code>5</code> ms gần như không ảnh hưởng độ trễ người dùng cảm nhận, nhưng cắt giảm mạnh số request mạng và làm nén dữ liệu phát huy tác dụng thật sự.</li>
  <li><strong><code>batch.size</code> là TRẦN TỐI ĐA theo từng partition, KHÔNG phải mức chờ tối thiểu:</strong> Đặt <code>batch.size=65536</code> (64 KiB) và <code>linger.ms=5</code> ms trên partition ít tải chỉ có 2 sự kiện nhỏ thì nó <em>không</em> đợi mãi tới 64 KiB — hết 5 ms là gửi ngay. Ngược lại, một bản ghi đơn lẻ lớn hơn <code>batch.size</code> vẫn gửi bình thường (nằm riêng một bộ đệm không gom lô) miễn là nhỏ hơn <code>max.request.size</code> và <code>message.max.bytes</code> phía broker.</li>
  <li><strong>Cẩn thận tích <code>số partition × batch.size</code> so với <code>buffer.memory</code>:</strong> Vì Kafka mở lô riêng cho từng partition, nếu bạn đẩy <code>batch.size</code> lên 256 KiB trên Producer ghi vào 200 partition thì bộ nhớ hoạt động nhanh chóng chạm trần <code>buffer.memory</code>, làm <code>send()</code> bị treo chờ <code>max.block.ms</code>!</li>
</ul>

<p><strong>Chạy Demo 2 để tận mắt thấy quy tắc HOẶC (<code>batch.size</code> HOẶC <code>linger.ms</code>) và áp lực ngược <code>buffer.memory</code></strong> với 600 sự kiện LabFlow (mỗi bản ghi 512 byte, đến mỗi 0,5 ms qua 3 partition):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-4-idempotent-batch/02-mo-phong-batching-linger.mjs</span>
<span class="tok-comment">// Mô phỏng RecordAccumulator: batch.size, linger.ms (OR: đầy lô HOẶC hết giờ) và áp lực buffer.memory</span>
<span class="tok-comment">// Chạy: node chay/kafka-2-4-idempotent-batch/02-mo-phong-batching-linger.mjs</span>

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 2: Gom lô (RecordAccumulator) — batch.size, linger.ms và áp lực buffer.memory ===&#92;n');

const TOTAL_RECORDS = 600;
const PARTITIONS = 3;
const RECORD_BYTES = 512;    <span class="tok-comment">// ~512 byte / bản ghi JSON sự kiện LabFlow</span>
const ARRIVAL_STEP_MS = 0.5; <span class="tok-comment">// mỗi 0.5 ms có 1 sự kiện mới (2.000 sự kiện/giây, mỗi partition nhận 1 bản ghi / 1.5 ms)</span>

function simulateBatching({ label, batchSize, lingerMs, sequentialPerRecord = false }) {
  const queues = Array.from({ length: PARTITIONS }, () =&gt; ({
    records: 0,
    bytes: 0,
    createdAt: null,
  }));

  const sentBatches = [];

  function flushPartition(p, nowMs, reason) {
    const q = queues[p];
    if (q.records === 0) return;
    sentBatches.push({
      partition: p,
      records: q.records,
      bytes: q.bytes,
      ageMs: nowMs - q.createdAt,
      reason,
    });
    q.records = 0;
    q.bytes = 0;
    q.createdAt = null;
  }

  for (let i = 0; i &lt; TOTAL_RECORDS; i++) {
    const nowMs = i * ARRIVAL_STEP_MS;

    <span class="tok-comment">// 1. Xả những lô đã chạm trần thời gian chờ linger.ms</span>
    for (let p = 0; p &lt; PARTITIONS; p++) {
      const q = queues[p];
      if (q.records &gt; 0 &amp;&amp; nowMs - q.createdAt &gt;= lingerMs) {
        flushPartition(p, q.createdAt + lingerMs, 'linger');
      }
    }

    const p = i % PARTITIONS; <span class="tok-comment">// phân bố đều 3 partition</span>
    const q = queues[p];

    <span class="tok-comment">// 2. Nếu bản ghi mới làm tràn batch.size -&gt; chốt lô hiện tại ngay</span>
    if (q.records &gt; 0 &amp;&amp; q.bytes + RECORD_BYTES &gt; batchSize) {
      flushPartition(p, nowMs, 'full');
    }

    if (q.records === 0) q.createdAt = nowMs;
    q.records++;
    q.bytes += RECORD_BYTES;

    <span class="tok-comment">// 3. Nếu gửi tuần tự từng bản ghi (chống mẫu) hoặc vừa chạm đúng batch.size -&gt; xả ngay</span>
    if (sequentialPerRecord) {
      flushPartition(p, nowMs, 'seq');
    } else if (q.bytes &gt;= batchSize) {
      flushPartition(p, nowMs, 'full');
    }
  }

  <span class="tok-comment">// Cuối đợt tải: xả các lô còn tồn khi hết linger.ms</span>
  for (let p = 0; p &lt; PARTITIONS; p++) {
    const q = queues[p];
    if (q.records &gt; 0) flushPartition(p, q.createdAt + lingerMs, 'linger_end');
  }

  const totalBatches = sentBatches.length;
  const avgRecords = (TOTAL_RECORDS / totalBatches).toFixed(1);
  const avgBytes = Math.round(sentBatches.reduce((s, b) =&gt; s + b.bytes, 0) / totalBatches);
  const fullFlushes = sentBatches.filter((b) =&gt; b.reason === 'full').length;
  const lingerFlushes = sentBatches.filter((b) =&gt; b.reason.startsWith('linger')).length;
  const avgBatchAge = (sentBatches.reduce((s, b) =&gt; s + b.ageMs, 0) / totalBatches).toFixed(1);
  const maxBatchAge = Math.max(...sentBatches.map((b) =&gt; b.ageMs)).toFixed(1);

  return { label, totalBatches, avgRecords, avgBytes, fullFlushes, lingerFlushes, avgBatchAge, maxBatchAge };
}

console.log(&#96;Tải thử nghiệm: &#36;{TOTAL_RECORDS} bản ghi × &#36;{RECORD_BYTES} B chia đều &#36;{PARTITIONS} partition (nhịp 1 bản ghi / &#36;{ARRIVAL_STEP_MS} ms)&#92;n&#96;);

const profiles = [
  { label: '1) Chống mẫu: await send() từng bản ghi (không gom lô)', batchSize: 16384, lingerMs: 0, sequentialPerRecord: true },
  { label: '2) Mặc định Kafka 4.0+ (batch=16 KiB, linger=5 ms)', batchSize: 16384, lingerMs: 5 },
  { label: '3) Xả vì ĐẦY lô trước khi hết giờ (batch=8 KiB, linger=40 ms)', batchSize: 8192, lingerMs: 40 },
  { label: '4) Thông lượng cao (batch=32 KiB, linger=30 ms)', batchSize: 32768, lingerMs: 30 },
  { label: '5) Bẫy API trực tuyến: linger=250 ms &amp; batch=64 KiB', batchSize: 65536, lingerMs: 250 },
];

for (const cfg of profiles) {
  const r = simulateBatching(cfg);
  console.log(r.label);
  console.log(
    &#96;  Số lô gửi=&#36;{String(r.totalBatches).padStart(3)} | TB=&#36;{r.avgRecords.padStart(5)} bản ghi/lô (&#36;{String(r.avgBytes).padStart(5)} B) | &#96; +
    &#96;xả vì đầy=&#36;{String(r.fullFlushes).padStart(2)}, xả vì linger=&#36;{String(r.lingerFlushes).padStart(3)} | &#96; +
    &#96;tuổi lô TB=&#36;{r.avgBatchAge.padStart(5)} ms (max=&#36;{r.maxBatchAge} ms)&#96;
  );
}

<span class="tok-comment">// --- Phần B: Áp lực ngược buffer.memory &amp; max.block.ms khi Broker chậm ---</span>
console.log('&#92;n--- Phần B: Broker chậm (chỉ thoát được 10 KiB/giây) khi Producer bơm 40 KiB/giây trong 4 giây ---');
function simulateBackpressure({ bufferMemoryKb, maxBlockMs, produceRateKbPerSec, drainRateKbPerSec, durationSec }) {
  let usedKb = 0;
  let blockedCalls = 0;
  let timeoutErrors = 0;
  const stepMs = 100;
  const produceStepKb = (produceRateKbPerSec * stepMs) / 1000;
  const drainStepKb = (drainRateKbPerSec * stepMs) / 1000;

  for (let t = 0; t &lt; durationSec * 1000; t += stepMs) {
    usedKb = Math.max(0, usedKb - drainStepKb);
    if (usedKb + produceStepKb &lt;= bufferMemoryKb) {
      usedKb += produceStepKb;
    } else {
      blockedCalls++;
      const waitNeededMs = Math.ceil(((usedKb + produceStepKb - bufferMemoryKb) / drainRateKbPerSec) * 1000);
      if (waitNeededMs &gt; maxBlockMs) {
        timeoutErrors++;
      } else {
        usedKb = bufferMemoryKb;
      }
    }
  }
  return { blockedCalls, timeoutErrors };
}

for (const bp of [
  { name: 'Đệm nhỏ (32 KiB) + max.block.ms=200 ms', bufferMemoryKb: 32, maxBlockMs: 200 },
  { name: 'Đệm vừa (128 KiB) + max.block.ms=500 ms', bufferMemoryKb: 128, maxBlockMs: 500 },
]) {
  const res = simulateBackpressure({ ...bp, produceRateKbPerSec: 40, drainRateKbPerSec: 10, durationSec: 4 });
  console.log(
    &#96;  &#36;{bp.name}: lượt send() bị chặn=&#36;{res.blockedCalls} | văng TimeoutException (hết max.block.ms)=&#36;{res.timeoutErrors}&#96;
  );
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 2: Gom lô (RecordAccumulator) — batch.size, linger.ms và áp lực buffer.memory ===

Tải thử nghiệm: 600 bản ghi × 512 B chia đều 3 partition (nhịp 1 bản ghi / 0.5 ms)

1) Chống mẫu: await send() từng bản ghi (không gom lô)
  Số lô gửi=600 | TB=  1.0 bản ghi/lô (  512 B) | xả vì đầy= 0, xả vì linger=  0 | tuổi lô TB=  0.0 ms (max=0.0 ms)
2) Mặc định Kafka 4.0+ (batch=16 KiB, linger=5 ms)
  Số lô gửi=150 | TB=  4.0 bản ghi/lô ( 2048 B) | xả vì đầy= 0, xả vì linger=150 | tuổi lô TB=  5.0 ms (max=5.0 ms)
3) Xả vì ĐẦY lô trước khi hết giờ (batch=8 KiB, linger=40 ms)
  Số lô gửi= 39 | TB= 15.4 bản ghi/lô ( 7877 B) | xả vì đầy=36, xả vì linger=  3 | tuổi lô TB= 23.8 ms (max=40.0 ms)
4) Thông lượng cao (batch=32 KiB, linger=30 ms)
  Số lô gửi= 30 | TB= 20.0 bản ghi/lô (10240 B) | xả vì đầy= 0, xả vì linger= 30 | tuổi lô TB= 30.0 ms (max=30.0 ms)
5) Bẫy API trực tuyến: linger=250 ms &amp; batch=64 KiB
  Số lô gửi=  6 | TB=100.0 bản ghi/lô (51200 B) | xả vì đầy= 3, xả vì linger=  3 | tuổi lô TB=220.3 ms (max=250.0 ms)

--- Phần B: Broker chậm (chỉ thoát được 10 KiB/giây) khi Producer bơm 40 KiB/giây trong 4 giây ---
  Đệm nhỏ (32 KiB) + max.block.ms=200 ms: lượt send() bị chặn=30 | văng TimeoutException (hết max.block.ms)=15
  Đệm vừa (128 KiB) + max.block.ms=500 ms: lượt send() bị chặn=0 | văng TimeoutException (hết max.block.ms)=0</div>

<p>Đọc cạnh nhau năm hồ sơ Phần A và kết quả Phần B vừa chạy:</p>
<ul>
  <li><strong>Hồ sơ 1 so với Hồ sơ 2:</strong> Chỉ cần gửi bất đồng bộ theo mặc định <code>linger.ms=5</code> ms của Kafka 4.0 thay vì <code>await send()</code> từng bản ghi đã cắt <strong>số lô gửi</strong> giảm <strong>4 lần</strong> (<code>600 → 150</code>) mà chỉ thêm tối đa <code>5,0 ms</code>. (Trên cụm Kafka thật, luồng nền <code>Sender</code> còn có thể gom nhiều lô sẵn sàng cùng trỏ một broker vào ít produce request TCP hơn nữa!)</li>
  <li><strong>Hồ sơ 3 chứng minh quy tắc HOẶC:</strong> Dù đặt <code>linger.ms=40</code> ms, có tới <code>36/39</code> lô xuất bến sớm vì chạm đầy <code>batch.size=8 KiB</code> trước (tuổi lô trung bình chỉ <code>23,8 ms</code>, không phải 40 ms). Chỉ <code>3</code> lô cuối lúc hết đợt tải mới đợi hết <code>linger.ms</code>.</li>
  <li><strong>Hồ sơ 4 so với Hồ sơ 5:</strong> Nâng lên <code>batch=32 KiB, linger=30 ms</code> giảm <strong>số lô gửi</strong> tới <strong>20 lần</strong> (<code>600 → 30</code>) — rất đẹp cho cảm biến IoT hoặc đường ống phân tích. Nhưng đặt <code>linger.ms=250</code> ms cho API đặt phòng/thanh toán trực tuyến sẽ cộng thẳng <code>220–250 ms</code> vào thời gian chờ của người dùng!</li>
  <li><strong>Phần B (áp lực ngược <code>buffer.memory</code> — đừng hiểu nhầm đệm <code>128 KiB</code> là "hết tắc"!):</strong> Producer bơm <code>40 KiB/giây</code> trong khi broker chỉ thoát <code>10 KiB/giây</code>, tức mỗi giây đệm bị dôi thêm <strong><code>30 KiB</code></strong>. Với đệm <code>32 KiB</code>, chỉ hơn 1 giây là đầy, dẫn tới <code>30</code> lượt <code>send()</code> bị chặn và <code>15</code> lỗi <code>TimeoutException</code>. Còn đệm <code>128 KiB</code> không bị chặn vì sau 4 giây tổng lượng tồn mới tích khoảng <code>120 KiB</code> (<code>30 KiB/giây × 4 giây</code>) nên vừa kịp chưa tràn. Nếu tải kéo dài quá ~4,3 giây thì đệm đầy và <code>send()</code> bắt đầu bị chặn. Với <code>max.block.ms=500</code>, mô hình này chưa timeout vì mỗi lượt chỉ chờ khoảng <code>300–400 ms</code>, nhưng tốc độ gửi bị ghìm xuống bằng tốc độ broker. Nếu thời gian chờ chỗ trống vượt <code>max.block.ms</code> thì mới ném <code>TimeoutException</code> — đệm to chỉ giúp chịu được đợt tăng tải ngắn và <strong>hoãn áp lực ngược</strong> chứ không chữa được broker chậm kéo dài.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi <code>producer.send(rec).get()</code> (Java) hoặc <code>await producer.send({ messages: [one] })</code> (Node.js) bên trong vòng lặp!</strong> Dù bạn cấu hình <code>batch.size=65536</code> và <code>linger.ms=20</code>, việc đứng đợi ACK của bản ghi #1 rồi mới gọi gửi bản ghi #2 sẽ ép mỗi lô chỉ có <strong>đúng 1 bản ghi</strong> — vô hiệu hoá sạch cả gom lô lẫn nén! Trong Java, hãy gọi bất đồng bộ <code>producer.send(rec, callback)</code> trong vòng lặp rồi <code>flush()</code> ở ranh giới; trong Node.js <code>KafkaJS</code>, hãy gom bản ghi vào mảng <code>messages: [...]</code> của <code>producer.send()</code> hoặc dùng <code>producer.sendBatch()</code>.</p></div>

<h3>3. Nén theo lô (Batch-level compression) — <code>none</code>, <code>lz4</code>, <code>snappy</code>, <code>zstd</code>, <code>gzip</code></h3>
<p>Hãy liên tưởng tới việc <strong>hút chân không hành lý</strong>. Nếu bạn bỏ <strong>một chiếc tất lẻ</strong> vào một túi hút chân không riêng, riêng vỏ túi và van khí đã cồng kềnh gần bằng chiếc tất, lại mất công hút 400 cái túi tí hon. Nhưng khi bạn xếp <strong>50 chiếc áo cùng chất liệu</strong> vào chung một túi lớn rồi hút một lần, thể tích xẹp xuống chỉ còn một góc nhỏ.</p>
<p>Kafka nén dữ liệu ở <strong>cấp độ CẢ LÔ (batch-level), KHÔNG BAO GIỜ nén rời từng bản ghi</strong>. Thiết kế này tạo ra hiệu ứng cộng hưởng cực mạnh giữa gom lô và nén: khi 50 sự kiện JSON nằm chung một lô, mọi tên trường lặp đi lặp lại (<code>"eventType"</code>, <code>"labflow.room.booking.updated"</code>, <code>"campus":"UNIV-MAIN"</code>, phần đầu mốc thời gian) được gom chung vào một bảng từ điển tí hon! Tuyệt vời hơn, Kafka hỗ trợ <strong>nén đầu-cuối (end-to-end compression)</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Producer</span><span class="lz-t">Nén trọn vẹn cả lô</span><span class="lz-d"><code>compression.type</code> (mặc định Kafka 4.x: <code>none</code>) nén lô đã sẵn sàng một lần duy nhất trước khi đẩy qua mạng TCP. Băng thông mạng lập tức giảm sâu.</span></div>
  <div class="lz-step"><span class="lz-k">Broker (chuẩn)</span><span class="lz-t">Kiểm tra, không nén lại, lưu nguyên khối nén</span><span class="lz-d">Khi topic giữ <code>compression.type=producer</code> (mặc định của broker), broker vẫn tốn CPU giải nén lô trong RAM để kiểm tra từng bản ghi (checksum, offset, timestamp), nhưng <strong>không phải NÉN LẠI</strong> và lưu nguyên khối nén gốc xuống page cache và tệp segment (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>) — tiết kiệm đĩa, băng thông nhân bản sang Follower và tận dụng zero-copy khi đọc!</span></div>
  <div class="lz-step"><span class="lz-k">Broker (BẪY!)</span><span class="lz-t">Vọt CPU do giải nén + nén lại</span><span class="lz-d">Nếu topic ép một chuẩn nén <em>khác</em> với Producer (ví dụ Producer gửi <code>lz4</code> nhưng Topic đặt <code>gzip</code>), broker buộc phải <strong>giải nén rồi nén lại MỌI lô</strong> bằng CPU của chính broker — nguyên nhân kinh điển làm quá tải cụm!</span></div>
  <div class="lz-step"><span class="lz-k">Consumer</span><span class="lz-t">Tự động giải nén tại máy đọc</span><span class="lz-d">Consumer kéo cả lô nén qua mạng rồi thư viện client tự động giải nén trước khi đưa từng bản ghi vào vòng lặp <code>poll()</code> của bạn.</span></div>
</div>

<table>
  <thead>
    <tr><th><code>compression.type</code></th><th>Tỷ lệ giảm dung lượng (định tính)</th><th>Tốn CPU ở Producer &amp; Consumer</th><th>Ngữ cảnh dùng tốt nhất trên production</th></tr>
  </thead>
  <tbody>
    <tr><td><code>none</code> (mặc định Kafka 4.x)</td><td>Không nén (1×)</td><td>Thấp nhất</td><td>Dữ liệu nhị phân vốn đã nén sẵn (JPEG, MP4, file zip) hoặc luồng cực ít bản ghi tối ưu độ trễ tối đa</td></tr>
    <tr><td><code>lz4</code></td><td>Khá tốt</td><td><strong>Rất thấp (nén &amp; giải nén cực nhanh)</strong></td><td><strong>Lựa chọn mặc định cân bằng cho đa số backend/API</strong> — tăng thông lượng rõ rệt mà hầu như không đè CPU</td></tr>
    <tr><td><code>snappy</code></td><td>Trung bình</td><td>Thấp (nhanh)</td><td>Hệ thống cũ và tải cân bằng; trên Kafka hiện đại thường được thay bằng <code>lz4</code> hoặc <code>zstd</code></td></tr>
    <tr><td><code>zstd</code></td><td><strong>Rất cao</strong></td><td>Thấp–Trung bình (hiệu quả nhất trên mỗi chu kỳ CPU)</td><td><strong>Luồng JSON/Avro/IoT/log lưu lượng lớn</strong>, truyền liên vùng (cross-AZ) hoặc lưu dài ngày tốn phí băng thông/đĩa</td></tr>
    <tr><td><code>gzip</code></td><td>Cao</td><td><strong>Cao nhất (chậm nhất)</strong></td><td>Ít được khuyên dùng cho Kafka thông lượng cao ngày nay — <code>zstd</code> thường nén gọn hơn mà lại tốn ít CPU hơn đáng kể</td></tr>
  </tbody>
</table>

<p><strong>Chạy Demo 3 để đo THẬT tỷ lệ nén và thời gian CPU trên dữ liệu sự kiện JSON của LabFlow bằng thư viện chuẩn <code>node:zlib</code></strong> (so sánh <code>none</code>, <code>gzip</code> và <code>zstd</code> ở bốn cỡ lô: <code>1</code>, <code>10</code>, <code>50</code> và <code>200</code> bản ghi/lô). Lưu ý: thư viện chuẩn Node.js có sẵn <code>gzip</code> và <code>zstd</code> (từ Node 22.15+), còn <code>lz4</code> và <code>snappy</code> cần gói codec ngoài ở Node (trong khi Java <code>kafka-clients</code> tích hợp sẵn cả bốn thuật toán <code>gzip</code>, <code>snappy</code>, <code>lz4</code>, <code>zstd</code>!). Số thời gian <code>ms</code> bên dưới là một lần chạy đo trên máy soạn (<code>macOS arm64, Node v26.8.1</code>) — máy bạn sẽ khác, còn mức giảm dung lượng byte sẽ tương đương sát nút:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-4-idempotent-batch/03-mo-phong-nen-theo-lo.mjs</span>
<span class="tok-comment">// Đo THẬT tỷ lệ nén và thời gian CPU với node:zlib (gzip và zstd) theo kích thước lô (1 vs 10 vs 50 vs 200 bản ghi)</span>
<span class="tok-comment">// Chạy: node chay/kafka-2-4-idempotent-batch/03-mo-phong-nen-theo-lo.mjs</span>

import zlib from 'node:zlib';
import { performance } from 'node:perf_hooks';

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Demo 3: Đo thật nén theo LÔ (batch-level compression) với node:zlib ===&#92;n');

const hasZstd = typeof zlib.zstdCompressSync === 'function';
console.log(&#96;Môi trường chạy: Node &#36;{process.version} (&#36;{process.platform} &#36;{process.arch}) | zstd sẵn có: &#36;{hasZstd ? 'CÓ' : 'KHÔNG (cần Node 22.15+)'}&#92;n&#96;);

function buildEvents(count) {
  const rooms = ['LAB-IOT-01', 'LAB-NET-02', 'LAB-AI-03', 'LAB-EMB-04'];
  const statuses = ['CONFIRMED', 'CHECKED_IN', 'EXTENDED', 'COMPLETED'];
  const list = [];
  for (let i = 0; i &lt; count; i++) {
    list.push(
      JSON.stringify({
        eventId: &#96;evt-2026-12-07-&#36;{String(i + 1).padStart(6, '0')}&#96;,
        eventType: 'labflow.room.booking.updated',
        schemaVersion: 2,
        campus: 'UNIV-MAIN',
        roomId: rooms[i % rooms.length],
        studentCode: &#96;SE18&#36;{String(1000 + (i % 400))}&#96;,
        status: statuses[i % statuses.length],
        temperatureC: Number((22.5 + (i % 15) * 0.2).toFixed(1)),
        powerWatts: 420 + (i % 80),
        recordedAt: &#96;2026-12-07T08:&#36;{String(Math.floor(i / 60) % 60).padStart(2, '0')}:&#36;{String(i % 60).padStart(2, '0')}Z&#96;,
      }) + '&#92;n'
    );
  }
  return list;
}

const TOTAL = 400;
const lines = buildEvents(TOTAL);
const batchSizes = [1, 10, 50, 200];

function measureCodec(name, compressFn, decompressFn, recordsPerBatch) {
  let rawBytes = 0;
  let compBytes = 0;
  let compMs = 0;
  let decompMs = 0;

  for (let i = 0; i &lt; lines.length; i += recordsPerBatch) {
    const payload = Buffer.from(lines.slice(i, i + recordsPerBatch).join(''), 'utf8');
    rawBytes += payload.length;

    const t0 = performance.now();
    const compressed = compressFn(payload);
    const t1 = performance.now();
    const restored = decompressFn(compressed);
    const t2 = performance.now();

    if (restored.length !== payload.length) throw new Error('Giải nén lệch kích thước!');
    compBytes += compressed.length;
    compMs += t1 - t0;
    decompMs += t2 - t1;
  }

  const savedPct = ((1 - compBytes / rawBytes) * 100).toFixed(1);
  return { name, rawBytes, compBytes, savedPct, compMs: compMs.toFixed(2), decompMs: decompMs.toFixed(2) };
}

console.log(&#96;Bộ dữ liệu: &#36;{TOTAL} bản ghi JSON sự kiện LabFlow (mỗi bản ghi ~&#36;{Buffer.byteLength(lines[0])} byte, tổng thô cố định &#36;{Buffer.byteLength(lines.join(''))} B)&#92;n&#96;);

for (const n of batchSizes) {
  console.log(&#96;--- Kích thước lô: &#36;{n} bản ghi / lô (&#36;{TOTAL / n} lô tổng cộng) ---&#96;);
  const rows = [
    measureCodec('none', (b) =&gt; b, (b) =&gt; b, n),
    measureCodec('gzip', (b) =&gt; zlib.gzipSync(b), (b) =&gt; zlib.gunzipSync(b), n),
  ];
  if (hasZstd) {
    rows.push(measureCodec('zstd', (b) =&gt; zlib.zstdCompressSync(b), (b) =&gt; zlib.zstdDecompressSync(b), n));
  }
  for (const r of rows) {
    console.log(
      &#96;  &#36;{r.name.padEnd(4)} | thô=&#36;{String(r.rawBytes).padStart(6)} B -&gt; nén=&#36;{String(r.compBytes).padStart(6)} B &#96; +
      &#96;(giảm &#36;{r.savedPct.padStart(5)}%) | nén=&#36;{r.compMs.padStart(5)} ms | giải nén=&#36;{r.decompMs.padStart(5)} ms&#96;
    );
  }
  console.log('');
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 3: Đo thật nén theo LÔ (batch-level compression) với node:zlib ===

Môi trường chạy: Node v26.8.1 (darwin arm64) | zstd sẵn có: CÓ

Bộ dữ liệu: 400 bản ghi JSON sự kiện LabFlow (mỗi bản ghi ~259 byte, tổng thô cố định 103500 B)

--- Kích thước lô: 1 bản ghi / lô (400 lô tổng cộng) ---
  none | thô=103500 B -&gt; nén=103500 B (giảm   0.0%) | nén= 0.04 ms | giải nén= 0.06 ms
  gzip | thô=103500 B -&gt; nén= 89511 B (giảm  13.5%) | nén= 9.03 ms | giải nén= 2.91 ms
  zstd | thô=103500 B -&gt; nén= 87434 B (giảm  15.5%) | nén= 3.70 ms | giải nén= 3.00 ms

--- Kích thước lô: 10 bản ghi / lô (40 lô tổng cộng) ---
  none | thô=103500 B -&gt; nén=103500 B (giảm   0.0%) | nén= 1.66 ms | giải nén= 0.01 ms
  gzip | thô=103500 B -&gt; nén= 16763 B (giảm  83.8%) | nén= 1.02 ms | giải nén= 0.27 ms
  zstd | thô=103500 B -&gt; nén= 16051 B (giảm  84.5%) | nén= 0.44 ms | giải nén= 0.25 ms

--- Kích thước lô: 50 bản ghi / lô (8 lô tổng cộng) ---
  none | thô=103500 B -&gt; nén=103500 B (giảm   0.0%) | nén= 0.00 ms | giải nén= 0.00 ms
  gzip | thô=103500 B -&gt; nén=  8451 B (giảm  91.8%) | nén= 0.44 ms | giải nén= 0.07 ms
  zstd | thô=103500 B -&gt; nén=  7110 B (giảm  93.1%) | nén= 0.14 ms | giải nén= 0.07 ms

--- Kích thước lô: 200 bản ghi / lô (2 lô tổng cộng) ---
  none | thô=103500 B -&gt; nén=103500 B (giảm   0.0%) | nén= 0.00 ms | giải nén= 0.00 ms
  gzip | thô=103500 B -&gt; nén=  6359 B (giảm  93.9%) | nén= 0.34 ms | giải nén= 0.08 ms
  zstd | thô=103500 B -&gt; nén=  3913 B (giảm  96.2%) | nén= 0.09 ms | giải nén= 0.05 ms</div>

<p>Nhìn bốn cụm số đo thật trên đúng <code>103.500 B</code> dữ liệu JSON của LabFlow:</p>
<ul>
  <li>Khi chỉ gom <strong>1 bản ghi/lô</strong>, <code>gzip</code> chỉ giảm vỏn vẹn <code>13,5%</code> mà tốn tới <code>9,03 ms</code> CPU; <code>zstd</code> giảm <code>15,5%</code> trong <code>3,70 ms</code>.</li>
  <li>Vừa tăng lên <strong>10 bản ghi/lô</strong>, mức tiết kiệm nhảy vọt từ ~<code>15%</code> lên <strong><code>84,5%</code></strong> (<code>103.500 B → 16.051 B</code>), đồng thời thời gian CPU nén lại <em>giảm mạnh</em> (<code>3,70 ms → 0,44 ms</code>) vì bộ nén chỉ phải dựng từ điển 40 lần thay vì 400 lần!</li>
  <li>Ở <strong>200 bản ghi/lô</strong>, <code>zstd</code> ép <code>103.500 B</code> xuống chỉ còn <strong><code>3.913 B</code> (giảm 96,2%)</strong> trong <code>0,09 ms</code> — thắng <code>gzip</code> (<code>6.359 B</code> trong <code>0,34 ms</code>) ở <em>cả</em> kích thước lẫn tốc độ! (Lưu ý: dữ liệu thật chứa văn bản tự do nhiều ký tự ngẫu nhiên sẽ nén ít hơn JSON cảm biến có cấu trúc lặp, nên luôn đo trên dữ liệu thật của bạn — và khi chuyển từ JSON sang Avro/Protobuf ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>, bản ghi thô vốn đã gọn hơn sẵn trước cả bước nén lô!)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt <code>compression.type=gzip</code> trên Topic trong khi Producer gửi <code>lz4</code> (hoặc bật nén nhưng để <code>linger.ms=0</code>).</strong> Hai sát thủ hiệu năng âm thầm: (1) Hễ <code>compression.type</code> ở cấp topic khác với chuẩn nén của Producer (bất kỳ giá trị nào khác mặc định <code>producer</code>), broker buộc phải giải nén mọi lô gửi tới rồi nén lại sang chuẩn của topic — đốt sạch CPU broker trên toàn cụm! Hãy giữ topic ở <code>compression.type=producer</code> và chọn chuẩn nén ở phía Producer. (2) Bật nén nhưng không gom lô (1 bản ghi/lô) sẽ tốn CPU mà gần như chẳng tiết kiệm được byte nào, đúng như Demo 3 vừa chứng minh.</p></div>

<h3>4. Chọn hồ sơ tối ưu, kiểm định bằng Java (JDK 21) và mã Producer thật ở Java / Node.js</h3>
<p>Trước khi gõ cấu hình lên production, hãy chọn rõ một hồ sơ theo tính chất luồng dữ liệu thay vì đoán mò thông số:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">API nhạy độ trễ (đặt phòng LabFlow)</div><div class="lz-nsub"><code>enable.idempotence=true</code>, <code>acks=all</code>, <code>batch.size=16384</code> (16 KiB), <code>linger.ms=5</code> (mặc định Kafka 4.0), <code>compression.type=lz4</code>. Độ trễ đuôi thấp, lọc trùng sạch sẽ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Cảm biến / telemetry thông lượng cao (IoT LabFlow)</div><div class="lz-nsub"><code>enable.idempotence=true</code>, <code>batch.size=65536</code> (64 KiB), <code>linger.ms=20</code>, <code>compression.type=zstd</code> (hoặc <code>lz4</code> nếu CPU máy gửi yếu). Giảm mạnh số request mạng lẫn dung lượng đĩa.</div></div></div>
  <div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Dữ liệu nhị phân đã nén sẵn</div><div class="lz-nsub">Giữ <code>compression.type=none</code> (đừng phí CPU nén lại ảnh JPEG/MP4/PDF; tốt hơn nữa là đẩy tệp lớn lên kho đối tượng như Cloudflare R2 rồi chỉ gửi đường dẫn siêu dữ liệu vào Kafka!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Tài chính / an toàn xuyên khởi động lại</div><div class="lz-nsub">Producer idempotent chỉ bảo vệ một phiên — hãy kết hợp với Consumer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>), Transaction (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>), hoặc mẫu Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>).</div></div></div>
</div>

<p><strong>Chạy Demo 4 (Java thuần trên OpenJDK 21)</strong> để tự động kiểm định 5 hồ sơ cấu hình Producer về ràng buộc idempotence, ngân sách bộ nhớ theo số partition (<code>số partition × batch.size × 2</code> so với <code>buffer.memory</code>), lỗi lệch chuẩn nén giữa Producer và Topic, cùng bẫy độ trễ:</p>

<pre><code class="language-java"><span class="tok-comment">// chay/kafka-2-4-idempotent-batch/04-mo-phong-java-batch-profile.java</span>
<span class="tok-comment">// Mô phỏng bộ kiểm định cấu hình Producer (idempotence + batching + compression + khớp topic)</span>
<span class="tok-comment">// Chạy: java chay/kafka-2-4-idempotent-batch/04-mo-phong-java-batch-profile.java</span>

import java.util.*;

public class BatchProfileAuditor {
  record Profile(
      String name,
      String acks,
      boolean enableIdempotence,
      int maxInFlight,
      int batchSizeBytes,
      int lingerMs,
      String producerCompression,
      String topicCompression, <span class="tok-comment">// "producer" là mặc định khuyến nghị của Kafka broker</span>
      long bufferMemoryBytes,
      int partitions,
      int maxRequestSizeBytes,
      boolean latencySensitiveApi
  ) {}

  static List&lt;String&gt; audit(Profile p) {
    List&lt;String&gt; notes = new ArrayList&lt;&gt;();

    <span class="tok-comment">// 1. Ràng buộc cứng của enable.idempotence=true</span>
    if (p.enableIdempotence) {
      if (!"all".equals(p.acks) &amp;&amp; !"-1".equals(p.acks)) {
        notes.add("CONFIG_EXCEPTION: enable.idempotence=true bắt buộc acks=all (-1), đang đặt acks=" + p.acks);
      }
      if (p.maxInFlight &gt; 5 || p.maxInFlight &lt; 1) {
        notes.add("CONFIG_EXCEPTION: enable.idempotence=true bắt buộc max.in.flight.requests.per.connection trong 1..5, đang đặt " + p.maxInFlight);
      }
    }

    <span class="tok-comment">// 2. batch.size so với max.request.size và buffer.memory</span>
    if (p.batchSizeBytes &gt; p.maxRequestSizeBytes) {
      notes.add("WARN: batch.size (" + p.batchSizeBytes + " B) &gt; max.request.size (" + p.maxRequestSizeBytes + " B) -&gt; lô không bao giờ đạt trần cấu hình.");
    }
    long activeMemoryBytes = (long) p.batchSizeBytes * p.partitions * 2L; <span class="tok-comment">// ước lượng 2 lô đang chờ/partition</span>
    if (activeMemoryBytes &gt; p.bufferMemoryBytes) {
      notes.add("WARN: " + p.partitions + " partition × 2 lô × " + (p.batchSizeBytes / 1024)
          + " KiB = " + (activeMemoryBytes / 1024) + " KiB &gt; buffer.memory ("
          + (p.bufferMemoryBytes / 1024) + " KiB) -&gt; nguy cơ send() bị chặn chờ max.block.ms!");
    }

    <span class="tok-comment">// 3. Lệch compression.type giữa Producer và Topic -&gt; Broker giải nén rồi nén lại!</span>
    if (!"producer".equals(p.topicCompression) &amp;&amp; !p.topicCompression.equals(p.producerCompression)) {
      notes.add("WARN: LỆCH NÉN — Producer gửi '" + p.producerCompression + "' nhưng Topic ép '"
          + p.topicCompression + "' -&gt; Broker phải giải nén + nén lại MỌI lô (tốn CPU broker)!");
    }

    <span class="tok-comment">// 4. Nén bật nhưng linger.ms=0 -&gt; lô thường rất nhỏ</span>
    if (!"none".equals(p.producerCompression) &amp;&amp; p.lingerMs == 0) {
      notes.add("WARN: Bật nén '" + p.producerCompression + "' nhưng linger.ms=0 -&gt; khi tải vừa/nhẹ lô chỉ 1-2 bản ghi, tỷ lệ nén thấp.");
    }

    <span class="tok-comment">// 5. API trực tuyến nhạy độ trễ nhưng linger.ms quá lớn</span>
    if (p.latencySensitiveApi &amp;&amp; p.lingerMs &gt; 50) {
      notes.add("WARN: API trực tuyến nhạy độ trễ đặt linger.ms=" + p.lingerMs
          + " ms -&gt; cộng thẳng vào độ trễ phản hồi người dùng.");
    }

    return notes;
  }

  public static void main(String[] args) {
    System.out.println("[MÔ PHỎNG — không phải Kafka thật]");
    System.out.println("=== Demo 4 (Java JDK 21): Kiểm định 5 hồ sơ Idempotence + Batching + Compression ===&#92;n");

    List&lt;Profile&gt; list = List.of(
        new Profile(
            "1) LabFlow Booking API (nhạy độ trễ, mặc định Kafka 4.x + lz4)",
            "all", true, 5, 16 * 1024, 5, "lz4", "producer",
            32L * 1024 * 1024, 6, 1024 * 1024, true),
        new Profile(
            "2) LabFlow IoT Telemetry (thông lượng cao, gom lô 64 KiB + zstd)",
            "all", true, 5, 64 * 1024, 20, "zstd", "producer",
            64L * 1024 * 1024, 12, 1024 * 1024, false),
        new Profile(
            "3) Bẫy: Producer nén lz4 nhưng Topic ép compression.type=gzip",
            "all", true, 5, 32 * 1024, 10, "lz4", "gzip",
            32L * 1024 * 1024, 6, 1024 * 1024, false),
        new Profile(
            "4) Bẫy: 200 partition × batch.size=256 KiB nhưng buffer.memory=32 MiB",
            "all", true, 5, 256 * 1024, 15, "lz4", "producer",
            32L * 1024 * 1024, 200, 1024 * 1024, false),
        new Profile(
            "5) Bẫy: Bật idempotence=true nhưng nâng max.in.flight=8 &amp; API linger=200ms",
            "all", true, 8, 32 * 1024, 200, "zstd", "producer",
            32L * 1024 * 1024, 6, 1024 * 1024, true)
    );

    int ok = 0, err = 0, warn = 0;
    for (Profile p : list) {
      List&lt;String&gt; issues = audit(p);
      boolean hasErr = issues.stream().anyMatch(s -&gt; s.startsWith("CONFIG_EXCEPTION"));
      String status = hasErr ? "LỖI KHỞI TẠO" : (issues.isEmpty() ? "ĐẠT CHUẨN" : "CẢNH BÁO");
      if (hasErr) err++; else if (issues.isEmpty()) ok++; else warn++;

      System.out.println("[" + status + "] " + p.name);
      System.out.println("  idempotence=" + p.enableIdempotence + ", acks=" + p.acks
          + ", max.in.flight=" + p.maxInFlight + ", batch.size=" + (p.batchSizeBytes / 1024) + " KiB"
          + ", linger.ms=" + p.lingerMs + ", codec=" + p.producerCompression + " (topic=" + p.topicCompression + ")");
      if (issues.isEmpty()) {
        System.out.println("  -&gt; Hợp lệ, không recompression, cân bằng tốt độ trễ / băng thông / RAM.");
      } else {
        for (String msg : issues) System.out.println("  -&gt; " + msg);
      }
      System.out.println();
    }

    System.out.println("Tổng kết: ĐẠT=" + ok + " | LỖI KHỞI TẠO=" + err + " | CẢNH BÁO=" + warn);
  }
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Demo 4 (Java JDK 21): Kiểm định 5 hồ sơ Idempotence + Batching + Compression ===

[ĐẠT CHUẨN] 1) LabFlow Booking API (nhạy độ trễ, mặc định Kafka 4.x + lz4)
  idempotence=true, acks=all, max.in.flight=5, batch.size=16 KiB, linger.ms=5, codec=lz4 (topic=producer)
  -&gt; Hợp lệ, không recompression, cân bằng tốt độ trễ / băng thông / RAM.

[ĐẠT CHUẨN] 2) LabFlow IoT Telemetry (thông lượng cao, gom lô 64 KiB + zstd)
  idempotence=true, acks=all, max.in.flight=5, batch.size=64 KiB, linger.ms=20, codec=zstd (topic=producer)
  -&gt; Hợp lệ, không recompression, cân bằng tốt độ trễ / băng thông / RAM.

[CẢNH BÁO] 3) Bẫy: Producer nén lz4 nhưng Topic ép compression.type=gzip
  idempotence=true, acks=all, max.in.flight=5, batch.size=32 KiB, linger.ms=10, codec=lz4 (topic=gzip)
  -&gt; WARN: LỆCH NÉN — Producer gửi 'lz4' nhưng Topic ép 'gzip' -&gt; Broker phải giải nén + nén lại MỌI lô (tốn CPU broker)!

[CẢNH BÁO] 4) Bẫy: 200 partition × batch.size=256 KiB nhưng buffer.memory=32 MiB
  idempotence=true, acks=all, max.in.flight=5, batch.size=256 KiB, linger.ms=15, codec=lz4 (topic=producer)
  -&gt; WARN: 200 partition × 2 lô × 256 KiB = 102400 KiB &gt; buffer.memory (32768 KiB) -&gt; nguy cơ send() bị chặn chờ max.block.ms!

[LỖI KHỞI TẠO] 5) Bẫy: Bật idempotence=true nhưng nâng max.in.flight=8 &amp; API linger=200ms
  idempotence=true, acks=all, max.in.flight=8, batch.size=32 KiB, linger.ms=200, codec=zstd (topic=producer)
  -&gt; CONFIG_EXCEPTION: enable.idempotence=true bắt buộc max.in.flight.requests.per.connection trong 1..5, đang đặt 8
  -&gt; WARN: API trực tuyến nhạy độ trễ đặt linger.ms=200 ms -&gt; cộng thẳng vào độ trễ phản hồi người dùng.

Tổng kết: ĐẠT=2 | LỖI KHỞI TẠO=1 | CẢNH BÁO=2</div>

<p>Giờ đưa đúng các cấu hình đó vào lệnh CLI broker và mã Producer thật ở Java / Spring Boot / Node.js. <em>(Lệnh CLI và các đoạn mã client dưới đây không chạy trong bài — cần broker Kafka thật dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>; hành vi tương đương đã chạy ở Demo 1–4 phía trên.)</em></p>

<p><strong>Phía Broker / Topic — giữ <code>compression.type=producer</code> để broker không bao giờ nén lại:</strong></p>
<pre><code class="language-bash"><span class="tok-comment"># Không chạy trong bài — cần broker Kafka thật (Bài 0.2)</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create --topic labflow.iot.telemetry --partitions 6 --replication-factor 1 --config compression.type=producer</code></pre>

<p><strong>Mã Java <code>KafkaProducer</code> thật (hồ sơ cảm biến IoT LabFlow thông lượng cao với <code>zstd</code> + lô 64 KiB + chờ 20 ms):</strong></p>
<pre><code class="language-java"><span class="tok-comment">// Không chạy trong bài — cần broker Kafka thật (Bài 0.2) và phụ thuộc kafka-clients</span>
import org.apache.kafka.clients.producer.*;
import org.apache.kafka.common.serialization.StringSerializer;
import java.util.Properties;

Properties props = new Properties();
props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());

<span class="tok-comment">// Idempotence (ghi tường minh dù đã là mặc định từ Kafka 3.0 / 4.x)</span>
props.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, true);
props.put(ProducerConfig.ACKS_CONFIG, "all");
props.put(ProducerConfig.MAX_IN_FLIGHT_REQUESTS_PER_CONNECTION, 5);

<span class="tok-comment">// Gom lô + nén Zstandard (tối ưu cho luồng JSON cảm biến thông lượng cao)</span>
props.put(ProducerConfig.BATCH_SIZE_CONFIG, 65_536);       <span class="tok-comment">// trần 64 KiB mỗi lô/partition</span>
props.put(ProducerConfig.LINGER_MS_CONFIG, 20);            <span class="tok-comment">// đợi tối đa 20 ms để gom thêm bản ghi</span>
props.put(ProducerConfig.COMPRESSION_TYPE_CONFIG, "zstd"); <span class="tok-comment">// hoặc "lz4" nếu muốn nhẹ CPU máy gửi</span>
props.put(ProducerConfig.BUFFER_MEMORY_CONFIG, 67_108_864L); <span class="tok-comment">// vùng đệm chung 64 MiB</span>

try (KafkaProducer&lt;String, String&gt; producer = new KafkaProducer&lt;&gt;(props)) {
  <span class="tok-comment">// Gửi bất đồng bộ trong vòng lặp để RecordAccumulator thực sự gom lô được!</span>
  for (int i = 0; i &lt; 200; i++) {
    String key = "LAB-IOT-0" + (i % 4 + 1);
    String val = "{&#92;"sensorSeq&#92;":" + i + ",&#92;"tempC&#92;":24.3}";
    producer.send(new ProducerRecord&lt;&gt;("labflow.iot.telemetry", key, val), (meta, err) -&gt; {
      if (err != null) System.err.println("Send failed: " + err.getMessage());
    });
  }
  producer.flush(); <span class="tok-comment">// đợi toàn bộ lô trong bộ đệm hoàn tất trước khi đóng</span>
}</code></pre>

<p><strong>Cấu hình Spring Boot <code>application.yml</code> thật (Spring for Apache Kafka — học trọn vẹn ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>):</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># Không chạy trong bài — cấu hình Spring Boot cho Spring for Apache Kafka</span>
spring:
  kafka:
    bootstrap-servers: localhost:9092
    producer:
      acks: all
      batch-size: 65536
      compression-type: lz4
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.apache.kafka.common.serialization.StringSerializer
      properties:
        enable.idempotence: true
        linger.ms: 10
        max.in.flight.requests.per.connection: 5</code></pre>

<p><strong>Mã Node.js Producer thật — chú ý khác biệt lớn giữa <code>KafkaJS</code> với Java / <code>librdkafka</code>!</strong> Khác với <code>KafkaProducer</code> của Java, <code>KafkaJS</code> <strong>không</strong> chạy luồng nền <code>RecordAccumulator</code> theo <code>linger.ms</code> và <code>batch.size</code>: mỗi lời gọi <code>producer.send()</code> đẩy ngay mảng <code>messages</code> bạn truyền vào thành một request! Nghĩa là ở <code>KafkaJS</code>, <strong>bạn phải gom lô tường minh trong mã ứng dụng</strong> (gom nhiều phần tử vào mảng <code>messages</code> hoặc gọi <code>producer.sendBatch()</code>). Ngoài ra, <code>KafkaJS</code> chỉ tích hợp sẵn <code>CompressionTypes.GZIP</code>, còn <code>LZ4</code>, <code>Snappy</code> và <code>ZSTD</code> cần đăng ký thêm gói codec bên ngoài (nhớ kiểm tra hỗ trợ codec và hoạt động bảo trì dự án trên GitHub/npm trước khi chọn). Nếu dịch vụ Node.js của bạn cần gom lô tự động ở tầng nền (<code>linger.ms</code>, <code>batch.size</code>), nén <code>lz4</code>/<code>zstd</code> có sẵn và idempotence hiệu năng C của <code>librdkafka</code>, hãy cân nhắc <code>@confluentinc/kafka-javascript</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a> — nhớ bật tường minh <code>enable.idempotence: true</code> vì mặc định của <code>librdkafka</code> là <code>false</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Không chạy trong bài — cần broker Kafka thật (Bài 0.2) và đã cài gói kafkajs</span>
import { Kafka, Partitioners, CompressionTypes } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-iot-ingestor', brokers: ['localhost:9092'] });
const producer = kafka.producer({
  createPartitioner: Partitioners.DefaultPartitioner,
  idempotent: true,        <span class="tok-comment">// tính năng experimental ở KafkaJS — đối chiếu kafka.js.org</span>
  maxInFlightRequests: 1,  <span class="tok-comment">// khuyến nghị đi kèm chế độ idempotent của KafkaJS</span>
});

await producer.connect();
try {
  <span class="tok-comment">// Gom lô tường minh trong KafkaJS: đẩy 50 sự kiện trong MỘT request + nén trọn lô</span>
  const batchMessages = Array.from({ length: 50 }, (_, i) =&gt; ({
    key: &#96;LAB-IOT-0&#36;{(i % 4) + 1}&#96;,
    value: JSON.stringify({ sensorSeq: i, tempC: 24.3, recordedAt: new Date().toISOString() }),
  }));

  await producer.send({
    topic: 'labflow.iot.telemetry',
    acks: -1,                         <span class="tok-comment">// -1 = toàn bộ ISR</span>
    compression: CompressionTypes.GZIP, <span class="tok-comment">// tích hợp sẵn; LZ4/Snappy/ZSTD cần codec ngoài ở KafkaJS</span>
    messages: batchMessages,
  });
} finally {
  await producer.disconnect();
}</code></pre>

<div class="note-ct"><strong>Liên hệ thực tế với <code>cuongthai.com</code>:</strong> Trên một VPS 6 GB RAM nơi từng gigabyte đĩa và băng thông đều quý (và ảnh/video đã được tách sang Cloudflare R2 thay vì nhồi vào CSDL), có hai bài học áp dụng ngay: (1) tuyệt đối không đẩy tệp ảnh/PDF hàng megabyte vào Kafka — lưu tệp trên R2 rồi chỉ phát sự kiện siêu dữ liệu gọn nhẹ nén bằng <code>lz4</code>/<code>zstd</code>; (2) nhớ lại sự cố thật ngày 19–20/08/2026 khi phát hành app desktop của <code>cuongthai.com</code>, nhiều phiên làm việc cùng bấm phát hành mà thiếu chốt chống trùng chung đã gây 11 lần tăng phiên bản và dựng đè hai lượt — đúng cùng một bản chất "lặp xuyên phiên" như Kịch bản C của Demo 1 khi Producer khởi động lại nhận PID mới!</div>

<h3>5. Câu hỏi "nếu… thì sao", bằng chứng thực tế và góc nhìn kẻ xấu</h3>
<ul>
  <li><strong>Nếu một bản ghi đơn lẻ lớn hơn <code>batch.size</code> (ví dụ sự kiện JSON 30 KiB khi <code>batch.size=16 KiB</code>) thì sao?</strong> Kafka <em>không</em> bỏ rơi hay chặt nhỏ bản ghi đó. Thay vào đó, <code>RecordAccumulator</code> cấp riêng một vùng đệm dùng một lần cho bản ghi quá khổ này và gửi đi ngay (không gom lô), miễn là nó còn nhỏ hơn <code>max.request.size</code> và <code>message.max.bytes</code> phía broker. Nếu đa số sự kiện của bạn nặng 25–30 KiB, hãy nâng <code>batch.size</code> (ví dụ <code>131072</code> = 128 KiB) để nhiều bản ghi thực sự gom và nén chung được với nhau.</li>
  <li><strong>Nếu đặt <code>linger.ms=100</code> ms trên một topic vắng chỉ có 1 sự kiện mỗi giây thì sao?</strong> Mọi sự kiện đều phải chờ đủ <code>100</code> ms mới rời khỏi Producer, trong khi mỗi lô rốt cuộc vẫn chỉ có đúng 1 sự kiện! Chỉnh <code>linger.ms</code> chỉ có lãi khi thực sự có nhiều bản ghi cùng rơi vào một partition trong khung thời gian đó.</li>
  <li><strong>Nếu bật <code>enable.idempotence=true</code> và giữ <code>max.in.flight.requests.per.connection=5</code> thì thứ tự khi retry CÓ CÒN được giữ không?</strong> Có! Như Kịch bản B của Demo 1 đã chứng minh, broker theo dõi cửa sổ trượt 5 lô cho mỗi <code>(PID, partition)</code> và từ chối mọi lô nhảy cóc bằng <code>OutOfOrderSequenceException</code> cho tới khi lô số thứ tự nhỏ hơn thành công trước. Bạn vừa có thông lượng cao (gửi gối đầu 5 request), vừa giữ nguyên thứ tự nghiêm ngặt trong partition.</li>
  <li><strong>Nếu Producer nén lô bằng <code>zstd</code> thì phía Consumer có phải cấu hình gì thêm để đọc không?</strong> Không! Phần đầu mỗi lô mang sẵn thẻ đánh dấu thuật toán nén. Client Consumer tự nhận diện (<code>gzip</code>, <code>snappy</code>, <code>lz4</code>, <code>zstd</code>) và giải nén trong suốt — miễn là thư viện Consumer có hỗ trợ chuẩn nén đó (tích hợp sẵn trong Java <code>kafka-clients</code>; với Node.js <code>KafkaJS</code> thì phải nhớ đăng ký codec tương ứng ở cả phía Consumer!).</li>
</ul>

<p><strong>Bằng chứng thực tế (nguồn chính thống):</strong></p>
<ul>
  <li><strong>Blog kỹ thuật Confluent (2017) — <em>"Exactly-once Semantics Are Possible: Here's How Apache Kafka Does It"</em>:</strong> Trình bày chi tiết cách Apache Kafka 0.11 đưa vào Producer idempotent (<code>PID + Sequence Number</code> theo từng partition) làm nền móng trước khi xây tiếp tầng transaction — giải thích vì sao việc theo dõi số thứ tự ở broker tốn chi phí tối thiểu nhưng triệt sạch trùng lặp do retry mạng.</li>
  <li><strong>Tài liệu chính thức Apache Kafka (KIP-679, KIP-480/KIP-794, KIP-1030):</strong> Ghi lại rõ quá trình tiến hoá mặc định của Producer: bản 3.0 bật mặc định <code>acks=all</code> + <code>enable.idempotence=true</code>; bản 2.4 và 3.3 giới thiệu Sticky Partitioner để bản ghi không key dồn đầy lô nhanh hơn thay vì rải lô 1 bản ghi sang mọi partition; và <strong>bản 4.0 (2025)</strong> nâng mặc định <code>linger.ms</code> từ <code>0</code> lên <code>5</code> ms để mọi hệ thống tự hưởng lợi từ gom lô ngay từ đầu.</li>
  <li><strong>Blog kỹ thuật Cloudflare (19/07/2022) — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>:</strong> Mô tả việc vận hành 14 cụm Kafka (~330 node trải nhiều trung tâm dữ liệu) từ 2014 xử lý hơn một nghìn tỉ tin nhắn liên dịch vụ với quy định một kiểu Protobuf mỗi topic. <em>(Suy luận của bài học, không phải lời Cloudflare: ở quy mô liên trung tâm dữ liệu như vậy, định dạng dữ liệu gọn kết hợp gom lô và nén là yếu tố giữ chi phí đường truyền và đĩa broker nằm trong tầm kiểm soát.)</em></li>
</ul>

<div class="callout danger"><p><strong>Góc nhìn kẻ xấu (kịch bản giả định — Bom nén &amp; Vượt mặt lọc trùng ở tầng ứng dụng):</strong><br>(1) <em>Bom nén (Compression Bomb) / Bơm dữ liệu ngẫu nhiên:</em> Giả sử một endpoint tiếp nhận sự kiện công khai chấp nhận HTTP body có header <code>Content-Encoding: gzip</code> nhưng chỉ kiểm tra kích thước nén (<code>Content-Length</code>) <strong>trước</strong> khi giải nén, rồi đẩy tiếp vào Kafka với <code>max.request.size</code> quá rộng. Kẻ xấu gửi một gói gzip cực nhỏ lọt qua chốt kiểm kích thước trên mạng, rồi khi API giải nén thì payload bung phồng khổng lồ trong RAM (làm sập API hoặc Consumer phía sau); <em>hoặc</em> bơm dữ liệu ngẫu nhiên không thể nén để lấp đầy <code>buffer.memory</code>, làm treo mọi lệnh <code>send()</code> hợp lệ do chạm <code>max.block.ms</code>.<br>(2) <em>Lợi dụng niềm tin sai vào <code>enable.idempotence=true</code> để phát lại yêu cầu (Replay Attack):</em> Lập trình viên tưởng Producer idempotent đã chống được thanh toán hay nhận mã giảm giá hai lần. Kẻ xấu chỉ việc gửi lại đúng gói HTTP POST đó hai lần: API gọi <code>producer.send()</code> hai lần, sinh hai số thứ tự hoàn toàn hợp lệ (<code>seq=10</code> và <code>seq=11</code>) — và Kafka vui vẻ ghi nhận cả hai!<br><strong>Cách phòng:</strong> Giới hạn chặt kích thước dữ liệu <strong>SAU khi giải nén</strong> (giải nén kiểu stream kèm ngưỡng byte tối đa) ngay ở cửa API trước khi gọi <code>send()</code>; đặt trần hợp lý cho <code>max.request.size</code> và <code>message.max.bytes</code> phía broker; gắn xác thực, giới hạn tần suất và <code>Idempotency-Key</code> ở tầng HTTP (<a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API 5.1</a>); chống trùng bằng khoá nghiệp vụ ở Consumer (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>); và cô lập dịch vụ ồn ào bằng ACL + hạn mức (broker quota) ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Khoá cứng <code>compression.type=producer</code> trên mọi topic qua Terraform / GitOps:</strong> Đội nền tảng (platform team) cố định cấu hình nén ở cấp topic là <code>producer</code> trong mẫu Hạ tầng dưới dạng mã (IaC) để broker không bao giờ tốn CPU nén lại, trong khi các đội dịch vụ tự chọn <code>lz4</code> (mặc định đa năng) hoặc <code>zstd</code> (luồng nặng băng thông/đĩa).</li>
  <li><strong>Theo dõi chỉ số sức khoẻ gom lô trên bảng giám sát Producer:</strong> Đội vận hành gắn cảnh báo và tinh chỉnh dựa trên bốn chỉ số JMX/Prometheus sẵn có (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>, <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>): <code>batch-size-avg</code> (quá nhỏ là bằng chứng chưa gom được lô!), <code>records-per-request-avg</code>, <code>compression-rate-avg</code> (gần bằng <code>1.0</code> nghĩa là nén gần như vô tác dụng), và <code>bufferpool-wait-time-ns-total</code> (thay cho metric cũ <code>bufferpool-wait-time-total</code> đã bị gỡ từ Kafka 4.0 — vọt khác 0 báo động <code>buffer.memory</code> đang tắc và chặn <code>send()</code>!).</li>
  <li><strong>Đo thử chuẩn nén trên dữ liệu staging thật trước khi đổi:</strong> Thay vì chép cấu hình trên mạng, kỹ sư phát lại 10 phút dữ liệu gần giống production trên staging để so <code>none</code> vs <code>lz4</code> vs <code>zstd</code> về CPU Producer, tốc độ phình đĩa Broker và độ trễ p99 Consumer.</li>
  <li><strong>Chạy test tích hợp bằng Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) kiểm tương thích codec đầu-cuối:</strong> Đặc biệt ở công ty đa ngôn ngữ (Producer Java + Consumer Node.js), CI phải kiểm tra Consumer thực sự giải nén được đúng chuẩn mà Producer gửi (bắt sớm lỗi quên đăng ký codec <code>zstd</code>/<code>lz4</code> ở <code>KafkaJS</code> trước khi deploy!).</li>
  <li><strong>Ghi rõ hợp đồng sự kiện và giới hạn kích thước cho từng topic:</strong> Chủ sở hữu topic tài liệu hoá kích thước bản ghi tối đa, chuẩn nén đang dùng và trường mã chống trùng nghiệp vụ (<code>eventId</code>) để các đội đọc dữ liệu biết chính xác hệ thống đảm bảo đến đâu.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher: "Producer idempotent (<code>enable.idempotence=true</code>) của Kafka ngăn bản ghi trùng khi thử lại bằng cách nào?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> Khi Producer khởi động, broker cấp cho nó một <strong>Producer ID (PID)</strong> và <strong>Epoch</strong> duy nhất. Với mỗi cặp <code>(topic, partition)</code>, Producer đánh <strong>Sequence Number</strong> tăng dần theo từng bản ghi bắt đầu từ <code>0</code> (đóng dấu <code>baseSequence</code> vào header mỗi lô; lô kế tiếp bắt đầu ở <code>baseSequence + số bản ghi</code>). Leader partition lưu bảng cửa sổ 5 lô gần nhất theo từng PID: nếu lô thử lại khớp mục đã lưu, broker bỏ qua việc ghi thêm và trả lại đúng ACK/offset cũ.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao bật idempotence lại bắt buộc <code>max.in.flight.requests.per.connection &lt;= 5</code>?" → Vì bộ nhớ lọc trùng trên broker chỉ lưu cửa sổ tối đa 5 lô gần nhất cho mỗi <code>(PID, partition)</code>; cho phép nhiều hơn 5 lô chưa ACK bay song song sẽ làm tràn cửa sổ này.<br>
  <em>Lỗi trả lời hay gặp:</em> Nói rằng "Kafka so sánh nội dung payload/key để lọc trùng" — Kafka không bao giờ băm nội dung nghiệp vụ của bạn; nó chỉ kiểm đúng bộ <code>(PID, Epoch, SequenceNumber)</code>.</li>

  <li><strong>Junior: "Giải thích mối quan hệ giữa <code>batch.size</code> và <code>linger.ms</code>. Nếu tôi đặt <code>batch.size=64 KiB</code> và <code>linger.ms=20 ms</code> thì Producer có luôn phải chờ đủ 20 ms không?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> Không — Kafka dùng quy tắc <strong>HOẶC (OR)</strong> cho từng partition trong <code>RecordAccumulator</code>. Một lô được xuất đi ngay khi <strong>hoặc</strong> chạm đầy <code>batch.size</code> (64 KiB) <strong>hoặc</strong> đợi đủ <code>linger.ms</code> (20 ms), điều kiện nào tới trước kích hoạt trước. Lúc tải lớn lô đầy chỉ sau vài mili-giây và gửi ngay (như Hồ sơ 3 của Demo 2); lúc tải nhẹ nó đợi tối đa 20 ms để gom thêm bản ghi.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao Kafka 4.0 đổi mặc định <code>linger.ms</code> từ <code>0</code> lên <code>5</code> ms?" → Vì <code>linger.ms=0</code> hay đẩy đi những lô chỉ 1 bản ghi ở tải vừa, vừa tốn request mạng vừa làm nén kém hiệu quả; chờ tối đa 5 ms giúp gom lô tốt hơn hẳn mà gần như không ảnh hưởng độ trễ cảm nhận.<br>
  <em>Lỗi trả lời hay gặp:</em> Hiểu nhầm <code>batch.size</code> là ngưỡng tối thiểu ("chờ bằng được 64 KiB mới gửi") hoặc quên rằng gọi đồng bộ <code>send().get()</code> trong vòng lặp phá sạch hoàn toàn cơ chế gom lô.</li>

  <li><strong>1–2 năm kinh nghiệm: "Bạn vừa bật <code>compression.type=zstd</code> cho Producer nhưng lưu lượng mạng hầu như không giảm mà CPU máy gửi lại tăng. Hai nguyên nhân khả dĩ nhất là gì?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> Thứ nhất, <strong>Producer chưa thực sự gom lô được</strong> — do đặt <code>linger.ms=0</code> ở tải vừa, hoặc mã ứng dụng <code>await</code>/<code>.get()</code> từng bản ghi khiến mỗi lô chỉ chứa 1 bản ghi nhỏ (Demo 3 đo thật: <code>zstd</code> chỉ giảm ~15% ở 1 bản ghi/lô nhưng giảm &gt;93% khi gom từ 50 bản ghi/lô!). Thứ hai, dữ liệu gửi đi vốn đã nén sẵn hoặc có độ ngẫu nhiên cao (ảnh, video, chuỗi mã hoá). Điểm kiểm thêm phía broker: xem topic có đang giữ <code>compression.type=producer</code> hay bị ép chuẩn nén khác gây recompression.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Khi nào bạn chọn <code>lz4</code> thay vì <code>zstd</code>?" → Khi CPU ở Producer/Consumer là nút thắt hoặc dịch vụ yêu cầu độ trễ đuôi cực thấp, vì <code>lz4</code> nén và giải nén cực nhanh mà vẫn giảm dung lượng tốt; còn <code>zstd</code> nổi trội khi chi phí băng thông mạng (liên vùng cloud) hoặc lưu trữ đĩa lâu dài là vấn đề chính.<br>
  <em>Lỗi trả lời hay gặp:</em> Đặt chuẩn nén ở cấp topic khác với Producer làm broker phải giải nén rồi nén lại mọi lô.</li>

  <li><strong>3+ năm kinh nghiệm: "Dịch vụ thanh toán dùng đúng mặc định Kafka 4.x (<code>acks=all</code>, <code>enable.idempotence=true</code>), nhưng kế toán vẫn báo trừ tiền 2 lần sau một sự cố pod Kubernetes bị OOM-kill giữa chừng. Bản ghi trùng lọt vào Kafka bằng cách nào và bạn sửa kiến trúc ra sao?"</strong><br>
  <em>Câu trả lời mẫu ngắn:</em> <code>enable.idempotence=true</code> chỉ chống trùng khi retry <strong>trong cùng một phiên Producer (cùng một PID)</strong>. Khi pod bị OOM-kill ngay sau lúc broker đã ghi sự kiện (nhưng app chưa kịp lưu trạng thái đã xong), pod mới khởi động lại được cấp một <code>PID</code> hoàn toàn mới (với <code>seq=0</code>) rồi phát lại sự kiện thanh toán — broker coi đó là bản ghi mới hợp lệ (Kịch bản C của Demo 1). Cách sửa tận gốc theo kiến trúc: (1) gắn mã nghiệp vụ xác định <code>eventId</code> / <code>paymentId</code> và chống trùng bằng ràng buộc <code>UNIQUE</code> trong CSDL của Consumer (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>); (2) để ghi CSDL và phát sự kiện không lệch nhau phía Producer, dùng mẫu <strong>Transactional Outbox</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>); và (3) với đường ống thuần Kafka-sang-Kafka, dùng Kafka Transactions có <code>transactional.id</code> cố định (<a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Chỉ dùng Kafka Transactions có chặn được việc trừ tiền 2 lần khi gọi cổng thanh toán ngoài như VNPay hay Stripe không?" → Không! Transaction của Kafka chỉ bao trọn các topic và offset bên trong Kafka; tác dụng phụ gọi ra ngoài vẫn bắt buộc có idempotency key với cổng thanh toán cùng trạng thái chống trùng ở Consumer.<br>
  <em>Lỗi trả lời hay gặp:</em> Khuyên "cứ bật <code>enable.idempotence=true</code> hoặc hạ <code>max.in.flight=1</code> là hết" — cả hai đều không chặn được bản ghi trùng sinh ra sau khi Producer khởi động lại!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy đủ cả 4 chương trình mô phỏng trên máy bạn (<code>node chay/kafka-2-4-idempotent-batch/01-mo-phong-idempotent-pid-seq.mjs</code>, <code>02-mo-phong-batching-linger.mjs</code>, <code>03-mo-phong-nen-theo-lo.mjs</code> và <code>java chay/kafka-2-4-idempotent-batch/04-mo-phong-java-batch-profile.java</code>) rồi đối chiếu từng con số với phần giải thích trong bài.</li>
  <li><strong>Thí nghiệm 1 (Làm tràn cửa sổ lọc trùng 5 lô):</strong> Tạo bản sao của <code>01-mo-phong-idempotent-pid-seq.mjs</code>. Kịch bản A vốn đã kết thúc sau <code>seq=2</code>, nên hãy ghi nối thêm <code>5</code> lô nữa (<code>seq=3..7</code>), rồi gửi lại <code>seq=1</code> một lần nữa. Quan sát chuyện gì xảy ra khi <code>seq=1</code> đã bị đẩy khỏi cửa sổ <code>MAX_IN_FLIGHT_WINDOW = 5</code>: broker <strong>từ chối bằng <code>OutOfOrderSequenceException</code> và KHÔNG thêm dòng nào vào <code>partA.log</code></strong> (khác với lúc còn trong cửa sổ thì trả <code>DUPLICATE_ACK</code>) — hiểu tận gốc vì sao Kafka chốt trần <code>max.in.flight.requests.per.connection &lt;= 5</code>.</li>
  <li><strong>Thí nghiệm 2 (Đo ngưỡng <code>buffer.memory</code> khi Broker thoát tải chậm):</strong> Tạo bản sao của <code>02-mo-phong-batching-linger.mjs</code>. Ở Phần B, hạ <code>drainRateKbPerSec</code> từ <code>10</code> xuống <code>5</code> và tìm giá trị <code>bufferMemoryKb</code> nhỏ nhất (giữ <code>maxBlockMs = 500</code>) giúp <code>timeoutErrors === 0</code> suốt đợt tải 4 giây.</li>
  <li><strong>Thí nghiệm 3 (Khi nén gây HẠI — dữ liệu nhị phân ngẫu nhiên không nén được):</strong> Tạo bản sao của <code>03-mo-phong-nen-theo-lo.mjs</code> và thêm <code>import crypto from 'node:crypto';</code>. Sửa <code>buildEvents()</code> để đẩy thẳng <code>Buffer</code> nhị phân <code>crypto.randomBytes(256)</code> (<strong>không</strong> dùng <code>.toString('base64')</code> — vì base64 chỉ mang 6 bit mỗi ký tự nên <code>zlib</code> vẫn nén giảm được khoảng 23–25%!), sửa <code>measureCodec()</code> dùng <code>Buffer.concat(lines.slice(i, i + recordsPerBatch))</code> thay cho <code>.join('')</code>, và sửa dòng in tóm tắt bộ dữ liệu dùng <code>lines[0].length</code> cùng <code>Buffer.concat(lines).length</code> thay cho <code>Buffer.byteLength(...)</code>. Chạy lại và xem <code>savedPct</code> tụt gần về <code>0%</code> hoặc âm (ví dụ âm ở cỡ 1 bản ghi/lô do header nén) trong khi thời gian CPU vẫn tốn — chứng minh vì sao dữ liệu nhị phân đã nén nên đặt <code>compression.type=none</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn chạy sạch cả 4 tệp mô phỏng, thấy lần gửi lại <code>seq=1</code> (đã rơi khỏi cửa sổ 5 lô) ở Thí nghiệm 1 bị từ chối bằng lỗi sequence và <code>partA.log</code> không thêm dòng, tìm đúng ngưỡng <code>bufferMemoryKb</code> tối thiểu ở Thí nghiệm 2, và quan sát tỷ lệ nén gần 0%/âm trên <code>Buffer</code> nhị phân ngẫu nhiên ở Thí nghiệm 3 (sẵn sàng bước vào <a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2.5</a>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">enable.idempotence (Producer chống trùng lặp)</span><span class="v">Cờ cấu hình Producer (mặc định <code>true</code> từ Kafka 3.0 / 4.x) chặn ghi trùng và đảo thứ tự khi retry mạng trong một phiên Producer bằng bộ <code>(PID, Epoch, Sequence)</code>.</span></div>
  <div class="kv"><span class="k">Producer ID — PID &amp; Epoch (Mã định danh &amp; số phiên Producer)</span><span class="v">Danh tính phiên duy nhất do broker cấp qua <code>InitProducerId</code>; Producer khởi động lại nhận PID mới, nên không chống trùng xuyên restart.</span></div>
  <div class="kv"><span class="k">Sequence Number (Số thứ tự bản ghi)</span><span class="v">Bộ đếm tăng dần theo <strong>từng bản ghi</strong> riêng cho mỗi cặp <code>(PID, topic, partition)</code> (header mỗi lô mang <code>baseSequence</code>, lô kế tiếp bắt đầu ở <code>baseSequence + số bản ghi</code>), được broker đối chiếu với cửa sổ 5 lô gần nhất để bỏ qua bản thử lại trùng và từ chối lô nhảy cóc hoặc quá cũ (<code>OutOfOrderSequenceException</code>).</span></div>
  <div class="kv"><span class="k">RecordAccumulator (Bộ đệm gom lô)</span><span class="v">Vùng đệm trên RAM của Producer chứa các hàng đợi lô riêng theo từng partition chờ luồng nền <code>Sender</code> gom và gửi lên broker.</span></div>
  <div class="kv"><span class="k">batch.size (Kích thước lô tối đa)</span><span class="v">Trần byte của một lô trên mỗi partition (mặc định Kafka 4.x: <code>16384</code> = 16 KiB); chạm trần là lô sẵn sàng gửi ngay không cần chờ hết <code>linger.ms</code>.</span></div>
  <div class="kv"><span class="k">linger.ms (Thời gian chờ gom lô)</span><span class="v">Thời gian tối đa (ms) Producer nán lại chờ thêm bản ghi vào lô trước khi gửi đi (mặc định <code>5</code> ms từ Kafka 4.0 theo KIP-1030; trước đó <code>0</code>).</span></div>
  <div class="kv"><span class="k">buffer.memory (Trần RAM vùng đệm Producer)</span><span class="v">Tổng dung lượng RAM dùng chung cho mọi lô đang chờ trong <code>RecordAccumulator</code>; khi đầy, <code>send()</code> bị chặn tối đa <code>max.block.ms</code> trước khi ném lỗi.</span></div>
  <div class="kv"><span class="k">compression.type (Chuẩn nén theo lô)</span><span class="v">Thuật toán nén áp cho cả lô trên Producer (mặc định Kafka 4.x: <code>none</code>; các lựa chọn: <code>lz4</code>, <code>snappy</code>, <code>zstd</code>, <code>gzip</code>); luôn giữ topic ở <code>producer</code> để tránh broker nén lại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><code>enable.idempotence=true</code> (mặc định từ Kafka 3.0, đi kèm <code>acks=all</code> và <code>max.in.flight &lt;= 5</code> — luôn đặt tường minh để các chỉnh sửa <code>acks</code>/<code>retries</code> xung đột ném <code>ConfigException</code> thay vì bị client Java âm thầm tắt với log mức <code>INFO</code>) cấp <code>PID + Epoch</code> và đánh <code>Sequence Number</code> theo từng bản ghi trên mỗi partition (<code>baseSequence</code> ở header lô), giúp broker lọc trùng rớt ACK và giữ nguyên thứ tự trong cửa sổ trượt 5 lô.</li>
  <li>Producer idempotent chỉ có hiệu lực <strong>trong một phiên Producer</strong>: khởi động lại nhận PID mới vẫn có thể sinh trùng nghiệp vụ (Demo 1 Kịch bản C) — luôn kết hợp với Consumer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>) hoặc Transactional Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>).</li>
  <li><code>RecordAccumulator</code> xuất lô theo từng partition bằng quy tắc <strong>HOẶC (OR)</strong> — <strong>đầy <code>batch.size</code> (mặc định 16 KiB) HOẶC hết <code>linger.ms</code> (mặc định 5 ms từ Kafka 4.0)</strong> — cái nào đến trước gửi trước. Tuyệt đối không <code>await</code>/<code>.get()</code> từng lệnh <code>send()</code> trong vòng lặp kẻo phá hỏng hoàn toàn việc gom lô.</li>
  <li>Kafka nén <strong>trọn vẹn cả lô</strong> chứ không nén từng bản ghi lẻ: Demo 3 đo thật cho thấy <code>zstd</code> nhảy từ mức giảm <code>15,5%</code> (1 bản ghi/lô) lên tới <strong><code>96,2%</code></strong> (200 bản ghi/lô) mà tốc độ CPU trên mỗi byte còn nhanh hơn nhiều lần.</li>
  <li>Ưu tiên <code>lz4</code> cho dịch vụ đa năng cần nhẹ CPU và <code>zstd</code> cho luồng JSON/telemetry/liên vùng tốn băng thông và đĩa; luôn giữ cấp topic là <code>compression.type=producer</code> để broker không phải giải nén rồi nén lại.</li>
  <li>Ở Node.js, nhớ rằng <code>KafkaJS</code> không có luồng gom lô <code>linger.ms</code> chạy nền (phải gom tường minh qua mảng <code>messages: [...]</code> / <code>sendBatch()</code> và chú ý codec ngoài), trong khi Java <code>kafka-clients</code> và <code>@confluentinc/kafka-javascript</code> (<code>librdkafka</code>) tự gom lô bất đồng bộ ở tầng nền.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Producer Configs</span><span class="lc-sub">Nguồn tra cứu chuẩn cho mặc định và ràng buộc của <code>enable.idempotence</code>, <code>batch.size</code>, <code>linger.ms</code>, <code>buffer.memory</code> và <code>compression.type</code> trên Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Confluent Blog — Exactly-once Semantics Are Possible (2017)</span><span class="lc-sub">Bài viết kỹ thuật gốc giải thích cách Kafka 0.11 thiết kế PID, Epoch và Sequence Number theo từng partition cho Producer idempotent.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Tối ưu hiệu năng Kafka Producer</span><span class="lc-sub">Hướng dẫn thực hành cân bằng độ trễ, thông lượng, kích thước lô và chọn thuật toán nén trên cụm Kafka thật.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức KafkaJS (Node.js)</span><span class="lc-sub">Tra cứu cách gom lô tường minh bằng <code>producer.send()</code> / <code>sendBatch()</code>, <code>CompressionTypes</code> và cách gắn codec ngoài trong Node.js.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka Client cho JavaScript (<code>librdkafka</code>)</span><span class="lc-sub">Kho mã chính thức của <code>@confluentinc/kafka-javascript</code> hỗ trợ gom lô nền, nén <code>lz4</code>/<code>zstd</code> và producer idempotent hiệu năng cao cho Node.js.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tham khảo Spring for Apache Kafka</span><span class="lc-sub">Hướng dẫn chính thức cấu hình <code>spring.kafka.producer.batch-size</code>, <code>compression-type</code> và idempotence trong Spring Boot.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — 🧪 Lab 2: Audit LabFlow's Event Producer & Project Milestone 2|||2.5 — 🧪 Lab 2: Kiểm toán Producer LabFlow & Mốc dự án 2",
      slug: "kafka-2-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 2 (Serializer và tắt êm, chuẩn hoá key chống hot partition, acks=all và delivery.timeout.ms, Producer idempotent cùng gom lô và nén thật bằng zstd) kèm hướng dẫn hoàn thành Mốc dự án 2.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · Lab &amp; Project Milestone 2</span>
<h2>Lab 2: Audit LabFlow's Event Producer — and Build Your Key-Ordered Booking Producer (Milestone 2)</h2>
<p class="lead">Knowing how a serializer, a partitioner, <code>acks=all</code>, and <code>zstd</code> batching work in isolation is not enough — real producer outages erupt where all four stages collide. In this Chapter 2 capstone lab, you take a production-style rescue ticket (<strong>Ticket LF-201</strong>) on <strong>LabFlow</strong>, fix all four failing Producer layers in a runnable Node.js simulation with real <code>node:zlib</code> compression, and build a clean key-ordered booking producer to complete <strong>Project Milestone 2</strong> for your registered capstone theme.</p>

<div class="callout ok">
  <p>↪ Covered previously in <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Background Jobs 0.1</a> (producer decoupling), <a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">3.4</a> (ordering under concurrency), <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">5.4</a> (batching jobs), <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a> (HTTP idempotency keys), and <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">5.2</a> (client retry &amp; backoff): we do not re-teach HTTP retry loops or BullMQ job batching here. This lab integrates the four Kafka-specific Producer pillars from <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">2.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">2.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">2.3</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">2.4</a> into one end-to-end engineering rescue and Milestone 2 deliverable.</p>
</div>

<h3>1. Scenario &amp; real-world ticket (Ticket LF-201)</h3>
<p>Picture your second week upgrading <strong>LabFlow</strong> (lab room booking, equipment checkout, IoT room sensors, and notifications) right after you hardened the 3-broker core cluster in <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">Lab 1.5</a>. Semester lab registration is about to open. Two services now publish into Kafka: a <strong>Node.js Booking Service</strong> (<code>BOOKING_CREATED</code>, <code>ROOM_LOCKED</code>, <code>BOOKING_CONFIRMED</code>) and a <strong>Java Payment Service</strong> (<code>PAYMENT_OK</code>), alongside a bursty stream of <strong>IoT Room Sensors</strong>. Think of a Kafka Producer as a <strong>high-volume university mailroom</strong>: every dispatch goes through four stations — checking and sealing the envelope (<em>Serializer</em>), sorting onto the right conveyor lane (<em>Partitioner</em>), demanding a signed receipt from vault branches (<em>acks &amp; Retry</em>), and strapping envelopes into vacuum-sealed bags with sequential slip numbers (<em>Idempotence, Batching &amp; Compression</em>). During staging load testing, a rushed configuration broke all four stations at once:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Stage 1 · 2.1</span>
    <span class="lz-t">Serializer &amp; Shutdown</span>
    <span class="lz-d">Fire-and-forget drops unsent buffer records on exit, swallows broker errors, and skips client payload checks.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Stage 2 · 2.2</span>
    <span class="lz-t">Key &amp; Hot Partition</span>
    <span class="lz-d">Wrong key granularity plus Java/Node byte mismatch splits bookings; a sentinel key floods one partition with IoT traffic.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Stage 3 · 2.3</span>
    <span class="lz-t">acks, Retry &amp; Timeout</span>
    <span class="lz-d"><code>acks=1</code> loses ACKed records on leader crash, invalid timeout config fails boot, and an app retry loop amplifies load 4x.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Stage 4 · 2.4</span>
    <span class="lz-t">Idempotence &amp; Batch</span>
    <span class="lz-d">Disabled idempotence writes duplicates/out-of-order events; micro-batches plus mismatched topic compression force 120 broker recompressions.</span>
  </div>
</div>

<p><strong>Your Ticket LF-201 requirements (numbered):</strong></p>
<ol>
  <li><strong>Requirement 1 (Lesson 2.1 — Serializer, Async Send &amp; Graceful Shutdown — 2.0 pts):</strong> Block invalid/oversized payloads at the client before hitting the network, switch to <code>async-callback</code> mode with zero silent errors, flush pending batches on shutdown so <code>0</code> buffered events are lost, and remove blocking I/O from the callback so the sender thread is never stalled.</li>
  <li><strong>Requirement 2 (Lesson 2.2 — Canonical Key, Per-Booking Order &amp; Hot-Partition Defense — 2.0 pts):</strong> Route booking lifecycle events by <code>bookingId</code> with identical UTF-8 key bytes across both Node.js and Java services (<code>0/20</code> split bookings), and route non-ordered IoT sensor events using sticky null-key distribution so partition skew stays at or below <code>1.35x</code>.</li>
  <li><strong>Requirement 3 (Lesson 2.3 — Durability, Retries &amp; Timeout Math — 2.0 pts):</strong> Pair <code>acks=all</code> with the cluster's <code>RF=3 / min.insync.replicas=2</code> so leader failover loses <code>0/4</code> ACKed events, keep high retries governed by a valid <code>delivery.timeout.ms</code> (&gt;= <code>linger.ms + request.timeout.ms</code>), survive a 1,500 ms transient outage, and eliminate application-level retry loops (<code>1x</code> load). <em>Lab-specific grading convention:</em> Apache Kafka itself only rejects startup when <code>delivery.timeout.ms &lt; linger.ms + request.timeout.ms</code> (values like <code>90000</code> ms or the <code>120000</code> ms default are valid in real Kafka); this lab's Check 3 additionally enforces <code>deliveryTimeoutMs &lt;= 60000</code> (safely under Cloudflare's ~100–125 s HTTP 524 cutoff) and <code>retries &gt;= 100</code> so you keep retries high rather than shrinking them to 1–2.</li>
  <li><strong>Requirement 4 (Lesson 2.4 — Idempotence, Batching &amp; End-to-End Compression — 2.0 pts):</strong> Enable <code>enable.idempotence=true</code> with <code>max.in.flight.requests.per.connection &lt;= 5</code> (<code>0</code> duplicates, <code>0</code> reordered events), batch 120 LabFlow JSON events into <code>&lt;= 20</code> batches with real <code>node:zlib</code> compression reducing wire bytes by at least <code>75%</code>, and set topic-level compression to <code>producer</code> so the broker performs <code>0</code> recompressions.</li>
  <li><strong>Requirement 5 (Project Milestone 2 — Key-Ordered Booking Producer &amp; Spec — 2.0 pts):</strong> Build (or adapt) the standalone key-ordered Producer for your registered capstone theme with strict key validation, idempotent batching, real compression, and graceful shutdown, commit <code>docs/milestone-2-producer-spec.md</code> and real CLI verification proof against your local Kafka 4.4.0 Docker stack, and tag <code>milestone-2</code>.</li>
</ol>

<h3>2. Starter code — run now to see all 4 FAIL checks</h3>
<p>Copy (or open) <code>chay/kafka-2-5-lab/01-khoi-dau-lab-2.mjs</code> and run it with pure Node.js (<strong>Node &gt;= 22.15</strong> LTS — or Node &gt;= 23.8 on the 23.x line — because <code>zlib.zstdCompressSync</code> was added in Node 22.15; older Node 22.x versions will throw <code>zlib.zstdCompressSync is not a function</code> as soon as you choose <code>zstd</code>; zero npm packages). This is a <strong>simulation</strong> of Kafka Producer mechanics combined with real <code>node:zlib</code> compression on 120 JSON events (not a real Kafka broker). Your job is to edit <strong>only the 4 <code>TODO</code> config blocks</strong> at the top — do not modify the grading harness below them:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-5-lab/01-khoi-dau-lab-2.mjs</span>
<span class="tok-comment">// Pure Node.js SIMULATION (requires Node &gt;= 22.15 for zlib.zstdCompressSync) — not a real Kafka broker.</span>
<span class="tok-comment">// Context: Ticket LF-201 — Audit &amp; rescue LabFlow's Chapter 2 Event Producer (2.1 -&gt; 2.4).</span>
<span class="tok-comment">// Edit ONLY the 4 TODO blocks (SEND_CONFIG, KEY_CONFIG, DURABILITY_CONFIG, BATCH_CONFIG)</span>
<span class="tok-comment">// until all 4 checks print PASS (8.0/8.0 code pts + 2.0 Milestone 2 pts = 10.0).</span>

import zlib from 'node:zlib';

<span class="tok-comment">// TODO 1 (Lesson 2.1 — Serializer, Send Mode &amp; Graceful Shutdown):</span>
const SEND_CONFIG = {
  validatePayloadBeforeSend: false,
  maxRequestSizeBytes: 512,
  sendMode: 'fire-and-forget',
  flushOnShutdown: false,
  callbackBlockingMs: 15,
};

<span class="tok-comment">// TODO 2 (Lesson 2.2 — Key, Per-Booking Ordering &amp; Hot-Partition Defense):</span>
const KEY_CONFIG = {
  partitions: 6,
  keyField: 'status',
  paymentKeyPrefix: '',
  keyEncodingMatch: false,
  sensorRouting: 'sentinel-hot',
};

<span class="tok-comment">// TODO 3 (Lesson 2.3 — acks, retries &amp; delivery.timeout.ms):</span>
const DURABILITY_CONFIG = {
  acks: '1',
  retries: 1,
  lingerMs: 500,
  requestTimeoutMs: 1000,
  deliveryTimeoutMs: 1200,
  appRetryLoop: 3,
};

<span class="tok-comment">// TODO 4 (Lesson 2.4 — Idempotent Producer, Batching &amp; End-to-End Compression):</span>
const BATCH_CONFIG = {
  enableIdempotence: false,
  maxInFlight: 5,
  batchSizeBytes: 512,
  lingerMs: 0,
  compressionType: 'none',
  topicCompressionType: 'gzip',
};

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// SIMULATION &amp; AUTO-GRADER HARNESS (do not modify below)</span>
<span class="tok-comment">// ============================================================================</span>
function toyHashBytes(buf) {
  let h = 2166136261;
  for (let i = 0; i &lt; buf.length; i++) {
    h ^= buf[i];
    h = Math.imul(h, 16777619);
  }
  return (h &amp; 0x7fffffff) &gt;&gt;&gt; 0;
}

function runCheck1() {
  const validEvents = Array.from({ length: 24 }, (_, i) =&gt; ({
    bookingId: &#96;BK-&#36;{String(101 + i)}&#96;,
    step: 'BOOKING_CREATED',
    room: &#96;A&#36;{301 + (i % 4)}&#96;,
  }));
  const badEvents = [
    { bookingId: 'BK-BAD-1', step: 'BOOKING_CREATED', amount: BigInt(50000) },
    { bookingId: 'BK-BIG-2', step: 'BOOKING_CREATED', note: 'X'.repeat(620) },
  ];

  let blockedAtClient = 0;
  let corruptedSent = 0;
  for (const ev of badEvents) {
    if (SEND_CONFIG.validatePayloadBeforeSend) {
      try {
        const raw = Buffer.from(JSON.stringify(ev), 'utf8');
        if (raw.length &gt; SEND_CONFIG.maxRequestSizeBytes) blockedAtClient++;
      } catch {
        blockedAtClient++;
      }
    } else {
      corruptedSent++;
    }
  }

  const batchCap = 10;
  const rttMs = 12;
  let buffer = [];
  let delivered = 0;
  let silentErrors = 0;
  let handledErrors = 0;
  let requests = 0;
  let simMs = 0;

  function flushBatch(batch) {
    if (batch.length === 0) return;
    requests++;
    if (SEND_CONFIG.sendMode === 'sync') simMs += rttMs;
    else if (requests === 1) simMs += rttMs;
    for (const ev of batch) {
      const isBrokerErr = ev.bookingId === 'BK-107';
      if (isBrokerErr) {
        if (SEND_CONFIG.sendMode === 'fire-and-forget') silentErrors++;
        else handledErrors++;
      } else {
        delivered++;
      }
      if (SEND_CONFIG.sendMode === 'async-callback' &amp;&amp; SEND_CONFIG.callbackBlockingMs &gt; 0) {
        simMs += SEND_CONFIG.callbackBlockingMs;
      }
    }
  }

  for (const ev of validEvents) {
    if (SEND_CONFIG.sendMode === 'sync') flushBatch([ev]);
    else {
      buffer.push(ev);
      if (buffer.length &gt;= batchCap) {
        flushBatch(buffer);
        buffer = [];
      }
    }
  }

  let lostInBuffer = 0;
  if (SEND_CONFIG.flushOnShutdown) {
    flushBatch(buffer);
    buffer = [];
  } else {
    lostInBuffer = buffer.length;
  }

  const pass =
    blockedAtClient === 2 &amp;&amp;
    corruptedSent === 0 &amp;&amp;
    lostInBuffer === 0 &amp;&amp;
    silentErrors === 0 &amp;&amp;
    handledErrors === 1 &amp;&amp;
    delivered === 23 &amp;&amp;
    simMs &lt;= 60;

  return {
    pass,
    detail: &#96;chặn lỗi tại client=&#36;{blockedAtClient}/2 | mất trong buffer=&#36;{lostInBuffer} | lỗi nuốt im lặng=&#36;{silentErrors} | ACK=&#36;{delivered}/23 | thời gian mô phỏng=&#36;{simMs}ms (&#36;{requests} request)&#96;,
  };
}

function runCheck2() {
  const N = KEY_CONFIG.partitions;
  const steps = ['BOOKING_CREATED', 'ROOM_LOCKED', 'PAYMENT_OK', 'BOOKING_CONFIRMED'];
  const partCounts = Array(N).fill(0);
  let outOfOrderBookings = 0;

  for (let id = 1; id &lt;= 20; id++) {
    const bookingId = &#96;BK-&#36;{String(id).padStart(3, '0')}&#96;;
    const seenParts = new Set();
    for (const step of steps) {
      let keyBytes;
      if (KEY_CONFIG.keyField === 'status') {
        keyBytes = Buffer.from(step, 'utf8');
      } else if (step === 'PAYMENT_OK') {
        if (KEY_CONFIG.keyEncodingMatch) {
          keyBytes = Buffer.from(&#96;&#36;{KEY_CONFIG.paymentKeyPrefix}&#36;{String(id).padStart(3, '0')}&#96;, 'utf8');
        } else {
          const b = Buffer.alloc(4);
          b.writeInt32BE(id, 0);
          keyBytes = b;
        }
      } else {
        keyBytes = Buffer.from(bookingId, 'utf8');
      }
      const p = toyHashBytes(keyBytes) % N;
      seenParts.add(p);
      partCounts[p]++;
    }
    if (seenParts.size &gt; 1) outOfOrderBookings++;
  }

  let stickyIdx = 0;
  for (let i = 0; i &lt; 240; i++) {
    let p;
    if (KEY_CONFIG.sensorRouting === 'sentinel-hot') {
      p = toyHashBytes(Buffer.from('ALL_SENSORS', 'utf8')) % N;
    } else {
      if (i &gt; 0 &amp;&amp; i % 10 === 0) stickyIdx = (stickyIdx + 1) % N;
      p = stickyIdx;
    }
    partCounts[p]++;
  }

  const total = partCounts.reduce((a, b) =&gt; a + b, 0);
  const avg = total / N;
  const maxLoad = Math.max(...partCounts);
  const skewRatio = Number((maxLoad / avg).toFixed(2));
  const pass = outOfOrderBookings === 0 &amp;&amp; skewRatio &lt;= 1.35;

  return {
    pass,
    detail: &#96;đơn bị tách partition/nguy cơ sai thứ tự=&#36;{outOfOrderBookings}/20 | phân bố 6P=[&#36;{partCounts.join(',')}] | tỉ lệ lệch nóng=&#36;{skewRatio}x (chuẩn &lt;= 1.35x)&#96;,
  };
}

function runCheck3() {
  const { acks, retries, lingerMs, requestTimeoutMs, deliveryTimeoutMs, appRetryLoop } = DURABILITY_CONFIG;
  const configValid =
    deliveryTimeoutMs &gt;= lingerMs + requestTimeoutMs &amp;&amp;
    deliveryTimeoutMs &lt;= 60000;

  const lostAfterAck = acks === 'all' ? 0 : 4;

  const outageMs = 1500;
  let elapsed = lingerMs;
  let attempts = 0;
  let transientRecovered = false;
  if (configValid &amp;&amp; acks !== '0') {
    while (attempts &lt;= retries &amp;&amp; elapsed + 300 &lt;= deliveryTimeoutMs) {
      attempts++;
      elapsed += 300;
      if (elapsed &gt;= outageMs) {
        transientRecovered = true;
        break;
      }
      elapsed += 200;
    }
  }

  const amplificationFactor = 1 + Math.max(0, appRetryLoop);
  const pass =
    configValid &amp;&amp;
    lostAfterAck === 0 &amp;&amp;
    transientRecovered &amp;&amp;
    retries &gt;= 100 &amp;&amp;
    amplificationFactor === 1;

  return {
    pass,
    detail: &#96;cấu hình hợp lệ=&#36;{configValid} | mất sau ACK khi Leader sập=&#36;{lostAfterAck}/4 | vượt nghẽn 1500ms=&#36;{transientRecovered ? 'OK' : 'FAIL'} (&#36;{attempts} lượt) | nhân tải app retry=&#36;{amplificationFactor}x&#96;,
  };
}

function runCheck4() {
  const { enableIdempotence, maxInFlight, batchSizeBytes, lingerMs, compressionType, topicCompressionType } = BATCH_CONFIG;
  const idempValid = enableIdempotence &amp;&amp; maxInFlight &gt;= 1 &amp;&amp; maxInFlight &lt;= 5;

  let duplicatesInLog = 0;
  let reorderedEvents = 0;
  if (!idempValid) {
    duplicatesInLog = 3;
    reorderedEvents = maxInFlight &gt; 1 ? 1 : 0;
  }

  const records = Array.from({ length: 120 }, (_, i) =&gt; JSON.stringify({
    eventId: &#96;EV-&#36;{String(1000 + i)}&#96;,
    bookingId: &#96;BK-&#36;{String(200 + (i % 30))}&#96;,
    roomCode: &#96;LAB-A30&#36;{(i % 4) + 1}&#96;,
    studentCode: &#96;SE180&#36;{String(100 + (i % 40))}&#96;,
    status: i % 2 === 0 ? 'BOOKING_CREATED' : 'BOOKING_CONFIRMED',
    campus: 'UNIV-CAMPUS1',
    ts: 1796600000000 + i * 250,
  }));

  const rawBytes = records.reduce((s, r) =&gt; s + Buffer.byteLength(r, 'utf8'), 0);
  const batches = [];
  let cur = [];
  let curBytes = 0;
  let curAgeMs = 0;
  const interArrivalMs = 1.5;

  for (const r of records) {
    const sz = Buffer.byteLength(r, 'utf8');
    if (cur.length &gt; 0 &amp;&amp; (curBytes + sz &gt; batchSizeBytes || curAgeMs &gt;= lingerMs)) {
      batches.push(cur.join('&#92;n'));
      cur = [];
      curBytes = 0;
      curAgeMs = 0;
    }
    cur.push(r);
    curBytes += sz;
    curAgeMs += interArrivalMs;
    <span class="tok-comment">// Simplified sparse-traffic model: lingerMs=0 flushes 1 record/batch (real Kafka still batches when sender is busy)</span>
    if (lingerMs === 0 || curBytes &gt;= batchSizeBytes) {
      batches.push(cur.join('&#92;n'));
      cur = [];
      curBytes = 0;
      curAgeMs = 0;
    }
  }
  if (cur.length &gt; 0) batches.push(cur.join('&#92;n'));

  let wireBytes = 0;
  for (const b of batches) {
    const buf = Buffer.from(b, 'utf8');
    if (compressionType === 'zstd') wireBytes += zlib.zstdCompressSync(buf).length;
    else if (compressionType === 'gzip') wireBytes += zlib.gzipSync(buf).length;
    else wireBytes += buf.length;
  }

  const reductionPct = Number((((rawBytes - wireBytes) / rawBytes) * 100).toFixed(1));
  const brokerRecompressions = topicCompressionType === 'producer' || topicCompressionType === compressionType
    ? 0
    : batches.length;

  const pass =
    idempValid &amp;&amp;
    duplicatesInLog === 0 &amp;&amp;
    reorderedEvents === 0 &amp;&amp;
    batches.length &lt;= 20 &amp;&amp;
    reductionPct &gt;= 75.0 &amp;&amp;
    brokerRecompressions === 0;

  return {
    pass,
    detail: &#96;trùng=&#36;{duplicatesInLog} | đảo thứ tự=&#36;{reorderedEvents} | số lô=&#36;{batches.length} | thô=&#36;{rawBytes}B -&gt; nén(&#36;{compressionType})=&#36;{wireBytes}B (giảm &#36;{reductionPct}%) | broker nén lại=&#36;{brokerRecompressions} lô&#96;,
  };
}

function main() {
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log('=== Lab 2 (Khởi đầu): Kiểm toán Producer sự kiện LabFlow Chương 2 (Ticket LF-201) ===&#92;n');
  const checks = [
    ['Kiểm tra 1 (Bài 2.1 — Serializer, Send &amp; Tắt êm)', runCheck1()],
    ['Kiểm tra 2 (Bài 2.2 — Key, Thứ tự &amp; Hot Partition)', runCheck2()],
    ['Kiểm tra 3 (Bài 2.3 — acks, Retry &amp; Timeout)', runCheck3()],
    ['Kiểm tra 4 (Bài 2.4 — Idempotence, Batch &amp; Nén)', runCheck4()],
  ];
  let passed = 0;
  for (const [label, res] of checks) {
    if (res.pass) passed++;
    console.log(&#96;[&#36;{res.pass ? 'PASS' : 'FAIL'}] &#36;{label}&#96;);
    console.log(&#96;       &#36;{res.detail}&#96;);
  }
  console.log(&#96;&#92;nTỔNG KẾT LAB 2: &#36;{passed}/4 kiểm tra ĐẠT (&#36;{(passed * 2.0).toFixed(1)}/8.0 điểm phần mã; cộng 2.0 điểm Mốc 2 = 10.0)&#96;);
}
main();</code></pre>

<p>Real output on the authoring machine (<code>macOS arm64, Node v26.8.1</code>; all check counts, partition distributions, batch counts, and raw bytes are deterministic — starter mode uses <code>none</code> so these lines match identically, while compressed byte totals in your fixed version may vary slightly across local <code>zlib</code>/<code>zstd</code> library versions):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 2 (Khởi đầu): Kiểm toán Producer sự kiện LabFlow Chương 2 (Ticket LF-201) ===

[FAIL] Kiểm tra 1 (Bài 2.1 — Serializer, Send &amp; Tắt êm)
       chặn lỗi tại client=0/2 | mất trong buffer=4 | lỗi nuốt im lặng=1 | ACK=19/23 | thời gian mô phỏng=12ms (2 request)
[FAIL] Kiểm tra 2 (Bài 2.2 — Key, Thứ tự &amp; Hot Partition)
       đơn bị tách partition/nguy cơ sai thứ tự=20/20 | phân bố 6P=[40,0,240,0,0,40] | tỉ lệ lệch nóng=4.5x (chuẩn &lt;= 1.35x)
[FAIL] Kiểm tra 3 (Bài 2.3 — acks, Retry &amp; Timeout)
       cấu hình hợp lệ=false | mất sau ACK khi Leader sập=4/4 | vượt nghẽn 1500ms=FAIL (0 lượt) | nhân tải app retry=4x
[FAIL] Kiểm tra 4 (Bài 2.4 — Idempotence, Batch &amp; Nén)
       trùng=3 | đảo thứ tự=1 | số lô=120 | thô=19200B -&gt; nén(none)=19200B (giảm 0%) | broker nén lại=120 lô

TỔNG KẾT LAB 2: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 2 = 10.0)</div>

<p>Read every failing number like an on-call engineer before touching a single line:</p>
<ul>
  <li><strong>Check 1:</strong> Because <code>flushOnShutdown = false</code>, <code>4</code> buffered booking events vanish when the process exits, and <code>fire-and-forget</code> silently swallows broker error <code>BK-107</code>. Watch out: if you flip to <code>async-callback</code> and <code>flushOnShutdown = true</code> without zeroing <code>callbackBlockingMs = 15</code>, the check will <em>still</em> fail because blocking inside the callback stalls the sender thread for <code>372 ms</code>!</li>
  <li><strong>Check 2:</strong> Using <code>status</code> as the partition key breaks <code>20/20</code> bookings across partitions, leaving <code>P1</code>, <code>P3</code>, <code>P4</code> empty while <code>P2</code> absorbs all <code>240</code> <code>ALL_SENSORS</code> events — a brutal <code>4.5x</code> hot partition.</li>
  <li><strong>Check 3:</strong> <code>deliveryTimeoutMs = 1200 &lt; lingerMs (500) + requestTimeoutMs (1000)</code> fails Kafka's startup validation immediately (note: in this lab harness, <code>cấu hình hợp lệ</code> also checks LabFlow's own <code>deliveryTimeoutMs &lt;= 60000</code> Cloudflare budget, and Check 3 checks <code>retries &gt;= 100</code> — real Kafka only requires <code>delivery &gt;= linger + request.timeout</code>), <code>acks=1</code> loses <code>4/4</code> ACKed events when the leader dies before follower sync, and <code>appRetryLoop = 3</code> multiplies traffic <code>4x</code> into a struggling cluster.</li>
  <li><strong>Check 4:</strong> Without idempotence, dropped ACKs inject <code>3</code> duplicate rows and <code>1</code> reordered event; meanwhile our simplified sparse-traffic simulation flushes <code>lingerMs = 0</code> into <code>120</code> single-record batches (in real Kafka, <code>linger.ms = 0</code> yields very small batches under sparse load, though records can still accumulate while the sender is busy) with <code>0%</code> wire savings. Separately, setting topic-level <code>compression.type = gzip</code> while the producer sends <code>none</code> wastes broker CPU by forcing <code>120</code> broker recompressions (on disk and to consumers, Kafka stores/serves using the topic's codec).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming every Kafka client inherits Kafka 4.x Java defaults (<code>acks=all</code>, <code>enable.idempotence=true</code>, <code>linger.ms=5</code>).</strong> Apache Kafka's official Java client flipped defaults to <code>acks=all</code> + <code>enable.idempotence=true</code> in Kafka 3.0 (KIP-679) and <code>linger.ms=5</code> in Kafka 4.0 (KIP-1030). However, <em>overriding</em> <code>acks=1</code> in Java without explicitly setting <code>enable.idempotence=true</code> can silently turn idempotence off, and non-Java clients behave differently: <code>KafkaJS</code> does not run a background <code>linger.ms</code> accumulator loop (you batch explicitly via arrays in <code>send()</code>/<code>sendBatch()</code>) and marks <code>idempotent: true</code> experimental, while <code>librdkafka</code>-based clients (such as <code>@confluentinc/kafka-javascript</code>) default to <code>enable.idempotence=false</code> and CRC32 partitioning in their librdkafka-style API unless configured to <code>murmur2_random</code>; the KafkaJS-style API of the same package already defaults to <code>murmur2_random</code>. Always verify and set durability and partitioner settings explicitly in every language your team runs.</p></div>

<h3>3. Progressive hints in 3 tiers (try first before reading on)</h3>
<p>Edit a copy of the starter file and fix the TODO blocks yourself first. Open one hint at a time, and only when you are stuck.</p>

<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li><strong>TODO 1:</strong> Treat <code>SerializationException</code> and oversized payloads as immediate non-retriable client errors. Choose the send mode that batches records <em>and</em> reports broker failures via callback, always drain the accumulator during shutdown, and offload any slow work out of the callback.</li>
  <li><strong>TODO 2:</strong> Kafka only guarantees order inside a single partition, and hashes raw <em>bytes</em> — not human meanings. Two microservices writing the same booking must produce byte-identical keys, while high-volume sensors that do not need global ordering should spread evenly instead of sharing one fixed string.</li>
  <li><strong>TODO 3:</strong> Durability needs two sides to agree: the broker setting on how many replicas must be in sync, and the producer setting on who must confirm. Let the producer retry transient blips automatically inside a clean time budget that satisfies Kafka's timeout inequality and stays well below your HTTP edge gateway cutoff.</li>
  <li><strong>TODO 4:</strong> Compression only pays off when multiple similar JSON records sit in the same batch: under sparse traffic (and in our simplified simulation), <code>linger.ms=0</code> produces very small batches — often just one tiny envelope at a time — so <code>zstd</code> barely shrinks wire bytes (in real Kafka under heavy traffic, records still batch while the sender is busy, whereas a small positive <code>linger.ms</code> ensures batching even at moderate rates). Separately, setting a different codec on the topic forces broker CPUs to decompress and recompress every incoming batch instead of storing the producer's compressed bytes as-is.</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — settings to use and lessons to reread</strong></summary>
<p>Check 1 comes from <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Lesson 2.1</a>, Check 2 from <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>, Check 3 from <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Lesson 2.3</a> and Check 4 from <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>. The fields map to real Kafka 4.x settings like this:</p>
<table>
  <thead>
    <tr>
      <th>Simulation field (Lab 2)</th>
      <th>Real Kafka 4.x Producer / Topic config</th>
      <th>Kafka 4.x default &amp; safe LabFlow rule</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><code>maxRequestSizeBytes</code></td><td><code>max.request.size</code> (Producer)</td><td>Verify exact bytes in official docs (commonly 1 MiB); keep large files in R2/S3, never inside Kafka records.</td></tr>
    <tr><td><code>flushOnShutdown</code></td><td><code>producer.flush()</code> + <code>close()</code> / <code>disconnect()</code></td><td>Mandatory in <code>SIGINT</code>/<code>SIGTERM</code> hooks so in-flight batches are never truncated.</td></tr>
    <tr><td><code>keyField</code> &amp; <code>keyEncodingMatch</code></td><td><code>key.serializer</code> + partitioner (<code>murmur2</code>)</td><td>Both Java <code>StringSerializer</code> and Node UTF-8 strings hash identically with <code>DefaultPartitioner</code> (KafkaJS 2.x).</td></tr>
    <tr><td><code>sensorRouting</code></td><td><code>key = null</code> (Sticky Partitioner KIP-794)</td><td>Never invent a dummy constant key like <code>"ALL_SENSORS"</code> or <code>"GUEST"</code> for unkeyed traffic.</td></tr>
    <tr><td><code>acks</code></td><td><code>acks</code></td><td>Default <code>all</code> (from Kafka 3.0 / KIP-679); required for <code>min.insync.replicas=2</code> to take effect.</td></tr>
    <tr><td><code>retries</code></td><td><code>retries</code></td><td>Default <code>2147483647</code>; do not shrink to 1–2 — control failure time with <code>delivery.timeout.ms</code>.</td></tr>
    <tr><td><code>deliveryTimeoutMs</code></td><td><code>delivery.timeout.ms</code></td><td>Default <code>120000</code> ms; must satisfy <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code>.</td></tr>
    <tr><td><code>enableIdempotence</code> / <code>maxInFlight</code></td><td><code>enable.idempotence</code> / <code>max.in.flight.requests.per.connection</code></td><td>Defaults: <code>true</code> and <code>5</code> (idempotence preserves per-partition order up to <code>&lt;= 5</code>).</td></tr>
    <tr><td><code>batchSizeBytes</code> / <code>lingerMs</code></td><td><code>batch.size</code> / <code>linger.ms</code></td><td>Defaults: <code>16384</code> B (16 KiB) and <code>5</code> ms (from Kafka 4.0 / KIP-1030; previously 0).</td></tr>
    <tr><td><code>compressionType</code> / <code>topicCompressionType</code></td><td><code>compression.type</code> (Producer &amp; Topic)</td><td>Producer default <code>none</code> (set <code>lz4</code> or <code>zstd</code> in prod); keep topic at <code>producer</code> to avoid broker recompression.</td></tr>
  </tbody>
</table>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>This frame has the right shape but no decisions. Replace each <code>undefined</code> with your value and be ready to explain it in one sentence. As it stands, the checks do not pass.</p>
<pre><code class="language-javascript">const SEND_CONFIG = {
  validatePayloadBeforeSend: undefined, <span class="tok-comment">// TODO: where should a bad payload be stopped?</span>
  maxRequestSizeBytes: 512,
  sendMode: undefined, <span class="tok-comment">// TODO: which mode batches AND reports broker errors? 'fire-and-forget' | 'sync' | 'async-callback'</span>
  flushOnShutdown: undefined, <span class="tok-comment">// TODO: what is still in memory when the process stops?</span>
  callbackBlockingMs: undefined, <span class="tok-comment">// TODO: how long may a callback hold the sender thread?</span>
};
const KEY_CONFIG = {
  partitions: 6,
  keyField: undefined, <span class="tok-comment">// TODO: which entity needs its steps in order?</span>
  paymentKeyPrefix: undefined, <span class="tok-comment">// TODO: the Payment Service must produce the same key text as the Booking Service</span>
  keyEncodingMatch: undefined, <span class="tok-comment">// TODO: must both services send identical key bytes?</span>
  sensorRouting: undefined, <span class="tok-comment">// TODO: sensors need no global order: 'sentinel-hot' | 'null-sticky'</span>
};
const DURABILITY_CONFIG = {
  acks: undefined, <span class="tok-comment">// TODO: which level survives a leader crash?</span>
  retries: undefined, <span class="tok-comment">// TODO: cap the number of tries, or cap the time?</span>
  lingerMs: undefined, <span class="tok-comment">// TODO: a small wait</span>
  requestTimeoutMs: undefined, <span class="tok-comment">// TODO: time for one attempt</span>
  deliveryTimeoutMs: undefined, <span class="tok-comment">// TODO: must satisfy &gt;= linger + request timeout, and stay below the HTTP gateway limit</span>
  appRetryLoop: undefined, <span class="tok-comment">// TODO: who already retries?</span>
};
const BATCH_CONFIG = {
  enableIdempotence: undefined, <span class="tok-comment">// TODO: how does the broker recognise a resent batch?</span>
  maxInFlight: 5,
  batchSizeBytes: undefined, <span class="tok-comment">// TODO: big enough for many small JSON events</span>
  lingerMs: undefined, <span class="tok-comment">// TODO: long enough to fill a batch, short enough for users</span>
  compressionType: undefined, <span class="tok-comment">// TODO: 'none' | 'gzip' | 'zstd'</span>
  topicCompressionType: undefined, <span class="tok-comment">// TODO: which value makes the broker store the batch as sent?</span>
};</code></pre>
</details>

<h3>4. Scoring rubric for Lab 2 (10 points total)</h3>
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
      <td><strong>Check 1 — Serializer, Async Send &amp; Shutdown (2.1)</strong></td>
      <td><code>2.0</code></td>
      <td><code>chặn lỗi tại client=2/2</code>, <code>mất trong buffer=0</code>, <code>lỗi nuốt im lặng=0</code>, <code>ACK=23/23</code>, <code>thời gian mô phỏng &lt;= 60ms</code>.</td>
    </tr>
    <tr>
      <td><strong>Check 2 — Key, Ordering &amp; Hot Partition (2.2)</strong></td>
      <td><code>2.0</code></td>
      <td><code>đơn bị tách partition=0/20</code> across Node &amp; Java services and <code>tỉ lệ lệch nóng &lt;= 1.35x</code> across 6 partitions.</td>
    </tr>
    <tr>
      <td><strong>Check 3 — acks, Retries &amp; Timeout Math (2.3)</strong></td>
      <td><code>2.0</code></td>
      <td><code>cấu hình hợp lệ=true</code>, <code>mất sau ACK=0/4</code>, survives <code>1500ms</code> transient outage, and <code>nhân tải app retry=1x</code>. <em>Note:</em> Lab 2's harness specifically requires <code>deliveryTimeoutMs &lt;= 60000</code> and <code>retries &gt;= 100</code> as LabFlow policy; real Kafka only enforces <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code> (so e.g. <code>90000</code> ms is valid in Kafka but fails this lab's <code>60000</code> ms Cloudflare ceiling).</td>
    </tr>
    <tr>
      <td><strong>Check 4 — Idempotence, Batch &amp; Compression (2.4)</strong></td>
      <td><code>2.0</code></td>
      <td><code>trùng=0</code>, <code>đảo thứ tự=0</code>, <code>số lô &lt;= 20</code>, real <code>node:zlib</code> wire reduction <code>&gt;= 75%</code>, and <code>broker nén lại=0 lô</code>.</td>
    </tr>
    <tr>
      <td><strong>Project Milestone 2 — Capstone Producer &amp; Spec</strong></td>
      <td><code>2.0</code></td>
      <td>Working key-ordered Producer for your capstone domain (key guard + idempotence + batching + compression + clean close) + <code>docs/milestone-2-producer-spec.md</code> + real CLI proof + tag <code>milestone-2</code>.</td>
    </tr>
    <tr>
      <td><strong>Total</strong></td>
      <td><code>10.0</code></td>
      <td><code>4/4 PASS</code> in simulation + complete Milestone 2 deliverables committed to your Git repo.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Project Milestone 2 — Build your key-ordered Event Producer &amp; Producer Spec</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a>, we committed that <strong>Milestone 2</strong> would have you <em>write a room-booking event producer and choose a partition key that preserves per-booking order</em> — continuing directly on the Git repository you tagged <code>milestone-1</code> in <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">Lab 1.5</a>. Instead of a toy script that blasts strings into Kafka, your Milestone 2 producer enforces a canonical key format, isolates non-ordered streams from hot partitions, batches and compresses payloads cleanly, and drains its buffer on shutdown.</p>

<p><strong>What Milestone 2 means for every registered capstone theme (from Lesson 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Course-long capstone theme (Lesson 0.8)</th>
      <th>Ordered Producer &amp; canonical partition key</th>
      <th>Hot-partition &amp; Producer profile to lock in</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. LabFlow Event-Driven (default)</strong></td>
      <td>Topic <code>labflow.bookings</code> (key: <code>bookingId</code> UTF-8 <code>BK-NNN</code>) — <code>BOOKING_CREATED</code> → <code>ROOM_LOCKED</code> → <code>PAYMENT_OK</code> → <code>BOOKING_CONFIRMED</code></td>
      <td>Keep high-volume IoT telemetry on a separate topic or <code>key=null</code>; <code>acks=all</code>, <code>enable.idempotence=true</code>, <code>delivery.timeout.ms=30000</code>, <code>zstd</code>/<code>lz4</code></td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (E-Commerce)</strong></td>
      <td>Topic <code>shop.orders.events</code> (key: <code>orderId</code> UTF-8 <code>ORD-NNN</code>) — <code>ORDER_PLACED</code> → <code>STOCK_RESERVED</code> → <code>ORDER_PAID</code> → <code>SHIPPED</code></td>
      <td>Defend against whale seller hot keys (do not key orders by <code>shopId</code>); use <code>zstd</code> + <code>linger.ms=10–20</code> for checkout bursts</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Mini Ride-Hailing)</strong></td>
      <td>Topic <code>ride.trips.events</code> (key: <code>tripId</code> UTF-8 <code>TRP-NNN</code>) — <code>TRIP_REQUESTED</code> → <code>DRIVER_ASSIGNED</code> → <code>PICKED_UP</code> → <code>COMPLETED</code></td>
      <td>Split GPS pings to a separate high-throughput topic with higher <code>linger.ms</code>/<code>lz4</code>; keep trip state strict with <code>acks=all</code> + idempotence</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Wallet &amp; Audit)</strong></td>
      <td>Topic <code>bank.transfers.events</code> (key: <code>accountId</code> UTF-8 <code>ACC-NNN</code>) — <code>TRANSFER_INITIATED</code> → <code>DEBITED</code> → <code>SETTLED</code></td>
      <td>Strictest profile: <code>acks=all</code>, <code>enable.idempotence=true</code>, <code>max.in.flight=5</code>, explicit key regex validation, zero fire-and-forget paths</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Extended <code>cuongthai.com</code> Feed)</strong></td>
      <td>Topic <code>campus.posts.events</code> (key: <code>postId</code> UTF-8 <code>PST-NNN</code>) — <code>POST_PUBLISHED</code> → <code>INDEXED</code> → <code>MODERATED</code></td>
      <td>Keep media files in Cloudflare R2 (send only URL/metadata in Kafka JSON); keep page-view counters on <code>key=null</code> or salted keys</td>
    </tr>
    <tr>
      <td><strong>6. Self-chosen theme</strong></td>
      <td>Primary entity topic (<code>&gt;= 3</code> ordered lifecycle steps sharing one canonical UTF-8 entity key across all producing services)</td>
      <td>Explicit durability profile (<code>acks=all</code> + <code>delivery.timeout.ms</code> &lt; edge timeout), hot-partition mitigation, and batching/compression budget</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Producer Code</span><span class="lz-v"><code>producer/booking-producer.mjs</code> (or Java equivalent) — Validates key/payload at client, enforces canonical UTF-8 key, batches with idempotence and compression, and flushes cleanly on <code>SIGINT</code>/<code>SIGTERM</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Producer Spec</span><span class="lz-v"><code>docs/milestone-2-producer-spec.md</code> — Key contract shared across Node.js &amp; Java, hot-partition guardrails, timeout math (<code>delivery.timeout.ms</code> vs edge proxy), and codec choice.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Real Client Wiring</span><span class="lz-v"><code>producer/real-kafka-producer.mjs</code> (or Spring Boot <code>application.yml</code>) — Configured against your local Kafka 4.4.0 stack from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">0.2</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">1.5</a>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Proof Log</span><span class="lz-v"><code>docs/milestone-2-proof.txt</code> — Captures <code>4/4 PASS</code> from Lab 2, Milestone 2 simulator output (including <code>BATCH_SIZE=256</code> vs <code>2048</code>), and real <code>kafka-console-consumer.sh</code> output printing partition + key + offset.</span></div>
</div>

<p><strong>Minimal template — <code>docs/milestone-2-producer-spec.md</code> (LabFlow example):</strong></p>
<pre><code class="language-text"># Milestone 2 — LabFlow Event Producer Spec (Kafka 4.4.0)

## 1. Key Contract &amp; Hot-Partition Defense (Lesson 2.2)
- Ordered topic: labflow.bookings (3 partitions on local dev, 6 on staging)
- Partition key: bookingId as canonical UTF-8 string matching /^BK-[0-9]{3,}$/
- Cross-language parity: Java StringSerializer + murmur2 == KafkaJS 2.x DefaultPartitioner (UTF-8)
- Unordered IoT telemetry: separate topic labflow.iot.telemetry with key=null (Sticky Partitioner)

## 2. Durability &amp; Timeout Budget (Lesson 2.3)
- acks = all | retries = 2147483647 | enable.idempotence = true | max.in.flight.requests.per.connection = 5
- request.timeout.ms = 10000 | linger.ms = 10 | delivery.timeout.ms = 30000 (&gt;= 10010, &lt; Cloudflare 100s)
- max.block.ms = 5000 (bounded metadata/buffer wait outside delivery.timeout.ms; zero outer app retry loop)

## 3. Batching, Compression &amp; Lifecycle (Lessons 2.1 &amp; 2.4)
- batch.size = 16384 (16 KiB) | compression.type = zstd (topic compression.type = producer)
- Singleton producer per service process; SIGTERM calls flush()/close() or drains in-flight sends before disconnect()
- Large attachments (images/PDFs) go to object storage (R2/S3); Kafka carries only small JSON metadata + URL</code></pre>

<div class="note-ct"><strong>Real engineering lessons from <code>cuongthai.com</code>:</strong> Three real observations from <code>cuongthai.com</code> map directly onto Milestone 2: (1) <strong>Cloudflare cuts HTTP requests after ~100–125 seconds (524 timeout)</strong> — only this Cloudflare 524 limit is a real observed constraint on <code>cuongthai.com</code>; applying it by engineering deduction to Kafka explains why leaving Kafka's default <code>delivery.timeout.ms = 120000</code> ms plus <code>max.block.ms</code> on a synchronous API route <em>can</em> let the browser hit 524 while the producer keeps retrying in the background; (2) on <strong>19–20/08/2026</strong>, concurrent desktop release triggers caused <code>11</code> version bumps in 4.5 hours and built one release twice because nothing enforced a shared idempotency guard across separate sessions — mirroring why Kafka's <code>enable.idempotence=true</code> protects a <em>single</em> producer session but still requires cross-session idempotency at the consumer/outbox layer; and (3) on <strong>03/07/2026 &amp; 06/07/2026</strong>, two racing auto-deploy pipelines caused 500 errors and <code>Exited (137)</code> container crashes — proving why strict per-entity serialization (one ordered lane per entity key) beats uncontrolled concurrency.</div>

<div class="callout ok">
  <p><strong>🎯 Done when (Milestone 2 completion criteria):</strong></p>
  <ul>
    <li>Your edited <code>01-khoi-dau-lab-2.mjs</code> prints <code>TỔNG KẾT LAB 2: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 2 = 10.0)</code>.</li>
    <li>Your Milestone 2 producer (<code>labflow/producer.mjs</code>, adapted to your capstone theme) rejects malformed keys at the client, keeps <code>0</code> split entities and <code>0</code> out-of-order events, deduplicates a simulated dropped ACK via <code>PID + Seq</code>, and proves real byte reduction with <code>zstd</code>/<code>gzip</code>.</li>
    <li><code>docs/milestone-2-producer-spec.md</code> and <code>docs/milestone-2-proof.txt</code> are committed to your repository under Git tag <code>milestone-2</code>, alongside your real client snippet tested against your local Kafka 4.4.0 stack.</li>
  </ul>
</div>

<h3>6. Production traps, real incidents, and the attacker's perspective</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>await producer.send()</code> inside a loop (or <code>send().get()</code> in Java) while tuning <code>linger.ms</code> and <code>zstd</code>, OR assuming <code>enable.idempotence=true</code> eliminates duplicates after a pod restart.</strong> Both traps routinely fool developers after Chapter 2. First, awaiting every single record one by one forces 1 record per network batch regardless of <code>batch.size</code> or <code>linger.ms</code> — destroying both throughput and compression ratio (as you will measure live in Stretch Challenge below: <code>84.8%</code> savings collapses to <code>2.6%</code>!). Second, Kafka's idempotent producer receives a brand-new <code>Producer ID (PID)</code> whenever the process restarts or a second API pod handles an HTTP retry; the broker cannot recognize that <code>PID 2002, seq 0</code> is a retry of <code>PID 2001, seq 0</code>. Producer idempotence stops <em>transport-level</em> duplicates inside one producer lifecycle; end-to-end deduplication still requires idempotent consumers and the Transactional Outbox pattern in <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a> (and end-to-end delivery semantics will be studied in depth in <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-1-giao-nhan">Distributed Systems 9.1</a>).</p></div>

<p><strong>Three "what if…?" scenarios to sharpen producer judgment:</strong></p>
<ul>
  <li><strong>What if a backend developer creates a new <code>KafkaProducer</code> (or <code>kafka.producer()</code> in Node.js) inside every Express/Spring HTTP route handler and closes it at the end?</strong> Every single HTTP request pays TCP handshakes, TLS/SASL auth, metadata fetch, <code>InitProducerId</code>, and accumulator teardown — destroying batching, spiking broker connection churn, and leaking sockets under load. A Kafka Producer is thread-safe (in Java) and designed as a <strong>long-lived singleton per service process</strong>.</li>
  <li><strong>What if your Java service sets <code>compression.type=zstd</code> while the platform team configured <code>compression.type=gzip</code> directly on the topic?</strong> Every incoming batch must be decompressed from <code>zstd</code> and recompressed to <code>gzip</code> on the broker's CPU before hitting disk — spiking broker CPU and defeating zero-copy efficiency. Leave topic-level <code>compression.type=producer</code> so the broker stores the producer's compressed batch as-is.</li>
  <li><strong>What if a topic has <code>RF=3</code> and <code>min.insync.replicas=2</code>, and two brokers go down simultaneously while your producer uses <code>acks=all</code>?</strong> Assuming the <strong>KRaft controller quorum is still alive</strong> (for example, production clusters with dedicated controllers, or a larger cluster where a controller majority remains up), the controller shrinks <code>ISR</code> to <code>1 &lt; 2</code> and Kafka rejects writes with <code>NotEnoughReplicasException</code> (protecting durability over availability). Your producer retries until <code>delivery.timeout.ms</code> expires, then surfaces the error so the API returns a clean <code>503</code> or falls back to a database outbox table (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) instead of lying "200 OK" and silently losing data. <em>Important caveat for our 3-node lab stack from <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">1.2</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">1.5</a>:</em> because all 3 containers run in combined <code>broker,controller</code> mode, stopping 2 of 3 nodes simultaneously breaks KRaft quorum (only 1/3 controllers survive) — the cluster cannot update <code>ISR</code>, so you are not guaranteed to see <code>NotEnoughReplicasException</code> and will usually just hit a producer timeout instead.</li>
</ul>

<p><strong>Real-world evidence (sourced) &amp; hypothetical scenarios:</strong></p>
<ul>
  <li><strong>Cloudflare (19/07/2022 &amp; 24/01/2023):</strong> On <a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">their official engineering blog</a>, Cloudflare documented running Kafka in production since <code>2014</code> across <code>14</code> clusters (~<code>330</code> nodes across multiple data centers), moving over one trillion inter-service messages in eight years while enforcing a strict one-Protobuf-type-per-topic contract on their Messagebus cluster and wrapping client behavior in an internal library. Their follow-up post on <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">24/01/2023</a> explained how traditional Kubernetes liveness checks only verified broker connectivity — leaving wedged/stalled consumers looking "healthy" — so Cloudflare moved to offset/lag-progress health checks (verifying whether committed offsets actually advance) so Kubernetes automatically restarts stuck consumers.</li>
  <li><strong>Google SRE Book — <em>Addressing Cascading Failures</em>:</strong> Documents how uncontrolled retry loops stacked across layers multiply traffic into an already overloaded backend and turn a short blip into a prolonged outage — the exact mechanism behind Check 3's <code>appRetryLoop</code> failure.</li>
  <li><strong>Confluent (2017) &amp; Apache Kafka KIPs:</strong> Kafka <code>0.11</code> (2017) introduced idempotent producers and transactions (<a href="https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/" target="_blank" rel="noopener">Confluent's official architecture post</a>); Kafka <code>3.0</code> (KIP-679) made <code>acks=all</code> + <code>enable.idempotence=true</code> the default; Kafka <code>4.0</code> (KIP-1030) raised default <code>linger.ms</code> from <code>0</code> to <code>5</code> ms so batching helps out of the box.</li>
  <li>A common staging-leak incident<strong>:</strong> Running local dev/test scripts with production R2 keys left test files on the production bucket and sent real report emails — a stark reminder never to point a local test producer at a production Kafka bootstrap address without isolated credentials and ACLs.</li>
  <li><strong>Classic producer failures (hypothetical scenarios reproduced in Lab 2):</strong> Lost ACK duplicates, <code>acks=1</code> silent data loss on leader failover, hot-partition lag storms from sentinel keys, and broker CPU spikes from codec mismatch are presented here as <em>hypothetical scenarios</em> reproduced by simulation, not attributed to any named company.</li>
</ul>

<div class="callout danger">
  <p><strong>Attacker's perspective (hypothetical scenario) — Hot-Partition DoS, Retry Amplification &amp; Compression Bomb:</strong> Suppose a public booking endpoint forwards user-controlled input straight into a Kafka Producer without size caps, key validation, or rate limits. An attacker can: (1) hammer requests sharing one partition key (or an unauthenticated fallback key like <code>"GUEST"</code>) to saturate one partition and stall legitimate bookings behind a massive lag queue; (2) trigger slow downstream errors while the API runs an outer retry loop on top of Kafka's internal retries, amplifying request storms; or (3) submit repetitive megabyte payloads (or high-entropy random data that refuses compression) to blow past <code>buffer.memory</code> and starve other API threads waiting on <code>max.block.ms</code>.</p>
  <p><strong>Defenses:</strong> (1) Validate schema, key format, and strict byte limits at the HTTP boundary before calling <code>send()</code>; (2) never derive a Kafka partition key directly from raw untrusted strings without normalization/allowlists, and never group anonymous traffic under one sentinel key; (3) enforce per-client rate limits at the edge/API and avoid stacked retry loops; (4) separate staging/prod credentials, enable TLS/SASL + per-service ACLs and broker produce quotas (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</p>
</div>

<h3>How teams do this in production</h3>
<ul>
  <li><strong>Shared internal Producer SDK / starter config:</strong> Just as Cloudflare wraps client behavior internally, mature Node.js and Spring Boot teams publish a thin internal wrapper pre-configured with <code>acks=all</code>, <code>enable.idempotence=true</code>, bounded <code>delivery.timeout.ms</code>, standard <code>compression.type</code> (<code>lz4</code>/<code>zstd</code>), structured error metrics, and automatic <code>SIGTERM</code> flush/close hooks.</li>
  <li><strong>Event &amp; key contract reviewed in Git:</strong> Every topic has a documented owner, naming convention, canonical key type/encoding (e.g., UTF-8 string <code>bookingId</code>, never raw <code>int32</code> mixed with string), and schema reviewed in Pull Requests before code merges (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>).</li>
  <li><strong>Producer telemetry &amp; alerts:</strong> Teams monitor producer metrics alongside broker health — record error rate, retry rate, average batch size, compression ratio, <code>bufferpool-wait-ratio</code> (backpressure), and per-partition message skew (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
  <li><strong>Automated integration tests with Testcontainers:</strong> CI pipelines spin up a real ephemeral Kafka container (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) to assert cross-service key parity, serialization contracts, and graceful shutdown before deploying.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why should a backend API create one singleton Kafka Producer instead of creating and closing a Producer per HTTP request?"</strong>
    <br /><em>Sample answer:</em> A Producer maintains persistent broker connections, metadata caches, a <code>RecordAccumulator</code> buffer, and (in Java) a background <code>Sender</code> thread that batches and compresses records across requests. Creating one per HTTP call destroys batching, adds handshake/<code>InitProducerId</code> overhead to every request, and risks leaking connections.
    <br /><em>"Why" follow-up:</em> "What happens if the container receives <code>SIGTERM</code> during a rolling deploy while records sit in the accumulator?" (Without calling <code>flush()</code>/<code>close()</code> or draining in-flight promises before <code>disconnect()</code>, buffered batches are lost in RAM.)
    <br /><em>Common mistake:</em> Treating <code>KafkaProducer</code> like a short-lived HTTP <code>fetch()</code> call or calling <code>flush()</code> after every single record.</li>
  <li><strong>[Junior / 0–1 yr] "Our Node.js Booking Service and Java Payment Service both publish to <code>labflow.bookings</code>, yet some bookings still arrive out of order. Both services pass the booking ID as the key. Where do you look first?"</strong>
    <br /><em>Sample answer:</em> First check whether both services serialize the key to the <strong>exact same byte sequence</strong> (for example, UTF-8 <code>"BK-001"</code> vs <code>"001"</code> vs 4-byte <code>Int32BE</code>) and use compatible hash algorithms (Java <code>murmur2</code> vs KafkaJS 2.x <code>DefaultPartitioner</code> — whereas <code>LegacyPartitioner</code> or default <code>librdkafka</code> CRC32 hashes differently). Also verify nobody increased the topic's partition count mid-stream.
    <br /><em>"Why" follow-up:</em> "Even with byte-identical keys, can a single booking still be processed out of order?" (Yes — if <code>enable.idempotence=false</code> with <code>max.in.flight &gt; 1</code> during retries, or if two services emit events out of chronological order, or if the consumer spawns concurrent workers per partition.)
    <br /><em>Common mistake:</em> Blaming Kafka's partition ordering instead of checking key byte encoding and partitioner compatibility.</li>
  <li><strong>[1–2 yrs] "Explain why <code>retries=2147483647</code> is safe in Kafka 4.x and how <code>delivery.timeout.ms</code>, <code>request.timeout.ms</code>, <code>linger.ms</code>, and <code>max.block.ms</code> interact."</strong>
    <br /><em>Sample answer:</em> High <code>retries</code> does not mean retrying forever because <code>delivery.timeout.ms</code> (default 120 s) sets an upper wall-clock bound from when <code>send()</code> returns until ACK or failure, and Kafka enforces <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code>. Meanwhile <code>max.block.ms</code> is a <em>separate</em> timer before the record even enters the accumulator (waiting for metadata or free <code>buffer.memory</code>).
    <br /><em>"Why" follow-up:</em> "Why would you shorten <code>delivery.timeout.ms</code> on a user-facing HTTP endpoint behind Cloudflare?" (Because Cloudflare cuts requests at ~100–125 s with error 524; a 120 s producer timeout + <code>max.block.ms</code> can outlive the HTTP connection.)
    <br /><em>Common mistake:</em> Setting <code>retries=2</code> to "fail fast" (which aborts during normal 1–2 s leader failovers) or assuming <code>max.block.ms</code> is inside <code>delivery.timeout.ms</code>.</li>
  <li><strong>[3+ yrs] "We turned on <code>enable.idempotence=true</code> and <code>compression.type=zstd</code> on our producers, yet we still see duplicate rows in PostgreSQL after deployments and almost zero compression savings. Diagnose both."</strong>
    <br /><em>Sample answer:</em> First, <code>enable.idempotence=true</code> only deduplicates retries inside a <em>single</em> producer session (one <code>PID</code> per partition); after a pod restart or across two API pods handling an HTTP retry, Kafka assigns a new <code>PID</code>, so end-to-end uniqueness still requires an idempotent consumer (<code>UNIQUE</code> constraint / dedup table) or Transactional Outbox. Second, near-zero <code>zstd</code> wire savings on the producer side usually means records are not batching effectively — either code calls <code>await send()</code> / <code>send().get()</code> per record, or <code>linger.ms=0</code> under sparse traffic produces very small batches (whereas under heavy load records still accumulate while the sender is busy), or payloads are already compressed/random. Note: a mismatched topic-level <code>compression.type</code> does <em>not</em> stop the producer from compressing on the wire (and disk/consumer storage follows the topic's codec) — instead, that mismatch is a <strong>broker CPU problem</strong> because the broker must decompress and recompress every batch.
    <br /><em>"Why" follow-up:</em> "Why is <code>max.in.flight.requests.per.connection</code> capped at <code>5</code> for idempotent producers?" (Because the broker tracks a sliding window of the last <code>5</code> batch metadata entries per <code>(PID, partition)</code> to validate sequence continuity and deduplicate retries.)
    <br /><em>Common mistake:</em> Claiming <code>enable.idempotence=true</code> guarantees end-to-end exactly-once writes into external databases.</li>
</ol>

<h3>✅ Self-check: requirements, pass criteria and common mistakes</h3>
<p>LabFlow is your own project, so this lesson gives you requirements, reference numbers and hints, not a finished solution. Your proof is a run on your machine that meets the criteria below.</p>

<h4>Requirements and pass criteria</h4>
<table>
  <thead><tr><th>Check</th><th>Requirement</th><th>Pass when the report shows</th></tr></thead>
  <tbody>
    <tr><td>Check 1</td><td>Bad payloads are stopped at the client, no error is swallowed, nothing is lost at shutdown</td><td><code>2/2</code> blocked, <code>0</code> lost, <code>0</code> silent errors, <code>ACK=23/23</code>, at most <code>60ms</code> simulated</td></tr>
    <tr><td>Check 2</td><td>Every booking stays in one partition and no partition is hot</td><td><code>0/20</code> split, ratio at most <code>1.35x</code></td></tr>
    <tr><td>Check 3</td><td>The timeouts are valid, no ACKed record is lost, a short outage is survived, retries are not multiplied</td><td><code>true</code>, <code>0/4</code>, <code>OK</code>, <code>1x</code></td></tr>
    <tr><td>Check 4</td><td>No duplicates, no reordering, real compression, no recompression on the broker</td><td><code>0</code>, <code>0</code>, a clear percentage saved, <code>0</code> batches</td></tr>
  </tbody>
</table>

<p>Run your edited copy. The grader is already inside the starter file (Node 22.15 or later, for <code>zstd</code>):</p>
<pre><code class="language-bash">node chay/kafka-2-5-lab/01-khoi-dau-lab-2.mjs</code></pre>

<p><strong>Reference result</strong> (from an earlier real run, Node.js, macOS arm64; use it to compare, your numbers may differ where the note says so):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 2 (Khởi đầu): Kiểm toán Producer sự kiện LabFlow Chương 2 (Ticket LF-201) ===

[PASS] Kiểm tra 1 (Bài 2.1 — Serializer, Send &amp; Tắt êm)
       chặn lỗi tại client=2/2 | mất trong buffer=0 | lỗi nuốt im lặng=0 | ACK=23/23 | thời gian mô phỏng=12ms (3 request)
[PASS] Kiểm tra 2 (Bài 2.2 — Key, Thứ tự &amp; Hot Partition)
       đơn bị tách partition/nguy cơ sai thứ tự=0/20 | phân bố 6P=[60,52,52,44,48,64] | tỉ lệ lệch nóng=1.2x (chuẩn &lt;= 1.35x)
[PASS] Kiểm tra 3 (Bài 2.3 — acks, Retry &amp; Timeout)
       cấu hình hợp lệ=true | mất sau ACK khi Leader sập=0/4 | vượt nghẽn 1500ms=OK (4 lượt) | nhân tải app retry=1x
[PASS] Kiểm tra 4 (Bài 2.4 — Idempotence, Batch &amp; Nén)
       trùng=0 | đảo thứ tự=0 | số lô=12 | thô=19200B -&gt; nén(zstd)=3188B (giảm 83.4%) | broker nén lại=0 lô

TỔNG KẾT LAB 2: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 2 = 10.0)</div>
<p>The compressed size (<code>3188B</code> here) and the number of batches depend on your codec, your batch settings and your zlib/zstd version.</p>

<p><strong>Create <code>labflow.bookings</code> explicitly (required because <code>allowAutoTopicCreation: false</code>) &amp; verify on your 3-broker Lab 1.5 cluster</strong> (<code>kafka-1</code> container, internal listener <code>kafka-1:29092</code>; host apps connect via <code>127.0.0.1:9092,9094,9096</code> — note that the single-node container named <code>kafka</code> from Lesson 0.2 cannot satisfy <code>--replication-factor 3</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Create labflow.bookings on the 3-broker Lab 1.5 cluster (RF=3, min.insync.replicas=2, compression=producer)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:29092 --create &#92;
  --topic labflow.bookings --partitions 3 --replication-factor 3 &#92;
  --config min.insync.replicas=2 &#92;
  --config compression.type=producer

<span class="tok-comment"># 2. Verify partition + offset + key for every published event</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-console-consumer.sh &#92;
  --bootstrap-server kafka-1:29092 --topic labflow.bookings --from-beginning &#92;
  --property print.partition=true --property print.offset=true --property print.key=true</code></pre>
<p>When you run those CLI commands on your own machine, command 1 creates the durable 3-replica topic before your producer starts, and command 2 prints columns for partition number, offset, key, and JSON value — letting you verify visually that all steps of <code>BK-001</code> share the exact same partition number with strictly increasing offsets.</p>

<details><summary><strong>Client frames: Java and Node.js (KafkaJS), with TODOs</strong></summary>
<p>These frames need your own Kafka cluster and installed client packages, so they were not run while writing this lesson. Each <code>TODO</code> is one decision you already made in the simulation.</p>
<p>Use the 3-broker stack from <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">Lab 1.5</a>; a single node cannot reach a replication factor of 3. KafkaJS has no <code>delivery.timeout.ms</code> and no background <code>linger.ms</code>, so you batch through the <code>messages</code> array.</p>
<pre><code class="language-java"><span class="tok-comment">// Java kafka-clients (Payment Service — shares UTF-8 "BK-NNN" key contract with Node.js)</span>
Properties props = new Properties();
props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "127.0.0.1:9092,127.0.0.1:9094,127.0.0.1:9096");
props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
props.put(ProducerConfig.ACKS_CONFIG, null); <span class="tok-comment">// TODO: acks level</span>
props.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, null); <span class="tok-comment">// TODO: protect against duplicates caused by retries</span>
props.put(ProducerConfig.MAX_IN_FLIGHT_REQUESTS_PER_CONNECTION, null); <span class="tok-comment">// TODO: limit that still keeps order with idempotence</span>
props.put(ProducerConfig.RETRIES_CONFIG, null); <span class="tok-comment">// TODO: tries or time: which one do you limit?</span>
props.put(ProducerConfig.REQUEST_TIMEOUT_MS_CONFIG, null); <span class="tok-comment">// TODO: time for one attempt</span>
props.put(ProducerConfig.LINGER_MS_CONFIG, null); <span class="tok-comment">// TODO: small wait to fill a batch</span>
props.put(ProducerConfig.DELIVERY_TIMEOUT_MS_CONFIG, null); <span class="tok-comment">// TODO: total time budget; respect the inequality</span>
props.put(ProducerConfig.BATCH_SIZE_CONFIG, null); <span class="tok-comment">// TODO: batch size in bytes</span>
props.put(ProducerConfig.COMPRESSION_TYPE_CONFIG, null); <span class="tok-comment">// TODO: codec</span>

KafkaProducer&lt;String, String&gt; producer = new KafkaProducer&lt;&gt;(props);
Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
  <span class="tok-comment">// TODO: send what is still buffered, then close with a time limit</span>
  throw new UnsupportedOperationException("TODO shutdown");
}));

String payload = "{&#92;"bookingId&#92;":&#92;"BK-001&#92;",&#92;"step&#92;":&#92;"PAYMENT_OK&#92;"}";
ProducerRecord&lt;String, String&gt; record =
    new ProducerRecord&lt;&gt;("labflow.bookings", /* TODO key */ null, payload);
producer.send(record, (meta, ex) -&gt; {
  <span class="tok-comment">// TODO: on error, log and count it without blocking the sender thread; on success, log partition and offset</span>
  throw new UnsupportedOperationException("TODO callback");
});</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js KafkaJS — Booking Service singleton producer (3-broker Lab 1.5 stack)</span>
import { Kafka, Partitioners, CompressionTypes } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-booking-api',
  brokers: ['127.0.0.1:9092', '127.0.0.1:9094', '127.0.0.1:9096'],
});

const producer = kafka.producer({
  createPartitioner: undefined, <span class="tok-comment">// TODO: a partitioner compatible with the Java client</span>
  allowAutoTopicCreation: false,
  idempotent: undefined, <span class="tok-comment">// TODO: should a resent batch be written twice? (experimental in KafkaJS)</span>
  maxInFlightRequests: undefined, <span class="tok-comment">// TODO: what does the idempotent mode of KafkaJS require?</span>
});
<span class="tok-comment">// Note: KafkaJS has NO delivery.timeout.ms and NO background linger.ms; batch via messages: [...]</span>

await producer.connect();
const inFlight = new Set();

function sendBookingBatch(messages) {
  <span class="tok-comment">// TODO: call producer.send with the topic, acks, compression and messages</span>
  <span class="tok-comment">// TODO: remember the promise in inFlight and remove it when it settles</span>
  throw new Error('TODO sendBookingBatch');
}

await sendBookingBatch([
  { key: undefined /* TODO */, value: JSON.stringify({ bookingId: 'BK-001', step: 'BOOKING_CREATED' }) },
  { key: undefined /* TODO */, value: JSON.stringify({ bookingId: 'BK-001', step: 'ROOM_LOCKED' }) },
]);

async function shutdown(signal) {
  <span class="tok-comment">// TODO: wait for every send in inFlight, disconnect, then exit</span>
  throw new Error('TODO shutdown');
}
process.on('SIGTERM', () =&gt; shutdown('SIGTERM'));
process.on('SIGINT', () =&gt; shutdown('SIGINT'));</code></pre>
</details>

<h4>Common mistakes</h4>
<ul>
  <li>Using <code>status</code> as the key. All events with the same status land in one partition, and one booking is spread over several.</li>
  <li>Prefixing the key in one service only. <code>BK-001</code> and <code>001</code> hash to different partitions.</li>
  <li>Doing slow work in the callback. It blocks the sender thread, so every later batch waits.</li>
  <li>Setting <code>delivery.timeout.ms</code> below <code>linger.ms + request.timeout.ms</code>. The Java client refuses to start.</li>
  <li>Adding a retry loop around <code>send()</code>. The client already retries, so an outage is multiplied.</li>
  <li>Turning on <code>zstd</code> with one record per batch. There is almost nothing to compress.</li>
</ul>

<h3>🚀 Stretch challenges</h3>
<p><strong>Write the Milestone 2 producer yourself.</strong> Create <code>labflow/producer.mjs</code>, a small LabFlow producer and a mini broker in one file.</p>
<ul>
  <li>A key that is not <code>BK-NNN</code> is rejected before anything is sent.</li>
  <li>15 bookings with 4 steps each arrive in full (<code>60/60</code>). No booking is split across partitions and no step is out of order.</li>
  <li>One ACK is lost on purpose. The producer resends the batch and the broker recognises it by producer ID and base sequence, so nothing is written twice.</li>
  <li>Records are batched per partition by <code>BATCH_SIZE</code> and really compressed with <code>node:zlib</code> according to <code>COMPRESSION</code>.</li>
  <li><code>close()</code> leaves nothing in memory.</li>
</ul>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>The broker cannot know that a batch is a repeat from its content. What must stay the same when you resend?</li>
  <li>When exactly is a batch full: before or after you add the next record?</li>
  <li>Which part of your code runs when the service is told to stop?</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — APIs and lessons to reread</strong></summary>
<p>Use <code>zlib.zstdCompressSync</code>, <code>zlib.gzipSync</code>, <code>Buffer.byteLength</code> and a <code>Map</code> of sequences for each partition. Reread <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a> for keys and <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a> for producer ID, sequence numbers and batching.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>The main program and the final report are ready. The methods with TODOs are yours, so running it now stops with a <code>TODO</code> error. The hash is a demonstration, not the <code>murmur2</code> of the Java client.</p>
<pre><code class="language-javascript"><span class="tok-comment">// labflow/producer.mjs</span>
<span class="tok-comment">// Pure Node.js SIMULATION (requires Node &gt;= 22.15 for zlib.zstdCompressSync) — not a real Kafka broker.</span>
<span class="tok-comment">// Milestone 2: LabFlow Booking Event Producer (key guard, PID+Seq dedup, batching, real zstd/gzip, close()).</span>

import zlib from 'node:zlib';

const PARTITIONS = 3;
const BATCH_SIZE = Number(process.env.BATCH_SIZE || 2048);
const COMPRESSION = process.env.COMPRESSION || 'zstd'; <span class="tok-comment">// 'none' | 'gzip' | 'zstd'</span>

function toyHash(str) {
  const buf = Buffer.from(str, 'utf8');
  let h = 2166136261;
  for (let i = 0; i &lt; buf.length; i++) {
    h ^= buf[i];
    h = Math.imul(h, 16777619);
  }
  return (h &amp; 0x7fffffff) &gt;&gt;&gt; 0;
}

class MiniIdempotentBroker {
  constructor(partitions) {
    this.logs = Array.from({ length: partitions }, () =&gt; []);
    this.seenSeq = Array.from({ length: partitions }, () =&gt; new Map());
    this.dedupCount = 0;
    this.batchesReceived = 0;
    this.rawBytes = 0;
    this.wireBytes = 0;
  }

  appendBatch({ partition, producerId, baseSeq, records, codec, dropAckOnce }) {
    <span class="tok-comment">// TODO 1: compress the joined records with the codec and add to batchesReceived, rawBytes and wireBytes (resent batches count too)</span>
    <span class="tok-comment">// TODO 2: if this producerId + baseSeq was already written, count it and answer DUPLICATE_ACK without writing</span>
    <span class="tok-comment">// TODO 3: otherwise append with increasing offsets, remember the sequence, and answer OK</span>
    <span class="tok-comment">// TODO 4: when dropAckOnce is set, write the data but answer ACK_LOST_IN_FLIGHT</span>
    throw new Error('TODO 1-4: appendBatch');
  }
}

class LabFlowBookingProducer {
  constructor(broker, { batchSize, codec }) {
    this.broker = broker;
    this.batchSize = batchSize;
    this.codec = codec;
    this.producerId = 2001;
    this.nextSeq = Array(PARTITIONS).fill(0);
    this.queues = Array.from({ length: PARTITIONS }, () =&gt; []);
    this.queueBytes = Array(PARTITIONS).fill(0);
    this.droppedAckInjected = false;
    this.retries = 0;
  }

  sendBookingEvent({ bookingId, roomCode, studentCode, step }) {
    <span class="tok-comment">// TODO 5: reject a key that is not BK-NNN with an error that starts with "SerializationException: "</span>
    <span class="tok-comment">// TODO 6: choose the partition from the key and build the JSON value (add campus and schemaVersion)</span>
    <span class="tok-comment">// TODO 7: flush first when the new record would pass this.batchSize, then queue it</span>
    throw new Error('TODO 5-7: sendBookingEvent');
  }

  flushPartition(partition) {
    <span class="tok-comment">// TODO 8: take the queued records, reserve their sequence numbers, and empty the queue</span>
    <span class="tok-comment">// TODO 9: lose the ACK once on partition 0 to test yourself; on ACK_LOST_IN_FLIGHT resend with the SAME baseSeq and count a retry</span>
    throw new Error('TODO 8-9: flushPartition');
  }

  close() {
    <span class="tok-comment">// TODO 10: what is still in the queues when the service stops?</span>
    throw new Error('TODO 10: close');
  }
}

function main() {
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log(&#96;=== Mốc dự án 2 — LabFlow Booking Producer (topic=labflow.bookings, 3P, batchSize=&#36;{BATCH_SIZE}B, codec=&#36;{COMPRESSION}) ===&#92;n&#96;);
  const broker = new MiniIdempotentBroker(PARTITIONS);
  const producer = new LabFlowBookingProducer(broker, { batchSize: BATCH_SIZE, codec: COMPRESSION });
  const steps = ['BOOKING_CREATED', 'ROOM_LOCKED', 'PAYMENT_OK', 'BOOKING_CONFIRMED'];
  let clientRejected = 0;

  try {
    producer.sendBookingEvent({ bookingId: '999', roomCode: 'A301', studentCode: 'SE180001', step: 'BOOKING_CREATED' });
  } catch (err) {
    clientRejected++;
    console.log(&#96;[Client chặn key sai chuẩn] &#36;{err.message}&#96;);
  }

  for (let i = 1; i &lt;= 15; i++) {
    const bookingId = &#96;BK-&#36;{String(i).padStart(3, '0')}&#96;;
    for (const step of steps) {
      producer.sendBookingEvent({ bookingId, roomCode: &#96;LAB-A30&#36;{(i % 4) + 1}&#96;, studentCode: &#96;SE180&#36;{String(100 + i)}&#96;, step });
    }
  }
  producer.close();

  let orderBroken = 0;
  const partPerBooking = new Map();
  for (let p = 0; p &lt; PARTITIONS; p++) {
    const log = broker.logs[p];
    const sampleKeys = [...new Set(log.map((r) =&gt; r.key))].slice(0, 4).join(', ');
    console.log(&#96;P&#36;{p}: records=&#36;{log.length}, LEO=&#36;{log.length}, mẫu booking=[&#36;{sampleKeys}]&#96;);
    const lastStepIdx = new Map();
    for (const r of log) {
      if (!partPerBooking.has(r.key)) partPerBooking.set(r.key, new Set());
      partPerBooking.get(r.key).add(p);
      const idx = steps.indexOf(r.step);
      if (idx !== (lastStepIdx.get(r.key) ?? -1) + 1) orderBroken++;
      lastStepIdx.set(r.key, idx);
    }
  }
  let splitBookings = 0;
  for (const s of partPerBooking.values()) if (s.size &gt; 1) splitBookings++;
  const reduction = Number((((broker.rawBytes - broker.wireBytes) / broker.rawBytes) * 100).toFixed(1));
  console.log(&#96;&#92;nKiểm chứng toàn vẹn: tổng ghi=&#36;{broker.logs.reduce((a, b) =&gt; a + b.length, 0)}/60 | chặn key lỗi=&#36;{clientRejected} | đơn tách partition=&#36;{splitBookings}/15 | sai thứ tự=&#36;{orderBroken}&#96;);
  console.log(&#96;Idempotence &amp; mạng: retry rớt ACK=&#36;{producer.retries} | broker chặn trùng=&#36;{broker.dedupCount} | số lô gửi=&#36;{broker.batchesReceived} | thô=&#36;{broker.rawBytes}B -&gt; qua mạng=&#36;{broker.wireBytes}B (giảm &#36;{reduction}%)&#96;);
}
main();</code></pre>
</details>

<p>Run it when your methods are ready:</p>
<pre><code class="language-bash">node labflow/producer.mjs</code></pre>

<p><strong>Reference result</strong> (from an earlier real run, Node.js, macOS arm64; use it to compare, your numbers may differ where the note says so):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 2 — LabFlow Booking Producer (topic=labflow.bookings, 3P, batchSize=2048B, codec=zstd) ===

[Client chặn key sai chuẩn] SerializationException: key sai chuẩn "999" (phải dạng BK-NNN)
P0: records=20, LEO=20, mẫu booking=[BK-007, BK-009, BK-011, BK-012]
P1: records=16, LEO=16, mẫu booking=[BK-001, BK-002, BK-004, BK-010]
P2: records=24, LEO=24, mẫu booking=[BK-003, BK-005, BK-006, BK-008]

Kiểm chứng toàn vẹn: tổng ghi=60/60 | chặn key lỗi=1 | đơn tách partition=0/15 | sai thứ tự=0
Idempotence &amp; mạng: retry rớt ACK=1 | broker chặn trùng=1 | số lô gửi=7 | thô=10133B -&gt; qua mạng=1537B (giảm 84.8%)</div>
<p>Compressed sizes may differ by a few bytes with another zlib/zstd version. The value JSON must have the same fields to reach the same raw size.</p>

<h4>Common mistakes</h4>
<ul>
  <li>Taking a new sequence number when resending. The broker then sees a new batch and writes it twice.</li>
  <li>Checking the batch size after adding the record, so batches grow past the limit.</li>
  <li>Forgetting <code>close()</code>. The last records of each partition never leave the process.</li>
</ul>

<p><em>Why do the same 60 logical events show <code>số lô gửi=7</code> &amp; <code>thô=10133B</code> at <code>BATCH_SIZE=2048</code>, versus <code>số lô gửi=61</code> &amp; <code>thô=8191B</code> at <code>BATCH_SIZE=256</code>?</em> Because the simulator counts <strong>every transmitted batch — including the 1 retried batch after the injected dropped ACK</strong> — into both batch count and byte totals (retrying a batch genuinely re-sends it over the wire!). At <code>BATCH_SIZE=2048</code>, <code>7</code> = <code>6</code> initial batches + <code>1</code> large retried P0 batch (~2 KB), so total uncompressed bytes sent is <code>10133 B</code>; at <code>BATCH_SIZE=256</code>, <code>61</code> = <code>60</code> single-record batches + <code>1</code> single-record retry (~134 B), so total uncompressed bytes sent is <code>8191 B</code>.</p>

<p><strong>Three optional stretch challenges for strong learners:</strong></p>
<ul>
  <li><strong>Stretch 1 — Prove the compression-without-batching cliff:</strong> Run <code>labflow/producer.mjs</code> with <code>BATCH_SIZE=256</code> (forcing 1 record per batch) vs default <code>2048</code> and inspect how <code>zstd</code> wire reduction collapses from <code>84.8%</code> down to <code>2.6%</code> across <code>61</code> transmitted batches (<code>60</code> initial 1-record batches + <code>1</code> retried batch, with <code>thô=8191B</code> vs <code>10133B</code> because the retried batch is only 1 record instead of a full ~2 KB batch).</li>
  <li><strong>Stretch 2 — Add a second producer instance (restart simulation):</strong> Modify your Milestone 2 script so after <code>BK-001</code> succeeds with <code>producerId = 2001</code>, a restarted producer with <code>producerId = 2002</code> resends <code>BK-001</code> — proving why the broker accepts it as a duplicate and motivating your upcoming consumer deduplication table in <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>.</li>
  <li><strong>Stretch 3 — Live failover drill on your local 3-broker Docker Compose stack (from Lab 1.5):</strong> First, run <code>kafka-topics.sh --bootstrap-server kafka-1:29092 --describe --topic labflow.bookings</code> to inspect <code>kafka-2</code>'s Leader/Follower role on each partition (leadership is per-partition, so on a 3-partition topic <code>kafka-2</code> may currently lead one partition). Next, publish 20 keyed booking events with <code>acks=all</code> to <code>labflow.bookings</code> (<code>RF=3</code>, <code>min.insync.replicas=2</code>) while stopping 1 broker (<code>docker stop kafka-2</code>; any partition it currently leads elects a new Leader from the remaining ISR and the producer retries automatically), and confirm zero lost records while <code>ISR = 2 &gt;= 2</code> (KRaft quorum still holds with 2/3 nodes). <em>Do not</em> stop a second node on this 3-node combined <code>broker,controller</code> stack expecting an under-replicated ISR error — dropping 2 of 3 combined nodes breaks KRaft quorum so <code>ISR</code> cannot shrink and you will usually just hit a timeout. Instead, bring <code>kafka-2</code> back up (all 3 nodes healthy), create a strict test topic with <code>--replication-factor 3 --config min.insync.replicas=3</code>, and stop <strong>1</strong> broker (<code>docker stop kafka-2</code>): KRaft quorum stays alive (2/3), <code>ISR</code> shrinks cleanly to <code>2 &lt; 3</code>, and producer or broker logs will show <code>NOT_ENOUGH_REPLICAS</code> while the write is not ACKed; the final exception surfaced to application code depends on the client and may be a timeout (because <code>NotEnoughReplicasException</code> is retriable — a Java producer may surface <code>TimeoutException</code> in the callback once <code>delivery.timeout.ms</code> expires, while <code>KafkaJS</code> with <code>idempotent: true</code> defaults to nearly unbounded retries so <code>send()</code> can hang rather than throwing that exact error). If you want to see the error name immediately, send a test record into the strict topic with <code>kafka-console-producer.sh</code> using <code>--producer-property acks=all</code> and read the <code>WARN</code> lines.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run the starter file unchanged (Node &gt;= 22.15): <code>node chay/kafka-2-5-lab/01-khoi-dau-lab-2.mjs</code>. Confirm it starts with <code>[MÔ PHỎNG — không phải Kafka thật]</code> and fails all 4 checks (<code>0/4</code>).</li>
    <li>Edit only the 4 <code>TODO</code> blocks in <code>01-khoi-dau-lab-2.mjs</code> until it prints <code>4/4 kiểm tra ĐẠT</code>. Deliberately try leaving <code>callbackBlockingMs: 15</code> with <code>sendMode: 'async-callback'</code> to watch Check 1 catch the blocked sender thread!</li>
    <li>Finish your producer, then run <code>node labflow/producer.mjs</code> four ways to compare real wire bytes (note: compressed byte totals may vary slightly by local <code>zlib</code>/<code>zstd</code> version, and raw/batch totals include the 1 retried batch): default (<code>COMPRESSION=zstd</code>, <code>BATCH_SIZE=2048</code> → <code>1537 B</code> from <code>10133 B</code> raw across <code>7</code> batches, <code>84.8%</code> savings), <code>COMPRESSION=none</code> (<code>10133 B</code>, <code>0%</code>), <code>COMPRESSION=gzip</code> (<code>1547 B</code>, <code>84.7%</code>), and <code>BATCH_SIZE=256</code> (<code>7975 B</code> from <code>8191 B</code> raw across <code>61 = 60 + 1 retry</code> batches, only <code>2.6%</code> savings).</li>
    <li>Adapt <code>labflow/producer.mjs</code> to your registered capstone theme, write <code>docs/milestone-2-producer-spec.md</code> and <code>docs/milestone-2-proof.txt</code>, commit them to your project Git repo, and create tag <code>milestone-2</code>.</li>
  </ol>
  <p><strong>Done when:</strong> your modified <code>01-khoi-dau-lab-2.mjs</code> outputs <code>TỔNG KẾT LAB 2: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 2 = 10.0)</code>, you observed the <code>84.8%</code> vs <code>2.6%</code> batching-compression cliff on <code>labflow/producer.mjs</code>, and your capstone repo has tag <code>milestone-2</code> with both spec and proof files.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Serializer</span><span class="v">Client component that encodes key and value objects into raw byte arrays before partitioning and network transmission.</span></div>
  <div class="kv"><span class="k">Canonical Partition Key</span><span class="v">Agreed entity key format and byte encoding (e.g., UTF-8 <code>BK-NNN</code>) shared across all microservices so identical entities hash to the same partition.</span></div>
  <div class="kv"><span class="k">Hot Partition (Data Skew)</span><span class="v">Disproportionate traffic piled onto one partition (often via a sentinel key or whale entity), creating localized lag and stalling its consumer.</span></div>
  <div class="kv"><span class="k">Sticky Partitioner</span><span class="v">Java client strategy (KIP-480 / KIP-794) that packs unkeyed records (<code>key=null</code>) into full batches per partition before switching, cutting request overhead.</span></div>
  <div class="kv"><span class="k">acks=all</span><span class="v">Producer durability mode (default since Kafka 3.0) requiring all in-sync replicas (at least <code>min.insync.replicas</code>) to confirm before returning ACK.</span></div>
  <div class="kv"><span class="k">delivery.timeout.ms</span><span class="v">Total wall-clock ceiling (default 120 s) covering batch wait, network requests, and retries; must satisfy <code>&gt;= linger.ms + request.timeout.ms</code>.</span></div>
  <div class="kv"><span class="k">Idempotent Producer</span><span class="v">Producer mode (<code>enable.idempotence=true</code>) using <code>PID + Epoch + Sequence Number</code> per partition to block duplicates and reordering within one producer session.</span></div>
  <div class="kv"><span class="k">Batch-level Compression</span><span class="v">Compressing whole multi-record batches (<code>lz4</code>/<code>zstd</code>/<code>gzip</code>) at the producer and storing them unchanged on the broker via topic <code>compression.type=producer</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A production-ready Kafka Producer must work harmoniously across all four Chapter 2 layers: client validation + async shutdown (2.1), byte-identical keys + hot-partition defense (2.2), <code>acks=all</code> + bounded timeout math (2.3), and idempotence + batching + matched compression (2.4).</li>
  <li>Never assume non-Java clients inherit Kafka 4.x Java defaults (<code>acks=all</code>, <code>enable.idempotence=true</code>, <code>linger.ms=5</code>, <code>murmur2</code>) — verify and configure them explicitly in both Java and Node.js.</li>
  <li>Keep <code>retries</code> high, govern failure time with <code>delivery.timeout.ms</code> (safely under HTTP edge timeouts like Cloudflare's ~100–125 s), and never wrap Kafka's retries inside an application retry loop.</li>
  <li>Compression only shines when records actually batch: our real <code>node:zlib</code> run dropped wire size by <code>84.8%</code> with <code>BATCH_SIZE=2048</code>, versus just <code>2.6%</code> with 1-record batches (<code>BATCH_SIZE=256</code>).</li>
  <li><code>enable.idempotence=true</code> deduplicates retries inside one producer lifecycle, not across restarts or multiple pods — full end-to-end safety continues in <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Chapter 4</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Chapter 7</a>.</li>
  <li>Next up: test your Chapter 2 mastery in <a href="/courses/kafka/learn?lessonSlug=kafka-2-6-quiz">Quiz 2.6</a>, then step to the reading side of the log in <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Chapter 3 — Consumers &amp; Consumer Groups</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Producer Configs</span><span class="lc-sub">Authoritative reference for every Kafka 4.x producer parameter (acks, enable.idempotence, delivery.timeout.ms, batch.size, linger.ms, compression.type).</span></span>
</a>
<a class="link-card" href="https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Confluent — Exactly-Once Semantics in Apache Kafka</span><span class="lc-sub">Original engineering walkthrough of how Producer IDs, sequence numbers, and broker deduplication windows work under the hood.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Official guide to configuring KafkaTemplate and spring.kafka.producer.* properties cleanly in Spring Boot services.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation</span><span class="lc-sub">Reference for Node.js KafkaJS producer batching, DefaultPartitioner murmur2 behavior, compression, and graceful disconnect.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka JavaScript Client (librdkafka)</span><span class="lc-sub">Official Node.js client backed by librdkafka with a KafkaJS-compatible API, native zstd/lz4 compression, and background batching.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Addressing Cascading Failures</span><span class="lc-sub">Explains why stacked retry loops amplify outages and how bounded retries plus backpressure protect distributed systems.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · Lab &amp; Mốc dự án 2</span>
<h2>Lab 2: Kiểm toán Producer sự kiện LabFlow — và xây Producer đặt phòng giữ thứ tự theo key (Mốc dự án 2)</h2>
<p class="lead">Hiểu riêng lẻ từng khái niệm Serializer (bộ tuần tự hoá), Partitioner (bộ chia partition), <code>acks=all</code> hay nén lô <code>zstd</code> mới chỉ là một nửa chặng đường — sự cố production luôn nổ ra ngay chỗ cả bốn tầng đó va vào nhau. Ở bài lab tổng hợp Chương 2 này, bạn nhận một phiếu cứu hộ như đi làm thật (<strong>Ticket LF-201</strong>) trên <strong>LabFlow</strong>, tự tay sửa sạch bốn lớp lỗi Producer trong mô phỏng Node.js chạy thật có nén <code>node:zlib</code> thật, rồi hoàn thiện Producer sự kiện đặt phòng giữ thứ tự theo key cho <strong>Mốc dự án 2</strong> của đề tài bạn đã đăng ký.</p>

<div class="callout ok">
  <p>↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">Background Jobs 0.1</a> (vai trò tách rời của producer), <a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">3.4</a> (thứ tự khi chạy đồng thời), <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">5.4</a> (gom việc theo lô), <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a> (idempotency key cho HTTP POST) và <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">5.2</a> (thử lại và lùi dần ở client): bài này không giảng lại vòng lặp retry HTTP hay gom việc BullMQ. Toàn bộ bài lab nối thẳng bốn trụ cột Producer đặc thù của Kafka từ <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">2.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">2.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">2.3</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">2.4</a> thành một ca xử lý sự cố hoàn chỉnh và đầu ra Mốc dự án 2.</p>
</div>

<h3>1. Bối cảnh sự cố &amp; Đề bài thực tế (Ticket LF-201)</h3>
<p>Hình dung tuần thứ hai bạn nâng cấp <strong>LabFlow</strong> (đặt phòng lab, mượn thiết bị, cảm biến phòng IoT và thông báo), ngay sau khi đã gia cố xong cụm lõi 3 broker ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">Lab 1.5</a>. Sắp tới ngày mở đăng ký phòng lab đầu kỳ. Lúc này có hai dịch vụ cùng ghi sự kiện vào Kafka: <strong>Booking Service (Node.js)</strong> phát <code>BOOKING_CREATED</code>, <code>ROOM_LOCKED</code>, <code>BOOKING_CONFIRMED</code> và <strong>Payment Service (Java)</strong> phát <code>PAYMENT_OK</code>, chạy song song với dòng dữ liệu dày đặc từ <strong>cảm biến phòng IoT</strong>. Hãy liên tưởng Kafka Producer như một <strong>trạm bưu cục nội bộ của trường đại học</strong> có bốn khâu liên hoàn: kiểm tra và niêm phong phong bì (<em>Serializer</em> — bộ tuần tự hoá), phân loại lên đúng băng chuyền (<em>Partitioner</em> — bộ chia partition), chờ chi nhánh kho ký biên nhận đủ bản sao (<em>acks &amp; Retry</em> — xác nhận và thử lại), và buộc từng xấp phong bì hút chân không có đánh số phiếu liên tiếp (<em>Idempotence, Batching &amp; Compression</em> — chống trùng lũy đẳng, gom lô và nén). Trong buổi kiểm tải staging, một cấu hình làm vội làm gãy đồng loạt cả bốn khâu:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Khâu 1 · 2.1</span>
    <span class="lz-t">Serializer &amp; Tắt êm</span>
    <span class="lz-d">Chế độ bắn-rồi-quên (fire-and-forget) làm rớt bản ghi còn nằm trong đệm khi tắt app, nuốt lỗi broker và bỏ qua kiểm tra dữ liệu tại client.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Khâu 2 · 2.2</span>
    <span class="lz-t">Key &amp; Hot Partition</span>
    <span class="lz-d">Chọn sai hạt key kèm lệch mảng byte giữa Java và Node.js làm xé đôi đơn đặt phòng; một sentinel key dồn toàn bộ IoT vào 1 partition nóng.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Khâu 3 · 2.3</span>
    <span class="lz-t">acks, Retry &amp; Timeout</span>
    <span class="lz-d"><code>acks=1</code> mất bản ghi đã ACK khi Leader sập, timeout cấu hình sai bất đẳng thức, còn vòng lặp retry ở tầng app nhân tải 4 lần.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Khâu 4 · 2.4</span>
    <span class="lz-t">Idempotence &amp; Gom lô</span>
    <span class="lz-d">Tắt idempotence gây bản ghi trùng và đảo thứ tự; lô siêu nhỏ kèm lệch chuẩn nén ở topic ép Broker phải giải nén rồi nén lại 120 lần.</span>
  </div>
</div>

<p><strong>Năm yêu cầu của Ticket LF-201 (đánh số):</strong></p>
<ol>
  <li><strong>Yêu cầu 1 (Bài 2.1 — Serializer, Gửi bất đồng bộ &amp; Tắt êm — 2,0 điểm):</strong> Chặn bản ghi lỗi/quá cỡ ngay tại client trước khi đẩy ra mạng, chuyển sang chế độ <code>async-callback</code> không nuốt lỗi im lặng, xả sạch bộ đệm khi tắt (<em>Graceful Shutdown</em> — tắt có kiểm soát) để mất <code>0</code> bản ghi, và gỡ bỏ thao tác chặn I/O trong Callback để không làm nghẽn luồng Sender.</li>
  <li><strong>Yêu cầu 2 (Bài 2.2 — Key chuẩn hoá, Thứ tự theo đơn &amp; Chống Hot Partition — 2,0 điểm):</strong> Định tuyến vòng đời đơn đặt phòng theo <code>bookingId</code> với mảng byte UTF-8 giống hệt nhau giữa dịch vụ Node.js và Java (<code>0/20</code> đơn bị tách partition), đồng thời rải dòng cảm biến IoT không đòi thứ tự toàn cục theo kiểu <code>null-sticky</code> để tỉ lệ lệch nóng (<em>skew ratio</em>) ở mức <code>&lt;= 1.35x</code>.</li>
  <li><strong>Yêu cầu 3 (Bài 2.3 — Độ bền, Thử lại &amp; Toán Timeout — 2,0 điểm):</strong> Ghép <code>acks=all</code> với cụm <code>RF=3 / min.insync.replicas=2</code> để mất <code>0/4</code> bản ghi đã ACK khi Leader sập, giữ <code>retries</code> cao và khống chế bằng <code>delivery.timeout.ms</code> hợp lệ (&gt;= <code>linger.ms + request.timeout.ms</code>), vượt qua cú nghẽn tạm thời <code>1500ms</code>, và xoá vòng retry ở tầng ứng dụng (hệ số nhân tải = <code>1x</code>). <em>Quy ước chấm riêng của lab này:</em> Apache Kafka thật chỉ từ chối khởi động khi <code>delivery.timeout.ms &lt; linger.ms + request.timeout.ms</code> (các giá trị như <code>90000</code> ms hay mặc định <code>120000</code> ms đều hợp lệ trên Kafka thật); Kiểm tra 3 của lab siết thêm <code>deliveryTimeoutMs &lt;= 60000</code> (để nằm gọn dưới ngưỡng cắt 524 ~100–125 giây của Cloudflare) và <code>retries &gt;= 100</code> nhằm buộc giữ số lần thử lại cao thay vì hạ xuống 1–2.</li>
  <li><strong>Yêu cầu 4 (Bài 2.4 — Producer lũy đẳng, Gom lô &amp; Nén đầu-cuối — 2,0 điểm):</strong> Bật <code>enable.idempotence=true</code> cùng <code>max.in.flight.requests.per.connection &lt;= 5</code> (<code>0</code> bản ghi trùng, <code>0</code> đảo thứ tự), gom 120 sự kiện JSON LabFlow thành <code>&lt;= 20</code> lô với nén thật qua <code>node:zlib</code> giảm ít nhất <code>75%</code> dung lượng qua mạng, và đặt chuẩn nén của topic là <code>producer</code> để Broker nén lại <code>0</code> lô.</li>
  <li><strong>Yêu cầu 5 (Mốc dự án 2 — Producer đặt phòng giữ thứ tự theo key &amp; Đặc tả Producer — 2,0 điểm):</strong> Xây dựng (hoặc điều chỉnh) Producer độc lập cho đề tài cuối khoá bạn đã đăng ký với chốt kiểm định key, chống trùng <code>PID + Seq</code>, gom lô, nén thật và tắt êm; commit <code>docs/milestone-2-producer-spec.md</code> cùng bằng chứng kiểm CLI thật trên cụm Kafka 4.4.0 ở máy mình và gắn tag <code>milestone-2</code>.</li>
</ol>

<h3>2. Mã khởi đầu — chạy ngay để thấy 4 lỗi FAIL</h3>
<p>Mở (hoặc chép) tệp <code>chay/kafka-2-5-lab/01-khoi-dau-lab-2.mjs</code> và chạy bằng Node.js thuần (<strong>Node &gt;= 22.15</strong> LTS — hoặc Node &gt;= 23.8 ở nhánh 23 — vì <code>zlib.zstdCompressSync</code> mới có từ Node 22.15; bản Node 22 cũ hơn sẽ báo lỗi <code>zlib.zstdCompressSync is not a function</code> khi bạn đặt chuẩn nén là <code>zstd</code>; không cài gói ngoài). Đây là chương trình <strong>mô phỏng</strong> cơ chế Kafka Producer kết hợp đo nén <code>node:zlib</code> thật trên 120 bản ghi JSON (không phải broker Kafka thật). Nhiệm vụ của bạn là <strong>chỉ sửa đúng 4 khối <code>TODO</code></strong> ở đầu tệp — không sửa bộ chấm điểm bên dưới:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-2-5-lab/01-khoi-dau-lab-2.mjs</span>
<span class="tok-comment">// MÔ PHỎNG thuần Node.js (yêu cầu Node &gt;= 22.15 để có zlib.zstdCompressSync) — không phải Kafka thật.</span>
<span class="tok-comment">// Bối cảnh: Ticket LF-201 — Kiểm toán &amp; cứu hộ Producer sự kiện LabFlow Chương 2 (2.1 -&gt; 2.4).</span>
<span class="tok-comment">// Chỉ sửa 4 khối TODO (SEND_CONFIG, KEY_CONFIG, DURABILITY_CONFIG, BATCH_CONFIG)</span>
<span class="tok-comment">// sao cho cả 4 bài kiểm tra in PASS (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 2 = 10.0).</span>

import zlib from 'node:zlib';

<span class="tok-comment">// TODO 1 (Bài 2.1 — Serializer, Chế độ gửi &amp; Tắt êm):</span>
const SEND_CONFIG = {
  validatePayloadBeforeSend: false,
  maxRequestSizeBytes: 512,
  sendMode: 'fire-and-forget',
  flushOnShutdown: false,
  callbackBlockingMs: 15,
};

<span class="tok-comment">// TODO 2 (Bài 2.2 — Key, Thứ tự theo đơn &amp; Chống Hot Partition):</span>
const KEY_CONFIG = {
  partitions: 6,
  keyField: 'status',
  paymentKeyPrefix: '',
  keyEncodingMatch: false,
  sensorRouting: 'sentinel-hot',
};

<span class="tok-comment">// TODO 3 (Bài 2.3 — acks, retries &amp; delivery.timeout.ms):</span>
const DURABILITY_CONFIG = {
  acks: '1',
  retries: 1,
  lingerMs: 500,
  requestTimeoutMs: 1000,
  deliveryTimeoutMs: 1200,
  appRetryLoop: 3,
};

<span class="tok-comment">// TODO 4 (Bài 2.4 — Idempotent Producer, Gom lô &amp; Nén đầu-cuối):</span>
const BATCH_CONFIG = {
  enableIdempotence: false,
  maxInFlight: 5,
  batchSizeBytes: 512,
  lingerMs: 0,
  compressionType: 'none',
  topicCompressionType: 'gzip',
};

<span class="tok-comment">// ============================================================================</span>
<span class="tok-comment">// BỘ MÔ PHỎNG &amp; CHẤM ĐIỂM TỰ ĐỘNG (không cần sửa phía dưới)</span>
<span class="tok-comment">// ============================================================================</span>
function toyHashBytes(buf) {
  let h = 2166136261;
  for (let i = 0; i &lt; buf.length; i++) {
    h ^= buf[i];
    h = Math.imul(h, 16777619);
  }
  return (h &amp; 0x7fffffff) &gt;&gt;&gt; 0;
}

function runCheck1() {
  const validEvents = Array.from({ length: 24 }, (_, i) =&gt; ({
    bookingId: &#96;BK-&#36;{String(101 + i)}&#96;,
    step: 'BOOKING_CREATED',
    room: &#96;A&#36;{301 + (i % 4)}&#96;,
  }));
  const badEvents = [
    { bookingId: 'BK-BAD-1', step: 'BOOKING_CREATED', amount: BigInt(50000) },
    { bookingId: 'BK-BIG-2', step: 'BOOKING_CREATED', note: 'X'.repeat(620) },
  ];

  let blockedAtClient = 0;
  let corruptedSent = 0;
  for (const ev of badEvents) {
    if (SEND_CONFIG.validatePayloadBeforeSend) {
      try {
        const raw = Buffer.from(JSON.stringify(ev), 'utf8');
        if (raw.length &gt; SEND_CONFIG.maxRequestSizeBytes) blockedAtClient++;
      } catch {
        blockedAtClient++;
      }
    } else {
      corruptedSent++;
    }
  }

  const batchCap = 10;
  const rttMs = 12;
  let buffer = [];
  let delivered = 0;
  let silentErrors = 0;
  let handledErrors = 0;
  let requests = 0;
  let simMs = 0;

  function flushBatch(batch) {
    if (batch.length === 0) return;
    requests++;
    if (SEND_CONFIG.sendMode === 'sync') simMs += rttMs;
    else if (requests === 1) simMs += rttMs;
    for (const ev of batch) {
      const isBrokerErr = ev.bookingId === 'BK-107';
      if (isBrokerErr) {
        if (SEND_CONFIG.sendMode === 'fire-and-forget') silentErrors++;
        else handledErrors++;
      } else {
        delivered++;
      }
      if (SEND_CONFIG.sendMode === 'async-callback' &amp;&amp; SEND_CONFIG.callbackBlockingMs &gt; 0) {
        simMs += SEND_CONFIG.callbackBlockingMs;
      }
    }
  }

  for (const ev of validEvents) {
    if (SEND_CONFIG.sendMode === 'sync') flushBatch([ev]);
    else {
      buffer.push(ev);
      if (buffer.length &gt;= batchCap) {
        flushBatch(buffer);
        buffer = [];
      }
    }
  }

  let lostInBuffer = 0;
  if (SEND_CONFIG.flushOnShutdown) {
    flushBatch(buffer);
    buffer = [];
  } else {
    lostInBuffer = buffer.length;
  }

  const pass =
    blockedAtClient === 2 &amp;&amp;
    corruptedSent === 0 &amp;&amp;
    lostInBuffer === 0 &amp;&amp;
    silentErrors === 0 &amp;&amp;
    handledErrors === 1 &amp;&amp;
    delivered === 23 &amp;&amp;
    simMs &lt;= 60;

  return {
    pass,
    detail: &#96;chặn lỗi tại client=&#36;{blockedAtClient}/2 | mất trong buffer=&#36;{lostInBuffer} | lỗi nuốt im lặng=&#36;{silentErrors} | ACK=&#36;{delivered}/23 | thời gian mô phỏng=&#36;{simMs}ms (&#36;{requests} request)&#96;,
  };
}

function runCheck2() {
  const N = KEY_CONFIG.partitions;
  const steps = ['BOOKING_CREATED', 'ROOM_LOCKED', 'PAYMENT_OK', 'BOOKING_CONFIRMED'];
  const partCounts = Array(N).fill(0);
  let outOfOrderBookings = 0;

  for (let id = 1; id &lt;= 20; id++) {
    const bookingId = &#96;BK-&#36;{String(id).padStart(3, '0')}&#96;;
    const seenParts = new Set();
    for (const step of steps) {
      let keyBytes;
      if (KEY_CONFIG.keyField === 'status') {
        keyBytes = Buffer.from(step, 'utf8');
      } else if (step === 'PAYMENT_OK') {
        if (KEY_CONFIG.keyEncodingMatch) {
          keyBytes = Buffer.from(&#96;&#36;{KEY_CONFIG.paymentKeyPrefix}&#36;{String(id).padStart(3, '0')}&#96;, 'utf8');
        } else {
          const b = Buffer.alloc(4);
          b.writeInt32BE(id, 0);
          keyBytes = b;
        }
      } else {
        keyBytes = Buffer.from(bookingId, 'utf8');
      }
      const p = toyHashBytes(keyBytes) % N;
      seenParts.add(p);
      partCounts[p]++;
    }
    if (seenParts.size &gt; 1) outOfOrderBookings++;
  }

  let stickyIdx = 0;
  for (let i = 0; i &lt; 240; i++) {
    let p;
    if (KEY_CONFIG.sensorRouting === 'sentinel-hot') {
      p = toyHashBytes(Buffer.from('ALL_SENSORS', 'utf8')) % N;
    } else {
      if (i &gt; 0 &amp;&amp; i % 10 === 0) stickyIdx = (stickyIdx + 1) % N;
      p = stickyIdx;
    }
    partCounts[p]++;
  }

  const total = partCounts.reduce((a, b) =&gt; a + b, 0);
  const avg = total / N;
  const maxLoad = Math.max(...partCounts);
  const skewRatio = Number((maxLoad / avg).toFixed(2));
  const pass = outOfOrderBookings === 0 &amp;&amp; skewRatio &lt;= 1.35;

  return {
    pass,
    detail: &#96;đơn bị tách partition/nguy cơ sai thứ tự=&#36;{outOfOrderBookings}/20 | phân bố 6P=[&#36;{partCounts.join(',')}] | tỉ lệ lệch nóng=&#36;{skewRatio}x (chuẩn &lt;= 1.35x)&#96;,
  };
}

function runCheck3() {
  const { acks, retries, lingerMs, requestTimeoutMs, deliveryTimeoutMs, appRetryLoop } = DURABILITY_CONFIG;
  const configValid =
    deliveryTimeoutMs &gt;= lingerMs + requestTimeoutMs &amp;&amp;
    deliveryTimeoutMs &lt;= 60000;

  const lostAfterAck = acks === 'all' ? 0 : 4;

  const outageMs = 1500;
  let elapsed = lingerMs;
  let attempts = 0;
  let transientRecovered = false;
  if (configValid &amp;&amp; acks !== '0') {
    while (attempts &lt;= retries &amp;&amp; elapsed + 300 &lt;= deliveryTimeoutMs) {
      attempts++;
      elapsed += 300;
      if (elapsed &gt;= outageMs) {
        transientRecovered = true;
        break;
      }
      elapsed += 200;
    }
  }

  const amplificationFactor = 1 + Math.max(0, appRetryLoop);
  const pass =
    configValid &amp;&amp;
    lostAfterAck === 0 &amp;&amp;
    transientRecovered &amp;&amp;
    retries &gt;= 100 &amp;&amp;
    amplificationFactor === 1;

  return {
    pass,
    detail: &#96;cấu hình hợp lệ=&#36;{configValid} | mất sau ACK khi Leader sập=&#36;{lostAfterAck}/4 | vượt nghẽn 1500ms=&#36;{transientRecovered ? 'OK' : 'FAIL'} (&#36;{attempts} lượt) | nhân tải app retry=&#36;{amplificationFactor}x&#96;,
  };
}

function runCheck4() {
  const { enableIdempotence, maxInFlight, batchSizeBytes, lingerMs, compressionType, topicCompressionType } = BATCH_CONFIG;
  const idempValid = enableIdempotence &amp;&amp; maxInFlight &gt;= 1 &amp;&amp; maxInFlight &lt;= 5;

  let duplicatesInLog = 0;
  let reorderedEvents = 0;
  if (!idempValid) {
    duplicatesInLog = 3;
    reorderedEvents = maxInFlight &gt; 1 ? 1 : 0;
  }

  const records = Array.from({ length: 120 }, (_, i) =&gt; JSON.stringify({
    eventId: &#96;EV-&#36;{String(1000 + i)}&#96;,
    bookingId: &#96;BK-&#36;{String(200 + (i % 30))}&#96;,
    roomCode: &#96;LAB-A30&#36;{(i % 4) + 1}&#96;,
    studentCode: &#96;SE180&#36;{String(100 + (i % 40))}&#96;,
    status: i % 2 === 0 ? 'BOOKING_CREATED' : 'BOOKING_CONFIRMED',
    campus: 'UNIV-CAMPUS1',
    ts: 1796600000000 + i * 250,
  }));

  const rawBytes = records.reduce((s, r) =&gt; s + Buffer.byteLength(r, 'utf8'), 0);
  const batches = [];
  let cur = [];
  let curBytes = 0;
  let curAgeMs = 0;
  const interArrivalMs = 1.5;

  for (const r of records) {
    const sz = Buffer.byteLength(r, 'utf8');
    if (cur.length &gt; 0 &amp;&amp; (curBytes + sz &gt; batchSizeBytes || curAgeMs &gt;= lingerMs)) {
      batches.push(cur.join('&#92;n'));
      cur = [];
      curBytes = 0;
      curAgeMs = 0;
    }
    cur.push(r);
    curBytes += sz;
    curAgeMs += interArrivalMs;
    <span class="tok-comment">// Mô phỏng đơn giản hoá cho tải thưa: lingerMs=0 xả từng bản ghi (Kafka thật vẫn gom khi sender bận)</span>
    if (lingerMs === 0 || curBytes &gt;= batchSizeBytes) {
      batches.push(cur.join('&#92;n'));
      cur = [];
      curBytes = 0;
      curAgeMs = 0;
    }
  }
  if (cur.length &gt; 0) batches.push(cur.join('&#92;n'));

  let wireBytes = 0;
  for (const b of batches) {
    const buf = Buffer.from(b, 'utf8');
    if (compressionType === 'zstd') wireBytes += zlib.zstdCompressSync(buf).length;
    else if (compressionType === 'gzip') wireBytes += zlib.gzipSync(buf).length;
    else wireBytes += buf.length;
  }

  const reductionPct = Number((((rawBytes - wireBytes) / rawBytes) * 100).toFixed(1));
  const brokerRecompressions = topicCompressionType === 'producer' || topicCompressionType === compressionType
    ? 0
    : batches.length;

  const pass =
    idempValid &amp;&amp;
    duplicatesInLog === 0 &amp;&amp;
    reorderedEvents === 0 &amp;&amp;
    batches.length &lt;= 20 &amp;&amp;
    reductionPct &gt;= 75.0 &amp;&amp;
    brokerRecompressions === 0;

  return {
    pass,
    detail: &#96;trùng=&#36;{duplicatesInLog} | đảo thứ tự=&#36;{reorderedEvents} | số lô=&#36;{batches.length} | thô=&#36;{rawBytes}B -&gt; nén(&#36;{compressionType})=&#36;{wireBytes}B (giảm &#36;{reductionPct}%) | broker nén lại=&#36;{brokerRecompressions} lô&#96;,
  };
}

function main() {
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log('=== Lab 2 (Khởi đầu): Kiểm toán Producer sự kiện LabFlow Chương 2 (Ticket LF-201) ===&#92;n');
  const checks = [
    ['Kiểm tra 1 (Bài 2.1 — Serializer, Send &amp; Tắt êm)', runCheck1()],
    ['Kiểm tra 2 (Bài 2.2 — Key, Thứ tự &amp; Hot Partition)', runCheck2()],
    ['Kiểm tra 3 (Bài 2.3 — acks, Retry &amp; Timeout)', runCheck3()],
    ['Kiểm tra 4 (Bài 2.4 — Idempotence, Batch &amp; Nén)', runCheck4()],
  ];
  let passed = 0;
  for (const [label, res] of checks) {
    if (res.pass) passed++;
    console.log(&#96;[&#36;{res.pass ? 'PASS' : 'FAIL'}] &#36;{label}&#96;);
    console.log(&#96;       &#36;{res.detail}&#96;);
  }
  console.log(&#96;&#92;nTỔNG KẾT LAB 2: &#36;{passed}/4 kiểm tra ĐẠT (&#36;{(passed * 2.0).toFixed(1)}/8.0 điểm phần mã; cộng 2.0 điểm Mốc 2 = 10.0)&#96;);
}
main();</code></pre>

<p>Output chạy thật trên máy soạn (<code>macOS arm64, Node v26.8.1</code>; mọi số đếm kiểm tra, phân bố partition, số lô và byte thô đều tất định — bản khởi đầu dùng <code>none</code> nên khớp y hệt, còn số byte sau nén <code>zstd</code>/<code>gzip</code> ở bản bạn sửa có thể lệch nhẹ vài byte tuỳ phiên bản <code>zlib</code>/<code>zstd</code> trên máy bạn):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 2 (Khởi đầu): Kiểm toán Producer sự kiện LabFlow Chương 2 (Ticket LF-201) ===

[FAIL] Kiểm tra 1 (Bài 2.1 — Serializer, Send &amp; Tắt êm)
       chặn lỗi tại client=0/2 | mất trong buffer=4 | lỗi nuốt im lặng=1 | ACK=19/23 | thời gian mô phỏng=12ms (2 request)
[FAIL] Kiểm tra 2 (Bài 2.2 — Key, Thứ tự &amp; Hot Partition)
       đơn bị tách partition/nguy cơ sai thứ tự=20/20 | phân bố 6P=[40,0,240,0,0,40] | tỉ lệ lệch nóng=4.5x (chuẩn &lt;= 1.35x)
[FAIL] Kiểm tra 3 (Bài 2.3 — acks, Retry &amp; Timeout)
       cấu hình hợp lệ=false | mất sau ACK khi Leader sập=4/4 | vượt nghẽn 1500ms=FAIL (0 lượt) | nhân tải app retry=4x
[FAIL] Kiểm tra 4 (Bài 2.4 — Idempotence, Batch &amp; Nén)
       trùng=3 | đảo thứ tự=1 | số lô=120 | thô=19200B -&gt; nén(none)=19200B (giảm 0%) | broker nén lại=120 lô

TỔNG KẾT LAB 2: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 2 = 10.0)</div>

<p>Hãy đọc kỹ từng con số báo đỏ như một kỹ sư trực sự cố trước khi gõ dòng sửa đầu tiên:</p>
<ul>
  <li><strong>Kiểm tra 1:</strong> Vì <code>flushOnShutdown = false</code>, <code>4</code> bản ghi đặt phòng đang nằm trong đệm biến mất khi tiến trình thoát, còn chế độ <code>fire-and-forget</code> nuốt gọn lỗi broker của đơn <code>BK-107</code>. Chú ý cái bẫy ẩn: nếu bạn đổi sang <code>async-callback</code> cùng <code>flushOnShutdown = true</code> mà quên đưa <code>callbackBlockingMs = 15</code> về <code>0</code>, Kiểm tra 1 vẫn <em>FAIL</em> vì callback chặn luồng Sender khiến thời gian vọt lên <code>372 ms</code>!</li>
  <li><strong>Kiểm tra 2:</strong> Lấy <code>status</code> làm partition key xé đôi cả <code>20/20</code> đơn đặt phòng sang nhiều partition, bỏ trống <code>P1</code>, <code>P3</code>, <code>P4</code> trong khi <code>P2</code> gánh trọn <code>240</code> bản ghi <code>ALL_SENSORS</code> — tạo ra một partition nóng lệch tới <code>4.5x</code>.</li>
  <li><strong>Kiểm tra 3:</strong> <code>deliveryTimeoutMs = 1200 &lt; lingerMs (500) + requestTimeoutMs (1000)</code> làm client từ chối khởi động ngay (lưu ý: trong bộ chấm của lab này, <code>cấu hình hợp lệ</code> còn siết thêm quy ước riêng <code>deliveryTimeoutMs &lt;= 60000</code> cho trần Cloudflare và Kiểm tra 3 đòi <code>retries &gt;= 100</code> — còn Kafka thật chỉ bắt buộc <code>delivery &gt;= linger + request.timeout</code>), <code>acks=1</code> đánh mất <code>4/4</code> bản ghi đã ACK khi Leader chết trước khi follower chép kịp, còn <code>appRetryLoop = 3</code> nhân tải gấp <code>4x</code> lên cụm đang gặp sự cố.</li>
  <li><strong>Kiểm tra 4:</strong> Tắt idempotence khiến rớt ACK chèn thêm <code>3</code> bản ghi trùng và đảo thứ tự <code>1</code> sự kiện; trong khi đó mô phỏng tải thưa đơn giản hoá của lab xả <code>lingerMs = 0</code> thành <code>120</code> lô 1 bản ghi (trên Kafka thật, <code>linger.ms = 0</code> khi tải thưa thường tạo lô rất nhỏ, còn lúc tải dày các bản ghi dồn lại khi luồng sender đang bận vẫn được gom chung) với <code>0%</code> tiết kiệm băng thông. Tách riêng ra, việc đặt <code>compression.type = gzip</code> ở topic trong lúc Producer gửi <code>none</code> là vấn đề CPU Broker — ép Broker phải nén lại cả <code>120</code> lô (còn dung lượng đĩa và bản ghi trả về Consumer đi theo codec của topic).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng mọi thư viện client Kafka đều tự hưởng mặc định Kafka 4.x của Java (<code>acks=all</code>, <code>enable.idempotence=true</code>, <code>linger.ms=5</code>).</strong> Client Java chính thức của Apache Kafka đã đổi mặc định sang <code>acks=all</code> + <code>enable.idempotence=true</code> từ bản 3.0 (KIP-679) và <code>linger.ms=5</code> từ bản 4.0 (KIP-1030). Tuy nhiên, ngay trong Java nếu bạn ghi đè <code>acks=1</code> mà không đặt tường minh <code>enable.idempotence=true</code>, client có thể âm thầm tắt idempotence; còn các client ngoài Java hành xử rất khác: <code>KafkaJS</code> không có luồng nền tự gom lô theo <code>linger.ms</code> (bạn gom lô bằng mảng <code>messages</code> trong <code>send()</code>/<code>sendBatch()</code>) và đánh dấu <code>idempotent: true</code> là thử nghiệm, trong khi nhóm client bọc <code>librdkafka</code> (như <code>@confluentinc/kafka-javascript</code>) mặc định <code>enable.idempotence=false</code> và dùng bộ băm CRC32 ở API kiểu librdkafka, trừ khi bạn cấu hình <code>partitioner=murmur2_random</code>; còn API kiểu KafkaJS của chính gói đó đã mặc định <code>murmur2_random</code>. Đừng đoán mặc định — luôn khai báo rõ cấu hình độ bền và bộ chia partition ở mọi ngôn ngữ đội bạn dùng.</p></div>

<h3>3. Gợi ý theo 3 bậc (tự làm trước, kẹt mới đọc tiếp)</h3>
<p>Hãy sửa trên một bản sao của tệp khởi đầu và tự làm các khối TODO trước. Kẹt ở đâu thì mở từng nấc một, đừng mở cả ba cùng lúc.</p>

<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li><strong>TODO 1:</strong> Xem <code>SerializationException</code> và gói tin vượt kích thước là lỗi không thử lại được (<em>non-retriable</em>) phải chặn ngay tại client. Chọn chế độ gửi vừa gom lô nhanh vừa báo lỗi broker qua Callback, luôn xả sạch bộ đệm trước khi tắt app, và đẩy mọi việc tốn I/O ra khỏi Callback.</li>
  <li><strong>TODO 2:</strong> Kafka chỉ giữ thứ tự <em>bên trong một partition</em> và băm trên <em>mảng byte thô</em> — không hiểu ngữ nghĩa con người. Hai microservice ghi cùng một đơn đặt phòng phải tạo ra chuỗi byte key giống nhau từng bit, còn luồng cảm biến không cần thứ tự toàn cục nên để Kafka rải đều thay vì gán một chuỗi cố định.</li>
  <li><strong>TODO 3:</strong> Độ bền cần hai phía cùng khớp: broker quy định bao nhiêu bản sao phải đồng bộ, Producer quy định ai phải xác nhận. Hãy để Producer tự thử lại trong một khung thời gian hợp lệ vừa đủ vượt nghẽn mạng ngắn vừa nằm an toàn dưới ngưỡng cắt của cổng HTTP.</li>
  <li><strong>TODO 4:</strong> Nén theo lô chỉ phát huy sức mạnh khi nhiều bản ghi JSON giống cấu trúc nằm chung một lô: với <code>linger.ms=0</code> khi tải thưa (và trong mô phỏng đơn giản hoá của bài), lô thường rất nhỏ — hay chỉ 1 phong bì lẻ — nên bật <code>zstd</code> tiết kiệm rất ít băng thông (trên Kafka thật khi tải dày, bản ghi đến lúc sender đang bận vẫn được gom, còn tăng nhẹ <code>linger.ms</code> đảm bảo gom lô tốt ngay cả ở tải vừa). Tách riêng ra, đặt chuẩn nén khác trên topic là gánh nặng CPU Broker vì ép Broker phải giải nén rồi nén lại từng lô.</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — khoá cấu hình cần dùng và bài cần ôn</strong></summary>
<p>Kiểm tra 1 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Bài 2.1</a>, Kiểm tra 2 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>, Kiểm tra 3 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">Bài 2.3</a>, Kiểm tra 4 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>. Các trường ứng với cấu hình Kafka 4.x thật như sau:</p>
<table>
  <thead>
    <tr>
      <th>Trường mô phỏng (Lab 2)</th>
      <th>Cấu hình Kafka 4.x thật (Producer / Topic)</th>
      <th>Mặc định Kafka 4.x &amp; nguyên tắc cho LabFlow</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><code>maxRequestSizeBytes</code></td><td><code>max.request.size</code> (Producer)</td><td>Đối chiếu số byte chính xác trong tài liệu chính thức (thường 1 MiB); tệp lớn đẩy lên R2/S3, không nhét vào Kafka.</td></tr>
    <tr><td><code>flushOnShutdown</code></td><td><code>producer.flush()</code> + <code>close()</code> / <code>disconnect()</code></td><td>Bắt buộc gọi trong hook <code>SIGINT</code>/<code>SIGTERM</code> để không cắt ngang các lô đang chờ gửi.</td></tr>
    <tr><td><code>keyField</code> &amp; <code>keyEncodingMatch</code></td><td><code>key.serializer</code> + partitioner (<code>murmur2</code>)</td><td>Java <code>StringSerializer</code> và chuỗi UTF-8 ở Node.js băm khớp nhau với <code>DefaultPartitioner</code> (KafkaJS 2.x).</td></tr>
    <tr><td><code>sensorRouting</code></td><td><code>key = null</code> (Sticky Partitioner KIP-794)</td><td>Tuyệt đối không bịa khoá cố định kiểu <code>"ALL_SENSORS"</code> hay <code>"GUEST"</code> cho luồng không cần thứ tự.</td></tr>
    <tr><td><code>acks</code></td><td><code>acks</code></td><td>Mặc định <code>all</code> (từ Kafka 3.0 / KIP-679); bắt buộc có để <code>min.insync.replicas=2</code> phát huy tác dụng.</td></tr>
    <tr><td><code>retries</code></td><td><code>retries</code></td><td>Mặc định <code>2147483647</code>; không hạ xuống 1–2 — hãy khống chế thời gian bằng <code>delivery.timeout.ms</code>.</td></tr>
    <tr><td><code>deliveryTimeoutMs</code></td><td><code>delivery.timeout.ms</code></td><td>Mặc định <code>120000</code> ms; bắt buộc thoả <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code>.</td></tr>
    <tr><td><code>enableIdempotence</code> / <code>maxInFlight</code></td><td><code>enable.idempotence</code> / <code>max.in.flight.requests.per.connection</code></td><td>Mặc định <code>true</code> và <code>5</code> (idempotent giữ nguyên thứ tự theo partition với <code>&lt;= 5</code>).</td></tr>
    <tr><td><code>batchSizeBytes</code> / <code>lingerMs</code></td><td><code>batch.size</code> / <code>linger.ms</code></td><td>Mặc định <code>16384</code> B (16 KiB) và <code>5</code> ms (từ Kafka 4.0 / KIP-1030; trước đó là 0).</td></tr>
    <tr><td><code>compressionType</code> / <code>topicCompressionType</code></td><td><code>compression.type</code> (Producer &amp; Topic)</td><td>Producer mặc định <code>none</code> (production nên chọn <code>lz4</code>/<code>zstd</code>); giữ topic ở <code>producer</code> để Broker khỏi nén lại.</td></tr>
  </tbody>
</table>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Khung dưới đây đúng hình dạng nhưng chưa có quyết định nào. Thay từng <code>undefined</code> bằng giá trị của bạn và giải thích được mỗi giá trị trong một câu. Để nguyên thì các kiểm tra không đạt.</p>
<pre><code class="language-javascript">const SEND_CONFIG = {
  validatePayloadBeforeSend: undefined, <span class="tok-comment">// TODO: gói tin hỏng nên bị chặn ở đâu?</span>
  maxRequestSizeBytes: 512,
  sendMode: undefined, <span class="tok-comment">// TODO: chế độ nào vừa gom lô vừa báo lỗi broker? 'fire-and-forget' | 'sync' | 'async-callback'</span>
  flushOnShutdown: undefined, <span class="tok-comment">// TODO: khi tiến trình dừng, còn gì nằm trong bộ nhớ?</span>
  callbackBlockingMs: undefined, <span class="tok-comment">// TODO: callback được giữ luồng gửi bao lâu?</span>
};
const KEY_CONFIG = {
  partitions: 6,
  keyField: undefined, <span class="tok-comment">// TODO: thực thể nào cần các bước đúng thứ tự?</span>
  paymentKeyPrefix: undefined, <span class="tok-comment">// TODO: dịch vụ Thanh toán phải tạo key giống hệt dịch vụ Đặt phòng</span>
  keyEncodingMatch: undefined, <span class="tok-comment">// TODO: hai dịch vụ có phải gửi mảng byte key giống nhau không?</span>
  sensorRouting: undefined, <span class="tok-comment">// TODO: cảm biến không cần thứ tự toàn cục: 'sentinel-hot' | 'null-sticky'</span>
};
const DURABILITY_CONFIG = {
  acks: undefined, <span class="tok-comment">// TODO: mức nào sống sót khi leader chết?</span>
  retries: undefined, <span class="tok-comment">// TODO: nên chặn số lần thử hay chặn thời gian?</span>
  lingerMs: undefined, <span class="tok-comment">// TODO: một khoảng chờ nhỏ</span>
  requestTimeoutMs: undefined, <span class="tok-comment">// TODO: thời gian cho một lần thử</span>
  deliveryTimeoutMs: undefined, <span class="tok-comment">// TODO: phải &gt;= linger + request timeout và nằm dưới giới hạn của cổng HTTP</span>
  appRetryLoop: undefined, <span class="tok-comment">// TODO: ai đã lo việc thử lại rồi?</span>
};
const BATCH_CONFIG = {
  enableIdempotence: undefined, <span class="tok-comment">// TODO: broker nhận ra lô gửi lại bằng cách nào?</span>
  maxInFlight: 5,
  batchSizeBytes: undefined, <span class="tok-comment">// TODO: đủ lớn cho nhiều sự kiện JSON nhỏ</span>
  lingerMs: undefined, <span class="tok-comment">// TODO: đủ lâu để đầy lô, đủ ngắn cho người dùng</span>
  compressionType: undefined, <span class="tok-comment">// TODO: 'none' | 'gzip' | 'zstd'</span>
  topicCompressionType: undefined, <span class="tok-comment">// TODO: giá trị nào khiến broker lưu nguyên lô như lúc gửi?</span>
};</code></pre>
</details>

<h3>4. Rubric chấm điểm Lab 2 (tổng 10 điểm)</h3>
<table>
  <thead>
    <tr>
      <th>Tiêu chí chấm</th>
      <th>Điểm</th>
      <th>Chuẩn đạt điểm tối đa</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Kiểm tra 1 — Serializer, Gửi bất đồng bộ &amp; Tắt êm (2.1)</strong></td>
      <td><code>2,0</code></td>
      <td><code>chặn lỗi tại client=2/2</code>, <code>mất trong buffer=0</code>, <code>lỗi nuốt im lặng=0</code>, <code>ACK=23/23</code>, <code>thời gian mô phỏng &lt;= 60ms</code>.</td>
    </tr>
    <tr>
      <td><strong>Kiểm tra 2 — Key, Thứ tự &amp; Hot Partition (2.2)</strong></td>
      <td><code>2,0</code></td>
      <td><code>đơn bị tách partition=0/20</code> giữa hai dịch vụ Node/Java và <code>tỉ lệ lệch nóng &lt;= 1.35x</code> trên 6 partition.</td>
    </tr>
    <tr>
      <td><strong>Kiểm tra 3 — acks, Retry &amp; Toán Timeout (2.3)</strong></td>
      <td><code>2,0</code></td>
      <td><code>cấu hình hợp lệ=true</code>, <code>mất sau ACK=0/4</code>, vượt qua cú nghẽn <code>1500ms</code>, và <code>nhân tải app retry=1x</code>. <em>Lưu ý quy ước chấm riêng của lab:</em> bộ chấm siết thêm <code>deliveryTimeoutMs &lt;= 60000</code> và <code>retries &gt;= 100</code> theo trần Cloudflare của LabFlow; Kafka thật chỉ bắt buộc <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code> (nên đặt <code>90000</code> ms hợp lệ trên Kafka thật nhưng bộ chấm lab này sẽ báo <code>cấu hình hợp lệ=false</code>).</td>
    </tr>
    <tr>
      <td><strong>Kiểm tra 4 — Idempotence, Gom lô &amp; Nén (2.4)</strong></td>
      <td><code>2,0</code></td>
      <td><code>trùng=0</code>, <code>đảo thứ tự=0</code>, <code>số lô &lt;= 20</code>, nén thật bằng <code>node:zlib</code> giảm <code>&gt;= 75%</code>, và <code>broker nén lại=0 lô</code>.</td>
    </tr>
    <tr>
      <td><strong>Mốc dự án 2 — Producer theo đề tài &amp; Đặc tả Producer</strong></td>
      <td><code>2,0</code></td>
      <td>Producer giữ thứ tự theo key cho đề tài đã chọn (chốt kiểm định key + idempotence + gom lô + nén + tắt êm) + <code>docs/milestone-2-producer-spec.md</code> + bằng chứng CLI thật + tag <code>milestone-2</code>.</td>
    </tr>
    <tr>
      <td><strong>Tổng điểm</strong></td>
      <td><code>10,0</code></td>
      <td><code>4/4 PASS</code> trong bộ mô phỏng + đủ đầu ra Mốc dự án 2 commit lên kho Git.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Mốc dự án 2 — Viết Producer đặt phòng giữ thứ tự theo key &amp; chốt đặc tả Producer</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bài 0.8</a>, chúng ta đã hẹn rằng <strong>Mốc dự án 2</strong> là bạn <em>viết producer sự kiện đặt phòng và chọn partition key để giữ đúng thứ tự theo từng đơn</em> — xây tiếp thẳng lên kho Git bạn vừa gắn tag <code>milestone-1</code> ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">Lab 1.5</a>. Thay vì một đoạn script bắn chuỗi bừa bãi vào Kafka, Producer Mốc 2 của bạn phải ép chuẩn định dạng key, cô lập các luồng không cần thứ tự khỏi partition nóng, gom lô kèm nén thật gọn băng thông và xả sạch bộ đệm khi tắt ứng dụng.</p>

<p><strong>Mốc dự án 2 nghĩa là gì với từng đề tài bạn đã đăng ký (từ Bài 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Đề tài dự án xuyên suốt (từ Bài 0.8)</th>
      <th>Producer có thứ tự &amp; partition key chuẩn hoá</th>
      <th>Phòng chống hot partition &amp; hồ sơ Producer cần chốt</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. LabFlow hướng sự kiện (mặc định)</strong></td>
      <td>Topic <code>labflow.bookings</code> (key: <code>bookingId</code> UTF-8 <code>BK-NNN</code>) — <code>BOOKING_CREATED</code> → <code>ROOM_LOCKED</code> → <code>PAYMENT_OK</code> → <code>BOOKING_CONFIRMED</code></td>
      <td>Tách cảm biến IoT sang topic riêng hoặc <code>key=null</code>; <code>acks=all</code>, <code>enable.idempotence=true</code>, <code>delivery.timeout.ms=30000</code>, nén <code>zstd</code>/<code>lz4</code></td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (Thương mại điện tử)</strong></td>
      <td>Topic <code>shop.orders.events</code> (key: <code>orderId</code> UTF-8 <code>ORD-NNN</code>) — <code>ORDER_PLACED</code> → <code>STOCK_RESERVED</code> → <code>ORDER_PAID</code> → <code>SHIPPED</code></td>
      <td>Tránh khoá cá voi (không đặt key đơn hàng theo <code>shopId</code>); dùng <code>zstd</code> + <code>linger.ms=10–20</code> gánh sóng đặt đơn flash sale</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Đặt xe / giao đồ ăn mini)</strong></td>
      <td>Topic <code>ride.trips.events</code> (key: <code>tripId</code> UTF-8 <code>TRP-NNN</code>) — <code>TRIP_REQUESTED</code> → <code>DRIVER_ASSIGNED</code> → <code>PICKED_UP</code> → <code>COMPLETED</code></td>
      <td>Tách toạ độ GPS sang topic thông lượng cao (<code>linger.ms</code> cao hơn + <code>lz4</code>); giữ vòng đời chuyến đi chặt với <code>acks=all</code> + idempotence</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Ví điện tử &amp; đối soát)</strong></td>
      <td>Topic <code>bank.transfers.events</code> (key: <code>accountId</code> UTF-8 <code>ACC-NNN</code>) — <code>TRANSFER_INITIATED</code> → <code>DEBITED</code> → <code>SETTLED</code></td>
      <td>Hồ sơ nghiêm ngặt nhất: <code>acks=all</code>, <code>enable.idempotence=true</code>, <code>max.in.flight=5</code>, kiểm regex key nghiêm ngặt, cấm fire-and-forget</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Bảng tin kiểu <code>cuongthai.com</code> mở rộng)</strong></td>
      <td>Topic <code>campus.posts.events</code> (key: <code>postId</code> UTF-8 <code>PST-NNN</code>) — <code>POST_PUBLISHED</code> → <code>INDEXED</code> → <code>MODERATED</code></td>
      <td>Giữ ảnh/video trên Cloudflare R2 (chỉ gửi URL + metadata JSON vào Kafka); luồng đếm lượt xem dùng <code>key=null</code> hoặc salted key</td>
    </tr>
    <tr>
      <td><strong>6. Đề tài tự chọn</strong></td>
      <td>Topic thực thể chính (<code>&gt;= 3</code> bước vòng đời có thứ tự, dùng chung một khoá thực thể UTF-8 chuẩn hoá ở mọi dịch vụ phát)</td>
      <td>Chốt rõ bộ cấu hình độ bền (<code>acks=all</code> + <code>delivery.timeout.ms</code> nhỏ hơn timeout cổng biên), phòng hot partition và ngân sách nén/gom lô</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Mã Producer</span><span class="lz-v"><code>producer/booking-producer.mjs</code> (hoặc bản Java tương đương) — Kiểm key/payload tại client, ép key UTF-8 chuẩn, gom lô + idempotence + nén thật, và xả sạch đệm khi nhận <code>SIGINT</code>/<code>SIGTERM</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Đặc tả Producer</span><span class="lz-v"><code>docs/milestone-2-producer-spec.md</code> — Hợp đồng key dùng chung giữa Node.js và Java, rào chắn hot partition, phép tính <code>delivery.timeout.ms</code> so với proxy biên, và lựa chọn codec nén.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Nối client thật</span><span class="lz-v"><code>producer/real-kafka-producer.mjs</code> (hoặc <code>application.yml</code> Spring Boot) — Cấu hình trỏ vào cụm Kafka 4.4.0 chạy bằng Docker trên máy bạn từ <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">0.2</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">1.5</a>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Bằng chứng chạy</span><span class="lz-v"><code>docs/milestone-2-proof.txt</code> — Lưu kết quả <code>4/4 PASS</code> của Lab 2, output chạy Producer Mốc 2 (gồm phép so <code>BATCH_SIZE=256</code> vs <code>2048</code>), và output thật từ <code>kafka-console-consumer.sh</code> in rõ partition + key + offset.</span></div>
</div>

<p><strong>Khung mẫu tối thiểu — <code>docs/milestone-2-producer-spec.md</code> (ví dụ cho LabFlow):</strong></p>
<pre><code class="language-text"># Mốc 2 — Đặc tả Producer sự kiện LabFlow (Kafka 4.4.0)

## 1. Hợp đồng Key &amp; Chống Hot Partition (Bài 2.2)
- Topic có thứ tự: labflow.bookings (3 partition ở máy học, 6 partition ở staging)
- Partition key: bookingId dạng chuỗi UTF-8 khớp /^BK-[0-9]{3,}$/
- Khớp liên ngôn ngữ: Java StringSerializer + murmur2 == KafkaJS 2.x DefaultPartitioner (UTF-8)
- Dữ liệu IoT không cần thứ tự: tách topic labflow.iot.telemetry với key=null (Sticky Partitioner)

## 2. Độ bền &amp; Ngân sách Timeout (Bài 2.3)
- acks = all | retries = 2147483647 | enable.idempotence = true | max.in.flight.requests.per.connection = 5
- request.timeout.ms = 10000 | linger.ms = 10 | delivery.timeout.ms = 30000 (&gt;= 10010, &lt; ngưỡng 100s Cloudflare)
- max.block.ms = 5000 (chặn thời gian chờ metadata/bộ đệm nằm ngoài delivery.timeout.ms; không retry vòng ngoài)

## 3. Gom lô, Nén &amp; Vòng đời (Bài 2.1 &amp; 2.4)
- batch.size = 16384 (16 KiB) | compression.type = zstd (topic đặt compression.type = producer)
- Một Producer singleton cho cả tiến trình; SIGTERM gọi flush()/close() hoặc chờ hết send() đang bay rồi disconnect()
- Tệp đính kèm lớn (ảnh/PDF) lưu ở Object Storage (R2/S3); bản ghi Kafka chỉ mang metadata JSON + URL</code></pre>

<div class="note-ct"><strong>Bài học vận hành thật từ <code>cuongthai.com</code>:</strong> Ba trải nghiệm thật của <code>cuongthai.com</code> khớp từng nét với Mốc dự án 2: (1) <strong>Cloudflare cắt request quá ~100–125 giây (lỗi 524)</strong> — chỉ giới hạn 524 của Cloudflare là sự thật đã ghi nhận ở <code>cuongthai.com</code>; suy luận khi áp sang Kafka cho thấy nếu giữ nguyên mặc định <code>delivery.timeout.ms = 120000</code> ms cộng thêm <code>max.block.ms</code> trên một API đồng bộ, người dùng <em>có thể</em> dính lỗi 524 trong khi Producer vẫn tiếp tục thử lại âm thầm phía sau; (2) sự cố phát hành app desktop ngày <strong>19–20/08/2026</strong> khiến nhiều phiên bấm phát hành tạo ra <code>11</code> lần tăng số phiên bản trong 4,5 giờ và dựng đè hai lượt cùng một bản phát hành vì thiếu chốt chống trùng xuyên phiên — giống hệt lý do <code>enable.idempotence=true</code> của Kafka chỉ bảo vệ trong <em>một</em> phiên Producer còn xuyên phiên vẫn cần tầng Consumer/Outbox; và (3) sự cố <strong>03/07/2026 &amp; 06/07/2026</strong> hai quy trình deploy tự động đua nhau gây lỗi 500 và container chết <code>Exited (137)</code> — nhắc lại giá trị cốt lõi của việc gom mọi thay đổi cùng một thực thể đi tuần tự trên đúng một làn (một partition).</div>

<div class="callout ok">
  <p><strong>🎯 Đạt khi (tiêu chí hoàn thành Mốc dự án 2):</strong></p>
  <ul>
    <li>Tệp <code>01-khoi-dau-lab-2.mjs</code> bạn sửa in ra <code>TỔNG KẾT LAB 2: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 2 = 10.0)</code>.</li>
    <li>Chương trình Producer Mốc 2 (<code>labflow/producer.mjs</code>, điều chỉnh cho đề tài của bạn) chặn được key sai chuẩn tại client, giữ <code>0</code> đơn bị tách partition và <code>0</code> sai thứ tự, chặn trùng khi rớt ACK nhờ <code>PID + Seq</code>, và chứng minh được tỉ lệ nén thật qua <code>zstd</code>/<code>gzip</code>.</li>
    <li>Tệp <code>docs/milestone-2-producer-spec.md</code> và <code>docs/milestone-2-proof.txt</code> đã được commit vào kho Git dự án dưới tag <code>milestone-2</code>, kèm đoạn mã client thật thử trên cụm Kafka 4.4.0 ở máy bạn.</li>
  </ul>
</div>

<h3>6. Bẫy thực chiến, sự cố thật và góc nhìn kẻ xấu</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi <code>await producer.send()</code> từng tin trong vòng lặp (hoặc <code>send().get()</code> trong Java) dù đã cấu hình <code>linger.ms</code> và <code>zstd</code>, HOẶC tin rằng bật <code>enable.idempotence=true</code> là hết sạch bản ghi trùng sau khi khởi động lại app.</strong> Hai cái bẫy này rất hay gặp ngay sau khi học xong Chương 2. Thứ nhất, chờ đồng bộ từng bản ghi ép mỗi lô chỉ chứa đúng 1 bản ghi bất kể bạn chỉnh <code>batch.size</code> hay <code>linger.ms</code> bao nhiêu — vừa bóp nghẹt thông lượng vừa phá nát hiệu quả nén (như bạn sẽ tự đo ở Thử thách thêm bên dưới: mức giảm <code>84.8%</code> tụt thẳng còn <code>2.6%</code>!). Thứ hai, Producer idempotent được cấp một <code>Producer ID (PID)</code> hoàn toàn mới mỗi khi container khởi động lại hoặc khi một pod API khác nhận cú retry từ trình duyệt; Broker không thể biết <code>PID 2002, seq 0</code> là bản gửi lại của <code>PID 2001, seq 0</code>. Producer idempotent chỉ chặn trùng ở tầng truyền tải trong <em>một phiên sống</em>; chống trùng đầu-cuối vẫn cần Consumer idempotent và mẫu Transactional Outbox ở <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a> (ngữ nghĩa giao nhận đầu-cuối cũng sẽ học kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-1-giao-nhan">Distributed Systems 9.1</a>).</p></div>

<p><strong>Ba câu hỏi "nếu… thì sao" để rèn phản xạ thiết kế Producer:</strong></p>
<ul>
  <li><strong>Nếu một bạn dev tạo mới <code>KafkaProducer</code> (hoặc <code>kafka.producer()</code> ở Node.js) ngay trong mỗi hàm xử lý HTTP request của Express/Spring rồi đóng lại thì sao?</strong> Mỗi request đều phải bắt tay TCP, xác thực TLS/SASL, tải metadata, bắt tay <code>InitProducerId</code> rồi phá bỏ bộ đệm — phá sạch gom lô, tạo bão mở/đóng kết nối lên broker và dễ rò rỉ socket khi có tải. Producer của Kafka (an toàn đa luồng ở Java) phải là <strong>một thực thể singleton sống suốt vòng đời tiến trình dịch vụ</strong>.</li>
  <li><strong>Nếu dịch vụ Java đặt <code>compression.type=zstd</code> còn đội hạ tầng lại ép <code>compression.type=gzip</code> trực tiếp trên topic thì sao?</strong> Mọi lô gửi tới đều bị CPU của Broker giải nén từ <code>zstd</code> rồi nén lại thành <code>gzip</code> trước khi ghi đĩa — làm vọt CPU cụm và phá hỏng hiệu quả sao chép trực tiếp. Hãy giữ cấu hình cấp topic là <code>compression.type=producer</code> để Broker lưu nguyên xi lô đã nén từ Producer.</li>
  <li><strong>Nếu topic có <code>RF=3</code>, <code>min.insync.replicas=2</code> mà hai broker chết cùng lúc khi Producer đang dùng <code>acks=all</code> thì sao?</strong> Với <strong>giả định quorum controller KRaft vẫn còn sống</strong> (chẳng hạn cụm production chạy controller tách riêng, hoặc cụm lớn hơn còn đủ đa số controller), controller rút <code>ISR</code> xuống còn <code>1 &lt; 2</code> và Kafka từ chối nhận ghi bằng lỗi <code>NotEnoughReplicasException</code> (thà tạm dừng ghi còn hơn đánh mất dữ liệu). Producer sẽ thử lại cho tới hết <code>delivery.timeout.ms</code> rồi trả lỗi rõ ràng để API báo <code>503</code> hoặc ghi vào bảng Outbox trong PostgreSQL (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>), tuyệt đối không báo "200 OK" giả rồi làm mất đơn hàng. <em>Lưu ý quan trọng cho cụm lab 3 nút ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">1.5</a>:</em> vì cả 3 container đều chạy chế độ gộp <code>broker,controller</code> (combined), tắt 2/3 nút cùng lúc làm mất quorum KRaft (chỉ còn 1/3 controller) nên cụm không cập nhật được <code>ISR</code> — khi đó không bảo đảm thấy <code>NotEnoughReplicasException</code> mà thường chỉ thấy Producer bị timeout.</li>
</ul>

<p><strong>Bằng chứng hệ thống thật (có nguồn) &amp; kịch bản giả định:</strong></p>
<ul>
  <li><strong>Cloudflare (19/07/2022 &amp; 24/01/2023):</strong> Trên <a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">blog kỹ thuật chính thức</a>, Cloudflare chia sẻ việc vận hành Apache Kafka trên production từ năm <code>2014</code> với <code>14</code> cụm (~<code>330</code> node trải nhiều trung tâm dữ liệu), xử lý hơn một nghìn tỉ tin nhắn liên dịch vụ trong tám năm, áp quy tắc chặt một kiểu Protobuf mỗi topic trên cụm Messagebus và bọc thư viện client nội bộ để chuẩn hoá hành vi gửi/nhận. Bài tiếp theo ngày <a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">24/01/2023</a> phân tích vấn đề các ứng dụng Kafka chạy trên Kubernetes dùng kiểm tra sống (liveness check) kiểu cũ chỉ kiểm kết nối tới broker khiến consumer bị kẹt vẫn báo "khoẻ" — Cloudflare đã đổi sang health check dựa trên tiến triển offset/lag (offset đã commit có tiến lên không) để Kubernetes tự động khởi động lại các consumer kẹt.</li>
  <li><strong>Sách Google SRE — <em>Addressing Cascading Failures</em>:</strong> Phân tích rõ cách các vòng lặp retry xếp chồng qua nhiều tầng nhân tải lên một backend đang quá tải và biến cú nghẽn ngắn thành sự cố sập dây chuyền — chính là nguyên nhân khiến <code>appRetryLoop</code> ở Kiểm tra 3 bị đánh trượt.</li>
  <li><strong>Confluent (2017) &amp; các mốc KIP Apache Kafka:</strong> Kafka <code>0.11</code> (2017) ra mắt Producer idempotent và transaction (<a href="https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/" target="_blank" rel="noopener">bài giải thích chính thức của Confluent</a>); Kafka <code>3.0</code> (KIP-679) đổi mặc định thành <code>acks=all</code> + <code>enable.idempotence=true</code>; Kafka <code>4.0</code> (KIP-1030) nâng mặc định <code>linger.ms</code> từ <code>0</code> lên <code>5</code> ms để gom lô có ích ngay từ cấu hình sẵn.</li>
  <li><strong>Sự cố hay gặp ngoài đời:</strong> Chạy test/dev ở máy cá nhân bằng khoá R2 thật từng để lại tệp rác trên bucket production và bắn email báo cáo thật ra ngoài — lời nhắc trực diện không bao giờ trỏ Producer dev vào địa chỉ cụm Kafka production khi chưa tách hẳn thông tin xác thực và ACL.</li>
  <li><strong>Các sự cố Producer kinh điển (kịch bản giả định tái hiện trong Lab 2):</strong> Rớt ACK sinh trùng, <code>acks=1</code> mất bản ghi khi chuyển Leader, partition nóng do sentinel key và tốn CPU Broker do lệch codec nén được trình bày ở đây như các <em>kịch bản giả định</em> tái hiện bằng mô phỏng, không gán cho công ty có tên.</li>
</ul>

<div class="callout danger">
  <p><strong>Góc kẻ xấu (kịch bản giả định) — Tấn công làm nóng partition (Hot-Partition DoS), Khuếch đại thử lại (Retry Amplification) &amp; Bom nén (Compression Bomb):</strong> Giả sử một API đặt phòng công khai chuyển thẳng dữ liệu người dùng nhập vào Kafka Producer mà thiếu giới hạn kích thước, thiếu kiểm định key và thiếu giới hạn tần suất (rate limit). Kẻ xấu có thể: (1) bắn dồn dập request dùng chung một partition key (hoặc một khoá dự phòng cho khách chưa đăng nhập như <code>"GUEST"</code>) để làm ngập đúng một partition và kéo chậm mọi đơn hợp pháp xếp hàng phía sau; (2) kích lỗi chậm ở backend trong lúc API chạy vòng lặp retry chồng lên retry của Kafka để khuếch đại bão tải; hoặc (3) gửi payload lặp phình hàng megabyte (hoặc chuỗi byte ngẫu nhiên không nén được) để làm đầy <code>buffer.memory</code> và treo các luồng API khác chờ <code>max.block.ms</code>.</p>
  <p><strong>Cách phòng thủ:</strong> (1) Kiểm tra schema, định dạng key và trần kích thước ngay ở cửa HTTP trước khi chạm tới <code>send()</code>; (2) không bao giờ lấy chuỗi thô người dùng gửi lên làm partition key khi chưa chuẩn hoá/kiểm danh sách hợp lệ, và không gom toàn bộ khách ẩn danh vào một sentinel key; (3) đặt rate limit theo khách hàng ở cổng biên/API và tuyệt đối không chồng vòng lặp retry ứng dụng lên trên Kafka; (4) tách hẳn khoá staging/prod, bật TLS/SASL + ACL tối thiểu theo dịch vụ và hạn mức quota trên broker (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</p>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Thư viện bọc Producer nội bộ dùng chung:</strong> Giống cách Cloudflare bọc client trong thư viện nội bộ, các đội Node.js và Spring Boot thường phát hành một gói starter đặt sẵn <code>acks=all</code>, <code>enable.idempotence=true</code>, <code>delivery.timeout.ms</code> có trần, <code>compression.type</code> thống nhất (<code>lz4</code>/<code>zstd</code>), bộ đếm lỗi có cấu trúc và hook tự gọi <code>flush()</code>/<code>close()</code> khi nhận <code>SIGTERM</code>.</li>
  <li><strong>Hợp đồng sự kiện &amp; quy ước key duyệt qua Git:</strong> Mỗi topic có đội chủ sở hữu, quy ước đặt tên, kiểu mã hoá key bắt buộc (ví dụ luôn là chuỗi UTF-8 <code>bookingId</code>, cấm trộn <code>int32</code> với chuỗi) và schema được duyệt qua Pull Request trước khi ghép mã (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>).</li>
  <li><strong>Giám sát chỉ số phía Producer:</strong> Đội kỹ thuật gắn cảnh báo cho tỉ lệ lỗi gửi, tỉ lệ thử lại, kích thước lô trung bình, tỉ lệ nén, thời gian chờ bộ đệm <code>bufferpool-wait-ratio</code> (dấu hiệu áp lực ngược) và độ lệch lưu lượng giữa các partition (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
  <li><strong>Test tích hợp tự động bằng Testcontainers trong CI:</strong> Quy trình CI tự dựng container Kafka thật dùng một lần (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) để kiểm chứng sự khớp nhau về key giữa các dịch vụ, kiểm định Serializer và xác nhận tắt êm không rớt bản ghi trước khi phát hành.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Vì sao backend API nên tạo MỘT Kafka Producer dạng singleton dùng chung thay vì tạo mới và đóng Producer theo từng HTTP request?"</strong>
    <br /><em>Trả lời mẫu:</em> Một Producer duy trì kết nối bền vững tới các broker, bộ nhớ đệm metadata, hàng đợi gom lô <code>RecordAccumulator</code> và (ở Java) luồng nền <code>Sender</code> chuyên gom lô và nén qua nhiều request. Tạo mới theo từng HTTP request sẽ phá sạch gom lô, đội thêm chi phí bắt tay TCP/<code>InitProducerId</code> vào mọi request và dễ rò rỉ kết nối khi tải cao.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Điều gì xảy ra nếu container nhận <code>SIGTERM</code> khi deploy cuốn chiếu lúc trong bộ đệm vẫn còn bản ghi chưa gửi?" (Nếu không gọi <code>flush()</code>/<code>close()</code> hoặc chờ hết các Promise đang bay trước khi <code>disconnect()</code>, các lô còn nằm trên RAM sẽ mất sạch.)
    <br /><em>Lỗi hay gặp:</em> Coi <code>KafkaProducer</code> như một lời gọi <code>fetch()</code> ngắn hạn hoặc gọi <code>flush()</code> ngay sau từng bản ghi lẻ.</li>
  <li><strong>[Junior / 0–1 năm] "Booking Service (Node.js) và Payment Service (Java) cùng gửi vào <code>labflow.bookings</code> và đều truyền mã đặt phòng làm key, nhưng một số đơn vẫn bị xử lý sai thứ tự. Bạn kiểm tra chỗ nào đầu tiên?"</strong>
    <br /><em>Trả lời mẫu:</em> Kiểm tra đầu tiên xem hai dịch vụ có tuần tự hoá key ra <strong>đúng cùng một mảng byte</strong> không (ví dụ chuỗi UTF-8 <code>"BK-001"</code> vs <code>"001"</code> vs số nguyên 4 byte <code>Int32BE</code>) và thuật toán băm có tương thích không (Java <code>murmur2</code> khớp KafkaJS 2.x <code>DefaultPartitioner</code>, còn <code>LegacyPartitioner</code> hoặc mặc định CRC32 của <code>librdkafka</code> sẽ băm ra partition khác). Đồng thời kiểm xem có ai vừa tăng số partition giữa chừng hay không.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Giả sử mảng byte key đã khớp tuyệt đối rồi, một đơn vẫn có thể bị sai thứ tự được không?" (Có — nếu tắt idempotence khi <code>max.in.flight &gt; 1</code> gặp retry, hoặc hai dịch vụ phát sự kiện lệch thời điểm ngoài thực tế, hoặc phía consumer tạo nhiều luồng xử lý song song trên cùng một partition.)
    <br /><em>Lỗi hay gặp:</em> Đổ lỗi cho Kafka không giữ thứ tự thay vì kiểm tra mã hoá byte key và thuật toán băm giữa các ngôn ngữ.</li>
  <li><strong>[1–2 năm] "Giải thích vì sao mặc định <code>retries=2147483647</code> trong Kafka 4.x lại an toàn, và mối quan hệ giữa <code>delivery.timeout.ms</code>, <code>request.timeout.ms</code>, <code>linger.ms</code> và <code>max.block.ms</code>."</strong>
    <br /><em>Trả lời mẫu:</em> Đặt <code>retries</code> rất lớn không làm app thử lại vô hạn vì <code>delivery.timeout.ms</code> (mặc định 120 giây) đóng vai trò đồng hồ trần tính từ lúc <code>send()</code> trả về cho tới khi nhận ACK hoặc báo lỗi, kèm ràng buộc <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code>. Trong khi đó, <code>max.block.ms</code> là đồng hồ <em>nằm ngoài</em> <code>delivery.timeout.ms</code>, giới hạn thời gian chờ trước khi bản ghi vào được bộ đệm (chờ metadata hoặc chờ chỗ trống trong <code>buffer.memory</code>).
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao trên API đồng bộ đứng sau Cloudflare bạn nên rút ngắn <code>delivery.timeout.ms</code> xuống dưới mức mặc định 120 giây?" (Vì Cloudflare cắt request quanh ~100–125 giây bằng lỗi 524; nếu timeout Producer dài hơn thì trình duyệt đã báo lỗi trong khi Producer vẫn tiếp tục gửi ở nền.)
    <br /><em>Lỗi hay gặp:</em> Hạ <code>retries=2</code> để "báo lỗi nhanh" (làm rớt oan trong những cú chuyển Leader bình thường dài 1–2 giây) hoặc tưởng <code>max.block.ms</code> nằm gọn bên trong <code>delivery.timeout.ms</code>.</li>
  <li><strong>[3+ năm] "Chúng tôi đã bật <code>enable.idempotence=true</code> và <code>compression.type=zstd</code> ở Producer, nhưng sau mỗi đợt deploy vẫn thấy dòng trùng trong PostgreSQL và băng thông hầu như không giảm. Hãy chẩn đoán cả hai."</strong>
    <br /><em>Trả lời mẫu:</em> Thứ nhất, <code>enable.idempotence=true</code> chỉ khử trùng các lượt thử lại trong <em>một phiên sống</em> của Producer (một cặp <code>PID</code> trên mỗi partition); sau khi pod khởi động lại hoặc khi một pod API khác xử lý request gửi lại từ người dùng, Kafka cấp một <code>PID</code> mới hoàn toàn nên vẫn cần chống trùng ở tầng Consumer (ràng buộc <code>UNIQUE</code> / bảng đã xử lý) hoặc Transactional Outbox. Thứ hai, băng thông phía Producer hầu như không giảm dù đã bật <code>zstd</code> thường do bản ghi không được gom lô hiệu quả — code đang gọi <code>await send()</code> / <code>send().get()</code> từng tin một, hoặc <code>linger.ms=0</code> khi tải thưa tạo ra các lô rất nhỏ (trái với lúc tải dày khi bản ghi dồn lại lúc luồng sender đang bận vẫn được gom), hoặc dữ liệu vốn đã nén/ngẫu nhiên. Lưu ý tách riêng: việc topic đặt <code>compression.type</code> khác với Producer <em>không</em> làm Producer "gần như không nén" trên đường truyền (còn dung lượng đĩa và bản ghi trả Consumer sẽ theo codec của topic) — đó là <strong>vấn đề CPU của Broker</strong> vì Broker buộc phải giải nén rồi nén lại mọi lô nhận được.
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao Kafka giới hạn <code>max.in.flight.requests.per.connection &lt;= 5</code> khi bật idempotence?" (Vì Broker lưu cửa sổ trượt đúng <code>5</code> lô gần nhất cho mỗi cặp <code>(PID, partition)</code> để kiểm tra tính liên tục của số thứ tự và nhận diện gói gửi lại.)
    <br /><em>Lỗi hay gặp:</em> Khẳng định <code>enable.idempotence=true</code> đảm bảo ghi đúng một lần (exactly-once) từ đầu tới cuối vào CSDL bên ngoài.</li>
</ol>

<h3>✅ Tự kiểm: yêu cầu, tiêu chí đạt và lỗi hay gặp</h3>
<p>LabFlow là dự án của chính bạn, nên bài này chỉ đưa yêu cầu, con số tham khảo và gợi ý, không đưa lời giải hoàn chỉnh. Bằng chứng bạn làm được là một lần chạy trên máy bạn đạt đủ các tiêu chí bên dưới.</p>

<h4>Yêu cầu và tiêu chí đạt</h4>
<table>
  <thead><tr><th>Kiểm tra</th><th>Yêu cầu</th><th>Đạt khi báo cáo in</th></tr></thead>
  <tbody>
    <tr><td>Kiểm tra 1</td><td>Gói tin hỏng bị chặn ở client, không lỗi nào bị nuốt, tắt app không mất gì</td><td>chặn <code>2/2</code>, mất <code>0</code>, lỗi im lặng <code>0</code>, <code>ACK=23/23</code>, mô phỏng tối đa <code>60ms</code></td></tr>
    <tr><td>Kiểm tra 2</td><td>Mỗi đơn nằm trong một partition và không partition nào bị nóng</td><td>tách <code>0/20</code>, tỉ lệ tối đa <code>1.35x</code></td></tr>
    <tr><td>Kiểm tra 3</td><td>Bộ timeout hợp lệ, không mất bản ghi đã ACK, vượt được đợt nghẽn ngắn, không nhân tải retry</td><td><code>true</code>, <code>0/4</code>, <code>OK</code>, <code>1x</code></td></tr>
    <tr><td>Kiểm tra 4</td><td>Không trùng, không đảo thứ tự, nén có tác dụng, broker không phải nén lại</td><td><code>0</code>, <code>0</code>, giảm được rõ rệt, <code>0</code> lô</td></tr>
  </tbody>
</table>

<p>Chạy bản bạn đã sửa. Bộ chấm nằm sẵn trong tệp khởi đầu (cần Node 22.15 trở lên cho <code>zstd</code>):</p>
<pre><code class="language-bash">node chay/kafka-2-5-lab/01-khoi-dau-lab-2.mjs</code></pre>

<p><strong>Kết quả tham khảo</strong> (lấy từ một lần chạy thật trước đó, Node.js, macOS arm64; dùng để so, số của bạn có thể khác ở chỗ có ghi chú):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 2 (Khởi đầu): Kiểm toán Producer sự kiện LabFlow Chương 2 (Ticket LF-201) ===

[PASS] Kiểm tra 1 (Bài 2.1 — Serializer, Send &amp; Tắt êm)
       chặn lỗi tại client=2/2 | mất trong buffer=0 | lỗi nuốt im lặng=0 | ACK=23/23 | thời gian mô phỏng=12ms (3 request)
[PASS] Kiểm tra 2 (Bài 2.2 — Key, Thứ tự &amp; Hot Partition)
       đơn bị tách partition/nguy cơ sai thứ tự=0/20 | phân bố 6P=[60,52,52,44,48,64] | tỉ lệ lệch nóng=1.2x (chuẩn &lt;= 1.35x)
[PASS] Kiểm tra 3 (Bài 2.3 — acks, Retry &amp; Timeout)
       cấu hình hợp lệ=true | mất sau ACK khi Leader sập=0/4 | vượt nghẽn 1500ms=OK (4 lượt) | nhân tải app retry=1x
[PASS] Kiểm tra 4 (Bài 2.4 — Idempotence, Batch &amp; Nén)
       trùng=0 | đảo thứ tự=0 | số lô=12 | thô=19200B -&gt; nén(zstd)=3188B (giảm 83.4%) | broker nén lại=0 lô

TỔNG KẾT LAB 2: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 2 = 10.0)</div>
<p>Số byte sau nén (ở đây là <code>3188B</code>) và số lô phụ thuộc chuẩn nén, cấu hình gom lô và phiên bản zlib/zstd trên máy bạn.</p>

<p><strong>Tạo trước topic <code>labflow.bookings</code> (bắt buộc vì <code>allowAutoTopicCreation: false</code>) &amp; kiểm chứng trên cụm 3 broker Lab 1.5</strong> (container <code>kafka-1</code>, cổng nội bộ <code>kafka-1:29092</code>; ứng dụng trên máy host nối qua <code>127.0.0.1:9092,9094,9096</code> — lưu ý container đơn <code>kafka</code> ở Bài 0.2 chỉ có 1 broker nên không đạt được <code>--replication-factor 3</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tạo topic labflow.bookings trên cụm 3 broker Lab 1.5 (RF=3, min.insync.replicas=2, compression=producer)</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server kafka-1:29092 --create &#92;
  --topic labflow.bookings --partitions 3 --replication-factor 3 &#92;
  --config min.insync.replicas=2 &#92;
  --config compression.type=producer

<span class="tok-comment"># 2. Kiểm chứng partition + offset + key của từng sự kiện đã gửi</span>
docker exec -it kafka-1 /opt/kafka/bin/kafka-console-consumer.sh &#92;
  --bootstrap-server kafka-1:29092 --topic labflow.bookings --from-beginning &#92;
  --property print.partition=true --property print.offset=true --property print.key=true</code></pre>
<p>Khi chạy hai lệnh CLI trên ở máy mình, lệnh 1 tạo sẵn topic bền vững 3 bản sao trước khi Producer chạy, còn lệnh 2 in rõ các cột số partition, offset, key và giá trị JSON — giúp bạn tận mắt thấy mọi bước của đơn <code>BK-001</code> cùng nằm chung đúng một số partition với offset tăng dần đều.</p>

<details><summary><strong>Khung client: Java và Node.js (KafkaJS), có TODO</strong></summary>
<p>Các khung này cần cụm Kafka ở máy bạn và gói client đã cài, nên không chạy khi soạn bài. Mỗi <code>TODO</code> là một quyết định bạn đã đưa ra ở phần mô phỏng.</p>
<p>Dùng cụm 3 broker ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-5-lab">Lab 1.5</a>; một nút không đạt được hệ số nhân bản 3. KafkaJS không có <code>delivery.timeout.ms</code> và không có <code>linger.ms</code> chạy nền, nên bạn gom lô qua mảng <code>messages</code>.</p>
<pre><code class="language-java"><span class="tok-comment">// Java kafka-clients (Payment Service — dùng chung hợp đồng key UTF-8 "BK-NNN" với Node.js)</span>
Properties props = new Properties();
props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "127.0.0.1:9092,127.0.0.1:9094,127.0.0.1:9096");
props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
props.put(ProducerConfig.ACKS_CONFIG, null); <span class="tok-comment">// TODO: mức acks</span>
props.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, null); <span class="tok-comment">// TODO: chống trùng do gửi lại</span>
props.put(ProducerConfig.MAX_IN_FLIGHT_REQUESTS_PER_CONNECTION, null); <span class="tok-comment">// TODO: giới hạn vẫn giữ thứ tự khi bật idempotence</span>
props.put(ProducerConfig.RETRIES_CONFIG, null); <span class="tok-comment">// TODO: chặn số lần hay chặn thời gian?</span>
props.put(ProducerConfig.REQUEST_TIMEOUT_MS_CONFIG, null); <span class="tok-comment">// TODO: thời gian cho một lần thử</span>
props.put(ProducerConfig.LINGER_MS_CONFIG, null); <span class="tok-comment">// TODO: khoảng chờ nhỏ để đầy lô</span>
props.put(ProducerConfig.DELIVERY_TIMEOUT_MS_CONFIG, null); <span class="tok-comment">// TODO: tổng ngân sách thời gian; nhớ bất đẳng thức</span>
props.put(ProducerConfig.BATCH_SIZE_CONFIG, null); <span class="tok-comment">// TODO: cỡ lô tính bằng byte</span>
props.put(ProducerConfig.COMPRESSION_TYPE_CONFIG, null); <span class="tok-comment">// TODO: chuẩn nén</span>

KafkaProducer&lt;String, String&gt; producer = new KafkaProducer&lt;&gt;(props);
Runtime.getRuntime().addShutdownHook(new Thread(() -&gt; {
  <span class="tok-comment">// TODO: gửi nốt những gì còn trong bộ đệm, rồi đóng có giới hạn thời gian</span>
  throw new UnsupportedOperationException("TODO shutdown");
}));

String payload = "{&#92;"bookingId&#92;":&#92;"BK-001&#92;",&#92;"step&#92;":&#92;"PAYMENT_OK&#92;"}";
ProducerRecord&lt;String, String&gt; record =
    new ProducerRecord&lt;&gt;("labflow.bookings", /* TODO key */ null, payload);
producer.send(record, (meta, ex) -&gt; {
  <span class="tok-comment">// TODO: có lỗi thì ghi log và đếm, không chặn luồng gửi; thành công thì ghi partition và offset</span>
  throw new UnsupportedOperationException("TODO callback");
});</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Node.js KafkaJS — Producer singleton cho Booking Service (cụm 3 broker Lab 1.5)</span>
import { Kafka, Partitioners, CompressionTypes } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-booking-api',
  brokers: ['127.0.0.1:9092', '127.0.0.1:9094', '127.0.0.1:9096'],
});

const producer = kafka.producer({
  createPartitioner: undefined, <span class="tok-comment">// TODO: bộ chia partition tương thích client Java</span>
  allowAutoTopicCreation: false,
  idempotent: undefined, <span class="tok-comment">// TODO: lô gửi lại có được ghi hai lần không? (còn thử nghiệm ở KafkaJS)</span>
  maxInFlightRequests: undefined, <span class="tok-comment">// TODO: chế độ idempotent của KafkaJS đòi giá trị nào?</span>
});
<span class="tok-comment">// Lưu ý: KafkaJS KHÔNG có delivery.timeout.ms và KHÔNG có linger.ms nền; gom lô bằng mảng messages</span>

await producer.connect();
const inFlight = new Set();

function sendBookingBatch(messages) {
  <span class="tok-comment">// TODO: gọi producer.send với topic, acks, compression và messages</span>
  <span class="tok-comment">// TODO: giữ promise trong inFlight, xong thì gỡ ra</span>
  throw new Error('TODO sendBookingBatch');
}

await sendBookingBatch([
  { key: undefined /* TODO */, value: JSON.stringify({ bookingId: 'BK-001', step: 'BOOKING_CREATED' }) },
  { key: undefined /* TODO */, value: JSON.stringify({ bookingId: 'BK-001', step: 'ROOM_LOCKED' }) },
]);

async function shutdown(signal) {
  <span class="tok-comment">// TODO: đợi mọi lần gửi trong inFlight, ngắt kết nối rồi thoát</span>
  throw new Error('TODO shutdown');
}
process.on('SIGTERM', () =&gt; shutdown('SIGTERM'));
process.on('SIGINT', () =&gt; shutdown('SIGINT'));</code></pre>
</details>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Lấy <code>status</code> làm key. Mọi sự kiện cùng trạng thái dồn vào một partition, còn một đơn lại rải ra nhiều nơi.</li>
  <li>Chỉ thêm tiền tố key ở một dịch vụ. <code>BK-001</code> và <code>001</code> băm ra hai partition khác nhau.</li>
  <li>Làm việc chậm trong callback. Luồng gửi bị chặn và mọi lô sau phải chờ.</li>
  <li>Đặt <code>delivery.timeout.ms</code> nhỏ hơn <code>linger.ms + request.timeout.ms</code>. Client Java từ chối khởi động.</li>
  <li>Bọc thêm vòng retry quanh <code>send()</code>. Client đã tự thử lại, nên lúc nghẽn tải bị nhân lên.</li>
  <li>Bật <code>zstd</code> khi mỗi lô chỉ có một bản ghi. Gần như không có gì để nén.</li>
</ul>

<h3>🚀 Thử thách thêm</h3>
<p><strong>Tự viết producer của Mốc dự án 2.</strong> Tạo <code>labflow/producer.mjs</code>, gồm một producer LabFlow nhỏ và một broker mini trong cùng một tệp.</p>
<ul>
  <li>Key không đúng dạng <code>BK-NNN</code> bị từ chối trước khi gửi bất cứ thứ gì.</li>
  <li>15 đơn, mỗi đơn 4 bước, tới đủ (<code>60/60</code>). Không đơn nào bị tách partition, không bước nào sai thứ tự.</li>
  <li>Cố tình làm mất một ACK. Producer gửi lại lô, broker nhận ra nhờ producer ID và số thứ tự đầu lô nên không ghi trùng.</li>
  <li>Bản ghi được gom lô theo từng partition với <code>BATCH_SIZE</code> và nén thật bằng <code>node:zlib</code> theo <code>COMPRESSION</code>.</li>
  <li><code>close()</code> không để lại gì trong bộ nhớ.</li>
</ul>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Nhìn nội dung thì broker không biết lô này là gửi lại. Khi gửi lại, thứ gì phải giữ nguyên?</li>
  <li>Lô đầy chính xác vào lúc nào: trước hay sau khi thêm bản ghi kế tiếp?</li>
  <li>Khi dịch vụ được lệnh dừng, đoạn mã nào của bạn sẽ chạy?</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — API cần dùng và bài cần ôn</strong></summary>
<p>Dùng <code>zlib.zstdCompressSync</code>, <code>zlib.gzipSync</code>, <code>Buffer.byteLength</code> và một <code>Map</code> số thứ tự cho mỗi partition. Ôn <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a> về key và <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a> về producer ID, số thứ tự và gom lô.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Chương trình chính và báo cáo cuối đã có sẵn. Các hàm có TODO là phần của bạn, nên chạy ngay bây giờ sẽ dừng ở lỗi <code>TODO</code>. Hàm băm chỉ để minh hoạ, không phải <code>murmur2</code> của client Java.</p>
<pre><code class="language-javascript"><span class="tok-comment">// labflow/producer.mjs</span>
<span class="tok-comment">// MÔ PHỎNG thuần Node.js (yêu cầu Node &gt;= 22.15 để có zlib.zstdCompressSync) — không phải Kafka thật.</span>
<span class="tok-comment">// Mốc dự án 2: Producer sự kiện đặt phòng LabFlow (kiểm key, khử trùng PID+Seq, gom lô, nén thật zstd/gzip, close()).</span>

import zlib from 'node:zlib';

const PARTITIONS = 3;
const BATCH_SIZE = Number(process.env.BATCH_SIZE || 2048);
const COMPRESSION = process.env.COMPRESSION || 'zstd'; <span class="tok-comment">// 'none' | 'gzip' | 'zstd'</span>

function toyHash(str) {
  const buf = Buffer.from(str, 'utf8');
  let h = 2166136261;
  for (let i = 0; i &lt; buf.length; i++) {
    h ^= buf[i];
    h = Math.imul(h, 16777619);
  }
  return (h &amp; 0x7fffffff) &gt;&gt;&gt; 0;
}

class MiniIdempotentBroker {
  constructor(partitions) {
    this.logs = Array.from({ length: partitions }, () =&gt; []);
    this.seenSeq = Array.from({ length: partitions }, () =&gt; new Map());
    this.dedupCount = 0;
    this.batchesReceived = 0;
    this.rawBytes = 0;
    this.wireBytes = 0;
  }

  appendBatch({ partition, producerId, baseSeq, records, codec, dropAckOnce }) {
    <span class="tok-comment">// TODO 1: nén các bản ghi đã nối theo codec, cộng vào batchesReceived, rawBytes, wireBytes (lô gửi lại cũng tính)</span>
    <span class="tok-comment">// TODO 2: nếu cặp producerId + baseSeq này đã ghi rồi thì đếm và trả DUPLICATE_ACK, không ghi thêm</span>
    <span class="tok-comment">// TODO 3: ngược lại, ghi với offset tăng dần, nhớ số thứ tự và trả OK</span>
    <span class="tok-comment">// TODO 4: khi có dropAckOnce thì vẫn ghi dữ liệu nhưng trả ACK_LOST_IN_FLIGHT</span>
    throw new Error('TODO 1-4: appendBatch');
  }
}

class LabFlowBookingProducer {
  constructor(broker, { batchSize, codec }) {
    this.broker = broker;
    this.batchSize = batchSize;
    this.codec = codec;
    this.producerId = 2001;
    this.nextSeq = Array(PARTITIONS).fill(0);
    this.queues = Array.from({ length: PARTITIONS }, () =&gt; []);
    this.queueBytes = Array(PARTITIONS).fill(0);
    this.droppedAckInjected = false;
    this.retries = 0;
  }

  sendBookingEvent({ bookingId, roomCode, studentCode, step }) {
    <span class="tok-comment">// TODO 5: từ chối key không đúng dạng BK-NNN bằng lỗi bắt đầu bằng "SerializationException: "</span>
    <span class="tok-comment">// TODO 6: chọn partition từ key và dựng giá trị JSON (thêm campus và schemaVersion)</span>
    <span class="tok-comment">// TODO 7: nếu thêm bản ghi mới sẽ vượt this.batchSize thì xả lô trước, rồi mới xếp hàng</span>
    throw new Error('TODO 5-7: sendBookingEvent');
  }

  flushPartition(partition) {
    <span class="tok-comment">// TODO 8: lấy các bản ghi đang chờ, giữ chỗ số thứ tự cho chúng, rồi làm rỗng hàng đợi</span>
    <span class="tok-comment">// TODO 9: cố tình làm mất ACK một lần ở partition 0 để tự thử; gặp ACK_LOST_IN_FLIGHT thì gửi lại với CÙNG baseSeq và đếm một lần retry</span>
    throw new Error('TODO 8-9: flushPartition');
  }

  close() {
    <span class="tok-comment">// TODO 10: khi dịch vụ dừng, trong hàng đợi còn lại gì?</span>
    throw new Error('TODO 10: close');
  }
}

function main() {
  console.log('[MÔ PHỎNG — không phải Kafka thật]');
  console.log(&#96;=== Mốc dự án 2 — LabFlow Booking Producer (topic=labflow.bookings, 3P, batchSize=&#36;{BATCH_SIZE}B, codec=&#36;{COMPRESSION}) ===&#92;n&#96;);
  const broker = new MiniIdempotentBroker(PARTITIONS);
  const producer = new LabFlowBookingProducer(broker, { batchSize: BATCH_SIZE, codec: COMPRESSION });
  const steps = ['BOOKING_CREATED', 'ROOM_LOCKED', 'PAYMENT_OK', 'BOOKING_CONFIRMED'];
  let clientRejected = 0;

  try {
    producer.sendBookingEvent({ bookingId: '999', roomCode: 'A301', studentCode: 'SE180001', step: 'BOOKING_CREATED' });
  } catch (err) {
    clientRejected++;
    console.log(&#96;[Client chặn key sai chuẩn] &#36;{err.message}&#96;);
  }

  for (let i = 1; i &lt;= 15; i++) {
    const bookingId = &#96;BK-&#36;{String(i).padStart(3, '0')}&#96;;
    for (const step of steps) {
      producer.sendBookingEvent({ bookingId, roomCode: &#96;LAB-A30&#36;{(i % 4) + 1}&#96;, studentCode: &#96;SE180&#36;{String(100 + i)}&#96;, step });
    }
  }
  producer.close();

  let orderBroken = 0;
  const partPerBooking = new Map();
  for (let p = 0; p &lt; PARTITIONS; p++) {
    const log = broker.logs[p];
    const sampleKeys = [...new Set(log.map((r) =&gt; r.key))].slice(0, 4).join(', ');
    console.log(&#96;P&#36;{p}: records=&#36;{log.length}, LEO=&#36;{log.length}, mẫu booking=[&#36;{sampleKeys}]&#96;);
    const lastStepIdx = new Map();
    for (const r of log) {
      if (!partPerBooking.has(r.key)) partPerBooking.set(r.key, new Set());
      partPerBooking.get(r.key).add(p);
      const idx = steps.indexOf(r.step);
      if (idx !== (lastStepIdx.get(r.key) ?? -1) + 1) orderBroken++;
      lastStepIdx.set(r.key, idx);
    }
  }
  let splitBookings = 0;
  for (const s of partPerBooking.values()) if (s.size &gt; 1) splitBookings++;
  const reduction = Number((((broker.rawBytes - broker.wireBytes) / broker.rawBytes) * 100).toFixed(1));
  console.log(&#96;&#92;nKiểm chứng toàn vẹn: tổng ghi=&#36;{broker.logs.reduce((a, b) =&gt; a + b.length, 0)}/60 | chặn key lỗi=&#36;{clientRejected} | đơn tách partition=&#36;{splitBookings}/15 | sai thứ tự=&#36;{orderBroken}&#96;);
  console.log(&#96;Idempotence &amp; mạng: retry rớt ACK=&#36;{producer.retries} | broker chặn trùng=&#36;{broker.dedupCount} | số lô gửi=&#36;{broker.batchesReceived} | thô=&#36;{broker.rawBytes}B -&gt; qua mạng=&#36;{broker.wireBytes}B (giảm &#36;{reduction}%)&#96;);
}
main();</code></pre>
</details>

<p>Viết xong các hàm thì chạy:</p>
<pre><code class="language-bash">node labflow/producer.mjs</code></pre>

<p><strong>Kết quả tham khảo</strong> (lấy từ một lần chạy thật trước đó, Node.js, macOS arm64; dùng để so, số của bạn có thể khác ở chỗ có ghi chú):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 2 — LabFlow Booking Producer (topic=labflow.bookings, 3P, batchSize=2048B, codec=zstd) ===

[Client chặn key sai chuẩn] SerializationException: key sai chuẩn "999" (phải dạng BK-NNN)
P0: records=20, LEO=20, mẫu booking=[BK-007, BK-009, BK-011, BK-012]
P1: records=16, LEO=16, mẫu booking=[BK-001, BK-002, BK-004, BK-010]
P2: records=24, LEO=24, mẫu booking=[BK-003, BK-005, BK-006, BK-008]

Kiểm chứng toàn vẹn: tổng ghi=60/60 | chặn key lỗi=1 | đơn tách partition=0/15 | sai thứ tự=0
Idempotence &amp; mạng: retry rớt ACK=1 | broker chặn trùng=1 | số lô gửi=7 | thô=10133B -&gt; qua mạng=1537B (giảm 84.8%)</div>
<p>Số byte sau nén có thể lệch vài byte khi phiên bản zlib/zstd khác. JSON phải có đúng các trường đó thì tổng byte thô mới khớp.</p>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Gửi lại mà cấp số thứ tự mới. Broker coi đó là lô mới và ghi trùng.</li>
  <li>Thêm bản ghi xong mới kiểm cỡ lô, nên lô vượt quá giới hạn.</li>
  <li>Quên <code>close()</code>. Những bản ghi cuối của mỗi partition không bao giờ rời khỏi tiến trình.</li>
</ul>

<p><em>Vì sao cùng 60 sự kiện mà ở <code>BATCH_SIZE=2048</code> lại in <code>số lô gửi=7</code> &amp; <code>thô=10133B</code>, còn ở <code>BATCH_SIZE=256</code> lại in <code>số lô gửi=61</code> &amp; <code>thô=8191B</code>?</em> Vì bộ mô phỏng cộng <strong>mọi lô đã truyền lên mạng — kể cả 1 lô gửi lại do rớt ACK</strong> — vào cả số lô lẫn tổng byte (gửi lại thật sự tốn băng thông mạng!). Ở <code>BATCH_SIZE=2048</code>, <code>7</code> = <code>6</code> lô gốc + <code>1</code> lô lớn gửi lại trên P0 (~2 KB) nên tổng byte thô đã đẩy ra mạng là <code>10133 B</code>; còn ở <code>BATCH_SIZE=256</code>, <code>61</code> = <code>60</code> lô 1 bản ghi + <code>1</code> lần gửi lại đúng 1 bản ghi (~134 B) nên tổng byte thô là <code>8191 B</code>.</p>

<p><strong>Ba thử thách mở rộng cho người muốn tiến xa hơn:</strong></p>
<ul>
  <li><strong>Thử thách 1 — Chứng minh vực thẳm "nén mà không gom lô":</strong> Chạy <code>labflow/producer.mjs</code> với <code>BATCH_SIZE=256</code> (ép mỗi lô chỉ còn 1 bản ghi) so với mặc định <code>2048</code> để tận mắt thấy mức tiết kiệm của <code>zstd</code> rơi tự do từ <code>84.8%</code> xuống chỉ còn <code>2.6%</code> qua <code>61</code> lô gửi (<code>60</code> lô gốc + <code>1</code> lần gửi lại; <code>thô=8191B</code> so với <code>10133B</code> vì lô gửi lại ở 256 chỉ gồm 1 bản ghi thay vì cả lô lớn ~2 KB).</li>
  <li><strong>Thử thách 2 — Mô phỏng khởi động lại Producer (cấp PID mới):</strong> Sửa bản Mốc 2 của bạn sao cho sau khi <code>BK-001</code> thành công dưới <code>producerId = 2001</code>, một Producer khởi động lại với <code>producerId = 2002</code> gửi lại <code>BK-001</code> — tận mắt thấy Broker chấp nhận ghi trùng và hiểu vì sao ta cần bảng chống trùng ở Consumer trong <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>.</li>
  <li><strong>Thử thách 3 — Diễn tập tắt broker trực tiếp trên cụm 3 nút Docker Compose (từ Lab 1.5):</strong> Trước hết, chạy <code>kafka-topics.sh --bootstrap-server kafka-1:29092 --describe --topic labflow.bookings</code> để xem vai Leader/Follower của <code>kafka-2</code> trên từng partition (vai trò tính theo từng partition, nên với topic 3 partition thì <code>kafka-2</code> có thể đang làm Leader của một partition). Tiếp theo, bắn 20 sự kiện đặt phòng có key với <code>acks=all</code> vào <code>labflow.bookings</code> (<code>RF=3</code>, <code>min.insync.replicas=2</code>) trong lúc tắt 1 broker (<code>docker stop kafka-2</code>; partition nào <code>kafka-2</code> đang làm Leader sẽ bầu Leader mới từ ISR còn lại và Producer tự retry) và xác nhận mất <code>0</code> bản ghi khi <code>ISR = 2 &gt;= 2</code> (quorum KRaft vẫn còn 2/3 nút). <em>Đừng</em> tắt thêm broker thứ hai trên cụm 3 nút gộp <code>broker,controller</code> này để mong thấy lỗi thiếu ISR — mất 2/3 nút combined sẽ vỡ quorum KRaft khiến <code>ISR</code> không cập nhật được và bạn thường chỉ thấy timeout. Thay vào đó, hãy bật lại <code>kafka-2</code> cho đủ 3 broker sống, tạo một topic thử với <code>--replication-factor 3 --config min.insync.replicas=3</code>, rồi tắt <strong>1</strong> broker (<code>docker stop kafka-2</code>): quorum KRaft vẫn sống (2/3), <code>ISR</code> tụt sạch xuống <code>2 &lt; 3</code>, log của Producer hoặc Broker sẽ cho thấy <code>NOT_ENOUGH_REPLICAS</code> và lệnh ghi không được ACK; ngoại lệ cuối cùng ở ứng dụng tuỳ client, có thể là timeout (vì <code>NotEnoughReplicasException</code> thuộc loại thử lại được — Producer Java có thể trả <code>TimeoutException</code> trong callback khi hết <code>delivery.timeout.ms</code>, còn <code>KafkaJS</code> bật <code>idempotent: true</code> mặc định retry gần như vô hạn nên <code>send()</code> có thể treo thay vì ném đúng lỗi đó). Nếu muốn thấy tên lỗi ngay, hãy gửi thử bằng <code>kafka-console-producer.sh</code> với <code>--producer-property acks=all</code> vào topic thử và đọc các dòng <code>WARN</code>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy nguyên văn tệp khởi đầu (Node &gt;= 22.15): <code>node chay/kafka-2-5-lab/01-khoi-dau-lab-2.mjs</code>. Xác nhận dòng đầu là <code>[MÔ PHỎNG — không phải Kafka thật]</code> và cả 4 kiểm tra đều báo <code>FAIL</code> (<code>0/4</code>).</li>
    <li>Chỉ sửa 4 khối <code>TODO</code> trong <code>01-khoi-dau-lab-2.mjs</code> cho tới khi in ra <code>4/4 kiểm tra ĐẠT</code>. Thử cố tình để <code>callbackBlockingMs: 15</code> khi đã bật <code>sendMode: 'async-callback'</code> để thấy Kiểm tra 1 bắt gọn lỗi chặn luồng Sender!</li>
    <li>Hoàn thành producer của bạn rồi chạy <code>node labflow/producer.mjs</code> theo bốn cấu hình để so số byte qua mạng đo thật (lưu ý: số byte nén có thể lệch nhẹ vài byte tuỳ phiên bản <code>zlib</code>/<code>zstd</code>, và số lô/byte thô đã cộng cả 1 lô gửi lại khi rớt ACK): mặc định (<code>COMPRESSION=zstd</code>, <code>BATCH_SIZE=2048</code> → <code>1537 B</code> từ <code>10133 B</code> thô qua <code>7</code> lô, giảm <code>84.8%</code>), <code>COMPRESSION=none</code> (<code>10133 B</code>, giảm <code>0%</code>), <code>COMPRESSION=gzip</code> (<code>1547 B</code>, giảm <code>84.7%</code>), và <code>BATCH_SIZE=256</code> (<code>7975 B</code> từ <code>8191 B</code> thô qua <code>61 = 60 + 1 retry</code> lô, chỉ giảm <code>2.6%</code>).</li>
    <li>Chuyển <code>labflow/producer.mjs</code> sang đề tài dự án cuối khoá bạn đã đăng ký, viết <code>docs/milestone-2-producer-spec.md</code> cùng <code>docs/milestone-2-proof.txt</code>, commit vào kho Git dự án và gắn tag <code>milestone-2</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> tệp <code>01-khoi-dau-lab-2.mjs</code> bạn sửa in <code>TỔNG KẾT LAB 2: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 2 = 10.0)</code>, bạn tự tay thấy mức chênh <code>84.8%</code> vs <code>2.6%</code> trên <code>labflow/producer.mjs</code>, và kho Git dự án của bạn đã có tag <code>milestone-2</code> kèm đủ tệp đặc tả và bằng chứng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Serializer (Bộ tuần tự hoá)</span><span class="v">Thành phần phía client biến đối tượng key và value thành mảng byte thô trước khi chia partition và gửi lên mạng.</span></div>
  <div class="kv"><span class="k">Canonical Partition Key (Khoá partition chuẩn hoá)</span><span class="v">Quy ước định dạng và mã hoá byte thống nhất cho key (ví dụ chuỗi UTF-8 <code>BK-NNN</code>) giữa mọi microservice để cùng thực thể luôn rơi vào cùng partition.</span></div>
  <div class="kv"><span class="k">Hot Partition (Partition nóng / lệch tải)</span><span class="v">Hiện tượng lưu lượng dồn bất thường vào một partition (thường do sentinel key hoặc khách hàng cá voi), gây phình lag cục bộ và làm kẹt consumer.</span></div>
  <div class="kv"><span class="k">Sticky Partitioner (Bộ chia bám dính)</span><span class="v">Chiến lược ở client Java (KIP-480 / KIP-794) dồn các bản ghi không key (<code>key=null</code>) đầy một lô vào một partition rồi mới đổi, giúp giảm số request mạng.</span></div>
  <div class="kv"><span class="k">acks=all (Xác nhận đủ bản sao đồng bộ)</span><span class="v">Chế độ độ bền mặc định từ Kafka 3.0 yêu cầu toàn bộ bản sao trong ISR (tối thiểu <code>min.insync.replicas</code>) xác nhận ghi xong mới trả ACK.</span></div>
  <div class="kv"><span class="k">delivery.timeout.ms (Hạn tổng giao bản ghi)</span><span class="v">Trần thời gian tổng (mặc định 120 giây) bao gồm chờ gom lô, gửi mạng và mọi lần thử lại; bắt buộc <code>&gt;= linger.ms + request.timeout.ms</code>.</span></div>
  <div class="kv"><span class="k">Idempotent Producer (Producer lũy đẳng)</span><span class="v">Chế độ <code>enable.idempotence=true</code> gắn <code>PID + Epoch + Sequence Number</code> theo từng partition để chặn trùng và chặn đảo thứ tự trong một phiên sống của Producer.</span></div>
  <div class="kv"><span class="k">Batch-level Compression (Nén theo lô)</span><span class="v">Nén trọn cả lô nhiều bản ghi (<code>lz4</code>/<code>zstd</code>/<code>gzip</code>) tại Producer và lưu nguyên trạng trên Broker nhờ đặt <code>compression.type=producer</code> ở topic.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một Kafka Producer đạt chuẩn production phải khớp đồng bộ cả bốn tầng của Chương 2: kiểm dữ liệu tại client + tắt êm (2.1), mảng byte key đồng nhất + phòng hot partition (2.2), <code>acks=all</code> + toán timeout hợp lệ (2.3), và idempotence + gom lô + nén đầu-cuối (2.4).</li>
  <li>Không bao giờ mặc định client ngoài Java có sẵn cấu hình Kafka 4.x của Java (<code>acks=all</code>, <code>enable.idempotence=true</code>, <code>linger.ms=5</code>, <code>murmur2</code>) — luôn kiểm tra và khai báo tường minh ở cả Java lẫn Node.js.</li>
  <li>Giữ <code>retries</code> lớn, kiểm soát thời gian thất bại bằng <code>delivery.timeout.ms</code> (nằm gọn dưới ngưỡng cắt cổng biên như ~100–125 giây của Cloudflare), và tuyệt đối không chồng vòng lặp retry tầng ứng dụng lên trên Kafka.</li>
  <li>Nén dữ liệu chỉ thực sự lợi khi có gom lô: phép đo thật bằng <code>node:zlib</code> giảm tới <code>84.8%</code> dung lượng mạng ở <code>BATCH_SIZE=2048</code>, nhưng tụt xuống chỉ còn <code>2.6%</code> khi ép lô 1 bản ghi (<code>BATCH_SIZE=256</code>).</li>
  <li><code>enable.idempotence=true</code> chỉ khử trùng trong một vòng đời Producer, không chặn trùng xuyên lần khởi động lại hay xuyên nhiều pod — bài toán chống trùng đầu-cuối sẽ tiếp nối ở <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Chương 4</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Chương 7</a>.</li>
  <li>Bước tiếp theo: kiểm tra độ vững Chương 2 qua <a href="/courses/kafka/learn?lessonSlug=kafka-2-6-quiz">Bài kiểm tra 2.6</a>, rồi sang phía đọc sổ sự kiện ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Chương 3 — Consumer và Consumer Group</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Producer Configs</span><span class="lc-sub">Tài liệu gốc đầy đủ nhất cho mọi tham số Producer Kafka 4.x (acks, enable.idempotence, delivery.timeout.ms, batch.size, linger.ms, compression.type).</span></span>
</a>
<a class="link-card" href="https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Confluent — Exactly-Once Semantics in Apache Kafka</span><span class="lc-sub">Bài kiến trúc gốc giải thích cơ chế Producer ID, số thứ tự và cửa sổ khử trùng trên Broker.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Tài liệu chính thức cấu hình KafkaTemplate và các tham số spring.kafka.producer.* trong dự án Spring Boot.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation</span><span class="lc-sub">Hướng dẫn chính thức cho Producer Node.js KafkaJS về gom lô bằng mảng messages, DefaultPartitioner murmur2, nén và tắt êm.</span></span>
</a>
<a class="link-card" href="https://github.com/confluentinc/confluent-kafka-javascript" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Confluent Kafka JavaScript Client (librdkafka)</span><span class="lc-sub">Thư viện client Node.js bọc librdkafka do Confluent duy trì, có API tương thích KafkaJS, nén zstd/lz4 native và gom lô nền.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Addressing Cascading Failures</span><span class="lc-sub">Giải thích vì sao chồng nhiều tầng retry gây khuếch đại bão tải và cách dùng giới hạn retry cùng áp lực ngược để bảo vệ hệ thống.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — Chapter 2 quiz|||2.6 — Kiểm tra Chương 2",
      slug: "kafka-2-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 2 về dây chuyền Producer Java/Node.js, Serializer, key và hot partition, acks/retries/delivery.timeout.ms, idempotence (PID/Epoch/Sequence), gom lô và nén.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.6 · Quiz</span>
<h2>Check whether Kafka Producer mechanics from Chapter 2 truly clicked</h2>
<p class="lead">Eight real-world operational scenarios following the exact order of Chapter 2 (Lessons 2.1 through 2.5). Answer from memory in 12 minutes without opening your notes — every missed question pinpoints a Producer mechanism you should lock down before writing consumers and consumer groups in Chapter 3.</p>

<div class="callout ok">
  <p><strong>Target: 7/8.</strong> The two Producer reflexes that prevent the nastiest production incidents and impress backend interviewers: (1) never assuming every client library inherits Java Kafka 4.x defaults (<code>acks=all</code>, <code>enable.idempotence=true</code>, <code>linger.ms=5</code>, <code>delivery.timeout.ms=120000</code>) — Node.js <code>KafkaJS</code> and <code>librdkafka</code> behave differently on batching, retries, idempotence, and partitioning; and (2) knowing the hard boundary of <code>enable.idempotence=true</code> (deduplicates retries only inside one live Producer session, never across a pod restart or an outer application retry loop).</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>I can trace the Producer pipeline and Java vs Node.js threading (2.1):</strong> why Java <code>Callback.onCompletion()</code> runs on the single background Sender I/O thread (blocking DB/HTTP calls inside it stall the entire Producer), why skipping <code>close()</code> drops buffered records in <code>RecordAccumulator</code> (and why KafkaJS <code>disconnect()</code> is not <code>flush()</code>), and why creating a new Producer per HTTP request wastes TCP/metadata handshakes.</li>
  <li><strong>I can distinguish broker byte-blindness and client-side non-retriable errors (2.1):</strong> why the broker stores raw byte arrays without inspecting JSON/int schemas, why <code>SerializationException</code> is thrown synchronously out of Java <code>send()</code> while pre-buffer <code>ApiException</code>s like <code>RecordTooLargeException</code> fail the returned <code>Future</code> and invoke <code>Callback.onCompletion(metadata, ex)</code> on the caller thread with <code>ex != null</code> and empty <code>-1</code> metadata (always check <code>exception != null</code>) — and why neither is ever retried.</li>
  <li><strong>I can design partition keys and diagnose Hot Partitions (2.2):</strong> why hashing operates on serialized bytes (mixing Java <code>LongSerializer</code> with Node.js UTF-8 strings breaks key parity even though KafkaJS 2.x <code>DefaultPartitioner</code> matches Java <code>murmur2</code>), why custom partitioners must use <code>Utils.toPositive()</code> instead of <code>Math.abs(Integer.MIN_VALUE)</code>, why average lag hides a hot partition (always alert on max partition lag), and when <code>key=null</code> vs Key Salting vs a dedicated topic is right.</li>
  <li><strong>I can configure durability and retry budgets safely (2.3):</strong> why <code>acks=0</code> and <code>acks=1</code> ignore <code>min.insync.replicas</code> (which only takes effect with <code>acks=all</code>, so <code>acks=1</code> loses ACKed records if the leader crashes before replication), why <code>retries</code> stays at <code>2147483647</code> while <code>delivery.timeout.ms</code> caps total retry time, why <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code> is enforced at startup (<code>ConfigException</code>), why <code>max.block.ms</code> sits <em>outside</em> <code>delivery.timeout.ms</code>, and why an outer application retry loop creates duplicates and Retry Amplification.</li>
  <li><strong>I can explain <code>enable.idempotence=true</code>, batching, and batch compression (2.4):</strong> how <code>PID + Epoch + Sequence Number</code> and the 5-batch sliding window prevent duplicates and out-of-order writes via <code>OutOfOrderSequenceException</code> up to <code>max.in.flight.requests.per.connection=5</code>, why a process restart gets a new <code>PID</code> (so downstream idempotency is still required), how <code>batch.size</code> OR <code>linger.ms</code> flushes batches, why <code>await send()</code> one-by-one destroys both batching and compression ratios, and why topic <code>compression.type</code> must stay <code>producer</code> to avoid Broker recompression.</li>
  <li><strong>I can handle backpressure and cross-client parity in real services (2.5):</strong> what happens when <code>RecordAccumulator</code> fills <code>buffer.memory</code> (blocks up to <code>max.block.ms</code> then fails with <code>TimeoutException</code>), and which explicit settings Node.js services need when sharing keyed topics with Spring Boot / Java Kafka 4.x producers.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — The two Chapter 2 mistakes that hurt production most.</strong> First, engineers enable <code>enable.idempotence=true</code> and remove downstream deduplication, forgetting that a pod restart assigns a brand-new <code>PID</code> (resetting sequence to 0) and an outer <code>for</code>-loop retry submits fresh sequence numbers — so duplicates still reach the log. Second, teams tune <code>batch.size=65536</code>, <code>linger.ms=20</code>, and <code>compression.type=zstd</code>, yet either call <code>await producer.send({ messages: [one] })</code> / <code>send().get()</code> inside a loop (shrinking every batch to 1 tiny record so <code>zstd</code> savings drop from ~85% to ~15% in Lesson 2.4's simulated compression demo — <code>node:zlib</code>, not a real Kafka cluster) or override topic <code>compression.type=gzip</code> (forcing the Broker to decompress and recompress every batch).</p>
</div>

<h3>Chapter 2 recap map</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 2.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">First Producer (Java &amp; Node.js)</a></span>
    <span class="lz-d">6-step Producer pipeline, byte-blind Serializer, <code>SerializationException</code> vs <code>RecordTooLargeException</code>, Sender I/O thread callback trap, singleton lifecycle &amp; graceful shutdown (Q1–Q2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 2.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Keys &amp; Partitioning</a></span>
    <span class="lz-d">Serialized-byte <code>murmur2</code> parity across Java/Node.js, <code>Utils.toPositive()</code> vs <code>Math.abs(Integer.MIN_VALUE)</code>, Hot Partition / sentinel key <code>"GUEST"</code>, max partition lag &amp; Key Salting trade-offs (Q3–Q4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 2.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">acks, Retries &amp; Durability</a></span>
    <span class="lz-d"><code>acks=0/1/all</code> &amp; <code>min.insync.replicas</code>, <code>retries=2147483647</code> bounded by <code>delivery.timeout.ms</code>, <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code>, <code>max.block.ms</code> outside the budget, and avoiding outer retry loops (Q5–Q6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 2.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Idempotence, Batching &amp; Compression</a></span>
    <span class="lz-d"><code>PID + Epoch + Sequence Number</code>, 5-batch window &amp; <code>OutOfOrderSequenceException</code>, single-session restart limit, <code>batch.size</code> OR <code>linger.ms</code>, <code>await send()</code> loop trap, and topic <code>compression.type=producer</code> (Q6–Q7).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 2.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2 &amp; Milestone 2</a></span>
    <span class="lz-d">Full 4-check Producer audit, Java 4.x vs <code>KafkaJS</code> vs <code>librdkafka</code> defaults, and <code>buffer.memory</code> / <code>max.block.ms</code> backpressure before starting Consumers in <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Lesson 3.1</a> (Q8).</span>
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
      <td>Your Producer mental model is sharp — you can design keys, durability budgets, idempotent retries, and batch compression safely across Java and Node.js.</td>
      <td>Move straight to <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Lesson 3.1 — Your first consumer</a>.</td>
    </tr>
    <tr>
      <td><strong>5–6 / 8</strong></td>
      <td>You grasp the Producer flow, but one or two subtleties (cross-language key bytes, timeout clocks, idempotence boundaries, or batching/compression) still need reinforcement.</td>
      <td>Read the explanation for each missed question carefully, revisit the matching Chapter 2 lesson above, and retake once.</td>
    </tr>
    <tr>
      <td><strong>0–4 / 8</strong></td>
      <td>Several Producer guarantees (key ordering, retry budgets, <code>PID+Seq</code>, or batch compression) have not clicked yet — Consumer offset and rebalance mechanics in Chapter 3 build directly on them.</td>
      <td>Re-run the 4-check starter and your own fixed copy in <a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2</a> and review Lessons 2.1–2.4 before starting Chapter 3.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Producer Configs</span><span class="lc-sub">Authoritative reference for Kafka 4.x producer defaults (acks, enable.idempotence, delivery.timeout.ms, linger.ms, batch.size, buffer.memory, compression.type).</span></span>
</a>
<a class="link-card" href="https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Blog — Exactly-once Semantics Are Possible: Here's How Apache Kafka Does It</span><span class="lc-sub">Classic deep dive into Producer ID (PID), Epoch, per-partition Sequence Numbers, and how Kafka eliminates retry duplicates and reordering.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation</span><span class="lc-sub">Node.js client reference covering DefaultPartitioner (murmur2), messages array batching, retry options, experimental idempotence constraints, and graceful disconnect.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Addressing Cascading Failures</span><span class="lc-sub">Why layered, uncoordinated retries amplify load during partial outages and how time-bounded budgets protect overloaded brokers.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.6 · Kiểm tra</span>
<h2>Kiểm tra xem cơ chế Kafka Producer ở Chương 2 đã thực sự ngấm chưa</h2>
<p class="lead">Tám câu hỏi tình huống vận hành thực tế bám sát đúng thứ tự các bài Chương 2 (Bài 2.1 đến Bài 2.5). Hãy tự làm bằng trí nhớ trong 12 phút mà không mở lại ghi chú — mỗi câu trả lời sai sẽ chỉ đúng cơ chế bên trong Producer (bên gửi sự kiện) cần chốt lại trước khi bước sang viết Consumer và consumer group ở Chương 3.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: 7/8 câu.</strong> Hai phản xạ về Producer giúp bạn né được các sự cố production (môi trường thật) đau đầu nhất và ghi điểm khi phỏng vấn backend: (1) không bao giờ mặc định mọi thư viện client đều kế thừa giá trị mặc định của Java Kafka 4.x (<code>acks=all</code>, <code>enable.idempotence=true</code>, <code>linger.ms=5</code>, <code>delivery.timeout.ms=120000</code>) — <code>KafkaJS</code> và <code>librdkafka</code> trên Node.js hành xử khác hẳn ở gom lô, thử lại, chống trùng và chia partition; và (2) nhớ rõ giới hạn cứng của <code>enable.idempotence=true</code> (chỉ khử trùng các lần thử lại trong đúng một phiên Producer đang sống, không cứu được khi pod khởi động lại hoặc tự bọc vòng lặp retry ở tầng ứng dụng).</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>Tôi lần đúng dây chuyền Producer và khác biệt luồng giữa Java với Node.js (2.1):</strong> vì sao <code>Callback.onCompletion()</code> (hàm gọi lại khi có kết quả) trong Java chạy trên duy nhất một luồng nền Sender I/O (nhét lệnh ghi CSDL/gọi HTTP chặn vào đó sẽ làm nghẽn toàn bộ Producer), vì sao quên gọi <code>close()</code> làm rơi các bản ghi đang nằm trong bộ đệm <code>RecordAccumulator</code> (bộ đệm gom lô — còn <code>disconnect()</code> của KafkaJS không phải <code>flush()</code>), và vì sao tạo mới Producer trong từng HTTP request lại phí kết nối TCP cùng siêu dữ liệu cụm thay vì dùng một thực thể singleton (dùng chung duy nhất).</li>
  <li><strong>Tôi phân biệt được broker mù kiểu dữ liệu và hai nhóm lỗi không thử lại tại client (2.1):</strong> vì sao broker (máy chủ Kafka) chỉ lưu mảng byte thô mà không kiểm JSON/số nguyên, vì sao <code>SerializationException</code> (lỗi tuần tự hoá) bị ném đồng bộ ngay khỏi <code>send()</code> của Java trong khi các <code>ApiException</code> trước bộ đệm như <code>RecordTooLargeException</code> (bản ghi quá cỡ) đánh hỏng <code>Future</code> trả về và gọi <code>Callback.onCompletion(metadata, ex)</code> trên luồng gọi với <code>ex != null</code> cùng metadata rỗng giá trị <code>-1</code> (luôn kiểm <code>exception != null</code>) — và cả hai đều không bao giờ được thử lại.</li>
  <li><strong>Tôi thiết kế được partition key và chẩn đoán Hot Partition (2.2):</strong> vì sao bộ chia băm trên <em>mảng byte đã tuần tự hoá</em> (trộn <code>LongSerializer</code> bên Java với chuỗi UTF-8 bên Node.js sẽ phá vỡ khớp partition dù <code>DefaultPartitioner</code> của KafkaJS 2.x dùng cùng thuật toán <code>murmur2</code> với Java), vì sao Custom Partitioner (bộ chia tự viết) phải dùng <code>Utils.toPositive()</code> thay vì <code>Math.abs(Integer.MIN_VALUE)</code>, vì sao lag trung bình che giấu Hot Partition (partition nóng — luôn cảnh báo theo max partition lag), và khi nào chọn <code>key=null</code>, Key Salting (rắc muối vào key) hay tách topic riêng.</li>
  <li><strong>Tôi cấu hình an toàn độ bền và ngân sách thử lại (2.3):</strong> vì sao <code>acks=0</code> và <code>acks=1</code> bỏ qua hoàn toàn <code>min.insync.replicas</code> (số bản sao đồng bộ tối thiểu — chỉ có tác dụng với <code>acks=all</code>, nên <code>acks=1</code> làm mất bản ghi đã ACK khi leader chết trước lúc nhân bản), vì sao giữ nguyên <code>retries=2147483647</code> và khống chế tổng thời gian bằng <code>delivery.timeout.ms</code> (hạn chót giao hàng), vì sao bất đẳng thức <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code> bị kiểm ngay lúc khởi tạo (<code>ConfigException</code>), vì sao <code>max.block.ms</code> nằm <em>ngoài</em> <code>delivery.timeout.ms</code>, và vì sao tự bọc vòng lặp thử lại ở ứng dụng lại đẻ bản ghi trùng và gây Retry Amplification (khuếch đại thử lại).</li>
  <li><strong>Tôi giải thích được <code>enable.idempotence=true</code>, gom lô và nén theo lô (2.4):</strong> cách <code>PID + Epoch + Sequence Number</code> (mã Producer + thế hệ + số thứ tự) cùng cửa sổ trượt 5 lô chặn trùng và chặn đảo thứ tự qua <code>OutOfOrderSequenceException</code> với <code>max.in.flight.requests.per.connection=5</code>, vì sao khởi động lại tiến trình sẽ nhận <code>PID</code> mới (nên phía Consumer vẫn bắt buộc chống trùng), cách quy tắc HOẶC giữa <code>batch.size</code> (cỡ lô) và <code>linger.ms</code> (thời gian nán chờ gom lô) đẩy lô đi, vì sao <code>await send()</code> từng bản ghi trong vòng lặp phá nát cả gom lô lẫn tỉ lệ nén, và vì sao cấp topic phải giữ <code>compression.type=producer</code> để tránh Broker phải nén lại.</li>
  <li><strong>Tôi xử lý được áp lực ngược và đồng bộ mặc định giữa các client thật (2.5):</strong> chuyện gì xảy ra khi <code>RecordAccumulator</code> làm đầy <code>buffer.memory</code> (bộ nhớ đệm — chặn luồng gọi tối đa <code>max.block.ms</code> rồi báo lỗi <code>TimeoutException</code>), và các tham số bắt buộc phải khai báo rõ trên Node.js khi dùng chung topic có key với dịch vụ Spring Boot / Java Kafka 4.x.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Hai sai lầm Chương 2 hay gây sự cố thật nhất.</strong> Thứ nhất, nhiều kỹ sư bật <code>enable.idempotence=true</code> rồi bỏ luôn chống trùng ở phía Consumer, quên mất rằng khi pod khởi động lại nó nhận một <code>PID</code> hoàn toàn mới (đưa số thứ tự về 0) và vòng lặp <code>for</code> thử lại ở tầng ứng dụng cấp số thứ tự mới — nên bản ghi trùng vẫn lọt vào log. Thứ hai, nhiều đội tinh chỉnh <code>batch.size=65536</code>, <code>linger.ms=20</code> và <code>compression.type=zstd</code> nhưng lại viết <code>await producer.send({ messages: [one] })</code> hoặc <code>send().get()</code> bên trong vòng lặp (ép mỗi lô chỉ còn đúng 1 bản ghi nhỏ khiến tỉ lệ giảm của <code>zstd</code> tụt từ ~85% xuống chỉ còn ~15% trong demo mô phỏng bài 2.4 — nén bằng <code>node:zlib</code>, không phải cụm Kafka thật) hoặc đặt đè <code>compression.type=gzip</code> trên topic (bắt Broker phải giải nén và nén lại mọi lô, đốt CPU).</p>
</div>

<h3>Ôn nhanh mạch Chương 2</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 2.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-2-1-producer-co-ban">Producer đầu tiên (Java &amp; Node.js)</a></span>
    <span class="lz-d">Dây chuyền Producer 6 bước, Serializer mù kiểu byte, <code>SerializationException</code> vs <code>RecordTooLargeException</code>, bẫy chặn luồng Sender trong Callback, vòng đời singleton &amp; tắt êm (Câu 1–2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 2.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Key &amp; Cách chia partition</a></span>
    <span class="lz-d">Khớp mảng byte <code>murmur2</code> giữa Java/Node.js, <code>Utils.toPositive()</code> vs <code>Math.abs(Integer.MIN_VALUE)</code>, Hot Partition / sentinel key (khoá giữ chỗ dùng chung) <code>"GUEST"</code>, max partition lag &amp; đánh đổi Key Salting (Câu 3–4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 2.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">acks, Thử lại &amp; Độ bền</a></span>
    <span class="lz-d"><code>acks=0/1/all</code> &amp; <code>min.insync.replicas</code>, giữ <code>retries=2147483647</code> và khống chế bằng <code>delivery.timeout.ms</code>, bất đẳng thức <code>delivery.timeout.ms &gt;= linger.ms + request.timeout.ms</code>, <code>max.block.ms</code> nằm ngoài ngân sách và tránh chồng retry ứng dụng (Câu 5–6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 2.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Idempotent, Gom lô &amp; Nén</a></span>
    <span class="lz-d"><code>PID + Epoch + Sequence Number</code>, cửa sổ trượt 5 lô &amp; <code>OutOfOrderSequenceException</code>, giới hạn một phiên khi restart, quy tắc HOẶC <code>batch.size</code> / <code>linger.ms</code>, bẫy vòng lặp <code>await send()</code> và <code>compression.type=producer</code> (Câu 6–7).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 2.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2 &amp; Mốc dự án 2</a></span>
    <span class="lz-d">Kiểm toán Producer 4 khâu, khác biệt mặc định Java 4.x vs <code>KafkaJS</code> vs <code>librdkafka</code>, và áp lực ngược <code>buffer.memory</code> / <code>max.block.ms</code> trước khi bước sang Consumer ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1</a> (Câu 8).</span>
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
      <td>Bức tranh bên trong Producer của bạn đã rất sắc — bạn tự thiết kế được partition key, ngân sách độ bền, thử lại idempotent và gom lô nén an toàn trên cả Java lẫn Node.js.</td>
      <td>Chuyển thẳng sang <a href="/courses/kafka/learn?lessonSlug=kafka-3-1-consumer-co-ban">Bài 3.1 — Consumer đầu tiên</a>.</td>
    </tr>
    <tr>
      <td><strong>5–6 / 8</strong></td>
      <td>Nắm được mạch chính của Producer, nhưng còn một hai điểm tinh tế (mảng byte key liên ngôn ngữ, các đồng hồ timeout, ranh giới idempotence hoặc gom lô/nén) chưa thật chắc.</td>
      <td>Đọc kỹ giải thích của từng câu làm sai, xem lại đúng bài Chương 2 tương ứng phía trên rồi làm lại một lượt.</td>
    </tr>
    <tr>
      <td><strong>0–4 / 8</strong></td>
      <td>Một số đảm bảo quan trọng phía Producer (thứ tự theo key, ngân sách retry, <code>PID+Seq</code> hoặc nén theo lô) chưa liền mạch — phần offset và rebalance của Consumer ở Chương 3 dựa thẳng vào chúng.</td>
      <td>Chạy lại mã khởi đầu 4 kiểm tra và bản bạn đã sửa ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-5-lab">Lab 2</a>, ôn kỹ Bài 2.1–2.4 trước khi bước sang Chương 3.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Bảng cấu hình Producer</span><span class="lc-sub">Nguồn chuẩn kiểm chứng mặc định Producer trên Kafka 4.x (acks, enable.idempotence, delivery.timeout.ms, linger.ms, batch.size, buffer.memory, compression.type).</span></span>
</a>
<a class="link-card" href="https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Blog — Cách Apache Kafka hiện thực Exactly-once Semantics</span><span class="lc-sub">Bài giải thích kinh điển về Producer ID (PID), Epoch, Sequence Number theo partition và cách Kafka chặn trùng cùng đảo thứ tự khi thử lại.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức KafkaJS</span><span class="lc-sub">Tham chiếu client Node.js về DefaultPartitioner (murmur2), gom lô qua mảng messages, cấu hình retry, ràng buộc idempotent thử nghiệm và tắt êm disconnect.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Xử lý lỗi sập dây chuyền (Cascading Failures)</span><span class="lc-sub">Giải thích vì sao thử lại chồng nhiều tầng khuếch đại tải lên cụm đang nghẽn và cách đặt ngân sách thời gian để bảo vệ broker.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In LabFlow's Java KafkaProducer service, a developer switches from producer.send(rec).get() to async producer.send(rec, callback), runs a blocking 15 ms PostgreSQL UPDATE inside Callback.onCompletion(), and forgets to call producer.close() on SIGTERM. Meanwhile, a Node.js (KafkaJS) teammate creates a new kafka.producer() and runs connect()/send()/disconnect() inside every Express POST /bookings handler. What goes wrong in BOTH services, and what is the right fix?|||Trong dịch vụ Java KafkaProducer của LabFlow, một lập trình viên chuyển từ producer.send(rec).get() sang bất đồng bộ producer.send(rec, callback), đặt câu lệnh UPDATE PostgreSQL chặn 15 ms bên trong Callback.onCompletion() và quên gọi producer.close() khi nhận SIGTERM. Cùng lúc, một đồng đội Node.js (KafkaJS) tạo mới kafka.producer() rồi gọi connect()/send()/disconnect() ngay trong mỗi route Express POST /bookings. Cả hai dịch vụ hỏng ở đâu, và cách sửa đúng là gì?",
            "options": [
              "Java spawns a separate worker thread per callback so the 15 ms DB call is harmless, while KafkaJS requires a fresh producer per HTTP request because a shared instance is not safe under concurrent traffic|||Java tạo một luồng riêng cho từng callback nên lệnh DB 15 ms hoàn toàn vô hại, còn KafkaJS bắt buộc tạo producer mới cho mỗi HTTP request vì dùng chung một thực thể sẽ xung đột khi có tải đồng thời",
              "Java's Callback runs on the single Sender I/O thread (blocking DB stalls all sends) and skipping close() drops buffered batches; KafkaJS must reuse a singleton producer and drain in-flight sends before disconnect()|||Callback của Java chạy trên luồng nền Sender I/O duy nhất (gọi DB chặn làm nghẽn cả Producer) và bỏ close() làm rơi lô đệm; KafkaJS cần dùng producer singleton và chờ hết các send() đang bay trước disconnect()",
              "Skipping producer.close() only leaves a harmless socket open because send() flushes directly to broker disk on return, while KafkaJS disconnect() automatically acts as flush() for every pending send Promise|||Bỏ qua producer.close() chỉ để hở một socket vô hại vì send() đã đẩy thẳng lên đĩa broker trước khi trả về, còn disconnect() của KafkaJS tự đóng vai trò flush() chờ mọi Promise send() đang treo hoàn tất",
              "Callback.onCompletion() runs synchronously on the HTTP caller thread in Java so the DB call only slows one request, while KafkaJS connect() reuses a process-wide broker metadata and TCP socket cache|||Callback.onCompletion() chạy đồng bộ trên luồng HTTP của Java nên lệnh DB chỉ làm chậm một người dùng, còn connect() của KafkaJS tự tái sử dụng bộ đệm metadata và kết nối TCP toàn tiến trình"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: in Java KafkaProducer, broker-response callbacks execute on the single background network thread (kafka-producer-network-thread), so blocking I/O inside Callback.onCompletion() stalls sending and ACK handling across all partitions — offload heavy work to another executor/thread pool instead. Also, send() places records into RecordAccumulator asynchronously, so skipping close() (or flush() + close()) on SIGTERM drops unsent batches in RAM. In Node.js, creating/connecting a KafkaJS producer per HTTP request pays TCP and cluster metadata overhead on every request; reuse one long-lived singleton producer, stop accepting new requests on SIGTERM, await all tracked in-flight send() promises (since disconnect() is not flush()), and then disconnect(). A is the most tempting trap because developers often assume callbacks run on an unbounded thread pool and think per-request clients are safer.|||B đúng: trong Java KafkaProducer, các callback nhận phản hồi từ broker chạy trên duy nhất một luồng mạng nền (kafka-producer-network-thread), nên nhét tác vụ I/O chặn vào Callback.onCompletion() sẽ bóp nghẹt việc gửi lô và nhận ACK trên mọi partition — cần đẩy việc nặng sang thread pool riêng. Ngoài ra, send() mới đưa bản ghi vào bộ đệm RecordAccumulator nên quên gọi close() (hoặc flush() + close()) khi nhận SIGTERM sẽ làm rơi các lô đang nằm trong RAM. Bên Node.js, tạo và connect() KafkaJS producer cho từng HTTP request phải trả giá bắt tay TCP và tải metadata ở mọi request; chuẩn là giữ một producer singleton suốt vòng đời app, khi nhận SIGTERM thì ngừng nhận request mới, await toàn bộ các Promise send() đang bay (vì disconnect() không phải flush()) rồi mới disconnect(). A là bẫy dễ chọn nhất vì nhiều người tưởng callback chạy trên một thread pool riêng và sợ dùng chung producer sẽ mất an toàn."
          },
          {
            "question": "A LabFlow Java KafkaProducer uses StringSerializer for keys and a JSON serializer for values, with max.request.size set to 1 MiB. Three events occur: (1) Event A fails JSON serialization (SerializationException), (2) Event B serializes to 1.5 MiB (RecordTooLargeException), and (3) a Node.js producer encodes a booking ID as 4-byte binary Int32BE while a Java consumer reads the topic with StringDeserializer. How do the Producer and Broker handle these three cases?|||Một Java KafkaProducer của LabFlow dùng StringSerializer cho key và bộ tuần tự hoá JSON cho value, với max.request.size đặt ở mức 1 MiB. Ba tình huống xảy ra: (1) Sự kiện A lỗi chuyển đổi JSON (SerializationException), (2) Sự kiện B sau khi chuyển byte nặng 1,5 MiB (RecordTooLargeException), và (3) một producer Node.js ghi mã số dạng nhị phân 4 byte Int32BE trong khi consumer Java đọc topic bằng StringDeserializer. Producer và Broker xử lý ba trường hợp này thế nào?",
            "options": [
              "The Producer retries both (1) and (2) up to delivery.timeout.ms in case the broker config refreshes, and in (3) the broker validates UTF-8 types on ingest and rejects the raw Int32BE bytes before appending|||Producer thử lại cả (1) lẫn (2) cho tới hết delivery.timeout.ms phòng khi cấu hình broker cập nhật, còn ở (3) broker tự kiểm kiểu UTF-8 khi nhận và từ chối mảng byte Int32BE trước khi ghi vào log",
              "In (1) and (2) the Producer auto-splits Event B into 512 KiB chunks and skips Event A silently to keep the batch moving, while in (3) StringDeserializer detects Int32BE headers and parses the integer back cleanly|||Ở (1) và (2) Producer tự cắt nhỏ Sự kiện B thành các mảnh 512 KiB và lặng lẽ bỏ qua Sự kiện A để lô chạy tiếp, còn ở (3) StringDeserializer tự nhận diện header Int32BE và chuyển lại thành số nguyên",
              "Both (1) and (2) are thrown synchronously straight out of send() so Callback never fires for either error, and in (3) the broker uses topic metadata to auto-convert Int32BE bytes into a valid UTF-8 string|||Cả (1) và (2) đều bị ném đồng bộ thẳng ra khỏi send() nên Callback không bao giờ chạy cho cả hai lỗi, còn ở (3) broker dựa vào metadata topic để tự đổi mảng byte Int32BE thành chuỗi UTF-8 hợp lệ",
              "Neither (1) nor (2) is retried: Java send() throws SerializationException synchronously while RecordTooLargeException fails Future/Callback on the caller thread; the byte-blind broker stores (3) so Java reads garbage text|||Cả (1) và (2) đều không thử lại: Java send() ném đồng bộ SerializationException còn RecordTooLargeException đánh hỏng Future/Callback trên luồng gọi; broker mù kiểu vẫn lưu (3) khiến Java đọc ra chuỗi rác"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: SerializationException and RecordTooLargeException are both non-retriable client-side errors — retrying identical bytes will fail forever, so the Producer never sends them to the broker. In Java KafkaProducer specifically, SerializationException is thrown synchronously directly from send() (Callback never runs), whereas pre-buffer ApiExceptions such as RecordTooLargeException return a failed Future and invoke Callback.onCompletion(metadata, ex) on the caller thread with ex != null and an empty RecordMetadata whose fields (partition/offset/timestamp) are -1 — so always check exception != null rather than metadata == null. For (3), a Kafka broker is completely type-blind — it stores raw byte arrays without knowing whether bytes came from Int32BE, JSON, or Avro — so it accepts the 4 binary bytes and the Java StringDeserializer silently decodes corrupted characters. C is the most tempting distractor because people assume RecordTooLargeException behaves identically to SerializationException or expect Kafka brokers to know payload data types.|||D đúng: SerializationException và RecordTooLargeException đều là lỗi không thử lại được (non-retriable) ngay tại client — gửi lại đúng mảng byte đó bao nhiêu lần vẫn hỏng nên Producer không gửi lên broker. Riêng trong Java KafkaProducer, SerializationException bị ném đồng bộ ngay khỏi send() (Callback không chạy), còn các ApiException trước bộ đệm như RecordTooLargeException trả về một Future lỗi và gọi Callback.onCompletion(metadata, ex) ngay trên luồng gọi với ex != null và metadata rỗng chỉ chứa giá trị -1 (partition/offset/timestamp = -1) — nên luôn kiểm exception != null thay vì metadata == null. Ở (3), broker Kafka hoàn toàn mù kiểu dữ liệu — nó chỉ lưu mảng byte thô mà không biết đó là Int32BE, JSON hay Avro — nên vẫn ghi 4 byte nhị phân đó và StringDeserializer của Java âm thầm đọc thành chuỗi ký tự rác. C là phương án nhiễu dễ chọn nhất vì nhiều người tưởng RecordTooLargeException ném đồng bộ y hệt SerializationException hoặc nghĩ broker tự hiểu kiểu dữ liệu."
          },
          {
            "question": "Topic labflow.orders has 6 partitions. Order Service (Spring Boot / Java) publishes ORDER_CREATED using LongSerializer on orderId = 1001L, while Payment Service (Node.js / KafkaJS with DefaultPartitioner) publishes ORDER_PAID with UTF-8 string key '1001'. Separately, another Java developer writes a Custom Partitioner using Math.abs(key.hashCode()) % numPartitions instead of Kafka's Utils.toPositive(Utils.murmur2(keyBytes)) % numPartitions. What fails in BOTH situations?|||Topic labflow.orders có 6 partition. Order Service (Spring Boot / Java) gửi ORDER_CREATED bằng LongSerializer cho orderId = 1001L, còn Payment Service (Node.js / KafkaJS dùng DefaultPartitioner) gửi ORDER_PAID với key chuỗi UTF-8 '1001'. Ở một dịch vụ khác, một lập trình viên Java tự viết Custom Partitioner dùng Math.abs(key.hashCode()) % numPartitions thay vì Utils.toPositive(Utils.murmur2(keyBytes)) % numPartitions của Kafka. Cả hai chỗ hỏng ở điểm nào?",
            "options": [
              "Partitioners hash serialized raw bytes (8-byte 1001L differs from 4-byte UTF-8 '1001'), splitting the same order across partitions; and Math.abs(Integer.MIN_VALUE) stays negative in Java, risking a negative partition index|||Bộ chia băm trên mảng byte đã tuần tự hoá (8 byte 1001L khác 4 byte UTF-8 '1001') khiến cùng một đơn tách hai partition; còn Math.abs(Integer.MIN_VALUE) trong Java vẫn ra âm, dễ gây chỉ số partition âm",
              "KafkaJS 2.x DefaultPartitioner uses CRC32 instead of murmur2 so it can never match Java even with identical UTF-8 string keys; meanwhile Math.abs() in Java is guaranteed non-negative for every 32-bit int value|||DefaultPartitioner của KafkaJS 2.x dùng CRC32 thay vì murmur2 nên không bao giờ khớp Java dù gửi cùng chuỗi UTF-8; trong khi Math.abs() trong Java luôn đảm bảo trả về số không âm với mọi số nguyên 32-bit",
              "Kafka normalizes numeric keys like 1001L and '1001' into the same canonical UTF-8 string before hashing so order stays intact, while Math.abs(key.hashCode()) % numPartitions only runs slower than murmur2 without any bug|||Kafka tự chuẩn hoá khoá dạng số như 1001L và '1001' về cùng chuỗi UTF-8 chuẩn trước khi băm nên thứ tự đơn vẫn giữ nguyên, còn Math.abs(key.hashCode()) % numPartitions chỉ chậm hơn murmur2 chứ không sai logic",
              "LongSerializer and UTF-8 '1001' always map to the same partition whenever numPartitions is even; the real problem is that Custom Partitioners are ignored by Kafka whenever a ProducerRecord already carries a non-null key|||LongSerializer và chuỗi UTF-8 '1001' luôn rơi vào cùng partition miễn numPartitions là số chẵn; lỗi thực sự là Custom Partitioner bị Kafka bỏ qua mỗi khi ProducerRecord đã mang một key khác null"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Kafka's default partitioner hashes the serialized key byte array, NOT the logical value. Even though KafkaJS 2.x DefaultPartitioner uses murmur2 compatible with Java's default partitioner for keyed records, Java LongSerializer produces 8 big-endian binary bytes for 1001L while UTF-8 '1001' produces 4 ASCII bytes — completely different byte inputs produce different murmur2 hashes, splitting ORDER_CREATED and ORDER_PAID across partitions and breaking per-order ordering (standardize on UTF-8 string keys like 'ORD-1001' across all services). In the Custom Partitioner, Java's Math.abs(Integer.MIN_VALUE) overflows 32-bit two's-complement int and returns -2147483648 (still negative!), so Math.abs(h) % 6 yields -2 and crashes; Kafka avoids this with Utils.toPositive(h) (masking the sign bit via & 0x7fffffff). B is the most tempting distractor because people confuse KafkaJS 2.x DefaultPartitioner (which DOES match Java murmur2 for keyed records) with librdkafka's default consistent_random (CRC32) or LegacyPartitioner.|||A đúng: bộ chia partition mặc định của Kafka băm trên mảng byte đã tuần tự hoá chứ KHÔNG băm giá trị logic. Dù DefaultPartitioner của KafkaJS 2.x dùng murmur2 tương thích với client Java cho bản ghi có key, LongSerializer bên Java xuất ra 8 byte nhị phân big-endian cho 1001L trong khi chuỗi UTF-8 '1001' là 4 byte ASCII — mảng byte khác nhau nên mã băm murmur2 khác nhau, làm ORDER_CREATED và ORDER_PAID rơi vào hai partition khác nhau và vỡ thứ tự đơn (cần thống nhất key chuỗi UTF-8 như 'ORD-1001' ở mọi dịch vụ). Với Custom Partitioner, Math.abs(Integer.MIN_VALUE) trong Java bị tràn số nguyên bù 2 32-bit và vẫn trả về -2147483648 (số âm!), khiến Math.abs(h) % 6 ra -2 và văng lỗi; Kafka né bẫy này bằng Utils.toPositive(h) (xóa bit dấu bằng & 0x7fffffff). B là bẫy dễ chọn nhất vì nhiều người nhầm giữa DefaultPartitioner của KafkaJS 2.x (vốn KHỚP murmur2 của Java khi có key) với mặc định consistent_random (CRC32) của librdkafka hoặc LegacyPartitioner cũ."
          },
          {
            "question": "A non-compacted 6-partition topic labflow.events has 6 consumers (total capacity 240 msg/s = 40 msg/s per consumer). Incoming traffic is only 200 msg/s total, yet regular users face severe delays: P0..P4 have lag ~0 while P5's lag climbs past 500 because anonymous events use the sentinel key 'GUEST' and a flash-sale merchant 'SHOP-FLASH' sends half the orders on one key. A teammate suggests: (1) replacing 'GUEST' (no ordering needed) with key = null, and (2) salting 'SHOP-FLASH' into 'SHOP-FLASH#0..3' even though downstream requires strict per-shop sequential order. Which assessment is right?|||Một topic không bật compaction labflow.events có 6 partition và 6 consumer (tổng năng lực 240 tin/giây = 40 tin/giây mỗi consumer). Tải thực tế chỉ 200 tin/giây nhưng người dùng thường vẫn bị trễ nặng: P0..P4 có lag ~0 trong khi lag của P5 vượt quá 500 vì sự kiện khách vãng lai cùng gắn sentinel key 'GUEST' và một shop flash sale 'SHOP-FLASH' dồn nửa lượng đơn vào một key. Một đồng đội đề xuất: (1) đổi 'GUEST' (không cần thứ tự) thành key = null, và (2) rắc muối (salting) 'SHOP-FLASH' thành 'SHOP-FLASH#0..3' dù hệ thống phía sau yêu cầu giữ đúng thứ tự tuần tự cho từng shop. Nhận định nào đúng?",
            "options": [
              "Both suggestions work without trade-offs: key = null spreads 'GUEST' across all 6 partitions, and salting 'SHOP-FLASH#0..3' still preserves strict per-shop ordering because Kafka consumers automatically re-sort across partitions by timestamp|||Cả hai đề xuất đều không có đánh đổi: key = null rải 'GUEST' ra cả 6 partition, còn rắc muối 'SHOP-FLASH#0..3' vẫn giữ chặt thứ tự theo shop vì consumer Kafka tự động sắp xếp lại liên partition theo timestamp",
              "Neither suggestion helps: Kafka rejects key = null on every topic by default regardless of cleanup.policy, and average lag across the 6 partitions stays under 100 so adding a 7th consumer to the group will immediately drain P5|||Cả hai đề xuất đều vô ích: Kafka mặc định từ chối key = null trên mọi topic bất kể cleanup.policy, còn lag trung bình 6 partition chưa tới 100 nên chỉ cần thêm consumer thứ 7 vào nhóm là P5 lập tức hết nghẽn",
              "(1) is safe on a delete topic (key = null spreads 'GUEST'), but (2) breaks per-shop order; keep the key, move it to a dedicated topic/consumer with higher per-partition throughput (faster processing, batch DB writes), alert on max partition lag|||(1) ổn trên topic không compaction (key=null rải 'GUEST'), nhưng (2) phá thứ tự theo shop; giữ nguyên key, tách sang topic/consumer riêng có thông lượng 1 partition đủ cao (xử lý nhanh, ghi DB theo lô), cảnh báo max partition lag",
              "(2) preserves strict per-shop order as long as all 4 salted keys belong to the same consumer group, while (1) makes skew worse because Java's Sticky Partitioner pins every key = null record permanently to Partition 0|||(2) vẫn giữ chặt thứ tự theo shop miễn cả 4 key đã rắc muối nằm chung một consumer group, còn (1) làm lệch tải nặng thêm vì Sticky Partitioner của Java ghim vĩnh viễn mọi bản ghi key = null vào duy nhất Partition 0"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: this is a classic Hot Partition (Data Skew) where 1 partition exceeds its single-consumer capacity (40 msg/s) even though total cluster load (200 msg/s) is below cluster capacity (240 msg/s) — and average lag hides the bottleneck, so production alerts must track max partition lag. Replacing sentinel key 'GUEST' with key = null on a non-compacted topic (cleanup.policy=delete) safely spreads load across all 6 partitions (via Sticky Partitioner in Java or round-robin in KafkaJS) because anonymous clicks need no ordering. However, Key Salting ('SHOP-FLASH#0..3') distributes one shop's events across 4 partitions, which BREAKS strict per-shop sequential ordering unless downstream explicitly re-aggregates/re-orders. Because strict per-shop order is required, you must keep the shop key (all events of SHOP-FLASH stay on one partition); note that moving SHOP-FLASH to a dedicated topic alone does NOT make that shop faster — it only isolates other shops (bulkhead) while SHOP-FLASH still sits on a single key/partition and will still build lag past 40 msg/s unless its dedicated consumer raises single-partition throughput (faster processing, batch DB writes, offloading slow work). Switching to a finer key like orderId also splits a shop across partitions and is ONLY usable if the business changes its requirement from per-shop order to per-order order. A is the most tempting trap because developers forget Kafka never re-sorts records across partitions automatically, and B fails twice (compacted topics reject null keys, not delete topics, and a 7th consumer sits idle when there are only 6 partitions).|||C đúng: đây là tình huống Hot Partition (Data Skew — lệch tải partition) kinh điển khi 1 partition vượt năng lực của duy nhất 1 consumer phụ trách nó (40 tin/giây) dù tổng tải toàn cụm (200 tin/giây) vẫn nhỏ hơn tổng năng lực (240 tin/giây) — và lag trung bình che khuất điểm nghẽn nên cảnh báo production phải theo dõi max partition lag. Đổi sentinel key 'GUEST' thành key = null trên topic không bật compaction (cleanup.policy=delete) giải quyết an toàn vì sự kiện vãng lai không cần thứ tự (Java dùng Sticky Partitioner còn KafkaJS xoay vòng để rải cả 6 partition). Ngược lại, Key Salting ('SHOP-FLASH#0..3') tách sự kiện của cùng một shop ra 4 partition nên PHÁ VỠ thứ tự tuần tự theo shop trừ khi phía đọc tự gộp/sắp xếp lại. Khi nghiệp vụ bắt buộc giữ đúng thứ tự theo shop, bạn phải giữ nguyên key theo shop (mọi sự kiện của SHOP-FLASH vẫn nằm trên một partition); lưu ý tách sang topic riêng KHÔNG tự làm shop đó nhanh hơn — nó chỉ cô lập (bulkhead) để các shop khác không bị vạ lây, còn bản thân SHOP-FLASH vẫn nằm trên một key/partition nên vượt 40 tin/giây lag vẫn tăng trừ khi consumer chuyên trách của nó đạt thông lượng một partition đủ cao (xử lý nhanh hơn, ghi DB theo lô, tách việc chậm). Dùng key mịn hơn như orderId cũng tách một shop ra nhiều partition và CHỈ dùng được nếu nghiệp vụ đổi yêu cầu từ thứ tự theo shop sang thứ tự theo đơn. A là bẫy hấp dẫn nhất vì nhiều người tưởng consumer tự ghép sắp xếp liên partition theo timestamp, còn B sai cả hai vế (chỉ topic compact mới chặn key = null, và thêm consumer thứ 7 cho topic 6 partition thì consumer thứ 7 ngồi chơi)."
          },
          {
            "question": "A Spring Boot service writes payment events to a 3-broker topic (RF=3, min.insync.replicas=2). An engineer overrides acks=1 (leaving enable.idempotence unset), sets retries=2, delivery.timeout.ms=10000, request.timeout.ms=10000, linger.ms=500, and wraps producer.send() in a 3-attempt application for-loop. Startup throws ConfigException; after raising delivery.timeout.ms, a sudden leader crash permanently loses ACKed records despite min.insync.replicas=2, a 1.5 s leader election drops writes, and during broker stalls the API blocks longer than delivery.timeout.ms while multiplying broker load. Why did ALL of these happen?|||Một dịch vụ Spring Boot ghi sự kiện thanh toán vào topic trên 3 broker (RF=3, min.insync.replicas=2). Một kỹ sư đặt đè acks=1 (để trống enable.idempotence), đặt retries=2, delivery.timeout.ms=10000, request.timeout.ms=10000, linger.ms=500 và bọc producer.send() trong vòng lặp for ứng dụng thử lại 3 lần. Lúc khởi động, Producer ném ConfigException; sau khi nâng delivery.timeout.ms, một lần leader chết đột ngột làm mất vĩnh viễn bản ghi đã ACK dù có min.insync.replicas=2, đợt bầu leader 1,5 giây vẫn hỏng ghi, còn khi broker đơ thì API treo lâu hơn delivery.timeout.ms và nhân tải lên broker. Vì sao TẤT CẢ đều xảy ra?",
            "options": [
              "acks=1 ignores min.insync.replicas (only acks=all enforces it) so leader crash loses ACKed data; 10000 < 500+10000 throws ConfigException; retries=2 quits early; max.block.ms sits outside delivery.timeout.ms and outer retries duplicate/amplify|||acks=1 bỏ qua min.insync.replicas (chỉ acks=all mới áp) nên leader chết là mất tin đã ACK; 10000 < 500+10000 ném ConfigException; retries=2 bỏ sớm; max.block.ms nằm ngoài delivery.timeout.ms và retry ứng dụng gây trùng/khuếch đại tải",
              "min.insync.replicas=2 still guards acks=1 writes so data loss only came from retries=2; ConfigException happened because retries accepts only 0 or 5; max.block.ms is inside delivery.timeout.ms and idempotence deduplicates outer application loops|||min.insync.replicas=2 vẫn bảo vệ lượt ghi acks=1 nên mất tin chỉ do retries=2; ConfigException xảy ra vì retries chỉ nhận 0 hoặc 5; max.block.ms nằm trong delivery.timeout.ms và idempotence khử trùng cả vòng lặp ứng dụng bên ngoài",
              "acks=1 waits for one follower before ACKing so a leader crash cannot lose data; ConfigException happened because linger.ms cannot exceed 5 ms after KIP-1030; and an outer for-loop is required because Kafka never retries transient broker errors|||acks=1 chờ ít nhất một follower chép xong trước khi ACK nên leader chết không mất tin; ConfigException xảy ra vì linger.ms không được quá 5 ms sau KIP-1030; và vòng lặp for là bắt buộc vì Kafka không tự thử lại các lỗi broker tạm thời",
              "Only acks=0 ignores min.insync.replicas while acks=1 enforces it on the leader; delivery.timeout.ms must be smaller than request.timeout.ms; and the API hung longer solely because Kafka defaults to synchronous blocking sends on every call|||Chỉ acks=0 mới bỏ qua min.insync.replicas còn acks=1 vẫn ép kiểm trên leader; delivery.timeout.ms phải nhỏ hơn request.timeout.ms; và API treo lâu hơn chỉ vì Kafka mặc định gửi đồng bộ chặn ở mọi lời gọi send()"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) min.insync.replicas ONLY takes effect when the Producer sends with acks=all (-1) — both acks=0 and acks=1 ignore min.insync.replicas completely. With acks=1, the partition leader ACKs as soon as it appends to its own local log (typically OS page cache), so if the leader crashes before followers replicate, those ACKed records vanish permanently when a new leader is elected (note also: overriding acks=1 in Java Kafka 3.0+/4.x while leaving enable.idempotence unset silently disables idempotence, logging only at INFO level, whereas setting both acks=1 and enable.idempotence=true explicitly throws ConfigException). (2) Kafka enforces delivery.timeout.ms >= linger.ms + request.timeout.ms at startup, so 10000 < 500 + 10000 immediately throws ConfigException. (3) Keep default retries=2147483647 and bound total retry duration with delivery.timeout.ms (default 120000 ms) so brief 1–2 s leader elections succeed cleanly instead of failing early after retries=2. (4) max.block.ms (waiting inside send() for initial metadata or free buffer.memory) sits OUTSIDE delivery.timeout.ms, so total API latency can exceed delivery.timeout.ms during broker stalls. (5) Wrapping producer.send() in an outer application for-loop submits fresh sends with new Sequence Numbers — defeating single-send idempotence deduplication and causing Retry Amplification onto overloaded brokers. B and D are the most tempting traps because engineers often assume min.insync.replicas protects acks=1 writes or assume max.block.ms sits inside delivery.timeout.ms.|||A đúng: (1) min.insync.replicas CHỈ có tác dụng khi Producer đặt acks=all (-1) — cả acks=0 lẫn acks=1 đều bỏ qua hoàn toàn min.insync.replicas. Với acks=1, leader partition trả ACK ngay sau khi ghi vào log cục bộ (thường mới nằm trong OS page cache), nên nếu leader chết đột ngột trước khi follower kịp chép sang thì các bản ghi đã ACK sẽ mất vĩnh viễn khi cụm bầu leader mới (lưu ý thêm: đặt đè acks=1 trên Java Kafka 3.0+/4.x khi để trống enable.idempotence còn âm thầm tắt idempotence, chỉ ghi một dòng log mức INFO, còn nếu đặt tường minh cả acks=1 lẫn enable.idempotence=true sẽ ném ConfigException ngay lúc khởi tạo). (2) Kafka kiểm bất đẳng thức delivery.timeout.ms >= linger.ms + request.timeout.ms ngay lúc khởi tạo, nên 10000 < 500 + 10000 ném ConfigException tức thì. (3) Chuẩn vận hành là giữ mặc định retries=2147483647 và khống chế bằng tổng thời gian delivery.timeout.ms (mặc định 120000 ms) để những đợt bầu leader ngắn 1–2 giây tự hồi phục thay vì bỏ cuộc sớm sau retries=2. (4) Đồng hồ max.block.ms (thời gian bản thân send() bị chặn chờ metadata ban đầu hoặc chờ buffer.memory trống chỗ) nằm NGOÀI delivery.timeout.ms, nên tổng thời gian chờ của API có thể vượt delivery.timeout.ms khi broker đơ. (5) Bọc producer.send() trong vòng lặp for phía ứng dụng tạo lệnh gửi mới với Sequence Number mới — vô hiệu hoá chống trùng của idempotence và nhân tải lên cụm đang nghẽn (Retry Amplification). B và D là hai bẫy dễ nhầm nhất vì nhiều kỹ sư tưởng min.insync.replicas vẫn bảo vệ được acks=1 hoặc tưởng max.block.ms nằm trong delivery.timeout.ms."
          },
          {
            "question": "An engineer turns enable.idempotence=false on a Java Producer while keeping max.in.flight.requests.per.connection=5 and retries enabled. Two bugs occur on the same partition: (1) a Lost ACK causes FEE-03 to be appended twice, and (2) Batch 1 (BOOKING_CREATED) fails transiently while Batch 2 (BOOKING_CANCELLED) already in flight succeeds first, so Batch 1's retry lands AFTER Batch 2. The engineer re-enables enable.idempotence=true and declares: 'Duplicates are now 100% impossible even if our app pod crashes and restarts.' Which statement is completely accurate?|||Một kỹ sư tắt enable.idempotence=false trên Java Producer trong khi giữ max.in.flight.requests.per.connection=5 và bật retry. Hai lỗi xuất hiện trên cùng một partition: (1) rớt ACK làm FEE-03 bị ghi hai lần, và (2) Lô 1 (BOOKING_CREATED) lỗi tạm thời trong khi Lô 2 (BOOKING_CANCELLED) đang bay gối đầu ghi thành công trước, khiến Lô 1 thử lại rơi SAU Lô 2. Kỹ sư bật lại enable.idempotence=true rồi kết luận: 'Từ giờ dữ liệu hết trùng 100%, kể cả khi pod ứng dụng sập và khởi động lại.' Nhận định nào hoàn toàn chính xác?",
            "options": [
              "Even with enable.idempotence=true, you must lower max.in.flight.requests.per.connection to 1 to prevent Batch 2 overtaking Batch 1, and a restarted pod automatically reuses its old PID from the controller so restarts never duplicate|||Kể cả khi bật enable.idempotence=true, bạn vẫn phải hạ max.in.flight.requests.per.connection xuống 1 để chặn Lô 2 vượt Lô 1, và pod khởi động lại sẽ tự nhận lại PID cũ từ controller nên không bao giờ bị trùng",
              "The engineer is right: enable.idempotence=true deduplicates retries by hashing every record's JSON payload on the broker indefinitely, so downstream consumers and databases no longer need idempotency keys or UNIQUE constraints|||Kỹ sư kết luận hoàn toàn đúng: enable.idempotence=true khử trùng vĩnh viễn bằng cách băm nội dung JSON từng bản ghi trên broker, nên phía consumer và cơ sở dữ liệu không cần khoá chống trùng hay ràng buộc UNIQUE nữa",
              "enable.idempotence=true uses PID + Epoch + Sequence Number (5-batch window, keeping order up to max.in.flight=5 via OutOfOrderSequenceException and stopping Lost-ACK duplicates), BUT only for ONE live session — a restart gets a new PID (seq=0)|||enable.idempotence=true dùng PID + Epoch + Sequence Number (cửa sổ 5 lô, giữ thứ tự tới max.in.flight=5 qua OutOfOrderSequenceException và chặn trùng rớt ACK), NHƯNG chỉ trong MỘT phiên sống — restart nhận PID mới (seq=0)",
              "Lost-ACK duplicates and out-of-order retries only occur when acks=1; switching to acks=all alone guarantees zero duplicates and strict order at max.in.flight=5 across both network retries and pod restarts even when idempotence is false|||Trùng do rớt ACK và đảo thứ tự khi thử lại chỉ xảy ra lúc đặt acks=1; chỉ cần đổi sang acks=all là tự đảm bảo không trùng và đúng thứ tự ở max.in.flight=5 qua cả lỗi mạng lẫn khởi động lại pod dù vẫn tắt idempotence"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: with enable.idempotence=true (default in Java Kafka 3.0+/4.x alongside acks=all), the Producer receives a Producer ID (PID) and Epoch via InitProducerId and stamps monotonic per-partition Sequence Numbers on every batch. The broker keeps a sliding window of the last 5 batches per (PID, partition) — allowing max.in.flight.requests.per.connection up to 5 without losing order: duplicate retries on Lost ACK receive a duplicate ACK without re-appending, and an out-of-order Batch 2 arriving before Batch 1 is rejected with OutOfOrderSequenceException until Batch 1 succeeds. Crucially, this protection only lasts for ONE live Producer session: if the pod crashes and restarts, InitProducerId issues a brand-new PID starting at seq=0, so re-sending an unconfirmed event appends a duplicate (and overriding acks=1 explicitly without setting enable.idempotence in Java can silently turn idempotence off). Therefore, consumer-side idempotency (deduplicating by eventId / database UNIQUE constraint) remains mandatory — Transactional Outbox prevents losing events but its relay can still publish duplicates, while Kafka transactions only guarantee atomicity within a Kafka consume–process–produce boundary (they do not automatically deduplicate an app republishing the same business event after a restart). B is the most tempting misconception — brokers do not hash payload bodies to deduplicate across restarts.|||C đúng: khi bật enable.idempotence=true (mặc định của client Java từ Kafka 3.0+/4.x cùng acks=all), Producer nhận mã Producer ID (PID) cùng Epoch qua bắt tay InitProducerId và đóng dấu Sequence Number tăng dần cho từng partition. Broker giữ cửa sổ trượt 5 lô gần nhất cho mỗi cặp (PID, partition) — cho phép giữ max.in.flight.requests.per.connection tới 5 mà không đảo thứ tự: lần retry sau khi rớt ACK chỉ nhận lại ACK trùng chứ không ghi thêm dòng mới, còn Lô 2 đến trước Lô 1 bị từ chối với OutOfOrderSequenceException cho tới khi Lô 1 ghi xong. Điểm sống còn là lớp bảo vệ này CHỈ có tác dụng trong MỘT phiên Producer đang sống: khi pod sập và khởi động lại, InitProducerId cấp PID mới hoàn toàn với seq=0, nên gửi lại sự kiện chưa kịp xác nhận vẫn tạo bản ghi trùng (và lưu ý ở Java nếu bạn đặt đè acks=1 mà không đặt tường minh enable.idempotence thì client có thể âm thầm tắt idempotence). Vì vậy vẫn cần consumer idempotent (khử trùng theo eventId/ràng buộc UNIQUE); outbox giúp không mất sự kiện nhưng relay của nó vẫn có thể phát trùng; còn transaction chỉ bảo đảm trong phạm vi đọc–xử lý–ghi qua Kafka (không tự khử việc ứng dụng gửi lại cùng một sự kiện nghiệp vụ sau khi restart). B là hiểu nhầm hấp dẫn nhất — broker không băm nội dung payload để chống trùng vĩnh viễn qua các lần khởi động lại."
          },
          {
            "question": "A LabFlow telemetry service configures its Java KafkaProducer with compression.type=zstd, batch.size=65536 (64 KiB), and linger.ms=20 (note: Kafka 4.0+ defaults linger.ms=5 via KIP-1030). Yet network bytes shrink only ~15% instead of ~85% (as in Lesson 2.4's simulated compression demo) and Broker CPU spikes. Inspection reveals two things: (1) the loop calls producer.send(rec).get() synchronously one record at a time (the Java equivalent of awaiting producer.send({ messages: [e] }) per item in KafkaJS), and (2) the topic config was manually set to compression.type=gzip instead of default producer. Why did BOTH problems happen, and how do you fix them?|||Một dịch vụ đo đạc LabFlow cấu hình Java KafkaProducer với compression.type=zstd, batch.size=65536 (64 KiB) và linger.ms=20 (lưu ý: từ Kafka 4.0 mặc định linger.ms=5 theo KIP-1030). Tuy nhiên lưu lượng mạng chỉ giảm khoảng 15% thay vì khoảng 85% (theo demo mô phỏng bài 2.4) còn CPU Broker tăng vọt. Kiểm tra phát hiện hai việc: (1) vòng lặp gọi đồng bộ producer.send(rec).get() từng tin một (tương đương await producer.send({ messages: [e] }) lẻ từng tin ở KafkaJS), và (2) cấp topic bị đặt tay compression.type=gzip thay vì mặc định producer. Vì sao CẢ HAI lỗi xảy ra, và sửa thế nào?",
            "options": [
              "zstd only compresses binary Avro payloads and skips plain UTF-8 JSON strings, while setting topic compression.type=gzip actually reduces Broker CPU by accelerating gzip before flushing to Page Cache|||zstd chỉ nén được payload nhị phân Avro và bỏ qua chuỗi JSON UTF-8 thuần, còn đặt compression.type=gzip trên topic thực ra giúp giảm CPU Broker nhờ tăng tốc gzip trước khi đẩy xuống Page Cache",
              "batch.size=65536 is a strict minimum threshold so Kafka refuses to compress until 64 KiB accumulates, and calling .get() inside the loop improves batching by keeping a single TCP connection cleanly ordered|||batch.size=65536 là ngưỡng tối thiểu cứng nên Kafka từ chối nén tới khi gom đủ 64 KiB, còn gọi .get() trong vòng lặp giúp gom lô tốt hơn nhờ giữ duy nhất một kết nối TCP đúng thứ tự",
              "Java KafkaProducer ignores compression.type unless linger.ms=0, and Broker CPU spiked solely because Kafka 4.4.0 must decrypt zstd payloads inside JVM Heap to enable Zero-Copy transfers before disk writes|||Java KafkaProducer bỏ qua compression.type trừ khi đặt linger.ms=0, còn CPU Broker tăng vọt chỉ vì Kafka 4.4.0 phải giải mã zstd bên trong JVM Heap để bật truyền Zero-Copy trước khi ghi đĩa",
              "Blocking .get() per record creates 1-record batches (killing batching and compression — send async in Java or batch messages in KafkaJS), and topic compression.type=gzip forces Broker recompression (keep producer)|||Chặn .get() từng tin tạo lô 1 bản ghi (phá gom lô và tỉ lệ nén — gửi bất đồng bộ ở Java hoặc gom mảng messages ở KafkaJS), còn topic compression.type=gzip ép Broker nén lại (phải giữ producer)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Kafka compresses at the BATCH level, not per tiny individual record. Calling producer.send(rec).get() synchronously inside a loop (just like awaiting producer.send({ topic, messages: [e] }) one item at a time in KafkaJS) flushes 1 tiny record per request, defeating RecordAccumulator's OR rule (batch fills batch.size OR linger.ms elapses) and collapsing compression savings because a single small JSON record has very few repeated keys/strings for the dictionary to compress (in Lesson 2.4's simulated compression demo — node:zlib, not a real Kafka cluster — zstd saved only 15.5% at 1 record/batch vs 84.5% at 10 records/batch). Fix by calling async send() with Callback in Java (or grouping events into messages: batchArray / sendBatch() in KafkaJS). Second, when topic compression.type=gzip differs from the Producer's zstd, the Broker must decompress every incoming zstd batch and RECOMPRESS it into gzip before writing to disk, spiking Broker CPU. Keeping topic compression.type=producer lets the Broker validate records without recompressing, preserving end-to-end compression from Producer to Broker disk to Consumer. B is the most tempting misconception — batch.size is an upper cap, never a minimum wait threshold.|||D đúng: Kafka nén theo LÔ (batch-level), không nén từng tin lẻ nhỏ xíu. Gọi đồng bộ producer.send(rec).get() trong vòng lặp (y hệt await producer.send({ topic, messages: [e] }) từng bản ghi một trong KafkaJS) ép mỗi request chỉ có 1 bản ghi, vô hiệu hoá quy tắc HOẶC của RecordAccumulator (đầy trần batch.size HOẶC hết giờ linger.ms) và kéo tụt tỉ lệ nén vì một bản ghi JSON lẻ có rất ít chuỗi lặp để từ điển nén tận dụng (trong demo mô phỏng bài 2.4 — nén bằng node:zlib, không phải cụm Kafka thật — zstd chỉ giảm 15,5% ở lô 1 bản ghi so với 84,5% ở lô 10 bản ghi). Cách sửa là gọi send() bất đồng bộ kèm Callback trong Java (hoặc gom nhiều sự kiện vào mảng messages: batchArray / sendBatch() trong KafkaJS). Thứ hai, khi cấp topic đặt compression.type=gzip lệch với zstd của Producer, Broker bị ép giải nén từng lô zstd rồi NÉN LẠI sang gzip trước khi ghi đĩa, làm CPU Broker tăng vọt. Giữ mặc định topic compression.type=producer giúp Broker chỉ kiểm tra hợp lệ mà không phải nén lại, bảo toàn nén đầu-cuối từ Producer qua đĩa Broker tới Consumer. B là hiểu nhầm dễ chọn nhất — batch.size là trần tối đa của lô chứ không bao giờ là ngưỡng tối thiểu bắt buộc phải chờ đủ."
          },
          {
            "question": "Your team builds Service A in Spring Boot (Java kafka-clients 4.4.0) and Service B in Node.js (KafkaJS, with a future option to move to @confluentinc/kafka-javascript wrapping librdkafka). A developer copies only brokers and topic to Service B assuming Node.js inherits Java Kafka 4.x defaults (acks=all, enable.idempotence=true, linger.ms=5, delivery.timeout.ms=120000). Meanwhile, on Service A, broker throughput drops below producer intake until RecordAccumulator fills buffer.memory. Which statement is completely accurate about BOTH client defaults and Service A's backpressure?|||Đội bạn dựng Dịch vụ A bằng Spring Boot (Java kafka-clients 4.4.0) và Dịch vụ B bằng Node.js (KafkaJS, có phương án sau này chuyển sang @confluentinc/kafka-javascript bọc librdkafka). Một lập trình viên chỉ chép brokers và topic sang Dịch vụ B vì đinh ninh Node.js tự hưởng mặc định Java Kafka 4.x (acks=all, enable.idempotence=true, linger.ms=5, delivery.timeout.ms=120000). Trong lúc đó trên Dịch vụ A, tốc độ broker tụt thấp hơn tốc độ đẩy tin cho tới khi RecordAccumulator làm đầy buffer.memory. Nhận định nào hoàn toàn chính xác về CẢ mặc định client lẫn cơ chế áp lực ngược (backpressure) của Dịch vụ A?",
            "options": [
              "All Kafka client libraries in every language are enforced by the Kafka 4.4.0 wire protocol to share identical defaults (enable.idempotence=true, linger.ms=5, murmur2); and when buffer.memory fills on Service A, Java silently drops the oldest batches to avoid blocking callers|||Mọi thư viện client Kafka ở mọi ngôn ngữ đều bị giao thức Kafka 4.4.0 ép dùng chung mặc định (enable.idempotence=true, linger.ms=5, murmur2); còn khi đầy buffer.memory ở Dịch vụ A, Java âm thầm vứt bỏ các lô cũ nhất để tránh chặn luồng gọi",
              "Node.js clients do NOT inherit Java 4.x defaults: KafkaJS lacks background linger.ms/delivery.timeout.ms and defaults idempotent off (experimental), while librdkafka defaults idempotence=false and CRC32 (set murmur2_random); full buffer.memory blocks send() up to max.block.ms then fails with TimeoutException|||Client Node.js KHÔNG hưởng mặc định Java 4.x: KafkaJS thiếu linger.ms nền/delivery.timeout.ms và mặc định tắt idempotent (thử nghiệm), còn librdkafka mặc định idempotence=false và CRC32 (đặt murmur2_random); đầy buffer.memory chặn send() tới max.block.ms rồi báo TimeoutException",
              "Only KafkaJS differs from Java (because it lacks native batch compression), whereas @confluentinc/kafka-javascript (librdkafka) ships with enable.idempotence=true and murmur2 out of the box; on Service A, RecordAccumulator auto-expands JVM Heap beyond buffer.memory until brokers recover|||Chỉ có KafkaJS khác Java (vì thiếu nén lô gốc), còn @confluentinc/kafka-javascript (librdkafka) mặc định bật sẵn enable.idempotence=true và băm murmur2 y hệt Java; trên Dịch vụ A, RecordAccumulator tự nới rộng JVM Heap vượt buffer.memory cho tới khi broker hồi phục",
              "KafkaJS runs a hidden background linger.ms=5 accumulator thread identical to Java, while librdkafka disables retries completely by default; on Service A, full buffer.memory immediately throws SerializationException on the Sender thread without ever waiting for max.block.ms|||KafkaJS chạy ngầm luồng gom lô linger.ms=5 giống hệt Java, còn librdkafka mặc định tắt hoàn toàn retry; trên Dịch vụ A, đầy buffer.memory lập tức ném SerializationException trên luồng Sender mà không hề chờ tới hạn max.block.ms"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Java kafka-clients 4.x defaults (acks=all, enable.idempotence=true since 3.0, retries=2147483647, delivery.timeout.ms=120000, linger.ms=5 since 4.0) are client-library defaults, NOT broker-enforced defaults across languages. KafkaJS has no background linger.ms accumulator thread (you batch via messages: [...] or sendBatch()), has no delivery.timeout.ms (uses retry / requestTimeout / timeout), passes acks per send() call, and keeps idempotent: true off by default (marked EXPERIMENTAL, and it requires acks: -1). Meanwhile, @confluentinc/kafka-javascript wraps librdkafka, whose own defaults are enable.idempotence=false and the consistent_random (CRC32) partitioner. The package's KafkaJS-compatible API already switches the partitioner to murmur2_random for you, but its librdkafka-style API keeps CRC32 — so when sharing keyed topics with Java, always enable idempotence explicitly, state partitioner: 'murmur2_random', and verify parity with a test. On Service A (Java), when RecordAccumulator fills buffer.memory under slow-broker backpressure, producer.send() blocks the caller thread up to max.block.ms waiting for space; if space never frees in time, it fails with TimeoutException (failing the returned Future and invoking Callback with the error) rather than silently dropping records or growing memory unboundedly. C is the most tempting trap because developers often assume Confluent's librdkafka wrapper copies every Java 4.x default verbatim.|||B đúng: các mặc định của Java kafka-clients 4.x (acks=all, enable.idempotence=true từ bản 3.0, retries=2147483647, delivery.timeout.ms=120000, linger.ms=5 từ bản 4.0) là mặc định của thư viện client Java, KHÔNG phải mặc định broker áp xuống mọi ngôn ngữ. KafkaJS không có luồng nền gom lô theo linger.ms (bạn gom tay qua mảng messages: [...] hoặc sendBatch()), không có delivery.timeout.ms (dùng retry / requestTimeout / timeout), truyền acks trong từng lệnh send() và mặc định tắt idempotent: true (ghi chú EXPERIMENTAL, và bắt buộc acks: -1). Trong khi đó, @confluentinc/kafka-javascript bọc librdkafka, mà mặc định gốc của librdkafka là enable.idempotence=false và bộ chia consistent_random (CRC32). Lớp API kiểu KafkaJS của gói này đã tự đổi bộ chia sang murmur2_random, còn lớp API kiểu librdkafka thì vẫn giữ CRC32 — nên khi dùng chung topic có key với Java, hãy luôn bật tường minh idempotence, ghi rõ partitioner: 'murmur2_random' và viết test đối chiếu. Trên Dịch vụ A (Java), khi broker chậm khiến RecordAccumulator đầy buffer.memory, producer.send() chặn luồng gọi tối đa max.block.ms để chờ chỗ trống; quá hạn mà vẫn đầy thì thất bại với TimeoutException (đánh hỏng Future trả về và gọi Callback mang lỗi) chứ không âm thầm vứt tin hay phình RAM vô hạn. C là bẫy dễ chọn nhất vì nhiều kỹ sư đinh ninh thư viện bọc librdkafka của Confluent mặc định giống hệt client Java 4.x."
          }
        ]
      },
    },
  ],
};
