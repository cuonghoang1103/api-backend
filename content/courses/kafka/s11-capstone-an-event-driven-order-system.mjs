/**
 * kafka — Chapter 11 — Capstone: an event-driven order system / Chương 11 — Dự án cuối khoá: hệ thống đặt hàng hướng sự kiện
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kafka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-28T04:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 11 — Capstone: an event-driven order system|||Chương 11 — Dự án cuối khoá: hệ thống đặt hàng hướng sự kiện",
  description: "Nhiều dịch vụ nói chuyện qua Kafka, chạy thật bằng Docker Compose.",
  lessons: [
    {
      title: "11.1 — Designing services, topics and events|||11.1 — Thiết kế dịch vụ, topic và sự kiện",
      slug: "kafka-11-1-thiet-ke",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế bản vẽ đầy đủ cho dự án cuối khoá hệ thống đặt hàng hướng sự kiện gồm 4 dịch vụ (Đơn hàng, Kho, Thanh toán, Thông báo), danh mục topic, hợp đồng sự kiện và luồng bù trừ Saga.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.1 · Capstone: an event-driven order system</span>
<h2>Design the order system blueprint before writing the first line of code</h2>
<p class="lead">Across ten chapters you learned every piece of Apache Kafka on its own: logs, partitions, keys, consumer groups, idempotency, schemas, outbox/CDC, streams, monitoring and production trade-offs. Now Chapter 11 puts everything into one multi-service capstone project: <strong>ShopFlow</strong>, an event-driven order system built around four services (Order, Inventory, Payment and Notification). Before you write a single line of Spring Boot or Node.js code in <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Lesson 11.2</a>, you need a rock-solid blueprint on paper — service boundaries, topic catalog, partition keys, event contracts and failure-compensation flows — and you will verify every design rule by running three live simulations right here.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-lab-6-dat-hang-an-toan-ct-shop">PostgreSQL Lab 6 — CT Shop: safe ordering</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design 10.3 — Event contracts</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Software Architecture 4.3 — Event-driven style (Broker &amp; Mediator)</a>: how a single-database order transaction works with SQL locks, the basics of CloudEvents/AsyncAPI envelopes, and the high-level trade-off between Broker and Mediator topologies. This capstone lesson does not repeat those foundations; instead it puts them to work inside a concrete multi-service Apache Kafka blueprint with real topic sizing, key conflict resolution, schema evolution checks and Saga compensation flows.</p></div>

<h3>1. The four services and strict data boundaries</h3>
<p>Picture a busy restaurant with four independent counters: the <strong>Order Desk</strong> takes slips from customers, the <strong>Kitchen Pantry</strong> counts and reserves ingredients, the <strong>Cashier</strong> charges cards, and the <strong>Paging Counter</strong> calls customers when their meal is ready or cancelled. None of them reaches over the counter to edit another desk's ledger. Instead, every desk writes facts into a shared append-only logbook in the center of the hall (Apache Kafka) and reacts only to the entries it cares about.</p>
<p>In a single monolith on one PostgreSQL database (like CT Shop in the PostgreSQL course), placing an order is one <code>BEGIN ... COMMIT</code> transaction. The moment you split the business into four independent services — owned by separate teams, deployed on separate schedules, using separate databases (<strong>database-per-service</strong>) — you lose cross-service ACID transactions. Kafka becomes the durable event backbone connecting the four services without turning them into a fragile chain of blocking HTTP calls.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">order-service (Spring Boot + PostgreSQL)</div><div class="lz-nsub">Owns the <code>orders</code> table, order state machine (<code>PENDING → CONFIRMED / CANCELLED</code>), and a local <code>product_catalog_cache</code> synced from <code>shopflow.product.catalog.v1</code> to validate SKUs/prices without calling Inventory over REST. Accepts checkout HTTP requests, writes to PostgreSQL + outbox, and publishes to <code>shopflow.order.events.v1</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">inventory-service (Node.js TypeScript + PostgreSQL)</div><div class="lz-nsub">Owns <code>sku_stock</code> and <code>stock_reservations</code>. Consumes <code>OrderCreated</code> to reserve items atomically, publishes <code>InventoryReserved</code> or <code>InventoryRejected</code>, publishes catalog snapshots to <code>shopflow.product.catalog.v1</code>, routes poison pills to <code>shopflow.inventory.dlt.v1</code>, and releases stock when <code>OrderCancelled</code> arrives.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">payment-service (Spring Boot + PostgreSQL)</div><div class="lz-nsub">Owns <code>payments</code> and payment-gateway idempotency records. Consumes <code>InventoryReserved</code>, charges the customer, and publishes <code>PaymentCaptured</code> or <code>PaymentFailed</code> to <code>shopflow.payment.events.v1</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">notification-service (Node.js TypeScript + PostgreSQL/Redis)</div><div class="lz-nsub">Owns <code>notification_logs</code> and deduplication table. Consumes terminal order facts (<code>OrderConfirmed</code>, <code>OrderCancelled</code>) to send email/push notifications, using a non-blocking retry topic and DLT when providers fail.</div></div></div>
</div>

<p>Notice why our capstone mixes <strong>Spring Boot (Java)</strong> and <strong>Node.js (TypeScript)</strong> on purpose: real companies rarely run a single language across every team, and Kafka's biggest strength is decoupling services across runtimes as long as they obey the exact same event contract. Here is the full responsibility matrix you will build in <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Lesson 11.2</a>:</p>

<table>
<thead>
<tr><th>Service</th><th>Stack</th><th>Private database tables</th><th>Publishes (single writer)</th><th>Consumes (Consumer Group)</th></tr>
</thead>
<tbody>
<tr><td><code>order-service</code></td><td>Spring Boot + Spring Kafka</td><td><code>orders</code>, <code>order_items</code>, <code>product_catalog_cache</code>, <code>outbox_events</code>, <code>processed_events</code></td><td><code>shopflow.order.events.v1</code></td><td><code>cg.order.saga-coordinator</code> ← inventory &amp; payment events; <code>cg.order.catalog-sync</code> ← <code>shopflow.product.catalog.v1</code></td></tr>
<tr><td><code>inventory-service</code></td><td>Node.js TS + KafkaJS</td><td><code>sku_stock</code>, <code>stock_reservations</code>, <code>outbox_events</code>, <code>processed_events</code></td><td><code>shopflow.inventory.events.v1</code>, <code>shopflow.product.catalog.v1</code>, <code>shopflow.inventory.dlt.v1</code></td><td><code>cg.inventory.reservation</code> ← order events</td></tr>
<tr><td><code>payment-service</code></td><td>Spring Boot + Spring Kafka</td><td><code>payments</code>, <code>outbox_events</code>, <code>processed_events</code></td><td><code>shopflow.payment.events.v1</code>, <code>shopflow.payment.dlt.v1</code></td><td><code>cg.payment.checkout</code> ← inventory events</td></tr>
<tr><td><code>notification-service</code></td><td>Node.js TS + KafkaJS</td><td><code>notification_logs</code>, <code>processed_events</code></td><td><code>shopflow.notification.retry.5s.v1</code>, <code>shopflow.notification.dlt.v1</code></td><td><code>cg.notification.mailer</code> ← order events + retry topic</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Sharing one database or chaining synchronous REST calls across all four services.</strong> Two classic mistakes turn a microservices capstone into a "distributed monolith". First, letting <code>order-service</code> run SQL directly on <code>sku_stock</code> breaks ownership: the day the Inventory team renames a column, Order crashes in production. Second, making <code>order-service</code> call <code>POST /inventory/reserve</code> → wait → <code>POST /payment/charge</code> → wait → <code>POST /notify/send</code> synchronously ties checkout availability to the slowest downstream service: if the email provider stalls for 30 seconds, the customer's checkout request times out even though their card was already charged. Use Kafka so each service owns its own tables and reacts asynchronously.</p></div>

<h3>2. Topic catalog: naming, partition keys, sizing, retention and durability</h3>
<p>Applying the rules from <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2 (Partition sizing &amp; naming)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4 (Retention &amp; compaction)</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3 (Replication &amp; ISR)</a>, every topic in ShopFlow follows three strict rules:</p>
<ul>
<li><strong>Domain-first naming:</strong> <code>&lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;.v&lt;N&gt;</code> using lowercase letters, digits and dots only — never mix <code>.</code> and <code>_</code> (to avoid JMX metric collisions: Java Management Extensions, the JVM/Kafka monitoring protocol, automatically converts <code>.</code> to <code>_</code>, so topics named <code>a.b</code> and <code>a_b</code> overwrite each other's metrics), and never start with <code>__</code> (reserved by Kafka internal topics like <code>__consumer_offsets</code>).</li>
<li><strong>Single-writer ownership:</strong> Exactly <em>one</em> service has ACL permission to write to each topic. Many consumer groups can read it, but nobody else can forge records into it.</li>
<li><strong>Clear separation of topic roles:</strong> Domain event topics (<code>delete</code> retention 7 days = <code>604800000 ms</code>), one compacted catalog state topic (<code>shopflow.product.catalog.v1</code> with <code>compact</code>, consumed by <code>order-service</code> to maintain a local SKU price/status cache without synchronous REST calls), and dedicated retry/DLT topics (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>) owned by each consuming service so poison pills never freeze checkout partitions.</li>
</ul>

<table>
<thead>
<tr><th>Topic name</th><th>Owner (Writer)</th><th>Partition key</th><th>Partitions (Local / Prod)</th><th>Policy &amp; retention</th><th>Topic durability (Prod)</th></tr>
</thead>
<tbody>
<tr><td><code>shopflow.order.events.v1</code></td><td><code>order-service</code></td><td><code>orderId</code></td><td>3 / 12</td><td><code>delete</code> · 7 days (<code>604800000 ms</code>)</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
<tr><td><code>shopflow.inventory.events.v1</code></td><td><code>inventory-service</code></td><td><code>orderId</code></td><td>3 / 12</td><td><code>delete</code> · 7 days</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
<tr><td><code>shopflow.inventory.dlt.v1</code></td><td><code>inventory-service</code></td><td><code>orderId</code></td><td>3 / 3</td><td><code>delete</code> · 14 days (<code>1209600000 ms</code>)</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
<tr><td><code>shopflow.payment.events.v1</code></td><td><code>payment-service</code></td><td><code>orderId</code></td><td>3 / 12</td><td><code>delete</code> · 7 days</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
<tr><td><code>shopflow.product.catalog.v1</code></td><td><code>inventory-service</code></td><td><code>sku</code></td><td>3 / 6</td><td><code>compact</code> · infinite</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
<tr><td><code>shopflow.notification.retry.5s.v1</code></td><td><code>notification-service</code></td><td><code>orderId</code></td><td>3 / 6</td><td><code>delete</code> · 1 day (<code>86400000 ms</code>)</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
<tr><td><code>shopflow.notification.dlt.v1</code></td><td><code>notification-service</code></td><td><code>orderId</code></td><td>3 / 3</td><td><code>delete</code> · 14 days (<code>1209600000 ms</code>)</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
<tr><td><code>shopflow.payment.dlt.v1</code></td><td><code>payment-service</code></td><td><code>orderId</code></td><td>3 / 3</td><td><code>delete</code> · 14 days</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
</tbody>
</table>

<p><strong>Producer durability note (<code>acks=all</code> is a producer config, not a topic config):</strong> While <code>RF=3</code> and <code>min.insync.replicas=2</code> live on the topic/broker, <code>acks=all</code> (paired with <code>enable.idempotence=true</code> — both defaults in Apache Kafka 4.x) is configured on the <strong>producer</strong>. Keep <code>acks=all</code> enabled across <em>every</em> producer in ShopFlow — including producers routing failed records to Retry and DLT topics — so a broker failover never silently drops a domain event or a dead-letter record.</p>

<p><strong>The hardest design choice on this table — why <code>key = orderId</code> instead of <code>key = sku</code>?</strong> At first glance, a beginner often argues: "Let's partition <code>shopflow.order.events.v1</code> by <code>sku</code> so only one consumer handles a given product and we never oversell!" That design collapses for two reasons:</p>
<ol>
<li><strong>Multi-SKU orders have no single SKU key:</strong> One shopping cart contains a keyboard, a monitor and a mouse. You cannot partition one order event by three keys at once.</li>
<li><strong>Flash-sale hot partition:</strong> When 200 customers rush to buy one viral SKU (<code>SKU-FLASH-01</code>), hashing by <code>sku</code> sends 100% of traffic into a single partition while every other consumer sits completely idle (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>).</li>
</ol>
<p>Therefore, all order lifecycle topics use <strong><code>key = orderId</code></strong>: traffic spreads evenly across all partitions, and every state change for a given order (<code>OrderCreated</code> → <code>OrderConfirmed</code> / <code>OrderCancelled</code>) stays strictly ordered inside one partition. Then how do we stop concurrent consumers from overselling <code>SKU-FLASH-01</code>? Inside PostgreSQL! <code>inventory-service</code> executes an atomic conditional update — <code>UPDATE sku_stock SET available = available - $1 WHERE sku = $2 AND available &gt;= $1</code> — so PostgreSQL serializes only the conflicting rows for that SKU without creating a Kafka hot partition.</p>

<p><strong>Run Demo 1 (measured on macOS arm64, Node v26.8.1 — your machine may differ):</strong> this script runs a CI topic linter over all 8 ShopFlow topics, tests strict vs loose ACL prefixes, and simulates a 200-order flash sale for 50 units of <code>SKU-FLASH-01</code> comparing <code>key = sku</code>, <code>key = orderId</code> without atomic DB locking, and <code>key = orderId</code> with atomic DB locking:</p>
<pre><code class="language-bash">node chay/kafka-11-1-thiet-ke/01-mo-phong-thiet-ke-topic-va-key.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: PARTITIONS=6, FLASH_STOCK=50, FLASH_ORDERS=200

=== PHẦN A: KIỂM ĐỊNH DANH MỤC TOPIC SHOPFLOW ===
ĐẠT | shopflow.order.events.v1           | owner=order-service        | key=orderId | delete
ĐẠT | shopflow.inventory.events.v1       | owner=inventory-service    | key=orderId | delete
ĐẠT | shopflow.inventory.dlt.v1          | owner=inventory-service    | key=orderId | delete
ĐẠT | shopflow.payment.events.v1         | owner=payment-service      | key=orderId | delete
ĐẠT | shopflow.product.catalog.v1        | owner=inventory-service    | key=sku     | compact
ĐẠT | shopflow.notification.retry.5s.v1  | owner=notification-service | key=orderId | delete
ĐẠT | shopflow.notification.dlt.v1       | owner=notification-service | key=orderId | delete
ĐẠT | shopflow.payment.dlt.v1            | owner=payment-service      | key=orderId | delete
Tổng kết linter: ĐẠT=8/8, xung đột JMX=0
ACL prefix lỏng "shopflow.payment"  -&gt; khớp 3 topic (lọt 1 topic ngoài dự định)
ACL prefix chặt "shopflow.payment." -&gt; khớp 2 topic (lọt 0 topic)

=== PHẦN B: FLASH SALE 1 SKU NÓNG — CHỌN KEY VÀ CHỐNG BÁN ÂM KHO ===
1) key=sku     : [0, 200, 0, 0, 0, 0] | nóng nhất=200 (6.00x TB) | rỗng=5/6 -&gt; 1 consumer gánh toàn bộ, 5 consumer ngồi chơi
2) key=orderId : [28, 38, 38, 33, 34, 29] | nóng nhất=38 (1.14x TB) | rỗng=0/6 -&gt; tải rải đều, giữ thứ tự theo từng đơn
   - Kho KHÔNG khoá DB nguyên tử : giữ thành công=54, từ chối=146, tồn cuối=-4 (BÁN ÂM 4 món!)
   - Kho CÓ UPDATE nguyên tử DB  : giữ thành công=50, từ chối=150, tồn cuối=0 (âm kho=0, bảo toàn 100%)</div>

<p>Read those numbers closely. With <code>key=sku</code>, 100% of the 200 orders land on a single partition (<code>6.00x</code> average load, <code>5/6</code> partitions empty). Switching to <code>key=orderId</code> flattens skew to <code>1.14x</code> with zero empty partitions — note that our simulation uses a local FNV hash rather than Java Kafka's <code>murmur2</code>, so we care about the <em>distribution property</em>, not exact partition indices. And notice the database layer: without an atomic DB check, concurrent consumers across 6 partitions oversell by 4 units (<code>stock = -4</code>); with an atomic conditional update, stock ends at exactly <code>0</code> with zero overselling.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming Kafka partitioning alone guarantees stock integrity (or using <code>key=sku</code> to "fix" concurrency).</strong> Kafka guarantees ordering <em>per partition</em>, not global locks across items. If you partition by <code>orderId</code> and write naive read-then-write code in <code>inventory-service</code> (<code>SELECT available</code> → check in JS → <code>UPDATE</code>), parallel consumers will oversell every flash sale. Conversely, if you partition by <code>sku</code>, a single hot item creates a <code>6x–12x</code> hot partition and breaks multi-SKU carts. Combine <code>key=orderId</code> on Kafka with atomic conditional SQL updates in PostgreSQL.</p></div>

<h3>3. Event contracts: four-part Kafka record, 9 core events and schema evolution</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Lesson 5.1</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>, you saw why every Kafka record is a four-compartment contract between teams that may never talk directly. In ShopFlow, both Spring Boot (Java) and Node.js (TypeScript) agree on this exact layout:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Key (UTF-8)</span><span class="lz-v"><code>orderId</code> (for order/inventory/payment/notification topics) or <code>sku</code> (for <code>shopflow.product.catalog.v1</code>). Routes all events of one order to the same partition.</span></div>
<div class="lz-layer"><span class="lz-k">Headers (Metadata)</span><span class="lz-v">7 required headers: <code>event-id</code> (UUID for consumer deduplication), <code>event-type</code> (filter without parsing JSON), <code>schema-version</code>, <code>source</code>, <code>correlation-id</code> (groups whole order journey), <code>causation-id</code> (immediate trigger event), and W3C <code>traceparent</code> (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">Observability 3.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Value (Payload)</span><span class="lz-v"><code>occurredAt</code> (ISO-8601 UTC business timestamp) + <code>data</code> object. Carries enough state so downstream services never call back over HTTP (Fat / ECST style — Event-Carried State Transfer), uses integer minor units for money (<code>totalVnd: 1290000</code>, never floats), and <strong>forbids raw PII</strong> (Personally Identifiable Information — no card numbers, CVV, phone numbers, or street addresses).</span></div>
<div class="lz-layer"><span class="lz-k">Timestamp (Broker)</span><span class="lz-v">Set by producer/broker (added in Kafka 0.10) for retention expiry and time-window indexing; distinct from business <code>occurredAt</code>.</span></div>
</div>

<p>Here is the complete <strong>9-event catalog</strong> for ShopFlow (8 order-lifecycle events plus 1 compacted catalog event). Notice every event name is in the <strong>past tense</strong> (a fact that already happened, never an imperative command):</p>

<table>
<thead>
<tr><th>Event type (<code>event-type</code>)</th><th>Topic</th><th>Producer</th><th>Key payload fields (<code>data</code>)</th><th>Downstream reaction</th></tr>
</thead>
<tbody>
<tr><td><code>OrderCreated</code></td><td><code>shopflow.order.events.v1</code></td><td><code>order-service</code></td><td><code>orderId</code>, <code>customerId</code>, <code>items[{sku,qty,unitPriceVnd}]</code>, <code>totalVnd</code></td><td><code>inventory-service</code> attempts stock reservation</td></tr>
<tr><td><code>InventoryReserved</code></td><td><code>shopflow.inventory.events.v1</code></td><td><code>inventory-service</code></td><td><code>orderId</code>, <code>reservationId</code>, <code>items[{sku,qty}]</code>, <code>expiresAt</code></td><td><code>payment-service</code> verifies <code>now &lt; expiresAt</code> and initiates charge</td></tr>
<tr><td><code>InventoryRejected</code></td><td><code>shopflow.inventory.events.v1</code></td><td><code>inventory-service</code></td><td><code>orderId</code>, <code>reason</code> (<code>OUT_OF_STOCK</code>), <code>missingSkus</code></td><td><code>order-service</code> marks order <code>CANCELLED</code></td></tr>
<tr><td><code>PaymentCaptured</code></td><td><code>shopflow.payment.events.v1</code></td><td><code>payment-service</code></td><td><code>orderId</code>, <code>paymentId</code>, <code>amountVnd</code></td><td><code>order-service</code> marks order <code>CONFIRMED</code></td></tr>
<tr><td><code>PaymentFailed</code></td><td><code>shopflow.payment.events.v1</code></td><td><code>payment-service</code></td><td><code>orderId</code>, <code>paymentId</code>, <code>reason</code> (<code>CARD_DECLINED</code> / <code>RESERVATION_EXPIRED</code>)</td><td><code>order-service</code> marks order <code>CANCELLED</code></td></tr>
<tr><td><code>OrderConfirmed</code></td><td><code>shopflow.order.events.v1</code></td><td><code>order-service</code></td><td><code>orderId</code>, <code>customerId</code>, <code>totalVnd</code></td><td><code>notification-service</code> sends confirmation email/push</td></tr>
<tr><td><code>OrderCancelled</code></td><td><code>shopflow.order.events.v1</code></td><td><code>order-service</code></td><td><code>orderId</code>, <code>customerId</code>, <code>reason</code></td><td><code>inventory-service</code> releases stock (if reserved); <code>notification-service</code> alerts customer</td></tr>
<tr><td><code>InventoryReleased</code></td><td><code>shopflow.inventory.events.v1</code></td><td><code>inventory-service</code></td><td><code>orderId</code>, <code>reservationId</code>, <code>reason</code></td><td>Audit trail &amp; analytics confirm compensation succeeded</td></tr>
<tr><td><code>ProductCatalogUpdated</code></td><td><code>shopflow.product.catalog.v1</code></td><td><code>inventory-service</code></td><td><code>sku</code>, <code>name</code>, <code>unitPriceVnd</code>, <code>active</code> (or tombstone <code>value=null</code> when deleting a SKU)</td><td><code>order-service</code> upserts (or removes on tombstone) <code>product_catalog_cache</code> to validate SKUs/prices locally without calling Inventory over REST</td></tr>
</tbody>
</table>

<p><strong>Compacted catalog tombstones:</strong> When a SKU is permanently removed from the catalog, <code>inventory-service</code> publishes a Kafka <strong>tombstone</strong> record to <code>shopflow.product.catalog.v1</code> with <code>key = sku</code> and <code>value = null</code> (while keeping the required tracing headers). <code>order-service</code> deletes that SKU from <code>product_catalog_cache</code>, and Kafka's log cleaner later purges the key after <code>delete.retention.ms</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>).</p>

<p><strong>Schema evolution &amp; multi-event topic strategy:</strong> When using Confluent Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>), the default compatibility mode is <code>BACKWARD</code> — a newer consumer must still be able to read older records already sitting in Kafka's 7-day log. Adding an optional field with a default value (such as <code>voucherCode = null</code>) passes <code>BACKWARD</code>; adding a new required field without a default (such as <code>warehouseZone</code>) breaks old records and must be rejected in CI before deployment. Also note a crucial Schema Registry detail: because <code>shopflow.order.events.v1</code> groups 3 different event payloads (<code>OrderCreated</code>, <code>OrderConfirmed</code>, <code>OrderCancelled</code>) into one topic so all events of an <code>orderId</code> stay strictly ordered in one partition, the default <code>TopicNameStrategy</code> (<code>&lt;topic&gt;-value</code>, one schema per topic) will reject registering multiple incompatible schemas on that topic. You must configure <strong><code>RecordNameStrategy</code></strong> / <strong><code>TopicRecordNameStrategy</code></strong> (one subject per event type) or wrap all payloads in a single union / <code>oneOf</code> envelope.</p>

<p><strong>Run Demo 2 (measured on macOS arm64, Node v26.8.1):</strong> validates all 9 ShopFlow events plus 1 compacted-catalog tombstone (<code>value=null</code>) and demonstrates how a CI contract validator catches four common violations (raw PII leak, floating-point money, missing tracing headers, and a breaking schema change):</p>
<pre><code class="language-bash">node chay/kafka-11-1-thiet-ke/02-mo-phong-kiem-hop-dong-su-kien.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: ALLOW_V2_OPTIONAL=1

=== PHẦN A: KIỂM ĐỊNH 9 SỰ KIỆN CHUẨN + 1 TOMBSTONE DANH MỤC ===
ĐẠT | OrderCreated          | src=order-service      | key=ORD-2026-0001 | bytes=179
ĐẠT | InventoryReserved     | src=inventory-service  | key=ORD-2026-0001 | bytes=178
ĐẠT | InventoryRejected     | src=inventory-service  | key=ORD-2026-0002 | bytes=127
ĐẠT | PaymentCaptured       | src=payment-service    | key=ORD-2026-0001 | bytes=119
ĐẠT | PaymentFailed         | src=payment-service    | key=ORD-2026-0003 | bytes=124
ĐẠT | InventoryReleased     | src=inventory-service  | key=ORD-2026-0003 | bytes=129
ĐẠT | OrderConfirmed        | src=order-service      | key=ORD-2026-0001 | bytes=119
ĐẠT | OrderCancelled        | src=order-service      | key=ORD-2026-0003 | bytes=126
ĐẠT | ProductCatalogUpdated | src=inventory-service  | key=SKU-KB87      | bytes=125
ĐẠT | ProductCatalogUpdated | src=inventory-service  | key=SKU-OLD-99    | tombstone(null)
Kết quả 9 sự kiện chuẩn + 1 tombstone: ĐẠT=10/10

=== PHẦN B: BẮT 4 CA VI PHẠM HỢP ĐỒNG PHỔ BIẾN ===
BỊ CHẶN | Case 1: Nhét PII thô (cardNumber, phone) -&gt; [rò rỉ PII cấm (data.phone); rò rỉ PII cấm (data.cardNumber)]
BỊ CHẶN | Case 2: Tiền tệ dùng số thực (float) -&gt; [tiền tệ không phải số nguyên không âm (data.amountVnd=199999.95)]
BỊ CHẶN | Case 3: Thiếu correlation-id và traceparent -&gt; [thiếu header correlation-id; thiếu header traceparent]
Schema v1 -&gt; v1.1 (thêm voucherCode mặc định null): ĐẠT BACKWARD
Schema v1 -&gt; v2   (thêm warehouseZone bắt buộc): BỊ CHẶN: thêm trường bắt buộc "warehouseZone" không có mặc định -&gt; đọc dữ liệu cũ bị vỡ
Tổng số ca vi phạm bị chặn trước khi vào production: 4/4</div>

<h3>4. End-to-end flow diagrams: Happy Path and Saga Compensation</h3>
<p>Think of booking a flight and a hotel room separately: if your card is declined at the hotel counter (Step 3), you cannot simply walk away and leave the airline seat locked forever — you need an explicit cancellation slip that returns the seat to inventory. In distributed systems, that chain of local transactions plus compensating actions is called a <strong>Saga</strong> (you will study formal Saga patterns deeply in <a href="/courses/software-architecture">Software Architecture</a> Chapter 9 and <a href="/courses/distributed-systems">Distributed Systems</a>; here we design the exact Kafka event flows ShopFlow needs).</p>

<p><strong>Flow 1 — Happy Path (5 stages across 4 services):</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1 · Order</span><span class="lz-t">Create &amp; Outbox</span><span class="lz-d"><code>order-service</code> inserts <code>orders(PENDING)</code> + <code>outbox_events</code> in one PostgreSQL transaction, returns <code>202 Accepted</code> with <code>{ orderId, status: "PENDING" }</code>, and CDC publishes <code>OrderCreated</code> to <code>shopflow.order.events.v1</code>.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2 · Inventory</span><span class="lz-t">Atomic Reserve</span><span class="lz-d"><code>inventory-service</code> consumes <code>OrderCreated</code>, atomically decrements <code>sku_stock</code> + inserts <code>stock_reservations(RESERVED)</code>, and publishes <code>InventoryReserved</code>.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3 · Payment</span><span class="lz-t">Charge Gateway</span><span class="lz-d"><code>payment-service</code> consumes <code>InventoryReserved</code>, charges the payment provider idempotently, records <code>payments(CAPTURED)</code>, and publishes <code>PaymentCaptured</code>.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4 · Order</span><span class="lz-t">Confirm State</span><span class="lz-d"><code>order-service</code> consumes <code>PaymentCaptured</code>, flips <code>PENDING → CONFIRMED</code>, and publishes <code>OrderConfirmed</code> to <code>shopflow.order.events.v1</code>.</span></div>
<div class="lz-step"><span class="lz-k">Stage 5 · Notify</span><span class="lz-t">Send Alert</span><span class="lz-d"><code>notification-service</code> consumes <code>OrderConfirmed</code>, checks <code>processed_events</code>, and dispatches the confirmation email/push.</span></div>
</div>

<p><strong>How does the frontend learn the final outcome after <code>202 Accepted</code>?</strong> Because Stage 1 returns HTTP <code>202 Accepted</code> immediately with <code>orderId</code> (and optionally a <code>Location: /orders/{orderId}</code> header) while the Saga runs asynchronously, the checkout UI shows a "Processing order…" state and retrieves the final status (<code>CONFIRMED</code> or <code>CANCELLED</code>) either by short-polling <code>GET /orders/{id}</code> every 1–2 seconds until the status leaves <code>PENDING</code>, or by receiving a real-time push over Server-Sent Events (SSE) / WebSocket when the terminal event arrives.</p>

<p><strong>Flow 2 — Failure &amp; Compensation Paths (Out of Stock vs Payment Declined):</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Branch A · Stock</span><span class="lz-t">Out of Stock</span><span class="lz-d"><code>inventory-service</code> fails atomic check → publishes <code>InventoryRejected</code> → <code>order-service</code> sets <code>CANCELLED</code> &amp; publishes <code>OrderCancelled</code> → <code>notification-service</code> informs customer. Payment is never called.</span></div>
<div class="lz-step"><span class="lz-k">Branch B · Step 1</span><span class="lz-t">Payment Declined</span><span class="lz-d">Stock was already reserved in Stage 2, but <code>payment-service</code> gets a declined card → publishes <code>PaymentFailed</code> to <code>shopflow.payment.events.v1</code>.</span></div>
<div class="lz-step"><span class="lz-k">Branch B · Step 2</span><span class="lz-t">Cancel Order</span><span class="lz-d"><code>order-service</code> consumes <code>PaymentFailed</code>, transitions <code>PENDING → CANCELLED</code>, and publishes <code>OrderCancelled(reason=PAYMENT_FAILED)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Branch B · Step 3</span><span class="lz-t">Compensate Stock</span><span class="lz-d"><code>inventory-service</code> consumes <code>OrderCancelled</code>, checks <code>reservation.status == RESERVED</code>, restores <code>sku_stock</code>, flips to <code>RELEASED</code>, and emits <code>InventoryReleased</code>.</span></div>
<div class="lz-step"><span class="lz-k">Branch B · Step 4</span><span class="lz-t">Notify &amp; Close</span><span class="lz-d"><code>notification-service</code> consumes the same <code>OrderCancelled</code> event independently and notifies the customer with the failure reason.</span></div>
</div>

<p><strong>Why Choreography (events) instead of a dedicated Orchestrator service here?</strong> With four straightforward services and a linear 4-step workflow, choreography keeps the design lean — there is no extra orchestrator service to deploy or scale, and adding a fifth listener later (like loyalty points or fraud analytics) requires zero code changes in existing services. Once a workflow grows to 7–10 steps with complex branching, approval timeouts and parallel compensations, introducing an explicit Orchestrator (Mediator topology) becomes worth the extra moving part.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Missing compensation, double restocking, or stuck consumers under at-least-once delivery.</strong> In Kafka, at-least-once delivery means <em>any</em> event can arrive twice after a consumer crash or rebalance (<a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Lesson 4.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>). If <code>OrderCancelled</code> arrives twice and <code>inventory-service</code> blindly runs <code>available = available + qty</code> without checking <code>processed_events</code> and <code>reservation.status == RESERVED</code>, you invent phantom stock out of thin air! Worse, if one malformed JSON message (poison pill) hits a consumer with no Dead-Letter Topic, that partition halts forever while lag climbs. Every service in ShopFlow therefore pairs (1) a <code>processed_events(group, event_id)</code> unique guard in the same DB transaction, (2) explicit state-transition guards, and (3) a DLT route for non-retryable parse errors.</p></div>

<p><strong>Run Demo 3 (measured on macOS arm64, Node v26.8.1):</strong> simulates all four ShopFlow services communicating over a mini-Kafka broker (3 partitions per topic, real append-only offsets) with 20 orders mixing happy paths, out-of-stock rejections, card declines, periodic at-least-once duplicates and 1 malformed JSON poison pill — comparing a naive design (Mode A) against the complete ShopFlow blueprint (Mode B):</p>
<pre><code class="language-bash">node chay/kafka-11-1-thiet-ke/03-mo-phong-luong-dat-hang-va-bu-tru.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: TOTAL_ORDERS=20, INITIAL_STOCK=16, DUP_EVERY=4, PARTITIONS=3

=== CHẾ ĐỘ A: THIẾT KẾ THIẾU BÙ TRỪ + THIẾU IDEMPOTENT + KHÔNG DLT ===
Đơn: CONFIRMED=10, CANCELLED=10 | Tồn kho: thực tế=0, đúng phải là=6 (lệch=-6)
Giao trùng bơm vào=44 | Thông báo gửi trùng=5 | Poison pill gây kẹt=1, DLT=0

=== CHẾ ĐỘ B: THIẾT KẾ CHUẨN SHOPFLOW (BÙ TRỪ + IDEMPOTENT + DLT) ===
Đơn: CONFIRMED=13, CANCELLED=7 | Tồn kho: thực tế=3, đúng phải là=3 (lệch=0)
Giao trùng bơm vào=39 | Đã chặn trùng=32 | Thông báo gửi trùng=0 | Hoàn kho kép=0
Poison pill gây kẹt=0, đã đẩy shopflow.inventory.dlt.v1=1

=== CHUỖI TRUY VẾT NHÂN-QUẢ MẪU (ORD-005: THANH TOÁN LỖI -&gt; BÙ TRỪ TRẢ KHO) ===
1) OrderCreated      | id=evt-0005 | corr=corr-ORD-005 | cause=req-ORD-005
2) InventoryReserved | id=evt-0036 | corr=corr-ORD-005 | cause=evt-0005
3) PaymentFailed     | id=evt-0056 | corr=corr-ORD-005 | cause=evt-0036
4) OrderCancelled    | id=evt-0076 | corr=corr-ORD-005 | cause=evt-0056
5) InventoryReleased | id=evt-0080 | corr=corr-ORD-005 | cause=evt-0076</div>

<p>Look at the contrast between Mode A and Mode B. In Mode A, duplicate <code>OrderCreated</code> deliveries plus uncompensated payment failures leak <code>6</code> units of inventory (<code>actual=0</code> when <code>6</code> should remain), <code>5</code> duplicate notifications spam customers, and <code>1</code> poison pill gets stuck with zero DLT routing. In Mode B, ShopFlow absorbs <code>39</code> injected duplicate deliveries, blocks <code>32</code> duplicate handler runs, keeps stock accounting exact (<code>16 - 13 confirmed = 3 remaining, drift = 0</code>), prevents double restocking (<code>0</code>), isolates the poison pill cleanly to <code>shopflow.inventory.dlt.v1</code> (owned by <code>inventory-service</code> under its strict <code>shopflow.inventory.</code> ACL prefix), and produces a crystal-clear 5-hop <code>correlation-id / causation-id</code> audit chain for <code>ORD-005</code>.</p>

<h3>5. Real Apache Kafka 4.x CLI commands and shared contracts (Node.js + Spring Boot)</h3>
<p>The three blocks below are the real commands and contract definitions you will carry straight into <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Lesson 11.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Lesson 11.3</a>. <em>(Not executed inside this lesson — requires the local Apache Kafka 4.4.0 KRaft broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>; equivalent naming, contract and compensation behaviors were verified live in Demos 1–3 above.)</em></p>

<p><strong>1) Creating ShopFlow topics with <code>kafka-topics.sh</code> (Kafka 4.4.0 local 1-broker setup; use <code>--replication-factor 3</code> and <code>min.insync.replicas=2</code> on a 3-broker production cluster):</strong></p>
<pre><code class="language-bash"><span class="tok-comment"># Domain event topics (7-day retention = 604800000 ms)</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.order.events.v1 --partitions 3 --replication-factor 1 --config retention.ms=604800000
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.inventory.events.v1 --partitions 3 --replication-factor 1 --config retention.ms=604800000
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.payment.events.v1 --partitions 3 --replication-factor 1 --config retention.ms=604800000

<span class="tok-comment"># Compacted product catalog topic (keeps latest state per sku)</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.product.catalog.v1 --partitions 3 --replication-factor 1 --config cleanup.policy=compact

<span class="tok-comment"># Retry (1 day) and Dead-Letter topics (14 days = 1209600000 ms)</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.inventory.dlt.v1 --partitions 3 --replication-factor 1 --config retention.ms=1209600000
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.notification.retry.5s.v1 --partitions 3 --replication-factor 1 --config retention.ms=86400000
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.notification.dlt.v1 --partitions 3 --replication-factor 1 --config retention.ms=1209600000
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.payment.dlt.v1 --partitions 3 --replication-factor 1 --config retention.ms=1209600000

<span class="tok-comment"># Verify on your machine: prints Topic, PartitionCount, ReplicationFactor, Configs, and per-partition Leader/Replicas/Isr</span>
kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic shopflow.order.events.v1</code></pre>

<p><strong>2) Shared TypeScript contract for Node.js services (<code>inventory-service</code> &amp; <code>notification-service</code> using KafkaJS or <code>@confluentinc/kafka-javascript</code>):</strong></p>
<pre><code class="language-typescript"><span class="tok-comment">// contracts/order-events.ts — shared contract for Node.js services (no raw PII, integer VND)</span>
export type ShopFlowEventType =
  | 'OrderCreated'
  | 'InventoryReserved'
  | 'InventoryRejected'
  | 'PaymentCaptured'
  | 'PaymentFailed'
  | 'InventoryReleased'
  | 'OrderConfirmed'
  | 'OrderCancelled'
  | 'ProductCatalogUpdated';

export interface OrderItem {
  sku: string;
  qty: number;
  unitPriceVnd: number;
}

export interface OrderCreatedData {
  orderId: string;
  customerId: string;
  items: OrderItem[];
  totalVnd: number;
  voucherCode?: string | null;
}

export interface EventEnvelope&lt;T&gt; {
  occurredAt: string; <span class="tok-comment">// ISO-8601 UTC</span>
  data: T;
}

export interface KafkaEventHeaders {
  'event-id': string;
  'event-type': ShopFlowEventType;
  'schema-version': string;
  source: string;
  'correlation-id': string;
  'causation-id': string;
  traceparent: string;
}</code></pre>

<p><strong>3) Matching Java 21 <code>record</code> contract for Spring Boot services (<code>order-service</code> &amp; <code>payment-service</code>):</strong></p>
<pre><code class="language-java"><span class="tok-comment">// OrderContracts.java — exact field parity with TypeScript contract above</span>
<span class="tok-comment">// Wrapped inside one public interface so javac compiles this single file cleanly</span>
<span class="tok-comment">// (in multi-module repos, teams often place each public record in its own .java file).</span>
package com.shopflow.contracts;

import java.time.Instant;
import java.util.List;

public interface OrderContracts {
    record OrderItem(String sku, int qty, long unitPriceVnd) {}

    record OrderCreatedData(
        String orderId,
        String customerId,
        List&lt;OrderItem&gt; items,
        long totalVnd,
        String voucherCode
    ) {}

    record EventEnvelope&lt;T&gt;(
        Instant occurredAt,
        T data
    ) {}
}</code></pre>

<p>Compare the TypeScript interfaces and Java 21 <code>record</code> classes line by line: identical field names (<code>orderId</code>, <code>customerId</code>, <code>unitPriceVnd</code>, <code>totalVnd</code>, <code>occurredAt</code>), identical integer money units (<code>long</code> in Java, integer <code>number</code> in JS), and the same 7 Kafka headers carried outside the JSON body. In <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Lesson 11.2</a>, you will wire these contracts to Spring Boot <code>KafkaTemplate</code> / <code>@KafkaListener</code>, Node.js KafkaJS, transactional outbox + Debezium CDC, and real PostgreSQL idempotency tables.</p>

<h3>6. "What if…", real-world evidence, cuongthai.com lessons and attacker mindset</h3>
<p><strong>Four "What if…" stress-tests against your blueprint before coding:</strong></p>
<ol>
<li><strong>What if <code>payment-service</code> goes down for 30 minutes during a flash sale?</strong> Thanks to Kafka's temporal decoupling, <code>order-service</code> and <code>inventory-service</code> keep accepting orders and reserving stock; <code>shopflow.inventory.events.v1</code> buffers <code>InventoryReserved</code> safely until <code>payment-service</code> recovers and resumes from its committed offset. However, because we enforce a <strong>15-minute reservation TTL</strong> so stalled checkouts automatically return stock to the pool, stock reserved 25 minutes ago may already have expired and been sold to another buyer. Therefore, <strong>mandatory rule:</strong> before charging the customer, <code>payment-service</code> must check <code>now &lt; expiresAt</code> on the <code>InventoryReserved</code> payload; if the reservation has already expired (<code>now &gt;= expiresAt</code>), it must skip charging and publish <code>PaymentFailed(reason=RESERVATION_EXPIRED)</code> so <code>order-service</code> cleanly closes the order as <code>OrderCancelled</code>.</li>
<li><strong>What if six months after launch, the Marketing team wants a new <code>loyalty-service</code> to award points?</strong> They create a new consumer group (<code>cg.loyalty.points</code>) subscribing to <code>shopflow.order.events.v1</code>, filtering <code>event-type = OrderConfirmed</code> via Kafka headers. Neither <code>order-service</code> nor <code>payment-service</code> changes a single line of code.</li>
<li><strong>What if <code>order-service</code> commits the row in PostgreSQL and crashes 2 ms before publishing <code>OrderCreated</code>?</strong> That is the classic dual-write gap (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a>). Our blueprint already reserves an <code>outbox_events</code> table inside every writing service's database so Lesson 11.2 can capture changes reliably via Debezium CDC.</li>
<li><strong>What if two concurrent orders both buy the same two SKUs in opposite order (Order 1: <code>SKU-A, SKU-B</code>; Order 2: <code>SKU-B, SKU-A</code>)?</strong> Because Kafka partitions by <code>orderId</code>, two <code>inventory-service</code> workers can process them simultaneously in PostgreSQL. Always sort <code>items</code> by <code>sku</code> ascending before acquiring row locks (<code>SELECT ... FOR UPDATE</code> or conditional <code>UPDATE</code>) to eliminate PostgreSQL deadlocks.</li>
</ol>

<p><strong>Real-world engineering evidence (official sources):</strong></p>
<ul>
<li>In Cloudflare's official engineering blog post <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (19/07/2022), Cloudflare describes running Kafka in production since 2014 across 14 clusters (~330 nodes) and over one trillion inter-service messages — and notes that their inter-service <em>Messagebus</em> cluster enforces <strong>one Protobuf message type per topic</strong>. Notice the conscious architectural trade-off here: Cloudflare's one-type-per-topic model aligns cleanly with Schema Registry's default <code>TopicNameStrategy</code> and strict per-type isolation, whereas ShopFlow intentionally groups multiple lifecycle events of the same entity (<code>OrderCreated</code>, <code>OrderConfirmed</code>, <code>OrderCancelled</code>) into <code>shopflow.order.events.v1</code> keyed by <code>orderId</code> so they stay strictly ordered in one partition — requiring <code>RecordNameStrategy</code> / <code>TopicRecordNameStrategy</code> or a <code>oneOf</code>/union envelope in Schema Registry. Both approaches share the same core discipline: explicit topic ownership and strict contracts defined up front.</li>
<li>In Cloudflare's follow-up post <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em> (24/01/2023), they explain that naive liveness checks (only verifying broker connectivity) miss "stuck but connected" consumers, so they moved to offset/lag-progression checks on Kubernetes — a principle we will apply when monitoring ShopFlow in <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Lesson 11.3</a>.</li>
</ul>

<div class="note-ct"><strong>Lessons from cuongthai.com (real production incidents):</strong><br>
• On <strong>03/07/2026</strong> and <strong>06/07/2026</strong>, two deploy workflows triggered on push raced each other — causing 500 errors because the database schema lagged behind the new image, plus an <code>Exited (137)</code> container. On <strong>19–20/08/2026</strong>, overlapping desktop release sessions bumped versions 11 times in 4.5 hours and built one release twice. In an event-driven architecture where four services deploy independently, backward-compatible schemas and idempotent consumers are the exact safeguards that keep overlapping releases from corrupting state.<br>
• In a very common mishap, running dev/test with live Cloudflare R2 keys left test files in the production bucket and sent real report emails to fake addresses. That is why ShopFlow's design explicitly requires a <strong>sandbox mode</strong> for <code>notification-service</code> (and separate non-prod topics/credentials) so local tests never email real customers.<br>
• Remember scale: <code>cuongthai.com</code> itself runs cleanly on a single 6 GB RAM VPS (where Cloudflare cuts HTTP requests at ~100–125 seconds with error 524, and CT Work tracks background AI tasks with a lease + heartbeat + 60-second scanner). Do not spin up a 4-service Kafka cluster for a tiny solo project — learn this capstone blueprint so you are ready for multi-team, high-traffic systems and backend interviews.</div>

<div class="callout danger"><p><strong>Attacker mindset (hypothetical scenarios — how someone abuses a sloppy event design):</strong><br>
<strong>1. Event Spoofing (Rogue Producer):</strong> Suppose the team leaves Kafka without ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>) and a compromised reporting tool or misconfigured dev service publishes a forged <code>PaymentCaptured</code> event onto <code>shopflow.payment.events.v1</code>. <code>order-service</code> trusts the topic blindly, flips the order to <code>CONFIRMED</code>, and ships merchandise for 0 VND! <em>Defense:</em> enforce TLS + SASL + strict topic-prefix ACLs (notice the trailing dot <code>shopflow.payment.</code> from Demo 1!) so <strong>only</strong> <code>payment-service</code> holds <code>WRITE</code> permission on <code>shopflow.payment.events.v1</code>, and keep payment gateway transaction IDs verifiable.<br>
<strong>2. Inventory Hoarding &amp; PII Harvesting:</strong> A bot floods <code>POST /orders</code> with thousands of fake orders to lock up every unit via <code>InventoryReserved</code> while never paying — or a developer carelessly includes raw phone numbers and card details in <code>OrderCreated</code> so any downstream analytics team reading the 7-day immutable log harvests customer PII. <em>Defense:</em> validate and rate-limit at the API edge (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2</a>), enforce automatic reservation TTL expiration, and block raw PII fields in CI contract checks as in Demo 2.</p></div>

<h3>How teams do this in production</h3>
<ol>
<li><strong>Architecture Decision Record (ADR) &amp; Event Catalog before coding:</strong> Teams review a 2-page design doc listing every topic, writer owner, partition key, consumer group, retention window and compensation path before opening service repositories.</li>
<li><strong>Topics as Code (GitOps / Terraform) with auto-creation disabled:</strong> Production brokers set <code>auto.create.topics.enable=false</code> (overriding the Kafka default of <code>true</code>) so a typo in a service config cannot silently spawn a 1-partition, RF=1 topic. Topic specs live in Git and deploy through CI (you will explore IaC tooling further in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>).</li>
<li><strong>Schema Registry checks in CI:</strong> Every pull request touching an event contract runs a compatibility check (<code>BACKWARD</code>) against Schema Registry and rejects raw PII fields or breaking renames automatically.</li>
<li><strong>Cross-language Contract Tests + Testcontainers:</strong> When <code>order-service</code> is Java and <code>inventory-service</code> is Node.js, CI spins up a real Kafka container via Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) to verify that serialized Java events deserialize cleanly in TypeScript and vice versa.</li>
<li><strong>Built-in Notification Sandbox &amp; Lag Runbooks:</strong> Non-production environments force <code>notification-service</code> to log or sink emails to a local trap (never real SMTP/SMS providers), while production ships with consumer lag alerts and a DLT replay runbook from day one (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Lesson 11.3</a>).</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>Intern / Fresher — "Why didn't your four order services share one PostgreSQL database or call each other over REST?"</strong><br>
<em>Model answer:</em> Sharing tables couples teams tightly so any schema migration breaks other services, while chaining synchronous REST calls multiplies tail latency and makes checkout fail whenever email or analytics is slow. Publishing facts to Kafka lets each service own its private tables, stay fast on checkout, and absorb traffic spikes independently.<br>
<em>Follow-up "why":</em> "Wait — doesn't removing a single DB mean you lost ACID transactions? How do you keep data consistent?" (Lead into local transactions + Outbox + Saga compensation.)<br>
<em>Common mistake:</em> Saying "Kafka is faster than REST" without mentioning coupling, fault isolation, or eventual consistency trade-offs.</li>
<li><strong>Junior — "In an order system on Kafka, should the partition key be <code>orderId</code> or <code>sku</code>? If you pick <code>orderId</code>, how do you stop flash-sale overselling?"</strong><br>
<em>Model answer:</em> Use <code>orderId</code> for all order lifecycle topics so events for one order stay in order on one partition and traffic spreads evenly across consumers — plus a single order can hold multiple SKUs anyway. Prevent overselling inside <code>inventory-service</code>'s PostgreSQL database using an atomic conditional update (<code>WHERE available &gt;= qty</code>) and sorted SKU locking to avoid deadlocks.<br>
<em>Follow-up "why":</em> "What happens to your 12 consumers during a flash sale of one popular phone if someone mistakenly picks <code>key = sku</code>?" (11 consumers sit idle, 1 partition hits 12x skew.)<br>
<em>Common mistake:</em> Thinking Kafka partition keys can replace database concurrency control for multi-item inventory.</li>
<li><strong>Mid-level (1–2 years) — "Walk me through what happens when inventory reserves stock, then payment fails — and what if the cancellation event is delivered twice?"</strong><br>
<em>Model answer:</em> <code>payment-service</code> publishes <code>PaymentFailed</code>; <code>order-service</code> moves <code>PENDING → CANCELLED</code> and emits <code>OrderCancelled</code>; <code>inventory-service</code> consumes <code>OrderCancelled</code> and compensates by releasing stock and emitting <code>InventoryReleased</code>. To survive duplicate deliveries, every consumer records <code>(group, event-id)</code> in a unique <code>processed_events</code> table inside the same DB transaction and checks that the reservation is still in <code>RESERVED</code> state before adding stock back.<br>
<em>Follow-up "why":</em> "What if <code>OrderCancelled</code> arrives at <code>inventory-service</code> <em>before</em> <code>OrderCreated</code> due to an unusual retry path?" (Explain why same-topic + same-key keeps them ordered, and why storing a <code>CANCELLED</code> tombstone/guard handles out-of-order edge cases.)<br>
<em>Common mistake:</em> Forgetting compensation entirely (leaking stock) or blindly incrementing stock without checking reservation state (inventing phantom stock).</li>
<li><strong>Senior (3+ years) — "Why choreography instead of a Saga orchestrator here, and how would a new analytics service backfill 3 months of order history if topic retention is only 7 days?"</strong><br>
<em>Model answer:</em> For 4 services with a clean linear flow, choreography minimizes central coupling and lets new subscribers plug in freely; once workflows grow beyond ~6–8 steps with complex branching or central SLA timeouts, migrating to an explicit orchestrator pays off. For 3-month backfill when Kafka retention is 7 days, never raise topic retention blindly to infinity without cost analysis — instead sink events to Object Storage/data lake (<a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a>) or snapshot from the source service's database via CDC initial snapshot / compacted state topic.<br>
<em>Follow-up "why":</em> "Where does Kafka's built-in <code>exactly_once</code> stop helping in this 4-service architecture?" (Kafka transactions only cover Kafka-to-Kafka read-process-write; PostgreSQL updates, external payment gateways and emails still require Outbox + idempotent consumers.)<br>
<em>Common mistake:</em> Claiming "we just turn on Kafka transactions and everything across Postgres and Stripe is exactly-once."</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Stress-test flash-sale key skew &amp; overselling:</strong> Run Demo 1 with 12 partitions, 30 units in stock and 300 orders: <code>PARTITIONS=12 FLASH_STOCK=30 FLASH_ORDERS=300 node chay/kafka-11-1-thiet-ke/01-mo-phong-thiet-ke-topic-va-key.mjs</code>. Observe how <code>key=sku</code> leaves <code>11/12</code> partitions empty (<code>12.00x</code> skew), how no-lock DB oversells to <code>-6</code>, and how atomic DB locking holds stock at exactly <code>0</code>.</li>
<li><strong>Break BACKWARD schema compatibility on purpose:</strong> Run Demo 2 with <code>ALLOW_V2_OPTIONAL=0 node chay/kafka-11-1-thiet-ke/02-mo-phong-kiem-hop-dong-su-kien.mjs</code> and confirm the validator blocks the <code>v1 → v1.1</code> upgrade the moment you force a required field with no default.</li>
<li><strong>Scale up the Saga &amp; duplicate storm:</strong> Run Demo 3 with <code>TOTAL_ORDERS=40 INITIAL_STOCK=25 DUP_EVERY=3 node chay/kafka-11-1-thiet-ke/03-mo-phong-luong-dat-hang-va-bu-tru.mjs</code>. Compare Mode A (stock drift <code>-10</code>, <code>13</code> duplicate notifications) against Mode B (<code>drift = 0</code>, <code>0</code> duplicate notifications, <code>0</code> double releases, <code>1</code> poison pill isolated in DLT).</li>
<li><strong>Draft your own capstone blueprint (1 page):</strong> Keep ShopFlow, or adapt the exact 4-service template to the ongoing <strong>LabFlow</strong> project (or the topic you registered in <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a> — e.g. Room Booking → Equipment Inventory → Late-Fee Billing → Notification). Write down your own table of 4 services, 5+ topics (with partition keys and retention), 6+ past-tense events and 1 compensation path so you are ready to build it in <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Lesson 11.2</a>.</li>
</ol>
<p><strong>Done when:</strong> All three command variations above produce the expected zero-oversell, blocked-breaking-schema, and zero-stock-drift outputs on your machine, AND you have a complete 1-page topic &amp; event table ready for Lesson 11.2.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Database-per-service</span><span class="v">Each microservice owns its private database tables; no other service reads or writes those tables directly.</span></div>
<div class="kv"><span class="k">Single-writer topic ownership</span><span class="v">Only one designated service holds ACL write permission to a given topic, preventing forged events and schema drift.</span></div>
<div class="kv"><span class="k">Event contract</span><span class="v">Formal agreement on key, headers, payload fields, data types and compatibility rules between producer and unknown consumers.</span></div>
<div class="kv"><span class="k">Correlation ID &amp; Causation ID</span><span class="v">Headers linking every event in one business journey (<code>correlation-id</code>) and pointing to the exact parent event that triggered it (<code>causation-id</code>).</span></div>
<div class="kv"><span class="k">Saga compensation</span><span class="v">A follow-up business action (such as releasing reserved stock) that undoes an earlier step when a downstream service fails.</span></div>
<div class="kv"><span class="k">Choreography</span><span class="v">Decentralized coordination where each service listens to domain events and reacts independently without a central controller.</span></div>
<div class="kv"><span class="k">BACKWARD compatibility</span><span class="v">Default Schema Registry rule ensuring newer consumers can still decode older records sitting in Kafka's log.</span></div>
<div class="kv"><span class="k">Dead-Letter Topic (DLT)</span><span class="v">Side topic where unparseable or permanently failing records are parked so they never stall healthy partitions.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Split ShopFlow into four services with private databases (<code>order-service</code>, <code>inventory-service</code>, <code>payment-service</code>, <code>notification-service</code>) so no service reaches into another's tables or blocks checkout on slow downstream HTTP calls.</li>
<li>Name topics by domain (<code>&lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;.v&lt;N&gt;</code>), enforce single-writer ACLs with a trailing dot prefix, separate compacted state topics from 7-day domain event logs, and provision retry/DLT topics from day one.</li>
<li>Partition all order lifecycle topics by <code>orderId</code> to avoid flash-sale hot partitions and preserve per-order ordering, while relying on PostgreSQL atomic conditional updates (<code>WHERE available &gt;= qty</code>) to prevent overselling.</li>
<li>Treat every Kafka record as a 4-part contract: <code>orderId</code> key, 7 tracing/dedup headers, integer-money payload with zero raw PII, and <code>BACKWARD</code>-compatible schema evolution across Java and TypeScript.</li>
<li>Design failure and Saga compensation paths (<code>PaymentFailed → OrderCancelled → InventoryReleased</code>) upfront, guarded by transactional <code>processed_events</code> tables and explicit state checks so at-least-once duplicates never double-restock or double-notify.</li>
<li>You now have the complete ShopFlow blueprint — next in <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Lesson 11.2</a> you will build these four services with Spring Boot, Node.js, Outbox + Debezium and idempotent consumers.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Full reference for Kafka 4.x topic configs, KRaft, ACLs, retention, compaction and producer/consumer defaults.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/platform/current/schema-registry/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Confluent Schema Registry Documentation</span><span class="lc-sub">Reference for BACKWARD/FORWARD/FULL compatibility rules and managing Avro, Protobuf and JSON Schema contracts.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Pattern: Transactional Outbox (microservices.io)</span><span class="lc-sub">Explains how each service atomically updates its local database and queues domain events without dual-write loss.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog: Using Apache Kafka to process 1 trillion inter-service messages (2022)</span><span class="lc-sub">Real production case study of strict topic/schema discipline (one Protobuf message type per Messagebus topic) across 14 clusters.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog: Intelligent, automatic restarts for unhealthy Kafka consumers (2023)</span><span class="lc-sub">Why production Kafka designs monitor offset progression and lag rather than naive broker connectivity checks.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation</span><span class="lc-sub">API guide for Node.js/TypeScript producers, consumers and headers (check project maintenance or evaluate @confluentinc/kafka-javascript before production).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.1 · Dự án cuối khoá: hệ thống đặt hàng hướng sự kiện</span>
<h2>Vẽ bản thiết kế hệ thống đặt hàng trước khi gõ dòng code đầu tiên</h2>
<p class="lead">Qua mười chương đầu, bạn đã học riêng lẻ từng mảnh ghép của Apache Kafka: nhật ký chỉ ghi thêm, partition, key, consumer group, chống trùng, schema, outbox/CDC, xử lý luồng, giám sát và các bài toán vận hành. Sang Chương 11, ta gom toàn bộ kiến thức đó vào một dự án cuối khoá nhiều dịch vụ thật sự: <strong>ShopFlow</strong> — hệ thống đặt hàng hướng sự kiện gồm 4 dịch vụ (Đơn hàng, Kho, Thanh toán, Thông báo). Trước khi viết dòng code Spring Boot hay Node.js đầu tiên ở <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Bài 11.2</a>, bạn cần một bản vẽ chặt chẽ trên giấy — ranh giới dịch vụ, danh mục topic, khoá partition, hợp đồng sự kiện và luồng bù trừ khi lỗi — rồi tự tay kiểm chứng từng quyết định thiết kế bằng ba chương trình mô phỏng chạy thật ngay trong bài này.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-lab-6-dat-hang-an-toan-ct-shop">PostgreSQL Lab 6 — CT Shop: đặt hàng an toàn</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design 10.3 — Hợp đồng sự kiện</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Software Architecture 4.3 — Kiến trúc hướng sự kiện (Broker &amp; Mediator)</a>: cách đặt hàng an toàn trong một CSDL duy nhất bằng giao dịch SQL, nền tảng phong bì CloudEvents/AsyncAPI và đánh đổi giữa hai topology Broker và Mediator. Bài dự án cuối khoá này không giảng lại phần nền đó mà đi thẳng vào bản thiết kế Apache Kafka đa dịch vụ cụ thể: định cỡ topic, giải bài toán xung đột khoá partition, kiểm định tương thích schema và mô phỏng luồng bù trừ Saga.</p></div>

<h3>1. Toàn cảnh 4 dịch vụ và ranh giới dữ liệu nghiêm ngặt</h3>
<p>Hãy liên tưởng hệ thống đặt hàng giống một nhà hàng lớn có bốn quầy độc lập: <strong>Quầy nhận đơn</strong> ghi phiếu khách đặt, <strong>Kho bếp</strong> đếm và giữ nguyên liệu, <strong>Quầy thu ngân</strong> quẹt thẻ tính tiền, và <strong>Quầy gọi khách</strong> báo tin khi đơn thành công hay bị huỷ. Không nhân viên nào được chạy sang quầy khác tự sửa sổ của họ. Thay vào đó, mọi quầy ghi các sự thật đã xảy ra vào một cuốn sổ giao ca đặt giữa sảnh (Apache Kafka) và tự phản ứng với những dòng liên quan tới mình.</p>
<p>Khi làm một ứng dụng nguyên khối (monolith) trên một PostgreSQL duy nhất (như CT Shop ở khoá PostgreSQL), đặt hàng chỉ là một khối <code>BEGIN ... COMMIT</code>. Nhưng ngay khi tách thành 4 dịch vụ độc lập — mỗi đội phụ trách một dịch vụ, triển khai khác lịch, giữ CSDL riêng (<strong>database-per-service</strong> — mỗi dịch vụ một CSDL riêng) — ta không còn giao dịch ACID xuyên 4 dịch vụ nữa. Apache Kafka đóng vai trò "xương sống sự kiện" bền vững nối bốn dịch vụ lại mà không biến chúng thành chuỗi cuộc gọi HTTP đồng bộ dễ gãy đổ.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">order-service — Dịch vụ Đơn hàng (Spring Boot + PostgreSQL)</div><div class="lz-nsub">Sở hữu bảng <code>orders</code>, máy trạng thái đơn (<code>PENDING → CONFIRMED / CANCELLED</code>) và bảng sao cục bộ <code>product_catalog_cache</code> đồng bộ từ <code>shopflow.product.catalog.v1</code> để kiểm tra mã SKU/giá trước khi tạo đơn mà không gọi REST sang Kho. Nhận request đặt hàng HTTP, ghi PostgreSQL + bảng outbox, rồi phát sự kiện lên <code>shopflow.order.events.v1</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">inventory-service — Dịch vụ Kho (Node.js TypeScript + PostgreSQL)</div><div class="lz-nsub">Sở hữu bảng <code>sku_stock</code> và <code>stock_reservations</code>. Đọc <code>OrderCreated</code> để giữ hàng nguyên tử, phát <code>InventoryReserved</code> hoặc <code>InventoryRejected</code>, phát ảnh chụp danh mục lên <code>shopflow.product.catalog.v1</code>, đẩy poison pill vào <code>shopflow.inventory.dlt.v1</code>, và nhả hàng về kho khi thấy <code>OrderCancelled</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">payment-service — Dịch vụ Thanh toán (Spring Boot + PostgreSQL)</div><div class="lz-nsub">Sở hữu bảng <code>payments</code> và khoá chống thu tiền trùng với cổng thanh toán. Đọc <code>InventoryReserved</code>, thực hiện thu tiền, rồi phát <code>PaymentCaptured</code> hoặc <code>PaymentFailed</code> lên <code>shopflow.payment.events.v1</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">notification-service — Dịch vụ Thông báo (Node.js TypeScript + PostgreSQL/Redis)</div><div class="lz-nsub">Sở hữu bảng <code>notification_logs</code> và bảng chống trùng. Đọc sự kiện chốt trạng thái đơn (<code>OrderConfirmed</code>, <code>OrderCancelled</code>) để gửi email/push, có retry topic không chặn và DLT khi nhà cung cấp lỗi.</div></div></div>
</div>

<p>Để ý vì sao dự án cuối khoá cố tình phối hợp cả <strong>Spring Boot (Java)</strong> lẫn <strong>Node.js (TypeScript)</strong>: ngoài công ty hiếm khi cả hệ thống lớn chỉ viết bằng một ngôn ngữ duy nhất, và điểm mạnh nhất của Kafka là tách rời hoàn toàn ngôn ngữ lập trình miễn các bên tuân thủ cùng một hợp đồng sự kiện. Bảng dưới đây chốt ranh giới của 4 dịch vụ bạn sẽ dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Bài 11.2</a>:</p>

<table>
<thead>
<tr><th>Dịch vụ</th><th>Công nghệ</th><th>Bảng CSDL sở hữu riêng</th><th>Topic phát ra (duy nhất 1 bên ghi)</th><th>Topic lắng nghe (Consumer Group)</th></tr>
</thead>
<tbody>
<tr><td><code>order-service</code></td><td>Spring Boot + Spring Kafka</td><td><code>orders</code>, <code>order_items</code>, <code>product_catalog_cache</code>, <code>outbox_events</code>, <code>processed_events</code></td><td><code>shopflow.order.events.v1</code></td><td><code>cg.order.saga-coordinator</code> ← sự kiện Kho &amp; Thanh toán; <code>cg.order.catalog-sync</code> ← <code>shopflow.product.catalog.v1</code></td></tr>
<tr><td><code>inventory-service</code></td><td>Node.js TS + KafkaJS</td><td><code>sku_stock</code>, <code>stock_reservations</code>, <code>outbox_events</code>, <code>processed_events</code></td><td><code>shopflow.inventory.events.v1</code>, <code>shopflow.product.catalog.v1</code>, <code>shopflow.inventory.dlt.v1</code></td><td><code>cg.inventory.reservation</code> ← sự kiện Đơn hàng</td></tr>
<tr><td><code>payment-service</code></td><td>Spring Boot + Spring Kafka</td><td><code>payments</code>, <code>outbox_events</code>, <code>processed_events</code></td><td><code>shopflow.payment.events.v1</code>, <code>shopflow.payment.dlt.v1</code></td><td><code>cg.payment.checkout</code> ← sự kiện Kho</td></tr>
<tr><td><code>notification-service</code></td><td>Node.js TS + KafkaJS</td><td><code>notification_logs</code>, <code>processed_events</code></td><td><code>shopflow.notification.retry.5s.v1</code>, <code>shopflow.notification.dlt.v1</code></td><td><code>cg.notification.mailer</code> ← sự kiện Đơn hàng + retry topic</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cho 4 dịch vụ chọc chung một CSDL hoặc gọi REST đồng bộ nối đuôi nhau.</strong> Hai lỗi kinh điển này biến kiến trúc microservices thành một "monolith phân tán" vừa chậm vừa khó sửa. Thứ nhất, nếu <code>order-service</code> chạy SQL sửa thẳng bảng <code>sku_stock</code>, ngày đội Kho đổi tên cột là Đơn hàng sập ngay trên production. Thứ hai, nếu <code>order-service</code> gọi đồng bộ <code>POST /inventory/reserve</code> → ngồi chờ → <code>POST /payment/charge</code> → ngồi chờ → <code>POST /notify/send</code>, độ ổn định của trang đặt hàng sẽ bị kéo tụt theo mắt xích chậm nhất: chỉ cần nhà cung cấp email treo 30 giây là khách nhận lỗi timeout dù thẻ đã bị trừ tiền. Dùng Kafka để mỗi dịch vụ giữ chặt CSDL riêng và phản ứng bất đồng bộ.</p></div>

<h3>2. Danh mục Topic: đặt tên theo miền, chọn Key, định cỡ Partition, Retention và độ bền</h3>
<p>Áp dụng trọn vẹn các quy tắc ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2 (Số partition và quy ước đặt tên)</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4 (Retention và compaction)</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3 (Nhân bản và ISR)</a>, toàn bộ topic của ShopFlow tuân thủ ba kỷ luật cứng:</p>
<ul>
<li><strong>Đặt tên theo miền nghiệp vụ:</strong> dạng <code>&lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;.v&lt;N&gt;</code> chỉ dùng chữ thường, số và dấu chấm — không trộn dấu <code>.</code> và <code>_</code> (tránh xung đột chỉ số <strong>JMX</strong> — Java Management Extensions, giao thức xuất chỉ số giám sát của Kafka/JVM tự đổi dấu <code>.</code> thành <code>_</code> nên hai topic <code>a.b</code> và <code>a_b</code> sẽ trùng tên metric và ghi đè số đo của nhau), và không bắt đầu bằng <code>__</code> (dành riêng cho topic nội bộ Kafka như <code>__consumer_offsets</code>).</li>
<li><strong>Một chủ sở hữu ghi (Single-writer ownership):</strong> Đúng <em>một</em> dịch vụ được cấp quyền ACL ghi vào mỗi topic. Nhiều consumer group có thể đọc thoải mái, nhưng không dịch vụ nào khác được phép ghi ké vào sổ của chủ đề đó.</li>
<li><strong>Phân tách rõ vai trò topic:</strong> nhóm topic sự kiện miền (<code>cleanup.policy=delete</code>, lưu 7 ngày = <code>604800000 ms</code>), một topic danh mục sản phẩm nén trạng thái (<code>shopflow.product.catalog.v1</code> với <code>cleanup.policy=compact</code> để <code>order-service</code> dựng bản sao giá/trạng thái SKU cục bộ mà không gọi REST sang Kho), và các topic Retry / DLT riêng (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>) do chính dịch vụ tiêu thụ làm chủ sở hữu để thông điệp độc (poison pill) không bao giờ làm kẹt luồng đặt hàng.</li>
</ul>

<table>
<thead>
<tr><th>Tên topic</th><th>Chủ sở hữu (Bên ghi)</th><th>Partition key</th><th>Số partition (Máy nhà / Prod)</th><th>Chính sách lưu (Retention)</th><th>Độ bền topic (Production)</th></tr>
</thead>
<tbody>
<tr><td><code>shopflow.order.events.v1</code></td><td><code>order-service</code></td><td><code>orderId</code></td><td>3 / 12</td><td><code>delete</code> · 7 ngày (<code>604800000 ms</code>)</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
<tr><td><code>shopflow.inventory.events.v1</code></td><td><code>inventory-service</code></td><td><code>orderId</code></td><td>3 / 12</td><td><code>delete</code> · 7 ngày</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
<tr><td><code>shopflow.inventory.dlt.v1</code></td><td><code>inventory-service</code></td><td><code>orderId</code></td><td>3 / 3</td><td><code>delete</code> · 14 ngày (<code>1209600000 ms</code>)</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
<tr><td><code>shopflow.payment.events.v1</code></td><td><code>payment-service</code></td><td><code>orderId</code></td><td>3 / 12</td><td><code>delete</code> · 7 ngày</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
<tr><td><code>shopflow.product.catalog.v1</code></td><td><code>inventory-service</code></td><td><code>sku</code></td><td>3 / 6</td><td><code>compact</code> · giữ bản mới nhất</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
<tr><td><code>shopflow.notification.retry.5s.v1</code></td><td><code>notification-service</code></td><td><code>orderId</code></td><td>3 / 6</td><td><code>delete</code> · 1 ngày (<code>86400000 ms</code>)</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
<tr><td><code>shopflow.notification.dlt.v1</code></td><td><code>notification-service</code></td><td><code>orderId</code></td><td>3 / 3</td><td><code>delete</code> · 14 ngày (<code>1209600000 ms</code>)</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
<tr><td><code>shopflow.payment.dlt.v1</code></td><td><code>payment-service</code></td><td><code>orderId</code></td><td>3 / 3</td><td><code>delete</code> · 14 ngày</td><td>RF=3, <code>min.insync.replicas=2</code></td></tr>
</tbody>
</table>

<p><strong>Lưu ý độ bền phía Producer (<code>acks=all</code> là cấu hình của producer, không phải tham số tạo topic):</strong> Trong khi <code>RF=3</code> và <code>min.insync.replicas=2</code> đặt trên topic/broker, thì <code>acks=all</code> (đi kèm <code>enable.idempotence=true</code> — cả hai đều là mặc định trên Apache Kafka 4.x) là cấu hình phía <strong>producer</strong>. Mọi producer trong ShopFlow — <em>kể cả producer đẩy bản ghi lỗi sang Retry và DLT</em> — đều phải giữ <code>acks=all</code> để sự cố chuyển đổi leader không làm rơi mất sự kiện đơn hàng hay mất dấu thư chết.</p>

<p><strong>Quyết định thiết kế khó nhất trong bảng trên — vì sao chọn <code>key = orderId</code> chứ không phải <code>key = sku</code>?</strong> Nhiều bạn mới học hay nghĩ: "Chia partition theo <code>sku</code> đi, để mỗi sản phẩm chỉ có đúng 1 consumer xử lý tuần tự thì khỏi lo bán âm kho!" Cách làm đó gãy ngay ở hai điểm:</p>
<ol>
<li><strong>Một đơn hàng thường chứa nhiều SKU:</strong> Khách mua cùng lúc bàn phím, màn hình và chuột — một sự kiện <code>OrderCreated</code> không thể băm theo ba mã SKU cùng lúc được.</li>
<li><strong>Bẫy partition nóng ngày flash sale:</strong> Khi 200 khách đổ xô mua cùng một món đang giảm giá sốc (<code>SKU-FLASH-01</code>), dùng <code>key = sku</code> sẽ dồn 100% đơn hàng vào đúng 1 partition, còn toàn bộ consumer khác ngồi chơi (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>).</li>
</ol>
<p>Vì vậy, mọi topic thuộc vòng đời đơn hàng đều dùng <strong><code>key = orderId</code></strong>: tải chia đều khắp các partition và mọi biến cố của cùng một đơn (<code>OrderCreated</code> → <code>OrderConfirmed</code> / <code>OrderCancelled</code>) luôn nằm đúng thứ tự trong cùng một partition. Thế làm sao chặn nhiều consumer chạy song song bán âm kho <code>SKU-FLASH-01</code>? Giải ngay trong PostgreSQL của <code>inventory-service</code> bằng câu lệnh cập nhật có điều kiện nguyên tử: <code>UPDATE sku_stock SET available = available - $1 WHERE sku = $2 AND available &gt;= $1</code> — PostgreSQL chỉ khoá đúng dòng của SKU đang tranh chấp mà không tạo nút cổ chai trên Kafka.</p>

<p><strong>Chạy thử Demo 1 (đo trên máy soạn: macOS arm64, Node v26.8.1 — máy bạn có thể khác đôi chút):</strong> chương trình tự động kiểm định (lint) toàn bộ 8 topic của ShopFlow, thử ACL tiền tố lỏng vs chặt, và mô phỏng đợt flash sale 200 đơn tranh nhau 50 món <code>SKU-FLASH-01</code> dưới 3 phương án:</p>
<pre><code class="language-bash">node chay/kafka-11-1-thiet-ke/01-mo-phong-thiet-ke-topic-va-key.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: PARTITIONS=6, FLASH_STOCK=50, FLASH_ORDERS=200

=== PHẦN A: KIỂM ĐỊNH DANH MỤC TOPIC SHOPFLOW ===
ĐẠT | shopflow.order.events.v1           | owner=order-service        | key=orderId | delete
ĐẠT | shopflow.inventory.events.v1       | owner=inventory-service    | key=orderId | delete
ĐẠT | shopflow.inventory.dlt.v1          | owner=inventory-service    | key=orderId | delete
ĐẠT | shopflow.payment.events.v1         | owner=payment-service      | key=orderId | delete
ĐẠT | shopflow.product.catalog.v1        | owner=inventory-service    | key=sku     | compact
ĐẠT | shopflow.notification.retry.5s.v1  | owner=notification-service | key=orderId | delete
ĐẠT | shopflow.notification.dlt.v1       | owner=notification-service | key=orderId | delete
ĐẠT | shopflow.payment.dlt.v1            | owner=payment-service      | key=orderId | delete
Tổng kết linter: ĐẠT=8/8, xung đột JMX=0
ACL prefix lỏng "shopflow.payment"  -&gt; khớp 3 topic (lọt 1 topic ngoài dự định)
ACL prefix chặt "shopflow.payment." -&gt; khớp 2 topic (lọt 0 topic)

=== PHẦN B: FLASH SALE 1 SKU NÓNG — CHỌN KEY VÀ CHỐNG BÁN ÂM KHO ===
1) key=sku     : [0, 200, 0, 0, 0, 0] | nóng nhất=200 (6.00x TB) | rỗng=5/6 -&gt; 1 consumer gánh toàn bộ, 5 consumer ngồi chơi
2) key=orderId : [28, 38, 38, 33, 34, 29] | nóng nhất=38 (1.14x TB) | rỗng=0/6 -&gt; tải rải đều, giữ thứ tự theo từng đơn
   - Kho KHÔNG khoá DB nguyên tử : giữ thành công=54, từ chối=146, tồn cuối=-4 (BÁN ÂM 4 món!)
   - Kho CÓ UPDATE nguyên tử DB  : giữ thành công=50, từ chối=150, tồn cuối=0 (âm kho=0, bảo toàn 100%)</div>

<p>Nhìn kỹ những con số thật đó: với <code>key=sku</code>, toàn bộ 200 đơn dồn hết vào 1 partition duy nhất (lệch <code>6.00x</code> trung bình, <code>5/6</code> partition trống rỗng). Đổi sang <code>key=orderId</code>, độ lệch hạ ngay xuống <code>1.14x</code> và không có partition nào ngồi chơi (lưu ý: mô phỏng dùng hàm băm FNV cục bộ chứ không phải <code>murmur2</code> của Java client, nên bài học là <em>tính chất phân bố</em>, không phải chỉ số partition cụ thể). Nhưng quan trọng không kém: nếu Kho đọc tồn kho rồi mới trừ mà không có khoá nguyên tử trong DB, 6 worker song song lập tức bán âm 4 món (<code>tồn cuối = -4</code>); bật <code>UPDATE</code> có điều kiện nguyên tử trong PostgreSQL thì giữ đúng <code>50</code>, từ chối <code>150</code>, tồn cuối về đúng <code>0</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng chọn partition key trên Kafka là đủ bảo vệ tồn kho (hoặc chọn <code>key=sku</code> để né khoá DB).</strong> Kafka chỉ giữ thứ tự <em>trong từng partition</em>, không thay thế khoá đồng thời cho tồn kho nhiều sản phẩm. Nếu chia theo <code>orderId</code> mà viết kiểu đọc-rồi-ghi ngây thơ trong <code>inventory-service</code> (<code>SELECT available</code> → kiểm bằng JavaScript → <code>UPDATE</code>), mỗi đợt flash sale đều bán âm kho. Ngược lại, nếu chia theo <code>sku</code>, một sản phẩm hot sẽ tạo partition nóng lệch <code>6x–12x</code> và bó tay với giỏ hàng nhiều món. Kết hợp <code>key=orderId</code> trên Kafka với câu lệnh <code>UPDATE</code> nguyên tử trong PostgreSQL mới là đáp án đúng.</p></div>

<h3>3. Hợp đồng sự kiện: giải phẫu bản ghi 4 ngăn, 9 sự kiện cốt lõi và tiến hoá schema</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Bài 5.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>, bạn đã biết mỗi bản ghi Kafka là một bản hợp đồng 4 ngăn giữa những đội ngũ có khi chưa từng họp chung. Trong ShopFlow, cả Spring Boot (Java) lẫn Node.js (TypeScript) đều tuân đúng cấu trúc bốn tầng sau:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Key (UTF-8)</span><span class="lz-v"><code>orderId</code> (cho các topic đơn hàng, kho, thanh toán, thông báo) hoặc <code>sku</code> (cho topic nén <code>shopflow.product.catalog.v1</code>). Đảm bảo mọi sự kiện của cùng một đơn đi vào đúng một partition.</span></div>
<div class="lz-layer"><span class="lz-k">Headers (Siêu dữ liệu)</span><span class="lz-v">7 trường bắt buộc: <code>event-id</code> (UUID để consumer chống trùng), <code>event-type</code> (lọc nhanh không cần parse JSON), <code>schema-version</code>, <code>source</code>, <code>correlation-id</code> (gom cả hành trình đơn hàng), <code>causation-id</code> (sự kiện cha trực tiếp sinh ra nó) và W3C <code>traceparent</code> (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">Observability 3.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Value (Nội dung)</span><span class="lz-v"><code>occurredAt</code> (mốc thời gian nghiệp vụ chuẩn ISO-8601 UTC) + đối tượng <code>data</code>. Mang đủ thông tin để bên đọc làm việc độc lập không phải gọi ngược HTTP (kiểu Fat / <strong>ECST</strong> — Event-Carried State Transfer, sự kiện mang theo trạng thái), dùng <strong>số nguyên cho tiền tệ</strong> (<code>totalVnd: 1290000</code>, cấm số thực float), và <strong>cấm nhét PII thô</strong> (Personally Identifiable Information — dữ liệu định danh cá nhân như số thẻ, CVV, số điện thoại, địa chỉ nhà).</span></div>
<div class="lz-layer"><span class="lz-k">Timestamp (Broker)</span><span class="lz-v">Do producer/broker gắn (có từ Kafka 0.10) để tính hạn xoá retention và lập chỉ mục theo thời gian — tách bạch với <code>occurredAt</code> của nghiệp vụ.</span></div>
</div>

<p>Dưới đây là <strong>Danh mục 9 sự kiện cốt lõi</strong> của ShopFlow (8 sự kiện vòng đời đơn hàng + 1 sự kiện danh mục sản phẩm dạng compacted). Để ý tên mọi sự kiện đều ở <strong>thì quá khứ</strong> (sự thật đã xảy ra, tuyệt đối không phải câu mệnh lệnh):</p>

<table>
<thead>
<tr><th>Loại sự kiện (<code>event-type</code>)</th><th>Topic</th><th>Bên phát</th><th>Trường chính trong <code>data</code></th><th>Phản ứng phía sau</th></tr>
</thead>
<tbody>
<tr><td><code>OrderCreated</code></td><td><code>shopflow.order.events.v1</code></td><td><code>order-service</code></td><td><code>orderId</code>, <code>customerId</code>, <code>items[{sku,qty,unitPriceVnd}]</code>, <code>totalVnd</code></td><td><code>inventory-service</code> tiến hành giữ kho</td></tr>
<tr><td><code>InventoryReserved</code></td><td><code>shopflow.inventory.events.v1</code></td><td><code>inventory-service</code></td><td><code>orderId</code>, <code>reservationId</code>, <code>items[{sku,qty}]</code>, <code>expiresAt</code></td><td><code>payment-service</code> kiểm <code>now &lt; expiresAt</code> rồi tiến hành thu tiền</td></tr>
<tr><td><code>InventoryRejected</code></td><td><code>shopflow.inventory.events.v1</code></td><td><code>inventory-service</code></td><td><code>orderId</code>, <code>reason</code> (<code>OUT_OF_STOCK</code>), <code>missingSkus</code></td><td><code>order-service</code> chuyển đơn sang <code>CANCELLED</code></td></tr>
<tr><td><code>PaymentCaptured</code></td><td><code>shopflow.payment.events.v1</code></td><td><code>payment-service</code></td><td><code>orderId</code>, <code>paymentId</code>, <code>amountVnd</code></td><td><code>order-service</code> chuyển đơn sang <code>CONFIRMED</code></td></tr>
<tr><td><code>PaymentFailed</code></td><td><code>shopflow.payment.events.v1</code></td><td><code>payment-service</code></td><td><code>orderId</code>, <code>paymentId</code>, <code>reason</code> (<code>CARD_DECLINED</code> / <code>RESERVATION_EXPIRED</code>)</td><td><code>order-service</code> chuyển đơn sang <code>CANCELLED</code></td></tr>
<tr><td><code>OrderConfirmed</code></td><td><code>shopflow.order.events.v1</code></td><td><code>order-service</code></td><td><code>orderId</code>, <code>customerId</code>, <code>totalVnd</code></td><td><code>notification-service</code> gửi email/push xác nhận</td></tr>
<tr><td><code>OrderCancelled</code></td><td><code>shopflow.order.events.v1</code></td><td><code>order-service</code></td><td><code>orderId</code>, <code>customerId</code>, <code>reason</code></td><td><code>inventory-service</code> nhả kho (nếu đã giữ); <code>notification-service</code> báo khách</td></tr>
<tr><td><code>InventoryReleased</code></td><td><code>shopflow.inventory.events.v1</code></td><td><code>inventory-service</code></td><td><code>orderId</code>, <code>reservationId</code>, <code>reason</code></td><td>Lưu vết kiểm toán xác nhận bù trừ hoàn tất</td></tr>
<tr><td><code>ProductCatalogUpdated</code></td><td><code>shopflow.product.catalog.v1</code></td><td><code>inventory-service</code></td><td><code>sku</code>, <code>name</code>, <code>unitPriceVnd</code>, <code>active</code> (hoặc tombstone <code>value=null</code> khi xoá SKU)</td><td><code>order-service</code> cập nhật (hoặc xoá khi gặp tombstone) bảng <code>product_catalog_cache</code> để kiểm tra giá/SKU cục bộ không cần gọi REST sang Kho</td></tr>
</tbody>
</table>

<p><strong>Quy ước tombstone cho topic danh mục nén (compacted):</strong> Khi một SKU bị xoá vĩnh viễn khỏi danh mục, <code>inventory-service</code> phát một bản ghi <strong>tombstone</strong> lên <code>shopflow.product.catalog.v1</code> với <code>key = sku</code> và <code>value = null</code> (vẫn giữ đủ bộ header truy vết). <code>order-service</code> thấy <code>value = null</code> sẽ xoá SKU đó khỏi bảng cục bộ <code>product_catalog_cache</code>, còn bộ dọn nhật ký (log cleaner) của Kafka sẽ xoá hẳn key sau thời gian <code>delete.retention.ms</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>).</p>

<p><strong>Luật tiến hoá schema &amp; chiến lược nhiều loại sự kiện chung một topic:</strong> Khi dùng Confluent Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>), chế độ tương thích mặc định là <code>BACKWARD</code> (tương thích ngược) — tức là consumer phiên bản mới vẫn phải đọc ngon lành các bản ghi phiên bản cũ đang nằm trong nhật ký 7 ngày của Kafka. Thêm một trường tuỳ chọn có giá trị mặc định (ví dụ <code>voucherCode = null</code>) sẽ qua cửa <code>BACKWARD</code>; thêm một trường bắt buộc không có giá trị mặc định (ví dụ <code>warehouseZone</code>) sẽ làm vỡ dữ liệu cũ và phải bị CI chặn ngay trước khi merge. Một chi tiết sống còn khi lên production: vì <code>shopflow.order.events.v1</code> gộp 3 payload khác nhau (<code>OrderCreated</code>, <code>OrderConfirmed</code>, <code>OrderCancelled</code>) vào chung 1 topic để giữ chặt thứ tự theo <code>orderId</code> trên cùng partition, chiến lược đặt tên subject mặc định của Schema Registry là <code>TopicNameStrategy</code> (<code>&lt;topic&gt;-value</code>, ép 1 schema duy nhất mỗi topic) sẽ báo xung đột ngay. Bạn phải chuyển sang <strong><code>RecordNameStrategy</code></strong> / <strong><code>TopicRecordNameStrategy</code></strong> (mỗi loại sự kiện một subject riêng) hoặc bọc các payload vào một vỏ <code>oneOf</code>/union duy nhất.</p>

<p><strong>Chạy thử Demo 2 (đo trên máy soạn: macOS arm64, Node v26.8.1):</strong> kiểm định tự động toàn bộ 9 sự kiện chuẩn của ShopFlow kèm 1 bản ghi tombstone xoá SKU (<code>value=null</code>) và thử 4 ca vi phạm hợp đồng hay gặp ngoài thực tế (rò rỉ PII, tiền tệ kiểu số thực, thiếu header truy vết, và sửa schema làm vỡ <code>BACKWARD</code>):</p>
<pre><code class="language-bash">node chay/kafka-11-1-thiet-ke/02-mo-phong-kiem-hop-dong-su-kien.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: ALLOW_V2_OPTIONAL=1

=== PHẦN A: KIỂM ĐỊNH 9 SỰ KIỆN CHUẨN + 1 TOMBSTONE DANH MỤC ===
ĐẠT | OrderCreated          | src=order-service      | key=ORD-2026-0001 | bytes=179
ĐẠT | InventoryReserved     | src=inventory-service  | key=ORD-2026-0001 | bytes=178
ĐẠT | InventoryRejected     | src=inventory-service  | key=ORD-2026-0002 | bytes=127
ĐẠT | PaymentCaptured       | src=payment-service    | key=ORD-2026-0001 | bytes=119
ĐẠT | PaymentFailed         | src=payment-service    | key=ORD-2026-0003 | bytes=124
ĐẠT | InventoryReleased     | src=inventory-service  | key=ORD-2026-0003 | bytes=129
ĐẠT | OrderConfirmed        | src=order-service      | key=ORD-2026-0001 | bytes=119
ĐẠT | OrderCancelled        | src=order-service      | key=ORD-2026-0003 | bytes=126
ĐẠT | ProductCatalogUpdated | src=inventory-service  | key=SKU-KB87      | bytes=125
ĐẠT | ProductCatalogUpdated | src=inventory-service  | key=SKU-OLD-99    | tombstone(null)
Kết quả 9 sự kiện chuẩn + 1 tombstone: ĐẠT=10/10

=== PHẦN B: BẮT 4 CA VI PHẠM HỢP ĐỒNG PHỔ BIẾN ===
BỊ CHẶN | Case 1: Nhét PII thô (cardNumber, phone) -&gt; [rò rỉ PII cấm (data.phone); rò rỉ PII cấm (data.cardNumber)]
BỊ CHẶN | Case 2: Tiền tệ dùng số thực (float) -&gt; [tiền tệ không phải số nguyên không âm (data.amountVnd=199999.95)]
BỊ CHẶN | Case 3: Thiếu correlation-id và traceparent -&gt; [thiếu header correlation-id; thiếu header traceparent]
Schema v1 -&gt; v1.1 (thêm voucherCode mặc định null): ĐẠT BACKWARD
Schema v1 -&gt; v2   (thêm warehouseZone bắt buộc): BỊ CHẶN: thêm trường bắt buộc "warehouseZone" không có mặc định -&gt; đọc dữ liệu cũ bị vỡ
Tổng số ca vi phạm bị chặn trước khi vào production: 4/4</div>

<h3>4. Sơ đồ luồng đầu-cuối: Đường suôn sẻ (Happy Path) và Đường bù trừ (Saga)</h3>
<p>Hãy tưởng tượng bạn tự đặt vé máy bay và phòng khách sạn ở hai chỗ khác nhau: nếu đến bước quẹt thẻ phòng khách sạn (Bước 3) mà ngân hàng từ chối, bạn không thể im lặng bỏ đi để ghế máy bay bị khoá chết — bạn phải làm một phiếu huỷ để trả lại chỗ ở bước trước. Trong hệ phân tán, chuỗi các giao dịch cục bộ kèm hành động hoàn trả nghiệp vụ khi bước sau hỏng gọi là <strong>Saga</strong> (bạn sẽ học kỹ mẫu thiết kế Saga ở <a href="/courses/software-architecture">Software Architecture</a> Chương 9 và <a href="/courses/distributed-systems">Distributed Systems</a>; ở đây ta thiết kế chính xác các luồng sự kiện trên Kafka mà ShopFlow đòi hỏi).</p>

<p><strong>Luồng 1 — Đường suôn sẻ (Happy Path, 5 chặng xuyên 4 dịch vụ):</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chặng 1 · Đơn hàng</span><span class="lz-t">Ghi đơn &amp; Outbox</span><span class="lz-d"><code>order-service</code> chèn <code>orders(PENDING)</code> + <code>outbox_events</code> trong cùng 1 transaction PostgreSQL, trả <code>202 Accepted</code> kèm <code>{ orderId, status: "PENDING" }</code>, rồi CDC đẩy <code>OrderCreated</code> lên <code>shopflow.order.events.v1</code>.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 2 · Kho</span><span class="lz-t">Giữ hàng nguyên tử</span><span class="lz-d"><code>inventory-service</code> đọc <code>OrderCreated</code>, trừ <code>sku_stock</code> nguyên tử + tạo <code>stock_reservations(RESERVED)</code>, rồi phát <code>InventoryReserved</code>.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 3 · Thanh toán</span><span class="lz-t">Thu tiền cổng</span><span class="lz-d"><code>payment-service</code> đọc <code>InventoryReserved</code>, thu tiền qua cổng thanh toán (có khoá idempotent), lưu <code>payments(CAPTURED)</code> rồi phát <code>PaymentCaptured</code>.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 4 · Đơn hàng</span><span class="lz-t">Chốt trạng thái</span><span class="lz-d"><code>order-service</code> đọc <code>PaymentCaptured</code>, đổi trạng thái <code>PENDING → CONFIRMED</code> rồi phát <code>OrderConfirmed</code> lên <code>shopflow.order.events.v1</code>.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 5 · Thông báo</span><span class="lz-t">Gửi email/push</span><span class="lz-d"><code>notification-service</code> đọc <code>OrderConfirmed</code>, kiểm bảng <code>processed_events</code> rồi gửi thông báo xác nhận tới khách hàng.</span></div>
</div>

<p><strong>Frontend / khách hàng nhận kết quả cuối bằng cách nào sau khi nhận <code>202 Accepted</code>?</strong> Vì Chặng 1 trả ngay HTTP <code>202 Accepted</code> kèm <code>orderId</code> (và có thể thêm header <code>Location: /orders/{orderId}</code>) trong khi Saga chạy bất đồng bộ ở hậu trường, giao diện sẽ hiện trạng thái "Đang xử lý đơn hàng…" và lấy kết quả cuối (<code>CONFIRMED</code> hay <code>CANCELLED</code>) theo một trong hai cách chuẩn: hỏi định kỳ (short polling) <code>GET /orders/{id}</code> mỗi 1–2 giây tới khi trạng thái rời khỏi <code>PENDING</code>, hoặc nhận thông báo đẩy tức thì qua SSE (Server-Sent Events) / WebSocket ngay khi sự kiện chốt đơn phát ra.</p>

<p><strong>Luồng 2 — Hai nhánh lỗi &amp; Đường bù trừ (Hết hàng vs Thanh toán thất bại):</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhánh A · Hết hàng</span><span class="lz-t">Từ chối tại Kho</span><span class="lz-d"><code>inventory-service</code> kiểm tồn kho không đủ → phát <code>InventoryRejected</code> → <code>order-service</code> chốt <code>CANCELLED</code> &amp; phát <code>OrderCancelled</code> → <code>notification-service</code> báo khách. Thanh toán không hề bị gọi.</span></div>
<div class="lz-step"><span class="lz-k">Nhánh B · Bước 1</span><span class="lz-t">Thẻ bị từ chối</span><span class="lz-d">Kho đã giữ hàng ở Chặng 2, nhưng <code>payment-service</code> thu tiền thất bại → phát <code>PaymentFailed</code> lên <code>shopflow.payment.events.v1</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhánh B · Bước 2</span><span class="lz-t">Huỷ đơn hàng</span><span class="lz-d"><code>order-service</code> đọc <code>PaymentFailed</code>, đổi <code>PENDING → CANCELLED</code> và phát <code>OrderCancelled(reason=PAYMENT_FAILED)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhánh B · Bước 3</span><span class="lz-t">Bù trừ nhả kho</span><span class="lz-d"><code>inventory-service</code> đọc <code>OrderCancelled</code>, kiểm đúng <code>reservation.status == RESERVED</code>, cộng trả <code>sku_stock</code>, đổi sang <code>RELEASED</code> rồi phát <code>InventoryReleased</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhánh B · Bước 4</span><span class="lz-t">Báo khách &amp; đóng</span><span class="lz-d"><code>notification-service</code> cùng đọc <code>OrderCancelled</code> hoàn toàn độc lập để báo lý do huỷ đơn cho khách hàng.</span></div>
</div>

<p><strong>Vì sao chọn Choreography (vũ đạo — mỗi dịch vụ tự nghe sự kiện) thay vì dựng thêm Orchestrator (bộ điều phối riêng)?</strong> Với 4 dịch vụ và quy trình tuyến tính 4 chặng như ShopFlow, choreography giúp kiến trúc gọn nhẹ — không cần thêm dịch vụ thứ 5 làm điểm nghẽn, và sau này cắm thêm dịch vụ tích điểm hay chống gian lận không phải sửa code dịch vụ cũ. Khi quy trình phình lên 7–10 bước nhiều rẽ nhánh, có bước duyệt thủ công và cần canh timeout tập trung, lúc đó chuyển sang Orchestrator (topology Mediator) mới xứng cái giá vận hành.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Mất bù trừ, hoàn kho kép, hoặc tắc partition dưới cơ chế giao ít nhất một lần (at-least-once).</strong> Trên Kafka, khi consumer sập hoặc rebalance giữa chừng, <em>mọi</em> sự kiện đều có thể bị giao lặp lại lần thứ hai (<a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Bài 4.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>). Nếu <code>OrderCancelled</code> tới hai lần mà <code>inventory-service</code> vô tư chạy <code>available = available + qty</code> không kiểm <code>processed_events</code> và không kiểm <code>reservation.status == RESERVED</code>, kho sẽ tự đẻ ra hàng ảo! Tệ hơn, nếu một bản ghi JSON vỡ (poison pill) lọt vào consumer mà không có Dead-Letter Topic, cả partition đó kẹt cứng mãi mãi. Do đó mọi dịch vụ trong ShopFlow bắt buộc có đủ 3 chốt: (1) bảng chống trùng <code>processed_events(group, event_id)</code> cùng transaction DB, (2) kiểm trạng thái chuyển đổi hợp lệ, và (3) tuyến DLT cho lỗi dữ liệu không thể thử lại.</p></div>

<p><strong>Chạy thử Demo 3 (đo trên máy soạn: macOS arm64, Node v26.8.1):</strong> mô phỏng đầy đủ 4 dịch vụ ShopFlow giao tiếp qua mini-Kafka (3 partition/topic, offset append-only thật) với 20 đơn hàng trộn đủ đường suôn sẻ, hết hàng, thẻ bị từ chối cần bù trừ, giao trùng mạng định kỳ và 1 poison pill JSON vỡ — so sánh trực diện Thiết kế ẩu (Chế độ A) với Bản vẽ chuẩn ShopFlow (Chế độ B):</p>
<pre><code class="language-bash">node chay/kafka-11-1-thiet-ke/03-mo-phong-luong-dat-hang-va-bu-tru.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: TOTAL_ORDERS=20, INITIAL_STOCK=16, DUP_EVERY=4, PARTITIONS=3

=== CHẾ ĐỘ A: THIẾT KẾ THIẾU BÙ TRỪ + THIẾU IDEMPOTENT + KHÔNG DLT ===
Đơn: CONFIRMED=10, CANCELLED=10 | Tồn kho: thực tế=0, đúng phải là=6 (lệch=-6)
Giao trùng bơm vào=44 | Thông báo gửi trùng=5 | Poison pill gây kẹt=1, DLT=0

=== CHẾ ĐỘ B: THIẾT KẾ CHUẨN SHOPFLOW (BÙ TRỪ + IDEMPOTENT + DLT) ===
Đơn: CONFIRMED=13, CANCELLED=7 | Tồn kho: thực tế=3, đúng phải là=3 (lệch=0)
Giao trùng bơm vào=39 | Đã chặn trùng=32 | Thông báo gửi trùng=0 | Hoàn kho kép=0
Poison pill gây kẹt=0, đã đẩy shopflow.inventory.dlt.v1=1

=== CHUỖI TRUY VẾT NHÂN-QUẢ MẪU (ORD-005: THANH TOÁN LỖI -&gt; BÙ TRỪ TRẢ KHO) ===
1) OrderCreated      | id=evt-0005 | corr=corr-ORD-005 | cause=req-ORD-005
2) InventoryReserved | id=evt-0036 | corr=corr-ORD-005 | cause=evt-0005
3) PaymentFailed     | id=evt-0056 | corr=corr-ORD-005 | cause=evt-0036
4) OrderCancelled    | id=evt-0076 | corr=corr-ORD-005 | cause=evt-0056
5) InventoryReleased | id=evt-0080 | corr=corr-ORD-005 | cause=evt-0076</div>

<p>Hãy đối chiếu hai chế độ: ở Chế độ A, các bản trùng <code>OrderCreated</code> trừ kho đúp cộng với các đơn lỗi thanh toán không hoàn kho đã làm rò rỉ vĩnh viễn <code>6</code> món hàng (<code>thực tế=0</code> trong khi đúng phải còn <code>6</code>), bắn <code>5</code> thông báo trùng làm phiền khách, và kẹt <code>1</code> poison pill không có DLT. Ở Chế độ B, bản vẽ ShopFlow hấp thụ <code>39</code> lần giao trùng, chặn <code>32</code> lượt chạy lặp, bảo toàn tồn kho chính xác tuyệt đối (<code>16 ban đầu − 13 đơn chốt = 3 còn lại, lệch = 0</code>), hoàn kho kép = <code>0</code>, cách ly sạch poison pill vào <code>shopflow.inventory.dlt.v1</code> (do chính <code>inventory-service</code> sở hữu theo tiền tố ACL chặt <code>shopflow.inventory.</code>), và in ra chuỗi nhân–quả 5 chặng rõ ràng của đơn <code>ORD-005</code>: từ <code>req-ORD-005 → evt-0005 → evt-0036 → evt-0056 → evt-0076 → evt-0080</code>.</p>

<h3>5. Lệnh tạo Topic thật trên Apache Kafka 4.x và hợp đồng chung (Node.js + Spring Boot)</h3>
<p>Ba khối dưới đây là lệnh CLI và mã hợp đồng thật sẽ đi thẳng vào <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Bài 11.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Bài 11.3</a>. <em>(Các đoạn này không chạy trong bài — cần broker Apache Kafka 4.4.0 KRaft dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>; hành vi kiểm định tên topic, hợp đồng sự kiện và luồng bù trừ tương đương đã chạy thật ở Demo 1–3 phía trên.)</em></p>

<p><strong>1) Lệnh <code>kafka-topics.sh</code> tạo bộ topic ShopFlow (cụm 1 node trên máy cá nhân; trên cụm production 3 broker đổi sang <code>--replication-factor 3</code> và thêm <code>--config min.insync.replicas=2</code>):</strong></p>
<pre><code class="language-bash"><span class="tok-comment"># Nhóm topic sự kiện miền (lưu 7 ngày = 604800000 ms)</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.order.events.v1 --partitions 3 --replication-factor 1 --config retention.ms=604800000
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.inventory.events.v1 --partitions 3 --replication-factor 1 --config retention.ms=604800000
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.payment.events.v1 --partitions 3 --replication-factor 1 --config retention.ms=604800000

<span class="tok-comment"># Topic danh mục sản phẩm nén (giữ bản mới nhất theo từng sku)</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.product.catalog.v1 --partitions 3 --replication-factor 1 --config cleanup.policy=compact

<span class="tok-comment"># Topic Retry (1 ngày) và Dead-Letter Topic (14 ngày = 1209600000 ms)</span>
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.inventory.dlt.v1 --partitions 3 --replication-factor 1 --config retention.ms=1209600000
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.notification.retry.5s.v1 --partitions 3 --replication-factor 1 --config retention.ms=86400000
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.notification.dlt.v1 --partitions 3 --replication-factor 1 --config retention.ms=1209600000
kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic shopflow.payment.dlt.v1 --partitions 3 --replication-factor 1 --config retention.ms=1209600000

<span class="tok-comment"># Chạy ở máy bạn để kiểm tra: hiện các cột Topic, PartitionCount, ReplicationFactor, Configs và Leader/Replicas/Isr từng partition</span>
kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic shopflow.order.events.v1</code></pre>

<p><strong>2) Hợp đồng TypeScript dùng chung cho hai dịch vụ Node.js (<code>inventory-service</code> và <code>notification-service</code> dùng KafkaJS hoặc <code>@confluentinc/kafka-javascript</code>):</strong></p>
<pre><code class="language-typescript"><span class="tok-comment">// contracts/order-events.ts — hợp đồng cho dịch vụ Node.js (cấm PII thô, tiền số nguyên VND)</span>
export type ShopFlowEventType =
  | 'OrderCreated'
  | 'InventoryReserved'
  | 'InventoryRejected'
  | 'PaymentCaptured'
  | 'PaymentFailed'
  | 'InventoryReleased'
  | 'OrderConfirmed'
  | 'OrderCancelled'
  | 'ProductCatalogUpdated';

export interface OrderItem {
  sku: string;
  qty: number;
  unitPriceVnd: number;
}

export interface OrderCreatedData {
  orderId: string;
  customerId: string;
  items: OrderItem[];
  totalVnd: number;
  voucherCode?: string | null;
}

export interface EventEnvelope&lt;T&gt; {
  occurredAt: string; <span class="tok-comment">// ISO-8601 UTC</span>
  data: T;
}

export interface KafkaEventHeaders {
  'event-id': string;
  'event-type': ShopFlowEventType;
  'schema-version': string;
  source: string;
  'correlation-id': string;
  'causation-id': string;
  traceparent: string;
}</code></pre>

<p><strong>3) Hợp đồng Java 21 <code>record</code> tương ứng cho hai dịch vụ Spring Boot (<code>order-service</code> và <code>payment-service</code>):</strong></p>
<pre><code class="language-java"><span class="tok-comment">// OrderContracts.java — khớp 100% tên trường với hợp đồng TypeScript phía trên</span>
<span class="tok-comment">// Bọc cả 3 record bên trong một public interface để javac biên dịch gọn trong 1 tệp</span>
<span class="tok-comment">// (trong dự án lớn, các đội thường tách mỗi public record thành 1 tệp .java riêng).</span>
package com.shopflow.contracts;

import java.time.Instant;
import java.util.List;

public interface OrderContracts {
    record OrderItem(String sku, int qty, long unitPriceVnd) {}

    record OrderCreatedData(
        String orderId,
        String customerId,
        List&lt;OrderItem&gt; items,
        long totalVnd,
        String voucherCode
    ) {}

    record EventEnvelope&lt;T&gt;(
        Instant occurredAt,
        T data
    ) {}
}</code></pre>

<p>Hãy so hai khối mã TypeScript và Java 21 song song: cùng tên trường (<code>orderId</code>, <code>customerId</code>, <code>unitPriceVnd</code>, <code>totalVnd</code>, <code>occurredAt</code>), cùng kiểu số nguyên cho tiền (<code>long</code> bên Java, số nguyên <code>number</code> bên JS), và cùng 7 Kafka header đi ngoài thân JSON. Ở <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Bài 11.2</a>, bạn sẽ nối thẳng hai hợp đồng này vào Spring Boot <code>KafkaTemplate</code> / <code>@KafkaListener</code>, Node.js KafkaJS, Outbox + Debezium CDC và bảng chống trùng PostgreSQL thật.</p>

<h3>6. "Nếu… thì sao", bằng chứng thực tế có nguồn, bài học từ cuongthai.com và góc kẻ xấu</h3>
<p><strong>Bốn tình huống "Nếu… thì sao" để kiểm thử bản vẽ trước khi code:</strong></p>
<ol>
<li><strong>Nếu <code>payment-service</code> sập suốt 30 phút giữa giờ flash sale thì sao?</strong> Nhờ tách rời thời gian của Kafka, <code>order-service</code> và <code>inventory-service</code> vẫn tiếp nhận đơn và giữ hàng; <code>shopflow.inventory.events.v1</code> đệm toàn bộ <code>InventoryReserved</code> an toàn tới khi <code>payment-service</code> sống lại đọc tiếp từ committed offset. Tuy nhiên, vì ta đặt <strong>hạn giữ kho (reservation TTL) 15 phút</strong> để hàng giữ cho đơn kẹt tự động trả về kho, một suất hàng giữ từ 25 phút trước có thể đã hết hạn và bán cho khách khác ở phút thứ 15. Do đó có <strong>quy tắc bắt buộc:</strong> trước khi thu tiền, <code>payment-service</code> phải kiểm <code>now &lt; expiresAt</code> trên <code>InventoryReserved</code>; nếu đã quá hạn (<code>now &gt;= expiresAt</code>) thì bỏ qua thu tiền và phát <code>PaymentFailed(reason=RESERVATION_EXPIRED)</code> để <code>order-service</code> chốt <code>OrderCancelled</code> sạch sẽ.</li>
<li><strong>Nếu 6 tháng sau khi lên production, đội Marketing muốn thêm dịch vụ tích điểm (<code>loyalty-service</code>) thì sao?</strong> Họ chỉ cần tạo một consumer group mới (<code>cg.loyalty.points</code>) đọc <code>shopflow.order.events.v1</code>, lọc <code>event-type = OrderConfirmed</code> bằng Kafka header. Cả <code>order-service</code> lẫn <code>payment-service</code> không phải sửa một dòng code nào.</li>
<li><strong>Nếu <code>order-service</code> commit xong bảng <code>orders</code> vào PostgreSQL rồi chết ngay 2 ms trước khi gửi <code>OrderCreated</code> lên Kafka thì sao?</strong> Đó là lỗ hổng ghi kép (dual-write) kinh điển (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a>). Bản vẽ ShopFlow đã thiết kế sẵn bảng <code>outbox_events</code> ngay trong CSDL của từng dịch vụ ghi để Bài 11.2 đọc ra bằng Debezium CDC.</li>
<li><strong>Nếu hai đơn đồng thời cùng mua hai món theo thứ tự ngược nhau (Đơn 1: <code>SKU-A, SKU-B</code>; Đơn 2: <code>SKU-B, SKU-A</code>) thì sao?</strong> Vì Kafka chia partition theo <code>orderId</code>, hai worker <code>inventory-service</code> có thể xử lý song song hai đơn đó trên PostgreSQL. Hãy luôn sắp xếp danh sách <code>items</code> theo <code>sku</code> tăng dần trước khi khoá dòng (<code>SELECT ... FOR UPDATE</code> hoặc <code>UPDATE</code> có điều kiện) để triệt tiêu deadlock trong PostgreSQL.</li>
</ol>

<p><strong>Bằng chứng thực tế từ nguồn chính thống:</strong></p>
<ul>
<li>Trong bài blog kỹ thuật chính thức <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (19/07/2022), Cloudflare cho biết họ vận hành Kafka trên production từ năm 2014 với 14 cụm (~330 node) xử lý hơn một nghìn tỉ tin nhắn giữa các dịch vụ — và nhấn mạnh cụm <em>Messagebus</em> của họ ép quy tắc chặt <strong>một kiểu thông điệp Protobuf mỗi topic</strong>. Hãy nhận rõ sự đánh đổi kiến trúc giữa hai cách làm: mô hình tách 1 kiểu/topic của Cloudflare khớp trọn vẹn với <code>TopicNameStrategy</code> mặc định của Schema Registry và cô lập schema rất sạch, đổi lại không có đảm bảo thứ tự giữa các loại sự kiện nằm khác topic; ngược lại, ShopFlow chủ động gộp nhiều sự kiện chung một thực thể (<code>OrderCreated</code>, <code>OrderConfirmed</code>, <code>OrderCancelled</code>) vào cùng <code>shopflow.order.events.v1</code> với <code>key = orderId</code> để giữ chặt thứ tự từng đơn trên một partition — đi kèm yêu cầu cấu hình <code>RecordNameStrategy</code> / <code>TopicRecordNameStrategy</code> hoặc bọc <code>oneOf</code>/union trên Schema Registry. Điểm chung của cả hai vẫn là kỷ luật chốt rõ chủ sở hữu topic và hợp đồng sự kiện ngay từ bản vẽ.</li>
<li>Trong bài blog kế tiếp <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em> (24/01/2023), Cloudflare chỉ ra kiểm tra sức khoẻ kiểu cũ (chỉ xem còn kết nối broker không) bỏ sót những consumer "kẹt mà vẫn khoẻ", nên họ chuyển sang theo dõi tiến triển committed offset và consumer lag trên Kubernetes — đúng thứ bạn sẽ thực hành ở <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Bài 11.3</a>.</li>
</ul>

<div class="note-ct"><strong>Bài học thật từ cuongthai.com:</strong><br>
• Ngày <strong>03/07/2026</strong> và <strong>06/07/2026</strong>, hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau ⇒ feed trả 500 vì schema CSDL đi sau ảnh mới và container backend chết <code>Exited (137)</code>. Ngày <strong>19–20/08/2026</strong>, nhiều phiên phát hành app desktop bấm chồng nhau gây 11 lần tăng phiên bản trong 4,5 giờ và dựng đè một bản hai lượt. Trong hệ 4 dịch vụ triển khai độc lập, schema tương thích ngược (<code>BACKWARD</code>) và consumer idempotent chính là hai chốt chặn để những lượt deploy gối đầu không làm hỏng dữ liệu.<br>
• Một lỗi rất hay gặp là chạy dev/test bằng khoá Cloudflare R2 thật đã bỏ lại tệp rác trên bucket production và bắn email báo cáo thật tới địa chỉ giả. Vì thế bản vẽ <code>notification-service</code> của ShopFlow bắt buộc có <strong>chế độ hộp cát (sandbox)</strong> và tách sạch topic/khoá môi trường test để không bao giờ gửi email/SMS thật ra ngoài khi đang test.<br>
• Nhớ bài học quy mô: chính <code>cuongthai.com</code> hiện chạy ổn trên một VPS 6 GB RAM (Cloudflare cắt request quá ~100–125 giây bằng lỗi 524; CT Work dùng lease + heartbeat + bộ quét 60 giây cho việc nền). Đừng vội dựng cụm 4 dịch vụ Kafka cho đồ án cá nhân nhỏ; học bản thiết kế dự án cuối khoá này để sẵn sàng cho hệ thống nhiều đội tải lớn và các vòng phỏng vấn backend.</div>

<div class="callout danger"><p><strong>Góc kẻ xấu (kịch bản giả định — thiết kế cẩu thả bị lợi dụng ra sao):</strong><br>
<strong>1. Giả mạo sự kiện thanh toán (Event Spoofing / Rogue Producer):</strong> Giả sử nhóm quên bật ACL trên Kafka (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), một công cụ báo cáo bị chiếm quyền hoặc dịch vụ dev cấu hình nhầm bắn thẳng bản ghi giả <code>PaymentCaptured</code> vào <code>shopflow.payment.events.v1</code>. <code>order-service</code> tin tưởng tuyệt đối, duyệt đơn <code>CONFIRMED</code> và xuất kho giao hàng 0 đồng! <em>Cách phòng:</em> bật TLS + SASL + ACL tiền tố có dấu chấm cuối (như <code>shopflow.payment.</code> đã chứng minh ở Demo 1) sao cho <strong>duy nhất</strong> principal <code>payment-service</code> có quyền <code>WRITE</code> lên <code>shopflow.payment.events.v1</code>, kèm mã giao dịch đối soát từ cổng thanh toán (bạn sẽ học kỹ về cổng thanh toán và webhook an toàn ở <a href="/courses/online-payments">Online Payments</a>).<br>
<strong>2. Bom giỏ hàng giam kho &amp; Hốt PII trên log bất biến:</strong> Bot spam hàng nghìn lệnh <code>POST /orders</code> tạo đơn ảo để khoá cạn tồn kho qua <code>InventoryReserved</code> rồi không thanh toán — hoặc dev lỡ nhét số điện thoại, số thẻ vào <code>OrderCreated</code> khiến bất kỳ nhóm phân tích nào đọc log 7 ngày cũng hốt sạch dữ liệu cá nhân. <em>Cách phòng:</em> chặn và giới hạn tốc độ ngay cửa API (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2</a>), đặt TTL tự nhả kho cho mọi reservation, và chạy CI validator cấm tuyệt đối trường PII thô như Demo 2.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ol>
<li><strong>Viết ADR (Architecture Decision Record) và Danh mục sự kiện (Event Catalog) trước khi code:</strong> Đội ngũ đem bản thiết kế 2 trang (danh sách topic, chủ sở hữu ghi, partition key, consumer group, retention và nhánh bù trừ) đi review chéo giữa các đội trước khi mở repository code.</li>
<li><strong>Quản lý Topic bằng mã (GitOps / Terraform) và tắt tự tạo topic:</strong> Broker production luôn đặt <code>auto.create.topics.enable=false</code> (trái với mặc định <code>true</code> của Kafka) để lỗi gõ sai tên topic không âm thầm đẻ ra topic 1 partition, RF=1. Mọi khai báo topic nằm trong Git và áp qua CI (sẽ học kỹ hơn ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>).</li>
<li><strong>Kiểm tra tương thích Schema Registry tự động trên PR:</strong> Mọi pull request chạm vào hợp đồng sự kiện đều phải vượt qua kiểm định <code>BACKWARD</code> với Schema Registry và bộ kiểm cấm trường PII trước khi được phép merge.</li>
<li><strong>Contract Test liên ngôn ngữ + Testcontainers trong CI:</strong> Khi <code>order-service</code> viết bằng Java còn <code>inventory-service</code> viết bằng Node.js, pipeline CI bật cụm Kafka thật bằng Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) để kiểm chứng sự kiện Java phát ra được TypeScript giải mã sạch sẽ và ngược lại.</li>
<li><strong>Hộp cát thông báo (Notification Sandbox) &amp; Runbook lag từ ngày đầu:</strong> Môi trường dev/staging ép <code>notification-service</code> ghi log hoặc đổ vào hòm thư giả (không bao giờ gọi SMTP/SMS thật), còn production có sẵn cảnh báo consumer lag và quy trình phát lại DLT (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Bài 11.3</a>).</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Cấp Intern / Fresher — "Vì sao 4 dịch vụ Đơn hàng, Kho, Thanh toán, Thông báo không dùng chung một CSDL PostgreSQL hoặc gọi REST nối đuôi nhau?"</strong><br>
<em>Trả lời mẫu:</em> Dùng chung bảng khiến các đội dính chặt nhau — một bên đổi cột là bên kia sập; còn gọi REST đồng bộ nối đuôi làm cộng dồn độ trễ và kéo sập trang đặt hàng mỗi khi dịch vụ email hay thống kê bị chậm. Dùng Kafka giúp mỗi dịch vụ giữ CSDL riêng, trả phản hồi đặt hàng nhanh và chịu được đỉnh tải độc lập.<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Tách thành 4 CSDL riêng thì mất giao dịch ACID rồi — bạn giữ dữ liệu nhất quán bằng cách nào?" (Dẫn sang giao dịch cục bộ + Outbox + bù trừ Saga.)<br>
<em>Lỗi hay gặp:</em> Chỉ trả lời "Kafka nhanh hơn REST" mà bỏ qua đánh đổi về ghép nối, cô lập lỗi và nhất quán cuối cùng.</li>
<li><strong>Cấp Junior — "Trong hệ đặt hàng trên Kafka, bạn chọn <code>orderId</code> hay <code>sku</code> làm partition key? Nếu chọn <code>orderId</code> thì làm sao không bán âm kho khi flash sale?"</strong><br>
<em>Trả lời mẫu:</em> Chọn <code>orderId</code> cho mọi topic vòng đời đơn để giữ đúng thứ tự các trạng thái của cùng một đơn trên một partition, rải đều tải khắp các consumer, và xử lý được giỏ hàng nhiều SKU. Chống bán âm kho giải quyết tại PostgreSQL của <code>inventory-service</code> bằng câu <code>UPDATE</code> có điều kiện nguyên tử (<code>WHERE available &gt;= qty</code>) kèm sắp xếp thứ tự SKU để tránh deadlock.<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Nếu có 12 consumer mà ai đó lỡ đặt <code>key = sku</code> đúng lúc 1 chiếc điện thoại flash sale thì chuyện gì xảy ra?" (11 consumer ngồi chơi, 1 partition gánh lệch 12x.)<br>
<em>Lỗi hay gặp:</em> Tưởng chia partition key trên Kafka thay được khoá đồng thời trong cơ sở dữ liệu.</li>
<li><strong>Cấp Mid (1–2 năm) — "Hãy kể chuyện gì xảy ra khi Kho đã giữ hàng xong nhưng Thanh toán thất bại — và nếu sự kiện huỷ đơn bị giao 2 lần thì sao?"</strong><br>
<em>Trả lời mẫu:</em> <code>payment-service</code> phát <code>PaymentFailed</code>; <code>order-service</code> chuyển <code>PENDING → CANCELLED</code> và phát <code>OrderCancelled</code>; <code>inventory-service</code> nghe <code>OrderCancelled</code> để chạy bước bù trừ trả lại tồn kho rồi phát <code>InventoryReleased</code>. Để chịu được giao trùng at-least-once, mỗi dịch vụ lưu cặp <code>(group, event-id)</code> có khoá <code>UNIQUE</code> trong bảng <code>processed_events</code> cùng transaction DB và kiểm đúng trạng thái <code>RESERVED</code> trước khi cộng trả kho.<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Nếu vì đường retry đặc biệt nào đó mà <code>OrderCancelled</code> tới <code>inventory-service</code> <em>trước</em> cả <code>OrderCreated</code> thì xử lý ra sao?" (Giải thích: cùng topic + cùng key đã giữ thứ tự chuẩn; thêm chốt lưu trạng thái huỷ để chống ngoại lệ lệch thứ tự.)<br>
<em>Lỗi hay gặp:</em> Quên hẳn nhánh bù trừ (gây rò rỉ kho) hoặc cộng trả kho mù quáng không kiểm trạng thái giữ chỗ (tạo tồn kho ảo).</li>
<li><strong>Cấp Senior (3+ năm) — "Vì sao chọn Choreography thay vì Orchestrator ở đây, và nếu một dịch vụ phân tích mới muốn đọc lại lịch sử đơn 3 tháng trước trong khi retention chỉ 7 ngày thì làm thế nào?"</strong><br>
<em>Trả lời mẫu:</em> Với 4 dịch vụ và luồng tuyến tính gọn, choreography tránh thêm bộ điều phối trung tâm và cho phép cắm thêm consumer mới rất dễ; chỉ khi quy trình lên tới 6–8 bước rẽ nhánh phức tạp hoặc cần quản lý timeout tập trung mới tách Orchestrator. Để đọc lại 3 tháng khi retention 7 ngày, không tăng retention vô tội vạ gây phình đĩa broker — thay vào đó đổ sự kiện sang kho dữ liệu/Object Storage qua Sink (<a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a>) hoặc chụp ảnh khởi tạo (initial snapshot) từ CSDL gốc qua CDC / compacted topic.<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Tính năng <code>exactly_once</code> tích hợp sẵn của Kafka dừng tác dụng ở đâu trong hệ 4 dịch vụ này?" (Transaction của Kafka chỉ bao trùm vòng đọc–xử lý–ghi bên trong Kafka; ghi PostgreSQL, gọi cổng thanh toán ngoài và gửi email vẫn bắt buộc dùng Outbox + consumer idempotent.)<br>
<em>Lỗi hay gặp:</em> Nói "chỉ cần bật Kafka transaction là xuyên từ Postgres sang cổng thanh toán đều exactly-once".</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Thử độ lệch flash sale &amp; bán âm kho:</strong> Chạy biến thể Demo 1 với 12 partition, 30 món tồn kho và 300 đơn: <code>PARTITIONS=12 FLASH_STOCK=30 FLASH_ORDERS=300 node chay/kafka-11-1-thiet-ke/01-mo-phong-thiet-ke-topic-va-key.mjs</code>. Quan sát <code>key=sku</code> bỏ trống <code>11/12</code> partition (lệch <code>12.00x</code>), Kho không khoá DB bán âm tới <code>-6</code>, còn Kho có <code>UPDATE</code> nguyên tử giữ tồn cuối đúng <code>0</code>.</li>
<li><strong>Cố tình làm vỡ tương thích <code>BACKWARD</code>:</strong> Chạy Demo 2 với <code>ALLOW_V2_OPTIONAL=0 node chay/kafka-11-1-thiet-ke/02-mo-phong-kiem-hop-dong-su-kien.mjs</code> và kiểm chứng bộ kiểm hợp đồng lập tức chặn lượt nâng cấp <code>v1 → v1.1</code> khi bạn ép thêm trường bắt buộc không có mặc định.</li>
<li><strong>Tăng cường độ bão trùng lặp &amp; bù trừ Saga:</strong> Chạy Demo 3 với <code>TOTAL_ORDERS=40 INITIAL_STOCK=25 DUP_EVERY=3 node chay/kafka-11-1-thiet-ke/03-mo-phong-luong-dat-hang-va-bu-tru.mjs</code>. Đối chiếu Chế độ A (lệch kho <code>-10</code>, <code>13</code> thông báo trùng) với Chế độ B (<code>lệch = 0</code>, <code>0</code> thông báo trùng, <code>0</code> hoàn kho kép, <code>1</code> poison pill vào DLT).</li>
<li><strong>Vẽ bản thiết kế 1 trang cho dự án của riêng bạn:</strong> Giữ nguyên ShopFlow hoặc áp đúng mẫu 4 dịch vụ này sang dự án xuyên suốt <strong>LabFlow</strong> (hoặc đề tài bạn đã đăng ký ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bài 0.8</a> — ví dụ Đặt phòng → Kho thiết bị → Thu phí trả muộn → Thông báo). Tự ghi ra bảng 4 dịch vụ, 5+ topic (kèm partition key và retention), 6+ sự kiện thì quá khứ và 1 nhánh bù trừ để sẵn sàng code ở <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Bài 11.2</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba biến thể lệnh trên máy bạn đều ra đúng kết quả âm kho = <code>0</code>, chặn schema vỡ, và lệch tồn kho = <code>0</code>, ĐỒNG THỜI bạn có trong tay bảng thiết kế topic và sự kiện 1 trang hoàn chỉnh cho Bài 11.2.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Database-per-service (Mỗi dịch vụ một CSDL riêng)</span><span class="v">Mỗi microservice toàn quyền quản lý các bảng dữ liệu của mình; không dịch vụ nào khác được đọc hoặc ghi trực tiếp vào đó.</span></div>
<div class="kv"><span class="k">Single-writer ownership (Một chủ sở hữu ghi)</span><span class="v">Mỗi topic chỉ cấp quyền ghi ACL cho đúng một dịch vụ duy nhất để tránh giả mạo sự kiện và vỡ schema.</span></div>
<div class="kv"><span class="k">Event contract (Hợp đồng sự kiện)</span><span class="v">Cam kết rõ ràng về key, headers, trường dữ liệu, kiểu tiền tệ và luật tương thích giữa bên phát và mọi bên đọc.</span></div>
<div class="kv"><span class="k">Correlation ID &amp; Causation ID (Mã tương quan &amp; Mã nhân–quả)</span><span class="v">Header gom toàn bộ hành trình một đơn hàng (<code>correlation-id</code>) và chỉ rõ sự kiện cha trực tiếp gây ra sự kiện này (<code>causation-id</code>).</span></div>
<div class="kv"><span class="k">Saga compensation (Bù trừ Saga)</span><span class="v">Hành động nghiệp vụ tiếp nối (như trả hàng về kho) để hoàn tác tác động của bước trước khi một dịch vụ phía sau thất bại.</span></div>
<div class="kv"><span class="k">Choreography (Phối hợp kiểu vũ đạo)</span><span class="v">Mô hình không có bộ điều phối trung tâm: mỗi dịch vụ tự nghe sự kiện miền và tự quyết định bước phản ứng tiếp theo.</span></div>
<div class="kv"><span class="k">BACKWARD compatibility (Tương thích ngược)</span><span class="v">Chế độ mặc định của Schema Registry đảm bảo consumer mới vẫn đọc được bản ghi cũ đang lưu trong nhật ký Kafka.</span></div>
<div class="kv"><span class="k">Dead-Letter Topic / DLT (Topic thư chết)</span><span class="v">Topic phụ tách riêng các bản ghi hỏng hoặc lỗi vĩnh viễn để chúng không làm kẹt các partition đang chạy bình thường.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tách ShopFlow thành 4 dịch vụ có CSDL riêng (<code>order-service</code>, <code>inventory-service</code>, <code>payment-service</code>, <code>notification-service</code>) để không dịch vụ nào chọc chéo bảng của nhau và không kéo sập luồng đặt hàng khi hạ lưu chậm.</li>
<li>Đặt tên topic theo miền (<code>&lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;.v&lt;N&gt;</code>), siết ACL một chủ sở hữu ghi kèm dấu chấm cuối tiền tố, tách riêng topic trạng thái nén (<code>compact</code>) với nhật ký sự kiện 7 ngày, và dựng sẵn Retry/DLT ngay từ bản vẽ.</li>
<li>Dùng <code>key = orderId</code> cho mọi topic vòng đời đơn hàng để tránh partition nóng ngày flash sale và giữ thứ tự từng đơn, đồng thời dựa vào lệnh <code>UPDATE</code> nguyên tử trong PostgreSQL (<code>WHERE available &gt;= qty</code>) để chặn tuyệt đối bán âm kho.</li>
<li>Xem mỗi bản ghi Kafka là một hợp đồng 4 ngăn: key <code>orderId</code>, 7 header truy vết/chống trùng, payload dùng số nguyên cho tiền và cấm PII thô, tiến hoá theo chuẩn tương thích ngược <code>BACKWARD</code> đồng nhất giữa Java và TypeScript.</li>
<li>Thiết kế sẵn đường lỗi và nhánh bù trừ Saga (<code>PaymentFailed → OrderCancelled → InventoryReleased</code>) đi kèm bảng <code>processed_events</code> trong cùng transaction DB và kiểm trạng thái giữ chỗ để bản trùng at-least-once không bao giờ hoàn kho kép hay gửi thông báo lặp.</li>
<li>Bạn đã cầm trong tay bản thiết kế hoàn chỉnh của ShopFlow — sang <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Bài 11.2</a>, ta bắt tay dựng cả 4 dịch vụ bằng Spring Boot, Node.js, Outbox + Debezium và consumer idempotent.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Tra bảng cấu hình chính thức của Kafka 4.x về topic, KRaft, ACL, retention, compaction và mặc định producer/consumer.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/platform/current/schema-registry/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Confluent Schema Registry</span><span class="lc-sub">Chi tiết luật tương thích BACKWARD/FORWARD/FULL và cách quản lý hợp đồng Avro, Protobuf, JSON Schema.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Mẫu Transactional Outbox (microservices.io)</span><span class="lc-sub">Giải thích cách mỗi dịch vụ cập nhật CSDL riêng và xếp hàng sự kiện nguyên tử mà không dính lỗi ghi kép.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog: Xử lý 1 nghìn tỉ tin nhắn bằng Apache Kafka (2022)</span><span class="lc-sub">Bài học production thật về kỷ luật topic và hợp đồng (một kiểu Protobuf mỗi topic trên cụm Messagebus) qua 14 cụm Kafka.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog: Tự khởi động lại consumer Kafka kẹt ngầm (2023)</span><span class="lc-sub">Vì sao hệ thống Kafka thật phải giám sát tiến triển offset và lag thay vì chỉ kiểm kết nối broker.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu KafkaJS</span><span class="lc-sub">Hướng dẫn API producer, consumer và headers cho Node.js/TypeScript (nhớ kiểm hoạt động bảo trì trên GitHub/npm hoặc cân nhắc @confluentinc/kafka-javascript).</span></span>
</a>
</div>
`,
    },
    {
      title: "11.2 — Building the services (Spring Boot + Node.js)|||11.2 — Dựng các dịch vụ (Spring Boot + Node.js)",
      slug: "kafka-11-2-xay-dung",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng trọn 4 dịch vụ ShopFlow bằng Spring Boot và Node.js TypeScript: producer/consumer idempotent, Transactional Outbox + Debezium CDC, và luồng Saga bù trừ chịu lỗi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.2 · Capstone: an event-driven order system</span>
<h2>Build the 4 ShopFlow services in Spring Boot and Node.js: Outbox CDC, Idempotency and Compensating Saga</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Lesson 11.1</a>, you drew the complete blueprint for <strong>ShopFlow</strong>: four services (<code>order-service</code>, <code>inventory-service</code>, <code>payment-service</code>, <code>notification-service</code>), seven Kafka topics, eight past-tense events and two Saga compensation branches. Now we turn that blueprint into real Spring Boot (Java 21) and Node.js (TypeScript) code — built around three non-negotiable engineering pillars: <strong>three-layer idempotency</strong>, <strong>Transactional Outbox + Debezium CDC</strong>, and a <strong>fault-tolerant compensating Saga</strong>, verified end-to-end with three runnable local experiments.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4 — Transactional outbox</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1 — Idempotency key for POST</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Queues &amp; Background Jobs 3.2 — Writing idempotent jobs</a>: why dual-write breaks between a database and a message broker, how HTTP idempotency keys stop duplicate POSTs, and how workers guard against re-execution. This capstone lesson does not repeat those basics — instead, it wires them together across two languages (Spring Boot + Node.js), Apache Kafka 4.x, Debezium <code>OutboxEventRouter</code> and a full four-service compensating Saga.</p></div>

<h3>1. Code map of the 4 services and the three layers of idempotency</h3>
<p>Think of a busy coffee shop counter during peak hour. If a customer taps their card twice because the Wi-Fi blinked, the cashier checks the receipt number so they do not ring up a second order (<strong>Layer 1: HTTP Idempotency-Key</strong>). When the cashier writes the slip and drops a carbon copy into the kitchen tray, the kitchen ledger stamps every slip with a serial number so a duplicate handover never prints twice in the log (<strong>Layer 2: Outbox CDC + Kafka Idempotent Producer</strong>). Finally, the barista crosses off each slip ID on their own checklist in the exact same breath as pouring the drink — so even if they get interrupted mid-shift and pick up the same slip again, they never make a second cup or refund the same cup twice (<strong>Layer 3: Idempotent Consumer</strong>).</p>

<p>Every ShopFlow service follows this exact four-layer architecture regardless of whether it is written in Java (Spring Boot) or TypeScript (Node.js):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · API / Entry Boundary</span><span class="lz-v"><code>order-service</code> requires an <code>Idempotency-Key</code> header on <code>POST /orders</code> and validates the payload before touching PostgreSQL or Kafka.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Local ACID Transaction</span><span class="lz-v">Each service writes its business tables (<code>orders</code>, <code>sku_stock</code>, <code>payments</code>), its dedup row (<code>processed_events</code>) and its outgoing event (<code>outbox_events</code>) inside <strong>one PostgreSQL transaction</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Debezium CDC + Idempotent Producer</span><span class="lz-v">Debezium reads committed WAL rows from <code>outbox_events</code> and routes them to Kafka with <code>enable.idempotence=true</code> and <code>acks=all</code> (Kafka 4.x defaults), stripping raw CDC envelopes.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Idempotent Consumer + Retry / DLT</span><span class="lz-v">Downstream consumers disable auto-commit, deduplicate via <code>processed_events</code> in the same DB transaction, guard state transitions, and route poison pills to Dead-Letter Topics without blocking the partition.</span></div>
</div>

<p>The table below summarizes how Spring Boot and Node.js split the four ShopFlow services and how each one handles writes, reads, idempotency and errors:</p>

<table>
<thead>
<tr><th>Service</th><th>Stack &amp; Client</th><th>Outgoing Event Path</th><th>Idempotency Guard</th><th>Retry &amp; Error Strategy</th></tr>
</thead>
<tbody>
<tr><td><code>order-service</code></td><td>Spring Boot 3.x + Spring Kafka</td><td>Outbox + Debezium → <code>shopflow.order.events.v1</code></td><td><code>idempotency_keys</code> (HTTP) + <code>processed_events</code> + status guard (<code>PENDING</code> only)</td><td><code>DefaultErrorHandler</code>; ignores already-closed orders</td></tr>
<tr><td><code>inventory-service</code></td><td>Node.js TS + KafkaJS</td><td>Outbox + Debezium → <code>shopflow.inventory.events.v1</code> + DLT <code>shopflow.inventory.dlt.v1</code></td><td><code>processed_events</code> + atomic <code>UPDATE ... WHERE available &gt;= qty</code> + <code>SAVEPOINT</code> + <code>CANCELLED_BEFORE_RESERVE</code></td><td>Manual commit in <code>eachBatch</code> + sorted SKU locking against deadlocks + poison-pill DLT</td></tr>
<tr><td><code>payment-service</code></td><td>Spring Boot 3.x + Spring Kafka</td><td>Outbox + Debezium → <code>shopflow.payment.events.v1</code></td><td><code>processed_events</code> + <code>UNIQUE(order_id)</code> on <code>payments</code> + gateway idempotency key</td><td><code>DefaultErrorHandler</code> + <code>DeadLetterPublishingRecoverer</code> → <code>shopflow.payment.dlt.v1</code></td></tr>
<tr><td><code>notification-service</code></td><td>Node.js TS + KafkaJS</td><td>KafkaJS Producer (<code>acks: -1</code>) → retry / DLT topics</td><td><code>processed_events</code> + <code>notification_logs(order_id, type)</code></td><td>Non-blocking <code>shopflow.notification.retry.5s.v1</code> + <code>shopflow.notification.dlt.v1</code> + mandatory <code>NOTIFY_SANDBOX</code></td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming <code>enable.idempotence=true</code> on the Kafka producer guarantees zero duplicates across the whole system.</strong> Producer idempotency (<a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>) only stops duplicate records when a producer retries after a dropped broker ACK within a single producer session (PID + sequence number). It does <em>not</em> stop a user from submitting <code>POST /orders</code> twice, does <em>not</em> stop Debezium from re-reading an uncommitted WAL offset after a crash, and does <em>not</em> stop a consumer from re-reading committed-pending records after a rebalance (<a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Lesson 4.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>). You need all three layers working together.</p></div>

<h3>2. Outbox + Debezium CDC for order-service: proving atomicity and catching config bugs</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>, you saw why calling PostgreSQL and <code>KafkaTemplate.send()</code> inside the same method creates dual-write ghosts or silent data loss. In ShopFlow, <code>order-service</code>, <code>inventory-service</code> and <code>payment-service</code> never publish domain events directly from HTTP or listener handlers to Kafka. Instead, they insert a row into their own <code>outbox_events</code> table in the exact same PostgreSQL transaction as the state change, and Debezium streams those committed WAL entries into Kafka:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · API</span><span class="lz-t">Check Idempotency-Key</span><span class="lz-d"><code>POST /orders</code> checks <code>idempotency_keys</code> inside <code>BEGIN</code>. If the key already exists, return the existing <code>orderId</code> immediately with zero new events.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · ACID Write</span><span class="lz-t">Insert order + outbox</span><span class="lz-d">Insert into <code>orders(PENDING)</code>, <code>idempotency_keys</code> and <code>outbox_events</code> (plus optional immediate <code>DELETE</code> to keep the table empty while WAL still records the <code>INSERT</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · WAL</span><span class="lz-t">PostgreSQL logical decoding</span><span class="lz-d">Only <strong>committed</strong> rows appear on the replication slot (<code>pgoutput</code>). A rolled-back transaction emits zero CDC records.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · SMT</span><span class="lz-t">OutboxEventRouter</span><span class="lz-d">Debezium drops <code>DELETE</code>/<code>UPDATE</code>, routes by <code>aggregatetype</code> to <code>shopflow.order.events.v1</code>, sets key = <code>aggregateid</code> (<code>orderId</code>) and attaches tracing headers.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Kafka</span><span class="lz-t">Clean cross-language record</span><span class="lz-d">With <code>table.expand.json.payload=true</code>, both Java and Node.js consumers receive clean JSON instead of a double-encoded CDC envelope.</span></div>
</div>

<p><strong>Run Demo 1 (measured on the authoring machine: macOS arm64, Node v26.8.1 — your timings may vary slightly):</strong> this runnable script uses Node&#39;s built-in transactional SQLite engine (<code>node:sqlite</code>) for real ACID SQL transactions (<code>BEGIN</code> / <code>COMMIT</code> / <code>ROLLBACK</code>, <code>PRIMARY KEY</code>, <code>CHECK</code>) paired with a simulated logical-decoding WAL and Debezium <code>OutboxEventRouter</code>. It proves all four guarantees: duplicate <code>Idempotency-Key</code> deduplication, zero phantom events on <code>ROLLBACK</code>, zero leak when internal table <code>orders</code> changes, and clean routing by <code>aggregateid</code>:</p>
<pre><code class="language-bash">node chay/kafka-11-2-xay-dung/01-mo-phong-outbox-cdc-shopflow.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: Node v26.8.1 (SQLite ACID + mô phỏng CDC) | KEEP_OUTBOX=0 | KEY_FIELD=aggregateid | EXPAND_JSON=1

=== [1] POST /orders TRÙNG Idempotency-Key + OUTBOX TRONG CÙNG TRANSACTION ===
Lần 1: idempotentHit=false, orderId=ORD-1001 | Lần 2: idempotentHit=true, trả lại orderId=ORD-1001
Bảng orders=1 dòng | outbox_events dòng sống=0
Luồng CDC -&gt; outbox INSERT=1, outbox DELETE=1 (router tự bỏ qua DELETE)

=== [2] GIAO DỊCH ROLLBACK -&gt; 0 BẢN GHI CDC (SO VỚI DUAL-WRITE BẮN SỰ KIỆN MA) ===
Lỗi kích hoạt ROLLBACK: CHECK constraint failed: total_vnd &gt; 0
Dual-write ngây thơ -&gt; sự kiện ma đã lọt lên Kafka=1
Outbox CDC -&gt; orders(ORD-1002)=0 | bản ghi CDC phát ra=0 (0 sự kiện ma!)

=== [3] SỬA BẢNG NỘI BỘ orders KHÔNG RÒ QUA PUBLICATION OUTBOX ===
Đã chạy ALTER TABLE + UPDATE trên orders | Bản ghi lọt qua publication chỉ chứa outbox_events=0

=== [4] DEBEZIUM OutboxEventRouter SMT &amp; KIỂM TRA 2 LỖI CẤU HÌNH ===
Topic đích : shopflow.order.events.v1 | Key (aggregateid)=ORD-1001
Headers    : event-id=evt-1001 | event-type=OrderCreated | corr=corr-ORD-1001
Value      : typeof=object | kích thước=170 bytes (gọn hơn CDC raw 597 bytes)
Phân bố 3 sự kiện của ORD-1001 với KEY_FIELD=aggregateid: partitions=[5, 5, 5] -&gt; số partition khác nhau=1 (GIỮ THỨ TỰ)</div>

<p>Look closely at those numbers: two duplicate <code>POST /orders</code> calls with <code>idem-ord-1001</code> produce exactly <code>1</code> order row and <code>1</code> outbox <code>INSERT</code>; the immediate <code>DELETE</code> keeps <code>outbox_events</code> at <code>0</code> live rows while the router drops <code>op=d</code>; the failed <code>ORD-1002</code> transaction triggers a real SQL <code>CHECK</code> rollback and emits <code>0</code> CDC events (compared to <code>1</code> phantom event in naive dual-write); and <code>OutboxEventRouter</code> trims the message from <code>597 bytes</code> down to <code>170 bytes</code> while keeping all three lifecycle events of <code>ORD-1001</code> on the same partition (<code>[5, 5, 5]</code> — note that the simulation uses a local FNV hash rather than Java&#39;s <code>murmur2</code>, so the property demonstrated is <em>same key → same partition</em>, not a specific partition index).</p>

<p>Below are the real PostgreSQL DDL (matching <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) and Debezium Kafka Connect JSON connector configuration for <code>order-service</code>. <em>(These blocks do not execute here — they require PostgreSQL with <code>wal_level=logical</code> and Kafka Connect + Debezium from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>; the equivalent atomicity and routing behavior ran in Demo 1 above.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- order-service/db/migration/V1__init_orders_outbox.sql (PostgreSQL 14+)</span>
CREATE TABLE orders (
  order_id    TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED')),
  total_vnd   BIGINT NOT NULL CHECK (total_vnd &gt; 0),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE idempotency_keys (
  idem_key    TEXT PRIMARY KEY,
  order_id    TEXT NOT NULL REFERENCES orders(order_id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE processed_events (
  consumer_group TEXT NOT NULL,
  event_id       TEXT NOT NULL,
  processed_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (consumer_group, event_id)
);

CREATE TABLE outbox_events (
  id             UUID PRIMARY KEY,
  aggregatetype  TEXT NOT NULL CHECK (aggregatetype IN ('order')),
  aggregateid    TEXT NOT NULL,
  type           TEXT NOT NULL,
  payload        JSONB NOT NULL,
  correlation_id TEXT NOT NULL,
  causation_id   TEXT NOT NULL,
  traceparent    TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

<span class="tok-comment">-- Publish ONLY outbox_events so internal orders schema changes never leak to Kafka</span>
CREATE PUBLICATION shopflow_outbox_pub FOR TABLE outbox_events;</code></pre>

<pre><code class="language-json">{
  "name": "shopflow-order-outbox-connector",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "plugin.name": "pgoutput",
    "database.hostname": "postgres-order",
    "database.port": "5432",
    "database.user": "&#36;{file:/secrets/debezium.properties:db_user}",
    "database.password": "&#36;{file:/secrets/debezium.properties:db_pass}",
    "database.dbname": "shopflow_orders",
    "topic.prefix": "shopflow_order_cdc",
    "publication.name": "shopflow_outbox_pub",
    "publication.autocreate.mode": "disabled",
    "slot.name": "shopflow_order_outbox_slot",
    "table.include.list": "public.outbox_events",
    "tombstones.on.delete": "false",
    "transforms": "outbox",
    "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter",
    "transforms.outbox.route.by.field": "aggregatetype",
    "transforms.outbox.route.topic.replacement": "shopflow.&#36;{routedByValue}.events.v1",
    "transforms.outbox.table.field.event.id": "id",
    "transforms.outbox.table.field.event.key": "aggregateid",
    "transforms.outbox.table.field.event.type": "type",
    "transforms.outbox.table.field.event.payload": "payload",
    "transforms.outbox.table.expand.json.payload": "true",
    "transforms.outbox.table.fields.additional.placement": "id:header:event-id,type:header:event-type,correlation_id:header:correlation-id,causation_id:header:causation-id,traceparent:header:traceparent",
    "key.converter": "org.apache.kafka.connect.storage.StringConverter",
    "value.converter": "org.apache.kafka.connect.json.JsonConverter",
    "value.converter.schemas.enable": "false"
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Misconfiguring <code>table.field.event.key</code> as <code>id</code> (the outbox UUID), omitting <code>id:header:event-id</code>, or forgetting <code>table.expand.json.payload=true</code>.</strong> Every outbox row has a fresh random UUID in <code>id</code>. If you accidentally use <code>id</code> as the Kafka record key instead of <code>aggregateid</code> (<code>orderId</code>), then <code>OrderCreated</code> and <code>OrderCancelled</code> for the same order land on different partitions and arrive out of order (you will prove this in Practice Step 1 by setting <code>KEY_FIELD=id</code>). Second, by default <code>OutboxEventRouter</code> exports <code>table.field.event.id</code> under header name <code>id</code> (as in <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>), not <code>event-id</code> — omitting <code>id:header:event-id</code> in <code>table.fields.additional.placement</code> makes Spring&#39;s <code>@Header("event-id")</code> fail and makes Node.js read an empty string <code>""</code> (causing <code>processed_events</code> to block every event after the first!). Third, leaving <code>table.expand.json.payload=false</code> sends the JSONB column as an escaped string (<code>typeof=string</code>), forcing every Java and Node.js consumer to call <code>JSON.parse</code> twice.</p></div>

<h3>3. Building the two Spring Boot services: order-service and payment-service</h3>
<p>Applying <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1 (Spring for Apache Kafka)</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2 (Error handling and retries in Spring)</a>, let us inspect the production-grade code for both Java 21 / Spring Boot services. Notice two critical cross-language rules so Java and Node.js talk smoothly over Kafka: (1) set <code>spring.json.add.type.headers=false</code> / <code>spring.json.use.type.headers=false</code> so Spring never expects Java-only <code>__TypeId__</code> headers from Node.js, and (2) disable <code>enable-auto-commit</code> and use manual acknowledgement after the local database transaction commits. <em>(The Spring Boot YAML and Java code below target Spring Boot 3.x / Spring Kafka 3.x — Spring Kafka 4.0 deprecates <code>JsonSerializer</code>/<code>JsonDeserializer</code> in favor of <code>JacksonJsonSerializer</code>/<code>JacksonJsonDeserializer</code>. These blocks do not execute here because the authoring machine has no Kafka broker or Spring jars; their exact Saga and idempotency behavior runs in Demo 1 and Demo 3.)</em></p>

<p><strong>1) Spring Kafka configuration (<code>payment-service</code> uses typed <code>JsonDeserializer</code>, while <code>order-service</code> overrides the value delegate to <code>StringDeserializer</code> because it parses polymorphic events with <code>ObjectMapper.readTree()</code>):</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># payment-service/src/main/resources/application.yml</span>
spring:
  kafka:
    bootstrap-servers: &#36;{KAFKA_BOOTSTRAP_SERVERS:localhost:9092}
    producer:
      acks: all
      retries: 2147483647
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.springframework.kafka.support.serializer.JsonSerializer
      properties:
        enable.idempotence: true
        delivery.timeout.ms: 120000
        linger.ms: 5
        spring.json.add.type.headers: false
    consumer:
      group-id: cg.payment.checkout
      auto-offset-reset: earliest
      enable-auto-commit: false
      key-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        spring.deserializer.key.delegate.class: org.apache.kafka.common.serialization.StringDeserializer
        spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JsonDeserializer
        spring.json.use.type.headers: false
        spring.json.value.default.type: com.shopflow.payment.InventoryEventPayload
        spring.json.trusted.packages: "com.shopflow.*"
    listener:
      ack-mode: manual_immediate
      concurrency: 3

<span class="tok-comment"># order-service/src/main/resources/application.yml (consumer section override)</span>
<span class="tok-comment"># OrderSagaListener receives ConsumerRecord&lt;String, String&gt; across two topics, so it MUST use StringDeserializer</span>
<span class="tok-comment"># and omit spring.json.value.default.type (otherwise JsonDeserializer returns a POJO -&gt; ClassCastException).</span>
spring:
  kafka:
    consumer:
      group-id: cg.order.saga-coordinator
      auto-offset-reset: earliest
      enable-auto-commit: false
      key-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        spring.deserializer.key.delegate.class: org.apache.kafka.common.serialization.StringDeserializer
        spring.deserializer.value.delegate.class: org.apache.kafka.common.serialization.StringDeserializer
    listener:
      ack-mode: manual_immediate
      concurrency: 3</code></pre>

<p><strong>2) <code>order-service</code> — Atomic <code>POST /orders</code> with Idempotency-Key + Outbox, plus <code>OrderSagaListener</code> delegating to a separate <code>@Transactional</code> service so Kafka offset is acknowledged <em>after</em> PostgreSQL commits:</strong></p>
<pre><code class="language-java"><span class="tok-comment">// order-service: OrderService.java — zero direct KafkaTemplate calls; Debezium reads outbox_events</span>
@Service
public class OrderService {
    private final JdbcClient db;
    private final ObjectMapper json;

    public OrderService(JdbcClient db, ObjectMapper json) {
        this.db = db;
        this.json = json;
    }

    @Transactional
    public String createOrder(String idemKey, CreateOrderRequest req, String traceparent) throws Exception {
        var existing = db.sql("SELECT order_id FROM idempotency_keys WHERE idem_key = :k")
            .param("k", idemKey).query(String.class).optional();
        if (existing.isPresent()) {
            return existing.get();
        }

        String orderId = "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        UUID eventId = UUID.randomUUID();
        String corrId = "corr-" + orderId;

        db.sql("INSERT INTO orders (order_id, customer_id, status, total_vnd) VALUES (:id, :cid, 'PENDING', :total)")
            .param("id", orderId).param("cid", req.customerId()).param("total", req.totalVnd()).update();
        db.sql("INSERT INTO idempotency_keys (idem_key, order_id) VALUES (:k, :id)")
            .param("k", idemKey).param("id", orderId).update();

        String payload = json.writeValueAsString(Map.of(
            "occurredAt", Instant.now().toString(),
            "data", Map.of("orderId", orderId, "customerId", req.customerId(), "items", req.items(), "totalVnd", req.totalVnd())
        ));
        db.sql("""
            INSERT INTO outbox_events (id, aggregatetype, aggregateid, type, payload, correlation_id, causation_id, traceparent)
            VALUES (:eid, 'order', :oid, 'OrderCreated', CAST(:p AS jsonb), :corr, :cause, :tp)
            """)
            .param("eid", eventId).param("oid", orderId).param("p", payload)
            .param("corr", corrId).param("cause", "req-" + idemKey).param("tp", traceparent).update();

        <span class="tok-comment">// Optional trick from Lesson 7.3: delete immediately in the same TX so outbox_events stays at 0 live rows</span>
        db.sql("DELETE FROM outbox_events WHERE id = :eid").param("eid", eventId).update();
        return orderId;
    }
}

<span class="tok-comment">// order-service: OrderSagaService.java — separate @Transactional bean so PostgreSQL COMMIT completes before ack</span>
@Service
public class OrderSagaService {
    private final JdbcClient db;
    private final ObjectMapper json;

    public OrderSagaService(JdbcClient db, ObjectMapper json) {
        this.db = db;
        this.json = json;
    }

    @Transactional
    public void handleSagaEvent(String eventId, String eventType, String rawPayload, String correlationId, String traceparent) throws Exception {
        int inserted = db.sql("""
            INSERT INTO processed_events (consumer_group, event_id)
            VALUES ('cg.order.saga-coordinator', :eid) ON CONFLICT DO NOTHING
            """).param("eid", eventId).update();
        if (inserted == 0) {
            return;
        }

        JsonNode data = json.readTree(rawPayload).path("data");
        String orderId = data.path("orderId").asText();

        if ("PaymentCaptured".equals(eventType)) {
            int updated = db.sql("UPDATE orders SET status = 'CONFIRMED' WHERE order_id = :id AND status = 'PENDING'")
                .param("id", orderId).update();
            if (updated == 1) writeOrderOutbox(orderId, "OrderConfirmed", data, correlationId, eventId, traceparent);
        } else if ("InventoryRejected".equals(eventType) || "PaymentFailed".equals(eventType)) {
            int updated = db.sql("UPDATE orders SET status = 'CANCELLED' WHERE order_id = :id AND status = 'PENDING'")
                .param("id", orderId).update();
            if (updated == 1) writeOrderOutbox(orderId, "OrderCancelled", data, correlationId, eventId, traceparent);
        }
    }

    private void writeOrderOutbox(String orderId, String type, JsonNode data, String corr, String cause, String tp) throws Exception {
        UUID outId = UUID.randomUUID();
        String payload = json.writeValueAsString(Map.of("occurredAt", Instant.now().toString(), "data", data));
        db.sql("""
            INSERT INTO outbox_events (id, aggregatetype, aggregateid, type, payload, correlation_id, causation_id, traceparent)
            VALUES (:eid, 'order', :oid, :t, CAST(:p AS jsonb), :corr, :cause, :tp)
            """).param("eid", outId).param("oid", orderId).param("t", type)
            .param("p", payload).param("corr", corr).param("cause", cause).param("tp", tp).update();
        db.sql("DELETE FROM outbox_events WHERE id = :eid").param("eid", outId).update();
    }
}

<span class="tok-comment">// order-service: OrderSagaListener.java — NO @Transactional here; ack.acknowledge() runs strictly AFTER DB COMMIT</span>
@Component
public class OrderSagaListener {
    private final OrderSagaService sagaService;

    public OrderSagaListener(OrderSagaService sagaService) {
        this.sagaService = sagaService;
    }

    @KafkaListener(topics = {"shopflow.inventory.events.v1", "shopflow.payment.events.v1"}, groupId = "cg.order.saga-coordinator")
    public void onSagaEvent(
            ConsumerRecord&lt;String, String&gt; record,
            @Header("event-id") String eventId,
            @Header("event-type") String eventType,
            @Header("correlation-id") String correlationId,
            @Header(name = "traceparent", defaultValue = "") String traceparent,
            Acknowledgment ack) throws Exception {

        sagaService.handleSagaEvent(eventId, eventType, record.value(), correlationId, traceparent);
        <span class="tok-comment">// Proxy @Transactional on OrderSagaService has already committed PostgreSQL before this line executes</span>
        ack.acknowledge();
    }
}</code></pre>

<p>Notice why <code>OrderSagaListener</code> delegates to a separate <code>@Service</code> bean (<code>OrderSagaService</code>) instead of putting <code>@Transactional</code> directly on <code>onSagaEvent</code>: Spring&#39;s <code>@Transactional</code> proxy commits PostgreSQL only <em>after</em> the annotated method returns. Calling <code>ack.acknowledge()</code> (with <code>ack-mode: manual_immediate</code>) inside a <code>@Transactional</code> listener commits the Kafka offset <em>before</em> PostgreSQL runs <code>COMMIT</code> — if <code>COMMIT</code> then fails, the record is silently lost forever. Delegating to a separate transactional bean guarantees DB commit completes first.</p>

<p><strong>3) <code>payment-service</code> — Reservation TTL check (<code>expiresAt</code>), idempotent capture, business decline (<code>PaymentFailed</code> outbox) vs technical retry/DLT (<code>shopflow.payment.dlt.v1</code>):</strong></p>
<pre><code class="language-java"><span class="tok-comment">// payment-service: PaymentKafkaConfig.java — isolate poison pills &amp; exhausted technical retries to shopflow.payment.dlt.v1</span>
@Configuration
public class PaymentKafkaConfig {
    @Bean
    public CommonErrorHandler kafkaErrorHandler(KafkaTemplate&lt;Object, Object&gt; template) {
        var recoverer = new DeadLetterPublishingRecoverer(template,
            (rec, ex) -&gt; new TopicPartition("shopflow.payment.dlt.v1", rec.partition()));
        var handler = new DefaultErrorHandler(recoverer, new FixedBackOff(1000L, 2L));
        handler.addNotRetryableExceptions(DeserializationException.class, IllegalArgumentException.class);
        return handler;
    }
}

<span class="tok-comment">// payment-service: PaymentRecorderService.java — short ACID transaction for both PaymentCaptured and PaymentFailed</span>
@Service
public class PaymentRecorderService {
    private final JdbcClient db;
    private final ObjectMapper json;

    public PaymentRecorderService(JdbcClient db, ObjectMapper json) {
        this.db = db;
        this.json = json;
    }

    @Transactional
    public void recordPaymentCaptured(String eventId, String orderId, long totalVnd, String receiptId, String corrId, String tp) throws Exception {
        if (!claimProcessedEvent(eventId)) return;
        int inserted = db.sql("INSERT INTO payments (order_id, amount_vnd, status, gateway_receipt_id) VALUES (:oid, :amt, 'CAPTURED', :rid) ON CONFLICT (order_id) DO NOTHING")
            .param("oid", orderId).param("amt", totalVnd).param("rid", receiptId).update();
        if (inserted == 1) {
            writePaymentOutbox(orderId, "PaymentCaptured", Map.of("orderId", orderId, "amountVnd", totalVnd, "receiptId", receiptId), corrId, eventId, tp);
        }
    }

    @Transactional
    public void recordPaymentFailed(String eventId, String orderId, String reason, String corrId, String tp) throws Exception {
        if (!claimProcessedEvent(eventId)) return;
        int inserted = db.sql("INSERT INTO payments (order_id, amount_vnd, status, failure_reason) VALUES (:oid, 0, 'FAILED', :reason) ON CONFLICT (order_id) DO NOTHING")
            .param("oid", orderId).param("reason", reason).update();
        if (inserted == 1) {
            writePaymentOutbox(orderId, "PaymentFailed", Map.of("orderId", orderId, "reason", reason), corrId, eventId, tp);
        }
    }

    private boolean claimProcessedEvent(String eventId) {
        return db.sql("INSERT INTO processed_events (consumer_group, event_id) VALUES ('cg.payment.checkout', :eid) ON CONFLICT DO NOTHING")
            .param("eid", eventId).update() == 1;
    }

    private void writePaymentOutbox(String orderId, String type, Map&lt;String, Object&gt; data, String corr, String cause, String tp) throws Exception {
        UUID outId = UUID.randomUUID();
        String payload = json.writeValueAsString(Map.of("occurredAt", Instant.now().toString(), "data", data));
        db.sql("""
            INSERT INTO outbox_events (id, aggregatetype, aggregateid, type, payload, correlation_id, causation_id, traceparent)
            VALUES (:eid, 'payment', :oid, :t, CAST(:p AS jsonb), :corr, :cause, :tp)
            """).param("eid", outId).param("oid", orderId).param("t", type)
            .param("p", payload).param("corr", corr).param("cause", cause).param("tp", tp).update();
        db.sql("DELETE FROM outbox_events WHERE id = :eid").param("eid", outId).update();
    }
}

<span class="tok-comment">// payment-service: PaymentConsumer.java — enforces expiresAt TTL, handles card decline via PaymentFailed, never double-charges</span>
@Component
public class PaymentConsumer {
    private final JdbcClient db;
    private final PaymentGatewayClient gateway;
    private final PaymentRecorderService recorder;

    public PaymentConsumer(JdbcClient db, PaymentGatewayClient gateway, PaymentRecorderService recorder) {
        this.db = db;
        this.gateway = gateway;
        this.recorder = recorder;
    }

    @KafkaListener(topics = "shopflow.inventory.events.v1", groupId = "cg.payment.checkout")
    public void onInventoryEvent(
            ConsumerRecord&lt;String, InventoryEventPayload&gt; record,
            @Header("event-id") String eventId,
            @Header("event-type") String eventType,
            @Header("correlation-id") String corrId,
            @Header(name = "traceparent", defaultValue = "") String tp,
            Acknowledgment ack) throws Exception {

        if (!"InventoryReserved".equals(eventType)) {
            ack.acknowledge();
            return;
        }
        var data = record.value().data();
        <span class="tok-comment">// Step 1: check payments(order_id UNIQUE) BEFORE calling external gateway</span>
        boolean alreadyHandled = db.sql("SELECT count(*) FROM payments WHERE order_id = :oid")
            .param("oid", data.orderId()).query(Integer.class).single() &gt; 0;
        if (alreadyHandled) {
            ack.acknowledge();
            return;
        }
        <span class="tok-comment">// Step 2: mandatory Lesson 11.1 rule — if reservation TTL expired (now &gt;= expiresAt), skip charge and emit PaymentFailed</span>
        if (!Instant.now().isBefore(data.expiresAt())) {
            recorder.recordPaymentFailed(eventId, data.orderId(), "RESERVATION_EXPIRED", corrId, tp);
            ack.acknowledge();
            return;
        }
        <span class="tok-comment">// Step 3: call external gateway OUTSIDE DB transaction with deterministic idempotency key</span>
        try {
            var charge = gateway.charge(data.orderId(), data.totalVnd(), "shopflow-pay-" + data.orderId());
            recorder.recordPaymentCaptured(eventId, data.orderId(), data.totalVnd(), charge.receiptId(), corrId, tp);
        } catch (CardDeclinedException declined) {
            <span class="tok-comment">// Business decline -&gt; do NOT retry; write PaymentFailed outbox to trigger compensating Saga (OrderCancelled -&gt; InventoryReleased)</span>
            recorder.recordPaymentFailed(eventId, data.orderId(), declined.reasonCode(), corrId, tp);
        }
        <span class="tok-comment">// Transient technical errors (5xx / network timeout) bubble up to DefaultErrorHandler -&gt; retry -&gt; shopflow.payment.dlt.v1</span>
        ack.acknowledge();
    }
}</code></pre>

<p>Notice three senior-level safeguards working together in <code>PaymentConsumer</code>: (1) <strong>never hold a PostgreSQL transaction open while calling an external HTTP payment gateway</strong> — check local idempotency first, call the gateway with a deterministic key (<code>"shopflow-pay-" + orderId</code>), then commit through the separate <code>@Transactional</code> <code>PaymentRecorderService</code> before calling <code>ack.acknowledge()</code>; (2) <strong>enforce the 15-minute reservation TTL (<code>now &lt; expiresAt</code>)</strong> from Lesson 11.1 so a backlog after downtime never charges a customer whose stock hold already expired; and (3) <strong>separate deterministic business declines from transient technical faults</strong> — a declined card (<code>CardDeclinedException</code>) writes <code>PaymentFailed</code> directly into <code>outbox_events</code> to trigger Saga compensation (Section 5), whereas network timeouts or HTTP 5xx bubble up to <code>DefaultErrorHandler</code> for retries and DLT isolation.</p>

<h3>4. Building the two Node.js TypeScript services: inventory-service and notification-service</h3>
<p><code>inventory-service</code> carries the trickiest invariants in ShopFlow: under at-least-once delivery, <code>OrderCreated</code> can arrive multiple times, <code>OrderCancelled</code> can arrive multiple times, two concurrent orders can ask for overlapping SKUs in opposite order (deadlock risk), and under weird retry paths <code>OrderCancelled</code> can even overtake <code>OrderCreated</code>.</p>

<p><strong>Run Demo 2 (measured on the authoring machine: macOS arm64, Node v26.8.1):</strong> this script runs real ACID SQL transactions in <code>node:sqlite</code> to compare a naive inventory consumer against ShopFlow&#39;s safe consumer across five real failure scenarios (3× duplicate reserve, 3× duplicate cancel + unknown event-id, out-of-order cancel before reserve, mid-transaction crash rollback, and deterministic SKU sorting):</p>
<pre><code class="language-bash">node chay/kafka-11-2-xay-dung/02-mo-phong-idempotent-consumer-kho.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: Node v26.8.1 (SQLite ACID) | INITIAL_STOCK=10 | DUP_REPLAYS=3

=== PHẦN A: CONSUMER NGÂY THƠ (KHÔNG processed_events, KHÔNG CHỐT TRẠNG THÁI) ===
1) OrderCreated trùng 3 lần -&gt; trừ kho 3 lần (tồn tụt 10 -&gt; 4, mất oan 4 món)
2) 1 đơn giữ 2 rồi OrderCancelled trùng 3 lần -&gt; tồn thành 14 (đúng=10, đẻ ra +4 hàng ảo!)

=== PHẦN B: CONSUMER CHUẨN SHOPFLOW (processed_events + UPDATE NGUYÊN TỬ + OUTBOX CÙNG TX) ===
B1) OrderCreated(ORD-301, qty=3) giao 3 lần -&gt; tồn=7 (đúng=7) | outbox InventoryReserved=1
B2) OrderCancelled(ORD-301) giao 3 lần + 1 event-id lạ (ALREADY_RELEASED) -&gt; tồn=10 (đúng=10) | hoàn kho kép=0 | outbox InventoryReleased=1
B3) Đảo thứ tự ORD-302 (Cancelled trước Created) -&gt; status=CANCELLED_BEFORE_RESERVE | tồn=10 (không bị giam 4 món!) | outbox=InventoryRejected
B4) Crash giữa TX ORD-303 (rollback=true) -&gt; tồn=10 (đúng=10) | processed_events(evt-ord-303)=0
B5) Sắp xếp khoá nhiều SKU: Đơn A=[SKU-KEY-01 -&gt; SKU-MOU-02] | Đơn B=[SKU-KEY-01 -&gt; SKU-MOU-02] -&gt; cùng thứ tự=true (triệt tiêu deadlock)
Tổng kết SKU-SAFE: tồn cuối=10, đúng kỳ vọng=10, sai lệch=0</div>

<p>Look at Test B2 and Test B3: even when a second <code>OrderCancelled</code> arrives with a <em>brand-new</em> <code>event-id</code> (<code>evt-can-301-extra-id</code>) that bypasses <code>processed_events</code>, the business state guard (<code>status === 'RESERVED'</code>) still blocks double-restocking (<code>ALREADY_RELEASED</code>, <code>hoàn kho kép=0</code>). And in Test B3, when <code>OrderCancelled(ORD-302)</code> arrives <em>before</em> <code>OrderCreated(ORD-302)</code>, recording the tombstone state <code>CANCELLED_BEFORE_RESERVE</code> prevents the late <code>OrderCreated</code> from locking 4 units forever.</p>

<p>Now let us write the two real Node.js TypeScript KafkaJS services, applying every production safeguard from <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a> (<code>eachBatch</code> with manual commit, <code>heartbeat()</code>, <code>isRunning()</code>/<code>isStale()</code>, graceful <code>SIGTERM</code> shutdown, and runtime validation instead of blind <code>as</code> casts). Remember to check <a href="https://github.com/tulios/kafkajs" target="_blank" rel="noopener">KafkaJS</a> maintenance activity or evaluate <code>@confluentinc/kafka-javascript</code> before locking in a Node.js client for production. <em>(These blocks do not execute here — they require a Kafka broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> plus PostgreSQL and <code>kafkajs</code>; their exact SQL transaction, retry and sandbox behavior ran in Demo 2 and Demo 3.)</em></p>

<p><strong>1) <code>inventory-service/src/worker.ts</code> — Idempotent <code>eachBatch</code> consumer with <code>SAVEPOINT</code>, poison-pill DLT, bootstrap <code>consumer.run()</code> and graceful shutdown:</strong></p>
<pre><code class="language-typescript"><span class="tok-comment">// inventory-service/src/worker.ts — Node.js TypeScript + KafkaJS + PostgreSQL (pg)</span>
import { Kafka, EachBatchPayload, Partitioners } from 'kafkajs';
import { Pool } from 'pg';
import crypto from 'node:crypto';

const DLT_TOPIC = 'shopflow.inventory.dlt.v1';
const kafka = new Kafka({
  clientId: 'shopflow-inventory-service',
  brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
});
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const producer = kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner });
const consumer = kafka.consumer({ groupId: 'cg.inventory.reservation' });

function readHeader(headers: Record&lt;string, Buffer | string | undefined&gt; | undefined, name: string): string {
  const raw = headers?.[name];
  if (Buffer.isBuffer(raw)) return raw.toString('utf8');
  return typeof raw === 'string' ? raw : '';
}

async function processOrderBatch({ batch, resolveOffset, heartbeat, commitOffsetsIfNecessary, isRunning, isStale }: EachBatchPayload) {
  for (const message of batch.messages) {
    if (!isRunning() || isStale()) break;
    if (!message.value) {
      resolveOffset(message.offset);
      continue;
    }

    const headers = (message.headers || {}) as Record&lt;string, Buffer | string | undefined&gt;;
    const eventId = readHeader(headers, 'event-id');
    const eventType = readHeader(headers, 'event-type');
    const corrId = readHeader(headers, 'correlation-id');
    const traceparent = readHeader(headers, 'traceparent');

    let data: { orderId: string; items?: Array&lt;{ sku: string; qty: number }&gt;; totalVnd?: number; reason?: string };
    try {
      const envelope = JSON.parse(message.value.toString('utf8'));
      data = envelope?.data;
      if (!eventId || !data?.orderId) throw new Error('Missing event-id or data.orderId');
    } catch (parseErr) {
      <span class="tok-comment">// Poison pill -&gt; route straight to shopflow.inventory.dlt.v1 so the partition never stalls</span>
      await producer.send({
        topic: DLT_TOPIC,
        acks: -1,
        messages: [{ key: message.key, value: message.value, headers: { ...headers, 'dlt-reason': String(parseErr) } }],
      });
      resolveOffset(message.offset);
      await commitOffsetsIfNecessary();
      await heartbeat();
      continue;
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const dedup = await client.query(
        'INSERT INTO processed_events (consumer_group, event_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        ['cg.inventory.reservation', eventId]
      );
      if (dedup.rowCount === 0) {
        await client.query('COMMIT');
        resolveOffset(message.offset);
        await commitOffsetsIfNecessary();
        continue;
      }

      if (eventType === 'OrderCreated') {
        const prior = await client.query('SELECT status FROM stock_reservations WHERE order_id = $1 FOR UPDATE', [data.orderId]);
        if (prior.rows[0]?.status === 'CANCELLED_BEFORE_RESERVE') {
          await insertOutbox(client, data.orderId, 'InventoryRejected', { orderId: data.orderId, reason: 'ALREADY_CANCELLED' }, corrId, eventId, traceparent);
        } else {
          <span class="tok-comment">// Sort SKUs ascending so concurrent multi-item orders lock rows in identical order (zero deadlock)</span>
          const sortedItems = [...(data.items || [])].sort((a, b) =&gt; a.sku.localeCompare(b.sku));
          await client.query('SAVEPOINT sp_reserve');
          let allReserved = true;
          for (const item of sortedItems) {
            const upd = await client.query(
              'UPDATE sku_stock SET available = available - $1 WHERE sku = $2 AND available &gt;= $1',
              [item.qty, item.sku]
            );
            if (upd.rowCount !== 1) {
              allReserved = false;
              break;
            }
          }
          if (allReserved) {
            await client.query('RELEASE SAVEPOINT sp_reserve');
            const resRow = await client.query(
              'INSERT INTO stock_reservations (order_id, items_json, status, expires_at) VALUES ($1, $2, $3, now() + interval &#39;15 minutes&#39;) RETURNING expires_at',
              [data.orderId, JSON.stringify(sortedItems), 'RESERVED']
            );
            await insertOutbox(
              client,
              data.orderId,
              'InventoryReserved',
              { orderId: data.orderId, items: sortedItems, totalVnd: data.totalVnd, expiresAt: resRow.rows[0].expires_at.toISOString() },
              corrId,
              eventId,
              traceparent
            );
          } else {
            <span class="tok-comment">// Undo only partial SKU deductions while keeping processed_events, then emit InventoryRejected and COMMIT cleanly</span>
            await client.query('ROLLBACK TO SAVEPOINT sp_reserve');
            await insertOutbox(client, data.orderId, 'InventoryRejected', { orderId: data.orderId, reason: 'OUT_OF_STOCK' }, corrId, eventId, traceparent);
          }
        }
      } else if (eventType === 'OrderCancelled') {
        const res = await client.query('SELECT items_json, status FROM stock_reservations WHERE order_id = $1 FOR UPDATE', [data.orderId]);
        if (res.rowCount === 0) {
          await client.query('INSERT INTO stock_reservations (order_id, items_json, status) VALUES ($1, $2, $3)', [data.orderId, '[]', 'CANCELLED_BEFORE_RESERVE']);
        } else if (res.rows[0].status === 'RESERVED') {
          const items = JSON.parse(res.rows[0].items_json);
          for (const item of items) {
            await client.query('UPDATE sku_stock SET available = available + $1 WHERE sku = $2', [item.qty, item.sku]);
          }
          await client.query('UPDATE stock_reservations SET status = $1, updated_at = now() WHERE order_id = $2', ['RELEASED', data.orderId]);
          await insertOutbox(client, data.orderId, 'InventoryReleased', { orderId: data.orderId, reason: data.reason }, corrId, eventId, traceparent);
        }
      }

      await client.query('COMMIT');
      resolveOffset(message.offset);
      await commitOffsetsIfNecessary();
      await heartbeat();
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}

export async function startInventoryWorker() {
  await producer.connect();
  await consumer.connect();
  await consumer.subscribe({ topic: 'shopflow.order.events.v1', fromBeginning: false });
  await consumer.run({
    autoCommit: false,
    eachBatchAutoResolve: false,
    eachBatch: processOrderBatch,
  });
}

async function insertOutbox(client: any, orderId: string, type: string, data: unknown, corrId: string, causeId: string, tp: string) {
  const id = crypto.randomUUID();
  const payload = JSON.stringify({ occurredAt: new Date().toISOString(), data });
  await client.query(
    'INSERT INTO outbox_events (id, aggregatetype, aggregateid, type, payload, correlation_id, causation_id, traceparent) VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8)',
    [id, 'inventory', orderId, type, payload, corrId, causeId, tp]
  );
  await client.query('DELETE FROM outbox_events WHERE id = $1', [id]);
}

<span class="tok-comment">// Graceful shutdown (Lesson 6.3 &amp; Deploy VPS 3.2): stop polling, commit resolved offsets, then close producer &amp; DB</span>
let shuttingDown = false;
async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  const forceExit = setTimeout(() =&gt; process.exit(1), 8000);
  forceExit.unref();
  await consumer.disconnect();
  await producer.disconnect();
  await pool.end();
  process.exit(0);
}
process.on('SIGTERM', () =&gt; void shutdown('SIGTERM'));
process.on('SIGINT', () =&gt; void shutdown('SIGINT'));</code></pre>

<p><strong>2) <code>notification-service/src/mailer-worker.ts</code> — Real 5-second delayed retry (<code>retry-after</code> + <code>pause()</code>/<code>resume()</code>), atomic <code>processed_events</code> + <code>notification_logs</code>, DLT and mandatory <code>NOTIFY_SANDBOX</code>:</strong></p>
<pre><code class="language-typescript"><span class="tok-comment">// notification-service/src/mailer-worker.ts — Node.js TypeScript + KafkaJS</span>
import { Kafka, EachBatchPayload, Partitioners } from 'kafkajs';
import { Pool } from 'pg';

const RETRY_TOPIC = 'shopflow.notification.retry.5s.v1';
const DLT_TOPIC = 'shopflow.notification.dlt.v1';
const RETRY_DELAY_MS = 5000;
const NOTIFY_SANDBOX = process.env.NODE_ENV !== 'production' || process.env.NOTIFY_SANDBOX === 'true';

const kafka = new Kafka({ clientId: 'shopflow-notification-service', brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(',') });
const producer = kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner });
const consumer = kafka.consumer({ groupId: 'cg.notification.mailer' });
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

function readHeader(headers: Record&lt;string, Buffer | string | undefined&gt; | undefined, name: string): string {
  const raw = headers?.[name];
  if (Buffer.isBuffer(raw)) return raw.toString('utf8');
  return typeof raw === 'string' ? raw : '';
}

async function processNotificationBatch({ batch, resolveOffset, commitOffsetsIfNecessary, heartbeat, isRunning, isStale }: EachBatchPayload) {
  for (const message of batch.messages) {
    if (!isRunning() || isStale()) break;
    const headers = (message.headers || {}) as Record&lt;string, Buffer | string | undefined&gt;;

    <span class="tok-comment">// Enforce true 5s delay on the retry topic without stalling shopflow.order.events.v1 partitions</span>
    if (batch.topic === RETRY_TOPIC) {
      const retryAfter = Number(readHeader(headers, 'retry-after') || '0');
      const waitMs = retryAfter - Date.now();
      if (waitMs &gt; 0) {
        consumer.pause([{ topic: batch.topic, partitions: [batch.partition] }]);
        consumer.seek({ topic: batch.topic, partition: batch.partition, offset: message.offset });
        const timer = setTimeout(() =&gt; consumer.resume([{ topic: batch.topic, partitions: [batch.partition] }]), waitMs);
        timer.unref();
        break;
      }
    }

    const eventId = readHeader(headers, 'event-id');
    const eventType = readHeader(headers, 'event-type');
    const attempt = Number(readHeader(headers, 'retry-attempt') || '0');

    if (eventType !== 'OrderConfirmed' &amp;&amp; eventType !== 'OrderCancelled') {
      resolveOffset(message.offset);
      await commitOffsetsIfNecessary();
      continue;
    }

    let payload: { data?: { orderId?: string } };
    try {
      payload = JSON.parse(message.value?.toString('utf8') || '');
      if (!eventId || !payload?.data?.orderId) throw new Error('Missing event-id or orderId');
    } catch (parseErr) {
      <span class="tok-comment">// Poison pill -&gt; route straight to DLT, never block the partition</span>
      await producer.send({ topic: DLT_TOPIC, acks: -1, messages: [{ key: message.key, value: message.value, headers }] });
      resolveOffset(message.offset);
      await commitOffsetsIfNecessary();
      continue;
    }

    const orderId = payload.data.orderId;
    try {
      if (NOTIFY_SANDBOX) {
        <span class="tok-comment">// Sandbox mode: commit processed_events + notification_logs in ONE PostgreSQL transaction</span>
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          const dedup = await client.query(
            'INSERT INTO processed_events (consumer_group, event_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            ['cg.notification.mailer', eventId]
          );
          if (dedup.rowCount === 1) {
            await client.query(
              'INSERT INTO notification_logs (order_id, event_type, channel, mode) VALUES ($1, $2, $3, $4)',
              [orderId, eventType, 'email', 'SANDBOX']
            );
          }
          await client.query('COMMIT');
        } catch (dbErr) {
          await client.query('ROLLBACK');
          throw dbErr;
        } finally {
          client.release();
        }
      } else {
        <span class="tok-comment">// Production mode: check dedup first, call email provider with idempotency key, then record processed_events + log in one TX</span>
        const exists = await pool.query(
          'SELECT 1 FROM processed_events WHERE consumer_group = $1 AND event_id = $2',
          ['cg.notification.mailer', eventId]
        );
        if (exists.rowCount === 0) {
          await sendRealEmailProvider(orderId, eventType, eventId);
          const client = await pool.connect();
          try {
            await client.query('BEGIN');
            await client.query(
              'INSERT INTO processed_events (consumer_group, event_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
              ['cg.notification.mailer', eventId]
            );
            await client.query(
              'INSERT INTO notification_logs (order_id, event_type, channel, mode) VALUES ($1, $2, $3, $4)',
              [orderId, eventType, 'email', 'LIVE']
            );
            await client.query('COMMIT');
          } catch (dbErr) {
            await client.query('ROLLBACK');
            throw dbErr;
          } finally {
            client.release();
          }
        }
      }
    } catch (transientErr) {
      <span class="tok-comment">// processed_events was NOT written yet -&gt; safe to route to delayed retry topic (max 3 tries) or DLT</span>
      const targetTopic = attempt &lt; 3 ? RETRY_TOPIC : DLT_TOPIC;
      const nextHeaders = {
        ...headers,
        'retry-attempt': String(attempt + 1),
        'retry-after': String(Date.now() + RETRY_DELAY_MS),
      };
      await producer.send({ topic: targetTopic, acks: -1, messages: [{ key: message.key, value: message.value, headers: nextHeaders }] });
    }

    resolveOffset(message.offset);
    await commitOffsetsIfNecessary();
    await heartbeat();
  }
}

export async function startNotificationWorker() {
  await producer.connect();
  await consumer.connect();
  await consumer.subscribe({ topics: ['shopflow.order.events.v1', RETRY_TOPIC], fromBeginning: false });
  await consumer.run({
    autoCommit: false,
    eachBatchAutoResolve: false,
    eachBatch: processNotificationBatch,
  });
}

async function sendRealEmailProvider(_orderId: string, _eventType: string, _idempotencyKey: string) {
  <span class="tok-comment">// Real SMTP / provider HTTP call with provider idempotency key — active only when NOTIFY_SANDBOX=false</span>
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Recording <code>processed_events</code> in a separate transaction from the business update, or committing the Kafka offset <em>before</em> PostgreSQL commits.</strong> If <code>inventory-service</code> commits <code>sku_stock</code> in Transaction 1 and tries to insert <code>processed_events</code> in Transaction 2, a crash between the two leaves the stock deducted with no dedup marker — the redelivered message deducts stock a second time. Conversely, committing the Kafka offset before PostgreSQL commits turns at-least-once into silent at-most-once loss whenever the DB fails. Always wrap <code>processed_events</code> + business write + <code>outbox_events</code> in one DB transaction and commit the Kafka offset <em>after</em> <code>COMMIT</code>.</p></div>

<h3>5. End-to-end compensating Saga across all 4 services: full-flow simulation</h3>
<p>Before you package all four services into Docker Compose in <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Lesson 11.3</a>, verify how the five safety latches work together as one living Saga (for the formal Saga pattern theory and distributed failure proofs, you will study them deeply in <a href="/courses/software-architecture">Software Architecture</a> Chapter 9 and <a href="/courses/distributed-systems">Distributed Systems</a> Chapter 8):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Latch 1 — HTTP Idempotency-Key (order-service)</div><div class="lz-nsub">Double-clicking "Checkout" or mobile retries return the same <code>orderId</code> without emitting a second <code>OrderCreated</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Latch 2 — Outbox CDC + Producer Idempotency (PID + seq)</div><div class="lz-nsub">Zero phantom events on DB rollback, zero lost events if Kafka is briefly down, and broker deduplication when network drops ACKs.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Latch 3 — Transactional processed_events + UNIQUE constraints</div><div class="lz-nsub">Rebalances or Debezium restarts cannot double-deduct stock, double-charge a card or send duplicate emails.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Latch 4 — State Machine + Out-of-order Tombstone</div><div class="lz-nsub"><code>PENDING → CONFIRMED/CANCELLED</code>, <code>RESERVED → RELEASED</code> and <code>CANCELLED_BEFORE_RESERVE</code> guarantee zero double-restocking and zero stuck reservations.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Latch 5 — Reservation TTL + Non-blocking Retry/DLT + Sandbox</div><div class="lz-nsub">Unpaid holds expire automatically; poison pills go to DLT; flaky SMTP retries on a side topic; dev/test stays locked in sandbox mode.</div></div></div>
</div>

<p><strong>Run Demo 3 (measured on the authoring machine: macOS arm64, Node v26.8.1):</strong> this simulation runs all four ShopFlow services together over a 3-partition mini-Kafka while injecting dropped network ACKs (every 3rd send), out-of-stock orders, declined cards triggering compensating Saga restocks, a broken-JSON poison pill at payment, a transient SMTP failure at notification, and the mandatory sandbox flag:</p>
<pre><code class="language-bash">node chay/kafka-11-2-xay-dung/03-mo-phong-saga-4-dich-vu-va-loi.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: TOTAL_ORDERS=12, INITIAL_STOCK=9, NET_DROP_ACK=3, NOTIFY_SANDBOX=true

=== CHẾ ĐỘ 1: enable.idempotence=false (MẠNG RỚT ACK ĐẨY TRÙNG VÀO BROKER) ===
Broker: appended=76 | ackDrops=25 | brokerDeduped=0 (0 -&gt; rác trùng lọt log!)
Consumer: phải tự gánh chặn trùng=28 lượt | CONFIRMED=7, CANCELLED=5, PENDING=0
Tồn kho: thực tế=2, đúng=2 (lệch=0) | Saga bù trừ hoàn kho=2

=== CHẾ ĐỘ 2: CHUẨN SHOPFLOW (enable.idempotence=true + OUTBOX + IDEMPOTENT CONSUMER + RETRY/DLT) ===
Broker: appended=50 | ackDrops=16 | brokerDeduped=16 (chặn sạch trùng tại broker!)
Đơn hàng: CONFIRMED=7, CANCELLED=5, PENDING=0
Tồn kho: thực tế=2, đúng=2 (lệch=0) | Saga bù trừ=2 | hoàn kho kép=0
Thanh toán: thu tiền trùng=0 | Poison pill đẩy DLT=1
Thông báo: retry 5s thành công=1 | trùng=0 | sandboxLogs=12 | realEmailsSent=0</div>

<p>Compare Mode 1 and Mode 2 directly: when <code>enable.idempotence=false</code>, <code>25</code> dropped ACKs bloat the Kafka log from <code>50</code> records to <code>76</code> records, forcing downstream consumers to waste work blocking <code>28</code> duplicates. When <code>enable.idempotence=true</code> (the Kafka 4.x default), the broker silently deduplicates all <code>16</code> retried sends using <code>PID + seq</code> (<code>brokerDeduped=16</code>, clean log of <code>50</code> records). Across all 12 orders: <code>7</code> confirm, <code>5</code> cancel (<code>3</code> out-of-stock + <code>2</code> declined cards compensated via <code>InventoryReleased</code>), final stock equals <code>9 − 7 = 2</code> (<code>drift = 0</code>), double-charges = <code>0</code>, double-restocks = <code>0</code>, the poison pill lands cleanly in <code>shopflow.payment.dlt.v1</code> (<code>1</code>), the flaky SMTP notification succeeds via the <code>5s</code> retry topic (<code>1</code>), and <code>realEmailsSent = 0</code> because <code>NOTIFY_SANDBOX=true</code>.</p>

<p>Everything is now implemented and verified in isolation — in <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Lesson 11.3</a>, you will wire all four services, PostgreSQL, Debezium and a multi-broker Kafka cluster into Docker Compose, graph consumer lag in Grafana and intentionally kill a broker mid-checkout.</p>

<h3>6. "What if…", real-world evidence, cuongthai.com lessons and the attacker&#39;s angle</h3>
<p><strong>Four "What if…" stress-tests on your ShopFlow implementation:</strong></p>
<ol>
<li><strong>What if Debezium stays down for 20 minutes while orders keep pouring in?</strong> Your PostgreSQL replication slot (<code>shopflow_order_outbox_slot</code>) pins every WAL segment since Debezium&#39;s last confirmed LSN. If disk fills up, PostgreSQL crashes! Always configure <code>max_slot_wal_keep_size</code> in PostgreSQL, add a Debezium heartbeat table for quiet periods, and alert immediately when <code>pg_replication_slots.active = false</code> or slot lag grows (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Lesson 7.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
<li><strong>What if the external payment gateway charges the customer&#39;s card, then the network drops before returning HTTP 200 to <code>payment-service</code>?</strong> <code>payment-service</code> has not committed <code>payments</code> or the Kafka offset yet, so it will retry <code>InventoryReserved</code>. Passing a deterministic gateway idempotency key (<code>"shopflow-pay-" + orderId</code>) makes the payment gateway return the original successful charge receipt instead of billing the card a second time (you will study payment gateways and webhooks in depth in <a href="/courses/online-payments">Online Payments</a>).</li>
<li><strong>What if <code>inventory-service</code> reserves stock, then <code>payment-service</code> crashes permanently or drops the message to DLT so <code>OrderCancelled</code> never fires?</strong> Without a safety net, that stock stays locked forever. That is why <code>stock_reservations</code> stores <code>expires_at = now() + interval &#39;15 minutes&#39;</code>: a scheduled sweeper scans expired <code>RESERVED</code> rows, releases stock back to <code>sku_stock</code> and writes an <code>InventoryReleased(reason=RESERVATION_EXPIRED)</code> outbox event.</li>
<li><strong>What if a teammate turns <code>spring.json.use.type.headers=true</code> back on in <code>payment-service</code>?</strong> Because <code>inventory-service</code> is Node.js and does not emit Java class-name headers (<code>__TypeId__</code>), Spring&#39;s <code>JsonDeserializer</code> fails deserializing every single <code>InventoryReserved</code> event and dumps them straight into <code>shopflow.payment.dlt.v1</code>. Cross-language contract tests with Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) catch this before merge.</li>
</ol>

<p><strong>Real-world evidence from official engineering sources:</strong></p>
<ul>
<li>In Cloudflare&#39;s official blog <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (19/07/2022), Cloudflare notes that operating Kafka since 2014 across 14 clusters (~330 nodes) required standardized client wrappers, a Kafka Connect-based connector framework, and strict per-topic schema discipline (one Protobuf message type per topic on their Messagebus cluster) — the exact same discipline behind ShopFlow&#39;s shared Java/TypeScript contracts and single-purpose Outbox connectors.</li>
<li>In Cloudflare&#39;s follow-up <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em> (24/01/2023), they explain that Kubernetes liveness probes checking only broker connectivity miss consumers that are stuck internally while still holding a TCP connection. Monitoring committed-offset progression and lag catches silent stalls in services like <code>inventory-service</code> or <code>payment-service</code>.</li>
</ul>

<div class="note-ct"><strong>Real lessons from cuongthai.com:</strong><br>
• On <strong>18/08/2026</strong>, building the backend Docker image with the wrong Dockerfile (Alpine/musl paired with a glibc Prisma engine) passed CI build, push and swap, then entered a crash loop causing ~7 minutes of 502 errors. When you containerize Node.js and Spring Boot services in Lesson 11.3, remember: "green build does not mean the service runs" — always run a startup smoke-test against the built image.<br>
• On <strong>19–20/08/2026</strong>, overlapping desktop release sessions bumped versions 11 times in 4.5 hours and built one release twice because CI <code>concurrency:</code> only queues runs instead of deduplicating them — the same reason Kafka consumer concurrency needs real database <code>UNIQUE</code> idempotency keys, not just queuing.<br>
• In a very common mishap, running dev/test with real Cloudflare R2 and email credentials left test files on the production bucket and sent real emails to fake addresses. That incident is why <code>notification-service</code> enforces <code>NOTIFY_SANDBOX=true</code> whenever <code>NODE_ENV !== 'production'</code>.<br>
• Notice how CT Work on <code>cuongthai.com</code> protects AI agent tasks using timed leases + heartbeats + a 60-second sweeper that flags expired leases — the exact same mechanism behind ShopFlow&#39;s 15-minute <code>stock_reservations.expires_at</code> sweeper.</div>

<div class="callout danger"><p><strong>Attacker&#39;s angle (hypothetical scenarios — how sloppy service code gets exploited):</strong><br>
<strong>1. Outbox Table Injection &amp; Forged Payments:</strong> If a shared reporting account or a SQL-injection bug in an admin endpoint has <code>INSERT</code> privilege on <code>outbox_events</code>, an attacker can insert a fake <code>PaymentCaptured</code> row directly into PostgreSQL — Debezium dutifully forwards it to <code>shopflow.payment.events.v1</code>, bypassing the payment gateway completely. <em>Defense:</em> give each service its own least-privilege PostgreSQL role (only the service role can write its own <code>outbox_events</code>), grant the Debezium role <code>REPLICATION</code> + <code>SELECT</code> only on <code>outbox_events</code>, and enforce SQL <code>CHECK (aggregatetype IN (...))</code> constraints.<br>
<strong>2. Event-ID Collision / Oversized JSON Payload DoS:</strong> If a service accepts client-supplied <code>event-id</code> values or parses unbounded JSON payloads on Node.js&#39;s single event loop, an attacker can poison <code>processed_events</code> with a predictable ID (causing legitimate events to be silently skipped) or freeze the Node.js event loop with deeply nested JSON. <em>Defense:</em> generate <code>event-id</code> strictly server-side with cryptographically random UUIDs, bound message size (<code>max.message.bytes</code>), validate schemas before business logic, and keep Kafka ACLs tight (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</p></div>

<h3>How companies do this in production</h3>
<ol>
<li><strong>One shared contract package or Schema Registry:</strong> Java and Node.js teams do not copy-paste JSON field names by hand; they publish Avro/Protobuf/JSON Schema definitions to Schema Registry (<code>BACKWARD</code> compatibility) and generate Java records and TypeScript types in CI.</li>
<li><strong>End-to-end integration tests with Testcontainers:</strong> CI spins up real Kafka + PostgreSQL containers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) to prove that an event serialized by Spring Boot is deserialized, deduplicated and compensated cleanly by Node.js.</li>
<li><strong>Dedicated DB roles and secret externalization for Debezium:</strong> Debezium connector configs never hardcode database passwords in Git — credentials come from <code>FileConfigProvider</code> / Vault, and replication slots are monitored with <code>max_slot_wal_keep_size</code>.</li>
<li><strong>Graceful shutdown aligned with orchestrator timers:</strong> Both Spring Boot (<code>server.shutdown=graceful</code>) and Node.js (<code>SIGTERM</code> handler with <code>consumer.disconnect()</code> before <code>pool.end()</code>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2</a>) finish in-flight messages shorter than the container/Kubernetes termination grace period (you will study pod lifecycle deeply in <a href="/courses/kubernetes">Kubernetes</a>).</li>
<li><strong>Mandatory sandbox gates and DLT runbooks:</strong> Non-production environments block real email/SMS/payment providers by default, while production dashboards alert on consumer lag, DLT message count &gt; 0 and inactive replication slots.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>Intern / Fresher — "Why do we write to an <code>outbox_events</code> table in PostgreSQL instead of calling <code>kafkaTemplate.send()</code> right inside the <code>@Transactional</code> method?"</strong><br>
<em>Sample answer:</em> PostgreSQL and Kafka do not share a transaction. Calling <code>send()</code> inside <code>@Transactional</code> either leaks phantom events when PostgreSQL rolls back, or loses events if the app crashes right after DB commit before Kafka acknowledges. Writing the business row and the outbox row in the same PostgreSQL transaction makes them atomic, and Debezium reliably forwards committed rows from WAL.<br>
<em>Follow-up "why":</em> "Why use Debezium CDC instead of a cron job polling <code>outbox_events</code> every second?" (CDC reads WAL directly with low latency, avoids constant empty <code>SELECT</code> load on PostgreSQL, and preserves commit order without <code>SKIP LOCKED</code> reordering.)<br>
<em>Common mistake:</em> Saying "Outbox guarantees exactly-once delivery to consumers" — Outbox guarantees <em>at-least-once</em> publication, so consumers still must be idempotent.</li>
<li><strong>Junior — "If Spring Boot already sets <code>enable.idempotence=true</code> on the producer, why does <code>inventory-service</code> still need a <code>processed_events</code> table?"</strong><br>
<em>Sample answer:</em> Producer idempotency only prevents duplicate writes on the producer-to-broker hop during retries within one session. Duplicates still happen when Debezium restarts before committing its offset or when a consumer rebalances after writing to DB but before committing its Kafka offset. <code>processed_events</code> (inserted in the same DB transaction as the stock update) makes the consumer itself idempotent.<br>
<em>Follow-up "why":</em> "Why must <code>processed_events</code> be committed in the exact same transaction as <code>sku_stock</code>?" (If they are in separate transactions, a crash between them breaks idempotency or silently skips stock deduction.)<br>
<em>Common mistake:</em> Putting deduplication only in an in-memory <code>Set</code> or Redis cache with a short TTL — both lose state on restart or expiry.</li>
<li><strong>Mid-level (1–2 years) — "Walk through what happens in <code>payment-service</code> if the payment gateway charges the card successfully, then the service crashes before committing the DB transaction and Kafka offset."</strong><br>
<em>Sample answer:</em> Because the DB transaction and Kafka offset were not committed, Kafka redelivers <code>InventoryReserved</code> after restart/rebalance. <code>payment-service</code> must send a deterministic idempotency key (like <code>shopflow-pay-&lt;orderId&gt;</code>) to the external gateway so the retry returns the existing capture receipt instead of charging a second time, and it must never hold a DB transaction open across the external HTTP call.<br>
<em>Follow-up "why":</em> "What if Kafka transactions (<code>exactly_once</code>) are enabled — does that remove the need for gateway idempotency?" (No — Kafka transactions only cover Kafka-to-Kafka read-process-write, never external HTTP calls or PostgreSQL, <a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Lesson 4.3</a>.)<br>
<em>Common mistake:</em> Opening <code>@Transactional</code> around the external HTTP gateway call, which exhausts the DB connection pool under latency spikes.</li>
<li><strong>Senior (3+ years) — "How do you prevent double-restocking, out-of-order cancellation and zombie stock holds in a choreography Saga on Kafka?"</strong><br>
<em>Sample answer:</em> Combine three defenses in <code>inventory-service</code>: (1) guard restocking with both <code>processed_events</code> and a strict state transition <code>WHERE status = &#39;RESERVED&#39; → &#39;RELEASED&#39;</code> so even a new event ID cannot restock twice; (2) if <code>OrderCancelled</code> ever arrives before <code>OrderCreated</code>, persist a <code>CANCELLED_BEFORE_RESERVE</code> marker so the late reserve is rejected instead of stuck forever; and (3) stamp every reservation with a TTL (<code>expires_at</code>) plus a sweeper job to reclaim stock if downstream payment stalls.<br>
<em>Follow-up "why":</em> "How do you avoid deadlocks when two concurrent orders buy <code>[SKU-A, SKU-B]</code> and <code>[SKU-B, SKU-A]</code>?" (Sort SKU lists deterministically before locking rows in PostgreSQL.)<br>
<em>Common mistake:</em> Assuming Kafka partition ordering solves all concurrency issues across multi-SKU orders or across different topics.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Break Debezium OutboxEventRouter on purpose:</strong> Run Demo 1 with wrong key field, disabled JSON expansion and retained outbox rows: <code>KEY_FIELD=id EXPAND_JSON=0 KEEP_OUTBOX=1 node chay/kafka-11-2-xay-dung/01-mo-phong-outbox-cdc-shopflow.mjs</code>. Verify that <code>outbox_events</code> keeps <code>1</code> live row, payload turns into <code>typeof=string</code>, and the three events of <code>ORD-1001</code> scatter across <code>2</code> partitions (<code>MẤT THỨ TỰ!</code>).</li>
<li><strong>Stress-test inventory idempotency under 5× duplicate redelivery:</strong> Run Demo 2 with <code>INITIAL_STOCK=15 DUP_REPLAYS=5 node chay/kafka-11-2-xay-dung/02-mo-phong-idempotent-consumer-kho.mjs</code>. Observe the naive consumer lose <code>8</code> units on duplicate reserve and invent <code>+8</code> phantom units on duplicate cancel (<code>23</code> instead of <code>15</code>), while the safe consumer ends at <code>15</code> with <code>sai lệch=0</code> and <code>hoàn kho kép=0</code>.</li>
<li><strong>Compare producer idempotence off vs on and check the sandbox lock:</strong> Run Demo 3 with heavy ACK drops and sandbox disabled: <code>TOTAL_ORDERS=24 INITIAL_STOCK=18 NET_DROP_ACK=2 NOTIFY_SANDBOX=0 node chay/kafka-11-2-xay-dung/03-mo-phong-saga-4-dich-vu-va-loi.mjs</code>. Confirm that turning idempotence off bloats the broker log to <code>197</code> records (vs <code>98</code> clean records with <code>brokerDeduped=49</code>), Saga compensates <code>5</code> declined orders with <code>lệch=0</code>, and disabling sandbox immediately sends <code>realEmailsSent=24</code> — proving why dev/test must lock <code>NOTIFY_SANDBOX=true</code>.</li>
<li><strong>Draft your own project&#39;s Outbox + Compensation tables:</strong> Using your 1-page blueprint from Lesson 11.1 (ShopFlow or LabFlow), write down the exact DDL for <code>outbox_events</code>, <code>processed_events</code> and one compensation state transition (for example <code>LOAN_ACTIVE → LOAN_CANCELLED</code>) ready to mount in Docker Compose in <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Lesson 11.3</a>.</li>
</ol>
<p><strong>Done when:</strong> All three command variants produce the exact expected counters on your machine (<code>sai lệch=0</code>, <code>hoàn kho kép=0</code>, <code>thu tiền trùng=0</code>) and you have your service DDL + Debezium router JSON ready for Lesson 11.3.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Three-layer Idempotency</span><span class="v">Combining HTTP <code>Idempotency-Key</code>, Kafka producer <code>PID + seq</code>, and consumer <code>processed_events</code> so retries never corrupt state.</span></div>
<div class="kv"><span class="k">Transactional Outbox</span><span class="v">Writing business data and outgoing event rows in the same local database transaction to eliminate dual-write inconsistency.</span></div>
<div class="kv"><span class="k">OutboxEventRouter SMT</span><span class="v">Debezium Single Message Transform that converts raw outbox WAL rows into clean domain topics, partition keys and headers.</span></div>
<div class="kv"><span class="k">Logical Decoding (WAL)</span><span class="v">PostgreSQL mechanism (via <code>wal_level=logical</code> and <code>pgoutput</code>) that streams committed row changes to CDC connectors.</span></div>
<div class="kv"><span class="k">Compensating Action</span><span class="v">An explicit reverse business event (such as <code>InventoryReleased</code> after <code>PaymentFailed</code>) that undoes an earlier step in a Saga.</span></div>
<div class="kv"><span class="k">Out-of-order Tombstone</span><span class="v">Persisting a marker like <code>CANCELLED_BEFORE_RESERVE</code> when a cancellation arrives before creation so late events cannot lock resources.</span></div>
<div class="kv"><span class="k">DeadLetterPublishingRecoverer</span><span class="v">Spring Kafka component paired with <code>DefaultErrorHandler</code> to route unrecoverable poison pills to a DLT without stalling the partition.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Preventing duplicates end-to-end requires three distinct layers: HTTP <code>Idempotency-Key</code> at the API edge, <code>enable.idempotence=true</code> + <code>acks=all</code> at the Kafka producer, and a transactional <code>processed_events</code> table at every consumer.</li>
<li>Transactional Outbox + Debezium <code>OutboxEventRouter</code> eliminates dual-write phantom events on rollback, keeps internal table refactors private via a dedicated PostgreSQL <code>PUBLICATION</code>, and preserves per-order ordering by routing on <code>aggregateid</code> (<code>orderId</code>).</li>
<li>Cross-language Spring Boot and Node.js services interoperate smoothly when Spring disables Java-specific <code>__TypeId__</code> headers, both sides disable auto-commit, and consumers commit offsets only after their local PostgreSQL transaction succeeds.</li>
<li>Never hold a database transaction open across external HTTP calls (such as a payment gateway); pass a deterministic gateway idempotency key instead and guard inventory restocks with both <code>processed_events</code> and strict state checks (<code>RESERVED → RELEASED</code>, <code>CANCELLED_BEFORE_RESERVE</code>).</li>
<li>Isolate transient failures on non-blocking retry topics, isolate poison pills on DLTs, lock non-production notifications behind <code>NOTIFY_SANDBOX=true</code>, and sort multi-SKU locks deterministically to prevent deadlocks.</li>
<li>With all four services built and verified, head to <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Lesson 11.3</a> to run the full cluster with Docker Compose, monitor Grafana lag and break a broker on purpose.</li>
</ul>

<a class="link-card" href="https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Debezium Outbox Event Router SMT Reference</span><span class="lc-sub">Official configuration guide for route.by.field, table.field.event.key, table.expand.json.payload and header placement.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Debezium Connector for PostgreSQL</span><span class="lc-sub">Details on pgoutput logical decoding, publication.name, replication slots, heartbeats and WAL retention safety.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference Documentation</span><span class="lc-sub">Official reference for KafkaTemplate, @KafkaListener, AckMode, DefaultErrorHandler and DeadLetterPublishingRecoverer.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation</span><span class="lc-sub">Guide to Node.js producers, DefaultPartitioner, eachBatch manual commits, heartbeat() and graceful consumer disconnect.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/logicaldecoding.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Logical Decoding Documentation</span><span class="lc-sub">How PostgreSQL decodes committed WAL records through replication slots and why rolled-back transactions emit nothing.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Pattern: Transactional Outbox (microservices.io)</span><span class="lc-sub">Concise architecture reference for pairing local database transactions with reliable event publishing.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.2 · Dự án cuối khoá: hệ thống đặt hàng hướng sự kiện</span>
<h2>Dựng 4 dịch vụ ShopFlow bằng Spring Boot và Node.js: Outbox CDC, Idempotent và Saga bù trừ</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Bài 11.1</a>, bạn đã vẽ xong bản thiết kế đầy đủ cho dự án cuối khoá <strong>ShopFlow</strong>: bốn dịch vụ (<code>order-service</code>, <code>inventory-service</code>, <code>payment-service</code>, <code>notification-service</code>), bảy topic Kafka, tám sự kiện thì quá khứ và hai nhánh bù trừ Saga. Trong bài này, ta biến bản vẽ đó thành mã nguồn thật cho cả <strong>Spring Boot (Java 21)</strong> lẫn <strong>Node.js (TypeScript)</strong> xoay quanh ba trụ cột sống còn: <strong>chống trùng ba lớp (idempotency)</strong>, <strong>Transactional Outbox + Debezium CDC</strong>, và <strong>Saga bù trừ chịu lỗi</strong> — kèm ba thí nghiệm chạy thật ngay trên máy bạn để kiểm chứng từng con số.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4 — Mẫu transactional outbox</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1 — Idempotency key cho POST</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Queues &amp; Background Jobs 3.2 — Viết job idempotent</a>: vì sao ghi hai nơi (dual-write) giữa CSDL và broker bị lệch dữ liệu, cách khoá chống trùng HTTP chặn POST lặp, và cách viết worker nền chịu giao trùng. Bài dự án cuối khoá này không giảng lại phần nền đó mà lắp ghép trọn vẹn thành 4 dịch vụ xuyên ngôn ngữ (Spring Boot + Node.js) trên Apache Kafka 4.x, Debezium <code>OutboxEventRouter</code> và luồng Saga bù trừ đầu–cuối.</p></div>

<h3>1. Bản đồ mã nguồn 4 dịch vụ và ba lớp bảo vệ chống trùng (Producer, Outbox, Consumer)</h3>
<p>Hãy liên tưởng quầy thu ngân một quán cà phê giờ cao điểm. Nếu khách quẹt thẻ hai lần vì Wi-Fi chập chờn, thu ngân đối chiếu mã phiếu đặt hàng để không tạo hoá đơn thứ hai (<strong>Lớp 1: Idempotency-Key ở cửa API</strong>). Khi thu ngân ghi sổ hoá đơn và thả bản sao vào khay chuyển bếp, sổ giao ca đánh số thứ tự từng tờ để người chuyển phiếu có lỡ nộp lại cùng một tờ thì sổ bếp cũng không ghi đúp (<strong>Lớp 2: Outbox CDC + Producer Idempotent của Kafka</strong>). Cuối cùng, nhân viên pha chế gạch mã phiếu vào bảng "đã làm" ngay trong cùng thao tác pha cốc — nên dù đang làm bị đổi ca và nhặt lại đúng tờ phiếu đó, họ cũng không bao giờ pha thừa cốc thứ hai hay hoàn tiền hai lần (<strong>Lớp 3: Consumer Idempotent</strong>).</p>

<p>Cả bốn dịch vụ của ShopFlow — dù viết bằng Java (Spring Boot) hay TypeScript (Node.js) — đều tuân đúng chồng 4 tầng kỹ thuật dưới đây:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Cửa API đầu vào</span><span class="lz-v"><code>order-service</code> bắt buộc header <code>Idempotency-Key</code> trên <code>POST /orders</code> và kiểm tra dữ liệu trước khi chạm vào PostgreSQL hay Kafka.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Giao dịch ACID cục bộ</span><span class="lz-v">Mỗi dịch vụ ghi bảng nghiệp vụ (<code>orders</code>, <code>sku_stock</code>, <code>payments</code>), dòng chống trùng (<code>processed_events</code>) và dòng sự kiện đi ra (<code>outbox_events</code>) trong <strong>duy nhất một transaction PostgreSQL</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Debezium CDC + Producer Idempotent</span><span class="lz-v">Debezium đọc các dòng đã commit từ WAL của <code>outbox_events</code> rồi đẩy lên Kafka với <code>enable.idempotence=true</code> và <code>acks=all</code> (mặc định của Kafka 4.x), bóc sạch phong bì CDC thô.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Consumer Idempotent + Retry / DLT</span><span class="lz-v">Các dịch vụ nhận tắt auto-commit, chống trùng bằng <code>processed_events</code> trong cùng transaction CSDL, chốt máy trạng thái, và cách ly bản ghi độc (poison pill) sang Dead-Letter Topic không làm kẹt partition.</span></div>
</div>

<p>Bảng sau phân công cụ thể cách cài đặt cho từng dịch vụ Spring Boot và Node.js trong ShopFlow:</p>

<table>
<thead>
<tr><th>Dịch vụ</th><th>Công nghệ &amp; Client</th><th>Đường phát sự kiện ra</th><th>Chốt chống trùng (Idempotency)</th><th>Chiến lược thử lại &amp; xử lý lỗi</th></tr>
</thead>
<tbody>
<tr><td><code>order-service</code></td><td>Spring Boot 3.x + Spring Kafka</td><td>Outbox + Debezium → <code>shopflow.order.events.v1</code></td><td><code>idempotency_keys</code> (HTTP) + <code>processed_events</code> + chốt trạng thái (chỉ chuyển từ <code>PENDING</code>)</td><td><code>DefaultErrorHandler</code>; bỏ qua an toàn các đơn đã chốt</td></tr>
<tr><td><code>inventory-service</code></td><td>Node.js TS + KafkaJS</td><td>Outbox + Debezium → <code>shopflow.inventory.events.v1</code> + DLT <code>shopflow.inventory.dlt.v1</code></td><td><code>processed_events</code> + <code>UPDATE ... WHERE available &gt;= qty</code> nguyên tử + <code>SAVEPOINT</code> + cờ <code>CANCELLED_BEFORE_RESERVE</code></td><td>Commit tay trong <code>eachBatch</code> + sắp xếp SKU tránh deadlock + DLT cho poison pill</td></tr>
<tr><td><code>payment-service</code></td><td>Spring Boot 3.x + Spring Kafka</td><td>Outbox + Debezium → <code>shopflow.payment.events.v1</code></td><td><code>processed_events</code> + <code>UNIQUE(order_id)</code> trên <code>payments</code> + khoá idempotent cổng thanh toán</td><td><code>DefaultErrorHandler</code> + <code>DeadLetterPublishingRecoverer</code> → <code>shopflow.payment.dlt.v1</code></td></tr>
<tr><td><code>notification-service</code></td><td>Node.js TS + KafkaJS</td><td>KafkaJS Producer (<code>acks: -1</code>) → topic retry / DLT</td><td><code>processed_events</code> + <code>notification_logs(order_id, type)</code></td><td>Retry không chặn <code>shopflow.notification.retry.5s.v1</code> + <code>shopflow.notification.dlt.v1</code> + khoá <code>NOTIFY_SANDBOX</code></td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng bật <code>enable.idempotence=true</code> trên Kafka producer là cả hệ thống hết trùng lặp.</strong> Producer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>) chỉ chặn trùng trên đúng một chặng từ producer tới broker khi mạng rớt ACK trong cùng phiên producer (nhờ cặp <code>PID + số thứ tự</code>). Nó <em>không</em> chặn được khách bấm <code>POST /orders</code> hai lần, <em>không</em> chặn Debezium đọc lại một đoạn WAL chưa kịp commit vị trí khi connector khởi động lại, và <em>không</em> chặn consumer nhận lại bản ghi chưa kịp commit offset lúc rebalance (<a href="/courses/kafka/learn?lessonSlug=kafka-4-1-ba-muc">Bài 4.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>). Phải lắp đủ cả ba lớp mới thực sự an toàn.</p></div>

<h3>2. Outbox + Debezium CDC cho order-service: chứng minh tính nguyên tử và bắt lỗi cấu hình</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>, bạn đã biết vì sao vừa ghi PostgreSQL vừa gọi thẳng <code>KafkaTemplate.send()</code> trong cùng một hàm chắc chắn sinh ra sự kiện ma (khi DB rollback) hoặc mất sự kiện (khi app sập sau commit). Trong ShopFlow, ba dịch vụ có trạng thái nghiệp vụ là <code>order-service</code>, <code>inventory-service</code> và <code>payment-service</code> không bao giờ bắn sự kiện miền trực tiếp lên Kafka từ hàm xử lý. Chúng chèn một dòng vào bảng <code>outbox_events</code> ngay trong cùng transaction PostgreSQL, rồi Debezium đọc từ nhật ký WAL (Write-Ahead Log — nhật ký ghi trước) đẩy sang Kafka:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Cửa API</span><span class="lz-t">Kiểm Idempotency-Key</span><span class="lz-d"><code>POST /orders</code> tra <code>idempotency_keys</code> ngay trong <code>BEGIN</code>. Nếu khoá đã tồn tại, trả về đúng <code>orderId</code> cũ và phát 0 sự kiện mới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Ghi ACID</span><span class="lz-t">Chèn đơn + outbox</span><span class="lz-d">Chèn vào <code>orders(PENDING)</code>, <code>idempotency_keys</code> và <code>outbox_events</code> (có thể <code>DELETE</code> ngay dòng outbox trong cùng TX để bảng giữ 0 dòng sống trong khi WAL vẫn ghi đủ <code>INSERT</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · WAL</span><span class="lz-t">Logical decoding PostgreSQL</span><span class="lz-d">Chỉ các giao dịch đã <strong>COMMIT</strong> mới hiện ra trên replication slot (plugin <code>pgoutput</code>). Giao dịch <code>ROLLBACK</code> phát ra đúng 0 bản ghi CDC.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · SMT</span><span class="lz-t">OutboxEventRouter</span><span class="lz-d">Debezium tự bỏ qua <code>DELETE</code>/<code>UPDATE</code>, định tuyến theo <code>aggregatetype</code> vào <code>shopflow.order.events.v1</code>, đặt key = <code>aggregateid</code> (<code>orderId</code>) và gắn header truy vết.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Kafka</span><span class="lz-t">Bản ghi sạch xuyên ngôn ngữ</span><span class="lz-d">Nhờ <code>table.expand.json.payload=true</code>, cả Java lẫn Node.js nhận thẳng JSON sạch thay vì phong bì CDC lồng nhiều tầng.</span></div>
</div>

<p><strong>Chạy thử Demo 1 (đo trên máy soạn: macOS arm64, Node v26.8.1 — máy bạn có thể khác đôi chút):</strong> chương trình dùng công cụ SQLite ACID tích hợp sẵn trong Node (<code>node:sqlite</code>) để chạy giao dịch SQL thật (<code>BEGIN</code> / <code>COMMIT</code> / <code>ROLLBACK</code>, <code>PRIMARY KEY</code>, <code>CHECK</code>) kết hợp mô phỏng luồng logical decoding WAL và bộ định tuyến Debezium <code>OutboxEventRouter</code>. Nó kiểm chứng 4 tính chất cốt lõi: chống tạo đơn trùng qua <code>Idempotency-Key</code>, <code>0</code> sự kiện ma khi <code>ROLLBACK</code>, <code>0</code> rò rỉ khi sửa bảng nội bộ <code>orders</code>, và định tuyến giữ thứ tự theo <code>aggregateid</code>:</p>
<pre><code class="language-bash">node chay/kafka-11-2-xay-dung/01-mo-phong-outbox-cdc-shopflow.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: Node v26.8.1 (SQLite ACID + mô phỏng CDC) | KEEP_OUTBOX=0 | KEY_FIELD=aggregateid | EXPAND_JSON=1

=== [1] POST /orders TRÙNG Idempotency-Key + OUTBOX TRONG CÙNG TRANSACTION ===
Lần 1: idempotentHit=false, orderId=ORD-1001 | Lần 2: idempotentHit=true, trả lại orderId=ORD-1001
Bảng orders=1 dòng | outbox_events dòng sống=0
Luồng CDC -&gt; outbox INSERT=1, outbox DELETE=1 (router tự bỏ qua DELETE)

=== [2] GIAO DỊCH ROLLBACK -&gt; 0 BẢN GHI CDC (SO VỚI DUAL-WRITE BẮN SỰ KIỆN MA) ===
Lỗi kích hoạt ROLLBACK: CHECK constraint failed: total_vnd &gt; 0
Dual-write ngây thơ -&gt; sự kiện ma đã lọt lên Kafka=1
Outbox CDC -&gt; orders(ORD-1002)=0 | bản ghi CDC phát ra=0 (0 sự kiện ma!)

=== [3] SỬA BẢNG NỘI BỘ orders KHÔNG RÒ QUA PUBLICATION OUTBOX ===
Đã chạy ALTER TABLE + UPDATE trên orders | Bản ghi lọt qua publication chỉ chứa outbox_events=0

=== [4] DEBEZIUM OutboxEventRouter SMT &amp; KIỂM TRA 2 LỖI CẤU HÌNH ===
Topic đích : shopflow.order.events.v1 | Key (aggregateid)=ORD-1001
Headers    : event-id=evt-1001 | event-type=OrderCreated | corr=corr-ORD-1001
Value      : typeof=object | kích thước=170 bytes (gọn hơn CDC raw 597 bytes)
Phân bố 3 sự kiện của ORD-1001 với KEY_FIELD=aggregateid: partitions=[5, 5, 5] -&gt; số partition khác nhau=1 (GIỮ THỨ TỰ)</div>

<p>Hãy đọc kỹ từng dòng kết quả thật ở trên: gửi 2 lần <code>POST /orders</code> cùng <code>idem-ord-1001</code> chỉ tạo đúng <code>1</code> đơn hàng và <code>1</code> bản ghi <code>INSERT</code> trên luồng CDC; mẹo <code>DELETE</code> ngay sau <code>INSERT</code> giữ bảng <code>outbox_events</code> còn <code>0</code> dòng sống trong khi router tự lọc bỏ thao tác xoá; giao dịch <code>ORD-1002</code> gặp lỗi <code>CHECK</code> và <code>ROLLBACK</code> phát ra đúng <code>0</code> sự kiện (so với <code>1</code> sự kiện ma nếu viết kiểu dual-write); còn <code>OutboxEventRouter</code> cắt gọn payload từ <code>597 bytes</code> xuống <code>170 bytes</code> và giữ cả 3 sự kiện của <code>ORD-1001</code> trên đúng 1 partition (<code>[5, 5, 5]</code> — lưu ý mô phỏng dùng hàm băm FNV cục bộ chứ không phải <code>murmur2</code> của Java client, nên điểm cốt lõi là tính chất <em>cùng key → cùng partition</em>, không khẳng định số thứ tự partition cụ thể trên Kafka thật).</p>

<p>Dưới đây là mã DDL PostgreSQL thật (nối tiếp <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) và cấu hình JSON cho Debezium Kafka Connect của <code>order-service</code>. <em>(Hai đoạn này không chạy trong bài — cần PostgreSQL bật <code>wal_level=logical</code> và Kafka Connect + Debezium dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>; hành vi nguyên tử và định tuyến tương đương đã chạy ở Demo 1 phía trên.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- order-service/db/migration/V1__init_orders_outbox.sql (PostgreSQL 14+)</span>
CREATE TABLE orders (
  order_id    TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED')),
  total_vnd   BIGINT NOT NULL CHECK (total_vnd &gt; 0),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE idempotency_keys (
  idem_key    TEXT PRIMARY KEY,
  order_id    TEXT NOT NULL REFERENCES orders(order_id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE processed_events (
  consumer_group TEXT NOT NULL,
  event_id       TEXT NOT NULL,
  processed_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (consumer_group, event_id)
);

CREATE TABLE outbox_events (
  id             UUID PRIMARY KEY,
  aggregatetype  TEXT NOT NULL CHECK (aggregatetype IN ('order')),
  aggregateid    TEXT NOT NULL,
  type           TEXT NOT NULL,
  payload        JSONB NOT NULL,
  correlation_id TEXT NOT NULL,
  causation_id   TEXT NOT NULL,
  traceparent    TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

<span class="tok-comment">-- Chỉ xuất bản outbox_events để mọi lần đổi cột ở bảng nội bộ orders không bao giờ rò sang Kafka</span>
CREATE PUBLICATION shopflow_outbox_pub FOR TABLE outbox_events;</code></pre>

<pre><code class="language-json">{
  "name": "shopflow-order-outbox-connector",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "plugin.name": "pgoutput",
    "database.hostname": "postgres-order",
    "database.port": "5432",
    "database.user": "&#36;{file:/secrets/debezium.properties:db_user}",
    "database.password": "&#36;{file:/secrets/debezium.properties:db_pass}",
    "database.dbname": "shopflow_orders",
    "topic.prefix": "shopflow_order_cdc",
    "publication.name": "shopflow_outbox_pub",
    "publication.autocreate.mode": "disabled",
    "slot.name": "shopflow_order_outbox_slot",
    "table.include.list": "public.outbox_events",
    "tombstones.on.delete": "false",
    "transforms": "outbox",
    "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter",
    "transforms.outbox.route.by.field": "aggregatetype",
    "transforms.outbox.route.topic.replacement": "shopflow.&#36;{routedByValue}.events.v1",
    "transforms.outbox.table.field.event.id": "id",
    "transforms.outbox.table.field.event.key": "aggregateid",
    "transforms.outbox.table.field.event.type": "type",
    "transforms.outbox.table.field.event.payload": "payload",
    "transforms.outbox.table.expand.json.payload": "true",
    "transforms.outbox.table.fields.additional.placement": "id:header:event-id,type:header:event-type,correlation_id:header:correlation-id,causation_id:header:causation-id,traceparent:header:traceparent",
    "key.converter": "org.apache.kafka.connect.storage.StringConverter",
    "value.converter": "org.apache.kafka.connect.json.JsonConverter",
    "value.converter.schemas.enable": "false"
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cấu hình nhầm <code>table.field.event.key</code> thành <code>id</code> (UUID outbox), thiếu <code>id:header:event-id</code>, hoặc quên <code>table.expand.json.payload=true</code>.</strong> Mỗi dòng outbox đều có một UUID ngẫu nhiên mới ở cột <code>id</code>. Nếu bạn lỡ dùng <code>id</code> làm Kafka key thay vì <code>aggregateid</code> (<code>orderId</code>), thì <code>OrderCreated</code> và <code>OrderCancelled</code> của cùng một đơn sẽ văng vào các partition khác nhau và đến nơi đảo thứ tự (bạn sẽ tự tay tái hiện lỗi này ở Bước 1 phần Thực hành với <code>KEY_FIELD=id</code>). Thứ hai, mặc định <code>OutboxEventRouter</code> xuất cột <code>table.field.event.id</code> vào header tên <code>id</code> (như ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) chứ không phải <code>event-id</code> — nếu thiếu <code>id:header:event-id</code> trong <code>table.fields.additional.placement</code>, Spring (<code>@Header("event-id")</code>) sẽ báo thiếu header còn Node.js đọc ra chuỗi rỗng <code>""</code> khiến bảng <code>processed_events</code> chặn nhầm toàn bộ sự kiện sau sự kiện đầu tiên! Thứ ba, bỏ quên <code>table.expand.json.payload=true</code> làm cột JSONB biến thành chuỗi thoát ký tự (<code>typeof=string</code>), khiến mọi consumer Java/Node.js phải gọi <code>JSON.parse</code> hai lần mới đọc được.</p></div>

<h3>3. Dựng hai dịch vụ Spring Boot: order-service và payment-service</h3>
<p>Áp dụng trực tiếp <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1 (Spring for Apache Kafka)</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2 (Xử lý lỗi và thử lại trong Spring)</a>, ta dựng hai dịch vụ Java 21 / Spring Boot. Có hai quy tắc sống còn để Java và Node.js nói chuyện mượt qua Kafka: (1) tắt header <code>__TypeId__</code> đặc thù của Java bằng <code>spring.json.add.type.headers=false</code> và <code>spring.json.use.type.headers=false</code> để Spring đọc được bản ghi JSON phát từ Node.js, và (2) tắt <code>enable-auto-commit</code>, chỉ xác nhận (<code>ack.acknowledge()</code>) sau khi giao dịch PostgreSQL cục bộ đã xong. <em>(Các khối YAML và Java dưới đây viết cho Spring Boot 3.x / Spring Kafka 3.x — từ Spring Kafka 4.0, <code>JsonSerializer</code>/<code>JsonDeserializer</code> được đánh dấu deprecated và thay bằng <code>JacksonJsonSerializer</code>/<code>JacksonJsonDeserializer</code>. Các đoạn này không chạy trong bài vì máy soạn không cài broker Kafka hay thư viện Spring; hành vi Saga và chống trùng tương đương đã chạy thật ở Demo 1 và Demo 3.)</em></p>

<p><strong>1) Cấu hình Spring Kafka (<code>payment-service</code> dùng <code>JsonDeserializer</code> có kiểu tường minh, còn <code>order-service</code> ghi đè value delegate thành <code>StringDeserializer</code> vì đọc nhiều kiểu sự kiện bằng <code>ObjectMapper.readTree()</code>):</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># payment-service/src/main/resources/application.yml</span>
spring:
  kafka:
    bootstrap-servers: &#36;{KAFKA_BOOTSTRAP_SERVERS:localhost:9092}
    producer:
      acks: all
      retries: 2147483647
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.springframework.kafka.support.serializer.JsonSerializer
      properties:
        enable.idempotence: true
        delivery.timeout.ms: 120000
        linger.ms: 5
        spring.json.add.type.headers: false
    consumer:
      group-id: cg.payment.checkout
      auto-offset-reset: earliest
      enable-auto-commit: false
      key-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        spring.deserializer.key.delegate.class: org.apache.kafka.common.serialization.StringDeserializer
        spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JsonDeserializer
        spring.json.use.type.headers: false
        spring.json.value.default.type: com.shopflow.payment.InventoryEventPayload
        spring.json.trusted.packages: "com.shopflow.*"
    listener:
      ack-mode: manual_immediate
      concurrency: 3

<span class="tok-comment"># order-service/src/main/resources/application.yml (ghi đè khối consumer)</span>
<span class="tok-comment"># OrderSagaListener nhận ConsumerRecord&lt;String, String&gt; từ hai topic nên BẮT BUỘC đặt StringDeserializer</span>
<span class="tok-comment"># và bỏ spring.json.value.default.type (nếu không JsonDeserializer trả về POJO -&gt; ClassCastException).</span>
spring:
  kafka:
    consumer:
      group-id: cg.order.saga-coordinator
      auto-offset-reset: earliest
      enable-auto-commit: false
      key-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        spring.deserializer.key.delegate.class: org.apache.kafka.common.serialization.StringDeserializer
        spring.deserializer.value.delegate.class: org.apache.kafka.common.serialization.StringDeserializer
    listener:
      ack-mode: manual_immediate
      concurrency: 3</code></pre>

<p><strong>2) <code>order-service</code> — Tạo đơn nguyên tử có Idempotency-Key + Outbox, cùng <code>OrderSagaListener</code> uỷ quyền sang bean <code>@Transactional</code> riêng để chỉ <code>ack.acknowledge()</code> <em>sau khi</em> PostgreSQL đã commit:</strong></p>
<pre><code class="language-java"><span class="tok-comment">// order-service: OrderService.java — không gọi thẳng KafkaTemplate; Debezium tự đọc outbox_events</span>
@Service
public class OrderService {
    private final JdbcClient db;
    private final ObjectMapper json;

    public OrderService(JdbcClient db, ObjectMapper json) {
        this.db = db;
        this.json = json;
    }

    @Transactional
    public String createOrder(String idemKey, CreateOrderRequest req, String traceparent) throws Exception {
        var existing = db.sql("SELECT order_id FROM idempotency_keys WHERE idem_key = :k")
            .param("k", idemKey).query(String.class).optional();
        if (existing.isPresent()) {
            return existing.get();
        }

        String orderId = "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        UUID eventId = UUID.randomUUID();
        String corrId = "corr-" + orderId;

        db.sql("INSERT INTO orders (order_id, customer_id, status, total_vnd) VALUES (:id, :cid, 'PENDING', :total)")
            .param("id", orderId).param("cid", req.customerId()).param("total", req.totalVnd()).update();
        db.sql("INSERT INTO idempotency_keys (idem_key, order_id) VALUES (:k, :id)")
            .param("k", idemKey).param("id", orderId).update();

        String payload = json.writeValueAsString(Map.of(
            "occurredAt", Instant.now().toString(),
            "data", Map.of("orderId", orderId, "customerId", req.customerId(), "items", req.items(), "totalVnd", req.totalVnd())
        ));
        db.sql("""
            INSERT INTO outbox_events (id, aggregatetype, aggregateid, type, payload, correlation_id, causation_id, traceparent)
            VALUES (:eid, 'order', :oid, 'OrderCreated', CAST(:p AS jsonb), :corr, :cause, :tp)
            """)
            .param("eid", eventId).param("oid", orderId).param("p", payload)
            .param("corr", corrId).param("cause", "req-" + idemKey).param("tp", traceparent).update();

        <span class="tok-comment">// Mẹo Bài 7.3: xoá ngay trong cùng TX để bảng outbox_events luôn 0 dòng sống mà WAL vẫn ghi đủ INSERT</span>
        db.sql("DELETE FROM outbox_events WHERE id = :eid").param("eid", eventId).update();
        return orderId;
    }
}

<span class="tok-comment">// order-service: OrderSagaService.java — bean @Transactional riêng để PostgreSQL COMMIT xong hẳn trước khi ack</span>
@Service
public class OrderSagaService {
    private final JdbcClient db;
    private final ObjectMapper json;

    public OrderSagaService(JdbcClient db, ObjectMapper json) {
        this.db = db;
        this.json = json;
    }

    @Transactional
    public void handleSagaEvent(String eventId, String eventType, String rawPayload, String correlationId, String traceparent) throws Exception {
        int inserted = db.sql("""
            INSERT INTO processed_events (consumer_group, event_id)
            VALUES ('cg.order.saga-coordinator', :eid) ON CONFLICT DO NOTHING
            """).param("eid", eventId).update();
        if (inserted == 0) {
            return;
        }

        JsonNode data = json.readTree(rawPayload).path("data");
        String orderId = data.path("orderId").asText();

        if ("PaymentCaptured".equals(eventType)) {
            int updated = db.sql("UPDATE orders SET status = 'CONFIRMED' WHERE order_id = :id AND status = 'PENDING'")
                .param("id", orderId).update();
            if (updated == 1) writeOrderOutbox(orderId, "OrderConfirmed", data, correlationId, eventId, traceparent);
        } else if ("InventoryRejected".equals(eventType) || "PaymentFailed".equals(eventType)) {
            int updated = db.sql("UPDATE orders SET status = 'CANCELLED' WHERE order_id = :id AND status = 'PENDING'")
                .param("id", orderId).update();
            if (updated == 1) writeOrderOutbox(orderId, "OrderCancelled", data, correlationId, eventId, traceparent);
        }
    }

    private void writeOrderOutbox(String orderId, String type, JsonNode data, String corr, String cause, String tp) throws Exception {
        UUID outId = UUID.randomUUID();
        String payload = json.writeValueAsString(Map.of("occurredAt", Instant.now().toString(), "data", data));
        db.sql("""
            INSERT INTO outbox_events (id, aggregatetype, aggregateid, type, payload, correlation_id, causation_id, traceparent)
            VALUES (:eid, 'order', :oid, :t, CAST(:p AS jsonb), :corr, :cause, :tp)
            """).param("eid", outId).param("oid", orderId).param("t", type)
            .param("p", payload).param("corr", corr).param("cause", cause).param("tp", tp).update();
        db.sql("DELETE FROM outbox_events WHERE id = :eid").param("eid", outId).update();
    }
}

<span class="tok-comment">// order-service: OrderSagaListener.java — KHÔNG gắn @Transactional ở đây; chỉ gọi ack.acknowledge() SAU KHI DB COMMIT</span>
@Component
public class OrderSagaListener {
    private final OrderSagaService sagaService;

    public OrderSagaListener(OrderSagaService sagaService) {
        this.sagaService = sagaService;
    }

    @KafkaListener(topics = {"shopflow.inventory.events.v1", "shopflow.payment.events.v1"}, groupId = "cg.order.saga-coordinator")
    public void onSagaEvent(
            ConsumerRecord&lt;String, String&gt; record,
            @Header("event-id") String eventId,
            @Header("event-type") String eventType,
            @Header("correlation-id") String correlationId,
            @Header(name = "traceparent", defaultValue = "") String traceparent,
            Acknowledgment ack) throws Exception {

        sagaService.handleSagaEvent(eventId, eventType, record.value(), correlationId, traceparent);
        <span class="tok-comment">// Proxy @Transactional trên OrderSagaService đã COMMIT PostgreSQL xong trước khi chạy tới dòng này</span>
        ack.acknowledge();
    }
}</code></pre>

<p>Chú ý vì sao <code>OrderSagaListener</code> phải tách thao tác CSDL sang một bean <code>@Service</code> riêng (<code>OrderSagaService</code>) thay vì gắn <code>@Transactional</code> trực tiếp lên <code>onSagaEvent</code>: proxy <code>@Transactional</code> của Spring chỉ chạy <code>COMMIT</code> PostgreSQL <em>sau khi</em> hàm trả về. Nếu gọi <code>ack.acknowledge()</code> (với <code>ack-mode: manual_immediate</code>) ngay bên trong hàm <code>@Transactional</code>, offset Kafka đã bị commit <em>trước</em> khi PostgreSQL <code>COMMIT</code> — lỡ bước <code>COMMIT</code> gặp lỗi là bản ghi mất âm thầm vĩnh viễn. Tách sang bean riêng bảo đảm CSDL commit xong rồi mới xác nhận offset.</p>

<p><strong>3) <code>payment-service</code> — Kiểm tra hạn giữ kho (<code>expiresAt</code>), thu tiền idempotent, nhánh thẻ từ chối ghi <code>PaymentFailed</code> outbox và tách lỗi kỹ thuật sang retry/DLT (<code>shopflow.payment.dlt.v1</code>):</strong></p>
<pre><code class="language-java"><span class="tok-comment">// payment-service: PaymentKafkaConfig.java — đẩy poison pill &amp; lỗi kỹ thuật hết lượt retry sang shopflow.payment.dlt.v1</span>
@Configuration
public class PaymentKafkaConfig {
    @Bean
    public CommonErrorHandler kafkaErrorHandler(KafkaTemplate&lt;Object, Object&gt; template) {
        var recoverer = new DeadLetterPublishingRecoverer(template,
            (rec, ex) -&gt; new TopicPartition("shopflow.payment.dlt.v1", rec.partition()));
        var handler = new DefaultErrorHandler(recoverer, new FixedBackOff(1000L, 2L));
        handler.addNotRetryableExceptions(DeserializationException.class, IllegalArgumentException.class);
        return handler;
    }
}

<span class="tok-comment">// payment-service: PaymentRecorderService.java — giao dịch ACID ngắn cho cả PaymentCaptured và PaymentFailed</span>
@Service
public class PaymentRecorderService {
    private final JdbcClient db;
    private final ObjectMapper json;

    public PaymentRecorderService(JdbcClient db, ObjectMapper json) {
        this.db = db;
        this.json = json;
    }

    @Transactional
    public void recordPaymentCaptured(String eventId, String orderId, long totalVnd, String receiptId, String corrId, String tp) throws Exception {
        if (!claimProcessedEvent(eventId)) return;
        int inserted = db.sql("INSERT INTO payments (order_id, amount_vnd, status, gateway_receipt_id) VALUES (:oid, :amt, 'CAPTURED', :rid) ON CONFLICT (order_id) DO NOTHING")
            .param("oid", orderId).param("amt", totalVnd).param("rid", receiptId).update();
        if (inserted == 1) {
            writePaymentOutbox(orderId, "PaymentCaptured", Map.of("orderId", orderId, "amountVnd", totalVnd, "receiptId", receiptId), corrId, eventId, tp);
        }
    }

    @Transactional
    public void recordPaymentFailed(String eventId, String orderId, String reason, String corrId, String tp) throws Exception {
        if (!claimProcessedEvent(eventId)) return;
        int inserted = db.sql("INSERT INTO payments (order_id, amount_vnd, status, failure_reason) VALUES (:oid, 0, 'FAILED', :reason) ON CONFLICT (order_id) DO NOTHING")
            .param("oid", orderId).param("reason", reason).update();
        if (inserted == 1) {
            writePaymentOutbox(orderId, "PaymentFailed", Map.of("orderId", orderId, "reason", reason), corrId, eventId, tp);
        }
    }

    private boolean claimProcessedEvent(String eventId) {
        return db.sql("INSERT INTO processed_events (consumer_group, event_id) VALUES ('cg.payment.checkout', :eid) ON CONFLICT DO NOTHING")
            .param("eid", eventId).update() == 1;
    }

    private void writePaymentOutbox(String orderId, String type, Map&lt;String, Object&gt; data, String corr, String cause, String tp) throws Exception {
        UUID outId = UUID.randomUUID();
        String payload = json.writeValueAsString(Map.of("occurredAt", Instant.now().toString(), "data", data));
        db.sql("""
            INSERT INTO outbox_events (id, aggregatetype, aggregateid, type, payload, correlation_id, causation_id, traceparent)
            VALUES (:eid, 'payment', :oid, :t, CAST(:p AS jsonb), :corr, :cause, :tp)
            """).param("eid", outId).param("oid", orderId).param("t", type)
            .param("p", payload).param("corr", corr).param("cause", cause).param("tp", tp).update();
        db.sql("DELETE FROM outbox_events WHERE id = :eid").param("eid", outId).update();
    }
}

<span class="tok-comment">// payment-service: PaymentConsumer.java — kiểm expiresAt TTL, bắt thẻ từ chối ghi PaymentFailed, không bao giờ thu tiền đúp</span>
@Component
public class PaymentConsumer {
    private final JdbcClient db;
    private final PaymentGatewayClient gateway;
    private final PaymentRecorderService recorder;

    public PaymentConsumer(JdbcClient db, PaymentGatewayClient gateway, PaymentRecorderService recorder) {
        this.db = db;
        this.gateway = gateway;
        this.recorder = recorder;
    }

    @KafkaListener(topics = "shopflow.inventory.events.v1", groupId = "cg.payment.checkout")
    public void onInventoryEvent(
            ConsumerRecord&lt;String, InventoryEventPayload&gt; record,
            @Header("event-id") String eventId,
            @Header("event-type") String eventType,
            @Header("correlation-id") String corrId,
            @Header(name = "traceparent", defaultValue = "") String tp,
            Acknowledgment ack) throws Exception {

        if (!"InventoryReserved".equals(eventType)) {
            ack.acknowledge();
            return;
        }
        var data = record.value().data();
        <span class="tok-comment">// Bước 1: kiểm payments(order_id UNIQUE) TRƯỚC khi gọi cổng thanh toán bên ngoài</span>
        boolean alreadyHandled = db.sql("SELECT count(*) FROM payments WHERE order_id = :oid")
            .param("oid", data.orderId()).query(Integer.class).single() &gt; 0;
        if (alreadyHandled) {
            ack.acknowledge();
            return;
        }
        <span class="tok-comment">// Bước 2: quy tắc bắt buộc từ Bài 11.1 — nếu quá hạn giữ kho (now &gt;= expiresAt), bỏ qua thu tiền và phát PaymentFailed</span>
        if (!Instant.now().isBefore(data.expiresAt())) {
            recorder.recordPaymentFailed(eventId, data.orderId(), "RESERVATION_EXPIRED", corrId, tp);
            ack.acknowledge();
            return;
        }
        <span class="tok-comment">// Bước 3: gọi cổng thanh toán NGOÀI transaction DB, truyền khoá idempotent tất định theo orderId</span>
        try {
            var charge = gateway.charge(data.orderId(), data.totalVnd(), "shopflow-pay-" + data.orderId());
            recorder.recordPaymentCaptured(eventId, data.orderId(), data.totalVnd(), charge.receiptId(), corrId, tp);
        } catch (CardDeclinedException declined) {
            <span class="tok-comment">// Lỗi nghiệp vụ từ chối thẻ -&gt; KHÔNG retry; ghi PaymentFailed vào outbox để kích hoạt Saga bù trừ (OrderCancelled -&gt; InventoryReleased)</span>
            recorder.recordPaymentFailed(eventId, data.orderId(), declined.reasonCode(), corrId, tp);
        }
        <span class="tok-comment">// Lỗi kỹ thuật tạm thời (5xx / timeout mạng) để văng ra DefaultErrorHandler -&gt; retry -&gt; shopflow.payment.dlt.v1</span>
        ack.acknowledge();
    }
}</code></pre>

<p>Chú ý ba chốt kinh nghiệm đắt giá phối hợp cùng nhau trong <code>PaymentConsumer</code>: (1) <strong>tuyệt đối không mở transaction PostgreSQL rồi ôm nó chờ lời gọi HTTP sang cổng thanh toán bên ngoài</strong> — kiểm tra trùng cục bộ trước, gọi cổng với khoá tất định (<code>"shopflow-pay-" + orderId</code>), rồi chốt DB qua bean <code>@Transactional</code> riêng <code>PaymentRecorderService</code> trước khi gọi <code>ack.acknowledge()</code>; (2) <strong>kiểm tra bắt buộc hạn giữ kho 15 phút (<code>now &lt; expiresAt</code>)</strong> đã quy định ở Bài 11.1 để sau sự cố treo dịch vụ không thu tiền oan cho suất hàng đã hết hạn; và (3) <strong>tách rạch ròi lỗi nghiệp vụ từ chối thẻ với lỗi kỹ thuật tạm thời</strong> — thẻ bị từ chối (<code>CardDeclinedException</code>) ghi ngay <code>PaymentFailed</code> vào <code>outbox_events</code> để chạy nhánh Saga bù trừ ở Mục 5, còn lỗi timeout/5xx mới để <code>DefaultErrorHandler</code> thử lại rồi đẩy DLT.</p>

<h3>4. Dựng hai dịch vụ Node.js TypeScript: inventory-service và notification-service</h3>
<p><code>inventory-service</code> là nơi giữ những bất biến khó chịu nhất của ShopFlow: dưới cơ chế giao ít nhất một lần (at-least-once), <code>OrderCreated</code> có thể tới nhiều lần, <code>OrderCancelled</code> có thể tới nhiều lần, hai đơn đồng thời có thể mua trùng cặp SKU theo thứ tự ngược nhau (nguy cơ deadlock), và trong những nhánh retry đặc biệt thì <code>OrderCancelled</code> thậm chí có thể đến <em>trước</em> cả <code>OrderCreated</code>.</p>

<p><strong>Chạy thử Demo 2 (đo trên máy soạn: macOS arm64, Node v26.8.1):</strong> chương trình chạy giao dịch SQL ACID thật trong <code>node:sqlite</code> để đối chiếu trực diện Consumer ngây thơ với Consumer chuẩn ShopFlow qua 5 ca lỗi kinh điển (trùng 3 lần khi giữ kho, trùng 3 lần + thêm 1 <code>event-id</code> lạ khi hoàn kho, đảo thứ tự huỷ trước khi tạo, sập giữa transaction gây rollback, và sắp xếp thứ tự khoá nhiều SKU):</p>
<pre><code class="language-bash">node chay/kafka-11-2-xay-dung/02-mo-phong-idempotent-consumer-kho.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: Node v26.8.1 (SQLite ACID) | INITIAL_STOCK=10 | DUP_REPLAYS=3

=== PHẦN A: CONSUMER NGÂY THƠ (KHÔNG processed_events, KHÔNG CHỐT TRẠNG THÁI) ===
1) OrderCreated trùng 3 lần -&gt; trừ kho 3 lần (tồn tụt 10 -&gt; 4, mất oan 4 món)
2) 1 đơn giữ 2 rồi OrderCancelled trùng 3 lần -&gt; tồn thành 14 (đúng=10, đẻ ra +4 hàng ảo!)

=== PHẦN B: CONSUMER CHUẨN SHOPFLOW (processed_events + UPDATE NGUYÊN TỬ + OUTBOX CÙNG TX) ===
B1) OrderCreated(ORD-301, qty=3) giao 3 lần -&gt; tồn=7 (đúng=7) | outbox InventoryReserved=1
B2) OrderCancelled(ORD-301) giao 3 lần + 1 event-id lạ (ALREADY_RELEASED) -&gt; tồn=10 (đúng=10) | hoàn kho kép=0 | outbox InventoryReleased=1
B3) Đảo thứ tự ORD-302 (Cancelled trước Created) -&gt; status=CANCELLED_BEFORE_RESERVE | tồn=10 (không bị giam 4 món!) | outbox=InventoryRejected
B4) Crash giữa TX ORD-303 (rollback=true) -&gt; tồn=10 (đúng=10) | processed_events(evt-ord-303)=0
B5) Sắp xếp khoá nhiều SKU: Đơn A=[SKU-KEY-01 -&gt; SKU-MOU-02] | Đơn B=[SKU-KEY-01 -&gt; SKU-MOU-02] -&gt; cùng thứ tự=true (triệt tiêu deadlock)
Tổng kết SKU-SAFE: tồn cuối=10, đúng kỳ vọng=10, sai lệch=0</div>

<p>Để ý Ca B2 và Ca B3: ngay cả khi có thêm một bản ghi <code>OrderCancelled</code> mang <code>event-id</code> hoàn toàn mới (<code>evt-can-301-extra-id</code>) lọt qua bảng <code>processed_events</code>, chốt trạng thái nghiệp vụ (<code>status === 'RESERVED'</code>) vẫn chặn đứng hoàn kho lần hai (<code>ALREADY_RELEASED</code>, <code>hoàn kho kép=0</code>). Còn ở Ca B3, khi <code>OrderCancelled(ORD-302)</code> tới <em>trước</em> <code>OrderCreated(ORD-302)</code>, việc cắm cờ <code>CANCELLED_BEFORE_RESERVE</code> giúp <code>OrderCreated</code> tới trễ tự từ chối thay vì giam 4 món hàng mãi mãi.</p>

<p>Dưới đây là mã nguồn thật của hai dịch vụ Node.js TypeScript dùng KafkaJS, áp trọn bộ chốt an toàn ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a> (<code>eachBatch</code> commit thủ công, <code>heartbeat()</code>, <code>isRunning()</code>/<code>isStale()</code>, tắt êm <code>SIGTERM</code> và kiểm dữ liệu lúc chạy). Trước khi chọn thư viện cho dự án production thật, hãy kiểm tra mức độ bảo trì hiện tại của <a href="https://github.com/tulios/kafkajs" target="_blank" rel="noopener">KafkaJS</a> trên GitHub/npm hoặc cân nhắc <code>@confluentinc/kafka-javascript</code>. <em>(Hai đoạn mã này không chạy trong bài — cần broker Kafka dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>, PostgreSQL và gói <code>kafkajs</code>; hành vi giao dịch SQL, thử lại và hộp cát tương đương đã chạy ở Demo 2 và Demo 3.)</em></p>

<p><strong>1) <code>inventory-service/src/worker.ts</code> — Consumer <code>eachBatch</code> idempotent có <code>SAVEPOINT</code>, DLT cho poison pill, hàm khởi chạy <code>consumer.run()</code> và tắt êm:</strong></p>
<pre><code class="language-typescript"><span class="tok-comment">// inventory-service/src/worker.ts — Node.js TypeScript + KafkaJS + PostgreSQL (pg)</span>
import { Kafka, EachBatchPayload, Partitioners } from 'kafkajs';
import { Pool } from 'pg';
import crypto from 'node:crypto';

const DLT_TOPIC = 'shopflow.inventory.dlt.v1';
const kafka = new Kafka({
  clientId: 'shopflow-inventory-service',
  brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
});
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const producer = kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner });
const consumer = kafka.consumer({ groupId: 'cg.inventory.reservation' });

function readHeader(headers: Record&lt;string, Buffer | string | undefined&gt; | undefined, name: string): string {
  const raw = headers?.[name];
  if (Buffer.isBuffer(raw)) return raw.toString('utf8');
  return typeof raw === 'string' ? raw : '';
}

async function processOrderBatch({ batch, resolveOffset, heartbeat, commitOffsetsIfNecessary, isRunning, isStale }: EachBatchPayload) {
  for (const message of batch.messages) {
    if (!isRunning() || isStale()) break;
    if (!message.value) {
      resolveOffset(message.offset);
      continue;
    }

    const headers = (message.headers || {}) as Record&lt;string, Buffer | string | undefined&gt;;
    const eventId = readHeader(headers, 'event-id');
    const eventType = readHeader(headers, 'event-type');
    const corrId = readHeader(headers, 'correlation-id');
    const traceparent = readHeader(headers, 'traceparent');

    let data: { orderId: string; items?: Array&lt;{ sku: string; qty: number }&gt;; totalVnd?: number; reason?: string };
    try {
      const envelope = JSON.parse(message.value.toString('utf8'));
      data = envelope?.data;
      if (!eventId || !data?.orderId) throw new Error('Missing event-id or data.orderId');
    } catch (parseErr) {
      <span class="tok-comment">// Bản ghi độc (poison pill) -&gt; đẩy thẳng shopflow.inventory.dlt.v1 để không kẹt partition</span>
      await producer.send({
        topic: DLT_TOPIC,
        acks: -1,
        messages: [{ key: message.key, value: message.value, headers: { ...headers, 'dlt-reason': String(parseErr) } }],
      });
      resolveOffset(message.offset);
      await commitOffsetsIfNecessary();
      await heartbeat();
      continue;
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const dedup = await client.query(
        'INSERT INTO processed_events (consumer_group, event_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        ['cg.inventory.reservation', eventId]
      );
      if (dedup.rowCount === 0) {
        await client.query('COMMIT');
        resolveOffset(message.offset);
        await commitOffsetsIfNecessary();
        continue;
      }

      if (eventType === 'OrderCreated') {
        const prior = await client.query('SELECT status FROM stock_reservations WHERE order_id = $1 FOR UPDATE', [data.orderId]);
        if (prior.rows[0]?.status === 'CANCELLED_BEFORE_RESERVE') {
          await insertOutbox(client, data.orderId, 'InventoryRejected', { orderId: data.orderId, reason: 'ALREADY_CANCELLED' }, corrId, eventId, traceparent);
        } else {
          <span class="tok-comment">// Sắp xếp SKU tăng dần để các đơn đồng thời khoá dòng theo cùng 1 thứ tự (triệt tiêu deadlock)</span>
          const sortedItems = [...(data.items || [])].sort((a, b) =&gt; a.sku.localeCompare(b.sku));
          await client.query('SAVEPOINT sp_reserve');
          let allReserved = true;
          for (const item of sortedItems) {
            const upd = await client.query(
              'UPDATE sku_stock SET available = available - $1 WHERE sku = $2 AND available &gt;= $1',
              [item.qty, item.sku]
            );
            if (upd.rowCount !== 1) {
              allReserved = false;
              break;
            }
          }
          if (allReserved) {
            await client.query('RELEASE SAVEPOINT sp_reserve');
            const resRow = await client.query(
              'INSERT INTO stock_reservations (order_id, items_json, status, expires_at) VALUES ($1, $2, $3, now() + interval &#39;15 minutes&#39;) RETURNING expires_at',
              [data.orderId, JSON.stringify(sortedItems), 'RESERVED']
            );
            await insertOutbox(
              client,
              data.orderId,
              'InventoryReserved',
              { orderId: data.orderId, items: sortedItems, totalVnd: data.totalVnd, expiresAt: resRow.rows[0].expires_at.toISOString() },
              corrId,
              eventId,
              traceparent
            );
          } else {
            <span class="tok-comment">// Chỉ hoàn tác các SKU vừa trừ dở trong vòng lặp, giữ nguyên processed_events rồi ghi InventoryRejected và COMMIT sạch</span>
            await client.query('ROLLBACK TO SAVEPOINT sp_reserve');
            await insertOutbox(client, data.orderId, 'InventoryRejected', { orderId: data.orderId, reason: 'OUT_OF_STOCK' }, corrId, eventId, traceparent);
          }
        }
      } else if (eventType === 'OrderCancelled') {
        const res = await client.query('SELECT items_json, status FROM stock_reservations WHERE order_id = $1 FOR UPDATE', [data.orderId]);
        if (res.rowCount === 0) {
          await client.query('INSERT INTO stock_reservations (order_id, items_json, status) VALUES ($1, $2, $3)', [data.orderId, '[]', 'CANCELLED_BEFORE_RESERVE']);
        } else if (res.rows[0].status === 'RESERVED') {
          const items = JSON.parse(res.rows[0].items_json);
          for (const item of items) {
            await client.query('UPDATE sku_stock SET available = available + $1 WHERE sku = $2', [item.qty, item.sku]);
          }
          await client.query('UPDATE stock_reservations SET status = $1, updated_at = now() WHERE order_id = $2', ['RELEASED', data.orderId]);
          await insertOutbox(client, data.orderId, 'InventoryReleased', { orderId: data.orderId, reason: data.reason }, corrId, eventId, traceparent);
        }
      }

      await client.query('COMMIT');
      resolveOffset(message.offset);
      await commitOffsetsIfNecessary();
      await heartbeat();
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}

export async function startInventoryWorker() {
  await producer.connect();
  await consumer.connect();
  await consumer.subscribe({ topic: 'shopflow.order.events.v1', fromBeginning: false });
  await consumer.run({
    autoCommit: false,
    eachBatchAutoResolve: false,
    eachBatch: processOrderBatch,
  });
}

async function insertOutbox(client: any, orderId: string, type: string, data: unknown, corrId: string, causeId: string, tp: string) {
  const id = crypto.randomUUID();
  const payload = JSON.stringify({ occurredAt: new Date().toISOString(), data });
  await client.query(
    'INSERT INTO outbox_events (id, aggregatetype, aggregateid, type, payload, correlation_id, causation_id, traceparent) VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8)',
    [id, 'inventory', orderId, type, payload, corrId, causeId, tp]
  );
  await client.query('DELETE FROM outbox_events WHERE id = $1', [id]);
}

<span class="tok-comment">// Tắt êm (Bài 6.3 &amp; Deploy VPS 3.2): ngừng poll, commit offset đã xử lý xong rồi mới đóng producer &amp; DB</span>
let shuttingDown = false;
async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  const forceExit = setTimeout(() =&gt; process.exit(1), 8000);
  forceExit.unref();
  await consumer.disconnect();
  await producer.disconnect();
  await pool.end();
  process.exit(0);
}
process.on('SIGTERM', () =&gt; void shutdown('SIGTERM'));
process.on('SIGINT', () =&gt; void shutdown('SIGINT'));</code></pre>

<p><strong>2) <code>notification-service/src/mailer-worker.ts</code> — Trễ thật 5 giây trên retry topic (<code>retry-after</code> + <code>pause()</code>/<code>resume()</code>), <code>processed_events</code> + <code>notification_logs</code> đồng giao dịch, DLT và khoá <code>NOTIFY_SANDBOX</code>:</strong></p>
<pre><code class="language-typescript"><span class="tok-comment">// notification-service/src/mailer-worker.ts — Node.js TypeScript + KafkaJS</span>
import { Kafka, EachBatchPayload, Partitioners } from 'kafkajs';
import { Pool } from 'pg';

const RETRY_TOPIC = 'shopflow.notification.retry.5s.v1';
const DLT_TOPIC = 'shopflow.notification.dlt.v1';
const RETRY_DELAY_MS = 5000;
const NOTIFY_SANDBOX = process.env.NODE_ENV !== 'production' || process.env.NOTIFY_SANDBOX === 'true';

const kafka = new Kafka({ clientId: 'shopflow-notification-service', brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(',') });
const producer = kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner });
const consumer = kafka.consumer({ groupId: 'cg.notification.mailer' });
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

function readHeader(headers: Record&lt;string, Buffer | string | undefined&gt; | undefined, name: string): string {
  const raw = headers?.[name];
  if (Buffer.isBuffer(raw)) return raw.toString('utf8');
  return typeof raw === 'string' ? raw : '';
}

async function processNotificationBatch({ batch, resolveOffset, commitOffsetsIfNecessary, heartbeat, isRunning, isStale }: EachBatchPayload) {
  for (const message of batch.messages) {
    if (!isRunning() || isStale()) break;
    const headers = (message.headers || {}) as Record&lt;string, Buffer | string | undefined&gt;;

    <span class="tok-comment">// Chờ đủ 5 giây trên retry topic bằng pause/seek/resume mà không chặn các partition của shopflow.order.events.v1</span>
    if (batch.topic === RETRY_TOPIC) {
      const retryAfter = Number(readHeader(headers, 'retry-after') || '0');
      const waitMs = retryAfter - Date.now();
      if (waitMs &gt; 0) {
        consumer.pause([{ topic: batch.topic, partitions: [batch.partition] }]);
        consumer.seek({ topic: batch.topic, partition: batch.partition, offset: message.offset });
        const timer = setTimeout(() =&gt; consumer.resume([{ topic: batch.topic, partitions: [batch.partition] }]), waitMs);
        timer.unref();
        break;
      }
    }

    const eventId = readHeader(headers, 'event-id');
    const eventType = readHeader(headers, 'event-type');
    const attempt = Number(readHeader(headers, 'retry-attempt') || '0');

    if (eventType !== 'OrderConfirmed' &amp;&amp; eventType !== 'OrderCancelled') {
      resolveOffset(message.offset);
      await commitOffsetsIfNecessary();
      continue;
    }

    let payload: { data?: { orderId?: string } };
    try {
      payload = JSON.parse(message.value?.toString('utf8') || '');
      if (!eventId || !payload?.data?.orderId) throw new Error('Missing event-id or orderId');
    } catch (parseErr) {
      <span class="tok-comment">// Bản ghi độc (poison pill) -&gt; đẩy thẳng DLT, không làm kẹt partition</span>
      await producer.send({ topic: DLT_TOPIC, acks: -1, messages: [{ key: message.key, value: message.value, headers }] });
      resolveOffset(message.offset);
      await commitOffsetsIfNecessary();
      continue;
    }

    const orderId = payload.data.orderId;
    try {
      if (NOTIFY_SANDBOX) {
        <span class="tok-comment">// Chế độ hộp cát: gom processed_events + notification_logs vào ĐÚNG MỘT transaction PostgreSQL</span>
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          const dedup = await client.query(
            'INSERT INTO processed_events (consumer_group, event_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            ['cg.notification.mailer', eventId]
          );
          if (dedup.rowCount === 1) {
            await client.query(
              'INSERT INTO notification_logs (order_id, event_type, channel, mode) VALUES ($1, $2, $3, $4)',
              [orderId, eventType, 'email', 'SANDBOX']
            );
          }
          await client.query('COMMIT');
        } catch (dbErr) {
          await client.query('ROLLBACK');
          throw dbErr;
        } finally {
          client.release();
        }
      } else {
        <span class="tok-comment">// Chế độ production: kiểm trùng trước, gọi nhà cung cấp email kèm khoá idempotent, xong mới ghi processed_events + log cùng TX</span>
        const exists = await pool.query(
          'SELECT 1 FROM processed_events WHERE consumer_group = $1 AND event_id = $2',
          ['cg.notification.mailer', eventId]
        );
        if (exists.rowCount === 0) {
          await sendRealEmailProvider(orderId, eventType, eventId);
          const client = await pool.connect();
          try {
            await client.query('BEGIN');
            await client.query(
              'INSERT INTO processed_events (consumer_group, event_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
              ['cg.notification.mailer', eventId]
            );
            await client.query(
              'INSERT INTO notification_logs (order_id, event_type, channel, mode) VALUES ($1, $2, $3, $4)',
              [orderId, eventType, 'email', 'LIVE']
            );
            await client.query('COMMIT');
          } catch (dbErr) {
            await client.query('ROLLBACK');
            throw dbErr;
          } finally {
            client.release();
          }
        }
      }
    } catch (transientErr) {
      <span class="tok-comment">// processed_events CHƯA được ghi -&gt; an toàn đẩy sang retry topic có trễ 5 giây (tối đa 3 lượt) hoặc DLT</span>
      const targetTopic = attempt &lt; 3 ? RETRY_TOPIC : DLT_TOPIC;
      const nextHeaders = {
        ...headers,
        'retry-attempt': String(attempt + 1),
        'retry-after': String(Date.now() + RETRY_DELAY_MS),
      };
      await producer.send({ topic: targetTopic, acks: -1, messages: [{ key: message.key, value: message.value, headers: nextHeaders }] });
    }

    resolveOffset(message.offset);
    await commitOffsetsIfNecessary();
    await heartbeat();
  }
}

export async function startNotificationWorker() {
  await producer.connect();
  await consumer.connect();
  await consumer.subscribe({ topics: ['shopflow.order.events.v1', RETRY_TOPIC], fromBeginning: false });
  await consumer.run({
    autoCommit: false,
    eachBatchAutoResolve: false,
    eachBatch: processNotificationBatch,
  });
}

async function sendRealEmailProvider(_orderId: string, _eventType: string, _idempotencyKey: string) {
  <span class="tok-comment">// Chỉ gọi nhà cung cấp SMTP/API thật kèm khoá idempotent ở production khi NOTIFY_SANDBOX=false</span>
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ghi <code>processed_events</code> ở một transaction khác với thao tác trừ/hoàn kho, hoặc commit offset Kafka <em>trước</em> khi PostgreSQL commit.</strong> Nếu <code>inventory-service</code> trừ <code>sku_stock</code> ở Transaction 1 rồi mới chèn <code>processed_events</code> ở Transaction 2, một cú sập giữa hai bước sẽ khiến kho đã trừ nhưng chưa ghi dấu — bản ghi giao lại sẽ trừ kho lần hai. Ngược lại, commit offset trước khi PostgreSQL commit sẽ biến at-least-once thành mất dữ liệu âm thầm mỗi khi CSDL gặp lỗi. Luôn gom <code>processed_events</code> + ghi nghiệp vụ + <code>outbox_events</code> vào cùng 1 transaction CSDL rồi mới commit offset Kafka sau <code>COMMIT</code>.</p></div>

<h3>5. Saga bù trừ hoàn chỉnh xuyên 4 dịch vụ và mô phỏng kiểm chứng toàn luồng</h3>
<p>Trước khi đóng gói cả bốn dịch vụ vào Docker Compose ở <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Bài 11.3</a>, hãy nhìn tổng thể năm chốt an toàn biến chuỗi 4 dịch vụ rời rạc thành một luồng Saga bù trừ vững chắc (lý thuyết mẫu Saga đầy đủ và chứng minh lỗi phân tán bạn sẽ học kỹ ở <a href="/courses/software-architecture">Software Architecture</a> Chương 9 và <a href="/courses/distributed-systems">Distributed Systems</a> Chương 8):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chốt 1 — HTTP Idempotency-Key (order-service)</div><div class="lz-nsub">Khách bấm đúp nút "Đặt hàng" hay mạng di động tự thử lại vẫn nhận về đúng 1 <code>orderId</code>, không sinh <code>OrderCreated</code> thứ hai.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chốt 2 — Outbox CDC + Producer Idempotent (PID + seq)</div><div class="lz-nsub">0 sự kiện ma khi DB rollback, 0 mất tin khi Kafka tạm dừng, và broker tự chặn trùng khi mạng rớt gói ACK.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chốt 3 — processed_events đồng giao dịch + khoá UNIQUE</div><div class="lz-nsub">Rebalance hay Debezium khởi động lại không thể trừ kho đúp, thu tiền đúp hay bắn email lặp.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chốt 4 — Máy trạng thái + Cờ chống đảo thứ tự</div><div class="lz-nsub"><code>PENDING → CONFIRMED/CANCELLED</code>, <code>RESERVED → RELEASED</code> và <code>CANCELLED_BEFORE_RESERVE</code> triệt tiêu hoàn kho kép và giữ kho treo.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chốt 5 — Hạn giữ kho TTL + Retry/DLT không chặn + Sandbox</div><div class="lz-nsub">Hàng giữ quá hạn tự nhả về kho; poison pill đi DLT; lỗi SMTP tạm vòng qua retry topic; dev/test khoá cứng hộp cát.</div></div></div>
</div>

<p><strong>Chạy thử Demo 3 (đo trên máy soạn: macOS arm64, Node v26.8.1):</strong> chương trình mô phỏng chạy trọn vẹn cả 4 dịch vụ ShopFlow qua mini-Kafka 3 partition/topic trong khi đồng thời tiêm 5 sự cố thật: rớt gói ACK mạng (cứ 3 lần gửi rớt 1), đơn hết hàng, đơn thẻ bị từ chối kích hoạt Saga bù trừ, 1 bản ghi JSON vỡ ở thanh toán, 1 lỗi SMTP tạm thời ở thông báo, và kiểm tra khoá <code>NOTIFY_SANDBOX=true</code>:</p>
<pre><code class="language-bash">node chay/kafka-11-2-xay-dung/03-mo-phong-saga-4-dich-vu-va-loi.mjs</code></pre>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: TOTAL_ORDERS=12, INITIAL_STOCK=9, NET_DROP_ACK=3, NOTIFY_SANDBOX=true

=== CHẾ ĐỘ 1: enable.idempotence=false (MẠNG RỚT ACK ĐẨY TRÙNG VÀO BROKER) ===
Broker: appended=76 | ackDrops=25 | brokerDeduped=0 (0 -&gt; rác trùng lọt log!)
Consumer: phải tự gánh chặn trùng=28 lượt | CONFIRMED=7, CANCELLED=5, PENDING=0
Tồn kho: thực tế=2, đúng=2 (lệch=0) | Saga bù trừ hoàn kho=2

=== CHẾ ĐỘ 2: CHUẨN SHOPFLOW (enable.idempotence=true + OUTBOX + IDEMPOTENT CONSUMER + RETRY/DLT) ===
Broker: appended=50 | ackDrops=16 | brokerDeduped=16 (chặn sạch trùng tại broker!)
Đơn hàng: CONFIRMED=7, CANCELLED=5, PENDING=0
Tồn kho: thực tế=2, đúng=2 (lệch=0) | Saga bù trừ=2 | hoàn kho kép=0
Thanh toán: thu tiền trùng=0 | Poison pill đẩy DLT=1
Thông báo: retry 5s thành công=1 | trùng=0 | sandboxLogs=12 | realEmailsSent=0</div>

<p>Đối chiếu trực tiếp hai chế độ: khi tắt <code>enable.idempotence=false</code>, <code>25</code> lần rớt ACK làm phình nhật ký broker từ <code>50</code> lên <code>76</code> bản ghi, ép tầng consumer phía sau phải gánh <code>28</code> lượt chặn trùng thừa thãi. Khi bật <code>enable.idempotence=true</code> (mặc định Kafka 4.x), broker chặn gọn cả <code>16</code> lần gửi lại bằng <code>PID + seq</code> (<code>brokerDeduped=16</code>, nhật ký sạch còn đúng <code>50</code> bản ghi). Trên tổng 12 đơn hàng: <code>7</code> đơn chốt <code>CONFIRMED</code>, <code>5</code> đơn <code>CANCELLED</code> (gồm <code>3</code> đơn hết hàng + <code>2</code> đơn thẻ từ chối đã chạy bù trừ <code>InventoryReleased</code>), tồn kho cuối đúng <code>9 − 7 = 2</code> (<code>lệch = 0</code>), thu tiền trùng = <code>0</code>, hoàn kho kép = <code>0</code>, bản ghi JSON vỡ được tách sạch vào <code>shopflow.payment.dlt.v1</code> (<code>1</code>), lỗi SMTP tạm đi vòng qua retry topic <code>5s</code> thành công (<code>1</code>), và <code>realEmailsSent = 0</code> nhờ <code>NOTIFY_SANDBOX=true</code>.</p>

<p>Toàn bộ 4 dịch vụ đã dựng xong và kiểm chứng đầy đủ cơ chế — sang <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Bài 11.3</a>, bạn sẽ đóng gói cả cụm vào Docker Compose, dựng bảng Grafana theo dõi consumer lag và cố tình tắt broker giữa lúc đặt hàng.</p>

<h3>6. "Nếu… thì sao", bằng chứng thực tế có nguồn, bài học từ cuongthai.com và góc kẻ xấu</h3>
<p><strong>Bốn tình huống "Nếu… thì sao" để thử độ bền mã nguồn ShopFlow:</strong></p>
<ol>
<li><strong>Nếu Debezium sập suốt 20 phút giữa lúc đơn hàng đổ về ầm ầm thì sao?</strong> Replication slot PostgreSQL (<code>shopflow_order_outbox_slot</code>) sẽ ghim mọi phân đoạn WAL kể từ vị trí LSN cuối Debezium xác nhận. Nếu đĩa đầy, PostgreSQL sập theo! Luôn đặt <code>max_slot_wal_keep_size</code> trên PostgreSQL, cấu hình bảng heartbeat cho giờ vắng khách, và bật cảnh báo ngay khi <code>pg_replication_slots.active = false</code> hoặc độ trễ slot tăng cao (<a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">Bài 7.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
<li><strong>Nếu cổng thanh toán đã trừ tiền thẻ khách thành công, nhưng mạng rớt đúng lúc trả HTTP 200 về <code>payment-service</code> thì sao?</strong> <code>payment-service</code> chưa commit <code>payments</code> và chưa commit offset Kafka nên sẽ thử lại <code>InventoryReserved</code>. Nhờ truyền khoá chống trùng tất định (<code>"shopflow-pay-" + orderId</code>) sang cổng thanh toán, lần gọi lại sẽ nhận về đúng biên lai giao dịch cũ thay vì trừ tiền thẻ lần hai (bạn sẽ học kỹ về cổng thanh toán và webhook an toàn ở <a href="/courses/online-payments">Online Payments</a>).</li>
<li><strong>Nếu <code>inventory-service</code> đã giữ hàng xong nhưng <code>payment-service</code> hỏng kéo dài hoặc đẩy bản ghi sang DLT khiến <code>OrderCancelled</code> không bao giờ tới thì sao?</strong> Nếu không có lưới an toàn, số hàng đó bị khoá chết vĩnh viễn. Đó là lý do <code>stock_reservations</code> lưu cột <code>expires_at = now() + interval '15 minutes'</code>: một bộ quét định kỳ dò các dòng <code>RESERVED</code> quá hạn, cộng trả lại <code>sku_stock</code> và chèn <code>InventoryReleased(reason=RESERVATION_EXPIRED)</code> vào outbox.</li>
<li><strong>Nếu một thành viên lỡ bật lại <code>spring.json.use.type.headers=true</code> trong <code>payment-service</code> thì sao?</strong> Vì <code>inventory-service</code> viết bằng Node.js không bao giờ gửi header tên lớp Java (<code>__TypeId__</code>), <code>JsonDeserializer</code> của Spring sẽ báo lỗi giải tuần tự trên 100% sự kiện <code>InventoryReserved</code> và đẩy sạch sang <code>shopflow.payment.dlt.v1</code>. Bài test tích hợp xuyên ngôn ngữ bằng Testcontainers (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) sẽ bắt lỗi này ngay trên PR.</li>
</ol>

<p><strong>Bằng chứng thực tế từ nguồn chính thống:</strong></p>
<ul>
<li>Trong bài blog kỹ thuật chính thức <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (19/07/2022), Cloudflare chia sẻ kinh nghiệm chạy Kafka từ 2014 trên 14 cụm (~330 node): họ phải chuẩn hoá thư viện client nội bộ, xây khung connector dựa trên Kafka Connect và ép kỷ luật một kiểu thông điệp Protobuf cho mỗi topic trên cụm Messagebus — đúng tinh thần của bộ hợp đồng chung Java/TypeScript và connector Outbox trong ShopFlow.</li>
<li>Trong bài blog <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em> (24/01/2023), Cloudflare chỉ ra bài học đắt giá: liveness probe trên Kubernetes chỉ kiểm xem còn kết nối tới broker hay không sẽ bỏ lọt những consumer kẹt ngầm bên trong. Theo dõi tiến triển committed offset và consumer lag mới bắt được consumer đứng hình ở <code>inventory-service</code> hay <code>payment-service</code>.</li>
</ul>

<div class="note-ct"><strong>Bài học thật từ cuongthai.com:</strong><br>
• Ngày <strong>18/08/2026</strong>, dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) ⇒ build xanh, đẩy xanh, tráo xanh rồi container khởi động lại vô tận làm API chết 502 khoảng 7 phút. Khi đóng gói dịch vụ Node.js và Spring Boot ở Bài 11.3, hãy luôn nhớ: "build xanh chưa chắc ảnh chạy được" — phải chạy cửa kiểm khởi động trên đúng ảnh vừa dựng.<br>
• Ngày <strong>19–20/08/2026</strong>, nhiều phiên phát hành app desktop bấm chồng nhau gây 11 lần tăng phiên bản trong 4,5 giờ và dựng đè một bản hai lượt vì <code>concurrency:</code> của CI chỉ xếp hàng chứ không khử trùng — y hệt lý do hệ Kafka phải có khoá <code>UNIQUE</code> chống trùng trong CSDL chứ không thể chỉ trông vào thứ tự hàng đợi.<br>
• Một lỗi rất hay gặp là chạy dev/test bằng khoá Cloudflare R2 và email thật để lại tệp rác trên bucket production và bắn email thật tới địa chỉ giả. Đó là lý do cứng buộc <code>notification-service</code> khoá <code>NOTIFY_SANDBOX=true</code> mọi lúc <code>NODE_ENV !== 'production'</code>.<br>
• Để ý cách CT Work trên <code>cuongthai.com</code> giao việc cho agent AI bằng lease có hạn + heartbeat + bộ quét 60 giây gắn cờ Blocked khi hết hạn — đó chính xác là nguyên lý của cột <code>stock_reservations.expires_at</code> 15 phút trong ShopFlow.</div>

<div class="callout danger"><p><strong>Góc kẻ xấu (kịch bản giả định — mã dịch vụ sơ hở bị khai thác thế nào):</strong><br>
<strong>1. Chèn giả vào bảng Outbox &amp; Giả mạo thanh toán:</strong> Nếu tài khoản báo cáo dùng chung hoặc lỗi SQL injection ở một API quản trị có quyền <code>INSERT</code> trên bảng <code>outbox_events</code>, kẻ xấu chỉ cần chèn một dòng <code>PaymentCaptured</code> giả thẳng vào PostgreSQL — Debezium lập tức đẩy lên <code>shopflow.payment.events.v1</code>, qua mặt hoàn toàn cổng thanh toán. <em>Cách phòng:</em> tách role PostgreSQL theo nguyên tắc đặc quyền tối thiểu (duy nhất role của chính dịch vụ đó được <code>INSERT</code> vào <code>outbox_events</code> của mình), role Debezium chỉ có quyền <code>REPLICATION</code> + <code>SELECT</code> trên <code>outbox_events</code>, và đặt ràng buộc <code>CHECK (aggregatetype IN (...))</code> ngay trong SQL.<br>
<strong>2. Đánh cắp/trùng <code>event-id</code> &amp; Bom JSON treo Event Loop Node.js:</strong> Nếu dịch vụ nhận <code>event-id</code> do phía client tự bịa hoặc giải mã JSON không giới hạn kích thước trên event loop đơn luồng của Node.js, kẻ xấu có thể bơm sẵn một <code>event-id</code> dễ đoán làm bảng <code>processed_events</code> chặn nhầm sự kiện thật, hoặc gửi JSON lồng sâu làm đông cứng <code>inventory-service</code>. <em>Cách phòng:</em> luôn sinh <code>event-id</code> phía server bằng UUID ngẫu nhiên mật mã, siết giới hạn kích thước bản ghi (<code>max.message.bytes</code>), kiểm lược đồ trước khi xử lý nghiệp vụ và khoá chặt ACL trên broker (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</p></div>

<h3>Ở công ty làm thế nào</h3>
<ol>
<li><strong>Dùng chung kho hợp đồng hoặc Schema Registry:</strong> Đội Java và đội Node.js không chép tay tên trường JSON sang nhau; hợp đồng sự kiện (Avro/Protobuf/JSON Schema) được kiểm duyệt <code>BACKWARD</code> trên Schema Registry và sinh mã Java record / TypeScript trong CI.</li>
<li><strong>Chạy test tích hợp xuyên ngôn ngữ bằng Testcontainers:</strong> Pipeline CI dựng cụm Kafka + PostgreSQL thật (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) để chứng minh sự kiện Spring Boot phát ra được Node.js đọc, chống trùng và bù trừ chính xác.</li>
<li><strong>Tách quyền CSDL và giữ bí mật ngoài Git cho Debezium:</strong> Cấu hình connector Debezium tuyệt đối không ghi mật khẩu CSDL cứng trong Git — nạp qua <code>FileConfigProvider</code> hoặc Vault, kèm <code>max_slot_wal_keep_size</code> bảo vệ đĩa PostgreSQL.</li>
<li><strong>Canh thời gian tắt êm khớp với Docker/Kubernetes:</strong> Cả Spring Boot (<code>server.shutdown=graceful</code>) lẫn Node.js (bắt <code>SIGTERM</code>, gọi <code>consumer.disconnect()</code> trước <code>pool.end()</code>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy VPS 3.2</a>) đều hoàn tất bản ghi dở dang ngắn hơn cửa sổ chờ tắt của container (bạn sẽ học kỹ vòng đời pod ở <a href="/courses/kubernetes">Kubernetes</a>).</li>
<li><strong>Khoá hộp cát mặc định và Runbook DLT:</strong> Mọi môi trường ngoài production khoá chặt gửi email/SMS/cổng thanh toán thật; production có cảnh báo ngay khi consumer lag tăng kéo dài, số tin trong DLT &gt; 0 hoặc replication slot chuyển sang <code>active = false</code>.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Cấp Intern / Fresher — "Vì sao ta phải ghi vào bảng <code>outbox_events</code> trong PostgreSQL thay vì gọi thẳng <code>kafkaTemplate.send()</code> ngay trong hàm <code>@Transactional</code>?"</strong><br>
<em>Trả lời mẫu:</em> PostgreSQL và Kafka không dùng chung một giao dịch. Gọi <code>send()</code> ngay trong <code>@Transactional</code> sẽ làm lọt sự kiện ma lên Kafka nếu PostgreSQL rollback, hoặc làm mất sự kiện nếu ứng dụng chết ngay sau khi commit DB mà chưa kịp gửi Kafka. Ghi bảng nghiệp vụ và bảng outbox trong cùng transaction PostgreSQL đảm bảo tính nguyên tử "cùng sống cùng chết", rồi Debezium đọc WAL đã commit để đẩy chắc chắn sang Kafka.<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Vì sao dùng Debezium CDC thay vì một cron job cứ mỗi giây lại <code>SELECT</code> bảng outbox?" (CDC đọc thẳng từ WAL nên độ trễ thấp, không tạo tải truy vấn rỗng lên PostgreSQL và giữ đúng thứ tự commit mà không bị <code>SKIP LOCKED</code> đảo thứ tự.)<br>
<em>Lỗi hay gặp:</em> Nói "Outbox đảm bảo giao nhận exactly-once tới consumer" — thực tế Outbox đảm bảo phát <em>ít nhất một lần (at-least-once)</em>, nên consumer vẫn bắt buộc phải idempotent.</li>
<li><strong>Cấp Junior — "Nếu Spring Boot đã bật sẵn <code>enable.idempotence=true</code> ở producer rồi, vì sao <code>inventory-service</code> vẫn phải có bảng <code>processed_events</code>?"</strong><br>
<em>Trả lời mẫu:</em> Producer idempotent chỉ chặn bản ghi trùng trên chặng producer → broker khi mạng rớt ACK trong cùng một phiên. Bản ghi trùng vẫn xảy ra khi Debezium khởi động lại trước lúc lưu vị trí LSN, hoặc khi consumer rebalance sau lúc ghi CSDL nhưng trước lúc commit offset Kafka. Bảng <code>processed_events</code> (chèn trong cùng transaction CSDL với thao tác kho) mới bảo vệ được chặng cuối cùng ở phía consumer.<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Vì sao <code>processed_events</code> bắt buộc phải commit trong cùng transaction với <code>sku_stock</code>?" (Tách hai transaction thì crash ở giữa sẽ gây trừ kho hai lần hoặc đánh dấu đã xử lý rồi mà kho chưa trừ.)<br>
<em>Lỗi hay gặp:</em> Chỉ lưu các <code>event-id</code> đã xử lý trong <code>Set</code> trên RAM hoặc cache Redis có TTL ngắn — khởi động lại app hoặc hết hạn là mất chốt chống trùng.</li>
<li><strong>Cấp Mid (1–2 năm) — "Trong <code>payment-service</code>, điều gì xảy ra nếu cổng thanh toán trừ tiền thành công nhưng ứng dụng sập trước khi commit DB và commit offset Kafka?"</strong><br>
<em>Trả lời mẫu:</em> Vì cả DB lẫn offset Kafka đều chưa commit, Kafka sẽ giao lại <code>InventoryReserved</code> sau khi dịch vụ khởi động lại hoặc rebalance. <code>payment-service</code> phải gửi một khoá idempotent tất định (như <code>shopflow-pay-&lt;orderId&gt;</code>) sang cổng thanh toán để lần gọi lại nhận về đúng biên lai cũ thay vì trừ tiền thẻ lần hai, và tuyệt đối không được ôm transaction DB chờ cuộc gọi HTTP ra ngoài.<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Bật Kafka transaction (<code>exactly_once</code>) có bỏ qua được bước khoá idempotent cổng thanh toán không?" (Không — Kafka transaction chỉ bao trùm luồng đọc–xử lý–ghi bên trong Kafka, không điều khiển được HTTP bên ngoài hay PostgreSQL, xem <a href="/courses/kafka/learn?lessonSlug=kafka-4-3-transaction">Bài 4.3</a>.)<br>
<em>Lỗi hay gặp:</em> Đặt <code>@Transactional</code> trùm lên cả lời gọi HTTP sang cổng thanh toán, làm cạn kiệt connection pool CSDL khi cổng chậm.</li>
<li><strong>Cấp Senior (3+ năm) — "Làm sao chặn đồng thời cả ba lỗi trong Saga choreography trên Kafka: hoàn kho kép, sự kiện huỷ đến trước sự kiện tạo đơn, và hàng bị giữ treo vĩnh viễn?"</strong><br>
<em>Trả lời mẫu:</em> Lắp ba chốt phối hợp trong <code>inventory-service</code>: (1) bảo vệ bước hoàn kho bằng cả <code>processed_events</code> lẫn điều kiện chuyển trạng thái nghiêm ngặt <code>WHERE status = 'RESERVED' → 'RELEASED'</code> để dù nhận <code>event-id</code> mới cũng không cộng kho hai lần; (2) nếu <code>OrderCancelled</code> đến trước <code>OrderCreated</code> thì ghi dấu <code>CANCELLED_BEFORE_RESERVE</code> để sự kiện tạo đơn tới trễ bị từ chối ngay; và (3) gắn hạn giữ kho TTL (<code>expires_at</code>) kèm job quét định kỳ tự nhả kho nếu bước thanh toán kẹt.<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Hai đơn đồng thời mua <code>[SKU-A, SKU-B]</code> và <code>[SKU-B, SKU-A]</code> làm sao không bị deadlock trong PostgreSQL?" (Sắp xếp mảng SKU theo thứ tự chữ cái tăng dần trước khi khoá dòng <code>UPDATE</code>.)<br>
<em>Lỗi hay gặp:</em> Nghĩ thứ tự trong một partition Kafka tự động giải quyết mọi xung đột đồng thời giữa các đơn nhiều sản phẩm hoặc giữa các topic khác nhau.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Cố tình làm hỏng cấu hình Debezium OutboxEventRouter:</strong> Chạy biến thể Demo 1 với key sai là <code>id</code>, tắt mở rộng JSON và giữ lại dòng outbox: <code>KEY_FIELD=id EXPAND_JSON=0 KEEP_OUTBOX=1 node chay/kafka-11-2-xay-dung/01-mo-phong-outbox-cdc-shopflow.mjs</code>. Kiểm chứng <code>outbox_events</code> giữ lại <code>1</code> dòng sống, payload biến thành <code>typeof=string</code>, và 3 sự kiện của <code>ORD-1001</code> bị rải ra <code>2</code> partition khác nhau (<code>MẤT THỨ TỰ!</code>).</li>
<li><strong>Thử tải bão giao trùng 5 lần vào kho:</strong> Chạy biến thể Demo 2 với <code>INITIAL_STOCK=15 DUP_REPLAYS=5 node chay/kafka-11-2-xay-dung/02-mo-phong-idempotent-consumer-kho.mjs</code>. Quan sát Consumer ngây thơ bị trừ mất oan <code>8</code> món khi giữ kho và tự đẻ ra <code>+8</code> hàng ảo khi hoàn kho (tồn vọt lên <code>23</code> thay vì <code>15</code>), trong khi Consumer chuẩn giữ tồn cuối đúng <code>15</code> với <code>sai lệch=0</code> và <code>hoàn kho kép=0</code>.</li>
<li><strong>So sánh tắt/bật producer idempotent và kiểm khoá hộp cát:</strong> Chạy biến thể Demo 3 với rớt ACK dày đặc và tắt sandbox: <code>TOTAL_ORDERS=24 INITIAL_STOCK=18 NET_DROP_ACK=2 NOTIFY_SANDBOX=0 node chay/kafka-11-2-xay-dung/03-mo-phong-saga-4-dich-vu-va-loi.mjs</code>. Đối chiếu Chế độ 1 làm phình log lên <code>197</code> bản ghi (so với <code>98</code> bản ghi sạch nhờ <code>brokerDeduped=49</code> ở Chế độ 2), Saga bù trừ đúng <code>5</code> đơn thẻ từ chối (<code>lệch=0</code>), và khi tắt sandbox thì <code>realEmailsSent=24</code> — thấy rõ vì sao dev/test phải khoá cứng <code>NOTIFY_SANDBOX=true</code>.</li>
<li><strong>Viết bảng Outbox và bước bù trừ cho dự án của riêng bạn:</strong> Từ bản vẽ 1 trang ở Bài 11.1 (ShopFlow hoặc LabFlow), tự viết DDL <code>outbox_events</code>, <code>processed_events</code> và một bước chuyển trạng thái bù trừ (ví dụ <code>LOAN_ACTIVE → LOAN_CANCELLED</code>) cùng JSON Debezium <code>OutboxEventRouter</code> để sẵn sàng chạy trên Docker Compose ở <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Bài 11.3</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba lệnh biến thể trên máy bạn đều ra đúng số đếm kiểm chứng (<code>sai lệch=0</code>, <code>hoàn kho kép=0</code>, <code>thu tiền trùng=0</code>) và bạn có sẵn tệp DDL + JSON Debezium cho dự án của mình mang sang Bài 11.3.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Three-layer Idempotency (Chống trùng ba lớp)</span><span class="v">Kết hợp <code>Idempotency-Key</code> ở cửa HTTP, <code>PID + seq</code> ở Kafka producer và bảng <code>processed_events</code> ở consumer để mọi lần thử lại không làm hỏng dữ liệu.</span></div>
<div class="kv"><span class="k">Transactional Outbox (Khay thư đi đồng giao dịch)</span><span class="v">Ghi dữ liệu nghiệp vụ và dòng sự kiện vào cùng một transaction CSDL cục bộ để triệt tiêu lỗi ghi hai nơi (dual-write).</span></div>
<div class="kv"><span class="k">OutboxEventRouter SMT (Bộ định tuyến Outbox Debezium)</span><span class="v">Single Message Transform của Debezium biến bản ghi WAL bảng outbox thành bản ghi Kafka sạch đúng topic đích, partition key và header.</span></div>
<div class="kv"><span class="k">Logical Decoding (Giải mã logic WAL)</span><span class="v">Cơ chế của PostgreSQL (với <code>wal_level=logical</code> và plugin <code>pgoutput</code>) xuất các thay đổi dòng đã commit từ WAL ra cho công cụ CDC.</span></div>
<div class="kv"><span class="k">Compensating Action (Hành động bù trừ)</span><span class="v">Thao tác nghiệp vụ đảo ngược tường minh (như phát <code>InventoryReleased</code> sau <code>PaymentFailed</code>) nhằm hoàn trả tác động của bước trước trong Saga.</span></div>
<div class="kv"><span class="k">Out-of-order Tombstone (Cờ chặn đảo thứ tự)</span><span class="v">Lưu dấu trạng thái như <code>CANCELLED_BEFORE_RESERVE</code> khi sự kiện huỷ đến trước sự kiện tạo để chặn bản ghi đến trễ giam tài nguyên.</span></div>
<div class="kv"><span class="k">DeadLetterPublishingRecoverer (Bộ chuyển DLT của Spring Kafka)</span><span class="v">Thành phần đi cùng <code>DefaultErrorHandler</code> giúp đẩy bản ghi độc không thể giải mã sang Dead-Letter Topic mà không làm tắc partition.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chống trùng trọn vẹn từ đầu tới cuối cần đủ ba lớp: <code>Idempotency-Key</code> ở cửa API, <code>enable.idempotence=true</code> + <code>acks=all</code> ở Kafka producer, và bảng <code>processed_events</code> đồng giao dịch ở mỗi consumer.</li>
<li>Transactional Outbox + Debezium <code>OutboxEventRouter</code> xoá sổ sự kiện ma khi rollback, giữ kín cấu trúc bảng nội bộ nhờ <code>PUBLICATION</code> riêng, và bảo toàn thứ tự từng đơn bằng cách đặt key = <code>aggregateid</code> (<code>orderId</code>).</li>
<li>Dịch vụ Spring Boot và Node.js phối hợp trơn tru trên cùng cụm Kafka khi Spring tắt header <code>__TypeId__</code> đặc thù Java, cả hai phía tắt auto-commit và chỉ commit offset sau khi transaction PostgreSQL đã thành công.</li>
<li>Không bao giờ ôm transaction CSDL chờ lời gọi HTTP sang cổng thanh toán ngoài; luôn dùng khoá idempotent tất định với cổng thanh toán và bảo vệ bước hoàn kho bằng cả <code>processed_events</code> lẫn chốt trạng thái (<code>RESERVED → RELEASED</code>, <code>CANCELLED_BEFORE_RESERVE</code>).</li>
<li>Tách lỗi tạm thời sang retry topic không chặn, đẩy poison pill sang DLT, khoá cứng <code>NOTIFY_SANDBOX=true</code> ở mọi môi trường ngoài production, và sắp xếp SKU tăng dần để triệt tiêu deadlock.</li>
<li>Hoàn tất mã nguồn 4 dịch vụ ở đây, bước tiếp theo ở <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Bài 11.3</a> là dựng cả cụm bằng Docker Compose, giám sát lag trên Grafana và cố tình tắt broker để kiểm sức bền.</li>
</ul>

<a class="link-card" href="https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Debezium Outbox Event Router SMT Reference</span><span class="lc-sub">Tài liệu chính thức các tham số route.by.field, table.field.event.key, table.expand.json.payload và gắn header từ bảng outbox.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Debezium Connector for PostgreSQL</span><span class="lc-sub">Chi tiết plugin pgoutput, publication.name, replication slot, bảng heartbeat và cách giữ an toàn dung lượng WAL.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference Documentation</span><span class="lc-sub">Tài liệu chính thức cho KafkaTemplate, @KafkaListener, AckMode, DefaultErrorHandler và DeadLetterPublishingRecoverer.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation</span><span class="lc-sub">Hướng dẫn viết producer/consumer Node.js, DefaultPartitioner, commit tay trong eachBatch, heartbeat() và tắt êm.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/logicaldecoding.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Logical Decoding Documentation</span><span class="lc-sub">Cơ chế PostgreSQL giải mã WAL của các giao dịch đã commit qua replication slot và lý do giao dịch rollback không phát sự kiện.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Pattern: Transactional Outbox (microservices.io)</span><span class="lc-sub">Tài liệu chuẩn về mẫu ghi dữ liệu cục bộ cùng khay outbox để phát sự kiện tin cậy trong hệ microservices.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.3 — Running, monitoring and breaking it on purpose|||11.3 — Chạy, giám sát và cố tình làm hỏng",
      slug: "kafka-11-3-van-hanh",
      type: "LESSON",
      isFreePreview: true,
      description: "Đóng gói trọn cụm ShopFlow 3 broker KRaft, Debezium và 4 dịch vụ bằng Docker Compose, giám sát consumer lag bằng Prometheus/Grafana, và diễn tập chaos tắt broker/consumer giữa chừng để kiểm chứng 0 mất đơn, 0 trùng tiền.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.3 · Capstone: an event-driven order system</span>
<h2>Run the full ShopFlow cluster, watch lag in Grafana, and break a broker on purpose</h2>
<p class="lead">Code that compiles on your laptop proves nothing about distributed systems. A system built in <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Lesson 11.2</a> only earns trust when you bring up the entire <strong>3-broker KRaft cluster</strong>, PostgreSQL, Debezium, all four services and Prometheus/Grafana with one command, watch live consumer lag per partition, and deliberately kill brokers and consumers mid-traffic to prove <strong>zero lost orders, zero double charges, and exact inventory reconciliation</strong>.</p>

<div class="callout ok"><p>↪ Covered earlier in <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3 — depends_on, healthcheck and startup order</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy to VPS 13.1 — Compose on a VPS</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-3-ba-cu-bam">Observability 10.3 — Dashboard to root cause in three clicks</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-4-kiem-sau-toi-dau">Observability 8.4 — How deep to probe and smoke-tests</a>: we will not repeat basic Docker Compose syntax or generic Grafana dashboard theory here. For broader SRE game days, fault injection frameworks and cluster orchestration, you will study those deeply in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a> and <a href="/courses/kubernetes">Kubernetes</a>. This lesson focuses strictly on <strong>operating, monitoring and chaos-testing our ShopFlow Kafka cluster</strong>.</p></div>

<h3>1. Composing the entire ShopFlow cluster: why naive startup breaks before the first order</h3>
<p>Think of booting a 15-service event-driven Compose stack (13 long-running containers + 2 one-shot init jobs) like conducting an orchestra. If the violinists start playing before the percussion sets the tempo and the sound engineer plugs in the microphones, you do not get music — you get noise and broken instruments. In <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> you ran a single KRaft broker for learning. On a production-like capstone cluster, a single broker cannot prove replication, failover or <code>min.insync.replicas=2</code>. You need <strong>3 Apache Kafka 4.4.0 KRaft brokers</strong> (<code>kafka-1</code>, <code>kafka-2</code>, <code>kafka-3</code>), PostgreSQL with <code>wal_level=logical</code>, Debezium Kafka Connect, two one-shot initializer jobs (<code>kafka-init</code> and <code>connect-init</code>), our 4 ShopFlow services from <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Lesson 11.2</a>, plus <code>kafka-exporter</code>, <code>postgres-exporter</code>, Prometheus and Grafana.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 5 · Observability</span><span class="lz-v"><code>kafka-exporter</code> + <code>postgres-exporter</code> + <code>prometheus</code> + <code>grafana</code> (pre-provisioned ShopFlow lag, URP, DLT and Outbox WAL lag dashboard) + post-boot canary smoke-test.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · App Services</span><span class="lz-v"><code>order-service</code> (:8081, Spring Boot), <code>payment-service</code> (:8082, Spring Boot), <code>inventory-service</code> (:3001, Node.js TS), <code>notification-service</code> (:3002, Node.js TS, <code>NOTIFY_SANDBOX=true</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · CDC &amp; Init</span><span class="lz-v"><code>kafka-init</code> (creates all 8 topics with <code>RF=3, min.insync.replicas=2</code>) + <code>kafka-connect</code> (Debezium) + <code>connect-init</code> (registers <code>shopflow-order-outbox-connector</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Messaging Spine</span><span class="lz-v">3-node KRaft cluster (<code>apache/kafka:4.4.0</code>): <code>kafka-1</code>, <code>kafka-2</code>, <code>kafka-3</code> acting as combined broker+controller quorum with <code>auto.create.topics.enable=false</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Durable State</span><span class="lz-v">PostgreSQL 14+ (<code>wal_level=logical</code>) hosting isolated databases/schemas for <code>order</code>, <code>inventory</code>, <code>payment</code> and <code>notification</code> plus named Docker volumes.</span></div>
</div>

<p>Why do so many first-time Compose setups silently corrupt Kafka before you even send a test request? Because plain <code>depends_on: [kafka-1]</code> only waits for the container process to <em>start</em>, not for KRaft quorum election to complete or for <code>kafka-init</code> to create topics. Worse, Kafka 4.x defaults to <code>auto.create.topics.enable=true</code>, <code>num.partitions=1</code>, <code>default.replication.factor=1</code>, and <code>min.insync.replicas=1</code>. If <code>order-service</code> wakes up one second ahead of <code>kafka-init</code> and produces a record, the broker quietly auto-creates <code>shopflow.order.events.v1</code> with <strong>1 partition and Replication Factor 1</strong>! Every consumer scaling plan and broker failover test you designed in <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Lesson 11.1</a> is destroyed on second one.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Wave 1</span><span class="lz-t">Core Infra Healthy</span><span class="lz-d"><code>postgres</code> passes <code>pg_isready</code> and <code>kafka-1..3</code> elect a 3/3 KRaft quorum (verified via broker API readiness).</span></div>
<div class="lz-step"><span class="lz-k">Wave 2</span><span class="lz-t">Topic Provisioning</span><span class="lz-d"><code>kafka-init</code> runs <code>--if-not-exists</code> for all 8 ShopFlow topics (<code>RF=3, min.isr=2</code>) and exits <code>0</code> (<code>service_completed_successfully</code>).</span></div>
<div class="lz-step"><span class="lz-k">Wave 3</span><span class="lz-t">CDC Connector Ready</span><span class="lz-d"><code>kafka-connect</code> passes <code>/connectors</code> healthcheck, then <code>connect-init</code> idempotently registers <code>shopflow-order-outbox-connector</code>.</span></div>
<div class="lz-step"><span class="lz-k">Wave 4</span><span class="lz-t">Four Services Up</span><span class="lz-d">Spring Boot and Node.js services boot only after topics, DB and CDC are live, with <code>stop_grace_period: 30s</code> and sandbox locked on.</span></div>
<div class="lz-step"><span class="lz-k">Wave 5</span><span class="lz-t">Observability + Canary</span><span class="lz-d"><code>kafka-exporter</code>, <code>postgres-exporter</code>, Prometheus and Grafana come online; a smoke-test submits 1 canary order and verifies <code>CONFIRMED</code> + <code>realEmails=0</code>.</span></div>
</div>

<h4>Demo 1 (live simulation): Naive <code>depends_on</code> vs Disciplined 5-Wave ShopFlow Boot</h4>
<p>Before touching a full Docker Compose file, run this pure Node.js simulation (works immediately on macOS/Windows/Linux with Node 22+, no broker required) to watch the exact race conditions between <code>order-service</code>, <code>kafka-init</code> and <code>connect-init</code>:</p>
<pre><code class="language-bash">node chay/kafka-11-3-van-hanh/01-mo-phong-khoi-dong-cum-compose.mjs</code></pre>
<p>Measured on the authoring machine (macOS arm64, Node v26.8.1 — timings on your machine will differ):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: KAFKA_READY_TICK=3 PG_READY_TICK=2 CONNECT_READY_TICK=2 AUTO_CREATE_TOPICS=true SKIP_SMOKE=false

=== CÁCH A: depends_on ngây thơ (không healthcheck, không chờ init) ===
  [LOI] t=1 order-service: ECONNREFUSED postgres:5432 -&gt; exit 1 (restart #1)
  [LOI] t=1 inventory-service: ECONNREFUSED postgres:5432 -&gt; exit 1 (restart #1)
  [LOI] t=2 kafka-init: BrokerNotAvailable kafka-1:9092 -&gt; exit 1 (khong tao duoc 8 topic)
  [LOI] t=2 connect-init: ECONNREFUSED kafka-connect:8083 -&gt; exit 1 (bo sot Debezium connector)
  [LOI] t=3 order-service: tu tao nham shopflow.order.events.v1 voi P=1, RF=1, min.isr=1!
  [LOI] t=5 kafka-connect: song nhung 0 connector duoc dang ky (outbox nam im!)
  Kết quả Cách A: số lỗi khởi động=6 | topic tạo được=1/8 | order.events=P=1,RF=1,minIsr=1 | Debezium=CHUA DANG KY

=== CÁCH B: Compose chuẩn ShopFlow (5 đợt healthcheck + auto.create=false + smoke-test) ===
  [OK]  Wave 1 (t=3): postgres [healthy] + kafka-1,2,3 KRaft quorum 3/3 [healthy]
  [OK]  Wave 2 (t=4): kafka-init [exit 0] tao du 8/8 topic (RF=3, min.isr=2)
  [OK]  Wave 3 (t=6): kafka-connect [healthy] -&gt; connect-init [exit 0] dang ky shopflow-order-outbox-connector
  [OK]  Wave 4 (t=7): 4/4 dich vu ShopFlow [healthy]: 4 containers
  [OK]  Wave 5 (t=8): kafka-exporter + postgres-exporter + prometheus + grafana [healthy]
  Smoke-test: PASS (t=9): canary ORD-SMOKE-001 -&gt; Outbox -&gt; Inventory -&gt; Payment -&gt; CONFIRMED | realEmails=0 (sandbox)
  Kết quả Cách B: tổng nhịp khởi động=9 | lỗi khởi động=0 | topic chuẩn=8/8 (order.events P=6,RF=3,minIsr=2) | Debezium=RUNNING | smoke=PASS</div>

<p>Read Mode A closely: even when <code>docker compose ps</code> later shows green containers, <code>shopflow.order.events.v1</code> was silently born with <code>P=1, RF=1, min.isr=1</code> and Debezium has <strong>0 connectors registered</strong> — so every new order sits in PostgreSQL <code>outbox_events</code> forever! Mode B eliminates all 6 startup faults by enforcing strict healthcheck waves, disabling topic auto-creation, and proving end-to-end liveness with a canary smoke-test.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Leaving <code>auto.create.topics.enable=true</code> and forgetting internal topic replication factors on a 3-broker cluster.</strong> Even if you manually create all 8 ShopFlow topics with <code>RF=3</code>, Apache Kafka defaults <code>offsets.topic.replication.factor</code> and <code>transaction.state.log.replication.factor</code> to <code>1</code> on development configs or single-node templates copied from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>. If <code>__consumer_offsets</code> stays at <code>RF=1</code> and you kill the broker holding its leader partition during a chaos test, <em>every consumer group stalls and cannot commit offsets</em> even though your business topics have <code>RF=3</code>! Always explicitly set <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code>, <code>KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 3</code>, <code>KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 3</code>, and <code>KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 2</code> on all 3 brokers.</p></div>

<h4>Real Production-Like <code>docker-compose.yml</code> for the ShopFlow 3-Broker KRaft Cluster</h4>
<p>Below is the complete Docker Compose blueprint using the official <code>apache/kafka:4.4.0</code> image in KRaft mode (no ZooKeeper), PostgreSQL with <code>wal_level=logical</code>, Debezium Connect, our 4 services and the observability stack. <em>(Not executed in this article — requires Docker Engine on your machine; the exact 5-wave startup behavior was verified in Demo 1 above.)</em></p>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — ShopFlow 3-broker KRaft + Debezium + 4 services + Prometheus/Grafana</span>
<span class="tok-comment"># Note: generate CLUSTER_ID once via: docker run --rm apache/kafka:4.4.0 /opt/kafka/bin/kafka-storage.sh random-uuid</span>
x-kafka-common: &amp;kafka-common
  image: apache/kafka:4.4.0
  networks: [shopflow-net]
  stop_grace_period: 30s
  environment: &amp;kafka-env
    CLUSTER_ID: "MkU3OEVBNTcwNTJENDM2Qk"
    KAFKA_PROCESS_ROLES: "broker,controller"
    KAFKA_CONTROLLER_QUORUM_VOTERS: "1@kafka-1:9093,2@kafka-2:9093,3@kafka-3:9093"
    KAFKA_CONTROLLER_LISTENER_NAMES: "CONTROLLER"
    KAFKA_INTER_BROKER_LISTENER_NAME: "INTERNAL"
    KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: "CONTROLLER:PLAINTEXT,INTERNAL:PLAINTEXT,EXTERNAL:PLAINTEXT"
    KAFKA_LOG_DIRS: "/var/lib/kafka/data"
    KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"
    KAFKA_DEFAULT_REPLICATION_FACTOR: "3"
    KAFKA_MIN_INSYNC_REPLICAS: "2"
    KAFKA_UNCLEAN_LEADER_ELECTION_ENABLE: "false"
    KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: "3"
    KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: "3"
    KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: "2"
    KAFKA_CONTROLLED_SHUTDOWN_ENABLE: "true"
  healthcheck:
    test: ["CMD-SHELL", "/opt/kafka/bin/kafka-broker-api-versions.sh --bootstrap-server localhost:9092 &gt;/dev/null 2&gt;&amp;1"]
    interval: 10s
    timeout: 5s
    retries: 10

services:
  kafka-1:
    &lt;&lt;: *kafka-common
    container_name: kafka-1
    ports: ["127.0.0.1:19092:19092"]
    environment:
      &lt;&lt;: *kafka-env
      KAFKA_NODE_ID: "1"
      KAFKA_BROKER_RACK: "rack-a"
      KAFKA_LISTENERS: "INTERNAL://0.0.0.0:9092,CONTROLLER://0.0.0.0:9093,EXTERNAL://0.0.0.0:19092"
      KAFKA_ADVERTISED_LISTENERS: "INTERNAL://kafka-1:9092,EXTERNAL://localhost:19092"
    volumes: [kafka1_data:/var/lib/kafka/data]

  kafka-2:
    &lt;&lt;: *kafka-common
    container_name: kafka-2
    ports: ["127.0.0.1:29092:29092"]
    environment:
      &lt;&lt;: *kafka-env
      KAFKA_NODE_ID: "2"
      KAFKA_BROKER_RACK: "rack-b"
      KAFKA_LISTENERS: "INTERNAL://0.0.0.0:9092,CONTROLLER://0.0.0.0:9093,EXTERNAL://0.0.0.0:29092"
      KAFKA_ADVERTISED_LISTENERS: "INTERNAL://kafka-2:9092,EXTERNAL://localhost:29092"
    volumes: [kafka2_data:/var/lib/kafka/data]

  kafka-3:
    &lt;&lt;: *kafka-common
    container_name: kafka-3
    ports: ["127.0.0.1:39092:39092"]
    environment:
      &lt;&lt;: *kafka-env
      KAFKA_NODE_ID: "3"
      KAFKA_BROKER_RACK: "rack-c"
      KAFKA_LISTENERS: "INTERNAL://0.0.0.0:9092,CONTROLLER://0.0.0.0:9093,EXTERNAL://0.0.0.0:39092"
      KAFKA_ADVERTISED_LISTENERS: "INTERNAL://kafka-3:9092,EXTERNAL://localhost:39092"
    volumes: [kafka3_data:/var/lib/kafka/data]

  postgres:
    image: postgres:16-alpine
    container_name: shopflow-postgres
    networks:
      shopflow-net:
        aliases: [postgres-order] # matches database.hostname from Lesson 11.2 Debezium config
    command: ["postgres", "-c", "wal_level=logical", "-c", "max_replication_slots=6", "-c", "max_wal_senders=6"]
    environment:
      POSTGRES_USER: "shopflow"
      POSTGRES_PASSWORD: "shopflow_dev_only"
      POSTGRES_DB: "shopflow_orders"
    volumes:
      - pg_data:/var/lib/postgresql/data
      - ./infra/init-dbs.sql:/docker-entrypoint-initdb.d/init-dbs.sql:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U shopflow -d shopflow_orders"]
      interval: 5s
      timeout: 5s
      retries: 10

  kafka-init:
    image: apache/kafka:4.4.0
    networks: [shopflow-net]
    depends_on:
      kafka-1: { condition: service_healthy }
      kafka-2: { condition: service_healthy }
      kafka-3: { condition: service_healthy }
    entrypoint: ["/bin/sh", "-c"]
    command:
      - |
        for t in shopflow.order.events.v1 shopflow.inventory.events.v1 shopflow.payment.events.v1; do
          /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --create --if-not-exists --topic "$$t" --partitions 6 --replication-factor 3 --config min.insync.replicas=2
        done
        /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --create --if-not-exists --topic shopflow.product.catalog.v1 --partitions 6 --replication-factor 3 --config cleanup.policy=compact --config min.insync.replicas=2
        for t in shopflow.inventory.dlt.v1 shopflow.payment.dlt.v1 shopflow.notification.retry.5s.v1 shopflow.notification.dlt.v1; do
          /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --create --if-not-exists --topic "$$t" --partitions 3 --replication-factor 3 --config min.insync.replicas=2
        done

  kafka-connect:
    image: quay.io/debezium/connect:2.7.3.Final
    container_name: shopflow-connect
    networks: [shopflow-net]
    depends_on:
      kafka-init: { condition: service_completed_successfully }
      postgres: { condition: service_healthy }
    environment:
      BOOTSTRAP_SERVERS: "kafka-1:9092,kafka-2:9092,kafka-3:9092"
      GROUP_ID: "shopflow-connect-cluster"
      CONFIG_STORAGE_TOPIC: "shopflow_connect_configs"
      OFFSET_STORAGE_TOPIC: "shopflow_connect_offsets"
      STATUS_STORAGE_TOPIC: "shopflow_connect_statuses"
      CONNECT_CONFIG_STORAGE_REPLICATION_FACTOR: "3"
      CONNECT_OFFSET_STORAGE_REPLICATION_FACTOR: "3"
      CONNECT_STATUS_STORAGE_REPLICATION_FACTOR: "3"
    healthcheck:
      test: ["CMD-SHELL", "curl -sf http://localhost:8083/connectors &gt;/dev/null"]
      interval: 10s
      timeout: 5s
      retries: 12

  connect-init:
    image: curlimages/curl:8.10.1
    networks: [shopflow-net]
    depends_on:
      kafka-connect: { condition: service_healthy }
    <span class="tok-comment"># Flat JSON (only the .config object from Lesson 11.2); PUT .../config rejects {"name","config"} wrapper (use POST /connectors for the wrapped file)</span>
    volumes: ["./infra/debezium-outbox-connector-config.json:/connector-config.json:ro"]
    command: ["sh", "-c", "curl -sf -X PUT -H 'Content-Type: application/json' --data @/connector-config.json http://kafka-connect:8083/connectors/shopflow-order-outbox-connector/config"]

  order-service:
    build: ./services/order-service
    networks: [shopflow-net]
    ports: ["127.0.0.1:8081:8081"]
    stop_grace_period: 30s
    depends_on:
      connect-init: { condition: service_completed_successfully }
    environment:
      SPRING_KAFKA_BOOTSTRAP_SERVERS: "kafka-1:9092,kafka-2:9092,kafka-3:9092"
      SPRING_DATASOURCE_URL: "jdbc:postgresql://postgres:5432/shopflow_orders"
      SPRING_DATASOURCE_USERNAME: "shopflow"
      SPRING_DATASOURCE_PASSWORD: "shopflow_dev_only"

  payment-service:
    build: ./services/payment-service
    networks: [shopflow-net]
    ports: ["127.0.0.1:8082:8082"]
    stop_grace_period: 30s
    depends_on:
      kafka-init: { condition: service_completed_successfully }
      postgres: { condition: service_healthy }
    environment:
      SPRING_KAFKA_BOOTSTRAP_SERVERS: "kafka-1:9092,kafka-2:9092,kafka-3:9092"
      SPRING_DATASOURCE_URL: "jdbc:postgresql://postgres:5432/shopflow_payments"
      SPRING_DATASOURCE_USERNAME: "shopflow"
      SPRING_DATASOURCE_PASSWORD: "shopflow_dev_only"

  inventory-service:
    build: ./services/inventory-service
    container_name: shopflow-inventory-service
    networks: [shopflow-net]
    ports: ["127.0.0.1:3001:3001"]
    stop_grace_period: 30s
    depends_on:
      kafka-init: { condition: service_completed_successfully }
      postgres: { condition: service_healthy }
    environment:
      KAFKA_BROKERS: "kafka-1:9092,kafka-2:9092,kafka-3:9092"
      DATABASE_URL: "postgresql://shopflow:shopflow_dev_only@postgres:5432/shopflow_inventory"

  notification-service:
    build: ./services/notification-service
    networks: [shopflow-net]
    ports: ["127.0.0.1:3002:3002"]
    stop_grace_period: 30s
    depends_on:
      kafka-init: { condition: service_completed_successfully }
      postgres: { condition: service_healthy }
    environment:
      KAFKA_BROKERS: "kafka-1:9092,kafka-2:9092,kafka-3:9092"
      DATABASE_URL: "postgresql://shopflow:shopflow_dev_only@postgres:5432/shopflow_notifications"
      NOTIFY_SANDBOX: "true"

  kafka-exporter:
    image: danielqsj/kafka-exporter:v1.8.0
    networks: [shopflow-net]
    depends_on:
      kafka-1: { condition: service_healthy }
    command: ["--kafka.server=kafka-1:9092", "--kafka.server=kafka-2:9092", "--kafka.server=kafka-3:9092"]

  postgres-exporter:
    image: prometheuscommunity/postgres-exporter:v0.15.0
    networks: [shopflow-net]
    depends_on:
      postgres: { condition: service_healthy }
    environment:
      DATA_SOURCE_NAME: "postgresql://shopflow:shopflow_dev_only@postgres:5432/shopflow_orders?sslmode=disable"

  prometheus:
    image: prom/prometheus:v2.54.1
    networks: [shopflow-net]
    ports: ["127.0.0.1:9090:9090"]
    volumes:
      - ./infra/prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - ./infra/shopflow-alerts.yml:/etc/prometheus/shopflow-alerts.yml:ro

  grafana:
    image: grafana/grafana:11.2.0
    networks: [shopflow-net]
    ports: ["127.0.0.1:3000:3000"]
    depends_on: [prometheus]
    volumes:
      - ./infra/grafana/provisioning:/etc/grafana/provisioning:ro

networks:
  shopflow-net: {}
volumes:
  kafka1_data: {}
  kafka2_data: {}
  kafka3_data: {}
  pg_data: {}</code></pre>

<p><strong>Connecting from your host machine vs inside Docker:</strong> Containers inside <code>shopflow-net</code> (your 4 services, Debezium, <code>kafka-exporter</code>, or <code>docker exec kafka-1 ...</code>) talk to Kafka over the <code>INTERNAL</code> listener at <code>kafka-1:9092,kafka-2:9092,kafka-3:9092</code>. Whenever you run a CLI tool (such as <code>kcat</code> or <code>kafka-console-consumer.sh</code>) or a local IDE process <strong>from your host machine outside Docker</strong>, point it to the <code>EXTERNAL</code> listener ports instead: <code>bootstrap.servers=localhost:19092,localhost:29092,localhost:39092</code>. Note also that <code>./infra/init-dbs.sql</code> creates all four isolated logical databases (<code>shopflow_orders</code>, <code>shopflow_inventory</code>, <code>shopflow_payments</code>, <code>shopflow_notifications</code>) on the single local PostgreSQL instance so each service keeps strict database-per-service ownership via its own <code>SPRING_DATASOURCE_URL</code> or <code>DATABASE_URL</code>.</p>

<p>Notice three defensive operational details baked directly into that file: (1) <code>prometheus</code> and <code>grafana</code> bind strictly to <code>127.0.0.1</code> so they are never exposed to the public internet, (2) <code>kafka-connect</code> does NOT expose port <code>8083</code> to the host at all (only reachable inside <code>shopflow-net</code>), and (3) every broker and microservice sets <code>stop_grace_period: 30s</code> so <code>docker compose down</code> gives brokers time for controlled shutdown and consumers time to finish in-flight batches before committing offsets.</p>

<h3>2. Monitoring ShopFlow with Prometheus &amp; Grafana: tracing lag across 4 chained consumer groups</h3>
<p>Imagine driving a truck down a steep mountain pass with four separate gauges on your dashboard: engine RPM, coolant temperature, oil pressure, and brake wear. If someone replaces all four gauges with a single "average truck health" bar, your brakes can overheat to zero while the average still looks green. In <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a> you learned the general JMX/lag theory; here we wire the exact <strong>4-panel Grafana dashboard for ShopFlow</strong> so you can trace any bottleneck across our 4 chained consumer groups in under 30 seconds.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Panel 1 — Per-Partition Lag across 4 Consumer Groups</div><div class="lz-nsub">Tracks <code>kafka_consumergroup_lag</code> split by <code>(consumergroup, topic, partition)</code> for <code>cg.inventory.reservation</code> → <code>cg.payment.checkout</code> → <code>cg.order.saga-coordinator</code> → <code>cg.notification.mailer</code>. Never hide individual partitions behind <code>sum()</code> alone.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Panel 2 — Time Lag vs SLO &amp; Stall Detector</div><div class="lz-nsub">Divides offset lag by consumption rate (<code>lag / rate(current_offset[2m])</code>) AND checks whether <code>increase(current_offset[2m]) == 0</code> while <code>lag &gt; 0</code> — catching a single stuck consumer thread immediately.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Panel 3 — Cluster Safety: URP, UnderMinIsr &amp; KRaft Quorum</div><div class="lz-nsub">Shows <code>kafka_topic_partition_under_replicated_partition</code> (must return to <code>0</code> after a broker reboot) and active broker count so you separate broker faults from slow consumers.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Panel 4 — Saga Exceptions: DLT Rate &amp; Outbox WAL Lag</div><div class="lz-nsub">Plots <code>increase(shopflow_dlt_messages_total[5m])</code> (custom app counter exported by <code>inventory-service</code>, <code>payment-service</code>, and <code>notification-service</code> on DLT publishes) alongside PostgreSQL replication slot WAL lag for <code>shopflow_order_outbox_slot</code> from <code>postgres-exporter</code>.</div></div></div>
</div>

<table>
<thead><tr><th>Grafana Panel</th><th>PromQL Query (with <code>danielqsj/kafka-exporter</code> label <code>consumergroup</code>)</th><th>Healthy Steady State</th><th>First Action When Red</th></tr></thead>
<tbody>
<tr><td>1. Max Partition Lag per Group</td><td><code>max by (consumergroup, topic) (kafka_consumergroup_lag)</code></td><td>Near <code>0</code> (tiny sawtooth between commits)</td><td>Expand by <code>partition</code> label to check if 1 partition is hot/stuck or all 6 are rising.</td></tr>
<tr><td>2. Stalled Partition Detector</td><td><code>(kafka_consumergroup_lag &gt; 0) and (increase(kafka_consumergroup_current_offset[2m]) == 0)</code></td><td>Empty result (<code>0</code> series)</td><td>Inspect that exact pod's thread dump / event loop; trigger offset-progress restart.</td></tr>
<tr><td>3. Under-Replicated Partitions</td><td><code>sum(kafka_topic_partition_under_replicated_partition)</code></td><td><code>0</code></td><td>Run <code>kafka-topics.sh --under-replicated-partitions</code> and check broker container logs/disk.</td></tr>
<tr><td>4. Dead-Letter Topic Spike</td><td><code>sum by (topic) (increase(shopflow_dlt_messages_total[5m])) &gt; 0</code></td><td><code>0</code></td><td>Read DLT headers (<code>exception-message</code>, <code>correlation-id</code>); fix bug before replaying.</td></tr>
</tbody>
</table>

<h4>Demo 2 (live HTTP server on <code>127.0.0.1:20047</code>): Scraping real <code>/metrics</code> and catching a "stuck while healthy" payment consumer</h4>
<p>This script starts a real <code>node:http</code> server on <code>127.0.0.1:20047</code> exposing Prometheus Text Exposition Format at <code>/metrics</code> plus two liveness probes — <code>/health/live-naive</code> (shallow TCP check) and <code>/health/live-progress</code> (offset-progress check inspired by Cloudflare's 2023 architecture). At tick 4, partition <code>P2</code> inside <code>cg.payment.checkout</code> stalls while <code>P0</code> and <code>P1</code> keep moving, and at tick 5 one poison pill hits <code>shopflow.payment.dlt.v1</code>:</p>
<pre><code class="language-bash">node chay/kafka-11-3-van-hanh/02-mo-phong-grafana-lag-va-canh-bao.mjs</code></pre>
<p>Output from a live local scrape (macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Server /metrics thật lắng nghe tại http://127.0.0.1:20047 | ORDER_RATE=24/nhịp | STALL_PARTITION=P2 | SLO=5s | RESTART_TICK=8

Nhịp 03 | cg.payment sumLag= 0 | P2: lag= 0 deltaOff=8 timeLag=0s | live-naive=200 live-progress=200 | alerts=[NONE]
Nhịp 05 | cg.payment sumLag=16 | P2: lag=16 deltaOff=0 timeLag=4s | live-naive=200 live-progress=200 | alerts=[ShopFlowPartitionStalled(P2), ShopFlowDltSpike(+1)]
Nhịp 07 | cg.payment sumLag=32 | P2: lag=32 deltaOff=0 timeLag=8s | live-naive=200 live-progress=503 | alerts=[ShopFlowPartitionStalled(P2), ShopFlowConsumerTimeLagHigh(8s&gt;5s)]
Nhịp 08 | cg.payment sumLag=24 | P2: lag=24 deltaOff=16 timeLag=6s | live-naive=200 live-progress=200 | alerts=[ShopFlowConsumerTimeLagHigh(6s&gt;5s)]
Nhịp 12 | cg.payment sumLag= 0 | P2: lag= 0 deltaOff=8 timeLag=0s | live-naive=200 live-progress=200 | alerts=[NONE]

=== Trích xuất thật từ GET http://127.0.0.1:20047/metrics tại nhịp 07 (đỉnh sự cố) ===
  kafka_consumergroup_lag{consumergroup="cg.payment.checkout",topic="shopflow.inventory.events.v1",partition="0"} 0
  kafka_consumergroup_lag{consumergroup="cg.payment.checkout",topic="shopflow.inventory.events.v1",partition="1"} 0
  kafka_consumergroup_lag{consumergroup="cg.payment.checkout",topic="shopflow.inventory.events.v1",partition="2"} 32
  kafka_consumergroup_current_offset{consumergroup="cg.payment.checkout",topic="shopflow.inventory.events.v1",partition="0"} 56
  kafka_consumergroup_current_offset{consumergroup="cg.payment.checkout",topic="shopflow.inventory.events.v1",partition="1"} 56
  kafka_consumergroup_current_offset{consumergroup="cg.payment.checkout",topic="shopflow.inventory.events.v1",partition="2"} 24
  # HELP shopflow_dlt_messages_total Messages routed to dead-letter topics
  # TYPE shopflow_dlt_messages_total counter
  shopflow_dlt_messages_total{topic="shopflow.payment.dlt.v1"} 1
  # HELP kafka_topic_partition_under_replicated_partition Count of URP partitions
  # TYPE kafka_topic_partition_under_replicated_partition gauge
  kafka_topic_partition_under_replicated_partition{cluster="shopflow"} 0

TỔNG KẾT GRAFANA: maxLag(P2)=32 | báo Kẹt tại nhịp=5 | báo TimeLag tại nhịp=6 | DLT=1 | lag cuối nhịp 12=0</div>

<p>Look at tick 07 in that real scrape: <code>P0</code> and <code>P1</code> both have <code>lag=0</code> and committed offset <code>56</code>, while <code>P2</code> is frozen at offset <code>24</code> with <code>lag=32</code> (<code>timeLag=8s &gt; SLO 5s</code>). The naive TCP liveness probe <code>/health/live-naive</code> still smiles and returns <strong>HTTP 200</strong>, whereas <code>/health/live-progress</code> returns <strong>HTTP 503</strong>! As soon as the stalled worker restarts at tick 8, its consumption speed jumps to <code>deltaOff=16</code> and drains lag cleanly back to <code>0</code> by tick 12.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Alerting only on total group lag (<code>sum</code>) with a static threshold and using shallow TCP liveness probes.</strong> During a flash sale, <code>sum(lag) = 32</code> across 3 partitions looks completely normal if you expect 500 messages/sec — so a static total-lag alert stays silent for hours while one-third of all customers never get their payment confirmed! Worse, a TCP-only Docker/Kubernetes liveness probe sees an open socket to <code>kafka-1:9092</code> and never restarts the stuck process. Pair per-partition stall alerts (<code>lag &gt; 0 and increase(offset[2m]) == 0</code>) with an offset-progress probe so stuck partitions are caught in seconds.</p></div>

<h4>Real Prometheus Configuration &amp; ShopFlow Alert Rules</h4>
<p>Drop these two files into <code>infra/</code> alongside <code>docker-compose.yml</code>. <em>(Not executed in this article — requires Prometheus and Grafana via Docker on your machine; equivalent metric scraping and alert evaluation ran live in Demo 2 above.)</em></p>
<pre><code class="language-yaml"><span class="tok-comment"># infra/prometheus.yml</span>
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - /etc/prometheus/shopflow-alerts.yml

scrape_configs:
  - job_name: kafka-exporter
    static_configs:
      - targets: ["kafka-exporter:9308"]

  - job_name: postgres-exporter
    static_configs:
      - targets: ["postgres-exporter:9187"]

  - job_name: shopflow-spring-services
    metrics_path: /actuator/prometheus
    static_configs:
      - targets: ["order-service:8081", "payment-service:8082"]

  - job_name: shopflow-node-services
    metrics_path: /metrics
    static_configs:
      - targets: ["inventory-service:3001", "notification-service:3002"]</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># infra/shopflow-alerts.yml — danielqsj/kafka-exporter exports label "consumergroup" (not "group")</span>
groups:
  - name: shopflow-kafka-health
    rules:
      - alert: ShopFlowPartitionStalled
        expr: (kafka_consumergroup_lag{consumergroup=~"cg&#92;&#92;..*"} &gt; 0) and (increase(kafka_consumergroup_current_offset{consumergroup=~"cg&#92;&#92;..*"}[2m]) == 0)
        for: 1m
        labels: { severity: critical }
        annotations:
          summary: "Partition {{ $labels.partition }} in {{ $labels.consumergroup }} stopped advancing"

      - alert: ShopFlowConsumerTimeLagHigh
        expr: |
          (kafka_consumergroup_lag{consumergroup=~"cg&#92;&#92;..*"} / clamp_min(rate(kafka_consumergroup_current_offset{consumergroup=~"cg&#92;&#92;..*"}[2m]), 0.1)) &gt; 30
        for: 2m
        labels: { severity: warning }
        annotations:
          summary: "Estimated time lag exceeds 30s for {{ $labels.consumergroup }} on {{ $labels.topic }}"

      - alert: ShopFlowUnderReplicatedPartitions
        expr: sum(kafka_topic_partition_under_replicated_partition) &gt; 0
        for: 2m
        labels: { severity: critical }
        annotations:
          summary: "ShopFlow Kafka cluster has under-replicated partitions — check broker health"

      - alert: ShopFlowDltSpike
        expr: sum by (topic) (increase(shopflow_dlt_messages_total[5m])) &gt; 0
        for: 0m
        labels: { severity: warning }
        annotations:
          summary: "New poison-pill records landed in DLT {{ $labels.topic }}"</code></pre>

<p><strong>Where each metric actually comes from (do not mix up scrape targets):</strong> (1) <code>kafka_consumergroup_lag</code>, <code>kafka_consumergroup_current_offset</code> and <code>kafka_topic_partition_under_replicated_partition</code> are scraped from <code>kafka-exporter:9308/metrics</code> (which uses the label <code>consumergroup</code>, matching <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>); (2) <code>shopflow_dlt_messages_total{topic="..."}</code> is a <strong>custom application counter</strong> incremented and exported by <code>inventory-service</code> (<code>:3001/metrics</code>), <code>payment-service</code> (<code>:8082/actuator/prometheus</code>), and <code>notification-service</code> (<code>:3002/metrics</code>) whenever they publish a poison pill to a DLT — it does <em>not</em> come from <code>kafka-exporter</code>; and (3) Outbox replication slot WAL lag for <code>shopflow_order_outbox_slot</code> is scraped via <code>postgres-exporter:9187/metrics</code> (or checked directly in <code>psql</code> using <code>SELECT slot_name, active, pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn) AS wal_lag_bytes FROM pg_replication_slots WHERE slot_name = 'shopflow_order_outbox_slot';</code> when Grafana is unavailable).</p>

<h3>3. Breaking it on purpose: killing a broker and a consumer mid-traffic (ShopFlow GameDay)</h3>
<p>Why do hospitals and apartment buildings run fire drills at 2:00 PM on a Tuesday instead of waiting for a real fire at 2:00 AM? Because an untested backup generator is not a backup — it is a hope. In Kafka operations, a <strong>chaos drill (GameDay fault injection)</strong> is how you verify that <code>RF=3</code>, <code>min.insync.replicas=2</code>, <code>acks=all</code>, Transactional Outbox and <code>processed_events</code> actually work together under pressure.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Measure Steady State</span><span class="lz-d">Confirm 3/3 KRaft brokers alive, <code>URP=0</code>, all 4 consumer groups at <code>lag ≈ 0</code>, and continuous test orders reaching <code>CONFIRMED</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write Hypothesis</span><span class="lz-d">Predict what MUST happen: "Killing <code>kafka-2</code> raises URP temporarily, keeps writes succeeding, loses 0 orders, and returns URP to 0 after restart."</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Inject Fault</span><span class="lz-d">Execute <code>docker kill -s SIGKILL kafka-2</code> (hard power-off) mid-burst — then test double-broker outage and consumer mid-batch kill.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Observe Live Signals</span><span class="lz-d">Watch Grafana URP spike, KRaft leader failover, write rejections (<code>NotEnoughReplicasException</code> / <code>NotLeaderOrFollowerException</code>) when 2/3 fail, and Debezium pausing safely on Outbox.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Recover &amp; Reconcile</span><span class="lz-d">Restart killed containers, wait for <code>URP=0</code> &amp; <code>lag=0</code>, then run SQL reconciliation: <code>CONFIRMED + remaining_stock == initial_stock</code>.</span></div>
</div>

<h4>Demo 3 (live simulation): 3-Broker Chaos Drill comparing weak <code>acks=1</code>, Production ShopFlow, and the <code>min.isr=3</code> trap</h4>
<p>Run this standalone simulation to watch all three configurations get hit by abrupt broker/consumer crashes across 36 orders and 30 units of stock:</p>
<pre><code class="language-bash">node chay/kafka-11-3-van-hanh/03-mo-phong-tat-broker-va-chaos-shopflow.mjs</code></pre>
<p>Output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: TOTAL_ORDERS=36 INITIAL_STOCK=30 FOLLOWER_LAG=4 KILL_BROKER=kafka-2

=== KỊCH BẢN A (SAI): RF=3, min.insync.replicas=1, acks=1 + kill 1 broker ===
  Producer nhận ACK OK=36 | MẤT ÂM THẦM sau failover=8 đơn (0 lỗi báo về app!)
  Đơn CONFIRMED=28 (đáng lẽ 30) | tồn kho cuối=2 =&gt; LỆCH ĐỐI SOÁT!

=== KỊCH BẢN B (CHUẨN SHOPFLOW): RF=3, min.insync.replicas=2, acks=all + Outbox + processed_events ===
  Nhịp 03 [CHAOS #1]: docker kill kafka-2 -&gt; sống=2/3, quorum=true, URP=6/6, UnderMinIsr=0/6
  Nhịp 06 [CHAOS #2]: docker stop kafka-3 -&gt; sống=1/3, quorum=false, URP=6/6, UnderMinIsr=6/6 (tạm chặn ghi an toàn)
  Nhịp 08 [PHỤC HỒI]: bật lại kafka-2 &amp; kafka-3 -&gt; sống=3/3, quorum=true, URP=0/6
  Nhịp 09 [CHAOS #3]: docker kill inventory-service-1 sau COMMIT DB / trước commit offset -&gt; giao lại 2 bản ghi
  Kết quả: tổng đơn=36 | CONFIRMED=30 | từ chối hết hàng=6 | tồn kho=0
  Đối soát kho: (CONFIRMED 30 + tồn 0) - ban đầu 30 = 0 (sai lệch=0)
  Mất âm thầm=0 | chặn ghi khi mất 2/3 broker=10 (NotEnoughReplicas=3, NoLeader/Timeout=7) | outbox tồn đọng cuối=0
  Giao lại khi kill consumer=2 | processed_events chặn trùng=2 | đỉnh URP=6/6 -&gt; cuối URP=0/6 | lag cuối=0

=== KỊCH BẢN C (BẪY CẤU HÌNH): RF=3, min.insync.replicas=3, acks=all + stop 1 broker ===
  Broker sống=2/3 | UnderMinIsr=6/6 | ghi thử=12 -&gt; BỊ TỪ CHỐI=12/12 (mất toàn bộ chịu lỗi!)</div>

<p>Compare those three numbers side by side — this is the entire operational justification for every chapter you studied:</p>
<ul>
<li><strong>Scenario A (<code>acks=1, min.insync.replicas=1</code>)</strong>: killing <code>kafka-2</code> causes <strong>8 paid orders to vanish silently</strong> while the producer logged <code>ACK OK=36</code> and zero errors! Reconciliation catches the damage too late (<code>CONFIRMED=28</code> instead of <code>30</code>, leaving 2 phantom items in stock).</li>
<li><strong>Scenario B (Production ShopFlow: <code>RF=3, min.insync.replicas=2, acks=all</code> + Outbox + <code>processed_events</code>)</strong>: survives <strong>three back-to-back kills</strong> — (1) hard-killing <code>kafka-2</code> keeps traffic flowing with <code>UnderMinIsr=0/6</code>; (2) taking down <code>kafka-3</code> too drops the KRaft cluster below majority quorum (<code>1/3 &lt; 2/3</code>) and triggers <strong>two distinct write errors depending on partition leader placement</strong>: partitions whose leader still sits on the 1 surviving broker reject writes with <code>NotEnoughReplicasException</code> (ISR=1 &lt; 2; <code>3</code> rejections), while partitions whose leader lived on the 2 dead brokers lose their leader and cannot re-elect without quorum, failing with <code>NotLeaderOrFollowerException</code> / <code>TimeoutException</code> after <code>delivery.timeout.ms</code> (<code>7</code> rejections) — meanwhile committed orders wait safely in PostgreSQL <code>outbox_events</code>; (3) hard-killing <code>inventory-service-1</code> mid-batch causes 2 redeliveries, both blocked cleanly by <code>processed_events</code> (<code>consumerDeduped=2</code>). Final audit: <strong><code>CONFIRMED 30 + stock 0 - initial 30 = 0 discrepancy</code></strong>, <code>silentLost=0</code>, <code>URP=0/6</code>, <code>lag=0</code>!</li>
<li><strong>Scenario C (<code>RF=3, min.insync.replicas=3</code>)</strong>: stopping a single broker (even for a routine security patch!) rejects <strong>12/12 writes immediately</strong>. You paid for 3 brokers and ended up with <em>worse</em> availability than 1 broker!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing <code>docker stop</code> with <code>docker kill -s SIGKILL</code>, or setting <code>min.insync.replicas = replication.factor</code>.</strong> <code>docker stop</code> sends <code>SIGTERM</code>, allowing Kafka to execute Controlled Shutdown (gracefully transferring leadership before exiting) and giving consumers time to commit offsets. That tests a planned maintenance restart — NOT a sudden power failure or OOM kill (<code>Exit 137</code>). Always run both: <code>docker stop</code> to verify zero-glitch rolling restarts, and <code>docker kill -s SIGKILL</code> to test ugly crash failover! And keep <code>min.insync.replicas = RF - 1</code> (<code>2</code> for <code>RF=3</code>) so losing one broker never halts writes.</p></div>

<h3>4. Real Chaos Playbook &amp; Verification Commands on Your Local Docker Cluster</h3>
<p>Once your ShopFlow cluster is running via <code>docker compose up -d</code> on your machine, run this exact 4-drill checklist in one terminal while keeping Grafana open at <code>http://127.0.0.1:3000</code> in your browser. <em>(Not executed in this article — requires Docker Engine and Apache Kafka 4.4.0 containers on your machine; equivalent cluster state transitions and reconciliation ran in Demo 3 above.)</em></p>
<pre><code class="language-bash"><span class="tok-comment"># 1) Verify steady state: 3 KRaft voters, 0 URP, 4 active consumer groups</span>
docker exec kafka-1 /opt/kafka/bin/kafka-metadata-quorum.sh --bootstrap-server kafka-1:9092 describe --status
docker exec kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --describe --under-replicated-partitions
docker exec kafka-1 /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server kafka-1:9092 --describe --all-groups

<span class="tok-comment"># 2) Chaos Drill #1: abrupt power-loss of 1 broker (kafka-2) during order burst</span>
docker kill -s SIGKILL kafka-2
<span class="tok-comment"># Observe: kafka-topics --under-replicated-partitions shows URP &gt; 0,</span>
<span class="tok-comment"># while --under-min-isr-partitions stays EMPTY (because 2/3 &gt;= min.insync.replicas=2).</span>
docker exec kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --describe --under-min-isr-partitions

<span class="tok-comment"># 3) Recover kafka-2 and wait until URP drops back to 0, then rebalance preferred leaders</span>
docker start kafka-2
docker exec kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --describe --under-replicated-partitions
docker exec kafka-1 /opt/kafka/bin/kafka-leader-election.sh --bootstrap-server kafka-1:9092 --election-type PREFERRED --all-topic-partitions

<span class="tok-comment"># 4) Chaos Drill #2: kill inventory-service mid-batch, then restart and verify lag drains to 0</span>
docker kill -s SIGKILL shopflow-inventory-service
sleep 5
docker start shopflow-inventory-service

<span class="tok-comment"># 5) End-to-End SQL Reconciliation Proof (zero lost orders, zero negative stock, zero double charges)</span>
docker exec shopflow-postgres psql -U shopflow -d shopflow_orders -c "
  SELECT status, count(*) FROM orders GROUP BY status ORDER BY status;
  SELECT count(*) AS stuck_outbox FROM outbox_events;
"
docker exec shopflow-postgres psql -U shopflow -d shopflow_inventory -c "
  SELECT sku, available_qty, reserved_qty FROM sku_stock ORDER BY sku;
  SELECT count(*) AS processed_count FROM processed_events;
"</code></pre>

<p>When you run <code>kafka-consumer-groups.sh --describe --all-groups</code> on your machine, pay attention to four columns: <code>CURRENT-OFFSET</code> (next offset to read), <code>LOG-END-OFFSET</code> (latest record written), <code>LAG</code> (<code>LOG-END-OFFSET - CURRENT-OFFSET</code>), and <code>CONSUMER-ID / HOST</code> (confirming every partition is owned by an active pod and no partition sits unassigned).</p>

<h4>Implementing an Offset-Progress Health Endpoint in Node.js (<code>inventory-service</code>) and Spring Boot (<code>payment-service</code>)</h4>
<p>Do not rely on a dumb HTTP 200 <code>/health</code> route that only checks whether Express or Tomcat is listening — and avoid a subtle bug where lag is only updated <em>after</em> a batch finishes (if the previous batch ended at <code>lag=0</code> and the consumer deadlocks when the next message arrives, the flag would stay <code>false</code> and return HTTP 200 forever!). Instead, mark <code>inFlight</code> as soon as a batch starts <em>and</em> refresh broker-side lag from an independent periodic <code>AdminClient</code> check outside the consumer loop. <em>(Illustrative production code — not executed here; equivalent HTTP 200 vs 503 behavior ran live in Demo 2 above.)</em></p>
<pre><code class="language-typescript"><span class="tok-comment">// services/inventory-service/src/health.ts (Node.js TypeScript)</span>
export class ProgressHealthTracker {
  private lastOffsetAdvancedAt = Date.now();
  private workPendingSince: number | null = null;
  private inFlight = false;
  private externalLag = 0;

  <span class="tok-comment">// Call right when eachBatch() starts so an in-batch hang is caught even if prior lag was 0</span>
  markBatchStarted() {
    this.inFlight = true;
    this.workPendingSince ??= Date.now();
  }

  <span class="tok-comment">// Call on a separate timer via Kafka AdminClient (independent of the consumer poll loop)</span>
  updateExternalLag(totalLag: number) {
    this.externalLag = totalLag;
    if (totalLag &gt; 0) this.workPendingSince ??= Date.now();
    else if (!this.inFlight) this.workPendingSince = null;
  }

  markBatchProcessed(recordCount: number, remainingLag: number) {
    const now = Date.now();
    this.inFlight = false;
    this.externalLag = remainingLag;
    if (recordCount &gt; 0) this.lastOffsetAdvancedAt = now;
    this.workPendingSince = remainingLag &gt; 0 ? now : null;
  }

  isLive(maxStallMs = 60_000): boolean {
    if (!this.inFlight &amp;&amp; this.externalLag === 0) return true; // idle partition is healthy
    const baseline = Math.max(this.lastOffsetAdvancedAt, this.workPendingSince ?? 0);
    return Date.now() - baseline &lt; maxStallMs;
  }
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// services/payment-service/src/main/java/com/shopflow/payment/KafkaProgressHealthIndicator.java</span>
@Component
public class KafkaProgressHealthIndicator implements HealthIndicator {
  private final AtomicLong lastAdvanceEpochMs = new AtomicLong(System.currentTimeMillis());
  private final AtomicLong workPendingSinceMs = new AtomicLong(0L);
  private final AtomicBoolean inFlight = new AtomicBoolean(false);
  private final AtomicLong externalLag = new AtomicLong(0L);

  <span class="tok-comment">// Call at listener entry before business logic so a deadlock inside @KafkaListener is detected</span>
  public void markBatchStarted() {
    inFlight.set(true);
    workPendingSinceMs.compareAndSet(0L, System.currentTimeMillis());
  }

  <span class="tok-comment">// Call from a separate @Scheduled AdminClient poller to catch poll-loop / rebalance deadlocks</span>
  public void updateExternalLag(long totalLag) {
    externalLag.set(totalLag);
    if (totalLag &gt; 0) workPendingSinceMs.compareAndSet(0L, System.currentTimeMillis());
    else if (!inFlight.get()) workPendingSinceMs.set(0L);
  }

  public void recordProgress(int recordCount, long remainingLag) {
    long now = System.currentTimeMillis();
    inFlight.set(false);
    externalLag.set(remainingLag);
    if (recordCount &gt; 0) lastAdvanceEpochMs.set(now);
    workPendingSinceMs.set(remainingLag &gt; 0 ? now : 0L);
  }

  @Override
  public Health health() {
    if (!inFlight.get() &amp;&amp; externalLag.get() == 0L) {
      return Health.up().withDetail("state", "idle").build();
    }
    long baseline = Math.max(lastAdvanceEpochMs.get(), workPendingSinceMs.get());
    long stalledMs = System.currentTimeMillis() - baseline;
    if (stalledMs &gt; 60_000L) {
      return Health.down().withDetail("reason", "consumer-offset-stalled")
          .withDetail("stalledMs", stalledMs).build();
    }
    return Health.up().withDetail("stalledMs", stalledMs).build();
  }
}</code></pre>

<h3>5. "What if…", real-world evidence, cuongthai.com lessons and attacker mindset</h3>
<p>Before you trust your operational playbook, stress-test it with four "what if" edge cases:</p>
<ol>
<li><strong>What if <code>kafka-2</code> comes back with a wiped disk (empty volume) instead of its old log segments?</strong> Because <code>RF=3</code> and <code>kafka-1</code>/<code>kafka-3</code> still hold full copies in ISR, <code>kafka-2</code> rejoins with a fresh log dir and streams all segments back from the leaders until <code>URP</code> returns to <code>0</code>. However, remember from <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a>: copying gigabytes back at full NIC speed can saturate production traffic unless you apply replication throttling (<code>leader.replication.throttled.rate</code> / <code>follower.replication.throttled.rate</code>) and remember to remove the throttle afterward.</li>
<li><strong>What if Prometheus or Grafana itself crashes right in the middle of a broker outage?</strong> Losing your dashboard does <em>not</em> stop Kafka from serving orders — monitoring is out-of-band. That is why every runbook also keeps raw CLI fallback commands (<code>kafka-topics.sh --under-replicated-partitions</code>, <code>kafka-consumer-groups.sh --describe</code>) so an engineer can diagnose the cluster even when Grafana is dark.</li>
<li><strong>What if Debezium Connect dies for 15 minutes while customers keep placing orders?</strong> Because <code>order-service</code> writes orders + <code>outbox_events</code> atomically inside PostgreSQL, zero orders are lost while Connect is down. The risk shifts to <strong>PostgreSQL disk space</strong>: the inactive replication slot <code>shopflow_order_outbox_slot</code> pins WAL files so Postgres cannot recycle them. Always monitor WAL slot lag (Panel 4) and configure <code>max_slot_wal_keep_size</code> in PostgreSQL so a dead connector can never fill the database disk.</li>
<li><strong>What if an engineer accidentally runs the chaos script against staging or production instead of local Docker?</strong> Never ship a naked <code>docker kill kafka-2</code> script without a safety guard! Require an explicit environment check (<code>[ "&#36;{SHOPFLOW_ENV}" = "local-chaos" ] || exit 1</code>) and print the target Docker context before stopping any container.</li>
</ol>

<p><strong>Verified industry evidence:</strong></p>
<ul>
<li><strong>Cloudflare (24/01/2023)</strong> — in their official engineering post <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em> (<a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">blog.cloudflare.com</a>), Cloudflare documented running Kafka consumers on Kubernetes where traditional liveness probes only verified broker connectivity, leaving deadlocked consumers marked "healthy" indefinitely. Switching liveness decisions to track whether committed offsets and lag actually make progress let the platform restart stuck consumers automatically — the exact pattern reproduced in Demo 2.</li>
<li><strong>Cloudflare (19/07/2022)</strong> — in <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (<a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">blog.cloudflare.com</a>), Cloudflare noted operating Kafka in production since 2014 across 14 separate clusters (~330 nodes across multiple data centers) to isolate blast radius and simplify upgrades — showing why production teams avoid dumping every unrelated workload onto a single giant broker cluster.</li>
<li><strong>Google SRE Book</strong> — <em>"Addressing Cascading Failures"</em> (<a href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">sre.google</a>) explains how retry storms and unhealthy healthchecks amplify a single slow node into a cluster-wide outage unless you cap retries, monitor saturation, and practice recovery drills before real traffic hits.</li>
</ul>

<div class="note-ct"><strong>Real operational lessons from <code>cuongthai.com</code> applied to ShopFlow:</strong>
<ul>
<li><strong>02/07/2026 (missing route 404 → mandatory smoke-test gate)</strong>: an incomplete build shipped without mounting <code>/api/v1/gifs</code>, returning 404 after deploy — which led to adding a post-deploy smoke-test. In ShopFlow (Demo 1 Wave 5), we do the exact same thing: never declare <code>docker compose up</code> green until a canary order travels through Outbox → Kafka → Inventory → Payment → <code>CONFIRMED</code>.</li>
<li><strong>18/08/2026 (wrong Dockerfile Alpine/musl → 7-minute 502 outage &amp; <code>no space left on device</code> at 1.8 GB)</strong>: "build green does not mean container runs cleanly," and building heavy images on the same 6 GB RAM VPS that hosts PostgreSQL caused OOM kills (<code>Exit 137</code>) and disk exhaustion. On ShopFlow, build images cleanly, set memory/disk hygiene, and monitor broker/PostgreSQL disk headroom alongside lag.</li>
<li><strong>03/07/2026 &amp; 06/07/2026 (racing deploys → 500 errors &amp; <code>Exited (137)</code>)</strong>: two concurrent deploy workflows raced each other and left orphaned containers. That is why ShopFlow uses a single deterministic startup wave order and explicit <code>stop_grace_period</code> instead of overlapping restarts.</li>
<li>Test keys in the wrong place (<strong>real R2 &amp; real email credentials in dev/test → stray files &amp; bounced emails)</strong>: running local tests against live keys polluted production. In ShopFlow's Compose file, <code>NOTIFY_SANDBOX=true</code> is hard-locked in local/test so chaos drills can fire thousands of test orders with <strong>0 real emails sent</strong>.</li>
</ul>
</div>

<div class="callout danger"><p><strong>Attacker mindset (hypothetical scenarios — not attributed to any named company):</strong></p>
<ol>
<li><strong>Scenario 1 — Exposed Kafka Connect REST (<code>:8083</code>) or unauthenticated Grafana/Prometheus port:</strong> If a team copies a tutorial <code>docker-compose.yml</code> onto a cloud VM and publishes <code>8083:8083</code> or <code>9090:9090</code> on <code>0.0.0.0</code> without authentication, an attacker can scan and hit <code>DELETE /connectors/shopflow-order-outbox-connector</code> (silently halting all order propagation) or <code>POST /connectors</code> with a rogue Sink connector that exfiltrates entire Kafka topics — or even reads plaintext DB credentials from connector configs! <em>Defense:</em> never bind <code>8083</code>/<code>9090</code> to <code>0.0.0.0</code>, isolate infrastructure on private Docker/VPC networks, enable TLS + SASL + ACLs as taught in <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>, and load connector secrets from a vault/external secret provider rather than raw JSON.</li>
<li><strong>Scenario 2 — Targeted Poison-Pill / Retry-Storm DoS during single-broker maintenance:</strong> Suppose an attacker discovers an order payload edge case that causes <code>payment-service</code> to throw an unhandled exception or sleep until timeout, and floods it right while one Kafka broker is restarting (<code>URP &gt; 0</code>). Without a bounded retry count + DLT (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>) and API input validation, the flood triggers rebalance storms and CPU/disk saturation across the surviving 2 brokers. <em>Defense:</em> validate strictly at <code>order-service</code> ingress, enforce strict rate limits per IP/user, bound consumer retries before routing to DLT, and abort planned maintenance immediately if DLT rate or broker saturation crosses thresholds.</li>
</ol>
</div>

<h3>How teams do this in production</h3>
<ul>
<li><strong>Declarative infrastructure &amp; topic GitOps:</strong> Production teams never create topics or Debezium connectors by hand in a UI. Topics, retention, <code>min.insync.replicas</code>, ACLs and Connect configs live in Git and apply via Terraform, Strimzi CRDs (on Kubernetes) or CI pipelines after peer review.</li>
<li><strong>Pre-provisioned dashboards &amp; alert-to-runbook links:</strong> Grafana dashboards are committed as JSON under <code>provisioning/</code>, and every firing alert carries a direct runbook URL telling the on-call engineer exact CLI verification steps and abort conditions.</li>
<li><strong>Scheduled staging GameDays with quantitative acceptance criteria:</strong> Teams run quarterly chaos exercises in staging (killing a broker, pausing Debezium, killing a consumer pod mid-batch) and require automated reconciliation scripts to prove <code>discrepancy == 0</code> before signing off a major release.</li>
<li><strong>Controlled rolling restarts &amp; upgrade discipline:</strong> Before restarting any broker, automation verifies <code>URP == 0</code> and <code>ActiveControllerCount == 1</code>, waits for controlled shutdown (never <code>kill -9</code> during planned maintenance), and pauses until <code>URP</code> returns to <code>0</code> before touching the next broker (see <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a>).</li>
<li><strong>Strict environment isolation &amp; sandboxing:</strong> Staging and local chaos stacks use dedicated credentials, locked sandbox flags for email/payment gateways, and explicit environment guardrails inside every fault-injection script.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>Intern / Fresher — "You have 3 Kafka brokers with <code>replication.factor=3</code>. What happens to our order system if one broker dies?"</strong>
  <ul>
  <li><em>Model answer:</em> If <code>min.insync.replicas=2</code> and producers use <code>acks=all</code>, the remaining 2 brokers keep KRaft quorum alive, elect new leaders for partitions that lived on the dead broker, and continue accepting writes with zero data loss. <code>UnderReplicatedPartitions</code> rises temporarily until the dead broker returns and catches up.</li>
  <li><em>Follow-up "why":</em> "Why not set <code>min.insync.replicas=3</code> so all three copies always agree?" → Because losing just 1 broker drops ISR to 2 &lt; 3, blocking 100% of writes and turning a 3-broker cluster into a single point of failure (proven in Demo 3 Scenario C).</li>
  <li><em>Common mistake:</em> Saying "Kafka automatically keeps running with zero errors no matter how many brokers die" — forgetting KRaft majority quorum (needs 2/3) and <code>min.insync.replicas</code>.</li>
  </ul>
</li>
<li><strong>Junior (0–1 yr) — "Grafana shows total consumer lag for <code>cg.payment.checkout</code> is only 30 messages, and the container healthcheck is HTTP 200. Why are customers complaining their orders are stuck?"</strong>
  <ul>
  <li><em>Model answer:</em> Total group lag hides a single stalled partition (e.g., <code>P0=0, P1=0, P2=30</code> with offset delta = 0), and a shallow TCP/HTTP healthcheck only verifies the web server is listening, not that the Kafka poll loop is advancing. Check per-partition lag + <code>increase(current_offset[2m])</code> and switch liveness probes to track offset progress.</li>
  <li><em>Follow-up "why":</em> "Why not alert whenever lag &gt; 10 on any partition?" → High-throughput topics legitimately have brief bursts of hundreds of messages that drain in 500ms; alert on <em>time lag</em> vs SLO and on <em>zero offset progress while lag &gt; 0</em>.</li>
  <li><em>Common mistake:</em> Immediately scaling pods from 6 to 12 when there are only 6 partitions (the 6 extra pods sit completely idle).</li>
  </ul>
</li>
<li><strong>Mid-level (1–2 yrs) — "During a chaos drill we killed 2 out of 3 Kafka brokers at the same time. Are orders placed during that 2-minute outage lost?"</strong>
  <ul>
  <li><em>Model answer:</em> Not in ShopFlow's architecture. When 2/3 brokers die, KRaft loses majority quorum (<code>1/3 &lt; 2/3</code>) and writes fail cleanly with zero silent loss — specifically, partitions whose leader still lives on the 1 surviving broker reject writes with <code>NotEnoughReplicasException</code> if the ISR had already shrunk to 1 before quorum was lost (or simply time out if both brokers vanished at the same instant, because without quorum the ISR cannot shrink), whereas partitions whose leader was on the 2 dead brokers lose their leader (cannot re-elect without quorum) and fail with <code>NotLeaderOrFollowerException</code> / <code>TimeoutException</code> (after <code>delivery.timeout.ms</code>). Meanwhile, <code>order-service</code> already committed the orders and <code>outbox_events</code> rows atomically in PostgreSQL, so Debezium simply pauses retrying until a 2nd broker returns, restores quorum + ISR &ge; 2, and streams the backlog cleanly.</li>
  <li><em>Follow-up "why":</em> "What is the main operational risk if Kafka stays down for hours while Postgres keeps accepting orders?" → The PostgreSQL replication slot retains WAL segments until Debezium advances, risking disk exhaustion on Postgres unless <code>max_slot_wal_keep_size</code> and disk alerts are configured.</li>
  <li><em>Common mistake:</em> Claiming Kafka buffers writes inside the producer forever — producer buffers live in RAM and drop once <code>delivery.timeout.ms</code> expires or the service restarts; PostgreSQL Outbox is what provides durability across prolonged broker outages.</li>
  </ul>
</li>
<li><strong>Senior (3+ yrs) — "Design a repeatable chaos test for our 4-service Kafka order pipeline before Black Friday. How do you prove the system passed?"</strong>
  <ul>
  <li><em>Model answer:</em> Define steady-state SLIs (0 URP, p99 order confirmation time, DLT = 0), run scripted fault injections in staging under realistic flash-sale load (1-broker <code>SIGKILL</code>, consumer pod <code>SIGKILL</code> mid-batch, downstream gateway latency spike, poison pill), verify alerts fire within SLO (including stalled-partition detection), and run an automated cross-database reconciliation job asserting <code>CONFIRMED + remaining_stock == initial_stock</code>, <code>duplicate_charges == 0</code>, <code>silent_lost_orders == 0</code>, and full drain back to <code>lag == 0</code> and <code>URP == 0</code>.</li>
  <li><em>Follow-up "why":</em> "Why verify <code>__consumer_offsets</code> replication factor before running the drill?" → Because if internal topics stayed at <code>RF=1</code>, killing one broker stalls offset commits for every consumer group even when business topics have <code>RF=3</code>.</li>
  <li><em>Common mistake:</em> Judging pass/fail solely by "no HTTP 500 on <code>POST /orders</code>" without reconciling final state across all 4 databases and checking DLT/URP recovery.</li>
  </ul>
</li>
</ol>

<p>With the cluster running, monitored and proven resilient under deliberate failure, you are ready for the final step in <a href="/courses/kafka/learn?lessonSlug=kafka-11-4-tong-ket">Lesson 11.4 — Review and interview story</a>, where we pull the entire course checklist together and turn ShopFlow into a crisp, numbers-backed interview story.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Break startup order &amp; smoke-test (Demo 1):</strong> Run <code>AUTO_CREATE_TOPICS=false SKIP_SMOKE=1 node chay/kafka-11-3-van-hanh/01-mo-phong-khoi-dong-cum-compose.mjs</code>. Observe how Mode A fails cleanly with <code>UnknownTopicOrPartitionException</code> (0/8 topics created instead of silently corrupting <code>P=1, RF=1</code>), and note why skipping the canary smoke-test leaves Mode B unverified.</li>
<li><strong>Tune Grafana stall &amp; SLO thresholds (Demo 2):</strong> Run <code>ORDER_RATE=36 STALL_PARTITION=0 TIME_LAG_SLO_SEC=3 AUTO_RESTART_TICK=10 node chay/kafka-11-3-van-hanh/02-mo-phong-grafana-lag-va-canh-bao.mjs</code>. Watch <code>maxLag(P0)</code> climb to <code>72</code>, both <code>ShopFlowPartitionStalled(P0)</code> and <code>ShopFlowConsumerTimeLagHigh</code> fire at tick 5, and explain why lag at tick 12 is still <code>36</code> (it needs more ticks at 2x drain speed to clear a longer stall).</li>
<li><strong>Shift the broker kill target &amp; follower lag (Demo 3):</strong> Run <code>TOTAL_ORDERS=48 INITIAL_STOCK=40 FOLLOWER_LAG=6 KILL_BROKER=1 node chay/kafka-11-3-van-hanh/03-mo-phong-tat-broker-va-chaos-shopflow.mjs</code>. Verify that Scenario A silently loses <code>12</code> orders, whereas Scenario B absorbs <code>docker kill kafka-1</code>, <code>docker stop kafka-2</code> and <code>3</code> mid-batch consumer redeliveries with <code>discrepancy=0</code>, <code>processed_events</code> blocking all <code>3</code> duplicates, and <code>lag=0</code>.</li>
<li><strong>Draft your Capstone GameDay Log (preparing for Lesson 11.4):</strong> In your own project repo (ShopFlow or your chosen LabFlow topic from <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a>), write a 1-page <code>GAMEDAY-REPORT.md</code> listing: (a) your 3-broker Compose healthcheck waves, (b) your 4 Grafana panels and alert thresholds, and (c) the exact 3 chaos drills + SQL reconciliation query you will show an interviewer.</li>
</ol>
<p><strong>Done when:</strong> All three command variants above run with exit code <code>0</code>, you can explain from the outputs why <code>live-naive=200</code> while <code>live-progress=503</code> at tick 7 and why Scenario B keeps <code>discrepancy=0</code> despite 3 redeliveries, and your <code>GAMEDAY-REPORT.md</code> contains concrete numbers and reconciliation checks.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">KRaft Quorum</span><span class="v">The majority voting set of Kafka 4.x controllers (2 of 3 nodes) that manages cluster metadata and leader elections without ZooKeeper.</span></div>
<div class="kv"><span class="k">Controlled Shutdown</span><span class="v">Graceful broker exit on <code>SIGTERM</code> (<code>controlled.shutdown.enable=true</code>) that transfers partition leaders away before stopping, unlike abrupt <code>SIGKILL</code>.</span></div>
<div class="kv"><span class="k">Under-Replicated Partitions (URP)</span><span class="v">Partitions whose current ISR count is smaller than their configured replication factor — the primary signal of a missing or lagging broker.</span></div>
<div class="kv"><span class="k">Offset-Progress Probe</span><span class="v">A liveness check that verifies a consumer's committed offset advances whenever lag &gt; 0, catching deadlocked consumers that still pass TCP checks.</span></div>
<div class="kv"><span class="k">Chaos Drill / GameDay</span><span class="v">A planned, controlled fault injection exercise (e.g., killing a broker or consumer mid-traffic) used to prove recovery and data integrity before real incidents.</span></div>
<div class="kv"><span class="k">End-to-End Reconciliation</span><span class="v">Cross-service invariant audit (e.g., <code>CONFIRMED + remaining_stock == initial_stock</code>) proving zero lost orders and zero duplicate side effects after recovery.</span></div>
<div class="kv"><span class="k">Canary Smoke-Test</span><span class="v">A single synthetic transaction run right after cluster boot or deploy to verify the entire pipeline (Outbox → Kafka → Services → DB) works end-to-end.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Booting a multi-service Kafka stack safely requires strict healthcheck waves (<code>service_healthy</code> + <code>service_completed_successfully</code>), <code>auto.create.topics.enable=false</code>, <code>RF=3</code> on both business and internal topics (<code>__consumer_offsets</code>), and a post-boot canary smoke-test.</li>
<li>Never monitor Kafka using only total group lag (<code>sum</code>) or shallow TCP liveness probes: split Grafana panels by <code>(consumergroup, topic, partition)</code>, track Time Lag vs SLO, and alert immediately when <code>lag &gt; 0</code> while committed offset stops advancing.</li>
<li>Production fault tolerance on a 3-broker KRaft cluster requires <code>RF=3</code>, <code>min.insync.replicas=2</code>, and <code>acks=all</code> — setting <code>acks=1</code> loses orders silently on leader crash, while setting <code>min.insync.replicas=3</code> breaks write availability the moment 1 broker stops.</li>
<li>Combining Kafka durability with PostgreSQL Transactional Outbox and consumer <code>processed_events</code> lets ShopFlow survive a 1-broker crash seamlessly, hold writes safely during a 2-broker outage, and deduplicate mid-batch consumer kills with zero inventory discrepancy.</li>
<li>Always practice both <code>docker stop</code> (graceful) and <code>docker kill -s SIGKILL</code> (abrupt crash), lock dev/test sandbox flags (<code>NOTIFY_SANDBOX=true</code>), and never expose Kafka Connect <code>:8083</code> or Prometheus/Grafana ports to the public internet.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka 4.x Official Documentation — Operations &amp; Monitoring</span><span class="lc-sub">Authoritative reference for KRaft quorum configuration, broker/topic defaults, controlled shutdown and JMX metrics.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Intelligent, automatic restarts for unhealthy Kafka consumers (2023)</span><span class="lc-sub">Real production case study on replacing shallow connectivity liveness checks with offset/lag progress detection.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Using Apache Kafka to process 1 trillion inter-service messages (2022)</span><span class="lc-sub">Lessons from operating 14 isolated Kafka clusters (~330 nodes) in production since 2014.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Addressing Cascading Failures</span><span class="lc-sub">How retry storms, bad healthchecks and overload amplify a single node failure — and how to design safe recovery.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Debezium PostgreSQL Connector Reference</span><span class="lc-sub">Operational details on logical decoding slots, WAL retention risks during connector downtime, and status endpoints.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference Documentation</span><span class="lc-sub">Graceful container shutdown, Micrometer/Prometheus metrics integration and listener error recovery for Spring Boot services.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.3 · Dự án cuối khoá: hệ thống đặt hàng hướng sự kiện</span>
<h2>Chạy trọn cụm ShopFlow, giám sát lag trên Grafana và cố tình tắt broker giữa chừng</h2>
<p class="lead">Code biên dịch xanh trên máy cá nhân chưa chứng minh được điều gì ở hệ thống phân tán. Bốn dịch vụ bạn vừa dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Bài 11.2</a> chỉ thật sự đáng tin khi bạn bật được trọn bộ <strong>cụm 3 broker KRaft</strong>, PostgreSQL, Debezium, cả 4 dịch vụ và Prometheus/Grafana bằng một lệnh Compose, nhìn tận mắt consumer lag (độ trễ tiêu thụ) theo từng partition trên Grafana, rồi <strong>cố tình giết broker và consumer ngay giữa lúc đơn hàng đang đổ vào</strong> để kiểm chứng: 0 đơn mất, 0 lần trừ tiền trùng, và đối soát tồn kho khớp tuyệt đối.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3 — depends_on, healthcheck, thứ tự khởi động</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy lên VPS 13.1 — Compose trên VPS</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-3-ba-cu-bam">Observability 10.3 — Từ bảng theo dõi tới nguyên nhân trong ba cú bấm</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-4-kiem-sau-toi-dau">Observability 8.4 — Kiểm sâu tới đâu và bài kiểm khói (smoke-test)</a>: bài này không giảng lại cú pháp Docker Compose cơ bản hay lý thuyết bảng điều khiển chung. Các chủ đề diễn tập quy mô lớn, tiêm lỗi mạng và điều phối cụm container sẽ học kỹ ở <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a> và <a href="/courses/kubernetes">Kubernetes</a>. Toàn bộ dung lượng bài này tập trung vào <strong>vận hành, giám sát lag và diễn tập phá cụm Kafka cho dự án ShopFlow</strong>.</p></div>

<h3>1. Dựng trọn cụm ShopFlow bằng Docker Compose: vì sao khởi động ẩu làm hỏng hệ thống trước cả đơn đầu tiên</h3>
<p>Hãy hình dung việc bật một cụm Compose 15 dịch vụ (13 container chạy thường trực + 2 container khởi tạo chạy một lần) giống như vị nhạc trưởng điều khiển cả dàn nhạc. Nếu ca sĩ cất giọng trước khi dàn trống lên dây và kỹ thuật viên cắm mic, cả khán phòng chỉ nghe tiếng vỡ loa. Ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>, bạn chạy Kafka 1 node cho gọn nhẹ lúc học cơ bản. Nhưng ở dự án cuối khoá, 1 broker không thể chứng minh nhân bản (replication), chuyển leader khi sập máy (failover) hay <code>min.insync.replicas=2</code>. Bạn cần <strong>3 broker Apache Kafka 4.4.0 chế độ KRaft</strong> (<code>kafka-1</code>, <code>kafka-2</code>, <code>kafka-3</code>), PostgreSQL bật <code>wal_level=logical</code>, Kafka Connect chạy Debezium, 2 container khởi tạo chạy-một-lần (<code>kafka-init</code> và <code>connect-init</code>), 4 dịch vụ ShopFlow của <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">Bài 11.2</a>, cộng thêm bộ giám sát <code>kafka-exporter</code>, <code>postgres-exporter</code>, Prometheus và Grafana.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 5 · Giám sát</span><span class="lz-v"><code>kafka-exporter</code> + <code>postgres-exporter</code> + <code>prometheus</code> + <code>grafana</code> (nạp sẵn bảng theo dõi lag, URP, DLT và WAL lag Outbox cho ShopFlow) + bài kiểm khói (canary smoke-test) ngay sau khi cụm lên.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · 4 Dịch vụ</span><span class="lz-v"><code>order-service</code> (:8081, Spring Boot), <code>payment-service</code> (:8082, Spring Boot), <code>inventory-service</code> (:3001, Node.js TS), <code>notification-service</code> (:3002, Node.js TS, khoá cứng <code>NOTIFY_SANDBOX=true</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · CDC &amp; Khởi tạo</span><span class="lz-v"><code>kafka-init</code> (tạo đủ 8 topic với <code>RF=3, min.insync.replicas=2</code>) + <code>kafka-connect</code> (Debezium) + <code>connect-init</code> (đăng ký <code>shopflow-order-outbox-connector</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Xương sống Kafka</span><span class="lz-v">Cụm KRaft 3 node (<code>apache/kafka:4.4.0</code>): <code>kafka-1</code>, <code>kafka-2</code>, <code>kafka-3</code> vừa là broker vừa lập KRaft quorum (nhóm biểu quyết siêu dữ liệu), đặt <code>auto.create.topics.enable=false</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Lưu trữ bền</span><span class="lz-v">PostgreSQL 14+ (<code>wal_level=logical</code>) chứa cơ sở dữ liệu tách biệt cho <code>order</code>, <code>inventory</code>, <code>payment</code>, <code>notification</code> cùng các Docker volume đặt tên riêng.</span></div>
</div>

<p>Vì sao rất nhiều đồ án nhóm viết <code>docker-compose.yml</code> xong, gõ <code>docker compose up</code> thấy xanh lè mà hệ thống vẫn hỏng ngầm trước cả đơn hàng đầu tiên? Bởi vì viết <code>depends_on: [kafka-1]</code> kiểu ngắn gọn chỉ chờ tiến trình container <em>bắt đầu chạy</em>, chứ không chờ KRaft bầu xong controller hay chờ <code>kafka-init</code> tạo xong topic. Nguy hiểm hơn, mặc định của Kafka 4.x là <code>auto.create.topics.enable=true</code>, <code>num.partitions=1</code>, <code>default.replication.factor=1</code> và <code>min.insync.replicas=1</code>. Chỉ cần <code>order-service</code> tỉnh dậy sớm hơn <code>kafka-init</code> đúng 1 giây rồi gửi 1 bản ghi, broker sẽ lẳng lặng tự tạo <code>shopflow.order.events.v1</code> với <strong>1 partition và hệ số nhân bản RF=1</strong>! Toàn bộ thiết kế song song 6 partition và chịu lỗi 3 broker bạn vất vả vẽ ở <a href="/courses/kafka/learn?lessonSlug=kafka-11-1-thiet-ke">Bài 11.1</a> coi như đi tong ngay giây đầu tiên.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Đợt 1</span><span class="lz-t">Hạ tầng lõi khoẻ mạnh</span><span class="lz-d"><code>postgres</code> qua bài kiểm <code>pg_isready</code> và <code>kafka-1..3</code> lập đủ KRaft quorum 3/3 (kiểm bằng lệnh broker API readiness).</span></div>
<div class="lz-step"><span class="lz-k">Đợt 2</span><span class="lz-t">Khởi tạo 8 Topic chuẩn</span><span class="lz-d"><code>kafka-init</code> chạy <code>--if-not-exists</code> tạo đủ 8 topic ShopFlow (<code>RF=3, min.isr=2</code>) rồi thoát mã <code>0</code> (<code>service_completed_successfully</code>).</span></div>
<div class="lz-step"><span class="lz-k">Đợt 3</span><span class="lz-t">Đăng ký Debezium CDC</span><span class="lz-d"><code>kafka-connect</code> vượt qua kiểm tra <code>/connectors</code>, sau đó <code>connect-init</code> gọi PUT idempotent đăng ký <code>shopflow-order-outbox-connector</code>.</span></div>
<div class="lz-step"><span class="lz-k">Đợt 4</span><span class="lz-t">Bật 4 Dịch vụ ShopFlow</span><span class="lz-d">Spring Boot và Node.js chỉ khởi động khi topic, DB và CDC đã sống, kèm <code>stop_grace_period: 30s</code> và hộp cát email khoá cứng.</span></div>
<div class="lz-step"><span class="lz-k">Đợt 5</span><span class="lz-t">Giám sát + Kiểm khói</span><span class="lz-d"><code>kafka-exporter</code>, <code>postgres-exporter</code>, Prometheus, Grafana sẵn sàng; chạy 1 đơn thử (canary smoke-test) kiểm chứng tới <code>CONFIRMED</code> và <code>realEmails=0</code>.</span></div>
</div>

<h4>Demo 1 (mô phỏng chạy thật): <code>depends_on</code> ngây thơ đối đầu Compose 5 đợt chuẩn ShopFlow</h4>
<p>Trước khi đọc tệp Docker Compose thật, hãy chạy mô phỏng thuần Node.js này ngay trên máy bạn (Node 22+, không cần cài broker) để tận mắt thấy cuộc đua khởi động giữa <code>order-service</code>, <code>kafka-init</code> và <code>connect-init</code>:</p>
<pre><code class="language-bash">node chay/kafka-11-3-van-hanh/01-mo-phong-khoi-dong-cum-compose.mjs</code></pre>
<p>Kết quả chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — máy bạn sẽ ra cùng số đếm logic):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: KAFKA_READY_TICK=3 PG_READY_TICK=2 CONNECT_READY_TICK=2 AUTO_CREATE_TOPICS=true SKIP_SMOKE=false

=== CÁCH A: depends_on ngây thơ (không healthcheck, không chờ init) ===
  [LOI] t=1 order-service: ECONNREFUSED postgres:5432 -&gt; exit 1 (restart #1)
  [LOI] t=1 inventory-service: ECONNREFUSED postgres:5432 -&gt; exit 1 (restart #1)
  [LOI] t=2 kafka-init: BrokerNotAvailable kafka-1:9092 -&gt; exit 1 (khong tao duoc 8 topic)
  [LOI] t=2 connect-init: ECONNREFUSED kafka-connect:8083 -&gt; exit 1 (bo sot Debezium connector)
  [LOI] t=3 order-service: tu tao nham shopflow.order.events.v1 voi P=1, RF=1, min.isr=1!
  [LOI] t=5 kafka-connect: song nhung 0 connector duoc dang ky (outbox nam im!)
  Kết quả Cách A: số lỗi khởi động=6 | topic tạo được=1/8 | order.events=P=1,RF=1,minIsr=1 | Debezium=CHUA DANG KY

=== CÁCH B: Compose chuẩn ShopFlow (5 đợt healthcheck + auto.create=false + smoke-test) ===
  [OK]  Wave 1 (t=3): postgres [healthy] + kafka-1,2,3 KRaft quorum 3/3 [healthy]
  [OK]  Wave 2 (t=4): kafka-init [exit 0] tao du 8/8 topic (RF=3, min.isr=2)
  [OK]  Wave 3 (t=6): kafka-connect [healthy] -&gt; connect-init [exit 0] dang ky shopflow-order-outbox-connector
  [OK]  Wave 4 (t=7): 4/4 dich vu ShopFlow [healthy]: 4 containers
  [OK]  Wave 5 (t=8): kafka-exporter + postgres-exporter + prometheus + grafana [healthy]
  Smoke-test: PASS (t=9): canary ORD-SMOKE-001 -&gt; Outbox -&gt; Inventory -&gt; Payment -&gt; CONFIRMED | realEmails=0 (sandbox)
  Kết quả Cách B: tổng nhịp khởi động=9 | lỗi khởi động=0 | topic chuẩn=8/8 (order.events P=6,RF=3,minIsr=2) | Debezium=RUNNING | smoke=PASS</div>

<p>Nhìn kỹ Cách A: dù sau 10 giây bạn gõ <code>docker compose ps</code> thấy các container dịch vụ vẫn đang chạy, nhưng <code>shopflow.order.events.v1</code> đã lỡ bị sinh ra với <code>P=1, RF=1, min.isr=1</code> và Debezium có đúng <strong>0 connector</strong> — mọi đơn hàng mới nằm bất động trong bảng <code>outbox_events</code> của PostgreSQL! Cách B dập tắt cả 6 lỗi ngay từ gốc nhờ 5 đợt chờ <code>healthcheck</code>, tắt tự tạo topic, và chốt bằng đơn kiểm khói (canary smoke-test).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Để <code>auto.create.topics.enable=true</code> và quên nâng hệ số nhân bản cho topic nội bộ trên cụm 3 broker.</strong> Ngay cả khi bạn tạo tay đủ 8 topic nghiệp vụ ShopFlow với <code>RF=3</code>, nhiều mẫu Docker Compose chép từ cụm 1 node ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> vẫn để <code>offsets.topic.replication.factor=1</code> và <code>transaction.state.log.replication.factor=1</code>. Khi bạn diễn tập tắt 1 broker đang cầm leader của topic nội bộ <code>__consumer_offsets</code>, <em>toàn bộ consumer group bỗng dưng chết cứng, không commit offset được</em> dù topic đơn hàng vẫn có <code>RF=3</code>! Hãy luôn cấu hình tường minh <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code>, <code>KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 3</code>, <code>KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 3</code> và <code>KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 2</code> trên cả 3 broker.</p></div>

<h4>Tệp <code>docker-compose.yml</code> thật cho trọn cụm 3 broker KRaft ShopFlow</h4>
<p>Dưới đây là tệp Compose hoàn chỉnh dùng ảnh chính thức <code>apache/kafka:4.4.0</code> (chế độ KRaft không cần ZooKeeper), PostgreSQL bật <code>wal_level=logical</code>, Debezium Connect, 4 dịch vụ và bộ giám sát Prometheus/Grafana. <em>(Đoạn này không chạy trong bài — cần Docker Engine trên máy bạn; hành vi khởi động 5 đợt tương đương đã chạy thật ở Demo 1 phía trên.)</em></p>
<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — Trọn cụm ShopFlow 3 broker KRaft + Debezium + 4 dịch vụ + Prometheus/Grafana</span>
<span class="tok-comment"># Lưu ý: tạo CLUSTER_ID một lần bằng: docker run --rm apache/kafka:4.4.0 /opt/kafka/bin/kafka-storage.sh random-uuid</span>
x-kafka-common: &amp;kafka-common
  image: apache/kafka:4.4.0
  networks: [shopflow-net]
  stop_grace_period: 30s
  environment: &amp;kafka-env
    CLUSTER_ID: "MkU3OEVBNTcwNTJENDM2Qk"
    KAFKA_PROCESS_ROLES: "broker,controller"
    KAFKA_CONTROLLER_QUORUM_VOTERS: "1@kafka-1:9093,2@kafka-2:9093,3@kafka-3:9093"
    KAFKA_CONTROLLER_LISTENER_NAMES: "CONTROLLER"
    KAFKA_INTER_BROKER_LISTENER_NAME: "INTERNAL"
    KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: "CONTROLLER:PLAINTEXT,INTERNAL:PLAINTEXT,EXTERNAL:PLAINTEXT"
    KAFKA_LOG_DIRS: "/var/lib/kafka/data"
    KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"
    KAFKA_DEFAULT_REPLICATION_FACTOR: "3"
    KAFKA_MIN_INSYNC_REPLICAS: "2"
    KAFKA_UNCLEAN_LEADER_ELECTION_ENABLE: "false"
    KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: "3"
    KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: "3"
    KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: "2"
    KAFKA_CONTROLLED_SHUTDOWN_ENABLE: "true"
  healthcheck:
    test: ["CMD-SHELL", "/opt/kafka/bin/kafka-broker-api-versions.sh --bootstrap-server localhost:9092 &gt;/dev/null 2&gt;&amp;1"]
    interval: 10s
    timeout: 5s
    retries: 10

services:
  kafka-1:
    &lt;&lt;: *kafka-common
    container_name: kafka-1
    ports: ["127.0.0.1:19092:19092"]
    environment:
      &lt;&lt;: *kafka-env
      KAFKA_NODE_ID: "1"
      KAFKA_BROKER_RACK: "rack-a"
      KAFKA_LISTENERS: "INTERNAL://0.0.0.0:9092,CONTROLLER://0.0.0.0:9093,EXTERNAL://0.0.0.0:19092"
      KAFKA_ADVERTISED_LISTENERS: "INTERNAL://kafka-1:9092,EXTERNAL://localhost:19092"
    volumes: [kafka1_data:/var/lib/kafka/data]

  kafka-2:
    &lt;&lt;: *kafka-common
    container_name: kafka-2
    ports: ["127.0.0.1:29092:29092"]
    environment:
      &lt;&lt;: *kafka-env
      KAFKA_NODE_ID: "2"
      KAFKA_BROKER_RACK: "rack-b"
      KAFKA_LISTENERS: "INTERNAL://0.0.0.0:9092,CONTROLLER://0.0.0.0:9093,EXTERNAL://0.0.0.0:29092"
      KAFKA_ADVERTISED_LISTENERS: "INTERNAL://kafka-2:9092,EXTERNAL://localhost:29092"
    volumes: [kafka2_data:/var/lib/kafka/data]

  kafka-3:
    &lt;&lt;: *kafka-common
    container_name: kafka-3
    ports: ["127.0.0.1:39092:39092"]
    environment:
      &lt;&lt;: *kafka-env
      KAFKA_NODE_ID: "3"
      KAFKA_BROKER_RACK: "rack-c"
      KAFKA_LISTENERS: "INTERNAL://0.0.0.0:9092,CONTROLLER://0.0.0.0:9093,EXTERNAL://0.0.0.0:39092"
      KAFKA_ADVERTISED_LISTENERS: "INTERNAL://kafka-3:9092,EXTERNAL://localhost:39092"
    volumes: [kafka3_data:/var/lib/kafka/data]

  postgres:
    image: postgres:16-alpine
    container_name: shopflow-postgres
    networks:
      shopflow-net:
        aliases: [postgres-order] # khớp database.hostname trong cấu hình Debezium của Bài 11.2
    command: ["postgres", "-c", "wal_level=logical", "-c", "max_replication_slots=6", "-c", "max_wal_senders=6"]
    environment:
      POSTGRES_USER: "shopflow"
      POSTGRES_PASSWORD: "shopflow_dev_only"
      POSTGRES_DB: "shopflow_orders"
    volumes:
      - pg_data:/var/lib/postgresql/data
      - ./infra/init-dbs.sql:/docker-entrypoint-initdb.d/init-dbs.sql:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U shopflow -d shopflow_orders"]
      interval: 5s
      timeout: 5s
      retries: 10

  kafka-init:
    image: apache/kafka:4.4.0
    networks: [shopflow-net]
    depends_on:
      kafka-1: { condition: service_healthy }
      kafka-2: { condition: service_healthy }
      kafka-3: { condition: service_healthy }
    entrypoint: ["/bin/sh", "-c"]
    command:
      - |
        for t in shopflow.order.events.v1 shopflow.inventory.events.v1 shopflow.payment.events.v1; do
          /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --create --if-not-exists --topic "$$t" --partitions 6 --replication-factor 3 --config min.insync.replicas=2
        done
        /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --create --if-not-exists --topic shopflow.product.catalog.v1 --partitions 6 --replication-factor 3 --config cleanup.policy=compact --config min.insync.replicas=2
        for t in shopflow.inventory.dlt.v1 shopflow.payment.dlt.v1 shopflow.notification.retry.5s.v1 shopflow.notification.dlt.v1; do
          /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --create --if-not-exists --topic "$$t" --partitions 3 --replication-factor 3 --config min.insync.replicas=2
        done

  kafka-connect:
    image: quay.io/debezium/connect:2.7.3.Final
    container_name: shopflow-connect
    networks: [shopflow-net]
    depends_on:
      kafka-init: { condition: service_completed_successfully }
      postgres: { condition: service_healthy }
    environment:
      BOOTSTRAP_SERVERS: "kafka-1:9092,kafka-2:9092,kafka-3:9092"
      GROUP_ID: "shopflow-connect-cluster"
      CONFIG_STORAGE_TOPIC: "shopflow_connect_configs"
      OFFSET_STORAGE_TOPIC: "shopflow_connect_offsets"
      STATUS_STORAGE_TOPIC: "shopflow_connect_statuses"
      CONNECT_CONFIG_STORAGE_REPLICATION_FACTOR: "3"
      CONNECT_OFFSET_STORAGE_REPLICATION_FACTOR: "3"
      CONNECT_STATUS_STORAGE_REPLICATION_FACTOR: "3"
    healthcheck:
      test: ["CMD-SHELL", "curl -sf http://localhost:8083/connectors &gt;/dev/null"]
      interval: 10s
      timeout: 5s
      retries: 12

  connect-init:
    image: curlimages/curl:8.10.1
    networks: [shopflow-net]
    depends_on:
      kafka-connect: { condition: service_healthy }
    <span class="tok-comment"># JSON phẳng (chỉ gồm phần .config của Bài 11.2); PUT .../config từ chối vỏ {"name","config"} (dùng POST /connectors nếu gửi tệp nguyên vỏ)</span>
    volumes: ["./infra/debezium-outbox-connector-config.json:/connector-config.json:ro"]
    command: ["sh", "-c", "curl -sf -X PUT -H 'Content-Type: application/json' --data @/connector-config.json http://kafka-connect:8083/connectors/shopflow-order-outbox-connector/config"]

  order-service:
    build: ./services/order-service
    networks: [shopflow-net]
    ports: ["127.0.0.1:8081:8081"]
    stop_grace_period: 30s
    depends_on:
      connect-init: { condition: service_completed_successfully }
    environment:
      SPRING_KAFKA_BOOTSTRAP_SERVERS: "kafka-1:9092,kafka-2:9092,kafka-3:9092"
      SPRING_DATASOURCE_URL: "jdbc:postgresql://postgres:5432/shopflow_orders"
      SPRING_DATASOURCE_USERNAME: "shopflow"
      SPRING_DATASOURCE_PASSWORD: "shopflow_dev_only"

  payment-service:
    build: ./services/payment-service
    networks: [shopflow-net]
    ports: ["127.0.0.1:8082:8082"]
    stop_grace_period: 30s
    depends_on:
      kafka-init: { condition: service_completed_successfully }
      postgres: { condition: service_healthy }
    environment:
      SPRING_KAFKA_BOOTSTRAP_SERVERS: "kafka-1:9092,kafka-2:9092,kafka-3:9092"
      SPRING_DATASOURCE_URL: "jdbc:postgresql://postgres:5432/shopflow_payments"
      SPRING_DATASOURCE_USERNAME: "shopflow"
      SPRING_DATASOURCE_PASSWORD: "shopflow_dev_only"

  inventory-service:
    build: ./services/inventory-service
    container_name: shopflow-inventory-service
    networks: [shopflow-net]
    ports: ["127.0.0.1:3001:3001"]
    stop_grace_period: 30s
    depends_on:
      kafka-init: { condition: service_completed_successfully }
      postgres: { condition: service_healthy }
    environment:
      KAFKA_BROKERS: "kafka-1:9092,kafka-2:9092,kafka-3:9092"
      DATABASE_URL: "postgresql://shopflow:shopflow_dev_only@postgres:5432/shopflow_inventory"

  notification-service:
    build: ./services/notification-service
    networks: [shopflow-net]
    ports: ["127.0.0.1:3002:3002"]
    stop_grace_period: 30s
    depends_on:
      kafka-init: { condition: service_completed_successfully }
      postgres: { condition: service_healthy }
    environment:
      KAFKA_BROKERS: "kafka-1:9092,kafka-2:9092,kafka-3:9092"
      DATABASE_URL: "postgresql://shopflow:shopflow_dev_only@postgres:5432/shopflow_notifications"
      NOTIFY_SANDBOX: "true"

  kafka-exporter:
    image: danielqsj/kafka-exporter:v1.8.0
    networks: [shopflow-net]
    depends_on:
      kafka-1: { condition: service_healthy }
    command: ["--kafka.server=kafka-1:9092", "--kafka.server=kafka-2:9092", "--kafka.server=kafka-3:9092"]

  postgres-exporter:
    image: prometheuscommunity/postgres-exporter:v0.15.0
    networks: [shopflow-net]
    depends_on:
      postgres: { condition: service_healthy }
    environment:
      DATA_SOURCE_NAME: "postgresql://shopflow:shopflow_dev_only@postgres:5432/shopflow_orders?sslmode=disable"

  prometheus:
    image: prom/prometheus:v2.54.1
    networks: [shopflow-net]
    ports: ["127.0.0.1:9090:9090"]
    volumes:
      - ./infra/prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - ./infra/shopflow-alerts.yml:/etc/prometheus/shopflow-alerts.yml:ro

  grafana:
    image: grafana/grafana:11.2.0
    networks: [shopflow-net]
    ports: ["127.0.0.1:3000:3000"]
    depends_on: [prometheus]
    volumes:
      - ./infra/grafana/provisioning:/etc/grafana/provisioning:ro

networks:
  shopflow-net: {}
volumes:
  kafka1_data: {}
  kafka2_data: {}
  kafka3_data: {}
  pg_data: {}</code></pre>

<p><strong>Kết nối từ máy host so với bên trong mạng Docker:</strong> Các container chạy <em>bên trong</em> mạng <code>shopflow-net</code> (4 dịch vụ ShopFlow, Debezium, <code>kafka-exporter</code> hoặc lệnh <code>docker exec kafka-1 ...</code>) gọi Kafka qua cổng nội bộ <code>INTERNAL</code> tại <code>kafka-1:9092,kafka-2:9092,kafka-3:9092</code>. Ngược lại, khi bạn chạy công cụ CLI (như <code>kcat</code>, <code>kafka-console-consumer.sh</code>) hoặc chạy một dịch vụ trực tiếp từ IDE <strong>trên máy host ngoài Docker</strong>, máy host không phân giải được tên <code>kafka-1</code> nên phải trỏ sang các cổng <code>EXTERNAL</code>: <code>bootstrap.servers=localhost:19092,localhost:29092,localhost:39092</code>. Ngoài ra, tệp <code>./infra/init-dbs.sql</code> khởi tạo sẵn đủ 4 cơ sở dữ liệu tách biệt (<code>shopflow_orders</code>, <code>shopflow_inventory</code>, <code>shopflow_payments</code>, <code>shopflow_notifications</code>) trên cùng container PostgreSQL cục bộ để mỗi dịch vụ vẫn giữ đúng tách biệt DB-theo-dịch-vụ qua <code>SPRING_DATASOURCE_URL</code> hoặc <code>DATABASE_URL</code>.</p>

<p>Để ý 3 chốt phòng thủ đã cài sẵn trong tệp Compose trên: (1) <code>prometheus</code> và <code>grafana</code> chỉ mở trên <code>127.0.0.1</code> để không bao giờ lộ ra Internet, (2) <code>kafka-connect</code> tuyệt đối không mở cổng <code>8083</code> ra máy chủ (chỉ giao tiếp nội bộ trong <code>shopflow-net</code>), và (3) mọi broker lẫn dịch vụ đều đặt <code>stop_grace_period: 30s</code> để khi <code>docker compose down</code>, broker kịp chuyển leader êm ái (controlled shutdown) còn consumer kịp xử lý nốt lô dang dở rồi mới commit offset.</p>

<h3>2. Giám sát ShopFlow bằng Prometheus &amp; Grafana: truy vết consumer lag xuyên 4 nhóm nối tiếp</h3>
<p>Lái xe tải đổ đèo, trên bảng tap-lô phải có 4 đồng hồ riêng: vòng tua máy, nhiệt độ két nước, áp suất dầu và độ mòn phanh. Nếu ai đó gộp cả 4 thành một thanh "điểm sức khoẻ trung bình", má phanh có thể cháy khét trong khi thanh trung bình vẫn xanh! Ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a> bạn đã học lý thuyết chỉ số JMX và lag; sang bài dự án này, ta lắp đúng <strong>bảng điều khiển Grafana 4 khung cho ShopFlow</strong> để lần ra điểm nghẽn trong dây chuyền 4 consumer group nối tiếp chỉ trong chưa đầy 30 giây.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Khung 1 — Consumer Lag theo từng Partition của 4 nhóm</div><div class="lz-nsub">Theo dõi <code>kafka_consumergroup_lag</code> tách theo <code>(consumergroup, topic, partition)</code> cho chuỗi <code>cg.inventory.reservation</code> → <code>cg.payment.checkout</code> → <code>cg.order.saga-coordinator</code> → <code>cg.notification.mailer</code>. Không bao giờ chỉ nhìn mỗi tổng <code>sum()</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Khung 2 — Time Lag (độ trễ thời gian) theo SLO &amp; Radar bắt Consumer kẹt</div><div class="lz-nsub">Chia offset lag cho tốc độ tiêu thụ (<code>lag / rate(current_offset[2m])</code>) ĐỒNG THỜI kiểm xem <code>increase(current_offset[2m]) == 0</code> khi <code>lag &gt; 0</code> — bắt ngay đúng 1 consumer đang treo ngầm.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Khung 3 — An toàn cụm: URP, UnderMinIsr &amp; KRaft Quorum</div><div class="lz-nsub">Hiển thị <code>kafka_topic_partition_under_replicated_partition</code> (partition thiếu bản sao — phải tụt về <code>0</code> sau khi broker sống lại) và số broker sống để tách rạch ròi lỗi broker với lỗi consumer chậm.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Khung 4 — Ngoại lệ Saga: Tốc độ DLT &amp; Trễ WAL Outbox</div><div class="lz-nsub">Vẽ <code>increase(shopflow_dlt_messages_total[5m])</code> (custom counter do <code>inventory-service</code>, <code>payment-service</code> và <code>notification-service</code> tự xuất khi đẩy tin sang DLT) đặt cạnh độ trễ WAL trên replication slot <code>shopflow_order_outbox_slot</code> thu thập từ <code>postgres-exporter</code>.</div></div></div>
</div>

<table>
<thead><tr><th>Khung Grafana</th><th>Truy vấn PromQL (dùng nhãn <code>consumergroup</code> của <code>danielqsj/kafka-exporter</code>)</th><th>Trạng thái ổn định</th><th>Việc làm đầu tiên khi báo đỏ</th></tr></thead>
<tbody>
<tr><td>1. Lag đỉnh theo Partition</td><td><code>max by (consumergroup, topic) (kafka_consumergroup_lag)</code></td><td>Sát <code>0</code> (răng cưa nhỏ giữa các kỳ commit)</td><td>Mở chi tiết nhãn <code>partition</code> xem chỉ 1 partition kẹt/nóng hay cả 6 cùng tăng.</td></tr>
<tr><td>2. Bắt Partition kẹt ngầm</td><td><code>(kafka_consumergroup_lag &gt; 0) and (increase(kafka_consumergroup_current_offset[2m]) == 0)</code></td><td>Rỗng (<code>0</code> chuỗi)</td><td>Soi log/thread dump đúng pod cầm partition đó; kích hoạt khởi động lại theo tiến triển offset.</td></tr>
<tr><td>3. Partition thiếu bản sao (URP)</td><td><code>sum(kafka_topic_partition_under_replicated_partition)</code></td><td><code>0</code></td><td>Chạy <code>kafka-topics.sh --under-replicated-partitions</code> và kiểm log + dung lượng đĩa broker.</td></tr>
<tr><td>4. DLT tăng bất thường</td><td><code>sum by (topic) (increase(shopflow_dlt_messages_total[5m])) &gt; 0</code></td><td><code>0</code></td><td>Đọc header bản ghi DLT (<code>exception-message</code>, <code>correlation-id</code>); vá lỗi code rồi mới phát lại.</td></tr>
</tbody>
</table>

<h4>Demo 2 (HTTP server thật trên <code>127.0.0.1:20047</code>): Cào <code>/metrics</code> thật và bắt quả tang consumer thanh toán "kẹt mà vẫn khoẻ"</h4>
<p>Chương trình sau mở một máy chủ <code>node:http</code> THẬT tại <code>127.0.0.1:20047</code> phơi chuẩn Prometheus Text Exposition Format ở <code>/metrics</code> cùng 2 đường dẫn kiểm sống: <code>/health/live-naive</code> (chỉ kiểm kết nối TCP) và <code>/health/live-progress</code> (kiểm tiến triển offset — lấy cảm hứng từ bài học thật của Cloudflare 2023). Từ nhịp 4, partition <code>P2</code> của <code>cg.payment.checkout</code> bị treo trong khi <code>P0</code> và <code>P1</code> vẫn chạy bình thường, và ở nhịp 5 có 1 bản ghi độc (poison pill) bay sang <code>shopflow.payment.dlt.v1</code>:</p>
<pre><code class="language-bash">node chay/kafka-11-3-van-hanh/02-mo-phong-grafana-lag-va-canh-bao.mjs</code></pre>
<p>Output từ lần chạy cào HTTP thật trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Server /metrics thật lắng nghe tại http://127.0.0.1:20047 | ORDER_RATE=24/nhịp | STALL_PARTITION=P2 | SLO=5s | RESTART_TICK=8

Nhịp 03 | cg.payment sumLag= 0 | P2: lag= 0 deltaOff=8 timeLag=0s | live-naive=200 live-progress=200 | alerts=[NONE]
Nhịp 05 | cg.payment sumLag=16 | P2: lag=16 deltaOff=0 timeLag=4s | live-naive=200 live-progress=200 | alerts=[ShopFlowPartitionStalled(P2), ShopFlowDltSpike(+1)]
Nhịp 07 | cg.payment sumLag=32 | P2: lag=32 deltaOff=0 timeLag=8s | live-naive=200 live-progress=503 | alerts=[ShopFlowPartitionStalled(P2), ShopFlowConsumerTimeLagHigh(8s&gt;5s)]
Nhịp 08 | cg.payment sumLag=24 | P2: lag=24 deltaOff=16 timeLag=6s | live-naive=200 live-progress=200 | alerts=[ShopFlowConsumerTimeLagHigh(6s&gt;5s)]
Nhịp 12 | cg.payment sumLag= 0 | P2: lag= 0 deltaOff=8 timeLag=0s | live-naive=200 live-progress=200 | alerts=[NONE]

=== Trích xuất thật từ GET http://127.0.0.1:20047/metrics tại nhịp 07 (đỉnh sự cố) ===
  kafka_consumergroup_lag{consumergroup="cg.payment.checkout",topic="shopflow.inventory.events.v1",partition="0"} 0
  kafka_consumergroup_lag{consumergroup="cg.payment.checkout",topic="shopflow.inventory.events.v1",partition="1"} 0
  kafka_consumergroup_lag{consumergroup="cg.payment.checkout",topic="shopflow.inventory.events.v1",partition="2"} 32
  kafka_consumergroup_current_offset{consumergroup="cg.payment.checkout",topic="shopflow.inventory.events.v1",partition="0"} 56
  kafka_consumergroup_current_offset{consumergroup="cg.payment.checkout",topic="shopflow.inventory.events.v1",partition="1"} 56
  kafka_consumergroup_current_offset{consumergroup="cg.payment.checkout",topic="shopflow.inventory.events.v1",partition="2"} 24
  # HELP shopflow_dlt_messages_total Messages routed to dead-letter topics
  # TYPE shopflow_dlt_messages_total counter
  shopflow_dlt_messages_total{topic="shopflow.payment.dlt.v1"} 1
  # HELP kafka_topic_partition_under_replicated_partition Count of URP partitions
  # TYPE kafka_topic_partition_under_replicated_partition gauge
  kafka_topic_partition_under_replicated_partition{cluster="shopflow"} 0

TỔNG KẾT GRAFANA: maxLag(P2)=32 | báo Kẹt tại nhịp=5 | báo TimeLag tại nhịp=6 | DLT=1 | lag cuối nhịp 12=0</div>

<p>Hãy soi nhịp 07 từ dữ liệu cào thật: <code>P0</code> và <code>P1</code> đều sạch lag (<code>0</code>) với committed offset <code>56</code>, trong khi <code>P2</code> đóng băng tại offset <code>24</code> với <code>lag=32</code> (<code>timeLag=8s &gt; SLO 5s</code>). Đáng sợ nhất là <code>/health/live-naive</code> vẫn cười tươi trả về <strong>HTTP 200</strong>, còn <code>/health/live-progress</code> lập tức trả <strong>HTTP 503</strong>! Ngay khi worker kẹt được khởi động lại ở nhịp 8, tốc độ hút bù vọt lên <code>deltaOff=16</code> và xả sạch lag về <code>0</code> ở nhịp 12.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ đặt cảnh báo theo tổng lag (<code>sum</code>) với ngưỡng tĩnh và dùng liveness probe TCP nông.</strong> Trong giờ flash sale, tổng <code>sum(lag) = 32</code> trên cả nhóm trông bé tí so với lưu lượng vài trăm đơn/giây — khiến cảnh báo tổng im bặt suốt nhiều giờ trong khi 1/3 khách hàng không bao giờ nhận được xác nhận thanh toán! Tệ hơn, liveness probe kiểu cũ chỉ xem cổng TCP tới <code>kafka-1:9092</code> còn mở hay không nên Docker/Kubernetes không bao giờ chịu khởi động lại tiến trình đang kẹt. Hãy luôn kết hợp cảnh báo kẹt theo từng partition (<code>lag &gt; 0 and increase(offset[2m]) == 0</code>) với thăm dò tiến triển offset.</p></div>

<h4>Tệp cấu hình Prometheus và luật cảnh báo thật cho ShopFlow</h4>
<p>Đặt hai tệp này trong thư mục <code>infra/</code> cạnh <code>docker-compose.yml</code>. <em>(Không chạy trong bài — cần Prometheus và Grafana qua Docker trên máy bạn; logic cào <code>/metrics</code> và đánh giá cảnh báo tương đương đã chạy thật ở Demo 2 phía trên.)</em></p>
<pre><code class="language-yaml"><span class="tok-comment"># infra/prometheus.yml</span>
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - /etc/prometheus/shopflow-alerts.yml

scrape_configs:
  - job_name: kafka-exporter
    static_configs:
      - targets: ["kafka-exporter:9308"]

  - job_name: postgres-exporter
    static_configs:
      - targets: ["postgres-exporter:9187"]

  - job_name: shopflow-spring-services
    metrics_path: /actuator/prometheus
    static_configs:
      - targets: ["order-service:8081", "payment-service:8082"]

  - job_name: shopflow-node-services
    metrics_path: /metrics
    static_configs:
      - targets: ["inventory-service:3001", "notification-service:3002"]</code></pre>

<pre><code class="language-yaml"><span class="tok-comment"># infra/shopflow-alerts.yml — danielqsj/kafka-exporter xuất nhãn "consumergroup" (không phải "group")</span>
groups:
  - name: shopflow-kafka-health
    rules:
      - alert: ShopFlowPartitionStalled
        expr: (kafka_consumergroup_lag{consumergroup=~"cg&#92;&#92;..*"} &gt; 0) and (increase(kafka_consumergroup_current_offset{consumergroup=~"cg&#92;&#92;..*"}[2m]) == 0)
        for: 1m
        labels: { severity: critical }
        annotations:
          summary: "Partition {{ $labels.partition }} trong nhom {{ $labels.consumergroup }} ngung tien offset"

      - alert: ShopFlowConsumerTimeLagHigh
        expr: |
          (kafka_consumergroup_lag{consumergroup=~"cg&#92;&#92;..*"} / clamp_min(rate(kafka_consumergroup_current_offset{consumergroup=~"cg&#92;&#92;..*"}[2m]), 0.1)) &gt; 30
        for: 2m
        labels: { severity: warning }
        annotations:
          summary: "Time lag uoc tinh vuot 30s tai {{ $labels.consumergroup }} tren {{ $labels.topic }}"

      - alert: ShopFlowUnderReplicatedPartitions
        expr: sum(kafka_topic_partition_under_replicated_partition) &gt; 0
        for: 2m
        labels: { severity: critical }
        annotations:
          summary: "Cum Kafka ShopFlow co partition thieu ban sao (URP &gt; 0) — kiem tra broker"

      - alert: ShopFlowDltSpike
        expr: sum by (topic) (increase(shopflow_dlt_messages_total[5m])) &gt; 0
        for: 0m
        labels: { severity: warning }
        annotations:
          summary: "Co ban ghi doc hai vua roi vao DLT {{ $labels.topic }}"</code></pre>

<p><strong>Nguồn xuất thực tế của từng chỉ số (tránh nhầm giữa các nguồn cào):</strong> (1) <code>kafka_consumergroup_lag</code>, <code>kafka_consumergroup_current_offset</code> và <code>kafka_topic_partition_under_replicated_partition</code> được cào từ <code>kafka-exporter:9308/metrics</code> (xuất nhãn tên là <code>consumergroup</code> đúng như <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>); (2) <code>shopflow_dlt_messages_total{topic="..."}</code> là <strong>custom counter (bộ đếm ứng dụng tự định nghĩa)</strong> do <code>inventory-service</code> (<code>:3001/metrics</code>), <code>payment-service</code> (<code>:8082/actuator/prometheus</code>) và <code>notification-service</code> (<code>:3002/metrics</code>) tự tăng và xuất ra mỗi khi đẩy bản ghi độc sang DLT — <em>không</em> phải do <code>kafka-exporter</code> sinh ra; và (3) WAL lag của replication slot <code>shopflow_order_outbox_slot</code> được cào qua <code>postgres-exporter:9187/metrics</code> (hoặc kiểm trực tiếp trên <code>psql</code> bằng truy vấn <code>SELECT slot_name, active, pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn) AS wal_lag_bytes FROM pg_replication_slots WHERE slot_name = 'shopflow_order_outbox_slot';</code> khi Grafana không truy cập được).</p>

<h3>3. Cố tình làm hỏng (GameDay Chaos): tắt broker và giết consumer giữa luồng đơn</h3>
<p>Vì sao bệnh viện và chung cư phải diễn tập báo cháy lúc 14h chiều thứ Ba thay vì đợi cháy thật lúc 2h sáng? Bởi vì một máy phát điện dự phòng chưa bao giờ được thử cắt cầu dao thì không phải dự phòng — nó chỉ là niềm tin suông! Trong vận hành Kafka, <strong>diễn tập chaos (GameDay / fault injection)</strong> là cách duy nhất kiểm chứng xem <code>RF=3</code>, <code>min.insync.replicas=2</code>, <code>acks=all</code>, Transactional Outbox và bảng <code>processed_events</code> có thật sự phối hợp ăn khớp dưới áp lực hay không.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đo trạng thái ổn định</span><span class="lz-d">Xác nhận 3/3 broker KRaft sống, <code>URP=0</code>, cả 4 consumer group có <code>lag ≈ 0</code> và luồng đơn thử đang vào <code>CONFIRMED</code> đều đặn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Viết giả thuyết rõ ràng</span><span class="lz-d">Chốt kỳ vọng trước khi phá: "Giết <code>kafka-2</code> sẽ làm URP tăng tạm, lệnh ghi vẫn thông, 0 đơn mất, và URP về 0 sau khi bật lại."</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tiêm lỗi giữa tải thật</span><span class="lz-d">Bắn <code>docker kill -s SIGKILL kafka-2</code> (rút phích điện đột ngột) giữa lúc bơm đơn — tiếp theo thử mất 2/3 broker và giết consumer giữa lô.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Quan sát Grafana &amp; Log</span><span class="lz-d">Xem URP bật lên, KRaft bầu leader mới, các lỗi chặn ghi (<code>NotEnoughReplicasException</code> / <code>NotLeaderOrFollowerException</code>) khi mất 2/3 broker và Debezium dừng đọc an toàn trên Outbox.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Phục hồi &amp; Đối soát</span><span class="lz-d">Bật lại container bị giết, chờ <code>URP=0</code> và <code>lag=0</code>, rồi chạy SQL đối soát: <code>CONFIRMED + tồn_kho_cuối == tồn_kho_ban_đầu</code>.</span></div>
</div>

<h4>Demo 3 (mô phỏng chạy thật): Diễn tập Chaos cụm 3 broker — so sánh <code>acks=1</code> yếu, chuẩn ShopFlow và cái bẫy <code>min.isr=3</code></h4>
<p>Chạy mô phỏng sau để chứng kiến cả 3 cấu hình bị giáng đòn tắt broker và giết consumer ngay giữa 36 đơn hàng (tồn kho ban đầu 30 món):</p>
<pre><code class="language-bash">node chay/kafka-11-3-van-hanh/03-mo-phong-tat-broker-va-chaos-shopflow.mjs</code></pre>
<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: TOTAL_ORDERS=36 INITIAL_STOCK=30 FOLLOWER_LAG=4 KILL_BROKER=kafka-2

=== KỊCH BẢN A (SAI): RF=3, min.insync.replicas=1, acks=1 + kill 1 broker ===
  Producer nhận ACK OK=36 | MẤT ÂM THẦM sau failover=8 đơn (0 lỗi báo về app!)
  Đơn CONFIRMED=28 (đáng lẽ 30) | tồn kho cuối=2 =&gt; LỆCH ĐỐI SOÁT!

=== KỊCH BẢN B (CHUẨN SHOPFLOW): RF=3, min.insync.replicas=2, acks=all + Outbox + processed_events ===
  Nhịp 03 [CHAOS #1]: docker kill kafka-2 -&gt; sống=2/3, quorum=true, URP=6/6, UnderMinIsr=0/6
  Nhịp 06 [CHAOS #2]: docker stop kafka-3 -&gt; sống=1/3, quorum=false, URP=6/6, UnderMinIsr=6/6 (tạm chặn ghi an toàn)
  Nhịp 08 [PHỤC HỒI]: bật lại kafka-2 &amp; kafka-3 -&gt; sống=3/3, quorum=true, URP=0/6
  Nhịp 09 [CHAOS #3]: docker kill inventory-service-1 sau COMMIT DB / trước commit offset -&gt; giao lại 2 bản ghi
  Kết quả: tổng đơn=36 | CONFIRMED=30 | từ chối hết hàng=6 | tồn kho=0
  Đối soát kho: (CONFIRMED 30 + tồn 0) - ban đầu 30 = 0 (sai lệch=0)
  Mất âm thầm=0 | chặn ghi khi mất 2/3 broker=10 (NotEnoughReplicas=3, NoLeader/Timeout=7) | outbox tồn đọng cuối=0
  Giao lại khi kill consumer=2 | processed_events chặn trùng=2 | đỉnh URP=6/6 -&gt; cuối URP=0/6 | lag cuối=0

=== KỊCH BẢN C (BẪY CẤU HÌNH): RF=3, min.insync.replicas=3, acks=all + stop 1 broker ===
  Broker sống=2/3 | UnderMinIsr=6/6 | ghi thử=12 -&gt; BỊ TỪ CHỐI=12/12 (mất toàn bộ chịu lỗi!)</div>

<p>Đặt ba kịch bản cạnh nhau, bạn sẽ thấy trọn vẹn lý do mọi chương trước trong khoá học tồn tại:</p>
<ul>
<li><strong>Kịch bản A (<code>acks=1, min.insync.replicas=1</code>)</strong>: giết <code>kafka-2</code> làm <strong>8 đơn đã báo ACK thành công bốc hơi âm thầm</strong> (0 lỗi trả về ứng dụng!). Khi đối soát cuối ngày mới tá hoả thấy <code>CONFIRMED=28</code> thay vì <code>30</code>, dư 2 món hàng ma.</li>
<li><strong>Kịch bản B (Chuẩn ShopFlow: <code>RF=3, min.insync.replicas=2, acks=all</code> + Outbox + <code>processed_events</code>)</strong>: chịu trọn <strong>3 cú đánh liên tiếp</strong> — (1) rút điện <code>kafka-2</code> vẫn ghi thông suốt với <code>UnderMinIsr=0/6</code>; (2) tắt thêm <code>kafka-3</code> (mất 2/3 broker) làm cụm KRaft mất đa số quorum (<code>1/3 &lt; 2/3</code>) và phát sinh <strong>hai loại lỗi từ chối ghi công khai tuỳ vị trí leader của từng partition</strong>: các partition vẫn còn leader trên 1 broker sống trả <code>NotEnoughReplicasException</code> (vì ISR=1 &lt; 2; <code>3</code> lần chặn), còn các partition có leader từng nằm trên 2 broker đã tắt bị mất leader không bầu lại được nên trả <code>NotLeaderOrFollowerException</code> rồi <code>TimeoutException</code> khi hết <code>delivery.timeout.ms</code> (<code>7</code> lần chặn) — trong lúc đó đơn đã commit nằm yên lành trong bảng <code>outbox_events</code> của PostgreSQL; (3) giết cứng <code>inventory-service-1</code> sau COMMIT DB / trước commit offset khiến Kafka giao lại 2 bản ghi, và cả 2 đều bị <code>processed_events</code> chặn sạch (<code>chặn trùng=2</code>). Đối soát cuối: <strong><code>CONFIRMED 30 + tồn 0 - ban đầu 30 = 0 sai lệch</code></strong>, <code>mất âm thầm=0</code>, <code>URP=0/6</code>, <code>lag=0</code>!</li>
<li><strong>Kịch bản C (<code>RF=3, min.insync.replicas=3</code>)</strong>: chỉ cần tắt đúng 1 broker (kể cả tắt có kế hoạch để vá bảo mật!), cả cụm từ chối sạch <strong>12/12 lượt ghi</strong>. Bạn tốn tiền nuôi 3 broker nhưng độ sẵn sàng lại <em>kém hơn cả chạy 1 broker</em>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm <code>docker stop</code> êm ái với <code>docker kill -s SIGKILL</code>, hoặc đặt <code>min.insync.replicas = replication.factor</code>.</strong> Lệnh <code>docker stop</code> gửi tín hiệu <code>SIGTERM</code>, cho phép Kafka thực hiện Controlled Shutdown (tắt có kiểm soát: bàn giao leader êm ái rồi mới dừng) và cho consumer kịp commit offset. Lệnh đó chỉ kiểm thử bảo trì có kế hoạch — KHÔNG kiểm thử sập nguồn hay OOM kill (<code>Exit 137</code>). Luôn diễn tập cả hai: <code>docker stop</code> để kiểm nâng cấp không giật, và <code>docker kill -s SIGKILL</code> để kiểm sập đột ngột! Đồng thời luôn giữ <code>min.insync.replicas = RF - 1</code> (bằng <code>2</code> khi <code>RF=3</code>) để mất 1 broker không khoá ghi.</p></div>

<h3>4. Kịch bản lệnh Chaos thật, câu SQL đối soát và healthcheck tiến triển offset</h3>
<p>Khi cụm ShopFlow đã chạy bằng <code>docker compose up -d</code> trên máy bạn, hãy mở Grafana tại <code>http://127.0.0.1:3000</code> ở một cửa sổ và chạy đúng chuỗi diễn tập dưới đây ở terminal. <em>(Không chạy trong bài — cần Docker Engine và container Apache Kafka 4.4.0 trên máy bạn; trạng thái cụm và đối soát tương đương đã chạy thật ở Demo 3 phía trên.)</em></p>
<pre><code class="language-bash"><span class="tok-comment"># 1) Kiểm trạng thái ổn định: đủ 3 KRaft voter, 0 URP, 4 consumer group đang hoạt động</span>
docker exec kafka-1 /opt/kafka/bin/kafka-metadata-quorum.sh --bootstrap-server kafka-1:9092 describe --status
docker exec kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --describe --under-replicated-partitions
docker exec kafka-1 /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server kafka-1:9092 --describe --all-groups

<span class="tok-comment"># 2) Bài phá #1: rút phích điện đột ngột 1 broker (kafka-2) ngay giữa đợt đơn</span>
docker kill -s SIGKILL kafka-2
<span class="tok-comment"># Quan sát: --under-replicated-partitions báo URP &gt; 0,</span>
<span class="tok-comment"># nhưng --under-min-isr-partitions phải RỖNG (vì 2/3 &gt;= min.insync.replicas=2).</span>
docker exec kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --describe --under-min-isr-partitions

<span class="tok-comment"># 3) Bật lại kafka-2, chờ URP về 0 rồi cân bằng lại Preferred Leader</span>
docker start kafka-2
docker exec kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --describe --under-replicated-partitions
docker exec kafka-1 /opt/kafka/bin/kafka-leader-election.sh --bootstrap-server kafka-1:9092 --election-type PREFERRED --all-topic-partitions

<span class="tok-comment"># 4) Bài phá #2: giết inventory-service giữa lô, bật lại và xem lag xả về 0 trên Grafana</span>
docker kill -s SIGKILL shopflow-inventory-service
sleep 5
docker start shopflow-inventory-service

<span class="tok-comment"># 5) Đối soát SQL đầu-cuối (chứng minh 0 mất đơn, 0 bán âm kho, 0 trừ tiền trùng)</span>
docker exec shopflow-postgres psql -U shopflow -d shopflow_orders -c "
  SELECT status, count(*) FROM orders GROUP BY status ORDER BY status;
  SELECT count(*) AS stuck_outbox FROM outbox_events;
"
docker exec shopflow-postgres psql -U shopflow -d shopflow_inventory -c "
  SELECT sku, available_qty, reserved_qty FROM sku_stock ORDER BY sku;
  SELECT count(*) AS processed_count FROM processed_events;
"</code></pre>

<p>Khi chạy <code>kafka-consumer-groups.sh --describe --all-groups</code> trên máy mình, hãy nhìn vào 4 cột quan trọng: <code>CURRENT-OFFSET</code> (offset kế tiếp sẽ đọc), <code>LOG-END-OFFSET</code> (vị trí bản ghi mới nhất), <code>LAG</code> (<code>LOG-END-OFFSET - CURRENT-OFFSET</code>), và <code>CONSUMER-ID / HOST</code> (đảm bảo mọi partition đều có chủ sở hữu và không partition nào bị bỏ rơi).</p>

<h4>Viết endpoint kiểm sống theo tiến triển offset cho Node.js (<code>inventory-service</code>) và Spring Boot (<code>payment-service</code>)</h4>
<p>Đừng viết route <code>/health</code> ngây thơ chỉ trả HTTP 200 mỗi khi Express hay Tomcat còn lắng nghe cổng — và tránh một lỗi tinh vi nếu chỉ cập nhật cờ lag <em>sau khi xử lý xong lô</em> (nếu lô trước kết thúc ở <code>lag=0</code> rồi tin mới tới đúng lúc consumer treo/deadlock trước khi xong lô kế tiếp, cờ sẽ giữ nguyên <code>false</code> và trả HTTP 200 mãi mãi!). Thay vào đó, hãy đánh dấu <code>inFlight</code> ngay khi bắt đầu xử lý lô <em>kết hợp</em> một vòng kiểm tra lag bất đồng bộ độc lập bằng <code>AdminClient</code> ngoài luồng consumer. <em>(Mã minh hoạ cấu trúc thật — không chạy ở đây; hành vi HTTP 200 vs 503 tương đương đã chạy thật ở Demo 2 phía trên.)</em></p>
<pre><code class="language-typescript"><span class="tok-comment">// services/inventory-service/src/health.ts (Node.js TypeScript)</span>
export class ProgressHealthTracker {
  private lastOffsetAdvancedAt = Date.now();
  private workPendingSince: number | null = null;
  private inFlight = false;
  private externalLag = 0;

  <span class="tok-comment">// Gọi ngay đầu eachBatch() để bắt treo trong lúc xử lý dù lô trước kết thúc với lag = 0</span>
  markBatchStarted() {
    this.inFlight = true;
    this.workPendingSince ??= Date.now();
  }

  <span class="tok-comment">// Gọi từ một bộ hẹn giờ riêng dùng Kafka AdminClient (tách khỏi vòng lặp poll của consumer)</span>
  updateExternalLag(totalLag: number) {
    this.externalLag = totalLag;
    if (totalLag &gt; 0) this.workPendingSince ??= Date.now();
    else if (!this.inFlight) this.workPendingSince = null;
  }

  markBatchProcessed(recordCount: number, remainingLag: number) {
    const now = Date.now();
    this.inFlight = false;
    this.externalLag = remainingLag;
    if (recordCount &gt; 0) this.lastOffsetAdvancedAt = now;
    this.workPendingSince = remainingLag &gt; 0 ? now : null;
  }

  isLive(maxStallMs = 60_000): boolean {
    if (!this.inFlight &amp;&amp; this.externalLag === 0) return true; // partition rảnh không có đơn thì vẫn khoẻ
    const baseline = Math.max(this.lastOffsetAdvancedAt, this.workPendingSince ?? 0);
    return Date.now() - baseline &lt; maxStallMs;
  }
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// services/payment-service/src/main/java/com/shopflow/payment/KafkaProgressHealthIndicator.java</span>
@Component
public class KafkaProgressHealthIndicator implements HealthIndicator {
  private final AtomicLong lastAdvanceEpochMs = new AtomicLong(System.currentTimeMillis());
  private final AtomicLong workPendingSinceMs = new AtomicLong(0L);
  private final AtomicBoolean inFlight = new AtomicBoolean(false);
  private final AtomicLong externalLag = new AtomicLong(0L);

  <span class="tok-comment">// Gọi ngay cửa vào listener trước xử lý nghiệp vụ để bắt deadlock trong @KafkaListener</span>
  public void markBatchStarted() {
    inFlight.set(true);
    workPendingSinceMs.compareAndSet(0L, System.currentTimeMillis());
  }

  <span class="tok-comment">// Gọi từ một tác vụ @Scheduled dùng AdminClient độc lập để bắt treo ở vòng poll/rebalance</span>
  public void updateExternalLag(long totalLag) {
    externalLag.set(totalLag);
    if (totalLag &gt; 0) workPendingSinceMs.compareAndSet(0L, System.currentTimeMillis());
    else if (!inFlight.get()) workPendingSinceMs.set(0L);
  }

  public void recordProgress(int recordCount, long remainingLag) {
    long now = System.currentTimeMillis();
    inFlight.set(false);
    externalLag.set(remainingLag);
    if (recordCount &gt; 0) lastAdvanceEpochMs.set(now);
    workPendingSinceMs.set(remainingLag &gt; 0 ? now : 0L);
  }

  @Override
  public Health health() {
    if (!inFlight.get() &amp;&amp; externalLag.get() == 0L) {
      return Health.up().withDetail("state", "idle").build();
    }
    long baseline = Math.max(lastAdvanceEpochMs.get(), workPendingSinceMs.get());
    long stalledMs = System.currentTimeMillis() - baseline;
    if (stalledMs &gt; 60_000L) {
      return Health.down().withDetail("reason", "consumer-offset-stalled")
          .withDetail("stalledMs", stalledMs).build();
    }
    return Health.up().withDetail("stalledMs", stalledMs).build();
  }
}</code></pre>

<h3>5. "Nếu… thì sao", bằng chứng thực tế có nguồn, bài học từ cuongthai.com và góc kẻ xấu</h3>
<p>Trước khi coi sổ tay vận hành của mình là hoàn chỉnh, hãy tự hỏi 4 tình huống oái oăm sau:</p>
<ol>
<li><strong>Nếu <code>kafka-2</code> sống lại với ổ đĩa trống trơn (mất volume cũ) thì sao?</strong> Nhờ <code>RF=3</code> và <code>kafka-1</code>/<code>kafka-3</code> vẫn còn đủ bản sao trong ISR, <code>kafka-2</code> sẽ gia nhập lại và kéo toàn bộ segment log từ các leader về cho tới khi <code>URP</code> tụt về <code>0</code>. Tuy nhiên, nhớ bài học <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>: chép lại hàng chục gigabyte hết tốc lực card mạng có thể bóp nghẹt lưu lượng production nếu bạn không bóp băng thông nhân bản (<code>leader.replication.throttled.rate</code> / <code>follower.replication.throttled.rate</code>) — và nhớ gỡ chốt bóp băng thông ngay sau khi đuổi kịp!</li>
<li><strong>Nếu chính Prometheus hoặc Grafana sập đúng lúc broker gặp sự cố thì sao?</strong> Mất bảng theo dõi KHÔNG làm Kafka ngừng nhận đơn — lớp giám sát nằm tách ngoài luồng dữ liệu. Đó là lý do mọi runbook (sổ tay xử lý sự cố) chuẩn đều kẹp sẵn bộ lệnh CLI dự phòng (<code>kafka-topics.sh --under-replicated-partitions</code>, <code>kafka-consumer-groups.sh --describe</code>) để trực tiếp khám cụm ngay cả khi Grafana tối màn hình.</li>
<li><strong>Nếu Debezium Connect chết 15 phút trong lúc khách vẫn đặt đơn liên tục thì sao?</strong> Vì <code>order-service</code> ghi đơn + <code>outbox_events</code> nguyên tử trong PostgreSQL, không một đơn nào bị mất. Rủi ro chuyển sang <strong>ổ đĩa PostgreSQL</strong>: replication slot <code>shopflow_order_outbox_slot</code> đang ngủ sẽ giữ lại toàn bộ tệp WAL khiến Postgres không thể dọn đĩa. Hãy luôn theo dõi WAL slot lag (Khung 4) và cấu hình <code>max_slot_wal_keep_size</code> trong PostgreSQL để một connector chết không bao giờ đánh sập đĩa CSDL.</li>
<li><strong>Nếu một thành viên bấm nhầm script diễn tập chaos lên môi trường staging/production thay vì máy local thì sao?</strong> Tuyệt đối không viết script <code>docker kill kafka-2</code> trần trụi! Hãy ép chốt kiểm biến môi trường ngay dòng đầu (<code>[ "&#36;{SHOPFLOW_ENV}" = "local-chaos" ] || exit 1</code>) và in rõ Docker context hiện hành trước khi chạm vào bất kỳ container nào.</li>
</ol>

<p><strong>Bằng chứng thực tế có nguồn chính thống:</strong></p>
<ul>
<li><strong>Cloudflare (24/01/2023)</strong> — trong bài blog kỹ thuật chính thức <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em> (<a href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">blog.cloudflare.com</a>), đội kỹ thuật Cloudflare kể lại thực tế chạy consumer Kafka trên Kubernetes: kiểm tra sống (liveness) kiểu cũ chỉ xem còn giữ kết nối tới broker hay không ⇒ consumer bị kẹt cứng vẫn được báo là "khoẻ" mãi mãi. Họ đổi sang kiểm dựa trên tiến triển offset/lag (offset đã commit có nhích lên không) để Kubernetes tự động khởi động lại consumer kẹt — đúng nguyên lý Demo 2 bạn vừa chạy.</li>
<li><strong>Cloudflare (19/07/2022)</strong> — trong bài <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (<a href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">blog.cloudflare.com</a>), Cloudflare cho biết họ vận hành Kafka trên production từ năm 2014 với 14 cụm Kafka tách riêng (~330 node trải nhiều trung tâm dữ liệu) nhằm cô lập bán kính sát thương và dễ nâng cấp từng phần — bài học sống động vì sao không nhét mọi hệ thống vào một cụm duy nhất.</li>
<li><strong>Sách Google SRE</strong> — chương <em>"Addressing Cascading Failures"</em> (<a href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">sre.google</a>) phân tích rõ cách bão thử lại (retry storm) và kiểm sống sai lệch khuếch đại lỗi của một nút đơn lẻ thành sập dây chuyền toàn cụm nếu đội ngũ không giới hạn thử lại và diễn tập phục hồi trước giờ cao điểm.</li>
</ul>

<div class="note-ct"><strong>Bài học vận hành THẬT từ <code>cuongthai.com</code> áp thẳng vào cụm ShopFlow:</strong>
<ul>
<li><strong>02/07/2026 (thiếu route trả 404 → thêm cửa kiểm khói smoke-test)</strong>: production từng chạy nhầm bản dựng dở không gắn route <code>/api/v1/gifs</code> gây 404, dẫn tới quy tắc bắt buộc chạy smoke-test sau mỗi lần deploy. Ở ShopFlow (Demo 1 Đợt 5), ta áp đúng kỷ luật đó: chưa coi <code>docker compose up</code> là thành công cho tới khi 1 đơn thử chạy xuyên Outbox → Kafka → Kho → Thanh toán → <code>CONFIRMED</code>.</li>
<li><strong>18/08/2026 (nhầm Dockerfile Alpine/musl → API chết 502 ~7 phút &amp; <code>no space left on device</code> khi đĩa còn 1,8 GB)</strong>: "build xanh không đồng nghĩa ảnh chạy được", và dựng ảnh nặng ngay trên VPS 6 GB RAM chung với PostgreSQL từng gây OOM (<code>Exit 137</code>) lẫn cạn đĩa. Với ShopFlow, phải kiểm ảnh chạy thật, giới hạn tài nguyên container và giám sát dung lượng đĩa broker/PostgreSQL song song với consumer lag.</li>
<li><strong>03/07/2026 &amp; 06/07/2026 (hai luồng deploy đua nhau → lỗi 500 &amp; <code>Exited (137)</code>)</strong>: hai tiến trình deploy tự động chạy chồng tạo container mồ côi. Vì vậy cụm ShopFlow dùng thứ tự khởi động 5 đợt tất định và <code>stop_grace_period</code> rõ ràng thay vì khởi động chồng chéo.</li>
<li>Khoá thật lọt vào test (<strong>chạy dev/test bằng khoá R2 &amp; email thật → tệp rác &amp; thư trả về)</strong>: test chạm vào dịch vụ thật làm bẩn production. Trong tệp Compose của ShopFlow, <code>NOTIFY_SANDBOX=true</code> được khoá cứng ở môi trường học/test để bạn tha hồ bắn hàng nghìn đơn diễn tập chaos mà <strong>0 email thật bị gửi ra ngoài</strong>.</li>
</ul>
</div>

<div class="callout danger"><p><strong>Góc kẻ xấu (kịch bản giả định — không gán cho công ty có tên):</strong></p>
<ol>
<li><strong>Kịch bản 1 — Lộ cổng REST Kafka Connect (<code>:8083</code>) hoặc Prometheus/Grafana không xác thực:</strong> Nếu một nhóm bê nguyên <code>docker-compose.yml</code> mẫu lên VPS công khai rồi mở <code>8083:8083</code> hoặc <code>9090:9090</code> trên <code>0.0.0.0</code>, kẻ tấn công quét cổng có thể gửi <code>DELETE /connectors/shopflow-order-outbox-connector</code> (làm ngưng trệ toàn bộ luồng đẩy đơn hàng trong im lặng), hoặc gửi <code>POST /connectors</code> cài thêm một Sink connector lạ để hút trộm dữ liệu toàn bộ topic Kafka — thậm chí đọc thẳng mật khẩu CSDL trong cấu hình connector! <em>Cách phòng:</em> tuyệt đối không mở cổng <code>8083</code>/<code>9090</code> ra <code>0.0.0.0</code>, nhốt hạ tầng vào mạng nội bộ, bật TLS + SASL + ACL như <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>, và nạp mật khẩu connector qua bộ quản lý bí mật thay vì ghi trần trong tệp JSON.</li>
<li><strong>Kịch bản 2 — Bơm tin độc (Poison-Pill) &amp; bão thử lại đúng lúc bảo trì 1 broker:</strong> Giả sử kẻ xấu tìm được một biến thể dữ liệu đơn hàng khiến <code>payment-service</code> ném ngoại lệ chưa xử lý hoặc treo tới hết timeout, rồi bắn dồn dập đúng lúc cụm đang tắt 1 broker để nâng cấp (<code>URP &gt; 0</code>). Nếu thiếu chốt chặn đầu vào API và thiếu giới hạn số lần thử lại + DLT (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>), đợt tấn công sẽ châm ngòi bão rebalance và đẩy 2 broker còn lại quá tải CPU/đĩa. <em>Cách phòng:</em> kiểm tra dữ liệu chặt ở cửa <code>order-service</code>, giới hạn tốc độ theo IP/tài khoản, chặn trần số lần retry trước khi đẩy DLT, và thiết lập điều kiện dừng bảo trì ngay nếu DLT tăng vọt hoặc broker chạm ngưỡng bão hoà.</li>
</ol>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Khai báo hạ tầng và topic bằng mã (GitOps / IaC):</strong> Công ty không tạo topic hay đăng ký Debezium connector bằng tay trên giao diện. Danh sách topic, <code>min.insync.replicas</code>, ACL và cấu hình Connect đều nằm trong Git, qua code review rồi áp dụng tự động bằng Terraform, Strimzi CRD (trên Kubernetes) hoặc đường ống CI.</li>
<li><strong>Bảng Grafana đóng gói sẵn kèm link runbook trong cảnh báo:</strong> JSON của bảng điều khiển Grafana được lưu trong Git dưới thư mục <code>provisioning/</code>; mỗi cảnh báo bắn ra đều đính kèm đường dẫn runbook ghi rõ lệnh CLI kiểm tra và điều kiện dừng khẩn cấp cho người trực ca.</li>
<li><strong>Diễn tập GameDay định kỳ trên staging với tiêu chí chấm điểm định lượng:</strong> Trước mỗi đợt khuyến mãi lớn, đội backend và SRE cùng tổ chức diễn tập tắt broker, tạm dừng Debezium, giết consumer giữa lô rồi chạy script đối soát tự động chứng minh <code>sai_lệch == 0</code> trước khi ký duyệt phát hành.</li>
<li><strong>Nâng cấp cuốn chiếu kỷ luật (Controlled Rolling Restart):</strong> Trước khi khởi động lại từng broker, script tự động kiểm <code>URP == 0</code>, dùng tắt êm <code>SIGTERM</code> (tuyệt đối không <code>kill -9</code> lúc bảo trì), và chỉ chuyển sang broker kế tiếp sau khi <code>URP</code> tụt hẳn về <code>0</code> (xem <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>).</li>
<li><strong>Cô lập môi trường và khoá cứng hộp cát (Sandbox):</strong> Môi trường staging/chaos dùng tài khoản tách biệt hoàn toàn với production, khoá cứng hộp cát gửi email/cổng thanh toán, và gắn chốt kiểm tên môi trường trong mọi script tiêm lỗi.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Intern / Fresher — "Cụm Kafka có 3 broker với <code>replication.factor=3</code>. Chuyện gì xảy ra với hệ thống đặt hàng nếu 1 broker chết đột ngột?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> Nếu đặt <code>min.insync.replicas=2</code> và producer dùng <code>acks=all</code>, 2 broker còn sống vẫn giữ đủ KRaft quorum, tự bầu leader mới cho các partition từng nằm trên broker chết, và tiếp tục nhận đơn với 0 dữ liệu mất. Chỉ số <code>UnderReplicatedPartitions</code> sẽ tăng tạm cho tới khi broker kia bật lại và chép đuổi kịp.</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Sao không đặt luôn <code>min.insync.replicas=3</code> cho chắc ăn cả 3 bản sao?" → Vì chỉ cần 1 broker tắt (dù để bảo trì), ISR tụt xuống 2 &lt; 3 khiến 100% lệnh ghi bị từ chối — trả tiền 3 máy mà mất hoàn toàn khả năng chịu lỗi (như Demo 3 Kịch bản C).</li>
  <li><em>Lỗi hay gặp:</em> Trả lời chung chung "Kafka tự chịu lỗi nên chết bao nhiêu broker cũng chạy bình thường" — quên mất điều kiện đa số KRaft quorum (cần ít nhất 2/3) và <code>min.insync.replicas</code>.</li>
  </ul>
</li>
<li><strong>Junior (0–1 năm) — "Grafana báo tổng consumer lag của nhóm <code>cg.payment.checkout</code> chỉ có 30 tin, healthcheck container vẫn trả HTTP 200. Vì sao nhiều khách kêu đơn bị treo mãi không xác nhận?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> Nhìn tổng lag của cả nhóm che khuất đúng 1 partition đang kẹt cứng (ví dụ <code>P0=0, P1=0, P2=30</code> và offset không nhích lên), còn healthcheck kiểu cũ chỉ kiểm cổng HTTP/TCP còn mở chứ không kiểm vòng lặp poll Kafka có đang tiến tới không. Cần soi lag tách từng partition + <code>increase(current_offset[2m])</code> và đổi liveness sang theo dõi tiến triển offset.</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Sao không đặt cảnh báo cứ lag &gt; 10 là réo?" → Topic lưu lượng cao có thể vọt vài trăm tin trong nửa giây rồi xả sạch ngay, gây báo giả; hãy cảnh báo theo <em>time lag</em> so với SLO và theo điều kiện <em>lag &gt; 0 nhưng offset đứng im</em>.</li>
  <li><em>Lỗi hay gặp:</em> Đề xuất tăng ngay số pod từ 6 lên 12 khi topic chỉ có 6 partition (6 pod dư ra sẽ ngồi chơi hoàn toàn).</li>
  </ul>
</li>
<li><strong>Mid-level (1–2 năm) — "Lúc diễn tập chaos ta lỡ tắt cùng lúc 2 trên 3 broker Kafka trong 2 phút. Những đơn khách đặt trong 2 phút đó có bị mất không?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> Với kiến trúc ShopFlow thì KHÔNG mất. Khi 2/3 broker tắt, cụm KRaft mất đa số quorum (<code>1/3 &lt; 2/3</code>) và từ chối ghi công khai mà không mất âm thầm — cụ thể, các partition vẫn còn leader trên 1 broker sống trả <code>NotEnoughReplicasException</code> nếu ISR đã kịp co về 1 trước khi mất quorum (hoặc chỉ hết giờ chờ nếu hai broker mất đúng cùng lúc, vì không còn quorum thì ISR không co lại được), còn các partition có leader từng nằm trên 2 broker đã tắt bị mất leader không bầu lại được nên lỗi <code>NotLeaderOrFollowerException</code> / <code>TimeoutException</code> (hết <code>delivery.timeout.ms</code>). Trong khi đó, <code>order-service</code> đã commit đơn hàng cùng dòng <code>outbox_events</code> nguyên tử trong PostgreSQL, nên Debezium chỉ tạm dừng chờ tới khi có lại ít nhất 2 broker khôi phục quorum và ISR &ge; 2 rồi đẩy tiếp toàn bộ phần tồn đọng.</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu Kafka chết kéo dài vài tiếng trong khi Postgres vẫn nhận đơn đều thì rủi ro lớn nhất nằm ở đâu?" → Replication slot trên PostgreSQL sẽ ghim giữ tệp WAL chưa được Debezium đọc tới, có nguy cơ làm đầy ổ đĩa CSDL nếu không đặt <code>max_slot_wal_keep_size</code> và cảnh báo dung lượng đĩa.</li>
  <li><em>Lỗi hay gặp:</em> Tưởng bộ đệm trong RAM của producer Kafka sẽ giữ được đơn mãi mãi — thật ra RAM producer sẽ rơi bản ghi khi hết <code>delivery.timeout.ms</code> hoặc khi dịch vụ khởi động lại; chính bảng Outbox trong PostgreSQL mới là thứ gánh độ bền qua sự cố kéo dài.</li>
  </ul>
</li>
<li><strong>Senior (3+ năm) — "Hãy thiết kế một buổi diễn tập chaos lặp lại được cho luồng đặt hàng 4 dịch vụ trước ngày flash sale. Dựa vào đâu để kết luận hệ thống ĐẠT?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> Chốt chỉ số trạng thái ổn định (<code>URP=0</code>, độ trễ xác nhận đơn p99, <code>DLT=0</code>), chạy kịch bản tiêm lỗi trên staging dưới tải giả lập flash sale (<code>SIGKILL</code> 1 broker, <code>SIGKILL</code> 1 pod consumer giữa lô, làm chậm cổng thanh toán, bơm poison pill), kiểm chứng cảnh báo nổ đúng hạn (kể cả phát hiện partition kẹt), rồi chạy script đối soát tự động xuyên 4 CSDL khẳng định <code>CONFIRMED + tồn_cuối == tồn_đầu</code>, <code>trừ_tiền_trùng == 0</code>, <code>mất_âm_thầm == 0</code>, và sau phục hồi <code>lag == 0</code>, <code>URP == 0</code>.</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao trước khi phá phải kiểm <code>replication.factor</code> của <code>__consumer_offsets</code>?" → Vì nếu topic nội bộ đó vẫn đang là <code>RF=1</code>, giết 1 broker sẽ làm tê liệt lệnh commit offset của mọi consumer group dù các topic đơn hàng đều có <code>RF=3</code>.</li>
  <li><em>Lỗi hay gặp:</em> Chỉ nhìn <code>POST /orders</code> không trả lỗi 500 rồi tuyên bố đạt mà không đối soát số liệu cuối giữa 4 cơ sở dữ liệu và không kiểm tra DLT/URP hồi phục.</li>
  </ul>
</li>
</ol>

<p>Cụm ShopFlow giờ đã chạy trọn gói, giám sát được từng partition và đứng vững sau các cú đánh chaos có kiểm soát. Bước cuối cùng trong <a href="/courses/kafka/learn?lessonSlug=kafka-11-4-tong-ket">Bài 11.4 — Tổng kết và câu chuyện phỏng vấn</a> sẽ xâu chuỗi checklist toàn khoá và biến chính những con số vừa đo thành câu chuyện phỏng vấn thuyết phục nhất của bạn.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Phá thứ tự khởi động và tắt smoke-test (Demo 1):</strong> Chạy <code>AUTO_CREATE_TOPICS=false SKIP_SMOKE=1 node chay/kafka-11-3-van-hanh/01-mo-phong-khoi-dong-cum-compose.mjs</code>. Quan sát Cách A báo lỗi rõ <code>UnknownTopicOrPartitionException</code> (tạo 0/8 topic thay vì âm thầm đẻ topic hỏng <code>P=1, RF=1</code>), và giải thích vì sao bỏ qua bước kiểm khói khiến Cách B không còn bằng chứng hệ thống chạy thông.</li>
<li><strong>Siết ngưỡng SLO và đổi partition kẹt trên Grafana (Demo 2):</strong> Chạy <code>ORDER_RATE=36 STALL_PARTITION=0 TIME_LAG_SLO_SEC=3 AUTO_RESTART_TICK=10 node chay/kafka-11-3-van-hanh/02-mo-phong-grafana-lag-va-canh-bao.mjs</code>. Quan sát <code>maxLag(P0)</code> leo lên <code>72</code>, cả hai cảnh báo <code>ShopFlowPartitionStalled(P0)</code> và <code>ShopFlowConsumerTimeLagHigh</code> cùng nổ ở nhịp 5, và giải thích vì sao tới nhịp 12 lag vẫn còn <code>36</code> (kẹt dài hơn thì cần nhiều nhịp xả bù gấp đôi hơn).</li>
<li><strong>Đổi mục tiêu giết broker và tăng độ trễ follower (Demo 3):</strong> Chạy <code>TOTAL_ORDERS=48 INITIAL_STOCK=40 FOLLOWER_LAG=6 KILL_BROKER=1 node chay/kafka-11-3-van-hanh/03-mo-phong-tat-broker-va-chaos-shopflow.mjs</code>. Đối chiếu thấy Kịch bản A mất âm thầm tới <code>12</code> đơn, trong khi Kịch bản B chịu trọn <code>docker kill kafka-1</code>, <code>docker stop kafka-2</code> và <code>3</code> bản ghi giao lại giữa lô với <code>sai lệch=0</code>, <code>processed_events</code> chặn sạch cả <code>3</code> bản trùng, <code>lag cuối=0</code>.</li>
<li><strong>Viết báo cáo diễn tập 1 trang (chuẩn bị cho Bài 11.4):</strong> Trong repo dự án của bạn (ShopFlow hoặc đề tài LabFlow bạn đã chọn ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bài 0.8</a>), tạo tệp <code>GAMEDAY-REPORT.md</code> ghi rõ: (a) 5 đợt healthcheck Compose, (b) 4 khung Grafana + ngưỡng cảnh báo, và (c) 3 bài phá chaos kèm câu SQL đối soát để mang vào buổi phỏng vấn.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba biến thể lệnh trên đều chạy thoát mã <code>0</code>, bạn giải thích trôi chảy từ output vì sao ở nhịp 07 <code>live-naive=200</code> còn <code>live-progress=503</code> và vì sao Kịch bản B giữ được <code>sai lệch=0</code> dù bị giao lại 3 bản ghi, cùng tệp <code>GAMEDAY-REPORT.md</code> có số liệu kiểm chứng cụ thể.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">KRaft Quorum (Nhóm biểu quyết siêu dữ liệu)</span><span class="v">Tập đa số controller của Kafka 4.x (ít nhất 2 trên 3 node) chịu trách nhiệm quản lý siêu dữ liệu cụm và bầu leader mà không cần ZooKeeper.</span></div>
<div class="kv"><span class="k">Controlled Shutdown (Tắt có kiểm soát)</span><span class="v">Cơ chế broker nhận <code>SIGTERM</code> (<code>controlled.shutdown.enable=true</code>) để bàn giao toàn bộ leader partition êm ái trước khi thoát, khác hẳn <code>SIGKILL</code> rút điện.</span></div>
<div class="kv"><span class="k">Under-Replicated Partitions — URP (Partition thiếu bản sao)</span><span class="v">Số partition có tập ISR hiện tại nhỏ hơn hệ số nhân bản cấu hình — tín hiệu đầu tiên báo broker đang sập hoặc chép không kịp.</span></div>
<div class="kv"><span class="k">Offset-Progress Probe (Thăm dò tiến triển offset)</span><span class="v">Kiểm tra sống dựa trên việc committed offset có thật sự nhích lên khi còn lag hay không, bắt được consumer treo cứng dù cổng TCP vẫn mở.</span></div>
<div class="kv"><span class="k">Chaos Drill / GameDay (Diễn tập cố tình làm hỏng)</span><span class="v">Buổi tiêm lỗi có kế hoạch và có kiểm soát (tắt broker, giết consumer giữa lô) để chứng minh hệ thống tự phục hồi và bảo toàn dữ liệu trước sự cố thật.</span></div>
<div class="kv"><span class="k">End-to-End Reconciliation (Đối soát đầu-cuối)</span><span class="v">Truy vấn kiểm tra bất biến xuyên các cơ sở dữ liệu (ví dụ <code>CONFIRMED + tồn_cuối == tồn_đầu</code>) chứng minh 0 mất đơn và 0 xử lý trùng sau phục hồi.</span></div>
<div class="kv"><span class="k">Canary Smoke-Test (Đơn kiểm khói sau khởi động)</span><span class="v">Một giao dịch tổng hợp bắn ngay sau khi cụm lên để xác nhận toàn tuyến Outbox → Kafka → các dịch vụ → CSDL thông suốt.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Bật trọn cụm Kafka nhiều dịch vụ an toàn đòi hỏi khởi động theo 5 đợt <code>healthcheck</code> (<code>service_healthy</code> + <code>service_completed_successfully</code>), đặt <code>auto.create.topics.enable=false</code>, nâng <code>RF=3</code> cho cả topic nghiệp vụ lẫn topic nội bộ (<code>__consumer_offsets</code>) và chốt bằng đơn kiểm khói.</li>
<li>Không bao giờ chỉ giám sát Kafka bằng tổng lag (<code>sum</code>) hay liveness TCP nông: hãy tách bảng Grafana theo <code>(consumergroup, topic, partition)</code>, đo Time Lag theo SLO và cảnh báo ngay khi <code>lag &gt; 0</code> mà committed offset đứng yên.</li>
<li>Độ bền production trên cụm 3 broker KRaft cần bộ ba <code>RF=3</code>, <code>min.insync.replicas=2</code>, <code>acks=all</code> — hạ xuống <code>acks=1</code> sẽ mất đơn âm thầm khi leader chết, còn nâng <code>min.insync.replicas=3</code> sẽ khoá sạch lệnh ghi ngay khi tắt 1 broker.</li>
<li>Kết hợp độ bền Kafka với Transactional Outbox trên PostgreSQL và bảng <code>processed_events</code> giúp ShopFlow vượt qua mất 1 broker không gián đoạn, giữ đơn an toàn qua mất 2 broker và chống trùng khi consumer bị giết giữa lô với 0 sai lệch kho.</li>
<li>Luôn diễn tập cả <code>docker stop</code> (êm) lẫn <code>docker kill -s SIGKILL</code> (sập đột ngột), khoá cứng hộp cát <code>NOTIFY_SANDBOX=true</code> ở dev/test và tuyệt đối không mở cổng Kafka Connect <code>:8083</code> hay Prometheus/Grafana ra Internet công cộng.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka 4.x — Vận hành &amp; Giám sát</span><span class="lc-sub">Nguồn chuẩn tra cứu cấu hình KRaft quorum, mặc định broker/topic, controlled shutdown và chỉ số JMX.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — Tự động khởi động lại consumer Kafka kẹt (2023)</span><span class="lc-sub">Bài học production thật về việc thay liveness chỉ kiểm kết nối bằng phát hiện tiến triển offset và lag.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — Vận hành 1 nghìn tỉ tin nhắn Kafka (2022)</span><span class="lc-sub">Kinh nghiệm chạy 14 cụm Kafka tách biệt (~330 node) trên production từ năm 2014 để cô lập bán kính sự cố.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE — Xử lý sập dây chuyền (Addressing Cascading Failures)</span><span class="lc-sub">Phân tích cơ chế bão thử lại, healthcheck sai và quá tải biến lỗi một nút thành sập toàn hệ thống.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/connectors/postgresql.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Debezium PostgreSQL Connector</span><span class="lc-sub">Chi tiết vận hành logical decoding slot, rủi ro tích tụ WAL khi connector dừng và endpoint kiểm tra trạng thái.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Spring for Apache Kafka Reference</span><span class="lc-sub">Hướng dẫn tắt êm listener container, xuất chỉ số Micrometer/Prometheus và phục hồi lỗi cho dịch vụ Spring Boot.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.4 — Review and interview story|||11.4 — Tổng kết và câu chuyện phỏng vấn",
      slug: "kafka-11-4-tong-ket",
      type: "LESSON",
      isFreePreview: true,
      description: "Tổng kết toàn bộ khoá Apache Kafka bằng checklist sẵn sàng production 12 chốt, hoàn thiện hồ sơ dự án ShopFlow/LabFlow và luyện kể câu chuyện phỏng vấn trung thực, có số liệu kiểm chứng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.4 · Capstone: an event-driven order system</span>
<h2>Turn the whole Kafka course into a 12-gate checklist and an honest interview story</h2>
<p class="lead">Finishing 48 lessons and booting a 3-broker KRaft cluster on your laptop is only half the win. The other half is compressing everything you learned across Chapters 0 through 11 into a repeatable <strong>Production Readiness Checklist</strong> and a calm, evidence-backed <strong>interview story</strong> that holds up under follow-up questions — without bluffing about million-user scale or confusing producer idempotence with end-to-end exactly-once.</p>

<div class="callout ok"><p>↪ Covered earlier in <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">IT Interview Prep 1.2 — Writing projects on your CV</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">1.3 — GitHub and portfolio</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">2.2 — STAR project stories</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">2.3 — Talking about failures and incidents</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Technical English at Work 8.5 — English internship interviews</a>, and <a href="/courses/api-design/learn?lessonSlug=api-12-4-tong-ket">API Design 12.8 — Review, docs and interview story</a>: we will not repeat generic CV layout rules or basic STAR syntax here. This final lesson focuses strictly on <strong>auditing Kafka production readiness across the entire course</strong> and <strong>presenting your ShopFlow / LabFlow event-driven architecture under technical scrutiny</strong>.</p></div>

<h3>1. The full-course checklist (Chapters 0–11): 12 gates before any Kafka system goes live</h3>
<p>Think of a commercial airline pilot before takeoff. Even with ten thousand flight hours, the pilot never trusts memory — they walk through a printed pre-flight checklist item by item, because skipping one hidden switch (like leaving <code>offsets.topic.replication.factor=1</code> or <code>auto.create.topics.enable=true</code>) turns a working system into a silent outage mid-flight. Across this entire course, you built four stacked layers of Apache Kafka mastery, from the append-only log on disk up to multi-service chaos drills:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tier 4 · Operate &amp; Decide (Ch 9–11)</span><span class="lz-v">Per-partition consumer lag, URP, offset-progress liveness probes, TLS/SASL/ACL, rolling upgrades, KRaft 3-broker Compose, chaos drills, end-to-end DB reconciliation, and knowing when <em>not</em> to use Kafka.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 3 · Integrate &amp; Stream (Ch 6–8)</span><span class="lz-v">Spring Boot (<code>KafkaTemplate</code>, <code>@KafkaListener</code>, <code>DefaultErrorHandler</code>), Node.js TypeScript (KafkaJS / <code>@confluentinc/kafka-javascript</code>, graceful <code>SIGTERM</code>), Testcontainers, Transactional Outbox + Debezium WAL CDC, Kafka Streams (<code>KStream</code>/<code>KTable</code>, windows).</span></div>
<div class="lz-layer"><span class="lz-k">Tier 2 · Guarantee &amp; Design (Ch 3–5)</span><span class="lz-v">Consumer groups, manual commit after DB write, cooperative sticky rebalance, <code>max.poll.interval.ms</code>, 3-layer idempotency (<code>processed_events</code>), Kafka transactions (<code>read_committed</code>), retry topics + DLT, domain event contracts, Schema Registry <code>BACKWARD</code>, retention &amp; compaction.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 1 · Internals &amp; Writes (Ch 0–2)</span><span class="lz-v">Append-only log, topic/partition/offset, KRaft quorum (Kafka 4.0+ without ZooKeeper), sequential disk I/O + page cache + segment/index, <code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>acks=all</code> + <code>enable.idempotence=true</code>, key partitioning vs hot partitions, batching &amp; compression.</span></div>
</div>

<p>To make this checklist actionable instead of a wall of theory, every gate below maps a chapter in this course to a concrete <strong>what breaks if misconfigured</strong> check and a <strong>real Kafka 4.x / application setting</strong> you can verify in two minutes:</p>

<table>
<thead>
<tr><th>Gate</th><th>Chapters</th><th>What to verify before go-live</th><th>What breaks if skipped</th><th>Reference lesson</th></tr>
</thead>
<tbody>
<tr><td><strong>G01</strong></td><td>Ch 1, 9, 11</td><td>3+ KRaft combined/dedicated controllers (Apache Kafka 4.x, no ZooKeeper).</td><td>Single node loses availability on any restart or disk hiccup; quorum cannot tolerate 1 node loss.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">1.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">11.3</a></td></tr>
<tr><td><strong>G02</strong></td><td>Ch 1, 5, 11</td><td><code>auto.create.topics.enable=false</code> on every broker; topics provisioned via script/IaC.</td><td>A typo or fast-booting producer silently creates a topic with <code>P=1, RF=1, min.isr=1</code>.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">5.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">11.3</a></td></tr>
<tr><td><strong>G03</strong></td><td>Ch 1, 2, 9</td><td><code>RF=3</code>, <code>min.insync.replicas=2</code> (strictly less than <code>RF</code>), <code>unclean.leader.election.enable=false</code>.</td><td><code>min.isr=3</code> blocks all writes when 1 broker dies; <code>unclean=true</code> silently rewrites committed history.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">1.3</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">10.2</a></td></tr>
<tr><td><strong>G04</strong></td><td>Ch 1, 11</td><td>Internal topics <code>__consumer_offsets</code> and <code>__transaction_state</code> explicitly set to <code>RF=3</code> (<code>min.isr=2</code>).</td><td>Killing 1 broker freezes offset commits across every consumer group even when business topics have <code>RF=3</code>.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">11.3</a></td></tr>
<tr><td><strong>G05</strong></td><td>Ch 2</td><td>Producer <code>acks=all</code>, <code>enable.idempotence=true</code> (Java / <code>@confluentinc/kafka-javascript</code>) or <code>acks: -1</code>, <code>idempotent: true</code> (KafkaJS), <code>delivery.timeout.ms</code> bounded, <code>lz4</code>/<code>zstd</code> compression.</td><td><code>acks=1</code> loses acknowledged orders if the leader crashes before followers copy; retries without idempotence write duplicates into the log.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">2.3</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">2.4</a></td></tr>
<tr><td><strong>G06</strong></td><td>Ch 3, 4, 11</td><td><code>enable.auto.commit=false</code>; commit offset only <em>after</em> business write + <code>processed_events</code> insert commit in one DB transaction.</td><td>Auto-commit or commit-before-process silently drops events on crash; missing <code>processed_events</code> causes double charges or double stock deduction.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">3.3</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">4.2</a></td></tr>
<tr><td><strong>G07</strong></td><td>Ch 3, 10</td><td><code>max.poll.records * worst_handle_ms &lt; max.poll.interval.ms</code> (default 300000 ms), cooperative sticky rebalance, graceful <code>SIGTERM</code> disconnect.</td><td>Slow batches exceed <code>max.poll.interval.ms</code>, evicting the consumer and triggering endless rebalance storms and wasted duplicate processing.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">3.4</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">10.4</a></td></tr>
<tr><td><strong>G08</strong></td><td>Ch 4, 6</td><td>Malformed/unrecoverable records route to a Dead-Letter Topic (DLT); transient downstream failures use non-blocking retry topics.</td><td>One poison pill blocks an entire partition forever while consumer lag grows without bound.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">4.4</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">6.2</a></td></tr>
<tr><td><strong>G09</strong></td><td>Ch 5</td><td>Domain-named topics, integer money fields, no raw PII in events, Schema Registry <code>BACKWARD</code> compatibility enforced in CI.</td><td>Producer deploys break downstream consumers on deserialization, or sensitive user PII leaks into long-retention logs.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">5.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">5.3</a></td></tr>
<tr><td><strong>G10</strong></td><td>Ch 7, 11</td><td>Transactional Outbox + Debezium <code>pgoutput</code> + <code>OutboxEventRouter</code> (<code>transforms.outbox.table.field.event.key=aggregateid</code>) + PostgreSQL <code>max_slot_wal_keep_size</code>.</td><td>Dual-write creates ghost events on rollback; unmonitored Debezium outage pins WAL until the PostgreSQL disk fills up.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">7.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">7.3</a></td></tr>
<tr><td><strong>G11</strong></td><td>Ch 9, 11</td><td>Grafana tracks per-partition lag, Time Lag SLO, URP, and DLT rate; liveness probe checks <em>offset progress</em> (not just broker TCP).</td><td>Aggregate lag masks one frozen partition; TCP-only liveness leaves wedged consumers marked "Healthy" indefinitely.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">9.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">11.3</a></td></tr>
<tr><td><strong>G12</strong></td><td>Ch 9, 11</td><td>TLS + SASL + least-privilege prefix ACLs; Kafka Connect <code>:8083</code> and Prometheus never exposed publicly; <code>NOTIFY_SANDBOX=true</code> locked in dev/test.</td><td>Rogue producers inject fake <code>PaymentCaptured</code> events, or dev tests blast real customer emails and pollute production buckets.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">9.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">11.2</a></td></tr>
</tbody>
</table>

<h4>Demo 1 (live simulation): Automated 12-Gate Production Readiness Auditor</h4>
<p>Run this pure Node.js auditor (works immediately on macOS/Windows/Linux with Node 22+, no Kafka broker required) to compare three real-world configuration profiles side by side: a naive laptop demo, a "looks safe but hides 5 subtle traps" cluster, and our hardened ShopFlow capstone:</p>
<pre><code class="language-bash">node chay/kafka-11-4-tong-ket/01-mo-phong-kiem-toan-checklist-khoa.mjs</code></pre>
<p>Measured on the authoring machine (macOS arm64, Node v26.8.1 — timings on your machine will differ):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Bộ kiểm toán sẵn sàng production (12 chốt — phủ Chương 0 tới Chương 11)

=== HỒ SƠ A — Demo chạy được trên laptop (chưa rà checklist) ===
  Kết quả: 0/12 chốt ĐẠT (0/100) | Phán quyết: CHẶN — KHÔNG ĐỦ CHUẨN
  Chốt KHÔNG ĐẠT:
    [FAIL] G01 (Ch1): KRaft quorum &gt;= 3 node (không ZooKeeper)
    [FAIL] G02 (Ch1/5): auto.create.topics.enable = false
    [FAIL] G03 (Ch1/9): RF=3, min.insync.replicas=2 (&lt; RF), unclean=false
    [FAIL] G04 (Ch1/11): Topic nội bộ __consumer_offsets có RF &gt;= 3
    [FAIL] G05 (Ch2): Producer acks=all + enable.idempotence=true
    [FAIL] G06 (Ch3/4): Commit offset thủ công SAU khi ghi DB + processed_events
    [FAIL] G07 (Ch3): Thời gian xử lý 1 lô &lt; max.poll.interval.ms (tránh bị đá)
    [FAIL] G08 (Ch4/6): Có Retry không chặn / DLT tách poison pill
    [FAIL] G09 (Ch5): Schema Registry BACKWARD + cấm PII thô trong sự kiện
    [FAIL] G10 (Ch7): Transactional Outbox + Debezium + trần max_slot_wal_keep_size
    [FAIL] G11 (Ch9/11): Cảnh báo Lag theo partition + URP + Offset-progress probe
    [FAIL] G12 (Ch9/11): TLS/SASL/ACL chặt + khoá cổng Connect + sandbox ở dev/test

=== HỒ SƠ B — Tưởng an toàn nhưng dính 5 bẫy ngầm (min.isr=3, __consumer_offsets RF=1...) ===
  Kết quả: 7/12 chốt ĐẠT (58/100) | Phán quyết: CHẶN — KHÔNG ĐỦ CHUẨN
  Chốt KHÔNG ĐẠT:
    [FAIL] G03 (Ch1/9): RF=3, min.insync.replicas=2 (&lt; RF), unclean=false
    [FAIL] G04 (Ch1/11): Topic nội bộ __consumer_offsets có RF &gt;= 3
    [FAIL] G06 (Ch3/4): Commit offset thủ công SAU khi ghi DB + processed_events
    [FAIL] G10 (Ch7): Transactional Outbox + Debezium + trần max_slot_wal_keep_size
    [FAIL] G11 (Ch9/11): Cảnh báo Lag theo partition + URP + Offset-progress probe

=== HỒ SƠ C — ShopFlow cuối khoá (có thể chỉnh biến môi trường để thử phá) ===
  Kết quả: 12/12 chốt ĐẠT (100/100) | Phán quyết: GO-LIVE (ĐẠT)
  Toàn bộ 12 chốt kỹ thuật (Ch0–Ch11) đều XANH.

=== TỔNG HỢP ĐIỂM SẴN SÀNG ===
  Hồ sơ A: 0/12 (0/100) | Hồ sơ B: 7/12 (58/100) | Hồ sơ C: 12/12 (100/100)
  Thời gian 1 lô Hồ sơ C: 50 x 120ms = 6000ms (ngưỡng 300000ms)</div>

<p>Look closely at Profile B: on paper it has 3 KRaft nodes, <code>acks=all</code>, idempotence, TLS/SASL/ACL, Schema Registry, and a DLT — yet it still scores only <strong>58/100 (BLOCKED)</strong>. Why? Because five quiet mistakes (<code>min.insync.replicas=3</code> on <code>RF=3</code>, <code>__consumer_offsets</code> left at <code>RF=1</code>, <code>enable.auto.commit=true</code>, missing <code>max_slot_wal_keep_size</code>, and TCP-only liveness) will each trigger a real outage the first time a broker restarts or Debezium pauses. Profile C passes all <strong>12/12</strong> gates, and its worst-case batch takes <code>6000ms</code> against the <code>300000ms</code> <code>max.poll.interval.ms</code> ceiling.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating "all four services pass Postman on my laptop" as proof of Kafka readiness.</strong> A local happy-path test exercises almost zero failure modes: no broker crashes, no network ACK drops, no duplicate redelivery, no slow downstream batch, and no poison pill. In real interviews and company Production Readiness Reviews (PRR), engineers assume your happy path works and immediately ask what breaks in Profile B above. Always run an automated checklist plus at least one broker-kill and consumer-kill drill before calling a Kafka project "done".</p></div>

<h4>Real Pre-Go-Live Verification Commands for Your Local Apache Kafka 4.x Cluster</h4>
<p>Whenever you spin up your ShopFlow or LabFlow cluster on your own machine (built in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Lesson 11.3</a>), run this 5-step verification script against the real brokers before capturing screenshots or demoing in an interview. <em>(Not executed in this article — requires your local Docker Kafka 4.4.0 cluster; the 12-gate audit logic was verified in Demo 1 above.)</em></p>
<pre><code class="language-bash"><span class="tok-comment"># scripts/verify-shopflow-readiness.sh — Pre-demo &amp; pre-release check on Apache Kafka 4.4.0</span>
set -euo pipefail

echo "1) Check KRaft controller quorum (expect 3 voters, 1 leader)"
docker exec kafka-1 /opt/kafka/bin/kafka-metadata-quorum.sh --bootstrap-server kafka-1:9092 describe --status

echo "2) Check Under-Replicated &amp; Under-Min-ISR partitions (expect empty output)"
docker exec kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --describe --under-replicated-partitions
docker exec kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --describe --under-min-isr-partitions

echo "3) Verify internal __consumer_offsets has ReplicationFactor=3"
docker exec kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --describe --topic __consumer_offsets | head -n 5

echo "4) Verify all 4 ShopFlow consumer groups have LAG=0 after smoke test"
for grp in cg.inventory.reservation cg.payment.checkout cg.order.saga-coordinator cg.notification.mailer; do
  docker exec kafka-1 /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server kafka-1:9092 --describe --group "$grp"
done

echo "5) Verify Debezium Outbox connector and task are RUNNING (inside shopflow-connect; :8083 is not exposed to host)"
docker exec shopflow-connect curl -sf http://localhost:8083/connectors/shopflow-order-outbox-connector/status</code></pre>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Quorum &amp; Internal RF</span><span class="lz-d">Confirm 3/3 KRaft voters and <code>__consumer_offsets</code> at <code>RF=3</code> before any chaos test.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Zero URP / Min-ISR</span><span class="lz-d">Both under-replicated and under-min-ISR checks must print zero lines in steady state.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">CDC Status</span><span class="lz-d">Debezium connector and task report <code>RUNNING</code>; PostgreSQL slot lag stays bounded.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Lag &amp; DLT Clean</span><span class="lz-d">All 4 consumer groups drain back to <code>LAG=0</code>; poison pills land in DLT cleanly.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">DB Reconciliation</span><span class="lz-d">SQL proves <code>CONFIRMED + remaining_stock == initial_stock</code> and zero duplicate payments.</span></div>
</div>

<h3>2. Packaging your capstone for recruiters and tech leads: README, ADR, and honest CV bullets</h3>
<p>Imagine an engineering manager reviewing twenty student GitHub repositories in ten minutes before internship interviews. Nineteen repositories have a default README that says "How to run: <code>npm install &amp;&amp; npm start</code>" and a list of libraries. The twentieth opens with a clean 4-service flow diagram, a 4-row table of <strong>Architecture Decision Records (ADR)</strong> explaining <em>why</em> <code>key=orderId</code> beat <code>key=sku</code>, a one-command <code>docker compose up</code>, and a <code>GAMEDAY-REPORT.md</code> showing exact chaos drill results. Which candidate gets invited to the technical round?</p>

<p>Whether you ship <strong>ShopFlow</strong> (from Chapter 11), your <strong>LabFlow</strong> event-driven milestones (from <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a>), or a mini Kafka-like log project on <code>/projects</code> (highlighted in <a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">Lesson 10.4</a>), package the repository so a reviewer understands your engineering judgment in 60 seconds. <em>(Template below is not executed — copy and adapt it into your own project repository.)</em></p>
<pre><code class="language-text"># ShopFlow — Event-Driven Order System (Spring Boot + Node.js + Apache Kafka 4.4.0)

## 1. Scope (Honest Context)
- Personal capstone running locally on a 3-broker Apache Kafka 4.4.0 KRaft cluster via Docker Compose.
- Purpose: practice failure-resilient event-driven architecture (not a production million-user site).

## 2. Services &amp; Data Ownership
- order-service (Spring Boot 3 / PostgreSQL): owns orders + outbox_events; publishes via Debezium CDC.
- inventory-service (Node.js TS / PostgreSQL): atomic stock reservation, SKU-sorted lock order, processed_events.
- payment-service (Spring Boot 3 / PostgreSQL): deterministic payment idempotency key + DLT routing.
- notification-service (Node.js TS): non-blocking retry-5s + DLT + hard-locked NOTIFY_SANDBOX=true.

## 3. Key Architecture Decisions (ADRs)
- ADR-01 (Partition Key): key=orderId (avoids flash-sale hot partition on 1 SKU) + DB atomic UPDATE for stock.
- ADR-02 (No Dual-Write): Transactional Outbox + Debezium OutboxEventRouter (pgoutput) instead of DB+Kafka write.
- ADR-03 (Durability): RF=3, min.insync.replicas=2, acks=all, enable.idempotence=true, __consumer_offsets RF=3.
- ADR-04 (Observability): Per-partition Grafana lag + offset-progress liveness probe (catches wedged consumers).

## 4. Verified GameDay Chaos Drills (see GAMEDAY-REPORT.md)
- Drill A (SIGKILL 1 broker + graceful stop 2nd broker + SIGKILL 1 inventory consumer mid-batch):
  Result: 0 silent lost orders, 0 duplicate charges, 0 stock mismatch, URP recovered 6/6 -&gt; 0/6, final LAG=0.
- Drill B (Poison pill injection): routed to DLT without stalling healthy partitions.

## 5. Known Limitations &amp; Next Improvements
- Debezium outage can grow PostgreSQL WAL if max_slot_wal_keep_size is unmonitored.
- Local demo uses PLAINTEXT internally; production requires mTLS + SASL + per-service prefix ACLs.</code></pre>

<p>Now translate that repository into <strong>three honest, high-signal CV bullets</strong> (applying the resume structure from <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">IT Interview Prep 1.2</a> directly to Kafka):</p>
<ul>
<li><strong>Built an event-driven order capstone (ShopFlow)</strong> across 4 services (2 Spring Boot, 2 Node.js TypeScript) connected via a 3-broker Apache Kafka 4.4.0 KRaft cluster and PostgreSQL, with strict database-per-service ownership.</li>
<li><strong>Eliminated dual-write and duplicate side effects</strong> using Transactional Outbox + Debezium PostgreSQL CDC (<code>OutboxEventRouter</code>), producer idempotence (<code>acks=all</code>), and transactional <code>processed_events</code> deduplication + Saga compensation on payment failure.</li>
<li><strong>Verified fault tolerance with local chaos drills and Prometheus/Grafana</strong>: killed a broker and a consumer mid-batch under simulated load, proving 0 lost orders, 0 duplicate charges, exact stock reconciliation, and automatic poison-pill isolation to a Dead-Letter Topic.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Putting "Guaranteed 100% Exactly-Once at 1M QPS" on your CV for a laptop capstone.</strong> Senior interviewers spot exaggerated scale and misunderstood buzzwords in ten seconds. The moment they ask "How did you load-test 1M QPS on a MacBook?" or "How does Kafka's transaction prevent a payment gateway from charging a card twice?", the interview ends. Saying clearly <em>"This is a local 3-broker capstone where I proved at-least-once delivery plus idempotent consumers with 0 reconciliation mismatch"</em> earns instant respect because you sound like an engineer who respects reality.</p></div>

<h3>3. Telling your project story in an interview: 90-second pitch, 3-minute STAR, and English internship phrases</h3>
<p>Think of an interview story like a movie trailer followed by director's commentary. Never start by reciting 15 tables and every Docker port — you will lose the interviewer in twenty seconds. Instead, follow a tight <strong>4-beat arc</strong> that gives the interviewer clear hooks to ask the exact deep-dive questions you prepared for:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Beat 1 · 15s</span><span class="lz-t">Honest Scope &amp; Problem</span><span class="lz-d">State what the project is (capstone / 4 services / 3 KRaft brokers) and what fails if services call each other synchronously.</span></div>
<div class="lz-step"><span class="lz-k">Beat 2 · 30s</span><span class="lz-t">2–3 Engineering Decisions</span><span class="lz-d">Highlight <code>key=orderId</code> (avoiding hot SKU partition), Transactional Outbox + Debezium, and 3-layer idempotency.</span></div>
<div class="lz-step"><span class="lz-k">Beat 3 · 30s</span><span class="lz-t">One Failure Drill &amp; Proof</span><span class="lz-d">Walk through killing a broker or consumer mid-batch, watching URP/lag in Grafana, and reconciling DB state to 0 drift.</span></div>
<div class="lz-step"><span class="lz-k">Beat 4 · 15s</span><span class="lz-t">Trade-off &amp; Boundary</span><span class="lz-d">Name a real limitation (WAL slot disk risk, EOS boundary) and why you did <em>not</em> put Kafka on your 6 GB VPS site.</span></div>
</div>

<h4>Demo 2 (live simulation): Interview Story Scorer &amp; 4 Follow-Up Trap Checker</h4>
<p>Run this pure Node.js evaluator to see how a hiring panel scores three candidate styles against 6 criteria — and why bluffing triggers an instant red-flag deduction even when the candidate drops impressive keywords:</p>
<pre><code class="language-bash">node chay/kafka-11-4-tong-ket/02-mo-phong-cham-diem-cau-chuyen-phong-van.mjs</code></pre>
<p>Measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: TARGET_ROLE=intern-fresher STRICT_BLUFF=true

=== Ứng viên 1 — Liệt kê buzzword &amp; phóng đại ===
  Điểm thô: 2/12 | Trừ cờ đỏ: -2 | Điểm cuối: 0/12 (ngưỡng 8) -&gt; LOẠI (DÍNH CỜ ĐỎ PHÓNG ĐẠI / SAI CỐT LÕI)
  Hạng mục chưa đạt tối đa: honestScope, whyKafka, keyAndDurability, idempotencyOutbox, measuredChaos, tradeoffs
  [RED-FLAG] Phóng đại quy mô ("hàng triệu người dùng" cho đồ án chạy laptop)
  [RED-FLAG] Hiểu sai kỹ thuật: tưởng enable.idempotence=true = exactly-once toàn hệ thống
  [RED-FLAG] Không có bất kỳ con số đo đạc hay sự cố thật nào

=== Ứng viên 2 — Có làm thật nhưng kể lan man, thiếu số và đánh đổi ===
  Điểm thô: 6/12 | Trừ cờ đỏ: -0 | Điểm cuối: 6/12 (ngưỡng 8) -&gt; CẦN BỔ SUNG BẰNG CHỨNG
  Hạng mục chưa đạt tối đa: whyKafka, keyAndDurability, measuredChaos, tradeoffs
  [RED-FLAG] Chỉ chứng minh đường suôn sẻ (happy path), chưa thử tắt broker/giết consumer

=== Ứng viên 3 — Kể chuẩn 4 nhịp STAR + số đo GameDay ShopFlow ===
  Điểm thô: 12/12 | Trừ cờ đỏ: -0 | Điểm cuối: 12/12 (ngưỡng 8) -&gt; ĐẠT MẠNH (STRONG HIRE)
  Hạng mục chưa đạt tối đa: không có (6/6 đạt 2/2)

=== KIỂM TRA NHẤT QUÁN 4 CÂU ĐÀO SÂU PHỎNG VẤN ===
  Q1: RF=3, min.insync.replicas=3 — tắt 1 broker có ghi được không?
    Trả lời sập bẫy : Vẫn ghi bình thường vì còn 2 broker
    Trả lời có cơ sở: KHÔNG — broker trả NotEnoughReplicas vì ISR=2 &lt; min.isr=3; phải đặt min.isr=2
  Q2: enable.idempotence=true có chặn consumer gửi email 2 lần không?
    Trả lời sập bẫy : Có, vì Kafka đảm bảo exactly-once
    Trả lời có cơ sở: KHÔNG — chỉ khử trùng khi producer retry; consumer vẫn cần bảng processed_events
  Q3: Tăng partition 6 -&gt; 12 giữa lúc đang chạy có giữ thứ tự cũ không?
    Trả lời sập bẫy : Có, vì vẫn dùng key=orderId
    Trả lời có cơ sở: KHÔNG — hàm băm theo số partition mới làm đơn cũ/mới cùng key đổi partition
  Q4: Nếu Debezium dừng 6 tiếng trong khi Postgres vẫn ghi đơn thì sao?
    Trả lời sập bẫy : Không sao, Kafka tự giữ giúp
    Trả lời có cơ sở: Rủi ro đầy ổ đĩa Postgres do replication slot ghim WAL -&gt; cần max_slot_wal_keep_size

Tổng số tình huống đào sâu đã rà: 4/4</div>

<p>Notice the sharp gap between Candidate 2 (<code>6/12</code>) and Candidate 3 (<code>12/12</code>). Both candidates actually wrote the code! The difference is that Candidate 2 stopped at describing features, whereas Candidate 3 anchored every claim in a trade-off and a measured chaos result. Below is a compact <strong>English 90-second internship / Junior Backend pitch</strong> you can adapt to your own voice (practicing alongside <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Technical English at Work 8.5</a> — never memorize word-for-word like a robot; keep the 4 beats):</p>
<pre><code class="language-text">[90-Second English Pitch — ShopFlow Event-Driven Capstone]

1. Scope (15s):
"To prepare for high-traffic backend systems, I built ShopFlow, a local capstone with
four services — Order and Payment in Spring Boot, Inventory and Notification in Node.js
TypeScript — connected through a 3-broker Apache Kafka 4.4 KRaft cluster."

2. Key Decisions (30s):
"I focused on three reliability problems. First, I partitioned by orderId instead of SKU
to avoid flash-sale hot partitions, while keeping stock safety in PostgreSQL with atomic
conditional updates. Second, instead of dual-writing to Postgres and Kafka, I used the
Transactional Outbox pattern with Debezium reading the WAL. Third, because Kafka delivers
at-least-once by default, every consumer writes business state and a processed_events
record in the same database transaction, and poison pills route to a Dead-Letter Topic."

3. Chaos Proof (30s):
"I did not stop at happy-path tests. I configured RF=3, min.insync.replicas=2, acks=all,
and ran a chaos drill killing a broker and an inventory consumer mid-batch. Grafana showed
under-replicated partitions and consumer lag spiking, then draining back to zero, and SQL
reconciliation confirmed zero lost orders, zero double charges, and zero stock drift."

4. Trade-off &amp; Honesty (15s):
"I also know its limits: a paused Debezium connector can grow Postgres WAL without
max_slot_wal_keep_size. And on my real personal site running on one 6 GB VPS, I
intentionally do not run Kafka — PostgreSQL and Redis are simpler and safer at that scale."</code></pre>

<p>And if the interviewer asks for a <strong>3-minute STAR incident story</strong> (<em>"Tell me about a tough bug or design challenge you solved in this project"</em>), map it cleanly:</p>
<table>
<thead>
<tr><th>STAR Part</th><th>What to say (concrete, owned by "I", backed by mechanism)</th></tr>
</thead>
<tbody>
<tr><td><strong>S — Situation</strong></td><td>During flash-sale load testing in ShopFlow, 200 orders arrived for the same flagship SKU at once while we needed strict per-order event ordering and zero overselling.</td></tr>
<tr><td><strong>T — Task</strong></td><td>Prevent one Kafka partition from becoming a bottleneck while guaranteeing inventory could never drop below zero and duplicate redeliveries would not deduct or refund stock twice.</td></tr>
<tr><td><strong>A — Action</strong></td><td>I switched the topic partition key from <code>sku</code> to <code>orderId</code> (spreading load evenly across all 6 partitions), moved stock concurrency safety into PostgreSQL using an atomic <code>UPDATE ... WHERE available &gt;= qty</code> with ascending SKU sort order to prevent deadlocks, and wrapped consumer side effects with <code>processed_events</code> in the same transaction before manually committing offsets.</td></tr>
<tr><td><strong>R — Result</strong></td><td>All 6 partitions received balanced traffic instead of 5/6 sitting idle; replayed events and mid-batch consumer kills produced <strong>0 oversold units, 0 double refunds, and 0 reconciliation drift</strong>.</td></tr>
</tbody>
</table>

<h3>4. Knowing when NOT to use Kafka — real judgment on cuongthai.com, team project, and your next roadmap</h3>
<p>Surprisingly, one of the fastest ways to look like a senior-minded intern or junior engineer is to say <strong>"Here is why I did NOT put Kafka into this project."</strong> Think of Kafka like a freight train: phenomenal when you have multiple cargo lines, replayable schedules, and thousands of tons moving every hour — completely absurd when you just need to carry groceries three blocks home.</p>

<p>Look at real systems in your own life: <strong>cuongthai.com</strong> runs live on <strong>one 6 GB RAM VPS</strong> (Cloudflare → nginx → Docker Compose with Next.js, Express/TypeScript, PostgreSQL, Redis, and Cloudflare R2). On that VPS, building Next.js locally on the box once triggered an OS out-of-memory kill (<code>Exit 137</code>) and disk exhaustion (down to 1.8 GB). Cramming three JVM Kafka brokers, Debezium Connect, and Prometheus onto that same 6 GB VPS would starve PostgreSQL and crash the live site. Similarly, a 12-week student capstone (team project) with one 4-person team and low traffic rarely needs Kafka in production unless the team's explicit learning goal is practicing event-driven architecture.</p>

<h4>Demo 3 (live simulation): Architecture Decision Engine ("Should this project use Kafka?")</h4>
<p>Run this pure Node.js decision simulator to score four concrete projects — including <code>cuongthai.com</code>, a student team project, a multi-team e-commerce platform, and your own custom project via environment variables:</p>
<pre><code class="language-bash">node chay/kafka-11-4-tong-ket/03-mo-phong-quyet-dinh-kien-truc-va-lo-trinh.mjs</code></pre>
<p>Measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Bộ chấm quyết định kiến trúc: Có nên đưa Apache Kafka vào dự án không?

=== 1. cuongthai.com (1 VPS 6 GB RAM: Next.js + Express + Postgres + Redis) ===
  Thông số: đội=1 | consumerGroups=1 | replay=false | tải=20/s | RAM=6 GB
  Điểm phù hợp Kafka: 0/10 | Cảnh báo RAM tự dựng 3 broker: CÓ (nguy cơ OOM)
    +0 điểm: chỉ 1 người tiêu thụ (hàng đợi việc BullMQ/SQS gọn hơn)
    +0 điểm: không cần phát lại lịch sử nhiều ngày
    +0 điểm: 1 đội nhỏ/cá nhân (monolith gọn hơn microservices)
    +0 điểm: tải đỉnh 20 sự kiện/giây (Postgres/Redis gánh dư)
  Khuyến nghị: KHÔNG DÙNG KAFKA -&gt; DÙNG POSTGRESQL + REDIS/BULLMQ (tránh tự tăng gánh vận hành)

=== 2. Đồ án nhóm LabFlow (4 sinh viên, 12 tuần, chạy nộp môn) ===
  Thông số: đội=1 | consumerGroups=2 | replay=false | tải=30/s | RAM=8 GB
  Điểm phù hợp Kafka: 1/10 | Cảnh báo RAM tự dựng 3 broker: CÓ (nguy cơ OOM)
    +1 điểm: 2 nhóm tiêu thụ (Redis Streams hoặc DB cũng xử lý được)
    +0 điểm: không cần phát lại lịch sử nhiều ngày
    +0 điểm: 1 đội nhỏ/cá nhân (monolith gọn hơn microservices)
    +0 điểm: tải đỉnh 30 sự kiện/giây (Postgres/Redis gánh dư)
  Khuyến nghị: KHÔNG DÙNG KAFKA -&gt; DÙNG POSTGRESQL + REDIS/BULLMQ (tránh tự tăng gánh vận hành)

=== 3. Sàn TMĐT đa dịch vụ kiểu ShopFlow ở quy mô công ty (Đơn + Kho + Thanh toán + Chống gian lận + BI) ===
  Thông số: đội=4 | consumerGroups=5 | replay=true | tải=3500/s | RAM=64 GB
  Điểm phù hợp Kafka: 10/10 | Cảnh báo RAM tự dựng 3 broker: KHÔNG
    +3 điểm: 5 nhóm tiêu thụ độc lập đọc cùng 1 dòng sự kiện
    +3 điểm: cần phát lại (replay) sự kiện nhiều ngày để dựng lại trạng thái/phân tích
    +2 điểm: 4 đội kỹ thuật cần tách phụ thuộc qua hợp đồng sự kiện
    +2 điểm: tải đỉnh 3500 sự kiện/giây cần phân mảnh partition
  Khuyến nghị: NÊN DÙNG KAFKA (3 broker KRaft hoặc Managed MSK/Confluent Cloud)

=== 4. Dự án tuỳ biến của bạn (chỉnh qua biến môi trường CUSTOM_*) ===
  Thông số: đội=2 | consumerGroups=3 | replay=true | tải=500/s | RAM=8 GB
  Điểm phù hợp Kafka: 8/10 | Cảnh báo RAM tự dựng 3 broker: CÓ (nguy cơ OOM)
    +3 điểm: 3 nhóm tiêu thụ độc lập đọc cùng 1 dòng sự kiện
    +3 điểm: cần phát lại (replay) sự kiện nhiều ngày để dựng lại trạng thái/phân tích
    +2 điểm: 2 đội kỹ thuật cần tách phụ thuộc qua hợp đồng sự kiện
    +0 điểm: tải đỉnh 500 sự kiện/giây (Postgres/Redis gánh dư)
  Khuyến nghị: CẦN KAFKA NHƯNG THIẾU RAM TỰ VẬN HÀNH -&gt; THUÊ MANAGED HOẶC NÂNG HẠ TẦNG

=== TÓM TẮT 4 KỊCH BẢN ===
  - 1. cuongthai.com: 0/10 -&gt; KHÔNG DÙNG KAFKA -&gt; DÙNG POSTGRESQL + REDIS/BULLMQ (tránh tự tăng gánh vận hành)
  - 2. Đồ án nhóm LabFlow: 1/10 -&gt; KHÔNG DÙNG KAFKA -&gt; DÙNG POSTGRESQL + REDIS/BULLMQ (tránh tự tăng gánh vận hành)
  - 3. Sàn TMĐT đa dịch vụ kiểu ShopFlow ở quy mô công ty: 10/10 -&gt; NÊN DÙNG KAFKA (3 broker KRaft hoặc Managed MSK/Confluent Cloud)
  - 4. Dự án tuỳ biến của bạn: 8/10 -&gt; CẦN KAFKA NHƯNG THIẾU RAM TỰ VẬN HÀNH -&gt; THUÊ MANAGED HOẶC NÂNG HẠ TẦNG</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Resume-Driven Development (forcing Kafka onto a tiny app just to list it on your CV).</strong> If you deploy a 3-broker Kafka cluster on a low-RAM VPS for a single monolith that only sends welcome emails, you double your failure surface for zero business gain. Keep your production small app simple (PostgreSQL + Redis/BullMQ), and build a dedicated, honestly scoped capstone (ShopFlow or a Kafka-like log project on <code>/projects</code>) to prove Kafka mastery in interviews.</p></div>

<h4>Where to go next after completing this Apache Kafka course</h4>
<p>Kafka is one load-bearing pillar of operating million-user systems — not the whole building. Depending on your immediate goal (internship, backend role, SRE/platform track, or data engineering), pick your next step from this course map:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Immediate internship &amp; Backend Interview Readiness (Available now)</div><div class="lz-nsub">Sharpen CV, STAR stories, and English mock rounds with <a href="/courses/interview-prep">IT Interview Prep</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam">Technical English at Work</a>, <a href="/courses/system-design">System Design in Practice</a>, and roadmaps <a href="/roadmap/backend">/roadmap/backend</a>, <a href="/roadmap/nodejs">/roadmap/nodejs</a>, <a href="/roadmap/phong-van-java-backend">/roadmap/phong-van-java-backend</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Deepen Your Existing Production Foundations (Available now)</div><div class="lz-nsub">If any gate in Demo 1 felt shaky, revisit <a href="/courses/postgresql">PostgreSQL</a> (WAL, locking, MVCC), <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> (Prometheus/Grafana/traces), <a href="/courses/spring-boot">Spring Boot</a>, <a href="/courses/nodejs">Node.js</a>, and <a href="/courses/web-security">Web Security</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Million-User Infrastructure &amp; Distributed Theory (Upcoming courses)</div><div class="lz-nsub">Next you will study container orchestration, consensus/Saga theory, on-call response, and traffic defense deeply in <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>, <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, and <a href="/courses/ddos-protection">DDoS Protection</a> (plus <a href="/roadmap/system-design">/roadmap/system-design</a> and <a href="/roadmap/devops">/roadmap/devops</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Event Architecture &amp; Data Pipelines (Upcoming courses)</div><div class="lz-nsub">To go beyond Kafka into full Event Sourcing/CQRS/Saga patterns or lakehouse analytics, you will study those deeply in <a href="/courses/software-architecture">Software Architecture</a> (Ch 8–9), <a href="/courses/data-engineering">Data Engineering</a>, <a href="/courses/spark-lakehouse">Apache Spark &amp; Lakehouse</a>, and <a href="/roadmap/data-engineer">/roadmap/data-engineer</a>.</div></div></div>
</div>

<h3>5. "What if…", verified production evidence, cuongthai.com lessons, and the attacker's angle</h3>

<h4>Four "What if…" interview curveballs you must handle calmly</h4>
<ul>
<li><strong>What if the interviewer asks about a Kafka feature you have never run in production (e.g., MirrorMaker 2 across regions or tiered storage)?</strong> Never guess or invent syntax. Answer cleanly: <em>"I have not operated multi-region replication myself yet. Based on Kafka's log model, I expect you need async replication between clusters and careful handling of consumer offset translation because offsets differ per cluster — I would verify the exact MirrorMaker 2 configuration in the official Apache Kafka docs before touching staging."</em></li>
<li><strong>What if the interviewer challenges your capstone: "Why use both Spring Boot and Node.js instead of one language?"</strong> Explain the real reason: real companies run polyglot microservices (for example, Java for billing/core ledger and Node.js/TypeScript for edge notifications or inventory gateways). Mixing both forced you to solve real cross-language pitfalls such as disabling Spring's Java-specific <code>__TypeId__</code> header (<code>spring.json.use.type.headers=false</code>) and keeping JSON/schema contracts language-neutral.</li>
<li><strong>What if an interviewer says "Our team only uses RabbitMQ or AWS SQS — why did you learn Kafka?"</strong> Connect the fundamentals: durable delivery semantics (at-least-once + idempotent consumers), Transactional Outbox, dead-letter queues, backpressure, and consumer lag monitoring transfer almost 1-to-1 to RabbitMQ, SQS, and Redis Streams (compared in <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Lesson 10.1</a>).</li>
<li><strong>What if your live demo breaks during a screen-share interview?</strong> Treat it like an on-call incident! Never panic or silently close the terminal. Run <code>docker compose ps</code>, check broker/connector logs, check consumer lag, and explain out loud how you isolate the root cause. Interviewers often value calm debugging under pressure more than a flawless pre-recorded click-through.</li>
</ul>

<h4>Verified production evidence from official engineering blogs</h4>
<p>When an interviewer asks <em>"How do large companies actually run Kafka in production?"</em>, anchor your answer in verified primary sources rather than rumors:</p>
<ul>
<li><strong>Cloudflare (official engineering blog, 19/07/2022 — "Using Apache Kafka to process 1 trillion inter-service messages"):</strong> Cloudflare has operated Apache Kafka in production since 2014, running <strong>14 separate Kafka clusters (~330 nodes)</strong> across multiple data centers and processing more than one trillion inter-service messages over eight years. Their "Messagebus" cluster enforces <strong>one Protobuf message type per topic</strong> and standardizes connectors on Kafka Connect — a concrete real-world echo of Gate G09 (strict event contracts) and cluster isolation.</li>
<li><strong>Cloudflare (official engineering blog, 24/01/2023 — "Intelligent, automatic restarts for unhealthy Kafka consumers"):</strong> Running Kafka consumers on Kubernetes, Cloudflare discovered that traditional liveness checks verifying only broker connectivity left wedged consumers reported as "healthy". Switching to <strong>offset/lag progress checks</strong> allowed Kubernetes to restart stuck consumers automatically — the exact principle behind Gate G11 in our checklist.</li>
</ul>

<div class="note-ct"><strong>Real lessons from cuongthai.com you can weave honestly into interviews:</strong> You do not need to pretend <code>cuongthai.com</code> runs Kafka to use its real operational scars in interviews! Three verified production incidents from <code>cuongthai.com</code> teach the exact distributed-systems mindset interviewers look for:
<ul>
<li><strong>03/07/2026 &amp; 06/07/2026 (racing auto-deploys → HTTP 500 &amp; Exit 137)</strong> and <strong>19–20/08/2026 (11 desktop release bumps in 4.5 hours because GitHub Actions <code>concurrency:</code> queues rather than deduplicates):</strong> real proof that concurrency without idempotency and single-writer locks corrupts state — the exact problem solved by <code>Idempotency-Key</code> and <code>processed_events</code> in ShopFlow.</li>
<li><strong>18/08/2026 (Alpine/musl Dockerfile mismatch → green build, 7-minute 502 outage)</strong> and <strong>02/07/2026 (missing route 404 → added post-deploy smoke-test):</strong> real proof that "build green" does not equal "running healthy" — the exact reason Gate G11 and our post-boot canary smoke-test exist.</li>
<li>Test keys in the wrong place (<strong>dev/test using real R2 keys and email → test files on production bucket and bounced real emails):</strong> real proof why Gate G12 hard-locks <code>NOTIFY_SANDBOX=true</code> outside production. And <strong>CT Work's agent lease + heartbeat + 60-second scanner</strong> mirrors the exact heartbeat/timeout philosophy of Kafka consumer groups.</li>
</ul>
</div>

<div class="callout danger">
<p><strong>Attacker's angle (hypothetical scenarios) — How public portfolio repos and live interview demos get compromised:</strong></p>
<ul>
<li><strong>Hypothetical Scenario 1 — Leaked credentials &amp; copy-pasted insecure configs in a public capstone repo:</strong> A student publishes their ShopFlow repo on GitHub to impress recruiters, accidentally committing a <code>.env</code> file with real SMTP/cloud keys or leaving a cloud test VM running with Kafka broker port <code>9092</code>, Kafka Connect <code>8083</code>, and Grafana <code>3000</code> bound to <code>0.0.0.0</code> without SASL/ACL. Automated scanners discover open ports within hours, inject fake connector configurations via <code>:8083</code>, exfiltrate database credentials from connector configs, or poison topics with malicious payloads. <em>Defense:</em> never commit real secrets (provide <code>.env.example</code> only), keep local demo ports bound strictly to <code>127.0.0.1</code>, require TLS + SASL + prefix ACLs on any shared network, and document security boundaries explicitly in your README.</li>
<li><strong>Hypothetical Scenario 2 — PII dump in sample fixtures and demo logs:</strong> While preparing screenshots or demo JSON payloads for a portfolio README, a developer exports real user emails, phone numbers, or tokens from a staging database into sample event files or screenshots. Even after the demo ends, those records remain permanently in Git history. <em>Defense:</em> generate 100% synthetic fixture data (<code>ORD-2026-*</code>, <code>user-anon-*</code>), enforce Gate G09 (no raw PII in Kafka events), and lock <code>NOTIFY_SANDBOX=true</code> so tests can never contact real external addresses.</li>
</ul>
</div>

<h3>How companies do this in practice</h3>
<ul>
<li><strong>Production Readiness Review (PRR) before launch:</strong> Mature backend teams do not merge a new Kafka-backed service straight to production. A tech lead or SRE walks through a formal checklist almost identical to our 12 gates (topic naming, partition count, <code>RF=3</code>, <code>min.insync.replicas=2</code>, DLT owner, lag alert thresholds, runbook URL, and ACL principals).</li>
<li><strong>Topics, schemas, and ACLs as code (GitOps / Terraform):</strong> Nobody clicks "Create Topic" in a web UI on production. Every topic, retention policy, Schema Registry subject, and service ACL lives in version-controlled manifests reviewed via Pull Request (you will build full IaC pipelines in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>).</li>
<li><strong>Explicit topic ownership &amp; event contract documentation:</strong> Every topic has one owning team listed in a service catalog, along with its schema compatibility mode (<code>BACKWARD</code>), retention window, and consumer-facing contract docs so other teams never read undocumented internal fields.</li>
<li><strong>Testcontainers in CI &amp; scheduled GameDays:</strong> Integration suites spin up real ephemeral Kafka containers (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Lesson 6.4</a>) to verify serialization, DLT routing, and consumer idempotence on every PR, while teams schedule quarterly GameDays before peak events (like flash sales) and perform rolling broker upgrades one node at a time watching <code>URP == 0</code>.</li>
<li><strong>Actionable runbooks tied to alerts:</strong> Every lag spike, URP alert, rebalance storm, or broker disk warning links directly to a step-by-step runbook (scale consumers up to partition count, inspect DLT/poison pills, check Debezium WAL slot lag, or throttle reassignment).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>Intern / Fresher — "Walk me through the Kafka project on your CV in two minutes. What part did you build yourself?"</strong>
  <ul>
  <li><em>Sample answer:</em> State scope honestly ("It is a personal 4-service capstone — Spring Boot + Node.js — running locally on a 3-broker Kafka 4.4 KRaft cluster"), explain the flow (Order → Outbox/Debezium → Inventory → Payment → Notification), name 2–3 decisions you personally made (partitioning by <code>orderId</code> to avoid hot SKU partitions, manual offset commits with <code>processed_events</code> in the same DB transaction, and DLT isolation), and end with one chaos drill result (killing a broker and consumer with 0 lost orders and 0 stock drift).</li>
  <li><em>Follow-up "why" question:</em> "Why didn't you just call Inventory and Payment over REST directly?" → Synchronous chains couple availability and latency (if Payment slows down or times out, checkout blocks or fails, and adding a new downstream team like Analytics or Fraud requires editing Order's code). Kafka decouples producers from multiple independent consumer groups and lets new groups replay events.</li>
  <li><em>Common mistake:</em> Spending 5 minutes listing Docker commands and package names without explaining a single failure mode or design trade-off.</li>
  </ul>
</li>
<li><strong>Junior (0–1 year) — "You mentioned 0 lost orders and 0 double charges. What exact Kafka and database settings made that true?"</strong>
  <ul>
  <li><em>Sample answer:</em> Break it into three layers: (1) on the producer/CDC side, Transactional Outbox + Debezium eliminates DB/Kafka dual-write, and <code>acks=all</code> + <code>enable.idempotence=true</code> prevents silent broker loss and retry duplicates on an <code>RF=3, min.insync.replicas=2</code> cluster; (2) on the consumer side, <code>enable.auto.commit=false</code> commits offsets only after the business update and <code>processed_events</code> insert commit in one PostgreSQL transaction; (3) for external payment calls, a deterministic idempotency key per <code>orderId</code> stops double charges if a network timeout occurs after the gateway succeeds.</li>
  <li><em>Follow-up "why" question:</em> "If you already have <code>enable.idempotence=true</code> on the producer, why do you still need <code>processed_events</code> in PostgreSQL?" → Producer idempotence only deduplicates network retries between a single producer session and the broker log; it cannot stop a consumer from crashing after updating PostgreSQL and before committing its offset, which causes Kafka to redeliver the record on restart.</li>
  <li><em>Common mistake:</em> Saying "I turned on Kafka transactions / idempotence so it is 100% exactly-once end-to-end" without understanding external DB/API side effects.</li>
  </ul>
</li>
<li><strong>Mid-level (1–2 years) — "Suppose you join our team next month and inherit an existing Kafka service where consumer lag spikes every Friday evening. What is your checklist to diagnose and fix it?"</strong>
  <ul>
  <li><em>Sample answer:</em> First inspect lag <em>per partition</em> (not just total lag) to see whether one hot key/partition is skewed or all partitions are slow. Second, check consumer logs and metrics for rebalance storms (<code>max.poll.records * handle_ms &gt; max.poll.interval.ms</code>) or a stuck poison pill blocking one partition, plus verify whether committed offsets are moving at all (offset-progress check). Third, verify broker health (<code>URP</code>, disk/CPU) and downstream DB/API latency. Short-term fix: isolate poison pills to DLT, scale consumers up to partition count, or tune <code>max.poll.records</code>; long-term fix: fix hot partition keys, optimize slow DB queries, or split heavy work asynchronously.</li>
  <li><em>Follow-up "why" question:</em> "If the topic has 6 partitions and 6 consumers are already running at 100% lag, will adding 6 more pods help?" → No. Within one consumer group, each partition is assigned to at most one consumer, so 6 extra pods will sit completely idle; you must speed up per-record processing, fix key skew, or carefully plan a partition count increase (knowing it changes key-to-partition hashing).</li>
  <li><em>Common mistake:</em> Blindly scaling Kubernetes replicas past the partition count or restarting brokers before checking per-partition lag and downstream DB latency.</li>
  </ul>
</li>
<li><strong>Senior (3+ years) — "Our startup currently runs a single PostgreSQL + Redis monolith serving modest traffic, and an engineer proposes migrating all internal calls to Kafka for 'future scale'. How do you evaluate that proposal?"</strong>
  <ul>
  <li><em>Sample answer:</em> Challenge the proposal with concrete criteria: how many independent consumer groups need the same event stream, do we require multi-day event replay, how many teams need decoupled contracts, and what is our operational budget for running 3+ KRaft brokers (or paying for Managed Kafka like MSK/Confluent Cloud) plus Schema Registry, monitoring, and on-call runbooks? If we only have one team and background jobs (emails, reports), PostgreSQL Transactional Outbox + Redis Streams / BullMQ delivers reliability at a fraction of the operational cost. Adopt Kafka when fan-out across multiple teams, replay, or sustained partitionable throughput genuinely justifies the operational complexity.</li>
  <li><em>Follow-up "why" question:</em> "If we postpone Kafka today, how can we design the monolith so adopting Kafka later is painless?" → Define clear domain boundaries, keep event payloads clean and PII-free, and write domain events to an internal outbox table inside the same PostgreSQL transaction — later you can attach Debezium CDC to that exact table without rewriting business logic.</li>
  <li><em>Common mistake:</em> Answering "Always use Kafka because big tech uses it" or "Never use Kafka because it is complex" without weighing team topology, replay needs, and operational cost.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Break 4 gates on purpose and watch the Production Readiness Auditor block go-live (Demo 1):</strong> Run <code>ACKS=1 MIN_ISR=3 MAX_POLL_RECORDS=500 HANDLE_MS=800 WAL_LIMIT_MB=0 node chay/kafka-11-4-tong-ket/01-mo-phong-kiem-toan-checklist-khoa.mjs</code>. Verify that Profile C drops from <code>12/12 (100/100)</code> to <code>8/12 (67/100)</code>, failing <code>G03</code>, <code>G05</code>, <code>G07</code> (<code>500 x 800ms = 400000ms</code> exceeding <code>300000ms</code>), and <code>G10</code>, and explain aloud what real incident each failed gate triggers.</li>
<li><strong>Raise the interview bar to Junior level (Demo 2):</strong> Run <code>TARGET_ROLE=junior STRICT_BLUFF=1 node chay/kafka-11-4-tong-ket/02-mo-phong-cham-diem-cau-chuyen-phong-van.mjs</code>. Observe the pass threshold moving from <code>8</code> to <code>9</code> (Candidate 1 stays <code>0/12 — LOẠI</code>, Candidate 2 stays <code>6/12</code>, Candidate 3 scores <code>12/12</code>). Then record yourself on your phone speaking the 90-second ShopFlow pitch (once in Vietnamese, once in English) and check all 6 criteria honestly.</li>
<li><strong>Score your own next project (Demo 3):</strong> Run <code>CUSTOM_NAME="LabFlow-IoT-Prod" CUSTOM_TEAMS=3 CUSTOM_GROUPS=4 CUSTOM_REPLAY=1 CUSTOM_EPS=1500 CUSTOM_RAM_GB=32 node chay/kafka-11-4-tong-ket/03-mo-phong-quyet-dinh-kien-truc-va-lo-trinh.mjs</code> and confirm Scenario 4 reaches <code>10/10</code> with no RAM warning. Next, re-run it with the real numbers of your upcoming team project or personal project to verify whether Kafka is justified or over-engineering.</li>
<li><strong>Ship your portfolio proof:</strong> In your ShopFlow or LabFlow repository, finalize <code>README.md</code> (using the ADR template in Section 2), attach your <code>GAMEDAY-REPORT.md</code> from <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Lesson 11.3</a>, and paste your 3 honest Kafka CV bullets into your active CV draft.</li>
</ol>
<p><strong>Done when:</strong> All three command variants exit with code <code>0</code> producing the exact scores above, you can deliver your 90-second project pitch smoothly without bluffing, and your repository contains both the 12-gate readiness checklist and at least one verified chaos drill result.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Production Readiness Review (PRR)</span><span class="v">A formal pre-launch audit verifying durability, idempotency, observability, security, and runbooks before a Kafka service receives real traffic.</span></div>
<div class="kv"><span class="k">Architecture Decision Record (ADR)</span><span class="v">A concise document recording a key technical choice (such as <code>key=orderId</code> or Outbox CDC), its alternatives, and its accepted trade-offs.</span></div>
<div class="kv"><span class="k">STAR Storytelling</span><span class="v">Structuring a technical interview story into Situation, Task, Action (what you personally built/fixed), and measured Result.</span></div>
<div class="kv"><span class="k">Resume-Driven Development</span><span class="v">Adding heavy infrastructure like a Kafka cluster to a small app solely to list the buzzword on a CV, creating avoidable operational risk.</span></div>
<div class="kv"><span class="k">Polyglot Microservices</span><span class="v">An architecture where services in different languages (such as Spring Boot Java and Node.js TypeScript) communicate over language-neutral event contracts.</span></div>
<div class="kv"><span class="k">Operational Runbook</span><span class="v">A step-by-step troubleshooting guide linked to each alert (lag spike, URP, DLT burst, WAL growth) so on-call engineers act systematically under pressure.</span></div>
<div class="kv"><span class="k">End-to-End Boundary</span><span class="v">The hard distinction between Kafka's internal delivery guarantees and external side effects (databases, payment APIs, email), which always require idempotent handling.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Passing a local happy-path test is never production readiness: verify all 12 gates across Chapters 0–11 (KRaft quorum, <code>auto.create.topics.enable=false</code>, <code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>__consumer_offsets RF=3</code>, <code>acks=all</code> + idempotence, manual commit + <code>processed_events</code>, DLT, Schema Registry <code>BACKWARD</code>, Outbox + WAL cap, per-partition lag + offset-progress probe, TLS/SASL/ACL + sandbox).</li>
<li>Package your ShopFlow or LabFlow capstone with a scannable <code>README.md</code>, explicit Architecture Decision Records (ADRs), and a <code>GAMEDAY-REPORT.md</code> so recruiters and tech leads see real engineering judgment in 60 seconds.</li>
<li>Tell your interview story in four honest beats — Scope, Key Decisions, Verified Failure Drill, and Real Trade-offs — and never exaggerate laptop capstone scale or confuse producer idempotence with end-to-end exactly-once.</li>
<li>Knowing when <em>not</em> to use Kafka (such as on a single 6 GB VPS like <code>cuongthai.com</code> or a small student monolith) signals stronger engineering maturity than forcing Kafka everywhere.</li>
<li>Continue your million-user operations journey by combining this Kafka foundation with <a href="/courses/interview-prep">IT Interview Prep</a>, <a href="/courses/system-design">System Design</a>, <a href="/courses/observability-monitoring">Observability</a>, and upcoming courses like <a href="/courses/kubernetes">Kubernetes</a> and <a href="/courses/distributed-systems">Distributed Systems</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation (4.x)</span><span class="lc-sub">Bookmark this as your permanent reference for broker/producer/consumer defaults, KRaft operations, and upgrade notes.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Patterns &amp; Architecture Guides</span><span class="lc-sub">Practical blueprints for event-driven microservices, schema evolution, and Kafka Streams patterns beyond this course.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — 1 Trillion Kafka Messages (2022)</span><span class="lc-sub">Real-world case study of operating 14 isolated Kafka clusters (~330 nodes) with strict single-type Protobuf topics.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering — Automatic Restarts for Unhealthy Consumers (2023)</span><span class="lc-sub">Verified production story on replacing naive TCP liveness checks with offset-progress monitoring on Kubernetes.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Debezium Documentation — Outbox Event Router SMT</span><span class="lc-sub">Authoritative reference for routing PostgreSQL outbox rows cleanly to domain Kafka topics without dual-write.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Addressing Cascading Failures</span><span class="lc-sub">Essential reading for interview follow-ups on backpressure, retry storms, health checks, and failure isolation.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.4 · Dự án cuối khoá: hệ thống đặt hàng hướng sự kiện</span>
<h2>Gói gọn cả khoá Kafka thành checklist 12 chốt và câu chuyện phỏng vấn trung thực</h2>
<p class="lead">Học xong 48 bài và chạy được cụm 3 broker KRaft trên laptop mới chỉ là một nửa chặng đường. Nửa còn lại — thứ giúp bạn thật sự vận hành được hệ thống ở công ty và vượt qua vòng phỏng vấn thực tập/Backend — là nén toàn bộ kiến thức từ Mục 0 tới Chương 11 thành một <strong>Checklist sẵn sàng production (Production Readiness Checklist)</strong> kiểm chứng được, cùng một <strong>câu chuyện dự án phỏng vấn</strong> bình tĩnh, có số liệu tự đo và không phóng đại.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">IT Interview Prep 1.2 — Viết dự án trong CV</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">1.3 — GitHub và portfolio</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">2.2 — Câu chuyện STAR từ dự án</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">2.3 — Kể về thất bại và sự cố</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Tiếng Anh kỹ thuật đi làm 8.5 — Phỏng vấn tiếng Anh xin thực tập</a> và <a href="/courses/api-design/learn?lessonSlug=api-12-4-tong-ket">API Design 12.8 — Rà soát, tài liệu và câu chuyện kể khi phỏng vấn</a>: bài này không lặp lại bố cục CV hay lý thuyết STAR đại cương. Toàn bộ dung lượng dành cho <strong>kiểm toán checklist 12 chốt cả khoá Kafka</strong> và <strong>cách kể dự án ShopFlow / LabFlow đứng vững trước câu hỏi xoáy kỹ thuật</strong>.</p></div>

<h3>1. Checklist tổng kết cả khoá (Mục 0–Chương 11): 12 chốt phải xanh trước khi lên production</h3>
<p>Hãy liên tưởng tới phi công trước khi cất cánh. Dù đã có hàng chục nghìn giờ bay, phi công không bao giờ chỉ dựa vào trí nhớ — họ luôn rà từng dòng trong danh sách kiểm tra in sẵn, vì chỉ cần bỏ sót một công tắc âm thầm (như để quên <code>offsets.topic.replication.factor=1</code> hoặc <code>auto.create.topics.enable=true</code>) là cả chuyến bay gặp sự cố giữa trời. Xuyên suốt khoá học này, bạn đã xây xong bốn tầng năng lực Apache Kafka chồng lên nhau, từ cuốn sổ chỉ ghi thêm trên đĩa cứng tới buổi diễn tập tắt broker giữa tải:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 · Vận hành &amp; Quyết định (Ch 9–11)</span><span class="lz-v">Consumer lag theo từng partition, URP, thăm dò tiến triển offset (offset-progress probe), TLS/SASL/ACL, nâng cấp cuốn chiếu, Compose 3 broker KRaft, diễn tập chaos, đối soát CSDL đầu-cuối, và biết khi nào <em>không</em> dùng Kafka.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Tích hợp &amp; Luồng (Ch 6–8)</span><span class="lz-v">Spring Boot (<code>KafkaTemplate</code>, <code>@KafkaListener</code>, <code>DefaultErrorHandler</code>), Node.js TypeScript (KafkaJS / <code>@confluentinc/kafka-javascript</code>, tắt êm <code>SIGTERM</code>), Testcontainers, Transactional Outbox + Debezium WAL CDC, Kafka Streams (<code>KStream</code>/<code>KTable</code>, cửa sổ thời gian).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Đảm bảo &amp; Thiết kế (Ch 3–5)</span><span class="lz-v">Consumer group, commit offset thủ công sau khi ghi DB, rebalance hợp tác tăng dần (cooperative sticky), <code>max.poll.interval.ms</code>, chống trùng 3 lớp (<code>processed_events</code>), transaction (<code>read_committed</code>), retry topic + DLT, hợp đồng sự kiện theo miền, Schema Registry <code>BACKWARD</code>, retention &amp; compaction.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Lõi bên trong &amp; Ghi tin (Mục 0–Ch 2)</span><span class="lz-v">Nhật ký chỉ ghi thêm (append-only log), topic/partition/offset, nhóm biểu quyết KRaft (Kafka 4.0+ bỏ ZooKeeper), ghi tuần tự + page cache + segment/index, <code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>acks=all</code> + <code>enable.idempotence=true</code>, chọn key tránh partition nóng, gom lô &amp; nén.</span></div>
</div>

<p>Để checklist không biến thành lý thuyết suông đọc xong rồi quên, mỗi chốt dưới đây nối thẳng từ chương đã học tới <strong>hậu quả thật nếu cấu hình sai</strong> và <strong>tham số Kafka 4.x / ứng dụng cần kiểm</strong>:</p>

<table>
<thead>
<tr><th>Chốt</th><th>Chương</th><th>Thứ phải kiểm trước khi go-live</th><th>Hỏng thế nào nếu bỏ qua</th><th>Bài gốc để ôn</th></tr>
</thead>
<tbody>
<tr><td><strong>G01</strong></td><td>Ch 1, 9, 11</td><td>Cụm KRaft từ 3 node trở lên (Apache Kafka 4.x, không ZooKeeper).</td><td>1 node không chịu được sự cố khởi động lại hay lỗi đĩa; nhóm biểu quyết (quorum) không sống nổi khi mất 1 máy.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">1.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">11.3</a></td></tr>
<tr><td><strong>G02</strong></td><td>Ch 1, 5, 11</td><td>Tắt <code>auto.create.topics.enable=false</code> trên mọi broker; tạo topic bằng script/IaC.</td><td>Gõ nhầm tên topic hoặc producer chạy sớm sẽ âm thầm tạo topic mặc định <code>P=1, RF=1, min.isr=1</code>.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">5.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">11.3</a></td></tr>
<tr><td><strong>G03</strong></td><td>Ch 1, 2, 9</td><td><code>RF=3</code>, <code>min.insync.replicas=2</code> (bắt buộc nhỏ hơn <code>RF</code>), <code>unclean.leader.election.enable=false</code>.</td><td>Đặt <code>min.isr=3</code> làm từ chối toàn bộ lượt ghi ngay khi tắt 1 broker; bật <code>unclean=true</code> có thể ghi đè lịch sử đã commit.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">1.3</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-10-2-su-co">10.2</a></td></tr>
<tr><td><strong>G04</strong></td><td>Ch 1, 11</td><td>Topic nội bộ <code>__consumer_offsets</code> và <code>__transaction_state</code> đặt tường minh <code>RF=3</code> (<code>min.isr=2</code>).</td><td>Giết 1 broker làm tê liệt lệnh commit offset của mọi consumer group dù topic nghiệp vụ đều <code>RF=3</code>.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">11.3</a></td></tr>
<tr><td><strong>G05</strong></td><td>Ch 2</td><td>Producer bật <code>acks=all</code>, <code>enable.idempotence=true</code> (Java / <code>@confluentinc/kafka-javascript</code>) hoặc <code>acks: -1</code>, <code>idempotent: true</code> (KafkaJS), giới hạn <code>delivery.timeout.ms</code>, nén <code>lz4</code>/<code>zstd</code>.</td><td><code>acks=1</code> mất đơn đã báo thành công nếu leader chết trước khi follower chép kịp; retry không idempotent sinh bản trùng vào log.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-2-3-acks-retry">2.3</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">2.4</a></td></tr>
<tr><td><strong>G06</strong></td><td>Ch 3, 4, 11</td><td>Tắt <code>enable.auto.commit=false</code>; chỉ commit offset <em>sau khi</em> ghi nghiệp vụ + <code>processed_events</code> thành công trong cùng 1 transaction DB.</td><td>Tự động commit hoặc commit trước xử lý làm mất đơn âm thầm khi crash; thiếu <code>processed_events</code> làm trừ tiền kép hoặc trừ kho hai lần.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-3-3-commit-offset">3.3</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">4.2</a></td></tr>
<tr><td><strong>G07</strong></td><td>Ch 3, 10</td><td><code>max.poll.records * thời_gian_xử_lý_xấu_nhất &lt; max.poll.interval.ms</code> (mặc định 300000 ms), cooperative sticky rebalance, tắt êm <code>SIGTERM</code>.</td><td>Xử lý lô quá lâu vượt <code>max.poll.interval.ms</code> khiến consumer bị đá khỏi nhóm, gây bão rebalance liên hồi và xử lý trùng phí công.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">3.4</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">10.4</a></td></tr>
<tr><td><strong>G08</strong></td><td>Ch 4, 6</td><td>Tin độc (poison pill) hỏng định dạng đẩy sang Dead-Letter Topic (DLT); lỗi tạm đẩy sang retry topic không chặn.</td><td>Một bản ghi lỗi JSON làm tắc cứng cả partition vô thời hạn trong khi consumer lag phình mãi không dừng.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">4.4</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">6.2</a></td></tr>
<tr><td><strong>G09</strong></td><td>Ch 5</td><td>Đặt tên topic theo miền, tiền dùng số nguyên, cấm PII thô (email/SĐT/CCCD) trong sự kiện, Schema Registry chế độ <code>BACKWARD</code> kiểm trong CI.</td><td>Producer đổi cấu trúc làm sập consumer khi giải mã, hoặc dữ liệu cá nhân lọt vào nhật ký lưu dài ngày khó xoá.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">5.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">5.3</a></td></tr>
<tr><td><strong>G10</strong></td><td>Ch 7, 11</td><td>Transactional Outbox + Debezium <code>pgoutput</code> + <code>OutboxEventRouter</code> (<code>transforms.outbox.table.field.event.key=aggregateid</code>) + đặt trần <code>max_slot_wal_keep_size</code> trên PostgreSQL.</td><td>Ghi kép (dual-write) sinh sự kiện ma khi DB rollback; Debezium dừng lâu mà không có trần sẽ ghim WAL làm đầy ổ đĩa PostgreSQL.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-7-2-cdc-debezium">7.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">7.3</a></td></tr>
<tr><td><strong>G11</strong></td><td>Ch 9, 11</td><td>Grafana soi lag theo từng partition, Time Lag theo SLO, URP, tốc độ DLT; healthcheck liveness đo <em>tiến triển offset</em> (không chỉ kiểm TCP).</td><td>Tổng lag che mất một partition bị kẹt; liveness chỉ kiểm TCP để mặc consumer treo cứng báo "khoẻ" suốt nhiều giờ.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">9.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">11.3</a></td></tr>
<tr><td><strong>G12</strong></td><td>Ch 9, 11</td><td>TLS + SASL + ACL tối thiểu theo tiền tố; không mở cổng Connect <code>:8083</code> / Prometheus ra ngoài; khoá cứng <code>NOTIFY_SANDBOX=true</code> ở dev/test.</td><td>Producer lạ giả mạo sự kiện <code>PaymentCaptured</code>, hoặc chạy test ở máy cá nhân bắn email thật tới khách hàng và xả rác lên bucket production.</td><td><a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">9.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-11-2-xay-dung">11.2</a></td></tr>
</tbody>
</table>

<h4>Demo 1 (mô phỏng chạy thật): Bộ kiểm toán sẵn sàng production 12 chốt cả khoá</h4>
<p>Chạy script Node.js thuần dưới đây (chạy ngay trên macOS/Windows/Linux với Node 22+, không cần broker Kafka) để đối chiếu ba hồ sơ cấu hình thật hay gặp: một bản demo sinh viên chạy được trên laptop, một cụm "tưởng đã cứng cáp nhưng dính 5 bẫy ngầm", và cụm ShopFlow chuẩn cuối khoá:</p>
<pre><code class="language-bash">node chay/kafka-11-4-tong-ket/01-mo-phong-kiem-toan-checklist-khoa.mjs</code></pre>
<p>Đo trên máy soạn (macOS arm64, Node v26.8.1 — máy bạn có thể khác về thời gian):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Bộ kiểm toán sẵn sàng production (12 chốt — phủ Chương 0 tới Chương 11)

=== HỒ SƠ A — Demo chạy được trên laptop (chưa rà checklist) ===
  Kết quả: 0/12 chốt ĐẠT (0/100) | Phán quyết: CHẶN — KHÔNG ĐỦ CHUẨN
  Chốt KHÔNG ĐẠT:
    [FAIL] G01 (Ch1): KRaft quorum &gt;= 3 node (không ZooKeeper)
    [FAIL] G02 (Ch1/5): auto.create.topics.enable = false
    [FAIL] G03 (Ch1/9): RF=3, min.insync.replicas=2 (&lt; RF), unclean=false
    [FAIL] G04 (Ch1/11): Topic nội bộ __consumer_offsets có RF &gt;= 3
    [FAIL] G05 (Ch2): Producer acks=all + enable.idempotence=true
    [FAIL] G06 (Ch3/4): Commit offset thủ công SAU khi ghi DB + processed_events
    [FAIL] G07 (Ch3): Thời gian xử lý 1 lô &lt; max.poll.interval.ms (tránh bị đá)
    [FAIL] G08 (Ch4/6): Có Retry không chặn / DLT tách poison pill
    [FAIL] G09 (Ch5): Schema Registry BACKWARD + cấm PII thô trong sự kiện
    [FAIL] G10 (Ch7): Transactional Outbox + Debezium + trần max_slot_wal_keep_size
    [FAIL] G11 (Ch9/11): Cảnh báo Lag theo partition + URP + Offset-progress probe
    [FAIL] G12 (Ch9/11): TLS/SASL/ACL chặt + khoá cổng Connect + sandbox ở dev/test

=== HỒ SƠ B — Tưởng an toàn nhưng dính 5 bẫy ngầm (min.isr=3, __consumer_offsets RF=1...) ===
  Kết quả: 7/12 chốt ĐẠT (58/100) | Phán quyết: CHẶN — KHÔNG ĐỦ CHUẨN
  Chốt KHÔNG ĐẠT:
    [FAIL] G03 (Ch1/9): RF=3, min.insync.replicas=2 (&lt; RF), unclean=false
    [FAIL] G04 (Ch1/11): Topic nội bộ __consumer_offsets có RF &gt;= 3
    [FAIL] G06 (Ch3/4): Commit offset thủ công SAU khi ghi DB + processed_events
    [FAIL] G10 (Ch7): Transactional Outbox + Debezium + trần max_slot_wal_keep_size
    [FAIL] G11 (Ch9/11): Cảnh báo Lag theo partition + URP + Offset-progress probe

=== HỒ SƠ C — ShopFlow cuối khoá (có thể chỉnh biến môi trường để thử phá) ===
  Kết quả: 12/12 chốt ĐẠT (100/100) | Phán quyết: GO-LIVE (ĐẠT)
  Toàn bộ 12 chốt kỹ thuật (Ch0–Ch11) đều XANH.

=== TỔNG HỢP ĐIỂM SẴN SÀNG ===
  Hồ sơ A: 0/12 (0/100) | Hồ sơ B: 7/12 (58/100) | Hồ sơ C: 12/12 (100/100)
  Thời gian 1 lô Hồ sơ C: 50 x 120ms = 6000ms (ngưỡng 300000ms)</div>

<p>Hãy nhìn kỹ Hồ sơ B: nhìn lướt qua có đủ 3 node KRaft, <code>acks=all</code>, producer idempotent, TLS/SASL/ACL, Schema Registry và cả DLT — nhưng bộ kiểm toán vẫn <strong>CHẶN (58/100)</strong>. Vì sao? Vì năm cái bẫy âm thầm (<code>min.insync.replicas=3</code> trên <code>RF=3</code>, <code>__consumer_offsets</code> để quên ở <code>RF=1</code>, vẫn bật <code>enable.auto.commit=true</code>, quên đặt <code>max_slot_wal_keep_size</code>, và liveness chỉ kiểm TCP) đủ để đánh sập cụm ngay lần đầu một broker khởi động lại hoặc Debezium tạm dừng. Hồ sơ C đạt trọn <strong>12/12</strong> chốt, và một lô xử lý xấu nhất chỉ tốn <code>6000ms</code> so với trần <code>300000ms</code> của <code>max.poll.interval.ms</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi "bốn dịch vụ bấm Postman trên laptop đều trả 200" là đã sẵn sàng production.</strong> Đường suôn sẻ (happy path) trên máy cá nhân gần như không đụng tới lỗi nào: không broker nào sập, không gói ACK nào rớt mạng, không consumer nào bị giết giữa lô, không có tin độc. Trong buổi rà soát trước phát hành (Production Readiness Review) hoặc buổi phỏng vấn kỹ thuật, kỹ sư có kinh nghiệm mặc định đường suôn sẻ đã chạy và hỏi thẳng 5 cái bẫy của Hồ sơ B. Luôn rà đủ 12 chốt và chạy ít nhất một lượt tắt broker/giết consumer trước khi đóng dấu "xong".</p></div>

<h4>Script lệnh thật kiểm toán cụm Apache Kafka 4.x trước khi demo hoặc bàn giao</h4>
<p>Mỗi khi dựng cụm ShopFlow hoặc LabFlow thật trên máy mình (dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Bài 11.3</a>), bạn chạy đúng 5 lệnh này để lấy bằng chứng sạch trước khi chụp ảnh đưa vào README hoặc demo phỏng vấn. <em>(Đoạn này không chạy trong bài — cần cụm Docker Kafka 4.4.0 trên máy bạn; logic kiểm toán 12 chốt tương đương đã chạy thật ở Demo 1 phía trên.)</em></p>
<pre><code class="language-bash"><span class="tok-comment"># scripts/verify-shopflow-readiness.sh — Kiểm toán trước khi demo / go-live trên Apache Kafka 4.4.0</span>
set -euo pipefail

echo "1) Kiểm tra nhóm biểu quyết KRaft (kỳ vọng đủ 3 voter, 1 leader)"
docker exec kafka-1 /opt/kafka/bin/kafka-metadata-quorum.sh --bootstrap-server kafka-1:9092 describe --status

echo "2) Kiểm tra partition thiếu bản sao (URP) &amp; dưới ngưỡng min.isr (kỳ vọng không in dòng nào)"
docker exec kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --describe --under-replicated-partitions
docker exec kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --describe --under-min-isr-partitions

echo "3) Xác nhận topic nội bộ __consumer_offsets có ReplicationFactor=3"
docker exec kafka-1 /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka-1:9092 --describe --topic __consumer_offsets | head -n 5

echo "4) Xác nhận cả 4 consumer group của ShopFlow xả hết về LAG=0 sau đơn kiểm khói"
for grp in cg.inventory.reservation cg.payment.checkout cg.order.saga-coordinator cg.notification.mailer; do
  docker exec kafka-1 /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server kafka-1:9092 --describe --group "$grp"
done

echo "5) Xác nhận connector Outbox Debezium và task đang RUNNING (chạy trong shopflow-connect; không mở :8083 ra host)"
docker exec shopflow-connect curl -sf http://localhost:8083/connectors/shopflow-order-outbox-connector/status</code></pre>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Quorum &amp; RF nội bộ</span><span class="lz-d">Xác nhận đủ 3/3 voter KRaft và <code>__consumer_offsets</code> đạt <code>RF=3</code> trước mọi bài phá chaos.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">URP &amp; Min-ISR = 0</span><span class="lz-d">Cả hai lệnh kiểm tra partition thiếu bản sao phải trả rỗng ở trạng thái ổn định.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">CDC chạy khoẻ</span><span class="lz-d">Connector và task Debezium báo <code>RUNNING</code>; độ trễ WAL trên replication slot nằm trong ngưỡng an toàn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lag = 0 &amp; DLT gọn</span><span class="lz-d">Cả 4 nhóm tiêu thụ xả hết về <code>LAG=0</code>; tin độc tách sạch sang Dead-Letter Topic.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đối soát 4 CSDL</span><span class="lz-d">Truy vấn SQL khẳng định <code>CONFIRMED + tồn_cuối == tồn_đầu</code> và 0 ca trừ tiền trùng.</span></div>
</div>

<h3>2. Đóng gói hồ sơ dự án ShopFlow / LabFlow chinh phục nhà tuyển dụng: README, ADR và gạch đầu dòng CV</h3>
<p>Hãy đặt mình vào vị trí một trưởng nhóm kỹ thuật đang lọc 20 kho GitHub của sinh viên ứng tuyển thực tập trong 10 phút. Mười chín kho có đúng một tệp README mặc định ghi "Chạy bằng <code>npm install &amp;&amp; npm start</code>" kèm danh sách công nghệ. Kho thứ 20 mở ra ngay bằng sơ đồ 4 dịch vụ rõ ràng, một bảng 4 dòng <strong>Nhật ký quyết định kiến trúc (Architecture Decision Record — ADR)</strong> giải thích <em>vì sao</em> chọn <code>key=orderId</code> thay vì <code>key=sku</code>, một lệnh <code>docker compose up</code>, và tệp <code>GAMEDAY-REPORT.md</code> ghi số đo thật từ buổi diễn tập tắt broker. Bạn đoán xem ai được gọi phỏng vấn đầu tiên?</p>

<p>Dù bạn nộp dự án cuối khoá <strong>ShopFlow</strong> (Chương 11), dự án xuyên suốt <strong>LabFlow</strong> (chọn từ <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bài 0.8</a>), hay dự án tự code lõi giống Kafka trên trang <code>/projects</code> (đã giới thiệu ở <a href="/courses/kafka/learn?lessonSlug=kafka-10-4-phong-van">Bài 10.4</a>), hãy đóng gói README theo khung sau để người đọc thấy năng lực kỹ sư chỉ trong 60 giây. <em>(Mẫu bên dưới không chạy trong bài — chép và chỉnh lại đúng theo số liệu repo của bạn.)</em></p>
<pre><code class="language-text"># ShopFlow — Hệ thống đặt hàng hướng sự kiện (Spring Boot + Node.js + Apache Kafka 4.4.0)

## 1. Phạm vi trung thực (Honest Scope)
- Dự án cuối khoá chạy cục bộ bằng Docker Compose với cụm 3 broker Apache Kafka 4.4.0 chế độ KRaft.
- Mục tiêu: thực hành kiến trúc hướng sự kiện chịu lỗi (không phải hệ thống production triệu người dùng).

## 2. Bốn dịch vụ &amp; quyền sở hữu dữ liệu
- order-service (Spring Boot 3 / PostgreSQL): sở hữu orders + outbox_events; phát sự kiện qua Debezium CDC.
- inventory-service (Node.js TS / PostgreSQL): giữ kho bằng UPDATE nguyên tử, sắp xếp SKU tránh deadlock, processed_events.
- payment-service (Spring Boot 3 / PostgreSQL): khoá idempotent tất định theo orderId + đẩy lỗi sang DLT.
- notification-service (Node.js TS): retry-5s không chặn + DLT + khoá cứng NOTIFY_SANDBOX=true.

## 3. Các quyết định kiến trúc chính (ADRs)
- ADR-01 (Partition Key): chọn key=orderId (tránh partition nóng ngày flash sale) + giữ an toàn kho bằng DB atomic UPDATE.
- ADR-02 (Bỏ ghi kép Dual-Write): dùng Transactional Outbox + Debezium OutboxEventRouter (pgoutput).
- ADR-03 (Độ bền): RF=3, min.insync.replicas=2, acks=all, enable.idempotence=true, __consumer_offsets RF=3.
- ADR-04 (Giám sát): Grafana theo từng partition + healthcheck tiến triển offset (bắt consumer kẹt).

## 4. Kết quả diễn tập chaos đã kiểm chứng (xem GAMEDAY-REPORT.md)
- Bài phá A (SIGKILL 1 broker + dừng êm broker 2 + SIGKILL 1 consumer kho giữa lô):
  Kết quả: 0 đơn mất âm thầm, 0 trừ tiền trùng, 0 lệch tồn kho, URP hồi phục 6/6 -&gt; 0/6, LAG cuối = 0.
- Bài phá B (Bơm tin độc poison pill): cô lập sang DLT, không làm tắc các partition khoẻ.

## 5. Giới hạn đã biết &amp; hướng nâng cấp
- Debezium dừng kéo dài có thể phình WAL Postgres nếu thiếu max_slot_wal_keep_size.
- Bản chạy máy cá nhân dùng PLAINTEXT nội bộ; lên production cần mTLS + SASL + ACL theo tiền tố dịch vụ.</code></pre>

<p>Từ kho GitHub có bằng chứng thật đó, bạn rút ra đúng <strong>3 gạch đầu dòng CV</strong> súc tích, trung thực (áp dụng khung viết dự án ở <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">IT Interview Prep 1.2</a> riêng cho Kafka):</p>
<ul>
<li><strong>Xây dựng dự án cuối khoá hệ đặt hàng hướng sự kiện (ShopFlow)</strong> gồm 4 dịch vụ (2 Spring Boot, 2 Node.js TypeScript) kết nối qua cụm 3 broker Apache Kafka 4.4.0 KRaft và PostgreSQL tách riêng CSDL theo dịch vụ.</li>
<li><strong>Loại bỏ lỗi ghi kép và xử lý trùng</strong> bằng Transactional Outbox + Debezium PostgreSQL CDC (<code>OutboxEventRouter</code>), producer idempotent (<code>acks=all</code>), bảng chống trùng <code>processed_events</code> cùng giao dịch DB và Saga bù trừ khi thanh toán thất bại.</li>
<li><strong>Kiểm chứng chịu lỗi bằng diễn tập chaos cục bộ và Prometheus/Grafana</strong>: tắt broker và giết consumer giữa luồng đơn, chứng minh 0 đơn mất, 0 ca trừ tiền trùng, đối soát kho khớp tuyệt đối và tự động cô lập tin độc sang Dead-Letter Topic.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ghi vào CV "Đảm bảo Exactly-Once 100%, chịu tải hàng triệu người dùng" cho đồ án chạy trên laptop.</strong> Người phỏng vấn lâu năm phát hiện ra lời phóng đại và buzzword hiểu sai chỉ trong mười giây. Chỉ cần họ hỏi <em>"Em tải thử 1 triệu người dùng trên MacBook kiểu gì?"</em> hoặc <em>"Transaction của Kafka ngăn cổng thanh toán trừ thẻ hai lần bằng cách nào?"</em> là buổi phỏng vấn đóng lại ngay. Ngược lại, nói thẳng <em>"Đây là dự án cuối khoá chạy cụm 3 broker cục bộ, em kiểm chứng giao ít nhất một lần cộng consumer idempotent ra 0 lệch kho"</em> tạo niềm tin ngay lập tức vì bạn nói chuyện bằng sự thật kỹ thuật.</p></div>

<h3>3. Kể câu chuyện dự án trong phỏng vấn: khung 90 giây, STAR 3 phút và bản tiếng Anh xin thực tập</h3>
<p>Hãy coi lời kể dự án trong buổi phỏng vấn giống như một đoạn trailer phim ngắn kèm phần hậu trường có chọn lọc. Đừng bao giờ mở đầu bằng cách đọc danh sách 15 bảng CSDL hay mọi cổng Docker — người nghe sẽ mất tập trung sau 20 giây. Thay vào đó, hãy đi đúng <strong>4 nhịp gọn</strong> để chủ động rải "móc câu" dẫn người phỏng vấn hỏi vào đúng phần bạn làm chắc nhất:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhịp 1 · 15 giây</span><span class="lz-t">Phạm vi trung thực &amp; Bài toán</span><span class="lz-d">Nói rõ đây là dự án 4 dịch vụ trên cụm 3 broker KRaft cục bộ, giải bài toán gì mà gọi REST nối đuôi bị vỡ.</span></div>
<div class="lz-step"><span class="lz-k">Nhịp 2 · 30 giây</span><span class="lz-t">2–3 quyết định kỹ thuật</span><span class="lz-d">Chốt <code>key=orderId</code> tránh partition nóng, Transactional Outbox + Debezium, và chống trùng 3 lớp.</span></div>
<div class="lz-step"><span class="lz-k">Nhịp 3 · 30 giây</span><span class="lz-t">Một bài phá chaos &amp; Số đo</span><span class="lz-d">Kể cảnh giết broker và consumer giữa lô, soi URP/lag trên Grafana rồi chạy SQL đối soát ra 0 lệch kho.</span></div>
<div class="lz-step"><span class="lz-k">Nhịp 4 · 15 giây</span><span class="lz-t">Đánh đổi &amp; Điểm dừng</span><span class="lz-d">Nêu rõ giới hạn thật (rủi ro WAL slot, biên giới EOS) và lý do KHÔNG nhét Kafka vào web cá nhân VPS 6 GB.</span></div>
</div>

<h4>Demo 2 (mô phỏng chạy thật): Bộ chấm điểm câu chuyện phỏng vấn &amp; 4 câu hỏi đào sâu</h4>
<p>Chạy script Node.js thuần dưới đây để thấy hội đồng tuyển dụng chấm ba kiểu ứng viên khác nhau theo 6 tiêu chí — và vì sao thói quen "thổi phồng + nhầm khái niệm" bị trừ điểm cờ đỏ nặng ngay cả khi đọc rất nhiều thuật ngữ hay:</p>
<pre><code class="language-bash">node chay/kafka-11-4-tong-ket/02-mo-phong-cham-diem-cau-chuyen-phong-van.mjs</code></pre>
<p>Đo trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: TARGET_ROLE=intern-fresher STRICT_BLUFF=true

=== Ứng viên 1 — Liệt kê buzzword &amp; phóng đại ===
  Điểm thô: 2/12 | Trừ cờ đỏ: -2 | Điểm cuối: 0/12 (ngưỡng 8) -&gt; LOẠI (DÍNH CỜ ĐỎ PHÓNG ĐẠI / SAI CỐT LÕI)
  Hạng mục chưa đạt tối đa: honestScope, whyKafka, keyAndDurability, idempotencyOutbox, measuredChaos, tradeoffs
  [RED-FLAG] Phóng đại quy mô ("hàng triệu người dùng" cho đồ án chạy laptop)
  [RED-FLAG] Hiểu sai kỹ thuật: tưởng enable.idempotence=true = exactly-once toàn hệ thống
  [RED-FLAG] Không có bất kỳ con số đo đạc hay sự cố thật nào

=== Ứng viên 2 — Có làm thật nhưng kể lan man, thiếu số và đánh đổi ===
  Điểm thô: 6/12 | Trừ cờ đỏ: -0 | Điểm cuối: 6/12 (ngưỡng 8) -&gt; CẦN BỔ SUNG BẰNG CHỨNG
  Hạng mục chưa đạt tối đa: whyKafka, keyAndDurability, measuredChaos, tradeoffs
  [RED-FLAG] Chỉ chứng minh đường suôn sẻ (happy path), chưa thử tắt broker/giết consumer

=== Ứng viên 3 — Kể chuẩn 4 nhịp STAR + số đo GameDay ShopFlow ===
  Điểm thô: 12/12 | Trừ cờ đỏ: -0 | Điểm cuối: 12/12 (ngưỡng 8) -&gt; ĐẠT MẠNH (STRONG HIRE)
  Hạng mục chưa đạt tối đa: không có (6/6 đạt 2/2)

=== KIỂM TRA NHẤT QUÁN 4 CÂU ĐÀO SÂU PHỎNG VẤN ===
  Q1: RF=3, min.insync.replicas=3 — tắt 1 broker có ghi được không?
    Trả lời sập bẫy : Vẫn ghi bình thường vì còn 2 broker
    Trả lời có cơ sở: KHÔNG — broker trả NotEnoughReplicas vì ISR=2 &lt; min.isr=3; phải đặt min.isr=2
  Q2: enable.idempotence=true có chặn consumer gửi email 2 lần không?
    Trả lời sập bẫy : Có, vì Kafka đảm bảo exactly-once
    Trả lời có cơ sở: KHÔNG — chỉ khử trùng khi producer retry; consumer vẫn cần bảng processed_events
  Q3: Tăng partition 6 -&gt; 12 giữa lúc đang chạy có giữ thứ tự cũ không?
    Trả lời sập bẫy : Có, vì vẫn dùng key=orderId
    Trả lời có cơ sở: KHÔNG — hàm băm theo số partition mới làm đơn cũ/mới cùng key đổi partition
  Q4: Nếu Debezium dừng 6 tiếng trong khi Postgres vẫn ghi đơn thì sao?
    Trả lời sập bẫy : Không sao, Kafka tự giữ giúp
    Trả lời có cơ sở: Rủi ro đầy ổ đĩa Postgres do replication slot ghim WAL -&gt; cần max_slot_wal_keep_size

Tổng số tình huống đào sâu đã rà: 4/4</div>

<p>Hãy để ý khoảng cách rất rõ giữa Ứng viên 2 (<code>6/12</code>) và Ứng viên 3 (<code>12/12</code>). Cả hai người đều tự viết code thật! Khác biệt nằm ở chỗ Ứng viên 2 chỉ dừng ở mô tả chức năng chạy được, còn Ứng viên 3 neo từng câu nói vào một đánh đổi kỹ thuật và một con số tự kiểm chứng. Nếu vòng phỏng vấn thực tập có đoạn hỏi bằng tiếng Anh, đây là khung <strong>90 giây bằng tiếng Anh</strong> gọn gàng để bạn luyện nói theo giọng của mình (kết hợp bài tập ở <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-8-5-phong-van-ojt">Tiếng Anh kỹ thuật đi làm 8.5</a> — đừng học vẹt từng chữ, hãy nhớ 4 ý):</p>
<pre><code class="language-text">[90-Second English Pitch — ShopFlow Event-Driven Capstone]

1. Scope (15s):
"To prepare for high-traffic backend systems, I built ShopFlow, a local capstone with
four services — Order and Payment in Spring Boot, Inventory and Notification in Node.js
TypeScript — connected through a 3-broker Apache Kafka 4.4 KRaft cluster."

2. Key Decisions (30s):
"I focused on three reliability problems. First, I partitioned by orderId instead of SKU
to avoid flash-sale hot partitions, while keeping stock safety in PostgreSQL with atomic
conditional updates. Second, instead of dual-writing to Postgres and Kafka, I used the
Transactional Outbox pattern with Debezium reading the WAL. Third, because Kafka delivers
at-least-once by default, every consumer writes business state and a processed_events
record in the same database transaction, and poison pills route to a Dead-Letter Topic."

3. Chaos Proof (30s):
"I did not stop at happy-path tests. I configured RF=3, min.insync.replicas=2, acks=all,
and ran a chaos drill killing a broker and an inventory consumer mid-batch. Grafana showed
under-replicated partitions and consumer lag spiking, then draining back to zero, and SQL
reconciliation confirmed zero lost orders, zero double charges, and zero stock drift."

4. Trade-off &amp; Honesty (15s):
"I also know its limits: a paused Debezium connector can grow Postgres WAL without
max_slot_wal_keep_size. And on my real personal site running on one 6 GB VPS, I
intentionally do not run Kafka — PostgreSQL and Redis are simpler and safer at that scale."</code></pre>

<p>Còn khi người phỏng vấn hỏi sâu dạng <strong>câu chuyện STAR 3 phút</strong> (<em>"Kể cho anh một lỗi khó hoặc quyết định thiết kế đáng nhớ nhất trong dự án này"</em>), hãy xếp đúng bốn ngăn:</p>
<table>
<thead>
<tr><th>Ngăn STAR</th><th>Nội dung kể cụ thể (dùng "em", gắn thẳng cơ chế và số liệu)</th></tr>
</thead>
<tbody>
<tr><td><strong>S — Situation (Bối cảnh)</strong></td><td>Khi mô phỏng flash sale cho ShopFlow, 200 đơn cùng dồn mua một mã sản phẩm hot trong lúc hệ thống vừa phải giữ thứ tự sự kiện theo từng đơn, vừa cấm bán âm kho.</td></tr>
<tr><td><strong>T — Task (Nhiệm vụ)</strong></td><td>Xử lý sao cho không dồn nghẽn toàn bộ tải vào một partition, không bán âm kho khi chạy song song, và không trừ kho hay hoàn kho hai lần nếu Kafka giao lại bản ghi.</td></tr>
<tr><td><strong>A — Action (Hành động của em)</strong></td><td>Em đổi partition key từ <code>sku</code> sang <code>orderId</code> (rải đều tải ra cả 6 partition), chuyển chốt chống bán âm vào PostgreSQL bằng <code>UPDATE ... WHERE available &gt;= qty</code> có sắp xếp SKU tăng dần tránh deadlock, và gói cập nhật kho cùng <code>processed_events</code> trong đúng một giao dịch DB trước khi commit offset thủ công.</td></tr>
<tr><td><strong>R — Result (Kết quả đo được)</strong></td><td>Cả 6 partition chia tải đều thay vì 5/6 ngồi chơi; khi tiêm giao trùng và giết consumer giữa lô, hệ thống ghi nhận <strong>0 món bán âm, 0 lần hoàn kho kép, và sai lệch đối soát = 0</strong>.</td></tr>
</tbody>
</table>

<h3>4. Biết khi nào KHÔNG dùng Kafka — bài toán thật của cuongthai.com, đồ án nhóm và lộ trình học tiếp</h3>
<p>Một điều làm nhiều bạn sinh viên bất ngờ: cách nhanh nhất để ghi điểm chững chạc trong mắt kỹ sư senior là biết nói <strong>"Đây là lý do em KHÔNG dùng Kafka cho dự án kia."</strong> Hãy liên tưởng Kafka như một đoàn tàu hoả chở hàng: cực kỳ đáng giá khi có nhiều tuyến nhận hàng độc lập, cần giữ nhật ký chuyến hàng nhiều ngày và chở khối lượng khổng lồ — nhưng cực kỳ cồng kềnh nếu bạn chỉ cần đi chợ cách nhà ba trăm mét.</p>

<p>Nhìn ngay vào hệ thống thật bạn đang vận hành: <strong>cuongthai.com</strong> chạy trên <strong>một VPS 6 GB RAM</strong> (Cloudflare → nginx → Docker Compose gồm Next.js, Express/TypeScript, PostgreSQL, Redis và Cloudflare R2). Trên đúng con VPS đó, việc build Next.js tại chỗ từng bị hệ điều hành giết vì hết RAM (<code>Exit 137</code>) và đĩa từng tụt còn 1,8 GB. Nếu cố nhét cụm 3 broker Kafka JVM, Debezium Connect và Prometheus lên cùng con VPS 6 GB đó, chính PostgreSQL sẽ nghẹt RAM và web thật sẽ sập. Tương tự, đồ án nhóm<strong> LabFlow</strong> (1 nhóm 4 sinh viên, làm trong 12 tuần) thường chỉ cần PostgreSQL + Redis/BullMQ là gọn và ổn định nhất, trừ khi nhóm chủ đích làm phiên bản thực hành kiến trúc sự kiện.</p>

<h4>Demo 3 (mô phỏng chạy thật): Bộ chấm quyết định "Dự án tiếp theo có nên dùng Kafka không?"</h4>
<p>Chạy script Node.js thuần dưới đây để chấm điểm 4 bối cảnh rất gần với bạn — từ <code>cuongthai.com</code>, đồ án nhóm, tới sàn TMĐT đa đội ngũ và một dự án tuỳ biến qua biến môi trường:</p>
<pre><code class="language-bash">node chay/kafka-11-4-tong-ket/03-mo-phong-quyet-dinh-kien-truc-va-lo-trinh.mjs</code></pre>
<p>Đo trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Bộ chấm quyết định kiến trúc: Có nên đưa Apache Kafka vào dự án không?

=== 1. cuongthai.com (1 VPS 6 GB RAM: Next.js + Express + Postgres + Redis) ===
  Thông số: đội=1 | consumerGroups=1 | replay=false | tải=20/s | RAM=6 GB
  Điểm phù hợp Kafka: 0/10 | Cảnh báo RAM tự dựng 3 broker: CÓ (nguy cơ OOM)
    +0 điểm: chỉ 1 người tiêu thụ (hàng đợi việc BullMQ/SQS gọn hơn)
    +0 điểm: không cần phát lại lịch sử nhiều ngày
    +0 điểm: 1 đội nhỏ/cá nhân (monolith gọn hơn microservices)
    +0 điểm: tải đỉnh 20 sự kiện/giây (Postgres/Redis gánh dư)
  Khuyến nghị: KHÔNG DÙNG KAFKA -&gt; DÙNG POSTGRESQL + REDIS/BULLMQ (tránh tự tăng gánh vận hành)

=== 2. Đồ án nhóm LabFlow (4 sinh viên, 12 tuần, chạy nộp môn) ===
  Thông số: đội=1 | consumerGroups=2 | replay=false | tải=30/s | RAM=8 GB
  Điểm phù hợp Kafka: 1/10 | Cảnh báo RAM tự dựng 3 broker: CÓ (nguy cơ OOM)
    +1 điểm: 2 nhóm tiêu thụ (Redis Streams hoặc DB cũng xử lý được)
    +0 điểm: không cần phát lại lịch sử nhiều ngày
    +0 điểm: 1 đội nhỏ/cá nhân (monolith gọn hơn microservices)
    +0 điểm: tải đỉnh 30 sự kiện/giây (Postgres/Redis gánh dư)
  Khuyến nghị: KHÔNG DÙNG KAFKA -&gt; DÙNG POSTGRESQL + REDIS/BULLMQ (tránh tự tăng gánh vận hành)

=== 3. Sàn TMĐT đa dịch vụ kiểu ShopFlow ở quy mô công ty (Đơn + Kho + Thanh toán + Chống gian lận + BI) ===
  Thông số: đội=4 | consumerGroups=5 | replay=true | tải=3500/s | RAM=64 GB
  Điểm phù hợp Kafka: 10/10 | Cảnh báo RAM tự dựng 3 broker: KHÔNG
    +3 điểm: 5 nhóm tiêu thụ độc lập đọc cùng 1 dòng sự kiện
    +3 điểm: cần phát lại (replay) sự kiện nhiều ngày để dựng lại trạng thái/phân tích
    +2 điểm: 4 đội kỹ thuật cần tách phụ thuộc qua hợp đồng sự kiện
    +2 điểm: tải đỉnh 3500 sự kiện/giây cần phân mảnh partition
  Khuyến nghị: NÊN DÙNG KAFKA (3 broker KRaft hoặc Managed MSK/Confluent Cloud)

=== 4. Dự án tuỳ biến của bạn (chỉnh qua biến môi trường CUSTOM_*) ===
  Thông số: đội=2 | consumerGroups=3 | replay=true | tải=500/s | RAM=8 GB
  Điểm phù hợp Kafka: 8/10 | Cảnh báo RAM tự dựng 3 broker: CÓ (nguy cơ OOM)
    +3 điểm: 3 nhóm tiêu thụ độc lập đọc cùng 1 dòng sự kiện
    +3 điểm: cần phát lại (replay) sự kiện nhiều ngày để dựng lại trạng thái/phân tích
    +2 điểm: 2 đội kỹ thuật cần tách phụ thuộc qua hợp đồng sự kiện
    +0 điểm: tải đỉnh 500 sự kiện/giây (Postgres/Redis gánh dư)
  Khuyến nghị: CẦN KAFKA NHƯNG THIẾU RAM TỰ VẬN HÀNH -&gt; THUÊ MANAGED HOẶC NÂNG HẠ TẦNG

=== TÓM TẮT 4 KỊCH BẢN ===
  - 1. cuongthai.com: 0/10 -&gt; KHÔNG DÙNG KAFKA -&gt; DÙNG POSTGRESQL + REDIS/BULLMQ (tránh tự tăng gánh vận hành)
  - 2. Đồ án nhóm LabFlow: 1/10 -&gt; KHÔNG DÙNG KAFKA -&gt; DÙNG POSTGRESQL + REDIS/BULLMQ (tránh tự tăng gánh vận hành)
  - 3. Sàn TMĐT đa dịch vụ kiểu ShopFlow ở quy mô công ty: 10/10 -&gt; NÊN DÙNG KAFKA (3 broker KRaft hoặc Managed MSK/Confluent Cloud)
  - 4. Dự án tuỳ biến của bạn: 8/10 -&gt; CẦN KAFKA NHƯNG THIẾU RAM TỰ VẬN HÀNH -&gt; THUÊ MANAGED HOẶC NÂNG HẠ TẦNG</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Lập trình vì CV" (Resume-Driven Development): ép Kafka vào một app nhỏ chỉ để có chữ Kafka trên hồ sơ.</strong> Cài cụm 3 broker Kafka lên một con VPS ít RAM chỉ để gửi vài chục email xác nhận mỗi ngày làm tăng gấp nhiều lần điểm hỏng mà không đem lại lợi ích nghiệp vụ nào. Hãy giữ web nhỏ thật của bạn đơn giản, chạy bền (PostgreSQL + Redis/BullMQ), còn năng lực Kafka thì chứng minh bằng dự án cuối khoá ShopFlow hoặc dự án tự dựng lõi giống Kafka trên <code>/projects</code> có phạm vi rõ ràng.</p></div>

<h4>Học tiếp gì sau khi hoàn thành khoá Apache Kafka này?</h4>
<p>Kafka là một trụ cột xương sống trong mục tiêu vận hành hệ thống cỡ triệu người dùng — chưa phải toàn bộ toà nhà. Tuỳ vào mục tiêu trước mắt (sắp phỏng vấn thực tập, đi làm backend, theo hướng SRE/vận hành hay data), bạn chọn bước tiếp theo theo bản đồ dưới đây:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chuẩn bị phỏng vấn thực tập &amp; Backend ngay lúc này (Đã có sẵn)</div><div class="lz-nsub">Gọt CV, câu chuyện STAR và luyện vòng tiếng Anh tại <a href="/courses/interview-prep">IT Interview Prep</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam">Tiếng Anh kỹ thuật đi làm</a>, <a href="/courses/system-design">System Design in Practice</a> và các lộ trình <a href="/roadmap/backend">/roadmap/backend</a>, <a href="/roadmap/nodejs">/roadmap/nodejs</a>, <a href="/roadmap/phong-van-java-backend">/roadmap/phong-van-java-backend</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Củng cố nền tảng production đang có (Đã có sẵn)</div><div class="lz-nsub">Nếu chốt nào ở Demo 1 còn lỏng tay, ôn lại đúng chỗ tại <a href="/courses/postgresql">PostgreSQL</a> (WAL, khoá dòng, MVCC), <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> (Prometheus/Grafana/trace), <a href="/courses/spring-boot">Spring Boot</a>, <a href="/courses/nodejs">Node.js</a> và <a href="/courses/web-security">Web Security</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hạ tầng triệu người dùng &amp; Hệ phân tán (Sẽ học kỹ ở các khoá tới)</div><div class="lz-nsub">Chặng tiếp theo bạn sẽ học kỹ điều phối container, lý thuyết hệ phân tán, trực sự cố và chống tải lớn ở <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống cỡ triệu người dùng</a>, <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> và <a href="/courses/ddos-protection">DDoS Protection</a> (kèm <a href="/roadmap/system-design">/roadmap/system-design</a> và <a href="/roadmap/devops">/roadmap/devops</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiến trúc sự kiện nâng cao &amp; Đường ống dữ liệu (Sẽ học kỹ ở các khoá tới)</div><div class="lz-nsub">Để đào sâu Event Sourcing/CQRS/Saga hoặc đường ống dữ liệu lớn, bạn sẽ học kỹ ở <a href="/courses/software-architecture">Software Architecture</a> (Chương 8–9), <a href="/courses/data-engineering">Data Engineering</a>, <a href="/courses/spark-lakehouse">Apache Spark &amp; Lakehouse</a> và <a href="/roadmap/data-engineer">/roadmap/data-engineer</a>.</div></div></div>
</div>

<h3>5. "Nếu… thì sao", bằng chứng thật có nguồn, bài học từ cuongthai.com và góc kẻ xấu</h3>

<h4>Bốn cú bẻ lái "Nếu… thì sao" trong phòng phỏng vấn</h4>
<ul>
<li><strong>Nếu người phỏng vấn hỏi một tính năng Kafka bạn chưa từng tự chạy (ví dụ nhân bản đa vùng MirrorMaker 2 hay tiered storage) thì sao?</strong> Tuyệt đối không đoán bừa tên tham số. Hãy trả lời thẳng và có nền: <em>"Em chưa trực tiếp vận hành MirrorMaker 2 ở production. Theo mô hình log của Kafka thì nhân bản giữa hai cụm sẽ chạy bất đồng bộ và phải chú ý ánh xạ offset của consumer group vì offset hai cụm khác nhau — nếu làm thật em sẽ kiểm bảng cấu hình chính thức ở kafka.apache.org trước khi thử trên staging."</em></li>
<li><strong>Nếu người phỏng vấn chất vấn: "Sao đồ án có 4 dịch vụ mà em viết nửa Spring Boot, nửa Node.js cho cực?"</strong> Giải thích đúng thực tế công ty: hệ thống lớn hay chạy đa ngôn ngữ (polyglot microservices — ví dụ Java cho phần lõi tài chính/đơn hàng, Node.js/TypeScript cho cổng thông báo hoặc kho). Trộn cả hai ép bạn giải quyết bài toán tương thích thật như tắt header riêng của Java (<code>spring.json.use.type.headers=false</code>) và giữ hợp đồng JSON trung lập ngôn ngữ.</li>
<li><strong>Nếu công ty chỉ dùng RabbitMQ hoặc Amazon SQS rồi hỏi "Em học Kafka có thừa không?"</strong> Nối thẳng sang nguyên lý chung: ngữ nghĩa at-least-once cộng consumer idempotent, mẫu Transactional Outbox, hàng đợi thư chết (DLQ), backpressure và theo dõi độ trễ tiêu thụ đều áp dụng sang RabbitMQ, SQS và Redis Streams (đã so sánh ở <a href="/courses/kafka/learn?lessonSlug=kafka-10-1-so-sanh">Bài 10.1</a>).</li>
<li><strong>Nếu đang chia sẻ màn hình demo trực tiếp trong buổi phỏng vấn mà cụm bỗng lỗi thì sao?</strong> Đừng hoảng hay vội tắt terminal. Coi đó là cơ hội ghi điểm: gõ <code>docker compose ps</code>, xem log broker/connector, kiểm consumer lag và nói to từng bước khoanh vùng nguyên nhân. Nhiều người phỏng vấn đánh giá cao thái độ gỡ lỗi bình tĩnh hơn cả một màn demo bấm sẵn không lỗi.</li>
</ul>

<h4>Bằng chứng thật có nguồn từ các kỹ sư vận hành Kafka quy mô lớn</h4>
<p>Khi cần dẫn chứng công ty lớn vận hành Kafka ngoài đời ra sao, hãy dùng đúng số liệu đã kiểm từ blog kỹ thuật chính thức thay vì truyền miệng:</p>
<ul>
<li><strong>Cloudflare (blog kỹ thuật chính thức, 19/07/2022 — "Using Apache Kafka to process 1 trillion inter-service messages"):</strong> Cloudflare chạy Apache Kafka trên production từ năm 2014 với <strong>14 cụm Kafka tách biệt (~330 node)</strong> trên nhiều trung tâm dữ liệu, xử lý hơn một nghìn tỉ tin nhắn giữa các dịch vụ trong tám năm. Cụm "Messagebus" của họ quy định chặt <strong>một kiểu thông điệp Protobuf cho mỗi topic</strong> và chuẩn hoá khung kết nối dựa trên Kafka Connect — minh chứng sống cho Chốt G09 và nguyên tắc cô lập bán kính sự cố.</li>
<li><strong>Cloudflare (blog kỹ thuật chính thức, 24/01/2023 — "Intelligent, automatic restarts for unhealthy Kafka consumers"):</strong> Khi chạy consumer Kafka trên Kubernetes, họ phát hiện kiểm tra sống (liveness) kiểu cũ chỉ xem còn kết nối tới broker nên consumer bị kẹt vẫn báo "khoẻ". Họ chuyển sang kiểm dựa trên <strong>tiến triển offset/lag</strong> để Kubernetes tự khởi động lại consumer kẹt — đúng nguyên lý Chốt G11 trong checklist của chúng ta.</li>
</ul>

<div class="note-ct"><strong>Bài học thật từ cuongthai.com bạn có thể kể rất tự nhiên trong phỏng vấn:</strong> Bạn không cần giả vờ <code>cuongthai.com</code> đang chạy Kafka mới kể được kinh nghiệm vận hành! Chính các sự cố thật trên <code>cuongthai.com</code> là bằng chứng đắt giá về tư duy hệ thống phân tán:
<ul>
<li><strong>03/07/2026 &amp; 06/07/2026 (hai quy trình auto-deploy đua nhau ⇒ lỗi 500 &amp; <code>Exited (137)</code>)</strong> và <strong>19–20/08/2026 (11 lần tăng phiên bản app desktop trong 4,5 giờ vì <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không khử trùng):</strong> bằng chứng đời thật cho thấy chạy đồng thời thiếu idempotency và khoá đơn luồng sẽ phá dữ liệu — đúng bài toán mà <code>Idempotency-Key</code> và <code>processed_events</code> giải quyết trong ShopFlow.</li>
<li><strong>18/08/2026 (nhầm Dockerfile Alpine/musl với engine Prisma glibc ⇒ build xanh nhưng API 502 khoảng 7 phút)</strong> và <strong>02/07/2026 (bản build cũ thiếu route trả 404 ⇒ thêm cửa kiểm smoke-test):</strong> bằng chứng "build xanh chưa chắc chạy khoẻ" — đúng lý do tồn tại Chốt G11 và đơn kiểm khói sau khởi động.</li>
<li>Khoá thật lọt vào test (<strong>chạy test/dev dùng khoá R2 và email thật ⇒ tệp rác trên bucket production và hàng chục email bị trả về):</strong> lý do Chốt G12 khoá cứng <code>NOTIFY_SANDBOX=true</code> ngoài production. Còn cơ chế <strong>lease + heartbeat + bộ quét 60 giây của CT Work</strong> chính là tư duy heartbeat/timeout của Kafka consumer group.</li>
</ul>
</div>

<div class="callout danger">
<p><strong>Góc kẻ xấu (kịch bản giả định) — Kho GitHub portfolio và bản demo phỏng vấn bị khai thác thế nào:</strong></p>
<ul>
<li><strong>Kịch bản giả định 1 — Lộ khoá bí mật và mở cổng không xác thực trên bản demo công khai:</strong> Một bạn sinh viên đẩy repo ShopFlow lên GitHub để gửi nhà tuyển dụng nhưng quên kiểm tra <code>git status</code>, lỡ đưa tệp <code>.env</code> chứa mật khẩu SMTP/cloud lên kho công khai; hoặc dựng bản demo lên VPS công cộng rồi để mở cổng Kafka <code>9092</code>, Kafka Connect <code>8083</code> và Grafana <code>3000</code> ở <code>0.0.0.0</code> không SASL/ACL. Máy quét tự động dò ra cổng mở chỉ sau vài giờ, gọi API <code>:8083</code> đọc cấu hình connector lấy mật khẩu CSDL hoặc bơm sự kiện giả vào topic. <em>Cách phòng:</em> tuyệt đối không commit khoá thật (chỉ đưa <code>.env.example</code>), khoá cổng demo cục bộ về <code>127.0.0.1</code>, bật TLS + SASL + ACL tiền tố trên mọi mạng dùng chung và ghi rõ ranh giới bảo mật trong README.</li>
<li><strong>Kịch bản giả định 2 — Lọt dữ liệu cá nhân (PII) trong tệp dữ liệu mẫu và ảnh chụp màn hình:</strong> Khi chuẩn bị dữ liệu demo cho README hoặc buổi phỏng vấn, lập trình viên xuất dữ liệu email, số điện thoại, token thật từ môi trường thử nghiệm vào tệp JSON mẫu. Dù sau đó xoá tệp, lịch sử Git vẫn giữ nguyên bản cũ. <em>Cách phòng:</em> tạo 100% dữ liệu giả lập (<code>ORD-2026-*</code>, <code>user-anon-*</code>), tuân thủ Chốt G09 cấm PII thô trong sự kiện Kafka và khoá cứng <code>NOTIFY_SANDBOX=true</code>.</li>
</ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Rà soát sẵn sàng production (Production Readiness Review — PRR) trước ngày ra mắt:</strong> Đội backend bài bản không bao giờ đẩy một dịch vụ Kafka mới thẳng lên production. Tech lead hoặc SRE sẽ duyệt qua danh sách kiểm tương tự 12 chốt ở Mục 1 (quy ước tên topic, số partition, <code>RF=3</code>, <code>min.insync.replicas=2</code>, người phụ trách DLT, ngưỡng cảnh báo lag, đường dẫn runbook và tài khoản ACL).</li>
<li><strong>Quản trị topic, schema và ACL bằng mã (GitOps / Terraform):</strong> Trên production không ai bấm tay tạo topic trên giao diện web. Mọi topic, thời gian lưu trữ (retention), schema trên Schema Registry và quyền ACL theo dịch vụ đều nằm trong kho mã có review Pull Request (bạn sẽ học kỹ cách viết hạ tầng bằng mã ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>).</li>
<li><strong>Mỗi topic có chủ sở hữu và hợp đồng sự kiện rõ ràng:</strong> Danh mục dịch vụ ghi rõ đội nào làm chủ topic, chế độ tương thích schema (<code>BACKWARD</code>), thời gian lưu và tài liệu sự kiện cho đội khác đọc, tránh tình trạng đội sau lệ thuộc ngầm vào trường nội bộ.</li>
<li><strong>Test tích hợp bằng Testcontainers trong CI và diễn tập GameDay định kỳ:</strong> Mọi Pull Request chạy test tích hợp trên container Kafka thật (<a href="/courses/kafka/learn?lessonSlug=kafka-6-4-test">Bài 6.4</a>) để bắt lỗi tuần tự hoá, DLT và chống trùng từ sớm; trước các dịp cao điểm (như flash sale), đội tổ chức diễn tập chaos và nâng cấp cuốn chiếu từng broker một trong lúc canh <code>URP == 0</code>.</li>
<li><strong>Cảnh báo luôn gắn kèm sổ tay xử lý (runbook):</strong> Mọi cảnh báo tăng lag, URP &gt; 0, bão rebalance hay đầy đĩa broker đều trỏ tới quy trình xử lý từng bước (tăng consumer tối đa bằng số partition, kiểm DLT/tin độc, soi độ trễ WAL của Debezium, hoặc giới hạn băng thông khi chia lại partition).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Intern / Fresher — "Hãy giới thiệu dự án Kafka trong CV của em trong 2 phút. Phần nào do chính em tự làm?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> Chốt phạm vi trung thực ("Đây là dự án cuối khoá 4 dịch vụ — Spring Boot + Node.js — em tự dựng cục bộ trên cụm 3 broker Kafka 4.4 KRaft"), tóm luồng (Order → Outbox/Debezium → Inventory → Payment → Notification), nêu 2–3 quyết định em trực tiếp làm (chọn <code>key=orderId</code> tránh partition nóng, commit offset thủ công kèm <code>processed_events</code> trong cùng giao dịch DB, tách tin độc sang DLT), và chốt bằng kết quả diễn tập tắt broker/consumer ra 0 mất đơn, 0 lệch kho.</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Sao không gọi REST trực tiếp từ Order sang Inventory và Payment cho nhanh?" → Gọi đồng bộ nối đuôi làm dính chặt độ sẵn sàng và độ trễ (Payment chậm hay chết là luồng đặt hàng treo theo, và mỗi lần thêm đội mới như Phân tích hay Chống gian lận lại phải sửa code Order). Kafka tách rời người ghi khỏi nhiều nhóm đọc độc lập và cho phép nhóm mới đọc lại lịch sử.</li>
  <li><em>Lỗi hay gặp:</em> Dành 5 phút đọc tên từng công cụ và lệnh Docker mà không nêu nổi một tình huống lỗi hay đánh đổi thiết kế nào.</li>
  </ul>
</li>
<li><strong>Junior (0–1 năm) — "Em nói hệ thống đạt 0 mất đơn và 0 trừ tiền trùng. Chính xác cấu hình Kafka và CSDL nào đảm bảo điều đó?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> Tách thành ba lớp: (1) phía ghi dùng Transactional Outbox + Debezium loại bỏ ghi kép, kết hợp <code>acks=all</code> + <code>enable.idempotence=true</code> trên cụm <code>RF=3, min.insync.replicas=2</code> để không mất tin khi leader sập và không ghi trùng khi retry; (2) phía đọc tắt <code>enable.auto.commit=false</code>, chỉ commit offset sau khi ghi nghiệp vụ cùng bảng <code>processed_events</code> trong đúng 1 giao dịch PostgreSQL; (3) phía gọi cổng thanh toán dùng khoá idempotent tất định theo <code>orderId</code> để rớt mạng sau khi trừ thẻ vẫn không trừ lại.</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Đã bật <code>enable.idempotence=true</code> ở producer rồi thì cần gì bảng <code>processed_events</code> ở PostgreSQL nữa?" → Producer idempotent chỉ khử trùng khi producer thử gửi lại cùng phiên lên broker; nó không ngăn được consumer sập sau khi ghi DB mà chưa kịp commit offset, khiến Kafka giao lại bản ghi khi consumer bật lại.</li>
  <li><em>Lỗi hay gặp:</em> Trả lời "Em bật idempotence / transaction nên Kafka đảm bảo exactly-once 100% toàn hệ thống" mà quên tác dụng phụ ra CSDL và API bên ngoài.</li>
  </ul>
</li>
<li><strong>Mid-level (1–2 năm) — "Giả sử tháng sau em vào đội và nhận một dịch vụ Kafka cứ tối thứ Sáu lại tăng vọt consumer lag. Em kiểm tra và xử lý theo checklist nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> Bước 1, xem lag <em>theo từng partition</em> (không chỉ nhìn tổng lag) để phân biệt lệch khoá (1 partition nóng) hay toàn nhóm đều chậm. Bước 2, đọc log và metric tìm bão rebalance (<code>max.poll.records * thời_gian_xử_lý &gt; max.poll.interval.ms</code>), tin độc làm tắc 1 partition, và kiểm committed offset có đang nhích lên hay đứng im. Bước 3, kiểm sức khoẻ broker (<code>URP</code>, đĩa/CPU) và độ trễ DB/API hạ nguồn. Sửa nhanh: tách tin độc sang DLT, tăng consumer tối đa bằng số partition hoặc hạ <code>max.poll.records</code>; sửa gốc: chỉnh khoá phân mảnh, tối ưu truy vấn DB chậm hoặc tách việc nặng chạy bất đồng bộ.</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Topic có 6 partition và đang chạy 6 consumer rồi, em tăng lên 12 pod thì lag có giảm nhanh gấp đôi không?" → Không. Trong một consumer group, mỗi partition chỉ giao cho tối đa 1 consumer, nên 6 pod thêm vào sẽ ngồi chơi hoàn toàn; muốn nhanh hơn phải tối ưu tốc độ xử lý mỗi bản ghi, gỡ lệch khoá, hoặc tính kỹ phương án tăng số partition (chấp nhận đổi ánh xạ key cũ/mới).</li>
  <li><em>Lỗi hay gặp:</em> Vội tăng số pod vượt quá số partition hoặc khởi động lại broker ngay trước khi soi lag từng partition và độ trễ CSDL.</li>
  </ul>
</li>
<li><strong>Senior (3+ năm) — "Startup hiện chạy một monolith PostgreSQL + Redis tải vừa phải, một bạn đề xuất chuyển toàn bộ giao tiếp nội bộ sang Kafka để 'dễ mở rộng tương lai'. Em phản biện thế nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> Đặt bộ tiêu chí rõ ràng: có bao nhiêu consumer group độc lập cần đọc cùng một dòng sự kiện, có cần phát lại lịch sử nhiều ngày không, có bao nhiêu đội cần tách hợp đồng, và ngân sách vận hành có gánh nổi cụm 3+ broker KRaft (hoặc thuê Managed Kafka như MSK/Confluent Cloud) cùng Schema Registry, giám sát và trực sự cố không? Nếu chỉ có 1 đội và vài việc nền (gửi email, xuất báo cáo), PostgreSQL Outbox + Redis Streams / BullMQ đạt độ tin cậy cao với chi phí vận hành thấp hơn nhiều. Chỉ đưa Kafka vào khi nhu cầu chia nhánh nhiều đội, phát lại dữ liệu hoặc thông lượng phân mảnh thật sự đáng cái giá vận hành.</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu hôm nay chưa dùng Kafka, ta thiết kế monolith thế nào để hai năm sau chuyển sang Kafka không phải đập đi xây lại?" → Tách ranh giới module rõ ràng, thiết kế sự kiện miền sạch và không chứa PII thô, ghi sự kiện vào bảng outbox trong cùng giao dịch PostgreSQL — sau này chỉ cần cắm Debezium CDC vào đúng bảng outbox đó mà không phải sửa logic nghiệp vụ.</li>
  <li><em>Lỗi hay gặp:</em> Trả lời cực đoan "Công ty lớn dùng nên mình dùng luôn" hoặc "Kafka phức tạp nên đừng bao giờ dùng" mà không cân đối cơ cấu đội ngũ, nhu cầu phát lại và chi phí vận hành.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Cố tình phá 4 chốt để thấy bộ kiểm toán chặn go-live (Demo 1):</strong> Chạy <code>ACKS=1 MIN_ISR=3 MAX_POLL_RECORDS=500 HANDLE_MS=800 WAL_LIMIT_MB=0 node chay/kafka-11-4-tong-ket/01-mo-phong-kiem-toan-checklist-khoa.mjs</code>. Quan sát Hồ sơ C tụt từ <code>12/12 (100/100)</code> xuống <code>8/12 (67/100)</code>, trượt đúng 4 chốt <code>G03</code>, <code>G05</code>, <code>G07</code> (<code>500 x 800ms = 400000ms</code> vượt trần <code>300000ms</code>) và <code>G10</code>; tự giải thích thành lời từng sự cố tương ứng.</li>
<li><strong>Nâng ngưỡng chấm phỏng vấn lên cấp Junior (Demo 2):</strong> Chạy <code>TARGET_ROLE=junior STRICT_BLUFF=1 node chay/kafka-11-4-tong-ket/02-mo-phong-cham-diem-cau-chuyen-phong-van.mjs</code>. Quan sát ngưỡng đạt tăng từ <code>8</code> lên <code>9</code> (Ứng viên 1 vẫn <code>0/12 — LOẠI</code>, Ứng viên 2 <code>6/12</code>, Ứng viên 3 <code>12/12</code>). Sau đó tự mở điện thoại ghi âm bạn nói bài giới thiệu dự án 90 giây (1 lượt tiếng Việt, 1 lượt tiếng Anh) rồi tự chấm theo 6 tiêu chí.</li>
<li><strong>Chấm điểm kiến trúc cho chính dự án tiếp theo của bạn (Demo 3):</strong> Chạy <code>CUSTOM_NAME="LabFlow-IoT-Prod" CUSTOM_TEAMS=3 CUSTOM_GROUPS=4 CUSTOM_REPLAY=1 CUSTOM_EPS=1500 CUSTOM_RAM_GB=32 node chay/kafka-11-4-tong-ket/03-mo-phong-quyet-dinh-kien-truc-va-lo-trinh.mjs</code> và xác nhận Kịch bản 4 đạt <code>10/10</code> (hết cảnh báo RAM). Tiếp đó, chạy lại với đúng thông số thật của đồ án nhóm hoặc dự án cá nhân bạn sắp làm để kiểm chứng có nên dùng Kafka hay không.</li>
<li><strong>Hoàn thiện hồ sơ nộp phỏng vấn:</strong> Trong kho dự án ShopFlow hoặc LabFlow của bạn, cập nhật tệp <code>README.md</code> theo mẫu ADR ở Mục 2, đính kèm <code>GAMEDAY-REPORT.md</code> từ <a href="/courses/kafka/learn?lessonSlug=kafka-11-3-van-hanh">Bài 11.3</a>, và đưa 3 gạch đầu dòng CV trung thực vào bản CV đang dùng để xin thực tập.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba biến thể lệnh trên đều chạy thoát mã <code>0</code> ra đúng các con số đã nêu, bạn nói trôi chảy khung giới thiệu dự án 90 giây mà không phóng đại quy mô hay hiểu sai EOS, và kho GitHub dự án có đủ checklist 12 chốt cùng ít nhất một báo cáo diễn tập sự cố có số đo.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Production Readiness Review — PRR (Rà soát sẵn sàng production)</span><span class="v">Buổi kiểm toán chính thức trước khi ra mắt để xác nhận độ bền, chống trùng, giám sát, bảo mật và runbook cho dịch vụ dùng Kafka.</span></div>
<div class="kv"><span class="k">Architecture Decision Record — ADR (Nhật ký quyết định kiến trúc)</span><span class="v">Tài liệu ngắn ghi lại một quyết định kỹ thuật quan trọng (như chọn <code>key=orderId</code> hay Outbox CDC), phương án thay thế và đánh đổi chấp nhận.</span></div>
<div class="kv"><span class="k">STAR Storytelling (Khung kể chuyện STAR)</span><span class="v">Cấu trúc kể chuyện phỏng vấn gồm Bối cảnh (Situation), Nhiệm vụ (Task), Hành động chính bạn làm (Action) và Kết quả đo được (Result).</span></div>
<div class="kv"><span class="k">Resume-Driven Development (Lập trình vì CV)</span><span class="v">Thói quen nhét công nghệ nặng như cụm Kafka vào ứng dụng nhỏ chỉ để ghi thêm từ khoá lên CV, tự rước thêm gánh nặng vận hành.</span></div>
<div class="kv"><span class="k">Polyglot Microservices (Vi dịch vụ đa ngôn ngữ)</span><span class="v">Kiến trúc nhiều dịch vụ viết bằng các ngôn ngữ khác nhau (như Java Spring Boot và Node.js TypeScript) giao tiếp qua hợp đồng sự kiện trung lập.</span></div>
<div class="kv"><span class="k">Operational Runbook (Sổ tay xử lý sự cố)</span><span class="v">Quy trình từng bước gắn trực tiếp với từng cảnh báo (tăng lag, URP, bão DLT, phình WAL) giúp người trực xử lý có hệ thống dưới áp lực.</span></div>
<div class="kv"><span class="k">End-to-End Boundary (Biên giới đảm bảo đầu-cuối)</span><span class="v">Ranh giới giữa đảm bảo giao nhận bên trong Kafka và tác dụng phụ ra ngoài (CSDL, cổng thanh toán, email) — nơi luôn cần xử lý idempotent.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chạy suôn sẻ trên laptop không phải sẵn sàng production: hãy rà đủ 12 chốt xuyên Mục 0–Chương 11 (KRaft 3+ node, <code>auto.create.topics.enable=false</code>, <code>RF=3</code> + <code>min.insync.replicas=2</code> + <code>__consumer_offsets RF=3</code>, <code>acks=all</code> + idempotence, commit tay + <code>processed_events</code>, DLT, Schema Registry <code>BACKWARD</code>, Outbox + trần WAL, lag từng partition + offset-progress probe, TLS/SASL/ACL + hộp cát sandbox).</li>
<li>Đóng gói dự án ShopFlow hoặc LabFlow bằng <code>README.md</code> súc tích, các quyết định kiến trúc (ADR) rõ lý do và <code>GAMEDAY-REPORT.md</code> có số đo thật để nhà tuyển dụng thấy năng lực kỹ sư chỉ trong 60 giây.</li>
<li>Kể câu chuyện phỏng vấn theo 4 nhịp trung thực — Phạm vi, Quyết định kỹ thuật, Diễn tập sự cố có số đo, và Đánh đổi — tuyệt đối không thổi phồng quy mô triệu người dùng hay nhầm producer idempotent với exactly-once toàn hệ thống.</li>
<li>Biết chỉ rõ khi nào <em>không</em> dùng Kafka (như trên con VPS 6 GB của <code>cuongthai.com</code> hay đồ án monolith nhỏ) thể hiện độ chín kỹ thuật cao hơn nhiều so với việc ép Kafka vào mọi chỗ.</li>
<li>Tiếp nối lộ trình vận hành hệ thống lớn bằng cách ghép nền tảng Kafka vừa xong với <a href="/courses/interview-prep">IT Interview Prep</a>, <a href="/courses/system-design">System Design</a>, <a href="/courses/observability-monitoring">Observability</a>, và chuẩn bị cho các khoá tiếp theo như <a href="/courses/kubernetes">Kubernetes</a> và <a href="/courses/distributed-systems">Distributed Systems</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka (4.x)</span><span class="lc-sub">Lưu dấu trang này để tra cứu lâu dài bảng mặc định broker/producer/consumer, vận hành KRaft và hướng dẫn nâng cấp.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Mẫu thiết kế &amp; Kiến trúc sự kiện</span><span class="lc-sub">Kho hướng dẫn thực chiến về microservices hướng sự kiện, tiến hoá schema và mẫu xử lý luồng Kafka Streams.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — 1 nghìn tỉ tin nhắn Kafka (2022)</span><span class="lc-sub">Câu chuyện production thật vận hành 14 cụm Kafka tách biệt (~330 node) với quy chuẩn 1 kiểu Protobuf mỗi topic.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — Tự khởi động lại consumer Kafka kẹt (2023)</span><span class="lc-sub">Bài học thật về việc thay kiểm tra kết nối TCP nông bằng giám sát tiến triển offset trên Kubernetes.</span></span>
</a>
<a class="link-card" href="https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Debezium — Outbox Event Router SMT</span><span class="lc-sub">Nguồn chuẩn cấu hình định tuyến dòng outbox PostgreSQL lên đúng topic miền Kafka mà không bị lỗi ghi kép.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Sách Google SRE — Xử lý sập dây chuyền (Addressing Cascading Failures)</span><span class="lc-sub">Tài liệu nền tảng cho các câu hỏi đào sâu phỏng vấn về backpressure, bão thử lại, healthcheck và cô lập lỗi.</span></span>
</a>
</div>
`,
    },
  ],
};
